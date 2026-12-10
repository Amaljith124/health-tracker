// Layout shared by every page (the stand-in for global.scss layout classes).
import { StyleSheet } from 'react-native';
import Colors from '../constants/Colors';
import { fontSize, spacing } from './theme';

export default StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  bigNumber: { fontSize: fontSize.big, fontWeight: '700', color: Colors.primary },
  muted: { fontSize: fontSize.small, color: Colors.textMuted },
  sectionLabel: { fontSize: fontSize.small, color: Colors.textMuted, marginBottom: spacing.xs, marginTop: spacing.sm },
});
