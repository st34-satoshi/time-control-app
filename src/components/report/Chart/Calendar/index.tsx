import type { ChartDataProps } from '..';
import { useMemo, useState } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { CalendarPeriod, getCalendarPeriod, canStartYear, summarizeCalendarPeriod } from '@domain/Report/Chart/CalendarPeriod';
import { EmptyData } from '../common/EmptyData';
import { PieChart } from '../common/PieChart';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { ClockChart } from '../common/ClockChart';
import { CategoryBar } from '../common/CategoryBar';
import { PeriodPicker } from './PeriodPicker';
import { styles } from './index.styles';

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function formatDate(date: Date) {
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

export const CalendarData = ({
  period, calendar, dateRange, refreshing, handleRefresh, slots, selected, setSelected,
}: ChartDataProps & { period: CalendarPeriod; calendar: ReturnType<typeof getCalendarPeriod> }) => {
  const [showPicker, setShowPicker] = useState(false);
  const { start, end, previous, next, totalSeconds, days } = calendar;
  const { data, recordedSeconds } = useMemo(() => {
    return summarizeCalendarPeriod(slots, totalSeconds);
  }, [slots, totalSeconds]);

  const yearly = period === 'year';
  const now = new Date();
  const year = `${start.getFullYear()}年`;
  const month = `${start.getMonth() + 1}月`;
  const hours = totalSeconds / 3600;
  const lastMonth = new Date(end.getFullYear(), end.getMonth() - 1, 1);
  const titles = {
    day: `${year}${month}${start.getDate()}日`,
    week: `${formatDate(start)}〜${formatDate(selected)}`,
    month: year + month,
    year: `${year}${month}〜${lastMonth.getFullYear()}年${lastMonth.getMonth() + 1}月`,
  };
  const datePicker = period === 'day' || period === 'week';
  const canSelect = (date: Date) => canStartYear(date, dateRange.minDate, now);
  // 初期表示の今日まで戻れるよう、最終記録が過去でも今日を含める。
  const maxDate = dateRange.maxDate > now ? dateRange.maxDate : now;
  let canGoBack = previous >= dateRange.minDate;
  let canGoForward = next <= maxDate;
  if (yearly) {
    canGoBack = canSelect(previous);
    canGoForward = canSelect(next);
  } else if (period === 'month') {
    canGoBack = start > dateRange.minDate || start > now;
  }

  return (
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
      <View style={styles.card}>
        <PeriodPicker
          title={titles[period]}
          onPickDate={datePicker ? () => setShowPicker(true) : undefined}
          range={`${days}日間  ·  全${hours}時間`}
          yearPicker={yearly ? { start, canSelect, onSelect: setSelected } : undefined}
          onPrevious={canGoBack ? () => setSelected(previous) : undefined}
          onNext={canGoForward ? () => setSelected(next) : undefined}
        />
        {datePicker && (
          <DateTimePickerModal
            isVisible={showPicker}
            mode="date"
            date={selected}
            minimumDate={dateRange.minDate}
            maximumDate={maxDate}
            locale="ja"
            confirmTextIOS="決定"
            cancelTextIOS="キャンセル"
            onCancel={() => setShowPicker(false)}
            onConfirm={date => {
              setShowPicker(false);
              setSelected(date);
            }}
          />
        )}
        {recordedSeconds === 0 ? <EmptyData /> : (
          <>
            <View style={styles.summary}>
              <Text style={styles.label}>記録合計</Text>
              <Text style={styles.duration}>{formatDuration(recordedSeconds)}</Text>
              <Text style={styles.percentage}>
                {(recordedSeconds / totalSeconds * 100).toFixed(1)}%
              </Text>
            </View>
            {period === 'day' ? (
              <>
                <ClockChart
                  formattedTimeRecords={slots}
                  unrecordedSeconds={totalSeconds - recordedSeconds}
                />
                <View style={styles.breakdown}>
                  <CategoryBar
                    totalDayTime={totalSeconds}
                    categoryData={data.filter(item => item.categoryId !== 'unrecorded')}
                  />
                </View>
              </>
            ) : <PieChart data={data} size={216} />}
          </>
        )}
      </View>
    </ScrollView>
  );
};
