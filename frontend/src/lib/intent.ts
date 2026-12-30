/**
 * Before Ultron acts on anything, the AI says what the user wants: an answer, or something done.
 * Only a task, memory or macro may run a command. A question always goes to the AI.
 * When no AI answers in time, this returns null and the old rules decide, so nothing gets stuck.
 */
import { answer, routes as phoneRoutes, type AiKeys, type Route } from './brain';
import type { PhoneLink } from './phone';
import { INTENT_RULES, parseIntent, type Kind } from './intentRules';

export type { Kind };

/** The AI's label for this sentence, or null when no AI answers within the time limit. */
export async function classifyIntent(said: string, link: PhoneLink, keys: AiKeys): Promise<{ kind: Kind } | null> {
  const messages = [
    { role: 'system' as const, content: INTENT_RULES },
    { role: 'user' as const, content: said },
  ];
  const candidates: Route[] = phoneRoutes(link, keys, messages, null, false, { temperature: 0, max_tokens: 20 });
  const signal = AbortSignal.timeout(6_000);
  for (const route of candidates) {
    try {
      let raw = '';
      for await (const delta of answer(route, messages, null, signal)) raw += delta;
      const parsed = parseIntent(raw);
      if (parsed) return parsed;
    } catch {
      // try the next AI
    }
  }
  return null;
}
