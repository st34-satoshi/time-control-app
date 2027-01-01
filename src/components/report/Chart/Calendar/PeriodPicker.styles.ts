import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  periodSelectorContainer: {
    paddingHorizontal: 4,
    paddingTop: 10,
  },
  periodSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrowButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  months: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  monthButton: { width: '33.33%', minHeight: 44, justifyContent: 'center' },
  monthLabel: { textAlign: 'center', color: '#374151', fontSize: 14 },
  selected: { color: '#2563eb', fontWeight: '700' },
  disabled: { opacity: 0.35 },
  arrowText: { fontSize: 30, lineHeight: 34, color: '#2563eb' },
  indicator: { color: '#2563eb', fontSize: 14 },
  periodSelector: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  periodSelectorText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  periodRangeText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 3,
  },
});
