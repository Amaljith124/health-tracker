// Datastore: the ONLY file that reads or writes the on-device SQLite database.
// It replaces Webservice.js from the web projects: pages call an exported <action>Request,
// which returns a Promise, and never touch SQLite themselves.
import * as SQLite from 'expo-sqlite';
import Config from '../config/Config';
import {
  BackupData,
  DayValue,
  FoodCount,
  MealEntry,
  NewMealEntry,
  NewWorkout,
  Profile,
  WeightEntry,
  Workout,
} from '../types/Models';
import { backupVersion, topFoodsCount } from '../constants/data';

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
  PRAGMA user_version = 1;
`;

const getDatabase = (): Promise<SQLite.SQLiteDatabase> => {
  return new Promise(function (resolve, reject) {
    if (database) {
      resolve(database);
    } else {
      SQLite.openDatabaseAsync(Config.databaseName)
        .then(function (opened) {
          opened
            .execAsync(schema)
            .then(function () {
              database = opened;
              resolve(opened);
            })
            .catch(function (err) {
              console.error('[Datastore.getDatabase] create tables failed', err);
              reject(err);
            });
        })
        .catch(function (err) {
          console.error('[Datastore.getDatabase] open failed', err);
          reject(err);
        });
    }
  });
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
  'id, date, meal_type AS mealType, food_id AS foodId, food_name AS foodName, amount, unit, calories, created_at AS createdAt';
const workoutColumns = 'id, date, name, duration_min AS durationMin, notes, created_at AS createdAt';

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

export const getMealEntriesRequest = (date: string): Promise<MealEntry[]> => {
  return new Promise(function (resolve, reject) {
    all<MealEntry>('SELECT ' + mealColumns + ' FROM meal_entries WHERE date = ? ORDER BY id', [date])
      .then(function (rows) {
        resolve(rows);
      })
      .catch(function (err) {
        console.error('[Datastore.getMealEntriesRequest] failed', date, err);
        reject({ message: 'Could not load meals' });
      });
  });
};

export const addMealEntryRequest = (entry: NewMealEntry): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run(
      'INSERT INTO meal_entries (date, meal_type, food_id, food_name, amount, unit, calories, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [entry.date, entry.mealType, entry.foodId, entry.foodName, entry.amount, entry.unit, entry.calories, new Date().toISOString()],
    )
      .then(function () {
        resolve('Food added');
      })
      .catch(function (err) {
        console.error('[Datastore.addMealEntryRequest] failed', entry.foodId, err);
        reject({ message: 'Could not save the food' });
      });
  });
};

export const deleteMealEntryRequest = (id: number): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM meal_entries WHERE id = ?', [id])
      .then(function () {
        resolve('Entry deleted');
      })
      .catch(function (err) {
        console.error('[Datastore.deleteMealEntryRequest] failed', id, err);
        reject({ message: 'Could not delete the entry' });
      });
  });
};

// ---------- workouts ----------

export const getWorkoutsRequest = (date: string): Promise<Workout[]> => {
  return new Promise(function (resolve, reject) {
    all<Workout>('SELECT ' + workoutColumns + ' FROM workouts WHERE date = ? ORDER BY id', [date])
      .then(function (rows) {
        resolve(rows);
      })
      .catch(function (err) {
        console.error('[Datastore.getWorkoutsRequest] failed', date, err);
        reject({ message: 'Could not load workouts' });
      });
  });
};

export const addWorkoutRequest = (workout: NewWorkout): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('INSERT INTO workouts (date, name, duration_min, notes, created_at) VALUES (?, ?, ?, ?, ?)', [
      workout.date,
      workout.name,
      workout.durationMin,
      workout.notes,
      new Date().toISOString(),
    ])
      .then(function () {
        resolve('Workout added');
      })
      .catch(function (err) {
        console.error('[Datastore.addWorkoutRequest] failed', workout.name, err);
        reject({ message: 'Could not save the workout' });
      });
  });
};

export const deleteWorkoutRequest = (id: number): Promise<string> => {
  return new Promise(function (resolve, reject) {
    run('DELETE FROM workouts WHERE id = ?', [id])
      .then(function () {
        resolve('Workout deleted');
      })
      .catch(function (err) {
        console.error('[Datastore.deleteWorkoutRequest] failed', id, err);
        reject({ message: 'Could not delete the workout' });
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

// ---------- backup / restore ----------

// Everything on the phone as one JSON-ready object (used by the Drive and file backups).
export const exportAllDataRequest = (): Promise<BackupData> => {
  return new Promise(function (resolve, reject) {
    getDatabase()
      .then(function (db) {
        Promise.all([
          db.getAllAsync<MealEntry>('SELECT ' + mealColumns + ' FROM meal_entries ORDER BY id'),
          db.getAllAsync<Workout>('SELECT ' + workoutColumns + ' FROM workouts ORDER BY id'),
          db.getAllAsync<WeightEntry>('SELECT id, date, weight_kg AS weightKg FROM weights ORDER BY date'),
          db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings'),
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
              meals: results[0],
              workouts: results[1],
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
            await db.execAsync('DELETE FROM meal_entries; DELETE FROM workouts; DELETE FROM weights; DELETE FROM settings;');
            for (const m of backup.meals) {
              await db.runAsync(
                'INSERT INTO meal_entries (id, date, meal_type, food_id, food_name, amount, unit, calories, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [m.id, m.date, m.mealType, m.foodId, m.foodName, m.amount, m.unit, m.calories, m.createdAt],
              );
            }
            for (const w of backup.workouts) {
              await db.runAsync(
                'INSERT INTO workouts (id, date, name, duration_min, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)',
                [w.id, w.date, w.name, w.durationMin, w.notes, w.createdAt],
              );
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
