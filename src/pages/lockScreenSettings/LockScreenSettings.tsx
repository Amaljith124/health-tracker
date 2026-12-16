// Lock screen & always-on display settings (from Settings): an on/off switch for each thing the app
// shows outside the app: the workout notification, today's calories and protein, and the rest alarm.
// Each change saves at once and applies straight away (today's notification appears or goes).
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import Card from '../../components/card/Card';
import Segmented from '../../components/segmented/Segmented';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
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
            <Text style={pageStyles.muted}>{TextCopy.lockScreen.liveHint}</Text>
          </View>
        ) : (
          <ScreenSkeleton variant="list" />
        )}
      </ScrollView>
    </View>
  );
}
