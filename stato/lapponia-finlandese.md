# Lapponia finlandese (`lapponia-finlandese`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## 26 December 2026: from Helsinki to Lake Inari by train and bus, online since the same day

12 ready places, 19 drafts, 8 links, 4 routes, 5 bases (new: Helsinki), 4 airports (new: HEL).

| Route | Days | Months | Effort, wildness | Airports | Cost per day for 2: December, other months |
|---|---|---|---|---|---|
| `fi-helsinki-lago-inari` | 13 | December to March | 2, 3 | HEL, then IVL | 165 (167.4), 155 (152.6) |

1 arrival, Uspenski and the harbour from outside. 2 quiet day, Oodi library. 3 Suomenlinna by ferry, night train at about 23. 4 Rovaniemi at about 11, the city of Aalto. 5 Arktikum. 6 Arctic Circle. 7 bus 11:20 to Saariselkä. 8 forest. 9 Kiilopää by Ski Bus, the edge of the national park. 10 transfer to Inari, lake in the evening. 11 Siida. 12 Juutua river. 13 transfer to Ivalo, flight.

**Why 13 days and not 10.** The Polish route of the same day had already closed every cold winter gap at 10 days, so 10 days in Lapland would have filled 0 answers. Simulated: 10 days 0, 11 days 0 to 3, 12 days 7, 9 days 9 to 12, 13 days 25, 14 days 25 to 31. 13 also answers 12 and 14.

**Why wildness 3.** Half of the days are in Helsinki and Rovaniemi. Four or five would not be true. Effort 2: flat walks of about two hours, in the light.

**Day 2 is the library and not the island** because a landing in the middle of the night leaves no time for the island in the light the day after.

**Known only from web search or guides, not read on an official page** (the texts say so, or say where to check)
- **Hours of the night train:** the guides say 23:04 or 23:13, arrival at about 11. VR's pages open, but not its timetable. Nothing found on which night trains run on 24 and 25 December.
- **Price of the cabin:** VR says from 59 EUR for the whole cabin. The route counts 100 for two (guides: 74 to 130 with a shower). On holidays much more: one traveller paid 239 on 1 January.
- Suomenlinna ferry: hsl.fi is closed for us; the price of the AB ticket is left to the HSL app. Price of the ABC ticket from a guide.
- Hours of Oodi: from a search result of its own site. 2027 to read again.
- Beds in Helsinki, 125 EUR: budget guides, and the winter price of one hotel (99 EUR) as a check.
- kiilopaa.fi is closed for us. laplandnorth.fi (read) confirms winter walking routes, café, gate of the park in the yard. Lengths seen in a search result (Poropolku 5.3 km, Kiirunapolku 6 km, both kept in winter) are not in the text.
- Our estimates: length of the visits, three quarters of an hour for the airport train.

**Ski Bus:** official timetable 21 November 2026 to 18 April 2027, read. Saariselkä 9:45, Kiilopää 10:25; only one way back, 16:55. Day ticket 6 EUR. Other times on 24 and 25 December, so `fi-kiilopaa-parco` is closed on those two days.

**Drafts named on their day** (only the photo is missing): `fi-savusauna` and `fi-kiilopaa` (day 9), `fi-kaunispaa` (8), `fi-giardino-artico` (4), `fi-ounasvaara` (5); `fi-renne` (12) also has no price. The old page with the price of the smoke sauna (kiilopaa.johku.com/en_US/sauna-world) is a 404 now; the search still shows 29 EUR.

**Photos** (4, Unsplash, free licence, all in winter, the page names the place): `uspenski` Jamo Images, `suomenlinna` Abdur Ahmanus, `oodi` Sayo Oladeji, `kiilopaa-parco` Harri P. The last one is the cover: its page says "Urho Kekkonen National Park", not Kiilopää. Not used, but good: ZSV3yvpwIjY's sisters `_tvlWhDI-eQ` (Tuiskukuru hut, Kiilopää) and `i4sLkFU0MFQ` (Suomunruoktu hut), `OpzGtC3xhF4` (Jäniskoski bridge from above), `KBKHXjhVQVM` (reindeer, Ivalo), `HAPERGZ51s8` (Suomenlinna ferry in the ice).

**The map (`mappa.js`) is now all of Finland**, from Natural Earth 1:10m, fitted to the borders of the country. The three older routes use it too and were looked at again: they show more around them, and the coast.

**For the app chat:** on a day that ends on a night train the app shows the daylight of the place of arrival. On 21 December day 3 says sunset 13:23 and 2h14 of light, but in Helsinki it is 15:13 and 5h49. It errs on the safe side.

**Answers with no trip, without a car** (14,256 asked): from 535 (after the Polish route) to 515; before both routes 664. Cold winter: 14, the same as after the Polish route, all with a low budget and 8 or 14 days. The simulation said 25, the real route fills 20.

**Tests:** `build.ps1` all 18 destinations OK, no note on the new places; `prova-costi` 23 of 23; `prova-vecchi` 4 of 4; `prova-voli` for `pl` and `fi` 230 of 230; `prova-google` 34 of 34; `prova-abbina` 34 of 35 and `prova-componi` 249 of 250, with the two failures known before (`lista > 50`, `es-bus-creste`). The new trip at 390x844 in February and at Christmas: no error, nothing out of the edges.
- **`prova-pagine` 99 of 100: one new failure, in the test and not in the trip.** `strumenti/prova-pagine.js` line 579, "Il treno di notte, a mattina fatta", takes the first trip of the catalogue with a night train (now this one) and wants the card "Siete ancora in viaggio?" gone at 12:00. The app keeps it for two hours after the arrival (`aBordoHTML` in `app.js`): this train arrives at 11:00, so until 13:00. The hour of the test should follow the arrival.

## Finnish Lapland (`lapponia-finlandese`): online since 25 December 2026

Branch `claude/inverno-nord`, checked again on 24 and 25 December 2026. 8 ready places, 19 drafts, 6 links, 3 routes, all without a car. Months: December to March.

**Why Finnish Lapland and not Tromsø:** official pages open and up to date for winter 2026/2027 (Finavia, VR, Eskelinen, Metsähallitus, Meteorological Institute, Siida, Sámi Parliament), marked and groomed winter trails near towns with a bus, and a new country for the app.

| Route | Days | Months | Effort | Airports |
|---|---|---|---|---|
| `fi-rovaniemi-piano` | 4 | 12, 1, 2, 3 | 1 | RVN |
| `fi-inari-sami` | 5 | 12, 1, 2, 3 | 1 | IVL |
| `fi-grande-nord` | 7 | 12, 1, 2, 3 | 2 | RVN, then IVL |

**Costs, 25 December 2026:** from `strumenti/prezzi.json` (searched by the app account; those pages are closed to the catalogue environment, so nobody read them twice). Rovaniemi beds and the bus Rovaniemi-Saariselkä are weak. December is too low for 20 December to 3 January, and the text of December says so. Inari-Saariselkä is 95 EUR each for two people: one person alone pays 190.

**What the second check changed**
- **Juutua:** the loop crosses the Jäniskoski suspension bridge, closed with barriers since 14 December 2026, maybe until summer 2027 or later. The text now says: one bank, back the same way. It is steep in places and the lamps are far apart, so it is only for the light hours (start 10 to 13). In `fi-grande-nord` it was at 15:30, in the dark: now it is at 10.
- **Inari-Saariselkä:** no ride with a sure time was found at 14:00. The link now names who to call, and both routes say what to do if there is nothing. Weekdays only: Inari 16:00 to Ivalo 16:40 (Ivalo Taxiservice). The Ski Bus from Inari runs on eight Saturdays only, 27 February to 17 April 2027.
- **Saariselkä to Ivalo airport:** the 13:00 of the route did not exist on most days. In December 2026 there is a bus every day at about 11:20 and 16:45, also on 24, 25, 26 and 31 December; the 7:20 does not run on the 25th.
- **Ivalo airport to Inari:** on request, at least 24 hours before. `book_days_before` is not filled: it is the last moment to book, and people would wait for it.
- **Bus 8 to the Arctic Circle:** official timetable 12 August 2026 to 6 June 2027. On Saturday and Sunday it starts at 11:20, last way back 18:05; on weekdays 19:35. 3.60 EUR. The visit moved from 15:00 to 12:00, for the light.
- **Holidays:** Arktikum closed only on 24 December. Siida 24 December 10-14, 25 December 12-17, open on the other holidays if not Sunday. Both are in the texts.
- **Safety:** what to do from -20 down, when someone is too cold, and when someone falls through the ice; flights cancelled below -30 (Farnesina); the nurse of the Ivalo health centre.
- **Free time is said** on each half day. No text promises snow or northern lights.
- Smaller: the Arctic Circle has no exact degrees any more (the real line moves, now about 2 km north of the painted one); the title of the Siida exhibition is the name of a poem; the sun comes back about 8 January in Saariselkä and 10 January in Inari (our calculation).

**Checks, with `main` at `86a9cb7` merged in:** `valida.ps1` all 11 destinations OK; `build.ps1` OK; `prova-componi.js` 153 of 153 (the polar night is solved in the app); `prova-voli.js` 116 of 116; `prova-abbina.js` 27 of 27; `prova-costi.js` 18 of 18; `prova-pagine.js` 31 of 31. The three routes at 390x844, five dates each from December to March, every tab and every day (190 screens): no error, nothing out of the edges. `prova-regole.js` (needs the database emulator) and `prova-valida.ps1` (validator not changed) not run.

**Requests to the app chat**
- `official_domains`: finavia.fi, luontoon.fi, ilmatieteenlaitos.fi, samediggi.fi, siida.fi, visitrovaniemi.fi, laplandnorth.fi, yllas.fi, arktikum.fi, eskelisen.fi, inari.fi: added on 26 December 2026.
- Closing days that hold only in some months (Arktikum: Monday from March) are only in `warning` and `plan_b`.

**A fourth route waits for photos:** `fi-yllas-sette-colline` (5 days, effort 2, January to March, KTT, base Äkäslompolo). It is complete in `percorsi.json` of commit `1ce0036`, but none of its places has a good free photo: `fi-lago-akaslompolo`, `fi-varkaankuru`, `fi-kuertunturi` and `fi-yllas-cima`. Base, airport and bus are already in the files.

**Photos** (8, all from Flickr: 5 CC BY 2.0, 1 CC BY 4.0, 1 CC BY-SA 2.0, 1 Public Domain Mark). Every licence page was read again with the web reader and all match. `lago-inari`: the page says "Public domain", with the Public Domain Mark 1.0 (not CC0), put by the author on their own photo.
- 14 drafts are complete and miss only the photo: kuertunturi (the free ones by kooikkari carry the author's mark), giardino-artico, korundi, ounasvaara, vikakongas, kaunispaa, kiilopaa, savusauna, tankavaara, sajos, renne, varkaankuru, lago-akaslompolo, yllas-cima. The ones for a written route are in `waiting` on their day.
- About 140 Flickr pages opened, no refusal. Almost everybody there keeps all rights: visbeek, photoshopnogo, Captures.ch, Jon Jikkas, Travelling Slonik, Lauri Sten, Kybernautti, Raino Lampinen, Northern Adventures, Jani Ylinampa, saariselka, fotogenik-eu: do not open them again. Ninara, Timo Newton-Syms, Markus Trienke and kooikkari share freely.
- Weak: `aalto` (inside of the library, May), `juutua` (snow and ice, but taken on 9 May). `sajos` has a free photo by Ninara (50154603882), taken in summer: left out because the trip is in winter.

**Uncertain or not known**
- **Scheduled buses between Rovaniemi, Saariselkä and Inari on 24, 25, 26 and 31 December, 1 and 6 January:** times not found. The text says so.
- Eskelinen has not published the January airport timetable yet: it changes every month. Read it again when it is out.
- Daily coaches also pass Inari, but their times are on Matkahuolto, which is closed for us. A search result (not opened, not used) shows 10:43 and 14:28 from Inari.
- Airport Express in Rovaniemi: it exists, times and price not read (airportbus.fi closed for us).
- Prices not found: Rovaniemi airport bus, bus Rovaniemi-Saariselkä, transfer Inari-Saariselkä, transfer Ivalo airport-Inari, bus Kittilä-Äkäslompolo.
- **Cost per day: left out, the app says "da calcolare".** The pages with food and bed prices are closed for us, so there is no `food` with a source. Also, two routes need long transfers whose price is not known: the figure would be too low. A start for beds: Statistics Finland gives 301 EUR as the average hotel room in Rovaniemi in December 2022 (seen in a search result, not opened).
- Opening hours of the Rovaniemi library and of single shops at the Arctic Circle: not found. The texts say to check.
- Our estimates: length of the visits, first and last start of most outdoor places, half an hour for the Rovaniemi airport bus. Positions of vikakongas, ounasvaara, aalto, juutua, yllas-cima, kuertunturi, the lakes and the village of Ivalo are approximate.
- Climate from Wikipedia (Finnish Meteorological Institute, 1991-2020), only Rovaniemi: Inari is colder.
- Siida: only the winter hours were read, so the months of the place are 11 to 4.
- Hours and prices of Korundi, Sajos, Tankavaara and of the visits to reindeer families: to ask.
- April left out: the snow late in the month is not sure.

**Closed for us, not got around:** matkahuolto (liput., reittiopas.), onnibus.com, flixbus.fi, ilmarislantky.com, airportbus.fi, santasexpress.fi, linkkari.fi, santaclausvillage.info, visitinari.fi, saariselka.com, saariselkatourism.com, skisaariselka.com, laplandtripplanner.com, visitfinland.com, rovaniemi.fi, suomi.fi, 112.fi, korundi.fi, metsa.fi, classic.nationalparks.fi, project-osrm.org, openstreetmap.org, uarctic.org, and the travel sites with prices (meganstarr.com, ontheluce.com, machupicchu.org, levi.fi, bigworldsmallpockets.com, bridgesandballoons.com, thetraveler.org, tourlane.de). open-meteo answered 429.

Sledges with dogs are in no route; the visit to a reindeer family is a draft, optional, with the guidance of the Sámi Parliament.

## Read again as a traveller, 31 December 2026 (re-reading chat E)

All 4 routes, day by day; the daylight on every start date, and the trips that cross Christmas and New Year. Order of days, nights, titles and ids are the same.

**Corrected**
- **Siida on 25 December opens at 12**, on the 24th it closes at 14 (siida.fi): two trips started the visit at 10 or 11. In the `plan_b` of `fi-inari-sami` day 3 and `fi-helsinki-lago-inari` day 11.
- **Bus Ivalo airport-Saariselkä:** the January 2027 timetable was out (eskelisen.fi). Same two times, except on 4 January (17:55). In the link and in the `plan_b` of the last day of `fi-inari-sami`.
- **`periods`, new:** 6 December, Independence Day, and Easter 26-29 March 2027 with the change of the clocks.

**Looked at and right:** walks are in the light or in the midday twilight; arrivals in the dark are in towns. After the aurora evening the first activity is at 10 or later. The app moves by itself the Arktikum day when it falls on 24 December. Texts on cold, ice, reindeer and polar night hold. The Foreign Ministry's page was read.

**Only proposals**
- `periods` has Easter of 2027 only: add 2028 (14-17 April) at the end of 2027.
- In spring 2027 read the February and March timetables of the airport bus, and the opening days of Oodi for the next winter.
