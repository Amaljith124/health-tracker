// Fixed lists and default values. Never declared inside a page or component.

export const themeOptions = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

// Units a food can be measured in, for the food editor.
export const foodUnits = [
  { value: 'g', label: 'grams' },
  { value: 'ml', label: 'ml' },
  { value: 'piece', label: 'piece' },
  { value: 'cup', label: 'cup' },
  { value: 'tbsp', label: 'tbsp' },
];

export const goalModes = [
  { value: 'limit', label: 'Limit' },
  { value: 'deficit', label: 'Deficit' },
  { value: 'surplus', label: 'Surplus' },
];

// Used only for the suggested starting goal (Mifflin-St Jeor BMR x activity), never forced on the person.
export const suggestionActivityFactor = 1.375;
export const suggestedDeficit = 500;
export const suggestedSurplus = 300;

export const widgetName = 'TodaySummary';
export const customFoodCategory = 'My foods';
export const foodListFileName = 'health-tracker-foods.json';
export const weekDayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const sexOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

// Activities offered when logging a workout. "Other" lets the person type their own name.
export const exerciseKinds = [
  { value: 'strength', label: 'Strength' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'other', label: 'Other' },
];

// MET used for a new exercise until the person types their own (typical Compendium values).
export const defaultMet: Record<string, number> = { strength: 5, cardio: 7, other: 3 };

// Body weight used for calories burned until the person logs their weight.
export const fallbackWeightKg = 70;

// Days counted in the "muscles this week" map.
export const muscleWeekDays = 7;

// Food id of a quick-add entry (a name and calories typed in, no food in the list). Never a food id: bundled
// ids have no "quick" and the person's own start with "my-".
export const quickFoodId = 'quick';
export const quickUnit = 'quick';

export const unitLabels: Record<string, string> = {
  g: 'g',
  ml: 'ml',
  piece: 'piece',
  tbsp: 'tbsp',
  cup: 'cup',
};

// Daily reminders (24-hour times). Meals are not fixed, so food reminders are plain "log your meals"
// nudges at times the person picks. The ids are kept from version 1 so saved times carry over.
export const defaultReminders = [
  { id: 'breakfast', title: 'Meal reminder 1', body: 'Ate something? Log your meal', hour: 9, minute: 30, kind: 'food' },
  { id: 'lunch', title: 'Meal reminder 2', body: 'Ate something? Log your meal', hour: 14, minute: 0, kind: 'food' },
  { id: 'dinner', title: 'Meal reminder 3', body: 'Ate something? Log your meal', hour: 21, minute: 0, kind: 'food' },
  { id: 'workout', title: 'Workout reminder', body: 'Did you work out today? Log it', hour: 19, minute: 0, kind: 'workout' },
];

export const dashboardDays = 30;
export const foodSearchLimit = 60;

// A new drop in a drop set starts at this share of the weight before it, rounded to dropWeightStep kg.
export const dropWeightFactor = 0.8;
export const dropWeightStep = 2.5;
export const topFoodsCount = 5;
export const toastDurationMs = 3000;
export const backupFileName = 'health-tracker-backup.json';
export const backupVersion = 3;
export const reminderChannelId = 'reminders';

// Rest timer between sets until the person changes it in Settings: on, these durations (seconds), 90 s first.
export const defaultRestTimer = { enabled: true, presets: [30, 60, 90, 120, 180], defaultSeconds: 90 };
// The longest rest that can be added (10 minutes).
export const maxRestSeconds = 600;

// Strength exercise type in the exercise editor: lifted with weights, or done with body weight.
export const loadOptions = [
  { value: 'weights', label: 'With weights' },
  { value: 'bodyweight', label: 'Bodyweight' },
];

// Days in the weekly summary on Insights.
export const summaryDays = 7;

// Most exercises shown at once in a search or muscle filter.
export const exerciseSearchLimit = 120;

// Protein target suggestion: grams per kg of the latest weight (only prefills the field).
export const proteinPerKgSuggestion = 1.6;

// Rest timer alarm: its own notification channel (alarm sound + long buzz) and one scheduled id.
export const restAlarmChannelId = 'rest-alarm';
export const restAlarmId = 'rest-alarm';
// Vibration when the rest ends, in ms: wait, buzz, pause, buzz... (about 2.5 s, like an alarm)
export const restAlarmVibration = [0, 600, 250, 600, 250, 800];

// Lock screen / always-on display features, all on until the person turns one off.
export const defaultAodSettings = { workout: true, today: true, restAlarm: true };
