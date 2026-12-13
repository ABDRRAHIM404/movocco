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
  assert(r.h.get('x-content-type-options') === 'nosniff', 'nosniff');
  const post = await fetch(base + '/api/health', { method: 'POST' }); assert(post.status === 405, 'POST 405');
  server.close();
  console.log('ALL TESTS PASS');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
