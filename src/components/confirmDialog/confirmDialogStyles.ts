import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: spacing.xl },
    dismiss: { ...StyleSheet.absoluteFill },
    dialog: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl },
    title: { fontSize: fontSize.title + 1, fontWeight: '700', color: colors.text },
    message: { fontSize: fontSize.body, color: colors.textMuted, marginTop: spacing.sm, marginBottom: spacing.lg, lineHeight: 21 },
    actions: { flexDirection: 'row', gap: spacing.md },
    action: { flex: 1 },
  });
