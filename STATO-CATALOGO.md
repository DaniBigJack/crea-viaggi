# State of the catalogue

Owner: the catalogue chat. Update it before every publication. Rules: `LAVORO.md`. Format: `catalogo/FORMATO.md`.

## Online

| Destination | Ready places | Drafts | Routes |
|---|---|---|---|
| `albania-sud` | 15 | 6 | 3 |
| `croazia` | 11 | 6 | 2 |
| `islanda` | 37 | 36 | 3 |
| `norvegia-occidentale` | 28 | 6 | 4 |
| `marocco-sud` | 28 | 9 | 5 |
| `costa-rica` | 28 | 12 | 3 |
| `nuova-zelanda-sud` | 26 | 12 | 3 |
| `giappone-kansai` | 29 | 11 | 3 |

Routes since then: `croazia` 3, `islanda` 5 (7 with the two without a car, on their branch), `norvegia-occidentale` 6, `nuova-zelanda-sud` 5, `giappone-kansai` 4, `canarie-tenerife-gomera` 10. `tatra-cracovia` (26 places, 13 drafts, 4 routes) online since 25 December 2026. `creta` (21 places, 12 drafts, 6 routes) online since 25 December 2026. `norvegia-occidentale` 9 routes, three of them without a car. Since 26 December 2026, on branch `claude/foto-bozze`: `islanda` 46 ready and 28 drafts, `giappone-kansai` 32 and 11, `norvegia-occidentale` 35 and 6, `croazia` 14 and 5, `marocco-sud` 29 and 9, `tatra-cracovia` 27 and 12, `messico-yucatan` 32 and 14, `turchia-licia` 26 and 2, `thailandia` 34 and 8.

**Old trips always open (25 December 2026):** key `retired` on a route, in the format and in the validator. A published route, variant or destination is never deleted and never changes airports or number of days. `node strumenti/prova-vecchi.js` checks it before each publication.

## Prices put right (online since 26 December 2026)

Asked by Daniele on 25 December 2026 ("Fix the prices"), after a review of all the trips. Method, sources and how much to trust each price: `COSTI.md` and the notes in `strumenti/prezzi.json`. The code was right; some prices were too low and some things had no price and counted as zero.

**Changed**
- Kraków: beds 82 and 98 (July, August, December), food 30; the salt mine 36; the taxis to the two valleys, per car, divided by two. Zakopane: beds 53 and 60. The review thought 61 was too low: the houses' own price lists say it is not.
- Turkey: Cirali 111 (was 51, the price of another village), Kas 52 (was 49).
- Norway: Trollfjord cruise 131, train Bergen-Myrdal 33 each way, airport bus of Stavanger 16.8, Tromso in winter 253 (was 241).
- Costa Rica: Corcovado 103, whales 76, quetzal guide 42, canoe at Tortuguero 46, turtles 35, public boat 7.5 each way. Morocco: camel ride 21. Mexico: Río Lagartos 55 and Celestún 70.5, one boat divided by two.
- New Zealand: the car parks moved from the tickets (counted per person) to `car_extra` (per car); Wanaka has its own bed price, 122 and 162.
- **New rule** (`COSTI.md`, "The method"): a price for a whole boat, taxi or private guide is divided by two.

**Checked and left as it was:** Vik. **Not looked at again:** Reine, Los Cristianos, Rovaniemi at Christmas.

**Still without any figure**, because the fee for leaving the car in another town is unknown: `no-fiordi-grande-traversata`, `no-bergen-alesund`, `no-fiordi-piano`, `no-fiordi-due-settimane`, `nz-alpi-e-fiordi`. The rest of their costs is ready in `strumenti/prezzi.json`. Still counted as zero, and the app says so: `no-otternes`, `no-polaria`, `cr-terme`, `pl-cimitero`, `mx-bacalar`, `mx-traghetto-isla-mujeres`, four small fees in Morocco.

**To read again:** the page of the mine in February 2027 (it does not show the prices from March yet). Most pages were read only through a web search, because this network does not open them.

**Old and new figures.** Euros per person per day, without the flight, as the app shows them: one person alone / two / four. In brackets the months, when the figure changes with them. "Before" is `main` of 26 December 2026, 8505a46.

| Trip | Days | Before | Now |
|---|---|---|---|
| `no-treno-bergen-flam` | 5 | 215/155/155 (5, 9) or 250/170/170 (6, 7, 8) | 230/170/170 (5, 9) or 260/185/185 (6, 7, 8) |
| `no-stavanger-bergen-flam` | 8 | 225/155/155 (5, 9) or 250/170/170 (6, 7, 8) | 235/170/170 (5, 9) or 260/180/180 (6, 7, 8) |
| `no-fiordi-senza-fretta` | 10 | 225/155/155 (5, 9) or 250/170/170 (6, 7, 8) | 235/165/165 (5, 9) or 260/175/175 (6, 7, 8) |
| `no-lofoten-piano` | 7 | 345/195/175 | 365/210/195 |
| `no-lofoten-dieci` | 10 | 350/195/175 | 360/205/190 |
| `no-grande-nord` | 14 | 360/205/180 | 370/215/190 |
| `no-tromso-inverno` | 4 | 260/170/170 (1, 2, 3, 12) or 190/135/135 (4) | 270/175/175 (1, 2, 3, 12) or 190/135/135 (4) |
| `no-tromso-aurora` | 5 | 315/215/215 | 325/220/220 |
| `ma-dune-e-kasbah` | 10 | 135/85/75 | 140/85/75 |
| `ma-deserto-e-oceano` | 15 | 140/80/75 | 140/85/75 |
| `cr-caraibi-e-valli-antiche` | 10 | 230/135/115 (2, 3, 4) or 185/110/95 (9, 10) | 240/145/125 (2, 3, 4) or 195/120/105 (9, 10) |
| `cr-da-un-parco-all-altro` | 15 | 255/155/135 | 270/165/150 |
| `nz-grande-giro` | 15 | 295/185/165 (1, 2, 12) or 220/145/135 (3, 11) | 300/185/165 (1, 2, 12) or 225/145/135 (3, 11) |
| `mx-giro-dei-maya` | 14 | 185/115/105 (1, 2, 3, 12) or 165/110/100 (11) | 190/120/110 (1, 2, 3, 12) or 170/115/105 (11) |
| `mx-yucatan-piano` | 12 | 185/115/105 (1, 2, 3, 4, 12) or 165/105/95 (11) | 195/120/110 (1, 2, 3, 4, 12) or 170/110/100 (11) |
| `mx-valladolid-e-cenote` | 6 | 180/115/105 (1, 2, 3, 4, 12) or 160/105/95 (11) | 190/125/110 (1, 2, 3, 4, 12) or 170/115/100 (11) |
| `pl-cracovia-a-piedi` | 4 | 95/65/65 | 110/80/80 (1, 2, 3, 4, 5, 6, 9, 10, 11) or 120/85/85 (7, 8, 12) |
| `pl-cracovia-zakopane-inverno` | 6 | 95/65/65 | 100/70/70 (1, 2, 3) or 110/75/75 (12) |
| `pl-cracovia-zakopane-calma` | 7 | 95/65/65 | 105/75/75 (4, 5, 6, 9, 10, 11) or 115/80/80 (7, 8) |
| `pl-cracovia-valli-tatra` | 8 | 95/65/65 | 100/70/70 (6, 9, 10) or 110/75/75 (7, 8) |
| `tr-costa-licia` | 8 | 95/75/75 | 110/80/80 |
| `tr-cirali-e-antalya` | 5 | 90/65/65 | 115/80/80 |

The other trips keep their figure:

| Trip | Days | Before and now |
|---|---|---|
| `al-canyon-riviera` | 8 | 135/85/75 (6, 9) or 140/90/80 (7, 8) |
| `al-berat-e-tirana` | 4 | 115/70/65 (5, 6, 9, 10) or 120/75/65 (7, 8) |
| `al-pietra-e-acqua` | 6 | 130/80/75 (5, 6, 9, 10) or 135/85/75 (7, 8) |
| `hr-laghi-canyon` | 8 | 185/120/110 (5, 6, 9) or 225/140/125 (7, 8) |
| `hr-laghi-e-mulini` | 5 | 165/110/100 (5, 6, 9, 10) or 195/120/110 (7, 8) |
| `hr-plitvice-inverno` | 5 | 170/105/100 |
| `is-ring-road` | 11 | 410/240/205 (6, 7, 8) or 310/190/170 (9) |
| `is-selvaggia` | 11 | 665/365/260 (7, 8) or 460/260/195 (9) |
| `is-costa-sud` | 6 | 300/175/155 (5, 9) or 400/225/195 (6, 7, 8) |
| `is-quattro-giorni` | 4 | 270/160/145 (5, 9) or 355/205/175 (6, 7, 8) |
| `is-ghiaccio-piano` | 7 | 300/175/160 (5, 9) or 400/225/195 (6, 7, 8) |
| `no-fiordi-grande-traversata` | 12 | no figure |
| `no-bergen-alesund` | 10 | no figure |
| `no-settimana-dei-fiordi` | 7 | 335/200/180 (6, 7, 8) or 305/185/165 (9) |
| `no-bergen-e-flam` | 5 | 300/185/165 (5, 9, 10) or 330/200/185 (6, 7, 8) |
| `no-fiordi-piano` | 8 | no figure |
| `no-fiordi-due-settimane` | 13 | no figure |
| `no-tromso-senja` | 6 | 330/190/170 |
| `ma-atlante-e-vento` | 8 | 140/85/75 |
| `ma-marrakech-e-oceano` | 5 | 140/85/75 |
| `ma-marrakech-e-montagna` | 5 | 130/80/75 |
| `cr-vulcano-nuvole-pacifico` | 8 | 260/155/135 |
| `nz-alpi-e-fiordi` | 9 | no figure |
| `nz-balene-e-baie` | 11 | 275/165/145 (1, 2, 12) or 200/130/120 (3, 4, 11) |
| `nz-stelle-e-pinguini` | 10 | 275/165/145 (1, 2, 12) or 200/125/120 (3, 4, 5, 6, 7, 8, 9, 10, 11) |
| `nz-balene-tutto-anno` | 13 | 280/170/150 (1, 2, 12) or 205/130/125 (3, 4, 5, 6, 7, 8, 9, 10, 11) |
| `jp-kyoto-nara-osaka` | 8 | 140/95/95 (3, 4, 5, 10, 11) or 100/75/75 (12) |
| `jp-neve-terme-castelli` | 12 | 125/90/90 (1, 2, 12) or 150/100/100 (3) |
| `jp-monti-sacri` | 14 | 140/100/100 |
| `jp-tre-citta-piano` | 13 | 105/80/80 (1, 2, 12) or 140/95/95 (3, 4, 5, 10, 11) |
| `es-sole-inverno` | 5 | 165/105/95 (1, 2, 7, 8, 12) or 155/100/90 (3, 4, 5, 6, 9, 10, 11) |
| `es-quattro-giorni` | 4 | 160/105/95 (1, 2, 7, 8, 12) or 150/100/90 (3, 4, 5, 6, 9, 10, 11) |
| `es-due-isole` | 7 | 160/105/95 (1, 2, 7, 8, 12) or 155/100/95 (3, 4, 5, 6, 9, 10, 11) |
| `es-nord-verde` | 6 | 180/115/100 (1, 2, 7, 8, 12) or 170/105/95 (3, 4, 5, 6, 9, 10, 11) |
| `es-sentieri-due-isole` | 10 | 175/115/110 (1, 2, 12) or 165/110/105 (3, 4, 5, 6, 10, 11) |
| `es-tenerife-tre-case` | 10 | 175/110/100 (1, 2, 7, 8, 12) or 165/100/95 (3, 4, 5, 6, 9, 10, 11) |
| `es-due-isole-piano` | 13 | 175/110/100 (1, 2, 7, 8, 12) or 165/105/100 (3, 4, 5, 6, 9, 10, 11) |
| `es-bus-sud` | 5 | 125/90/90 (1, 2, 7, 8, 12) or 115/85/85 (3, 4, 5, 6, 9, 10, 11) |
| `es-bus-nord` | 8 | 130/90/90 (1, 2, 7, 8, 12) or 120/85/85 (3, 4, 5, 6, 9, 10, 11) |
| `es-bus-isola` | 11 | 135/95/95 (1, 2, 7, 8, 12) or 125/85/85 (3, 4, 5, 6, 9, 10, 11) |
| `mx-laguna-e-foresta` | 9 | 185/115/105 (1, 2, 3, 4, 12) or 160/100/90 (11) |
| `fi-rovaniemi-piano` | 4 | 220/145/145 (1, 2, 3) or 320/190/190 (12) |
| `fi-inari-sami` | 5 | 225/160/160 |
| `fi-grande-nord` | 7 | 250/170/170 (1, 2, 3) or 290/190/190 (12) |
| `gr-heraklion-piano` | 5 | 120/85/85 |
| `gr-rethymno-piano` | 5 | 115/80/80 |
| `gr-palazzi-e-mare` | 9 | 110/80/80 |
| `gr-tre-porti` | 8 | 125/85/85 |
| `gr-sud-e-nord` | 11 | 120/85/85 |
| `gr-creta-piano` | 13 | 115/85/85 |
| `th-templi-e-mare-piano` | 8 | 70/50/50 |
| `th-fiume-kwai-piano` | 9 | 65/45/45 |
| `th-capitali-del-siam` | 12 | 65/45/45 |
| `th-andamane-in-treno` | 12 | 90/60/60 (1, 2, 12) or 75/55/55 (3) |
| `th-grande-nord` | 13 | 65/45/45 |

**Trip choice, all 29,700 possible answers:** no answer loses its last trip, and those without a trip go from 631 to 628. Only the first proposal of 285 answers changes. With two people `pl-cracovia-a-piedi` goes from low to middle budget in July, August and December; `ma-deserto-e-oceano` goes from 80 to 85, but it was already compared by its exact cost. No other trip changes band.

**Tests:** `build.ps1` refuses nothing (336 notes); `prova-abbina` 35, `prova-componi` 231, `prova-costi` 23, `prova-voli` 284 (in three parts at the end), `prova-pagine` 96, `prova-google` 34, `prova-trasloco` 28, `prova-privacy` 31, `prova-vecchi` 4, `prova-scambi` 28: all green. `prova-regole` needs the database emulator: not run (not in the list of `LAVORO.md`). `prova-valida.ps1` not run: the validator did not change. Ten of these trips opened at 390x844 without errors and with nothing wider than the screen. Last run with `main` 884f1c4 merged.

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

## Western Norway without a car: online since 25 December 2026

Three routes with `vehicle` `public` in `norvegia-occidentale`, May to September. Places already online keep their id, text and driving times; only the hours of `no-floyen` changed.

| Route | Days | Airports | Effort | Nights | Cost per day, 1 / 2 / 4 people (May and Sept; Jun to Aug) | Total for one of two |
|---|---|---|---|---|---|---|
| `no-treno-bergen-flam` | 5 | BGO | 1 | Bergen 2, Flåm 1, Bergen 1 | 220 / 160 / 160; 250 / 170 / 170 | 780; 850 |
| `no-stavanger-bergen-flam` | 8 | SVG, BGO | 3 | Stavanger 3, Bergen 1, Flåm 2, Bergen 1 | 230 / 160 / 160; 250 / 170 / 170 | 1,300; 1,400 |
| `no-fiordi-senza-fretta` | 10 | SVG, BGO | 3 | Stavanger 3, Bergen 2, Flåm 3, Bergen 1 | 230 / 160 / 160; 250 / 170 / 170 | 1,600; 1,700 |

- **New:** base `stavanger`; 5 `hubs`; 9 rides; 5 places (`no-stegastein-bus`, `no-gamle-stavanger`, `no-preikestolen-bus`, `no-brekkefossen`, `no-otternes`; the first and third are the same places as the ones for cars, with times and text for the bus); 3 photos from Flickr (CC BY 2.0 and CC BY-SA 2.0), looked at one by one; 3 chapters; quiz, facts and missions; `prices.local`.
- **Day 2 never has a ride with a fixed time.** With a landing after midnight the rest rule takes it away: `prova-voli` showed it. The last night is always in Bergen.
- **Missing prices, not counted, and the texts say so:** the train Bergen-Myrdal (Vy shows it only while booking), the airport bus of Stavanger, the tour of Otternes. Second check: no official page with these fares could be opened. Some resellers show numbers in search results, but their pages do not open, so none is used.
- **The edge of 150 euros:** the 10 day trip came out at 154 before rounding and was called medium, without the three missing prices. Now the visit to old Stavanger counts the ticket of the IDDIS museum, which its text always proposed: 170 NOK, 16 euros, read on the page of Fjord Norway. The trip is at 155.9, shown as 160: above medium in every month. The `cost_note` says that walking is free. **The margin is thin:** the 5 day trip is at 155.3, the 10 day one at 155.9; one lower price takes them back to 150. See request 3. Who asks for medium can still see them, as "above your budget", like every trip one band higher.

**Second check, with fresh eyes (25 December 2026).** Every new text, hour, price and warning was read again on its page, except the few in the list of uncertain things below; the bed prices were not read again. Trains, boats, shuttles, tram and prices of the rides match. Changed:
- Train Bergen-Myrdal: tickets open 115 days before, not 120 (only the Flåm railway has 120); the 12:09 takes about 3 hours.
- Stegastein: the timetable gives 20 minutes at the top. Our bus back is now 10:50 and 15:50, not 11:00 and 16:00.
- Preikestolen: no 9:30 bus on any page. Now 9:00, in the list of Fjord Norway from May to September. Go Fjords runs only at weekends in May and September, from another street, with a fixed hour for the return: said. Its page has no hours and no price, they are only in its booking calendar.
- Kystbussen: "up to 14 a day" and "lane 4" were on no page: removed. The fast rides are sold only in advance: said.
- Return ticket of the Flåm railway: only for who starts in Flåm.
- `no-floyen`: starts from 08:00 to 21:30, not 09:00 to 18:30. The official page says 7:30 to midnight, 8:00 at weekends. Holidays can be shorter: it showed 9:00 to 20:00 for 25 December.
- Otternes: coordinates from the English Wikipedia, which cites the Norwegian mapping authority.
- Destination: the `text` no longer says "Un viaggio in auto". Suitcase and Bergen `sleep` no longer take a car for granted. The two lines on mountain roads show only with a hire car.
- Removed, no source: 230 days of rain in Bergen (quiz), people of Bergen who start the day with a climb, 1,333 steps on Ulriken.
- Drawings: no musk ox above Otternes and no stave church above the trains.
- Photos: right place, licence and author read on the three Flickr pages.

**Uncertain, to check in spring 2027:**
- Read for summer 2027: trains (Vy, R40 and Flåm railway), boats and buses of Norway's best. **Not out yet:** bus to Preikestolen, Kystbussen (exact times only in its planner), bus 925 to Steinsdalsfossen (timetable of 2026, it says 8:25 from 22 June to 9 August and 8:55 otherwise: the plan has 8:25, so nobody misses it). The texts say it.
- First and last airport bus of Stavanger: not known, so the ride has no `runs`.
- The bed of Stavanger (159 and 169 euros) comes from one travel site, which the network does not open: never read again. No second source could be opened. Kept as weak, because without it the app takes the country bed (149 and 171), and May and September would look cheaper.
- The months of the guided tour at Otternes are not on its page.
- Coordinates of Brekkefossen: from a web search where two or more sites agree, not from an official page. The two bus stops were placed by hand near the road.
- Preikestolen: Fjord Norway does not say the year of its list, and no page we could open gives the hours of the return. Our 16:00 is an idea, and the text says to look at the last bus.

**Left out:** the night ship and Geiranger. Missing for them: fares from port to port and sailing days of Havila and Hurtigruten; bus Ålesund-Hellesylt, times and fare; summer boats Hellesylt-Geiranger (suspended since September 2026 in our data, but a price sheet of 2026 exists); day ticket of Ålesund. Ulriken: no official price and no free photo of the cable car. Undredal: no free photo.

**Sites that did not open, useful in the allowed list:** `www.pulpitrock.no` (bus to Preikestolen), `www.flybussen.no` (Stavanger airport: price, first and last bus).

**Requests to the app chat:**
1. Done in `main`: the check on Stavanger in `prova-componi.js` accepts both answers.
2. The warning on tickets says "Treno da Bergen a Stazione di Myrdal": the hub needs an article, or a short name.
3. **A missing price still counts as zero in the total and in the band** (`costi.js`). `main` now writes under the cost what is left out, by name: good, and it covers our train, airport bus and Otternes. Still open: near an edge, a trip with something left out should go in the higher band. Here the ticket of the museum does it, with little margin.
4. Small wish: a drawing with a town of wooden houses and one with an old farm. Today the nearest ones are `arrivo` and `naeroy`.

**Searches with "Solo viaggi senza auto"**, 2,475 combinations of answers a month, without a trip, before and after:

| | May | June | July | August | September |
|---|---|---|---|---|---|
| `main` | 211 | 415 | 1,001 | 1,001 | 450 |
| with these routes | 138 | 371 | 864 | 861 | 395 |

June to September: from 2,867 to 2,491 of 9,900 (29.0% to 25.2%). `main` has Crete now, so the numbers are lower than in the first version of this table. May and September gain a little less than before the second check, because the 10 day trip is no longer called medium.

**Checks (second check):** with `main` `ca7c691` merged. `build.ps1` refuses nothing; `prova-componi` 217 of 217, `prova-voli` in three parts 175 + 170 + 202, `prova-abbina` 34 of 34, `prova-costi` 18 of 18, `prova-pagine` 69 of 69, `prova-google` 34 of 34, `prova-trasloco` 28 of 28, `prova-vecchi` 4 of 4, `prova-scambi` 27 of 27. The three trips at 390x844 in May, July and September, and two of them with the lowest effort: every day and section opened, no page errors, nothing wider than the screen. The live map was not seen: this check does not load it.

## Crete (`creta`): online since 25 December 2026

25 December 2026, second check with fresh eyes. **21 ready places with photo, 12 drafts, 9 rides, 6 routes, all without a car.** Months: April, May, June, September, October. July and August stay out: dearer, very hot, no collected prices.

Euros per person per day, without the flight, exact numbers before the rounding of the app:

| Route | Days | Nights | Alone | 2 or 4 people | The app shows for two |
|---|---|---|---|---|---|
| `gr-heraklion-piano` | 5 | Heraklion 4 | 118.3 | 85.5 | 90 |
| `gr-rethymno-piano` | 5 | Rethymno 4 | 113.8 | 80.6 | 80 |
| `gr-palazzi-e-mare` | 9 (was 8) | Heraklion 2, Agia Galini 4, Heraklion 2 | 111.2 | 79.9 plus taxi | 80 |
| `gr-tre-porti` (HER to CHQ) | 8 | Heraklion 2, Rethymno 3, Chania 2 | 126.2 | 87.2 | 90 |
| `gr-sud-e-nord` | 11 | Heraklion 3, Agia Galini 4, Heraklion 1, Rethymno 2 | 117.2 | 84.0 plus taxi | 80 |
| `gr-creta-piano` | 13 | Heraklion 2, Agia Galini 5, Heraklion 1, Rethymno 4 | 115.9 | 82.3 plus taxi | 80 |

**"Plus taxi":** the taxi of the day of Phaistos and Matala has no price list we could read. It counts zero and the app says "da verificare". As an example only: a day for 100 euros shared by two adds 5.6 a day on 9 days, 4.5 on 11, 3.8 on 13. So no route is really below 80 for two. Also not counted: transport to Arkadi and Kritsa, the bus to Archanes. The caves of Matala (5) add 0.4 to 0.6 a day to the numbers above.

**Decided on 25 December 2026 by the owner: the taxi stays uncounted**, marked "da verificare". Do not add an estimate. If a real price list is found, it can be counted.

**Corrected**

- `gr-palazzi-e-mare`: Knossos and the museum are now on day 2, and there is a calm day before the flight (San Marco, Archanes). It works for every landing and take-off hour of `prova-voli.js`, and one missing bus from the south no longer puts the flight at risk.
- The airport text spoke of a city bus "line 1" that does not exist. The lines are 5, 6, 10, 11 and 12 (company page).
- Sunday buses to Agia Galini: in the tables from April to about 10 June 2026 there is no Sunday ride from Heraklion, and only 11:30 back. Text, warning and plan B say it and give another way (Moires, then a taxi). There is a ride back, so no `closed_days`.
- Phaistos by bus: the change in Moires works only if there is the 09:00 ride: yes in the table of April 2027, no in spring 2026.
- Archanes is now in the afternoon: at weekends the ride of 15:15 is the one that fits, from Heraklion, all days.
- Museum of Heraklion: 20 euros, opens at 13:00 on Wednesday (official page). Closed days as `closed_dates` for the museum and the state sites; Kritsa closed on Tuesday, and the app changes the order of the days.
- 28 October: state museums are open and free. Easter Monday and Whit Monday: open. The old texts said the opposite or were vague.
- Out: quiz and mission on Arkadi, the joke answers on Spinalonga, the mission on "funny" saints, four facts without a source (solar panels, water pipes of Knossos, objects of the museum of Agios Nikolaos, its night life).
- Sea of the south coast: currents, flags, do not climb the rock wall of Matala. `entry.safety` compared again with viaggiaresicuri.it.

**Where the numbers come from**

- Official pages that were opened: archaeologicalmuseums.culture.gov.gr (Heraklion museum, updated October 2026; the list of holidays and free days), amch.gr, astiko-irakleiou.gr (tickets; WINTER timetable), ktelherlas.gr (tables read by date), incrediblecrete.gr, chq-airport.gr, viaggiaresicuri.it.
- **Read on the official pages after the second check (25 December 2026, in the lead chat):** www.hh.gr, the state body for sites and museums: price, hours by date, closed days and holidays of Knossos 20, Phaistos 15, Gortyn 10, Koules 10 (closed on Tuesday), Panagia Kera in Kritsa 5 (8:30 to 14:30, closed on Tuesday), caves of Matala 5 (from 10:00; they were not counted before, now they are). cretaquarium.gr: 15 from April to October, every day 9:30 to 19:00. All the prices from the guides were right; the hours of Kritsa and of the aquarium were not.
- **Also there, for the drafts:** Spinalonga 20 (open every day in summer), Gournia 5 and Agia Triada 5 (8:30 to 15:30, closed on Tuesday), museum of Chania 15 and of Rethymno 5 (closed on Tuesday).
- **hh.gr publishes sudden closures** (heat, storms, works): in 2026 Knossos, Phaistos and Matala closed for some hours in July and August, Kritsa for many days in December. The texts send people there.
- **Only from guides:** Fortezza 5, Arkadi 4; buses Heraklion to Rethymno 9.90, Rethymno to Chania 7.80, Heraklion to Agia Galini 8.80 and to Agios Nikolaos 8, Elounda 1.80; hours of Fortezza and Arkadi. The site of the city of Rethymno has no price and only a guide of 2012. The texts say it.
- The holidays on which Knossos, Phaistos, Gortyn and Kritsa close are the same on hh.gr and in the official list for state museums.

**Still uncertain**

- Timetables after 25 April 2027 and on holidays: not published. Hours of the summer city buses: not read, so `gr-bus-aeroporto-heraklion` has no `runs`.
- Buses of the west (e-ktel.com does not answer): Arkadi and the airport of Chania. No day depends on one precise ride of theirs.
- Bed prices still rest on guides (`COSTI.md`). `climate` is measured in Heraklion only.
- Closed or refused: hhticket.gr, www.culture.gov.gr (403), tickets.hh.gr (its robots.txt asks programs to stay out), heraklionmuseum.gr, e-ktel.com, odysseus.culture.gr.
- `official_domains`, request for the app chat: `ktelherlas.gr`, `astiko-irakleiou.gr`, `incrediblecrete.gr`, `chq-airport.gr`, `necca.gov.gr`, `culture.gov.gr`, `amch.gr`, `hh.gr`, `cretaquarium.gr`.

**Answers that find no trip**, before and after Crete, on all combinations of April, May, June, September and October: 661 to 175 of 12,375. Low budget with a mild or warm place: 265 to 33 of 2,750. The same in May and June: 212 to 17 of 1,100 (May 119 to 17, June 93 to 0).

**Corrected in the evening of 25 December (notes of the coordinating catalogue chat):** `gr-tre-porti` promised two palaces and the castle of Heraklion, but had one palace and no castle: Koules is now on day 3 (09:00, bus at 12:30) and the text says only Knossos. Its cost for two goes from 85.9 to 87.2. Koules has `closed_days` [2] and the holidays of hh.gr.

**Open question, sent to the app chat (62):** the label of the budget compares the rounded cost. `gr-palazzi-e-mare` is 80.5 without the taxi and is offered as low budget. `no-fiordi-senza-fretta` had the same problem (154, shown 150); with the ticket of the IDDIS museum it is 155.9 and is offered as high budget.

**Hourly buses (25 December, evening):** the tables of ktelherlas.gr read for nine days (14, 17, 18 April 2027; 13 and 17 May, 20 June, 14 September, 4 and 5 October 2026), four directions. `every_min` 60 with `runs` on Heraklion to Rethymno and Rethymno to Chania. `gr-tre-porti` leaves Rethymno at 12:00: at weekends in April there is no 11:00.

**Before publishing, with main bb0fa6c merged:** build refuses nothing; componi 204, voli 120 + 129 + 139, abbina 32, costi 18, pagine 62, google 34, trasloco 27, vecchi 4, scambi 27, all green; the six routes at 390x844 without errors. The three trips with the taxi say in their first text that it is not in the total.

**Tests, 25 December 2026, with main 5e00e2d merged and `creta` in `indice.json`:** `build.ps1` refuses nothing; `prova-componi.js` alone 201 of 201; `prova-abbina` 32, `prova-voli` 176, `prova-costi` 18, `prova-pagine` 61, `prova-google` 34, `prova-trasloco` 27, `prova-vecchi` 4, `prova-scambi` 27, all green. `prova-valida.ps1` 460 of 460, run before that merge. `prova-regole` not run. In the browser at 390x844, before the merge: the six routes in each of the five months, five pages each: no page error, nothing wider than the screen. After the merge: seven trips with all the days open, no page error. Looked at: the days of four of them, two in part; the PDF; the book up to chapter II; dark mode. Not looked at: every screenshot, a real phone, the live map.

**Drafts:** Spinalonga, Gournia, Plakias, Preveli (they have a photo; boats, buses or hours are missing), Elafonisi, Samaria (hard walk), Paleochora, Kommos, Agia Triada, the walls of Heraklion, the museum of Chania (official: 15 euros, closed on Tuesday), Lato.

## Tenerife without a car (online since 25 December 2026)

Three routes with `vehicle` `public` in `canarie-tenerife-gomera`, airport TFS, all months, Tenerife only. Old places, rides and routes are the same, except the texts on Anaga (below).

| Route | Days | Effort | Nights | Cost per day, 1 / 2 / 4 people (April; July) |
|---|---|---|---|---|
| `es-bus-sud` | 5 | 1 | Los Cristianos 4 | 110 / 90 / 90; 130 / 90 / 90 |
| `es-bus-nord` | 8 | 2 | La Laguna 4, Puerto de la Cruz 3 | 120 / 80 / 80; 130 / 90 / 90 |
| `es-bus-isola` | 11 | 1 | Los Cristianos 3, Puerto 4, La Laguna 3 | 120 / 90 / 90; 130 / 90 / 90 |

- **New:** 21 rides `es-bus-…`, 11 `hubs` (bus stops with short names), 3 places (`es-roques-ruleta`, `es-masca-guagua`: the same places as the ones for cars, with times and text for the bus; `es-punta-hidalgo`), `prices.local`, two lines of `good_to_know` tied to the new places, 2 missions, 1 chapter, 1 photo (public domain, 664 px wide: small).
- **Timetables:** read one by one on titsa.com on 25 December 2026: 010, 015, 040, 050, 103, 110, 341, 342, 343, 345, 348, 352, 355, 363, 470, 473, 477, 673, 711. The texts say they are of December 2026. **Read them all again before summer 2027.**
- **The Teide:** one bus up and one down a day, 342 from the south and 348 from the north. New find: line 341, a shuttle inside the park (12:15 and 13:15), joins the Roques and the cable car. All three together make both places possible in one day.
- **Day card:** 10 euros for 24 hours, 50 for 7 days, "unlimited use on all bus lines and the tram". The page leaves out the Teide only for residents' passes and never names it for the tourist card: the text says to ask. With `local` at 10 euros a day the 8 and 11 day trips are counted a little too dear: the 7 day card costs less.
- **Rides have `cost_eur` 0** and the note says they are in the day card: with the price of single tickets the ride would be paid twice, with `null` the list of things to check becomes twenty lines long.
- **Climate:** the 8 and 11 day trips have the table of La Laguna (AEMET, 1981-2010). No AEMET table found for Puerto de la Cruz, where the 11 day trip sleeps one night more.
- **Order of the days:** the second day can start late and the second-last ends by half past four, so every hour of landing and take-off works. 3,456 pairs of hours in January and July tried: always a trip, and never a stop far from where the last bus left people.
- **Left out:** the gorge of Masca, the stars at night (no bus), Vilaflor, the Lunar Landscape, Punta de Teno (closed road). El Medano is only in the 11 day trip.

- **Why 11 days:** all the answers with 10 days and no car were empty. Tried on the whole year, empty answers for 10 / 11 / 12 days: with a 12 day trip 100 / 36 / 25%, with 11 days 40 / 26 / 34%, with 10 days 29 / 36 / 64%. In all: 35.1, 32.0 and 32.3%. No place was lost: Santa Cruz and Punta del Hidalgo are now on the same day, as in the 8 day trip.

**Uncertain, to check:**
- The time when 341 and 342 pass at the Parador and at the cable car is not on the page: worked out from the length of the line. The text says it.
- Price of single tickets, of the whale boats, of the pools of Punta del Hidalgo and of the visitor centre: not found.
- Days without buses (25 December, 1 January): the timetable pages only say "public holidays", so the new closing keys on a ride are not used here.
- Coordinates of Punta del Hidalgo (the lighthouse) and of the Parador stop: not on the pages read, placed by hand.
- Shuttle 673 to Anaga started on 15 December 2026, its starting stop is provisional. The page says that places open every Monday for the next 14 days: `book_opens_days` 7, the careful choice.
- **Anaga, new rule, also for the car routes (corrected here by the coordinating chat):** the councillor for the environment, quoted by rtvc.es and by Diario de Avisos (11 December 2026, read on 25 December), says that from 15 December the four trails from Cruz del Carmen need public transport **and** a booking on Tenerife ON, with controls. The page of the trail on tenerifeon.es still says free access without booking. So `es-anaga-sentidos` and `es-anaga-enigmi` now say both things first in their `warning`, have `book_opens_days` 7 (the shuttle), and the `plan_b` of `es-nord-verde`, `es-tenerife-tre-case` and `es-due-isole-piano` covers a full shuttle. The days still show the drive to Cruz del Carmen. Read tenerifeon.es again in January 2027: if the rule is confirmed there, take out the doubt.

**Requests to the app chat:**
1. The preview (`crea.js`, `passaggio`; also `strumenti/pagine.js`) writes "gratis" for a ride with `cost_eur` 0. For buses inside a day card it is not true: show `cost_note`, or "compreso nella tessera".
2. The cost line says "Autobus e metro in città": here it is the whole island.
3. The drawing `scogliere` has puffins: wrong for the Canaries. The new days use `nera`; the place `es-los-gigantes` still has it.
4. With a night flight the app says "non sappiamo se a quell'ora ce n'è ancora uno". Here we know (040 until 21:40, 010 until 22:05, then 711), and it is written in the warning of the ride.

**Checks**, with main `e391983` merged: `build.ps1` refuses nothing; `prova-componi` alone 181 of 181, `prova-abbina` 32 of 32, `prova-voli` 150 of 150, `prova-costi` 18 of 18, `prova-pagine` 57 of 57, `prova-google` 34 of 34, `prova-trasloco` 27 of 27, `prova-vecchi` 4 of 4, `prova-scambi` 16 of 16. The three trips at 390x844 in January, April, July and October: no page errors, nothing wider than the screen. The live map was not seen (its tiles are closed for this network), only the drawn one.

**Searches with "Solo viaggi senza auto", June to September** (9,900 combinations of answers): 0% before both branches; 41.1% with the Tatra alone; 44.9% with the first version of these trips alone; 61.8% with both.

## Where people get on: `board` and `board_back` (branch `claude/fermate`, 25 December 2026)

Two optional keys on a link, asked by the app chat (mailbox, message 68), already read by the app: "Si sale qui: …", and "Naviga" goes there. Rules: `catalogo/FORMATO.md`, "Where people get on".

- Limits chosen: 40 letters for the name (one line at 390 px holds about 36 to 40), 15 km from `from` or `to` (Kraków airport is 9.8 km from its town, Antalya 8.6, Tenerife South 14.1 from Los Cristianos). Two ends can be nearer than 15 km, so a stop nearer to the other end gives a note, and both of them swapped is refused.
- **Written**: Tenerife, all 21 bus rides (16 of them also for the way back); Kraków, `pl-treno-aeroporto` (way back only), `pl-treno-wieliczka` and `pl-bus-zakopane` (way out only). In Tenerife name, number and position are those of the TITSA stop pages (titsa.com, line pages in `sources`); a number is in the name only where two stops of one place could be mixed up. The two positions in Kraków are those of Wikipedia and Wikimedia Commons (coordinates of the station and of the bus station), the address of the bus station is on the operator's page.
- **Only the name, in `text`, because no page we could open gives a position**: Kraków airport station, "Wieliczka Rynek Kopalnia", the bus station of Zakopane (via Chramcówki 35), all the Japanese stations and stops, Rovaniemi railway station, the airport bus of Tromsø. In Japan the bases are already at or near the stations, so "Naviga" goes to the right part of town. Commons has a point for Kraków airport station about 1.2 km from the terminal: not used, it looks wrong.
- **No `board` on purpose**: the taxis of the Tatra valleys and the transfers of Inari (they come to the door), `fi-ivalo-saariselka` (it stops at the hotels), `fi-bus-rovaniemi-saariselka` (it leaves from one of two stations, by company), `es-nave-gomera` (no route without a car uses it).
- **To look at again**: which station in Nara the train to Osaka-Namba leaves from is not written on our sources; Avinor names only lines 40 and 42 at Tromsø airport, our text also has the 24; airportbus.fi says that the bus of Rovaniemi airport runs between 9:00 and 21:00 and `runs` is not there yet; the terminus of Punta del Hidalgo is about 1.2 km from the point of `es-punta-hidalgo`; the hubs in Tenerife keep their old `ll`: Santa Cruz, Icod, Garachico and La Orotava are 0.4 to 0.5 km from the stop, Punta del Hidalgo 1.2 km.
- In Tenerife the 10 and the 15 towards Santa Cruz end at Meridiano, 400 m from the station where the 15 and the 10 start: said in `es-bus-aeroporto-laguna`. The sentence on the missing single fare is now only on the two airport buses (a route starts with only one of them).
- **Closed to that session**: openstreetmap.org and its services, wikidata.org, airportbus.fi without `www`, the Google map with the stops of the Rovaniemi bus, metrotenerife.com, mda.malopolska.pl. Wikimedia Commons answered 429 and kansai-airport.or.jp 403: we stopped there.
- **Checks**, with main `8baf156` merged: `prova-valida` in three parts, 229, 229 and 228, all passed (36 new cases); `build.ps1` refuses nothing; all the app tests passed; one trip for each destination looked at, 390 px wide. `prova-trasloco` fails if it runs beside `prova-pagine` on a small machine (its pages wait 60 seconds): alone 27 of 27.

## First and last ride, stops that can change, places without a car (25 December 2026)

Four optional keys that the app already reads (mailbox, messages 64 and 65). Rules: `catalogo/FORMATO.md`, "First and last ride of the day" and "Stops that can change". **Online since 25 December 2026.**

- `runs`, `runs_back` on a link. `null` = not known. The last hour is at most `26:59`: from 03:00 on `fuoriOrario()` speaks of the first ride of the morning. A route cannot have an `at` outside them.
- `swappable` on a day. **`[]` = nothing can change here**, as `scambi.js` reads it; no key = nobody has looked, and the app guesses. `null` is refused, so that the two are never confused.
- `car_free` on a block: `true` or `false`. With `false` the app never offers it without a car, even if a route without a car goes there.
- `swappable` and `car_free` are not written anywhere yet: another branch does it. A note says when a stop is in the list but the app never changes it.

**Hours written, from titsa.com, read on 25 December 2026** (lines 040, 010 and 711 have one timetable for every day, line 015 has three):

| Link | `runs` | `runs_back` | Why |
|---|---|---|---|
| `es-bus-aeroporto-cristianos` | 06:30, 21:40 | 05:30, 21:40 | Line 040. Towards the airport the hours are those of the terminus in Costa Adeje: Los Cristianos is a few minutes later. Between 5:30 and 7:00 there is only the 711 (6:05, 6:35), written in the warning |
| `es-bus-aeroporto-laguna` | 06:35, 22:05 | 05:50, 21:00 | Line 010: the 6:10 from the airport runs on weekdays only. The 22:05 is in Santa Cruz at 23:00, and a 015 leaves after that every day (23:30 on weekdays). Back: first 015 at 5:20 on weekdays, 5:50 on the other days; the last 010 leaves Santa Cruz at 21:30, so the 015 of 21:00, with a quarter of an hour for the change |

The night line 711 stays in the two warnings, now in both directions.
**Kraków airport train: no hours.** The airport's page sends to the site of Koleje Małopolskie, which this network does not open.

**For the app chat:** 1. a first ride 25 minutes away (landing at 5:20, bus at 6:30) also gets "cercate un albergo": there it is enough to wait. 2. Message 65 says that with `swappable` the app no longer guesses from the words, but a stop that a text of the route calls by name still never changes, and the title still asks for the same category. It is the careful side, and `FORMATO.md` says it.

**Checks**, with main `ee2c556` merged: `build.ps1` refuses nothing; `prova-valida` in three parts, 210 of 210 each (460 different cases, 52 new); `prova-componi` 188 of 188, `prova-voli` 154 of 154, `prova-pagine` 58 of 58, `prova-google` 34 of 34, `prova-abbina` 32 of 32, `prova-trasloco` 27 of 27, `prova-scambi` 27 of 27, `prova-costi` 18 of 18, `prova-vecchi` 4 of 4. The arrival day of `es-bus-sud` and `es-bus-nord` at 390x844: warning whole, no errors. Not checked: Windows PowerShell 5.1.

## Closing dates, the day before a holiday, prices of the north (25 December 2026)

- **New keys** in the format and in the validator: `closed_dates` and `closed_days_months` on a place, `before` and `bases` on a period. The app wrote them first (mailbox 38 to 41). 403 test cases, 408 with the links.
- **Places with closing keys:** Osaka, Himeji and Nijo castles, Arktikum, Teide cable car, botanic garden of Puerto de la Cruz, gold museum of San Jose, whales of Kaikoura, Manuel Antonio (Tuesday), Bacalar (Wednesday), the clock tower fortress `al-gjiro` (Monday from October to April), Polar Museum of Tromso. The same dates were taken out of `warning` and of the plans B, because the app writes them.
- **Rides too:** a link can have `closed_days`, `closed_days_months` and `closed_dates`, for days with no ride at all. First one: `pl-bus-zakopane`, 25 December and Easter Sunday 2027 (write the one of 2028 when 2027 is over). `no-traghetto-brensholmen-botnhamn` stops on 24, 25 and 31 December 2026 only as far as we read: left in `warning`.
- **No key on purpose:** `es-stelle` ("the Sunday is usually off", and the evening depends on the language), the Arctic Cathedral on 24 December (it is worth the stop from outside), Moroccan monuments at the two Eids (the date depends on the moon).
- To read again before Easter 2028: the Good Friday of the botanic garden (`2027-03-26`).
- **Maps:** the neighbour countries are drawn in Albania, Croatia, Costa Rica, Yucatan, Morocco, Lapland and Northern Norway. Run `strumenti/mappa-vicini.js` for each new destination.
- **Northern Norway has its costs:** `high` is now December to March, beds and `car_extra` from `strumenti/prezzi.json`. Weak: Reine, Leknes, Andenes, Harstad, Tromso in winter, and the car, which has the price of Bergen.
- `is-ring-road`, day 1: with flight times the cave Vidgelmir is always left out. Left so: it is optional and the app says it.

## Texts that fit the trip and the month (branch `claude/testi-stagioni`, 25 December 2026)

Done in steps, one commit each. **Step 1, Croatia:**

- `climate` of `hr-plitvice-inverno` and `hr-laghi-e-mulini`: Zagreb, 1991-2020 (Wikipedia, table of the Croatian weather service: December 5 by day, -1 by night). Slunj and Smoljanac have no table we could open, and meteo.hr is closed for this network. Zagreb is milder than Plitvice: the app says that elsewhere it can be different.
- Two places only for the cold months: `hr-plitvice-inverno` (viewpoint near entrance 1, effort 1, with the park ticket of 10 euros) and `hr-plitvice-breve` (programme B, 4 km, effort 2). Neither is optional. The long tour is in the text of the second, for days when the upper lakes are open. Summer routes keep `hr-plitvice` as Daniele decided on 23 December.
- Who chose effort 1 sees the viewpoint and is told that the short tour was taken out. That is why the ticket and the cover are on the viewpoint: with the cover on the short tour, trips already created with effort 1 would not open.
- Both are `researched`: Daniele confirmed the places in the good season, not these visits. So the winter trip now says 2 places of 4 visited.
- Cover: first snow at Plitvice, 30 October 2012, Liga Eglite, CC BY 2.0. The licence was read on its Flickr page.
- Not known: whether boat and train run every day in winter. The park page of 25 December gives their hours without a season; in January 2023 the upper lakes were closed. The `plan_b` says to phone.
- `archive-api.open-meteo.com` has a `robots.txt` that refuses programs (read on 25 December 2026). The climate of Albania, Croatia and Iceland comes from there: do not ask it again; use a national service or a table with its years.

**Step 2, `climate` of the other routes:**

- Tenerife, `es-nord-verde`: La Laguna, 1981-2010, station C447A of AEMET.
- Costa Rica, `cr-caraibi-e-valli-antiche`: Puerto Viejo has no table; the numbers are of Limón airport, on the same coast, 2005-2025, from the PDF of the national weather service (IMN). The text says so.
- Iceland: `is-costa-sud` and `is-quattro-giorni` Reykjavík 1991-2020; `is-ghiaccio-piano` Vík 1961-1990, the only table for Vík that opened: old, and the years are written.
- Mexico: `mx-giro-dei-maya` and `mx-yucatan-piano` Mérida 1991-2020; `mx-valladolid-e-cenote` Valladolid 1981-2000. Iceland and Mexico come from the climate tables of Wikipedia, which name the national services.
- **Left out: `no-fiordi-grande-traversata`.** Ålesund and Åndalsnes have only daily averages, not highs and lows; Lærdal has them, but no route sleeps there and their source is weak. The app then gives no temperature for a place where the trip does not sleep.

**Step 3, `periods` (holidays):** nine destinations, 21 periods, every date opened again on 25 December 2026. Texts that were in `good_to_know` moved here.

- Dates with the year are over after 2027: the validator prints a note, write the next ones. Easter 2027 is 28 March (Wikipedia, list of dates): Ascension 6 May and Whit Monday 17 May follow from it.
- Morocco: Ramadan 8 February to 8 or 9 March, feast on 10 March, Eid al-Adha around 17 May. The pages differ by one or two days (16 to 18 May) because the moon decides: the texts say so. No page we opened tells what closes in Morocco for Eid al-Adha, so the text says to ask.
- Mexico: the school holidays are 22 March to 3 April 2027 (bulletin 235 of the ministry), not to 2 April.
- Santa Cruz carnival: no page we opened says that rooms are full, so it is not written.
- Lapland, Arktikum: hours read on 24 December; on 25 December the site showed a verification page and we did not go around it. Siida and the restaurants were read again.
- Croatia: a line on shops closed on Sundays (law of July 2023) in `good_to_know`.
- **Left out:** Finnish winter school holidays (no official page opens: fi.wikipedia, yllas.fi with www, oph.fi are closed for this network); Iceland and Albania (no holiday found that changes a trip from May to September or October, except perhaps Eid al-Adha in Albania, for which we have no page).

**Step 4, conditions on suitcase, `good_to_know` and missions (ten destinations):**

- Where one word was wrong only in some trips the text is now true for all (Albania swimsuit, sun and shoes; Morocco warm clothes; Japan rain jacket; Costa Rica jacket and maps; Canaries, where it was "22 degrees at the sea" also in August). Where the thing itself is not needed there is a condition: water shoes, sleeping mask, head torch in Iceland (August and September), warm clothes in Japan (November to March), sandals, fleece in Costa Rica, binoculars and cenote shoes in Mexico, repellent in New Zealand.
- `good_to_know`: lines on places (Highlands, Tizi n'Tichka, gorges, Kii, north coast of Japan, Manuel Antonio, Río Celeste, Corcovado, Calakmul, Tulum, Milford, Haast, La Gomera) are shown only to who goes there.
- **Mistake found in Iceland:** the mission "last group photo before the flight" came on day 1, and "in Reykjavík, before sleeping" on the day of the flight, also in trips that do not sleep there. Now there is a first photo, and the last one is last. The app keeps ticks by the text of the mission.

**Step 6, lines that nobody saw:** taken out, because no route has those months: Albania and Norway and Iceland in winter, Morocco and Japan in summer. The same for the Costa Rican line on rain in the Caribbean from November to January and from May to July. If a route in those months is written, look for them in the history of `destinazione.json` before this commit. The validator has no "nobody sees it now" note left.

**Step 5, `book_ahead`:** on `cr-mistico`, `cr-rio-celeste` (tickets only online, 1,200 people a day), `is-landmannalaugar` (parking, from 9 to 16 in summer) and `es-barranco-masca` (gorge and boat). Left out, because no page of the place that we could open says that one must book: `no-naeroyfjord` and `no-geirangerfjord` (only a "book now" button), `nz-oamaru` (penguins.co.nz and newzealand.com are closed for this network; a web search says that the evenings sell out: check it first), `es-anaga-enigmi` (the shuttle 673 is only for who leaves the car). `cr-corcovado` already has the guide to book.

**Bingo (eleven destinations):** 24 squares now have a condition and stand at the top; for each one there is a plain square at the end, so 16 without conditions stay. No old square changed its words, so no tick is lost where the square is still in the card. Months: aurora from September, dragonfly and lizard in Croatia, snow "in January" only in January, lupins in November and December (Lake Tekapo, Wikipedia: mid-November to the end of December, from a search result, page not opened), snow on the Atlas from November to April. Places: iceberg, orange lighthouse, flamingo, kea, deer, kasbah and similar. Not from a source, only common sense: where a goat on a tree or a kea can be met.

## Northern Norway (`norvegia-nord`): online since 25 December 2026

Branch `claude/norvegia-nord`, 24 and 25 December 2026. 23 ready places with photo, 16 drafts, 4 links, 6 routes. Of the aim of 25 to 30 places, two are missing: they wait for free photos.

| Route | Days | Months | Effort | Airport |
|---|---|---|---|---|
| `no-lofoten-piano` | 7 | June to September | 1 | EVE |
| `no-lofoten-dieci` (Lofoten and Harstad) | 10 | June to September | 1 | EVE |
| `no-grande-nord` (Tromso, Senja, Andoya, Lofoten) | 14 | June to August | 2 | TOS |
| `no-tromso-senja` | 6 | June to September | 1 | TOS |
| `no-tromso-inverno`, no car | 4 | December to April | 1 | TOS |
| `no-tromso-aurora`, no car | 5 | December to March | 2 | TOS |

**Airports.** Tromso (TOS) and Harstad/Narvik (EVE, 2.7 hours by road from Svolvaer, no ferry). Every route starts and ends at the same airport, so there is no fee for leaving the car in another town. Not used: Bodo (ferry to Moskenes 3 h 15, summer times of 2027 not published yet), Leknes and Svolvaer (one more change of plane).

**What is uncertain**
- Ferry Gryllefjord-Andenes (long loop): summer only, small, cannot be booked, times of 2027 not published. The 3 hours are our estimate, queue included. Since 15 June 2026 passengers from 30 to 66 years pay 100 NOK and the driver is included (price list of svipper.no, 25 December 2026). Season 2026: 13 May to 27 September, three departures a day from 15 June to 23 August, two before and after. So the long loop could also hold in September when the 2027 timetable is out. The day has a `plan_b` by road.
- Ferry Brensholmen-Botnhamn: the times read are those of June 2027. July to September must be checked, and the text says so.
- Day 13 of the long loop is 4.9 hours of driving (301 km). Days 5 and 6 have no ready stop, only ferries: their places are drafts, and since the second check title and `plan_b` say that they are travel days.
- Not found on a page we could open: prices of the Trollfjord boats and of Polaria, opening hours of Polaria, prices of the museums in A, the car park of Haukland. The length of the Trollfjord trip is an estimate. The price of the aurora trip is from one company.
- Hours and prices in Tromso were read again on 25 December 2026 on the official pages (fjellheisen.no, ishavskatedralen.no, uit.no, svipper.no). Only Polaria and the wooden cathedral still come from guides. The cable car is being rebuilt: no wheelchair, no parking at the station, old viewing platform closed. Read fjellheisen.no again before the summer.
- Buses: no cash on board since 1 February 2026 (svipper.no). The museum page still says that cash is accepted: the bus company wins.
- Climate: the page does not say the years of the averages, so the text says "degli anni passati".
- Sami culture: no Sami or official page was reachable, so the line and the names (Romsa, Sážžá, Gávvalváhki) were taken out. Only the draft of the Tromso Museum still says that one of its rooms is about it.
- Avalanches: only a general warning, with varsom.no (bulletin before 16 every day, 1 December to 31 May, read on 25 December 2026).

**Cost per day: "to be calculated" on purpose.** Car, fuel and food are the ones of `norvegia-occidentale`, `local` is the 24 hour bus ticket of Tromso (140 NOK). Missing: `bed` (no price for Tromso, Lofoten or Senja could be read; the average of the whole country would be too low) and `car_extra` (ferries are known, tolls and parking are not).

**Drafts, all without a free wide photo:** Borg, Eggum, Nusfjord, Ramberg, Akkarvikodden, Reinebringen (true effort and warnings, always optional), Tungeneset, Bergsbotn, Mefjordvaer, Tromso Museum, Prestvannet, Kleivodden, Bleik, Andenes lighthouse, Nyksund, the coastal steamer museum in Stokmarknes. They are already in `waiting` of the right days. Kvalvika has a good free photo but no page to read: left out. May and October are left out: ferries, toilets and weather were not all confirmed.

**Photos.** Flickr pages read with the web reader for author and licence, images from live.staticflickr.com one at a time, every picture looked at. No Wikimedia, no Openverse.

**Sites that this environment does not reach**: visitlofoten.com, booking.visitlofoten.com, visitsenja.no, visittromso.no, nordnorge.com, torghatten.no, torghatten-nord.no, svipper.no, reisnordland.no, fylkestrafikk.no, entur.no, varsom.no, met.no, yr.no, uit.no, en.uit.no, fjellheisen.no, ishavskatedralen.no, polaria.no, lofotr.no, museumnord.no, whalesafari.no, samediggi.no, sametinget.no, miljodirektoratet.no, ut.no, snl.no, botnhamn.com, nhoreiseliv.no, guidetolofoten.com, thephotohikes.com, loudavymkrokem.cz, civitatis.com, klook.com, booking.bestarctic.com, 68north.com, thehiddennorth.com, the pages of the municipalities. Refused: visitnorway.com (403). Answered 429 after some pages, so closed for this work: en.wikivoyage.org, en.wikipedia.org. After the first 429 of Wikipedia a script still asked for the other pages of its list (about 15): a mistake, then corrected to stop at the first refusal.

**Sources used:** nasjonaleturistveger.no and vegvesen.no (road office), fergeruter.info (ferries), avinor.no, viaggiaresicuri.it, roughguides.com, Wikipedia and Wikivoyage pages read before the refusal.

### Second check, 25 December 2026

All texts read again (561 lines with 203 numbers, drafts included) and compared with the pages that open from here. 66 lines changed or taken out, 78 written. No route lost a month.

**Main corrections**
- **Works, missing before.** E10 tunnel Nappstraumtunnelen, between Leknes and Reine: until December 2027 cars pass behind a pilot car once or twice an hour, closed 23:00-06:00 with one passage. New E10/rv. 85 near Harstad and E8 near Tromso: until 2028. Now in `good_to_know`, in the driving rules and in the `plan_b` of the days concerned (vegvesen.no).
- **Ferries.** Melbu: 06:20 (Sunday 07:50) to 21:30; before we gave the times of the other direction. Brensholmen: on Saturday the 17:00 (back 16:00) is the last one. "Two or three a day" for Gryllefjord had no source and is out.
- **Winter.** Cable car at 11:30, in the light, and Arctic Cathedral at 14:00, because in winter it opens for a few hours, probably in the afternoon. Warnings for 24-26 and 31 December, 1 January and Easter 2027.
- **Promises taken out:** snow in titles and texts, "luce blu" on a trip up to April, blue poppies in September. The two winter trips have new names; the ids are the same.
- **Without a source, out or changed:** "red" warehouse of the Polar Museum (the photo shows it dark brown), colours of the rorbu of Sakrisoy, sheep in tunnels because of the wind (the road office says heat), sleeping bans and the 150 metres for tents, Viking grave of Senja, age of the pines of Anderdalen. After hitting an animal: police 02800 (vegvesen.no) or 175 (Farnesina).
- **Photos:** the 23 licences read again on Flickr, all right. The text now says that the photo of A is from a mountain path and that the ship in the Trollfjord is bigger than the tour boat.
- **Suitcase:** shoes, lamp and swimsuit now have their months; bingo squares with conditions were already at the top.
- **Tromso, busy months:** now January to April, June, September. Wikivoyage says March, April, June and September to November; January is the film festival; February comes from a search only.

**Still uncertain**
- Brensholmen-Botnhamn from 30 June 2027 and Gryllefjord-Andenes for all of 2027: no times published. Search only: in 2026 Gryllefjord ran from 13 May to 27 September, and a new contract starts in May 2027, so the company may change.
- Nappstraumtunnelen, summer stop of 2027: the page gives 15 July to 15 August without saying clearly which year. The text says only that it may be free.
- Seen only in a search, so written as "to be checked": works at the cable car stations, one of the two museums in A closed, short hours of the Arctic Cathedral in winter, holiday closing times.
- `periods`: Christmas, New Year, Easter, 1 May, Ascension, 17 May with Pentecost. The days come from two public lists of holidays that opened here (`holidays` and `date-holidays` on GitHub, which name the Norwegian law). What closes was not read on a page, so the text says "possono". Nobody sees the three of May now: no route has that month. Winter school holidays: no page opened, left out.
- `climate` for the three routes that sleep far from Tromso (`no-lofoten-piano`, `no-lofoten-dieci`) or partly (`no-grande-nord`): no table for the Lofoten opened (Wikipedia is closed for this work, met.no is not reachable). The app shows Tromso and says that elsewhere it can be different.
- `book_ahead` is on the Trollfjord boat and the aurora trip. No ferry has it: the three ferries are not booked.
- Not found: hours of the churches of Trondenes and Vagan, prices, times and season of the Trollfjord boats (September above all), price and hours of Polaria.
- Vagan church (1898, about 1,200 seats, vote of 1814) was not read again: Wikipedia answered 429 before that page, and nothing more was asked. Seats and year are also on the Flickr page of the photo.
- The sources of car, fuel and food prices do not open from here: they are the same as in `norvegia-occidentale`. Cost per day stays "to be calculated".
- Not reachable, besides the list above: polarmuseum.no, lifeinnorway.net, visitbergen.com, norden.org, timeanddate.com, lovdata.no, norgesbank.no, sciencenorway.no, nrk.no, regjeringen.no.

**Checks, repeated with main `8923db9` merged:** `build.ps1` refuses nothing in the twelve destinations; `prova-componi` alone 166 of 166, `prova-abbina` 27 of 27, `prova-voli` 124 of 124, `prova-costi` 18 of 18, `prova-pagine` 34 of 34, `prova-vecchi` 4 of 4, `prova-google` 34 of 34 (one failed at first: a title was too long, corrected), `prova-trasloco` 27 of 27. Light copies are there for the 23 photos. The 24 trips (each route in each of its months) opened at 390x844 with all days open: no error, nothing wider than the screen, no broken photo; screenshots looked at in a sample of nine. Not seen: online map and weather, closed here. Not run: `prova-valida` (this branch does not change the validator), Windows PowerShell 5.1.

### Without a car, June to September (26 December 2026)

Branch `claude/norvegia-nord-senza-auto`. Three routes `vehicle` "public", 8 new links, hub `finnsnes`, 1 new place (`no-balene-andenes`), 1 new draft, `car_free` on 14 places, 1 new photo.

| Route | Days | Months | From - to |
|---|---|---|---|
| `no-lofoten-senza-auto` | 6 | June to September | EVE - EVE |
| `no-lofoten-autobus` (as far as Reine) | 9 | June to September | EVE - EVE |
| `no-nord-senza-auto` (Tromso, Andenes, Svolvaer, Reine, Harstad) | 14 | June to August | TOS - EVE |

**Read ride by ride for 2027** in the open journey planner of Entur (`api.entur.io`, generic client name), on weekdays, Saturdays and Sundays of June, July, August and September: lines 300, 741, 742, 743 (Lofoten) and 871, 762B, 754 (Vesteralen), line 200 Harstad - Evenes. Line 300 has the same two rides every day, so the routes stand on it. The summer timetable of lines 742 and 743 runs from 21 June to about the middle of August; before and after there are fewer rides, and on Sundays Henningsvaer has only the 16:20 bus. The warnings say it.

**Read for 2026 only** (summer 2027 not out): boat 2 Tromso - Finnsnes, bus 360 Finnsnes - Gryllefjord ("until further notice", since 2024), ferry 180 Gryllefjord - Andenes. All PDFs of svipper.no. The Senja bus does not run on Saturday (`closed_days` [6]): the app says so, and the `plan_b` goes by boat to Harstad instead.

**Why these times have no `at`:** they change with the weekday. The hours by weekday are in the `text` of the link. Only rides that are the same every day have one (14:00, 11:25 and 09:40 of line 300).

**Uncertain**
- Price of the single bus tickets (only "from 45 NOK, by zones"), of bus 360 and of the airport bus Harstad - Evenes: left out and said in the route `text`. The seven-day pass is 1,990 NOK (reisnordland.no). With the line-300 days of the 9-day route it covers all but one or two rides.
- Hours of the airport bus Harstad - Evenes: Avinor gives only 50 minutes, and that it waits for the last late flight. flybussen.no does not open from here. Entur shows only line 200, weekdays. So on Saturday and Sunday the wait at the airport is not known.
- In Svolvaer the stop has moved to Lofotgata because of road works: it may move back.
- Climate: as for the other Lofoten routes, the app shows Tromso. **A slip of ours:** the assignment said that archive-api.open-meteo.com is open, and two requests were made before reading line "robots.txt refuses programs" of this file. The numbers were deleted and not used. A 1991-2020 table for Svolvaer exists on climatestotravel.com, not reachable from here.

**The whales of Andenes** (`no-balene-andenes`, whalesafari.no): from 1,690 NOK, 3-4 hours, May to September, fewest sperm whales in July. The hours are only on the booking calendar, so the day has no `at`. Photo by Alain Rieder, https://unsplash.com/photos/vGX9aDYPqXM : the page says "Whale Safari Andenes, Andenes, Norway"; page read with the web reader, picture looked at. The morning after is free on weekdays and is the reserve for bad sea; on Saturday the bus leaves at 08:20 and there is no reserve.

**Drafts, only a photo is missing** (Unsplash searched on 26 December 2026 for Bunes, Bleik and the lighthouse of Andenes: nothing that names them)
- `no-bunes`: boat Reine - Vindstad (fergeruter.info, June to August 2027: weekdays 10:00, 15:00, 17:30; Saturday only 11:00; Sunday 11:00, 17:30; price not found), then one hour on foot. The link is not written, because it needs the place ready.

**Read and not used, for a route from Bodo:** ferry Bodo - Moskenes (free for people on foot, 3 h 15; hours published only to the middle of May 2027), express boat Svolvaer - Bodo (Mon-Fri 06:00-09:30, Sat 07:55, Sun 12:30; back 18:00, Sun 19:00), Bodo airport 10-15 minutes on foot from the centre. Missing: a photo, a bed price, summer hours of the ferry, and a map outline that goes further south (now it stops at 67.7).
Coastal ship: southbound from Tromso 23:45 and in Svolvaer 18:30-20:30 the day after (havilavoyages.com); prices not shown. The Arctic Route bus Tromso - Lofoten seems stopped (search result only): not used.

Closed or refused: visitnorway.com (403), torghatten-nord.no and museumnord.no (connection cut), Wikivoyage, Wikipedia and Commons (429, stopped).

## Format for texts that fit the trip (25 December 2026)

**Format, validator and cases only; no text of a place is written yet.** The app reads all of it since main `86a9cb7`. Rules in `catalogo/FORMATO.md`.

- `periods` in `destinazione.json`: "Holidays and special days". The dates of 2027 are ready in the mailbox (`claude/posta`, `per-panoramica.md`, message 32), to be checked before they are written.
- Conditions `months`, `blocks`, `car` on suitcase, `good_to_know`, missions and bingo: "Only in some trips". What to correct first: message 31, point 2, with the corrections of message 32.
- `climate` on a route: "Route". The routes that need it: message 30.
- `book_ahead: true` on a block: "Block". The places: message 34.
- **Bingo, before writing squares with conditions:** the app takes the first 16 that hold, so they go at the top, and 16 without conditions must stay. Since main `ad0d72d` the ticks follow the text of the square, no longer its position.
- Stricter than before, and today's catalogue passes: unknown keys in quiz, facts, missions, suitcase and `good_to_know`; `months` that is not a list; an `id` of the suitcase used twice; a night warmer than the day.
- New note "nobody sees it now": five lines of `good_to_know` speak of months without routes (Albania 2, Iceland 2, Norway 4, Morocco 2, Japan 10).

**Checks**: `prova-valida` 372 of 372 (81 new cases), `build.ps1` refuses nothing in the eleven destinations (Lapland too), `prova-abbina` 27 of 27, `prova-componi` 153 of 153, `prova-costi` 18 of 18, `prova-voli` 116 of 116, `prova-pagine` 30 of 30, `prova-google` 34 of 34, `prova-trasloco` 27 of 27. A copy of Croatia with all the new keys passed the validator and came out right in two trips, one in January and one in July. Not checked: Windows PowerShell 5.1.

## Days before to book: `book_days_before` and `book_opens_days` (24 December 2026)

Both keys and the places are online since 24 December 2026, evening.

- `book_days_before`: book by this day. `book_opens_days`: on sale from this day, not before. One whole number, 1 to 365, on a block, a link or a base (there it is the bed), never both on the same thing. A block needs `sources`, a base `sleep` (its `sources` hold the page), a link `book_ahead` `true`. Which numbers count: "When to book" in `catalogo/FORMATO.md`.

**Added at publication**, read by the app account (this network does not open the pages): `no-flamsbana` on sale 120 days before (vy.no), base `hongu` 180 (tb-kumano.jp: about six months in spring and autumn; bookings close 20 days before), hours and price of the Oamaru penguins (newzealand.com, page of October 2025). They came in two commits.
- The numbers are for the busy months. On a base the app uses `book_days_before` only in the months of `busy`.
- "One month before" is written as 28 days, so for a train of 17 February the app says "Si prenota dal 20 gennaio, non prima", while the sale opens on the 17th: up to three days too strict. The text of the link, "da un mese prima", is right.

| Filled | Key | Days | What the page says |
|---|---|---|---|
| bases `reykjavik`, `hella`, `vik`, `sudursveit`, `myvatn` | book by | 180 | Three to six months before for the summer; another page of the same site says six to nine for Vik and Jokulsarlon: six fits both. The site, guidetoiceland.is, also sells rooms |
| `nz-milford-sound`, draft `nz-doubtful-sound` | book by | 42 | Four to six weeks from December to February (RealNZ, 11 November 2026) |
| `jp-treno-himeji-kinosaki`, `-amanohashidate-kyoto`, `-koyasan-tanabe`, `-katsuura-osaka` | on sale | 28 | Seats open one month before (japan-guide.com, JR West) |
| base `kinosaki` | on sale | 90 | New rooms three to four months before, on the site of the town |
| draft `es-pico-teide` | on sale | 56 | Places open every Monday for the next 56 days (Gobierno de Canarias) |

**Taken out because doubtful:**
- `nz-queenstown` (28): "TSS Earnslaw and Walter Peak Gourmet BBQ Dining: book 2 to 4 weeks ahead" may mean the dinner, not the ship.
- `cr-corcovado` (30): only the tourist board says it (visitcostarica.com), and its FAQ says 30 days in one answer and six months in another. The park service, sinac.go.cr, could not be read: its security certificate is not complete. The `warning` on `main` still says "Si prenota almeno un mese prima", from that same page.

**Looked at, no number: key left out.** "Well in advance" or "in advance" only: Majorelle, whales in Kaikoura, Floibanen, Geiranger, Plitvice, Kerlingarfjoll (rooms), Mistico. Sells out "days ahead", no term: Teide cable car, Monteverde (sale opens a year before). Nothing about it: Masca gorge, ferry to La Gomera, Chichen Itza, Calakmul, Holbox. `nz-grotte-te-anau`: "a week is usually enough", but only outside the busy weeks. `is-vidgelmir`: "most travellers book about 4 weeks ahead" is what others do. `cr-barca-drake`: only the way back is booked the day before.

**A number exists, but the page could not be opened from here** (the network of this environment does not allow the site; seen only in a web search, so not used):
- Flam train, vy.no: on sale 120 days before. Would be `120` on `no-flamsbana`.
- Kumano lodgings, kumano-travel.com: at least 20 days before. Would be for `hongu`, `tanabe`, `katsuura`.
- Landmannalaugar parking, parka.is: the sale of 2026 opened on 1 April for the whole season. This key cannot say a fixed date.
- Koyasan temples, eng-shukubo.net (page not tried): the form closes 7 days before. Left out on purpose: people would wait until then.

Also not reachable: the sites of Kaiyukan, the Oamaru penguins, the Baldur ferry and Highland Base. tenerifeon.es and volcanoteide.com refused us before and were not tried again. Wikivoyage answered 429 at the second page: stopped, so 82 of its pages were not read.

**How:** 595 of our source pages were asked for, 481 opened and were searched for booking terms; then about 60 more, mostly on the same sites. Wikipedia was left out. A sentence written in another way can have been missed.

**Checks**: on the branch with main `44351f7` merged, without the places: `build.ps1` refuses nothing; `prova-valida` 291 of 291 (18 new cases for the second key), `prova-abbina` 24 of 24, `prova-componi` 136 of 136, `prova-voli` 110 of 110, `prova-costi` 18 of 18. With both commits of places: the same, except the two tests named above; five trips (two in Japan, one each in Costa Rica, New Zealand and Iceland) opened at 390x844 without errors. Every number was compared again with the saved page. Not checked: Windows PowerShell 5.1, a real phone, how the app shows `book_opens_days` (it does not read it yet).

## Prices of all ten destinations (24 December 2026)

Copied from `strumenti/prezzi.json` (sources and how strong each price is: there and in `COSTI.md`). Two people, euros a day each, without the flight: Morocco 80 to 90, Albania 70 to 90, Japan 80 to 100, Canary Islands and Mexico 100 to 120, Costa Rica 110 to 160, New Zealand 120 to 180, Norway 180 to 200, Iceland 160 to 240, "Islanda selvaggia" 260 to 360 (large 4x4).

**Still "da calcolare"**, because a part of `car_extra` is not known: four Norwegian routes and `nz-alpi-e-fiordi` (the fee for leaving the car in another town: only a real quote helps).

- Croatia: found later the same day (Skradin is weak: private car parks only). The road to Zeleni vir was closed to cars in June 2026: **check before the 2027 season**, the walk down changes that day.
- `is-selvaggia`: no fee found for Askja, Kerlingarfjöll and Haifoss; the price list of the national park names parking only at Skaftafell and Jökulsárlón. Counted zero.
- Morocco: parking in the villages has no price, a few dirhams: it does not change the rounded figure.
- `nz-stelle-e-pinguini`, `nz-balene-tutto-anno`: 0, as `nz-balene-e-baie`: only places already in priced routes, back to Christchurch. `es-tenerife-tre-case`, `es-due-isole-piano`: 70, the same garage nights as `es-nord-verde`.
- With the prices, answers without a trip go from 12% to 8%.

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

## Cost per day, closing days, time zone of a base: online since 24 December 2026

Published from the branch `claude/formato-costi`.

**Format.** New optional keys, all described in `catalogo/FORMATO.md` and checked by the validator; `format` stays 2.
- `prices` in `destinazione.json`, `bed` on a base, `car_extra` on a route: exactly as in `COSTI.md`, as `costi.js` and `build.ps1` read them. Refused: unknown keys, missing sources or date, negative or absurd numbers, one or three numbers in a list, months outside 1 to 12, busy months cheaper than the others, two prices when no month is busy.
- `closed_days` on a place: `[1]`, 1 = Monday to 7 = Sunday.
- `timezone` on a base, only when it differs from the destination. Nobody uses it yet: the first is Mexico.
- The validator now also refuses a key with a wrong capital letter, and a time zone of a destination that is not a real name. Its note on the cost per day says what is missing for each route.

**Closing days: online since 24 December 2026** for the Masca gorge, Museo Nacional and Finca 6 (the stork park of Japan is a draft). Tried with the 10-day Canary trip starting on each day of the week: the app keeps the walk, swaps two days, or says that it is closed on that day.
- only in some months: `jp-nijo` (the palace, on Tuesdays), `al-gjiro` (Mondays from October to April: `al-pietra-e-acqua` goes there in October too), the Onufri museum in `al-kala`;
- not certain, or not the whole place: `cr-manuel-antonio` (Monday or Tuesday, the sources disagree), `es-stelle` ("usually" not on Sundays), `jp-kinosaki` (each bath has its own day), one entrance of `cr-cahuita`.

**Prices in the catalogue**: Iceland, Western Norway, Croatia, southern Albania, copied from `strumenti/prezzi.json`, where the notes say how each one was made.

Weak prices (an estimate of a travel site, an old price, or no season given):

| | Weak |
|---|---|
| Iceland | `bed` of the whole country, used for Eldborg, Budardalur, Bordeyri, Saudarkrokur, Varmahlid, Myvatn, Hunavellir |
| Norway | `car`, `car_big`; `bed` of the whole country (Odda, Loen), Geiranger, Andalsnes |
| Croatia | `car`, `car_big`; `bed` of Skradin, Slunj, Lokve, Zagreb |
| Albania | `fuel` (June 2026); `bed` of Permet and Tirana |

What the app shows, euros per person per day for two people, without the flight:

| Route | Busy months | Other months |
|---|---|---|
| `is-ring-road` | 240 | 190 |
| `is-costa-sud` | 230 | 180 |
| `al-berat-e-tirana` | 70 | 70 |
| `al-pietra-e-acqua` | 80 | 80 |

- `al-canyon-riviera` says "da calcolare" on purpose: only the price of the parking at Benje is missing (himara.net, read on 24 December 2026: "a small amount", no figure; the 200 lek in the old `viaggio.js` has no source). Until today it showed **72 euros** ("Stima del programma di prova 2027, a persona e senza volo", number of people unknown), which made it look cheaper than its neighbours: taken out, decision of the overview chat. With the parking it would be about 90 in the busy months and 80 in the others.
- **"Da calcolare"**, because `car_extra` is not complete: `is-selvaggia` (parking at Askja, Kerlingarfjoll, Haifoss), all four routes of Norway (parking, one ferry, tunnels, the fee for leaving the car in Alesund), both routes of Croatia (parking at Plitvice).
- `is-selvaggia` has the price of the **large SUV** (207 and 367 a day): decision of the overview chat, Daniele can change it.
- `is-ring-road`: the toll of the tunnel near Akureyri is **not included**. The route probably uses it; there is also a free road.
- No figure looked absurd. In `is-ring-road` 4 of 10 nights use the weak price of the whole country.
- With a low budget (under 80 euros) the two Iceland trips with a price are no longer proposed: they cost two bands more. Answers without a trip go from 39% to 40%.

**Compared with the sources again:** food in Iceland and in Albania, the eight parking fees of `is-costa-sud`, the Blue Eye parking, the tolls in Albania: all agree. The bed prices were calculated again from the figures in the notes: they agree. **Not compared:** the pages of the car hire companies, the beds, the fuel, and everything about Norway and Croatia. The network of this environment does not reach those sites, also with the web reader, and this was not got around.

**Corrected:** `al-llogara` said that the tunnel under the pass costs money. It is free for now: himara.net, updated on 16 October 2026, read on 24 December 2026. A toll is planned, without a date: look again before summer 2027.

**Checks**, with `main` 74e6f1e merged: `build.ps1` nothing refused; `prova-valida.ps1` 255 of 255; `prova-abbina.js` 22 of 22; `prova-componi.js` 108 of 108; `prova-voli.js` 84 of 84; `prova-costi.js` 18 of 18. At 390x844: ten previews in two months each, with the cost line, and five created trips in the four destinations, all five tabs: no error, no broken photo, nothing wider than the screen. Not tested: the online map, a real phone, Windows PowerShell 5.1.

**Next:** the missing pieces of `car_extra`, starting with Plitvice, Benje and Askja: each one switches on a price.

## Flights and nights: online since 24 December 2026

Published with Daniele's ok. The app does not use the new facts yet: see "Requests to the app chat". Design and Daniele's five decisions: `catalogo/PROPOSTA-VOLI-E-NOTTI.md`, section 9, do not ask again.

**What is there**

- Validator, `prova-valida.ps1`, `FORMATO.md` and `flights` in `regole.json`. All new keys are optional, `format` stays 2, no app code changed.
- `sleep` for all 70 bases; `open` for the places of the first two and last two days; `driving.dark` and `entry.border` for all seven; `utc_h` for Morocco; `leave_before` and `keep` for New Zealand.
- Six variants: `bergen` and `contrario` for `no-fiordi-grande-traversata` and `no-bergen-alesund`; `christchurch` and `contrario` for `nz-alpi-e-fiordi`.
- **The only change that people see now**, besides two corrected texts (below): `is-ring-road` day 10, Dyrhólaey at 09:00 instead of 08:50. guidetoiceland.is says that in the nesting season parts may be closed from about 19:00 to 9:00. The rest of the day still fits.
- `airports[]` (`before_min`, `to_town`, `sleep`) for the ten airports in use: see "Airports" below.

**The check with fresh eyes**

Sources were opened again and compared with the text, by two chats. 332 facts: 48 corrected, 13 taken out, 1 added. The six variants were checked as well. Blocked sources are listed below.

| | Facts | Corrected | Taken out |
|---|---|---|---|
| Costa Rica | 54 | 9 | 1 |
| Iceland | 74 | 9 (and 1 added) | 1 |
| Western Norway | 39 | 4 | 0 |
| Southern Morocco | 60 | 6 | 6 |
| Southern Albania | 23 | 5 | 2 |
| Croatia | 25 | 7 | 1 |
| New Zealand | 57 | 8 | 2 |

Most corrections are sentences that said more than the source ("few beds", "a hotel with a garage", "everything on foot").

Rules used:

- `busy`: the source must say to book ahead, or that beds are hard to find, for that place or for the whole country. Crowded beaches, crowded parks and high prices are not enough.
- `open`, two times: opening, and closing **minus the length of our visit**. `"light"`: open-air places on a public road or path where no source mentions a gate or hours. `"any"`: streets of a town.

**Still `null`, and why**

- `dark`: Iceland, Norway, Croatia, New Zealand. Their sources ask for care or say nothing; none says to avoid it. "Driving in New Zealand" on Wikivoyage was read too: nothing about the dark. The app then counts it as `avoid`.
- `busy`: Norway except Bergen; six bases in Morocco; Puerto Viejo in Costa Rica; **all of Albania and Croatia** (July and August in Himarë were about beaches, June to August in Plitvice about the park and its tickets); Punakaiki, Hokitika, Dunedin and Oamaru in New Zealand. "Buono a sapersi" for Plitvice, June to September, is about tickets: no contradiction.
- New Zealand December and January: Wikivoyage says that popular tourist places are booked out months ahead in the Christmas holidays. Kept only where a page read describes the place as popular or a main destination. February was taken out for Wānaka and Queenstown: the page only says there are more visitors in summer.
- `open`: `is-vidgelmir` and `al-osum` (guided tours, times unknown), `cr-cascata-fortuna` and `ma-telouet` (no page gives hours), `nz-grotte-te-anau` and `nz-queenstown` (boat times unknown), `al-bogove` (both its sources are blocked here; Wikivoyage gives only its position).
- `before_min` of ZAG, RAK, SJO, CHC and ZQN: see "Airports".

**Less certain, check before a trip**

- `hr-plitvice` 7:00 to 14:00 and `hr-veliki-slap` 7:00 to 16:00 come from Wikivoyage (park 7 to 19, tickets 7 to 16, no season given). The park's own page shows only today's winter hours: entrances 8 to 15, tickets until 13. Its price list has an afternoon price after 16:00 from June to August and after 15:00 in September, so in those months people do enter in the afternoon. The route goes there from May to September at 7:30: look at the park page again in spring, above all for May.
- `hr-zagabria` is now 11:00 to 17:00, because the visit includes the Lotrščak tower (11 to 20, Wikivoyage, 2023).
- `nz-christchurch` 10:00 to 14:30: the Arts Centre is open 10 to 17. The garden's page answers only with an anti-robot page.
- `no-floyen`: last start 18:30, from the September ticket office hours. Outside the months of the routes it closes earlier.
- `al-berat`: one of its three sources is blocked here; UNESCO and Wikivoyage open.
- `nz-grotte-te-anau` at 14:00 in `contrario`: the boat times are not known. The same hour is already online in `nz-grande-giro`.
- Blocked or not readable from here: saltinourhair.com, walkmyworld.com, lonelyplanet.com, infozagreb.hr, gkd.hr, ccc.govt.nz, the airports of Zagreb, Marrakech and San José, the cave Víðgelmir.

**The variants**

- `no-bergen-alesund`, `bergen`: it could not lose Trollstigen, which is on the cover, so days 6 to 10 are written again. The opposite directions keep all the places.
- `nz-alpi-e-fiordi`, `christchurch`: 10 days instead of 9. It loses Queenstown and gains the Moeraki boulders. The last two days have 3.9 and 5.1 hours of driving (the limit is 5.5).
- `nz-alpi-e-fiordi`, `contrario`: looked at again, it holds. The visit of Christchurch is on day 8 at 14:00, after 3.7 hours of driving from Tekapo, and ends by 16:30 (the Arts Centre closes at 17).

**Proof that nothing else changed**

- Every route built with `componi.js` from `origin/main` and from this branch: all months, all efforts, three dates, with and without people and city. 1,656 trips: identical, except Dyrhólaey at 09:00 (72 trips of `is-ring-road`).
- The catalogue files compared key by key: besides the new keys, only that time and five more sources in blocks. `sommario.json` does not change.
- `build.ps1` in a separate copy: nothing refused. `prova-valida.ps1` 182 of 182, `prova-componi.js` 32 of 32, `prova-abbina.js` 22 of 22.
- One trip per destination at 390x844, on a local server without internet: Programma, Mappa and Info open without errors.
- **Not tested:** the online map and the shared database (blocked in that test), a real phone, Windows PowerShell 5.1, and the `search` words on a booking site. Nothing in the app uses the new facts yet.

**Corrected at publication, with Daniele's ok**

- `nz-christchurch`: the text no longer says that it is for the first day, so the visit is back in the variant `contrario`.
- `hr-plitvice`, price note: 25 € after 16:00 from June to August, after 15:00 in September. Read again on the park's price list (2026) on 24 December. The 2027 list was not out.

**Checks at publication:** `build.ps1` nothing refused; `prova-valida.ps1` 4 parts, all passed; `prova-componi.js` 32 of 32; `prova-abbina.js` 22 of 22; the app at 390x844.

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

## Airports: online since 24 December 2026

Published with Daniele's ok; they also allowed the airport sites on screen. Only `airports[]` of the seven destinations changed, for the ten airports used by a route or a variant. LIR, AGA, ESU, DUD and NSN are not used by any route: not filled in.

| Airport | `before_min` | What the airport says | `sleep` |
|---|---|---|---|
| KEF Keflavík | 180 | "2.5 to 3 hours before your flight": the longer one is written | Keflavík town |
| TIA Tirana | 180 | "at least 3 hours before" | Rinas, next to the airport |
| SVG, BGO, AES | 120 | Avinor, for all its airports: many airlines recommend at least two hours, more in busy periods; always ask the airline | Sola; Flesland; AES `null` |
| CHC, ZQN | `null` | Only "arrive early" and "ask your airline" | Next to the airport; Remarkables Park |
| ZAG Zagreb | `null` | The site closes the connection | Velika Gorica |
| SJO San José, RAK Marrakech | `null` | Both sites refuse automatic reading (403): not got around | Alajuela; RAK `null` |

- `to_town` is there for all ten. For ZAG, RAK and SJO it comes only from Wikivoyage, so check the times before a trip.
- `sleep` `null`: no page read shows places near Ålesund airport, nor an area near Marrakech airport. The nearest bases are close: 25 minutes by bus, and 6 km.
- `busy` only for Bergen (May to September) and Alajuela (December to April). For Keflavík it is `null`, because the Wikivoyage page on Iceland did not open this time (too many requests); Reykjavík has July to September from that page.
- `avoid` of KEF and ZQN says that people cannot sleep inside the airport.

**Against the margins of `flights`** (not changed: they are to be decided):

- `before_min` 120, for flights without passport control, is too short for Keflavík, which asks for 150 to 180. The 180 written on the airport solves it.
- `car_desk_until` 22:00 is too late for some desks in Queenstown: they close between 21:30 and 22:00, and one office at 17:00. In Keflavík the four desks in the terminal are open until 1:00 or 2:00, but the shuttle to some companies outside runs only from 5:00 to 20:00. The Norwegian airport pages give no hours; Wikivoyage says 7:00 to 21:00 on weekdays for most desks in Bergen.
- `before_border_min` 180 agrees with Tirana. There Ryanair closes the bag desk 60 minutes before take-off, since 10 November 2026. For Marrakech, Wikivoyage says to arrive earlier than usual, because the ticket is stamped at the desk before security.

**Checks:** the validator refuses nothing; `prova-componi.js` 34 of 34; `prova-abbina.js` 22 of 22. A comparison key by key shows no other change in the seven files. The coordinator read the official pages of KEF, TIA, Avinor, BGO, CHC and ZQN again before publishing: the main facts match. The app does not use these facts yet.

## Iceland, unfinished places: 14 more ready with Flickr photos, online since 24 December 2026

37 ready places and 36 drafts. Five days of the two long routes have new stops. Published with Daniele's ok; before that the coordinating chat looked at the 14 photos again, read five licences on Flickr, and opened the three trips at 390x844.

- 33 drafts have all their facts, from pages that were opened, and **lack only the photo**. Wrong positions were corrected (`is-rjukandi` and `is-ketubjorg` by 13 km).
- 3 still lack facts: `is-thingmannaa` and `is-hafnarnes` (no page describes them), `is-baldur` (sold from December to August, September not confirmed; it should become a link, about 2 h 10 on board plus 30 minutes before).
- `is-vidgelmir`, already online, now has a price (66 €). Its tour times are still unknown, so no `open`.

**Why there are no photos from Wikimedia.** `upload.wikimedia.org` answers 429 with "Your request does not comply with our robot policy, https://w.wiki/4wJS". It is a refusal, not a limit that passes: 20 tries, one a minute, all refused. The scripts sent a program name without a contact. Do not try other names to get through. `thumb.wikimedia.org` is not allowed in the environment.

**Tried again on 24 December 2026, refused again.** Daniele allowed the address of the app as contact. One program name, `crea-viaggi-catalogue/1.0` with that address: one request to the Commons API got 429 "Too many requests", then one image got the same robot policy answer. Two requests, then stopped. **The contact was not the problem: do not try again from the cloud.** The photos must be added by hand, or come from another free source.

**Openverse and Flickr pages: closed to our programs (25 December 2026).** `api.openverse.org/robots.txt` forbids `/v1/images/` to every program, and flickr.com does not allow generic programs either. No more searches there. The Iceland search of 25 December at 22:05 UTC was paused before it started. What is left for photos: the owner's own, Wikipedia and Wikivoyage pages while they answer, or a registered access, which only the owner can decide. The paragraph below is history.

**Openverse (also Flickr photos): not usable yet.** One search on 24 December 2026 at 14:20 UTC got 429, "Expected available in 50861 seconds", so about 04:30 UTC on 25 December. Without registration the answer states 10 searches a day (`x-ratelimit-limit-anon_search`), 100 requests a minute and 1000 a day; the 10 were already used, not by this one search. So 17 places need at least two days, unless one search covers several places. Registering is for Daniele to decide.

**Flickr: used on 24 December 2026.** Daniele asked to take the photos from another place and allowed `www.flickr.com` in the environment.

- Ready now, 14: `is-arnarstapi`, `is-djupalonssandur`, `is-gardar`, `is-kolugljufur`, `is-fjadrargljufur`, `is-glaumbaer`, `is-gjain`, `is-strokkur`, `is-seljalandsfoss`, `is-reynisfjara` (in the routes) and `is-sugandisey`, `is-grjotagja`, `is-grabrok`, `is-ondverdarnes` (not in a route). Each photo page was opened for author and licence, each picture looked at.
- **Rules.** Flickr's `robots.txt` forbids unknown programs and `/search` for everybody, but allows Claude's own web reader on photo pages and on `/photos/tags/<tag>` (first page only). So pages only with the web reader, never with `curl` or a script, and never with that reader's name written by hand. `live.staticflickr.com` has no such rule: image files with an honest program name, one at a time.
- **What works:** a web search limited to flickr.com, then the photo page. Almost all photos are "All rights reserved", NC or ND. These people often share freely (CC BY, CC BY-SA or CC0): Giuseppe Milo, Bernd Thaller, David Stanley, Arian Zwegers, Guillaume Baviere, Markus Trienke, Navin75, Teo Romera, Luc Coekaerts. Always read the licence on each page.
- **Searched, nothing usable found:** all the places of the table below, and most of the other drafts.
- Free but not used: `is-asbyrgi`, a very thin panorama (raiz_de_5/30100584546, CC BY-SA 2.0, 1022x271): usable if nothing better is found. Hoffellsjökull (mtrienke/36382644476) is portrait and shows the glacier, not the hot tubs. Holuhraun (gsfc/39459429524) is a satellite picture in false colours.

**How the pages were read.** The facts of the 47 places (14 of them ready now) and the price of `is-vidgelmir` come from pages read with a browser's name instead of an honest one, from the first request. That was a mistake: do not repeat it. Checked afterwards with an honest program name: `guidetoiceland.is`, `west.is`, `northiceland.is` and `vatnajokulsthjodgardur.is` answer normally, and their `robots.txt` allows these pages (`west.is` and `northiceland.is` ask for 5 seconds between requests). The five places that also cite Wikipedia, which had started to refuse, were compared with their other source read in this way: `is-fjadrargljufur`, `is-reynisfjara`, `is-glaumbaer` and `is-hjalparfoss` agree; in `is-studlagil` the sentence on two deaths was only on Wikipedia and was taken out.

**Photos still missing for the days to write.** On Wikimedia Commons, to add by hand. Found with a web search: **nobody has opened these pages or looked at the photos**. Check place, author and licence on each page.

| Place | Page on Commons |
|---|---|
| `is-hellulaug` | [Hellulaug 20150823 141102.jpg](https://commons.wikimedia.org/wiki/File:Hellulaug_20150823_141102.jpg) |
| `is-rjukandi` | [Rjukandi waterfall.jpg](https://commons.wikimedia.org/wiki/File:Rjukandi_waterfall.jpg) (ending .jpg assumed) |
| `is-studlagil` | [Stuðlagil Canyon 1.jpg](https://commons.wikimedia.org/wiki/File:Stu%C3%B0lagil_Canyon_1.jpg) (ending .jpg assumed) |
| `is-drangsnes` | [Hottubs-Drangsnes.JPG](https://commons.wikimedia.org/wiki/File:Hottubs-Drangsnes.JPG) |
| `is-borgarvirki` | [Borgarvirki fortifications Iceland.JPG](https://commons.wikimedia.org/wiki/File:Borgarvirki_fortifications_Iceland.JPG) |
| `is-kalfshamarsvik` | [Kálfshamarsvík2010.jpg](https://commons.wikimedia.org/wiki/File:K%C3%A1lfshamarsv%C3%ADk2010.jpg) |
| `is-hveravellir` | [Islanda- area geotermale Hveravellir.jpg](https://commons.wikimedia.org/wiki/File:Islanda-_area_geotermale_Hveravellir.jpg) |
| `is-hjalparfoss` | [Hjálparfoss, Iceland, 20230501 1148 3883.jpg](https://commons.wikimedia.org/wiki/File:Hj%C3%A1lparfoss%2C_Iceland%2C_20230501_1148_3883.jpg) |
| `is-hoffell` | none found for the hot tubs |
| `is-highland-baths` | none found; perhaps in [Kerlingarfjöll](https://commons.wikimedia.org/wiki/Category:Kerlingarfj%C3%B6ll), subcategory Ásgarður |

No suitable photo was found for `is-raudfeldsgja`. For `is-earth-lagoon` the known photos show the old baths, rebuilt in 2026.

**Days written on 24 December 2026**, times counted with the minutes of `tempi.json` x 1.2:

| Route, day | Stops |
|---|---|
| `is-ring-road` 2 | arnarstapi 09:45, djupalonssandur 12:30, kirkjufell 15:30 |
| 3 | dynjandi 11:15, gardar 13:45, latrabjarg 15:00 (still over the driving limit, explained) |
| 4 | kolugljufur 14:00 |
| 9 | jokulsarlon 08:30, svartifoss 11:15, fjadrargljufur 15:45 |
| `is-selvaggia` 4 | glaumbaer 14:00 (outside 20 May to 20 September it closes at 16:00) |

**Second round, online since 24 December 2026:**

| Route, day | Stops |
|---|---|
| `is-selvaggia` 9 | gullfoss 11:15, gjain 13:50, haifoss 15:45, in Hella about 18:30. The latest sunset to respect is 18:56, on 30 September; the route runs only from July to September, as `is-gjain` does |
| `is-costa-sud` 2 | gullfoss 10:00, strokkur 11:05, seljalandsfoss 14:30, in Vík about 16:35 |
| 4 | fjadrargljufur 12:00, dyrholaey 15:00, in Vík about 16:10 |
| 5 | reynisfjara 09:00, skogafoss 10:45 (was 10:00), in Reykjavík about 15:05; new `plan_b` for the waves at Reynisfjara |

`is-fjadrargljufur` is on day 4 of `is-costa-sud`, on the way back, because day 3 already has more than 9 hours outside. With flights at any of ten hours tried, in July and September, no stop of `is-costa-sud` is lost.

**Days still to write, when the photos are there.** Run `tempi.ps1` first.

| Route, day | Stops |
|---|---|
| `is-ring-road` 4 | hellulaug 08:15, kolugljufur 14:00 |
| 7 | rjukandi 10:00, studlagil 11:00, hengifoss 15:30 (now 14:20) |
| 8 | hvalnes 12:30, stokksnes 14:00, hoffell 16:15 |
| `is-selvaggia` 3 | dynjandi 08:50, drangsnes 13:30 |
| 4 | borgarvirki 10:15, kalfshamarsvik 12:30, glaumbaer 15:00 |
| 8 | hveravellir 11:00, kerlingarfjoll 14:00, highland-baths 17:15 |
| 9 | hjalparfoss: the day is full now. It could take the place of gjain: gullfoss 12:15, hjalparfoss 14:30, haifoss 16:15 |

`is-sugandisey` is in `is-selvaggia` 2 at 08:00 since 24 December 2026: the app now offers one more night when the main visit of a day is lost.

**To decide**

- `is-ring-road` 9: `is-falljokull` (guided, about 95 €) could take the place of `is-fjadrargljufur`, with a `plan_b`. It has no photo yet.

The other places stay outside the routes: day 1 must not grow, and days 6 and 10 of `is-ring-road` and 5, 6, 7 and 10 of `is-selvaggia` are full.

**Checks on what is in this branch** (24 December 2026, second round): the validator refuses nothing; `prova-valida.ps1` 182 of 182; `prova-componi.js` 56 of 56; `prova-voli.js` 60 of 60; `prova-abbina.js` 22 of 22. `sommario.json` changes: the coordinator runs `build.ps1`. The three trips at 390x844, five screens each, the two changed ones also in September: no errors. Not tested: the online map (no internet in that test) and a real phone.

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

## Japan, Kyoto and Kansai (`giappone-kansai`): 29 places, online since 24 December 2026

Published with Daniele's ok, after the app chat corrected flight times on trips without a car. Last checks on the published version: `prova-componi.js` 59 of 59, `prova-abbina.js` 22 of 22, `prova-voli.js` 66 of 66, the three trips at 390x844. Researched on 24 December 2026, then checked again the same day by another chat, source by source (see "Second check").

**What there is**
- 29 ready places with photo in `blocchi.json`, 11 drafts in `bozze.json` (one, the stork park `jp-cicogne`, lacks only the photo). 18 rides, 10 bases with `sleep`, airport KIX, map, 17 drawings, book (25 chapters, all checked), 18 quiz questions, 19 facts, 20 missions.
- Three routes, all `public` (no car):
  1. `jp-kyoto-nara-osaka`, 8 days, March to May and October to December, effort 2.
  2. `jp-neve-terme-castelli`, 12 days, December to March, effort 2 (now called "Terme, castelli e case sull'acqua": snow cannot be promised; the id stays): Osaka, Himeji, Kinosaki, Amanohashidate, Ine, Kyoto.
  3. `jp-monti-sacri`, 14 days, April, May, October, November, effort 3: Osaka, Koyasan, Kumano, Nachi, Nara, Kyoto.
- No route from June to September: rain, heat up to 40 degrees, typhoons. "Buono a sapersi" says so.

**Checks**, repeated after the second check in a separate copy with placeholder photos, `main` of 24 December merged: validator OK (no refusal), `prova-abbina.js` 22 of 22, `prova-componi.js` 37 of 37, the three trips opened at 390x844, all days and tabs: no error, nothing wider than the screen.

**Second check** (24 December 2026, more than 100 pages and price tables opened again)
- About 690 statements read again (sentences and single data, counted by a script); 93 text or data fields corrected, 23 of the 40 places and 8 of the 18 rides among them. About 15 claims taken out because no source said them (crowds and best hours at four temples, "the shogun trusted nobody", restaurants in Kinosaki closing early, and similar).
- Most important corrections: Koyasan-Tanabe 4.5 h and 37 euros (was 4 h and 49); Osaka-Koyasan 2.5 h (was 2.25); Kurama 5 euros (was 3); Nijo finished 23 years after 1603; New Year closures mostly on 1 January; `entry.safety` now names robberies and drugged drinks; the winter route no longer promises snow.
- Eight days now have a `plan_b` for closed dates: Nijo palace, Osaka castle, aquarium, Himeji castle, stork park, and Ine with heavy snow.
- Routes checked on paper day by day: all can be done by train, bus and on foot. First day: last trains leave KIX about 23:00 for Kyoto, just before midnight for Namba. Kumano effort 3 is right: 7.5 km, 190 m up, 2-3 h, easy grade on the official scale.

**Photos** (24 December 2026, asked by Daniele: "from another website")
- 29 photos from Flickr, 1024 px, all CC BY or CC BY-SA. The licence was read on the page of each photo and each photo was looked at. Pages only with the web reader (Flickr's robots.txt allows it, not a script), never the search pages.
- `hosshinmon` is stone steps in the forest: its page says "Kumano Kodō", but not which stretch, and it is a little blurred. So the cover of route 3 is `nachi` (day 7), chosen by the coordinating chat. A sharp photo of the stretch from Hosshinmon-oji to Hongu is welcome. `yunomine` is black and white: the sign of the Azumaya inn proves the place. `gion` is the real Shirakawa canal but plain: a nicer one is welcome. `amanohashidate` shows the beach and the pine strip from the water: 11 pages of views from above read, none open. `kinosaki` (cover of the winter route) is the Goshono-yu bath house at dusk.
- `cicogne` is missing: about ten Flickr pages read, none with an open licence. iNaturalist: Daniele allowed the two hosts on 24 December, but the robots.txt of `api.inaturalist.org` refuses programs, so it is closed for us: do not search there again. The one search made before reading that rule gave one CC BY photo, https://www.inaturalist.org/observations/401722163 : an Oriental stork, but the page says only "Japan" (position hidden on purpose) and the licence version was not read. Not used. **Daniele decided on 24 December 2026: the stork park stays out for now.** Do not ask again; it can come back with a good photo, for example one of their own. When there is a photo of the park or of storks in Toyooka: move `jp-cicogne` to `blocchi.json`, and in route 2 put back `jp-kinosaki` on day 5 at 16:00 (without `kind`), and on day 6 "Le cicogne tornate a casa" with `jp-cicogne` at 10:30, art `cicogna`, and this `plan_b`: "Il parco è chiuso il lunedì (se è festa, il giorno dopo) e dal 28 dicembre al 4 gennaio. In quei giorni si resta a Kinosaki: si sale al tempio Onsenji, quello del santo delle terme, e si provano i bagni che il giorno prima erano chiusi."
- Checked with the photos, `main` 9f8bb41 merged: validator OK (no refusal), `prova-abbina.js` 22 of 22, `prova-componi.js` 54 of 54, the three trips at 390x844: no error, nothing wider than the screen.

**Known gaps**
- Not verified: times of the Kumano buses (Tanabe-Hongu, Hongu-Hosshinmon, Hongu-Shingu). The site with the timetables is refused by the network. Look at them before proposing real dates.
- Not verified: whether Jishu shrine, behind Kiyomizudera, is open now (the love stones in the book); positions were only checked for plausibility, not on a map; whether buses to Ine stop with snow.
- The official page for the immigration QR codes cannot be opened from here: the text rests on viaggiaresicuri.
- Unknown prices: Uji-Nara and Himeji-Kinosaki trains. The time Himeji-Kinosaki (2 h 45) is the time of the whole ride from Osaka, so it is an upper limit. Uji-Nara (1 h) comes from the 45 minutes of the whole Kyoto-Nara ride plus the wait: also an upper limit.
- `duration_h` of a visit is our estimate, except where the source gives it (Kiyomizudera, Kinkakuji, Ryoanji, Ginkakuji, Byodoin). Times of day in the routes are ours too.
- Approximate positions: Horyuji, Hosshinmon-oji, Yunomine. The hubs (Uji, Kurama, Ohara, Ine) use the position of the place, not of the stop.
- `leave_before` is `[1]`: our calculation from clock and length of the flight, not from an airline.
- `before_min` of KIX is unknown: the airport site refuses automatic reading (403).
- `busy` is missing for Himeji and Amanohashidate, and says nothing about cherry trees and autumn leaves in Kyoto: no source read says to book those beds ahead.
- Works to check again before a trip: Satono-yu bath in Kinosaki closed; road in Koyasan closed since 2024, longer bus route. Both are in the `warning` of the place or ride.
- No variant: only one airport has been studied.

**Sources**: mostly japan-guide.com, with the official sites of temples, castles, Kinosaki, Kumano (tb-kumano.jp), JR West, the Japan Meteorological Agency, viaggiaresicuri.it and the consulate in Osaka. Closed for us (403): mofa.go.jp, kansai-airport.or.jp. Wikimedia answered 429. Daniele added 20 sites on 24 December: do not ask again.

**Requests to the app chat**
- Done and online since 24 December 2026: flight times on a trip without a car. The train from the airport follows the flight.
- The app says "one or two dates earlier" for every far destination and does not read `leave_before` yet. For Japan it should say one.
- Weekly closing days can be written as `closed_days` since 24 December 2026, but not the ones that hold only in some months (stork park on Monday, Nijo palace on Tuesday in some months, each Kinosaki bath one day). They are only in `warning` and in the `plan_b` of the routes. A key such as `closed_days` would let the app move the stop.
- The same for closed dates (Osaka castle 28 December to 1 January, Himeji 29 and 30 December): `months` is too coarse.
- `public`: a place up to 40 minutes away by car counts as near, but by bus it can take twice as long (Yunomine, Nachi, stork park). A real time by public transport in the block would help.
- "Autobus da ... a Amanohashidate" and "si dorme a Amanohashidate" should be "ad" before a word that starts with "a".

## Canary Islands, Tenerife and La Gomera (`canarie-tenerife-gomera`): online

Branch `claude/canarie-tenerife-gomera`, `main` of 24 December 2026 (d8f9cbb) merged. Published on 24 December 2026 by the overview chat ("publish when tests pass", Daniele). Last checks on the published version: build with nothing refused, `prova-abbina.js` 22 of 22, `prova-componi.js` 96 of 96, `prova-voli.js` 84 of 84, the five trips at 390x844 without errors, all 31 photos looked at. Not looked at again just before: the closures on tenerifeon.es and volcanoteide.com (both refused our reader). Not tested: online map, PDF, calendar file, a real phone. Researched on 24 December 2026.

**What there is**
- 31 complete places with photo in `blocchi.json`, 9 drafts in `bozze.json`. 6 bases with `sleep`, airport TFS, one ferry, `tempi.json`, map, 18 drawings, book (31 chapters, all checked), 19 quiz questions, 10 facts, 15 missions, 16 bingo squares.
- Five routes, all by hire car, from and to Tenerife South:

| Route | Days | Months | Effort | Bases |
|---|---|---|---|---|
| `es-sole-inverno` | 5 | all | 1 | Los Cristianos, Puerto de la Cruz |
| `es-quattro-giorni` | 4 | all | 2 | Los Cristianos |
| `es-due-isole` | 7 | all | 2 | Los Cristianos, San Sebastián, Valle Gran Rey |
| `es-nord-verde` | 6 | all | 2 | La Laguna, Puerto de la Cruz |
| `es-sentieri-due-isole` | 10 | January to June, October to December | 3 | both islands |

- Answers without a trip, in `prova-abbina.js`: from 46% to 39%.

**Changes to the plan, and why**
- One route more than asked, `es-nord-verde`: La Laguna, Santa Cruz and Anaga have good sources and did not fit in the others.
- 31 places and not 28: each one has its own sources.
- All months for the four easy routes: AEMET averages (1981 to 2010) are mild all year on the south coast, and the places are open. In the cold months the Teide can have snow and wind: those days have a `plan_b`.
- The walking route leaves out July to September: heat, and trails closed for fire risk.
- 4 days is effort 2, because of the 3.5 km walk around the Roques de García.
- Two hire cars, one on each island: the ferry takes cars, but the hire company must allow it. The app says so.
- TFN is not used by any route, so it is not in the airports.

**Photos** (31, all from Flickr, 24 December 2026)
- 16 CC BY-SA 2.0, 14 CC BY 2.0, 1 public domain mark (`stelle`). The licence was read on the page of each photo, and each picture was looked at. More than 400 pages were opened, only with the web reader; pictures one at a time with our program name. The search pages of Flickr were never opened.
- What helped: the words "Some rights reserved" in the web search, then the tag pages of a person who shares freely (`/photos/<person>/tags/<place>/`). Guillaume Baviere walked almost the same trails on La Gomera in February 2018, with exact captions.
- Covers: `roques-belvedere`, `roques-giro`, `vallehermoso` (instead of `alto-garajonay`: that photo shows the summit sign in the fog), `la-laguna`, `el-cedro`.
- The app cuts photos upright: `teleferico`, `hermigua`, `los-roques` and `stelle` were cropped so that the subject stays inside, and the white frame of `la-laguna` was cut off.
- **Good to know**, because the photo shows the area and not the exact spot:
  - `paisaje-lunar`: pines and clouds, title "Clouds on the way to Pico del Teide from Vilaflor", not the white cones. The walk also climbs through pine forest above Vilaflor, but the exact spot of the photo is not known. No free photo of the cones: about 25 pages read. The only one with an open licence (27323761@N02/2610664096) is 500 px wide and has the © of another person on it, so it was not used. If this is not good enough: put the place back in `bozze.json` and give day 2 of `es-sentieri-due-isole` another stop. The text of the place says what the photo shows; the same for `laguna-grande` and `el-cedro`.
  - `laguna-grande`: forest in Garajonay park, the caption says only the park. `el-cedro`: the caption says only the park too, but it was taken on the same day as the photographer's arrival at El Cedro.
  - `roques-giro`: the Teide with one of the rocks, title "Los Roques de García". `barranco-masca`: the valley from above, not the bottom of the gorge.
  - `anaga-sentidos`, `anaga-enigmi`: title "Cruz del Carmen", where both walks start.
  - `san-sebastian`: title only "del Conde"; it is the Torre del Conde, compared with another photo that has the full name.

**Checks**, after the second check, with the corrected texts, the real photos and the id in `indice.json`, on `main` d8f9cbb:
- Validator and `build.ps1`: nothing refused, 31 photos. One note to know: Paisaje Lunar is a 13.1 km walk, and it is the only stop of its day.
- `prova-abbina.js` 22 of 22, `prova-voli.js` 84 of 84.
- `prova-componi.js` 96 of 96, with the test file of `main` as it is.
- The five routes at 390x844: all days open, all five tabs, the simple map day by day, the quiz, the first chapters of the book. No error, nothing wider than the screen. One route also at 320 px in dark mode.
- All 86 source pages were opened. A script compared the numbers of places and chapters with their pages, and the ones it did not find were looked at by hand. The second check, by another chat, is below.
- **Not tested:** the online map, the PDF, the calendar file, a real phone, `prova-valida.ps1` and the database rules (nothing there was changed).

**Second check** (24 December 2026, another chat, branch `claude/canarie-controllo`)
- The sources were opened again, plus more official pages: 161 pages read. All 351 longer texts (places, routes, bases, rules, book, quiz) were compared with them. 105 fields changed, 1 warning and 1 hour taken out. No place was added.
- **Corrected, safety first:**
  - Masca gorge: open Wednesday to Saturday only, from 8 years. Without the gorge ticket, the boat ticket, the bus 355 ticket and a document nobody enters. Masca beach is closed. If the boat cannot come, people walk back up, at least 4 hours. Free change only up to 72 hours before.
  - Fire risk (official table of 25 September 2026): at grade 2 and 3 private cars cannot drive to Masca; at grade 3 the trails in the risk area close. Now in the warnings, in `good_to_know` and in the `plan_b` of the Teide, Anaga and Masca days. This is what makes the "all year" routes true in August. `es-masca` and `es-anaga-sentidos` now have `weather: true`.
  - Cable car: not for people who have difficulty walking (evacuation is on foot), no animals, be there 20 minutes before.
  - Swimming: La Caleta and Vallehermoso have strong waves (the text called La Caleta calm); Charco del Conde is sheltered "almost always", not always; Garachico only with a calm sea.
  - Stars: not every evening, it depends on the language. The fixed hour 19:30 is gone, because in June the sun sets after 21:00.
  - Winter light: sunrise about 8:00 and not 7:30. The Masca day now starts at 8:00, to see Los Gigantes before dark.
  - Los Cristianos is less than half an hour from the airport by our own table, not 15 minutes.
  - Smaller: height and age of the Drago, founder of Garachico, date of La Laguna, burnt part of Garajonay (a fifth), number of plants, closing days of the Anaga centre.
- **Taken out, no source we could open says it:** population of Los Cristianos and Masca, "lost village" and "until the Eighties", height of the Pino Gordo, nine mills and the year 1504 at La Orotava, the year 1723, Las Quinteras car park, free car park of Puerto de la Cruz, market closing at 14:00, year of the Auditorio and "most photographed", size of the Torre del Conde, age of Anaga, whales down to 1,000 m for 20 minutes (now: more than 600 m), restaurant at Laguna Grande, 50 km/h on La Gomera.
- **Not checkable from here:** the Wikivoyage and some Wikipedia pages (429, not tried again); sites outside the allowed network (tenerife.es, lagomera.es, the local newspapers, Naviera Armas); the name Canarie from "dogs" (kept, with "probably"); the advice on insurance and the data that hotels and hire companies ask for (not found again on the Farnesina page, kept); market hours; price of the Masca boat; cable car hours of 2027.
- **Teide in 2027, settled on 24 December 2026.** Read by the overview chat (this chat could not open the pages: its network does not reach them):
  - [Diario de Avisos, December 2026](https://diariodeavisos.elespanol.com/2026/12/control-accesos-teide-2028/): full access control expected in the first half of 2028, call for tenders for access and parking in January 2027.
  - [RTVC, 4 December 2026](https://rtvc.es/tenerife-destina-casi-15-millones-euros-compra-cuatro-guaguas-lanzadera-parque-nacional-del-teide-4-diciembre-2026/): shuttle buses expected in the first half of 2027.
  - [Diario de Avisos, May 2026](https://diariodeavisos.elespanol.com/2026/05/teide-ecotada-guaguas-lanzadera-control/): booked parking and a fee for hire cars are planned, amount not decided.
  - No approved fee for cars was found. The only fee in force is for the paths to the summit (PNT 07 and PNT 10). The Cabildo's page (www.tenerife.es) blocked the reader: do not try again.
  - The tip on the Teide park in `destinazione.json` says this; the format has no place for sources there, so they are here. **Look again at the start of April 2027 and before each summer.**
- **Routes:** all five followed day by day with `tempi.json`. Driving is at most 134 minutes in a day. Effort 1 of `es-sole-inverno` is right (the cable car is optional). Last days need a flight after midday or later: arrival at the airport between 12:20 and 13:25.
- **Tests**, in a separate copy with placeholder photos: `build.ps1` nothing refused, `prova-abbina.js` 22 of 22, `prova-componi.js` 64 of 64, `prova-voli.js` 71 of 71. The screens were not looked at again.

**To finish:** the overview chat does the last check and publishes. The id is in `indice.json` on this branch.

**Known gaps**
- Prices not found: whale boats, the pools of Puerto de la Cruz, the boat back from Masca, the visitor centre of Cañada Blanca, Abrante. Cost per day is empty in all routes.
- Hours not found: Abrante viewpoint, Torre del Conde and the museums of San Sebastián. Cable car and gorge prices are of 2026: the 2027 hours of the cable car were not on the page.
- `before_min` of TFS and `driving.dark` are unknown. `busy` is empty for all bases: no source read says when to book early.
- Ferry: Fred. Olsen only. The hours in the routes are ours (there are up to five departures a day), so look at the real timetable. The other company's site cannot be reached from here.
- `duration_h` is our estimate, except the walks, the cable car and the star tour. Climbs of the La Gomera walks are unknown.
- The outline of La Gomera on the map is coarse (19 points).
- Teide rules changed on 6 December 2026: the draft `es-pico-teide` waits until permits and fees are clear.
- Closures. The Garajonay page was read again at the end: CV-14 El Rejo still closes at times, the Meseta de Vallehermoso track is closed to vehicles. tenerifeon.es and volcanoteide.com were read earlier the same day, but at the end they answered 403 to the web reader (the Punta de Teno news 404): we stopped there. Look again before publishing: Punta de Teno road closed since 29 October 2026 (draft); Benijo beach closed by decree since July 2024 (draft); road Juego de Bolas to Laguna Grande (no page we can open says that it is closed now, so the texts say to check); CV-14 El Rejo closes at times for works; days closed for mouflon control near Vilaflor.

**Sources**: webtenerife.co.uk, tenerifeon.es, volcanoteide.com and its Masca site, lagomera.travel, gobiernodecanarias.org, AEMET, Fred. Olsen, viaggiaresicuri.it, Wikivoyage and Wikipedia. Not readable: museos.lagomera.es (403), some Wikipedia pages (429), the Fred. Olsen page with boarding times. We stopped there. No new site is needed.

**For the app chat:** nothing that blocks. `prova-voli.js` measures the slowest answer, limit 400 ms: `es-sole-inverno` is the slowest, 100 to 280 ms here. With one more stop on its last day it went over 400 ms, so the stop was taken out (the botanical garden is still in `es-nord-verde`). Trips with many small stops can meet this limit again.

### Spare places for «Su misura» (online since 25 December 2026)

Five new places, in no route. They are there so that the app can offer them instead of a stop (`scambi.js`). Routes, ids and older texts were not touched.

| Place | Kind | Bed | Without a car |
|---|---|---|---|
| `es-rambla-castro` | walk | Puerto de la Cruz | Yes: bus 363 from Puerto (also 330 and 546), stop San Agustín, 400 m from the San Pedro viewpoint |
| `es-san-juan-rambla` | village | Puerto de la Cruz | Yes: bus 363 from Puerto stops at San Juan de la Rambla. Las Aguas is a walk away: length not read on an official page |
| `es-la-caldera` | nature | Puerto de la Cruz | Partly: buses 345 (from Puerto) and 346 (from La Orotava) stop at Aguamansa, and only some runs go up to La Caldera, a few of them only from March to October |
| `es-montana-amarilla` | volcano | Los Cristianos | Yes: bus 467 from Los Cristianos to Costa del Silencio, then on foot. Distance from the stop not read |
| `es-la-encantadora` | nature | Valle Gran Rey (La Gomera) | Not checked: count it as car only |

**Stops that can be swapped**, with the same rules as `scambi.js`, all tastes, all months:

| Route | Free stops | Before | Now |
|---|---|---|---|
| `es-sole-inverno` | 2 | 0 | 2 |
| `es-tenerife-tre-case` | 4 | 0 | 4 |
| `es-due-isole-piano` | 4 | 0 | 4 |
| `es-sentieri-due-isole` | 1 | 0 | 1 |
| the other six | 0 | 0 | 0 |

In the four routes the button now appears for every answer tried. The six others have no free stop: a `plan_b`, a ride, a booking or the name of the place in the texts keeps each day as it is. So the three bus trips never swap, and a place that only a car reaches is never offered there today. But the format cannot say "not reachable without a car": see the requests to the app chat.

**Judgement calls, to look at again**
- `weather: false` on all five, or the app would never offer them. After a storm or with a fire alert the island closes protected areas (it did in November 2026): the warnings say to look at tenerifeon.es that morning. `es-la-caldera` leaves out July to September for the fire risk.
- `es-rambla-castro` has difficulty 1 because the text proposes only the first part, there and back. The whole trail is 4.36 km one way, 1 h 50, 312 m up in all (tenerifeon.es), so there is no `walk`: the length of the first part is not known. The side paths to the coast were closed for falling rocks on 15 May 2026, and rocks fell on Playa de Castro on 2 August 2026: no later news found.
- The sources do not agree on the age of the fort of San Fernando (16th or 18th century): the texts give no date.
- `es-montana-amarilla`: no official page on closures was found, only no news of any. `es-la-encantadora`: one-way road since March 2026, from the press; not known if it is still so.
- Pages of the municipality of San Juan de la Rambla are closed to our network: safety works on its coast could not be read.

**Photos**: all from Flickr, licence read on the page of each photo: `rambla-castro` and `san-juan-rambla` (Javier Sanchez Portero, 2008), `montana-amarilla` (Jose Mesa, 2007), `la-encantadora` (Guillaume Baviere, 2018) CC BY-SA 2.0, `la-caldera` (Around Tenerife, 2016) CC BY 2.0. `la-encantadora`: the caption says only "leaving Vallehermoso"; the place was recognised by the lake and the curved dam. `san-juan-rambla` shows Las Aguas, and the text says so.

**Second check, 25 December 2026, by the coordinating chat:** the five texts compared again with the pages of tenerifeon.es, webtenerife.co.uk and lagomera.travel: they agree. La Caldera is free and without booking for normal visitors (only groups book). The five photos looked at: right place, clear. The drawing `scogliere` (with puffins) became `falesie` in the Canaries (`es-los-gigantes`) and in New Zealand (4 places, their plates, 6 days).

**Bus to Los Gigantes (`es-bus-cristianos-gigantes`):** the hours of line 473 are in its text. For some hours the ride had no `at`, because the app held the bus like a ferry and refused late landings. Now it has `every_min`, and the `at` is back: see "Rides that come by often" at the top.

**New keys, 25 December 2026.** `car_free` `true` only on `es-rambla-castro` and `es-san-juan-rambla`: bus 363 leaves Puerto de la Cruz every half hour, also on Saturdays, Sundays and holidays (titsa.com). Without the key: `es-montana-amarilla` (bus 467 takes 35 minutes, double the drive, and then there is a walk), `es-la-caldera` (few runs go up there), `es-la-encantadora` (no bus read). `swappable` is on 26 days of the four routes with a car: most are `[]`, because the title or the `plan_b` speaks of the stop ("Il Drago e la lava" is the tree and Garachico). It replaces the table above: the stops that can really change are `es-puerto-de-la-cruz` (`es-sole-inverno`, day 4), `es-los-roques` and `es-vallehermoso` (`es-sentieri-due-isole`, days 5 and 6), `es-vallehermoso` and `es-agulo-abrante` (`es-due-isole-piano`, day 7). `es-montana-amarilla` has no stop to replace today: it waits for a new route.

**Looked at and left out:** Agua García (Tacoronte: a very good one, easy forest path, bus 054 from La Laguna; only a free photo is missing), Chorros de Epina and El Socorro beach (no free photo), Adeje old town (photos only of painted walls), San Marcos beach (pollution, closed), El Bollullo (falling rocks, surf), Camino de las Pencas (closed), Casa del Vino (closed on Mondays).

## Mexico, Yucatán (`messico-yucatan`): online, 30 places and 4 trips

Published on 24 December 2026 by the overview chat, with Daniele's yes. Tests on that version: 22, 116, 99, 18, all passed; the four trips at 390x844 without errors.
Researched on 24 December 2026 on branch `claude/messico-yucatan`. All `researched`, no `tip`. Asked for because no trip fitted "hot, 12 to 14 days", "hot in November or December" and "effort 1".

**What there is**
- 30 ready places with photo in `blocchi.json`, 16 drafts in `bozze.json` that lack **only the photo**. 11 bases with `sleep`, airport CUN (MID and TQO only named), 2 ferries, map (Natural Earth), 14 drawings, book (30 chapters, all checked), 25 quiz questions, 21 facts, 26 missions, 16 bingo squares.
- Four car routes, all from CUN:
  1. `mx-giro-dei-maya`, 14 days, November to March, effort 3: Valladolid, Mérida, Uxmal, Campeche, Calakmul, Bacalar.
  2. `mx-yucatan-piano`, 12 days, November to April, **effort 1**: Valladolid, Izamal, Mérida, Holbox, Isla Mujeres.
  3. `mx-laguna-e-foresta`, 9 days, November to April, effort 2: Tulum, Bacalar.
  4. `mx-valladolid-e-cenote`, 6 days, November to April, effort 2: one base, Valladolid.
- Months: the Farnesina gives cyclones from June to October, the official season ends on 30 November ("Buono a sapersi" says so). Celestún is November to March: in April the app takes the boat out and keeps the walk in Mérida.
- The first and last nights are in Puerto Morelos, about 20 minutes from CUN: flights from Italy land in the afternoon, and `driving.dark` is `never`. Conhuás is the base for Calakmul because from Xpujil the day had 6 hours of driving; `xpujil` is a base that no route uses.

**Checks** (24 December 2026, in a separate copy with the real photos and `main` 62a1421 merged)
- Validator OK, no refusal. `prova-abbina.js` 22 of 22, `prova-voli.js` 88 of 88, `prova-componi.js` 101 of 101. The four trips at 390x844 in three months each (12 cases, every tab and day opened, database answered by a stand-in): no error, nothing wider than the screen. The online map was not tested.

**Photos** (Flickr, CC BY 2.0 or CC BY-SA 2.0)
- The licence was read on the page of each photo with the web reader, never the search pages; images at 1024 px, one at a time; each one looked at.
- Weak ones, better free ones are welcome: `kohunlich` and `becan` are upright, 683 px wide; `coba` is black and white; `merida` is the cathedral at night; `puerto-morelos` shows the coast near the village, not the leaning lighthouse; `holbox` has people walking, seen from behind; `valladolid` is the square of La Candelaria.
- Since 26 December 2026 Las Coloradas and the beach of Celestún are ready, Punta Sur has a photo and waits for its price (Unsplash). Before that: 16 places have no free photo yet, after about 130 Flickr pages: Xkekén and Samulá, Las Coloradas, Gran Cenote, Sian Ka'an, Cenote Azul, Fuerte San Miguel, the cocoa museum, Bacalar fort, the beach of Celestún, the reef of Puerto Morelos, the three islands of Holbox, and five that no route uses (Punta Sur, Kinich Kakmó, Labná, Los Rápidos, Punta Mosquito). The first eleven are already in `waiting` on their day.
- When the three islands of Holbox get a photo, `mx-yucatan-piano` can have back its third night on the island (13 days). Without it that day would be empty.
- Unsplash and Pexels are not open from here. Openverse asked to wait: not tried again.

**Uncertain: check before a trip**
- Entrance fees. In Yucatán state the famous ruins have two tickets, INAH and state. Tulum has no number any more: 265 pesos in the press of August 2026, 210 on the INAH page, plus a protected-area ticket (125 at CONANP, 100 or more in the press). The state fee of the big sites is 461 or 481 pesos depending on the page. Local fees at Calakmul and at the Celestún reserve are not clear.
- Unknown prices (`null`): boats at Río Lagartos, Celestún and Bacalar (per boat, or old), beach of Tulum, Isla Mujeres ferry (300 to 400 pesos depending on the source); among the drafts also the reef, Punta Sur, Bacalar fort, Sian Ka'an, the three islands. Cost per day unknown for the four routes. The Holbox ferry (330 pesos) is from April 2025.
- Some prices of `yucatan.travel` have no date.
- Approximate positions: Conhuás, Homún, Las Coloradas, Kinich Kakmó, Palacio Cantón, the reef, Punta Mosquito, the ferry piers.
- Lengths of visits and times of day are our estimates. Driving times are the map service's plus 20%.
- Weekly closing days (`closed_days`, read again on 24 December 2026): Palacio Cantón and Fuerte San Miguel on Monday, because their official pages list every other day. **Bacalar on Wednesday stays only in the texts** ("possono essere ferme"): of the pages that were opened only Wikivoyage says it, with no detail, and the official tourism page says nothing. `poresto.com` and `cancuntripinsider.com`, which seem to have more, are not reachable from the cloud environment.
- Two time zones: Quintana Roo is one hour ahead of Yucatán and Campeche. The destination has `America/Cancun` (the flights), the seven bases in Yucatán and Campeche have `timezone` `America/Merida`. `leave_before` and `utc_h` are left out on purpose.
- Tren Maya is not used: no official fares found. The buses ADO from the airport to Valladolid and to Chiquilá exist, but no route needs them. No direct bus from the airport to Puerto Morelos was found.

**Second check** (24 December 2026, by a chat that had not written it)
- All 80 source pages opened again, plus about ten more, and compared with the texts in this order: entry and safety, driving, airports, places, ferries, routes, bases, quiz, facts, missions, book. About 450 texts and numbers that people see were read; 53 fields corrected or added, 2 statements and 1 price taken out. Safety, prices, opening times and access were compared one by one; long pages, the quiz and the book were compared by searching the page for the fact, so a small detail of a legend can have escaped. Of the drafts only prices and opening times were read.
- **Time zone is now `America/Cancun`.** The app uses it for the countdown and the calendar alarm of the flight: with `America/Merida` both came one hour late in Cancún. `at` stays local time. Since `main` a27b69c the bases west of Quintana Roo have their own zone, so sunset and weather there are in local time too; the days that cross the line still say it.
- Safety: sea currents and beaches without lifeguards added; crocodiles at Celestún; proof of the Visitax may be asked at departure; in winter it is dark until about 7:30 in Cancún, so for a morning flight the car goes back the evening before.
- Wrong before: "our trips start in December" (they start in November); two tickets at "almost all" big ruins (only in Yucatán state); "Tulum all'apertura" on a day at 10:00; Holbox, named after the sunset, at 10:00 in the morning (now 16:00); parking at Ek Balam counted per person; reserve fee of Holbox counted as free; ordinary taxis on Holbox.
- Routes done on paper with driving x 1.2 and the earliest sunset: moved Balamkú, Calakmul, Chicanná, Kohunlich, Muyil, the Holbox ferry and Tulum, to have a meal and arrive with light. Tightest: route 1 day 11 (back from Calakmul about 16:45, sunset 17:21) and day 13 (Puerto Morelos about 17:30, sunset 18:05): Muyil is the stop to drop. `mx-yucatan-piano` is true effort 1: no climb needed, one cenote with a lift, half days free; day 8 is its long one (about 5 h 20 of driving with the margin).
- Taken out: the width of Cenote Zací and "almost a century" of war with Tikal (no source).
- Still uncertain: whether Structure II at Calakmul can be climbed now (the INAH page does not say; the text says "quando si può salire"); opening time of the gate of the Calakmul reserve; time of the first boat at Bacalar (one source, 2022); price of Tulum and of its beach; whether the Holbox fee is really collected; prices of the boats.
- Names changed as asked by the coordinating chat: "Puerto Morelos, il molo e il faro storto" and "La spiaggia di Tulum". No place moved, so `tempi.json` is the same.
- Checked with `main` a560894 merged, in a copy: validator OK for all ten destinations, `prova-componi.js` 105 of 105, `prova-voli.js` 88 of 88, `prova-abbina.js` 22 of 22, `prova-costi.js` 18 of 18. The app was not opened again at phone size. Prices for the cost per day (new in `main`) are not collected for Mexico.
- Checked again on the branch with `main` a27b69c, the time zones and the closing day: `prova-componi.js` 116 of 116, `prova-voli.js` 99 of 99, `prova-abbina.js` 22 of 22, `prova-costi.js` 18 of 18, `prova-valida.ps1` 375 of 375; the four trips at 390x844 in three months each, no errors. `mx-giro-dei-maya` from 14 January 2027: sunset in Valladolid 17:33 local time, the clock change is said on days 2 and 12, and the museum moves from Monday to Tuesday by itself.

**Sources**: INAH, CONANP, `yucatan.travel`, `caribemexicano.travel`, ADO, viaggiaresicuri.it, gov.uk, the local papers Yucatán Today and Diario de Yucatán, Wikivoyage and Wikipedia for descriptions. Closed for us: `lugares.inah.gob.mx`, `smn.conagua.gob.mx`, `embamex.sre.gob.mx`, `travel.state.gov`, `www.campeche.travel`, `aitulum.mx`, `canada.ca`. Daniele allowed 20 sites on 24 December: do not ask again.

**Requests to the app chat**
- A time zone for each base: done.
- `closed_days` for weekly closing days (asked for Japan too): done.
- `official_domains` in `regole.json`: add `gob.mx` and `caribemexicano.travel`: done on `claude/percorsi-nuovi`.

## Finnish Lapland (`lapponia-finlandese`): online since 25 December 2026

Branch `claude/inverno-nord`, checked again on 24 and 25 December 2026. 8 ready places, 19 drafts, 6 links, 3 routes, all without a car. Months: December to March.

**Why Finnish Lapland and not Tromsø:** official pages open and up to date for winter 2026/2027 (Finavia, VR, Eskelinen, Metsähallitus, Meteorological Institute, Siida, Sámi Parliament), marked and groomed winter trails near towns with a bus, and a new country for the app.

| Route | Days | Months | Effort | Airports |
|---|---|---|---|---|
| `fi-rovaniemi-piano` | 4 | 12, 1, 2, 3 | 1 | RVN |
| `fi-inari-sami` | 5 | 12, 1, 2, 3 | 1 | IVL |
| `fi-grande-nord` | 7 | 12, 1, 2, 3 | 2 | RVN, then IVL |

**Costs, 25 December 2026:** from `strumenti/prezzi.json` (searched by the app account; those pages are closed to the catalogue environment, so nobody read them twice). Rovaniemi beds and the bus Rovaniemi-Saariselkä are weak. December is too low for 20 December to 3 January, and the text of December says so. Inari-Saariselkä is 95 EUR each for two people: one person alone pays 190.

**What the second check changed**
- **Juutua:** the loop crosses the Jäniskoski suspension bridge, closed with barriers since 14 December 2026, maybe until summer 2027 or later. The text now says: one bank, back the same way. It is steep in places and the lamps are far apart, so it is only for the light hours (start 10 to 13). In `fi-grande-nord` it was at 15:30, in the dark: now it is at 10.
- **Inari-Saariselkä:** no ride with a sure time was found at 14:00. The link now names who to call, and both routes say what to do if there is nothing. Weekdays only: Inari 16:00 to Ivalo 16:40 (Ivalo Taxiservice). The Ski Bus from Inari runs on eight Saturdays only, 27 February to 17 April 2027.
- **Saariselkä to Ivalo airport:** the 13:00 of the route did not exist on most days. In December 2026 there is a bus every day at about 11:20 and 16:45, also on 24, 25, 26 and 31 December; the 7:20 does not run on the 25th.
- **Ivalo airport to Inari:** on request, at least 24 hours before. `book_days_before` is not filled: it is the last moment to book, and people would wait for it.
- **Bus 8 to the Arctic Circle:** official timetable 12 August 2026 to 6 June 2027. On Saturday and Sunday it starts at 11:20, last way back 18:05; on weekdays 19:35. 3.60 EUR. The visit moved from 15:00 to 12:00, for the light.
- **Holidays:** Arktikum closed only on 24 December. Siida 24 December 10-14, 25 December 12-17, open on the other holidays if not Sunday. Both are in the texts.
- **Safety:** what to do from -20 down, when someone is too cold, and when someone falls through the ice; flights cancelled below -30 (Farnesina); the nurse of the Ivalo health centre.
- **Free time is said** on each half day. No text promises snow or northern lights.
- Smaller: the Arctic Circle has no exact degrees any more (the real line moves, now about 2 km north of the painted one); the title of the Siida exhibition is the name of a poem; the sun comes back about 8 January in Saariselkä and 10 January in Inari (our calculation).

**Checks, with `main` at `86a9cb7` merged in:** `valida.ps1` all 11 destinations OK; `build.ps1` OK; `prova-componi.js` 153 of 153 (the polar night is solved in the app); `prova-voli.js` 116 of 116; `prova-abbina.js` 27 of 27; `prova-costi.js` 18 of 18; `prova-pagine.js` 31 of 31. The three routes at 390x844, five dates each from December to March, every tab and every day (190 screens): no error, nothing out of the edges. `prova-regole.js` (needs the database emulator) and `prova-valida.ps1` (validator not changed) not run.

**Requests to the app chat**
- `official_domains`: finavia.fi, luontoon.fi, ilmatieteenlaitos.fi, samediggi.fi, siida.fi, visitrovaniemi.fi, laplandnorth.fi, yllas.fi, arktikum.fi, eskelisen.fi, inari.fi: added on 26 December 2026.
- Closing days that hold only in some months (Arktikum: Monday from March) are only in `warning` and `plan_b`.

**A fourth route waits for photos:** `fi-yllas-sette-colline` (5 days, effort 2, January to March, KTT, base Äkäslompolo). It is complete in `percorsi.json` of commit `1ce0036`, but none of its places has a good free photo: `fi-lago-akaslompolo`, `fi-varkaankuru`, `fi-kuertunturi` and `fi-yllas-cima`. Base, airport and bus are already in the files.

**Photos** (8, all from Flickr: 5 CC BY 2.0, 1 CC BY 4.0, 1 CC BY-SA 2.0, 1 Public Domain Mark). Every licence page was read again with the web reader and all match. `lago-inari`: the page says "Public domain", with the Public Domain Mark 1.0 (not CC0), put by the author on their own photo.
- 14 drafts are complete and miss only the photo: kuertunturi (the free ones by kooikkari carry the author's mark), giardino-artico, korundi, ounasvaara, vikakongas, kaunispaa, kiilopaa, savusauna, tankavaara, sajos, renne, varkaankuru, lago-akaslompolo, yllas-cima. The ones for a written route are in `waiting` on their day.
- About 140 Flickr pages opened, no refusal. Almost everybody there keeps all rights: visbeek, photoshopnogo, Captures.ch, Jon Jikkas, Travelling Slonik, Lauri Sten, Kybernautti, Raino Lampinen, Northern Adventures, Jani Ylinampa, saariselka, fotogenik-eu: do not open them again. Ninara, Timo Newton-Syms, Markus Trienke and kooikkari share freely.
- Weak: `aalto` (inside of the library, May), `juutua` (snow and ice, but taken on 9 May). `sajos` has a free photo by Ninara (50154603882), taken in summer: left out because the trip is in winter.

**Uncertain or not known**
- **Scheduled buses between Rovaniemi, Saariselkä and Inari on 24, 25, 26 and 31 December, 1 and 6 January:** times not found. The text says so.
- Eskelinen has not published the January airport timetable yet: it changes every month. Read it again when it is out.
- Daily coaches also pass Inari, but their times are on Matkahuolto, which is closed for us. A search result (not opened, not used) shows 10:43 and 14:28 from Inari.
- Airport Express in Rovaniemi: it exists, times and price not read (airportbus.fi closed for us).
- Prices not found: Rovaniemi airport bus, bus Rovaniemi-Saariselkä, transfer Inari-Saariselkä, transfer Ivalo airport-Inari, bus Kittilä-Äkäslompolo.
- **Cost per day: left out, the app says "da calcolare".** The pages with food and bed prices are closed for us, so there is no `food` with a source. Also, two routes need long transfers whose price is not known: the figure would be too low. A start for beds: Statistics Finland gives 301 EUR as the average hotel room in Rovaniemi in December 2022 (seen in a search result, not opened).
- Opening hours of the Rovaniemi library and of single shops at the Arctic Circle: not found. The texts say to check.
- Our estimates: length of the visits, first and last start of most outdoor places, half an hour for the Rovaniemi airport bus. Positions of vikakongas, ounasvaara, aalto, juutua, yllas-cima, kuertunturi, the lakes and the village of Ivalo are approximate.
- Climate from Wikipedia (Finnish Meteorological Institute, 1991-2020), only Rovaniemi: Inari is colder.
- Siida: only the winter hours were read, so the months of the place are 11 to 4.
- Hours and prices of Korundi, Sajos, Tankavaara and of the visits to reindeer families: to ask.
- April left out: the snow late in the month is not sure.

**Closed for us, not got around:** matkahuolto (liput., reittiopas.), onnibus.com, flixbus.fi, ilmarislantky.com, airportbus.fi, santasexpress.fi, linkkari.fi, santaclausvillage.info, visitinari.fi, saariselka.com, saariselkatourism.com, skisaariselka.com, laplandtripplanner.com, visitfinland.com, rovaniemi.fi, suomi.fi, 112.fi, korundi.fi, metsa.fi, classic.nationalparks.fi, project-osrm.org, openstreetmap.org, uarctic.org, and the travel sites with prices (meganstarr.com, ontheluce.com, machupicchu.org, levi.fi, bigworldsmallpockets.com, bridgesandballoons.com, thetraveler.org, tourlane.de). open-meteo answered 429.

Sledges with dogs are in no route; the visit to a reindeer family is a draft, optional, with the guidance of the Sámi Parliament.

## Kraków and the Tatra mountains (`tatra-cracovia`): second check done, id in `indice.json` on its branch, not published

Branch `claude/tatra-cracovia`, 25 December 2026. 26 ready places with photo, 13 drafts, 7 links, 4 routes, 20 quiz questions, 22 facts, 21 missions, 26 book chapters, 12 drawings of its own. Everything is `researched`. No car, airport KRK, bases Kraków and Zakopane.

| Route | Days | Months | Effort | Cost per day (1, 2, 4 people) |
|---|---|---|---|---|
| `pl-cracovia-a-piedi`, Kraków and the salt mine | 4 | all | 1 | 90, 60, 60 |
| `pl-cracovia-zakopane-inverno`, Kraków and Zakopane | 6 | December to March | 2 | 90, 60, 60 |
| `pl-cracovia-zakopane-calma`, Kraków, the mine and Zakopane | 7 | April to November | 2 | 100, 70, 70 |
| `pl-cracovia-valli-tatra`, Kraków and three valleys of the Tatra | 8 | June to October | 3 | 90, 60, 60 |

Answers with no trip, today and once it is offered: cold and low budget 27% to 17%, cold in April 28% to 16%, cold in October 20% to 17%, all together 6.5% to 4.9%.

**Second check, 25 December 2026, by another chat with fresh eyes.** The id was added to `indice.json` on the branch: every open line below is said plainly in the texts, with what to do instead. Publishing is the choice of the coordinating chat.

Corrected, the most serious first:
1. **Way back from the two long valleys.** It was one line inside a warning. Now the taxi there and the taxi back are two rides in the programme, to be booked, price to check, in the list "Che cosa prenotare". No sure way back = no walk.
2. **Storms.** The park says June and July, around midday; we said "in the afternoon" and started at 9:00. Now 8:00 (Strążyska 9:00), and turn back when the sky darkens.
3. **Kraków gorge.** After the ladder the trail is one-way and goes through a dark cave: the text says to stop before the ladder.
4. **Avalanches.** "The park does not close trails" was too absolute: three high stretches are closed from 1 December to 15 May, and an open trail is not a safe one.
5. **October.** Snow and ice can be there on low trails too: a line, small crampons in the suitcase, and "stay in town" without them.
6. **Honest length.** The two long days are called whole days. Effort stays 3 (easy ground, like `es-paisaje-lunar`). Strążyska: the 4 km of road from the centre, and back, are now said.
7. **Plan for a bad day:** the park's own centre in Zakopane (ul. Chałubińskiego 42a, Monday to Saturday, free exhibition booked online) instead of Villa Koliba. Bears and stream water: one line, from the park.
8. **St Mary's:** 10 zloty (it was "not found"); the altar opens at 11:50 Monday to Saturday only, on Sundays it is open all day.
9. **Kazimierz:** the Jews of Kraków were forced to move there after the fire of 1494; "side by side for centuries" was too kind. Old Synagogue: "one of the oldest", a museum since the end of the fifties.
10. Frost, fog and Christmas no longer appear in summer trips. Slovakia is on the map: it had the colour of the sea.

**Still open. The app says all of them:**

| Still open | Why, and what the text says |
|---|---|
| Hours of the SKA1 train | **Read on 25 December 2026** (PDF of Koleje Małopolskie, valid 13 December 2026 to 13 March 2027): every half hour from 6:17 to 22:17 from the airport, first 4:17, last 23:17 and 0:57; to the airport first 3:06 and 4:36, last 23:36; about half of the trains on 24 and 25 December. Airport to the centre 17 minutes, centre to the mine 23. `runs` and `runs_back` are written (25 December, decision of the overview chat): the hours hold on every day of that timetable, also 24 and 25 December. **To read again on 13 March 2027**, and the Szwagropol bus to Zakopane (`pl-bus-zakopane`) on 10 January 2027: their timetables end there |
| Price and hours of the Wieliczka mine | They depend on the day. **Price read on 25 December 2026** on the mine's own page: 159 zloty in February 2027, counted since 26 December. The prices from March 2027 are not shown yet |
| Buses to the valleys | The taxis have a price since 26 December 2026 (price lists of three companies). The park names the stops (`/cep-koscieliska`, `/turystyka-piesza`, trail page of the Chochołowska). No timetable read |
| Is Villa Koliba closed for works? | **No, it is open** (muzeumtatrzanskie.pl, 25 December 2026): closed on Tuesdays, 24 to 26 December, 1 and 6 January; 28 zloty. The texts say it now. The stop stays from the street, so there is no closing key |
| Szwagropol after 10 January 2027 | The two buses we use run every day on the timetable read, which ends there. The text says it |
| Castle on 26 December, 1 and 6 January | Not on the pages that opened today: "to be checked". 24 and 25 December closed: read |
| Tower of St Mary's, hours of huts, tea house, wooden church, stalls, price of the cemetery | Not read, or two sources disagree (tower: May or June) |
| Fare to the mine | The price goes by kilometres: 7.50 zloty up to 15 km, 9.50 up to 20 (tariff from 13 December 2026). The kilometres were not read: we count 9.50 |

**Corrected on 25 December 2026 with the sites that had just opened:** Old Synagogue and Barbican cost 22 zloty on the museum's own page (we had 18, from the city page); the synagogue is closed also on 6 January and Easter Sunday; Barbican, walls and town hall tower are closed now. The numbers of the embassy and of the honorary consulate are the same as on ambvarsavia.esteri.it. `www.zakopane.pl` is still closed to our network (without www it sends there).

**New keys:** `closed_dates` 25 December on the mine; `before` on Easter (shops and Szwagropol buses). No key on the Old Synagogue: it is worth the stop from outside, so 31 December, 1 January and the second Thursday of the month stay in its warning. No `before` on Christmas: no page read says when shops close on the 24th.

**Request to the app chat (small):** a link with `both_ways` and `book_ahead`, used there and back **on the same day**, gives two rows with the same id in the list of things to book (`p-<day>-<link>`, `componi.js`). `prova-componi` finds it ("todo doppi"). Here we got round it with two links, `pl-taxi-…` and `pl-taxi-…-ritorno`.

**Read on official pages, 25 December 2026, and corrected** (addresses in `sources`):
- Park, tpn.gov.pl: ticket 11 zloty; night ban (dusk to dawn March to November, 22:00 to 5:00 December to February); dogs; trails are as a rule not closed for avalanches; length, time and altitude of the trails. Rescue 985 and +48 601 100 300, topr.pl; bulletin lawiny.topr.pl. All now in "good to know", in the emergency numbers and in the places.
- Bus, szwagropol.pl: 10:50 to Zakopane and 11:25 back, both on the timetable of December 2026; 37 zloty; no buses on 25 December and Easter Sunday; fewer on the other holidays. The routes now use these two departures. The timetable will change: the text says so.
- Airport train: 20 zloty; buses 209 and 300, night 902 (a guide said 208). City ticket 20 zloty for 24 hours, zone I.
- Mine: 3.5 km (not 2), about 800 steps, bag 20 x 20 x 35 cm, Italian tours only bought before, closed on 25 December.
- Wawel: hill from 6:00 to dusk; exhibitions closed 24 and 25 December. "Closed on 11 November" was not found on any page: taken out.
- krakow.travel: hours and prices of the cathedral (church free), St Mary's hours, Collegium Maius courtyard, Barbican and walls, dragon's cave, Old Synagogue, Remuh, Tempel, Schindler's factory, St Adalbert. Towers of 81 and 69 metres; "eight gates" taken out; the bell is "more than ten tons" (11 on this site, 13 in the guides).

**The route with the valleys.** Strążyska (on foot from the town), Kościeliska (14 km, 5 hours) and Chochołowska (15 km, 4 and a half hours): lengths, times and altitudes are of the park. For Strążyska the park gives the time only for the long loop: the two and a half hours are ours, and the text says so. The climbs of 160, 300 and 240 metres are our subtraction of its altitudes. Every valley day has an alternative in the town, and the two long days have `over_limit`. June to October: the park keeps the high connecting trails closed until 15 May, and October can already have snow. No mountain trail in the winter route.

**Left out:**
- Slovak side: hzs.sk is refused. The notice of the Polish park says that the Slovak trails above the huts are closed from 1 November to 31 May (the task said 15 June): to be read on a Slovak page first.
- Morskie Oko (draft): 11.6 km on asphalt. The electric buses of the park have been suspended since 14 November 2026. Since 1 December the park no longer runs the horse carts; the county restarted them on 5 December. We do not offer them. No bus from Zakopane with a timetable that we could read.
- Auschwitz-Birkenau: the official visiting rules could not be read. In Kazimierz there is no quiz, mission or joke about the Shoah.
- Hours and prices of the drafts `castello-saline`, `villa-oksza`, `museo-tatra`: taken out, they were only in Wikivoyage. Kasprowy: no hours or price of the cable car.

**Closed to this network, not got around:** hzs.sk, tanap.sk, majerbus.pl, gov.pl, Koleje Małopolskie, portalpasazera.pl, rozklad-pkp.pl, muzeumtatrzanskie.pl, zakopane.pl, pkl.pl, kopalnia.pl, muzeumkrakowa.pl, mnk.pl, mpk.krakow.pl, auschwitz.org, ambvarsavia.esteri.it. Wikipedia answered 429: stopped.

**Not solved by the second check:**
1. The open lines of the table above.
2. Polish winter school holidays: web searches agree on 18 January to 28 February 2027 (Małopolska 15 to 28 February), but no page could be opened, so no dates; the text says to ask the hotel. Corpus Christi is in `good_to_know` without a date. Holidays are from Rough Guides, Routard and gov.uk.
3. Climate of Kraków: from Wikivoyage, years not given. In April the average maximum is 15.8, just under the limit of 16 for "cold": a newer table could change the answer. The three routes that sleep in Zakopane have their own `climate` (1991-2020, table on Wikipedia).
4. History and descriptions still rest on guides and Wikipedia. Position of the wooden church, the cemetery and the market in Zakopane, of the theatre, St Adalbert, Plac Nowy and via Floriańska: placed by us on the right street with OSRM. The starts of the three valleys come from the GPS tracks of the park.

**Cost per day:** beds and food are weak: see `COSTI.md`. The mine and the taxis are counted since 26 December 2026.

**Safety:** one sober line on the shooting of November 2026 in Kraków, from gov.uk.

**Photos:** licence read on each Flickr page.
- José Antonio Cardoso Lagares (`sky_hlv`), CC BY 2.0: 18 photos, June and July 2018. His photos have a thin grey frame: 12 pixels were cut on each side (more in `plac-nowy`).
- Jorge Láscar (`jlascar`), Andrew Milligan sumo, Agnieszka Baranowska (`25777650@N08`), CC BY 2.0. Małopolski Instytut Kultury (`mik_krakow`), CC BY-SA 2.0; it has 113 photos of Zakopane.
- Valleys: Krok Za Horyzont Blog (`krokzahoryzontblog`), CC0, many good photos of the Chochołowska valley of October 2021; `faxepl` and Lukas Plewnia (`lplewnia`), CC BY-SA 2.0. The cover of the valley route is of October: in June the grass is greener.
- Do not share: sinava, kalakeli, yvonneoelsner, alessandrorossini, kh-67, anselmoportes, lopamudrabarman, dayseraph, peterolthof, adamnowak, polandmfa, ntrinkhaus, bazylek, mikebertino90, photoshopnogo.
- Winter photos: only Villa Koliba (January 2009), the cover of the winter route. The text of the route now says that the villa may be partly covered. Looked for another one on 25 December 2026: 28 small pictures of free Flickr photos of Zakopane in winter (searches "zakopane winter" and "zakopane zima"), the search for Kraków in snow gave only two results, not proven to be winter. Good ones exist (`25777650@N08`: 3202036764, the Tatra from above; 3201190575, a street with a horse cart), but none shows a stop of the route, and the cover must be one. Not looked at: about 80 more of the first search.

**Tests of the second check, 25 December 2026, `main` 55dfbf7 merged, id in `indice.json`:** `build.ps1` with nothing refused; `prova-componi.js` alone 176 of 176; `prova-abbina.js` 32 of 32; `prova-voli.js` 138 of 138; `prova-costi.js` 18 of 18; `prova-pagine.js` 57 of 57; `prova-google.js` 34 of 34; `prova-trasloco.js` 27 of 27; `prova-vecchi.js` 4 of 4; `prova-scambi.js` 16 of 16. The four routes at 390x844 in each of their months (29 trips, five pages each): no error, nothing wider than the screen. Looked at: the first screen of all 29; the PDF of the valley route in October, all ten pages (the one of the winter route was made, not read); the programme of both in dark mode; the book up to chapter IV, light and dark; the map. All 26 photos looked at, ten Flickr licences read again. Not looked at: a real phone, the live interactive map.

## Thailand without a car (`thailandia`): online since 25 December 2026

25 December 2026. **30 ready places with photo, 12 drafts, 17 rides, 5 routes, all by train, bus, van and boat, from and to Bangkok (BKK).** Made for the searches with a low budget and warm weather from November to March. No elephants, no animal shows, no captive tigers, no domestic flights.

Euros per person per day, without the flight, before the rounding of the app. "Busy" = December, January, February.

| Route | Days | Effort | Months | Alone | 2 or 4 people | The app shows for two |
|---|---|---|---|---|---|---|
| `th-templi-e-mare-piano`: Bangkok, Hua Hin, Ayutthaya | 8 | 1 | 12, 1, 2, 3 | 68.8 | 48.7 | 50 |
| `th-fiume-kwai-piano`: Bangkok, Kanchanaburi, Ayutthaya | 9 | 1 | 11, 12, 1, 2, 3 | 63.2 | 45.0 | 40 |
| `th-capitali-del-siam`: Bangkok, Ayutthaya, Sukhothai, Chiang Mai, night train back | 12 | 2 | 11, 12, 1 | 63.4 | 46.7 | 50 |
| `th-andamane-in-treno`: Bangkok, night train, Ao Nang, Ko Lanta, night train back | 12 | 2 | 12, 1, 2, 3 | 87.8 busy, 75.3 March | 60.5 busy, 54.3 March | 60 busy, 50 March |
| `th-grande-nord`: as above, plus Chiang Rai | 13 | 2 | 11, 12, 1 | 64.2 | 47.5 | 50 |

Not in the total: taxis and tuk-tuks agreed on the spot, the metro or taxi to the stations, the entry fee of 450 baht (approved, not in force), insurance. The busy price of the beds is an estimate; at New Year on the sea it can be more.

**Months.** The north only from November to January: from mid-February to mid-April there is smoke from the fires. Sea and Hua Hin from December to March: November still has rain there. April and May are too hot, from June to October it rains. Ko Lanta is reached by van with the car ferry, not by the boats that sail only in some months. Train times: seat61.com, both timetables, until 14 March 2027 and from **15 March 2027** (see the second check).

**Answers that find no trip**, before (main 4a1847e) and after:
- all 29,700 of `prova-abbina.js`: 961 to 784;
- low budget and warm, all answers of effort, wild and 4 to 14 days: January 77 to 41, December 77 to 41, February 70 to 46, November 46 to 33, March 45 to 24;
- the same with 7, 8, 10, 12 and 14 days only: 141 to 39 of 625.
- This is not the count of the lead chat (6% of 4,860), which was made in another way.

**Official, or very exact**
- Grand Palace 500 baht and Wat Pho 300 (their own sites). Documents, visa, TDAC card, health, safety: viaggiaresicuri.it, updated on 22 and 23 September 2026, and gov.uk. **30 days without a visa since 15 September 2026.** Climate: Thai and Japanese weather offices. Greenbus: length and terminals from its own page.
- Train times and fares: seat61.com, not the railway: `www.railway.co.th` did not open.
- Newspapers: Wat Suthat 20 baht, White Temple 200 from 1 January 2026, the entry fee of 450 baht approved in December 2026, not in force yet (it starts 180 days after the law is published).

**Only from guides, and the texts say it**
- Temples of Ayutthaya 80 baht each, Sukhothai 100 a zone, Wat Arun 200, Chedi Luang 50, Doi Suthep 50 and the songthaew 60.
- Greenbus 250 (an old price), Sukhothai to Chiang Mai counted 350 (read: 195 to 350), Krabi to Lanta counted 600 (380 to 800), Railay boat 100 (2024), van to Ao Nang 60 (not confirmed).
- Beds and food: averages of one guide (Routard). They are more than half of the total: **the weakest point of the costs.**

**Not read**
- Phra Singh: the price of the main hall (`null`, a few baht). Train Ayutthaya to Phitsanulok: counted 558, the fare of the whole line, so the real one is lower. Times of the bus Sukhothai to Chiang Mai: the text says to ask at the station. Page of the Thai foreign ministry on visas: it sends to a blocked host.
- Positions: see the second check. `before_min` and beds near the airport: not known.
- Four photos are narrow (673 to 683 pixels): Grand Palace, Phra Ram, Nam Tok railway, Wat Sa Si. No free photo of the beach of Hua Hin was found: the place shows the royal pavilion of the station.

**Drafts:** Jim Thompson house (its site was not reachable: `jimthompsonhouse.org`) and Si Satchanalai (bus not read) have a photo and are complete for the validator, but stay drafts on purpose. A photo is missing for Don Rak cemetery, railway centre, Erawan, Chaiwatthanaram, Yai Chai Mongkhon, Bang Pa-In, museum of Sukhothai, Black House, Khao Takiab, park of Ko Lanta.

**Closed or refused, do not try again:** Wikimedia, Wikivoyage and Openverse (429), tourismthailand.org (403) and tatnews.org, dnp.go.th (block page), metro.bemplc.co.th (its robots.txt says no).

**Night trains: the first real ones in the catalogue. Requests to the app chat**
1. `strumenti/prova-pagine.js`, line 213, reads "notte in viaggio" as a town called "viaggio", so **one test is red**. The app itself is right. With `.filter(n => n && n !== 'viaggio')` in place of `.filter(Boolean)` it is green (tried on a copy).
2. `voli.js` counts the hours of an `overnight` ride as hours of the day. A night train on day 2 or on the day before the last makes every flight hour "non funziona: la giornata diventa troppo lunga". The routes here avoid those days. Proposal: `corsa += x.l.overnight ? 0 : x.l.hours`.
3. `voli.js`, near line 616: the new title of a changed day calls `nome(d.base)`, and stops with an error when `base` is `null`. It was seen with an earlier form of `th-andamane-in-treno`, not with the routes of today. Proposal: keep `prima.title` when there is no `base`. **Both proposals tried together on a copy, with the first form of that route (night train on day 2, commit 06a1488):** from 48 to 252 flight times of 252, and no stop.
4. The filter of `prova-voli.js` takes any letters: `'^th'` works already. `th` has to be added to the parts that are run before publishing.

**Tests, 25 December 2026:** the build refuses nothing. `prova-componi` 222, `prova-voli` in three parts 187 + 198 + 182 (every landing and take-off hour works on the five routes), `prova-abbina` 34, `prova-costi` 18, `prova-google` 34, `prova-trasloco` 28 (it stalled once, then passed alone), `prova-vecchi` 4, `prova-scambi` 27, `prova-valida.ps1` 564: all passed. **`prova-pagine` 72 passed, 1 not: request 1.** `prova-regole` not run. The five routes at 390x844, each in its first and last month, every section: no page errors, nothing wider than the screen. The live map was not seen.

**Second check with fresh eyes, 25 December 2026.** The sources were opened again, not the notes.

*Corrected*
- **Trains.** seat61 now also gives the timetable from 15 March 2027. Two things would have stopped people: the 12:16 train from Ayutthaya to Phitsanulok **no longer exists** after that date, and **Thonburi station closes**, so the trains for Kanchanaburi start from Bang Sue. Rides now give both timetables, and the routes use the earlier hour. (Since 26 December 2026 the routes have both hours: see the last section.) To Sukhothai people take train 7 in the morning (8:23, then 7:56). In `th-grande-nord` Si Sanphet moved to the afternoon of day 3, and day 4 is only the journey.
- **Stations of Bangkok.** From Hua Lamphong to the new station it takes about 50 minutes, not half an hour. Thonburi is 9 minutes on foot from the metro.
- **When tickets open:** six months before for the night trains, 30 days for Hua Hin and Phitsanulok (`book_opens_days`).
- **Van to Ko Lanta.** The text said that people stay in the van on the ferry. Wrong: they get out, buy a ticket of 23 baht and walk on. To the night train in Surat Thani: van from Krabi at 12:00 or 13:30, not 15:00.
- **Safety added:** drownings in the Andaman sea from sudden currents (all its beaches), deep water at Phra Ae, medicines with a prescription in their box and declared, permit for Xanax and Valium, yellow fever paper after a stop of more than 12 hours in a country at risk, no souvenir stamps in the passport, monkeys that steal food.
- **Texts:** sentences that sounded like a memory, a promise or an invention were taken out. Chapter `ao-nang` rewritten from its source, now `checked` true.

*Beds against a second source.* Hotel prices looked up by hand for one pair of nights in January 2027 said that some beds were too cheap, so the higher part of the ranges of Routard was taken: Chiang Mai old city 34 to 40, Ao Nang and Ko Lanta 48 (busy 68) to 60 (busy 85). Hua Hin went down to 48 all year. The others did not change. The figures of the booking sites are not written here and are not a source: see "Sites that cannot be used" in COSTI.md. Next: hotels' own price lists.

Food 17 a day: the dish prices of a second guide (50 to 300 baht) agree. The costs of the five routes were added up apart from the app, for 1, 2 and 4 people: the totals for two are the same.

*Confirmed:* passport, 30 days without visa, TDAC, advised-against areas, emergency numbers, smoke and rain by month; Airport Rail Link; White Temple bus, Doi Suthep songthaew, Railay boat; hours of Grand Palace, Wat Pho, Wat Arun and Wat Suthat; Makha Bucha and New Year; 80 baht at Si Sanphet also in a newspaper of December 2026. All 32 photos opened: right place, clear enough.

*Positions* compared with Wikivoyage: temples of Bangkok, Ayutthaya, Sukhothai, Chiang Mai and Chiang Rai and the bridge within about 130 m; beaches and villages within about 500 m, which are points in an area. Nothing moved. Hua Hin: that guide gives two points about 240 m apart, ours is in between. **Not checked on a second source:** Tiger Cave temple, river of Krabi, Surat Thani station, Nam Tok.

*Still uncertain*
- Trains Bangkok to Ayutthaya after 14 March 2027: new times not read, and the text says so.
- Prices of Wat Arun, Sukhothai, Chedi Luang, Doi Suthep and Greenbus only from guides; bus from Sukhothai to Chiang Mai without times; fare Ayutthaya to Phitsanulok counted too high on purpose; taxi to the Tiger Cave not known.
- The entry fee of 450 baht: approved, not in force, not counted, and the text says so.

*A slip of ours.* Flickr's robots.txt closes the site to generic programs. In this check one command read it and still opened the 32 photo pages. Not to be done again. Authors and licences on those pages were the same as in `foto.json`.

**Tests of the second check:** the build refuses nothing. `prova-abbina` 34, `prova-componi` 222, `prova-costi` 18, `prova-google` 34, `prova-scambi` 27, `prova-vecchi` 4, `prova-trasloco` 28, `prova-voli` on the five routes in four parts 163 + 162 + 162 + 162, `prova-valida.ps1` in four parts 225 + 224 + 224 + 224: all passed. `prova-pagine` 72 and 1 not: request 1 above. The five routes at 390x844 in two months each, every section and every day opened: no page errors, nothing wider than the screen. Not seen: the live map, a real phone.

**Next:** 1. the line of the test above (app chat); 2. the times Bangkok to Ayutthaya after 14 March 2027; 3. the entry fee of 450 baht.

## Next

0. **Daniele's ok, 24 December 2026:** the new places of Iceland and Japan can be published by the coordinating chat without asking again, when the photos are in and **all** the tests pass. Places without a good photo stay out. Tell Daniele what changed.
1. Japan: online. Still open: the stork park (photo), a sharp photo of the Kumano walk, times of the Kumano buses.
2. Iceland: photos for the other 33 drafts, then the last days. Daniele allowed the public address of the app as contact for Wikimedia, nothing else about them.
3. The app chat has its requests below.
4. From the numbers, decide the size of the daily work, then schedule it. Weekly: one finished destination and a check of old data. Alternate continents.
5. Canary Islands: online since 24 December 2026. Look at the Teide rules again at the start of April 2027 and before each summer.

## Gaps

- Entry rules (`entry`) of `albania-sud`, `croazia` and `islanda` were checked on 2026-12-23. Check them again before a trip.
- The 11 places in Croatia and 18 in Iceland marked `visited` are confirmed by Daniele (23 December 2026): do not ask again. None has a `tip` yet: only Daniele can write them.
- Croatia for effort 2 (asked by the app chat): the 8 km visit to Plitvice stays difficulty 3, but it is now `optional`, with the park's official programme B (4 km, 3 to 4 hours) as `alternative`. Daniele decided this on 23 December 2026. Plitvice therefore shows "Facoltativa" to everyone, and its ticket is not in the total of the entrance fees.
- Cost per day is missing for the Croatia and Iceland routes: the official sources give only national averages, not the cost of these routes.
- Book chapters: 68 of 70 are checked against a source. Two legends are still `checked: false`: the dragon (`albania-sud`, `syri`) and the pasha's chicken (`croazia`, `zagreb`). Many sites tell them, but no page was read directly.

## Booking links and flight prices: what was found (24 December 2026)

Read on official pages with an honest program name, unless it says otherwise.

- **Booking.com through Travelpayouts** ([programme page](https://www.travelpayouts.com/en/offers/bookingcom-affiliate-program)): free to join, applications answered within three business days, made for content websites with links to Booking.com. 5% written in one place, "a maximum of 4%" in the conditions. The cookie lasts one session. Not allowed: iframes, pop-ups, browser extensions, a web address similar to "Booking", links in social media without their approval.
- **Booking.com's own API** (`developers.booking.com/demand`): for "Managed Affiliate Partners". Not for us now.
- **Flight prices, Aviasales Data API, same account.** Only from a web search of their help pages, which refuse programs (403): prices come from what other people searched in the last 2 to 7 days, not live; it needs a token, so it cannot be called from the static app, a small server must hold it. The live search asks for 50,000 visitors a month: not for us now.
- Not read: the terms of `www.booking.com` and `partnerships.booking.com` (a check against robots, not got around).

**Plan.** One free Travelpayouts account, opened by Daniele in their own name, covers both. Under each night, a normal link "Cerca su Booking.com" with `search`, dates and people, opened by a tap, with a line that says that Daniele may earn a commission. The link stays off until there is a partner number. The number is public by nature; the API token is secret and never goes in the repository. Daniele wanted to ask a lawyer before earning commissions: that is still theirs to close.

## Requests to the app chat

Keys and rules: `FORMATO.md` (keys marked **F**, "Variant", "Flights"). Reasons and examples: `PROPOSTA-VOLI-E-NOTTI.md`, sections 3 to 7. Missing and `null` both mean "not known": take the careful choice and say so.

1. After the trip is chosen, ask for landing and take-off (airport, date, local time). It can be skipped, and then the trip stays as today. "Quando parti?" becomes the **arrival** date; with `leave_before` say how many dates earlier people leave Italy.
2. Do the calculations of "Flights" on the phone, with the numbers of `flights` in `regole.json`, and a test file on all routes and all hours, like `prova-componi.js`. Say everything that moved, went out or changed bed. Never drop a day with `keep`; show its reason.
3. `open`: two times are the first and last **start** of the visit, already without the length of the visit. `"light"` needs the sunset from position and date. No `open` = the stop cannot move.
4. `before_min` of the airport comes first; where it is `null` (ZAG, RAK, SJO, CHC, ZQN) use `before_min` or `before_border_min` of `flights`. `dark` unknown counts as `avoid`.
5. For Morocco use `utc_h`, not the clock of the phone.
6. Show `variants` as "Altro aeroporto?", with what is lost and gained. The airport that is not named stays the one of the route. `replace` can change the number of days, and `months` can be fewer.
7. **When a variant is chosen, do not show the `text` of the route: show the `text` of the variant.** The route names the old direction ("Da Stavanger ad Ålesund, senza mai tornare indietro", "si riparte da Queenstown, così non si torna mai indietro"). The same in the PDF, in shared texts and wherever the text of the route is repeated.
8. Save typed flights and the variant `id` in the trip. New optional fields need new database rules. No flight number, no booking code.
9. Under each night: `area`, `why`, `avoid`, `parking`, `only`, "book well ahead" in the months of `busy`, and a search link with `search`, dates and people. `busy` unknown does not mean that there is always room: do not write that. No `sleep` = say so, and still give the link. No commission code: Daniele asks a lawyer first.
10. A night near the airport can use the `sleep` of the airport, which is not a base. AES and RAK have none: use the nearest base.
11. Read the booking site's own rules on search links, and try every `search` on a real phone. **Tried from the catalogue chat on 24 December 2026:** the terms page of `www.booking.com` answers with a "not a robot" check, so it was not read and no `search` was tried: this was not got around. Only its `robots.txt` opened; for general robots it does not name the search results page, but that is not a permission to link. A person must read the terms in a normal browser before the links go online.
12. Things to book: car days and hotel nights follow the adapted trip.
13. When a flight does not fit, do not drop the main visit of a day only because a small stop of the same day still fits: with `is-sugandisey` (30 minutes) on `is-selvaggia` 2, a late landing loses `is-latrabjarg` instead of offering one more night. When this is done, `is-sugandisey` at 08:00 can go in. **Done on 24 December 2026.**

Five smaller requests are in the section about New Zealand.

**From the check of the prices, 26 December 2026:**

1. Show the figure as "da circa X" when something expensive has no price. The app already says next to the figure what is left out (25 December, "an honest price at first sight"), so this is only about the wording of the figure itself: decide if it is still needed. After this work the things without a price are small ones.
2. The day figure times the days did not give the total (60 x 8 = 480, the app said 510). **Already done** by the app chat on 25 December 2026: the total is the rounded figure times the days.

## Turkish coast (`turchia-licia`): 25 places, two routes, book and games, ONLINE since 25 December 2026

Branch `claude/determined-goodall-7k46eo`. **The owner said yes on 25 December 2026, last with "Publish Turkish coast".** Now routes, their airports and their number of days do not change: see `retired` in FORMATO.md.

**Second check, 25 December 2026, branch `claude/turchia-controllo`: the corrections below are ONLINE since the same day. The rest was read the same day by the overview chat, which alone edits this folder now: 38 pages of lycian-way.com, fethiyetours.com, kekovaboattour.com and kasturlari.com. Every time, price and last bus that these pages give is the same as ours.** Added: `runs` on the tram from the airport of Antalya (6:31 to 0:05, hours of March 2026), the night bus 600G for who lands later, and what to do for the airport of Dalaman, whose timetable changes every day. `board` on ten rides, positions from lycian-way.com: the one that matters is Kaş, where the bus for Fethiye leaves from the upper station, 3.5 km from the centre. Missing, because the pages read give no position: the bus station of Antalya, the stops of Cirali, of the bridge in Kinik and of the airport bus in Fethiye. The first texts said less than the ministry does, and a mission asked people to drink from a fountain.

*Corrected*
- Entry, from the page and the PDF sheet of the ministry (updated 9 December 2026): past attacks and caution in cities, tourist and seaside places; no crowds near military, police and worship places; which areas are advised against (not this coast); earthquakes, fires, stray dogs and rabies, infections; one free passport page, stamps, renewed identity card. Also the Greek island stamp, documents always carried, no photos of military zones, the emergency number of the consulate, paragliding.
- Paspatur: a mission and the book told people to drink at the fountain. The ministry says the water is not drinkable.
- Olympos: the gate belongs to a small temple; the year of the end of the pirates is out, because two ministry pages give two different years.
- Airport of Antalya: international flights use terminal 2, the tram leaves from terminal 1, with a free shuttle.
- First evening: the last minibus from the junction to Cirali is at 17:40. By our calculation, who lands after 13:00 may miss it. The app still offers the 16:15 and 20:15 bus: the text and plan B now say it. `runs` is not written there: the minibus hours are only those of November.
- The weak price of the bed in Cirali is now said to the traveller, in "Buono a sapersi".
- `before` on the feast, on 1 May and on 29 October. The feast (16 May 2027) has its second, independent page: the Italian embassy in Ankara.

*Checked and right:* the ticket prices of the ten ministry sites, their winter hours (Olympos, Phaselis, Patara, Myra, St Nicholas), the exchange rate, the 25 photos against their place, 22 Flickr licences and authors, the book chapters that rest on ministry pages. Cost for two on the 8 day trip of 12 May: about 70 euros a day each. No source gives a whole closed day, so no `closed_dates`.

*Not checked again:* the Yanartas ticket; the hours until 1 May 2027 on the province page; the beds; the 3 Unsplash licences; the book chapters that rest on those sites.

*Tests after the corrections, on a copy with the main of 25 December 2026 (700e93f):* `build.ps1` refuses nothing; `prova-abbina` 32, `prova-componi` 191, `prova-costi` 18, `prova-google` 34, `prova-pagine` 59, `prova-scambi` 27, `prova-trasloco` 27 (alone: with all the others at the same time it ran out of its 15 seconds), `prova-vecchi` 4, `prova-voli` 160, all green. `prova-regole` not run.

*Weak for the traveller*
- 12 May 2027, 8 day trip: day 5 has Xanthos at 10:00 on 16 May, the first morning of the feast, when sites usually open only after midday. The app says it at the top of the programme, but does not move the visit.
- No page says where to buy the ticket for Cirali-Kas. No price of a taxi to Dalaman was found.
- Leads from web searches, pages not opened: Kaputas 60 lira a person in 2026 (`cost_eur` stays empty); from May to October the Cirali minibus may run every hour from 8:40 to 19:40.

**Why:** a warm place with a low budget in May and June, where 20% of the searches find no trip. The app calculates **about 70 euros a day each for two people**, by bus and in simple pensions.

**Ready:** 25 places with photo, 3 drafts, 16 rides, map, driving times, 12 drawings, climate, beds, prices, holidays, suitcase, phrases, story book (25 chapters), games (32 questions, 27 facts, 31 missions, bingo). **The validator refuses nothing.**

| Route | Days | Months | Nights |
|---|---|---|---|
| `tr-costa-licia` (the main one), with the variant `dalaman` for the flight home | 8 | May, June, September, October | Cirali 2, Kas 2, Fethiye 2, Antalya 1 |
| `tr-cirali-e-antalya` | 5 | the same | Cirali 2, Antalya 2 |
| Coast and stretches of the Lycian Way, **waits for a photo of `tr-cammino-kabak`** | 12 | May, October | Antalya 1, Cirali 3, Kas 3, Fethiye 3, Antalya 1 |

- **Changed from the plan:** the 5 day route starts in Cirali and ends in Antalya. The other way round, a late landing lost the bus to Phaselis and an early flight home left Cirali at night. Its effort is 2, not 1: Olympos, Yanartas and Phaselis are effort 2.
- July and August are out: too hot, rooms 40 to 60% dearer. No hire car (`public`).

**Tests, 25 December 2026, before publishing, with main ee2c556 inside:** `prova-abbina`, `prova-componi`, `prova-costi`, `prova-voli` (all destinations, in four parts), `prova-pagine`, `prova-google`, `prova-trasloco`, `prova-vecchi`, `prova-scambi`: all green. Both trips looked at in 390 x 844. `prova-regole` needs the database emulator: not run. **Second check of the facts, the same day:** times and fares of the 16 rides and the ticket prices compared again with their pages: all the same. The overview chat had announced its own second check on `claude/turchia-controllo`, a branch that is not on the server: if it brings corrections, they go in as usual.

**The 3 drafts miss only a photo:** `tr-teatro-kas` (in `waiting` on day 3 of the long route), `tr-mercato-fethiye`, `tr-cammino-kabak`. The 12 day walking route needs the last one. Its ride `tr-bus-fethiye-faralya` was taken out, because the validator refuses it: it is complete in commit c84a986, `collegamenti.json`. `tr-patara-spiaggia`, `tr-saklikent` and `tr-tlos` are ready since 25 December 2026, but in no route yet.

**Book and games:** every chapter was written from pages opened again on 25 December 2026, the `sources` of its place, so `checked` is true. The page of the foreign ministry says not to drink tap water, lycian-way.com says that it is safe: we follow the ministry, and no game says otherwise.

**Photos.** From Flickr and, for Patara beach, Saklikent and Tlos, from Unsplash. Licence read on the page of each photo, every picture looked at.
- What worked: a web search on flickr.com in `extended` mode with the words "Some rights reserved", then the albums of the people found.
- **Share freely:** Fredi Bach (Kas, Oludeniz, Olympos 2014: hundreds, many not looked at, albums 72157648483142217, 72157648889272842, 72157648496518939), Carole Raddato (ruins), Caleb Maclennan (Myra, Olympos), Jorge Franganillo (Fethiye, Kayakoy), Sharon Hahn Darlin (Fethiye). Serhan Sevim: some photos yes, some no.
- About 290 photo pages opened. All rights reserved or NC: nearly every photographer on the first page of the tags likya, lycian, lycianway, kas, patara, kekova, tlos, letoon, demre, oludeniz, kayakoy, saklikentgorge, babadag, cirali. Do not open them again.
- The Fethiye market photo of Sharon Hahn Darlin shows the **Friday** market: not used.
- `kekova` is black and white with a coloured boat: the sarcophagus in the water is behind it. Change it if a better one is found.
- **Unsplash works with the web reader** (25 December 2026: search pages `/s/photos/<words>` and photo pages; its robots.txt allows both, only `/photos/*/download` is shut), and the picture files come from images.unsplash.com, whose robots.txt allows everything. Still no `curl` on unsplash.com itself. Searched without success: kabak, faralya, butterfly valley, lycian way, likya yolu, antiphellos, theatre of Kas. Photo 9WJwL2AgXiA shows dried vegetables in Fethiye, but not which market: not used. HHsZb1pYUC4 says only "Turkey, Lycian Way", not which stretch: not used.
- The three albums of Fredi Bach have only generic titles ("Kas 2014"), and show at most 50 photos each: no title names a missing place. The pictures themselves were not looked at one by one.

**Not known, or weak**
- Beds in Cirali: the weak point of the price. One hotel asks 170 euros (page without a year); the figure is 51.
- Prices of `prices` and of the beds come from `strumenti/prezzi.json`, copied: the pages were read by the price chat, not here. The busy price is the normal one plus 50%, the middle of "40 to 60% more".
- `tr-kaputas`: there is a fee, amount not found. `tr-teatro-kas`: no page speaks of a ticket or hours. `tr-patara-spiaggia`: not clear if the 15 euro ticket is needed for the beach alone.
- `tr-olympos`: by road 37 minutes from Cirali, on foot along the beach a quarter of an hour. The app counts the road.
- Day 5 of the long route: no luggage deposit was found at Xanthos; the plan B says it.
- `tr-yanartas`: the length of the path comes from one page of 2022. `tr-tlos`: only a day trip with a guide, which also stops at Saklikent: **never `tr-saklikent` in the same route**. `tr-simena`: the boat of `tr-kekova` already stops there.
- `tr-kekova`: 1 April to 30 October, prices of 2026. Prices of 2027 not out.
- `tr-cammino-kabak`: only the winter times of the minibus were found, three a day.
- Hours of the sites: the ministry gives them until 1 May 2027 (8-17 in Antalya province). `open` uses the shorter hours. Ride times are of November 2026: read them again in April.
- Positions: approximate for Patara, its beach, Kaputas, the four of Antalya, the airport of Dalaman, bases.
- Our estimates: length of visits, last start, the waiting added to the rides. The help for the pronunciation is ours, from the rules of turkeytravelplanner.com.
- `before_min` and a bed near the airport: not known.

**Holidays:** the feast of the sacrifice, 15 to 19 May 2027, has `avoid`. The dates of the religious feasts come from turkeytravelplanner.com and, for 16 May 2027, from the page of the Italian embassy in Ankara. 19 May is a national holiday every year: after 2027 it needs its own line.

**Decided:** Cirali stays in the 8 day route (two independent pages agree on the bus to Kas). The Antalya Museum stays out: closed at least until 1 May 2027. No boat trip to Kastellorizo in a route.

**For the 12 day route:** https://lycian-way.com/route-changes/ and `/sections/` (length, climb, state of the signs, per stretch). On 5 December 2026 Adrasan-Cirali and Cirali-Tekirova were damaged. From May to October forests can close for fire risk. Kas-Limanagzi has a cliff: by boat, not on foot.

**Sites opened for us, do not ask again:** batiantalyatur.com.tr, flickr, live.staticflickr.com, router.project-osrm.org, turkishmuseums.com, antalya/mugla/kvmgm/s3.ktb.gov.tr, lycian-way.com, cultureroutesinturkey.com, turkeytravelplanner.com (one page every 10 seconds; food, phrases, holidays, tips), kekovaboattour.com, fethiyetours.com, kasturlari.com, batinboat.com, unsplash.com. Closed: Wikipedia, Wikivoyage, timeanddate, the pages with bed prices. goturkiye.com answers 403 to programs and whc.unesco.org has a check against robots. One euro is 55 lira.

**Asks other files:** nothing any more: `ktb.gov.tr` and `muze.gov.tr` are in `official_domains`, and the prefix `tr-` is in `prova-voli`.

**Next:** 1. read again the 13 sites, open now; 2. photos for the three drafts, then the 12 day route; 3. in April read the summer times of the rides again; 4. nothing for the neighbour countries on the map: the tool finds only sea in the frame.

## Prices and hours checked again, 26 December 2026

From a check of the app chat (mailbox 84). A selection, not every place.

**Changed.** Bangkok: new period 1 to 5 February 2027 (royal cremation of Princess Bajrakitiyabha), only for who sleeps in Bangkok, and a warning on `th-grande-palazzo`. Turkey: tickets from 1 April 2027 (`tr-phaselis` and `tr-olympos` 11, `tr-xanthos`, `tr-letoon` and `tr-kayakoy` 5); in `tr-kekova` the castle is paid apart. Mexico: `mx-tulum` 13, 265 pesos in all; `mx-tulum-spiaggia` free. Japan: `jp-nijo` 12, 2,000 yen from 1 June 2027; `jp-himeji` has scaffolding until about the end of July 2027.

**How sure.** Read by us: The Nation (Bangkok), the page of the boat to Kekova. Read through a web search: Nijo, Himeji (page of the city), Tulum, Phaselis, Olympos and Simena. Read only by the app chat, in a copy of the Ministry's list: Xanthos, Letoon, Kayaköy.

**To read again**
- **Middle of January 2027: is the Grand Palace closed at the beginning of February?** In December 2026 it was closed from 12 to 20 for the Queen Mother's cremation. If it is announced: `closed_dates` on `th-grande-palazzo`, and Wat Pho and Wat Arun too if they close.
- January 2027: new INAH prices for all the ruins in Mexico with "(2026)" in the note.
- Castle of Simena: two official lists disagree, 5 and 15 euros.
- `nz-stelle`: the price, 129 or 139 NZ$. Not out yet: hours of `es-teleferico` for 2027, summer prices of Plitvice, 2027 season of Borgund and Loen.

## Two timetables, and places seen in the dark (branch `claude/formato-ore-e-buio`, 26 December 2026)

Two keys that the app already read are now in `FORMATO.md` ("An hour that changes on a date", "Only when it is dark"), in the validator and in the data.

**`at_before`.** The order of the stops, `open` and `runs` are checked with the old hours and with the new ones, also when two stops change on different dates. Used on the ten stops of the Thai routes that change on 15 March 2027: Hua Hin back, Kanchanaburi there and back, Nam Tok there and back with the visit between them (12:10, then 12:30: the new train arrives at 12:25), Sukhothai (two routes), the two night trains of the south. Six warnings lost the two timetables. The `plan_b` stay as they were: none became wrong.
- **From 16 March 2027** the validator says in a note, for each stop, that `at_before` can go. Then the `text` of `th-treno-kanchanaburi` (two stations) and the `plan_b` with "dal 15 marzo 2027" can be made shorter too.

**`open: "dark"`.** The validator calculates the dark like `sole()` in `voli.js`: the same hour on 13,889 days in 19 places. **If `NOTTE` or `MEZZANOTTE` change there, change `$darkSun` and `$darkLast` in `valida.ps1` too.** Windows PowerShell 5.1 does not know the names of the time zones: a table in `valida.ps1` has the ones of today, and a note says when a new one is missing.

| Place | Before | Now |
|---|---|---|
| `tr-yanartas` | 19:30 always | when it is dark: 21:30 in the middle of June, 19:05 at the end of October |
| `es-stelle` | 21:30 always | when it is dark: 19:10 in December, 22:10 in June |
| `fi-lago-inari` | 20:30 always | when it is dark, not before 20:30: the same until the middle of March, 22:35 on 31 March |

**How sure**
- `es-stelle`: the page of the organiser, read again on 26 December 2026, says that the start changes during the year with the sunset. It gives no list of hours. So ours is an estimate, and the warning sends to the ticket.
- `tr-yanartas`: the old 19:30 had no source, so the hour is only the one of the dark. **For the app chat:** with `"at": "19:30"` the app is right but `prova-voli.js` says "in albergo alle 23:08" on `tr-cirali-e-antalya`: `finiva()` in `controlla()` reads the written hour, not the one of the dark. With `O.nelGiorno(v, oggi, D)` there, for `open` `"dark"`, it passes (tried on a copy). It will be needed for the next place with `dark` and an `at`.
- Trains Bangkok to Ayutthaya after 14 March 2027: still not read, and their warning says so.
- Windows PowerShell 5.1 itself was not tried: only its time zone names, in PowerShell 7.

**Not changed on purpose:** `no-aurora`, `cr-tartarughe`, `nz-stelle`, where the organiser decides the hour.

**Tests:** the build refuses nothing, 334 notes as before. `prova-valida.ps1` in three parts 283 + 283 + 282, `prova-voli` in five parts 219 + 225 + 214 + 221 + 205, `prova-componi` 231, `prova-abbina` 35, `prova-costi` 23, `prova-spese` 40, `prova-scambi` 28, `prova-privacy` 39, `prova-google` 34, `prova-vecchi` 4, `prova-pagine` 97, `prova-trasloco` 28: all passed. `prova-regole` not run. Six trips opened at 390x844: `th-fiume-kwai-piano` in February and across 15 March 2027, `tr-cirali-e-antalya` in June and October, `fi-inari-sami` in March, `es-sentieri-due-isole` in January: right hours, no page errors, nothing wider than the screen. A real phone was not tried.

## Transylvania without a car (`transilvania`): two routes, online since 26 December 2026

23 ready places with photo, 9 drafts, 13 rides, 2 routes with 3 variants, 23 book chapters, 26 quiz questions, 27 facts, 27 missions, 13 drawings of its own. Everything is `researched`. Reviewed again before publishing by the coordinating chat: every photo, the closing days, all the texts of routes, rides and warnings, the three variants on the screen; ASTRA, the Tampa cable car, Peles and the flights to Brasov searched once more, nothing against what we wrote. **The 8:00 train to Sibiu was not confirmed for the new timetable: the ride says so.**

| Route | Days | Months | Effort | Cost per day (1, 2, 4 people) |
|---|---|---|---|---|
| `ro-brasov-e-castelli`: 4 nights in Brasov, Bran by bus, Sinaia (Peles, Pelisor) by train | 5 | all | 2 | 95, 70, 70 |
| variant `bucarest`: in and out from Bucharest, last night there | 5 | all | 2 | 100, 75, 75 |
| `ro-tre-citta-sassoni`: Brasov, Sibiu, Sighisoara, Brasov | 8 | all | 2 | 90, 70, 70 |
| variant `bucarest` | 8 | all | 2 | 95, 70, 70 |
| variant `sibiu`: home from Sibiu | 8 | all | 2 | 85, 65, 65 |

**Answers with no trip** (`prova-abbina`, 29,700 answers): 545, before 628. Without a car: 3,408, before 4,230. Left, by number of days: 116 with 4, 58 with 5, 27 with 6, 77 with 10, 53 with 11, 53 with 12, 33 with 13, 82 with 14.

**Why these airports.** Wizz Air flies to Brasov from Rome and Milan on Tuesdays and Saturdays in winter 2026-2027: Tuesday to Saturday is 5 days, Saturday to Saturday 8. No page gives the summer of 2027 yet, so both routes also start from Bucharest, which has flights every day. The last night of those variants is in Bucharest: with a four hour train on the last day a morning flight does not work (`prova-voli` found it).

**Decided**
- November stays in: Peles closes for cleaning (2 November to 1 December in 2026), so it is `optional` and Pelisor is a stop of its own all year.
- Bran at noon: on Mondays it opens at 12, and guides disagree on the winter closing (18:00 on the castle's page, 16:00 on others).
- No forest trail anywhere: bears live around Brasov and on Tampa. Up and down by cable car only.
- Sibiu before Sighisoara: in the morning no fast train goes from Sibiu to Brasov.
- Brasov-Sighisoara by bus: the railway is being rebuilt, the train takes 3 and a half to 4 and a half hours.
- April and October are not "cold" for the app (average maximum 16 at the station of Brasov, 2015-2025). Another table (1991-2020, from a station 29 km away) says 15.6: not used.

**How the facts were read: almost all through a web search.** This network opens only viaggiaresicuri.it (entry rules, embassy, read in full). For the others the search showed what the pages say, and nobody opened them. Prices, hours, winter closures were searched a second time on 26 December 2026, on the official sites where the search has them. **Whoever can open the pages should look again, first of all at this list:**

| Weak or not verified | What we wrote |
|---|---|
| Train hours after 13 December 2026 (Brasov-Sibiu 8:00, Brasov-Bucharest 15:49, Brasov-Sinaia) | Hours of autumn 2026, or without a date. The text says to check |
| Train prices | Prices of October 2026 plus 6.61%, the average rise of 13 December: our sum, said in the note |
| Bus A1 of the airport | Timetable of September 2025, the last found |
| Minibuses of Sibiu and Sighisoara | autogari.ro, May to November 2026. The price of the 13:45 from Sighisoara is unknown: we count 80 lei, the others cost 43 to 120 |
| Beds and food | Weak, see `strumenti/prezzi.json`. One price for the whole year: only one house in Sighisoara gave two seasons |
| Bran in 2027 | 100 lei is the price of November-December 2026; the page says it can change |
| Tower of the cathedral of Sibiu, church on the hill in Sighisoara | No official winter hours or prices |
| Hours and price of the synagogue of Brasov | Guides disagree (5, 10, 20 lei). It is in no route |
| Climate of Brasov | One local site, from the airport station |
| Positions | Placed by us and checked with the street names of OSRM; no `board` on the rides, because no source gives a position |
| Length of visits and waiting added to the rides | Our estimates |

**Drafts.** Only a photo is missing: `ro-brukenthal` (already the plan B of the ASTRA day), `ro-cattedrale-ortodossa`, `ro-casa-dracul`. Photo and something else: `ro-museo-storia-brasov`, `ro-bastione-tessitori`. Closed: `ro-rasnov` (restoration), `ro-torre-consiglio-sibiu` (until January 2028). Hard without a car: `ro-viscri`, `ro-libearty`.

**Photos.** All 23 from Unsplash, licence and author read on the page of each one, every picture looked at. Left out after looking: another church shown as the one on the hill, another yellow house, a tower that is not the White Tower. Four are cut to 4:3. Flickr's picture server answered 429 after about 400 small pictures asked at once: ask for one at a time. Free photos already found there, to look at when it answers: `stefanjurca` (CC BY 2.0, Brasov, Sinaia), `jocelyn777`, `juanjeorio` (Orthodox cathedral of Sibiu 45938004641, birth house of Dracula 30487110357), `205188793@N08` (CC BY-SA). Flickr's rules for automatic readers forbid `/search`: tag pages and photo pages are allowed.

**Tests, 26 December 2026, with main c3f807d inside:** `build.ps1` refuses nothing; `prova-abbina` 35, `-componi` 239, `-costi` 23, `-spese` 40, `-vecchi` 4, `-pagine` 99, `-privacy` 42, `prova-voli '^ro-'` 213, all green. Both trips opened at 390 x 844, every day open (5 days in January and in November, 8 days in February): no page errors, nothing wider than the screen. Not looked at: the live map, a real phone.

**Next:** 1. the list above, with the sites open; 2. in March the summer flights to Brasov and the summer hours; 3. a route of 10 or 13 days with two nights in Bucharest: the places are there, and 298 answers of 10 to 14 days still find nothing; 4. the three photos.

**Closed to this network, not got around:** wikipedia.org, wowbrasov.com, bran-castle.com, peles.ro, bilete.peles.ro, bisericaneagra.ro, telecabina-tampa.ro, cfrcalatori.ro, mersultrenurilor.infofer.ro, autogari.ro, transbus.autogari.ro, ratbv.ro, tursib.ro, brasovairport.ro, sibiuairport.ro, muzeulastra.ro, brukenthalmuseum.ro, turism.sibiu.ro, sibiu-turism.ro, sibiu.ro, primariasighisoara.ro, exploresighisoara.ro, romaniatourism.com, stavropoleos.ro, salutbucuresti.ro, carta.ro, cursbnr.ro, sibiuindependent.ro (new train hours of Sibiu), orartren.ro, travelreview.ro. The `web-fetch` agent has the same limits: 17 of these pages tried on 26 December 2026, none opened.

## Photos from Unsplash for the drafts (branch `claude/foto-bozze`, 26 December 2026)

Free photos of Unsplash only, never "Unsplash+". For each one the photo page was read (title, place, description) and the picture was looked at. Searches: pages `/s/photos/<words>`, first page of results. Unsplash answers 429 when several searches run together: one at a time. Icelandic, Finnish and Polish names give different results with and without accents.

### Iceland: 9 more ready (46 ready, 28 drafts)

- **Ready:** `is-glymur`, `is-gerduberg` (black and white photo), `is-ytri-tunga`, `is-londrangar`, `is-studlagil`, `is-kvernufoss`, `is-kalfshamarsvik`, `is-hjalparfoss`, `is-asbyrgi`. Driving times written again with 63 points.
- **New swaps:** `is-ring-road` day 2 (Lóndrangar for Arnarstapi or Djúpalónssandur, Ytri Tunga for Djúpalónssandur), `is-selvaggia` day 9 (Hjálparfoss for Gjáin or Háifoss).
- **A photo was found, but its page does not name the place, so still drafts:** `is-raudfeldsgja` (zS_wx6uymtI looks like the gorge, the page says Arnarstapi), `is-skutustadir` (1wbbEnfXRqA, only Mývatn), `is-hljodaklettar` (MENKYREW_1E, no place), `is-falljokull` (0WI7ppqeceE is a path; another one is Fláajökull, a different glacier), `is-hveravellir` (rizYFhenGqY and Cafq7-kjGIg are dark outlines), `is-helgafell` (rPmPsd1N4Vs, a sunset, page not read).
- **Searched, nothing usable, do not search again:** `is-berserkjahraun`, `is-hellulaug`, `is-husavikurfjall`, `is-leirhnjukur`, `is-earth-lagoon`, `is-rjukandi`, `is-hoffell`, `is-deildartunguhver`, `is-drangsnes`, `is-borgarvirki`, `is-ketubjorg`, `is-grettislaug`, `is-hrafnabjargafoss`, `is-drekagil`, `is-holuhraun`, `is-raudholar`, `is-ljotipollur`, `is-aegissidufoss`. `is-highland-baths`: only Kerlingarfjöll was searched, results not looked at.
- **Not searched, other facts are missing:** `is-thingmannaa`, `is-hafnarnes`, `is-baldur`.

### Other destinations: 13 more ready

| Place | Photo page says | What was put right |
|---|---|---|
| `jp-honganji` | Higashi Hongan-ji | |
| `jp-nakanoshima` | "公會堂, 大阪市", the public hall of Osaka | **weak:** the page does not say Nakanoshima; the hall stands on the island, at the end of the park |
| `no-bergenhus` | Bergenhus, Bergen | |
| `hr-tkalciceva` | the Ban Jelačić square | `open` until 12:00 and no longer 13:00: good for all the sources on the market |
| `ma-menara` | "Menara pavilion in Marrakech" | **weak price:** 70 dirhams for adults, 10 "public rate", on visitmarrakech.com; free in Wikivoyage of 2018. We count 6.5 € |
| `pl-grotta-drago` | Wawel Dragon, Kraków | the photo is the statue at the exit, not the inside of the cave |
| `mx-las-coloradas`, `mx-celestun-spiaggia` | the place | |
| `tr-cammino-kabak` | the beach of Kabak | the photo is where the walk ends |
| `th-chaiwatthanaram` | the temple | 80 baht (ayutthaya-history.com), 8:30 to 18:30 |
| `th-yai-chai-mongkhon` | the temple | 20 baht, 8:00 to 18:00 (Wikivoyage) |
| `th-parco-lanta` | the park | 200 baht (June 2026), 8:30 to 16:30 |
| `th-casa-nera` | Baan Dam Museum | **old facts:** 80 baht in guides of 2018 and 2022, hours of 2018. Said in the place |

**New early visits:** `jp-honganji` in `jp-kyoto-nara-osaka`, `jp-nakanoshima` in `jp-tre-citta-piano`, `no-bergenhus` in `no-fiordi-due-settimane` and `no-treno-bergen-flam`, `hr-tkalciceva` in `hr-plitvice-inverno`.
**New swaps:** Honganji in `jp-kyoto-nara-osaka` and `jp-tre-citta-piano`; Menara in `ma-atlante-e-vento`, `ma-dune-e-kasbah`, `ma-marrakech-e-montagna`.

**Drafts that now have their photo, and wait only for other facts:** `gr-elafonisi`, `gr-samaria`, `gr-paleochora`, `gr-mura` (price, hours and checks), `pl-gubalowka` (price and hours: pkl.pl does not open from here), `mx-isla-mujeres-punta-sur` (day price; Wikivoyage says only free after 17:00), `fi-yllas-cima` (price of the cabin lift: ski.yllas.fi does not open from here).

**Photo found, but its page does not name the place, still drafts:** `th-erawan` (Vl-oHOggwpM and z7QXdw32-IY say only Kanchanaburi, which has other falls too; price and bus are now in the draft), `th-bang-pa-in` (zTFIpeK5pjI, only Ayutthaya), `mx-cenote-azul` (xcLcgl9Aldw, H8KLS6K0eDA, only Bacalar), `mx-sian-kaan` (the beach or the boardwalk, not the canals), `tr-mercato-fethiye` (9WJwL2AgXiA, not surely the Tuesday market), `fi-ounasvaara` (vzWYfNGpUfc, summer; the place is a winter trail).

**Searched on Unsplash, nothing usable, do not search again:** `jp-cicogne`; `gr-kommos`, `gr-agia-triada`, `gr-lato`, `gr-museo-chania`; `pl-castello-saline` (only the mine); `no-bordalsgjelet`; `mx-xkeken`, `mx-kinich-kakmo`, `mx-labna`, `mx-choco-story`, `mx-fuerte-san-miguel`, `mx-bacalar-forte`, `mx-los-rapidos`, `mx-gran-cenote` (only Unsplash+), `mx-puerto-morelos-barriera`, `mx-holbox-tre-isole`, `mx-holbox-punta-mosquito`; `tr-teatro-kas`; `fi-korundi`, `fi-giardino-artico`, `fi-vikakongas`, `fi-kaunispaa`, `fi-kiilopaa`, `fi-sajos`, `fi-lago-akaslompolo`, `fi-kuertunturi`; `th-cimitero-don-rak`, `th-khao-takiab`.

**Not searched, because more than the photo is missing (price, hours, position or sources):** the drafts of `costa-rica`, `nuova-zelanda-sud`, `albania-sud`, `canarie-tenerife-gomera`, and the other ones of `croazia`, `marocco-sud`, `norvegia-occidentale`, `giappone-kansai`, `tatra-cracovia`, `lapponia-finlandese`. First the facts, then a photo.

## The Nile valley without a car (`egitto-nilo`): two routes, online since 26 December 2026

26 December 2026. **20 places, 2 drafts, 8 rides, 2 routes, one variant, map with the river, driving times, 14 drawings, climate, beds, prices, holidays, suitcase, phrases, story book (20 chapters), games.**

**Photos: all 20,** 12 from Unsplash and 8 from Wikimedia Commons. Licence read for each one, every picture looked at.
- An Unsplash photo whose page says "Luxor Temple" (nq9ksLV85LU) shows Karnak: the stone window grilles are only there. Not used.
- **How Wikimedia behaves:** one API request with up to 50 file names (`titles=A|B|C`, `prop=imageinfo`) gives licence, author and the address of the small copy; many single searches get 429. Pictures come from `upload.wikimedia.org/.../thumb/.../1280px-NAME`, one at a time, and `Retry-After` (10 to 600 seconds) has to be respected.
- Flickr's pages open with the web reader, its image server answers "CIDR range blocked" to our machines. We do not go around that.

| Route | Days | Months | Two people, a day each | One alone |
|---|---|---|---|---|
| `eg-luxor`: Luxor, both banks | 5 | November to March | 53.5, shown 55 | 71 |
| `eg-luxor-assuan`: Luxor 3 nights, by car with a driver to Aswan (Edfu, Kom Ombo), Aswan 3, train back, Luxor 1. Variant `assuan`: home from ASW | 8 | November to March | 68, shown 70 | 86 |

Without the flight and without the visa (about 30 to 36 euros). April and October are out: 35 degrees. The 13 day route was not started.

**Foreign ministry** (viaggiaresicuri.it, live files read on 26 December 2026; sheet of 20-21 July 2026): it does not advise against the tourist areas of Upper Egypt, it asks for high attention. Its words are in `entry` and `good_to_know`. **Abu Simbel is out on purpose:** the ministry says to avoid the area near the border with Sudan, and road travel at night. No horses, camels or houses with captive crocodiles.

**How it was read.** First through web search, twice for prices, hours, Ramadan and entry. Then, on 26 December 2026, the official ticket shop (egymonuments.com) was opened page by page: price and hours of 13 places agree with ours; Deir el-Medina has no price there. One thing put right: the Luxor museum's last evening entry is 20:00 in winter, 19:00 in Ramadan.
- *Good:* tickets and hours on the ministry's two sites (egymonuments.gov.eg and egymonuments.com). They differ by little: Medinet Habu 230 or 220, closing hour or last entry. `open` takes the shorter.
- *Good:* climate 1991-2020; train fare for foreigners 35 or 40 dollars (seat61.com); Ramadan from 8 February 2027, feast on 9 or 10 March (Egypt's astronomers, the moon decides).
- *Weak:* beds (44 and 40 euros, bands of guides, no hotel's own list), food 17, taxis, felucca, car with driver (135 dollars; other guides from 70 to 190), taxi and boat to Philae.
- *Weak:* the 7:30 train from Aswan (983) comes from two timetable sites, not from the railway.
- *Weak:* Deir el-Medina's 220 EGP and the botanical garden are only from guides. That the Colossi are free is said by every guide and by no official page.
- *Not agreed:* the visa. The ministry still writes 25 dollars; VisasNews says 30 since March 2026 and 33 from 1 January 2027, 39 with the digital visa. The texts say all of it.
- *Not known:* hours for Ramadan 2027; the ferry fare to Elephantine; which airports get the digital visa in March 2027; `before_min` of Aswan.
- *Positions:* Luxor's places, Kom Ombo and the airport of Aswan agree with Wikipedia or latitude.to within a few hundred metres. For Hatshepsut's temple, the Luxor museum, the Aswan museum, obelisk, garden, Elephantine, the nobles' tombs, both bases, the ferry landing and Edfu's exact point no second source was read.

**Map.** The land is drawn as two banks, so the Nile and Lake Nasser show as water. The river is wider than in reality.

**Tests, 26 December 2026,** with that day's main inside and the real photos: all suites passed (`prova-regole` not run, no change to the database). Both routes and the variant opened at 390 x 844 in three months: no page errors, nothing wider than the screen. Not seen: the live map, a real phone.

**Answers with no trip** (29,700 answers) with Egypt: 493, before 545. Without a car: 3,061, before 3,408. Left without a car, by month: 606 in July, 624 in August; by number of days: 828 with 14, 514 with 13, 438 with 10.

## Iceland without a car (branch `claude/islanda-senza-auto`, 26 December 2026): two routes, not published

| Route | Days | Months | Beds | About, for two |
|---|---|---|---|---|
| `is-reykjavik-senza-auto` | 6 | May to September | Reykjavík 5 | 155 € a day each |
| `is-vestmann-senza-auto` | 8 | June, July, August | Reykjavík 3, Heimaey 3, Reykjavík 1 | 190 € a day each |

Both KEF - KEF, `vehicle` "public". 11 new places, 3 links (`is-bus-aeroporto`, `is-bus-landeyjahofn`, `is-traghetto-vestmannaeyjar`), base `vestmannaeyjar`, hub `landeyjahofn`, `prices.local`, one period, 10 photos, 10 chapters (one waits for its place), 2 drafts (`is-videy`, `is-eldheimar`). The two day tours are blocks with `pickup` and `guide`: `duration_h` includes the ride.

**Why these.** The boat runs 8 times a day in summer and the bus meets it. Left out after reading the timetables: bus 52 to Vík, Skaftafell and Höfn (4 days a week, one ride), bus 57 to Akureyri (6 h 35), Reykjadalur (the stop is an hour on foot from the start of the path), the highland bus (31,800 ISK).

**Six days and not five (decided by the lead chat).** With 5 days a tour ended at 16:30 the evening before the flight, and a take-off at 05:00 had not 9 hours of rest. Day 5 is now easy, free and in town (`is-tjornin`, `is-orto-botanico`), and it is the reserve when wind stops a tour. Tried: take-off at 05:00 and 05:30, landing at 01:30 and 02:00, all work; with the south coast tour stopped on its day the app swaps days 3 and 4, with the Golden Circle stopped it swaps days 4 and 5.

**The way back from a tour with `pickup`, a fault of the test.** `voli.js` and `componi.js` count no road between the block and its base, both ways. `prova-voli.js` line 65 does so only on the way out, and wants at most 60 minutes on the way back: so it says NO on `is-reykjavik-senza-auto`. The app chat was asked to correct it; not touched here. In a copy with the pair looked up both ways, `'^is'` gives 220 of 220.

**Tests, 26 December 2026, with main (Egypt) inside:** `build.ps1` refuses nothing; `prova-abbina` 35, `-componi` 244, `-costi` 23, `-spese` 40, `-google` 34, `-privacy` 42, `-vecchi` 4, `-scambi` 28, `-pagine` 100, `-trasloco` 28, all green; `prova-voli` in five parts, one NO in each, always the same line ("una tappa chiusa nel suo giorno"), only with the words "a reykjavik senza auto e senza treno". Both trips opened at 390 x 844, every day open (May and September; June and August): no page errors, nothing wider than the screen. Not looked at: the live map, a real phone.

**Uncertain.**
- Summer 2027 buses are not out. Hours read: winter 2026-27, and summer 2026. The boat at 12:00 out and at 09:00 back fits both. No `at` and no `runs` on that bus.
- Bus fare to the port, 6,000 ISK: only from a web search (two travel sites). The place says so.
- South coast tour: the hour of departure was not read, so no `at` and no `open`.
- Bus 55: 1 h 30 with the change is our estimate; Fjörður to the airport is 43 minutes in the timetable. Price of the Flybus not found.
- Festival 2027 (30 July to 1 August): from the rule, not announced.
- Sundhöll pool, 1,500 ISK: from a web search. Church tower: 1,400 on one page, 1,500 on others.
- Photos: `eldfell` is the lava field, not the top; the page of `thingvellir` names the park only in the tags; `orto-botanico` shows lilies of the garden, not the place.
- Botanical garden: 10 to 19 on the city's tourist site, 10 to 22 on another page: `open` keeps the shorter one. Laugardalslaug pool: price only in an old page, so it is not written.

**`is-eldheimar` is a draft only for the photo.** The first one was a yellow house of the town, and people would take it for the museum: removed. Unsplash has no photo of the museum (`eldheimar` and `eldheimar-museum`: 0). Hours, price and position are checked. Day 5 of `is-vestmann-senza-auto` has it in `waiting`, with a free afternoon; the plan B of days 5 and 6 names it for wind and rain. When there is a photo: back in `blocchi.json` with `photo`, and at 14:30 on day 5.

**Third day trip.** Viðey by boat (2,500 ISK) is a draft: no photo on Unsplash, and in September the boat runs only at weekends.

**Searched on Unsplash, nothing usable:** the Eldheimar museum, the top of Eldfell, Viðey, the pools of Reykjavík, the Árbær museum, the old harbour.

**Closed to this network:** icelandia.com, flybus.is, vegagerdin.is, sliceoficeland.is, elding.is, hallgrimskirkja.is, reykjavik.is, harpa.is. `airportdirect.is` says no to programs in robots.txt: not opened. `straeto.is` forbids `/api/` and the pages of single stops.

**Next:** 1. in spring the summer timetable of buses 51, 53 and 55, and the fare; 2. a photo for Viðey; 3. the hour of the south coast tour.
