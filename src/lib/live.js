// One shared WebSocket connection for the whole app.
// The server pushes events ({ type: 'message' | 'read', ... }); pages subscribe with onLive().
const listeners = new Set();
let socket = null;

function connect() {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  socket = new WebSocket(`${protocol}://${location.host}/ws`);
  socket.addEventListener('message', (event) => {
    let data;
    try { data = JSON.parse(event.data); } catch { return; } // ignore broken messages
    listeners.forEach((listener) => listener(data));
  });
  // Server restarted or network dropped -> try again in 3 s
  socket.addEventListener('close', () => setTimeout(connect, 3000));
}

export function startLive() {
  if (!socket) connect();
}

// Subscribe; returns a function that unsubscribes (use it in page cleanup)
export function onLive(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
