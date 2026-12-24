// Il database dei viaggi creati: progetto Firebase di Daniele, separato da quello dell'altra app.
// Questi valori sono pubblici: dicono solo qual è il progetto. A proteggere i dati sono le regole (strumenti/regole-database.rules).
window.FIREBASE = {
  apiKey: 'AIzaSyDg4IAtse14LJXg8hQVjTwj6fW06S3zv1I',
  projectId: 'trip-planner-dani',
  authDomain: 'trip-planner-dani.firebaseapp.com',
  appId: '1:147300101739:web:798929a7c20471d9ab0b2e'
};

// I link ai siti dei partner (partner.js). Un link per ogni bisogno, mai un elenco di marche. Riga spenta o senza indirizzo = nell'app non si vede niente.
// url: l'indirizzo della ricerca, con {pezzi} da riempire. Può essere un elenco: vale il primo che va bene. via: l'indirizzo del partner che porta lì, con {link} al posto della ricerca. Numeri pubblici sì, token e chiavi mai.
//   hotel: {cerca} le parole del catalogo, {arrivo} {partenza} le notti, {persone}
//   volo: {da} la città italiana, {a} dove si atterra, {rientro_da} da dove si riparte (codici a tre lettere), {andata} {ritorno} le date, {persone}
//   Le date sono 2027-06-12; per un'altra forma {andata:GGMM}, {arrivo:GG/MM/AAAA}
// auto, biglietti ed esim non hanno ancora un posto nell'app. Prima di accenderne una serve la parola di Daniele (STATO-APP.md, "Partner links").
window.PARTNER = {
  hotel: { attivo: false, testo: 'Cerca su Booking.com', url: '', via: '' },
  volo: { attivo: false, testo: 'Cerca i voli', url: '', via: '' },
  auto: { attivo: false, testo: 'Cerca l\'auto', url: '', via: '' },
  biglietti: { attivo: false, testo: 'Cerca i biglietti', url: '', via: '' },
  esim: { attivo: false, testo: 'Cerca una eSIM', url: '', via: '' }
};
