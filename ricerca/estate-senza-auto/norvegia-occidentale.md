# Western Norway without a car: facts for the catalogue

Research only, pages read on 25 December 2026. Nothing in `catalogo/` was touched. Follows `PROPOSTA-ESTATE-SENZA-AUTO.md`.

**Status:** OK = on the operator's page or the official tourist board. PARTLY = something is missing, said in the row. NO = not confirmed, do not write it.

## Read this first

1. **Bergen and Flåm can be written now,** and the 2027 summer timetables of the trains are out.
2. **The 8 and 12 day routes work on paper.** A base in **Stavanger** can now be written (below), and most prices are found. Still missing: some times, and the fares of the train to Myrdal, the shuttle bus, the ship and the Ålesund bus.
3. **Leave out:** Odda, Sogndal, Loen and Åndalsnes. No way there without a car was checked.

## `prices.local` of `norvegia-occidentale`

136 NOK for 24 hours, one zone, adult, from 1 November 2026 ([Skyss](https://www.skyss.no/en/tickets-and-prices/prices/bus-light-rail-and--some-boat-connections/); single ticket 51). It is Bergen's ticket. To convert with your usual rate. Stavanger's is below; Ålesund's was not read.

## Rides

| From, to | How and when | Takes | Price | Status |
|---|---|---|---|---|
| BGO, Bergen | light rail or Flybussen, in `to_town` already | 20 to 45 min | | OK |
| Bergen, Myrdal | [Vy train, 1 May to 15 July 2027](https://www.vy.no/files/eyx1eny7/vyno-production/c00ab6e1f9d3505018e6bd51bfba387ba903cbac.pdf): from Bergen 06:19, 08:08, 11:49, 15:38, 16:48. Back: Myrdal 11:21 (Bergen 13:12), 13:05 (15:00), 17:03 (19:08), 19:26 (21:34) | about 1 h 50 | not published: bought from Vy ([Skyss](https://www.skyss.no/en/tickets-and-prices/prices/train-travel/) tickets stop before) | PARTLY: after 15 July not out, no fare |
| Myrdal, Flåm | [Flåm Railway, 29 April to 7 October 2027](https://www.vy.no/files/eyx1eny7/vyno-production/21ed9eee5970aea8b687294c028dc344977d66da.pdf): down 09:30, 10:45, 12:06, 13:24; up from Flåm 08:20, 09:35, 10:50, 12:10, 13:30, 14:45, 16:00, 17:10 | about 1 h | [from 399 NOK](https://www.vy.no/en/train/routes/the-flam-railway) | OK |
| Bergen, Flåm by sea | [express boat](https://www.visitnorway.com/listings/fjord-cruise-on-the-sognefjord-from-bergen-to-fl%c3%a5m/198126/), every day 1 April to 31 October: out 08:00 to 13:40, back 15:30 to 20:45 | 5 h 40 | 1449 NOK from 18 May to 31 August, 1349 otherwise | OK (the page names no year) |
| Flåm, Gudvangen and back | [boat](https://www.norwaysbest.com/en/flam/things-to-do/fjord-cruise-naeroyfjord) from Flåm 09:30, 14:45, from Gudvangen 12:00, 17:15; [shuttle bus](https://www.norwaysbest.com/en/flam/things-to-do/shuttle-bus-flam-gudvangen) from Flåm 10:30, 11:15, 16:30, from Gudvangen 11:45, 12:15, 17:00 | boat 2 h, bus 20 min | boat 640 NOK one way, 960 return, April to September ([2025/26 sheet](https://www.norwaysbest.com/globalassets/pdf/rutetider/rutetider-2025/fjord-cruise-naroyfjord-2025.pdf)); shuttle price not published. A travel blog gives [665 NOK for the boat in summer 2026](https://loudavymkrokem.cz/en/norway-in-a-nutshell-diy/) | PARTLY: the sheet is last season's and marked preliminary |
| Stavanger, Preikestolen | tour buses, about 50 min ([Preikestolen 365](https://preikestolen365.com/how-to-get-to-preikestolen/), not an operator): season 2026, 6 a day from 1 May, 9 a day 20 June to 13 September. The [tourist board](https://www.visitnorway.com/places-to-go/fjord-norway/the-stavanger-region/listings-stavanger/buss-to-preikestolen-from-stavanger-sandnes-j%C3%B8rpeland-or-oanes/174150/) confirms May to September. Also from Jørpeland. Operators: [Pulpit Rock Tours](https://www.fjordnorway.com/en/transport/bus-to-preikestolen) (Boreal), from 498 NOK, May to September; an [express bus](https://www.fjordnorway.com/en/transport/preikestolen-express-bus), 550 NOK return, April to September; [Go Fjords](https://gofjords.com/?p=736), April to October, from Olav V's gate 3 | 50 to 60 min | 498 to 550 NOK | PARTLY: no times |
| Stavanger, Bergen | [Kystbussen](https://www.nor-way.no/en/routes/kystbussen/), every day | 4 h 20 (5 h 25 by Haugesund) | [199 NOK adult](https://www.fjordnorway.com/en/transport/kystbussen-stavanger-bergen), changes with the departure | PARTLY: no times |
| Bergen, Ålesund, by night | coastal ship, [Havila](https://www.havilavoyages.com/en/sailing-schedule): 20:30, arrives 09:45. [Port to port](https://www.havilavoyages.com/port-to-port) exists, a chair or a cabin, book at least 2 hours and at most 6 months before. `overnight: true` | 13 h 15 | not published: [Havila](https://testurl.havilavoyages.com/faq/port-to-port) and [Hurtigruten](https://www.hurtigruten.com/en/help/port-to-port) show it only when booking | PARTLY: which days each company sails not checked |
| Ålesund, Geiranger | [bus 110 or 250 to Hellesylt, then ferry](https://www.fjordnorway.com/en/transport/public-bus-from-alesund-to-geiranger-dkgnqezesw7pnbqxjl9nw) (1 h). In Ålesund it leaves from [Korsegata](https://www.visitnorway.com/listings/public-bus-from-%C3%85lesund-to-geiranger-including-ferry-through-geirangerfjord/278803/) | not read | [ferry 420 NOK adult, 1 April to 31 October 2026](https://res.cloudinary.com/fjord1-asa/image/upload/v1780050779/Prices_and_timetable_Geiranger_Hellesylt_idmirtr7nk.pdf); bus not read | PARTLY: bus times and fare |
| the same, by cruise boat | [Geiranger Fjordservice](https://www.fjordnorway.com/en/see-and-do/fjordcruise-geiranger---alesund), 09:30 to 12:30 on the date shown (1 April 2027) | 3 h | 1124 NOK one way | PARTLY: summer times not read |

## A base in Stavanger

| Field | What to write | Status |
|---|---|---|
| Where to sleep | The centre, around Breiavatnet or the harbour Vågen: small, on foot, train and bus stations next to it ([Life in Norway](https://www.lifeinnorway.net/where-to-stay-in-stavanger/)). The harbour is lively at weekends. A hotel by the airport only for an early flight | PARTLY: a travel site |
| Preikestolen bus | Go Fjords leaves from [Olav V's gate 3](https://gofjords.com/?p=736) | OK |
| From the airport | already in `to_town` of SVG | OK |
| `bed` | **`[159, 169]` euros** (May and September, then June to August), a double room. My own sum: average income per sold hotel room in the Stavanger region in 2026 (May 1531, June 1579, July 1302, August 1939, September 1488 NOK, [SSB table 14176 as quoted here](https://staynorge.com/blogg/hotell-stavanger-sentrum-guide/)), plus 12% VAT, at 10.62. Hotels only, without breakfast | PARTLY: an estimate, one page |
| `ll` | take from OpenStreetMap, as for the other bases | |
| City transport | [24 hours from 133 NOK, single from 49](https://www.kolumbus.no/en/tickets/-prices-and-products/othertickets/), adult (Kolumbus). The page does not say which area "from" covers; two zones are 231 and 87. No start date | PARTLY |

## Places

| Place | Without a car | Status |
|---|---|---|
| `no-bryggen`, `no-floyen` | on foot from the centre | OK |
| `no-steinsdalsfossen` | bus 925 from Bergen bus station, 75 NOK ([Skyss folder 2026](https://www.skyss.no/contentassets/51f24999d84e4886bbdad67e04e201db/skyss_turistfolder2026.pdf)) | PARTLY: no times |
| `no-flamsbana` | the train itself | OK |
| `no-naeroyfjord` | boat and shuttle bus above | OK |
| `no-stegastein` | [sightseeing bus from Flåm](https://www.norwaysbest.com/en/flam/things-to-do/stegastein-viewpoint), all year, about 90 min there and back, [from 470 NOK](https://www.fjordtours.com/en/norway/things-to-do/sightseeing/tourist-attractions/eco-friendly-flam-stegastein-scenic-viewpoint) (a reseller). [In summer 2025](https://www.norwaysbest.com/globalassets/pdf/rutetider/rutetider-2025/bus-stegastein---prest-2025.pdf) it left about every hour from 09:00 to 18:00 | PARTLY: times are last season's |
| `no-preikestolen` | tour bus above | OK |
| `no-aksla` | on foot from Ålesund | OK |
| `no-geirangerfjord` | from the pier in Geiranger | OK |
| `no-flydalsjuvet`, `no-ornesvingen` | [panorama bus](https://www.geirangerfjord.no/panoramic-bus-geiranger-3), April to October, not every day, from 580 NOK | OK |
| `no-borgund` | a tour from Flåm seems to exist, its page did not open | NO |
| `no-skjervsfossen`, `no-aurlandsfjellet` | nothing found | NO |
| Odda, Sogndal, Loen, Åndalsnes (14 places) | not checked | NO |

## Route outlines

- **5 days, Bergen and Flåm** (May to September): 1 arrive BGO, Bryggen. 2 Fløyen, Steinsdalsfossen. 3 train 08:08, Flåm Railway 10:45, Stegastein. 4 Nærøyfjord. 5 Flåm Railway 09:35, train from Myrdal 11:21, Bergen 13:12, fly home (the boat gets in only at 20:45).
- **8 days** (May to September): 1 arrive SVG, Stavanger. 2 Preikestolen. 3 Kystbussen to Bergen, Bryggen. 4 Fløyen. 5 train to Flåm. 6 Nærøyfjord and Stegastein. 7 back by boat. 8 fly from BGO. **Needs the base Stavanger** (above). Nights in Jørpeland instead would need the tour bus used one way: not checked.
- **12 days** (May to September): the first six, then morning train to Bergen and the night ship, Ålesund (Aksla), bus and ferry to Geiranger, a day there, back to Ålesund, fly from AES.

With flight times typed in, the night ship and the last train are what can fail first.

## Still to do

Train times after 15 July 2027; times of this season for Stegastein, the Flåm boats, the Preikestolen bus, Kystbussen and the Ålesund bus; fares of the train to Myrdal, the shuttle bus, the night ship and the Ålesund bus (all shown only when booking, or not found); Ålesund's city ticket.
