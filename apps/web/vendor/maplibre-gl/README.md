# Vendored MapLibre GL JS

- Library: MapLibre GL JS **4.7.1** (pinned — same version the app already used via CDN)
- Files: `maplibre-gl.js` (803,086 bytes), `maplibre-gl.css` (65,534 bytes)
- Source: official npm dist via https://unpkg.com/maplibre-gl@4.7.1/dist/ (downloaded 2026-12-13)
- License: BSD-3-Clause — full text in `LICENSE.txt` next to this file
  (official: https://github.com/maplibre/maplibre-gl-js/blob/v4.7.1/LICENSE.txt)
- `maplibre-gl.js` ends with a `sourceMappingURL` comment; the .map file is
  intentionally not vendored (devtools-only, file kept byte-identical to the
  official dist so its sha256 verifies against upstream).
- Why vendored: no CDN dependency, CSP stays `script-src 'self'`, works if unpkg is down.
- Tiles are NOT vendored: OpenStreetMap raster tiles load live from
  https://tile.openstreetmap.org with "© OpenStreetMap contributors" attribution,
  per the OSM tile usage policy (no bulk downloading).
- To upgrade: replace both files from the new version's dist/, update this file,
  run `node test.js`, and re-check the map + WebGL fallback in a browser.
