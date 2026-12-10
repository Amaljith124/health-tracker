import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  texts: { flex: 1 },
  title: { fontSize: fontSize.body, color: Colors.text },
  detail: { fontSize: fontSize.small, color: Colors.textMuted, marginTop: 2 },
  value: { fontSize: fontSize.body, fontWeight: '600', color: Colors.text, marginHorizontal: spacing.sm },
  delete: { padding: spacing.xs },
});
