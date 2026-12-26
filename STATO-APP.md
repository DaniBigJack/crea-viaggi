# State of the app

Owner: the app chat. Update it before every publication: short and true. Rules: `LAVORO.md`.

| File | For what |
|---|---|
| this one | What is online, what is off, what waits for Daniele, where to look when something breaks |
| `APP-COME-FUNZIONA.md` | How each part works, one chapter each. Open only the one you need |
| `TRASLOCO.md` | Moving to another address, and the pages for Google. Not needed before Daniele buys their own name |
| `COSTI.md` | The cost per day: method and prices |
| `BOOKING.md` | The Booking.com button, switched off: how to switch it on, what Stay22 asks, the draft of the privacy words |

## In one minute

A static site, no framework: HTML, CSS and JavaScript, published by GitHub Pages at every push to `main`. Six questions, up to three trips from the catalogue, a date, and the trip becomes an app with its own link. Everything is calculated on the phone. The database (Firestore) holds only which route, the date and the answers. `strumenti/build.ps1` writes the generated files (`sw.js`, `catalogo/sommario.json`).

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
3. **A real iPhone:** the PDF with "Salva o manda", the interactive map, larger text, VoiceOver, the calendar file, the music of the book, `?daniele`.
4. **Real quotes:** a car left in another town (Stavanger or Bergen to Ålesund, Christchurch to Queenstown); what the car and the rooms cost on their trips to Norway, Croatia and Iceland; for how many people the 72 euros of Albania were; the car class of `is-selvaggia`.
5. **Firebase:** check that the TTL policy is active (collection group `viaggi`, field `scade`). No trip expires before December 2027.
6. **WhatsApp:** delete each chat that came from the app 12 months after its last message, as the privacy page says.
7. Which places they have visited, and their tips: ask, never guess. For the 29 places marked `visited` in Croatia and Iceland, the chat that built the saved hotels made a private page with a question for each (25 December 2026): Daniele fills it in when they have time, and then sees the texts before they go online.
8. **«Su misura», when there are spare places:** decide whether to switch it on free (`'regole'`) or with the AI. For the AI: an Anthropic account, 5 dollars of credit without automatic top-up, a small function on Google Cloud; then yes to the new database rules and privacy words. Steps in `servizio/README.md`.

## If something is broken

Write down the link, the phone and what is on the screen. Then run the tests of the row: most faults show there. In the browser of a computer, the console says at once if the page asks for something it may not (chapter 10).

| What people see | Where | Test | Chapter |
|---|---|---|---|
| The first page or a question does not open, or a trip on the list | `crea.js`, `scena.js`, `loader.js` | `prova-pagine` | 1 |
| Wrong or missing proposals, "nessun viaggio" | `abbina.js`, `matching` in `catalogo/regole.json` | `prova-abbina` | 1 |
| A trip from a link does not open | `loader.js` (the messages), `database.js`, `viaggi.js`; the route in the catalogue | `prova-pagine`, `prova-vecchi` | 3, 9 |
| "Non riesco…" when a trip is created | `database.js`, the rules in the console, the date of the phone | `prova-regole` | 9 |
| Wrong day, place or bed | the catalogue first (`percorsi.json`, `blocchi.json`), then `componi.js` | `prova-componi` | 3 |
| Wrong with flight times, or "i voli non vanno bene" | `voli.js` | `prova-voli '^xx-'` | 4 |
| Wrong on a closing day, a holiday or in another time zone | `riordina()` and `fuso()` in `voli.js`, `periodi()` in `componi.js` | `prova-voli`, `prova-componi` | 5 |
| Programma, Mappa, Scopri, Giochi, Info, SOS | `app.js`, `app.css` | `prova-pagine` | 6, 7 |
| The drawn map: a name missing, a stop outside | `cartina.js`, `mappa.js` of the destination | `prova-pagine`, `prova-componi` | 18 |
| A saved hotel missing, or "Naviga" goes to the wrong place | `alloggi.js`; Safari may have deleted it, or it was saved in Safari and not in the icon | `prova-componi`, `prova-pagine alloggio` | 8 |
| A note missing, or in the wrong day | `note.js`; Safari may have deleted it, or it was saved in Safari and not in the icon | `prova-componi`, `prova-pagine nota` | 6 |
| Ticks or stamps lost | `archivio.js`, `riporta()` in `viaggi.js` | `prova-componi` | 6 |
| Weather | `app.js`; the service is `api.met.no` | `prova-pagine` | 7 |
| The interactive map | `app.js`, `vendor/maplibre…`; the service is `tiles.openfreemap.org`. Without it the drawn map stays | `prova-pagine` | 6 |
| Hotel or flight search opens empty | `PARTNER` in `config.js`: Google may have changed the address | `prova-componi`, `prova-pagine Booking` | 12 |
| The price per day | `costi.js`, the prices in the catalogue | `prova-costi` | 13 |
| A photo missing or heavy | `foto/`, `strumenti/foto-leggere.py`, `Foto` in `loader.js` | `prova-pagine` | 14 |
| An old version stays on the phone, or nothing without a network | `strumenti/sw-modello.js`, `pwa.js` | `prova-pagine`, `prova-componi` | 15 |
| The book, its music, the backgrounds | `esperimenti.js`, `esperimenti.css`, `libro.json` | `prova-pagine` | 16 |
| The PDF or the calendar file | `pdf.js`, `calendarExport()` in `app.js` | `prova-pagine` (text off the page or touching, dates of the events), the looks by eye | 17 |
| "Chiedi a Daniele" is not there | the number in Firestore, `pubblico/contatto` | | 6 |
| `?daniele` | `daniele.js`, the security rule in `index.html` | by hand | 9, 10 |

**To go back in a hurry:** `git revert <commit>`, build, push. Never force. Phones update by themselves within minutes of the next opening.

## To try and to publish

The steps are in `LAVORO.md`. For this app:

- **See it:** any static server in the folder (`python3 -m http.server 8766`, or `strumenti/server.ps1`), then `http://localhost:8766/`. The example is `?t=albania-sud`. A trip without the database: `?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5` (destination, route, date, answers).
- **Tests** (`node strumenti/prova-….js`, all with exit code 1 when something fails): `abbina`, `costi`, `vecchi`, `scambi` a few seconds each; `componi` about a minute; `voli` some minutes, so in parts at the same time (the text after the name says which routes: `'^(al|hr|is|tr)-'`, `'^(ma|cr|gr|th)-'`, `'^(nz|jp|es)-'`, `'^(fi-|no-(lofoten|grande-nord|tromso))'`, `'^(mx-|pl-|no-(?!lofoten|grande-nord|tromso))'`; a new destination must be in one of them). `pagine`, `google` and `trasloco` need Playwright, half a minute each (`prova-pagine.js alloggio` opens only the pages with that word in the title: for working, not for publishing). `trasloco` sees only files that git knows: `git add` a new one first. `regole` only when the database rules change (chapter 9).
- `prova-componi` and `prova-voli` have a speed check. It counts the processor's time, so it holds with all tests at once: a failure is real.
- Look at what you changed at 390 x 844, 320 and 1440 px, light and dark.

## Traps

- **A new outside service** goes in the security rule of `index.html` and on the privacy page, in the same commit.
- **No `<script>` with text and no `onclick`** in the HTML: they do not run.
- **A route, variant or destination is never deleted:** `"retired": true`. People have trips on it.
- **The code of a trip is the trip:** never in a log, a calendar, an address sent to others. No `og:url`, no `canonical`.
- **Never** set a custom domain in GitHub Pages, rename, hide or delete this repository: phones would stay on an old copy for ever.
- Photos through `Foto.url()` or `imgURL()`; white words on them in `.vtx`, `.ptx`, `.sctx` or `.scritta`.
- A new file that every page needs: the first list of `loader.js` and the `preload` lines of `index.html`.
- `config.js`, `partner.js` and the texts are public. No numbers of clients, no keys, **never Daniele's home address**.
- Never change the repository `DaniBigJack/Viaggi`: it is another app, on the same address.

## Not tried

A real iPhone (list above, 4). `?daniele` on a phone, and its sign-in with the real Google after the security rule of 24 December 2026. The build in Windows PowerShell 5.1 after the cost per day. The real Firebase Hosting. What Google shows from the search links, from a cloud chat.

## Requests to the catalogue chat

- **Places of the evening** (26 December 2026): the app is ready, the data come from Monday 28 December (mailbox messages 70 and 81). `th-chinatown` still has `open: "any"`, so with some flights it falls at 8 in the morning: with its real hours, for example `["17:00", "20:30"]`, it stays in the evening, and since today this no longer makes the app refuse early flights. `open: "dark"` (`APP-COME-FUNZIONA.md`, chapter 4) suits the places where people go alone and only the dark matters: `tr-yanartas` (written at 19:30, with the sun still up in June), `es-stelle`, `fi-lago-inari`. The format and the validator do not know `"dark"` yet.
- **Spare places, for «Su misura»** (25 December 2026): the app has almost nothing to swap, because few ready places are in no route. What helps: in a bed that routes already use, a few more places of another kind (nature, sea, towns, history, walks) than the ones there, visited by day, no longer than them by more than half an hour, no more than 15 euros dearer, close by, without booking or closing days. Start with the destinations chosen most. Two keys the app already reads would help, proposed to the catalogue chat on 25 December and not yet in the format: on a day, `swappable: ["block-id"]` = the stops of that day that can change without making its title or `plan_b` wrong (without it the app guesses from the words and keeps more than needed); on a block, `car_free: true` = reachable without a car from its base, within the minutes in `tempi.json` (without it, trips without a car are only offered places that a route without a car already visits from there). Stops without `at` can never change (8 of the 20 in Croatia).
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

- 26 December 2026: **an hour that changes on a date** (chapter 4, mailbox 69.1). The app reads `at_before`, in the shape proposed there: `"at": "07:56", "at_before": ["2027-03-15", "08:23"]`. Nothing in the catalogue uses it yet, and nothing changed on 12,096 answers. **For the catalogue chat, when the key goes in `FORMATO.md`, the validator and the data:** (1) it works on `link` and on `block`, and the checks on the order of the hours, `open` and `runs` are needed for both timetables; (2) tried on a copy with the real Thai hours, all tests pass: Kanchanaburi 07:45 then 07:55, back 14:43 then 15:13; Nam Tok 10:32 then 10:46, back 13:00 then 13:30; from Hua Hin 14:36 then 14:15; Sukhothai 08:23 then 07:56; night trains 19:50 then 19:30, and 19:31 then 19:29; (3) on the Nam Tok day the visit at 12:10 needs a second hour too: the new train arrives at 12:25; (4) the warnings of these trains must lose "Nella giornata è scritta l'ora più presto dei due orari" and the list of the two timetables, because the app says it now.
- 25 December 2026, night: **whole mixed trips, with saved hotels and notes** (chapter 8). Over 50,000 trips with night trains, closings and flight hours, changed after hotels and notes were saved on them. No hotel and no note was lost, every night is counted once. One fault, rare (about one case in a thousand, seen in 7 routes): late flights could give two days the same title ("Inari e dintorni" twice), and a note then went to the wrong day. Now `voli.js` never writes a title twice, and a note looks at the date too. On 12,096 answers nothing else changed. In `scambi.js` (switched off) the day after a night train is not offered for a swap.
- 25 December 2026, night: **buttons easier to tap during a trip**: SOS was 25 points high, "Naviga" and "Segna come visto" 32 and 34; now all take the finger on 44, and `prova-pagine` checks it. The names under the five icons are a little larger from 380 points of width. Contrast measured on 11 pages, light and dark: no text below 4.5 to 1.
- 25 December 2026, night: **the difficult things of a trip, tried together** (chapters 4 and 5): night trains, buses that run often, the light first visit, days that change place, closing days and flight hours, on every trip, at every hour, over 150,000 tries. Corrected: a day swapped for a closing could lose its visit to a late landing; a closed place could take room from an open one; one more night was offered for a place closed that day; a visit went between the two trains of a day out; evening visits went to 8 in the morning also with the evening free; some sentences named the wrong day or title, or a "domani" that was no longer the next day. **The advice on hours is now true for the two flights together:** in 90 of 493 cases it was not. Without flight hours the days of all trips are the same as before (13,804 compared).
- 25 December 2026, night: **the names of the rides read like Italian** (`conPrep()` in `abbina.js`): "dal molo di Sierpe", "al Tempio Bianco", not "da Molo di Sierpe" and "a Il Tempio Bianco"; the explanation after a comma is left out. A new place that starts with another common word (Rifugio, Ponte…) goes in `SENZA`. The PDF and the calendar file of all 77 trips were made and checked: no fault.
- 25 December 2026, night: **the app at night, during a trip** (chapter 6). At midnight "Oggi" and SOS jumped to the next day, so at 1 in the morning they showed the hotel of the next evening; with a landing at 2:30 the first day looked finished from the morning, and before a take-off at 2:00 the trip was "over". Now the day changes at 4, or when the flight has passed. With a night train the app says "In viaggio" for the night, and in the morning when it arrives. 12 new tests in `prova-pagine`.
- 25 December 2026, night: the box **"Avete preso i voli?"** in Programma has the flight search too, for everybody and not only for who created the trip. With the search only inside day 1, a trip just opened showed no "Cerca i voli" at all: the days are closed.
- 25 December 2026, night: **an honest price at first sight** (chapter 13, mailbox 62 and 68). The cost per day is rounded to 5 euros and not to 10, and the total is that figure times the days. What has no price is said next to the figure on the cards. A trip with something left out is compared with the budget by its exact cost: 11 trips change band, all upwards. On all 29,700 answers no one loses its only trip, and those without a trip go from 784 to 631.
- 25 December 2026, night: **a saved trip on a weak signal opens in under 3 seconds, not 8** (chapter 15). The two speed tests passed only when run alone because they counted the clock: they count the processor now.
- 25 December 2026, night: **the flight search is easier to find** (chapter 12): Daniele looked for it and did not see it. In the form its place is under the city also before one is chosen; in the trip it is on the first and the last day too, until the hours are written.
- 25 December 2026, night, the app tried again as a new customer: on Android the back button closes the open sheet (quiz, SOS, note, hotel) instead of leaving the page; a long trip name in the top bar goes on two lines instead of being cut; a ride and its way back are named once; under the days each photo author is named once, with the days; the month filter of "Tutte le mete" is a grid; one missing colon under "Sfondo".
- 25 December 2026, night: **night trains** (`overnight`, chapter 4), asked by the Thailand chat (mailbox message 65). The hours on board were counted as part of the day, so with a night train on day 2 no landing hour was accepted: 0 of 192 before, 192 of 192 now, tried on `claude/thailandia` with its first form (06a1488). A day that ends on a night train has no bed: the app no longer looks for one there, nor gives the day a title with it. No trip online today has a night train: 10,368 answers of the 72 routes and variants compared, none different. "Notti" at the top of the trip counts the nights on board too (12 days said 9 or 10 nights). `prova-pagine` no longer takes "notte in viaggio" for a town. It also opens a trip with a night on board where there is one. `th` is already in the groups of `prova-voli`.
- 25 December 2026, night: **why a new version sometimes did not start** (and `prova-trasloco` stalled). Not the test browser: it happens in Chrome with nothing attached. If `aggiorna` is sent at the very moment the new worker is ready, `skipWaiting()` sometimes never ends, and asking again does not help: 28 times of 52. Sent 0.3 seconds later or more: 0 of 48. Now `pwa.js` waits one second (`cambia()`): 0 of 50, in four ways. Phones get this with the next version, so that one can still wait until they open the app again.
- 25 December 2026, night: **personal notes in each day** (`note.js`, chapter 6), only on the phone, sent with "Manda" like the hotels. The privacy page says it, in three places. `trasloco.js` now carries texts up to 500 letters, not 200: a note must arrive whole.
- 25 December 2026, night: **the prices say the same thing everywhere** (chapter 13). The cost per day has always counted the optional visits, without saying it, while the preview wrote the tickets "senza le facoltative": 8 € in one place and 170 € in the other, in the Iceland ring road. It touched 35 trips of 69. The cards of the proposals now have the total for each person too.
- 25 December 2026, night: **Info has an index** (chapter 6): it was 7 to 10 screens long.
- 25 December 2026, night: **Daniele's tips have their own box** (chapter 6), in the day, in Scopri, in "Oggi" and in the PDF. Nothing to see yet: no place has a tip until Daniele writes them ("What only Daniele can do", 7).
- 25 December 2026, night: **"Il giorno 6 →" in Scopri goes to that very place of the day** (chapter 6). Before, it opened the top of the day, and half of the places were further down, some by two screens. "Back" returns to the point where one was, in every section: before, only sometimes.
- 25 December 2026, night: **who lands early and would have an empty first day gets one light visit** from the route's `early_visits` (chapter 4). No route has the key yet, so nothing changes for anybody: the answers to 6,885 pairs of flights on the real trips are the same as before.
- 25 December 2026, night: **the days have a real photo** in the list of the trip, of a place of that day, the same before and after creating it (chapter 6). Before: 74 days of 531 had a drawing already used in the same trip, and some drawings did not match the title. Arrivals and returns keep the drawing.
- 25 December 2026, evening: **a new version of the app no longer waits until the next opening.** Sometimes the phone began to download it before `pwa.js` was looking, and then nothing applied it. This was also why `prova-trasloco` failed now and then: made slow on purpose, it failed 3 times out of 3 before and passed 3 out of 3 after. **Under the cost per day the app says what is left out because it has no price**, rides with their day and visits by name (chapter 13). Nine official Greek sites in `official_domains`. The test of `to_town` accepts a night in Stavanger.
- 25 December 2026, evening: **no more rides to nowhere** (chapter 4). In `pl-cracovia-a-piedi`, landing at 23:00 with a take-off at 7:00 or 9:00, the salt mine was lost but both trains to Wieliczka stayed. The same for old trips whose visits the catalogue no longer offers (taxis of the Tatra valleys and of Phaistos). Without a car, a closed place is no longer moved to a day without the bus that goes there: the app says it is closed.
- 25 December 2026, evening: **who lands early sees on the first day the visits that the last day loses** (chapter 4), after the hotel and 45 minutes for the luggage. 12 trips of 69 change; no trip loses a visit it kept before. The numbers are in the mailbox, message 72.
- 25 December 2026, afternoon: **the button "Vedi su Booking.com" is ready and switched off** (`BOOKING.md`). Nothing changes for who uses the app. Two tests prove that it cannot be seen or reached while it is off, or on without a number; a third one tries it with a made-up number, without leaving the computer. The browser of `prova-pagine` can no longer reach anything outside.
- 25 December 2026: the app reads `every_min` on a ride, for buses that run often: who is late takes the next one, and the flight is no longer refused (chapter 4). Without the key the hour is held as before, but the message speaks of the bus or train and not of a ferry. No ride has the key yet: format first.
- 25 December 2026, night: **a saved hotel can be sent to travel companions** (chapter 8): a message, and a link that shows it on the other phone and saves it after a yes. Four sentences of the privacy page changed.
- 25 December 2026, trips by bus and train tried as a customer (Kraków, Tenerife), with early, normal and late flights: the first ride of the morning within 90 minutes is waited for, and the last one to the airport is taken if it left less than 90 minutes before (chapter 4); in "Oggi" the ride of the moment says which one, from where and what to do if it is missed; "Naviga" asks for public transport on days without a car; one line "Biglietti dei mezzi" with the days of the day card; who lands in the morning reads that the hours until the first visit are free and to ask about the luggage; the app reads `board` and `board_back`, the stop where people get on. `prova-trasloco` waits up to a minute, so it can run beside the others.
- 25 December 2026, night: **saved hotels** (chapter 8). People keep name, address and booking code of each hotel on their phone, and "Naviga" takes them there. Three sentences of the privacy page changed. Stay22 is ready and off (chapter 12).
- 25 December 2026, from the Tenerife trips by bus: a ride of 0 euros without a car on board says what its note says ("compreso nella tessera…"), not "gratis"; the cost line says "Mezzi pubblici, con la tessera" there; a new drawing `falesie`, the cliffs without puffins, for places outside the far north; the app reads `runs` and `runs_back` on a ride, the first and last departure of the day, and says "l'ultimo è alle 21:40" instead of "non sappiamo" (chapter 4). No ride has these keys yet: format and validator first.
- 25 December 2026: the app reads the closing keys on a link too (a bus that does not run on 25 December). It changes the order of the days, or says it and offers another day of arrival (chapter 5). The catalogue has no such key yet: the overview chat adds the format, then the dates.
- 25 December 2026: a train or bus to book, there and back on the same day, is two rows with a tick each in "Che cosa prenotare" (before, one tick for both). `prova-pagine` looks for its own answers in the catalogue of the day to try "Solo viaggi senza auto", so a new destination does not turn it red. The trip page no longer says "Chiuso il 25 dicembre" to people who leave in May.
- 25 December 2026, with the overview chat: **the closing days are in the catalogue** (keys on the places, checked by the validator), with `before` and `bases` on the holidays and the neighbour countries on the maps. In the app: a trip that already exists and ends in a month its route no longer has now says which places are closed on their day; before, that was lost. With flight times it still says that the month is not possible.
- 25 December 2026, the app used as a traveller already on the trip (7 trips, arrival day, a middle day, a holiday or closed day, the last day, with and without network): no page errors. Corrected: with bad weather a plan B about something else (tired from the flight, a full reserve) opened as "Il tempo non aiuta"; during and after the trip Info started with the flights to book, far above the emergency numbers. Checked by prova-pagine.
- 25 December 2026, PDF and calendar made for every route (220 trips: with and without flight times, another airport, a month no longer offered, a stop swapped by «Su misura»). Corrected: in "Il viaggio in una pagina" the dates with long month names ran into the next column; a Japanese photo author left an empty credit; an empty "Foto" title; the calendar file had commas in its name, a place without its country, and two beds in the same town looked like one line written twice in the reminders. One new check in `prova-pagine`.
- 25 December 2026, phase 4 (AI), all switched off: `scambi.js`, `servizio/`, the box «Su misura per voi» on the trip page and its privacy words, the saved field `scambi` (the database rules in the folder have it; Daniele pastes them only when switching on). Test: `strumenti/prova-scambi.js`, with the other tests.
- 25 December 2026, trips tried in the hard months (Yucatán April and November, Norway in October, Tromsø and Lapland in winter, Plitvice in January and others, on a phone screen): no page errors. Added: the page of a trip, before choosing it, warns when the sun hardly rises and shows the season notes of the catalogue (hurricanes, snow chains, ice). Before, both were seen only after creating the trip. One new check in `prova-pagine`.
- 25 December 2026, a general check of the app (54 trips, five moments each, at 320, 390 and 1440 px). Corrected: opening a day closed the cost and made the page jump; the map closed the place just tapped when the browser bar moved; the last day was missing among the days of the map when it has visits; the theme button wiped the currency amounts; the bar of the Passaporto was invisible; long names went under "Naviga" at 320 px; calendar lines were too long; a share menu that does not open now copies, in SOS too. Four new checks in `prova-pagine`.
- 25 December 2026, evening: every trip says before it is opened if somebody has to drive, and "Solo viaggi senza auto" is a switch above the proposals (chapter 1). The privacy page names it among the things that stay on the phone. **For the catalogue chat:** only 9 trips of 54 need no car (Japan, Lapland, Tromsø), and none from June to September: that is the gap to fill first.
- 25 December 2026, app chat: the advice on flight hours no longer says "the first day never fits" because of an optional stop (Ring Road); at 320 px every bed has its name on the map, long names on two lines; on the trip page the days are threaded on the route line.
- 25 December 2026: old trips always open and say what changed; clearer messages when the network, the database or the date of the phone are wrong; 84 KB of code and styles of the other app taken out (compared before and after, 60 screens: the same); the book of Norway, Iceland and Lapland has its music; this file made short, the details moved to `APP-COME-FUNZIONA.md` and `TRASLOCO.md`.
- Same day, later: the drawn map shows only the part where the trip goes and names more of the beds.
- The app reads closing **dates** too (`closed_dates`, `closed_days_months`): it moves the visit to another day or says that the place is closed. The places have the keys since later that day. A holiday that lasts the whole trip is said once, not on every day.
- The drawn map can show the neighbour countries: the catalogue chat runs `strumenti/mappa-vicini.js` once for each new destination (chapter 18).
- During the trip, the day before a holiday says "Domani: …", with what to do (`before`); a period can hold only for some beds (`bases`). Both are keys of `periods` (chapter 5).
- Same day, morning: the trip page has the map of the route before the trip is created, and "Manda a chi viene con te", a link to the proposal with the same answers. `cartina.js` draws the map everywhere, framed around the route, with "Rientro" when people fly home from another airport. The first open day is the first one with something to see (chapters 1 and 18).
- Same day: whoever created a trip can change its day of arrival, flights, people and city (`CAMBIA` is on). Daniele pasted the new database rules and said yes to the words of the privacy page.
- Before: `git log`. The long history of 24 December is in this file at commit `acdc2f8`.
- 25 December 2026, «Su misura» (still off), mailbox message 52: a day with a `plan_b` can now change the stops the `plan_b` does not depend on; a stop the day title describes changes only for one of the same kind; without a car only places known to be reachable without one. New catalogue keys read, not yet in the format: `swappable`, `car_free`.
