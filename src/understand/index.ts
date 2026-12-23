import { buildPrompt, checkReply } from './claude';
import type { Understanding } from './types';
import { readWords } from './words';

export type { Understanding } from './types';

interface Sample {
  json(input: string, options: { modelTier: 'quick'; signal: AbortSignal }): Promise<unknown>;
}

/** After one of these, asking again in this visit can't work. */
const PERMANENT = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
let claudeOff = false;

/** What the plain reader found that must hold even if Claude misses it. */
export function merge(words: Understanding, claude: Understanding): Understanding {
  const avoid = [...new Set([...claude.avoid, ...words.avoid.filter((id) => !claude.have.includes(id))])];
  return {
    ...claude,
    avoid,
    have: claude.have.filter((id) => !avoid.includes(id)),
    avoidAllergens: [...new Set([...claude.avoidAllergens, ...words.avoidAllergens])],
    kcal: words.kcal ?? claude.kcal,
    maxMinutes: words.maxMinutes ?? claude.maxMinutes,
    declined: [...new Set([...words.declined, ...claude.declined])],
  };
}

/**
 * Understand a sentence. Plain lists are read instantly on the device; anything else goes
 * to Claude when the app runs inside claude.ai. If that fails or is stopped, the
 * plain reading is used, so the person always gets a meal.
 */
export async function understand(input: string, signal: AbortSignal): Promise<{ result: Understanding; usedClaude: boolean }> {
  const { understood, complete } = readWords(input);
  const plain = { result: understood, usedClaude: false };
  if (complete || claudeOff || !window.claude?.use) return plain;
  const stopped = new Promise<null>((resolve) => signal.addEventListener('abort', () => resolve(null), { once: true }));
  try {
    const sample = (await Promise.race([window.claude.use('sample'), stopped])) as Sample | null;
    if (!sample || signal.aborted) return plain;
    const reply = await sample.json(buildPrompt(input), { modelTier: 'quick', signal });
    return { result: merge(understood, checkReply(reply)), usedClaude: true };
  } catch (error) {
    if (PERMANENT.includes((error as { code?: string } | null)?.code ?? '')) claudeOff = true;
    return plain;
  }
}
