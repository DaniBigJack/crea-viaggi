# Kirghizistan

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`. Branch `claude/kirghizistan`. Work of 31 December 2026.

**State.** 18 ready places, 4 drafts, 14 links, 4 routes, all without a hire car, all from Bishkek Manas (BSZ). Months 6 to 9. Nobody of us has been there.

| Route | Days | Euros a day each, two people | Difficulty |
|---|---|---|---|
| `kg-notti-song-kul`, two nights in a yurt | 7 | 60 (65 in July and August) | 3 |
| `kg-valli-karakol`, the valleys of Karakol | 7 | 45 (50) | 2 |
| `kg-giro-laghi`, the two lakes | 10 | 60 (65) | 3 |
| `kg-via-della-seta`, down to Tash Rabat | 13 | 60 (65), without the ticket of Tash Rabat | 3 |

## Decided while writing

- **Advice read first:** viaggiaresicuri.it and gov.uk: go, with cautions. gov.uk advises against minibuses and roads at night: so the big coach, shared taxis and drivers, never after dark. No domestic flights.
- **Altitude:** always one night at Kochkor (1,800 m) before Song-Kul (3,016 m). The last night is always in Bishkek. The three routes of Song-Kul have no spare day before the flight, and the last day says it: a ticket that can be changed, or one more night.
- **Day 2 is light on all four routes: Ala Archa, near Bishkek (1 January 2027).** Many flights land at night. At first the long ride was on day 2, and who landed after 21:30 or 23:00 had no time to sleep: the app refused the trip. Do not move a long ride back to day 2. In September a landing at 04:30 is still refused, and it is right: the walk would end in the dark.
- Back from Karakol: shared taxi, 1,500 som, 5-6 hours (three pages), because the hour of the coach in that direction was not found.
- **Song-Kul only from 15 June to 15 September:** before, the pass can have snow; after, the families take the yurts down. It is `closed_dates` on the places and on the 4x4 (the ride down is allowed on the 16th) and `avoid` in `periods`. Outside those dates the app says it.
- Always the highest price found. 1 euro = 92.83 som (open.er-api.com, 31 December 2026).
- The hard walk (Ak-Sai waterfall, difficulty 4) is a ready optional place and in no route: it is named in the plan B of the Ala Archa day.

## Not sure, or our own count

- **4x4 Kochkor-Song-Kul, 5,200 som:** the page does not say if one way or both. Counted one way, the dearer one.
- **Hour of the coach Karakol-Bishkek:** not found; the text says so.
- **Tosor-Kochkor and Kochkor-Naryn by car:** 50 som a km times the km, our count, and the text says so.
- **Ticket of Tash Rabat:** no price found for this year: `null`.
- Hours and km of the walk on the hills of Song-Kul (6 km, 3 hours): an estimate from "several hours" of the guide. Climb of the Karakol valley walk (130 m): from the SRTM heights.
- Minutes the airport wants before the flight (`before_min`): not found.
- 6 of 18 chapters of the book are not checked against a source: ala-too, ak-sai, valle-karakol, skazka, cavallo, colline.

## Photos

All 18 looked at, free licence, credits in `foto.json`. **Less sure:** Skazka and the lake at Tosor (recognised by position and look), Ak-Sai (the Ala Archa valley, maybe not the waterfall path), Kok-Jaiyk (the same valley, higher up), the hills of Song-Kul (cows on the shore, not the hills).
**Drafts for want of a free photo:** `kg-altyn-arashan`, `kg-moschea` (Dungan mosque), `kg-kochkor` (felt), `kg-lago-salato`.

## Sites

Read: visitkyrgyzstan.org, destinationkarakol.com, cbtkochkor.com, journalofnomads.com and others, in the `sources`. **Closed, do not insist:** Commons API, Wikipedia raw and Wikivoyage (429), exploretraveloasis.com and iec.ch (403).

## Read as a traveller, 31 December 2026

The four routes at 390 x 844 on six start dates, 1 June to 22 September: no page error, nothing wider than the screen; every day read on 16 June, closures also in September. The pages were opened again after the change of 1 January 2027. Earliest sunset in the season is 18:26 (Karakol, 30 September): every ride ends before 18:00.
Corrected: the lake point was in the water, now it is a real camp of OpenStreetMap on the east shore; the 4x4 text described the way up on the way down too.

## To read again

May 2027: coach hours, park tickets, 4x4 price, opening of the Song-Kul road, both advice pages.

**Checked by Claude 3 before publishing, 1 January 2027:** visa (30 days in 60), areas of caution and roads on the ministry's sheet; minibuses on gov.uk; coach and 4x4 price on their pages. Corrected: the passport. The ministry says certified copies and not the original, gov.uk says the passport or a notarised copy: a plain photocopy is not enough, and the text now says so.

**Tests, 1 January 2027:** `prove.js` 40 of 40 on 45800df (`modello`, `modello-ritocchi`, `regole` not run).
