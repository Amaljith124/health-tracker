// Lock screen & always-on display settings (from Settings): an on/off switch for each thing the app
// shows outside the app: the workout notification, today's calories and protein, and the rest alarm.
// Each change saves at once and applies straight away (today's notification appears or goes).
// A "Phone check" card shows what Android allows (notifications, Live updates, whether today's summary is
// posted and promoted), re-read when the person comes back from Android settings, with a button to fix it.
import React, { useEffect, useState } from 'react';
import { AppState, ScrollView, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import Card from '../../components/card/Card';
import Segmented from '../../components/segmented/Segmented';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import StatusRow from '../../components/statusRow/StatusRow';
import AppButton from '../../components/appButton/AppButton';
import { getLiveStatus, openLiveUpdateSettings } from '../../device/LiveStatus';
import { LiveStatus } from '../../../modules/workout-live';
import { useNotification } from '../../contexts/NotificationContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { getAodSettingsRequest, saveAodSettingsRequest } from '../../datastore/Datastore';
import { refreshTodayLive } from '../../device/TodayLive';
import { hideWorkoutLive } from '../../device/WorkoutLive';
import { cancelRestAlarm } from '../../device/RestAlarm';
import { defaultAodSettings } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { AodSettings } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './lockScreenSettingsStyles';

type SwitchKey = keyof AodSettings;

const STATUS_DELAY_MS = 600;

const switches: { key: SwitchKey; title: string; hint: string }[] = [
  { key: 'workout', title: TextCopy.lockScreen.workout, hint: TextCopy.lockScreen.workoutHint },
  { key: 'today', title: TextCopy.lockScreen.today, hint: TextCopy.lockScreen.todayHint },
  { key: 'restAlarm', title: TextCopy.lockScreen.restAlarm, hint: TextCopy.lockScreen.restAlarmHint },
];

export default function LockScreenSettings() {
  const notify = useNotification();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [aod, setAod] = useState<AodSettings>(defaultAodSettings);
  // false until the saved settings have loaded
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<LiveStatus | null>(null);

  // Re-read when the app comes back to the front (the person may have changed Android settings).
  useEffect(() => {
    setStatus(getLiveStatus());
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setStatus(getLiveStatus());
      } else {
        // in the background: nothing to read
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    getAodSettingsRequest()
      .then((saved) => {
        setLoaded(true);
        setAod(saved);
      })
      .catch((error) => {
        console.error('[LockScreenSettings.load] get settings failed', error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  }, []);

  // Turning something off removes it at once; turning one on asks for notification permission if needed.
  const applyChange = (key: SwitchKey, on: boolean) => {
    if (key === 'today') {
      refreshTodayLive();
    } else if (key === 'workout' && !on) {
      hideWorkoutLive();
    } else if (key === 'restAlarm' && !on) {
      cancelRestAlarm();
    } else {
      // turned on: shows the next time it is needed
    }
    if (on) {
      Notifications.requestPermissionsAsync()
        .then((status) => {
          if (status.granted) {
            // allowed
          } else {
            notify({ type: 'ERROR', message: TextCopy.settings.permissionDenied, title: TextCopy.lockScreen.title });
          }
        })
        .catch((error) => console.error('[LockScreenSettings.applyChange] permission failed', key, error));
      // the notification is posted a moment after the save; read the check list again after that
      setTimeout(() => setStatus(getLiveStatus()), STATUS_DELAY_MS);
    } else {
      // turned off: no permission needed
    }
  };

  const change = (key: SwitchKey, on: boolean) => {
    const next = { ...aod, [key]: on };
    setAod(next);
    saveAodSettingsRequest(next)
      .then(() => {
        applyChange(key, on);
      })
      .catch((error) => {
        console.error('[LockScreenSettings.change] save failed', key, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  return (
    <View style={pageStyles.screen}>
      <ScrollView contentContainerStyle={pageStyles.content}>
        {loaded ? (
          <View>
            <Text style={[pageStyles.muted, styles.intro]}>{TextCopy.lockScreen.hint}</Text>
            {switches.map((item) => (
              <Card key={item.key} title={item.title} subtitle={item.hint}>
                <Segmented
                  options={[
                    { value: 'on', label: TextCopy.lockScreen.on },
                    { value: 'off', label: TextCopy.lockScreen.off },
                  ]}
                  value={aod[item.key] ? 'on' : 'off'}
                  onChange={(value) => change(item.key, value === 'on')}
                />
              </Card>
            ))}
            {status ? (
              <Card title={TextCopy.lockScreen.statusTitle} subtitle={TextCopy.lockScreen.statusHint}>
                <StatusRow label={TextCopy.lockScreen.statusNotifications} ok={status.notifications} />
                <StatusRow
                  label={status.liveUpdatesSupported ? TextCopy.lockScreen.statusLiveUpdates : TextCopy.lockScreen.statusLiveUnsupported}
                  ok={status.liveUpdates}
                />
                <StatusRow label={aod.today ? TextCopy.lockScreen.statusTodayShown : TextCopy.lockScreen.statusOff} ok={status.todayShown} />
                <StatusRow label={TextCopy.lockScreen.statusTodayPromoted} ok={status.todayPromoted} />
                <View style={styles.action}>
                  <AppButton title={TextCopy.lockScreen.allowLive} icon="settings-outline" variant="secondary" onPress={openLiveUpdateSettings} />
                </View>
              </Card>
            ) : (
              // Expo Go or not Android: no native check
              null
            )}
            <Text style={pageStyles.muted}>{TextCopy.lockScreen.liveHint}</Text>
          </View>
        ) : (
          <ScreenSkeleton variant="list" />
        )}
      </ScrollView>
    </View>
  );
}
