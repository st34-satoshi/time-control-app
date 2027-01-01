import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { initializeApp, deleteApp } from 'firebase/app';
import { collection, connectFirestoreEmulator, doc, getFirestore, writeBatch } from 'firebase/firestore';

const host = process.env.FIRESTORE_EMULATOR_HOST;

test('レポートのページング・期間検索・表示範囲', { skip: !host }, async t => {
  assert.match(host, /^127\.0\.0\.1:\d+$/);
  const app = initializeApp({ projectId: 'demo-time-control' });
  t.after(() => deleteApp(app));
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', Number(host.split(':')[1]));
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === '@root/firebase') {
        return { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(
          `import { getFirestore } from "${import.meta.resolve('firebase/firestore')}"; export const db = getFirestore();`
        ) };
      }
      return next(specifier, context);
    }
  });
  t.after(() => hooks.deregister());
  const { timeRecordService: service } = await import('../src/services/firestore/timeRecordService.ts');
  const user = crypto.randomUUID();
  const records = collection(db, 'timeRecords', user, 'records');
  const batch = writeBatch(db);
  const start = new Date(2024, 0, 1);
  const end = new Date(2025, 0, 1);
  const before = new Date(2023, 11, 31, 23);
  const after = new Date(2025, 0, 1, 1);
  const add = (id, startTime, endTime) => batch.set(doc(records, id), { startTime, endTime });
  add('left', before, start);
  add('right', end, after);
  add('span', before, after);
  add('newYear', before, new Date(2024, 0, 1, 1));
  add('december', new Date(2024, 11, 31, 23), after);
  for (let i = 0; i < 60; i++) add(String(i), new Date(2024, 1, 29), new Date(2024, 1, 29, 1));
  await batch.commit();

  const first = await service.getPage(user);
  const second = await service.getPage(user, first.cursor);
  const third = await service.getPage(user, second.cursor);
  assert.deepEqual([first, second, third].map(page => page.records.length), [30, 30, 5]);
  assert.equal(third.cursor, undefined);
  const all = [...first.records, ...second.records, ...third.records];
  assert.equal(new Set(all.map(record => record.id)).size, 65);
  assert.equal(all[0].id, 'right');
  const bounds = await service.getDateRange(user);
  assert.deepEqual(bounds.minDate, new Date(2023, 11, 31));
  assert.deepEqual(bounds.maxDate, new Date(2025, 0, 1, 23, 59, 59, 999));
  const year = await service.getInRange(user, start, end);
  assert.equal(year.length, 63);
  assert.ok(year.every(record => !['left', 'right'].includes(record.id)));
  const day = await service.getInRange(user, start, new Date(2024, 0, 2));
  assert.deepEqual(day.map(record => record.id).sort(), ['newYear', 'span']);
  assert.deepEqual(await service.getInRange(user, after, new Date(2026, 0, 1)), []);
});
