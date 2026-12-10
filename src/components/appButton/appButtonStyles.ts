import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    button: { borderRadius: radius.md, paddingVertical: spacing.md + 1, paddingHorizontal: spacing.lg, marginVertical: spacing.xs },
    inner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
    primary: { backgroundColor: colors.primary },
    secondary: { backgroundColor: colors.primarySoft },
    danger: { backgroundColor: colors.errorSoft },
    ghost: { backgroundColor: 'transparent' },
    disabled: { opacity: 0.45 },
    text: { fontSize: fontSize.body, fontWeight: '700', letterSpacing: 0.2 },
  });
