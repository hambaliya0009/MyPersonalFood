import type { Recipe, RecipeLine } from '../types';

const base = (slot: string, use: string, grams: number): RecipeLine => ({ slot, use: use.split('|'), grams, role: 'base' });
const veg = (slot: string, use: string, grams: number): RecipeLine => ({ slot, use: use.split('|'), grams, role: 'veg' });
const maybe = (line: RecipeLine): RecipeLine => ({ ...line, optional: true });

const FLOURS = 'bajri|jowar|corn-flour|wheat-flour';
const BEANS = 'chickpeas|kidney-beans|black-beans|moth|lentils';
const ROTLA = 'Mix the {flour} with warm water and a pinch of salt, knead, and pat into a thin rotla. Cook on a hot dry tawa until spotted on both sides.';

/*
 * House rules, enforced by tests/data.test.ts: no oil, no refined sugar (or jaggery or honey),
 * vegetarian, no eggs. Amounts are for one person before scaling to the calorie target.
 */
export const MAINS: Recipe[] = [
  {
    id: 'besan-chilla', title: 'Besan chilla with {greens} and kachumber', cuisine: 'Indian', minutes: 15,
    lines: [base('flour', 'besan', 50), veg('greens', 'spinach|fenugreek|cabbage|zucchini', 60), veg('cucumber', 'cucumber', 150), veg('tomato', 'tomato', 120), maybe(veg('sprouts', 'sprouts', 60)), maybe(veg('onion', 'onion', 50)), maybe(base('yogurt', 'yogurt|greek-yogurt', 80))],
    steps: ['Whisk the {flour} with water, salt, turmeric and ajwain into a thin batter. Stir in the finely chopped {greens}.', ['sprouts', 'Fold the {sprouts} into the batter.'], 'Pour onto a hot non-stick pan. Cover for 2 minutes, flip, and cook 1 minute more.', 'Chop the {cucumber} and {tomato} with lemon and chaat masala for the kachumber.', ['onion', 'Slice the {onion} into the kachumber.'], ['yogurt', 'Serve with the {yogurt}, thinned with water and roasted cumin if you like it as chaas.']],
  },
  {
    id: 'sprout-chaat', title: 'Sprout and {beans} chaat', cuisine: 'Indian', minutes: 10,
    lines: [veg('sprouts', 'sprouts', 120), base('beans', BEANS, 100), veg('cucumber', 'cucumber', 150), veg('tomato', 'tomato', 120), maybe(veg('onion', 'onion', 40)), maybe(base('yogurt', 'yogurt|greek-yogurt', 80)), maybe(base('fruit', 'pomegranate', 30))],
    steps: ['Steam the {sprouts} for 5 minutes until just tender.', 'Toss with the {beans}, chopped {cucumber} and {tomato}, lemon, roasted cumin and chaat masala.', ['onion', 'Add the finely chopped {onion}.'], ['yogurt', 'Spoon the whisked {yogurt} over the top.'], ['fruit', 'Scatter the {fruit} seeds over for crunch.']],
  },
  {
    id: 'gourd-dal', title: '{gourd} and {dal} with a {flour} rotla', cuisine: 'Indian', minutes: 35, waterGrams: 100,
    lines: [veg('gourd', 'bottle-gourd|ridge-gourd|zucchini', 300), base('dal', 'chana-dal|moong-dal|masoor-dal', 40), veg('tomato', 'tomato', 100), base('flour', FLOURS, 35), maybe(veg('onion', 'onion', 50))],
    steps: ['Rinse the {dal}. Pressure-cook it with the cubed {gourd}, turmeric, salt and water until soft.', ['onion', 'Brown the chopped {onion} in a dry pan, adding a splash of water when it sticks.'], 'Dry-roast cumin and mustard seeds, add the chopped {tomato}, ginger and green chilli, and cook down with a splash of water. Stir into the dal.', ROTLA],
  },
  {
    id: 'palak-paneer', title: 'Oil-free palak {protein}', cuisine: 'Indian', minutes: 20, waterGrams: 50,
    lines: [veg('spinach', 'spinach', 250), base('protein', 'paneer|tofu', 80), veg('tomato', 'tomato', 100), maybe(veg('onion', 'onion', 60)), maybe(base('flour', FLOURS, 25))],
    steps: ['Blanch the {spinach} for 2 minutes, then blend with ginger, garlic and green chilli.', ['onion', 'Cook the chopped {onion} in a dry pan with splashes of water until golden.'], 'Cook the chopped {tomato} with cumin and garam masala until thick. Add the spinach and simmer 4 minutes.', 'Dry-toast the {protein} cubes in a non-stick pan until golden, then fold in.', ['flour', ROTLA]],
  },
  {
    id: 'cabbage-peas', title: '{veg} sabzi with a {flour} rotla', cuisine: 'Indian', minutes: 25,
    lines: [veg('veg', 'cabbage|cauliflower|green-beans', 250), base('flour', FLOURS, 45), veg('tomato', 'tomato', 80), maybe(base('peas', 'peas', 60)), maybe(base('yogurt', 'yogurt|greek-yogurt', 120))],
    steps: ['Dry-roast mustard and cumin seeds until they pop.', 'Add the chopped {veg}, turmeric, salt and a splash of water. Cover and steam-cook for 8 minutes.', ['peas', 'Add the {peas} for the last 4 minutes.'], 'Stir in the chopped {tomato} and coriander, and cook uncovered until dry.', ROTLA, ['yogurt', 'Serve with the {yogurt}, seasoned with roasted cumin.']],
  },
  {
    id: 'kathol-rotla', title: 'Masala {beans} with a {flour} rotla', cuisine: 'Indian', minutes: 25, waterGrams: 100,
    lines: [base('beans', 'moth|kidney-beans|chickpeas|black-beans|lentils', 130), base('flour', FLOURS, 30), veg('tomato', 'tomato', 150), maybe(veg('onion', 'onion', 60)), maybe(veg('salad', 'cucumber|cabbage|lettuce|carrot', 150))],
    steps: ['Dry-roast cumin, then add ginger, garlic and green chilli with a splash of water.', ['onion', 'Add the chopped {onion} and cook with splashes of water until golden.'], 'Add the chopped {tomato}, turmeric, chilli and coriander powder. Cook down for 6 minutes.', 'Add the {beans} and a little water, mash a few to thicken, and simmer 8 minutes. Finish with lemon.', ROTLA, ['salad', 'Slice the {salad} and dress with lemon and salt.']],
  },
  {
    id: 'khichdi', title: 'Vegetable khichdi with {veg}', cuisine: 'Indian', minutes: 30, waterGrams: 180,
    lines: [base('grain', 'rice|bulgur|quinoa', 30), base('dal', 'moong-dal|masoor-dal', 30), veg('veg', 'bottle-gourd|cauliflower|cabbage|spinach|zucchini', 180), veg('tomato', 'tomato', 80), maybe(veg('carrot', 'carrot', 50)), maybe(base('peas', 'peas', 40)), maybe(base('yogurt', 'yogurt|greek-yogurt', 100))],
    steps: ['Rinse the {grain} and {dal}. Dry-roast cumin and peppercorns in the cooker.', 'Add the chopped {veg} and {tomato}, turmeric, ginger, salt and plenty of water.', ['carrot', 'Add the diced {carrot}.'], ['peas', 'Add the {peas}.'], 'Pressure-cook until soft and porridge-like, then loosen with hot water.', ['yogurt', 'Serve with the {yogurt}.']],
  },
  {
    id: 'kadhi', title: 'Light kadhi with {greens} and {grain}', cuisine: 'Indian', minutes: 25, waterGrams: 220,
    lines: [base('yogurt', 'yogurt', 150), base('besan', 'besan', 12), veg('greens', 'spinach|fenugreek|cabbage|okra', 120), base('grain', 'rice|bulgur|quinoa', 40), maybe(veg('salad', 'cucumber|carrot|tomato', 150))],
    steps: ['Start the {grain} in boiling water.', 'Whisk the {yogurt}, {besan}, turmeric, salt and water until smooth.', 'Dry-roast mustard, cumin and fenugreek seeds, add ginger and green chilli, then the chopped {greens} with a splash of water.', 'Pour in the yogurt mix and stir over a low heat for 12 minutes until it thickens.', ['salad', 'Serve with the sliced {salad} and lemon.']],
  },
  {
    id: 'bharta', title: 'Smoky baingan bharta with a {flour} rotla', cuisine: 'Indian', minutes: 30,
    lines: [veg('eggplant', 'eggplant', 300), veg('tomato', 'tomato', 120), base('flour', FLOURS, 50), maybe(veg('onion', 'onion', 60)), maybe(base('peas', 'peas', 50)), maybe(base('yogurt', 'yogurt|greek-yogurt', 120))],
    steps: ['Char the {eggplant} over a flame or in an air fryer at 200°C until collapsed. Peel and mash.', ['onion', 'Cook the chopped {onion} in a dry pan with splashes of water until golden.'], 'Cook the {tomato} with ginger, garlic, chilli and turmeric until thick. Add the eggplant and cook 5 minutes.', ['peas', 'Stir in the {peas} and cook until tender.'], ROTLA, ['yogurt', 'Serve with the {yogurt}.']],
  },
  {
    id: 'okra-rotla', title: 'Crisp dry-roasted okra with a {flour} rotla', cuisine: 'Indian', minutes: 25,
    lines: [veg('okra', 'okra', 220), base('flour', FLOURS, 45), maybe(veg('onion', 'onion', 60)), maybe(veg('tomato', 'tomato', 100)), maybe(base('yogurt', 'yogurt|greek-yogurt', 120))],
    steps: ['Wash and fully dry the {okra}, then slice. Air-fry at 190°C, or roast in a wide dry pan, until the edges crisp.', ['onion', 'Add the sliced {onion} for the last 5 minutes.'], 'Toss with turmeric, coriander powder, dried mango powder and salt.', ['tomato', 'Chop the {tomato} with lemon and salt for a side salad.'], ROTLA, ['yogurt', 'Serve with the {yogurt}.']],
  },
  {
    id: 'poha', title: 'Steamed poha with {veg}', cuisine: 'Indian', minutes: 12,
    lines: [base('poha', 'poha', 45), veg('veg', 'cabbage|carrot|cauliflower|green-beans|pepper', 120), maybe(base('peas', 'peas', 60)), maybe(veg('onion', 'onion', 60)), maybe(veg('sprouts', 'sprouts', 80)), maybe(base('yogurt', 'yogurt|greek-yogurt', 100))],
    steps: ['Rinse the {poha} in a sieve and let it soften.', 'Dry-roast mustard seeds and curry leaves, then add the finely chopped {veg} with turmeric and a splash of water. Cover for 4 minutes.', ['onion', 'Add the chopped {onion} with the vegetables.'], ['peas', 'Add the {peas} with the vegetables.'], ['sprouts', 'Add the {sprouts} with the vegetables.'], 'Fold in the poha, cover for 2 minutes to steam, and finish with lemon and coriander.', ['yogurt', 'Serve with the {yogurt}.']],
  },
  {
    id: 'upma', title: 'Vegetable upma with {veg}', cuisine: 'Indian', minutes: 15, waterGrams: 40,
    lines: [base('grain', 'semolina|bulgur', 45), veg('veg', 'cabbage|cauliflower|green-beans|carrot|spinach', 150), veg('tomato', 'tomato', 100), maybe(base('peas', 'peas', 50)), maybe(base('yogurt', 'yogurt|greek-yogurt', 100))],
    steps: ['Dry-roast the {grain} until it smells nutty, then set aside.', 'Dry-roast mustard seeds and curry leaves. Add the chopped {veg}, {tomato}, ginger and chilli with a splash of water, and cook 4 minutes.', ['peas', 'Add the {peas}.'], 'Add hot water and salt, stir in the grain, cover, and steam until fluffy.', ['yogurt', 'Serve with the {yogurt}.']],
  },
  {
    id: 'masala-oats', title: 'Savoury masala oats with {greens}', cuisine: 'Indian', minutes: 10, waterGrams: 120,
    lines: [base('oats', 'oats', 45), veg('greens', 'spinach|cabbage|fenugreek|zucchini', 120), veg('tomato', 'tomato', 120), maybe(base('peas', 'peas', 50)), maybe(veg('carrot', 'carrot', 50)), maybe(base('yogurt', 'yogurt|greek-yogurt', 80))],
    steps: ['Dry-roast cumin, then add the {tomato}, ginger, turmeric and a splash of water.', ['carrot', 'Add the grated {carrot}.'], ['peas', 'Add the {peas}.'], 'Add the {oats} and hot water. Simmer 5 minutes, stirring.', 'Stir in the chopped {greens} until wilted. Finish with garam masala and lemon.', ['yogurt', 'Top with the {yogurt}.']],
  },
  {
    id: 'stir-fry', title: 'Ginger-garlic {protein} stir-fry with {veg}', cuisine: 'Chinese', minutes: 15,
    lines: [base('protein', 'tofu|paneer|edamame', 150), veg('veg', 'broccoli|cabbage|cauliflower|green-beans', 200), veg('pepper', 'pepper|carrot', 100), maybe(veg('mushroom', 'mushroom', 100)), maybe(base('grain', 'rice|quinoa', 30))],
    steps: [['grain', 'Start the {grain} in boiling water first.'], 'Brown the {protein} in a hot dry non-stick pan. Set aside.', 'Water-sauté plenty of sliced ginger and garlic in 2 tablespoons of water. Add the {veg} and {pepper} over a high heat for 4 minutes.', ['mushroom', 'Add the sliced {mushroom} and let the liquid cook off.'], 'Return the {protein}. Season with rice vinegar, black pepper, chilli flakes and salt, and toss.'],
  },
  {
    id: 'bean-bowl', title: 'Burrito bowl with smoky {beans}', cuisine: 'Mexican', minutes: 15,
    lines: [base('beans', 'black-beans|kidney-beans|chickpeas', 140), veg('tomato', 'tomato', 150), veg('crunch', 'lettuce|cabbage|cucumber', 150), maybe(base('corn', 'corn', 60)), maybe(veg('pepper', 'pepper', 100)), maybe(veg('onion', 'onion', 40)), maybe(base('yogurt', 'greek-yogurt|yogurt', 60))],
    steps: ['Warm the {beans} with cumin, smoked paprika, garlic and a splash of water. Mash about a third.', 'Chop the {tomato} with lemon, coriander, green chilli and salt for a salsa.', ['onion', 'Add the finely chopped {onion} to the salsa.'], ['corn', 'Char the {corn} in a dry pan.'], ['pepper', 'Char strips of {pepper} in a dry pan.'], 'Pile everything over the shredded {crunch}.', ['yogurt', 'Top with the {yogurt} in place of sour cream.']],
  },
  {
    id: 'loaded-potato', title: 'Loaded {potato} with {beans}', cuisine: 'American', minutes: 15,
    lines: [base('potato', 'sweet-potato|potato', 200), base('beans', 'black-beans|kidney-beans|chickpeas|lentils', 80), veg('tomato', 'tomato', 120), veg('crunch', 'lettuce|cabbage|cucumber|spinach', 120), maybe(base('yogurt', 'greek-yogurt|yogurt|cottage-cheese', 60))],
    steps: ['Prick the {potato} and microwave for 7 to 9 minutes until soft. (Oven: 45 minutes at 200°C.)', 'Warm the {beans} with paprika, cumin and a splash of water.', 'Split the potato, fill with beans, and top with the chopped {tomato} and shredded {crunch}.', ['yogurt', 'Finish with the {yogurt} and black pepper.']],
  },
  {
    id: 'greek-bowl', title: 'Greek chickpea bowl with tzatziki', cuisine: 'Mediterranean', minutes: 10,
    lines: [base('chickpeas', 'chickpeas', 120), veg('cucumber', 'cucumber', 200), veg('tomato', 'tomato', 150), base('yogurt', 'greek-yogurt|yogurt', 100), maybe(veg('onion', 'onion', 30)), maybe(veg('pepper', 'pepper', 80)), maybe(veg('lettuce', 'lettuce', 60))],
    steps: ['Grate a third of the {cucumber}, squeeze it dry, and stir into the {yogurt} with garlic, lemon, mint and salt.', 'Chop the rest of the cucumber and the {tomato}. Toss with the {chickpeas}, lemon and oregano.', ['onion', 'Add thin slices of {onion}.'], ['pepper', 'Add the chopped {pepper}.'], ['lettuce', 'Serve on the {lettuce}.'], 'Spoon the tzatziki on top.'],
  },
  {
    id: 'pasta', title: 'Whole wheat pasta with burst tomatoes and {veg}', cuisine: 'Italian', minutes: 20,
    lines: [base('pasta', 'pasta', 55), veg('tomato', 'tomato', 250), veg('veg', 'zucchini|spinach|eggplant|broccoli|mushroom', 200), maybe(veg('pepper', 'pepper', 80)), maybe(base('cheese', 'cottage-cheese|paneer', 50))],
    steps: ['Boil the {pasta} in salted water. Save a cup of the water.', 'Cook the {tomato} with garlic and chilli flakes in a dry pan until it bursts into a sauce.', 'Add the {veg} and a ladle of pasta water, and cook until tender.', ['pepper', 'Add the sliced {pepper} with the vegetables.'], 'Toss in the pasta with basil or oregano until glossy.', ['cheese', 'Crumble the {cheese} on top.']],
  },
  {
    id: 'shakshuka', title: 'Shakshuka-style peppers with {protein}', cuisine: 'Middle Eastern', minutes: 20,
    lines: [veg('tomato', 'tomato', 300), veg('pepper', 'pepper', 120), base('protein', 'paneer|tofu|chickpeas', 90), maybe(veg('onion', 'onion', 60)), maybe(veg('spinach', 'spinach', 60)), maybe(base('flour', 'wheat-flour|corn-flour|jowar|bajri', 25))],
    steps: ['Soften the sliced {pepper} with garlic and a splash of water.', ['onion', 'Cook the sliced {onion} along with the pepper.'], 'Add the {tomato}, cumin, paprika and salt. Simmer 10 minutes until thick.', ['spinach', 'Stir in the {spinach} until wilted.'], 'Nestle in the {protein}, cover for 3 minutes, and finish with coriander and black pepper.', ['flour', 'Mix the {flour} with warm water and salt, roll thin, and cook on a hot dry pan for scooping.']],
  },
  {
    id: 'lentil-soup', title: 'Lemony soup with {dal}', cuisine: 'Middle Eastern', minutes: 25, waterGrams: 280,
    lines: [base('dal', 'masoor-dal|moong-dal', 60), veg('carrot', 'carrot|sweet-potato', 90), veg('tomato', 'tomato', 120), maybe(veg('onion', 'onion', 60)), maybe(veg('greens', 'spinach|cabbage|zucchini', 100)), maybe(base('yogurt', 'yogurt|greek-yogurt', 60))],
    steps: ['Dry-roast cumin and coriander powder for 30 seconds, then add garlic and a splash of water.', ['onion', 'Add the chopped {onion} and cook until soft.'], 'Add the {dal}, chopped {carrot} and {tomato}, turmeric and water. Simmer 18 minutes.', ['greens', 'Stir in the {greens} for the last 3 minutes.'], 'Blend half for a creamy soup. Finish with plenty of lemon and black pepper.', ['yogurt', 'Swirl in the {yogurt}.']],
  },
  {
    id: 'noodle-soup', title: 'Hot and sour noodle soup with {veg}', cuisine: 'Thai', minutes: 15, waterGrams: 320,
    lines: [base('noodles', 'rice-noodles', 45), veg('veg', 'cabbage|spinach|broccoli|zucchini', 150), veg('carrot', 'carrot|pepper', 60), maybe(base('protein', 'tofu|edamame', 100)), maybe(veg('mushroom', 'mushroom', 100))],
    steps: ['Simmer sliced ginger, garlic, green chilli and salt in water for 5 minutes.', ['mushroom', 'Add the sliced {mushroom}.'], 'Add the {carrot} and {veg} and cook 3 minutes.', ['protein', 'Add the {protein}.'], 'Add the {noodles} and cook until just soft. Off the heat, add lime or lemon juice, vinegar and fresh herbs.'],
  },
  {
    id: 'cabbage-pancake', title: 'Cabbage pancakes with a garlic dip', cuisine: 'Korean', minutes: 20,
    lines: [veg('cabbage', 'cabbage', 200), base('flour', 'besan|wheat-flour', 50), veg('carrot', 'carrot|zucchini', 60), maybe(veg('onion', 'onion', 40)), maybe(base('yogurt', 'greek-yogurt|yogurt', 80))],
    steps: ['Shred the {cabbage} and {carrot} finely. Salt, wait 5 minutes, and keep the juice.', ['onion', 'Add the sliced {onion}.'], 'Mix with the {flour}, chilli flakes, ginger and just enough water to bind.', 'Press thin pancakes into a hot non-stick pan. Cover and cook 4 minutes a side, until deep golden.', ['yogurt', 'Mix the {yogurt} with grated garlic, vinegar and chilli for the dip.']],
  },
  {
    id: 'tandoori-cauli', title: 'Air-fried tandoori {veg} with chickpeas', cuisine: 'Indian', minutes: 30,
    lines: [veg('veg', 'cauliflower|broccoli', 300), base('yogurt', 'greek-yogurt|yogurt', 100), base('chickpeas', 'chickpeas', 90), maybe(veg('salad', 'cucumber|cabbage|lettuce|tomato', 150)), maybe(veg('onion', 'onion', 50))],
    steps: ['Mix half the {yogurt} with ginger, garlic, chilli, turmeric, garam masala, lemon and salt. Coat the {veg} and {chickpeas}.', ['onion', 'Add thick slices of {onion}.'], 'Air-fry at 200°C for 15 to 18 minutes, shaking once, until charred at the edges. (Oven: 25 minutes at 220°C.)', 'Thin the rest of the yogurt with mint and lemon to drizzle over.', ['salad', 'Serve on the sliced {salad}.']],
  },
  {
    id: 'stuffed-peppers', title: 'Stuffed peppers with {grain} and {beans}', cuisine: 'Mediterranean', minutes: 35,
    lines: [veg('pepper', 'pepper', 240), base('grain', 'quinoa|bulgur|rice', 35), base('beans', 'black-beans|chickpeas|kidney-beans|lentils', 80), veg('tomato', 'tomato', 120), maybe(veg('spinach', 'spinach', 60)), maybe(base('cheese', 'cottage-cheese|paneer', 40))],
    steps: ['Boil the {grain}. Halve the {pepper} and air-fry at 180°C for 6 minutes.', 'Cook the {tomato} with garlic, cumin and oregano. Stir in the {beans} and grain.', ['spinach', 'Fold in the {spinach} until wilted.'], ['cheese', 'Crumble in the {cheese}.'], 'Fill the peppers and air-fry 10 minutes more, until soft and browned.'],
  },
  {
    id: 'ethiopian-lentils', title: 'Spiced {dal} with gingery cabbage', cuisine: 'Ethiopian', minutes: 35, waterGrams: 80,
    lines: [base('dal', 'masoor-dal|moong-dal', 60), veg('cabbage', 'cabbage', 220), veg('carrot', 'carrot|potato', 80), veg('tomato', 'tomato', 80), maybe(veg('onion', 'onion', 80))],
    steps: [['onion', 'Cook the chopped {onion} slowly in a dry pot, adding water a spoon at a time, until deep brown.'], 'Add garlic, ginger, paprika, chilli and a pinch each of cardamom, clove and fenugreek powder. Stir in the {tomato}.', 'Add the {dal} and water. Simmer 20 minutes until thick.', 'Meanwhile steam the chopped {cabbage} and {carrot} with ginger, turmeric and a splash of water until silky.', 'Serve side by side with lemon.'],
  },
  {
    id: 'edamame-bowl', title: '{edamame} and {grain} bowl with quick pickles', cuisine: 'Japanese', minutes: 15,
    lines: [base('edamame', 'edamame|tofu', 120), base('grain', 'rice|quinoa', 35), veg('cucumber', 'cucumber', 150), veg('carrot', 'carrot|cabbage', 80), maybe(veg('mushroom', 'mushroom', 80))],
    steps: ['Boil the {grain}.', 'Slice the {cucumber} and {carrot} thinly and toss with rice vinegar and salt.', 'Heat the {edamame} through.', ['mushroom', 'Brown the {mushroom} in a hot dry pan.'], 'Build the bowl and finish with grated ginger, lemon and chilli flakes.'],
  },
  {
    id: 'cottage-crunch', title: 'High-protein crunch bowl with {protein}', cuisine: 'American', minutes: 10,
    lines: [base('protein', 'cottage-cheese|greek-yogurt', 220), veg('cucumber', 'cucumber', 150), veg('tomato', 'tomato', 150), maybe(veg('sprouts', 'sprouts', 80)), maybe(veg('pepper', 'pepper', 80)), maybe(base('beans', 'chickpeas|black-beans|kidney-beans', 60))],
    steps: ['Season the {protein} with black pepper, roasted cumin, lemon and salt.', ['sprouts', 'Steam the {sprouts} for 5 minutes and cool.'], ['beans', 'Dry-roast the {beans} with paprika until crisp.'], ['pepper', 'Chop the {pepper}.'], 'Pile on the chopped {cucumber} and {tomato} and everything else, and eat right away.'],
  },
];

const FRUIT = 'berries|blueberries|mango|papaya|pineapple|pomegranate|orange|pear|apple|guava|watermelon|banana';

export const SWEETS: Recipe[] = [
  { id: 'banana-dahi', title: 'Banana-cinnamon {yogurt} with {dates}', cuisine: 'Indian', minutes: 3, lines: [base('banana', 'banana', 60), base('yogurt', 'yogurt|greek-yogurt', 80), base('dates', 'dates|raisins|figs', 8)], steps: ['Mash the {banana} into the {yogurt} with cinnamon. Top with the chopped {dates} and chill while you cook.'] },
  { id: 'warm-apple', title: 'Warm cinnamon {fruit}', cuisine: 'American', minutes: 5, lines: [base('fruit', 'apple|pear', 150), maybe(base('raisins', 'raisins|dates', 8))], steps: ['Chop the {fruit}, add cinnamon and a spoon of water, and microwave or simmer 3 minutes until soft.', ['raisins', 'Stir in the {raisins}.']] },
  { id: 'stuffed-dates', title: 'Almond-stuffed dates', cuisine: 'Middle Eastern', minutes: 2, lines: [base('dates', 'dates', 24), base('almonds', 'almonds', 4)], steps: ['Split the {dates}, remove the stones, and tuck the {almonds} inside. Warm in a dry pan for a caramel taste.'] },
  { id: 'fruit-cream', title: '{fruit} and thick {yogurt}', cuisine: 'Mediterranean', minutes: 3, lines: [base('fruit', 'berries|mango|blueberries|pomegranate|papaya|pineapple|orange', 100), base('yogurt', 'greek-yogurt|yogurt', 80)], steps: ['Crush half the {fruit} into the {yogurt} with cardamom. Top with the rest.'] },
  { id: 'fruit-chaat', title: 'Spiced {fruit} fruit bowl', cuisine: 'Indian', minutes: 3, lines: [base('fruit', FRUIT, 130)], steps: ['Chop the {fruit}. Toss with lemon, a pinch of cinnamon and a little black salt.'] },
  { id: 'chikku-shake', title: 'Thick chikku shake', cuisine: 'Indian', minutes: 3, lines: [base('chikku', 'chikku', 70), base('milk', 'milk', 100)], steps: ['Blend the peeled {chikku} with the cold {milk} and a few ice cubes.'] },
  { id: 'oat-halwa', title: 'Banana-oat halwa', cuisine: 'Indian', minutes: 7, lines: [base('oats', 'oats', 10), base('banana', 'banana', 50), base('milk', 'milk', 60)], steps: ['Dry-roast the {oats}. Add the {milk} and mashed {banana}, and stir with cardamom until thick.'] },
  { id: 'gajar-halwa', title: 'Gajar halwa sweetened with {dates}', cuisine: 'Indian', minutes: 12, lines: [base('carrot', 'carrot', 90), base('milk', 'milk', 80), base('dates', 'dates|raisins', 12)], steps: ['Microwave or simmer the grated {carrot} with the {milk} until the milk is absorbed.', 'Stir in the chopped {dates} and cardamom.'] },
  { id: 'fig-milk', title: 'Warm cardamom milk with {figs}', cuisine: 'Indian', minutes: 5, lines: [base('figs', 'figs|dates', 16), base('milk', 'milk', 120)], steps: ['Simmer the chopped {figs} in the {milk} with cardamom, then blend.'] },
  { id: 'cocoa-banana', title: 'Chocolate-banana cream', cuisine: 'American', minutes: 3, lines: [base('banana', 'banana', 80), base('cocoa', 'cocoa', 5), maybe(base('yogurt', 'yogurt|greek-yogurt|milk', 30))], steps: ['Mash the {banana} until smooth and whip in the {cocoa}.', ['yogurt', 'Whisk in the {yogurt} for a lighter cream.'], 'Chill while you cook.'] },
];

export const CUISINES = [...new Set(MAINS.map((r) => r.cuisine))].sort();
