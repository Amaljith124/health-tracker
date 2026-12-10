// White rounded box with an optional title, used to group content on every page.
import React from 'react';
import { Text, View } from 'react-native';
import styles from './cardStyles';

export default function Card({ title, right, children }: { title?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <View style={styles.card}>
      {title ? (
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}
