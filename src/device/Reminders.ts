// Daily reminder notifications, scheduled on the phone (no server, no push service).
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Reminder } from '../types/Models';
import { reminderChannelId } from '../constants/data';

// Show reminders as a banner even when the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Android needs a channel before anything is shown, and permission (Android 13+).
const preparePermission = (): Promise<boolean> => {
  return new Promise(function (resolve, reject) {
    const channelStep =
      Platform.OS === 'android'
        ? Notifications.setNotificationChannelAsync(reminderChannelId, {
            name: 'Reminders',
            importance: Notifications.AndroidImportance.DEFAULT,
          })
        : Promise.resolve(null);
    channelStep
      .then(function () {
        Notifications.requestPermissionsAsync()
          .then(function (status) {
            resolve(status.granted);
          })
          .catch(function (err) {
            console.error('[Reminders.preparePermission] permission request failed', err);
            reject({ message: 'Could not ask for notification permission' });
          });
      })
      .catch(function (err) {
        console.error('[Reminders.preparePermission] channel failed', err);
        reject({ message: 'Could not set up notifications' });
      });
  });
};

// Clears every scheduled reminder, then schedules the given ones daily. Resolves false when permission is denied.
export const scheduleRemindersRequest = (reminders: Reminder[]): Promise<boolean> => {
  return new Promise(function (resolve, reject) {
    preparePermission()
      .then(function (granted) {
        if (granted) {
          Notifications.cancelAllScheduledNotificationsAsync()
            .then(function () {
              Promise.all(
                reminders.map((reminder) =>
                  Notifications.scheduleNotificationAsync({
                    identifier: reminder.id,
                    content: { title: reminder.title, body: reminder.body },
                    trigger: {
                      type: Notifications.SchedulableTriggerInputTypes.DAILY,
                      hour: reminder.hour,
                      minute: reminder.minute,
                      channelId: reminderChannelId,
                    },
                  }),
                ),
              )
                .then(function () {
                  resolve(true);
                })
                .catch(function (err) {
                  console.error('[Reminders.scheduleRemindersRequest] schedule failed', err);
                  reject({ message: 'Could not schedule reminders' });
                });
            })
            .catch(function (err) {
              console.error('[Reminders.scheduleRemindersRequest] cancel old failed', err);
              reject({ message: 'Could not update reminders' });
            });
        } else {
          resolve(false);
        }
      })
      .catch(function (err) {
        console.error('[Reminders.scheduleRemindersRequest] permission failed', err);
        reject(err);
      });
  });
};

export const cancelRemindersRequest = (): Promise<void> => {
  return new Promise(function (resolve, reject) {
    Notifications.cancelAllScheduledNotificationsAsync()
      .then(function () {
        resolve();
      })
      .catch(function (err) {
        console.error('[Reminders.cancelRemindersRequest] failed', err);
        reject({ message: 'Could not turn reminders off' });
      });
  });
};
