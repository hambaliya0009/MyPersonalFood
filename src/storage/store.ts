import type { AppState } from '../types';
import { restore } from '../state';
import { claudeStore } from './claudeStore';

/** Where one person's data lives. Swap in an implementation to add accounts and a server. */
export interface Store {
  /** Rejects when the saved data can't be reached, so the app never overwrites what it hasn't seen. */
  load(): Promise<AppState>;
  save(state: AppState): Promise<void>;
}

const KEY = 'my-personal-food';

const browserStore: Store = {
  async load() {
    const text = localStorage.getItem(KEY);
    return restore(text ? JSON.parse(text) : null);
  },
  async save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  },
};

export const store: Store = window.claude?.use ? claudeStore(window.claude.use) : browserStore;
