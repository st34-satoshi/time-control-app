import type { TimeRecordDataForGet, TimeSlot } from '@root/src/types/TimeRecord';
import type { CategoryManager } from '@domain/Category';
import { PRESET_COLORS } from '@app-types/Category';

// TimeRecordを受け取ってstartDateからendDateまでのTimeSlotを作成する関数
export const FormatTimeRecords = (timeRecords: TimeRecordDataForGet[], categoryManager: CategoryManager, startDate: Date, endDate: Date): TimeSlot[] => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  return formatTimeRange(timeRecords, categoryManager, start, end);
};

// 集計期間は開始時刻を含み、終了時刻を含まない。
export const formatTimeRange = (
  timeRecords: TimeRecordDataForGet[], categoryManager: CategoryManager, start: Date, end: Date
): TimeSlot[] => {
  const categories = new Map(categoryManager.getAllCategories().map(category => [category.id, category]));
  // 時間順にソート
  const sortedRecords = [...timeRecords].sort((a, b) => a.startTime.seconds - b.startTime.seconds);
  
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
