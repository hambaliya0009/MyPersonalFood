import { isIngredient } from './data/ingredients';
import { CUISINES, INDIAN_CUISINES } from './data/recipes';
import type { AppState, Profile } from './types';

export const emptyProfile: Profile = {
  name: '', age: null, sex: 'unspecified', heightCm: null, weightKg: null,
  goal: 'lose', goalWeightKg: null, goalDate: '', activity: 'light', eating: 'meals', mealsPerDay: 3,
  cuisines: [], avoidAllergens: [], avoidIngredients: [],
};

export const initialState: AppState = {
  version: 1, profile: emptyProfile, kitchen: [], mealSize: 'normal', timeMode: 'quick', feedback: {},
};

/** Cuisine names used before the list was split up. */
const OLD_CUISINES: Record<string, string[]> = { Indian: INDIAN_CUISINES, Mediterranean: ['Greek'] };

/** Fill in fields added since the data was saved, and drop foods that no longer exist. */
export function restore(saved: unknown): AppState {
  if (!saved || typeof saved !== 'object') return initialState;
  const s = saved as Partial<AppState>;
  const profile = { ...emptyProfile, ...s.profile };
  return {
    version: 1,
    mealSize: s.mealSize ?? initialState.mealSize,
    timeMode: s.timeMode ?? initialState.timeMode,
    ...(s.shakeId && { shakeId: s.shakeId }),
    feedback: s.feedback ?? {},
    profile: { ...profile, cuisines: [...new Set(profile.cuisines.flatMap((c) => OLD_CUISINES[c] ?? c))].filter((c) => CUISINES.includes(c)), avoidIngredients: profile.avoidIngredients.filter(isIngredient) },
    kitchen: (s.kitchen ?? []).filter(isIngredient),
  };
}
