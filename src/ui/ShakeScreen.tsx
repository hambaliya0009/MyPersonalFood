import type { DayPlan } from '../engine/energy';
import { shakeOptions } from '../engine/suggest';
import type { AppState } from '../types';
import type { Understanding } from '../understand';
import { about, Ingredients, labelNote, shopping, Steps } from './dish';

interface Props {
  kcal: number;
  day: DayPlan;
  adult: boolean;
  /** Set when the shake was asked for in words. */
  understood: Understanding | null;
  state: AppState;
  update: (change: (s: AppState) => AppState) => void;
  onBack: () => void;
}

/** The shake chosen before, if it can still be made. */
export const pickShake = <T extends { recipe: { id: string } }>(shakes: T[], id?: string): T | undefined =>
  shakes.find((s) => s.recipe.id === id) ?? shakes[0];

export function ShakeScreen({ kcal, day, adult, understood, state, update, onBack }: Props) {
  const { profile, kitchen } = state;
  const wants = understood?.wants ?? [];
  const shakes = shakeOptions({
    kitchen, wants,
    profile: {
      ...profile,
      avoidAllergens: [...profile.avoidAllergens, ...(understood?.avoidAllergens ?? [])],
      avoidIngredients: [...profile.avoidIngredients, ...(understood?.avoid ?? [])],
    },
  }, kcal);
  // A fruit asked for by name wins over the usual choice, until another shake is picked.
  const named = wants.length > 0 && !shakes.some((s) => s.recipe.id === state.shakeId && s.portions.some((p) => wants.includes(p.ingredient.id)));
  const shake = pickShake(shakes, named ? undefined : state.shakeId);
  const back = <button className="link back" onClick={onBack}>‹ Back</button>;

  if (!shake) return <>{back}<h1>No shake fits yet</h1><p>Every shake here uses a food you leave out. You can change that under Me.</p></>;

  const next = () => {
    const after = shakes[(shakes.indexOf(shake) + 1) % shakes.length]!;
    update((s) => ({ ...s, shakeId: after.recipe.id }));
    window.scrollTo(0, 0);
  };
  const labels = labelNote(shake.portions);

  return (
    <>
      {back}
      <section className="hero">
        <h1>{shake.title}</h1>
        {shake.recipe.about && <p className="about">{shake.recipe.about}</p>}
        <p>{shake.recipe.minutes} minutes · for one</p>
        <dl>
          <div><dt>Calories</dt><dd>~{about(shake.kcal, 5)}</dd></div>
          <div><dt>Protein</dt><dd>~{Math.round(shake.protein)} g</dd></div>
          <div><dt>Glass</dt><dd>~{about(shake.plateGrams, 10)} g</dd></div>
        </dl>
      </section>

      {(understood?.declined ?? []).map((reason) => <p className="banner" key={reason}>{reason}</p>)}
      {shake.toBuy.length > 0 && <p className="banner">You still need: <strong>{shopping(shake.toBuy)}</strong></p>}
      {shakes.length > 1 && <button className="outline" onClick={next}>Show me another shake</button>}

      <section>
        <h2>You need</h2>
        <Ingredients dish={shake} />
      </section>
      <section>
        <h2>How to make it</h2>
        <Steps dish={shake} />
        <p className="hint">The fruit is your sweet part. Have unsweetened protein powder? Add it to your kitchen and it goes in too.</p>
      </section>

      {adult && profile.eating === 'shake' && (
        <section>
          <h2>Later today</h2>
          <p>One main meal of about {day.meal.toLocaleString('en')} kcal, with sides and a sweet.</p>
          <a className="outline" href="#kitchen">Find my one meal</a>
        </section>
      )}
      {adult && profile.eating !== 'shake' && (
        <section>
          <h2>Shake and one meal?</h2>
          <p>Have a shake every morning and one main meal later. The app shares your day’s calories between them.</p>
          <button className="outline" onClick={() => update((s) => ({ ...s, profile: { ...s.profile, eating: 'shake' } }))}>Eat this way every day</button>
        </section>
      )}
      <p className="hint">All numbers are estimates.{labels && ` ${labels}`}</p>
    </>
  );
}
