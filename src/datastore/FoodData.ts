// The bundled food database (src/data/foods.json) and the rules for merging in the person's own foods.
// The file ships inside the app, so search works offline and needs no server.
import foodFile from '../data/foods.json';
import { CustomFood, Food } from '../types/Models';
import { foodSearchLimit } from '../constants/data';

const bundledFoods: Food[] = foodFile.foods;

export const isBundledFood = (id: string): boolean => bundledFoods.some((food) => food.id === id);

export const getBundledFood = (id: string): Food | undefined => bundledFoods.find((food) => food.id === id);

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
    unitNote: food.unitNote ? food.unitNote : undefined,
  }));
};

// Case-insensitive match on every typed word. An empty query lists the first foods.
export const searchFoods = (foods: Food[], query: string): Food[] => {
  const words = query.toLowerCase().trim().split(/\s+/).filter((word) => word.length > 0);
  if (words.length === 0) {
    return foods.slice(0, foodSearchLimit);
  } else {
    return foods.filter((food) => words.every((word) => food.name.toLowerCase().includes(word))).slice(0, foodSearchLimit);
  }
};

// An id for a new food from its name plus a time stamp, so two foods never share one ("my-masala-oats-lx3k2").
export const makeFoodId = (name: string): string =>
  'my-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '-' + Date.now().toString(36);

export const foodSourceNote: string = foodFile.about;
