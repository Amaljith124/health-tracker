import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    axisText: { fontSize: fontSize.tiny - 1, color: colors.textMuted },
    tooltip: { backgroundColor: colors.text, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, marginBottom: spacing.xs },
    tooltipText: { color: colors.background, fontSize: fontSize.small },
  });
