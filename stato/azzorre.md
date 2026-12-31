# Azzorre: São Miguel, Pico e Faial (`azzorre`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Online since 28 December 2026, after the owner's look (written on 26 December 2026)

**19 places with photo, 11 drafts, 5 routes by hire car (rides and trips without a car: see below), map, driving times, 12 drawings, climate, beds, prices, holidays, suitcase, phrases, story book (19 chapters), games.** Ids start with `az-`; the flight test is `node strumenti/prova-voli.js '^az-'`.

**Why the Azores:** on main 93db341, on all 29,700 answers, only 29 were empty, so the count was about who gets a better trip. With these five routes the Azores are among the proposals in 5,492 answers and first in 892; answers with fewer than three proposals went from 1,724 to 1,551.

| Route | Days | Airports | Nights | Months | Effort, wildness | Two people, a day each (April; July) |
|---|---|---|---|---|---|---|
| `az-sao-miguel-cinque` | 5 | PDL | Ponta Delgada 4 | all | 1, 3 | 95; 120 |
| `az-sao-miguel-calma` | 8 | PDL | Ponta Delgada 3, Furnas 3, Ponta Delgada 1 | all | 2, 4 | 100; 125 |
| `az-pico-faial` | 7 | HOR to PIX | Horta 3, Madalena 3 | March to November | 2, 5 | 105; 135 |
| `az-tre-isole` | 11 | PDL to HOR | Ponta Delgada 4, Madalena 3, Horta 3 | March to November | 2, 4 | 110; 140 |
| `az-grande-traversata` | 14 | PDL to HOR | Ponta Delgada 2, Furnas 3, Ponta Delgada 1, Madalena 4, Horta 3 | May to September | 3, 4 | 110; 140 |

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

## Trips without a car (29 December 2026): what is true now

The table in "part 1" below is older: most of it came from search results. **These facts were read on pages**, and they win.

| Stretch | Hours and prices | Page |
|---|---|---|
| Ponta Delgada to Furnas | line 318 at 9:00 **every day** (10:28); also 13:45, 16:00 on weekdays, 15:00 at weekends; line 110 at 7:15 and 15:15 every day | official PDFs `azoresbus.pt/downloads/schedules/LINHA_318.pdf`, `LINHA_110.pdf` |
| Furnas to Ponta Delgada | line 110 at 9:10 and **17:10 every day**; 318 at 10:35, 16:20 on weekdays, 11:21, 17:21 on Saturday, Sunday and holidays | the same |
| Sete Cidades | weekdays 8:32, back 12:00 with a change at Várzea (not guaranteed); Saturday 7:15, back 16:25; Sunday 8:30, back 18:00. **No stop at Vista do Rei** | PDFs 205, 206, 208; azoresbus.app |
| Vila Franca | line 315, every day, 50 minutes | PDF 315 |
| Gorreana, Lagoa do Fogo, Caldeira Velha | no useful bus: only with a tour | PDFs; azoresbus.app |
| Fares of São Miguel | 1 day 7 €, 2 days 12, 3 days 16, 5 days 25. Price of the single ticket not published | azoresbus.app/guides/fares |
| Airport of São Miguel | **no bus stops there.** The catalogue spoke of a line 31: corrected | azoresbus.app/guides/airport-to-ponta-delgada |
| Half-day tours with pickup | Sete Cidades 50 + 3 € (from 8 years), Lagoa do Fogo 52.50 + 3.12 €, both all year; days and hours of departure not published | futurismo.pt |
| Pico | line 2 from Madalena at 10:00 Monday to Saturday, 9:15 on Sunday. **July and August have another timetable, not read** | downloads.utcpico.pt, `Linha_1.pdf`, `Linha_2.pdf` |
| Faial | line 3 towards Capelinhos: weekdays 12:45, 16:00 and later; Saturday 13:15 with no way back; Sunday nothing | byacores.com |
| Taxis | Madalena to airport 12 €; half day on Pico 70; Horta to airport 13.50 with bags; Horta to Capelinhos 30; Ponta Delgada to airport 13 | azoren-online.com and .info: a price list **without a date** |
| Ferry Madalena-Horta | hours read only from 29 December 2026 to 11 February 2027. For the other months the pages say only "all year, several a day, more from June to September" | byacores.com, azoren-online.info |

**`az-tre-isole-senza-auto`**, "Tre isole senza guidare", 13 days, PDL to HOR, March to November, effort 2, wildness 4. Nights: Ponta Delgada 3, Furnas 2, Ponta Delgada 1, Madalena 3, Horta 3. Two people: 100 to 105 euros a day each, 120 from June to August. Out of the count: the taxi to the vineyards (price not found).

- It starts on any weekday. The only buses it needs are 9:00 to Furnas (every day) and the one back (two hours to choose from, and 17:10 every day). On Pico and Faial: taxi.
- The day of the ferry has nothing booked and no hour for the boat: a visit in Madalena before, one in Horta after. The text says that only the winter hours have been read. Three nights in Horta stay between the ferry and the flight home.
- The two tours have no `at`: the hour of departure is not published, and so a late landing never loses the tour of day 2.
- `prices.local` 1.20 = two rides of the minibus of Horta. All the other rides are in the stops.

**`az-sao-miguel-senza-auto`**, "Laghi e vulcani senza guidare", 5 days, PDL, all year, effort 2, wildness 4. Four nights in Ponta Delgada: tour of Lagoa do Fogo and the town, Furnas and back by bus, tour of Sete Cidades. The long visit of Sete Cidades is not on day 2, because who lands at four in the morning would arrive there in the dark in January. Furnas is never the last evening: the bus arrives at about 19:00, too late for who flies at dawn (the flight test asks it). Two people: 95 euros a day each, 105 from June to August. All its rides have a price.

- To Furnas at 9:00, back at 17:10 with line 110, both every day of the week (`az-bus-furnas-sera`, inside the day ticket). After it only 17:21 at weekends: the text says so, with the price of a taxi (about 35 euros).
- The day ticket is sold at a counter that is closed on Saturday afternoon and Sunday; the price of a single ticket is not published.

**Measure, both trips:** answers without a car (29,700) with fewer than three trips 629 to 476, with none 20 to 14 (13 days alone: 541 and 20).

**Caldeira Velha is closed** since 5 December 2026 for storm damage; "reopening is expected in early April 2027" (notice on futurismo.pt). The lead chat corrected the block (`closed_dates` until 31 March 2027 and the warning). Here only the ride `az-giro-lagoa-fogo` speaks of it. **Read it again at the end of March 2027.**

**To read again:** ferry hours for spring and summer 2027: **ask to open atlanticoline.pt in April 2027**, no other allowed page has them; bus hours of Pico for July and August (June); taxi prices with a date; the price of the taxi to Porto do Calhau; if the entrance of Caldeira Velha is in the tour of 52.50 €.

## Trips without a car, part 1: the first search (29 December 2026, older)

`Page` = read on a page. `Search` = seen only in search results: **not to be used in the catalogue** until the page is read. In this session the web reader has the same list of allowed sites as the shell, and no site on the Azores is in it.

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

## Rain plans, 30 December 2026

Criação Velha (`az-grande-traversata`, day 8): rain added to the `plan_b`. Indoors: the cellars and the wine museum of Madalena, already named in two other routes; hours not read. parquesnaturais.azores.gov.pt (Gruta das Torres) answers 403, museus.azores.gov.pt resets the connection, the site of the Pico museum did not open.

## Facts that said "da verificare", 30 December 2026 (facts chat)

- Found: Furnas fumaroles 3 euros, under 12 free (cm-povoacao.pt, page of the Lagoa das Furnas). Text only, the price was already counted. Taxi of the vineyards: not looked for, no official fare.

## Read again as a traveller, 30 December 2026 (re-reading chat A)

All 7 routes, on every start date of 2027.

**Corrected**
- Whales, last full day of `az-tre-isole` and `az-grande-traversata`: the `plan_b` said "swap with tomorrow", but tomorrow is the flight home (in `az-pico-faial` the ferry). Now it says to look at the forecast on arrival at Horta and swap with Capelinhos.
- Fog at Lagoa do Fogo (4 routes): the `plan_b` moved the bath of Caldeira Velha, which has a booked turn, and until 31 March is closed. Now: wait at Ribeira Grande, go up again after the bath. With the road closed: free car park at Caldeira Velha, shuttle, about an hour.
- Shuttle: it runs also in the school holidays of Easter 2027, 9 to 18 (byacores.com/lagoa-fogo, read today; exact dates not published). The note was shown only in August and September: now also in March and April.
- Museums sent to when shut: whale factory of Porto Pim, closed on Saturday and Sunday (explorefaialisland.com; a 2018 leaflet of the parks says Monday to Friday in winter), wine museum of Madalena, closed on Monday (byacores.com/museu-do-vinho-pico).
- Without a car: "swap with yesterday" (lakes of Pico), Sunday at Capelinhos "swap with tomorrow" when Monday is closed too, change of bus at Várzea not guaranteed, other hours of the Pico bus in July and August.
- Vineyards: the path is one way, who leaves the car at the start comes back by taxi. Natural pools of Madalena only with a calm sea. "Belvedere" of the Furnas day, which is not in the programme: said another way.
- Climb of Pico: the date can be changed up to two hours before (byacores.com/en/montanha-do-pico).

**Looked at, right:** the house on Pico is open 24 hours from 1 May to 30 September, so 7:30 is fine; the closed trails on trails.visitazores.com/en/alerts today are none of ours (Sanguinho, near Furnas, is closed; São Jorge is in no route); phone of the ferry; light, meals, last nights.

**Only proposals**
- (Done: last section.) `az-tre-isole` in March and November and `az-grande-traversata` in April and October are never offered: the whale day (and the climb) is alone on its day and has no place in those months. Adding `az-porto-pim` to the whale day of `az-tre-isole` would open March and November; or take those months out.
- For the app: in March and November the whale day keeps the title "In mare a cercare le balene" without whales, and its `plan_b`, which says what to do in the morning, is not shown (seen at 390 x 844, `az-tre-isole-senza-auto` from 12 March 2027).
- Not read: parquesnaturais, montanhapico and turismo.azores.gov.pt (403), atlanticoline.pt (its robots.txt shuts out our programs, do not try).

**Tests of the three destinations read again (Azores, Slovenia, Lycia):** `prove.js` 40 of 40 on the version joined with main 5a95d75 (`modello`, `modello-ritocchi`, `regole` not run). Eight changed days looked at in 390 x 844.

## Small improvements, 31 December 2026

- **`az-tre-isole` day 10:** `az-porto-pim` at 15:00, as the other two routes have. The trip is now offered in March and November too (about 105 euros a day). In those months the app says "Non disponibile a marzo: In mare a cercare le balene" before the choice, and the morning is free; the title of the day stays. The `plan_b` says that then the museum and Porto Pim remain.
- **`az-grande-traversata`: April and October taken out of `months`**, now May to September. Its name, text and cover photo are the climb of Pico, which is good only from May to September; a small stop in its place would have sold a trip without its reason. It was never offered in those months, so no proposal is lost.

Checks: `build.ps1` refuses nothing; `prove.js` 40 of 40 on 79fe6dc, with main c91570c inside (`modello`, `modello-ritocchi`, `regole` not run); after it only the state files. No test changed. Changed days opened at 390 x 844: no page error, nothing wider than the screen.
