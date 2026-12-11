// Running a template (started from Workouts in one tap): every exercise of the routine in order, each
// with its own ExerciseForm. Saving one logs it for the day and starts the rest timer; "Add set" also
// starts it. Exercises removed from the list since the template was made are skipped.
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
import { addWorkoutRequest, getExercisesRequest, getLatestWeightRequest, getTemplateRequest } from '../../datastore/Datastore';
import { refreshTodayWidget } from '../../device/HomeWidget';
import { restSeconds } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Exercise, NewWorkout, WorkoutTemplate } from '../../types/Models';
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
  const [savedIds, setSavedIds] = useState<string[]>([]);
  // when the rest timer ends (ms since 1970), or null when no rest is running
  const [restEndAt, setRestEndAt] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([getTemplateRequest(id), getExercisesRequest(), getLatestWeightRequest()])
      .then((results) => {
        setLoaded(true);
        setTemplate(results[0]);
        setExercises(results[1]);
        setBodyWeight(results[2]);
      })
      .catch((error) => {
        console.error('[RunTemplate.load] load failed', id, error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  }, [id]);

  const startRest = () => setRestEndAt(Date.now() + restSeconds * 1000);

  const save = (workout: NewWorkout) => {
    addWorkoutRequest(workout)
      .then((message) => {
        refreshTodayWidget();
        setSavedIds((ids) => [...ids, workout.exerciseId]);
        startRest();
        notify({ type: 'SUCCESS', message: workout.name + ', ' + workout.durationMin + ' ' + TextCopy.common.min, title: message });
      })
      .catch((error) => {
        console.error('[RunTemplate.save] add workout failed', id, workout.exerciseId, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const routine = template
    ? template.exerciseIds.map((exerciseId) => exercises.find((item) => item.id === exerciseId)).filter((item): item is Exercise => item !== undefined)
    : [];

  return (
    <View style={pageStyles.screen}>
      <Stack.Screen
        options={{ title: template ? template.name + '  ·  ' + savedIds.length + '/' + routine.length + ' ' + TextCopy.templates.progress : TextCopy.templates.title }}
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
                saved={savedIds.includes(exercise.id)}
                onSave={save}
                onSetDone={startRest}
              />
            ))}
            <AppButton title={TextCopy.templates.finish} icon="flag-outline" variant="secondary" onPress={() => router.back()} />
          </View>
        ) : (
          <ScreenSkeleton variant="cards" />
        )}
      </ScrollView>
      <RestTimer endAt={restEndAt} onChange={setRestEndAt} />
    </View>
  );
}
