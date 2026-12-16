// Today's numbers (the home screen widget's: calories, goal left, protein) as an ongoing notification,
// which Android 16 shows on the lock screen and always-on display as a Live Update. Real widgets cannot
// go on the always-on display; a promoted notification is the only way. Off when the person turns it
// off in Settings › Lock screen. Refreshed with the widget (device/HomeWidget.ts), so after any change
// to today's meals or the goal, and on the widget's periodic update (which also rolls it to a new day).
import { Platform } from 'react-native';
import WorkoutLiveModule from '../../modules/workout-live';
import { getAodSettingsRequest, getDaySummariesRequest, getGoalRequest, getProteinTargetRequest } from '../datastore/Datastore';
import TextCopy from '../constants/Text';
import { goalLine, goalStatus } from '../utils/Goal';
import { todayKey } from '../utils/Date';

export const refreshTodayLive = (): void => {
  if (Platform.OS === 'android' && WorkoutLiveModule) {
    const module = WorkoutLiveModule;
    getAodSettingsRequest()
      .then((aod) => {
        if (aod.today) {
          const today = todayKey();
          Promise.all([getDaySummariesRequest(today, today), getGoalRequest(), getProteinTargetRequest()])
            .then((results) => {
              const calories = results[0].length > 0 ? Math.round(results[0][0].calories) : 0;
              const protein = results[0].length > 0 ? Math.round(results[0][0].protein) : 0;
              const goal = results[1];
              const proteinTarget = results[2];
              const meals = results[0].length > 0 ? results[0][0].meals : 0;
              module.showToday(
                calories + ' ' + TextCopy.common.kcal + '  ·  ' + goalLine(goal, calories),
                protein + (proteinTarget ? ' / ' + proteinTarget : '') + ' ' + TextCopy.macros.g + ' ' + TextCopy.macros.proteinShort + '  ·  ' + meals + ' ' + TextCopy.widget.meals,
                goal ? Math.round(goalStatus(goal, calories).progress * 100) : -1,
                TextCopy.lockScreen.channel,
              );
            })
            .catch((error) => console.error('[TodayLive.refreshTodayLive] load day failed', error));
        } else {
          module.hideToday();
        }
      })
      .catch((error) => console.error('[TodayLive.refreshTodayLive] load settings failed', error));
  } else {
    // no native module (Expo Go): nothing to show
  }
};
