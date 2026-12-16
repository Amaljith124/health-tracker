// The rest timer's alarm: a notification scheduled for the moment the rest ends, on its own channel with
// an alarm sound and a long vibration, so it goes off with the screen off or the app in the background.
// Scheduled with the system alarm clock (exact, never deferred for battery); the app declares
// USE_EXACT_ALARM for it. Skipping or changing the rest replaces or cancels it. Off when the person turned
// it off in Settings › Lock screen (the in-app vibration stays).
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { restAlarmChannelId, restAlarmId, restAlarmVibration } from '../constants/data';
import TextCopy from '../constants/Text';
import { isExpoGo } from '../session/User';
import { getAodSettingsRequest } from '../datastore/Datastore';
// shows the alarm as a banner when the app is open
import './NotificationHandler';

// Channel settings are fixed by Android once created, so they are set right the first time.
const prepareChannel = (): Promise<unknown> =>
  Notifications.setNotificationChannelAsync(restAlarmChannelId, {
    name: TextCopy.restAlarm.channel,
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: restAlarmVibration,
    enableVibrate: true,
    sound: 'default',
    audioAttributes: {
      usage: Notifications.AndroidAudioUsage.ALARM,
      contentType: Notifications.AndroidAudioContentType.SONIFICATION,
    },
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });

// Schedules the alarm for endAt (ms since 1970), replacing any earlier one. nextName is the exercise
// that comes next, when known.
export const scheduleRestAlarm = (endAt: number, nextName: string | null): void => {
  if (Platform.OS === 'android' && !isExpoGo()) {
    getAodSettingsRequest()
      .then((aod) => {
        if (aod.restAlarm) {
          scheduleAlarm(endAt, nextName);
        } else {
          // the person turned the alarm off
        }
      })
      .catch((error) => console.error('[RestAlarm.scheduleRestAlarm] load settings failed', error));
  } else {
    // no scheduled notifications here
  }
};

// Channel, permission, then the scheduled notification (replacing an earlier one).
const scheduleAlarm = (endAt: number, nextName: string | null): void => {
  if (endAt > 0) {
    prepareChannel()
      .then(() => {
        Notifications.requestPermissionsAsync()
          .then((status) => {
            if (status.granted) {
              Notifications.cancelScheduledNotificationAsync(restAlarmId)
                .then(() => {
                  Notifications.scheduleNotificationAsync({
                    identifier: restAlarmId,
                    content: {
                      title: TextCopy.restAlarm.title,
                      body: nextName ? TextCopy.restAlarm.next + ': ' + nextName : TextCopy.restAlarm.body,
                      sound: 'default',
                      vibrate: restAlarmVibration,
                      priority: Notifications.AndroidNotificationPriority.MAX,
                    },
                    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: endAt, channelId: restAlarmChannelId, delivery: 'alarmClock' },
                  })
                    .then(() => {
                      // alarm set
                    })
                    .catch((error) => console.error('[RestAlarm.scheduleAlarm] schedule failed', endAt, error));
                })
                .catch((error) => console.error('[RestAlarm.scheduleAlarm] cancel old failed', error));
            } else {
              // notifications not allowed: the in-app vibration is the only alert
            }
          })
          .catch((error) => console.error('[RestAlarm.scheduleAlarm] permission failed', error));
      })
      .catch((error) => console.error('[RestAlarm.scheduleAlarm] channel failed', error));
  } else {
    // no end time: nothing to schedule
  }
};

// Cancels a pending alarm (rest skipped or the page closed).
export const cancelRestAlarm = (): void => {
  if (Platform.OS === 'android' && !isExpoGo()) {
    Notifications.cancelScheduledNotificationAsync(restAlarmId)
      .then(() => {
        // cancelled (or there was none)
      })
      .catch((error) => console.error('[RestAlarm.cancelRestAlarm] cancel failed', error));
  } else {
    // nothing scheduled here
  }
};
