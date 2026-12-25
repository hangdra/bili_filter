'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const SF = require('../shared.js');

function harness(url = 'https://www.bilibili.com/') {
  const context = {
    BiliFilter: SF, AbortSignal, URLSearchParams,
    location: new URL(url),
    document: { createElement: () => ({ children: [] }) },
    window: { setTimeout() {} }
  };
  const source = fs.readFileSync(require.resolve('../content.js'), 'utf8');
  vm.runInNewContext(source.slice(0, source.indexOf('  const observer = new MutationObserver')) + `
    state = SF.normalizeState({ minViews: 20000, minViewsEnabled: false, searchMinViewsEnabled: true });
    globalThis.courseReason = (card, enabled) => {
      state = SF.normalizeState({ minViews: 20000, minViewsEnabled: false, searchMinViewsEnabled: enabled });
      const info = extractBiliVideoCard(card, Date.now());
      return info && getHideReason(info, null)?.reason;
    };
    globalThis.isPlaceholderCard = isPlaceholderCard;
  })();`, context);
  return context;
}

test('search courses with empty duration obey the independent views threshold', () => {
  const h = harness('https://search.bilibili.com/all?keyword=gpt');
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

test('blocked cards collapse in place without fetching replacement videos', () => {
  const root = path.join(__dirname, '..');
  const css = fs.readFileSync(path.join(root, 'content.css'), 'utf8');
  const source = fs.readFileSync(path.join(root, 'content.js'), 'utf8');
  assert.match(css, /\[data-bili-filter-hidden\][^{]*\{[^}]*display:\s*none\s*!important/);
  assert.doesNotMatch(css, /bili-filter-replacement/);
  assert.doesNotMatch(source, /bili-filter-replacement|data-bili-filter-slot|fetchCandidates|function refill/);
  assert.doesNotMatch(source, /api\.bilibili\.com/);
});

test('home feed skeleton cards are placeholders except inside the carousel', () => {
  const home = harness('https://www.bilibili.com/');
  const search = harness('https://search.bilibili.com/all?keyword=gpt');
  const card = (options) => ({
    matches: () => options.matches !== false,
    closest: selector => options.inSwipe && selector === '.recommended-swipe' ? {} : null,
    querySelector: selector => options.skeleton && selector.includes('.bili-video-card__skeleton') ? {} : null
  });
  assert.equal(home.isPlaceholderCard(card({ skeleton: true })), true);
  assert.equal(home.isPlaceholderCard(card({ skeleton: true, inSwipe: true })), false);
  assert.equal(home.isPlaceholderCard(card({ skeleton: false })), false);
  assert.equal(home.isPlaceholderCard(card({ skeleton: true, matches: false })), false);
  assert.equal(search.isPlaceholderCard(card({ skeleton: true })), false);
});
