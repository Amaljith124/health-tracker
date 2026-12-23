// Running a template (started from Workouts in one tap): every exercise of the routine in order, each
// with its own ExerciseForm. Saving one logs it for the day and starts the rest timer; "Add set" also
// starts it. A saved exercise can be undone (its entry is deleted and the form comes back with the same
// values to fix and save again). Exercises removed from the list since the template was made are skipped.
// For this session only (the template is never changed) an exercise can be swapped for another,
// removed, or one can be added at the end, e.g. when a machine is taken.
// While the page is open an ongoing notification shows the rest countdown, the current and next
// exercise and progress (lock screen and always-on display), and the rest end rings an alarm.
// Each exercise shows its personal records; beating one on save says so. Undo reloads the records.
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import ExerciseForm from '../../components/exerciseForm/ExerciseForm';
import ExercisePicker from '../../components/exercisePicker/ExercisePicker';
import RestTimer from '../../components/restTimer/RestTimer';
import AppButton from '../../components/appButton/AppButton';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import EmptyState from '../../components/emptyState/EmptyState';
import Card from '../../components/card/Card';
import { useNotification } from '../../contexts/NotificationContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import useRestTimer from '../../hooks/useRestTimer';
import { addWorkoutRequest, deleteWorkoutRequest, getExercisesRequest, getLatestWeightRequest, getPersonalRecordsRequest, getRestTimerRequest, getTemplateRequest } from '../../datastore/Datastore';
import { refreshTodayWidget } from '../../device/HomeWidget';
import { hideWorkoutLive, showWorkoutLive } from '../../device/WorkoutLive';
import { defaultRestTimer } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Exercise, NewWorkout, PersonalRecord, RestTimerSettings, WorkoutTemplate } from '../../types/Models';
import { beatenRecords, describeBeaten, emptyRecord } from '../../utils/Records';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './runTemplateStyles';

// What the exercise picker is open for: add at the end, or swap the exercise at a position.
type PickerMode = { kind: 'add' } | { kind: 'swap'; index: number };

export default function RunTemplate() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const notify = useNotification();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const id = Number(params.id);
  const date = params.date ? params.date : todayKey();
  const [template, setTemplate] = useState<WorkoutTemplate | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [bodyWeight, setBodyWeight] = useState<number | null>(null);
  // false until the template has loaded: the screen shows a skeleton meanwhile
  const [loaded, setLoaded] = useState(false);
  // this session's exercise ids, in order: the template's, then the person's swaps, removals and additions
  const [sessionIds, setSessionIds] = useState<string[]>([]);
  // exercise id -> id of the entry it was logged as, for each exercise saved in this session
  const [savedEntries, setSavedEntries] = useState<Record<string, number>>({});
  // the person's rest timer choices (Settings › Rest timer)
  const [restTimer, setRestTimer] = useState<RestTimerSettings>(defaultRestTimer);
  const [picker, setPicker] = useState<PickerMode | null>(null);
  // personal records per exercise id, from entries logged before (null until loaded)
  const [records, setRecords] = useState<Record<string, PersonalRecord> | null>(null);

  const routine = sessionIds.map((exerciseId) => exercises.find((item) => item.id === exerciseId)).filter((item): item is Exercise => item !== undefined);
  const pending = routine.filter((item) => savedEntries[item.id] === undefined);
  const current = pending.length > 0 ? pending[0] : null;
  const next = pending.length > 1 ? pending[1] : null;
  const doneCount = routine.length - pending.length;
  const { restEndAt, startRest, changeRest } = useRestTimer(restTimer, current ? current.name : null);

  useEffect(() => {
    Promise.all([getTemplateRequest(id), getExercisesRequest(), getLatestWeightRequest(), getRestTimerRequest(), getPersonalRecordsRequest()])
      .then((results) => {
        setLoaded(true);
        setTemplate(results[0]);
        setSessionIds(results[0] ? results[0].exerciseIds : []);
        setExercises(results[1]);
        setBodyWeight(results[2]);
        setRestTimer(results[3]);
        setRecords(results[4]);
      })
      .catch((error) => {
        console.error('[RunTemplate.load] load failed', id, error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  }, [id]);

  // The ongoing notification follows the session; it goes away when the page closes.
  useEffect(() => {
    if (loaded && routine.length > 0) {
      let title = TextCopy.live.finished;
      if (current && restEndAt) {
        title = TextCopy.live.rest + '  ·  ' + current.name;
      } else if (current) {
        title = TextCopy.live.now + ': ' + current.name;
      } else {
        // every exercise saved
      }
      const progress = doneCount + '/' + routine.length + ' ' + TextCopy.live.done;
      showWorkoutLive({
        title: title,
        text: next ? TextCopy.live.next + ': ' + next.name + '  ·  ' + progress : (template ? template.name + '  ·  ' : '') + progress,
        restEndAt: restEndAt,
        done: doneCount,
        total: routine.length,
      });
    } else {
      hideWorkoutLive();
    }
  }, [loaded, sessionIds.join(','), Object.keys(savedEntries).join(','), restEndAt, exercises.length]);

  useEffect(() => () => hideWorkoutLive(), []);

  const save = (workout: NewWorkout) => {
    addWorkoutRequest(workout)
      .then((entryId) => {
        refreshTodayWidget();
        setSavedEntries((entries) => ({ ...entries, [workout.exerciseId]: entryId }));
        startRest();
        const record = records && records[workout.exerciseId] ? records[workout.exerciseId] : emptyRecord;
        const beaten = beatenRecords(record, workout);
        if (beaten.length > 0) {
          notify({ type: 'SUCCESS', message: workout.name + ': ' + describeBeaten(record, workout, beaten), title: TextCopy.records.newTitle });
        } else {
          notify({ type: 'SUCCESS', message: workout.name + ', ' + workout.durationMin + ' ' + TextCopy.common.min, title: TextCopy.workouts.added });
        }
      })
      .catch((error) => {
        console.error('[RunTemplate.save] add workout failed', id, workout.exerciseId, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  // Records again from the database (after an undo the deleted entry no longer counts).
  const loadRecords = () => {
    getPersonalRecordsRequest()
      .then((result) => {
        setRecords(result);
      })
      .catch((error) => {
        console.error('[RunTemplate.loadRecords] get records failed', id, error);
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
          const nextEntries = { ...entries };
          delete nextEntries[exerciseId];
          return nextEntries;
        });
        notify({ type: 'INFO', message: TextCopy.workouts.undoneMessage, title: TextCopy.workouts.undone });
        loadRecords();
      })
      .catch((error) => {
        console.error('[RunTemplate.undo] delete entry failed', id, exerciseId, entryId, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  // Session-only changes: the template itself is never saved from here.
  const removeFromSession = (exercise: Exercise) => {
    setSessionIds(sessionIds.filter((exerciseId) => exerciseId !== exercise.id));
    notify({ type: 'INFO', message: exercise.name, title: TextCopy.templates.removed });
  };

  const pick = (exercise: Exercise) => {
    if (picker && picker.kind === 'swap') {
      const swapId = routine[picker.index] ? routine[picker.index].id : '';
      setSessionIds(sessionIds.map((exerciseId) => (exerciseId === swapId ? exercise.id : exerciseId)));
    } else {
      setSessionIds([...sessionIds, exercise.id]);
    }
    setPicker(null);
  };

  return (
    <View style={pageStyles.screen}>
      <Stack.Screen
        options={{ title: template ? template.name + '  ·  ' + doneCount + '/' + routine.length + ' ' + TextCopy.templates.progress : TextCopy.templates.title }}
      />
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        {loaded ? (
          <View>
            {template ? (
              <Text style={[pageStyles.muted, styles.hint]}>{TextCopy.templates.sessionHint}</Text>
            ) : (
              <Card>
                <EmptyState icon="alert-circle-outline" message={TextCopy.templates.missing} />
              </Card>
            )}
            {template && routine.length === 0 ? (
              <Card>
                <EmptyState icon="list-outline" message={TextCopy.templates.allRemoved} />
              </Card>
            ) : null}
            {routine.map((exercise, index) => (
              <ExerciseForm
                key={exercise.id}
                exercise={exercise}
                bodyWeight={bodyWeight}
                date={date}
                saveLabel={TextCopy.addWorkout.saveExercise}
                saved={savedEntries[exercise.id] !== undefined}
                record={records ? (records[exercise.id] ? records[exercise.id] : emptyRecord) : undefined}
                onSave={save}
                onUndo={() => undo(exercise.id)}
                onSetDone={startRest}
                onSwap={() => setPicker({ kind: 'swap', index: index })}
                onRemove={() => removeFromSession(exercise)}
              />
            ))}
            {template ? <AppButton title={TextCopy.templates.addExercise} icon="add" variant="secondary" onPress={() => setPicker({ kind: 'add' })} /> : null}
            <AppButton title={TextCopy.templates.finish} icon="flag-outline" variant="ghost" onPress={() => router.back()} />
          </View>
        ) : (
          <ScreenSkeleton variant="cards" />
        )}
      </ScrollView>
      <RestTimer endAt={restEndAt} presets={restTimer.presets} onChange={changeRest} />
      <ExercisePicker
        visible={picker !== null}
        title={picker && picker.kind === 'swap' && routine[picker.index] ? TextCopy.templates.swapTitle + ' ' + routine[picker.index].name : TextCopy.templates.addTitle}
        exercises={exercises}
        excludeIds={sessionIds}
        onPick={pick}
        onClose={() => setPicker(null)}
      />
    </View>
  );
}
