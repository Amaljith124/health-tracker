import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, spacing } from '../../styles/theme';

export default StyleSheet.create({
  text: { fontSize: fontSize.body, color: Colors.textMuted, paddingVertical: spacing.sm },
});
