# State of the catalogue

Owner: the catalogue chats of the overview account. Since 26 December 2026 the app's account goes on with the catalogue too, for a couple of days, while the other one has no credits: who does what is in the mailbox. Rules of the work: `LAVORO.md`. Format: `catalogo/FORMATO.md`.

**This file is the short version: keep it under 12 KB.** The long story is in `stato/`, one file for each destination and one for each big theme. **Read this file, then only the file in `stato/` that you need.** A new destination writes its own `stato/<folder>.md` and changes here only its row in the table and its line in "Open".

## Online

| Destination | Folder | Ready places | Drafts | Routes (without a car) |
|---|---|---|---|---|
| Albania del Sud | `albania-sud` | 15 | 6 | 3 (0) |
| Azzorre | `azzorre` | 19 | 11 | 5 (0) |
| Canarie: Tenerife e La Gomera | `canarie-tenerife-gomera` | 43 | 11 | 18 (11) |
| Costa Rica | `costa-rica` | 29 | 12 | 3 (0) |
| Creta | `creta` | 21 | 12 | 6 (6) |
| Croazia dei laghi | `croazia` | 14 | 5 | 3 (0) |
| Egitto, la valle del Nilo | `egitto-nilo` | 20 | 2 | 3 (3) |
| Georgia | `georgia` | 20 | 7 | 3 (3) |
| Giappone, Kyoto e Kansai | `giappone-kansai` | 32 | 11 | 4 (4) |
| Islanda | `islanda` | 57 | 30 | 7 (2) |
| Lapponia finlandese | `lapponia-finlandese` | 12 | 19 | 4 (4) |
| Marocco del sud | `marocco-sud` | 29 | 9 | 5 (0) |
| Messico: Yucatán | `messico-yucatan` | 32 | 14 | 4 (0) |
| Norvegia del nord | `norvegia-nord` | 24 | 17 | 9 (5) |
| Norvegia dei fiordi | `norvegia-occidentale` | 35 | 6 | 10 (4) |
| Nuova Zelanda, Isola del Sud | `nuova-zelanda-sud` | 27 | 12 | 5 (0) |
| Slovenia | `slovenia` | 18 | 8 | 3 (3) |
| Cracovia e i Tatra | `tatra-cracovia` | 34 | 12 | 12 (12) |
| Sri Lanka | `sri-lanka` | 25 | 12 | 4 (4) |
| Thailandia | `thailandia` | 34 | 8 | 9 (9) |
| Transilvania | `transilvania` | 25 | 10 | 4 (4) |
| Costa turca, la Licia | `turchia-licia` | 26 | 2 | 2 (2) |
| Vilnius, Riga e Tallinn | `baltici` | 25 | 12 | 5 (5) |
| Vietnam del Nord | `vietnam-nord` | 16 | 15 | 2 (2) |
| Laghi del Cile e Chiloé | `cile-laghi` | 17 | 5 | 2 (2) |
| Nepal | `nepal` | 23 | 2 | 2 (2) |

(To count again: `blocchi.json`, `bozze.json`, `percorsi.json` of each folder.)

## Where the rest is

| File in `stato/` | What is in it |
|---|---|
| `<destination>.md` | places, routes, sources read, sites closed, doubts, what to check again and when. `albania-sud` and `croazia` have none: see `prezzi.md`, `viaggi.md` and "Kept decisions" below |
| `formato.md` | why each newer key exists: `board`, `runs`, `closed_days`, `periods`, `book_days_before`, `at_before`, `"open": "dark"` |
| `prezzi.md` | cost per day, how it was put right, prices checked again on 26 December 2026 |
| `viaggi.md` | routes added to old places, first visits for who lands early and the routes that still miss one |
| `voli-e-notti.md` | flights, nights near the airport, booking links |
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

- Read `robots.txt` first. Honest, generic program name: no name of the owner or of the project. Stop at 403, 429 or a block page, for the sister sites too. Never get around a refusal.
- **Closed for good:** `archive-api.open-meteo.com`, Openverse, flickr.com pages with a script, `api.inaturalist.org`, tourismthailand.org, tatnews.org, dnp.go.th, metro.bemplc.co.th, tickets.hh.gr, www.culture.gov.gr, straeto.is `/api/`, airportdirect.is.
- **Wikimedia, Wikivoyage, Wikipedia:** 429 on many days. One request for up to 50 file names, then pictures one at a time, and wait what `Retry-After` says. Stop at the second refusal.
- **Unsplash:** pages with the web reader, pictures from images.unsplash.com, one search at a time, never "Unsplash+".
- The environment has a list of allowed sites that seems to be full: a request that adds sites must take away others at the same time.
- No figures from booking sites in the repository.

## Open

**Chile, the lakes and Chiloé, two trips without a car, online since 29 December 2026, with Daniele's yes.** 13 days (about 60 euros a day) and 8 days (about 70), April, May and July to October. Answers with fewer than three trips and with none: 282 and 13 to 229 and 11; without a car 950 and 35 to 749 and 27. Details in `stato/cile-laghi.md`. **Being written: Nepal** (branch `claude/nepal`), cheap, with real walks, without a car, for November to March. **After it: Peru**, two trips without a car of about 12 and 14 days, April to October: with invented trips the answers under three go from 229 to 201, without a car from 749 to 594 (an estimate, climate not yet read; Kyrgyzstan of 8 and 12 days: 217 and 697). With Chile who asks for walks sees one in 84.7% of the cases (85.4% before), and with Daniele's yes the limit in `prova-voglie` went from 85% to 84%: to bring back to 85%.

**Nepal, the Kathmandu valley in 8 days without a car, 29 December 2026, ready on `claude/nepal`, not online yet.** October to April, about 53 euros a day, three real walks. Trips with walks among the first three when people ask for them: 84.7% to 86.6%; without a car, answers with fewer than three trips 749 to 747 and with none 27. The second trip is written too: 12 days with Bandipur and Pokhara, October to March, about 50 euros a day, four walks; the Prithvi highway was fully reopened on 13 October 2026 (The Kathmandu Post) and must be checked before each season. Details in `stato/nepal.md`.

**Northern Vietnam, two trips without a car, online since 29 December 2026, with Daniele's yes.** Hanoi and Ninh Binh in 7 days (about 55 euros a day), Hanoi, Cat Ba and Ninh Binh in 10 (about 50), October to May. Answers with fewer than three trips and with none: 320 and 14 to 282 and 13; without a car 1,144 and 37 to 950 and 35. Details in `stato/vietnam-nord.md`.

**Five cheap winter trips without a car, 29 December 2026, online.** Baltic capitals 13 and 7 days (all year), Nile 11, Thailand 13 and 6; only places and photos already here. Answers with fewer than three trips and with none: 584 and 15 to 320 and 14; without a car 1,965 and 45 to 1,144 and 37. With `claude/vietnam-nord` too: 464 and 13 to 264 and 13, 1,494 and 40 to 881 and 33. Details in `stato/baltici.md`, `egitto-nilo.md`, `thailandia.md`. What is left is mostly summer + cold + cheap: next destination in `stato/viaggi.md`.

**Five more trips without a car, 29 December 2026, online with Daniele's yes.** Tenerife 11 and 5 days, Tatra 8 and 11, southern Sri Lanka 11, all with places and photos already here. Answers without a car (29,700) with fewer than three trips: 3,627 to 1,965; empty: 66 to 45. With `claude/vietnam-nord` too: 1,494 and 40. Details in the three files of `stato/`.

| What | When |
|---|---|
| Vilnius, Riga and Tallinn: summer times of all the trains (works between Tapa and Tartu), Riga-Sigulda trains and Turaida bus, beds in July and August: `stato/baltici.md` | March and May 2027 |
| Chile, the lakes and Chiloé: fares of the local buses and of Puerto Varas-Ancud, winter hours of the churches (source of 2023), train to Llanquihue, days of the flights from Mocopulli; five places without a photo: `stato/cile-laghi.md` | March 2027 |
| Northern Vietnam: two trips online since 29 December 2026. The mountain trip needs 10 more photos, the Hospital Cave one (`stato/vietnam-nord-foto.md`). To read again: boat, car and van prices: `stato/vietnam-nord.md` | photos now, prices September 2027 |
| Georgia: online since 29 December 2026. Open: Svaneti (no source for the temperatures), minibus law, Vardzia, bus hours from Batumi: `stato/georgia.md` | Spring 2027 |
| Sri Lanka: online since 28 December 2026, with Daniele's yes. Open: Tickets, trains and parks on the official pages (the sites do not open from here), beds, train Nanu Oya to Ella: `stato/sri-lanka.md` | January 2027 |
| Azores: summer ferry times, dates of the shuttle at Lagoa do Fogo, two places that wait for a photo: `stato/azzorre.md` | March to June 2027 |
| Slovenia without a car: online since 28 December 2026, with Daniele's yes. Open: hours of the bus from Trieste airport, three places without a photo: `stato/slovenia.md` | prices and dates of 2027 in March and April 2027 |
| Turkish coast without a car, online since 28 December 2026: read all its bus hours again, first the official page of Muttas line 3-44. `tr-letoon` and `tr-saklikent` wait for an app correction: `stato/turchia-licia.md` | April 2027 |
| Grand Palace of Bangkok, days of closing; INAH ticket prices for 2027 | mid January 2027 |
| `pl-bus-zakopane` hours (read again on 26 December 2026, now in the text) | before June 2027 |
| Trains of Romania (orartren.ro opens with the web reader; what we wrote holds until 18 January 2027) | after 18 January 2027 |
| Trains of Krakow; Bangkok-Ayutthaya trains | after 14 March 2027 |
| Salt mine prices (Wieliczka) | March 2027 |
| Teide rules; summer buses in Turkey; summer timetables of Norway and Iceland (buses 51, 53, 55) | April 2027 |
| KTEL buses in Crete | after 25 April 2027 |
| Ferry times of summer 2027 | when they come out |
| Opening hours: 54 places have no `open`, why is in "Opening hours in `open`, 29 December 2026" at the end of each state file and of `stato/viaggi.md`. To read first: Loen Skylift for summer, castle of Argirocastro in winter, the road to Zeleni vir (in 2026 on foot only); closed days 2027 of the national museum of San José | March 2027 |
| Holidays that move, and Easter | before 2028 |
| Transylvania: the list to read again is in its file | when its sites can be read |

Without a date: car hire that ends in another town, the one-way fee is missing for `no-fiordi-grande-traversata`, `no-bergen-alesund`, `no-fiordi-piano`, `no-fiordi-due-settimane`, `nz-alpi-e-fiordi`. Prices of the Lofoten buses. Beds of Thailand rest on one guide. Simena castle 5 or 15 euros. Greek bus stops (`board`). Scotland: all its sites are closed to this network.

**Gaps of the app, measured on 26 December 2026, night** on all 29,700 answers (4 to 14 days, "any month" left out), after six more routes without a car, all with places already online (`es-bus-tre-montagne`, `es-bus-mare-e-vulcano`, `es-bus-due-settimane`, `pl-valli-e-dunajec`, `pl-re-sale-legno`, `no-pulpito-e-bergen`): **29 without any trip (92 before) and 101 without a trip when people do not want a car (358 before)**. Of these 101: wildness 5 in 77, high budget in 69; August 27, April 20, July 16; 12 days 26, 4 days 24. They are rare mixes of answers (very wild with no effort at all, or a city with hard walks). **More routes in old places do not help much any more:** the next useful work is a new destination, or better places in the ones we have.

## Kept decisions, do not ask again

- **Daniele, 24 and 25 December 2026:** publish when all the tests pass, without waiting for an ok. Places without a good photo stay out.
- The 11 places in Croatia and 18 in Iceland marked `visited` are confirmed by Daniele. None has a `tip`: only Daniele can write them.
- Plitvice: the 8 km visit stays difficulty 3 and `optional`, with programme B of the park as `alternative` (23 December 2026).
- Taxi to Phaistos and Matala in Crete: not counted (25 December 2026).
- Two legends are still `checked: false`: the dragon (`albania-sud`, `syri`) and the pasha's chicken (`croazia`, `zagreb`).
- Entry rules of `albania-sud`, `croazia` and `islanda` were read on 23 December 2026: read them again before a trip.
- Commission links stay off until Daniele has asked a lawyer.
