# Proposal: flights and nights (24 December 2026)

Daniele said yes on 24 December 2026: build it as proposed. **Nothing goes to `main` without Daniele's ok.**

Step 1 is built: every key below is valid with the same name, and `FORMATO.md` is now the reference. This file keeps the reasons and the examples. Made precise while building: `sources` and `checked_at` of an airport are for `before_min` and `to_town`, because `sleep` has its own; a variant with only a new `airport` keeps the way home of the route, also in a round trip; `open` may have the same time twice (one fixed start).

**Idea:** people type when they land and when they fly back. The app **calculates** what fits, with driving times, sunset and the limits we already have. The catalogue adds only what cannot be calculated. Checked with a throwaway program on all 16 routes.

## 1. Calculated or written?

| Calculated by the app, no new data | Written in the catalogue, because nothing can calculate it |
|---|---|
| When they are free after landing, when they must be back at the airport | How early that airport wants people (`before_min`) |
| Early, afternoon, evening or night arrival: only the time counts, there are no classes | Until when a place can be visited (`open`) |
| Sunset, from position and date | If driving in the dark is forbidden there (`dark`) |
| Which stops fit, move or go, and where the first and last night are | A different ending, or the opposite direction (`variants`) |
| If a trip needs one more night, or can lose a day | A day that must stay (`keep`) |
| "Far" destination: 4 or more hours of clock difference from Italy | How many dates before day 1 people leave Italy (`leave_before`) |

## 2. New keys, all optional

`null` or missing = not known. The app then takes the careful choice and says so.

**`regole.json`, new part `flights`.** Our own margins, like the driving limits: not facts about an airport.

```json
"flights": {
  "exit_min": 45, "exit_border_min": 75, "car_out_min": 45, "car_in_min": 45,
  "before_min": 120, "before_border_min": 180, "car_desk_until": "22:00",
  "drive_h": 3, "drive_h_far": 1, "far_h": 4, "base_until": "21:00", "rest_h": 9,
  "start": "08:00", "wake": "06:00", "late_min": 30, "night_until": "05:00", "slow": 1.2
}
```

`slow`: clock times use `tempi.json` x 1.2. On the 24 days with a driving time set by hand and no missing stops, that time is 1.18 times the table (median).

**`destinazione.json`**

| Key | Meaning |
|---|---|
| `driving.dark` | `"never"`, `"avoid"`, `"ok"` or `null` (treated as `avoid`). From the rules we already have: Costa Rica and Morocco `never`, southern Albania `avoid`. The others: to read |
| `entry.border` | `true` if there is passport control on arrival from Italy |
| `leave_before` | `[1, 2]`: people leave Italy one or two dates before day 1. New Zealand |
| `utc_h` | Fixed clock, only where phones may be wrong. Morocco: `0`. An old phone would show sunset one hour late, and here that is a safety rule |
| `airports[]` | `before_min`; `to_town` (how to reach the town without a car); `sleep` (below, for a night near the airport); `sources` and `checked_at` when one of these is there |
| `bases[].sleep` | Section 5 |

**`blocchi.json`**: `open`, the first and last time a visit can **start**: `["08:00", "14:00"]`, or `"light"` (daylight), or `"any"`. If it changes with the season, the shortest. Without it a stop cannot move to another time. Needed first on the first two and last two days of each route: 45 places of 158.

**`percorsi.json`**: `days[].keep`, the reason why a day can never be dropped (New Zealand: the light day after the flight). `variants`: section 4.

## 3. Rules

**Hard limits, never broken:** driving hours and day length of `regole.json`; at most `drive_h` hours at the wheel on the landing day (`drive_h_far` if far); with `dark: never` the car is parked by sunset, except up to 15 minutes inside a town in Morocco. With `avoid` or `null`, driving later than 30 minutes after sunset is chosen only if nothing else works, with a warning.

**Arrival**
1. Landing before 05:00 belongs to the evening before: day 1 and the first hotel night are the date before. The same for a take-off before 05:00.
2. Free = landing + exit + hire car. If they come out after `car_desk_until`, or it would be dark where that is forbidden, the car is collected the next morning.
3. A stop fits if they reach it by `at` + 30 minutes, or at any time inside `open`.
4. The app takes the first that works: as written; later the same day; moved to another day that passes within `local_min` minutes and stays inside every limit; taken out, optional stops first, with the rules of "Matching" (never the cover photo); first night near the airport, then straight to the base of day 2; **one more night**; no.
5. If "taken out" and "near the airport" lose the same stops, the beds of the route stay.
6. At least `rest_h` hours between reaching the hotel and leaving the next morning.
7. A changed day no longer uses its `drive_h`, which counted other stops: it uses `tempi.json`.

**Return**, the same backwards: be at the airport `before_min` + car return before take-off. As written; last stops moved to the evening before; taken out; **last night near the airport**, with the car returned the evening before; no.

**Night near the airport:** the nearest base, or the `sleep` area of the airport if the base would be reached after 22:00 or they must be at the airport before 08:00.

**Dates longer or shorter than the route:** one day more = one more night, at the end that needs it. One day less = the app drops one day that starts and ends at the same base, without the cover photo and without `keep` (14 of 16 routes have one). More than that: another trip.

**"This flight does not work"** is a real answer. The app says why, and which landing or take-off times do work: it tries the whole day with the same rules. That list is also the filter for the automatic flight search (feature 3).

**What the test shows**: routes that stay exactly as written, of 16, in the middle month of each. `open` is not known yet, so here no stop could move:

| Landing | 10:00 | 14:00 | 16:00 | 19:00 | 23:00 | | Take-off | 08:00 | 11:00 | 14:00 |
|---|---|---|---|---|---|---|---|---|---|---|
| | 14 | 12 | 11 | 10 | 4 | | | 12, car back the evening before | 11 | 16 |

- Iceland's day 1 as written would need a landing before about 08:20 and 4.3 hours at the wheel (Ring Road). With the limit of 3 hours it never happens: it is a day for people who already slept there.
- `is-selvaggia` always needs one more night: its first base is 3.2 hours away. With a limit of 3.5 hours it would work for landings until about 15:30, without the cave.
- Moving helps a lot. In `no-settimana-dei-fiordi` nothing is lost even with a late landing: Bryggen and Fløyen fit on day 6, back in Bergen. In Albania, Berat moves to the evening of day 2.

## 4. Other airports and the opposite direction

One new idea, `variants`: "replace days X to Y with these". The days are written as always, so the validator builds the whole route and checks it with the same rules.

| Key | Meaning |
|---|---|
| `id` | Short name, saved in the trip: never renamed or deleted |
| `airport`, `airport_out` | Only the one that changes |
| `replace` | `[10, 12]`: first and last day replaced. The opposite direction replaces all of them |
| `days`, `text` | The new days; one Italian sentence on what changes |
| `months` | Optional, if fewer than the route |

The app **never invents** another ending or turns a trip around by itself: opening hours, boats and texts would be wrong. Without a variant it says that this trip starts and ends where it is written. Write them first for the three one-way routes (two in Norway, one in New Zealand); a round trip gains little.

## 5. Places to sleep

```json
"sleep": {
  "area": "Centro, vicino alla stazione", "why": "...", "avoid": null, "parking": "...",
  "busy": [5, 6, 7, 8, 9], "search": "Bergen, Norvegia",
  "sources": ["https://en.wikivoyage.org/wiki/Bergen"], "checked_at": "2026-12-24"
}
```

| Key | Meaning |
|---|---|
| `area`, `why` | Where to look, and the reason. In a small village the area is the village |
| `avoid`, `parking` | One sentence, or `null` |
| `busy` | Months to book well ahead. Not a number of weeks: sources say "well in advance" and we do not invent one |
| `search` | Words for the booking site: some bases are farms or valleys that a site may not know |
| `ll` | Only if the area is not at the base |
| `only` | Name of the place to sleep, **only where there is just one or two** |

What the page read for Bergen says: book well ahead from May to September, no particularly unsafe area, parking generally forbidden in the centre, and a car park next to the station.

**No hotel names, except `only`.** They close and change, every one needs a yearly check, and a list looks like selling. An area stays true for years, and the booking site shows what is free on those dates.

## 6. Compatibility

- Everything is optional, `format` stays 2, no id changes. No typed flights = the trip of today.
- Tried on a copy: with all the new keys filled in, today's trip builder (`componi.js`) gives the 13 online trips **identical**, letter by letter. Today's validator refuses unknown keys, so it changes first.
- Order: validator and `FORMATO.md`; app; data. The smallest useful data is `dark` and `border`, seven values each: with those the app can already adapt every trip.
- The trip saves what people typed, not the result. If a correction changes the result, the app says that the programme has changed.
- Hotel prices (feature 4) need position, dates and people: all there.

## 7. Examples

**A. Ring Road, landing in Keflavík at 16:00.** Out with the car at 17:30.
- As written: no. The cave Víðgelmir is at 12:45. It is optional. It does not fit on day 2 either (6 hours of driving, limit 5.5).
- 1 June to 12 September: straight to Eldborg, 2.6 hours, there by 20:40, before dark. The cave is lost, the rest stays.
- From 13 September it would be dark: first night in Reykjavík (18:30), then day 2 straight to Kirkjufell and Búðardalur, 4.5 hours. The cave is lost, and the night at Eldborg.
- With one more night, nothing is lost: Reykjavík, the next day the cave at 12:45, Eldborg at 16:20.
- Text: "Atterrate alle 16:00: la grotta di Víðgelmir non ci sta. Con una notte in più la vedete."

**B. Costa Rica, 8 days, flight home from San José at 09:30.** At the airport at 06:30, car back by 05:45.
- As written: no. They would leave Manuel Antonio at 02:15, in the dark, and in Costa Rica our rule is to drive only by day.
- Last night near the airport: day 7 keeps the park (07:00 to 11:00), then 3.9 hours of driving in the day, car returned by about 15:10. Sunset is between 17:20 and 17:50. They sleep in Alajuela, 2-3 km from the airport.
- Lost: an afternoon and a night at the sea. No place, no extra day. Day 8 of this route already gives the same advice in words.
- From a take-off at 13:20 the trip stays as written.

**C. Stavanger-Ålesund, flying home from Bergen.** Ålesund to Bergen airport is 9 hours by car: never on the last day. So a written ending, still 12 days:

```json
{ "id": "bergen", "airport_out": "BGO", "replace": [10, 12], "text": "...", "days": [
  { "title": "Le Aquile, poi a sud", "art": "geiranger", "base": "sogndal",
    "stops": [{ "block": "no-ornesvingen", "at": "09:00" }] },
  { "title": "L'ultimo traghetto, fino a Bergen", "art": "arrivo", "base": "bergen",
    "stops": [{ "link": "no-traghetto-fodnes-mannheller", "back": true },
      { "block": "no-bryggen", "at": "15:00" }, { "block": "no-floyen", "at": "17:00" }] },
  { "title": "Rientro da Bergen", "art": "rientro", "base": null, "kind": "departure", "stops": [] }] }
```

- Lost: Trollstigen, Gudbrandsjuvet, Rampestreken, Trollveggen, Aksla. Gained: Bryggen and Fløyen. Geiranger, the cover, stays.
- Tried on a copy: the validator accepts it, with a note for two drives of more than 3 hours without a stop, and the app builds it.
- A short flight from Ålesund to Bergen could keep every place. No timetable could be opened, so it is not proposed.

## 8. The work

Times are Claude's, estimated from the earlier trials (30 to 50 minutes for a whole destination without photos). Corrected after Costa Rica, the first destination.

| Step | Time | Effort |
|---|---|---|
| 1. Validator, its tests, `FORMATO.md` | about 20 minutes | Extra |
| 2. `dark` and `border` for all seven | about 10 minutes | High |
| 3. `open` and `sleep`, one destination (airports are a separate job) | about 5 minutes, measured on Costa Rica; first estimate 10 to 25 | High |
| 4. The same for all seven: 70 bases, 45 places, without the airports | about 45 minutes; first estimate 2 hours with the airports | High |
| 5. Three one-way routes: other endings and opposite direction | about 30 minutes | High |

Order: Costa Rica as a trial, then Iceland, Norway, Morocco, Albania, Croatia, New Zealand (online since 24 December 2026).

## 9. Decided by Daniele (24 December 2026)

All five as proposed: do not ask again.

1. Hours at the wheel after landing: 3.
2. When a flight does not fit: keep the days and lose a stop, with one more night offered next to it.
3. Hotel names: none, except where there is only one place to sleep.
4. Other endings: first the three one-way routes, starting with Bergen.
5. Allow the airport sites and one booking site in the cloud environment. Daniele still has to press the button that allows them.

## 10. Requests to the app chat

1. Ask for landing and take-off (airport, date, local time) after the trip is chosen. "Quando parti?" becomes the **arrival** date. Optional: it can be skipped.
2. Build section 3 as calculations only, with a test file on all routes and all hours, like `prova-componi.js`. Say everything that moved, went out or changed bed.
3. Save the typed flights and the variant in the trip. New optional fields need new database rules. No flight number, no booking code.
4. A night near the airport can be at an airport's `sleep` area, which is not a base.
5. Sunset from position and date. For Morocco use `utc_h`, not the phone.
6. Under each night: area, why, avoid, parking, and a search link with dates and people. Nothing known = say so, and still give the link. No commission code: Daniele asks a lawyer first.
7. Read the booking site's own rules on search links, and try every `search` on a real phone.
8. Show `variants` as "Altro aeroporto?", with what is lost and gained.
9. Things to book: car days and hotel nights follow the adapted trip.

## 11. Not checked

- The official airport pages are blocked in the cloud environment, so the minutes in `flights` are our careful choice and `before_min` is empty. Sites to allow: those of the airports, `safetravel.is` and one booking site.
- The 1.2 factor comes from days driven or judged by hand, not from measured trips.
- Opening hours, `sleep` and `dark` for the other destinations are not collected yet.

Sources opened on 24 December 2026: the catalogue and its `tempi.json`; `en.wikivoyage.org` (Bergen, Alajuela).
