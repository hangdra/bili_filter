'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const SF = require('../shared.js');
let skip = false;
try {
  require('fake-indexeddb/auto');
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error;
  skip = 'Install fake-indexeddb to run IndexedDB tests';
}

const now = new Date(2026, 11, 22, 12).getTime();
const day = SF.localDateKey(now);
const old = SF.localDateKey(now - 10 * 86400000);
const bv = 'BV1xx411c7mD';
const sample = ms => [12, 200, now + ms, bv, '视频', '作者', '标题'];

test('CSV keeps distinct sightings in the same second', () => {
  const store = { daily: { [day]: [sample(1), sample(2)] } };
  const { csv } = SF.formatHistoryCsv(store, now, now);
  assert.deepEqual(SF.parseHistoryCsv(csv, now).groups.flatMap(g => g.samples), store.daily[day]);
});

test('history migration, restart, duplicate keys, pagination, pruning and clear', { skip }, async () => {
  require('../sample-db.js');
  const db = globalThis.SampleDB;
  const legacy = { daily: { [old]: [[4, 5]], [day]: [sample(1), sample(1)] } };
  // Interrupt after inserting a row, before the read-back verification.
  const originalGet = IDBObjectStore.prototype.get;
  IDBObjectStore.prototype.get = function (key) {
    if (this.name === 'samples') throw new Error('interrupted');
    return originalGet.call(this, key);
  };
  try {
    await assert.rejects(db.migrate(legacy, now, 360), /interrupted/);
    await assert.rejects(db.read(now, 360), /尚未初始化/);
  } finally {
    IDBObjectStore.prototype.get = originalGet;
  }
  await db.migrate(legacy, now, 360);
  const write = samples => db.update({ samples, now, retention: 360 });
  const batch = await write([sample(1), sample(2), [...sample(2).slice(0, 6), '新标题']]);
  assert.equal(batch.accepted, 1);
  assert.equal(batch.duplicates, 2);
  delete require.cache[require.resolve('../sample-db.js')];
  require('../sample-db.js');
  const restarted = globalThis.SampleDB;
  await restarted.migrate(legacy, now + 1000, 360);
  const store = await restarted.read(now, 360);
  assert.deepEqual(store.info.counts, { [old]: 1, [day]: 2 });
  assert.equal(store.daily[old][0][2], now);
  assert.deepEqual(store.daily[day], [sample(1), sample(2)]);
  const pruned = await db.update({ now, retention: 7 });
  assert.equal(pruned.removed, 1);
  await write(Array.from({ length: 1000 }, (_, i) => sample(i + 3)));
  const csv = await db.read(now, 360, 'csv');
  assert.equal(csv.count, 1002);
  const imported = SF.parseHistoryCsv(csv.parts.join(''), now).groups.flatMap(g => g.samples);
  assert.equal((await write(imported)).duplicates, 1002);
  await db.update({ now, retention: 360, limit: 2 });
  assert.deepEqual((await db.read(now, 360)).daily[day], [sample(1001), sample(1002)]);
  await db.update({ now, retention: 360, clear: true });
  await restarted.migrate(legacy, now, 360);
  assert.deepEqual((await db.read(now, 360)).daily, {});
});

test('streamed CSV preserves UTF-8, quoted fields and headers across chunks', async () => {
  const row = sample(123);
  row[6] = '新标题, "内容"';
  const store = { daily: { [day]: [row] } };
  const { csv } = SF.formatHistoryCsv(store, now, now);
  const parts = [];
  for await (const part of SF.historyCsvBatches(new Blob(['\ufeff', csv]), now, 1)) parts.push(part);
  assert.deepEqual(parts, [SF.parseHistoryCsv(csv, now)]);
  const [header, line] = csv.split('\r\n');
  const large = new Blob([header, ('\r\n' + line).repeat(1001)]);
  const sizes = [];
  for await (const part of SF.historyCsvBatches(large, now)) sizes.push(part.total);
  assert.deepEqual(sizes, [1000, 1]);
});
