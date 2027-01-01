import { View, TouchableOpacity, Text } from 'react-native';
import { styles } from './PeriodPicker.styles';

interface PeriodPickerProps {
  title: string;
  range: string;
  onPrevious?: () => void;
  onNext?: () => void;
}

export const PeriodPicker = ({ title, range, onPrevious, onNext }: PeriodPickerProps) => (
  <View style={styles.periodSelectorContainer}>
    <View style={styles.periodSelectorRow}>
      <TouchableOpacity
        accessibilityLabel="前の期間"
        style={[styles.arrowButton, !onPrevious && styles.disabled]}
        disabled={!onPrevious}
        onPress={onPrevious}
      >
        <Text style={styles.arrowText}>◀</Text>
      </TouchableOpacity>
      <View style={styles.periodSelector}>
        <Text style={styles.periodSelectorText}>📅 {title}</Text>
        <Text style={styles.periodRangeText}>{range}</Text>
      </View>
      <TouchableOpacity
        accessibilityLabel="次の期間"
        style={[styles.arrowButton, !onNext && styles.disabled]}
        disabled={!onNext}
        onPress={onNext}
      >
        <Text style={styles.arrowText}>▶</Text>
      </TouchableOpacity>
    </View>
  </View>
);
