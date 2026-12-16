import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
    label: { fontSize: fontSize.body, color: colors.text },
  });
