// Relay multiplayer Game Avatar (opsional, untuk jalan di server sendiri).
// Jalankan:  node server-avatar.js        (port 3001, ganti dengan PORT=xxxx)
// Lalu buka: editor/avatar.html?server=ws://localhost:3001
// Tanpa server ini pun halaman avatar tetap multiplayer lewat broker
// MQTT publik (mode online bawaan). Server ini hanya meneruskan pesan
// JSON antar pemain (posisi, animasi, chat) — tidak menyimpan apa pun.
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT || 3001);
const wss = new WebSocketServer({ port: PORT });
const clients = new Set();

wss.on('connection', ws => {
  clients.add(ws);
  console.log(`[avatar] pemain masuk (total ${clients.size})`);
  ws.on('message', data => {
    const text = String(data).slice(0, 2000);
    for (const c of clients) {
      if (c !== ws && c.readyState === 1) c.send(text);
    }
  });
  ws.on('close', () => {
    clients.delete(ws);
    console.log(`[avatar] pemain keluar (total ${clients.size})`);
  });
  ws.on('error', () => clients.delete(ws));
});

console.log(`Relay Game Avatar jalan di ws://localhost:${PORT}`);
console.log('Buka editor/avatar.html?server=ws://localhost:' + PORT + ' untuk memakainya.');
