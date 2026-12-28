// Il database dei viaggi creati: progetto Firebase di Daniele, separato da quello dell'altra app.
// Questi valori sono pubblici: dicono solo qual è il progetto. A proteggere i dati sono le regole (strumenti/regole-database.rules).
window.FIREBASE = {
  apiKey: 'AIzaSyDg4IAtse14LJXg8hQVjTwj6fW06S3zv1I',
  projectId: 'trip-planner-dani',
  authDomain: 'trip-planner-dani.firebaseapp.com',
  appId: '1:147300101739:web:798929a7c20471d9ab0b2e'
};

// Chi ha creato un viaggio può cambiarne la data, i voli, le persone e la città (dettagli.js, Database.aggiorna).
// Acceso il 25 dicembre 2026: Daniele ha incollato nella console le regole nuove (strumenti/regole-database.rules, "prove") e detto sì alle frasi della privacy. false = nessuno cambia più un viaggio.
window.CAMBIA = true;

// «Su misura» (scambi.js): cambiare una o due tappe in base a cosa piace. '' = spento, nell'app non si vede niente.
// 'regole' = acceso senza AI, non costa niente. L'indirizzo del servizio (cartella servizio/) = sceglie l'AI. Prima di accendere: servizio/README.md
window.SU_MISURA = '';

// «Cambia qualcosa» (modifiche.js, cambia.js): prima di creare un viaggio se ne cambiano i giorni con altri dello stesso posto, già controllati. Non usa l'AI e non costa niente.
// Acceso per tutti dal 27 dicembre 2026, con il sì di Daniele. Per spegnerlo: false. Il bottone non si vede più, e i viaggi già cambiati si aprono sempre.
window.MODIFICHE = true;
// Le parole che l'app non capisce da sola le legge un'AI: qui sta l'indirizzo del servizio (servizio/parole/, gratis su Cloudflare). '' = spento, e la frase non esce dal telefono. servizio/parole/LEGGIMI.md
window.PAROLE_AI = 'https://crea-viaggi.danielegiaccone02.workers.dev';
// «Cambia qualcosa» anche in un viaggio già creato (giorni.js): solo chi l'ha creato, prima di partire. Acceso per tutti dal 27 dicembre 2026; false lo spegne, e i viaggi già cambiati si aprono lo stesso. Vuole nella console le regole di strumenti/regole-database.rules ("modifiche" fra le cose che si cambiano con la chiave).
window.CAMBIA_CREATI = true;
// «Raccontaci il viaggio» (racconto.js, verifica.js): nella prima domanda si può scrivere il viaggio con parole proprie. L'app ne ricava le risposte, chi scrive le controlla, e i viaggi li sceglie il solito abbina.js. Quello che l'app non capisce da sola va al servizio di PAROLE_AI, se c'è.
// SPENTO: si accende per tutti (true) solo con il sì di Daniele, e dopo che su Cloudflare c'è il worker.js nuovo. Fino ad allora si prova con ?prova.
window.RACCONTA = false;
// Per provare una cosa sul proprio telefono prima degli altri (adesso: «Raccontaci il viaggio»): l'app aperta una volta con ?prova in fondo all'indirizzo (loader.js) accende quello che qui sopra è spento, solo in quella pagina, finché non si chiude. Non è un segreto, solo un indirizzo che non è scritto da nessuna parte nell'app
window.IN_PROVA = false;
try { if (sessionStorage.getItem('crea-viaggi:prova')) { if (!window.CAMBIA_CREATI) window.CAMBIA_CREATI = window.IN_PROVA = true; if (!window.RACCONTA) window.RACCONTA = window.RACCONTA_IN_PROVA = true; } } catch (e) {}

// I link ai siti dove si cerca e si prenota (partner.js). Un link per ogni bisogno, mai un elenco di marche. Riga spenta o senza indirizzo = nell'app non si vede niente.
// url: l'indirizzo della ricerca, con {pezzi} da riempire. Può essere un elenco: vale il primo che va bene. via: l'indirizzo del partner che porta lì, con {link} al posto della ricerca. Numeri pubblici sì, token e chiavi mai.
//   hotel e booking: {cerca} le parole del catalogo, {lat} {lng} il posto dove si dorme, {arrivo} {partenza} le notti, {persone}
//   volo: {da} l'aeroporto italiano, {a} dove si atterra, {rientro_da} da dove si riparte (codici a tre lettere), {andata} {ritorno} le date, {persone}
//   Le date sono 2027-06-12; per un'altra forma {andata:GGMM}, {arrivo:GG/MM/AAAA}
// solo_andata, per i voli: come si cerca un volo solo, quando si riparte da un altro aeroporto. Vuoto = in quei viaggi non c'è link.
// numero: quello dell'account di Daniele dal partner, al posto di {numero}. Finché è vuoto il link non c'è, anche con la riga accesa. È pubblico, una password no.
// nota: due parole su quello che si trova di là. commissione: false solo se Daniele non riceve niente; altrimenti accanto al link si dice.
// pochi: dove, contando, si sono trovate poche strutture (destinazione.base, o notte-CODICE vicino a un aeroporto), e che cosa si dice lì in più.
// auto, biglietti ed esim non hanno ancora un posto nell'app. Prima di accendere un partner serve la parola di Daniele (APP-COME-FUNZIONA.md, "Links to search and book").
// Google Voli e Google Hotel: nessun partner e nessuna commissione. Questi indirizzi Google non li spiega da nessuna parte: provati da Daniele il 24 dicembre 2026, possono smettere di funzionare.
// booking è pronto e SPENTO: lo stesso letto su Booking.com, passando da Stay22, con una commissione. Sta sotto Google Hotel e non lo sostituisce. Non accenderlo da solo: i passi, che cosa serve prima e le frasi per la privacy sono in BOOKING.md.
window.PARTNER = {
  hotel: {
    attivo: true, testo: 'Cerca dove dormire', commissione: false,
    url: 'https://www.google.com/travel/search?q=hotels%20in%20{cerca}%20{arrivo}%20to%20{partenza}&hl=it&curr=EUR', via: '',
    nota: 'Si apre Google Hotel: controllate il numero di persone e, se la mappa mostra tutto il Paese, scrivete lì la località più vicina. I risultati segnati "Sponsorizzato" sono annunci pagati a Google, non scelte nostre.'
  },
  booking: {
    attivo: false, numero: '', testo: 'Vedi su Booking.com',
    url: 'https://www.stay22.com/allez/booking?aid={numero}&lat={lat}&lng={lng}&checkin={arrivo}&checkout={partenza}&adults={persone}&lang=it&currency=EUR', via: '',
    nota: 'Si apre Booking.com, passando da Stay22: se ci sono bambini, indicateli lì.',
    pochi: {
      testo: 'Qui potreste trovare poche strutture: guardate anche Google Hotel.',
      dove: [
        'islanda.hunavellir', 'islanda.kerlingarfjoll', 'islanda.eldborg', 'islanda.bardastrond', 'islanda.saudarkrokur', 'islanda.varmahlid', 'islanda.budardalur', 'islanda.bordeyri', 'islanda.egilsstadir', 'islanda.sudursveit', 'islanda.vik',
        'nuova-zelanda-sud.aoraki', 'nuova-zelanda-sud.punakaiki', 'nuova-zelanda-sud.kaikoura', 'nuova-zelanda-sud.franz-josef', 'nuova-zelanda-sud.notte-CHC',
        'norvegia-occidentale.flam', 'norvegia-occidentale.notte-SVG', 'norvegia-occidentale.notte-BGO', 'norvegia-nord.mefjordvaer', 'norvegia-nord.stokmarknes',
        'lapponia-finlandese.inari', 'lapponia-finlandese.akaslompolo', 'lapponia-finlandese.notte-IVL',
        'messico-yucatan.uxmal', 'messico-yucatan.conhuas', 'marocco-sud.boumalne', 'giappone-kansai.tanabe'
      ]
    }
  },
  volo: {
    attivo: true, testo: 'Cerca i voli', commissione: false,
    url: 'https://www.google.com/travel/flights?q=Flights%20from%20{da}%20to%20{a}%20on%20{andata}%20through%20{ritorno}&hl=it&curr=EUR', via: '',
    solo_andata: 'https://www.google.com/travel/flights?q=Flights%20from%20{da}%20to%20{a}%20on%20{andata}%20oneway&hl=it&curr=EUR',
    nota: 'Si apre Google Voli per una persona: il numero si cambia lì. Se la pagina è vuota, scrivete lì le stesse città e date, o riprovate più avanti.'
  },
  auto: { attivo: false, testo: 'Cerca l\'auto', url: '', via: '' },
  biglietti: { attivo: false, testo: 'Cerca i biglietti', url: '', via: '' },
  esim: { attivo: false, testo: 'Cerca una eSIM', url: '', via: '' }
};
