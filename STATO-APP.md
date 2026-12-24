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
| 3, part 3 | What is still missing before the test, below | **In progress** |
| 3, part 4 | Test with 10 friends. Phase 3 ends when Daniele has read their comments | To do, after part 3 |
| 4 | AI, with cost limits | **Paused.** Starts only after Daniele has read the friends' comments. Scope in the brief (Daniele has it, not in the repository) |
| 5 | Privacy page and final security check | To do, before the app is made public |

Destinations are not a phase: they are worldwide and grow all the time, in the catalogue chat. One that is missing is built on request, with the same checks as the others and Daniele's review before it goes online.

### Phase 3, part 3: what was missing

Listed by Daniele on 23 December 2026. Order agreed with them on 24 December 2026: first the questions and the places visited, then "Chiedi a Daniele", then the PDF, then a full check. Each one is shown to Daniele before it goes online.

1. "Sono flessibile", number of people, departure city, places visited or from sources: **online since 24 December 2026**. The new database rules were pasted by Daniele first, and checked with test trips on the real database.
2. "Chiedi a Daniele" on WhatsApp: **online since 24 December 2026**. The rules are in the console and the number is in Firestore (`pubblico/contatto`, field `whatsapp`, text), written by Daniele. To change the number, change it there; without it the button stays hidden. Daniele tried it and it works.
3. The PDF of a trip: **online since 24 December 2026**. Not tested on a real iPhone yet: "Salva o manda" was tried only with a stand-in for the iPhone menu.
4. A full check, and a try on Daniele's iPhone. Check done on 24 December 2026 (all destinations, 390 and 320 px wide, light and dark). It found three things, **fixed and online since 24 December 2026**: driving time was missing in the preview for the routes without `drive_h` (now it is calculated from `tempi.json`, as in the created trip); for far destinations the form asks "Giorno di arrivo a ..." and it, "Prenotare i voli" and day 1 give the two dates to leave Italy (`lontano()` and `partenza()` in `componi.js`: clock at least 4 hours ahead of Italy); the big map wrote some names twice.
5. The test with 10 friends: Daniele sends the message, then the chat puts the comments together. Phase 4 starts only after Daniele has read them.

## How it works

Static site, no framework. `build.ps1` only writes the generated files.

- `loader.js`: theme, then what the address asks for. Nothing = questions; `?v=<code>` = a created trip; `?t=albania-sud` = the example; `?daniele` = Daniele's page.
- "Sono flessibile" is `mese: 0`, only in the questions. `flessibile()` in `abbina.js` tries every month of a route and keeps the best; the person can change it in the preview. A created trip always has the real month, plus `flessibile: true`.
- `persone` (1 to 12) and `citta` (a key of `CITTA` in `abbina.js`) are asked in the preview, after the choice. They may be missing: older trips, or "Un'altra, o non lo so ancora". They go in the things to book and in the total cost, when the cost per day is known. The app has no flight data and says so.
- `abbina.js`: from six answers to proposals. Calculations only. Reads only `catalogo/sommario.json`, so the app opens fast with any number of destinations.
- `crea.js`: questions, proposals, preview, "Quando parti?", "I tuoi viaggi".
- `database.js`: created trips in Firestore, through its web service (no library). `config.js`: which Firebase project (public values).
- `viaggi.js`: the old address (`destination.route.date.answers`), the list on this phone, the offline copy.
- `daniele.js`: the created trips, for Daniele only, after Google sign-in. The only page that loads the Firebase library (`vendor/firebase-*`).
- `chiedi.js`: the "Chiedi a Daniele" box, in a trip (Programma, Info) and under the proposals, where it asks for a missing destination. It opens WhatsApp with the message written; the link never has the creator's key. The number is read from `pubblico/contatto` and kept on the phone. Never write it in this public repository.
- `pdf.js`: the trip as an A4 PDF, made on the phone from "Il viaggio in PDF" in Programma: cover, map, days, things to book, entry rules, emergencies, driving, suitcase, phrases, photo credits. No stories or games. `pdfSheet()` in `app.js` loads it with the library (`vendor/jspdf-4.2.1/`, MIT) and the fonts (OFL; cut to Latin, Greek, Cyrillic and currency signs) only when asked, so after the first time it also works offline. On iPhone the share menu opens only right after a tap: for this there is a button once the file is ready. The link inside never has the creator's key. Phrases in other alphabets are printed with their pronunciation. To check a change, make the PDF of every destination and look at the pages.
- `componi.js`: builds the whole trip from the catalogue, on the phone, without AI. Only that destination is read.
- `app.js`: the five screens. `archivio.js`: what the person does, only on their phone. `art.js`: drawings. `esperimenti.js` and `.css`: story book.
- `pwa.js`, `strumenti/sw-modello.js`: install, offline, updates. Cache names start with `creaviaggi-`, because another app on the same site deletes those that start with `viaggi-`.
- `strumenti/prova-abbina.js`: the cases with one exact answer run only on four fixed routes of Albania, Croatia and Iceland (`percorsi`), so a new destination or route cannot break them. The general rules run on the whole catalogue. `prova-componi.js` also has a speed check (400 ms): it fails if other heavy programs run at the same time, so run it alone.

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
2. Limit the web key to the site address (and to the project's `firebaseapp.com` address, which the sign-in window uses).

## Not tested

- A real iPhone (Safari), and the interactive map there.
- `?daniele` on a phone: the Google window was tried only on a computer, by Daniele. A cloud chat cannot reach it.

## Known points

- The app already shows `tip`, `guide` and `pickup`, but no real place has them yet: look at the first ones. `tested` on a route is not shown.
- For phase 5: "Chiedi a Daniele" opens WhatsApp (Meta), and Daniele then sees the phone number of who writes.
- For phase 5: fonts come from Google, the map from OpenFreeMap, created trips are in Firestore (Google, Milan). All must be on the privacy page. Scheduled backups are on in Firestore (billed, with no free amount): a deleted trip stays in them until they expire, 14 weeks at most. Look at the retention in the Google Cloud console (Databases, Scheduled backups, Edit settings), then say it on that page or turn them off. What the app says today about deleting is still true: the link stops for everyone.
- For phase 5: anyone can create trips, so someone could fill the database with fake ones. The rules keep each one tiny and well formed; App Check would stop scripts, but it adds Google reCAPTCHA.
- With seven destinations 32% of the possible answers find a trip (`prova-abbina.js` counts them), and 51% with "Sono flessibile". In the test some friends will meet "Non abbiamo ancora un viaggio così": more destinations are the best remedy.
- Asked by the catalogue chat, still open (small, in `STATO-CATALOGO.md` under New Zealand): phone still on Italian time, rune font without macrons, book animals.

## Flights and nights: requests from the catalogue chat

`catalogo/PROPOSTA-VOLI-E-NOTTI.md`, section 10. Daniele has already decided the five points of its section 9: do not ask again. The catalogue data is online since 24 December 2026 (see `STATO-CATALOGO.md`), the app does not use it yet, except that far destinations ask for the arrival day. The app chat suggested building the rest after the test with friends and before the AI, in a new chat; Daniele has not answered yet. Start with landing and take-off, then where to sleep, then `variants`. `partenza()` in `componi.js` always says one or two days before, like New Zealand's `leave_before`: read that key when a destination has another value.

## Requests to the other chat

None. The cost per day is still missing on every route except southern Albania, so the proposals show "da calcolare": the catalogue chat already looked, and it needs figures from Daniele.
