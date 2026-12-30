/**
 * Lets the AI decide whether something the user just said is worth keeping forever.
 * The AI answers with JSON; anything that isn't clean JSON is ignored, so a confused answer saves nothing.
 */
export const JUDGE_RULES =
  'You decide whether one thing the user just said is worth keeping in a long-term memory of them. ' +
  'Reply with only this JSON and nothing else: {"save": true or false, "memory": "one short sentence about the user, in the user\'s language"}. ' +
  'Save only lasting facts about the user: preferences and likes, routines, goals, important people in their life and how they relate, ' +
  'and anything they clearly want kept. Do not save questions, one-off requests, small talk, news or facts about the world, ' +
  'or anything secret such as passwords, codes, card or account numbers, or health details. If in doubt, save false.';

export type Judgement = { save: boolean; memory: string };

export function parseJudgement(raw: string): Judgement | null {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const j = JSON.parse(m[0]);
    if (typeof j?.save !== 'boolean') return null;
    const memory = typeof j.memory === 'string' ? j.memory.trim() : '';
    return { save: j.save && memory.length > 0, memory: memory.slice(0, 200) };
  } catch {
    return null;
  }
}
