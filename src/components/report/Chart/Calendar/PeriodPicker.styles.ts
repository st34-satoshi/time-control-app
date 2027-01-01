import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  periodSelectorContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  periodSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrowButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  months: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  monthButton: { width: '33.33%', minHeight: 44, justifyContent: 'center' },
  monthLabel: { textAlign: 'center', color: '#374151', fontSize: 14 },
  selected: { color: '#2563eb', fontWeight: '700' },
  disabled: { opacity: 0.35 },
  arrowText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
  },
  periodSelector: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  periodSelectorText: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  periodRangeText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
});
