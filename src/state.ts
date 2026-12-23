import { isIngredient } from './data/ingredients';
import type { AppState, Profile } from './types';

export const emptyProfile: Profile = {
  name: '', age: null, sex: 'unspecified', heightCm: null, weightKg: null,
  goal: 'lose', goalWeightKg: null, goalDate: '', activity: 'light', mealsPerDay: 3,
  usualTime: 'quick', cuisines: [], avoidAllergens: [], avoidIngredients: [],
};

export const initialState: AppState = {
  version: 1, onboarded: false, profile: emptyProfile, kitchen: [], unknownItems: [],
  mealKcal: null, timeMode: null, feedback: {},
};

/** Fill in fields added since the data was saved, and drop foods that no longer exist. */
export function restore(saved: unknown): AppState {
  if (!saved || typeof saved !== 'object') return initialState;
  const s = saved as Partial<AppState>;
  const profile = { ...emptyProfile, ...s.profile };
  return {
    ...initialState,
    ...s,
    version: 1,
    profile: { ...profile, avoidIngredients: profile.avoidIngredients.filter(isIngredient) },
    kitchen: (s.kitchen ?? []).filter(isIngredient),
  };
}
