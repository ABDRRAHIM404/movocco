# movocco - ALSA Agadir master dataset

Built 13 December 2026 by Instinct, from the verified work of Task #5 and the fare check, not from a new scrape. Version v2: the stops file now carries price columns.

Files
- movocco-alsa-stops-v2.csv - one row per stop, 1,226 rows, now with prices. Supersedes movocco-alsa-stops.csv.
- movocco-alsa-lines.csv - one row per line, 41 rows, the airport shuttle included as L-AE.
- movocco-alsa-data-v2.json - the same two tables plus the source list, the classification rule, the price gap and the not-included list. Supersedes movocco-alsa-data.json.

## Stops file

| Column | What it is |
|---|---|
| stop_id | Alsa's own stop ID, as the feed publishes it. |
| stop_name | The stop name exactly as Alsa prints it, including the "V" suffix Alsa uses for the opposite-direction stop. |
| lat, lon | Alsa's coordinates for the stop, decimal degrees, WGS84. |
| inside_agadir | inside / outside / uncertain against the Agadir commune boundary (OSM relation 2529624), with a 200 m band. Anza, Tikiouine, Bensergao and Taddart count as outside per Abderrahim's ruling of 13 Dec 11:51. |
| area_excluded | For a stop moved out by that ruling: Anza, Tikiouine, Bensergao or Taddart. Blank otherwise. |
| reason | Why the stop sits where it does. Blank for a plain inside or outside verdict. |
| bucket_v1 | The earlier verdict before the ruling, so every move is visible. |
| lines | The lines that call at the stop, semicolon-separated. |
| line_count | How many lines that is. |
| flat_fare_lines, zone_matrix_lines, no_fare_lines | How many of the serving lines are flat-fare, zone-priced, and with no published fare. |
| price_published | The fare each serving line prints on alsa.ma, named per line: "L3 flat 4.00", "L32 zone matrix 5.50-7.50". For a zone-priced line the range is the span of the standard prices in that line's published block; the price of a journey on it depends on the zone pair, so there is no single price for the stop. |
| price_current | 5.00 for a stop inside Agadir, and only that. It is Abderrahim's ground check of 13 Dec 2026 that a city journey costs 5 DH today, not a published tariff. Blank outside Agadir and on uncertain stops, because nothing current is published or confirmed for those. |
| price_note | Why a cell is not a plain number, in one sentence. A blank price is never free. |

Counts: 345 inside, 828 outside, 53 uncertain.

## Lines file

| Column | What it is |
|---|---|
| line_code, line_name, official_name | The line as Alsa labels it, and its full published name. |
| aller_from, aller_to, retour_from, retour_to | Both terminals, each direction, as the feed names them. |
| stops_aller, stops_retour | Stop count per direction from the feed. The rendered panel shows 1,015 and 1,022 instead: the difference is 20 rows that exist only in the panel, L95 ALLER (7) and L10 RETOUR (13), printed as bare IDs with no stop names. |
| fare_shape | flat, zone matrix, none published, or airport flat. |
| fare_standard_dh, fare_ikhlas_dh, fare_transfer_dh | The three prices the tarifs page prints per line, where it prints them. |
| fare_return_dh | Only filled for L-AE: the published return price. The other lines publish no return price. |
| zone_matrix_as_published | For the 11 zone-matrix lines, the block exactly as the page renders it, flattened, values in the page's order. Not rearranged or interpreted. |
| fare_source, fare_note | Where that fare came from and what to watch for. |
| timetable_published | yes or no. 5 lines publish numbers, 36 publish only "H" placeholders and an empty frequency column. |
| timetable_as_published | The numbers for those 5. It is first and last bus plus headway, not a departure timetable, and the source does not say which direction each time belongs to. |
| inside_stop_rows, outside_stop_rows, uncertain_stop_rows | How many stop rows of that line fall in each bucket. |
| inside_stops | How many distinct stops of that line are inside Agadir. |

Fare shapes: 24 flat, 11 zone matrix, 5 with no published fare, 1 airport.

## Prices on the stops file, and the gap they leave

The source prices the line, or the zone pair on 11 lines, never the stop. So the stops file carries what is published for each serving line and says plainly where that is not a number.

Of the 345 inside-Agadir stops:
- 313 are served by at least one flat-fare line, so a published standard fare exists for them (2.50 to 4.00, the pre-January values alsa.ma still prints).
- 12 are served only by zone-priced lines (L32, L33 and their like). For those the published price is a range, 4.00 to 9.00 across those lines, and the actual cost depends on the destination zone. No per-stop price is invented for them.
- 20 are served only by lines that publish no fare at all (L1, L34, L72). For those there is no published figure of any kind.

That is the real gap: 32 of 345 inside stops have no flat published fare behind them, 12 because the line prices the journey and 20 because the line prints no fare.

## Sources and dates

- Stops, coordinates, terminals, stop counts: alsa.ma Agadir line feed behind https://www.alsa.ma/agadir/tarifs, read 13 Dec 2026 12:09 and 12:46 UTC.
- Fares and timetables: https://www.alsa.ma/agadir/tarifs, read 12 Dec 2026 20:59-21:05 UTC, re-checked 13 Dec 2026 11:38 UTC. L8 still reads 2.50 and L2 4.00, unchanged.
- Airport shuttle: https://www.alsa.ma/navette-aeroport, read 13 Dec 2026 12:10 UTC. 50 DH single, 80 DH return valid 15 days, 50-minute trip.
- Boundary: OpenStreetMap relation 2529624, the administrative boundary of Agadir, 1,106 points, about 112 km2, read 13 Dec 2026.
- Fare revision context, not used as a price table: al3omk.com/1132444.html (21 Jan 2026, quoting the president of the Grand Agadir transport groupement), ar.le360.ma (19 Jan 2026, citing Akhbar of 20 Jan 2026), alyaoum24.com/2005470.html and nrtnews.com (both 21 Jan 2026).

## What is not in this dataset, and why

1. A current per-line price. alsa.ma still prints its pre-January-2026 fares and carries no revision date. A revision did take effect on 19 January 2026, reported as 50 centimes on about half the lines and 1 dirham on the other half, with some lines unchanged, and described by the transport authority as temporary. No source publishes the post-revision price of each line, so none is invented here. The inside-city fare of 5 DH used for v1 is Abderrahim's own ground check, not a published tariff.
2. A timetable for 36 lines. The source has none.
3. Any fare for L1, L34, L72, L73 and L99, whose TARIFS block prints every value as "-", and no fare on the tarifs page for L-AE, which is why the airport row is sourced from the navette page instead.
4. Street addresses. Alsa publishes coordinates only.
5. A boundary polygon for Anza, Tikiouine, Bensergao and Taddart. OSM has point nodes for those four, not polygons, so their exclusion rests on Alsa's own stop names plus a 250 m proximity rule, and stops in those areas whose names do not carry the area name and sit more than 250 m from a named stop still count as inside. That is the known limit of the uncertain column.
