import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { radius } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    block: { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm },
    round: { borderRadius: radius.pill },
  });
