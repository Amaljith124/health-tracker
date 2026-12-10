import { StyleSheet } from 'react-native';
import Colors from '../../constants/Colors';
import { fontSize, radius, spacing } from '../../styles/theme';

export default StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  title: { fontSize: fontSize.title, fontWeight: '700', color: Colors.text },
});
