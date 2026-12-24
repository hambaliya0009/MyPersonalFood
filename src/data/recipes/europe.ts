import type { Recipe } from '../../types';
import { DAHI, base, maybe, veg } from './build';

export const EUROPE: Recipe[] = [
  {
    id: 'greek-bowl', title: 'Greek chickpea bowl with tzatziki', cuisine: 'Greek', minutes: 10,
    aka: 'greek salad|horiatiki|tzatziki|salad'.split('|'),
    lines: [base('chickpeas', 'chickpeas', 120), veg('cucumber', 'cucumber', 200), veg('tomato', 'tomato', 150), base('yogurt', 'greek-yogurt|yogurt', 100), maybe(veg('onion', 'onion', 30)), maybe(veg('pepper', 'pepper', 80)), maybe(veg('lettuce', 'lettuce', 60))],
    steps: ['Grate a third of the {cucumber}, squeeze it dry, and stir into the {yogurt} with garlic, lemon, mint and salt.', 'Chop the rest of the cucumber and the {tomato}. Toss with the {chickpeas}, lemon and oregano.', ['onion', 'Add thin slices of {onion}.'], ['pepper', 'Add the chopped {pepper}.'], ['lettuce', 'Serve on the {lettuce}.'], 'Spoon the tzatziki on top.'],
  },
  {
    id: 'stuffed-peppers', title: 'Gemista: peppers stuffed with {grain} and {beans}', cuisine: 'Greek', minutes: 35,
    about: 'Baked peppers with a herby filling',
    aka: 'gemista|yemista|stuffed peppers|dolma|bharela marcha'.split('|'),
    lines: [veg('pepper', 'pepper', 240), base('grain', 'quinoa|bulgur|rice', 35), base('beans', 'black-beans|chickpeas|kidney-beans|lentils', 80), veg('tomato', 'tomato', 120), maybe(veg('spinach', 'spinach', 60)), maybe(base('cheese', 'cottage-cheese|paneer', 40))],
    steps: ['Boil the {grain}. Halve the {pepper} and air-fry at 180°C for 6 minutes.', 'Cook the {tomato} with garlic, cumin and oregano. Stir in the {beans} and grain.', ['spinach', 'Fold in the {spinach} until wilted.'], ['cheese', 'Crumble in the {cheese}.'], 'Fill the peppers and air-fry 10 minutes more, until soft and browned.'],
  },
  {
    id: 'pasta', title: 'Whole wheat pasta with burst tomatoes and {veg}', cuisine: 'Italian', minutes: 20,
    aka: 'pasta|pomodoro|spaghetti pomodoro|pasta pomodoro|red sauce pasta'.split('|'),
    lines: [base('pasta', 'pasta', 55), veg('tomato', 'tomato', 250), veg('veg', 'zucchini|spinach|eggplant|broccoli|mushroom', 200), maybe(veg('pepper', 'pepper', 80)), maybe(base('cheese', 'cottage-cheese|paneer', 50))],
    steps: ['Boil the {pasta} in salted water. Save a cup of the water.', 'Cook the {tomato} with garlic and chilli flakes in a dry pan until it bursts into a sauce.', 'Add the {veg} and a ladle of pasta water, and cook until tender.', ['pepper', 'Add the sliced {pepper} with the vegetables.'], 'Toss in the pasta with basil or oregano until glossy.', ['cheese', 'Crumble the {cheese} on top.']],
  },
  {
    id: 'pizza', title: 'Thin pizza with {cheese} and {veg}', cuisine: 'Italian', minutes: 30,
    about: 'Crisp no-yeast whole wheat base, garlicky tomato sauce',
    aka: 'pizza|margherita|flatbread pizza|pizzetta'.split('|'),
    lines: [base('flour', 'wheat-flour', 55), base('yogurt', DAHI, 40), veg('tomato', 'tomato', 150), base('cheese', 'paneer|cottage-cheese|tofu', 40), veg('veg', 'pepper|mushroom|zucchini|spinach|eggplant', 130), maybe(veg('onion', 'onion', 40)), maybe(veg('salad', 'lettuce|cucumber', 100))],
    steps: ['Knead the {flour}, {yogurt}, salt and a pinch of baking soda into a soft dough. Roll very thin.', 'Cook one side on a hot dry pan for 2 minutes, then flip onto a tray.', 'Simmer the {tomato} with garlic and oregano until thick. Spread over the cooked side.', 'Top with the sliced {veg} and crumbled {cheese}.', ['onion', 'Add rings of {onion}.'], 'Bake or air-fry at 200°C for 8 to 10 minutes until the edges crisp.', ['salad', 'Serve with the {salad} and vinegar.']],
  },
  {
    id: 'minestrone', title: 'Minestrone with {beans}', cuisine: 'Italian', minutes: 30, waterGrams: 300,
    about: 'Chunky vegetable, bean and pasta soup',
    aka: 'minestrone|italian soup|vegetable soup|soup|pasta e fagioli'.split('|'),
    lines: [base('beans', 'white-beans|kidney-beans|chickpeas', 100), base('pasta', 'pasta|rice', 25), veg('tomato', 'tomato', 180), veg('carrot', 'carrot|celery', 70), veg('greens', 'zucchini|cabbage|spinach|green-beans', 130), maybe(veg('onion', 'onion', 60))],
    steps: [['onion', 'Soften the {onion} in a dry pot with splashes of water.'], 'Add garlic, the diced {carrot}, {tomato}, oregano, a bay leaf and water. Simmer 12 minutes.', 'Add the {beans}, {pasta} and {greens}. Cook until the pasta is just done.', 'Mash a few beans to thicken, and finish with basil and black pepper.'],
  },
  {
    id: 'risotto', title: 'Risotto with {veg}', cuisine: 'Italian', minutes: 35, waterGrams: 100,
    about: 'Slow-stirred until creamy',
    aka: 'risotto|mushroom risotto|creamy rice'.split('|'),
    lines: [base('rice', 'rice', 50), veg('veg', 'mushroom|spinach|peas|zucchini|asparagus|pumpkin', 220), veg('onion', 'onion|leek', 60), base('cheese', 'cottage-cheese|greek-yogurt|yogurt', 70)],
    steps: ['Brown the {veg} in a hot dry pan with garlic. Set aside.', 'Soften the finely chopped {onion} with splashes of water. Add the {rice} and stir 1 minute.', 'Add hot water or stock a ladle at a time, stirring, for 18 to 20 minutes.', 'Off the heat, beat in the blended {cheese}, lemon and black pepper, then fold in the vegetables.'],
  },
  {
    id: 'ratatouille', title: 'Ratatouille with {beans}', cuisine: 'French', minutes: 35,
    about: 'Provençal vegetables stewed until silky',
    aka: 'ratatouille|provencal vegetables|french stew|french'.split('|'),
    lines: [veg('eggplant', 'eggplant', 150), veg('zucchini', 'zucchini|bottle-gourd', 150), veg('pepper', 'pepper', 100), veg('tomato', 'tomato', 200), base('beans', 'white-beans|chickpeas|lentils', 150), maybe(veg('onion', 'onion', 60))],
    steps: ['Brown the cubed {eggplant} and {zucchini} in batches in a hot dry non-stick pan.', ['onion', 'Soften the {onion} with splashes of water.'], 'Add the {pepper}, garlic, {tomato}, thyme and a bay leaf. Simmer 10 minutes.', 'Return the vegetables with the {beans} and cook gently 10 minutes. Finish with basil and vinegar.'],
  },
  {
    id: 'paella', title: 'Vegetable paella with {beans}', cuisine: 'Spanish', minutes: 35,
    about: 'Saffron and smoked paprika rice with a toasted base',
    aka: 'paella|spanish rice|spanish'.split('|'),
    lines: [base('rice', 'rice', 50), base('beans', 'white-beans|chickpeas|peas', 60), veg('pepper', 'pepper', 120), veg('greens', 'green-beans|broccoli|zucchini|cauliflower', 130), veg('tomato', 'tomato', 150)],
    steps: ['Char the sliced {pepper} and {greens} in a wide dry pan.', 'Add garlic, the grated {tomato}, smoked paprika and saffron. Cook to a dark paste.', 'Stir in the {rice} and {beans}, add hot water, and spread flat. Don’t stir again.', 'Simmer 18 minutes, turn up the heat for the last minute to toast the base, and rest under a cloth. Serve with lemon.'],
  },
  {
    id: 'gazpacho', title: 'Gazpacho with a crunchy {beans} topping', cuisine: 'Spanish', minutes: 15, waterGrams: 80,
    about: 'Ice-cold blended salad soup',
    aka: 'gazpacho|cold soup|salmorejo|soup'.split('|'),
    lines: [veg('tomato', 'tomato', 350), veg('cucumber', 'cucumber', 150), veg('pepper', 'pepper', 80), base('beans', 'chickpeas|white-beans', 140), maybe(base('yogurt', 'greek-yogurt|yogurt', 60))],
    steps: ['Dry-roast or air-fry the {beans} with paprika until crisp.', 'Blend the {tomato}, {cucumber}, {pepper}, garlic, vinegar and salt with ice until smooth.', ['yogurt', 'Swirl in the {yogurt}.'], 'Top with the beans and a little chopped vegetable.'],
  },
  {
    id: 'fasolada', title: 'Fasolada with {greens}', cuisine: 'Greek', minutes: 25, waterGrams: 220,
    about: 'Greece’s national white bean soup',
    aka: 'fasolada|bean soup|greek soup|soup'.split('|'),
    lines: [base('beans', 'white-beans|chickpeas', 170), veg('carrot', 'carrot', 80), veg('tomato', 'tomato', 150), veg('greens', 'celery|spinach|cabbage', 100), maybe(veg('onion', 'onion', 60))],
    steps: [['onion', 'Soften the {onion} in a dry pot with splashes of water.'], 'Add the sliced {carrot}, {greens}, {tomato}, oregano and water. Simmer 12 minutes.', 'Add the {beans}, crush a third against the pot, and simmer 6 minutes until creamy.', 'Finish with lemon and lots of parsley.'],
  },
  {
    id: 'cottage-pie', title: 'Lentil cottage pie', cuisine: 'British', minutes: 40, waterGrams: 40,
    about: 'Savoury lentils under a golden mash',
    aka: 'cottage pie|shepherds pie|shepherd s pie|lentil pie|british'.split('|'),
    lines: [base('potato', 'potato|sweet-potato', 170), base('lentils', 'lentils', 100), veg('carrot', 'carrot', 80), veg('tomato', 'tomato', 120), veg('greens', 'cabbage|peas|green-beans|broccoli', 120), maybe(veg('onion', 'onion', 60)), maybe(base('milk', 'milk', 30))],
    steps: ['Boil the {potato} and mash with black pepper.', ['milk', 'Beat the {milk} into the mash.'], ['onion', 'Soften the {onion} with splashes of water.'], 'Simmer the diced {carrot}, {tomato}, thyme and garlic for 10 minutes. Add the {lentils} and reduce until thick.', 'Top with the mash, rough up with a fork, and air-fry or grill at 200°C for 12 minutes.', 'Steam the {greens} to serve.'],
  },
  {
    id: 'borscht', title: 'Borscht with {beans}', cuisine: 'Ukrainian', minutes: 35, waterGrams: 280,
    about: 'Ruby beet and cabbage soup with a cool spoon of yogurt',
    aka: 'borscht|borsch|beet soup|beetroot soup|russian soup|soup'.split('|'),
    lines: [veg('beet', 'beet', 150), veg('cabbage', 'cabbage', 120), base('potato', 'potato', 80), base('beans', 'white-beans|kidney-beans', 70), veg('carrot', 'carrot|tomato', 60), base('yogurt', 'greek-yogurt|yogurt', 50)],
    steps: ['Grate the {beet} and {carrot}. Cook in a dry pot with garlic, vinegar and splashes of water for 6 minutes.', 'Add water, a bay leaf and the diced {potato}. Simmer 10 minutes.', 'Add the shredded {cabbage} and {beans}. Simmer 10 minutes more.', 'Finish with black pepper and dill, and top with the {yogurt}.'],
  },
];
