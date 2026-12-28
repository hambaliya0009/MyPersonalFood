import { describe, expect, it } from 'vitest';
import { MAINS, NEAR, SWEETS } from '../src/data/recipes';
import { suggestMeals, type MealRequest } from '../src/engine/suggest';
import { emptyProfile } from '../src/state';
import { MOODS } from '../src/understand/moods';
import { readWords } from '../src/understand/words';

/** What someone gets for a sentence, without Claude, in quick mode. */
function ask(sentence: string, extra: Partial<MealRequest> = {}) {
  const { understood: u, complete } = readWords(sentence);
  const meals = suggestMeals({
    kitchen: u.have, mealKcal: u.size === 'light' ? 325 : 450, timeMode: u.timeMode ?? 'quick', maxMinutes: u.maxMinutes,
    profile: { ...emptyProfile, avoidIngredients: u.avoid }, feedback: {},
    asked: u.asked, wants: u.wants, wishedMains: u.wishedMains, named: u.have, leftovers: u.leftovers, prefer: u.prefer, ...extra,
  });
  return { u, complete, meal: meals[0]!, main: meals[0]!.main.recipe.id, uses: meals[0]!.main.portions.map((p) => p.ingredient.id) };
}

describe('time', () => {
  it.each(['palak, dahi, besan, something light', 'high protein', 'potato, onion, tomato', 'rice, dahi, tomato', 'something spicy'])('keeps to 15 minutes for "%s"', (sentence) => {
    expect(ask(sentence).meal.minutes).toBeLessThanOrEqual(15);
  });
  it('still gives a slow dish that was asked for by name', () => {
    expect(ask('undhiyu').main).toBe('undhiyu');
  });
});

describe('the main ingredient', () => {
  it.each([['Leftover rice, dahi, tomato', 'rice'], ['tomato, onion, leftover rice', 'rice'], ['tofu, broccoli', 'tofu'], ['onion, paneer', 'paneer']])('"%s" is built on %s', (sentence, food) => {
    expect(ask(sentence).uses).toContain(food);
  });
});

describe('everyday sentences', () => {
  it.each(['high protein', 'I have a cold, something soupy', 'khichdi for my family of 4', 'I am tired and want something comforting and spicy', 'what should I cook tonight?', "I don't have much time", 'not spicy, dal and rice', 'stomach upset, light food', 'mane kaik tikhu khavu che'])('understands all of "%s"', (sentence) => {
    const { u, complete } = ask(sentence);
    expect(complete).toBe(true);
    expect([u.unread, u.unknownFoods, u.avoid]).toEqual([undefined, [], []]);
  });
  it('gives what the sentence asks for', () => {
    const protein = ask('high protein').meal;
    expect((protein.protein / protein.kcal) * 100).toBeGreaterThan(7);
    expect(['noodle-soup', 'miso-soba', 'lentil-soup']).toContain(ask('I have a cold, something soupy').main);
    expect(ask('khichdi for my family of 4').main).toBe('khichdi');
  });
  it.each([['khichdi for my family of 4', 4], ['for 2 people pasta', 2], ['dinner for two', 2], ['dinner for my family', 0], ['khichdi', undefined], ['ready in 20 minutes', undefined]])('reads how many people in "%s"', (sentence, people) => {
    expect(ask(sentence).u.people).toBe(people);
  });
  it('never hides a "no" it could not follow', () => {
    for (const s of ['no dessert', 'no cheese', "I can't have cheese"]) expect(ask(s).u.unread).toBeTruthy();
  });
  it('only names recipes that exist', () => {
    const ids = [...MAINS, ...SWEETS].map((r) => r.id);
    for (const id of [...MOODS.flatMap((m) => m.meals ?? []), ...Object.keys(NEAR)]) expect(ids).toContain(id);
  });
});

describe('a dish without its own recipe', () => {
  it.each([['aloo paratha', 'thepla'], ['mushroom biryani', 'biryani'], ['tacos', 'bean-bowl'], ['ramen', 'miso-soba']])('says so for "%s"', (sentence, closest) => {
    const { u, main } = ask(sentence);
    expect([u.missingDish, main]).toEqual([sentence, closest]);
  });
  it.each(['methi thepla', 'biryani', 'khichdi', 'bajrana rotla and lapsi', 'ghau ni rotli ane bateta nu shaak', 'kobi nu shaak', 'undhiyu', 'palak paneer'])('says nothing for "%s"', (sentence) => {
    expect(ask(sentence).u.missingDish).toBeUndefined();
  });
});
