import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    label: { fontSize: fontSize.small, fontWeight: '600', color: colors.textMuted, marginBottom: spacing.sm },
    timeButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.lg },
    timeText: { flex: 1, fontSize: fontSize.heading + 4, fontWeight: '800', color: colors.text },
  });
