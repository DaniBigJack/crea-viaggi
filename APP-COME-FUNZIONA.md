# How the parts of the app work

The details, one chapter for each part. Open only the chapter you need: `STATO-APP.md` says which. If a chapter and the code disagree, the code is right: correct the chapter in the same commit.

1. Questions and proposals · 2. All the places · 3. From the catalogue to a trip · 4. Flights and nights · 5. Closing days, time zones, dates · 6. The created trip · 7. During the trip · 8. What to book · 9. Database · 10. Security · 11. Privacy page · 12. Links to search and book · 13. Cost per day · 14. Photos, speed, access · 15. Without a network, updates · 16. The story book · 17. PDF, calendar, messages · 18. The look

## 1. Questions and proposals

`crea.js` draws, `abbina.js` calculates, `scena.js` is the photo behind the questions.

- `abbina.js` reads only `catalogo/sommario.json` (written by `build.ps1`), so the app opens fast with any number of destinations. Weights and limits: `matching` in `catalogo/regole.json`.
- **"Sono flessibile"** is `mese: 0`, only in the questions. `flessibile()` tries every month of a route and keeps the best; with equal points, the first one starting two weeks from today. A created trip always has the real month, plus `flessibile: true`.
- **Each question says which answers have no trip yet** with the ones already given (`esce`, `domanda()`): dashed, "Ancora nessun viaggio", still possible to tap. If no answer at all helps, nothing is dashed and one line says that the others are to change.
- **Three proposals that are not the same** (`proponi()`): the first is always the trip with the most points. For the others, a trip in a destination already chosen counts 5 points less, and up to 10 more if it passes by the same places (`UGUALI`).
- **When no trip fits** (`quasi()`, `cambi()`): the nearest trips, at most three, each with what changes in words; then the smallest change for each answer that brings another trip, never further than 4 steps. When the only single changes are big (`grosso`), a trip with two small changes comes first. "Rimetti com'era" gives the old answers back. A trap: a `transform` on the pressed button makes the touch area of these cards small again (`.vicino .btn:active`).
- A ride and its way back are named once, "… e ritorno" (`conRitorno()` in `abbina.js`): in the warnings of a proposal and in "Controllare i dettagli che mancano".
- **Who drives:** every trip says it under its numbers (`mezzo()` in `crea.js`): "Serve un'auto a noleggio", "Serve un 4x4 a noleggio" or "Senza auto: non serve guidare". `giorniAuto()` in `abbina.js` reads `cost.car_days`, so a train trip with one day by hire car counts as a trip with a car.
- **"Solo viaggi senza auto"** (`interruttore()`) is a switch above the proposals, not a seventh question. It is `senza: true` next to the six answers, only on the phone: never in the database, in a created trip or in a link sent to others. `valuta()` leaves the other trips out, so proposals, nearest trips and dashed answers all follow. While it is on, the switch says how many trips there are if somebody drives. "Tutte le mete" shows everything all the same. On 25 December 2026 only 9 trips of 54 need no car: with the switch on, 7 searches of 10 have only the nearest trips.
- `climate` can also be on a route: then that one counts, not the one of the destination.
- **Very hot:** from `matching.very_hot_c` (32 °C of average maximum) a proposal also says "A luglio fa molto caldo." among its warnings (`moltoCaldo` in `abbina.js`, `avvisi()` in `crea.js`); not when it already says that the climate is another one.
- **The preview** (`viaggio()` in `crea.js`) shows the route on the drawn map (chapter 18): `sullaMappa()` in `componi.js` gives the same points as the created trip, and `prova-componi.js` compares them. The day that is open is the first one with something to see.
- **"Manda a chi viene con te"** sends `#apri-<route>.<answers>[.<variant>]`: the friend sees the same trip with the same answers, and can put their own back ("Rimetti com'era"). Nothing is saved in the database.
- The preview asks the last details (`dettagli.js`): day of arrival, how many (1 to 12), city (a key of `CITTA`), flight times. All but the day may be missing. For far destinations people leave Italy one or two days before day 1 (`anticipo()`, `partenza()` in `componi.js`; `leave_before` of the destination, or the time difference).
- If the month asked is the current one, the dates of next year are offered too (`partenze()`). The date proposed is a Saturday at least two weeks away.
- **«Su misura»** (switched off, `SU_MISURA` in `config.js`): on the preview, people tap what they like and at most two places change for others of the same beds. `scambi.js` lists the allowed swaps (middle days without trains or ferries, daytime visits, same month, no harder, no booking, weather or closing days, timetable and driving almost the same, places named in the texts stay) and `applica()` checks every one again. On a day with a `plan_b` these also stay: a stop that depends on the weather, one the `plan_b` names or speaks of («la torre», «i villaggi»), and the only stop of a day; a place the `plan_b` names is not offered. If the day title describes the old place, the new one must be the same kind of thing. Without a car that day (trip without one, or car left at a station or port) only a place the catalogue marks `car_free`, or one a route without a car already visits from there, is offered. A day key `swappable` replaces the guessing from words. With a service address the AI (`servizio/`) says which it prefers; it writes no text. Saved as `scambi` ("g4-old-new", two with `~`), also in the link of a proposal; if the catalogue changes and a swap no longer holds, the old place comes back. Test: `prova-scambi.js`.

## 2. All the places

"Sai già dove andare? Tutte le mete", on the first question and under the proposals: for who already knows where to go.

- `#mete`: every destination, a tap on a month leaves only what can be done then. `#mete-<destination>`: its trips. `#scheda-<route>`: the trip, on the same page as from the proposals (`viaggio()` in `crea.js`).
- The answers of the person are not touched: `guarda()` uses answers that fit the trip and puts the real ones back (`vere`) when the page is left. In `?daniele` a trip created from there has those answers, which are not what the person said.
- `#apri-<route>` opens a trip from outside (for the pages for Google).
- **Said before the choice, on the same trip page:** how little daylight there is (`pocoSole()` in `crea.js`: among the beds, the one with the fewest hours on the 15th, when under 8) and, in the box "Da sapere a <mese>", the lines of `good_to_know` that hold only in some months and fit this route and month (`stagione()`, same `vale()` as the created trip). Open when they are three or fewer.

## 3. From the catalogue to a trip

`componi.js` builds the whole trip on the phone, from that destination only, without AI. `Componi.componi()` gives the object `T` that `app.js`, `pdf.js` and `esperimenti.js` read.

- **The database holds only the id of the route, the date and the answers.** The days are put together again from the catalogue every time a trip opens, so a correction in the catalogue reaches the old trips too.
- **So a route, a variant or a destination is never deleted, and never changes airport or number of days:** people have their flights. It stays with `"retired": true` and the new one gets a new id. A retired route is not in `sommario.json` and not in the pages for Google, but its trips open.
- `prova-vecchi.js` compares this folder with `origin/main`: every trip that could be created yesterday must open today. It also lists what people will find changed.
- A route that no longer suits its month opens all the same: `adatta(…, true)` in `abbina.js` takes out the closed stops and `rivedere` says what is wrong (box "Da rivedere" in Programma and in the PDF). A trip just created never has it.
- "Il programma è cambiato": `loader.js` compares with the copy on the phone and names the nights that moved, for a week.
- Only when the route is really gone, on a phone without a copy: "Questo viaggio non si apre più" (`sparito` in `loader.js`).
- **Another airport** (`variants`): `variante()` in `abbina.js` builds the whole route with the new days, airports and `text`; after that it is a route like the others. It is saved as `variante`. An unknown id is an error, never the written route in silence. If the name of the route names an airport that changes, the app writes another name.
- **From the airport to the town** (`to_town`): `inCitta()` and `senzaAuto()` put `mezzi` on a stop, word for word. Only when people have no hire car at that moment and the bed is in that town. The app never judges the hours inside the text: "Da verificare: se a quell'ora ci sono corse" is always there.
- **Where to sleep** (`sleep`): `dormire()` puts `letto` on each day, `lettoRighe()` in `app.js` writes it. No `sleep` = "non abbiamo ancora controllato". The `sleep` of an airport is an extra bed, `notte-<code>`, made by `completa()` in `abbina.js`; it is in `D.bases`, never in `dest.bases`.

## 4. Flights and nights

`voli.js`, only calculations. Rules: `catalogo/FORMATO.md`, "Flights". Reasons: `catalogo/PROPOSTA-VOLI-E-NOTTI.md`; Daniele decided the five points of its section 9, do not ask again.

- Only what was typed is saved: `voli: { arrivo, rientro }`, a date with or without time, local time of the place. The days are calculated again at every opening. If the flights no longer work, the written programme stays, with a notice.
- `Voli.adatta()` tries the ways of the format and keeps the one with the lowest cost, in this order: places lost (not optional, then optional), bed changed, visits before 8:00, places moved, car the next morning or the evening before, delays. Driving in the dark only if nothing else works, and it is said. One day more or less than written is allowed; more nights, no.
- **A small stop does not save a day:** the second and the last but one day count as lost also when the main visit goes and what stays lasts less than a quarter of it (`svuota()`, `minuti()`). Then one more night is offered.
- **Without a car**, a train, bus or transfer follows the flight, because the hour in the catalogue is only an example. Before 6:00 or after 21:00 the app says that it does not know if there is one, and never refuses the flight for this. Boats and ferries keep their hour.
- **An hour that changes on a date** (`at_before` on a stop of a route, next to `at`): `"at": "07:56", "at_before": ["2027-03-15", "08:23"]` means 8:23 before 15 March 2027 and 7:56 from that day. For rides and for places. `Abbina.riga()` keeps both hours in `cambio`, and `nelGiorno()` in `voli.js` takes the one of the day on which the stop **really** falls: also when flights add or drop a day, when a closing swaps two days, or when a place moves alone. The morning after a night train starts when the train of that date arrives. Days, flights, calendar, PDF and "Oggi" all read the result. Before a date is chosen the preview says one hour if all the possible dates agree, if not both (`oraDetta()`). On a ride after the change, and only until that day comes, the trip says "È l'orario nuovo, che vale dal 15 marzo 2027", because who checks today still finds the old one.
- **A night on board** (`overnight` on the ride, `aBordo()`): that day has no `base`, and the ride is its last thing. Its hours are the night, not the day, as in the validator. The next day starts when the ride arrives (never before `wake`), without the `rest_h` of who goes to bed. No other bed is tried for that day; if a visit goes away its title becomes "Verso Bangkok, di notte". One more day after the last night on board is spent where the ride arrives.
- **First and last ride of the day** (`fuoriOrario()`): when a ride has `runs` (`["05:30", "21:40"]`, departures from `from` to `to`) or `runs_back` (the other direction), the app compares the hour with it. Inside: no doubt is shown. Outside: it says the hour of the first or last one and to look for a hotel near the airport. After midnight is written `"24:35"`. Without these keys nothing changes. If the first ride leaves within 90 minutes of leaving the airport, people wait for it; if the last one to the airport left less than 90 minutes before the right hour, they take it and wait there. Not for landings after midnight, where the bed comes first.
- **Evening visits near an early flight** (`dellaSera()`, `soloSera()` in `voli.js`, mailbox message 69): written from 17:00 on, or `open` that starts from 17:00 on, or `open: "dark"`. If the last evening is cut short, the visit goes to another evening, or stays out and the app says it. A day that loses only evening visits does not count as emptied, so the trip is never refused for this. The place on the cover is still never lost.
- **`open: "dark"`: only when it is dark** (stars, northern lights, flames in the rock). `sole()` gives `buio` and `chiaro`, the sun 12 degrees below the horizon (`NOTTE`), for that place and that day; `nelGiorno()` writes the hour, rounded up to 5 minutes. An `at` in the route means "not before", and is not needed. Where dark comes only after 23:30 (`MEZZANOTTE`) or never, no hour is made up: the written one stays, if there is one, and the place never moves to that day. Before the date is chosen people read "quando è buio". No place uses it yet (26 December 2026).
- **Sleep:** a visit that moves to the morning after a late evening waits for the hours of rest (`rest_h`), unless the written programme of that day already goes out earlier. An evening before a day that starts early is chosen only if there is no better one.
- **A ride goes away with its last visit** (`tieni()` in `abbina.js`, for the answers and for the flights): when visits are taken off a day, the rides that left a place and came back to it with nothing left to see in between go too, also when the way back is another ride. And without a car a visit never moves to a day that does not have the ride it needs (`aPiedi()` in `sposta()`), because the minutes in `tempi.json` are by car.
- **A bus that runs often** (`dopo()`): with `every_min` on the ride, who reaches the stop after the hour of the programme takes one of the next, counted from that hour. Never after the last of `runs`; without `runs`, never after `base_until`. Without `every_min` the ride is held like a ferry, because some buses go once a day.
- **A visit that the last day loses can go to the first day** (`alPrimo()` in `sposta()`), when people land early. Rules of the overview chat, mailbox messages 56 and 72:
  - Near the first bed (`local_min`), open at that hour and on that date. Without a car: `car_free` from that bed, or a day of the route already goes there from that bed without a ride (`aPiedi()`).
  - Before it, the ride to the bed and 45 minutes for the luggage (`BAGAGLI`): the item `{ bagagli: true }` exists only inside `voli.js`. Outside, `bagagli` on the day is the position of the stop before which people pass by the hotel, and the km, the hours of driving and the route in Google Maps count it.
  - Never difficulty 3 or more. After a night flight (landing before 9:00, or `far_h` hours of clock difference) only difficulty 1 and at most 2 hours (`LEGGERA_H`).
  - Never what is booked, guided, on the weather, or named by the title or the `plan_b` of another day (`fissa()`, with `Scambi.nomina()`). The title and `plan_b` of the last day itself do not count: `racconta()` rewrites them.
  - Nothing already on day 1 moves, and only if day 1 is lighter than the day where the visit would go otherwise. After 18:00, or in the dark, only if the visit would be lost.
- **Who lands early and still has an empty first day gets one light visit** (`inAnticipo()` in `voli.js`, mailbox message 61): the route key `early_visits`, one or two ids of places, best first. Only when the landing hour is typed and day 1 has no visit after the flights (a visit moved from the last day wins). One only, the first that fits, with the limits above and `nelPrimo()`, never in the evening or in the dark; if none fits, nothing changes. The app takes only what is difficulty 1, at most 2 hours, `cost_eur` 0, not booked, guided, picked up or on the weather, so the total never changes; without a car also `car_free` from the first bed. It is added after the trip is chosen: it does not count for the proposals, the offers or the advice on hours, and it is not in the story book (`inPiu` on the stop). It works on a `keep` day too.
- **Where people get on** (`Componi.salita()`): `board` on a ride (`{ "name", "ll" }`), and `board_back` for the other direction. The text starts with "Si sale qui: …" and "Naviga" goes there; without it, to the middle of the town.
- **What a ride costs in words** is `Componi.biglietto()`, used by the preview and by the Google pages: with 0 euros and a `cost_note` it shows the first sentence of the note, because the ride is inside a card and not free.
- **Bed near the airport:** if they would reach the room after 22:00 or must be at the airport before 8:00. The bed of the route stays, unless it is more than 40 minutes away and that flight means arriving after 22:00 or leaving before 5:00. It never costs a place.
- `drive_h` and `drive_h_far` use the minutes of `tempi.json`; the clock uses the same minutes times `slow`.
- `voli.js` keeps what it has already worked out. **These copies are shared:** do not change a day in place inside `officina()`, make a new object.
- **The advice before the flights** (`consiglia()` in `dettagli.js`, `insieme()` in `voli.js`): the hours that lose nothing, **true for the two flights together**. Landing late and leaving early can each be fine alone and not together, so the earliest and latest hours are tried in pairs, and where a pair loses something the side that gives up fewer flights becomes shorter (between 23:00 and 7:00 there are few: they count a quarter). When no hour shows everything, optional stops do not count and are named.
- **A visit of the evening** (written at 17:00 or later, `PIU_TARDI`) that changes day keeps its hour if it can, and goes to the daytime only if the evening has no room. Only for it can the new day end after `base_until`, as late as its own day did.
- **A day out** with the same ride there and back: without a car, no visit near the hotel is put between the two rides (`inGita()`).
- Known: `is-ring-road` always loses the optional cave Víðgelmir when a landing time is typed (day 1 drives more than the 3 hours of a landing day); `is-selvaggia` always needs one more night.
- `prova-voli.js` tries every route, month and hour with separate calculations: `controlla()` does the hours again from the start, `coerente()` checks that every sentence is true and that the extra night keeps its promise. The invented trips (`finto()`, `fila()`) hold one case for each fault found, so they stay when the catalogue changes. The slowest answer must stay under 400 ms of the processor (not of the clock, so the tests can run all at once).

## 5. Closing days, time zones, dates

- **When a place is closed the whole day** (`chiuso()` in `voli.js`): `closed_days`, 1 = Monday, only in some months if there is `closed_days_months`; `closed_dates`, `"12-25"` or `"12-28/01-01"` every year, with the year only once. `chiusure()` says it in words: near a visit only the dates within a week; on the trip page, before the date is chosen, only those that can touch a trip of that month. `riordina()` in `voli.js`, before the flights: two whole days change place, then a single place moves, then it stays and the app says so, offering the nearest day of arrival with everything open (not when flights are typed). A trip that already exists and ends in a month its route does not have (the catalogue changed) is treated the same without flights; with flights it is refused, with the month as the reason. It never moves the second day of a far trip, nor a day whose title says "primo" or "ultimo".
- **Closing days and flights together** (`ordini()` and `risolvi()` in `voli.js`). The best swap without flights can put a visit on the very day that a flight makes short. So with flight hours, when something is lost or moved, the app also tries the swaps that leave alone day 2, the last day but one, both, or all of them, and keeps another one only if it loses less and never a longer visit. A place that stays closed (`ferma`) never takes room from an open one: it goes away first, "L'abbiamo tolto dal programma", it does not count among the places that the flights lose, and one more night is never offered for it. The cover place always stays. Without flights the days are as before.
- **What people read about a move:** the day of the written programme ("e non il giorno 4"), the title that the day has now, the new hour of a bus also without flights, no hour for a place that is closed. The `plan_b` of a day whose neighbours have changed no longer speaks of yesterday or tomorrow (`altriGiorni()`): "si scambia con il giorno dopo" becomes "con un altro giorno", the sentences with "ieri" and "domani" go away. "Il giorno prima", for booking, stays.
- **When a train, a bus or a ferry does not run:** the same three keys on a link. A day out by bus changes place with another day, like a closed visit, and it counts more than any closed visit; a ride never moves by itself, because the beds hang on it. If changing the days is not enough the app says that this ride needs another way, on the ride too, puts "Trovare un altro modo" in the list of things to book and offers the nearest day of arrival with everything running. In words: "Non c'è", never "Chiuso". No link has the keys yet: format and validator first.
- **`timezone`** on a base, when it differs from the destination (Quintana Roo). `fuso()` gives the zone of a place, `salto()` the minutes between two. All hours are those of the place where they happen. A stop in one zone visited from a bed in the other needs its own key: none today.
- **`periods`**: holidays and special periods, with the year ("2027-02-08", once) or without ("12-24", every year, also across New Year). `periodi()` in `componi.js`. With `bases` it is only for who sleeps in those places, on the days when they are there (the prices of Rovaniemi are nothing to a trip that stays in Inari). With `avoid: true` the app proposes the nearest day of arrival that leaves them out. Explained once at the top of the trip and named on their days; one that lasts the whole trip is only at the top. The day before it starts says "Domani: …" (`g.vigilia`) and, if there is the key `before`, what to do that day ("La spesa si fa oggi"). In Oggi the whole text opens with a tap.
- **Conditions** `months`, `blocks`, `car` on suitcase, missions, "Buono a sapersi" and bingo lines. One function for all, `vale()`.
- Usual temperatures above the suitcase, from `climate`: only if the trip sleeps where they were measured.
- **Light:** `sun()` and `luce()` in `app.js`, all computed. Midnight sun: "Non cala". Polar night: "Non sorge", plus the hours of blue light.

## 6. The created trip

`app.js`: Programma, Mappa, Scopri, Giochi, Info. `archivio.js`: what the person does, only on their phone. `art.js`: drawings.

- `loader.js` decides from the address: nothing = questions; `?v=<code>` = a created trip; `?t=albania-sud` = the example; `?privacy`; `?daniele`. `body.viaggio` = inside a trip.
- Buttons: `data-act` and one listener. Drawing again: `resta()` keeps the focus and the open `<details>`, so nothing closes and the page does not jump: call it instead of the bare `render…()`. It gives the focus back one microtask later, after `esperimenti.js` has put the book back. A change of height only (the browser bar) does not draw the map again. Sheets: `sheet()`; on Android the back button closes the top one (`CloseWatcher`; iPhone has none, nothing changes there).
- **The photo of each day** in "Giorno per giorno" is `Abbina.figure()`, the same on the page before the trip is created: the place that the title of the day names, if not the first stop, an optional one last, never the same photo twice. Arrivals and returns, and photos that do not load (class `manca`, from `loader.js`), have the drawing of `art.js`. The large picture of an open day is always the drawing.
- **Daniele's tip** (`tip`, only on places marked `visited`: `componi.js` drops any other) is `consiglio()` in `app.js`: a light blue speech bubble, the blue of "Visitato da Daniele", at that stop of the day and in Scopri. During the trip, "Oggi" has a small label on the stops still to come that have one, and a tap goes there. In the PDF it has a blue line at its side. On 25 December 2026 no place had a tip yet: the texts of the test are made up on purpose.
- **A day does not end at midnight** (`nottata()`, `today()`, `minuti()` in `app.js`). Until 4 in the morning "today" is still the day before, so "Oggi" and SOS show the hotel of that night; earlier if something starts early, later while a night flight has not passed. Hours after midnight count 24 hours more (a flight before 5 always, like `night_until` in `voli.js`), and `oraDi(i)` gives the time now in the same way: never compare `inMin(s.h)` with the clock directly. On the morning after a night ride `aBordoHTML()` says when it arrives (departure + `hours`), until two hours after.
- **Info has an index** at its top, one button for each `<h2 data-s="short name">`, in the order of the page: a new section only needs `H('name')`. During the trip the lists are closed, and the button opens them. A tap on the tab where one already is goes back to the top, in every section.
- **Notes** (`note.js`, drawn by `app.js`): what people write in a day, up to 500 letters, as many as they like. Only on their phone (`Store`, collection `note`), never in the database, the PDF or the calendar file. They are above the stops of the day, at the top of "Oggi", and under "Domani" the evening before; the list of the days says how many. Not in the example trip.
- A note belongs to its day, not to its number: `Note.abbina()` looks for the same title, then for the same date, so it follows when the trip moves, and says so. **Two days of a route can never have the same title** (`prova-componi` checks). When flight hours or a closing make the app write a title that another day has, `racconta()` in `voli.js` gives it another one ("Una giornata a Inari", "In viaggio verso Marrakech"); the titles of the catalogue never change. A note looks first for the title and the date together: trips saved before 25 December 2026 can have two equal ones. If the day is gone, "Note da rivedere" at the top of Programma has "Sposta" and "Togli". The app never throws one away by itself.
- "Manda" on a note works like the hotels (chapter 8): a message that can be read as it is, with `#note=` in the link. The other phone asks, and **adds** the notes: they never take the place of one that is there. `impacca()` and `spacchetta()` in `alloggi.js` write and read both links. The whole message can be pasted in either form.
- What is typed and not saved is kept until the page closes (`bozze`): a tap outside the sheet does not lose it.
- **Shared expenses** (`spese.js`, all the calculations and the words, no page; drawn by `app.js`): Info, section "Spese"; during the trip also a button in "Oggi", after it a card with the accounts. Not shown to who travels alone. Only on their phone (`Store`, collections `spese` and `gruppo`), never in the database, the PDF or the calendar file.
  - **No server:** everybody writes on their own phone, "Manda agli altri" sends **all** of them in the link (`#spese=`), and opening it joins the two lists (`Spese.novita()`), in any order, twice or late. The same expense changed more times wins (`r`); on a tie the same one is chosen on every phone. A removed expense stays as `{id, r, via}`, or it would come back from somebody else's phone.
  - A person is their name (`Spese.chiave()`: accents and capitals do not count). Another name is another person: `rinomina()` moves the expenses, all names together, so two can be swapped. `ui:io` is who uses this phone: it gives "Tu", and never leaves.
  - Money is whole cents of euro. The local currency becomes euro once, when it is written, with the rate of the catalogue, so all the phones have the same number. During the trip the form always starts from the local currency, and asks "Sono euro o kr?" when the amount looks wrong. The odd cent goes to one person, always the same for that expense.
  - Money given back is an expense with `pari`. Its id comes from who, to whom and how much (`nuovaPari()`): if both people mark it, it counts once. The app moves no money.
  - Over about 7 KB the message becomes more than one (`pezzi()`); they can be opened in any order. `ui:spese-nuove` is what was not sent yet ("3 novità da mandare").
- **From Scopri to the day and back.** "Il giorno 6 →" opens the day at that very place (`data-j`), not at its top; the photo of a place in the day goes to its page in Scopri. A link that changes section writes the point of the page in `history.state` (`y`, and `n` for the link), and `route()` goes back there with "back": the browser alone manages only sometimes.
- What people mark follows the thing, not its place in the list (`riporta()` in `viaggi.js`): stamps, missions, quiz, bingo. A thing to do comes undone when its dates or number of people change.
- **The friend who gets the link** sees one box, once (`amicoHTML()`). Nothing is shared between phones: "Manda le mie scelte" and "Manda l'elenco agli altri" send a text.
- **The creator** has a key in the link (`#creatore=`). "Salva il tuo link" stays at the top until they save it (`salvaLinkHTML()`), because Safari deletes what a site keeps after seven days of use without a tap on that site. Trips stay in the database.
- **Changing a created trip: on** since 25 December 2026 (`CAMBIA` in `config.js`; `false` switches it off, and the privacy page follows by itself). Day of arrival, flights, people, city; the route and the answers stay. It needs the rules of `strumenti/regole-database.rules` in the console: Daniele pasted them that day, and they were tried on the real database with a test trip. `Database.aggiorna()` writes the change and `prove/<code>` with the key together; the rules compare it with the hash, nobody can read `prove`, and the app removes it right after. The rules also accept a change of `variante`.
- "Chiedi a Daniele" (`chiedi.js`) opens WhatsApp with the message written, never with the creator's key. The number is in Firestore, `pubblico/contatto`, field `whatsapp`: change it there, never write it here. Without it the button stays hidden.

## 7. During the trip

`phase()` in `app.js`, on the clock of the place (`realToday()`), not of the phone.

- Programma opens on today (`oggiHTML()`): the day, weather, the stops, where we sleep tonight, from 17:00 tomorrow. `aChePunto()` says "Adesso" or "Prossima tappa".
- Bad weather (`brutto()`): the day's plan B opens by itself, titled "Il tempo non aiuta", only if weather matters that day (`delTempo()`: a stop the catalogue marks `weather`, or a plan B that speaks of it). A plan B about something else (tired from the flight, a full boat) stays closed. Before leaving, `meteoValigia()` sums up the forecast above the suitcase. The forecast is that of the bed, not of each stop.
- Info before leaving starts with what to book and pack. During and after the trip it starts with the emergency numbers, and the lists are at the bottom, closed (`#liste`, in `renderInfo()`).
- To see another date: `localStorage['trip:<id>:ui:sim'] = '"2027-06-14"'`, or a fake clock in Playwright (`page.clock.setFixedTime`).

## 8. What to book

`todo` in `componi.js`, `gruppiTodo()` in `app.js`: "Per primi", "Con una data", "Quando avete i voli", "Prima di partire".

- A date only where the catalogue gives the days: `book_days_before` = by when, `book_opens_days` = when the sale opens. One or the other. `scadenza()` compares them with today. For a bed `book_days_before` counts only in the months of `sleep.busy`.
- `book_ahead: true` without days: in the list, without a date.
- The calendar file has reminders (`promemoria()`) for what has no tick.
- **Saved hotels** (`alloggi.js`, drawn by `app.js`): name, address and booking code of what people have already booked, only on their phone (`Store`, collection `alloggi`), never in the database, the PDF or the calendar file. They leave the phone only with "Manda". Saved from the night, from "Dormire a …" in Info or from "Stanotte"; saving ticks the thing to do, removing it unticks it. Then the hotel takes the place of the search link, and "Naviga" and SOS go there (`Alloggi.cerca()`: the address as it is if it has a comma, if not with the place and the country).
- A hotel belongs to a place and its dates, not to the number of the day: `Alloggi.abbina()` finds it again when the programme changes. If the nights are no longer the same, or are gone, "Alloggi da rivedere" at the top of Programma says so, with the code, and "Modifica" moves it to the new nights without typing again. The app never throws one away by itself; only "Togli" and deleting the trip do. Not in the example trip.
- **When the creator deletes the trip for everybody,** or it expires, hotels, notes and shared expenses of the others stay on their phones: they are theirs, with booking codes inside. `Viaggi.finito()` throws away the rest, also flights, people and city, and keeps the trip in the list (`finito: true`). `cancellato()` in `loader.js` shows them, without asking the database, with "Copia tutto" and "Togli da questo telefono".
- **Sent to the others** ("Manda" on the night, "Manda gli alloggi agli altri" in Info: `mandaAlloggi()`): people choose which hotels, and whether the booking code goes too. The message can be read as it is, and ends with the link of the trip plus `#alloggi=` and the hotels (`Alloggi.nelLink()`). What is after `#` never reaches a site. On the other phone `riceviAlloggi()` shows them and asks: **a link never saves anything by itself**, because anyone can write one. A hotel already saved for the same nights is replaced only if chosen. A link cut short by a chat is recognised by its last letter, `f`.
- On an iPhone the icon on the Home screen has its own memory and links open in Safari: there people paste the whole message in the form of "Salva l'alloggio".

## 9. Database

`database.js` talks to Firestore through its web service, without a library. Project `trip-planner-dani`, `europe-west8`, pay-as-you-go plan (automatic deletion needs it), separate from the other app. Its values in `config.js` are public by design; no other key may go there.

- A trip is one document, `viaggi/<code>`: destination, route, date, answers, how many, city, flights, variant, created, last opened, expiry, and the hash of the creator's key. Nothing about the person.
- The code is 22 random characters and is the link. **It opens the trip, so it must not go around by itself:** `referrer` in `index.html`, a fingerprint in the calendar file. The PDF and the message contain the link on purpose.
- Opening moves the expiry to 12 months later, at most once a day. Then the rules refuse to read it and Google removes it (TTL policy on `scade`). Daily backups are kept 98 days.
- Deleting: the trip is emptied with the key, then removed, and `prove/<code>` with it. Only a clear "document not found" deletes the copy on a phone, never an error; hotels and notes stay (chapter 8).
- **What somebody with only the link can do** (tried on the rules, 26 December 2026): read the whole document, also flights, people, city and when it was last opened; move the expiry to 12 months from now by opening it; nothing else. Not list, count or search trips, not change, delete or shorten one. During a deletion they could read the key for a moment, when it no longer opens anything. After a deletion they could make another trip under the same code: only who had the link, and phones with hotels or notes do not ask again. Not worth a rule.
- A change interrupted halfway leaves the key in `prove/<code>`, which nobody can read. The next change or the deletion removes it; a TTL policy on `prove`, field `quando`, would remove it within a day in every case (`STATO-APP.md`, what only Daniele can do).
- Old links (with dots) hold everything in the address: they keep working and are not in the database.
- Daniele is whoever has a document in `organizzatori` named with their user code, made by hand in the console.
- **Rules:** `strumenti/regole-database.rules`. Change them there, test, then Daniele pastes them. Test, from `strumenti` (Java 21): `npx firebase-tools@15 emulators:exec --only firestore --project demo-crea "node prova-regole.js"`.
- Anyone can create trips, so a script could write fake ones: each is tiny, nobody can list or change the others, a million cost a few dollars. App Check: not now, it adds Google reCAPTCHA to every page. Think again if fake trips appear in `?daniele`.
- When something does not answer: after 4 seconds "la rete è lenta", after 12 a button "Riprova" (`riprova()` in `loader.js`), again by itself when the network is back.

## 10. Security

Checked on 24 December 2026: rules, texts and links that come from an address or from the database, the outside libraries, the whole history of the repository.

- **The rule that limits the page** (Content-Security-Policy) is in `index.html`; `loader.js` makes it stricter on every page except `?daniele`. A new outside service must be added there **and to the privacy page**, or the browser blocks it and only the console says so. `prova-componi.js` fails if the code uses an address that is not in the rule.
- **The address of a page is cleaned when it opens** (`pulito` in `loader.js`): chats add their own pieces (`fbclid`), which went into the messages and the PDF. The creator's key leaves the address as soon as the database confirms it; if the database does not answer, `loader.js` tries again once.
- No code inside the HTML (`onclick`, `<script>` with text): it would not run.
- The rule also blocks the database emulator: use a proxy that answers for `firestore.googleapis.com`, or `bypassCSP` in Playwright.
- Only `?daniele` loads the Firebase library (`vendor/`). If its sign-in stops with "Accesso non riuscito", look at this rule first.
- Safari's engine without an iPhone: see chapter 14.

## 11. Privacy page

`privacy.js`, address `?privacy`. It speaks in Daniele's name: **a change of what it promises needs their yes.** Whoever changes what the app saves, calls or opens changes this page in the same commit. `prova-privacy.js` uses a whole trip with secret words in notes and hotels and says NO if something leaves the phone by itself, if a site not named on the page is called or linked, or if "Togli da questo telefono" leaves something behind.

- Name and email are on the page, **never the home address**. WhatsApp chats are deleted by hand 12 months after the last message. Backups 98 days: if that setting changes, change the page.
- The search links come from `PARTNER`: a row that is on needs its line there.
- No lawyer has read it. To be confirmed: no consent banner, because only technical data stay on the phone (Garante, guidelines of 10 June 2021); legal basis, letters b and f of article 6; the Data Privacy Framework, in force with an appeal pending (C-703/25 P); a line on the age of the users; address and VAT number if the app helps to sell trips (d.lgs. 70/2003, article 7).

## 12. Links to search and book

`partner.js` is the only place that makes an address; `PARTNER` in `config.js` has one row for each need, explained there. Off, empty, not `https`, or one piece missing: no link.

- **On:** Google Flights and Google Hotels, without partner or commission, tried by Daniele. Google documents neither, so they can stop working: the words near the link say what to type.
- **Off:** `auto`, `biglietti`, `esim`. Before switching a partner on: Daniele's word and the question of the commissions (lawyer); the pattern from a test link of the account page, never guessed; the privacy page. "Se prenotate da qui, Daniele può ricevere una commissione." appears by itself next to a link that does not say `commissione: false`, which also gets `rel="sponsored noopener noreferrer"`.
- **Where the flight search shows**, while a flight hour is missing: in the form right under the city (`#cercavoli`; before a city is chosen, a line says that it appears there); in the trip on the first and the last day (`voloHTML()` in `app.js`), each with its own flight when they are two searches (`verso`), and in the box "Avete preso i voli?" (`senzaVoliHTML()`), which is seen without opening a day, also by who did not create the trip; in Info, under what to book. Who created the trip also has there the button to write the hours, or to choose the city if it is missing.
- Return from another airport: one link for each flight (`solo_andata`). Milan is `MIL` and Rome `ROM`: it is not proven that all their airports are in the search, so the app promises no list. Codes: `CODICI` in `abbina.js`.
- **Ready and off: "Vedi su Booking.com"** (row `booking`, through Stay22, with a commission), below Google Hotels: everything is in `BOOKING.md`. No button without both the switch and the account number. It searches before the booking; the saved hotels (chapter 8) come after, and nothing passes from one to the other.
- `pochi` in a row: places where few hotels were found, and the sentence to add there. `numero`: the account number, in place of `{numero}`; empty = no link.
- One hotel search for each stay. A stay whose `sleep` has no `search` has no link.
- Nothing leaves the phone before the tap, and the address never has the code of the trip.

## 13. Cost per day

`costi.js`, method and prices in `COSTI.md` and `strumenti/prezzi.json`. Daniele agreed to the method on 24 December 2026, with free prices "till we find a better solution".

- `Costi.calcola()` gives nothing when one part is missing: the app says "da calcolare", or uses the old `budget_day_eur` of the route.
- The words are made in one place, `costo()` in `componi.js`, for preview, trip and PDF. The kilometres are counted in the same way by `prezza()` in `componi.js` and by `build.ps1`.
- In a created trip the cost counts the real days and people, and is calculated again at every opening.
- Routes that end in another town miss the fee for leaving the car there: only a real quote helps.
- **Optional visits with a price are in the cost.** The row ("Ingressi, biglietti e attività facoltative") and the note say it, and how much they weigh. The line above the days (`ingressi()` in `crea.js`) gives both numbers, without and with them. The cards show the total for each person (`totale()`), for the number of people of `matching.costs.people`.
- **The budget people choose** (`valuta()` in `abbina.js`): the figure on the screen against the limits of `regole.json`. When something has no price the exact cost counts instead, and exactly at the limit is already above, because the real cost is higher. **A few euros above** (one rounding) put a trip further down and are said on its card, but do not take it away by themselves: 85 euros for who chose up to 80 is better than no answer. Two bands above is always out.
- On the cards of the proposals what is left out is next to the price in two words (`fuoriConto()` in `crea.js`): "+ 2 trasferimenti".
- **What is left out** (`fuoriConto()` in `componi.js`): every ride and visit with `cost_eur` null, in one sentence next to the total, in the proposal, the trip, the PDF and the pages for Google. Rides with their day, visits by name up to two, then only how many. With no gap there is no sentence.

## 14. Photos, speed, access

- **Light copies of the photos** in `foto/<destination>/`: `<photo>.avif` and `<photo>-p.avif` (320 wide). `strumenti/foto-leggere.py` makes them, before `build.ps1`. In the code always `Foto.url()` or `imgURL()`, never the address of a photo: they go back to the photo of the catalogue by themselves.
- `loader.js` downloads the files together and runs them in order. The files that every page needs are also in `index.html` as `preload`: a new file in the first list goes there too. `esperimenti.css` and the book fonts load only in a trip.
- **White words on a photo** go in one of `.vtx`, `.ptx`, `.sctx`, `.scritta`: the dark veil is behind the text and grows with it.
- Keyboard and screen reader: a sheet takes the focus and gives it back, what is under it cannot be reached. Phrases have their language (`LINGUE`).
- Large text: every page was tried up to 200%. An iPhone does not enlarge web pages by itself, so `loader.js` follows its setting up to 150%.
- Fonts are in `fonts/`, never from Google's server.
- **Old iPhones** (iOS 15 and 16) must work too, and a test browser of today does not show it. No `(?<=` or `(?<!` in the JavaScript: Safari before 16.4 does not open the whole file (`prova-componi.js`). `light-dark()` is unknown before iOS 17.5: `vecchiColori()` in `loader.js` rewrites `app.css` and `esperimenti.css` there, so write colours as usual, and pass it any new stylesheet (`prova-pagine.js` checks the colours).
- **Safari's engine without an iPhone:** `MOTORE=webkit node strumenti/prova-pagine.js`. It needs Playwright's WebKit (`npx playwright install webkit`; in a cloud chat that download may be blocked, and the official image `mcr.microsoft.com/playwright:v<version>-noble` has it in `ms-playwright/webkit-*`, then `npx playwright install-deps webkit` and `PLAYWRIGHT_BROWSERS_PATH`). For an old iPhone, the image `v1.22.0-focal` holds Safari 15.4: unpack it and run it with `chroot`. Close to an iPhone, not the same: the share sheet, the calendar file, the icon on the Home screen and the sizes of real text need a real one.

## 15. Without a network, updates

- The files of a destination are asked to the network first, so prices and warnings are new; after 2.5 seconds the saved copy is used, and for the next 20 seconds the other files take theirs at once (`primaRete`). `loader.js` asks for them while the database answers. Before 25 December 2026 the waits added up: a shared trip on a weak signal opened after 7.9 s, now 2.8.
- A trip opened once with a network opens again without one. `salvaTutto()` in `app.js` saves the photos, nearest day first, 4 seconds after opening. Info says where we are (`reteHTML()`).
- Full phone: the interactive map goes first, then the photos stop, never the days (`salvaCopia` in `viaggi.js`).
- `strumenti/sw-modello.js` becomes `sw.js`. A new version is installed only if every file that the pages load is there (`CORE`). Cache names start with `creaviaggi-`, because the other app on the same site deletes those that start with `viaggi-`.
- `pwa.js` looks at `reg.installing` at once and not only at `updatefound`: the browser can start the download of a new version by itself before that line runs.
- `cambia()` asks for the new version one second after it is ready, never at that very moment: Chrome then sometimes never changes, and people stay on the old one (28 times of 52; 0 of 50 since).
- On the first visit the service worker starts 3 seconds after the page is ready (`calma()` in `pwa.js`).
- An old copy of the app that opens a trip of a newer destination updates itself (`aggiorna` in `loader.js`).

## 16. The story book

`esperimenti.js` and `esperimenti.css`, also the backgrounds of Info, Aspetto.

- Texts, cover, animal and plates come only from `libro.json` of the destination (`T.libro`). `style`: `no`, `is` or `hr` = table, colours and music.
- Music: `audio/saga-sud` for `hr`, `audio/saga-nord` for `no` and `is`. It always comes from the network.
- Animals: `aquila`, `alce`, `bue`, `volpe`, `pulcinella`, `dalmata`, `kiwi`, `fenicottero`, `lucertola`. With an unknown name the rune goes there.
- A plate is a drawing of `art.js`, mirrored or not, and may have a third element: a detail of `OVER` (`church`, `train`, `ship`, `troll`…).
- A chapter is one page and the whole book scrolls (`typeset()`, `fit()`). A tall open book has no 3D scene (`.flat`): Chrome does not draw the bottom of pages higher than the screen otherwise.

## 17. PDF, calendar, messages

- `pdf.js`, with `vendor/jspdf-4.2.1/` and its fonts, loaded only when asked (`pdfSheet()` in `app.js`). "Il viaggio in una pagina" is the page to print. On iPhone the share menu opens only right after a tap: that is why there is a button once the file is ready. To check a change, make the PDF of every destination and look at the pages.
- The fonts of the PDF have Latin, Greek and Cyrillic letters only: `pulito()` takes out the rest, so where only that would be left (a photo author in Japanese) other words are written.
- `calendarExport()`: one event for each day, never the private link; the place with its country. Lines of 75 bytes at most, folded between two letters.
- `foglio()` in `app.js` opens the share menu of the phone; if it does not open (after a wait the phone may refuse, as in SOS after the GPS) it copies the text instead. No button stays silent.
- The preview of a link in WhatsApp is the same for every trip (`og:` in `index.html`). **Never add `og:url` or `rel="canonical"`:** some apps would open that address and lose the code of the trip.

## 18. The look

Chosen by Daniele on 24 December 2026.

- Each question has a photo at the top and the choices near the thumb. `possibili()` in `crea.js` picks the photos among the covers of the routes that still fit; `scena.js` changes one every five seconds, never with "reduce motion". `APRE` is a short list of covers to start with.
- Photos are 1024 pixels wide: do not make them fill a whole phone screen.
- From 900 px (the end of `app.css`): `.colonne` holds two columns. Below 900 px nothing changes.
- The drawn map is `cartina.js`: in the preview, in the trip and in the PDF; the pages for Google use its frame, `riquadro()`. It shows a frame around the route, wider when no coast or border would be in view (Rovaniemi), and never past the cut edge of the land. It writes the name of every place where one sleeps, if needed one line further away, on two lines or smaller. A two-line name is two `tspan`: `pdf.js` draws them one by one. `prova-pagine.js` opens the preview of every route (390 px) and every trip (320 px) and fails if a stop or a name is outside, or a bed has no name.
- In the preview the days are threaded on a dashed orange line, the stroke of the route on the map (`.giorni` in `app.css`).
- The neighbour countries on that map, in the PDF and in the book are the key `v` of `mappa.js`, in a colour between the sea and the land. `strumenti/mappa-vicini.js` writes it (Natural Earth, public domain; how to run it is at the top of the file), after every new or changed map. Without `v` they look like sea.
