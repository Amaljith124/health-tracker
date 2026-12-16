// The form for logging one exercise, shared by Add exercise and a running template:
// - strength: one row per set (reps + optional weight; empty = 0 kg, shown as "Bodyweight" only for
//   bodyweight exercises). "Add set" copies the last set and tells the page a set is done (rest timer).
// - cardio / other: minutes, plus optional distance for cardio.
// Calories burned are an estimate (utils/Calories.ts). The component builds the entry; the page saves it.
// Once saved it collapses to a "Saved" row (with Undo when the page offers it) and keeps what was typed.
// In a running template the header also offers Swap and Remove (for that session only).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../card/Card';
import SetRow from '../setRow/SetRow';
import TextField from '../textField/TextField';
import AppButton from '../appButton/AppButton';
import PressableScale from '../pressableScale/PressableScale';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { calculateBurned, estimateStrengthMinutes, parseAmount } from '../../utils/Calories';
import { fallbackWeightKg } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { Exercise, NewWorkout } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './exerciseFormStyles';

// The set rows as typed (text until saved).
type SetText = { reps: string; weight: string };

type Props = {
  exercise: Exercise;
  bodyWeight: number | null;
  date: string;
  saveLabel: string;
  saved?: boolean;
  onEdit?: () => void;
  onSave: (workout: NewWorkout) => void;
  onUndo?: () => void;
  onSetDone?: () => void;
  // a running template offers these for the session only (not shown once saved)
  onSwap?: () => void;
  onRemove?: () => void;
};

export default function ExerciseForm({ exercise, bodyWeight, date, saveLabel, saved = false, onEdit, onSave, onUndo, onSetDone, onSwap, onRemove }: Props) {
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [setRows, setSetRows] = useState<SetText[]>([{ reps: '10', weight: '' }]);
  const [durationText, setDurationText] = useState('');
  const [distanceText, setDistanceText] = useState('');
  const [notes, setNotes] = useState('');

  const isStrength = exercise.kind === 'strength';
  const setList = setRows.map((row) => ({ reps: parseAmount(row.reps), weightKg: parseAmount(row.weight) }));
  const setsValid = setRows.every((row) => parseAmount(row.reps) > 0 && parseAmount(row.weight) >= 0);
  const typedMinutes = parseAmount(durationText);
  const minutes = isStrength && !(typedMinutes > 0) ? estimateStrengthMinutes(setRows.length) : typedMinutes > 0 ? typedMinutes : 0;
  const weightForBurn = bodyWeight ? bodyWeight : fallbackWeightKg;
  const burned = minutes > 0 ? calculateBurned(exercise.met, weightForBurn, minutes) : 0;

  const changeSet = (index: number, reps: string, weight: string) => {
    setSetRows(setRows.map((row, i) => (i === index ? { reps: reps, weight: weight } : row)));
  };

  // A new set starts as a copy of the last one; adding it means the last set is done.
  const addSet = () => {
    setSetRows([...setRows, { ...setRows[setRows.length - 1] }]);
    if (onSetDone) {
      onSetDone();
    } else {
      // no rest timer on this page
    }
  };

  const removeSet = (index: number) => {
    setSetRows(setRows.filter((row, i) => i !== index));
  };

  const save = () => {
    if (isStrength && !setsValid) {
      notify({ type: 'ERROR', message: TextCopy.addWorkout.invalidSets, title: TextCopy.common.errorTitle });
    } else if (!isStrength && !(typedMinutes > 0)) {
      notify({ type: 'ERROR', message: TextCopy.addWorkout.invalidDuration, title: TextCopy.common.errorTitle });
    } else {
      const distanceKm = parseAmount(distanceText);
      onSave({
        date: date,
        exerciseId: exercise.id,
        name: exercise.name,
        kind: exercise.kind,
        muscles: exercise.muscles,
        durationMin: minutes,
        setList: isStrength ? setList : [],
        sets: isStrength ? setRows.length : null,
        reps: isStrength ? setList.reduce((sum, set) => sum + set.reps, 0) : null,
        weightKg: isStrength ? Math.max(...setList.map((set) => set.weightKg)) : null,
        distanceKm: exercise.kind === 'cardio' && distanceKm > 0 ? distanceKm : null,
        caloriesBurned: burned,
        bodyweight: exercise.bodyweight,
        notes: notes.trim(),
      });
    }
  };

  const header = (
    <View style={styles.selectedHeader}>
      <View style={pageStyles.flex}>
        <Text style={styles.selectedName}>{exercise.name}</Text>
        <Text style={pageStyles.muted}>{exercise.muscles.join(' · ')}</Text>
      </View>
      {onEdit && !saved ? (
        <PressableScale onPress={onEdit} hitSlop={12} accessibilityLabel={TextCopy.addWorkout.editExercise}>
          <Ionicons name="create-outline" size={22} color={colors.textMuted} />
        </PressableScale>
      ) : null}
      {onSwap && !saved ? (
        <PressableScale onPress={onSwap} hitSlop={12} accessibilityLabel={TextCopy.templates.swap + ' ' + exercise.name}>
          <Ionicons name="swap-horizontal" size={22} color={colors.textMuted} />
        </PressableScale>
      ) : null}
      {onRemove && !saved ? (
        <PressableScale onPress={onRemove} hitSlop={12} accessibilityLabel={TextCopy.templates.remove + ': ' + exercise.name}>
          <Ionicons name="close-circle-outline" size={22} color={colors.textMuted} />
        </PressableScale>
      ) : null}
    </View>
  );

  if (saved) {
    return (
      <Card>
        {header}
        <View style={styles.done}>
          <Ionicons name="checkmark-circle" size={20} color={colors.success} />
          <Text style={[styles.doneText, pageStyles.flex]}>{TextCopy.addWorkout.savedExercise}</Text>
          {onUndo ? (
            <PressableScale style={styles.undo} onPress={onUndo} accessibilityLabel={TextCopy.addWorkout.undo + ' ' + exercise.name}>
              <Ionicons name="arrow-undo-outline" size={16} color={colors.primary} />
              <Text style={styles.undoText}>{TextCopy.addWorkout.undo}</Text>
            </PressableScale>
          ) : null}
        </View>
      </Card>
    );
  } else {
    return (
      <Card>
        {header}
        <View style={pageStyles.spacer} />
        {isStrength ? (
          <View>
            {setRows.map((row, index) => (
              <SetRow
                key={index}
                index={index}
                repsText={row.reps}
                weightText={row.weight}
                bodyweight={exercise.bodyweight}
                onChange={(reps, weight) => changeSet(index, reps, weight)}
                onRemove={setRows.length > 1 ? () => removeSet(index) : undefined}
              />
            ))}
            <AppButton title={TextCopy.addWorkout.addSet} icon="add" variant="secondary" onPress={addSet} />
            <Text style={[pageStyles.muted, styles.fieldHint]}>
              {TextCopy.addWorkout.weightHint}
              {exercise.bodyweight ? ' ' + TextCopy.addWorkout.bodyweightHint : ''}
            </Text>
            <TextField label={TextCopy.addWorkout.durationOptional} value={durationText} onChangeText={setDurationText} keyboardType="number-pad" suffix={TextCopy.common.min} />
          </View>
        ) : (
          <View>
            <TextField label={TextCopy.addWorkout.duration} value={durationText} onChangeText={setDurationText} keyboardType="number-pad" suffix={TextCopy.common.min} />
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
        <View style={pageStyles.spacer} />
        <AppButton title={saveLabel} icon="checkmark" onPress={save} />
      </Card>
    );
  }
}
