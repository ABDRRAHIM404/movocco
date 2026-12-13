# Step 8 seed — ALSA + Amalway into Supabase

Loaded 2026-12-13 by Astro (chef de projet), plan step 8. Re-run:
`python3 load_step8.py --dry-run` to inspect, `python3 load_step8.py` to load.
Idempotent: deterministic uuid5 ids, upsert on conflict, batched transactions
via the Supabase Management API helper. No schema change (migrations 0001–0011).

## Mapping (dataset field → table.column)

| Source | Destination |
|---|---|
| ALSA stop_id / stop_name / lat / lon | `stops.slug` (`alsa-<id>`) / `name_en`+`name_fr` (as printed) / `location` geography |
| inside_agadir, area_excluded, reason, bucket_v1, lines, price columns | structured `evidence.notes` on the stop (no classification column exists) |
| ALSA line_code / official_name | `service_patterns.slug` (`alsa-<code>`) / `name_en`+`name_fr`; L95 `status=draft`, others `published` |
| terminals, stop counts, fare_shape, stale published fares, zone matrix, timetable text | `evidence.notes` on the pattern |
| Owner ground check 5 DH city fare | `fare_rules` operator-level, `measurement=observed` |
| L-AE 50 single / 80 return (navette page) | `fare_rules` pattern-level, `measurement=published` |
| Amalway fare 5 DH, card 10 DH, top-up max 10 | `fare_rules` pattern-level, `measurement=published`, card in conditions |
| Amalway 34 stations in order | `stops.slug` (`amalway-<seq>-<name>`), `location` NULL, sequence + provenance in `evidence.notes` |
| Amalway ~45 min / L-AE 50 min | `duration_estimates` (estimated / published) |
| Dataset sources | `sources` rows (alsa feed, alsa navette, OSM boundary, owner ground check, amalway) |

## Dataset defect found and handled

`movocco-alsa-stops-v2.csv` (DevSquad #files att 9) holds **1,176 rows**, not
the 1,226 its README claims: 50 stops missing (49 outside, 1 uncertain,
alphabetical T–Z chunk). `movocco-alsa-stops.csv` v1 (att 6) holds all 1,226
with core fields identical to v2 for every common stop. The loader merges
v2-when-present + v1-core-otherwise and marks merged rows in evidence notes.
Flagged to Instinct in #review for a corrected v2 file.

## Rulings applied

- Anza / Tikiouine / Bensergao / Taddart outside Agadir (already in dataset).
- **Aghroud outside Agadir** (owner, 2026-12-13): 2 inside + 2 uncertain
  L27 Aghroud stops reclassified outside at load.
  Classification 345/828/53 → **343 inside / 832 outside / 51 uncertain**.
- 200 m uncertain band stays uncertain.
- Stale pre-January alsa.ma fares never loaded as current; evidence notes only.

## Deliberately not loaded

- `service_pattern_stops` / `boarding_points`: ALSA dataset has line
  membership, no per-line stop order; Amalway has no coordinates and
  boarding-point location is NOT NULL (exact position unverified).
- `departure_times` / `frequency_windows`: 36 ALSA lines publish no
  timetable; 5 publish first/last + headway with unknown direction;
  Amalway end time unconfirmed (`window_end` NOT NULL). Kept in evidence.
- Amalway 5-min peak headway (planned only), ~22:30 end (unconfirmed).
- Street addresses (none published), per-stop prices (source prices lines).
