// One set of a strength exercise in the Add exercise form: set number, reps, weight and a remove icon.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import TextField from '../textField/TextField';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import { motion } from '../../styles/theme';
import TextCopy from '../../constants/Text';
import makeStyles from './setRowStyles';

type Props = {
  index: number;
  repsText: string;
  weightText: string;
  onChange: (repsText: string, weightText: string) => void;
  onRemove?: () => void;
};

export default function SetRow({ index, repsText, weightText, onChange, onRemove }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(motion.fast)} style={styles.row}>
      <Text style={styles.number}>{index + 1}</Text>
      <View style={styles.field}>
        <TextField label={TextCopy.addWorkout.reps} value={repsText} onChangeText={(text) => onChange(text, weightText)} keyboardType="number-pad" />
      </View>
      <View style={styles.field}>
        <TextField label={TextCopy.addWorkout.weight} value={weightText} onChangeText={(text) => onChange(repsText, text)} placeholder={TextCopy.addWorkout.bodyweightPlaceholder} keyboardType="decimal-pad" suffix={TextCopy.common.kg} />
      </View>
      <View style={styles.remove}>
        {onRemove ? (
          <Pressable onPress={onRemove} hitSlop={10}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}
