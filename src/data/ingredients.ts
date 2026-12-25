import type { Allergen, Ingredient, IngredientGroup } from '../types';

/*
 * Calories and protein per 100 g, rounded.
 * Sources: USDA FoodData Central (SR Legacy) for most foods; Indian Food Composition
 * Tables 2017 (National Institute of Nutrition) for Indian foods such as paneer, bajri, jowar,
 * poha, moraiyo, dals, methi, ridge gourd, karela, tindora, guvar and patra leaves.
 * Sattu is estimated from chana dal, less the water lost in roasting.
 * "plate" (weight after cooking) is a kitchen approximation, not from those tables.
 */
type Row = [
  id: string, name: string, kcal: number, protein: number, plate: number,
  aliases?: string, allergens?: Allergen[], unit?: [string, number],
];

const rows: Record<IngredientGroup, Row[]> = {
  Vegetables: [
    ['spinach', 'Spinach', 23, 2.9, 0.8, 'palak,baby spinach,palak ni bhaji,saag'],
    ['fenugreek', 'Methi leaves', 34, 3.7, 0.8, 'fenugreek,methi,methi ni bhaji'],
    ['tomato', 'Tomato', 18, 0.9, 0.9, 'tomatoes,tameta,tamatar', [], ['medium', 120]],
    ['onion', 'Onion', 40, 1.1, 0.9, 'onions,dungri,kanda,pyaz', [], ['medium', 110]],
    ['cucumber', 'Cucumber', 15, 0.7, 1, 'kakdi,kheera,khira', [], ['medium', 200]],
    ['cabbage', 'Cabbage', 25, 1.3, 0.85, 'kobi,patta gobi'],
    ['cauliflower', 'Cauliflower', 25, 1.9, 0.85, 'gobi,phool gobi,fulavar,cauli'],
    ['broccoli', 'Broccoli', 34, 2.8, 0.9, ''],
    ['bottle-gourd', 'Lauki', 14, 0.6, 0.85, 'bottle gourd,dudhi,doodhi,opo squash,ghiya'],
    ['ridge-gourd', 'Turai', 15, 1, 0.85, 'ridge gourd,tori,turiya,luffa,turia,galka,gilka'],
    ['zucchini', 'Zucchini', 17, 1.2, 0.85, 'courgette', [], ['medium', 200]],
    ['pepper', 'Capsicum', 24, 1, 0.9, 'bell pepper,peppers,shimla mirch,simla mirch', [], ['medium', 120]],
    ['carrot', 'Carrot', 41, 0.9, 0.9, 'carrots,gajar', [], ['medium', 60]],
    ['peas', 'Green peas', 81, 5.4, 0.95, 'peas,matar,vatana,frozen peas,lila vatana,mutter'],
    ['corn', 'Sweet corn', 86, 3.3, 0.95, 'corn,makai,bhutta,makkai,maize,bhutto'],
    ['mushroom', 'Mushrooms', 22, 3.1, 0.7, 'mushroom'],
    ['eggplant', 'Eggplant', 25, 1, 0.75, 'aubergine,brinjal,baingan,ringan,baigan,ringna,vengan'],
    ['okra', 'Okra', 33, 1.9, 0.8, 'bhindi,bhinda,ladyfinger,bhindo'],
    ['green-beans', 'Green beans', 31, 1.8, 0.9, 'french beans,fansi,fanasi'],
    ['lettuce', 'Lettuce', 15, 1.4, 1, 'salad leaves,romaine'],
    ['potato', 'Potato', 77, 2.1, 0.95, 'potatoes,aloo,batata,bateta,bataka,batetu,alu', [], ['medium', 170]],
    ['sweet-potato', 'Sweet potato', 86, 1.6, 0.9, 'shakkariya,shakarkand', [], ['medium', 150]],
    ['yam', 'Ratalu (purple yam)', 118, 1.5, 0.95, 'yam,ratalu,suran,kand'],
    ['karela', 'Karela', 19, 1.4, 0.8, 'bitter gourd,bitter melon,karelu'],
    ['tindora', 'Tindora', 18, 1.3, 0.85, 'ivy gourd,tendli,kundru,tindola,ghiloda'],
    ['guvar', 'Guvar', 40, 3.6, 0.9, 'cluster beans,gavar,gawar,guar'],
    ['drumstick', 'Saragva (drumstick)', 29, 2.6, 0.9, 'saragvo,saragva,sahjan,moringa pods,murungakkai'],
    ['colocasia', 'Patra leaves', 43, 3.4, 0.8, 'colocasia leaves,arbi leaves,arvi leaves,advi na pan,taro leaves'],
    ['radish', 'Mooli (radish)', 18, 0.6, 1, 'mooli,muli,mula,mulo,daikon,radishes'],
    ['beet', 'Beetroot', 43, 1.6, 0.9, 'beet,beets,chukandar'],
    ['pumpkin', 'Pumpkin', 26, 1, 0.9, 'kaddu,kolu,kolhu,butternut squash'],
    ['green-papaya', 'Green papaya', 43, 0.5, 1, 'kacha papaya,raw papaya,unripe papaya'],
    ['raw-banana', 'Raw banana', 80, 1.2, 0.95, 'green banana,kacha kela,kachu kelu,plantain'],
    ['kale', 'Kale', 35, 2.9, 0.8, 'collard greens'],
    ['celery', 'Celery', 14, 0.7, 0.95, 'ajmo'],
    ['leek', 'Leek', 61, 1.5, 0.85, 'leeks'],
    ['asparagus', 'Asparagus', 20, 2.2, 0.9, 'shatavari'],
    ['avocado', 'Avocado', 160, 2, 1, 'avocados,guacamole'],
  ],
  'Beans and dals': [
    ['sprouts', 'Moong sprouts', 30, 3, 0.95, 'sprouts,mung sprouts,bean sprouts,sprouted moong,fangavela mag,ankurit moong'],
    ['chickpeas', 'Chickpeas, boiled', 164, 8.9, 1, 'chickpea,chole,kabuli chana,garbanzo,chana,chhole,garbanzo beans,desi chana,kala chana'],
    ['kidney-beans', 'Rajma, boiled', 127, 8.7, 1, 'kidney beans,rajma,rajmah'],
    ['black-beans', 'Black beans, boiled', 132, 8.9, 1, 'black beans'],
    ['moth', 'Moth beans, boiled', 117, 7.8, 1, 'moth,math,matki,moth kathol'],
    ['lentils', 'Brown lentils, boiled', 116, 9, 1, 'lentils,whole masoor'],
    ['mung', 'Whole moong, boiled', 105, 7, 1, 'mag,whole moong,sabut moong,mung beans,moong beans'],
    ['chora', 'Chora (black-eyed peas), boiled', 117, 8.1, 1, 'chora,lobia,chawli,chola,cowpeas,black eyed peas,black eyed beans'],
    ['val', 'Val beans, boiled', 117, 8.1, 1, 'vaal,val,vaal beans,surti papdi lilva,lima beans,field beans'],
    ['white-beans', 'White beans, boiled', 139, 9.7, 1, 'white beans,cannellini,navy beans,butter beans,haricot beans'],
    ['moong-dal', 'Moong dal, dry', 326, 23.9, 2.6, 'moong dal,mung dal,yellow dal,moong,mag ni dal,mogar dal,mag dal'],
    ['masoor-dal', 'Red lentils, dry', 358, 23.9, 2.6, 'masoor dal,masoor,red lentils,masur dal,masur'],
    ['chana-dal', 'Chana dal, dry', 329, 21.6, 2.3, 'chana dal,split chickpeas'],
    ['tur-dal', 'Tuver dal, dry', 331, 21.7, 2.6, 'tuver dal,tur dal,toor dal,arhar dal,toovar dal,dal,daal,pigeon peas'],
    ['urad-dal', 'Adad dal, dry', 324, 23.1, 2.6, 'adad dal,adad ni dal,urad dal,black gram,udad dal'],
    ['edamame', 'Edamame, shelled', 121, 11.9, 1, 'soybeans,green soybeans', ['soy']],
  ],
  'Dairy and tofu': [
    ['yogurt', 'Dahi (plain yogurt)', 61, 3.5, 1, 'dahi,curd,yogurt,yoghurt,plain yogurt,chaas,chhash,chhaas,mattha,buttermilk,lassi dahi', ['dairy'], ['tbsp', 15]],
    ['greek-yogurt', 'Greek yogurt, fat-free', 59, 10.2, 1, 'greek yogurt,hung curd,skyr', ['dairy'], ['tbsp', 15]],
    ['milk', 'Milk, 1%', 42, 3.4, 1, 'milk,low fat milk,doodh,dudh', ['dairy'], ['tbsp', 15]],
    ['soy-milk', 'Soy milk, unsweetened', 33, 2.9, 1, 'soy milk,soya milk,soymilk', ['soy'], ['tbsp', 15]],
    ['whey', 'Protein powder (whey), unsweetened', 352, 78, 1, 'protein powder,whey,whey protein,whey powder', ['dairy'], ['tbsp', 8]],
    ['paneer', 'Paneer', 258, 18.9, 0.95, 'panir,cottage cheese cubes', ['dairy']],
    ['cottage-cheese', 'Cottage cheese, low-fat', 81, 10.5, 1, 'cottage cheese', ['dairy'], ['tbsp', 15]],
    ['tofu', 'Tofu, firm', 78, 9, 0.9, 'bean curd', ['soy']],
    ['tempeh', 'Tempeh', 192, 20.3, 0.95, 'tempe', ['soy']],
    ['miso', 'Miso paste', 198, 12.8, 1, 'miso', ['soy', 'gluten'], ['tsp', 6]],
  ],
  'Grains and flours': [
    ['besan', 'Besan (chickpea flour)', 387, 22.4, 2, 'besan,chickpea flour,gram flour,chana flour,chana no lot,besan no lot,gram', [], ['tbsp', 8]],
    ['sattu', 'Sattu (roasted chana flour)', 370, 22, 1, 'sattu,roasted chana,shekela chana,sattu powder,chana sattu', [], ['tbsp', 8]],
    ['bajri', 'Bajri flour', 348, 11, 1.5, 'bajri,bajra,pearl millet flour,millet flour,bajri no lot,bajra no lot,bajro', [], ['tbsp', 8]],
    ['jowar', 'Jowar flour', 334, 10, 1.5, 'jowar,juvar,sorghum flour,jowar no lot,jwari,juwar,jawar', [], ['tbsp', 8]],
    ['corn-flour', 'Makai flour', 361, 6.9, 1.5, 'makai flour,maize flour,cornmeal,whole corn flour,makai no lot,makki ka atta,masa,masa harina', [], ['tbsp', 8]],
    ['wheat-flour', 'Whole wheat flour', 340, 13.2, 1.4, 'atta,wheat flour,whole wheat,ghau,ghau no lot,ghaun,gehu,gehun,gehu ka atta,wheat,rotli no lot', ['gluten'], ['tbsp', 8]],
    ['rice', 'Rice, dry', 365, 7.1, 2.8, 'rice,chawal,white rice,basmati,chokha,bhaat,bhat,chaval,basmati rice'],
    ['poha', 'Poha', 354, 7.4, 2, 'flattened rice,pauva,rice flakes,pava,pohe,chivda poha'],
    ['oats', 'Oats', 389, 16.9, 2.5, 'rolled oats,oatmeal', ['gluten'], ['tbsp', 6]],
    ['semolina', 'Suji', 360, 12.7, 3, 'semolina,rava,sooji,suji,sooji rava,sujji', ['gluten'], ['tbsp', 11]],
    ['quinoa', 'Quinoa, dry', 368, 14.1, 2.7, 'quinoa'],
    ['bulgur', 'Bulgur (fada), dry', 342, 12.3, 2.8, 'bulgur,dalia,broken wheat,fada,ghau na fada,lapsi fada,daliya,daliya wheat', ['gluten']],
    ['pasta', 'Whole wheat pasta', 352, 13.9, 2.3, 'pasta,spaghetti,penne,macaroni', ['gluten']],
    ['rice-noodles', 'Rice noodles', 364, 6, 3, 'noodles,vermicelli'],
    ['rice-flour', 'Rice flour', 366, 6, 2, 'rice flour,chokha no lot,chawal ka atta', [], ['tbsp', 10]],
    ['moraiyo', 'Moraiyo (little millet), dry', 346, 10.1, 2.8, 'moraiyo,moriyo,samo,sama,little millet,samak,barnyard millet'],
    ['couscous', 'Couscous, dry', 376, 12.8, 2.6, '', ['gluten']],
    ['soba', 'Soba noodles', 336, 14.4, 2.3, 'buckwheat noodles', ['gluten']],
  ],
  Fruit: [
    ['banana', 'Banana', 89, 1.1, 1, 'bananas,kela', [], ['medium', 118]],
    ['apple', 'Apple', 52, 0.3, 0.95, 'apples,safarjan', [], ['medium', 180]],
    ['dates', 'Dates', 282, 2.5, 1, 'date,khajur,medjool,khajoor', [], ['small date', 8]],
    ['raisins', 'Raisins', 299, 3.3, 1, 'kishmish,draksh,sukhi draksh,kismis', [], ['tbsp', 9]],
    ['figs', 'Dried figs', 249, 3.3, 1, 'figs,anjeer,fig,anjir', [], ['fig', 8]],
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
    ['grapes', 'Grapes', 67, 0.6, 1, 'lili draksh,angoor,grape'],
    ['kiwi', 'Kiwi', 61, 1.1, 1, 'kiwis,kiwifruit'],
  ],
  'Little extras': [
    ['almonds', 'Almonds', 579, 21.2, 1, 'badam,almond,badaam', ['nuts'], ['almond', 1.2]],
    ['cocoa', 'Cocoa powder, unsweetened', 228, 19.6, 1, 'cocoa,cacao', [], ['tsp', 2.5]],
    ['peanuts', 'Peanuts', 567, 25.8, 1, 'sing,singdana,mungfali,moongphali,shingdana,groundnuts,peanut', ['nuts'], ['tbsp', 9]],
    ['sesame', 'Sesame seeds', 573, 17.7, 1, 'tal,til,sesame', [], ['tsp', 3]],
    ['coconut', 'Fresh coconut', 354, 3.3, 1, 'coconut,topru,nariyal,nariyel,kopru', [], ['tbsp', 7]],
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
