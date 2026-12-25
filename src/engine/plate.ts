import type { Ingredient } from '../types';

/*
 * The balanced plate: about half vegetables, a quarter protein, a quarter carbs. These are shares
 * of the space on the plate, not of the calories, and cooked weight stands in for space.
 * Water in soups and dals isn't counted, so a thin dal doesn't pass for a full protein part.
 */
export type Part = 'veg' | 'protein' | 'carbs';
export const PARTS: Part[] = ['veg', 'protein', 'carbs'];
export const GOAL: Record<Part, number> = { veg: 0.5, protein: 0.25, carbs: 0.25 };

/** Starchy vegetables sit with the grains. */
const STARCHY = ['potato', 'sweet-potato', 'yam', 'raw-banana', 'corn'];
/** Flours made from pulses bring protein like the pulses do. */
const PULSE_FLOURS = ['besan', 'sattu'];
/** Too small or too thin to fill a part of the plate: drinks, seasonings and dried fruit. */
const NOT_A_PART = ['milk', 'soy-milk', 'whey', 'miso', 'dates', 'raisins', 'figs'];

/** Which part of the plate a food fills, or null for extras such as nuts and dates. */
export function partOf(i: Ingredient): Part | null {
  if (NOT_A_PART.includes(i.id) || i.group === 'Little extras') return null;
  if (STARCHY.includes(i.id)) return 'carbs';
  if (PULSE_FLOURS.includes(i.id)) return 'protein';
  if (i.group === 'Grains and flours') return 'carbs';
  if (i.group === 'Beans and dals' || i.group === 'Dairy and tofu') return 'protein';
  return 'veg';
}

export type Shares = Record<Part, number>;

/** Each part's share of the plate, adding up to 1. */
export function sharesOf(portions: { ingredient: Ingredient; grams: number }[]): Shares {
  const space: Shares = { veg: 0, protein: 0, carbs: 0 };
  for (const { ingredient: i, grams } of portions) {
    const part = partOf(i);
    if (part) space[part] += grams * i.plate;
  }
  const total = space.veg + space.protein + space.carbs || 1;
  return { veg: space.veg / total, protein: space.protein / total, carbs: space.carbs / total };
}

/** 0 for a perfect plate, near 1 for a plate of one thing. */
export const offBalance = (s: Shares) => PARTS.reduce((t, p) => t + Math.abs(s[p] - GOAL[p]), 0) / 2;

/** How far a part may be from its goal before it is worth a word. The research doesn't support being stricter. */
const ROOM = 0.12;

/** One gentle sentence about the balance. */
export function balanceNote(s: Shares): { good: boolean; text: string } {
  const gap = (p: Part) => s[p] - GOAL[p];
  const short = PARTS.filter((p) => gap(p) < -ROOM).sort((a, b) => gap(a) - gap(b))[0];
  const heavy = PARTS.filter((p) => gap(p) > ROOM).sort((a, b) => gap(b) - gap(a))[0];
  if (short === 'veg') return { good: false, text: 'A few more vegetables would balance this plate.' };
  if (short === 'protein') return { good: false, text: 'A little more protein would balance this plate, such as dahi, paneer, tofu or thick dal.' };
  if (short === 'carbs') return { good: false, text: 'There is room for a small grain or potato here, if you like.' };
  if (heavy === 'carbs') return { good: false, text: 'This plate leans on carbs. A bit less would balance it.' };
  return { good: true, text: 'Well balanced: about half vegetables, a quarter protein and a quarter carbs.' };
}
