# Messico: Yucatán (`messico-yucatan`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Mexico, Yucatán (`messico-yucatan`): 34 places and 5 trips (the fifth, without a car, is at the end)

Published on 24 December 2026 by the overview chat, with Daniele's yes. Tests on that version: 22, 116, 99, 18, all passed; the four trips at 390x844 without errors.
Researched on 24 December 2026 on branch `claude/messico-yucatan`. All `researched`, no `tip`. Asked for because no trip fitted "hot, 12 to 14 days", "hot in November or December" and "effort 1".

**What there is**
- 30 ready places with photo in `blocchi.json`, 16 drafts in `bozze.json` that lack **only the photo**. 11 bases with `sleep`, airport CUN (MID and TQO only named), 2 ferries, map (Natural Earth), 14 drawings, book (30 chapters, all checked), 25 quiz questions, 21 facts, 26 missions, 16 bingo squares.
- Four car routes, all from CUN:
  1. `mx-giro-dei-maya`, 14 days, November to March, effort 3: Valladolid, Mérida, Uxmal, Campeche, Calakmul, Bacalar.
  2. `mx-yucatan-piano`, 12 days, November to April, **effort 1**: Valladolid, Izamal, Mérida, Holbox, Isla Mujeres.
  3. `mx-laguna-e-foresta`, 9 days, November to April, effort 2: Tulum, Bacalar.
  4. `mx-valladolid-e-cenote`, 6 days, November to April, effort 2: one base, Valladolid.
- Months: the Farnesina gives cyclones from June to October, the official season ends on 30 November ("Buono a sapersi" says so). Celestún is November to March: in April the app takes the boat out and keeps the walk in Mérida.
- The first and last nights are in Puerto Morelos, about 20 minutes from CUN: flights from Italy land in the afternoon, and `driving.dark` is `never`. Conhuás is the base for Calakmul because from Xpujil the day had 6 hours of driving; `xpujil` is a base that no route uses.

**Checks** (24 December 2026, in a separate copy with the real photos and `main` 62a1421 merged)
- Validator OK, no refusal. `prova-abbina.js` 22 of 22, `prova-voli.js` 88 of 88, `prova-componi.js` 101 of 101. The four trips at 390x844 in three months each (12 cases, every tab and day opened, database answered by a stand-in): no error, nothing wider than the screen. The online map was not tested.

**Photos** (Flickr, CC BY 2.0 or CC BY-SA 2.0)
- The licence was read on the page of each photo with the web reader, never the search pages; images at 1024 px, one at a time; each one looked at.
- Weak ones, better free ones are welcome: `kohunlich` and `becan` are upright, 683 px wide; `coba` is black and white; `merida` is the cathedral at night; `puerto-morelos` shows the coast near the village, not the leaning lighthouse; `holbox` has people walking, seen from behind; `valladolid` is the square of La Candelaria.
- Since 26 December 2026 Las Coloradas and the beach of Celestún are ready, Punta Sur has a photo and waits for its price (Unsplash). Before that: 16 places have no free photo yet, after about 130 Flickr pages: Xkekén and Samulá, Las Coloradas, Gran Cenote, Sian Ka'an, Cenote Azul, Fuerte San Miguel, the cocoa museum, Bacalar fort, the beach of Celestún, the reef of Puerto Morelos, the three islands of Holbox, and five that no route uses (Punta Sur, Kinich Kakmó, Labná, Los Rápidos, Punta Mosquito). The first eleven are already in `waiting` on their day.
- When the three islands of Holbox get a photo, `mx-yucatan-piano` can have back its third night on the island (13 days). Without it that day would be empty.
- Unsplash and Pexels are not open from here. Openverse asked to wait: not tried again.

**Uncertain: check before a trip**
- Entrance fees. In Yucatán state the famous ruins have two tickets, INAH and state. Tulum has no number any more: 265 pesos in the press of August 2026, 210 on the INAH page, plus a protected-area ticket (125 at CONANP, 100 or more in the press). The state fee of the big sites is 461 or 481 pesos depending on the page. Local fees at Calakmul and at the Celestún reserve are not clear.
- Unknown prices (`null`): boats at Río Lagartos, Celestún and Bacalar (per boat, or old), beach of Tulum; among the drafts also the reef, Punta Sur, Bacalar fort, Sian Ka'an, the three islands. Cost per day unknown for the four routes. The Holbox ferry (330 pesos) is from April 2025.
- Some prices of `yucatan.travel` have no date.
- Approximate positions: Conhuás, Homún, Las Coloradas, Kinich Kakmó, Palacio Cantón, the reef, Punta Mosquito, the ferry piers.
- Lengths of visits and times of day are our estimates. Driving times are the map service's plus 20%.
- Weekly closing days (`closed_days`, read again on 24 December 2026): Palacio Cantón and Fuerte San Miguel on Monday, because their official pages list every other day. **Bacalar on Wednesday stays only in the texts** ("possono essere ferme"): of the pages that were opened only Wikivoyage says it, with no detail, and the official tourism page says nothing. `poresto.com` and `cancuntripinsider.com`, which seem to have more, are not reachable from the cloud environment.
- Two time zones: Quintana Roo is one hour ahead of Yucatán and Campeche. The destination has `America/Cancun` (the flights), the seven bases in Yucatán and Campeche have `timezone` `America/Merida`. `leave_before` and `utc_h` are left out on purpose.
- Tren Maya: official hours and fares found on 30 December 2026, used by `mx-treno-piano` (see the end). The buses ADO from the airport to Valladolid and to Chiquilá exist, but no route needs them. The bus from the airport to Puerto Morelos stops on the highway, 3 km from the village (30 December 2026).

**Second check** (24 December 2026, by a chat that had not written it)
- All 80 source pages opened again, plus about ten more, and compared with the texts in this order: entry and safety, driving, airports, places, ferries, routes, bases, quiz, facts, missions, book. About 450 texts and numbers that people see were read; 53 fields corrected or added, 2 statements and 1 price taken out. Safety, prices, opening times and access were compared one by one; long pages, the quiz and the book were compared by searching the page for the fact, so a small detail of a legend can have escaped. Of the drafts only prices and opening times were read.
- **Time zone is now `America/Cancun`.** The app uses it for the countdown and the calendar alarm of the flight: with `America/Merida` both came one hour late in Cancún. `at` stays local time. Since `main` a27b69c the bases west of Quintana Roo have their own zone, so sunset and weather there are in local time too; the days that cross the line still say it.
- Safety: sea currents and beaches without lifeguards added; crocodiles at Celestún; proof of the Visitax may be asked at departure; in winter it is dark until about 7:30 in Cancún, so for a morning flight the car goes back the evening before.
- Wrong before: "our trips start in December" (they start in November); two tickets at "almost all" big ruins (only in Yucatán state); "Tulum all'apertura" on a day at 10:00; Holbox, named after the sunset, at 10:00 in the morning (now 16:00); parking at Ek Balam counted per person; reserve fee of Holbox counted as free; ordinary taxis on Holbox.
- Routes done on paper with driving x 1.2 and the earliest sunset: moved Balamkú, Calakmul, Chicanná, Kohunlich, Muyil, the Holbox ferry and Tulum, to have a meal and arrive with light. Tightest: route 1 day 11 (back from Calakmul about 16:45, sunset 17:21) and day 13 (Puerto Morelos about 17:30, sunset 18:05): Muyil is the stop to drop. `mx-yucatan-piano` is true effort 1: no climb needed, one cenote with a lift, half days free; day 8 is its long one (about 5 h 20 of driving with the margin).
- Taken out: the width of Cenote Zací and "almost a century" of war with Tikal (no source).
- Still uncertain: whether Structure II at Calakmul can be climbed now (the INAH page does not say; the text says "quando si può salire"); opening time of the gate of the Calakmul reserve; time of the first boat at Bacalar (one source, 2022); price of Tulum and of its beach; whether the Holbox fee is really collected; prices of the boats.
- Names changed as asked by the coordinating chat: "Puerto Morelos, il molo e il faro storto" and "La spiaggia di Tulum". No place moved, so `tempi.json` is the same.
- Checked with `main` a560894 merged, in a copy: validator OK for all ten destinations, `prova-componi.js` 105 of 105, `prova-voli.js` 88 of 88, `prova-abbina.js` 22 of 22, `prova-costi.js` 18 of 18. The app was not opened again at phone size. Prices for the cost per day (new in `main`) are not collected for Mexico.
- Checked again on the branch with `main` a27b69c, the time zones and the closing day: `prova-componi.js` 116 of 116, `prova-voli.js` 99 of 99, `prova-abbina.js` 22 of 22, `prova-costi.js` 18 of 18, `prova-valida.ps1` 375 of 375; the four trips at 390x844 in three months each, no errors. `mx-giro-dei-maya` from 14 January 2027: sunset in Valladolid 17:33 local time, the clock change is said on days 2 and 12, and the museum moves from Monday to Tuesday by itself.

**Sources**: INAH, CONANP, `yucatan.travel`, `caribemexicano.travel`, ADO, viaggiaresicuri.it, gov.uk, the local papers Yucatán Today and Diario de Yucatán, Wikivoyage and Wikipedia for descriptions. Closed for us: `lugares.inah.gob.mx`, `smn.conagua.gob.mx`, `embamex.sre.gob.mx`, `travel.state.gov`, `www.campeche.travel`, `aitulum.mx`, `canada.ca`. Daniele allowed 20 sites on 24 December: do not ask again.

**Requests to the app chat**
- A time zone for each base: done.
- `closed_days` for weekly closing days (asked for Japan too): done.
- `official_domains` in `regole.json`: add `gob.mx` and `caribemexicano.travel`: done on `claude/percorsi-nuovi`.

## Opening hours in `open`, 29 December 2026

`mx-rio-lagartos`, `mx-celestun` and `mx-bacalar` stay empty: boats that leave when people arrive or at an hour agreed the day before. No page with hours opened: yucatantoday.com and tourriolagartos.com are closed to this network, and the page of Bacalar on caribemexicano.travel has none.

## Rain plans, 30 December 2026

10 days in the four routes have a `plan_b` for rain (none has a variant): wait out the shower, leave the open squares and the water with thunder, do not climb wet steps, leave out an optional stop. These are cautious advice, not facts read about each place. Nothing about hours, stops or order was changed.

Read on 30 December 2026:
- Fuerte de San Miguel, Campeche: Tuesday-Sunday 8-17, 145 pesos (inah.gob.mx). **The draft `mx-fuerte-san-miguel` says 08:00-15:30**: read again when it gets a photo.
- Calakmul: INAH bulletin 578 of 2024 (inah.gob.mx) announces a new site museum and a visitor centre with a display at km 20. No hours read: the text says to ask.

Not read: museo de San Roque, Valladolid (the yucatan.travel address goes to the home page; already named in another `plan_b`), Casa de los Venados (does not open), fort of Bacalar (only the catalogue draft): the texts give no hours and say to ask. The Gran Museo del Mundo Maya page shows old "reopening" hours. Choco Story at Uxmal is a walk outdoors, so it is not a rain plan.

## Without a car, by Tren Maya, 30 December 2026

`mx-treno-piano`, "In treno fino a Mérida": 10 days, November to April, effort 1, wild 2, CUN both ways. Puerto Morelos (2 nights, a free day), train, Mérida (5 nights: centre and Paseo de Montejo, Celestún tour, Izamal by car with driver, Uxmal and Kabah tour), train, Cancún (2 nights, Isla Mujeres). Real cost for two: 116 euros a day in November, 127 from December to April. It is written on branch `claude/messico-in-treno`; Claude 3 reads and publishes it.

Gain on 29,700 answers without a car, with the New Zealand trips already in: fewer than three trips 222 to 210, none 7 to 7. The trip is proposed in 1,501 answers and first in 373.

**New:** base `cancun`, blocks `mx-gita-uxmal` and `mx-gita-celestun` (pick-up tours, photos we already had), links for the airport bus, the airport taxi to Puerto Morelos, the train both ways and the car to Izamal. `mx-merida`, `mx-paseo-montejo` and `mx-puerto-morelos` are now `car_free`. The Isla Mujeres ferry has a price at last (399 pesos since 26 November 2026, plus about 37 of city fee): it is also in `mx-yucatan-piano`, whose cost goes up. The airport text (`to_town`) now speaks of the centre of Cancún too.

**What was read**
- Train hours: `trenmaya.gob.mx/horarios.php`. The table has no date and is not in the menu of the site; El Heraldo (16 December 2026) says it is the regular one, and that nothing special was announced for 24, 25, 31 December and 1 January. Only the ends of the line have hours: nothing for Valladolid or Izamal, so the trip does not stop there.
- **Clock:** the table seems to be all in Mérida time (Cancún-Chetumal is 8:00 there and 9:00 on rutasmexico.com.mx). So 10:50 is 11:50 in Cancún. `yucatan.guide` says local time. The trip has people at the station by 10, which is right in both cases, and says that the ticket decides.
- Fares for foreigners: the director of Tren Maya at the government press conference of 8 October 2026 (gob.mx): Mérida-Cancún 1,041 pesos. Passport needed; money back when the train is cancelled or more than 4 hours late. On 1 July 2026 a fault stopped a train, on 31 August a coach left the rails at Campeche, nobody hurt: hence two nights before the flight.
- From Mérida-Teya: IE-TRAM 901, 45 pesos, hours on transporteyucatan.org.mx; Tren Maya Conecta to Plaza Grande, 40 pesos (El Heraldo). In Cancún the shuttle between station and airport is in an official notice of 15 August 2026, its price (35 pesos) only on rutasmexico.com.mx. Both shuttles are counted in the price of the train link.
- Airport bus ADO: 98 to 145 pesos on different pages, 145 counted.
- Airport taxi to Puerto Morelos: no official fare found. 60 to 90 dollars a car on socialcarcancun.com (2026, a transfer company that competes with the taxis), 90 counted; other pages say 30 to 70. ADO stops there about six times a day, on the highway, 3 km from the sea (visit-caribbean.com, mexicanote.com).
- Tours: one agency, tourenmerida.com (tours 225, 226 and its terms). Full prices counted, 1,469 and 1,844 pesos, not the offer of December 2026; the two tickets at Uxmal and Kabah are added at the 2026 price. Minimum 3 people; money back only if cancelled 72 hours before.

**Choices**
- The train is on day 3, after a free day in Puerto Morelos. A first version took it on day 2 from Cancún: with a landing from 21:30 on the app refused the trip (`prova-voli.js`). A ferry on day 2 does not work either: late landings lose it, and the app never empties day 2.
- Chichén Itzá is left out and the text says why: day tours from Mérida come back between 18:15 and 19:00, in the dark in winter, and no direct coach back was found.
- No second-class buses (Izamal 39 pesos, Celestún 75, Uxmal 102 to 106 on ahorrobus.com.mx): the Farnesina advises first-class coaches only.
- `open` of the two tours, 08:00 to 08:20, is our choice of when to start, not an official hour. 3 euros a day for taxis is our estimate.
- OSRM moved 167 old driving times by up to 3 minutes: the old values were kept, only the new places have new rows.

**Closed for us, besides those above:** `boletosdeltrenmaya.com` and `reservas.ventaboletostrenmaya.com.mx` (robots.txt refuses everyone; our script had asked for the home page together with robots.txt, nothing was used and it was not asked again), `infotrenmaya.com.mx` (403), `www.ado.com.mx` (403) and so all of ADO, `thebettervacation.com` (403), `ultramarsales.ultramarferry.com`.

**To read again**
- Mid January 2027: INAH prices of Uxmal, Kabah and Palacio Cantón.
- Before each winter, and whenever a new table comes out: train hours, the clock they use, fares for foreigners, hours at Christmas and New Year.
- October 2027: tour prices and minimum number of people, airport taxi, ferry, airport bus, IE-TRAM hours (the trip needs 8:55 from La Plancha and 15:00 from Teya), car to Izamal (800 pesos each way).

## Read again as a traveller, 31 December 2026 (chat L)

The 5 routes, day by day, on every start date the app offers (823), with margins, closing days, sunrise and sunset. No order, night, title or id moved. No drive ends in the dark: the tightest are Calakmul (40 minutes before sunset), Muyil to Puerto Morelos (37) and Celestún with the museum after it (12, already in Mérida).

**Corrected**
- **Flights.** After the US strikes in Cuba (28 December) EASA advises European airlines to keep out of Cuban airspace until 4 January; 68 late flights at Cancún on 30 December (noticaribe.com.mx, air-journal.fr, gov.uk). New period until 15 January 2027. **Read the news about 5 January, then correct it or take it out.**
- **Children.** Since 14 November 2026 hotels and agencies must check the family tie of under 18s (viaggiaresicuri.it of 29 December 2026; gov.uk says a room can be refused): new line in `good_to_know`.
- **Visitax**: only online, before leaving, 20.99 dollars, children too (viaggiaresicuri.it). We said that the hotel often collects it.
- **Safety**: the Foreign Ministry advises to keep outings from the hotel to a minimum in the peninsula. It was not said.
- **Mayapán is shut** since 2024 (land dispute, no date), while the INAH page still shows hours. No route uses it. `closed_dates` for all 2027, in four pieces because the validator takes at most 92 days, and a warning. **To take out when it opens, or to write again for 2028.**
- Latest sensible start: Calakmul 10:30, it was 13:00 (4 hours of visit and 2 h 40 of road, sunset 17:21); Chichén Itzá 13:00, it was 14:00 (INAH clears the site from 16:30, and another INAH page, seen only in search results, says last entry at 15); Uxmal 13:00 (INAH now says it closes at 16:00). The `plan_b` that said "entro le 14" for Chichén Itzá now says 13.
- Prices: INAH 2027 from its own pages (updated 30 December): 215, 165 and 150 pesos. Palacio Cantón 215 for foreigners, not 65. Cenote Zací 150, not 60. Homún: 250 to 450 on different pages, 450 counted, it was 200. Tulum does not go up in 2027 (decree of 28 December) and is free under 18, but one newspaper writes 215 for the ruins. Muyil and Sayil: the INAH pages still show 145; Muyil is 150 in the press; the draft of Labná is in the same class.
- `plan_b`: day 6 of `mx-giro-dei-maya` sent people to the cenotes of Homún, which are the programme of the next day; on Wednesdays day 13 sent them early to Cenote Azul, which opens at about 10 (two guides, read in search results only). New `plan_b` for Ek Balam and Izamal, and for the two days in Homún (thunder, wet steps, when to leave).
- New periods: pilgrims running and cycling on the roads, 1 to 12 December every year; Carnival of Mérida, 3 to 10 February 2027 (only who sleeps there); equinox at Chichén Itzá, 20 and 21 March 2027 (only who sleeps in Valladolid).
- `good_to_know`: ruins can all close with very heavy rain or a hurricane (INAH did it in July 2024 and June 2026).
- Las Coloradas: past the gate only with the authorised local guides.

**Looked at, nothing to change**: Wednesdays without boats at Bacalar (the app says it; on 20 of 138 dates of the long route the boat falls on that day and the `plan_b` holds), Mondays at Palacio Cantón (the app swaps the days), the hour of difference in all the days that cross the line, the first evening and the last night, the sargassum, the train trip. On the train trip the Uxmal tour comes back at about 17:30, up to 25 minutes after sunset in November, with the agency's driver.

**Not found**: hours of the ruins and of Palacio Cantón on 25 December and 1 January; state tickets of Yucatán for 2027 (592 and 481 are of 2026); INAH price of Chichén Itzá and Uxmal for 2027 (their pages still show 105); fee of the Calakmul reserve for 2027; Carnival of Campeche.

**Only proposals**
- (Beach done, Las Coloradas left: last section.) `mx-celestun-spiaggia` and `mx-las-coloradas` have a photo now and are still in `waiting`. The beach would fit on day 6 of `mx-giro-dei-maya` (back in Mérida about 15:45). Las Coloradas on day 4 of `mx-valladolid-e-cenote` needs its driving time and the access rule read first.
- The same flight period is worth a thought for the other destinations of the Caribbean and Central America.

**Closed for us, new**: `eluniversal.com.mx` (robots.txt refuses), `diariocambio22.mx` (403), `lugares.inah.gob.mx` (does not open).

**Checked**: `prove.js` 40 of 40 on ba828bb, with main 74c7983 inside (`modello`, `modello-ritocchi`, `regole` not run); after it only this file. Four trips and nine changed days opened at 390x844: no page error, nothing wider than the screen.

## Small improvements, 31 December 2026

- **The beach of Celestún is a stop**, day 6 of `mx-giro-dei-maya`, 11:45, two hours, free, `optional`. Two minutes from the boat, 85 minutes to Mérida (`tempi.json`): back about 15:15, sunset never before about 17:15. The `plan_b` says to leave by 14:30.
- **Las Coloradas left out of day 4 of `mx-valladolid-e-cenote`.** The driving time is known (24 minutes from Río Lagartos, 118 to Valladolid, `tempi.json`), the access rule is not clear:
  - posta.com.mx (2026): CONANP and the villages agreed that visitors from outside enter the controlled road Las Coloradas - El Cuyo only with certified guides or authorised tours.
  - poresto.com, 4 August 2026: visitors with a paid tour and wristbands were refused at the gate because "not registered" with the cooperative.
  - No official page read says how to be sure of getting in. Prices disagree too: 150 pesos on yucatan.travel (no year), 236 on escapadah.com (2 June 2026). The block still says 150: correct it before using it.
  - To open it: an official or park page with the way to book and the price.

Checks: `build.ps1` refuses nothing; `prove.js` 40 of 40 on 79fe6dc, with main c91570c inside (`modello`, `modello-ritocchi`, `regole` not run); after it only the state files. No test changed. Changed days opened at 390 x 844: no page error, nothing wider than the screen.
