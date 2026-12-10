// The only calorie maths in the app: plain arithmetic, no estimation.
// Each food says how many calories a given quantity has ("per" units). For an amount eaten:
//   calories = amount / per x calories
// Example: rice is 130 kcal per 100 g, so 250 g = 250 / 100 x 130 = 325 kcal.

export const calculateCalories = (amount: number, per: number, caloriesPerQuantity: number): number =>
  Math.round((amount / per) * caloriesPerQuantity);

// Parses a number typed by the person (accepts a comma as decimal separator). NaN when not a number.
export const parseAmount = (text: string): number => Number(text.replace(',', '.').trim());
