// Calorie goal maths: plain arithmetic, no estimation beyond the published formula below.
import { CalorieGoal, Profile } from '../types/Models';
import { suggestedDeficit, suggestedSurplus, suggestionActivityFactor } from '../constants/data';
import TextCopy from '../constants/Text';

// Mifflin-St Jeor resting energy (kcal/day): 10 x kg + 6.25 x cm - 5 x age + 5 (male) / -161 (female).
// "Other" uses the midpoint of the two. Times a light-activity factor gives a maintenance estimate.
// Returns null when the profile or weight is missing.
export const suggestMaintenance = (profile: Profile, weightKg: number | null): number | null => {
  if (profile.age && profile.heightCm && weightKg) {
    const base = 10 * weightKg + 6.25 * profile.heightCm - 5 * profile.age;
    const sexOffset = profile.sex === 'male' ? 5 : profile.sex === 'female' ? -161 : -78;
    return Math.round((base + sexOffset) * suggestionActivityFactor);
  } else {
    return null;
  }
};

// A starting target for a mode from the maintenance estimate.
export const suggestTarget = (mode: CalorieGoal['mode'], maintenance: number): number => {
  if (mode === 'deficit') {
    return maintenance - suggestedDeficit;
  } else if (mode === 'surplus') {
    return maintenance + suggestedSurplus;
  } else {
    return maintenance;
  }
};

// How today's eating compares to the goal. `good` is true when the person is on track:
// under the target for limit/deficit, at or over it for surplus.
export const goalStatus = (goal: CalorieGoal, eaten: number): { difference: number; good: boolean; progress: number } => {
  const difference = Math.round(goal.target - eaten);
  const progress = goal.target > 0 ? Math.min(eaten / goal.target, 1) : 0;
  if (goal.mode === 'surplus') {
    return { difference: difference, good: difference <= 0, progress: progress };
  } else {
    return { difference: difference, good: difference >= 0, progress: progress };
  }
};

// The short goal line the widget and the lock screen show: "593 kcal left", "120 kcal over", "300 kcal
// to go", "goal reached", or "No goal set".
export const goalLine = (goal: CalorieGoal | null, eaten: number): string => {
  if (goal) {
    const status = goalStatus(goal, eaten);
    if (goal.mode === 'surplus') {
      return status.difference > 0 ? status.difference + ' ' + TextCopy.common.kcal + ' ' + TextCopy.goal.toGo : TextCopy.goal.reached;
    } else {
      return Math.abs(status.difference) + ' ' + TextCopy.common.kcal + ' ' + (status.difference >= 0 ? TextCopy.goal.left : TextCopy.goal.over);
    }
  } else {
    return TextCopy.widget.noGoal;
  }
};
