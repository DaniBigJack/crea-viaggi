# Lapponia finlandese (`lapponia-finlandese`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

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
