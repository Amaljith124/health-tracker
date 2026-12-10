import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    field: { marginBottom: spacing.md },
    label: { fontSize: fontSize.small, fontWeight: '600', color: colors.textMuted, marginBottom: spacing.xs + 2 },
    box: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1.5,
      borderColor: 'transparent',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
    },
    boxFocused: { borderColor: colors.primary, backgroundColor: colors.surface },
    input: { flex: 1, paddingVertical: spacing.md - 1, fontSize: fontSize.body, color: colors.text },
    suffix: { fontSize: fontSize.body, color: colors.textMuted, marginLeft: spacing.sm },
  });
