import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default StyleSheet.create({
  tiles: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.md },
  foodRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  foodName: { fontSize: fontSize.body, color: Colors.text, flex: 1 },
});
