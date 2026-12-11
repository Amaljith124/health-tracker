import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
    monthTitle: { fontSize: fontSize.title + 1, fontWeight: '800', color: colors.text },
    arrow: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
    arrowDisabled: { opacity: 0.35 },
    week: { flexDirection: 'row' },
    weekDay: { flex: 1, textAlign: 'center', fontSize: fontSize.tiny, fontWeight: '700', color: colors.textMuted, marginBottom: spacing.sm },
    cell: { flex: 1, alignItems: 'center', paddingVertical: 3, minHeight: 58 },
    dayCircle: { width: 32, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
    today: { borderWidth: 1.5, borderColor: colors.primary },
    selected: { backgroundColor: colors.primary, borderColor: colors.primary },
    dayNumber: { fontSize: fontSize.body, fontWeight: '600', color: colors.text },
    selectedText: { color: colors.onPrimary },
    future: { color: colors.border },
    cellKcal: { fontSize: 9, color: colors.textMuted, marginTop: 1, ...tabularNumbers },
    dots: { flexDirection: 'row', gap: 2, height: 5, marginTop: 1 },
    dot: { width: 5, height: 5, borderRadius: 3 },
    legend: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.sm },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    dayTitle: { fontSize: fontSize.title + 1, fontWeight: '800', color: colors.text, marginVertical: spacing.sm },
    tiles: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  });
