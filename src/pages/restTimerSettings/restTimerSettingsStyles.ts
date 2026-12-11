import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
    chip: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.pill, paddingLeft: spacing.md + 2, paddingRight: spacing.sm, minHeight: 40, backgroundColor: colors.surfaceAlt },
    chipDefault: { backgroundColor: colors.primary },
    chipText: { fontSize: fontSize.body, fontWeight: '700', color: colors.text, ...tabularNumbers },
    chipTextDefault: { color: colors.onPrimary },
    chipNote: { fontSize: fontSize.tiny, fontWeight: '600', color: colors.onPrimary },
    addRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md },
  });
