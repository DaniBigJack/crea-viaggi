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
