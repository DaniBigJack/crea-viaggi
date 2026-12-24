# State of the catalogue

Owner: the catalogue chat. Update it before every publication. Rules: `LAVORO.md`. Format: `catalogo/FORMATO.md`.

## Online

| Destination | Ready places | Drafts | Routes |
|---|---|---|---|
| `albania-sud` | 15 | 6 | 1 |
| `croazia` | 11 | 6 | 1 |
| `islanda` | 23 | 50 | 2 |
| `norvegia-occidentale` | 28 | 6 | 3 |

## The three new destinations not online yet

Branch `claude/awesome-hawking-sa2qko` holds Morocco, Costa Rica and New Zealand. Morocco and Costa Rica are ready and wait for Daniele's ok; New Zealand misses its last photos.

- **Photos can be downloaded from the cloud**, slowly. Wikimedia refuses 1024 px (error 400): ask for 1280 px, or 960, and make it 1024 here. Error 429 is a temporary limit: wait the seconds in `retry-after`, one request at a time. On 23 December 2026 Norway took about half an hour, then Wikimedia refused 20 times in a row: stop there and try again later. Look at every photo: one showed another waterfall.
- Tried all together with placeholder photos: the validator, `prova-componi.js` (27 of 27) and the 12 new trips at 390x844, five screens each, passed. `prova-abbina.js` gives 16 of 18, and 18 of 18 with the app chat's new version, online since 24 December 2026.
- With all seven destinations 31.5% of the possible answers find a trip; with three it is 7.8%.

## Western Norway: online since 24 December 2026

Folder `norvegia-occidentale`, in `indice.json` on `main`. Published with Daniele's ok.

- 28 places, 6 drafts, 3 car ferries, 3 routes (12, 10 and 7 days, June to September). All `researched`.
- The 28 photos were looked at one by one, and author and licence checked on Wikimedia Commons (23 December 2026). `bordalsgjelet` has no free photo, so it is a draft and waits in the three routes.
- All tests pass, with the real photos, and the three trips at 390x844. The online map was not tested (its tile server is blocked in the cloud).

Good to know:

- The ferry Geiranger-Hellesylt is suspended since 4 September 2026, until further notice. It is a draft: check it again in spring 2027.
- Trollstigen, Aurlandsfjellet, Saudafjellet and the old Strynefjell road open between May and the end of June.
- Prices to find: the car on the Hjelmeland-Nesvik ferry. The Nigardsbreen boat price is from 2025: check it in spring 2027.
- Book: every chapter shown is checked. Only `bordalsgjelet` is not, and it is a draft.
- Climate is the 1991-2020 average for Bergen, because Open-Meteo had reached its daily limit.
- Use the cloud environment `crea-viaggi`: it already allows the sites needed. `visitnorway.com` refuses automatic reading.

## Southern Morocco: ready, waiting for Daniele's ok

Branch `claude/awesome-hawking-sa2qko`, folder `marocco-sud`. Not online and not in `indice.json`.

- Why this area: Marrakech, the Atlas, the desert and the ocean fit one airport; adding Fes and the north would mean much longer drives. Daniele confirmed: only the south.
- Ready: 28 places, 9 drafts, 3 car routes from Marrakech (8, 10 and 15 days; March, April, October, November, and May for the shortest), entry rules, driving, consulate, book, quiz, map, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- The 28 photos were looked at one by one, eight were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete.
- Tried in a separate copy with the real photos and the app chat's new `prova-abbina.js`: the validator, `prova-abbina.js` (18 of 18), `prova-componi.js` (21 of 21) and the three trips at 390x844 passed. The online map was not tested.
- The app chat's new test is online since 24 December 2026. Then: id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
- Book: the 28 chapters were checked again on their sources (24 December 2026); three were corrected (the last lion, the argan, the mills of Ouzoud).
- Trial numbers: about 50 minutes for everything except photos.

Good to know:

- Morocco stopped changing the clock on 20 September 2026: it stays on UTC all year, also in Ramadan. Phones and computers with old time zone data may show one hour more.
- Ramadan 2027 is about 8 February to 8 March: the routes start in March, so check the exact end and avoid the first days.
- The earthquake of September 2023 closed some places. Tinmel and the Tizi n'Test road are drafts: check them again.
- Prices to find: Telouet, Amridil, Tamnougalt, guides at Imlil, Ouzoud and Souss-Massa, camels and camp at Merzouga. Cost per day stays empty for the three routes: Daniele's decision, do not ask again.
- The longest driving day is about 5 hours (Boumalne, Todra, Merzouga).
- Request to the app chat: two checks in `strumenti/prova-abbina.js` expect no trip in November ("novembre: si propone il mese più vicino, settembre" and "novembre, 5 giorni: servono due cambi"). With Morocco in the index they fail, because Morocco has November trips. Update them when it goes in.

## Costa Rica: ready, waiting for Daniele's ok

Branch `claude/awesome-hawking-sa2qko`, folder `costa-rica`. Not online and not in `indice.json`.

- Why the whole country: it is small, and its two coasts have opposite seasons, so there is a good trip in the European winter and also in September and October.
- Ready: 28 places, 12 drafts, 3 car routes from San José: 8 days (December to April), 10 days on the Caribbean side (February, March, April, September, October), 15 days (December to March). Also entry rules, driving, embassy, book, quiz, drawings, map, driving times, and two public boats in `collegamenti.json`. All `researched`, no `tip`.
- The 28 photos were looked at one by one, six were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete. The whale photo is from Mexico: Daniele said yes, do not ask again. The turtle page does not name a place. The photo of Los Quetzales (the park sign, black and white) is weak: change it if a better free one appears.
- Book: the numbers and the main claims of the 28 chapters were checked again (24 December 2026); one was corrected (Walter Ferguson was born in Panama).
- Tried in a separate copy with the real photos, together with Norway and Morocco, and the app chat's new `prova-abbina.js`: the validator, `prova-abbina.js` (18 of 18), `prova-componi.js` (24 of 24) and the three trips at 390x844 passed. The online map was not tested.
- The app chat's new test is online since 24 December 2026. Then: id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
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

## Half done: New Zealand, South Island

Branch `claude/catalogo-nuova-zelanda`, folder `nuova-zelanda-sud`. Not online and not in `indice.json`.

- Why the whole South Island: one airport (Christchurch) reaches everything, and the three routes cut it into a short south, a short north and a long loop, so no trip has to see it all.
- Ready: 26 places, 12 drafts, 3 car routes: 9 days (Christchurch to Queenstown, no way back), 11 days (whales and Abel Tasman) and 15 days (big loop). Months: November to April, the long one until March. Entry rules (NZeTA, visitor levy, border declaration, Australia transit), driving, embassy, book, quiz, map, 14 drawings, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- **Missing: the 26 photos.** `foto-da-scaricare.json` lists page, author and licence for each place, with spares. None has been seen yet: they were chosen from title and description, so look at each one. For `devils-punchbowl` the titles only say "walking track": check that the waterfall is in the picture, or look for another. Download them from Daniele's computer, then delete that list when `foto.json` is complete.
- With placeholder photos, in a separate copy, the validator, `prova-componi.js` (18 of 18), the three trips, the book and the six questions at 390x844 passed. `prova-abbina.js` gives 16 of 18: see the request below. The online map was not tested there.
- Then: photos and credits, id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
- Trial numbers: about 45 minutes for everything except photos.

Good to know:

- The Haast Pass road (SH6, Makarora to Haast) was closed by slips on 5 December 2026 and reopened the same day at 13:00, with slower speeds where a bridge is damaged (NZTA traffic bulletin, read on 23 December). The 15-day route uses it on day 5. It can close again after heavy rain: the texts tell people to check the road.
- Prices to find: the evening penguin visit at Oamaru (its site was not readable). Cost per day is empty for the three routes: it needs real quotes for car and hotels.
- Road news: `journeys.nzta.govt.nz/traffic-bulletins` opens from the cloud. Not readable from there: nzta.govt.nz, mpi.govt.nz, newzealand.com, teara.govt.nz, nzhistory.govt.nz. Their facts come from other official pages, or were left out.
- The server's times are optimistic. On the Milford days `drive_h` is set by hand to 5, because the park says 2.5 hours each way.
- Climbs (`up_m`) are unknown for all walks: the park pages do not give them.
- The star photo was taken in the Hooker valley, inside the same dark sky reserve as Tekapo.
- The Māori stories come from Ngāi Tahu, park (DOC), Tohu Whenua and Wikipedia pages. Keep them respectful, and change them only with a source.

Requests to the app chat:

- `strumenti/prova-abbina.js`: "novembre: si propone il mese più vicino, settembre" and "novembre, 5 giorni: servono due cambi" fail, because New Zealand has November trips. Update them when it goes in.
- Arrival date: day 1 is the arrival in New Zealand, but people leave Italy about two dates earlier. The app asks "Quando parti?" and lists "Prenotare i voli: Arrivo a ... il ...". For far destinations it could say "Giorno di arrivo" and remind people of the earlier departure. For now it is only in "Buono a sapersi".
- `oggi()` uses the phone's clock. A phone still on Italian time shows yesterday's day in New Zealand.
- The rune font of the book titles has no macrons: "Kura Tāwhiti" loses its line.
- The simple map writes the name twice for a base with two nights and a stop at the same place (Te Anau, Dunedin).
- The book cover animal must be one of the six in `esperimenti.js`: an unknown name would break the book and the validator does not check it. A kiwi or a penguin would fit here; for now it is the eagle (the extinct Haast's eagle).

## All four new destinations

Branch `claude/awesome-hawking-sa2qko` holds Norway, Morocco, Costa Rica and New Zealand together, with the latest `main`. Only Norway is in `indice.json`; Morocco and Costa Rica have their photos and wait for the app chat; New Zealand misses its photos.

- **Photos can be downloaded from the cloud**, slowly. Wikimedia refuses 1024 px (error 400): ask for 1280 px, or 960, and make it 1024 here. Error 429 is a temporary limit: wait the seconds in `retry-after`, one request at a time. On 23 December 2026 Norway took about half an hour, then Wikimedia refused 20 times in a row: stop there and try again later. Look at every photo: one showed another waterfall.
- Tried all together with placeholder photos: the validator, `prova-componi.js` (27 of 27) and the 12 new trips at 390x844, five screens each, passed. `prova-abbina.js` gives 16 of 18, and 18 of 18 with the app chat's new version on branch `claude/project-thread-gv0t0u`: that must go online before Morocco, Costa Rica or New Zealand. Norway passes with the old one.
- With all seven destinations 31.5% of the possible answers find a trip; with three it is 7.8%.

## Western Norway: ready, waiting for Daniele's ok

Folder `norvegia-occidentale`, in `indice.json` on branch `claude/awesome-hawking-sa2qko`. Not on `main` yet.

- 28 places, 6 drafts, 3 car ferries, 3 routes (12, 10 and 7 days, June to September). All `researched`.
- The 28 photos were looked at one by one, and author and licence checked on Wikimedia Commons (23 December 2026). `bordalsgjelet` has no free photo, so it is a draft and waits in the three routes.
- All tests pass, with the real photos, and the three trips at 390x844. The online map was not tested (its tile server is blocked in the cloud).

Good to know:

- The ferry Geiranger-Hellesylt is suspended since 4 September 2026, until further notice. It is a draft: check it again in spring 2027.
- Trollstigen, Aurlandsfjellet, Saudafjellet and the old Strynefjell road open between May and the end of June.
- Prices to find: the car on the Hjelmeland-Nesvik ferry. The Nigardsbreen boat price is from 2025: check it in spring 2027.
- Book: every chapter shown is checked. Only `bordalsgjelet` is not, and it is a draft.
- Climate is the 1991-2020 average for Bergen, because Open-Meteo had reached its daily limit.
- Use the cloud environment `crea-viaggi`: it already allows the sites needed. `visitnorway.com` refuses automatic reading.

## Southern Morocco: photos ready, waits for the app chat

Branch `claude/awesome-hawking-sa2qko`, folder `marocco-sud`. Not online and not in `indice.json`.

- Why this area: Marrakech, the Atlas, the desert and the ocean fit one airport; adding Fes and the north would mean much longer drives. Daniele confirmed: only the south.
- Ready: 28 places, 9 drafts, 3 car routes from Marrakech (8, 10 and 15 days; March, April, October, November, and May for the shortest), entry rules, driving, consulate, book, quiz, map, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- The 28 photos were looked at one by one, eight were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete.
- Tried in a separate copy with the real photos and the app chat's new `prova-abbina.js`: the validator, `prova-abbina.js` (18 of 18), `prova-componi.js` (21 of 21) and the three trips at 390x844 passed. The online map was not tested.
- Then: the app chat's new test online, id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
- Book: the 28 chapters were checked again on their sources (24 December 2026); three were corrected (the last lion, the argan, the mills of Ouzoud).
- Trial numbers: about 50 minutes for everything except photos.

Good to know:

- Morocco stopped changing the clock on 20 September 2026: it stays on UTC all year, also in Ramadan. Phones and computers with old time zone data may show one hour more.
- Ramadan 2027 is about 8 February to 8 March: the routes start in March, so check the exact end and avoid the first days.
- The earthquake of September 2023 closed some places. Tinmel and the Tizi n'Test road are drafts: check them again.
- Prices to find: Telouet, Amridil, Tamnougalt, guides at Imlil, Ouzoud and Souss-Massa, camels and camp at Merzouga. Cost per day stays empty for the three routes: Daniele's decision, do not ask again.
- The longest driving day is about 5 hours (Boumalne, Todra, Merzouga).
- Request to the app chat: two checks in `strumenti/prova-abbina.js` expect no trip in November ("novembre: si propone il mese più vicino, settembre" and "novembre, 5 giorni: servono due cambi"). With Morocco in the index they fail, because Morocco has November trips. Update them when it goes in.

## Costa Rica: photos ready, waits for the app chat

Branch `claude/awesome-hawking-sa2qko`, folder `costa-rica`. Not online and not in `indice.json`.

- Why the whole country: it is small, and its two coasts have opposite seasons, so there is a good trip in the European winter and also in September and October.
- Ready: 28 places, 12 drafts, 3 car routes from San José: 8 days (December to April), 10 days on the Caribbean side (February, March, April, September, October), 15 days (December to March). Also entry rules, driving, embassy, book, quiz, drawings, map, driving times, and two public boats in `collegamenti.json`. All `researched`, no `tip`.
- The 28 photos were looked at one by one, six were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete. The whale photo is from Mexico: Daniele said yes, do not ask again. The turtle page does not name a place. The photo of Los Quetzales (the park sign, black and white) is weak: change it if a better free one appears.
- Book: the numbers and the main claims of the 28 chapters were checked again (24 December 2026); one was corrected (Walter Ferguson was born in Panama).
- Tried in a separate copy with the real photos, together with Norway and Morocco, and the app chat's new `prova-abbina.js`: the validator, `prova-abbina.js` (18 of 18), `prova-componi.js` (24 of 24) and the three trips at 390x844 passed. The online map was not tested.
- Then: the app chat's new test online, id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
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

## Half done: New Zealand, South Island

Branch `claude/catalogo-nuova-zelanda`, folder `nuova-zelanda-sud`. Not online and not in `indice.json`.

- Why the whole South Island: one airport (Christchurch) reaches everything, and the three routes cut it into a short south, a short north and a long loop, so no trip has to see it all.
- Ready: 26 places, 12 drafts, 3 car routes: 9 days (Christchurch to Queenstown, no way back), 11 days (whales and Abel Tasman) and 15 days (big loop). Months: November to April, the long one until March. Entry rules (NZeTA, visitor levy, border declaration, Australia transit), driving, embassy, book, quiz, map, 14 drawings, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- **Missing: the 26 photos.** `foto-da-scaricare.json` lists page, author and licence for each place, with spares. None has been seen yet: they were chosen from title and description, so look at each one. For `devils-punchbowl` the titles only say "walking track": check that the waterfall is in the picture, or look for another. Download them from Daniele's computer, then delete that list when `foto.json` is complete.
- With placeholder photos, in a separate copy, the validator, `prova-componi.js` (18 of 18), the three trips, the book and the six questions at 390x844 passed. `prova-abbina.js` gives 16 of 18: see the request below. The online map was not tested there.
- Then: photos and credits, id in `indice.json`, `build.ps1`, tests, and Daniele's ok to publish.
- Trial numbers: about 45 minutes for everything except photos.

Good to know:

- The Haast Pass road (SH6, Makarora to Haast) was closed by slips on 5 December 2026 and reopened the same day at 13:00, with slower speeds where a bridge is damaged (NZTA traffic bulletin, read on 23 December). The 15-day route uses it on day 5. It can close again after heavy rain: the texts tell people to check the road.
- Prices to find: the evening penguin visit at Oamaru (its site was not readable). Cost per day is empty for the three routes: it needs real quotes for car and hotels.
- Road news: `journeys.nzta.govt.nz/traffic-bulletins` opens from the cloud. Not readable from there: nzta.govt.nz, mpi.govt.nz, newzealand.com, teara.govt.nz, nzhistory.govt.nz. Their facts come from other official pages, or were left out.
- The server's times are optimistic. On the Milford days `drive_h` is set by hand to 5, because the park says 2.5 hours each way.
- Climbs (`up_m`) are unknown for all walks: the park pages do not give them.
- The star photo was taken in the Hooker valley, inside the same dark sky reserve as Tekapo.
- The Māori stories come from Ngāi Tahu, park (DOC), Tohu Whenua and Wikipedia pages. Keep them respectful, and change them only with a source.

Requests to the app chat:

- `strumenti/prova-abbina.js`: "novembre: si propone il mese più vicino, settembre" and "novembre, 5 giorni: servono due cambi" fail, because New Zealand has November trips. Update them when it goes in.
- Arrival date: day 1 is the arrival in New Zealand, but people leave Italy about two dates earlier. The app asks "Quando parti?" and lists "Prenotare i voli: Arrivo a ... il ...". For far destinations it could say "Giorno di arrivo" and remind people of the earlier departure. For now it is only in "Buono a sapersi".
- `oggi()` uses the phone's clock. A phone still on Italian time shows yesterday's day in New Zealand.
- The rune font of the book titles has no macrons: "Kura Tāwhiti" loses its line.
- The simple map writes the name twice for a base with two nights and a stop at the same place (Te Anau, Dunedin).
- The book cover animal must be one of the six in `esperimenti.js`: an unknown name would break the book and the validator does not check it. A kiwi or a penguin would fit here; for now it is the eagle (the extinct Haast's eagle).

## Next

1. Finish Norway (above).
2. From its numbers, decide the size of the daily work, then schedule it. Weekly: one finished destination and a check of old data. Alternate continents.

## Gaps

- Entry rules (`entry`) of `albania-sud`, `croazia` and `islanda` were checked on 2026-12-23. Check them again before a trip.
- The 11 places in Croatia and 18 in Iceland marked `visited` are confirmed by Daniele (23 December 2026): do not ask again. None has a `tip` yet: only Daniele can write them.
- Croatia for effort 2 (asked by the app chat): the 8 km visit to Plitvice stays difficulty 3, but it is now `optional`, with the park's official programme B (4 km, 3 to 4 hours) as `alternative`. Daniele decided this on 23 December 2026. Plitvice therefore shows "Facoltativa" to everyone, and its ticket is not in the total of the entrance fees.
- Cost per day is missing for the Croatia and Iceland routes: the official sources give only national averages, not the cost of these routes.
- Book chapters: 68 of 70 are checked against a source. Two legends are still `checked: false`: the dragon (`albania-sud`, `syri`) and the pasha's chicken (`croazia`, `zagreb`). Many sites tell them, but no page was read directly.

## Requests to the other chat

None.
