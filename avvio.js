// Il primo file a partire, prima ancora dello stile: dall'indirizzo capisce che pagina si apre e chiede subito, in fila, quello che servirà a quella pagina e a nessun'altra.
// Su un telefono lento quello che conta è l'ordine: ogni file chiesto prima del suo turno fa aspettare gli altri. Qui ci sono anche gli elenchi dei file, che loader.js esegue nello stesso ordine.
(function () {
  const F = window.FILE = {
    // Le sei domande e le mete (senza ?v e senza ?t): la prima parte basta a vederle, la seconda arriva dietro (crea.js, serve)
    prima: ['config.js', 'database.js', 'costi.js', 'abbina.js', 'viaggi.js', 'chiedi.js', 'scena.js', 'cartina.js', 'salvati.js', 'verifica.js', 'crea.js'],
    resto: ['partner.js', 'fonti.js', 'voli.js', 'componi.js', 'scambi.js', 'controlla.js', 'modifiche.js', 'dettagli.js', 'parole.js', 'cambia.js', 'racconto.js', 'ritocchi.js'],
    // Un viaggio creato (?v): con i primi cinque si chiede già il viaggio al database, con gli altri lo si compone
    viaggio: ['config.js', 'database.js', 'costi.js', 'abbina.js', 'viaggi.js'],
    componi: ['partner.js', 'fonti.js', 'voli.js', 'ritardo.js', 'tempo.js', 'componi.js', 'scambi.js', 'controlla.js', 'modifiche.js'],
    schermate: ['art.js', 'archivio.js', 'alloggi.js', 'note.js', 'spese.js', 'valigia.js', 'biglietti.js', 'diario.js', 'voce.js', 'cartina.js', 'app.js']   // il libro e gli sfondi (esperimenti.js) arrivano per ultimi: loader.js, libro
  };
  const q = new URLSearchParams(location.search), v = q.get('v');
  // poi = dopo il resto
  const presto = window.presto = (L, poi) => L.forEach(href => { const l = document.createElement('link'); l.rel = 'preload'; l.as = /\.css$/.test(href) ? 'style' : /\.json$/.test(href) ? 'fetch' : 'script'; if (l.as === 'fetch') l.crossOrigin = ''; if (poi) l.fetchPriority = 'low'; l.href = href; document.head.append(l); });
  if (v) {
    // Un viaggio del database: solo i primi file, così glielo si chiede prima possibile; il resto si scarica mentre risponde (loader.js).
    // Nei link senza database la destinazione è scritta nel codice (viaggi.js): si chiede subito tutto, anche i suoi file
    const meta = (v.match(/^([a-z][a-z-]*)\./) || [])[1];
    if (/^\w{22}$/.test(v)) { const l = document.createElement('link'); l.rel = 'preconnect'; l.href = 'https://firestore.googleapis.com'; l.crossOrigin = ''; document.head.append(l); }
    presto([...F.viaggio, ...(meta ? ['catalogo/breve.json', ...F.componi, ...['destinazione', 'blocchi', 'percorsi', 'foto', 'collegamenti', 'extra', 'libro', 'tempi'].map(f => `catalogo/${meta}/${f}.json`)] : [])]);
  } else if (!q.has('t') && !q.has('daniele') && !q.has('privacy')) presto([...F.prima, 'catalogo/sommario.json']);
})();
