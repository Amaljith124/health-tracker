// Workouts page: the workouts logged on the selected day and the day's total minutes.
import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Card from '../../components/card/Card';
import AppButton from '../../components/appButton/AppButton';
import DateSwitcher from '../../components/dateSwitcher/DateSwitcher';
import EntryRow from '../../components/entryRow/EntryRow';
import EmptyState from '../../components/emptyState/EmptyState';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useLoader } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { deleteWorkoutRequest, getWorkoutsRequest } from '../../datastore/Datastore';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Workout } from '../../types/Models';
import pageStyles from '../../styles/pageStyles';

export default function Workouts() {
  const { showLoader, hideLoader } = useLoader();
  const notify = useNotification();
  const [date, setDate] = useState(todayKey());
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [toDelete, setToDelete] = useState<Workout | null>(null);

  const loadWorkouts = () => {
    showLoader();
    getWorkoutsRequest(date)
      .then((rows) => {
        hideLoader();
        setWorkouts(rows);
      })
      .catch((error) => {
        console.error('[Workouts.loadWorkouts] get workouts failed', date, error);
        hideLoader();
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const confirmDelete = () => {
    if (toDelete) {
      const id = toDelete.id;
      setToDelete(null);
      showLoader();
      deleteWorkoutRequest(id)
        .then((message) => {
          hideLoader();
          notify({ type: 'SUCCESS', message: message, title: TextCopy.workouts.deleted });
          loadWorkouts();
        })
        .catch((error) => {
          console.error('[Workouts.confirmDelete] delete failed', id, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // dialog closed without a workout selected: nothing to delete
    }
  };

  useFocusEffect(useCallback(() => { loadWorkouts(); }, [date]));

  const totalMinutes = workouts.reduce((sum, workout) => sum + workout.durationMin, 0);

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content}>
        <DateSwitcher date={date} onChange={setDate} />
        <Card>
          <Text style={pageStyles.muted}>{TextCopy.workouts.total}</Text>
          <Text style={pageStyles.bigNumber}>
            {totalMinutes} {TextCopy.common.min}
          </Text>
        </Card>
        <Card>
          {workouts.length === 0 ? <EmptyState message={TextCopy.workouts.empty} /> : null}
          {workouts.map((workout) => (
            <EntryRow
              key={workout.id}
              title={workout.name}
              detail={workout.notes}
              value={workout.durationMin + ' ' + TextCopy.common.min}
              onDelete={() => setToDelete(workout)}
            />
          ))}
          <AppButton title={TextCopy.workouts.add} onPress={() => router.push({ pathname: '/add-workout', params: { date: date } })} />
        </Card>
      </ScrollView>
      <ConfirmDialog
        visible={toDelete !== null}
        title={TextCopy.workouts.deleteTitle}
        message={TextCopy.workouts.deleteMessage}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}
