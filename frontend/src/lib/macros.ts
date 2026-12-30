/**
 * Macros: a name you teach Ultron, and the steps it runs when you say that name.
 * "Create a macro with word ultron new method and task is open YouTube then search for money making method"
 * later: "ultron new method" (or just "method") runs each step, in order, as if you had said it.
 */
const KEY = 'ultron.phone.macros';
export type Macro = { name: string; steps: string[] };

const norm = (s: string): string => s.toLowerCase().replace(/[.!?,;:]+$/g, '').replace(/\s+/g, ' ').trim();
const MAX_MACROS = 30;
const MAX_STEPS = 10;

export function loadMacros(): Macro[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v)
      ? v.filter((m) => typeof m?.name === 'string' && Array.isArray(m.steps) && m.steps.every((x: unknown) => typeof x === 'string'))
      : [];
  } catch {
    return [];
  }
}
const saveMacros = (list: Macro[]) => localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_MACROS)));

/** The words after the wake word, without a leading "please" or "hey". */
const strip = (said: string): string =>
  said.trim().replace(/^(?:(?:hey|ok|okay)\s+)?(?:ultron[\s,.!]+)?(?:please\s+)?/i, '').replace(/[\s.!?]+$/, '');

/** Splits a task into steps at "then", "and then", commas and semicolons. */
export function stepsOf(task: string): string[] {
  return task
    .split(/\s*(?:,|;|\bthen\b|\band then\b)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, MAX_STEPS);
}

/** Create, list and delete macros. Returns the reply, or null when the sentence is something else. */
export function macroCommand(said: string): string | null {
  const text = strip(said);

  const create = text.match(
    /^(?:create|make|add|new|set up|save)\s+(?:a\s+|an\s+|new\s+)?macro\s+(?:called|named|with (?:the )?(?:word|name|trigger)\s+|for\s+)?(.{2,40}?)\s+(?:and\s+)?(?:task|tasks|steps?|do)\s*(?:is|are|:)?\s+(.{3,600})$/i,
  );
  if (create) {
    const name = norm(create[1].replace(/^ultron\s+/i, ''));
    const steps = stepsOf(create[2]);
    if (!name || !steps.length) return 'I need a name and at least one step for the macro.';
    const list = loadMacros().filter((m) => norm(m.name) !== name);
    saveMacros([...list, { name, steps }]);
    return `Macro “${name}” saved with ${steps.length} step${steps.length === 1 ? '' : 's'}. Say “ultron ${name}” to run it.`;
  }

  if (/^(?:list|show|what are) (?:my |the |all )?macros$/i.test(text)) {
    const list = loadMacros();
    return list.length
      ? `Your macros: ${list.map((m) => `“${m.name}” (${m.steps.join(', then ')})`).join('; ')}.`
      : 'You have no macros yet.';
  }

  if (/^(?:delete|remove|forget) all (?:my )?macros$/i.test(text)) {
    saveMacros([]);
    return 'Done. All macros deleted.';
  }

  const del = text.match(/^(?:delete|remove|forget) (?:the )?macro (.{2,40})$/i);
  if (del) {
    const name = norm(del[1].replace(/^ultron\s+/i, ''));
    const list = loadMacros();
    const left = list.filter((m) => norm(m.name) !== name);
    if (left.length === list.length) return `There is no macro called “${name}”.`;
    saveMacros(left);
    return `Macro “${name}” deleted.`;
  }

  return null;
}

/** The macro this sentence runs, or null. Matches its full name, or its last words ("method" for "new method"). */
export function findMacro(said: string): Macro | null {
  const t = norm(strip(said));
  if (!t) return null;
  const list = loadMacros();
  const exact = list.find((m) => norm(m.name) === t);
  if (exact) return exact;
  const n = t.split(' ').length;
  const hits = list.filter((m) => norm(m.name).split(' ').slice(-n).join(' ') === t);
  return hits.length === 1 ? hits[0] : null;
}
