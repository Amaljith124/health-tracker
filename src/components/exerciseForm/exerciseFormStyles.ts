import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    selectedHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
    selectedName: { fontSize: fontSize.heading, fontWeight: '800', color: colors.text, marginBottom: spacing.xs },
    result: { backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: spacing.lg, alignItems: 'center' },
    resultLabel: { fontSize: fontSize.small, fontWeight: '600', color: colors.primaryDark },
    resultValue: { fontSize: fontSize.big, fontWeight: '800', color: colors.primaryDark, marginVertical: spacing.xs, ...tabularNumbers },
    fieldHint: { marginTop: spacing.xs, marginBottom: spacing.md },
    done: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
    doneText: { fontSize: fontSize.body, fontWeight: '700', color: colors.success },
    hint: { fontSize: fontSize.small, color: colors.textMuted, marginTop: spacing.sm, textAlign: 'center' },
  });
