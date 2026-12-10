// One line in a day list: title + detail on the left, value and a delete icon on the right.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import styles from './entryRowStyles';

type Props = { title: string; detail: string; value: string; onDelete: () => void };

export default function EntryRow({ title, detail, value, onDelete }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
      <Text style={styles.value}>{value}</Text>
      <Pressable onPress={onDelete} hitSlop={10} style={styles.delete}>
        <Ionicons name="trash-outline" size={18} color={Colors.textMuted} />
      </Pressable>
    </View>
  );
}
