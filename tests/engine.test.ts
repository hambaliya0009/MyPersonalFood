import { describe, expect, it } from 'vitest';
import { INGREDIENTS } from '../src/data/ingredients';
import { mealSizes, planEnergy } from '../src/engine/energy';
import { whyNotAllowed } from '../src/engine/foodRules';
import { exactIngredient, searchIngredients } from '../src/engine/search';
import { buildMeal, suggestMeals, sweetOptions, type MealRequest } from '../src/engine/suggest';
import { emptyProfile, initialState, restore } from '../src/state';

const everything = INGREDIENTS.map((i) => i.id);
const request = (change: Partial<MealRequest> = {}): MealRequest => ({
  kitchen: ['besan', 'spinach', 'tomato', 'onion', 'cucumber', 'yogurt', 'banana', 'dates', 'sprouts'],
  mealKcal: 450, timeMode: 'quick', profile: emptyProfile, feedback: {}, ...change,
});

describe('suggestMeals', () => {
  it('uses only what is in the kitchen when it can, inside time and calories, with a sweet', () => {
    const [best] = suggestMeals(request());
    expect(best!.toBuy).toEqual([]);
    expect(best!.main.recipe.minutes).toBeLessThanOrEqual(15);
    expect(best!.kcal).toBeLessThanOrEqual(465);
    expect(best!.kcal).toBeGreaterThan(380);
    expect(best!.sweet.kcal).toBeGreaterThan(0);
    expect(best!.main.title).toBe('Besan na pudla with spinach and kachumber');
  });

  it.each([250, 300, 450, 600, 800])('keeps every meal within %i kcal, sweet included', (mealKcal) => {
    const meals = suggestMeals(request({ kitchen: everything, mealKcal, timeMode: 'relaxed' }));
    expect(meals.length).toBeGreaterThan(5);
    for (const m of meals) {
      expect(m.kcal).toBeLessThanOrEqual(mealKcal + 15);
      expect(m.kcal).toBeCloseTo([m.main, ...m.sides, m.sweet].flatMap((d) => d.portions).reduce((t, p) => t + p.kcal, 0));
    }
  });

  it('gives a bigger plate for more calories', () => {
    const size = (mealKcal: number) => suggestMeals(request({ mealKcal }))[0]!.plateGrams;
    expect(size(600)).toBeGreaterThan(size(300));
  });

  it('never uses avoided foods or allergens, and still finds meals', () => {
    const profile = { ...emptyProfile, avoidAllergens: ['dairy', 'gluten', 'nuts', 'soy'] as const, avoidIngredients: ['onion'] };
    const req = request({ kitchen: everything, profile: { ...profile, avoidAllergens: [...profile.avoidAllergens] } });
    const meals = suggestMeals(req);
    expect(meals.length).toBeGreaterThan(3);
    for (const p of [...meals.flatMap((m) => m.main.portions), ...sweetOptions(req).flatMap((s) => s.portions)]) {
      expect(p.ingredient.allergens).toEqual([]);
      expect(p.ingredient.id).not.toBe('onion');
    }
  });

  it('says what to buy when nothing can be cooked yet', () => {
    const [best] = suggestMeals(request({ kitchen: ['tomato', 'cucumber'] }));
    expect(best!.toBuy.length).toBeGreaterThan(0);
  });

  it('drops disliked recipes, but can still show one that is open', () => {
    const feedback = { 'besan-chilla': { verdict: 'no' as const, cooked: [] } };
    const req = request({ feedback });
    expect(suggestMeals(req).some((m) => m.main.recipe.id === 'besan-chilla')).toBe(false);
    expect(buildMeal('besan-chilla', sweetOptions(req)[0]!, req)).not.toBeNull();
  });

  it('avoids repeats in "something new" mode', () => {
    const req = request({ kitchen: everything, timeMode: 'new' });
    const first = suggestMeals(req)[0]!.main.recipe.id;
    const next = suggestMeals({ ...req, feedback: { [first]: { cooked: ['2026-01-01'] } } })[0]!.main.recipe.id;
    expect(next).not.toBe(first);
  });

  it('prefers wished meals and sweets, without breaking allergies', () => {
    const req = request({ kitchen: everything, timeMode: 'relaxed', wishedMains: ['kadhi', 'noodle-soup'], wishedSweets: ['cocoa-banana'] });
    expect(suggestMeals(req)[0]!.main.recipe.id).toBe('kadhi');
    expect(sweetOptions(req)[0]!.recipe.id).toBe('cocoa-banana');
    const noDairy = { ...req, profile: { ...emptyProfile, avoidAllergens: ['dairy' as const] } };
    expect(suggestMeals(noDairy)[0]!.main.recipe.id).toBe('noodle-soup');
    expect(suggestMeals({ ...req, kitchen: [] })[0]!.main.recipe.id).toBe('kadhi');
  });

  it('respects a number of minutes', () => {
    expect(suggestMeals(request({ kitchen: everything, timeMode: 'relaxed', maxMinutes: 10 }))[0]!.main.recipe.minutes).toBeLessThanOrEqual(10);
  });

  it('never leaves a placeholder in the text', () => {
    for (const m of suggestMeals(request({ kitchen: everything }))) {
      expect([m.main.title, m.sweet.title, ...m.main.steps, ...m.sweet.steps].join(' ')).not.toMatch(/[{}]/);
    }
  });
});

describe('planEnergy', () => {
  const today = new Date('2026-01-01');
  const adult = { ...emptyProfile, age: 40, sex: 'female' as const, heightCm: 165, weightKg: 75, goalWeightKg: 68, activity: 'light' as const };
  const plan = (p: Partial<typeof adult>) => {
    const r = planEnergy({ ...adult, ...p }, today);
    if (r.status !== 'ok') throw new Error(r.status);
    return r.plan;
  };

  it('follows Mifflin-St Jeor', () => {
    // (750 + 1031.25 - 200 - 161) * 1.375 = 1952.8
    expect(plan({ goal: 'maintain' as never }).burn).toBe(1950);
    expect(plan({}).dailyTarget).toBe(1450);
  });
  it('caps the daily cut and gives a realistic date', () => {
    const p = plan({ goalDate: '2026-02-01' });
    expect(p.burn - p.dailyTarget).toBeLessThanOrEqual(600);
    expect(p.notes.join()).toMatch(/around \w+ 2026/);
  });
  it('uses a gentler cut when the date allows it', () => {
    expect(plan({ goalDate: '2026-12-31' }).dailyTarget).toBeGreaterThan(1750);
  });
  it('never goes below the floor or an unhealthy weight', () => {
    expect(plan({ age: 70, heightCm: 150, weightKg: 55, goalWeightKg: 50, activity: 'low' as never }).dailyTarget).toBe(1200);
    const p = plan({ goalWeightKg: 45 });
    expect(p.dailyTarget).toBe(p.burn);
  });
  it('offers three meal sizes around the target', () => {
    expect(mealSizes({ status: 'missing' })).toEqual({ light: 325, normal: 450, filling: 575 });
  });
  it('gives no target to under-18s or without body data', () => {
    expect(planEnergy({ ...adult, age: 15 }).status).toBe('unsupported');
    expect(planEnergy(emptyProfile).status).toBe('missing');
  });
});

describe('typing foods', () => {
  it('blocks what breaks the rules and allows lookalikes', () => {
    for (const bad of ['olive oil', 'Ghee', 'brown sugar', 'honey', 'eggs', 'chicken breast', 'gelatin']) expect(whyNotAllowed(bad), bad).not.toBeNull();
    for (const ok of ['eggplant', 'buttermilk', 'butternut squash', 'butter beans', 'sugar snap peas', 'boiled chana']) expect(whyNotAllowed(ok), ok).toBeNull();
  });
  it('understands Gujarati and Hindi names', () => {
    expect(exactIngredient('Palak')?.id).toBe('spinach');
    expect(exactIngredient('dudhi')?.id).toBe('bottle-gourd');
    expect(searchIngredients('baj')[0]?.id).toBe('bajri');
  });
});

describe('restore', () => {
  it('survives missing, old and unknown data', () => {
    expect(restore(null)).toEqual(initialState);
    expect(restore({ kitchen: ['tomato', 'gone'], profile: { name: 'A' } })).toMatchObject({ kitchen: ['tomato'], profile: { name: 'A', mealsPerDay: 3 } });
  });
});
