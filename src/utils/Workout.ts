// Small pure helpers for showing a logged exercise.
import TextCopy from '../constants/Text';
import { SetPart, Workout, WorkoutSet } from '../types/Models';

// The parts of a set in order: the set itself, then its drops (a drop set or rest-pause set).
export const setParts = (set: WorkoutSet): SetPart[] => [{ reps: set.reps, weightKg: set.weightKg }, ...(set.drops ? set.drops : [])];

// Total weight moved: sum of reps x weight over the sets and their drops (0 for bodyweight).
export const workoutVolume = (workout: Workout): number =>
  workout.setList.reduce((sum, set) => sum + setParts(set).reduce((part, item) => part + item.reps * item.weightKg, 0), 0);

// "12×40→10×30→8×20" for a drop set, "10×40" for a normal set (bodyweight parts show "bw").
const describeSet = (set: WorkoutSet): string =>
  setParts(set).map((part) => part.reps + '×' + (part.weightKg > 0 ? part.weightKg : TextCopy.workouts.bw)).join(TextCopy.workouts.dropArrow);

// "10×40, 8×50, 12×40→10×30 kg · volume 1160 kg" for strength (a drop set joins its parts with arrows) (a bodyweight set among weighted ones shows "bw";
// no weights shows "10, 8, 6 reps", plus "· Bodyweight" for bodyweight exercises),
// "4.2 km" for cardio. Entries from before per-set logging fall back to "3 × 10 reps · 40 kg".
export const describeWorkout = (workout: Workout): string => {
  const parts: string[] = [];
  if (workout.setList.length > 0) {
    const volume = workoutVolume(workout);
    const anyWeight = workout.setList.some((set) => setParts(set).some((part) => part.weightKg > 0));
    if (anyWeight) {
      parts.push(workout.setList.map(describeSet).join(', ') + ' ' + TextCopy.common.kg);
    } else {
      // bodyweight only: "10, 8→5, 6 reps · bodyweight"
      parts.push(workout.setList.map((set) => setParts(set).map((part) => part.reps).join(TextCopy.workouts.dropArrow)).join(', ') + ' ' + TextCopy.workouts.reps);
      if (workout.bodyweight) {
        parts.push(TextCopy.workouts.bodyweightLabel);
      } else {
        // a weighted exercise logged without weights: reps only
      }
    }
    if (volume > 0) {
      parts.push(TextCopy.workouts.volume + ' ' + Math.round(volume) + ' ' + TextCopy.common.kg);
    } else {
      // bodyweight only: no volume
    }
  } else if (workout.sets && workout.reps) {
    parts.push(workout.sets + ' × ' + workout.reps + ' ' + TextCopy.workouts.reps);
  } else {
    // not a strength entry
  }
  if (workout.setList.length > 0) {
    // weights already shown per set
  } else if (workout.weightKg) {
    parts.push(workout.weightKg + ' ' + TextCopy.common.kg);
  } else if (workout.weightKg === 0 && workout.sets && workout.bodyweight) {
    parts.push(TextCopy.workouts.bodyweightLabel);
  } else {
    // no weight: cardio, or an entry from before weights were logged
  }
  if (workout.distanceKm) {
    parts.push(workout.distanceKm + ' ' + TextCopy.workouts.km);
  } else {
    // distance is optional
  }
  if (workout.notes) {
    parts.push(workout.notes);
  } else {
    // no notes
  }
  return parts.join('  ·  ');
};

// Every muscle group in the list, once, in the order first seen.
export const uniqueMuscles = (workouts: Workout[]): string[] => {
  const muscles: string[] = [];
  workouts.forEach((workout) => {
    workout.muscles.forEach((muscle) => {
      if (!muscles.includes(muscle)) {
        muscles.push(muscle);
      } else {
        // already listed
      }
    });
  });
  return muscles;
};
