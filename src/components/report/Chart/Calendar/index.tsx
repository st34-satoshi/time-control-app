import { useMemo, useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { TimeRecordDataForGet } from '@app-types/TimeRecord';
import { CategoryManager } from '@domain/Category';
import { formatTimeRange } from '@domain/Report/Chart/TimeRecordFormatter';
import { CalendarPeriod, getCalendarPeriod, summarizeCalendarPeriod } from '@domain/Report/Chart/CalendarPeriod';
import { EmptyData } from '../common/EmptyData';
import { PieChart } from '../common/PieChart';
import { PeriodPicker } from './PeriodPicker';
import { styles } from './index.styles';

interface CalendarDataProps {
  period: CalendarPeriod;
  dateRange: { minDate: Date; maxDate: Date };
  refreshing: boolean;
  handleRefresh: () => void;
  timeRecords: TimeRecordDataForGet[];
  onRefresh: () => void;
  categoryManager: CategoryManager;
}

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export const CalendarData = ({
  period, dateRange, refreshing, handleRefresh, timeRecords, onRefresh, categoryManager,
}: CalendarDataProps) => {
  const [selected, setSelected] = useState(() => new Date());
  const { start, end, previous, totalSeconds, days } = useMemo(
    () => getCalendarPeriod(selected, period), [selected, period]
  );
  const { data, recordedSeconds } = useMemo(() => {
    const slots = formatTimeRange(timeRecords, categoryManager, start, end);
    return summarizeCalendarPeriod(slots, totalSeconds);
  }, [timeRecords, categoryManager, start, end, totalSeconds]);

  const yearly = period === 'year';
  const moveTo = (date: Date) => {
    setSelected(date);
    if (!yearly) onRefresh();
  };
  const now = new Date();
  const year = `${start.getFullYear()}年`;
  const month = `${start.getMonth() + 1}月`;
  const hours = totalSeconds / 3600;

  return (
    <>
      <PeriodPicker
        title={yearly ? year : year + month}
        range={`${yearly ? '1月〜12月' : year + month} (${days}日間)`}
        onPrevious={(start > dateRange.minDate || start > now) ? () => moveTo(previous) : undefined}
        onNext={(end <= dateRange.maxDate || end <= now) ? () => moveTo(end) : undefined}
      />
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#2563eb']}
            tintColor="#2563eb"
          />
        }
      >
        {recordedSeconds === 0 ? <EmptyData /> : (
          <>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>
                {yearly ? `年間の記録時間（全${hours}時間）` : `${month}(${hours}時間)の記録時間合計`}
              </Text>
              <Text style={styles.summaryDuration}>
                {formatDuration(recordedSeconds)} ({(recordedSeconds / totalSeconds * 100).toFixed(1)}%)
              </Text>
            </View>
            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>カテゴリ別作業時間</Text>
              <PieChart data={data} size={250} />
            </View>
          </>
        )}
      </ScrollView>
    </>
  );
};
