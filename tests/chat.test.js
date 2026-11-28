import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { listConversations, getConversation, sendMessage, MAX_MESSAGE_LENGTH } from '../src/data/chat.js';
import { chatPage } from '../src/pages/chat.js';
import { chatStamp } from '../src/lib/format.js';
import { site } from '../src/data/site.js';

test('chat is the fifth navigation item and its icon exists', () => {
  assert.equal(site.navigation.length, 5);
  assert.deepEqual(site.navigation.at(-1), { path: '/czat', label: 'Czat', icon: 'chat' });
  assert.ok(existsSync(new URL('../assets/figma/nav-chat.svg', import.meta.url)));
});
test('conversations are listed newest first', () => {
  assert.deepEqual(listConversations().map((item) => item.id), ['anna', 'michal']);
  assert.equal(getConversation('nie-ma'), null);
});
test('sending trims text, rejects empty or too long messages and updates the order', () => {
  assert.equal(sendMessage('anna', '   '), null);
  assert.equal(sendMessage('anna', 'x'.repeat(MAX_MESSAGE_LENGTH + 1)), null);
  assert.equal(sendMessage('nie-ma', 'cześć'), null);
  const message = sendMessage('michal', '  Cześć, pokój jest wolny.  ', new Date(2026, 10, 28, 9, 5, 0));
  assert.equal(message.text, 'Cześć, pokój jest wolny.');
  assert.equal(message.sentAt, '2026-11-28T09:05:00');
  assert.equal(getConversation('michal').messages.at(-1).id, message.id);
  assert.equal(listConversations()[0].id, 'michal');
});
test('date and time are shown like in the mockup', () => {
  assert.deepEqual(chatStamp('2026-11-27T14:28:00'), { date: '27 Lis', time: '14:28' });
});
test('phones show the list without an id and the conversation with one; desktop always has a thread', () => {
  assert.match(chatPage(), /data-view="list"[\s\S]*data-conversation="/);
  assert.match(chatPage('anna'), /data-view="chat"[\s\S]*data-conversation="anna"/);
  assert.match(chatPage('nie-ma'), /data-view="list"/);
  assert.match(chatPage('anna'), /aria-current="true"/);
  assert.doesNotMatch(chatPage(), /aria-current="true"/);
});
test('message text cannot become markup', () => {
  sendMessage('anna', '<img src=x onerror=alert(1)>');
  const html = chatPage('anna');
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
});