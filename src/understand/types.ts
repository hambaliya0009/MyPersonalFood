import type { Allergen, MealSize, TimeMode } from '../types';

/** What someone meant by a sentence such as "palak, dahi, 15 minutes, something light". */
export interface Understanding {
  /** Ingredient ids they have. */
  have: string[];
  /** Those of the foods they called leftovers, which the meal should use up. */
  leftovers: string[];
  /** Ingredient ids to leave out of this meal. */
  avoid: string[];
  avoidAllergens: Allergen[];
  /** They asked for a protein shake. */
  shake?: boolean;
  /** They asked for the one main meal of a shake-and-one-meal day. */
  oneMeal?: boolean;
  size?: MealSize;
  /** What they want more or less of, when they say so. */
  prefer?: 'protein' | 'low-carb';
  /** How many they are cooking for, or 0 for "my family" without a number. */
  people?: number;
  /** Only when they named a number of calories. */
  kcal?: number;
  timeMode?: TimeMode;
  /** Only when they named a number of minutes. */
  maxMinutes?: number;
  /** Recipe ids (meals or sweets) of a dish or cuisine they asked for by name. */
  asked: string[];
  /** Ingredient ids to make that dish with, e.g. bajri for "bajrana rotla". */
  wants: string[];
  /** A dish they named that the app has no recipe for. */
  missingDish?: string;
  /** Words the on-device reader didn't know. Not set when Claude read the sentence. */
  unread?: string;
  /** Recipe ids that suit the mood, dish or craving they described, best first. */
  wishedMains: string[];
  wishedSweets: string[];
  /** Foods they named that no recipe uses yet. */
  unknownFoods: string[];
  /** Why something they named isn't used here (oil, sugar, eggs, meat). */
  declined: string[];
}
