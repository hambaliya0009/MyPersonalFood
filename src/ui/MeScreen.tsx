import { useState } from 'react';
import { ingredient } from '../data/ingredients';
import { MAINS, REGIONS } from '../data/recipes';
import type { EnergyResult } from '../engine/energy';
import type { Allergen, AppState, Profile } from '../types';
import { SizeQuestions } from './SizeQuestions';
import { Chip, FoodSearch } from './parts';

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

  if (asking) return <SizeQuestions profile={p} set={set} onDone={() => { setAsking(false); window.scrollTo(0, 0); }} />;

  return (
    <>
      <h1>About me</h1>
      <p className="muted">Everything here is optional.</p>

      <section>
        <h2>My meal size</h2>
        {energy.status === 'ok' ? (
          <>
            <p><strong>About {energy.plan.mealTarget} kcal a meal</strong>, {energy.plan.dailyTarget.toLocaleString('en')} a day.</p>
            {energy.plan.notes.map((n) => <p key={n}>{n}</p>)}
            <p className="hint">This is an estimate. If you are pregnant or have a condition such as diabetes, ask your doctor first.</p>
          </>
        ) : (
          <p>{energy.status === 'unsupported' ? energy.message : 'Answer a few quick questions and every meal is sized for your goal.'}</p>
        )}
        <button className="outline" onClick={() => setAsking(true)}>{energy.status === 'missing' ? 'Size my meals' : 'Change my answers'}</button>
      </section>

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
