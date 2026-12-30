import { expect, it } from 'vitest';
import { parseIntent } from './intentRules';

it('reads a plain answer or chat', () => {
  expect(parseIntent('{"kind": "answer", "confidence": "high"}')).toEqual({ kind: 'answer' });
  expect(parseIntent('{"kind": "chat", "confidence": "high"}')).toEqual({ kind: 'chat' });
});

it('reads a confident command with its phrase', () => {
  expect(parseIntent('{"kind": "command", "say": "open calculator", "confidence": "high"}')).toEqual({ kind: 'command', say: 'open calculator' });
});

it('turns a low-confidence command into an answer, so Ultron asks first', () => {
  expect(parseIntent('{"kind": "command", "say": "set timer", "confidence": "low"}')).toEqual({ kind: 'answer' });
});

it('turns a decision without a confidence level into an answer', () => {
  expect(parseIntent('{"kind": "command", "say": "open calculator"}')).toEqual({ kind: 'answer' });
});

it('turns a command with no phrase into an answer', () => {
  expect(parseIntent('{"kind": "command", "confidence": "high"}')).toEqual({ kind: 'answer' });
});

it('turns a phrase that does not match its kind into an answer', () => {
  expect(parseIntent('{"kind": "remember", "say": "open calculator", "confidence": "high"}')).toEqual({ kind: 'answer' });
});

it('reads a decision that includes the meaning field', () => {
  expect(parseIntent('{"meaning": "wants a 5 minute timer", "kind": "command", "say": "set timer for 5 minutes", "confidence": "high"}')?.kind).toBe('command');
});

it('ignores unknown kinds and non-JSON', () => {
  expect(parseIntent('{"kind": "run it", "confidence": "high"}')).toBeNull();
  expect(parseIntent('it is a task')).toBeNull();
});
