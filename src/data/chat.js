import { profiles } from './profiles.js';

export const MAX_MESSAGE_LENGTH = 1000;
export const ME = 'me';

const conversations = [
    {
        id: 'anna', personId: 'anna',
        messages: [{ id: 'anna-1', from: 'anna', text: 'Czy pokój jest jeszcze wolny?', sentAt: '2026-11-27T14:28:00' }],
    },
    {
        id: 'michal', personId: 'michal',
        messages: [{ id: 'michal-1', from: 'michal', text: 'Cześć! Szukam pokoju od grudnia.', sentAt: '2026-11-26T18:05:00' }],
    },
];
let nextId = 1;

const lastMessage = (conversation) => conversation.messages.at(-1);
const withPerson = (conversation) => ({ ...conversation, person: profiles[conversation.personId], messages: [...conversation.messages] });

export function listConversations() {
    return conversations
        .map(withPerson)
        .sort((a, b) => lastMessage(b).sentAt.localeCompare(lastMessage(a).sentAt));
}
export function getConversation(id) {
    const found = conversations.find((conversation) => conversation.id === id);
    return found ? withPerson(found) : null;
}
export function sendMessage(id, text, now = new Date()) {
    const conversation = conversations.find((item) => item.id === id);
    const clean = String(text ?? '').trim();
    if (!conversation || !clean || clean.length > MAX_MESSAGE_LENGTH) return null;
    const pad = (n) => String(n).padStart(2, '0');
    const sentAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const message = { id: `${id}-me-${nextId++}`, from: ME, text: clean, sentAt };
    conversation.messages.push(message);
    return message;
}