import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { cardLift, fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      ...cardLift(colors.shadow),
    },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
    titles: { flex: 1 },
    title: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
    subtitle: { fontSize: fontSize.small, color: colors.textMuted, marginTop: 2 },
  });
