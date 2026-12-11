import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    scroll: { flexGrow: 0, marginBottom: spacing.md },
    row: { gap: spacing.sm, paddingRight: spacing.lg },
    chip: { borderRadius: radius.pill, paddingHorizontal: spacing.md + 2, minHeight: 36, justifyContent: 'center', backgroundColor: colors.surfaceAlt },
    selected: { backgroundColor: colors.primary },
    text: { fontSize: fontSize.small + 1, fontWeight: '600', color: colors.text, textTransform: 'capitalize' },
    selectedText: { color: colors.onPrimary },
  });
