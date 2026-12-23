import { describe, expect, it } from 'vitest';
import { INGREDIENTS, isIngredient } from '../src/data/ingredients';
import { MAINS, SWEETS } from '../src/data/recipes';
import { whyNotAllowed } from '../src/engine/foodRules';

const recipes = [...MAINS, ...SWEETS];
const stepText = (s: (typeof recipes)[number]['steps'][number]) => (typeof s === 'string' ? s : s[1]);

describe('ingredients', () => {
  it('have unique ids and obey the house rules', () => {
    expect(new Set(INGREDIENTS.map((i) => i.id)).size).toBe(INGREDIENTS.length);
    for (const i of INGREDIENTS) expect(whyNotAllowed(i.name), i.name).toBeNull();
  });
  it('never share a name or alias', () => {
    const all = INGREDIENTS.flatMap((i) => [...new Set([i.name.toLowerCase(), ...i.aliases])]);
    expect(all.filter((n, k) => all.indexOf(n) !== k)).toEqual([]);
  });
});

describe('recipes', () => {
  it('have unique ids', () => {
    expect(new Set(recipes.map((r) => r.id)).size).toBe(recipes.length);
  });
  it.each(recipes.map((r) => [r.id, r] as const))('%s is well formed and obeys the house rules', (_, r) => {
    for (const line of r.lines) for (const id of line.use) expect(isIngredient(id), id).toBe(true);
    for (const text of [r.title, ...r.steps.map(stepText)]) {
      expect(whyNotAllowed(text), text).toBeNull();
    }
    const required = new Set(r.lines.filter((l) => !l.optional).map((l) => l.slot));
    const slots = new Set(r.lines.map((l) => l.slot));
    const used = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!);
    for (const slot of used(r.title)) expect(required.has(slot), `title {${slot}}`).toBe(true);
    for (const s of r.steps) {
      if (typeof s !== 'string') expect(slots.has(s[0]), s[0]).toBe(true);
      for (const slot of used(stepText(s))) {
        expect(required.has(slot) || (typeof s !== 'string' && s[0] === slot), `step {${slot}}`).toBe(true);
      }
    }
    // Every optional ingredient that lands on the plate is explained in a step.
    for (const l of r.lines) expect(r.steps.some((s) => used(stepText(s)).includes(l.slot) || r.title.toLowerCase().includes(l.use[0]!)), `${l.slot} in steps`).toBe(true);
  });
});
