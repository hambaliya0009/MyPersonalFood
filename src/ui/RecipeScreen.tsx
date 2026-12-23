import { useMemo, useState } from 'react';
import { buildMeal, suggestMeals, sweetOptions, type Dish, type MealRequest, type Portion } from '../engine/suggest';
import type { AppState, RecipeFeedback } from '../types';

interface Props {
  request: MealRequest;
  feedback: Record<string, RecipeFeedback>;
  update: (change: (s: AppState) => AppState) => void;
  onBack: () => void;
}

const OTHER_IDEAS = 4;
const MAX_COOKED_DATES = 60;
/** Packaged foods that often hide oil, sugar or gelatin. */
const CHECK_LABEL = ['greek-yogurt', 'cottage-cheese', 'tofu', 'pasta', 'cocoa', 'rice-noodles'];

const today = () => new Date().toLocaleDateString('en-CA');

function household({ ingredient: { unit }, grams }: Portion): string {
  if (!unit) return '';
  const [name, weight] = unit[0] === 'tbsp' && grams / unit[1] >= 12 ? ['cup', unit[1] * 16] : unit;
  const amount = Math.round((grams / weight) * 2) / 2;
  if (amount < 0.5) return '';
  const text = amount === 0.5 ? '½' : `${Math.floor(amount)}${amount % 1 ? '½' : ''}`;
  const plural = amount > 1 && !['medium', 'tbsp', 'tsp'].includes(name);
  return `about ${text} ${plural ? (name === 'berry' ? 'berries' : `${name}s`) : name}`;
}

function Portions({ dish }: { dish: Dish }) {
  return (
    <ul className="portions">
      {dish.portions.map((p) => (
        <li key={p.ingredient.id}>
          <span>{p.ingredient.name} {p.missing && <em>to buy</em>}<small>{household(p)}</small></span>
          <span><strong>{p.grams} g</strong><small>{Math.round(p.kcal)} kcal</small></span>
        </li>
      ))}
    </ul>
  );
}

const Steps = ({ dish }: { dish: Dish }) => <ol>{dish.steps.map((s) => <li key={s}>{s}</li>)}</ol>;

export function RecipeScreen({ request, feedback, update, onBack }: Props) {
  // The request is a snapshot, so the list stays put while the person taps feedback.
  const meals = useMemo(() => suggestMeals(request), [request]);
  const sweets = useMemo(() => sweetOptions(request), [request]);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [sweetIndex, setSweetIndex] = useState(0);

  const mainId = pickedId ?? meals[0]?.main.recipe.id;
  const meal = useMemo(() => {
    const sweet = sweets[sweetIndex];
    return mainId && sweet ? buildMeal(mainId, sweet, request) : null;
  }, [mainId, sweets, sweetIndex, request]);

  const back = <button className="link back" onClick={onBack}>‹ Change ingredients</button>;

  if (!meal) {
    return (
      <>
        {back}
        <h1>Nothing fits yet</h1>
        <p>Try adding a dal, beans, paneer, tofu or a flour, raising the calories, or bringing back recipes in your profile.</p>
      </>
    );
  }

  const { main, sweet } = meal;
  const id = main.recipe.id;
  const mine = feedback[id] ?? { cooked: [] };
  const cookedToday = mine.cooked.includes(today());
  const setMine = (change: (f: RecipeFeedback) => RecipeFeedback) =>
    update((s) => ({ ...s, feedback: { ...s.feedback, [id]: change(s.feedback[id] ?? { cooked: [] }) } }));
  const setVerdict = (verdict: 'loved' | 'no') =>
    setMine((f) => (f.verdict === verdict ? { cooked: f.cooked } : { ...f, verdict }));

  const target = request.mealKcal;
  const labels = [...main.portions, ...sweet.portions].filter((p) => CHECK_LABEL.includes(p.ingredient.id)).map((p) => p.ingredient.name);
  const others = meals.filter((m) => m.main.recipe.id !== id).slice(0, OTHER_IDEAS);

  return (
    <>
      {back}
      <section className="hero">
        <p className="tags">
          <span>{pickedId ? 'Your pick' : meal.toBuy.length ? 'Closest match' : 'Best match'}</span>
          <span>{main.recipe.minutes} min</span>
          <span>{main.recipe.cuisine}</span>
          <span>Uses {meal.usedCount} of your {request.kitchen.length} items</span>
        </p>
        <h1>{main.title}</h1>
        <dl>
          <div><dt>Calories</dt><dd>~{Math.round(meal.kcal / 5) * 5}</dd></div>
          <div><dt>Protein</dt><dd>~{Math.round(meal.protein)} g</dd></div>
          <div><dt>Plate</dt><dd>~{Math.round(meal.plateGrams / 10) * 10} g</dd></div>
        </dl>
        <p>For one person, sweet included. Numbers are estimates.</p>
      </section>

      {meal.toBuy.length > 0 && <p className="banner">You still need: <strong>{meal.toBuy.join(', ')}</strong></p>}
      {!meal.fitsTime && <p className="banner">This takes {main.recipe.minutes} minutes, longer than you asked for.</p>}
      {meal.kcal < target - 60 && <p className="banner">This is a full plate at about {Math.round((target - meal.kcal) / 10) * 10} kcal under your target.</p>}

      <section>
        <h2>On your plate</h2>
        <Portions dish={main} />
        <p className="hint">Weigh flour, dal and grains dry, and everything else raw unless it says boiled.{labels.length > 0 && ` Check the label for added oil, sugar or gelatin: ${labels.join(', ')}.`}</p>
      </section>

      <section>
        <h2>Steps</h2>
        <Steps dish={main} />
      </section>

      <section className="sweet" aria-live="polite">
        <p className="label">Your sweet, always included</p>
        <h2>{sweet.title}</h2>
        <Portions dish={sweet} />
        <Steps dish={sweet} />
        {sweets.length > 1 && <button className="outline" onClick={() => setSweetIndex((i) => (i + 1) % sweets.length)}>Try a different sweet</button>}
      </section>

      <section>
        <h2>How was it?</h2>
        <div className="choices">
          <button aria-pressed={mine.verdict === 'loved'} onClick={() => setVerdict('loved')}>Loved it</button>
          <button aria-pressed={mine.verdict === 'no'} onClick={() => setVerdict('no')}>Not for me</button>
          <button aria-pressed={cookedToday} onClick={() => setMine((f) => ({ ...f, cooked: cookedToday ? f.cooked.filter((d) => d !== today()) : [...f.cooked, today()].slice(-MAX_COOKED_DATES) }))}>I cooked it</button>
        </div>
        <p className="hint" aria-live="polite">
          {mine.verdict === 'no' ? 'You won’t be offered this again. You can bring it back in your profile.'
            : mine.verdict === 'loved' ? 'This will come up more often.'
            : cookedToday ? 'Noted for today. “Something new” will skip it.'
            : 'Your answers shape what you are offered next.'}
        </p>
      </section>

      {others.length > 0 && (
        <section>
          <h2>Other ideas</h2>
          <ul className="ideas">
            {others.map((m) => (
              <li key={m.main.recipe.id}>
                <button onClick={() => { setPickedId(m.main.recipe.id); window.scrollTo(0, 0); }}>
                  <strong>{m.main.title}</strong>
                  <small>{m.main.recipe.minutes} min · ~{Math.round(m.protein)} g protein{m.toBuy.length > 0 && ` · needs ${m.toBuy.join(', ')}`}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
