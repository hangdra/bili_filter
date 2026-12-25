'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8').replace(/\r\n/g, '\n');
const html = read('options.html');
const js = read('options.js');
const css = read('options.css');
const contentJs = read('content.js');

test('the observe button is directly left of the refresh% button', () => {
  const headStart = html.indexOf('class="reference-head-aside"');
  assert.ok(headStart >= 0, 'reference head aside should exist');
  const headEnd = html.indexOf('</div>', headStart);
  const aside = html.slice(headStart, headEnd);
  const observeIndex = aside.indexOf('id="comboObserveData"');
  const refreshIndex = aside.indexOf('id="comboReferenceRefresh"');
  assert.ok(observeIndex >= 0, 'observe data button should exist');
  assert.ok(refreshIndex >= 0, 'refresh% button should exist');
  assert.ok(observeIndex < refreshIndex, 'observe data button should come before refresh%');
  assert.match(aside, /id="comboObserveData"[^>]*>观察数据</);
});

test('the 3D observation dialog exposes its canvas, tooltip and view controls', () => {
  assert.match(html, /id="comboObserveModal"/);
  assert.match(html, /id="comboObserveCanvas"[^>]*aria-label="历史样本三维散点图"/);
  assert.match(html, /id="comboObserveTooltip"[^>]*role="tooltip"/);
  for (const id of [
    'comboObserveClose',
    'comboObserveFullscreen',
    'comboObserveZoomIn',
    'comboObserveZoomOut',
    'comboObserveReset',
    'comboObserveLog',
    'comboObserveSpin',
    'comboObserveCopyStatus',
    'comboObservePercent',
    'comboObservePercentValue'
  ]) {
    assert.ok(html.includes('id="' + id + '"'), 'missing control ' + id);
  }
  const titleIndex = html.indexOf('id="comboObserveTitle"');
  const fullscreenIndex = html.indexOf('id="comboObserveFullscreen"');
  const headerEnd = html.indexOf('</header>', titleIndex);
  assert.ok(titleIndex >= 0 && fullscreenIndex > titleIndex && fullscreenIndex < headerEnd,
    'fullscreen icon should sit next to the 3D scatter title');
});

test('observation data and operation controls are placed below the chart', () => {
  const chartIndex = html.indexOf('id="comboObserveChart"');
  assert.ok(chartIndex >= 0);
  for (const id of [
    'comboObserveSummary',
    'comboObserveLegend',
    'comboObserveZoomIn',
    'comboObserveLog',
    'comboObserveSpin',
    'comboObserveNote'
  ]) {
    assert.ok(html.indexOf('id="' + id + '"') > chartIndex, id + ' should be below the chart');
  }
});

test('the observation tooltip includes every exported CSV field', () => {
  for (const field of [
    '距发布天数',
    '刷到时播放量',
    '导出时间（北京时间）',
    '刷到视频时间',
    'BV号',
    '类型',
    'UP主名称',
    '视频标题'
  ]) {
    assert.ok(js.includes("'" + field + "'"), 'tooltip should show ' + field);
  }
  assert.ok(js.includes('if (point.title) rows.append(observationTooltipRow(\'视频标题\''));
});

test('the observation chart has rotate, zoom, hover and threshold plane wiring', () => {
  assert.ok(js.includes("canvas.addEventListener('pointerdown'"));
  assert.ok(js.includes("canvas.addEventListener('pointermove'"));
  assert.ok(js.includes("canvas.addEventListener('wheel'"));
  assert.ok(js.includes('observationAxisPosition(axes.z, observe.threshold)'));
  assert.ok(js.includes('function collectObservationPoints'));
  assert.ok(js.includes('observe.points.length'));
  assert.ok(js.includes('OBSERVE_KEEP_COLOR'));
  assert.ok(js.includes('OBSERVE_DROP_COLOR'));
  assert.match(css, /\.observe-modal\s*\{/);
  assert.match(css, /\.observe-tooltip\s*\{/);
  assert.match(css, /\.observe-chart canvas\s*\{/);
});

test('the observation dialog supports fullscreen and selectable point click actions', () => {
  assert.ok(js.includes('requestFullscreen'));
  assert.ok(js.includes("document.addEventListener('fullscreenchange'"));
  assert.ok(js.includes('function copyObservationBvid'));
  assert.ok(js.includes('navigator.clipboard.writeText'));
  assert.ok(js.includes('copyObservationTextFallback'));
  assert.ok(js.includes('wasClick'));
  assert.ok(js.includes('function activateObservationPoint'));
  assert.ok(js.includes('activateObservationPoint(observe.hoverIndex)'));
  assert.ok(js.includes('function openObservationVideo'));
  assert.ok(js.includes("window.open('https://www.bilibili.com/video/' + point.bvid + '/', '_blank', 'noopener')"));
  const confirmBlock = js.slice(js.indexOf('function openObservationVideo'), js.indexOf('function activateObservationPoint'));
  assert.ok(confirmBlock.includes('window.confirm('));
  assert.match(css, /\.observe-modal:fullscreen/);
  assert.match(css, /\.observe-fullscreen\s*\{/);
});

test('the observation point-click dropdown defaults to none and remembers the choice', () => {
  const titleRow = html.slice(html.indexOf('class="observe-title-row"'), html.indexOf('</div>', html.indexOf('class="observe-title-row"')));
  const fullscreenAt = titleRow.indexOf('id="comboObserveFullscreen"');
  const selectAt = titleRow.indexOf('id="comboObservePointAction"');
  assert.ok(fullscreenAt >= 0 && selectAt > fullscreenAt, 'the dropdown should sit next to the fullscreen button');
  assert.match(titleRow, /<option value="open">打开视频<\/option>/);
  assert.match(titleRow, /<option value="copy">复制 BV 号<\/option>/);
  assert.match(titleRow, /<option value="none" selected>什么都不做<\/option>/);
  assert.ok(js.includes("OBSERVE_POINT_ACTION_KEY = 'biliFilterObservePointAction'"));
  assert.ok(js.includes("const OBSERVE_POINT_ACTIONS = ['open', 'copy', 'none']"));
  assert.ok(js.includes('function normalizeObservationPointAction'));
  assert.ok(js.includes('function setObservationPointAction'));
  assert.ok(js.includes("chrome.storage.local.set({ [OBSERVE_POINT_ACTION_KEY]: observe.pointAction })"));
  assert.ok(js.includes('chrome.storage.local.get(OBSERVE_POINT_ACTION_KEY)'));
  assert.ok(js.includes("if (changes[OBSERVE_POINT_ACTION_KEY])"));
  assert.match(css, /\.observe-point-action select\s*\{/);
  assert.ok(js.includes("if (observe.pointAction === 'open')"));
  assert.ok(js.includes("else if (observe.pointAction === 'copy')"));
});

test('axis titles are drawn on the chart canvas rather than outside it', () => {
  for (const label of ["placeAxisTitle('X 时间差'", "placeAxisTitle('Y 观看量'", "placeAxisTitle('Z 分割函数'"]) {
    assert.ok(js.includes(label), 'missing on-chart axis title: ' + label);
  }
  assert.ok(js.includes('observationCanvasText(ctx, text, pos.x, pos.y'));
  assert.ok(!html.includes('observe-axis-tag'));
  assert.ok(!js.includes('observationAxisTag'));
  const subtitleStart = html.indexOf('class="observe-subtitle"');
  const subtitleEnd = html.indexOf('</p>', subtitleStart);
  const subtitle = html.slice(subtitleStart, subtitleEnd);
  assert.ok(!subtitle.includes('X 时间差'), 'axis names should not sit above the chart');
});

test('the copy status is an overlaid fading toast instead of a layout-changing line', () => {
  const statusRule = css.match(/\.observe-copy-status\s*\{([^}]*)\}/);
  assert.ok(statusRule);
  assert.match(statusRule[1], /position:\s*absolute/);
  assert.match(statusRule[1], /opacity:\s*0/);
  assert.match(css, /\.observe-copy-status\.is-visible\s*\{/);
  assert.ok(js.includes("classList.add('is-visible')"));
});

test('the chart threshold slider is synced and confirms before leaving with changes', () => {
  const sliderTag = (html.match(/<input[^>]*id="comboObservePercent"[^>]*>/) || [''])[0];
  assert.match(sliderTag, /type="range"/);
  assert.match(sliderTag, /min="1"/);
  assert.match(sliderTag, /max="100"/);
  assert.ok(js.includes("els.comboObservePercent.addEventListener('input'"));
  assert.ok(js.includes('function setObservationPercentDraft'));
  assert.ok(js.includes('SF.computeComboProfile('));
  assert.ok(js.includes('function requestCloseObservationModal'));
  assert.ok(js.includes('window.confirm('));
  assert.ok(js.includes("request({ type: 'setComboTopPercent', percent: to })"));
  assert.ok(js.includes("addEventListener('beforeunload'"));
  assert.ok(!js.includes('保留历史热度前待确认：'), 'pending text must not add a layout-shifting summary line');
});

test('cancelling a pending threshold change discards it and closes the observation dialog', () => {
  const start = js.indexOf('async function requestCloseObservationModal');
  const end = js.indexOf('function bindObservationControls', start);
  const body = js.slice(start, end);
  const cancel = body.slice(body.indexOf('if (!confirmed)'), body.indexOf('observe.closeBusy = true'));
  assert.ok(start >= 0 && end > start && cancel.length > 0);
  assert.ok(body.includes('取消：不保存改动，直接关闭观察数据'));
  assert.ok(cancel.includes('observe.percentDraft = from;'));
  assert.ok(cancel.includes('forceCloseObservationModal();'));
  assert.ok(cancel.includes('showToast('));
  assert.ok(!cancel.includes('syncObservationPercentControl'));
  assert.ok(!cancel.includes('refreshObservationData'));
  assert.ok(!cancel.includes('showObservationCopyStatus'));
});

test('the threshold plane shows its live blocked/kept percentages near the cut', () => {
  assert.ok(js.includes("'屏蔽 ' + SF.formatPercent((observe.dropped / observe.total) * 100)"));
  assert.ok(js.includes("'保留 ' + SF.formatPercent((observe.passed / observe.total) * 100)"));
  assert.ok(js.includes('traceObservationRoundRect(ctx, badgeX, badgeY, badgeWidth, badgeHeight, 12)'));
  assert.ok(js.includes('placedLabels.push({\n        x: badgeX,'));
});

test('the observation data layer does not downsample the CSV points', () => {
  const start = js.indexOf('function collectObservationPoints');
  const end = js.indexOf('function refreshObservationData', start);
  const body = js.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.ok(body.includes('for (const list of Object.values(daily))'));
  assert.ok(body.includes('for (const rawSample of list)'));
  assert.ok(!body.includes('.slice('), 'all valid historical samples should be kept for the chart');
  assert.ok(!body.includes('.splice('));
});

test('newly recorded video samples carry the card title', () => {
  assert.ok(contentJs.includes('function extractCardTitle'));
  assert.ok(contentJs.includes('info.title = extractCardTitle(card)'));
  assert.ok(contentJs.includes('title: info.title'));
  assert.ok(contentJs.includes("'.bili-video-card__info--tit'"));
});
