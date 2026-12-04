import {Router} from 'express';
import {randomUUID} from 'node:crypto';
import { loadListings, saveListings } from '../store.js';

export const listingsRouter  = Router();

listingsRouter.post('/', async (req, res) => {
  const listings = await loadListings();
  const title = `Pokój · ${req.body.district}`;
  const defaults = { city: 'Kraków', priceUnit: 'miesiąc', photos: [], authorId: 'anna', title, cardTitle: title };
  const newListing = { ...defaults ,...req.body,  id: randomUUID() };
  listings.push(newListing);
  await saveListings(listings);
  res.status(201).json(newListing);
}); 

listingsRouter.get('/', async (req, res) => {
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

listingsRouter.get('/:id', async (req, res) => {
  const listings = await loadListings();
  const listing = listings.find(item => item.id === req.params.id);
  if (listing) {
    res.json(listing);
  }
  else {
    res.status(404).json({ error: "Nie znaleziono ogłoszenia." });
  }
});  