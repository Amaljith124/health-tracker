// Food list page (from Settings): every food the app knows, with the person's own foods and edits
// marked. Tap a food to edit it, add new ones, and export / import the whole list as a JSON file in the
// same format as the bundled foods.json. The list is also part of the Google Drive backup.
import React, { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import EmptyState from '../../components/emptyState/EmptyState';
import PressableScale from '../../components/pressableScale/PressableScale';
import Fab from '../../components/fab/Fab';
import { useLoader } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { getCustomFoodsRequest, importFoodsRequest } from '../../datastore/Datastore';
import { foodSourceNote, isBundledFood, mergeFoods, searchFoods } from '../../datastore/FoodData';
import { pickJsonFileRequest, shareJsonFileRequest } from '../../device/BackupFile';
import { foodListFileName, unitLabels } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { CustomFood, Food } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './foodsStyles';

export default function Foods() {
  const { showLoader, hideLoader } = useLoader();
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [custom, setCustom] = useState<CustomFood[]>([]);
  const [query, setQuery] = useState('');

  const loadFoods = () => {
    getCustomFoodsRequest()
      .then((rows) => setCustom(rows))
      .catch((error) => {
        console.error('[Foods.loadFoods] get custom foods failed', error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const exportList = () => {
    shareJsonFileRequest(foodListFileName, { about: foodSourceNote, version: 1, foods: mergeFoods(custom) })
      .then(() => {
        // share sheet closed
      })
      .catch((error) => {
        console.error('[Foods.exportList] share failed', error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const importList = () => {
    pickJsonFileRequest()
      .then((data) => {
        if (data && Array.isArray(data.foods) && data.foods.every((food: Food) => food.id && food.name && food.per > 0 && food.calories >= 0)) {
          showLoader();
          importFoodsRequest(data.foods)
            .then((message) => {
              hideLoader();
              notify({ type: 'SUCCESS', message: message, title: TextCopy.foods.title });
              loadFoods();
            })
            .catch((error) => {
              console.error('[Foods.importList] import failed', data.foods.length, error);
              hideLoader();
              notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
            });
        } else if (data) {
          notify({ type: 'ERROR', message: TextCopy.foods.invalidFile, title: TextCopy.common.errorTitle });
        } else {
          // picker cancelled
        }
      })
      .catch((error) => {
        console.error('[Foods.importList] pick file failed', error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  useFocusEffect(useCallback(() => { loadFoods(); }, []));

  const foods = mergeFoods(custom);
  const customIds = custom.map((food) => food.id);
  const results = query.trim() ? searchFoods(foods, query) : foods;

  return (
    <View style={[pageStyles.screen, styles.screen]}>
      <View style={pageStyles.row}>
        <View style={pageStyles.flex}>
          <AppButton title={TextCopy.foods.exportList} icon="share-outline" variant="secondary" onPress={exportList} />
        </View>
        <View style={pageStyles.flex}>
          <AppButton title={TextCopy.foods.importList} icon="download-outline" variant="secondary" onPress={importList} />
        </View>
      </View>
      <View style={pageStyles.spacer} />
      <TextField label={foods.length + ' ' + TextCopy.foods.count} value={query} onChangeText={setQuery} placeholder={TextCopy.foods.search} />
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        initialNumToRender={20}
        ListEmptyComponent={<EmptyState message={TextCopy.addFood.noResults} />}
        renderItem={({ item }) => {
          const isCustom = customIds.includes(item.id);
          const badge = isCustom ? (isBundledFood(item.id) ? TextCopy.foods.edited : TextCopy.foods.mine) : '';
          return (
            <PressableScale style={styles.row} onPress={() => router.push({ pathname: '/edit-food', params: { id: item.id } })}>
              <View style={pageStyles.flex}>
                <View style={styles.nameRow}>
                  <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                  {badge ? <Text style={styles.badge}>{badge}</Text> : null}
                </View>
                <Text style={pageStyles.muted} numberOfLines={1}>
                  {item.calories} {TextCopy.common.kcal} / {item.per} {unitLabels[item.unit] ? unitLabels[item.unit] : item.unit} · {item.category}
                </Text>
              </View>
              <Ionicons name="create-outline" size={20} color={colors.textMuted} />
            </PressableScale>
          );
        }}
      />
      <Fab label={TextCopy.foods.add} icon="add" onPress={() => router.push('/edit-food')} />
    </View>
  );
}
