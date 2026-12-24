# State of the catalogue

Owner: the catalogue chat. Update it before every publication. Rules: `LAVORO.md`. Format: `catalogo/FORMATO.md`.

## Online

| Destination | Ready places | Drafts | Routes |
|---|---|---|---|
| `albania-sud` | 15 | 6 | 1 |
| `croazia` | 11 | 6 | 1 |
| `islanda` | 23 | 50 | 2 |
| `norvegia-occidentale` | 28 | 6 | 3 |
| `marocco-sud` | 28 | 9 | 3 |
| `costa-rica` | 28 | 12 | 3 |
| `nuova-zelanda-sud` | 26 | 12 | 3 |

## Flights and nights: format ready, **not online**

Branch `claude/voli-e-notti-formato` (24 December 2026). Daniele approved the design and its five decisions (`catalogo/PROPOSTA-VOLI-E-NOTTI.md`, section 9: do not ask again). They have **not** said to publish.

- Done: the validator checks every new key, `flights` is in `regole.json`, `FORMATO.md` describes keys and rules, `prova-valida.ps1` has 88 new cases (182 in all). All keys are optional, `format` stays 2, no app code changed.
- A variant is built as a whole route and gets the same checks. Two checks are new for every route too, and all 16 pass: the last day has no bed, and the cover photo is of a place in the route. `driving` now refuses unknown keys.
- Tested: the seven destinations give the same result as before, plus one note each with what is still unknown. The Bergen ending of the proposal, in a separate copy, is accepted, and four broken copies are refused. With all the new keys filled in, the app builds the same trips, letter by letter (72 trips), and `sommario.json` does not change. `prova-abbina.js` 22 of 22, `prova-componi.js` 32 of 32.
- Not tested: Windows PowerShell 5.1 (only PowerShell 7). The new numbers are not used by the app yet.
- `sw.js` was not written again: `build.ps1` does it at publication.

Next: the facts, on branch `claude/voli-e-notti-dati` (another chat, it merges this branch); then the app. Requests to the app chat: section 10 of the proposal. When it builds a variant, the airport that is not named stays the one of the route, also in a round trip.

## How the four destinations of 24 December were made

Norway, Morocco, Costa Rica and New Zealand are all online.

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

## Southern Morocco: online since 24 December 2026

Folder `marocco-sud`, in `indice.json` on `main`. Published with Daniele's ok.

- Why this area: Marrakech, the Atlas, the desert and the ocean fit one airport; adding Fes and the north would mean much longer drives. Daniele confirmed: only the south.
- Ready: 28 places, 9 drafts, 3 car routes from Marrakech (8, 10 and 15 days; March, April, October, November, and May for the shortest), entry rules, driving, consulate, book, quiz, map, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- The 28 photos were looked at one by one, eight were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete.
- Tried in a separate copy with the real photos and the app chat's new `prova-abbina.js`: the validator, `prova-abbina.js` (18 of 18), `prova-componi.js` (21 of 21) and the three trips at 390x844 passed. The online map was not tested.
- Book: the 28 chapters were checked again on their sources (24 December 2026); three were corrected (the last lion, the argan, the mills of Ouzoud).
- Trial numbers: about 50 minutes for everything except photos.

Good to know:

- Morocco stopped changing the clock on 20 September 2026: it stays on UTC all year, also in Ramadan. Phones and computers with old time zone data may show one hour more.
- Ramadan 2027 is about 8 February to 8 March: the routes start in March, so check the exact end and avoid the first days.
- The earthquake of September 2023 closed some places. Tinmel and the Tizi n'Test road are drafts: check them again.
- Prices to find: Telouet, Amridil, Tamnougalt, guides at Imlil, Ouzoud and Souss-Massa, camels and camp at Merzouga. Cost per day stays empty for the three routes: Daniele's decision, do not ask again.
- The longest driving day is about 5 hours (Boumalne, Todra, Merzouga).

## Costa Rica: online since 24 December 2026

Folder `costa-rica`, in `indice.json` on `main`. Published with Daniele's ok.

- Why the whole country: it is small, and its two coasts have opposite seasons, so there is a good trip in the European winter and also in September and October.
- Ready: 28 places, 12 drafts, 3 car routes from San José: 8 days (December to April), 10 days on the Caribbean side (February, March, April, September, October), 15 days (December to March). Also entry rules, driving, embassy, book, quiz, drawings, map, driving times, and two public boats in `collegamenti.json`. All `researched`, no `tip`.
- The 28 photos were looked at one by one, six were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete. The whale photo is from Mexico: Daniele said yes, do not ask again. The turtle page does not name a place. The photo of Los Quetzales (the park sign, black and white) is weak: change it if a better free one appears.
- Book: the numbers and the main claims of the 28 chapters were checked again (24 December 2026); one was corrected (Walter Ferguson was born in Panama).
- Tried in a separate copy with the real photos, together with Norway and Morocco, and the app chat's new `prova-abbina.js`: the validator, `prova-abbina.js` (18 of 18), `prova-componi.js` (24 of 24) and the three trips at 390x844 passed. The online map was not tested.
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

## New Zealand, South Island: online since 24 December 2026

Folder `nuova-zelanda-sud`, in `indice.json` on `main`. Published with Daniele's ok.

- Why the whole South Island: one airport (Christchurch) reaches everything, and the three routes cut it into a short south, a short north and a long loop, so no trip has to see it all.
- Ready: 26 places, 12 drafts, 3 car routes: 9 days (Christchurch to Queenstown, no way back), 11 days (whales and Abel Tasman) and 15 days (big loop). Months: November to April, the long one until March. Entry rules (NZeTA, visitor levy, border declaration, Australia transit), driving, embassy, book, quiz, map, 14 drawings, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- The 26 photos were looked at one by one, two were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete. In the photo of `devils-punchbowl` the waterfall is far away, behind the bridge.
- Book: the numbers and the main stories of the 26 chapters were checked again (24 December 2026): no corrections.
- Tried in a separate copy, on top of the live version, with the real photos: the validator, `prova-abbina.js` (22 of 22), `prova-componi.js` (32 of 32) and the three trips at 390x844 passed. The online map was not tested.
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

- Arrival date: day 1 is the arrival in New Zealand, but people leave Italy about two dates earlier. The app asks "Quando parti?" and lists "Prenotare i voli: Arrivo a ... il ...". For far destinations it could say "Giorno di arrivo" and remind people of the earlier departure. For now it is only in "Buono a sapersi".
- `oggi()` uses the phone's clock. A phone still on Italian time shows yesterday's day in New Zealand.
- The rune font of the book titles has no macrons: "Kura Tāwhiti" loses its line.
- The simple map writes the name twice for a base with two nights and a stop at the same place (Te Anau, Dunedin).
- The book cover animal must be one of the six in `esperimenti.js`: an unknown name would break the book and the validator does not check it. A kiwi or a penguin would fit here; for now it is the eagle (the extinct Haast's eagle).

## Flights and nights: check with fresh eyes (24 December 2026, **in progress, not online**)

Branch `claude/voli-e-notti` = `claude/voli-e-notti-dati` + `main` with the PDF. The branch `claude/voli-e-notti-aeroporti` did not exist yet. Every source is opened again and compared with the text.

| Part | State |
|---|---|
| Costa Rica, Iceland, western Norway, southern Morocco: `sleep`, `busy`, `open` | checked and corrected |
| `driving.dark`, `entry.border` of all seven | checked, no change |
| The six variants: times, boats, months, texts | checked and corrected, see below |
| Southern Albania, Croatia, New Zealand: `sleep`, `busy`, `open`; `utc_h`, `leave_before`, `keep` | **to do** |
| Proof that nothing else changed, all the tests, the trips at 390x844 | **to do** |
| Final text of this file, steps to publish, "Requests to the app chat" | **to do** |

Rule used for `busy`: the source must say to book ahead, or that beds are hard to find, for that place, or for the whole country without contradicting itself.

- Iceland 7, 8, 9 everywhere: **kept**. Wikivoyage says it in so many words for the whole country (July, August "and even in September", a month or more ahead).
- Morocco 4, 5, 6, 9, 10: kept only where Rough Guides names the place (Marrakech, the Atlas for Imlil, the Sahara for Merzouga, Agadir, Essaouira). `null` for Aït Benhaddou, Ouarzazate, Boumalne, N'Kob, Taroudant, Tafraoute: the page gives three different high seasons and does not name them.
- Costa Rica 12 to 4: kept (tourist board: hotels get busy, plan ahead). `null` for Puerto Viejo, on the Caribbean side, where the seasons are different. Tortuguero also has April and May, the other turtle season of its source.
- Norway: still `null` except Bergen. No page that opens says to book hotels ahead in July and August. "Buono a sapersi" says it, but without its source next to it: the two do not contradict each other.

Corrected or taken out so far:

- Costa Rica: San José (which area is unsafe and when), La Fortuna, Monteverde, Drake, San Gerardo de Dota (a 4x4 is advised).
- Iceland: Reykjavík, Eldborg, Búðardalur, Sauðárkrókur, Varmahlíð, Egilsstaðir, Kerlingarfjöll. They said more than the sources ("few beds", "everything on foot").
- Iceland, `is-vidgelmir`: `open` taken out (guided tour at unknown times). `is-dyrholaey`: `open` 9:00 to 18:15 added.
- Norway: Jørpeland (the 40 minutes are from Stavanger to the car park), Odda, Bergen (parking), Flåm. Morocco: Imlil, Aït Benhaddou, Ouarzazate, Taroudant, Tafraoute, Mirleft.
- **Online route changed, on this branch only, for Daniele to see:** `is-ring-road` day 10, Dyrhólaey at 09:00 instead of 08:50. guidetoiceland.is says that in the nesting season parts may be closed from about 19:00 to 9:00. The rest of the day still fits: Skógafoss is reached at about 10:20 and is planned at 11:10.

The six variants (minutes of `tempi.json` x 1.2, plus the ferries): all six hold.

- Boats and trains: Geiranger has a boat at 10:00, Nigardsbreen goes back and forth all day, Borgund is open 9:30 to 17:00, the three ferries run both ways.
- `no-fiordi-grande-traversata`, `bergen`: the text now names everything that is lost.
- `nz-alpi-e-fiordi`, `contrario`: the visit of Christchurch is taken out, because the text of that place says "il posto giusto per il primo giorno, con il fuso orario ancora addosso", and here it was day 8. The steamer at Queenstown is at 16:00, as in the route.
- Not known: the times of the glow-worm caves boat (14:00 in `contrario`) and of the steamer.

For Daniele: with a more general sentence in the text of `nz-christchurch`, which is online, the visit can go back into the variant.

## Flights and nights: facts being filled in (not online)

Branch `claude/voli-e-notti-dati`, started from `claude/proposta-voli-e-notti`. Design: `catalogo/PROPOSTA-VOLI-E-NOTTI.md`. Daniele approved the design and its five decisions; they did **not** say to publish. The new validator comes from another chat, on `claude/voli-e-notti-formato`: it is merged here and accepts everything. `FORMATO.md` comes from there too.

| Step | State |
|---|---|
| `driving.dark`, `entry.border` for all seven; `utc_h` Morocco; `leave_before` and `keep` New Zealand | done |
| `sleep` for all the bases and `open` for the edge days, all seven destinations | done, with the gaps below |
| `variants` of the two one-way routes in Norway | done |
| `variants` of `nz-alpi-e-fiordi` | done |
| `airports[]` (`before_min`, `to_town`, `sleep`) | another chat, "Catalogue: airports" |

How the values were chosen:

- `dark` is `null` for Iceland, Norway, Croatia and New Zealand: their sources only ask for care with animals at night, or say nothing. None says to avoid it.
- `open` with two times: the first is the opening, the second is the closing time **minus the length of our visit**, unless the site gives a last entry. `"light"`: open-air places on a public road, square or path, where no source mentions a gate or hours.
- `busy`: the months that the sources call busy or ask to book ahead. `avoid` and `parking` are `null` when no source speaks of them.
- Wikivoyage answers 429 after a few requests: ask for many pages in one call to its API, then wait.

Costa Rica:

- Took about 5 minutes, with the preparation of the small scripts.
- `cr-cascata-fortuna` has no `open`: the official site and Wikivoyage give no hours.
- `busy` December to April comes from the tourist board; Tortuguero has the turtle months instead.
- `cr-manuel-antonio`: open 7 to 16, visit of 4 hours, so the last start is 12:00.

Iceland:

- `is-dyrholaey` moved to 09:00: see the check below.
- `is-vidgelmir` has no `open`: only the opening hours are known (9 to 18), not the times of the guided tours, and the site of the cave is blocked here.
- `only` is written for Borðeyri and Kerlingarfjöll. For Húnavellir the area also names Blönduós, with more choice.

Western Norway:

- `busy` is known only for Bergen (May to September). For the other eight bases no page that opens says when to book ahead: `null`.
- `no-floyen`: the ticket office closes at 20:00 in September, the shortest of the months of the routes, so the last start is 18:30. Outside those months it closes earlier.
- `no-fiordi-grande-traversata`, variant `bergen`: example C of the proposal. Variant `contrario`: Ålesund to Stavanger, all the places kept.
- `no-bergen-alesund`, variant `bergen`: it could not lose Trollstigen, which is on the cover, so days 6 to 10 are written again: Trollstigen there and back in one day, and the Loen day ends in Sogndal. Variant `contrario`: Ålesund to Bergen, all the places kept.
- The opposite direction was checked: Borgund is open 9:30 to 17:00, the boat of Nigardsbreen goes back and forth all day without a timetable, Geiranger has a boat at 10:00, the ferries run both ways.

Southern Morocco:

- `ma-telouet` has no `open`: no page that opens gives the hours of the kasbah.

Southern Albania:

- `al-osum` has no `open`: it is a guided tour, and its site cannot be read from here.
- `busy` is known only for Himarë (July and August, from what Wikivoyage says about the beaches).

Croatia:

- **To check before a trip:** Plitvice. The park's page now shows only the winter hours (entrances 8 to 15, tickets until 13:00). `open` 7:00 to 14:00 comes from the summer hours on Wikivoyage (park 7:00 to 19:00, visit of 5 hours). The route goes there from May to September at 7:30.
- `busy` is known only for Plitvice (summer). For the rest of the country the source says only that prices are higher from June to September: `null`.
- Smoljanac and Lokve have no page of their own: the advice is about the villages around the park, and about Delnice.

New Zealand:

- `nz-grotte-te-anau` and `nz-queenstown` have no `open`: the site of the boats says "regular departures" but gives no times. Check them before moving these stops.
- `nz-christchurch`: from 10:00, because the Arts Centre is open 10 to 17. The garden opens at 7:00.
- `busy` December and January: Wikivoyage says that popular places are booked months ahead in the Christmas holidays. For Wānaka and Queenstown it says summer. Dunedin and Oamaru: `null`.
- `nz-alpi-e-fiordi`, variant `christchurch`: back to Christchurch, 10 days instead of 9. It loses Queenstown and gains the Moeraki boulders. The last two days have 3.9 and 5.1 hours of driving (the limit is 5.5).
- Variant `contrario`: Queenstown to Christchurch, all the places kept, with the light day in Queenstown.

## Next

1. Flights and nights: fill in `airports[]` (chat "Catalogue: airports"), finish the check with fresh eyes, then publish when Daniele says so.
2. From its numbers, decide the size of the daily work, then schedule it. Weekly: one finished destination and a check of old data. Alternate continents.

## Gaps

- Entry rules (`entry`) of `albania-sud`, `croazia` and `islanda` were checked on 2026-12-23. Check them again before a trip.
- The 11 places in Croatia and 18 in Iceland marked `visited` are confirmed by Daniele (23 December 2026): do not ask again. None has a `tip` yet: only Daniele can write them.
- Croatia for effort 2 (asked by the app chat): the 8 km visit to Plitvice stays difficulty 3, but it is now `optional`, with the park's official programme B (4 km, 3 to 4 hours) as `alternative`. Daniele decided this on 23 December 2026. Plitvice therefore shows "Facoltativa" to everyone, and its ticket is not in the total of the entrance fees.
- Cost per day is missing for the Croatia and Iceland routes: the official sources give only national averages, not the cost of these routes.
- Book chapters: 68 of 70 are checked against a source. Two legends are still `checked: false`: the dragon (`albania-sud`, `syri`) and the pasha's chicken (`croazia`, `zagreb`). Many sites tell them, but no page was read directly.

## Requests to the other chat

None.
