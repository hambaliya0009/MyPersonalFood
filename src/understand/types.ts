import type { Allergen, MealSize, TimeMode } from '../types';

/** What someone meant by a sentence such as "palak, dahi, 15 minutes, something light". */
export interface Understanding {
  /** Ingredient ids they have. */
  have: string[];
  /** Ingredient ids to leave out of this meal. */
  avoid: string[];
  avoidAllergens: Allergen[];
  size?: MealSize;
  /** Only when they named a number of calories. */
  kcal?: number;
  timeMode?: TimeMode;
  /** Only when they named a number of minutes. */
  maxMinutes?: number;
  /** Recipe ids that suit the mood, dish or craving they described, best first. */
  wishedMains: string[];
  wishedSweets: string[];
  /** Foods they named that no recipe uses yet. */
  unknownFoods: string[];
  /** Why something they named isn't used here (oil, sugar, eggs, meat). */
  declined: string[];
}
