import type { ChartDataProps } from '..';
import { useMemo } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { CalendarPeriod, getCalendarPeriod, canStartYear, summarizeCalendarPeriod } from '@domain/Report/Chart/CalendarPeriod';
import { EmptyData } from '../common/EmptyData';
import { PieChart } from '../common/PieChart';
import { PeriodPicker } from './PeriodPicker';
import { styles } from './index.styles';

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export const CalendarData = ({
  period, dateRange, refreshing, handleRefresh, slots, selected, setSelected,
}: ChartDataProps & { period: CalendarPeriod }) => {
  const { start, end, previous, totalSeconds, days } = useMemo(
    () => getCalendarPeriod(selected, period), [selected, period]
  );
  const { data, recordedSeconds } = useMemo(() => {
    return summarizeCalendarPeriod(slots, totalSeconds);
  }, [slots, totalSeconds]);

  const yearly = period === 'year';
  const now = new Date();
  const year = `${start.getFullYear()}年`;
  const month = `${start.getMonth() + 1}月`;
  const hours = totalSeconds / 3600;
  const lastMonth = new Date(end.getFullYear(), end.getMonth() - 1, 1);
  const range = `${year}${month}〜${lastMonth.getFullYear()}年${lastMonth.getMonth() + 1}月`;
  const canSelect = (date: Date) => canStartYear(date, dateRange.minDate, now);
  const canGoBack = yearly ? canSelect(previous) : start > dateRange.minDate || start > now;
  const canGoForward = yearly ? canSelect(end) : end <= dateRange.maxDate || end <= now;

  return (
    <>
      <PeriodPicker
        title={yearly ? range : year + month}
        range={yearly ? `開始年月を変更 ▾ (${days}日間)` : `${year}${month} (${days}日間)`}
        yearPicker={yearly ? { start, canSelect, onSelect: setSelected } : undefined}
        onPrevious={canGoBack ? () => setSelected(previous) : undefined}
        onNext={canGoForward ? () => setSelected(end) : undefined}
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
