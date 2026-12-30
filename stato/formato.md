# Keys added to the format, and why

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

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

**Not changed on purpose:** `no-aurora`, `cr-tartarughe`, where the organiser decides the hour. (`nz-stelle` was here too; `dark` since 30 December 2026, because its page says that the hour follows the twilight: `stato/nuova-zelanda-sud.md`.)

**Tests:** the build refuses nothing, 334 notes as before. `prova-valida.ps1` in three parts 283 + 283 + 282, `prova-voli` in five parts 219 + 225 + 214 + 221 + 205, `prova-componi` 231, `prova-abbina` 35, `prova-costi` 23, `prova-spese` 40, `prova-scambi` 28, `prova-privacy` 39, `prova-google` 34, `prova-vecchi` 4, `prova-pagine` 97, `prova-trasloco` 28: all passed. `prova-regole` not run. Six trips opened at 390x844: `th-fiume-kwai-piano` in February and across 15 March 2027, `tr-cirali-e-antalya` in June and October, `fi-inari-sami` in March, `es-sentieri-due-isole` in January: right hours, no page errors, nothing wider than the screen. A real phone was not tried.
