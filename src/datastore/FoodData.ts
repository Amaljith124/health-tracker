// Read-only access to the bundled food database (src/data/foods.json).
// The file ships inside the app, so search works offline and needs no server.
import foodFile from '../data/foods.json';
import { Food } from '../types/Models';
import { foodSearchLimit } from '../constants/data';

const foods: Food[] = foodFile.foods;

// Case-insensitive match on any word of the name. An empty query lists foods in file order.
export const searchFoods = (query: string): Food[] => {
  const words = query.toLowerCase().trim().split(/\s+/).filter((word) => word.length > 0);
  if (words.length === 0) {
    return foods.slice(0, foodSearchLimit);
  } else {
    return foods
      .filter((food) => words.every((word) => food.name.toLowerCase().includes(word)))
      .slice(0, foodSearchLimit);
  }
};

export const getFoodById = (id: string): Food | undefined => foods.find((food) => food.id === id);

export const foodSourceNote: string = foodFile.about;
