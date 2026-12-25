import { describe, expect, it } from 'vitest';
import { INGREDIENTS } from '../src/data/ingredients';
import { ONE_MEAL_MAX, oneMealSize, planEnergy, planShakeDay } from '../src/engine/energy';
import { shakeOptions, suggestMeals, type MealRequest } from '../src/engine/suggest';
import { emptyProfile } from '../src/state';
import type { Allergen } from '../src/types';
import { readWords } from '../src/understand/words';

const everything = INGREDIENTS.map((i) => i.id);
const request = (change: Partial<MealRequest> = {}): MealRequest => ({ kitchen: everything, mealKcal: 1100, oneMeal: true, timeMode: 'relaxed', profile: emptyProfile, feedback: {}, ...change });

describe('a day of one shake and one meal', () => {
  const person = { ...emptyProfile, age: 40, sex: 'female' as const, heightCm: 165, weightKg: 75, goalWeightKg: 68 };

  it('adds up to the daily target', () => {
    const energy = planEnergy(person);
    const day = planShakeDay(energy);
    expect(energy.status === 'ok' && energy.plan.dailyTarget).toBe(day.day);
    expect(day.shake + day.meal + day.short).toBe(day.day);
    expect(day.short).toBe(0);
  });
  it('says so when the target is more than one meal can hold', () => {
    const day = planShakeDay(planEnergy({ ...person, sex: 'male' as never, heightCm: 190, weightKg: 100, goal: 'maintain', activity: 'high' }));
    expect(day.meal).toBe(ONE_MEAL_MAX);
    expect(day.short).toBeGreaterThan(500);
  });
  it('never lets a lighter meal push the day under 1,200 kcal', () => {
    expect(oneMealSize({ day: 1200, shake: 300, meal: 900, short: 0 }, 'light')).toBe(900);
  });

  it.each([900, 1100, 1250, 1400])('fills a %i kcal meal without going over', (mealKcal) => {
    const meals = suggestMeals(request({ mealKcal }));
    expect(meals.length).toBeGreaterThan(30);
    expect(meals[0]!.plateGrams).toBeLessThan(1700);
    for (const m of meals.slice(0, 30)) {
      expect(m.kcal, m.main.title).toBeLessThanOrEqual(mealKcal + 15);
      expect(m.kcal, m.main.title).toBeGreaterThan(mealKcal * 0.93);
      expect(m.protein, m.main.title).toBeGreaterThan(mealKcal * 0.03);
    }
  });
  it('leaves regular meals without sides', () => {
    expect(suggestMeals(request({ oneMeal: false, mealKcal: 450 })).every((m) => m.sides.length === 0)).toBe(true);
  });
});

describe('shakes', () => {
  it('reach the calories with plenty of protein, without protein powder', () => {
    const shakes = shakeOptions({ kitchen: [], profile: emptyProfile }, 400);
    expect(shakes.length).toBe(8);
    for (const s of shakes) {
      expect(s.kcal, s.title).toBeLessThanOrEqual(415);
      expect(s.kcal, s.title).toBeGreaterThan(350);
      expect(s.protein, s.title).toBeGreaterThan(15);
    }
  });
  it('use protein powder when it is at home', () => {
    const [plain] = shakeOptions({ kitchen: ['milk', 'banana'], profile: emptyProfile }, 400);
    const [strong] = shakeOptions({ kitchen: ['milk', 'banana', 'whey'], profile: emptyProfile }, 400);
    expect(strong!.protein).toBeGreaterThan(plain!.protein);
  });
  it('still exist with every allergy switched on', () => {
    const avoidAllergens: Allergen[] = ['dairy', 'gluten', 'nuts', 'soy'];
    const shakes = shakeOptions({ kitchen: everything, profile: { ...emptyProfile, avoidAllergens } }, 400);
    expect(shakes.length).toBeGreaterThan(0);
    expect(shakes.flatMap((s) => s.portions.flatMap((p) => p.ingredient.allergens))).toEqual([]);
  });
});

describe('asking for them in words', () => {
  const read = (text: string) => readWords(text);
  it.each(['protein shake', 'a smoothie please', 'morning protein shake after gym', 'mango shake'])('%s opens a shake', (text) => {
    expect(read(text).understood).toMatchObject({ shake: true, have: [] });
    expect(read(text).understood.oneMeal).toBeUndefined();
    expect(read(text).complete).toBe(true);
  });
  it('knows the fruit, the foods at home, and what is a sweet instead', () => {
    expect(read('mango protein shake').understood.wants).toEqual(['mango']);
    expect(read('protein shake, I have banana and milk').understood).toMatchObject({ shake: true, have: ['banana', 'milk'] });
    expect(read('chikku shake').understood.shake).toBeUndefined();
    expect(read('protein powder, milk').understood).toMatchObject({ have: ['whey', 'milk'] });
  });
  it.each(['1 meal and one protein shake in the morning', 'one meal a day', 'OMAD'])('%s asks for the one meal', (text) => {
    expect(read(text).understood.oneMeal).toBe(true);
    expect(read(text).complete).toBe(true);
  });
  it('does not take "one meal" alone as a whole day', () => {
    expect(read('one meal with paneer').understood.oneMeal).toBeUndefined();
  });
});
