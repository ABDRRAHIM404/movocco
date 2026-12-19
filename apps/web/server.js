// Movocco fullstack local server — Node stdlib only, no dependencies.
// Serves the frontend + JSON API. ALL data (places, hubs, modes, routes,
// trips, prices, phrases, guides, explore, wisdom, line geometry) reads
// live from Supabase (server-side, anon role, see supabase.js). There is
// no bundled dataset: if the database is unreachable the API answers
// 503 {source:'unavailable'} instead of serving stale hardcoded data.
// Run: node server.js  ->  http://127.0.0.1:4173
// Step 12 Vercel: api/index.js re-exports `handler` as a serverless
// function; local run is identical (same handler, plain http server).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { createDb } = require('./supabase.js');
const { createAuth } = require('./auth.js');

const ROOT = __dirname;
const PORT = process.env.PORT || 4173;
const db = createDb();
const auth = createAuth();

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.md': 'text/markdown', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm' };
// supabase.js is server-only and deliberately NOT in this whitelist.
const STATIC = new Set(['index.html', 'destinations.html', 'destination.html', 'saved.html', 'transport.html', 'hubs.html', 'explore.html', 'wisdom.html', 'account.html', 'dashboard.html',
  '404.html', '500.html', 'about.html', 'access-denied.html', 'accessibility.html', 'changelog.html', 'coming-soon.html', 'contact.html', 'contributions.html', 'cookies.html', 'data-deletion.html', 'disclaimer.html', 'forgot-password.html', 'help.html', 'how-it-works.html', 'maintenance.html', 'notifications.html', 'offline.html', 'privacy.html', 'report.html', 'reset-password.html', 'search.html', 'session-expired.html', 'suggest.html', 'terms.html', 'support.css', 'support.js', 'robots.txt', 'sitemap.xml',
  'style.css', 'site.css', 'demo.css', 'pages.css', 'app.js', 'logo.png', 'logo-dark.png', 'logo-light.png', 'hero.jpg',
  'agadir-hero.jpg',
  'fonts/fraunces-latin.woff2', 'fonts/fraunces-latin-ext.woff2', 'fonts/fraunces-italic-latin.woff2',
  'fonts/inter-latin.woff2', 'fonts/inter-latin-ext.woff2',
  'assets/agadir.jpg', 'assets/explore-hero.jpg', 'assets/agadir-hero.webp', 'assets/agadir-destinations.webp', 'assets/taghazout.jpg', 'assets/essaouira.jpg', 'assets/marrakech.jpg',
  'assets/logo-dark.png', 'assets/movocco-logo-strip.jpg', 'assets/favicon-32.png', 'assets/favicon-180.png', 'assets/map-agadir-area.webp', 'assets/step-1.webp', 'assets/step-2.webp', 'assets/step-3.webp',
  'assets/transport/alsa.jpg', 'assets/transport/amalway.jpg', 'assets/transport/petit.jpg', 'assets/transport/grand.jpg', 'assets/transport/app.jpg', 'assets/transport/guide.jpg', 'assets/transport/rental.jpg',
  'assets/destinations/souk.jpg', 'assets/destinations/marina.jpg', 'assets/destinations/taghazout.jpg', 'assets/destinations/oufella.jpg', 'assets/destinations/imsouane.jpg', 'assets/destinations/tiznit.jpg', 'assets/destinations/taroudant.jpg', 'assets/destinations/paradise.jpg', 'assets/destinations/massa.jpg',
  'assets/audio/phrase1.mp3', 'assets/audio/phrase2.mp3', 'assets/audio/phrase3.mp3', 'assets/audio/phrase4.mp3',
  'assets/audio/phrase5.mp3', 'assets/audio/phrase6.mp3', 'assets/audio/phrase7.mp3', 'assets/audio/phrase8.mp3',
  'assets/audio/wisdom1.mp3', 'assets/audio/wisdom2.mp3', 'assets/audio/wisdom3.mp3', 'assets/audio/wisdom4.mp3', 'assets/audio/wisdom5.mp3', 'assets/audio/wisdom6.mp3', 'assets/audio/wisdom7.mp3', 'assets/audio/wisdom8.mp3', 'assets/audio/wisdom9.mp3', 'assets/audio/wisdom10.mp3', 'assets/audio/wisdom11.mp3', 'assets/audio/wisdom12.mp3', 'assets/audio/wisdom13.mp3', 'assets/audio/wisdom14.mp3', 'assets/audio/wisdom15.mp3', 'assets/audio/wisdom16.mp3', 'assets/audio/wisdom17.mp3', 'assets/audio/wisdom18.mp3',
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css']);

function headers(res, type) {
  res.setHeader('Content-Type', type);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Leaflet is vendored locally (vendor/leaflet) — no CDN, no WebGL. Only external
  // origin left is OpenStreetMap raster tiles. Supabase is fetched server-side
  // only, so connect-src needs no Supabase origin. style-src-attr
  // 'unsafe-inline' is required because Leaflet positions markers/popups via
  // style attributes; style elements stay 'self' only.
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data: blob: https://tile.openstreetmap.org; " +
    "connect-src 'self' https://tile.openstreetmap.org; worker-src blob:; child-src blob:; " +
    "base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
}
function json(res, code, obj, setCookie) {
  headers(res, 'application/json');
  if (setCookie) res.setHeader('Set-Cookie', setCookie);
  res.writeHead(code);
  res.end(res.req.method === 'HEAD' ? undefined : JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 16384) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new Error('bad json')); }
    });
    req.on('error', reject);
  });
}
// Step 10 auth/community endpoints. POST requires a custom header (CSRF:
// cross-site forms cannot set it) and a same-host Origin when present.
const AUTH_POST = {
  '/api/auth/signup': (b, req) => auth.signup(b, req),
  '/api/auth/signin': (b, req) => auth.signin(b, req),
  '/api/auth/signout': (b, req) => auth.signout(req),
  '/api/auth/recover': (b, req) => auth.recover(b, req),
  '/api/auth/reset': (b, req) => auth.resetPassword(b, req),
  '/api/auth/profile': (b, req) => auth.updateProfile(b, req),
  '/api/contributions': (b, req) => auth.submitContribution(b, req),
  '/api/reports': (b, req) => auth.submitReport(b, req),
};
const AUTH_GET = {
  '/api/auth/me': req => auth.me(req),
  '/api/contributions': req => auth.listContributions(req),
  '/api/reports': req => auth.listReports(req),
};
async function handleAuth(req, res, p) {
  if (!auth.configured) return json(res, 503, { error: 'auth_not_configured' });
  try {
    if (req.method === 'POST' && AUTH_POST[p]) {
      if (req.headers['x-movocco-auth'] !== '1') return json(res, 403, { error: 'csrf_check_failed' });
      const origin = req.headers.origin;
      if (origin) {
        let host = null;
        try { host = new URL(origin).host; } catch { /* invalid origin rejected below */ }
        if (host !== req.headers.host) return json(res, 403, { error: 'csrf_check_failed' });
      }
      if ((p === '/api/auth/signup' || p === '/api/auth/signin' || p === '/api/auth/recover' || p === '/api/auth/reset') &&
          auth.rateLimited(req.socket.remoteAddress || 'unknown')) {
        return json(res, 429, { error: 'rate_limited' });
      }
      let body;
      try { body = await readBody(req); }
      catch (e) { return json(res, e.message === 'too large' ? 413 : 400, { error: 'bad_body' }); }
      const out = await AUTH_POST[p](body, req);
      return json(res, out.status, out.error ? { error: out.error } : out.body, out.setCookie);
    }
    if ((req.method === 'GET' || req.method === 'HEAD') && AUTH_GET[p]) {
      const out = await AUTH_GET[p](req);
      return json(res, out.status, out.error ? { error: out.error } : out.body, out.setCookie);
    }
    return json(res, 405, { error: 'method not allowed' });
  } catch (e) {
    console.error('[movocco] auth endpoint failed:', e.message);
    return json(res, 502, { error: 'auth_unavailable' });
  }
}

// Live fare wins when the DB answered; unknown (null) fares stay unknown.
function liveFare(live, mode, bundledFare) {
  if (!live || bundledFare == null) return bundledFare;
  const f = live.fares[mode];
  return f ? f.fare : bundledFare;
}

// Cheapest-first plan from verified route table only. Unknown fares stay null, sorted last.
function plan(fromId, toId, live, D) {
  const a = D.places.find(p => p.id === fromId), b = D.places.find(p => p.id === toId);
  if (!a || !b) return { error: 'unknown place' };
  if (a === b) return { error: 'from and to are the same place' };
  const route = D.routes[[a.id, b.id].sort().join('|')];
  const rows = [];
  const push = (mode, fare, fareLabel, note, time) => {
    const m = D.modes.find(x => x.id === mode);
    rows.push({ mode, icon: m.icon, en: m.en, fr: m.fr, fare: liveFare(live, mode, fare),
      fareLabel: fareLabel || m.fareLabel, source: m.source, checked: m.checked, showLabel: !!m.showLabel,
      measurement: live && live.fares[mode] ? live.fares[mode].measurement : null,
      note: note || null, time: time || null });
  };
  if (route && route.walkKm) push('walk', 0, null,
    { en: `${route.walkKm} km · about ${Math.round(route.walkKm / 4.5 * 60)} min on foot`, fr: `${route.walkKm} km · environ ${Math.round(route.walkKm / 4.5 * 60)} min à pied` },
    { en: `≈ ${Math.round(route.walkKm / 4.5 * 60)} min`, fr: `≈ ${Math.round(route.walkKm / 4.5 * 60)} min` });
  if (route) for (const o of route.options) push(o.mode, o.fare, o.fareLabel, o.note, o.time);
  for (const id of ['petit', 'grand', 'app']) { if (id === 'grand' && (a.id === 'talborjt' || b.id === 'talborjt')) continue; const m = D.modes.find(x => x.id === id); push(id, m.fare); }
  rows.sort((x, y) => (x.fare ?? 999) - (y.fare ?? 999));
  return { from: a.id, to: b.id, walkKm: route ? route.walkKm || null : null,
    routeNote: route && route.note ? route.note : null,
    noDirectBus: !route, options: rows, checked: D.checked,
    source: 'supabase' };
}

async function handler(req, res) {
  let url;
  try { url = new URL(req.url, 'http://127.0.0.1'); } catch { return json(res, 400, { error: 'bad url' }); }
  const p = url.pathname;
  if (p.startsWith('/api/auth/') || p === '/api/contributions' || p === '/api/reports') {
    return handleAuth(req, res, p);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'method not allowed' });
  if (p.startsWith('/api/')) {
    let D, live;
    try { [D, live] = await Promise.all([db.webData('bootstrap'), db.live()]); }
    catch (e) { console.error('[movocco] database unavailable:', e.message);
      return json(res, 503, { error: 'data_unavailable', source: 'unavailable' }); }
    if (p === '/api/health') return json(res, 200, { ok: true, app: 'movocco', checked: D.checked,
      source: 'supabase', lines: live ? live.lines.length : null, stops: live ? live.stopsTotal : null });
    if (p === '/api/bootstrap') return json(res, 200, { ...D, source: 'supabase' });
    if (p.startsWith('/api/content/')) {
      const key = p.slice('/api/content/'.length);
      if (!['guides', 'explore', 'wisdom'].includes(key)) return json(res, 404, { error: 'not found' });
      try { return json(res, 200, await db.webData(key)); }
      catch (e) { return json(res, 503, { error: 'data_unavailable', source: 'unavailable' }); }
    }
    if (p === '/api/lines/geometry') {
      const ref = (url.searchParams.get('ref') || '').toUpperCase();
      if (ref && !/^(L-?AE|L\d+|AMALWAY)$/.test(ref)) return json(res, 400, { error: 'invalid ref' });
      try { const rows = await db.geometry(ref || null);
        return json(res, 200, { source: 'supabase', type: 'FeatureCollection',
          features: rows.map(r => ({ type: 'Feature', geometry: r.geometry,
            properties: { ref: r.ref, osm_relation: r.osm_relation, name: r.name,
              from: r.from_name, to: r.to_name, length_km: r.length_km, stops: r.stops } })) }); }
      catch (e) { return json(res, 503, { error: 'data_unavailable', source: 'unavailable' }); }
    }
    if (p === '/api/places') return json(res, 200, D.places);
    if (p === '/api/modes') return json(res, 200, D.modes.map(m =>
      ({ ...m, fare: liveFare(live, m.id, m.fare),
         measurement: live && live.fares[m.id] ? live.fares[m.id].measurement : null })));
    if (p === '/api/trips') return json(res, 200, D.trips);
    if (p === '/api/prices') return json(res, 200, D.prices);
    if (p === '/api/stations') return json(res, 200,
      live && live.amalwayStations.length ? live.amalwayStations : D.amalwayStations);
    if (p === '/api/lines') return json(res, 200,
      { source: 'supabase', lines: live ? live.lines : [] });
    if (p === '/api/plan') {
      const from = url.searchParams.get('from') || '', to = url.searchParams.get('to') || '';
      if (!/^[a-z]+$/.test(from) || !/^[a-z]+$/.test(to)) return json(res, 400, { error: 'invalid place id' });
      const out = plan(from, to, live, D);
      return json(res, out.error ? 400 : 200, out);
    }
    return json(res, 404, { error: 'not found' });
  }
  // results.html was removed on the owner's instruction (14 Dec). Old links and bookmarks
  // still land somewhere useful: the plan page, on the same journey when the pair is there.
  if (p === '/results.html') {
    res.setHeader('Location', '/destinations.html' + url.search);
    res.writeHead(302);
    return res.end();
  }
  const file = p === '/' ? 'index.html' : p.slice(1);
  // Vendored basemap tiles for the plan band: one folder, flat names, no traversal.
  // WebP keeps the full z13-15 box under 2 MB.
  const isTile = /^tiles\/(13|14|15)\/\d{1,5}\/\d{1,5}\.webp$/.test(file);
  // Any picture under assets/ is public: pattern-allow images so adding a
  // photo never breaks on a stale explicit allowlist (no traversal: flat
  // lowercase names only, image extensions only).
  const isAssetImage = /^assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:jpg|png|webp|mp3)$/.test(file);
  if (!STATIC.has(file) && !isTile && !isAssetImage) {
    if (file.endsWith('.html') || !file.includes('.')) {
      return fs.readFile(path.join(ROOT, '404.html'), (err, buf) => {
        if (err) return json(res, 404, { error: 'not found' });
        headers(res, MIME['.html']); res.writeHead(404); res.end(req.method === 'HEAD' ? undefined : buf);
      });
    }
    return json(res, 404, { error: 'not found' });
  }
  fs.readFile(path.join(ROOT, file), (err, buf) => {
    if (err) return json(res, 404, { error: 'not found' });
    headers(res, MIME[path.extname(file)] || 'application/octet-stream');
    // Assets revalidate instead of sitting in a browser for a day; vercel.json
    // carries the same rule for production (vendor/ and fonts/ stay immutable).
    const versioned=/[?&]v=/.test(req.url||'');
    res.setHeader('Cache-Control', file.startsWith('vendor/') || file.startsWith('fonts/') || (versioned && /\.(css|js)$/.test(file))
      ? 'public, max-age=31536000, immutable'
      : /\.(png|jpe?g|webp|svg|ico|mp3)$/.test(file) ? 'public, max-age=604800, stale-while-revalidate=86400'
      : 'public, max-age=0, must-revalidate');
    res.writeHead(200); res.end(req.method === 'HEAD' ? undefined : buf);
  });
}
const server = http.createServer(handler);

if (require.main === module) server.listen(PORT, '127.0.0.1', () => console.log(`Movocco http://127.0.0.1:${PORT}`));
module.exports = { server, plan, handler, STATIC_FILES: [...STATIC] };
