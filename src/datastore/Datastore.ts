// Datastore: the ONLY file that reads or writes the on-device SQLite database.
// It replaces Webservice.js from the web projects: pages call an exported <action>Request,
// which returns a Promise, and never touch SQLite themselves.
import * as SQLite from 'expo-sqlite';
import Config from '../config/Config';
import {
  BackupData,
  CalorieGoal,
  CustomExercise,
  CustomFood,
  DaySummary,
  DayValue,
  Food,
  FoodCount,
  Meal,
  MealEntry,
  MealRow,
  MuscleCount,
  NewMealEntry,
  NewWorkout,
  Profile,
  WeightEntry,
  RestTimerSettings,
  AodSettings,
  Workout,
  WorkoutTemplate,
  Exercise,
  PersonalRecord,
} from '../types/Models';
import { recordsByExercise } from '../utils/Records';
import { backupVersion, defaultAodSettings, defaultRestTimer, topFoodsCount } from '../constants/data';
import { bundledFoodList, mergeFoods } from './FoodData';
import { mergeExercises } from './ExerciseData';

let database: SQLite.SQLiteDatabase | null = null;

// Opened once and reused. Tables are created on first open; the version number in
// user_version lets a later release add migrations without losing data.
const schema = `
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS meal_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal_type TEXT NOT NULL,
    food_id TEXT NOT NULL,
    food_name TEXT NOT NULL,
    amount REAL NOT NULL,
    unit TEXT NOT NULL,
    calories REAL NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_meal_entries_date ON meal_entries(date);
  CREATE TABLE IF NOT EXISTS workouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    name TEXT NOT NULL,
    duration_min REAL NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_workouts_date ON workouts(date);
  CREATE TABLE IF NOT EXISTS weights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    weight_kg REAL NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;

// Version 2: meals are free (any number per day, each with a time) instead of fixed breakfast/lunch/
// snack/dinner, and the food list can be edited (custom_foods). Old entries are moved into one meal
// per old meal type, at a typical time for it, so nothing is lost.
const migrationToV2 = `
  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_meals_date ON meals(date);
  ALTER TABLE meal_entries ADD COLUMN meal_id INTEGER;
  INSERT INTO meals (date, time, name, created_at)
    SELECT DISTINCT date,
      CASE meal_type WHEN 'breakfast' THEN '09:00' WHEN 'lunch' THEN '13:30' WHEN 'snack' THEN '17:00' ELSE '20:30' END,
      CASE meal_type WHEN 'breakfast' THEN 'Breakfast' WHEN 'lunch' THEN 'Lunch' WHEN 'snack' THEN 'Snack' ELSE 'Dinner' END,
      datetime('now')
    FROM meal_entries;
  UPDATE meal_entries SET meal_id = (
    SELECT meals.id FROM meals WHERE meals.date = meal_entries.date AND meals.name =
      CASE meal_entries.meal_type WHEN 'breakfast' THEN 'Breakfast' WHEN 'lunch' THEN 'Lunch' WHEN 'snack' THEN 'Snack' ELSE 'Dinner' END
  );
  CREATE INDEX IF NOT EXISTS idx_meal_entries_meal ON meal_entries(meal_id);
  CREATE TABLE IF NOT EXISTS custom_foods (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    unit TEXT NOT NULL,
    per REAL NOT NULL,
    calories REAL NOT NULL,
    unit_note TEXT NOT NULL DEFAULT '',
    hidden INTEGER NOT NULL DEFAULT 0
  );
  PRAGMA user_version = 2;
`;

// Old activity names (version 1-2 "Walking", "Gym / weights"...) mapped onto the exercise list.
// Also run on restored backups from before version 3.
const legacyWorkoutMapping = `
  UPDATE workouts SET kind = 'cardio', muscles = 'cardio', exercise_id = lower(name)
    WHERE exercise_id = '' AND name IN ('Walking', 'Running', 'Cycling', 'Swimming');
  UPDATE workouts SET kind = 'strength', muscles = 'full body', exercise_id = 'gym'
    WHERE exercise_id = '' AND name IN ('Gym / weights', 'Home workout');
  UPDATE workouts SET kind = 'cardio', muscles = 'cardio', exercise_id = 'sports'
    WHERE exercise_id = '' AND name = 'Sports';
  UPDATE workouts SET exercise_id = 'yoga', muscles = 'core,full body' WHERE exercise_id = '' AND name = 'Yoga';
`;

// Version 3: workouts are exercises with muscle groups, sets / reps / weight or distance, and an
// estimated calories burned; the exercise list can be edited (custom_exercises).
const migrationToV3 = `
  ALTER TABLE workouts ADD COLUMN exercise_id TEXT NOT NULL DEFAULT '';
  ALTER TABLE workouts ADD COLUMN kind TEXT NOT NULL DEFAULT 'other';
  ALTER TABLE workouts ADD COLUMN muscles TEXT NOT NULL DEFAULT '';
  ALTER TABLE workouts ADD COLUMN sets INTEGER;
  ALTER TABLE workouts ADD COLUMN reps INTEGER;
  ALTER TABLE workouts ADD COLUMN weight_kg REAL;
  ALTER TABLE workouts ADD COLUMN distance_km REAL;
  ALTER TABLE workouts ADD COLUMN calories_burned REAL NOT NULL DEFAULT 0;
  ${legacyWorkoutMapping}
  CREATE TABLE IF NOT EXISTS custom_exercises (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    kind TEXT NOT NULL,
    muscles TEXT NOT NULL DEFAULT '',
    met REAL NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0
  );
  PRAGMA user_version = 3;
`;

// Version 4: strength exercises keep every set (reps and weight per set) as JSON in set_list.
const migrationToV4 = `
  ALTER TABLE workouts ADD COLUMN set_list TEXT NOT NULL DEFAULT '';
  PRAGMA user_version = 4;
`;

// Version 5: bodyweight exercises are marked (an empty weight then reads "Bodyweight"), and workout
// templates (saved routines) get their own table.
const migrationToV5 = `
  ALTER TABLE workouts ADD COLUMN bodyweight INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE custom_exercises ADD COLUMN bodyweight INTEGER NOT NULL DEFAULT 0;
  UPDATE workouts SET bodyweight = 1 WHERE exercise_id IN ('push-ups', 'dips', 'pull-ups', 'chin-ups', 'plank', 'crunches',
    'leg-raises', 'russian-twist', 'mountain-climbers', 'burpees', 'glute-bridge');
  CREATE TABLE IF NOT EXISTS workout_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    exercise_ids TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  PRAGMA user_version = 5;
`;

// Fills protein, carbs and fat on entries saved before macros existed, from the bundled food they came
// from (amount / per x grams, like calories). Foods the person edited or created are left empty.
// Also run after restoring an older backup.
const macroBackfill = (): string =>
  bundledFoodList
    .map(
      (food) =>
        "UPDATE meal_entries SET protein = ROUND(amount * " + food.protein + " / " + food.per + ", 1), carbs = ROUND(amount * " + food.carbs +
        " / " + food.per + ", 1), fat = ROUND(amount * " + food.fat + " / " + food.per + ", 1) WHERE food_id = '" + food.id +
        "' AND protein IS NULL AND food_id NOT IN (SELECT id FROM custom_foods);",
    )
    .join('\n');

// Version 6: macros (protein, carbs, fat in grams) on every entry and on the person's own foods. Empty
// (NULL) means unknown: an own food saved without them, or an entry of such a food.
const migrationToV6 = (): string => `
  ALTER TABLE meal_entries ADD COLUMN protein REAL;
  ALTER TABLE meal_entries ADD COLUMN carbs REAL;
  ALTER TABLE meal_entries ADD COLUMN fat REAL;
  ALTER TABLE custom_foods ADD COLUMN protein REAL;
  ALTER TABLE custom_foods ADD COLUMN carbs REAL;
  ALTER TABLE custom_foods ADD COLUMN fat REAL;
  ${macroBackfill()}
  PRAGMA user_version = 6;
`;

// Every migration with the version it brings the database to, oldest first.
const migrations = [
  { version: 2, source: migrationToV2 },
  { version: 3, source: migrationToV3 },
  { version: 4, source: migrationToV4 },
  { version: 5, source: migrationToV5 },
  { version: 6, source: migrationToV6() },
];

let opening: Promise<SQLite.SQLiteDatabase> | null = null;

// Runs one migration inside a transaction.
const runMigration = (db: SQLite.SQLiteDatabase, source: string, label: string): Promise<void> => {
  return new Promise(function (resolve, reject) {
    db.withTransactionAsync(() => db.execAsync(source))
      .then(function () {
        resolve();
      })
      .catch(function (err) {
        console.error('[Datastore.runMigration] migration failed', label, err);
        reject(err);
      });
  });
};

// Runs the given migrations one after another (each waits for the one before it).
const runMigrations = (db: SQLite.SQLiteDatabase, pending: { version: number; source: string }[]): Promise<void> => {
  return new Promise(function (resolve, reject) {
    if (pending.length === 0) {
      resolve();
    } else {
      runMigration(db, pending[0].source, 'v' + pending[0].version)
        .then(function () {
          runMigrations(db, pending.slice(1))
            .then(function () {
              resolve();
            })
            .catch(function (err) {
              console.error('[Datastore.runMigrations] later migration failed', pending[0].version, err);
              reject(err);
            });
        })
        .catch(function (err) {
          console.error('[Datastore.runMigrations] migration failed', pending[0].version, err);
          reject(err);
        });
    }
  });
};

// Applies the migrations this database has not had yet, oldest first.
const migrate = (db: SQLite.SQLiteDatabase): Promise<void> => {
  return new Promise(function (resolve, reject) {
    db.getFirstAsync<{ user_version: number }>('PRAGMA user_version')
      .then(function (row) {
        const version = row ? row.user_version : 0;
        runMigrations(db, migrations.filter((migration) => migration.version > version))
          .then(function () {
            resolve();
          })
          .catch(function (err) {
            console.error('[Datastore.migrate] migrations failed', version, err);
            reject(err);
          });
      })
      .catch(function (err) {
        console.error('[Datastore.migrate] read version failed', err);
        reject(err);
      });
  });
};

// Opened once; callers arriving while it is still opening share the same promise.
const getDatabase = (): Promise<SQLite.SQLiteDatabase> => {
  if (database) {
    return Promise.resolve(database);
  } else if (opening) {
    return opening;
  } else {
    opening = new Promise(function (resolve, reject) {
      SQLite.openDatabaseAsync(Config.databaseName)
        .then(function (opened) {
          opened
            .execAsync(schema)
            .then(function () {
              migrate(opened)
                .then(function () {
                  database = opened;
                  resolve(opened);
                })
                .catch(function (err) {
                  console.error('[Datastore.getDatabase] migrate failed', err);
                  opening = null;
                  reject(err);
                });
            })
            .catch(function (err) {
              console.error('[Datastore.getDatabase] create tables failed', err);
              opening = null;
              reject(err);
            });
        })
        .catch(function (err) {
          console.error('[Datastore.getDatabase] open failed', err);
          opening = null;
          reject(err);
        });
    });
    return opening;
  }
};

// Runs one statement that changes data.
const run = (source: string, params: SQLite.SQLiteBindValue[]): Promise<SQLite.SQLiteRunResult> => {
  return new Promise(function (resolve, reject) {
    getDatabase()
      .then(function (db) {
        db.runAsync(source, params)
          .then(function (result) {
            resolve(result);
          })
          .catch(function (err) {
            console.error('[Datastore.run] statement failed', source, err);
            reject(err);
          });
      })
      .catch(function (err) {
        console.error('[Datastore.run] no database', err);
        reject(err);
      });
  });
};

// Runs one query and returns all rows.
const all = <T>(source: string, params: SQLite.SQLiteBindValue[]): Promise<T[]> => {
  return new Promise(function (resolve, reject) {
    getDatabase()
      .then(function (db) {
        db.getAllAsync<T>(source, params)
          .then(function (rows) {
            resolve(rows);
          })
          .catch(function (err) {
            console.error('[Datastore.all] query failed', source, err);
            reject(err);
          });
      })
      .catch(function (err) {
        console.error('[Datastore.all] no database', err);
        reject(err);
      });
  });
};

const mealColumns =
  'id, meal_id AS mealId, date, food_id AS foodId, food_name AS foodName, amount, unit, calories, protein, carbs, fat, created_at AS createdAt';
const mealRowColumns = 'id, date, time, name, created_at AS createdAt';
const customFoodColumns = 'id, name, category, unit, per, calories, protein, carbs, fat, unit_note AS unitNote, hidden';
const workoutColumns =
  'id, date, exercise_id AS exerciseId, name, kind, muscles, duration_min AS durationMin, set_list AS setList, sets, reps, weight_kg AS weightKg, ' +
  'distance_km AS distanceKm, calories_burned AS caloriesBurned, bodyweight, notes, created_at AS createdAt';
const customExerciseColumns = 'id, name, kind, muscles, met, bodyweight, hidden';
const templateColumns = 'id, name, exercise_ids AS exerciseIds, created_at AS createdAt';

// Muscle groups are stored as one comma-separated text column ("quads,glutes").
const splitMuscles = (text: string): string[] => (text ? text.split(',').filter((muscle) => muscle.length > 0) : []);

type WorkoutRow = Omit<Workout, 'muscles' | 'setList' | 'bodyweight'> & { muscles: string; setList: string; bodyweight: number };
type CustomExerciseRow = Omit<CustomExercise, 'muscles' | 'bodyweight'> & { muscles: string; bodyweight: number };
type TemplateRow = Omit<WorkoutTemplate, 'exerciseIds'> & { exerciseIds: string };

const toWorkout = (row: WorkoutRow): Workout => ({
  ...row,
  muscles: splitMuscles(row.muscles),
  setList: row.setList ? JSON.parse(row.setList) : [],
  bodyweight: row.bodyweight === 1,
});
const toCustomExercise = (row: CustomExerciseRow): CustomExercise => ({ ...row, muscles: splitMuscles(row.muscles), bodyweight: row.bodyweight === 1 });
const toTemplate = (row: TemplateRow): WorkoutTemplate => ({ ...row, exerciseIds: JSON.parse(row.exerciseIds) });

// ---------- start-up ----------

export const initDatabaseRequest = (): Promise<void> => {
  return new Promise(function (resolve, reject) {
    getDatabase()
      .then(function () {
        resolve();
      })
      .catch(function (err) {
        console.error('[Datastore.initDatabaseRequest] init failed', err);
        reject({ title: 'Database', message: 'Could not open the database on this phone' });
      });
  });
};

// ---------- meals ----------

// The day's meals, earliest first, each with its foods and calorie total.
export const getMealsForDayRequest = (date: string): Promise<Meal[]> => {
  return new Promise(function (resolve, reject) {
    all<MealRow>('SELECT ' + mealRowColumns + ' FROM meals WHERE date = ? ORDER BY time, id', [date])
      .then(function (meals) {
        all<MealEntry>('SELECT ' + mealColumns + ' FROM meal_entries WHERE date = ? ORDER BY id', [date])
          .then(function (entries) {
            resolve(
              meals.map((meal) => {
                const mealEntries = entries.filter((entry) => entry.mealId === meal.id);
                return {
                  ...meal,
                  entries: mealEntries,
                  calories: mealEntries.reduce((sum, entry) => sum + entry.calories, 0),
                  protein: mealEntries.reduce((sum, entry) => sum + (entry.protein ? entry.protein : 0), 0),
                };
              }),
            );
          })
          .catch(function (err) {
            console.error('[Datastore.getMealsForDayRequest] entries failed', date, err);
            reject({ message: 'Could not load meals' });
          });
      })
      .catch(function (err) {
        console.error('[Datastore.getMealsForDayRequest] meals failed', date, err);
        reject({ message: 'Could not load meals' });
      });
  });
};

// Creates a meal and resolves its new id.
export const addMealRequest = (date: string, time: string, name: string): Promise<number> => {
  return new Promise(function (resolve, reject) {
    run('INSERT INTO meals (date, time, name, created_at) VALUES (?, ?, ?, ?)', [date, time, name, new Date().toISOString()])
      .then(function (result) {
        resolve(result.lastInsertRowId);
      })
      .catch(function (err) {
        console.error('[Datastore.addMealRequest] failed', date, time, err);
        reject({ message: 'Could not add the meal' });
      });
  });
};

export const updateMealRequest = (id: number, time: string, name: string): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('UPDATE meals SET time = ?, name = ? WHERE id = ?', [time, name, id])
      .then(function () {
        resolve('Meal updated');
      })
      .catch(function (err) {
        console.error('[Datastore.updateMealRequest] failed', id, err);
        reject({ message: 'Could not update the meal' });
      });
  });
};

// Deletes the meal and every food logged in it.
export const deleteMealRequest = (id: number): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM meal_entries WHERE meal_id = ?', [id])
      .then(function () {
        run('DELETE FROM meals WHERE id = ?', [id])
          .then(function () {
            resolve('Meal deleted');
          })
          .catch(function (err) {
            console.error('[Datastore.deleteMealRequest] delete meal failed', id, err);
            reject({ message: 'Could not delete the meal' });
          });
      })
      .catch(function (err) {
        console.error('[Datastore.deleteMealRequest] delete entries failed', id, err);
        reject({ message: 'Could not delete the meal' });
      });
  });
};

export const addMealEntryRequest = (entry: NewMealEntry): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run(
      'INSERT INTO meal_entries (meal_id, date, meal_type, food_id, food_name, amount, unit, calories, protein, carbs, fat, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [entry.mealId, entry.date, '', entry.foodId, entry.foodName, entry.amount, entry.unit, entry.calories, entry.protein, entry.carbs, entry.fat, new Date().toISOString()],
    )
      .then(function () {
        resolve('Food added');
      })
      .catch(function (err) {
        console.error('[Datastore.addMealEntryRequest] failed', entry.mealId, entry.foodId, err);
        reject({ message: 'Could not save the food' });
      });
  });
};

export const deleteMealEntryRequest = (id: number): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM meal_entries WHERE id = ?', [id])
      .then(function () {
        resolve('Food removed');
      })
      .catch(function (err) {
        console.error('[Datastore.deleteMealEntryRequest] failed', id, err);
        reject({ message: 'Could not delete the entry' });
      });
  });
};

// ---------- food list (bundled foods.json + the person's own additions and edits) ----------

export const getCustomFoodsRequest = (): Promise<CustomFood[]> => {
  return new Promise(function (resolve, reject) {
    all<CustomFood>('SELECT ' + customFoodColumns + ' FROM custom_foods ORDER BY name', [])
      .then(function (rows) {
        resolve(rows);
      })
      .catch(function (err) {
        console.error('[Datastore.getCustomFoodsRequest] failed', err);
        reject({ message: 'Could not load your foods' });
      });
  });
};

// Adds or replaces a food. Using a bundled food's id overrides that food.
export const saveCustomFoodRequest = (food: Food, hidden: boolean): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run(
      'INSERT INTO custom_foods (id, name, category, unit, per, calories, protein, carbs, fat, unit_note, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ' +
        'ON CONFLICT(id) DO UPDATE SET name = excluded.name, category = excluded.category, unit = excluded.unit, per = excluded.per, ' +
        'calories = excluded.calories, protein = excluded.protein, carbs = excluded.carbs, fat = excluded.fat, unit_note = excluded.unit_note, hidden = excluded.hidden',
      [food.id, food.name, food.category, food.unit, food.per, food.calories, food.protein, food.carbs, food.fat, food.unitNote ? food.unitNote : '', hidden ? 1 : 0],
    )
      .then(function () {
        resolve(hidden ? 'Food removed' : 'Food saved');
      })
      .catch(function (err) {
        console.error('[Datastore.saveCustomFoodRequest] failed', food.id, err);
        reject({ message: 'Could not save the food' });
      });
  });
};

// Drops the person's change, so a bundled food goes back to its original values.
export const deleteCustomFoodRequest = (id: string): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM custom_foods WHERE id = ?', [id])
      .then(function () {
        resolve('Food removed');
      })
      .catch(function (err) {
        console.error('[Datastore.deleteCustomFoodRequest] failed', id, err);
        reject({ message: 'Could not remove the food' });
      });
  });
};

// A macro from an imported file: a number, or null when the file has none (older exports).
const macroOrNull = (value: number | null | undefined): number | null => (typeof value === 'number' ? value : null);

// Saves every food of an imported food list as the person's own (adds new, replaces same id).
export const importFoodsRequest = (foods: Food[]): Promise<string> => {
  return new Promise(function (resolve, reject) {
    getDatabase()
      .then(function (db) {
        db.withTransactionAsync(async () => {
          for (const food of foods) {
            await db.runAsync(
              'INSERT INTO custom_foods (id, name, category, unit, per, calories, protein, carbs, fat, unit_note, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0) ' +
                'ON CONFLICT(id) DO UPDATE SET name = excluded.name, category = excluded.category, unit = excluded.unit, per = excluded.per, ' +
                'calories = excluded.calories, protein = excluded.protein, carbs = excluded.carbs, fat = excluded.fat, unit_note = excluded.unit_note, hidden = 0',
              [food.id, food.name, food.category, food.unit, food.per, food.calories, macroOrNull(food.protein), macroOrNull(food.carbs), macroOrNull(food.fat), food.unitNote ? food.unitNote : ''],
            );
          }
        })
          .then(function () {
            resolve(foods.length + ' foods imported');
          })
          .catch(function (err) {
            console.error('[Datastore.importFoodsRequest] transaction failed', foods.length, err);
            reject({ message: 'Import failed. Your food list was not changed.' });
          });
      })
      .catch(function (err) {
        console.error('[Datastore.importFoodsRequest] no database', err);
        reject({ message: 'Could not open the database' });
      });
  });
};

// ---------- calendar ----------

// The summary being built for a date, created empty the first time the date is seen.
const summaryFor = (byDate: Record<string, DaySummary>, date: string): DaySummary => {
  if (!byDate[date]) {
    byDate[date] = { date: date, calories: 0, protein: 0, meals: 0, workoutMin: 0, weightKg: null, muscles: [] };
  } else {
    // already started for this date
  }
  return byDate[date];
};

// One summary per day that has anything logged, between two dates (both included).
export const getDaySummariesRequest = (from: string, to: string): Promise<DaySummary[]> => {
  return new Promise(function (resolve, reject) {
    Promise.all([
      all<{ date: string; calories: number; protein: number | null }>(
        'SELECT date, SUM(calories) AS calories, SUM(protein) AS protein FROM meal_entries WHERE date BETWEEN ? AND ? GROUP BY date',
        [from, to],
      ),
      all<{ date: string; meals: number }>('SELECT date, COUNT(*) AS meals FROM meals WHERE date BETWEEN ? AND ? GROUP BY date', [from, to]),
      all<{ date: string; minutes: number }>('SELECT date, SUM(duration_min) AS minutes FROM workouts WHERE date BETWEEN ? AND ? GROUP BY date', [from, to]),
      all<{ date: string; weightKg: number }>('SELECT date, weight_kg AS weightKg FROM weights WHERE date BETWEEN ? AND ?', [from, to]),
      all<{ date: string; muscles: string }>('SELECT date, muscles FROM workouts WHERE date BETWEEN ? AND ?', [from, to]),
    ])
      .then(function (results) {
        const byDate: Record<string, DaySummary> = {};
        results[0].forEach((row) => {
          const summary = summaryFor(byDate, row.date);
          summary.calories = row.calories;
          summary.protein = row.protein ? row.protein : 0;
        });
        results[1].forEach((row) => { summaryFor(byDate, row.date).meals = row.meals; });
        results[2].forEach((row) => { summaryFor(byDate, row.date).workoutMin = row.minutes; });
        results[3].forEach((row) => { summaryFor(byDate, row.date).weightKg = row.weightKg; });
        results[4].forEach((row) => {
          const summary = summaryFor(byDate, row.date);
          splitMuscles(row.muscles).forEach((muscle) => {
            if (!summary.muscles.includes(muscle)) {
              summary.muscles.push(muscle);
            } else {
              // already counted for this day
            }
          });
        });
        resolve(Object.values(byDate));
      })
      .catch(function (err) {
        console.error('[Datastore.getDaySummariesRequest] failed', from, to, err);
        reject({ message: 'Could not load the calendar' });
      });
  });
};

// ---------- workouts ----------

export const getWorkoutsRequest = (date: string): Promise<Workout[]> => {
  return new Promise(function (resolve, reject) {
    all<WorkoutRow>('SELECT ' + workoutColumns + ' FROM workouts WHERE date = ? ORDER BY id', [date])
      .then(function (rows) {
        resolve(rows.map(toWorkout));
      })
      .catch(function (err) {
        console.error('[Datastore.getWorkoutsRequest] failed', date, err);
        reject({ message: 'Could not load workouts' });
      });
  });
};

// Logs one exercise and resolves its new id (a running template uses it to undo a save).
export const addWorkoutRequest = (workout: NewWorkout): Promise<number> => {
  return new Promise(function (resolve, reject) {
    run(
      'INSERT INTO workouts (date, exercise_id, name, kind, muscles, duration_min, set_list, sets, reps, weight_kg, distance_km, calories_burned, bodyweight, notes, created_at) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        workout.date,
        workout.exerciseId,
        workout.name,
        workout.kind,
        workout.muscles.join(','),
        workout.durationMin,
        workout.setList.length > 0 ? JSON.stringify(workout.setList) : '',
        workout.sets,
        workout.reps,
        workout.weightKg,
        workout.distanceKm,
        workout.caloriesBurned,
        workout.bodyweight ? 1 : 0,
        workout.notes,
        new Date().toISOString(),
      ],
    )
      .then(function (result) {
        resolve(result.lastInsertRowId);
      })
      .catch(function (err) {
        console.error('[Datastore.addWorkoutRequest] failed', workout.exerciseId, err);
        reject({ message: 'Could not save the exercise' });
      });
  });
};

export const deleteWorkoutRequest = (id: number): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM workouts WHERE id = ?', [id])
      .then(function () {
        resolve('Exercise deleted');
      })
      .catch(function (err) {
        console.error('[Datastore.deleteWorkoutRequest] failed', id, err);
        reject({ message: 'Could not delete the exercise' });
      });
  });
};

// Personal records per exercise id, over every logged entry (utils/Records.ts works them out).
export const getPersonalRecordsRequest = (): Promise<Record<string, PersonalRecord>> => {
  return new Promise(function (resolve, reject) {
    all<WorkoutRow>('SELECT ' + workoutColumns + ' FROM workouts ORDER BY date, id', [])
      .then(function (rows) {
        resolve(recordsByExercise(rows.map(toWorkout)));
      })
      .catch(function (err) {
        console.error('[Datastore.getPersonalRecordsRequest] failed', err);
        reject({ message: 'Could not load personal records' });
      });
  });
};

// Days each muscle group was trained between two dates (both included), most trained first.
export const getMuscleCountsRequest = (from: string, to: string): Promise<MuscleCount[]> => {
  return new Promise(function (resolve, reject) {
    all<{ date: string; muscles: string }>('SELECT date, muscles FROM workouts WHERE date BETWEEN ? AND ?', [from, to])
      .then(function (rows) {
        const daysByMuscle: Record<string, string[]> = {};
        rows.forEach((row) => {
          splitMuscles(row.muscles).forEach((muscle) => {
            const days = daysByMuscle[muscle] ? daysByMuscle[muscle] : [];
            if (!days.includes(row.date)) {
              days.push(row.date);
            } else {
              // same muscle twice on one day counts once
            }
            daysByMuscle[muscle] = days;
          });
        });
        resolve(
          Object.keys(daysByMuscle)
            .map((muscle) => ({ muscle: muscle, days: daysByMuscle[muscle].length }))
            .sort((a, b) => b.days - a.days),
        );
      })
      .catch(function (err) {
        console.error('[Datastore.getMuscleCountsRequest] failed', from, to, err);
        reject({ message: 'Could not load muscle groups' });
      });
  });
};

// ---------- workout templates (saved routines) ----------

export const getTemplatesRequest = (): Promise<WorkoutTemplate[]> => {
  return new Promise(function (resolve, reject) {
    all<TemplateRow>('SELECT ' + templateColumns + ' FROM workout_templates ORDER BY name', [])
      .then(function (rows) {
        resolve(rows.map(toTemplate));
      })
      .catch(function (err) {
        console.error('[Datastore.getTemplatesRequest] failed', err);
        reject({ message: 'Could not load your templates' });
      });
  });
};

export const getTemplateRequest = (id: number): Promise<WorkoutTemplate | null> => {
  return new Promise(function (resolve, reject) {
    all<TemplateRow>('SELECT ' + templateColumns + ' FROM workout_templates WHERE id = ?', [id])
      .then(function (rows) {
        resolve(rows.length > 0 ? toTemplate(rows[0]) : null);
      })
      .catch(function (err) {
        console.error('[Datastore.getTemplateRequest] failed', id, err);
        reject({ message: 'Could not load the template' });
      });
  });
};

// Creates a template (id 0) or updates an existing one.
export const saveTemplateRequest = (id: number, name: string, exerciseIds: string[]): Promise<string> => {
  return new Promise(function (resolve, reject) {
    const step =
      id > 0
        ? run('UPDATE workout_templates SET name = ?, exercise_ids = ? WHERE id = ?', [name, JSON.stringify(exerciseIds), id])
        : run('INSERT INTO workout_templates (name, exercise_ids, created_at) VALUES (?, ?, ?)', [name, JSON.stringify(exerciseIds), new Date().toISOString()]);
    step
      .then(function () {
        resolve('Template saved');
      })
      .catch(function (err) {
        console.error('[Datastore.saveTemplateRequest] failed', id, name, err);
        reject({ message: 'Could not save the template' });
      });
  });
};

export const deleteTemplateRequest = (id: number): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM workout_templates WHERE id = ?', [id])
      .then(function () {
        resolve('Template deleted');
      })
      .catch(function (err) {
        console.error('[Datastore.deleteTemplateRequest] failed', id, err);
        reject({ message: 'Could not delete the template' });
      });
  });
};

// ---------- exercise list (bundled exercises.json + the person's own) ----------

export const getCustomExercisesRequest = (): Promise<CustomExercise[]> => {
  return new Promise(function (resolve, reject) {
    all<CustomExerciseRow>('SELECT ' + customExerciseColumns + ' FROM custom_exercises ORDER BY name', [])
      .then(function (rows) {
        resolve(rows.map(toCustomExercise));
      })
      .catch(function (err) {
        console.error('[Datastore.getCustomExercisesRequest] failed', err);
        reject({ message: 'Could not load your exercises' });
      });
  });
};

// The full exercise list the app uses (bundled + the person's changes).
export const getExercisesRequest = (): Promise<Exercise[]> => {
  return new Promise(function (resolve, reject) {
    getCustomExercisesRequest()
      .then(function (custom) {
        resolve(mergeExercises(custom));
      })
      .catch(function (err) {
        console.error('[Datastore.getExercisesRequest] failed', err);
        reject(err);
      });
  });
};

// Adds or replaces an exercise. Using a bundled exercise's id overrides it; hidden removes it from the list.
export const saveCustomExerciseRequest = (exercise: Exercise, hidden: boolean): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run(
      'INSERT INTO custom_exercises (id, name, kind, muscles, met, bodyweight, hidden) VALUES (?, ?, ?, ?, ?, ?, ?) ' +
        'ON CONFLICT(id) DO UPDATE SET name = excluded.name, kind = excluded.kind, muscles = excluded.muscles, met = excluded.met, ' +
        'bodyweight = excluded.bodyweight, hidden = excluded.hidden',
      [exercise.id, exercise.name, exercise.kind, exercise.muscles.join(','), exercise.met, exercise.bodyweight ? 1 : 0, hidden ? 1 : 0],
    )
      .then(function () {
        resolve(hidden ? 'Exercise removed' : 'Exercise saved');
      })
      .catch(function (err) {
        console.error('[Datastore.saveCustomExerciseRequest] failed', exercise.id, err);
        reject({ message: 'Could not save the exercise' });
      });
  });
};

export const deleteCustomExerciseRequest = (id: string): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM custom_exercises WHERE id = ?', [id])
      .then(function () {
        resolve('Exercise removed');
      })
      .catch(function (err) {
        console.error('[Datastore.deleteCustomExerciseRequest] failed', id, err);
        reject({ message: 'Could not remove the exercise' });
      });
  });
};

// ---------- settings (key / value) ----------

export const getSettingsRequest = (): Promise<Record<string, string>> => {
  return new Promise(function (resolve, reject) {
    all<{ key: string; value: string }>('SELECT key, value FROM settings', [])
      .then(function (rows) {
        const settings: Record<string, string> = {};
        rows.forEach((row) => {
          settings[row.key] = row.value;
        });
        resolve(settings);
      })
      .catch(function (err) {
        console.error('[Datastore.getSettingsRequest] failed', err);
        reject({ message: 'Could not load settings' });
      });
  });
};

export const saveSettingRequest = (key: string, value: string): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, value])
      .then(function () {
        resolve('Saved');
      })
      .catch(function (err) {
        console.error('[Datastore.saveSettingRequest] failed', key, err);
        reject({ message: 'Could not save the setting' });
      });
  });
};

// ---------- profile (kept as one JSON value in settings) ----------

const emptyProfile: Profile = { name: '', sex: '', age: null, heightCm: null };

export const getProfileRequest = (): Promise<Profile> => {
  return new Promise(function (resolve, reject) {
    getSettingsRequest()
      .then(function (settings) {
        if (settings.profile) {
          resolve({ ...emptyProfile, ...JSON.parse(settings.profile) });
        } else {
          resolve(emptyProfile);
        }
      })
      .catch(function (err) {
        console.error('[Datastore.getProfileRequest] failed', err);
        reject({ message: 'Could not load your profile' });
      });
  });
};

export const saveProfileRequest = (profile: Profile): Promise<string> => {
  return new Promise(function (resolve, reject) {
    saveSettingRequest('profile', JSON.stringify(profile))
      .then(function () {
        resolve('Profile saved');
      })
      .catch(function (err) {
        console.error('[Datastore.saveProfileRequest] failed', err);
        reject({ message: 'Could not save your profile' });
      });
  });
};

// ---------- weight history (one entry per day; logging again the same day replaces it) ----------

export const getWeightsRequest = (): Promise<WeightEntry[]> => {
  return new Promise(function (resolve, reject) {
    all<WeightEntry>('SELECT id, date, weight_kg AS weightKg FROM weights ORDER BY date DESC', [])
      .then(function (rows) {
        resolve(rows);
      })
      .catch(function (err) {
        console.error('[Datastore.getWeightsRequest] failed', err);
        reject({ message: 'Could not load weight history' });
      });
  });
};

export const saveWeightRequest = (date: string, weightKg: number): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('INSERT INTO weights (date, weight_kg) VALUES (?, ?) ON CONFLICT(date) DO UPDATE SET weight_kg = excluded.weight_kg', [
      date,
      weightKg,
    ])
      .then(function () {
        resolve('Weight logged');
      })
      .catch(function (err) {
        console.error('[Datastore.saveWeightRequest] failed', date, err);
        reject({ message: 'Could not save the weight' });
      });
  });
};

export const deleteWeightRequest = (id: number): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM weights WHERE id = ?', [id])
      .then(function () {
        resolve('Weight entry deleted');
      })
      .catch(function (err) {
        console.error('[Datastore.deleteWeightRequest] failed', id, err);
        reject({ message: 'Could not delete the weight entry' });
      });
  });
};

// ---------- dashboard ----------

export const getDailyCaloriesRequest = (from: string, to: string): Promise<DayValue[]> => {
  return new Promise(function (resolve, reject) {
    all<DayValue>(
      'SELECT date, SUM(calories) AS value FROM meal_entries WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date',
      [from, to],
    )
      .then(function (rows) {
        resolve(rows);
      })
      .catch(function (err) {
        console.error('[Datastore.getDailyCaloriesRequest] failed', from, to, err);
        reject({ message: 'Could not load calories' });
      });
  });
};

export const getTopFoodsRequest = (from: string, to: string): Promise<FoodCount[]> => {
  return new Promise(function (resolve, reject) {
    all<FoodCount>(
      'SELECT food_name AS foodName, COUNT(*) AS times, SUM(calories) AS calories FROM meal_entries WHERE date BETWEEN ? AND ? GROUP BY food_name ORDER BY times DESC, calories DESC LIMIT ?',
      [from, to, topFoodsCount],
    )
      .then(function (rows) {
        resolve(rows);
      })
      .catch(function (err) {
        console.error('[Datastore.getTopFoodsRequest] failed', from, to, err);
        reject({ message: 'Could not load top foods' });
      });
  });
};

export const getDailyWorkoutMinutesRequest = (from: string, to: string): Promise<DayValue[]> => {
  return new Promise(function (resolve, reject) {
    all<DayValue>(
      'SELECT date, SUM(duration_min) AS value FROM workouts WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date',
      [from, to],
    )
      .then(function (rows) {
        resolve(rows);
      })
      .catch(function (err) {
        console.error('[Datastore.getDailyWorkoutMinutesRequest] failed', from, to, err);
        reject({ message: 'Could not load workouts' });
      });
  });
};

export const getWeightTrendRequest = (from: string, to: string): Promise<DayValue[]> => {
  return new Promise(function (resolve, reject) {
    all<DayValue>('SELECT date, weight_kg AS value FROM weights WHERE date BETWEEN ? AND ? ORDER BY date', [from, to])
      .then(function (rows) {
        resolve(rows);
      })
      .catch(function (err) {
        console.error('[Datastore.getWeightTrendRequest] failed', from, to, err);
        reject({ message: 'Could not load weight trend' });
      });
  });
};

// The most recent weight, or null when none is logged (used for calories burned).
export const getLatestWeightRequest = (): Promise<number | null> => {
  return new Promise(function (resolve, reject) {
    all<{ weightKg: number }>('SELECT weight_kg AS weightKg FROM weights ORDER BY date DESC LIMIT 1', [])
      .then(function (rows) {
        resolve(rows.length > 0 ? rows[0].weightKg : null);
      })
      .catch(function (err) {
        console.error('[Datastore.getLatestWeightRequest] failed', err);
        reject({ message: 'Could not load your weight' });
      });
  });
};

// ---------- backup / restore ----------

// Everything on the phone as one JSON-ready object (used by the Drive and file backups).
export const exportAllDataRequest = (): Promise<BackupData> => {
  return new Promise(function (resolve, reject) {
    getDatabase()
      .then(function (db) {
        Promise.all([
          db.getAllAsync<MealEntry>('SELECT ' + mealColumns + ' FROM meal_entries ORDER BY id'),
          db.getAllAsync<WorkoutRow>('SELECT ' + workoutColumns + ' FROM workouts ORDER BY id'),
          db.getAllAsync<WeightEntry>('SELECT id, date, weight_kg AS weightKg FROM weights ORDER BY date'),
          db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings'),
          db.getAllAsync<MealRow>('SELECT ' + mealRowColumns + ' FROM meals ORDER BY id'),
          db.getAllAsync<CustomFood>('SELECT ' + customFoodColumns + ' FROM custom_foods ORDER BY id'),
          db.getAllAsync<CustomExerciseRow>('SELECT ' + customExerciseColumns + ' FROM custom_exercises ORDER BY id'),
          db.getAllAsync<TemplateRow>('SELECT ' + templateColumns + ' FROM workout_templates ORDER BY id'),
        ])
          .then(function (results) {
            const settings: Record<string, string> = {};
            results[3].forEach((row) => {
              settings[row.key] = row.value;
            });
            resolve({
              app: 'health-tracker',
              version: backupVersion,
              exportedAt: new Date().toISOString(),
              profile: settings.profile ? JSON.parse(settings.profile) : emptyProfile,
              mealList: results[4],
              meals: results[0],
              customFoods: results[5],
              customExercises: results[6].map(toCustomExercise),
              templates: results[7].map(toTemplate),
              workouts: results[1].map(toWorkout),
              weights: results[2],
              settings: settings,
            });
          })
          .catch(function (err) {
            console.error('[Datastore.exportAllDataRequest] read tables failed', err);
            reject({ message: 'Could not read your data for the backup' });
          });
      })
      .catch(function (err) {
        console.error('[Datastore.exportAllDataRequest] no database', err);
        reject({ message: 'Could not open the database' });
      });
  });
};

// Replaces all data with a backup, inside one transaction so a failure leaves the old data intact.
export const importAllDataRequest = (backup: BackupData): Promise<string> => {
  return new Promise(function (resolve, reject) {
    if (backup && backup.app === 'health-tracker' && Array.isArray(backup.meals)) {
      getDatabase()
        .then(function (db) {
          db.withTransactionAsync(async () => {
            await db.execAsync(
              'DELETE FROM meal_entries; DELETE FROM meals; DELETE FROM custom_foods; DELETE FROM custom_exercises; DELETE FROM workout_templates; DELETE FROM workouts; ' +
                'DELETE FROM weights; DELETE FROM settings;',
            );
            const mealList = backup.mealList ? backup.mealList : [];
            for (const meal of mealList) {
              await db.runAsync('INSERT INTO meals (id, date, time, name, created_at) VALUES (?, ?, ?, ?, ?)', [
                meal.id, meal.date, meal.time, meal.name, meal.createdAt,
              ]);
            }
            for (const m of backup.meals) {
              await db.runAsync(
                'INSERT INTO meal_entries (id, meal_id, date, meal_type, food_id, food_name, amount, unit, calories, protein, carbs, fat, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [m.id, m.mealId ? m.mealId : null, m.date, m.mealType ? m.mealType : '', m.foodId, m.foodName, m.amount, m.unit, m.calories,
                  macroOrNull(m.protein), macroOrNull(m.carbs), macroOrNull(m.fat), m.createdAt],
              );
            }
            if (mealList.length === 0 && backup.meals.length > 0) {
              // a backup from version 1 (fixed meal types): group its entries the same way the v2 migration does
              const groupStep = migrationToV2.slice(migrationToV2.indexOf('INSERT INTO meals'), migrationToV2.indexOf('CREATE INDEX IF NOT EXISTS idx_meal_entries_meal'));
              await db.execAsync(groupStep);
            } else {
              // meals came with the backup
            }
            const customFoods = backup.customFoods ? backup.customFoods : [];
            for (const f of customFoods) {
              await db.runAsync(
                'INSERT INTO custom_foods (id, name, category, unit, per, calories, protein, carbs, fat, unit_note, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [f.id, f.name, f.category, f.unit, f.per, f.calories, macroOrNull(f.protein), macroOrNull(f.carbs), macroOrNull(f.fat), f.unitNote ? f.unitNote : '', f.hidden],
              );
            }
            // entries from a backup made before macros existed get them from the bundled foods
            await db.execAsync(macroBackfill());
            const customExercises = backup.customExercises ? backup.customExercises : [];
            for (const e of customExercises) {
              await db.runAsync('INSERT INTO custom_exercises (id, name, kind, muscles, met, bodyweight, hidden) VALUES (?, ?, ?, ?, ?, ?, ?)', [
                e.id, e.name, e.kind, e.muscles.join(','), e.met, e.bodyweight ? 1 : 0, e.hidden,
              ]);
            }
            // fields added in version 3 are missing from older backups: defaults, then the old-name mapping
            for (const w of backup.workouts) {
              await db.runAsync(
                'INSERT INTO workouts (id, date, exercise_id, name, kind, muscles, duration_min, set_list, sets, reps, weight_kg, distance_km, calories_burned, bodyweight, notes, created_at) ' +
                  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                  w.id, w.date, w.exerciseId ? w.exerciseId : '', w.name, w.kind ? w.kind : 'other', w.muscles ? w.muscles.join(',') : '',
                  w.durationMin, w.setList && w.setList.length > 0 ? JSON.stringify(w.setList) : '', w.sets ? w.sets : null, w.reps ? w.reps : null, w.weightKg !== undefined ? w.weightKg : null,
                  w.distanceKm ? w.distanceKm : null, w.caloriesBurned ? w.caloriesBurned : 0, w.bodyweight ? 1 : 0, w.notes, w.createdAt,
                ],
              );
            }
            await db.execAsync(legacyWorkoutMapping);
            const templates = backup.templates ? backup.templates : [];
            for (const t of templates) {
              await db.runAsync('INSERT INTO workout_templates (id, name, exercise_ids, created_at) VALUES (?, ?, ?, ?)', [
                t.id, t.name, JSON.stringify(t.exerciseIds), t.createdAt,
              ]);
            }
            for (const w of backup.weights) {
              await db.runAsync('INSERT INTO weights (id, date, weight_kg) VALUES (?, ?, ?)', [w.id, w.date, w.weightKg]);
            }
            for (const key of Object.keys(backup.settings)) {
              await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', [key, backup.settings[key]]);
            }
          })
            .then(function () {
              resolve('Data restored');
            })
            .catch(function (err) {
              console.error('[Datastore.importAllDataRequest] transaction failed', err);
              reject({ message: 'Restore failed. Your existing data was kept.' });
            });
        })
        .catch(function (err) {
          console.error('[Datastore.importAllDataRequest] no database', err);
          reject({ message: 'Could not open the database' });
        });
    } else {
      reject({ message: 'This file is not a Health Tracker backup' });
    }
  });
};

// The full food list the app uses (bundled + the person's changes).
export const getFoodsRequest = (): Promise<Food[]> => {
  return new Promise(function (resolve, reject) {
    getCustomFoodsRequest()
      .then(function (custom) {
        resolve(mergeFoods(custom));
      })
      .catch(function (err) {
        console.error('[Datastore.getFoodsRequest] failed', err);
        reject(err);
      });
  });
};

// ---------- rest timer (one JSON value in settings) ----------

export const getRestTimerRequest = (): Promise<RestTimerSettings> => {
  return new Promise(function (resolve, reject) {
    getSettingsRequest()
      .then(function (settings) {
        if (settings.restTimer) {
          resolve(JSON.parse(settings.restTimer));
        } else {
          resolve(defaultRestTimer);
        }
      })
      .catch(function (err) {
        console.error('[Datastore.getRestTimerRequest] failed', err);
        reject({ message: 'Could not load the rest timer settings' });
      });
  });
};

export const saveRestTimerRequest = (restTimer: RestTimerSettings): Promise<string> => {
  return new Promise(function (resolve, reject) {
    saveSettingRequest('restTimer', JSON.stringify(restTimer))
      .then(function () {
        resolve('Rest timer saved');
      })
      .catch(function (err) {
        console.error('[Datastore.saveRestTimerRequest] failed', err);
        reject({ message: 'Could not save the rest timer settings' });
      });
  });
};

// ---------- calorie goal (one JSON value in settings) ----------

// The goal, or null when the person has not set one.
export const getGoalRequest = (): Promise<CalorieGoal | null> => {
  return new Promise(function (resolve, reject) {
    getSettingsRequest()
      .then(function (settings) {
        if (settings.calorieGoal) {
          resolve(JSON.parse(settings.calorieGoal));
        } else {
          resolve(null);
        }
      })
      .catch(function (err) {
        console.error('[Datastore.getGoalRequest] failed', err);
        reject({ message: 'Could not load your goal' });
      });
  });
};

// Saves the goal; null removes it.
export const saveGoalRequest = (goal: CalorieGoal | null): Promise<string> => {
  return new Promise(function (resolve, reject) {
    saveSettingRequest('calorieGoal', goal ? JSON.stringify(goal) : '')
      .then(function () {
        resolve(goal ? 'Goal saved' : 'Goal removed');
      })
      .catch(function (err) {
        console.error('[Datastore.saveGoalRequest] failed', err);
        reject({ message: 'Could not save your goal' });
      });
  });
};

// The person's daily protein target in grams, or null when none is set.
export const getProteinTargetRequest = (): Promise<number | null> => {
  return new Promise(function (resolve, reject) {
    getSettingsRequest()
      .then(function (settings) {
        if (settings.proteinTarget && Number(settings.proteinTarget) > 0) {
          resolve(Number(settings.proteinTarget));
        } else {
          resolve(null);
        }
      })
      .catch(function (err) {
        console.error('[Datastore.getProteinTargetRequest] failed', err);
        reject({ message: 'Could not load your protein target' });
      });
  });
};

// Saves the protein target (null removes it).
export const saveProteinTargetRequest = (grams: number | null): Promise<string> => {
  return new Promise(function (resolve, reject) {
    saveSettingRequest('proteinTarget', grams ? String(grams) : '')
      .then(function () {
        resolve(grams ? 'Protein target saved' : 'Protein target removed');
      })
      .catch(function (err) {
        console.error('[Datastore.saveProteinTargetRequest] failed', grams, err);
        reject({ message: 'Could not save your protein target' });
      });
  });
};

// Lock screen / always-on display switches; missing keys (older saves) count as on.
export const getAodSettingsRequest = (): Promise<AodSettings> => {
  return new Promise(function (resolve, reject) {
    getSettingsRequest()
      .then(function (settings) {
        if (settings.aod) {
          resolve({ ...defaultAodSettings, ...JSON.parse(settings.aod) });
        } else {
          resolve(defaultAodSettings);
        }
      })
      .catch(function (err) {
        console.error('[Datastore.getAodSettingsRequest] failed', err);
        reject({ message: 'Could not load the lock screen settings' });
      });
  });
};

export const saveAodSettingsRequest = (aod: AodSettings): Promise<string> => {
  return new Promise(function (resolve, reject) {
    saveSettingRequest('aod', JSON.stringify(aod))
      .then(function () {
        resolve('Saved');
      })
      .catch(function (err) {
        console.error('[Datastore.saveAodSettingsRequest] failed', err);
        reject({ message: 'Could not save the lock screen settings' });
      });
  });
};
