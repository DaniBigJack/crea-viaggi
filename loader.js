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

// iPhone fermi a iOS 16 o prima (Safari fino alla 17.4) non conoscono light-dark() e buttano via ogni colore scritto così: schede, pulsanti e barra in basso restano trasparenti.
// Solo lì i nostri fogli di stile si leggono un'altra volta e si riscrivono: light-dark(a, b) diventa due variabili, e secondo il tema una delle due è vuota.
// Anche color-mix() manca ai più vecchi: lì il colore è pieno
window.vecchiColori = link => {
  if (CSS.supports('color', 'light-dark(#000, #fff)')) return;
  const riscrivi = css => {
    const k = css.indexOf('light-dark('); if (k < 0) return css;
    let j = k + 11, aperte = 1, virgola = 0;
    for (; aperte && j < css.length; j++) { const c = css[j]; if (c === '(') aperte++; else if (c === ')') aperte--; else if (c === ',' && aperte === 1) virgola = j; }
    return `${css.slice(0, k)}var(--chiaro,${riscrivi(css.slice(k + 11, virgola))}) var(--scuro,${riscrivi(css.slice(virgola + 1, j - 1))})${riscrivi(css.slice(j))}`;
  };
  const TEMI = ':root{--chiaro:initial;--scuro: }@media (prefers-color-scheme:dark){:root{--chiaro: ;--scuro:initial}}:root[data-theme=light]{--chiaro:initial;--scuro: }:root[data-theme=dark],:root.bg-aurora,:root.bg-aurora[data-theme]{--chiaro: ;--scuro:initial}';
  fetch(link.href).then(r => r.ok ? r.text() : '').then(css => link.after(Object.assign(document.createElement('style'), { textContent: TEMI + riscrivi(css).replace(/color-mix\(in srgb,(var\(--[\w-]+\)) \d+%,transparent\)/g, '$1') }))).catch(() => {});
};
document.querySelectorAll('link[rel=stylesheet]').forEach(vecchiColori);

// Su iPhone e iPad le pagine web non seguono da sole "Testo più grande" delle impostazioni. Il carattere "body" di Apple invece sì:
// di norma misura 17 px, e se è più grande ingrandiamo tutti i nostri nella stessa misura, fino a una volta e mezza. Android lo fa già da solo
if (CSS.supports('font', '-apple-system-body') && CSS.supports('-webkit-text-size-adjust', '120%')) {
  const segui = () => {
    const r = document.documentElement, p = document.createElement('p');
    p.style.cssText = 'font:-apple-system-body;-webkit-text-size-adjust:none;position:absolute'; r.append(p);
    const x = Math.min(1.5, parseFloat(getComputedStyle(p).fontSize) / 17); p.remove();
    r.style.webkitTextSizeAdjust = x > 1.02 ? Math.round(x * 100) + '%' : '';
  };
  segui(); addEventListener('pageshow', segui); document.addEventListener('visibilitychange', segui);   // può cambiare mentre l'app è aperta
}

// Le foto: in foto/ ci sono le copie leggere di quelle del catalogo (strumenti/foto-leggere.py), "-p" è la miniatura.
// Se una copia manca si passa da sola alla successiva: miniatura, copia leggera, foto del catalogo. niente = questo browser non apre gli AVIF (iPhone fermi a iOS 15): solo le foto del catalogo.
window.Foto = {
  niente: false,
  url: (dir, k, piccola) => Foto.niente ? `catalogo/${dir.split('/').pop()}/img/${k}.jpg` : `foto/${dir.split('/').pop()}/${k}${piccola ? '-p' : ''}.avif`,
  dopo(src) { const [, dest, k, p] = String(src).match(/foto\/([^/]+)\/([^/]+?)(-p)?\.avif$/) || []; return !k ? '' : p ? `foto/${dest}/${k}.avif` : `catalogo/${dest}/img/${k}.jpg`; }
};
Object.assign(new Image(), { onerror() { Foto.niente = true; }, src: 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAJAAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAEAAAABAAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAALG1kYXQSAAoJGAz/2iAhoNCAMhUf94eFFd///+LAAAB1fVm9zd5egOA=' });
document.addEventListener('error', e => { if (e.target.tagName !== 'IMG') return; const d = Foto.dopo(e.target.src); if (d) e.target.src = d; else e.target.classList.add('manca'); }, true);

// "Vai al contenuto" e "Vai alle sezioni", per chi usa la tastiera: si vedono solo quando ci si arriva con Tab
document.addEventListener('click', e => {
  const s = e.target.closest('[data-salta]'), d = s && [...document.querySelectorAll(s.dataset.salta)].find(x => x.getClientRects().length); if (!d) return;
  if (d.tabIndex < 0) d.tabIndex = -1;
  d.focus();
});
// Il contorno arancio dice dov'è la tastiera: chi tocca con il dito non ne ha bisogno
addEventListener('pointerdown', e => document.documentElement.classList.toggle('tocco', e.pointerType === 'touch'), true);
addEventListener('keydown', () => document.documentElement.classList.remove('tocco'), true);
// Un link con i viaggi (vedi sotto) incollato dove l'app è già aperta cambia solo la fine dell'indirizzo: si riparte da capo, così li si trova
// Sull'indirizzo di oggi (GitHub) questi link non valgono: servono solo dopo un cambio di indirizzo, e fino ad allora nessuno deve poter mettere viaggi sul telefono di un altro con un link
const TRASLOCO = !/(^|\.)github\.io$/.test(location.hostname);
addEventListener('hashchange', e => { if (TRASLOCO && location.hash.startsWith('#trasloco=')) { e.stopImmediatePropagation(); location.reload(); } });

// Senza indirizzo si aprono le sei domande (crea.js). Con ?v=<viaggio> si apre un viaggio creato (viaggi.js), con ?t=<id> un viaggio finito d'esempio, con ?daniele la pagina di Daniele (daniele.js), con ?privacy quella sulla privacy (privacy.js).
// window.pronta: finisce quando la pagina è pronta (o ha detto che cosa non va). pwa.js aspetta questo momento per salvare l'app sul telefono
window.pronta = (function apri() {
  const ESEMPI = { 'albania-sud': 'catalogo/albania-sud' };
  // Qui app.js non c'è: SOS, le sezioni in basso e il tema non risponderebbero, quindi non si vedono
  const avviso = (t, p) => { document.body.classList.remove('viaggio', 'domanda'); document.getElementById('crea').hidden = true; document.getElementById('temabtn').hidden = true; document.getElementById('v-programma').innerHTML = `<div class="empty"><h2>${t}</h2><p>${p}</p><a class="btn" href="./">Torna all'inizio</a></div>`; };
  // async = false: i file si scaricano tutti insieme ma si eseguono nell'ordine in cui sono scritti, e l'ordine conta
  // poi = true: prima le foto e il resto, sono file che servono fra un attimo
  const carica = (src, poi) => new Promise((ok, ko) => { const s = document.createElement('script'); s.async = false; if (poi) s.fetchPriority = 'low'; s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
  const inFila = (L, poi) => Promise.all(L.map(x => carica(x, poi)));
  // Chi arriva dal vecchio indirizzo dell'app porta con sé i suoi viaggi, dopo #trasloco= (trasloco.js). Prima si toglie tutto dall'indirizzo, perché ci sono anche le chiavi, poi si mette al suo posto e si parte
  const [trasloco, pacco, resto] = TRASLOCO && location.hash.match(/^#trasloco=([\w-]*)~?(.*)$/) || [];
  if (trasloco) {
    history.replaceState(null, '', location.pathname + location.search + (resto && '#' + resto));
    return carica('trasloco.js').then(() => Trasloco.metti(pacco, localStorage)).then(n => { temaSet(temaGet()); if (n) Trasloco.avviso(n); }).catch(e => console.error(e)).then(apri);
  }
  // I quattro caratteri e lo stile del libro servono solo dentro un viaggio
  const stileLibro = () => new Promise(ok => { const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'esperimenti.css', onload: ok, onerror: ok }); document.head.append(l); vecchiColori(l); });
  const json = f => fetch('catalogo/' + f).then(x => { if (!x.ok) throw new Error(f + ' ' + x.status); return x.json(); });
  const q = new URLSearchParams(location.search), t = q.get('t'), v = q.get('v');
  // Le chat e i social attaccano pezzi loro all'indirizzo (fbclid…): via, se no finiscono nei messaggi, nel PDF e nell'icona di chi apre il link
  const pulito = v ? '?v=' + encodeURIComponent(v) : t ? '?t=' + encodeURIComponent(t) : q.has('daniele') ? '?daniele' : q.has('privacy') ? '?privacy' : '';
  // ?prova accende in questa pagina quello che è pronto ma ancora spento per tutti (config.js). La memoria è quella della pagina: chiusa, non resta niente
  if (q.has('prova')) try { sessionStorage.setItem('crea-viaggi:prova', '1'); } catch (e) {}
  if (location.search !== pulito) history.replaceState(null, '', location.pathname + pulito + location.hash);
  if (t || v) document.body.classList.add('viaggio');   // solo dentro un viaggio ci sono le sezioni in basso e il pulsante SOS
  // Il codice di Google serve solo alla pagina di Daniele: nelle altre la regola in cima a index.html si stringe ai soli file del nostro sito
  if (!q.has('daniele')) document.head.append(Object.assign(document.createElement('meta'), { httpEquiv: 'Content-Security-Policy', content: "script-src 'self'; worker-src 'self' blob:; child-src 'self' blob:; frame-src 'none'" }));
  // Gli alloggi, i biglietti, le note, le spese e il diario scritti su questo telefono non spariscono perché un altro ha cancellato il viaggio: dentro ci sono i codici delle prenotazioni, e chi deve ancora dei soldi a chi. Si leggono qui, e li toglie solo chi li ha scritti
  const cancellato = async () => {
    const { alloggi, note, spese, gruppo, biglietti, diario } = Viaggi.scritti(v), conti = spese.length > 0 && await inFila(['alloggi.js', 'spese.js']).then(() => true, () => false), il = (p, d) => Abbina.con(p, d), nuovo = (tag, textContent, altro) => Object.assign(document.createElement(tag), { textContent, ...altro });
    if (!alloggi.length && !note.length && !spese.length && !biglietti.length && !diario.length) return avviso('Questo viaggio non c\'è più', 'È stato cancellato da chi l\'ha creato, oppure nessuno lo apriva da 12 mesi. Se hai appena ricevuto il link, controlla che sia intero.');
    avviso('Questo viaggio non c\'è più', 'È stato cancellato da chi l\'ha creato, oppure nessuno lo apriva da 12 mesi. Quello che avevi scritto tu è ancora su questo telefono.');
    const righe = [...alloggi.sort((a, b) => a.da < b.da ? -1 : 1).map(x => [x.nome, `${x.dove}, ${il('dal', x.da)} ${il('al', x.a)}`, x.indirizzo, x.codice && 'Codice: ' + x.codice]), ...biglietti.sort((a, b) => (a.d || '9') < (b.d || '9') ? -1 : 1).map(x => [x.t, [x.d && il('il', x.d), x.h && 'alle ' + x.h].filter(Boolean).join(' ').replace(/^./, c => c.toUpperCase()), x.codice && 'Codice: ' + x.codice, x.nota]), ...note.sort((a, b) => a.d < b.d ? -1 : 1).map(x => ['Nota per ' + il('il', x.d), x.testo]), ...diario.sort((a, b) => a.id < b.id ? -1 : 1).map(x => ['Diario, ' + il('il', x.id), x.testo]), ...(conti ? contiRighe(spese, gruppo) : [])].map(r => r.filter(Boolean));
    const box = nuovo('div', '', { className: 'box rimasti' }), copia = nuovo('button', 'Copia tutto', { className: 'btn', type: 'button' }), via = nuovo('button', 'Togli da questo telefono', { className: 'btn sec', type: 'button' }), testo = righe.map(r => r.join('\n')).join('\n\n');
    box.append(...righe.map(([a, ...b]) => { const p = nuovo('p', ''); p.append(nuovo('b', a), '\n' + b.join('\n')); return p; }));
    // I file dei biglietti e le foto del diario: si aprono ancora, uno per pulsante
    const F = [...biglietti.flatMap(x => x.f || []), ...diario.flatMap(x => (x.f || []).map((y, i) => ({ id: y.id, n: `la foto ${i + 1} del diario, ${il('il', x.id)}` })))]; if (F.length && await inFila(['alloggi.js', 'biglietti.js']).then(() => true, () => false)) for (const f of F) { const b = await Biglietti.prendi(v, f.id); if (b) box.append(nuovo('a', 'Apri ' + f.n, { className: 'btn sec', href: URL.createObjectURL(b), target: '_blank', rel: 'noopener' }), ' '); }
    copia.onclick = async () => { try { await navigator.clipboard.writeText(testo); copia.textContent = 'Copiato'; } catch (e) { prompt('Quello che avevi scritto', testo); } };
    // Due tocchi: il primo chiede conferma
    via.onclick = async () => { if (!via.dataset.certo) { via.dataset.certo = 1; via.textContent = 'Sicuro? Tocca ancora'; return; } await Viaggi.dimentica(v); location.href = './'; };
    const a = document.querySelector('#v-programma a'), tasti = nuovo('div', '', { className: 'row' }); a.className = 'btn ghost'; a.before(box, tasti); tasti.append(copia, via, a);
  };
  const contiRighe = (spese, gruppo) => {
    const n = k => gruppo.find(p => p.id === k)?.n || '?', { tot, di } = Spese.conti(spese);
    const solo = new Set(spese.flatMap(x => [x.da, ...x.per])).size < 2;   // chi viaggia da solo non divide niente
    return [[solo ? 'Le tue spese' : 'Le spese in comune', `${Spese.soldi(tot)} in tutto`, ...Spese.pareggia(di).map(r => Spese.daDare(r, n))], ...spese.sort((a, b) => a.d < b.d ? -1 : 1).map(x => [x.pari ? Spese.ridati(x, n) : x.t || 'Spesa', `${Spese.soldi(x.c)}, ${Abbina.con('il', x.d)}`, !x.pari && !solo && Spese.chiPaga(x, n)])];
  };
  const nonTrovato = () => avviso('Viaggio non trovato', 'Il link è incompleto o sbagliato.');
  const sparito = () => avviso('Questo viaggio non si apre più', 'Il percorso che usava non è più nel nostro catalogo. Se qualcuno del gruppo lo ha già aperto sul suo telefono, lì si apre ancora: da Info si può salvare il PDF e mandarlo a tutti.');
  // La meta può essere più nuova dell'app salvata su questo telefono: allora l'app si aggiorna e la pagina si riapre da sola (pwa.js). Una volta sola, per non girare a vuoto
  const aggiorna = async v => {
    try { if (!navigator.serviceWorker?.controller || sessionStorage.getItem('aggiornata') === v) return false; sessionStorage.setItem('aggiornata', v); } catch (e) { return false; }
    avviso('Un momento', 'Aggiorno l\'app per aprire questo viaggio.');
    for (let i = 0; i < 40 && !window.appControlla; i++) await new Promise(ok => setTimeout(ok, 250));
    return !!window.appControlla && await window.appControlla().catch(() => '') === 'aggiorno';
  };
  // Se torna la rete si riprova da soli
  const riprova = titolo => e => {
    console.error(e); avviso(titolo, 'Controlla la connessione e riprova.');
    const b = Object.assign(document.createElement('button'), { className: 'btn', type: 'button', textContent: 'Riprova', onclick: () => location.reload() }), a = document.querySelector('#v-programma a');
    a.className = 'btn ghost'; a.before(b, ' '); addEventListener('online', () => location.reload(), { once: true });
  };
  const errore = riprova('Non riesco ad aprire il viaggio');
  // Alla prima visita il service worker non c'è ancora: questi file si salvano da qui, così il viaggio si riapre senza rete
  const tieni = L => { if (window.caches) caches.open('creaviaggi-dati').then(c => Promise.all(L.map(async u => await c.match(u) || c.add(u)))).catch(() => {}); };
  const oggi = () => new Date().toLocaleDateString('sv-SE');
  const SCHERMATE = FILE.schermate, presto = window.presto;
  // Il libro delle saghe e gli sfondi: dopo i giorni e dopo la prima foto. Se non arrivano il viaggio si apre lo stesso, senza libro
  const libro = async () => {
    const f = [...document.querySelectorAll('main img')].find(x => !x.complete && x.getClientRects().length && x.getBoundingClientRect().top < innerHeight);
    if (f) await Promise.race([new Promise(ok => { f.addEventListener('load', ok); f.addEventListener('error', ok); }), new Promise(ok => setTimeout(ok, 1500))]);
    stileLibro(); await carica('esperimenti.js', true).catch(e => { console.warn(e); document.documentElement.classList.add('senzalibro'); });
  };

  if (t) {
    if (!Object.hasOwn(ESEMPI, t)) return nonTrovato();
    const dir = ESEMPI[t];
    window.VIAGGIO = { id: t, dir };
    const file = [dir + '/disegni.js', dir + '/viaggio.js', dir + '/mappa.js'];
    return inFila(['abbina.js', ...file, ...SCHERMATE]).then(libro).then(() => tieni(file)).catch(errore);
  }
  if (q.has('daniele')) {
    const F = 'vendor/firebase-13.5.1/firebase-';
    return inFila(['config.js', 'database.js', 'costi.js', 'abbina.js', 'viaggi.js', F + 'app-compat.js', F + 'auth-compat.js', 'daniele.js']).catch(errore);
  }
  if (q.has('privacy')) {
    return inFila(['config.js', 'privacy.js']).catch(errore);
  }
  if (!v) {
// In due parti: prima quello che serve alle domande e alle mete, così si vedono presto; il resto (leggere una frase, comporre un viaggio) arriva dietro. Quando chiederlo lo decide crea.js (serve)
    // Il titolo della prima pagina si vede subito, e la pagina vera (crea.js, domanda) ci si mette sopra uguale. Solo a chi comincia: gli altri vanno altrove
    window.INIZIO = '<h2 aria-describedby="intro">Che viaggio vuoi fare?</h2><p id="intro">Raccontalo o rispondi a sei domande: ti proponiamo fino a cinque viaggi già pronti, giorno per giorno.</p>';
    let nuovo; try { nuovo = /^(null|{})$/.test(localStorage.getItem('crea-viaggi:risposte')); } catch (e) {}
    if (nuovo && /^(#1?)?$/.test(location.hash)) {
      const c = document.getElementById('crea'); c.innerHTML = `<div class="testa"><div class="passi" aria-hidden="true"><i class="ora"></i>${'<i></i>'.repeat(5)}</div><div class="scritta">${INIZIO}</div></div><div class="foglio attesa"></div>`; c.hidden = false; temaIcon(); document.body.classList.add('domanda');
    }
    let ok, resto; const tutti = new Promise(x => { ok = x; });
    window.Resto = () => { if (!resto) { resto = inFila(FILE.resto, true); resto.catch(() => {}).then(ok); } return resto; };
    return inFila(FILE.prima).then(() => tutti).catch(riprova('Non riesco ad aprire la pagina'));
  }
  // Su iPhone l'icona nella schermata Home apre la pagina iniziale del manifest: senza manifest apre questo viaggio
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) document.querySelector('link[rel=manifest]')?.remove();
  return (async () => {
// Con i primi file si chiede già il viaggio al database, mentre arrivano gli altri
const resto = () => { const p = inFila(FILE.componi); p.catch(() => {}); presto(['chiedi.js', ...SCHERMATE]); return p; };   // l'errore si vede più sotto, quando servono
    const primi = inFila(FILE.viaggio); let altri = !/^\w{22}$/.test(v) && resto();   // un viaggio del database si chiede per primo: il resto si scarica mentre risponde
    await primi;
    const segreto = Database.eCodice(v), noto = segreto && Viaggi.mio(v);
    if (noto?.finito) return cancellato();
    // #creatore=… è il link di chi ha creato il viaggio, con la chiave per cambiarlo e cancellarlo
    const k = segreto && (location.hash.match(/^#creatore=(\w{22})$/) || [])[1];
    let rec = segreto ? noto && Viaggi.dati(noto) : Viaggi.leggi(v), db = null;
    // Solo la destinazione di questo viaggio, più la sua mappa. Se la si conosce già si comincia subito, mentre il database risponde: su una rete lenta le due attese non si sommano
    const breve = json('breve.json'); breve.catch(() => {});
    const leggiMeta = async id => {
      const cat = await breve;   // le regole, e quali destinazioni ci sono: il sommario con tutti i viaggi qui non serve
      if (!(id in cat.disegni)) throw new Error('destinazione non trovata: ' + id);
      presto(['mappa.js', ...(cat.disegni[id] ? ['disegni.js'] : [])].map(f => `catalogo/${id}/${f}`));
      return [cat, ...await Promise.all([Abbina.completa(json, id), ...['extra', 'libro', 'tempi'].map(f => json(`${id}/${f}.json`))])];
    };
    const inAnticipo = rec && { dest: rec.dest, p: leggiMeta(rec.dest) };
    inAnticipo?.p.catch(() => {});   // l'errore si vede più sotto, quando i file servono
    if (segreto) {
      const attesa = !rec && setTimeout(() => { const p = document.querySelector('#v-programma .empty'); if (p) p.textContent = 'Ci vuole più del solito: la rete è lenta…'; }, 4000);
      const chiesto = Database.prendi(v).finally(() => clearTimeout(attesa)), via = async () => { await Viaggi.finito(v); cancellato(); };
      altri ||= resto();
      // Un viaggio già aperto qui si apre subito anche se la rete è lenta o manca. Appena arriva la risposta si guarda se è stato cancellato, o cambiato da chi l'ha creato
      const x = await (rec ? Promise.race([chiesto.catch(() => 'aspetta'), new Promise(ok => setTimeout(ok, k ? 12000 : 2500, 'aspetta'))]) : chiesto.catch(e => { if (e.stato === 'PERMISSION_DENIED') return null; throw e; }));
      if (x === null) return via();
      // Con il link personale, se il database non ha risposto si riprova una volta: se no la chiave resterebbe nell'indirizzo, dove si può mandare ad altri per sbaglio, e andrebbe persa
      const ancora = e => { if (!k || noto.k) throw e; return new Promise(ok => { addEventListener('online', ok, { once: true }); setTimeout(ok, 30000); }).then(() => Database.prendi(v)); };
      if (x === 'aspetta') chiesto.catch(ancora).then(async d => {
        if (d === null) { await Viaggi.finito(v); return location.reload(); }
        // La chiave del link personale si controlla e si salva adesso, e si toglie dall'indirizzo
        if (k && !noto.k && await Database.impronta(k) === d.impronta) { Viaggi.ricorda(v, noto.nome, { k }); if (location.hash === '#creatore=' + k) history.replaceState(null, '', location.pathname + location.search); }
        const n = Viaggi.pulito(d), uguale = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        if (n && !uguale(n, rec)) { rec = n; Viaggi.ricorda(v, noto.nome, { v: n }); if (uguale(Viaggi.dati(Viaggi.mio(v)), n)) return location.reload(); }   // se non si riesce a salvarlo non si ricarica: ripartirebbe da capo
        await Database.segna(d);
      }).catch(() => {});
      else { db = x; rec = Viaggi.pulito(x); Database.segna(x).catch(e => console.warn(e)); }
    }
    if (!rec) return nonTrovato();
    // Se manca qualcosa della destinazione si usa l'ultima copia buona
    let dati, pezzi;
    await (altri ||= resto());
    try {
      const [cat, D, extra, libro, tempi] = await (inAnticipo?.dest === rec.dest ? inAnticipo.p : leggiMeta(rec.dest));
      dati = { trip: Componi.componi(v, rec, { D, extra, libro, tempi, regole: cat.regole }), disegni: cat.disegni[rec.dest], v: rec };
      // Il programma si ricompone ogni volta: può essere cambiato perché chi ha creato il viaggio ha cambiato i dettagli, o per una correzione nel catalogo. Nei due casi si dice, per tutto il giorno
      const prima = await Viaggi.leggiCopia(v), vecchio = prima?.v || (noto && Viaggi.dati(noto)), T1 = prima?.trip, T2 = dati.trip, giorni = t => JSON.stringify(t.days.map(d => [d.d, d.base, d.stops.map(s => [s.id, s.h])]));
      const cambiato = segreto && vecchio && JSON.stringify(vecchio) !== JSON.stringify(rec);
      if (cambiato || T1?.rifatto === oggi()) {
        T2.rifatto = oggi();
        // Se sono cambiati i giorni («Cambia qualcosa»), le notti toccate si dicono una per una: chi viaggia insieme può aver già prenotato
        if (cambiato && T1 && (vecchio.modifiche || '') !== (rec.modifiche || '')) {
          const letto = (t, g) => t.days.find(d => d.d === g)?.base || '', a = b => `${Abbina.prepA(b)} ${b}`;
          const notti = [...new Set([...T1.days, ...T2.days].map(d => d.d))].sort().flatMap(g => { const era = letto(T1, g), ora = letto(T2, g); return era === ora ? [] : [`${Componi.con('il', g)}: ${ora ? `ora si dorme ${a(ora)}${era ? `, prima ${a(era)}` : ''}` : `non si dorme più ${a(era)}`}.`]; });
          Object.assign(T2, { giorniNuovi: true }, notti.length ? { notti: notti.map(x => x[0].toUpperCase() + x.slice(1)) } : {});
        } else if (!cambiato && T1.giorniNuovi) Object.assign(T2, { giorniNuovi: true }, T1.notti ? { notti: T1.notti } : {});
      }
      else if (T1) {
        // Le notti che ora sono in un altro posto si dicono una per una, e per una settimana: qualcuno può aver già prenotato
        const notti = T2.days.flatMap(d => { const era = T1.days.find(x => x.d === d.d)?.base; return era && d.base && era !== d.base ? [`${Componi.con('il', d.d)}: ora si dorme ${Abbina.prepA(d.base)} ${d.base}, prima ${Abbina.prepA(era)} ${era}.`] : []; }).map(x => x[0].toUpperCase() + x.slice(1));
        if (giorni(T1) !== giorni(T2)) { const dette = (T1.notti || []).filter(x => !notti.some(y => y.split(':')[0] === x.split(':')[0])); Object.assign(T2, { cambiato: oggi() }, notti.length + dette.length ? { notti: [...notti, ...dette] } : {}); }
        else if (T1.cambiato) Object.assign(T2, { cambiato: T1.cambiato }, T1.notti ? { notti: T1.notti } : {});
      }
      if (T1) Viaggi.riporta(v, T1, T2, cambiato);
      pezzi = { v: rec, D, extra, libro, tempi, regole: cat.regole };
      Viaggi.salvaCopia(v, dati);
    } catch (e) {
      dati = await Viaggi.leggiCopia(v);
      if (!dati && /non trovat/.test(e.message)) return await aggiorna(v) || (segreto ? sparito() : nonTrovato());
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
    await libro();
    tieni([dir + '/mappa.js', ...(dati.disegni ? [dir + '/disegni.js'] : [])]);
  })().catch(errore);
})();
