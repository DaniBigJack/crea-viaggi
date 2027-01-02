// La foto dietro le sei domande: una dopo l'altra le copertine dei viaggi del catalogo, con il nome del posto e l'autore.
// L'elemento è uno solo e passa da una domanda all'altra: così la foto sfuma e non lampeggia. Quali foto mostrare lo decide crea.js.
(function () {
  const PAUSA = 5200, AL_MASSIMO = 12 /* foto diverse per domanda: pesano 80 KB l'una */, ferma = matchMedia('(prefers-reduced-motion:reduce)');
  const el = document.createElement('div'); el.className = 'scena';
  el.innerHTML = '<p class="dove" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg><span></span><button type="button" class="ferma" hidden></button></p><div class="traccia" aria-hidden="true"></div>';
  const dove = el.firstChild, traccia = el.lastChild, nome = dove.querySelector('span'), tasto = dove.lastChild;
  let coda = [], ora = null, volta = 0, orologio, fermata = false;   // fermata: l'ha detto chi guarda, e vale per tutte le domande

  // La mappa del viaggio della foto: la terra, la strada e i nomi dei posti dove si dorme. Solo i puntini uniti, senza terra né nomi, nessuno capiva che cosa fossero.
  // La terra (mappa.js, circa 3 KB) si legge come testo: caricata come script cambierebbe window.MAPDATA, che nell'anteprima è di un altro viaggio. Se non arriva, niente mappa
  const terre = {}, terra = id => terre[id] ||= fetch(`catalogo/${id}/mappa.js`).then(r => r.ok ? r.text() : Promise.reject()).then(t => JSON.parse(t.slice(t.indexOf('{', t.indexOf('MAPDATA')), t.lastIndexOf('}') + 1))).catch(() => { delete terre[id]; return null; });
  async function mappa(x) {
    if (traccia.dataset.di === x.url) return; traccia.dataset.di = x.url; traccia.innerHTML = '';
    if (!x.letti?.length || getComputedStyle(traccia).display === 'none') return;   // nascosta: non si scarica niente
    const M = await terra(x.meta); if (!M || ora !== x) { if (ora === x) delete traccia.dataset.di; return; }
    // Un viaggio lungo e stretto (i fiordi norvegesi) farebbe una mappa alta quanto la foto, sopra il titolo: si fa più stretta
    const C = Cartina(x.letti.map(l => ({ base: l.nome, ll: l.ll, stops: [] })), M), largo = Math.min(innerWidth * .24, 340), svg = C.svg(null, 'ricordo', largo), [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), stretto = Math.min(largo, innerHeight * .4 * w / h);
    traccia.style.width = Math.round(stretto) + 'px'; traccia.innerHTML = stretto < largo ? C.svg(null, 'ricordo', stretto) : svg;
  }

  // Il credito sta in fondo alla pagina, che si riscrive a ogni domanda
  function firma() {
    dove.hidden = !ora; if (!ora) return;
    nome.textContent = ora.nome + (ora.giorni ? `, ${ora.giorni} giorni` : '');
    mappa(ora);
    const c = document.querySelector('[data-credito]'); if (c) c.innerHTML = ora.credito;
  }
  // x = { url, nome, credito, giorni, meta, letti }. Senza rete resta la foto di prima, o il fondo blu
  async function metti(x) {
    const n = ++volta;
    if (ora?.url === x.url) return firma();
    const img = new Image(); img.alt = '';
    // La copia leggera e, se non va, la foto del catalogo
    for (let u = x.url; ; u = Foto.dopo(u)) { if (!u) return; img.src = u; if (await img.decode().then(() => true, () => false)) break; }
    if (n !== volta) return;
    ora = x; dove.before(img); firma();
    setTimeout(() => { while (img.previousSibling) img.previousSibling.remove(); }, 900);
  }
  const avanti = () => { const i = coda.findIndex(x => x.url === ora?.url); return coda[(i + 1) % coda.length]; };

  // Le foto che cambiano da sole si possono fermare: chi si distrae con il movimento se no non legge. Si tocca tutta l'etichetta con il nome
  function corri() {
    clearInterval(orologio); tasto.hidden = coda.length < 2 || ferma.matches;
    tasto.setAttribute('aria-label', fermata ? 'Fai scorrere le foto' : 'Ferma le foto'); tasto.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${fermata ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14'}"/></svg>`;
    if (!tasto.hidden && !fermata) orologio = setInterval(() => { if (!document.hidden && el.isConnected) metti(avanti()); }, PAUSA);
  }
  tasto.onclick = () => { fermata = !fermata; corri(); if (!fermata) metti(avanti()); };

  window.Scena = {
    el, metti,
    // Parte dalla prima foto diversa da quella che si vede, poi cambia da sola
    gira(L) {
      // Ogni copertina una volta: due viaggi con la stessa, uno dopo l'altro, fermavano tutto, perché la foto dopo era sempre lei
      coda = L.filter((x, i) => L.findIndex(y => y.url === x.url) === i).slice(0, AL_MASSIMO); corri(); if (L.length) metti(avanti());
    },
    smetti() { coda = []; corri(); }
  };
})();
