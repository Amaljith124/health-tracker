import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default StyleSheet.create({
  button: { borderRadius: radius.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, alignItems: 'center', marginVertical: spacing.xs },
  primary: { backgroundColor: Colors.primary },
  secondary: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.primary },
  danger: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.error },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
  text: { fontSize: fontSize.body, fontWeight: '600' },
  primaryText: { color: Colors.white },
  secondaryText: { color: Colors.primary },
  dangerText: { color: Colors.error },
});
