import {readFile, writeFile} from 'node:fs/promises';

export async function loadListings() {
    const text = await readFile('server/data/listings.json', 'utf-8');
    return JSON.parse(text);};

export async function saveListings(listings) {
    const text = JSON.stringify(listings, null, 2);
    await writeFile('server/data/listings.json', text, 'utf-8');
  }