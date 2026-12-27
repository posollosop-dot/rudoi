'use strict';
/* Local dev server: static SPA + /api via lib/handler (same handler runs on Vercel). */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { handle } = require('./lib/handler');
const ROOT = __dirname;
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  if (p.startsWith('/api/')) { handle(req, res); return; }
  if (p === '/lib' || p.startsWith('/lib/') || p.startsWith('/data/') || p === '/local-server.js' || p === '/package.json' || p === '/vercel.json') { res.writeHead(403); res.end('Forbidden'); return; }
  let file = p === '/' ? '/index.html' : p;
  // SPA fallback for extensionless routes
  if (!path.extname(file)) file = '/index.html';
  const full = path.join(ROOT, file);
  if (!full.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});
const PORT = +(process.env.PORT || 8901);
server.listen(PORT, () => console.log('Rudoy local: http://localhost:' + PORT + '  (owner admin@rudoy.club / owner2026)'));
