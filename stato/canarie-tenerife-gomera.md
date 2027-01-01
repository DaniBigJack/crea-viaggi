# Canarie: Tenerife e La Gomera (`canarie-tenerife-gomera`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## 29 December 2026: two calm trips in nature, without a car (online)

Only places that were already here. No published route changed.

| Route | Days | Months | Effort, wildness | Euros a day each, for two | Answers without a car it fills* |
|---|---|---|---|---|---|
| `es-bus-natura`, "Tenerife verde e lenta, in autobus" | 11 | all | 1, 3 | 85; 90 in January, February, July, August, December | 759 |
| `es-bus-verde`, "Palme, vulcano e nebbia, senza auto" | 5 | all | 1, 3 | 80; 85 in the same five months | 434 |

*Answers that go from two proposals to three with this trip alone, of the 29,700, measured with the other four new trips out.

- **Why:** who asks for nature with little effort had almost nothing without a car. The walks here are all difficulty 1.
- **Order of `es-bus-verde`: do not move it.** The wood of Anaga and La Laguna are on day 2 and the palms of Castro on day 4, and the cover is the palms. With the palms on day 2 a landing at 4:00 fails; with the last evening in Puerto, or a shuttle down after 15:00 on day 4, a take-off at 5:00 fails (`prova-voli.js`). The cover must not be a place of day 2: the app never drops the cover.
- **Buses read again on titsa.com on 29 December 2026**, one page at a time (`www.titsa.com` is closed to this network, `titsa.com` opens): lines 010, 015, 040, 050, 103, 273, 275, 343, 348, 363, 467, 473, 673, 711. All as written. `checked_at` is new only on the nine links whose pages were all read. The page of the shuttle on tenerifeon.es was read too: places open every Monday at 7:00 for 14 days.
- Three quiz questions added (Anaga, Rambla de Castro, Montaña Amarilla), from the chapters of the book that were already checked: a short trip had only three.
- **Not certain:** the shuttle 673 needs a booking and may be full; without it 275 on weekdays and 273 at weekends go up. The price of the swimming pools of Punta del Hidalgo is still not known.

## 28 December 2026: which places work without a car

For «Cambia qualcosa» in trips without a car. No route, day or place was added or removed.

- **`car_free` `true` on seven more places** (10 in all): `es-los-cristianos`, `es-balene`, `es-puerto-de-la-cruz`, `es-la-laguna` (on foot from the bed); `es-giardino-botanico` (15 to 25 minutes on foot from the centre, webtenerife.co.uk; also buses 345 and 363); `es-la-orotava` (345 once an hour and 352, 20 minutes, 12 by car); `es-santa-cruz` (015 every 10 to 15 minutes, 15 minutes; the Auditorio is a few metres from the bus station).
- **`false` only on `es-stelle`:** it is dark, the ticket does not include transport (volcanoteide.com), and the last buses leave the cable car at 15:40 and 16:05.
- **Result**, 9 trips without a car, 4 months, one place asked at a time: 132 new days found before, 192 now. New there: Botanical Garden, La Orotava, Santa Cruz. `es-bus-due-settimane` still gets none. Twelve of the new days read by eye: hours and buses are possible.

**Left empty, 32 places:**
- *A bus goes there, but takes about double the driving time or more, or runs a few times a day:* `es-el-medano`, `es-los-gigantes`, `es-garachico`, `es-icod-drago`, `es-punta-hidalgo` (40 minutes against 22, every half hour: the nearest to a yes), `es-montana-amarilla`, `es-la-caldera`, `es-vilaflor`, `es-paisaje-lunar`, `es-masca`, `es-masca-guagua`, `es-barranco-masca`, `es-roques-belvedere`, `es-roques-ruleta`, `es-roques-giro`, `es-teleferico`, `es-vueltas-taganana`, `es-portelas-masca`.
- *Anaga* (`es-anaga-sentidos`, `es-anaga-enigmi`, `es-discesa-hidalgo`): the 673 must be booked both ways and leaves gaps. Tried with `true`: the app sends people back at 11:00, but the shuttle goes down at 11:55.
- *La Gomera:* `es-los-roques`, `es-alto-garajonay`, `es-laguna-grande`, `es-el-cedro`, `es-hermigua`, `es-agulo-abrante`, `es-vallehermoso`, `es-arure`, `es-la-encantadora`: guaguagomera.com cannot be opened, not even with the web reader. `es-san-sebastian` and `es-valle-gran-rey` are a short walk from the bed, but stay empty for now: with `true` the app builds a day trip with the ferry at 9:30 and 15:30, hours that are ours and not from a timetable, and for Valle Gran Rey it offers the place and then finds no ride.

**Rides: none of the 22 directions got `runs`, and that is correct.** The app reads `runs` only with `every_min`, or on airport rides.
- One or two rides a day: 341, 342, 348 (ten directions). Four a day: 343. A few, with long holes: 076 and 077, 946, 355 (gaps from 40 minutes to two hours).
- The 673 has rides all day (7:25 to 17:10 up, 7:50 to 17:35 down), but it is booked: `every_min` is refused.
- Ferry: the hours of Fred. Olsen come from a script, and robots.txt closes that address.
- The two airport rides have `runs` without `every_min`. The 040 leaves Costa Adeje at 5:30 and then at 7:00: with `every_min` the 5:30 would be lost for early flights. The 010 passes every 40 minutes: tried, it changes nothing.

**Corrected:** `es-bus-icod-garachico`, `runs_back` ended at 24:00 with `every_min` 45, but from Buenavista after 20:00 the next buses are at 22:00 (22:15 at weekends) and about midnight. Now it ends at 20:00, and the warning gives the late ones.

**Read today on titsa.com:** 010, 015, 040, 050, 076, 077, 101, 103, 273, 275, 325, 341, 342, 343, 345, 346, 348, 352, 354, 355, 363, 366, 460, 462, 467, 470, 473, 480, 482, 673, 946, 947. The other hours checked in our texts agree.

**Found, not done:** the 345 goes up to La Caldera about once an hour in the middle of the day, every day (one hour from Puerto): more than what is written below. A ride `es-bus-puerto-caldera` would open that place.

**For the app chat:**
1. A ride with one departure a day is used only at an hour already in a route: so nobody is offered the 342 to the cable car at 9:40, or the 342 down from the Parador at 16:00. A `runs` with the same hour twice already means "one ride a day": the app could read it.
2. Between two `car_free` places of the same bed the app counts the driving minutes. San Juan de la Rambla - La Orotava needs two buses, about an hour by our estimate: the day still works, 30 to 45 minutes later than written. The new day does not name the bus.

**To read again:** the timetables before summer 2027; the buses of La Gomera and the ferry when their pages can be opened.

## 26 December 2026, night: three more trips without a car

Only places and buses that were already here: no new page was opened. Airport TFS, all months.

| Route | Days | Effort, wildness | Nights | Cost per day for 2 (April; July and December) |
|---|---|---|---|---|
| `es-bus-tre-montagne`, "Anaga, Teide e Teno, a piedi" | 10 | 3, 4 | La Laguna 4, Puerto 3, Los Cristianos 2 | 85; 90 |
| `es-bus-mare-e-vulcano`, "Mare, vulcano e giardini, senza auto" | 8 | 1, 2 | Los Cristianos 3, Puerto 3, La Laguna 1 | 85; 95 |
| `es-bus-due-settimane`, "Due settimane lente, senza auto" | 14 | 1, 2 | Los Cristianos 5, Puerto 5, La Laguna 3 | 85; 95 |

- **Why:** 10 days without a car for people who want wild nature was the largest gap (April above all); in November nothing easy without a car had 7 to 9 or 13 and 14 days in a mild place.
- `es-bus-tre-montagne` is a shorter `es-bus-selvaggia`: same three walks and the Teide, without the Drago, the Cliffs and one wood. **A correction to a day of one goes in the other too**, and the same for the easy trips and `es-bus-isola`: the days are copies.
- Day 2 has no early ride and the day before last ends by five: every pair of flight hours works. Do not swap those days.
- **To read again:** the same bus timetables as the other trips, before summer 2027.

## 26 December 2026: five days on foot in Anaga, online since the same day

`es-bus-anaga`, "La Laguna e i monti di Anaga, senza auto": 5 days, all months, effort 3, wildness 3, 80 to 85 euros a day. One house in La Laguna for four nights. It uses only places and buses that were already here: no new page was opened for it.

- **Why:** the short trip without a car for people who want mountains and not the beach did not exist.
- **Order of the days:** the easy city day with Punta del Hidalgo comes second, because a landing at 22:30 leaves a short night. Taganana (bus 77, one run up and one back) is on day 3, the Bosco degli Enigmi with its morning shuttle on day 4, so that a flight at 05:00 on day 5 still leaves a night. Do not swap them: `prova-voli.js` fails.
- **To look at again:** the same things as the other bus trips (hours of 50, 77 and the shuttle, places in the wood to book).
- Three new quiz questions, from facts already written on the places: with fewer than five questions a trip is refused by `prova-componi.js`.

## Walking trips by bus, online since 26 December 2026

Two routes with `vehicle` `public`, airport TFS, all months, effort 3, `wild` 4. Tenerife only. No published route, place or ride was changed.

| Route | Days | Nights | Cost per day, 1 / 2 / 4 people (April; July and December) |
|---|---|---|---|
| `es-bus-selvaggia` | 13 | La Laguna 5, Puerto de la Cruz 4, Los Cristianos 3 | 120 / 85 / 85; 135 / 90 / 90 |
| `es-bus-creste` | 8 | La Laguna 3, Puerto 3, La Laguna 1 | 120 / 85 / 85; 130 / 90 / 90 |

- **Why:** few answers for who asks "no car" and wildness 5. Every month, 4 to 14 days, budget and climate 0-2, wildness 1/3/5, effort 1-4, no car (14,256 answers): without a trip from 858 to 664, with wildness 5 from 622 to 463. What is left with 7-9 days is almost all effort 1: a trip with these walks must not come out there. 4, 5, 6, 10 and 11 days are the same as before.
- **`wild` 4 and not 5:** the average of the places is about 3, and nights are in towns. Tried with 5: it fills no more gaps.
- **New:** 3 places (`es-discesa-hidalgo`, `es-vueltas-taganana`, `es-portelas-masca`), 2 drafts, 6 rides, 3 `hubs`, 3 photos from Unsplash whose page names the place, 3 chapters, 2 missions, one line of `good_to_know` on walking alone and the last bus.
- **Drafts:** `es-arenas-negras` and `es-monte-agua` have no photo that names the place (Unsplash searched, not Unsplash+). They wait in the Teide day and in the Drago day.
- **The two walks in Anaga are `optional`**, with a true alternative by bus. Punta del Hidalgo: "Medium" on webtenerife.co.uk, but 1,300 m down and a path carved in the rock, so nobody is obliged. If the coordinating chat prefers effort 4, the route still comes out for effort 3, without that walk.
- **Last night of `es-bus-creste` in La Laguna:** from Puerto the slow way to the airport takes more than three hours, and a take-off at 5:00 did not work.
- **Timetables** read on titsa.com on 26 December 2026: 010, 015, 076, 077, 103, 105, 120, 273, 274, 275, 325, 343, 345, 348, 355, 363, 366, 460, 467, 473, 946, 947. **Read them again before summer 2027.** The only good morning ride for Las Vueltas is the 077 at 10:00; its time at Casas de la Cumbre, and the time of the 355 at Las Portelas, are not on the page: worked out, and the text says it.

**Uncertain, to check** (from web search only, not read on an official page: tenerifeon.es refuses our reader):
- From 15 December 2026 four trails from Cruz del Carmen need public transport and a booking. No source names the four: treated as if the walk to Punta del Hidalgo is one of them.
- Punta del Hidalgo: climb and descent differ, 420 / 1,300 m (webtenerife, used here) and 624 / 1,503 m (Tenerife ON, in a search result).
- Las Vueltas: falling stones are frequent and the path may be interrupted (AllTrails, February 2026). The walk is guided by others in July 2026, so it was open.
- Las Portelas - Masca (PR TF 59): no notice of closure found on 8 November 2026. The area of Cruz de Hilda was closed in January 2026.
- The position of the stop at Las Portelas is that of the village.

**Left out:**
- **La Gomera.** A new bus timetable was announced for the end of 2026 and could not be read; the one found is of October 2022. The sites of the island's buses are closed to our network. The Fred. Olsen boat San Sebastián - Playa Santiago - Valle Gran Rey exists (70 minutes, from 15 euros), but robots.txt forbids its timetable. An idea for later: walks from the door in Valle Gran Rey.
- **Siete Cañadas** (16.6 km): one bus down a day, too little margin.
- **Mistake to avoid:** on Wikimedia six requests were sent in a row and all got 429; the rule is to stop at the second. No more requests were made after that.

**Three tests to look at (no test was changed):**
- `strumenti/prova-abbina.js` line 133 asks `lista > 50`. The cases counted there are answers without a trip: filling gaps made them 44 (64 before). No wrong case (`mute` 0, `storte` 0).
- `strumenti/prova-componi.js` line 335 asks `c.parti.length > 3`. In `es-bus-creste` the only tickets are the shuttle, 2.90 euros in all: less than half a euro a day, so the app leaves the line out and three parts remain. The total is right; `>= 3` for trips without a car would be enough.
- `strumenti/prova-voli.js` line 472 fails on `is-reykjavik-senza-auto` (16 cases). It fails in the same way on the starting commit 8679aeb, without these routes: it is the correction already waited for in `STATO-CATALOGO.md`.

**Checks**, 26 December 2026: `build.ps1` refuses nothing; `prova-abbina` 34 of 35, `prova-componi` 247 of 248, `prova-voli ^es` 228 of 229 (the three lines above), `prova-costi` 23 of 23, `prova-vecchi` 4 of 4, `prova-google` 34 of 34, `prova-pagine` 100 of 100. Every pair of flight hours works for both trips. Both opened at 390x844 in two months, without errors. In `prova-abbina` the answers without a trip go from 454 to 355 of 29,700.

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

## Opening hours in `open`, 29 December 2026

- `es-barranco-masca` 07:30-10:00: the official booking page, read on 29 December 2026, says that the trail is open from 8:30 to 18:00. The 8 hours of the place start at the bus stop, one hour before the booked time.
- `es-balene` stays empty: every boat has its own hours.

## Rain plans, 30 December 2026

19 days in 11 routes have a `plan_b` for rain: nothing about hours, stops or order was changed. Mostly: wait for a break, look at the sea from far, leave out the belvederi of Arure in cloud, move the botanical garden of Puerto to the next afternoon. No route has a variant.

Places indoors, each read on its own page on 30 December 2026:

| Place | Read |
|---|---|
| Mariposario del Drago, Icod | every day 10-18:30, adults 11 € (mariposario.com) |
| Casa Lercaro, La Laguna (history museum) | Monday-Saturday 9-19, Sunday and holidays 10-17, closed 24, 25, 31 December, 1 and 6 January (museosdetenerife.org). Price not read |
| MACEW, Puerto de la Cruz | Monday-Friday 10-14, closed 21 December 2026 - 11 January 2027 (iehcan.com). Price not read |

Not read: the museums of La Gomera (museos.lagomera.es refuses programs, 403); the archaeological museum of Puerto de la Cruz (only third-party pages, which disagree: not named); nothing indoors found for Los Cristianos, Valle Gran Rey or El Médano.

## Facts that said "da verificare", 30 December 2026 (facts chat)

- Looked for, nothing on an official page: pools of Puerto de la Cruz (webtenerife and puertodelacruz.es give no price; lagomartianez.es says it is not official), Torre del Conde and Abrante hours and prices (hellocanaryislands.com, lagomera.travel give none). Whales and Punta del Hidalgo pools: not tried again. Texts unchanged.

## Read again as a traveller, 31 December 2026 (re-reading chat I)

18 routes, every different day once, then each route on start dates through 2027 (every date around New Year, one in six in the rest) with the code of the app. No day, night, title or id moved.

**Corrected, most important first**
- **25 December, 1 and 6 January:** TITSA starts at about 8:10 (its news page, 31 December 2026), and on 24 December it ends at about 20:00 (press). The app sent people to the 6:00 bus for a 9:00 flight. Now in the period "Feste di Natale", in both airport rides, and in the two rides that need the 8:10 from Puerto (Masca, Las Portelas). The first ride of each line is only in a PDF under `/images/`, closed by robots.txt: not read.
- **Bus strike called in all Spain from 15 January 2027**, no end date (UGT page; hosteltur). No source says if TITSA is in it. New period until 28 February 2027.
- **343 Puerto - Los Cristianos:** the day said 10:15, but on Saturdays, Sundays and holidays it leaves at 9:20 and the next is at 13:40. Three routes now have 09:20, and the text says 10:15 for weekdays.
- **Holidays in the week:** 2 February and Maundy Thursday / Good Friday are new periods; one line of `good_to_know` lists the holidays of 2027 (BOC 133/2026; Assumption is moved to 16 August, 30 May is a Sunday).
- **Advice that could not be followed:** "swap with tomorrow" on the Taganana day, when tomorrow is a move or a booked shuttle (4 routes); the same on the Teide day of `es-bus-creste` and `es-bus-mare-e-vulcano`.
- **Shuttle 673:** three routes said 8:15 or 9:15, it leaves at 8:25 and 9:25. A newspaper (Diario de Avisos, end of December) says to book 48 hours before: written as such.
- **No way to get there was written** for Rambla de Castro, San Juan de la Rambla and the Botanical Garden: bus 363 and the walk are now in their texts.
- `plan_b` on ten days that had none: sea pools of Punta del Hidalgo with waves (four routes), palms of Castro when the path is closed (six).
- The market of Santa Cruz can be closed on holidays; at the Parador people wait for hours: jacket, water, food.

**Looked at, no change:** daylight (no walk ends after sunset on any date tried), last buses back in December and January, Masca gorge days, cable car, ferry days and the last night in Tenerife, arrival evenings. No La Gomera route is by bus.

**To take out or read again**
- The strike period: read the news about 10 January 2027, then correct it or take it out. If TITSA joins, the 11 bus trips need a clearer notice.
- `at` 09:20 of the 343: if the format ever has hours for weekdays and holidays, write both.
- Christmas bus hours of 2027-28: December 2027.

**Only proposals**
- (Done for `es-bus-natura`, not for `es-bus-verde`: last section.) `es-bus-natura` day 6 and `es-bus-verde` day 3: 45 minutes of visit and more than three hours of waiting at 2,100 m. The shuttle 341 and the cable car (`optional`, as in `es-bus-isola`) would fill them.
- Routes by car on the Anaga day: the programme still shows the drive to Cruz del Carmen; the shuttle from La Laguna should be a ride. The car park of Las Quinteras costs 0.60 euros an hour and has queues on busy days (Diario de Avisos).
- Hours of the ferry on 25 December and 1 January: not found on an official page.

**Checks:** `build.ps1` refuses nothing; `prove.js` 40 of 40 on 52ee78c, on top of main eee7bd8 (`modello`, `modello-ritocchi`, `regole` not run). A first run failed in `prova-modifiche.js` because a new `plan_b` named another day, which people can take out: reworded, no test changed. Seven bus trips opened at 390 x 844: no page error, nothing wider than the screen.

## Small improvements, 31 December 2026

- **`es-bus-natura` day 6:** as in `es-bus-isola`: Roques 11:15, shuttle 341 at 12:15, cable car 12:35 (`optional`), bus 348 from the cable car at 16:05. The visit to the Roques starts at 11:15 and not 11:30. From about 83-90 to 87-94 euros a day: same budget band, same proposals. Hours of the lines are those read in December 2026, not read again.
- **`es-bus-verde` day 3: left as it was, on purpose.** The ticket (43 euros on five days) takes it from 79.6 to 88 euros a day, out of the low budget from March to June and from September to November. Counted on all 29,700 answers with `abbina.js`: low-budget proposals of this trip without a car fall from 1,685 to 227; answers with fewer than three trips go from 210 to 294 without a car (none: 7 to 9) and from 106 to 171 with all the trips (5 to 7). Only its `plan_b` now says how to go up for who wants to. **Do not add the cable car there while low budget is the gap of the catalogue.**

Checks: `build.ps1` refuses nothing; `prove.js` 40 of 40 on 79fe6dc, with main c91570c inside (`modello`, `modello-ritocchi`, `regole` not run); after it only the state files. No test changed. Changed days opened at 390 x 844: no page error, nothing wider than the screen.
