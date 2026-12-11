import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    texts: { flex: 1 },
    title: { fontSize: fontSize.body, fontWeight: '500', color: colors.text },
    detail: { fontSize: fontSize.small, color: colors.textMuted, marginTop: 2 },
    value: { fontSize: fontSize.body, fontWeight: '700', color: colors.text, marginHorizontal: spacing.sm, ...tabularNumbers },
    delete: { padding: 2 },
  });
