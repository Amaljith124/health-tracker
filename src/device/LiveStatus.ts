// What the phone allows for the lock screen and always-on display: notifications on, Live updates allowed,
// and whether today's summary is posted and actually promoted to a Live Update. Read by the Lock screen
// settings page so the person can see what is missing; null where the native module is missing (Expo Go).
import { Platform } from 'react-native';
import WorkoutLiveModule, { LiveStatus } from '../../modules/workout-live';

export const getLiveStatus = (): LiveStatus | null => {
  if (Platform.OS === 'android' && WorkoutLiveModule) {
    return WorkoutLiveModule.status();
  } else {
    return null;
  }
};

// Opens Android's "Live updates" page for this app (its notification settings before Android 16).
export const openLiveUpdateSettings = (): void => {
  if (Platform.OS === 'android' && WorkoutLiveModule) {
    WorkoutLiveModule.openLiveUpdateSettings();
  } else {
    // nothing to open
  }
};
