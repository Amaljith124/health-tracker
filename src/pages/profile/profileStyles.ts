import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    suggestion: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
    hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.heroEdge, overflow: 'hidden' },
    sheen: { position: 'absolute', top: 0, left: 0, right: 0, bottom: '55%' },
    avatar: { width: 56, height: 56, borderRadius: radius.pill, backgroundColor: colors.heroChip, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: fontSize.heading, fontWeight: '800', color: colors.onHero },
    hello: { fontSize: fontSize.heading, fontWeight: '800', color: colors.onHero },
    heroSub: { fontSize: fontSize.small, color: colors.onHeroMuted, marginTop: 4 },
  });
