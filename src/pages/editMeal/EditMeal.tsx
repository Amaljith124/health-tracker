// New / edit meal page. A new meal starts at the current time; after saving it, the add-food page
// opens for it straight away. Editing changes the time or name, or deletes the meal with its foods.
import React, { useEffect, useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import Card from '../../components/card/Card';
import PressableScale from '../../components/pressableScale/PressableScale';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useLoader } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { addMealRequest, deleteMealRequest, getMealsForDayRequest, updateMealRequest } from '../../datastore/Datastore';
import TextCopy from '../../constants/Text';
import { dateToShow, dateToTime, timeNow, timeToDate, timeToDisplay, todayKey } from '../../utils/Date';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './editMealStyles';

export default function EditMeal() {
  const params = useLocalSearchParams<{ date?: string; mealId?: string }>();
  const { showLoader, hideLoader } = useLoader();
  const notify = useNotification();
  const { colors, isDark } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const date = params.date ? params.date : todayKey();
  const mealId = params.mealId ? Number(params.mealId) : null;
  const [time, setTime] = useState(timeNow());
  const [name, setName] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (mealId) {
      getMealsForDayRequest(date)
        .then((meals) => {
          const meal = meals.find((item) => item.id === mealId);
          if (meal) {
            setTime(meal.time);
            setName(meal.name);
          } else {
            // the meal was deleted meanwhile: keep the defaults
          }
        })
        .catch((error) => {
          console.error('[EditMeal.load] get meal failed', mealId, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // new meal: current time, no name
    }
  }, [mealId, date]);

  const onPick = (event: DateTimePickerEvent, picked?: Date) => {
    setPickerOpen(Platform.OS === 'ios');
    if (event.type === 'set' && picked) {
      setTime(dateToTime(picked));
    } else {
      // dismissed: keep the old time
    }
  };

  const save = () => {
    showLoader();
    if (mealId) {
      updateMealRequest(mealId, time, name.trim())
        .then(() => {
          hideLoader();
          router.back();
        })
        .catch((error) => {
          console.error('[EditMeal.save] update meal failed', mealId, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      addMealRequest(date, time, name.trim())
        .then((newId) => {
          hideLoader();
          router.replace({ pathname: '/add-food', params: { date: date, mealId: String(newId) } });
        })
        .catch((error) => {
          console.error('[EditMeal.save] add meal failed', date, time, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    }
  };

  const confirmDelete = () => {
    if (mealId) {
      setConfirmOpen(false);
      showLoader();
      deleteMealRequest(mealId)
        .then((message) => {
          hideLoader();
          notify({ type: 'SUCCESS', message: message, title: TextCopy.meals.deleted });
          router.back();
        })
        .catch((error) => {
          console.error('[EditMeal.confirmDelete] delete meal failed', mealId, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      setConfirmOpen(false);
    }
  };

  return (
    <View style={pageStyles.screen}>
      <Stack.Screen options={{ title: mealId ? TextCopy.editMeal.editTitle : TextCopy.editMeal.newTitle }} />
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        <Text style={pageStyles.muted}>{dateToShow(date)}</Text>
        <View style={pageStyles.spacer} />
        <Card>
          <Text style={styles.label}>{TextCopy.editMeal.time}</Text>
          <PressableScale style={styles.timeButton} onPress={() => setPickerOpen(true)}>
            <Ionicons name="time-outline" size={26} color={colors.primary} />
            <Text style={styles.timeText}>{timeToDisplay(time)}</Text>
            <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
          </PressableScale>
          {pickerOpen ? (
            <DateTimePicker value={timeToDate(time)} mode="time" onChange={onPick} themeVariant={isDark ? 'dark' : 'light'} />
          ) : null}
          <View style={pageStyles.spacer} />
          <TextField label={TextCopy.editMeal.name} value={name} onChangeText={setName} />
        </Card>
        <AppButton title={mealId ? TextCopy.common.save : TextCopy.meals.addFood} icon={mealId ? 'checkmark' : 'arrow-forward'} onPress={save} />
        {mealId ? <AppButton title={TextCopy.editMeal.deleteMeal} icon="trash-outline" variant="danger" onPress={() => setConfirmOpen(true)} /> : null}
      </ScrollView>
      <ConfirmDialog
        visible={confirmOpen}
        title={TextCopy.meals.deleteMealTitle}
        message={TextCopy.meals.deleteMealMessage}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </View>
  );
}
