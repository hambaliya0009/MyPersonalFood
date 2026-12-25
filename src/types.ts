export type Allergen = 'dairy' | 'gluten' | 'nuts' | 'soy';

export type IngredientGroup = 'Vegetables' | 'Beans and dals' | 'Dairy and tofu' | 'Grains and flours' | 'Fruit' | 'Little extras';

export interface Ingredient {
  id: string;
  name: string;
  group: IngredientGroup;
  /** Per 100 g, in the state it is measured for a recipe (raw or dry unless the name says boiled). */
  kcal: number;
  protein: number;
  /** Grams on the plate for each gram measured, e.g. 2.5 for rice, which soaks up water. */
  plate: number;
  aliases: string[];
  allergens: Allergen[];
  /** Household measure: its name and weight in grams. */
  unit?: [string, number];
}

export interface RecipeLine {
  /** Name used to refer to this line in the title and steps, e.g. "{greens}". */
  slot: string;
  /** Ingredient ids that work here, best first. The first one the person has is used. */
  use: string[];
  grams: number;
  /** "base" follows the calorie target. "veg" never shrinks, so the plate stays full. */
  role: 'base' | 'veg';
  /** Used only if the person has it. */
  optional?: boolean;
}

/** A step, or [slot, step] for one that only applies when that slot is on the plate. */
export type Step = string | [slot: string, text: string];

export interface Recipe {
  id: string;
  title: string;
  cuisine: string;
  /** Names people call this dish, in any language, for understanding requests. */
  aka: string[];
  /** One plain-English line, for those who don't know the dish by name. */
  about?: string;
  minutes: number;
  /** Water that ends up on the plate (soups, dals, porridge). */
  waterGrams?: number;
  lines: RecipeLine[];
  steps: Step[];
}

export type TimeMode = 'quick' | 'relaxed' | 'new';
export type MealSize = 'light' | 'normal' | 'filling';
export type Sex = 'female' | 'male' | 'unspecified';
export type Activity = 'low' | 'light' | 'moderate' | 'high';
export type Goal = 'lose' | 'maintain' | 'gain';

/** "shake" is a morning protein shake and one main meal for the rest of the day. */
export type Eating = 'meals' | 'shake';

export interface Profile {
  name: string;
  age: number | null;
  sex: Sex;
  heightCm: number | null;
  weightKg: number | null;
  goal: Goal;
  goalWeightKg: number | null;
  /** YYYY-MM-DD, or empty. */
  goalDate: string;
  activity: Activity;
  eating: Eating;
  /** Used when eating regular meals. */
  mealsPerDay: number;
  cuisines: string[];
  avoidAllergens: Allergen[];
  avoidIngredients: string[];
}

export interface RecipeFeedback {
  verdict?: 'loved' | 'no';
  /** ISO dates, newest last. */
  cooked: string[];
}

export interface AppState {
  version: 1;
  profile: Profile;
  kitchen: string[];
  mealSize: MealSize;
  timeMode: TimeMode;
  /** The morning shake last chosen. */
  shakeId?: string;
  feedback: Record<string, RecipeFeedback>;
}
