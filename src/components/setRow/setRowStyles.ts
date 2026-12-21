import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    dropRow: { paddingLeft: spacing.lg },
    number: { width: 28, alignItems: 'center', fontSize: fontSize.body, fontWeight: '800', color: colors.textMuted, textAlign: 'center' },
    field: { flex: 1 },
    remove: { width: 28, alignItems: 'center' },
  });
