// Meals page (home tab): what the person ate on the selected day, grouped by meal, with the
// day's calorie total. Calories were worked out when each entry was saved (amount / per x calories)
// and are stored with the entry, so editing foods.json later never changes past days.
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
import { deleteMealEntryRequest, getMealEntriesRequest } from '../../datastore/Datastore';
import { mealTypes, unitLabels } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { todayKey } from '../../utils/Date';
import { MealEntry } from '../../types/Models';
import pageStyles from '../../styles/pageStyles';
import styles from './mealsStyles';

export default function Meals() {
  const { showLoader, hideLoader } = useLoader();
  const notify = useNotification();
  const [date, setDate] = useState(todayKey());
  const [entries, setEntries] = useState<MealEntry[]>([]);
  const [toDelete, setToDelete] = useState<MealEntry | null>(null);

  const loadEntries = () => {
    showLoader();
    getMealEntriesRequest(date)
      .then((rows) => {
        hideLoader();
        setEntries(rows);
      })
      .catch((error) => {
        console.error('[Meals.loadEntries] get entries failed', date, error);
        hideLoader();
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const confirmDelete = () => {
    if (toDelete) {
      const id = toDelete.id;
      setToDelete(null);
      showLoader();
      deleteMealEntryRequest(id)
        .then((message) => {
          hideLoader();
          notify({ type: 'SUCCESS', message: message, title: TextCopy.meals.deleted });
          loadEntries();
        })
        .catch((error) => {
          console.error('[Meals.confirmDelete] delete failed', id, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // dialog closed without an entry selected: nothing to delete
    }
  };

  // Reload when the tab comes back into view (e.g. after adding a food) or the day changes.
  useFocusEffect(useCallback(() => { loadEntries(); }, [date]));

  const total = entries.reduce((sum, entry) => sum + entry.calories, 0);

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content}>
        <DateSwitcher date={date} onChange={setDate} />
        <Card>
          <Text style={pageStyles.muted}>{TextCopy.meals.total}</Text>
          <Text style={pageStyles.bigNumber}>
            {Math.round(total)} <Text style={styles.unit}>{TextCopy.common.kcal}</Text>
          </Text>
        </Card>
        {mealTypes.map((meal) => {
          const mealEntries = entries.filter((entry) => entry.mealType === meal.value);
          const mealTotal = mealEntries.reduce((sum, entry) => sum + entry.calories, 0);
          return (
            <Card key={meal.value} title={meal.label} right={<Text style={styles.mealTotal}>{Math.round(mealTotal)} {TextCopy.common.kcal}</Text>}>
              {mealEntries.length === 0 ? <EmptyState message={TextCopy.meals.empty} /> : null}
              {mealEntries.map((entry) => (
                <EntryRow
                  key={entry.id}
                  title={entry.foodName}
                  detail={entry.amount + ' ' + (unitLabels[entry.unit] ? unitLabels[entry.unit] : entry.unit)}
                  value={Math.round(entry.calories) + ' ' + TextCopy.common.kcal}
                  onDelete={() => setToDelete(entry)}
                />
              ))}
              <AppButton
                title={TextCopy.meals.addFood}
                variant="secondary"
                onPress={() => router.push({ pathname: '/add-food', params: { date: date, meal: meal.value } })}
              />
            </Card>
          );
        })}
      </ScrollView>
      <ConfirmDialog
        visible={toDelete !== null}
        title={TextCopy.meals.deleteTitle}
        message={TextCopy.meals.deleteMessage}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}
