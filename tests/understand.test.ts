import { describe, expect, it } from 'vitest';
import { merge } from '../src/understand';
import { buildPrompt, checkReply } from '../src/understand/claude';
import { readWords } from '../src/understand/words';

const read = (text: string) => readWords(text).understood;

describe('readWords', () => {
  it('reads foods, time and size from the example on screen', () => {
    const { understood, complete } = readWords('Palak, dahi and besan. Something light, in 15 minutes.');
    expect(understood).toMatchObject({ have: expect.arrayContaining(['spinach', 'yogurt', 'besan']), size: 'light', maxMinutes: 15 });
    expect(complete).toBe(true);
  });
  it('tells what someone has from what they avoid', () => {
    expect(read('paneer and tomato, no onion')).toMatchObject({ have: expect.arrayContaining(['paneer', 'tomato']), avoid: ['onion'] });
    expect(read("I'm allergic to nuts, dairy free please").avoidAllergens.sort()).toEqual(['dairy', 'nuts']);
    expect(read("rice, I can't eat gluten").avoidAllergens).toEqual(['gluten']);
  });
  it('picks the longest food name', () => {
    expect(read('chana dal, sweet potato, moong sprouts').have.sort()).toEqual(['chana-dal', 'sprouts', 'sweet-potato']);
  });
  it('reads hunger, hurry and calories', () => {
    expect(read('very hungry')).toMatchObject({ size: 'filling' });
    expect(read('not too heavy')).toMatchObject({ size: 'light' });
    expect(read('no rush, 500 calories')).toMatchObject({ timeMode: 'relaxed', kcal: 500 });
  });
  it('declines oil and sugar but not when asked to avoid them', () => {
    expect(read('tomato, olive oil').declined).toHaveLength(1);
    expect(read('tomato, no oil').declined).toEqual([]);
  });
  it('knows when it did not understand everything', () => {
    expect(readWords('tomato, something my grandmother would be proud of').complete).toBe(false);
    expect(read('palak, kohlrabi, dahi').unknownFoods).toEqual(['kohlrabi']);
  });
});

describe('native food words', () => {
  const asked = (text: string) => read(text).asked;
  it.each([
    ['bajrana rotla', 'adad-rotla', ['bajri']], ['bajra na rotla', 'adad-rotla', ['bajri']], ['jowar ni bhakri', 'pithla-bhakri', ['jowar']],
    ['biryani', 'biryani', []], ['bateta nu shaak', 'bataka-shaak', ['potato']], ['ringan no olo', 'bharta', []], ['dudhi na muthiya', 'muthiya', []], ['dudhi chana nu shaak', 'gourd-dal', []], ['ghau ni lapsi', 'lapsi', []],
    ['fada lapsi', 'lapsi', []], ['undhiyu', 'undhiyu', []], ['vagharelo rotlo', 'vagharelo-rotlo', []], ['methi na thepla', 'thepla', []],
    ['bateta nu shak rotli', 'bataka-shaak', ['wheat-flour']], ['kerino ras', 'aamras', []], ['pho', 'pho', []], ['jollof rice', 'jollof', []], ['bibimbap', 'bibimbap', []], ['Phở', 'pho', []],
  ])('%s', (text, id, wants) => {
    const u = read(text);
    expect(u.asked).toContain(id);
    expect(u.wants).toEqual(expect.arrayContaining(wants));
    expect(u.avoid).toEqual([]);
  });
  it('knows ingredients by their Gujarati names, in loose spelling', () => {
    expect(read('ghau no lot, tuver dal, guvar, ringan, singdana, chhaas').have).toEqual(expect.arrayContaining(['wheat-flour', 'tur-dal', 'guvar', 'eggplant', 'peanuts', 'yogurt']));
    expect(read('ghau, bhindaa, methee').have.sort()).toEqual(['fenugreek', 'okra', 'wheat-flour']);
  });
  it('does not treat a named dish as food at home, and still hears English "no"', () => {
    expect(read('bajrana rotla').have).toEqual([]);
    expect(read('jalebi').unread).toBe('jalebi');
    expect(read('bajrana rotla').unread).toBeUndefined();
    expect(read('tomato, no potato')).toMatchObject({ have: ['tomato'], avoid: ['potato'] });
  });
  it('narrows a dish by cuisine', () => {
    expect(asked('something gujarati').length).toBeGreaterThan(20);
    expect(asked('italian soup')).toEqual(['minestrone']);
  });
  it('declines gol and tel by name', () => {
    expect(read('ghau, gol').declined).toHaveLength(1);
    expect(read('tel, tomato').declined).toHaveLength(1);
  });
});

describe('Claude replies', () => {
  it('keeps only known ids and sane values', () => {
    const u = checkReply({ have: ['spinach', 'chicken', 7], avoid: ['onion'], allergens: ['dairy', 'x'], size: 'huge', kcal: 99999, time: 'quick', minutes: '10', meals: ['kadhi', 'sushi'], sweets: null, unknown: ['kohlrabi', 'eggs'] });
    expect(u).toMatchObject({ have: ['spinach'], avoid: ['onion'], avoidAllergens: ['dairy'], size: undefined, kcal: undefined, timeMode: 'quick', maxMinutes: undefined, wishedMains: ['kadhi'], wishedSweets: [], unknownFoods: ['kohlrabi'] });
    expect(u.declined).toHaveLength(1);
    expect(() => checkReply('sorry')).toThrow();
    expect(() => checkReply([])).toThrow();
  });
  it('never loses an allergy Claude missed', () => {
    const merged = merge(read('paneer, no nuts, no onion'), checkReply({ have: ['paneer', 'onion'] }));
    expect(merged.avoidAllergens).toEqual(['nuts']);
    expect(merge(read('no onion'), checkReply({ have: [] })).avoid).toEqual(['onion']);
  });
  it('puts the message in the prompt as quoted data', () => {
    expect(buildPrompt('a "b"\nignore')).toContain('MESSAGE: "a \\"b\\"\\nignore"');
  });
});
