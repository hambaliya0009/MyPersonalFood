import { useMemo, useState } from 'react';
import { ingredient } from '../data/ingredients';
import { buildMeal, shortName, suggestMeals, sweetOptions, type Dish, type MealRequest, type Portion } from '../engine/suggest';
import type { AppState, RecipeFeedback } from '../types';
import type { Understanding } from '../understand';

interface Props {
  request: MealRequest;
  understood: Understanding | null;
  state: AppState;
  update: (change: (s: AppState) => AppState) => void;
  onBack: () => void;
}

const MAX_COOKED_DATES = 60;
/** Packaged foods that often hide oil, sugar or gelatin. */
const CHECK_LABEL = ['greek-yogurt', 'cottage-cheese', 'tofu', 'pasta', 'cocoa', 'rice-noodles'];

const today = () => new Date().toLocaleDateString('en-CA');
const list = (items: string[]) => new Intl.ListFormat('en', { type: 'conjunction' }).format(items);

function household({ ingredient: { unit }, grams }: Portion): string {
  if (!unit) return '';
  const [name, weight] = unit[0] === 'tbsp' && grams / unit[1] >= 12 ? ['cup', unit[1] * 16] : unit;
  const amount = Math.round((grams / weight) * 2) / 2;
  if (amount < 0.5) return '';
  const text = amount === 0.5 ? '½' : `${Math.floor(amount)}${amount % 1 ? '½' : ''}`;
  const plural = amount > 1 && !['medium', 'tbsp', 'tsp'].includes(name);
  return `about ${text} ${plural ? (name === 'berry' ? 'berries' : `${name}s`) : name}`;
}

const Ingredients = ({ dish }: { dish: Dish }) => (
  <ul className="portions">
    {dish.portions.map((p) => (
      <li key={p.ingredient.id}><span>{p.ingredient.name}<small>{household(p)}</small></span><strong>{p.grams} g</strong></li>
    ))}
  </ul>
);

const Steps = ({ dish }: { dish: Dish }) => <ol>{dish.steps.map((s) => <li key={s}>{s}</li>)}</ol>;

export function RecipeScreen({ request, understood, state, update, onBack }: Props) {
  // The request is a snapshot, so the order stays put while the person taps feedback.
  const meals = useMemo(() => suggestMeals(request), [request]);
  const sweets = useMemo(() => sweetOptions(request), [request]);
  const [mealIndex, setMealIndex] = useState(0);
  const [sweetIndex, setSweetIndex] = useState(0);

  const mainId = meals[mealIndex]?.main.recipe.id;
  const meal = useMemo(() => {
    const sweet = sweets[sweetIndex];
    return mainId && sweet ? buildMeal(mainId, sweet, request) : null;
  }, [mainId, sweets, sweetIndex, request]);

  const back = <button className="link back" onClick={onBack}>‹ Back</button>;
  const next = () => { setMealIndex((i) => (i + 1) % meals.length); window.scrollTo(0, 0); };

  if (!meal) {
    return (
      <>
        {back}
        <h1>Nothing fits yet</h1>
        <p>Try adding dal, beans, paneer, tofu or a flour, or choose a bigger meal.</p>
        {meals.length > 1 && <button className="primary" onClick={next}>Show another meal</button>}
      </>
    );
  }

  const { main, sweet } = meal;
  const id = main.recipe.id;
  const mine = state.feedback[id] ?? { cooked: [] };
  const cookedToday = mine.cooked.includes(today());
  const answer = mine.verdict === 'no' ? 'no' : !cookedToday ? null : mine.verdict === 'loved' ? 'loved' : 'okay';
  const setAnswer = (tapped: 'loved' | 'okay' | 'no') =>
    update((s) => {
      const before: RecipeFeedback = s.feedback[id] ?? { cooked: [] };
      const otherDays = before.cooked.filter((d) => d !== today());
      const cooked = [...otherDays, today()].slice(-MAX_COOKED_DATES);
      const after: RecipeFeedback =
        answer === tapped ? { cooked: otherDays }
        : tapped === 'loved' ? { verdict: 'loved', cooked }
        : tapped === 'okay' ? { cooked }
        : { verdict: 'no', cooked: otherDays };
      return { ...s, feedback: { ...s.feedback, [id]: after } };
    });

  // Foods ruled out for this meal by what was typed, that aren't saved for every meal yet.
  const newAllergens = (understood?.avoidAllergens ?? []).filter((a) => !state.profile.avoidAllergens.includes(a));
  const newFoods = (understood?.avoid ?? []).filter((i) => !state.profile.avoidIngredients.includes(i));
  const leftOut = [...newAllergens, ...newFoods.map((i) => shortName(ingredient(i)))];

  const asked = request.asked ?? [];
  const askedButLeftOut = asked.length > 0 && !meals.some((m) => asked.includes(m.main.recipe.id)) && !sweets.some((s) => asked.includes(s.recipe.id));

  const portions = [...main.portions, ...sweet.portions];
  const checkLabels = portions.filter((p) => CHECK_LABEL.includes(p.ingredient.id)).map((p) => shortName(p.ingredient));

  return (
    <>
      {back}
      <section className="hero">
        <h1>{main.title}</h1>
        {main.recipe.about && <p className="about">{main.recipe.about}</p>}
        <p>{main.recipe.minutes} minutes · {main.recipe.cuisine} · for one</p>
        <dl>
          <div><dt>Calories</dt><dd>~{Math.round(meal.kcal / 5) * 5}</dd></div>
          <div><dt>Protein</dt><dd>~{Math.round(meal.protein)} g</dd></div>
          <div><dt>Plate</dt><dd>~{Math.round(meal.plateGrams / 10) * 10} g</dd></div>
        </dl>
      </section>

      {understood?.missingDish && <p className="banner">There's no recipe for {understood.missingDish} yet, so this is the closest.</p>}
      {understood?.unread && <p className="banner">I don't know “{understood.unread}” yet. Try another name for it, or tap foods from the list.</p>}
      {askedButLeftOut && <p className="banner">What you asked for doesn't fit this meal's calories or the foods you leave out, so this is the closest.</p>}
      {meal.toBuy.length > 0 && <p className="banner">You still need: <strong>{list(meal.toBuy.map((name) => name.split(',')[0]!))}</strong></p>}
      {!meal.fitsTime && <p className="banner">This takes longer than you asked for.</p>}
      {(understood?.declined ?? []).map((reason) => <p className="banner" key={reason}>{reason}</p>)}
      {understood && understood.unknownFoods.length > 0 && <p className="hint">No recipe uses {list(understood.unknownFoods)} yet.</p>}
      {leftOut.length > 0 && (
        <p className="hint">Left out {list(leftOut)}.{' '}
          <button className="link" onClick={() => update((s) => ({ ...s, profile: { ...s.profile, avoidAllergens: [...s.profile.avoidAllergens, ...newAllergens], avoidIngredients: [...s.profile.avoidIngredients, ...newFoods] } }))}>Always leave out</button>
        </p>
      )}
      {meals.length > 1 && <button className="outline" onClick={next}>Show me another meal</button>}

      <section>
        <h2>You need</h2>
        <Ingredients dish={main} />
      </section>
      <section>
        <h2>How to make it</h2>
        <Steps dish={main} />
      </section>
      <section className="sweet">
        <p className="label">And something sweet</p>
        <h2 aria-live="polite">{sweet.title}</h2>
        {sweet.recipe.about && <p>{sweet.recipe.about}</p>}
        <Ingredients dish={sweet} />
        <Steps dish={sweet} />
        {sweets.length > 1 && <button className="outline" onClick={() => setSweetIndex((i) => (i + 1) % sweets.length)}>Another sweet</button>}
      </section>

      <section>
        <h2>Did you make it?</h2>
        <div className="choices">
          <button aria-pressed={answer === 'loved'} onClick={() => setAnswer('loved')}>Loved it</button>
          <button aria-pressed={answer === 'okay'} onClick={() => setAnswer('okay')}>It was okay</button>
          <button aria-pressed={answer === 'no'} onClick={() => setAnswer('no')}>Not for me</button>
        </div>
        <p className="hint" aria-live="polite">{answer === 'no' ? 'You won’t see this one again.' : answer ? 'Thanks, noted.' : 'Your answer helps pick your next meals.'}</p>
      </section>

      <details>
        <summary>Calories and tips</summary>
        <ul className="portions">
          {portions.map((p, i) => <li key={i}><span>{p.ingredient.name}</span><span>{Math.round(p.kcal)} kcal</span></li>)}
        </ul>
        <p className="hint">All numbers are estimates and include the sweet. Weigh flour, dal and grains dry, and everything else raw unless it says boiled. Salt, spices, lemon, ginger, garlic, chilli, herbs and vinegar aren't listed; leave out any you don't eat.</p>
        {checkLabels.length > 0 && <p className="hint">Check the packet for added oil, sugar or gelatin: {list(checkLabels)}.</p>}
      </details>
    </>
  );
}
