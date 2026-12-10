// Calendar page: a month view where each day shows how many calories were logged, with dots for
// a workout and a weigh-in. Tapping a day shows its details and links to that day's meals and workouts.
import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { motion } from '../../styles/theme';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import Card from '../../components/card/Card';
import AppButton from '../../components/appButton/AppButton';
import EmptyState from '../../components/emptyState/EmptyState';
import StatTile from '../../components/statTile/StatTile';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { getDaySummariesRequest } from '../../datastore/Datastore';
import { weekDayLetters } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { addMonths, dateToShow, fromDateKey, monthGrid, monthRange, monthTitle, todayKey } from '../../utils/Date';
import { DaySummary } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './calendarStyles';

export default function Calendar() {
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const today = todayKey();
  const [month, setMonth] = useState(today);
  const [selected, setSelected] = useState(today);
  const [summaries, setSummaries] = useState<Record<string, DaySummary>>({});
  // false until the first load finishes: the screen shows a skeleton instead of a loader
  const [loaded, setLoaded] = useState(false);

  const loadMonth = () => {
    const range = monthRange(month);
    getDaySummariesRequest(range.from, range.to)
      .then((rows) => {
        const byDate: Record<string, DaySummary> = {};
        rows.forEach((row) => {
          byDate[row.date] = row;
        });
        setSummaries(byDate);
        setLoaded(true);
      })
      .catch((error) => {
        console.error('[Calendar.loadMonth] get summaries failed', month, error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  useFocusEffect(useCallback(() => { loadMonth(); }, [month]));

  const changeMonth = (step: number) => {
    const next = addMonths(month, step);
    setMonth(next);
    setSelected(monthRange(next).from <= today && today <= monthRange(next).to ? today : next);
  };

  const day = summaries[selected];
  const weeks = monthGrid(month);
  const isFutureMonth = monthRange(addMonths(month, 1)).from > today;

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content}>
        {loaded ? (
          <View>
        <Card>
          <View style={styles.monthRow}>
            <Pressable style={styles.arrow} onPress={() => changeMonth(-1)} hitSlop={10}>
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </Pressable>
            <Animated.Text key={month} entering={FadeIn.duration(motion.fast)} style={styles.monthTitle}>
              {monthTitle(month)}
            </Animated.Text>
            <Pressable style={[styles.arrow, isFutureMonth ? styles.arrowDisabled : null]} onPress={() => changeMonth(1)} hitSlop={10} disabled={isFutureMonth}>
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </Pressable>
          </View>
          <View style={styles.week}>
            {weekDayLetters.map((letter, index) => (
              <Text key={index} style={styles.weekDay}>{letter}</Text>
            ))}
          </View>
          <Animated.View key={month} entering={FadeIn.duration(motion.fast)}>
            {weeks.map((week, weekIndex) => (
              <View key={weekIndex} style={styles.week}>
                {week.map((cell, cellIndex) => {
                  if (cell) {
                    const summary = summaries[cell];
                    const isSelected = cell === selected;
                    const isToday = cell === today;
                    const isFuture = cell > today;
                    return (
                      <Pressable key={cellIndex} style={styles.cell} onPress={() => setSelected(cell)} disabled={isFuture}>
                        <View style={[styles.dayCircle, isToday ? styles.today : null, isSelected ? styles.selected : null]}>
                          <Text style={[styles.dayNumber, isFuture ? styles.future : null, isSelected ? styles.selectedText : null]}>
                            {fromDateKey(cell).getDate()}
                          </Text>
                        </View>
                        <Text style={styles.cellKcal} numberOfLines={1}>
                          {summary && summary.calories > 0 ? Math.round(summary.calories) : ' '}
                        </Text>
                        <View style={styles.dots}>
                          {summary && summary.calories > 0 ? <View style={[styles.dot, { backgroundColor: colors.chartFood }]} /> : null}
                          {summary && summary.workoutMin > 0 ? <View style={[styles.dot, { backgroundColor: colors.chartWorkout }]} /> : null}
                          {summary && summary.weightKg ? <View style={[styles.dot, { backgroundColor: colors.chartWeight }]} /> : null}
                        </View>
                      </Pressable>
                    );
                  } else {
                    return <View key={cellIndex} style={styles.cell} />;
                  }
                })}
              </View>
            ))}
          </Animated.View>
          <View style={styles.legend}>
            <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: colors.chartFood }]} /><Text style={pageStyles.muted}>{TextCopy.calendar.legendFood}</Text></View>
            <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: colors.chartWorkout }]} /><Text style={pageStyles.muted}>{TextCopy.calendar.legendWorkout}</Text></View>
            <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: colors.chartWeight }]} /><Text style={pageStyles.muted}>{TextCopy.calendar.legendWeight}</Text></View>
          </View>
        </Card>
        <Animated.View key={selected} entering={FadeIn.duration(motion.fast)}>
          <Text style={styles.dayTitle}>{selected === today ? TextCopy.common.today : dateToShow(selected)}</Text>
          {day ? (
            <View>
              <View style={styles.tiles}>
                <StatTile icon="flame-outline" label={TextCopy.calendar.calories} value={String(Math.round(day.calories))} />
                <StatTile icon="restaurant-outline" label={TextCopy.calendar.meals} value={String(day.meals)} />
              </View>
              <View style={styles.tiles}>
                <StatTile icon="barbell-outline" label={TextCopy.calendar.workout} value={day.workoutMin + ' ' + TextCopy.common.min} />
                <StatTile icon="scale-outline" label={TextCopy.calendar.weight} value={day.weightKg ? day.weightKg + ' ' + TextCopy.common.kg : '-'} />
              </View>
              {day.muscles.length > 0 ? (
                <Card title={TextCopy.calendar.muscles}>
                  <Text style={pageStyles.body}>{day.muscles.join(' · ')}</Text>
                </Card>
              ) : null}
            </View>
          ) : (
            <Card>
              <EmptyState icon="calendar-outline" message={TextCopy.calendar.noData} />
            </Card>
          )}
          <View style={pageStyles.row}>
            <View style={pageStyles.flex}>
              <AppButton title={TextCopy.calendar.openMeals} icon="restaurant-outline" variant="secondary" onPress={() => router.navigate({ pathname: '/', params: { date: selected } })} />
            </View>
            <View style={pageStyles.flex}>
              <AppButton title={TextCopy.calendar.openWorkouts} icon="barbell-outline" variant="secondary" onPress={() => router.navigate({ pathname: '/workouts', params: { date: selected } })} />
            </View>
          </View>
        </Animated.View>
          </View>
        ) : (
          <ScreenSkeleton variant="calendar" />
        )}
      </ScrollView>
    </View>
  );
}
