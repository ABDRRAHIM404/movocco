# Movocco Web — fullstack local

Frontend + backend, Node stdlib only (no dependencies, no build step).

```bash
cd apps/web
node server.js        # http://127.0.0.1:4173
node test.js          # function + security tests
```

API: `/api/health` `/api/places` `/api/modes` `/api/trips` `/api/prices`
`/api/stations` `/api/plan?from=talborjt&to=souk` (cheapest-first, verified data only).

Planner+guide equal, Google Maps embed central (no API key), EN first + FR toggle,
place search, directions links, mobile layout. Unknown fares stay unknown.
Security: CSP, nosniff, frame-deny, static allowlist, input validation, XSS escaping.
Opening `index.html` directly still works with local data (no API).
Branch `astro/movocco-app` only, never main.
