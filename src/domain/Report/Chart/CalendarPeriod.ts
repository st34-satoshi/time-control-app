import type { TimeSlot } from '@app-types/TimeRecord';

export type CalendarPeriod = 'day' | 'week' | 'month' | 'year';

export function getYearStart(date: Date) {
  return new Date(date.getFullYear(), 0, 1);
}

// 最初の記録が月の途中でも、その月の1日から選択できる。
export function canStartYear(start: Date, first: Date, today: Date) {
  const month = new Date(start.getFullYear(), start.getMonth(), 1);
  return month >= new Date(first.getFullYear(), first.getMonth(), 1) && month <= today;
}

export function getCalendarPeriod(date: Date, period: CalendarPeriod) {
  const year = date.getFullYear();
  const month = date.getMonth();
  if (period === 'day' || period === 'week') {
    // 日・週は選択日を最終日として扱う。
    const days = period === 'week' ? 7 : 1;
    const day = date.getDate();
    const start = new Date(year, month, day - days + 1);
    const end = new Date(year, month, day + 1);
    const previous = new Date(year, month, day - days);
    const next = new Date(year, month, day + days);
    const totalSeconds = (end.getTime() - start.getTime()) / 1000;
    return { start, end, previous, next, totalSeconds, days };
  }
  const months = period === 'year' ? 12 : 1;
  const start = new Date(year, month, 1);
  const end = new Date(year, month + months, 1);
  const previous = new Date(year, month - months, 1);
  const totalSeconds = (end.getTime() - start.getTime()) / 1000;
  // 夏時間で1日が24時間にならない地域でも暦上の日数を表示する。
  const days = (Date.UTC(year, month + months, 1) - Date.UTC(year, month, 1)) / 86400000;
  return { start, end, previous, next: end, totalSeconds, days };
}

export function summarizeCalendarPeriod(slots: TimeSlot[], totalSeconds: number) {
  const categories = new Map<string, { category: TimeSlot['category']; seconds: number }>();
  let recordedSeconds = 0;
  for (const { category, startTime, endTime } of slots) {
    const id = category.id ?? '';
    const seconds = (endTime.getTime() - startTime.getTime()) / 1000;
    const entry = categories.get(id) ?? { category, seconds: 0 };
    entry.seconds += seconds;
    categories.set(id, entry);
    recordedSeconds += seconds;
  }

  const data = Array.from(categories, ([categoryId, { category, seconds }]) => ({
    categoryId,
    categoryName: category.label || 'Unknown',
    icon: category.icon || '📋',
    color: category.color || '#3b82f6',
    totalDurationSeconds: seconds,
    percentage: seconds / totalSeconds * 100,
  })).sort((a, b) => b.totalDurationSeconds - a.totalDurationSeconds);

  const unrecorded = totalSeconds - recordedSeconds;
  if (unrecorded > 0) {
    data.push({
      categoryId: 'unrecorded',
      categoryName: '記録なし',
      icon: '⚪️',
      color: '#e5e7eb',
      totalDurationSeconds: unrecorded,
      percentage: unrecorded / totalSeconds * 100,
    });
  }
  return { data, recordedSeconds };
}
