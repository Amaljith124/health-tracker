// Workouts page: the exercises logged on the selected day, the muscle groups they worked, total
// minutes and the estimated calories burned (each entry stores its own estimate). Templates (saved
// routines) start in one tap; tapping a template's name edits it.
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import Card from '../../components/card/Card';
import HeroCard from '../../components/heroCard/HeroCard';
import Fab from '../../components/fab/Fab';
import DateSwitcher from '../../components/dateSwitcher/DateSwitcher';
import EntryRow from '../../components/entryRow/EntryRow';
import EmptyState from '../../components/emptyState/EmptyState';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useNotification } from '../../contexts/NotificationContext';
import { deleteWorkoutRequest, getTemplatesRequest, getWorkoutsRequest } from '../../datastore/Datastore';
import PressableScale from '../../components/pressableScale/PressableScale';
import AppButton from '../../components/appButton/AppButton';
import { refreshTodayWidget } from '../../device/HomeWidget';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Workout, WorkoutTemplate } from '../../types/Models';
import useThemedStyles from '../../hooks/useThemedStyles';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './workoutsStyles';
import { describeWorkout, uniqueMuscles } from '../../utils/Workout';

export default function Workouts() {
  const params = useLocalSearchParams<{ date?: string }>();
  const notify = useNotification();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [date, setDate] = useState(params.date ? params.date : todayKey());
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [toDelete, setToDelete] = useState<Workout | null>(null);
  // false until the first load finishes: the screen shows a skeleton instead of a loader
  const [loaded, setLoaded] = useState(false);

  const loadWorkouts = () => {
    Promise.all([getWorkoutsRequest(date), getTemplatesRequest()])
      .then((results) => {
        setLoaded(true);
        setWorkouts(results[0]);
        setTemplates(results[1]);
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

  const totalMinutes = Math.round(workouts.reduce((sum, workout) => sum + workout.durationMin, 0));
  const totalBurned = Math.round(workouts.reduce((sum, workout) => sum + workout.caloriesBurned, 0));
  const muscles = uniqueMuscles(workouts);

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
          stats={[
            { label: TextCopy.workouts.exercises, value: String(workouts.length) },
            { label: TextCopy.workouts.burned, value: TextCopy.workouts.estimate + ' ' + totalBurned },
          ]}
        />
        {muscles.length > 0 ? (
          <Card>
            <SectionTitle title={TextCopy.workouts.musclesToday} />
            <View style={styles.chips}>
              {muscles.map((muscle) => (
                <View key={muscle} style={styles.chip}>
                  <Text style={styles.chipText}>{muscle}</Text>
                </View>
              ))}
            </View>
          </Card>
        ) : null}
        <Card title={TextCopy.templates.title} subtitle={templates.length === 0 ? TextCopy.templates.hint : undefined}>
          {templates.map((template) => (
            <View key={template.id} style={styles.templateRow}>
              <PressableScale style={styles.templateName} onPress={() => router.push({ pathname: '/edit-template', params: { id: String(template.id) } })}>
                <Text style={styles.templateTitle}>{template.name}</Text>
                <Text style={pageStyles.muted}>{template.exerciseIds.length} {TextCopy.templates.exercises}</Text>
              </PressableScale>
              <PressableScale
                style={styles.startButton}
                onColor
                accessibilityLabel={TextCopy.templates.start + ' ' + template.name}
                onPress={() => router.push({ pathname: '/run-template', params: { id: String(template.id), date: date } })}
              >
                <Text style={styles.startText}>{TextCopy.templates.start}</Text>
              </PressableScale>
            </View>
          ))}
          <AppButton title={TextCopy.templates.add} icon="add" variant="ghost" onPress={() => router.push('/edit-template')} />
        </Card>
        <Card>
          {workouts.length === 0 ? <EmptyState icon="barbell-outline" message={TextCopy.workouts.empty} /> : null}
          {workouts.map((workout) => (
            <EntryRow
              key={workout.id}
              title={workout.name}
              detail={describeWorkout(workout)}
              value={Math.round(workout.durationMin) + ' ' + TextCopy.common.min}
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
