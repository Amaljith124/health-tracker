// Builds the widget from the database: today's totals and the calorie goal, laid out for the size the
// widget currently has (Android reports it in dp). Used both by the widget task handler (when
// Android asks for an update) and by the app after it changes data (device/HomeWidget.ts).
// Tomorrow's widget is drawn along with it (`nextDay`): native code keeps it and shows it at midnight, so
// the numbers start over on time even when Android does not run the app then (patches/, RNWidget.java).
import React from 'react';
import type { WidgetInfo } from 'react-native-android-widget';
import TodayWidget, { WidgetSize } from './TodayWidget';
import { getDaySummariesRequest, getGoalRequest } from '../datastore/Datastore';
import { goalLine, goalStatus } from '../utils/Goal';
import { CalorieGoal, DaySummary } from '../types/Models';
import { addDays, todayKey } from '../utils/Date';

type TodayWidgets = { light: React.JSX.Element; dark: null; nextDay: React.JSX.Element };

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

// One day's widget; `day` is undefined when nothing is logged on it.
const widgetFor = (info: WidgetInfo, day: DaySummary | undefined, goal: CalorieGoal | null): React.JSX.Element => {
  const calories = day ? day.calories : 0;
  const status = goal ? goalStatus(goal, calories) : null;
  return (
    <TodayWidget
      size={sizeFor(info)}
      calories={calories}
      protein={day ? day.protein : 0}
      meals={day ? day.meals : 0}
      workoutMin={day ? day.workoutMin : 0}
      goalText={goalLine(goal, calories)}
      goodStatus={status ? status.good : true}
      progress={status ? status.progress : null}
    />
  );
};

export const renderTodayWidget = (info: WidgetInfo): Promise<TodayWidgets> => {
  return new Promise(function (resolve, reject) {
    const today = todayKey();
    const tomorrow = addDays(today, 1);
    Promise.all([getDaySummariesRequest(today, tomorrow), getGoalRequest()])
      .then(function (results) {
        const goal = results[1];
        resolve({
          light: widgetFor(info, results[0].find((day) => day.date === today), goal),
          dark: null,
          nextDay: widgetFor(info, results[0].find((day) => day.date === tomorrow), goal),
        });
      })
      .catch(function (err) {
        console.error('[renderTodayWidget] load data failed', err);
        reject(err);
      });
  });
};
