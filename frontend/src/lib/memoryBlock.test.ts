import { expect, it } from 'vitest';
import { formatMemoryBlock } from './memoryBlock';

const chats = {
  open: 'now',
  clearedAt: 0,
  list: [
    { id: 'old', title: 'Old', lines: [
      { ts: 100, role: 'user', text: 'what is the best money making method' },
      { ts: 101, role: 'ultron', text: 'Freelance writing is a common start.' },
    ] },
    { id: 'now', title: 'Now', lines: [{ ts: 200, role: 'user', text: 'this chat is excluded from old conversation' }] },
  ],
} as never;

it('shows permanent memory, old chats and this session', () => {
  const block = formatMemoryBlock({
    facts: ['name is Utkarsh', 'likes short answers'],
    chats,
    currentChatId: 'now',
    session: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'hello' }],
  });
  expect(block).toContain('PERMANENT MEMORY');
  expect(block).toContain('1. name is Utkarsh');
  expect(block).toContain('User: what is the best money making method');
  expect(block).not.toContain('excluded from old conversation');
  expect(block).toContain('THIS SESSION');
  expect(block).toContain('Ultron: hello');
});

it('says none when nothing is saved', () => {
  const block = formatMemoryBlock({ facts: [], chats: { open: 'x', clearedAt: 0, list: [] } as never, currentChatId: 'x', session: [] });
  expect(block).toContain('(none)');
  expect(block).not.toContain('THIS SESSION');
});
