import { restore } from '../state';
import type { Store } from './store';

/*
 * Used when the app is published as a claude.ai artifact: data goes to that artifact's
 * database under data/users/<id>, which only that signed-in person can read.
 */
interface Snapshot { exists: boolean; data(): unknown; metadata?: { fromCache?: boolean } }
interface Doc { get(): Promise<Snapshot>; set(data: unknown): Promise<unknown> }
interface Db { doc(path: string): Doc }
interface User { id(): Promise<string | null> }
type Use = (name: string) => Promise<unknown>;

declare global {
  interface Window { claude?: { use?: Use } }
}

const TIMEOUT_MS = 15_000;

function withTimeout<T>(work: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out')), TIMEOUT_MS);
    work.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

export function claudeStore(use: Use): Store {
  const open = async (): Promise<Doc> => {
    const [db, user] = (await Promise.all([use('db'), use('user')])) as [Db | null, User | null];
    const id = await user?.id();
    if (!db || !id) throw new Error('Storage is not available');
    return db.doc(`data/users/${id}/app`);
  };
  return {
    load: () =>
      withTimeout(
        open().then(async (doc) => {
          const snap = await doc.get();
          if (!snap.exists && snap.metadata?.fromCache) throw new Error('Offline');
          return restore(snap.exists ? structuredClone(snap.data()) : null);
        }),
      ),
    save: async (state) => {
      await (await open()).set(state);
    },
  };
}
