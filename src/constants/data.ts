// Fixed lists and default values. Never declared inside a page or component.

export const mealTypes = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'snack', label: 'Snack' },
  { value: 'dinner', label: 'Dinner' },
];

export const sexOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

// Activities offered when logging a workout. "Other" lets the person type their own name.
export const workoutTypes = [
  { value: 'Walking', label: 'Walking' },
  { value: 'Running', label: 'Running' },
  { value: 'Cycling', label: 'Cycling' },
  { value: 'Gym / weights', label: 'Gym / weights' },
  { value: 'Yoga', label: 'Yoga' },
  { value: 'Swimming', label: 'Swimming' },
  { value: 'Sports', label: 'Sports' },
  { value: 'Home workout', label: 'Home workout' },
  { value: 'Other', label: 'Other' },
];

export const unitLabels: Record<string, string> = {
  g: 'g',
  ml: 'ml',
  piece: 'piece',
  tbsp: 'tbsp',
  cup: 'cup',
};

// Reminders scheduled by default when the person first turns them on (24-hour times).
export const defaultReminders = [
  { id: 'breakfast', title: 'Breakfast', body: 'Log what you had for breakfast', hour: 9, minute: 30, kind: 'food' },
  { id: 'lunch', title: 'Lunch', body: 'Log your lunch', hour: 14, minute: 0, kind: 'food' },
  { id: 'dinner', title: 'Dinner', body: 'Log your dinner', hour: 21, minute: 0, kind: 'food' },
  { id: 'workout', title: 'Workout', body: 'Did you work out today? Log it', hour: 19, minute: 0, kind: 'workout' },
];

export const dashboardDays = 30;
export const foodSearchLimit = 60;
export const topFoodsCount = 5;
export const toastDurationMs = 3000;
export const backupFileName = 'health-tracker-backup.json';
export const backupVersion = 1;
export const reminderChannelId = 'reminders';
