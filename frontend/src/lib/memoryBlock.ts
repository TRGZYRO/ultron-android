/**
 * The memory block the AI reads before every input: permanent memory, old saved chats, and this session.
 * Pure: it only formats what it is given, so it can be tested alone.
 */
import type { Chats } from './chats';

export type Turn = { role: string; content: string };

const cut = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n)}…` : s);
const who = (role: string): string => (role === 'user' ? 'User' : 'Ultron');

export function formatMemoryBlock(opts: { facts: string[]; chats: Chats; currentChatId: string; session: Turn[] }): string {
  const facts = opts.facts.slice(-80);
  const factText = facts.length ? facts.map((f, i) => `${i + 1}. ${cut(f, 200)}`).join('\n') : '(none)';

  // Old chats: the latest lines from every saved chat except the one that is open now.
  let old = opts.chats.list
    .filter((c) => c.id !== opts.currentChatId)
    .flatMap((c) => c.lines.map((l) => ({ ts: l.ts, role: l.role, text: l.text })))
    .sort((a, b) => a.ts - b.ts)
    .map((l) => `${who(l.role)}: ${cut(l.text, 160)}`);
  let oldText = '';
  for (let i = old.length - 1; i >= 0; i--) {
    const next = old[i] + (oldText ? '\n' + oldText : '');
    if (next.length > 3000) break;
    oldText = next;
  }

  const session = opts.session.slice(-12).map((t) => `${who(t.role)}: ${cut(t.content, 200)}`).join('\n');

  const parts = [
    `PERMANENT MEMORY (facts saved about the user, newest last):\n${factText}`,
    `OLD CONVERSATION (saved chats from before this session, oldest first):\n${oldText || '(none)'}`,
  ];
  if (session) parts.push(`THIS SESSION (latest turns, oldest first):\n${session}`);
  return parts.join('\n\n');
}
