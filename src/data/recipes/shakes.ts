import type { Recipe } from '../../types';
import { base, maybe } from './build';

const POWDER = maybe(base('powder', 'whey', 20));
const ADD_POWDER: Recipe['steps'][number] = ['powder', 'Add the {powder} last and pulse, so it doesn’t foam.'];
const shake = (id: string, title: string, about: string, lines: Recipe['lines'], steps: Recipe['steps']): Recipe =>
  ({ id, title, about, cuisine: 'Any', minutes: 5, aka: [], lines: [...lines, POWDER], steps: [...steps, ADD_POWDER] });

/** Protein shakes, sweetened only with fruit. Protein powder is a bonus, never needed. */
export const SHAKES: Recipe[] = [
  shake('shake-banana-oat', 'Banana, oat and {nuts} shake', 'Thick and filling, like a drinkable breakfast',
    [base('milk', 'milk|soy-milk', 250), base('yogurt', 'greek-yogurt|tofu', 120), base('banana', 'banana', 100), base('oats', 'oats', 15), base('nuts', 'peanuts|almonds', 8)],
    ['Dry-roast the {nuts} and {oats} for 2 minutes for a deeper taste, if you have time.', 'Blend with the {milk}, {yogurt}, {banana} and a pinch of cinnamon until smooth.']),
  shake('shake-chocolate', 'Chocolate-banana protein shake', 'Tastes like a dessert, sweetened by banana alone',
    [base('milk', 'milk|soy-milk', 250), base('protein', 'greek-yogurt|tofu', 150), base('banana', 'banana', 120), base('cocoa', 'cocoa', 8)],
    ['Blend the {milk}, {protein}, {banana} and {cocoa} with a pinch of salt and a few ice cubes until creamy.']),
  shake('shake-kesar-badam', 'Kesar badam shake with {dates}', 'The classic saffron and almond milk, made filling',
    [base('milk', 'milk|soy-milk', 250), base('protein', 'greek-yogurt|tofu', 150), base('dates', 'dates|figs', 24), base('almonds', 'almonds', 12)],
    ['Soak the {dates}, {almonds} and a pinch of saffron in a little hot water for 3 minutes.', 'Blend with cardamom, the {milk} and {protein} until silky.']),
  shake('shake-mango', 'Mango lassi protein shake', 'Thick, cold and cardamom-scented',
    [base('yogurt', 'greek-yogurt|tofu', 200), base('mango', 'mango', 170), base('milk', 'milk|soy-milk', 150)],
    ['Blend the {yogurt}, {mango} and {milk} with cardamom and ice until smooth.']),
  shake('shake-chikku', 'Thick chikku and {nuts} shake', 'Caramel-like chikku, blended with extra protein',
    [base('milk', 'milk|soy-milk', 250), base('chikku', 'chikku', 110), base('protein', 'greek-yogurt|tofu', 150), base('nuts', 'almonds|peanuts', 8)],
    ['Peel the {chikku} and remove the seeds.', 'Blend with the {milk}, {protein}, {nuts} and ice until thick.']),
  shake('shake-berry', '{fruit} and {yogurt} shake', 'Light, tangy and high in protein',
    [base('yogurt', 'greek-yogurt|tofu', 200), base('fruit', 'berries|blueberries|pineapple|papaya|orange|pomegranate', 130), base('banana', 'banana|dates', 100), base('milk', 'milk|soy-milk', 100)],
    ['Blend the {yogurt}, {fruit}, {banana} and {milk} until smooth. Frozen fruit makes it thicker.']),
  shake('shake-apple-pie', 'Apple pie shake', 'Apple, oats and warm cinnamon',
    [base('milk', 'milk|soy-milk', 250), base('apple', 'apple|pear', 150), base('yogurt', 'greek-yogurt|tofu', 150), base('oats', 'oats', 15), base('dates', 'dates|raisins|figs', 8)],
    ['Soak the {oats} and {dates} in a splash of hot water for 3 minutes.', 'Blend with the chopped {apple}, {milk}, {yogurt}, cinnamon and nutmeg.']),
  { ...shake('shake-sattu', 'Sweet sattu shake with {banana}', 'India’s own protein drink, made from roasted chana. No dairy',
    [base('sattu', 'sattu', 55), base('banana', 'banana|dates|mango', 100), base('cocoa', 'cocoa|sesame', 5)],
    ['Whisk the {sattu} with a little cold water until there are no lumps.', 'Blend with the {banana}, {cocoa}, cardamom and a tall glass of cold water.']), waterGrams: 250 },
];
