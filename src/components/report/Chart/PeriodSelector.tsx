import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from '@root/src/components/report/Chart/PeriodSelector.styles';

const periods = [
  { value: 'day', label: '1日' },
  { value: 'week', label: '1週間' },
  { value: 'month', label: '1ヶ月' },
  { value: 'year', label: '1年' },
] as const;

export type PeriodType = typeof periods[number]['value'];

interface PeriodSelectorProps {
  selectedPeriod: PeriodType;
  setSelectedPeriod: (period: PeriodType) => void;
}

export const PeriodSelector = ({ selectedPeriod, setSelectedPeriod }: PeriodSelectorProps) => {
  return (
    <View style={styles.periodSelectorContainer}>
      <View style={styles.periodSelectorRow}>
        {periods.map(({ value, label }) => (
          <TouchableOpacity
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedPeriod === value }}
            style={[styles.periodButton, selectedPeriod === value && styles.periodButtonActive]}
            onPress={() => setSelectedPeriod(value)}
          >
            <Text style={[styles.periodButtonText, selectedPeriod === value && styles.periodButtonTextActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};
