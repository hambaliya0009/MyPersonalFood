import { useState } from 'react';
import { ingredient } from '../data/ingredients';
import { MAINS, REGIONS } from '../data/recipes';
import { planShakeDay, type EnergyResult } from '../engine/energy';
import type { Allergen, AppState, Profile } from '../types';
import { SizeQuestions } from './SizeQuestions';
import { Chip, Choice, FoodSearch } from './parts';

interface Props {
  state: AppState;
  energy: EnergyResult;
  update: (change: (s: AppState) => AppState) => void;
}

const ALLERGENS: [Allergen, string][] = [['dairy', 'Dairy'], ['gluten', 'Gluten'], ['nuts', 'Nuts'], ['soy', 'Soy']];
const toggled = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export function MeScreen({ state, energy, update }: Props) {
  const p = state.profile;
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState('');
  const set = (change: Partial<Profile>) => update((s) => ({ ...s, profile: { ...s.profile, ...change } }));
  const hidden = MAINS.filter((r) => state.feedback[r.id]?.verdict === 'no').length;

  const shakeDay = energy.status !== 'unsupported' && p.eating === 'shake';
  const day = planShakeDay(energy);

  if (asking) return <SizeQuestions profile={p} set={set} onDone={() => { setAsking(false); window.scrollTo(0, 0); }} />;

  return (
    <>
      <h1>About me</h1>
      <p className="muted">Everything here is optional.</p>

      <section>
        <h2>My meal size</h2>
        {energy.status === 'ok' ? (
          <>
            {shakeDay
              ? <p><strong>About {energy.plan.dailyTarget.toLocaleString('en')} kcal a day</strong>, shared between your shake and your meal.</p>
              : <p><strong>About {energy.plan.mealTarget} kcal a meal</strong>, {energy.plan.dailyTarget.toLocaleString('en')} a day.</p>}
            {energy.plan.notes.map((n) => <p key={n}>{n}</p>)}
            <p className="hint">This is an estimate. If you are pregnant or have a condition such as diabetes, ask your doctor first.</p>
          </>
        ) : (
          <p>{energy.status === 'unsupported' ? energy.message : 'Answer a few quick questions and every meal is sized for your goal.'}</p>
        )}
        <button className="outline" onClick={() => setAsking(true)}>{energy.status === 'missing' ? 'Size my meals' : 'Change my answers'}</button>
      </section>

      {energy.status !== 'unsupported' && (
        <section>
          <h2>How I eat</h2>
          <Choice label="How I eat" hideLabel value={p.eating} onChange={(eating) => set({ eating })}
            options={[{ value: 'meals', label: 'Regular meals' }, { value: 'shake', label: 'Shake + one meal', sub: 'shake in the morning' }]} />
          {shakeDay && (
            <>
              <p>Morning shake <strong>~{day.shake} kcal</strong>, one main meal <strong>~{day.meal.toLocaleString('en')} kcal</strong>.</p>
              {day.short > 0 && <p>That is about {day.short} kcal under your target, because one meal can only hold so much. Add a snack or a second shake.</p>}
              {energy.status === 'missing' && <p className="hint">This uses {day.day.toLocaleString('en')} kcal a day until you size your meals above.</p>}
              <p className="hint">Long gaps between meals don't suit everyone. If you are pregnant, take medicine for diabetes or blood pressure, or have had an eating disorder, ask your doctor first.</p>
            </>
          )}
        </section>
      )}

      <section>
        <h2>Foods I don't eat</h2>
        <div className="chips" role="group" aria-label="Allergens">
          {ALLERGENS.map(([id, label]) => <Chip key={id} on={p.avoidAllergens.includes(id)} onClick={() => set({ avoidAllergens: toggled(p.avoidAllergens, id) })}>{label}</Chip>)}
          {p.avoidIngredients.map((id) => (
            <button type="button" className="chip have" aria-label={`Allow ${ingredient(id).name} again`} key={id} onClick={() => set({ avoidIngredients: toggled(p.avoidIngredients, id) })}>{ingredient(id).name} <span aria-hidden="true">✕</span></button>
          ))}
        </div>
        <FoodSearch label="Add another food" placeholder="e.g. mushrooms"
          onPick={(i) => { setNote(''); update((s) => ({ ...s, profile: { ...s.profile, avoidIngredients: [...new Set([...s.profile.avoidIngredients, i.id])] } })); }}
          onUnknown={(t) => setNote(`No recipe uses “${t}”, so there is nothing to leave out.`)} />
        <p className="hint" aria-live="polite">{note || 'For a serious allergy, always check packets yourself.'}</p>
      </section>

      <section>
        <h2>Food I love</h2>
        {REGIONS.map(([region, cuisines]) => (
          <div className="group" key={region} role="group" aria-label={region}>
            <p className="label">{region}</p>
            <div className="chips">{cuisines.map((c) => <Chip key={c} on={p.cuisines.includes(c)} onClick={() => set({ cuisines: toggled(p.cuisines, c) })}>{c}</Chip>)}</div>
          </div>
        ))}
        {hidden > 0 && (
          <p className="hint">
            You said “Not for me” to {hidden} {hidden === 1 ? 'meal' : 'meals'}.{' '}
            <button className="link" onClick={() => update((s) => ({ ...s, feedback: Object.fromEntries(Object.entries(s.feedback).map(([id, f]) => [id, f.verdict === 'no' ? { cooked: f.cooked } : f])) }))}>Bring back</button>
          </p>
        )}
      </section>
    </>
  );
}
