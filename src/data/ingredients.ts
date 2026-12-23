import type { Allergen, Ingredient, IngredientGroup } from '../types';

/*
 * Calories and protein per 100 g, rounded.
 * Sources: USDA FoodData Central (SR Legacy) for most foods; Indian Food Composition
 * Tables 2017 (National Institute of Nutrition) for paneer, bajri, jowar, poha, moong and
 * chana dal, methi and ridge gourd.
 * "plate" (weight after cooking) is a kitchen approximation, not from those tables.
 */
type Row = [
  id: string, name: string, kcal: number, protein: number, plate: number,
  aliases?: string, allergens?: Allergen[], unit?: [string, number],
];

const rows: Record<IngredientGroup, Row[]> = {
  Vegetables: [
    ['spinach', 'Spinach', 23, 2.9, 0.8, 'palak,baby spinach'],
    ['fenugreek', 'Methi leaves', 34, 3.7, 0.8, 'fenugreek,methi'],
    ['tomato', 'Tomato', 18, 0.9, 0.9, 'tomatoes,tameta,tamatar', [], ['medium', 120]],
    ['onion', 'Onion', 40, 1.1, 0.9, 'onions,dungri,kanda,pyaz', [], ['medium', 110]],
    ['cucumber', 'Cucumber', 15, 0.7, 1, 'kakdi,kheera', [], ['medium', 200]],
    ['cabbage', 'Cabbage', 25, 1.3, 0.85, 'kobi,patta gobi'],
    ['cauliflower', 'Cauliflower', 25, 1.9, 0.85, 'gobi,phool gobi,fulavar'],
    ['broccoli', 'Broccoli', 34, 2.8, 0.9, ''],
    ['bottle-gourd', 'Lauki', 14, 0.6, 0.85, 'bottle gourd,dudhi,doodhi,opo squash'],
    ['ridge-gourd', 'Turai', 15, 1, 0.85, 'ridge gourd,tori,turiya,luffa'],
    ['zucchini', 'Zucchini', 17, 1.2, 0.85, 'courgette', [], ['medium', 200]],
    ['pepper', 'Capsicum', 24, 1, 0.9, 'bell pepper,peppers,shimla mirch', [], ['medium', 120]],
    ['carrot', 'Carrot', 41, 0.9, 0.9, 'carrots,gajar', [], ['medium', 60]],
    ['peas', 'Green peas', 81, 5.4, 0.95, 'peas,matar,vatana,frozen peas'],
    ['corn', 'Sweet corn', 86, 3.3, 0.95, 'corn,makai,bhutta'],
    ['mushroom', 'Mushrooms', 22, 3.1, 0.7, 'mushroom'],
    ['eggplant', 'Eggplant', 25, 1, 0.75, 'aubergine,brinjal,baingan,ringan'],
    ['okra', 'Okra', 33, 1.9, 0.8, 'bhindi,bhinda,ladyfinger'],
    ['green-beans', 'Green beans', 31, 1.8, 0.9, 'french beans,fansi'],
    ['lettuce', 'Lettuce', 15, 1.4, 1, 'salad leaves,romaine'],
    ['potato', 'Potato', 77, 2.1, 0.95, 'potatoes,aloo,batata,bateta', [], ['medium', 170]],
    ['sweet-potato', 'Sweet potato', 86, 1.6, 0.9, 'shakkariya,shakarkand', [], ['medium', 150]],
  ],
  'Beans and dals': [
    ['sprouts', 'Moong sprouts', 30, 3, 0.95, 'sprouts,mung sprouts,bean sprouts,sprouted moong'],
    ['chickpeas', 'Chickpeas, boiled', 164, 8.9, 1, 'chickpea,chole,kabuli chana,garbanzo,chana'],
    ['kidney-beans', 'Rajma, boiled', 127, 8.7, 1, 'kidney beans,rajma'],
    ['black-beans', 'Black beans, boiled', 132, 8.9, 1, 'black beans'],
    ['moth', 'Moth beans, boiled', 117, 7.8, 1, 'moth,math,matki,moth kathol'],
    ['lentils', 'Brown lentils, boiled', 116, 9, 1, 'lentils,whole masoor'],
    ['moong-dal', 'Moong dal, dry', 326, 23.9, 2.6, 'moong dal,mung dal,yellow dal,moong'],
    ['masoor-dal', 'Red lentils, dry', 358, 23.9, 2.6, 'masoor dal,masoor,red lentils'],
    ['chana-dal', 'Chana dal, dry', 329, 21.6, 2.3, 'chana dal,split chickpeas'],
    ['edamame', 'Edamame, shelled', 121, 11.9, 1, 'soybeans,green soybeans', ['soy']],
  ],
  'Dairy and tofu': [
    ['yogurt', 'Dahi (plain yogurt)', 61, 3.5, 1, 'dahi,curd,yogurt,yoghurt,plain yogurt', ['dairy'], ['tbsp', 15]],
    ['greek-yogurt', 'Greek yogurt, fat-free', 59, 10.2, 1, 'greek yogurt,hung curd,skyr', ['dairy'], ['tbsp', 15]],
    ['milk', 'Milk, 1%', 42, 3.4, 1, 'milk,low fat milk,doodh', ['dairy'], ['tbsp', 15]],
    ['paneer', 'Paneer', 258, 18.9, 0.95, '', ['dairy']],
    ['cottage-cheese', 'Cottage cheese, low-fat', 81, 10.5, 1, 'cottage cheese', ['dairy'], ['tbsp', 15]],
    ['tofu', 'Tofu, firm', 78, 9, 0.9, 'bean curd', ['soy']],
  ],
  'Grains and flours': [
    ['besan', 'Besan (chickpea flour)', 387, 22.4, 2, 'besan,chickpea flour,gram flour,chana flour', [], ['tbsp', 8]],
    ['bajri', 'Bajri flour', 348, 11, 1.5, 'bajri,bajra,pearl millet flour,millet flour', [], ['tbsp', 8]],
    ['jowar', 'Jowar flour', 334, 10, 1.5, 'jowar,juvar,sorghum flour', [], ['tbsp', 8]],
    ['corn-flour', 'Makai flour', 361, 6.9, 1.5, 'makai flour,maize flour,cornmeal,whole corn flour', [], ['tbsp', 8]],
    ['wheat-flour', 'Whole wheat flour', 340, 13.2, 1.4, 'atta,wheat flour,whole wheat', ['gluten'], ['tbsp', 8]],
    ['rice', 'Rice, dry', 365, 7.1, 2.8, 'rice,chawal,white rice,basmati'],
    ['poha', 'Poha', 354, 7.4, 2, 'flattened rice,pauva,rice flakes'],
    ['oats', 'Oats', 389, 16.9, 2.5, 'rolled oats,oatmeal', ['gluten'], ['tbsp', 6]],
    ['semolina', 'Suji', 360, 12.7, 3, 'semolina,rava,sooji,suji', ['gluten'], ['tbsp', 11]],
    ['quinoa', 'Quinoa, dry', 368, 14.1, 2.7, 'quinoa'],
    ['bulgur', 'Bulgur, dry', 342, 12.3, 2.8, 'bulgur,dalia,broken wheat', ['gluten']],
    ['pasta', 'Whole wheat pasta', 352, 13.9, 2.3, 'pasta,spaghetti,penne,macaroni', ['gluten']],
    ['rice-noodles', 'Rice noodles', 364, 6, 3, 'noodles,vermicelli'],
  ],
  Fruit: [
    ['banana', 'Banana', 89, 1.1, 1, 'bananas,kela', [], ['medium', 118]],
    ['apple', 'Apple', 52, 0.3, 0.95, 'apples,safarjan', [], ['medium', 180]],
    ['dates', 'Dates', 282, 2.5, 1, 'date,khajur,medjool', [], ['small date', 8]],
    ['raisins', 'Raisins', 299, 3.3, 1, 'kishmish,draksh', [], ['tbsp', 9]],
    ['figs', 'Dried figs', 249, 3.3, 1, 'figs,anjeer,fig', [], ['fig', 8]],
    ['berries', 'Strawberries', 32, 0.7, 1, 'berries,strawberry', [], ['berry', 12]],
    ['blueberries', 'Blueberries', 57, 0.7, 1, 'blueberry'],
    ['mango', 'Mango', 60, 0.8, 1, 'mangoes,keri,aam'],
    ['papaya', 'Papaya', 43, 0.5, 1, 'papaiya'],
    ['pineapple', 'Pineapple', 50, 0.5, 1, 'ananas'],
    ['orange', 'Orange', 49, 1, 1, 'oranges,santra,mandarin', [], ['medium', 130]],
    ['pear', 'Pear', 57, 0.4, 1, 'pears', [], ['medium', 178]],
    ['pomegranate', 'Pomegranate', 83, 1.7, 1, 'dadam,anar'],
    ['guava', 'Guava', 68, 2.6, 1, 'jamfal,amrud'],
    ['chikku', 'Chikku', 83, 0.4, 1, 'sapota,sapodilla,chiku,chickoo'],
    ['watermelon', 'Watermelon', 30, 0.6, 1, 'tarbuch'],
  ],
  'Little extras': [
    ['almonds', 'Almonds', 579, 21.2, 1, 'badam,almond', ['nuts'], ['almond', 1.2]],
    ['cocoa', 'Cocoa powder, unsweetened', 228, 19.6, 1, 'cocoa,cacao', [], ['tsp', 2.5]],
  ],
};

export const INGREDIENTS: Ingredient[] = (Object.entries(rows) as [IngredientGroup, Row[]][]).flatMap(
  ([group, list]) =>
    list.map(([id, name, kcal, protein, plate, aliases = '', allergens = [], unit]) => ({
      id, name, group, kcal, protein, plate, allergens, unit,
      aliases: aliases ? aliases.split(',') : [],
    })),
);

export const GROUPS = Object.keys(rows) as IngredientGroup[];

const byId = new Map(INGREDIENTS.map((i) => [i.id, i]));

export function ingredient(id: string): Ingredient {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown ingredient: ${id}`);
  return found;
}

export const isIngredient = (id: string) => byId.has(id);
