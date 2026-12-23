import { useEffect, useRef, useState } from 'react';
import { planEnergy } from '../engine/energy';
import type { MealRequest } from '../engine/suggest';
import { useAppState } from '../storage/useAppState';
import { KitchenScreen } from './KitchenScreen';
import { ProfileScreen } from './ProfileScreen';
import { RecipeScreen } from './RecipeScreen';

type Screen = 'kitchen' | 'recipe' | 'profile';
const TABS: [Screen, string][] = [['kitchen', 'Kitchen'], ['profile', 'Profile']];
const DEFAULT_MEAL_KCAL = 450;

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
  const [request, setRequest] = useState<MealRequest | null>(null);
  const main = useRef<HTMLElement>(null);

  let screen: Screen = state.onboarded ? 'kitchen' : 'profile';
  if (hash === 'kitchen' || hash === 'profile') screen = hash;
  if (hash === 'recipe') screen = request ? 'recipe' : 'kitchen';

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
  const mealKcal = state.mealKcal ?? (energy.status === 'ok' ? energy.plan.mealTarget : DEFAULT_MEAL_KCAL);
  const timeMode = state.timeMode ?? state.profile.usualTime;

  return (
    <>
      <main ref={main} tabIndex={-1}>
        {status === 'unsaved' && (
          <p className="banner" role="alert">Your last change isn't saved yet. <button className="link" onClick={() => void retrySave()}>Save again</button></p>
        )}
        {screen === 'profile' && (
          <ProfileScreen state={state} energy={energy} update={update}
            onDone={() => { update((s) => ({ ...s, onboarded: true })); go('kitchen'); }} />
        )}
        {screen === 'kitchen' && (
          <KitchenScreen state={state} mealKcal={mealKcal} timeMode={timeMode} update={update}
            onFind={() => {
              setRequest({ kitchen: state.kitchen, mealKcal, timeMode, profile: state.profile, feedback: state.feedback });
              go('recipe');
            }} />
        )}
        {screen === 'recipe' && request && (
          <RecipeScreen request={request} feedback={state.feedback} update={update} onBack={() => go('kitchen')} />
        )}
      </main>
      <nav aria-label="Main">
        {TABS.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={screen === id || (id === 'kitchen' && screen === 'recipe') ? 'page' : undefined}>{label}</a>
        ))}
      </nav>
    </>
  );
}
