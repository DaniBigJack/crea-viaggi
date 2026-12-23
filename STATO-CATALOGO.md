# State of the catalogue

Owner: the catalogue chat. Update it before every publication. Rules: `LAVORO.md`. Format: `catalogo/FORMATO.md`.

## Online

| Destination | Ready places | Drafts | Routes |
|---|---|---|---|
| `albania-sud` | 15 | 6 | 1 |
| `croazia` | 11 | 6 | 1 |
| `islanda` | 23 | 50 | 2 |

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
