// Shapes of the records the app stores and shows.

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
  date: string;
  mealType: string;
  foodId: string;
  foodName: string;
  amount: number;
  unit: string;
  calories: number;
  createdAt: string;
};

export type NewMealEntry = Omit<MealEntry, 'id' | 'createdAt'>;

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
  meals: MealEntry[];
  workouts: Workout[];
  weights: WeightEntry[];
  settings: Record<string, string>;
};
