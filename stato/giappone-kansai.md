# Giappone, Kyoto e Kansai (`giappone-kansai`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Japan, Kyoto and Kansai (`giappone-kansai`): 29 places, online since 24 December 2026

Published with Daniele's ok, after the app chat corrected flight times on trips without a car. Last checks on the published version: `prova-componi.js` 59 of 59, `prova-abbina.js` 22 of 22, `prova-voli.js` 66 of 66, the three trips at 390x844. Researched on 24 December 2026, then checked again the same day by another chat, source by source (see "Second check").

**What there is**
- 29 ready places with photo in `blocchi.json`, 11 drafts in `bozze.json` (one, the stork park `jp-cicogne`, lacks only the photo). 18 rides, 10 bases with `sleep`, airport KIX, map, 17 drawings, book (25 chapters, all checked), 18 quiz questions, 19 facts, 20 missions.
- Three routes, all `public` (no car):
  1. `jp-kyoto-nara-osaka`, 8 days, March to May and October to December, effort 2.
  2. `jp-neve-terme-castelli`, 12 days, December to March, effort 2 (now called "Terme, castelli e case sull'acqua": snow cannot be promised; the id stays): Osaka, Himeji, Kinosaki, Amanohashidate, Ine, Kyoto.
  3. `jp-monti-sacri`, 14 days, April, May, October, November, effort 3: Osaka, Koyasan, Kumano, Nachi, Nara, Kyoto.
- No route from June to September: rain, heat up to 40 degrees, typhoons. "Buono a sapersi" says so.

**Checks**, repeated after the second check in a separate copy with placeholder photos, `main` of 24 December merged: validator OK (no refusal), `prova-abbina.js` 22 of 22, `prova-componi.js` 37 of 37, the three trips opened at 390x844, all days and tabs: no error, nothing wider than the screen.

**Second check** (24 December 2026, more than 100 pages and price tables opened again)
- About 690 statements read again (sentences and single data, counted by a script); 93 text or data fields corrected, 23 of the 40 places and 8 of the 18 rides among them. About 15 claims taken out because no source said them (crowds and best hours at four temples, "the shogun trusted nobody", restaurants in Kinosaki closing early, and similar).
- Most important corrections: Koyasan-Tanabe 4.5 h and 37 euros (was 4 h and 49); Osaka-Koyasan 2.5 h (was 2.25); Kurama 5 euros (was 3); Nijo finished 23 years after 1603; New Year closures mostly on 1 January; `entry.safety` now names robberies and drugged drinks; the winter route no longer promises snow.
- Eight days now have a `plan_b` for closed dates: Nijo palace, Osaka castle, aquarium, Himeji castle, stork park, and Ine with heavy snow.
- Routes checked on paper day by day: all can be done by train, bus and on foot. First day: last trains leave KIX about 23:00 for Kyoto, just before midnight for Namba. Kumano effort 3 is right: 7.5 km, 190 m up, 2-3 h, easy grade on the official scale.

**Photos** (24 December 2026, asked by Daniele: "from another website")
- 29 photos from Flickr, 1024 px, all CC BY or CC BY-SA. The licence was read on the page of each photo and each photo was looked at. Pages only with the web reader (Flickr's robots.txt allows it, not a script), never the search pages.
- `hosshinmon` is stone steps in the forest: its page says "Kumano Kodō", but not which stretch, and it is a little blurred. So the cover of route 3 is `nachi` (day 7), chosen by the coordinating chat. A sharp photo of the stretch from Hosshinmon-oji to Hongu is welcome. `yunomine` is black and white: the sign of the Azumaya inn proves the place. `gion` is the real Shirakawa canal but plain: a nicer one is welcome. `amanohashidate` shows the beach and the pine strip from the water: 11 pages of views from above read, none open. `kinosaki` (cover of the winter route) is the Goshono-yu bath house at dusk.
- `cicogne` is missing: about ten Flickr pages read, none with an open licence. iNaturalist: Daniele allowed the two hosts on 24 December, but the robots.txt of `api.inaturalist.org` refuses programs, so it is closed for us: do not search there again. The one search made before reading that rule gave one CC BY photo, https://www.inaturalist.org/observations/401722163 : an Oriental stork, but the page says only "Japan" (position hidden on purpose) and the licence version was not read. Not used. **Daniele decided on 24 December 2026: the stork park stays out for now.** Do not ask again; it can come back with a good photo, for example one of their own. When there is a photo of the park or of storks in Toyooka: move `jp-cicogne` to `blocchi.json`, and in route 2 put back `jp-kinosaki` on day 5 at 16:00 (without `kind`), and on day 6 "Le cicogne tornate a casa" with `jp-cicogne` at 10:30, art `cicogna`, and this `plan_b`: "Il parco è chiuso il lunedì (se è festa, il giorno dopo) e dal 28 dicembre al 4 gennaio. In quei giorni si resta a Kinosaki: si sale al tempio Onsenji, quello del santo delle terme, e si provano i bagni che il giorno prima erano chiusi."
- Checked with the photos, `main` 9f8bb41 merged: validator OK (no refusal), `prova-abbina.js` 22 of 22, `prova-componi.js` 54 of 54, the three trips at 390x844: no error, nothing wider than the screen.

**Known gaps**
- Not verified: times of the Kumano buses (Tanabe-Hongu, Hongu-Hosshinmon, Hongu-Shingu). The site with the timetables is refused by the network. Look at them before proposing real dates.
- Not verified: whether Jishu shrine, behind Kiyomizudera, is open now (the love stones in the book); positions were only checked for plausibility, not on a map; whether buses to Ine stop with snow.
- The official page for the immigration QR codes cannot be opened from here: the text rests on viaggiaresicuri.
- Unknown prices: Uji-Nara and Himeji-Kinosaki trains. The time Himeji-Kinosaki (2 h 45) is the time of the whole ride from Osaka, so it is an upper limit. Uji-Nara (1 h) comes from the 45 minutes of the whole Kyoto-Nara ride plus the wait: also an upper limit.
- `duration_h` of a visit is our estimate, except where the source gives it (Kiyomizudera, Kinkakuji, Ryoanji, Ginkakuji, Byodoin). Times of day in the routes are ours too.
- Approximate positions: Horyuji, Hosshinmon-oji, Yunomine. The hubs (Uji, Kurama, Ohara, Ine) use the position of the place, not of the stop.
- `leave_before` is `[1]`: our calculation from clock and length of the flight, not from an airline.
- `before_min` of KIX is unknown: the airport site refuses automatic reading (403).
- `busy` is missing for Himeji and Amanohashidate, and says nothing about cherry trees and autumn leaves in Kyoto: no source read says to book those beds ahead.
- Works to check again before a trip: Satono-yu bath in Kinosaki closed; road in Koyasan closed since 2024, longer bus route. Both are in the `warning` of the place or ride.
- No variant: only one airport has been studied.

**Sources**: mostly japan-guide.com, with the official sites of temples, castles, Kinosaki, Kumano (tb-kumano.jp), JR West, the Japan Meteorological Agency, viaggiaresicuri.it and the consulate in Osaka. Closed for us (403): mofa.go.jp, kansai-airport.or.jp. Wikimedia answered 429. Daniele added 20 sites on 24 December: do not ask again.

**Requests to the app chat**
- Done and online since 24 December 2026: flight times on a trip without a car. The train from the airport follows the flight.
- The app says "one or two dates earlier" for every far destination and does not read `leave_before` yet. For Japan it should say one.
- Weekly closing days can be written as `closed_days` since 24 December 2026, but not the ones that hold only in some months (stork park on Monday, Nijo palace on Tuesday in some months, each Kinosaki bath one day). They are only in `warning` and in the `plan_b` of the routes. A key such as `closed_days` would let the app move the stop.
- The same for closed dates (Osaka castle 28 December to 1 January, Himeji 29 and 30 December): `months` is too coarse.
- `public`: a place up to 40 minutes away by car counts as near, but by bus it can take twice as long (Yunomine, Nachi, stork park). A real time by public transport in the block would help.
- "Autobus da ... a Amanohashidate" and "si dorme a Amanohashidate" should be "ad" before a word that starts with "a".

## Rain plans, 30 December 2026

4 days have a `plan_b` for rain. Read on 30 December 2026: the bus Kii-Katsuura - Nachisan (tb-kumano.jp/en/?p=391; times not read). The rest comes from the catalogue (halls of Tenryuji, boat at Amanohashidate). No museum looked for.

## Read again as a traveller, 31 December 2026

All 4 routes, day by day, computed with the code of the app on every start date from January 2027. No day, night, title or id moved.

**Corrected** (the bus timetables of tb-kumano.jp, PDF, open now: "Known gaps" above is old on this point)
- **Tanabe to Hongu:** there is no bus at 9:00. They leave at 8:37 and 10:30, the last at 16:40 (timetable of 19 September 2026). `jp-monti-sacri` day 5 now says 8:37. (There is one at 6:16 too, not in the text.)
- **Hongu to Shingu:** 8:20, not 8:30 (1 April 2026). It is also the only one of the morning after 7:00 that passes by Yunomine, 8:31. Day 7 changed.
- **Yunomine:** last buses back to Hongu 17:01, 18:35, 19:21. The visit now starts by 17:30 (was 19:30: nobody could go back).
- **Hosshinmon:** buses at 8:20, 9:30, 10:30, 12:15; not later, because of the dark in autumn. The 7:20 and the one that arrives at 15:28 run only from April to November.
- **Nachi:** last buses down to Kii-Katsuura 17:12 and 18:04.
- **Amanohashidate View Land:** closes at 16:30 from 21 October to 20 February, not at 17:00 (viewland.jp).
- Bears near Kyoto: one line for Kurama and Ohara, from the notice of the city (kyoto.travel, "Stay Safe From Bears"; it says "mountainous areas", without names).

**Looked at, right as it is:** closings of Nijo, Osaka castle and Himeji at New Year and on Tuesdays (the app moves the days); last entries of the temples; Golden Week and New Year; no route from June to September, so no Obon and no great heat; typhoons in October are said.

**Not read:** hours of the Kuroshio from Kii-Katsuura (day 8 of `jp-monti-sacri`, 9:30 is ours: the text says to choose the train first); hours of the bus to Ine; days when View Land is closed in 2027; the funicular of Kurama stops some days for checks (only on guides).

**To read again:** the four Kumano timetables in March 2027, before the season.
