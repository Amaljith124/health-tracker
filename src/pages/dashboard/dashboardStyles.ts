import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    tiles: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.md },
    foodRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    foodName: { fontSize: fontSize.body, fontWeight: '500', color: colors.text, flex: 1 },
  });
