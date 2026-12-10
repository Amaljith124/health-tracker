import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    overlay: { ...StyleSheet.absoluteFill, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', zIndex: 100 },
    box: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl },
  });
