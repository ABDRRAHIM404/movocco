# Movocco Web — fullstack local

Frontend + backend, Node stdlib only (no dependencies, no build step).
Slogan (owner's): **Travel · Plan · Explore Morocco**.

```bash
cd apps/web
node server.js        # http://127.0.0.1:4173
node test.js          # function + security tests
```

## Live data

ALL data reads live from Supabase, server-side only (`supabase.js`, anon
role, RLS public-read): `web_data` (bootstrap places/hubs/modes/routes/
trips/prices/phrases + guides/explore/wisdom content) and
`line_geometries` (real OSM road geometry per ALSA/Amalway line, drawn
on the Leaflet maps). There is no bundled dataset: if the database
cannot be read, the API answers 503 `{source:"unavailable"}` and the
page says data is unavailable. Migration: `supabase/migrations/0012`.

Config via environment (never commit keys):

```bash
SUPABASE_URL=https://rfsuqexwujgusxexiqyn.supabase.co   # default, public
SUPABASE_ANON_KEY=<publishable anon key> node server.js
```

Without `SUPABASE_ANON_KEY` data endpoints answer 503 unavailable.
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

## Vercel hosting (step 12 — prepared, deploy with owner)

Owner chose Vercel (resume the paused project). Code is ready; no deploy
has been done from here. **Vercel project settings:**

- **Root Directory: `apps/web`** (not repo root)
- Framework Preset: **Other** (no build framework; `vercel.json` in
  `apps/web` sets build command `node vercel-build.js` and output
  directory `public`)
- Production branch: `astro/movocco-app` until owner merges to main

How it runs: `api/index.js` re-exports the same request `handler` that
`node server.js` runs locally; `vercel.json` rewrites `/api/*` to that
function. Static files are copied by `vercel-build.js` from the
`server.js` STATIC whitelist into `public/` — server-only modules
(`server.js`, `auth.js`, `supabase.js`) are never static assets and
cannot be fetched. CSP/security headers are set by the handler for API
responses and mirrored in `vercel.json` for CDN-served static files
(keep the two in sync; `test.js` asserts the CSP matches).

**Environment variables to set in Vercel** (names only — values never
committed):

| Name | Value |
|---|---|
| `SUPABASE_URL` | `https://rfsuqexwujgusxexiqyn.supabase.co` (public) |
| `SUPABASE_ANON_KEY` | publishable anon key from Supabase dashboard (server env only) |
| `COOKIE_SECURE` | optional `1` (Vercel HTTPS already sets `Secure` via `x-forwarded-proto`) |

Without `SUPABASE_ANON_KEY` the deployed site still answers on bundled
data (`source: "bundled-fallback"`) and auth returns honest 503.

**Session limitation (known, accepted for now):** sessions live in
server memory (step 10 design — Supabase tokens never reach the
browser). On Vercel serverless, instances restart and multiply, so a
signed-in user may be asked to sign in again when their session lands
on a fresh instance. Auth degrades honestly (re-login prompt), never
breaks or leaks. A shared session store is a later decision; putting
Supabase tokens in a cookie was rejected for this step.

**Deploy checklist:** 1) Resume Vercel project. 2) Root Directory
`apps/web`, Framework Other. 3) Set env vars above. 4) Deploy branch
`astro/movocco-app`. 5) Verify `/`, `/api/health`
(`source: "supabase"`), map pins, EN/FR, sign-in. 6) In Supabase
dashboard set Auth Site URL/redirects to the Vercel domain and confirm
the "Confirm email" setting before public launch.
