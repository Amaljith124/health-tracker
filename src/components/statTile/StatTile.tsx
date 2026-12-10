// A headline number with a label (used on the dashboard instead of a chart for single values).
import React from 'react';
import { Text, View } from 'react-native';
import styles from './statTileStyles';

export default function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}
