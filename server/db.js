import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

export const db = new DatabaseSync('server/data/wspollocate.db');

// Create tables once (IF NOT EXISTS = safe to run on every start).
db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS listings (
    id            TEXT PRIMARY KEY,
    title         TEXT NOT NULL,
    cardTitle     TEXT NOT NULL,
    district      TEXT NOT NULL,
    city          TEXT NOT NULL DEFAULT 'Kraków',
    area          REAL NOT NULL,
    rent          INTEGER NOT NULL,
    fees          INTEGER NOT NULL DEFAULT 0,
    deposit       INTEGER,
    priceUnit     TEXT NOT NULL DEFAULT 'miesiąc',
    availableFrom TEXT NOT NULL,
    authorId      TEXT NOT NULL DEFAULT 'anna',
    description   TEXT NOT NULL,
    expectations  TEXT NOT NULL DEFAULT '',
    contact       TEXT NOT NULL DEFAULT '',
    photos        TEXT NOT NULL DEFAULT '[]',   -- JSON array as text
    createdAt     TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- One conversation = "me" + one other person (id = personId for now, no login yet)
  CREATE TABLE IF NOT EXISTS conversations (
    id        TEXT PRIMARY KEY,
    personId  TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS messages (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    conversationId TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender         TEXT NOT NULL,              -- 'me' or the other person's id
    text           TEXT NOT NULL,
    sentAt         TEXT NOT NULL,
    read           INTEGER NOT NULL DEFAULT 0  -- SQLite has no boolean: 0/1
  );
`);

// First start: copy the demo listings from the old JSON file into the table.
const { count } = db.prepare('SELECT COUNT(*) AS count FROM listings').get();
if (count === 0) {
  const seed = JSON.parse(readFileSync('server/data/listings.json', 'utf-8'));
  const insert = db.prepare(`
    INSERT INTO listings (id, title, cardTitle, district, city, area, rent, fees, deposit,
      priceUnit, availableFrom, authorId, description, expectations, contact, photos)
    VALUES (:id, :title, :cardTitle, :district, :city, :area, :rent, :fees, :deposit,
      :priceUnit, :availableFrom, :authorId, :description, :expectations, :contact, :photos)`);
  for (const item of seed) {
    insert.run({
      id: item.id,
      title: item.title ?? `Pokój · ${item.district}`,
      cardTitle: item.cardTitle ?? item.title ?? `Pokój · ${item.district}`,
      district: item.district,
      city: item.city ?? 'Kraków',
      area: Number(item.area),
      rent: Number(item.rent),
      fees: Number(item.fees) || 0,
      deposit: Number(item.deposit) || Number(item.rent),
      priceUnit: item.priceUnit ?? 'miesiąc',
      availableFrom: item.availableFrom,
      authorId: item.authorId ?? 'anna',
      description: item.description ?? '',
      expectations: item.expectations ?? '',
      contact: item.contact ?? '',
      photos: JSON.stringify(item.photos ?? []),
    });
  }
  console.log(`Baza: dodano ${seed.length} ogłoszeń z listings.json`);
}

// First start: demo conversations from chat.json.
const { chats } = db.prepare('SELECT COUNT(*) AS chats FROM conversations').get();
if (chats === 0) {
  const seed = JSON.parse(readFileSync('server/data/chat.json', 'utf-8'));
  const addConversation = db.prepare('INSERT INTO conversations (id, personId) VALUES (?, ?)');
  const addMessage = db.prepare('INSERT INTO messages (conversationId, sender, text, sentAt, read) VALUES (?, ?, ?, ?, ?)');
  for (const conversation of seed) {
    addConversation.run(conversation.id, conversation.personId);
    for (const m of conversation.messages) addMessage.run(conversation.id, m.from, m.text, m.sentAt, m.read ? 1 : 0);
  }
  console.log(`Baza: dodano ${seed.length} rozmowy z chat.json`);
}
