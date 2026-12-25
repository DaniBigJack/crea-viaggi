# State of the app

Owner: the app chat. Update it before every publication. Rules: `LAVORO.md`.

## Phases

| Phase | What | State |
|---|---|---|
| 0 | The trip app, with southern Albania as example | Online |
| 1 | Catalogue format and validator | Online, now format 2 |
| 2 | Six questions, up to three proposals, no AI | Online |
| 3, part 1 | A proposal and a date become a complete trip, with a link | Online |
| 3, part 2 | Database: private links, Daniele's page | Online. Small things left, below |
| 3, part 3 | What was missing, below | Online. Left: a try on a real iPhone |
| 3, part 4 | Test with 10 friends | **Cancelled** by Daniele on 24 December 2026: do not wait for it |
| 3, part 5 | From the airport to the town (`to_town`). See "From the airport to the town" | **Online since 24 December 2026** |
| 4 | AI, with cost limits | **Paused.** It was waiting for the friends' test, now cancelled: ask Daniele before starting. Scope in the brief (Daniele has it, not in the repository) |
| 5 | Privacy page and final security check | Privacy page: **online since 24 December 2026**, a lawyer still has to read it. Security check: **done on 24 December 2026**, see "Security" |

Destinations are not a phase: they are worldwide and grow all the time, in the catalogue chat. One that is missing is built on request, with the same checks as the others and Daniele's review before it goes online.

### Phase 3, part 3: what was missing

Listed by Daniele on 23 December 2026. Order agreed with them on 24 December 2026: first the questions and the places visited, then "Chiedi a Daniele", then the PDF, then a full check. Each one is shown to Daniele before it goes online.

1. "Sono flessibile", number of people, departure city, places visited or from sources: **online since 24 December 2026**. The new database rules were pasted by Daniele first, and checked with test trips on the real database.
2. "Chiedi a Daniele" on WhatsApp: **online since 24 December 2026**. The rules are in the console and the number is in Firestore (`pubblico/contatto`, field `whatsapp`, text), written by Daniele. To change the number, change it there; without it the button stays hidden. Daniele tried it and it works.
3. The PDF of a trip: **online since 24 December 2026**. Not tested on a real iPhone yet: "Salva o manda" was tried only with a stand-in for the iPhone menu.
4. A full check, and a try on Daniele's iPhone. Check done on 24 December 2026 (all destinations, 390 and 320 px wide, light and dark). It found three things, **fixed and online since 24 December 2026**: driving time was missing in the preview for the routes without `drive_h` (now it is calculated from `tempi.json`, as in the created trip); for far destinations the form asks "Giorno di arrivo a ..." and it, "Prenotare i voli" and day 1 give the two dates to leave Italy (`anticipo()` and `partenza()` in `componi.js`: `leave_before` of the destination, or one or two days when the clock is at least 4 hours ahead of Italy); the big map wrote some names twice.
   A second check on 24 December 2026, after the flight times and the short trips (all 23 routes, every button, 390 and 320 px). **Fixed and online since 24 December 2026**:
   - "Storia" under each place in Scopri did nothing: `storyPlace` was lost when the app was copied from Viaggi. If the iPhone menu does not open by itself, there is a second button.
   - When the interactive map does not load, the words under it are those of the simple map, and "Riprova la mappa interattiva" tries again. While it loads it says so.
   - If the month asked is the current one, the dates of next year are offered too (`partenze()`); the date proposed is a Saturday at least two weeks away.
   - From a trip, "back" returns to the same point of the proposals. The first question has one line that says what the app does.
   - "ad agosto", "ad aprile" (`aMese()` in `abbina.js`), decimals with a comma, macrons in the rune font, boxes that overflowed at 320 px, "Aggiungi una notte" as a real button.
   A third check on 24 December 2026, with the new look (all 31 routes, every page, 390 px light and 320 px dark). One thing, **fixed and online since 24 December 2026**: on the map in Programma the name of a city near the airport was written over the circle of the start (San José, Reykjavík, Christchurch). Now it takes that place only when there is no other (`cerchio()` in `mapSVG`). Daniele likes the new look on their iPhone.
5. The test with 10 friends: cancelled by Daniele on 24 December 2026.

## How it works

Static site, no framework. `build.ps1` only writes the generated files.

- `loader.js`: theme, then what the address asks for. Nothing = questions; `?v=<code>` = a created trip; `?t=albania-sud` = the example; `?daniele` = Daniele's page.
- "Sono flessibile" is `mese: 0`, only in the questions. `flessibile()` in `abbina.js` tries every month of a route and keeps the best, at the same points the first one starting two weeks from today (on 25 December it offers January, not the December after); the person can change it in the preview. A created trip always has the real month, plus `flessibile: true`.
- `persone` (1 to 12) and `citta` (a key of `CITTA` in `abbina.js`) are asked in the preview, after the choice. They may be missing: older trips, or "Un'altra, o non lo so ancora". They go in the things to book and in the total cost, when the cost per day is known. The app has no flight data and says so.
- `abbina.js`: from six answers to proposals. Calculations only. Reads only `catalogo/sommario.json`, so the app opens fast with any number of destinations.
- `scena.js`: the photo behind the questions. See "The look".
- `crea.js`: questions, proposals, preview, "I tuoi viaggi".
- `dettagli.js`: the form "Gli ultimi dettagli" (day of arrival, how many, city, flight times and what they change). Used by `crea.js` before the trip exists and by `app.js` to change it. See "Changing a created trip".
- `database.js`: created trips in Firestore, through its web service (no library). `config.js`: which Firebase project (public values).
- `viaggi.js`: the old address (`destination.route.date.answers`), the list on this phone, the offline copy.
- `daniele.js`: the created trips, for Daniele only, after Google sign-in. The only page that loads the Firebase library (`vendor/firebase-*`).
- `chiedi.js`: the "Chiedi a Daniele" box, in a trip (Programma, Info) and under the proposals, where it asks for a missing destination. It opens WhatsApp with the message written; the link never has the creator's key. The number is read from `pubblico/contatto` and kept on the phone. Never write it in this public repository.
- `pdf.js`: the trip as an A4 PDF, made on the phone from "Il viaggio in PDF" in Programma: cover, map, "Il viaggio in una pagina" (a table with one row per day: stops with times, night, driving; the page to print), days, things to book, entry rules, emergencies, driving, suitcase, phrases, photo credits. No stories or games. `pdfSheet()` in `app.js` loads it with the library (`vendor/jspdf-4.2.1/`, MIT) and the fonts (OFL; cut to Latin, Greek, Cyrillic and currency signs) only when asked, so after the first time it also works offline. On iPhone the share menu opens only right after a tap: for this there is a button once the file is ready. The link inside never has the creator's key. Phrases in other alphabets are printed with their pronunciation. To check a change, make the PDF of every destination and look at the pages.
- `componi.js`: builds the whole trip from the catalogue, on the phone, without AI. Only that destination is read.
- `partner.js`: the links to search and book. See "Links to search and book".
- `voli.js`: from the flight times to the adapted days. Calculations only, no texts from outside the catalogue. See "Flights and nights".
- `app.js`: the five screens. `archivio.js`: what the person does, only on their phone. `art.js`: drawings. `esperimenti.js` and `.css`: story book. Its texts, cover, animal and plates come only from `libro.json` of the destination (25 December 2026: the old stories of the other app are gone). The music is `audio/saga-sud` for the style `hr`, `audio/saga-nord` for `no` and `is`: until that day `saga-nord` was missing and the book of Norway, Iceland and Lapland was silent. `prova-pagine.js` now fails if a page asks for a file that is not there.
- `pwa.js`, `strumenti/sw-modello.js`: install, offline, updates. Cache names start with `creaviaggi-`, because another app on the same site deletes those that start with `viaggi-`.
- `strumenti/pagine.js`, `pagine.css`, `sito.json`: the pages that Google can find, switched off. See "Pages for Google".
- `trasloco.js`, `strumenti/pubblica.js`, `strumenti/vecchio-indirizzo/`: the move to another address, ready and switched off. See "If the app moves to another address".
- `foto/`: light copies of the photos, made by `strumenti/foto-leggere.py`. See "Speed and access".
- `strumenti/prova-abbina.js`: the cases with one exact answer run only on four fixed routes of Albania, Croatia and Iceland (`percorsi`), so a new destination or route cannot break them. The general rules run on the whole catalogue. `prova-componi.js` also has a speed check (400 ms): it fails if other heavy programs run at the same time, so run it alone. Their cost is fixed in the test too. **A rule for both chats: a test on the real catalogue checks that nothing is wrong; it never asks that something is missing, nor which trip comes first.**

## Phase 3, part 2: how the database works

- A trip is one document, `viaggi/<code>`: destination, route, date, six answers, how many people, departure city, flexible month, created, last opened, expiry, and the hash of the creator's key. Nothing about the person. Days and texts still come from the catalogue.
- The code is 22 random characters and is the link: `?v=<code>`. The creator also has `?v=<code>#creatore=<key>`: only the key can delete the trip for everyone. The key stays on their phone, the database has only its hash. If it is lost, Daniele can delete the trip from `?daniele`.
- Deleting: the trip is emptied with the key, then removed. Other phones drop their copy the next time they open it online.
- Opening moves the expiry to 12 months later, at most once a day. After it the rules refuse to read the trip; Google removes it (TTL policy on `scade`).
- A trip already opened on a phone opens without the database. Only a clear "document not found" deletes the copy, never an error.
- **Old links** (with dots) never look for the trip in the database (only the WhatsApp number is read). They keep working, cannot be deleted for everyone, and Daniele does not see them. New trips no longer use them.
- Daniele is whoever has a document in `organizzatori` named with their user code. It is created by hand in the console; no name or email is in the code.
- Rules: `strumenti/regole-database.rules`. Change them there, test, then paste them in the console. Tests, from `strumenti` (needs Java 21): `npx firebase-tools@15 emulators:exec --only firestore --project demo-crea "node prova-regole.js"`. Version 16 needs Java 25.

Decided with Daniele (December 2026): pay-as-you-go plan, a few cents a month at most, because automatic deletion needs it. Firestore has no spending cap: a budget alert only sends an email.

### Set up in Firebase

Project `trip-planner-dani`, Blaze plan, on Daniele's Google account, separate from the other app. Firestore Standard in `europe-west8`, rules published, Google sign-in on, `danibigjack.github.io` authorised. Its values are in `config.js`: Daniele agreed to have them in the public repository (23 December 2026). They are public by design; no other key may go there. Creating, opening and deleting, and the refusals, were tried on the real database. Daniele's document in `organizzatori` exists and `?daniele` works for them on a computer.

Still to do:

1. TTL policy: collection group `viaggi`, field `scade`, offset 0. Daniele was creating it on 23 December 2026: check that it is active. No trip expires before 12 months.
2. The other settings of the Firebase, Google and GitHub accounts are with Daniele.

The web key is public by design and **protects nothing by itself**: the database is protected only by its rules. Limiting the key to the site address is optional. If it is done, the key also needs the project's `firebaseapp.com` address, which the sign-in window uses.

## Not tested

- A real iPhone (Safari), and the interactive map there. The date and time fields of the flights work: Daniele tried them (told by the overview chat on 24 December 2026).
- `?daniele` on a phone: the Google window was tried only on a computer, by Daniele. A cloud chat cannot reach it.
- The sign-in of `?daniele` with the real Google, after the security rule of 24 December 2026 (see "Security"). With a stand-in for Google nothing was blocked. If it ever stops with "Accesso non riuscito", look at that rule first.

## Known points

- **The first page did not open for whoever already had a trip on the phone** ("Non riesco a caricare i viaggi"), from the commit 6cfd75c until the late evening of 24 December 2026: `miei()` in `crea.js` called a function that had moved to `dettagli.js`. Corrected. Now `strumenti/prova-pagine.js` opens that page too: see "Speed and access".
- Flight times can be typed only before the trip is created. Changing them later is ready but **off**: see "Changing a created trip".
- The app already shows `tip`, `guide` and `pickup`, but no real place has them yet: look at the first ones. `tested` on a route is not shown.
- For phase 5: "Cerca i voli" opens Google Flights, only when it is tapped, with airports and dates.
- For phase 5: "Chiedi a Daniele" opens WhatsApp (Meta), and Daniele then sees the phone number of who writes.
- For phase 5: the map comes from OpenFreeMap, created trips are in Firestore (Google, Milan). All must be on the privacy page. Scheduled backups are on in Firestore (billed, with no free amount): a deleted trip stays in them until they expire, after 98 days (Databases, Scheduled backups in the Google Cloud console). The privacy page says it: if the retention changes, change that page too. What the app says today about deleting is still true: the link stops for everyone.
- **The code of a trip opens the trip, so it must not go around by itself.** Found by the overview chat and corrected on 24 December 2026: `<meta name="referrer" content="strict-origin">` in `index.html` (before, every file downloaded from our own site told GitHub the full address with the code), and the calendar file has a fingerprint of the code (`uid` in `calendarExport()`), not the code. Files made before keep the code inside. The PDF and the WhatsApp message contain the link on purpose.
- **Safari deletes what a site keeps on the phone** after seven days of use without a tap on that site: `localStorage`, caches and service worker (webkit.org/tracking-prevention, read on 24 December 2026). Sites on the Home screen are exempt, but their data are separate from Safari's: the creator's key does not go there. So the creator sees "Salva il tuo link" at the top of Programma until they save it or tap "Non ora" (`salvaLinkHTML()`), and the instructions for the iPhone say it for ticks and stamps. Trips stay in the database: with the link they open again.
- Anyone can create trips, so a script could write fake ones. The rules keep each one tiny and well formed, nobody can list or change the others, and at Google's prices a million of them costs a few dollars. **App Check: not now** (24 December 2026). It would stop scripts, but it adds Google reCAPTCHA to every page, so also to the privacy page. Think again if fake trips appear in `?daniele`.
- With ten destinations and 45 trips 92% of the possible answers find a trip (`prova-abbina.js` counts them; with 35 trips it was 66%). More destinations are the best remedy; for the others see "When no trip fits".

## Security

Final check of phase 5, 24 December 2026, on the version with the new look and "Salva il tuo link".

**The rule that limits the page** (Content-Security-Policy), new since this check. It is in `index.html`, and `loader.js` makes it stricter on every page except `?daniele`, the only one that needs Google's code. The browser runs only the code of our own site, and sends data only to the services written there.

- **A new outside service must be added to that rule and to the privacy page.** Otherwise the browser blocks it, and only the console says so. `prova-componi.js` fails if `fetch` or the map use an address that is not in the rule.
- No code inside the HTML (`onclick="..."`, `<script>` with text): it would not run. Use `data-act` and the listeners, as everywhere in the app.
- It also blocks the database emulator. To try the screens on it, use a proxy that answers for `firestore.googleapis.com`, or `bypassCSP` in Playwright.

**What was checked**

- Database rules: `prova-regole.js`, 72 of 72 that day. The new cases are of somebody who has only the link and tries to rewrite, empty or delete the trip, and of malformed trips. On the real database, reading only: nobody can list trips, count them or see who the organiser is.
- Texts, links and data that come from an address or from the database are cleaned before they are shown. The three outside libraries are the official files, without known problems on that day (Firebase 13.5.1, jsPDF 4.2.1, MapLibre 5.24.2).
- The whole history of the repository, all branches: no keys (except the public web key), no emails, no trip links.
- The code of a trip is not sent to other sites. The creator's key goes only to the database, and only to delete (and to change the trip, when that is switched on).
- The whole app with the rule on: Chromium, and WebKitGTK, which has the same engine as Safari. Questions, trip, map, 3D, PDF, calendar, book, games, weather: nothing of ours was blocked, and the attacks tried were.

Safari's engine without an iPhone: `apt-get install webkit2gtk-driver xvfb`, then `WebKitWebDriver`. It is close, not the same: a real iPhone is still needed.

## The look

Asked by Daniele on 24 December 2026 ("more visually satisfying, catchier"). **Online since 24 December 2026:** Daniele saw before and after pictures and chose it.

- Each question has a photo to the top of the screen and the choices at the bottom, near the thumb. `possibili()` in `crea.js` picks the photos: covers of routes that still fit the answers given before (month, then days); behind the last question, the trips about to be proposed. The slider "Selvaggio o comodo?" shows a route as wild as the value chosen (`wild`).
- `scena.js` has one element that moves from one question to the next, so photos fade. At most six photos for each question, a new one every five seconds; none change by themselves with "reduce motion". Without network it stays blue. The place and the author are always written.
- Only covers in `sommario.json` are used, so new destinations enter by themselves. `APRE` is a short list of bright covers to start with; a missing name does no harm.
- Photos are 1024 pixels wide: do not make them fill a whole phone screen, they would look soft.
- Preview: photo to the top, one photo for each day (the first place of the day with a photo not used yet), all the authors under the list. "Il più adatto a te" is only on a first proposal with more points than the second.
- Computers (from 900 px): photo on the left, choices on the right; proposals side by side.
- Checked on 24 December 2026: 390, 320, 820 and 1440 px, phone turned sideways, light and dark, without photos, reduced motion, variants, back to the proposals at the same point, a trip created. Not tried: a real iPhone.

### On a computer (from 900 px)

One block at the end of `app.css`; below 900 px nothing changes (compared element by element with the version before, at 390 and 820 px: the same positions).

- `.colonne` holds two columns, which on a phone are simply one after the other. In a trip (`renderProg()`): the trip and the map on the left, the days on the right. Before creating it (`viaggio()` in `crea.js`): the days on the left, the form with the date on the right. The form moves together with the page and stops when its button is in view (`position: sticky; bottom: 0; align-self: end`), so it can be higher than the screen; "Scegli la data" is hidden there, because the form is already next to it.
- The cover photo goes from edge to edge. In "Mappa" the stops of the day are next to the map (`.lato` in `index.html`); in "Scopri" the places are two in a row. "Giochi", "Info" and the page of today during the trip keep the narrow column.

## Flights and nights

Run also `node strumenti/prova-voli.js` at every publication, after the tests of `LAVORO.md`.

Requests of the catalogue chat: `STATO-CATALOGO.md`, "Requests to the app chat". Rules: `catalogo/FORMATO.md`, "Flights". Reasons: `catalogo/PROPOSTA-VOLI-E-NOTTI.md`; Daniele has already decided the five points of its section 9, do not ask again.

| Request | State |
|---|---|
| 1 landing and take-off, 2 calculations, 5 `utc_h` for Morocco, 12 things to book | **Online since 24 December 2026** |
| 3 `open`, 4 careful numbers when something is not known | Online for the flights. `before_min` of the airport comes first |
| 8 saving in the trip | Flights done. The rules already accept `variante` (a short id), so 6 needs no second paste; the app writes it since "Altro aeroporto?" |
| Japan, flight times without a car (four points, on branch `claude/giappone-kansai`) | **Online since 24 December 2026.** Tried on 24 December 2026 in a copy with the three Japan trips: `prova-voli.js` 61 of 61, and the app at 390 and 320 px. The trips online do not change |
| Japan, the other small ones there | "da ... ad Amanohashidate" is online. `closed_days` is read since the evening of 24 December 2026: see "Closing days". To do: real times by public transport need new keys first. `leave_before` is already read |
| 6 and 7 `variants`, "Altro aeroporto?" | **Online since 24 December 2026.** See "Another airport" |
| `to_town` of the airports | **Online since 24 December 2026.** See "From the airport to the town" |
| 9 where to sleep: area, why, what to avoid, parking, when to book early | **Online since 24 December 2026.** See "Where to sleep" |
| 11 search link of a booking site | **Built, switched off.** See "Links to search and book" |
| 10 night near the airport with the airport's own `sleep` | **Online since 24 December 2026** |
| The small ones under New Zealand, and 13 (small stops) | **Online since 24 December 2026** |

How the flights work:

- The form asks the arrival day (all destinations), then "Avete già i voli?": landing time, take-off date and time. All can be left empty, and then the trip is as written. The result is shown while typing, with "Aggiungi una notte" when one more night saves a place. Flights that do not work stop the button and say which hours would work.
- Only what was typed is saved: `voli: { arrivo, rientro }`, a date with or without time, local time of the place. The days are calculated again each time the trip opens, so corrections in the catalogue also reach these trips. If the result is different from the copy on the phone, "Adattato ai vostri voli" says that day that the programme has changed. If the flights no longer work, the written programme stays, with a notice.
- `Voli.adatta()` tries the ways of `FORMATO.md` and keeps the one with the lowest cost, in this order: places lost (not optional, then optional), bed changed, visits before 8:00, places moved, car the next morning or the evening before, delays. Driving in the dark only if nothing else works, and it is said.
- The limits (`drive_h`, `drive_h_far`) use the minutes of `tempi.json`; the clock uses the same minutes times `slow`.
- **Without a car** (needed by Japan): a train, bus or transfer between the airport and the town follows the flight, because the hour in the catalogue is only an example. After landing it leaves when people are out of the airport; before take-off it leaves as late as possible. The new hour is said and marked "Da verificare". Before 6:00 or after 21:00 (`wake`, `base_until`) the app says that it does not know if there is one, and never refuses the flight for this. Boats, ferries and flights keep their hour. One more night = a free day in the same town, so the rides stay as they are.
- One day more or less than written is allowed. More nights: no.
- **A small stop does not save a day** (request 13). The second and the last but one day cannot lose everything. A day also counts as lost when its main visit goes (the longest one that is not optional) and what stays lasts less than a quarter of it: then the flight "does not work" and one more night is offered. If one more night does not help either, the short day stays: better than nothing. With the same number of places lost, the shorter ones go (`svuota()` and `minuti()` in `voli.js`). Compared on 24 December 2026, 23 routes and 6 variants, 6,144 cases: no flight stopped working; in about 80 the longer visit now stays (Tirana and not the Llogara pass).
- All the changes are said in Programma, in the PDF and, before creating, in the form.
- `strumenti/prova-voli.js`: every route, month and hour, checked again with separate calculations, plus the examples of the proposal. A made-up trip by train is inside the file, so the cases without a car run also when the catalogue has none. About 40 seconds with 31 routes. The slowest answer must stay under 400 ms (a slow one is tried again twice, because a pause of the computer does not count).
- **Speed** (24 December 2026): `voli.js` keeps what it has already worked out (a stop tried in a day, the first days for a landing time, the copies of the days), so the same question is not asked again. The answers are the same as before, compared one by one on about 30,000 pairs of flights, all routes and variants, and they come in half the time or less. These copies are shared: do not change a day in place inside `officina()`, make a new object.

Good to know:

- Many trips stay as written with a landing between 5:00 and about 14:00 and a take-off after about 14:00.
- `is-ring-road` always loses the optional cave Víðgelmir when a landing time is typed (3 hours of driving at most on the landing day). `is-selvaggia` always needs one more night.
- Checked on 24 December 2026: 390 and 320 px, light and dark, eight trips, PDFs looked at, rules on the emulator (60 of 60). Not on a real iPhone.

The new database rules (`voli`, `variante`) were pasted by Daniele on 24 December 2026 and tried with a test trip on the real database.

Decided by Daniele on 24 December 2026: the test with friends is cancelled, so new work about flights can be published again. Since the same day this chat publishes on its own when the checks of `LAVORO.md` pass, and the overview chat decides what comes next (mailbox). Order: trips without a car (requested for Japan), 9 and 10 (no booking links for now: their rules have not been read yet), 6 and 7, `to_town`.

### Where to sleep

- `dormire()` in `componi.js` puts `letto` on each day with a base; `lettoRighe()` in `app.js` writes it, also for the PDF. The first night of a stay has everything, the next ones only the area and "come la notte prima". "Prima di partire" has the area and "Prenotare presto" too.
- "Prenotate presto" only if one of the nights is in a month of `busy`. Otherwise nothing is said: `busy` unknown does not mean that there is room.
- Parking only when the hire car is with them that night. No `sleep` = "non abbiamo ancora controllato".
- The `sleep` of an airport is an extra bed, `notte-<code>`, made by `completa()` in `abbina.js` from `area` (its name is what comes before the first comma) and `ll`. It is in `D.bases`, never in `dest.bases`. Minutes from the airport are a wide estimate, at least 10. `strade()` in `voli.js` gives the driving times also for these beds.
- When the bed must be near the airport: the nearest base, or the airport's area if they would reach the room after 22:00 or must be at the airport before 8:00 (section 3 of the proposal). The bed of the route stays, unless it is more than 40 minutes away and that flight means arriving after 22:00 or leaving before 5:00: so for early flights from Keflavík the last night is in Keflavík, not in Reykjavík. It never costs a place: losing fewer places comes first.
- Compared with the version before, all 23 routes, landing or take-off at every hour (1,104 cases): 82 changed; none loses more places or stops working, and 23 lose fewer places, or work now and did not before.

### Another airport

- `variante()` in `abbina.js` builds the whole route with the new days, airports and `text`; after that it is a route like the others, so days, dates, flights, beds, PDF and things to book need nothing special. The app never invents a variant: a trip without one says in one line where it starts and ends.
- The choice is in the preview, above "Giorno per giorno". It is saved as `variante` (the id) in the trip. Old links with dots cannot have one.
- Someone who chooses a variant also accepts its length: the limits on days and points do not hide it, and the difference is said. Month and effort still count: a variant that does not fit is shown but cannot be chosen, with the reason.
- An unknown id is an error, never the written route in silence: the airports would be wrong.
- If the name of the route names an airport that changes, the app writes another one: "Da Ålesund a Bergen", "Anello da Bergen". It already reads an optional `name` in the variant (see the requests below).
- When people land somewhere else, missions without a place that name the old airport are left out.
- `prova-voli.js` and `prova-componi.js` try the six variants like any route. `prova-voli.js '^no-'` tries only the routes with that name at every hour: two parts at the same time take about half as long.
- Checked on 24 December 2026: 680 trips without a variant compared with the version online, the same except "ad Ålesund" for "a Ålesund"; the six variants at 390 and 320 px, light and dark, created, opened again, PDF made. Tests of 24 December 2026, with Japan and the new Iceland places of `main`: `prova-abbina.js` 22 of 22, `prova-componi.js` 74 of 74, `prova-voli.js` all, in parts (the speed check passes only when a part runs alone). On the live site a trip with `contrario` was created, opened on a second browser and deleted, on the real database. Not tried: a real iPhone.

### From the airport to the town

- `inCitta()` and `senzaAuto()` in `componi.js` put `mezzi` (label, text) on a stop; `app.js` and `pdf.js` write it. The text is `to_town`, word for word.
- Where: at the arrival, when the hire car is collected the next morning; at "Riconsegna dell'auto", when it is returned the evening before the flight; at the arrival of a trip without a car (Japan). Never with a car, so a trip without flight times does not change, except Japan.
- `to_town` goes to the town, so it is shown only if the bed is there: the base has the name of the airport, or the text names it. With a bed next to the airport nothing is shown, because the bus would go the wrong way: "Da verificare: come andare in albergo" stays.
- Bed in another town (only Jørpeland, from Stavanger): the text up to the town, and the rest is said as missing.
- The hour is never judged: the text has hours inside, but only as words. So "Da verificare: se a quell'ora ci sono corse" is always there.
- On the day of the flight it only points back to the day before: the catalogue describes the way from the airport, not the way back.
- Checked on 24 December 2026: 635 trips compared with the version online, only these stops change; eight trips at 390 and 320 px, light and dark; the PDF. `prova-abbina.js` 22 of 22, `prova-componi.js` 77 of 77, `prova-voli.js` all, in three parts. Not tried: a real iPhone.

### Links to search and book

Asked by the overview chat (mailbox, messages 2, 3, 5 and 13). **Online: "Cerca i voli" with Google Flights and "Cerca dove dormire" with Google Hotels. Everything else is switched off.**

- `partner.js` is the only place that makes an address. `PARTNER` in `config.js` has one row for each need: `hotel`, `volo`, `auto`, `biglietti`, `esim`. The fields and the `{pieces}` are explained there. Off, empty, not `https`, or one piece missing: no link, never half a link.
- **Google Flights** has no partner and no commission (`commissione: false`), so it does not wait for the lawyer. Daniele tried the pattern on a computer on 24 December 2026: Italian, euros, right airports and dates. Google does not document it, so it can stop working: the words near the link then still say what to type. It opens for one adult, and the words say so.
- Where: in "Avete già i voli?", until both times are written, and in the things to book of a trip, also in the PDF. Without a city the form invites to choose it; a trip already created without a city has no link.
- The outward date is the day people leave Italy. With two possible dates (`leave_before`: New Zealand) there are two links. A landing in the night, before 5:00, means leaving the evening before.
- **Return from another airport** (some routes and variants in Norway and New Zealand): one link for each flight, one way (`solo_andata`, words tried by Daniele on 24 December 2026). A pattern that cannot say the return airport is never used for these trips.
- Milan uses `MIL` and Rome `ROM`, the whole city: Daniele tried both and they work, but it is not proven that Linate, Bergamo and Ciampino are in the search. So the app promises no list and asks people to look at the airport of the flight (`PIU_AEROPORTI`). Bergamo is a separate choice. The codes are in `CODICI` in `abbina.js`, checked on the OurAirports list.
- **Google Hotels, online since 24 December 2026** with Daniele's yes: `hotel`, under "Dove dormire", one search for each stay (all the nights in a row in the same bed), also in the PDF. A normal link without partner or commission. Daniele tried the address for Reykjavík and Zagreb. The number of people is not in it, the first results are adverts, and for a tiny place Google can show the whole country: the note says all three. A stay whose `sleep` has no `search` has no link: the catalogue chat removes the words that do not work (Hali). Booking.com did not work with a plain address.
- **Partners, all off:** `auto`, `biglietti` and `esim` have only their row. "Se prenotate da qui, Daniele può ricevere una commissione." is written next to every link that does not say `commissione: false`. That the price does not change may be added only after reading it in the programme's conditions.
- `componi.js` puts only the data in the trip (`letto.cerca`, and `volo` in the first thing to book), so a change in `config.js` also works for trips already created.
- Nothing leaves the phone before the tap, and the address never has the code of the trip.
- Before switching a partner on: Daniele closes the question of the commissions; the pattern comes from a test link of the account page, never guessed; try 12 people, special letters, a real phone; add it to the privacy page (phase 5).
- Checked on 24 December 2026: `prova-componi.js` 91 of 91 (all the areas for 1 and 12 people, thousands of stays, the flights of all routes and variants), `prova-voli.js` all, `prova-abbina.js` 22 of 22; 930 trips compared with the version before: the same, except these links. At 390 and 320 px, light and dark: form, trip, PDF. Not tried from here: what Google shows (blocked), a real iPhone.
- Comparison of flight search services (24 December 2026): in the mailbox, `per-panoramica.md`. The free link is the base line; Daniele decides if to ask for more.

### Fonts

Montserrat, Open Sans and Caveat are in `fonts/` (OFL, Latin and extended Latin, from the Fontsource packages 5.3.1), no longer on Google's server: opening the app sends nothing to Google Fonts. Other alphabets use the fonts of the phone. The `@font-face` lines are at the top of `app.css`, with the same weights as before, so the pages have the same height (checked at 390 px, three pages, and without network).

### Privacy page

**Online since 24 December 2026.** It speaks in Daniele's name: they gave the facts and said yes to publishing it before a lawyer reads it. A change of what it promises needs their yes again.

- `privacy.js`, address `?privacy`, linked under the first question (on the "esempio" line, because that space is short on a phone), near "Crea il mio viaggio" and in Info. It also opens without network.
- It says what is saved on the phone and in the database, for how long, which services are called and what goes in the links. The search links come from `PARTNER`: a row that is on needs its line there (today `volo` and `hotel`), and the sentence on commissions changes with the first partner.
- Daniele gave the facts on 24 December 2026: name and email on the page, **never the home address**; WhatsApp chats deleted 12 months after the last message (Daniele does it by hand); daily backups kept 98 days, read in the Google console.
- No lawyer has read it yet. Written from the official sources, to be confirmed: no consent banner, because only technical data stay on the phone (Garante, guidelines of 10 June 2021); legal basis, letters b and f of article 6; the Data Privacy Framework for GitHub, Google, Amazon and Cloudflare, in force but with an appeal pending at the EU Court (C-703/25 P): if it falls, change that sentence. Also to ask: a line on the age of the users, and whether address and VAT number are needed when the app helps to sell trips (d.lgs. 70/2003, article 7).
- Whoever changes what the app saves, calls or opens changes this page in the same commit.

### The link in a message

**Online since the evening of 24 December 2026.** A link sent on WhatsApp shows a picture and two lines (`og:` in `index.html`, `icons/anteprima.jpg`, 120 KB, not saved on the phones). They are the same for every trip: who makes the preview reads the page without running it, and a static site has one page for all the trips. So "Manda il viaggio" also writes the name of the trip and its dates in the message. Never add `og:url` or `rel="canonical"`: some apps would then open that address and lose the code of the trip.

The photos in the picture ask for no credit: Berat by Konpasu.de and Kirkjufell by Ben Karpinski (Unsplash), Lake Matheson by Pseudopanax (public domain).

### If the app moves to another address

**Ready since the night of 24 December 2026, switched off.** Nothing is decided: it waits for Daniele to choose the address. Better before many links are shared.

Why: the rules of GitHub Pages say that it may not be used to run an online business or a site mainly for sales ("GitHub Pages limits", docs.github.com). A free app without commissions is another thing; one that sells trips or earns commissions should not stay there. A second good reason: the app shares its address with the other app of Daniele (`danibigjack.github.io/Viaggi/`), and pages of the same address can read what the other keeps on the phone. That repository is never touched.

Advised: **a name of Daniele's own** (a `.it` costs about 11 euros a year), with the files on **Firebase Hosting**, in the project that already has the database. With a name of their own the host can change again and nobody notices. Free part: 10 GB of files and 360 MB of transfer a day, then $0.026 and $0.15 per GB, with no spending cap (firebase.google.com/pricing, 24 December 2026). Measured that day: about 1 MB for the first page with the app saved, 1 to 2.5 MB more for a trip with all its photos, almost nothing afterwards; so some 100 new people a day are free. Not good: Netlify's free plan (every publication costs credits, about 20 a month), Vercel's (not for business). Cloudflare is free without a limit, but its static files do not answer to requests for a piece of a file, which Safari needs for the music of the book.

**How trips survive** (all tried by `prova-trasloco.js`)

- The browser ties what it saves to an address: list of trips, creators' keys, ticks, stamps, copies for offline use. So the old address keeps a **small page** (`strumenti/vecchio-indirizzo/`) that opens the new one with the same `?v=` and `#creatore=`, and hands over what the phone had.
- It travels in the link after `#trasloco=`, compressed: what is after `#` is never sent to a server. `trasloco.js` packs and unpacks, `loader.js` loads it only for these links and cleans the address first, because the keys are in there. Like the personal link, it stays in the history of that person's own browser.
- **On `github.io` these links do nothing** (`TRASLOCO` in `loader.js`), so today nothing of this can be used on the live site. If the new address were ever another `github.io` one, change that line.
- Such a link can be written by anybody: only known keys with simple values are accepted, and nothing that is already there changes. Tried with some 800 links with wrong values in every place: no page breaks. The same pack is opened once, so what somebody deletes does not come back.
- **The last `sw.js` of the old address** replaces the app's one like any update. It shows the small page if the new address answers within four seconds; if not, it opens the old saved copy, so who is travelling without network still has the programme.
- Icon on the Home screen: it goes on working through the small page, which explains how to change it. On iPhone the new icon starts without ticks and stamps, and the page says so.
- "Salva il tuo link" appears again on purpose: the personal link has the new address.
- The privacy page names GitHub or Firebase by itself, from the address where it is opened. **Daniele has not yet said yes to the words for Firebase** (`GITHUB` in `privacy.js`); when they do, change its date too.

**Traps**

- **Never set a custom domain in the GitHub Pages settings, never delete, rename or hide this repository, never remove `sw.js` from the old address.** Tried: with a redirect or without `sw.js`, a phone that has the app stays on its old copy for ever, and its trips and keys never arrive.
- The small page stays for as long as links are around: a trip lives 12 months after it was last opened.

**The order of the move.** D = Daniele, the others the app chat.

1. D: the address, the yes to the words of the privacy page.
2. D: in Google Cloud Shell (shell.cloud.google.com, account of the project), paste the block below. It lets this repository, only from `main`, publish the site: no key to keep. It prints a line that starts with `projects/`.
3. D: in GitHub, Settings, Secrets and variables, Actions, Variables: `ACCESSO_GOOGLE` = that line, `SITO_NUOVO` = `si`. From now on every push to `main` goes to both places. In Firebase, Hosting, "Release storage settings": keep 10 versions, because every publication counts 86 MB.
4. Run the action "Nuovo indirizzo" and try the app on the free address of the project (`trip-planner-dani.web.app`, or the site named in `firebase` of `sito.json`): `?daniele`, a trip created and deleted, the music of the book on a real iPhone.
5. D: Firebase, Hosting, "Add custom domain", and the lines it asks for in the settings of the name. Authentication, Settings, Authorized domains: add it, for `?daniele`. If the web key was limited to the address of the site, add it there too.
6. `strumenti/sito.json`: `indirizzo` = the new one, `vecchio` = `https://danibigjack.github.io/crea-viaggi/`. Build, all the tests, publish.
7. `node strumenti/pubblica.js`, then put the content of `strumenti/uscita/vecchio/` alone in a new branch `vecchio-indirizzo`.
8. D: GitHub, Settings, Pages, Branch: `vecchio-indirizzo`, Save. **This is the move.** To go back, choose `main` again: tried, the app is there again at the second opening.
9. Open an old link on a phone that had the app. Then the address in `LAVORO.md`, in the texts and in the partner accounts, and the pages for Google.

```bash
P=trip-planner-dani; R=DaniBigJack/crea-viaggi; S=pubblica-sito@$P.iam.gserviceaccount.com; gcloud config set project $P
gcloud services enable iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com
gcloud iam service-accounts create pubblica-sito --display-name="Pubblica il sito"
gcloud projects add-iam-policy-binding $P --member="serviceAccount:$S" --role=roles/firebasehosting.admin --condition=None
gcloud iam workload-identity-pools create github --location=global
gcloud iam workload-identity-pools providers create-oidc crea-viaggi --location=global --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" --attribute-condition="assertion.repository=='$R' && assertion.ref=='refs/heads/main'"
N=$(gcloud projects describe $P --format='value(projectNumber)')/locations/global/workloadIdentityPools/github
gcloud iam service-accounts add-iam-policy-binding $S --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$N/attribute.repository/$R"
echo "projects/$N/providers/crea-viaggi"
```

**The files.** `strumenti/pubblica.js` writes two folders in `strumenti/uscita/` (not in GitHub): `sito/` for Firebase, with only the files of the app (no `.md`, no `strumenti/`) and the headers, and `vecchio/` for the old address. `.github/workflows/pubblica.yml` publishes the first one; it does nothing without `SITO_NUOVO`.

**Tests.** `node strumenti/prova-trasloco.js` (15 seconds, Playwright): 27 of 27, from an address of this computer to another. Run it when `trasloco.js`, `loader.js`, `viaggi.js`, `pwa.js` or `sw-modello.js` change. Tried also in WebKitGTK, the engine of Safari, with a link of 50,000 letters; and the folder for Firebase in its simulator (addresses, headers, missing pages) and with `prova-pagine.js`.

**Not tried:** a real iPhone, also from the icon; the real Firebase Hosting, so the block above, the action and the music; `?daniele` at the new address.

### Small ones of New Zealand and Japan

Online since 24 December 2026:

- `realToday()` in `app.js` is the date of the place, not of the phone (`utc_h` for Morocco): a phone still on Italian time shows the right day. The weather and the calendar file follow the same clock.
- The simple map of a day writes a name once when a stop has the name of the town of the night.
- The back of the book has a **kiwi** too: the catalogue can write `"k": "kiwi"`. The animals are `aquila`, `alce`, `bue`, `volpe`, `pulcinella`, `dalmata`, `kiwi`, and since 24 December 2026 `fenicottero` (asked for Yucatán) and `lucertola` (asked for the Canary Islands, whose book still has the dog: the catalogue decides, with a sentence from its sources). An unknown name no longer breaks the book: the rune goes there, without the sentence.
- "ad" before a word that starts with "a" was already online.

The privacy page and the final security check of phase 5 are done. What comes next is decided by the overview chat, in the mailbox. AI trips stay paused.

### The first minute

**Online since the night of 24 December 2026.** What a new visitor meets, from the first question to the created trip.

- **Each question says which answers have no trip yet** with the ones already given (`A.esce` in `abbina.js`, `domanda()` in `crea.js`): dashed, "Ancora nessun viaggio". They can still be tapped. Who follows the others never reaches the empty screen; answering at random, about one in three did. The answers not given yet count as free. `prova-abbina.js` compares it with every possible completion on 900 half-given cases. If no answer at all helps, nothing is dashed and one line says that the others are to change.
- The cards say things once: no "da calcolare" box when the cost is missing (the warning says it), no "Dura 7 giorni, come vuoi tu", and who knows the places is written once below when it is the same for all. In the days, "Visitato da Daniele" and "Da fonti controllate" are on every stop only when a trip has both.
- "Scegli la data" near the top of a trip goes to the form. In the form the flight search comes right after the city, and "Avete già i voli?" is closed: it opens by itself after a tap on the search, and is open when a created trip is changed.

### All the places: for who already knows where to go

Until the night of 24 December 2026 the six questions were the only way in: who wanted Norway had to guess the answers that lead there. Now "Sai già dove andare? Tutte le mete" is on the first question and under the proposals.

- `#mete`: every destination with its cover, how many trips, how long, in which months; a tap on a month leaves only what can be done then. `#mete-<destination>`: its trips, the month chosen first, then the shortest. `#scheda-<route>`: the trip, on the same page as from the proposals (`viaggio()` in `crea.js`), with the way back to its place.
- **The answers of the person are not touched.** While a trip is open from there, `guarda()` uses the answers that fit it (`A.risposte`, as for the pages for Google), so nothing is removed and every month can be chosen; when the page is left, the real ones come back (`vere`). Nothing is written on the phone until a trip is created.
- A trip created from there is saved with those answers, and "mese flessibile": in `?daniele` they are not what the person said. The database rules have no field to tell the two apart.
- All the numbers come from the summary of the catalogue: a new destination appears by itself. A missing cost is said.
- `neiMesi()` says two seasons as they are: "da dicembre ad aprile, a settembre e ottobre".

### Three proposals that are not the same

`proponi()` in `abbina.js`: the first is always the trip with the most points. For the second and the third, a trip in the same destination as one already chosen counts 5 points less (out of 100), and up to 10 more if it passes by the same places (`UGUALI`). So a good trip somewhere else comes before the twin of the first, but not one that fits much worse. On 4,000 random visits with the catalogue of 24 December 2026, two proposals in the same destination went from 896 to 630; the rest are answers that only one destination fits. Average cost: a third of a point.

### The climate of a route

`climate` can also be on a route, in the same form as on the destination (`tmax_c`, `tmin_c`, 12 numbers each): then `abbina.js` uses that one for the climate question and for the words on the card, and `build.ps1` copies it to `sommario.json`. Without it nothing changes. Asked on 24 December 2026, because "Plitvice d'inverno" says 12 °C in December: it is the climate of Skradin, on the coast, where that route never goes. The key is not in the format yet, that is up to the catalogue chat.

### When no trip fits

**Online since the evening of 24 December 2026**, asked by the overview chat. Before, the screen said that the catalogue is small, then showed the answers, then the nearest trips.

- First the nearest trips, at most three, each with what changes in words ("Con 2 giorni in meno", "A maggio, non a luglio") and its days, cost and effort. One tap anywhere on the card changes the answer and opens the days of that trip. "Tutte le proposte" goes back to the proposals with the new answer.
- Then "Oppure cambia una risposta": for each answer the smallest change that brings a trip not shown above, with how many trips come out. Nothing further than 4 steps (`c` in `abbina.js`: a day, a month or a step of effort is 1, climate and budget 2 each).
- "Hai cambiato: 14 giorni, 12 giorni. Rimetti com'era" in the proposals gives the old answers back, until the page is closed or another answer is changed by hand.
- With only one or two trips the same cards follow, under "Se cambi qualcosa". "Chiedi a Daniele" is always last.
- `quasi()` and `cambi()` in `abbina.js`. `quasi()` now says the real length and climate of the trip: before, a trip of 35 °C could come out with "clima mite", because the neighbouring climate is accepted, and one of 11 days with "12 giorni". Never empty: checked on one combination in 31 at every run of `prova-abbina.js`, with all the changes tried for real.
- A trap for whoever changes the style: a `transform` on the pressed button makes the touch area of the card small again, and the tap on the photo is lost (`.vicino .btn:active`).
- **Big changes are not alone** (`grosso` in `abbina.js`): when the only single changes are big (more than 4 days, 3 months, 3 steps of effort or wild, or from one end of climate or budget to the other), the best trip with two small changes comes first, if there is one.

### The trip follows its date

Reading four trips from start to end (24 December 2026) showed things that were right for the country and wrong for the trip: mosquito spray and "d'estate in Dalmazia fa caldo" for Plitvice in January, a trip to Japan created on the worst days of the Golden Week with the warning hidden in Info. The app now reads four optional things; without them nothing changes. **The format and the texts are up to the catalogue chat; asked in the mailbox, message 31.**

- **`periods`** in `destinazione.json`: holidays and special periods, `{ "name", "from", "to", "text", "avoid" }`. With the year ("2027-02-08") they count once, without ("12-24") every year, also across New Year. `C.periodi()` in `componi.js` finds those that touch the trip. They show when choosing the day of arrival (`periodo()` in `dettagli.js`), at the top of Programma, in the day itself, during the trip and in the PDF. With `avoid: true` the app proposes the nearest day of arrival that leaves them out, and the first proposed date avoids them if the month allows it.
- **Conditions** `months`, `blocks`, `car`: "only in these months", "only if the trip has one of these stops", "only for who drives". For the suitcase they are a fourth element (`["zanzare", "Antizanzare", "…", { "months": [5,6,7,8,9] }]`), for missions and "Buono a sapersi" keys of the object, for the bingo the line becomes `{ "text": "Aurora boreale", "months": [9,10,11,12,1,2,3] }`. One function for all, `vale()`. When the list of the bingo changes, the ticks follow the text of their square (`riporta` in `viaggi.js`, like stamps, quiz and missions): a square that is gone takes its tick with it. The bingo shows only with at least 16 lines left.
- **Usual temperatures** above the suitcase and in the PDF, from `climate`: only if the trip sleeps where they were measured, otherwise nothing.
- Prices changed from another currency are written without decimals from 10 euros up ("Circa 27 €", not "27,1").

### Closing days

**Online since the evening of 24 December 2026**, asked by the overview chat for the parks and museums that close one day a week. A place says it with `closed_days`, a list from 1 = Monday to 7 = Sunday. Without the key nothing changes: 1,272 trips compared with the version before, all the same.

- `riordina()` in `voli.js`, before the flights: if a place falls on its closing day, two whole days change place (same bed, same car or no car), then a single place moves to a day where it fits, then it stays and the app says so. It never moves the second day of a far trip, nor a day whose title says "primo" or "ultimo". `adatta()` works also with no flights, and gives `date` (the sentences) and `chiuse` (the places still closed).
- People see it before they create the trip ("Giorni di chiusura", under the day of arrival), in Programma, in the place itself and in the PDF. When something stays closed, a button offers the nearest day of arrival with everything open, but not when flights are typed: those are already bought.
- `prova-voli.js` closes every place of every route on its own day, one at a time, and tries the real closures together with all the seven days of arrival.
- Tried also with the real closures of the catalogue chat (commit `53a8a9b`, Costa Rica and Tenerife): of 91 arrivals 69 have everything open, the others say what is closed.

### Two time zones in one trip

**Online since the evening of 24 December 2026.** First case: Quintana Roo in Mexico. A base says it with `timezone`, only where it differs from the destination.

- `fuso()` in `voli.js` gives the zone of a place: a stop follows its base, an airport or a bed near it follows the nearest base. The app also reads `timezone` on a stop, an airport or a hub, if one day the format allows it: it comes first. `salto()` gives the minutes between two places.
- All hours are those of the place where they happen. The calculations of the flights add or take the hour on the way, and sunset, weather, today's date and the calendar file follow the bed of that day (`days[].tz`). On the days when the clock changes, Programma and the PDF say it ("Orologio: Oggi cambia l'ora...").
- Checked with the four Mexico trips of `claude/messico-yucatan` in a copy, with the zone put on Puerto Morelos, Bacalar, Tulum and Holbox: `prova-voli.js` 62 of 62, where the second calculation finds the zones by itself, without the functions of the app.
- To know: a stop in one zone visited from a bed in the other needs its own key. In Mexico there is none today (Cobá is visited from Tulum).

Not tried: a real iPhone.

### During the trip

While the trip is on (`phase() === 'during'` in `app.js`, on the clock of the place), Programma opens on **today** and not on the cover of the trip: `oggiHTML(i)`. Order: photo and title of the day, driving and sunset, weather, the stops of today, where we sleep tonight, from 17:00 (or when the stops are over) tomorrow, then "Giorno per giorno" with today open, then "Tutto il viaggio" with everything else (cost, closing days, flights, map).

- **Now or next** (`aChePunto`): a stop is over if it is stamped, if the following one has started, or half an hour after its length (`dur`, from `duration_h` of the block or `hours` of the link; 2 hours if missing). The first one that is not over says "Adesso" or "Prossima tappa" and shows its opening notes. For a flight the line with the hour to be at the airport is always shown, the evening before too.
- **Late flight:** on the first day a closed line "Il volo è in ritardo?" says only who to warn. It gives no opening hours: the catalogue does not have them.
- When the phone is picked up again after a minute, the screen is drawn again; if the day has changed it goes back to the top, on the new day.
- **Before**: a line with the days left and how many things of `T.todo` are still without a tick (it opens Info). **After**, and on the last day after the flight: a line that opens the stamps in Giochi.
- To try another date: `ls('sim')` as before, or a fake clock in Playwright (`page.clock.setFixedTime`).
- Without network the weather line is empty and the rest is the same.

**A late landing when day 1 has a ride and a stop** (train from the airport, then a walk in the evening): the ride stays, whatever the hour, with the line that tells to check if there is still one, and the stop goes to another day. Before 24 December 2026 the whole trip was refused from about 19:00 (`solo` in `arrivo()`, `voli.js`). No route online has such a day yet; the test uses a copy of Japan.

**Bad weather** (24 December 2026). The day's plan B was only inside the open day, now it is on today's page too, closed: "Qualcosa non va? C'è un piano B". From 10 mm of rain, thunderstorm, snow or wind from 50 km/h (`brutto()` in `app.js`) it opens by itself and goes up under the forecast; in the evening the same for tomorrow. Wind from 10 m/s is written in every forecast. In the last nine days before leaving, one line above the suitcase sums up the real forecast of the places of the trip (`meteoValigia()`). The forecast is that of the place where one sleeps, not of each stop.

### Light, midnight sun and polar night

`sun()` in `app.js` gives sunrise, sunset and hours of light; `luce(d)` turns them into words for the three places that show them (day cards, the line of the night, the day view during the trip). The PDF shows no light. Where the sun does not set: "Non cala" and "resta chiaro anche di notte". Where it does not rise (north of about 67.4° in December): "Non sorge", plus the hours of blue light, from the civil twilight (sun less than 6° below the horizon), or "buio anche a mezzogiorno". With less than 5 hours of sun one line says from when to when it is light, because the hours of sun alone look too few. All computed, nothing from a source. Tested every day of a year from 65.6° to 78.2° north. In `voli.js` `sole()` already had both cases: with no sunrise every hour counts as dark for who drives.

### An old trip always opens

The database holds only the id of the route, the date and the answers: the days are put together again from the catalogue every time. The catalogue changes every day, so (25 December 2026):

- **A route, a variant or a destination is never deleted, and never changes airport or number of days**: people have their flights. It stays with `"retired": true` and the new one gets a new id. A retired route is left out of `sommario.json` (`build.ps1`) and of the pages for Google, so nobody finds it any more, but the trips made with it open. Asked to the catalogue chat for the format and the validator in message 35 of the mailbox.
- `node strumenti/prova-vecchi.js` compares this folder with `origin/main`: every trip that could be created yesterday must open today. It also lists what somebody with a trip will find changed (a night in another place, a month taken away). Run it before publishing, after `git fetch`.
- **A route that no longer suits its month opens all the same.** `adatta(…, true)` in `abbina.js` gives the days without the closed stops, and `rivedere` in `componi.js` says what is wrong: box "Da rivedere" at the top of Programma and in the PDF. A trip just created never has it.
- **"Il programma è cambiato"** (`loader.js` compares with the copy on the phone) now names the nights that moved to another place, for a week, and the tick of that bed goes away.
- **A destination newer than the app on the phone** (somebody opens a friend's link with an old copy): the app updates itself and opens the trip (`aggiorna` in `loader.js`). Before, it said "Link sbagliato" for a second or two.
- Only when the route is really gone, on a phone without a copy: "Questo viaggio non si apre più", with the way out (the phone of a friend, the PDF).

**Bad luck, tried one by one** (same day): database that does not answer (after 4 seconds "la rete è lenta", after 12 a button "Riprova", and it tries again by itself when the network is back), database with an error, phone with the wrong date (the database refuses: the message says to check the date), weather or map that never answer (the forecast is left out; after 20 seconds the drawn map).

### What to book and when

Info opens with "Che cosa prenotare e quando" instead of one long list, and the PDF too. `todo` in `componi.js` gives each thing a group (`q` in the fourth element), `gruppiTodo()` in `app.js` writes them:

- **Per primi** (`primi`): the flights, the entry rules when we do not have them, the beds in a month of `busy`, the links with `book_ahead`.
- **Con una data** (`data`): only where the catalogue gives the days, counted back from the visit, the crossing or the first night, on a block, a link or a base (on the base itself or in `sleep`). `book_days_before` = by when ("Entro il 9 gennaio"). `book_opens_days` = the first day it can be booked ("Si prenota da circa il 20 gennaio": the day is counted by us, the sale can open a little before or after). One or the other, never both. Without them no date is written: we do not invent one.
  - `scadenza(c, oggi)` in `componi.js` compares the date with today. A date already past becomes "Subito: il consiglio è di farlo entro…", a sale already open "Si può già prenotare", and both go up to "Per primi", right after the flights (the flights decide the dates).
  - For a bed `book_days_before` counts only in the months of `sleep.busy`: the pages give it for the full season. `book_opens_days` counts always.
- **Quando avete i voli** (`dopo`): car, the other beds, guides.
- **Prima di partire** (`fine`): the flight times when they are known, and one line with every price and hour that the catalogue does not know (`s: 'check'` on the stops).

The keys of the ticks did not change, so nobody loses them. The example trip has no groups and keeps one list.

**Reminders** (`promemoria()`): "Aggiungi al calendario" also writes, only for what has no tick, a day one week before each date (for `book_opens_days` three days before the day it should open, nothing if it is past), one a month before the trip and one a week before. They are days like the others in the file: the private link is never in it. They do not follow later ticks: whoever imports the file again gets the same events updated (same UID), if the calendar does so.
- A block may have `book_ahead: true`, like a link: it goes in the list also without a number of days ("Quando avete i voli", no date). The format and the validator know it since 25 December 2026. A place that says only "Si prenota" in its price note, without the key, is not in the list.

### The friend who gets the link

Who opens a secret link without having created the trip sees one box at the top, once (`amicoHTML()` in `app.js`, `ui:amico`): what the page is, that the app books nothing, that choices and ticks stay on their phone, and a link to make a trip of their own.

Because nothing is shared between phones, two buttons send a text with the share sheet of the phone (or copy it): "Manda le mie scelte" under the optional activities, when there is at least one choice, and "Manda l'elenco agli altri" in Info, with what is still to do, the dates and what has a tick. The text ends with the link of the trip, like "Manda il viaggio". Nothing goes to the database.

### Without a network

A trip opened once with a network opens again without one: days, stories, simple map, photos, last weather. Only the interactive map, the music and new weather need the network. Info says where we are ("Senza rete", `reteHTML()` in `app.js`): "Pronto senza rete", "Salvo le foto: 8 di 22", "Mancano 12 foto" with a button, or "Qui il viaggio non si salva" (private browsing).

- `salvaTutto()` starts 4 seconds after the trip opens (before it was 15, and a short visit left no photos): waits for the service worker, then saves the photos, **nearest day first**, then the weather of the next days. With "data saver" on it does nothing by itself: the button does.
- **Full phone:** the first thing thrown away is the interactive map (`creaviaggi-map`, the heaviest, it comes back by itself), then the photos stop. Never the days: `salvaCopia` in `viaggi.js` also deletes the map and tries again. The app asks the phone to keep its data (`storage.persist`) only when it is on the home screen.
- **Updates:** a new version is installed only if every file that the pages load is there (`CORE` in `strumenti/sw-modello.js`; a test compares it with `loader.js`). Missing one, the phone keeps the old version, which works.
- Tried in Chromium at 390x844: opened for 5 to 9 seconds and then offline (Iceland, Morocco), storage full (simulated), app updated with the network and trip opened without, also when the update came on the first page. **Not tried:** a real iPhone.
- `T.todo` has a line "Aprire il viaggio su ogni telefono" (key `rete`, before leaving).

## Speed and access

Asked by the overview chat, done on 24 December 2026. **Online since that evening.**

**Speed, first visit.** Chromium, slow phone (processor 4 times slower, 1.6 Mbps, 150 ms), middle of three runs:

| | Before | After |
|---|---|---|
| First question can be answered | 4.1 s | 1.8 s |
| Its photo is there | 4.6-5.1 s | 2.2 s |
| A trip opened from a link can be used | 5.4 s | 3.0 s |
| Its photo is there | 7.6 s | 3.5 s |
| Downloaded before that: question / trip | 250 / 1,042 KB | 199 / 504 KB |

The second visit was already fast (0.2 and 1 s) and still is.

- **Light copies of the photos** in `foto/<destination>/`: `<photo>.avif` (as wide as in the catalogue, 80 KB instead of 230) and `<photo>-p.avif` (320 wide, for the small pictures). `strumenti/foto-leggere.py` makes them from the catalogue, which it never changes. **Run it before `build.ps1` when the catalogue has new or changed photos:** `pip install "pillow>=11.3"`, then `python strumenti/foto-leggere.py` (one minute for all, a moment for a few). `build.ps1` says how many are missing and deletes those whose photo has changed.
- Forgetting it breaks nothing: `Foto` in `loader.js` goes from the small copy to the light one, then to the photo of the catalogue. The same for phones that cannot open AVIF (`Foto.niente`, iPhones that stop at iOS 15). In the code always use `Foto.url()` or `imgURL()`, never the address of a photo.
- `loader.js` downloads the files all together and runs them in order. The files that every page needs are also in `index.html` as `preload`: a new file in the first list of `loader.js` goes there too. `esperimenti.css` and the book fonts load only in a trip.
- On the first visit the service worker starts 3 seconds after the page is ready (`calma()` in `pwa.js`), so it does not take the line from the photos.

**Words on photos.** White words need contrast 4.5 to 1 (3 to 1 if large). Before, on some covers most of them failed (the name of the place on 38 of 44). Now none fails on 44 covers and 53 places at 390 and 1440 px, also with text at 150%. The dark veil is behind the text and grows with it: `.vtx`, `.ptx`, `.sctx`, `.scritta` in `app.css`. New words on a photo go in one of these.

**Keyboard and screen reader.**

- A sheet takes the focus when it opens, gives it back when it closes, and what is under it cannot be reached (`sheet()`, `sotto()`). When a part of the page is drawn again, `resta()` keeps the focus on the same button: use it in new code that redraws. Changing section goes to its title.
- In the book only the open page can be reached, and the reader hears the chapter. Phrases have their language (`LINGUE` in `app.js`), so they are read with the right voice.
- axe finds one thing only, the months ("Gen" shown, "Gennaio" read). Left on purpose: it is what should be heard.
- `body.viaggio` = inside a trip (before it was `body.home` for the contrary): sections and SOS exist only there.

**Large text.** Every page tried at 130, 150 and 200%: at 150% nothing is on top of something else, and only the title in the header is shortened. At 200% the bar at the bottom scrolls a little to show "Info". Android enlarges the text by itself. An iPhone does not do it in web pages, so `loader.js` reads the size chosen in the settings and follows it up to 150%.

**Not tried:** a real iPhone. Look there at the larger text (Settings, Display, Text size) and VoiceOver.

`strumenti/prova-pagine.js` (Playwright, 20 seconds) opens every page like a phone: the six questions, the first page with a trip in the list, one trip for each destination with its five sections, SOS, book, no network after the first visit, light photos missing. It fails on any error of the browser and on anything wider than the screen. **Run it before every publication:** on the version of that afternoon it finds the fault of the first page, which the other tests did not see.

## Pages for Google

Asked by the overview chat (point 5 of its list), done on 24 December 2026. **Ready and switched off: nothing of this is online.** It waits for Daniele to choose the final address.

Why: the app is one page that asks questions, so Google has nothing to read, and `index.html` has `noindex` on purpose: the private trips (`?v=`) use the same file. The pages for Google are separate, in `viaggi/`: one list, one page for each destination, one for each route. Today 56.

**How it works**

- `strumenti/pagine.js` writes them from the catalogue, with the same calculations as the app (`abbina.js`, `componi.js`, `costi.js`, `voli.js`): days, map, months with temperature and cost, where to sleep, what to book, photos with author and licence, sources. A price that is missing is said to be missing. Nothing is written by hand and there are no invented words. `build.ps1` runs it, so a new destination gets its pages by itself.
- `strumenti/pagine.css`: their style, the colours of `app.css`. The pages have no JavaScript and call nobody outside. Letter sizes are in `rem`, so they follow the size chosen in the browser.
- To see them while they are off: `node strumenti/pagine.js --guarda`, then `http://localhost:8124/viaggi/`. It writes nothing.
- The orange button opens `#apri-<route>` in the app: `apri()` in `crea.js` shows that trip also to somebody who has not answered the questions (`risposte()` in `abbina.js` gives answers that fit the route, any month). Answers already given stay if they fit; if not, "Rimetti com'era" brings them back.
- `sw.js` answers every page of the site with the app. One line in `strumenti/sw-modello.js` leaves `viaggi/` to the network. **That line must be online some days before the pages**, or a phone that has the old `sw.js` shows a broken page. It can go online now: it changes nothing else.
- `strumenti/prova-google.js` (half a minute, Playwright) tries everything in memory, also while the pages are off: links, titles, photo credits, the address, 390, 320 and 1280 px, text at 200%, every button, a phone that already has the app. **Run it before every publication once the pages are on.** axe finds nothing on the 56 pages, light and dark.

**The address is in one place,** `strumenti/sito.json`:

| Key | What |
|---|---|
| `indirizzo` | The full address of the site, with `/` at the end. `sitemap.xml`, the pages and the picture of the messages in `index.html` follow it |
| `pagine` | `true` writes `viaggi/`, `sitemap.xml` and, only if the site is at the root of its address, `robots.txt`. `false` deletes them |
| `google` | The name of the file that Search Console gives ("HTML file" method), or empty |

After a change: `node strumenti/pagine.js`, then `build.ps1`. Never edit `viaggi/` by hand.

**To switch them on**

1. Daniele chooses the address ("If the app moves to another address"). Better before than after: Google needs weeks to follow a change.
2. The line of the service worker has been online for some days.
3. `indirizzo` and `pagine` in `sito.json`, build, all the tests, publish.
4. Daniele signs in to Google Search Console and adds the site; the file name goes in `google`, publish again, then give Search Console `sitemap.xml`. In a folder such as `/crea-viaggi/` Google does not read `robots.txt`: not a problem, without one everything may be read.

**Only Daniele can decide**

- The address, and the day the pages go online.
- One more sentence in the privacy page: the pages have links to the sources, which are other sites. Today it names only the authors of the photos, Viaggiare Sicuri and MET Norway.
- Whether the pages say how the texts were made. Google suggests thinking about it when texts are written with automatic help ("Creating helpful content", developers.google.com, read on 24 December 2026). Daniele has not visited many of these places, and the pages already say so.

**What to expect.** Google does not promise to show a page. It can treat many pages made from a template as spam if they do not help the reader ("Spam policies", same site): so each page is a whole trip, not a door to the app. If a new destination has little text, it is better to wait before giving it pages. Prices are missing for four routes of Norway and one of New Zealand: they arrive from the catalogue.

**Not tried:** a real iPhone, Google's own test of the data in the pages (it needs a public address), and how Google shows them.

## Changing a created trip

**Ready since 24 December 2026, switched off** (`CAMBIA = false` in `config.js`). With it, who created a trip can change the day of arrival, the flight times, how many people and the city, from Programma or Info ("Cambia i dettagli"), until the trip ends. The route and the six answers stay: for another month a new trip is needed. The link stays the same.

It needs the new rules in `strumenti/regole-database.rules` (the part `prove`), and **the console still has the old ones**: with those the database refuses the change. To switch it on, in this order:

1. Daniele copies the whole file into the Firebase console (Firestore Database, Rules, Publish). The new rules allow everything that the old ones allowed, so nothing breaks while the switch is off.
2. The app chat tries it on the real database with a test trip: create, change, read again, delete.
3. `CAMBIA = true`. The texts of the privacy page, of Info and of "Salva il tuo link" change by themselves: Daniele agrees to the new sentences of the privacy page first (they are in `privacy.js`, where `CAMBIA` is).

How it works:

- **The key is never stored where somebody can read it.** `Database.aggiorna()` writes two documents together: the change, and `prove/<code>` with the key and the time. The rules compare the key with its hash. Nobody can read `prove`, and the app removes it right after. One left behind is worth nothing: it counts only in the same write. It can be created and never updated, because its time could be refreshed without knowing the key (the tests found it).
- The rules also accept a change of `variante` (another airport). The form does not offer it yet: no second paste is needed when it does.
- **Other phones** get the change the next time they open the trip online. With a slow network the old programme opens first, then the page loads again once. For that day Programma says "Il viaggio è cambiato".
- **What people have marked** (`riporta()` in `viaggi.js`): stamps, missions and quiz follow the same thing when the days move. A thing to do comes undone when its dates or its number of people have changed: a bed booked for the wrong night must be looked at again. After a correction in the catalogue the ticks stay.
- During the trip only the return flight can be changed.

Checked on 24 December 2026: rules on the emulator 100 of 100; `prova-componi.js` 108 of 108; from start to end with the real rules on the emulator, two phones, three routes, 390 and 320 px, light and dark, also without network and with a slow one. The form for a new trip was compared with the one online on 27 routes, 19 steps each: same texts, same limits, same data written. Not tried: a real iPhone, the real database.

## Cost per day

**Calculation online since 24 December 2026, with the first prices in the catalogue since that evening** (since the night all ten destinations have prices; which routes still miss a part is in `COSTI.md`). A route that misses a part says "da calcolare", or keeps its old `budget_day_eur` if it has one. Daniele agreed to the method on 24 December 2026, on a card. The method, the keys proposed for the catalogue and what is missing are in `COSTI.md`; the prices collected, with pages and dates, in `strumenti/prezzi.json`. **Since the late evening of 24 December that file has all ten destinations**, with the parking of the three Croatian routes, and the catalogue has copied them all. The routes that end in another town miss the fee for leaving the car there: only a real quote helps.

A trip whose cost is still to be calculated comes after one with a true price just over the budget, when the rest is equal (`valuta` in `abbina.js`). It is never left out for this.

- `costi.js` calculates the cost per person per day from car, road, beds, food and tickets, for the month and the number of people. `Costi.calcola()` gives nothing when one part is missing, and the proposals keep saying "da calcolare".
- `abbina.js` uses the calculated figure, for two people, for the budget question and on the cards. `componi.js` (`prezza()`) and `strumenti/build.ps1` count the kilometres in the same way. The words are made in one place, `costo()` in `componi.js`: the preview (`conto()` in `crea.js`), the trip and the PDF say the same.
- **In the created trip too** (24 December 2026, asked by the overview chat): `T.costo`, a closed card in Programma and a paragraph on the first page of the PDF, for the number of people of the trip. It counts the real days: a night more because of the flights, and a bed near the airport costs like the nearest base. No card when a price is missing. It is calculated again each time the trip opens, so it follows the prices of the catalogue.
- Until a route has the parts, its `budget_day_eur` is used as before, with one correction: for one person the preview no longer gives a total, because a figure made for two is too low.
- Checks: `node strumenti/prova-costi.js`. Tried with invented prices at 390 and 320 px wide. Not tried: a real iPhone, and the build in Windows PowerShell 5.1.
- Order: this code online (done), then the new keys in the format and in the validator, then the prices. The bed prices are in `strumenti/prezzi.json` since the evening of 24 December: Daniele chose free prices from web pages "till we find a better solution". `COSTI.md` has a table of what each trip would cost, and how much to trust it.
- What only Daniele can give: what the car and the rooms really cost on the Norway, Croatia and Iceland trips, which car class `is-selvaggia` needs, and for how many people the 72 euros of Albania were.

## Requests to the other chat

- **Photos:** after adding or changing photos in the catalogue run `python strumenti/foto-leggere.py`, before `build.ps1`, and publish the folder `foto/` too. Without it everything works, but those photos stay heavy. See "Speed and access".
- Airports: a key with the last departure to the town (for example `to_town_until`: "23:30") would let the app say "at that hour there is no bus" instead of "check". Today, landing in Osaka at 22:30, the app proposes a train to Kyoto at 23:45, and `to_town` says that the last one leaves at about 23.
- Airports: how to get to Jørpeland from Stavanger without a car. It is the only bed near an airport that `to_town` does not reach.
- Variants: please allow an optional `name`, for routes whose name says the direction ("Da Bergen ad Ålesund"). The app already reads it; until then it makes one from the airports.
- `nuova-zelanda-sud`, mission "La prima foto di gruppo sotto il cielo di Christchurch": it has no `block`, but with the variant `contrario` people land in Queenstown. The app leaves it out there; a text without the town would work for everybody.
- `al-berat` is called "Mangalem al tramonto", but nothing in its data says that it belongs to the evening: with some flights the app moves it to the morning (09:45). Please give it a neutral name, or add a key for places that need the sunset.

The keys of the cost per day are in the format, with the first prices, since the evening of 24 December 2026. `closed_days` and `timezone` are read by the app too: the four real closing days wait in commit `53a8a9b`, and can go online.
