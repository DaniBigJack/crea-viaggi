# Portogallo in treno (`portogallo`)

Part of the state of the catalogue. Short version and rules: `STATO-CATALOGO.md`. Branch `claude/portogallo`, started 31 December 2026. **Work in progress: nothing online.**

# Facts read, with the source (31 December 2026)

## Sicurezza (viaggiaresicuri.it, `schede_paese/pdf/PRT.pdf`, aggiornata il 27/12/2026)
- Niente sconsiglia il Paese. Passaporto o CIE validi, UE e Schengen, euro, un'ora indietro rispetto all'Italia, tessera sanitaria (TEAM) valida.
- Borseggi: Lisbona (Belém, Baixa, Alfama, Castelo, Bairro Alto, Chiado, tram 28 e 15); Porto (ponte Dom Luís I, metro Trindade, Rua Santa Catarina, tram, Ribeira). Polizia turistica: Lisbona +351 21 342 16 23, Porto +351 222 092 006.
- Incendi d'estate nei boschi, 112; oceano pericoloso (onde, scogli, maree); piogge torrenziali e vento forte da febbraio ad aprile.
- Ambasciata L.go Conde Pombeiro 6, Lisbona, +351 213515320, emergenze +351 919523500. Console onorario a Porto +351 226006546.

## Treni (CP, `https://www.cp.pt/info/en/w/trains-timetables-pdf`, PDF in `/info/documents/d/cp/<nome>`, in vigore dal 13/12/2026)
- Lisbona S. Apolónia-Oriente-Coimbra-B-Aveiro-Porto Campanhã (`comboios-alfa-pendular-intercidades-lisboa-norte-sul`), ogni giorno: IC 8:15 (Oriente 8:23, Coimbra-B 9:50), IC 9:30 (9:39, 11:35, Aveiro 12:07, Porto 12:54), IC 15:30 (Coimbra 17:35), IC 17:30 (Coimbra 19:34); AP 9:00 (Coimbra 10:46, Porto 11:59).
- Tomar (`comboios-regionais-lisboa-tomar`): da Lisbona ogni giorno 8:45 (Tomar 10:47 circa, da rileggere), 1h50-2h; da Tomar.
- Entroncamento-Coimbra-B (`comboios-regionais-coimbra-entroncamento`): 8:40, 10:40, 12:40 ogni giorno, circa 1h45.
- Coimbra-B-Aveiro (`comboios-regionais-coimbra-aveiro-porto`): 8:50, 11:50, 12:50 ogni giorno, 55 min. Aveiro-Porto: 1 ora, circa ogni ora.
- Évora (`comboios-lisboa-evora-beja`): Oriente 7:02, 9:02, 17:02, 19:02 feriali; 9:02 e 19:02 ogni giorno (da rileggere).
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
