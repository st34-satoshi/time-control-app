import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  contentContainer: {
    padding: 10,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  breakdown: { paddingHorizontal: 14, marginTop: 16 },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4b5563',
  },
  duration: {
    fontSize: 25,
    fontWeight: '700',
    color: '#111827',
  },
  percentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1d4ed8',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
});
