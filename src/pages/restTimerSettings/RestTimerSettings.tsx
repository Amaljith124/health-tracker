// Rest timer settings (from Settings): turn the timer on or off, choose which durations the timer offers
// between sets, and which one it starts with. Saved as one value in settings ('restTimer').
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/card/Card';
import Segmented from '../../components/segmented/Segmented';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import PressableScale from '../../components/pressableScale/PressableScale';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { getRestTimerRequest, saveRestTimerRequest } from '../../datastore/Datastore';
import { defaultRestTimer, maxRestSeconds } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { durationLabel, parseDuration } from '../../utils/Duration';
import { RestTimerSettings as RestTimerSettingsModel } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './restTimerSettingsStyles';

export default function RestTimerSettings() {
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [settings, setSettings] = useState<RestTimerSettingsModel>(defaultRestTimer);
  // false until the saved settings have loaded
  const [loaded, setLoaded] = useState(false);
  const [newText, setNewText] = useState('');

  useEffect(() => {
    getRestTimerRequest()
      .then((saved) => {
        setLoaded(true);
        setSettings(saved);
      })
      .catch((error) => {
        console.error('[RestTimerSettings.load] get settings failed', error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  }, []);

  // Saves straight away (local and instant), so there is no Save button to forget.
  const update = (next: RestTimerSettingsModel) => {
    setSettings(next);
    saveRestTimerRequest(next)
      .then(() => {
        // saved quietly
      })
      .catch((error) => {
        console.error('[RestTimerSettings.update] save failed', error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const add = () => {
    const seconds = Math.round(parseDuration(newText));
    if (!(seconds >= 5 && seconds <= maxRestSeconds)) {
      notify({ type: 'ERROR', message: TextCopy.restTimer.invalid, title: TextCopy.common.errorTitle });
    } else if (settings.presets.includes(seconds)) {
      notify({ type: 'INFO', message: TextCopy.restTimer.exists, title: TextCopy.restTimer.title });
    } else {
      update({ ...settings, presets: [...settings.presets, seconds].sort((a, b) => a - b) });
      setNewText('');
    }
  };

  const remove = (seconds: number) => {
    if (settings.presets.length <= 1) {
      notify({ type: 'INFO', message: TextCopy.restTimer.keepOne, title: TextCopy.restTimer.title });
    } else {
      const presets = settings.presets.filter((item) => item !== seconds);
      update({ ...settings, presets: presets, defaultSeconds: settings.defaultSeconds === seconds ? presets[0] : settings.defaultSeconds });
    }
  };

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        {loaded ? (
          <View>
            <Card title={TextCopy.restTimer.title} subtitle={TextCopy.restTimer.hint}>
              <SectionTitle title={TextCopy.restTimer.enabled} />
              <Segmented
                options={[
                  { value: 'on', label: TextCopy.restTimer.on },
                  { value: 'off', label: TextCopy.restTimer.off },
                ]}
                value={settings.enabled ? 'on' : 'off'}
                onChange={(value) => update({ ...settings, enabled: value === 'on' })}
              />
            </Card>
            <Card title={TextCopy.restTimer.presets}>
              <View style={styles.chips}>
                {settings.presets.map((seconds) => {
                  const isDefault = seconds === settings.defaultSeconds;
                  return (
                    <PressableScale
                      key={seconds}
                      style={[styles.chip, isDefault ? styles.chipDefault : null]}
                      accessibilityState={{ selected: isDefault }}
                      onPress={() => update({ ...settings, defaultSeconds: seconds })}
                    >
                      <Text style={[styles.chipText, isDefault ? styles.chipTextDefault : null]}>{durationLabel(seconds)}</Text>
                      {isDefault ? <Text style={styles.chipNote}>{TextCopy.restTimer.defaultLabel}</Text> : null}
                      <Pressable onPress={() => remove(seconds)} hitSlop={10} accessibilityRole="button" accessibilityLabel={TextCopy.common.delete + ' ' + durationLabel(seconds)}>
                        <Ionicons name="close-circle" size={18} color={isDefault ? colors.onPrimary : colors.textMuted} />
                      </Pressable>
                    </PressableScale>
                  );
                })}
              </View>
              <SectionTitle title={TextCopy.restTimer.add} />
              <View style={styles.addRow}>
                <View style={pageStyles.flex}>
                  <TextField label={TextCopy.restTimer.addField} value={newText} onChangeText={setNewText} keyboardType="numbers-and-punctuation" />
                </View>
              </View>
              <AppButton title={TextCopy.restTimer.addButton} icon="add" variant="secondary" onPress={add} />
            </Card>
          </View>
        ) : (
          <ScreenSkeleton variant="list" />
        )}
      </ScrollView>
    </View>
  );
}
