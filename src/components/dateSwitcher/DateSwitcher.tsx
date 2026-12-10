// "< Today >" day picker used by the Meals and Workouts pages. Future days are not allowed.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import TextCopy from '../../constants/Text';
import { addDays, dateToShow, todayKey } from '../../utils/Date';
import styles from './dateSwitcherStyles';

export default function DateSwitcher({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const today = todayKey();
  const isToday = date === today;
  let label = dateToShow(date);
  if (isToday) {
    label = TextCopy.common.today;
  } else if (date === addDays(today, -1)) {
    label = TextCopy.common.yesterday;
  } else {
    // older days show the date itself
  }
  return (
    <View style={styles.row}>
      <Pressable onPress={() => onChange(addDays(date, -1))} hitSlop={12}>
        <Ionicons name="chevron-back" size={24} color={Colors.primary} />
      </Pressable>
      <Text style={styles.label}>{label}</Text>
      <Pressable onPress={() => onChange(addDays(date, 1))} hitSlop={12} disabled={isToday}>
        <Ionicons name="chevron-forward" size={24} color={isToday ? Colors.border : Colors.primary} />
      </Pressable>
    </View>
  );
}
