// Add food page (opened from a meal): search the food list (bundled + the person's own foods), pick a
// food, type the amount eaten and see the calories and macros before saving. Calories = amount / per x
// calories, and the same for protein, carbs and fat (utils/Calories.ts). A food that is missing can be created from here; it is saved to the person's
// food list and appears in this search from then on. "Quick add calories" logs a one-off item with just a
// name and a guessed calorie number (QuickAddForm), without adding it to the food list.
import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { motion } from '../../styles/theme';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import EmptyState from '../../components/emptyState/EmptyState';
import PressableScale from '../../components/pressableScale/PressableScale';
import Card from '../../components/card/Card';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { addMealEntryRequest, getFoodsRequest } from '../../datastore/Datastore';
import { searchFoods } from '../../datastore/FoodData';
import { calculateCalories, calculateMacro, formatGrams, parseAmount } from '../../utils/Calories';
import MacroRow from '../../components/macroRow/MacroRow';
import QuickAddForm from '../../components/quickAddForm/QuickAddForm';
import { quickFoodId, quickUnit, unitLabels } from '../../constants/data';
import { refreshTodayWidget } from '../../device/HomeWidget';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Food } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './addFoodStyles';

export default function AddFood() {
  const params = useLocalSearchParams<{ date?: string; mealId?: string }>();
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [foods, setFoods] = useState<Food[]>([]);
  // false until the food list has loaded once: the list shows a skeleton meanwhile
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [food, setFood] = useState<Food | null>(null);
  const [amountText, setAmountText] = useState('');
  // true while the quick-add form is open
  const [quick, setQuick] = useState(false);
  const date = params.date ? params.date : todayKey();
  const mealId = Number(params.mealId);

  const amount = parseAmount(amountText);
  const calories = food && amount > 0 ? calculateCalories(amount, food.per, food.calories) : 0;
  const protein = food ? calculateMacro(amount > 0 ? amount : 0, food.per, food.protein) : null;
  const carbs = food ? calculateMacro(amount > 0 ? amount : 0, food.per, food.carbs) : null;
  const fat = food ? calculateMacro(amount > 0 ? amount : 0, food.per, food.fat) : null;

  const loadFoods = () => {
    getFoodsRequest()
      .then((rows) => {
        setLoaded(true);
        setFoods(rows);
      })
      .catch((error) => {
        console.error('[AddFood.loadFoods] get foods failed', error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  // Reloads when coming back from creating a food, so the new food is in the list straight away.
  useFocusEffect(useCallback(() => { loadFoods(); }, []));

  // About 13,500 foods: search only when the text or the list changes, not on every render.
  const results = useMemo(() => searchFoods(foods, query), [foods, query]);

  const pickFood = (picked: Food) => {
    setFood(picked);
    setAmountText(String(picked.per === 100 ? 100 : 1));
  };

  const save = () => {
    if (food && amount > 0) {
      addMealEntryRequest({ mealId: mealId, date: date, foodId: food.id, foodName: food.name, amount: amount, unit: food.unit, calories: calories, protein: protein, carbs: carbs, fat: fat })
        .then((message) => {
          refreshTodayWidget();
          notify({
            type: 'SUCCESS',
            message: food.name + ', ' + calories + ' ' + TextCopy.common.kcal + (protein !== null ? ', ' + formatGrams(protein) + ' ' + TextCopy.macros.g + ' ' + TextCopy.macros.proteinShort : ''),
            title: message,
          });
          router.back();
        })
        .catch((error) => {
          console.error('[AddFood.save] add entry failed', mealId, food.id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else if (food) {
      notify({ type: 'ERROR', message: TextCopy.addFood.invalidAmount, title: TextCopy.common.errorTitle });
    } else {
      notify({ type: 'INFO', message: TextCopy.addFood.pickFood, title: TextCopy.addFood.title });
    }
  };

  // A one-off item: amount 1 of nothing in the food list, with the typed calories (and protein if given).
  const saveQuick = (name: string, quickCalories: number, quickProtein: number | null) => {
    addMealEntryRequest({ mealId: mealId, date: date, foodId: quickFoodId, foodName: name, amount: 1, unit: quickUnit, calories: quickCalories, protein: quickProtein, carbs: null, fat: null })
      .then((message) => {
        refreshTodayWidget();
        notify({ type: 'SUCCESS', message: name + ', ' + quickCalories + ' ' + TextCopy.common.kcal, title: message });
        router.back();
      })
      .catch((error) => {
        console.error('[AddFood.saveQuick] add quick entry failed', mealId, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  if (quick) {
    return (
      <View style={[pageStyles.screen, pageStyles.content]}>
        <QuickAddForm initialName={query.trim()} onSave={saveQuick} onCancel={() => setQuick(false)} />
      </View>
    );
  } else if (food) {
    const unit = unitLabels[food.unit] ? unitLabels[food.unit] : food.unit;
    return (
      <View style={[pageStyles.screen, pageStyles.content]}>
        <Animated.View entering={FadeIn.duration(motion.enter)}>
          <Card>
            <Text style={styles.selectedName}>{food.name}</Text>
            <Text style={pageStyles.muted}>
              {food.calories} {TextCopy.common.kcal}
              {food.protein !== null ? ' · ' + formatGrams(food.protein) + ' ' + TextCopy.macros.g + ' ' + TextCopy.macros.proteinShort : ''} {TextCopy.addFood.per} {food.per} {unit}
              {food.unitNote ? ' · ' + food.unitNote : ''}
            </Text>
            <View style={pageStyles.spacer} />
            <TextField label={TextCopy.addFood.amount} value={amountText} onChangeText={setAmountText} keyboardType="decimal-pad" autoFocus suffix={unit} />
            <View style={styles.result}>
              <Text style={styles.resultLabel}>{TextCopy.addFood.calories}</Text>
              <Text style={styles.resultValue}>
                {calories} {TextCopy.common.kcal}
              </Text>
              <Text style={pageStyles.muted}>
                {amount > 0 ? amount : 0} ÷ {food.per} × {food.calories}
              </Text>
            </View>
            <MacroRow protein={protein} carbs={carbs} fat={fat} />
            {food.protein === null ? <Text style={[pageStyles.muted, styles.macroNote]}>{TextCopy.macros.noMacros}</Text> : null}
          </Card>
          <AppButton title={TextCopy.common.save} icon="checkmark" onPress={save} />
          <AppButton title={TextCopy.common.cancel} variant="ghost" onPress={() => setFood(null)} />
        </Animated.View>
      </View>
    );
  } else {
    return (
      <View style={[pageStyles.screen, styles.listScreen]}>
        <TextField label={TextCopy.addFood.title} value={query} onChangeText={setQuery} placeholder={TextCopy.addFood.search} autoFocus />
        {loaded ? null : <ScreenSkeleton variant="list" />}
        <FlatList
          data={loaded ? results : []}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={loaded ? <EmptyState message={TextCopy.addFood.noResults} /> : undefined}
          ListHeaderComponent={loaded ? (
            <View>
              <PressableScale style={styles.createRow} onPress={() => setQuick(true)}>
                <Ionicons name="flash-outline" size={24} color={colors.primary} />
                <View style={pageStyles.flex}>
                  <Text style={styles.createTitle}>{TextCopy.quickAdd.row}</Text>
                  <Text style={pageStyles.muted}>{TextCopy.quickAdd.rowHint}</Text>
                </View>
              </PressableScale>
              <PressableScale style={styles.createRow} onPress={() => router.push({ pathname: '/edit-food', params: { name: query.trim() } })}>
                <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
                <View style={pageStyles.flex}>
                  <Text style={styles.createTitle}>
                    {query.trim() ? TextCopy.addFood.createNamed + ' "' + query.trim() + '"' : TextCopy.addFood.createFood}
                  </Text>
                  <Text style={pageStyles.muted}>{TextCopy.addFood.createHint}</Text>
                </View>
              </PressableScale>
            </View>
          ) : undefined}
          renderItem={({ item }) => (
            <View>
              <PressableScale style={styles.foodRow} onPress={() => pickFood(item)}>
                <View style={pageStyles.flex}>
                  <Text style={styles.foodName}>{item.name}</Text>
                  <Text style={pageStyles.muted} numberOfLines={1}>
                    {item.calories} {TextCopy.common.kcal}
                    {item.protein !== null ? ' · ' + formatGrams(item.protein) + ' ' + TextCopy.macros.g + ' ' + TextCopy.macros.proteinShort : ''} / {item.per}{' '}
                    {unitLabels[item.unit] ? unitLabels[item.unit] : item.unit}
                    {item.unitNote ? ' · ' + item.unitNote : ''}
                  </Text>
                </View>
                <Ionicons name="add-circle" size={24} color={colors.primary} />
              </PressableScale>
            </View>
          )}
        />
      </View>
    );
  }
}
