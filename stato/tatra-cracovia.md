# Cracovia e i Tatra (`tatra-cracovia`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## 29 December 2026: two easy trips, mountains and river (online)

Only places that were already here. No published route changed.

| Route | Days | Months | Effort, wildness | Euros a day each, for two | Answers without a car it fills* |
|---|---|---|---|---|---|
| `pl-valli-facili`, "Due valli facili e le zattere" | 8 | June to October | 2, 3 | 70; 75 in July and August | 169 |
| `pl-tatra-dunajec-lento`, "I Tatra e il Dunajec, senza fretta" | 11 | June to October | 2, 3 | 70; 75 in July and August | 255 |

*Answers that go from two proposals to three with this trip alone, of the 29,700, measured with the other four new trips out.

- **Why:** `pl-cracovia-valli-tatra` (8 days) and `pl-valli-e-dunajec` (11) have walks of 14 and 15 km. These two are for who wants the same mountains with half days of 4.6 and 8.2 km.
- **The bus of 18:20 on day 2 is on purpose:** a landing in the night of day 1 still works. The last night is in Krakow.
- **Read again on 29 December 2026:** szwagropol.pl (Krakow to Zakopane, Zakopane to Nowy Targ 9:45 to 10:20, Szczawnica to Krakow 11:05 to 13:25, prices 37, 11 and 39 zloty; notice of 28 December) and the PDF files of Koleje Małopolskie from 1 January 2027: A33 (Nowy Targ 11:39, Szczawnica 12:54, every day) and A15 (Zakopane 9:38, back 13:05, every day). All as written.
- Airport train SKA1, timetable of 13 December 2026 to 13 March 2027, read on 29 December: from the airport first at 4:17, every half hour from 6:17, 17 minutes. As written. The price of 20 zloty was not read again.
- **No Tyniec abbey in the 11 days:** the timetable of bus 112 was never read on an official page. Kazimierz on foot instead.
- **To read again before June 2027:** all these buses. The hours are of the winter timetable, the trips are in summer.

## 28 December 2026: places without a car (`car_free`), branch `claude/tatra-car-free`

For «Cambia qualcosa». Only `car_free` and nine source lines in `blocchi.json`; no route, link, price or hour changed.

**`true` on 26 places, on foot from the bed** (straight line x 1.3: at most 1.8 km, like the places of other destinations). Sources opened on 28 December: krakow.travel (addresses), Wikivoyage of Krakow ("most sights can be covered easily on foot"), and of Zakopane (small town: the station is 500 metres from the centre). For Zakopane and Szczawnica the walk is our own reading of the distances on the map.
- Krakow, 18: all but the mine and Tyniec. Kazimierz (Szeroka, Old Synagogue, Remuh, Plac Nowy) is the furthest: about 25 minutes on foot against 4 to 6 in `tempi.json`.
- Zakopane, 5: Krupowki, wooden church, cemetery, Villa Koliba, market.
- Szczawnica, 3: the village, the river road, the rafts (their bus leaves from the village and is inside the 4 hours).

**`false` on none:** a trip without a car already goes to each of the places left.

**Left empty, 8:**

| Place | Why |
|---|---|
| `pl-wieliczka` | The train is good (every 30 minutes, 23 minutes, read again). But the block has no `open`, and with `true` the app starts the visit at 08:15, or puts it after another place without the train there. First `open`, from a page with the hours of the mine (its price page does not show them without a script), and the app fix below |
| `pl-tyniec` | Bus 112. No page with its timetable opens from here: ztp.krakow.pl, mpk.krakow.pl, rozklady.mpk.krakow.pl, transitapp.com and krakow-future.eu are not in the list of allowed sites, with the web reader too. krakow.travel only says "less than an hour" |
| `pl-koscieliska`, `pl-koscieliska-breve`, `pl-stary-smokovec` | Line A15: four buses a day each way (from Zakopane to Koscieliska 9:38, 11:38, 17:53, 21:35; to Slovakia 5:09, 7:30, 13:24, 17:24) |
| `pl-chocholowska` | The park names a minibus stop at Siwa Polana, no timetable. A15 stops only at the crossroads |
| `pl-strazyska` | An hour on foot against 7 minutes by car. The app offers it already, because three trips go there |
| `pl-gubalowka` | Funicular: pkl.pl does not open, so its hours are not official. Offered already |

**`runs`, `runs_back`, `every_min`: nothing written, and it is right so.**
- `pl-bus-zakopane` (szwagropol.pl, read again, same hours as on 26 December): eleven daily buses to Zakopane, with holes of three hours and more in the afternoon (14:55, 18:20, 21:20). It has `book_ahead` `true`, and then `every_min` is refused. `runs` alone is not read there, only a note.
- majerbus.pl opens now: a second company on the same road and the same stations, 37 zloty, 13 buses every day to Krakow (4:30 to 20:05) and 13 to Zakopane (7:25 to 22:25), more on some days. Could go in the `text` one day.
- `pl-bus-koscieliska`, `pl-bus-stary-smokovec`: four a day, holes of hours. `pl-bus-szczawnica-cracovia`: one a day. `pl-bus-zakopane-szczawnica`: a change, and line A33 has three buses a day at weekends. Taxis: no timetable. `pl-bus-tyniec`: not read, see above.
- `pl-treno-aeroporto` has `runs` and no `every_min`: right, the app does not read it on the ride of the flight.

**Measured** on the ten trips, each in all its months (58 cases): places that can be asked for 202, now 848; with a new day found 69, now 656. Different places that find a day: 6, now 17.

**Found in the app, before publishing (`modifiche.js`, function `orari`):** 81 of the new proposals (never the first one) put the theatre, the walls or via Florianska before the mine and leave out the train there, 13 km. The place is more than 10 "minutes" from the station, so the app takes the drive to the mine for a walk. With 15 instead of 10 in `v[0][0] <= 10 && v[1][0] <= 10` they are 0, and still 656. Tried in a copy, not changed here. `prova-modifiche.js` does not see it.

**To read again:** bus 112 when its site opens; A15 and Szwagropol before June 2027 (Szwagropol also after 10 January); hours of the mine.

## 26 December 2026, night: two more trips, places already here

| Route | Days | Months | Effort, wildness | Cost per day for 2 |
|---|---|---|---|---|
| `pl-valli-e-dunajec`, "Tre valli dei Tatra e un fiume" | 11 | June to October | 3, 3 | 70; 75 in July and August |
| `pl-re-sale-legno`, "Re, sale e case di legno" | 8 | November to March | 1, 1 | 75; 80 in December |

- **Valleys and river:** the days of `pl-cracovia-valli-tatra` up to the Chochołowska, then those of `pl-cracovia-tatra-pieniny` in Szczawnica. Two long days in a row (14 and 15 km), then the bus and the rafts: the plan B of the second says to stay in town when legs are tired.
- **Cold season:** the first trip with November. Gubałówka is not in it, because it is ready for December to March only. No cemetery: its price is not known. The mine is optional, and is also the cover, because the other covers show green trees.
- No new page was opened: hours and prices to read again are the same as for the other trips (Szwagropol after 10 January 2027, A33, rafts).

## 26 December 2026: five days with one valley, online since the same day

`pl-zakopane-valle`, "Zakopane e la valle Kościeliska": 5 days without a car, June to October, effort 3, wildness 2, 70 to 75 euros a day. Nights: Kraków, Zakopane twice, Kraków. Only places that were already here.

- **Order of the days:** a full day in Kraków comes second and the bus leaves at 18:20, so that a landing in the night of day 1 still works. The way back is at 11:25 on day 4, so that a flight at 05:00 on day 5 leaves a night. Do not move them earlier or later: `prova-voli.js` fails.
- **Bus hours of `pl-bus-zakopane` read again** on szwagropol.pl on 26 December 2026, page of the timetable. Every day from Kraków: 06:10, 06:55, 07:40, 08:15, 09:40, 10:50, 12:50, 14:10, 14:55, 18:20, 21:20. Every day from Zakopane: 06:15, 07:25, 09:15, 09:45, 10:50, 11:25, 14:35, 16:15, 17:05, 18:00, 18:55, 20:50. Other runs only on some days. The text of the link names 10:50, 18:20 and 11:25. **Read them again before June 2027:** the page does not say until when they hold. The site opens with the web reader and not with `curl` from here.

## 26 December 2026: ten winter days without a car, online since the same day

34 ready places, 12 drafts, 12 links, 7 routes.

| Route | Days | Months | Effort, wildness | Cost per day for 2: December, other months |
|---|---|---|---|---|
| `pl-cracovia-dunajec-inverno`, Kraków, Zakopane and the river in winter | 10 | December to March | 2, 2 | 80 (77.9), 75 (72.9) |

1 arrival, square. 2 St Florian's Gate, Wawel, river. 3 salt mine (optional). 4 bus 10:50 to Zakopane, Krupówki. 5 wooden houses. 6 market, Gubałówka by funicular. 7 buses to Szczawnica (9:45, 11:39), the village. 8 flat road along the Dunajec (optional). 9 bus 11:05 to Kraków, university courtyard, safety night. 10 Kazimierz, flight.

**Why wildness 2:** five nights of nine are in the city and no day goes far from houses. With 3 it would answer 3 people more; it would not be true.

**Avalanches.** No mountain trail. The mountains are seen from Gubałówka, a hill on the other side of the town. **For the lead chat:** the Droga pod Reglami (flat road at the edge of the park, under the Giewont) is praised everywhere as a winter walk, but it is a marked trail and no official page that we read speaks of avalanches there. It stays a draft, `pl-droga-reglami`, in `waiting` on day 6.

**Changed in places already online:** `pl-szczawnica` and `pl-riva-dunajec` are open from December to March too; the texts of the river walk (block, chapter, mission) are now true in every season; the two buses of Szczawnica run in winter too, with their closed dates: Zakopane to Szczawnica not on 25 December, 1 January and Easter Sunday; Szczawnica to Kraków not on 24 and 25 December and Easter Sunday. `pl-gubalowka` is ready, for December to March only, and is no longer in `waiting` in the other routes.

**Known only from web search, the page does not open from here** (the text says so): price and hours of the funicular (pkl.pl): 55 zloty return at the desk from 19 December to the end of February, 49 online, 44 online in March; about 9:00 to 20:00. The road along the Dunajec: open all year, but nobody says if it is cleared of snow.

**To read again:** Szwagropol after 10 January 2027; funicular hours after 25 March 2027.

**Photo:** `gubalowka` is now a winter one by konrad dobosz (Unsplash; the page names Gubałówka, 17 March 2025), cut to show the peaks above the title. It is the cover. Szczawnica and the river have no snow in their photos: no free winter photo was found (Unsplash; Wikimedia answered 429 and was left alone).

**Answers with no trip, without a car** (every month, 4 to 14 days, three budgets, three climates, wildness 1, 3, 5, effort 1 to 4: 14,256): from 664 to 535. Cold winter ones from 134 to 14, all with a low budget and 8 or 14 days. At 10 days no cold winter answer is empty any more.

**Tests:** `build.ps1` nothing refused; `prova-costi` 23 of 23; `prova-vecchi` 4 of 4; `prova-voli` 228 of 228; `prova-google` and `prova-pagine` without a NO; `prova-abbina` 34 of 35 and `prova-componi` 248 of 249, with the two failures known before (`lista > 50`, `es-bus-creste`). Seen at 390x844.

## 26 December 2026: two longer trips without a car, online since the same day

33 ready places, 12 drafts, 12 links, 6 routes, 3 bases (new: Szczawnica). All `researched`.

| Route | Days | Months | Effort, wildness | Cost per day for 2: July and August, other months |
|---|---|---|---|---|
| `pl-cracovia-zattere-dunajec`, Kraków, Zakopane and the rafts | 10 | May to October | 2, 2 | 80 (79.81), 75 (74.86) |
| `pl-cracovia-tatra-pieniny`, Kraków, the Tatra and the Dunajec | 13 | June to September | 2, 3 | 80 (80.52), 75 (75.56) |

Both also serve effort 1: the places of effort 2 are optional, or at most two and the app takes them out.

**10 days.** 1 arrival, square. 2 St Florian's Gate, Wawel, river. 3 salt mine. 4 bus to Zakopane. 5 wooden houses. 6 bus to Szczawnica. 7 rafts. 8 flat walk along the river (optional). 9 bus to Kraków. 10 Kazimierz, flight.
**13 days.** 1 to 4 the same. 5 Strążyska valley, wooden church, Villa Koliba. 6 short Kościeliska by bus, market. 7 Slovak side: Starý Smokovec, funicular, waterfalls (optional). 8 bus to Szczawnica. 9 rafts. 10 walk along the river (optional). 11 bus to Kraków. 12 Tyniec abbey. 13 Kazimierz, flight.

**Why 13 and not 14.** 14 days is possible (one more quiet day in Zakopane, the wooden houses) and was measured. A route also answers one day more and one day less: 13 fills 12, 13 and 14; 14 leaves 12 empty as it was.

**Why the order Zakopane, Szczawnica, Kraków.** In this direction every ride leaves at the same hour every day of the week. The other way line A33 changes at the weekend.

**No cemetery on day 5 of the long route:** its price is not known, and with an unknown price the app uses the exact cost, 80.52, over the 80 of "low". Villa Koliba from the street is free and on the same street. With 80.52 the route is "low" only because the app rounds to 5.

**Answers with no trip, without a car, before and after** (of 36 for each cell: 3 climates, 3 levels of wildness, 4 of effort; low / middle / high budget):

| Month | 9 days | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|
| June | 3/0/0, now 0/0/0 | 3/1/0, now 0/1/0 | 1/1/0, now 1/1/0 | 3/3/6, now 0/2/3 | 13/3/1, now 0/0/0 | 15/3/0, now 0/0/0 |
| July | 12/4/0, now 0/2/0 | 27/6/0, now 0/4/0 | 25/2/0, now 4/2/0 | 27/6/12, now 0/4/6 | 36/26/4, now 0/0/0 | 36/20/0, now 0/8/0 |
| August | 12/3/0, now 0/1/0 | 27/2/0, now 0/1/0 | 25/12/0, now 3/4/0 | 27/15/18, now 0/4/4 | 36/26/14, now 0/0/0 | 36/22/12, now 0/4/4 |
| September | 3/0/0, now 0/0/0 | 3/1/0, now 0/1/0 | 1/1/0, now 1/1/0 | 3/3/6, now 0/2/3 | 13/13/15, now 0/0/0 | 15/15/18, now 0/4/4 |

The whole year, 4 to 14 days: without a car from 1,491 to 858 of 14,256; all answers from 239 to 214. What is left at 11 days: people who want effort 3 or 4.

**Read on the pages of the operators, 26 December 2026** (addresses in `sources`): Szwagropol Kraków–Szczawnica (Szczawnica 11:05, Kraków 13:25, 39 zloty) and Zakopane–Nowy Targ (9:45 to 10:20, 11 zloty); Koleje Małopolskie A33 (Nowy Targ 11:39, Szczawnica 12:53, 14 zloty) and A15 (Zakopane 9:38 to Kościeliska 9:56, back 13:05, 7 zloty; Zakopane 7:30 to Starý Smokovec 8:49, back 16:35, 18 zloty). The fares are in the 2027 price tables, PDF. krakow.travel: Tyniec, church 6:30 to 21:30, free.

**To read again before summer 2027:** A15 and A33 (valid from 1 January 2027), Szwagropol (until 10 January), raft prices and hours for 2027.

**Known only from web search, the page does not open from this network:**

| What | What the text says |
|---|---|
| Rafts (flisacy.pl, pkl.pl): 117 and 111 zloty, bus 21, hours, every 40 minutes, about 2h15 | Prices to check on the site; phone in the morning |
| Pump room in Szczawnica: hours written in 2021 | Said in the warning |
| Pieniny road: about 4 km to the border. One page says 40 minutes, others more | 8 km and 2 hours there and back |
| Funicular to Hrebienok: "from 17 €" on the selling page; the summer price was not found | Said in the price note. Hours of 2026 |
| Waterfall loop: 4 km, 1h15 (tatry.sk). Mountain rescue in Slovakia can cost money (tatry.sk) | Said. hzs.sk still closed: no Slovak rescue number, only 112 |
| Bus 112 to Tyniec: 6 zloty, every 30 or 40 minutes | "Not read on the official site". So no `every_min` |
| Beds in Szczawnica: two guesthouses, their own sites, 230 to 270 zloty for two | `bed` 54 and 61 €: weak, two pages only |

**Our estimates, said as such:** 4 hours for the rafts with the bus; 3 hours for the short Kościeliska (4.1 km to Polana Pisana, mapa-turystyczna.pl); 1 hour for bus 112. **Our positions, with OSRM:** the raft bus stop (street Zawodzie, by the Palenica chairlift), the start of the river walk, Starý Smokovec, Tyniec. Corpus Christi 2027 is 27 May: counted from Easter, no page read; the rafts are closed that day.

**Left out:** Niedzica castle (almost no bus on Sundays), Gubałówka (summer price and hours not clear, still a draft though the validator calls it complete), Chochołów (bus A15 stops there, but no photo), Tarnów, Lanckorona, Bochnia and Ojców (they would be day trips from Kraków, filler here).

**Photos:** five from Unsplash, licence read on each page through the web reader, all looked at: Katarzyna Pe (rafts, cover of the 10 days), Daniel (Szczawnica in the fog; the river in the gorge, against the light, shadows made lighter by us: the page says "Szczawnica", not the name of the road), Gabriela Slovak (church of Starý Smokovec: no picture of the waterfalls), Kamil Molendys (Tyniec, cover of the 13 days). The short Kościeliska uses the photo of the long one. Wikimedia answered 429 twice: stopped. Spare, seen only small: `cpiQJqImqV8` (Ornak hut), `N7vwr_E6WM0` (Szczawnica at dusk), `w2RAt48Hw0E` (crag), `hhUgRWeQs5c` and `fik-pHeyw2E` (Niedzica), `73MPp7Tu9Cc` (Ždiar).

**Tests, 26 December 2026:** `build.ps1` with nothing refused; `prova-componi` 246 of 246; `prova-abbina` 35 of 35; `prova-costi` 23 of 23; `prova-vecchi` 4 of 4; `prova-pagine` 100 of 100; `prova-voli '^pl'` 220 of 221. The one that fails is about Iceland ("una tappa chiusa nel suo giorno", `strumenti/prova-voli.js:472`, 16 cases of `is-reykjavik-senza-auto`) and fails in the same way on 712eb2f, before this work. The two routes opened at 390x844, every day, the map, "Scopri" and "Info", also with effort 1: no error, nothing wider than the screen. Not looked at: a real phone, the PDF, dark mode, the live map.

---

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

## Opening hours in `open`, 29 December 2026

- `pl-wieliczka` 09:00-14:00: the official page of the Tourist Route, read on 29 December 2026, says "open from 09:00 am to 05:00 pm". The visit with the museum is 3 hours. Another official page says that the hours depend on the day: the ticket decides. The trips go at 10:00.
- **Left empty:** `pl-sukiennice` (each stall has its own hours; search results say 10-18 or 10-20) and `pl-sant-adalberto` (krakow.travel, read again: only the museum below, June to September, Monday to Saturday 10-16).

## Read again as a traveller, 31 December 2026

All 12 routes, day by day, computed with the code of the app on every start date from January 2027. No day, night, title or id moved.

**Corrected**
- **Salt mine: closed also on 1 January, Easter Sunday, 1 November and 24 December** (we had only 25 December). Source: the mine's own visiting rules, in force since 1 January 2026, PDF on api.kopalnia.pl. The app now swaps two days, or says that it is not possible. The texts of Christmas, New Year, Easter and 1 November say it too. **To read again with the rules of 2027.**
- 24 December is a public holiday since 2025 (pit.pl): shops shut for three days. Now said, with a line the day before. The same line for the May bridge: in 2027 the 2nd is a Sunday, three days without shops. New period: Corpus Christi, 27 May 2027.
- Funicular to Hrebienok: in June 8:00-18:30, not from 7:00 (timetable of the operator for 2026, vt.sk, PDF).
- Strążyska: the visit starts by 11:00 (was 13:00), because the storms of June and July come around midday and there is an hour of road to walk back. Our choice.
- `pl-zakopane-valle`, day 3: the plan B spoke of seeing the Strążyska "again", but this trip never goes there.
- Walls: ticket 22 zloty, like the Barbican (it said 18).

**Looked at, right as it is:** nothing ends in the dark but squares, the train and a church; winter trips stay off the trails and end before April; October trips end before the rafts stop; returns from the valleys; nights before the flight. **Slovak trails above the huts:** the closing now ends on 31 May, not 15 June (teraz.sk, 31 May 2026); our loop is below the huts and starts in June. The stretch Hrebienok-Rainerova chata, shut since 2023, is open again since 1 August 2026 (TASR, seen in a search). A page about a damaged funicular is of April 2022: not used. Auschwitz is in no route.

**Not read:** the mine's page with the hours of each day; krakow.pl (refused by the network); maintenance days of the funicular in 2027 (the page of the operator answers 404).

**Proposal:** a date for the Polish winter school holidays when an official page opens.
