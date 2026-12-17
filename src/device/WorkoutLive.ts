// The ongoing workout notification (native module modules/workout-live): rest countdown, current and
// next exercise and progress. Android 16 promotes it to a Live Update, so it shows in the status bar
// chip, on the lock screen and on the always-on display. Does nothing in Expo Go or off Android, or when
// the person turned it off in Settings › Lock screen. It has priority over today's summary (TodayLive.ts):
// the summary is taken down while the workout shows and posted again when the workout notification goes.
import { Platform } from 'react-native';
import WorkoutLiveModule from '../../modules/workout-live';
import TextCopy from '../constants/Text';
import { getAodSettingsRequest } from '../datastore/Datastore';
import { refreshTodayLive } from './TodayLive';

// Android removes a cancelled notification a moment later; today's summary waits for that so it is not skipped.
const TODAY_RETURN_DELAY_MS = 800;

export type WorkoutLiveState = {
  // e.g. "Rest · Next: Incline bench press" or "Now: Squat"
  title: string;
  text: string;
  // end of the rest (ms since 1970), or null when not resting
  restEndAt: number | null;
  done: number;
  total: number;
};

export const showWorkoutLive = (state: WorkoutLiveState): void => {
  if (Platform.OS === 'android' && WorkoutLiveModule) {
    const module = WorkoutLiveModule;
    getAodSettingsRequest()
      .then((aod) => {
        if (aod.workout) {
          module.show(state.title, state.text, state.restEndAt ? state.restEndAt : 0, state.done, state.total, TextCopy.live.channel);
        } else {
          module.hide();
          setTimeout(refreshTodayLive, TODAY_RETURN_DELAY_MS);
        }
      })
      .catch((error) => console.error('[WorkoutLive.showWorkoutLive] load settings failed', error));
  } else {
    // no native module (Expo Go): the in-app timer is all there is
  }
};

export const hideWorkoutLive = (): void => {
  if (Platform.OS === 'android' && WorkoutLiveModule) {
    WorkoutLiveModule.hide();
    // workout over: today's summary comes back
    setTimeout(refreshTodayLive, TODAY_RETURN_DELAY_MS);
  } else {
    // nothing shown
  }
};
