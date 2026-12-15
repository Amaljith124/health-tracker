// New / edit food page. Editing a bundled food saves the person's version over it (it can be reset);
// removing a bundled food hides it; removing their own food deletes it. Past meal entries are never
// changed because each entry stores its own calories and macros. Macros are optional: empty = unknown.
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import ChipGroup from '../../components/chipGroup/ChipGroup';
import Card from '../../components/card/Card';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useNotification } from '../../contexts/NotificationContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { deleteCustomFoodRequest, getCustomFoodsRequest, saveCustomFoodRequest } from '../../datastore/Datastore';
import { getBundledFood, isBundledFood, makeFoodId, mergeFoods } from '../../datastore/FoodData';
import { calculateCalories, parseAmount } from '../../utils/Calories';
import { customFoodCategory, foodUnits } from '../../constants/data';
import TextCopy from '../../constants/Text';
import makePageStyles from '../../styles/pageStyles';

export default function EditFood() {
  const params = useLocalSearchParams<{ id?: string; name?: string }>();
  const notify = useNotification();
  const pageStyles = useThemedStyles(makePageStyles);
  const id = params.id ? params.id : '';
  const [name, setName] = useState(params.name ? params.name : '');
  const [unit, setUnit] = useState('g');
  const [perText, setPerText] = useState('100');
  const [caloriesText, setCaloriesText] = useState('');
  const [proteinText, setProteinText] = useState('');
  const [carbsText, setCarbsText] = useState('');
  const [fatText, setFatText] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState(customFoodCategory);
  const [hasOverride, setHasOverride] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (id) {
      getCustomFoodsRequest()
        .then((custom) => {
          const food = mergeFoods(custom).find((item) => item.id === id);
          setHasOverride(custom.some((item) => item.id === id));
          if (food) {
            setName(food.name);
            setUnit(food.unit);
            setPerText(String(food.per));
            setCaloriesText(String(food.calories));
            setProteinText(food.protein !== null ? String(food.protein) : '');
            setCarbsText(food.carbs !== null ? String(food.carbs) : '');
            setFatText(food.fat !== null ? String(food.fat) : '');
            setNote(food.unitNote ? food.unitNote : '');
            setCategory(food.category);
          } else {
            // unknown id: start empty
          }
        })
        .catch((error) => {
          console.error('[EditFood.load] get foods failed', id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // new food
    }
  }, [id]);

  const per = parseAmount(perText);
  const calories = parseAmount(caloriesText);
  // an empty macro field means "unknown" (null); anything typed must be a number of 0 or more
  const macroValue = (text: string): number | null => (text.trim().length > 0 ? parseAmount(text) : null);
  const macros = [macroValue(proteinText), macroValue(carbsText), macroValue(fatText)];
  const macrosValid = macros.every((value) => value === null || value >= 0);

  const save = () => {
    if (name.trim().length > 0 && per > 0 && calories >= 0 && caloriesText.trim().length > 0 && macrosValid) {
      const food = {
        id: id ? id : makeFoodId(name),
        name: name.trim(),
        category: category,
        unit: unit,
        per: per,
        calories: calories,
        protein: macros[0],
        carbs: macros[1],
        fat: macros[2],
        unitNote: note.trim(),
      };
      saveCustomFoodRequest(food, false)
        .then(() => {
          notify({ type: 'SUCCESS', message: food.name, title: TextCopy.editFood.saved });
          router.back();
        })
        .catch((error) => {
          console.error('[EditFood.save] save food failed', food.id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      notify({ type: 'ERROR', message: TextCopy.editFood.invalid, title: TextCopy.common.errorTitle });
    }
  };

  const resetToOriginal = () => {
    deleteCustomFoodRequest(id)
      .then(() => router.back())
      .catch((error) => {
        console.error('[EditFood.resetToOriginal] delete override failed', id, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const confirmRemove = () => {
    setConfirmOpen(false);
    const bundled = getBundledFood(id);
    const removeStep = bundled ? saveCustomFoodRequest(bundled, true) : deleteCustomFoodRequest(id);
    removeStep
      .then(() => router.back())
      .catch((error) => {
        console.error('[EditFood.confirmRemove] remove food failed', id, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const exampleAmount = unit === 'g' || unit === 'ml' ? 250 : 2;

  return (
    <View style={pageStyles.screen}>
      <Stack.Screen options={{ title: id ? TextCopy.editFood.editTitle : TextCopy.editFood.newTitle }} />
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        <Card>
          <TextField label={TextCopy.editFood.name} value={name} onChangeText={setName} autoFocus={!id} />
          <SectionTitle title={TextCopy.editFood.unit} />
          <ChipGroup options={foodUnits} value={unit} onChange={setUnit} />
          <View style={pageStyles.row}>
            <View style={pageStyles.flex}>
              <TextField label={TextCopy.editFood.per} value={perText} onChangeText={setPerText} keyboardType="decimal-pad" suffix={unit} />
            </View>
            <View style={pageStyles.flex}>
              <TextField label={TextCopy.editFood.calories} value={caloriesText} onChangeText={setCaloriesText} keyboardType="decimal-pad" suffix={TextCopy.common.kcal} />
            </View>
          </View>
          <SectionTitle title={TextCopy.editFood.macros} />
          <View style={pageStyles.row}>
            <View style={pageStyles.flex}>
              <TextField label={TextCopy.macros.protein} value={proteinText} onChangeText={setProteinText} keyboardType="decimal-pad" suffix={TextCopy.macros.g} />
            </View>
            <View style={pageStyles.flex}>
              <TextField label={TextCopy.macros.carbs} value={carbsText} onChangeText={setCarbsText} keyboardType="decimal-pad" suffix={TextCopy.macros.g} />
            </View>
            <View style={pageStyles.flex}>
              <TextField label={TextCopy.macros.fat} value={fatText} onChangeText={setFatText} keyboardType="decimal-pad" suffix={TextCopy.macros.g} />
            </View>
          </View>
          <Text style={pageStyles.muted}>{TextCopy.editFood.macrosHint}</Text>
          <TextField label={TextCopy.editFood.note} value={note} onChangeText={setNote} />
          {per > 0 && calories >= 0 && caloriesText ? (
            <Text style={pageStyles.muted}>
              {TextCopy.editFood.example}: {exampleAmount} {unit} = {exampleAmount} ÷ {per} × {calories} = {calculateCalories(exampleAmount, per, calories)} {TextCopy.common.kcal}
            </Text>
          ) : null}
        </Card>
        <AppButton title={TextCopy.common.save} icon="checkmark" onPress={save} />
        {id && isBundledFood(id) && hasOverride ? <AppButton title={TextCopy.editFood.reset} icon="refresh" variant="secondary" onPress={resetToOriginal} /> : null}
        {id ? <AppButton title={TextCopy.editFood.remove} icon="trash-outline" variant="danger" onPress={() => setConfirmOpen(true)} /> : null}
      </ScrollView>
      <ConfirmDialog
        visible={confirmOpen}
        title={TextCopy.editFood.removeTitle}
        message={TextCopy.editFood.removeMessage}
        confirmLabel={TextCopy.editFood.remove}
        onConfirm={confirmRemove}
        onCancel={() => setConfirmOpen(false)}
      />
    </View>
  );
}
