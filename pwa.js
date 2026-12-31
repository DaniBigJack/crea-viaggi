// Registra il service worker e mostra "Nuova versione disponibile" quando c'è un aggiornamento.
(function () {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  // La prima volta che il service worker prende la pagina non c'è niente di nuovo: ricaricare farebbe perdere un tocco
  let refreshing = false, opened = Date.now(), nuova = !navigator.serviceWorker.controller;
  // Appena aperta (o riportata in primo piano) l'app si aggiorna da sola; dopo, chiede con la barra "Aggiorna"
  const fresh = () => Date.now() - opened < 20000;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (nuova) { nuova = false; return; } if (!refreshing) { refreshing = true; location.reload(); } });
  // Un secondo dopo, mai nel momento in cui la versione nuova è pronta: a chi lo chiede subito Chrome a volte non dà mai il cambio (28 volte su 52, contro 0 su 48 aspettando anche solo 0,3 secondi), e si resta sulla vecchia
  const cambia = w => setTimeout(() => w.postMessage('aggiorna'), 1000);
  function banner(w) {
    if (fresh()) { cambia(w); return; }
    if (document.getElementById('upd')) return;
    const d = document.createElement('div');
    d.id = 'upd'; d.className = 'upd'; d.setAttribute('role', 'status');
    d.innerHTML = '<span>Nuova versione dell\'app disponibile</span><button type="button">Aggiorna</button>';
    d.querySelector('button').onclick = () => { d.querySelector('button').disabled = true; w.postMessage('aggiorna'); };
    document.body.appendChild(d);
  }
  // Versione installata sul telefono (la chiede al service worker) e versione pubblicata sul sito
  const ask = w => new Promise(res => { if (!w) return res(''); const ch = new MessageChannel(); ch.port1.onmessage = e => res(String(e.data || '')); w.postMessage('versione', [ch.port2]); setTimeout(() => res(''), 2000); });
  const installata = () => ask(navigator.serviceWorker.controller).then(v => v || caches.keys().then(k => (k.map(x => (x.match(/^creaviaggi-([0-9a-f]{10})$/) || [])[1]).filter(Boolean)[0]) || ''));
  const online = () => fetch('sw.js?c=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => (t.match(/VERSION = '(\w+)'/) || [])[1] || '').catch(() => '');
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  window.appVersione = installata;
  // Etichette "App ·······" e pulsanti "Controlla aggiornamenti" (nell'elenco viaggi e in Info)
  let verTxt = '';
  const fill = () => document.querySelectorAll('[data-appver]').forEach(e => { if (verTxt && e.textContent !== verTxt) e.textContent = verTxt; });
  addEventListener('DOMContentLoaded', () => { installata().then(v => { verTxt = v ? v.slice(0, 7) : ''; fill(); }); new MutationObserver(fill).observe(document.body, { childList: true, subtree: true }); });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-agg]'); if (!b || b.ariaDisabled === 'true') return;
    const t = b.textContent; b.ariaDisabled = 'true'; b.textContent = 'Controllo…';   // non "disabled": la tastiera perderebbe il posto
    const r = window.appControlla ? await window.appControlla().catch(() => 'errore') : 'offline';
    b.textContent = r === 'ok' ? 'Hai già l\'ultima versione ✓' : r === 'aggiorno' ? 'Aggiorno…' : 'Serve la connessione, riprova';
    if (r !== 'aggiorno') setTimeout(() => { b.textContent = t; b.ariaDisabled = null; }, 3500);
  });
  // Alla prima visita l'app si salva sul telefono (circa 1 MB) solo dopo che la pagina è pronta e si vedono le prime foto: con una rete lenta se la contenderebbero
  const prima = !navigator.serviceWorker.controller, calma = () => prima ? Promise.resolve(window.pronta).then(() => pausa(3000)) : Promise.resolve();
  addEventListener('load', () => calma().then(() => {
    // updateViaCache 'none': il controllo aggiornamenti non usa mai la copia in memoria del browser (su iPhone può restare vecchia 10 minuti)
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      const watch = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) banner(w); });
      if (reg.waiting && navigator.serviceWorker.controller) banner(reg.waiting);
      // Può essere già cominciato: il browser controlla da solo a ogni apertura, anche prima che questa riga giri. Senza, l'aggiornamento resterebbe fermo fino alla volta dopo
      watch(reg.installing);
      reg.addEventListener('updatefound', () => watch(reg.installing));
      const check = () => reg.update().catch(() => {});
      // Controlla gli aggiornamenti quando l'app torna in primo piano, e ogni 2 minuti mentre è aperta
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { opened = Date.now(); check(); if (reg.waiting && navigator.serviceWorker.controller) banner(reg.waiting); } });
      setInterval(() => { if (document.visibilityState === 'visible') check(); }, 120000);
      check();
      // "Controlla aggiornamenti": cerca la nuova versione e la applica subito; se il telefono resta bloccato
      // sulla vecchia, svuota la copia dell'app (foto, mappe e dati del viaggio restano) e ricarica dal sito
      window.appControlla = async () => {
        const [io, sito] = await Promise.all([installata(), online()]);
        if (sito && io === sito) return 'ok';
        opened = Date.now(); await check();
        for (let i = 0; i < 20 && reg.installing; i++) await pausa(500);
        if (reg.waiting) { refreshing = false; cambia(reg.waiting); return 'aggiorno'; }
        if (!sito) return 'offline';
        const k = await caches.keys(); await Promise.all(k.filter(x => /^creaviaggi-[0-9a-f]{10}$/.test(x)).map(x => caches.delete(x)));
        await check(); await pausa(1500); location.reload(); return 'aggiorno';
      };
    }).catch(e => console.warn('sw', e));
  }));
})();
