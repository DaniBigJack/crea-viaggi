# Creta (`creta`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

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

## Opening hours of Fortezza and Arkadi, 28 December 2026

- `gr-arkadi`: `open` 09:00-16:30, from the hours already in the text (from 9:00, in October until 18:00). A web search shows the same hours for the monastery's own site (arkadimonastery.gr), but this network does not open it. The search also says that on Sundays the museum opens after the service: not checked.
- `gr-fortezza`: **no `open`, decided by the lead chat on 28 December 2026: hours that nobody could read stay unknown.** The text says about 8:30-20:00 and that the guides disagree; the shortest version, seen only in a web search, was 10-18. The pages of the city of Rethymno and of incrediblecrete.gr, opened on 28 December 2026, have no hours.
- The published days (Arkadi at 10:30) are inside.

## Opening hours in `open`, 29 December 2026

`gr-fortezza` stays empty: read again, the guides still disagree and the page of incrediblecrete.gr has no hours.
- **30 December 2026, hours chat:** `gr-fortezza` still empty: rethymno.gr opens, but we found no page with the hours of the fortress.

## Facts that said "da verificare", 30 December 2026 (facts chat)

- Bus fare to Archanes: ktelherlas.gr has only a ticket form. Unchanged.

## Read again as a traveller, 30 December 2026

The six routes, day by day, on every start date of 2027. Order of days, nights, titles and ids are the same.

**Corrected**
- `gr-archanes`: 2 hours, not 2.5. On Sunday the last bus back was at 18:00 (2026) and our visit ended at 18:15.
- `gr-sud-e-nord`, day 3: the `plan_b` said to wait for a bus back from Kritsa, but the table of September and October 2026 had none. Now the same taxi is agreed for the way back.
- `gr-elounda`: look at the hour of the bus back before getting on (three rides a day at weekends).

**Looked at, nothing to change:** Orthodox Easter, 1 May, 28 October, the Tuesday of Koules, the Wednesday of the museum. The new airport of Kastelli is announced for the end of 2028 (search of 30 December 2026): the texts on the airport of Heraklion hold for 2027.

**Only a proposal, for the app:** when a closing day moves Koules between Knossos and the museum (11:40), the app counts the minutes by car, but people go by city bus.
