// Add workout page (opened from Workouts): activity, minutes and optional notes for the chosen day.
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import ChipGroup from '../../components/chipGroup/ChipGroup';
import { useLoader } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { addWorkoutRequest } from '../../datastore/Datastore';
import { workoutTypes } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { parseAmount } from '../../utils/Calories';
import { todayKey } from '../../utils/Date';
import pageStyles from '../../styles/pageStyles';

export default function AddWorkout() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { showLoader, hideLoader } = useLoader();
  const notify = useNotification();
  const [type, setType] = useState(workoutTypes[0].value);
  const [customName, setCustomName] = useState('');
  const [durationText, setDurationText] = useState('');
  const [notes, setNotes] = useState('');
  const date = params.date ? params.date : todayKey();

  const save = () => {
    const duration = parseAmount(durationText);
    const name = type === 'Other' ? customName.trim() : type;
    if (!(duration > 0)) {
      notify({ type: 'ERROR', message: TextCopy.addWorkout.invalidDuration, title: TextCopy.common.errorTitle });
    } else if (name.length === 0) {
      notify({ type: 'ERROR', message: TextCopy.addWorkout.invalidName, title: TextCopy.common.errorTitle });
    } else {
      showLoader();
      addWorkoutRequest({ date: date, name: name, durationMin: duration, notes: notes.trim() })
        .then((message) => {
          hideLoader();
          notify({ type: 'SUCCESS', message: name + ', ' + duration + ' ' + TextCopy.common.min, title: message });
          router.back();
        })
        .catch((error) => {
          console.error('[AddWorkout.save] add workout failed', name, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    }
  };

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        <Text style={pageStyles.sectionLabel}>{TextCopy.addWorkout.type}</Text>
        <ChipGroup options={workoutTypes} value={type} onChange={setType} />
        {type === 'Other' ? <TextField label={TextCopy.addWorkout.customName} value={customName} onChangeText={setCustomName} /> : null}
        <TextField label={TextCopy.addWorkout.duration} value={durationText} onChangeText={setDurationText} keyboardType="number-pad" />
        <TextField label={TextCopy.addWorkout.notes} value={notes} onChangeText={setNotes} />
        <AppButton title={TextCopy.common.save} onPress={save} />
        <AppButton title={TextCopy.common.cancel} variant="secondary" onPress={() => router.back()} />
      </ScrollView>
    </View>
  );
}
