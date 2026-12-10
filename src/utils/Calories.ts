// The only calorie maths in the app: plain arithmetic, no estimation.
// Each food says how many calories a given quantity has ("per" units). For an amount eaten:
//   calories = amount / per x calories
// Example: rice is 130 kcal per 100 g, so 250 g = 250 / 100 x 130 = 325 kcal.

export const calculateCalories = (amount: number, per: number, caloriesPerQuantity: number): number =>
  Math.round((amount / per) * caloriesPerQuantity);

// Parses a number typed by the person (accepts a comma as decimal separator). NaN when not a number.
export const parseAmount = (text: string): number => Number(text.replace(',', '.').trim());

// Calories burned by an exercise, an ESTIMATE (shown with "≈"): the standard MET formula
//   kcal = MET x body weight (kg) x hours
// Example: running (MET 9.8) for 30 min at 70 kg = 9.8 x 70 x 0.5 = 343 kcal.
export const calculateBurned = (met: number, weightKg: number, minutes: number): number =>
  Math.round(met * weightKg * (minutes / 60));

// Minutes for a strength exercise when the person did not type them: about 2 minutes per set,
// rest included.
export const estimateStrengthMinutes = (sets: number): number => sets * 2;
