// Add exercise page (opened from Workouts): search the exercise list (bundled + the person's own) by
// name, nickname or muscle group (chips filter by muscle), pick one, then fill ExerciseForm (sets for strength, minutes for cardio).
// "Add set" starts the rest timer (with its alarm); while an exercise is open the ongoing workout notification
// shows it. A missing exercise can be created from here (edit-exercise). The form shows the exercise's
// personal records; beating one on save says so in the success message.
import React, { useCallback, useEffect, useState } from 'react';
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
import ExerciseForm from '../../components/exerciseForm/ExerciseForm';
import RestTimer from '../../components/restTimer/RestTimer';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { addWorkoutRequest, getExercisesRequest, getLatestWeightRequest, getPersonalRecordsRequest, getRestTimerRequest } from '../../datastore/Datastore';
import { muscleGroups, searchExercises } from '../../datastore/ExerciseData';
import MuscleFilter from '../../components/muscleFilter/MuscleFilter';
import { defaultRestTimer } from '../../constants/data';
import { refreshTodayWidget } from '../../device/HomeWidget';
import { hideWorkoutLive, showWorkoutLive } from '../../device/WorkoutLive';
import useRestTimer from '../../hooks/useRestTimer';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Exercise, NewWorkout, PersonalRecord, RestTimerSettings } from '../../types/Models';
import { beatenRecords, describeBeaten, emptyRecord } from '../../utils/Records';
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
  // muscle group chip picked above the list ('' = all)
  const [muscle, setMuscle] = useState('');
  const [exercise, setExercise] = useState<Exercise | null>(null);
  // the person's rest timer choices (Settings › Rest timer)
  const [restTimer, setRestTimer] = useState<RestTimerSettings>(defaultRestTimer);
  // personal records per exercise id (null until loaded)
  const [records, setRecords] = useState<Record<string, PersonalRecord> | null>(null);
  const { restEndAt, startRest, changeRest } = useRestTimer(restTimer, exercise ? exercise.name : null);
  const date = params.date ? params.date : todayKey();

  const loadExercises = () => {
    Promise.all([getExercisesRequest(), getLatestWeightRequest(), getRestTimerRequest(), getPersonalRecordsRequest()])
      .then((results) => {
        setLoaded(true);
        setExercises(results[0]);
        setBodyWeight(results[1]);
        setRestTimer(results[2]);
        setRecords(results[3]);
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

  // While an exercise is open, the ongoing notification shows it and the rest countdown.
  useEffect(() => {
    if (exercise) {
      showWorkoutLive({
        title: restEndAt ? TextCopy.live.rest + '  ·  ' + exercise.name : TextCopy.live.now + ': ' + exercise.name,
        text: TextCopy.live.workout,
        restEndAt: restEndAt,
        done: 0,
        total: 0,
      });
    } else {
      hideWorkoutLive();
    }
  }, [exercise ? exercise.id : '', restEndAt]);

  useEffect(() => () => hideWorkoutLive(), []);

  const save = (workout: NewWorkout) => {
    addWorkoutRequest(workout)
      .then(() => {
        refreshTodayWidget();
        const record = records && records[workout.exerciseId] ? records[workout.exerciseId] : emptyRecord;
        const beaten = beatenRecords(record, workout);
        if (beaten.length > 0) {
          notify({ type: 'SUCCESS', message: workout.name + ': ' + describeBeaten(record, workout, beaten), title: TextCopy.records.newTitle });
        } else {
          notify({ type: 'SUCCESS', message: workout.name + ', ' + workout.durationMin + ' ' + TextCopy.common.min, title: TextCopy.workouts.added });
        }
        router.back();
      })
      .catch((error) => {
        console.error('[AddWorkout.save] add workout failed', workout.exerciseId, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  if (exercise) {
    return (
      <View style={pageStyles.screen}>
        <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeIn.duration(motion.enter)}>
            <ExerciseForm
              exercise={exercise}
              bodyWeight={bodyWeight}
              date={date}
              saveLabel={TextCopy.common.save}
              record={records ? (records[exercise.id] ? records[exercise.id] : emptyRecord) : undefined}
              onEdit={() => router.push({ pathname: '/edit-exercise', params: { id: exercise.id } })}
              onSave={save}
              onSetDone={startRest}
            />
            <AppButton title={TextCopy.common.cancel} variant="ghost" onPress={() => setExercise(null)} />
          </Animated.View>
        </ScrollView>
        <RestTimer endAt={restEndAt} presets={restTimer.presets} onChange={changeRest} />
      </View>
    );
  } else {
    const results = searchExercises(exercises, query, muscle);
    return (
      <View style={[pageStyles.screen, styles.listScreen]}>
        <TextField label={TextCopy.addWorkout.title} value={query} onChangeText={setQuery} placeholder={TextCopy.addWorkout.search} />
        <MuscleFilter groups={muscleGroups} value={muscle} onChange={setMuscle} />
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
