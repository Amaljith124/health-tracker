// Layout shared by every page (the stand-in for global.scss layout classes).
import { StyleSheet } from 'react-native';
import { Palette } from '../constants/Colors';
import { fontSize, spacing, tabularNumbers } from './theme';

export default (colors: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, paddingBottom: 120 },
    bigNumber: { fontSize: fontSize.big, fontWeight: '800', color: colors.primary, ...tabularNumbers },
    muted: { fontSize: fontSize.small, color: colors.textMuted, lineHeight: 19 },
    body: { fontSize: fontSize.body, color: colors.text, lineHeight: 21 },
    row: { flexDirection: 'row', gap: spacing.md },
    flex: { flex: 1 },
    spacer: { height: spacing.lg },
  });
