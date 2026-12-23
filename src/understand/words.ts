import { INGREDIENTS } from '../data/ingredients';
import { MAINS } from '../data/recipes';
import { whyNotAllowed } from '../engine/foodRules';
import type { Allergen } from '../types';
import type { Understanding } from './types';

/*
 * Reads foods, minutes, calories and a few common wishes without any AI.
 * It answers plain lists instantly, and is the fallback when Claude isn't available.
 */
const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const FOOD_NAMES = INGREDIENTS.flatMap((i) => [...new Set([clean(i.name), clean(i.name.split(/[,(]/)[0]!), ...i.aliases.map(clean)])].map((name) => ({ name, id: i.id })))
  .sort((a, b) => b.name.length - a.name.length);

const ALLERGEN_WORDS: [Allergen, RegExp][] = [
  ['dairy', /\b(dairy|lactose)\b/g], ['gluten', /\bgluten\b/g], ['nuts', /\bnuts?\b/g], ['soy', /\bsoya?\b/g],
];

const NEGATION = /\b(no|not|without|avoid|avoiding|except|skip|hate|dislike|allergic|allergy|intolerant|dont|don t|can t|cant|cannot)\b/;
const FILLER = /\b(i|ve|m|am|have|has|got|there|is|are|a|an|the|some|any|few|little|bit|of|and|or|with|also|plus|my|me|in|at|home|fridge|kitchen|want|need|like|would|something|make|give|please|today|tonight|now|for|to|eat|cook|food|meal|recipe|about|around|under|within|only|just|left|leftover|fresh|it|be|minutes?|mins?|min|kcal|calories|cal|s)\b/g;

const take = (text: string, pattern: RegExp): [boolean, string] => {
  const found = pattern.test(text);
  return [found, found ? text.replace(new RegExp(pattern.source, 'g'), ' ') : text];
};

/** `complete` is true when every word was understood, so there is nothing left for an AI to work out. */
export function readWords(input: string): { understood: Understanding; complete: boolean } {
  const u: Understanding = { have: [], avoid: [], avoidAllergens: [], wishedMains: [], wishedSweets: [], unknownFoods: [], declined: [] };
  let complete = true;

  for (const clause of input.split(/[,.;\n]|\bbut\b/i)) {
    let text = clean(clause);
    if (!text) continue;

    const minutes = text.match(/\b(\d{1,3}) ?(m|min|mins|minutes?)\b/);
    if (minutes) u.maxMinutes = Number(minutes[1]);
    else if (/\bhalf an? hour\b/.test(text)) u.maxMinutes = 30;
    else if (/\b(an|1|one) hour\b/.test(text)) u.maxMinutes = 60;
    const kcal = text.match(/\b(\d{3,4}) ?(kcal|cals?|calories)\b/);
    if (kcal) u.kcal = Number(kcal[1]);
    text = text.replace(/\b\d+ ?(m|min|mins|minutes?|kcal|cals?|calories|g|gm|grams?|kg|cups?)?\b|\bhalf an? hour\b|\b(an|one) hour\b/g, ' ');

    let hit: boolean;
    [hit, text] = take(text, /\b(no rush|not in a hurry|lots of time|have time|more time|extra time|relaxed)\b/);
    if (hit) u.timeMode = 'relaxed';
    [hit, text] = take(text, /\b(quick|quickly|fast|hurry|rush|no time)\b/);
    if (hit) u.timeMode = 'quick';
    [hit, text] = take(text, /\b(something new|try new|new|surprise( me)?|something different|different)\b/);
    if (hit) u.timeMode = 'new';
    [hit, text] = take(text, /\b(not (too |very |so )?(hungry|heavy|filling)|light|lighter|low calorie|low cal|small)\b/);
    if (hit) u.size = 'light';
    [hit, text] = take(text, /\b((very |so |really )?hungry|starving|filling|heavy|big)\b/);
    if (hit) u.size = 'filling';

    if (/\bvegan\b/.test(text)) u.avoidAllergens.push('dairy');
    const without = NEGATION.test(text);
    for (const [allergen, word] of ALLERGEN_WORDS) {
      const pattern = new RegExp(word.source);
      if (pattern.test(text) && (without || /\b(free|intolerance)\b/.test(text))) {
        u.avoidAllergens.push(allergen);
        text = text.replace(word, ' ');
      }
    }
    for (const { name, id } of FOOD_NAMES) {
      const pattern = new RegExp(`\\b${name}\\b`);
      if (!pattern.test(text)) continue;
      (without ? u.avoid : u.have).push(id);
      text = text.replace(new RegExp(pattern.source, 'g'), ' ');
    }
    for (const cuisine of new Set(MAINS.map((r) => r.cuisine))) {
      const pattern = new RegExp(`\\b${cuisine.toLowerCase()}\\b`);
      if (pattern.test(text)) {
        if (!without) u.wishedMains.push(...MAINS.filter((r) => r.cuisine === cuisine).map((r) => r.id));
        text = text.replace(pattern, ' ');
      }
    }

    const rest = text.replace(new RegExp(NEGATION.source, 'g'), ' ').replace(/\b(vegan|free|to|intolerance)\b/g, ' ').replace(FILLER, ' ').replace(/ +/g, ' ').trim();
    if (!rest) continue;
    const reason = whyNotAllowed(rest);
    if (!reason) complete = false;
    else if (!without) u.declined.push(reason);
    // A short leftover in a list ("palak, kohlrabi, dahi") is most likely a food.
    if (!reason && !without && input.includes(',') && rest === clean(clause)) u.unknownFoods.push(rest);
  }

  for (const key of ['have', 'avoid', 'avoidAllergens', 'declined', 'wishedMains'] as const) u[key] = [...new Set<never>(u[key] as never[])] as never;
  u.have = u.have.filter((id) => !u.avoid.includes(id));
  return { understood: u, complete };
}
