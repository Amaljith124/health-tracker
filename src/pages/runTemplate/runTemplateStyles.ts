import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    hint: { marginBottom: spacing.md, color: colors.textMuted },
  });
