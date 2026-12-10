import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'center', padding: spacing.xl },
  dialog: { backgroundColor: Colors.surface, borderRadius: radius.md, padding: spacing.xl },
  title: { fontSize: fontSize.title, fontWeight: '700', color: Colors.text },
  message: { fontSize: fontSize.body, color: Colors.textMuted, marginTop: spacing.sm, marginBottom: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
