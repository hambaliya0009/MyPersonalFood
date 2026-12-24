import { useEffect, useRef, useState } from 'react';
import { MEAL_MAX, MEAL_MIN, mealSizes, planEnergy } from '../engine/energy';
import type { MealRequest } from '../engine/suggest';
import { useAppState } from '../storage/useAppState';
import type { Understanding } from '../understand';
import { KitchenScreen } from './KitchenScreen';
import { MeScreen } from './MeScreen';
import { RecipeScreen } from './RecipeScreen';

type Screen = 'kitchen' | 'recipe' | 'me';
const TABS: [Screen, string][] = [['kitchen', 'Cook'], ['me', 'Me']];

/** The screen is kept in the URL hash so the phone's back button works. */
function useScreen() {
  const read = () => location.hash.slice(1);
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const onChange = () => setHash(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return [hash, (screen: Screen) => { location.hash = screen; }] as const;
}

export function App() {
  const { state, status, update, retryLoad, retrySave } = useAppState();
  const [hash, go] = useScreen();
  const [words, setWords] = useState('');
  const [found, setFound] = useState<{ request: MealRequest; understood: Understanding | null } | null>(null);
  const main = useRef<HTMLElement>(null);

  let screen: Screen = 'kitchen';
  if (hash === 'me') screen = 'me';
  if (hash === 'recipe' && found) screen = 'recipe';

  const shown = useRef(screen);
  useEffect(() => {
    if (shown.current === screen) return;
    shown.current = screen;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [screen]);

  if (status === 'loading') return <main className="center" role="status">Opening your kitchen…</main>;
  if (status === 'failed') {
    return (
      <main className="center">
        <h1>Couldn't open your saved data</h1>
        <p>Check your connection and that you are signed in. Nothing has been lost.</p>
        <button className="primary" onClick={retryLoad}>Try again</button>
      </main>
    );
  }

  const energy = planEnergy(state.profile);
  const sizes = mealSizes(energy);

  /** What the person said wins over the buttons, for this meal only. */
  const findMeal = (said: Understanding | null) => {
    const { profile } = state;
    const avoided = said?.avoid ?? [];
    const kitchen = [...new Set([...state.kitchen, ...(said?.have ?? [])])].filter((id) => !avoided.includes(id));
    update((s) => ({ ...s, kitchen }));
    // The foods are now in the kitchen list; keeping the text would add back any that are removed there.
    setWords('');
    setFound({
      understood: said,
      request: {
        kitchen,
        mealKcal: said?.kcal ? Math.min(MEAL_MAX, Math.max(MEAL_MIN, said.kcal)) : sizes[said?.size ?? state.mealSize],
        timeMode: said?.timeMode ?? state.timeMode,
        maxMinutes: said?.maxMinutes,
        wishedMains: said?.wishedMains,
        wishedSweets: said?.wishedSweets,
        asked: said?.asked,
        wants: said?.wants,
        profile: {
          cuisines: profile.cuisines,
          avoidAllergens: [...new Set([...profile.avoidAllergens, ...(said?.avoidAllergens ?? [])])],
          avoidIngredients: [...new Set([...profile.avoidIngredients, ...avoided])],
        },
        feedback: state.feedback,
      },
    });
    go('recipe');
  };

  return (
    <>
      <main ref={main} tabIndex={-1}>
        {status === 'unsaved' && (
          <p className="banner" role="alert">Your last change isn't saved yet. <button className="link" onClick={() => void retrySave()}>Save again</button></p>
        )}
        {screen === 'kitchen' && <KitchenScreen state={state} sizes={sizes} words={words} setWords={setWords} update={update} onFind={findMeal} />}
        {screen === 'recipe' && found && (
          <RecipeScreen request={found.request} understood={found.understood} state={state} update={update} onBack={() => go('kitchen')} />
        )}
        {screen === 'me' && <MeScreen state={state} energy={energy} update={update} />}
      </main>
      <nav aria-label="Main">
        {TABS.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={screen === id || (id === 'kitchen' && screen === 'recipe') ? 'page' : undefined}>{label}</a>
        ))}
      </nav>
    </>
  );
}
