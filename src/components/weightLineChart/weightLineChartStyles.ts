import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    axisText: { fontSize: fontSize.tiny - 1, color: colors.textMuted },
  });
