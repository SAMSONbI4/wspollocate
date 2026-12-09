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