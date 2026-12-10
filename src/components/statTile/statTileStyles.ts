import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default StyleSheet.create({
  tile: { flex: 1, backgroundColor: Colors.surface, borderRadius: radius.md, padding: spacing.lg },
  value: { fontSize: fontSize.heading, fontWeight: '700', color: Colors.text },
  label: { fontSize: fontSize.small, color: Colors.textMuted, marginTop: 2 },
});
