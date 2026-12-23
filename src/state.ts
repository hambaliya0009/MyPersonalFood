import { isIngredient } from './data/ingredients';
import type { AppState, Profile } from './types';

export const emptyProfile: Profile = {
  name: '', age: null, sex: 'unspecified', heightCm: null, weightKg: null,
  goal: 'lose', goalWeightKg: null, goalDate: '', activity: 'light', mealsPerDay: 3,
  cuisines: [], avoidAllergens: [], avoidIngredients: [],
};

export const initialState: AppState = {
  version: 1, profile: emptyProfile, kitchen: [], mealSize: 'normal', timeMode: 'quick', feedback: {},
};

/** Fill in fields added since the data was saved, and drop foods that no longer exist. */
export function restore(saved: unknown): AppState {
  if (!saved || typeof saved !== 'object') return initialState;
  const s = saved as Partial<AppState>;
  const profile = { ...emptyProfile, ...s.profile };
  return {
    version: 1,
    mealSize: s.mealSize ?? initialState.mealSize,
    timeMode: s.timeMode ?? initialState.timeMode,
    feedback: s.feedback ?? {},
    profile: { ...profile, avoidIngredients: profile.avoidIngredients.filter(isIngredient) },
    kitchen: (s.kitchen ?? []).filter(isIngredient),
  };
}
