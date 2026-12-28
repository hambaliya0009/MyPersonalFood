import { whyNotAllowed } from '../engine/foodRules';
import type { Allergen } from '../types';
import { MAINS, SWEETS } from '../data/recipes';
import { findNames, joinGujarati, tokens } from './lexicon';
import { MOODS, SMALL_TALK, type Mood } from './moods';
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

const NUMBERS: Record<string, number> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
const COUNT = `(\\d{1,2}|${Object.keys(NUMBERS).join('|')})`;
/** "Family of 4", "for 3 people", "for two", "my family". */
const PEOPLE = new RegExp(`\\b(?:(?:my|the|a|our) )?family of ${COUNT}\\b|\\b${COUNT} (?:people|persons?|adults|guests|of us|servings|portions)\\b|\\bfor ${COUNT}(?= *$| *and\\b)|\\b(?:my|the|whole) family\\b|\\bguests\\b`);

/** Whether a recipe has a place for this food. */
const takes = (recipeId: string, food: string) => [...MAINS, ...SWEETS].some((r) => r.id === recipeId && r.lines.some((l) => l.use.includes(food)));

const take = (text: string, pattern: RegExp): [boolean, string] => {
  const found = pattern.test(text);
  return [found, found ? text.replace(new RegExp(pattern.source, 'g'), ' ') : text];
};

/** `complete` is true when every word was understood, so there is nothing left for an AI to work out. */
export function readWords(input: string): { understood: Understanding; complete: boolean } {
  const u: Understanding = { have: [], leftovers: [], avoid: [], avoidAllergens: [], asked: [], wants: [], wishedMains: [], wishedSweets: [], unknownFoods: [], declined: [] };
  let complete = true;
  const cuisines: string[] = [];
  /** How many of the moods in the sentence each recipe suits. */
  const suits = new Map<string, number>();
  const all = clean(input);
  if (SHAKE.test(all)) u.shake = true;
  if (/\b(omad|(one|1) (big |main |single )?meal (a|per|in a) day)\b/.test(all) || (u.shake && /\b(one|1) (big |main |single )?meal\b/.test(all))) u.oneMeal = true;

  const feel = (mood: Mood, text: string) => {
    for (const id of mood.meals ?? []) suits.set(id, (suits.get(id) ?? 0) + 1);
    u.prefer ??= mood.prefer;
    u.size ??= mood.size;
    u.timeMode ??= mood.time;
    return text.replace(new RegExp(mood.words.source, 'g'), ' ');
  };

  for (const clause of input.split(/[,.;\n]|\bbut\b/i)) {
    let text = clean(clause);
    if (!text) continue;

    const people = text.match(PEOPLE);
    if (people) {
      const count = people.slice(1).find(Boolean);
      u.people = count ? NUMBERS[count] ?? Number(count) : 0;
      if (u.people === 1) delete u.people;
      text = text.replace(PEOPLE, ' ');
    }
    // These sound like foods to avoid, but are about time, or about nothing at all.
    text = text.replace(/\b(dont|do not|don t|no) (have |got )?(much |a lot of |any )?time\b/g, ' quick ').replace(/\b(dont|do not|don t) (know|want to think)( what)?\b/g, ' ');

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
    // Said with a "no", but still a wish: read these before looking for foods to leave out.
    for (const mood of MOODS) {
      const phrase = text.match(mood.words)?.[0];
      if (phrase && NEGATION.test(phrase)) text = feel(mood, text);
    }
    const without = NEGATION.test(text);
    for (const [allergen, word] of ALLERGEN_WORDS) {
      const pattern = new RegExp(word.source);
      if (pattern.test(text) && (without || /\b(free|intolerance)\b/.test(text))) {
        u.avoidAllergens.push(allergen);
        text = text.replace(word, ' ');
      }
    }
    const words = text.split(' ').filter(Boolean);
    const leftoverFrom = words.findIndex((w, i) => /^(leftovers?|vadhel[oaiu]|remaining)$/.test(w) || (w === 'over' && words[i - 1] === 'left'));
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
        // "Aloo paratha" when no paratha here takes potato: offer the closest, but say so.
        if (!next.meaning.dishes!.some((id) => takes(id, meaning.food!))) u.missingDish = words.slice(start, next.start + next.length).join(' ');
      } else if (meaning.food) {
        u.have.push(meaning.food);
        if (leftoverFrom >= 0 && start > leftoverFrom) u.leftovers.push(meaning.food);
        if (meaning.dishes) u.wishedMains.push(...meaning.dishes);
      } else {
        u.asked.push(...meaning.dishes!);
        if (meaning.near) u.missingDish ??= words.slice(start, start + length).join(' ');
        u.wants.push(...(meaning.implies ?? []));
        // "kobi nu shaak" names the vegetable to use inside the name of the dish.
        for (let k = start; length > 1 && k < start + length; k++) {
          u.wants.push(...findNames([words[k]!]).flatMap((f) => f.meaning.food ?? []));
        }
      }
    });
    const taken = new Set(found.flatMap((f) => Array.from({ length: f.length }, (_, k) => f.start + k)));
    text = words.filter((_, i) => !taken.has(i)).join(' ');
    if (!without) for (const mood of MOODS) if (mood.words.test(text)) text = feel(mood, text);

    const rest = text.replace(new RegExp(NEGATION.source, 'g'), ' ').replace(/\b(vegan|free|to|intolerance)\b/g, ' ').replace(FILLER, ' ').replace(without ? /(?!)/ : SMALL_TALK, ' ').replace(/ +/g, ' ').trim();
    if (!rest) continue;
    const reason = whyNotAllowed(rest);
    if (reason) {
      if (!without) u.declined.push(reason);
      continue;
    }
    complete = false;
    // A short leftover in a list ("palak, kohlrabi, dahi") is most likely a food.
    if (!without && input.includes(',') && rest === clean(clause) && !rest.includes(' ')) u.unknownFoods.push(rest);
    else u.unread = [u.unread, rest].filter(Boolean).join(', ');
  }

  // "Comforting and spicy" means dishes that are both, when there are any.
  const most = Math.max(0, ...suits.values());
  u.wishedMains.push(...[...suits].filter(([, count]) => count === most).map(([id]) => id));

  // "Gujarati khichdi" narrows the dish; "something Gujarati" asks for any dish of the cuisine.
  const both = u.asked.filter((id) => cuisines.includes(id));
  if (both.length) u.asked = both;
  else if (!u.asked.length) u.asked = cuisines;

  for (const key of ['asked', 'wants', 'have', 'leftovers', 'avoid', 'avoidAllergens', 'declined', 'wishedMains'] as const) u[key] = [...new Set<never>(u[key] as never[])] as never;
  u.have = u.have.filter((id) => !u.avoid.includes(id));
  return { understood: u, complete };
}
