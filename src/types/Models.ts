// Shapes of the records the app stores and shows.

// A food the person added or edited. Same id as a bundled food = replaces it; hidden = removed from the list.
export type CustomFood = Food & { hidden: number };

export type Food = {
  id: string;
  name: string;
  category: string;
  unit: string;
  per: number;
  calories: number;
  // grams in `per` units; null = unknown (an own food saved without them)
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  unitNote?: string;
};

export type MealEntry = {
  id: number;
  mealId: number;
  date: string;
  foodId: string;
  foodName: string;
  amount: number;
  unit: string;
  calories: number;
  // grams eaten, worked out when saved like calories; null = the food had no macros
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  createdAt: string;
};

export type NewMealEntry = Omit<MealEntry, 'id' | 'createdAt'>;

// A meal is any eating occasion: a time, an optional name, and the foods eaten then.
export type Meal = {
  id: number;
  date: string;
  time: string;
  name: string;
  createdAt: string;
  entries: MealEntry[];
  calories: number;
  protein: number;
};

export type MealRow = Omit<Meal, 'entries' | 'calories' | 'protein'>;

// One day as shown on the calendar.
export type DaySummary = {
  date: string;
  calories: number;
  protein: number;
  meals: number;
  workoutMin: number;
  weightKg: number | null;
  muscles: string[];
};

// How many of the chosen days each muscle group was trained.
export type MuscleCount = {
  muscle: string;
  days: number;
};

// An exercise from the bundled list (data/exercises.json) or one the person created.
// kind decides the form: strength = sets x reps (+ optional weight), cardio = minutes (+ optional distance).
export type ExerciseKind = 'strength' | 'cardio' | 'other';

export type Exercise = {
  id: string;
  name: string;
  kind: ExerciseKind;
  muscles: string[];
  met: number;
  // a move done with your own body weight (push-ups, plank): an empty weight shows "Bodyweight"
  bodyweight: boolean;
};

// Stored like custom foods: same id as a bundled exercise overrides it; hidden = 1 removes it.
export type CustomExercise = Exercise & { hidden: number };

// Reps at one weight. weightKg 0 = bodyweight.
export type SetPart = {
  reps: number;
  weightKg: number;
};

// One set of a strength exercise. drops = more reps at other (usually lower) weights without rest in the
// same set: a drop set, or a rest-pause set at the same weight. Missing or empty = a normal set.
export type WorkoutSet = SetPart & {
  drops?: SetPart[];
};

// One logged exercise. setList holds every set (strength only; empty for cardio and older entries).
// sets / reps / weightKg summarise it: number of sets, total reps, heaviest weight. Strength fields are null for cardio and the other way round. muscles is copied
// from the exercise when logged, so later edits to the exercise never change past days.
export type Workout = {
  id: number;
  date: string;
  exerciseId: string;
  name: string;
  kind: ExerciseKind;
  muscles: string[];
  durationMin: number;
  setList: WorkoutSet[];
  sets: number | null;
  reps: number | null;
  weightKg: number | null;
  distanceKm: number | null;
  caloriesBurned: number;
  bodyweight: boolean;
  notes: string;
  createdAt: string;
};

// One record and the day it was set.
export type RecordValue = { value: number; date: string };

// An exercise's personal records over every logged entry (utils/Records.ts). Each is null until logged.
// heaviest = heaviest weight in any set or drop, with the most reps done at that weight; volume = most
// weight moved in one session; reps = most reps in one set part (bodyweight exercises); distance and
// minutes = the longest cardio / timed session.
export type PersonalRecord = {
  heaviest: (RecordValue & { reps: number }) | null;
  volume: RecordValue | null;
  reps: RecordValue | null;
  distance: RecordValue | null;
  minutes: RecordValue | null;
};

// A saved routine ("Push Day"): its exercises in order, started from Workouts in one tap.
export type WorkoutTemplate = {
  id: number;
  name: string;
  exerciseIds: string[];
  createdAt: string;
};

// The person's rest timer choices: on/off, the durations offered on the timer (seconds) and the one it starts with.
export type RestTimerSettings = {
  enabled: boolean;
  presets: number[];
  defaultSeconds: number;
};

export type NewWorkout = Omit<Workout, 'id' | 'createdAt'>;

export type Profile = {
  name: string;
  sex: string;
  age: number | null;
  heightCm: number | null;
};

// The person's daily calorie goal. "limit" and "deficit" are a ceiling (stay under it);
// "surplus" is a floor (eat at least this much).
export type CalorieGoal = {
  mode: 'limit' | 'deficit' | 'surplus';
  target: number;
};

export type WeightEntry = {
  id: number;
  date: string;
  weightKg: number;
};

export type DayValue = {
  date: string;
  value: number;
};

export type FoodCount = {
  foodName: string;
  times: number;
  calories: number;
};

export type Reminder = {
  id: string;
  title: string;
  body: string;
  hour: number;
  minute: number;
  kind: string;
};

export type BackupData = {
  app: string;
  version: number;
  exportedAt: string;
  profile: Profile;
  mealList?: MealRow[];
  meals: (MealEntry & { mealType?: string })[];
  customFoods?: CustomFood[];
  customExercises?: CustomExercise[];
  templates?: WorkoutTemplate[];
  workouts: (Partial<Workout> & { id: number; date: string; name: string; durationMin: number; notes: string; createdAt: string })[];
  weights: WeightEntry[];
  settings: Record<string, string>;
};

// What may show on the lock screen / always-on display (Settings › Lock screen), each on its own switch.
export type AodSettings = {
  // the ongoing workout notification (rest countdown, current and next exercise)
  workout: boolean;
  // today's calories, goal and protein as an ongoing notification (the widget's numbers)
  today: boolean;
  // the alarm notification when a rest ends (sound + vibration)
  restAlarm: boolean;
};
