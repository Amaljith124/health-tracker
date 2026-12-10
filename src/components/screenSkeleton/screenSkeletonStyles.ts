import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    gap: { marginBottom: spacing.md, borderRadius: radius.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
    lineGap: { marginTop: spacing.sm },
    lineGapLarge: { marginTop: spacing.lg },
    card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
    centered: { alignSelf: 'center', marginBottom: spacing.lg },
    week: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: spacing.lg },
    tiles: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
    switcher: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
    hero: { borderRadius: radius.lg, marginBottom: spacing.md },
  });
