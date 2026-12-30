import { expect, it } from 'vitest';
import { afterWake, WAKE } from './wakeWord';

it('hears the wake word in Hindi script', () => {
  expect(WAKE.test('अल्ट्रॉन')).toBe(true);
  expect(afterWake('अल्ट्रॉन मौसम कैसा है')).toBe('मौसम कैसा है');
});

it('returns nothing when only the name was said', () => {
  expect(afterWake('Ultron')).toBe('');
  expect(afterWake('open ultron')).toBe('');
});

it('strips the name and keeps the question', () => {
  expect(afterWake('ultron, what time is it')).toBe('what time is it');
});

it('ignores speech without the name', () => {
  expect(WAKE.test('what is the weather')).toBe(false);
});
