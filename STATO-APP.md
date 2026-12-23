# State of the app

Owner: the app chat. Update it before every publication. Rules: `LAVORO.md`.

## Phases

| Phase | What | State |
|---|---|---|
| 0 | The trip app, with southern Albania as example | Online |
| 1 | Catalogue format and validator | Online, now format 2 |
| 2 | Six questions, up to three proposals, no AI | Online |
| 3, part 1 | A proposal and a date become a complete trip, with a link | Online |
| 3, part 2 | Database: private links | Online. Small things left, below |
| 4 | AI, with cost limits | **Next.** Scope in the brief (Daniele has it, not in the repository) |
| 5 | Privacy page and final security check | To do |

## How it works

Static site, no framework. `build.ps1` only writes the generated files.

- `loader.js`: theme, then what the address asks for. Nothing = questions; `?v=<code>` = a created trip; `?t=albania-sud` = the example; `?daniele` = Daniele's page.
- `abbina.js`: from six answers to proposals. Calculations only. Reads only `catalogo/sommario.json`, so the app opens fast with any number of destinations.
- `crea.js`: questions, proposals, preview, "Quando parti?", "I tuoi viaggi".
- `database.js`: created trips in Firestore, through its web service (no library). `config.js`: which Firebase project (public values).
- `viaggi.js`: the old address (`destination.route.date.answers`), the list on this phone, the offline copy.
- `daniele.js`: the created trips, for Daniele only, after Google sign-in. The only page that loads the Firebase library (`vendor/firebase-*`).
- `componi.js`: builds the whole trip from the catalogue, on the phone, without AI. Only that destination is read.
- `app.js`: the five screens. `archivio.js`: what the person does, only on their phone. `art.js`: drawings. `esperimenti.js` and `.css`: story book.
- `pwa.js`, `strumenti/sw-modello.js`: install, offline, updates. Cache names start with `creaviaggi-`, because another app on the same site deletes those that start with `viaggi-`.
- `strumenti/prova-abbina.js`: the cases with one exact answer run only on Albania, Croatia and Iceland, so a new destination cannot break them. The general rules run on the whole catalogue.

## Phase 3, part 2: how the database works

- A trip is one document, `viaggi/<code>`: destination, route, date, six answers, created, last opened, expiry, and the hash of the creator's key. Nothing about the person. Days and texts still come from the catalogue.
- The code is 22 random characters and is the link: `?v=<code>`. The creator also has `?v=<code>#creatore=<key>`: only the key can delete the trip for everyone. The key stays on their phone, the database has only its hash. If it is lost, Daniele can delete the trip from `?daniele`.
- Deleting: the trip is emptied with the key, then removed. Other phones drop their copy the next time they open it online.
- Opening moves the expiry to 12 months later, at most once a day. After it the rules refuse to read the trip; Google removes it (TTL policy on `scade`).
- A trip already opened on a phone opens without the database. Only a clear "document not found" deletes the copy, never an error.
- **Old links** (with dots) never touch the database. They keep working, cannot be deleted for everyone, and Daniele does not see them. New trips no longer use them.
- Daniele is whoever has a document in `organizzatori` named with their user code. It is created by hand in the console; no name or email is in the code.
- Rules: `strumenti/regole-database.rules`. Change them there, test, then paste them in the console. Tests, from `strumenti` (needs Java 21): `npx firebase-tools@15 emulators:exec --only firestore --project demo-crea "node prova-regole.js"`. Version 16 needs Java 25.

Decided with Daniele (December 2026): pay-as-you-go plan, a few cents a month at most, because automatic deletion needs it. Firestore has no spending cap: a budget alert only sends an email.

### Set up in Firebase

Project `trip-planner-dani`, Blaze plan, on Daniele's Google account, separate from the other app. Firestore Standard in `europe-west8`, rules published, Google sign-in on, `danibigjack.github.io` authorised. Its values are in `config.js`: Daniele agreed to have them in the public repository (23 December 2026). They are public by design; no other key may go there. Creating, opening and deleting, and the refusals, were tried on the real database.

Still to do:

1. Daniele opens `?daniele`, signs in, and creates the document in `organizzatori` with the code shown there. Until then the page shows no trips.
2. TTL policy: collection group `viaggi`, field `scade`, offset 0. Daniele was creating it on 23 December 2026: check that it is active. No trip expires before 12 months.
3. Limit the web key to the site address (and to the project's `firebaseapp.com` address, which the sign-in window uses).

## Not tested

- A real iPhone (Safari), and the interactive map there.
- The real Google sign-in window of `?daniele`: tried only on the emulator, because a cloud chat cannot reach it.

## Known points

- The app already shows `tip`, `guide`, `pickup` and `entry`, but no real entry has them yet: look at the first ones. `tested` on a route is not shown.
- For phase 5: fonts come from Google, the map from OpenFreeMap, created trips are in Firestore (Google, Milan). All must be on the privacy page. Scheduled backups are on in Firestore (billed, with no free amount): a deleted trip stays in them until they expire, 14 weeks at most. Look at the retention in the Google Cloud console (Databases, Scheduled backups, Edit settings), then say it on that page or turn them off. What the app says today about deleting is still true: the link stops for everyone.
- For phase 5: anyone can create trips, so someone could fill the database with fake ones. The rules keep each one tiny and well formed; App Check would stop scripts, but it adds Google reCAPTCHA.
- On the very first visit the page reloads once, when the service worker takes over (`pwa.js`). A tap in that instant is lost. Harmless, but not nice.

## Requests to the other chat

None.
