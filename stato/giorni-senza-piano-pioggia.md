# Outdoor days without a rainy-day plan about the weather

Measured on 30 December 2026 for «Domani piove» (swap a rainy tomorrow with one of the next 3 days), which was **not built**. Do not measure it again unless the catalogue changes a lot.
- How: 142 routes, one 2027 date for each of their months = 958 trips. Two whole days that start and end in the same beds; bookings, closings, light, sleep and effort respected.
- Result: a useful swap (first day mostly outdoors, the other mostly not) in 40 trips, 4.2%; the line to build was 25%. Looser limits: 16.9%, and 26.4% only by also dropping every rule except the same bed.
- Why no swap: of 2,798 mostly outdoor days, 72% have no day with the same beds in the next 3, and 23% only one that is mostly outdoors too.
- What helps more: a `plan_b` for rain. 614 of those 2,798 days have none that the app recognises as about the weather (`delTempo()` in `app.js`). In 11 the written one is fine and only a closing day took it away. The others, counted once and not once a month, are **94 days in 50 routes**, listed here: 46 have no `plan_b`, 48 (marked *) have one about something else: tiredness, heat, a closed road, a full boat.

"Mostly outdoors": at least 2 hours, and 60% of the visit time, in places outdoors by category, `weather`, difficulty 3 or more, or a walk of 3 km or more; not under a roof (museums, caves, mines). It is a rule, not a reading of every place. After the day: its main outdoor stop (the longest that is not optional). First and last days and variants are not counted.

**Done on 30 December 2026: costa-rica (15 days) and nuova-zelanda-sud (12 days). Still to write: 67 days in 41 routes.** Whoever finishes a destination takes it off this list. How it went: first the facts already in the catalogue (a visit moved to the next free half day, a stop already marked `optional`), then one place indoors read on its own page. The words "piogg", "piov", "vento", "maltempo" are what `delTempo()` recognises.

## islanda (11)

- `is-ring-road` (5): 2 `is-arnarstapi`, 7 `is-hengifoss`, 8 `is-stokksnes`, 9 `is-svartifoss`, 10 `is-skogafoss`
- `is-costa-sud` (2): 2 `is-seljalandsfoss`, 3 `is-svartifoss`
- `is-ghiaccio-piano` (2): 3 `is-skogafoss`, 5 `is-stokksnes`
- `is-selvaggia` (2): 7 `is-dettifoss`, 9 `is-gjain`

## messico-yucatan (10)

- `mx-giro-dei-maya` (5): 3 `mx-chichen-itza`, 8 `mx-uxmal`, 10* `mx-edzna`, 11* `mx-calakmul`, 12* `mx-becan`
- `mx-laguna-e-foresta` (2): 3 `mx-coba`, 6 `mx-kohunlich`
- `mx-valladolid-e-cenote` (2): 3 `mx-chichen-itza`, 5* `mx-ek-balam`
- `mx-yucatan-piano` (1): 3 `mx-chichen-itza`

## canarie-tenerife-gomera (19)

- `es-due-isole-piano` (3): 5 `es-valle-gran-rey`, 6 `es-arure`, 12 `es-puerto-de-la-cruz`
- `es-bus-due-settimane` (2): 3 `es-los-cristianos`, 8 `es-puerto-de-la-cruz`
- `es-bus-isola` (2): 4 `es-los-cristianos`, 5 `es-puerto-de-la-cruz`
- `es-bus-mare-e-vulcano` (2): 4 `es-los-cristianos`, 5 `es-puerto-de-la-cruz`
- `es-bus-natura` (2): 4 `es-punta-hidalgo`, 8 `es-los-cristianos`
- `es-bus-tre-montagne` (2): 8 `es-los-cristianos`, 9 `es-montana-amarilla`
- `es-tenerife-tre-case` (2): 2 `es-el-medano`, 9 `es-puerto-de-la-cruz`
- `es-bus-selvaggia` (1): 10 `es-los-cristianos`
- `es-due-isole` (1): 4 `es-valle-gran-rey`
- `es-sentieri-due-isole` (1): 7 `es-valle-gran-rey`
- `es-sole-inverno` (1): 4 `es-puerto-de-la-cruz`

## thailandia (10)

- `th-andamane-in-treno` (2): 7* `th-phra-ae`, 9* `th-klong-dao`
- `th-capitali-del-siam` (2): 4* `th-si-sanphet`, 6* `th-mahathat-sukhothai`
- `th-grande-nord` (2): 3* `th-mahathat-ayutthaya`, 5* `th-mahathat-sukhothai`
- `th-kwai-e-andamane` (2): 9* `th-phra-ae`, 11* `th-klong-dao`
- `th-fiume-kwai-piano` (1): 7* `th-si-sanphet`
- `th-treni-lenti` (1): 4* `th-si-sanphet`

## sri-lanka (3)

- `lk-nord-ed-est-estate` (2): 3* `lk-abhayagiri`, 7* `lk-polonnaruwa`
- `lk-grande-giro-inverno` (1): 4* `lk-polonnaruwa`

## norvegia-occidentale (7)

- `no-bergen-alesund` (1): 3* `no-naeroyfjord`
- `no-bergen-e-flam` (1): 3* `no-naeroyfjord`
- `no-fiordi-due-settimane` (1): 5* `no-naeroyfjord`
- `no-fiordi-grande-traversata` (1): 5* `no-naeroyfjord`
- `no-fiordi-piano` (1): 4* `no-naeroyfjord`
- `no-settimana-dei-fiordi` (1): 3* `no-naeroyfjord`
- `no-treno-bergen-flam` (1): 3* `no-naeroyfjord`

## giappone-kansai (4)

- `jp-kyoto-nara-osaka` (1): 4 `jp-arashiyama`
- `jp-monti-sacri` (1): 7 `jp-nachi`
- `jp-neve-terme-castelli` (1): 7 `jp-amanohashidate`
- `jp-tre-citta-piano` (1): 8 `jp-arashiyama`

## croazia (1)

- `hr-laghi-canyon` (1): 3* `hr-krka`

## marocco-sud (1)

- `ma-atlante-e-vento` (1): 3 `ma-ouzoud`

## azzorre (1)

- `az-grande-traversata` (1): 8* `az-criacao-velha`
