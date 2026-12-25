import { PARTS, partOf, type Part } from '../engine/plate';
import type { Meal, Portion } from '../engine/suggest';

/*
 * A drawing of the plate: each food gets a slice as big as the space it takes up,
 * in its own colour, grouped into vegetables, protein and carbs by the coloured rim.
 */
type Look = 'pieces' | 'beans' | 'cubes' | 'grains' | 'bread';

const COLOURS: Record<string, string> = {
  tomato: '#d8432f', onion: '#b987a8', carrot: '#ee8a2c', cauliflower: '#efe6c8', eggplant: '#6a4a7c', mushroom: '#b99f86',
  pepper: '#e2a21f', radish: '#e58ba0', beet: '#9b2348', pumpkin: '#e7902f', cucumber: '#8cc474', cabbage: '#b5d48a', lettuce: '#93c755',
  'bottle-gourd': '#bcd99a', leek: '#c3dc9f', celery: '#b3d68a', 'green-papaya': '#bcd99a', avocado: '#a9c25a',
  chickpeas: '#d9b26a', 'kidney-beans': '#8c3b2e', 'black-beans': '#453a44', lentils: '#8a6a3c', moth: '#a0703c', chora: '#d8c194', 'white-beans': '#ebdfbf',
  mung: '#7f8f3f', sprouts: '#dbe3a8', edamame: '#8dbb52', 'masoor-dal': '#e79a53', 'urad-dal': '#cfc0a0', besan: '#e0b040', sattu: '#c9a25a',
  yogurt: '#f3efe2', 'greek-yogurt': '#f3efe2', paneer: '#f1e4c0', 'cottage-cheese': '#f3ecd6', tofu: '#efe3c6', tempeh: '#c69c62',
  corn: '#f0c437', potato: '#e3c277', 'sweet-potato': '#dd8646', yam: '#a47bb5', 'raw-banana': '#d5cf8a', bajri: '#a99a80', jowar: '#ddcba4', 'corn-flour': '#e8c04d', 'wheat-flour': '#cfa468',
  rice: '#f2ecdb', poha: '#eedc9a', soba: '#a88f74', 'rice-noodles': '#f2ecdb', pasta: '#d9b06a',
};
const DEFAULTS: Record<Part, string> = { veg: '#5f9c48', protein: '#e2b558', carbs: '#d6b27a' };
const FLOURS = ['bajri', 'jowar', 'corn-flour', 'wheat-flour', 'rice-flour', 'besan'];
const CUBES = ['paneer', 'tofu', 'tempeh', 'potato', 'sweet-potato', 'yam', 'raw-banana'];

const lookOf = ({ ingredient: i }: Portion, part: Part): Look =>
  FLOURS.includes(i.id) ? 'bread' : CUBES.includes(i.id) ? 'cubes' : part === 'veg' ? 'pieces' : i.group === 'Grains and flours' ? 'grains' : 'beans';

const CENTRE = 110;
const FOOD = 86;
const RIM = 97;
const TURN = Math.PI * 2;
const at = (angle: number, r: number) => [CENTRE + r * Math.sin(angle), CENTRE - r * Math.cos(angle)] as const;
const xy = (angle: number, r: number) => at(angle, r).map((n) => n.toFixed(1)).join(' ');

function slice(from: number, to: number, r: number): string {
  if (to - from > TURN - 0.001) return `M${xy(0, r)}A${r} ${r} 0 1 1 ${xy(Math.PI, r)}A${r} ${r} 0 1 1 ${xy(0, r)}Z`;
  return `M${CENTRE} ${CENTRE}L${xy(from, r)}A${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${xy(to, r)}Z`;
}
const arc = (from: number, to: number) =>
  to - from > TURN - 0.001 ? `M${xy(0, RIM)}A${RIM} ${RIM} 0 1 1 ${xy(Math.PI, RIM)}A${RIM} ${RIM} 0 1 1 ${xy(0, RIM)}` : `M${xy(from, RIM)}A${RIM} ${RIM} 0 ${to - from > Math.PI ? 1 : 0} 1 ${xy(to, RIM)}`;

/** Evenly spread spots on the plate, always in the same places, so a change only moves the edges. */
const SPOTS = Array.from({ length: 190 }, (_, i) => ({ r: 80 * Math.sqrt((i + 0.5) / 190), angle: (i * 2.39996) % TURN, tilt: (i * 67) % 180 }));

function Bit({ look, x, y, tilt, colour }: { look: Look; x: number; y: number; tilt: number; colour: string }) {
  const turn = `rotate(${tilt} ${x.toFixed(1)} ${y.toFixed(1)})`;
  const paint = { fill: colour, stroke: '#0003', strokeWidth: 0.6, transform: turn };
  if (look === 'cubes') return <rect x={x - 5} y={y - 5} width="10" height="10" rx="2" {...paint} />;
  if (look === 'bread') return <ellipse cx={x} cy={y} rx="2.6" ry="1.8" fill="#6b4a2355" transform={turn} />;
  if (look === 'grains') return <ellipse cx={x} cy={y} rx="4.6" ry="1.9" {...paint} />;
  if (look === 'beans') return <ellipse cx={x} cy={y} rx="4.8" ry="3.8" {...paint} />;
  return <path d={`M${x - 6} ${y}q6 -7 12 0q-6 7 -12 0Z`} {...paint} />;
}

export const PART_NAMES: Record<Part, string> = { veg: 'Vegetables', protein: 'Protein', carbs: 'Carbs' };
/** Clockwise from the top, which puts vegetables on the left half. */
const AROUND: Part[] = ['protein', 'carbs', 'veg'];

const plain = (p: Portion) => p.ingredient.name.split(/[,(]/)[0]!.trim();
export const percent = (share: number) => `${Math.round(share * 100)}%`;

export function PlatePicture({ meal }: { meal: Meal }) {
  const portions = [meal.main, ...meal.sides].flatMap((d) => d.portions);
  const inPart = (part: Part) => portions.filter((p) => partOf(p.ingredient) === part).sort((a, b) => space(b) - space(a));
  const total = PARTS.flatMap(inPart).reduce((t, p) => t + space(p), 0) || 1;

  let angle = 0;
  const parts = AROUND.map((part) => {
    const from = angle;
    const foods = inPart(part).map((p) => {
      const start = angle;
      angle += (space(p) / total) * TURN;
      return { id: `${p.slot}-${p.ingredient.id}`, from: start, to: angle, look: lookOf(p, part), colour: COLOURS[p.ingredient.id] ?? DEFAULTS[part] };
    });
    return { part, from, to: angle, foods };
  }).filter((p) => p.foods.length > 0);

  const names = (part: Part) => [...new Set(inPart(part).map(plain))].join(', ');
  const label = `Your plate: ${PARTS.map((p) => `${percent(meal.shares[p])} ${PART_NAMES[p].toLowerCase()}`).join(', ')}, with a small sweet beside it.`;

  return (
    <div className="plate">
      <svg viewBox="0 0 296 220" role="img" aria-label={label}>
        <circle cx={CENTRE} cy={CENTRE} r="107" className="china" />
        {parts.flatMap((p) => p.foods.map((f) => (
          <g key={f.id}>
            <path d={slice(f.from, f.to, FOOD)} fill={f.colour} fillOpacity={f.look === 'bread' ? 1 : 0.55} />
            {SPOTS.filter((s) => s.angle > f.from + margin(s.r) && s.angle < f.to - margin(s.r)).map((s, i) => {
              const [x, y] = at(s.angle, s.r);
              return <Bit key={i} look={f.look} x={x} y={y} tilt={s.tilt} colour={f.colour} />;
            })}
          </g>
        )))}
        {parts.length > 1 && parts.map((p) => <path key={p.part} d={`M${CENTRE} ${CENTRE}L${xy(p.from, FOOD + 1)}`} className="divider" />)}
        {parts.map((p) => <path key={p.part} d={arc(p.from + (parts.length > 1 ? 0.04 : 0), p.to - (parts.length > 1 ? 0.04 : 0))} className={`rim ${p.part}`} />)}
        <circle cx="258" cy="176" r="34" className="china" />
        <circle cx="258" cy="176" r="25" className="sweet-bowl" />
        <text x="258" y="180" textAnchor="middle" className="sweet-word">Sweet</text>
      </svg>
      <ul className="plate-key">
        {PARTS.map((p) => (
          <li key={p}><span className={`dot ${p}`} aria-hidden="true" /><span>{PART_NAMES[p]}<small>{names(p) || 'None yet'}</small></span><strong>{percent(meal.shares[p])}</strong></li>
        ))}
      </ul>
    </div>
  );
}

const space = (p: Portion) => p.grams * p.ingredient.plate;
/** Keeps a piece's edge inside its slice, by the angle it takes up that far from the centre. */
const margin = (r: number) => Math.min(1, 3.5 / Math.max(r, 1));
