/**
 * Before Ultron acts on anything, the AI decides what the user wants and says it in the app's own words.
 * Only the app's known handlers can run, so the AI cannot trigger anything else.
 * When no AI answers in time, this returns null and the old rules decide, so nothing gets stuck.
 */
import { answer, routes as phoneRoutes, type AiKeys, type Route } from './brain';
import type { PhoneLink } from './phone';
import { INTENT_RULES, parseIntent, type Decision } from './intentRules';

export type { Decision, Kind } from './intentRules';

/**
 * The AI's decision for this sentence, or null when no AI answers within the time limit.
 * `context` is the phone state: time, language, recent turns and saved facts.
 */
export async function classifyIntent(said: string, context: string, link: PhoneLink, keys: AiKeys): Promise<Decision | null> {
  const messages = [
    { role: 'system' as const, content: INTENT_RULES },
    { role: 'user' as const, content: `Phone state:\n${context}\n\nLatest sentence from the user: "${said}"` },
  ];
  const candidates: Route[] = phoneRoutes(link, keys, messages, null, false, { temperature: 0, max_tokens: 200 });
  const signal = AbortSignal.timeout(10_000);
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
