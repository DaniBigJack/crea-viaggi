# Flights, nights, airports, booking links

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Flights and nights: online since 24 December 2026

Published with Daniele's ok. The app does not use the new facts yet: see "Requests to the app chat". Design and Daniele's five decisions: `catalogo/PROPOSTA-VOLI-E-NOTTI.md`, section 9, do not ask again.

**What is there**

- Validator, `prova-valida.ps1`, `FORMATO.md` and `flights` in `regole.json`. All new keys are optional, `format` stays 2, no app code changed.
- `sleep` for all 70 bases; `open` for the places of the first two and last two days; `driving.dark` and `entry.border` for all seven; `utc_h` for Morocco; `leave_before` and `keep` for New Zealand.
- Six variants: `bergen` and `contrario` for `no-fiordi-grande-traversata` and `no-bergen-alesund`; `christchurch` and `contrario` for `nz-alpi-e-fiordi`.
- **The only change that people see now**, besides two corrected texts (below): `is-ring-road` day 10, Dyrhólaey at 09:00 instead of 08:50. guidetoiceland.is says that in the nesting season parts may be closed from about 19:00 to 9:00. The rest of the day still fits.
- `airports[]` (`before_min`, `to_town`, `sleep`) for the ten airports in use: see "Airports" below.

**The check with fresh eyes**

Sources were opened again and compared with the text, by two chats. 332 facts: 48 corrected, 13 taken out, 1 added. The six variants were checked as well. Blocked sources are listed below.

| | Facts | Corrected | Taken out |
|---|---|---|---|
| Costa Rica | 54 | 9 | 1 |
| Iceland | 74 | 9 (and 1 added) | 1 |
| Western Norway | 39 | 4 | 0 |
| Southern Morocco | 60 | 6 | 6 |
| Southern Albania | 23 | 5 | 2 |
| Croatia | 25 | 7 | 1 |
| New Zealand | 57 | 8 | 2 |

Most corrections are sentences that said more than the source ("few beds", "a hotel with a garage", "everything on foot").

Rules used:

- `busy`: the source must say to book ahead, or that beds are hard to find, for that place or for the whole country. Crowded beaches, crowded parks and high prices are not enough.
- `open`, two times: opening, and closing **minus the length of our visit**. `"light"`: open-air places on a public road or path where no source mentions a gate or hours. `"any"`: streets of a town.

**Still `null`, and why**

- `dark`: Iceland, Norway, Croatia, New Zealand. Their sources ask for care or say nothing; none says to avoid it. "Driving in New Zealand" on Wikivoyage was read too: nothing about the dark. The app then counts it as `avoid`.
- `busy`: Norway except Bergen; six bases in Morocco; Puerto Viejo in Costa Rica; **all of Albania and Croatia** (July and August in Himarë were about beaches, June to August in Plitvice about the park and its tickets); Punakaiki, Hokitika, Dunedin and Oamaru in New Zealand. "Buono a sapersi" for Plitvice, June to September, is about tickets: no contradiction.
- New Zealand December and January: Wikivoyage says that popular tourist places are booked out months ahead in the Christmas holidays. Kept only where a page read describes the place as popular or a main destination. February was taken out for Wānaka and Queenstown: the page only says there are more visitors in summer.
- `open`: `is-vidgelmir` and `al-osum` (guided tours, times unknown), `cr-cascata-fortuna` and `ma-telouet` (no page gives hours), `nz-grotte-te-anau` and `nz-queenstown` (boat times unknown), `al-bogove` (both its sources are blocked here; Wikivoyage gives only its position).
- `before_min` of ZAG, RAK, SJO, CHC and ZQN: see "Airports".

**Less certain, check before a trip**

- `hr-plitvice` 7:00 to 14:00 and `hr-veliki-slap` 7:00 to 16:00 come from Wikivoyage (park 7 to 19, tickets 7 to 16, no season given). The park's own page shows only today's winter hours: entrances 8 to 15, tickets until 13. Its price list has an afternoon price after 16:00 from June to August and after 15:00 in September, so in those months people do enter in the afternoon. The route goes there from May to September at 7:30: look at the park page again in spring, above all for May.
- `hr-zagabria` is now 11:00 to 17:00, because the visit includes the Lotrščak tower (11 to 20, Wikivoyage, 2023).
- `nz-christchurch` 10:00 to 14:30: the Arts Centre is open 10 to 17. The garden's page answers only with an anti-robot page.
- `no-floyen`: last start 18:30, from the September ticket office hours. Outside the months of the routes it closes earlier.
- `al-berat`: one of its three sources is blocked here; UNESCO and Wikivoyage open.
- `nz-grotte-te-anau` at 14:00 in `contrario`: the boat times are not known. The same hour is already online in `nz-grande-giro`.
- Blocked or not readable from here: saltinourhair.com, walkmyworld.com, lonelyplanet.com, infozagreb.hr, gkd.hr, ccc.govt.nz, the airports of Zagreb, Marrakech and San José, the cave Víðgelmir.

**The variants**

- `no-bergen-alesund`, `bergen`: it could not lose Trollstigen, which is on the cover, so days 6 to 10 are written again. The opposite directions keep all the places.
- `nz-alpi-e-fiordi`, `christchurch`: 10 days instead of 9. It loses Queenstown and gains the Moeraki boulders. The last two days have 3.9 and 5.1 hours of driving (the limit is 5.5).
- `nz-alpi-e-fiordi`, `contrario`: looked at again, it holds. The visit of Christchurch is on day 8 at 14:00, after 3.7 hours of driving from Tekapo, and ends by 16:30 (the Arts Centre closes at 17).

**Proof that nothing else changed**

- Every route built with `componi.js` from `origin/main` and from this branch: all months, all efforts, three dates, with and without people and city. 1,656 trips: identical, except Dyrhólaey at 09:00 (72 trips of `is-ring-road`).
- The catalogue files compared key by key: besides the new keys, only that time and five more sources in blocks. `sommario.json` does not change.
- `build.ps1` in a separate copy: nothing refused. `prova-valida.ps1` 182 of 182, `prova-componi.js` 32 of 32, `prova-abbina.js` 22 of 22.
- One trip per destination at 390x844, on a local server without internet: Programma, Mappa and Info open without errors.
- **Not tested:** the online map and the shared database (blocked in that test), a real phone, Windows PowerShell 5.1, and the `search` words on a booking site. Nothing in the app uses the new facts yet.

**Corrected at publication, with Daniele's ok**

- `nz-christchurch`: the text no longer says that it is for the first day, so the visit is back in the variant `contrario`.
- `hr-plitvice`, price note: 25 € after 16:00 from June to August, after 15:00 in September. Read again on the park's price list (2026) on 24 December. The 2027 list was not out.

**Checks at publication:** `build.ps1` nothing refused; `prova-valida.ps1` 4 parts, all passed; `prova-componi.js` 32 of 32; `prova-abbina.js` 22 of 22; the app at 390x844.

## Airports: online since 24 December 2026

Published with Daniele's ok; they also allowed the airport sites on screen. Only `airports[]` of the seven destinations changed, for the ten airports used by a route or a variant. LIR, AGA, ESU, DUD and NSN are not used by any route: not filled in.

| Airport | `before_min` | What the airport says | `sleep` |
|---|---|---|---|
| KEF Keflavík | 180 | "2.5 to 3 hours before your flight": the longer one is written | Keflavík town |
| TIA Tirana | 180 | "at least 3 hours before" | Rinas, next to the airport |
| SVG, BGO, AES | 120 | Avinor, for all its airports: many airlines recommend at least two hours, more in busy periods; always ask the airline | Sola; Flesland; AES `null` |
| CHC, ZQN | `null` | Only "arrive early" and "ask your airline" | Next to the airport; Remarkables Park |
| ZAG Zagreb | `null` | The site closes the connection | Velika Gorica |
| SJO San José, RAK Marrakech | `null` | Both sites refuse automatic reading (403): not got around | Alajuela; RAK `null` |

- `to_town` is there for all ten. For ZAG, RAK and SJO it comes only from Wikivoyage, so check the times before a trip.
- `sleep` `null`: no page read shows places near Ålesund airport, nor an area near Marrakech airport. The nearest bases are close: 25 minutes by bus, and 6 km.
- `busy` only for Bergen (May to September) and Alajuela (December to April). For Keflavík it is `null`, because the Wikivoyage page on Iceland did not open this time (too many requests); Reykjavík has July to September from that page.
- `avoid` of KEF and ZQN says that people cannot sleep inside the airport.

**Against the margins of `flights`** (not changed: they are to be decided):

- `before_min` 120, for flights without passport control, is too short for Keflavík, which asks for 150 to 180. The 180 written on the airport solves it.
- `car_desk_until` 22:00 is too late for some desks in Queenstown: they close between 21:30 and 22:00, and one office at 17:00. In Keflavík the four desks in the terminal are open until 1:00 or 2:00, but the shuttle to some companies outside runs only from 5:00 to 20:00. The Norwegian airport pages give no hours; Wikivoyage says 7:00 to 21:00 on weekdays for most desks in Bergen.
- `before_border_min` 180 agrees with Tirana. There Ryanair closes the bag desk 60 minutes before take-off, since 10 November 2026. For Marrakech, Wikivoyage says to arrive earlier than usual, because the ticket is stamped at the desk before security.

**Checks:** the validator refuses nothing; `prova-componi.js` 34 of 34; `prova-abbina.js` 22 of 22. A comparison key by key shows no other change in the seven files. The coordinator read the official pages of KEF, TIA, Avinor, BGO, CHC and ZQN again before publishing: the main facts match. The app does not use these facts yet.

## Booking links and flight prices: what was found (24 December 2026)

Read on official pages with an honest program name, unless it says otherwise.

- **Booking.com through Travelpayouts** ([programme page](https://www.travelpayouts.com/en/offers/bookingcom-affiliate-program)): free to join, applications answered within three business days, made for content websites with links to Booking.com. 5% written in one place, "a maximum of 4%" in the conditions. The cookie lasts one session. Not allowed: iframes, pop-ups, browser extensions, a web address similar to "Booking", links in social media without their approval.
- **Booking.com's own API** (`developers.booking.com/demand`): for "Managed Affiliate Partners". Not for us now.
- **Flight prices, Aviasales Data API, same account.** Only from a web search of their help pages, which refuse programs (403): prices come from what other people searched in the last 2 to 7 days, not live; it needs a token, so it cannot be called from the static app, a small server must hold it. The live search asks for 50,000 visitors a month: not for us now.
- Not read: the terms of `www.booking.com` and `partnerships.booking.com` (a check against robots, not got around).

**Plan.** One free Travelpayouts account, opened by Daniele in their own name, covers both. Under each night, a normal link "Cerca su Booking.com" with `search`, dates and people, opened by a tap, with a line that says that Daniele may earn a commission. The link stays off until there is a partner number. The number is public by nature; the API token is secret and never goes in the repository. Daniele wanted to ask a lawyer before earning commissions: that is still theirs to close.
