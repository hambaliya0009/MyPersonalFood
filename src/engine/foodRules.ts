/**
 * The house rules. No oil, no refined sugar and no eggs or meat are the point of the app,
 * so they are the same for everyone. If vegetarian ever becomes a personal choice,
 * the "Vegetarian" rules here and MAINS in data/recipes.ts are the places to change.
 */
export const HOUSE_RULES = ['Zero oil, ghee and butter', 'Zero refined sugar', 'Vegetarian, no eggs', 'A sweet with every meal'];

interface Rule { words: string; reason: string }

const RULES: Rule[] = [
  { words: 'oils?|ghee|butter|margarine|vanaspati|shortening|mayo|mayonnaise|lard', reason: 'Recipes here use zero oil. Dry-roasting, steaming and water-sautéing do the job.' },
  { words: 'sugars?|jaggery|gur|gud|honey|syrup|molasses|sweetener|ketchup', reason: 'Sweetness here comes only from fruit, dates, raisins and figs. Try adding one of those.' },
  { words: 'eggs?|omelette', reason: 'Recipes here have no eggs. Besan, paneer or tofu work well instead.' },
  { words: 'chicken|mutton|lamb|beef|pork|bacon|ham|turkey|duck|meat|fish|tuna|salmon|prawns?|shrimps?|crab|gelatine?|anchov(?:y|ies)', reason: 'Recipes here are vegetarian. Paneer, tofu, beans and dals bring the protein.' },
];

/** Foods whose name contains a rule word but which are fine. */
const EXCEPTIONS = /\b(sugar snap( peas?)?|sugar[- ]free|butter beans?|oil[- ]free|egg[- ]free)\b/gi;

/** Why a food can't be used here, or null when it is fine. */
export function whyNotAllowed(text: string): string | null {
  const cleaned = text.replace(EXCEPTIONS, ' ');
  const hit = RULES.find((rule) => new RegExp(`\\b(?:${rule.words})\\b`, 'i').test(cleaned));
  return hit ? hit.reason : null;
}
