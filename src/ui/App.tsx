import { useEffect, useRef, useState } from 'react';
import { MEAL_MAX, MEAL_MIN, mealSizes, ONE_MEAL_MAX, oneMealSize, PLAIN_SHAKE, planEnergy, planShakeDay } from '../engine/energy';
import type { MealRequest } from '../engine/suggest';
import { useAppState } from '../storage/useAppState';
import type { Understanding } from '../understand';
import { KitchenScreen } from './KitchenScreen';
import { MeScreen } from './MeScreen';
import { firstView, RecipeScreen, type MealView } from './RecipeScreen';
import { ShakeScreen } from './ShakeScreen';

type Screen = 'kitchen' | 'recipe' | 'shake' | 'me';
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
  const [found, setFound] = useState<{ request: MealRequest | null; understood: Understanding | null } | null>(null);
  const [view, setView] = useState<MealView>(firstView);
  const main = useRef<HTMLElement>(null);

  let screen: Screen = 'kitchen';
  if (hash === 'me') screen = 'me';
  if (hash === 'shake') screen = 'shake';
  if (hash === 'recipe' && found?.request) screen = 'recipe';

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
  // Calorie plans here are for adults, so the one-meal day is too.
  const adult = energy.status !== 'unsupported';
  const shakeDay = adult && state.profile.eating === 'shake';
  const day = planShakeDay(energy);

  /** What the person said wins over the buttons, for this meal only. */
  const findMeal = (said: Understanding | null) => {
    const { profile } = state;
    const avoided = said?.avoid ?? [];
    const kitchen = [...new Set([...state.kitchen, ...(said?.have ?? [])])].filter((id) => !avoided.includes(id));
    update((s) => ({ ...s, kitchen }));
    // The foods are now in the kitchen list; keeping the text would add back any that are removed there.
    setWords('');
    setView(firstView);
    if (said?.shake && !said.oneMeal) {
      setFound({ request: null, understood: said });
      return go('shake');
    }
    const oneMeal = shakeDay || (adult && said?.oneMeal === true);
    const limit = oneMeal ? ONE_MEAL_MAX : MEAL_MAX;
    const usual = oneMeal ? oneMealSize(day, said?.size) : sizes[said?.size ?? state.mealSize];
    setFound({
      understood: said,
      request: {
        oneMeal,
        kitchen,
        mealKcal: said?.kcal ? Math.min(limit, Math.max(MEAL_MIN, said.kcal)) : usual,
        timeMode: said?.timeMode ?? state.timeMode,
        maxMinutes: said?.maxMinutes,
        wishedMains: said?.wishedMains,
        wishedSweets: said?.wishedSweets,
        asked: said?.asked,
        wants: said?.wants,
        named: said?.have,
        leftovers: said?.leftovers,
        prefer: said?.prefer,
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
        {screen === 'kitchen' && <KitchenScreen state={state} sizes={sizes} day={shakeDay ? day : null} words={words} setWords={setWords} update={update} onFind={findMeal} />}
        {screen === 'recipe' && found?.request && (
          <RecipeScreen view={view} setView={setView} request={found.request} day={day} understood={found.understood} state={state} update={update} onBack={() => go('kitchen')} />
        )}
        {screen === 'shake' && (
          <ShakeScreen kcal={shakeDay ? day.shake : PLAIN_SHAKE} day={day} adult={adult} understood={found?.understood?.shake ? found.understood : null}
            state={state} update={update} onBack={() => go('kitchen')} />
        )}
        {screen === 'me' && <MeScreen state={state} energy={energy} update={update} />}
      </main>
      <nav aria-label="Main">
        {TABS.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={screen === id || (id === 'kitchen' && screen !== 'me') ? 'page' : undefined}>{label}</a>
        ))}
      </nav>
    </>
  );
}
