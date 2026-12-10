import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    container: { position: 'absolute', left: spacing.lg, right: spacing.lg, zIndex: 200 },
    toast: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.sm,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOpacity: 0.15,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },
    texts: { flex: 1 },
    title: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
    message: { fontSize: fontSize.small, color: colors.textMuted, marginTop: 2 },
  });
