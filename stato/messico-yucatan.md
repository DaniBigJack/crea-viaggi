# Messico: Yucatán (`messico-yucatan`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Mexico, Yucatán (`messico-yucatan`): online, 30 places and 4 trips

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
- Unknown prices (`null`): boats at Río Lagartos, Celestún and Bacalar (per boat, or old), beach of Tulum, Isla Mujeres ferry (300 to 400 pesos depending on the source); among the drafts also the reef, Punta Sur, Bacalar fort, Sian Ka'an, the three islands. Cost per day unknown for the four routes. The Holbox ferry (330 pesos) is from April 2025.
- Some prices of `yucatan.travel` have no date.
- Approximate positions: Conhuás, Homún, Las Coloradas, Kinich Kakmó, Palacio Cantón, the reef, Punta Mosquito, the ferry piers.
- Lengths of visits and times of day are our estimates. Driving times are the map service's plus 20%.
- Weekly closing days (`closed_days`, read again on 24 December 2026): Palacio Cantón and Fuerte San Miguel on Monday, because their official pages list every other day. **Bacalar on Wednesday stays only in the texts** ("possono essere ferme"): of the pages that were opened only Wikivoyage says it, with no detail, and the official tourism page says nothing. `poresto.com` and `cancuntripinsider.com`, which seem to have more, are not reachable from the cloud environment.
- Two time zones: Quintana Roo is one hour ahead of Yucatán and Campeche. The destination has `America/Cancun` (the flights), the seven bases in Yucatán and Campeche have `timezone` `America/Merida`. `leave_before` and `utc_h` are left out on purpose.
- Tren Maya is not used: no official fares found. The buses ADO from the airport to Valladolid and to Chiquilá exist, but no route needs them. No direct bus from the airport to Puerto Morelos was found.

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
