// Profile page: personal details (name, sex, age, height), the daily calorie goal, the daily protein target,
// and the weight history.
// The goal is the person's own number; a suggestion from the profile can fill it in, but is never forced.
// Weight is logged once per day; logging again on the same day replaces that day's value.
import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useFocusEffect } from 'expo-router';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import Card from '../../components/card/Card';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import ChipGroup from '../../components/chipGroup/ChipGroup';
import EntryRow from '../../components/entryRow/EntryRow';
import EmptyState from '../../components/emptyState/EmptyState';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useNotification } from '../../contexts/NotificationContext';
import {
  deleteWeightRequest,
  getGoalRequest,
  getProfileRequest,
  getProteinTargetRequest,
  getWeightsRequest,
  saveGoalRequest,
  saveProfileRequest,
  saveProteinTargetRequest,
  saveWeightRequest,
} from '../../datastore/Datastore';
import Segmented from '../../components/segmented/Segmented';
import { suggestMaintenance, suggestTarget } from '../../utils/Goal';
import { refreshTodayWidget } from '../../device/HomeWidget';
import { goalModes, proteinPerKgSuggestion, sexOptions } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { parseAmount } from '../../utils/Calories';
import { dateToShow, todayKey } from '../../utils/Date';
import { CalorieGoal, WeightEntry } from '../../types/Models';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import makePageStyles from '../../styles/pageStyles';
import { motion } from '../../styles/theme';
import { clear } from '../../constants/Colors';
import makeStyles from './profileStyles';

export default function Profile() {
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [name, setName] = useState('');
  const [sex, setSex] = useState('');
  const [ageText, setAgeText] = useState('');
  const [heightText, setHeightText] = useState('');
  const [weightText, setWeightText] = useState('');
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [toDelete, setToDelete] = useState<WeightEntry | null>(null);
  // false until the first load finishes: the screen shows a skeleton instead of a loader
  const [loaded, setLoaded] = useState(false);
  const [goalMode, setGoalMode] = useState<CalorieGoal['mode']>('limit');
  const [goalText, setGoalText] = useState('');
  const [proteinText, setProteinText] = useState('');

  const loadProfile = () => {
    getProfileRequest()
      .then((profile) => {
        setName(profile.name);
        setSex(profile.sex);
        setAgeText(profile.age ? String(profile.age) : '');
        setHeightText(profile.heightCm ? String(profile.heightCm) : '');
        getWeightsRequest()
          .then((rows) => {
            setWeights(rows);
            Promise.all([getGoalRequest(), getProteinTargetRequest()])
              .then((saved) => {
                const goal = saved[0];
                setLoaded(true);
                setProteinText(saved[1] ? String(saved[1]) : '');
                if (goal) {
                  setGoalMode(goal.mode);
                  setGoalText(String(goal.target));
                } else {
                  // no goal yet: empty target
                }
              })
              .catch((error) => {
                console.error('[Profile.loadProfile] get goal failed', error);
                setLoaded(true);
              });
          })
          .catch((error) => {
            console.error('[Profile.loadProfile] get weights failed', error);
            setLoaded(true);
            notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
          });
      })
      .catch((error) => {
        console.error('[Profile.loadProfile] get profile failed', error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const saveProfile = () => {
    const age = parseAmount(ageText);
    const height = parseAmount(heightText);
    saveProfileRequest({ name: name.trim(), sex: sex, age: age > 0 ? age : null, heightCm: height > 0 ? height : null })
      .then((message) => {
        notify({ type: 'SUCCESS', message: message, title: TextCopy.common.savedTitle });
      })
      .catch((error) => {
        console.error('[Profile.saveProfile] save profile failed', error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const logWeight = () => {
    const weight = parseAmount(weightText);
    if (weight > 0) {
      saveWeightRequest(todayKey(), weight)
        .then((message) => {
          setWeightText('');
          notify({ type: 'SUCCESS', message: weight + ' kg', title: message });
          loadProfile();
        })
        .catch((error) => {
          console.error('[Profile.logWeight] save weight failed', weight, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      notify({ type: 'ERROR', message: TextCopy.profile.invalidWeight, title: TextCopy.common.errorTitle });
    }
  };

  const saveGoal = () => {
    const target = parseAmount(goalText);
    if (target > 0) {
      saveGoalRequest({ mode: goalMode, target: Math.round(target) })
        .then((message) => {
          notify({ type: 'SUCCESS', message: Math.round(target) + ' ' + TextCopy.common.kcal, title: message });
          refreshTodayWidget();
        })
        .catch((error) => {
          console.error('[Profile.saveGoal] save goal failed', goalMode, target, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      notify({ type: 'ERROR', message: TextCopy.goal.invalid, title: TextCopy.common.errorTitle });
    }
  };

  const clearGoal = () => {
    saveGoalRequest(null)
      .then((message) => {
        setGoalText('');
        notify({ type: 'SUCCESS', message: message, title: TextCopy.goal.title });
        refreshTodayWidget();
      })
      .catch((error) => {
        console.error('[Profile.clearGoal] remove goal failed', error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const saveProteinTarget = () => {
    const target = Math.round(parseAmount(proteinText));
    if (target > 0) {
      saveProteinTargetRequest(target)
        .then((message) => {
          notify({ type: 'SUCCESS', message: target + ' ' + TextCopy.macros.g, title: message });
          refreshTodayWidget();
        })
        .catch((error) => {
          console.error('[Profile.saveProteinTarget] save failed', target, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      notify({ type: 'ERROR', message: TextCopy.proteinGoal.invalid, title: TextCopy.common.errorTitle });
    }
  };

  const clearProteinTarget = () => {
    saveProteinTargetRequest(null)
      .then((message) => {
        setProteinText('');
        notify({ type: 'SUCCESS', message: message, title: TextCopy.proteinGoal.title });
        refreshTodayWidget();
      })
      .catch((error) => {
        console.error('[Profile.clearProteinTarget] remove failed', error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const confirmDelete = () => {
    if (toDelete) {
      const id = toDelete.id;
      setToDelete(null);
      deleteWeightRequest(id)
        .then(() => {
          loadProfile();
        })
        .catch((error) => {
          console.error('[Profile.confirmDelete] delete weight failed', id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // dialog closed without an entry selected: nothing to delete
    }
  };

  useFocusEffect(useCallback(() => { loadProfile(); }, []));

  const maintenance = suggestMaintenance(
    { name: name, sex: sex, age: parseAmount(ageText) > 0 ? parseAmount(ageText) : null, heightCm: parseAmount(heightText) > 0 ? parseAmount(heightText) : null },
    weights.length > 0 ? weights[0].weightKg : null,
  );
  const suggestion = maintenance ? suggestTarget(goalMode, maintenance) : null;
  const proteinSuggestion = weights.length > 0 ? Math.round(weights[0].weightKg * proteinPerKgSuggestion) : null;

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        {loaded ? (
          <View>
        <Animated.View entering={FadeIn.duration(motion.enter)}>
          <LinearGradient colors={[colors.heroStart, colors.heroEnd]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <LinearGradient colors={[colors.heroSheen, clear]} style={styles.sheen} pointerEvents="none" />
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{name.trim() ? name.trim().charAt(0).toUpperCase() : '?'}</Text>
            </View>
            <View style={pageStyles.flex}>
              <Text style={styles.hello}>
                {TextCopy.profile.hello} {name.trim() ? name.trim() : TextCopy.profile.guest}
              </Text>
              <Text style={styles.heroSub}>
                {weights.length > 0 ? weights[0].weightKg + ' ' + TextCopy.common.kg : '-'}
                {heightText ? '  ·  ' + heightText + ' ' + TextCopy.profile.cm : ''}
                {ageText ? '  ·  ' + ageText + ' ' + TextCopy.profile.years : ''}
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>
        <Card title={TextCopy.profile.title}>
          <TextField label={TextCopy.profile.name} value={name} onChangeText={setName} />
          <SectionTitle title={TextCopy.profile.sex} />
          <ChipGroup options={sexOptions} value={sex} onChange={setSex} />
          <View style={pageStyles.row}>
            <View style={pageStyles.flex}>
              <TextField label={TextCopy.profile.age} value={ageText} onChangeText={setAgeText} keyboardType="number-pad" suffix={TextCopy.profile.years} />
            </View>
            <View style={pageStyles.flex}>
              <TextField label={TextCopy.profile.height} value={heightText} onChangeText={setHeightText} keyboardType="decimal-pad" suffix={TextCopy.profile.cm} />
            </View>
          </View>
          <AppButton title={TextCopy.common.save} icon="checkmark" onPress={saveProfile} />
        </Card>
        <Card title={TextCopy.goal.title} subtitle={TextCopy.goal.hint}>
          <Segmented options={goalModes} value={goalMode} onChange={(value) => setGoalMode(value as CalorieGoal['mode'])} />
          <View style={pageStyles.spacer} />
          <TextField label={TextCopy.goal.target} value={goalText} onChangeText={setGoalText} keyboardType="number-pad" suffix={TextCopy.common.kcal} />
          {suggestion ? (
            <View style={styles.suggestion}>
              <View style={pageStyles.flex}>
                <Text style={pageStyles.body}>
                  {TextCopy.goal.suggestion}: {suggestion} {TextCopy.common.kcal}
                </Text>
                <Text style={pageStyles.muted}>{TextCopy.goal.suggestionNote}</Text>
              </View>
              <AppButton title={TextCopy.goal.suggest} variant="ghost" onPress={() => setGoalText(String(suggestion))} />
            </View>
          ) : (
            <Text style={pageStyles.muted}>{TextCopy.goal.needProfile}</Text>
          )}
          <AppButton title={TextCopy.common.save} icon="checkmark" onPress={saveGoal} />
          {goalText ? <AppButton title={TextCopy.goal.clear} variant="ghost" onPress={clearGoal} /> : null}
        </Card>
        <Card title={TextCopy.proteinGoal.title} subtitle={TextCopy.proteinGoal.hint}>
          <TextField label={TextCopy.proteinGoal.target} value={proteinText} onChangeText={setProteinText} keyboardType="number-pad" suffix={TextCopy.macros.g} />
          {proteinSuggestion ? (
            <View style={styles.suggestion}>
              <View style={pageStyles.flex}>
                <Text style={pageStyles.body}>
                  {TextCopy.proteinGoal.suggestion}: {proteinSuggestion} {TextCopy.macros.g}
                </Text>
              </View>
              <AppButton title={TextCopy.proteinGoal.suggest} variant="ghost" onPress={() => setProteinText(String(proteinSuggestion))} />
            </View>
          ) : (
            <Text style={pageStyles.muted}>{TextCopy.proteinGoal.needWeight}</Text>
          )}
          <AppButton title={TextCopy.common.save} icon="checkmark" onPress={saveProteinTarget} />
          {proteinText ? <AppButton title={TextCopy.proteinGoal.clear} variant="ghost" onPress={clearProteinTarget} /> : null}
        </Card>
        <Card title={TextCopy.profile.weightTitle}>
          <TextField label={TextCopy.profile.weight} value={weightText} onChangeText={setWeightText} keyboardType="decimal-pad" suffix={TextCopy.common.kg} />
          <AppButton title={TextCopy.profile.logWeight} icon="scale-outline" variant="secondary" onPress={logWeight} />
          {weights.length === 0 ? <EmptyState message={TextCopy.profile.noWeights} /> : null}
          {weights.map((entry) => (
            <EntryRow key={entry.id} title={dateToShow(entry.date)} detail="" value={entry.weightKg + ' ' + TextCopy.common.kg} onDelete={() => setToDelete(entry)} />
          ))}
        </Card>
          </View>
        ) : (
          <ScreenSkeleton variant="cards" />
        )}
      </ScrollView>
      <ConfirmDialog
        visible={toDelete !== null}
        title={TextCopy.profile.deleteWeightTitle}
        message={TextCopy.profile.deleteWeightMessage}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}
