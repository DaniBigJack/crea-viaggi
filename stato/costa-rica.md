# Costa Rica (`costa-rica`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Costa Rica: online since 24 December 2026

Folder `costa-rica`, in `indice.json` on `main`. Published with Daniele's ok.

- Why the whole country: it is small, and its two coasts have opposite seasons, so there is a good trip in the European winter and also in September and October.
- Ready: 28 places, 12 drafts, 3 car routes from San José: 8 days (December to April), 10 days on the Caribbean side (February, March, April, September, October), 15 days (December to March). Also entry rules, driving, embassy, book, quiz, drawings, map, driving times, and two public boats in `collegamenti.json`. All `researched`, no `tip`.
- The 28 photos were looked at one by one, six were replaced with a spare, and author and licence checked on Wikimedia Commons (24 December 2026). `foto.json` is complete. The whale photo is from Mexico: Daniele said yes, do not ask again. The turtle page does not name a place. The photo of Los Quetzales (the park sign, black and white) is weak: change it if a better free one appears.
- Book: the numbers and the main claims of the 28 chapters were checked again (24 December 2026); one was corrected (Walter Ferguson was born in Panama).
- Tried in a separate copy with the real photos, together with Norway and Morocco, and the app chat's new `prova-abbina.js`: the validator, `prova-abbina.js` (18 of 18), `prova-componi.js` (24 of 24) and the three trips at 390x844 passed. The online map was not tested.
- Trial numbers: about 30 minutes for everything except photos.

Good to know:

- Manuel Antonio closes one day a week, but the sources disagree: the park page says Monday, others say Tuesday, one says every day from December to April. The text says so: check on the ticket site before choosing the date.
- National park prices: some lists are without the 13% tax. Where it is not clear, the note says it may be added.
- The boat times for Tortuguero come from the official park page. Its price and the 1.5 hours door to door come from search results that were not opened: check them. The position of the La Pavona pier is approximate.
- The boat times and price for Drake Bay are from Wikivoyage (October 2024): check them.
- Drinking water: the Farnesina suggests bottled water, the national tourist board says tap water is good almost everywhere. The text follows the Farnesina.
- Driving only in daylight: no day needs the car after 17:00. The longest drives are about 4 hours without a stop (La Pavona to Puerto Viejo, Puerto Viejo to Guayabo), with a plan B.
- Prices to find: whale tour, Corcovado tour, guides at San Gerardo and Tortuguero, turtle night walk, hot springs, boat to Tortuguero, National Theatre. Cost per day stays empty for the three routes, as for the other destinations.
- Official sites that could not be read: `sinac.go.cr` (certificate error), `migracion.go.cr` and `travel.state.gov` (refused). The park pages of `visitcostarica.com` were used instead.

## Opening hours in `open`, 28 December 2026

The hours were only in the texts, and «Aggiungi un posto» proposed closed places. The pages were opened again on 28 December 2026: they still say the same hours. `checked_at` stays the old day, because the other sources of each place were not read again. Last start = closing minus the length of the visit, or the last entry if it comes first.

| Place | `open` | The page says | Page |
|---|---|---|---|
| `cr-museo-nazionale` | 09:00-15:00 | 8:30-16:30, Sunday from 9; closed on Monday | museocostarica.go.cr |
| `cr-sfere` | 08:00-14:45 | 8-16, closed on Monday | museocostarica.go.cr |
| `cr-guayabo` | 08:00-13:45 | 8-15:30, every day | visitcostarica.com, page of the park |
| `cr-arenal` | 08:00-13:30 | 8-16 | same |
| `cr-rio-celeste` | 08:00-13:00 | entry 8-14, out by 16 | same |
| `cr-carara` | 08:00-13:45 | 7-16 from December to April, 8-16 from May | same |
| `cr-canali` | 06:00-13:00 | park 6-16 | same |
| `cr-cahuita` | 06:00-13:30 | Playa Blanca 6-17 (Puerto Vargas 8-16) | same |
| `cr-manzanillo` | 08:00-14:00 | 8-16 | same |
| `cr-monteverde` | 07:30-13:00 | from 7 or 7:30 to 16 | visitcostarica.com, questions on Monteverde |

- **Monteverde:** the site of the reserve (cloudforestmonteverde.com) says no to Claude in its robots.txt: not opened. The hours are the ones of the national tourist board, whose own pages say 7 in one place and 7:30 in another.
- **National museum:** its page lists the closed days year by year. 1 January is there for 2026 and for 2027, so it is in `closed_dates`. The others of 2026 (Holy Thursday, Good Friday, 1 May, 2 August, 1 December, Christmas) are in the warning: read the page again when the list of 2027 is complete.
- **Left empty, to decide:** `cr-marino-ballena` (the page of the park says 7-18, the list of all the parks 7-16: the shorter gives 07:00-13:30, but the low tide decides) and `cr-baia-drake` (free beach; the warning says to be back before sunset: `"light"` would fit). `cr-santa-elena`: its page has no hours.

## Opening hours in `open`, 29 December 2026

3 of the 11 places without `open` have it now.

- **From a source:** `cr-marino-ballena` 07:00-13:30. visitcostarica.com, read on 29 December 2026: 7 to 18 on the page of the park, 7 to 16 in the list of all the parks. The shorter one is kept. The low tide still decides the hour, as its warning says.
- **`"light"`, our judgement:** `cr-baia-drake` and `cr-puerto-viejo`: free beaches and an open road, and their own warnings say to be back with the light.
- **Left empty:** `cr-terme` (the river only by day, the paid baths also later: one key cannot say both); `cr-cascata-fortuna` and `cr-orosi` (hours only in search results, and they disagree); `cr-santa-elena` (its page has no hours; 7-16 only in search results); `cr-san-gerardo`, `cr-balene`, `cr-corcovado`, `cr-tartarughe` (guide or boat, no hour read).
