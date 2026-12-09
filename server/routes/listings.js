import { Router } from 'express';
import { getListings, getListing, createListing } from '../store.js';

export const listingsRouter = Router();

// GET /api/listings?district=&maxPrice=&availableBy=
listingsRouter.get('/', (req, res) => {
  res.json(getListings(req.query));
});

// GET /api/listings/:id
listingsRouter.get('/:id', (req, res) => {
  const listing = getListing(req.params.id);
  if (listing) res.json(listing);
  else res.status(404).json({ error: 'Nie znaleziono ogłoszenia.' });
});

// POST /api/listings
listingsRouter.post('/', (req, res) => {
  const listing = createListing(req.body);
  res.status(201).json(listing);
});