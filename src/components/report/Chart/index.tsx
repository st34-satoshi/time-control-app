import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { styles } from './index.styles';
import { CategoryManager } from '@domain/Category';
import { formatTimeRange } from '@domain/Report/Chart/TimeRecordFormatter';
import { getCalendarPeriod, getYearStart } from '@domain/Report/Chart/CalendarPeriod';
import { timeRecordService } from '@services/firestore/timeRecordService';
import { useFocusedLoad } from '../useFocusedLoad';
import { PeriodType, PeriodSelector } from './PeriodSelector';
import { DailyData } from './Daily';
import { WeeklyData } from './Weekly';
import { CalendarData } from './Calendar';

export interface ChartDataProps {
  dateRange: { minDate: Date; maxDate: Date };
  selected: Date;
  setSelected: (date: Date) => void;
  slots: ReturnType<typeof formatTimeRange>;
  refreshing: boolean;
  handleRefresh: () => void;
}

export const Chart = ({ userId }: { userId: string }) => {
  const [period, setPeriod] = useState<PeriodType>('day');
  const [selected, setSelected] = useState(() => new Date());
  const { start, end } = useMemo(() => {
    if (period === 'month' || period === 'year') return getCalendarPeriod(selected, period);
    const start = new Date(selected);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    if (period === 'week') start.setDate(start.getDate() - 6);
    return { start, end };
  }, [period, selected]);

  const metadata = useFocusedLoad(useCallback(() => Promise.all([
    CategoryManager.create(userId),
    timeRecordService.getDateRange(userId),
  ]), [userId]));
  const records = useFocusedLoad(useCallback(
    () => timeRecordService.getInRange(userId, start, end), [userId, start, end]
  ));

  const slots = useMemo(() => metadata.data && records.data
    ? formatTimeRange(records.data, metadata.data[0], start, end)
    : undefined, [metadata.data, records.data, start, end]);

  const handleRefresh = () => {
    metadata.refresh();
    records.refresh();
  };

  const renderData = () => {
    if (metadata.failed || records.failed) {
      return <Text accessibilityRole="button" onPress={handleRefresh}>取得に失敗しました。タップして再試行</Text>;
    }
    if (!metadata.data || !slots) return <ActivityIndicator />;
    const [, dateRange] = metadata.data;
    const props = {
      dateRange, selected, setSelected, slots,
      refreshing: metadata.refreshing || records.refreshing, handleRefresh,
    };
    if (period === 'day') return <DailyData {...props} />;
    if (period === 'week') return <WeeklyData {...props} />;
    return <CalendarData {...props} period={period} />;
  };

  return (
    <View style={styles.container}>
      <PeriodSelector selectedPeriod={period} setSelectedPeriod={next => {
        if (next !== period) {
          const today = new Date();
          setSelected(next === 'year' ? getYearStart(today) : today);
          setPeriod(next);
        }
      }} />
      {renderData()}
    </View>
  );
};
