import { expect, it } from 'vitest';
import { parseIntent } from './intentRules';

it('reads a clean label', () => {
  expect(parseIntent('{"kind": "question"}')).toEqual({ kind: 'question' });
  expect(parseIntent('{"kind": "task"}')).toEqual({ kind: 'task' });
});

it('reads a label inside extra words', () => {
  expect(parseIntent('Answer: {"kind": "macro"}')).toEqual({ kind: 'macro' });
});

it('ignores unknown labels and non-JSON', () => {
  expect(parseIntent('{"kind": "run it"}')).toBeNull();
  expect(parseIntent('it is a task')).toBeNull();
});
