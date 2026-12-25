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

// I link ai siti dove si cerca e si prenota (partner.js). Un link per ogni bisogno, mai un elenco di marche. Riga spenta o senza indirizzo = nell'app non si vede niente.
// url: l'indirizzo della ricerca, con {pezzi} da riempire. Può essere un elenco: vale il primo che va bene. via: l'indirizzo del partner che porta lì, con {link} al posto della ricerca. Numeri pubblici sì, token e chiavi mai.
//   hotel: {cerca} le parole del catalogo, {arrivo} {partenza} le notti, {persone}
//   volo: {da} l'aeroporto italiano, {a} dove si atterra, {rientro_da} da dove si riparte (codici a tre lettere), {andata} {ritorno} le date, {persone}
//   Le date sono 2027-06-12; per un'altra forma {andata:GGMM}, {arrivo:GG/MM/AAAA}
// solo_andata, per i voli: come si cerca un volo solo, quando si riparte da un altro aeroporto. Vuoto = in quei viaggi non c'è link.
// nota: due parole su quello che si trova di là. commissione: false solo se Daniele non riceve niente; altrimenti accanto al link si dice.
// auto, biglietti ed esim non hanno ancora un posto nell'app. Prima di accendere un partner serve la parola di Daniele (APP-COME-FUNZIONA.md, "Links to search and book").
// Google Voli e Google Hotel: nessun partner e nessuna commissione. Questi indirizzi Google non li spiega da nessuna parte: provati da Daniele il 24 dicembre 2026, possono smettere di funzionare.
// Pronto e spento: Stay22, alberghi e case con una commissione. Dal suo manuale (www.stay22.com/allezdocumentation, letto il 25 dicembre 2026), al posto dell'url di "hotel" e senza "commissione: false":
//   'https://www.stay22.com/allez/roam?aid=CODICE&address={cerca}&checkin={arrivo}&checkout={partenza}'   CODICE = quello dell'account, è pubblico
// Prima servono: un indirizzo dell'app che non sia GitHub Pages, l'account di Daniele, la riga di "hotel" nella pagina della privacy, la parola dell'avvocato sulle commissioni.
window.PARTNER = {
  hotel: {
    attivo: true, testo: 'Cerca dove dormire', commissione: false,
    url: 'https://www.google.com/travel/search?q=hotels%20in%20{cerca}%20{arrivo}%20to%20{partenza}&hl=it&curr=EUR', via: '',
    nota: 'Si apre Google Hotel: controllate il numero di persone e, se la mappa mostra tutto il Paese, scrivete lì la località più vicina. I risultati segnati "Sponsorizzato" sono annunci pagati a Google, non scelte nostre.'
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
