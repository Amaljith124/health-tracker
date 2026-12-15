import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    tile: { flex: 1, alignItems: 'center', backgroundColor: colors.surfaceAlt, borderRadius: radius.md, paddingVertical: spacing.md },
    proteinTile: { backgroundColor: colors.proteinSoft },
    value: { fontSize: fontSize.body, fontWeight: '800', color: colors.text, ...tabularNumbers },
    proteinValue: { color: colors.protein },
    label: { fontSize: fontSize.small, fontWeight: '600', color: colors.textMuted, marginTop: spacing.xs },
    proteinLabel: { color: colors.protein },
  });
