// Builds the widget from the database: today's totals and the calorie goal, in a light and a dark
// version (the launcher picks one to match the phone). Used both by the widget task handler (when
// Android asks for an update) and by the app after it changes data (device/HomeWidget.ts).
import React from 'react';
import type { WidgetRepresentation } from 'react-native-android-widget';
import TodayWidget from './TodayWidget';
import { getDaySummariesRequest, getGoalRequest } from '../datastore/Datastore';
import { darkColors, lightColors } from '../constants/Colors';
import TextCopy from '../constants/Text';
import { goalStatus } from '../utils/Goal';
import { todayKey } from '../utils/Date';

export const renderTodayWidget = (): Promise<WidgetRepresentation> => {
  return new Promise(function (resolve, reject) {
    const today = todayKey();
    Promise.all([getDaySummariesRequest(today, today), getGoalRequest()])
      .then(function (results) {
        const day = results[0].length > 0 ? results[0][0] : { calories: 0, meals: 0, workoutMin: 0 };
        const goal = results[1];
        const status = goal ? goalStatus(goal, day.calories) : null;
        let goalText = TextCopy.widget.noGoal;
        if (goal && status) {
          if (goal.mode === 'surplus') {
            goalText = status.difference > 0 ? status.difference + ' ' + TextCopy.common.kcal + ' ' + TextCopy.goal.toGo : TextCopy.goal.reached;
          } else {
            goalText = Math.abs(status.difference) + ' ' + TextCopy.common.kcal + ' ' + (status.difference >= 0 ? TextCopy.goal.left : TextCopy.goal.over);
          }
        } else {
          // no goal: say so
        }
        const props = {
          calories: day.calories,
          meals: day.meals,
          workoutMin: day.workoutMin,
          goalText: goalText,
          goodStatus: status ? status.good : true,
          progress: status ? status.progress : null,
        };
        resolve({ light: <TodayWidget colors={lightColors} {...props} />, dark: <TodayWidget colors={darkColors} {...props} /> });
      })
      .catch(function (err) {
        console.error('[renderTodayWidget] load data failed', err);
        reject(err);
      });
  });
};
