import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    hero: { borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.heroEdge, overflow: 'hidden' },
    sheen: { position: 'absolute', top: 0, left: 0, right: 0, bottom: '55%' },
    label: { color: colors.onHeroMuted, fontSize: fontSize.small, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
    value: { color: colors.onHero, fontSize: fontSize.big + 6, fontWeight: '800', marginTop: spacing.xs, ...tabularNumbers },
    unit: { fontSize: fontSize.title, fontWeight: '600', color: colors.onHeroMuted },
    caption: { color: colors.onHero, fontSize: fontSize.body, fontWeight: '600', marginTop: spacing.xs },
    track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.heroChip, marginTop: spacing.md, overflow: 'hidden' },
    fill: { height: 8, borderRadius: radius.pill, backgroundColor: colors.onHero },
    fillWarn: { backgroundColor: colors.accent },
    stats: { flexDirection: 'row', marginTop: spacing.lg, gap: spacing.md },
    stat: { flex: 1, backgroundColor: colors.heroChip, borderRadius: radius.md, padding: spacing.md, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.heroEdge },
    statValue: { color: colors.onHero, fontSize: fontSize.title, fontWeight: '700', ...tabularNumbers },
    statLabel: { color: colors.onHeroMuted, fontSize: fontSize.tiny, marginTop: 2 },
  });
