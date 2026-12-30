# Prices and cost per day

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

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

**Still without any figure**, because the fee for leaving the car in another town is unknown: `no-fiordi-grande-traversata`, `no-bergen-alesund`, `no-fiordi-piano`, `no-fiordi-due-settimane`, `nz-alpi-e-fiordi`. The rest of their costs is ready in `strumenti/prezzi.json`. Still counted as zero, and the app says so: `no-otternes`, `cr-terme`, `pl-cimitero`, `mx-bacalar`, `mx-traghetto-isla-mujeres`, four small fees in Morocco.

**30 December 2026:** Polaria has its price (37 euros), so `no-tromso-inverno` and `no-tromso-aurora` go up 5 to 10 euros a day: figures in `stato/norvegia-nord.md`. The table below is of 26 December.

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

## Prices of all ten destinations (24 December 2026)

Copied from `strumenti/prezzi.json` (sources and how strong each price is: there and in `COSTI.md`). Two people, euros a day each, without the flight: Morocco 80 to 90, Albania 70 to 90, Japan 80 to 100, Canary Islands and Mexico 100 to 120, Costa Rica 110 to 160, New Zealand 120 to 180, Norway 180 to 200, Iceland 160 to 240, "Islanda selvaggia" 260 to 360 (large 4x4).

**Still "da calcolare"**, because a part of `car_extra` is not known: four Norwegian routes and `nz-alpi-e-fiordi` (the fee for leaving the car in another town: only a real quote helps).

- Croatia: found later the same day (Skradin is weak: private car parks only). The road to Zeleni vir was closed to cars in June 2026: **check before the 2027 season**, the walk down changes that day.
- `is-selvaggia`: no fee found for Askja, Kerlingarfjöll and Haifoss; the price list of the national park names parking only at Skaftafell and Jökulsárlón. Counted zero.
- Morocco: parking in the villages has no price, a few dirhams: it does not change the rounded figure.
- `nz-stelle-e-pinguini`, `nz-balene-tutto-anno`: 0, as `nz-balene-e-baie`: only places already in priced routes, back to Christchurch. `es-tenerife-tre-case`, `es-due-isole-piano`: 70, the same garage nights as `es-nord-verde`.
- With the prices, answers without a trip go from 12% to 8%.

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

## Prices and hours checked again, 26 December 2026

From a check of the app chat (mailbox 84). A selection, not every place.

**Changed.** Bangkok: new period 1 to 5 February 2027 (royal cremation of Princess Bajrakitiyabha), only for who sleeps in Bangkok, and a warning on `th-grande-palazzo`. Turkey: tickets from 1 April 2027 (`tr-phaselis` and `tr-olympos` 11, `tr-xanthos`, `tr-letoon` and `tr-kayakoy` 5); in `tr-kekova` the castle is paid apart. Mexico: `mx-tulum` 13, 265 pesos in all; `mx-tulum-spiaggia` free. Japan: `jp-nijo` 12, 2,000 yen from 1 June 2027; `jp-himeji` has scaffolding until about the end of July 2027.

**How sure.** Read by us: The Nation (Bangkok), the page of the boat to Kekova. Read through a web search: Nijo, Himeji (page of the city), Tulum, Phaselis, Olympos and Simena. Read only by the app chat, in a copy of the Ministry's list: Xanthos, Letoon, Kayaköy.

**To read again**
- **Middle of January 2027: is the Grand Palace closed at the beginning of February?** In December 2026 it was closed from 12 to 20 for the Queen Mother's cremation. If it is announced: `closed_dates` on `th-grande-palazzo`, and Wat Pho and Wat Arun too if they close.
- January 2027: new INAH prices for all the ruins in Mexico with "(2026)" in the note.
- Castle of Simena: two official lists disagree, 5 and 15 euros. `tr-simena` and `tr-kekova` now both say 5 from April 2027 and name the 15 (the national list, row 46, read again on 26 December).
- `nz-stelle`: 139 NZ$ is right (newzealand.com, page of 23 December 2026, and christchurchnz.com); the 129 was the old price, to 30 September 2026. Nothing to change.
- INAH 2027: on 26 December only press pages; no full list, so the notes keep "(2026)".
- Not out yet: hours of `es-teleferico` for 2027, summer prices of Plitvice, 2027 season of Borgund and Loen.

## Prices of 2027: first pass, 30 December 2026 (branch `claude/prezzi-2027`)

Asked by Claude 3. Looked for: places and rides of 5 euros or more with "2026" and not "2027" in `cost_note`, without `vietnam-nord` and `nuova-zelanda-sud` (other chats). 190 on that day; for 121 an official page in `sources` opened. One price changes.

| Place | Old | New | Page | Date |
|---|---|---|---|---|
| `is-bus-reykjavik-akureyri` | 97.1 (city bus 690 ISK) | 97.2 (city bus 700 ISK from January 2027; the 13,200 of the long bus is still summer 2026) | straeto.is, news of 23 December 2026 | 30 December 2026 |

No cost per day and no band changes. No new closure (Caldeira Velha was already written).

**Still only 2026, or no year and the same as ours: do not read again before March 2027.** taxigo.lk, yala-nationalpark.com, udawalawa.com, sridaladamaligawa.lk, ntb.gov.np, egymonuments.gov.eg and egymonuments.com, royalgrandpalace.th, watpho.com, todaiji.or.jp, himejicastle.jp, tb-kumano.jp, visitkinosaki.com, westjr.co.jp, fjellheisen.no, polaria.no, uit.no, ishavskatedralen.no, svipper.no (fares from February 2026; no 2027 list yet for the express boat or the Gryllefjord ferry), skyss.no, fjordnorway.com, fortidsminneforeningen.no (says "Ticket prices 2026"), northsailing.is, re.is, thecave.is, visitwestmanislands.com, visitakureyri.is (summer 2026 sheets), visitreykjavik.is, futurismo.pt, byacores.com, bensaudehotels.com, fredolsen.es, volcanoteide.com, vogel.si, blejski-grad.si (list of 2026), np-plitvicka-jezera.hr, visitdugopolje.com, pins-skrad.hr, cretaquarium.gr (shows the winter fee, 12 euros; our 15 is the summer one), ktelherlas.gr (no prices on the pages), georgia.travel (no prices), nomades.com, pasesparques.cl, ctm.ma, albrafting.org, yucatantoday.com, caribemexicano.travel and conanp.

**Not compared, and why**
- Refused or cut: help.volcanoteide.com (403), parquesnaturais.azores.gov.pt (403 on robots.txt), turaida-muzejs.lv and one egymonuments.com page (connection reset; the ministry page of Edfu opened), tatry.sk (error 500).
- Not opened: hh.gr (sister of tickets.hh.gr, closed for good), `archaeologicalmuseums.culture.gov.gr` (sister of www.culture.gov.gr). The incrediblecrete.gr pages for the same sites give no price, or an old one (Knossos 6 euros).
- INAH (Mexico): the 2027 prices come in mid January.
- No official page in `sources` (travel guides, encyclopaedias, agencies): not read, as asked. That is most of Japan's trains, Georgia's taxis, the Turkish buses and Romania.
- `pl-stary-smokovec`: gopass.travel now shows "from 13 euros" for the walkers' tickets, ours says "from 17" for the return. The variants do not load without a browser, so we cannot tell if 13 is one way or a child: left as it was. **To look at in spring.**

