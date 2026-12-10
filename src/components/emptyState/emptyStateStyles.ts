import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    wrap: { paddingVertical: spacing.sm, alignItems: 'flex-start', gap: spacing.sm },
    text: { fontSize: fontSize.body, color: colors.textMuted },
    centered: { textAlign: 'center', alignSelf: 'center' },
  });
