import type { RecipeLine } from '../../types';

/** Short helpers that keep the recipe files readable. Ingredient options are separated by "|", best first. */
export const base = (slot: string, use: string, grams: number): RecipeLine => ({ slot, use: use.split('|'), grams, role: 'base' });
export const veg = (slot: string, use: string, grams: number): RecipeLine => ({ slot, use: use.split('|'), grams, role: 'veg' });
export const maybe = (line: RecipeLine): RecipeLine => ({ ...line, optional: true });

export const FLOURS = 'bajri|jowar|corn-flour|wheat-flour';
export const BEANS = 'chickpeas|kidney-beans|black-beans|moth|mung|chora|lentils';
export const ROTLA = 'Mix the {flour} with warm water and a pinch of salt, knead, and pat into a thin rotla. Cook on a hot dry tawa until spotted on both sides.';
export const DAHI = 'yogurt|greek-yogurt';
