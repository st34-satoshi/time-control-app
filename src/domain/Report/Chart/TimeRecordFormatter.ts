import type { TimeRecordDataForGet, TimeSlot } from '@root/src/types/TimeRecord';
import type { CategoryManager } from '@domain/Category';
import { PRESET_COLORS } from '@app-types/Category';

// 集計期間は開始時刻を含み、終了時刻を含まない。
export const formatTimeRange = (
  timeRecords: TimeRecordDataForGet[], categoryManager: CategoryManager, start: Date, end: Date
): TimeSlot[] => {
  const categories = new Map(categoryManager.getAllCategories().map(category => [category.id, category]));
  // 同じ秒に始まる記録は、従来の取得順（登録日時の降順）で重複を解消する。
  const sortedRecords = [...timeRecords].sort((a, b) =>
    a.startTime.seconds - b.startTime.seconds ||
    (b.timestamp?.seconds ?? 0) - (a.timestamp?.seconds ?? 0) ||
    (b.timestamp?.nanoseconds ?? 0) - (a.timestamp?.nanoseconds ?? 0) ||
    (a.id === b.id ? 0 : a.id < b.id ? 1 : -1)
  );
  
  const formattedRecords: TimeSlot[] = [];
  let lastTime = start;
  for (let i = 0; i < sortedRecords.length; i++) {
    const record = sortedRecords[i];
    const startTime = new Date(Math.max(record.startTime.seconds * 1000, lastTime.getTime()));
    if (startTime >= end) break;
    const endTime = new Date(Math.min(record.endTime.seconds * 1000, end.getTime()));
    if (endTime <= startTime) continue;

    const category = categories.get(record.categoryId) || { id: '', value: 'Unknown', label: 'Unknown', icon: '📋', color: '#3b82f6' };
    formattedRecords.push({
      category,
      categoryColor: category.color || PRESET_COLORS[i % PRESET_COLORS.length],
      startTime,
      endTime,
      task: record.task,
      durationMinutes: (endTime.getTime() - startTime.getTime()) / 1000 / 60
    });
    lastTime = endTime;
  }
  return formattedRecords;
};
