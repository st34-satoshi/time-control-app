import { useState } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { styles } from './PeriodPicker.styles';

interface PeriodPickerProps {
  title: string;
  range: string;
  onPickDate?: () => void;
  yearPicker?: {
    start: Date;
    canSelect: (date: Date) => boolean;
    onSelect: (date: Date) => void;
  };
  onPrevious?: () => void;
  onNext?: () => void;
}

export const PeriodPicker = ({ title, range, onPickDate, yearPicker, onPrevious, onNext }: PeriodPickerProps) => {
  const [year, setYear] = useState<number | null>(null);
  const interactive = !!yearPicker || !!onPickDate;
  const open = !!yearPicker && year !== null;
  // 年を移動するだけでは取得せず、月を選んだ時点で表示期間を確定する。
  let previous = onPrevious;
  let next = onNext;
  if (open) {
    previous = yearPicker.canSelect(new Date(year - 1, 11, 1)) ? () => setYear(year - 1) : undefined;
    next = yearPicker.canSelect(new Date(year + 1, 0, 1)) ? () => setYear(year + 1) : undefined;
  }

  return (
    <View style={styles.periodSelectorContainer}>
      <View style={styles.periodSelectorRow}>
        <TouchableOpacity
          accessibilityLabel={open ? '開始年を1年前に変更' : '前の期間'}
          style={[styles.arrowButton, !previous && styles.disabled]}
          disabled={!previous}
          onPress={previous}
        >
          <Text style={styles.arrowText}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity
          disabled={!interactive}
          accessibilityRole={interactive ? 'button' : undefined}
          accessibilityHint={yearPicker && !open ? '開始年月を変更' : undefined}
          accessibilityState={yearPicker ? { expanded: open } : undefined}
          style={styles.periodSelector}
          onPress={yearPicker ? () => setYear(open ? null : yearPicker.start.getFullYear()) : onPickDate}
        >
          <Text style={styles.periodSelectorText}>
            {open ? `開始年　${year}年` : title}
            {interactive && <Text style={styles.indicator}>{open ? ' ▴' : ' ▾'}</Text>}
          </Text>
          <Text style={styles.periodRangeText}>{open ? '閉じる' : range}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel={open ? '開始年を1年後に変更' : '次の期間'}
          style={[styles.arrowButton, !next && styles.disabled]}
          disabled={!next}
          onPress={next}
        >
          <Text style={styles.arrowText}>›</Text>
        </TouchableOpacity>
      </View>
      {open && (
        <View style={styles.months}>
          {Array.from({ length: 12 }, (_, month) => {
            const date = new Date(year, month, 1);
            const disabled = !yearPicker.canSelect(date);
            const selected = date.getTime() === yearPicker.start.getTime();
            return (
              <TouchableOpacity
                key={month}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled }}
                disabled={disabled}
                style={[styles.monthButton, disabled && styles.disabled]}
                onPress={() => {
                  setYear(null);
                  if (!selected) yearPicker.onSelect(date);
                }}
              >
                <Text style={[styles.monthLabel, selected && styles.selected]}>{month + 1}月</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};
