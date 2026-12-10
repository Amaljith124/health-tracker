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
};

export type MealRow = Omit<Meal, 'entries' | 'calories'>;

// One day as shown on the calendar.
export type DaySummary = {
  date: string;
  calories: number;
  meals: number;
  workoutMin: number;
  weightKg: number | null;
};

export type Workout = {
  id: number;
  date: string;
  name: string;
  durationMin: number;
  notes: string;
  createdAt: string;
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
  workouts: Workout[];
  weights: WeightEntry[];
  settings: Record<string, string>;
};
