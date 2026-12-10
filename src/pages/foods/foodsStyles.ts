import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    screen: { padding: spacing.lg, paddingBottom: 0 },
    list: { paddingBottom: 120 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    name: { fontSize: fontSize.body, fontWeight: '600', color: colors.text, flexShrink: 1 },
    badge: { fontSize: fontSize.tiny, fontWeight: '700', color: colors.accent, backgroundColor: colors.accentSoft, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 1, overflow: 'hidden' },
  });
