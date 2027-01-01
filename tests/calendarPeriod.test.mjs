import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { canStartYear, getCalendarPeriod, getYearStart, summarizeCalendarPeriod } from '../src/domain/Report/Chart/CalendarPeriod.ts';

test('日別と週別は選択日の翌日を終端とし、年をまたいで移動できる', () => {
  const selected = new Date(2027, 0, 1, 16, 30);
  const day = getCalendarPeriod(selected, 'day');
  assert.deepEqual(day.start, new Date(2027, 0, 1));
  assert.deepEqual(day.end, new Date(2027, 0, 2));
  assert.deepEqual(day.previous, new Date(2026, 11, 31));
  assert.deepEqual(day.next, day.end);
  assert.equal(day.days, 1);
  const week = getCalendarPeriod(selected, 'week');
  assert.deepEqual(week.start, new Date(2026, 11, 26));
  assert.deepEqual(week.end, day.end);
  assert.deepEqual(week.previous, new Date(2026, 11, 25));
  assert.deepEqual(week.next, new Date(2027, 0, 8));
  assert.equal(week.days, 7);
  assert.equal(week.totalSeconds, 168 * 3600);
});

test('年は元日から翌年元日までで、うるう年の2月29日を含む', () => {
  const period = getCalendarPeriod(getYearStart(new Date(2024, 1, 29)), 'year');
  assert.deepEqual(period.start, new Date(2024, 0, 1));
  assert.deepEqual(period.previous, new Date(2023, 0, 1));
  assert.deepEqual(period.end, new Date(2025, 0, 1));
  assert.equal(period.days, 366);
  assert.equal(period.totalSeconds, 8784 * 3600);
  const next = getCalendarPeriod(period.end, 'year');
  assert.equal(next.days, 365);
  assert.equal(next.totalSeconds, 8760 * 3600);
});

test('4月始まりは翌年3月末までを含み、前年・翌年も4月から始まる', () => {
  const start = new Date(2023, 3, 1);
  const period = getCalendarPeriod(start, 'year');
  assert.deepEqual(period.start, new Date(2023, 3, 1));
  assert.deepEqual(period.end, new Date(2024, 3, 1));
  assert.equal(period.days, 366);
  assert.deepEqual(period.previous, new Date(2022, 3, 1));
  assert.equal(getCalendarPeriod(period.end, 'year').days, 365);
  assert.deepEqual(getCalendarPeriod(period.end, 'year').previous, start);
});

test('指定した年月から12か月後の月初で区切る', () => {
  for (let month = 0; month < 12; month++) {
    const { start, end } = getCalendarPeriod(new Date(2026, month, 15), 'year');
    assert.deepEqual(start, new Date(2026, month, 1));
    assert.deepEqual(end, new Date(2027, month, 1));
  }
});

test('最初の記録月から今月まで、途中の空白月も選べる', () => {
  const first = new Date(2025, 9, 31);
  const today = new Date(2027, 0, 1);
  const allowed = (year, month) => canStartYear(new Date(year, month - 1, 1), first, today);
  assert.equal(allowed(2025, 9), false);
  assert.equal(allowed(2025, 10), true);
  assert.equal(allowed(2026, 4), true);
  assert.equal(allowed(2027, 1), true);
  assert.equal(allowed(2027, 2), false);
  assert.equal(canStartYear(new Date(2025, 9, 1), first, first), true);
});

test('月末から前月に移動しても短い月を飛ばさない', () => {
  const march = getCalendarPeriod(new Date(2024, 2, 31), 'month');
  const february = getCalendarPeriod(march.previous, 'month');
  assert.equal(february.days, 29);
  assert.deepEqual(february.end, march.start);
  assert.deepEqual(getCalendarPeriod(new Date(2024, 11, 31), 'month').end, new Date(2025, 0, 1));
});

function slot(id, start, end) {
  return { category: { id, label: id }, startTime: new Date(start * 1000), endTime: new Date(end * 1000) };
}

test('カテゴリごとに合算して降順に並べ、記録なしを含む年全体を分母にする', () => {
  const total = 8760 * 3600;
  const { data, recordedSeconds } = summarizeCalendarPeriod([
    slot('A', 0, 60), slot('B', 60, 180), slot('A', total - 120, total),
  ], total);
  assert.equal(recordedSeconds, 300);
  assert.deepEqual(data.map(d => [d.categoryId, d.totalDurationSeconds]), [
    ['A', 180], ['B', 120], ['unrecorded', total - 300],
  ]);
  assert.equal(data[0].percentage, 180 / total * 100);
});

test('記録がない年と、1カテゴリが100%の年を区別する', () => {
  const total = 8760 * 3600;
  assert.equal(summarizeCalendarPeriod([], total).recordedSeconds, 0);
  const { data } = summarizeCalendarPeriod([slot('A', 0, total)], total);
  assert.equal(data.length, 1);
  assert.equal(data[0].percentage, 100);
});

test('年をまたぐ記録は対象年の分だけを加算し、重複と境界上の0秒を除く', async () => {
  // Node では Metro のパス別名が使えないため、テスト中だけ解決する。
  const hooks = registerHooks({
    resolve(name, context, next) {
      const category = new URL('../src/types/Category.ts', import.meta.url);
      return next(name === '@app-types/Category' ? category.href : name, context);
    },
  });
  try {
    const { formatTimeRange } = await import('../src/domain/Report/Chart/TimeRecordFormatter.ts');
    const { start, end } = getCalendarPeriod(new Date(2024, 0, 1), 'year');
    const jan = start.getTime() / 1000;
    const nextJan = end.getTime() / 1000;
    const record = (from, to) => ({ startTime: { seconds: from }, endTime: { seconds: to } });
    const slots = formatTimeRange([
      record(nextJan - 60, nextJan + 60),
      record(jan - 60, jan),
      record(jan - 60, jan + 60),
      record(jan + 30, jan + 180),
      record(nextJan, nextJan + 60),
    ], { getAllCategories: () => [] }, start, end);
    assert.deepEqual(slots.map(s => s.durationMinutes), [1, 2, 1]);

    const simultaneous = formatTimeRange([
      { ...record(jan, jan + 60), task: '古い登録', timestamp: { seconds: 1 } },
      { ...record(jan, jan + 120), task: '新しい登録', timestamp: { seconds: 2 } },
    ], { getAllCategories: () => [] }, start, end);
    assert.deepEqual(simultaneous.map(s => s.task), ['新しい登録']);
  } finally {
    hooks.deregister();
  }
});
