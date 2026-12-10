// Workouts page: the workouts logged on the selected day and the day's total minutes.
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import Card from '../../components/card/Card';
import HeroCard from '../../components/heroCard/HeroCard';
import Fab from '../../components/fab/Fab';
import DateSwitcher from '../../components/dateSwitcher/DateSwitcher';
import EntryRow from '../../components/entryRow/EntryRow';
import EmptyState from '../../components/emptyState/EmptyState';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useNotification } from '../../contexts/NotificationContext';
import { deleteWorkoutRequest, getWorkoutsRequest } from '../../datastore/Datastore';
import { refreshTodayWidget } from '../../device/HomeWidget';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Workout } from '../../types/Models';
import useThemedStyles from '../../hooks/useThemedStyles';
import makePageStyles from '../../styles/pageStyles';

export default function Workouts() {
  const params = useLocalSearchParams<{ date?: string }>();
  const notify = useNotification();
  const pageStyles = useThemedStyles(makePageStyles);
  const [date, setDate] = useState(params.date ? params.date : todayKey());
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [toDelete, setToDelete] = useState<Workout | null>(null);
  // false until the first load finishes: the screen shows a skeleton instead of a loader
  const [loaded, setLoaded] = useState(false);

  const loadWorkouts = () => {
    getWorkoutsRequest(date)
      .then((rows) => {
        setLoaded(true);
        setWorkouts(rows);
      })
      .catch((error) => {
        console.error('[Workouts.loadWorkouts] get workouts failed', date, error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const confirmDelete = () => {
    if (toDelete) {
      const id = toDelete.id;
      setToDelete(null);
      deleteWorkoutRequest(id)
        .then((message) => {
          refreshTodayWidget();
          notify({ type: 'SUCCESS', message: message, title: TextCopy.workouts.deleted });
          loadWorkouts();
        })
        .catch((error) => {
          console.error('[Workouts.confirmDelete] delete failed', id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // dialog closed without a workout selected: nothing to delete
    }
  };

  // Opening a day from the calendar passes it in the route.
  useEffect(() => {
    if (params.date) {
      setDate(params.date);
    } else {
      // opened from the tab bar: keep the current day
    }
  }, [params.date]);

  useFocusEffect(useCallback(() => { loadWorkouts(); }, [date]));

  const totalMinutes = workouts.reduce((sum, workout) => sum + workout.durationMin, 0);

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content}>
        {loaded ? (
          <View>
        <DateSwitcher date={date} onChange={setDate} />
        <HeroCard
          label={TextCopy.workouts.heroLabel}
          value={String(totalMinutes)}
          unit={TextCopy.common.min}
          stats={[{ label: TextCopy.workouts.sessions, value: String(workouts.length) }]}
        />
        <Card>
          {workouts.length === 0 ? <EmptyState icon="barbell-outline" message={TextCopy.workouts.empty} /> : null}
          {workouts.map((workout) => (
            <EntryRow
              key={workout.id}
              title={workout.name}
              detail={workout.notes}
              value={workout.durationMin + ' ' + TextCopy.common.min}
              onDelete={() => setToDelete(workout)}
            />
          ))}
        </Card>
          </View>
        ) : (
          <ScreenSkeleton variant="day" />
        )}
      </ScrollView>
      <Fab label={TextCopy.workouts.add} icon="add" onPress={() => router.push({ pathname: '/add-workout', params: { date: date } })} />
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
