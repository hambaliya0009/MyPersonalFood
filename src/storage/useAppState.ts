import { useCallback, useEffect, useRef, useState } from 'react';
import { initialState } from '../state';
import type { AppState } from '../types';
import { store } from './store';

const SAVE_DELAY_MS = 500;

export type Status = 'loading' | 'failed' | 'ready' | 'unsaved';

/** The person's saved data: loaded once, then saved shortly after each change, one write at a time. */
export function useAppState() {
  const [state, setState] = useState<AppState>(initialState);
  const [status, setStatus] = useState<Status>('loading');
  const pending = useRef<AppState | null>(null);
  const writing = useRef(false);
  const timer = useRef<number>(undefined);

  const load = useCallback(() => {
    setStatus('loading');
    store.load().then(
      (loaded) => { setState(loaded); setStatus('ready'); },
      () => setStatus('failed'),
    );
  }, []);
  useEffect(load, [load]);

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (writing.current || !pending.current) return;
    writing.current = true;
    try {
      while (pending.current) {
        const next: AppState = pending.current;
        pending.current = null;
        try {
          await store.save(next);
          setStatus('ready');
        } catch {
          pending.current ??= next;
          setStatus('unsaved');
          break;
        }
      }
    } finally {
      writing.current = false;
    }
  }, []);

  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') void flush(); };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [flush]);

  const latest = useRef(state);
  latest.current = state;
  const update = useCallback((change: (s: AppState) => AppState) => {
    const next = change(latest.current);
    latest.current = next;
    pending.current = next;
    setState(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), SAVE_DELAY_MS);
  }, [flush]);

  return { state, status, update, retryLoad: load, retrySave: flush };
}
