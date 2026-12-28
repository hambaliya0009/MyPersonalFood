import type { Recipe } from '../../types';
import { AMERICAS } from './americas';
import { ASIA } from './asia';
import { EUROPE } from './europe';
import { INDIA } from './india';
import { MIDDLE_EAST_AFRICA } from './middleEastAfrica';

export { NEAR } from './near';
export { SHAKES } from './shakes';
export { SIDES } from './sides';
export { SWEETS } from './sweets';

/*
 * House rules, enforced by tests/data.test.ts: no oil, no refined sugar (or jaggery or honey),
 * vegetarian, no eggs. Traditional dishes are adapted to fit, and keep their own names.
 * Amounts are for one person before scaling to the calorie target.
 */
export const MAINS: Recipe[] = [...INDIA, ...ASIA, ...MIDDLE_EAST_AFRICA, ...EUROPE, ...AMERICAS];

const cuisines = (recipes: Recipe[]) => [...new Set(recipes.map((r) => r.cuisine))];

/** Cuisines by part of the world, in the order people browse them. */
export const REGIONS: [region: string, cuisines: string[]][] = [
  ['India and Nepal', cuisines(INDIA)],
  ['East and Southeast Asia', cuisines(ASIA)],
  ['Middle East and Africa', cuisines(MIDDLE_EAST_AFRICA)],
  ['Europe', cuisines(EUROPE)],
  ['Americas', cuisines(AMERICAS)],
];
export const CUISINES = REGIONS.flatMap(([, list]) => list);
export const INDIAN_CUISINES = cuisines(INDIA).filter((c) => c !== 'Nepali');
