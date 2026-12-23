import { ingredient } from '../data/ingredients';
import { CUISINES, MAINS, SWEETS } from '../data/recipes';
import type { EnergyResult } from '../engine/energy';
import { HOUSE_RULES } from '../engine/foodRules';
import type { Allergen, AppState, Profile } from '../types';
import { Chip, Choice, FoodSearch, NumberField } from './parts';
import { useState } from 'react';

interface Props {
  state: AppState;
  energy: EnergyResult;
  update: (change: (s: AppState) => AppState) => void;
  onDone: () => void;
}

const ALLERGENS: [Allergen, string][] = [['dairy', 'Dairy'], ['gluten', 'Gluten'], ['nuts', 'Nuts'], ['soy', 'Soy']];
const toggled = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export function ProfileScreen({ state, energy, update, onDone }: Props) {
  const p = state.profile;
  const [avoidNote, setAvoidNote] = useState('');
  const set = (change: Partial<Profile>) => update((s) => ({ ...s, profile: { ...s.profile, ...change } }));
  // A changed body or goal means the suggested meal size should apply again.
  const setBody = (change: Partial<Profile>) => update((s) => ({ ...s, mealKcal: null, profile: { ...s.profile, ...change } }));
  const hidden = [...MAINS, ...SWEETS].filter((r) => state.feedback[r.id]?.verdict === 'no').length;

  return (
    <>
      <header>
        <h1>Your food profile</h1>
        <p>Every recipe is sized and picked for you. Changes save by themselves.</p>
      </header>

      <section className="rules">
        <h2>Always true here</h2>
        <ul>{HOUSE_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      </section>

      <section>
        <h2>About you</h2>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" value={p.name} maxLength={40} autoComplete="given-name" onChange={(e) => set({ name: e.target.value })} />
        </div>
        <div className="grid3">
          <NumberField label="Age" unit="years" value={p.age} min={10} max={110} onChange={(age) => setBody({ age })} />
          <NumberField label="Height" unit="cm" value={p.heightCm} min={120} max={230} onChange={(heightCm) => setBody({ heightCm })} />
          <NumberField label="Weight" unit="kg" value={p.weightKg} min={30} max={300} onChange={(weightKg) => setBody({ weightKg })} />
        </div>
        <Choice label="Sex, for the calorie formula" value={p.sex} onChange={(sex) => setBody({ sex })}
          options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }, { value: 'unspecified', label: 'Rather not say' }]} />
        <Choice label="A usual day" value={p.activity} onChange={(activity) => setBody({ activity })}
          options={[{ value: 'low', label: 'Mostly sitting' }, { value: 'light', label: 'Exercise 1–3 days a week' }, { value: 'moderate', label: 'Exercise 3–5 days a week' }, { value: 'high', label: 'Hard exercise most days' }]} />
      </section>

      <section>
        <h2>Your goal</h2>
        <Choice label="Goal" hideLabel value={p.goal} onChange={(goal) => setBody({ goal })}
          options={[{ value: 'lose', label: 'Lose weight' }, { value: 'maintain', label: 'Stay steady' }, { value: 'gain', label: 'Gain weight' }]} />
        {p.goal === 'lose' && (
          <div className="grid2">
            <NumberField label="Goal weight" unit="kg" value={p.goalWeightKg} min={30} max={300} onChange={(goalWeightKg) => setBody({ goalWeightKg })} />
            <div className="field">
              <label htmlFor="by">By (optional)</label>
              <input id="by" type="date" value={p.goalDate} onChange={(e) => setBody({ goalDate: e.target.value })} />
            </div>
          </div>
        )}
        <Choice label="Meals a day" value={p.mealsPerDay} onChange={(mealsPerDay) => setBody({ mealsPerDay })}
          options={[2, 3, 4].map((n) => ({ value: n, label: String(n) }))} />
        <div className="note" aria-live="polite">
          {energy.status === 'missing' && <p>Add your age, height and weight to get a calorie target. You can also skip this and set calories for each meal.</p>}
          {energy.status === 'unsupported' && <p>{energy.message}</p>}
          {energy.status === 'ok' && (
            <>
              <p><strong>About {energy.plan.dailyTarget.toLocaleString('en')} kcal a day</strong>, so about {energy.plan.mealTarget} kcal a meal. You burn roughly {energy.plan.burn.toLocaleString('en')}.</p>
              {energy.plan.notes.map((n) => <p key={n}>{n}</p>)}
              <p>This is an estimate; your weekly weigh-in is the real check. If you are pregnant or have a condition such as diabetes, ask your doctor first.</p>
            </>
          )}
        </div>
      </section>

      <section>
        <h2>How you like to cook</h2>
        <Choice label="Usual cooking time" value={p.usualTime} onChange={(usualTime) => update((s) => ({ ...s, timeMode: null, profile: { ...s.profile, usualTime } }))}
          options={[{ value: 'quick', label: 'Quick', sub: '10–15 min' }, { value: 'relaxed', label: 'Relaxed', sub: 'about 30 min' }, { value: 'new', label: 'Something new', sub: 'surprise me' }]} />
        <div role="group" aria-label="Favourite cuisines">
          <p className="label">Favourite cuisines (none picked means any)</p>
          <div className="chips">{CUISINES.map((c) => <Chip key={c} on={p.cuisines.includes(c)} onClick={() => set({ cuisines: toggled(p.cuisines, c) })}>{c}</Chip>)}</div>
        </div>
      </section>

      <section>
        <h2>Foods to leave out</h2>
        <div className="chips" role="group" aria-label="Allergens">
          {ALLERGENS.map(([id, label]) => <Chip key={id} on={p.avoidAllergens.includes(id)} onClick={() => set({ avoidAllergens: toggled(p.avoidAllergens, id) })}>{label}</Chip>)}
        </div>
        <FoodSearch label="Anything else you don't eat" placeholder="e.g. mushrooms"
          onPick={(i) => { setAvoidNote(''); update((s) => ({ ...s, profile: { ...s.profile, avoidIngredients: [...new Set([...s.profile.avoidIngredients, i.id])] } })); }}
          onUnknown={(t) => setAvoidNote(`No recipe uses “${t}”, so there is nothing to leave out.`)} />
        <p className="hint" aria-live="polite">{avoidNote}</p>
        {p.avoidIngredients.length > 0 && (
          <div className="chips">
            {p.avoidIngredients.map((id) => (
              <button type="button" className="chip" aria-label={`Allow ${ingredient(id).name} again`} key={id} onClick={() => set({ avoidIngredients: toggled(p.avoidIngredients, id) })}>{ingredient(id).name} ✕</button>
            ))}
          </div>
        )}
        <p className="hint">For a serious allergy, always check packets yourself.</p>
        {hidden > 0 && (
          <p className="hint">
            {hidden} {hidden === 1 ? 'recipe is' : 'recipes are'} marked “Not for me”.{' '}
            <button className="link" onClick={() => update((s) => ({ ...s, feedback: Object.fromEntries(Object.entries(s.feedback).map(([id, f]) => [id, f.verdict === 'no' ? { cooked: f.cooked } : f])) }))}>Bring back</button>
          </p>
        )}
      </section>

      <button className="primary" onClick={onDone}>Go to my kitchen</button>
    </>
  );
}
