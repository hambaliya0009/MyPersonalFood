import { useState } from 'react';
import { GROUPS, INGREDIENTS } from '../data/ingredients';
import { MEAL_MAX, MEAL_MIN } from '../engine/energy';
import { whyNotAllowed } from '../engine/foodRules';
import type { AppState, TimeMode } from '../types';
import { Chip, Choice, FoodSearch } from './parts';

interface Props {
  state: AppState;
  mealKcal: number;
  timeMode: TimeMode;
  update: (change: (s: AppState) => AppState) => void;
  onFind: () => void;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 12) return 'Good morning';
  return hour >= 12 && hour < 17 ? 'Good afternoon' : 'Good evening';
}

export function KitchenScreen({ state, mealKcal, timeMode, update, onFind }: Props) {
  const [notes, setNotes] = useState<string[]>([]);
  // Decided once, so the group doesn't close when the first food is ticked.
  const [startedEmpty] = useState(state.kitchen.length === 0);
  const has = (id: string) => state.kitchen.includes(id);
  const toggle = (id: string) => update((s) => ({ ...s, kitchen: s.kitchen.includes(id) ? s.kitchen.filter((k) => k !== id) : [...s.kitchen, id] }));
  const name = state.profile.name.trim();

  const addUnknown = (text: string) => {
    const reason = whyNotAllowed(text);
    setNotes((n) => [...n, reason ? `${text}: ${reason}` : `“${text}” is on your list, but no recipe uses it yet.`].slice(-3));
    if (!reason) update((s) => ({ ...s, unknownItems: [...new Set([...s.unknownItems, text])] }));
  };

  const count = state.kitchen.length;
  return (
    <>
      <header>
        <p>{greeting()}{name && `, ${name}`}</p>
        <h1>What's in your kitchen?</h1>
      </header>

      <section>
        <FoodSearch label="Type what you have" placeholder="e.g. methi, tomato, dahi"
          onPick={(i) => { setNotes([]); if (!has(i.id)) update((s) => ({ ...s, kitchen: [...new Set([...s.kitchen, i.id])] })); }}
          onUnknown={addUnknown} />
        <div aria-live="polite">{notes.map((n) => <p className="hint" key={n}>{n}</p>)}</div>

        {(count > 0 || state.unknownItems.length > 0) && (
          <div>
            <div className="row between">
              <p className="label">You have {count} {count === 1 ? 'item' : 'items'}</p>
              <button className="link" onClick={() => update((s) => ({ ...s, kitchen: [], unknownItems: [] }))}>Clear all</button>
            </div>
            <div className="chips">
              {INGREDIENTS.filter((i) => has(i.id)).map((i) => <Chip key={i.id} on onClick={() => toggle(i.id)}>{i.name} <span aria-hidden="true">✕</span></Chip>)}
              {state.unknownItems.map((t) => (
                <button type="button" className="chip unknown" key={t} aria-label={`Remove ${t}`} onClick={() => update((s) => ({ ...s, unknownItems: s.unknownItems.filter((x) => x !== t) }))}>{t} ✕</button>
              ))}
            </div>
          </div>
        )}

        <div className="groups">
          {GROUPS.map((group, index) => (
            <details key={group} open={index === 0 && startedEmpty}>
              <summary>{group}</summary>
              <div className="chips">
                {INGREDIENTS.filter((i) => i.group === group).map((i) => <Chip key={i.id} on={has(i.id)} onClick={() => toggle(i.id)}>{i.name}</Chip>)}
              </div>
            </details>
          ))}
        </div>
        <p className="hint">Salt, dry spices, lemon, ginger, garlic, green chilli, herbs and vinegar are assumed. Leave out any you don't eat.</p>
      </section>

      <section>
        <div className="row between">
          <h2><label htmlFor="kcal">Calories for this meal</label></h2>
          <output htmlFor="kcal" className="big">{mealKcal} kcal</output>
        </div>
        <input id="kcal" type="range" min={MEAL_MIN} max={MEAL_MAX} step={25} value={mealKcal}
          onChange={(e) => { const value = Number(e.target.value); update((s) => ({ ...s, mealKcal: value })); }} />
        <Choice label="Quick picks" hideLabel value={mealKcal} onChange={(value) => update((s) => ({ ...s, mealKcal: value }))}
          options={[300, 450, 600].map((v) => ({ value: v, label: `${v} kcal` }))} />
        <p className="hint">Your sweet is counted inside this.</p>
      </section>

      <section>
        <h2>How much time today?</h2>
        <Choice label="Time" hideLabel value={timeMode} onChange={(value) => update((s) => ({ ...s, timeMode: value }))}
          options={[{ value: 'quick', label: 'Quick', sub: '10–15 min' }, { value: 'relaxed', label: 'Relaxed', sub: 'about 30 min' }, { value: 'new', label: 'Something new', sub: 'surprise me' }]} />
      </section>

      <button className="primary" disabled={count === 0} onClick={onFind}>{count === 0 ? 'Add something you have first' : 'Find my best recipe'}</button>
    </>
  );
}
