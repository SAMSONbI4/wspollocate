// All SQL for the chat lives here.
import { db } from './db.js';

export const MAX_MESSAGE_LENGTH = 1000;

// Local time in the same format the frontend uses: 2026-12-09T13:24:05
function nowLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// DB row -> frontend shape ({ from, read: true/false })
const toMessage = (row) => ({ id: row.id, from: row.sender, text: row.text, sentAt: row.sentAt, read: row.read === 1 });

function messagesOf(conversationId) {
  return db.prepare('SELECT * FROM messages WHERE conversationId = ? ORDER BY sentAt, id').all(conversationId).map(toMessage);
}

export function listConversations() {
  return db.prepare('SELECT id, personId FROM conversations').all()
    .map((c) => ({ ...c, messages: messagesOf(c.id) }));
}

export function getConversation(id) {
  const c = db.prepare('SELECT id, personId FROM conversations WHERE id = ?').get(id);
  return c ? { ...c, messages: messagesOf(c.id) } : null;
}

export function addMessage(conversationId, sender, text) {
  const result = db.prepare('INSERT INTO messages (conversationId, sender, text, sentAt) VALUES (?, ?, ?, ?)')
    .run(conversationId, sender, text, nowLocal());
  // lastInsertRowid = the id SQLite just generated (AUTOINCREMENT)
  return toMessage(db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid));
}

// The other person has seen all my messages
export function markMineAsRead(conversationId) {
  db.prepare("UPDATE messages SET read = 1 WHERE conversationId = ? AND sender = 'me'").run(conversationId);
}
