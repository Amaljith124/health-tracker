// Running a template (started from Workouts in one tap): every exercise of the routine in order, each
// with its own ExerciseForm. Saving one logs it for the day and starts the rest timer; "Add set" also
// starts it. A saved exercise can be undone (its entry is deleted and the form comes back with the same
// values to fix and save again). Exercises removed from the list since the template was made are skipped.
import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import ExerciseForm from '../../components/exerciseForm/ExerciseForm';
import RestTimer from '../../components/restTimer/RestTimer';
import AppButton from '../../components/appButton/AppButton';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import EmptyState from '../../components/emptyState/EmptyState';
import Card from '../../components/card/Card';
import { useNotification } from '../../contexts/NotificationContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { addWorkoutRequest, deleteWorkoutRequest, getExercisesRequest, getLatestWeightRequest, getRestTimerRequest, getTemplateRequest } from '../../datastore/Datastore';
import { refreshTodayWidget } from '../../device/HomeWidget';
import { defaultRestTimer } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Exercise, NewWorkout, RestTimerSettings, WorkoutTemplate } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';

export default function RunTemplate() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const notify = useNotification();
  const pageStyles = useThemedStyles(makePageStyles);
  const id = Number(params.id);
  const date = params.date ? params.date : todayKey();
  const [template, setTemplate] = useState<WorkoutTemplate | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [bodyWeight, setBodyWeight] = useState<number | null>(null);
  // false until the template has loaded: the screen shows a skeleton meanwhile
  const [loaded, setLoaded] = useState(false);
  // exercise id -> id of the entry it was logged as, for each exercise saved in this session
  const [savedEntries, setSavedEntries] = useState<Record<string, number>>({});
  // when the rest timer ends (ms since 1970), or null when no rest is running
  const [restEndAt, setRestEndAt] = useState<number | null>(null);
  // the person's rest timer choices (Settings › Rest timer)
  const [restTimer, setRestTimer] = useState<RestTimerSettings>(defaultRestTimer);

  useEffect(() => {
    Promise.all([getTemplateRequest(id), getExercisesRequest(), getLatestWeightRequest(), getRestTimerRequest()])
      .then((results) => {
        setLoaded(true);
        setTemplate(results[0]);
        setExercises(results[1]);
        setBodyWeight(results[2]);
        setRestTimer(results[3]);
      })
      .catch((error) => {
        console.error('[RunTemplate.load] load failed', id, error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  }, [id]);

  const startRest = () => {
    if (restTimer.enabled) {
      setRestEndAt(Date.now() + restTimer.defaultSeconds * 1000);
    } else {
      // the person switched the rest timer off
    }
  };

  const save = (workout: NewWorkout) => {
    addWorkoutRequest(workout)
      .then((entryId) => {
        refreshTodayWidget();
        setSavedEntries((entries) => ({ ...entries, [workout.exerciseId]: entryId }));
        startRest();
        notify({ type: 'SUCCESS', message: workout.name + ', ' + workout.durationMin + ' ' + TextCopy.common.min, title: TextCopy.workouts.added });
      })
      .catch((error) => {
        console.error('[RunTemplate.save] add workout failed', id, workout.exerciseId, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  // Removes the logged entry; the form reopens with what was typed.
  const undo = (exerciseId: string) => {
    const entryId = savedEntries[exerciseId];
    deleteWorkoutRequest(entryId)
      .then(() => {
        refreshTodayWidget();
        setSavedEntries((entries) => {
          const next = { ...entries };
          delete next[exerciseId];
          return next;
        });
        notify({ type: 'INFO', message: TextCopy.workouts.undoneMessage, title: TextCopy.workouts.undone });
      })
      .catch((error) => {
        console.error('[RunTemplate.undo] delete entry failed', id, exerciseId, entryId, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const routine = template
    ? template.exerciseIds.map((exerciseId) => exercises.find((item) => item.id === exerciseId)).filter((item): item is Exercise => item !== undefined)
    : [];

  return (
    <View style={pageStyles.screen}>
      <Stack.Screen
        options={{ title: template ? template.name + '  ·  ' + Object.keys(savedEntries).length + '/' + routine.length + ' ' + TextCopy.templates.progress : TextCopy.templates.title }}
      />
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        {loaded ? (
          <View>
            {template ? null : (
              <Card>
                <EmptyState icon="alert-circle-outline" message={TextCopy.templates.missing} />
              </Card>
            )}
            {routine.map((exercise) => (
              <ExerciseForm
                key={exercise.id}
                exercise={exercise}
                bodyWeight={bodyWeight}
                date={date}
                saveLabel={TextCopy.addWorkout.saveExercise}
                saved={savedEntries[exercise.id] !== undefined}
                onSave={save}
                onUndo={() => undo(exercise.id)}
                onSetDone={startRest}
              />
            ))}
            <AppButton title={TextCopy.templates.finish} icon="flag-outline" variant="secondary" onPress={() => router.back()} />
          </View>
        ) : (
          <ScreenSkeleton variant="cards" />
        )}
      </ScrollView>
      <RestTimer endAt={restEndAt} presets={restTimer.presets} onChange={setRestEndAt} />
    </View>
  );
}
