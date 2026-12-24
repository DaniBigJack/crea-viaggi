// Tema chiaro / scuro: "auto" segue il telefono. Si applica subito, prima che la pagina si veda.
(function () {
  const K = 'crea-viaggi:tema';
  const set = t => { const r = document.documentElement; if (t === 'chiaro') r.dataset.theme = 'light'; else if (t === 'scuro') r.dataset.theme = 'dark'; else delete r.dataset.theme; };
  const get = () => { try { return localStorage.getItem(K) || 'auto'; } catch (e) { return 'auto'; } };
  set(get());
  window.temaGet = get;
  window.temaSet = v => { try { v === 'auto' ? localStorage.removeItem(K) : localStorage.setItem(K, v); } catch (e) {} set(v); };
  // Tema chiaro/scuro a portata di dito, nella testata: mostra la luna di giorno e il sole di notte (cioè dove si va toccando)
  window.temaDark = () => { const t = window.temaGet ? temaGet() : 'auto'; return t === 'scuro' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); };
  window.temaIcon = () => {
    const b = document.getElementById('temabtn'); if (!b) return;
    const d = temaDark();
    b.innerHTML = d ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
    b.setAttribute('aria-label', d ? 'Passa al tema chiaro' : 'Passa al tema scuro'); b.title = b.getAttribute('aria-label');
  };
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaIcon); } catch (e) {}
})();

// Senza indirizzo si aprono le sei domande (crea.js). Con ?v=<viaggio> si apre un viaggio creato (viaggi.js), con ?t=<id> un viaggio finito d'esempio, con ?daniele la pagina di Daniele (daniele.js), con ?privacy quella sulla privacy (privacy.js).
(function () {
  const ESEMPI = { 'albania-sud': 'catalogo/albania-sud' };
  const avviso = (t, p) => { document.getElementById('v-programma').innerHTML = `<div class="empty"><h2>${t}</h2><p>${p}</p><a class="btn" href="./">Torna all'inizio</a></div>`; };
  const carica = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
  const inFila = async L => { for (const f of L) await carica(f); };   // l'ordine conta
  const json = f => fetch('catalogo/' + f).then(x => { if (!x.ok) throw new Error(f + ' ' + x.status); return x.json(); });
  const q = new URLSearchParams(location.search), t = q.get('t'), v = q.get('v');
  // Il codice di Google serve solo alla pagina di Daniele: nelle altre la regola in cima a index.html si stringe ai soli file del nostro sito
  if (!q.has('daniele')) document.head.append(Object.assign(document.createElement('meta'), { httpEquiv: 'Content-Security-Policy', content: "script-src 'self'; worker-src 'self' blob:; child-src 'self' blob:; frame-src 'none'" }));
  const cancellato = () => avviso('Questo viaggio non c\'è più', 'È stato cancellato da chi l\'ha creato, oppure nessuno lo apriva da 12 mesi. Se hai appena ricevuto il link, controlla che sia intero.');
  const nonTrovato = () => avviso('Viaggio non trovato', 'Il link è incompleto o sbagliato.');
  const errore = e => { console.error(e); avviso('Non riesco ad aprire il viaggio', 'Controlla la connessione e riprova.'); };
  // Alla prima visita il service worker non c'è ancora: questi file si salvano da qui, così il viaggio si riapre senza rete
  const tieni = L => { if (window.caches) caches.open('creaviaggi-dati').then(c => Promise.all(L.map(async u => await c.match(u) || c.add(u)))).catch(() => {}); };
  const oggi = () => new Date().toLocaleDateString('sv-SE');
  const SCHERMATE = ['art.js', 'archivio.js', 'app.js', 'esperimenti.js'];

  if (t) {
    if (!Object.hasOwn(ESEMPI, t)) return nonTrovato();
    const dir = ESEMPI[t];
    window.VIAGGIO = { id: t, dir };
    const file = [dir + '/disegni.js', dir + '/viaggio.js', dir + '/mappa.js'];
    return inFila([...file, ...SCHERMATE]).then(() => tieni(file)).catch(errore);
  }
  if (q.has('daniele')) {
    document.body.classList.add('home');
    const F = 'vendor/firebase-13.5.1/firebase-';
    return inFila(['config.js', 'database.js', 'costi.js', 'abbina.js', 'viaggi.js', F + 'app-compat.js', F + 'auth-compat.js', 'daniele.js']).catch(errore);
  }
  if (q.has('privacy')) {
    document.body.classList.add('home');
    return inFila(['config.js', 'privacy.js']).catch(errore);
  }
  if (!v) {
    document.body.classList.add('home');
    return inFila(['config.js', 'partner.js', 'database.js', 'costi.js', 'abbina.js', 'voli.js', 'componi.js', 'viaggi.js', 'dettagli.js', 'chiedi.js', 'scena.js', 'crea.js']).catch(e => { console.error(e); avviso('Non riesco ad aprire la pagina', 'Controlla la connessione e riprova.'); });
  }
  // Su iPhone l'icona nella schermata Home apre la pagina iniziale del manifest: senza manifest apre questo viaggio
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) document.querySelector('link[rel=manifest]')?.remove();
  (async () => {
    await inFila(['config.js', 'partner.js', 'database.js', 'costi.js', 'abbina.js', 'voli.js', 'componi.js', 'viaggi.js']);
    const segreto = Database.eCodice(v), noto = segreto && Viaggi.mio(v);
    // #creatore=… è il link di chi ha creato il viaggio, con la chiave per cambiarlo e cancellarlo
    const k = segreto && (location.hash.match(/^#creatore=(\w{22})$/) || [])[1];
    let rec = segreto ? noto && Viaggi.dati(noto) : Viaggi.leggi(v), db = null;
    if (segreto) {
      const chiesto = Database.prendi(v), via = async () => { await Viaggi.dimentica(v); cancellato(); };
      // Un viaggio già aperto qui si apre subito anche se la rete è lenta o manca. Appena arriva la risposta si guarda se è stato cancellato, o cambiato da chi l'ha creato
      const x = await (rec ? Promise.race([chiesto.catch(() => 'aspetta'), new Promise(ok => setTimeout(ok, k ? 12000 : 2500, 'aspetta'))]) : chiesto.catch(e => { if (e.stato === 'PERMISSION_DENIED') return null; throw e; }));
      if (x === null) return via();
      if (x === 'aspetta') chiesto.then(async d => {
        if (d === null) { await Viaggi.dimentica(v); return location.reload(); }
        const n = Viaggi.pulito(d), uguale = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        if (n && !uguale(n, rec)) { rec = n; Viaggi.ricorda(v, noto.nome, { v: n }); if (uguale(Viaggi.dati(Viaggi.mio(v)), n)) return location.reload(); }   // se non si riesce a salvarlo non si ricarica: ripartirebbe da capo
        await Database.segna(d);
      }).catch(() => {});
      else { db = x; rec = Viaggi.pulito(x); Database.segna(x).catch(e => console.warn(e)); }
    }
    if (!rec) return nonTrovato();
    // Si legge solo la destinazione di questo viaggio. Se manca qualcosa si usa l'ultima copia buona
    let dati, pezzi;
    try {
      const cat = await Abbina.carica(json), S = cat.destinazioni.find(D => D.id === rec.dest);
      if (!S) throw new Error('destinazione non trovata: ' + rec.dest);
      const [D, extra, libro, tempi] = await Promise.all([Abbina.completa(json, rec.dest), ...['extra', 'libro', 'tempi'].map(f => json(`${rec.dest}/${f}.json`))]);
      dati = { trip: Componi.componi(v, rec, { D, extra, libro, tempi, regole: cat.regole }), disegni: !!S.drawings, v: rec };
      // Il programma si ricompone ogni volta: può essere cambiato perché chi ha creato il viaggio ha cambiato i dettagli, o per una correzione nel catalogo. Nei due casi si dice, per tutto il giorno
      const prima = await Viaggi.leggiCopia(v), vecchio = prima?.v || (noto && Viaggi.dati(noto)), T1 = prima?.trip, T2 = dati.trip, giorni = t => JSON.stringify(t.days.map(d => [d.d, d.base, d.stops.map(s => [s.id, s.h])]));
      const cambiato = segreto && vecchio && JSON.stringify(vecchio) !== JSON.stringify(rec);
      if (cambiato || T1?.rifatto === oggi()) T2.rifatto = oggi();
      else if (T2.voli && T1?.voli && (T1.voli.cambiato === oggi() || giorni(T1) !== giorni(T2))) T2.voli.cambiato = oggi();
      if (T1) Viaggi.riporta(v, T1, T2, cambiato);
      pezzi = { v: rec, D, tempi, regole: cat.regole };
      Viaggi.salvaCopia(v, dati);
    } catch (e) {
      dati = await Viaggi.leggiCopia(v);
      if (!dati && /non trovat/.test(e.message)) return nonTrovato();
      if (!dati) throw e;
      console.warn('uso la copia salvata', e);
    }
    const dir = 'catalogo/' + rec.dest;
    window.VIAGGIO = { id: v, dir, pezzi }; window.TRIP = dati.trip;
    // La chiave si tiene su questo telefono e si toglie dall'indirizzo, così non la si manda in giro per sbaglio
    const vale = k && db && await Database.impronta(k) === db.impronta;
    if (vale || (k && noto?.k)) history.replaceState(null, '', location.pathname + location.search);
    if (dati.disegni) { await carica(dir + '/disegni.js'); TRIP.disegni = window.DISEGNI; }
    Viaggi.ricorda(v, TRIP.titolo, segreto ? { v: rec, ...(vale ? { k } : {}) } : {});
    await inFila([dir + '/mappa.js', 'chiedi.js', ...SCHERMATE]);
    tieni([dir + '/mappa.js', ...(dati.disegni ? [dir + '/disegni.js'] : [])]);
  })().catch(errore);
})();
