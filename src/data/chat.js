import { profiles } from './profiles.js';

export const MAX_MESSAGE_LENGTH = 1000;
export const ME = 'me';

const conversations = [
    {
        id: 'anna', personId: 'anna',
        messages: [
            { id: 'anna-1', from: 'me', text: 'Czy pokój jest jeszcze wolny?', sentAt: '2026-11-27T14:28:00', read: true },
            { id: 'anna-2', from: 'anna', text: 'Cześć', sentAt: '2026-11-27T14:35:00' },
            { id: 'anna-3', from: 'anna', text: 'Tak, jest wolny od 12 grudnia.', sentAt: '2026-11-27T14:35:01' },
            { id: 'anna-4', from: 'me', text: 'Super, mogę przyjść obejrzeć w czwartek?', sentAt: '2026-12-02T09:10:00', read: true },
            { id: 'anna-5', from: 'anna', text: 'Jasne, o której?', sentAt: '2026-12-02T09:12:00' },
            { id: 'anna-6', from: 'me', text: '16:45', sentAt: '2026-12-02T09:12:32', read: false },
            { id: 'anna-7', from: 'me', text: 'Albo 17:00', sentAt: '2026-12-02T09:12:33', read: false },
        ],
    },
    {
        id: 'michal', personId: 'michal',
        messages: [
            { id: 'michal-1', from: 'michal', text: 'Cześć! Szukam pokoju od grudnia.', sentAt: '2026-11-26T18:05:00' },
            { id: 'michal-2', from: 'me', text: 'Cześć, pokój jest dostępny.', sentAt: '2026-11-26T18:20:00', read: true },
        ],
    },
];
let nextId = 1;

const drafts = new Map();

export const getDraft = (id) => drafts.get(id) ?? '';
export function setDraft(id, text) {
    if (text) drafts.set(id, text);
    else drafts.delete(id);
}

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
    const message = { id: `${id}-me-${nextId++}`, from: ME, text: clean, sentAt, read: false };
    conversation.messages.push(message);
    drafts.delete(id);
    return message;
}
export function markMineAsRead(id) {
    const conversation = conversations.find((item) => item.id === id);
    conversation?.messages.forEach((message) => { if (message.from === ME) message.read = true; });
}

// ---- Backend (API + WebSocket) ----
// true after conversations were loaded from the server; false = offline demo mode
export let chatOnline = false;

// Replace demo conversations with the ones from the database (same array, like listings)
export async function loadChatFromApi() {
    const response = await fetch('/api/conversations');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    conversations.splice(0, conversations.length, ...data);
    chatOnline = true;
}

// Add a message that came from the server; skip it if we already have it
// (the sender gets the same message twice: from fetch AND from WebSocket)
export function receiveMessage(conversationId, message) {
    const conversation = conversations.find((item) => item.id === conversationId);
    if (!conversation || conversation.messages.some((item) => item.id === message.id)) return false;
    conversation.messages.push(message);
    return true;
}

export async function sendMessageToApi(id, text) {
    const response = await fetch(`/api/conversations/${encodeURIComponent(id)}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const message = await response.json();
    receiveMessage(id, message);
    drafts.delete(id);
    return message;
}
