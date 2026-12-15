// The only calorie maths in the app: plain arithmetic, no estimation.
// Each food says how many calories a given quantity has ("per" units). For an amount eaten:
//   calories = amount / per x calories
// Example: rice is 130 kcal per 100 g, so 250 g = 250 / 100 x 130 = 325 kcal.

export const calculateCalories = (amount: number, per: number, caloriesPerQuantity: number): number =>
  Math.round((amount / per) * caloriesPerQuantity);

// Protein, carbs or fat eaten, the same way: amount / per x grams, to one decimal. null when the food
// has no value for it (an own food saved without macros).
// Example: chicken breast has 31 g protein per 100 g, so 150 g = 150 / 100 x 31 = 46.5 g.
export const calculateMacro = (amount: number, per: number, gramsPerQuantity: number | null): number | null =>
  gramsPerQuantity === null ? null : Math.round((amount / per) * gramsPerQuantity * 10) / 10;

// Grams shown to the person: whole grams from 10 up, one decimal below.
export const formatGrams = (grams: number): string => (grams >= 10 ? String(Math.round(grams)) : String(Math.round(grams * 10) / 10));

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
