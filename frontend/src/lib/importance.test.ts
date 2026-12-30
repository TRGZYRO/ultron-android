import { expect, it } from 'vitest';
import { parseJudgement } from './importance';

it('reads a clean judgement', () => {
  expect(parseJudgement('{"save": true, "memory": "Likes short answers"}')).toEqual({ save: true, memory: 'Likes short answers' });
});

it('finds JSON inside extra words', () => {
  expect(parseJudgement('Sure: {"save": false, "memory": ""}')?.save).toBe(false);
});

it('refuses to save an empty memory', () => {
  expect(parseJudgement('{"save": true, "memory": ""}')?.save).toBe(false);
});

it('ignores answers that are not JSON', () => {
  expect(parseJudgement('You should remember that')).toBeNull();
});
