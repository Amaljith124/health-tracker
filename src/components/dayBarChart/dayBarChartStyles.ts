import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default StyleSheet.create({
  axisText: { fontSize: fontSize.small - 2, color: Colors.textMuted },
  tooltip: { backgroundColor: Colors.text, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, marginBottom: spacing.xs },
  tooltipText: { color: Colors.white, fontSize: fontSize.small },
});
