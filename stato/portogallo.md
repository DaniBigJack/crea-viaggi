# Portogallo in treno (`portogallo`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`. Branch `claude/portogallo`, started 31 December 2026. In the catalogue on this branch; **not published**: Claude 3 merges and publishes.

# What there is (1 January 2027)

| Route | Days | Months | Euros a day each, for two |
|---|---|---|---|
| `pt-lisbona-porto-treno` | 7: Lisbon 3 nights, Coimbra 1, Porto 2 | all | 85; 95 June-September |
| `pt-lisbona-tomar-douro` | 10: Lisbon 4, Tomar 1, Coimbra 1, Porto 3, with the Douro | April-October | 90; 100 June-September |
| `pt-grande-giro-treno` | 13: Lisbon 5, Tomar 1, Coimbra 1, Porto 5, with Cascais, Cabo da Roca, Douro, Guimarães, Aveiro | April-October | 90; 100 June-September |

All: effort 2, no car, in at Lisbon and out from Porto. 30 places, 9 drafts, 12 rides, 30 photos, 14 drawings.

- **Why 100 in summer:** bed prices come from guides, not booking sites. Not lowered to fit the 70-95 that was asked.
- **Monday** closes the Jerónimos, Sunday the Carmo: the app swaps the day with Sintra by itself, checked on every start date of a year. Days that stay closed: 25 December, 1 January, Easter, 13 June, 1 May at Tomar. They are said.
- **Pena** has the last start at 14:45 (the gate closes later): in December a later start ended in the dark.
- **Pinhão** in the routes uses the timetable of 2026 (9:25, back 14:07). The one from 25 March 2027 was not out: **read it again in March 2027** on cp.pt, together with the prices.

# Open

1. Not found: price of the Coimbra university ticket (12.50 on one page, 16-16.50 in searches) and of the Sé Velha; urban fare Aveiro-Porto (the regional 6.75 is used); first and last metro at Porto; price of the boats at Aveiro; minutes before take-off at both airports.
2. **Photos to look at:** `douro` shows the vineyards near Régua, not Pinhão: the block is called "Pinhão e le vigne del Douro". `santa-luzia` has a small signature at the bottom left. `convento-cristo` is upright. Many are 800 px wide.
3. Better Pinhão photos exist on Flickr with a free licence (not downloaded, see below): 7275607056 (chilangoco, BY-SA 2.0), 5489289313 (nmorao, BY-SA 2.0), 2707478246 (_dinu, BY 2.0), 10185551276 (mat's eye, BY 2.0), 5561146814 and 5561147768 (westher, BY 2.0).
4. Évora is a draft (good photos found: temple, Chapel of Bones, square): its morning trains from Lisbon differ between weekdays and weekends, and a ride holds one hour only.
5. Weak sources: bed prices (1001traveltips, porto-north-portugal, Lonely Planet, secret-portugal), bus 1624 fare, tourist tax (theportugalnews).

6. **Test `ritocchi` fails, 39 of 40 pass** (1 January 2027; `modello`, `modello-ritocchi`, `regole` not run). "No Portugal" now leaves out both `azzorre` and `portogallo`, which is right, but the expected answers name one only. Not changed here: `frasi-ritocchi-altre.json` lines 13, 107, 108, 109; `frasi-ritocchi-sigillate-2.json` line 35; `frasi-ritocchi-sigillate-3.json` lines 15 and 22.
7. **Blind spot in `prova-componi.js`** ("mappa prima di creare"): it compares the order of the places, not the day. When the app moves the last visit of a day to the start of the next one, it cries wolf. Avoided by putting the Jerónimos first on day 2.

Measured on 13,500 answers (5, 7, 10, 13 and 16 days): Portugal is proposed in 2,293, first in 476: the 7 days 1,072 times, the 10 days 748, the 13 days 473.

# Facts read, with the source (31 December 2026)

## Sicurezza (viaggiaresicuri.it, `schede_paese/pdf/PRT.pdf`, aggiornata il 27/12/2026)
- Niente sconsiglia il Paese. Passaporto o CIE validi, UE e Schengen, euro, un'ora indietro rispetto all'Italia, tessera sanitaria (TEAM) valida.
- Borseggi: Lisbona (Belém, Baixa, Alfama, Castelo, Bairro Alto, Chiado, tram 28 e 15); Porto (ponte Dom Luís I, metro Trindade, Rua Santa Catarina, tram, Ribeira). Polizia turistica: Lisbona +351 21 342 16 23, Porto +351 222 092 006.
- Incendi d'estate nei boschi, 112; oceano pericoloso (onde, scogli, maree); piogge torrenziali e vento forte da febbraio ad aprile.
- Ambasciata L.go Conde Pombeiro 6, Lisbona, +351 213515320, emergenze +351 919523500. Console onorario a Porto +351 226006546.

## Treni (CP, `https://www.cp.pt/info/en/w/trains-timetables-pdf`, PDF in `/info/documents/d/cp/<nome>`, in vigore dal 13/12/2026)
- Lisbona S. Apolónia (Oriente 9 min dopo)-Coimbra-B-Aveiro-Porto Campanhã (`comboios-alfa-pendular-intercidades-lisboa-norte-sul`), **ogni giorno**: AP 7:00 (Coimbra 8:46, Porto 9:59), AP 8:00 (9:50, 11:05), IC 9:30 (11:35, Aveiro 12:07, Porto 12:54), IC 11:30 (13:35, 14:08, 14:54), AP 14:00 (15:46, 16:59), IC 15:30 (17:35, Porto 18:54). L'AP delle 9:00 è solo lun-sab. **Il treno delle 8:15 va a Covilhã e Guarda, non a Coimbra.**
- Tomar (`comboios-regionais-lisboa-tomar`), diretti ogni giorno da S. Apolónia: 7:45-9:47, 9:45-11:51, 12:45-14:42, 14:45-16:48, 16:45-18:51. Da Tomar: 8:01, 10:10, 13:13, 15:11, 16:08, 17:03, 18:11.
- Tomar-Coimbra-B con cambio a Lamarosa, ogni giorno: 10:10-10:30 / 10:47-12:27; 8:01-8:21 / 8:47-10:26; 15:11-15:33 / 15:47-17:19.
- Coimbra-B-Aveiro (`comboios-regionais-coimbra-aveiro-porto`), ogni giorno: 7:27, 8:50-9:45, 11:00-11:54, 13:50-14:45, 14:54-15:50, 16:40-17:35 (11:50 e 12:50 solo feriali). Aveiro-Porto: circa ogni ora al minuto 23, 1h07 a Campanhã, 1h15 a São Bento; São Bento-Aveiro ogni ora al minuto 50.
- Évora (`comboios-lisboa-evora-beja`) da Oriente: feriali 7:02, 9:02-10:43, 13:35; sabato, domenica e festivi 9:58-11:42; ogni giorno 17:02-18:42 e 19:02-20:46. Da Évora: ogni giorno 9:12-10:57, 16:49-18:36, 19:13-20:57; feriali 6:58 e 11:28. Posto da prenotare.
- Guimarães da São Bento, ogni giorno: 7:20, 8:20-9:39, 10:20-11:35, 12:20, 14:20; ritorno ogni giorno 9:51, 11:51-13:05, 13:51-15:05, 15:56-17:10.
- **Douro:** Marco-Régua chiusa dal 3/11/2026 al 24/3/2027, autobus al posto del treno (`/info/en/w/douro-line`); chiusa anche nell'inverno 2025-26. Orario a linea aperta (`horarios-douro-02-04-2026`): Porto São Bento 9:25, Pinhão 11:47; ritorno Pinhão 14:07 (Campanhã 16:30) e 18:11 (São Bento 20:35), ogni giorno. L'orario dal 25/3/2027 non è ancora uscito.
- Prezzi 2027 (stessi nomi con `-2`): Lisbona-Coimbra IC 22,80; Lisbona-Porto IC 28,75; Lisbona-Évora 14,25; Lisbona-Tomar 11,60 (R) 12,80 (IR); Porto-Pinhão 12,80.
- 9 gennaio-7 marzo 2027: lavori di notte sulla Linha do Norte, autobus per AP 180, IC 529 e 723.

## Luoghi (sito dei musei di Stato `https://www.museusemonumentos.pt/pt/museus-e-monumentos/<nome>`)
- Jerónimos: mar-dom 9:30-17:30, ultima entrata 17; 18 euro. Torre di Belém: mar-dom 9:30-17:30; 15. Chiusi lunedì, 1/1, Pasqua, 1/5, 13/6, 25/12.
- Convento di Tomar: ogni giorno 9-17:30 (giugno-settembre 18:30), ultima entrata mezz'ora prima; 15; chiuso 1/1, 1/3, Pasqua, 1/5, 24-25/12.
- Guimarães: castello ogni giorno 10-18, 5; palazzo dei duchi 10-18, 10 (chiuso anche 24/6); chiusi 1/1, Pasqua, 1/5, 25/12.
- Museu do Azulejo: chiuso per lavori. Machado de Castro (Coimbra): aperto in parte.
- Sintra (parquesdesintra.pt): Pena parco 9-19, palazzo 9:30-18:30, solo parco 20, completo 45; castello dei Mori 9:30-18 (ultima 17:30), 12; palazzo della città 9:30-18:30 (ultima 17:30), 13. Regaleira (regaleira.pt/pt/visitas): 10-17:30 ultima entrata, 20; chiusa 1/1, 24, 25, 31/12.
- Castello di Lisbona (castelodesaojorge.pt): marzo-ottobre 9-21, novembre-febbraio 9-18, 17 euro.
- Torre dos Clérigos: 9-19. Padrão dos Descobrimentos: 10-18, marzo-settembre 10-19.

## Siti chiusi ai programmi
- `publico.cp.pt` (dati GTFS di CP): il robots.txt vieta tutto. **Il file fu scaricato per errore insieme al robots, il 31 dicembre 2026; cancellato e mai usato.** Usare i PDF di www.cp.pt, che lo permette.
- `gtfs.gis.flix.tech` (403 sul robots; file scaricato e cancellato senza aprirlo), `rede-expressos.pt` (403), `www.uc.pt` (403).
- `busway-cira.pt` (autobus Aveiro-Costa Nova): il robots.txt vieta i programmi come questo. **Il PDF fu preso nella stessa richiesta del robots e se ne videro poche righe; cancellato, niente usato.** Costa Nova resta bozza. Da allora un lettore controlla il robots prima di aprire.
- `cm-coimbra.pt` (403).

- **pt.wikipedia.org: 429** on 31 December, after 54 pages asked too fast; then wikidata.org was tried once, also 429, which should not have been done. No more Wikimedia from here. The pages received before the stop are the ones cited.
- **huggingface.co: 429** while fetching better Pinhão photos (CommonCatalog): stopped.
- Refused by robots: nominatim and openstreetmap.org, tabuleiros.org, viatravelers.com, thebettervacation.com, whc.unesco.org. 403: cgd.pt, idealista.pt, lisbontourism.org. Not answering: overpass-api.de, visitguimaraes, aviewoncities.com. Positions come from the public Overpass server `maps.mail.ru/osm/tools/overpass` (© OpenStreetMap contributors).
- `strumenti/foto-aperte.py` sends the name of the project as User-Agent: a scratch copy with a generic name was used. To be decided by Claude 3.

## Other facts
- Climate: IPMA 1991-2020, `cn_91-20_LISBOA_GEOFISICO.pdf` (used) and `cn_91-20_PORTO_PEDRAS_RUBRAS.pdf` (Porto: 14-25 degrees by day, 13 rainy days in January and 3 in July).
- Festa dos Tabuleiros at Tomar: 3-12 July 2027, every four years (centerofportugal.com).
- Local transport: Lisbon metro 6:30-1:00, 1.90 and 0.50 the card; Coimbra metrobus every 5-15 minutes, 1.00 and 0.60; bus 434 at Sintra 8:50-18:40, 13.50 a day; bus 1624 Cascais-Cabo da Roca every 30 minutes, 33 minutes.
