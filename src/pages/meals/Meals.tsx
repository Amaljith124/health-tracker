// Meals page (home tab): every meal eaten on the selected day, in time order, with the day's
// calorie total and, right under it, protein against the person's protein target (plus carbs and fat).
// A meal is any eating occasion: a time, an optional name and the foods eaten then;
// there can be as many as needed in a day. Calories were worked out when each food was saved
// (amount / per x calories) and are stored with it, so editing the food list never changes past days.
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import Card from '../../components/card/Card';
import AppButton from '../../components/appButton/AppButton';
import DateSwitcher from '../../components/dateSwitcher/DateSwitcher';
import EntryRow from '../../components/entryRow/EntryRow';
import EmptyState from '../../components/emptyState/EmptyState';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import HeroCard from '../../components/heroCard/HeroCard';
import Fab from '../../components/fab/Fab';
import PressableScale from '../../components/pressableScale/PressableScale';
import ProteinCard from '../../components/proteinCard/ProteinCard';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { deleteMealEntryRequest, getGoalRequest, getMealsForDayRequest, getProteinTargetRequest } from '../../datastore/Datastore';
import { formatGrams } from '../../utils/Calories';
import { goalStatus } from '../../utils/Goal';
import { quickFoodId, unitLabels } from '../../constants/data';
import { refreshTodayWidget } from '../../device/HomeWidget';
import TextCopy from '../../constants/Text';
import { timeToDisplay, todayKey } from '../../utils/Date';
import { CalorieGoal, Meal, MealEntry } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './mealsStyles';

export default function Meals() {
  const params = useLocalSearchParams<{ date?: string }>();
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [date, setDate] = useState(params.date ? params.date : todayKey());
  const [meals, setMeals] = useState<Meal[]>([]);
  const [toDelete, setToDelete] = useState<MealEntry | null>(null);
  // false until the first load finishes: the screen shows a skeleton instead of a loader
  const [loaded, setLoaded] = useState(false);
  const [goal, setGoal] = useState<CalorieGoal | null>(null);
  const [proteinTarget, setProteinTarget] = useState<number | null>(null);

  const loadMeals = () => {
    getMealsForDayRequest(date)
      .then((rows) => {
        setMeals(rows);
        Promise.all([getGoalRequest(), getProteinTargetRequest()])
          .then((saved) => {
            setGoal(saved[0]);
            setProteinTarget(saved[1]);
            setLoaded(true);
          })
          .catch((error) => {
            console.error('[Meals.loadMeals] get goal failed', error);
            setLoaded(true);
          });
      })
      .catch((error) => {
        console.error('[Meals.loadMeals] get meals failed', date, error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const confirmDelete = () => {
    if (toDelete) {
      const id = toDelete.id;
      setToDelete(null);
      deleteMealEntryRequest(id)
        .then(() => {
          refreshTodayWidget();
          loadMeals();
        })
        .catch((error) => {
          console.error('[Meals.confirmDelete] delete entry failed', id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // dialog closed without an entry selected: nothing to delete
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

  // Reload when the tab comes back into view (e.g. after adding a food) or the day changes.
  useFocusEffect(useCallback(() => { loadMeals(); }, [date]));

  const total = meals.reduce((sum, meal) => sum + meal.calories, 0);
  const foodCount = meals.reduce((sum, meal) => sum + meal.entries.length, 0);
  const allEntries = meals.reduce<MealEntry[]>((list, meal) => [...list, ...meal.entries], []);
  const macroTotal = (key: 'protein' | 'carbs' | 'fat'): number => allEntries.reduce((sum, entry) => sum + (entry[key] ? Number(entry[key]) : 0), 0);
  const status = goal ? goalStatus(goal, total) : null;
  let caption = '';
  if (goal && status) {
    if (goal.mode === 'surplus') {
      caption = status.difference > 0 ? status.difference + ' ' + TextCopy.common.kcal + ' ' + TextCopy.goal.toGo : TextCopy.goal.reached;
    } else {
      caption = Math.abs(status.difference) + ' ' + TextCopy.common.kcal + ' ' + (status.difference >= 0 ? TextCopy.goal.left : TextCopy.goal.over);
    }
    caption = caption + '  ·  ' + TextCopy.goal.of + ' ' + goal.target;
  } else {
    // no goal: the hero shows only the total
  }
  const lastMeal = meals.length > 0 ? timeToDisplay(meals[meals.length - 1].time) : '-';

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content}>
        {loaded ? null : <ScreenSkeleton variant="day" />}
        {loaded ? <DateSwitcher date={date} onChange={setDate} /> : null}
        {loaded ? <HeroCard
          label={TextCopy.meals.heroLabel}
          value={String(Math.round(total))}
          unit={TextCopy.common.kcal}
          caption={caption}
          progress={status ? status.progress : undefined}
          warn={status ? !status.good && goal !== null && goal.mode !== 'surplus' : false}
          stats={[
            { label: TextCopy.meals.mealsStat, value: String(meals.length) },
            { label: TextCopy.meals.itemsStat, value: String(foodCount) },
            { label: TextCopy.meals.lastStat, value: lastMeal },
          ]}
        /> : null}
        {loaded ? (
          <ProteinCard
            protein={macroTotal('protein')}
            carbs={macroTotal('carbs')}
            fat={macroTotal('fat')}
            target={proteinTarget}
            missing={allEntries.some((entry) => entry.protein === null)}
            onSetTarget={() => router.push('/profile')}
          />
        ) : null}
        {loaded && meals.length === 0 ? (
          <Card>
            <EmptyState icon="restaurant-outline" message={TextCopy.meals.empty} />
          </Card>
        ) : null}
        {meals.map((meal, index) => (
          <Card key={meal.id}>
            <PressableScale style={styles.mealHeader} onPress={() => router.push({ pathname: '/edit-meal', params: { date: date, mealId: String(meal.id) } })}>
              <View style={styles.timePill}>
                <Ionicons name="time-outline" size={14} color={colors.primaryDark} />
                <Text style={styles.timeText}>{timeToDisplay(meal.time)}</Text>
              </View>
              <Text style={styles.mealName} numberOfLines={1}>
                {meal.name ? meal.name : TextCopy.meals.mealName + ' ' + (index + 1)}
              </Text>
              <Text style={styles.mealTotal}>
                {Math.round(meal.calories)} {TextCopy.common.kcal}
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </PressableScale>
            {meal.entries.length === 0 ? <EmptyState message={TextCopy.meals.noFoods} /> : null}
            {meal.entries.map((entry) => (
              <EntryRow
                key={entry.id}
                title={entry.foodName}
                detail={
                  (entry.foodId === quickFoodId ? TextCopy.quickAdd.detail : entry.amount + ' ' + (unitLabels[entry.unit] ? unitLabels[entry.unit] : entry.unit)) +
                  (entry.protein !== null ? '  ·  ' + formatGrams(entry.protein) + ' ' + TextCopy.macros.g + ' ' + TextCopy.macros.proteinShort : '')
                }
                value={Math.round(entry.calories) + ' ' + TextCopy.common.kcal}
                onDelete={() => setToDelete(entry)}
              />
            ))}
            <AppButton
              title={TextCopy.meals.addFood}
              icon="add"
              variant="secondary"
              onPress={() => router.push({ pathname: '/add-food', params: { date: date, mealId: String(meal.id) } })}
            />
          </Card>
        ))}
      </ScrollView>
      <Fab label={TextCopy.meals.addMeal} icon="add" onPress={() => router.push({ pathname: '/edit-meal', params: { date: date } })} />
      <ConfirmDialog
        visible={toDelete !== null}
        title={TextCopy.meals.deleteEntryTitle}
        message={TextCopy.meals.deleteEntryMessage}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}
