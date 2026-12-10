// Add food page (opened from Meals): search the bundled food list, pick a food, type the amount
// eaten and see the calories before saving. Calories = amount / per x calories (utils/Calories.ts).
import React, { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import ChipGroup from '../../components/chipGroup/ChipGroup';
import EmptyState from '../../components/emptyState/EmptyState';
import { useLoader } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { addMealEntryRequest } from '../../datastore/Datastore';
import { searchFoods } from '../../datastore/FoodData';
import { calculateCalories, parseAmount } from '../../utils/Calories';
import { mealTypes, unitLabels } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { Food } from '../../types/Models';
import pageStyles from '../../styles/pageStyles';
import styles from './addFoodStyles';

export default function AddFood() {
  const params = useLocalSearchParams<{ date?: string; meal?: string }>();
  const { showLoader, hideLoader } = useLoader();
  const notify = useNotification();
  const [query, setQuery] = useState('');
  const [food, setFood] = useState<Food | null>(null);
  const [amountText, setAmountText] = useState('');
  const [meal, setMeal] = useState(params.meal ? params.meal : mealTypes[0].value);
  const date = params.date ? params.date : todayKey();

  const amount = parseAmount(amountText);
  const calories = food && amount > 0 ? calculateCalories(amount, food.per, food.calories) : 0;

  const pickFood = (picked: Food) => {
    setFood(picked);
    setAmountText(String(picked.per === 100 ? 100 : 1));
  };

  const save = () => {
    if (food && amount > 0) {
      showLoader();
      addMealEntryRequest({
        date: date,
        mealType: meal,
        foodId: food.id,
        foodName: food.name,
        amount: amount,
        unit: food.unit,
        calories: calories,
      })
        .then((message) => {
          hideLoader();
          notify({ type: 'SUCCESS', message: food.name + ', ' + calories + ' ' + TextCopy.common.kcal, title: message });
          router.back();
        })
        .catch((error) => {
          console.error('[AddFood.save] add entry failed', food.id, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else if (food) {
      notify({ type: 'ERROR', message: TextCopy.addFood.invalidAmount, title: TextCopy.common.errorTitle });
    } else {
      notify({ type: 'INFO', message: TextCopy.addFood.pickFood, title: TextCopy.addFood.title });
    }
  };

  if (food) {
    const unit = unitLabels[food.unit] ? unitLabels[food.unit] : food.unit;
    return (
      <View style={[pageStyles.screen, pageStyles.content]}>
        <Pressable onPress={() => setFood(null)}>
          <Text style={styles.selectedName}>{food.name}</Text>
          <Text style={pageStyles.muted}>
            {food.calories} {TextCopy.common.kcal} {TextCopy.addFood.per} {food.per} {unit}
            {food.unitNote ? ' (' + food.unitNote + ')' : ''}
          </Text>
        </Pressable>
        <View style={styles.spacer} />
        <TextField label={TextCopy.addFood.amount + ' (' + unit + ')'} value={amountText} onChangeText={setAmountText} keyboardType="decimal-pad" autoFocus />
        <Text style={pageStyles.sectionLabel}>{TextCopy.addFood.meal}</Text>
        <ChipGroup options={mealTypes} value={meal} onChange={setMeal} />
        <Text style={pageStyles.sectionLabel}>{TextCopy.addFood.calories}</Text>
        <Text style={pageStyles.bigNumber}>
          {calories} {TextCopy.common.kcal}
        </Text>
        <Text style={pageStyles.muted}>
          {amount > 0 ? amount : 0} / {food.per} x {food.calories}
        </Text>
        <View style={styles.spacer} />
        <AppButton title={TextCopy.common.save} onPress={save} />
        <AppButton title={TextCopy.common.cancel} variant="secondary" onPress={() => setFood(null)} />
      </View>
    );
  } else {
    const results = searchFoods(query);
    return (
      <View style={[pageStyles.screen, pageStyles.content]}>
        <TextField label={TextCopy.addFood.title} value={query} onChangeText={setQuery} placeholder={TextCopy.addFood.search} autoFocus />
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<EmptyState message={TextCopy.addFood.noResults} />}
          renderItem={({ item }) => (
            <Pressable style={styles.foodRow} onPress={() => pickFood(item)}>
              <Text style={styles.foodName}>{item.name}</Text>
              <Text style={pageStyles.muted}>
                {item.calories} {TextCopy.common.kcal} / {item.per} {unitLabels[item.unit] ? unitLabels[item.unit] : item.unit}
                {item.unitNote ? ' · ' + item.unitNote : ''}
              </Text>
            </Pressable>
          )}
        />
      </View>
    );
  }
}
