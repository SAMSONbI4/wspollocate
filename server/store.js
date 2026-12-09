import { randomUUID } from 'node:crypto';
import { db } from './db.js';

// A row from SQLite -> the object shape the frontend expects.
const toListing = (row) => row && { ...row, photos: JSON.parse(row.photos) };

export function getListings({ district, maxPrice, availableBy } = {}) {
  // Build WHERE step by step. Values go as parameters (?), never glued into the SQL text.
  const where = [];
  const params = [];
  if (district) { where.push('district = ?'); params.push(district); }
  if (maxPrice) { where.push('rent + fees <= ?'); params.push(Number(maxPrice)); }
  if (availableBy) { where.push('availableFrom <= ?'); params.push(availableBy); }

  const sql = `SELECT * FROM listings ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY createdAt`;
  return db.prepare(sql).all(...params).map(toListing);
}

export function getListing(id) {
  return toListing(db.prepare('SELECT * FROM listings WHERE id = ?').get(id));
}

export function createListing(data) {
  const title = data.title || `Pokój · ${data.district}`;
  const listing = {
    id: randomUUID(),
    title,
    cardTitle: data.cardTitle || title,
    district: data.district,
    city: data.city || 'Kraków',
    area: Number(data.area),
    rent: Number(data.rent),
    fees: Number(data.fees) || 0,
    deposit: Number(data.deposit) || Number(data.rent), // default: deposit = one month's rent
    priceUnit: data.priceUnit || 'miesiąc',
    availableFrom: data.availableFrom,
    authorId: data.authorId || 'anna',
    description: data.description,
    expectations: data.expectations || '',
    contact: data.contact || '',
    photos: JSON.stringify(Array.isArray(data.photos) ? data.photos : []),
  };
  db.prepare(`
    INSERT INTO listings (id, title, cardTitle, district, city, area, rent, fees, deposit,
      priceUnit, availableFrom, authorId, description, expectations, contact, photos)
    VALUES (:id, :title, :cardTitle, :district, :city, :area, :rent, :fees, :deposit,
      :priceUnit, :availableFrom, :authorId, :description, :expectations, :contact, :photos)`).run(listing);
  return getListing(listing.id);
}