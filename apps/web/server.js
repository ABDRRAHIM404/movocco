// Movocco fullstack local server — Node stdlib only, no dependencies.
// Serves the frontend + JSON API from the verified local dataset (data.js).
// Run: node server.js  ->  http://127.0.0.1:4173
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

global.window = {};
require('./data.js');
const D = global.window.MOVOCCO;
const ROOT = __dirname;
const PORT = process.env.PORT || 4173;

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.md': 'text/markdown' };
const STATIC = new Set(['index.html', 'style.css', 'app.js', 'data.js', 'logo.png', 'logo-dark.png', 'logo-light.png', 'hero.jpg',
  'vendor/maplibre-gl/maplibre-gl.js', 'vendor/maplibre-gl/maplibre-gl.css']);

function headers(res, type) {
  res.setHeader('Content-Type', type);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // MapLibre is vendored locally (vendor/maplibre-gl) — no CDN. Only external
  // origin left is OpenStreetMap raster tiles. style-src-attr 'unsafe-inline'
  // is required because MapLibre positions markers/popups via style attributes;
  // style elements stay 'self' only.
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data: blob: https://tile.openstreetmap.org; " +
    "connect-src 'self' https://tile.openstreetmap.org; worker-src blob:; child-src blob:; " +
    "base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
}
function json(res, code, obj) { headers(res, 'application/json'); res.writeHead(code); res.end(res.req.method === 'HEAD' ? undefined : JSON.stringify(obj)); }

// Cheapest-first plan from verified route table only. Unknown fares stay null, sorted last.
function plan(fromId, toId) {
  const a = D.places.find(p => p.id === fromId), b = D.places.find(p => p.id === toId);
  if (!a || !b) return { error: 'unknown place' };
  if (a === b) return { error: 'from and to are the same place' };
  const route = D.routes[[a.id, b.id].sort().join('|')];
  const rows = [];
  const push = (mode, fare, fareLabel, note, time) => {
    const m = D.modes.find(x => x.id === mode);
    rows.push({ mode, fare, fareLabel: fareLabel || m.fareLabel, source: m.source, checked: m.checked, note: note || null, time: time || null });
  };
  if (route && route.walkKm) push('walk', 0, null,
    { en: `${route.walkKm} km straight-line, about ${Math.round(route.walkKm / 4.5 * 60)} min at 4.5 km/h (estimate)`,
      fr: `${route.walkKm} km à vol d'oiseau, environ ${Math.round(route.walkKm / 4.5 * 60)} min à 4,5 km/h (estimation)` });
  if (route) for (const o of route.options) push(o.mode, o.fare, o.fareLabel, o.note, o.time);
  for (const id of ['petit', 'grand', 'app']) { const m = D.modes.find(x => x.id === id); push(id, m.fare); }
  rows.sort((x, y) => (x.fare ?? 999) - (y.fare ?? 999));
  return { from: a.id, to: b.id, walkKm: route ? route.walkKm || null : null, noDirectBus: !route, options: rows, checked: D.checked };
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'method not allowed' });
  let url;
  try { url = new URL(req.url, 'http://127.0.0.1'); } catch { return json(res, 400, { error: 'bad url' }); }
  const p = url.pathname;
  if (p === '/api/health') return json(res, 200, { ok: true, app: 'movocco', checked: D.checked });
  if (p === '/api/places') return json(res, 200, D.places);
  if (p === '/api/modes') return json(res, 200, D.modes);
  if (p === '/api/trips') return json(res, 200, D.trips);
  if (p === '/api/prices') return json(res, 200, D.prices);
  if (p === '/api/stations') return json(res, 200, D.amalwayStations);
  if (p === '/api/plan') {
    const from = url.searchParams.get('from') || '', to = url.searchParams.get('to') || '';
    if (!/^[a-z]+$/.test(from) || !/^[a-z]+$/.test(to)) return json(res, 400, { error: 'invalid place id' });
    const out = plan(from, to);
    return json(res, out.error ? 400 : 200, out);
  }
  if (p.startsWith('/api/')) return json(res, 404, { error: 'not found' });
  const file = p === '/' ? 'index.html' : p.slice(1);
  if (!STATIC.has(file)) return json(res, 404, { error: 'not found' });
  fs.readFile(path.join(ROOT, file), (err, buf) => {
    if (err) return json(res, 404, { error: 'not found' });
    headers(res, MIME[path.extname(file)] || 'application/octet-stream');
    res.writeHead(200); res.end(req.method === 'HEAD' ? undefined : buf);
  });
});

if (require.main === module) server.listen(PORT, '127.0.0.1', () => console.log(`Movocco http://127.0.0.1:${PORT}`));
module.exports = { server, plan };
