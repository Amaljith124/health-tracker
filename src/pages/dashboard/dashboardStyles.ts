import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing, tabularNumbers } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    summaryTiles: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
    tiles: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.md },
    foodRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    muscleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
    muscleName: { width: 84, fontSize: fontSize.small + 1, fontWeight: '600', color: colors.text },
    muscleTrack: { flex: 1, flexDirection: 'row', height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
    muscleFill: { borderRadius: radius.pill },
    muscleDays: { width: 52, textAlign: 'right', fontSize: fontSize.small, color: colors.textMuted, ...tabularNumbers },
    foodName: { fontSize: fontSize.body, fontWeight: '500', color: colors.text, flex: 1 },
  });
