import express from 'express';
import { listingsRouter } from './routes/listings.js';

const app = express();
app.use(express.json());
const PORT = 3000;
app.use('/api/listings', listingsRouter);

app.use('/src', express.static('src'));
app.use('/assets', express.static('assets'));
app.get('/', (req, res) => res.sendFile('index.html', { root: '.' }));

app.listen(PORT, () => {
  console.log(`Serwer działa: http://localhost:${PORT}`);
});