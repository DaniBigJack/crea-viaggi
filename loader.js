// Tema chiaro / scuro: "auto" segue il telefono. Si applica subito, prima che la pagina si veda.
(function () {
  const K = 'crea-viaggi:tema';
  const set = t => { const r = document.documentElement; if (t === 'chiaro') r.dataset.theme = 'light'; else if (t === 'scuro') r.dataset.theme = 'dark'; else delete r.dataset.theme; };
  const get = () => { try { return localStorage.getItem(K) || 'auto'; } catch (e) { return 'auto'; } };
  set(get());
  window.temaGet = get;
  window.temaSet = v => { try { v === 'auto' ? localStorage.removeItem(K) : localStorage.setItem(K, v); } catch (e) {} set(v); };
})();

// Apre un viaggio: ?t=<id>. Senza id si apre l'Albania, l'unico viaggio della fase 0.
// Dalla fase 3 trovaViaggio() leggerà il viaggio dal database con il suo link privato: il resto dell'app non cambia.
(function () {
  const CATALOGO = { 'albania-sud': 'catalogo/albania-sud' };
  const trovaViaggio = id => Object.hasOwn(CATALOGO, id) ? { id, dir: CATALOGO[id] } : null;

  const avviso = (t, p) => { document.getElementById('v-programma').innerHTML = `<div class="empty"><h2>${t}</h2><p>${p}</p><a class="btn" href="./">Torna all'inizio</a></div>`; };
  const carica = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });

  const v = window.VIAGGIO = trovaViaggio(new URLSearchParams(location.search).get('t') || 'albania-sud');
  if (!v) return avviso('Viaggio non trovato', 'Il link è incompleto o il viaggio è stato cancellato.');
  (async () => {
    // L'ordine conta: prima i disegni e i dati del viaggio, poi le schermate, infine il libro
    for (const f of [v.dir + '/disegni.js', v.dir + '/viaggio.js', v.dir + '/mappa.js', 'art.js', 'archivio.js', 'app.js', 'esperimenti.js']) await carica(f);
  })().catch(e => { console.error(e); avviso('Non riesco ad aprire il viaggio', 'Controlla la connessione e riprova.'); });
})();
