'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const SF = require('../shared.js');

const HOUR = 3600000;
const DAY = 24 * HOUR;

function localTime(year, month, day, hour, minute) {
  return new Date(year, month - 1, day, hour || 0, minute || 0, 0, 0).getTime();
}

test('parsePublishTime understands the relative labels on Bilibili cards', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  assert.equal(SF.parsePublishTime('· 3天前', now), now - 3 * DAY);
  assert.equal(SF.parsePublishTime('· 11小时前', now), now - 11 * HOUR);
  assert.equal(SF.parsePublishTime('· 昨天 06:10', now), localTime(2026, 12, 14, 6, 10));
  assert.equal(SF.parsePublishTime('· 12月10日', now), localTime(2026, 12, 10));
  assert.equal(SF.parsePublishTime('· 12月20日', now), localTime(2025, 12, 20));
  assert.equal(SF.parsePublishTime('刚刚', now), now);
  assert.equal(SF.parsePublishTime('2025-11-02 08:30', now), localTime(2025, 11, 2, 8, 30));
  assert.equal(SF.parsePublishTime('03:42', now), localTime(2026, 12, 15, 3, 42));
});

test('parsePublishTime only accepts actual date/time fields and the label guard is tight', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  assert.equal(SF.parsePublishTime('03:42', now), localTime(2026, 12, 15, 3, 42));
  assert.equal(SF.parsePublishTime('1.2万', now), null);
  assert.equal(SF.parsePublishTime('广告', now), null);
  assert.equal(SF.parsePublishTime('', now), null);
  assert.equal(SF.isPublishTimeLabel('03:42'), false);
  assert.equal(SF.isPublishTimeLabel('今天 06:10'), true);
  assert.equal(SF.isPublishTimeLabel('今天吃什么'), false);
  assert.equal(SF.isPublishTimeLabel('3天前'), true);
});

test('heat score normalizes by age and lets a fast new video beat an older slow one', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  assert.equal(SF.computeHeatScore(1000, null, now), null);
  assert.equal(SF.computeHeatScore(null, now - DAY, now), null);

  const oldSlow = SF.computeHeatScore(1500, now - 5 * DAY, now);
  const newFast = SF.computeHeatScore(800, now - HOUR, now);
  assert.ok(newFast > oldSlow, 'age correction should favor the fast new upload');
  assert.ok(SF.computeHeatScore(1000, now - DAY, now) < SF.computeHeatScore(1000, now - HOUR, now));
  assert.ok(SF.computeHeatScore(0, now - HOUR, now) >= 0);
});

test('computeHeatCutoff keeps the top percentage and treats 100% as show-all', () => {
  const scores = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10];
  assert.equal(SF.computeHeatCutoff(scores, 100), null);
  assert.equal(SF.computeHeatCutoff([], 10), null);
  assert.equal(SF.computeHeatCutoff(scores, 20), 90);
  assert.equal(SF.computeHeatCutoff(scores, 1), 100);
  assert.equal(SF.computeHeatCutoff([42], 1), 42);
});

test('custom heat formulas parse safely and validate finite increasing results', () => {
  const defaultValidation = SF.validateHeatFormula('views / (hours + 8) ^ 0.65');
  assert.equal(defaultValidation.ok, true);
  assert.ok(Math.abs(defaultValidation.evaluate(1000, 24) - SF.computeHeatFromAge(1000, 24)) < 1e-9);

  const chinese = SF.validateHeatFormula('播放量 / (小时 + 8) ^ 0.65');
  assert.equal(chinese.ok, true);
  const logFormula = SF.validateHeatFormula('log(views + 1) / (hours + 8) ^ 0.1');
  assert.equal(logFormula.ok, true);
  assert.equal(SF.validateHeatFormula('views + foo').ok, false);
  assert.equal(SF.validateHeatFormula('log(views)').ok, false);
  assert.equal(SF.validateHeatFormula('100').ok, false);
  assert.equal(SF.validateHeatFormula('views / 0').ok, false);
  assert.equal(SF.validateHeatFormula('').ok, false);
  assert.equal(SF.validateHeatFormula('(views + 8').ok, false);
});

test('reference minimum views can be solved for default and custom formulas', () => {
  const threshold = 258.8;
  const direct = SF.computeMinViewsForAge(threshold, 0);
  assert.equal(SF.findMinViewsForAge(SF.DEFAULT_COMBO_FORMULA, threshold, 0), direct);
  assert.equal(SF.findMinViewsForAge('views / (hours + 8)', 100, 0), 800);
  assert.equal(SF.findMinViewsForAge('views / (hours + 8)', 100, 1), 3200);
  assert.equal(SF.findMinViewsForAge('log(views + 1) / (hours + 8) ^ 0.1', 1000, 0), null);
});

test('video samples store raw age and views, and old history follows retention', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  assert.deepEqual(SF.createVideoSample(1000, now - 2 * HOUR, now), [2, 1000, now, '', '', '']);
  assert.deepEqual(
    SF.createVideoSample(1000, now - 2 * HOUR, now, {
      bvid: 'https://www.bilibili.com/video/BV1xx411c7mD/?spm=test',
      type: '视频|游戏|唱见',
      author: ' 测试UP '
    }),
    [2, 1000, now, 'BV1xx411c7mD', '游戏|唱见', '测试UP']
  );
  assert.equal(SF.createVideoSample(null, now - 2 * HOUR, now), null);
  assert.equal(SF.createVideoSample(1000, null, now), null);
  assert.equal(SF.formatSampleType(true, ['游戏', '游戏', '广告']), '游戏|广告');
  assert.equal(SF.formatSampleType(true, ['视频', '游戏']), '游戏');
  assert.equal(SF.formatSampleType(true, []), '视频');
  assert.equal(SF.formatSampleType(false, []), '');

  const oldKey = SF.localDateKey(now - 95 * DAY);
  const yesterdayKey = SF.localDateKey(now - DAY);
  const todayKey = SF.localDateKey(now);
  const rawStore = {
    daily: {
      [oldKey]: [[1, 1000]],
      [yesterdayKey]: [[2, 1000], [3, 2000]],
      [todayKey]: [[0, 500], [2, 'bad']],
      'bad-key': [[1, 1]]
    }
  };
  const defaultStore = SF.normalizeSampleStore(rawStore, now);
  assert.deepEqual(Object.keys(defaultStore.daily), [oldKey, yesterdayKey, todayKey]);
  const store = SF.normalizeSampleStore(rawStore, now, 90);
  assert.deepEqual(Object.keys(store.daily), [yesterdayKey, todayKey]);
  assert.deepEqual(store.daily[yesterdayKey], [
    [2, 1000, now, '', '', ''],
    [3, 2000, now, '', '', '']
  ]);
  assert.deepEqual(store.daily[todayKey], [[0, 500, now, '', '', '']]);

  const accepted = SF.addVideoSamples(store, [[4, 3000], [-1, 1], [2, 4000]], now, now);
  assert.equal(accepted, 2);
  assert.deepEqual(store.daily[todayKey], [
    [0, 500, now, '', '', ''],
    [4, 3000, now, '', '', ''],
    [2, 4000, now, '', '', '']
  ]);
});

test('video samples are deduplicated by BV id and seen time', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  const todayKey = SF.localDateKey(now);
  const seenAt = now - HOUR;
  const otherSeenAt = now - 2 * HOUR;
  const store = { daily: {} };

  let result = SF.addVideoSamplesWithResult(store, [
    [24, 1000, seenAt, 'BV1xx411c7mD', '视频', 'UP'],
    [24, 1000, seenAt, 'BV1xx411c7mD', '视频', 'UP'],
    [26, 2000, seenAt, 'BV1xx411c7mD', '视频', 'UP']
  ], seenAt, now, 360);
  assert.deepEqual(result, { accepted: 1, duplicates: 2, invalid: 0 });

  result = SF.addVideoSamplesWithResult(
    store,
    [[24, 1000, seenAt, 'BV1xx411c7mD', '视频', 'UP']],
    seenAt,
    now,
    360
  );
  assert.deepEqual(result, { accepted: 0, duplicates: 1, invalid: 0 });

  result = SF.addVideoSamplesWithResult(
    store,
    [[24, 1000, otherSeenAt, 'BV1xx411c7mD', '视频', 'UP']],
    otherSeenAt,
    now,
    360
  );
  assert.deepEqual(result, { accepted: 1, duplicates: 0, invalid: 0 });
  assert.equal(store.daily[todayKey].length, 2);

  result = SF.addVideoSamplesWithResult(store, [
    [1, 300, seenAt, '', '广告', '广告UP'],
    [1, 300, seenAt, '', '广告', '广告UP'],
    [2, 400, seenAt, '', '广告', '广告UP']
  ], seenAt, now, 360);
  assert.deepEqual(result, { accepted: 2, duplicates: 1, invalid: 0 });

  const normalized = SF.normalizeSampleStore(store, now, 360);
  assert.equal(normalized.daily[todayKey].length, 4);
});

test('combo profile waits for 10,000 samples and uses the selected window', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  const todayKey = SF.localDateKey(now);
  const sampleList = (count) => Array.from({ length: count }, (_, index) => [0, index + 1]);

  const below = { daily: { [todayKey]: sampleList(9999) } };
  let profile = SF.computeComboProfile(below, 30, 20, now);
  assert.equal(profile.sampleCount, 9999);
  assert.equal(profile.ready, false);
  assert.equal(profile.threshold, null);

  const above = { daily: { [todayKey]: sampleList(10000) } };
  profile = SF.computeComboProfile(above, 30, 20, now);
  assert.equal(profile.sampleCount, 10000);
  assert.equal(profile.ready, true);
  assert.ok(Math.abs(profile.threshold - SF.computeHeatFromAge(8001, 0)) < 1e-9);

  const allPass = SF.computeComboProfile(above, 30, 100, now);
  assert.equal(allPass.ready, true);
  assert.equal(allPass.threshold, null);

  const oldKey = SF.localDateKey(now - 10 * DAY);
  const windowed = { daily: { [oldKey]: sampleList(10000), [todayKey]: [[0, 1000]] } };
  const sevenDays = SF.computeComboProfile(windowed, 7, 20, now);
  assert.equal(sevenDays.sampleCount, 1);
  assert.equal(sevenDays.ready, false);
  const thirtyDays = SF.computeComboProfile(windowed, 30, 20, now);
  assert.equal(thirtyDays.sampleCount, 10001);
  assert.equal(thirtyDays.ready, true);
});

test('combo profile threshold follows the saved custom formula', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  const store = { daily: { [SF.localDateKey(now)]: Array.from({ length: 10000 }, () => [0, 1000]) } };
  const customFormula = 'views / (hours + 8)';
  const profile = SF.computeComboProfile(store, 30, 50, now, customFormula);
  assert.equal(profile.ready, true);
  assert.equal(profile.threshold, SF.validateHeatFormula(customFormula).evaluate(1000, 0));
  assert.equal(SF.normalizeState({ comboFormula: customFormula }).comboFormula, customFormula);
  assert.equal(SF.normalizeState({ comboFormula: 'views + bad' }).comboFormula, SF.DEFAULT_COMBO_FORMULA);
});

test('reference view counts invert the heat formula at ten age marks', () => {
  assert.deepEqual(SF.COMBO_REFERENCE_DAY_MARKS, [0, 1, 2, 3, 4, 5, 6, 7, 14, 30]);
  const threshold = 258.8;
  for (const days of SF.COMBO_REFERENCE_DAY_MARKS) {
    const minViews = SF.computeMinViewsForAge(threshold, days);
    assert.ok(SF.computeHeatFromAge(minViews, days * 24) >= threshold);
    assert.ok(SF.computeHeatFromAge(minViews - 1, days * 24) < threshold);
  }
  assert.equal(SF.computeMinViewsForAge(null, 0), null);
});

test('normalizeState migrates old state and forbids blocking the built-in video type', () => {
  const state = SF.normalizeState({
    enabled: false,
    minViews: 2000,
    blockedTags: ['视频', '广告', ' 广告 '],
    learned: {
      视频: { tag: '视频', count: 4 },
      广告: { tag: '广告', count: 2 }
    }
  });
  assert.equal(state.schemaVersion, 4);
  assert.deepEqual(state.blockedTags, ['广告']);
  assert.equal(state.comboEnabled, false);
  assert.equal(state.comboTopPercent, 20);
  assert.equal(state.comboWindowDays, 30);
  assert.equal(state.comboFormula, SF.DEFAULT_COMBO_FORMULA);
  assert.equal(state.comboProfile.ready, false);
  assert.equal(state.comboProfile.formulaVersion, 1);
  assert.equal(state.stats.totalBlocked, 0);
  assert.deepEqual(state.stats.daily, {});
  assert.deepEqual(state.stats.byReason, { type: 0, combo: 0, views: 0 });
  assert.deepEqual(state.stats.byTag, {});
  assert.equal(SF.isNonBlockableType('视频'), true);
  assert.equal(SF.addBlockedTag(state, '视频').reason, 'locked');
  assert.equal(SF.addBlockedTag(state, '唱见').added, true);
  assert.equal(SF.normalizeState({ comboTopPercent: 999 }).comboTopPercent, 100);
  assert.equal(SF.normalizeState({ comboTopPercent: 0 }).comboTopPercent, 1);
  assert.equal(SF.normalizeState({ comboWindowDays: 999 }).comboWindowDays, 360);
  assert.equal(SF.normalizeState({ retentionDays: 400, comboWindowDays: 400 }).comboWindowDays, 400);
  assert.equal(SF.normalizeState({ retentionDays: 30, comboWindowDays: 400 }).comboWindowDays, 30);
  assert.equal(SF.normalizeState({ comboWindowDays: 0 }).comboWindowDays, 7);
  assert.equal(SF.normalizeComboProfile({ sampleCount: 9999, ready: true, threshold: 10 }, 30).ready, false);
  assert.equal(SF.normalizeComboProfile({ sampleCount: 9999, ready: true, threshold: 10 }, 30).threshold, null);
  assert.equal(SF.normalizeComboProfile({ sampleCount: 10000, ready: false, threshold: 10 }, 30).ready, true);
});

test('comment keywords normalize, deduplicate and match text or emoji codes', () => {
  const state = SF.normalizeState({
    commentKeywords: [' 狗头 ', '[Doge_金箍]', '[doge_金箍]', '', '   ', 'ＡＢＣ']
  });
  assert.deepEqual(state.commentKeywords, ['狗头', '[Doge_金箍]', 'ＡＢＣ']);
  assert.equal(state.commentEnabled, true);
  assert.equal(state.commentSubEnabled, false);

  assert.equal(SF.findCommentKeyword(state.commentKeywords, '这人说的什么玩意[doge_金箍]'), '[Doge_金箍]');
  assert.equal(SF.findCommentKeyword(state.commentKeywords, '一条普通评论'), '');
  assert.equal(SF.findCommentKeyword(state.commentKeywords, 'abc 测试'), 'ＡＢＣ');
  assert.equal(SF.findCommentKeyword(state.commentKeywords, '全角　空格 也不影响'), '');
  assert.equal(SF.cleanCommentKeyword('a'.repeat(SF.MAX_COMMENT_KEYWORD_LENGTH + 1)), '');
  assert.equal(SF.findCommentKeyword([''], '任何内容'), '');
});

test('comment keyword add and remove ignore case and full-width differences', () => {
  const state = SF.createDefaultState();
  assert.equal(SF.addCommentKeyword(state, '[doge_金箍]').added, true);
  assert.equal(SF.addCommentKeyword(state, ' [DOGE_金箍] ').reason, 'duplicate');
  assert.deepEqual(state.commentKeywords, ['[doge_金箍]']);
  assert.equal(SF.removeCommentKeyword(state, '[doge_金箍]'), true);
  assert.equal(SF.removeCommentKeyword(state, '[doge_金箍]'), false);
  assert.equal(state.commentKeywords.length, 0);
});

test('block counts track all time and the rolling seven calendar days', () => {
  const state = SF.createDefaultState();
  const now = localTime(2026, 12, 15, 12, 0);
  SF.recordBlockedCount(state, 5, now);
  SF.recordBlockedCount(state, 3, now - 2 * DAY);
  SF.recordBlockedCount(state, 7, now - 8 * DAY);
  SF.recordBlockedCount(state, 100000, now - 20 * DAY);

  // A single report message is capped at MAX_BLOCKED_REPORT; content.js sends
  // larger batches in multiple messages.
  assert.equal(state.stats.totalBlocked, 1015);
  assert.equal(SF.countRecentBlocks(state.stats, now, 7), 8);
  assert.equal(SF.countRecentBlocks(state.stats, now + DAY, 7), 8);
  assert.equal(SF.countRecentBlocks(state.stats, now + 7 * DAY, 7), 0);
  assert.equal(SF.localDateKey(now), '2026-12-15');
});

test('block breakdown records reasons and matched blocked types', () => {
  const state = SF.createDefaultState();
  const now = localTime(2026, 12, 15, 12, 0);
  SF.recordBlockedCount(state, 2, now, {
    byReason: { type: 1, combo: 1, views: 0 },
    byTag: { 广告: 1 }
  });
  SF.recordBlockedCount(state, 1, now, {
    byReason: { type: 1, combo: 0, views: 0 },
    byTag: { 游戏: 1 }
  });
  SF.recordBlockedCount(state, 3, now, {
    byReason: { type: 0, combo: 1, views: 2 }
  });

  assert.equal(state.stats.totalBlocked, 6);
  assert.equal(state.stats.commentBlocked, 0);
  assert.deepEqual(state.stats.byReason, { type: 2, combo: 2, views: 2 });
  assert.deepEqual(state.stats.byTag, { 广告: 1, 游戏: 1 });

  SF.recordCommentBlockedCount(state, 4, now);
  SF.recordCommentBlockedCount(state, 0, now);
  SF.recordCommentBlockedCount(state, 2, now);
  assert.equal(state.stats.commentBlocked, 6);
  assert.equal(SF.normalizeStats({ commentBlocked: 12 }, now).commentBlocked, 12);
  assert.equal(SF.normalizeStats({}, now).commentBlocked, 0);
});

test('daily buckets are pruned but the total is retained', () => {
  const before = localTime(2026, 1, 1, 12, 0);
  const now = localTime(2026, 12, 15, 12, 0);
  const normalized = SF.normalizeStats({
    totalBlocked: 12345,
    daily: {
      '2026-01-01': 100,
      '2026-12-14': 4,
      '2026-12-15': 6,
      'not-a-date': 9,
      '2026-12-13': -2
    },
    updatedAt: before
  }, now, 90);
  assert.equal(normalized.totalBlocked, 12345);
  assert.deepEqual(normalized.daily, { '2026-12-14': 4, '2026-12-15': 6 });
});

test('type distribution always includes a locked 视频 item with percentages', () => {
  const state = SF.createDefaultState();
  SF.recordLearnedTags(state, ['广告', '唱见', '广告'], Date.now());
  SF.recordLearnedTags(state, ['视频', '视频'], Date.now());

  const distribution = SF.getTypeDistribution(state);
  assert.equal(distribution.total, 5);
  const video = distribution.items.find((item) => item.tag === '视频');
  const ad = distribution.items.find((item) => item.tag === '广告');
  assert.equal(video.locked, true);
  assert.equal(video.count, 2);
  assert.equal(video.percent, 40);
  assert.equal(ad.count, 2);
  assert.equal(ad.percent, 40);
  assert.ok(Math.abs(distribution.items.reduce((sum, item) => sum + item.percent, 0) - 100) < 1e-9);

  const empty = SF.getTypeDistribution(SF.createDefaultState());
  assert.equal(empty.total, 0);
  assert.equal(empty.items.length, 1);
  assert.equal(empty.items[0].tag, '视频');
  assert.equal(empty.items[0].locked, true);
  assert.equal(empty.items[0].percent, 0);
});

test('formatPercent keeps useful precision around the extremes', () => {
  assert.equal(SF.formatPercent(0), '0%');
  assert.equal(SF.formatPercent(0.04), '<0.1%');
  assert.equal(SF.formatPercent(12.34), '12.3%');
  assert.equal(SF.formatPercent(100), '100%');
});

test('history CSV exports legacy samples with a uniform scrape time and blank BV/type/UP', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  const exportedAt = Date.UTC(2026, 11, 15, 5, 0, 0);
  const store = {
    daily: {
      [SF.localDateKey(now)]: [[24, 1000], [48, 2000]],
      [SF.localDateKey(now - DAY)]: [[0.5, 300]]
    }
  };
  const exported = SF.formatHistoryCsv(store, exportedAt, now);
  assert.equal(exported.count, 3);
  assert.equal(exported.exportTime, '2026-12-15 13:00:00');
  const lines = exported.csv.split('\r\n');
  assert.equal(lines[0], '距发布天数,刷到时播放量,导出时间(北京时间),刷到视频时间,BV号,类型,UP主名称');
  assert.equal(lines.length, 4);
  const cells = lines[1].split(',');
  assert.equal(cells.length, 7);
  assert.equal(cells[2], '2026-12-15 13:00:00');
  assert.equal(cells[3], '2026-12-15 12:00:00');
  assert.equal(cells[4], '');
  assert.equal(cells[5], '');
  assert.equal(cells[6], '');
  assert.deepEqual(cells.slice(0, 2).map(Number), [0.020833, 300]);

  const parsed = SF.parseHistoryCsv('\uFEFF' + exported.csv);
  assert.equal(parsed.total, 3);
  assert.equal(parsed.skipped, 0);
  assert.equal(parsed.groups.length, 1);
  assert.equal(parsed.groups[0].seenAt, now);
  assert.deepEqual(parsed.groups[0].samples, [
    [0.5, 300, now, '', '', ''],
    [24, 1000, now, '', '', ''],
    [48, 2000, now, '', '', '']
  ]);
});

test('history CSV preserves per-sample scrape time, BV id, type and uploader', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  const exportedAt = Date.UTC(2026, 11, 15, 5, 0, 0);
  const videoSeenAt = now - 2 * HOUR;
  const adSeenAt = now - HOUR;
  const store = {
    daily: {
      [SF.localDateKey(now)]: [
        [24, 1000, videoSeenAt, 'BV1xx411c7mD', '视频|游戏|唱见', '测试UP'],
        [0.5, 300, adSeenAt, '', '广告,测试', '广告UP']
      ]
    }
  };
  const exported = SF.formatHistoryCsv(store, exportedAt, now);
  assert.equal(exported.count, 2);
  assert.ok(exported.csv.includes('"广告,测试"'));
  const parsed = SF.parseHistoryCsv(exported.csv, now);
  assert.equal(parsed.total, 2);
  assert.equal(parsed.skipped, 0);
  assert.equal(parsed.groups.length, 2);
  assert.deepEqual(parsed.groups[0], {
    seenAt: videoSeenAt,
    samples: [[24, 1000, videoSeenAt, 'BV1xx411c7mD', '游戏|唱见', '测试UP']]
  });
  assert.deepEqual(parsed.groups[1], {
    seenAt: adSeenAt,
    samples: [[0.5, 300, adSeenAt, '', '广告,测试', '广告UP']]
  });
  assert.equal(SF.parseBvid('//www.bilibili.com/video/BV1xx411c7mD/?p=1'), 'BV1xx411c7mD');
  assert.equal(SF.parseBvid('not-a-bvid'), '');
  assert.equal(SF.parseBvid('https://www.bilibili.com/video/BV1xx411c7mD/?x=BVzzzzzzzzzz'), 'BV1xx411c7mD');
});

test('retention setting expires samples, daily stats and learned types, and caps combo window', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  assert.equal(SF.createDefaultState().retentionDays, SF.DEFAULT_RETENTION_DAYS);
  assert.equal(SF.DEFAULT_RETENTION_DAYS, 360);
  const configured = SF.normalizeState({ retentionDays: 30, comboWindowDays: 90 }, now);
  assert.equal(configured.retentionDays, 30);
  assert.equal(configured.comboWindowDays, 30);
  assert.equal(SF.normalizeState({ retentionDays: 1 }).retentionDays, SF.MIN_RETENTION_DAYS);
  assert.equal(SF.normalizeState({ retentionDays: 99999 }).retentionDays, SF.MAX_RETENTION_DAYS);

  const keptKey = SF.localDateKey(now - 29 * DAY);
  const expiredKey = SF.localDateKey(now - 31 * DAY);
  const sampleStore = SF.normalizeSampleStore({
    daily: {
      [keptKey]: [[1, 1000]],
      [expiredKey]: [[1, 2000]]
    }
  }, now, 30);
  assert.deepEqual(Object.keys(sampleStore.daily), [keptKey]);

  const stats = SF.normalizeStats({
    daily: { [keptKey]: 3, [expiredKey]: 4 }
  }, now, 30);
  assert.deepEqual(stats.daily, { [keptKey]: 3 });

  const old = now - 31 * DAY;
  const state = SF.normalizeState({
    retentionDays: 30,
    learned: {
      旧类型: { tag: '旧类型', count: 1, firstSeen: old, lastSeen: old },
      新类型: { tag: '新类型', count: 1, firstSeen: now - DAY, lastSeen: now - DAY }
    }
  }, now);
  assert.equal(state.learned['旧类型'], undefined);
  assert.ok(state.learned['新类型']);
});

test('history CSV import skips invalid rows and accepts headerless files', () => {
  const now = localTime(2026, 12, 15, 12, 0);
  const headerless = SF.parseHistoryCsv('1,1000,2026-12-15 13:00:00\n2,bad,2026-12-15 13:00:00\n3,3000,not-a-time');
  assert.equal(headerless.total, 1);
  assert.equal(headerless.skipped, 2);
  assert.deepEqual(
    headerless.groups[0].samples,
    [[24, 1000, Date.UTC(2026, 11, 15, 5, 0, 0), '', '', '']]
  );

  assert.equal(SF.parseBeijingTime('2026-12-15 13:00:00'), Date.UTC(2026, 11, 15, 5, 0, 0));
  assert.equal(SF.parseBeijingTime('not-a-time'), null);
  assert.equal(SF.formatBeijingTime(Date.UTC(2026, 11, 15, 5, 0, 0)), '2026-12-15 13:00:00');
  assert.equal(SF.localDateKey(now), '2026-12-15');
});
