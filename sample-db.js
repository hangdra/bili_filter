// Loaded only in extension contexts. Keep transactions alive with IDB requests,
// never with timers, runtime messages or promises from other storage APIs.
(function (root) {
  'use strict';
  const SF = root.BiliFilter;
  let connection;

  function open() {
    if (connection) return connection;
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open('BiliFilterDB', 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        const rows = db.createObjectStore('samples', { keyPath: 'id', autoIncrement: true });
        rows.createIndex('identity', 'key', { unique: true });
        rows.createIndex('byDay', ['day', 'seenAt', 'id']);
        db.createObjectStore('meta');
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        db.onclose = db.onversionchange = () => {
          connection = null;
          db.close();
        };
        resolve(db);
      };
    }).catch(error => { connection = null; throw error; });
    return connection;
  }

  async function run(mode, work, retry = true) {
    try {
      const db = await open();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(['samples', 'meta'], mode);
        let result, failure;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(failure || tx.error || new Error('历史数据库事务中断'));
        function guard(fn) {
          return event => {
            try { fn(event.target.result); }
            catch (error) { failure = error; tx.abort(); }
          };
        }
        const meta = tx.objectStore('meta');
        meta.get('history').onsuccess = guard(info => {
          result = work(tx.objectStore('samples'), meta, info, guard);
        });
      });
    } catch (error) {
      if (retry && ['InvalidStateError', 'UnknownError', 'AbortError'].includes(error.name)) {
        connection = null;
        return run(mode, work, false);
      }
      throw error;
    }
  }

  // The marker and all legacy records commit together. A stopped worker can
  // repeat this operation, including after a commit but before legacy removal.
  function migrate(legacy, now, retention) {
    return run('readwrite', (rows, meta, existing, guard) => {
      if (existing) return existing;
      const info = { counts: {}, revision: 1, limit: 0 };
      const normalized = SF.normalizeSampleStore(legacy, now, retention);
      for (const [day, samples] of Object.entries(normalized.daily)) {
        info.counts[day] = samples.length;
        for (const sample of samples) {
          const key = SF.videoSampleKey(sample);
          rows.add({ day, seenAt: sample[2], key, sample }).onsuccess = guard(id => {
            rows.get(id).onsuccess = guard(row => {
              if (!row || row.key !== key || row.day !== day ||
                  JSON.stringify(row.sample) !== JSON.stringify(sample)) {
                throw new Error('历史数据迁移校验失败');
              }
            });
          });
        }
      }
      meta.put(info, 'history');
      return info;
    });
  }

  function update({ samples = [], now = Date.now(), seenAt = now, retention, clear, limit }) {
    const first = SF.recentDateKeys(now, retention).pop();
    const today = SF.localDateKey(now);
    return run('readwrite', (rows, meta, info, guard) => {
      if (!info) throw new Error('历史数据库尚未初始化');
      const result = { accepted: 0, duplicates: 0, invalid: 0, removed: 0, info };
      const index = rows.index('byDay');
      const counts = info.counts;
      if (limit !== undefined) info.limit = limit;
      if (clear) {
        rows.clear();
        info.counts = {};
      } else {
        for (const day of Object.keys(counts)) {
          if (day >= first) continue;
          result.removed += counts[day];
          delete counts[day];
        }
        if (result.removed) {
          index.openKeyCursor(IDBKeyRange.upperBound([first], true)).onsuccess = guard(cursor => {
            if (!cursor) return;
            rows.delete(cursor.primaryKey);
            cursor.continue();
          });
        }
      }
      for (const raw of samples) {
        const sample = SF.normalizeVideoSample(raw, seenAt);
        const day = sample && SF.localDateKey(sample[2]);
        if (!day || day < first || day > today) { result.invalid++; continue; }
        const request = rows.add({ day, seenAt: sample[2], key: SF.videoSampleKey(sample), sample });
        request.onerror = event => {
          if (request.error.name !== 'ConstraintError') return;
          event.preventDefault();
          event.stopPropagation();
          result.duplicates++;
        };
        request.onsuccess = () => {
          counts[day] = (counts[day] || 0) + 1;
          result.accepted++;
        };
      }
      // This request runs after all add callbacks, including duplicate errors.
      meta.get('history').onsuccess = guard(() => {
        const total = Object.values(info.counts).reduce((sum, n) => sum + n, 0);
        let excess = info.limit ? total - info.limit : 0;
        function save() {
          if (clear || limit !== undefined || result.accepted || result.removed) {
            info.revision++;
            meta.put(info, 'history');
          }
        }
        if (excess <= 0) return save();
        index.openKeyCursor(IDBKeyRange.lowerBound([first])).onsuccess = guard(cursor => {
          if (!cursor) throw new Error('历史数据计数异常');
          const day = cursor.key[0];
          rows.delete(cursor.primaryKey);
          if (--counts[day] === 0) delete counts[day];
          result.removed++;
          if (--excess > 0) cursor.continue();
          else save();
        });
      });
      return result;
    });
  }

  // A single snapshot, bounded requests. Only the observation view needs titles.
  function read(now, days, mode = 'full') {
    const first = SF.recentDateKeys(now, days).pop();
    const end = [SF.localDateKey(now), Infinity];
    return run('readonly', (rows, meta, info, guard) => {
      if (!info) throw new Error('历史数据库尚未初始化');
      const output = { daily: {}, info };
      if (mode === 'csv') {
        const header = SF.formatHistoryCsv(null, now, now, days);
        Object.assign(output, { parts: ['\ufeff', header.csv], count: 0, exportTime: header.exportTime });
      }
      function page(start) {
        const range = IDBKeyRange.bound(start, end, true);
        rows.index('byDay').getAll(range, 1000).onsuccess = guard(batch => {
          const daily = mode === 'csv' ? {} : output.daily;
          for (const { day, sample } of batch) {
            if (!daily[day]) daily[day] = [];
            daily[day].push(mode === 'scores' ? sample.slice(0, 3) : sample);
          }
          if (mode === 'csv' && batch.length) {
            const part = SF.formatHistoryCsv({ daily }, now, now, days);
            output.parts.push(part.csv.slice(part.csv.indexOf('\r\n')));
            output.count += part.count;
          }
          if (batch.length === 1000) {
            const last = batch[batch.length - 1];
            page([last.day, last.seenAt, last.id]);
          }
        });
      }
      page([first]);
      return output;
    });
  }

  root.SampleDB = { migrate, update, read };
})(globalThis);
