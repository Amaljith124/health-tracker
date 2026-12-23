import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    box: { backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md, gap: spacing.xs },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.xs },
    title: { fontSize: fontSize.small, fontWeight: '700', color: colors.text },
    line: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
    label: { fontSize: fontSize.small, color: colors.textMuted, width: 112 },
    value: { flex: 1, fontSize: fontSize.body, fontWeight: '700', color: colors.text, ...tabularNumbers },
    date: { fontSize: fontSize.small, color: colors.textMuted },
    none: { fontSize: fontSize.small, color: colors.textMuted },
  });
