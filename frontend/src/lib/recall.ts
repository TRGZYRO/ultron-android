/**
 * Searches the phone's saved chats, so Ultron can answer "did I ask you about X?" beyond the last few messages.
 * Pure: it only reads the chats it is given.
 */
import type { Chats } from './chats';

const STOP = new Set(
  'the a an and or to of for in on at is was did do i we you my me about what when that it with ask asked talk talked earlier before chat chats say said tell told remember search find look up check history conversation conversations'.split(' '),
);
const words = (s: string): string[] => s.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];

/** The phrase searched for, or null when the sentence isn't a search of the saved chats. */
export function searchPhrase(said: string): string | null {
  const t = said.trim().replace(/^(?:ultron[\s,.!]+)?(?:please\s+)?/i, '').replace(/[\s.!?]+$/, '');
  const m =
    t.match(/^(?:search|find|look (?:up|for)|check)\s+(?:in\s+|through\s+)?(?:my |our |the |all )?(?:old |saved )?(?:chats?|history|conversations?)\s*(?:for |about )?(.{2,100})$/i) ||
    t.match(/^(?:search|find|look (?:up|for)|check) (?:for |about )?(.{2,100}?) in (?:my |our |the )?(?:old |saved )?(?:chats?|history|conversations?)$/i) ||
    t.match(/^(?:did i|did we|have i|have we|when did (?:i|we)|what did (?:i|we))\s+(?:ask|tell|say|talk|discuss|mention)\s+(?:you\s+)?(?:about\s+|on\s+|to\s+)?(.{2,100})$/i);
  return m ? m[1].trim() : null;
}

export type Found = { ts: number; question: string; answer: string };

/** Earlier questions that mention the words, newest first, with the answer that followed. */
export function searchChats(all: Chats, phrase: string, limit = 5): Found[] {
  const terms = [...new Set(words(phrase).filter((w) => !STOP.has(w)))];
  if (!terms.length) return [];
  const need = Math.max(1, Math.ceil(terms.length * 0.6));
  const found: Found[] = [];
  for (const chat of all.list) {
    chat.lines.forEach((line, i) => {
      if (line.role !== 'user') return;
      const have = new Set(words(line.text));
      if (terms.filter((t) => have.has(t)).length < need) return;
      const reply = chat.lines[i + 1]?.role === 'ultron' ? chat.lines[i + 1].text : '';
      found.push({ ts: line.ts, question: line.text, answer: reply });
    });
  }
  return found.sort((a, b) => b.ts - a.ts).slice(0, limit);
}

const day = (ts: number): string => new Date(ts * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/** The reply for a search of the saved chats, or null when the sentence isn't one. */
export function recallCommand(said: string, all: Chats): string | null {
  const phrase = searchPhrase(said);
  if (!phrase) return null;
  const hits = searchChats(all, phrase);
  if (!hits.length) return `I found nothing about “${phrase}” in your saved chats.`;
  return `Found ${hits.length} earlier question${hits.length === 1 ? '' : 's'}: ${hits
    .map((h) => `${day(h.ts)}, you asked “${h.question.slice(0, 80)}”${h.answer ? ` and I said “${h.answer.slice(0, 120)}”` : ''}`)
    .join('; ')}.`;
}
