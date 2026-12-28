import { useMemo } from 'react';
import { ingredient } from '../data/ingredients';
import type { DayPlan } from '../engine/energy';
import { balanceNote } from '../engine/plate';
import { buildMeal, focusOf, mealFromPlate, plateOf, shakeOptions, shortName, suggestMeals, sweetOptions, type MealRequest, type OwnPlate } from '../engine/suggest';
import type { AppState, RecipeFeedback } from '../types';
import type { Understanding } from '../understand';
import { about, Ingredients, labelNote, list, shopping, Steps } from './dish';
import { PlateEditor } from './PlateEditor';
import { PlatePicture } from './PlatePicture';
import { pickShake } from './ShakeScreen';

/** Where the person is in the suggestions. Kept by the app, so a look at the shake doesn't lose it. */
export interface MealView {
  meal: number;
  sweet: number;
  /** Set once the person has changed the plate. */
  plate?: OwnPlate;
  editing?: boolean;
}
export const firstView: MealView = { meal: 0, sweet: 0 };

interface Props {
  view: MealView;
  setView: (view: MealView) => void;
  request: MealRequest;
  day: DayPlan;
  understood: Understanding | null;
  state: AppState;
  update: (change: (s: AppState) => AppState) => void;
  onBack: () => void;
}

const MAX_COOKED_DATES = 60;
/** Calories off target before the app mentions it. */
const WORTH_SAYING_KCAL = 50;

const today = () => new Date().toLocaleDateString('en-CA');

export function RecipeScreen({ view, setView, request, day, understood, state, update, onBack }: Props) {
  // The request is a snapshot, so the order stays put while the person taps feedback.
  const meals = useMemo(() => suggestMeals(request), [request]);
  const sweets = useMemo(() => sweetOptions(request), [request]);

  const { plate } = view;
  const mainId = meals[view.meal]?.main.recipe.id;
  const meal = useMemo(() => {
    const sweet = sweets[view.sweet];
    if (!mainId || !sweet) return null;
    return plate ? mealFromPlate(plate, sweet, request) : buildMeal(mainId, sweet, request);
  }, [mainId, sweets, view.sweet, plate, request]);

  const back = <button className="link back" onClick={onBack}>‹ Back</button>;
  const next = () => { setView({ meal: (view.meal + 1) % meals.length, sweet: view.sweet }); window.scrollTo(0, 0); };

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

  const { main, sides, sweet } = meal;
  const shake = request.oneMeal ? pickShake(shakeOptions(request, day.shake), state.shakeId) : undefined;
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

  // The closest dish may be one they asked for by a near name, or one Claude suggested.
  const closest = [main, sweet].find((d) => asked.includes(d.recipe.id)) ?? [main, sweet].find((d) => request.wishedMains?.includes(d.recipe.id) || request.wishedSweets?.includes(d.recipe.id));
  const focusLeftOut = asked.length > 0 ? [] : focusOf(request).filter((id) => !main.portions.some((p) => p.ingredient.id === id)).map((id) => shortName(ingredient(id)));

  const portions = [main, ...sides, sweet].flatMap((d) => d.portions);
  const labels = labelNote(portions);
  const balance = balanceNote(meal.shares);
  const overBy = meal.kcal - request.mealKcal;

  return (
    <>
      {back}
      {understood?.missingDish && <p className="banner">There's no recipe for {understood.missingDish} yet.{closest && <> The closest is <strong>{closest.title}</strong>.</>}</p>}
      {understood?.people !== undefined && (
        <p className="banner">{understood.people > 1 ? `These amounts are for one person. For ${understood.people} people, multiply them by ${understood.people}.` : 'These amounts are for one person. Multiply them by the number of people eating.'}</p>
      )}
      {focusLeftOut.length > 0 && <p className="banner">This one doesn't use your {list(focusLeftOut)}.</p>}
      {understood?.unread && <p className="banner">I don't know “{understood.unread}” yet. Try another name for it, or tap foods from the list.</p>}
      {askedButLeftOut && <p className="banner">What you asked for doesn't fit this meal's calories or the foods you leave out, so this is the closest.</p>}
      <section className="hero">
        <h1>{main.title}</h1>
        {main.recipe.about && <p className="about">{main.recipe.about}</p>}
        <p>{meal.minutes} minutes · {main.recipe.cuisine} · for one</p>
        <dl>
          <div><dt>Calories</dt><dd>~{about(meal.kcal, 5)}</dd></div>
          <div><dt>Protein</dt><dd>~{Math.round(meal.protein)} g</dd></div>
          <div><dt>Plate</dt><dd>~{about(meal.plateGrams, 10)} g</dd></div>
        </dl>
      </section>

      <section aria-label="Your plate">
        <div className={view.editing ? 'plate-live' : undefined}>
          <PlatePicture meal={meal} />
          {view.editing && <p className="totals"><strong>~{about(meal.kcal, 5)} kcal</strong> · ~{Math.round(meal.protein)} g protein</p>}
        </div>
        <p className="hint" aria-live="polite">
          {balance.text}
          {plate && Math.abs(overBy) > WORTH_SAYING_KCAL && ` This is about ${about(Math.abs(overBy), 10)} kcal ${overBy > 0 ? 'more' : 'less'} than your meal size.`}
        </p>
        {view.editing && <PlateEditor plate={plate ?? plateOf(meal)} request={request} onChange={(changed) => setView({ ...view, plate: changed })} />}
        <div className="row wrap">
          <button className="outline" onClick={() => setView({ ...view, editing: !view.editing })}>{view.editing ? 'Done' : 'Change my plate'}</button>
          {plate && <button className="link" onClick={() => setView({ ...view, plate: undefined })}>Undo my changes</button>}
        </div>
      </section>

      {meal.toBuy.length > 0 && <p className="banner">You still need: <strong>{shopping(meal.toBuy)}</strong></p>}
      {!meal.fitsTime && <p className="banner">This takes longer than you asked for.</p>}
      {(understood?.declined ?? []).map((reason) => <p className="banner" key={reason}>{reason}</p>)}
      {understood && understood.unknownFoods.length > 0 && <p className="hint">No recipe uses {list(understood.unknownFoods)} yet.</p>}
      {leftOut.length > 0 && (
        <p className="hint">Left out {list(leftOut)}.{' '}
          <button className="link" onClick={() => update((s) => ({ ...s, profile: { ...s.profile, avoidAllergens: [...s.profile.avoidAllergens, ...newAllergens], avoidIngredients: [...s.profile.avoidIngredients, ...newFoods] } }))}>Always leave out</button>
        </p>
      )}
      {meals.length > 1 && <button className="outline" onClick={next}>Show me another meal</button>}

      {request.oneMeal && (
        <section>
          <h2>Your day</h2>
          <ul className="portions">
            {shake && <li><span>Morning shake<small>{shake.title}</small></span><span>~{about(shake.kcal, 5)} kcal<small>~{Math.round(shake.protein)} g protein</small></span></li>}
            <li><span>This meal<small>With its sides and sweet</small></span><span>~{about(meal.kcal, 5)} kcal<small>~{Math.round(meal.protein)} g protein</small></span></li>
            <li><strong>Together</strong><strong>~{about(meal.kcal + (shake?.kcal ?? 0), 5)} kcal<small>~{Math.round(meal.protein + (shake?.protein ?? 0))} g protein</small></strong></li>
          </ul>
          {day.short > 0 && <p className="hint">Your target is {day.day.toLocaleString('en')} kcal, about {day.short} more than this. Add a snack such as fruit and dahi, or a second shake.</p>}
          <a className="outline" href="#shake">See my shake</a>
          {state.profile.eating !== 'shake' && <button className="link back" onClick={() => update((s) => ({ ...s, profile: { ...s.profile, eating: 'shake' } }))}>Eat this way every day</button>}
        </section>
      )}

      <section>
        <h2>You need</h2>
        <Ingredients dish={main} />
      </section>
      <section>
        <h2>How to make it</h2>
        <Steps dish={main} />
      </section>
      {sides.map((side) => (
        <section key={side.recipe.id}>
          <p className="label">On the side</p>
          <h2>{side.title}</h2>
          <Ingredients dish={side} />
          <Steps dish={side} />
        </section>
      ))}
      <section className="sweet">
        <p className="label">And something sweet</p>
        <h2 aria-live="polite">{sweet.title}</h2>
        {sweet.recipe.about && <p>{sweet.recipe.about}</p>}
        <Ingredients dish={sweet} />
        <Steps dish={sweet} />
        {sweets.length > 1 && <button className="outline" onClick={() => setView({ ...view, sweet: (view.sweet + 1) % sweets.length })}>Another sweet</button>}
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
        <p className="hint">All numbers are estimates and include {sides.length > 0 ? 'the sides and the sweet' : 'the sweet'}. Weigh flour, dal and grains dry, and everything else raw unless it says boiled. Salt, spices, lemon, ginger, garlic, chilli, herbs and vinegar aren't listed; leave out any you don't eat.</p>
        {labels && <p className="hint">{labels}</p>}
      </details>
    </>
  );
}
