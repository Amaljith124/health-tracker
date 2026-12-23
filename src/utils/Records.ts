// Personal records per exercise, worked out from its logged entries (pure helpers, no storage).
// Strength: the heaviest weight lifted (any set or drop part, with the most reps at that weight) and the
// most weight moved in one session; for sets without weight (bodyweight) the most reps in one set.
// Cardio: the longest distance and the longest time. Other: the longest time.
// Entries from before per-set logging count as `sets` sets of `reps / sets` reps at `weightKg`.
import TextCopy from '../constants/Text';
import { dateToShow } from './Date';
import { ExerciseKind, NewWorkout, PersonalRecord, RecordValue, SetPart, Workout } from '../types/Models';
import { setParts } from './Workout';

export const emptyRecord: PersonalRecord = { heaviest: null, volume: null, reps: null, distance: null, minutes: null };

// The set parts of an entry, also for entries logged before per-set rows.
const entryParts = (workout: NewWorkout): SetPart[] => {
  if (workout.setList.length > 0) {
    return workout.setList.reduce((parts: SetPart[], set) => [...parts, ...setParts(set)], []);
  } else if (workout.sets && workout.reps) {
    const perSet = Math.round(workout.reps / workout.sets);
    return Array.from({ length: workout.sets }, () => ({ reps: perSet, weightKg: workout.weightKg ? workout.weightKg : 0 }));
  } else {
    return [];
  }
};

const entryVolume = (workout: NewWorkout): number => entryParts(workout).reduce((sum, part) => sum + part.reps * part.weightKg, 0);

// Keeps the higher value; a tie keeps the earlier day (the day the record was first set).
const better = (current: RecordValue | null, value: number, date: string): RecordValue | null => {
  if (value <= 0) {
    return current;
  } else if (current === null || value > current.value) {
    return { value: value, date: date };
  } else {
    return current;
  }
};

// Adds one entry to a record and returns the new record (the old one is not changed).
export const addToRecord = (record: PersonalRecord, workout: NewWorkout): PersonalRecord => {
  let heaviest = record.heaviest;
  let reps = record.reps;
  entryParts(workout).forEach((part) => {
    if (part.weightKg > 0) {
      if (heaviest === null || part.weightKg > heaviest.value || (part.weightKg === heaviest.value && part.reps > heaviest.reps)) {
        heaviest = { value: part.weightKg, reps: part.reps, date: workout.date };
      } else {
        // not heavier, or the same weight for fewer reps
      }
    } else {
      reps = better(reps, part.reps, workout.date);
    }
  });
  return {
    heaviest: heaviest,
    volume: better(record.volume, entryVolume(workout), workout.date),
    reps: reps,
    distance: better(record.distance, workout.distanceKm ? workout.distanceKm : 0, workout.date),
    minutes: workout.kind === 'strength' ? record.minutes : better(record.minutes, workout.durationMin, workout.date),
  };
};

// Records per exercise id from a list of entries (any order).
export const recordsByExercise = (workouts: Workout[]): Record<string, PersonalRecord> => {
  const records: Record<string, PersonalRecord> = {};
  [...workouts]
    .sort((a, b) => (a.date === b.date ? a.id - b.id : a.date < b.date ? -1 : 1))
    .forEach((workout) => {
      records[workout.exerciseId] = addToRecord(records[workout.exerciseId] ? records[workout.exerciseId] : emptyRecord, workout);
    });
  return records;
};

export const hasRecord = (record: PersonalRecord): boolean =>
  record.heaviest !== null || record.volume !== null || record.reps !== null || record.distance !== null || record.minutes !== null;

// The kinds of record a new entry beats: [] when it beats none, or for a kind never logged before
// (a first log is not announced as a record).
export const beatenRecords = (record: PersonalRecord, workout: NewWorkout): (keyof PersonalRecord)[] => {
  const after = addToRecord(record, workout);
  const keys: (keyof PersonalRecord)[] = ['heaviest', 'volume', 'reps', 'distance', 'minutes'];
  return keys.filter((key) => {
    const before = record[key];
    const now = after[key];
    if (before === null || now === null) {
      return false;
    } else if (key === 'heaviest' && record.heaviest !== null && after.heaviest !== null && now.value === before.value) {
      return after.heaviest.reps > record.heaviest.reps;
    } else {
      return now.value > before.value;
    }
  });
};

export type RecordLine = { key: keyof PersonalRecord; label: string; value: string; date: string };

// The value of one record as shown: "62.5 kg × 6", "1240 kg", "15", "5.2 km", "45 min".
const recordValueText = (record: PersonalRecord, key: keyof PersonalRecord): string => {
  if (key === 'heaviest' && record.heaviest) {
    return record.heaviest.value + ' ' + TextCopy.common.kg + ' ' + TextCopy.records.times + ' ' + record.heaviest.reps;
  } else if (key === 'volume' && record.volume) {
    return Math.round(record.volume.value) + ' ' + TextCopy.common.kg;
  } else if (key === 'reps' && record.reps) {
    return record.reps.value + ' ' + TextCopy.workouts.reps;
  } else if (key === 'distance' && record.distance) {
    return record.distance.value + ' ' + TextCopy.workouts.km;
  } else if (key === 'minutes' && record.minutes) {
    return record.minutes.value + ' ' + TextCopy.common.min;
  } else {
    return '';
  }
};

// The records worth showing for an exercise: strength = heaviest + best session, and most reps when it is
// a bodyweight exercise or was never logged with weight; cardio = distance + time; other = time.
export const recordLines = (record: PersonalRecord, kind: ExerciseKind, bodyweight: boolean): RecordLine[] => {
  let keys: (keyof PersonalRecord)[] = ['minutes'];
  if (kind === 'strength') {
    keys = bodyweight || record.heaviest === null ? ['heaviest', 'volume', 'reps'] : ['heaviest', 'volume'];
  } else if (kind === 'cardio') {
    keys = ['distance', 'minutes'];
  } else {
    // other (yoga, stretching): time only
  }
  return keys
    .filter((key) => record[key] !== null)
    .map((key) => {
      const value = record[key];
      return { key: key, label: TextCopy.records[key], value: recordValueText(record, key), date: value ? dateToShow(value.date) : '' };
    });
};

// "Heaviest 65 kg × 5 · Best session 1300 kg" for the records an entry beat.
export const describeBeaten = (record: PersonalRecord, workout: NewWorkout, keys: (keyof PersonalRecord)[]): string => {
  const after = addToRecord(record, workout);
  return keys.map((key) => TextCopy.records[key] + ' ' + recordValueText(after, key)).join('  ·  ');
};
