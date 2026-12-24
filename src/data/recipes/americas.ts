import type { Recipe } from '../../types';
import { base, maybe, veg } from './build';

export const AMERICAS: Recipe[] = [
  {
    id: 'bean-bowl', title: 'Burrito bowl with smoky {beans}', cuisine: 'Mexican', minutes: 15,
    aka: 'burrito bowl|burrito|taco bowl|tacos|taco'.split('|'),
    lines: [base('beans', 'black-beans|kidney-beans|chickpeas', 140), veg('tomato', 'tomato', 150), veg('crunch', 'lettuce|cabbage|cucumber', 150), maybe(base('corn', 'corn', 60)), maybe(veg('pepper', 'pepper', 100)), maybe(veg('onion', 'onion', 40)), maybe(base('yogurt', 'greek-yogurt|yogurt', 60))],
    steps: ['Warm the {beans} with cumin, smoked paprika, garlic and a splash of water. Mash about a third.', 'Chop the {tomato} with lemon, coriander, green chilli and salt for a salsa.', ['onion', 'Add the finely chopped {onion} to the salsa.'], ['corn', 'Char the {corn} in a dry pan.'], ['pepper', 'Char strips of {pepper} in a dry pan.'], 'Pile everything over the shredded {crunch}.', ['yogurt', 'Top with the {yogurt} in place of sour cream.']],
  },
  {
    id: 'loaded-potato', title: 'Loaded {potato} with {beans}', cuisine: 'American', minutes: 15,
    aka: 'jacket potato|baked potato|loaded potato'.split('|'),
    lines: [base('potato', 'sweet-potato|potato', 200), base('beans', 'black-beans|kidney-beans|chickpeas|lentils', 80), veg('tomato', 'tomato', 120), veg('crunch', 'lettuce|cabbage|cucumber|spinach', 120), maybe(base('yogurt', 'greek-yogurt|yogurt|cottage-cheese', 60))],
    steps: ['Prick the {potato} and microwave for 7 to 9 minutes until soft. (Oven: 45 minutes at 200°C.)', 'Warm the {beans} with paprika, cumin and a splash of water.', 'Split the potato, fill with beans, and top with the chopped {tomato} and shredded {crunch}.', ['yogurt', 'Finish with the {yogurt} and black pepper.']],
  },
  {
    id: 'cottage-crunch', title: 'High-protein crunch bowl with {protein}', cuisine: 'American', minutes: 10,
    aka: 'protein bowl|cottage cheese bowl|salad'.split('|'),
    lines: [base('protein', 'cottage-cheese|greek-yogurt', 220), veg('cucumber', 'cucumber', 150), veg('tomato', 'tomato', 150), maybe(veg('sprouts', 'sprouts', 80)), maybe(veg('pepper', 'pepper', 80)), maybe(base('beans', 'chickpeas|black-beans|kidney-beans', 60))],
    steps: ['Season the {protein} with black pepper, roasted cumin, lemon and salt.', ['sprouts', 'Steam the {sprouts} for 5 minutes and cool.'], ['beans', 'Dry-roast the {beans} with paprika until crisp.'], ['pepper', 'Chop the {pepper}.'], 'Pile on the chopped {cucumber} and {tomato} and everything else, and eat right away.'],
  },
  {
    id: 'chili', title: 'Chili sin carne with {beans}', cuisine: 'American', minutes: 30, waterGrams: 100,
    about: 'Smoky Tex-Mex beans with a hint of cocoa',
    aka: 'chili|chilli sin carne|chili sin carne|tex mex|bean chili'.split('|'),
    lines: [base('beans', 'kidney-beans|black-beans', 160), veg('tomato', 'tomato', 220), veg('pepper', 'pepper', 100), maybe(base('corn', 'corn', 50)), maybe(veg('onion', 'onion', 70)), maybe(base('cocoa', 'cocoa', 3)), maybe(base('yogurt', 'greek-yogurt|yogurt', 50))],
    steps: [['onion', 'Brown the {onion} in a dry pot with splashes of water.'], 'Add the {pepper}, garlic, cumin, smoked paprika and oregano, then the {tomato}.', ['cocoa', 'Stir in the {cocoa} for depth.'], 'Add the {beans} and water. Simmer 20 minutes until thick.', ['corn', 'Add the {corn} near the end.'], ['yogurt', 'Top with the {yogurt}.'], 'Finish with lime and coriander.'],
  },
  {
    id: 'fajitas', title: 'Sizzling {protein} fajitas', cuisine: 'Mexican', minutes: 25,
    about: 'Charred peppers in warm homemade corn tortillas',
    aka: 'fajitas|fajita|quesadilla|enchiladas|enchilada|tortilla|soft tacos|tacos'.split('|'),
    lines: [base('protein', 'paneer|tofu|black-beans', 60), veg('pepper', 'pepper', 180), veg('onion', 'onion|zucchini', 80), base('flour', 'corn-flour|wheat-flour', 40), veg('tomato', 'tomato', 120), maybe(base('yogurt', 'greek-yogurt|yogurt', 40))],
    steps: ['Mix the {flour} with hot water and salt. Press into thin tortillas and cook on a hot dry pan.', 'Toss the {protein}, sliced {pepper} and {onion} with lime, cumin, smoked paprika and garlic. Char in a very hot dry pan.', 'Chop the {tomato} with lime, chilli and coriander.', ['yogurt', 'Spoon on the {yogurt}.'], 'Fill the tortillas and eat at once.'],
  },
  {
    id: 'tortilla-soup', title: 'Sopa de tortilla with {beans}', cuisine: 'Mexican', minutes: 25, waterGrams: 260,
    about: 'Smoky tomato broth with crisp corn strips',
    aka: 'tortilla soup|sopa de tortilla|mexican soup|sopa|pozole|soup'.split('|'),
    lines: [base('beans', 'black-beans|kidney-beans', 100), base('flour', 'corn-flour', 25), veg('tomato', 'tomato', 250), veg('pepper', 'pepper|zucchini', 80), maybe(base('corn', 'corn', 50)), maybe(base('avocado', 'avocado', 20))],
    steps: ['Mix the {flour} with hot water, roll thin, cut into strips, and air-fry at 190°C until crisp.', 'Char the {tomato}, {pepper} and garlic in a dry pan. Blend with smoked paprika and water.', 'Simmer 10 minutes with the {beans}.', ['corn', 'Add the {corn}.'], ['avocado', 'Top with the diced {avocado}.'], 'Finish with lime, coriander and the crisp strips.'],
  },
  {
    id: 'feijoada', title: 'Black bean feijoada with greens and orange', cuisine: 'Brazilian', minutes: 30, waterGrams: 80,
    about: 'Brazil’s bean stew, all vegetables',
    aka: 'feijoada|brazilian beans|feijao|rice and beans|brazilian'.split('|'),
    lines: [base('beans', 'black-beans', 150), base('grain', 'rice|quinoa', 25), veg('greens', 'kale|cabbage|spinach', 130), base('orange', 'orange', 60), veg('tomato', 'tomato', 80), maybe(veg('onion', 'onion', 60))],
    steps: ['Start the {grain} in boiling water.', ['onion', 'Soften the {onion} in a dry pot with splashes of water.'], 'Add garlic, bay leaf, smoked paprika, the {tomato} and {beans} with water. Simmer 15 minutes, mashing some.', 'Shred the {greens} finely and wilt with garlic in a dry pan.', 'Serve with slices of {orange}.'],
  },
  {
    id: 'solterito', title: 'Solterito with {grain} and {cheese}', cuisine: 'Peruvian', minutes: 25,
    about: 'Peruvian corn, bean and cheese salad',
    aka: 'solterito|quinoa salad|peruvian salad|peruvian|salad'.split('|'),
    lines: [base('grain', 'quinoa|bulgur', 25), base('corn', 'corn', 70), base('beans', 'edamame|val|peas|white-beans', 60), base('cheese', 'paneer|cottage-cheese|tofu', 30), veg('tomato', 'tomato', 150), maybe(veg('onion', 'onion', 30)), maybe(veg('lettuce', 'lettuce', 60))],
    steps: ['Boil the {grain}. Steam the {corn} and {beans} for 5 minutes, then cool.', 'Dice the {tomato} and toss with everything, lime, vinegar, chilli and coriander.', ['onion', 'Rinse the thinly sliced {onion} and add.'], ['lettuce', 'Serve on the {lettuce}.'], 'Crumble the {cheese} on top.'],
  },
  {
    id: 'jamaican-peas', title: 'Rice and peas with jerk {veg}', cuisine: 'Jamaican', minutes: 35,
    about: 'Thyme-scented beans and rice with fiery roasted vegetables',
    aka: 'rice and peas|jerk|jerk cauliflower|caribbean|jamaican|chana roti'.split('|'),
    lines: [base('grain', 'rice|quinoa', 40), base('beans', 'kidney-beans|chora', 70), base('coconut', 'coconut', 8), veg('veg', 'cauliflower|cabbage|eggplant|pumpkin', 220), base('fruit', 'pineapple|mango', 50)],
    steps: ['Blend the {coconut} with hot water. Cook the {grain} and {beans} in it with thyme, garlic and allspice.', 'Coat the {veg} in lime, allspice, thyme, garlic, chilli and black pepper. Air-fry at 200°C for 15 minutes.', 'Dice the {fruit} with lime and chilli for a quick salsa.'],
  },
];
