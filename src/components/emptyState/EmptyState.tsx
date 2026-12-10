// Muted message for empty lists and charts, with an optional icon.
import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import makeStyles from './emptyStateStyles';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function EmptyState({ message, icon }: { message: string; icon?: IconName }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      {icon ? <Ionicons name={icon} size={28} color={colors.textMuted} /> : null}
      <Text style={[styles.text, icon ? styles.centered : null]}>{message}</Text>
    </View>
  );
}
