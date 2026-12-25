import type { Recipe } from '../../types';
import { base, maybe, ROTLA, veg } from './build';

const side = (id: string, title: string, minutes: number, lines: Recipe['lines'], steps: Recipe['steps'], cuisine: 'Any' | 'Indian' | 'World' = 'Any'): Recipe =>
  ({ id, title, cuisine, minutes, aka: [], lines, steps });

/** Small dishes that balance a plate, or fill it on a one-meal day. "Indian" and "World" ones go only with that kind of main. */
export const SIDES: Recipe[] = [
  side('side-kachumber', 'Crunchy {salad} kachumber', 3, [veg('salad', 'cucumber|tomato|radish|carrot|cabbage|lettuce|pepper', 150), maybe(veg('onion', 'onion', 30))], ['Chop the {salad} small. Toss with lemon, roasted cumin, coriander and salt just before eating.', ['onion', 'Add the finely chopped {onion}.']], 'Indian'),
  side('side-salad', 'Crisp {salad} salad', 3, [veg('salad', 'lettuce|cucumber|tomato|cabbage|carrot|pepper|radish', 130), maybe(veg('tomato', 'tomato', 60))], ['Slice the {salad}. Toss with lemon or vinegar, black pepper, herbs and salt just before eating.', ['tomato', 'Add the chopped {tomato}.']], 'World'),
  side('side-greens', 'Steamed {greens} with garlic', 5, [veg('greens', 'broccoli|green-beans|spinach|cauliflower|zucchini|asparagus|kale|bottle-gourd', 180)], ['Steam the {greens} with sliced garlic until just tender. Finish with lemon and black pepper.']),
  side('side-grain', 'Small bowl of {grain}', 5, [base('grain', 'rice|quinoa|bulgur|couscous|moraiyo', 38)], ['Cook the {grain} in salted water with a bay leaf while you make the rest. Fluff with a fork.']),
  side('side-seared', 'Seared {protein} with black pepper', 6, [base('protein', 'paneer|tofu|tempeh', 60)], ['Sear the {protein} in a hot non-stick pan, 2 minutes a side, until golden. Finish with lemon, black pepper and salt.']),
  side('side-dahi', 'Cool {yogurt} with cucumber', 3, [base('yogurt', 'greek-yogurt|yogurt', 200), veg('cucumber', 'cucumber|carrot|radish', 80)], ['Grate the {cucumber} into the {yogurt}. Season with roasted cumin and mint.']),
  side('side-beans', '{beans} salad', 5, [base('beans', 'chickpeas|kidney-beans|black-beans|white-beans|mung|chora|moth|lentils', 100), veg('salad', 'tomato|cucumber|pepper', 80), maybe(veg('onion', 'onion', 30))], ['Toss the {beans} with the chopped {salad}, lemon, cumin and coriander.', ['onion', 'Add the finely chopped {onion}.']]),
  side('side-dal', 'Bowl of {dal}', 15, [base('dal', 'moong-dal|masoor-dal|tur-dal', 45)], ['Simmer the {dal} with turmeric, garlic and water until soft. Stir in dry-roasted cumin and lemon.'], 'Indian'),
  side('side-edamame', 'Steamed {beans} with lemon', 5, [base('beans', 'edamame|peas', 130)], ['Steam the {beans} for 4 minutes. Toss with lemon, chilli and flaky salt.'], 'World'),
  side('side-potato', 'Fluffy masala {potato}', 8, [base('potato', 'potato|sweet-potato', 190)], ['Prick the {potato} and microwave for 6 to 8 minutes until soft. Split and season with lemon, chilli and black pepper.']),
  side('side-corn', 'Chilli-lime {corn}', 6, [base('corn', 'corn', 160)], ['Char the {corn} in a dry hot pan. Toss with lime, chilli and salt.']),
  side('side-nuts', 'Handful of dry-roasted {nuts}', 3, [base('nuts', 'peanuts|almonds', 22)], ['Dry-roast the {nuts} on a low heat until fragrant, and sprinkle with salt and chilli.']),
  side('side-rotla', 'An extra {flour} rotla', 8, [base('flour', 'bajri|jowar|wheat-flour', 42)], [ROTLA], 'Indian'),
];
