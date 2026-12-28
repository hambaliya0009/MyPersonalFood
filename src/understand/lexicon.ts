import { INGREDIENTS } from '../data/ingredients';
import { CUISINES, INDIAN_CUISINES, MAINS, NEAR, SWEETS } from '../data/recipes';

/*
 * Finds food words in a sentence as people write them: Gujarati, Hindi and other native names,
 * with loose spelling ("bhakhri", "bhaakhri") and Gujarati endings ("bajrana", "ringan no olo").
 */
export interface Meaning {
  /** Ingredient id. */
  food?: string;
  /** Recipe ids of a dish or cuisine with this name. */
  dishes?: string[];
  /** Ingredient ids the name implies, e.g. wheat flour for "rotli". */
  implies?: string[];
  /** Set when the dishes are only the closest recipes to a dish with this name. */
  near?: true;
  kind?: 'cuisine';
}
export interface Found { meaning: Meaning; start: number; length: number }

export const tokens = (text: string): string[] =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').match(/[a-z0-9]+/g) ?? [];

/** Roman spellings of Indian words vary mostly in vowel length, doubled letters and v/w. */
const fold = (word: string) =>
  word.replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/w/g, 'v').replace(/ph/g, 'f').replace(/([bcdgjkpt])h/g, '$1').replace(/(.)\1/g, '$1');

const POSSESSIVE = /^(.{3,})(na|no|ni|nu)$/;

function same(typed: string, known: string): boolean {
  if (typed === known || typed === `${known}s` || typed === `${known}es`) return true;
  return typed.length >= 4 && known.length >= 4 && fold(typed) === fold(known);
}

const lexicon: { words: string[]; meaning: Meaning }[] = [];
const byName = new Map<string, Meaning>();
function add(name: string, meaning: Meaning) {
  const words = tokens(name).filter((w, i) => !(i > 0 && ['no', 'na', 'ni', 'nu'].includes(w)));
  const key = words.join(' ');
  if (!key) return;
  const known = byName.get(key);
  if (known) {
    known.food ??= meaning.food;
    known.implies ??= meaning.implies;
    if (meaning.dishes) known.dishes = [...new Set([...(known.dishes ?? []), ...meaning.dishes])];
  } else {
    byName.set(key, meaning);
    lexicon.push({ words, meaning });
  }
}

for (const i of INGREDIENTS) for (const name of [i.name, i.name.split(/[,(]/)[0]!, ...i.aliases]) add(name, { food: i.id });
for (const r of [...MAINS, ...SWEETS]) for (const name of r.aka) add(name, { dishes: [r.id] });

for (const [id, names] of Object.entries(NEAR)) for (const name of names.split('|')) add(name, { dishes: [id], near: true });

// The vagharelo rotlo is made from leftover rotla, so only its full name asks for it.
const freshMains = MAINS.filter((r) => r.id !== 'vagharelo-rotlo');
const withFlatbread = freshMains.filter((r) => /\brot/.test(r.title) && r.lines.some((l) => l.slot === 'flour' && l.use.includes('wheat-flour') && l.use.includes('jowar') && !l.optional)).map((r) => r.id);
for (const name of ['rotli', 'roti', 'chapati', 'phulka', 'fulka']) add(name, { dishes: withFlatbread, implies: ['wheat-flour'] });
for (const name of ['rotla', 'rotlo']) add(name, { dishes: freshMains.filter((r) => r.lines.some((l) => l.use[0] === 'bajri' && !l.optional)).map((r) => r.id) });

const ofCuisines = (list: string[]) => [...MAINS, ...SWEETS].filter((r) => list.includes(r.cuisine)).map((r) => r.id);
for (const c of CUISINES) add(c, { dishes: ofCuisines([c]), kind: 'cuisine' });
const GROUPS: [string, string[]][] = [
  ['indian', INDIAN_CUISINES], ['desi', INDIAN_CUISINES], ['punjabi', ['North Indian']], ['gujju', ['Gujarati']],
  ['asian', ['Chinese', 'Japanese', 'Korean', 'Thai', 'Vietnamese', 'Indonesian']],
  ['mediterranean', ['Greek', 'Italian', 'Spanish', 'Lebanese', 'Turkish', 'Moroccan']],
  ['arabic', ['Lebanese', 'Egyptian', 'Middle Eastern']], ['african', ['West African', 'Ethiopian', 'Moroccan', 'Egyptian']],
  ['european', ['Italian', 'French', 'Spanish', 'Greek', 'British', 'Ukrainian']],
];
for (const [name, list] of GROUPS) add(name, { dishes: ofCuisines(list), kind: 'cuisine' });
lexicon.sort((a, b) => b.words.length - a.words.length);

const matchAt = (words: string[], at: number) =>
  lexicon.find((entry) => entry.words.every((w, k) => words[at + k] !== undefined && same(words[at + k]!, w)));

/** Undo Gujarati endings so names can be compared: "bajrana rotla", "ringan no olo", "ghau ni lapsi". */
export function joinGujarati(words: string[]): string[] {
  const out: string[] = [];
  words.forEach((word, i) => {
    if (['na', 'ni', 'nu'].includes(word) && i > 0) return;
    // "no" is also English, so drop it only between two food words: "ringan no olo", "ghau no lot".
    if (word === 'no' && i > 0 && matchAt([words[i - 1]!], 0) && words[i + 1]) {
      if (lexicon.some((e) => e.words.length > 1 && same(words[i - 1]!, e.words[0]!) && same(words[i + 1]!, e.words[1]!))) return;
    }
    const stem = matchAt([word], 0) ? null : word.match(POSSESSIVE)?.[1];
    out.push(stem && matchAt([stem], 0) ? stem : word);
  });
  return out;
}

/** Every known name in the words, longest first at each position. */
export function findNames(words: string[]): Found[] {
  const found: Found[] = [];
  for (let i = 0; i < words.length; ) {
    const hit = matchAt(words, i);
    if (hit) found.push({ meaning: hit.meaning, start: i, length: hit.words.length });
    i += hit?.words.length ?? 1;
  }
  return found;
}
