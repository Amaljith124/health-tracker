import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default StyleSheet.create({
  foodRow: { paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  foodName: { fontSize: fontSize.body, color: Colors.text },
  selectedName: { fontSize: fontSize.heading, fontWeight: '700', color: Colors.text },
  spacer: { height: spacing.lg },
});
