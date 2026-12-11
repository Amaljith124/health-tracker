// New / edit exercise page (name, type, weights or bodyweight for strength, muscle groups, MET). Same rules as foods: editing a bundled exercise saves the person's version
// over it (it can be reset); removing a bundled one hides it; removing their own deletes it.
// Exercises already logged keep their own name, muscles and calories.
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import ChipGroup from '../../components/chipGroup/ChipGroup';
import MultiChipGroup from '../../components/multiChipGroup/MultiChipGroup';
import Card from '../../components/card/Card';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useNotification } from '../../contexts/NotificationContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { deleteCustomExerciseRequest, getCustomExercisesRequest, saveCustomExerciseRequest } from '../../datastore/Datastore';
import { getBundledExercise, isBundledExercise, makeExerciseId, mergeExercises, muscleGroups } from '../../datastore/ExerciseData';
import { parseAmount } from '../../utils/Calories';
import { defaultMet, exerciseKinds, loadOptions } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { ExerciseKind } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';

export default function EditExercise() {
  const params = useLocalSearchParams<{ id?: string; name?: string }>();
  const notify = useNotification();
  const pageStyles = useThemedStyles(makePageStyles);
  const id = params.id ? params.id : '';
  const [name, setName] = useState(params.name ? params.name : '');
  const [kind, setKind] = useState<ExerciseKind>('strength');
  const [muscles, setMuscles] = useState<string[]>([]);
  const [bodyweight, setBodyweight] = useState(false);
  const [metText, setMetText] = useState(String(defaultMet.strength));
  const [hasOverride, setHasOverride] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (id) {
      getCustomExercisesRequest()
        .then((custom) => {
          const exercise = mergeExercises(custom).find((item) => item.id === id);
          setHasOverride(custom.some((item) => item.id === id));
          if (exercise) {
            setName(exercise.name);
            setKind(exercise.kind);
            setMuscles(exercise.muscles);
            setMetText(String(exercise.met));
            setBodyweight(exercise.bodyweight);
          } else {
            // unknown id: start empty
          }
        })
        .catch((error) => {
          console.error('[EditExercise.load] get exercises failed', id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // new exercise
    }
  }, [id]);

  // A new exercise's MET follows its type until the person types their own.
  const changeKind = (value: string) => {
    const next = value as ExerciseKind;
    if (!id && metText === String(defaultMet[kind])) {
      setMetText(String(defaultMet[next]));
    } else {
      // keep the typed MET
    }
    setKind(next);
  };

  const met = parseAmount(metText);

  const save = () => {
    if (name.trim().length > 0 && muscles.length > 0 && met > 0) {
      const exercise = { id: id ? id : makeExerciseId(name), name: name.trim(), kind: kind, muscles: muscles, met: met, bodyweight: kind === 'strength' && bodyweight };
      saveCustomExerciseRequest(exercise, false)
        .then(() => {
          notify({ type: 'SUCCESS', message: exercise.name, title: TextCopy.editExercise.saved });
          router.back();
        })
        .catch((error) => {
          console.error('[EditExercise.save] save exercise failed', exercise.id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      notify({ type: 'ERROR', message: TextCopy.editExercise.invalid, title: TextCopy.common.errorTitle });
    }
  };

  const resetToOriginal = () => {
    deleteCustomExerciseRequest(id)
      .then(() => router.back())
      .catch((error) => {
        console.error('[EditExercise.resetToOriginal] delete override failed', id, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const confirmRemove = () => {
    setConfirmOpen(false);
    const bundled = getBundledExercise(id);
    const removeStep = bundled ? saveCustomExerciseRequest(bundled, true) : deleteCustomExerciseRequest(id);
    removeStep
      .then(() => router.back())
      .catch((error) => {
        console.error('[EditExercise.confirmRemove] remove exercise failed', id, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  return (
    <View style={pageStyles.screen}>
      <Stack.Screen options={{ title: id ? TextCopy.editExercise.editTitle : TextCopy.editExercise.newTitle }} />
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        <Card>
          <TextField label={TextCopy.editExercise.name} value={name} onChangeText={setName} autoFocus={!id} />
          <SectionTitle title={TextCopy.editExercise.kind} />
          <ChipGroup options={exerciseKinds} value={kind} onChange={changeKind} />
          {kind === 'strength' ? (
            <View>
              <SectionTitle title={TextCopy.editExercise.load} />
              <ChipGroup options={loadOptions} value={bodyweight ? 'bodyweight' : 'weights'} onChange={(value) => setBodyweight(value === 'bodyweight')} />
            </View>
          ) : null}
          <SectionTitle title={TextCopy.editExercise.muscles} />
          <MultiChipGroup options={muscleGroups} values={muscles} onChange={setMuscles} />
          <TextField label={TextCopy.editExercise.met} value={metText} onChangeText={setMetText} keyboardType="decimal-pad" />
          <Text style={pageStyles.muted}>{TextCopy.editExercise.metHint}</Text>
        </Card>
        <AppButton title={TextCopy.common.save} icon="checkmark" onPress={save} />
        {id && isBundledExercise(id) && hasOverride ? <AppButton title={TextCopy.editExercise.reset} icon="refresh" variant="secondary" onPress={resetToOriginal} /> : null}
        {id ? <AppButton title={TextCopy.editExercise.remove} icon="trash-outline" variant="danger" onPress={() => setConfirmOpen(true)} /> : null}
      </ScrollView>
      <ConfirmDialog
        visible={confirmOpen}
        title={TextCopy.editExercise.removeTitle}
        message={TextCopy.editExercise.removeMessage}
        confirmLabel={TextCopy.editExercise.remove}
        onConfirm={confirmRemove}
        onCancel={() => setConfirmOpen(false)}
      />
    </View>
  );
}
