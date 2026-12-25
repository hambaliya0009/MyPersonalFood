import { useEffect, useRef, useState } from 'react';
import { GROUPS, INGREDIENTS } from '../data/ingredients';
import type { DayPlan } from '../engine/energy';
import type { AppState, MealSize } from '../types';
import { understand, type Understanding } from '../understand';
import { Chip, Choice } from './parts';

interface Props {
  state: AppState;
  sizes: Record<MealSize, number>;
  /** Set for people who have a morning shake and one main meal. */
  day: DayPlan | null;
  words: string;
  setWords: (words: string) => void;
  update: (change: (s: AppState) => AppState) => void;
  onFind: (said: Understanding | null) => void;
}

export function KitchenScreen({ state, sizes, day, words, setWords, update, onFind }: Props) {
  const [thinking, setThinking] = useState<AbortController | null>(null);
  const running = useRef<AbortController | null>(null);
  const left = useRef(false);
  useEffect(() => {
    left.current = false;
    return () => { left.current = true; running.current?.abort(); };
  }, []);

  const toggle = (id: string) => update((s) => ({ ...s, kitchen: s.kitchen.includes(id) ? s.kitchen.filter((k) => k !== id) : [...s.kitchen, id] }));
  const kitchen = INGREDIENTS.filter((i) => state.kitchen.includes(i.id));
  const ready = words.trim() !== '' || kitchen.length > 0;

  const find = async () => {
    if (!words.trim()) return onFind(null);
    const control = new AbortController();
    running.current = control;
    setThinking(control);
    const { result } = await understand(words, control.signal);
    if (left.current) return;
    setThinking(null);
    onFind(result);
  };

  if (thinking) {
    return (
      <div className="center">
        <h1 role="status">Finding your meal…</h1>
        <p>“{words.trim()}”</p>
        <button className="link" onClick={() => thinking.abort()}>Too slow? Show me one now</button>
      </div>
    );
  }

  return (
    <form className="screen" onSubmit={(e) => { e.preventDefault(); if (ready) void find(); }}>
      {day && (
        <a className="day-shake" href="#shake">
          <span><strong>My morning shake</strong><small>~{day.shake} kcal, then one meal of ~{day.meal.toLocaleString('en')}</small></span>
          <span aria-hidden="true">›</span>
        </a>
      )}
      <h1><label htmlFor="words">What do you have, and what do you feel like?</label></h1>
      <textarea id="words" rows={3} maxLength={600} value={words} onChange={(e) => setWords(e.target.value)}
        placeholder="Palak, dahi, besan, something light. Or just: bajrana rotla and lapsi." />

      {kitchen.length > 0 && (
        <div className="group">
          <div className="row between">
            <h2>Already in your kitchen</h2>
            <button type="button" className="link" onClick={() => update((s) => ({ ...s, kitchen: [] }))}>Clear</button>
          </div>
          <div className="chips">
            {kitchen.map((i) => (
              <button type="button" className="chip have" key={i.id} aria-label={`Remove ${i.name}`} onClick={() => toggle(i.id)}>{i.name.split(' (')[0]} <span aria-hidden="true">✕</span></button>
            ))}
          </div>
        </div>
      )}

      <details className="picker">
        <summary>Or tap foods from a list</summary>
        {GROUPS.map((group) => (
          <div className="group" key={group}>
            <h2>{group}</h2>
            <div className="chips">
              {INGREDIENTS.filter((i) => i.group === group).map((i) => <Chip key={i.id} on={state.kitchen.includes(i.id)} onClick={() => toggle(i.id)}>{i.name}</Chip>)}
            </div>
          </div>
        ))}
      </details>

      {!day && <Choice label="How much do you want to eat?" value={state.mealSize} onChange={(mealSize) => update((s) => ({ ...s, mealSize }))}
        options={[{ value: 'light', label: 'Light', sub: `${sizes.light} kcal` }, { value: 'normal', label: 'Normal', sub: `${sizes.normal} kcal` }, { value: 'filling', label: 'Filling', sub: `${sizes.filling} kcal` }]} />}
      <Choice label="How much time do you have?" value={state.timeMode} onChange={(timeMode) => update((s) => ({ ...s, timeMode }))}
        options={[{ value: 'quick', label: 'Quick', sub: day ? '30 min' : '15 min' }, { value: 'relaxed', label: 'Some time', sub: day ? '50 min' : '30 min' }, { value: 'new', label: 'Surprise me', sub: 'try new' }]} />

      <button className="primary" disabled={!ready}>{day ? 'Find my one meal' : 'Find my meal'}</button>
      <p className="hint middle">No oil, no refined sugar, always with a sweet.</p>
    </form>
  );
}
