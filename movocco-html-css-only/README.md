# Movocco — Agadir HTML/CSS stop-to-stop interface

This static site uses only HTML and CSS. Open `index.html` in a browser. Map links and OpenStreetMap embeds require an internet connection.

## What's included
- A tourist-facing origin and destination search form, with native stop-name suggestions.
- Five ALSA lines: L-AE, L2, L3, L5, L42, with **376 ordered stops** in outbound and return directions, sourced from the user's `Movocco_Agadir_ALSA_Research.xlsx`.
- Collapsible bus-stop lists; users choose a line and direction before the lists appear.
- Three on-demand, real stop-sequence examples from the dataset in `journey.html` (opened through specific links).
- Taxi fare illustration (2 MAD start + 2 MAD/km day; 3 MAD start + 3 MAD/km night), with hypothetical 3 km and 5 km examples.
- Three provided taxi hubs and OpenStreetMap links.

## Critical HTML/CSS limitation
The search form is an interface, not an automatic journey engine. Without JavaScript or a backend, HTML/CSS cannot read submitted origin/destination parameters to calculate, filter and rank all matching itineraries. Therefore `results.html` intentionally does **not** show unrelated ALSA routes as search results. It shows a helpful no-match state instead.

Stop lists and coordinates originate from research and should be independently reviewed before public release; copying publicly available data does not itself establish republication rights. Do not label uncertain fares or coordinates as officially confirmed. The five bus line published fare summaries are not necessarily per-stop segment prices.

No backend, GPS route engine, live departures, sign-in, or active data capture is implemented.
