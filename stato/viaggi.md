# Routes added to places already ready

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Rides that come by often, a visit for who lands early: online since 25 December 2026

Two keys that the app already reads. Format, validator, 68 new cases in `prova-valida.ps1` (52 refused, 16 accepted), data.

**`every_min` on a ride.** Whole minutes, 1 to 240, on a `train`, `bus` or `cable_car`. Refused: zero, decimals, text, a list, more than 240, `ferry`, `boat`, `flight`, `transfer`, `overnight`, `book_ahead` `true`, longer than from the first to the last ride of `runs` or `runs_back`. A note if no route reads it: no `at`, or a ride from or to an airport. `null` = not known.

We wrote the usual gap in the middle of the day, the longer of the two ways and of weekdays and weekends. `runs` ends where the gaps become more than double: a last bus alone in the night is not in it.

| Ride | Minutes | Source |
|---|---|---|
| `es-bus-cristianos-gigantes` | 40 | titsa.com, line 473: 30 to 35 on weekdays, 40 at weekends |
| `es-bus-puerto-icod`, `es-bus-icod-garachico`, `es-bus-puerto-garachico` | 45 | line 363: 30 on weekdays, 30 to 60 at weekends. After 20:00 a hole of two hours from Garachico, so `runs_back` ends there |
| `es-bus-puerto-orotava` | 60 | line 345 |
| `es-bus-laguna-puerto` | 50 | line 103. From Puerto nothing between 19:05 or 19:15 and 21:10 |
| `es-bus-laguna-santacruz` | 15 | line 15: 10 to 15 |
| `es-bus-laguna-hidalgo` | 30 | line 50 |
| `es-bus-cristianos-medano` | 60 | line 470 |
| `pl-treno-wieliczka` | 30 | kolejemalopolskie.com.pl, table valid until 13 March 2027 |
| `tr-bus-antalya-cirali`, `tr-bus-cirali-kas` | 60 | lycian-way.com: the minibus of the village leaves every hour from 9 to 17, less often from mid-November to March or April. The other bus comes by more often |
| `jp-treno-kyoto-nara`, `jp-treno-uji-nara` | 30 | japan-guide.com, e4107 and e3976 |
| `jp-treno-osaka-himeji` | 15 | e3504 |
| `jp-treno-kinosaki-amanohashidate`, `jp-bus-ine` | 60 | e3991, e3996 |
| `jp-treno-osaka-koyasan` | 30 | e4904: 20 to 30 |
| `jp-treno-kurama` | 20 | e3933, e3967: 15 to 20 |
| `jp-bus-ohara` | 30 | e3955 |

- **The titsa.com tables have no season or end date**; the ones of Kraków end in March; japan-guide.com speaks of the whole year and gives no last ride, so there the app stops at 21:00. To be read again with the hours of the rides.
- **Not written, because the app does not read it** on the ride from the landing or to the flight: line 40 (30 minutes), line 10 (40), the train of Kraków airport (30), Haruka and Rapi:t from Kansai (30).
- **Not written, because no source says it for our months:** in Turkey the bus Antalya to Phaselis (every 30 minutes in November), Kaş to Kınık, Fethiye to Letoon. `jp-treno-nara-osaka`: only "several an hour". `jp-bus-tanabe-hongu`: about every two hours, last bus not known.
- **Few rides, so never:** lines 342, 343, 348, 355, 482, and everything with a booked seat.

**Los Gigantes:** `at` 09:25 and 15:05 are back in `es-bus-sud` and `es-bus-isola`. With a landing at 23:00 the app takes the bus of 10:05, at 1:30 the one of 12:45. No landing is refused any more because of the bus. In the winter months a landing between 4:15 and 4:45 in the night is refused because it would be dark at the cliffs: with the wait for the bus this is 66 cases of 13,824, before it was 26 (4:30 and 4:45 only).

**`early_visits` on a route.** One or two places for a first day without visits. The validator refuses a place that is a draft, in a day of the route or of a variant, not `difficulty` 1, longer than 2 hours, without `open`, not free, with `weather`, `guide`, `pickup` or a booking, closed in a month of the route, more than 40 minutes from the first bed; without a car also without `car_free` `true` or with another `base`. A note if day 1 has a visit already.

| Route | Place |
|---|---|
| `no-lofoten-dieci` | `no-harstad-porto` |
| `no-grande-nord` | `no-orto-botanico` |
| `no-tromso-senja` | `no-storgata` |
| `mx-giro-dei-maya`, `mx-valladolid-e-cenote` | `mx-puerto-morelos` |
| `jp-neve-terme-castelli` | `jp-sumiyoshi`, now `car_free` `true`: 10 minutes by local train from Namba, where the bed is, and the station is a few steps away (japan-guide.com, e4007) |

Seen in the app with landings at 6:00 and 10:00 in every month; from 16:00 on nothing is added. The price does not change, and without flight hours the trips are the same.

**`car_free` not written, because it would not be true** in about the minutes of `tempi.json`:
- `fi-circolo-polare`: bus 8 takes 30 minutes, the car 11. At weekends the first one is at 11:20 and then there is one every 75 minutes (timetable 2026-2027 of visitrovaniemi.fi).
- `es-el-medano`: line 470 takes an hour, the car 20 minutes; and `es-bus-isola` already goes there.
- `es-vilaflor`: line 482, three rides a day at weekends.
- `es-montana-amarilla`: see "Spare places for «Su misura»".

**Second round, online since 25 December 2026.** Five new places, all free, easy, at most 1.5 hours. Routes with `early_visits`: 23 of 77, before 11. Routes with at least one swap in `prova-scambi`: 8, before 6 (new: `jp-monti-sacri`, Sumiyoshi for the castle park; `cr-da-un-parco-all-altro`, Cartago for Bellavista).

| Routes | Place | Photo | Notes |
|---|---|---|---|
| the five of `nuova-zelanda-sud` | `nz-otukaikino`, wetland walk of 1.2 km | new, from the DOC page, CC BY 4.0 | `open` 08:30 to 16:15 is ours: the car park gate closes at 18:00 and in June it is dark at 17:00. Position: centre of the map on the DOC page |
| `es-bus-sud`, `es-bus-isola` | `es-las-vistas`, beach | `los-cristianos`, which shows the islet of this beach | on foot from the bed |
| the three of `costa-rica` | `cr-bellavista-fuori`, square, old fort from outside, Parque Nacional | `museo-nazionale`, taken from outside | not after dark (Rough Guides). Price of parking not checked |
| `no-fiordi-grande-traversata` | `no-gamle-stavanger-passeggiata` | `gamle-stavanger` | on the way from the airport to Jørpeland. Price of parking not checked. The place with the museum ticket stays as it was |
| `jp-monti-sacri` | `jp-parco-castello`, without the tower | `castello-osaka` | not for `jp-tre-citta-piano`: the castle is already on day 3 |

Landing at any hour from 5:00 to 12:00 adds the visit in every month of these routes; from 16:00 nothing is added. The reversed variants (`contrario`) start from another town and add nothing.

**Still without, 28 routes, and why.** The usual reason is the photo: on 25 December Wikimedia answered 429 and we stopped, the robots.txt of Openverse closes `/v1/images/` to programs, Flickr is closed, the photo files of Unsplash are outside our network. **On 26 December 2026 Unsplash opened: the first five routes of this table now have their visit, see "Photos from Unsplash for the drafts".**

| Routes | First bed | What there is |
|---|---|---|
| `hr-plitvice-inverno` | Zagreb | done on 26 December 2026: `hr-tkalciceva` |
| `jp-kyoto-nara-osaka` | Kyoto | done on 26 December 2026: `jp-honganji` |
| `jp-tre-citta-piano` | Osaka | done on 26 December 2026: `jp-nakanoshima` |
| `no-fiordi-due-settimane`, `no-treno-bergen-flam` | Bergen | done on 26 December 2026: `no-bergenhus` |
| `is-costa-sud`, `is-quattro-giorni`, `is-ghiaccio-piano` | Hella | draft `is-aegissidufoss`: photo (searched on Unsplash too, nothing), and the state of the track outside summer |
| the five of `marocco-sud` | Marrakech | `ma-menara` is ready since 26 December 2026, but not surely free (70 dirhams on visitmarrakech.com), so it cannot be an early visit |
| `fi-rovaniemi-piano`, `fi-grande-nord` | Rovaniemi | draft `fi-giardino-artico`: only the photo (searched on Unsplash too, nothing). Winter hours of the church not found |
| `no-stavanger-bergen-flam`, `no-fiordi-senza-fretta` | Stavanger | the old town is already in the trip. Øvre Holmegate: no position, no photo |
| `hr-laghi-canyon`, `hr-laghi-e-mulini` | Smoljanac | the old fort of Drežnik Grad (slunj-rastoke.hr): position not found, free entry only on a hiking page, no photo |
| `es-bus-nord` | La Laguna | the García Sanabria park in Santa Cruz is free and always open (webtenerife.co.uk), but needs the tram and a walk; position and photo missing |
| `mx-yucatan-piano`, `mx-laguna-e-foresta` | Puerto Morelos | Playa Delfines in Cancún: position, hours and photo missing |
| `no-lofoten-piano` | Svolvær | nothing with an open source, a position and a photo |
| `no-tromso-inverno`, `no-tromso-aurora` | Tromsø, on foot | the Perspektivet museum now has a ticket; hours of the library and of the lit path at Prestvannet not found |
| `fi-inari-sami` | Inari, on foot | hours of Sajos and of the church not found |
| `tr-costa-licia`, `tr-cirali-e-antalya` | Çıralı, on foot | the beach is already in both; nothing found in the village |

**A source of photos that works: doc.govt.nz.** Only images labelled "DOC" are CC BY 4.0 (its copyright page), with the name of the photographer. Those labelled "Creative Commons" there are non-commercial, "©" is closed: both not for us. No "DOC" photo on the pages of the short walks at Haast Pass and Arthur's Pass, so no spare place for Blue Pools or Castle Hill.

**Checks, with main `3d49c60` merged:** `build.ps1` refuses nothing. `prova-voli` in eight parts, `^th` too: 185, 186, 200, 191, 191, 187, 186, 206; `prova-componi` 228, `prova-abbina` 34, `prova-costi` 23, `prova-pagine` 93, `prova-google` 34, `prova-scambi` 27, `prova-vecchi` 4, `prova-trasloco` alone 28: all passed. After that only the `open` hours of `nz-otukaikino` changed: build, `prova-voli` `^nz-`, `prova-scambi`, `prova-trasloco` repeated, passed. The 12 changed trips at 390x844 with a landing at 9:00: the visit is on day 1, no page errors, nothing wider than the screen. Not run: `prova-regole`, `prova-valida.ps1` (the validator did not change).

**Crete, not touched here.** `every_min` 60 is true for `gr-bus-rethymno-chania` and `gr-bus-heraklion-rethymno` in the tables of ktelherlas.gr of 14 April 2027, 13 May, 17 June, 14 September and 5 October 2026. Not for `gr-bus-heraklion-agios`: in May 2026 there were four or five rides a day at weekends. `early_visits`: none, every route has a visit on day 1.

**Checks, with main `f6e0538` merged:** `build.ps1` refuses nothing. `prova-valida` 262 of 262 in each of the three parts, `prova-voli` in seven parts 175, 164, 170, 159, 163, 167, 173, `prova-componi` 217, `prova-abbina` 34, `prova-costi` 18, `prova-pagine` 69, `prova-google` 34, `prova-scambi` 27, `prova-vecchi` 4: all passed. `prova-trasloco` failed once (22 of 28) right after the other tests, then passed 28 of 28 four times out of four alone, and three out of three on `main`. In the failed run the old address kept opening the saved app instead of sending on to the new one. Why is not known: the app chat should look before the address really changes. The nine trips that changed looked at in 390x844: no errors, nothing wider than the screen.

## Ten more routes from the places already ready: online since 24 December 2026

**Why.** Fewer people who answer the six questions and get no trip. No new places, no new photos, no limit in `regole.json` changed. Counted with `abbina.js` on all 29,700 answers (4 to 14 days, 12 months, 3 budgets, 3 climates, 5 levels of wild, 5 of effort).

**Answers without a trip: from 34.3% to 11.9%** (10,183 to 3,533). After the Canary Islands 24.8%, New Zealand and Iceland 16.9%, Croatia and Norway 13.3%, Japan 11.9%. Still weak: warm with effort 1 (29%), cold (22%), 4 days (19%), April (20%).

| Route | Days | Months | `difficulty` | Beds (nights) |
|---|---|---|---|---|
| `es-tenerife-tre-case` | 10 | all | 1 | Los Cristianos 4, La Laguna 2, Puerto de la Cruz 3 |
| `es-due-isole-piano` | 13 | all | 1 | Los Cristianos 3, Valle Gran Rey 3, San Sebastián 1, La Laguna 2, Puerto de la Cruz 3 |
| `nz-stelle-e-pinguini` | 10 | all | 1 | Christchurch 2, Oamaru 1, Dunedin 2, Tekapo 2, Christchurch 2 |
| `nz-balene-tutto-anno` | 13 | all | 2 * | Christchurch 2, Kaikōura 2, Christchurch 1, Oamaru 1, Dunedin 2, Tekapo 2, Christchurch 2 |
| `is-quattro-giorni` | 4 | May to Sep | 2 * | Hella 1, Vík 1, Reykjavík 1 |
| `is-ghiaccio-piano` | 7 | May to Sep | 2 * | Hella 2, Vík 1, Suðursveit 2, Hella 1 |
| `hr-plitvice-inverno` | 5 | Nov to Mar | 1 | Zagreb 1, Slunj 2, Zagreb 1 |
| `no-fiordi-piano` | 8 | May to Oct | 2 * | Bergen 1, Flåm 3, Loen 2, Ålesund 1 |
| `no-fiordi-due-settimane` | 13 | Jun to Sep | 2 * | Bergen 2, Flåm 3, Sogndal 1, Loen 2, Geiranger 2, Åndalsnes 1, Ålesund 1 |
| `jp-tre-citta-piano` | 13 | Oct to May | 2 * | Osaka 4, Nara 2, Kyoto 6 |

\* Also proposed for effort 1: the app takes out at most two stops of difficulty 2, no day stays empty, and the title of the day does not name them.

**Decisions**
- 13 days and not 14: with one day of margin the same route answers 12, 13 and 14 days, and no day is a filler.
- `car_extra` only for the two Iceland routes, where every parking fee is known (31 and 46 euros per car). Everywhere else something is missing (Croatia: see below), so the cost is "da calcolare".
- Winter is written honestly: snow and ice on the road to Tekapo (`plan_b`, and a free day before the flight), short days and closed paths at Plitvice, the New Year closures in Japan.
- `hr-plitvice`, `cost_note`: added the winter price, 10 euros from 1 November 2026 to 31 March 2027 (official price list). `cost_eur` stays the summer one, so nobody pays more than the app says.
- New Zealand, `good_to_know`: the sentence on winter now says which trips run all year (whales, albatrosses, stars) and which do not (Milford).
- `official_domains`: added `gob.mx` and `caribemexicano.travel`, as asked by the Mexico chat.
- **Croatia, `car_extra` still left out, on purpose.** The parking at Plitvice is now in the official price list (1.50 euros an hour in Mar–May and Oct–Nov, 2 in Jun–Sep, no price for Dec–Feb: about 12 euros for a visit of 6 hours in summer), and `strumenti/prezzi.json` has the tolls. But the parking at Plitvice was **not** the only piece missing, as its notes say. Checked on 24 December 2026:
  - `hr-laghi-canyon`: three nights in Skradin, where parking is private and paid ([FAQ of the Krka park](https://npkrka.hr/en_us/informacije/f-a-q/)), no price given; the parking at Zeleni vir; a night in Zagreb.
  - `hr-laghi-e-mulini`: the parking at Zeleni vir; a night in Zagreb.
  - `hr-plitvice-inverno`: two nights in Zagreb; the parking at Plitvice from December to February.
  - Known: Rastoke 2 euros an hour in the zone next to the mills, 0.40 in the other two ([official page of 2023](https://slunj-rastoke.hr/en/rastoke-ticket-and-parking-information/)). In the centre of Zagreb the street has a limit of 2 or 3 hours, so the night needs a garage. The web search gives 13 to 26 euros a day from one travel site, which does not open from here: too weak, and it would be the largest part of the figure.
  - With a price for a garage in Zagreb, one for Skradin and one for Zeleni vir the three figures can be made.

**Not certain**
- New Zealand: the official road site and the page of the Oamaru penguins could not be read from here. The hour of the penguins changes with the season: the route says to ask and book.
- Norway in May and October: the mountain road to Geiranger can be closed (`plan_b`: straight to Ålesund). The fee for leaving the car in another town is unknown.
- Croatia: from November to April snow tyres, or chains in the car, are compulsory (Foreign Ministry, [country sheet](https://www.viaggiaresicuri.it/schede_paese/pdf/HRV.pdf), updated 10 September 2026): now in `good_to_know` and in the `plan_b` of `hr-plitvice-inverno`. The photos of Plitvice are of the good season, and the text says so.
- The two New Zealand routes share many places with each other, and so do the two Canary ones.
- Legs longer than 3 hours without a stop on the way: `is-ghiaccio-piano` day 6 (3.1 h), New Zealand up to 3.9 h.

**Tests** (after merging main fb88fec): `build.ps1` refuses nothing; `prova-componi` 130 of 130, `prova-voli` 110 of 110, `prova-costi` 18 of 18. **`prova-abbina` 21 of 22, one is red**: "quando non c'è niente, un viaggio vicino si trova sempre". It finds no mistake (0 and 0), but it also wants to meet at least once two small changes next to big single ones (`coppie > 0`). With ten more routes that never happens: tried on all the 3,533 answers without a trip, 0 without a near trip, 0 wrong changes, 0 pairs. The test belongs to the app chat and was not touched: it needs a small made-up catalogue for that case. In the browser at 390 x 844: every route in two months, one with effort 1 and one with 2 or 3, preview with all the days, trip created with a false database, all the days and the five tabs: no error, no missing photo, nothing wider than the screen. Not tried: a real iPhone, map tiles and weather (no network here).

**Seen in the app, not touched:** the length of daylight can read "16h60" instead of "17h00" (`no-fiordi-piano`, 7 May 2027).

## Short trips: online since 24 December 2026

Published with Daniele's ok. Made by the overview chat on `claude/focused-albattani-8g1suv`.

**Why.** Before, no answer with 4 or 5 days found a trip, and only 8% of those with effort 1.

| Route | Days | Months | Effort |
|---|---|---|---|
| `ma-marrakech-e-oceano` | 5 | January, March to May, October to December | 1 |
| `ma-marrakech-e-montagna` | 5 | March to May, October, November | 2 |
| `hr-laghi-e-mulini` | 5 | May to October | 2 |
| `no-bergen-e-flam` | 5 | May to October | 2 |
| `al-berat-e-tirana` | 4 | May to October | 2 |
| `al-pietra-e-acqua` | 6 | May to October | 2 |
| `is-costa-sud` | 6 | May to September | 3 |

- Only ready places, photos and driving times already in the catalogue. Existing routes are unchanged. Cost per day is empty, as for the others.
- Answers that find a trip: 32% before, 48% after. With "Sono flessibile": 51% before, 77% after. 4 days 52%, 5 days 71%, effort 1 22%.
- February is left out of `ma-marrakech-e-oceano` because of Ramadan (8 February to 8 March 2027, about).
- `no-bergen-e-flam`: no time for the train, because the 09:35 of the other routes was only used for June to September.
- `is-costa-sud`: the only short trip in a cold place. October is left out: ice and early dark on the roads were not checked. Three of its days got more stops on 24 December 2026: see the Iceland section.
- `hr-laghi-e-mulini`: Plitvice at 08:30, not 07:30, because in October the park may already have the later opening.
- New `open`, from sources read again on 24 December 2026: `no-stegastein` `"light"` (open all hours, all year), `al-kala` 9:00 to 15:30 (gate staffed 9 to 18), `hr-rastoke` `"light"` (tickets at any hour), `ma-essaouira-spiaggia` `"light"` (public beach).
- **Checks at publication**, together with the flight times of the app chat: `build.ps1` nothing refused; `prova-abbina.js` 22 of 22; `prova-componi.js` 49 of 49; `prova-voli.js` 46 of 46; the seven trips at 390x844 (Programma, Mappa, Info), and the proposals for 5 days in April, June and October. Not tested: the online map, the PDF, a real phone.

**What would help most next** (a rough count with made-up routes and approximate climates, not facts): after Japan, a winter-sun place with short trips such as the Canary Islands (+8 points), then Sri Lanka, Scotland, northern Vietnam, Finnish Lapland. Still weak: cold climate (28%), effort 1 (22%), 13 and 14 days. Daniele decides.

## Hours written only in the texts, all destinations, 28 December 2026

A small script looked for places without `open` whose text speaks of hours. Filled: see `costa-rica.md`, `islanda.md`, `creta.md`, `norvegia-occidentale.md`, `thailandia.md`, and `al-ppalermo` 09:00-18:00, from its own text (about 9-19 in summer, months June to September; himara.net does not open from this network).

**To check first: two published days that can find the place closed.** Not changed.

- `is-selvaggia` day 4, `is-glaumbaer` at 14:00: closed on Saturdays and Sundays from 21 September, so on 25 and 26 September 2027. Read on northiceland.is on 28 December 2026 (weekdays only, 10-16, from 21 September to 20 October).
- `al-pietra-e-acqua` day 3, `al-gjiro` at 15:00, in October: a web search gives for himara.net 9-16 from October to April and 9-14 on Sunday; another guide (visitsaranda.net) 9-17. **Neither page was opened:** himara.net is not among the sites allowed here.

**Left empty (lead chat, 28 December 2026: `al-gjiro`, `hr-krka` and `gr-fortezza` stay so):**

- `gr-fortezza`: the guides disagree, see `creta.md`.
- `al-gjiro` (castle of Argirocastro): 9-19 from May to September, "shorter" from October to April. `open` has one pair of hours for the whole year: the shortest would refuse the published days of summer too.
- `hr-krka`: npkrka.hr, opened on 28 December 2026: from 8 from April to 15 October (closes at 18 in April, 19 in May, 20 from June to August, 19 in September, 18 in October), 9-17 from 16 October. The shortest, 09:00-14:00, would refuse `hr-laghi-canyon` day 3 at 08:30, which is right from May to September. Without the second half of October it would be 08:00-15:00.
- `pl-sant-adalberto`: the hours are only those of the little museum below, June to September. `ro-sinagoga`: the guides disagree.
- Boats with hours not known: `es-balene`, `is-husavik`, `no-balene-andenes`.
- Drafts without a length of visit: `az-arnel`, `az-gruta-carvao`, `jp-kokoen`.

## Opening hours in `open`, 29 December 2026: the whole round

Places without `open` in the 23 destinations online: 122 before, 54 now. Each destination has its section with the same title in its own file; Albania and Croatia, with no file, are here.

**Albania**

- **`"light"`, our judgement**, free open country in their own text: `al-bogove`, `al-vjosa`, `al-gjipe`, `al-benje` (free in 2026, but there are works and a ticket may come: check in spring). At the end of September the written evening at Bënjë, 17:30-19:00, ends about 35 minutes after sunset.
- **Left empty:** `al-syri` (a small ticket at the gate; guides say 7-19, 8-20 or until 16 in winter); `al-butrint` (search results: 8:30-20 from April to October, last entry 18; 9-17:30 in winter; butrint.al and himara.net are closed here); `al-osum` (guide); `al-bazar` (a town, also in the evening); `al-gjiro` (nothing new, see above).
- **`al-himare` is for the sunset:** `open: "sunset"` since 29 December 2026.

**Croatia**

- **`"light"`, our judgement:** `hr-cetina`, a spring seen from the edge, free.
- `hr-krka` stays without `open` as decided, but its hours by month are now in `cost_note` (npkrka.hr, the same on 28 and 29 December 2026).
- `hr-visovac`: `closed_dates` 2 and 15 August, and a `warning`: the FAQ of the park says that on those days the island is open only to pilgrims. No hours of the boat: the tickets are sold on the spot.
- **Left empty:** `hr-vranjaca` (10-18 or 9-19, pages closed here), `hr-zrmanja` (guide), `hr-zeleni-vir`.
- **Zeleni vir and Vražji prolaz, to check before summer.** A search result said that floods and landslides damaged the canyon and that visits are prohibited. ju-priroda.hr, opened on 29 December 2026, does not say so: the access road is being rebuilt, and people arrive from Donji Ložac near Brod na Kupi or on foot from the station of Skrad. No date on the page. pins-skrad.hr, zelenivir.com.hr and novilist.hr are closed here. **The lead chat found on the web, in search results,** that the place opened on 25 April 2026, on foot from Skrad because the road is closed to cars, and that the ban was of autumn 2025: the trips stay, the `warning` too. Trips: `hr-laghi-canyon` day 6, `hr-laghi-e-mulini` day 3.

**Trips written at an hour that does not fit** (not changed; told to the lead chat): the Geiranger boat, see `norvegia-occidentale.md`; the whales of Kaikoura, check-in at 10:00 and not 10:30, see `nuova-zelanda-sud.md`; Glaumbær at the weekend after 20 September, see above.

**The key that was missing** is there since 29 December 2026: `open: "sunset"`, on `al-himare`, `ma-erg-chebbi` and `nz-oamaru`.

**`strumenti/misura-posti.js`:** 1,478 places offered and 700 with a day, the same before and after, and the same in every destination.

**Hours of trips corrected on 29 December 2026, with Daniele's yes** (only hours: days, order, places, beds and airports are the same):

| Trip and day | Before | Now |
|---|---|---|
| `no-fiordi-grande-traversata` day 9 (variant `bergen` too), `no-bergen-alesund` day 7 and variant `bergen` day 1 | Geiranger boat 14:30 | 13:30 |
| Variant `contrario` of both, day 4 | boat 10:00, Flydalsjuvet 11:45 | 9:00, 10:45 |
| `no-fiordi-due-settimane` day 10 | boat 10:30 | 11:15 |
| `nz-balene-e-baie` day 4, `nz-balene-tutto-anno` day 4 | whales 10:30 | 10:00, the check-in |
| `is-ring-road` day 6 | Hverir 17:00, Dimmuborgir 18:00 | 16:05, 17:30 |

`is-selvaggia` day 4 (Glaumbær) stays: only the warning on the place. **Who already has one of these trips** finds the new hours at the next opening with the network, because the days are made again from the catalogue; the list of things to book shows the new hour of the boat too. Compared 695 trips made with the catalogue online (f62c782) and with this one, 107 of them changed by people: all open, and nothing else is different.
- **30 December 2026, hours chat.** `al-butrint` 09:00-15:00: butrint.al, visitor information: 8:30-20:00 from April to October (last entry 18:00), 9:00-17:30 from November to March (last entry 15:00); the shorter kept.
- `hr-vranjaca` 09:00-16:45: visitdugopolje.com: May and September 9-18, June to August 9-19, April and October 10-17, November to March by appointment; last tour one hour before closing. True in May to September, the months of the trips, **not in April and October** (10:00 then). `hr-zeleni-vir` 10:00-15:30: zelenivir.com.hr, announcement of the 2026 season: every day 10-17, tickets until 16:00, access road closed to cars. The season began on 25 April 2026 and is over: the site says closed until spring, without the day it ended. `hr-laghi-e-mulini` also goes in October, so the `warning` says it: read the 2027 season in April.
- **`al-gjiro` still empty, with a proposal:** gjirokastra.org says 9-19 from April to September and 9-17 from October to March. `al-canyon-riviera` day 4 is at 16:30 (June to September), `al-pietra-e-acqua` at 15:00 (to October): with 16:30 moved to 15:00, `open` 09:00-15:00 would be true all year. The page says "open all year round" and nothing about Mondays, while we have it closed on Mondays in winter.
- `al-syri` still empty: akzm.gov.al has no page about it that answers.

## What the catalogue still misses: summer + cold + cheap (29 December 2026)

Measured with invented trips on top of the five winter trips of that day. Cold means an average maximum below 16 °C, cheap at most 80 euros a day. The best shape is **13 days, no car, effort 1, May to August**: at 70 euros 136 answers reach three trips and 10 empty ones get a first trip; at 95 euros 114 and 6; with effort 2 and 70 euros 103 and 10. June to August only: 108 to 111. June and July only: 56 to 59.

Average maximum in May, June, July, August (climate tables of Wikipedia, 1991-2020 except El Alto, whose years were not read; to be checked with the national service):

| Place | May | June | July | August | viaggiaresicuri.it, read on 29 December 2026 |
|---|---|---|---|---|---|
| Puerto Montt, Chile (lakes and Chiloé) | 12.9 | 10.5 | 10.2 | 11.2 | nothing against this area; state of emergency further north (Araucanía, Biobío, Arauco); red alert for El Niño 2026-2027 |
| Puno, Peru | 15.5 | 14.8 | 14.9 | 15.7 | asks people to avoid the inner parts of the country: **no** |
| El Alto, Bolivia | 14.4 | 14.0 | 13.5 | 13.7 | asks people to avoid buses between towns; robberies around Lake Titicaca: **no** |
| Buenos Aires, Aeroparque | 18.4 | 15.5 | 14.4 | 16.5 | cold only in June and July |
| Montevideo | 18.5 | 15.6 | 14.7 | 16.7 | not read; cold only in June and July |

**First choice: the lakes of Chile and Chiloé** (Puerto Varas, Puerto Montt, Castro, perhaps Valdivia). Not checked yet: the real cost of a day (guides go from about 45 to 130 dollars), what stays open and which boats run from May to August, rain and short days, photos.

## Trips of 29 December 2026

Moved here from `STATO-CATALOGO.md`.

**Chile, the lakes and Chiloé, two trips without a car, online since 29 December 2026, with Daniele's yes.** 13 days (about 60 euros a day) and 8 days (about 70), April, May and July to October. Answers with fewer than three trips and with none: 282 and 13 to 229 and 11; without a car 950 and 35 to 749 and 27. Details in `stato/cile-laghi.md`. With Chile the limit for walks in `prova-voglie` went from 85% to 84%, with Daniele's yes.

**Nepal, two trips without a car, online since 29 December 2026.** 8 days in the valley (about 53 euros a day, October to April) and 12 days with Bandipur and Pokhara (about 50, October to March). Winter smog and the road to Pokhara, broken by the flood of August 2026, are said in the texts. Who asks for walks sees one in 88.0% of the cases, so the limit is 85% again. Details in `stato/nepal.md`; read the state of the road again before every season.

**Northern Vietnam, two trips without a car, online since 29 December 2026, with Daniele's yes.** Hanoi and Ninh Binh in 7 days (about 55 euros a day), Hanoi, Cat Ba and Ninh Binh in 10 (about 50), October to May. Answers with fewer than three trips and with none: 320 and 14 to 282 and 13; without a car 1,144 and 37 to 950 and 35. Details in `stato/vietnam-nord.md`.

**Five cheap winter trips without a car, 29 December 2026, online.** Baltic capitals 13 and 7 days (all year), Nile 11, Thailand 13 and 6; only places and photos already here. Answers with fewer than three trips and with none: 584 and 15 to 320 and 14; without a car 1,965 and 45 to 1,144 and 37. With `claude/vietnam-nord` too: 464 and 13 to 264 and 13, 1,494 and 40 to 881 and 33. Details in `stato/baltici.md`, `egitto-nilo.md`, `thailandia.md`. What is left is mostly summer + cold + cheap: next destination in `stato/viaggi.md`.

**Five more trips without a car, 29 December 2026, online with Daniele's yes.** Tenerife 11 and 5 days, Tatra 8 and 11, southern Sri Lanka 11, all with places and photos already here. Answers without a car (29,700) with fewer than three trips: 3,627 to 1,965; empty: 66 to 45. With `claude/vietnam-nord` too: 1,494 and 40. Details in the three files of `stato/`.

**Gaps of the app, measured on 26 December 2026, night** on all 29,700 answers (4 to 14 days, "any month" left out), after six more routes without a car, all with places already online (`es-bus-tre-montagne`, `es-bus-mare-e-vulcano`, `es-bus-due-settimane`, `pl-valli-e-dunajec`, `pl-re-sale-legno`, `no-pulpito-e-bergen`): **29 without any trip (92 before) and 101 without a trip when people do not want a car (358 before)**. Of these 101: wildness 5 in 77, high budget in 69; August 27, April 20, July 16; 12 days 26, 4 days 24. They are rare mixes of answers (very wild with no effort at all, or a city with hard walks). **More routes in old places do not help much any more:** the next useful work is a new destination, or better places in the ones we have.

## Rain plans, 30 December 2026

Croatia (no state file of its own): `hr-laghi-canyon` day 3 has the rain added to its `plan_b`, only from facts of the catalogue. No web page read.

## Read again as a traveller, 30 December 2026: Albania and Croatia

Every route read day by day with the hours the app really shows, on every start date of 2027. Order of days, nights, titles and ids are the same.

**Albania, corrected**
- `al-osum`: the tour at 35 euros meets at **10:30** at the base in Skrapar, which the organiser puts at 1 hour 45 from Berat (albrafting.org, 30 December 2026); we had 10:00 and nothing about booking. Now `guide`, `open` 10:30 only, 3.5 hours (our estimate, with equipment and minibus), and Bogovë at 15:30.
- Gjipe at 08:00, not 09:00: the way back, uphill and without shade, fell at 13:00, against our own warning.
- Butrint at 11:30 in `al-canyon-riviera`: with 11:00 the road from the Blue Eye did not fit (9 minutes short).
- Vjosa at 14:15 and Bënjë at 17:00: before, 2 minutes for lunch, and at the end of September the baths ended after dark.
- `al-pietra-e-acqua`, day 3: a `plan_b` for the castle of Argirocastro, closed on Monday in October (the castle on the morning of the last drive).
- Cold War tunnel in the `plan_b`: guides disagree on the hours, so ask the host and go before the castle.

**Croatia, corrected**
- `hr-zeleni-vir`: zelenivir.com.hr opens now. In 2026 the access road was closed to **all vehicles** until the works end; people leave the car after Donji Ložac and walk about 30 minutes, or come from Skrad on a harder path. Open 10-17, last ticket 16:00, from 25 April 2026. Visit 2.5 hours with the walk, start 10:00-14:30, and an hour (11:30) also in `hr-laghi-canyon`.
- `hr-zrmanja`: `guide`, so that the app lists it among the things to book.
- Read again and right: Krka hours by month. Plitvice: tickets from 7:00 in May and August 2026 (search results from the park's own pages); 8:00 to 15:00 now, in winter.

**Only proposals**
- Zeleni vir: `ll` is the waterfall, so a navigator may choose the closed road from Skrad. Better the car park of Donji Ložac, but no official page gives its coordinates. The `warning` says where to go.
- `hr-laghi-canyon`, day 4: the title no longer says "fortezza", because the fortress (`hr-nutjak`) is a draft and nobody sees it (Claude 3, 30 December 2026). Put it back when the place is finished.
- `al-berat` ("Mangalem al tramonto") is at 19:00 also in October, when the sun sets before 18:00: lit windows, no sunset. `"open": "sunset"` would follow the season, but moves the evening of arrival.

**Tests of the re-reading (all four destinations):** `prove.js` 39 of 40, then the wording of the Zeleni vir `warning` was put right (the question test wants "si controlla su zelenivir.com.hr") and `domande`, `abbina`, `controlla`, `parole`, `racconto`, `ritocchi`, `google` pass, 7 of 7. No test was changed. 16 changed days seen at 390x844: no page error, nothing wider than the screen.
