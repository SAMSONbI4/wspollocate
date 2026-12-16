import { listConversations, getConversation, sendMessage, markMineAsRead, getDraft, setDraft, ME, MAX_MESSAGE_LENGTH, chatOnline, sendMessageToApi, receiveMessage } from '../data/chat.js';
import { onLive } from '../lib/live.js';
import { escapeHTML as e, chatStamp, dayKey, dayLabel, messageTime } from '../lib/format.js';

const capitalize = (text) => text.charAt(0).toLocaleUpperCase('pl') + text.slice(1);
const subtitle = (person) => `${capitalize(person.occupation)} · ${person.city}`;
const face = (person, className) => person.avatar
    ? `<img class="avatar ${className}" src="${e(person.avatar)}" alt="" width="64" height="64">`
    : `<span class="avatar avatar--initial ${className}" aria-hidden="true">${e(person.name[0])}</span>`;
const GROUP_GAP_MS = 5 * 60 * 1000;
const sameGroup = (a, b) => Boolean(a && b)
    && a.from === b.from
    && dayKey(a.sentAt) === dayKey(b.sentAt)
    && new Date(b.sentAt) - new Date(a.sentAt) <= GROUP_GAP_MS;
function messageItem(message, person, { first = true, last = true } = {}) {
    const mine = message.from === ME;
    const classes = `message ${mine ? 'message--mine' : 'message--theirs'}${first ? '' : ' message--joined-prev'}${last ? '' : ' message--joined-next'}`;
    const avatar = mine ? '' : face(person, first ? 'avatar--message' : 'avatar--message avatar--ghost');
    const status = mine ? ` · <span class="message__status${message.read ? ' is-read' : ''}">${message.read ? 'Przeczytano' : 'Wysłano'}</span>` : '';
    const meta = last ? `<p class="message__meta"><time datetime="${e(message.sentAt)}">${e(messageTime(message.sentAt))}</time>${status}</p>` : '';
    return `<li class="${classes}">${avatar}<div class="message__content"><p class="message__bubble preserve-lines"><span class="visually-hidden">${mine ? 'Ty' : e(person.name)}: </span>${e(message.text)}</p>${meta}</div></li>`;
}
function messageItems(messages, person) {
    return messages.map((message, index) => {
        const previous = messages[index - 1];
        const next = messages[index + 1];
        const newDay = index === 0 || dayKey(previous.sentAt) !== dayKey(message.sentAt);
        const separator = newDay ? `<li class="message-day"><time datetime="${e(dayKey(message.sentAt))}">${e(dayLabel(message.sentAt))}</time></li>` : '';
        return separator + messageItem(message, person, { first: !sameGroup(previous, message), last: !sameGroup(message, next) });
    }).join('');
}
function conversationItems(selectedId, openedId) {
    return listConversations().map((conversation) => {
        const last = conversation.messages.at(-1);
        const stamp = chatStamp(last.sentAt);
        const preview = `${last.from === ME ? 'Ty: ' : ''}${last.text}`;
        return `<li><a class="conversation ${conversation.id === selectedId ? 'is-selected' : ''}" href="#/czat/${e(conversation.id)}" ${conversation.id === openedId ? 'aria-current="true"' : ''}>${face(conversation.person, 'avatar--list')}<span class="conversation__text"><strong>${e(conversation.person.name)}</strong><span class="conversation__preview">${e(preview)}</span></span><time class="conversation__time" datetime="${e(last.sentAt)}"><span>${e(stamp.date)}</span><span>${e(stamp.time)}</span></time></a></li>`;
    }).join('');
}

export function chatPage(activeId) {
    const opened = activeId ? getConversation(activeId) : null;
    const thread = opened ?? getConversation(listConversations()[0].id);
    const person = thread.person;
    return `<a class="back-link chat-back chat-back--profile" href="#/ogloszenia"><span aria-hidden="true">←</span> Ogłoszenia</a>
    <a class="back-link chat-back chat-back--list" href="#/czat"><span aria-hidden="true">←</span> Rozmowy</a>
    <h1>Porozmawiaj z innymi</h1>
    <div class="chat-layout" data-view="${opened ? 'chat' : 'list'}">
      <section class="chat-list" aria-labelledby="chat-list-title"><h2 id="chat-list-title">Rozmowy</h2><hr><ul class="conversation-list" id="conversation-list">${conversationItems(thread.id, opened?.id)}</ul></section>
      <section class="chat-thread" aria-label="Aktywna rozmowa" data-conversation="${e(thread.id)}">
        <header class="chat-thread__head"><h2 class="chat-thread__label">Aktywny czat:</h2><div class="chat-thread__person">${face(person, 'avatar--head')}<div><p class="chat-thread__name">${e(person.name)}</p><p class="small">${e(subtitle(person))}</p></div></div></header>
        <div class="chat-messages">
          <ol class="message-list" id="message-list" role="log" aria-label="Wiadomości z ${e(person.name)}" tabindex="0">${messageItems(thread.messages, person)}</ol>
          <form class="chat-compose" id="chat-form" autocomplete="off"><label class="visually-hidden" for="chat-message">Wiadomość</label><input id="chat-message" name="message" type="text" placeholder="Wiadomość" value="${e(getDraft(thread.id))}" maxlength="${MAX_MESSAGE_LENGTH}" enterkeyhint="send"><button class="chat-send" type="submit">Wyślij</button></form>
        </div>
      </section>
    </div>`;
}

export function bindChat(root) {
    const thread = root.querySelector('.chat-thread');
    const id = thread.dataset.conversation;
    const person = getConversation(id).person;
    const list = root.querySelector('#message-list');
    const form = root.querySelector('#chat-form');
    const input = root.querySelector('#chat-message');
    const toBottom = () => { list.scrollTop = list.scrollHeight; };
    let readTimer;
    const simulateRead = () => {
        clearTimeout(readTimer);
        readTimer = setTimeout(() => {
            markMineAsRead(id);
            const currentThread = root.querySelector('.chat-thread');
            const currentList = root.querySelector('#message-list');
            if (currentThread?.dataset.conversation !== id || !currentList) return;
            currentList.innerHTML = messageItems(getConversation(id).messages, person);
            currentList.scrollTop = currentList.scrollHeight;
        }, 2000);
    };
    toBottom();

    // Redraw the open thread and the conversation list from the current data
    const redraw = () => {
        list.innerHTML = messageItems(getConversation(id).messages, person);
        const opened = root.querySelector('.chat-layout').dataset.view === 'chat';
        root.querySelector('#conversation-list').innerHTML = conversationItems(id, opened ? id : undefined);
        toBottom();
    };

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const text = input.value;
        if (!text.trim()) { input.value = ''; setDraft(id, ''); return; }

        if (chatOnline) {
            // Online: save in the database; the server also pushes it to other tabs
            try {
                await sendMessageToApi(id, text);
            } catch (error) {
                console.warn('Nie udało się wysłać wiadomości.', error);
                return; // keep the text in the input so the user can retry
            }
        } else {
            // Offline demo (no backend): old local behaviour
            if (!sendMessage(id, text)) { input.value = ''; setDraft(id, ''); return; }
            simulateRead();
        }
        redraw();
        input.value = '';
        input.focus();
    });
    input.addEventListener('input', () => setDraft(id, input.value));

    // Live events from the server (WebSocket)
    const stopLive = onLive((event) => {
        if (event.type === 'message') receiveMessage(event.conversationId, event.message);
        if (event.type === 'read') markMineAsRead(event.conversationId);
        if (root.querySelector('.chat-thread')?.dataset.conversation === id) redraw();
    });

    return () => { clearTimeout(readTimer); stopLive(); };
}