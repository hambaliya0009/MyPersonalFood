import { ingredient } from '../data/ingredients';
import { INDIAN_CUISINES, MAINS, SHAKES, SIDES, SWEETS } from '../data/recipes';
import { GOAL, offBalance, partOf, PARTS, sharesOf, type Part, type Shares } from './plate';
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
  /** Foods named for this meal, in the order given. The first real one is what the meal should be about. */
  named?: string[];
  /** Foods to use up. */
  leftovers?: string[];
  prefer?: 'protein' | 'low-carb';
  /** The main meal of a shake-and-one-meal day, sized for most of a day's food. */
  oneMeal?: boolean;
  profile: Pick<Profile, 'avoidAllergens' | 'avoidIngredients' | 'cuisines'>;
  feedback: Record<string, RecipeFeedback>;
}

export interface Portion {
  /** Which line of the recipe this fills. */
  slot: string;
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
  /** Small dishes that balance the plate, or fill it on a one-meal day. */
  sides: Dish[];
  sweet: Dish;
  kcal: number;
  protein: number;
  plateGrams: number;
  /** How the main and sides share the plate. The sweet sits beside it. */
  shares: Shares;
  /** Ingredients to get before cooking; empty when everything is in the kitchen. */
  toBuy: string[];
  minutes: number;
  fitsTime: boolean;
  usedCount: number;
}

interface Chosen { line: RecipeLine; ingredient: Ingredient; missing: boolean }

const MODE_MAX_MINUTES: Record<TimeMode, number> = { quick: 15, relaxed: 35, new: 40 };
/** One meal for the day gets more cooking time. */
const ONE_MEAL_EXTRA_MINUTES = 15;
/** Sides are mostly made while the main cooks. */
const MAX_MINUTES_PER_SIDE = 5;
const ONE_MEAL_MAX_SWEET = 200;
const MAX_SIDES = 2;
const ONE_MEAL_MAX_SIDES = 4;
const COMFORTABLE_PLATE_GRAMS = 1500;
const MIN_SCALE = 0.5;
const COMFORTABLE_SCALE = 0.85;
const MAX_SCALE = 2.2;
const SCALE_STEP = 0.05;
/** Vegetables never shrink below the recipe, and never grow into a bucket. */
const MAX_VEG_SCALE = 1.8;
/** How far protein and carbs may drift apart before a dish stops being itself. */
const MAX_DRIFT = 2;
/** A side has to make the plate this much better to be worth the work. */
const WORTH_A_SIDE = 0.05;
const SHRINK_COST = 0.15;
const SWEET_SHARE = 0.22;
/** How far above the target a meal may land. */
const TOLERANCE_KCAL = 15;

/** For sweets, shakes and broth, which scale as one. */
const vegScale = (scale: number) => Math.min(1.35, Math.max(1, scale));

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

/** "Dahi (plain yogurt)" reads as "dahi" inside a sentence. */
export const shortName = (i: Ingredient) => i.name.split(/[,(]/)[0]!.trim().toLowerCase();

/** Foods that go into almost anything, so they don't say what the meal should be about. */
const SUPPORTING = ['onion', 'tomato', 'cucumber', 'carrot', 'pepper', 'lettuce', 'radish', 'celery', 'milk', 'soy-milk', 'whey', 'miso', 'dates', 'raisins', 'figs'];

/** What this meal should be built on: the leftovers, or else the first food named that can carry a dish. */
export function focusOf({ named = [], leftovers = [] }: Pick<MealRequest, 'named' | 'leftovers'>): string[] {
  if (leftovers.length) return leftovers;
  const main = named.find((id) => !SUPPORTING.includes(id) && !['Fruit', 'Little extras'].includes(ingredient(id).group));
  return main ? [main] : [];
}

/** Pick an ingredient for every line, or null when an essential one is ruled out for this person. */
function choose(recipe: Recipe, req: Pick<MealRequest, 'kitchen' | 'profile' | 'wants' | 'named' | 'leftovers'>): Chosen[] | null {
  const have = new Set(req.kitchen);
  const wants = req.wants ?? [];
  const focus = focusOf(req);
  const allowed = (id: string) => isAllowed(ingredient(id), req);

  const chosen: Chosen[] = [];
  const taken = new Set<string>();
  for (const line of recipe.lines) {
    const options = line.use.filter((id) => allowed(id) && !taken.has(id));
    const wanted = options.find((id) => wants.includes(id));
    const owned = options.find((id) => focus.includes(id)) ?? options.find((id) => have.has(id));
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

interface Helping extends Chosen { grams: number }

/** Portions are rounded down, so a meal never drifts over its calories. */
function roundGrams(line: RecipeLine, grams: number): number {
  const step = line.grams >= 40 ? 5 : 1;
  return Math.max(step, Math.floor(grams / step + 1e-6) * step);
}

/** Write up a dish from exact amounts: title, steps and numbers. */
function serve(recipe: Recipe, helpings: Helping[]): Dish {
  const portions = helpings.map(({ line, ingredient: i, missing, grams }): Portion =>
    ({ slot: line.slot, ingredient: i, grams, kcal: (grams * i.kcal) / 100, protein: (grams * i.protein) / 100, missing }));
  const names = new Map(helpings.map((c) => [c.line.slot, shortName(c.ingredient)]));
  const fill = (text: string) => {
    const filled = text.replace(/\{(\w+)\}/g, (_, slot: string) => names.get(slot) ?? slot);
    return filled.charAt(0).toUpperCase() + filled.slice(1);
  };
  const size = sum(helpings.map((h) => h.grams)) / sum(helpings.map((h) => h.line.grams));
  return {
    recipe,
    title: fill(recipe.title).replace(/ flour (?=rot|bhakri)/, ' '),
    portions,
    steps: recipe.steps.flatMap((s) => (typeof s === 'string' ? [fill(s)] : names.has(s[0]) ? [fill(s[1])] : [])),
    kcal: sum(portions.map((p) => p.kcal)),
    protein: sum(portions.map((p) => p.protein)),
    plateGrams: sum(portions.map((p) => p.grams * p.ingredient.plate)) + (recipe.waterGrams ?? 0) * vegScale(size),
  };
}

const buildDish = (recipe: Recipe, chosen: Chosen[], scale: number): Dish =>
  serve(recipe, chosen.map((c) => ({ ...c, grams: roundGrams(c.line, c.line.grams * (c.line.role === 'veg' ? vegScale(scale) : scale)) })));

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

interface Cooking { recipe: Recipe; chosen: Chosen[] }
interface Fit { dishes: Dish[]; kcal: number; shares: Shares; cost: number }

const PROTEIN_CARB_SCALES = Array.from({ length: 10 }, (_, i) => MIN_SCALE + (i * (MAX_SCALE - MIN_SCALE)) / 9);
const VEG_SCALES = [1, 1.2, 1.4, 1.6, MAX_VEG_SCALE];

/**
 * Size the parts of the plate separately: as close as possible to half vegetables, a quarter protein
 * and a quarter carbs, while using the calories and never going over them.
 */
function fitPlate(cooking: Cooking[], maxKcal: number, minScale: number): Fit | null {
  // Lines that scale alike are added up first: this runs for every recipe and possible side.
  const groups = new Map<string, { part: Part | null; isVeg: boolean; kcal: number; space: number }>();
  for (const { line, ingredient: i } of cooking.flatMap((c) => c.chosen)) {
    const part = partOf(i);
    const isVeg = line.role === 'veg';
    const group = groups.get(`${part}${isVeg}`) ?? { part, isVeg, kcal: 0, space: 0 };
    group.kcal += (line.grams * i.kcal) / 100;
    group.space += line.grams * i.plate;
    groups.set(`${part}${isVeg}`, group);
  }
  const lines = [...groups.values()];
  type Scales = Record<Part, number>;
  const factor = (part: Part | null, isVeg: boolean, s: Scales) => {
    const wanted = part ? s[part] : (s.protein + s.carbs) / 2;
    return isVeg ? Math.min(MAX_VEG_SCALE, Math.max(1, wanted)) : wanted;
  };
  let best: { scales: Scales; cost: number } | null = null;
  for (const protein of PROTEIN_CARB_SCALES) for (const carbs of PROTEIN_CARB_SCALES) {
    if ((protein + carbs) / 2 < minScale || protein / carbs > MAX_DRIFT || carbs / protein > MAX_DRIFT) continue;
    for (const veg of VEG_SCALES) {
      const scales = { veg, protein, carbs };
      const space = { veg: 0, protein: 0, carbs: 0 };
      let kcal = 0;
      for (const l of lines) {
        const f = factor(l.part, l.isVeg, scales);
        kcal += l.kcal * f;
        if (l.part) space[l.part] += l.space * f;
      }
      if (kcal > maxKcal) break;
      // Growing a part is fine, but a rotla shrunk to a few bites is no longer the dish.
      const shrunk = Math.max(0, 1 - protein) + Math.max(0, 1 - carbs);
      const cost = plateCost(space, kcal, maxKcal) + shrunk * SHRINK_COST;
      if (!best || cost < best.cost) best = { scales, cost };
    }
  }
  if (!best) return null;
  const { scales, cost } = best;
  const dishes = cooking.map(({ recipe, chosen }) =>
    serve(recipe, chosen.map((c) => ({ ...c, grams: roundGrams(c.line, c.line.grams * factor(partOf(c.ingredient), c.line.role === 'veg', scales)) }))));
  return { dishes, cost, kcal: sum(dishes.map((d) => d.kcal)), shares: sharesOf(dishes.flatMap((d) => d.portions)) };
}

/** Lower is better: an unbalanced plate, unused calories, or more food than anyone can finish. */
function plateCost(space: Record<Part, number>, kcal: number, maxKcal: number): number {
  const total = space.veg + space.protein + space.carbs || 1;
  const off = PARTS.reduce((t, p) => t + Math.abs(space[p] / total - GOAL[p]), 0) / 2;
  const unused = Math.max(0, maxKcal - 25 - kcal) / maxKcal;
  return off + unused * 1.5 + Math.max(0, total - COMFORTABLE_PLATE_GRAMS) / 2000;
}

/**
 * On a small target, leave out calorie-dense extras one by one rather than
 * shrink the main part of the dish to a few spoonfuls.
 */
function fitMain(recipe: Recipe, chosen: Chosen[], maxKcal: number): { chosen: Chosen[]; fit: Fit } | null {
  const versions = [chosen];
  const extras = chosen.filter((c) => c.line.optional && c.line.role === 'base').reverse();
  for (const extra of extras) versions.push(versions.at(-1)!.filter((c) => c !== extra));

  for (const minScale of [COMFORTABLE_SCALE, MIN_SCALE]) {
    for (const version of versions) {
      const fit = fitPlate([{ recipe, chosen: version }], maxKcal, minScale);
      if (fit) return { chosen: version, fit };
    }
  }
  return null;
}

/** Sweets this person can eat, best first: what they have, then closest to the sweet budget. */
export function sweetOptions(req: MealRequest): Dish[] {
  const budget = req.oneMeal ? Math.min(ONE_MEAL_MAX_SWEET, req.mealKcal * SWEET_SHARE) : req.mealKcal * SWEET_SHARE;
  const scales = req.oneMeal ? [1.5, 1.25, 1, 0.75, 0.5] : [1, 0.75, 0.5];
  return SWEETS.flatMap((recipe) => {
    const chosen = choose(recipe, req);
    if (!chosen) return [];
    const asked = req.asked?.includes(recipe.id) ?? false;
    const dish = scales.map((scale) => buildDish(recipe, chosen, scale)).find((d) => d.kcal <= budget * (asked ? 2 : 1.3));
    if (!dish) return [];
    const missing = chosen.filter((c) => c.missing).length;
    const feedback = req.feedback[recipe.id]?.verdict;
    return [{ dish, asked, missing, rank: Math.abs(dish.kcal - budget) - wish(recipe.id, req.wishedSweets) * 80 + (feedback === 'loved' ? -40 : feedback === 'no' ? 200 : 0) }];
  })
    .sort((a, b) => Number(b.asked) - Number(a.asked) || a.missing - b.missing || a.rank - b.rank)
    .map((s) => s.dish);
}

/** Sides that go with this main, without anything the person avoids. */
function sidesFor(main: Recipe, req: MealRequest): Cooking[] {
  const kind = INDIAN_CUISINES.includes(main.cuisine) ? 'Indian' : 'World';
  return SIDES.filter((r) => r.cuisine === 'Any' || r.cuisine === kind).flatMap((recipe) => {
    const chosen = choose(recipe, req);
    return chosen ? [{ recipe, chosen }] : [];
  });
}

/**
 * Add the sides that do most for the plate, one at a time, resizing everything together each time.
 * Something to buy is suggested only when the main dish needs shopping anyway.
 */
function addSides(main: Cooking, alone: Fit, sweet: Dish, maxKcal: number, req: MealRequest): Fit {
  const shopping = req.kitchen.length === 0 || main.chosen.some((c) => c.missing);
  const used = new Set([...main.chosen.map((c) => c.ingredient.id), ...sweet.portions.map((p) => p.ingredient.id)]);
  const foods = (c: Cooking) => c.chosen.filter((x) => x.line.role === 'base').map((x) => x.ingredient.id);
  const hasCarbs = main.chosen.some((c) => partOf(c.ingredient) === 'carbs');
  let options = sidesFor(main.recipe, req)
    .filter((c) => shopping || c.chosen.every((x) => !x.missing))
    // A second grain next to a rotla or rice would only crowd it out.
    .filter((c) => (req.prefer !== 'low-carb' && (req.oneMeal || !hasCarbs)) || c.chosen.every((x) => partOf(x.ingredient) !== 'carbs'));
  // When time is tight, a side mustn't make the meal late.
  const spare = req.maxMinutes || req.timeMode === 'quick' ? maxMinutes(req) - main.recipe.minutes : Infinity;
  let minutes = 0;
  let cooking = [main];
  let fit = alone;
  while (cooking.length - 1 < (req.oneMeal ? ONE_MEAL_MAX_SIDES : MAX_SIDES)) {
    let best: { side: Cooking; fit: Fit; cost: number } | null = null;
    for (const side of options) {
      if (foods(side).some((id) => used.has(id))) continue;
      if (spare >= 0 && minutes + sideMinutes(side.recipe) > spare) continue;
      const tried = fitPlate([...cooking, side], maxKcal, MIN_SCALE);
      if (!tried) continue;
      const toBuy = req.kitchen.length ? side.chosen.filter((c) => c.missing).length : 0;
      const cost = tried.cost + toBuy * 0.03;
      if (!best || cost < best.cost) best = { side, fit: tried, cost };
    }
    if (!best || best.cost > fit.cost - WORTH_A_SIDE) break;
    const { side } = best;
    cooking = [...cooking, side];
    fit = best.fit;
    minutes += sideMinutes(side.recipe);
    foods(side).forEach((id) => used.add(id));
    options = options.filter((o) => o !== side);
  }
  return fit;
}

/** Protein shakes this person can have, best first: the fruit they named, what they have, then the most protein. */
export function shakeOptions(req: Pick<MealRequest, 'kitchen' | 'profile' | 'wants'>, kcal: number): (Dish & { toBuy: string[] })[] {
  return SHAKES.flatMap((recipe) => {
    const chosen = choose(recipe, req);
    const dish = chosen && fitDish(recipe, chosen, kcal + TOLERANCE_KCAL, MIN_SCALE);
    return dish ? [{ ...dish, toBuy: dish.portions.filter((p) => p.missing).map((p) => p.ingredient.name) }] : [];
  }).sort((a, b) => wantedIn(b, req.wants) - wantedIn(a, req.wants) || (req.kitchen.length ? a.toBuy.length - b.toBuy.length : 0) || b.protein - a.protein);
}

const wantedIn = (dish: Dish, wants: string[] = []) => dish.portions.filter((p) => wants.includes(p.ingredient.id)).length;

/** One recipe with one sweet, and the sides it needs for a balanced plate, sized to the calorie target. */
export function buildMeal(recipeId: string, sweet: Dish, req: MealRequest): Meal | null {
  const recipe = MAINS.find((r) => r.id === recipeId);
  const all = recipe && choose(recipe, req);
  if (!all) return null;
  const room = req.mealKcal + TOLERANCE_KCAL - sweet.kcal;
  const main = fitMain(recipe, all, room);
  if (!main) return null;
  const { dishes } = addSides({ recipe, chosen: main.chosen }, main.fit, sweet, room, req);
  return asMeal(dishes, sweet, req);
}

const maxMinutes = (req: MealRequest) => req.maxMinutes ?? MODE_MAX_MINUTES[req.timeMode] + (req.oneMeal ? ONE_MEAL_EXTRA_MINUTES : 0);
const sideMinutes = (side: Recipe) => Math.min(MAX_MINUTES_PER_SIDE, side.minutes);

function asMeal([main, ...sides]: Dish[], sweet: Dish, req: MealRequest): Meal {
  const dishes = [main!, ...sides, sweet];
  const portions = dishes.flatMap((d) => d.portions);
  const minutes = main!.recipe.minutes + sum(sides.map((s) => sideMinutes(s.recipe)));
  return {
    main: main!,
    sides,
    sweet,
    minutes,
    kcal: sum(dishes.map((d) => d.kcal)),
    protein: sum(dishes.map((d) => d.protein)),
    plateGrams: sum(dishes.map((d) => d.plateGrams)),
    shares: sharesOf([main!, ...sides].flatMap((d) => d.portions)),
    toBuy: [...new Set(portions.filter((p) => p.missing).map((p) => p.ingredient.name))],
    fitsTime: minutes <= maxMinutes(req),
    usedCount: new Set(portions.filter((p) => !p.missing).map((p) => p.ingredient.id)).size,
  };
}

/** A plate as the person arranged it: the main dish first, then the sides. */
export type OwnPlate = { recipeId: string; foods: { slot: string; food: string; grams: number }[] }[];

export const plateOf = (meal: Meal): OwnPlate =>
  [meal.main, ...meal.sides].map((d) => ({ recipeId: d.recipe.id, foods: d.portions.map((p) => ({ slot: p.slot, food: p.ingredient.id, grams: p.grams })) }));

const plateRecipe = (id: string) => [...MAINS, ...SIDES].find((r) => r.id === id)!;

/** The meal for a plate someone arranged. Their amounts are kept exactly, even over the calorie target. */
export function mealFromPlate(plate: OwnPlate, sweet: Dish, req: MealRequest): Meal {
  const dishes = plate.map(({ recipeId, foods }) => {
    const recipe = plateRecipe(recipeId);
    return serve(recipe, recipe.lines.flatMap((line) => {
      const food = foods.find((f) => f.slot === line.slot);
      return food ? [{ line, ingredient: ingredient(food.food), missing: !req.kitchen.includes(food.food), grams: food.grams }] : [];
    }));
  });
  return asMeal(dishes, sweet, req);
}

export interface PlateFood {
  dish: number;
  slot: string;
  ingredient: Ingredient;
  grams: number;
  /** Grams one tap adds or takes away. */
  step: number;
  min: number;
  max: number;
  /** Whether going below `min` takes the food off the plate. */
  removable: boolean;
  /** Foods the recipe also works with. */
  swaps: Ingredient[];
}

const isAllowed = (i: Ingredient, { profile }: Pick<MealRequest, 'profile'>) =>
  !profile.avoidIngredients.includes(i.id) && !i.allergens.some((a) => profile.avoidAllergens.includes(a));

/** Every food on the plate, with what can be done to it while the recipe still works. */
export function plateFoods(plate: OwnPlate, req: MealRequest): PlateFood[] {
  return plate.flatMap(({ recipeId, foods }, dish) => foods.map((f) => {
    const line = plateRecipe(recipeId).lines.find((l) => l.slot === f.slot)!;
    const step = line.grams >= 40 ? Math.max(5, Math.round(line.grams / 25) * 5) : Math.max(1, Math.round(line.grams / 5));
    return {
      dish, slot: f.slot, ingredient: ingredient(f.food), grams: f.grams, step,
      min: step, max: line.grams * 3,
      removable: line.optional === true || dish > 0,
      swaps: line.use.filter((id) => id === f.food || !foods.some((o) => o.food === id)).map(ingredient).filter((i) => isAllowed(i, req)),
    };
  }));
}

export interface Addition { label: string; part: Part | null; plate: OwnPlate }

/** Foods that could join this plate, each with cooking steps: extras the recipe takes, and small sides. */
export function additions(plate: OwnPlate, req: MealRequest): Addition[] {
  const main = plateRecipe(plate[0]!.recipeId);
  const onPlate = plate.flatMap((d) => d.foods.map((f) => f.food));
  const extras = plate.flatMap((d, k) => plateRecipe(d.recipeId).lines
    .filter((l) => l.optional && !d.foods.some((f) => f.slot === l.slot))
    .flatMap((line) => {
      const options = line.use.map(ingredient).filter((i) => isAllowed(i, req) && !onPlate.includes(i.id));
      const food = options.find((i) => req.kitchen.includes(i.id)) ?? options[0];
      if (!food) return [];
      const added = { slot: line.slot, food: food.id, grams: line.grams };
      return [{ label: food.name.split(/[,(]/)[0]!.trim(), part: partOf(food), plate: plate.map((o, i) => (i === k ? { ...o, foods: [...o.foods, added] } : o)) }];
    }));
  const sides = sidesFor(main, req)
    .filter(({ recipe, chosen }) => !plate.some((d) => d.recipeId === recipe.id) && !onPlate.includes(chosen[0]!.ingredient.id))
    .map(({ recipe, chosen }) => ({
      label: buildDish(recipe, chosen, 1).title,
      part: partOf(chosen[0]!.ingredient),
      plate: [...plate, { recipeId: recipe.id, foods: chosen.map((c) => ({ slot: c.line.slot, food: c.ingredient.id, grams: c.line.grams })) }],
    }));
  // Two dishes may both take onion; one offer is enough.
  return [...extras, ...sides].filter((a, i, all) => all.findIndex((b) => b.label === a.label) === i);
}

/** 1 for the first wish, falling towards 0; 0 when the recipe wasn't wished for. */
function wish(id: string, wishes: string[] = []): number {
  const index = wishes.indexOf(id);
  return index < 0 ? 0 : 1 - index / wishes.length;
}

/** Grams of protein per 100 kcal that make a meal high in protein. */
const HIGH_PROTEIN = 7;
const LOW_CARB_SHARE = 0.1;

/** Whether the meal suits the mood or preference in the request. */
function suitsMood(meal: Meal, req: MealRequest): boolean {
  if (req.prefer === 'protein' && (meal.protein / meal.kcal) * 100 < HIGH_PROTEIN) return false;
  if (req.prefer === 'low-carb' && meal.shares.carbs > LOW_CARB_SHARE) return false;
  return !req.wishedMains?.length || req.wishedMains.includes(meal.main.recipe.id);
}

function score(meal: Meal, req: MealRequest): number {
  const { recipe } = meal.main;
  const past = req.feedback[recipe.id];
  const volume = req.oneMeal ? 0 : Math.min(2.5, meal.plateGrams / meal.kcal) * 16;
  const protein = Math.min(9, (meal.protein / meal.kcal) * 100) * 3;
  const usesUp = Math.min(6, meal.main.portions.filter((p) => !p.missing).length) * 2.5;
  const favourite = req.profile.cuisines.includes(recipe.cuisine);
  let points = volume + protein + usesUp + (past?.verdict === 'loved' ? 6 : 0);
  if (req.timeMode === 'new') {
    points += (past?.cooked.length ? -25 : 0) + (favourite ? 0 : 15);
  } else {
    points += favourite ? 8 : 0;
  }
  points -= offBalance(meal.shares) * 40;
  points += wish(recipe.id, req.wishedMains) * 20;
  if (req.prefer === 'protein') points += (meal.protein / meal.kcal) * 1000;
  points += meal.main.portions.filter((p) => req.named?.includes(p.ingredient.id)).length * 6;
  if (req.timeMode === 'relaxed') points += recipe.minutes > 15 ? 12 : 0;
  // A whole day's food on one plate is big already; past this it is hard to finish.
  if (req.oneMeal) points -= Math.max(0, meal.plateGrams - COMFORTABLE_PLATE_GRAMS) * 0.05;
  // Being far under the target means the plate would not satisfy.
  points -= Math.max(0, req.mealKcal - meal.kcal - 40) * 0.15;
  return points;
}

const kept = (m: { usesFocus: boolean; suits: boolean; usesKitchen: boolean; meal: Meal }) =>
  Number(m.usesFocus) + Number(m.suits) + Number(m.usesKitchen) + Number(m.meal.fitsTime);

/**
 * Meals for this kitchen, best first. A dish asked for by name leads. After that come the meals
 * that keep the most of what was asked: built on the food named, right for the mood, inside the time,
 * and using something from the kitchen. Then those with the least to buy, then the highest score
 * (balanced and big plate, high protein, uses up what is there).
 */
export function suggestMeals(req: MealRequest): Meal[] {
  const sweet = sweetOptions(req)[0];
  if (!sweet) return [];
  const focus = focusOf(req);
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
        usesFocus: focus.every((id) => portions.some((p) => p.ingredient.id === id)),
        suits: suitsMood(meal, req),
        usesKitchen: req.kitchen.length === 0 || missing < portions.length,
        missing: req.kitchen.length ? missing : 0,
        points: score(meal, req) + (pairs ? 40 : 0),
      };
    })
    .sort((a, b) => Number(b.asked) - Number(a.asked) || b.wanted - a.wanted || kept(b) - kept(a) || Number(b.usesFocus) - Number(a.usesFocus) || Number(b.suits) - Number(a.suits) || a.missing - b.missing || b.points - a.points)
    .map((s) => s.meal);
}
