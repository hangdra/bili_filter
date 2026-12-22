'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const SF = require('../shared.js');

function harness(pages) {
  const requests = [];
  const nodes = new Set();
  const context = {
    BiliFilter: SF, AbortSignal, URLSearchParams,
    location: new URL('https://www.bilibili.com/'),
    document: { createElement: () => ({ append() {}, remove() { this.parentNode = null; nodes.delete(this); } }) },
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
      append(node) { node.parentNode = this; nodes.add(node); }
    }
  }));
  return { entries, requests, nodes, async scan(enabled = true) {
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
  assert.deepEqual([...h.nodes].map(n => SF.parseBvid(n.href)), [video(5).bvid, video(6).bvid]);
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
  const modes = () => slots.map(slot => slot.getAttribute('data-bili-filter-home'));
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
