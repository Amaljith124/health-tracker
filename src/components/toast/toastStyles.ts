import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default StyleSheet.create({
  container: { position: 'absolute', left: spacing.lg, right: spacing.lg, zIndex: 200 },
  toast: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 5,
    padding: spacing.md,
    marginBottom: spacing.sm,
    elevation: 4,
  },
  title: { fontSize: fontSize.body, fontWeight: '700', color: Colors.text },
  message: { fontSize: fontSize.body, color: Colors.textMuted, marginTop: 2 },
});
