'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const SF = require('../shared.js');

function harness(pages, url = 'https://www.bilibili.com/') {
  const requests = [];
  const nodes = new Set();
  const context = {
    BiliFilter: SF, AbortSignal, URLSearchParams,
    location: new URL(url),
    document: { createElement: () => ({ children: [], setAttribute(key, value) { this[key] = value; }, append(...items) { this.children.push(...items); }, remove() { this.parentNode = null; nodes.delete(this); } }) },
    window: { setTimeout() {} },
    async fetch(url) {
      requests.push(url);
      return { ok: true, json: async () => ({ code: 0, data: { item: pages.shift() } }) };
    }
  };
  const source = fs.readFileSync(require.resolve('../content.js'), 'utf8');
  vm.runInNewContext(source.slice(0, source.indexOf('  const observer = new MutationObserver((mutations)')) + `
    state = SF.normalizeState({ titleKeywords: ['剧透'], minViews: 100 });
    globalThis.run = (entries, enabled) => {
      state.enabled = enabled;
      refill(entries, null, Date.now(), false);
    };
    globalThis.courseReason = (card, enabled) => {
      state = SF.normalizeState({ minViews: 20000, minViewsEnabled: false, searchMinViewsEnabled: enabled });
      const info = extractBiliVideoCard(card, Date.now());
      return info && getHideReason(info, null)?.reason;
    };
    globalThis.replacementDate = replacementDate;
    globalThis.tick = () => { if (feed) feed.busy = false; };
  })();`, context);
  const entries = [1, 2].map(id => ({
    card: { matches: () => true }, info: video(id),
    target: {
      isConnected: true,
      hasAttribute: () => true,
      getAttribute(key) { return this[key]; },
      setAttribute(key, value) { this[key] = value; },
      removeAttribute(key) { delete this[key]; },
      after(node) { node.previousElementSibling = this; nodes.add(node); },
      append(node) { node.parentNode = this; nodes.add(node); }
    }
  }));
  return { entries, requests, nodes, courseReason: context.courseReason, replacementDate: context.replacementDate, async scan(enabled = true) {
    context.run(entries, enabled);
    await new Promise(resolve => setImmediate(resolve));
    context.tick();
  } };
}

function video(id, title = '正常视频', views = 500) {
  return { bvid: 'BV' + String(id).padStart(10, '0'), title, stat: { view: views }, pic: '//example.org/a.jpg' };
}

test('refill skips blocked videos and duplicates, stops when full and restores on disable', async () => {
  const h = harness([[video(1), video(3, '有剧透'), video(4, '低播放', 1), video(5)],
    [video(5), video(6), video(7)]]);
  await h.scan();
  await h.scan();
  assert.equal(h.nodes.size, 1);
  await h.scan();
  await h.scan();
  assert.deepEqual([...h.nodes].map(n => SF.parseBvid(n.children[0].href)), [video(5).bvid, video(6).bvid]);
  assert.equal(h.requests.length, 2);
  await h.scan(false);
  assert.equal(h.nodes.size, 0);
});

test('refill stops after three batches without progress', async () => {
  const h = harness(Array.from({ length: 5 }, () => [video(1)]));
  for (let i = 0; i < 6; i++) await h.scan();
  assert.equal(h.requests.length, 3);
  assert.equal(h.nodes.size, 0);
});

test('home preserves grid slots and reuses the same videos across toggles', async () => {
  const h = harness([[video(3), video(4)]]);
  const slots = h.entries.map(entry => entry.target);
  const modes = () => slots.map(slot => slot.getAttribute('data-bili-filter-slot'));
  await h.scan();
  assert.deepEqual(modes(), ['pending', 'pending']);
  await h.scan();
  const original = [...h.nodes];
  assert.deepEqual(modes(), ['filled', 'filled']);
  original.forEach((node, i) => assert.equal(node.parentNode, slots[i]));
  await h.scan(false);
  assert.deepEqual(modes(), [undefined, undefined]);
  assert.equal(h.nodes.size, 0);
  await h.scan();
  assert.equal(h.requests.length, 1);
  assert.equal(h.nodes.size, 2);
  original.forEach(node => assert.ok(h.nodes.has(node)));
});

test('search replacements stay inside the original sized columns', async () => {
  const h = harness([[video(3), video(4)]], 'https://search.bilibili.com/all?keyword=gpt');
  await h.scan();
  await h.scan();
  assert.equal(h.nodes.size, 2);
  [...h.nodes].forEach((node, i) => {
    assert.equal(node.parentNode, h.entries[i].target);
    assert.equal(node.parentNode.getAttribute('data-bili-filter-slot'), 'filled');
    assert.match(node.className, /bili-filter-search/);
  });
  h.entries[0].target.hasAttribute = () => false;
  await h.scan();
  assert.equal(h.nodes.size, 1);
  assert.equal(h.entries[0].target.getAttribute('data-bili-filter-slot'), undefined);
});

test('replacement covers show search playback counts and both duration formats', async () => {
  const h = harness([[{ ...video(3), stat: undefined, play: 12345, duration: '7:05' },
    { ...video(4, '视频', 4776), duration: 3723 }]], 'https://search.bilibili.com/all?keyword=gpt');
  await h.scan();
  await h.scan();
  const labels = [...h.nodes].map(link =>
    link.children[0].children[1].children.map(span => span.textContent));
  assert.deepEqual(labels, [['1.2万', '07:05'], ['4776', '01:02:03']]);
});

test('replacement view counts switch units at ten thousand', async () => {
  const h = harness([[video(3, '视频', 9999), video(4, '视频', 10000)]]);
  await h.scan();
  await h.scan();
  assert.deepEqual([...h.nodes].map(link => link.children[0].children[1].children[0].textContent),
    ['9999', '1万']);
});

test('cover stats use danmaku, preserve zero and distinguish comments', async () => {
  const h = harness([[{ ...video(3), review: 7746, video_review: 74, duration: '11:59' },
    { ...video(4), stat: { view: 204000, reply: 95, danmaku: 0 } }]]);
  await h.scan();
  await h.scan();
  const rows = [...h.nodes].map(link => link.children[0].children[1].children);
  assert.deepEqual(rows.map(row => row.map(item => item.textContent)),
    [['500', '74', '11:59'], ['20.4万', '0']]);
  assert.equal(rows[0][0].className, 'bili-filter-views');
  assert.equal(rows[0][1].className, 'bili-filter-danmaku');
  assert.equal(rows[0][1]['aria-label'], '弹幕量 74');
});

test('search cover and highlighted title open video, author and date open profile', async () => {
  const h = harness([[{ ...video(3, '介绍 <em class="keyword">GPT</em>'),
    author: '橘鸦Juya', mid: 285286947, pubdate: Math.floor(Date.now() / 1000) - 72010 },
    { ...video(4), author: '未知', mid: 'bad', pubdate: 0 }]], 'https://search.bilibili.com/all?keyword=gpt');
  await h.scan();
  await h.scan();
  const [card, other] = [...h.nodes];
  const [cover, body] = card.children;
  const [title, owner] = body.children;
  assert.equal(cover.href, 'https://www.bilibili.com/video/' + video(3).bvid + '/');
  assert.equal(title.href, cover.href);
  assert.equal(title.children[1].textContent, 'GPT');
  assert.equal(owner.href, 'https://space.bilibili.com/285286947');
  assert.equal(owner.children[0].textContent, '橘鸦Juya');
  assert.equal(owner.children[1].textContent, ' · 20小时前');
  assert.equal(other.children[1].children[1].href, undefined);
  assert.equal(other.children[1].children[1].children.length, 1);
});

test('publication dates use Beijing time and include the year for older videos', () => {
  const { replacementDate } = harness([]);
  const now = Date.parse('2026-12-22T04:00:00Z');
  assert.equal(replacementDate(now - 25 * 3600000, now), '昨天');
  assert.equal(replacementDate(now - 3 * 86400000, now), '3天前');
  assert.equal(replacementDate(Date.parse('2026-12-17T17:00:00Z'), now), '12月18日');
  assert.equal(replacementDate(Date.parse('2025-12-17T17:00:00Z'), now), '2025年12月18日');
});

for (const url of [
  'https://www.bilibili.com/',
  'https://search.bilibili.com/all?keyword=gpt',
  'https://search.bilibili.com/video?keyword=gpt',
  'https://www.bilibili.com/v/popular/all',
  'https://www.bilibili.com/video/BV1NfU4ztEFU/'
]) {
  test('video_review takes priority even at zero on ' + url, async () => {
    const h = harness([[74, 0].map((count, index) => ({
      ...video(index + 3), video_review: count, review: 7746,
      stat: { view: 204000, danmaku: 999, reply: 123 }
    }))], url);
    await h.scan();
    await h.scan();
    assert.deepEqual([...h.nodes].map(card =>
      card.children[0].children[1].children[1]['aria-label']), ['弹幕量 74', '弹幕量 0']);
  });
}

test('search courses with empty duration obey the independent views threshold', () => {
  const h = harness([], 'https://search.bilibili.com/all?keyword=gpt');
  const count = { textContent: '1.2万' };
  const stats = {
    children: [], querySelectorAll: () => [],
    querySelector: selector => selector.endsWith('.bili-video-card__stats--item') ? count : null
  };
  const card = {
    matches: () => false, querySelectorAll: () => [],
    querySelector: selector => ({
      '.bili-video-card__wrap': {},
      '.bili-video-card__stats': stats,
      'a[href*="/cheese/play/"]': {}
    })[selector] || null
  };
  assert.equal(h.courseReason(card, true), 'views');
  assert.equal(h.courseReason(card, false), undefined);
  count.textContent = '6501';
  assert.equal(h.courseReason(card, true), 'views');
  for (const text of ['2万', '20001', '']) {
    count.textContent = text;
    assert.equal(h.courseReason(card, true), undefined);
  }
});
