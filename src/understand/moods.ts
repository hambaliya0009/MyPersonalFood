import type { MealSize, TimeMode } from '../types';

/*
 * Everyday ways of saying what you feel like, for when Claude isn't there to read them.
 * Each one maps to recipes that suit it (best known first), or to a simple preference.
 */
export interface Mood {
  words: RegExp;
  meals?: string[];
  prefer?: 'protein' | 'low-carb';
  size?: MealSize;
  time?: TimeMode;
}

const SOUPY = ['noodle-soup', 'miso-soba', 'khatta-mag', 'lentil-soup', 'khichdi', 'dal-bhat', 'kadhi', 'minestrone', 'harira', 'pho', 'tortilla-soup', 'fasolada', 'borscht', 'ash', 'sambar', 'dal-dhokli', 'masala-oats'];
const GENTLE = ['khichdi', 'khatta-mag', 'curd-rice', 'dal-bhat', 'moraiyo', 'masala-oats', 'lentil-soup', 'muthiya', 'rava-idli'];

export const MOODS: Mood[] = [
  { words: /\b(high|more|extra|lots of|rich in|full of)? ?protein( rich| packed)?\b|\b(after|post) (the |my )?(workout|gym|training)\b|\b(build|gain) muscle\b/, prefer: 'protein' },
  { words: /\b(low|no|less|fewer) carbs?\b|\bketo\b/, prefer: 'low-carb' },
  { words: /\b(a|bad|the|caught|got) cold\b|\b(cough|fever|flu|sick|unwell|ill|sardi|sharadi|khansi|bukhar|tav|sore throat)\b/, meals: SOUPY },
  { words: /\b(soupy|brothy|soupish|warm|warming|garam|rainy|raining|winter|monsoon|cold (day|evening|night|weather|morning))\b/, meals: SOUPY },
  { words: /\b(easy to digest|easy on (my |the )?stomach|upset stomach|stomach (is )?upset|stomach ?ache|bad stomach|acidity|bloated|pet kharab|digest)\b/, meals: GENTLE },
  { words: /\b(comfort|comforting|cosy|cozy|homely|home ?style|ghar jevu|mild|not (too |very |so )?spicy|less spicy|no spice)\b/, meals: ['khichdi', 'kadhi', 'dal-bhat', 'dal-dhokli', 'bataka-shaak', 'miso-soba', 'masala-oats', 'curd-rice', 'pasta', 'risotto', 'cottage-pie', 'lentil-soup', 'pav-bhaji', 'mujaddara'] },
  { words: /\b(spicy|spicier|tikhu|tikhi|teekha|tikha|chatpata|chatpati|masaledar|fiery|hot and spicy)\b/, meals: ['misal', 'pav-bhaji', 'kathol-rotla', 'bataka-shaak', 'masala-oats', 'vagharelo-rotlo', 'chole-rajma', 'mapo-tofu', 'thai-curry', 'noodle-soup', 'som-tam', 'ethiopian-lentils', 'chili', 'bean-bowl', 'jollof', 'tandoori-cauli', 'fajitas', 'stir-fry', 'adad-rotla'] },
  { words: /\b(crunchy|crispy|crisp|karkaru)\b/, meals: ['cottage-crunch', 'sprout-chaat', 'som-tam', 'okra-rotla', 'besan-chilla', 'falafel', 'pesarattu', 'cabbage-pancake', 'greek-bowl', 'pizza'] },
  { words: /\b(refreshing|cooling|something (cold|cool|raw)|no cook|raw|(hot|summer) (day|evening|weather|afternoon)|summer|garmi)\b/, meals: ['cottage-crunch', 'greek-bowl', 'sprout-chaat', 'gazpacho', 'som-tam', 'curd-rice', 'bun-chay', 'tabbouleh', 'solterito', 'edamame-bowl'] },
  { words: /\b(cheesy|cheese|creamy)\b/, meals: ['pizza', 'risotto', 'palak-paneer', 'paneer-makhani', 'dal-makhani', 'cottage-crunch', 'shakshuka', 'solterito'] },
  { words: /\b(breakfast|brunch|savar no nasto)\b/, meals: ['besan-chilla', 'masala-oats', 'poha', 'upma', 'thepla', 'pesarattu', 'rava-idli', 'shakshuka', 'handvo'] },
  { words: /\b(snack|snacks|snacky|nasto|nashto|nashta|farsan)\b/, meals: ['sprout-chaat', 'besan-chilla', 'dhokla', 'khandvi', 'muthiya', 'handvo', 'patra', 'falafel', 'poha'] },
  { words: /\b(tired|exhausted|lazy|busy|easy|simple|jaldi|after work|long day|thaki gayo|thaki gayi)\b/, time: 'quick' },
  { words: /\b(halku|halka|halki)\b/, size: 'light' },
  { words: /\b(bhukh|bhook|bhookh)( lagi)?\b/, size: 'filling' },
];

/** Polite or general words that change nothing. Every meal here is healthy and comes with a sweet. */
export const SMALL_TALK = /\b(hi|hello|hey|can|could|should|shall|you|we|us|our|he|she|they|suggest|show|tell|think|know|find|what|which|who|that|this|there|feel|feeling|feels|craving|crave|mood|looking|love|really|very|so|too|much|lot|lots|more|nice|good|great|best|tasty|yummy|delicious|healthy|healthier|nutritious|diet|diets|weight|lose|losing|loss|fat|dinner|lunch|supper|evening|night|morning|afternoon|day|work|because|since|idea|ideas|option|options|thing|things|one|sweets?|dessert|mithai|gym|workout|high|hot|cold|having|had|tasting|people|persons?|family|guests?|leftovers|over|vadhelo|vadhela|vadheli|remaining|every|while|kaik|kaink|thanks|thank|maybe|else|id|im|ive|lets|let|am|been|being|do|does|if|then|as|on|by|use|up|finish)\b/g;
