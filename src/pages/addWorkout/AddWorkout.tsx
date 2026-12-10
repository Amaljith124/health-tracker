// Add exercise page (opened from Workouts): search the exercise list (bundled + the person's own) by
// name or muscle group, pick one, then fill the form for its kind:
// - strength: sets x reps, weight (required; 0 = bodyweight), optional minutes (else 2 min per set)
// - cardio / other: minutes, optional distance (cardio)
// Calories burned are an estimate: MET x latest body weight x hours (utils/Calories.ts), stored on the
// entry like meal calories. A missing exercise can be created from here (edit-exercise).
import React, { useCallback, useState } from 'react';
import { FlatList, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { motion } from '../../styles/theme';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import EmptyState from '../../components/emptyState/EmptyState';
import PressableScale from '../../components/pressableScale/PressableScale';
import Card from '../../components/card/Card';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { addWorkoutRequest, getExercisesRequest, getLatestWeightRequest } from '../../datastore/Datastore';
import { searchExercises } from '../../datastore/ExerciseData';
import { calculateBurned, estimateStrengthMinutes, parseAmount } from '../../utils/Calories';
import { fallbackWeightKg } from '../../constants/data';
import { refreshTodayWidget } from '../../device/HomeWidget';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Exercise } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './addWorkoutStyles';

export default function AddWorkout() {
  const params = useLocalSearchParams<{ date?: string }>();
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  // false until the exercise list has loaded once: the list shows a skeleton meanwhile
  const [loaded, setLoaded] = useState(false);
  const [bodyWeight, setBodyWeight] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [setsText, setSetsText] = useState('3');
  const [repsText, setRepsText] = useState('10');
  const [weightText, setWeightText] = useState('');
  const [durationText, setDurationText] = useState('');
  const [distanceText, setDistanceText] = useState('');
  const [notes, setNotes] = useState('');
  const date = params.date ? params.date : todayKey();

  const loadExercises = () => {
    Promise.all([getExercisesRequest(), getLatestWeightRequest()])
      .then((results) => {
        setLoaded(true);
        setExercises(results[0]);
        setBodyWeight(results[1]);
        if (exercise) {
          // came back from editing the picked exercise: show its new values
          const updated = results[0].find((item) => item.id === exercise.id);
          setExercise(updated ? updated : null);
        } else {
          // nothing picked yet
        }
      })
      .catch((error) => {
        console.error('[AddWorkout.loadExercises] get exercises failed', error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  // Reloads when coming back from creating or editing an exercise.
  useFocusEffect(useCallback(() => { loadExercises(); }, [exercise ? exercise.id : '']));

  const sets = parseAmount(setsText);
  const reps = parseAmount(repsText);
  const typedMinutes = parseAmount(durationText);
  const isStrength = exercise !== null && exercise.kind === 'strength';
  const minutes = isStrength && !(typedMinutes > 0) ? (sets > 0 ? estimateStrengthMinutes(sets) : 0) : typedMinutes > 0 ? typedMinutes : 0;
  const weightForBurn = bodyWeight ? bodyWeight : fallbackWeightKg;
  const burned = exercise && minutes > 0 ? calculateBurned(exercise.met, weightForBurn, minutes) : 0;

  const save = () => {
    if (exercise === null) {
      // the form is only shown with an exercise picked
    } else if (isStrength && !(sets > 0 && reps > 0)) {
      notify({ type: 'ERROR', message: TextCopy.addWorkout.invalidStrength, title: TextCopy.common.errorTitle });
    } else if (isStrength && !(weightText.trim().length > 0 && parseAmount(weightText) >= 0)) {
      notify({ type: 'ERROR', message: TextCopy.addWorkout.invalidWeight, title: TextCopy.common.errorTitle });
    } else if (!isStrength && !(typedMinutes > 0)) {
      notify({ type: 'ERROR', message: TextCopy.addWorkout.invalidDuration, title: TextCopy.common.errorTitle });
    } else {
      const weightKg = parseAmount(weightText);
      const distanceKm = parseAmount(distanceText);
      const workout = {
        date: date,
        exerciseId: exercise.id,
        name: exercise.name,
        kind: exercise.kind,
        muscles: exercise.muscles,
        durationMin: minutes,
        sets: isStrength ? sets : null,
        reps: isStrength ? reps : null,
        weightKg: isStrength ? weightKg : null,
        distanceKm: exercise.kind === 'cardio' && distanceKm > 0 ? distanceKm : null,
        caloriesBurned: burned,
        notes: notes.trim(),
      };
      addWorkoutRequest(workout)
        .then((message) => {
          refreshTodayWidget();
          notify({ type: 'SUCCESS', message: workout.name + ', ' + minutes + ' ' + TextCopy.common.min, title: message });
          router.back();
        })
        .catch((error) => {
          console.error('[AddWorkout.save] add workout failed', workout.exerciseId, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    }
  };

  if (exercise) {
    return (
      <View style={pageStyles.screen}>
        <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeIn.duration(motion.enter)}>
            <Card>
              <View style={styles.selectedHeader}>
                <View style={pageStyles.flex}>
                  <Text style={styles.selectedName}>{exercise.name}</Text>
                  <Text style={pageStyles.muted}>{exercise.muscles.join(' · ')}</Text>
                </View>
                <PressableScale onPress={() => router.push({ pathname: '/edit-exercise', params: { id: exercise.id } })}>
                  <Ionicons name="create-outline" size={22} color={colors.textMuted} />
                </PressableScale>
              </View>
              <View style={pageStyles.spacer} />
              {isStrength ? (
                <View>
                  <View style={pageStyles.row}>
                    <View style={pageStyles.flex}>
                      <TextField label={TextCopy.addWorkout.sets} value={setsText} onChangeText={setSetsText} keyboardType="number-pad" />
                    </View>
                    <View style={pageStyles.flex}>
                      <TextField label={TextCopy.addWorkout.reps} value={repsText} onChangeText={setRepsText} keyboardType="number-pad" />
                    </View>
                  </View>
                  <TextField label={TextCopy.addWorkout.weight} value={weightText} onChangeText={setWeightText} keyboardType="decimal-pad" suffix={TextCopy.common.kg} />
                  <Text style={[pageStyles.muted, styles.fieldHint]}>{TextCopy.addWorkout.weightHint}</Text>
                  <TextField label={TextCopy.addWorkout.durationOptional} value={durationText} onChangeText={setDurationText} keyboardType="number-pad" suffix={TextCopy.common.min} />
                </View>
              ) : (
                <View>
                  <TextField label={TextCopy.addWorkout.duration} value={durationText} onChangeText={setDurationText} keyboardType="number-pad" suffix={TextCopy.common.min} autoFocus />
                  {exercise.kind === 'cardio' ? (
                    <TextField label={TextCopy.addWorkout.distance} value={distanceText} onChangeText={setDistanceText} keyboardType="decimal-pad" suffix={TextCopy.workouts.km} />
                  ) : null}
                </View>
              )}
              <TextField label={TextCopy.addWorkout.notes} value={notes} onChangeText={setNotes} />
              <View style={styles.result}>
                <Text style={styles.resultLabel}>{TextCopy.addWorkout.burned}</Text>
                <Text style={styles.resultValue}>
                  {TextCopy.workouts.estimate} {burned} {TextCopy.common.kcal}
                </Text>
                <Text style={pageStyles.muted}>
                  {exercise.met} MET × {weightForBurn} {TextCopy.common.kg} × {minutes} {TextCopy.common.min} ÷ 60
                </Text>
              </View>
              {isStrength && !(typedMinutes > 0) ? <Text style={styles.hint}>{TextCopy.addWorkout.strengthMinutesHint}</Text> : null}
              {bodyWeight ? null : <Text style={styles.hint}>{TextCopy.addWorkout.noWeightHint}</Text>}
            </Card>
            <AppButton title={TextCopy.common.save} icon="checkmark" onPress={save} />
            <AppButton title={TextCopy.common.cancel} variant="ghost" onPress={() => setExercise(null)} />
          </Animated.View>
        </ScrollView>
      </View>
    );
  } else {
    const results = searchExercises(exercises, query);
    return (
      <View style={[pageStyles.screen, styles.listScreen]}>
        <TextField label={TextCopy.addWorkout.title} value={query} onChangeText={setQuery} placeholder={TextCopy.addWorkout.search} autoFocus />
        {loaded ? null : <ScreenSkeleton variant="list" />}
        <FlatList
          data={loaded ? results : []}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={loaded ? <EmptyState message={TextCopy.addWorkout.noResults} /> : undefined}
          ListHeaderComponent={loaded ? (
            <PressableScale style={styles.createRow} onPress={() => router.push({ pathname: '/edit-exercise', params: { name: query.trim() } })}>
              <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
              <View style={pageStyles.flex}>
                <Text style={styles.createTitle}>
                  {query.trim() ? TextCopy.addWorkout.createNamed + ' "' + query.trim() + '"' : TextCopy.addWorkout.createExercise}
                </Text>
                <Text style={pageStyles.muted}>{TextCopy.addWorkout.createHint}</Text>
              </View>
            </PressableScale>
          ) : undefined}
          renderItem={({ item }) => (
            <PressableScale style={styles.row} onPress={() => setExercise(item)}>
              <Ionicons name={item.kind === 'strength' ? 'barbell-outline' : item.kind === 'cardio' ? 'walk-outline' : 'body-outline'} size={22} color={colors.textMuted} />
              <View style={pageStyles.flex}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={pageStyles.muted} numberOfLines={1}>{item.muscles.join(' · ')}</Text>
              </View>
              <Ionicons name="add-circle" size={24} color={colors.primary} />
            </PressableScale>
          )}
        />
      </View>
    );
  }
}
