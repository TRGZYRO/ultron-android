/** A short running log of what Ultron did, kept across restarts, so it can answer "what did I ask earlier?" */
const KEY = 'ultron.phone.workflow';
type Step = { at: string; said: string; did: string };

const load = (): Step[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x?.said === 'string' && typeof x?.did === 'string') : [];
  } catch {
    return [];
  }
};

export function logStep(said: string, did: string): void {
  const steps = load();
  steps.push({ at: new Date().toISOString().slice(0, 16), said: said.slice(0, 120), did: did.replace(/\s+/g, ' ').slice(0, 120) });
  localStorage.setItem(KEY, JSON.stringify(steps.slice(-40)));
}

/** For the AI's rules: the last few steps. Used only when the user asks about earlier things. */
export function workflowNote(): string {
  const last = load().slice(-6);
  return last.length
    ? ` Earlier steps, oldest first, for answering questions about what happened before. Use them only if the user asks: ${last
        .map((s) => `${s.at} “${s.said}” → ${s.did}`)
        .join('; ')}.`
    : '';
}

const when = (at: string): string => at.replace('T', ' ');

/** "Show my workflow", "what did you do": the recent steps, readable in the chat. Null for anything else. */
export function workflowCommand(said: string): string | null {
  const t = said.trim().replace(/^(?:ultron[\s,.!]+)?(?:please\s+)?/i, '').replace(/[\s.!?]+$/, '');
  const asked =
    /^(?:show|list|see|view|open) (?:my |the |your |recent |earlier )?(?:workflow|steps|actions|log|history of (?:what you did|actions))$/i.test(t) ||
    /^what (?:did|have) you (?:do|done|been doing)(?: (?:before|earlier|so far|recently))?$/i.test(t);
  if (!asked) return null;
  const steps = load().slice(-15);
  if (!steps.length) return 'Nothing recorded yet.';
  return `Recent steps, oldest first: ${steps.map((s, i) => `${i + 1}) ${when(s.at)} “${s.said}” → ${s.did}`).join('; ')}.`;
}
