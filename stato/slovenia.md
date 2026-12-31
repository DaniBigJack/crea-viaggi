# Slovenia (`slovenia`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Slovenia without a car: three routes, online since 28 December 2026

18 ready places with photo, 8 drafts, 11 rides, 3 routes (2 with a variant), 18 book chapters, 22 quiz questions, 25 facts, 23 missions, 14 drawings of its own. Everything is `researched`. Published with Daniele's yes.

| Route | Days | Months | Effort | Cost per day, two people (other months / July and August) | One person alone |
|---|---|---|---|---|---|
| `si-lubiana-e-bled`: three nights in Ljubljana, Bled, Škofja Loka | 4 | all | 2 | 90 / 105 | 120 / 155 |
| `si-bohinj-a-piedi`: Ljubljana, four nights in Bohinj | 7 | April to October | 3 | 90 / 105 | 120 / 150 |
| `si-monti-grotte-e-mare`: Postojna, Bohinj, Piran | 10 | April to October | 3 | 95 / 105 | 125 / 155 |

Variant `aeroporto-lubiana` of the first two: in and out from the airport of Ljubljana. The table is for Trieste. The 7 and 10 day routes count the Vogel cable car (35 euros), which is optional.

**No route is under 80 euros a day.** The beds and the food alone are most of it. Nothing was taken out to reach the low band.

**Answers with no trip** (29,700 answers, today's catalogue without and with Slovenia): 28 and 28 for everybody; 101 and 98 for who wants no car. The gaps had already been closed by the destinations published before. Slovenia adds choice, it closes almost no gap.

## Decided

- **Trieste is the airport.** No sure direct flight from Italy to Ljubljana was found.
- **The 10 day route ends in Ljubljana, not in Trieste.** From Piran to the airport there are three rides, the bus from Koper to Trieste does not run on Sundays, and a morning flight does not work (`prova-voli` found it).
- **Beds in Bohinj, not in Bled**: private rooms from about 50 euros.
- **The hours of the rides** were read on arriva.si for weekdays, Saturdays and Sundays of January, April, July and September 2027. Exceptions, said in the text: Trieste airport-Ljubljana (not read), Ljubljana-Piran and Ljubljana-Postojna (they change with the day).
- **Three places went back to the drafts, because no photo of that very place could be opened: `si-castello-loka`, `si-vogar`, `si-mura-piran`.** Only the photo is missing. Their chapters, quiz questions, facts and missions are in commit 0c96164: take them back from there.
- **Day 4 of the 7 day route was Vogar on foot and is now Vogel by cable car**, the same day as in the 10 day route. Vogel is optional, May to September; in April and October the app uses its alternative, Vogar on foot, described in words. In 2026 the cable car was closed from 7 to 28 April and from 21 September. When Vogar has a photo, the lead or the owner may prefer the old day.
- **The order of the 4 day route was changed for the flights** (`prova-voli`, every hour of landing and take-off): Bled on day 2, Škofja Loka and the castle of Ljubljana on day 3 with Tivoli park before the bus, the market on the last day. The cover is the castle of Ljubljana. With Tivoli on the last day, a flight at 12:00 in March, April and September gave a visit at 6:35, in the dark. The market is closed on Sundays: `plan_b` says what to do.
- **The 4 day route holds in winter**: both castles are open all year. In January the Bled day ends in the dark.
- **`car_free` is empty on nine ready places** (Bled lake and castle, Osojnica, Vintgar, Škofja Loka, Savica, Vogel, Postojna, Strunjan). They are reached with a ride that is longer than the minutes of `tempi.json` or does not run all day, so not `true`; eight are visited by a trip without a car, so not `false`; for Osojnica we do not know. `true` on Škofja Loka was tried: the app dropped the bus.
- The 7 day route has the climate of Bohinj: April and October are cold there for the app.
- Not used: Kranjska Gora and the Soča valley (mountain buses only in summer), Škocjan (see the drafts).

## Closed or not running outside the summer

| What | When it runs |
|---|---|
| Vintgar gorge | 2026: 3 April to 1 November |
| Boat of Bohinj | 2026: 4 April to 1 November |
| Mostnica gorge, ticket | 1 April to 30 November; closed with snow |
| Vogel cable car | see above |
| Savica | open in the hours read, August to December 2026; closed with heavy rain |
| Bled Bus (Pokljuka) | 1 June to 30 September |
| Municipal buses of Bohinj, bus to Savica | summer, a few lines until autumn |

## How the facts were read

**Pages opened and read here:** bled.si, bohinj.si (boat, Savica, Mostnica, transport), ljubljanskigrad.si, visitljubljana.com, postojnska-jama.eu, ap-ljubljana.si, arriva.si (timetables and prices of each line, Koper-Trieste, Piran city buses), the home page of vintgar.si, viaggiaresicuri.it. **Through a web search only:** everything else. Prices, hours, closing days and bus times were compared a second time on 26 December 2026. On 28 December arriva.si, ap-ljubljana.si and postojnska-jama.eu could no longer be opened (network), so nothing on them was read again.

arriva.si answers for one day at a time: `/en/timetables/?departure=…&departure_id=…&destination=…&destination_id=…&trip_date=dd.mm.yyyy`. Ids: Ljubljana 138922, Bled 137171, Piran 136642, Postojna 139821, Škofja Loka 136679, Brnik airport 165195. Not found: Bohinj.

| Weak or not verified | What we wrote |
|---|---|
| **Bus Trieste airport-Ljubljana** | 22 euros, from Nomago's page (from 20) and comparison sites. **The hours were not read, and 14:30 and 12:30 in the programme are only indicative: the text says "Da verificare".** Comparison sites, seen through a search, disagree: from the airport 12:20, 13:16, 13:45, 14:00, 14:15 and evening; from Ljubljana 5:00, 8:15, 9:15, 11:30, 13:10; about 1h20 to 1h45. There is also a direct train (airport 18:28 to 22:03; Ljubljana 5:38 to 9:20), page of the railways seen through a search, days of running not confirmed; until 14 March 2027 buses replace trains between Ljubljana and Logatec |
| **Beds and food** | Weak, see `strumenti/prezzi.json`. First thing to read: the price list 2027 of Bohinj, tdbohinj.si, `CENIK_27_ANG.pdf` |
| Bus Ljubljana-Bohinj | Hours from the bus station's page of 26 December, the notice of Arriva (minute 55) and the lists of Bled. Price from the official scale by distance |
| Postojna at weekends | Arriva has only 9:30 and back 19:15. All companies: 21 departures Monday to Friday, 7 on Saturday, 14 on Sunday (seen through a search, 28 December); their hours were not read. The text says it |
| Trains | potniski.sz.si answers 403: no route uses a train; the one from Trieste airport is only named in a warning |
| Vintgar hours and price, Bled castle, Škofja Loka museum, Piran walls, Vogel prices | Official pages, seen through the search |
| Bus Piran-Strunjan | The timetable on arriva.si says 2019 |
| Hut of Vogar | Opening not known: the text says to carry lunch |
| Savica on foot | 9 km is our estimate |
| Climate of Bohinj | 1981-2010, the station of Bohinjska Češnjica |
| Positions | Placed by us, checked with OSRM; no `board` on the rides |
| Dates of 2027 for gorge, boat and cable car | Not published yet: all are those of 2026 |

**Drafts:** only the photo is missing for `si-castello-loka`, `si-vogar`, `si-mura-piran`. For the others also: `si-biblioteca` (hours, price), `si-isola-bled` (price of the church), `si-skocjan` (how to get there from Divača: the shuttle has timetables only until 2020), `si-saline`, `si-pokljuka` (a second source for a walk).

## Photos

18 photos, all looked at one by one, with author and licence in `foto.json`. 11 are from 26 December; 7 are from Unsplash, 28 December: Bled castle, Vintgar, Savica, Mostnica, Postojna, Piran, Strunjan. The Unsplash page names the place for each. Strunjan shows the cliff from above; the page does not name Moon Bay.

**Not found on Unsplash, do not search again:** castle of Škofja Loka, Vogar, walls of Piran.
**To open from a network that can** (names seen, pictures not seen):
- Walls: Commons `Piran_city_walls_battlement-0820.jpg` (Isiwal, CC BY-SA 4.0), `Piransko_obzidje_01…16.jpg`.
- Castle of Loka: Commons `Loka_Castle_2024.jpg`, `View_of_Loka_Castle_from_Hribec.jpg`; Flickr 53340893779, 54046904959.
- Vogar: Commons `Vogar.jpg`, `Vogar_Bohinjsko_Jezero_Raskovec.jpg`, `DJP_Bohinj_VOGAR.jpg`; Flickr 29086097320, 29086098540, 29339867946.

## Tests, 28 December 2026

| Test | Result |
|---|---|
| `build.ps1`, `valida.ps1` | Slovenia OK. Notes left: Savica is a long walk; Vogel closed in April and October (alternative used); 8 drafts; `before_min` of the two airports not known |
| `prova-voli` `^si-` | 242 of 242. The first run gave 238: that is why the 4 day route changed |
| `prova-voli`, the other destinations in five groups | 260, 266, 264, 249, 266: all passed. Run just before the last change to the 4 day route, which touches only Slovenia |
| `prova-abbina`, `prova-componi`, `prova-costi`, `prova-spese`, `prova-salvati`, `prova-ritardo`, `prova-privacy`, `prova-vecchi` | 35, 273, 23, 40, 86, 37, 46, 5: all passed |
| `prova-scambi`, `prova-controlla`, `prova-modifiche`, `prova-giorni`, `prova-parole`, `prova-google`, `prova-trasloco` | passed |
| `prova-pagine`, alone, Chromium | 122 of 122 |
| The three trips in the app | proposals, trip page and one created trip each, at 390, 320 and 1440 px, light and dark: 54 screens with no error, broken picture or side overflow; 13 of them looked at by eye, and the programmes of all three read |

Not tried: a real phone, Safari. A 4 day trip that leaves on a Sunday has only the bus on the last day: the app says that the market is closed.

## What to read again, and when

| What | When |
|---|---|
| Hours of the bus Trieste airport-Ljubljana, on the site of a company that runs it; then remove "Da verificare" | before publishing if possible, else at the first chance |
| Hours Ljubljana-Postojna of Saturday and Sunday | the same |
| Photos of the three places above | the same |
| Trains, after the works at Logatec | after 14 March 2027 |
| Dates and prices 2027 of Vintgar, boat of Bohinj, Mostnica, Savica, Vogel, Bled Bus | March and April 2027 |
| Price list 2027 of the beds of Bohinj | March 2027 |
| Bus Piran-Strunjan (the timetable read says 2019) | April 2027 |

A 14 day route is not made: Slovenia alone does not fill it well by bus.

**Closed to this network or refused, not got around:** potniski.sz.si (403), vogel.si, promet.bohinj.si, tdbohinj.si, blejski-grad.si, loski-muzej.si, park-skocjanske-jame.si, portoroz.si, kpss.si, dujpp.si, gov.si, meteo.arso.gov.si, nuk.uni-lj.si, triesteairport.it, thumb.wikimedia.org. vintgar.si, nomago.si and some pages of bohinj.si showed a robot check after the first pages: left alone. The search form of ap-ljubljana.si refuses programs; its public pages for each line open.

**28 December 2026, also closed to the network:** arriva.si, ap-ljubljana.si, postojnska-jama.eu, goopti.com, flixbus, rome2rio.com, www.flickr.com, thumb.wikimedia.org. **Wikimedia:** 429 after two scripts of ours ran at the same time; later `upload.wikimedia.org` answered 429 "does not comply with our robot policy" (it wants a contact in the program's name, which we do not give). Left alone.

## Facts that said "da verificare", 30 December 2026 (facts chat)

- Trieste airport-Ljubljana bus hours: triesteairport.it/en/autobus/ and Nomago's page show no timetable (search tool only). Unchanged.

## Read again as a traveller, 30 December 2026 (re-reading chat A)

All 3 routes and the 2 variants, on every start date of 2027.

**Corrected**
- **Vogel cable car: closed since 21 September 2026, works late, no reopening date** (promet.bohinj.si, updated 29 December, and vogel.si, both read today). Said in the warning of `si-vogel` and in "Buono a sapersi" from April to October. The days hold: the alternative is Vogar on foot. **Read vogel.si again in February and April 2027**; when it runs, write the old sentence again.
- Market of Ljubljana: closed on public holidays, but the app did not know which. Now `closed_dates`; when possible it moves the visit. Easter Monday is only that of 2027: add 2028.
- Postojna on weekdays: the Arriva bus at 10:30 arrives too late for the visit at 12 (half an hour before, 20 minutes on foot). The `plan_b` says 8:30, and that at weekends Arriva comes back only at 19:15.
- First days of April: the boat of Bohinj may not run yet (4 April in 2026; the page says "back in April 2027"): by bus. Snow may still lie at Vogar and, in May, above the Vogel: ask. These two are caution, no page gives dates.
- The day of Vintgar has a ticket with day and hour: the swap for the weather now says it.

**Looked at, right:** hours of the bus to Piran (14:10 is the weekend one, on weekdays people wait: the safe choice), castles in winter, last boats, dark in January.

**Only a proposal:** Postojna at 13:00 instead of 12:00 would fit both the 10:30 bus of weekdays and the 9:30 of weekends, if that visit exists in all months.
