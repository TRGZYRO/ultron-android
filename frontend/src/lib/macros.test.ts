import { beforeEach, expect, it, vi } from 'vitest';
import { findMacro, macroCommand, stepsOf } from './macros';

// Tests run in Node, which has no localStorage: keep a small stand-in.
const kept = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => kept.get(k) ?? null,
  setItem: (k: string, v: string) => void kept.set(k, String(v)),
  removeItem: (k: string) => void kept.delete(k),
  clear: () => kept.clear(),
});

beforeEach(() => kept.clear());

it('creates a macro from the spoken words and runs it by name', () => {
  const reply = macroCommand('ultron create a macro with word ultron new method and task is open youtube then search for money making method');
  expect(reply).toContain('saved with 2 steps');
  expect(findMacro('ultron new method')?.steps).toEqual(['open youtube', 'search for money making method']);
});

it('runs a macro by its last word too', () => {
  macroCommand('create macro with word ultron new method and task is open youtube');
  expect(findMacro('method')?.name).toBe('new method');
});

it('deletes a macro', () => {
  macroCommand('create macro with word ultron new method and task is open youtube');
  expect(macroCommand('delete macro new method')).toContain('deleted');
  expect(findMacro('new method')).toBeNull();
});

it('splits steps on then and commas', () => {
  expect(stepsOf('open maps, search cafes then call home')).toEqual(['open maps', 'search cafes', 'call home']);
});

it('leaves ordinary sentences alone', () => {
  expect(macroCommand('what time is it')).toBeNull();
});
