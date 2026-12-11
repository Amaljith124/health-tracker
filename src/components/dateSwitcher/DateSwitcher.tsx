// "< Today >" day picker used by the Meals and Workouts pages. Future days are not allowed.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { motion } from '../../styles/theme';
import TextCopy from '../../constants/Text';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import { addDays, dateToShow, todayKey } from '../../utils/Date';
import makeStyles from './dateSwitcherStyles';
import { selectHaptic } from '../../device/Haptics';

export default function DateSwitcher({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const today = todayKey();
  const isToday = date === today;
  const go = (days: number) => {
    selectHaptic();
    onChange(addDays(date, days));
  };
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
      <Pressable style={styles.arrow} onPress={() => go(-1)} hitSlop={12} accessibilityRole="button" accessibilityLabel={TextCopy.common.previousDay}>
        <Ionicons name="chevron-back" size={20} color={colors.text} />
      </Pressable>
      <View style={styles.center}>
        <Animated.Text key={date} entering={FadeIn.duration(motion.fast)} style={styles.label}>
          {label}
        </Animated.Text>
        {isToday ? null : <Text style={styles.sub}>{dateToShow(date)}</Text>}
      </View>
      <Pressable style={[styles.arrow, isToday ? styles.arrowDisabled : null]} onPress={() => go(1)} hitSlop={12} disabled={isToday} accessibilityRole="button" accessibilityLabel={TextCopy.common.nextDay}>
        <Ionicons name="chevron-forward" size={20} color={colors.text} />
      </Pressable>
    </View>
  );
}
