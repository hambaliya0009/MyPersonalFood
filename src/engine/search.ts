import { INGREDIENTS } from '../data/ingredients';
import type { Ingredient } from '../types';

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const names = (i: Ingredient) => [i.name, ...i.aliases].map(normalise);

/** Ingredients matching what the person typed, in English, Hindi or Gujarati, best first. */
export function searchIngredients(text: string, limit = 6): Ingredient[] {
  const query = normalise(text);
  if (!query) return [];
  const rank = (i: Ingredient) => {
    const all = names(i);
    if (all.includes(query)) return 0;
    if (all.some((n) => n.startsWith(query))) return 1;
    if (all.some((n) => n.includes(` ${query}`))) return 2;
    return 9;
  };
  return INGREDIENTS.map((i) => ({ i, r: rank(i) }))
    .filter(({ r }) => r < 9)
    .sort((a, b) => a.r - b.r)
    .slice(0, limit)
    .map(({ i }) => i);
}

export function exactIngredient(text: string): Ingredient | undefined {
  const query = normalise(text);
  return INGREDIENTS.find((i) => names(i).includes(query));
}
