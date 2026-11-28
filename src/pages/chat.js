import { listConversations, getConversation, sendMessage, ME, MAX_MESSAGE_LENGTH } from '../data/chat.js';
import { escapeHTML as e, chatStamp } from '../lib/format.js';

const capitalize = (text) => text.charAt(0).toLocaleUpperCase('pl') + text.slice(1);
const subtitle = (person) => `${capitalize(person.occupation)} · ${person.city}`;
const face = (person, className) => person.avatar
    ? `<img class="avatar ${className}" src="${e(person.avatar)}" alt="" width="64" height="64">`
    : `<span class="avatar avatar--initial ${className}" aria-hidden="true">${e(person.name[0])}</span>`;

function messageItem(message, person) {
    const mine = message.from === ME;
    return `<li class="message ${mine ? 'message--mine' : 'message--theirs'}">${mine ? '' : face(person, 'avatar--message')}<p class="message__bubble preserve-lines"><span class="visually-hidden">${mine ? 'Ty' : e(person.name)}: </span>${e(message.text)}</p></li>`;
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
          <ol class="message-list" id="message-list" role="log" aria-label="Wiadomości z ${e(person.name)}" tabindex="0">${thread.messages.map((message) => messageItem(message, person)).join('')}</ol>
          <form class="chat-compose" id="chat-form" autocomplete="off"><label class="visually-hidden" for="chat-message">Wiadomość</label><input id="chat-message" name="message" type="text" placeholder="Wiadomość" maxlength="${MAX_MESSAGE_LENGTH}" enterkeyhint="send"><button class="chat-send" type="submit">Wyślij</button></form>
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
    toBottom();
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const message = sendMessage(id, input.value);
        if (!message) { input.value = ''; return; }
        list.insertAdjacentHTML('beforeend', messageItem(message, person));
        const opened = root.querySelector('.chat-layout').dataset.view === 'chat';
        root.querySelector('#conversation-list').innerHTML = conversationItems(id, opened ? id : undefined);
        input.value = '';
        toBottom();
        input.focus();
    });
    return () => { };
}