# State of the catalogue

Owner: the catalogue chat. Update it before every publication. Rules: `LAVORO.md`. Format: `catalogo/FORMATO.md`.

## Online

| Destination | Ready places | Drafts | Routes |
|---|---|---|---|
| `albania-sud` | 15 | 6 | 1 |
| `croazia` | 11 | 6 | 1 |
| `islanda` | 23 | 50 | 2 |

## Half done: Costa Rica

Branch `claude/catalogo-costa-rica`, folder `costa-rica`. Not online and not in `indice.json`.

- Why the whole country: it is small, and its two coasts have opposite seasons, so there is a good trip in the European winter and also in September and October.
- Ready: 28 places, 12 drafts, 3 car routes from San José: 8 days (December to April), 10 days on the Caribbean side (February, March, April, September, October), 15 days (December to March). Also entry rules, driving, embassy, book, quiz, drawings, map, driving times, and two public boats in `collegamenti.json`. All `researched`, no `tip`.
- **Missing: the 28 photos.** `foto-da-scaricare.json` lists file, author and licence for each place, with one or two spares. None has been seen yet: they were chosen from title and description. The whale photo is from Mexico: Daniele said yes, do not ask again (its spare is from Iceland). The turtle page does not name a place: no good ones from Costa Rica were found. Download them from Daniele's computer, then delete that list when `foto.json` is complete.
- With placeholder photos, in a separate copy, the validator, `prova-componi.js` (18 of 18) and the app at 390x844 passed. `prova-abbina.js` gives 17 of 18: see the request below. The online map was not tested (its tile server is blocked there).
- Then: photos and credits, id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
- Trial numbers: about 30 minutes for everything except photos.

Good to know:

- Manuel Antonio closes one day a week, but the sources disagree: the park page says Monday, others say Tuesday, one says every day from December to April. The text says so: check on the ticket site before choosing the date.
- National park prices: some lists are without the 13% tax. Where it is not clear, the note says it may be added.
- The boat times for Tortuguero come from the official park page. Its price and the 1.5 hours door to door come from search results that were not opened: check them. The position of the La Pavona pier is approximate.
- The boat times and price for Drake Bay are from Wikivoyage (October 2024): check them.
- Drinking water: the Farnesina suggests bottled water, the national tourist board says tap water is good almost everywhere. The text follows the Farnesina.
- Driving only in daylight: no day needs the car after 17:00. The longest drives are about 4 hours without a stop (La Pavona to Puerto Viejo, Puerto Viejo to Guayabo), with a plan B.
- Prices to find: whale tour, Corcovado tour, guides at San Gerardo and Tortuguero, turtle night walk, hot springs, boat to Tortuguero, National Theatre. Cost per day stays empty for the three routes, as for the other destinations.
- Official sites that could not be read: `sinac.go.cr` (certificate error), `migracion.go.cr` and `travel.state.gov` (refused). The park pages of `visitcostarica.com` were used instead.
- Request to the app chat: one check in `strumenti/prova-abbina.js` ("novembre: si propone il mese più vicino, settembre") expects September to be the nearest month to November. With Costa Rica in the index the nearest is December, so it fails. Update it when Costa Rica goes in.

## Next

1. Norway, as a trial: measure time, cost and how many places get completed.
2. From those numbers, decide the size of the daily work, then schedule it. Weekly: one finished destination and a check of old data. Alternate continents.

## Gaps

- Entry rules (`entry`) of `albania-sud`, `croazia` and `islanda` were checked on 2026-12-23. Check them again before a trip.
- 11 places in Croatia and 18 in Iceland are marked `visited`: Daniele should confirm them. None has a `tip` yet.
- Cost per day is missing for the Croatia and Iceland routes: the official sources give only national averages, not the cost of these routes.
- Book chapters: 68 of 70 are checked against a source. Two legends are still `checked: false`: the dragon (`albania-sud`, `syri`) and the pasha's chicken (`croazia`, `zagreb`). Many sites tell them, but no page was read directly.

## Requests to the other chat

None.
