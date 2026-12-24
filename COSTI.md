# Cost per day: what is ready and what is missing

Written by the app chat on 24 December 2026. Daniele agreed to the method that day, on a card. The calculation is online; the prices are not in the catalogue yet.

## The method

Per person per day = car + road (fuel, tolls, parking) + beds + food + tickets, for the month and the number of people chosen.

- Two prices for car and beds: busy months (`high`) and all the others.
- Car and road are split between the people in the car, a double room between two. One person alone pays all of it.
- From four people the car is a bigger class. More than five people take more cars.
- The figure is rounded to 10 euros and shown as "circa". If one part is missing, the trip says "da calcolare".
- Not included: flight, travel insurance, shopping, extra tours. Guided trips never get a calculated figure.

The numbers that are our own choice (people, litres per 100 km, rounding) are in `matching.costs` of `catalogo/regole.json`.

## The keys that the app reads

The format and the validator belong to the catalogue chat. This is a proposal: the validator refuses these keys today, so they must be added there first. The app that reads them (`costi.js`) is online.

In `destinazione.json`:

```json
"prices": {
  "high": [7, 8],
  "car":     { "eur": [37, 41], "sources": ["https://..."], "checked_at": "2026-12-24" },
  "car_big": { "eur": [56, 59], "sources": ["https://..."], "checked_at": "2026-12-24" },
  "fuel":    { "eur": 1.97, "sources": ["https://..."], "checked_at": "2026-12-24" },
  "food":    { "eur": 28, "sources": ["https://..."], "checked_at": "2026-12-24" },
  "bed":     { "eur": [0, 0], "sources": ["https://..."], "checked_at": "2026-12-24" }
}
```

- `eur` is one number for the whole year, or two: normal months, busy months.
- `car`, `car_big`, `car_4x4`: rental per day, with damage insurance and compulsory taxes.
- `fuel`: per litre. `food`: per adult per day. `bed`: a double room per night.
- `local`: city transport per person per day, only for the routes without a car.

`bed` can also be on one of the `bases`: there it wins over the one of the destination.

In `percorsi.json`, `car_extra` on a route: tolls, parking, car ferries and the fee for leaving the car in another town, in euros per car for the whole trip. Routes with a car need it, also when it is 0: without it the app gives no figure.

`strumenti/build.ps1` puts all this in `sommario.json`, together with the kilometres. `node strumenti/prova-costi.js` checks the calculation.

## The prices collected

They are in `strumenti/prezzi.json`, with pages and dates, for Iceland, Norway, Croatia and southern Albania. `status` is `ok` or `weak` (an estimate of a travel site, an old price, or a price list that does not name the season). In `car_extra`, `complete: false` means that the note says what is missing: do not use it as it is.

Still missing:

- **Beds, everywhere.** Daniele chose the paid price service (Nuitee) on 24 December 2026, before its terms were read: they do not allow our use, see below. Where the prices come from is open again, and theirs to decide.
- **Norway, car in summer.** The only real price list found (Hyre, Bergen) does not say if July costs more, and two travel sites differ by about five times. A quote is needed. The fee for returning the car in Alesund too.
- **Norway:** ferry Hjelmeland-Nesvik, parking at Stegastein, Briksdal and in Bergen, tunnels to Alesund airport.
- **Croatia, car:** only ranges from travel sites. Croatian companies publish their prices every day (for example lutar.hr, "Price List"), but only for that day: look in July.
- **Croatia:** parking at Plitvice, 7 euros per vehicle on [one page](https://travelplitvice.com/blog/plitvice-lakes-on-a-budget) of February 2026: not added yet. New motorway tolls without barriers start on 1 March 2027: the plate must be registered, or there is a surcharge. Check the prices again then, and how rental companies handle it.
- **Iceland:** parking at Askja, Kerlingarfjoll and Haifoss. Landmannalaugar is 1,500 ISK in our catalogue and 450 on the page read in December. For `is-selvaggia` it must be decided which car class is enough for the F roads.
- **Albania:** a newer fuel price, parking at Benje.

## Sites that cannot be used

- **discovercars.com**: its terms (17.2 and 16.3, read on 24 December 2026) forbid copying its content for business, and collecting the prices of rental companies. Other comparison sites: read their terms first.
- **Booking.com** and **Numbeo**: the same, without a written permission or a paid licence.
- **Nuitee Connect** (before: LiteAPI): its [terms](https://nuitee.com/terms-and-conditions) (part 2, sections 3 and 5, read on 24 December 2026) allow a travel platform to show prices to its own travellers, but forbid storing them, building databases, passing them on and making other works from them. Our catalogue is a public file, so this needs their written permission.
- The terms of the pages in `strumenti/prezzi.json` were not read one by one. They are normal public pages, read by hand, a few figures each.
