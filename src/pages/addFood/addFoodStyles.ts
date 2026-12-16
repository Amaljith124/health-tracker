import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    listScreen: { padding: spacing.lg, paddingBottom: 0 },
    foodRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
    createRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
    createTitle: { fontSize: fontSize.body, fontWeight: '700', color: colors.primary },
    foodName: { fontSize: fontSize.body, fontWeight: '600', color: colors.text },
    selectedName: { fontSize: fontSize.heading, fontWeight: '800', color: colors.text, marginBottom: spacing.xs },
    result: { backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: spacing.lg, alignItems: 'center' },
    resultLabel: { fontSize: fontSize.small, fontWeight: '600', color: colors.primaryDark },
    macroNote: { marginTop: spacing.sm, textAlign: 'center' },
    resultValue: { fontSize: fontSize.big, fontWeight: '800', color: colors.primaryDark, marginVertical: spacing.xs, ...tabularNumbers },
  });
