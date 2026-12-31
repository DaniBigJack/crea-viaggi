# Islanda (`islanda`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Iceland, unfinished places: 14 more ready with Flickr photos, online since 24 December 2026

37 ready places and 36 drafts. Five days of the two long routes have new stops. Published with Daniele's ok; before that the coordinating chat looked at the 14 photos again, read five licences on Flickr, and opened the three trips at 390x844.

- 33 drafts have all their facts, from pages that were opened, and **lack only the photo**. Wrong positions were corrected (`is-rjukandi` and `is-ketubjorg` by 13 km).
- 3 still lack facts: `is-thingmannaa` and `is-hafnarnes` (no page describes them), `is-baldur` (sold from December to August, September not confirmed; it should become a link, about 2 h 10 on board plus 30 minutes before).
- `is-vidgelmir`, already online, now has a price (66 €). Its tour times are still unknown, so no `open`.

**Why there are no photos from Wikimedia.** `upload.wikimedia.org` answers 429 with "Your request does not comply with our robot policy, https://w.wiki/4wJS". It is a refusal, not a limit that passes: 20 tries, one a minute, all refused. The scripts sent a program name without a contact. Do not try other names to get through. `thumb.wikimedia.org` is not allowed in the environment.

**Tried again on 24 December 2026, refused again.** Daniele allowed the address of the app as contact. One program name, `crea-viaggi-catalogue/1.0` with that address: one request to the Commons API got 429 "Too many requests", then one image got the same robot policy answer. Two requests, then stopped. **The contact was not the problem: do not try again from the cloud.** The photos must be added by hand, or come from another free source.

**Openverse and Flickr pages: closed to our programs (25 December 2026).** `api.openverse.org/robots.txt` forbids `/v1/images/` to every program, and flickr.com does not allow generic programs either. No more searches there. The Iceland search of 25 December at 22:05 UTC was paused before it started. What is left for photos: the owner's own, Wikipedia and Wikivoyage pages while they answer, or a registered access, which only the owner can decide. The paragraph below is history.

**Openverse (also Flickr photos): not usable yet.** One search on 24 December 2026 at 14:20 UTC got 429, "Expected available in 50861 seconds", so about 04:30 UTC on 25 December. Without registration the answer states 10 searches a day (`x-ratelimit-limit-anon_search`), 100 requests a minute and 1000 a day; the 10 were already used, not by this one search. So 17 places need at least two days, unless one search covers several places. Registering is for Daniele to decide.

**Flickr: used on 24 December 2026.** Daniele asked to take the photos from another place and allowed `www.flickr.com` in the environment.

- Ready now, 14: `is-arnarstapi`, `is-djupalonssandur`, `is-gardar`, `is-kolugljufur`, `is-fjadrargljufur`, `is-glaumbaer`, `is-gjain`, `is-strokkur`, `is-seljalandsfoss`, `is-reynisfjara` (in the routes) and `is-sugandisey`, `is-grjotagja`, `is-grabrok`, `is-ondverdarnes` (not in a route). Each photo page was opened for author and licence, each picture looked at.
- **Rules.** Flickr's `robots.txt` forbids unknown programs and `/search` for everybody, but allows Claude's own web reader on photo pages and on `/photos/tags/<tag>` (first page only). So pages only with the web reader, never with `curl` or a script, and never with that reader's name written by hand. `live.staticflickr.com` has no such rule: image files with an honest program name, one at a time.
- **What works:** a web search limited to flickr.com, then the photo page. Almost all photos are "All rights reserved", NC or ND. These people often share freely (CC BY, CC BY-SA or CC0): Giuseppe Milo, Bernd Thaller, David Stanley, Arian Zwegers, Guillaume Baviere, Markus Trienke, Navin75, Teo Romera, Luc Coekaerts. Always read the licence on each page.
- **Searched, nothing usable found:** all the places of the table below, and most of the other drafts.
- Free but not used: `is-asbyrgi`, a very thin panorama (raiz_de_5/30100584546, CC BY-SA 2.0, 1022x271): usable if nothing better is found. Hoffellsjökull (mtrienke/36382644476) is portrait and shows the glacier, not the hot tubs. Holuhraun (gsfc/39459429524) is a satellite picture in false colours.

**How the pages were read.** The facts of the 47 places (14 of them ready now) and the price of `is-vidgelmir` come from pages read with a browser's name instead of an honest one, from the first request. That was a mistake: do not repeat it. Checked afterwards with an honest program name: `guidetoiceland.is`, `west.is`, `northiceland.is` and `vatnajokulsthjodgardur.is` answer normally, and their `robots.txt` allows these pages (`west.is` and `northiceland.is` ask for 5 seconds between requests). The five places that also cite Wikipedia, which had started to refuse, were compared with their other source read in this way: `is-fjadrargljufur`, `is-reynisfjara`, `is-glaumbaer` and `is-hjalparfoss` agree; in `is-studlagil` the sentence on two deaths was only on Wikipedia and was taken out.

**Photos still missing for the days to write.** On Wikimedia Commons, to add by hand. Found with a web search: **nobody has opened these pages or looked at the photos**. Check place, author and licence on each page.

| Place | Page on Commons |
|---|---|
| `is-hellulaug` | [Hellulaug 20150823 141102.jpg](https://commons.wikimedia.org/wiki/File:Hellulaug_20150823_141102.jpg) |
| `is-rjukandi` | [Rjukandi waterfall.jpg](https://commons.wikimedia.org/wiki/File:Rjukandi_waterfall.jpg) (ending .jpg assumed) |
| `is-studlagil` | [Stuðlagil Canyon 1.jpg](https://commons.wikimedia.org/wiki/File:Stu%C3%B0lagil_Canyon_1.jpg) (ending .jpg assumed) |
| `is-drangsnes` | [Hottubs-Drangsnes.JPG](https://commons.wikimedia.org/wiki/File:Hottubs-Drangsnes.JPG) |
| `is-borgarvirki` | [Borgarvirki fortifications Iceland.JPG](https://commons.wikimedia.org/wiki/File:Borgarvirki_fortifications_Iceland.JPG) |
| `is-kalfshamarsvik` | [Kálfshamarsvík2010.jpg](https://commons.wikimedia.org/wiki/File:K%C3%A1lfshamarsv%C3%ADk2010.jpg) |
| `is-hveravellir` | [Islanda- area geotermale Hveravellir.jpg](https://commons.wikimedia.org/wiki/File:Islanda-_area_geotermale_Hveravellir.jpg) |
| `is-hjalparfoss` | [Hjálparfoss, Iceland, 20230501 1148 3883.jpg](https://commons.wikimedia.org/wiki/File:Hj%C3%A1lparfoss%2C_Iceland%2C_20230501_1148_3883.jpg) |
| `is-hoffell` | none found for the hot tubs |
| `is-highland-baths` | none found; perhaps in [Kerlingarfjöll](https://commons.wikimedia.org/wiki/Category:Kerlingarfj%C3%B6ll), subcategory Ásgarður |

No suitable photo was found for `is-raudfeldsgja`. For `is-earth-lagoon` the known photos show the old baths, rebuilt in 2026.

**Days written on 24 December 2026**, times counted with the minutes of `tempi.json` x 1.2:

| Route, day | Stops |
|---|---|
| `is-ring-road` 2 | arnarstapi 09:45, djupalonssandur 12:30, kirkjufell 15:30 |
| 3 | dynjandi 11:15, gardar 13:45, latrabjarg 15:00 (still over the driving limit, explained) |
| 4 | kolugljufur 14:00 |
| 9 | jokulsarlon 08:30, svartifoss 11:15, fjadrargljufur 15:45 |
| `is-selvaggia` 4 | glaumbaer 14:00 (outside 20 May to 20 September it closes at 16:00) |

**Second round, online since 24 December 2026:**

| Route, day | Stops |
|---|---|
| `is-selvaggia` 9 | gullfoss 11:15, gjain 13:50, haifoss 15:45, in Hella about 18:30. The latest sunset to respect is 18:56, on 30 September; the route runs only from July to September, as `is-gjain` does |
| `is-costa-sud` 2 | gullfoss 10:00, strokkur 11:05, seljalandsfoss 14:30, in Vík about 16:35 |
| 4 | fjadrargljufur 12:00, dyrholaey 15:00, in Vík about 16:10 |
| 5 | reynisfjara 09:00, skogafoss 10:45 (was 10:00), in Reykjavík about 15:05; new `plan_b` for the waves at Reynisfjara |

`is-fjadrargljufur` is on day 4 of `is-costa-sud`, on the way back, because day 3 already has more than 9 hours outside. With flights at any of ten hours tried, in July and September, no stop of `is-costa-sud` is lost.

**Days still to write, when the photos are there.** Run `tempi.ps1` first.

| Route, day | Stops |
|---|---|
| `is-ring-road` 4 | hellulaug 08:15, kolugljufur 14:00 |
| 7 | rjukandi 10:00, studlagil 11:00, hengifoss 15:30 (now 14:20) |
| 8 | hvalnes 12:30, stokksnes 14:00, hoffell 16:15 |
| `is-selvaggia` 3 | dynjandi 08:50, drangsnes 13:30 |
| 4 | borgarvirki 10:15, kalfshamarsvik 12:30, glaumbaer 15:00 |
| 8 | hveravellir 11:00, kerlingarfjoll 14:00, highland-baths 17:15 |
| 9 | hjalparfoss: the day is full now. It could take the place of gjain: gullfoss 12:15, hjalparfoss 14:30, haifoss 16:15 |

`is-sugandisey` is in `is-selvaggia` 2 at 08:00 since 24 December 2026: the app now offers one more night when the main visit of a day is lost.

**To decide**

- `is-ring-road` 9: `is-falljokull` (guided, about 95 €) could take the place of `is-fjadrargljufur`, with a `plan_b`. It has no photo yet.

The other places stay outside the routes: day 1 must not grow, and days 6 and 10 of `is-ring-road` and 5, 6, 7 and 10 of `is-selvaggia` are full.

**Checks on what is in this branch** (24 December 2026, second round): the validator refuses nothing; `prova-valida.ps1` 182 of 182; `prova-componi.js` 56 of 56; `prova-voli.js` 60 of 60; `prova-abbina.js` 22 of 22. `sommario.json` changes: the coordinator runs `build.ps1`. The three trips at 390x844, five screens each, the two changed ones also in September: no errors. Not tested: the online map (no internet in that test) and a real phone.

## Iceland without a car: two routes, online since 26 December 2026

| Route | Days | Months | Beds | About, for two |
|---|---|---|---|---|
| `is-reykjavik-senza-auto` | 6 | May to September | Reykjavík 5 | 155 € a day each |
| `is-vestmann-senza-auto` | 8 | June, July, August | Reykjavík 3, Heimaey 3, Reykjavík 1 | 185 € a day each |

Both KEF - KEF, `vehicle` "public". 11 new places, 3 links (`is-bus-aeroporto`, `is-bus-landeyjahofn`, `is-traghetto-vestmannaeyjar`), base `vestmannaeyjar`, hub `landeyjahofn`, `prices.local`, one period, 10 photos, 10 chapters (one waits for its place), 2 drafts (`is-videy`, `is-eldheimar`). The two day tours are blocks with `pickup` and `guide`: `duration_h` includes the ride.

**Why these.** The boat runs 8 times a day in summer and the bus meets it. Left out after reading the timetables: bus 52 to Vík, Skaftafell and Höfn (4 days a week, one ride), bus 57 to Akureyri (6 h 35; used since 30 December 2026 in the 13-day trip, see below), Reykjadalur (the stop is an hour on foot from the start of the path), the highland bus (31,800 ISK).

**Six days and not five (decided by the lead chat).** With 5 days a tour ended at 16:30 the evening before the flight, and a take-off at 05:00 had not 9 hours of rest. Day 5 is now easy, free and in town (`is-tjornin`, `is-orto-botanico`), and it is the reserve when wind stops a tour. Tried: take-off at 05:00 and 05:30, landing at 01:30 and 02:00, all work; with the south coast tour stopped on its day the app swaps days 3 and 4, with the Golden Circle stopped it swaps days 4 and 5.

**The way back from a tour with `pickup`, a fault of the test.** `voli.js` and `componi.js` count no road between the block and its base, both ways. `prova-voli.js` line 65 does so only on the way out, and wants at most 60 minutes on the way back: so it says NO on `is-reykjavik-senza-auto`. The app chat was asked to correct it; not touched here. In a copy with the pair looked up both ways, `'^is'` gives 220 of 220.

**Tests, 26 December 2026, with main (Egypt) inside:** `build.ps1` refuses nothing; `prova-abbina` 35, `-componi` 244, `-costi` 23, `-spese` 40, `-google` 34, `-privacy` 42, `-vecchi` 4, `-scambi` 28, `-pagine` 100, `-trasloco` 28, all green; `prova-voli` in five parts, one NO in each, always the same line ("una tappa chiusa nel suo giorno"), only with the words "a reykjavik senza auto e senza treno". Both trips opened at 390 x 844, every day open (May and September; June and August): no page errors, nothing wider than the screen. Not looked at: the live map, a real phone.

**Uncertain.**
- Summer 2027 buses are not out. Hours read: winter 2026-27, and summer 2026. The boat at 12:00 out and at 09:00 back fits both. No `at` and no `runs` on that bus.
- Bus fare to the port, 6,000 ISK: only from a web search (two travel sites). The place says so.
- South coast tour: the hour of departure was not read, so no `at` and no `open`.
- Bus 55: 1 h 30 with the change is our estimate; Fjörður to the airport is 43 minutes in the timetable. Price of the Flybus not found.
- Festival 2027 (30 July to 1 August): from the rule, not announced.
- Sundhöll pool, 1,500 ISK: from a web search. Church tower: 1,400 on one page, 1,500 on others.
- Photos: `eldfell` is the lava field, not the top; the page of `thingvellir` names the park only in the tags; `orto-botanico` shows lilies of the garden, not the place.
- Botanical garden: 10 to 19 on the city's tourist site, 10 to 22 on another page: `open` keeps the shorter one. Laugardalslaug pool: price only in an old page, so it is not written.

**`is-eldheimar` is a draft only for the photo.** The first one was a yellow house of the town, and people would take it for the museum: removed. Unsplash has no photo of the museum (`eldheimar` and `eldheimar-museum`: 0). Hours, price and position are checked. Day 5 of `is-vestmann-senza-auto` has it in `waiting`, with a free afternoon; the plan B of days 5 and 6 names it for wind and rain. When there is a photo: back in `blocchi.json` with `photo`, and at 14:30 on day 5.

**Third day trip.** Viðey by boat (2,500 ISK) is a draft: no photo on Unsplash, and in September the boat runs only at weekends.

**Searched on Unsplash, nothing usable:** the Eldheimar museum, the top of Eldfell, Viðey, the pools of Reykjavík, the Árbær museum, the old harbour.

**Closed to this network:** icelandia.com, flybus.is, vegagerdin.is, sliceoficeland.is, elding.is, hallgrimskirkja.is, reykjavik.is, harpa.is. `airportdirect.is` says no to programs in robots.txt: not opened. `straeto.is` forbids `/api/` and the pages of single stops.

**Next:** 1. in spring the summer timetable of buses 51, 53 and 55, and the fare; 2. a photo for Viðey; 3. the hour of the south coast tour.

## Iceland without a car, third route: the north by bus, 30 December 2026

| Route | Days | Months | Beds | About, for two |
|---|---|---|---|---|
| `is-nord-senza-auto` | 13 | June, July, August | Reykjavík 3, Akureyri 1, Húsavík 2, Akureyri 1, Reykjavík 2, Heimaey 2, Reykjavík 1 | 195 € a day each |

KEF - KEF. New: base `akureyri`, 4 bus links, 7 drafts with facts read and no photo (`is-akureyri-chiesa`, `is-akureyri-orto`, `is-akureyri-vecchia`, `is-hrisey`, `is-siglufjordur`, `is-geosea`, `is-museo-balene`). The route uses only places that were already ready.

**The buses exist.** Official sheet, 1 June to 31 August 2026 (visitakureyri.is, `public-transport-summer-2026.pdf`); summer 2027 is not out. Paid on board, no booking.

| Bus | Outward | Back | Fare, ISK |
|---|---|---|---|
| 57 Mjódd - Akureyri | 14:48-21:23; Sat 15:02-21:37; Sun 15:02-21:43 | 13:49-20:25; Sat, Sun 14:03-20:39 | 13,200 |
| 79 Akureyri - Húsavík | Mon-Fri 08:32, 16:32, 19:52; Sun 13:37, 20:17; **no Sat** | Mon-Fri 06:35, 14:35, 17:58 (Goðafoss 07:12, 15:12, 18:35); Sun 11:30, 17:30 (12:07, 18:07) | 3,600; Goðafoss 1,800 |
| 78 Akureyri - Siglufjörður | Mon-Fri 08:22, 12:22, 16:42; Sun 19:42; **no Sat** | Mon-Fri 06:30, 10:30, 14:45; Sun 17:50 | 3,600; Dalvík 2,400 |
| 56 Akureyri - Egilsstaðir | 16:35, Goðafoss 17:12, Mývatn 17:57, 20:04 | 08:30, Mývatn 10:36, Goðafoss 11:16, 11:58; both Mon-Fri and Sun | 10,800; Mývatn 3,600 |

The planned timetable file (GTFS, "Based on data from ASHB") has other hours for June 2026: the sheet wins. The winter file confirms bus 57 every day. Hrísey ferry: every two hours, 2,000 ISK return. The fare Húsavík - Goðafoss alone was not found: `null`, and the note says so.

**Days of the week.** Tried with a start on each of the seven days and four pairs of flight hours. Landing on a Tuesday, day 5 falls on a Saturday (no bus 79); on a Sunday, day 7 does. The app says it, and the text of the route too. The other five days need no change.

**What it gave.** Answers without a car with fewer than three trips: 476 to 466 of 29,700, with none 14 as before. The estimate said -82, but it had invented a cheap trip: the real one is in the high band (beds 86, food 54, tickets 49, local 5). It is proposed in 497 answers and first in 184.

**Looked at** at 390x844: the card and a trip made for July, with days 4, 5, 6, 7 and 10 open: no page errors, nothing wider than the screen. Not looked at: the live map, a real phone.

**Next:** 1. in spring the summer 2027 sheet, all four links; 2. photos for the 7 drafts (leads in `stato/foto.md`), first the church and the botanical garden of Akureyri for day 5; 3. `is-earth-lagoon` says 58 €, the 2026 sheet of opening hours (same site, `activities-and-opening-hours-summer-2026.pdf`) says 11,900 ISK, about 88 €. **Do not answer our programs:** wp.straeto.is, whalemuseum.is.

## Opening hours of Glaumbær, 28 December 2026

`is-glaumbaer` has `open` 10:00-15:00. The page of northiceland.is, opened again on 28 December 2026: 20 May to 20 September every day 10-18; from 1 April to 19 May and from 21 September to 20 October only on weekdays, 10-16. The shorter one counts. It still gives the prices of 2023 and 2024.

**A day that can clash:** `is-selvaggia` goes there on day 4 at 14:00, also in September. On a Saturday or Sunday after 20 September (25 and 26 September 2027) the farm is closed. `closed_days` cannot say "from 21 September", so only the warning says it.

## Opening hours in `open`, 29 December 2026

18 of the 20 places without `open` have it now.

- `is-vidgelmir` 09:00-16:30: guidetoiceland.is, page of the cave, read on 29 December 2026: every day 9 to 18; one hour and a half before closing. The hour of each tour is seen only when one books. The site of the cave is closed to this network.
- **`"light"`, our judgement:** nature beside the road or on a trail, no gate and no closing hour in the text or in the source: `is-dynjandi`, `is-godafoss`, `is-aldeyjarfoss`, `is-dimmuborgir`, `is-hverfjall`, `is-hverir`, `is-dettifoss`, `is-askja`, `is-kerlingarfjoll`, `is-haifoss`, `is-hengifoss`, `is-hvalnes`, `is-jokulsarlon`, `is-svartifoss`, `is-kolugljufur`, `is-asbyrgi`. `is-stokksnes` has a ticket, but guidetoiceland.is says "all days, 24 hours".
- **Left empty:** `is-husavik`: northsailing.is is closed to this network, and the other pages do not agree (9:00 in one, 13:00 every day in another). `is-costa-sud-bus`: re.is opened again, the hour of departure is only in the booking.
- `is-ring-road` day 6, `is-dimmuborgir` from 18:00 to 19:00: on 30 September the sun sets at 18:44. Corrected on 29 December 2026, with Daniele's yes: `is-hverir` 16:05 (was 17:00) and `is-dimmuborgir` 17:30-18:30, in the light in every month of the trip. `tempi.json` gives 53 minutes from Dettifoss to Hverir and 31 from there to Dimmuborgir: with the old hours the second drive did not fit. The free time after Dettifoss goes from 87 to 32 minutes.
- **`is-glaumbaer` read again** on northiceland.is on 29 December 2026: the same as on the 28th. 25 and 26 September 2027 are still the days to look at in `is-selvaggia`.

## Rain plans, 30 December 2026

11 days in the four car routes have a `plan_b` for rain and strong wind (none of these routes has a variant): shorter walks, falls seen from below, road 332 to Háifoss left out. Nothing about hours, stops or order was changed.

Places named in them, each read on its own page on 30 December 2026:

| Place | Read |
|---|---|
| Lava Centre, Hvolsvöllur | every day 08:30-17, 1 June - 31 August until 19, adults 5200 ISK (lavacentre.is) |
| Skógar Museum | 362 days a year, June-August 9-18, September-May 10-17 (skogasafn.is). Price not read |
| Bjarnarhöfn shark museum | 10-17, 2200 ISK; the page says closed from 19 October, reopening April 2027 (bjarnarhofn.is) |
| Þjóðveldisbærinn, Þjórsárdalur | 1 May - 15 October, every day 10-17:30, 2500 ISK (thjodveldisbaer.is). That it is under a roof is our reading: it is a rebuilt farmhouse |
| Skaftafell visitor centre | open all year (vatnajokulsthjodgardur.is) |

Not read (connection refused from here): Þórbergssetur (thorbergur.is), Skriðuklaustur, the East Iceland museum (minjasafn.is). So the days of Hengifoss and Stokksnes name no place indoors. Some of these could become places of the catalogue: they need a photo.

## Facts that said "da verificare", 30 December 2026 (facts chat)

- Dynjandi parking fee: westfjords.is and ust.is say it is paid, no amount in the page text. Unchanged.

## Read again as a traveller, 31 December 2026 (re-reading chat E)

All 8 routes, day by day; the daylight on every start date. Order of days, nights, titles and ids are the same.

**Corrected**
- **`is-selvaggia` in September.** The Baldur ferry leaves at 9 only on Tuesday and Thursday (ferja.is, timetable from 1 September 2026), never on Saturday, so the drive to Látrabjarg could end in the dark. The `plan_b` of day 2 says it, and no longer moves Látrabjarg to the next morning, which already has almost 6 hours of driving. The route text says to leave in the first days of September: the Highland tracks usually close from the middle of the month (vegagerdin.is).
- **17 June.** Bus 79 Akureyri-Húsavík follows the Saturday timetable, so it does not run (straeto.is): `closed_dates` on the three links, a `period`, and the route text of `is-nord-senza-auto` names the landing days to avoid.
- **Bus 79 and bus to Landeyjahöfn.** The hours we wrote as "summer" were good only from 1 June to 16 August 2026 and from 20 July to 23 August 2026. After 17 August the last bus at Goðafoss passes at 18:27, not 18:35. Written, with the holiday timetable of the first Monday of August.
- **`is-reynisfjara`:** falling rocks, and at the end of December 2026 only the viewpoint was open, even without the red light (safetravel.is).
- **`is-jokulsarlon`:** the car park works were 2-7 October 2026 and are over. In their place, icebergs and sneaker waves.
- **`is-landmannalaugar`:** usual opening of the F208 and the parking place to book (fi.is).
- **`good_to_know`, new:** Reykjanes volcano, wind and car doors, sleep before driving after a night flight, kilometre tax from 1 January 2027, the fee for the Golden Circle that parliament is discussing.

**Looked at and right:** no outdoor visit ends after sunset, on any start date. Tight: `is-ring-road` reaches Reykjavík about 26 minutes after sunset with the last September start; `is-selvaggia` day 2 arrives about 10 minutes before. No stop is on the Reykjanes peninsula near Grindavík. The Foreign Ministry's page was read. No text contradicts the New Year 2027 prices.

**Not read:** icelandmonitor.mbl.is and mbl.is answer 403 (closed). The summer 2027 timetables were not out.

**Only proposals**
- `is-selvaggia`: consider ending its season earlier, so that it does not start after about 5 September. The app cannot limit part of a month today.
- Kilometre tax: 8.05 ISK a km is about 6 euro every 100 km. Our car costs may not count it.
- In spring 2027 read again the timetables of buses 51, 53, 55, 57 and 79 and of Baldur, the access to Reynisfjara, and whether the Golden Circle fee was approved.
