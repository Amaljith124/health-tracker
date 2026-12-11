import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { cardLift, fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    tile: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, ...cardLift(colors.shadow) },
    iconWrap: { width: 32, height: 32, borderRadius: radius.pill, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
    value: { fontSize: fontSize.heading, fontWeight: '800', color: colors.text, ...tabularNumbers },
    label: { fontSize: fontSize.small, color: colors.textMuted, marginTop: 2 },
  });
