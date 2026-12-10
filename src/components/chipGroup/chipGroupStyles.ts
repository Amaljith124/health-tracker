import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm - 2,
    backgroundColor: Colors.surface,
  },
  selected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  text: { fontSize: fontSize.body, color: Colors.text },
  selectedText: { color: Colors.white },
});
