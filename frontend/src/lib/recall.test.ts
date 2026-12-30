import { expect, it } from 'vitest';
import { recallCommand, searchPhrase } from './recall';
import type { Chats } from './chats';

const chats: Chats = {
  open: 'main',
  clearedAt: 0,
  list: [
    { id: 'main', title: 'Main chat', lines: [
      { ts: 1000, role: 'user', text: 'what is the best money making method' },
      { ts: 1001, role: 'ultron', text: 'Freelance writing is a common start.' },
    ] },
    { id: 'c2', title: 'Other', lines: [
      { ts: 2000, role: 'user', text: 'how do I cook rice' },
      { ts: 2001, role: 'ultron', text: 'Rinse it, then simmer.' },
    ] },
  ],
};

it('recognises a search of saved chats', () => {
  expect(searchPhrase('did I ask you about money making')).toBe('money making');
  expect(searchPhrase('search my chats for rice')).toBe('rice');
  expect(searchPhrase('what is the weather')).toBeNull();
});

it('finds an earlier question with its answer', () => {
  const reply = recallCommand('did I ask you about money making', chats) ?? '';
  expect(reply).toContain('money making method');
  expect(reply).toContain('Freelance writing');
});

it('says so when nothing matches', () => {
  expect(recallCommand('search my chats for submarines', chats)).toContain('found nothing');
});
