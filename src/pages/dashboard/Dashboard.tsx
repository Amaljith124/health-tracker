// Dashboard page: the last 30 days at a glance.
// - workout days and average calories as headline numbers
// - weight trend (from the weight history on the Profile page)
// - calories per day and the most eaten foods (food habits)
// - workout minutes per day (consistency); days without a workout show as gaps
// - muscles this week: on how many of the last 7 days each muscle group was trained
import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import Card from '../../components/card/Card';
import EmptyState from '../../components/emptyState/EmptyState';
import StatTile from '../../components/statTile/StatTile';
import DayBarChart from '../../components/dayBarChart/DayBarChart';
import WeightLineChart from '../../components/weightLineChart/WeightLineChart';
import { useNotification } from '../../contexts/NotificationContext';
import {
  getDailyCaloriesRequest,
  getDailyWorkoutMinutesRequest,
  getTopFoodsRequest,
  getGoalRequest,
  getMuscleCountsRequest,
  getWeightTrendRequest,
} from '../../datastore/Datastore';
import { dashboardDays, muscleWeekDays } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { addDays, daysBetween, todayKey } from '../../utils/Date';
import { CalorieGoal, DayValue, FoodCount, MuscleCount } from '../../types/Models';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './dashboardStyles';

// Every day in the range gets a value (0 when nothing was logged) so gaps show on the chart.
const fillDays = (from: string, to: string, rows: DayValue[]): DayValue[] =>
  daysBetween(from, to).map((date) => {
    const row = rows.find((item) => item.date === date);
    return { date: date, value: row ? row.value : 0 };
  });

export default function Dashboard() {
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [calories, setCalories] = useState<DayValue[]>([]);
  const [workouts, setWorkouts] = useState<DayValue[]>([]);
  const [weights, setWeights] = useState<DayValue[]>([]);
  const [topFoods, setTopFoods] = useState<FoodCount[]>([]);
  // false until the first load finishes: the screen shows a skeleton instead of a loader
  const [loaded, setLoaded] = useState(false);
  const [goal, setGoal] = useState<CalorieGoal | null>(null);
  const [muscleWeek, setMuscleWeek] = useState<MuscleCount[]>([]);

  const loadDashboard = () => {
    const to = todayKey();
    const from = addDays(to, -(dashboardDays - 1));
    Promise.all([
      getDailyCaloriesRequest(from, to),
      getDailyWorkoutMinutesRequest(from, to),
      getWeightTrendRequest(from, to),
      getTopFoodsRequest(from, to),
      getGoalRequest(),
      getMuscleCountsRequest(addDays(to, -(muscleWeekDays - 1)), to),
    ])
      .then((results) => {
        setLoaded(true);
        setCalories(fillDays(from, to, results[0]));
        setWorkouts(fillDays(from, to, results[1]));
        setWeights(results[2]);
        setTopFoods(results[3]);
        setGoal(results[4]);
        setMuscleWeek(results[5]);
      })
      .catch((error) => {
        console.error('[Dashboard.loadDashboard] load failed', from, to, error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  useFocusEffect(useCallback(() => { loadDashboard(); }, []));

  const loggedDays = calories.filter((day) => day.value > 0);
  const avgCalories = loggedDays.length > 0 ? Math.round(loggedDays.reduce((sum, day) => sum + day.value, 0) / loggedDays.length) : 0;
  const workoutDays = workouts.filter((day) => day.value > 0).length;

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content}>
        {loaded ? (
          <View>
        <Text style={pageStyles.muted}>{TextCopy.dashboard.lastDays}</Text>
        <View style={styles.tiles}>
          <StatTile icon="flame-outline" label={TextCopy.dashboard.avgCalories} value={avgCalories > 0 ? String(avgCalories) : '-'} />
          <StatTile icon="barbell-outline" label={TextCopy.dashboard.workoutDays} value={workoutDays + ' / ' + dashboardDays} />
        </View>
        <Card title={TextCopy.dashboard.weightTrend} subtitle={TextCopy.common.kg}>
          {weights.length >= 2 ? <WeightLineChart points={weights} /> : <EmptyState message={TextCopy.dashboard.noData} />}
        </Card>
        <Card title={TextCopy.dashboard.calories} subtitle={TextCopy.common.kcal}>
          {loggedDays.length > 0 ? (
            <DayBarChart days={calories} color={colors.chartFood} unit={TextCopy.common.kcal} goal={goal ? goal.target : undefined} goalLabel={TextCopy.goal.goalLine} />
          ) : (
            <EmptyState message={TextCopy.dashboard.noData} />
          )}
        </Card>
        <Card title={TextCopy.dashboard.topFoods}>
          {topFoods.length === 0 ? <EmptyState message={TextCopy.dashboard.noData} /> : null}
          {topFoods.map((food) => (
            <View key={food.foodName} style={styles.foodRow}>
              <Text style={styles.foodName}>{food.foodName}</Text>
              <Text style={pageStyles.muted}>
                {food.times} {TextCopy.dashboard.times} · {Math.round(food.calories)} {TextCopy.common.kcal}
              </Text>
            </View>
          ))}
        </Card>
        <Card title={TextCopy.dashboard.workouts} subtitle={TextCopy.common.min}>
          {workoutDays > 0 ? (
            <DayBarChart days={workouts} color={colors.chartWorkout} unit={TextCopy.common.min} />
          ) : (
            <EmptyState message={TextCopy.dashboard.noData} />
          )}
        </Card>
        <Card title={TextCopy.dashboard.musclesWeek} subtitle={TextCopy.dashboard.musclesWeekHint}>
          {muscleWeek.length === 0 ? <EmptyState message={TextCopy.dashboard.noData} /> : null}
          {muscleWeek.map((item) => (
            <View key={item.muscle} style={styles.muscleRow}>
              <Text style={styles.muscleName}>{item.muscle}</Text>
              <View style={styles.muscleTrack}>
                <View style={[styles.muscleFill, { flex: item.days, backgroundColor: colors.chartWorkout }]} />
                <View style={{ flex: Math.max(muscleWeekDays - item.days, 0) }} />
              </View>
              <Text style={styles.muscleDays}>
                {item.days} {item.days === 1 ? TextCopy.dashboard.day : TextCopy.dashboard.days}
              </Text>
            </View>
          ))}
        </Card>
          </View>
        ) : (
          <ScreenSkeleton variant="cards" />
        )}
      </ScrollView>
    </View>
  );
}
