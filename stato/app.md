# Requests to the app chat (all sent)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Requests to the app chat

Keys and rules: `FORMATO.md` (keys marked **F**, "Variant", "Flights"). Reasons and examples: `PROPOSTA-VOLI-E-NOTTI.md`, sections 3 to 7. Missing and `null` both mean "not known": take the careful choice and say so.

1. After the trip is chosen, ask for landing and take-off (airport, date, local time). It can be skipped, and then the trip stays as today. "Quando parti?" becomes the **arrival** date; with `leave_before` say how many dates earlier people leave Italy.
2. Do the calculations of "Flights" on the phone, with the numbers of `flights` in `regole.json`, and a test file on all routes and all hours, like `prova-componi.js`. Say everything that moved, went out or changed bed. Never drop a day with `keep`; show its reason.
3. `open`: two times are the first and last **start** of the visit, already without the length of the visit. `"light"` needs the sunset from position and date. No `open` = the stop cannot move.
4. `before_min` of the airport comes first; where it is `null` (ZAG, RAK, SJO, CHC, ZQN) use `before_min` or `before_border_min` of `flights`. `dark` unknown counts as `avoid`.
5. For Morocco use `utc_h`, not the clock of the phone.
6. Show `variants` as "Altro aeroporto?", with what is lost and gained. The airport that is not named stays the one of the route. `replace` can change the number of days, and `months` can be fewer.
7. **When a variant is chosen, do not show the `text` of the route: show the `text` of the variant.** The route names the old direction ("Da Stavanger ad Ålesund, senza mai tornare indietro", "si riparte da Queenstown, così non si torna mai indietro"). The same in the PDF, in shared texts and wherever the text of the route is repeated.
8. Save typed flights and the variant `id` in the trip. New optional fields need new database rules. No flight number, no booking code.
9. Under each night: `area`, `why`, `avoid`, `parking`, `only`, "book well ahead" in the months of `busy`, and a search link with `search`, dates and people. `busy` unknown does not mean that there is always room: do not write that. No `sleep` = say so, and still give the link. No commission code: Daniele asks a lawyer first.
10. A night near the airport can use the `sleep` of the airport, which is not a base. AES and RAK have none: use the nearest base.
11. Read the booking site's own rules on search links, and try every `search` on a real phone. **Tried from the catalogue chat on 24 December 2026:** the terms page of `www.booking.com` answers with a "not a robot" check, so it was not read and no `search` was tried: this was not got around. Only its `robots.txt` opened; for general robots it does not name the search results page, but that is not a permission to link. A person must read the terms in a normal browser before the links go online.
12. Things to book: car days and hotel nights follow the adapted trip.
13. When a flight does not fit, do not drop the main visit of a day only because a small stop of the same day still fits: with `is-sugandisey` (30 minutes) on `is-selvaggia` 2, a late landing loses `is-latrabjarg` instead of offering one more night. When this is done, `is-sugandisey` at 08:00 can go in. **Done on 24 December 2026.**

Five smaller requests are in the section about New Zealand.

**From the check of the prices, 26 December 2026:**

1. Show the figure as "da circa X" when something expensive has no price. The app already says next to the figure what is left out (25 December, "an honest price at first sight"), so this is only about the wording of the figure itself: decide if it is still needed. After this work the things without a price are small ones.
2. The day figure times the days did not give the total (60 x 8 = 480, the app said 510). **Already done** by the app chat on 25 December 2026: the total is the rounded figure times the days.
