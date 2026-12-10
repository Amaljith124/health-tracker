// Small pure helpers for showing a logged exercise.
import TextCopy from '../constants/Text';
import { Workout } from '../types/Models';

// "3 × 10 reps · 40 kg · 12 min" for strength, "30 min · 4.2 km" for cardio.
export const describeWorkout = (workout: Workout): string => {
  const parts: string[] = [];
  if (workout.sets && workout.reps) {
    parts.push(workout.sets + ' × ' + workout.reps + ' ' + TextCopy.workouts.reps);
  } else {
    // not a strength entry
  }
  if (workout.weightKg) {
    parts.push(workout.weightKg + ' ' + TextCopy.common.kg);
  } else if (workout.weightKg === 0) {
    parts.push(TextCopy.workouts.bodyweight);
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
