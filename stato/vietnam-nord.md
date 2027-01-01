# Vietnam del Nord (`vietnam-nord`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## The mountain trip and the Hospital Cave, 31 December 2026 (online since 31 December 2026, photos saved by Daniele)

`vn-altopiano` (13 days, October to April, about 70 euros a day) is back with its rides and 10 places, and the photos are here. `vn-ospedale` is a place again: 10:00 on day 5 of `vn-isola`, with a `plan_b` for rain that keeps the cave and leaves the fort. 27 places, 4 drafts, 12 links, 3 routes, 27 photos: the validator says OK. No published route was taken away and no day was moved.

- **Border permit (changed the text):** checked for real since June 2026. Official fee 10 dollars, 200-300,000 dong with the service; the office can take 5 working days (bekatravel.com quotes the ministry's portal, which does not open from here), other operators say 20 minutes. Counted: 300,000 dong in the first car ride. gov.uk and travel.gc.ca also say that border villages need a permit. Only operators' pages say since when.
- **Safety:** viaggiaresicuri.it (same sheet, valid at 22 September 2026) advises against no part of the north: rain and landslides June to November, border areas closed where signs say so.
- **Road QL4C:** 15 places with landslides of 2025 under repair in June 2026 (baotuyenquang.com.vn), works near the Quan Ba pass on 6 October 2026 (senstay.vn). **Nothing found on December 2026:** the text says works and longer times. Read again before every season.
- **Prices read again:** car with driver 10.5-15.5 million dong for 4 days (highest counted), others from 2.3 million a day; van 320-450,000 dong; Lung Cu 40,000 from 1 January 2026; palace 30,000 (40,000 in one guide, counted); museum 30,000.
- **Hours:** museum of Ha Giang Tuesday to Sunday 8-11 and 14-17 (one article, vntravellive.com); palace about 7:30-17; Lung Cu 8-17, 839 steps (the old text said 389). The famous photo rock at Ma Pi Leng is closed since 1 July 2026 (check-in-out.com).

## State on `main` (29 December 2026, evening): two trips online, with Daniele's yes

16 places, 15 drafts, 5 rides, 2 routes, 16 photos (Van Long came last, from CommonCatalog, looked at full size). The validator says OK.

- **`vn-isola`, day 5, changed:** the Hospital Cave has no free photo, so it is no longer a stop. It is in the `plan_b` of the day (morning, or a day of rain), with its hours, and the budget note says its ticket is not counted. When the photo comes: put the stop back at 10:00 and take the sentence out of the note.
- **The fort of Cat Ba is `"open": "sunset"`:** the source says "go for sunset" and "open daily 7 AM to 7 PM" (read again on 29 December). The app starts the visit between 16:30 and 17:25, so it ends before 19:00 in every month of the trip.
- **The mountain trip and the places without a photo are kept in commit `4b36ccc`:** `vn-altopiano` in `percorsi.json`, its rides in `collegamenti.json`, its places in `blocchi.json`. In the drafts the places are there too, without the key `photo`. The script that did this step, `stato/vietnam-nord-chiudi.js`, is in the same commit; it was taken out because every script of the repository goes on the phones.

## Before that (29 December 2026, 03:50 UTC): everything is written, only the photos are missing

**The blocker: photos.** `upload.wikimedia.org` answers 429 "does not comply with our robot policy" at the first picture. It is a refusal: not tried again. The list to download by hand, with links, is in `stato/vietnam-nord-foto.md` (part A, 16 pictures: the 7-day and 10-day trips; part B, 11 more: the mountain trip).

Branch `claude/vietnam-nord` (from `claude/georgia`). Nothing online, `indice.json` not touched yet. The validator refuses only the missing photos.

**Trips, low budget, nobody drives (effort 1, 2 and 2):**
| id | days | months | wild | EUR a day, two people |
|---|---|---|---|---|
| `vn-barche-e-templi` Hanoi and Ninh Binh | 7 | Oct-May | 2 | about 55 |
| `vn-isola` Hanoi, Cat Ba island, Ninh Binh | 10 | Oct-May | 3 | about 50 |
| `vn-altopiano` Ha Giang with a driver | 13 | Oct-Apr | 4 | about 70 |

A fourth, walking trip of 8 days was measured: it fills 0 to 6 answers more, so it is not made.

**Was still to do at 00:37 (climate and positions are done now):** climate of Ha Giang, phrases and some coordinates from Wikipedia and Wikivoyage; about 25 photos from Commons; build, tests, look at the app, merge main, report.

**About www.vietnamtourism.com (opened for us on 29 December):** it is a private travel site with affiliate links, not the tourist board (that is `vietnam.travel`). Its articles sometimes disagree. Rule used: the higher price is counted and the note says so. It is not in `official_domains`.

**Prices to read again:** boats of Trang An and Tam Coc, Hoa Lu ticket (20,000 or 100,000 dong), day boat in Lan Ha bay, car with driver in Ha Giang, van to Ha Giang, bus and ferry to Cat Ba. Not known: museum of Ha Giang, Lung Tam, Sung La.

**Plan sent to the lead chat** (28 December, 23:54 UTC), with twelve blocked sites. Three trips, months October to May, low budget, nobody drives:
1. Hanoi and the boats of Ninh Binh, 7 days, effort 1.
2. Hanoi, Ninh Binh and Cat Ba island, 10 days, effort 1.
3. Ha Giang mountains with a driver, 13 days, effort 1 with the harder walks optional; mountains only October to April.

**Measured with these shapes:** fewer than three 1,012 -> about 700, empty 17 -> 15; without a car 3,627 -> about 2,510, empty 66 -> 51. To measure again with the real climate of Ha Giang.

**Photos: Unsplash is not used.** Its `robots.txt` closes ClaudeBot and Claude-SearchBot (read 28 December) and the pages answer with a check against robots. Only Wikimedia Commons, `/wiki/` pages, slowly.

**Climate:** Japan Meteorological Agency, ClimatView, observed monthly highs and lows, `data.jma.go.jp/cpd/monitor/climatview/graph_mkhtml.php?n=48825` (Hanoi, Ha Dong) and `n=48826` (Haiphong, Phu Lien). Averages of 2016-2025 made here from its monthly values.

Written: `mappa.js` (outline from Natural Earth), `disegni.js` (21 drawings). To write: the other files.

**Why:** 1,012 of the 29,700 answers have fewer than three proposals, 17 have none (without a car 3,627 and 66): counted again here, same numbers. Of the 1,012, by month: January 106, February 135, March 28, April 47, May 41, June 29, July 147, August 184, September 42, October 50, November 93, December 110.

**Try with invented trips of the planned shape** (climate still approximate): four trips, months October to May, about 55 EUR a day, bring the 1,012 to about 720-770 (without a car to about 2,400-2,550).

**Decision:** mountains only outside June to September (heavy rain, landslides, washed-out bridges). So July and August are not filled on purpose.

# Facts read, with the source
"Ricerca" = seen only in the result of a search, not on the page.

## The photo step, exactly (tested on a copy with placeholder photos)

**29 December 2026: 14 pictures are already in `img/` with their credits; 13 are missing** (`stato/vietnam-nord-foto.md`). With the 3 of part A: `node stato/vietnam-nord-chiudi.js .` does steps 5, 6 and 7 by itself. Tried on a copy with 3 placeholders: `OK (17 blocks, 14 drafts, 5 links, 2 routes, 17 photos)` (17, not 16, because `tran-quoc` is here too).

1. **Author and licence** of each missing picture: in the last column of `stato/vietnam-nord-foto.md`.
2. **Look at every picture**: it must show that very place, no recognisable faces in the foreground, no watermark. `forte` must be the view from Cannon Fort, `ospedale` the inside of the cave. If the first choice is not good use the second.
3. **Make `catalogo/vietnam-nord/img/K.jpg`**: turn it as its EXIF says, RGB, longest side 1024 px, JPEG quality 82. The original must be at least 800 px on the long side.
4. **Write `catalogo/vietnam-nord/foto.json`**: `{"format":2,"photos":{"K":{"author","licence","licence_url","url","w","h"}}}`. `url` = the Commons "File:" page, `licence_url` = the creativecommons.org page, `w` and `h` = of the picture made in 3.
5. **Four places have no picture and are in no trip**: `vn-mausoleo`, `vn-etnologia`, `vn-bai-dinh`, `vn-nho-que`. Move them from `blocks` of `blocchi.json` to `drafts` of `bozze.json`, without the key `photo`, with " Manca una foto con licenza libera." at the end of `cost_note`.
6. **Only part A arrived?** Then also: the places of part B to `bozze.json`, `vn-altopiano` out of `percorsi.json`, and out of `collegamenti.json` the rides that no trip uses. Keep them in git: they come back with part B. Result on the copy: valid, 16 blocks, 2 routes, 5 links; the validator prints notes "nobody sees it now", which are fine.
7. **Add `"vietnam-nord"`** at the end of `destinations` in `catalogo/indice.json`.
8. In this order, with `DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1`: `/opt/pwsh/pwsh -NoProfile -File strumenti/tempi.ps1 -Id vietnam-nord`, `python3 strumenti/foto-leggere.py` (makes `foto/vietnam-nord/` and `foto/fonti.json`), `strumenti/build.ps1` (makes `sommario.json` and `sw.js`), `strumenti/valida.ps1`. Expected with 27 pictures: `OK (27 blocks, 4 drafts, 12 links, 3 routes, 27 photos)`.
9. Merge the latest origin/main, build again, all the tests (four at a time, `prova-pagine` alone), look at the app at 390, 320 and 1440 px. Then `STATO-CATALOGO.md`: 27 places, 4 drafts, and Daniele's yes before anything goes online.

Expected answers with fewer than three proposals: 1,012 -> 813 with all 27 (without a car 3,627 -> 2,867); 871 and 3,057 with part A only.

## Sicurezza e ingresso
- viaggiaresicuri.it `schede_paese/pdf/VNM.pdf` (aggiornata 6-7/9/2026, valida al 22/9/2026): nessuna zona del nord sconsigliata. Passaporto valido 6 mesi, in perfette condizioni, almeno una pagina libera; niente visto fino a 45 giorni; le compagnie chiedono il biglietto di ritorno; "occorre altresi' essere in possesso di un'assicurazione sanitaria internazionale".
- Dal 15/4/2026 registrazione online prima dell'arrivo (Hanoi, Ho Chi Minh, Da Nang, Phu Quoc), nelle 72 ore prima: https://prearrival.immigration.gov.vn/ , da' un QR; senza, code piu' lunghe. gov.uk la dice "not mandatory" a Ho Chi Minh.
- Zone militari o di confine chiuse: cartelli "Khu vuc cam", "Dia diem cam"; serve un permesso. Ordigni inesplosi soprattutto nelle province centrali.
- Tifoni e piogge eccezionali giugno - ottobre/novembre, frane, alluvioni; periodo migliore novembre - marzo. gov.uk: stagione delle tempeste maggio - novembre, piogge al nord giugno - settembre, allagamenti a Hanoi e intorno.
- Auto a noleggio solo con autista; moto sconsigliata; niente ciclo' e moto-taxi di notte. gov.uk: rischio sui bus notturni, furti sui bus; barche di notte a Ha Long: pensarci bene (affondamenti). travel.gc.ca: normali precauzioni; permesso vicino ai confini.
- Metanolo nell'alcol fatto in casa e nei cocktail. Sigarette elettroniche vietate. Acqua del rubinetto non potabile. Dengue; malaria nelle montagne del nord (Lao Cai, Son La, Dien Bien Phu). Vaccini su consiglio medico (epatite A e B, tifo, encefalite giapponese, rabbia, tetano).
- Contante sopra 5.000 dollari o 15 milioni di dong da dichiarare.
- Emergenze: 113 polizia, 114 incendi, 115 ambulanza. Ambasciata: 9 Le Phung Hieu, Hanoi, +84 24 38256256 e 38256246, emergenze +84 903430950, ambasciata.hanoi@esteri.it. Fuso: Italia +6 ore, +5 con l'ora legale.

## Treni, bus, traghetti
- **seat61.com/Vietnam.htm** (30/11/2026, orari 2027, tutti i giorni): Hanoi - Ninh Binh 06:00-08:16, 08:00-10:16, 13:00-15:17, 19:20-21:36, 19:45-21:57, 21:45-00:03; Ninh Binh - Hanoi 08:18-11:10, 13:59-16:20, 16:55-19:14 e due di notte. Hanoi - Lao Cai di notte 21:45-05:20, 22:00-05:50, 22:40-06:27; Lao Cai - Hanoi 12:05-19:30, 21:25-05:15, 21:50-05:40. Hanoi - Haiphong 06:00-08:25, 09:25-12:00, 15:15-18:00, 18:10-20:55; ritorno 06:05-08:49, 09:10-11:52, 15:00-17:40, 18:40-21:15 (155.000 dong). Traghetti per Cat Ba: fino a 6 al giorno. Un euro circa 30.000 dong.
- wander-lush.org: pullman Sapa Express Hanoi - Sapa alle 7 e alle 15, 5 ore e mezza, 400.000 dong; ritorno 7, 14, 15, passa davanti all'aeroporto. Pulmino Hanoi - Ha Giang 6 ore e mezza o 7; Hanoi - Pu Luong 3 ore e mezza - 4 e mezza, ogni giorno. Lao Cai - Sapa bus dalle 5:30 a circa le 16, un'ora o un'ora e mezza, 40.000 dong. Lao Cai - Bac Ha 6, 11, 13, 70.000 dong (guida vecchia).
- Rough Guides: Hanoi - Lao Cai anche un treno di giorno; Hanoi - Sapa 5 ore in auto, 6 in bus.
- Routard: auto con autista 50 - 100 dollari al giorno. Taxi con tassametro il mezzo piu' sicuro in citta'.

## Prezzi (Routard, meta' 2026)
- Un euro circa 30.300 dong; camera doppia media 11-23 EUR, "chic" 23-42; pasti 4-10; budget 25-30 EUR al giorno a testa in due. A Tet i prezzi salgono, molte banche chiuse; prelievo massimo 2,5-3 milioni di dong.

## Stagioni
- Rough Guides: montagne del nord meglio settembre - novembre e marzo - maggio; inverno freddo, gelate dicembre - febbraio; piogge maggio - settembre, il massimo luglio e agosto con ponti portati via e frane. Routard: Hanoi d'inverno grigia, pioviggine. Tet 2027: 6 febbraio 2027.
- Mercati: Bac Ha la domenica (comincia alle 5, si svuota dalle 10; fermo a Tet), Can Cau il sabato.

## Siti
- robots.txt letti: viaggiaresicuri, gov.uk, travel.gc.ca, seat61, roughguides, routard, wander-lush aperti per le pagine usate. **unsplash.com chiude ClaudeBot e Claude-SearchBot: non usato.** **whc.unesco.org chiude ai lettori di Anthropic: non usato.**
- Non raggiungibili da qui (non nella lista permessa): tabelle ufficiali del clima QCVN 02:2022 (sxd.travinh.gov.vn, ibst.vn); dsvn.vn does not answer. baolau.com and 12go.asia are open but most pages are closed by robots.txt.

**Official board, read 29 Dec 2026:** `vietnam.travel` (robots.txt open for these pages; the site is slow: one page timed out once). It confirms: no visa for Italians up to 45 days until 14 March 2028; Thon Tha, Lung Tam, Sung La, the palace. Differences put in the texts: Hang Mua 200,000 dong (others say 100 or 150: the highest is counted), Temple of Literature "Tue-Sun" (others open every day: said in the warning), palace "1902" or "nearly 100 years ago" (others 1919-1925: we say about a century). `vietnamtourism.com` is NOT official: a private site with affiliate links. Added to `official_domains`: gov.vn, jma.go.jp, noibaiairport.vn, vietnam.travel.

**Climate of Ha Giang, read 29 Dec 2026:** en.wikipedia.org/wiki/Hà_Giang_(city), from the building standard of the Vietnamese institute of building science (2022). Winter days 19.5-21.6, nights 13-15; August 32.8. `ha-giang` and `vn-thon-tha` are at 22.8325, 104.9468, the position of a Commons photo "near Thon Tha village".

**Effort, looked at again (question of the lead chat):** Thon Tha (3 hours, walk to a waterfall), Cat Co (path on the cliff) and the Hospital Cave (three floors) are 2, so `vn-isola` and `vn-altopiano` are 2. `vn-barche-e-templi` stays 1: every stair there is optional. The text of the mountain trip says the hours: 7 by van each way, and half an hour to five hours a day by car.

**Measured on the final texts joined with main bbdff07 (placeholder photos):** fewer than three 1,012 -> 813, empty 17 -> 15; without a car 3,627 -> 2,867, empty 66 -> 59. **The numbers 691 and 2,461 sent to the lead chat at 03:20 were wrong:** they were measured with the trips at 2 but Thon Tha, Cat Co and the Hospital Cave still at 1, and the app then offers those trips also to who asks for effort 1. The true effort costs 122 answers. The three places are not made optional: their days would stay empty.

**The taxi between Ninh Binh and Tam Coc is not a ride of its own:** station and village are 7 minutes apart, and the app's "add a place" then built days with a useless ride (prova-modifiche failed). Price and text are inside the train.

**Tests on the joined version, placeholder photos, 29 Dec 03:45 UTC:** all pass (also vecchi, trasloco, pagine 151, voli complete). With a new destination run `foto-leggere.py` before `prova-google.js`, or it fails for missing small photos. To repeat when the real photos are in.

## Read again as a traveller, 31 December 2026

All three routes, every start date from January 2027 to April 2028, with the hours the app gives and the sunset of the place (17:11 to 17:16 at its earliest, in the second half of November). No day, night, title or id moved.

**Corrected**
- **Two walks ended in the dark in November and December.** The stairs of Hang Mua (`vn-barche-e-templi`, day 4) ended up to 14 minutes after sunset, and the guides say there are no lights: now 15:00, not 15:30. The path above the sea at Cat Co (`vn-isola`, day 3) up to 19 minutes after: now 14:30, not 15:00. The last sensible start (`open`) is earlier also for Trang An 13:30, Van Long 14:30, Hang Mua 15:15, Tran Quoc 16:00.
- **Train of 11:29 to Hanoi** (day 6 of the short trip, day 9 of the island trip): only vietnamtourism.com lists it (SE18), and also the 14:15 from Hanoi. seat61.com does not. With the 13:59 people arrive at 16:20 and the Temple of Literature is closing. Both `plan_b` now give the minivan (about two hours, from 200,000 dong) or the temple the next morning at 8.
- **A storm on the island:** in August 2026 Lan Ha, Ha Long and Trang An stopped together (dtinews.dantri.com.vn, 24 August 2026; Lan Ha from the 22nd). The plan said only "swap the day". Now: go back to the mainland before the ferries stop too.
- **After rain, the boat of Trang An "when it stops":** the last one leaves at 16:00 and the tour is up to 3 and a half hours. Now "within 14:00".
- **Boats of Lan Ha:** the port gives no permission in bad weather or high waves (baovanhoa.vn, 25 August 2026). In the warning, and a new line in "Buono a sapersi".
- **Trang An ticket:** 300,000 dong from 1 January 2026 (baovanhoa.vn, cafef.vn, junglebosstours.com), not 250,000. Hang Mua: 150,000 from 1 April 2026 for its operator, 200,000 for the tourist board: the highest is still counted.
- **Temple of Literature:** open every day 8:00-17:00, Mondays too, 70,000 dong (vanmieu.gov.vn, read today). The warning said it may be closed on Mondays.
- **Tet:** in 2026 Trang An stopped letting people in on the fourth day, with waits of two or three hours (znews.vn): said in both Tet periods. New: the week before Tet 2028, Hung Kings 2028 (4 April), and 24 November, a new public holiday every year. The official days of Tet 2027, 4 to 10 February, are right.
- **New in "Buono a sapersi":** smog in Hanoi from November to February (euronews.com, 1 December 2026; viaggiaresicuri.it), fog that stops planes in January and February (dtinews, 10 February 2026), cold nights of 8-10 degrees (vtcnews.vn, 8 January 2026; the old text said "it is not cold"), number plate of the taxi, no touts at airport and stations.
- **How to get back** from Hoa Lu, from the Hospital Cave and to Trang An without a car. Book page of Lan Ha: 367 islands are more than the days of a year, not fewer.

**Looked at, nothing to change:** arrival evening and last morning, last night in Hanoi before the flight, Mondays at the museum of Ha Giang (the app swaps two days; only when Monday is 1 May 2028 it says closed), midday closing of Tran Quoc, hours of the fort at sunset, the whole mountain trip with its border permit and landslides, visa and health for Italians.

**Not found:** a rule for boats in fog, with numbers (only "bad weather" and the height of the waves); a source on the lights of the Cat Co path; the days the water puppets stop at Tet; if trains SE17, SE18, SE23 and SE24 run every day.

**Only proposals**
- `vn-altopiano`: nothing says if the families of Thon Tha and Nam Dam take guests during Tet. The period already has `avoid`.
- `vn-isola`, day 9: if the 11:29 train disappears from the 2027 timetable, put the Temple of Literature on day 2, or the train of 13:59 without a visit.

**To read again:** trains on dsvn.vn or seat61.com before October 2027; official days of Tet 2028 (they come out in autumn 2027); price of Van Long (one guide only).
