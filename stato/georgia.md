# Georgia (`georgia`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`.

## State now (28 December 2026, 23:26 UTC): online since 29 December 2026 with Daniele's yes

20 places with a photo, 7 drafts (only the photo is missing), 11 rides, 3 trips, all without a car to drive, all year. Price in the app for two people, without the flight:

| Trip | Days | Effort | From - to | Per person, per day |
|---|---|---|---|---|
| `ge-ovest` Kutaisi, Borjomi e le grotte di Vardzia | 7 | 2 | KUT - KUT | 70 EUR, 75 in July and August |
| `ge-mare` In treno fino al Mar Nero | 10 | 1 | TBS - KUT | 55 EUR, 60 in July and August |
| `ge-lento` Tbilisi, vigne e acque di Borjomi | 14 | 2 (1 without Vardzia) | TBS - TBS | 65 EUR, 70 in July and August |

Answers with fewer than three proposals: 1,287 -> 1,012 (without a car 4,440 -> 3,627). Empty: 17 -> 17 (without a car 67 -> 66).

**Vardzia (correction asked by the lead chat):** it has steep stairs and high edges, effort 2. It was optional, so `ge-ovest` said effort 1 and was offered to people who cannot see the place it is named after. Now it is a normal stop. Who asks for effort 1 does not get `ge-ovest`, and gets `ge-lento` with Rabati only: the day is written Borjomi - Rabati - Vardzia - Rabati - Borjomi so that the app takes out the extra ride too. `optional` belongs to the place, not to the trip, so it cannot be normal in one and optional in the other. The price: 68 more answers with fewer than three proposals (143 without a car), all with effort 1, and one empty answer that was filled is empty again. Effort 2 with Vardzia still optional loses nothing, but the app goes on offering the trip as effort 1.

All the tests of `LAVORO.md` plus `prova-scambi.js` pass. `prova-regole.js` cannot run here: it needs a local database.

**Waiting:** Svaneti (10 days): only the temperatures of Mestia are missing, twelve highs and lows from a real source. Stepantsminda (5 days): left out, the road runs near South Ossetia (the lead chat told Daniele, who did not ask for it). Days, places, rides, prices, sources and photos of both: `stato/georgia-da-parte.md`.

**Uncertain, and written so in the app or here:** price of the day Borjomi - Vardzia - Rabati (the higher price from Tbilisi is used); Borjomi - Kutaisi (price written for the other direction); hours of the coach from Batumi; train hours (about 8 and 17); beds and food are averages for the whole country; holidays of 28 August and 23 November not written, no page confirms them; `before_min` of the two airports.

**Read again:**

| What | When |
|---|---|
| Law on minibuses over 150 km; hours of trains, coaches; Vardzia (part closed after the rocks of spring 2026); Narikala and Gelati (works) | March and April 2027 |
| Insurance and forbidden medicines (viaggiaresicuri.it), areas to avoid (gov.uk) | before publishing, then every three months |
| Prices of rides, tickets and beds | spring 2027 |
| Orthodox Easter 2028, Tbilisoba, movable holidays | end of 2027 |

## How it began: the branch `claude/georgia` (from `claude/sri-lanka`), started 28 December 2026

**Why:** 1,287 of the 29,700 answers have fewer than three proposals, 17 have none (measured with Sri Lanka, counted again here: same numbers). Most ask for a low budget, a cold place, July or August.

**Plan sent to the lead chat** (targets, not yet routes):
1. Stepantsminda from Tbilisi, 5 days, about May to October, low budget, wildness 4, effort 2.
2. Svaneti (Mestia, Ushguli), 10 days, June to September, wildness 5. **Only if the gov.uk map shows that the road Zugdidi - Mestia is outside the strip next to Abkhazia.**
3. Slow trip: Tbilisi, wine country, Borjomi, Kutaisi, 14 days, as many months as possible, effort 1.

Simulation with invented trips of this shape: fewer than three from 1,287 to about 970-990, empty from 17 to about 7.

**Left out for safety:** Abkhazia and South Ossetia (both ministries advise against), Truso valley (next to South Ossetia), Tusheti/Omalo, Khevsureti/Shatili, Pankisi (Italian ministry: care, only with specialised agencies).

**Asked to the lead chat, 28 December 2026, 12 sites:** assets.publishing.service.gov.uk, www.ncei.noaa.gov, wander-lush.org, www.railway.ge, apa.gov.ge, www.caucasus-trekking.com, ambtbilisi.esteri.it, www.triplinkhub.com, georgia.travel, www.georoad.ge, www.tbilisiairport.com, ticket.vanillasky.ge.

# Facts read, with the source
"Ricerca" = seen only in the result of a search, not on the page.

## Sicurezza e ingresso (viaggiaresicuri.it `schede_paese/pdf/GEO.pdf`, valida al 21/12/2026; gov.uk, valida al 28/12/2026)
- Sconsigliate Abkhazia e Ossezia del Sud; gov.uk anche la fascia subito accanto ai due confini. travel.gc.ca: 5 km, esclusa l'autostrada E60.
- Cautela al confine con Cecenia, Inguscezia, Daghestan (Shatili, Omalo, Pankisi): agenzie specializzate. Frane frequenti in montagna (Racha, Tusheti).
- Marshrutka: "estrema cautela", meglio taxi, mezzi privati o treno. Sentieri spesso non segnati.
- Passaporto 6 mesi (la carta d'identita' elettronica solo passando da Paesi Schengen, con casi di rifiuto). Niente visto fino a 365 giorni.
- Dal 1/1/2026 assicurazione sanitaria e infortuni obbligatoria, almeno 30.000 lari, in inglese o georgiano, dal giorno di arrivo a quello di partenza.
- Farmaci vietati: codeina, diidrocodeina, tramadolo, efedrina, pseudoefedrina, pregabalin e altri. Pene gravi anche con ricetta.
- Proteste davanti al Parlamento a Tbilisi quasi ogni sera, da evitare (gov.uk).
- Emergenze 112. Ambasciata: Chitadze 3/A, 0108 Tbilisi, +995 32 2996418; emergenze +995 595 500206.
- Fuso: Italia +2 ore con l'ora legale, +3 con l'ora solare (la scheda lo scrive al contrario).

## Strade e collegamenti
- Gudauri - Kobi (strada per Stepantsminda): chiusa a tratti per valanghe; traffico fermo il 13/1/2026 e il 10/4/2026 (ricerca).
- Trenino Borjomi - Bakuriani: biglietti in vendita dal 24/12/2026 (ricerca).

## Letto dalle 19:15 alle 19:25 UTC (siti aperti: numeri 1-7 e 9 della lista; 8, 10, 11, 12 non concessi)
- **www.ncei.noaa.gov chiude `/data*` nel robots.txt**: le medie NOAA non si leggono da li'. Le temperature vengono da en.wikipedia.org (Tbilisi e Kutaisi 1991-2020 con massime e minime; Stepantsminda senza anni). assets.publishing e apa.gov.ge non hanno robots.txt. Commons ha detto 429 alla prima richiesta: lasciato stare. en.wikipedia ha detto 429 dopo circa 11 pagine.
- Mappa gov.uk (FCDO TA 018 ed. 4, ottobre 2025): Zugdidi, Khaishi, Mestia, Gudauri e Stepantsminda sono fuori dalla fascia arancione.
- wander-lush.org (guide aggiornate nel 2026, prezzi e orari provati di persona) e' la fonte migliore per i mezzi.
- **Furgoni a lunga distanza (oltre 150 km): la legge che li vieta e' rimandata al 2027.** Da rileggere prima dell'estate.
- **Juta lasciata fuori:** gli ultimi 2,6 km di strada sono chiusi e pericolosi (crollo del 17/6/2025, lavori nel 2026).
- **Narikala chiusa per restauro** (primavera 2026): si vede da fuori, dalla passeggiata della Madre Georgia. **Gelati aperta solo sabato, domenica e feste.** Hatsvali: impianti circa meta' giugno - settembre, 11-17. Passo Zagari (Ushguli - Kutaisi) aperto circa da fine maggio/primi di giugno a ottobre.
- Foto: Unsplash, un lettore alla volta. Trovate con il luogo scritto sulla pagina: Gergeti, Stepantsminda, Mestia, Ushguli, Lamaria, Ananuri, Mtskheta, Sighnaghi, Vardzia, Narikala. La foto gNedndgMrbY dice "Samtavro" ma sembra Svetitskhoveli: non usata.

## 28 dicembre, 22:35 UTC — dati scritti e risposte della chat guida
- **Scritto in `catalogo/georgia/`** il viaggio lento di 14 giorni (`ge-lento`), con 15 luoghi, 6 bozze senza foto, 9 corse, libro, giochi, disegni, mappa, valigia, frasi, feste. Il validatore dice OK.
- **Stepantsminda: fuori** finche' Daniele non decide (la chat guida lo chiede). I fatti restano solo qui, niente nei file del catalogo, neanche come bozza.
- **Svaneti: si puo' fare.** Strada a 4,6 km dalla fascia di gov.uk e 7 km dalla linea con l'Abkhazia. Vanno controllate anche le passeggiate e le valli laterali.
- **Temperature di Mestia e Ushguli: mancano ancora.** archive-api.open-meteo.com **non usato**: il suo robots.txt dice `Disallow: /` (letto il 28 dicembre), come gia' scritto in stato/formato.md. es.wikipedia da' solo medie (anno 5,7, gennaio -6,4, luglio 16,4). Chiesto alla chat guida power.larc.nasa.gov, o in seconda scelta www.weather-atlas.com. Finche' manca, Svaneti resta fuori dai file del catalogo.
- **gotrip.ge: per ora no.** Per Borjomi - Vardzia - Rabati si usa il prezzo piu' alto (giornata da Tbilisi, circa 100 dollari l'auto), detto nel testo.
- **Feste del 28 agosto e 23 novembre**: nessuna pagina leggibile le conferma (officeholidays, timeanddate non raggiungibili): non scritte.
- **Aggiunto `ge-ovest`**, 7 giorni da Kutaisi: Borjomi e Vardzia, tutto l'anno, sforzo 1. Clima di Borjomi 1991-2020 (en.wikipedia, dati WMO). Con i due viaggi le risposte con meno di tre proposte scendono da 1.287 a 1.066 (senza auto da 4.440 a 3.911), le vuote da 17 a 16 (senza auto da 67 a 65).
- **Controllato nell'app** a 390, 320 e 1440 px, chiaro e scuro: niente esce dai bordi, nessun errore. La mappa e' stata ridisegnata piu' larga: a sud si vedeva una striscia di mare che non c'e'.

## 28 dicembre, 23:00 UTC — terzo viaggio: il Mar Nero
- **power.larc.nasa.gov: non usato.** robots.txt chiude `/api/` a tutti e il sito intero ai lettori automatici di Anthropic. **Svaneti resta fuori**: manca una fonte vera per le temperature di Mestia (massime e minime, dodici mesi). Il resto e' pronto.
- **Aggiunto `ge-mare`**, 10 giorni, arrivo TBS e ritorno KUT: tre notti a Tbilisi, quattro a Batumi, due a Kutaisi. Tutto l'anno, sforzo 1, selvaggio 1 (e' una citta'). Treno veloce Tbilisi - Batumi, pullman grande Batumi - Kutaisi. Biglietti circa 88 euro a testa in tutto.
- **Il clima di Batumi su en.wikipedia non torna**: massime e medie di luglio non stanno insieme alle minime, e a gennaio da' 6,6 gradi contro i 10,8 di Kobuleti (1991-2020), 30 km piu' su. Non usato. Il viaggio usa Kutaisi 1991-2020, dove si dorme due notti; Kobuleti e' scritto nelle informazioni pratiche.
- **Foto controllate una per una.** Il palazzo a rombi e' in piazza Europa (uguale alla foto di wander-lush). La vista dall'alto e' presa dal monte della funivia Argo: ruota, torre dell'alfabeto e porto sono allineati come dalle coordinate di georgia.travel, non come dalla chiesa della Trinita'. Gonio resta bozza: manca la foto.
- La spiaggia ha come posizione il punto di mezzo tra il parco dei Miracoli e le fontane danzanti (coordinate di georgia.travel).
- **Da verificare:** gli orari del pullman da Batumi (la guida dice solo "tre al giorno"); le ore dei treni (circa le 8 e le 17).
- **Misura vera:** meno di tre proposte 1.287 -> 944, senza auto 4.440 -> 3.484; vuote 17 -> 16, senza auto 67 -> 65.

## Read again as a traveller, 30 December 2026

All 3 routes, day by day, on all 366 start dates. Order of days, nights, titles and ids are the same.

**Corrected**
- **Rabati is closed on national holidays** (wander-lush.org, page of June 2026): `closed_dates` with the holidays we already had (1-2, 7 and 19 January, Orthodox Easter 30 April-3 May 2027, 26 May, 14 October). The app now moves the Vardzia day by itself where it can, or says it. Vardzia "is generally closed" too, but sometimes open for the liturgy: only in its `warning`, with whom to ask, and in the `plan_b`.
- Vardzia in winter: very slippery stairs with ice, closes at 17:00 (same site, September 2026). Leave Rabati by 16:30 in December and January.
- Road Tbilisi-Borjomi: the E60 runs close to the line with South Ossetia (travel.gc.ca leaves the E60 out of the 5 km it advises against): stay on the motorway.
- `plan_b`: the little train to Bakuriani leaves at 11, when our visit starts, so it is chosen before; the museum of Sighnaghi is closed on Monday.

**Looked at and right:** no route goes near Abkhazia or over a high pass; the Foreign Ministry's page is the one of 20 December 2026 and still advises against Abkhazia and South Ossetia, as we write. Hours of Vardzia fit in every season. No long day: the longest is Vardzia, about 4 and a half hours by car with a driver, back by 17:45 with lunch.

**Only proposals**
- `closed_dates` has Easter of 2027 only: add 2028 (14-17 April) at the end of 2027. Other national holidays (3 and 8 March, 9 April, 9 and 12 May, 28 August, 23 November) were not found on a page we can read.
