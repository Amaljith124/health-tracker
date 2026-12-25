import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    title: { fontSize: fontSize.heading, fontWeight: '800', color: colors.text, marginBottom: spacing.xs },
  });
