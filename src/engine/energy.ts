import type { Activity, MealSize, Profile } from '../types';

const ACTIVITY: Record<Activity, number> = { low: 1.2, light: 1.375, moderate: 1.55, high: 1.725 };
/** Mifflin-St Jeor constant; "unspecified" is halfway between the two. */
const SEX_CONSTANT = { male: 5, female: -161, unspecified: -78 };
/** Lowest daily target the app will ever suggest. */
const FLOOR = { male: 1500, female: 1200, unspecified: 1400 };
const KCAL_PER_KG = 7700;
const MAX_DEFICIT = 600;
const DEFAULT_DEFICIT = 500;
const GAIN_SURPLUS = 250;
const DAY = 86_400_000;

export interface EnergyPlan {
  burn: number;
  dailyTarget: number;
  mealTarget: number;
  /** Things the person should know about the number. */
  notes: string[];
}

export type EnergyResult =
  | { status: 'missing' }
  | { status: 'unsupported'; message: string }
  | { status: 'ok'; plan: EnergyPlan };

export const MEAL_MIN = 250;
export const MEAL_MAX = 800;

const DEFAULT_MEAL = 450;
/** A day's calories for someone who hasn't answered the questions. */
const DEFAULT_DAY = 1500;
const LOWEST_DAY = 1200;
/** Size of a shake for someone who eats regular meals, and the smallest morning shake. */
export const PLAIN_SHAKE = 300;
const SHAKE_SHARE = 0.25;
const SHAKE_MAX = 500;
/** More than this is hard to eat in one sitting. */
export const ONE_MEAL_MAX = 1400;
const SIZE_FACTOR: Record<MealSize, number> = { light: 0.7, normal: 1, filling: 1.3 };

const between = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const roundTo = (n: number, step: number) => Math.round(n / step) * step;
const inRange = (n: number | null, lo: number, hi: number): n is number => n !== null && n >= lo && n <= hi;

export function planEnergy(p: Profile, today = new Date()): EnergyResult {
  if (inRange(p.age, 1, 17)) {
    return { status: 'unsupported', message: 'Calorie targets here are for adults. If you are under 18, ask a doctor or dietitian what you need. The recipes still work for you.' };
  }
  if (!inRange(p.age, 18, 110) || !inRange(p.heightCm, 120, 230) || !inRange(p.weightKg, 30, 300)) return { status: 'missing' };

  const burn = (10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + SEX_CONSTANT[p.sex]) * ACTIVITY[p.activity];
  const notes: string[] = [];
  let target = burn;

  if (p.goal === 'gain') target = burn + GAIN_SURPLUS;

  if (p.goal === 'lose') {
    const lowestHealthy = 18.5 * (p.heightCm / 100) ** 2;
    if (p.weightKg <= lowestHealthy) {
      notes.push('You are already at or below the healthy weight range for your height, so this keeps your weight steady.');
    } else if (p.goalWeightKg !== null && p.goalWeightKg < lowestHealthy) {
      notes.push(`That goal is below the healthy range for your height (from about ${Math.ceil(lowestHealthy)} kg), so this keeps your weight steady until you change it.`);
    } else if (p.goalWeightKg !== null && p.goalWeightKg >= p.weightKg) {
      notes.push('Your goal is not below your weight now, so this keeps your weight steady.');
    } else {
      target = burn - deficit(p, burn, today, notes);
    }
  }

  const floor = FLOOR[p.sex];
  if (p.goal === 'lose' && target < floor) {
    target = floor;
    notes.push(`This is the lowest daily target the app suggests (${floor} kcal). To go faster, talk to a doctor or dietitian.`);
  }

  const dailyTarget = roundTo(target, 50);
  return {
    status: 'ok',
    plan: { burn: roundTo(burn, 50), dailyTarget, mealTarget: between(roundTo(dailyTarget / p.mealsPerDay, 25), MEAL_MIN, MEAL_MAX), notes },
  };
}

/** Calories for a light, normal and filling meal: the person's own if known, else a sensible default. */
export function mealSizes(energy: EnergyResult): Record<MealSize, number> {
  const normal = energy.status === 'ok' ? energy.plan.mealTarget : DEFAULT_MEAL;
  const sized = (size: MealSize) => between(roundTo(normal * SIZE_FACTOR[size], 25), MEAL_MIN, MEAL_MAX);
  return { light: sized('light'), normal, filling: sized('filling') };
}

export interface DayPlan {
  day: number;
  shake: number;
  meal: number;
  /** Calories of the day's target that don't fit in the shake and one comfortable meal. */
  short: number;
}

/** Share a day between a morning shake and one main meal, so together they reach the day's target. */
export function planShakeDay(energy: EnergyResult): DayPlan {
  const day = energy.status === 'ok' ? energy.plan.dailyTarget : DEFAULT_DAY;
  const shake = between(roundTo(day * SHAKE_SHARE, 25), PLAIN_SHAKE, SHAKE_MAX);
  const meal = Math.min(day - shake, ONE_MEAL_MAX);
  return { day, shake, meal, short: day - shake - meal };
}

/** The one meal, a little lighter or bigger if asked, but never leaving the day too low. */
export function oneMealSize({ shake, meal }: DayPlan, size: MealSize = 'normal'): number {
  const wanted = meal * { light: 0.9, normal: 1, filling: 1.1 }[size];
  return between(roundTo(wanted, 25), LOWEST_DAY - shake, ONE_MEAL_MAX);
}

function deficit(p: Profile, burn: number, today: Date, notes: string[]): number {
  const cap = Math.min(MAX_DEFICIT, burn * 0.25);
  const days = p.goalDate ? (Date.parse(p.goalDate) - today.getTime()) / DAY : 0;
  if (p.goalWeightKg === null || !(days > 0)) return Math.min(DEFAULT_DEFICIT, cap);

  const kcalToLose = (p.weightKg! - p.goalWeightKg) * KCAL_PER_KG;
  const needed = kcalToLose / days;
  if (needed <= cap) return needed;

  const steady = new Date(today.getTime() + (kcalToLose / cap) * DAY);
  notes.push(`Your date needs a bigger daily cut than the ${roundTo(cap, 10)} kcal this app allows. At a steady pace you would get there around ${steady.toLocaleDateString('en', { month: 'long', year: 'numeric' })}.`);
  return cap;
}
