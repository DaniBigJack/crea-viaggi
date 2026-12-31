// Gli ultimi dettagli di un viaggio: il giorno di arrivo, in quanti e, se si vuole, da quale città e gli orari dei voli.
// È lo stesso modulo per chi crea il viaggio (crea.js) e per chi l'ha creato e lo cambia (app.js).
(function () {
const A = window.Abbina, C = window.Componi, O = window.Voli, V = window.Viaggi;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lista = (L, c) => L.length ? `<ul class="${c}">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const con = (prep, s) => C.con(prep, s, { day: 'numeric', month: 'long', year: 'numeric' });
const oggi = () => new Date().toLocaleDateString('sv-SE');   // aaaa-mm-gg, nell'ora del telefono
// La data proposta: il primo sabato tra almeno due settimane, se c'è
const sabato = date => { const L = date.filter(g => new Date(g + 'T00:00Z').getUTCDay() === 6); return L.find(g => g >= C.piu(oggi(), 14)) || L[0] || date[0]; };
// "dal 1° al 30 giugno 2027". Nel mese di oggi i periodi sono due: quest'anno e il prossimo
const periodi = date => [...new Set(date.map(g => g.slice(0, 4)))].map(a => date.filter(g => g.startsWith(a))).map(L => L.length === 1 ? con('il', L[0]) : `${L[0].slice(0, 7) === L.at(-1).slice(0, 7) ? C.con('dal', L[0], { day: 'numeric' }).replace(/ 1$/, ' 1°') : con('dal', L[0])} ${con('al', L.at(-1))}`).join(', oppure ');
// "sabato 3 luglio": il giorno della settimana è quello che si controlla per primo
const giornata = s => new Date(s + 'T00:00Z').toLocaleDateString('it-IT', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1° ');
// I giorni in cui si può arrivare, da domani. Per le mete lontane si parte dall'Italia uno o due giorni prima
function date(route, D, r, regole) {
  const prima = C.anticipo(D.dest, oggi());
  return C.partenze(route, D, r, prima ? C.piu(oggi(), Math.max(...prima)) : oggi(), regole.matching);
}

// Le feste e i periodi particolari del Paese in un viaggio che comincia quel giorno. Il giorno proposto lascia fuori quelli da evitare, se il mese lo permette
const feste = (p, da, a = C.piu(da, p.route.days.length - 1)) => C.periodi(p.D.dest, da, a, p.days.map(d => d.base)), brutto = L => L.some(x => x.evita);
const proposto = p => { const L = p.date.filter(g => !brutto(feste(p, g))); return sabato(L.length ? L : p.date); };
// p: route, D, tempi, days e tolte (da Abbina), regole, r (le risposte, con il mese), date (i giorni che vanno bene), chi (persone e citta: si aggiorna mentre si sceglie),
//    ora (se il viaggio c'è già: start e voli), conto(n) = il costo per n persone, salva() = chi è cambiato, altroMese = che cosa fare per un altro mese
function campi(p) {
  const porto = c => p.D.dest.airports.find(x => x.code === c).name, arrivo = porto(p.route.airport), rientro = porto(p.route.airport_out || p.route.airport), prima = C.anticipo(p.D.dest, oggi());
  // Per creare il viaggio basta il giorno. I voli (la città, la ricerca, gli orari) stanno chiusi: si possono fare anche dopo, dal viaggio
  return `<label for="parti">Giorno di arrivo ${A.prepA(arrivo)} ${esc(arrivo)}</label><p class="small mute" id="finestra">Si può arrivare ${esc(periodi(p.date))}.${prima ? ` Dall'Italia si parte ${prima.length > 1 ? 'uno o due giorni' : prima[0] === 1 ? 'un giorno' : prima[0] + ' giorni'} prima.` : ''}</p>
    <input id="parti" type="date" required aria-describedby="finestra" value="${p.ora ? p.ora.voli?.arrivo?.slice(0, 10) || p.ora.start : proposto(p)}" min="${p.date[0]}" max="${C.piu(p.date.at(-1), 1)}">
    <p class="small" id="durata" aria-live="polite"></p>${prima ? '<p class="small" id="prima" aria-live="polite"></p>' : ''}
    <div id="periodo" aria-live="polite"></div><div id="chiusi" aria-live="polite"></div>
    <div class="quantisiete"><span id="lquanti">In quanti siete?</span><div class="conta" role="group" aria-labelledby="lquanti"><button type="button" data-conta="-1" aria-label="Una persona in meno">−</button><output id="quanti" aria-live="polite"></output><button type="button" data-conta="1" aria-label="Una persona in più">+</button></div></div>
    <div id="conto" aria-live="polite"></div>
    ${p.regole.flights ? `<details class="road voli"${p.ora ? ' open' : ''}><summary><span><b>I voli</b><small>${p.ora ? 'La città, la ricerca e gli orari' : 'Si possono cercare e scrivere anche dopo'}</small></span></summary><div class="in">
      <label for="citta">Da quale città partite?</label><select id="citta"><option value="">Scegli</option>${[...Object.entries(A.CITTA), ['altra', 'Un\'altra, o non lo so ancora']].map(([k, n]) => `<option value="${k}"${k === p.chi.citta ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <div id="cercavoli" aria-live="polite"></div>
      <p class="small" id="consiglio"></p>
      <p class="small mute">Avete già i biglietti? Scrivete gli orari: il primo e l'ultimo giorno si adattano. Valgono le ore del posto.</p>
      <label for="atterra">Atterraggio ${A.prepA(arrivo)} ${esc(arrivo)}, ore</label><input id="atterra" type="time">
      <label id="ldecolla">Decollo da ${esc(rientro)}, giorno e ore</label><div class="due" role="group" aria-labelledby="ldecolla"><input id="riparti" type="date" aria-label="Giorno del decollo"><input id="decolla" type="time" aria-label="Ora del decollo"></div>
      <div id="esito" aria-live="polite"></div></div></details>` : ''}
    <p class="small avv" role="alert" id="partino"></p>`;
}

function attiva(form, p) {
  const { chi } = p, q = id => form.querySelector('#' + id), campo = id => q(id)?.value || '', metti = (id, v) => { if (q(id)) q(id).value = v; };
  // Il giorno 1 è quello in cui si atterra. Chi atterra di notte, prima delle 5, arriva la sera prima: conta anche quella notte in albergo
  const primoGiorno = () => { const g = campo('parti'), h = campo('atterra'); return g && h ? O.giorno1(g + 'T' + h, p.regole.flights) : g; };
  const ultimoGiorno = () => C.piu(primoGiorno(), p.route.days.length - 1);
  let toccato = false;   // il giorno del rientro segue quello di arrivo finché non lo si cambia
  function rientra() { toccato = false; if (campo('parti')) metti('riparti', ultimoGiorno()); }
  // Quello che si salva: solo gli orari scritti. Il giorno del rientro da solo conta se non è quello previsto
  function orari() {
    const g = campo('parti'), a = campo('atterra'), z = campo('riparti'), h = campo('decolla'), v = {};
    if (!g) return null;
    if (a) v.arrivo = g + 'T' + a;
    if (z && h) v.rientro = z + 'T' + h; else if (z && z !== ultimoGiorno()) v.rientro = z;
    return Object.keys(v).length ? v : null;
  }
  const perVoli = start => ({ days: p.days, tolte: p.tolte, route: p.route, D: p.D, tempi: p.tempi, regole: p.regole, start });
  // "Cerca i voli", con quello che si è già scritto nel modulo. Si vede solo se è acceso in config.js e finché manca un orario
  function cerca() {
    const c = q('cercavoli'); if (!c) return;
    const g = campo('parti'), serve = p.date.includes(primoGiorno()) && !(campo('atterra') && campo('decolla'));
    const x = serve && C.cercaVoli(p.D.dest, p.route, chi, primoGiorno(), g, campo('riparti') || ultimoGiorno());
    // Senza città non c'è ricerca, ma si dice dove apparirà: prima non lo sapeva nessuno
    c.innerHTML = x?.da ? Partner.html('volo', x) : x && window.PARTNER?.volo?.attivo ? `<p class="small attesa">${chi.citta ? 'Per cercare i voli da qui scegliete una città dell\'elenco, anche solo la più vicina.' : 'Scegliete la città: qui appare la ricerca dei voli.'}</p>` : '';
  }
  let esito = null;   // l'ultimo risultato: null = non ci sono orari da guardare
  function voli() {
    cerca();
    const e = q('esito'), g = primoGiorno(), bene = p.date.includes(g);
    // Il viaggio intero in parole, dal primo all'ultimo giorno: un campo con la data non dice né che giorno è né quando si torna
    const fine = campo('riparti') || (bene ? ultimoGiorno() : ''); q('durata').textContent = bene && fine > g ? `Da ${giornata(g)} a ${giornata(fine)}, ${Math.round((Date.parse(fine) - Date.parse(g)) / 864e5) + 1} giorni.` : '';
    if (q('prima')) q('prima').textContent = bene ? `Dall'Italia parti ${C.partenza(p.D.dest, campo('parti'))}.` : '';
    periodo(bene && g);
    const v = e && bene && orari(); esito = v ? O.adatta(perVoli(g), v) : null;
    chiusi(bene && !(esito && !esito.ok) && (esito || O.adatta(perVoli(g), null)), g, !v);
    if (!e) return;
    q('consiglio').hidden = !!esito;
    if (!esito) { e.innerHTML = ''; return; }
    const F = p.regole.flights, f = esito.offerta, dopo = C.piu(campo('riparti') || ultimoGiorno(), 1), nomi = f && O.elenco(f.torna.map(b => b.name));
    const buone = !esito.ok && esito.orari ? [['Atterraggio', esito.orari.arrivo], ['Decollo', esito.orari.rientro]].filter(([, L]) => L?.length).map(([n, L]) => `${n}: va bene ${O.fasce(L, F)}.`) : [];
    e.innerHTML = `<div class="nota${esito.ok ? '' : ' guaio'}"><b>${esito.ok ? 'Con questi voli' : 'Così non funziona'}</b>${esito.ok ? lista(esito.frasi, 'cosa') + (esito.conti ? `<p class="small mute">${esc(esito.conti)}</p>` : '') : `<p>${esc(esito.perche)}</p>${lista(buone, 'cosa')}`}
      ${f ? `<p>${f.torna.length ? `Con una notte in più ci ${f.torna.length > 1 ? 'stanno' : 'sta'} anche: ${esc(nomi)}.` : esito.ok ? 'Con una notte in più non si guida con il buio.' : 'Con una notte in più funziona.'} Il rientro sarebbe ${esc(C.con('il', dopo))}.</p><button class="btn sec" type="button" data-notte="${dopo}">Aggiungi una notte</button>` : ''}</div>`;
  }
  // In quei giorni c'è una festa o un periodo particolare: si sa prima di creare il viaggio. Se è da evitare si propone il giorno di arrivo più vicino che lo lascia fuori
  function periodo(g) {
    const L = g ? feste(p, g, campo('riparti') || undefined) : [], lontano = d => Math.abs(Date.parse(d) - Date.parse(g));
    const altro = brutto(L) && !orari() && p.date.filter(d => !brutto(feste(p, d))).sort((a, b) => lontano(a) - lontano(b))[0];
    q('periodo').innerHTML = !L.length ? '' : `<div class="nota${brutto(L) ? ' guaio' : ''}"><b>In quei giorni</b>${L.map(x => `<p class="small"><b>${esc(x.nome)}</b>, ${esc(x.quando)}. ${esc(x.testo)}</p>`).join('')}${altro ? `<p>Arrivando ${esc(C.con('il', altro))} il viaggio resta fuori da questi giorni.</p><button class="btn sec" type="button" data-arrivo="${altro}">Scegli ${esc(C.con('il', altro))}</button>` : ''}</div>`;
  }
  // Con questa data qualche tappa è chiusa: che cosa si sposta e che cosa resta fuori. Se i voli non ci sono ancora si propone il giorno di arrivo più vicino con tutto aperto
  function chiusi(x, g, libero) {
    const L = x && x.date.length ? x.date : [], altro = L.length && x.chiuse.length && libero && p.date.map(d => [Math.abs(Date.parse(d) - Date.parse(g)), d]).filter(([n]) => n && n <= 7 * 864e5).sort((a, b) => a[0] - b[0]).map(([, d]) => d).find(d => !O.adatta(perVoli(d), null)?.chiuse.length);
    q('chiusi').innerHTML = !L.length ? '' : `<div class="nota${x.chiuse.length ? ' guaio' : ''}"><b>Giorni di chiusura</b>${lista(L, 'cosa')}${altro ? `<p>Arrivando ${esc(C.con('il', altro))} ${x.chiuse.some(y => y.by) ? 'i mezzi ci sono e ' : ''}si vede tutto.</p><button class="btn sec" type="button" data-arrivo="${altro}">Scegli ${esc(C.con('il', altro))}</button>` : ''}</div>`;
  }
  // Prima di comprare i voli: a che ora conviene atterrare e decollare per non perdere niente
  let attesa;
  function consiglia() {
    const c = q('consiglio'), g = campo('parti'); if (!c || !p.date.includes(g)) return;
    // Le ore valgono per i due voli insieme. Se non c'è un orario che fa vedere tutto, le tappe facoltative non contano: si dice quali restano fuori
    const F = p.regole.flights, x = perVoli(g), { arrivo: a, rientro: z, fuori } = O.insieme(x);
    const sempre = L => O.fasce(L, F) === 'a qualsiasi ora', tardi = /^entro l[e'] ?0\d:\d\d di notte$/.test(O.fasce(a, F));   // "entro le 04:00 di notte" vuol dire quasi tutti i voli
    const testo = (sempre(a) || tardi) && sempre(z) ? `Vanno bene ${tardi ? 'quasi tutti i voli, anche con l\'arrivo la sera tardi' : 'voli a qualsiasi ora'}.` : a.length && z.length ? `Per non perdere ${fuori.size ? 'le tappe principali' : 'nessuna tappa'}: atterrate ${tardi ? 'quando volete, anche la sera tardi,' : O.fasce(a, F)} e decollate ${O.fasce(z, F)}.`
      : a.length ? '' : O.tutte(x, 'arrivo').length ? 'A qualunque ora si atterri, il primo giorno non ci sta tutto: conviene una notte in più.' : 'A qualunque ora si atterri, così com\'è il primo giorno non funziona: serve una notte in più.';
    const nomi = O.elenco([...fuori].map(b => b.name));
    c.textContent = testo && a.length && z.length && fuori.size ? `${testo} ${fuori.size > 1 ? 'Restano fuori delle tappe facoltative' : 'Resta fuori una tappa facoltativa'}: ${nomi}.` : testo;
  }
  const tra = ms => { clearTimeout(attesa); attesa = setTimeout(() => { if (form.isConnected) consiglia(); }, ms); };
  function conta(piu = 0) {
    const [a, b] = V.PERSONE, n = chi.persone = Math.min(b, Math.max(a, (chi.persone || 2) + piu));
    q('quanti').innerHTML = `${n}<span class="sr"> ${n === 1 ? 'persona' : 'persone'}</span>`;
    const qui = document.activeElement; for (const x of form.querySelectorAll('[data-conta]')) x.disabled = n === (x.dataset.conta < 0 ? a : b);
    if (qui?.disabled && form.contains(qui)) form.querySelector('[data-conta]:enabled').focus({ preventScroll: true });   // il pulsante arrivato in fondo si spegne: la tastiera passa all'altro
    if (p.conto) { const aperto = q('conto').querySelector('details')?.open; q('conto').innerHTML = p.conto(n); if (aperto) q('conto').querySelector('details')?.setAttribute('open', ''); }
    p.salva?.(); cerca();
  }
  form.addEventListener('input', e => {
    const c = e.target.id; if (!['parti', 'atterra', 'riparti', 'decolla'].includes(c)) return;
    if (c === 'riparti') toccato = true; else if (!toccato && c !== 'decolla') rientra();
    if (c === 'parti') tra(300);
    voli();
  });
  form.addEventListener('change', e => { if (e.target.id === 'citta') { chi.citta = e.target.value; p.salva?.(); cerca(); } });
  form.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.conta) conta(Number(b.dataset.conta));
    else if (b.dataset.arrivo) { metti('parti', b.dataset.arrivo); if (!toccato) rientra(); voli(); tra(300); q('parti').focus({ preventScroll: true }); }
    else if (b.dataset.notte) { metti('riparti', b.dataset.notte); toccato = true; voli(); q('esito').scrollIntoView({ block: 'nearest' }); }
  });

  // Che cosa c'è che non va: '' = niente
  function problema() {
    const g = primoGiorno(), m = Number(g.slice(5, 7));
    if (!p.date.includes(g)) return !g ? 'Scegli un giorno.' : g <= oggi() ? 'Scegli un giorno futuro.' : m !== p.r.mese ? p.altroMese : C.problema(p.route, p.D, p.r, g, p.regole.matching) || `Si può arrivare ${periodi(p.date)}.`;
    if (esito && !esito.ok) form.querySelector('.voli').open = true;   // il motivo è scritto lì
    return esito && !esito.ok ? 'Con questi voli il viaggio non funziona: cambiate gli orari, o cancellateli per ora.' : '';
  }

  conta(); rientra();
  if (p.ora?.voli) {
    metti('atterra', p.ora.voli.arrivo?.slice(11) || ''); rientra();
    if (p.ora.voli.rientro) { metti('riparti', p.ora.voli.rientro.slice(0, 10)); metti('decolla', p.ora.voli.rientro.slice(11)); toccato = true; }
  }
  voli(); tra(50);
  return { campo, metti, rientra, voli, problema, avvisa: t => { q('partino').textContent = t; }, leggi: () => ({ start: primoGiorno(), voli: orari() }) };
}

window.Dettagli = { campi, attiva, date };
})();
