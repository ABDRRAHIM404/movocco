# Movocco Web — fullstack local

Frontend + backend, Node stdlib only (no dependencies, no build step).
Slogan (owner's): **Travel · Plan · Explore Morocco**.

```bash
cd apps/web
node server.js        # http://127.0.0.1:4173
node test.js          # function + security tests
```

## Live data (step 9)

Planner fares, Amalway stations and published lines read live from Supabase,
server-side only (`supabase.js`, anon role, RLS published-only — draft L95
never reaches travellers). Route pairs/notes stay in the verified bundled
pack (`data.js`): the DB holds no per-line stop order. Any DB failure falls
back to bundled data; responses label `source: "supabase" | "bundled-fallback"`.

Config via environment (never commit keys):

```bash
SUPABASE_URL=https://rfsuqexwujgusxexiqyn.supabase.co   # default, public
SUPABASE_ANON_KEY=<publishable anon key> node server.js
```

Without `SUPABASE_ANON_KEY` the server still runs on bundled data.
The browser never talks to Supabase, so CSP stays `connect-src 'self'`
(+ OpenStreetMap tiles for the vendored MapLibre map).

API: `/api/health` `/api/places` `/api/modes` `/api/trips` `/api/prices`
`/api/stations` `/api/lines` `/api/plan?from=talborjt&to=souk`
(cheapest-first, verified data only, unknown fares stay unknown).

Planner+guide equal, MapLibre/OpenStreetMap map central (Google Maps links
only), EN first + FR toggle, place search, directions links, mobile layout.
Security: CSP, nosniff, frame-deny, static allowlist, input validation, XSS escaping.
Opening `index.html` directly still works with local data (no API).
Branch `astro/movocco-app` only, never main.
