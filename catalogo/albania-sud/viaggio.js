// Albania del Sud: il primo viaggio del catalogo. Copiato da DaniBigJack/Viaggi, ramo prova-albania (trips/albania-2027), senza le parti di gruppo.
// Prezzi: raccolti online a dicembre 2026. Km e tempi di guida: calcolo stradale OpenStreetMap, con un po' di margine.
// Fase 1: questo file si divide in luoghi, giorni e disegni, ognuno con fonti e data di controllo.
window.TRIP = {
  id: 'albania-sud',
  versione: '0.1',
  titolo: 'Albania del Sud 2027',
  motto: 'canyon, città di pietra, mare',
  start: '2027-07-10',
  end: '2027-07-17',
  tz: 'Europe/Tirane',
  paese: 'Albania',
  lingua: 'albanese',
  giro: 'Berat, il canyon dell\'Osum, la Vjosa, Argirocastro, l\'Occhio Azzurro e la Riviera',
  benvenuto: ['ponte', 'baia'],
  copertina: 'berat',
  grazie: 'Faleminderit!',
  etichette: [['Tirana', 41.328, 19.819, 'c'], ['Durazzo', 41.323, 19.441, 'c'], ['Valona', 40.467, 19.490, 'c'], ['Saranda', 39.875, 20.005, 'c'], ['Corfù', 39.624, 19.922, 'c']],
  slogan: ['Un canyon, due città di pietra e un mare che non ti aspetti.', 'L\'Albania che sta dietro la spiaggia.', 'Mattine selvagge, sere in piazza.', 'Otto giorni tra acqua fredda, pietra calda e strade panoramiche.'],
  formula: 'anello da Tirana in auto',
  nota: 'Prezzi e orari sono stati raccolti online a dicembre 2026. Niente è prenotato: quello che è segnato "Da verificare" va controllato prima di partire.',
  rewind: 'Da Tirana alle finestre di Berat, dentro il canyon dell\'Osum, lungo la Vjosa fino alle acque termali di Bënjë, poi Argirocastro, l\'Occhio Azzurro e la Riviera, e ritorno per il passo di Llogara.',
  valuta: { cod: 'ALL', simbolo: 'lek', nome: 'lek', cambio: 95 },
  categorie: {
    canyon: 'Canyon', cascata: 'Cascata', fiume: 'Fiume', terme: 'Terme', sorgente: 'Sorgente', spiaggia: 'Spiaggia',
    panorama: 'Panorama', castello: 'Castello', citta: 'Città', storia: 'Storia', volo: 'Volo', auto: 'Auto'
  },
  numeri: [['canyon e cascate', ['canyon', 'cascata']], ['bagni e sorgenti', ['terme', 'sorgente', 'spiaggia']], ['castelli', ['castello']], ['città', ['citta']]],

  days: [
    { d: '2027-07-10', art: 'finestre', t: 'Arrivo e la città delle finestre', base: 'Berat', ll: [40.705, 19.952], drive: '~2h', km: 125,
      stops: [
        { n: 'Atterraggio a Tirana', c: 'volo', ll: [41.415, 19.721], p: 'Volo diretto da Palermo, poi ritiro dell\'auto all\'aeroporto.', s: 'check', why: 'orari estivi 2027: oggi il diretto vola martedì, giovedì e sabato' },
        { n: 'Trasferimento a Berat', c: 'auto', ll: [40.705, 19.952], p: 'Circa 120 km e 2 ore di guida verso sud. Check-in e una doccia prima di uscire.' },
        { n: 'Mangalem al tramonto', foto: 'berat', c: 'citta', h: 'sera', ll: [40.706, 19.947], p: 'Il quartiere delle case bianche una sopra l\'altra. Il punto migliore per vederlo tutto è l\'altra riva, dal ponte di Gorica. Cena nella città vecchia.' }
      ],
      b: 'Se il volo arriva tardi: cena vicino all\'alloggio, e il ponte di Gorica si fa la sera dopo.',
      sap: [
        'Vicino a Palermo c\'è già un pezzo di Albania: Piana degli Albanesi fu fondata il 30 agosto 1488 da famiglie albanesi, e lì si parla ancora l\'arbëresh.',
        'Gli albanesi chiamano il loro Paese Shqipëria. Per la tradizione popolare vuol dire "terra delle aquile".',
        'Berat la descrivono come la città delle finestre "una sopra l\'altra": le case salgono sulla collina e ogni fila guarda sopra il tetto di quella davanti.',
        'Berat ha cambiato molti nomi. Nell\'antichità era Antipatreia; il nome di oggi viene da Beligrad, "città bianca".',
        'Il centro di Argirocastro è patrimonio UNESCO dal 2005; quello di Berat si è aggiunto nel 2008.'
      ] },

    { d: '2027-07-11', art: 'canyon', t: 'Dentro il canyon dell\'Osum', base: 'Berat', ll: [40.705, 19.952], drive: '~3h', km: 125,
      rit: { h: '08:30', dove: 'Davanti all\'alloggio, costume sotto i vestiti e scarpe che si possono bagnare' },
      stops: [
        { n: 'Canyon dell\'Osum', foto: 'osum', c: 'canyon', h: '10:00', ll: [40.470, 20.262], p: 'A luglio l\'acqua è bassa e il canyon si percorre da dentro, con una guida: si cammina nell\'acqua, si nuota nelle pozze e si passa sotto le cascate. Da 35 € a persona con muta e scarpe (prezzo 2026).',
          opt: { id: 'osum', prezzo: 'da 35 € a persona (prezzo 2026), attrezzatura compresa', entro: 'Da prenotare con un operatore di Berat o Çorovodë', alt: 'Chi non entra: punti panoramici dall\'alto, lungo la strada asfaltata dopo Çorovodë.' }, s: 'check', why: 'operatore da scegliere e livello dell\'acqua', trek: { km: 'nel fiume', su: 'quasi piano', ore: '2h30–3h', diff: 'Media' } },
        { n: 'Cascata di Bogovë', foto: 'bogove', c: 'cascata', h: 'pomeriggio', ll: [40.566, 20.153], p: 'Sulla strada del ritorno: un sentiero facile nel bosco porta a una pozza verde ai piedi della cascata. L\'acqua è di sorgente ed è gelida.' },
        { n: 'Ponte di Gorica', c: 'citta', h: 'sera', ll: [40.703, 19.945], p: 'Passeggiata nel quartiere sull\'altra riva dell\'Osum, con le luci di Mangalem davanti.' }
      ],
      b: 'Se piove o sono previsti temporali: niente canyon, l\'acqua può salire in fretta. Si visitano il castello e i musei di Berat e si sposta tutto di un giorno, se possibile.',
      sap: [
        'L\'Osum ha scavato il canyon più grande dell\'Albania.',
        'In primavera nel canyon si fa rafting; d\'estate l\'acqua scende e ci si cammina dentro. Le escursioni a piedi vanno da giugno a ottobre.',
        'L\'unica strada tutta asfaltata per il canyon è quella che passa da Berat: le altre hanno tratti sterrati.',
        'Il ponte di Gorica nacque di legno nel 1780. Quello di pietra è degli anni Venti del Novecento.',
        'Il fiume che attraversa Berat è lo stesso che ha scavato il canyon.'
      ] },

    { d: '2027-07-12', art: 'ponte', t: 'Il fiume selvaggio e le terme', base: 'Përmet', ll: [40.234, 20.352], drive: '~4h', km: 190,
      rit: { h: '08:45', dove: 'Davanti all\'alloggio, bagagli già in auto' },
      stops: [
        { n: 'Castello di Berat', foto: 'kala', c: 'castello', h: '09:00', ll: [40.708, 19.946], p: 'Si sale presto, prima del caldo. Dentro le mura ci sono ancora case abitate, chiese bizantine e il museo delle icone di Onufri. Ingresso circa 300 lek (stima 2026).', s: 'check', why: 'prezzo e orari 2027' },
        { n: 'Valle della Vjosa', foto: 'vjosa', c: 'fiume', h: '13:30', ll: [40.313, 20.189], p: 'La strada segue uno degli ultimi grandi fiumi liberi d\'Europa. Pranzo e sosta nella gola di Këlcyrë.' },
        { n: 'Terme di Bënjë e ponte di Kadiut', foto: 'benje', c: 'terme', h: '17:30', ll: [40.244, 20.432], p: 'Sei vasche naturali intorno a un ponte ottomano a schiena d\'asino, con l\'acqua intorno ai 28 °C. A fine giornata c\'è meno gente. Parcheggio 200 lek (prezzo 2026).', s: 'check', why: 'a ottobre 2026 era gratis, ma ci sono lavori e potrebbe arrivare un biglietto' }
      ],
      b: 'Se si parte tardi da Berat: si salta la sosta a Këlcyrë e si arriva alle terme prima del tramonto.',
      sap: [
        'La Vjosa è lunga circa 272 km: nasce in Grecia, sul Pindo, e fa 192 km in Albania.',
        'Dal 15 marzo 2023 la parte albanese della Vjosa è un parco nazionale: il primo in Europa dedicato a un fiume selvaggio.',
        'In un tratto della Vjosa dove si voleva costruire una diga vivono 1.175 specie di animali e piante.',
        'Il ponte di Kadiut è del Settecento, di epoca ottomana. Le vasche calde sono tre per lato.',
        'Dentro il castello di Berat, l\'antica cattedrale è oggi il museo di Onufri, il più famoso pittore di icone albanese del Cinquecento.'
      ] },

    { d: '2027-07-13', art: 'castello', t: 'La città di pietra', base: 'Argirocastro', ll: [40.076, 20.139], drive: '~1h45', km: 90,
      rit: { h: '08:30', dove: 'Davanti all\'alloggio, bagagli in auto e scarpe da acqua a portata di mano' },
      stops: [
        { n: 'Canyon della Langarica', c: 'canyon', h: '09:00', ll: [40.246, 20.440], p: 'Comincia subito dietro le terme: pareti fino a 150 metri. D\'estate si entra camminando nel fiume, e si torna indietro quando si vuole.', s: 'check', why: 'livello dell\'acqua sul posto', trek: { km: '~3 km', su: 'quasi piano', ore: '~1h30', diff: 'Facile' } },
        { n: 'Trasferimento ad Argirocastro', c: 'auto', ll: [40.076, 20.139], p: 'Circa 60 km e 1h15. Pranzo e pausa nelle ore più calde.' },
        { n: 'Castello di Argirocastro', foto: 'gjiro', c: 'castello', h: '16:30', ll: [40.074, 20.141], p: 'Una fortezza enorme sopra i tetti di pietra, con gallerie di cannoni, la torre dell\'orologio e un aereo americano sui bastioni. 400 lek, solo contanti; d\'estate 9–19 (dati 2026).' },
        { n: 'Bazar vecchio', foto: 'bazar', c: 'citta', h: 'sera', ll: [40.075, 20.139], p: 'Strade lastricate in salita, tappeti, botteghe di legno e pietra. È il posto giusto per la cena.' }
      ],
      b: 'Se fa troppo caldo o piove: il tunnel della Guerra fredda, sotto la città, è sempre fresco (circa 300 lek).',
      sap: [
        'La chiamano "città di pietra" perché quasi tutte le case vecchie hanno il tetto coperto di lastre di pietra.',
        'Ad Argirocastro sono nati lo scrittore Ismail Kadare, nel 1936, e il dittatore Enver Hoxha, nel 1908.',
        'L\'aereo sui bastioni è un Lockheed T-33 americano, atterrato a Tirana nel 1957. Il regime lo esponeva come aereo spia catturato.',
        'Nel 1932 re Zog fece ingrandire la prigione del castello. Il regime comunista ci rinchiuse i prigionieri politici.',
        'Dal 1968 il castello ospita il Festival nazionale del folklore, sulla grande terrazza.',
        'Tra il 1967 e il 1986 il regime riempì l\'Albania di bunker: un documento del 1984 ne conta 173.341.'
      ] },

    { d: '2027-07-14', art: 'sorgente', t: 'L\'Occhio Azzurro e la città di Enea', base: 'Himarë', ll: [40.102, 19.745], drive: '~4h15', km: 150,
      rit: { h: '07:45', dove: 'Davanti all\'alloggio, bagagli già in auto' },
      stops: [
        { n: 'Occhio Azzurro, Syri i Kaltër', foto: 'syri', c: 'sorgente', h: '08:30', ll: [39.924, 20.193], p: 'Una sorgente profonda che sale blu in mezzo al bosco. Dal parcheggio sono 2 km a piedi. Il bagno è vietato. 50 lek a persona e circa 300 lek per l\'auto, in contanti (prezzi 2026). Presto c\'è molta meno gente.' },
        { n: 'Butrinto', foto: 'butrint', c: 'storia', h: '11:00', ll: [39.746, 20.020], p: 'Una città antica dentro un bosco, sull\'acqua: teatro greco, mura, basilica. Molto si visita all\'ombra. 1.000 lek (prezzo 2026).' },
        { n: 'Porto Palermo', foto: 'ppalermo', c: 'castello', h: '17:00', ll: [40.062, 19.791], p: 'Una fortezza triangolare su una penisola, in una baia tranquilla. 300 lek, solo contanti.', s: 'check', why: 'orario di chiusura' },
        { n: 'Prima sera a Himarë', c: 'citta', h: 'sera', ll: [40.102, 19.745], p: 'Check-in e cena sul lungomare. Qui si resta due notti.' }
      ],
      b: 'Se a Butrinto è troppo affollato o troppo caldo: si tiene per ultimo il teatro, all\'ombra, e si fa il bagno lungo la strada per Himarë.',
      sap: [
        'Nell\'Eneide Enea, in fuga da Troia, si ferma a Butrinto e ci trova Eleno, figlio di Priamo.',
        'Butrinto l\'ha riportata alla luce un archeologo italiano, Luigi Maria Ugolini, dal 1928.',
        'Nel battistero di Butrinto c\'è un grande mosaico del VI secolo. Butrinto è patrimonio UNESCO dal 1992.',
        'Nel 1386 Butrinto passò a Venezia.',
        'Porto Palermo e Palermo hanno la stessa origine: tutti e due vengono dal greco Panormos, "tutto porto".',
        'L\'acqua dell\'Occhio Azzurro è a circa 10 °C, anche a luglio.'
      ] },

    { d: '2027-07-15', art: 'baia', t: 'Gjipe e il mare', base: 'Himarë', ll: [40.102, 19.745], drive: '~1h', km: 25,
      rit: { h: '08:15', dove: 'Davanti all\'alloggio, con due litri d\'acqua a testa' },
      stops: [
        { n: 'Spiaggia di Gjipe', foto: 'gjipe', c: 'spiaggia', h: '09:00', ll: [40.128, 19.671], p: 'Una spiaggia alla foce di un canyon, dove l\'auto non arriva. Dal parcheggio si scende a piedi in 20–30 minuti; al ritorno ne servono 30–40, in salita e senza ombra. Il parcheggio (300–500 lek) si riempie verso le 10.', trek: { km: '~5 km', su: 'al ritorno', ore: '~1h10', diff: 'Media' } },
        { n: 'Pomeriggio libero a Himarë', c: 'spiaggia', h: '14:30', ll: [40.105, 19.735], p: 'Mare, ombra e riposo. È il pomeriggio più comodo del viaggio.',
          opt: { id: 'barca', prezzo: 'circa 45 € a persona (prezzo 2026)', entro: 'Da prenotare a Himarë. L\'uscita dura quasi tutto il giorno e sostituisce Gjipe', alt: 'Chi non va in barca: Gjipe la mattina e spiaggia il pomeriggio.' }, s: 'check', why: 'giro in barca: orari e numero minimo' },
        { n: 'Castello di Himarë', foto: 'himare', c: 'castello', h: 'tramonto', ll: [40.112, 19.737], p: 'Il borgo vecchio in cima alla collina, tra ruderi, chiesette e ulivi. Tramonto sullo Ionio.' }
      ],
      b: 'Con il mare mosso o troppo caldo: niente discesa a Gjipe, si resta su una spiaggia vicino a Himarë che si raggiunge in auto.',
      sap: [
        'Gjipe si raggiunge solo a piedi o via mare: la strada finisce in cima alla scogliera.',
        'Dalla spiaggia si può entrare nel primo tratto del canyon. Più avanti servono corde e attrezzatura.',
        'Questa costa si affaccia sullo Ionio. L\'Adriatico comincia più a nord, dopo la baia di Valona.',
        'Dalla Riviera albanese, nelle giornate limpide, si vede Corfù.'
      ] },

    { d: '2027-07-16', art: 'passo', t: 'Il passo di Llogara e Tirana', base: 'Tirana', ll: [41.328, 19.819], drive: '~4h45', km: 245,
      rit: { h: '08:30', dove: 'Davanti all\'alloggio, bagagli già in auto e una felpa a portata di mano' },
      stops: [
        { n: 'Passo di Llogara', foto: 'llogara', c: 'panorama', h: '09:30', ll: [40.200, 19.583], p: 'Dal mare a oltre mille metri in pochi chilometri di tornanti. In cima, il belvedere sulla Riviera e l\'aria fresca della pineta.' },
        { n: 'Isolotto di Zvërnec', c: 'storia', h: '12:30', ll: [40.514, 19.404], p: 'Un piccolo monastero tra i pini, in mezzo alla laguna di Narta. Ci si arriva su un ponticello di legno.', s: 'check', why: 'stato del ponticello e orari' },
        { n: 'Trasferimento a Tirana', c: 'auto', ll: [41.328, 19.819], p: 'Circa 160 km e 2h30, quasi tutte su strada veloce.' },
        { n: 'Piazza Scanderbeg e Blloku', foto: 'tirana', c: 'citta', h: 'sera', ll: [41.328, 19.818], p: 'La grande piazza e il quartiere dove un tempo vivevano solo i capi del regime, oggi pieno di locali. Ultima cena del viaggio.' }
      ],
      b: 'Se il passo è nella nebbia: si prende la galleria sotto la montagna e si passa più tempo a Zvërnec.',
      sap: [
        'Sotto il passo di Llogara c\'è una galleria aperta nel 2024: chi ha fretta passa di lì, chi viaggia passa sopra.',
        'Secondo la tradizione da Llogara passò Giulio Cesare, inseguendo Pompeo.',
        'Il cavaliere in mezzo alla piazza di Tirana è Giorgio Castriota Scanderbeg, l\'eroe nazionale che nel Quattrocento tenne testa agli Ottomani.',
        'Tra i bunker rimasti ce ne sono diventati bar, ristoranti, magazzini e case.'
      ] },

    { d: '2027-07-17', art: 'rientro', t: 'Bunk\'Art e rientro', base: '', ll: [41.415, 19.721], drive: '~30 min', km: 16,
      stops: [
        { n: 'Bunk\'Art 2', c: 'storia', h: '09:30', ll: [41.329, 19.821], p: 'Un bunker nel centro di Tirana, oggi museo sulla polizia segreta del regime. Circa un\'ora. Tra 500 e 900 lek secondo le fonti.', s: 'check', why: 'prezzo 2027 e tempo a disposizione prima del volo' },
        { n: 'Riconsegna dell\'auto e volo per Palermo', c: 'volo', ll: [41.415, 19.721], p: 'L\'aeroporto è a circa mezz\'ora dal centro. L\'Albania è fuori dall\'area Schengen: conviene arrivare con anticipo per il controllo documenti.', s: 'check', why: 'orari del volo da confermare' }
      ],
      sap: [
        'Bunk\'Art 2 ha aperto nel 2016 in un bunker vicino a piazza Scanderbeg, collegato ai palazzi del governo.',
        '"Faleminderit" vuol dire grazie. È una parola lunga, ma basta provarci per far sorridere qualcuno.',
        '"Mirupafshim" vuol dire arrivederci.'
      ] }
  ],

  scopri: [
    {"k": "berat", "day": 0, "n": "Berat", "hook": "Mille finestre sul fiume", "txt": "Case bianche una sopra l'altra, che al tramonto si accendono tutte insieme.", "w": 1024, "h": 683, "cr": {"a": "Konpasu.de", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/3q-xGdVLcGA"}},
    {"k": "osum", "day": 1, "n": "Canyon dell'Osum", "hook": "Si cammina nel fiume", "txt": "D'estate l'acqua scende e il canyon più grande d'Albania si attraversa da dentro, tra pozze e cascate.", "w": 1024, "h": 1000, "cr": {"a": "Eline Van Straelen", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/SjT-YURtQqw"}},
    {"k": "bogove", "day": 1, "n": "Cascata di Bogovë", "hook": "Bella e gelida", "txt": "Un sentiero facile nel bosco, una pozza verde e l'acqua più fredda del viaggio.", "w": 1024, "h": 768, "cr": {"a": "Adventure Albania", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/gz7EGBgqZjM"}},
    {"k": "kala", "day": 2, "n": "Castello di Berat", "hook": "Un quartiere dentro le mura", "txt": "Chiese bizantine, pergolati d'uva e gente che ci abita ancora.", "w": 1024, "h": 1000, "cr": {"a": "Vladan Raznatovic", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/c3LwtDKV_sI"}},
    {"k": "vjosa", "day": 2, "n": "Valle della Vjosa", "hook": "Il fiume libero", "txt": "192 km in Albania, turchesi e selvaggi: dal 2023 è un parco nazionale.", "w": 1024, "h": 768, "cr": {"a": "Adventure Albania", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/JW5bOq_afdo"}},
    {"k": "benje", "day": 2, "n": "Terme di Bënjë", "hook": "Un bagno tiepido sotto il ponte", "txt": "Sei vasche naturali intorno a un ponte ottomano, all'ingresso di un canyon.", "w": 1024, "h": 1000, "cr": {"a": "Xhiliana", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/e7Wf7Fcg3jk"}},
    {"k": "gjiro", "day": 3, "n": "Castello di Argirocastro", "hook": "La fortezza con l'aereo", "txt": "Gallerie di cannoni, una torre dell'orologio e un jet americano sui bastioni.", "w": 1024, "h": 768, "cr": {"a": "Adventure Albania", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/YVSPgQV7bsI"}},
    {"k": "bazar", "day": 3, "n": "Bazar di Argirocastro", "hook": "La città di pietra", "txt": "Vie lastricate in salita, tappeti e botteghe sotto i tetti di pietra grigia.", "w": 1024, "h": 768, "cr": {"a": "Adventure Albania", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/hYsQP88bMlo"}},
    {"k": "syri", "day": 4, "n": "Occhio Azzurro", "hook": "Una sorgente senza fondo", "txt": "Acqua a 10 °C che sale dal buio: blu profondo al centro, turchese intorno.", "w": 1024, "h": 1000, "cr": {"a": "@carlaforgiven", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/KCgp18CMck0"}},
    {"k": "butrint", "day": 4, "n": "Butrinto", "hook": "La tappa di Enea", "txt": "Un teatro greco e una città intera in mezzo al bosco, sull'acqua.", "w": 1024, "h": 682, "cr": {"a": "Marie Volkert", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/xuwYX5Is4HU"}},
    {"k": "ppalermo", "day": 4, "n": "Porto Palermo", "hook": "L'altra Palermo", "txt": "Una fortezza su una penisola, in una baia che ha lo stesso nome della nostra città.", "w": 1024, "h": 682, "cr": {"a": "Marie Volkert", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/Nmu7J9k3m3c"}},
    {"k": "gjipe", "day": 5, "n": "Spiaggia di Gjipe", "hook": "Dove finisce la strada", "txt": "Un canyon che arriva al mare. Ci si arriva solo a piedi o in barca.", "w": 1024, "h": 683, "cr": {"a": "@renaldo97", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/tSPOzkGyUY4"}},
    {"k": "himare", "day": 5, "n": "Castello di Himarë", "hook": "Tramonto sullo Ionio", "txt": "Il borgo vecchio in cima alla collina, tra ruderi, chiesette e ulivi.", "w": 1024, "h": 576, "cr": {"a": "Youssef Mubarak", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/2uDcq21LiOc"}},
    {"k": "llogara", "day": 6, "n": "Passo di Llogara", "hook": "Dal mare alle nuvole", "txt": "Tornanti fino a oltre mille metri, con tutta la Riviera sotto.", "w": 1024, "h": 683, "cr": {"a": "Ilse", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/Gtno2Ua6aW4"}},
    {"k": "tirana", "day": 6, "n": "Tirana", "hook": "L'ultima sera", "txt": "La piazza di Scanderbeg e un quartiere che era proibito, oggi pieno di locali.", "w": 1024, "h": 679, "cr": {"a": "Daniel Silva", "l": "Licenza Unsplash", "lu": "https://unsplash.com/license", "u": "https://unsplash.com/photos/StFWa4MBUgM"}}
  ],

  // ——— Giochi ———
  missioni: [
    { s: 'La prima foto di gruppo in Albania, con un\'aquila a due teste da qualche parte nell\'inquadratura.', p: 'Dal ponte di Gorica, conta le finestre di una fila di case e fotografale tutte insieme.' },
    { s: 'Foto di gruppo nel canyon dell\'Osum, con i piedi nell\'acqua.', p: 'Alla cascata di Bogovë, una foto con la mano o il piede nell\'acqua gelida: conta la faccia.' },
    { s: 'Foto di gruppo sul ponte di Kadiut, tutti in fila.', p: 'Dentro il castello di Berat, trova il gatto più rilassato e fotografalo.' },
    { s: 'Foto di gruppo davanti all\'aereo sui bastioni di Argirocastro.', p: 'Trova un tetto di lastre di pietra e fotografalo dall\'alto.' },
    { s: 'Foto di gruppo sui gradini del teatro di Butrinto.', p: 'Fotografa la sfumatura di blu più intensa dell\'Occhio Azzurro.' },
    { s: 'Foto di gruppo a Gjipe, con le pareti del canyon alle spalle.', p: 'Ordina qualcosa in albanese e fatti fotografare con quello che ti hanno portato.' },
    { s: 'Foto di gruppo al belvedere di Llogara, con tutta la Riviera sotto.', p: 'Fotografa un bunker: ce n\'è sempre uno prima di quanto pensi.' },
    { s: 'Ultima foto di gruppo prima del volo: ognuno mima il suo momento preferito del viaggio.', p: 'Fotografa il souvenir più strano che porti a casa.' }
  ],
  quiz: [
    { q: 'Quale paese vicino a Palermo fu fondato da famiglie albanesi nel 1488?', o: ['Piana degli Albanesi', 'Cefalù', 'Monreale'], a: 0, x: 'Piana degli Albanesi, il 30 agosto 1488. Lì si parla ancora l\'arbëresh.' },
    { q: 'Come chiamano gli albanesi il loro Paese?', o: ['Arberia', 'Shqipëria', 'Albanija'], a: 1, x: 'Shqipëria: per la tradizione popolare, "terra delle aquile".' },
    { q: 'Che cosa voleva dire l\'antico nome slavo di Berat?', o: ['Città bianca', 'Città alta', 'Città del fiume'], a: 0, x: 'Beligrad, "città bianca". Da lì viene Berat.' },
    { q: 'Che cosa rende famosa Berat?', o: ['Le finestre', 'Le fontane', 'I ponti sospesi'], a: 0, x: 'Le file di finestre "una sopra l\'altra" sulla collina.' },
    { q: 'Quando si percorre a piedi il canyon dell\'Osum?', o: ['Da giugno a ottobre', 'Solo in inverno', 'Da febbraio ad aprile'], a: 0, x: 'D\'estate l\'acqua è bassa. In primavera si fa rafting.' },
    { q: 'Di che materiale era il primo ponte di Gorica, del 1780?', o: ['Pietra', 'Legno', 'Ferro'], a: 1, x: 'Di legno. Quello di pietra è degli anni Venti del Novecento.' },
    { q: 'Quanto è lunga la Vjosa?', o: ['72 km', '272 km', '720 km'], a: 1, x: 'Circa 272 km, di cui 192 in Albania.' },
    { q: 'Da che anno la Vjosa è parco nazionale?', o: ['1993', '2013', '2023'], a: 2, x: 'Dal 15 marzo 2023.' },
    { q: 'Quanto è calda l\'acqua delle terme di Bënjë?', o: ['Circa 28 °C', 'Circa 48 °C', 'Circa 68 °C'], a: 0, x: 'Intorno ai 28 °C: tiepida, non bollente.' },
    { q: 'Quante vasche ci sono intorno al ponte di Kadiut?', o: ['Due', 'Sei', 'Dodici'], a: 1, x: 'Sei, tre per lato.' },
    { q: 'Perché Argirocastro è la "città di pietra"?', o: ['Per i tetti di lastre di pietra', 'Per una cava d\'oro', 'Per una montagna sacra'], a: 0, x: 'Quasi tutte le case vecchie hanno il tetto coperto di lastre di pietra.' },
    { q: 'Quale scrittore è nato ad Argirocastro?', o: ['Ivo Andrić', 'Ismail Kadare', 'Nikos Kazantzakis'], a: 1, x: 'Ismail Kadare, nel 1936.' },
    { q: 'Che cosa c\'è sui bastioni del castello di Argirocastro?', o: ['Un sottomarino', 'Un aereo americano', 'Un treno a vapore'], a: 1, x: 'Un Lockheed T-33, atterrato a Tirana nel 1957.' },
    { q: 'Quanti bunker contava un documento del 1984?', o: ['1.733', '17.334', '173.341'], a: 2, x: '173.341, costruiti dal 1967 in poi.' },
    { q: 'Quanto è fredda l\'acqua dell\'Occhio Azzurro?', o: ['Circa 10 °C', 'Circa 18 °C', 'Circa 25 °C'], a: 0, x: 'Circa 10 °C, anche a luglio. Tanto il bagno è vietato!' },
    { q: 'Quale eroe si ferma a Butrinto nell\'Eneide?', o: ['Ulisse', 'Enea', 'Achille'], a: 1, x: 'Enea, in fuga da Troia.' },
    { q: 'Chi iniziò gli scavi moderni di Butrinto nel 1928?', o: ['Luigi Maria Ugolini', 'Heinrich Schliemann', 'Arthur Evans'], a: 0, x: 'L\'archeologo italiano Luigi Maria Ugolini.' },
    { q: 'Da dove viene il nome Porto Palermo?', o: ['Da un marinaio siciliano', 'Dal greco Panormos', 'Da un re normanno'], a: 1, x: 'Da Panormos, "tutto porto": la stessa origine di Palermo.' },
    { q: 'Come si arriva alla spiaggia di Gjipe?', o: ['In funivia', 'A piedi o in barca', 'In autobus'], a: 1, x: 'La strada finisce in cima alla scogliera.' },
    { q: 'Su quale mare si affaccia Himarë?', o: ['Adriatico', 'Ionio', 'Egeo'], a: 1, x: 'Sullo Ionio. L\'Adriatico comincia più a nord.' },
    { q: 'Che cosa è stato aperto sotto il passo di Llogara nel 2024?', o: ['Una miniera', 'Una galleria stradale', 'Una grotta turistica'], a: 1, x: 'Una galleria: chi viaggia, però, passa sopra.' },
    { q: 'Chi è il cavaliere nella piazza principale di Tirana?', o: ['Re Zog', 'Scanderbeg', 'Ali Pascià'], a: 1, x: 'Giorgio Castriota Scanderbeg, l\'eroe nazionale.' },
    { q: 'Che cos\'è Bunk\'Art 2?', o: ['Un museo dentro un bunker', 'Un locale notturno', 'Un mercato'], a: 0, x: 'Un museo sulla polizia segreta del regime, aperto nel 2016.' },
    { q: 'Che cosa vuol dire "faleminderit"?', o: ['Buonanotte', 'Grazie', 'Salute'], a: 1, x: 'Grazie. Il viaggio migliora ogni volta che lo dici.' }
  ],
  bingo: ['Un bunker in un posto assurdo', 'Aquila a due teste', 'Capre in mezzo alla strada', 'Qualcuno dice "faleminderit"', 'Byrek mangiato', 'Asino', 'Tetto di lastre di pietra', 'Auto con targa italiana', 'Qualcuno che ci parla in italiano', 'Caffè offerto', 'Autolavaggio "Lavazh"', 'Pergola d\'uva', 'Bagno in acqua gelida', 'Tornante con vista mare', 'Gatto che dorme all\'ombra', 'Qualcuno dice "wow" tre volte di fila'],
  todo: [
    ['volo', 'Controllare i voli estivi', 'Palermo – Tirana, sabato 10 e 17 luglio: giorni e orari dell\'estate 2027', 'gen'],
    ['auto', 'Prenotare l\'auto', 'Aeroporto di Tirana, 10–17 luglio. Cancellazione gratuita e senza deposito', 'gen'],
    ['himare', 'Prenotare presto Himarë', '14 e 15 luglio: è la zona più cara e si riempie per prima', 'feb'],
    ['alloggi', 'Prenotare gli altri alloggi', 'Berat (2 notti), Përmet, Argirocastro, Tirana', 'feb'],
    ['osum', 'Scegliere la guida per il canyon dell\'Osum', 'Domenica 11 luglio', 'apr'],
    ['benje', 'Controllare i lavori alle terme di Bënjë', 'Apertura e possibile biglietto', 'mag'],
    ['assic', 'Assicurazione sanitaria di viaggio', 'L\'Albania è fuori dall\'Unione europea', 'giu'],
    ['cambio', 'Controllare il cambio del lek', 'Quello nell\'app (95 lek per euro) è indicativo', 'giu']
  ],
  valigia: [
    ['acqua', 'Scarpe da acqua o vecchie scarpe da ginnastica', 'Per l\'Osum, la Langarica e gli scogli'],
    ['costume', 'Costume e telo leggero', 'Quasi ogni giorno c\'è un bagno'],
    ['scarpe', 'Scarpe comode con buona suola', 'Per Gjipe e per le strade lastricate, che scivolano'],
    ['sole', 'Cappello, occhiali e crema solare', 'A luglio nell\'interno si superano spesso i 35 °C'],
    ['borraccia', 'Borraccia da almeno un litro', 'Due litri d\'acqua a testa nei giorni a piedi'],
    ['contanti', 'Contanti in lek', 'Castelli, parcheggi e sorgenti spesso non prendono la carta'],
    ['documento', 'Carta d\'identità valida per l\'espatrio o passaporto', 'L\'Albania è fuori dall\'Unione europea'],
    ['patente', 'Patente e carta di credito', 'Per chi guida l\'auto a noleggio'],
    ['felpa', 'Felpa leggera', 'Al passo di Llogara e nei tunnel fa fresco']
  ],
  guida: [
    'Limiti: 40 km/h in paese, 80 o 90 fuori, 110 in autostrada.',
    'Chi guida non beve: in Albania ci sono sanzioni anche per tassi alcolici bassissimi, e chi ha la patente da meno di 24 mesi deve essere a zero.',
    'Anabbaglianti accesi anche di giorno, fuori città e in autostrada. Cintura obbligatoria anche dietro.',
    'Per il canyon dell\'Osum si passa solo da Berat: le strade alternative, compresa la scorciatoia di montagna verso Përmet, hanno tratti sterrati non adatti a un\'auto normale.',
    'Meglio non guidare di notte fuori città: strade poco illuminate, animali e buche.',
    'Il telefono: l\'Albania è fuori dall\'Unione europea, quindi il roaming può costare. Controllate la vostra tariffa o prendete una eSIM, e scaricate le mappe offline.',
    'Caldo: attività a piedi solo la mattina presto o nel tardo pomeriggio, e pausa nelle ore centrali.'
  ],
  frasi: [['Përshëndetje', 'Salve'], ['Mirëdita', 'Buongiorno'], ['Faleminderit', 'Grazie'], ['Ju lutem', 'Per favore / Prego'], ['Më falni', 'Mi scusi'], ['Flisni italisht?', 'Parla italiano?'], ['Sa kushton?', 'Quanto costa?'], ['Gëzuar!', 'Salute!']],
  // Fonti: governo del Canada e ministero degli Esteri francese (numeri di emergenza); ICE e Commissione europea (ambasciata), dicembre 2026
  emergenze: [['112', 'Numero unico di emergenza'], ['129', 'Polizia'], ['127', 'Ambulanza'], ['128', 'Vigili del fuoco'], ['126', 'Polizia stradale']],
  ambasciata: { n: 'Ambasciata d\'Italia a Tirana', ind: 'Rruga Papa Gjon Pali II, 2, Tirana', tel: '+355 4 2275900' },

  // ——— Il Libro delle storie ———
  libro: {
    reg: 'hr',   // stile di partenza: tavolo, colori e musica del Sud
    copertina: ['Il libro delle storie', 'Leggende e curiosità dell\'Albania, un capitolo per luogo.'],
    animale: { k: 'aquila', testo: 'Sul retro del libro, l\'aquila: per gli albanesi il loro Paese è Shqipëria, la terra delle aquile.' },
    tavole: { berat: ['finestre', 0], osum: ['canyon', 0], bogove: ['canyon', 1], kala: ['finestre', 1], vjosa: ['ponte', 1], benje: ['ponte', 0], gjiro: ['castello', 0], bazar: ['castello', 1], syri: ['sorgente', 0], butrint: ['sorgente', 1], ppalermo: ['baia', 1], gjipe: ['baia', 0], himare: ['passo', 1], llogara: ['passo', 0], tirana: ['castello', 0] },
    capitoli: {
      berat: { t: 'I due fratelli e la ragazza', s: 'Una leggenda racconta che Tomorr e Shpirag, due giganti, si innamorarono della stessa ragazza. Combatterono fino a cadere tutti e due, e diventarono le due montagne che oggi si guardano sopra Berat. Lei pianse così tanto che le sue lacrime formarono un fiume, l\'Osum.', f: 'Il monte Shpirag ha dei solchi verticali lungo tutto il fianco: per la leggenda sono i colpi di spada di Tomorr.' },
      osum: { t: 'Il fiume che ha aperto la montagna', s: 'Da sopra, il canyon si vede appena: una fessura verde in mezzo ai campi. Da dentro è un altro mondo, con le pareti che si stringono e l\'acqua che scende dalle rocce. In primavera l\'Osum è forte e si attraversa in gommone. D\'estate si ritira e lascia un sentiero di sassi, pozze e cascatelle.', f: 'È il canyon più grande dell\'Albania.', w: 'Si entra solo con una guida e mai se sono previsti temporali: l\'acqua può salire in poco tempo.' },
      bogove: { t: 'La pozza nel bosco', s: 'Il sentiero segue un torrente tra gli alberi, e all\'improvviso si apre una conca di roccia chiara. L\'acqua arriva da una sorgente e resta gelida anche a luglio: molti arrivano convinti di fare il bagno, e pochi ci restano più di un minuto.', w: 'Le rocce intorno alla pozza sono lisce e bagnate: niente tuffi.' },
      kala: { t: 'Il castello dove si stendono i panni', s: 'Molti castelli sono musei. Quello di Berat è un quartiere: dentro le mura la gente ci vive ancora, con l\'uva sui pergolati e i vicoli tra una chiesa e l\'altra. Nell\'antica cattedrale sono raccolte le icone di Onufri, il pittore che nel Cinquecento diede un nuovo volto ai santi di questa terra.', f: 'Onufri è famoso per un rosso intenso, così particolare che lo chiamano ancora "il rosso di Onufri".' },
      vjosa: { t: 'Il fiume che nessuno ha fermato', s: 'Quasi tutti i grandi fiumi d\'Europa hanno una diga. La Vjosa, in Albania, no: ogni anno sposta le sue isole di ghiaia e sceglie da sola dove passare. Per anni abitanti, scienziati e ambientalisti si sono opposti alle centrali previste lungo il suo corso. Nel marzo 2023 è diventata parco nazionale.', f: 'Nella zona dove si voleva costruire una diga vivono 1.175 specie di animali e piante.' },
      benje: { t: 'Il ponte e l\'acqua calda', s: 'Il ponte di Kadiut salta il fiume con un solo arco di pietra, da più di due secoli. Sotto, l\'acqua tiepida esce dalla terra e riempie sei vasche, tre per lato. Dietro cominciano le pareti della Langarica, un canyon lungo circa sette chilometri.', f: 'L\'acqua è intorno ai 28 °C e sa un po\' di zolfo.' },
      gjiro: { t: 'La principessa e la torre', s: 'Si racconta che la principessa Argjiro, per non farsi catturare dagli Ottomani, si gettò dalle mura del castello con il figlio in braccio. Il bambino si salvò, e dalla roccia sgorgò latte per nutrirlo. Per molti la città prende il nome da lei.', f: 'Gli storici fanno notare che il nome della città è più antico di questa storia. Ma ad Argirocastro la raccontano lo stesso.' },
      bazar: { t: 'La città che sale', s: 'Ad Argirocastro non esiste una strada in piano. Il bazar sta all\'incrocio delle vie lastricate, con i disegni di pietre chiare e scure sotto i piedi. Ismail Kadare, che qui è nato, le ha dedicato un romanzo: "La città di pietra".', f: 'Nella stessa città nacque anche Enver Hoxha, che governò l\'Albania fino alla morte, nel 1985.' },
      syri: { t: 'L\'occhio del drago', s: 'Un vecchio drago terrorizzava la zona e pretendeva giovani in sacrificio. Un uomo gli mandò un asino carico di esca accesa. Il drago lo inghiottì, prese fuoco e morì, e uno dei suoi occhi restò nella terra: è la sorgente blu, scura al centro come una pupilla.', f: 'Nessuno ha ancora toccato il fondo: i sub si sono fermati a circa 50 metri.', w: 'Il bagno è vietato, anche se vedete qualcuno farlo.' },
      butrint: { t: 'La piccola Troia', s: 'Nell\'Eneide, Enea sbarca qui e non crede ai suoi occhi: c\'è una città costruita a somiglianza di Troia, e la governa Eleno, figlio di re Priamo. Greci, Romani, Bizantini e Veneziani si sono dati il cambio su questa penisola. Poi il bosco e l\'acqua l\'hanno coperta.', f: 'Molte pietre del teatro sono incise: sono atti che liberavano degli schiavi.' },
      ppalermo: { t: 'L\'altra Palermo', s: 'Una fortezza bassa, in una baia chiusa e silenziosa. La tradizione la lega ad Ali Pascià di Tepeleni, il signore che tra Sette e Ottocento comandava mezza Albania e una parte della Grecia. Il nome non viene dalla Sicilia, ma dalla stessa parola greca: Panormos, "tutto porto".', f: 'Poco lontano c\'è una galleria scavata nella roccia: durante la Guerra fredda ci si nascondevano i sottomarini.' },
      gjipe: { t: 'Dove finisce la strada', s: 'Un canyon arriva fino al mare, e nel punto in cui si apre c\'è una spiaggia. Non ci sono strade: si scende a piedi, tra la macchia e le rocce rosse, oppure si arriva in barca. La fatica è anche la sua fortuna, perché chi vuole tutto comodo si ferma prima.', w: 'Al ritorno si sale senza ombra: partite con acqua, cappello e scarpe chiuse, mai nelle ore centrali.' },
      himare: { t: 'Il paese in due', s: 'Himarë ha due vite. Quella di oggi sta giù, tra il lungomare e le spiagge. Quella di ieri sta in cima alla collina: vicoli, ruderi, chiesette e ulivi, con lo Ionio sotto. Per secoli chi abitava qui guardava il mare da lassù, per vedere in tempo chi arrivava.', f: 'A Himarë molte famiglie parlano sia albanese sia greco.' },
      llogara: { t: 'La strada di Cesare', s: 'In pochi chilometri si passa dagli ulivi ai pini, e dalla sabbia alle nuvole. Nel 48 avanti Cristo Giulio Cesare sbarcò su questa costa per inseguire Pompeo: secondo la tradizione, passò di qui con le sue legioni.', f: 'Sul passo il vento piega i pini. Il più famoso lo chiamano "il pino bandiera".' },
      tirana: { t: 'La città che si è ricolorata', s: 'Per quasi mezzo secolo il quartiere di Blloku è stato proibito: ci vivevano solo i capi del regime. Oggi è il più vivo della città. Nei primi anni Duemila il sindaco, un pittore, fece dipingere di colori accesi le facciate grigie.', f: 'In tutto il Paese il regime costruì più di 170.000 bunker. Alcuni oggi sono bar, magazzini e musei.' }
    }
  },

  // ——— Cartoline dei giorni, nello stile di art.js (400×240) ———
  disegni: ({ sky, water, range, sun, wrap, grad, rng, birds }) => {
    const casa = (x, y, w, n, c) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="26" fill="${c || '#f4efe4'}"/><rect y="17" width="${w}" height="9" fill="#c9b99a"/><path d="M-4,1 L6,-8 L${w - 6},-8 L${w + 4},1Z" fill="#a8583a"/>${Array.from({ length: n }, (_, i) => `<rect x="${(4 + i * (w - 5) / n).toFixed(1)}" y="4" width="${((w - 5) / n - 3).toFixed(1)}" height="10" fill="#4a3a30"/>`).join('')}</g>`;
    const ulivo = (x, y, r) => `<rect x="${x - 1.5}" y="${y}" width="3" height="${r}" fill="#5a4632"/><ellipse cx="${x}" cy="${y - r * .3}" rx="${r}" ry="${r * .75}" fill="#6f8a5e"/><ellipse cx="${x - r * .3}" cy="${y - r * .5}" rx="${r * .5}" ry="${r * .35}" fill="#8aa474"/>`;
    return {
      finestre() {
        const s = sky([[0, '#7fb6d6'], [1, '#fbe6c6']]), w = water(206, '#4d9a94', '#2b6a6c', 211), r = rng(17);
        let h = ''; const file = [[62, 4, 128], [88, 5, 104], [114, 6, 76], [140, 7, 46], [166, 8, 20]];
        for (const [y, n, x0] of file) for (let i = 0; i < n; i++) h += casa(Math.round(x0 + i * 43 + r() * 5), Math.round(y + r() * 4), 36, 4, i % 3 ? '#f4efe4' : '#e9e0cd');
        return wrap([s.def, w.def], s.svg + sun(342, 44, 14, '#fff3cf', '#ffe0a0') + range(200, [[70, 60, 260], [330, 50, 260]], '#8fae9a') + `<path d="M-20,206 Q60,120 130,60 Q200,20 270,58 Q350,120 420,206Z" fill="#7d9468"/><path d="M168,42 L168,28 L176,28 L176,33 L184,33 L184,28 L192,28 L192,33 L200,33 L200,28 L208,28 L208,33 L216,33 L216,28 L224,28 L224,42Z" fill="#c9b48e"/>` + h + `<rect y="198" width="400" height="10" fill="#d8c8a6"/>` + w.svg, 'Berat: file di case bianche con tante finestre sopra il fiume');
      },
      ponte() {
        const s = sky([[0, '#8fc3dc'], [1, '#f2efe0']]), w = water(178, '#4fb7b2', '#23747a', 223);
        const vapore = [[84, 170], [112, 160], [300, 168], [322, 156]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${9 + i % 2 * 5}" fill="#fff" opacity=".35"/>`).join('');
        return wrap([s.def, w.def], s.svg + range(180, [[60, 110, 260], [340, 120, 280], [200, 60, 240]], '#7f9c84') + `<path d="M0,60 Q70,90 84,150 L70,184 L0,184Z" fill="#8d8f7c"/><path d="M400,50 Q330,84 318,150 L332,184 L400,184Z" fill="#7a7d6c"/><path d="M0,60 Q50,78 66,120 Q40,116 0,130Z" fill="#6f8a5e"/><path d="M400,50 Q352,76 336,118 Q364,112 400,124Z" fill="#5f7a52"/>` + w.svg +
          `<path d="M62,184 L62,162 Q140,92 200,88 Q260,92 338,162 L338,184 L286,184 Q276,116 200,114 Q124,116 114,184Z" fill="#cdbb98"/><path d="M62,162 Q140,92 200,88 Q260,92 338,162" stroke="#a8946e" stroke-width="4" fill="none"/><path d="M114,184 Q124,116 200,114 Q276,116 286,184" stroke="#a8946e" stroke-width="3" fill="none"/>` +
          Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (i + .5) / 11, c = Math.cos(a), n = Math.sin(a); return `<path d="M${(200 - c * 84).toFixed(0)},${(184 - n * 69).toFixed(0)} L${(200 - c * 93).toFixed(0)},${(184 - n * 80).toFixed(0)}" stroke="#a8946e" stroke-width="1.4"/>`; }).join('') +
          `<ellipse cx="96" cy="200" rx="48" ry="11" fill="#8fe0d6"/><ellipse cx="96" cy="200" rx="48" ry="11" fill="none" stroke="#b9ab8c" stroke-width="5"/><ellipse cx="312" cy="204" rx="52" ry="12" fill="#8fe0d6"/><ellipse cx="312" cy="204" rx="52" ry="12" fill="none" stroke="#b9ab8c" stroke-width="5"/>` + vapore, 'Ponte ottomano a un arco con le vasche termali');
      },
      castello() {
        const s = sky([[0, '#6fa3c8'], [1, '#f8dcb8']]), r = rng(31);
        let tetti = ''; for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const x = -14 + i * 50 + (k % 2) * 22, y = 158 + k * 26 + r() * 5; tetti += `<rect x="${x + 4}" y="${y + 12}" width="34" height="24" fill="${k % 2 ? '#efe7d6' : '#e3d8c2'}"/><rect x="${x + 10}" y="${y + 17}" width="6" height="9" fill="#5a4a3c"/><rect x="${x + 25}" y="${y + 17}" width="6" height="9" fill="#5a4a3c"/><path d="M${x},${y + 14} L${x + 11},${y} L${x + 31},${y} L${x + 42},${y + 14}Z" fill="${['#8b9096', '#7b8188', '#999da1'][(i + k) % 3]}"/>`; }
        return wrap([s.def], s.svg + range(190, [[60, 110, 280], [240, 130, 320], [390, 96, 220]], '#8ea3ae') + `<path d="M-10,240 L-10,170 Q60,120 110,108 L310,100 Q360,130 410,164 L410,240Z" fill="#76865c"/>` +
          `<path d="M96,112 L96,84 L128,84 L128,76 L210,72 L210,66 L282,64 L282,74 L322,76 L322,108Z" fill="#c3ae86"/><path d="M96,84 L128,84 L128,76 L210,72 L210,66 L282,64 L282,74 L322,76" stroke="#a28d64" stroke-width="3" stroke-dasharray="7 4" fill="none"/>${[112, 146, 178, 234, 262, 300].map(x => `<path d="M${x - 6},106 v-12 a6,6 0 0 1 12,0 v12Z" fill="#7c6a48"/>`).join('')}` +
          `<rect x="288" y="26" width="24" height="52" fill="#d4c199"/><path d="M284,28 L300,12 L316,28Z" fill="#8b9096"/><circle cx="300" cy="42" r="7.5" fill="#fff"/><path d="M300,42 V37 M300,42 L304,44" stroke="#4a3a30" stroke-width="1.6"/>` + birds(150, 36) + tetti, 'Fortezza con torre dell\'orologio sopra i tetti di pietra');
      },
      sorgente() {
        const g = grad([[0, '#2f6b4c'], [1, '#1c4a3a']]), r = rng(43); let fg = '';
        for (let i = 0; i < 30; i++) { const x = r() * 420 - 10, y = r() * 62; fg += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(24 + r() * 26).toFixed(0)}" ry="${(14 + r() * 14).toFixed(0)}" fill="${['#3f7d58', '#4f9066', '#2f6b4c', '#6aa576'][i % 4]}"/>`; }
        let on = ''; for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 60 + r() * 110; on += `<path d="M${(200 + Math.cos(a) * d).toFixed(0)},${(152 + Math.sin(a) * d * .42).toFixed(0)} q8,-3 16,0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".5"/>`; }
        return wrap([g.def, '<radialGradient id="syk"><stop offset="0" stop-color="#062a5c"/><stop offset=".28" stop-color="#0d4f9a"/><stop offset=".55" stop-color="#1f8fc4"/><stop offset=".8" stop-color="#4cc3c4"/><stop offset="1" stop-color="#8fdcc0"/></radialGradient>'], `<rect width="400" height="240" fill="url(#${g.id})"/>` + `<path d="M-10,92 Q100,70 200,78 Q310,70 410,96 L410,250 L-10,250Z" fill="#6fc8b4"/><ellipse cx="200" cy="154" rx="186" ry="74" fill="url(#syk)"/>` + on + fg + `<path d="M-10,214 Q50,196 92,222 L104,250 L-10,250Z" fill="#3f7d58"/><path d="M410,206 Q350,196 312,224 L300,250 L410,250Z" fill="#2f6b4c"/><path d="M20,232 q6,-26 2,-40 M34,234 q2,-22 12,-34 M372,232 q-4,-24 2,-40 M356,236 q-2,-20 -12,-30" stroke="#8fbf6a" stroke-width="3" fill="none" stroke-linecap="round"/>`, 'Sorgente blu profonda in mezzo al bosco');
      },
      baia() {
        const s = sky([[0, '#5fb0dc'], [1, '#e6f4f4']]), w = water(112, '#1f7fb0', '#43c0bd', 251);
        const omb = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0,0 V20" stroke="#7a5a34" stroke-width="2.4"/><path d="M-15,3 Q0,-15 15,3Z" fill="${c}"/><path d="M-5,2.6 Q0,-15 5,2.6Z" fill="#fff" opacity=".85"/></g>`;
        return wrap([s.def, w.def], s.svg + sun(300, 40, 14, '#fff6d8', '#ffe9a8') + `<path d="M150,112 Q200,96 262,104 L300,112Z" fill="#9fb8c2"/>` + w.svg +
          `<path d="M0,20 Q60,30 86,70 Q104,110 128,146 Q96,186 0,196Z" fill="#c08a5e"/><path d="M0,20 Q60,30 86,70 Q70,72 56,62 Q30,58 0,66Z" fill="#6f8a5e"/><path d="M30,80 Q40,130 28,180 M62,84 Q76,130 70,172 M88,96 Q100,130 100,156" stroke="#9a6a44" stroke-width="3" fill="none"/><path d="M400,36 Q340,46 320,90 Q306,126 288,150 Q330,186 400,192Z" fill="#b07a50"/><path d="M400,36 Q340,46 320,90 Q344,84 360,74 Q380,70 400,76Z" fill="#5f7a52"/><path d="M372,92 Q360,134 372,178 M338,100 Q328,134 334,166" stroke="#8c5e3c" stroke-width="3" fill="none"/>` +
          `<path d="M-10,190 Q90,150 200,156 Q310,152 410,186 L410,250 L-10,250Z" fill="#f1dfb8"/><path d="M-10,190 Q90,150 200,156 Q310,152 410,186" stroke="#fff" stroke-width="4" fill="none" opacity=".85"/>` + omb(130, 184, '#e4682b') + omb(178, 198, '#1c4a66') + omb(246, 188, '#e4682b') + `<path d="M196,132 l26,0 l-5,7 l-17,0Z" fill="#fff"/><path d="M208,131 v-18 l13,16Z" fill="#fff"/>` + birds(170, 48), 'Spiaggia tra due pareti di roccia, con ombrelloni e una barca');
      },
      passo() {
        const s = sky([[0, '#6fb0d6'], [1, '#f4ead2']]), w = water(120, '#2a86b4', '#1c5f8c', 263);
        const pino = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2" y="0" width="4" height="22" fill="#5a4632"/><path d="M-18,4 Q-10,-14 6,-12 Q26,-10 30,0 Q10,6 -18,4Z" fill="#3f6b4a"/></g>`;
        return wrap([s.def, w.def], s.svg + sun(76, 54, 14, '#fff3cf', '#ffe0a0') + `<path d="M0,120 Q40,108 92,112 L120,120Z" fill="#9fb8c2"/>` + w.svg +
          `<path d="M120,240 Q150,190 178,160 Q220,96 262,60 L300,26 L338,52 L400,34 L400,240Z" fill="#7f8f7a"/><path d="M262,60 L300,26 L338,52 L322,70 L304,58 L286,76Z" fill="#a9b0a4"/><path d="M120,240 Q160,200 214,196 Q300,180 400,196 L400,240Z" fill="#6f8a5e"/>` +
          `<path d="M150,236 Q230,232 330,222 Q372,214 330,206 Q250,200 214,190 Q186,180 226,174 Q300,170 344,158 Q372,148 332,142 Q280,138 254,128 Q236,118 268,112 Q306,108 330,96 Q344,86 316,80" stroke="#f1e3c4" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M150,236 Q230,232 330,222 Q372,214 330,206 Q250,200 214,190 Q186,180 226,174 Q300,170 344,158" stroke="#c9b48e" stroke-width="1.4" stroke-dasharray="6 6" fill="none"/><g transform="translate(262 171)"><rect x="-9" y="-7" width="18" height="8" rx="3" fill="#e4682b"/><rect x="-5" y="-11" width="10" height="6" rx="2" fill="#e4682b"/><circle cx="-5" cy="2" r="2.4" fill="#222"/><circle cx="5" cy="2" r="2.4" fill="#222"/></g>` +
          pino(186, 206, .9) + pino(292, 188, .8) + pino(384, 170, 1) + pino(376, 104, .7) + pino(210, 146, .6) + birds(150, 60), 'Strada a tornanti che sale dal mare al passo di Llogara');
      }
    };
  }
};
