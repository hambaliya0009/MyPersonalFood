import { ingredient } from '../data/ingredients';
import { MAINS, SWEETS } from '../data/recipes';
import type { Ingredient, Profile, Recipe, RecipeFeedback, RecipeLine, TimeMode } from '../types';

export interface MealRequest {
  kitchen: string[];
  mealKcal: number;
  timeMode: TimeMode;
  /** Set when the person named a number of minutes; wins over timeMode. */
  maxMinutes?: number;
  /** Recipe ids that suit what the person asked for, best first. Only a preference: every rule still applies. */
  wishedMains?: string[];
  wishedSweets?: string[];
  /** Recipe ids of a dish or cuisine asked for by name: these come first, even if there is shopping to do. */
  asked?: string[];
  /** Ingredient ids to use where a recipe allows a choice, even if not in the kitchen. */
  wants?: string[];
  profile: Pick<Profile, 'avoidAllergens' | 'avoidIngredients' | 'cuisines'>;
  feedback: Record<string, RecipeFeedback>;
}

export interface Portion {
  ingredient: Ingredient;
  grams: number;
  kcal: number;
  protein: number;
  missing: boolean;
}

export interface Dish {
  recipe: Recipe;
  title: string;
  portions: Portion[];
  steps: string[];
  kcal: number;
  protein: number;
  plateGrams: number;
}

export interface Meal {
  main: Dish;
  sweet: Dish;
  kcal: number;
  protein: number;
  plateGrams: number;
  /** Ingredients to get before cooking; empty when everything is in the kitchen. */
  toBuy: string[];
  fitsTime: boolean;
  usedCount: number;
}

interface Chosen { line: RecipeLine; ingredient: Ingredient; missing: boolean }

const MODE_MAX_MINUTES: Record<TimeMode, number> = { quick: 15, relaxed: 35, new: 40 };
const MIN_SCALE = 0.6;
const COMFORTABLE_SCALE = 0.85;
const MAX_SCALE = 2.2;
const SCALE_STEP = 0.05;
const SWEET_SHARE = 0.22;
/** How far above the target a meal may land. */
const TOLERANCE_KCAL = 15;

/** Vegetables and broth keep the plate full on low targets, without becoming a bucket on high ones. */
const vegScale = (scale: number) => Math.min(1.35, Math.max(1, scale));

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

/** "Dahi (plain yogurt)" reads as "dahi" inside a sentence. */
export const shortName = (i: Ingredient) => i.name.split(/[,(]/)[0]!.trim().toLowerCase();

/** Pick an ingredient for every line, or null when an essential one is ruled out for this person. */
function choose(recipe: Recipe, req: MealRequest): Chosen[] | null {
  const have = new Set(req.kitchen);
  const wants = req.wants ?? [];
  const allowed = (id: string) =>
    !req.profile.avoidIngredients.includes(id) &&
    !ingredient(id).allergens.some((a) => req.profile.avoidAllergens.includes(a));

  const chosen: Chosen[] = [];
  const taken = new Set<string>();
  for (const line of recipe.lines) {
    const options = line.use.filter((id) => allowed(id) && !taken.has(id));
    const wanted = options.find((id) => wants.includes(id));
    const owned = options.find((id) => have.has(id));
    const id = wanted ?? owned ?? (line.optional ? undefined : options[0]);
    if (id) {
      taken.add(id);
      chosen.push({ line, ingredient: ingredient(id), missing: !have.has(id) });
    } else if (!line.optional) {
      return null;
    }
  }
  return chosen;
}

function buildDish(recipe: Recipe, chosen: Chosen[], scale: number): Dish {
  const portions = chosen.map(({ line, ingredient: i, missing }): Portion => {
    const factor = line.role === 'veg' ? vegScale(scale) : scale;
    const step = line.grams >= 40 ? 5 : 1;
    const grams = Math.max(step, Math.round((line.grams * factor) / step) * step);
    return { ingredient: i, grams, kcal: (grams * i.kcal) / 100, protein: (grams * i.protein) / 100, missing };
  });
  const names = new Map(chosen.map((c) => [c.line.slot, shortName(c.ingredient)]));
  const fill = (text: string) => {
    const filled = text.replace(/\{(\w+)\}/g, (_, slot: string) => names.get(slot) ?? slot);
    return filled.charAt(0).toUpperCase() + filled.slice(1);
  };
  return {
    recipe,
    title: fill(recipe.title).replace(/ flour (?=rot|bhakri)/, ' '),
    portions,
    steps: recipe.steps.flatMap((s) => (typeof s === 'string' ? [fill(s)] : names.has(s[0]) ? [fill(s[1])] : [])),
    kcal: sum(portions.map((p) => p.kcal)),
    protein: sum(portions.map((p) => p.protein)),
    plateGrams: sum(portions.map((p) => p.grams * p.ingredient.plate)) + (recipe.waterGrams ?? 0) * vegScale(scale),
  };
}

/** The biggest portion that stays inside the calories, or null if even the smallest is over. */
function fitDish(recipe: Recipe, chosen: Chosen[], maxKcal: number, minScale: number): Dish | null {
  let best: Dish | null = null;
  for (let step = 0; minScale + step * SCALE_STEP <= MAX_SCALE + 1e-9; step++) {
    const dish = buildDish(recipe, chosen, minScale + step * SCALE_STEP);
    if (dish.kcal > maxKcal) break;
    best = dish;
  }
  return best;
}

/**
 * On a small target, leave out calorie-dense extras one by one rather than
 * shrink the main part of the dish to a few spoonfuls.
 */
function fitWithExtras(recipe: Recipe, chosen: Chosen[], maxKcal: number): Dish | null {
  const versions = [chosen];
  const extras = chosen.filter((c) => c.line.optional && c.line.role === 'base').reverse();
  for (const extra of extras) versions.push(versions.at(-1)!.filter((c) => c !== extra));

  for (const minScale of [COMFORTABLE_SCALE, MIN_SCALE]) {
    for (const version of versions) {
      const dish = fitDish(recipe, version, maxKcal, minScale);
      if (dish) return dish;
    }
  }
  return null;
}

/** Sweets this person can eat, best first: what they have, then closest to the sweet budget. */
export function sweetOptions(req: MealRequest): Dish[] {
  const budget = req.mealKcal * SWEET_SHARE;
  return SWEETS.flatMap((recipe) => {
    const chosen = choose(recipe, req);
    if (!chosen) return [];
    const asked = req.asked?.includes(recipe.id) ?? false;
    const dish = [1, 0.75, 0.5].map((scale) => buildDish(recipe, chosen, scale)).find((d) => d.kcal <= budget * (asked ? 2 : 1.3));
    if (!dish) return [];
    const missing = chosen.filter((c) => c.missing).length;
    const feedback = req.feedback[recipe.id]?.verdict;
    return [{ dish, asked, missing, rank: Math.abs(dish.kcal - budget) - wish(recipe.id, req.wishedSweets) * 80 + (feedback === 'loved' ? -40 : feedback === 'no' ? 200 : 0) }];
  })
    .sort((a, b) => Number(b.asked) - Number(a.asked) || a.missing - b.missing || a.rank - b.rank)
    .map((s) => s.dish);
}

/** One recipe with one sweet, sized to the calorie target. */
export function buildMeal(recipeId: string, sweet: Dish, req: MealRequest): Meal | null {
  const recipe = MAINS.find((r) => r.id === recipeId);
  const chosen = recipe && choose(recipe, req);
  const main = chosen && fitWithExtras(recipe, chosen, req.mealKcal + TOLERANCE_KCAL - sweet.kcal);
  if (!main) return null;
  const portions = [...main.portions, ...sweet.portions];
  return {
    main,
    sweet,
    kcal: main.kcal + sweet.kcal,
    protein: main.protein + sweet.protein,
    plateGrams: main.plateGrams + sweet.plateGrams,
    toBuy: [...new Set(portions.filter((p) => p.missing).map((p) => p.ingredient.name))],
    fitsTime: main.recipe.minutes <= (req.maxMinutes ?? MODE_MAX_MINUTES[req.timeMode]),
    usedCount: new Set(portions.filter((p) => !p.missing).map((p) => p.ingredient.id)).size,
  };
}

/** 1 for the first wish, falling towards 0; 0 when the recipe wasn't wished for. */
function wish(id: string, wishes: string[] = []): number {
  const index = wishes.indexOf(id);
  return index < 0 ? 0 : 1 - index / wishes.length;
}

function score(meal: Meal, req: MealRequest): number {
  const { recipe } = meal.main;
  const past = req.feedback[recipe.id];
  const volume = Math.min(2.5, meal.plateGrams / meal.kcal) * 16;
  const protein = Math.min(9, (meal.protein / meal.kcal) * 100) * 3;
  const usesUp = Math.min(6, meal.main.portions.filter((p) => !p.missing).length) * 2.5;
  const favourite = req.profile.cuisines.includes(recipe.cuisine);
  let points = volume + protein + usesUp + (past?.verdict === 'loved' ? 6 : 0);
  if (req.timeMode === 'new') {
    points += (past?.cooked.length ? -25 : 0) + (favourite ? 0 : 15);
  } else {
    points += favourite ? 8 : 0;
  }
  points += wish(recipe.id, req.wishedMains) * 40;
  if (req.timeMode === 'relaxed') points += recipe.minutes > 15 ? 12 : 0;
  // Being far under the target means the plate would not satisfy.
  points -= Math.max(0, req.mealKcal - meal.kcal - 40) * 0.15;
  return points;
}

/**
 * Meals for this kitchen, best first. A dish asked for by name leads. With an empty kitchen
 * everything has to be bought, so only the wishes count. Otherwise, meals that use none of the
 * kitchen come last, meals that need nothing from the shop come before
 * those that do, then meals that fit the time, then the highest score
 * (big plate, high protein, uses up what is there).
 */
export function suggestMeals(req: MealRequest): Meal[] {
  const sweet = sweetOptions(req)[0];
  if (!sweet) return [];
  const asked = (r: Recipe) => req.asked?.includes(r.id) ?? false;
  return MAINS.filter((r) => asked(r) || req.feedback[r.id]?.verdict !== 'no')
    .flatMap((r) => buildMeal(r.id, sweet, req) ?? [])
    .map((meal) => {
      const { recipe, portions } = meal.main;
      const missing = portions.filter((p) => p.missing).length;
      // Someone who asks only for lapsi most likely wants the rest of the plate to match.
      const pairs = req.asked?.includes(sweet.recipe.id) && recipe.cuisine === sweet.recipe.cuisine;
      return {
        meal,
        asked: asked(recipe),
        wanted: asked(recipe) ? portions.filter((p) => req.wants?.includes(p.ingredient.id)).length : 0,
        usesKitchen: missing < portions.length,
        missing: req.kitchen.length ? missing : 0,
        points: score(meal, req) + (pairs ? 40 : 0),
      };
    })
    .sort((a, b) => Number(b.asked) - Number(a.asked) || b.wanted - a.wanted || Number(b.usesKitchen) - Number(a.usesKitchen) || a.missing - b.missing || Number(b.meal.fitsTime) - Number(a.meal.fitsTime) || b.points - a.points)
    .map((s) => s.meal);
}
