# Nuova Zelanda, Isola del Sud (`nuova-zelanda-sud`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## New Zealand, South Island: online since 24 December 2026

Folder `nuova-zelanda-sud`, in `indice.json` on `main`. Published with Daniele's ok.

- Why the whole South Island: one airport (Christchurch) reaches everything, and the three routes cut it into a short south, a short north and a long loop, so no trip has to see it all.
- Ready: 26 places, 12 drafts, 3 car routes: 9 days (Christchurch to Queenstown, no way back), 11 days (whales and Abel Tasman) and 15 days (big loop). Months: November to April, the long one until March. Entry rules (NZeTA, visitor levy, border declaration, Australia transit), driving, embassy, book, quiz, map, 14 drawings, driving times. All `researched`. No ferries, so `collegamenti.json` is empty.
- The 26 photos were looked at one by one, two were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete. In the photo of `devils-punchbowl` the waterfall is far away, behind the bridge.
- Book: the numbers and the main stories of the 26 chapters were checked again (24 December 2026): no corrections.
- Tried in a separate copy, on top of the live version, with the real photos: the validator, `prova-abbina.js` (22 of 22), `prova-componi.js` (32 of 32) and the three trips at 390x844 passed. The online map was not tested.
- Trial numbers: about 45 minutes for everything except photos.

Good to know:

- The Haast Pass road (SH6, Makarora to Haast) was closed by slips on 5 December 2026 and reopened the same day at 13:00, with slower speeds where a bridge is damaged (NZTA traffic bulletin, read on 23 December). The 15-day route uses it on day 5. It can close again after heavy rain: the texts tell people to check the road.
- Prices to find: the evening penguin visit at Oamaru (its site was not readable). Cost per day is empty for the three routes: it needs real quotes for car and hotels.
- Road news: `journeys.nzta.govt.nz/traffic-bulletins` opens from the cloud. Not readable from there: nzta.govt.nz, mpi.govt.nz, newzealand.com, teara.govt.nz, nzhistory.govt.nz. Their facts come from other official pages, or were left out.
- The server's times are optimistic. On the Milford days `drive_h` is set by hand to 5, because the park says 2.5 hours each way.
- Climbs (`up_m`) are unknown for all walks: the park pages do not give them.
- The star photo was taken in the Hooker valley, inside the same dark sky reserve as Tekapo.
- The Māori stories come from Ngāi Tahu, park (DOC), Tohu Whenua and Wikipedia pages. Keep them respectful, and change them only with a source.

Requests to the app chat:

- Arrival date: day 1 is the arrival in New Zealand, but people leave Italy about two dates earlier. The app asks "Quando parti?" and lists "Prenotare i voli: Arrivo a ... il ...". For far destinations it could say "Giorno di arrivo" and remind people of the earlier departure. For now it is only in "Buono a sapersi".
- `oggi()` uses the phone's clock. A phone still on Italian time shows yesterday's day in New Zealand.
- The rune font of the book titles has no macrons: "Kura Tāwhiti" loses its line.
- The simple map writes the name twice for a base with two nights and a stop at the same place (Te Anau, Dunedin).
- The book cover animal must be one of the six in `esperimenti.js`: an unknown name would break the book and the validator does not check it. A kiwi or a penguin would fit here; for now it is the eagle (the extinct Haast's eagle).

## Opening hours in `open`, 29 December 2026

16 of the 22 places without `open` have it now. `checked_at` stays the old day: only the page of the hours was read again.

| Place | `open` | The page says, read on 29 December 2026 | Page |
|---|---|---|---|
| `nz-milford-sound` | 09:30-14:25 | Boats every day at 10:30, 13:00 and 15:25. The visit starts one hour before, as the warning asks: 14:25, written in the trips, is for the boat at 15:25 | realnz.com, Milford Sound Signature Cruise |
| `nz-balene` | 07:15-12:45 | Check-in at 7:15, 10:00 and 12:45, and at 15:30 from November to March. The two trips say 10:00 since 29 December 2026 (before 10:30, when the boat leaves). The 3 h 15 of the place count from the check-in: its own FAQ says so, in a search result of 29 December. Hours in `warning` | christchurchnz.com, Whale Watch Kaikoura |
| `nz-oamaru` | 16:30-17:30, then `"sunset"` since 29 December 2026 (18:55 in January) | No new page. **Our judgement:** with a start between these two hours, both already in the trips, three hours hold the old town and the penguins, which come at dusk (visits from 17:00 in winter, until 21:00 in summer, page of October 2025). Before, the app offered it at 9 in the morning | the warning of the place |

- **`"light"`, our judgement:** paths, viewpoints and lakes of the park (DOC) or beside the road, free, no gate: `nz-kura-tawhiti`, `nz-devils-punchbowl`, `nz-hokitika-gorge`, `nz-punakaiki`, `nz-franz-josef`, `nz-matheson`, `nz-costa-haast`, `nz-blue-pools`, `nz-arrowtown` (street and miners' huts, an open path for the park), `nz-milford-road`, `nz-hooker`, `nz-tasman`, `nz-kaikoura-penisola`.
- **`nz-wanaka` is `"light"`** since 29 December 2026. The text sends people there at sunset, but `"sunset"` is not possible: `nz-grande-giro` goes there at 8:30.
- **Left empty:** `nz-queenstown`: the page of the steamer has no hours. `nz-grotte-te-anau`: no hours on the official page, only "daytime and evening". `nz-albatros`: albatross.org.nz is closed to this network. `nz-abel-tasman`: the boats have hours, and no page that opens gives them.
- **`nz-tekapo` is `"light"`** since 29 December 2026: the fault of the app is corrected. Before, with `"light"`, `prova-voli` moved the visit, when it is closed on its day, to 08:00 of the morning after the stars, which end at 23:45: less than the 9 hours of rest.
- `nz-matheson` at 07:30 is before sunrise in the last days of March (07:55): it is what the text wants, the lake at dawn.
- **30 December 2026, hours chat:** albatross.org.nz opens now, but gives no hours: tours are chosen at booking. `nz-albatros` stays empty.

## Rain plans and the hour of the stars, 30 December 2026

**`nz-stelle` is `"open": "dark"`** and has no `at` any more: about 22:45 in December and January, 21:05 in the middle of March, 18:15 in June (before always 22:00). The organiser gives no list of hours, but its page says "various tour times in the evening after twilight" (Crater) and "depending on time of sunset" (Summit): ours is an estimate, like `es-stelle`, and the warning sends to the booking. With clouds they offer an evening indoors to who has booked; the Dark Sky Experience is indoors and only by day (both on their page).

**12 days in 5 routes have a `plan_b` for rain** (13 with the variant `contrario`). Places indoors, each read on its own page on 30 December 2026:
| Place | Read |
|---|---|
| Steampunk HQ, Oamaru | every day 10-16, last entry 15:30, 15 NZ$ (steampunkoamaru.co.nz) |
| Lakes District Museum, Arrowtown | every day 9-17, 14 NZ$ (lakesdistrictmuseum.nz) |
| West Coast Wildlife Centre, Franz Josef | from 8:30, "fully indoors" (wildkiwi.co.nz) |
| Kaikoura Museum | every day 10-16, closed on Good Friday, Christmas and the morning of 25 April, 12 NZ$ (kotuia.org.nz) |
| Akaroa Museum | every day 10:30-16, free (akaroa.com; the museum's own site refuses programs) |

The evening penguins of Oamaru are watched outdoors (penguins.co.nz); whether the stand has a roof is not written. Christchurch Art Gallery did not open. Some of these could become real places of the catalogue: they need a photo.

## Two trips without a car, 30 December 2026

By coach and city bus, from Christchurch and back. Effort 1, wildness 3.

| Route | Days | Months | Real cost, two people, each a day |
|---|---|---|---|
| `nz-autobus-albatri`, "In autobus fino agli albatri" | 10: Christchurch 2 nights, Oamaru 2, Dunedin 3, Christchurch 2 | all | 105 euros, 120 in January |
| `nz-autobus-stelle`, "In autobus sotto le stelle" | 13: the same, with Lake Tekapo (2 nights) first | January to May, August to December | 115 euros, 130 in January |

**Measured gain** (real cost, 29,700 answers without a car): fewer than three trips 327 to 222, none 9 to 7. Alone, the 10 days give 247 and 7, the 13 days 302 and 9.

**Why the pier is on day 2 and the centre of Christchurch on the last full day:** the visit to the centre cannot start after 14:30, and a day cannot lose its only main visit. With the centre on day 2, a landing at 4 in the morning made the whole trip impossible (`prova-voli`). The pier is short, open all day and `optional`. If it were not `optional`, "Cambia qualcosa" would put it in place of the day in Akaroa in two car trips, a day marked `keep` (`prova-modifiche`).

**Rides, read on 30 December 2026**
- **InterCity.** `robots.txt` closes `/book/` and help.intercity.co.nz answers 403, so **no fare for a date was read**. From the open route pages: Christchurch 8:00 to Dunedin 14:15, a second one 14:24 to 20:20; Dunedin 13:05 to Christchurch 19:20, daily. The cost is the FlexiPass of 15 hours, 199 NZ$ (about 100 euros), split 40 and 60 on the two rides, about 10.5 hours. **The hour at Oamaru is not on the pages**, only how long it takes (4 h 15 min): the text says so. For Oamaru to Dunedin two pages say 1 h 30 min and 1 h 45 min.
- **Orbus line 1**, Oamaru 8:27 to Dunedin, every day, 12 NZ$ in cash. Not on 25 December, 26 and 28 March 2027 (`closed_dates`): on those days the InterCity coach goes.
- **Tekapo Bus**: airport 14:15 to 17:45, Tekapo 9:15 to 12:45, 89 NZ$ and 5 for each booking, only 1 August to 31 May. InterCity goes to Tekapo all year, but its hour is not on an open page: that is why the 13 days skip June and July.
- **Metro 29**, airport to the centre: 4.20 NZ$ from 15 February 2027, already counted. Bus 5 to New Brighton: 3.20.

**New places**, five, each on its own page: `nz-steampunk` (15 NZ$), `nz-dunedin-stazione` (free; the hours of the hall are not published), `nz-crociera-albatri` (Monarch, City to Sea, 120 NZ$), `nz-museo-otago` (20 NZ$ for who lives abroad), `nz-new-brighton` (free). `open` is our judgement of when to start. The cruise has no `open` and no hour: April to September 13:00 to 17:00, October to March 16:00 to 19:30, and one place cannot say two hours.
- **Photos** from Google Landmarks v2, looked at one by one. Author and licence come from its list: **not read again on Wikimedia Commons**, which refuses our programs today. The cruise photo shows a shy albatross at Taiaroa Head.
- Beds, food and `prices.local` (2 euros) are averages, not quotes.

**Left out, and why**
- Akaroa shuttle: its own page says suspended since March 2020.
- Kaikoura: coach hours not on an open page; the Coastal Pacific train runs only September to April.
- TranzAlpine train: has many closed days in 2027 (Easter, 22 to 28 May, 25 to 28 September, 23 to 26 October), and is dear. A good next trip, with the InterCity coach to Greymouth as the other way.
- Royal Albatross Centre: bus 18 stops far from it. The Monarch tour that includes it has stairs and rough paths: not effort 1.

**Safety, 30 December 2026:** viaggiaresicuri.it and the city council report a **state of emergency for large fires at West Melton, west of Christchurch**, with evacuations and State Highway 73 closed for a stretch; also a warning for a strong El Nino from December to March. Our bus trips do not use that road; the car trips to Arthur's Pass do. Not written in the catalogue, because it changes by the day: **read viaggiaresicuri.it again before pushing these trips.**

**To read again:** InterCity hours (before April and October), Tekapo Bus season and price (July 2027), Orbus holidays of 2028, Monarch hours and price (September 2027), licences of the five photos on Commons.

**Claude 3, before publishing, 30 December 2026:** the fires are still on (cdemcanterbury.govt.nz: local states of emergency in Christchurch City and Selwyn; the PDF of viaggiaresicuri.it is of May). Added as a dated period, 30 December to 31 January, for who sleeps in Christchurch: **take it out when it is over.** The InterCity timetable of 25 December was not found: said in the two `warning`.
