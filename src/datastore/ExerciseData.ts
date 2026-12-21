// The bundled exercise list (src/data/exercises.json) and the rules for merging in the person's own
// exercises. Same rules as FoodData.ts: a custom row with a bundled id overrides it, hidden = 1 removes it.
import exerciseFile from '../data/exercises.json';
import { CustomExercise, Exercise, ExerciseKind } from '../types/Models';
import { exerciseSearchLimit } from '../constants/data';

const bundledExercises: Exercise[] = exerciseFile.exercises.map((item) => ({
  id: item.id,
  name: item.name,
  kind: item.kind as ExerciseKind,
  muscles: item.muscles,
  met: item.met,
  bodyweight: item.bodyweight,
}));

export const muscleGroups: string[] = exerciseFile.muscleGroups;

// Other names people search by ("pec dec", "butterfly", "rdl"), per bundled exercise id.
const aliasesById: Record<string, string[]> = {};
exerciseFile.exercises.forEach((item) => {
  aliasesById[item.id] = item.aliases;
});

// Name and nicknames in lower case, for matching typed words. Hyphens count as spaces, and a copy with no
// spaces is added so "pushups" finds "Push-ups".
const searchText = (item: Exercise): string => {
  const text = (item.name + ' ' + (aliasesById[item.id] ? aliasesById[item.id].join(' ') : '')).toLowerCase().replace(/-/g, ' ');
  return text + ' ' + text.replace(/\s+/g, '');
};

// A typed word without its plural "s" ("curls" finds "Curl"); short words stay as typed.
const searchWord = (word: string): string => (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word);

export const exerciseSourceNote: string = exerciseFile.about;

export const isBundledExercise = (id: string): boolean => bundledExercises.some((item) => item.id === id);

export const getBundledExercise = (id: string): Exercise | undefined => bundledExercises.find((item) => item.id === id);

// The person's own exercises first, then the bundled ones (A to Z) with their edits, without removed ones.
export const mergeExercises = (custom: CustomExercise[]): Exercise[] => {
  const customById: Record<string, CustomExercise> = {};
  custom.forEach((item) => {
    customById[item.id] = item;
  });
  const own = custom.filter((item) => !isBundledExercise(item.id) && item.hidden === 0);
  const edited = bundledExercises
    .filter((item) => !(customById[item.id] && customById[item.id].hidden === 1))
    .map((item) => (customById[item.id] ? customById[item.id] : item))
    .sort((a, b) => a.name.localeCompare(b.name));
  return [...own, ...edited].map((item) => ({ id: item.id, name: item.name, kind: item.kind, muscles: item.muscles, met: item.met, bodyweight: item.bodyweight }));
};

// Matches every typed word against the name, its nicknames or a muscle group ("pec dec" finds Pec deck,
// "quads" finds squats). muscle = '' searches all; otherwise only exercises that work that muscle group.
export const searchExercises = (exercises: Exercise[], query: string, muscle: string): Exercise[] => {
  const words = query.toLowerCase().replace(/-/g, ' ').trim().split(/\s+/).filter((word) => word.length > 0).map(searchWord);
  const inGroup = muscle ? exercises.filter((item) => item.muscles.includes(muscle)) : exercises;
  if (words.length === 0) {
    return inGroup.slice(0, exerciseSearchLimit);
  } else {
    return inGroup
      .filter((item) => words.every((word) => searchText(item).includes(word) || item.muscles.some((group) => group.includes(word))))
      .slice(0, exerciseSearchLimit);
  }
};

// An id for a new exercise from its name plus a time stamp ("my-cable-kickback-lx3k2").
export const makeExerciseId = (name: string): string =>
  'my-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '-' + Date.now().toString(36);
