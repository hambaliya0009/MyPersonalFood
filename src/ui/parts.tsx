import { useId, useState, type ReactNode } from 'react';
import { exactIngredient, searchIngredients } from '../engine/search';
import type { Ingredient } from '../types';

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" className="chip" aria-pressed={on} onClick={onClick}>{children}</button>;
}

interface Option<T> { value: T; label: string; sub?: string }

export function Choice<T extends string | number>({ label, hideLabel, options, value, onChange }: {
  label: string; hideLabel?: boolean; options: Option<T>[]; value: T; onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="choice-group">
      {!hideLabel && <p className="label">{label}</p>}
      <div className="choices">
        {options.map((o) => (
          <button type="button" key={o.value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}{o.sub && <small>{o.sub}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function NumberField({ label, unit, value, min, max, onChange }: {
  label: string; unit: string; value: number | null; min: number; max: number; onChange: (value: number | null) => void;
}) {
  const id = useId();
  const [text, setText] = useState(value === null ? '' : String(value));
  const [touched, setTouched] = useState(false);
  const wrong = touched && text !== '' && !(value !== null && value >= min && value <= max);
  return (
    <div className="field">
      <label htmlFor={id}>{label} ({unit})</label>
      <input id={id} inputMode="decimal" autoComplete="off" value={text} aria-invalid={wrong}
        aria-describedby={wrong ? `${id}-e` : undefined}
        onBlur={() => setTouched(true)}
        onChange={(e) => {
          setText(e.target.value);
          const cleaned = e.target.value.replace(',', '.').trim();
          onChange(/^\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : null);
        }} />
      {wrong && <p className="error" id={`${id}-e`}>{min} to {max}</p>}
    </div>
  );
}

/** Type a food; pick a match, or press Add. `onUnknown` gets text that matches nothing. */
export function FoodSearch({ label, placeholder, onPick, onUnknown }: {
  label: string; placeholder: string; onPick: (i: Ingredient) => void; onUnknown: (text: string) => void;
}) {
  const id = useId();
  const [text, setText] = useState('');
  const matches = searchIngredients(text);
  const pick = (i: Ingredient) => { onPick(i); setText(''); };
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      // "tomato, onion, dahi" adds all three.
      for (const part of text.split(/[,\n]/).map((t) => t.trim()).filter(Boolean)) {
        const found = exactIngredient(part);
        if (found) onPick(found); else onUnknown(part);
      }
      setText('');
    }}>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="row">
        <input id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} autoComplete="off" maxLength={300} />
        <button className="small-primary">Add</button>
      </div>
      {matches.length > 0 && (
        <div className="chips" aria-label="Matches" role="group">
          {matches.map((i) => <button type="button" className="chip match" key={i.id} onClick={() => pick(i)}>+ {i.name}</button>)}
        </div>
      )}
    </form>
  );
}
