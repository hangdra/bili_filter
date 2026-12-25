/* global BiliFilter */
(function () {
  'use strict';

  const SF = globalThis.BiliFilter;
  const byId = (id) => document.getElementById(id);
  const REFERENCE_BACKTEST_CACHE_KEY = 'biliFilterReferenceBacktestCache';
  const REFERENCE_BACKTEST_INTERVAL_MS = 24 * 60 * 60 * 1000;
  const OBSERVE_POINT_ACTION_KEY = 'biliFilterObservePointAction';

  const els = {
    masterStatus: byId('masterStatus'),
    masterStatusText: byId('masterStatusText'),
    offBanner: byId('offBanner'),
    totalBlocked: byId('totalBlocked'),
    todayBlocked: byId('todayBlocked'),
    recentBlocked: byId('recentBlocked'),
    totalCommentBlocked: byId('totalCommentBlocked'),
    reasonCombo: byId('reasonCombo'),
    reasonType: byId('reasonType'),
    reasonViews: byId('reasonViews'),
    reasonOtherChip: byId('reasonOtherChip'),
    reasonOther: byId('reasonOther'),
    statsTagDetail: byId('statsTagDetail'),
    statsTagLabel: byId('statsTagLabel'),
    statsTagList: byId('statsTagList'),

    playbackPanel: byId('playbackPanel'),
    searchMinViewsEnabled: byId('searchMinViewsEnabled'),
    minViewsEnabled: byId('minViewsEnabled'),
    minViewsEnabledText: byId('minViewsEnabledText'),
    minViewsInput: byId('minViewsInput'),
    thresholdPreview: byId('thresholdPreview'),
    thresholdError: byId('thresholdError'),
    presetButtons: byId('presetButtons'),

    comboPanel: byId('comboPanel'),
    comboEnabled: byId('comboEnabled'),
    comboEnabledText: byId('comboEnabledText'),
    comboPercent: byId('comboPercent'),
    comboPercentValue: byId('comboPercentValue'),
    comboWindowDays: byId('comboWindowDays'),
    comboWindowValue: byId('comboWindowValue'),
    comboPreview: byId('comboPreview'),
    comboPreviewSub: byId('comboPreviewSub'),
    comboSampleWindow: byId('comboSampleWindow'),
    comboSampleCount: byId('comboSampleCount'),
    comboSampleProgress: byId('comboSampleProgress'),
    comboSampleBar: byId('comboSampleBar'),
    comboSampleHint: byId('comboSampleHint'),
    comboReferenceNote: byId('comboReferenceNote'),
    comboReferenceGrid: byId('comboReferenceGrid'),
    comboReferenceBacktestNote: byId('comboReferenceBacktestNote'),
    comboReferenceRefresh: byId('comboReferenceRefresh'),
    comboObserveData: byId('comboObserveData'),
    comboObserveModal: byId('comboObserveModal'),
    comboObserveClose: byId('comboObserveClose'),
    comboObserveFullscreen: byId('comboObserveFullscreen'),
    comboObservePointAction: byId('comboObservePointAction'),
    comboObserveSummary: byId('comboObserveSummary'),
    comboObservePercent: byId('comboObservePercent'),
    comboObservePercentValue: byId('comboObservePercentValue'),
    comboObserveChart: byId('comboObserveChart'),
    comboObserveCanvas: byId('comboObserveCanvas'),
    comboObserveEmpty: byId('comboObserveEmpty'),
    comboObserveTooltip: byId('comboObserveTooltip'),
    comboObserveLegend: byId('comboObserveLegend'),
    comboObserveZoomOut: byId('comboObserveZoomOut'),
    comboObserveZoomIn: byId('comboObserveZoomIn'),
    comboObserveReset: byId('comboObserveReset'),
    comboObserveLog: byId('comboObserveLog'),
    comboObserveSpin: byId('comboObserveSpin'),
    comboObserveNote: byId('comboObserveNote'),
    comboObserveCopyStatus: byId('comboObserveCopyStatus'),
    comboWindowMaxLabel: byId('comboWindowMaxLabel'),
    comboMinSamplesInput: byId('comboMinSamplesInput'),
    comboMinSamplesError: byId('comboMinSamplesError'),
    comboDailyBrowse: byId('comboDailyBrowse'),
    comboDailyBrowseTotal: byId('comboDailyBrowseTotal'),
    comboDailyBrowseList: byId('comboDailyBrowseList'),
    comboDailyBrowseEmpty: byId('comboDailyBrowseEmpty'),
    comboExport: byId('comboExport'),
    comboImport: byId('comboImport'),
    comboClear: byId('comboClear'),
    comboImportFile: byId('comboImportFile'),
    retentionDaysInput: byId('retentionDaysInput'),
    retentionSave: byId('retentionSave'),
    retentionHint: byId('retentionHint'),
    retentionError: byId('retentionError'),
    comboFormulaInput: byId('comboFormulaInput'),
    comboFormulaError: byId('comboFormulaError'),
    comboFormulaSave: byId('comboFormulaSave'),
    comboFormulaReset: byId('comboFormulaReset'),

    learnedCount: byId('learnedCount'),
    clearLearned: byId('clearLearned'),
    searchBox: byId('searchBox'),
    learnedSearch: byId('learnedSearch'),
    learnedPool: byId('learnedPool'),
    learnedEmpty: byId('learnedEmpty'),
    learnedNoResults: byId('learnedNoResults'),

    blockedCount: byId('blockedCount'),
    dropZone: byId('dropZone'),
    dropHint: byId('dropHint'),
    blockedList: byId('blockedList'),
    dropTail: byId('dropTail'),
    addTagForm: byId('addTagForm'),
    customTagInput: byId('customTagInput'),
    tagError: byId('tagError'),

    commentPanel: byId('commentPanel'),
    commentEnabled: byId('commentEnabled'),
    commentEnabledText: byId('commentEnabledText'),
    commentSubEnabled: byId('commentSubEnabled'),
    commentSubEnabledText: byId('commentSubEnabledText'),
    commentKeywordCount: byId('commentKeywordCount'),
    commentKeywordList: byId('commentKeywordList'),
    commentKeywordInput: byId('commentKeywordInput'),
    addCommentKeywordForm: byId('addCommentKeywordForm'),
    commentKeywordError: byId('commentKeywordError'),
    clearCommentKeywords: byId('clearCommentKeywords'),

    toast: byId('toast')
  };

  const ICONS = {
    grip: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor"><circle cx="5.2" cy="4" r="1.2"/><circle cx="10.8" cy="4" r="1.2"/><circle cx="5.2" cy="8" r="1.2"/><circle cx="10.8" cy="8" r="1.2"/><circle cx="5.2" cy="12" r="1.2"/><circle cx="10.8" cy="12" r="1.2"/></svg>',
    plus: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"/></svg>',
    close: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m4.2 4.2 7.6 7.6M11.8 4.2l-7.6 7.6"/></svg>',
    check: '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m3.2 8.4 3 3 6.6-6.8"/></svg>',
    lock: '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="7" width="9.6" height="6.6" rx="1.8"/><path d="M5.4 7V5.3a2.6 2.6 0 0 1 5.2 0V7"/></svg>'
  };

  let state = SF.normalizeState(null);
  let isDragging = false;
  let pendingTagRender = false;
  let dragDepth = 0;
  let thresholdTimer = 0;
  let thresholdPendingValue = null;
  let comboTimer = 0;
  let comboPendingValue = null;
  let comboWindowTimer = 0;
  let comboWindowPendingValue = null;
  let comboMinSamplesTimer = 0;
  let comboMinSamplesPendingValue = null;
  let formulaDirty = false;
  let formulaSaving = false;
  let importing = false;
  let retentionSaving = false;
  let toastTimer = 0;
  let renderedTagKey = '';
  let renderedCommentKey = '';
  let referenceSignature = '';
  let referenceBacktestCache = null;
  let referenceBacktestTimer = 0;
  let dailyBrowseStore = null;
  let dailyBrowseStoreLoaded = false;
  let dailyBrowseSignature = '';
  let dailyBrowseRefreshToken = 0;
  let commentBusy = false;
  let liveMenuOpen = false;
  let liveMenuCloseTimer = 0;

  // ---------------------------------------------------------------------------
  // Observation: 3D scatter of the stored history samples
  // ---------------------------------------------------------------------------

  const OBSERVE_DEFAULT_YAW = -0.74;
  const OBSERVE_DEFAULT_PITCH = 0.46;
  const OBSERVE_DEFAULT_ZOOM = 1;
  const OBSERVE_ZOOM_MIN = 0.55;
  const OBSERVE_ZOOM_MAX = 3.4;
  const OBSERVE_PITCH_MIN = 0.08;
  const OBSERVE_PITCH_MAX = 1.38;
  const OBSERVE_KEEP_COLOR = 'rgba(31, 158, 119, 0.72)';
  const OBSERVE_DROP_COLOR = 'rgba(233, 120, 79, 0.72)';
  const OBSERVE_NEUTRAL_COLOR = 'rgba(126, 139, 156, 0.66)';
  const OBSERVE_POINT_ACTIONS = ['open', 'copy', 'none'];
  const observe = {
    open: false,
    points: [],
    projected: [],
    total: 0,
    passed: 0,
    dropped: 0,
    threshold: null,
    thresholdActive: false,
    allPass: false,
    ready: false,
    formula: SF.DEFAULT_COMBO_FORMULA,
    topPercent: SF.DEFAULT_COMBO_TOP_PERCENT,
    windowDays: SF.DEFAULT_COMBO_WINDOW_DAYS,
    windowCount: 0,
    inWindowCount: 0,
    observedAt: 0,
    percentDraft: SF.DEFAULT_COMBO_TOP_PERCENT,
    initialTopPercent: SF.DEFAULT_COMBO_TOP_PERCENT,
    closeBusy: false,
    pointAction: 'none',
    yaw: OBSERVE_DEFAULT_YAW,
    pitch: OBSERVE_DEFAULT_PITCH,
    zoom: OBSERVE_DEFAULT_ZOOM,
    logScale: true,
    autoRotate: false,
    hoverIndex: -1,
    dragging: false,
    pointerMoved: false,
    pointerDownX: 0,
    pointerDownY: 0,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    pointerX: 0,
    pointerY: 0,
    width: 0,
    height: 0,
    dpr: 1,
    frame: 0,
    spinFrame: 0,
    copyStatusTimer: 0,
    copyStatusClearTimer: 0,
    fullscreen: false,
    lastFullscreenExitAt: 0,
    resizeObserver: null
  };

  // ---------------------------------------------------------------------------
  // Shared UI helpers
  // ---------------------------------------------------------------------------

  async function request(message) {
    let response;
    try {
      response = await chrome.runtime.sendMessage(message);
    } catch (error) {
      throw new Error('扩展后台暂时不可用，请重试');
    }
    if (!response || !response.ok) {
      throw new Error(response && response.error ? response.error : '操作失败，请重试');
    }
    return response;
  }

  function showToast(message, type) {
    const tone = type === 'error' ? 'toast--error' : (type === 'info' ? 'toast--info' : '');
    els.toast.className = 'toast is-visible' + (tone ? ' ' + tone : '');
    els.toast.textContent = message;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove('is-visible');
    }, 2600);
  }

  function setThresholdError(message) {
    els.thresholdError.textContent = message || '';
    els.thresholdError.hidden = !message;
  }

  function setTagError(message) {
    els.tagError.textContent = message || '';
    els.tagError.hidden = !message;
  }

  function setCommentKeywordError(message) {
    els.commentKeywordError.textContent = message || '';
    els.commentKeywordError.hidden = !message;
  }

  function setFormulaError(message) {
    els.comboFormulaError.textContent = message || '';
    els.comboFormulaError.hidden = !message;
  }

  function setComboMinSamplesError(message) {
    els.comboMinSamplesError.textContent = message || '';
    els.comboMinSamplesError.hidden = !message;
  }

  function setRetentionError(message) {
    els.retentionError.textContent = message || '';
    els.retentionError.hidden = !message;
  }

  // ---------------------------------------------------------------------------
  // Master status + playback threshold
  // ---------------------------------------------------------------------------

  function renderMaster() {
    els.masterStatus.classList.toggle('is-on', state.enabled);
    els.masterStatus.classList.toggle('is-off', !state.enabled);
    els.masterStatusText.textContent = state.enabled ? '屏蔽中' : '原版模式';
    els.offBanner.hidden = state.enabled;
  }

  function setInitialPanelOrder() {
    const panels = { views: 'playback', combo: 'combo', type: 'tags', title: 'title', comment: 'comment' };
    SF.ruleOrder(state).forEach((key, index) => {
      byId(panels[key] + 'Panel').style.order = String(index);
    });
  }

  function renderStats() {
    const stats = state.stats;
    const now = Date.now();
    els.totalBlocked.textContent = SF.formatNumber(stats.totalBlocked);
    els.todayBlocked.textContent = SF.formatNumber(SF.countTodayBlocks(stats, now));
    els.totalCommentBlocked.textContent = SF.formatNumber(stats.commentBlocked || 0);
    els.recentBlocked.textContent = SF.formatNumber(
      SF.countRecentBlocks(stats, now, SF.RECENT_BLOCK_DAYS)
    );

    const byReason = stats.byReason;
    const combo = Number(byReason.combo) || 0;
    const type = Number(byReason.type) || 0;
    const views = Number(byReason.views) || 0;
    els.reasonCombo.textContent = SF.formatNumber(combo);
    els.reasonType.textContent = SF.formatNumber(type);
    els.reasonViews.textContent = SF.formatNumber(views);
    byId('reasonTitle').textContent = SF.formatNumber(byReason.title);
    const reasonTotal = combo + type + views + byReason.title;
    const other = Math.max(0, stats.totalBlocked - reasonTotal);
    els.reasonOtherChip.hidden = other <= 0;
    els.reasonOther.textContent = SF.formatNumber(other);

    const tagEntries = Object.entries(stats.byTag)
      .filter(([, count]) => Number.isFinite(count) && count > 0)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hans-CN'));
    if (tagEntries.length === 0) {
      els.statsTagDetail.hidden = true;
      els.statsTagDetail.title = '';
      els.statsTagList.replaceChildren();
      return;
    }

    const tagTotal = tagEntries.reduce((sum, [, count]) => sum + count, 0);
    const shown = tagEntries.slice(0, 8);
    const nodes = shown.map(([tag, count]) => {
      const chip = document.createElement('span');
      chip.className = 'tag-detail-chip';
      chip.textContent = tag + ' ×' + SF.formatNumber(count);
      return chip;
    });
    if (tagEntries.length > shown.length) {
      const more = document.createElement('span');
      more.className = 'tag-detail-more';
      more.textContent = '等 ' + tagEntries.length + ' 种';
      nodes.push(more);
    }
    els.statsTagLabel.textContent = '类型明细（合计 ' + SF.formatNumber(tagTotal) + ' 次）';
    els.statsTagList.replaceChildren(...nodes);
    els.statsTagDetail.title = tagEntries.map(([tag, count]) => tag + ' ' + SF.formatNumber(count)).join('、');
    els.statsTagDetail.hidden = false;
  }

  // ---------------------------------------------------------------------------
  // Combo rule (historical threshold)
  // ---------------------------------------------------------------------------

  function formatHeat(value) {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) return '0';
    if (number >= 1000) return SF.formatNumber(number);
    if (number >= 100) return number.toFixed(1);
    return number.toFixed(2);
  }

  function formatCompactViews(value) {
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) return '—';
    const trim = (text) => text.replace(/\.0+$/, '');
    if (number >= 100000000) {
      const scaled = number / 100000000;
      return trim(scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(2)) + '亿';
    }
    if (number >= 10000) {
      const scaled = number / 10000;
      if (scaled >= 100) return trim(scaled.toFixed(0)) + '万';
      return trim(scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(2)) + '万';
    }
    return SF.formatNumber(number);
  }

  function syncFormulaControl() {
    if (!formulaDirty) {
      els.comboFormulaInput.value = state.comboFormula;
      if (!els.comboFormulaError.hidden) setFormulaError('');
    }
  }

  async function saveComboFormula() {
    if (formulaSaving) return;
    const validation = SF.validateHeatFormula(els.comboFormulaInput.value);
    if (!validation.ok) {
      setFormulaError(validation.error);
      els.comboFormulaInput.focus();
      return;
    }

    formulaSaving = true;
    els.comboFormulaSave.disabled = true;
    setFormulaError('');
    try {
      const response = await request({ type: 'setComboFormula', formula: validation.formula });
      state = SF.normalizeState(response.state);
      formulaDirty = false;
      els.comboFormulaInput.value = state.comboFormula;
      syncComboControl();
      showToast('公式已验证并生效');
    } catch (error) {
      setFormulaError(error.message || '公式保存失败，请重试');
    } finally {
      formulaSaving = false;
      els.comboFormulaSave.disabled = false;
    }
  }

  function updateComboPercentLabel(percent) {
    const value = Math.min(
      SF.MAX_COMBO_TOP_PERCENT,
      Math.max(SF.MIN_COMBO_TOP_PERCENT, Math.round(Number(percent) || SF.DEFAULT_COMBO_TOP_PERCENT))
    );
    els.comboPercentValue.textContent = value + '%';
    els.comboPercent.style.setProperty('--fill', value + '%');
  }

  function getComboWindowMaxDays() {
    return state.retentionDays;
  }

  function updateComboWindowLabel(days) {
    const maxDays = getComboWindowMaxDays();
    const minDays = Math.min(SF.MIN_COMBO_WINDOW_DAYS, maxDays);
    const value = Math.min(
      maxDays,
      Math.max(minDays, Math.round(Number(days) || SF.DEFAULT_COMBO_WINDOW_DAYS))
    );
    els.comboWindowValue.textContent = value + ' 天';
    const span = maxDays - minDays;
    const fill = span > 0 ? ((value - minDays) / span) * 100 : 100;
    els.comboWindowDays.style.setProperty('--fill', fill.toFixed(2) + '%');
  }

  function currentDisplayedComboPercent() {
    return comboPendingValue !== null ? comboPendingValue : state.comboTopPercent;
  }

  function renderComboSamples() {
    const profile = state.comboProfile;
    const count = Math.max(0, Number(profile.sampleCount) || 0);
    const target = state.comboMinSamples;
    els.comboSampleWindow.textContent = String(state.comboWindowDays);
    els.comboSampleCount.textContent = SF.formatNumber(count) + ' / ' + SF.formatNumber(target);
    els.comboSampleCount.classList.toggle('is-ready', profile.ready);
    els.comboSampleProgress.classList.toggle('is-ready', profile.ready);
    els.comboSampleProgress.setAttribute('aria-valuemax', String(target));
    els.comboSampleProgress.setAttribute('aria-valuenow', String(Math.min(count, target)));
    const ratio = target > 0 ? count / target : (count > 0 ? 1 : 0);
    els.comboSampleBar.style.width = (Math.min(1, ratio) * 100).toFixed(1) + '%';
    if (profile.ready) {
      els.comboSampleHint.textContent = state.comboTopPercent >= SF.MAX_COMBO_TOP_PERCENT
        ? '样本已达标；滑块为 100%，组合屏蔽自身不隐藏。'
        : '样本已达标（门槛 ' + SF.formatNumber(target) + ' 条）；当前阈值热度 '
          + formatHeat(profile.threshold) + '。';
    } else if (target <= 0) {
      els.comboSampleHint.textContent = '门槛为 0 条；当前窗口还没有可用样本，记录到视频样本后即可计算阈值并生效。';
    } else {
      const remain = Math.max(0, target - count);
      els.comboSampleHint.textContent = '还差 ' + SF.formatNumber(remain) + ' 条；达到 '
        + SF.formatNumber(target) + ' 条后才启用组合屏蔽。';
    }
  }

  function renderComboSummary() {
    const percent = currentDisplayedComboPercent();
    const profile = state.comboProfile;
    if (!state.comboEnabled) {
      els.comboPreview.textContent = '组合屏蔽未启用';
      els.comboPreviewSub.textContent = '开启后才会按历史阈值筛选；历史样本仍会持续积累。';
      return;
    }
    if (percent >= SF.MAX_COMBO_TOP_PERCENT) {
      els.comboPreview.textContent = '100%：本规则不隐藏';
      els.comboPreviewSub.textContent = '组合屏蔽自身放行；播放量过滤和类型屏蔽仍独立生效。';
      return;
    }
    if (!profile.ready) {
      if (state.comboMinSamples <= 0) {
        els.comboPreview.textContent = '暂无可计算的历史样本，组合屏蔽暂不生效';
        els.comboPreviewSub.textContent = '近 ' + state.comboWindowDays
          + ' 天还没有可用样本；记录到视频样本后即可计算阈值。';
        return;
      }
      els.comboPreview.textContent = '样本不足，组合屏蔽暂不生效';
      const remain = Math.max(0, state.comboMinSamples - profile.sampleCount);
      els.comboPreviewSub.textContent = '近 ' + state.comboWindowDays + ' 天还需 '
        + SF.formatNumber(remain) + ' 条；其他独立规则不受影响。';
      return;
    }
    els.comboPreview.textContent = '只保留历史热度前 ' + percent + '% 的视频';
    els.comboPreviewSub.textContent = '全局阈值热度 ' + formatHeat(profile.threshold)
      + '；低于阈值的卡片会被组合屏蔽隐藏，其他规则仍独立判断。';
  }

  function getReferenceBacktestRuleKey() {
    return JSON.stringify([
      state.comboEnabled,
      state.comboTopPercent,
      state.comboWindowDays,
      state.comboMinSamples,
      state.comboFormula,
      state.retentionDays
    ]);
  }

  function formatReferenceBacktestTime(timestamp) {
    const date = new Date(Number(timestamp));
    if (Number.isNaN(date.getTime())) return '';
    const pad = (value) => String(value).padStart(2, '0');
    return (date.getMonth() + 1) + '-' + pad(date.getDate())
      + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
  }

  function readReferenceBacktestCache(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (typeof raw.ruleKey !== 'string') return null;
    const refreshedAt = Number(raw.refreshedAt);
    if (!Number.isFinite(refreshedAt) || refreshedAt <= 0) return null;
    const result = raw.result;
    if (!result || typeof result !== 'object' || Array.isArray(result)) return null;
    if (!Array.isArray(result.buckets)
      || result.buckets.length !== SF.COMBO_REFERENCE_DAY_MARKS.length) return null;
    if (!Number.isFinite(Number(result.total)) || !Number.isFinite(Number(result.passed))) return null;
    return { ruleKey: raw.ruleKey, refreshedAt, result };
  }

  function writeReferenceBacktestCache(cache) {
    if (cache) {
      chrome.storage.local.set({ [REFERENCE_BACKTEST_CACHE_KEY]: cache }).catch(() => {});
    } else {
      chrome.storage.local.remove(REFERENCE_BACKTEST_CACHE_KEY).catch(() => {});
    }
  }

  function buildReferenceBacktestResult() {
    const profile = state.comboProfile;
    if (!profile.ready || !dailyBrowseStoreLoaded) return null;
    const allPass = state.comboTopPercent >= SF.MAX_COMBO_TOP_PERCENT;
    const threshold = allPass ? 0 : Number(profile.threshold);
    if (!Number.isFinite(threshold) || threshold < 0) return null;
    return SF.computeComboReferenceBacktest(
      dailyBrowseStore,
      profile.computedAt || Date.now(),
      profile.windowDays,
      state.comboFormula,
      threshold
    );
  }

  function scheduleReferenceBacktestRefresh() {
    window.clearTimeout(referenceBacktestTimer);
    referenceBacktestTimer = 0;
    if (!referenceBacktestCache) return;
    const delay = Math.max(
      1000,
      referenceBacktestCache.refreshedAt + REFERENCE_BACKTEST_INTERVAL_MS - Date.now()
    );
    referenceBacktestTimer = window.setTimeout(() => {
      referenceBacktestTimer = 0;
      renderComboReference();
    }, delay);
  }

  function ensureReferenceBacktestCache() {
    if (!dailyBrowseStoreLoaded || !state.comboProfile.ready) return;
    const ruleKey = getReferenceBacktestRuleKey();
    const now = Date.now();
    const cached = referenceBacktestCache;
    if (
      cached
      && cached.ruleKey === ruleKey
      && cached.result
      && now - cached.refreshedAt < REFERENCE_BACKTEST_INTERVAL_MS
    ) {
      return;
    }
    const result = buildReferenceBacktestResult();
    if (!result) return;
    referenceBacktestCache = { ruleKey, refreshedAt: now, result };
    writeReferenceBacktestCache(referenceBacktestCache);
    scheduleReferenceBacktestRefresh();
  }

  function refreshReferenceBacktest(announce) {
    if (!dailyBrowseStoreLoaded) return false;
    const result = buildReferenceBacktestResult();
    if (!result) return false;
    referenceBacktestCache = {
      ruleKey: getReferenceBacktestRuleKey(),
      refreshedAt: Date.now(),
      result
    };
    writeReferenceBacktestCache(referenceBacktestCache);
    scheduleReferenceBacktestRefresh();
    referenceSignature = '';
    renderComboReference();
    if (announce) showToast('已刷新历史回测百分比');
    return true;
  }

  function invalidateReferenceBacktestCache() {
    window.clearTimeout(referenceBacktestTimer);
    referenceBacktestTimer = 0;
    referenceBacktestCache = null;
    referenceSignature = '';
    writeReferenceBacktestCache(null);
  }

  function renderComboReference() {
    const profile = state.comboProfile;
    const percent = state.comboTopPercent;
    const available = profile.ready;
    const allPass = available && percent >= SF.MAX_COMBO_TOP_PERCENT;
    const threshold = available && !allPass && Number.isFinite(profile.threshold)
      ? profile.threshold
      : null;
    let note;
    if (!available) {
      note = state.comboMinSamples > 0
        ? '样本达到 ' + SF.formatNumber(state.comboMinSamples) + ' 后显示'
        : '记录到样本后显示';
    } else if (allPass) {
      note = '当前为 100%，组合屏蔽自身不隐藏';
    } else {
      note = '当前阈值热度 ' + formatHeat(threshold) + ' · 保留历史热度前 ' + percent + '%';
    }
    if (dailyBrowseStoreLoaded) ensureReferenceBacktestCache();
    const backtest = available && dailyBrowseStoreLoaded && referenceBacktestCache
      ? referenceBacktestCache.result
      : null;
    const refreshedAt = backtest ? referenceBacktestCache.refreshedAt : 0;

    const signature = JSON.stringify({
      available,
      allPass,
      percent,
      threshold,
      note,
      formula: state.comboFormula,
      backtest,
      refreshedAt
    });
    if (signature === referenceSignature) return;
    referenceSignature = signature;
    els.comboReferenceNote.textContent = note;
    if (backtest) {
      const refreshedLabel = formatReferenceBacktestTime(refreshedAt);
      if (backtest.total > 0) {
        els.comboReferenceBacktestNote.textContent = '历史回测（上次刷新 ' + refreshedLabel
          + '，每 24 小时自动刷新）：近 ' + profile.windowDays + ' 天 '
          + SF.formatNumber(backtest.total) + ' 条样本中，符合要求 '
          + SF.formatNumber(backtest.passed) + ' 条，占 ' + SF.formatPercent(backtest.percent)
          + '。每格按刷到时距发布时长的档位标注：回测 = 该档符合占比，占合格 = 该档占全部符合要求样本的比例；每条样本按自己的实际发布时间差判断。规则变化、导入 CSV 或点击「刷新%」会立即刷新。';
      } else {
        els.comboReferenceBacktestNote.textContent = '历史回测：当前窗口暂无可用样本（上次刷新 '
          + refreshedLabel + '）。';
      }
      els.comboReferenceBacktestNote.hidden = false;
    } else {
      els.comboReferenceBacktestNote.textContent = '';
      els.comboReferenceBacktestNote.hidden = true;
    }
    els.comboReferenceRefresh.disabled = !available || !backtest;
    els.comboReferenceRefresh.title = backtest
      ? '上次刷新：' + formatReferenceBacktestTime(refreshedAt)
        + '；点击使用当前规则和最新历史样本重新计算回测百分比'
      : '达到启用门槛后可刷新历史回测百分比';

    const tiles = SF.COMBO_REFERENCE_DAY_MARKS.map((days, index) => {
      const item = document.createElement('div');
      item.className = 'reference-item'
        + (available ? ' is-ready' : '')
        + (allPass ? ' is-free' : '');
      const age = document.createElement('span');
      age.className = 'reference-age';
      age.textContent = days + ' 天';
      const value = document.createElement('strong');
      value.className = 'reference-value';
      if (!available) {
        value.textContent = '—';
      } else if (allPass) {
        value.textContent = '全部';
      } else {
        const minViews = SF.findMinViewsForAge(state.comboFormula, threshold, days);
        value.textContent = minViews === null ? '—' : formatCompactViews(minViews);
        if (minViews !== null) {
          item.title = '发布约 ' + days + ' 天时，至少需要 ' + SF.formatNumber(minViews) + ' 播放量';
        }
      }
      item.append(age, value);
      const bucket = backtest ? backtest.buckets[index] : null;
      if (bucket) {
        const stat = document.createElement('span');
        stat.className = 'reference-backtest';
        const startingDay = SF.COMBO_REFERENCE_DAY_MARKS[index];
        const nextDay = SF.COMBO_REFERENCE_DAY_MARKS[index + 1];
        const range = nextDay === undefined
          ? startingDay + ' 天及以上'
          : startingDay + '–' + nextDay + ' 天';
        if (bucket.total > 0) {
          stat.textContent = '回测 ' + SF.formatPercent(bucket.percent);
          stat.title = '距发布 ' + range + '：' + SF.formatNumber(bucket.passed)
            + ' / ' + SF.formatNumber(bucket.total) + ' 条符合要求（'
            + SF.formatPercent(bucket.percent) + '）'
            + (bucket.sharePercent === null
              ? ''
              : '；占全部 ' + SF.formatNumber(backtest.passed) + ' 条符合要求的 '
                + SF.formatPercent(bucket.sharePercent));
        } else {
          stat.textContent = '回测 —';
          stat.classList.add('is-empty');
          stat.title = '距发布 ' + range + '：暂无历史样本';
        }
        item.append(stat);
        if (bucket.sharePercent !== null) {
          const share = document.createElement('span');
          share.className = 'reference-backtest-share';
          share.textContent = '占合格 ' + SF.formatPercent(bucket.sharePercent);
          share.title = '该档 ' + SF.formatNumber(bucket.passed) + ' 条符合要求，占全部 '
            + SF.formatNumber(backtest.passed) + ' 条符合要求的 '
            + SF.formatPercent(bucket.sharePercent);
          item.append(share);
        }
      }
      return item;
    });
    els.comboReferenceGrid.replaceChildren(...tiles);
  }

  // ---------------------------------------------------------------------------
  // Observation 3D scatter: data preparation
  // ---------------------------------------------------------------------------

  function collectObservationPoints(now) {
    const compiled = SF.compileHeatFormula(state.comboFormula);
    const evaluator = compiled.ok
      ? compiled.evaluate
      : SF.compileHeatFormula(SF.DEFAULT_COMBO_FORMULA).evaluate;
    const topPercent = Number(observe.percentDraft) || Number(state.comboTopPercent) || 0;
    let profile = state.comboProfile || {};
    if (
      dailyBrowseStoreLoaded
      && topPercent !== Number(state.comboTopPercent)
    ) {
      profile = SF.computeComboProfile(
        dailyBrowseStore,
        state.comboWindowDays,
        topPercent,
        now,
        state.comboFormula,
        state.retentionDays,
        state.comboMinSamples
      );
    }
    const ready = !!(profile.ready && Number.isFinite(Number(profile.threshold)));
    const allPass = ready && topPercent >= SF.MAX_COMBO_TOP_PERCENT;
    const threshold = ready && !allPass ? Number(profile.threshold) : null;
    const windowStart = Number(profile.windowStart) || 0;
    const daily = dailyBrowseStore && dailyBrowseStore.daily
      && typeof dailyBrowseStore.daily === 'object'
      && !Array.isArray(dailyBrowseStore.daily)
      ? dailyBrowseStore.daily
      : {};
    const points = [];
    for (const list of Object.values(daily)) {
      if (!Array.isArray(list)) continue;
      for (const rawSample of list) {
        const sample = SF.normalizeVideoSample(rawSample, now);
        if (!sample) continue;
        const score = evaluator(sample[1], sample[0]);
        if (!Number.isFinite(score) || score < 0) continue;
        points.push({
          ageHours: sample[0],
          days: sample[0] / 24,
          views: sample[1],
          seenAt: sample[2],
          bvid: sample[3],
          type: sample[4],
          author: sample[5],
          title: sample[6],
          score,
          keep: threshold === null ? (allPass ? true : null) : score >= threshold,
          inWindow: windowStart <= 0 || sample[2] >= windowStart
        });
      }
    }
    points.sort((a, b) => {
      if (a.seenAt !== b.seenAt) return a.seenAt - b.seenAt;
      if (a.ageHours !== b.ageHours) return a.ageHours - b.ageHours;
      if (a.bvid !== b.bvid) return a.bvid < b.bvid ? -1 : 1;
      return a.views - b.views;
    });
    let passed = 0;
    let dropped = 0;
    let inWindowCount = 0;
    for (const point of points) {
      if (point.keep === true) passed += 1;
      else if (point.keep === false) dropped += 1;
      if (point.inWindow) inWindowCount += 1;
    }
    observe.points = points;
    observe.total = points.length;
    observe.passed = passed;
    observe.dropped = dropped;
    observe.ready = ready;
    observe.allPass = allPass;
    observe.threshold = threshold;
    observe.thresholdActive = threshold !== null;
    observe.formula = compiled.ok ? compiled.formula : state.comboFormula;
    observe.topPercent = topPercent;
    observe.windowDays = Number(profile.windowDays) || state.comboWindowDays;
    observe.windowCount = Number(profile.sampleCount) || 0;
    observe.inWindowCount = inWindowCount;
    observe.hoverIndex = -1;
    observe.projected = [];
    hideObservationTooltip();
  }

  function refreshObservationData(now) {
    if (!observe.open) return;
    observe.observedAt = now || observe.observedAt || Date.now();
    collectObservationPoints(observe.observedAt);
    renderObservationSummary();
    renderObservationLegend();
    els.comboObserveEmpty.hidden = observe.total > 0;
    els.comboObserveCanvas.setAttribute(
      'aria-label',
      '历史样本三维散点图，X 时间差，Y 观看量，Z 分割函数，共 '
        + SF.formatNumber(observe.total) + ' 个点'
    );
    scheduleObservationDraw();
  }

  function clampObservationPercent(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return SF.DEFAULT_COMBO_TOP_PERCENT;
    return Math.max(
      SF.MIN_COMBO_TOP_PERCENT,
      Math.min(SF.MAX_COMBO_TOP_PERCENT, Math.round(number))
    );
  }

  function syncObservationPercentControl() {
    const value = clampObservationPercent(observe.percentDraft);
    els.comboObservePercent.value = String(value);
    els.comboObservePercentValue.textContent = value + '%';
    const range = SF.MAX_COMBO_TOP_PERCENT - SF.MIN_COMBO_TOP_PERCENT;
    const fill = range > 0 ? ((value - SF.MIN_COMBO_TOP_PERCENT) / range) * 100 : 0;
    els.comboObservePercent.style.setProperty('--fill', fill.toFixed(2) + '%');
    els.comboObservePercent.setAttribute('aria-valuetext', value + '%');
  }

  function setObservationPercentDraft(value) {
    const percent = clampObservationPercent(value);
    if (percent === observe.percentDraft) {
      syncObservationPercentControl();
      return;
    }
    observe.percentDraft = percent;
    syncObservationPercentControl();
    refreshObservationData(observe.observedAt || Date.now());
  }

  function observationSummaryNode(parts) {
    const span = document.createElement('span');
    for (const part of parts) {
      if (part === null || part === undefined) continue;
      if (typeof part === 'object' && part.node) {
        span.append(part.node);
      } else if (typeof part === 'object' && part.strong) {
        const strong = document.createElement('strong');
        strong.textContent = part.strong;
        span.append(strong);
      } else if (typeof part === 'object' && part.code) {
        const code = document.createElement('code');
        code.textContent = part.code;
        span.append(code);
      } else if (typeof part === 'object' && part.className) {
        const text = document.createElement('span');
        text.className = part.className;
        text.textContent = part.text || '';
        span.append(text);
      } else {
        span.append(String(part));
      }
    }
    return span;
  }

  function renderObservationSummary() {
    const nodes = [];
    nodes.push(observationSummaryNode([
      '共 ', { strong: SF.formatNumber(observe.total) }, ' 条有效样本'
    ]));
    if (!observe.ready) {
      nodes.push(observationSummaryNode([
        { className: 'observe-summary-warn', text: '阈值未就绪：当前窗口样本不足，点的颜色不作保留 / 隐藏判断' }
      ]));
    } else if (observe.allPass) {
      nodes.push(observationSummaryNode([
        '当前保留前 ', { strong: observe.topPercent + '%' }, '：全部保留，不显示分割面'
      ]));
    } else {
      nodes.push(observationSummaryNode([
        '当前保留前 ', { strong: observe.topPercent + '%' },
        ' · 阈值 ', { strong: formatHeat(observe.threshold) },
        ' · 保留 ', { strong: SF.formatNumber(observe.passed) },
        ' / 隐藏 ', { strong: SF.formatNumber(observe.dropped) }
      ]));
    }
    nodes.push(observationSummaryNode([
      '当前窗口 ', String(observe.windowDays), ' 天 · ',
      { strong: SF.formatNumber(observe.windowCount) }, ' 条参与阈值'
    ]));
    if (observe.total !== observe.windowCount) {
      nodes.push(observationSummaryNode([
        '图中显示全部 ', { strong: SF.formatNumber(observe.total) }, ' 条（窗口外 ',
        SF.formatNumber(Math.max(0, observe.total - observe.inWindowCount)), ' 条也按当前阈值着色）'
      ]));
    }
    const formulaNode = document.createElement('span');
    formulaNode.append('分割函数 ');
    const code = document.createElement('code');
    code.textContent = observe.formula;
    formulaNode.append(code);
    nodes.push(formulaNode);
    if (observe.ready && !state.comboEnabled) {
      nodes.push(observationSummaryNode([
        { className: 'observe-summary-warn', text: '组合屏蔽当前关闭，颜色仅按当前公式阈值示意' }
      ]));
    }
    els.comboObserveSummary.replaceChildren(...nodes);
  }

  function observationLegendItem(kind, label, count) {
    const item = document.createElement('span');
    item.className = 'observe-legend-item';
    const dot = document.createElement('span');
    dot.className = 'observe-legend-dot observe-legend-dot--' + kind;
    dot.setAttribute('aria-hidden', 'true');
    item.append(dot, label);
    if (count !== null && count !== undefined) {
      const strong = document.createElement('strong');
      strong.className = 'observe-legend-strong';
      strong.textContent = SF.formatNumber(count);
      item.append(' ', strong, ' 条');
    }
    return item;
  }

  function renderObservationLegend() {
    const items = [];
    if (observe.ready) {
      if (observe.allPass) {
        items.push(observationLegendItem('keep', '全部保留（当前 100%）', observe.total));
      } else {
        items.push(observationLegendItem('keep', '保留（热度 ≥ 阈值）', observe.passed));
        items.push(observationLegendItem('drop', '组合屏蔽（热度 < 阈值）', observe.dropped));
        const plane = document.createElement('span');
        plane.className = 'observe-legend-item';
        const mark = document.createElement('span');
        mark.className = 'observe-legend-plane';
        mark.setAttribute('aria-hidden', 'true');
        plane.append(mark, '分割面 z = 阈值 ', formatHeat(observe.threshold));
        items.push(plane);
      }
    } else {
      items.push(observationLegendItem('neutral', '阈值未就绪', observe.total));
    }
    els.comboObserveLegend.replaceChildren(...items);
  }

  // ---------------------------------------------------------------------------
  // Observation 3D scatter: axes, projection and canvas drawing
  // ---------------------------------------------------------------------------

  function observationTransform(kind, rawValue, logScale) {
    let value = Number(rawValue);
    if (!Number.isFinite(value) || value < 0) value = 0;
    if (kind === 'x') {
      const days = value / 24;
      return logScale ? Math.log10(days + 8 / 24) : days;
    }
    return logScale ? Math.log10(value + 1) : value;
  }

  function makeObservationAxis(kind, rawValues, logScale) {
    const mapped = [];
    for (const rawValue of rawValues) {
      const value = observationTransform(kind, rawValue, logScale);
      if (Number.isFinite(value)) mapped.push(value);
    }
    let low = mapped.length ? Math.min(...mapped) : 0;
    let high = mapped.length ? Math.max(...mapped) : 1;
    if (!logScale) low = Math.min(low, 0);
    if (!(high > low)) high = low + 1;
    const padding = (high - low) * 0.055;
    low -= padding;
    high += padding;
    if (!logScale && low < 0) low = 0;
    return { kind, logScale, low, high };
  }

  function observationAxisPosition(axis, rawValue) {
    const span = axis.high - axis.low || 1;
    const mapped = observationTransform(axis.kind, rawValue, axis.logScale);
    return Math.max(0, Math.min(1, (mapped - axis.low) / span));
  }

  function observationNiceTicks(low, high, targetCount) {
    if (!(high > low)) return [low];
    const rawStep = (high - low) / Math.max(2, targetCount);
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const fraction = rawStep / magnitude;
    const multiplier = fraction >= 5 ? 10 : fraction >= 2 ? 5 : fraction >= 1 ? 2 : 1;
    const step = multiplier * magnitude;
    const ticks = [];
    const start = Math.ceil(low / step - 1e-9) * step;
    for (let value = start; value <= high + step * 1e-9; value += step) {
      ticks.push(Math.abs(value) < step * 1e-9 ? 0 : value);
      if (ticks.length > 40) break;
    }
    return ticks;
  }

  function formatObservationTick(kind, rawValue) {
    if (kind === 'x') {
      const days = rawValue / 24;
      return String(Math.round(days * 100) / 100);
    }
    if (kind === 'y') return formatCompactViews(rawValue);
    return formatHeat(rawValue);
  }

  function getObservationTicks(axis) {
    const ticks = [];
    const span = axis.high - axis.low || 1;
    const pushTick = (raw, transformed, label) => {
      const mapped = (transformed - axis.low) / span;
      if (mapped < 0 || mapped > 1) return;
      ticks.push({ raw, mapped, label });
    };
    if (axis.logScale) {
      if (axis.kind === 'x') {
        const dayTicks = [0.25, 1, 3, 7, 14, 30, 90, 180, 450, 720];
        for (const days of dayTicks) {
          const raw = days * 24;
          const transformed = observationTransform('x', raw, true);
          pushTick(raw, transformed, formatObservationTick('x', raw));
        }
      } else {
        const from = Math.ceil(axis.low);
        const to = Math.floor(axis.high);
        for (let exponent = from; exponent <= to; exponent += 1) {
          const raw = Math.pow(10, exponent);
          const transformed = observationTransform(axis.kind, raw, true);
          pushTick(raw, transformed, formatObservationTick(axis.kind, raw));
        }
      }
    } else {
      for (const mapped of observationNiceTicks(axis.low, axis.high, 6)) {
        if (axis.kind === 'x') {
          const raw = mapped * 24;
          pushTick(raw, mapped, formatObservationTick('x', raw));
        } else {
          pushTick(mapped, mapped, formatObservationTick(axis.kind, mapped));
        }
      }
    }
    return ticks;
  }

  function projectObservation(nx, ny, nz) {
    const x = (nx - 0.5) * 2;
    const y = (ny - 0.5) * 2;
    const z = (nz - 0.5) * 2;
    const cosYaw = Math.cos(observe.yaw);
    const sinYaw = Math.sin(observe.yaw);
    const x1 = x * cosYaw - y * sinYaw;
    const y1 = x * sinYaw + y * cosYaw;
    const cosPitch = Math.cos(observe.pitch);
    const sinPitch = Math.sin(observe.pitch);
    const depth = y1 * cosPitch - z * sinPitch;
    const up = y1 * sinPitch + z * cosPitch;
    const focal = 5.4;
    const perspective = focal / (focal + depth);
    // Leave enough empty canvas around the cube for the outside percentage
    // badge on narrow layouts (even with the threshold slider taking height).
    const heightRatio = observe.width < 520 ? 0.23 : 0.27;
    const base = Math.min(observe.width * 0.30, observe.height * heightRatio) * observe.zoom;
    return {
      x: observe.width * 0.5 + x1 * base * perspective,
      y: observe.height * 0.44 - up * base * perspective,
      depth,
      perspective
    };
  }

  function observationCanvasText(ctx, text, x, y, options) {
    const opts = options || {};
    ctx.save();
    ctx.font = opts.font || '11px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    ctx.textAlign = opts.align || 'center';
    ctx.textBaseline = opts.baseline || 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 253, 253, 0.92)';
    ctx.lineWidth = opts.halo || 3;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = opts.color || '#7c6c74';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function traceObservationRoundRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function drawObservation() {
    observe.frame = 0;
    if (!observe.open) return;
    const canvas = els.comboObserveCanvas;
    const ctx = canvas.getContext('2d');
    const width = observe.width;
    const height = observe.height;
    if (!ctx || width <= 0 || height <= 0) return;
    ctx.setTransform(observe.dpr, 0, 0, observe.dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (observe.points.length === 0) {
      observe.projected = [];
      return;
    }

    const axes = {
      x: makeObservationAxis('x', observe.points.map((point) => point.ageHours), observe.logScale),
      y: makeObservationAxis('y', observe.points.map((point) => point.views), observe.logScale),
      z: makeObservationAxis(
        'z',
        observe.points.map((point) => point.score).concat(
          observe.threshold === null ? [] : [observe.threshold]
        ),
        observe.logScale
      )
    };
    const ticks = {
      x: getObservationTicks(axes.x),
      y: getObservationTicks(axes.y),
      z: getObservationTicks(axes.z)
    };
    const segment = (from, to, style, lineWidth, dash) => {
      ctx.save();
      ctx.strokeStyle = style;
      ctx.lineWidth = lineWidth || 1;
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.restore();
    };
    const project3 = (x, y, z) => projectObservation(x, y, z);
    const corner = (x, y, z) => project3(x, y, z);

    // Cube edges and the three coordinate axes at the origin corner.
    const cubeEdgeColor = 'rgba(164, 137, 151, 0.22)';
    for (let a = 0; a < 2; a += 1) {
      for (let b = 0; b < 2; b += 1) {
        segment(corner(0, a, b), corner(1, a, b), cubeEdgeColor, 1);
        segment(corner(a, 0, b), corner(a, 1, b), cubeEdgeColor, 1);
        segment(corner(a, b, 0), corner(a, b, 1), cubeEdgeColor, 1);
      }
    }
    // Floor grid at the bottom z plane.
    for (const tick of ticks.x) {
      segment(corner(tick.mapped, 0, 0), corner(tick.mapped, 1, 0), 'rgba(172, 146, 159, 0.16)', 1);
    }
    for (const tick of ticks.y) {
      segment(corner(0, tick.mapped, 0), corner(1, tick.mapped, 0), 'rgba(172, 146, 159, 0.16)', 1);
    }
    segment(corner(0, 0, 0), corner(1, 0, 0), '#e04b82', 2.2);
    segment(corner(0, 0, 0), corner(0, 1, 0), '#0099d6', 2.2);
    segment(corner(0, 0, 0), corner(0, 0, 1), '#8a5cdb', 2.2);

    // The dividing plane: z = threshold.
    if (observe.threshold !== null) {
      const nz = observationAxisPosition(axes.z, observe.threshold);
      ctx.save();
      ctx.beginPath();
      const planeCorners = [
        corner(0, 0, nz), corner(1, 0, nz), corner(1, 1, nz), corner(0, 1, nz)
      ];
      ctx.moveTo(planeCorners[0].x, planeCorners[0].y);
      for (let i = 1; i < planeCorners.length; i += 1) {
        ctx.lineTo(planeCorners[i].x, planeCorners[i].y);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(154, 99, 206, 0.075)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(154, 99, 206, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.restore();
      for (const tick of ticks.x) {
        segment(corner(tick.mapped, 0, nz), corner(tick.mapped, 1, nz), 'rgba(154, 99, 206, 0.13)', 1);
      }
      for (const tick of ticks.y) {
        segment(corner(0, tick.mapped, nz), corner(1, tick.mapped, nz), 'rgba(154, 99, 206, 0.13)', 1);
      }
    }

    const projected = new Array(observe.points.length);
    for (let index = 0; index < observe.points.length; index += 1) {
      const point = observe.points[index];
      projected[index] = project3(
        observationAxisPosition(axes.x, point.ageHours),
        observationAxisPosition(axes.y, point.views),
        observationAxisPosition(axes.z, point.score)
      );
    }
    observe.projected = projected;
    const order = projected.map((_, index) => index).sort(
      (a, b) => projected[b].depth - projected[a].depth
    );
    for (const index of order) {
      if (index === observe.hoverIndex) continue;
      const point = observe.points[index];
      const at = projected[index];
      const radius = Math.max(1.7, 2.45 * Math.sqrt(observe.zoom) * at.perspective);
      ctx.beginPath();
      ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = point.keep === true
        ? OBSERVE_KEEP_COLOR
        : point.keep === false
          ? OBSERVE_DROP_COLOR
          : OBSERVE_NEUTRAL_COLOR;
      ctx.fill();
    }
    if (observe.hoverIndex >= 0 && observe.hoverIndex < observe.points.length) {
      const point = observe.points[observe.hoverIndex];
      const at = projected[observe.hoverIndex];
      const ringColor = point.keep === true
        ? '#0b7b5e'
        : point.keep === false
          ? '#b75630'
          : '#5d6a7d';
      ctx.save();
      ctx.beginPath();
      ctx.arc(at.x, at.y, 7.2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(at.x, at.y, 7.2, 0, Math.PI * 2);
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(at.x, at.y, 2.9, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    // Tick labels and axis names, drawn last so they remain readable above the cloud.
    const tickFont = '10.5px "PingFang SC", system-ui, sans-serif';
    const cubeCenter = project3(0.5, 0.5, 0.5);
    const placeOutside = (at, text, font, extraGap, flip) => {
      ctx.save();
      ctx.font = font;
      const textWidth = ctx.measureText(text).width;
      ctx.restore();
      let dx = at.x - cubeCenter.x;
      let dy = at.y - cubeCenter.y;
      const length = Math.hypot(dx, dy) || 1;
      dx /= length;
      dy /= length;
      if (flip) {
        dx = -dx;
        dy = -dy;
      }
      const gap = 5 + (extraGap || 0);
      return {
        x: at.x + dx * (gap + Math.abs(dx) * textWidth / 2),
        y: at.y + dy * (gap + Math.abs(dy) * 7)
      };
    };
    const placedLabels = [];
    if (observe.threshold !== null && observe.total > 0) {
      const nz = observationAxisPosition(axes.z, observe.threshold);
      const planeCenter = project3(0.5, 0.5, nz);
      const planePoints = [
        corner(0, 0, nz), corner(1, 0, nz), corner(1, 1, nz), corner(0, 1, nz)
      ];
      const dropText = '屏蔽 ' + SF.formatPercent((observe.dropped / observe.total) * 100);
      const keepText = '保留 ' + SF.formatPercent((observe.passed / observe.total) * 100);
      const badgeFont = '700 12px "PingFang SC", system-ui, sans-serif';
      const badgePadX = 9;
      const badgeHeight = 24;
      ctx.save();
      ctx.font = badgeFont;
      const dropWidth = ctx.measureText(dropText).width;
      const keepWidth = ctx.measureText(keepText).width;
      const separatorWidth = 10;
      const badgeWidth = badgePadX * 2 + dropWidth + separatorWidth + keepWidth;
      let cubeLeft = Infinity;
      let cubeRight = -Infinity;
      let cubeTop = Infinity;
      let cubeBottom = -Infinity;
      for (const cubeX of [0, 1]) {
        for (const cubeY of [0, 1]) {
          for (const cubeZ of [0, 1]) {
            const at = corner(cubeX, cubeY, cubeZ);
            cubeLeft = Math.min(cubeLeft, at.x);
            cubeRight = Math.max(cubeRight, at.x);
            cubeTop = Math.min(cubeTop, at.y);
            cubeBottom = Math.max(cubeBottom, at.y);
          }
        }
      }
      const badgeGap = 12;
      const edge = 6;
      const clampBadgeX = (value) => Math.max(edge, Math.min(width - badgeWidth - edge, value));
      const clampBadgeY = (value) => Math.max(edge, Math.min(height - badgeHeight - edge, value));
      const rightX = cubeRight + badgeGap;
      const leftX = cubeLeft - badgeGap - badgeWidth;
      const rightFits = rightX + badgeWidth <= width - edge;
      const leftFits = leftX >= edge;
      let badgeX;
      let badgeY;
      let leaderFrom = planeCenter;
      let leaderTo;
      let side = 'right';
      if (rightFits || leftFits) {
        const useRight = rightFits && (!leftFits || (width - cubeRight) >= cubeLeft);
        side = useRight ? 'right' : 'left';
        badgeX = useRight ? rightX : leftX;
        badgeY = clampBadgeY(planeCenter.y - badgeHeight / 2);
        leaderFrom = planePoints.reduce((best, point) => (
          useRight ? point.x > best.x : point.x < best.x
        ) ? point : best, planePoints[0]);
        leaderTo = {
          x: useRight ? badgeX : badgeX + badgeWidth,
          y: badgeY + badgeHeight / 2
        };
      } else {
        const topY = cubeTop - badgeGap - badgeHeight;
        const bottomY = cubeBottom + badgeGap;
        const topFits = topY >= edge;
        const bottomFits = bottomY + badgeHeight <= height - edge;
        if (topFits || bottomFits) {
          const useTop = topFits && (!bottomFits || cubeTop > height - cubeBottom);
          side = useTop ? 'top' : 'bottom';
          badgeX = clampBadgeX(planeCenter.x - badgeWidth / 2);
          badgeY = useTop ? topY : bottomY;
          leaderFrom = planePoints.reduce((best, point) => (
            useTop ? point.y < best.y : point.y > best.y
          ) ? point : best, planePoints[0]);
          leaderTo = {
            x: badgeX + badgeWidth / 2,
            y: useTop ? badgeY + badgeHeight : badgeY
          };
        } else {
          const useRight = width - cubeRight >= cubeLeft;
          side = useRight ? 'right' : 'left';
          badgeX = clampBadgeX(useRight ? rightX : leftX);
          badgeY = clampBadgeY(planeCenter.y - badgeHeight / 2);
          leaderFrom = planePoints.reduce((best, point) => (
            useRight ? point.x > best.x : point.x < best.x
          ) ? point : best, planePoints[0]);
          leaderTo = {
            x: useRight ? badgeX : badgeX + badgeWidth,
            y: badgeY + badgeHeight / 2
          };
        }
        void side;
      }
      ctx.save();
      ctx.strokeStyle = 'rgba(154, 99, 206, 0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(leaderFrom.x, leaderFrom.y);
      ctx.lineTo(leaderTo.x, leaderTo.y);
      ctx.stroke();
      ctx.restore();
      traceObservationRoundRect(ctx, badgeX, badgeY, badgeWidth, badgeHeight, 12);
      ctx.fillStyle = 'rgba(255, 252, 253, 0.93)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(154, 99, 206, 0.62)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      const textY = badgeY + badgeHeight / 2 + 0.5;
      ctx.fillStyle = '#b7542d';
      ctx.fillText(dropText, badgeX + badgePadX, textY);
      ctx.fillStyle = '#a2949d';
      ctx.fillText('·', badgeX + badgePadX + dropWidth + separatorWidth / 2 - 2, textY);
      ctx.fillStyle = '#147554';
      ctx.fillText(keepText, badgeX + badgePadX + dropWidth + separatorWidth, textY);
      ctx.restore();
      placedLabels.push({
        x: badgeX,
        y: badgeY,
        w: badgeWidth,
        h: badgeHeight
      });
    }
    const drawPlacedLabel = (text, at, color) => {
      const pos = placeOutside(at, text, tickFont, 0);
      ctx.save();
      ctx.font = tickFont;
      const textWidth = ctx.measureText(text).width;
      ctx.restore();
      const box = { x: pos.x - textWidth / 2 - 2, y: pos.y - 7, w: textWidth + 4, h: 14 };
      if (box.x < 3 || box.y < 3 || box.x + box.w > width - 3 || box.y + box.h > height - 3) return;
      for (const other of placedLabels) {
        if (box.x < other.x + other.w && box.x + box.w > other.x
          && box.y < other.y + other.h && box.y + box.h > other.y) return;
      }
      placedLabels.push(box);
      observationCanvasText(ctx, text, pos.x, pos.y, {
        align: 'center', baseline: 'middle', color, font: tickFont
      });
    };
    if (observe.logScale) {
      ctx.save();
      ctx.font = tickFont;
      const noteWidth = ctx.measureText('X / Y / Z 对数轴').width;
      ctx.restore();
      placedLabels.push({
        x: width - 12 - noteWidth - 2,
        y: 8,
        w: noteWidth + 4,
        h: 15
      });
    }
    const axisTitleFont = '700 12.5px "PingFang SC", system-ui, sans-serif';
    const placeAxisTitle = (text, color, kind) => {
      ctx.save();
      ctx.font = axisTitleFont;
      const textWidth = ctx.measureText(text).width;
      ctx.restore();
      const anchors = [0.66, 0.54, 0.78, 0.42, 0.88, 0.30, 1, 0];
      const gaps = [10, 16, 22, 30, 38];
      for (const flip of [false, true]) {
        for (const anchor of anchors) {
          const at = kind === 'x'
            ? corner(anchor, 0, 0)
            : kind === 'y'
              ? corner(0, anchor, 0)
              : corner(0, 0, anchor);
          for (const gap of gaps) {
            const pos = placeOutside(at, text, axisTitleFont, gap, flip);
            const box = { x: pos.x - textWidth / 2 - 3, y: pos.y - 8, w: textWidth + 6, h: 16 };
            if (box.x < 4 || box.y < 4 || box.x + box.w > width - 4 || box.y + box.h > height - 4) continue;
            let collides = false;
            for (const other of placedLabels) {
              if (box.x < other.x + other.w && box.x + box.w > other.x
                && box.y < other.y + other.h && box.y + box.h > other.y) {
                collides = true;
                break;
              }
            }
            if (collides) continue;
            placedLabels.push(box);
            observationCanvasText(ctx, text, pos.x, pos.y, {
              align: 'center', baseline: 'middle', color, font: axisTitleFont, halo: 4
            });
            return true;
          }
        }
      }
      return false;
    };
    placeAxisTitle('X 时间差', '#c23e70', 'x');
    placeAxisTitle('Y 观看量', '#007ba8', 'y');
    placeAxisTitle('Z 分割函数', '#6f4ab5', 'z');
    for (const tick of ticks.x) {
      if (width < 640 && observe.logScale
        && tick.raw !== 24 * 1 && tick.raw !== 24 * 7 && tick.raw !== 24 * 30 && tick.raw !== 24 * 180) continue;
      drawPlacedLabel(tick.label, corner(tick.mapped, 0, 0), '#b34a72');
    }
    for (const tick of ticks.y) {
      drawPlacedLabel(tick.label, corner(0, tick.mapped, 0), '#057dae');
    }
    for (const tick of ticks.z) {
      if (width < 640 && observe.logScale
        && tick.raw !== 1 && tick.raw !== 100 && tick.raw !== 10000) continue;
      drawPlacedLabel(tick.label, corner(0, 0, tick.mapped), '#7150b8');
    }
    if (observe.logScale) {
      observationCanvasText(ctx, 'X / Y / Z 对数轴', width - 12, 15, {
        align: 'right', baseline: 'middle', color: '#a3979e', font: tickFont
      });
    }
  }

  function scheduleObservationDraw() {
    if (!observe.open || observe.frame) return;
    observe.frame = window.requestAnimationFrame(drawObservation);
  }

  function resizeObservationCanvas() {
    if (!observe.open) return;
    const rect = els.comboObserveCanvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    observe.width = Math.max(1, Math.round(rect.width));
    observe.height = Math.max(1, Math.round(rect.height));
    observe.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(observe.width * observe.dpr));
    const pixelHeight = Math.max(1, Math.round(observe.height * observe.dpr));
    if (els.comboObserveCanvas.width !== pixelWidth || els.comboObserveCanvas.height !== pixelHeight) {
      els.comboObserveCanvas.width = pixelWidth;
      els.comboObserveCanvas.height = pixelHeight;
    }
  }

  // ---------------------------------------------------------------------------
  // Observation 3D scatter: tooltip, rotation, zoom and modal lifecycle
  // ---------------------------------------------------------------------------

  function hideObservationTooltip() {
    observe.hoverIndex = -1;
    els.comboObserveTooltip.hidden = true;
  }

  function observationTooltipRow(label, value) {
    const row = document.createElement('div');
    row.className = 'observe-tip-row';
    const name = document.createElement('span');
    name.className = 'observe-tip-label';
    name.textContent = label;
    const data = document.createElement('span');
    data.className = 'observe-tip-value';
    data.textContent = value === null || value === undefined || value === '' ? '—' : String(value);
    row.append(name, data);
    return row;
  }

  function renderObservationTooltip(index) {
    const point = observe.points[index];
    if (!point) return;
    const tooltip = els.comboObserveTooltip;
    const head = document.createElement('div');
    head.className = 'observe-tip-head';
    const badge = document.createElement('span');
    badge.className = 'observe-tip-badge '
      + (point.keep === true ? 'is-keep' : point.keep === false ? 'is-drop' : 'is-neutral');
    badge.textContent = point.keep === true ? '保留' : point.keep === false ? '组合屏蔽' : '未判定';
    const heat = document.createElement('span');
    heat.className = 'observe-tip-heat';
    heat.textContent = '热度分 ' + formatHeat(point.score);
    head.append(badge, heat);
    const rows = document.createElement('div');
    rows.className = 'observe-tip-rows';
    const days = Math.round(point.days * 1000000) / 1000000;
    if (point.title) rows.append(observationTooltipRow('视频标题', point.title));
    rows.append(
      observationTooltipRow('距发布天数', days + ' 天'),
      observationTooltipRow('刷到时播放量', SF.formatNumber(point.views)),
      observationTooltipRow('导出时间（北京时间）', SF.formatBeijingTime(observe.observedAt)),
      observationTooltipRow('刷到视频时间', SF.formatBeijingTime(point.seenAt)),
      observationTooltipRow('BV号', point.bvid),
      observationTooltipRow('类型', point.type),
      observationTooltipRow('UP主名称', point.author)
    );
    if (observe.threshold !== null && observe.threshold > 0) {
      rows.append(observationTooltipRow(
        '热度 / 阈值',
        (point.score / observe.threshold).toFixed(2) + '×'
      ));
    }
    if (!point.inWindow) rows.append(observationTooltipRow('当前窗口内', '否'));
    tooltip.replaceChildren(head, rows);
    tooltip.hidden = false;
  }

  function positionObservationTooltip(pointerX, pointerY) {
    const tooltip = els.comboObserveTooltip;
    if (tooltip.hidden) return;
    const margin = 8;
    const gap = 14;
    const tipWidth = tooltip.offsetWidth;
    const tipHeight = tooltip.offsetHeight;
    let left = pointerX + gap;
    if (left + tipWidth > observe.width - margin) left = pointerX - tipWidth - gap;
    if (left < margin) left = margin;
    let top = pointerY + gap;
    if (top + tipHeight > observe.height - margin) top = pointerY - tipHeight - gap;
    if (top < margin) top = margin;
    tooltip.style.left = Math.round(left) + 'px';
    tooltip.style.top = Math.round(top) + 'px';
  }

  function updateObservationHover(pointerX, pointerY) {
    if (observe.dragging || observe.points.length === 0) return;
    observe.pointerX = pointerX;
    observe.pointerY = pointerY;
    let found = -1;
    let bestDistance = Infinity;
    let bestDepth = Infinity;
    for (let index = 0; index < observe.projected.length; index += 1) {
      const at = observe.projected[index];
      if (!at) continue;
      const dx = pointerX - at.x;
      const dy = pointerY - at.y;
      const distance = dx * dx + dy * dy;
      const hitRadius = Math.max(7, 3.3 * Math.sqrt(observe.zoom) * at.perspective);
      if (distance > hitRadius * hitRadius) continue;
      if (distance < bestDistance - 0.01 || (Math.abs(distance - bestDistance) <= 0.01 && at.depth < bestDepth)) {
        bestDistance = distance;
        bestDepth = at.depth;
        found = index;
      }
    }
    if (found !== observe.hoverIndex) {
      observe.hoverIndex = found;
      if (found >= 0) {
        renderObservationTooltip(found);
        positionObservationTooltip(pointerX, pointerY);
      } else {
        els.comboObserveTooltip.hidden = true;
      }
      scheduleObservationDraw();
    } else if (found >= 0) {
      positionObservationTooltip(pointerX, pointerY);
    }
  }

  function stopObservationSpin() {
    if (observe.spinFrame) {
      window.cancelAnimationFrame(observe.spinFrame);
      observe.spinFrame = 0;
    }
  }

  function observationSpinFrame() {
    observe.spinFrame = 0;
    if (!observe.open || !observe.autoRotate) return;
    observe.yaw += 0.0045;
    drawObservation();
    observe.spinFrame = window.requestAnimationFrame(observationSpinFrame);
  }

  function setObservationAutoRotate(enabled) {
    observe.autoRotate = !!enabled;
    els.comboObserveSpin.checked = observe.autoRotate;
    if (observe.autoRotate) {
      if (!observe.spinFrame) observe.spinFrame = window.requestAnimationFrame(observationSpinFrame);
    } else {
      stopObservationSpin();
    }
  }

  function resetObservationView() {
    observe.yaw = OBSERVE_DEFAULT_YAW;
    observe.pitch = OBSERVE_DEFAULT_PITCH;
    observe.zoom = OBSERVE_DEFAULT_ZOOM;
    hideObservationTooltip();
    scheduleObservationDraw();
  }

  function clampObservationZoom(zoom) {
    return Math.max(OBSERVE_ZOOM_MIN, Math.min(OBSERVE_ZOOM_MAX, zoom));
  }

  function clampObservationPitch(pitch) {
    return Math.max(OBSERVE_PITCH_MIN, Math.min(OBSERVE_PITCH_MAX, pitch));
  }

  function applyObservationPointerPosition(event) {
    const rect = els.comboObserveCanvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  function getObservationFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function isObservationFullscreen() {
    return getObservationFullscreenElement() === els.comboObserveModal;
  }

  function syncObservationFullscreenUi() {
    const fullscreen = isObservationFullscreen();
    const changed = observe.fullscreen !== fullscreen;
    if (observe.fullscreen && !fullscreen) observe.lastFullscreenExitAt = Date.now();
    observe.fullscreen = fullscreen;
    els.comboObserveFullscreen.setAttribute('aria-label', fullscreen ? '退出全屏' : '全屏显示');
    els.comboObserveFullscreen.title = fullscreen ? '退出全屏（Esc）' : '全屏显示';
    const enterIcon = els.comboObserveFullscreen.querySelector('.observe-fullscreen-enter');
    const exitIcon = els.comboObserveFullscreen.querySelector('.observe-fullscreen-exit');
    if (enterIcon) enterIcon.hidden = fullscreen;
    if (exitIcon) exitIcon.hidden = !fullscreen;
    if (changed) {
      window.requestAnimationFrame(() => {
        if (!observe.open) return;
        resizeObservationCanvas();
        scheduleObservationDraw();
      });
    }
  }

  function enterObservationFullscreen() {
    const target = els.comboObserveModal;
    const request = target.requestFullscreen || target.webkitRequestFullscreen;
    if (!request) {
      showObservationCopyStatus('当前浏览器不支持全屏显示', true);
      return;
    }
    try {
      const result = request.call(target);
      if (result && typeof result.catch === 'function') {
        result.catch(() => showObservationCopyStatus('无法进入全屏，请重试', true));
      }
    } catch (error) {
      showObservationCopyStatus('无法进入全屏，请重试', true);
    }
  }

  function exitObservationFullscreen() {
    if (!isObservationFullscreen()) return;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (!exit) return;
    try {
      const result = exit.call(document);
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (error) {
      // The browser can exit fullscreen itself when the dialog is hidden.
    }
  }

  function toggleObservationFullscreen() {
    if (isObservationFullscreen()) exitObservationFullscreen();
    else enterObservationFullscreen();
  }

  function showObservationCopyStatus(message, isError) {
    window.clearTimeout(observe.copyStatusTimer);
    window.clearTimeout(observe.copyStatusClearTimer);
    observe.copyStatusTimer = 0;
    observe.copyStatusClearTimer = 0;
    if (!message) {
      els.comboObserveCopyStatus.classList.remove('is-visible', 'is-error');
      els.comboObserveCopyStatus.textContent = '';
      return;
    }
    els.comboObserveCopyStatus.textContent = message;
    els.comboObserveCopyStatus.classList.toggle('is-error', Boolean(isError));
    els.comboObserveCopyStatus.classList.add('is-visible');
    // The status is an absolutely positioned toast. Fade it out without
    // changing the flow height of the dialog (which would make the chart jump).
    observe.copyStatusTimer = window.setTimeout(() => {
      observe.copyStatusTimer = 0;
      els.comboObserveCopyStatus.classList.remove('is-visible');
      observe.copyStatusClearTimer = window.setTimeout(() => {
        observe.copyStatusClearTimer = 0;
        els.comboObserveCopyStatus.textContent = '';
        els.comboObserveCopyStatus.classList.remove('is-error');
      }, 260);
    }, 2000);
  }

  function normalizeObservationPointAction(value) {
    return OBSERVE_POINT_ACTIONS.includes(value) ? value : 'none';
  }

  function setObservationPointAction(value, persist) {
    observe.pointAction = normalizeObservationPointAction(value);
    if (els.comboObservePointAction) els.comboObservePointAction.value = observe.pointAction;
    if (persist) {
      chrome.storage.local.set({ [OBSERVE_POINT_ACTION_KEY]: observe.pointAction }).catch(() => {});
    }
  }

  function copyObservationTextFallback(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    els.comboObserveModal.append(textarea);
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    textarea.remove();
    return copied;
  }

  async function copyObservationBvid(index) {
    const point = observe.points[index];
    if (!point) return;
    if (!point.bvid) {
      showObservationCopyStatus('这个点没有记录 BV 号', true);
      return;
    }
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(point.bvid);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }
    if (!copied) copied = copyObservationTextFallback(point.bvid);
    if (copied) {
      showObservationCopyStatus('已复制 BV 号：' + point.bvid);
    } else {
      showObservationCopyStatus('复制失败，请检查剪贴板权限后重试', true);
    }
  }

  function openObservationVideo(index) {
    const point = observe.points[index];
    if (!point) return;
    if (!point.bvid) {
      showObservationCopyStatus('这个点没有记录 BV 号，无法打开视频', true);
      return;
    }
    const confirmed = window.confirm(
      '打开视频吗？\n\n' + (point.title || point.bvid) + '\nBV 号：' + point.bvid
    );
    if (!confirmed) return;
    window.open('https://www.bilibili.com/video/' + point.bvid + '/', '_blank', 'noopener');
  }

  function activateObservationPoint(index) {
    const point = observe.points[index];
    if (!point) return;
    if (observe.pointAction === 'open') {
      openObservationVideo(index);
    } else if (observe.pointAction === 'copy') {
      copyObservationBvid(index);
    }
  }

  function openObservationModal() {
    if (observe.open) return;
    observe.open = true;
    observe.observedAt = Date.now();
    observe.hoverIndex = -1;
    observe.lastFullscreenExitAt = 0;
    observe.closeBusy = false;
    observe.initialTopPercent = state.comboTopPercent;
    observe.percentDraft = state.comboTopPercent;
    syncObservationPercentControl();
    els.comboObserveModal.hidden = false;
    document.body.classList.add('observe-open');
    showObservationCopyStatus('');
    syncObservationFullscreenUi();
    els.comboObserveTooltip.hidden = true;
    refreshObservationData(observe.observedAt);
    window.requestAnimationFrame(() => {
      if (!observe.open) return;
      resizeObservationCanvas();
      scheduleObservationDraw();
    });
    els.comboObserveClose.focus();
    loadDailyBrowse();
  }

  function forceCloseObservationModal() {
    if (!observe.open) return;
    if (isObservationFullscreen()) exitObservationFullscreen();
    observe.open = false;
    setObservationAutoRotate(false);
    hideObservationTooltip();
    window.clearTimeout(observe.copyStatusTimer);
    window.clearTimeout(observe.copyStatusClearTimer);
    observe.copyStatusTimer = 0;
    observe.copyStatusClearTimer = 0;
    els.comboObserveCopyStatus.textContent = '';
    els.comboObserveCopyStatus.classList.remove('is-visible', 'is-error');
    observe.dragging = false;
    observe.pointerMoved = false;
    observe.pointerId = null;
    els.comboObserveCanvas.classList.remove('is-dragging');
    if (observe.frame) {
      window.cancelAnimationFrame(observe.frame);
      observe.frame = 0;
    }
    els.comboObserveModal.hidden = true;
    observe.points = [];
    loadDailyBrowse();
    document.body.classList.remove('observe-open');
    els.comboObserveData.focus();
  }

  async function requestCloseObservationModal() {
    if (!observe.open || observe.closeBusy) return;
    if (observe.percentDraft === state.comboTopPercent) {
      forceCloseObservationModal();
      return;
    }
    const from = state.comboTopPercent;
    const to = observe.percentDraft;
    const confirmed = window.confirm(
      '保留历史热度前将从 ' + from + '% 改为 ' + to + '%。\n\n'
      + '确定：应用改动并关闭观察数据\n'
      + '取消：不保存改动，直接关闭观察数据'
    );
    if (!confirmed) {
      observe.percentDraft = from;
      observe.initialTopPercent = from;
      forceCloseObservationModal();
      showToast('已放弃改动，保留历史热度前仍为 ' + from + '%');
      return;
    }
    observe.closeBusy = true;
    try {
      const response = await request({ type: 'setComboTopPercent', percent: to });
      observe.initialTopPercent = to;
      observe.percentDraft = to;
      comboPendingValue = null;
      applyState(response.state);
      forceCloseObservationModal();
    } catch (error) {
      showObservationCopyStatus(error.message || '保留比例保存失败，请重试', true);
    } finally {
      observe.closeBusy = false;
    }
  }

  function bindObservationControls() {
    const canvas = els.comboObserveCanvas;
    els.comboObserveData.addEventListener('click', openObservationModal);
    els.comboObserveClose.addEventListener('click', requestCloseObservationModal);
    els.comboObserveFullscreen.addEventListener('click', toggleObservationFullscreen);
    els.comboObservePointAction.addEventListener('change', () => {
      setObservationPointAction(els.comboObservePointAction.value, true);
    });
    els.comboObserveModal.addEventListener('click', (event) => {
      if (event.target && event.target.closest && event.target.closest('[data-observe-close]')) {
        requestCloseObservationModal();
      }
    });
    const onObservationFullscreenChange = () => {
      syncObservationFullscreenUi();
      if (observe.open) {
        window.requestAnimationFrame(() => {
          resizeObservationCanvas();
          scheduleObservationDraw();
        });
      }
    };
    document.addEventListener('fullscreenchange', onObservationFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onObservationFullscreenChange);
    document.addEventListener('keydown', (event) => {
      if (!observe.open) return;
      if (event.key === 'Escape') {
        if (isObservationFullscreen()) {
          event.preventDefault();
          exitObservationFullscreen();
          return;
        }
        // Chrome may consume Escape to leave fullscreen before dispatching
        // keydown; do not also close the dialog in that same gesture.
        if (Date.now() - observe.lastFullscreenExitAt < 500) {
          event.preventDefault();
          return;
        }
        event.preventDefault();
        requestCloseObservationModal();
      }
    });
    els.comboObservePercent.addEventListener('input', () => {
      if (!observe.open) return;
      setObservationPercentDraft(els.comboObservePercent.value);
    });
    window.addEventListener('beforeunload', (event) => {
      if (observe.open && observe.percentDraft !== state.comboTopPercent) {
        event.preventDefault();
        event.returnValue = '';
      }
    });
    els.comboObserveReset.addEventListener('click', resetObservationView);
    els.comboObserveZoomIn.addEventListener('click', () => {
      observe.zoom = clampObservationZoom(observe.zoom * 1.18);
      hideObservationTooltip();
      scheduleObservationDraw();
    });
    els.comboObserveZoomOut.addEventListener('click', () => {
      observe.zoom = clampObservationZoom(observe.zoom / 1.18);
      hideObservationTooltip();
      scheduleObservationDraw();
    });
    els.comboObserveLog.addEventListener('change', () => {
      observe.logScale = els.comboObserveLog.checked;
      hideObservationTooltip();
      scheduleObservationDraw();
    });
    els.comboObserveSpin.addEventListener('change', () => {
      setObservationAutoRotate(els.comboObserveSpin.checked);
    });
    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      observe.dragging = true;
      observe.pointerMoved = false;
      observe.pointerDownX = event.clientX;
      observe.pointerDownY = event.clientY;
      observe.pointerId = event.pointerId;
      observe.lastX = event.clientX;
      observe.lastY = event.clientY;
      canvas.classList.add('is-dragging');
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
      }
      hideObservationTooltip();
      event.preventDefault();
    });
    canvas.addEventListener('pointermove', (event) => {
      const at = applyObservationPointerPosition(event);
      if (observe.dragging && (observe.pointerId === null || observe.pointerId === event.pointerId)) {
        if (!observe.pointerMoved) {
          const movedDistance = Math.hypot(
            event.clientX - observe.pointerDownX,
            event.clientY - observe.pointerDownY
          );
          if (movedDistance < 4) return;
          observe.pointerMoved = true;
        }
        const dx = event.clientX - observe.lastX;
        const dy = event.clientY - observe.lastY;
        observe.lastX = event.clientX;
        observe.lastY = event.clientY;
        observe.yaw += dx * 0.0085;
        observe.pitch = clampObservationPitch(observe.pitch + dy * 0.0065);
        scheduleObservationDraw();
        return;
      }
      updateObservationHover(at.x, at.y);
    });
    const endDrag = (event, cancelled) => {
      if (!observe.dragging) return;
      if (observe.pointerId !== null && event.pointerId !== undefined && event.pointerId !== observe.pointerId) return;
      const wasClick = !observe.pointerMoved && !cancelled;
      observe.dragging = false;
      observe.pointerMoved = false;
      observe.pointerId = null;
      canvas.classList.remove('is-dragging');
      if (canvas.releasePointerCapture) {
        try { canvas.releasePointerCapture(event.pointerId); } catch (error) { /* ignore */ }
      }
      if (wasClick) {
        const at = applyObservationPointerPosition(event);
        updateObservationHover(at.x, at.y);
        if (observe.hoverIndex >= 0) activateObservationPoint(observe.hoverIndex);
      }
    };
    canvas.addEventListener('pointerup', (event) => endDrag(event, false));
    canvas.addEventListener('pointercancel', (event) => endDrag(event, true));
    canvas.addEventListener('pointerleave', () => {
      if (observe.dragging) return;
      if (observe.hoverIndex >= 0) {
        observe.hoverIndex = -1;
        els.comboObserveTooltip.hidden = true;
        scheduleObservationDraw();
      }
    });
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      observe.zoom = clampObservationZoom(observe.zoom * Math.exp(-event.deltaY * 0.0012));
      hideObservationTooltip();
      scheduleObservationDraw();
    }, { passive: false });
    canvas.addEventListener('dblclick', resetObservationView);
    canvas.addEventListener('keydown', (event) => {
      const step = event.shiftKey ? 0.16 : 0.08;
      if (event.key === 'ArrowLeft') observe.yaw -= step;
      else if (event.key === 'ArrowRight') observe.yaw += step;
      else if (event.key === 'ArrowUp') observe.pitch = clampObservationPitch(observe.pitch + step);
      else if (event.key === 'ArrowDown') observe.pitch = clampObservationPitch(observe.pitch - step);
      else if (event.key === '+' || event.key === '=') observe.zoom = clampObservationZoom(observe.zoom * 1.15);
      else if (event.key === '-' || event.key === '_') observe.zoom = clampObservationZoom(observe.zoom / 1.15);
      else if (event.key === 'r' || event.key === 'R') resetObservationView();
      else return;
      event.preventDefault();
      hideObservationTooltip();
      scheduleObservationDraw();
    });
    if (typeof ResizeObserver === 'function') {
      observe.resizeObserver = new ResizeObserver(() => {
        if (!observe.open) return;
        resizeObservationCanvas();
        scheduleObservationDraw();
      });
      observe.resizeObserver.observe(els.comboObserveChart);
    }
    window.addEventListener('resize', () => {
      if (!observe.open) return;
      resizeObservationCanvas();
      scheduleObservationDraw();
    });
  }

  function formatDailyBrowseDate(dateKey) {
    const parts = String(dateKey).split('-');
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (!Number.isFinite(month) || !Number.isFinite(day)) return dateKey;
    return month + '月' + day + '日';
  }

  function createDailyBrowseItem(entry, todayKey) {
    const item = document.createElement('div');
    item.className = 'daily-browse-item' + (entry.dateKey === todayKey ? ' is-today' : '');
    item.dataset.date = entry.dateKey;
    item.title = entry.dateKey + ' 浏览了 ' + SF.formatNumber(entry.count) + ' 个视频';

    const date = document.createElement('span');
    date.className = 'daily-browse-date';
    date.textContent = formatDailyBrowseDate(entry.dateKey);
    if (entry.dateKey === todayKey) {
      const badge = document.createElement('em');
      badge.className = 'daily-browse-today';
      badge.textContent = '今天';
      date.append(badge);
    }

    const value = document.createElement('div');
    value.className = 'daily-browse-value';
    const count = document.createElement('strong');
    count.textContent = SF.formatNumber(entry.count);
    const unit = document.createElement('span');
    unit.textContent = '个视频';
    value.append(count, unit);

    item.append(date, value);
    return item;
  }

  /**
   * Render one DIV per latest date that has data, up to DAILY_BROWSE_DAYS. The
   * counts come straight from the local history sample store, so they keep
   * updating while Bilibili tabs record new video cards.
   */
  function renderDailyBrowse(now) {
    if (!dailyBrowseStoreLoaded) return;
    const nowNumber = Number(now);
    const nowMs = Number.isFinite(nowNumber) && nowNumber > 0 ? nowNumber : Date.now();
    const counts = dailyBrowseStore?.info.counts || {};
    const items = Object.keys(counts).sort().reverse().slice(0, SF.DAILY_BROWSE_DAYS)
      .map(dateKey => ({ dateKey, count: counts[dateKey] }));
    const todayKey = SF.localDateKey(nowMs);
    const signature = JSON.stringify([todayKey, items]);
    if (signature === dailyBrowseSignature) return;
    dailyBrowseSignature = signature;

    const total = items.reduce((sum, entry) => sum + entry.count, 0);
    els.comboDailyBrowseTotal.replaceChildren();
    if (items.length > 0) {
      const strong = document.createElement('strong');
      strong.textContent = SF.formatNumber(total);
      els.comboDailyBrowseTotal.append('共 ', strong, ' 个视频');
    }
    els.comboDailyBrowseTotal.hidden = items.length === 0;
    els.comboDailyBrowseList.replaceChildren(
      ...items.map((entry) => createDailyBrowseItem(entry, todayKey))
    );
    els.comboDailyBrowseList.hidden = items.length === 0;
    els.comboDailyBrowseEmpty.hidden = items.length > 0;
  }

  const limitInput = document.getElementById('sampleLimit');
  const limitSave = document.getElementById('saveSampleLimit');
  const historyStatus = document.getElementById('historyStatus');
  limitSave.addEventListener('click', async () => {
    const limit = limitInput.valueAsNumber;
    if (!Number.isSafeInteger(limit) || limit < 0) return showToast('请输入非负整数', 'error');
    if (limit && !window.confirm('最多保留 ' + limit + ' 条记录。超出的历史记录将立即删除，继续吗？')) return;
    try {
      await request({ type: 'setSampleLimit', limit });
      await loadDailyBrowse();
      showToast('已保存记录上限');
    } catch (error) { showToast(error.message, 'error'); }
  });

  async function loadDailyBrowse() {
    const token = ++dailyBrowseRefreshToken;
    const full = observe.open;
    try {
      const [store, result] = await Promise.all([
        globalThis.SampleDB.read(Date.now(), full ? state.retentionDays : state.comboWindowDays, full ? 'full' : 'scores'),
        chrome.storage.local.get(REFERENCE_BACKTEST_CACHE_KEY)
      ]);
      if (token !== dailyBrowseRefreshToken) return;
      dailyBrowseStore = store;
      const total = Object.values(store.info.counts).reduce((sum, n) => sum + n, 0);
      historyStatus.textContent = 'IndexedDB 本地历史 · ' + SF.formatNumber(total) + ' 条';
      if (limitInput.defaultValue !== String(store.info.limit)) {
        limitInput.defaultValue = limitInput.value = String(store.info.limit);
      }
      limitSave.disabled = false;
      referenceBacktestCache = readReferenceBacktestCache(result[REFERENCE_BACKTEST_CACHE_KEY]);
    } catch (error) {
      if (token !== dailyBrowseRefreshToken) return;
      historyStatus.textContent = '无法读取历史数据，请刷新重试。' + error.message;
      return;
    }
    if (full && observe.open) refreshObservationData(observe.observedAt);
    dailyBrowseStoreLoaded = true;
    dailyBrowseSignature = '';
    renderDailyBrowse();
    renderComboReference();
    scheduleReferenceBacktestRefresh();
  }

  function syncComboControl() {
    const maxWindowDays = getComboWindowMaxDays();
    els.comboWindowDays.max = String(maxWindowDays);
    els.comboMinSamplesInput.min = String(SF.MIN_COMBO_MIN_SAMPLES);
    els.comboMinSamplesInput.max = String(SF.MAX_COMBO_MIN_SAMPLES);
    if (els.comboWindowMaxLabel) els.comboWindowMaxLabel.textContent = maxWindowDays + ' 天';
    if (comboWindowPendingValue !== null && comboWindowPendingValue > maxWindowDays) {
      comboWindowPendingValue = maxWindowDays;
    }
    els.comboEnabled.checked = state.comboEnabled;
    els.comboEnabledText.textContent = state.comboEnabled
      ? (state.comboProfile.ready ? '已启用' : '样本不足')
      : '已关闭';
    els.comboPanel.classList.toggle('is-disabled', !state.comboEnabled);
    els.comboPanel.classList.toggle('is-warming', state.comboEnabled && !state.comboProfile.ready);
    els.comboPercent.disabled = !state.comboEnabled;
    els.comboWindowDays.disabled = !state.comboEnabled;
    renderComboSamples();
    if (comboPendingValue === null) {
      els.comboPercent.value = String(state.comboTopPercent);
      updateComboPercentLabel(state.comboTopPercent);
    }
    if (comboWindowPendingValue === null) {
      els.comboWindowDays.value = String(state.comboWindowDays);
      updateComboWindowLabel(state.comboWindowDays);
    }
    if (
      comboMinSamplesPendingValue === null
      && document.activeElement !== els.comboMinSamplesInput
    ) {
      els.comboMinSamplesInput.value = String(state.comboMinSamples);
    }
    renderComboSummary();
    renderComboReference();
  }

  async function saveComboPercent() {
    window.clearTimeout(comboTimer);
    comboTimer = 0;
    if (comboPendingValue === null) return;

    const value = comboPendingValue;
    if (value === state.comboTopPercent) {
      comboPendingValue = null;
      syncComboControl();
      return;
    }

    try {
      const response = await request({ type: 'setComboTopPercent', percent: value });
      state = SF.normalizeState(response.state);
      if (comboPendingValue === value) comboPendingValue = null;
      syncComboControl();
    } catch (error) {
      if (comboPendingValue !== value) return;
      comboPendingValue = null;
      syncComboControl();
      showToast(error.message || '组合屏蔽百分比保存失败，请重试', 'error');
    }
  }

  function handleComboInput() {
    window.clearTimeout(comboTimer);
    const value = Number(els.comboPercent.value);
    if (!Number.isFinite(value)) return;
    comboPendingValue = Math.min(
      SF.MAX_COMBO_TOP_PERCENT,
      Math.max(SF.MIN_COMBO_TOP_PERCENT, Math.round(value))
    );
    updateComboPercentLabel(comboPendingValue);
    renderComboSummary();
    comboTimer = window.setTimeout(saveComboPercent, 180);
  }

  function handleComboChange() {
    window.clearTimeout(comboTimer);
    comboTimer = 0;
    const value = Number(els.comboPercent.value);
    if (Number.isFinite(value)) {
      comboPendingValue = Math.min(
        SF.MAX_COMBO_TOP_PERCENT,
        Math.max(SF.MIN_COMBO_TOP_PERCENT, Math.round(value))
      );
      updateComboPercentLabel(comboPendingValue);
      renderComboSummary();
    }
    saveComboPercent();
  }

  async function saveComboWindowDays() {
    window.clearTimeout(comboWindowTimer);
    comboWindowTimer = 0;
    if (comboWindowPendingValue === null) return;

    const value = comboWindowPendingValue;
    if (value === state.comboWindowDays) {
      comboWindowPendingValue = null;
      syncComboControl();
      return;
    }

    try {
      const response = await request({ type: 'setComboWindowDays', days: value });
      state = SF.normalizeState(response.state);
      if (comboWindowPendingValue === value) comboWindowPendingValue = null;
      syncComboControl();
    } catch (error) {
      if (comboWindowPendingValue !== value) return;
      comboWindowPendingValue = null;
      syncComboControl();
      showToast(error.message || '历史数据窗口保存失败，请重试', 'error');
    }
  }

  function handleComboWindowInput() {
    window.clearTimeout(comboWindowTimer);
    const value = Number(els.comboWindowDays.value);
    if (!Number.isFinite(value)) return;
    comboWindowPendingValue = Math.min(
      getComboWindowMaxDays(),
      Math.max(SF.MIN_COMBO_WINDOW_DAYS, Math.round(value))
    );
    updateComboWindowLabel(comboWindowPendingValue);
    comboWindowTimer = window.setTimeout(saveComboWindowDays, 180);
  }

  function handleComboWindowChange() {
    window.clearTimeout(comboWindowTimer);
    comboWindowTimer = 0;
    const value = Number(els.comboWindowDays.value);
    if (Number.isFinite(value)) {
      comboWindowPendingValue = Math.min(
        getComboWindowMaxDays(),
        Math.max(SF.MIN_COMBO_WINDOW_DAYS, Math.round(value))
      );
      updateComboWindowLabel(comboWindowPendingValue);
    }
    saveComboWindowDays();
  }

  function validateComboMinSamples(rawValue) {
    const text = String(rawValue === null || rawValue === undefined ? '' : rawValue).trim();
    if (!text) return { error: '请输入启用组合屏蔽所需的样本数' };
    if (/^-/.test(text)) return { error: '样本数不能小于 0' };
    if (!/^\d+$/.test(text)) return { error: '样本数必须是整数' };
    const value = Number(text);
    if (!Number.isSafeInteger(value)) {
      return { error: '数字过大，请输入不超过 ' + SF.formatNumber(SF.MAX_COMBO_MIN_SAMPLES) + ' 的整数' };
    }
    return { value };
  }

  async function saveComboMinSamples() {
    window.clearTimeout(comboMinSamplesTimer);
    comboMinSamplesTimer = 0;
    if (comboMinSamplesPendingValue === null) return;

    const value = comboMinSamplesPendingValue;
    if (value === state.comboMinSamples) {
      comboMinSamplesPendingValue = null;
      setComboMinSamplesError('');
      syncComboControl();
      return;
    }

    try {
      const response = await request({ type: 'setComboMinSamples', minSamples: value });
      state = SF.normalizeState(response.state);
      if (comboMinSamplesPendingValue === value) comboMinSamplesPendingValue = null;
      setComboMinSamplesError('');
      syncComboControl();
    } catch (error) {
      if (comboMinSamplesPendingValue !== value) return;
      comboMinSamplesPendingValue = null;
      setComboMinSamplesError(error.message || '启用门槛保存失败，请重试');
      syncComboControl();
    }
  }

  function handleComboMinSamplesInput() {
    window.clearTimeout(comboMinSamplesTimer);
    const validation = validateComboMinSamples(els.comboMinSamplesInput.value);
    if (validation.error) {
      comboMinSamplesPendingValue = null;
      setComboMinSamplesError(validation.error);
      return;
    }
    comboMinSamplesPendingValue = validation.value;
    setComboMinSamplesError('');
    comboMinSamplesTimer = window.setTimeout(saveComboMinSamples, 450);
  }

  function handleComboMinSamplesBlur() {
    window.clearTimeout(comboMinSamplesTimer);
    comboMinSamplesTimer = 0;
    const validation = validateComboMinSamples(els.comboMinSamplesInput.value);
    if (validation.error) {
      comboMinSamplesPendingValue = null;
      setComboMinSamplesError('');
      els.comboMinSamplesInput.value = String(state.comboMinSamples);
      return;
    }
    if (validation.value === state.comboMinSamples && comboMinSamplesPendingValue === null) {
      setComboMinSamplesError('');
      syncComboControl();
      return;
    }
    comboMinSamplesPendingValue = validation.value;
    setComboMinSamplesError('');
    saveComboMinSamples();
  }

  els.minViewsEnabled.addEventListener('change', saveViewsSwitch);
  els.searchMinViewsEnabled.addEventListener('change', saveViewsSwitch);

  async function saveViewsSwitch(event) {
    const wanted = event.target.checked;
    const type = event.target === els.minViewsEnabled ? 'setMinViewsEnabled' : 'setSearchMinViewsEnabled';
    setThresholdError('');
    try {
      const response = await request({ type, enabled: wanted });
      state = SF.normalizeState(response.state);
      syncThresholdControl();
    } catch (error) {
      syncThresholdControl(true);
      setThresholdError(error.message || '规则状态保存失败，请重试');
    }
  }

  els.comboEnabled.addEventListener('change', async () => {
    const wanted = els.comboEnabled.checked;
    try {
      const response = await request({ type: 'setComboEnabled', enabled: wanted });
      state = SF.normalizeState(response.state);
      syncComboControl();
    } catch (error) {
      syncComboControl();
      showToast(error.message || '组合屏蔽状态保存失败，请重试', 'error');
    }
  });

  els.comboPercent.addEventListener('input', handleComboInput);
  els.comboPercent.addEventListener('change', handleComboChange);
  els.comboWindowDays.addEventListener('input', handleComboWindowInput);
  els.comboWindowDays.addEventListener('change', handleComboWindowChange);
  els.comboMinSamplesInput.addEventListener('input', handleComboMinSamplesInput);
  els.comboMinSamplesInput.addEventListener('blur', handleComboMinSamplesBlur);
  els.comboMinSamplesInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      els.comboMinSamplesInput.blur();
    }
  });

  els.comboFormulaInput.addEventListener('input', () => {
    formulaDirty = true;
    if (!els.comboFormulaError.hidden) setFormulaError('');
  });
  els.comboFormulaSave.addEventListener('click', saveComboFormula);
  els.comboFormulaReset.addEventListener('click', () => {
    if (formulaSaving) return;
    els.comboFormulaInput.value = SF.DEFAULT_COMBO_FORMULA;
    formulaDirty = true;
    saveComboFormula();
  });

  function isAppleMobileDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function describeExportError(error) {
    if (!error) return '未知错误';
    return error.message || error.name || String(error);
  }

  async function exportHistoryData() {
    try {
      const prepared = await request({ type: 'prepareVideoSampleExport' });
      if (prepared.state) state = SF.normalizeState(prepared.state);
      const exported = await globalThis.SampleDB.read(Date.now(), state.retentionDays, 'csv');
      if (!exported.count) {
        showToast('暂无可导出的历史样本', 'info');
        return;
      }
      const filename = 'bili-filter-history-' + exported.exportTime.replace(/[^0-9]/g, '') + '.csv';
      // iPad/iPhone: use the system share sheet so the CSV can be saved to
      // "Files". Desktop browsers keep the original download link below.
      if (isAppleMobileDevice()
        && typeof navigator.share === 'function'
        && typeof navigator.canShare === 'function') {
        try {
          const file = new File(exported.parts, filename, { type: 'text/csv' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: filename });
            showToast('已导出 ' + SF.formatNumber(exported.count) + ' 条样本');
            return;
          }
        } catch (error) {
          // Cancelling the share sheet is not an export failure.
          if (error && error.name === 'AbortError') return;
          throw error;
        }
      }
      const blob = new Blob(exported.parts, { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('已导出 ' + SF.formatNumber(exported.count) + ' 条样本');
    } catch (error) {
      console.error('导出历史样本失败', error);
      showToast('导出失败：' + describeExportError(error), 'error');
    }
  }

  async function clearHistoryData() {
    if (importing) return;
    const confirmed = window.confirm(
      '清空全部历史样本？\n\n'
      + '清空后组合屏蔽会回到样本不足状态，且无法恢复。'
    );
    if (!confirmed) return;
    importing = true;
    els.comboImport.disabled = true;
    els.comboExport.disabled = true;
    els.comboClear.disabled = true;
    els.comboClear.textContent = '清空中…';
    try {
      const response = await request({ type: 'clearVideoSamples' });
      state = SF.normalizeState(response.state);
      invalidateReferenceBacktestCache();
      syncComboControl();
      showToast('已清空历史样本');
    } catch (error) {
      showToast(error.message || '清空失败，请重试', 'error');
    } finally {
      importing = false;
      els.comboImport.disabled = false;
      els.comboExport.disabled = false;
      els.comboClear.disabled = false;
      els.comboClear.textContent = '清空历史数据';
    }
  }

  async function importHistoryFile(file) {
    if (!file) return;
    const now = Date.now();
    const parsed = { total: 0, skipped: 0 };
    let firstSeen = Infinity, lastSeen = 0;
    try {
      for await (const part of SF.historyCsvBatches(file, now)) {
        parsed.total += part.total;
        parsed.skipped += part.skipped;
        for (const group of part.groups) {
          firstSeen = Math.min(firstSeen, group.seenAt);
          lastSeen = Math.max(lastSeen, group.seenAt);
        }
      }
    } catch (error) {
      showToast('读取文件失败，请重试', 'error');
      els.comboImportFile.value = '';
      return;
    }
    if (!parsed.total) {
      showToast('没有可导入的有效样本（需要距发布天数、播放量和有效时间）', 'error');
      els.comboImportFile.value = '';
      return;
    }

    const timeSummary = SF.formatBeijingTime(firstSeen)
      + (firstSeen === lastSeen ? '' : ' 至 ' + SF.formatBeijingTime(lastSeen));
    const skippedLine = parsed.skipped > 0 ? '\n将忽略 ' + parsed.skipped + ' 行无效数据。' : '';
    const confirmed = window.confirm(
      '导入 ' + SF.formatNumber(parsed.total) + ' 条样本？\n'
      + '刷到时间（北京时间）：' + timeSummary + skippedLine + '\n\n'
      + '导入会按 BV 号和刷到时间自动去重，再追加到现有历史样本；保留天数和记录上限仍然生效。'
    );
    if (!confirmed) {
      els.comboImportFile.value = '';
      return;
    }

    importing = true;
    els.comboImport.disabled = true;
    els.comboExport.disabled = true;
    els.comboClear.disabled = true;
    els.comboImport.textContent = '导入中…';
    let added = 0;
    let duplicates = 0;
    try {
      let processed = 0;
      for await (const part of SF.historyCsvBatches(file, now)) {
        if (!part.total) continue;
        const batch = part.groups.flatMap(group => group.samples);
        processed += batch.length;
        const response = await request({
          type: 'importVideoSamples', samples: batch, seenAt: batch[0][2],
          more: processed < parsed.total
        });
        added += Number(response.added) || 0;
        duplicates += Number(response.duplicates) || 0;
        if (response.state) state = SF.normalizeState(response.state);
      }
      if (added > 0) await loadDailyBrowse();
      syncComboControl();
      if (added > 0) refreshReferenceBacktest(false);
      if (added > 0) {
        showToast('已追加导入 ' + SF.formatNumber(added) + ' 条样本'
          + (duplicates > 0 ? '，跳过 ' + SF.formatNumber(duplicates) + ' 条重复样本' : '')
          + (parsed.skipped > 0 ? '，忽略 ' + parsed.skipped + ' 行无效数据' : ''));
      } else if (duplicates > 0) {
        showToast('没有新增样本：' + SF.formatNumber(duplicates) + ' 条样本与已有记录重复');
      } else {
        showToast('没有样本被保存：刷到时间已超出数据保留期', 'error');
      }
    } catch (error) {
      if (added) await loadDailyBrowse();
      showToast((added ? '已保存 ' + added + ' 条，' : '') + (error.message || '导入失败，请重试'), 'error');
    } finally {
      importing = false;
      els.comboImport.disabled = false;
      els.comboExport.disabled = false;
      els.comboClear.disabled = false;
      els.comboImport.textContent = '导入 CSV';
      els.comboImportFile.value = '';
    }
  }

  els.comboExport.addEventListener('click', () => {
    if (!importing) exportHistoryData();
  });
  els.comboImport.addEventListener('click', () => {
    if (!importing) els.comboImportFile.click();
  });
  els.comboClear.addEventListener('click', () => {
    if (!importing) clearHistoryData();
  });
  els.comboImportFile.addEventListener('change', () => {
    const file = els.comboImportFile.files && els.comboImportFile.files[0];
    if (file) importHistoryFile(file);
  });
  els.comboReferenceRefresh.addEventListener('click', () => {
    refreshReferenceBacktest(true);
  });
  bindObservationControls();

  els.retentionDaysInput.addEventListener('input', () => {
    if (!els.retentionError.hidden) setRetentionError('');
  });
  els.retentionDaysInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveRetentionDays();
    }
  });
  els.retentionSave.addEventListener('click', saveRetentionDays);

  function validateThreshold(rawValue) {
    const text = String(rawValue === null || rawValue === undefined ? '' : rawValue).trim();
    if (!text) return { error: '请输入播放量阈值' };
    if (!/^\d+$/.test(text)) return { error: '请输入 1 到 ' + SF.formatNumber(SF.MAX_VIEWS) + ' 之间的整数' };
    const value = Number(text);
    if (!Number.isSafeInteger(value) || value < 1 || value > SF.MAX_VIEWS) {
      return { error: '阈值需在 1 到 ' + SF.formatNumber(SF.MAX_VIEWS) + ' 之间' };
    }
    return { value };
  }

  function thresholdSummary(value) {
    return '低于 ' + SF.formatNumber(value) + ' 播放的视频';
  }

  function syncThresholdControl(force) {
    els.searchMinViewsEnabled.checked = state.searchMinViewsEnabled;
    els.minViewsEnabled.checked = state.minViewsEnabled;
    els.minViewsEnabledText.textContent = state.minViewsEnabled ? '已启用' : '已关闭';
    els.playbackPanel.classList.toggle('is-disabled', !(state.minViewsEnabled || state.searchMinViewsEnabled));
    els.minViewsInput.disabled = !(state.minViewsEnabled || state.searchMinViewsEnabled);
    for (const button of els.presetButtons.querySelectorAll('button')) {
      button.disabled = !(state.minViewsEnabled || state.searchMinViewsEnabled);
    }

    // A valid value is waiting to be saved. Do not let an older state echo
    // overwrite what the user just typed.
    if (thresholdPendingValue !== null) return;

    const focused = document.activeElement === els.minViewsInput;
    if (force || !focused) {
      els.minViewsInput.value = String(state.minViews);
      els.thresholdPreview.textContent = thresholdSummary(state.minViews);
      setThresholdError('');
    }
  }

  async function saveThreshold() {
    window.clearTimeout(thresholdTimer);
    thresholdTimer = 0;
    if (thresholdPendingValue === null) return;

    const value = thresholdPendingValue;
    if (value === state.minViews) {
      thresholdPendingValue = null;
      setThresholdError('');
      syncThresholdControl();
      return;
    }

    try {
      const response = await request({ type: 'setMinViews', minViews: value });
      state = SF.normalizeState(response.state);
      if (thresholdPendingValue === value) thresholdPendingValue = null;
      setThresholdError('');
      syncThresholdControl();
    } catch (error) {
      // A newer edit may already be waiting; let that one decide the final UI.
      if (thresholdPendingValue !== value) return;
      thresholdPendingValue = null;
      syncThresholdControl(true);
      setThresholdError(error.message || '播放量阈值保存失败，请重试');
    }
  }

  function handleThresholdInput() {
    window.clearTimeout(thresholdTimer);
    const validation = validateThreshold(els.minViewsInput.value);
    if (validation.error) {
      thresholdPendingValue = null;
      setThresholdError(validation.error);
      return;
    }
    setThresholdError('');
    thresholdPendingValue = validation.value;
    els.thresholdPreview.textContent = thresholdSummary(validation.value);
    thresholdTimer = window.setTimeout(saveThreshold, 450);
  }

  function handleThresholdBlur() {
    window.clearTimeout(thresholdTimer);
    thresholdTimer = 0;

    const validation = validateThreshold(els.minViewsInput.value);
    if (validation.error) {
      thresholdPendingValue = null;
      setThresholdError('');
      els.minViewsInput.value = String(state.minViews);
      els.thresholdPreview.textContent = thresholdSummary(state.minViews);
      return;
    }

    if (validation.value === state.minViews && thresholdPendingValue === null) {
      syncThresholdControl(true);
      return;
    }

    thresholdPendingValue = validation.value;
    setThresholdError('');
    saveThreshold();
  }

  els.minViewsInput.addEventListener('input', handleThresholdInput);
  els.minViewsInput.addEventListener('blur', handleThresholdBlur);
  els.minViewsInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      els.minViewsInput.blur();
    }
  });

  for (const button of els.presetButtons.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      if (!(state.minViewsEnabled || state.searchMinViewsEnabled)) return;
      const value = Number(button.dataset.value);
      if (!Number.isFinite(value)) return;
      window.clearTimeout(thresholdTimer);
      thresholdTimer = 0;
      els.minViewsInput.value = String(value);
      thresholdPendingValue = value;
      setThresholdError('');
      els.thresholdPreview.textContent = thresholdSummary(value);
      saveThreshold();
    });
  }

  // ---------------------------------------------------------------------------
  // Learned types + blocked types
  // ---------------------------------------------------------------------------

  function getLearnedItems() {
    return SF.sortTypeItems(SF.getTypeDistribution(state).items);
  }

  function getBlockedKeys() {
    return new Set(state.blockedTags.map(SF.normalizeTag).filter(Boolean));
  }

  function formatTimestamp(timestamp) {
    const value = Number(timestamp);
    if (!Number.isFinite(value) || value <= 0) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const now = new Date();
    const prefix = date.getFullYear() === now.getFullYear() ? '' : date.getFullYear() + '年';
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return prefix + (date.getMonth() + 1) + '月' + date.getDate() + '日 ' + hours + ':' + minutes;
  }

  function createLearnedChip(item, blocked) {
    const chip = document.createElement('div');
    chip.className = 'learned-chip'
      + (blocked ? ' is-blocked' : '')
      + (item.locked ? ' is-locked' : '');
    chip.dataset.tag = item.tag;
    chip.title = '出现 ' + SF.formatNumber(item.count) + ' 次，占全部类型记录 '
      + SF.formatPercent(item.percent)
      + (item.lastSeen ? '，最近发现于 ' + formatTimestamp(item.lastSeen) : '')
      + (item.locked ? '；内置类型，不可屏蔽' : '');

    const grip = document.createElement('span');
    grip.className = 'chip-grip';
    grip.setAttribute('aria-hidden', 'true');
    grip.innerHTML = item.locked ? ICONS.lock : ICONS.grip;

    const label = document.createElement('span');
    label.className = 'chip-label';
    label.textContent = item.tag;

    const count = document.createElement('span');
    count.className = 'chip-count';
    count.textContent = '×' + SF.formatNumber(item.count);

    const percent = document.createElement('span');
    percent.className = 'chip-percent';
    percent.textContent = SF.formatPercent(item.percent);

    const meta = document.createElement('span');
    meta.className = 'chip-meta';
    meta.append(count, percent);

    chip.append(grip, label, meta);

    if (item.locked) {
      chip.draggable = false;
      const badge = document.createElement('span');
      badge.className = 'chip-locked';
      badge.innerHTML = ICONS.lock + '<span>不可屏蔽</span>';
      chip.append(badge);
      return chip;
    }

    if (blocked) {
      chip.draggable = false;
      const badge = document.createElement('span');
      badge.className = 'chip-blocked';
      badge.innerHTML = ICONS.check + '<span>已屏蔽</span>';
      chip.append(badge);
      return chip;
    }

    chip.draggable = true;
    chip.addEventListener('dragstart', (event) => {
      if (!event.dataTransfer) {
        event.preventDefault();
        return;
      }
      isDragging = true;
      dragDepth = 0;
      document.body.classList.add('is-dragging-tag');
      chip.classList.add('is-dragging');
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData(SF.TYPE_MIME, item.tag);
      event.dataTransfer.setData('text/plain', item.tag);
    });
    chip.addEventListener('dragend', () => {
      chip.classList.remove('is-dragging');
      endDragState();
    });

    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = 'chip-add';
    addButton.title = '添加到屏蔽栏';
    addButton.setAttribute('aria-label', '屏蔽 ' + item.tag);
    addButton.innerHTML = ICONS.plus;
    addButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      addBlockedTag(item.tag, 'click');
    });
    chip.append(addButton);
    return chip;
  }

  function createBlockedChip(tag) {
    const chip = document.createElement('div');
    chip.className = 'blocked-chip';
    chip.dataset.tag = tag;
    chip.title = '匹配到「' + tag + '」的视频卡片会被隐藏';

    const label = document.createElement('span');
    label.className = 'chip-label';
    label.textContent = tag;

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'chip-remove';
    removeButton.title = '取消屏蔽';
    removeButton.setAttribute('aria-label', '取消屏蔽 ' + tag);
    removeButton.innerHTML = ICONS.close;
    removeButton.addEventListener('click', () => removeBlockedTag(tag));

    chip.append(label, removeButton);
    return chip;
  }

  function setLiveMenuOpen(wrapper, open) {
    liveMenuOpen = open;
    if (!wrapper) return;
    wrapper.classList.toggle('is-open', open);
    wrapper.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function scheduleLiveMenuClose(wrapper) {
    window.clearTimeout(liveMenuCloseTimer);
    liveMenuCloseTimer = window.setTimeout(() => {
      if (!wrapper || !wrapper.isConnected) return;
      if (wrapper.matches(':hover') || wrapper.contains(document.activeElement)) return;
      setLiveMenuOpen(wrapper, false);
    }, 180);
  }

  async function setBlockAllLive(enabled) {
    try {
      const response = await request({ type: 'setBlockAllLive', enabled });
      state = SF.normalizeState(response.state);
      renderTagArea();
      showToast(enabled ? '已屏蔽全部直播类型' : '已关闭全部直播屏蔽');
    } catch (error) {
      showToast(error.message || '直播屏蔽设置保存失败，请重试', 'error');
      renderTagArea();
    }
  }

  async function clearLiveBlocking() {
    liveMenuOpen = false;
    window.clearTimeout(liveMenuCloseTimer);
    try {
      const response = await request({ type: 'clearLiveBlocking' });
      state = SF.normalizeState(response.state);
      renderTagArea();
      showToast('已取消屏蔽直播');
    } catch (error) {
      showToast(error.message || '操作失败，请重试', 'error');
    }
  }

  function createLiveBlockedChip(liveTags) {
    const wrapper = document.createElement('div');
    wrapper.className = 'blocked-chip live-chip' + (liveMenuOpen ? ' is-open' : '');
    wrapper.dataset.liveGroup = 'true';
    wrapper.setAttribute('role', 'group');
    wrapper.setAttribute('aria-label', '直播屏蔽');
    wrapper.setAttribute('aria-haspopup', 'true');
    wrapper.setAttribute('aria-expanded', liveMenuOpen ? 'true' : 'false');
    wrapper.title = '悬停展开直播屏蔽选项';

    const label = document.createElement('span');
    label.className = 'chip-label';
    label.textContent = SF.LIVE_TYPE_GROUP;

    const meta = document.createElement('span');
    meta.className = 'live-chip-meta';
    meta.textContent = state.blockAllLive ? '全部' : String(liveTags.length);

    const caret = document.createElement('span');
    caret.className = 'live-chip-caret';
    caret.setAttribute('aria-hidden', 'true');
    caret.textContent = '▾';

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'chip-remove live-chip-remove';
    removeButton.title = '取消屏蔽直播';
    removeButton.setAttribute('aria-label', '取消屏蔽直播');
    removeButton.innerHTML = ICONS.close;
    removeButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      clearLiveBlocking();
    });

    const menu = document.createElement('div');
    menu.className = 'live-menu';

    const card = document.createElement('div');
    card.className = 'live-menu-card';

    const allRow = document.createElement('div');
    allRow.className = 'live-all-row';

    const allCopy = document.createElement('div');
    allCopy.className = 'live-all-copy';
    const allTitle = document.createElement('strong');
    allTitle.textContent = '全部直播类型';
    const allHint = document.createElement('span');
    allHint.textContent = '开启后屏蔽所有直播；关闭后只屏蔽下方勾选的类型';
    allCopy.append(allTitle, allHint);

    const allToggle = document.createElement('label');
    allToggle.className = 'rule-toggle live-all-toggle';
    const allInput = document.createElement('input');
    allInput.type = 'checkbox';
    allInput.setAttribute('role', 'switch');
    allInput.checked = state.blockAllLive;
    allInput.setAttribute('aria-label', '屏蔽全部直播类型');
    const allTrack = document.createElement('span');
    allTrack.className = 'rule-track';
    allTrack.setAttribute('aria-hidden', 'true');
    const allThumb = document.createElement('span');
    allThumb.className = 'rule-thumb';
    allTrack.append(allThumb);
    allToggle.append(allInput, allTrack);
    allInput.addEventListener('change', () => {
      liveMenuOpen = true;
      setBlockAllLive(allInput.checked);
    });
    allRow.append(allCopy, allToggle);
    card.append(allRow);

    const listTitle = document.createElement('div');
    listTitle.className = 'live-menu-title';
    listTitle.textContent = '已添加的直播类型';
    card.append(listTitle);

    if (liveTags.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'live-menu-empty';
      empty.textContent = '还没有单独添加直播类型，可以点击左侧「直播|类型」的 + 添加。';
      card.append(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'live-options';
      for (const tag of liveTags) {
        const option = document.createElement('label');
        option.className = 'live-option';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = true;
        checkbox.setAttribute('aria-label', '屏蔽 ' + tag);
        const text = document.createElement('span');
        text.textContent = tag;
        checkbox.addEventListener('change', async () => {
          if (checkbox.checked) return;
          liveMenuOpen = true;
          const removed = await removeBlockedTag(tag);
          if (!removed) checkbox.checked = true;
        });
        option.append(checkbox, text);
        list.append(option);
      }
      card.append(list);
    }

    menu.append(card);
    wrapper.append(label, meta, caret, removeButton, menu);

    wrapper.addEventListener('mouseenter', () => {
      window.clearTimeout(liveMenuCloseTimer);
      setLiveMenuOpen(wrapper, true);
    });
    wrapper.addEventListener('mouseleave', () => {
      scheduleLiveMenuClose(wrapper);
    });
    wrapper.addEventListener('focusin', () => {
      window.clearTimeout(liveMenuCloseTimer);
      setLiveMenuOpen(wrapper, true);
    });
    wrapper.addEventListener('focusout', (event) => {
      if (wrapper.contains(event.relatedTarget)) return;
      scheduleLiveMenuClose(wrapper);
    });

    if (liveMenuOpen) {
      window.requestAnimationFrame(() => {
        if (!wrapper.isConnected) return;
        if (!wrapper.matches(':hover') && !wrapper.contains(document.activeElement)) {
          setLiveMenuOpen(wrapper, false);
        }
      });
    }

    return wrapper;
  }

  function renderLearned() {
    const all = getLearnedItems();
    const blocked = getBlockedKeys();
    const queryText = els.learnedSearch.value.trim();
    const queryKey = SF.normalizeTag(queryText);
    const visible = queryKey ? all.filter((item) => item.key.includes(queryKey)) : all;

    const totalRecords = all.reduce((sum, item) => sum + item.count, 0);
    const hasOtherTypes = all.some((item) => !item.locked && item.count > 0);

    els.learnedCount.textContent = String(all.length);
    els.clearLearned.disabled = totalRecords === 0;
    els.searchBox.hidden = all.length === 0;
    els.learnedEmpty.hidden = Boolean(queryKey) || hasOtherTypes;
    els.learnedPool.hidden = visible.length === 0;
    els.learnedNoResults.hidden = !(all.length > 0 && visible.length === 0);
    if (all.length > 0 && visible.length === 0) {
      els.learnedNoResults.textContent = '没有匹配“' + queryText + '”的类型';
    }

    els.learnedPool.replaceChildren(...visible.map((item) => createLearnedChip(item, blocked.has(item.key))));
  }

  function renderBlocked() {
    const liveTags = state.blockedTags.filter((tag) => SF.isLiveTypeTag(tag));
    const normalTags = state.blockedTags.filter((tag) => !SF.isLiveTypeTag(tag));
    const showLiveGroup = state.blockAllLive || liveTags.length > 0;
    const nodes = normalTags.map(createBlockedChip);
    if (showLiveGroup) nodes.push(createLiveBlockedChip(liveTags));
    els.blockedCount.textContent = String(nodes.length);
    els.blockedList.replaceChildren(...nodes);
    const hasItems = nodes.length > 0;
    els.dropHint.hidden = hasItems;
    els.dropTail.hidden = !hasItems;
    els.dropZone.classList.toggle('has-items', hasItems);
  }

  function renderTagArea() {
    // Never rebuild the source chip in the middle of an active drag.
    if (isDragging) {
      pendingTagRender = true;
      return;
    }
    renderLearned();
    renderBlocked();
  }

  // ---------------------------------------------------------------------------
  // Comment blocking
  // ---------------------------------------------------------------------------

  function renderCommentControls() {
    els.commentEnabled.checked = state.commentEnabled;
    els.commentEnabledText.textContent = state.commentEnabled ? '已启用' : '已关闭';
    els.commentSubEnabled.checked = state.commentSubEnabled;
    els.commentSubEnabledText.textContent = state.commentSubEnabled ? '已开启' : '已关闭';
    els.commentEnabled.disabled = commentBusy;
    els.commentSubEnabled.disabled = commentBusy;
  }

  function createCommentKeywordChip(keyword, isTitle = false) {
    const subject = isTitle ? '视频标题' : '评论内容';
    const chip = document.createElement('div');
    chip.className = 'blocked-chip';
    chip.dataset.keyword = keyword;
    chip.title = subject + '包含「' + keyword + '」时会被隐藏';

    const label = document.createElement('span');
    label.className = 'chip-label';
    label.textContent = keyword;

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'chip-remove';
    removeButton.title = '移除关键词/表情';
    removeButton.setAttribute('aria-label', '移除' + subject + '屏蔽 ' + keyword);
    removeButton.innerHTML = ICONS.close;
    removeButton.addEventListener('click', () => isTitle ? updateTitle('removeTitleKeyword', { keyword }) : removeCommentKeyword(keyword));

    chip.append(label, removeButton);
    return chip;
  }

  function renderCommentKeywords() {
    const keywords = state.commentKeywords;
    els.commentKeywordCount.textContent = String(keywords.length);
    els.clearCommentKeywords.disabled = keywords.length === 0;

    if (keywords.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-hint';
      empty.textContent = '还没有添加评论屏蔽关键词或表情，输入后按回车即可加入屏蔽栏。';
      els.commentKeywordList.replaceChildren(empty);
      return;
    }
    els.commentKeywordList.replaceChildren(...keywords.map(keyword => createCommentKeywordChip(keyword)));
  }

  async function addCommentKeyword(rawKeyword) {
    const keyword = SF.cleanCommentKeyword(rawKeyword);
    if (!keyword) {
      setCommentKeywordError('请输入 1 到 ' + SF.MAX_COMMENT_KEYWORD_LENGTH + ' 个字符的关键词或表情');
      return false;
    }

    const key = SF.normalizeCommentKeyword(keyword);
    if (state.commentKeywords.some((item) => SF.normalizeCommentKeyword(item) === key)) {
      setCommentKeywordError('「' + keyword + '」已在评论屏蔽栏中');
      return false;
    }

    setCommentKeywordError('');
    try {
      const response = await request({ type: 'addCommentKeyword', keyword });
      state = SF.normalizeState(response.state);
      renderCommentKeywords();
      showToast('已添加评论屏蔽「' + keyword + '」');
      return true;
    } catch (error) {
      setCommentKeywordError(error.message || '添加失败，请重试');
      return false;
    }
  }

  async function removeCommentKeyword(keyword) {
    setCommentKeywordError('');
    try {
      const response = await request({ type: 'removeCommentKeyword', keyword });
      state = SF.normalizeState(response.state);
      renderCommentKeywords();
      showToast('已移除评论屏蔽「' + keyword + '」');
    } catch (error) {
      showToast(error.message || '操作失败，请重试', 'error');
    }
  }

  async function setCommentToggle(input, messageType, errorMessage) {
    if (commentBusy) return;
    const wanted = input.checked;
    const previous = state;
    commentBusy = true;
    renderCommentControls();
    try {
      const response = await request({ type: messageType, enabled: wanted });
      state = SF.normalizeState(response.state);
      renderCommentControls();
    } catch (error) {
      state = previous;
      renderCommentControls();
      showToast(error.message || errorMessage, 'error');
    } finally {
      commentBusy = false;
      renderCommentControls();
    }
  }

  function endDragState() {
    isDragging = false;
    dragDepth = 0;
    document.body.classList.remove('is-dragging-tag');
    els.dropZone.classList.remove('is-over');
    if (pendingTagRender) {
      pendingTagRender = false;
      renderTagArea();
    }
  }

  async function addBlockedTag(rawTag, source) {
    const tag = SF.cleanTag(rawTag);
    if (!SF.isPlausibleTypeLabel(tag)) {
      const message = '请输入有效的类型名称（不能是 03:42 这样的时长）';
      if (source === 'drop') showToast(message, 'error');
      else setTagError(message);
      return false;
    }

    if (SF.isNonBlockableType(tag)) {
      const message = '「' + tag + '」是内置类型，不能屏蔽';
      if (source === 'drop') showToast(message, 'error');
      else setTagError(message);
      return false;
    }

    if (SF.isLiveTypeLabel(tag) && state.blockAllLive) {
      const message = '「直播」已在屏蔽栏中';
      if (source === 'drop') showToast(message, 'info');
      else setTagError(message);
      return false;
    }

    const key = SF.normalizeTag(tag);
    if (state.blockedTags.some((item) => SF.normalizeTag(item) === key)) {
      const message = '「' + tag + '」已在屏蔽栏中';
      if (source === 'drop') showToast(message, 'info');
      else setTagError(message);
      return false;
    }

    if (source !== 'drop') setTagError('');

    try {
      const response = await request({ type: 'addBlockedTag', tag });
      state = SF.normalizeState(response.state);
      setTagError('');
      renderTagArea();
      showToast(
        SF.isLiveTypeLabel(tag)
          ? '已屏蔽「直播」，默认开启全部直播类型'
          : '已屏蔽「' + tag + '」'
      );
      return true;
    } catch (error) {
      const message = error.message || '添加失败，请重试';
      if (source === 'drop') showToast(message, 'error');
      else setTagError(message);
      return false;
    }
  }

  async function removeBlockedTag(tag) {
    setTagError('');
    try {
      const response = await request({ type: 'removeBlockedTag', tag });
      state = SF.normalizeState(response.state);
      renderTagArea();
      showToast('已取消屏蔽「' + tag + '」');
      return true;
    } catch (error) {
      showToast(error.message || '操作失败，请重试', 'error');
      return false;
    }
  }

  function isTagDrag(event) {
    const dataTransfer = event.dataTransfer;
    if (!dataTransfer) return false;
    return Array.from(dataTransfer.types || []).includes(SF.TYPE_MIME);
  }

  els.dropZone.addEventListener('dragenter', (event) => {
    if (!isTagDrag(event)) return;
    event.preventDefault();
    dragDepth += 1;
    els.dropZone.classList.add('is-over');
  });

  els.dropZone.addEventListener('dragover', (event) => {
    if (!isTagDrag(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    els.dropZone.classList.add('is-over');
  });

  els.dropZone.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) els.dropZone.classList.remove('is-over');
  });

  els.dropZone.addEventListener('drop', (event) => {
    if (!isTagDrag(event)) return;
    event.preventDefault();
    let tag = '';
    try {
      tag = event.dataTransfer.getData(SF.TYPE_MIME) || event.dataTransfer.getData('text/plain');
    } catch (error) {
      tag = '';
    }
    endDragState();
    if (tag) addBlockedTag(tag, 'drop');
  });

  els.learnedSearch.addEventListener('input', renderLearned);
  els.learnedSearch.addEventListener('search', renderLearned);

  els.customTagInput.addEventListener('input', () => {
    if (!els.tagError.hidden) setTagError('');
  });

  els.addTagForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const raw = els.customTagInput.value;
    if (!SF.cleanTag(raw)) {
      setTagError('请输入类型名称');
      els.customTagInput.focus();
      return;
    }
    const added = await addBlockedTag(raw, 'manual');
    if (added) {
      els.customTagInput.value = '';
      setTagError('');
    }
  });

  els.clearLearned.addEventListener('click', async () => {
    const all = getLearnedItems();
    if (!all.some((item) => item.count > 0)) return;
    if (!window.confirm('清空类型库记录？\n包含「视频」的统计，已屏蔽的类型不会受到影响。')) return;
    try {
      const response = await request({ type: 'clearLearned' });
      state = SF.normalizeState(response.state);
      els.learnedSearch.value = '';
      renderTagArea();
      showToast('已清空类型库记录');
    } catch (error) {
      showToast(error.message || '清空失败，请重试', 'error');
    }
  });

  els.commentEnabled.addEventListener('change', () => {
    setCommentToggle(els.commentEnabled, 'setCommentEnabled', '评论屏蔽开关保存失败，请重试');
  });

  els.commentSubEnabled.addEventListener('change', () => {
    setCommentToggle(els.commentSubEnabled, 'setCommentSubEnabled', '次级屏蔽开关保存失败，请重试');
  });

  els.commentKeywordInput.addEventListener('input', () => {
    if (!els.commentKeywordError.hidden) setCommentKeywordError('');
  });

  els.addCommentKeywordForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const raw = els.commentKeywordInput.value;
    if (!SF.cleanCommentKeyword(raw)) {
      setCommentKeywordError('请输入关键词或表情代码');
      els.commentKeywordInput.focus();
      return;
    }
    const added = await addCommentKeyword(raw);
    if (added) {
      els.commentKeywordInput.value = '';
      setCommentKeywordError('');
    }
  });

  els.clearCommentKeywords.addEventListener('click', async () => {
    if (state.commentKeywords.length === 0) return;
    if (!window.confirm('清空评论屏蔽栏？\n已隐藏的评论会立即恢复。')) return;
    try {
      const response = await request({ type: 'clearCommentKeywords' });
      state = SF.normalizeState(response.state);
      renderCommentKeywords();
      showToast('已清空评论屏蔽栏');
    } catch (error) {
      showToast(error.message || '清空失败，请重试', 'error');
    }
  });

  function validateRetentionDays(rawValue) {
    const text = String(rawValue === null || rawValue === undefined ? '' : rawValue).trim();
    if (!text) return { error: '请输入数据保留天数' };
    if (!/^\d+$/.test(text)) return { error: '请输入 ' + SF.MIN_RETENTION_DAYS + ' 到 ' + SF.MAX_RETENTION_DAYS + ' 之间的整数' };
    const value = Number(text);
    if (!Number.isSafeInteger(value) || value < SF.MIN_RETENTION_DAYS || value > SF.MAX_RETENTION_DAYS) {
      return { error: '保留天数需在 ' + SF.MIN_RETENTION_DAYS + ' 到 ' + SF.MAX_RETENTION_DAYS + ' 之间' };
    }
    return { value };
  }

  function syncRetentionControl(force) {
    if (force || document.activeElement !== els.retentionDaysInput) {
      els.retentionDaysInput.value = String(state.retentionDays);
    }
    els.retentionDaysInput.min = String(SF.MIN_RETENTION_DAYS);
    els.retentionDaysInput.max = String(SF.MAX_RETENTION_DAYS);
    els.retentionHint.textContent = '当前保留 ' + SF.formatNumber(state.retentionDays)
      + ' 天；每天后台自动清理一次过期的历史样本、每日屏蔽统计和类型库记录。';
  }

  async function saveRetentionDays() {
    if (retentionSaving) return;
    const validation = validateRetentionDays(els.retentionDaysInput.value);
    if (validation.error) {
      setRetentionError(validation.error);
      els.retentionDaysInput.focus();
      return;
    }
    if (validation.value === state.retentionDays) {
      syncRetentionControl(true);
      setRetentionError('');
      return;
    }
    retentionSaving = true;
    els.retentionSave.disabled = true;
    els.retentionDaysInput.disabled = true;
    setRetentionError('');
    try {
      const response = await request({ type: 'setRetentionDays', days: validation.value });
      applyState(response.state);
      syncRetentionControl(true);
      showToast('数据保留已设为 ' + SF.formatNumber(validation.value) + ' 天，过期数据已清理');
    } catch (error) {
      setRetentionError(error.message || '保存过期时间失败，请重试');
    } finally {
      retentionSaving = false;
      els.retentionSave.disabled = false;
      els.retentionDaysInput.disabled = false;
    }
  }

  // ---------------------------------------------------------------------------
  // State sync
  // ---------------------------------------------------------------------------

  let renderedTitles = '';
  async function updateTitle(type, data = {}) {
    const error = byId('titleKeywordError');
    error.hidden = true;
    try {
      const response = await request({ type, ...data });
      applyState(response.state);
      return true;
    } catch (e) {
      byId('titleEnabled').checked = state.titleEnabled;
      error.textContent = e.message;
      error.hidden = false;
      return false;
    }
  }

  byId('titleEnabled').addEventListener('change', event =>
    updateTitle('setTitleEnabled', { enabled: event.target.checked }));
  byId('addTitleKeywordForm').addEventListener('submit', async event => {
    event.preventDefault();
    const input = byId('titleKeywordInput');
    const keyword = input.value;
    if (await updateTitle('addTitleKeyword', { keyword }) && input.value === keyword) input.value = '';
  });
  byId('clearTitleKeywords').addEventListener('click', () => {
    if (window.confirm('确定清空全部视频标题关键词？')) updateTitle('clearTitleKeywords');
  });

  function applyState(value) {
    state = SF.normalizeState(value);
    renderMaster();
    renderStats();
    syncThresholdControl();
    syncComboControl();
    syncFormulaControl();
    syncRetentionControl();
    renderCommentControls();
    byId('titleEnabled').checked = state.titleEnabled;
    byId('titleEnabledText').textContent = state.titleEnabled ? '已启用' : '已关闭';
    const titles = JSON.stringify(state.titleKeywords);
    if (titles !== renderedTitles) {
      renderedTitles = titles;
      byId('titleKeywordCount').textContent = state.titleKeywords.length;
      byId('clearTitleKeywords').disabled = !state.titleKeywords.length;
      byId('titleKeywordList').replaceChildren(...state.titleKeywords.map(k => createCommentKeywordChip(k, true)));
    }

    // Block-count updates write state frequently while the user browses in
    // another tab. Rebuilding every chip on each such update would be wasted
    // work, so only touch the type/block columns when their content changed.
    const tagKey = JSON.stringify([state.blockedTags, state.learned, state.blockAllLive]);
    if (tagKey !== renderedTagKey) {
      renderedTagKey = tagKey;
      renderTagArea();
    }

    const commentKey = JSON.stringify(state.commentKeywords);
    if (commentKey !== renderedCommentKey) {
      renderedCommentKey = commentKey;
      renderCommentKeywords();
    }
    if (observe.open) {
      if (observe.percentDraft === observe.initialTopPercent) {
        observe.initialTopPercent = state.comboTopPercent;
        observe.percentDraft = state.comboTopPercent;
        syncObservationPercentControl();
      }
      refreshObservationData(observe.observedAt);
    }
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    const previousWindow = state.comboWindowDays;
    if (changes[SF.STORAGE_KEY]) applyState(changes[SF.STORAGE_KEY].newValue);
    if (changes[SF.HISTORY_REVISION_KEY] || state.comboWindowDays !== previousWindow) loadDailyBrowse();
    if (changes[OBSERVE_POINT_ACTION_KEY]) {
      setObservationPointAction(changes[OBSERVE_POINT_ACTION_KEY].newValue);
    }
    if (changes[REFERENCE_BACKTEST_CACHE_KEY]) {
      referenceBacktestCache = readReferenceBacktestCache(
        changes[REFERENCE_BACKTEST_CACHE_KEY].newValue
      );
      referenceSignature = '';
      renderComboReference();
      scheduleReferenceBacktestRefresh();
    }
  });

  // Keep the "today" badge and rolling five-day window accurate when the
  // options tab stays open across midnight or is brought back to the front.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    renderStats();
    renderDailyBrowse();
    renderComboReference();
  });
  (function scheduleDailyBrowseRefresh() {
    const now = Date.now();
    const next = new Date(now);
    next.setHours(24, 0, 0, 50);
    window.setTimeout(() => {
      renderStats();
      renderDailyBrowse();
      renderComboReference();
      scheduleDailyBrowseRefresh();
    }, Math.max(1000, next.getTime() - now));
  })();

  chrome.storage.local.get(OBSERVE_POINT_ACTION_KEY)
    .then((result) => setObservationPointAction(result[OBSERVE_POINT_ACTION_KEY]))
    .catch(() => {});

  chrome.runtime.sendMessage({ type: 'getState' })
    .then((response) => {
      if (!response || !response.ok) throw new Error('状态读取失败');
      return response.state;
    })
    .catch(() => chrome.storage.local.get([SF.STORAGE_KEY, SF.COMMENT_KEYWORDS_KEY]).then((result) => {
      const stored = result[SF.STORAGE_KEY];
      const backup = result[SF.COMMENT_KEYWORDS_KEY];
      if (stored && Array.isArray(backup) && backup.length > 0) {
        const current = Array.isArray(stored.commentKeywords) ? stored.commentKeywords : [];
        if (current.length === 0) return { ...stored, commentKeywords: backup };
      }
      return stored;
    }))
    .then((value) => {
      thresholdPendingValue = null;
      applyState(value);
    })
    .catch(() => {
      applyState(null);
      showToast('读取设置失败，请刷新页面重试', 'error');
    })
    .then(setInitialPanelOrder)
    .then(loadDailyBrowse);
})();
