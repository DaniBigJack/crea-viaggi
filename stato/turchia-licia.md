# Costa turca, la Licia (`turchia-licia`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## 28 December 2026: places and rides without a car, branch `claude/turchia-car-free`, ONLINE since the same day, with Daniele's yes

For «Cambia qualcosa». No route, day, hour of a route, airport or place was added or removed.

**Measured** on the two routes and the `dalaman` variant, each in its four months (12 cases), one place asked at a time: places that can be asked for 28, now 92; with a new day found **0, now 28**; different places that find a day 0, now 4 (`tr-kaputas`, `tr-san-nicola`, `tr-myra`, `tr-porto-antalya`).

**`car_free` `true` on 15 places**
- *On foot from the bed, 8:* `tr-kaleici`, `tr-porta-adriano`, `tr-porto-antalya`, `tr-olympos` (along the beach), `tr-cirali-spiaggia`, `tr-kas`, `tr-tombe-fethiye`, `tr-paspatur`. For the three of Antalya and for the beach of Cirali the walk is our own reading of the map.
- *With a minibus that runs all day, 7:* `tr-kayakoy` (20 minutes, 17 a day on weekdays, every hour at weekends), `tr-oludeniz` (20 minutes, every 10), `tr-babadag` (same road, turkeytravelplanner.com), `tr-kaputas` (35 minutes against 19 by car, 18 a day: the weakest yes, true because its new days hold), `tr-san-nicola` (200 metres from the bus station of Demre), `tr-myra` ("walking distance" from the same station, Wikivoyage; about 2 km, 25 to 30 minutes, is our reading of the map: the app counts 5), `tr-xanthos` (55 minutes to Kinik).

**`false` on none.** **Left empty, 11:**

| Place | Why |
|---|---|
| `tr-letoon` | True in fact, but **tried: strange days.** The app gets off at Kinik and takes the last 6 km (8 minutes by car) for a walk. Also Letoon - Xanthos |
| `tr-saklikent` | True in fact, and its bus has its hours. **Tried: strange days.** For who chooses effort 3 the app goes from Xanthos or Letoon straight there (32 and 39 minutes by car): no bus found |
| `tr-phaselis` | The TA08 every half hour, but 1 hour 45 against 52 minutes by car. `true` changes nothing today, see "app" below |
| `tr-patara`, `tr-patara-spiaggia` | Minibus out every 40 minutes; on the way back, in the only timetable, no ride from the beach between 14:00 and 16:00 |
| `tr-simena` | Two pages of 2026: one bus a day, at hours that do not serve a visit. An older one says "frequent minibuses in summer" |
| `tr-duden` | Line KL08 goes there from the centre; no timetable opens. Both trips already go there |
| `tr-yanartas` | How far the ticket office is from the beds was not read. Both trips already go there |
| `tr-kekova`, `tr-tlos` | `pickup`: the app offers them already |
| `tr-cammino-kabak` | Three minibuses a day in the winter timetable |

**Rides: hours on ten of the 16.** Timetables of lycian-way.com, read ride by ride (November 2026, the thin season).

| Ride | `runs` | `runs_back` | `every_min` | Why it holds from May to October |
|---|---|---|---|---|
| `tr-bus-aeroporto-cirali` | 6:31-14:45 | 9:00-17:00 | | The minibus hours are valid from March or April to mid November (lycian-way.com). 14:45 is **our sum**: tram 50 minutes, bus of 15:45, minibus of 17:40 |
| `tr-bus-antalya-cirali` | 7:55-15:45 | already there | 60 | the same |
| `tr-bus-cirali-kas` | already there | 6:50-14:00 | 60 | the same |
| `tr-bus-kas-demre` | 5:15-19:15 | 8:45-19:40 | 45 | Fewer rides off season (turkeytravelplanner.com). kekovaboattour.com: every 30 to 45 minutes, last towards Kas about 20:15, so our end is before the 22:15 of November |
| `tr-bus-kas-antalya` | 5:15-19:15 | 5:45-19:15 | 45 | the same |
| `tr-bus-kas-kinik` | 8:00-20:00 | 7:40-18:00 | 40 | The October tables of Kaputas and Kalkan have more rides and end later |
| `tr-bus-fethiye-saklikent` | 7:30-20:30 | 10:00-18:45 | 50 | fethiyetours.com: every 30 minutes in high season, last back about 19:30 |
| `tr-bus-fethiye-kinik` | 7:15-21:00 | 7:10-17:50 | 60 | **Weaker:** only "more often in summer" for the minibuses of Fethiye in general (fethiyetours.com) |
| `tr-bus-fethiye-letoon` | 7:15-21:00 | 6:50-17:30 | 60 | the same, weaker |
| `tr-bus-fethiye-antalya` | 6:30-17:45 | 8:00-19:30 | 60 | 11 local buses in November, 20 to 30 in all in April |

*Empty:* `tr-bus-kas-fethiye` (nine a day, up to 105 minutes between two), `tr-bus-dalaman-fethiye` (changes every day), `tr-bus-kas-patara` (the hole above), `tr-bus-kas-saklikent` (one a day), `tr-bus-antalya-phaselis` (no page for the summer), and the tram **to** the airport: three pages give 5, 10 and 30 minutes from the bus station to the old town, too vague for an early flight.

**Not opened today** (closed to this network): fethiyetours.com and kekovaboattour.com. The other chat read them on 25 December; what is written above about them comes from the text that a web search showed on 28 December. Closed too: ulasim.muttas.com.tr, antalyakart.com.tr, ulasim.antalya.bel.tr, batiantalyatur.com.tr, moovitapp.com, turna.com, turizm365.com, ulasimburada.com. A search says that the official page of Muttas 3-44 was updated on 18 September 2026: **the first one to read when it opens.**

**Corrected**
- `tr-bus-aeroporto-cirali`: who landed at 17:00 read "the bus is at about 18:15", but the last minibus to the village is at 17:40. Now the app says that the last ride is at 14:45 and to look for a bed near the airport.
- `tr-bus-fethiye-letoon`: 275 lira is the price with the card of Mugla. The single ticket is 352: from 5 to 6.40 euros.
- The warnings of the three rides of Cirali say from when to when the hours of the minibus hold; Patara says the hole on the way back; Saklikent the last ride in high season.

**New days read by eye, all the 9 different ones:** possible on foot and by bus. Hours to know:
- The app starts at round quarters: Kas - Demre "7:30", while the buses are at 6:50 and 8:00. The day is half an hour later than written.
- With Myra and San Nicola the walk makes it 30 to 45 minutes later: by our estimate they are back in Kas about 14:00, not 12:45.
- The tightest: Kaputas in the morning, Xanthos at 14:45, then Fethiye, with the bags to take in Kas. Who misses the minibus of about 12:15 at Kaputas reaches Xanthos after 15:00.

**For the app chat**
1. After a ride, a place at 15 driving minutes or less counts as a walk: Kinik - Letoon, 6 km. And two places of the same bed up to 40 driving minutes apart are linked without a ride: Xanthos - Saklikent. With this put right, `tr-letoon` and `tr-saklikent` can become `true`.
2. The last day of both trips is called "La cascata nel mare e il volo". For the word "volo" the app refuses any day put in front of it, so no extra day in Antalya. Tried in a copy with another title, and `tr-phaselis` `true`: 40 new days instead of 28, 6 different places instead of 4.

**A doubt, not touched:** day 5 of `tr-costa-licia` takes the minibus from Kas at 8:30, but in the timetable they are at 8:00 and 9:00. With the one at 9:00 Xanthos still works.

**To read again:** all these hours in April 2027.

## Turkish coast (`turchia-licia`): 25 places, two routes, book and games, ONLINE since 25 December 2026

Branch `claude/determined-goodall-7k46eo`. **The owner said yes on 25 December 2026, last with "Publish Turkish coast".** Now routes, their airports and their number of days do not change: see `retired` in FORMATO.md.

**Second check, 25 December 2026, branch `claude/turchia-controllo`: the corrections below are ONLINE since the same day. The rest was read the same day by the overview chat, which alone edits this folder now: 38 pages of lycian-way.com, fethiyetours.com, kekovaboattour.com and kasturlari.com. Every time, price and last bus that these pages give is the same as ours.** Added: `runs` on the tram from the airport of Antalya (6:31 to 0:05, hours of March 2026), the night bus 600G for who lands later, and what to do for the airport of Dalaman, whose timetable changes every day. `board` on ten rides, positions from lycian-way.com: the one that matters is Kaş, where the bus for Fethiye leaves from the upper station, 3.5 km from the centre. Missing, because the pages read give no position: the bus station of Antalya, the stops of Cirali, of the bridge in Kinik and of the airport bus in Fethiye. The first texts said less than the ministry does, and a mission asked people to drink from a fountain.

*Corrected*
- Entry, from the page and the PDF sheet of the ministry (updated 9 December 2026): past attacks and caution in cities, tourist and seaside places; no crowds near military, police and worship places; which areas are advised against (not this coast); earthquakes, fires, stray dogs and rabies, infections; one free passport page, stamps, renewed identity card. Also the Greek island stamp, documents always carried, no photos of military zones, the emergency number of the consulate, paragliding.
- Paspatur: a mission and the book told people to drink at the fountain. The ministry says the water is not drinkable.
- Olympos: the gate belongs to a small temple; the year of the end of the pirates is out, because two ministry pages give two different years.
- Airport of Antalya: international flights use terminal 2, the tram leaves from terminal 1, with a free shuttle.
- First evening: the last minibus from the junction to Cirali is at 17:40. By our calculation, who lands after 13:00 may miss it. The app still offers the 16:15 and 20:15 bus: the text and plan B now say it. `runs` is not written there: the minibus hours are only those of November.
- The weak price of the bed in Cirali is now said to the traveller, in "Buono a sapersi".
- `before` on the feast, on 1 May and on 29 October. The feast (16 May 2027) has its second, independent page: the Italian embassy in Ankara.

*Checked and right:* the ticket prices of the ten ministry sites, their winter hours (Olympos, Phaselis, Patara, Myra, St Nicholas), the exchange rate, the 25 photos against their place, 22 Flickr licences and authors, the book chapters that rest on ministry pages. Cost for two on the 8 day trip of 12 May: about 70 euros a day each. No source gives a whole closed day, so no `closed_dates`.

*Not checked again:* the Yanartas ticket; the hours until 1 May 2027 on the province page; the beds; the 3 Unsplash licences; the book chapters that rest on those sites.

*Tests after the corrections, on a copy with the main of 25 December 2026 (700e93f):* `build.ps1` refuses nothing; `prova-abbina` 32, `prova-componi` 191, `prova-costi` 18, `prova-google` 34, `prova-pagine` 59, `prova-scambi` 27, `prova-trasloco` 27 (alone: with all the others at the same time it ran out of its 15 seconds), `prova-vecchi` 4, `prova-voli` 160, all green. `prova-regole` not run.

*Weak for the traveller*
- 12 May 2027, 8 day trip: day 5 has Xanthos at 10:00 on 16 May, the first morning of the feast, when sites usually open only after midday. The app says it at the top of the programme, but does not move the visit.
- No page says where to buy the ticket for Cirali-Kas. No price of a taxi to Dalaman was found.
- Leads from web searches, pages not opened: Kaputas 60 lira a person in 2026 (`cost_eur` stays empty); from May to October the Cirali minibus may run every hour from 8:40 to 19:40.

**Why:** a warm place with a low budget in May and June, where 20% of the searches find no trip. The app calculates **about 70 euros a day each for two people**, by bus and in simple pensions.

**Ready:** 25 places with photo, 3 drafts, 16 rides, map, driving times, 12 drawings, climate, beds, prices, holidays, suitcase, phrases, story book (25 chapters), games (32 questions, 27 facts, 31 missions, bingo). **The validator refuses nothing.**

| Route | Days | Months | Nights |
|---|---|---|---|
| `tr-costa-licia` (the main one), with the variant `dalaman` for the flight home | 8 | May, June, September, October | Cirali 2, Kas 2, Fethiye 2, Antalya 1 |
| `tr-cirali-e-antalya` | 5 | the same | Cirali 2, Antalya 2 |
| Coast and stretches of the Lycian Way, **waits for a photo of `tr-cammino-kabak`** | 12 | May, October | Antalya 1, Cirali 3, Kas 3, Fethiye 3, Antalya 1 |

- **Changed from the plan:** the 5 day route starts in Cirali and ends in Antalya. The other way round, a late landing lost the bus to Phaselis and an early flight home left Cirali at night. Its effort is 2, not 1: Olympos, Yanartas and Phaselis are effort 2.
- July and August are out: too hot, rooms 40 to 60% dearer. No hire car (`public`).

**Tests, 25 December 2026, before publishing, with main ee2c556 inside:** `prova-abbina`, `prova-componi`, `prova-costi`, `prova-voli` (all destinations, in four parts), `prova-pagine`, `prova-google`, `prova-trasloco`, `prova-vecchi`, `prova-scambi`: all green. Both trips looked at in 390 x 844. `prova-regole` needs the database emulator: not run. **Second check of the facts, the same day:** times and fares of the 16 rides and the ticket prices compared again with their pages: all the same. The overview chat had announced its own second check on `claude/turchia-controllo`, a branch that is not on the server: if it brings corrections, they go in as usual.

**The 3 drafts miss only a photo:** `tr-teatro-kas` (in `waiting` on day 3 of the long route), `tr-mercato-fethiye`, `tr-cammino-kabak`. The 12 day walking route needs the last one. Its ride `tr-bus-fethiye-faralya` was taken out, because the validator refuses it: it is complete in commit c84a986, `collegamenti.json`. `tr-patara-spiaggia`, `tr-saklikent` and `tr-tlos` are ready since 25 December 2026, but in no route yet.

**Book and games:** every chapter was written from pages opened again on 25 December 2026, the `sources` of its place, so `checked` is true. The page of the foreign ministry says not to drink tap water, lycian-way.com says that it is safe: we follow the ministry, and no game says otherwise.

**Photos.** From Flickr and, for Patara beach, Saklikent and Tlos, from Unsplash. Licence read on the page of each photo, every picture looked at.
- What worked: a web search on flickr.com in `extended` mode with the words "Some rights reserved", then the albums of the people found.
- **Share freely:** Fredi Bach (Kas, Oludeniz, Olympos 2014: hundreds, many not looked at, albums 72157648483142217, 72157648889272842, 72157648496518939), Carole Raddato (ruins), Caleb Maclennan (Myra, Olympos), Jorge Franganillo (Fethiye, Kayakoy), Sharon Hahn Darlin (Fethiye). Serhan Sevim: some photos yes, some no.
- About 290 photo pages opened. All rights reserved or NC: nearly every photographer on the first page of the tags likya, lycian, lycianway, kas, patara, kekova, tlos, letoon, demre, oludeniz, kayakoy, saklikentgorge, babadag, cirali. Do not open them again.
- The Fethiye market photo of Sharon Hahn Darlin shows the **Friday** market: not used.
- `kekova` is black and white with a coloured boat: the sarcophagus in the water is behind it. Change it if a better one is found.
- **Unsplash works with the web reader** (25 December 2026: search pages `/s/photos/<words>` and photo pages; its robots.txt allows both, only `/photos/*/download` is shut), and the picture files come from images.unsplash.com, whose robots.txt allows everything. Still no `curl` on unsplash.com itself. Searched without success: kabak, faralya, butterfly valley, lycian way, likya yolu, antiphellos, theatre of Kas. Photo 9WJwL2AgXiA shows dried vegetables in Fethiye, but not which market: not used. HHsZb1pYUC4 says only "Turkey, Lycian Way", not which stretch: not used.
- The three albums of Fredi Bach have only generic titles ("Kas 2014"), and show at most 50 photos each: no title names a missing place. The pictures themselves were not looked at one by one.

**Not known, or weak**
- Beds in Cirali: the weak point of the price. One hotel asks 170 euros (page without a year); the figure is 51.
- Prices of `prices` and of the beds come from `strumenti/prezzi.json`, copied: the pages were read by the price chat, not here. The busy price is the normal one plus 50%, the middle of "40 to 60% more".
- `tr-kaputas`: there is a fee, amount not found. `tr-teatro-kas`: no page speaks of a ticket or hours. `tr-patara-spiaggia`: not clear if the 15 euro ticket is needed for the beach alone.
- `tr-olympos`: by road 37 minutes from Cirali, on foot along the beach a quarter of an hour. The app counts the road.
- Day 5 of the long route: no luggage deposit was found at Xanthos; the plan B says it.
- `tr-yanartas`: the length of the path comes from one page of 2022. `tr-tlos`: only a day trip with a guide, which also stops at Saklikent: **never `tr-saklikent` in the same route**. `tr-simena`: the boat of `tr-kekova` already stops there.
- `tr-kekova`: 1 April to 30 October, prices of 2026. Prices of 2027 not out.
- `tr-cammino-kabak`: only the winter times of the minibus were found, three a day.
- Hours of the sites: the ministry gives them until 1 May 2027 (8-17 in Antalya province). `open` uses the shorter hours. Ride times are of November 2026: read them again in April.
- Positions: approximate for Patara, its beach, Kaputas, the four of Antalya, the airport of Dalaman, bases.
- Our estimates: length of visits, last start, the waiting added to the rides. The help for the pronunciation is ours, from the rules of turkeytravelplanner.com.
- `before_min` and a bed near the airport: not known.

**Holidays:** the feast of the sacrifice, 15 to 19 May 2027, has `avoid`. The dates of the religious feasts come from turkeytravelplanner.com and, for 16 May 2027, from the page of the Italian embassy in Ankara. 19 May is a national holiday every year: after 2027 it needs its own line.

**Decided:** Cirali stays in the 8 day route (two independent pages agree on the bus to Kas). The Antalya Museum stays out: closed at least until 1 May 2027. No boat trip to Kastellorizo in a route.

**For the 12 day route:** https://lycian-way.com/route-changes/ and `/sections/` (length, climb, state of the signs, per stretch). On 5 December 2026 Adrasan-Cirali and Cirali-Tekirova were damaged. From May to October forests can close for fire risk. Kas-Limanagzi has a cliff: by boat, not on foot.

**Sites opened for us, do not ask again:** batiantalyatur.com.tr, flickr, live.staticflickr.com, router.project-osrm.org, turkishmuseums.com, antalya/mugla/kvmgm/s3.ktb.gov.tr, lycian-way.com, cultureroutesinturkey.com, turkeytravelplanner.com (one page every 10 seconds; food, phrases, holidays, tips), kekovaboattour.com, fethiyetours.com, kasturlari.com, batinboat.com, unsplash.com. Closed: Wikipedia, Wikivoyage, timeanddate, the pages with bed prices. goturkiye.com answers 403 to programs and whc.unesco.org has a check against robots. One euro is 55 lira.

**Asks other files:** nothing any more: `ktb.gov.tr` and `muze.gov.tr` are in `official_domains`, and the prefix `tr-` is in `prova-voli`.

**Next:** 1. read again the 13 sites, open now; 2. photos for the three drafts, then the 12 day route; 3. in April read the summer times of the rides again; 4. nothing for the neighbour countries on the map: the tool finds only sea in the frame.

**Tests, 28 December 2026, on the version joined with main c55712f (the Baltics):** build refuses nothing (26 blocks, 16 links, 2 routes); `prova-abbina` 35, `prova-scambi` 30, `prova-controlla` 14, `prova-modifiche` 15, `prova-vecchi` 5, `prova-componi` 282, `prova-voli '^tr-'` 243, all green. The counts are the same: 92 asked, 28 with a new day, 4 places. The app was not looked at in a browser. Not published.

## Opening hours in `open`, 29 December 2026

- `tr-kaputas` stays empty: a beach with an entrance to pay, and lycian-way.com has only the hours of the buses.
- **`tr-saklikent` and `tr-letoon` without a car: nothing changed.** What stops them is the fault of the app written above (strange days), not the source. The rides are confirmed: lycian-way.com, read on 29 December 2026, has the timetables of November 2026: Fethiye-Saklıkent about every 40 minutes from 7:20 and back until 18:45, Fethiye-Karadere via Kınık from 6:50 to 21:00. It is a guide: the operator is Muttaş, lines 5-13 and 5-15, and ulasim.muttas.com.tr is closed to this network.

## Read again as a traveller, 30 December 2026 (re-reading chat A)

Both routes and the `dalaman` variant, on every start date of 2027.

**Corrected**
- Heat: tomb of Aminta at 15:00, no shade: in June and September first the bazaar, then the tomb towards 18 after asking the last entry. Phaselis at 10:30: ruins first, then the swim.
- Flames of Yanartaş: in May and June it is dark after 21 and people come back towards midnight: who is tired goes up at sunset, always with a torch.
- Kayaköy to the lagoon: nobody said how. Minibus 3-44 to Hisarönü (lycian-way.com, read today: it goes via Ovacık and Hisarönü), then the one for Ölüdeniz.
- Cable car of Babadağ in October: the sun sets at about 18:30, so leave the lagoon at 15. The hour of the last cabin was not found (the official site does not open): the warning says to ask.

**Looked at, right:** last minibus to Çıralı, winter hours of the sites, feast of 15 to 19 May, sea and boat of Kekova with its `plan_b`.

**Only a proposal:** in `tr-costa-licia`, day 5, the bazaar before the tomb needs a later last start in `open` of `tr-tombe-fethiye`: the winter closing hour is not known.
