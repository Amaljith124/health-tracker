import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    wrap: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg },
    bar: {
      gap: spacing.sm,
      backgroundColor: colors.heroEnd,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.heroEdge,
      padding: spacing.sm,
      paddingLeft: spacing.lg,
      elevation: 6,
    },
    top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    presets: { gap: spacing.sm },
    label: { fontSize: fontSize.small, fontWeight: '700', color: colors.onHeroMuted },
    time: { flex: 1, fontSize: fontSize.heading, fontWeight: '800', color: colors.onHero, ...tabularNumbers },
    button: { borderRadius: radius.pill, backgroundColor: colors.heroChip, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: 40, justifyContent: 'center' },
    buttonText: { fontSize: fontSize.small, fontWeight: '700', color: colors.onHero },
  });
