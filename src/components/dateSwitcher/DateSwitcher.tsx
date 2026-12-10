// "< Today >" day picker used by the Meals and Workouts pages. Future days are not allowed.
// The label slides in from the side the person moved towards.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { SlideInLeft, SlideInRight } from 'react-native-reanimated';
import TextCopy from '../../constants/Text';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import { addDays, dateToShow, todayKey } from '../../utils/Date';
import makeStyles from './dateSwitcherStyles';

export default function DateSwitcher({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const [direction, setDirection] = useState(1);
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
      <Pressable style={styles.arrow} onPress={() => { setDirection(-1); onChange(addDays(date, -1)); }} hitSlop={12}>
        <Ionicons name="chevron-back" size={20} color={colors.text} />
      </Pressable>
      <View style={styles.center}>
        <Animated.Text key={date} entering={(direction > 0 ? SlideInRight : SlideInLeft).duration(220)} style={styles.label}>
          {label}
        </Animated.Text>
        {isToday ? null : <Text style={styles.sub}>{dateToShow(date)}</Text>}
      </View>
      <Pressable style={[styles.arrow, isToday ? styles.arrowDisabled : null]} onPress={() => { setDirection(1); onChange(addDays(date, 1)); }} hitSlop={12} disabled={isToday}>
        <Ionicons name="chevron-forward" size={20} color={colors.text} />
      </Pressable>
    </View>
  );
}
