import type { Recipe } from '../../types';
import { DAHI, base, maybe, veg } from './build';

export const MIDDLE_EAST_AFRICA: Recipe[] = [
  {
    id: 'shakshuka', title: 'Shakshuka with {protein}', cuisine: 'Middle Eastern', minutes: 20,
    about: 'Peppers simmered in spiced tomato',
    aka: 'shakshuka|shakshouka|menemen'.split('|'),
    lines: [veg('tomato', 'tomato', 300), veg('pepper', 'pepper', 120), base('protein', 'paneer|tofu|chickpeas', 90), maybe(veg('onion', 'onion', 60)), maybe(veg('spinach', 'spinach', 60)), maybe(base('flour', 'wheat-flour|corn-flour|jowar|bajri', 25))],
    steps: ['Soften the sliced {pepper} with garlic and a splash of water.', ['onion', 'Cook the sliced {onion} along with the pepper.'], 'Add the {tomato}, cumin, paprika and salt. Simmer 10 minutes until thick.', ['spinach', 'Stir in the {spinach} until wilted.'], 'Nestle in the {protein}, cover for 3 minutes, and finish with coriander and black pepper.', ['flour', 'Mix the {flour} with warm water and salt, roll thin, and cook on a hot dry pan for scooping.']],
  },
  {
    id: 'lentil-soup', title: 'Mercimek: lemony soup with {dal}', cuisine: 'Turkish', minutes: 25, waterGrams: 280,
    about: 'Smooth, bright lentil soup',
    aka: 'mercimek|mercimek corbasi|lentil soup|shorbat adas|dal soup|soup'.split('|'),
    lines: [base('dal', 'masoor-dal|moong-dal', 60), veg('carrot', 'carrot|sweet-potato', 90), veg('tomato', 'tomato', 120), maybe(veg('onion', 'onion', 60)), maybe(veg('greens', 'spinach|cabbage|zucchini', 100)), maybe(base('yogurt', DAHI, 60))],
    steps: ['Dry-roast cumin and coriander powder for 30 seconds, then add garlic and a splash of water.', ['onion', 'Add the chopped {onion} and cook until soft.'], 'Add the {dal}, chopped {carrot} and {tomato}, turmeric and water. Simmer 18 minutes.', ['greens', 'Stir in the {greens} for the last 3 minutes.'], 'Blend half for a creamy soup. Finish with plenty of lemon and black pepper.', ['yogurt', 'Swirl in the {yogurt}.']],
  },
  {
    id: 'ethiopian-lentils', title: 'Misir wot: spiced {dal} with gingery cabbage', cuisine: 'Ethiopian', minutes: 35, waterGrams: 80,
    about: 'Deep, warm berbere-style lentils',
    aka: 'misir wot|misir|atakilt|atakilt wat|wot'.split('|'),
    lines: [base('dal', 'masoor-dal|moong-dal', 60), veg('cabbage', 'cabbage', 220), veg('carrot', 'carrot|potato', 80), veg('tomato', 'tomato', 80), maybe(veg('onion', 'onion', 80))],
    steps: [['onion', 'Cook the chopped {onion} slowly in a dry pot, adding water a spoon at a time, until deep brown.'], 'Add garlic, ginger, paprika, chilli and a pinch each of cardamom, clove and fenugreek powder. Stir in the {tomato}.', 'Add the {dal} and water. Simmer 20 minutes until thick.', 'Meanwhile steam the chopped {cabbage} and {carrot} with ginger, turmeric and a splash of water until silky.', 'Serve side by side with lemon.'],
  },
  {
    id: 'falafel', title: 'Air-fried falafel with {salad} salad', cuisine: 'Lebanese', minutes: 30,
    about: 'Crisp herby chickpea balls with a yogurt dip',
    aka: 'falafel|felafel|falafel wrap|mezze|shawarma'.split('|'),
    lines: [base('chickpeas', 'chickpeas', 130), base('besan', 'besan', 12), veg('salad', 'cucumber|cabbage|lettuce', 180), veg('tomato', 'tomato', 120), maybe(veg('onion', 'onion', 40)), maybe(base('yogurt', DAHI, 70))],
    steps: ['Pulse the {chickpeas} with parsley or coriander, garlic, cumin and salt until coarse. Mix in the {besan}.', ['onion', 'Add half the chopped {onion} to the mix.'], 'Shape into patties and air-fry at 190°C for 14 minutes, turning once.', 'Chop the {salad} and {tomato} with lemon and mint.', ['yogurt', 'Mix the {yogurt} with garlic and lemon for the dip.']],
  },
  {
    id: 'tabbouleh', title: 'Tabbouleh with oil-free hummus', cuisine: 'Lebanese', minutes: 20,
    about: 'Bright herb and grain salad with creamy chickpeas',
    aka: 'tabbouleh|tabouli|tabouleh|hummus|houmous|kisir|fattoush|salad'.split('|'),
    lines: [base('grain', 'bulgur|quinoa', 30), veg('tomato', 'tomato', 180), veg('cucumber', 'cucumber', 150), base('chickpeas', 'chickpeas', 90), maybe(base('sesame', 'sesame', 5)), maybe(veg('onion', 'onion', 30))],
    steps: ['Soak the {grain} in hot water until tender. Drain well.', 'Chop the {tomato}, {cucumber} and a very big bunch of parsley or coriander and mint. Toss with the grain, lemon and salt.', ['onion', 'Add the finely chopped {onion}.'], 'Blend the {chickpeas} with garlic, lemon, cumin and ice water until fluffy.', ['sesame', 'Blend the toasted {sesame} into the hummus.']],
  },
  {
    id: 'mujaddara', title: 'Mujaddara with {salad}', cuisine: 'Lebanese', minutes: 35, waterGrams: 40,
    about: 'Lentils and grain under deeply browned onions',
    aka: 'mujaddara|mejadra|mujadara|lentils and rice'.split('|'),
    lines: [base('lentils', 'lentils|chora', 120), base('grain', 'rice|bulgur', 35), veg('onion', 'onion', 150), veg('salad', 'cucumber|tomato|cabbage', 150), maybe(base('yogurt', DAHI, 100))],
    steps: ['Slice the {onion} and brown slowly in a dry non-stick pan for 15 minutes, adding water a spoon at a time.', 'Cook the {grain} with cumin, cinnamon and salt. Fold in the {lentils} and half the onion.', 'Chop the {salad} with lemon and mint.', ['yogurt', 'Serve with the {yogurt}.'], 'Top with the rest of the onion.'],
  },
  {
    id: 'ash', title: 'Ash reshteh style noodle and herb soup', cuisine: 'Persian', minutes: 30, waterGrams: 250,
    about: 'Thick Persian soup of beans, greens and noodles',
    aka: 'ash reshteh|aash|ash|persian soup|iranian soup|soup'.split('|'),
    lines: [base('beans', 'kidney-beans|chickpeas|lentils', 90), base('pasta', 'pasta|soba|rice-noodles', 25), veg('greens', 'spinach|fenugreek', 200), veg('onion', 'onion|leek', 80), base('yogurt', DAHI, 60)],
    steps: ['Brown the {onion} in a dry pot with splashes of water, turmeric and garlic.', 'Add the {beans}, water and the chopped {greens} with plenty of parsley, coriander and dried mint. Simmer 15 minutes.', 'Break in the {pasta} and cook until soft and the soup is thick.', 'Swirl in the {yogurt} and lemon.'],
  },
  {
    id: 'tagine', title: 'Chickpea tagine with {veg} and {grain}', cuisine: 'Moroccan', minutes: 35, waterGrams: 100,
    about: 'Warm spices, soft vegetables and a little dried fruit',
    aka: 'tagine|tajine|couscous|moroccan stew|moroccan'.split('|'),
    lines: [base('chickpeas', 'chickpeas', 90), base('grain', 'couscous|bulgur|quinoa', 30), veg('veg', 'carrot|pumpkin|zucchini|eggplant|sweet-potato', 180), veg('tomato', 'tomato', 150), base('fruit', 'raisins|dates|figs', 8), maybe(veg('onion', 'onion', 60))],
    steps: [['onion', 'Soften the {onion} in a dry pot with splashes of water.'], 'Add ginger, cumin, cinnamon, paprika, the {tomato} and a cup of water.', 'Add the {veg} in chunks, the {chickpeas} and the {fruit}. Cover and simmer 20 minutes.', 'Pour boiling water over the {grain}, cover until tender, and fluff with lemon.', 'Serve the tagine over the grain with coriander.'],
  },
  {
    id: 'harira', title: 'Harira with chickpeas and {dal}', cuisine: 'Moroccan', minutes: 35, waterGrams: 280,
    about: 'Moroccan tomato, lentil and chickpea soup',
    aka: 'harira|moroccan soup|soup'.split('|'),
    lines: [base('dal', 'masoor-dal|moong-dal', 30), base('chickpeas', 'chickpeas', 80), veg('tomato', 'tomato', 250), veg('celery', 'celery|carrot|onion', 80), maybe(veg('greens', 'spinach|cabbage', 80))],
    steps: ['Soften the chopped {celery} in a dry pot with splashes of water, ginger, turmeric, cinnamon and pepper.', 'Add the blended {tomato}, {dal} and water. Simmer 18 minutes.', 'Add the {chickpeas} and simmer 5 minutes more.', ['greens', 'Stir in the {greens}.'], 'Finish with lots of lemon, coriander and parsley.'],
  },
  {
    id: 'koshari', title: 'Koshari', cuisine: 'Egyptian', minutes: 35,
    about: 'Lentils, rice and pasta in spiced tomato sauce',
    aka: 'koshari|kushari|koshary'.split('|'),
    lines: [base('lentils', 'lentils', 80), base('rice', 'rice|bulgur', 20), base('pasta', 'pasta', 15), veg('tomato', 'tomato', 250), veg('onion', 'onion', 100), maybe(base('chickpeas', 'chickpeas', 40)), maybe(veg('salad', 'cucumber|cabbage|lettuce', 120))],
    steps: ['Brown the sliced {onion} in a dry non-stick pan until dark, adding water a spoon at a time.', 'Cook the {rice} and {pasta}. Warm the {lentils} with cumin.', 'Simmer the {tomato} with garlic, chilli, coriander seed and vinegar until thick.', ['chickpeas', 'Warm the {chickpeas} in the sauce.'], 'Layer everything, with the sauce and onions on top.', ['salad', 'Shred the {salad} with lemon.']],
  },
  {
    id: 'jollof', title: 'Jollof {grain} with {beans}', cuisine: 'West African', minutes: 35,
    about: 'Smoky one-pot tomato and pepper rice',
    aka: 'jollof|jollof rice|nigerian rice|african rice'.split('|'),
    lines: [base('grain', 'rice|quinoa|bulgur', 45), base('beans', 'chora|black-beans|kidney-beans', 70), veg('tomato', 'tomato', 200), veg('pepper', 'pepper', 120), veg('onion', 'onion', 70), maybe(veg('salad', 'cabbage|cucumber|spinach', 120))],
    steps: ['Blend the {tomato}, {pepper}, half the {onion}, garlic, ginger and chilli.', 'Soften the rest of the onion in a dry pot with splashes of water. Add the blend, thyme, curry powder and a bay leaf, and cook 10 minutes until thick.', 'Stir in the {grain} and just enough water to cover. Seal and steam on low 18 minutes, letting the base catch for smokiness.', 'Fold in the {beans}.', ['salad', 'Shred the {salad} with lemon.']],
  },
  {
    id: 'maafe', title: 'Maafe: peanut stew with {root}', cuisine: 'West African', minutes: 35, waterGrams: 150,
    about: 'Comforting Senegalese stew, lightened',
    aka: 'maafe|mafe|peanut stew|groundnut stew|african stew'.split('|'),
    lines: [base('root', 'sweet-potato|yam|potato|pumpkin', 150), base('peanuts', 'peanuts', 18), veg('tomato', 'tomato', 180), veg('greens', 'spinach|cabbage|okra', 150), maybe(base('beans', 'chickpeas|chora|black-beans', 60)), maybe(veg('onion', 'onion', 60))],
    steps: [['onion', 'Soften the {onion} in a dry pot with splashes of water.'], 'Dry-roast the {peanuts} and blend with the {tomato}, garlic, ginger and chilli.', 'Simmer the cubed {root} in the sauce with water for 18 minutes.', ['beans', 'Add the {beans}.'], 'Stir in the {greens} until tender, and finish with lemon.'],
  },
];
