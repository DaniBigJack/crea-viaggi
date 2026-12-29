# Azzorre: São Miguel, Pico e Faial (`azzorre`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Online since 28 December 2026, after the owner's look (written on 26 December 2026)

**19 places with photo, 11 drafts, 2 rides, 5 routes by hire car, map, driving times, 12 drawings, climate, beds, prices, holidays, suitcase, phrases, story book (19 chapters), games.** Ids start with `az-`; the flight test is `node strumenti/prova-voli.js '^az-'`.

**Why the Azores:** on main 93db341, on all 29,700 answers, only 29 were empty, so the count was about who gets a better trip. With these five routes the Azores are among the proposals in 5,492 answers and first in 892; answers with fewer than three proposals went from 1,724 to 1,551.

| Route | Days | Airports | Nights | Months | Effort, wildness | Two people, a day each (April; July) |
|---|---|---|---|---|---|---|
| `az-sao-miguel-cinque` | 5 | PDL | Ponta Delgada 4 | all | 1, 3 | 95; 120 |
| `az-sao-miguel-calma` | 8 | PDL | Ponta Delgada 3, Furnas 3, Ponta Delgada 1 | all | 2, 4 | 100; 125 |
| `az-pico-faial` | 7 | HOR to PIX | Horta 3, Madalena 3 | March to November | 2, 5 | 105; 135 |
| `az-tre-isole` | 11 | PDL to HOR | Ponta Delgada 4, Madalena 3, Horta 3 | March to November | 2, 4 | 110; 140 |
| `az-grande-traversata` | 14 | PDL to HOR | Ponta Delgada 2, Furnas 3, Ponta Delgada 1, Madalena 4, Horta 3 | April to October | 3, 4 | 110; 140 |

**Choices**
- The flight between islands and the ferry are never on the day of the flight home. No car ferry: another car on each island (`new_car`).
- The climb of Pico and the whales are `optional`, with a true alternative. Outside their months the app uses the alternative.
- Flights PDL-PIX have no fixed hour: `at` 10:00 is a place in the day, the text says to choose when buying.
- `tempi.json` counts the Horta-Madalena ferry as a road (34 minutes): it is the server's map. No route drives there.

**Prices:** hire car, average of the low and high season prices of a local magazine plus its price for full insurance (travel-azores.com), next to five guides that are cheaper. Beds: averages of guides, some in dollars. Flight between islands 70 euros: average of two guides (45 to 120). Fuel 1.834 from 1 December 2026.

**Photos: all from Unsplash, free licence, each page read with the web reader and each picture looked at.** The page names the place for all but four, where it names the town or the island and the picture leaves no doubt: `porto-pim` (page: Horta), `madalena` (page: Pico Island, Mount Pico; the rock is the islet in front of Madalena), `altopiano` (page: Ilha do Pico, Pico Mountain), `balene` (page: Faial, whale watching).

Pages that do **not** name the place, so not used: Lagoa do Fogo ypL_ODqfiSY, zzTtS8u0Xr0, c3JBTZ-OnzY, fASaLwOrxic, NBvD2GAMlrE; Mosteiros 8aH-PjIabHE; Santa Iria oqKImcQUjeM, 8ikze7KugY0; Arnel aUiMaFHM7Pk; Sossego 8ZfgL4PQP2Q; Dona Beija z2d8HxTBdKw; Pico do Ferro R1T6l1WCgSI; Varadouro fnoMVxYxPYg. Not read yet: Ferraria tMo9ZkbnqMk, Boca do Inferno 2CFLSjXSDt0.

**Drafts that wait only for a photo:** `az-dona-beija`, `az-pico-ferro`. The others also need a fact: see `bozze.json`.

**How it was read.** The official sites (parquesnaturais.azores.gov.pt, trails.visitazores.com, turismo.azores.gov.pt, montanhapico.azores.gov.pt, ipma.pt) open only with the web reader, which allows about 100 pages an hour. Wikimedia answered 429 four times. Foreign ministry: the sheet `schede_paese/pdf/PRT.pdf`, of 18 August 2026.

**Doubts, and what to read again**

| What | When |
|---|---|
| Road of Lagoa do Fogo closed to cars, with a shuttle: 1 August to 30 September in 2026, and announced for the Easter school holidays of 2027. Dates of summer 2027 | March and June 2027 |
| Summer timetable of the Horta-Madalena ferry: only the winter one (until 8 February 2027) was read | April 2027 |
| Entrance to Capelinhos (about 10 euros) and parking or entrance at the fumaroles of the lake (about 3): from one guide | before summer |
| Gruta das Torres: the official page says open since 19 July 2026, another site says closed | before using it |
| Hours of flights PDL-PIX for summer 2027 | when they are on sale |
| Minutes to be at the three airports before take-off (`before_min`): no source found | when found |

## Trips without a car, part 1: the facts (29 December 2026)

**No trip is written yet, no file of the catalogue is changed.** `Page` = read on a page. `Search` = seen only in search results: **not to be used in the catalogue** until the page is read. In this session the web reader has the same list of allowed sites as the shell, and no site on the Azores is in it.

**In short:** it looks possible. São Miguel has buses every day, also on Sunday. **Pico and Faial are weak:** few buses, on Faial none on Sunday: there people walk, or take a taxi or a small tour.

**Old timetables are out of date.** Since 1 September 2026 one company runs all the buses of São Miguel, under the name AzoresBus (Search: byacores.com, Açoriano Oriental). Before there were three: Varela, Auto Viação Micaelense, Caetano Raposo e Pereiras. Every page older than September 2026 must be left aside. A union spoke of a strike from December 2026 (Search: rtp.pt).

| Stretch | What was found | |
|---|---|---|
| Ponta Delgada to Furnas | lines 110 (7:15, 15:15, every day, 1 h 30) and 318 (9:00, every day); one way back from Furnas at 17:21 at weekends | Search |
| Ponta Delgada to Sete Cidades | line 205: weekdays 8:25 to 18:50, 4 rides; Saturday 9:00, 16:20; Sunday 10:30, 17:59. Back on Saturday 9:00, 16:25, on Sunday 10:45, 18:05. **At weekends the ride out leaves almost nothing before the last one back** | Search |
| Ponta Delgada to Gorreana and Nordeste | line 105, stop "Maia (Chá Gorreana)" at 8:10; from the city 6:45, last 16:15, 2 h 20 to Nordeste | Search. Way back not known |
| Vila Franca, Ribeira Grande | lines exist, hours not found | – |
| Fares of São Miguel | single ticket by distance, on board; network ticket 1 day 7 €, 2 days 12, 3 days 16, 5 days 25 | Search |
| Lagoa do Fogo, Caldeira Velha | no bus. Half-day tour from Ponta Delgada with pickup: 53 € with the entrance of Caldeira Velha (Futurismo), 47.60 (@Azores), 47.70 (Picos de Aventura) | Search |
| Pico: Madalena to São Roque, to Lajes | two lines, 2 to 4 rides Monday to Saturday, one on Sunday; the official table of line 1 ended on 26 June 2026 | Search |
| Pico airport to Madalena | taxi about 15 € (February 2024) | Page: en.wikivoyage.org/wiki/Pico |
| Faial | "up to six times a day on weekdays, four on Saturday, not at all on Sundays", stop Avenida at the port | Page: en.wikivoyage.org/wiki/Faial |
| Horta to Capelinhos | 3 rides a day Monday to Saturday, 39 minutes; taxi 30 €, 40 return (table about two years old) | Search |
| Taxis | prices are fixed, not on a meter; the tourist offices have the list | Page: routard.com, transports aux Açores |
| Horta-Madalena, winter | 7:30, 10:45, 14:15, 17:15; back 8:15, 11:30, 15:00, 18:00 | in the catalogue since 26 December |

**The price: 65 euros a day is not true.** With the prices already here, bed (39 each) and food (36) make 75 before any ride. Estimate, two people: 13 days on three islands about 95 to 100, 5 days on São Miguel about 90. To be made again with real fares.

**What they would repair** (invented trips with the real climate, 29,700 answers without a car, today 629 with fewer than three trips and 20 with none; effort 2, wildness 4, 85 to 110 euros, all the same band):

| Trip | Months | Now have three | No longer empty |
|---|---|---|---|
| 13 days | April, May, October, November | 74 | 1 |
| 13 days | March to November | 117 | 1 |
| 13 days | all year | 129 | 1 |
| 5 days | all year | 65 | 6 |
| 8 days | all year | 33 | 0 |

**Proposed:** 13 days, March to November like `az-tre-isole` (in winter wind stops the ferry and the flights), then 5 days on São Miguel all year. Not the 8 days.
