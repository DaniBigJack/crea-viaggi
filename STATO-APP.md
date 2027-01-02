# State of the app

Owner: the app chat. Update it before every publication: short and true. Rules: `LAVORO.md`.

| File | For what |
|---|---|
| this one | What is online, what is off, what waits for Daniele, where to look when something breaks |
| `APP-COME-FUNZIONA.md` | How each part works, one chapter each. Open only the one you need |
| `stato/app-storia.md` | Every change, with why and the measurements. Search it, never read it all |
| `TRASLOCO.md` | Moving to another address, and the pages for Google. Not needed before Daniele buys their own name |
| `COSTI.md` | The cost per day: method and prices |
| `BOOKING.md` | The Booking.com button, switched off: how to switch it on, what Stay22 asks, the draft of the privacy words |

## In one minute

A static site, no framework: HTML, CSS and JavaScript, published by GitHub Pages at every push to `main`. Six questions, up to five trips from the catalogue, a date, and the trip becomes an app with its own link. Everything is calculated on the phone. The database (Firestore) holds only which route, the date and the answers. `strumenti/build.ps1` writes the generated files (`sw.js`, `catalogo/sommario.json`).

**Online:** everything in `APP-COME-FUNZIONA.md`, unless it says "switched off".

**Ready and switched off:**

| What | Switch | Waits for |
|---|---|---|
| «Su misura»: one or two places of a trip swapped for others, chosen by tapping what people like | `SU_MISURA` in `config.js` (`'regole'` = free, without AI; an address = the AI) | More spare places in the catalogue, then Daniele. `servizio/README.md`, chapter 1 |
| Links with a commission (car, tickets, eSIM) | rows of `PARTNER` in `config.js` | Daniele: "leave out the booking links for now". Chapter 12 |
| "Vedi su Booking.com", below Google Hotels, with a commission (Stay22) | row `booking` of `PARTNER` in `config.js`: `attivo` and `numero` | An address that is not GitHub Pages, the lawyer, Daniele's account. Three steps in `BOOKING.md` |
| Pages for Google | `pagine` in `strumenti/sito.json` | Daniele's own name, bought when the app is finished. `TRASLOCO.md` |
| Moving to another address | `SITO_NUOVO` in the settings of GitHub | Daniele's own name, bought when the app is finished. `TRASLOCO.md` |

**The AI (phase 4), started on 25 December 2026, built and switched off.** The AI writes nothing: it only says which of the swaps that `scambi.js` has already checked suit people best; without it the app chooses with a simple rule. What it can add today is very little: only 16 ready places of the catalogue are in no route; 3 trips of 61 have a swap and 1 shows the button today (measured again on 25 December, after the rules on the rainy-day plan, the day titles and trips without a car). With a perfect spare place next to every stop, 79 stops of 711 could change (55 under the first rules), 38 if the new place shares no word with the day's title. Nothing is bought and no account exists.

Who decides what comes next: the overview chat, in the mailbox (`LAVORO.md`). Daniele gave this chat permission to publish by itself when all the checks pass.

## What only Daniele can do

1. **The address:** decided on 25 December 2026: Daniele buys their own name when the app is finished, so there is nothing to ask now and no step in between. It must be before the app sells trips or earns commissions, because the rules of GitHub Pages do not allow that. That day: which name, the steps marked D in `TRASLOCO.md`, a yes to "Firebase" in place of "GitHub" on the privacy page, the pages for Google (one more privacy sentence, whether to say how the texts were made, Search Console).
2. **A lawyer:** the open points of the privacy page (chapter 11), and the commissions before any partner: the words and the five questions are in `BOOKING.md`.
3. **A real iPhone** (since 26 December 2026 the chat that built «Siamo in ritardo» has a private page for this, with nine steps of a minute; the answers come back there. It also covers «Siamo in ritardo», the shared expenses, the souvenir picture and the saved trips): the PDF with "Salva o manda", the interactive map, larger text, VoiceOver, the calendar file, the music of the book, the icon on the Home screen, `?daniele`. If someone in the group has an old one (iOS 15 or 16): colours right and titles bold.
4. **Real quotes:** a car left in another town (Stavanger or Bergen to Ålesund, Christchurch to Queenstown); what the car and the rooms cost on their trips to Norway, Croatia and Iceland; for how many people the 72 euros of Albania were; the car class of `is-selvaggia`.
5. **Firebase:** check that the TTL policy is active (collection group `viaggi`, field `scade`). No trip expires before December 2027. On the same page add a second one: collection group `prove`, field `quando`. It removes the creator's key if a change was interrupted halfway (chapter 9). Not urgent: nobody can read it.
6. **WhatsApp:** delete each chat that came from the app 12 months after its last message, as the privacy page says.
7. Which places they have visited, and their tips: ask, never guess. For the 29 places marked `visited` in Croatia and Iceland, the chat that built the saved hotels made a private page with a question for each (25 December 2026): Daniele fills it in when they have time, and then sees the texts before they go online.
8. **«Su misura», when there are spare places:** decide whether to switch it on free (`'regole'`) or with the AI. For the AI: an Anthropic account, 5 dollars of credit without automatic top-up, a small function on Google Cloud; then yes to the new database rules and privacy words. Steps in `servizio/README.md`.
9. **«Cambia qualcosa»** is on for everybody. Look at the free daily amount in the Cloudflare console now and then (Workers AI, neurons): when it ends, the app goes back to simple words until midnight UTC. If an answer looks wrong, write down the sentence and the trip. To switch it off: `MODIFICHE = false` in `config.js`; only the AI: `PAROLE_AI = ''`. **«Cambia i giorni»** in a trip already created is on too: `CAMBIA_CREATI = false` switches it off, and trips already changed still open.

## If something is broken

Write down the link, the phone and what is on the screen. Then run the tests of the row: most faults show there. In the browser of a computer, the console says at once if the page asks for something it may not (chapter 10).

| What people see | Where | Test | Chapter |
|---|---|---|---|
| The first page or a question does not open, or a trip on the list | `crea.js`, `scena.js`, `loader.js` | `prova-pagine` | 1 |
| Wrong or missing proposals, "nessun viaggio" | `abbina.js`, `matching` in `catalogo/regole.json` | `prova-abbina` | 1 |
| «Cambia qualcosa»: a strange change, a false sentence, nothing found | `modifiche.js`, `controlla.js`; the box is `cambia.js`; in a created trip `giorni.js` | `prova-modifiche`, `prova-giorni`, `prova-pagine 'ambia'`, `prova-pagine 'già creato'` | 1 |
| Wishes («Che cosa ti piace?»): a trip says it has the sea and has not, or the other way round | `GENERI`, `voglia()` in `abbina.js`; the category in the catalogue | `prova-voglie`, `prova-pagine 'desideri'` | 1 |
| «Raccontaci il viaggio»: a sentence read badly, a wrong answer on the page to check | `racconto.js` (reading), `verifica.js` (page), `servizio/parole/worker.js` (AI) | `prova-racconto`, `prova-contrari`, `prova-pagine 'Racconta'`, `prova-servizio` | 1 |
| «Che cosa cambieresti?»: a sentence changes the wrong thing, a place left out comes back | `ritocchi.js` (reading, `chiedere()` for the AI), `cambia()` in `crea.js`, `lascia()` in `abbina.js`, `servizio/parole/worker.js` (AI) | `prova-ritocchi`, `prova-servizio`, `prova-pagine 'cambieresti'` | 1 |
| A trip from a link does not open | `loader.js` (the messages), `database.js`, `viaggi.js`; the route in the catalogue | `prova-pagine`, `prova-vecchi` | 3, 9 |
| "Non riesco…" when a trip is created | `database.js`, the rules in the console, the date of the phone | `prova-regole` | 9 |
| Wrong day, place or bed | the catalogue first (`percorsi.json`, `blocchi.json`), then `componi.js` | `prova-componi` | 3 |
| Wrong with flight times, or "i voli non vanno bene" | `voli.js` | `prova-voli '^xx-'` | 4 |
| Wrong on a closing day, a holiday or in another time zone | `riordina()` and `fuso()` in `voli.js`, `periodi()` in `componi.js` | `prova-voli`, `prova-componi` | 5 |
| Programma, Mappa, Scopri, Giochi, Info, SOS | `app.js`, `app.css` | `prova-pagine` | 6, 7 |
| The drawn map: a name missing, a stop outside | `cartina.js`, `mappa.js` of the destination | `prova-pagine`, `prova-componi` | 18 |
| A saved hotel missing, or "Naviga" goes to the wrong place | `alloggi.js`; Safari may have deleted it, or it was saved in Safari and not in the icon | `prova-componi`, `prova-pagine alloggio` | 8 |
| A note missing, or in the wrong day | `note.js`; Safari may have deleted it, or it was saved in Safari and not in the icon | `prova-componi`, `prova-pagine nota` | 6 |
| "Siamo in ritardo" says something wrong, or the button is missing | `ritardo.js`, `ritardoSheet()` in `app.js`; the hours (`open`) and `tempi.json` of the place; the button needs one opening with a network | `prova-ritardo`, `prova-pagine 'Siamo in ritardo'` | 7 |
| «Abbiamo tempo» offers a wrong place, or the button is missing | `tempo.js`, `tempoSheet()` in `app.js`; `open`, `car_free` and `tempi.json` of the place; the button is there only when something fits | `prova-tempo`, `prova-pagine 'Abbiamo tempo'` | 7 |
| «Chiedi al viaggio» answers something else, or says that the trip does not know | the line is missing in the catalogue, or `TEMI`, `GRUPPI`, `pronte()` in `domande.js`. Correct in general, never for one sentence only | `prova-domande`, `prova-pagine 'Chiedi al viaggio'` | 7 |
| «Com'è andata?» or «Qualcosa è cambiato?»: an answer lost, a wrong message, no button | `andata.js`, `andataSheet()` and `cambiatoSheet()` in `app.js`; no button = the number is missing (`pubblico/contatto`) | `prova-andata`, `prova-pagine 'andata'`, `prova-pagine 'Qualcosa è cambiato'`, `prova-privacy` | 6 |
| «I tuoi viaggi»: the list does not open, a trip does not go away or comes back | `miei()`, `toglieMio()` in `crea.js`; `dimentica()` in `viaggi.js` | `prova-pagine 'tuoi viaggi'` | 1 |
| Saved trips: a heart that does not stay, a list or an answer that does not open | `salvati.js`, "messi da parte" in `crea.js`; Safari may have deleted them, or a chat cut the link | `prova-salvati`, `prova-pagine 'Messi da parte'` | 1 |
| Shared expenses: wrong accounts, or two phones that disagree | `spese.js`, the sheets in `app.js`; perhaps a message not opened by everybody | `prova-spese`, `prova-pagine spese` | 6 |
| A ticket without its file, or a file that does not open | `biglietti.js`, `Viaggi.deposito()`; the browser may have thrown it away, or it was saved in Safari and not in the icon | `prova-biglietti`, `prova-pagine biglietto` | 6 |
| Diary: a page or a photo lost, a booklet that is not made | `diario.js`, `creaDiario()` in `pdf.js`, `Viaggi.deposito()`; the first time the booklet needs the connection | `prova-diario`, `prova-pagine 'diario con'`, `prova-privacy` | 6 |
| Suitcase: two phones with different lists | `valigia.js`; perhaps a message not opened by everybody | `prova-valigia`, `prova-pagine valigia` | 6 |
| «Ascolta» is not there, or reads badly | `voce.js`; the phone has no voice of its own for that language | `prova-voce`, `prova-pagine Ascolta` | 6 |
| Ticks or stamps lost | `archivio.js`, `riporta()` in `viaggi.js` | `prova-componi` | 6 |
| Weather | `app.js`; the service is `api.met.no` | `prova-pagine` | 7 |
| The interactive map | `app.js`, `vendor/maplibre…`; the service is `tiles.openfreemap.org`. Without it the drawn map stays | `prova-pagine` | 6 |
| Hotel or flight search opens empty | `PARTNER` in `config.js`: Google may have changed the address | `prova-componi`, `prova-pagine Booking` | 12 |
| The price per day | `costi.js`, the prices in the catalogue | `prova-costi` | 13 |
| A photo missing or heavy | `foto/`, `strumenti/foto-leggere.py`, `Foto` in `loader.js` | `prova-pagine` | 14 |
| An old version stays on the phone, or nothing without a network | `strumenti/sw-modello.js`, `pwa.js` | `prova-pagine`, `prova-componi` | 15 |
| The book, its music, the backgrounds | `esperimenti.js`, `esperimenti.css`, `libro.json` | `prova-pagine` | 16 |
| The souvenir picture | `ricordo.js`, `ricordoSheet()` in `app.js`, `Cartina.tela()` in `cartina.js` | `prova-pagine ricordo`, `prova-componi` | 6 |
| The PDF or the calendar file | `pdf.js`, `calendarExport()` in `app.js` | `prova-pagine` (text off the page or touching, dates of the events), the looks by eye | 17 |
| Something leaves the phone that should not, or stays after "Togli" | `loader.js`, `viaggi.js`, `app.js`; the words in `privacy.js` | `prova-privacy` | 9, 10, 11 |
| "Chiedi a Daniele" is not there | the number in Firestore, `pubblico/contatto` | | 6 |
| `?daniele` | `daniele.js`, the security rule in `index.html` | by hand | 9, 10 |

**To go back in a hurry:** `git revert <commit>`, build, push. Never force. Phones update by themselves within minutes of the next opening.

## To try and to publish

The steps are in `LAVORO.md`. For this app:

- **See it:** any static server in the folder (`python3 -m http.server 8766`, or `strumenti/server.ps1`), then `http://localhost:8766/`. The example is `?t=albania-sud`. A trip without the database: `?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5` (destination, route, date, answers).
- **Tests:** `node strumenti/prove.js` runs them all, and prints only what fails. While working, only the ones of the table above: `node strumenti/prove.js abbina pagine`. One alone, with every line: `node strumenti/prova-abbina.js`. `prova-pagine.js alloggio` opens only the pages with that word in the title, `prova-voli.js '^is-'` and `prova-componi.js '^is-'` only those routes: for working, not for publishing. `pagine`, `google`, `trasloco` and `privacy` need Playwright. `trasloco` sees only files that git knows: `git add` a new one first. `regole` is not in `prove.js`: only when the database rules change (chapter 9).
- `MOTORE=webkit node strumenti/prova-pagine.js` runs the same pages in Safari's engine: worth it after a change of look or of the way files load (`APP-COME-FUNZIONA.md`, chapter 14).
- In a cloud chat Playwright cannot download its WebKit. There `strumenti/giro-webkit.js` walks through the app in Safari's engine with WebKitGTK (half a minute; the first lines of the file say how).
- `prova-componi` and `prova-voli` have a speed check. It counts the processor's time, so it holds with all tests at once: a failure is real.
- Look at what you changed at 390 x 844, 320 and 1440 px, light and dark.

## Traps

- **A new outside service** goes in the security rule of `index.html`, on the privacy page and in `SERVIZI` of `prova-privacy.js`, in the same commit.
- **No `<script>` with text and no `onclick`** in the HTML: they do not run.
- **A route, variant or destination is never deleted:** `"retired": true`. People have trips on it.
- **The code of a trip is the trip:** never in a log, a calendar, an address sent to others. No `og:url`, no `canonical`.
- **Never** set a custom domain in GitHub Pages, rename, hide or delete this repository: phones would stay on an old copy for ever.
- Photos through `Foto.url()` or `imgURL()`; white words on them in `.vtx`, `.ptx`, `.sctx` or `.scritta`.
- A new file that a page needs: one of the lists of `avvio.js`, and `CORE` in `strumenti/sw-modello.js`.
- `config.js`, `partner.js` and the texts are public. No numbers of clients, no keys, **never Daniele's home address**.
- Never change the repository `DaniBigJack/Viaggi`: it is another app, on the same address.

## Not tried

A real iPhone (list above, 4). Tickets and diary (a HEIC photo, opening a PDF from the icon, sending files) and «Ascolta» on any real phone: tried only in Chromium, the voices with a fake one. The poster of a trip (31 December 2026) on real paper, and saved or sent from a real phone. The shorter form with a trip really created on the published site. `?daniele` on a phone, and its sign-in with the real Google after the security rule of 24 December 2026. The build in Windows PowerShell 5.1 after the cost per day. The real Firebase Hosting. What Google shows from the search links, from a cloud chat.

## Requests to the catalogue chat

- **Found while writing the test questions of «Chiedi al viaggio»** (30 December 2026). Read again in the catalogue, true:
  - `lk-treno-e-leopardi`, `plan_b` of day 5: the safari moved to dawn (jeep at 5:00) does not fit with day 6, which leaves at 7:00 for the 10:35 train. The 14:50 train could.
  - `nz-stelle`: `open` and the hour in the route are always 22:00, but its own `warning` says that in winter it is much earlier. A July trip shows a wrong hour.
  - `eg-feluca` says that without wind the boatman rows; `plan_b` of `eg-luxor-assuan` (day 6) and `eg-nilo-lento` (day 9) says that the boat does not go.
  - Reported by that chat, not read again: power plugs are missing in 21 destinations of 26 and tips in 23, and people ask for both; no price for the car park at Chichén Itzá, the Flybus from Keflavík and the taxi from Marrakech airport; the Tromsø Flybussen price is from January 2025.
- **Ideas for new keys, to be decided, nothing waits for them** (28 December 2026, «Da ricontrollare»): on a ride, until when its timetable is valid; on a place, whether it has real opening hours (now the app guesses it from the notes when entry is free); on a price, that it is weak (now only in `strumenti/prezzi.json`); `sources` and `checked_at` for `sleep` and `driving`. An official page is among the sources of 169 places of 528 and 24 rides of 163: adding one where it exists helps at once.
- **Days of a published route are now found by their number** (26 December 2026, for «Cambia qualcosa»): a trip can have day 4 of another route. So do not reorder the days of a published route, and do not change where a day begins or ends: make a new route and retire the old one. `prova-vecchi` says NO if a changed trip would sleep elsewhere. What gives more changes: more routes that share beds in the same months. Today a wish works in 73% of the routes for a day less, 50% for a day more, 45% for less driving, 33 to 35% for spending less, nature, towns and history, and 14 to 18% for sea and walks (one month for each route).
- **Spare places, for «Su misura»** (25 December 2026): the app has almost nothing to swap, because few ready places are in no route. What helps: in a bed that routes already use, a few more places of another kind (nature, sea, towns, history, walks) than the ones there, visited by day, no longer than them by more than half an hour, no more than 15 euros dearer, close by, without booking or closing days. Start with the destinations chosen most. Two keys the app already reads would help, proposed to the catalogue chat on 25 December and not yet in the format: on a day, `swappable: ["block-id"]` = the stops of that day that can change without making its title or `plan_b` wrong (without it the app guesses from the words and keeps more than needed); on a block, `car_free: true` = reachable without a car from its base, within the minutes in `tempi.json` (without it, trips without a car are only offered places that a route without a car already visits from there). Stops without `at` can never change (8 of the 20 in Croatia).
- `mx-bacalar` has the category `mare`, but its own text says it is a freshwater lagoon (28 December 2026). The app leaves it out of the sea by its name (`DOLCE` in `abbina.js`): with another category (`lago`) that line can go.
- `is-ring-road`, day 1: with Víðgelmir it drives more than 4 hours from Keflavík, and on a landing day the app allows 3, so with flight times the cave is always left out. A shorter day 1, or the cave elsewhere, if you see a way.
- **After new or changed photos:** `python strumenti/foto-leggere.py`, then `build.ps1`, and publish `foto/` too.
- `every_min` on a ride, minutes between two rides (proposed to the overview chat on 25 December 2026, the app already reads it): waiting for the format and the validator.
- **`early_visits` on a route** (mailbox message 61): the app reads it since 25 December 2026; the format, the validator and the data are still to come. Tried that day with the places in the catalogue: of 47 routes and variants with nothing written on day 1, 5 would show a visit at once (`no-lofoten-dieci`, `no-grande-nord`, `no-tromso-senja`, `mx-giro-dei-maya`, `mx-valladolid-e-cenote`), 4 more only need `car_free: true` on a place (`jp-neve-terme-castelli`, `es-bus-sud`, `es-bus-isola`, `fi-grande-nord`), the others need a new free place close to the first bed. Winter Tromsø needs one with fixed hours, because `open: "light"` never opens in the polar night; `es-bus-nord` needs one reached from La Laguna.
- In `FORMATO.md`, "Flights", line "Return": a visit can also move to the first day, when they land early. `car_free` counts there too, not only for «Su misura».
- How to get to Jørpeland from Stavanger without a car: the only bed near an airport that `to_town` does not reach.
- An optional `name` in a variant, for routes whose name says the direction. The app already reads it.
- `lapponia-finlandese`, suitcase: "Costume" speaks of the smoke sauna of Kiilopää, where no trip online goes yet: `blocks` would show it only when one does.

## Speed, measured on 25 December 2026

Phone screen, processor 4 times slower, network 1.6 Mbps and 150 ms, 15 destinations: first question after 2.0 s, a tap on an answer 0.1-0.2 s, the page of a trip 0.9 s, a trip opened for the first time 2.9 s. A saved trip with a weak signal: 2.8 s (was 7.9).

- **What grows with each destination:** only `catalogo/sommario.json`, about 1.6 KB to download each (16 destinations: 150 KB, 26 compressed). With the catalogue copied 12 times (180 destinations, no network limit) a tap still takes 0.1 s and the slowest calculation 0.4 s. At about 100 destinations the file costs 1 s on a slow network: then split it (first what the questions need).
- **The limit that comes first is not speed:** the site holds about 8 MB of photos for each destination (`catalogo/*/img` and `foto/`), and GitHub Pages allows 1 GB: about 100 destinations. Told to the catalogue chat.

## Last changes

The full history, with the measurements, is in `stato/app-storia.md`: search it, do not read it all. Before each publication add the new entry at the top **there**, and here change only the lines that are no longer true. Here: one line each, the last five at most.

- 2 January 2027: the diary, with own photos and a booklet in PDF.
- 2 January 2027: tickets with photo and PDF, own things and who brings what in the suitcase, expenses for who travels alone and how much is left, «Ascolta». Why these: `stato/confronto.md`.
- 31 December 2026: a new look on every page, with the road of the trip drawn from its real places; the rules are in `stato/design.md`. A shorter form (only the day is needed), a poster to send or print, a link that says how many people.
- 31 December 2026: **each page asks first for what it needs** (`avvio.js`): title of the first page after 0.6 s, first question 1.9 (was 2.8). In a trip the book comes after the days: a trip after 2.9 (was 3.6), a friend's link 3.1 (was 5.1).
- 1 January 2027: every trip has badges to take.
- 1 January 2027: who searches a place sees first the trips that pass there.
- 1 January 2027: «Raccontaci» and the search know the famous names (Plitvice, Bled, Lofoten, Oporto), and the three Baltic countries one by one.
- 1 January 2027: Mappa shows only the road of the day, the passport opens in Giochi.
- 1 January 2027: short trips no longer start from a ten-hour flight, and the cards say how long it is.
- 1 January 2027: cards of the proposals, lighter photos and shorter words.
- 1 January 2027: before leaving, what to book first and the day one leaves Italy; the evening before is not day 1 yet.
- 2 January 2027: «Cambia qualcosa» can take away a hotel change, and understands «più castelli», «paesini», «niente notti in treno».
- 1 January 2027: «Cambia qualcosa» offers only what works, and a place can be taken out.
- 1 January 2027: during the trip, trouble gets the numbers first, and the ride of now reads better.
- 31 December 2026: the page of a trip opens on a day with a photo, and warnings stay inside the days.
- 31 December 2026: the sentence reaches the proposals: a zone ("in Asia"), prices for how many people are, a place named and not proposed.
- 31 December 2026: text at 200%, keyboard, words for screen readers; the photos of the first page can be stopped.
- 31 December 2026: «Chiedi al viaggio» when the day goes wrong: the plan B only if it is about that, «Siamo in ritardo» for who is tired or missed a train. On sentences never seen before there was no gain: more rules written by us teach little now, real sentences are needed.
- 30 December 2026: a round of polish on every page: the days higher up in Programma, "Scegli la data" always in reach, a search in «Tutte le mete», rows of buttons that follow the page in Scopri and Info, sections in the header on a computer.
- 30 December 2026: five trips instead of three, nearly always in five different places; eight more tastes (animals, spas, boat trips…); «I tuoi viaggi» closes and each trip can be taken away; «Che cosa cambieresti?» under the trips; the button «Pianifica».
