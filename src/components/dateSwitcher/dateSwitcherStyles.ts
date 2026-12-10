import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md },
  label: { fontSize: fontSize.title, fontWeight: '600', color: Colors.text },
});
