// WebSocket: the server PUSHES events to every open browser tab.
import { WebSocketServer } from 'ws';

let wss = null;

// Share the port with Express: ws://localhost:3000/ws
export function attachLive(httpServer) {
  wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  wss.on('connection', () => console.log(`WebSocket: połączono (${wss.clients.size} kart)`));
}

// Send one event to all connected clients
export function broadcast(event) {
  const text = JSON.stringify(event);
  for (const client of wss?.clients ?? []) {
    if (client.readyState === 1) client.send(text); // 1 = OPEN
  }
}
