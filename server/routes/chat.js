import { Router } from 'express';
import { listConversations, getConversation, addMessage, markMineAsRead, MAX_MESSAGE_LENGTH } from '../chat-store.js';
import { broadcast } from '../live.js';

export const chatRouter = Router();

// GET /api/conversations -> all conversations with messages
chatRouter.get('/', (req, res) => {
  res.json(listConversations());
});

// POST /api/conversations/:id/messages  { text }
chatRouter.post('/:id/messages', (req, res) => {
  const conversation = getConversation(req.params.id);
  if (!conversation) return res.status(404).json({ error: 'Nie znaleziono rozmowy.' });

  const text = String(req.body?.text ?? '').trim();
  if (!text || text.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({ error: `Wiadomość musi mieć od 1 do ${MAX_MESSAGE_LENGTH} znaków.` });
  }

  const message = addMessage(conversation.id, 'me', text);
  broadcast({ type: 'message', conversationId: conversation.id, message }); // every tab gets it live
  res.status(201).json(message);

  demoReply(conversation); // no login yet -> the other side answers automatically
});

// DEMO: 2 s later the other person "reads" and replies. Shows the push in action.
function demoReply(conversation) {
  setTimeout(() => {
    markMineAsRead(conversation.id);
    broadcast({ type: 'read', conversationId: conversation.id });
    const reply = addMessage(conversation.id, conversation.personId, 'Dzięki za wiadomość! Odpiszę wkrótce.');
    broadcast({ type: 'message', conversationId: conversation.id, message: reply });
  }, 2000);
}
