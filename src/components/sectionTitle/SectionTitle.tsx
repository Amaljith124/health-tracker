// Small uppercase label above a group of fields or cards.
import React from 'react';
import { Text } from 'react-native';
import useThemedStyles from '../../hooks/useThemedStyles';
import makeStyles from './sectionTitleStyles';

export default function SectionTitle({ title }: { title: string }) {
  const styles = useThemedStyles(makeStyles);
  return <Text style={styles.title}>{title}</Text>;
}
