import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    mealHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
    timePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: spacing.sm + 2, paddingVertical: 4 },
    timeText: { fontSize: fontSize.small, fontWeight: '700', color: colors.primaryDark },
    mealName: { flex: 1, fontSize: fontSize.title, fontWeight: '700', color: colors.text },
    mealTotal: { fontSize: fontSize.body, fontWeight: '600', color: colors.textMuted },
  });
