/* Server Locale LAN — HTTP statico + API info/QR offline + WebSocket /ws */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const { getLanIPv4, generateQrSvg, scanImageMap } = require('./network');
const { GameRoom } = require('./room');

const ROOT = path.resolve(__dirname, '..');
const PORT = parseInt(process.env.PORT || '3000', 10);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.jfif': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

const room = new GameRoom();
let cachedQr = { url: '', svg: '' };

async function getServerInfo(reqHost) {
  const ip = getLanIPv4();
  const playUrl = 'http://' + ip + ':' + PORT + '/play';
  const hostUrl = 'http://localhost:' + PORT + '/';
  if (cachedQr.url !== playUrl) {
    cachedQr = { url: playUrl, svg: await generateQrSvg(playUrl) };
  }
  return {
    ip,
    port: PORT,
    hostUrl,
    playUrl,
    qrSvg: cachedQr.svg,
    reqHost: reqHost || (ip + ':' + PORT),
    imageMap: scanImageMap(ROOT),
    meta: room.getConnectionMeta()
  };
}

function resolveStaticPath(urlPath) {
  let clean = decodeURIComponent(urlPath.split('?')[0]);
  if (clean === '/' || clean === '') clean = '/index.html';
  else if (clean === '/play' || clean === '/play/') clean = '/play.html';

  const resolved = path.resolve(ROOT, '.' + clean);
  if (!resolved.startsWith(ROOT)) return null;
  const rel = path.relative(ROOT, resolved).replace(/\\/g, '/');
  if (rel.startsWith('server/') || rel.startsWith('node_modules/') || rel.startsWith('scripts/') || rel.startsWith('src/')) {
    return null;
  }
  return resolved;
}

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = (req.url || '/').split('?')[0];

    if (urlPath === '/api/server-info') {
      const info = await getServerInfo(req.headers.host);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(JSON.stringify(info));
      return;
    }

    if (urlPath === '/api/images') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(JSON.stringify(scanImageMap(ROOT)));
      return;
    }

    const filePath = resolveStaticPath(req.url || '/');
    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=60'
    });
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Server error');
  }
});

const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  const client = room.addClient(ws);
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(String(data));
      room.handleMessage(client, msg);
    } catch (e) {
      /* Ignora payload non JSON */
    }
  });

  ws.on('close', () => {
    room.removeClient(client);
  });

  ws.on('error', () => {
    room.removeClient(client);
  });
});

const pingTimer = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    try { ws.ping(); } catch (e) { /* ignore */ }
  }
}, 15000);

wss.on('close', () => clearInterval(pingTimer));

server.listen(PORT, '0.0.0.0', () => {
  const ip = getLanIPv4();
  console.log('');
  console.log('==============================================================');
  console.log('  VEGLIONE IN FAMIGLIA — RUOTA TRIVIAL CAPODANNO 2027');
  console.log('==============================================================');
  console.log('  Schermo TV (questo PC):  http://localhost:' + PORT + '/');
  console.log('  Smartphone squadre:      http://' + ip + ':' + PORT + '/play');
  console.log('==============================================================');
  console.log('  Tieni aperta questa finestra durante la partita.');
  console.log('  Se i telefoni non si collegano, esegui APRI-FIREWALL.bat');
  console.log('  come Amministratore.');
  console.log('');
});
