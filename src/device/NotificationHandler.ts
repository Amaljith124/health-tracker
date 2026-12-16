// How a notification is shown while the app is open: as a banner with sound (reminders, the rest alarm).
// Imported by every file that posts notifications, so it is set before the first one.
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
