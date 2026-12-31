# Costa Rica (`costa-rica`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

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

## Opening hours in `open`, 28 December 2026

The hours were only in the texts, and «Aggiungi un posto» proposed closed places. The pages were opened again on 28 December 2026: they still say the same hours. `checked_at` stays the old day, because the other sources of each place were not read again. Last start = closing minus the length of the visit, or the last entry if it comes first.

| Place | `open` | The page says | Page |
|---|---|---|---|
| `cr-museo-nazionale` | 09:00-15:00 | 8:30-16:30, Sunday from 9; closed on Monday | museocostarica.go.cr |
| `cr-sfere` | 08:00-14:45 | 8-16, closed on Monday | museocostarica.go.cr |
| `cr-guayabo` | 08:00-13:45 | 8-15:30, every day | visitcostarica.com, page of the park |
| `cr-arenal` | 08:00-13:30 | 8-16 | same |
| `cr-rio-celeste` | 08:00-13:00 | entry 8-14, out by 16 | same |
| `cr-carara` | 08:00-13:45 | 7-16 from December to April, 8-16 from May | same |
| `cr-canali` | 06:00-13:00 | park 6-16 | same |
| `cr-cahuita` | 06:00-13:30 | Playa Blanca 6-17 (Puerto Vargas 8-16) | same |
| `cr-manzanillo` | 08:00-14:00 | 8-16 | same |
| `cr-monteverde` | 07:30-13:00 | from 7 or 7:30 to 16 | visitcostarica.com, questions on Monteverde |

- **Monteverde:** the site of the reserve (cloudforestmonteverde.com) says no to Claude in its robots.txt: not opened. The hours are the ones of the national tourist board, whose own pages say 7 in one place and 7:30 in another.
- **National museum:** its page lists the closed days year by year. 1 January is there for 2026 and for 2027, so it is in `closed_dates`. The others of 2026 (Holy Thursday, Good Friday, 1 May, 2 August, 1 December, Christmas) are in the warning: read the page again when the list of 2027 is complete.
- **Left empty, to decide:** `cr-marino-ballena` (the page of the park says 7-18, the list of all the parks 7-16: the shorter gives 07:00-13:30, but the low tide decides) and `cr-baia-drake` (free beach; the warning says to be back before sunset: `"light"` would fit). `cr-santa-elena`: its page has no hours.

## Opening hours in `open`, 29 December 2026

3 of the 11 places without `open` have it now.

- **From a source:** `cr-marino-ballena` 07:00-13:30. visitcostarica.com, read on 29 December 2026: 7 to 18 on the page of the park, 7 to 16 in the list of all the parks. The shorter one is kept. The low tide still decides the hour, as its warning says.
- **`"light"`, our judgement:** `cr-baia-drake` and `cr-puerto-viejo`: free beaches and an open road, and their own warnings say to be back with the light.
- **Left empty:** `cr-terme` (the river only by day, the paid baths also later: one key cannot say both); `cr-cascata-fortuna` and `cr-orosi` (hours only in search results, and they disagree); `cr-santa-elena` (its page has no hours; 7-16 only in search results); `cr-san-gerardo`, `cr-balene`, `cr-corcovado`, `cr-tartarughe` (guide or boat, no hour read).
- **30 December 2026, hours chat:** `cr-cascata-fortuna` still empty. cataratalafortuna.com has no opening hours; its booking page offers entries at 7, 9, 11, 13 and 15, under a footer of 2019/2020 (07:00-15:00 would fit all the trips, if we accept it). `cr-orosi` still empty: visitcostarica.com has no hours.

## Trips without a car, part 1: the facts (29 December 2026)

Only facts and proposals. **No trip is written yet, no file of the catalogue is changed.** `Page` = read on a page. `Search` = seen only in search results: **not to be used in the catalogue** until the page is read.

**In short:** nobody advises against the places or the buses. It works without a car, with shared shuttles from hotel to hotel. Proposed: 5 days La Fortuna, 5 days Tortuguero, 13 days with both, Monteverde and Manuel Antonio. **The idea of November falls:** in our own catalogue the main places of all four areas are closed to that month (only the hot river of La Fortuna is open).

### Safety

| Who | What it says | |
|---|---|---|
| viaggiaresicuri.it (21 September 2026) | Crime strongly up, about 1,500 cases against tourists in 2025. No advice against the areas we use. On public buses keep the bags with you, not on the rack; care at the bus stations (the "Coca-Cola" one is called notorious). **No isolated areas and no public transport after sunset.** Many robberies in Jacó, Quepos, Cahuita, Cóbano, Bahía Ballena, La Fortuna, Sámara, Tamarindo. Parks only with authorised guides and in a group. Taxis only official (red; orange at the airport); Uber is common. Do not walk along the coast between Limón, Cahuita and Manzanillo. Assaults up in Puerto Viejo and Limón | Page |
| gov.uk (19 May 2026) | Muggings and theft, above all on the Atlantic coast; be careful on buses. **Accidents with small boats around Tortuguero, one person killed by a falling tree: use a well-known company** | Page |
| travel.gc.ca (23 December 2026) | High degree of caution, because of crime. Public buses "unreliable", timetables may be wrong. Taxis only official, booked before, never shared. Theft at Manuel Antonio, Quepos, Cahuita, Puerto Viejo and the Coca-Cola station | Page |

**What this means for the trips:** rides only with daylight; shared shuttle from hotel to hotel before the public bus; a guide in the parks; no night in the centre of San José (Alajuela instead); the southern Caribbean (Cahuita, Puerto Viejo, Manzanillo) stays out.

### How people move

"Tourist board" = bus timetable of visitcostarica.com, **made in July 2023: every hour must be read again on a newer page.**

| Stretch | What the pages say | |
|---|---|---|
| San José or airport to La Fortuna, shared shuttle | 4-5 h, 50-60 $, hotel pickup (Rough Guides); another one from 30 $, airport 9:00 and 14:15 (Wikivoyage) | Page |
| San José to La Fortuna, bus | 6:15, 8:40, 11:30; back 12:45, 14:45; 4 h, every day (tourist board). From 5 $, no tickets online (Rough Guides) | Page |
| San José to Tortuguero, shared shuttle and boat | 4.5 h, leaves 5:30-6:00, hotel pickup, from 68 $ (Rough Guides) | Page. Search says 65-115 $ |
| San José to Tortuguero, public | bus 9:00 to Cariari, 11:30 bus to La Pavona, boat, there about 15:00; about 8 $ (Wikivoyage) | Page |
| La Pavona to Tortuguero, boat | 7:30, 12:30, 16:30; back 5:30, 9:00, 11:00, 14:45 (park page). Rough Guides and the 2023 timetable have other hours | Page, **sources disagree** |
| Tortuguero to La Fortuna, boat and shuttle | about 5-6 h, 65-115 $ | **Search** |
| La Fortuna to Monteverde, taxi-boat-taxi | 3 h, from 27 $, one in the morning and one in the afternoon, hotel pickup (Rough Guides); 20-25 $, 3-4 h (Wikivoyage) | Page. Exact hours: Search |
| La Fortuna to Monteverde, road | shuttle 4.5 h from 40 $; buses 8 h with a change at Tilarán | Page |
| San José to Monteverde, bus | 6:30, 14:30, both ways, 5 h (tourist board) | Page |
| Monteverde to Manuel Antonio, shuttle | 8:00, 4-5.5 h, 53-95 $ | **Search** |
| Monteverde to Quepos, buses | change at Puntarenas, 3 h + 3 h (tourist board) | Page |
| San José to Quepos and Manuel Antonio, bus | 6:00, 9:00, 12:00, 14:30, 18:00, 19:30; back 4:00-17:00, 6 a day; 3 h 45 (tourist board). Buy 3 days before in the dry season (Rough Guides) | Page |
| Quepos to Manuel Antonio | bus every 30 minutes, 7-19, 20 minutes, 390 colones; taxi 8-14 $ | Page |
| Quepos to Dominical | 3 a day, 1.5 h; on to Uvita (Rough Guides) | Page |
| Palmar Norte to Sierpe, then Drake | bus 40 minutes; boat 11:30, 16:00; back 7:00, 14:30 | Page |
| Airport to Alajuela | 2-3 km, taxi about 5 $ (Wikivoyage) | Page |

### Our 29 ready places without a car

| Use | Places |
|---|---|
| **Yes, on foot or with little** | `cr-canali`, `cr-tartarughe` (village without cars, boat with a guide); `cr-manuel-antonio` (bus every 30 minutes); `cr-museo-oro`, `cr-museo-nazionale`, `cr-bellavista-fuori` (San José, only by day) |
| **Yes, with a taxi, a shuttle or a tour** | `cr-cascata-fortuna` (5.5 km from town), `cr-arenal` (15-16 km; bus from La Fortuna 8:00, back 14:00 and 17:00, stops 2 km before the entrance, park leaflet of 2023), `cr-mistico`, `cr-terme` (river west of the town), `cr-monteverde` (6 km from Santa Elena, local bus and hotel transport), `cr-santa-elena` (7 km) |
| **Possible, but slow: not in these trips** | `cr-irazu` (bus from San José 8:00, back 12:30, 2 h), `cr-cartago`, `cr-orosi`, `cr-guayabo` (buses); `cr-marino-ballena`, `cr-balene` (Uvita); `cr-corcovado`, `cr-baia-drake` (bus and boat, very long) |
| **Reachable, left out for safety** | `cr-cahuita`, `cr-puerto-viejo`, `cr-manzanillo` |
| **No** | `cr-zarcero`, `cr-carara` (only getting off a bus on the road), `cr-rio-celeste` (only with a tour), `cr-los-quetzales`, `cr-san-gerardo`, `cr-sfere` |

**No new place is needed.** `car_free: true` only after the pages on local buses and taxis are read.

### Climate

National weather institute (imn.ac.cr, "Línea base" 1961-1990), read on 29 December 2026. **Page.** The averages are of the year; the months are only in drawings, not in numbers.

| Place (station) | High, low | Rain | When |
|---|---|---|---|
| Monteverde | 22.3, 15.0 | 2,483 mm, 205 days | **Mild for the app.** North Pacific: dry January to April |
| Near La Fortuna (Ciudad Quesada) | 27.0, 18.9 | 4,468 mm, 225 days | Only February to April are the dry part (7% of the rain). December and January still wet |
| Northern Caribbean, with Tortuguero | 30.4, 21.2 | 3,702 mm, 195 days | Less rain in February-March and September-October. **July and December are the wettest** |
| Quepos | 31.0, 22.7 | 3,931 mm, 163 days | Dry January to March; April and December in between |

Months in numbers, from Wikipedia. **Page.**

| | Jan | Feb | Mar | Apr | May | Jun | Jul | Aug | Sep | Oct | Nov | Dec |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Alajuela, high | 27.8 | 28.6 | 29.6 | 29.7 | 28.4 | 27.6 | 27.7 | 28.7 | 27.3 | 27.1 | 27.2 | 27.5 |
| Tortuguero, high | 29.9 | 30.3 | 31.6 | 31.8 | 31.5 | 30.5 | 30.5 | 30.2 | 30.3 | 30.1 | 29.2 | 29.2 |
| Tortuguero, rain mm | 418 | 256 | 189 | 253 | 328 | 394 | 606 | 440 | 278 | 374 | 606 | 632 |

Missing: the twelve numbers of Monteverde and of La Fortuna on a page we can read.

### The trips proposed

Cost: each, two people, high season, without flights. **Estimate:** beds and food of the catalogue, tickets of the blocks, shuttles partly from Search, local taxis guessed. `prices.local` is not in `destinazione.json`: without it the app cannot count a trip without a car. To add with a source in part 2.

| | Days | Where they sleep | Months | Effort | Wild | Cost a day |
|---|---|---|---|---|---|---|
| **B. La Fortuna** | 5 | Alajuela 1, La Fortuna 2, Alajuela 1 | December to April | 3 | 3 | about 116 € |
| **A. Tortuguero** | 5 | Alajuela 1, Tortuguero 2, Alajuela 1 | February, March, April, September, October | 1 | 5 | about 105-125 € |
| **D. The long one** | 13 | Alajuela 1, Tortuguero 2, La Fortuna 4, Monteverde 2, Manuel Antonio 2, Alajuela 1 | February, March, April | 3 | 4 | about 118 € |
| C. Monteverde, only if wanted | 5 | Alajuela 1, Monteverde 2, Alajuela 1 | December to April | 2 | 4 | about 125 € |

- **B:** waterfall, Arenal and the warm river, Místico. All the transport is on pages: the easiest to write.
- **A:** canals by canoe at 6:00, the village. July and August are left out because of the rain. One real visit only, so it is a slow trip.
- **D:** day 4 Tortuguero to La Fortuna, day 8 taxi-boat-taxi, day 10 Monteverde to Manuel Antonio, day 12 back to Alajuela. **Two of its stretches are only Search.** The park of Manuel Antonio closes one day a week (Monday or Tuesday, the sources disagree).
- All: last night in Alajuela, 2-3 km from the airport. There are no direct flights from Italy: the text of the 5 days must say honestly that it is short for such a long journey.

**What they repair**, on the 29,700 answers without a car (today 716 with fewer than three trips, 25 with none). The same measure gives again the 78 and 5 of the lead chat's idea.

| Trips | Answers helped | Now have three | No longer empty |
|---|---|---|---|
| B alone | 64 | 40 | 5 |
| A alone | 60 | 44 | 3 |
| C alone | 43 | 28 | 1 |
| D alone (13 days; with 12 only 5) | 15 | 14 | 0 |
| A + B | 86 | 73 | 5 |
| **A + B + D (proposed)** | **101** | **87** | **5** |
| A + B + C + D | 105 | 95 | 5 |

### The sites needed

Closed to this session. Not asked for: the lead chat makes one request. The robots.txt of each still has to be read. In order of importance:

| Site | Why |
|---|---|
| 1. caribeshuttle.com (and caribeshuttle.rezdy.com) | Tortuguero to San José and to La Fortuna: hours and price. For A and D |
| 2. interbusonline.com | shuttles between San José, La Fortuna, Monteverde, Manuel Antonio: hours and price. For B and D |
| 3. desafiocostarica.com | taxi-boat-taxi: hours and price; tours with pickup at Arenal |
| 4. www.frommers.com (or monteverdeinfo.com) | local buses and taxis of Monteverde and La Fortuna: also the source for `prices.local` |
| 5. www.weather2travel.com (or costaricavibes.com) | temperatures by month of Monteverde and La Fortuna |
| 6. twoweeksincostarica.com | boats of Tortuguero, the sources disagree |
| 7. reservasantaelena.org | hours, price and shuttle of the Santa Elena reserve |
| 8. www.ctp.go.cr, aresep.go.cr | official bus timetables and fares, newer than 2023 |

With 1, 2, 3 and 4 the three trips can be written.

**These can leave the list of allowed sites, as far as Costa Rica is concerned:** www.tortugueroinfo.com (suspended), cloudforestmonteverde.com (its robots.txt says no to ClaudeBot), www.sinac.go.cr and serviciosenlinea.sinac.go.cr (certificate error), travel.state.gov (refuses). **Keep imn.ac.cr:** its home page goes to the `www` address, which is closed, but the documents open.

### Open points for the lead chat

1. `cr-monteverde` takes its price from cloudforestmonteverde.com, which refuses Claude: another source is needed.
2. `cr-santa-elena`: a guide of the tourist board (PDF, 2023) says 7-15. It could give the missing `open`.
3. Embassy: viaggiaresicuri.it has +506 2224 6467, our catalogue +506 2224 6574 (from the site of the embassy). To check: not changed.
4. A mistake of this chat: two pages of Wikivoyage were read through `/w/`, an address its robots.txt closes. The copies were deleted and the pages read again at the open address.

## Trips without a car, part 2: what was written (29 December 2026)

Decision of the lead chat: B, then A, then D. Not C.

**B is written: `cr-fortuna-senza-auto`, "La Fortuna senza guidare", 5 days, December to April, about 115 euros a day each for two in high season.**

- Days: Alajuela; shuttle to La Fortuna, free afternoon; bridges of Místico, park of Arenal and the warm river with one taxi; waterfall and shuttle back; flight.
- **New base `alajuela`**, with the bed price of the whole destination. `tempi.json` was made again: the old numbers move by 2 minutes or km at most.
- **`prices.local` is 2 euros a day**: two bus rides at 390 colones (Wikivoyage, Manuel Antonio). Checked: the cost shown for the three trips by car does not change (155, 145/120, 165 before and after).
- Taxis are rides with their own price, all on pages: airport-Alajuela about 5 $ (Wikivoyage), waterfall about 10 $ (its own site), west side of the volcano about 15 $ (Rough Guides). Not counted, and said in the app: the waits, and the short rides between bridges, park and river.
- Shuttle counted at 60 $, the highest price read (30 $ on Wikivoyage, 50-60 on Rough Guides). No hour is written for it: pages give only the way there. The bus of 12:45 is the plan B for the way back.
- The river moved to the day of the volcano, on the way home: so it is by day, and no taxi price is missing.
- To check: the opening hour of the waterfall (said in the app), the hours of the buses (leaflets of 2023), whether the shuttle stops in Alajuela.
- `to_town` of the airport stays "autobus per San José" (decision of the lead chat): the trips by car sleep there.
- Two questions added to the quiz (Místico, Tabacón): a trip needs five.
- Looked at on screen at 390, 320 and 1440, every day and the map: no errors, nothing wider than the screen. The online map was not tested (closed here).

Measured with the trip in the catalogue: 64 answers helped, 40 now have three trips, 5 no longer empty (716 with fewer than three become 676, 25 with none become 20).

Two checks failed because the tests were out of date (`prova-voli.js` expected San José as the nearest base, `prova-componi.js` did not know a trip without a car that sleeps beside the airport). The lead chat corrected them. After the merge all the 21 tests pass, with A and B in the catalogue.

**A is written: `cr-tortuguero-senza-auto`, "Tortuguero, dove finiscono le strade", 5 days, February, March, April, September, October, effort 1, wild 5, about 110 euros a day each in high season, 105 in the others.**

- One ticket for shuttle and boat, "from 68 $" (Rough Guides). It is the lowest price, and the app says so: read the price of a known company when the sites open.
- The warning of gov.uk about small boats is in the ride: known company, life jacket on for the whole crossing. The advice on the life jacket is ours, the page only says "an established company".
- One visit by day (the canoe) and the turtles at night in September and October. The text says it is slow, with few things to do. No new place was needed. The path in the park is only in the plan B, with the guide.
- Its climate is the one of Tortuguero (Wikipedia, from Climate-Data.org; the page does not give the years).
- Two questions added to the quiz (no cars, three kinds of monkeys: Wikivoyage).
- Looked at on screen at 390, 320 and 1440, every day: no errors.
- Measured with A and B in the catalogue: 86 answers helped, 73 now have three trips, 5 no longer empty (716 become 643, 25 become 20).

**`cr-monteverde` has no price now** (`cost_eur` null, "Da verificare"). It came from the site of the reserve, which refuses Claude. The only page that can be read (tourist board) says 8 $, and it is old. On screen, for two in February: "Vulcano, nuvole, Pacifico" goes from 155 to 150 euros a day, the trip of 15 days stays at 165, the Caribbean one at 140. The app names Monteverde among the things out of the count. The walk and the warning of this place still lean on the same site: to read again elsewhere.

**The sites opened on 29 December 2026, robots.txt first:**

| Site | Result |
|---|---|
| caribeshuttle.com, interbusonline.com, desafiocostarica.com, monteverdeinfo.com | they send to `www.`, which is not in the list of allowed sites: not read |
| caribeshuttle.rezdy.com, www.frommers.com, twoweeksincostarica.com | answer 403 also for robots.txt: not read |
| www.weather2travel.com, aresep.go.cr | robots.txt refuses ClaudeBot: not read |
| www.ctp.go.cr | open, but the page of the bus lines has only forms, no timetables |
| reservasantaelena.org | open, read |

**`cr-santa-elena`, corrected** from its own site (prices "from 1 January to 31 December 2027"): 10,000 colones alone, about 21.1 euros at the rate of 29 December (it was 16.8), 20,000 with the guide. Open 7-16, last entry at 15: `open` is 07:00-13:30. The two car trips arrive at 13:00, in time. The cost of a day on screen does not change: 150 and 165. Page: https://reservasantaelena.org/index.php/reservaciones/

**`cr-monteverde`:** monteverdeinfo.com has no price, so it stays "Da verificare". The site that refuses Claude is no longer among the sources. The walk is now two trails read on monteverdeinfo.com, Bosque Nuboso 1.9 km and El Camino 2 km: 3.9 km, 2 h 45 (it was 4.1 km, 2 h 30). The warning says only what the tourist board says: "tickets run out days before" had no source and is gone.

**The four sites opened later:** www.caribeshuttle.com, www.interbusonline.com and www.monteverdeinfo.com can be read. www.desafiocostarica.com refuses ClaudeBot: not read. The prices of the shuttles are never on the page, only in the booking windows, which are other addresses.

**D is written: `cr-foreste-vulcano-mare-senza-auto`, "Foreste, vulcano e mare senza guidare", 13 days, February, March, April, effort 3, wild 4, about 105 euros a day each, WITHOUT three shuttles and the ticket of Monteverde.**

- Nights: Alajuela 1, Tortuguero 2, La Fortuna 4, Monteverde 2, Manuel Antonio 2, Alajuela 1.
- Rides, all with a page: Tortuguero-La Fortuna 12:00-17:00 (Caribe Shuttle); La Fortuna-Monteverde by taxi, boat and taxi, about 8:30, from 27 $ (Rough Guides, monteverdeinfo.com); bus to the reserve 7:20, 1 $ (monteverdeinfo.com); Monteverde-Manuel Antonio 8:00, 4 hours, and Manuel Antonio-San José 8:00 or 12:30, 4 hours and a half (Interbus, page changed on 21 October 2026).
- **Price unknown, null and out of the count:** Tortuguero-La Fortuna, Monteverde-Manuel Antonio, Manuel Antonio-Alajuela. The app names them, and the text of the trip says it. The real cost is higher than 105.
- The page of Caribe Shuttle has no date: the hour of 12:00 is to be checked when booking. So are the hours of the bus to the reserve.
- To check: whether Interbus stops in Alajuela or only at the airport and in San José.
- The return shuttles of B and D have no fixed hour in the trip: with 12:30 fixed, a flight at 5:00 leaves no time to rest. The hours are in the text.
- When the park of Manuel Antonio falls on a Tuesday (closed) the app says so, and the plan B moves it to the next morning.

**Trips A and B, corrected with these pages:** B says that the shuttle back leaves at 12:30 and takes about 4 hours (Interbus). A says that some companies go through the dock of Caño Blanco (Caribe Shuttle goes that way and comes back through La Pavona). No price on the page of Caribe Shuttle: "from 68 $" stays.

Measured with A, B and D: 101 answers helped, 87 now have three trips, 5 no longer empty (716 become 629, 25 become 20). All the 21 tests pass. Every day looked at on screen at 390, 320 and 1440.

## Rain plans, 30 December 2026

15 days in 4 routes have a `plan_b` for rain: a waterfall moved to the next day between the park and the hot springs, the Santa Elena reserve left out, a shorter stop at the crocodile bridge, a later start. Nothing about hours was changed.
- Indoors at La Fortuna: Don Juan coffee and cacao tour, "protected by a glass roof over the foot trails", 10:00 and 14:00, 2 hours (arenal.net, a tour seller, read on 30 December 2026). **Price, address and how to get there not read** (donjuancoffeetour.com did not open): the text says to book, and without a car to ask how to arrive.
- Manuel Antonio: the ticket has an entry time (manuelantonionationalpark.net, not the official site), so the plan is to go in the rain and not to wait.
- Read again: Místico still lets people in from 6:00 to 15:50. cataratalafortuna.com gives no hours and says nothing about rain.

## Facts that said "da verificare", 30 December 2026 (facts chat)

- Found: National Theatre guided visit 3,500 CRC for foreigners (teatronacional.go.cr/Visitenos/turismo, page says "27 July", no year; said so in the text). Not in the cost.
- Not tried again (tried on 29 and 30 December): shuttle prices, Monteverde, waterfall opening hour. Orosi museum: no official page looked for.

## Read again as a traveller, 30 December 2026

All 6 routes, day by day, with the hours the app shows, on every start date it offers. Order of days, nights, titles and ids are the same.

**Corrected**
- **Tickets that are not sold at the gate.** Los Quetzales: none at the entrance, and almost no phone signal. Irazú: online only (SINAC leaflet, version 2023, on visitcostarica.com). Carara: online. Source for the three: costaricavibes.com, page of 1 December 2026. Said in the `warning`, and `book_ahead` on these three, on `cr-manuel-antonio` and on `cr-monteverde`, whose texts already asked for it: now the app lists them among the things to book. At the gate the parks take cards only.
- **Safety.** The Foreign Ministry (viaggiaresicuri.it) names the coast Limón-Cahuita-Manzanillo for robberies and Puerto Viejo for assaults on women: it was not in our texts, and "Caraibi e valli antiche" cycles there. Now in the entry rules and in the `warning` of `cr-puerto-viejo` and `cr-manzanillo`.
- **Drake.** The 16:00 boat of the `plan_b` lands on the beach in the dark: now it says so. Walk at 14:30 (was 15:00: in December it ended 15 minutes before sunset, and the text said sunset 17:30, it is 17:15). Way back with the 14:30 boat: Uvita or Sierpe.
- Road to the Caribbean (day 2 by car): it can close for landslides (viaggiaresicuri.it), now in the `plan_b`.
- Manuel Antonio closed on Tuesday, 8-day route: the `plan_b` said to come earlier without saying how; now the day before, without Carara. In the 13-day route the visit starts at 8:00: the first bus from Quepos is at 7:00.
- `cr-canali` has `weather`: the rain plan of that day was hidden from February to April, when the turtles are taken out.
- Uvita: the tide table is to be read before booking the whale boat. Bus of 12:45 and afternoon taxi-boat-taxi: they arrive at dusk, now said.

**Looked at and right:** all drives end before 17:00; Fortuna, Tortuguero and Monteverde shuttles arrive with the light; Finca 6 on Monday; Cahuita, Guayabo, Tenorio, Irazú hours (read again on visitcostarica.com).

**Only proposals**
- "Caraibi e valli antiche" sleeps three nights in Puerto Viejo, while the trips without a car leave that coast out for safety. **Decided by Daniele on 31 December 2026: it is not offered any more (`"retired": true`), for the robberies and assaults that the Foreign Ministry reports on that coast.** Who already has the trip keeps it, with the warning. Do not offer it again without asking.
- In "Dal quetzal al tapiro" a missed boat at Sierpe loses the Corcovado, booked a month before: a night in Sierpe before the boat would be safer, but it changes the nights.
- Entry prices of the parks: the same page says about 18 $ for Manuel Antonio, as ours. Not compared one by one.
