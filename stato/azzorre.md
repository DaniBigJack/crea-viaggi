# Azzorre: São Miguel, Pico e Faial (`azzorre`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## Online since 28 December 2026, after the owner's look (written on 26 December 2026)

**19 places with photo, 11 drafts, 2 rides, 5 routes by hire car, map, driving times, 12 drawings, climate, beds, prices, holidays, suitcase, phrases, story book (19 chapters), games.** Ids start with `az-`; the flight test is `node strumenti/prova-voli.js '^az-'`.

**Why the Azores:** on main 93db341, on all 29,700 answers, only 29 were empty, so the count was about who gets a better trip. With these five routes the Azores are among the proposals in 5,492 answers and first in 892; answers with fewer than three proposals went from 1,724 to 1,551.

| Route | Days | Airports | Nights | Months | Effort, wildness | Two people, a day each (April; July) |
|---|---|---|---|---|---|---|
| `az-sao-miguel-cinque` | 5 | PDL | Ponta Delgada 4 | all | 1, 3 | 95; 120 |
| `az-sao-miguel-calma` | 8 | PDL | Ponta Delgada 3, Furnas 3, Ponta Delgada 1 | all | 2, 4 | 100; 125 |
| `az-pico-faial` | 7 | HOR to PIX | Horta 3, Madalena 3 | March to November | 2, 5 | 105; 135 |
| `az-tre-isole` | 11 | PDL to HOR | Ponta Delgada 4, Madalena 3, Horta 3 | March to November | 2, 4 | 110; 140 |
| `az-grande-traversata` | 14 | PDL to HOR | Ponta Delgada 2, Furnas 3, Ponta Delgada 1, Madalena 4, Horta 3 | April to October | 3, 4 | 110; 140 |

**Choices**
- The flight between islands and the ferry are never on the day of the flight home. No car ferry: another car on each island (`new_car`).
- The climb of Pico and the whales are `optional`, with a true alternative. Outside their months the app uses the alternative.
- Flights PDL-PIX have no fixed hour: `at` 10:00 is a place in the day, the text says to choose when buying.
- `tempi.json` counts the Horta-Madalena ferry as a road (34 minutes): it is the server's map. No route drives there.

**Prices:** hire car, average of the low and high season prices of a local magazine plus its price for full insurance (travel-azores.com), next to five guides that are cheaper. Beds: averages of guides, some in dollars. Flight between islands 70 euros: average of two guides (45 to 120). Fuel 1.834 from 1 December 2026.

**Photos: all from Unsplash, free licence, each page read with the web reader and each picture looked at.** The page names the place for all but four, where it names the town or the island and the picture leaves no doubt: `porto-pim` (page: Horta), `madalena` (page: Pico Island, Mount Pico; the rock is the islet in front of Madalena), `altopiano` (page: Ilha do Pico, Pico Mountain), `balene` (page: Faial, whale watching).

Pages that do **not** name the place, so not used: Lagoa do Fogo ypL_ODqfiSY, zzTtS8u0Xr0, c3JBTZ-OnzY, fASaLwOrxic, NBvD2GAMlrE; Mosteiros 8aH-PjIabHE; Santa Iria oqKImcQUjeM, 8ikze7KugY0; Arnel aUiMaFHM7Pk; Sossego 8ZfgL4PQP2Q; Dona Beija z2d8HxTBdKw; Pico do Ferro R1T6l1WCgSI; Varadouro fnoMVxYxPYg. Not read yet: Ferraria tMo9ZkbnqMk, Boca do Inferno 2CFLSjXSDt0.

**Drafts that wait only for a photo:** `az-dona-beija`, `az-pico-ferro`. The others also need a fact: see `bozze.json`.

**How it was read.** The official sites (parquesnaturais.azores.gov.pt, trails.visitazores.com, turismo.azores.gov.pt, montanhapico.azores.gov.pt, ipma.pt) open only with the web reader, which allows about 100 pages an hour. Wikimedia answered 429 four times. Foreign ministry: the sheet `schede_paese/pdf/PRT.pdf`, of 18 August 2026.

**Doubts, and what to read again**

| What | When |
|---|---|
| Road of Lagoa do Fogo closed to cars, with a shuttle: 1 August to 30 September in 2026, and announced for the Easter school holidays of 2027. Dates of summer 2027 | March and June 2027 |
| Summer timetable of the Horta-Madalena ferry: only the winter one (until 8 February 2027) was read | April 2027 |
| Entrance to Capelinhos (about 10 euros) and parking or entrance at the fumaroles of the lake (about 3): from one guide | before summer |
| Gruta das Torres: the official page says open since 19 July 2026, another site says closed | before using it |
| Hours of flights PDL-PIX for summer 2027 | when they are on sale |
| Minutes to be at the three airports before take-off (`before_min`): no source found | when found |
