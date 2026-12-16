// Builds the widget from the database: today's totals and the calorie goal, laid out for the size the
// widget currently has (Android reports it in dp). Used both by the widget task handler (when
// Android asks for an update) and by the app after it changes data (device/HomeWidget.ts).
import React from 'react';
import type { WidgetInfo, WidgetRepresentation } from 'react-native-android-widget';
import TodayWidget, { WidgetSize } from './TodayWidget';
import { getDaySummariesRequest, getGoalRequest } from '../datastore/Datastore';
import TextCopy from '../constants/Text';
import { goalStatus } from '../utils/Goal';
import { todayKey } from '../utils/Date';

// dp thresholds: a home screen cell is roughly 70-90 dp.
const sizeFor = (info: WidgetInfo): WidgetSize => {
  if (info.width < 110) {
    return 'mini';
  } else if (info.height < 75) {
    return 'strip';
  } else if (info.height < 100 || info.width < 150) {
    return 'tiny';
  } else if (info.height < 150 || info.width < 230) {
    return 'small';
  } else {
    return 'full';
  }
};

export const renderTodayWidget = (info: WidgetInfo): Promise<WidgetRepresentation> => {
  return new Promise(function (resolve, reject) {
    const today = todayKey();
    Promise.all([getDaySummariesRequest(today, today), getGoalRequest()])
      .then(function (results) {
        const day = results[0].length > 0 ? results[0][0] : { calories: 0, protein: 0, meals: 0, workoutMin: 0 };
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
          size: sizeFor(info),
          calories: day.calories,
          protein: day.protein,
          meals: day.meals,
          workoutMin: day.workoutMin,
          goalText: goalText,
          goodStatus: status ? status.good : true,
          progress: status ? status.progress : null,
        };
        resolve(<TodayWidget {...props} />);
      })
      .catch(function (err) {
        console.error('[renderTodayWidget] load data failed', err);
        reject(err);
      });
  });
};
