// Movocco step 9: live Supabase read path (server-side only, never served).
//
// Why server-side: CSP stays 'self' (browser never talks to Supabase), the
// anon key stays in server config, and fallback is honest — every API
// response labels source: 'supabase' | 'bundled-fallback'.
// Anon role only: RLS gives SELECT on public transport tables and hides
// draft patterns (L95) from anon. No service key, no Management token here.
//
// Config (environment):
//   SUPABASE_URL       default https://rfsuqexwujgusxexiqyn.supabase.co
//   SUPABASE_ANON_KEY  publishable anon key; missing = bundled fallback
// (EXPO_PUBLIC_ variants accepted, same names the Android app uses.)
'use strict';

const DEFAULT_URL = 'https://rfsuqexwujgusxexiqyn.supabase.co';
const TTL_MS = 60 * 1000;      // short cache: fares/lines change rarely
const TIMEOUT_MS = 2500;       // planner must never hang on the DB

function config(env = process.env) {
  return {
    url: (env.SUPABASE_URL || env.EXPO_PUBLIC_SUPABASE_URL || DEFAULT_URL).replace(/\/$/, ''),
    anonKey: env.SUPABASE_ANON_KEY || env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  };
}

// Map fare_rules rows to planner modes. Identification is by operator/pattern
// slug from the step-8 seed, never by amount alone (ALSA city 5 observed and
// Amalway 5 published must not be confused).
function mapFares(rows) {
  const fares = {};
  for (const r of rows || []) {
    const op = r.operators && r.operators.slug;
    const pat = r.service_patterns && r.service_patterns.slug;
    const amount = r.amount_min == null ? null : Number(r.amount_min);
    if (amount == null) continue;
    if (op === 'alsa' && !pat) fares.alsa = { fare: amount, measurement: r.measurement, conditions: r.conditions };
    else if (pat === 'amalway-port-el-hajeb') fares.amalway = { fare: amount, measurement: r.measurement, conditions: r.conditions };
    else if (pat === 'alsa-l-ae' && !fares.airport) fares.airport = { fare: amount, measurement: r.measurement, conditions: r.conditions };
    else if (pat === 'alsa-l-ae') fares.airportReturn = { fare: amount, measurement: r.measurement, conditions: r.conditions };
  }
  // L-AE rows: single is the smaller amount, return the larger. Order in the
  // DB response is not guaranteed, so normalise by amount.
  if (fares.airport && fares.airportReturn && fares.airport.fare > fares.airportReturn.fare) {
    const t = fares.airport; fares.airport = fares.airportReturn; fares.airportReturn = t;
  }
  return fares;
}

function createDb({ fetchImpl = fetch, env = process.env, ttlMs = TTL_MS, log = console } = {}) {
  const { url, anonKey } = config(env);
  let cache = null;      // { at, data }
  let failUntil = 0;     // negative cache: don't hammer a down DB
  let inflight = null;   // dedupe concurrent refreshes

  async function get(path) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const r = await fetchImpl(`${url}/rest/v1${path}`, {
        headers: { apikey: anonKey, ...(anonKey.startsWith('eyJ') ? { Authorization: `Bearer ${anonKey}` } : {}), Prefer: 'count=exact' }, // sb_publishable_ keys go in apikey only, not Bearer
        signal: ctrl.signal,
      });
      if (!r.ok) throw new Error(`supabase ${path} HTTP ${r.status}`);
      return { rows: await r.json(), range: r.headers.get('content-range') };
    } finally { clearTimeout(timer); }
  }

  async function load() {
    if (!anonKey) throw new Error('SUPABASE_ANON_KEY not set');
    const [fares, patterns, stations, stops] = await Promise.all([
      get('/fare_rules?select=amount_min,amount_max,measurement,conditions,operators(slug),service_patterns(slug)'),
      // status filter is belt-and-braces: RLS already hides drafts from anon.
      get('/service_patterns?select=slug,name_en,name_fr,mode_id,status&status=eq.published&order=slug'),
      get('/stops?select=slug,name_en&slug=like.amalway-*&order=slug'),
      get('/stops?select=slug&limit=1'),
    ]);
    const total = stops.range && stops.range.includes('/') ? Number(stops.range.split('/')[1]) : null;
    return {
      source: 'supabase',
      fares: mapFares(fares.rows),
      // Draft patterns (L95) must never reach travellers, even if RLS changes.
      lines: patterns.rows.filter(p => p.status === 'published')
        .map(p => ({ slug: p.slug, en: p.name_en, fr: p.name_fr, mode: p.mode_id })),
      amalwayStations: stations.rows.map(s => s.name_en),
      stopsTotal: Number.isFinite(total) ? total : null,
    };
  }

  // Returns live data or null (caller falls back to bundled data.js).
  async function live() {
    if (cache && Date.now() - cache.at < ttlMs) return cache.data;
    if (Date.now() < failUntil) return null;
    if (!inflight) {
      inflight = load()
        .then(data => { cache = { at: Date.now(), data }; return data; })
        .catch(err => { failUntil = Date.now() + 5000; log.error(`[movocco] supabase live read failed, bundled fallback: ${err.message}`); return null; })
        .finally(() => { inflight = null; });
    }
    return inflight;
  }

  const webCache=new Map();
  async function webData(key){
    const hit=webCache.get(key);
    if(hit && Date.now()-hit.at<ttlMs) return hit.data;
    if(!anonKey) throw new Error('SUPABASE_ANON_KEY not set');
    const {rows}=await get('/web_data?select=payload,updated_at&key=eq.'+encodeURIComponent(key));
    if(!rows.length) throw new Error('web_data missing: '+key);
    const data=rows[0].payload; webCache.set(key,{at:Date.now(),data}); return data;
  }
  async function geometry(ref){
    if(!anonKey) throw new Error('SUPABASE_ANON_KEY not set');
    const q=ref?('&ref=eq.'+encodeURIComponent(ref)):'';
    const {rows}=await get('/line_geometries?select=ref,osm_relation,name,from_name,to_name,length_km,geometry,stops&order=ref'+q);
    return rows;
  }
  return { live, url, webData, geometry };
}

module.exports = { createDb, mapFares, config, DEFAULT_URL };
