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

// Senza ?t si aprono le sei domande (crea.js). Con ?t=<id> si apre un viaggio.
// Dalla fase 3 trovaViaggio() leggerà il viaggio dal database con il suo link privato: il resto dell'app non cambia.
(function () {
  const CATALOGO = { 'albania-sud': 'catalogo/albania-sud' };
  const trovaViaggio = id => Object.hasOwn(CATALOGO, id) ? { id, dir: CATALOGO[id] } : null;

  const avviso = (t, p) => { document.getElementById('v-programma').innerHTML = `<div class="empty"><h2>${t}</h2><p>${p}</p><a class="btn" href="./">Torna all'inizio</a></div>`; };
  const carica = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });

  const t = new URLSearchParams(location.search).get('t');
  if (!t) {
    document.body.classList.add('home');
    return carica('abbina.js').then(() => carica('crea.js')).catch(e => { console.error(e); avviso('Non riesco ad aprire la pagina', 'Controlla la connessione e riprova.'); });
  }
  const v = window.VIAGGIO = trovaViaggio(t);
  if (!v) return avviso('Viaggio non trovato', 'Il link è incompleto o il viaggio è stato cancellato.');
  (async () => {
    // L'ordine conta: prima i disegni e i dati del viaggio, poi le schermate, infine il libro
    for (const f of [v.dir + '/disegni.js', v.dir + '/viaggio.js', v.dir + '/mappa.js', 'art.js', 'archivio.js', 'app.js', 'esperimenti.js']) await carica(f);
  })().catch(e => { console.error(e); avviso('Non riesco ad aprire il viaggio', 'Controlla la connessione e riprova.'); });
})();
