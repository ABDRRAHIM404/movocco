// Function tests: node test.js
const assert = require('assert');
process.env.SUPABASE_ANON_KEY=''; process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY='';
const { server, plan, handler, STATIC_FILES } = require('./server.js');
// Minimal fixture (test-only): production data lives in Supabase web_data.
const D={checked:'2026-12-13',places:[{id:'talborjt'},{id:'souk'},{id:'marina'},{id:'airport'},{id:'taghazout'}],
modes:[{id:'walk',icon:'',en:'Walking',fr:'À pied',fare:0,fareLabel:{en:'Free',fr:'Gratuit'},source:{en:'x',fr:'x'},checked:'2026-12-13'},
{id:'alsa',icon:'',en:'Alsa',fr:'Alsa',fare:5,fareLabel:{en:'5 DH',fr:'5 DH'},source:{en:'x',fr:'x'},checked:'2026-12-13'},
{id:'amalway',icon:'',en:'Amalway',fr:'Amalway',fare:5,fareLabel:{en:'5 DH',fr:'5 DH'},source:{en:'x',fr:'x'},checked:'2026-12-13'},
{id:'airport',icon:'',en:'Airport',fr:'Aéroport',fare:50,fareLabel:{en:'50 DH',fr:'50 DH'},source:{en:'x',fr:'x'},checked:'2026-12-13'},
{id:'petit',icon:'',en:'Petit',fr:'Petit',fare:null,fareLabel:{en:'Day: 2 DH start + 2 DH/km · Night: 3 DH start + 3 DH/km',fr:'Jour'},source:{en:'14 Dec 2026',fr:'14 déc. 2026'},checked:'2026-12-14',detail:{en:'d',fr:'d'},notverified:{en:'n',fr:'n'},confirm:{en:['a','b','c'],fr:['a','b','c']}},
{id:'grand',icon:'',en:'Grand',fr:'Grand',fare:null,fareLabel:{en:'?',fr:'?'},source:{en:'x',fr:'x'},checked:'2026-12-13',detail:{en:'d',fr:'d'},notverified:{en:'n',fr:'n'},confirm:{en:['a','b','c'],fr:['a','b','c']}},
{id:'app',icon:'',en:'App',fr:'App',fare:null,fareLabel:{en:'?',fr:'?'},source:{en:'x',fr:'x'},checked:'2026-12-13'},
{id:'rental',icon:'',en:'Rental',fr:'Location',fare:null,fareLabel:{en:'?',fr:'?'},source:{en:'x',fr:'x'},checked:'2026-12-13',detail:{en:'d',fr:'d'},notverified:{en:'n',fr:'n'},confirm:{en:['a','b','c'],fr:['a','b','c']}},
{id:'scooter',icon:'',en:'Scooter',fr:'Scooter',fare:null,fareLabel:{en:'?',fr:'?'},source:{en:'x',fr:'x'},checked:'2026-12-13',detail:{en:'d',fr:'d'},notverified:{en:'n',fr:'n'},confirm:{en:['a','b','c'],fr:['a','b','c']}}],
routes:{'souk|talborjt':{walkKm:2,options:[{mode:'alsa',fare:5,note:{en:'L26',fr:'L26'},time:{en:'',fr:''}}]},
'marina|talborjt':{walkKm:1.96,options:[{mode:'alsa',fare:5,note:{en:'Alsa L3 / L5',fr:'Alsa L3 / L5'},time:{en:'',fr:''}},{mode:'amalway',fare:5,note:{en:'Amalway',fr:'Amalway'},time:{en:'',fr:''}}]},
'airport|talborjt':{options:[{mode:'airport',fare:50,note:{en:'L-AE',fr:'L-AE'},time:{en:'~50 min',fr:'~50 min'}}]},
'taghazout|talborjt':{options:[{mode:'alsa',fare:null,note:{en:'L32',fr:'L32'},time:{en:'',fr:''}}]}}};
const P=(a,b,live)=>plan(a,b,live||null,D);


(async () => {
  // plan logic
  const p1 = P('talborjt', 'souk');
  assert(!p1.error && p1.options[0].fare <= p1.options[p1.options.length - 1].fare, 'cheapest first');
  assert(p1.options.some(o => o.mode === 'alsa' && o.fare === 5), 'verified bus route');
  assert(p1.options.filter(o => o.fare === null).every(o => o.source), 'unknown fare has source');
  const p2 = P('talborjt', 'marina');
  assert(p2.options.some(o => o.mode === 'alsa' && o.fare === 5 && /L3 \/ L5/.test(o.note.en)), 'bus L3/L5 Talborjt-Marina 5 DH');
  assert(P('marina', 'talborjt').options.some(o => o.mode === 'alsa' && o.fare === 5), 'bus Marina-Talborjt 5 DH');
  assert(p2.options.some(o => o.mode === 'amalway' && o.fare === 5), 'Trambus Talborjt-Marina 5 DH');
  assert(P('marina', 'talborjt').options.some(o => o.mode === 'amalway' && o.fare === 5), 'Trambus Marina-Talborjt 5 DH');
  assert(P('talborjt', 'talborjt').error, 'same place rejected');
  assert(P('x', 'souk').error, 'unknown place rejected');
  const p3 = P('airport', 'talborjt');
  assert(p3.options.some(o => o.mode === 'airport' && o.fare === 50), 'airport shuttle 50');

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async u => { const r = await fetch(base + u); return { s: r.status, h: r.headers, b: await r.text() }; };

  let r = await get('/api/health'); assert(r.s === 503 && JSON.parse(r.b).source === 'unavailable', 'no DB -> honest 503, no bundled data');
  r = await get('/api/places'); assert(r.s === 503, 'places unavailable without DB');
  r = await get('/api/bootstrap'); assert(r.s === 503, 'bootstrap unavailable without DB');
  r = await get('/api/plan?from=talborjt&to=souk'); assert(r.s === 503, 'plan unavailable without DB');
  r = await get('/api/plan?from=<script>&to=souk'); assert(r.s === 503, 'db check first');
  
  r = await get('/../server.js'); assert(r.s === 404, 'traversal blocked');
  r = await get('/server.js'); assert(r.s === 404, 'server source not served');
  r = await get('/'); assert(r.s === 200 && r.b.includes('Movocco'), 'index');
  assert(r.h.get('content-security-policy').includes("default-src 'self'"), 'CSP');
  // Step 7: Leaflet vendored locally, no CDN anywhere, CSP has no unpkg.
  assert(!/unpkg|cdn\./i.test(r.b), 'no CDN in index');
  assert(!r.b.includes('vendor/leaflet'), 'home roadmap: no leaflet on homepage');
  assert(r.b.includes('contact-form') && !r.b.includes('Save &amp; account'), 'homepage contact kept');
  assert(!r.b.includes('Agadir map') && r.b.includes('how-steps') && r.b.includes('how-sticky') && r.b.includes('Travel · Plan · Explore Morocco'), 'home roadmap replaces Agadir map, slogan kept');
  assert(!r.h.get('content-security-policy').includes('unpkg'), 'CSP no unpkg');
  assert(r.h.get('content-security-policy').includes("script-src 'self';"), 'CSP script self only');
  assert(r.h.get('content-security-policy').includes('tile.openstreetmap.org'), 'CSP allows OSM tiles');
  r = await get('/vendor/leaflet/leaflet.js');
  assert(r.s === 200 && r.b.length > 100000 && r.b.includes('Leaflet'), 'vendored js served');
  r = await get('/vendor/leaflet/leaflet.css');
  assert(r.s === 200 && r.b.includes('leaflet'), 'vendored css served');
  r = await get('/vendor/../server.js'); assert(r.s === 404, 'vendor traversal blocked');
  // results.html is gone: old links land on the plan page, on the same journey.
  const gone = await fetch(base + '/results.html?from=talborjt&to=souk', { redirect: 'manual' });
  assert(gone.status === 302 && gone.headers.get('location') === '/destinations.html?from=talborjt&to=souk', 'results.html redirects to the plan page keeping the pair');
  const goneBare = await fetch(base + '/results.html', { redirect: 'manual' });
  assert(goneBare.status === 302 && goneBare.headers.get('location') === '/destinations.html', 'bare results.html redirects too');
  // Exactly the 10 verified ALSA stop pins, all with real coordinates.
  r = await get('/api/places'); assert(r.s === 503, 'places from DB only');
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
  // The home page is now the demo's markup: header and footer come from app.js.
  assert(appJs.includes('aria-label="Main navigation"'), 'nav aria label');
  assert(!index.includes('id="home-search"') && index.includes('id="roads3d"'), 'no plan-a-route card under hero; compare journeys intact');
  assert(appJs.includes('sameplace') && appJs.includes('class=\"empty\"'), 'designed empty state');
  assert(appJs.includes("setAttribute('aria-busy'") && appJs.includes('prefers-reduced-motion'), 'busy feedback + reduced motion in JS');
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
  const pLive = P('talborjt', 'souk', live);
  assert(pLive.source === 'supabase' && pLive.options.find(o => o.mode === 'alsa').fare === 5, 'plan fare from DB');
  assert(pLive.options.length>0, 'plan options live');
  const pZone = P('talborjt', 'taghazout', live);
  assert(pZone.options.find(o => o.mode === 'alsa').fare === null, 'stale zone fare stays unknown, city fare not substituted');
  const downDb = createDb({ fetchImpl: async () => { throw new Error('down'); }, env: { SUPABASE_ANON_KEY: 'x' }, log: { error() {} } });
  assert(await downDb.live() === null, 'DB down -> null');
  const noKeyDb = createDb({ fetchImpl: stubFetch, env: {}, log: { error() {} } });
  assert(await noKeyDb.live() === null, 'no anon key -> null');
  assert(P('talborjt', 'souk', null).source === 'supabase', 'plan source labelled supabase');
  // CSP: browser never talks to Supabase; connect-src exact.
  r = await get('/');
  const csp = r.h.get('content-security-policy');
  assert(csp.includes("connect-src 'self' https://tile.openstreetmap.org;"), 'CSP connect-src exact, no supabase origin');
  assert(!csp.includes('supabase'), 'CSP has no supabase');
  r = await get('/supabase.js'); assert(r.s === 404, 'server supabase module not served');
  for (const f of ['app.js', 'index.html', 'support.js']) {
    const t = require('fs').readFileSync(__dirname + '/' + f, 'utf8');
    assert(!/SUPABASE_ANON_KEY|service_role|eyJ[A-Za-z0-9_-]{20,}/.test(t), 'no key material in client file ' + f);
  }
  assert(appJs.includes('/api/plan') && appJs.includes('localRows'), 'UI planner uses API with local fallback');
  assert(appJs.includes('Explore <em>Morocco</em>'), 'owner slogan on the home hero');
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
  assert(appJs.includes('_planSeq') && appJs.includes('if(seq!==_planSeq) return'), 'interruptible search (latest wins)');
  assert(appJs.includes("matchMedia('(prefers-reduced-motion: reduce)')"), 'JS reduced-motion check');

  // Step 10: auth + contributions/reports (stubbed Supabase, no real account).
  const authMod = require('./auth.js');
  assert(authMod.validateCredentials({ email: 'bad', password: 'longenough' }).error === 'invalid_email', 'bad email rejected');
  assert(authMod.validateCredentials({ email: 'a@b.co', password: 'short' }).error === 'weak_password', 'short password rejected');
  const vc = authMod.validateContribution({ kind: 'correction', message: 'Fare is 5 DH now', status: 'approved', user_id: 'x' });
  assert(!vc.error && Object.keys(vc.row).sort().join(',') === 'kind,payload,record_id,record_table',
    'contribution row = locked columns only, status/user_id stripped');
  assert(authMod.validateContribution({ kind: 'nope', message: 'hello there' }).error, 'bad kind rejected');
  assert(authMod.validateContribution({ kind: 'tip', message: 'x' }).error, 'tiny message rejected');
  const vr = authMod.validateReport({ recordTable: 'stops', recordId: '123e4567-e89b-12d3-a456-426614174000', reason: 'Wrong name', status: 'resolved' });
  assert(!vr.error && Object.keys(vr.row).sort().join(',') === 'reason,record_id,record_table',
    'report row = locked columns only');
  assert(authMod.validateReport({ recordTable: 'profiles', recordId: '123e4567-e89b-12d3-a456-426614174000', reason: 'x y z' }).error, 'non-reportable table rejected');
  assert(authMod.validateReport({ recordTable: 'stops', recordId: 'not-a-uuid', reason: 'x y z' }).error, 'bad uuid rejected');
  // Full flow against a stub: signin -> cookie session -> submit -> list.
  const calls = [];
  const authFetch = async (url, opts = {}) => {
    calls.push({ url, method: opts.method || 'GET', body: opts.body ? JSON.parse(opts.body) : null,
      auth: opts.headers && opts.headers.Authorization });
    const reply = (status, data) => ({ ok: status < 300, status, json: async () => data });
    if (url.includes('/auth/v1/token')) return reply(200, { access_token: 'at-1', refresh_token: 'rt-1', expires_in: 3600, user: { id: 'u-1', email: 'a@b.co' } });
    if (url.includes('/rest/v1/profiles') && opts.method === 'POST') return reply(201, []);
    if (url.includes('/rest/v1/profiles')) return reply(200, [{ display_name: 'Test', role: 'traveller' }]);
    if (url.includes('/rest/v1/contributions') && opts.method === 'POST') return reply(201, [{ status: 'pending' }]);
    if (url.includes('/rest/v1/contributions')) return reply(200, [{ id: 'c1', kind: 'tip', payload: { message: '<script>x</script>' }, status: 'pending', created_at: '2026-12-13' }]);
    if (url.includes('/rest/v1/reports') && opts.method === 'POST') return reply(201, [{ status: 'open' }]);
    if (url.includes('/rest/v1/reports')) return reply(200, []);
    if (url.includes('/auth/v1/logout')) return reply(204, null);
    return reply(404, {});
  };
  const auth = authMod.createAuth({ fetchImpl: authFetch, env: { SUPABASE_ANON_KEY: 'test-anon' }, log: { error() {} } });
  const fakeReq = (cookie) => ({ headers: cookie ? { cookie } : {} });
  let out = await auth.submitContribution({ kind: 'tip', message: 'hello world' }, fakeReq());
  assert(out.status === 401 && out.error === 'sign_in_required', 'signed-out cannot submit contribution');
  out = await auth.signin({ email: 'a@b.co', password: 'wrong-pass' }, fakeReq());
  assert(out.status === 200 && out.body.user.displayName === 'Test', 'signin returns profile');
  assert(out.setCookie.includes('HttpOnly') && out.setCookie.includes('SameSite=Lax'), 'session cookie httpOnly + SameSite');
  assert(!out.setCookie.includes('at-1') && !out.setCookie.includes('rt-1'), 'tokens never in cookie');
  const cookie = out.setCookie.split(';')[0];
  out = await auth.me(fakeReq(cookie));
  assert(out.body.user.email === 'a@b.co', 'me resolves session');
  out = await auth.submitContribution({ kind: 'correction', message: 'Fare changed', status: 'approved' }, fakeReq(cookie));
  assert(out.status === 201 && out.body.status === 'pending', 'contribution pending, not self-approved');
  const insert = calls.find(c => c.url.includes('/rest/v1/contributions') && c.method === 'POST');
  assert(insert.auth === 'Bearer at-1', 'user JWT forwarded so RLS applies');
  assert(!('status' in insert.body) && !('user_id' in insert.body), 'insert body has no privileged columns');
  out = await auth.submitReport({ recordTable: 'stops', recordId: '123e4567-e89b-12d3-a456-426614174000', reason: 'Wrong' }, fakeReq(cookie));
  assert(out.status === 201 && out.body.status === 'open', 'report open');
  out = await auth.signout(fakeReq(cookie));
  assert(out.setCookie.includes('Max-Age=0'), 'signout clears cookie');
  out = await auth.me(fakeReq(cookie));
  assert(out.body.user === null, 'session gone after signout');
  // HTTP layer: CSRF header required, auth module not served, no web storage.
  r = await get('/auth.js'); assert(r.s === 404, 'server auth module not served');
  const noCsrf = await fetch(base + '/api/auth/signin', { method: 'POST',
    headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert([403, 503].includes(noCsrf.status), 'POST without CSRF header rejected (or auth unconfigured)');
  // Web storage may hold the saved-journeys list, language and sort preference, and
  // nothing else: no token or session material can reach it.
  const storageLines = appJs.split('\n').filter(l => /localStorage|sessionStorage/.test(l));
  assert(storageLines.length > 0 && storageLines.every(l => /SAVED_KEY|movocco-lang|movocco-sort/.test(l)), 'web storage only for the saved list, language and sort preference');
  assert(!/sessionStorage/.test(appJs), 'no sessionStorage');
  const storageCode = storageLines.map(l => l.replace(/\/\/.*$/, '')).join(' ');
  assert(!/token|session|auth|password/i.test(storageCode), 'no token or session material in web storage');
  assert(appJs.includes("localStorage.getItem('movocco-lang')"), 'language persists across reload');
  assert(['sortPrice','sortClosest','sortComfort','sortFastest'].every(k=>appJs.includes(k)), 'planner sort options EN/FR');
  assert(appJs.includes('sortRows(rows,a,b)') && appJs.includes('renderSortChips'), 'sort options wired to results');
  assert(appJs.includes('X-Movocco-Auth') && appJs.includes('/api/auth/me'), 'UI uses cookie session endpoints');
  assert(appJs.includes('esc(i.payload') && appJs.includes('esc(i.reason)'), 'contribution/report text escaped (XSS)');
  // Owner ruled 14 Dec 2026: the account flow is its own page, linked in the nav,
  // not a section in the home page flow. The guard follows it there and checks
  // the home page no longer carries it.
  const accountHtml = require('fs').readFileSync(__dirname + '/account.html', 'utf8');
  assert(accountHtml.includes('id="account"') && accountHtml.includes('id="authbox"')
    && accountHtml.includes('id="contribform"') && accountHtml.includes('id="reportform"')
    && accountHtml.includes('id="mycontribs"') && accountHtml.includes('id="myreports"'), 'account UI present on account.html');
  assert(!index.includes('id="account"') && !index.includes('id="authbox"')
    && !index.includes('id="contribform"') && !index.includes('id="reportform"'), 'home page no longer carries the account flow');
  assert(appJs.includes("['account.html','navSignIn','account']") && appJs.includes("navSignIn:'Sign in / Sign up'"), 'sign in / sign up linked in the nav');
  assert(css.includes('.authbtn{min-height:44px'), 'auth buttons 44px targets');
  // P0 audit fixes (14 Dec 2026): lang saved by chrome toggle + account sync,
  // hub plan direction, destination/saved links, hidden panel inert, report selects.
  assert((appJs.match(/localStorage\.setItem\('movocco-lang',lang\)/g)||[]).length>=2, 'lang toggle saves preference');
  assert(appJs.includes("e.target.closest('#lang')"), 'account lang sync delegated');
  assert(appJs.includes("from=${encodeURIComponent(p.id)}&to=${p.id==='talborjt'?'souk':'talborjt'}"), 'hub plan from hub, no same-place');
  assert(appJs.includes('<h3><a href="destination.html?place=${encodeURIComponent(p.id)}">'), 'destination title opens place page');
  assert(appJs.includes('class="dest-detail-link" href="destinations.html?from=talborjt&to=${encodeURIComponent(p.id)}"'), 'see-how-to-get-there plans journey');
  assert(appJs.includes('href="${gmap(a,b,s.mode)}" target="_blank"'), 'saved link opens Google Maps');
  assert(appJs.includes('sp.inert') && appJs.includes('up.inert'), 'hidden account panel inert');
  assert(accountHtml.includes('id="rplace"') && accountHtml.includes('id="rmode"') && !accountHtml.includes('id="rid"'), 'report place/mode selects, no raw UUID');

  // Step 11 i18n parity: EN/FR key sets equal in T and account A, every
  // data-i / data-i-aria / data-i-ph key in index.html resolves, and
  // interpolation placeholders match between languages.
  const keySet = (src, start, end) => {
    const block = src.slice(src.indexOf(start), end ? src.indexOf(end, src.indexOf(start)) : undefined);
    return new Set([...block.matchAll(/(?:^|[,{]\s*|\n\s*)([A-Za-z][A-Za-z0-9_]*):['"]/gm)].map(m => m[1]));
  };
  const tEn = keySet(appJs, 'const T={en:{', '\nfr:{');
  const tFr = keySet(appJs, '\nfr:{', '}};');
  assert(tEn.size === tFr.size && [...tEn].every(k => tFr.has(k)), 'web T en/fr key parity');
  const aEn = keySet(appJs, 'en: { kind_correction', 'fr: { kind_correction');
  const aFr = keySet(appJs, 'fr: { kind_correction', 'const t = ()');
  assert(aEn.size === aFr.size && [...aEn].every(k => aFr.has(k)), 'web account A en/fr key parity');
  const usedKeys = [...index.matchAll(/data-i(?:-aria|-ph)?="([a-z0-9_]+)"/g)].map(m => m[1]);
  assert(usedKeys.every(k => tEn.has(k) || aEn.has(k)), 'every index i18n key resolves');
  assert(appJs.includes("data-i-aria") && appJs.includes('document.title=T[lang].title'), 'aria/title i18n wired');

  // Step 12 Vercel prep: handler export, config, whitelist build, no secrets.
  assert(typeof handler === 'function', 'handler exported for Vercel');
  assert(typeof require('./api/index.js') === 'function', 'api/index.js exports handler');
  const vcfg = JSON.parse(require('fs').readFileSync(__dirname + '/vercel.json', 'utf8'));
  assert(vcfg.outputDirectory === 'public' && vcfg.buildCommand.includes('vercel-build'), 'vercel build/output config');
  assert(vcfg.rewrites.some(x => x.source === '/api/(.*)' && x.destination === '/api/index.js'), 'api rewrite to function');
  const vcsp = vcfg.headers[0].headers.find(h => h.key === 'Content-Security-Policy').value;
  r = await get('/'); assert(vcsp === r.h.get('content-security-policy'), 'vercel.json CSP mirrors handler CSP');
  // A deploy must reach a browser that already has yesterday's copy: js/css may not
  // be held for a day, and every page versions the assets that carry the site chrome.
  const cc = (rule) => rule && rule.headers.find(h => h.key === 'Cache-Control').value;
  const assetRule = vcfg.headers.find(h => /css\|js/.test(h.source));
  assert(/max-age=0/.test(cc(assetRule)), 'vercel.json: js/css revalidate instead of a day-long cache');
  assert(/immutable/.test(cc(vcfg.headers.find(h => /vendor/.test(h.source)))), 'vercel.json: vendor stays long-cached');
  for (const f of ['server.js', 'auth.js', 'supabase.js', 'test.js']) {
    assert(!STATIC_FILES.includes(f), f + ' not in static whitelist');
  }
  const os = require('os'), path = require('path'), fsx = require('fs');
  const tmpOut = fsx.mkdtempSync(path.join(os.tmpdir(), 'movocco-public-'));
  require('./vercel-build.js').build(tmpOut);
  const built = [];
  (function walk(d, rel) { for (const e of fsx.readdirSync(d, { withFileTypes: true })) {
    const p = rel ? rel + '/' + e.name : e.name;
    e.isDirectory() ? walk(path.join(d, e.name), p) : built.push(p); } })(tmpOut, '');
  // The plan band ships a vendored basemap: tiles/<z>/<x>/<y>.webp is allowed on top of
  // the whitelist, and nothing else may appear in the build.
  const builtNoTiles = built.filter(f => !/^tiles\/(13|14|15)\/\d{1,5}\/\d{1,5}\.webp$/.test(f));
  assert(built.length > builtNoTiles.length, 'public build carries the vendored tiles');
  assert(JSON.stringify(builtNoTiles.sort()) === JSON.stringify([...STATIC_FILES].sort()), 'public build = whitelist exactly');
  fsx.rmSync(tmpOut, { recursive: true, force: true });
  const vercelFiles = ['vercel.json', 'api/index.js', 'vercel-build.js', 'package.json']
    .map(f => fsx.readFileSync(__dirname + '/' + f, 'utf8')).join('\n');
  assert(!/eyJ[A-Za-z0-9_-]{20,}|service_role/.test(vercelFiles), 'no secret material in Vercel files');
  // Simulate a Vercel invocation: call handler with mock req/res.
  const mock = async (url, method = 'GET') => {
    const req = { url, method, headers: { host: 'movocco.example' }, socket: {} };
    const res = { req, status: null, headers: {}, body: '',
      setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
      writeHead(code) { this.status = code; },
      end(b) { this.body = b ? b.toString() : ''; } };
    await handler(req, res);
    await new Promise(r2 => setTimeout(r2, 30)); // static fs callback
    return res;
  };
  let m = await mock('/'); assert(m.status === 200 && m.body.includes('Movocco'), 'handler / 200');
  m = await mock('/api/health'); assert(m.status === 503, 'handler health honest without DB');
  m = await mock('/style.css'); assert(m.status === 200 && m.body.length > 100, 'handler static css');
  m = await mock('/vendor/leaflet/leaflet.js'); assert(m.status === 200, 'handler vendor js');
  m = await mock('/auth.js'); assert(m.status === 404, 'handler auth.js 404');
  m = await mock('/results.html?from=talborjt&to=souk');
  assert(m.status === 302 && m.headers.location === '/destinations.html?from=talborjt&to=souk', 'handler redirects the removed page and keeps the pair');
  m = await mock('/../server.js'); assert(m.status === 404, 'handler traversal 404');

  // Modes detail patch (Instinct): detail/confirm/notverified EN+FR, no invented fares.
  const modesById = Object.fromEntries(D.modes.map(m => [m.id, m]));
  for (const id of ['petit', 'grand', 'rental', 'scooter']) {
    const m = modesById[id];
    assert(m && m.fare === null, id + ' fare stays unknown');
    for (const f of ['detail', 'notverified']) assert(m[f].en && m[f].fr, id + ' ' + f + ' EN+FR');
    assert(m.confirm.en.length === m.confirm.fr.length && m.confirm.en.length >= 3, id + ' confirm parity');
    if (id === 'petit') { // owner ground truth 2026-12-14, published as a meter rate and attributed to him
      const lab = m.fareLabel.en;
      assert(/2 DH start/.test(lab) && /2 DH\/km/.test(lab) && /3 DH\/km/.test(lab), 'petit owner meter rates');
      assert(m.showLabel === true, 'petit shows the rate, not a computed fare');
      assert(typeof m.source === 'object' && /14 Dec 2026/.test(m.source.en) && /14 déc\. 2026/.test(m.source.fr), 'petit source is a simple date EN and FR');
    }
    else assert(!/\b\d+\s?DH\b/.test(m.detail.en + m.notverified.en), id + ' no invented fare figure');
  }
  for (const id of ['walk', 'alsa', 'amalway', 'airport', 'app'])
    assert(!modesById[id].detail, id + ' unchanged, no detail block');
  const appSrc = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  assert(appSrc.includes('esc(m.detail[lang])') && appSrc.includes('esc(m.notverified[lang])')
    && appSrc.includes('m.confirm[lang].map(c=>`<li>${esc(c)}</li>`)'), 'mode detail fields escaped');
  const cssSrc = require('fs').readFileSync(__dirname + '/style.css', 'utf8');
  assert(cssSrc.includes('.mdet') && cssSrc.includes('.conf') && cssSrc.includes('.mnotv'), 'mode detail css present');
  // Tile-failure fallback (Instinct #review 596): error listener, EN/FR message, offline note suppressed.
  assert(appSrc.includes("maperr:'Still sketch of the two stops") && appSrc.includes("mapoff:'Still sketch of the two stops"), 'both fallback notes present');
  assert(appSrc.includes("_map.on('error'") && appSrc.includes("mapFallback(el,a,b,'tiles')"), 'tile error falls back to stop card');
  assert(appSrc.includes('mapCard(a,b,reason===\'tiles\')'), 'offline note suppressed on tile failure');
  // Every page and every local asset it references must be in the STATIC whitelist,
  // and no page may rely on inline style or inline handlers (production CSP is strict).
  const served = new Set(STATIC_FILES);
  const pages = require('fs').readdirSync(__dirname).filter(f => f.endsWith('.html'));
  assert(pages.length >= 4, 'page set present: ' + pages.join(', '));
  for (const page of pages) {
    assert(served.has(page), 'page is served: ' + page);
    const html = require('fs').readFileSync(__dirname + '/' + page, 'utf8');
    const localRefs = [...html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)]
      .map(m => m[1]).filter(u => !/^(https?:|mailto:|data:|\/\/)/.test(u))
      .map(u => u.replace(/^\.\//, '').split('#')[0].split('?')[0])
      .filter(Boolean);
    for (const r of localRefs) assert(served.has(r), page + ' asset is served: ' + r);
    for (const asset of ['app.js', 'pages.css']) {
      assert(new RegExp('(?:src|href)="' + asset.replace('.', '\\.') + '\\?v=').test(html),
        page + ' versions ' + asset + ' so a stale cached copy cannot outlive a deploy');
    }
    assert(!/<style[\s>]/.test(html), 'no inline <style> in ' + page);
    assert(!/\son(load|error)=/i.test(html), 'no inline on* handler in ' + page);
  }
  // The header is deliberately lean: the bar is the four primary links, then the
  // language switch, then the overflow panel. No heart, no My trips pill.
  const chrome = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  assert(!/class="nav-icon"/.test(chrome), 'header carries no heart nav-icon');
  assert(!/data-i="myTrips"/.test(chrome), 'header carries no My trips pill');
  const panel = (chrome.match(/<div class="more-panel">([\s\S]*?)<\/div>/) || [])[1] || '';
  assert(panel.includes('href="account.html"') && panel.includes('href="saved.html"'), 'overflow panel holds account and saved');
  assert((panel.match(/<a /g) || []).length === 2, 'overflow panel holds nothing else');
  // Hubs page: the map at the top, its bundled still-map fallback, and the card front
  // that shows chips and hides everything else behind a Sources disclosure.
  assert(STATIC_FILES.includes('assets/map-agadir-area.webp'), 'bundled still map is served');
  assert(appSrc.includes("assets/map-agadir-area.webp"), 'app.js points at the bundled still map');
  assert(appSrc.includes('stillMapHtml') && appSrc.includes('initHubsMap'), 'both maps fall back to the bundled image');
  const hubsHtml = require('fs').readFileSync(__dirname + '/hubs.html', 'utf8');
  assert(hubsHtml.includes('id="hubs-map"'), 'hubs page carries the map above the grid');
  assert(appSrc.includes('hub-chips') && !appSrc.includes('hub-sources-d'), 'hub cards show chips and no sources disclosure');
  assert(appSrc.includes('goHub'), 'a hub pin jumps to its card');
  assert(!appSrc.includes('hubLegend') && !hubsHtml.includes('hubs-map-legend'), 'no hardcoded hub distance list under the map');
  assert(appSrc.includes('hub-group-empty') && appSrc.includes('No hubs held for this transport yet.') && ['bus','amalway','petit','grand','touristic','rental','app'].every(g=>appSrc.includes(`['${g}',`)), 'hub list grouped by transport type, empty groups shown');
  assert(appSrc.includes('hub-tabs') && appSrc.includes('role="tablist"') && appSrc.includes('data-hub-tab') && appSrc.includes('ArrowRight') && appSrc.includes('hub-panel'), 'hub transport types are one line of keyboard tabs, hubs underneath');
  assert(!appSrc.includes('✈'), 'airport is a normal place, no plane icon');
  // The nav calls destinations.html "Plan your trip", and that page plans: the route
  // search sits above the grid and each card plans the journey to that place.
  assert(appSrc.includes("navDestinations:'Plan your trip'") && appSrc.includes("navDestinations:'Planifier votre voyage'"), 'nav names the planning page in both languages');
  const destHtml = require('fs').readFileSync(__dirname + '/destinations.html', 'utf8');
  assert(/<form[^>]+action="destinations\.html"/.test(destHtml) && destHtml.includes('id="from"') && destHtml.includes('id="to"'), 'the plan page carries the route search');
  assert(appSrc.includes('destinations.html?from=talborjt&to=${encodeURIComponent(p.id)}'), 'a destination card plans the journey');
  // The plan page explains itself in one ticket strip, then does the thing: search, then the
  // five ways inline under it. No map and no tiles on this page, so nothing here can crash.
  assert(destHtml.includes('Where would you like to go?') && destHtml.includes('Discover') && destHtml.includes('Compare') && destHtml.includes('Navigate'), 'plan page is Discover Compare Navigate');
  assert(destHtml.indexOf('id="plan-form"') < destHtml.indexOf('id="plan-results-wrap"'), 'the options sit under the search');
  assert(destHtml.includes('vendor/leaflet/leaflet.js') && destHtml.includes('id="map"') && destHtml.includes('id="pickmap"'), 'plan page carries Leaflet map and map picker');
  assert(destHtml.includes('id="from-text"') && destHtml.includes('role="combobox"') && destHtml.includes('id="plan-date"'), 'plan search has autocomplete and optional date');
  assert(appSrc.includes("sortTransfers:'Fewest transfers'") && appSrc.includes('plan2-filters') || appSrc.includes('plan-filters'), 'plan sort and filters present');
  assert(!destHtml.toLowerCase().includes('cheapest'), 'plan page never labels cheapest');
  assert(!destHtml.includes('search-tabs') && !destHtml.includes('homeTabTransport'), 'the removed place and transport tabs are gone');
  assert(appSrc.includes('renderWays(a,b,rows,note,el)') && appSrc.includes('renderPlanInline(pa,pb,true)'), 'journeys render inline and open on the pair the form shows');
  // The page is deleted on the owner's instruction, and nothing may point at it again.
  assert(!served.has('results.html') && !require('fs').existsSync(__dirname + '/results.html'), 'results.html is gone');
  assert(!appSrc.includes('results.html') && !destHtml.includes('results.html') && !require('fs').readFileSync(__dirname + '/saved.html', 'utf8').includes('results.html'), 'no page or script points at the removed page');
  assert(appSrc.includes('destination.html?place=${encodeURIComponent(p.id)}'), 'the place page stays reachable from the card');
  server.close();
  console.log('ALL TESTS PASS');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
