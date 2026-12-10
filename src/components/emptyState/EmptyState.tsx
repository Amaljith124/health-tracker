// Muted one-line message for empty lists and charts.
import React from 'react';
import { Text } from 'react-native';
import styles from './emptyStateStyles';

export default function EmptyState({ message }: { message: string }) {
  return <Text style={styles.text}>{message}</Text>;
}
