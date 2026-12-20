// The bundled food database (src/data/foods.json: about 13,500 foods) and the rules for merging in the person's own foods.
// The file ships inside the app, so search works offline and needs no server.
import foodFile from '../data/foods.json';
import { CustomFood, Food } from '../types/Models';
import { foodSearchLimit } from '../constants/data';

const bundledFoods: Food[] = foodFile.foods;

// The list holds about 13,500 foods (common Indian, Kerala and Arabic foods first, then USDA FoodData
// Central), so lookups go through an index by id instead of scanning the list.
const bundledById: Map<string, Food> = new Map(bundledFoods.map((food) => [food.id, food]));

// The foods that were in the list before USDA was added (v1.9), with their macros always present; used
// to fill entries saved before macros existed (those entries can only point at these foods).
export const bundledFoodList: (Food & { protein: number; carbs: number; fat: number })[] = foodFile.foods.slice(0, foodFile.legacyCount);

export const isBundledFood = (id: string): boolean => bundledById.has(id);

export const getBundledFood = (id: string): Food | undefined => bundledById.get(id);

// A macro of an edited bundled food: the person's value, or the bundled one when they left it empty.
const macroOf = (own: number | null, bundled: Food | undefined, key: 'protein' | 'carbs' | 'fat'): number | null => {
  if (own !== null && own !== undefined) {
    return own;
  } else if (bundled) {
    return bundled[key];
  } else {
    return null;
  }
};

// The list the app uses: the person's own new foods first, then bundled foods with their edits
// applied, without the ones they removed.
export const mergeFoods = (custom: CustomFood[]): Food[] => {
  const customById: Record<string, CustomFood> = {};
  custom.forEach((food) => {
    customById[food.id] = food;
  });
  const ownFoods = custom.filter((food) => !isBundledFood(food.id) && food.hidden === 0);
  const edited = bundledFoods
    .filter((food) => !(customById[food.id] && customById[food.id].hidden === 1))
    .map((food) => (customById[food.id] ? customById[food.id] : food));
  return [...ownFoods, ...edited].map((food) => ({
    id: food.id,
    name: food.name,
    category: food.category,
    unit: food.unit,
    per: food.per,
    calories: food.calories,
    protein: macroOf(food.protein, getBundledFood(food.id), 'protein'),
    carbs: macroOf(food.carbs, getBundledFood(food.id), 'carbs'),
    fat: macroOf(food.fat, getBundledFood(food.id), 'fat'),
    unitNote: food.unitNote ? food.unitNote : undefined,
  }));
};

// The first foods of the file are the common Indian, Kerala and Arabic ones (and the person's own
// foods come before all bundled ones); they win over USDA's long names for the same word.
const usdaIdPrefix = 'usda-';

// How well a matching food fits the query, lower is better: a common food whose name has the word at a
// word start, then any name starting with the query, then the first word at a word start, then the rest.
// Shorter names win within a rank (they are the plain foods: "Banana, raw" before "Bananas, dehydrated").
const searchRank = (name: string, query: string, firstWord: string, common: boolean): number => {
  const wordStart = name.startsWith(firstWord) || name.includes(' ' + firstWord) || name.includes('(' + firstWord);
  if (common && wordStart) {
    return 0;
  } else if (name.startsWith(query)) {
    return 1;
  } else if (wordStart) {
    return 2;
  } else {
    return 3;
  }
};

// Case-insensitive match on every typed word, best matches first. An empty query lists the first foods.
export const searchFoods = (foods: Food[], query: string): Food[] => {
  const text = query.toLowerCase().trim();
  const words = text.split(/\s+/).filter((word) => word.length > 0);
  if (words.length === 0) {
    return foods.slice(0, foodSearchLimit);
  } else {
    const matches = foods
      .map((food, index) => ({ food: food, name: food.name.toLowerCase(), index: index, common: !food.id.startsWith(usdaIdPrefix) }))
      .filter((item) => words.every((word) => item.name.includes(word)));
    matches.sort((a, b) => {
      const rank = searchRank(a.name, text, words[0], a.common) - searchRank(b.name, text, words[0], b.common);
      if (rank !== 0) {
        return rank;
      } else if (a.name.length !== b.name.length) {
        return a.name.length - b.name.length;
      } else {
        return a.index - b.index;
      }
    });
    return matches.slice(0, foodSearchLimit).map((item) => item.food);
  }
};

// An id for a new food from its name plus a time stamp, so two foods never share one ("my-masala-oats-lx3k2").
export const makeFoodId = (name: string): string =>
  'my-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '-' + Date.now().toString(36);

export const foodSourceNote: string = foodFile.about;
