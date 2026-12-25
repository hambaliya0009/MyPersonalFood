import { whyNotAllowed } from '../engine/foodRules';
import type { Allergen } from '../types';
import { findNames, joinGujarati, tokens } from './lexicon';
import type { Understanding } from './types';

/*
 * Reads foods, minutes, calories and a few common wishes without any AI.
 * It answers plain lists instantly, and is the fallback when Claude isn't available.
 */
const clean = (text: string) => joinGujarati(tokens(text)).join(' ');

const ALLERGEN_WORDS: [Allergen, RegExp][] = [
  ['dairy', /\b(dairy|lactose)\b/g], ['gluten', /\bgluten\b/g], ['nuts', /\bnuts?\b/g], ['soy', /\bsoya?\b/g],
];

const NEGATION = /\b(no|not|without|avoid|avoiding|except|skip|hate|dislike|allergic|allergy|intolerant|dont|don t|can t|cant|cannot)\b/;
/** A protein shake or smoothie, with the word before it. Chikku shake and milkshake are sweets. */
const SHAKE = /(\b(?!(?:chikku|chickoo|chiku|protein|morning|breakfast|a|an|one|my|the|and|with|1) )[a-z]+ )?\b(?<!(?:chikku|chickoo|chiku) )(?:(?:protein|morning|breakfast) )*(?:shakes?|smoothies?)\b/;
const FILLER = /\b(i|ve|m|am|have|has|got|there|is|are|a|an|the|some|any|few|little|bit|of|and|or|with|also|plus|my|me|in|at|home|fridge|kitchen|want|need|like|would|something|style|type|dish|cuisine|made|using|from|make|give|please|today|tonight|now|for|to|eat|cook|food|meal|recipe|about|around|under|within|only|just|left|leftover|fresh|it|be|ane|ne|mare|mane|khavu|khavi|che|chhe|joie|joiye|minutes?|mins?|min|kcal|calories|cal|s)\b/g;

const take = (text: string, pattern: RegExp): [boolean, string] => {
  const found = pattern.test(text);
  return [found, found ? text.replace(new RegExp(pattern.source, 'g'), ' ') : text];
};

/** `complete` is true when every word was understood, so there is nothing left for an AI to work out. */
export function readWords(input: string): { understood: Understanding; complete: boolean } {
  const u: Understanding = { have: [], avoid: [], avoidAllergens: [], asked: [], wants: [], wishedMains: [], wishedSweets: [], unknownFoods: [], declined: [] };
  let complete = true;
  const cuisines: string[] = [];
  const all = clean(input);
  if (SHAKE.test(all)) u.shake = true;
  if (/\b(omad|(one|1) (big |main |single )?meal (a|per|in a) day)\b/.test(all) || (u.shake && /\b(one|1) (big |main |single )?meal\b/.test(all))) u.oneMeal = true;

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

    // "Mango protein shake" asks for mango in the shake; it doesn't say there is mango at home.
    text = text.replace(new RegExp(SHAKE.source, 'g'), (_, before: string | undefined) => {
      if (before) u.wants.push(...findNames(before.trim().split(' ')).flatMap((f) => f.meaning.food ?? []));
      return before && !findNames(before.trim().split(' ')).length ? ` ${before} ` : ' ';
    });
    if (u.oneMeal) text = text.replace(/\b(omad|one|big|main|single|per|day)\b/g, ' ');
    if (u.shake) text = text.replace(/\b(morning|breakfast|day|daily|every|option|after|post|workout|gym|one)\b/g, ' ');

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
    const words = text.split(' ').filter(Boolean);
    const found = findNames(words);
    found.forEach(({ meaning, start, length }, i) => {
      const next = found[i + 1];
      const beforeDish = next?.meaning.dishes && next.meaning.kind !== 'cuisine' && !next.meaning.food && next.start === start + length;
      if (without) {
        if (meaning.food) u.avoid.push(meaning.food);
        else complete = false;
      } else if (meaning.kind === 'cuisine') {
        cuisines.push(...meaning.dishes!);
      } else if (meaning.food && beforeDish) {
        // "bajrana rotla" asks for rotla made with bajri; it doesn't say there is bajri at home.
        u.wants.push(meaning.food);
      } else if (meaning.food) {
        u.have.push(meaning.food);
        if (meaning.dishes) u.wishedMains.push(...meaning.dishes);
      } else {
        u.asked.push(...meaning.dishes!);
        u.wants.push(...(meaning.implies ?? []));
        // "kobi nu shaak" names the vegetable to use inside the name of the dish.
        for (let k = start; length > 1 && k < start + length; k++) {
          u.wants.push(...findNames([words[k]!]).flatMap((f) => f.meaning.food ?? []));
        }
      }
    });
    const taken = new Set(found.flatMap((f) => Array.from({ length: f.length }, (_, k) => f.start + k)));
    text = words.filter((_, i) => !taken.has(i)).join(' ');

    const rest = text.replace(new RegExp(NEGATION.source, 'g'), ' ').replace(/\b(vegan|free|to|intolerance)\b/g, ' ').replace(FILLER, ' ').replace(/ +/g, ' ').trim();
    if (!rest) continue;
    const reason = whyNotAllowed(rest);
    if (!reason) {
      complete = false;
      u.unread = [u.unread, rest].filter(Boolean).join(', ');
    }
    else if (!without) u.declined.push(reason);
    // A short leftover in a list ("palak, kohlrabi, dahi") is most likely a food.
    if (!reason && !without && input.includes(',') && rest === clean(clause)) u.unknownFoods.push(rest);
  }

  // "Gujarati khichdi" narrows the dish; "something Gujarati" asks for any dish of the cuisine.
  const both = u.asked.filter((id) => cuisines.includes(id));
  if (both.length) u.asked = both;
  else if (!u.asked.length) u.asked = cuisines;

  for (const key of ['asked', 'wants', 'have', 'avoid', 'avoidAllergens', 'declined', 'wishedMains'] as const) u[key] = [...new Set<never>(u[key] as never[])] as never;
  u.have = u.have.filter((id) => !u.avoid.includes(id));
  return { understood: u, complete };
}
