import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  clockContainer: { paddingHorizontal: 14 },
  pieChartContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  timeList: {
    maxHeight: 200,
  },
  timeListTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  timeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    marginBottom: 8,
  },
  timeItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timeColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  timeInfo: {
    flex: 1,
  },
  timeHour: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  timeCategory: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  timeTask: {
    fontSize: 11,
    color: '#9ca3af',
  },
  timeDuration: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
});
