import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize } from '../../styles/theme';

export default StyleSheet.create({
  unit: { fontSize: fontSize.title, color: Colors.textMuted, fontWeight: '400' },
  mealTotal: { fontSize: fontSize.body, color: Colors.textMuted },
});
