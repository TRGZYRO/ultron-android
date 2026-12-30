/**
 * The pure part of the intent check: the rules the AI gets and how its answer is read. No app code here, so it can be tested alone.
 */
export const KINDS = ['question', 'task', 'memory', 'macro', 'chat'] as const;
export type Kind = (typeof KINDS)[number];

export const INTENT_RULES =
  'You sort what the user just said into exactly one kind. Reply with only this JSON and nothing else: {"kind": "question" | "task" | "memory" | "macro" | "chat"}. ' +
  'question: they want information or an answer (what, why, how, who, is it, can you explain, weather, news, time). ' +
  'task: they want the phone to do something now (open an app, call, play music, set an alarm or timer, send, turn something on or off). ' +
  'memory: they want something remembered or forgotten, a search of their earlier chats (did I ask you about…), or the list of recent steps (show my workflow). macro: they want a macro created, listed, run or deleted. ' +
  'chat: a greeting, thanks or small talk. If you are not sure, answer "question".';

export function parseIntent(raw: string): { kind: Kind } | null {
  const m = raw.match(/\{[\s\S]*?\}/);
  if (!m) return null;
  try {
    const kind = JSON.parse(m[0])?.kind;
    return (KINDS as readonly string[]).includes(kind) ? { kind } : null;
  } catch {
    return null;
  }
}

