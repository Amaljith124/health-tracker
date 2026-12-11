import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    chip: { borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, backgroundColor: colors.primarySoft },
    templateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
    templateName: { flex: 1, paddingVertical: spacing.xs, borderRadius: radius.sm },
    templateTitle: { fontSize: fontSize.body, fontWeight: '700', color: colors.text },
    startButton: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: spacing.lg, minHeight: 40, justifyContent: 'center' },
    startText: { fontSize: fontSize.small + 1, fontWeight: '700', color: colors.onPrimary },
    chipText: { fontSize: fontSize.small, fontWeight: '700', color: colors.primaryDark },
  });
