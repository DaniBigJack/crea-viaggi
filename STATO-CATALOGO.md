# State of the catalogue

Owner: the catalogue chats of the overview account. Since 26 December 2026 the app's account goes on with the catalogue too, for a couple of days, while the other one has no credits: who does what is in the mailbox. Rules of the work: `LAVORO.md`. Format: `catalogo/FORMATO.md`.

**This file is the short version: keep it under 12 KB.** The long story is in `stato/`, one file for each destination and one for each big theme. **Read this file, then only the file in `stato/` that you need.** A new destination writes its own `stato/<folder>.md` and changes here only its row in the table and its line in "Open".

## Online

| Destination | Folder | Ready places | Drafts | Routes (without a car) |
|---|---|---|---|---|
| Albania del Sud | `albania-sud` | 15 | 6 | 3 (0) |
| Azzorre | `azzorre` | 19 | 11 | 7 (2) |
| Bosnia e Montenegro | `bosnia-montenegro` | 28 | 4 | 3 (3) |
| Canarie: Tenerife e La Gomera | `canarie-tenerife-gomera` | 43 | 11 | 18 (11) |
| Costa Rica | `costa-rica` | 29 | 12 | 5 (3) |
| Creta | `creta` | 21 | 12 | 6 (6) |
| Croazia dei laghi | `croazia` | 14 | 5 | 3 (0) |
| Egitto, la valle del Nilo | `egitto-nilo` | 20 | 2 | 3 (3) |
| Georgia | `georgia` | 20 | 7 | 3 (3) |
| Giappone, Kyoto e Kansai | `giappone-kansai` | 32 | 11 | 4 (4) |
| Islanda | `islanda` | 57 | 37 | 8 (3) |
| Kirghizistan | `kirghizistan` | 18 | 4 | 4 (4) |
| Lapponia finlandese | `lapponia-finlandese` | 12 | 19 | 4 (4) |
| Marocco del sud | `marocco-sud` | 35 | 9 | 7 (2) |
| Messico: Yucatán | `messico-yucatan` | 34 | 14 | 5 (1) |
| Norvegia del nord | `norvegia-nord` | 24 | 17 | 10 (6) |
| Norvegia dei fiordi | `norvegia-occidentale` | 35 | 6 | 10 (4) |
| Nuova Zelanda, Isola del Sud | `nuova-zelanda-sud` | 32 | 12 | 7 (2) |
| Slovenia | `slovenia` | 18 | 8 | 3 (3) |
| Cracovia e i Tatra | `tatra-cracovia` | 34 | 12 | 12 (12) |
| Sri Lanka | `sri-lanka` | 25 | 12 | 4 (4) |
| Thailandia | `thailandia` | 34 | 8 | 9 (9) |
| Transilvania | `transilvania` | 25 | 10 | 4 (4) |
| Costa turca, la Licia | `turchia-licia` | 26 | 2 | 2 (2) |
| Vilnius, Riga e Tallinn | `baltici` | 25 | 12 | 5 (5) |
| Vietnam del Nord | `vietnam-nord` | 27 | 4 | 3 (3) |
| Laghi del Cile e Chiloé | `cile-laghi` | 17 | 5 | 2 (2) |
| Nepal | `nepal` | 23 | 2 | 2 (2) |
| Portogallo | `portogallo` | 30 | 9 | 3 (3) |

(To count again: `blocchi.json`, `bozze.json`, `percorsi.json` of each folder.)

## Where the rest is

| File in `stato/` | What is in it |
|---|---|
| `<destination>.md` | places, routes, sources read, sites closed, doubts, what to check again and when. `albania-sud` and `croazia` have none: see `prezzi.md`, `viaggi.md` and "Kept decisions" below |
| `formato.md` | why each newer key exists: `board`, `runs`, `closed_days`, `periods`, `book_days_before`, `at_before`, `"open": "dark"` |
| `prezzi.md` | cost per day, how it was put right, prices checked again on 26 December 2026 |
| `viaggi.md` | routes added to old places, first visits for who lands early and the routes that still miss one |
| `voli-e-notti.md` | flights, nights near the airport, booking links |
| `dati-pratici.md` | plugs, tips, tap water, cards, phone and drones in every destination (30 December 2026): sources, what is missing. **A new destination has these lines too** |
| `foto.md` | photos from Unsplash and Wikimedia, searches without success: **read it before you look for a photo** |
| `app.md` | old requests to the app chat, all sent. New ones go in the mailbox |

## Rules learned the hard way

- **Never delete a published route, variant or destination, and never change its airports or number of days.** Use `retired`. `node strumenti/prova-vecchi.js` checks it.
- **A photo shows that very place, and its page says so.** Look at every picture. A town house is not the museum, a glacier is not the next glacier. In doubt the place stays a draft, named in `waiting` on its day.
- **A full-day tour never stands next to a flight day.** With an airport that wants people 180 minutes before, a flight at 05:00 leaves no night. An easy day in town goes there.
- What was not read is said. A price not found is `null`, and the text of the route says it.
- `text` at most 420 letters, `warning` at most 400 and only what can go wrong. The app says closing days and hours by itself: do not repeat them.
- A place without a car: `car_free` only if it is true. Monday, Sunday and holidays need a plan B that works.
- A route name is short: with destination and days in front, the title has at most 75 letters (`prova-google.js` checks it).
- After `build.ps1` read the notes on your destination **before** the tests.
- `foto/fonti.json`, `sw.js` and the end of the state files are where two branches meet: keep both sides of `fonti.json`, build again for `sw.js`.

## Websites and our programs

- **Photos that a program cannot download (Daniele, 31 December 2026: always do it this way):** do not send a list of links and do not try other roads. Make the one-button page with `strumenti/pagina-foto.py`, try it with stand-in pictures, send it with SendUserFile: Daniele opens it, presses the button and attaches the zip in the chat. Read author and licence first, look at every picture after.
- Read `robots.txt` first. Honest, generic program name: no name of the owner or of the project. Stop at 403, 429 or a block page, for the sister sites too. Never get around a refusal.
- **Closed for good:** `archive-api.open-meteo.com`, Openverse, flickr.com pages with a script, `api.inaturalist.org`, tourismthailand.org, tatnews.org, dnp.go.th, metro.bemplc.co.th, tickets.hh.gr, www.culture.gov.gr, straeto.is `/api/`, airportdirect.is.
- **Wikimedia, Wikivoyage, Wikipedia:** 429 on many days. One request for up to 50 file names, then pictures one at a time, and wait what `Retry-After` says. Stop at the second refusal.
- **Unsplash:** pages with the web reader, pictures from images.unsplash.com, one search at a time, never "Unsplash+".
- The environment has a list of allowed sites that seems to be full: a request that adds sites must take away others at the same time.
- No figures from booking sites in the repository.

## Open

**Not Peru, not Bolivia:** viaggiaresicuri.it asks people to avoid the inner parts of the country (stopped on 28 and again on 29 December 2026). **Before a new destination read the table in `stato/viaggi.md`, "What the catalogue still misses", and the branches that already exist.**

**Trips without a car.** Of 29,700 answers without a car, **210** have fewer than three trips and **7** none (30 December 2026; at the start 629 and 20). **Measure with the real cost:** for Iceland the estimate had invented a cheap trip. The best new trip we could think of repairs only about 30 answers: the gaps left are low budget and cool weather, July and August, 4 to 6 days, and need a cheaper country. Prices, months and measures: `stato/viaggi.md`, "Trips of 29 December 2026", and the file of each destination.

**Read again as a traveller, 30 and 31 December 2026:** every published destination, day by day. What was found and what is only proposed is at the end of each state file.

| What | When |
|---|---|
| Kirghizistan: coach hours, park tickets, 4x4 price, road to Song-Kul, both advice pages | May 2027 |
| Bosnia and Montenegro: coach hours and prices (Mostar-Trebinje 07:30 first), tickets, both advice pages, demining plan | April 2027 |
| Bosnia and Montenegro: trains Podgorica-Bar from 12 June, works on the bridge of the Tara | June 2027 |
| **News in the app that expires.** Mexico: flights near Cuba (EASA bulletin until 4 January) | 5 January 2027 |
| Tenerife: bus strike called from 15 January, is TITSA in it? | 10 January 2027 |
| Nepal: date of the local elections. Sri Lanka: Ella train, "Piogge forti" (ends 31 January). New Zealand: fires near Christchurch (ends 31 January), night works on the Milford road | mid January 2027 |
| Ramadan hours, Egypt and Morocco | before 8 February 2027 |
| Vogel cable car, Slovenia | February and April 2027 |
| New Zealand SH6 at Granity Narrows; Tallinn towers | after 5 March 2027 |
| Kumano buses, before the season | March 2027 |
| Vilnius, Riga and Tallinn: summer times of all the trains (works between Tapa and Tartu), Riga-Sigulda trains and Turaida bus, beds in July and August: `stato/baltici.md` | March and May 2027 |
| Chile, the lakes and Chiloé: fares and hours of the local buses and of Puerto Varas-Ancud (looked for again on 30 December: not published), winter hours of the churches (source of 2023), train to Llanquihue, days of the flights from Mocopulli; five places without a photo: `stato/cile-laghi.md` | March 2027 |
| Northern Vietnam: works and landslides on the QL4C road, border permit, prices of car, van and boat, the 11:29 train from Ninh Binh (one source only): `stato/vietnam-nord.md` | before every season; prices September 2027 |
| New Zealand by bus: InterCity hours and fares (booking pages closed to programs), Tekapo Bus season, five photo licences on Commons: `stato/nuova-zelanda-sud.md` | April and July 2027 |
| Portugal: Douro trains from 25 March, prices of Coimbra, Évora: `stato/portogallo.md` | March 2027 |
| Georgia: Svaneti (no source for the temperatures), minibus law, Vardzia, bus hours from Batumi: `stato/georgia.md` | Spring 2027 |
| Sri Lanka: tickets, trains and parks on the official pages (the sites do not open from here), beds, train Nanu Oya to Ella: `stato/sri-lanka.md` | January 2027 |
| Costa Rica without a car: prices of three shuttles and of Monteverde (not on their pages), noon boat from Tortuguero, if Interbus stops in Alajuela, bus hours of the 2023 leaflet: `stato/costa-rica.md` | before December 2027 |
| Azores: Caldeira Velha, closed until early April 2027: read the parks page, then take the dates (`closed_dates`) and the sentence away | end of March 2027 |
| Azores: summer ferry times, dates of the shuttle at Lagoa do Fogo, two places that wait for a photo: `stato/azzorre.md` | March to June 2027 |
| Slovenia without a car: hours of the bus from Trieste airport (not on the pages, 30 December), three places without a photo: `stato/slovenia.md` | prices and dates of 2027 in March and April 2027 |
| Turkish coast without a car: read all its bus hours again, first the official page of Muttas line 3-44. `tr-letoon` and `tr-saklikent` wait for an app correction: `stato/turchia-licia.md` | April 2027 |
| Grand Palace of Bangkok, days of closing; INAH prices 2027 of Chichén Itzá and Uxmal, state tickets, Tren Maya: `stato/messico-yucatan.md` | mid January 2027 |
| `pl-bus-zakopane` hours (read again on 26 December 2026, now in the text) | before June 2027 |
| Southern Morocco without a car: the CTM coach Marrakech-Essaouira was read only for January 2027, hours in Ramadan not known: `stato/marocco-sud.md` | February and September 2027 |
| Trains of Romania (orartren.ro opens with the web reader; what we wrote holds until 18 January 2027) | after 18 January 2027 |
| Trains of Krakow, Bangkok-Ayutthaya | after 14 March 2027 |
| Salt mine (Wieliczka): prices and closing days of 2027 | March 2027 |
| Teide rules; summer buses in Turkey; summer timetables of Norway and Iceland (buses 51, 53, 55) | April 2027 |
| KTEL buses in Crete | after 25 April 2027 |
| Ferry times of summer 2027 | when they come out |
| Opening hours: 51 places have no `open` (30 December 2026), why is in "Opening hours in `open`, 29 December 2026" at the end of each state file and of `stato/viaggi.md`. To read first: Loen Skylift for summer, castle of Argirocastro in winter, the road to Zeleni vir (in 2026 on foot only); closed days 2027 of the national museum of San José | March 2027 |
| Prices of 2027: first pass of 30 December 2026 found one (`stato/prezzi.md`, with the pages not to read again before then, and what was not compared). Funicular of Stary Smokovec: the sales site shows "from 13 euros", ours 17 | March and April 2027 |
| Holidays that move, and Easter | before 2028 |
| Transylvania: list in its file | when its sites can be read |

Without a date: car hire that ends in another town, the one-way fee is missing for `no-fiordi-grande-traversata`, `no-bergen-alesund`, `no-fiordi-piano`, `no-fiordi-due-settimane`, `nz-alpi-e-fiordi`. Prices of the Lofoten buses (Reis shows only "from 45 NOK"). Beds of Thailand rest on one guide. Simena castle 5 or 15 euros. Greek bus stops (`board`). Scotland: all its sites are closed to this network.

## Kept decisions, do not ask again

- **Daniele, 24 and 25 December 2026:** publish when all the tests pass, without waiting for an ok. Places without a good photo stay out.
- The 11 places in Croatia and 18 in Iceland marked `visited` are confirmed by Daniele. None has a `tip`: only Daniele can write them.
- Plitvice: the 8 km visit stays difficulty 3 and `optional`, with programme B of the park as `alternative` (23 December 2026).
- Taxi to Phaistos and Matala in Crete: not counted (25 December 2026).
- Two legends are still `checked: false`: the dragon (`albania-sud`, `syri`) and the pasha's chicken (`croazia`, `zagreb`).
- Entry rules of `albania-sud`, `croazia` and `islanda` were read on 23 December 2026: read them again before a trip.
- Commission links stay off until Daniele has asked a lawyer.
