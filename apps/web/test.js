// Function tests: node test.js
const assert = require('assert');
const { server, plan } = require('./server.js');

(async () => {
  // plan logic
  const p1 = plan('talborjt', 'souk');
  assert(!p1.error && p1.options[0].fare <= p1.options[p1.options.length - 1].fare, 'cheapest first');
  assert(p1.options.some(o => o.mode === 'alsa' && o.fare === 5), 'verified bus route');
  assert(p1.options.filter(o => o.fare === null).every(o => o.source), 'unknown fare has source');
  const p2 = plan('talborjt', 'marina');
  assert(!p2.options.some(o => o.mode === 'alsa'), 'no invented direct bus Talborjt-Marina');
  assert(plan('talborjt', 'talborjt').error, 'same place rejected');
  assert(plan('x', 'souk').error, 'unknown place rejected');
  const p3 = plan('airport', 'talborjt');
  assert(p3.options.some(o => o.mode === 'airport' && o.fare === 50), 'airport shuttle 50');

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async u => { const r = await fetch(base + u); return { s: r.status, h: r.headers, b: await r.text() }; };

  let r = await get('/api/health'); assert(r.s === 200 && JSON.parse(r.b).ok, 'health');
  r = await get('/api/places'); assert(JSON.parse(r.b).length >= 10, 'places');
  r = await get('/api/modes'); assert(JSON.parse(r.b).every(m => m.source && m.checked), 'modes sourced');
  r = await get('/api/plan?from=talborjt&to=souk'); assert(r.s === 200 && JSON.parse(r.b).options.length >= 3, 'plan api');
  r = await get('/api/plan?from=<script>&to=souk'); assert(r.s === 400, 'xss id rejected');
  r = await get('/api/plan?from=souk&to=souk'); assert(r.s === 400, 'same rejected api');
  r = await get('/../server.js'); assert(r.s === 404, 'traversal blocked');
  r = await get('/server.js'); assert(r.s === 404, 'server source not served');
  r = await get('/'); assert(r.s === 200 && r.b.includes('Movocco'), 'index');
  assert(r.h.get('content-security-policy').includes("default-src 'self'"), 'CSP');
  // Step 7: MapLibre vendored locally, no CDN anywhere, CSP has no unpkg.
  assert(!/unpkg|cdn\./i.test(r.b), 'no CDN in index');
  assert(r.b.includes('vendor/maplibre-gl/maplibre-gl.js'), 'vendored maplibre js referenced');
  assert(r.b.includes('vendor/maplibre-gl/maplibre-gl.css'), 'vendored maplibre css referenced');
  assert(!r.h.get('content-security-policy').includes('unpkg'), 'CSP no unpkg');
  assert(r.h.get('content-security-policy').includes("script-src 'self';"), 'CSP script self only');
  assert(r.h.get('content-security-policy').includes('tile.openstreetmap.org'), 'CSP allows OSM tiles');
  r = await get('/vendor/maplibre-gl/maplibre-gl.js');
  assert(r.s === 200 && r.b.length > 500000 && r.b.includes('MapLibre'), 'vendored js served');
  r = await get('/vendor/maplibre-gl/maplibre-gl.css');
  assert(r.s === 200 && r.b.includes('maplibregl'), 'vendored css served');
  r = await get('/vendor/../server.js'); assert(r.s === 404, 'vendor traversal blocked');
  // Exactly the 10 verified ALSA stop pins, all with real coordinates.
  r = await get('/api/places');
  const places = JSON.parse(r.b);
  assert(places.length === 10, '10 places/pins');
  assert(places.every(p => p.stop && Number.isFinite(p.lat) && Number.isFinite(p.lon)), 'every pin has stop + coords');
  const appJs = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  assert(appJs.includes('tile.openstreetmap.org') && appJs.includes('© OpenStreetMap contributors'), 'OSM tiles + attribution');
  assert(!/unpkg|google\.com\/maps\/embed/i.test(appJs), 'no CDN / no google embed in app.js');
  assert(r.h.get('x-content-type-options') === 'nosniff', 'nosniff');
  const post = await fetch(base + '/api/health', { method: 'POST' }); assert(post.status === 405, 'POST 405');
  // UI/UX polish v4: laws, motion, accessibility — asserted, not eyeballed.
  const css = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
  const index = require('fs').readFileSync(__dirname + '/index.html', 'utf8');
  assert(css.includes('@media(prefers-reduced-motion:reduce)'), 'reduced motion respected');
  assert(css.includes('@media(prefers-color-scheme:dark)'), 'dark scheme present');
  assert(css.includes(':focus-visible'), 'visible keyboard focus');
  assert((css.match(/min-height:44px/g) || []).length >= 5, '44px touch targets (Fitts)');
  assert(css.includes('.stopdot{width:44px;height:44px'), 'pin hit area 44px');
  assert(css.includes('--price:#C24E24'), 'price colour AA contrast');
  assert(css.includes('.bottomnav'), 'mobile bottom nav (Jakob)');
  assert(css.includes('animation-delay:calc(var(--i,0)*50ms)'), 'result stagger');
  assert(!/https?:\/\/(?!tile\.openstreetmap\.org)/.test(css), 'no external CSS origins');
  assert(index.includes('aria-label="Primary"') && index.includes('aria-label="Mobile"'), 'nav aria labels');
  assert(index.includes('class="skip"'), 'skip link');
  assert(appJs.includes('sameplace') && appJs.includes('class=\"empty\"'), 'designed empty state');
  assert(appJs.includes('class=\"skel\"') && appJs.includes('prefers-reduced-motion'), 'skeleton feedback + reduced motion in JS');
  assert(appJs.includes('role=\"button\"'), 'trip cards button semantics');

  // Step 9: live Supabase read path (stubbed fetch, no network, no real key).
  const { createDb, mapFares } = require('./supabase.js');
  const fareRows = [
    { amount_min: '5.00', measurement: 'observed', conditions: 'city', operators: { slug: 'alsa' }, service_patterns: null },
    { amount_min: '80.00', measurement: 'published', conditions: 'return', operators: { slug: 'alsa' }, service_patterns: { slug: 'alsa-l-ae' } },
    { amount_min: '50.00', measurement: 'published', conditions: 'single', operators: { slug: 'alsa' }, service_patterns: { slug: 'alsa-l-ae' } },
    { amount_min: '5.00', measurement: 'published', conditions: 'single', operators: { slug: 'amalway' }, service_patterns: { slug: 'amalway-port-el-hajeb' } },
  ];
  const mf = mapFares(fareRows);
  assert(mf.alsa.fare === 5 && mf.alsa.measurement === 'observed', 'alsa city fare observed, not confused with amalway');
  assert(mf.amalway.fare === 5 && mf.amalway.measurement === 'published', 'amalway fare published');
  assert(mf.airport.fare === 50 && mf.airportReturn.fare === 80, 'L-AE single/return normalised by amount');
  const stubFetch = async (url) => {
    const body = url.includes('fare_rules') ? fareRows
      : url.includes('service_patterns') ? [
          { slug: 'alsa-l1', name_en: 'L1', name_fr: 'L1', mode_id: 'city-bus', status: 'published' },
          { slug: 'alsa-l95', name_en: 'L95', name_fr: 'L95', mode_id: 'city-bus', status: 'draft' }]
      : url.includes('amalway') ? [{ slug: 'amalway-01-port', name_en: 'Port' }, { slug: 'amalway-34-el-hajeb', name_en: 'El Hajeb' }]
      : [{ slug: 'alsa-1' }];
    return { ok: true, status: 200, headers: { get: () => '0-0/1260' }, json: async () => body };
  };
  const liveDb = createDb({ fetchImpl: stubFetch, env: { SUPABASE_ANON_KEY: 'test-anon' }, log: { error() {} } });
  const live = await liveDb.live();
  assert(live && live.source === 'supabase', 'live source labelled supabase');
  assert(live.lines.length === 1 && !live.lines.some(l => l.slug.includes('95')), 'draft L95 excluded from lines');
  assert(live.amalwayStations.join(',') === 'Port,El Hajeb', 'amalway stations from DB in order');
  assert(live.stopsTotal === 1260, 'stops total from content-range');
  const pLive = plan('talborjt', 'souk', live);
  assert(pLive.source === 'supabase' && pLive.options.find(o => o.mode === 'alsa').fare === 5, 'plan fare from DB');
  assert(pLive.options[0].fare <= pLive.options[pLive.options.length - 1].fare, 'cheapest first preserved live');
  const pZone = plan('talborjt', 'taghazout', live);
  assert(pZone.options.find(o => o.mode === 'alsa').fare === null, 'stale zone fare stays unknown, city fare not substituted');
  const downDb = createDb({ fetchImpl: async () => { throw new Error('down'); }, env: { SUPABASE_ANON_KEY: 'x' }, log: { error() {} } });
  assert(await downDb.live() === null, 'DB down -> null -> bundled fallback');
  const noKeyDb = createDb({ fetchImpl: stubFetch, env: {}, log: { error() {} } });
  assert(await noKeyDb.live() === null, 'no anon key -> bundled fallback');
  assert(plan('talborjt', 'souk', null).source === 'bundled-fallback', 'fallback source labelled');
  // CSP: browser never talks to Supabase; connect-src exact.
  r = await get('/');
  const csp = r.h.get('content-security-policy');
  assert(csp.includes("connect-src 'self' https://tile.openstreetmap.org;"), 'CSP connect-src exact, no supabase origin');
  assert(!csp.includes('supabase'), 'CSP has no supabase');
  r = await get('/supabase.js'); assert(r.s === 404, 'server supabase module not served');
  for (const f of ['app.js', 'index.html', 'data.js']) {
    const t = require('fs').readFileSync(__dirname + '/' + f, 'utf8');
    assert(!/SUPABASE_ANON_KEY|service_role|eyJ[A-Za-z0-9_-]{20,}/.test(t), 'no key material in client file ' + f);
  }
  assert(appJs.includes('/api/plan') && appJs.includes('localRows'), 'UI planner uses API with local fallback');
  assert(index.includes('Explore Morocco'), 'owner slogan in index');
  // Microinteractions v5: press spring, growing cards, sliding tab
  // highlight, FLIP animated sorting, counters, reduced-motion guards.
  const cssMicro = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
  assert(cssMicro.includes('cubic-bezier(.34,1.56,.64,1)'), 'press spring overshoot easing');
  assert(cssMicro.includes('@keyframes growIn') && cssMicro.includes('transform-origin:top center'), 'cards grow from place');
  assert(cssMicro.includes('.bottomnav a.active') && cssMicro.includes('header nav a.active:after'), 'sliding tab highlight styles');
  assert(cssMicro.includes('@media(prefers-reduced-motion:reduce)'), 'reduced-motion guard in CSS');
  assert(appJs.includes('data-key=') && appJs.includes('getBoundingClientRect'), 'FLIP animated sorting hooks');
  assert(appJs.includes('setActive') && appJs.includes('translateX(${next > current'), 'slide direction by nav order');
  assert(appJs.includes("querySelectorAll('.stats b')"), 'hero number counters');
  assert(appJs.includes('clearTimeout(_searchTimer)'), 'interruptible search (latest wins)');
  assert(appJs.includes("matchMedia('(prefers-reduced-motion: reduce)')"), 'JS reduced-motion check');
  server.close();
  console.log('ALL TESTS PASS');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
