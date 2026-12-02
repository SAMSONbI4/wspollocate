import express from 'express';
import { error } from 'node:console';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';


const app = express();
app.use(express.json());
const PORT = 3000;


async function loadListings() {
  const text = await readFile('server/data/listings.json', 'utf-8');
  return JSON.parse(text);
}

async function saveListings(listings) {
  const text = JSON.stringify(listings, null, 2);
  await writeFile('server/data/listings.json', text, 'utf-8')
}

app.post('/api/listings', async (req, res) => {
  const listings = await loadListings();
  const newListing = { ...req.body, id: randomUUID() };
  listings.push(newListing);
  await saveListings(listings);
  res.status(201).json(newListing);
});

app.get('/api/listings', async (req, res) => {
  let listings = await loadListings();
  const { district, maxPrice, availableBy } = req.query;

  if (district) {
    listings = listings.filter(item => item.district === district);
  }
  if (maxPrice) {
    listings = listings.filter(item => (item.rent + item.fees) <= Number(maxPrice));
  }
  if (availableBy) {
    listings = listings.filter(item => item.availableFrom <= availableBy);
  }
  res.json(listings);
});

app.get('/api/listings/:id', async (req, res) => {
  const listings = await loadListings();
  const listing = listings.find(item => item.id === req.params.id);
  if (listing) {
    res.json(listing);
  }
  else {
    res.status(404).json({ error: "Nie znaleziono ogłoszenia." });
  }
});

app.use('/src', express.static('src'));
app.use('/assets', express.static('assets'));
app.get('/', (req, res) => res.sendFile('index.html', { root: '.' }));

app.listen(PORT, () => {
  console.log(`Serwer działa: http://localhost:${PORT}`);
});