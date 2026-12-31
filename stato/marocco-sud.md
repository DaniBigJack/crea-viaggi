# Marocco del sud (`marocco-sud`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Southern Morocco: online since 24 December 2026

Folder `marocco-sud`, in `indice.json` on `main`. Published with Daniele's ok.

- Why this area: Marrakech, the Atlas, the desert and the ocean fit one airport; adding Fes and the north would mean much longer drives. Daniele confirmed: only the south.
- Ready: 28 places, 9 drafts, 3 car routes from Marrakech (8, 10 and 15 days; March, April, October, November, and May for the shortest), entry rules, driving, consulate, book, quiz, map, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- The 28 photos were looked at one by one, eight were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete.
- Tried in a separate copy with the real photos and the app chat's new `prova-abbina.js`: the validator, `prova-abbina.js` (18 of 18), `prova-componi.js` (21 of 21) and the three trips at 390x844 passed. The online map was not tested.
- Book: the 28 chapters were checked again on their sources (24 December 2026); three were corrected (the last lion, the argan, the mills of Ouzoud).
- Trial numbers: about 50 minutes for everything except photos.

Good to know:

- Morocco stopped changing the clock on 20 September 2026: it stays on UTC all year, also in Ramadan. Phones and computers with old time zone data may show one hour more.
- Ramadan 2027 is about 8 February to 8 March: the routes start in March, so check the exact end and avoid the first days.
- The earthquake of September 2023 closed some places. Tinmel and the Tizi n'Test road are drafts: check them again.
- Prices to find: Telouet, Amridil, Tamnougalt, guides at Imlil, Ouzoud and Souss-Massa, camels and camp at Merzouga. Cost per day stays empty for the three routes: Daniele's decision, do not ask again.
- The longest driving day is about 5 hours (Boumalne, Todra, Merzouga).

## Opening hours in `open`, 29 December 2026

9 of the 20 places without `open` have it now.

- **From a source:** `ma-tombe-saadiane` 09:00-16:15. The ticket page of the ministry of culture (e-services.minculture.gov.ma, read on 29 December 2026) says "Horaires de visite: 9h-17h"; the visit is 45 minutes.
- **`"light"`, our judgement**, open country with no gate and no ticket in the text: `ma-dades`, `ma-todra`, `ma-nkob`, `ma-ameln`, `ma-rocce-dipinte`, `ma-ait-mansour`, `ma-legzira`, `ma-paradise-valley`. In November the written afternoon at Nkob ends about 7 minutes after sunset, and Legzira 3 to 17 minutes after.
- **Left empty:** `ma-ouzoud` (organised tour), `ma-imlil` and `ma-souss-massa` (the hour is the guide's), `ma-telouet` and `ma-tamnougalt` (a ticket, no hours found), `ma-atlas-studios` and `ma-amridil` (search results disagree, their pages do not open here), `ma-rissani` and `ma-tiznit` (souks, no hours), `ma-taroudant` (a town, not open country).
- **`ma-erg-chebbi` is for the sunset:** `open: "sunset"` since 29 December 2026 (`"light"` would end the visit before it).

## Two trips without a car, online since 30 December 2026, with Daniele's yes

`ma-autobus-oceano` (8 days) and `ma-autobus-due-settimane` (13 days): Marrakech and Essaouira by bus, effort 1, about 65 euros a day each for two people. Months 1, 3, 4, 5, 10, 11, 12. June to September are out (average highest 33 to 38 degrees in Marrakech); February is out like in the car trips (Ramadan, and we have not read the bus hours in Ramadan).

- **Measured with the real cost:** 29,700 answers without a car, fewer than three trips 429 to 327, none 10 to 9. The 8 days alone: 393.
- **The coach** (`ma-bus-essaouira`, CTM): one direct a day, Marrakech 08:30 to 11:30, Essaouira 17:00 to 20:00, 105 DH, bag 5 DH. Read on booking.ctm.ma for eight dates of January 2027. From February on nothing was on sale: it seems to open about a month before, CTM does not say so. The page ctm.ma/autocar-maroc contradicts itself ("8 hours", from 205 or 225 DH) and was not used.
- **The airport bus** (`ma-bus-aeroporto`, L19): hours and price from Wikivoyage, price of 2025. alsa.ma and onda.ma refuse (403), supratours.ma and oncf.ma do not answer.
- **Six new places:** El Badi, Dar Si Said (reopened on 30 November 2026, closed on Tuesday), the Almoravid dome, the souks, the Mellah with its synagogue (hours and price of 2019, closed on Saturday), the port of Essaouira. Four photos come from the open copy of Google Landmarks, two from CommonCatalog (Flickr, CC BY); Wikimedia refused twice (429).
- **No free photo, so only named in the rain plans:** Dar El Bacha, Jardin Secret, Maison de la Photographie, Yves Saint Laurent museum, Anima, museum Sidi Mohammed Ben Abdellah of Essaouira (its price was not read).
- `prices.local` 2 euros a day is our estimate from the taxi prices of Wikivoyage.
- **To read again:** the coach for March to May (from February 2027) and for October to December (from September 2027), its hours in Ramadan, the L19 price, the hours of the synagogue.

## Rain plans, 30 December 2026

Ouzoud (`ma-atlante-e-vento`, day 3): with rain the trip is skipped. Dar El Bacha museum: Tuesday to Sunday 10-18, closed Monday (fnm.ma/museums/26, read on 30 December 2026). Prices not read.

## Read again as a traveller, 31 December 2026

All 7 routes, day by day, on every start date the app offers. Order of days, nights, titles and ids are the same.

**Corrected**
- `ma-deserto-e-oceano`, day 11: Legzira ended at 18:00, 17 minutes after sunset at the end of November, with 34 minutes of road still to drive. Now Tiznit at 11:00 and Legzira 15:00-17:00: at Mirleft with the light.
- Same route, day 14: the `plan_b` said to stay in Essaouira "until the evening", so almost three hours of driving in the dark. Now they leave by 14:00.
- Same route, day 10: with rain the `plan_b` sent people to the gorge of Aït Mansour. Now with rain they do not go there.
- `ma-dune-e-kasbah`, day 9: the flight is the day after the Tizi n'Tichka, and the `plan_b` only said to wait. Now: ask the evening before, climb only with the light, and the other road by Taroudant and the motorway, about eight hours (OSRM: Ouarzazate-Taroudant about 4 h 45, Taroudant-Marrakech about 3 h 20).
- `ma-marrakech-e-montagna`, day 4: if snow is expected in the night they go down to Marrakech in the afternoon, because the flight is the day after.
- Aït Benhaddou 15:00 (was 15:30) and, coming from Imlil, the beach of Essaouira 15:30 (was 16:00): in November both ended about half an hour after sunset.
- Ramadan: the Bahia closes at 15:00 (visitbahiapalace.com, which shows the ministry's sign at the gate), the Saadian Tombs 10-16 (one guide, generationvoyage.fr). In the text of the period, and a `warning` at the Bahia.
- Erg Chebbi: the border with Algeria is near and closed (viaggiaresicuri.it, page of 19 April 2026, and gov.uk, both read on 31 December 2026).

**Looked at and right:** the two trips by bus (only the days and the texts), Friday, the Tuesday of Dar Si Said, the two feasts, all the other sunsets. Accepted: the walk at N'Kob ends up to 7 minutes after sunset in late November, in the village where they sleep. The desert evening ends in the dark: the `warning` asks for a local guide and a light.

**Only proposals**
- With a start on 1 March 2027, day 9 of `ma-dune-e-kasbah` is still in Ramadan and the Bahia (15:30) is closed. The `warning` says it and the `plan_b` moves it to the next morning. A key for hours in Ramadan would let the app say it alone.
- In November the evening on the dunes could start at 15:00: the app has one hour for all the months.
- The state of the pass today was not found: only general pages (goyaalah.com, December 2026: closures usually last hours, reopening the same day or the next).

**Tests:** `build.ps1` accepts everything; `prove.js` 40 of 40 (`modello`, `modello-ritocchi`, `regole` not run), no test changed. 13 days seen at 390x844, among them the changed ones of the main routes (not the days of the variants): no page error, nothing wider than the screen.
