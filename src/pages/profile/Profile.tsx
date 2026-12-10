// Profile page: personal details (name, sex, age, height) and the weight history.
// Weight is logged once per day; logging again on the same day replaces that day's value.
import React, { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useFocusEffect } from 'expo-router';
import Card from '../../components/card/Card';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import ChipGroup from '../../components/chipGroup/ChipGroup';
import EntryRow from '../../components/entryRow/EntryRow';
import EmptyState from '../../components/emptyState/EmptyState';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import { useLoader } from '../../contexts/LoaderContext';
import { useNotification } from '../../contexts/NotificationContext';
import { deleteWeightRequest, getProfileRequest, getWeightsRequest, saveProfileRequest, saveWeightRequest } from '../../datastore/Datastore';
import { sexOptions } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { parseAmount } from '../../utils/Calories';
import { dateToShow, todayKey } from '../../utils/Date';
import { WeightEntry } from '../../types/Models';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import makePageStyles from '../../styles/pageStyles';
import { motion } from '../../styles/theme';
import makeStyles from './profileStyles';

export default function Profile() {
  const { showLoader, hideLoader } = useLoader();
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

  const loadProfile = () => {
    showLoader();
    getProfileRequest()
      .then((profile) => {
        setName(profile.name);
        setSex(profile.sex);
        setAgeText(profile.age ? String(profile.age) : '');
        setHeightText(profile.heightCm ? String(profile.heightCm) : '');
        getWeightsRequest()
          .then((rows) => {
            hideLoader();
            setWeights(rows);
          })
          .catch((error) => {
            console.error('[Profile.loadProfile] get weights failed', error);
            hideLoader();
            notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
          });
      })
      .catch((error) => {
        console.error('[Profile.loadProfile] get profile failed', error);
        hideLoader();
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const saveProfile = () => {
    const age = parseAmount(ageText);
    const height = parseAmount(heightText);
    showLoader();
    saveProfileRequest({ name: name.trim(), sex: sex, age: age > 0 ? age : null, heightCm: height > 0 ? height : null })
      .then((message) => {
        hideLoader();
        notify({ type: 'SUCCESS', message: message, title: TextCopy.common.savedTitle });
      })
      .catch((error) => {
        console.error('[Profile.saveProfile] save profile failed', error);
        hideLoader();
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const logWeight = () => {
    const weight = parseAmount(weightText);
    if (weight > 0) {
      showLoader();
      saveWeightRequest(todayKey(), weight)
        .then((message) => {
          hideLoader();
          setWeightText('');
          notify({ type: 'SUCCESS', message: weight + ' kg', title: message });
          loadProfile();
        })
        .catch((error) => {
          console.error('[Profile.logWeight] save weight failed', weight, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      notify({ type: 'ERROR', message: TextCopy.profile.invalidWeight, title: TextCopy.common.errorTitle });
    }
  };

  const confirmDelete = () => {
    if (toDelete) {
      const id = toDelete.id;
      setToDelete(null);
      showLoader();
      deleteWeightRequest(id)
        .then(() => {
          hideLoader();
          loadProfile();
        })
        .catch((error) => {
          console.error('[Profile.confirmDelete] delete weight failed', id, error);
          hideLoader();
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      // dialog closed without an entry selected: nothing to delete
    }
  };

  useFocusEffect(useCallback(() => { loadProfile(); }, []));

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeIn.duration(motion.enter)}>
          <LinearGradient colors={[colors.heroStart, colors.heroEnd]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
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
        <Card title={TextCopy.profile.weightTitle}>
          <TextField label={TextCopy.profile.weight} value={weightText} onChangeText={setWeightText} keyboardType="decimal-pad" suffix={TextCopy.common.kg} />
          <AppButton title={TextCopy.profile.logWeight} icon="scale-outline" variant="secondary" onPress={logWeight} />
          {weights.length === 0 ? <EmptyState message={TextCopy.profile.noWeights} /> : null}
          {weights.map((entry) => (
            <EntryRow key={entry.id} title={dateToShow(entry.date)} detail="" value={entry.weightKg + ' ' + TextCopy.common.kg} onDelete={() => setToDelete(entry)} />
          ))}
        </Card>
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
