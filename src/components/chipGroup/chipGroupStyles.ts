import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
    chip: { borderRadius: radius.pill, paddingHorizontal: spacing.md + 2, paddingVertical: spacing.sm, backgroundColor: colors.surfaceAlt },
    selected: { backgroundColor: colors.primary },
    text: { fontSize: fontSize.small + 1, fontWeight: '600', color: colors.text },
    selectedText: { color: colors.onPrimary },
  });
