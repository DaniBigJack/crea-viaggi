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
