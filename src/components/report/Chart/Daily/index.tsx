import type { ChartDataProps } from '..';
import { View, Text } from 'react-native';
import { styles } from '@root/src/components/report/Chart/Daily/index.styles';
import { ScrollView, RefreshControl } from 'react-native';
import { ClockChart } from '@root/src/components/report/Chart/common/ClockChart';
import { CategoryBar } from '@root/src/components/report/Chart/common/CategoryBar';
import { DatePicker } from '@root/src/components/report/Chart/Daily/DatePicker';
import { useState, useEffect } from 'react';
import { PRESET_COLORS } from '@app-types/Category';
import { EmptyData } from '@components/report/Chart/common/EmptyData';

export type CategoryData = {
  categoryId: string;
  categoryName: string;
  totalDurationSeconds: number;
  icon: string;
  color: string;
};

export const DailyData = ({
  dateRange, refreshing, handleRefresh, slots: formattedTimeRecords,
  selected: selectedDate, setSelected: setSelectedDate,
}: ChartDataProps) => {
  const [categoryData, setCategoryData] = useState<CategoryData[]>([]); // formattedTimeRecordsからカテゴリ別のデータを作成
  const [showDatePicker, setShowDatePicker] = useState(false);

  // カテゴリ別の集計データを計算
  useEffect(() => {
    if (formattedTimeRecords.length > 0) {
      const categoryMap = new Map<string, { totalDurationSeconds: number; categoryName: string; icon: string; color: string }>();
      
      formattedTimeRecords.forEach(record => {
        const category = record.category;
        const categoryName = category?.label || 'Unknown';
        const icon = category?.icon || '📋';
        const color = category?.color || '#3b82f6'; // デフォルトカラー
        
        if (categoryMap.has(record.category.id!)) {
          const existing = categoryMap.get(record.category.id!)!;
          existing.totalDurationSeconds += record.durationMinutes * 60;
        } else {
          categoryMap.set(record.category.id!, {
            totalDurationSeconds: record.durationMinutes * 60,
            categoryName,
            icon,
            color
          });
        }
      });

      // フォールバック用の色配列（カテゴリに色が設定されていない場合）
      const fallbackColors = PRESET_COLORS;
      
      const data: CategoryData[] = Array.from(categoryMap.entries()).map(([categoryId, data], index) => ({
        categoryId,
        categoryName: data.categoryName,
        totalDurationSeconds: data.totalDurationSeconds,
        icon: data.icon,
        color: data.color || fallbackColors[index % fallbackColors.length]
      }));

      // 時間の長い順にソート
      data.sort((a, b) => b.totalDurationSeconds - a.totalDurationSeconds);
      setCategoryData(data);
    } else {
      setCategoryData([]);
    }
  }, [formattedTimeRecords]);

  const onDateChange = (selectedDate: Date) => {
    // 日付が有効な範囲内かチェック
    const { minDate, maxDate } = dateRange;
    if (selectedDate >= minDate && selectedDate <= maxDate) {
      setSelectedDate(selectedDate);
    }
  };

  // 前日に移動
  const goToPreviousDay = () => {
    const previousDay = new Date(selectedDate);
    previousDay.setDate(previousDay.getDate() - 1);
    
    const { minDate, maxDate } = dateRange;
    if (previousDay >= minDate && previousDay <= maxDate) {
      setSelectedDate(previousDay);
    }
  };

  // 後日に移動
  const goToNextDay = () => {
    const nextDay = new Date(selectedDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    const { minDate, maxDate } = dateRange;
    if (nextDay >= minDate && nextDay <= maxDate) {
      setSelectedDate(nextDay);
    }
  };

  const getTotalDurationMinutes = () => {
    return formattedTimeRecords.reduce((total, record) => total + record.durationMinutes, 0);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const formatDateForDisplay = (date: Date) => {
    if (isToday(date)) {
      return '今日の記録時間合計';
    }
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日の記録時間合計`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  if (formattedTimeRecords.length === 0) {
    return (
      <View>
        <DatePicker
          goToPreviousDay={goToPreviousDay}
          goToNextDay={goToNextDay}
          setShowDatePicker={setShowDatePicker}
          selectedDate={selectedDate}
          showDatePicker={showDatePicker}
          onDateChange={onDateChange}
          dateRange={dateRange}
        />
        <EmptyData />
      </View>
    );
  }

  return (
    <View>
      <DatePicker
        goToPreviousDay={goToPreviousDay}
        goToNextDay={goToNextDay}
        setShowDatePicker={setShowDatePicker}
        selectedDate={selectedDate}
        showDatePicker={showDatePicker}
        onDateChange={onDateChange}
        dateRange={dateRange}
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
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{formatDateForDisplay(selectedDate)}</Text>
          <Text style={styles.summaryDuration}>{formatDuration(getTotalDurationMinutes() * 60)}</Text>
        </View>

        <ClockChart 
          formattedTimeRecords={formattedTimeRecords}
        />

        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>カテゴリ別作業時間</Text>
          <CategoryBar 
            categoryData={categoryData} 
          />
        </View>
      </ScrollView>
    </View>
  );
};