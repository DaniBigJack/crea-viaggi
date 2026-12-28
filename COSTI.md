# Cost per day: what is ready and what is missing

Written by the app chat on 24 December 2026. Daniele agreed to the method that day, on a card, and later chose free bed prices from web pages "till we find a better solution". The calculation is online. On 24 December 2026 the keys went into the format and the validator, and the prices of the first four destinations into the catalogue: see "Cost per day" in `STATO-CATALOGO.md`. Later the same evening the prices of the other six destinations and the missing parking fees were added here, and the catalogue copied them.

## The method

Per person per day = car + road (fuel, tolls, parking) + beds + food + tickets, for the month and the number of people chosen.

- Two prices for car and beds: busy months (`high`) and all the others.
- Car and road are split between the people in the car, a double room between two. One person alone pays all of it.
- From four people the car is a bigger class. More than five people take more cars.
- The figure is rounded to 5 euros (`costs.round` in `regole.json`) and shown as "circa". The total is that figure times the days, so whoever multiplies finds the same number. A trip can be 2.5 euros a day away from the exact cost. If one part is missing, the trip says "da calcolare".
- **A price for a whole boat, taxi or private guide is divided by two**, the number of people that the figures are made for (`costs.people` in `regole.json`), and the note gives the price of the whole thing. One person alone pays double, four people half. When a company also sells single seats for the same outing, the price of the seat is used. Written on 26 December 2026.
- What is paid per car (car parks, tolls, ferries for the car) goes in `car_extra`, never in the `cost_eur` of a stop: there it would be counted for each person.
- Not included: flight, travel insurance, shopping, extra tours. Guided trips never get a calculated figure.

The numbers that are our own choice (people, litres per 100 km, rounding) are in `matching.costs` of `catalogo/regole.json`.

## The keys that the app reads

The rules are in `catalogo/FORMATO.md`, "Prices", and the validator checks them. This is a short copy.

In `destinazione.json`:

```json
"prices": {
  "high": [7, 8],
  "car":     { "eur": [37, 41], "sources": ["https://..."], "checked_at": "2026-12-24" },
  "car_big": { "eur": [56, 59], "sources": ["https://..."], "checked_at": "2026-12-24" },
  "fuel":    { "eur": 1.97, "sources": ["https://..."], "checked_at": "2026-12-24" },
  "food":    { "eur": 28, "sources": ["https://..."], "checked_at": "2026-12-24" },
  "bed":     { "eur": [56, 75], "sources": ["https://..."], "checked_at": "2026-12-24" }
}
```

- `eur` is one number for the whole year, or two: normal months, busy months.
- `car`, `car_big`, `car_4x4`: rental per day, with damage insurance and compulsory taxes.
- `fuel`: per litre. `food`: per adult per day. `bed`: a double room per night.
- `local`: city transport per person per day, only for the routes without a car. People read "Spostamenti di ogni giorno": words that are true for a metro, an island bus and a tuk-tuk ("Mezzi pubblici, con la tessera" where a card covers the long rides too).

`bed` can also be on one of the `bases`: there it wins over the one of the destination.

In `percorsi.json`, `car_extra` on a route: tolls, parking, car ferries and the fee for leaving the car in another town, in euros per car for the whole trip. Routes with a car need it, also when it is 0: without it the app gives no figure.

`strumenti/build.ps1` puts all this in `sommario.json`, together with the kilometres. `node strumenti/prova-costi.js` checks the calculation.

## The prices collected

They are in `strumenti/prezzi.json`, with pages and dates, for ten destinations since 24 December 2026 and for Finnish Lapland, Northern Norway and Kraków since 25 December. `tickets` holds the prices of the stops looked for on 26 December 2026 (boats, guides, the salt mine): the older tickets have their pages only in `blocchi.json`. `candidates` holds two places that were not in the catalogue that day, the Turkish coast and Crete: see "Turkey and Crete". `links` holds the prices of single buses and transfers, one adult one way, for `cost_eur` in `collegamenti.json`. `status` is `ok` or `weak` (an estimate of a travel site, an old price, or a price list that does not name the season). In `car_extra`, `complete: false` means that the note says what is missing: do not use it as it is.

How the beds were chosen (`bed` for a whole destination, `bases` for single places):

- A double room in a guesthouse or small hotel, from at least two pages for each place. For each page the middle of its range, then the average of the pages. If one page gives more than double another, the place gets no price.
- A real price list wins: Kerlingarfjoll has only its own.
- Places that no two pages price take the price of the whole country, marked `weak`: Eldborg, Budardalur, Bordeyri, Saudarkrokur, Varmahlid, Myvatn and Hunavellir in Iceland, Odda and Loen in Norway.
- The Canary Islands have official averages per town for 2025 (hotels, apartments), Kyoto for each month: they are used, or named in the note.
- Places without a price of their own in the other destinations: Izamal, Uxmal, Campeche and Xpujil in Mexico, San Jose, Dota, Turrialba and Tortuguero in Costa Rica, Nara, Himeji and Amanohashidate in Japan, all of Morocco except Marrakech and Essaouira, and most of New Zealand (Kaikoura, Kaiteriteri, Punakaiki, Franz Josef, Te Anau, Dunedin, Oamaru, Tekapo).
- The other months are lower than the busy ones as the pages say: a third in Iceland, 20% in Norway, 25% in New Zealand, 30% in Mexico and Costa Rica. In Albania only Himare changes, in Morocco nothing (`high` is empty: no page gave a season). In Northern Norway the dear months are the winter ones, see below.
- Koyasan and Kinosaki sell the room with dinner and breakfast. 9,000 yen for two were taken off, because `food` already counts those meals.
- Pages that take their prices from Booking.com, Expedia or Hotels.com were left out when they say so.
- When Daniele has booked a room, that price wins over all of these.

## What the trips would cost

Euros per person per day with these prices, without the flight. People see a figure when the prices are in the catalogue and `car_extra` is complete: in this table `no-fiordi-grande-traversata`, `no-bergen-alesund`, `no-fiordi-piano`, `no-fiordi-due-settimane` and `nz-alpi-e-fiordi` still miss a part, the fee for leaving the car in another town: their figures here are without it, and the app shows none. All the rows were calculated again on 26 December 2026, rounded to 5. The table has the routes whose prices were worked out here; for the newer ones see `STATO-CATALOGO.md`. The busy months are June to August in Iceland and Western Norway, December to March in Northern Norway, July and August in Croatia and Albania, December to February plus July and August in the Canary Islands, December to April in Mexico and Costa Rica, December to February in New Zealand, July, August and December in Kraków and Zakopane, March to May plus October and November in Japan.

| Trip | Busy: alone | Busy: 2 people | Busy: 4 people | Other months: alone | 2 people | 4 people |
|---|---|---|---|---|---|---|
| Ring Road e Fiordi Occidentali (`is-ring-road`), 11 days | 410 | 240 | 205 | 310 | 190 | 170 |
| Islanda selvaggia (`is-selvaggia`), 11 days | 665 | 365 | 260 | 460 | 260 | 195 |
| La costa sud, fino agli iceberg (`is-costa-sud`), 6 days | 400 | 225 | 195 | 300 | 175 | 155 |
| La grande traversata dei fiordi (`no-fiordi-grande-traversata`), 12 days | 325 | 195 | 175 | 300 | 180 | 165 |
| Da Bergen ad Ålesund (`no-bergen-alesund`), 10 days | 335 | 205 | 185 | 305 | 190 | 170 |
| I fiordi, un passo alla volta (`no-fiordi-piano`), 8 days | 335 | 200 | 185 | 305 | 185 | 170 |
| Due settimane di fiordi (`no-fiordi-due-settimane`), 13 days | 330 | 195 | 180 | 300 | 180 | 165 |
| La settimana dei fiordi (`no-settimana-dei-fiordi`), 7 days | 335 | 200 | 180 | 305 | 185 | 165 |
| Bergen e il fiordo stretto (`no-bergen-e-flam`), 5 days | 330 | 200 | 185 | 300 | 185 | 165 |
| Laghi, cascate e canyon (`hr-laghi-canyon`), 8 days | 225 | 140 | 125 | 185 | 120 | 110 |
| Laghi e mulini (`hr-laghi-e-mulini`), 5 days | 195 | 120 | 110 | 165 | 110 | 100 |
| Plitvice d'inverno (`hr-plitvice-inverno`), 5 days | – | – | – | 170 | 105 | 100 |
| Canyon, pietra e Riviera (`al-canyon-riviera`), 8 days | 140 | 90 | 80 | 135 | 85 | 75 |
| Berat e Tirana (`al-berat-e-tirana`), 4 days | 120 | 75 | 65 | 115 | 70 | 65 |
| Città di pietra e acqua blu (`al-pietra-e-acqua`), 6 days | 135 | 85 | 75 | 130 | 80 | 75 |
| Il sole d'inverno (`es-sole-inverno`), 5 days | 165 | 105 | 95 | 155 | 100 | 90 |
| Quattro giorni tra vulcano e mare (`es-quattro-giorni`), 4 days | 160 | 105 | 95 | 150 | 100 | 90 |
| Due isole in una settimana (`es-due-isole`), 7 days | 160 | 105 | 95 | 155 | 100 | 95 |
| Il nord verde di Tenerife (`es-nord-verde`), 6 days | 180 | 115 | 100 | 170 | 105 | 95 |
| Sentieri delle due isole (`es-sentieri-due-isole`), 10 days | 175 | 115 | 110 | 165 | 110 | 105 |
| Atlante e vento (`ma-atlante-e-vento`), 8 days | – | – | – | 140 | 85 | 75 |
| Dune e kasbah (`ma-dune-e-kasbah`), 10 days | – | – | – | 140 | 85 | 75 |
| Dal deserto all'oceano (`ma-deserto-e-oceano`), 15 days | – | – | – | 140 | 85 | 75 |
| Marrakech e l'oceano (`ma-marrakech-e-oceano`), 5 days | – | – | – | 140 | 85 | 75 |
| Marrakech e la montagna (`ma-marrakech-e-montagna`), 5 days | – | – | – | 130 | 80 | 75 |
| Il giro dei Maya (`mx-giro-dei-maya`), 14 days | 190 | 120 | 110 | 170 | 115 | 105 |
| Yucatán piano piano (`mx-yucatan-piano`), 12 days | 195 | 120 | 110 | 170 | 110 | 100 |
| La laguna e la foresta (`mx-laguna-e-foresta`), 9 days | 185 | 115 | 105 | 160 | 100 | 90 |
| Valladolid, cenote e fenicotteri (`mx-valladolid-e-cenote`), 6 days | 190 | 125 | 110 | 170 | 115 | 100 |
| Vulcano, nuvole e Pacifico (`cr-vulcano-nuvole-pacifico`), 8 days | 260 | 155 | 135 | – | – | – |
| Caraibi e valli antiche (`cr-caraibi-e-valli-antiche`), 10 days | 240 | 145 | 125 | 195 | 120 | 105 |
| Dal quetzal al tapiro (`cr-da-un-parco-all-altro`), 15 days | 270 | 165 | 150 | – | – | – |
| Alpi e fiordi (`nz-alpi-e-fiordi`), 9 days | 310 | 190 | 170 | 230 | 155 | 145 |
| Balene e baie dorate (`nz-balene-e-baie`), 11 days | 275 | 165 | 145 | 200 | 130 | 120 |
| Il grande giro dell'isola (`nz-grande-giro`), 15 days | 300 | 185 | 165 | 225 | 145 | 135 |
| Kyoto, Nara e Osaka (`jp-kyoto-nara-osaka`), 8 days | 140 | 95 | 95 | 100 | 75 | 75 |
| Terme, castelli e case sull'acqua (`jp-neve-terme-castelli`), 12 days | 150 | 100 | 100 | 125 | 90 | 90 |
| I monti sacri del Kii (`jp-monti-sacri`), 14 days | 140 | 100 | 100 | – | – | – |
| Il Circolo polare, senza fretta (`fi-rovaniemi-piano`), 4 days | 320 | 190 | 190 | 220 | 145 | 145 |
| Inari, la terra dei sami (`fi-inari-sami`), 5 days | 225 | 160 | 160 | 225 | 160 | 160 |
| Dal Circolo polare al lago Inari (`fi-grande-nord`), 7 days | 290 | 190 | 190 | 250 | 170 | 170 |
| Le Lofoten, senza fretta (`no-lofoten-piano`), 7 days | – | – | – | 365 | 210 | 195 |
| Lofoten larghe e Harstad (`no-lofoten-dieci`), 10 days | – | – | – | 360 | 205 | 190 |
| Da Tromsø alle Lofoten, il grande giro (`no-grande-nord`), 14 days | – | – | – | 370 | 215 | 190 |
| Tromsø e Senja, tra mare e montagne (`no-tromso-senja`), 6 days | – | – | – | 330 | 190 | 170 |
| Tromsø d'inverno, senza auto (`no-tromso-inverno`), 4 days | 270 | 175 | 175 | 190 | 135 | 135 |
| Tromsø d'inverno, in cerca dell'aurora (`no-tromso-aurora`), 5 days | 325 | 220 | 220 | – | – | – |
| Cracovia a piedi e la miniera di sale (`pl-cracovia-a-piedi`), 4 days | 120 | 85 | 85 | 110 | 80 | 80 |
| Cracovia e Zakopane, tra legno e monti (`pl-cracovia-zakopane-inverno`), 6 days | 110 | 75 | 75 | 100 | 70 | 70 |
| Cracovia, il sale e Zakopane con calma (`pl-cracovia-zakopane-calma`), 7 days | 115 | 80 | 80 | 105 | 75 | 75 |
| Cracovia e le valli dei Tatra (`pl-cracovia-valli-tatra`), 8 days | 110 | 75 | 75 | 100 | 70 | 70 |

In Lapland the busy month is December, the others are January to March. In Northern Norway the busy months are the winter ones, when a room in Tromso costs most, so its summer trips stand under "other months". A dash means that the trip has no month of that kind. Morocco has one price for the whole year.

How much to trust them:

- Southern Albania and the Iceland south coast: good. `al-canyon-riviera` comes out above the 72 euros shown until 24 December 2026, whose number of people is not known.
- `is-ring-road`: good, but 4 of its places use the price of the whole country.
- `is-selvaggia`: the large SUV alone is half of the figure for two. With a mid SUV (132 and 207 euros a day) two people would pay 280 in busy months and 220 in the others. The overview chat chose the large SUV on 24 December 2026, because the route drives to Askja and our text asks for a 4x4 fit for fords. Daniele can change it.
- Norway: the car price is weak, and the fee for leaving the car in another town is missing where the trip ends in Alesund.
- Croatia: car and most beds are weak. The parking in Skradin (about 10 euros a day, three days) is weak too, but it moves the figure for two people by less than 5 euros a day.
- Canary Islands: good. The beds rest on official averages; the car is an estimate from four pages (30 to 54 euros a day) that name no season.
- Morocco: car and beds are weak, because no page gives a season. Spring, October and the holidays can cost more.
- Mexico: fair. The car depends on the insurance: the price here is with wide cover. The ticket of Tulum is not known, so `mx-laguna-e-foresta` is a little low.
- Costa Rica: the car is good, the beds outside La Fortuna are weak. Corcovado, the canals and turtles of Tortuguero, the whales and the quetzal guide have a price since 26 December 2026; the hot springs of La Fortuna do not, because the river is free and the spas ask 40 to 90 dollars.
- New Zealand: the car in summer is the weakest price of all: the pages go from 90 to 350 NZD a day. Wanaka has its own price since 26 December 2026, weak (one motel's own page and one guide).
- Japan: Kyoto and the temples are good. The small towns are weak.
- Finnish Lapland: Inari is good (two price lists), Saariselka fair, Rovaniemi weak, because the pages differ a lot. In the days of Christmas and New Year Rovaniemi costs much more (rooms from 500 euros), and the figure for December does not show it. The ride between Inari and Saariselka is a private car of 190 euros, counted as shared by two: for one person alone the trips `fi-inari-sami` and `fi-grande-nord` cost 10 to 20 euros a day more than the table.
- Northern Norway: the summer trips are fair. Mefjordvaer and Svolvaer rest on price lists; Reine, Leknes, Andenes and Harstad are weak. The car (80 euros a day) is the weak price of Bergen: no price was looked for at Tromso or Evenes airport. Tromso in winter is weak: the pages go from 170 to 350 euros a night, and the figure uses 253. The Trollfjord cruise is in the figures since 26 December 2026.
- Kraków and Zakopane: beds and food are weak, but since 26 December 2026 they rest on more pages, also on the houses' own price lists. Kraków was a little low (80, now 82 and 98 in July, August and December). **Zakopane was not too low**: the small houses' own lists are cheaper than the guides (61 before, now 53 and 60). In the winter school holidays, middle of January to the end of February, Zakopane costs about as much as in summer, and the figure does not show it, because Kraków does not change; at New Year it costs much more. Food went from 25 to 30 euros a day. The salt mine counts 159 zloty (its own page, for February 2027); a guide says 179 from April to October. The taxis to the valleys are per car, divided by two. The bus between Kraków and Zakopane is 37 zloty (price list of Szwagropol). St Mary's is 10 zloty (krakow.travel).
- Turkish coast: weak. Cirali went from 51 to 111 euros: the old price was of simple places at Olympos, another village. Two of the three pages are the hotels' own and write no year. Kas was checked and moves little (49, now 52): four guides agree.
- Vik in summer (245) was checked too: guides and one guesthouse's own page do not say that it is too low, so it stays.
- **Pages read only through a web search.** For most of the prices of 26 December 2026 the network of the chat does not open the pages: the figures come from what the search showed of them, and the notes in `strumenti/prezzi.json` say so. Whoever can open them should look again, first of all at the weak ones.
- In general, stops whose price is not known (small fees in Morocco, the Bacalar lagoon, a museum in Tromso) count as zero, and the note under the cost in the trip says that they are left out. The app says "da calcolare" only when car, road, beds or food are missing.
- Tried in a copy of the catalogue with all these prices: the validator accepts them, all the tests pass, and the answers that find no trip go from 34% to 29%.

## Northern Norway: the busy months

The catalogue has `high` [6, 7, 8] for `norvegia-nord`, copied from Western Norway. It does not fit: a double room in Tromso costs about 241 euros from December to March and 145 in April and from June to September, and the second number of a price can never be lower than the first. Proposal: `high` [1, 2, 3, 12]. Then Tromso has two prices, `[145, 241]`, and the other places one, the average of June to September, the only months when our trips sleep there. What is lost is the difference between July and September: two guides say that Lofoten costs about 30% less in September, which would take about 25 euros a day each off the Lofoten trips. Tried in a copy of the catalogue with these prices: the validator accepts them and `prova-costi`, `-abbina`, `-voli`, `-pagine`, `-google` and `-componi` pass. The searches that find no trip go from 6% to 8%, because these trips stop showing up for the low budgets. `stokmarknes` has no price, and no trip sleeps there.

`car_extra` of the four summer trips holds the ferries for the car (their prices are in the notes of `collegamenti.json`, so nothing else counts them), the parking and the tolls of Tromso and Harstad. How many hours the car stays in each place is our own guess, written in each note. The largest part is the garage in the centre of Tromso, 450 NOK a day for three nights.

## Turkey and Crete

Per person per day, two people, on an invented loop of 8 days (7 nights, about 700 km by car), read on 25 December 2026. The loops are only a measure, not a trip.

| | By bus | With a small car | One person alone, by bus |
|---|---|---|---|
| Turkish coast: Antalya, Olympos or Cirali, Kas, Fethiye; simple pensions; tickets of four ancient cities included | 69 | 82 | 92 |
| The same in mid-range hotels | 86 | 99 | |
| Crete: Heraklion, Rethymno, south coast, Chania; no tickets, no parking | 81 | 96 | 120 |

- **The Turkish coast stays under 80 euros only without a car and in simple pensions**, in May, June, September and October. In July and August rooms cost 40 to 60% more. Weak point: the guides give very wide ranges for the same town, and the low band was used. For the village of Cirali itself no two pages agreed that day; the next day three did, at about 111 euros in spring and autumn, so the catalogue's trips cost more than this loop.
- Prices in lira move quickly: read them again before the first trip.
- Crete: in the south two hotels write "from" 30 and 40 euros, while a studio asks 90 to 100 in 2027. The tax per room, paid on the spot from April to October, is inside the bed prices.
- The Crete chat of the overview side collected its own prices: these ones were found without looking at them.

## Still missing

- **After the check of 26 December 2026:** the price of the salt mine from March 2027 on its own page (read it again in February); the train from Bergen to Myrdal and the airport bus of Stavanger from the companies themselves; a price list with a year for Cirali; own price lists of small places in Tromso for the winter; Reine, Los Cristianos and Rovaniemi at Christmas were not looked at again.
- **`no-fiordi-piano` and `no-fiordi-due-settimane`:** tolls, ferries and parking are added up now (88 and 110 euros, `car_extra` in `strumenti/prezzi.json`). Only the fee for leaving the car in Alesund is missing, as for the others.
- **Beds:** two pages for the places without a price of their own. For Norway the statistics office (ssb.no, table 14176) has the average hotel price by month and area, but the app chat cannot open data.ssb.no from its environment.
- **Norway, car in summer.** The only real price list found (Hyre, Bergen) does not say if July costs more, and two travel sites differ by about five times. A quote is needed. The fee for returning the car in Alesund too.
- **Norway and New Zealand, the fee for leaving the car in another town.** Bergen to Alesund: two travellers were quoted 450 to 700 dollars in 2025, two travel sites say 50 to 100 euros and 1,000 to 2,500 NOK. Christchurch to Queenstown: GO Rentals says 100 to 2,000 NZD. Only a real quote helps.
- **Norway:** the ferry Hjelmeland-Nesvik has its price in a list of vegvesen.no that automatic readers may not open. It is counted 88 NOK, the price of a longer crossing.
- **Croatia, car:** only ranges from travel sites. Croatian companies publish their prices every day (for example lutar.hr, "Price List"), but only for that day: look in July.
- **Finnish Lapland:** the bus from Rovaniemi to Saariselka has no public price list: 44 euros is from two guides, and the booking page shows the real price. No page gives room prices for Christmas in Saariselka. Akaslompolo and the bus from Kittila have no price: no trip uses them yet.
- **Northern Norway:** a car price at Tromso and Evenes airport; a second page for Andenes, whose only price list is one hotel; summer prices for Harstad; prices in Leknes itself; the parking of hotels in Svolvaer and Harstad (the municipal price is used). Senja's fee for parking at the beach of Ersfjord is a general one of the municipality.
- **Croatia, parking:** the city car parks of Skradin have no price list online, and a guide says the park's own car parks do not allow overnight parking, so ask the guesthouse. Zeleni vir: no fee found. The road down to it was closed to cars in June 2026 for works ([Novi list](https://www.novilist.hr/?p=1698019)), which were in their last phase in September ([Novi list](https://www.novilist.hr/?p=1752200)): check before the season. Plitvice has no parking price for December to February.
- **Croatia:** new motorway tolls without barriers start on 1 March 2027: the plate must be registered, or there is a surcharge. Check the prices again then, and how rental companies handle it.
- **Iceland:** Landmannalaugar is 1,500 ISK in our catalogue and 450 on one page read in December. The toll of the tunnel near Akureyri, which `is-ring-road` probably uses (there is a free road too), is not in `car_extra`. No fee was found for Askja, Kerlingarfjoll and Haifoss: they count as zero.
- **Albania:** a newer fuel price. The motorway near Tirana airport may cost 250 lek each way ([himara.net](https://himara.net/blog/albania-tolls-and-tunnel-fees)): not counted, it does not change the rounded figure.

## Sites that cannot be used

- **discovercars.com**: its terms (17.2 and 16.3, read on 24 December 2026) forbid copying its content for business, and collecting the prices of rental companies. Other comparison sites: read their terms first.
- **roadgenius.com** (car rental): its terms (read on 24 December 2026) forbid any commercial use of its materials without written permission.
- **Booking.com** and **Numbeo**: the same, without a written permission or a paid licence.
- **Nuitee Connect** (before: LiteAPI): its [terms](https://nuitee.com/terms-and-conditions) (part 2, sections 3 and 5, read on 24 December 2026) allow a travel platform to show prices to its own travellers, but forbid storing them, building databases, passing them on and making other works from them. Our catalogue is a public file, so this needs their written permission.
- Pages that say, or show, that their prices come from booking sites: fjordtickets.com, hotellnorge.net, lesdeuxpiedsdehors.com, nomadotravel.app, thedailypackers.com, outboundlynx.com, japantravelcosts.com, amanohashidateplanner.com, islepassport.com.
- Pages that refused to open for an automatic reader were left alone: the price lists of vegvesen.no, budgetyourtrip.com, yenfinder.com, creteimmersion.com, dinside.dagbladet.no.
- The terms of the pages in `strumenti/prezzi.json` were not read one by one. They are normal public pages, read by hand, a few figures each.
