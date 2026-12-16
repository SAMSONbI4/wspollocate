import express from 'express';
import { listingsRouter } from './routes/listings.js';
import { chatRouter } from './routes/chat.js';
import { attachLive } from './live.js';

const app = express();
app.use(express.json());
const PORT = 3000;
app.use('/api/listings', listingsRouter);
app.use('/api/conversations', chatRouter);

app.use('/src', express.static('src'));
app.use('/assets', express.static('assets'));
app.get('/', (req, res) => res.sendFile('index.html', { root: '.' }));

// app.listen returns the HTTP server; WebSocket attaches to the same one
const server = app.listen(PORT, () => {
  console.log(`Serwer działa: http://localhost:${PORT}`);
});
attachLive(server);
