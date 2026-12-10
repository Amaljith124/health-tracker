import { StyleSheet } from 'react-native';
import { Palette } from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default (colors: Palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
    center: { alignItems: 'center', overflow: 'hidden', flex: 1 },
    arrow: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
    arrowDisabled: { opacity: 0.35 },
    label: { fontSize: fontSize.title + 1, fontWeight: '700', color: colors.text },
    sub: { fontSize: fontSize.tiny, color: colors.textMuted, marginTop: 1 },
  });
