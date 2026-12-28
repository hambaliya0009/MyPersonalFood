import { shortName, type Dish, type Portion } from '../engine/suggest';

/** Packaged foods that often hide oil, sugar or gelatin. */
const CHECK_LABEL = ['greek-yogurt', 'cottage-cheese', 'tofu', 'pasta', 'cocoa', 'rice-noodles', 'whey', 'soy-milk'];

export const list = (items: string[]) => new Intl.ListFormat('en', { type: 'conjunction' }).format(items);
/** "Chana dal, dry" is just "Chana dal" on a shopping list. */
export const shopping = (names: string[]) => list(names.map((name) => name.split(',')[0]!));
export const about = (n: number, step: number) => (Math.round(n / step) * step).toLocaleString('en');

export function labelNote(portions: Portion[]): string | null {
  const names = [...new Set(portions.filter((p) => CHECK_LABEL.includes(p.ingredient.id)).map((p) => shortName(p.ingredient)))];
  return names.length ? `Check the packet for added oil, sugar or gelatin: ${list(names)}.` : null;
}

function household({ ingredient: { unit }, grams }: Portion): string {
  if (!unit) return '';
  const [name, weight] = unit[0] === 'tbsp' && grams / unit[1] >= 12 ? ['cup', unit[1] * 16] : unit;
  const amount = Math.round((grams / weight) * 2) / 2;
  if (amount < 0.5) return '';
  const text = amount === 0.5 ? '½' : `${Math.floor(amount)}${amount % 1 ? '½' : ''}`;
  const plural = amount > 1 && !['medium', 'tbsp', 'tsp'].includes(name);
  return `about ${text} ${plural ? (name === 'berry' ? 'berries' : `${name}s`) : name}`;
}

/** Weight after cooking, for foods weighed dry, which also helps when using up cooked leftovers. */
const cooked = ({ ingredient: i, grams }: Portion) => (i.name.endsWith(', dry') ? `about ${about(grams * i.plate, 10)} g cooked` : '');

export const Ingredients = ({ dish }: { dish: Dish }) => (
  <ul className="portions">
    {dish.portions.map((p) => (
      <li key={p.ingredient.id}><span>{p.ingredient.name}<small>{household(p) || cooked(p)}</small></span><strong>{p.grams} g</strong></li>
    ))}
  </ul>
);

export const Steps = ({ dish }: { dish: Dish }) => <ol>{dish.steps.map((s) => <li key={s}>{s}</li>)}</ol>;
