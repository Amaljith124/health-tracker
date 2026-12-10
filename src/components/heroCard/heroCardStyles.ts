import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    hero: { borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.md },
    label: { color: colors.onHeroMuted, fontSize: fontSize.small, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
    value: { color: colors.onHero, fontSize: fontSize.big + 6, fontWeight: '800', marginTop: spacing.xs },
    unit: { fontSize: fontSize.title, fontWeight: '600', color: colors.onHeroMuted },
    stats: { flexDirection: 'row', marginTop: spacing.lg, gap: spacing.md },
    stat: { flex: 1, backgroundColor: colors.heroChip, borderRadius: radius.md, padding: spacing.md },
    statValue: { color: colors.onHero, fontSize: fontSize.title, fontWeight: '700' },
    statLabel: { color: colors.onHeroMuted, fontSize: fontSize.tiny, marginTop: 2 },
  });
