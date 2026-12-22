/* global BiliFilter */
'use strict';

if (typeof importScripts === 'function') importScripts('shared.js', 'sample-db.js');
const DB = self.SampleDB;

const SF = self.BiliFilter;
const STORAGE_KEY = SF.STORAGE_KEY;
const VIDEO_SAMPLES_KEY = SF.VIDEO_SAMPLES_KEY;
const COMMENT_KEYWORDS_KEY = SF.COMMENT_KEYWORDS_KEY;
const DAILY_CLEANUP_ALARM = 'biliFilterDailyCleanup';
const DAILY_CLEANUP_MINUTES = 24 * 60;

// Serialize read-modify-write operations so concurrent messages cannot lose updates.
let operationQueue = Promise.resolve();

function enqueue(task) {
  const run = operationQueue.then(task, task);
  operationQueue = run.catch(() => {});
  return run;
}

async function readState(now) {
  const result = await chrome.storage.local.get([STORAGE_KEY, COMMENT_KEYWORDS_KEY]);
  const state = SF.normalizeState(result[STORAGE_KEY], now);
  // Keep a second copy of the comment block list. If the main state record is
  // ever lost or reset, the list is restored instead of silently emptying.
  const backup = SF.normalizeState(
    { commentKeywords: result[COMMENT_KEYWORDS_KEY] },
    now
  ).commentKeywords;
  if (backup.length > 0) {
    const keywords = state.commentKeywords.slice();
    const keys = new Set(keywords.map(SF.normalizeCommentKeyword));
    for (const keyword of backup) {
      const key = SF.normalizeCommentKeyword(keyword);
      if (!key || keys.has(key)) continue;
      keys.add(key);
      keywords.push(keyword);
      if (keywords.length >= SF.MAX_COMMENT_KEYWORDS) break;
    }
    state.commentKeywords = keywords;
  }
  return state;
}

let initialized = false;
let pendingSamples = 0;
const REFRESH_MS = 5 * 60000;
const PROFILE_REVISION_KEY = 'biliComputedHistoryRevision';

async function ensureHistory(state, now) {
  if (initialized) return;
  const old = await chrome.storage.local.get(VIDEO_SAMPLES_KEY);
  await DB.migrate(old[VIDEO_SAMPLES_KEY], now, state.retentionDays);
  if (old[VIDEO_SAMPLES_KEY] !== undefined) await chrome.storage.local.remove(VIDEO_SAMPLES_KEY);
  initialized = true;
}

async function writeState(state, revision, now) {
  const normalized = SF.normalizeState(state, now);
  const payload = {
    [STORAGE_KEY]: normalized,
    [COMMENT_KEYWORDS_KEY]: normalized.commentKeywords
  };
  if (revision !== undefined) {
    payload[SF.HISTORY_REVISION_KEY] = revision;
    payload[PROFILE_REVISION_KEY] = revision;
  }
  await chrome.storage.local.set(payload);
  return normalized;
}

async function recompute(state, now) {
  const store = await DB.read(now, state.comboWindowDays, 'scores');
  state.comboProfile = SF.computeComboProfile(
    store, state.comboWindowDays, state.comboTopPercent, now,
    state.comboFormula, state.retentionDays, state.comboMinSamples
  );
  const saved = await writeState(state, store.info.revision, now);
  pendingSamples = 0;
  return saved;
}

async function refreshComboProfile(options = {}) {
  const now = Date.now();
  const state = await readState(now);
  await ensureHistory(state, now);
  const { info } = await DB.update({ ...options, now, retention: state.retentionDays });
  if (options.useCache && SF.localDateKey(state.comboProfile.computedAt) === SF.localDateKey(now)) {
    const stored = await chrome.storage.local.get(PROFILE_REVISION_KEY);
    if (stored[PROFILE_REVISION_KEY] === info.revision) return state;
  }
  return recompute(state, now);
}

function ensureInitialized() {
  return refreshComboProfile();
}

function cleanupExpiredData() {
  return enqueue(ensureInitialized);
}

function mutate(mutator) {
  return enqueue(async () => {
    const state = await readState();
    const result = mutator(state);
    const normalized = await writeState(state);
    return { state: normalized, result };
  });
}

function mutateRule(key, mutator) {
  return mutate(state => SF.editRule(state, key, mutator));
}

function mutateWithComboProfile(mutator) {
  return enqueue(async () => {
    const now = Date.now();
    const state = await readState(now);
    await ensureHistory(state, now);
    const result = SF.editRule(state, 'combo', mutator);
    const normalized = await recompute(state, now);
    return { state: normalized, result };
  });
}

async function appendSamplesAndRefresh(samples, seenAt, importing = false, last = true) {
  const now = Date.now();
  let state = await readState(now);
  const waking = !initialized;
  await ensureHistory(state, now);
  const result = await DB.update({ samples, seenAt, now, retention: state.retentionDays });
  pendingSamples += result.accepted;
  const profile = state.comboProfile;
  const due = waking || result.removed || pendingSamples >= 500 ||
    now - profile.computedAt >= REFRESH_MS ||
    (!profile.ready && profile.sampleCount + pendingSamples >= state.comboMinSamples);
  if (importing ? last : due) {
    state = await recompute(state, now);
  } else if (!importing && result.accepted) {
    await chrome.storage.local.set({ [SF.HISTORY_REVISION_KEY]: result.info.revision });
  }
  return { accepted: result.accepted, duplicates: result.duplicates, state };
}

function isBilibiliTab(sender) {
  try {
    // sender.url is available for content-script messages even when the tab URL
    // itself is hidden (no "tabs" permission). Fall back to sender.tab.url.
    const rawUrl = sender.url || (sender.tab && sender.tab.url) || '';
    const url = new URL(rawUrl);
    return url.protocol === 'https:' && (url.hostname === 'bilibili.com' || url.hostname.endsWith('.bilibili.com'));
  } catch (error) {
    return false;
  }
}

function isExtensionPage(sender) {
  try {
    if (!sender || sender.id !== chrome.runtime.id || typeof sender.url !== 'string') {
      return false;
    }
    // Chrome serves extension pages from chrome-extension:// and Safari serves
    // them from safari-web-extension://. Ask the runtime for this extension's
    // own base URL instead of hardcoding either protocol.
    const extensionRoot = chrome.runtime.getURL('').replace(/\/+$/, '') + '/';
    return sender.url.startsWith(extensionRoot);
  } catch (error) {
    return false;
  }
}

async function handleMessage(message, sender) {
  if (!message || typeof message !== 'object') {
    throw new Error('无效的消息');
  }

  switch (message.type) {
    case 'getState': {
      const state = await enqueue(() => refreshComboProfile({ useCache: true }));
      return { ok: true, state };
    }

    case 'prepareVideoSampleExport':
    case 'clearVideoSamples':
    case 'setSampleLimit': {
      if (!isExtensionPage(sender)) throw new Error('来源页面无效');
      const options = { clear: message.type === 'clearVideoSamples', useCache: message.type === 'prepareVideoSampleExport' };
      if (message.type === 'setSampleLimit') {
        if (!Number.isSafeInteger(message.limit) || message.limit < 0) throw new Error('无效的样本上限');
        options.limit = message.limit;
      }
      const state = await enqueue(() => refreshComboProfile(options));
      return { ok: true, state };
    }

    case 'setRetentionDays': {
      if (!isExtensionPage(sender)) throw new Error('来源页面无效');
      const value = Number(message.days);
      if (
        !Number.isFinite(value) ||
        value < SF.MIN_RETENTION_DAYS ||
        value > SF.MAX_RETENTION_DAYS
      ) {
        throw new Error('数据保留天数无效');
      }
      const now = Date.now();
      const { state } = await enqueue(async () => {
        const current = await readState(now);
        SF.editRule(current, 'combo', draft => {
          draft.retentionDays = SF.clampRetentionDays(value);
        });
        const normalizedCurrent = SF.normalizeState(current, now);
        await ensureHistory(current, now);
        await DB.update({ now, retention: normalizedCurrent.retentionDays });
        const normalized = await recompute(normalizedCurrent, now);
        return { state: normalized };
      });
      return { ok: true, state };
    }

    case 'setEnabled': {
      if (typeof message.enabled !== 'boolean') throw new Error('开关状态无效');
      const { state } = await mutate((draft) => {
        draft.enabled = message.enabled;
      });
      return { ok: true, state };
    }

    case 'setTitleEnabled':
    case 'addTitleKeyword':
    case 'removeTitleKeyword':
    case 'clearTitleKeywords': {
      if (!isExtensionPage(sender)) throw new Error('来源页面无效');
      const { state } = await mutateRule('title', (draft) => {
        if (message.type === 'setTitleEnabled') {
          if (typeof message.enabled !== 'boolean') throw new Error('开关状态无效');
          draft.titleEnabled = message.enabled;
        } else if (message.type === 'addTitleKeyword') {
          const result = SF.addCommentKeyword(draft, message.keyword, 'titleKeywords');
          if (!result.added) throw new Error(result.reason === 'duplicate' ? '该关键词已添加' :
            result.reason === 'limit' ? '标题关键词已达上限' : '请输入有效的标题关键词');
        } else if (message.type === 'removeTitleKeyword') {
          SF.removeCommentKeyword(draft, message.keyword, 'titleKeywords');
        } else {
          draft.titleKeywords = [];
        }
      });
      return { ok: true, state };
    }

    case 'setCommentEnabled': {
      if (typeof message.enabled !== 'boolean') throw new Error('评论屏蔽状态无效');
      const { state } = await mutateRule('comment', (draft) => {
        draft.commentEnabled = message.enabled;
      });
      return { ok: true, state };
    }

    case 'setCommentSubEnabled': {
      if (typeof message.enabled !== 'boolean') throw new Error('次级屏蔽状态无效');
      const { state } = await mutateRule('comment', (draft) => {
        draft.commentSubEnabled = message.enabled;
      });
      return { ok: true, state };
    }

    case 'setSearchMinViewsEnabled':
    case 'setMinViewsEnabled': {
      if (typeof message.enabled !== 'boolean') throw new Error('播放量规则状态无效');
      const { state } = await mutateRule('views', (draft) => {
        if (message.type === 'setMinViewsEnabled') draft.minViewsEnabled = message.enabled;
        draft.searchMinViewsEnabled = message.enabled;
      });
      return { ok: true, state };
    }

    case 'setBlockAllLive': {
      if (typeof message.enabled !== 'boolean') throw new Error('直播屏蔽状态无效');
      const { state } = await mutateRule('type', (draft) => {
        draft.blockAllLive = message.enabled;
      });
      return { ok: true, state };
    }

    case 'setMinViews': {
      const value = Number(message.minViews);
      if (!Number.isFinite(value) || value < 1 || value > SF.MAX_VIEWS) {
        throw new Error('播放量阈值无效');
      }
      const { state } = await mutateRule('views', (draft) => {
        draft.minViews = Math.round(value);
      });
      return { ok: true, state };
    }

    case 'setComboEnabled': {
      if (typeof message.enabled !== 'boolean') throw new Error('组合屏蔽状态无效');
      const { state } = await mutateWithComboProfile((draft) => {
        draft.comboEnabled = message.enabled;
      });
      return { ok: true, state };
    }

    case 'setComboTopPercent': {
      const value = Number(message.percent);
      if (
        !Number.isFinite(value) ||
        value < SF.MIN_COMBO_TOP_PERCENT ||
        value > SF.MAX_COMBO_TOP_PERCENT
      ) {
        throw new Error('组合屏蔽百分比无效');
      }
      const { state } = await mutateWithComboProfile((draft) => {
        draft.comboTopPercent = Math.round(value);
      });
      return { ok: true, state };
    }

    case 'setComboWindowDays': {
      const value = Number(message.days);
      if (
        !Number.isFinite(value) ||
        value < SF.MIN_COMBO_WINDOW_DAYS ||
        value > SF.MAX_COMBO_WINDOW_DAYS
      ) {
        throw new Error('历史数据窗口无效');
      }
      const { state } = await mutateWithComboProfile((draft) => {
        draft.comboWindowDays = Math.min(Math.round(value), draft.retentionDays);
      });
      return { ok: true, state };
    }

    case 'setComboMinSamples': {
      const value = Number(message.minSamples);
      if (!Number.isSafeInteger(value) || value < 0) {
        throw new Error('启用门槛必须是不小于 0 的整数');
      }
      const { state } = await mutateWithComboProfile((draft) => {
        draft.comboMinSamples = value;
      });
      return { ok: true, state };
    }

    case 'setComboFormula': {
      const validation = SF.validateHeatFormula(message.formula);
      if (!validation.ok) throw new Error(validation.error);
      const { state } = await mutateWithComboProfile((draft) => {
        draft.comboFormula = validation.formula;
      });
      return { ok: true, state };
    }

    case 'addBlockedTag': {
      const tag = SF.cleanTag(message.tag);
      if (!SF.isPlausibleTypeLabel(tag)) throw new Error('类型名称无效');
      const { state, result } = await mutateRule('type', (draft) => SF.addBlockedTag(draft, tag));
      if (!result.added) {
        const messages = {
          duplicate: '该类型已在屏蔽栏中',
          limit: '屏蔽栏已满',
          invalid: '类型名称无效',
          locked: '「视频」是内置类型，不能屏蔽'
        };
        return { ok: false, error: messages[result.reason] || '无法添加类型', state };
      }
      return { ok: true, state, tag: result.tag };
    }

    case 'removeBlockedTag': {
      const { state, result } = await mutateRule('type', (draft) => SF.removeBlockedTag(draft, message.tag));
      return { ok: true, state, removed: result };
    }

    case 'clearLiveBlocking': {
      const { state, result } = await mutateRule('type', (draft) => SF.clearLiveBlocking(draft));
      return { ok: true, state, removed: result };
    }

    case 'addCommentKeyword': {
      const keyword = SF.cleanCommentKeyword(message.keyword);
      if (!keyword) throw new Error('关键词或表情无效');
      const { state, result } = await mutateRule('comment', (draft) => SF.addCommentKeyword(draft, keyword));
      if (!result.added) {
        const messages = {
          duplicate: '该关键词或表情已在屏蔽栏中',
          limit: '评论屏蔽栏已满',
          invalid: '关键词或表情无效'
        };
        return { ok: false, error: messages[result.reason] || '无法添加关键词或表情', state };
      }
      return { ok: true, state, keyword: result.keyword };
    }

    case 'removeCommentKeyword': {
      const { state, result } = await mutateRule('comment', (draft) => SF.removeCommentKeyword(draft, message.keyword));
      return { ok: true, state, removed: result };
    }

    case 'clearCommentKeywords': {
      const { state } = await mutateRule('comment', (draft) => {
        draft.commentKeywords = [];
      });
      return { ok: true, state };
    }

    case 'clearLearned': {
      const { state } = await mutate((draft) => {
        draft.learned = {};
      });
      return { ok: true, state };
    }

    case 'learnTags': {
      if (!isBilibiliTab(sender)) throw new Error('来源页面无效');
      if (!Array.isArray(message.tags)) throw new Error('类型列表无效');
      const tags = message.tags.slice(0, 200);
      const { state, result } = await mutate((draft) => SF.recordLearnedTags(draft, tags, Date.now()));
      return { ok: true, accepted: result, learnedCount: Object.keys(state.learned).length };
    }

    case 'reportBlocked': {
      if (!isBilibiliTab(sender)) throw new Error('来源页面无效');
      const count = Number(message.count);
      if (!Number.isFinite(count) || count <= 0) throw new Error('屏蔽计数无效');
      const { state, result } = await mutate((draft) => SF.recordBlockedCount(
        draft,
        count,
        Date.now(),
        { byReason: message.byReason, byTag: message.byTag }
      ));
      return { ok: true, state, added: result };
    }

    case 'reportCommentBlocked': {
      if (!isBilibiliTab(sender)) throw new Error('来源页面无效');
      const count = Number(message.count);
      if (!Number.isFinite(count) || count <= 0) throw new Error('评论屏蔽计数无效');
      const { state, result } = await mutate((draft) => SF.recordCommentBlockedCount(
        draft,
        count,
        Date.now()
      ));
      return { ok: true, state, added: result };
    }

    case 'recordVideoSamples': {
      if (!isBilibiliTab(sender)) throw new Error('来源页面无效');
      if (!Array.isArray(message.samples)) throw new Error('视频样本无效');
      const seenNumber = Number(message.seenAt);
      const seenAt = Number.isFinite(seenNumber) && seenNumber > 0
        ? Math.floor(seenNumber)
        : Date.now();
      const samples = message.samples.slice(0, SF.MAX_VIDEO_SAMPLES_PER_MESSAGE);
      const { accepted, duplicates, state } = await enqueue(
        () => appendSamplesAndRefresh(samples, seenAt)
      );
      return { ok: true, accepted, duplicates, state };
    }

    case 'importVideoSamples': {
      if (!isExtensionPage(sender)) throw new Error('来源页面无效');
      if (!Array.isArray(message.samples)) throw new Error('视频样本无效');
      const seenNumber = Number(message.seenAt);
      if (!Number.isFinite(seenNumber) || seenNumber <= 0) throw new Error('导出时间无效');
      const samples = message.samples.slice(0, SF.MAX_VIDEO_SAMPLES_PER_MESSAGE);
      const { accepted, duplicates, state } = await enqueue(
        () => appendSamplesAndRefresh(samples, Math.floor(seenNumber), true, !message.more)
      );
      return { ok: true, added: accepted, duplicates, state };
    }

    default:
      throw new Error('未知操作');
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender)
    .then((response) => sendResponse(response))
    .catch((error) => {
      const reason = error?.name === 'QuotaExceededError'
        ? '本地存储空间不足，请先导出备份并释放空间'
        : error?.message || String(error);
      sendResponse({ ok: false, error: reason });
    });
  return true;
});

function ensureDailyCleanupAlarm() {
  if (!chrome.alarms || typeof chrome.alarms.create !== 'function') return;
  try {
    chrome.alarms.get('biliHistoryRefresh', alarm => {
      if (!chrome.runtime.lastError && !alarm) chrome.alarms.create('biliHistoryRefresh', { periodInMinutes: 5 });
    });
    chrome.alarms.get(DAILY_CLEANUP_ALARM, (alarm) => {
      if (chrome.runtime.lastError) return;
      if (!alarm) {
        chrome.alarms.create(DAILY_CLEANUP_ALARM, { periodInMinutes: DAILY_CLEANUP_MINUTES });
      }
    });
  } catch (error) {
    // Alarms are unavailable on some test/embedded runtimes; cleanup still
    // runs on startup/install and whenever the retention setting changes.
  }
}

chrome.runtime.onInstalled.addListener(() => {
  enqueue(ensureInitialized).catch((error) => console.error('B站过滤器初始化失败', error));
  ensureDailyCleanupAlarm();
});

chrome.runtime.onStartup?.addListener(() => {
  enqueue(ensureInitialized).catch((error) => console.error('B站过滤器初始化失败', error));
  ensureDailyCleanupAlarm();
});

if (chrome.alarms && chrome.alarms.onAlarm) {
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm && alarm.name === 'biliHistoryRefresh') {
      enqueue(() => refreshComboProfile({ useCache: true })).catch(console.error);
      return;
    }
    if (!alarm || alarm.name !== DAILY_CLEANUP_ALARM) return;
    cleanupExpiredData().catch((error) => {
      console.error('B站过滤器定时清理失败', error);
    });
  });
}

ensureDailyCleanupAlarm();
