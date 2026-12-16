import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
    top: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md },
    main: { flex: 1 },
    label: { fontSize: fontSize.small, fontWeight: '700', color: colors.protein },
    value: { fontSize: fontSize.big, fontWeight: '800', color: colors.text, ...tabularNumbers },
    unit: { fontSize: fontSize.body, fontWeight: '700', color: colors.textMuted },
    side: { alignItems: 'flex-end' },
    sideValue: { fontSize: fontSize.body, fontWeight: '700', color: colors.text, ...tabularNumbers },
    sideLabel: { fontSize: fontSize.small, color: colors.textMuted },
    sideGap: { marginTop: spacing.xs },
    track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.proteinSoft, overflow: 'hidden', marginTop: spacing.md },
    fill: { height: 8, borderRadius: radius.pill, backgroundColor: colors.protein },
    caption: { fontSize: fontSize.small, fontWeight: '600', color: colors.textMuted, marginTop: spacing.sm, ...tabularNumbers },
    link: { color: colors.primary },
    note: { fontSize: fontSize.small, color: colors.textMuted, marginTop: spacing.xs },
  });
