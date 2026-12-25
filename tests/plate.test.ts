import { describe, expect, it } from 'vitest';
import { INGREDIENTS, ingredient } from '../src/data/ingredients';
import { balanceNote, offBalance, partOf, sharesOf } from '../src/engine/plate';
import { additions, mealFromPlate, plateFoods, plateOf, suggestMeals, type MealRequest } from '../src/engine/suggest';
import { emptyProfile } from '../src/state';

const everything = INGREDIENTS.map((i) => i.id);
const request = (change: Partial<MealRequest> = {}): MealRequest => ({ kitchen: [], mealKcal: 450, timeMode: 'relaxed', profile: emptyProfile, feedback: {}, ...change });

describe('the parts of a plate', () => {
  it('puts foods where the plate research does', () => {
    const parts = { spinach: 'veg', tomato: 'veg', potato: 'carbs', bajri: 'carbs', corn: 'carbs', paneer: 'protein', yogurt: 'protein', 'tur-dal': 'protein', besan: 'protein', almonds: null, dates: null, milk: null };
    for (const [id, part] of Object.entries(parts)) expect(partOf(ingredient(id)), id).toBe(part);
  });
  it('goes by cooked size, not dry weight', () => {
    // 40 g of dry rice cooks to about 112 g, as much space as 118 g of paneer.
    const s = sharesOf([{ ingredient: ingredient('rice'), grams: 40 }, { ingredient: ingredient('paneer'), grams: 118 }]);
    expect(s.carbs).toBeCloseTo(0.5, 1);
  });
  it('says kindly what is missing', () => {
    expect(balanceNote({ veg: 0.5, protein: 0.25, carbs: 0.25 }).good).toBe(true);
    expect(balanceNote({ veg: 0.45, protein: 0.3, carbs: 0.25 }).good).toBe(true);
    expect(balanceNote({ veg: 0.2, protein: 0.3, carbs: 0.5 }).text).toMatch(/vegetables/);
    expect(balanceNote({ veg: 0.6, protein: 0.05, carbs: 0.35 }).text).toMatch(/protein/);
  });
});

describe('suggested plates', () => {
  it.each([[450, false, 0.85], [600, false, 0.95], [1125, true, 0.95], [1400, true, 0.95]] as const)('are close to half, a quarter, a quarter at %i kcal', (mealKcal, oneMeal, share) => {
    const meals = suggestMeals(request({ mealKcal, oneMeal }));
    expect(meals.filter((m) => offBalance(m.shares) <= 0.13).length / meals.length).toBeGreaterThan(share);
  });
  it('never add shopping when the main dish needs none', () => {
    for (const m of suggestMeals(request({ kitchen: ['besan', 'spinach', 'tomato', 'yogurt', 'banana'] }))) {
      if (m.main.portions.every((p) => !p.missing)) expect(m.sides.flatMap((s) => s.portions).filter((p) => p.missing)).toEqual([]);
    }
  });
});

describe('changing a plate', () => {
  const req = request({ kitchen: everything, asked: ['cabbage-peas'] });
  const meal = suggestMeals(req)[0]!;
  const plate = plateOf(meal);

  it('gives the same meal when nothing is changed', () => {
    const same = mealFromPlate(plate, meal.sweet, req);
    expect(same.kcal).toBeCloseTo(meal.kcal);
    expect(same.main.title).toBe(meal.main.title);
    expect(same.main.steps).toEqual(meal.main.steps);
  });
  it('updates calories and balance for a bigger helping, and the recipe for a swap', () => {
    const flour = plateFoods(plate, req).find((f) => f.slot === 'flour')!;
    const change = (to: object) => mealFromPlate(plate.map((d, i) => (i === flour.dish ? { ...d, foods: d.foods.map((f) => (f.slot === 'flour' ? { ...f, ...to } : f)) } : d)), meal.sweet, req);
    const bigger = change({ grams: flour.grams + flour.step });
    expect(bigger.kcal).toBeGreaterThan(meal.kcal);
    expect(bigger.shares.carbs).toBeGreaterThan(meal.shares.carbs);
    const jowar = change({ food: 'jowar' });
    expect(jowar.main.title).toMatch(/jowar/);
    expect(jowar.main.steps.join()).toMatch(/jowar flour/);
  });
  it('only offers foods the recipe works with and the person eats', () => {
    const noDairy = { ...req, profile: { ...emptyProfile, avoidAllergens: ['dairy' as const], avoidIngredients: ['jowar'] } };
    const swaps = plateFoods(plate, noDairy).flatMap((f) => f.swaps);
    const added = additions(plate, noDairy).flatMap((a) => a.plate.flatMap((d) => d.foods.map((f) => f.food))).filter((id) => !plate.some((d) => d.foods.some((f) => f.food === id))).map(ingredient);
    for (const i of [...swaps, ...added]) { expect(i.allergens).not.toContain('dairy'); expect(i.id).not.toBe('jowar'); }
  });
  it('cooks everything that can be added', () => {
    const options = additions(plate, req);
    expect(new Set(options.map((o) => o.part))).toContain('protein');
    expect(new Set(options.map((o) => o.label)).size).toBe(options.length);
    for (const o of options) {
      const m = mealFromPlate(o.plate, meal.sweet, req);
      expect(m.kcal, o.label).toBeGreaterThan(meal.kcal);
      expect([m.main, ...m.sides].flatMap((d) => [d.title, ...d.steps]).join(' ')).not.toMatch(/[{}]/);
    }
  });
});
