import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    chip: { borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, backgroundColor: colors.primarySoft },
    chipText: { fontSize: fontSize.small, fontWeight: '700', color: colors.primaryDark },
  });
