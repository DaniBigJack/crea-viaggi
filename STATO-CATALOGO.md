# State of the catalogue

Owner: the catalogue chat. Update it before every publication. Rules: `LAVORO.md`. Format: `catalogo/FORMATO.md`.

## Online

| Destination | Ready places | Drafts | Routes |
|---|---|---|---|
| `albania-sud` | 15 | 6 | 1 |
| `croazia` | 11 | 6 | 1 |
| `islanda` | 23 | 50 | 2 |

## Half done: western Norway

Branch `claude/zen-carson-6uzk76`, folder `norvegia-occidentale`. Not online and not in `indice.json`.

- Ready: 29 places, 5 drafts, 3 car ferries, 3 routes (12, 10 and 7 days, June to September), entry rules, book, quiz, map, driving times. All `researched`. It is a new summer route.
- **Missing: the 29 photos.** Wikimedia refuses downloads from the cloud machine, even with the public repository address as contact (tried slowly, 23 December 2026), and Openverse allows 10 searches a day there. They have to be downloaded from Daniele's computer. `foto-da-scaricare.json` lists the chosen file, author and licence for 28 places, with spares; none has been looked at in full size yet. Delete that list when `foto.json` is complete. `bordalsgjelet` has no photo: find one with a free licence, or make the place a draft.
- With placeholder photos, in a separate copy, the validator, `prova-abbina.js`, `prova-componi.js` and the app at 390x844 all passed. The online map was not tested (its tile server is blocked there).
- Then: photos and credits, id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
- Trial numbers: about 1 h 25 min for everything except photos.

Good to know:

- The ferry Geiranger-Hellesylt is suspended since 4 September 2026, until further notice. It is a draft: check it again in spring 2027.
- Trollstigen, Aurlandsfjellet, Saudafjellet and the old Strynefjell road open between May and the end of June.
- Prices to find: Floibanen in summer, Nigardsbreen road and boat, the car on the Hjelmeland-Nesvik ferry.
- Climate is the 1991-2020 average for Bergen, because Open-Meteo had reached its daily limit.
- Use the cloud environment `crea-viaggi`: it already allows the sites needed. `visitnorway.com` refuses automatic reading.

## Half done: southern Morocco

Branch `claude/catalogo-marocco`, folder `marocco-sud`. Not online and not in `indice.json`.

- Why this area: Marrakech, the Atlas, the desert and the ocean fit one airport; adding Fes and the north would mean much longer drives. Daniele confirmed: only the south.
- Ready: 28 places, 9 drafts, 3 car routes from Marrakech (8, 10 and 15 days; March, April, October, November, and May for the shortest), entry rules, driving, consulate, book, quiz, map, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- **Missing: the 28 photos.** `foto-da-scaricare.json` lists file, author and licence for each place, with spares. None has been seen yet: they were chosen from title and description. `ait-mansour` has no spare. Download them from Daniele's computer, then delete that list when `foto.json` is complete.
- With placeholder photos, in a separate copy, the validator, `prova-componi.js` (18 of 18) and the app at 390x844 passed. `prova-abbina.js` gives 16 of 18: see the request below. The online map was not tested (its tile server is blocked there).
- Then: photos and credits, id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
- Trial numbers: about 50 minutes for everything except photos.

Good to know:

- Morocco stopped changing the clock on 20 September 2026: it stays on UTC all year, also in Ramadan. Phones and computers with old time zone data may show one hour more.
- Ramadan 2027 is about 8 February to 8 March: the routes start in March, so check the exact end and avoid the first days.
- The earthquake of September 2023 closed some places. Tinmel and the Tizi n'Test road are drafts: check them again.
- Prices to find: Telouet, Amridil, Tamnougalt, guides at Imlil, Ouzoud and Souss-Massa, camels and camp at Merzouga. Cost per day stays empty for the three routes: Daniele's decision, do not ask again.
- The longest driving day is about 5 hours (Boumalne, Todra, Merzouga).
- Request to the app chat: two checks in `strumenti/prova-abbina.js` expect no trip in November ("novembre: si propone il mese più vicino, settembre" and "novembre, 5 giorni: servono due cambi"). With Morocco in the index they fail, because Morocco has November trips. Update them when it goes in.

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

1. Finish Norway (above).
2. From its numbers, decide the size of the daily work, then schedule it. Weekly: one finished destination and a check of old data. Alternate continents.

## Gaps

- Entry rules (`entry`) of `albania-sud`, `croazia` and `islanda` were checked on 2026-12-23. Check them again before a trip.
- 11 places in Croatia and 18 in Iceland are marked `visited`: Daniele should confirm them. None has a `tip` yet.
- Cost per day is missing for the Croatia and Iceland routes: the official sources give only national averages, not the cost of these routes.
- Book chapters: 68 of 70 are checked against a source. Two legends are still `checked: false`: the dragon (`albania-sud`, `syri`) and the pasha's chicken (`croazia`, `zagreb`). Many sites tell them, but no page was read directly.

## Requests to the other chat

None.
