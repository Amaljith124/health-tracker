// A bottom sheet to pick one exercise (search + muscle filter), used by a running template to swap an
// exercise or add one for this session only. The page decides what a pick does.
import React, { useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import TextField from '../textField/TextField';
import MuscleFilter from '../muscleFilter/MuscleFilter';
import PressableScale from '../pressableScale/PressableScale';
import EmptyState from '../emptyState/EmptyState';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { muscleGroups, searchExercises } from '../../datastore/ExerciseData';
import { motion } from '../../styles/theme';
import TextCopy from '../../constants/Text';
import { Exercise } from '../../types/Models';
import makeStyles from './exercisePickerStyles';

type Props = {
  visible: boolean;
  title: string;
  exercises: Exercise[];
  // ids already in the session: left out of the results
  excludeIds: string[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
};

export default function ExercisePicker({ visible, title, exercises, excludeIds, onPick, onClose }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const [query, setQuery] = useState('');
  // muscle group chip ('' = all)
  const [muscle, setMuscle] = useState('');
  const results = searchExercises(exercises.filter((item) => !excludeIds.includes(item.id)), query, muscle);

  const pick = (exercise: Exercise) => {
    setQuery('');
    onPick(exercise);
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(motion.fast)} style={styles.backdrop}>
        <Pressable style={styles.dismiss} onPress={onClose} accessibilityRole="button" accessibilityLabel={TextCopy.common.cancel} />
        <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <PressableScale onPress={onClose} hitSlop={12} accessibilityLabel={TextCopy.common.cancel}>
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </PressableScale>
          </View>
          <TextField label={TextCopy.templates.pick} value={query} onChangeText={setQuery} placeholder={TextCopy.templates.search} />
          <MuscleFilter groups={muscleGroups} value={muscle} onChange={setMuscle} />
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            style={styles.list}
            ListEmptyComponent={<EmptyState message={TextCopy.addWorkout.noResults} />}
            renderItem={({ item }) => (
              <PressableScale style={styles.result} onPress={() => pick(item)}>
                <View style={styles.flex}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.muscles} numberOfLines={1}>{item.muscles.join(' · ')}</Text>
                </View>
                <Ionicons name="add-circle" size={24} color={colors.primary} />
              </PressableScale>
            )}
          />
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
