# Photos: how they were found

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## How the four destinations of 24 December were made

Norway, Morocco, Costa Rica and New Zealand are all online.

- **Photos can be downloaded from the cloud**, slowly. Wikimedia refuses 1024 px (error 400): ask for 1280 px, or 960, and make it 1024 here. Error 429 is a temporary limit: wait the seconds in `retry-after`, one request at a time. On 23 December 2026 Norway took about half an hour, then Wikimedia refused 20 times in a row: stop there and try again later. Look at every photo: one showed another waterfall.
- Tried all together with placeholder photos: the validator, `prova-componi.js` (27 of 27) and the 12 new trips at 390x844, five screens each, passed. `prova-abbina.js` gives 16 of 18, and 18 of 18 with the app chat's new version, online since 24 December 2026.
- With all seven destinations 31.5% of the possible answers find a trip; with three it is 7.8%.

## Photos from Unsplash for the drafts (branch `claude/foto-bozze`, 26 December 2026)

Free photos of Unsplash only, never "Unsplash+". For each one the photo page was read (title, place, description) and the picture was looked at. Searches: pages `/s/photos/<words>`, first page of results. Unsplash answers 429 when several searches run together: one at a time. Icelandic, Finnish and Polish names give different results with and without accents.

**30 December 2026: Unsplash refused our program** ("Authorization required" on the search pages): stopped, not to be got around. Leads from the web search, pages not opened: Akureyri church (Lachlan Gowen, Ludovic Charlet), Húsavík `DeTx8hvUc5E` (Freysteinn G. Jonsson).

### Iceland: 9 more ready (46 ready, 28 drafts)

- **Ready:** `is-glymur`, `is-gerduberg` (black and white photo), `is-ytri-tunga`, `is-londrangar`, `is-studlagil`, `is-kvernufoss`, `is-kalfshamarsvik`, `is-hjalparfoss`, `is-asbyrgi`. Driving times written again with 63 points.
- **New swaps:** `is-ring-road` day 2 (Lóndrangar for Arnarstapi or Djúpalónssandur, Ytri Tunga for Djúpalónssandur), `is-selvaggia` day 9 (Hjálparfoss for Gjáin or Háifoss).
- **A photo was found, but its page does not name the place, so still drafts:** `is-raudfeldsgja` (zS_wx6uymtI looks like the gorge, the page says Arnarstapi), `is-skutustadir` (1wbbEnfXRqA, only Mývatn), `is-hljodaklettar` (MENKYREW_1E, no place), `is-falljokull` (0WI7ppqeceE is a path; another one is Fláajökull, a different glacier), `is-hveravellir` (rizYFhenGqY and Cafq7-kjGIg are dark outlines), `is-helgafell` (rPmPsd1N4Vs, a sunset, page not read).
- **Searched, nothing usable, do not search again:** `is-berserkjahraun`, `is-hellulaug`, `is-husavikurfjall`, `is-leirhnjukur`, `is-earth-lagoon`, `is-rjukandi`, `is-hoffell`, `is-deildartunguhver`, `is-drangsnes`, `is-borgarvirki`, `is-ketubjorg`, `is-grettislaug`, `is-hrafnabjargafoss`, `is-drekagil`, `is-holuhraun`, `is-raudholar`, `is-ljotipollur`, `is-aegissidufoss`. `is-highland-baths`: only Kerlingarfjöll was searched, results not looked at.
- **Not searched, other facts are missing:** `is-thingmannaa`, `is-hafnarnes`, `is-baldur`.

### Other destinations: 13 more ready

| Place | Photo page says | What was put right |
|---|---|---|
| `jp-honganji` | Higashi Hongan-ji | |
| `jp-nakanoshima` | "公會堂, 大阪市", the public hall of Osaka | **weak:** the page does not say Nakanoshima; the hall stands on the island, at the end of the park |
| `no-bergenhus` | Bergenhus, Bergen | |
| `hr-tkalciceva` | the Ban Jelačić square | `open` until 12:00 and no longer 13:00: good for all the sources on the market |
| `ma-menara` | "Menara pavilion in Marrakech" | **weak price:** 70 dirhams for adults, 10 "public rate", on visitmarrakech.com; free in Wikivoyage of 2018. We count 6.5 € |
| `pl-grotta-drago` | Wawel Dragon, Kraków | the photo is the statue at the exit, not the inside of the cave |
| `mx-las-coloradas`, `mx-celestun-spiaggia` | the place | |
| `tr-cammino-kabak` | the beach of Kabak | the photo is where the walk ends |
| `th-chaiwatthanaram` | the temple | 80 baht (ayutthaya-history.com), 8:30 to 18:30 |
| `th-yai-chai-mongkhon` | the temple | 20 baht, 8:00 to 18:00 (Wikivoyage) |
| `th-parco-lanta` | the park | 200 baht (June 2026), 8:30 to 16:30 |
| `th-casa-nera` | Baan Dam Museum | **old facts:** 80 baht in guides of 2018 and 2022, hours of 2018. Said in the place |

**New early visits:** `jp-honganji` in `jp-kyoto-nara-osaka`, `jp-nakanoshima` in `jp-tre-citta-piano`, `no-bergenhus` in `no-fiordi-due-settimane` and `no-treno-bergen-flam`, `hr-tkalciceva` in `hr-plitvice-inverno`.
**New swaps:** Honganji in `jp-kyoto-nara-osaka` and `jp-tre-citta-piano`; Menara in `ma-atlante-e-vento`, `ma-dune-e-kasbah`, `ma-marrakech-e-montagna`.

**Drafts that now have their photo, and wait only for other facts:** `gr-elafonisi`, `gr-samaria`, `gr-paleochora`, `gr-mura` (price, hours and checks), `pl-gubalowka` (price and hours: pkl.pl does not open from here), `mx-isla-mujeres-punta-sur` (day price; Wikivoyage says only free after 17:00), `fi-yllas-cima` (price of the cabin lift: ski.yllas.fi does not open from here).

**Photo found, but its page does not name the place, still drafts:** `th-erawan` (Vl-oHOggwpM and z7QXdw32-IY say only Kanchanaburi, which has other falls too; price and bus are now in the draft), `th-bang-pa-in` (zTFIpeK5pjI, only Ayutthaya), `mx-cenote-azul` (xcLcgl9Aldw, H8KLS6K0eDA, only Bacalar), `mx-sian-kaan` (the beach or the boardwalk, not the canals), `tr-mercato-fethiye` (9WJwL2AgXiA, not surely the Tuesday market), `fi-ounasvaara` (vzWYfNGpUfc, summer; the place is a winter trail).

**Searched on Unsplash, nothing usable, do not search again:** `jp-cicogne`; `gr-kommos`, `gr-agia-triada`, `gr-lato`, `gr-museo-chania`; `pl-castello-saline` (only the mine); `no-bordalsgjelet`; `mx-xkeken`, `mx-kinich-kakmo`, `mx-labna`, `mx-choco-story`, `mx-fuerte-san-miguel`, `mx-bacalar-forte`, `mx-los-rapidos`, `mx-gran-cenote` (only Unsplash+), `mx-puerto-morelos-barriera`, `mx-holbox-tre-isole`, `mx-holbox-punta-mosquito`; `tr-teatro-kas`; `fi-korundi`, `fi-giardino-artico`, `fi-vikakongas`, `fi-kaunispaa`, `fi-kiilopaa`, `fi-sajos`, `fi-lago-akaslompolo`, `fi-kuertunturi`; `th-cimitero-don-rak`, `th-khao-takiab`.

**Not searched, because more than the photo is missing (price, hours, position or sources):** the drafts of `costa-rica`, `nuova-zelanda-sud`, `albania-sud`, `canarie-tenerife-gomera`, and the other ones of `croazia`, `marocco-sud`, `norvegia-occidentale`, `giappone-kansai`, `tatra-cracovia`, `lapponia-finlandese`. First the facts, then a photo.
