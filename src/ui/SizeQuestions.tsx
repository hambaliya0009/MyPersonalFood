import { useState, type ReactNode } from 'react';
import type { Profile } from '../types';
import { NumberField } from './parts';

interface Props {
  profile: Profile;
  set: (change: Partial<Profile>) => void;
  onDone: () => void;
}

interface Question { title: string; body: ReactNode; next?: boolean }

/** The calorie questions, one per screen. Answers save as they are given. */
export function SizeQuestions({ profile: p, set, onDone }: Props) {
  const [step, setStep] = useState(0);
  const forward = () => (step + 1 < questions.length ? setStep(step + 1) : onDone());

  const pick = <K extends 'goal' | 'activity' | 'sex'>(key: K, options: [Profile[K], string][]) => (
    <div className="stack">
      {options.map(([value, label]) => (
        <button key={String(value)} className="answer" aria-pressed={p[key] === value} onClick={() => { set({ [key]: value } as Partial<Profile>); forward(); }}>{label}</button>
      ))}
    </div>
  );

  const questions: Question[] = [
    { title: 'What is your goal?', body: pick('goal', [['lose', 'Lose weight'], ['maintain', 'Stay the same'], ['gain', 'Gain weight']]) },
    {
      title: 'Your age, height and weight?', next: true,
      body: (
        <div className="stack">
          <NumberField label="Age" unit="years" value={p.age} min={10} max={110} onChange={(age) => set({ age })} />
          <NumberField label="Height" unit="cm" value={p.heightCm} min={120} max={230} onChange={(heightCm) => set({ heightCm })} />
          <NumberField label="Weight" unit="kg" value={p.weightKg} min={30} max={300} onChange={(weightKg) => set({ weightKg })} />
        </div>
      ),
    },
    ...(p.goal === 'lose' ? [{
      title: 'What weight would you like to reach?', next: true,
      body: (
        <div className="stack">
          <NumberField label="Goal weight" unit="kg" value={p.goalWeightKg} min={30} max={300} onChange={(goalWeightKg) => set({ goalWeightKg })} />
          <div className="field">
            <label htmlFor="by">By when? (optional)</label>
            <input id="by" type="date" value={p.goalDate} onChange={(e) => set({ goalDate: e.target.value })} />
          </div>
        </div>
      ),
    }] : []),
    { title: 'Which formula fits your body?', body: pick('sex', [['female', 'Female'], ['male', 'Male'], ['unspecified', 'Rather not say']]) },
    { title: 'How active are you?', body: pick('activity', [['low', 'Mostly sitting'], ['light', 'Exercise 1–3 days a week'], ['moderate', 'Exercise 3–5 days a week'], ['high', 'Hard exercise most days']]) },
    { title: 'How many meals do you eat a day?', body: (
      <div className="stack">
        {([2, 3, 4] as const).map((n) => (
          <button key={n} className="answer" aria-pressed={p.eating === 'meals' && p.mealsPerDay === n} onClick={() => { set({ eating: 'meals', mealsPerDay: n }); forward(); }}>{n}</button>
        ))}
        {(p.age === null || p.age >= 18) && <button className="answer" aria-pressed={p.eating === 'shake'} onClick={() => { set({ eating: 'shake' }); forward(); }}>A morning shake and one meal</button>}
      </div>
    ) },
  ];
  const question = questions[step]!;

  return (
    <div className="screen" key={question.title}>
      <div className="row between">
        <button className="link" onClick={() => (step > 0 ? setStep(step - 1) : onDone())}>‹ Back</button>
        <span className="muted">{step + 1} of {questions.length}</span>
      </div>
      <h1 aria-live="polite">{question.title}</h1>
      {question.body}
      {question.next && <button className="primary" onClick={forward}>Next</button>}
    </div>
  );
}
