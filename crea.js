// Le sei domande e le proposte. La pagina segue l'indirizzo: #1…#6 le domande, #proposte, #viaggio-<id>.
// #mete, #mete-<id> e #scheda-<id> sono per chi sa già dove andare: tutti i posti, i viaggi di un posto, uno di quei viaggi.
// #da-parte sono i viaggi messi da parte con il cuore (salvati.js), #salvato-<id> uno di quelli. #scegli-<…> è l'elenco mandato da un amico, #vedi-<codice> uno di quei viaggi, #voto-<…> la scelta di un amico che torna indietro. #racconto è quello che si è capito di un viaggio raccontato a parole (verifica.js).
// #apri-<id> è un viaggio aperto da una pagina del sito, #apri-<id>.6-8-1-2-3-3 quello mandato da un amico, con le sue risposte. Così il tasto indietro funziona da solo. Le risposte restano su questo telefono.
(function () {
let C;   // componi.js: arriva con la seconda parte dei file (serve, qui sotto)
const A = window.Abbina, V = window.Viaggi, B = window.Database, S = window.Salvati, box = document.getElementById('crea'), K = 'crea-viaggi:risposte', K_CHI = 'crea-viaggi:chi';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const maiu = s => s[0].toUpperCase() + s.slice(1);
const euro = n => n.toLocaleString('it-IT', { useGrouping: 'always', maximumFractionDigits: 0 }) + ' €';
const gradi = n => String(Math.round(n)).replace('-', '−') + '\u00a0°C';
const ore = h => { const m = Math.round(h * 60), o = Math.floor(m / 60), r = m % 60; return [o && o + ' h', r && r + ' min'].filter(Boolean).join(' '); };

const leggi = f => fetch('catalogo/' + f).then(x => { if (!x.ok) throw new Error(f + ' ' + x.status); return x.json(); });
const oggi = () => new Date().toLocaleDateString('sv-SE');   // aaaa-mm-gg, nell'ora del telefono
const scelta = () => A.lascia(cat, r), proponi = () => A.proponi(scelta(), r, mese0());   // scelta: il catalogo senza quello che si è lasciato fuori (r.via)
// "da giugno a settembre", "a maggio e settembre", "da dicembre ad aprile, a settembre e ottobre"; i mesi vanno in tondo: "da novembre a febbraio". Se ne mancano uno o due si dicono quelli: "tutto l'anno tranne aprile"
function neiMesi(L) {
  if (L.length > 9) return ['tutto l\'anno', A.MESI.filter((_, i) => !L.includes(i + 1)).join(' e ')].filter(Boolean).join(' tranne ');
  const a = A.aMese, dopo = m => m % 12 + 1, file = L.filter(m => !L.includes(m === 1 ? 12 : m - 1)).map(m => { const f = [m]; while (L.includes(dopo(f.at(-1)))) f.push(dopo(f.at(-1))); return f; });
  const soli = file.filter(f => f.length < 3).flat();
  return [...file.filter(f => f.length > 2).map(f => `da ${A.MESI[f[0] - 1]} ${a(f.at(-1))}`), ...(soli.length ? [soli.map((m, i) => i ? A.MESI[m - 1] : a(m)).join(', ').replace(/, ([^,]*)$/, ' e $1')] : [])].join(', ');
}
// r: le sei risposte. chi: in quanti e da dove, chiesti dopo la scelta del viaggio
let cat, r = {}, chi = {};
const mesi = {};   // per chi è flessibile: il mese scelto per ogni viaggio
const misura = {};     // «Su misura»: per ogni viaggio cosa piace e le tappe cambiate (scambi.js). Spento in config.js
const cambi = {};      // «Cambia qualcosa»: per ogni viaggio i cambi accettati e quello che si sta guardando (cambia.js). Acceso in config.js
const varianti = {};   // "Altro aeroporto?": la variante scelta per ogni viaggio. Manca = com'è scritto
try { r = JSON.parse(localStorage.getItem(K)) || {}; chi = JSON.parse(localStorage.getItem(K_CHI)) || {}; } catch (e) {}
if (!window.RACCONTA) { delete r.voglie; delete r.cose; }   // i desideri nascono con «Raccontaci il viaggio»: finché è spento non contano, nemmeno se sono rimasti da una prova
let esito = null;   // che cosa ha fatto l'ultima frase di «Che cosa cambieresti?»: vale finché non si cambia altro
const salva = () => { esito = null; try { localStorage.setItem(K, JSON.stringify(r)); } catch (e) {} };

const R = () => cat.regole.matching;
// Il costo delle proposte è per quanti si è, se lo si è detto: da soli o in quattro l'auto e la camera pesano in un altro modo
const contaGente = () => { const c = cat?.regole.matching.costs; if (c) c.people = quanti(); };
const FATICA = ['Per tutti', 'Passeggiate facili', 'Mezza giornata a piedi o in acqua', 'Impegnativo', 'Molto impegnativo'];
const SELVAGGIO = ['Comodo: città e paesi', 'Soprattutto comodo', 'Un po\' e un po\'', 'Soprattutto selvaggio', 'Lontano da tutto'];
const BUDGET = ['Basso', 'Medio', 'Alto'], CLIMA = ['Freddo', 'Mite', 'Caldo'];
// Ogni domanda: chiave, titolo, spiegazione, scelte [valore, nome, dettaglio, nome intero se quello scritto è abbreviato], forma, valori ammessi, riassunto
const domande = () => {
  const [g1, g2] = R().days, [b1, b2] = R().budget_day_eur, [t1, t2] = R().tmax_c;
  return [
    { k: 'mese', t: 'Quando vuoi partire?', p: 'Il mese decide cosa è aperto e cosa è sicuro.', forma: 'quattro', v: [...A.MESI.map((m, i) => [i + 1, maiu(m.slice(0, 3)), '', maiu(m)]), [0, 'Sono flessibile']], s: v => v ? maiu(A.MESI[v - 1]) : 'Mese flessibile' },
    { k: 'giorni', t: 'Quanti giorni hai?', p: 'Conta anche il giorno di arrivo e quello di rientro.', forma: 'quattro', v: Array.from({ length: g2 - g1 + 1 }, (_, i) => [g1 + i, String(g1 + i)]), s: v => v + ' giorni' },
    { k: 'budget', t: 'Quanto vuoi spendere al giorno?', p: 'A persona, senza il volo.', forma: 'una', v: [[0, 'Basso', `fino a ${b1} €`], [1, 'Medio', `da ${b1} a ${b2} €`], [2, 'Alto', `oltre ${b2} €`]], s: v => 'Budget ' + BUDGET[v].toLowerCase() },
    { k: 'clima', t: 'Che clima cerchi?', p: 'Quanto fa caldo di giorno, in media.', forma: 'una', v: [[2, 'Caldo', `da ${t2} °C in su`], [1, 'Mite', `da ${t1} a ${t2} °C`], [0, 'Freddo', `sotto i ${t1} °C`]], s: v => CLIMA[v] },
    { k: 'selvaggio', t: 'Selvaggio o comodo?', p: 'Sposta il cursore.', forma: 'cursore', v: SELVAGGIO.map((n, i) => [i + 1, n]), s: v => SELVAGGIO[v - 1] },
    { k: 'fatica', t: 'Quanta fatica vuoi fare?', p: 'Le tappe più faticose restano fuori, o sono facoltative.', forma: 'una', v: FATICA.map((n, i) => [i + 1, n, `${i + 1} su 5`]), s: v => 'Fatica ' + v + ' su 5' }
  ];
};
let Q;
const valida = q => q.v.some(([v]) => v === r[q.k]);
const mancante = () => Q.findIndex(q => !valida(q));
// Due risposte possono restare aperte, se si arriva da una frase (r.libere, abbina.js). Un viaggio (o) ha le sue, quelle che gli vanno meglio
const aperta = q => A.libere(r).includes(q.k), risposteDate = () => Q.filter(q => !aperta(q)), sue = o => ({ ...A.chiudi(r), ...o.r });

// pagina: "domanda" o "anteprima" hanno la foto fino in cima, sotto la testata; le altre no
function mostra(html, pagina = '') {
  for (const x of ['domanda', 'anteprima']) document.body.classList.toggle(x, x === pagina);
  if (pagina !== 'domanda') Scena.smetti();
  box.innerHTML = html;
  scrollTo(0, 0);
  const h = box.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
  document.title = h.textContent + ' · I Viaggi di Daniele';
}

// I viaggi già creati o aperti su questo telefono. Da tre in su stanno chiusi sotto una riga, finché non si apre; ognuno si toglie con la sua ×
let mieiAperti = null;
const quandoMio = x => x.finito ? 'Non c\'è più' : A.con('dal', V.dati(x).start, { day: 'numeric', month: 'long', year: 'numeric' });
const miei = () => { const L = V.miei(); return L.length ? `<details class="tuoi"${mieiAperti ?? L.length < 3 ? ' open' : ''}><summary><h2>I tuoi viaggi</h2><span>${L.length}</span></summary><ul class="miei">${L.map(x => `<li><a href="?v=${esc(x.id)}"><b>${esc(x.nome)}</b><small>${esc(quandoMio(x))}</small></a><button type="button" data-via-mio="${esc(x.id)}" aria-label="Togli dall'elenco: ${esc(x.nome)}, ${esc(quandoMio(x))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></li>`).join('')}</ul></details>` : ''; };
// Come «Togli» dentro il viaggio (app.js): sparisce da questo telefono con quello che ci si è scritto, e nel database resta
async function toglieMio(b) {
  const id = b.dataset.viaMio, x = V.mio(id), li = b.closest('li'), D = b.closest('details'); if (!x) return void li.remove();
  if (!confirm(`Togliere «${x.nome}» (${quandoMio(x)}) da questo telefono?\n\nSi cancellano anche timbri, giochi, spunte, note, spese e alloggi salvati qui.${x.finito ? ' Non si possono recuperare.' : ' Con il link il viaggio si può riaprire.' + (x.k ? ` Senza il tuo link personale, però, non potrai più ${window.CAMBIA ? 'cambiarlo o ' : ''}cancellarlo per tutti.` : '')}`)) return;
  await V.dimentica(id); const vicina = li.nextElementSibling || li.previousElementSibling; li.remove(); if (!vicina) return void D.remove();
  D.querySelector('summary span').textContent = V.miei().length; vicina.querySelector('button').focus({ preventScroll: true });
}

// ——— domande ———
// Un segno per ogni scelta: gli euro, il tempo che fa, il profilo di una giornata sempre più ripida
const TEMPO = {
  2: '<circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v2.3M12 19.1v2.3M5.4 5.4 7 7M17 17l1.6 1.6M2.6 12h2.3M19.1 12h2.3M5.4 18.6 7 17M17 7l1.6-1.6"/>',
  1: '<path d="M8.2 7.6a3.6 3.6 0 0 1 6.6-.6M10.5 1.9v1.4M4.9 4.3l1 1M16.1 4.3l-1 1M7.3 20.2h9.4a4 4 0 0 0 .5-8 5.4 5.4 0 0 0-10.3 1.3 3.4 3.4 0 0 0 .4 6.7z"/>',
  0: '<path d="M12 2.8v18.4M4 7.4l16 9.2M20 7.4 4 16.6M9.6 4.4 12 6.6l2.4-2.2M9.6 19.6 12 17.4l2.4 2.2M4.2 10.6l3.2-.9-.8-3.2M19.8 13.4l-3.2.9.8 3.2M19.8 10.6l-3.2-.9.8-3.2M4.2 13.4l3.2.9-.8 3.2"/>'
};
const profilo = n => { const y = [.3, .85, .45, 1, .55].map(h => (24 - h * n * 4.2).toFixed(1)); return `<svg class="monte" viewBox="0 0 48 26" aria-hidden="true"><path d="M0 25 8 ${y[0]} 17 ${y[1]} 24 ${y[2]} 34 ${y[3]} 41 ${y[4]} 48 25z"/></svg>`; };
const segno = (k, v) => k === 'budget' ? `<i class="segno">${'€'.repeat(v + 1)}</i>` : k === 'clima' ? `<i class="segno t${v}"><svg viewBox="0 0 24 24" aria-hidden="true">${TEMPO[v]}</svg></i>` : k === 'fatica' ? `<i class="segno">${profilo(v)}</i>` : '';

// Le copertine di tutti i viaggi, ogni volta in un ordine diverso: a caso, anche la prima
let copertine;
const mescola = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
// Prima una foto per paese, poi la seconda di ognuno: a caso e basta, i paesi con tanti viaggi tornerebbero di continuo
const sparse = L => { const n = {}; return L.map(x => [x, n[x.meta] = (n[x.meta] || 0) + 1]).sort((a, b) => a[1] - b[1]).map(x => x[0]); };
// Dietro ogni domanda ci sono i viaggi che vanno ancora bene con le risposte date prima. Dietro all'ultima, quelli che si stanno per proporre
function possibili(i) {
  copertine ||= mescola(cat.destinazioni.flatMap(D => D.routes.map(route => ({ D, route, url: foto({ D }, route.photo), nome: D.dest.name, credito: credito({ D }, route.photo), meta: D.id, letti: letti(route, D), giorni: route.days.length }))));
  const tutti = r.senza ? copertine.filter(x => !A.giorniAuto(x.route)) : copertine, mese = i > 0 && r.mese ? tutti.filter(x => x.route.months.includes(r.mese)) : tutti;
  const giorni = i > 1 ? mese.filter(x => Math.abs(x.route.days.length - r.giorni) <= R().days_shift) : mese;
  const ultimi = i === 5 ? A.proponi(cat, { ...A.chiudi(r, 'fatica'), fatica: 5 }, mese0()).map(o => copertine.find(x => x.route.id === o.id)) : [];
  return [ultimi, giorni, mese, tutti, copertine].find(L => L.length);
}
// Il cursore cambia la foto: un viaggio selvaggio quanto si è scelto, se si può nel mese giusto
const quanto = v => { const d = x => Math.abs(x.route.wild - v), L = possibili(1); return [...L, ...copertine].reduce((a, x) => d(x) < d(a) ? x : a); };

const NIENTE = 'Ancora nessun viaggio';
function domanda(i) {
  const q = Q[i], date = { ...Object.fromEntries(Q.filter((x, j) => j !== i && valida(x) && !aperta(x)).map(x => [x.k, r[x.k]])), senza: r.senza };
  // Con le altre risposte già date, queste non danno ancora un viaggio: si dice prima, e si possono toccare lo stesso
  const vuote = new Set(q.v.map(([v]) => v).filter(v => !A.esce(cat, { ...date, [q.k]: v }))), no = v => vuote.has(v);
  // Se non ne dà nessuna, la colpa è delle altre risposte: segnarle tutte non aiuta a scegliere
  const chiuso = vuote.size === q.v.length; if (chiuso) vuote.clear();
  const ora = aperta(q) ? undefined : r[q.k], mezzo = ora || [3, 4, 2, 5, 1].find(v => !no(v)) || 3;
  const scelte = q.forma === 'cursore'
    ? `<div class="cursore"><output id="cval">${esc(SELVAGGIO[mezzo - 1])}</output>${vuote.size ? '<p class="cno"></p>' : ''}<input type="range" min="1" max="5" step="1" value="${mezzo}" aria-label="Da comodo a selvaggio"><div class="estremi" aria-hidden="true"><span>Comodo</span><span>Selvaggio</span></div></div><button class="btn wide" type="button" data-avanti>Avanti</button>`
    : `<div class="scelte ${q.forma}">${q.v.map(([v, n, d, intero], j) => `<button type="button"${intero || q.forma === 'quattro' && no(v) ? ` aria-label="${esc(intero || n)}${no(v) ? ': ' + NIENTE.toLowerCase() : ''}"` : ''} style="--n:${j}" class="${[q.k === 'mese' && !v && 'largo', no(v) && 'niente'].filter(Boolean).join(' ')}" data-v="${v}" aria-pressed="${v === ora}">${segno(q.k, v)}<b>${esc(n)}${no(v) && q.forma === 'una' ? `<small>${NIENTE}</small>` : ''}</b>${d ? `<small>${esc(d)}</small>` : ''}</button>`).join('')}</div>${vuote.size && q.forma === 'quattro' ? '<p class="small mute legenda">Tratteggiati: ancora nessun viaggio con le altre risposte.</p>' : ''}`;
  // Il titolo della prima pagina (INIZIO) sta in loader.js, che lo fa vedere prima ancora che arrivi questo file. La prima pagina chiede una cosa sola, "che viaggio vuoi fare?": si racconta, oppure si comincia dalla prima domanda, che allora sta sotto al riquadro
  const inizio = !i && mancante() >= 0 && window.RACCONTA && window.Verifica, quale = `<p class="quale" id="quale">Domanda ${i + 1} di ${Q.length}</p>`;
  mostra(`<div class="testa"><div class="scritta">
      ${inizio ? window.INIZIO
        : `${i || valida(q) ? '' : '<p class="intro">Sei domande, e ti proponiamo fino a cinque viaggi già pronti, giorno per giorno.</p>'}${quale}<h2 aria-describedby="quale spiega">${esc(q.t)}</h2><p id="spiega">${esc(q.p)}</p>`}</div></div>
    <div class="foglio">${inizio ? `${Verifica.box()}<div class="prima">${quale}<h3>${esc(q.t)}</h3><p class="mute small">${esc(q.p)}</p></div>` : ''}${scelte}${chiuso ? '<p class="small mute legenda">Con le altre risposte non c\'è ancora un viaggio: poi ti diciamo che cosa cambiare.</p>' : ''}${r.senza ? '<p class="small mute legenda">Cerchi solo viaggi senza auto.</p>' : ''}
      ${i || mancante() < 0 ? `<div class="row piede">${i ? `<a class="btn ghost" href="#${i}">Indietro</a>` : ''}${mancante() < 0 ? '<a class="btn ghost" href="#proposte">Torna alle proposte</a>' : ''}</div>` : ''}
      ${i ? '' : daParteHTML() + '<p class="mete"><b>Sai già dove andare?</b> <a class="btn sec" href="#mete">Tutte le mete</a></p><p class="small mute esempio">Vuoi vedere prima un esempio? <a href="?t=albania-sud">Apri l\'Albania del Sud</a> · <a href="?privacy">Privacy</a></p>' + miei()}
      <p class="credit" data-credito></p></div>`, 'domanda');
  box.querySelector('.testa').prepend(Scena.el);
  const range = box.querySelector('input[type=range]');
  if (!range) return Scena.gira(sparse(possibili(i)));
  Scena.smetti();
  const segui = () => { range.style.setProperty('--p', (range.value - 1) * 25 + '%'); Scena.metti(quanto(Number(range.value))); };
  const dice = () => { const v = Number(range.value), n = SELVAGGIO[v - 1], c = box.querySelector('.cno'); box.querySelector('#cval').textContent = n; if (c) c.textContent = no(v) ? NIENTE : ''; range.setAttribute('aria-valuetext', n + (no(v) ? ': ' + NIENTE.toLowerCase() : '')); segui(); };
  range.oninput = dice; dice();
  for (const [v] of q.v) new Image().src = quanto(v).url;   // pronte, così seguono il dito
}
function rispondi(v) {
  const i = Number(location.hash.slice(1) || 1) - 1, completa = mancante() < 0;
  r = { ...A.chiudi(r, Q[i].k), [Q[i].k]: v }; prima = null; salva();
  const m = mancante();
  // Chi sta cambiando una risposta torna subito alle proposte
  location.hash = completa || m < 0 ? 'proposte' : m + 1;
}

// ——— proposte ———
const foto = (o, k, piccola) => Foto.url(o.D.id, k, piccola);
const credito = (o, k) => { const f = o.D.photos[k]; return `Foto: <a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.author)}</a> · <a href="${esc(f.licence_url)}" target="_blank" rel="noopener">${esc(f.licence)}</a>`; };
const nomi = bb => bb.map(b => b.name).join(', ');
// Sotto i giorni un autore si nomina una volta sola, con i giorni delle sue foto: ogni numero porta alla sua. figure: la foto di ogni giorno, o niente
function creditiGiorni(o, figure) {
  const G = new Map();
  figure.forEach((k, i) => { if (!k) return; const f = o.D.photos[k], c = f.author + '|' + f.licence; (G.get(c) || G.set(c, []).get(c)).push({ k, f, g: i + 1 }); });
  const a = (url, testo, nome) => `<a href="${esc(url)}" target="_blank" rel="noopener"${nome ? ` aria-label="${esc(nome)}"` : ''}>${esc(testo)}</a>`;
  return [...G.values()].map(L => {
    const { f } = L[0];
    if (new Set(L.map(x => x.k)).size === 1) return credito(o, L[0].k).replace('Foto: ', '');
    return `${esc(f.author)} (giorni ${L.map(x => a(x.f.url, x.g, `Foto del giorno ${x.g}, di ${f.author}`)).join(', ')}) · ${a(f.licence_url, f.licence)}`;
  }).join('; ');
}

// Quello che ha un biglietto ma non ancora un prezzo: non è un guaio, è una cosa che nel conto non c'è
function nonContati(o) {
  const L = o.senzaPrezzo.map(b => b.name), P = o.passaggiSenzaPrezzo.length ? A.conRitorno(o.D, o.passaggiSenzaPrezzo, o.passaggiSenzaPrezzo.map(x => A.nomePassaggio(o.D, x))) : [];
  return L.length + P.length ? `Non contato nel prezzo: ${[...L, ...P].join(', ')}.` : '';
}
const BREVI = 3;   // quante cose da sapere sulla stagione si leggono senza aprire: alcuni viaggi ne hanno tredici, e il modulo sta sotto
// Di quanto si supera il budget: cinque euro e cinquanta non sono la stessa notizia
const oltre = o => { const x = Math.round(o.alGiorno - R().budget_day_eur[r.budget]); return x > 0 ? `circa ${euro(x)} al giorno` : ''; };
function avvisi(o) {
  const L = [], n = o.route.days.length;
  if (o.scarto) L.push(`${Math.abs(o.scarto) === 1 ? 'Un giorno' : `${['', '', 'Due', 'Tre'][Math.abs(o.scarto)] || Math.abs(o.scarto)} giorni`} ${o.scarto > 0 ? 'in più' : 'in meno'} di quanto hai chiesto.`);
  const ore = Math.floor(A.oreVolo(o.D)); if (ore >= 6) L.push(`Almeno ${ore} ore di volo, scali esclusi${o.costo?.persona <= 600 ? ': può costare più del viaggio' : ''}.`);
  if (o.dClima) L.push(`Il clima è ${CLIMA[o.clima].toLowerCase()}, non ${CLIMA[r.clima].toLowerCase()}: ${A.aMese(o.mese)} la massima media è ${gradi(o.tmax)}.`);
  else if (o.moltoCaldo) L.push(`${maiu(A.aMese(o.mese))} fa molto caldo.`);
  // "Circa 80 €" con un budget fino a 80 €: è il resto, senza prezzo, che lo porta oltre
  if (o.dBudget > 0) L.push(o.costo && o.alGiorno <= R().budget_day_eur[r.budget] ? 'È al limite del budget che hai scelto, e qualcosa non ha ancora un prezzo: può superarlo.' : `Costa ${oltre(o)} più del budget che hai scelto.`);
  if (o.dBudget == null) L.push('Costo al giorno ancora da calcolare: può superare il tuo budget.');
  for (const [perche, testo] of [['fatica', 'Tolto perché troppo faticoso'], ['mese', `Non disponibile ${A.aMese(o.mese)}`]]) {
    const t = o.tolte.filter(x => x.perche === perche).map(x => x.b); if (t.length) L.push(`${testo}: ${nomi(t)}.`);
  }
  const dure = o.facoltative.filter(b => b.difficulty > sue(o).fatica);
  if (dure.length) L.push(`Più faticoso ${A.libere(r).includes('fatica') ? 'del resto' : 'di quanto hai chiesto'}, ma facoltativo e con un'alternativa: ${nomi(dure)}.`);
  if (o.route.vehicle === '4x4') L.push('Qualcuno deve saper guidare un 4x4 su piste e guadi.');
  if (o.passaggi.some(x => x.l.overnight)) L.push('Almeno una notte si passa in viaggio.');
  if (o.oltre) L.push(o.oltre === 1 ? o.passaggi.length ? 'Un giorno ha più viaggio del solito.' : 'Un giorno ha più guida del solito.' : `${o.oltre} giorni hanno più ${o.passaggi.length ? 'viaggio' : 'guida'} del solito.`);
  return L;
}
function perche(o) {
  const L = [];
  if (o.mesi) L.push(o.mesi.length === 1 ? `Va bene solo ${neiMesi(o.mesi)}` : `Va bene ${neiMesi(o.mesi)}`);
  if (!o.dClima) L.push(`Clima ${CLIMA[o.clima].toLowerCase()}: ${A.aMese(o.mese)} la massima media è ${gradi(o.tmax)}`);
  if (o.dBudget != null && o.dBudget <= 0) L.push(o.dBudget ? 'Sotto il tuo budget' : 'Nel tuo budget');   // quanto costa è già scritto sopra, nelle caselle e nel totale
  if (A.libere(r).includes('selvaggio')) L.push(`Selvaggio o comodo: ${SELVAGGIO[o.route.wild - 1].replace('Comodo: ', '').toLowerCase()}`);
  else if (Math.abs(o.route.wild - r.selvaggio) <= 1) L.push(`${SELVAGGIO[o.route.wild - 1]}: vicino a quello che cerchi`);
  return L;
}
// I desideri (r.voglie, abbina.js) su una scheda: perché va bene, o che cosa non c'è. Solo quello che dice il catalogo, contato: niente aggettivi. Per la guida, un viaggio senza auto lo dice già da sé (mezzo)
const DESIDERI = { mare: ['con il mare', 'giornata di mare o spiaggia'], natura: ['con natura e panorami', 'giornata di natura'], citta: ['con città, paesi o storia', 'giornata di città o storia'], cammini: ['con una camminata', 'camminata lunga in programma'],
  // Questi guardano di che cosa parla la tappa, e un luogo ha una categoria sola: di un viaggio che non ne ha si dice che manca una tappa dedicata, non che non c'è niente
  monti: ['con montagne o vulcani'], acqua: ['con laghi o cascate'], animali: ['con gli animali'], barca: ['con una gita in barca'], paesi: ['con paesini o mercati'], antico: ['con templi, castelli o rovine'], musei: ['con un museo'], terme: ['alle terme'] };
function desiderio(o, k) {
  const x = A.voglia(o, k), n = x.giorni;
  if (k === 'guida') { const h = Math.round(x.ore * 4) / 4; return !x.ore ? '' : `${x.ha ? 'Si guida poco' : 'Si guida'}: in media ${h < .25 ? 'meno di 15 min' : 'circa ' + ore(h)} al giorno`; }
  if (k === 'alberghi') { const g = o.route.days.length; return !x.cambi ? 'Si dorme sempre nello stesso letto' : x.cambi === 1 ? 'Un solo cambio d\'albergo' : `${x.ha ? 'Pochi cambi d\'albergo:' : 'Si cambia albergo'} ${x.cambi}${x.ha ? '' : ' volte'} in ${g} giorni`; }
  if (k === 'bambini') { const h = Math.round(x.ore * 4) / 4, L = [!x.ore ? 'non si guida' : x.poca ? 'si guida poco' : x.ore == null ? '' : `si guida circa ${ore(h)} al giorno`, x.cambi ? `${x.cambi === 1 ? 'un cambio' : x.cambi + ' cambi'} d'albergo` : 'sempre lo stesso letto', `fatica ${x.fatica}\u00a0su\u00a05`, `un volo di almeno ${Math.floor(x.volo)} ore`]; return `Con i bambini: ${A.elenco(L.filter((t, i) => t && (x.ha && i < 2 || !x.ha && [!x.poca, !x.pochi, x.fatica > 2, x.volo >= 6][i])))}`; }
  if (k === 'volo') return !x.ore || x.ore >= 6 ? '' : `${x.ha ? 'Volo corto' : 'Il volo è più lungo'}: da Roma almeno ${ore(Math.round(x.ore * 2) / 2)}, scali esclusi`;   // da sei ore in su lo dice già la scheda
  if (k === 'auto') return !n ? '' : `Si viaggia in auto${n < o.route.days.length ? ` per ${n === 1 ? 'un giorno' : n + ' giorni'} su ${o.route.days.length}` : ' tutti i giorni'}`;
  if (!n) return DESIDERI[k][1] ? 'Nessuna ' + DESIDERI[k][1] : `Nessuna tappa dedicata per «${A.VOGLIE[k]}»`;
  const nome = b => b.name.split(/, | \/ /)[0] + (k === 'cammini' && b.walk?.km ? ` (${b.walk.km.toLocaleString('it-IT')} km)` : ''), L = ['natura', 'citta'].includes(k) ? [] : x.luoghi.map(nome);
  return `${['', 'Un giorno', 'Due giorni', 'Tre giorni', 'Quattro giorni', 'Cinque giorni', 'Sei giorni', 'Sette giorni', 'Otto giorni', 'Nove giorni', 'Dieci giorni'][n] || n + ' giorni'} ${DESIDERI[k][0]}${L.length ? `: ${L.slice(0, 2).join(', ')}${L.length > 2 ? ' e altro' : ''}` : ''}`;
}
// Una cosa nominata («balene», «il deserto»): in quali tappe, e se sono facoltative. Il desiderio largo da cui viene («animali») non si ripete
const laCosa = (o, k) => { const { ha, luoghi: L, facoltativa } = A.cosa(o, k); return !ha ? `Nessuna tappa per «${A.COSE[k].n}»` : `${A.COSE[k].n}: ${L.slice(0, 2).map(b => b.name.split(/, | \/ /)[0]).join(', ')}${L.length > 2 ? ' e altro' : ''}${facoltativa ? L.length > 1 ? ' (tappe facoltative)' : ' (tappa facoltativa)' : ''}`; };
const desideri = (o, ha) => { const K = A.cose(r).filter(k => A.cosa(o, k).ha === ha); return [...K.map(k => laCosa(o, k)), ...A.voglie(r).filter(k => A.voglia(o, k).ha === ha && !A.cose(r).some(c => A.COSE[c].largo === k && (!ha || K.includes(c)))).map(k => desiderio(o, k))].filter(Boolean); };
const conosciuti = o => `<p class="small mute">${esc(A.conosciuti(o.days.flatMap(d => d.tappe.map(t => t.b))))}</p>`;
// D'inverno al nord il sole resta su poco o non sorge: si dice prima di scegliere. Vale il posto, tra quelli dove si dorme, che a metà mese ne ha meno; sotto le 8 ore
function pocoSole(o, D, mese) {
  const anno = new Date().getFullYear() + 1, fine = new Date(Date.UTC(anno, mese, 0)).getUTCDate();
  const ore = (b, g) => { const s = Voli.sole(D.dest, `${anno}-${String(mese).padStart(2, '0')}-${String(g).padStart(2, '0')}`, b.ll); return s.tramonto === Infinity ? 24 : (s.tramonto - s.alba) / 60; };
  const b = o.days.map(d => D.bases[d.base]).filter(Boolean).sort((x, y) => ore(x, 15) - ore(y, 15))[0];
  if (!b || ore(b, 15) >= 8) return null;
  const L = [1, 15, fine].map(g => ore(b, g)), min = Math.min(...L), max = Math.max(...L), n = Math.round, quante = h => n(h) === 1 ? 'un\'ora' : `${n(h)} ore`;
  const dove = `${maiu(A.aMese(mese))} ${A.prepA(b.name)} ${b.name}`;
  if (max < .5) return `${dove} il sole ${max ? 'sorge appena' : 'non sorge'}: c'è soprattutto una luce azzurra per qualche ora intorno a mezzogiorno.`;
  if (min < .5) return `${dove} c'è poco sole: certi giorni non sorge, negli altri resta su al massimo circa ${quante(max)}.`;
  return `${dove} c'è poco sole: ${n(min) === n(max) ? `circa ${quante(max)}` : `tra ${n(min) === 1 ? 'un\'ora' : n(min)} e ${quante(max)}`} al giorno.`;
}
// Quello che il catalogo scrive solo per certi mesi (neve sui passi, uragani, sentieri chiusi): si legge già qui, non solo a viaggio creato. Sta sotto i giorni, sempre aperto; in alto lo dice una riga che ci porta
// Che cosa dicono dei bambini i luoghi di questo viaggio: avvisi e limiti d'età prima, poi dove stanno bene, in fondo i prezzi. Si citano le frasi del catalogo, senza aggiungere giudizi
const nomeFrase = (L, c) => L.length ? `<ul class="${c}">${L.map(([n, t]) => `<li><b>${esc(n)}:</b> ${esc(t)}</li>`).join('')}</ul>` : '';
// Aprendo un viaggio dalle mete o dai messi da parte r sono le risposte di quel viaggio: quelle di chi guarda sono in vere
const conPiccoli = () => [r, vere].some(x => x && A.voglie(x).includes('bambini'));
const perBambini = o => A.diBambini(o.days.flatMap(d => d.tappe.map(({ b }) => ({ id: b.id, n: b.name, avv: b.warning, altro: [b.text, b.cost_note] }))));
const stagione = (o, D, route, mese) => { const come = { mesi: new Set([mese]), dentro: new Set(o.days.flatMap(d => d.tappe.map(t => t.b.id))), auto: A.giorniAuto(route) > 0 }; return D.dest.good_to_know.filter(g => g.months.length < 12 && C.vale(g, come)); };
// Senza il costo restano due caselle: che manca lo dice l'avviso
const fatti = o => `<div class="facts${o.alGiorno == null ? ' f2' : ''}"><div><small>Durata</small><b>${o.route.days.length} giorni</b></div>${o.alGiorno == null ? '' : `<div><small>Stima al giorno</small><b>~${euro(o.alGiorno)}</b>${(L => L.length ? `<span>+ ${esc(L.length > 1 ? 'altro' : L[0])}</span>` : '')(fuoriConto(o))}</div>`}<div><small>Fatica</small><b>${o.fatica} su 5</b></div></div>`;
// Serve qualcuno che guidi? Si dice su ogni viaggio, prima di aprirlo
const TRENO = '<path d="M7 4h10c1.4 0 2 .8 2 2v8.5c0 1.4-1 2.5-2.5 2.5h-9C6 17 5 15.9 5 14.5V6c0-1.2.6-2 2-2zM5 11h14M12 4v7M8.5 17l-2 3M15.5 17l2 3M8.3 14.2h.1M15.6 14.2h.1"/>';
const AUTOBUS = '<path d="M5 17V6.5C5 4.6 8 4 12 4s7 .6 7 2.5V17zM5 12h14M8 17v2.5M16 17v2.5M8.3 14.6h.1M15.6 14.6h.1"/>', AUTO = '<path d="M4 17v-4.2l2-5.3C6.3 6.6 7 6 8 6h8c1 0 1.7.6 2 1.5l2 5.3V17zM4.2 12.5h15.6M6.5 17v2M17.5 17v2M7.5 14.8h.1M16.4 14.8h.1"/>';
function mezzo({ route }) {
  const n = A.giorniAuto(route), v = route.vehicle;
  const t = n ? v === '4x4' ? 'Serve un 4x4 a noleggio' : 'Serve un\'auto a noleggio' + (v === 'car' ? '' : n === 1 ? ' per un giorno' : ` per ${n} giorni`) : v === 'guided' ? 'Con guida o autista: non serve guidare' : 'Senza auto: non serve guidare';
  return `<p class="mezzo"><svg viewBox="0 0 24 24" aria-hidden="true">${n ? AUTO : AUTOBUS}</svg>${t}</p>`;
}
// Il totale sotto al costo al giorno. Il conto è per quanti dice regole.json: quanti si è davvero si chiede nell'anteprima, e lì il totale si rifà
const IN = n => n === 1 ? 'viaggiando da soli' : 'viaggiando in ' + (['', 'uno', 'due', 'tre', 'quattro'][n] || n);
// Quello che nel costo non c'è perché manca il prezzo, in due parole accanto al numero: "2 trasferimenti", "una visita". Per esteso, con i giorni, nella pagina del viaggio (Componi.costo)
const CORSE = { train: ['un treno', 'treni'], bus: ['un autobus', 'autobus'], ferry: ['un traghetto', 'traghetti'], boat: ['un battello', 'battelli'], flight: ['un volo interno', 'voli interni'], transfer: ['un trasferimento', 'trasferimenti'], cable_car: ['una funivia', 'funivie'] };
function fuoriConto(o) {
  if (!o.costo) return [];
  const n = {}; for (const x of o.passaggiSenzaPrezzo) n[x.l.by] = (n[x.l.by] || 0) + 1;
  const L = Object.entries(n).map(([by, q]) => q === 1 ? CORSE[by][0] : q + ' ' + CORSE[by][1]), v = o.senzaPrezzo.length;
  return v ? [...L, v === 1 ? 'una visita' : v + ' visite'] : L;
}
const totale = o => !o.costo ? '' : `<p class="totale"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h14.5c.8 0 1.5.7 1.5 1.5v9c0 .8-.7 1.5-1.5 1.5h-13C4.7 19.5 4 18.8 4 18zM4 7.5c0-1.4.9-2.1 2-2.3L16.5 4v3.5M16 13.5h.1"/></svg><span>In tutto ~${euro(o.costo.persona)} a testa <small>Una stima ${IN(o.costo.persone)}, senza ${A.elenco(['il volo', ...fuoriConto(o)])}</small></span></p>`;
// Ingressi e attività: con e senza le facoltative, che nel costo al giorno sono contate
function ingressi(o) {
  const extra = o.facoltative.reduce((s, b) => s + (b.cost_eur || 0), 0); if (!o.ingressi && !extra) return '';
  return `<p class="small mute">${o.ingressi ? `Ingressi e attività con prezzo noto: circa ${euro(o.ingressi)} a persona in tutto${extra ? `, ${euro(o.ingressi + extra)} se fate anche le facoltative` : ''}.` : `Attività con prezzo noto: solo quelle facoltative, circa ${euro(extra)} a persona in tutto.`}</p>`;
}
const lista = (L, c) => L.length ? `<ul class="${c}">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
// subito: la foto in cima alla pagina passa davanti alle altre; quelle più in basso aspettano
const testata = (o, tag, subito) => `<img src="${foto(o, o.route.photo)}" alt="" ${subito ? 'fetchpriority="high"' : 'loading="lazy"'}><div class="ptx"><span class="hand">${esc(o.D.dest.name)}</span><${tag}>${esc(o.route.name)}</${tag}></div>`;

// Dove si dorme, in ordine: [{ ll, n, nome }]. Il viaggio intero ha i giorni, il sommario i letti già contati (build.ps1)
const letti = (route, D) => A.letti(route).map(([b, n]) => { const x = D.sleep?.[b] || [D.bases[b].name, ...D.bases[b].ll]; return { nome: x[0], ll: [x[1], x[2]], n }; });
// Quanti giorni, in quanti posti si dorme e quali: con la foto è quello che distingue un viaggio dall'altro. Senza il disegno dei puntini uniti: da solo non si capiva
function strada(o) {
  const L = letti(o.route, o.D), N = [...new Set(L.map(x => x.nome))], g = o.route.days.length; if (!L.length) return '';
  return `<div class="percorso"><p><b>${g} giorni, ${N.length === 1 ? 'sempre lo stesso letto' : `${N.length} posti dove dormire`}</b><small>${esc(N.length > 5 ? `${N.slice(0, 4).join(', ')} e altri ${N.length - 4}` : A.elenco(N))}</small></p></div>`;
}
// Senza auto, con che cosa ci si muove: chi cerca un viaggio in treno lo legge qui
const CON = { train: 'treno', bus: 'autobus', ferry: 'traghetto', boat: 'battello', cable_car: 'funivia', flight: 'volo interno', transfer: 'trasferimento' };
const conChe = o => { const L = Object.keys(CON).filter(k => o.passaggi.some(x => x.l.by === k)).map(k => CON[k]); return L.length ? 'in ' + A.elenco(L.slice(0, 2)) : o.route.vehicle === 'guided' ? 'con guida o autista' : 'non serve guidare'; };
// Le quattro cose che si guardano per scegliere, sempre nello stesso posto
function quattro(o) {
  const n = A.giorniAuto(o.route), s = (d, b, t) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg><span><b>${b}</b><small>${t}</small></span></li>`, manca = fuoriConto(o);
  return `<ul class="fatti4">${s('<path d="M4 7.5h14.5c.8 0 1.5.7 1.5 1.5v9c0 .8-.7 1.5-1.5 1.5h-13C4.7 19.5 4 18.8 4 18zM4 7.5c0-1.4.9-2.1 2-2.3L16.5 4v3.5M16 13.5h.1"/>', o.costo ? `~${euro(o.costo.persona)} a testa` : 'Costo da calcolare', o.costo ? esc(`${IN(o.costo.persone).replace('viaggiando ', '')}, senza ${A.elenco(['il volo', ...manca])}`) : 'manca qualche prezzo')}${s(n ? AUTO : o.passaggi.some(x => x.l.by === 'train') ? TRENO : AUTOBUS, n ? o.route.vehicle === '4x4' ? 'Serve un 4x4' : 'Serve l\'auto' : 'Senza auto', n ? o.route.vehicle !== 'car' && o.route.vehicle !== '4x4' ? `per ${n === 1 ? 'un giorno' : n + ' giorni'}` : 'a noleggio' : conChe(o))}${o.tmax == null ? '' : s('<path d="M10 13.5V5.5a2 2 0 0 1 4 0v8a4 4 0 1 1-4 0zM12 9v8"/>', gradi(o.tmax) + ' di giorno', esc(A.aMese(o.mese)))}${s('<path d="m3.5 18.5 5.5-9 3.5 5.5 2.5-4 5.5 7.5z"/>', `Fatica ${o.fatica}\u00a0su\u00a05`, ['quasi niente', 'passeggiate', 'si cammina', 'impegnativo', 'molto duro'][o.fatica - 1])}</ul>`;
}

// primo: il viaggio con più punti degli altri, quando ce n'è più d'uno. Sulla scheda resta quello in cui i viaggi sono diversi: che il clima e il budget vanno bene lo dice già il titolo della pagina
const scheda = (o, primo, noti, subito) => `<article class="prop corta"><a class="pfoto" href="#viaggio-${esc(o.id)}">${testata(o, 'h3', subito)}${primo ? `<span class="primo">${r.chiesti?.includes(o.D.id) ? 'Il posto che hai nominato' : 'Il più adatto a te'}</span>` : ''}</a>${cuore(S.codice({ id: o.id, r: { ...sue(o), mese: o.mese } }), o.route.name)}
  <div class="sotto">${strada(o)}${quattro(o)}${lista([...desideri(o, true), ...(o.mesi ? perche(o).slice(0, 1) : [])], 'si')}${lista([...desideri(o, false).map(x => x + '.'), ...avvisi(o)], 'attenti')}${noti ? conosciuti(o) : ''}
  <a class="btn sec wide" href="#viaggio-${esc(o.id)}">Vedi i giorni</a><p class="credit">${credito(o, o.route.photo)}</p></div></article>`;

const riassunto = () => `<div class="chips wrap risposte" role="group" aria-label="Le tue risposte: tocca per cambiarle">${Q.map((q, i) => aperta(q) ? '' : `<button type="button" data-vai="${i + 1}">${esc(q.s(r[q.k]))}</button>`).join('')}${r.dove?.ids ? `<button type="button" data-ovunque aria-label="Solo ${esc(r.dove.nome)}. Tocca per cercare ovunque">Solo ${esc(r.dove.nome)} <span aria-hidden="true">×</span></button>` : ''}</div>`;
// Le risposte ancora aperte: si danno quando si vuole, dalla loro domanda, e le proposte si rifanno
const precisa = () => { const L = Q.filter(aperta); return L.length ? `<div class="precisa"><p><b>Sono le prime proposte.</b> Con ${L.length === 1 ? 'un\'altra risposta' : 'altre due risposte'} possono cambiare.</p><div class="row">${L.map(q => `<a class="btn sec" href="#${Q.indexOf(q) + 1}">${q.k === 'fatica' ? 'Quanta fatica?' : esc(q.t)}</a>`).join('')}</div></div>` : ''; };

// "Solo viaggi senza auto": non è una settima domanda, si accende guardando le proposte. Chi l'ha acceso vede quanti viaggi ci sarebbero se qualcuno guidasse
function interruttore(quanti) {
  const n = r.senza ? A.proponi(scelta(), { ...r, senza: false }, mese0()).length : 0;
  return `<button class="solo" type="button" role="switch" aria-checked="${!!r.senza}" data-senza><span><b>Solo viaggi senza auto</b><small>${n > quanti ? `Se qualcuno guida, ${n === 1 ? 'ce n\'è uno adatto' : `ce ne sono ${n} adatti`} a te` : 'Per chi non guida'}</small></span><i aria-hidden="true"></i></button>`;
}
// «Che cosa ti piace?»: neanche questa è una domanda. Si tocca e si ritocca qui, che i desideri vengano da una frase o no. Quello che nessuno dei viaggi ha si dice, con il viaggio che ce l'ha se è fra quelli adatti. P vuoto: non c'è nessun viaggio, e non si dice altro
function gusti(P) {
  const V = A.voglie(r), no = P.length && V.length ? A.senzaVoglia(scelta(), r, mese0(), P).filter(x => !A.cose(r).some(c => A.COSE[c].largo === x.k)) : [], uno = P.length === 1;
  const ma = o => { const L = [o.scarto && `dura ${o.route.days.length} giorni`, o.dBudget > 0 && `costa ${oltre(o)} più del budget che hai scelto`.replace('  ', ' '), o.dClima && `ha un clima ${CLIMA[o.clima].toLowerCase()}`].filter(Boolean); return L.length ? ', ma ' + A.elenco(L) : ''; };
  const link = o => `<a href="#viaggio-${esc(o.id)}">${esc(o.route.name)}</a>${esc(ma(o))}.`;
  const manca = ({ k, o }) => k === 'bambini' ? `${uno ? 'Questo viaggio chiede' : 'Questi viaggi chiedono tutti'} qualcosa in più ai bambini: strada, cambi d'albergo, cammino o un volo lungo.${o ? ' È più leggero ' + link(o) : ''}` : k === 'volo' ? `${uno ? 'Questo viaggio non ha' : 'Nessuno di questi viaggi ha'} un volo corto.${o ? ' Il volo è corto per ' + link(o) : ''}` : k === 'auto' ? `${uno ? 'Questo viaggio non è' : 'Nessuno di questi viaggi è'} soprattutto in auto.${o ? ' Lo è ' + link(o) : ''}` : k === 'alberghi' ? `In ${uno ? 'questo viaggio' : 'tutti questi viaggi'} si cambia albergo spesso.${o ? ' Si cambia meno in ' + link(o) : ''}` : k !== 'guida' && !DESIDERI[k][1] ? o ? `«${A.VOGLIE[k]}»: ${uno ? 'questo viaggio non ha' : 'nessuno di questi viaggi ha'} una tappa dedicata. Ce l'ha ${link(o)}` : `«${A.VOGLIE[k]}»: fra i viaggi adatti alle tue risposte nessuno ha una tappa dedicata.` : k === 'guida' ? `In ${uno ? 'questo viaggio' : 'tutti questi viaggi'} si guida in media più di un'ora e mezza al giorno.${o ? ' Si guida meno in ' + link(o) : ''}`
    : o ? `${uno ? 'Questo viaggio non ha' : 'Nessuno di questi viaggi ha'} una ${DESIDERI[k][1]}. Ce l'ha ${link(o)}` : `Fra i viaggi adatti alle tue risposte nessuno ha una ${DESIDERI[k][1]}.`;
  // Il primo viaggio rispetta di più budget e clima, ma di quello che si è chiesto non ha niente: si dice subito quale altro della pagina ce l'ha
  const altrove = () => {
    const ha = o => V.filter(k => A.voglia(o, k).ha), o = V.length && P.length > 1 && !ha(P[0]).length && P.reduce((a, b) => ha(b).length > ha(a).length ? b : a); if (!o || o === P[0]) return '';
    if (ha(o).join() === 'bambini') return `<p class="small nota">Il più leggero per i bambini è ${link(o)}</p>`;
    return `<p class="small nota">Per ${esc(A.elenco(ha(o).map(k => `«${A.VOGLIE[k]}»`)))} guarda ${link(o)}</p>`;
  };
  // Una cosa nominata che nessuna proposta ha: il viaggio più vicino che ce l'ha, con quello che cambia
  const lontane = gia => A.cose(r).filter(k => !P.some(o => A.cosa(o, k).ha)).slice(0, 2).map(k => {
    if (gia.some(o => A.cosa(o, k).ha)) return '';
    const x = A.quasi(A.solo(scelta(), [k]), { ...r, cose: [k] }, mese0()).find(y => A.cosa(y.o, k).ha), n = esc(A.COSE[k].n); if (x) gia.push(x.o);
    return x ? `<section class="nominato"><h3 class="vicini">Il più vicino a quello che hai scritto</h3><p class="small mute">Con le tue risposte nessun viaggio ha una tappa per «${n}». C'è questo, se cambi ${Object.keys(x.cambi).length === 1 ? 'una risposta' : 'qualche risposta'}.</p><div class="proposte">${vicino(x)}</div></section>` : `<p class="small nota">«${n}»: nessun viaggio vicino alle tue risposte ha una tappa dedicata.</p>`;
  }).join('');
  // La frase nominava un posto, o una cosa che c'è solo lì (l'aurora boreale): se nessuna proposta ci va, si ricorda dov'è
  const detti = () => {
    const L = (Array.isArray(r.detti) ? r.detti : []).map(id => cat.destinazioni.find(D => D.id === id)).filter(D => D && !P.some(o => o.D === D)), va = D => D.routes.filter(x => !r.mese || x.months.includes(r.mese)).length; if (!L.length) return lontane([]);
    // Chi lo voleva davvero vede subito il suo viaggio più vicino, con quello che cambia: «Giappone, 10 giorni» quando ne abbiamo uno di 8
    const quasi = L.filter(D => r.chiesti?.includes(D.id)).slice(0, 2).map(D => ({ D, x: A.quasi({ ...cat, destinazioni: [D] }, r, mese0())[0] })).filter(y => y.x), altri = L.filter(D => !quasi.some(y => y.D === D)), nome = D => esc(D.dest.name);
    const carte = lontane(quasi.map(y => y.x.o)) + quasi.map(({ D, x }) => `<section class="nominato"><h3 class="vicini">Il più vicino a quello che hai scritto</h3><p class="small mute">Con le tue risposte, per «${nome(D)}» non c'è un viaggio pronto. C'è questo, se cambi ${Object.keys(x.cambi).length === 1 ? 'una risposta' : 'qualche risposta'}.</p><div class="proposte">${vicino(x)}</div><p><a href="#mete-${esc(D.id)}">${D.routes.length === 1 ? 'Guarda questa meta' : `Guarda tutti e ${D.routes.length} i viaggi lì`}</a></p></section>`).join('') + (quasi.length ? '<h3 class="vicini">Fra tutte le mete, invece</h3>' : '');
    if (!altri.length) return carte;
    return carte + `<div class="box rcm"><b>Nella tua frase c'era questo:</b>${altri.map(D => `<a class="btn href="#mete-${esc(D.id)}">${esc(D.dest.name)}<small>${va(D) ? `${va(D) === 1 ? 'Un viaggio va' : va(D) + ' viaggi vanno'} bene${r.mese ? ' ' + esc(A.aMese(r.mese)) : ''}` : `Nessun viaggio va bene ${esc(A.aMese(r.mese))}`}</small></a>`).join('')}<p class="small mute">I viaggi qui sotto, invece, sono scelti fra tutte le mete.</p></div>`;
  };
  return [`<div class="gusti"><p id="gusti"><b class="sr">Che cosa ti piace?</b> <small>${V.length ? `I viaggi che ne hanno di più vengono prima, ma mese, giorni e budget contano di più.${V.includes('bambini') ? ' Con bambini: poca guida, pochi cambi d\'albergo, poche camminate.' : ''}` : 'Tocca: vengono prima i viaggi che ne hanno di più.'}</small></p><div class="chips wrap" role="group" aria-labelledby="gusti">${Object.entries(A.VOGLIE).filter(([k]) => k !== 'auto' || !r.senza).map(([k, n]) => `<button type="button" data-voglia="${k}" aria-pressed="${V.includes(k)}">${esc(n)}</button>`).join('')}${A.cose(r).map(k => `<button type="button" data-cosa="${k}" aria-pressed="true">${esc(A.COSE[k].n)}</button>`).join('')}</div></div>`, no.map(x => `<p class="small nota">${manca(x)}</p>`).join('') + altrove() + detti()];
}
// L'interruttore e i desideri stanno chiusi, così i viaggi sono più in alto: si dicono anche a parole. Chi ha acceso qualcosa lo legge senza aprire
let aperti = false;
function filtri(P) {
  if (!window.RACCONTA) return interruttore(P.length);
  const [G, no] = gusti(P), C = A.cose(r), accesi = nomiVoglie({ voglie: A.voglie(r).filter(k => !C.some(c => A.COSE[c].largo === k)), cose: C });
  // Chi non guida non l'ha detto a nessuno: l'interruttore si vede subito. Se tutti i viaggi sono già senza auto non serve
  return `${r.senza || !P.length || P.some(o => A.giorniAuto(o.route)) ? interruttore(P.length) : ''}<details class="filtri"${aperti ? ' open' : ''}><summary><b>Che cosa ti piace</b> <span>${esc(accesi || 'scegli, se vuoi')}</span></summary>${G}</details>${no}`;
}
// Quello che manca nel catalogo si chiede a Daniele, con le sei risposte già scritte
const manca = titolo => Chiedi.box(titolo, 'Scrivi a Daniele che viaggio vorresti: le destinazioni nuove si preparano su richiesta.',
  `Ciao Daniele! Nella tua app non ho trovato il viaggio che cerco.\nLe mie risposte: ${[...risposteDate().map(q => q.s(r[q.k])), ...(r.senza ? ['senza auto'] : [])].join(', ')}.${nomiVoglie(r) ? `\nMi piace: ${nomiVoglie(r)}.` : ''}\n\nMi piacerebbe andare a: `);
const nomiVoglie = x => [...A.cose(x).map(k => A.COSE[k].n), ...A.voglie(x).map(k => A.VOGLIE[k])].join(', ').toLowerCase(), stesse = (a, b) => V.numeri(a) === V.numeri(b) && !a.senza === !b.senza && nomiVoglie(a) === nomiVoglie(b) && A.libere(a).join() === A.libere(b).join() && String(a.via || '') === String(b.via || '') && a.dove?.nome === b.dove?.nome;   // le stesse risposte, con quello che sta accanto
const TUTTE = '<p class="mete"><b>Sai già dove andare?</b> <a class="btn sec" href="#mete">Tutte le mete</a></p>';
// Chi ha già le sei risposte non passa più dalla prima domanda, dov'è il riquadro: ci arriva da qui (verifica.js)
const racconta = () => window.RACCONTA ? '<p class="rc-via"><a class="btn sec" href="#racconta">Racconta con parole tue</a></p>' : '';
// «Che cosa cambieresti?» (ritocchi.js): una frase scritta guardando le proposte cambia le risposte, e i viaggi si rifanno subito. La frase resta sul telefono e non si salva.
// Il riquadro sta sotto i viaggi. Se qualcosa è cambiato, che cosa si è capito e «Rimetti com'era» stanno in cima (cambiato), dove si guardano i viaggi nuovi; se no la risposta resta accanto al riquadro
const ritocca = () => (window.RACCONTA ? `<form class="ritocca"><label for="rt-t">Che cosa cambieresti?</label><div class="rt"><input id="rt-t" type="text" maxlength="200" autocomplete="off" enterkeyhint="go" placeholder="Meno caro, più mare"${window.PAROLE_AI ? ' aria-describedby="rt-n"' : ''}><button class="btn" type="submit">Cambia</button></div>${window.PAROLE_AI ? '<p class="small mute" id="rt-n">Se serve la legge un\'intelligenza artificiale: non scrivere nomi o dati personali.</p>' : ''}</form>` : '') + (!prima && esito ? risposta() : ''), risposta = () => `<div class="nota rte" role="status" tabindex="-1">${annulla()}${esitoHTML()}</div>`, cambiato = () => prima ? risposta() : '';
// Sotto la frase. ai: '' = non serve, 'aspetta', 'fatto', 'no' = non ha risposto. offerte: i cambi che l'AI ha capito: si fanno solo toccandoli
const PIU = { mare: 'Più mare', natura: 'Più natura', citta: 'Più città', cammini: 'Più cammini', guida: 'Guidare meno', senza: 'Solo senza auto', altri: 'Altri viaggi' }, VERSO = { budget: ['Spendere meno', 'Spendere di più'], clima: ['Più fresco', 'Più caldo'], selvaggio: ['Più comodo', 'Più selvaggio'], fatica: ['Meno fatica', 'Più movimento'] };
function esitoHTML() {
  if (!esito) return ''; const { cambiato, uguali, T, dubbi, ai, offerte, presa } = esito, L = [...T], q = k => Q.find(y => y.k === k);
  if (offerte.length) L.push(`${cita(offerte)}: ${offerte.length > 1 ? 'forse cerchi una di queste cose?' : 'forse cerchi questo?'} <span class="row">${offerte.map((o, i) => `<button class="btn sec" type="button" data-offerta="${i}">${esc(PIU[o.k] || VERSO[o.k]?.[o.v > 0 ? 1 : 0] || maiu(q(o.k).s(o.w)))}</button>`).join('')}</span>`);
  else if (dubbi.length && ai !== 'aspetta' && !presa) L.push(`Non abbiamo capito: ${cita(dubbi)}.`);
  return `${cambiato || ai === 'aspetta' ? '' : `<p><b>Non è cambiato ${offerte.length ? 'ancora ' : ''}niente.</b>${L.length ? '' : ' Prova con «più corto» o «più mare».'}</p>`}${uguali ? '<p>I viaggi restano gli stessi.</p>' : ''}${L.length ? `<ul>${L.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}${ai === 'aspetta' ? '<p>Leggiamo meglio quello che hai scritto…</p>' : ''}`;
}
const ancora = () => window.RACCONTA ? '<p class="rc-via"><a class="btn ghost" href="#racconta">Racconta un altro viaggio</a></p>' : '';
// Quello che si è lasciato fuori resta scritto, e si rimette
function fuori() {
  const L = Array.isArray(r.via) ? r.via : [], mete = L.map(id => cat.destinazioni.find(D => D.id === id)).filter(Boolean), n = L.length - mete.length; if (!L.length) return '';
  return `<div class="fuori"><p class="small mute" id="fuori">Lasciati fuori. Tocca per rimettere:</p><div class="chips wrap" role="group" aria-labelledby="fuori">${mete.map(D => `<button type="button" data-rimetti="${esc(D.id)}">${esc(D.dest.name)}</button>`).join('')}${n ? `<button type="button" data-rimetti="viaggi">${n === 1 ? 'Un viaggio già visto' : n + ' viaggi già visti'}</button>` : ''}</div></div>`;
}
const cita = L => [...new Set(L.map(y => '«' + esc(y.per || y) + '»'))].join(', ');
function cambia(frase) {
  const viste = proponi(), x = Ritocchi.capisci(frase, { cat, r, viste, oggi: oggi(), citta: A.CITTA }), { r: n, fermi } = Ritocchi.applica(r, x, { giorni: R().days, viste }), dove = x.dove && (n.dove = x.dove.v), T = [], cambiato = !stesse(r, n), q = k => Q.find(y => y.k === k), v = r;
  const gente = { ...(x.persone && { persone: x.persone.v }), ...(x.citta && A.CITTA[x.citta.v] && { citta: x.citta.v }) };
  for (const c of [...fermi, ...x.gia]) T.push(`${cita([c])}: ${'a' in c ? 'è già così' : c.k === 'giorni' ? `i nostri viaggi vanno da ${R().days.join(' a ')} giorni` : `sei già a «${esc(q(c.k).s(v[c.k]))}», oltre non si va`}.`);
  const gia = x.voglie.filter(y => A.voglie(v).includes(y.k)); if (gia.length) T.push(`${cita(gia)}: ne teniamo già conto.`);
  const avute = x.cose.filter(k => A.cose(v).includes(k)); if (avute.length) T.push(`«${esc(avute.map(k => A.COSE[k].n).join(', ').toLowerCase())}»: ne teniamo già conto.`);
  if (x.senza && x.senza.v === !!v.senza) T.push(`${cita([x.senza])}: è già così.`);
  const no = x.voglieNo.filter(y => !A.voglie(v).includes(y.k)); if (no.length) T.push(`${cita(no)}: da qui non si può togliere. Apri un viaggio e guarda le sue tappe.`);
  if (gente.persone || gente.citta) T.push(`${cita([x.persone, x.citta].filter(Boolean))}: ${x.persone ? `i prezzi sono ${gente.persone === 1 ? 'per una persona' : `per ${gente.persone} persone`}` : 'lo ritrovi quando apri un viaggio'}.`);
  if (x.mete.length) T.push(`${cita(x.mete)}: ${x.mete.map(m => `<a href="#mete-${esc(m.id)}">${esc(cat.destinazioni.find(D => D.id === m.id).dest.name)}</a>`).join(', ')}.`);
  const assenti = [...(x.fuori || []), ...x.altro.filter(y => y.che === 'fuori')]; if (assenti.length) T.push(`${cita(assenti)}: non è fra le nostre mete.`);
  const nonQui = x.altro.filter(y => !['fuori', 'passato'].includes(y.che)); if (nonQui.length) T.push(`${cita(nonQui)}: questo qui non si può chiedere.`);
  if (x.domanda) T.push('Qui si cambiano i viaggi: prezzi, strade e consigli li trovi dentro ognuno.');
  // In forse: si chiede, e si risponde con un tocco
  const forse = x.forse.flatMap(f => (f.tra || [Math.min(q(f.k).v.at(-1)[0], Math.max(0, n[f.k] + f.verso * (f.k === 'giorni' ? 2 : 1)))]).filter(w => w !== n[f.k] && q(f.k).v.some(([z]) => z === w)).slice(0, 3).map(w => ({ ...f, w })));
  if (forse.length) T.push(`${cita(forse)}: ${forse.length > 1 ? 'quale vuoi?' : 'lo cambiamo?'} <span class="row">${forse.map(f => `<button class="btn sec" type="button" data-cambi="${esc(JSON.stringify({ [f.k]: f.w }))}">${esc(maiu(q(f.k).s(f.w)))}</button>`).join('')}</span>`);
  if (cambiato) { prima = v; chiPrima = null; r = n; posti.proposte = 0; }
  if (Object.keys(gente).length) { chi = { ...chi, ...gente }; salvaChi(); }
  const chiesta = window.PAROLE_AI && navigator.onLine !== false ? Ritocchi.chiedere(x, { cat, r, frase }) : null;
  salva(); const io = esito = { cambiato, uguali: cambiato && viste.length && proponi().map(o => o.id).join() === viste.map(o => o.id).join(), T, dubbi: x.domanda ? [] : x.dubbi, ai: chiesta ? 'aspetta' : '', offerte: [], presa: false }; if (!cambiato) prima = null;
  proposte(); mostraEsito(); if (chiesta) chiediRitocchi(chiesta, io);
}
const mostraEsito = () => { const e = box.querySelector('.rte'); e.focus({ preventScroll: true }); if (e.getBoundingClientRect().bottom > innerHeight) e.scrollIntoView({ block: 'center' }); };
// L'AI, solo per i pezzi che il telefono non ha capito (chiedere() in ritocchi.js). Risponde con una domanda da toccare. Se intanto si è cambiato altro, o si è scritta un'altra frase, la risposta non serve più
async function chiediRitocchi(q, io) {
  try {
    const x = await fetch(window.PAROLE_AI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ tipo: 'ritocchi', ...q }) });
    if (!x.ok) throw new Error('AI ' + x.status); const j = await x.json(); if (!j?.cambi) throw new Error('AI: risposta non leggibile');
    const viste = proponi(); io.offerte = Ritocchi.offerte(q, j.cambi).map(o => ({ ...o, w: Ritocchi.applica(r, Ritocchi.daOfferta(o), { giorni: R().days, viste }).r[o.k] })).filter(o => PIU[o.k] || o.w !== r[o.k] || A.libere(r).includes(o.k)); io.ai = 'fatto';
  } catch (e) { console.warn(e); io.ai = 'no'; }
  const e = box.querySelector('.rte'); if (esito === io && e) e.innerHTML = annulla() + esitoHTML();
}
// Un tocco fa quel cambio, e le altre offerte restano. «Rimetti com'era» torna a prima della frase
function prendiOfferta(i) {
  const io = esito, o = io.offerte[i], era = io.cambiato || io.presa ? prima : { ...r }; r = Ritocchi.applica(r, Ritocchi.daOfferta(o), { giorni: R().days, viste: proponi() }).r;
  salva(); prima = era; chiPrima = null; posti.proposte = 0; esito = { ...io, cambiato: true, presa: true, uguali: false, offerte: io.offerte.filter(y => y !== o) }; proposte(); mostraEsito();
}
box.addEventListener('toggle', e => { if (e.target.classList.contains('filtri')) aperti = e.target.open; }, true);
box.addEventListener('click', e => { const s = e.target.closest('.tuoi summary'); if (s) mieiAperti = !s.parentNode.open; });
document.addEventListener('submit', e => { if (!e.target.classList.contains('ritocca')) return; e.preventDefault(); const t = e.target.querySelector('input'), v = t.value.trim(); v ? cambia(v) : t.focus(); });
const RICOMINCIA = '<p class="piede"><button class="btn ghost" type="button" data-ricomincia>Ricomincia da capo</button></p>';

// Un cambio detto a parole: "con 2 giorni in meno", "ad aprile, non a luglio"
function aParole(k, v) {
  const d = v - r[k], n = Math.abs(d);
  return {
    mese: () => `${A.aMese(v)}, non ${A.aMese(r.mese)}`,
    giorni: () => `con ${n === 1 ? 'un giorno' : n + ' giorni'} in ${d > 0 ? 'più' : 'meno'}`,
    clima: () => `con un clima ${CLIMA[v].toLowerCase()}, non ${CLIMA[r.clima].toLowerCase()}`,
    budget: () => `con un budget ${BUDGET[v].toLowerCase()}, non ${BUDGET[r.budget].toLowerCase()}`,
    selvaggio: () => d > 0 ? 'più selvaggio' : 'più comodo',
    fatica: () => `con ${d > 0 ? 'più' : 'meno'} fatica, ${v} su 5`
  }[k]();
}
// Chi è flessibile sul mese parte da quello di fra due settimane: il 25 dicembre si propone gennaio, non il dicembre dell'anno dopo
const mese0 = () => Number(A.piu(oggi(), 14).slice(5, 7)), viaggi = n => n === 1 ? '1 viaggio' : n + ' viaggi';
// Un viaggio che va bene cambiando una risposta, o due: un tocco, in qualunque punto della scheda, e si vedono i giorni
const vicino = ({ cambi, o }) => `<article class="prop vicino corta"><div class="pfoto">${testata(o, 'h3')}</div><div class="sotto">
    <p class="cambi">${esc(maiu(Object.entries(cambi).map(([k, v]) => aParole(k, v)).join(' e ')))}</p>${o.mesi ? `<p class="small mute">Va bene ${esc(neiMesi(o.mesi))}.</p>` : ''}${strada(o)}${quattro(o)}${lista(desideri(o, true), 'si')}
    <button class="btn sec wide" type="button" data-cambi="${esc(JSON.stringify(cambi))}" data-apri="${esc(o.id)}" aria-label="Cambia e guarda: ${esc(o.route.name)}">Cambia e guarda</button><p class="credit">${credito(o, o.route.photo)}</p></div></article>`;
// Le risposte che, cambiate da sole, fanno uscire altri viaggi
const altre = L => L.length ? `<div class="scelte vie altre">${L.map(({ k, v, n }) => `<button type="button" data-cambi="${esc(JSON.stringify({ [k]: v }))}"><b>${esc(maiu(aParole(k, v)))}</b><small>${viaggi(n)}</small></button>`).join('')}</div>` : '';
// I viaggi proposti uno accanto all'altro: solo numeri del catalogo e del conto del costo, gli stessi delle schede. Quello che è uguale per tutti sta in una riga sola, sotto: qui si guarda che cosa cambia. Nessun voto: sceglie chi parte
const confrontaTesto = n => n === 2 ? 'Confronta i due viaggi' : `Confronta ${n === 8 || n === 11 ? 'gli' : 'i'} ${n} viaggi`;
function confronto(P, dove = 'viaggio') {
  if (P.length < 2) return '';
  const gg = n => n ? n === 1 ? '1 giorno' : n + ' giorni' : 'nessuno', guida = o => { const h = A.voglia(o, 'guida').ore; return h == null ? 'da verificare' : !h ? 'non si guida' : h < .25 ? 'meno di 15 min' : ore(Math.round(h * 4) / 4); };
  const RIGHE = [['Durata', o => o.route.days.length + ' giorni'], ['Mese', o => maiu(A.MESI[o.mese - 1])], ['Stima al giorno, a persona', o => o.alGiorno == null ? 'da verificare' : '~' + euro(o.alGiorno) + (fuoriConto(o).length ? ' *' : '')], ['In tutto, a persona', o => o.costo ? '~' + euro(o.costo.persona) + (fuoriConto(o).length ? ' *' : '') : 'da verificare'], ['Al volante, in media al giorno', guida], ['Fatica', o => o.fatica + ' su 5'], ['Massima di giorno', o => o.tmax == null ? 'da verificare' : gradi(o.tmax)],
    ['Mare o spiaggia', o => gg(A.voglia(o, 'mare').giorni)], ['Natura e panorami', o => gg(A.voglia(o, 'natura').giorni)], ['Città, paesi, storia', o => gg(A.voglia(o, 'citta').giorni)], ['Camminate lunghe', o => gg(A.voglia(o, 'cammini').giorni)], ...A.voglie(r).filter(k => k !== 'guida' && !DESIDERI[k]?.[1]).map(k => k === 'alberghi' ? ['Cambi d\'albergo', o => String(A.voglia(o, k).cambi || 'nessuno')] : k === 'volo' ? ['Volo da Roma, almeno', o => { const h = A.voglia(o, k).ore; return h ? ore(Math.round(h * 2) / 2) : 'da verificare'; }] : k === 'bambini' ? ['Cambi d\'albergo', o => String(A.voglia(o, k).cambi || 'nessuno')] : k === 'auto' ? ['Giorni in auto', o => gg(A.voglia(o, k).giorni)] : [A.VOGLIE[k], o => gg(A.voglia(o, k).giorni)])].map(([t, f]) => [t, P.map(f)]);
  const uguale = L => new Set(L).size === 1, corto = o => o.D.dest.name.split(':')[0], nome = o => P.filter(x => corto(x) === corto(o)).length > 1 ? o.route.name : corto(o), stessi = RIGHE.filter(([, L]) => uguale(L)), n = P.length;
  return `<details class="confronto"><summary><b>${confrontaTesto(n)}</b></summary>${n > 3 ? '<p class="small mute scorri">Scorri di lato per vederli tutti.</p>' : ''}<div class="cfs" style="--n:${n}" role="region" aria-label="Confronto" tabindex="0"><table class="cf n${n}"><thead><tr>${P.map(o => `<th scope="col"><a href="#${dove}-${esc(o.id)}">${esc(nome(o))}</a></th>`).join('')}</tr></thead>${RIGHE.filter(([, L]) => !uguale(L)).map(([t, L]) => `<tbody><tr><th colspan="${n}" scope="rowgroup"><span>${esc(t)}</span></th></tr><tr>${L.map(v => `<td>${esc(v)}</td>`).join('')}</tr></tbody>`).join('')}</table></div>
    ${stessi.length ? `<p class="small mute"><b>Uguale per ${n === 2 ? 'tutti e due' : 'tutti'}.</b> ${stessi.map(([t, L]) => `${esc(t)}: ${esc(L[0])}`).join('. ')}.</p>` : ''}<p class="small mute">Costi stimati, senza il volo.${P.some(o => fuoriConto(o).length) ? ' * Manca qualche prezzo: sulla scheda c\'è scritto quale.' : ''}</p></details>`;
}
let ospiti = 0;   // e in quanti sono, se il link lo dice
let ospite = '';   // le risposte arrivate con il link di un altro: finché sono quelle si dice di chi sono
const diUnAltro = () => ospite && ospite === V.numeri(r) ? '<p class="nota">Sono le proposte per chi ti ha mandato il link, con le sue risposte. <a href="#1">Rispondi tu</a></p>' : '';
let chiPrima = null;   // e in quanti e da dove, se li ha cambiati una frase
let prima = null;   // le risposte com'erano prima dell'ultimo cambio toccato qui: si possono rimettere
const annulla = () => prima ? `<p class="small mute annulla">Hai cambiato: ${[...Q.map(q => [prima, r].map(x => A.libere(x).includes(q.k) ? q.k === 'fatica' ? 'fatica da scegliere' : 'selvaggio o comodo da scegliere' : q.s(x[q.k]))).filter(([a, b]) => a !== b), ...(!prima.senza === !r.senza ? [] : [['Solo senza auto', 'Anche in auto']]), ...(nomiVoglie(prima) === nomiVoglie(r) ? [] : [[prima, r].map(x => maiu(nomiVoglie(x) || 'nessun desiderio'))])].map(([a, b]) => `<s>${esc(a)}</s> <b>${esc(b)}</b>`).concat(String(prima.via || '') === String(r.via || '') ? [] : ['<b>i viaggi lasciati fuori</b>'], prima.dove?.nome === r.dove?.nome ? [] : [[prima, r].map(x => x.dove ? 'solo ' + x.dove.nome : 'ovunque')].map(([a, b]) => `<s>${esc(a)}</s> <b>${esc(b)}</b>`)).join(', ')}. <button class="btn ghost" type="button" data-prima>Rimetti com'era</button></p>` : '';

const punteggio = o => o && (o.voto ?? o.punti);   // con i desideri l'ordine lo fanno altri punti
function proposte() {
  // Chi conosce questi luoghi: se vale la stessa frase per tutti si dice una volta sola, sotto
  const P = proponi(), max = R().options_max, visti = P.map(o => o.id), N = P.length < max ? A.quasi(scelta(), r, mese0(), visti).slice(0, P.length ? max - P.length : max) : [], L = P.length < max ? A.cambi(scelta(), r, mese0(), [...visti, ...N.map(x => x.o.id)]).filter(x => x.c <= 4) : [];   // oltre è un altro viaggio
  const note = new Set(P.map(conosciuti)), insieme = P.length > 1 && note.size === 1;
  // Se Daniele conosce solo i luoghi di qualche viaggio, lo dicono quelle schede: per le altre basta una riga sotto
  const visitati = o => o.days.some(d => d.tappe.some(t => A.visitato(t.b))), altri = !insieme && P.filter(o => !visitati(o)).length;
  if (P.length) return mostra(`<h2>${A.libere(r).length ? P.length === 1 ? 'Un viaggio per cominciare' : P.length + ' viaggi per cominciare' : P.length === 1 ? 'Un viaggio adatto a te' : P.length + ' viaggi adatti a te'}</h2>
    <p class="mute small">Tocca una risposta per cambiarla.${P.length > 1 ? ` <button class="lnk" type="button" data-confronta>${confrontaTesto(P.length)}</button>` : ''}</p>${diUnAltro()}${riassunto()}${cambiato()}${fuori()}${precisa()}${filtri(P)}${daParteHTML()}${miei()}
    ${P.length < max ? `<p class="small mute">${P.length === 1 ? 'È il più vicino' : 'Sono i più vicini'} a quello che cerchi.</p>` : ''}<div class="proposte">${P.map((o, i) => scheda(o, !i && (r.chiesti?.includes(o.D.id) || !A.libere(r).length && punteggio(P[1]) < punteggio(o)), !insieme && (P.length === 1 || visitati(o)), !i)).join('')}</div>${insieme ? [...note][0] : altri && P.length > 1 ? `<p class="small mute">${altri === 1 ? 'L\'altro viaggio viene' : 'Gli altri viaggi vengono'} da fonti controllate: Daniele non ha ancora visitato quei luoghi.</p>` : ''}${confronto(P)}${ritocca()}
    ${N.length ? `<h2 class="vicini">Se cambi qualcosa</h2><div class="proposte">${N.map(vicino).join('')}</div>${altre(L)}` : ''}${ancora()}${TUTTE}${manca('Cerchi un altro posto?')}${RICOMINCIA}`);
  const quanti = N.map(x => Object.keys(x.cambi).length);
  mostra(`<h2>Non abbiamo ancora un viaggio così${r.senza ? ' senza auto' : ''}</h2>
    <p class="mute">${quanti.every(n => n === 1) ? 'Ma ci siamo quasi: basta cambiare una risposta.' : quanti.includes(1) ? 'Questi sono i più vicini a quello che cerchi.' : 'Questi sono i più vicini: cambiano due risposte o più.'}</p>${r.dove?.ids ? `<p class="small nota">Stiamo cercando solo qui: ${esc(r.dove.nome)}. <button class="lnk" type="button" data-ovunque>Cerca ovunque</button></p>` : ''}${cambiato()}${fuori()}${filtri(P)}
    <div class="proposte">${N.map(vicino).join('')}</div>${ritocca()}
    <h2 class="vicini">${L.length ? 'Oppure cambia una risposta' : 'Le tue risposte'}</h2>${altre(L)}<p class="small mute">${L.length ? 'Le tue risposte: toccane' : 'Toccane'} una per cambiarla.</p>${riassunto()}${precisa()}
    ${daParteHTML()}${racconta()}${TUTTE}${miei()}${manca('Vuoi proprio questo viaggio?')}${RICOMINCIA}`);
}

// ——— le mete: per chi sa già dove andare, senza domande ———
// Un viaggio com'è scritto, con le risposte che gli vanno bene: durata, costo, fatica e tutti i suoi mesi
const comEra = (x, D) => A.flessibile(x, D, A.risposte(x, D, R()), R(), quando || mese0());
let quando = 0;   // il mese toccato in cima alle mete. 0 = tutti
let cercata = '';   // quello che si è scritto in cima alle mete: resta mentre si guarda un viaggio e si torna
const LETTERE = { ø: 'o', ł: 'l', ı: 'i', đ: 'd', ð: 'd', þ: 'th', æ: 'ae' }, liscio = t => ' ' + t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[øłıđðþæ]/g, c => LETTERE[c]).replace(/[^a-z0-9]+/g, ' ');   // ogni parola ha uno spazio davanti: si cerca dall'inizio della parola
// Le parole con cui si trova una meta: il posto, i suoi viaggi e i luoghi che ci sono dentro
const paroleDi = {}, parole = D => paroleDi[D.id] ||= liscio([D.dest.name, D.dest.country, ...A.altriNomi(D.id), ...D.routes.map(x => x.name), ...Object.values(D.blocks).map(b => b.name), ...Object.values(D.bases || {}).map(b => b.name)].filter(Boolean).join(' '));
// I viaggi di una meta che passano da un posto: chi cerca «Lofoten» vuole quelli, non tutta la Norvegia del nord. Il posto è nel nome del viaggio, nelle tappe o dove si dorme; «La Canea» vale Chania (ALTRI_NOMI)
const testoDi = {}, testoViaggio = (x, D) => testoDi[x.id] ||= liscio([x.name, ...x.days.flatMap(g => g.stops.map(s => D.blocks[s.block]?.name)), ...(x.beds || []).map(([k]) => D.sleep[k]?.[0])].filter(Boolean).join(' ; '));
function passano(D, L, posto) {
  const q = liscio(posto).trimEnd(); if (q.length < 3) return [];
  if (liscio(D.dest.name + ' ' + D.dest.country).includes(q) && !Object.values(D.sleep).some(x => liscio(x[0]).includes(q))) return L;   // «Creta», «Islanda»: è tutta la meta. «Riga» no, lì si dorme
  const Q = [q, ...(A.ALTRI_NOMI[D.id] || '').split('|').map(y => y.split('=')).filter(([n, vero]) => vero && liscio(n).startsWith(q)).map(([, vero]) => liscio(vero).trimEnd())];
  return L.filter(x => Q.some(y => testoViaggio(x, D).includes(y)));
}
let posto = null;   // { id, nomi }: il posto detto in «Raccontaci», finché non si torna all'elenco
// Un posto trovato per un suo luogo dice quale: chi scrive «Plitvice» legge perché esce la Croazia
function cercaMete() {
  const W = liscio(cercata).split(' ').filter(Boolean), intera = ' ' + W.join(' '), una = W.length > 1 && cat.destinazioni.some(D => parole(D).includes(intera)), si = t => una ? t.includes(intera) : W.every(w => t.includes(' ' + w)), tutte = inElenco(), T = tutte.filter(x => si(parole(x.D))); let nViaggi = T.reduce((s, x) => s + x.L.length, 0);
  for (const a of box.querySelectorAll('.tessera')) {
    const D = T.find(x => x.D.id === a.dataset.meta)?.D, b = D && W.length && !si(liscio(D.dest.name)) && Object.values(D.blocks).find(b => si(liscio(b.name))), c = a.querySelector('.trovato');
    const L = T.find(x => x.D === D)?.L || [], P = D ? passano(D, L, cercata) : [], alcuni = P.length && P.length < L.length ? `in ${viaggi(P.length)} su ${L.length}` : ''; if (alcuni) nViaggi -= L.length - P.length;
    a.hidden = !D; c.hidden = !b && !alcuni; c.textContent = b ? `C'è: ${b.name}${alcuni ? ', ' + alcuni : ''}` : alcuni && maiu(alcuni);
  }
  // Un gruppo rimasto vuoto non si vede, e delle foto restano gli autori di quelle che si vedono
  for (const x of box.querySelectorAll('.dellefoto [data-foto]')) x.hidden = !T.some(y => y.D.id === x.dataset.foto);
  for (const x of box.querySelectorAll('.gruppo, .dellefoto p, .dellefoto')) x.hidden = !x.querySelector('.tessera:not([hidden]), [data-foto]:not([hidden])');
  const n = nViaggi, fuori = cat.destinazioni.filter(D => !tutte.some(x => x.D === D) && si(parole(D)));
  box.querySelector('#mete-n').textContent = (T.length ? `${viaggi(n)} in ${inPosti(T.length)}${quando ? ' ' + A.aMese(quando) : ''}.` : `${fuori.length ? 'Niente' : 'Non c\'è ancora niente'} per «${cercata.trim()}»${quando ? ' ' + A.aMese(quando) : ''}.`)
    + (!fuori.length ? '' : fuori.length > 3 ? ` Altri ${inPosti(fuori.length)} vanno bene in altri mesi.` : ` In altri mesi: ${A.elenco(fuori.map(D => D.dest.name))}.`);
}
const inPosti = n => n === 1 ? 'un posto' : n + ' posti';
const daA = L => { const a = Math.min(...L), b = Math.max(...L); return a === b ? `${a} giorni` : `da ${a} a ${b} giorni`; };
const mesiDi = L => [...new Set(L.flatMap(x => x.months))].sort((a, b) => a - b);
const km = A.km;
const GRUPPI = [['Vicino', 'meno di 2.000 km da Roma', 2000], ['Più in là', 'da 2.000 a 5.000 km', 5000], ['Lontano', 'più di 5.000 km', Infinity]];
const inElenco = () => cat.destinazioni.map(D => ({ D, L: D.routes.filter(x => !quando || x.months.includes(quando)) })).filter(x => x.L.length).sort((a, b) => km(a.D) - km(b.D));
const altroPosto = () => Chiedi.box('Il posto che cerchi non c\'è?', 'Scrivi a Daniele dove vorresti andare: le destinazioni nuove si preparano su richiesta.', 'Ciao Daniele! Nella tua app non ho trovato il posto che cerco.\n\nMi piacerebbe andare a: ');
// Con un mese scelto si dice quanto fa caldo, senza si dicono i mesi buoni
const caldo = ({ D, L }) => { const T = L.map(x => Math.round(A.clima(x, D).tmax_c[quando - 1])), a = Math.min(...T), b = Math.max(...T); return `${a === b ? '' : `da ${String(a).replace('-', '−')} a `}${gradi(b)} di giorno`; };
const tessera = x => `<a class="prop tessera" data-meta="${esc(x.D.id)}" href="#mete-${esc(x.D.id)}"><span><img src="${foto(x, x.L[0].photo)}" alt="" loading="lazy"><b class="hand">${esc(x.D.dest.name)}</b></span> <small>${viaggi(x.L.length)}, ${daA(x.L.map(y => y.days.length)).replace(/^da (\d+) a /, '$1-\u2060')}</small> <small>${esc(quando ? caldo(x) : maiu(neiMesi(mesiDi(x.L))))}</small> <small class="trovato" hidden></small></a>`;
// Gli autori delle foto, insieme in fondo e divisi per licenza: ognuno accanto al nome della sua foto
function fotoDi(L) {
  const P = {}; for (const { D, L: [x] } of L) { const f = D.photos[x.photo]; (P[f.licence + ' ' + f.licence_url] ||= []).push({ D, f }); }
  return `<h3>Le foto</h3>${Object.values(P).sort((a, b) => b.length - a.length).map(F => `<p class="credit"><a href="${esc(F[0].f.licence_url)}" target="_blank" rel="noopener">${esc(F[0].f.licence)}</a>: ${F.map(({ D, f }) => `<span data-foto="${esc(D.id)}">${esc(D.dest.name)}, <a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.author)}</a></span>`).join(' ')}</p>`).join('')}`;
}
function elencoMete() {
  const L = inElenco(); let da = 0;
  box.querySelector('#mete-l').innerHTML = GRUPPI.map(([n, t, a]) => { const G = L.filter(x => km(x.D) >= da && km(x.D) < a); da = a; return G.length ? `<section class="gruppo"><h3>${n} <small>${t}</small></h3><div class="posti">${G.map(tessera).join('')}</div></section>` : ''; }).join('');
  box.querySelector('.dellefoto').innerHTML = fotoDi(L);
  cercaMete();
}
// Lo stesso mese in «Tutte le mete» e nella pagina di una meta: si cambia da tutte e due
const sceltaMese = () => `<label class="sr" for="cm-q">In che mese?</label><select id="cm-q"><option value="0">Ogni mese</option>${A.MESI.map((m, i) => `<option value="${i + 1}"${quando === i + 1 ? ' selected' : ''}>${esc(maiu(m))}</option>`).join('')}</select>`;
// Un link a un viaggio tolto dal catalogo (o scritto male) porta qui, e lo dice: una volta sola
let mancava = false;
const nonCe = () => { mancava = true; location.replace('#mete'); };
function mete() {
  const nota = mancava ? '<p class="nota" role="status">Il viaggio di questo link non si propone più. Qui ci sono tutti gli altri.</p>' : ''; mancava = false;
  mostra(`<h2>Tutte le mete</h2>${nota}
    <form class="cercamete" role="search"><label class="sr" for="cm-t">Cerca un posto</label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="cm-t" type="search" maxlength="60" autocomplete="off" enterkeyhint="search" placeholder="Cerca" value="${esc(cercata)}">${sceltaMese()}</form>
    <p class="small mute" role="status" id="mete-n"></p>${daParteHTML()}
    <div id="mete-l"></div>
    ${altroPosto()}<p class="piede"><a class="btn ghost" href="#${mancante() < 0 ? 'proposte' : ''}">${mancante() < 0 ? 'Torna alle proposte' : 'Rispondi alle sei domande'}</a></p><div class="dellefoto"></div>`);
  elencoMete();
}
// La riga con la ricerca e il mese resta in alto: chi la usa da metà pagina ritrova l'elenco dall'inizio
const daCapo = () => { const f = box.querySelector('.cercamete'), y = f.getBoundingClientRect().bottom - box.querySelector('#mete-n').getBoundingClientRect().top; if (y > 0) scrollBy(0, -y - 6); };
box.addEventListener('input', e => { if (e.target.id === 'cm-t') { cercata = e.target.value; cercaMete(); daCapo(); } });
box.addEventListener('change', e => { if (e.target.id === 'cm-q') { quando = +e.target.value; if (box.querySelector('#mete-l')) { elencoMete(); daCapo(); } else fermo(() => meta(location.hash.slice(6)), '#cm-q'); } });
document.addEventListener('submit', e => { if (e.target.classList.contains('cercamete')) { e.preventDefault(); e.target.querySelector('input').blur(); } });   // sul telefono "Cerca" chiude la tastiera

// Un viaggio di una meta: si riconosce dalla sua strada, con le stesse parole delle proposte
const viaggioDi = (o, mesi) => `<article class="prop via-di"><h3><a href="#scheda-${esc(o.id)}">${esc(o.route.name)}</a></h3>${cuore(S.codice({ id: o.id, r: { ...A.risposte(o.route, o.D, R()), mese: meseDi(o) } }), o.route.name)}${strada(o)}${quattro(o)}${mesi ? `<p class="small mute">Va bene ${esc(neiMesi(o.route.months))}</p>` : ''}</article>`;
// Con un mese scelto valgono i conti di quel mese, se quel viaggio si può fare allora
const nelMese = (x, D) => quando && x.months.includes(quando) && A.valuta(x, D, { ...A.risposte(x, D, R()), mese: quando }, R()) || comEra(x, D);
// Il confronto delle proposte, che da qui apre il viaggio senza le risposte di chi guarda
const confrontoDi = L => confronto(L, 'scheda');
function meta(id) {
  const D = cat.destinazioni.find(D => D.id === id); if (!D) return location.replace('#mete');
  const T = D.routes.map(x => nelMese(x, D)).filter(Boolean).sort((a, b) => a.route.days.length - b.route.days.length), si = o => !quando || o.route.months.includes(quando), nomi = posto?.id === id ? posto.nomi : cercata.trim() ? [cercata.trim()] : [], ha = nomi.map(n => new Set(passano(D, D.routes, n).map(x => x.id))), tutti = o => nomi.length > 0 && ha.every(H => H.has(o.id)), prima = [...T.filter(tutti), ...T.filter(o => !tutti(o))],
    L = prima.filter(si), no = prima.filter(o => !si(o)), nL = L.filter(tutti).length, conPosto = nL && nL < L.length, strade = L => `<div class="proposte strade">${L.map(o => viaggioDi(o, diversi)).join('')}</div>`, k = (L[0] || T[0]).route.photo;
  // Quello che è uguale per tutti si dice una volta sola, in cima
  const diversi = new Set(T.map(o => o.route.months.join())).size > 1, insieme = [!diversi && `${T.length > 1 ? 'Vanno' : 'Va'} bene ${neiMesi(T[0].route.months)}.`, quando && L.length && `${maiu(caldo({ D, L: L.map(o => o.route) }))}.`].filter(Boolean);
  mostra(`<p class="su"><a class="btn ghost" href="#mete">Tutte le mete</a></p><div class="pfoto diqui"><img src="${foto({ D }, k)}" alt=""><div class="ptx"><h2 class="hand">${esc(D.dest.name)}</h2></div></div><p class="credit">${credito({ D }, k)}</p>
    <div class="capo"><b>${L.length ? `${viaggi(L.length)}${quando ? ' ' + A.aMese(quando) : ''}, ${daA(L.map(o => o.route.days.length))}` : `Nessun viaggio ${A.aMese(quando)}`}</b>${sceltaMese()}</div>${insieme.length ? `<p class="small mute">${insieme.map(esc).join(' ')}</p>` : ''}${confrontoDi(L)}
    ${conPosto ? `<h3 class="nonora">${viaggi(nL)} con ${nomi.map(n => `«${esc(n)}»`).join(' e ')}</h3>${strade(L.slice(0, nL))}<h3 class="nonora">${L.length - nL === 1 ? 'L\'altro viaggio' : `Gli altri ${L.length - nL} viaggi`}</h3>${strade(L.slice(nL))}` : L.length ? strade(L) : ''}${no.length ? `${L.length ? `<h3 class="nonora">Non ${esc(A.aMese(quando))}</h3>` : ''}${strade(no)}` : ''}${altroPosto()}`);
}
// Un viaggio aperto dalle mete: finché si guarda valgono le risposte che gli vanno bene, poi tornano quelle di chi guarda, che non si toccano
let vere = null;
// Il mese con cui si apre: quello toccato in cima alle mete, o quello delle risposte, se quel viaggio si può fare allora
const meseDi = o => { const m = quando || r.mese; return o.route.months.includes(m) ? m : o.mese; };
function guarda(id) {
  const D = cat.destinazioni.find(D => D.routes.some(x => x.id === id)), x = D?.routes.find(x => x.id === id);
  if (!x) return nonCe();
  const m = quando || r.mese; if (!mesi[id] && x.months.includes(m)) mesi[id] = m;
  vere = r; r = A.risposte(x, D, R());
  return viaggio(id, { href: '#mete-' + D.id, t: D.dest.name });
}

// ——— messi da parte: il cuore, l'elenco, la scelta con gli amici (salvati.js) ———
const CUORE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4 4.7 13a4.8 4.8 0 0 1 0-6.8 4.8 4.8 0 0 1 6.8 0l.5.5.5-.5a4.8 4.8 0 0 1 6.8 0 4.8 4.8 0 0 1 0 6.8z"/></svg>';
const cuore = (codice, nome) => `<button type="button" class="cuore" data-cuore="${esc(codice)}" data-nome="${esc(nome)}" aria-pressed="${!!S.mio(S.idDi(codice))}" aria-label="${esc('Metti da parte: ' + nome)}">${CUORE}</button>`;
let avvisoT;
function avviso(testo, link) {
  let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.innerHTML = `${esc(testo)}${link ? ` <a href="#da-parte">${esc(link)}</a>` : ''}`; clearTimeout(avvisoT); avvisoT = setTimeout(() => t.remove(), link ? 5000 : 3200);
}
function toccaCuore(b) {
  const c = b.dataset.cuore, id = S.idDi(c), via = !!S.mio(id), va = via ? S.togli(id) : S.metti(c, b.dataset.nome);
  if (!va) return avviso(!via && S.lista().length >= S.MAX ? `Ne hai già messi da parte ${S.MAX}: prima togline uno.` : 'Questo telefono non lascia salvare niente.');
  for (const x of box.querySelectorAll('[data-cuore]')) if (S.idDi(x.dataset.cuore) === id) x.setAttribute('aria-pressed', !via);
  const f = box.querySelector('[data-scelta]'); if (f) { b.closest('.voce').querySelector('.voti')?.remove(); return conta(f); }
  if (vista !== 'da-parte') via ? avviso('Tolto dai viaggi messi da parte.') : avviso('Messo da parte.', 'Vedi');
}
// Chi cambia mese o aeroporto a un viaggio già messo da parte ritrova quello che ha scelto per ultimo
const segui = () => { if (prova && S.mio(prova.id)) S.metti(codiceOra(), prova.route.name); };
const daParteHTML = () => { const n = S.lista().length, v = S.voti().length; return n || v ? `<p class="mete"><b>Messi da parte</b> <a class="btn sec" href="#da-parte">${[n && viaggi(n), v && (v === 1 ? '1 risposta' : v + ' risposte')].filter(Boolean).join(', ')}</a></p>` : ''; };

// Un codice con quello che serve per mostrarlo. Il sommario non ha gli altri aeroporti: per quelli si legge la destinazione intera, e se non arriva vale il viaggio com'è scritto. null = nel catalogo non c'è più. perso: aveva dei giorni cambiati, che non reggono più
async function voce(c) {
  const x = S.leggi(c); let D = x && cat.destinazioni.find(D => D.routes.some(y => y.id === x.id)), route = D?.routes.find(y => y.id === x.id); if (!route) return null;
  const giorni = window.MODIFICHE && x.m; let perso = false;
  if (x.via || giorni) try {
    const [I, tempi] = await Promise.race([intera(D.id), new Promise((_, no) => setTimeout(no, 6000))]); route = prezza(A.variante(I.routes.find(y => y.id === x.id), I, x.via), I, tempi); D = I;
    const y = giorni && window.Modifiche.valida(route, I, x.r, tempi, cat.regole, giorni); if (y) ({ route } = y); else perso = !!giorni;
  } catch (e) { perso = !!giorni; }
  // Nel catalogo qualcosa può essere cambiato: se il mese o le risposte non vanno più bene valgono quelli del viaggio
  const mese = route.months.includes(x.r.mese) ? x.r.mese : route.months[0], o = A.valuta(route, D, { ...x.r, mese }, R(), true) || A.valuta(route, D, { ...A.risposte(route, D, R()), mese }, R(), true);
  return o && { c, o, id: x.id, perso };
}
const voci = async L => (await Promise.all(L.map(voce))).filter(Boolean);
const alGiorno = o => o.alGiorno == null ? 'costo da calcolare' : `~${euro(o.alGiorno)} al giorno${(L => L.length ? ` + ${L.length > 1 ? 'altro' : L[0]}` : '')(fuoriConto(o))}`;
const aMano = ({ o }) => ({ nome: o.route.name, dove: o.D.dest.name, fatti: `${o.route.days.length} giorni, ${o.alGiorno == null ? 'costo da calcolare' : `circa ${euro(o.alGiorno)} al giorno a persona`}`, quando: A.aMese(o.mese) });
function rigaViaggio(v, dove, voti = [], primo) {
  const { o, id, c } = v, href = dove + (dove === '#salvato-' ? id : c), chi = S.chi(id, voti), m = o.route.months;
  return `<article class="voce"><a class="vf" href="${esc(href)}" tabindex="-1" aria-hidden="true"><img src="${foto(o, o.route.photo, true)}" alt="" loading="lazy"></a><div>${primo ? '<p class="scelto">Il più scelto</p>' : ''}<h3><a href="${esc(href)}">${esc(o.route.name)}</a></h3>
    <p class="small mute">${esc(o.D.dest.name)}, ${esc(A.aMese(o.mese))}${m.length > 1 ? `. Va bene ${esc(neiMesi(m))}` : ''}.</p><p class="small"><b>${o.route.days.length} giorni</b> · ${esc(alGiorno(o))} · fatica ${o.fatica} su 5</p>${v.perso ? '<p class="small avv">L\'avevate cambiato in qualche giorno: ora non si può rifare, e questo è il viaggio com\'era.</p>' : ''}${mezzo(o)}
    ${chi.length ? `<p class="small voti">${CUORE}<span>Piace a ${esc(A.elenco(chi.map(x => x.nome + (x.mese === o.mese ? '' : ` (${A.aMese(x.mese)})`))))}</span></p>` : ''}</div>${cuore(c, o.route.name)}</article>`;
}
const elencoHTML = (L, dove, voti, primo) => `<div class="voci">${L.map(v => rigaViaggio(v, dove, voti, v.id === primo)).join('')}</div>`;
const autori = L => L.length ? `<p class="credit">Foto: ${[...new Set(L.map(({ o }) => credito(o, o.route.photo).replace('Foto: ', '')))].join('; ')}.</p>` : '';
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), daIcona = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

async function daParte() {
  const L = S.lista(), voti = S.voti(), primo = S.primo(voti), quanti = id => S.chi(id, voti).length;
  // Quelli scelti dagli amici che qui non ci sono: chi ha risposto per primo decide il mese
  const altri = [...new Map(voti.flatMap(v => v.L).filter(c => !S.mio(S.idDi(c))).reverse().map(c => [S.idDi(c), c])).values()];
  const [mie, loro] = await Promise.all([voci(L.map(x => x.c)), voci(altri)]); if (location.hash !== '#da-parte') return;
  for (const V of [mie, loro]) V.sort((a, b) => quanti(b.id) - quanti(a.id));
  const persi = L.filter(x => !mie.some(v => v.id === S.idDi(x.c))), nessuno = voti.filter(v => !v.L.length).map(v => v.nome);
  mostra(`<h2>Messi da parte</h2>${mie.length ? `<p class="mute">Restano su questo telefono.${isIOS() && !daIcona() ? ' Safari può cancellarli se non apri l\'app per una settimana: per non perderli manda l\'elenco anche a te.' : ''}</p>${elencoHTML(mie, '#salvato-', voti, primo)}`
    : `<p class="mute">Tocca il cuore sui viaggi che ti piacciono: li ritrovi qui, e puoi scegliere insieme agli amici.</p>`}
    ${persi.map(x => `<p class="small nota">«${esc(x.n || 'Un viaggio')}» non si propone più. <button class="btn ghost" type="button" data-butta="${esc(S.idDi(x.c))}">Togli</button></p>`).join('')}
    ${loro.length ? `<h2 class="vicini">Piacciono agli amici</h2>${elencoHTML(loro, '#vedi-', voti, primo)}` : ''}${autori([...mie, ...loro])}
    ${mie.length || voti.length ? `<section class="box insieme"><h2>Scegliete insieme</h2>${voti.length ? `<p><b>${voti.length === 1 ? 'Ha risposto' : 'Hanno risposto'} ${esc(A.elenco(voti.map(v => v.nome)))}.</b>${nessuno.length ? ` ${esc(A.elenco(nessuno))}: nessuno di questi.` : ''}</p>` : ''}
    ${mie.length ? `<p>Manda l'elenco a chi parte con te: ognuno tocca i viaggi che gli piacciono e ti rimanda la sua scelta. Apri il link di ogni risposta, e la vedi qui.</p>${isIOS() && daIcona() ? '<p class="small mute">I link delle risposte si aprono in Safari, che ha una memoria sua: per raccoglierle, apri l\'app da lì e manda l\'elenco da lì.</p>' : ''}<button class="btn wide" type="button" data-elenco>Manda l'elenco</button>` : ''}${voti.length ? '<button class="btn ghost" type="button" data-togli-voti>Togli le risposte</button>' : ''}</section>` : ''}
    <p class="mete"><b>Cerchi altri viaggi?</b> <a class="btn sec" href="#mete">Tutte le mete</a></p><p class="piede"><a class="btn ghost" href="#${mancante() < 0 ? 'proposte' : ''}">${mancante() < 0 ? 'Torna alle proposte' : 'Rispondi alle sei domande'}</a></p>`);
}
async function mandaElenco(b) {
  const L = await voci(S.lista().map(x => x.c)), testo = S.testoElenco(L.map(aMano), location.href.split('#')[0] + '#scegli-' + S.nelLink(L.map(v => v.c)));
  if (!L.length) return avviso('Non c\'è più nessun viaggio da mandare.');
  await manda({ text: testo }, testo, b, 'Il messaggio', 'Messaggio copiato');
}

// ——— l'elenco mandato da un amico: si toccano i cuori e si rimanda la scelta ———
const TAGLIATO = '<p class="nota">Il link è arrivato a metà, e qualche viaggio manca: fattelo rimandare, o copia tutto il messaggio.</p>';
const MALE = t => mostra(`<h2>${t}</h2><p class="mute">Il link è arrivato a metà, o i viaggi non si propongono più. Fattelo rimandare.</p>${daParteHTML()}<p class="mete"><b>Vuoi guardarti intorno?</b> <a class="btn sec" href="#mete">Tutte le mete</a></p>`);
async function scegli(s) {
  const qui = location.hash, x = S.dalLink(s), L = await voci(x?.L || []); if (location.hash !== qui) return;
  if (!L.length) return MALE('Questo elenco non si apre');
  // Chi lo aveva già messo da parte per un altro mese manda quello: si vede
  const mio = [{ nome: 'te', L: scelti().filter(c => L.some(v => v.id === S.idDi(c) && v.o.mese !== S.leggi(c).r.mese)) }];
  mostra(`<h2>${L.length === 1 ? 'Ti piace questo viaggio?' : 'Quale viaggio ti piace?'}</h2><p class="mute">Te lo chiede chi parte con te. Apri un viaggio per vederne i giorni, tocca il cuore se ti piace, poi manda la tua scelta.</p>${x.intero ? '' : TAGLIATO}
    ${elencoHTML(L, '#vedi-', mio)}${autori(L)}
    <form class="box insieme" data-scelta novalidate><h2>La tua scelta</h2><p data-conta role="status"></p><label>Come ti chiami?<input name="nome" maxlength="${S.LUNGO}" autocomplete="given-name" value="${esc(S.nome())}"></label><p class="avv" data-no role="alert" hidden>Scrivi il tuo nome: così si capisce di chi è la scelta.</p>
    <button class="btn wide" type="submit"></button><p class="small mute">Prepara un messaggio con il tuo nome e i viaggi che hai scelto: decidi tu a chi mandarlo, noi non lo riceviamo.</p></form>`);
  conta(box.querySelector('[data-scelta]'));
}
const scelti = () => (S.dalLink(location.hash.slice(8))?.L || []).map(c => S.mio(S.idDi(c))?.c).filter(Boolean);
function conta(f) {
  const n = scelti().length;
  f.querySelector('[data-conta]').textContent = n ? `Hai scelto ${viaggi(n)}. ${n === 1 ? 'Lo ritrovi' : 'Li ritrovi'} anche nella prima pagina, tra quelli messi da parte.` : 'Non hai ancora toccato nessun cuore.';
  f.querySelector('[type=submit]').textContent = n ? 'Manda la tua scelta' : 'Rispondi: nessuno di questi';
}
async function mandaScelta(f) {
  const nome = S.riga(f.nome.value), b = f.querySelector('[type=submit]'); f.querySelector('[data-no]').hidden = !!nome; if (!nome) return f.nome.focus();
  S.nome(nome); const L = await voci(scelti()), testo = S.testoVoto(nome, L.map(aMano), location.href.split('#')[0] + '#voto-' + S.votoNelLink({ nome, L: L.map(v => v.c) }));
  await manda({ text: testo }, testo, b, 'Il messaggio', 'Messaggio copiato');
}
// La scelta di un amico: un link lo può scrivere chiunque, quindi non salva niente da solo
async function voto(s) {
  const qui = location.hash, x = S.votoDalLink(s), L = await voci(x?.L || []); if (location.hash !== qui) return;
  if (!x || (!L.length && (x.L.length || !x.intero))) return MALE('Questa risposta non si apre');
  const gia = S.voti().some(v => S.chiave(v.nome) === S.chiave(x.nome));
  mostra(`<h2>${esc(x.nome)}: ${L.length ? L.length === 1 ? 'un viaggio scelto' : `${L.length} viaggi scelti` : 'nessuno di questi'}</h2>${!x.intero ? TAGLIATO : `<p class="mute">${L.length ? 'Aggiungi la risposta per vederla accanto ai viaggi messi da parte.' : 'I viaggi dell\'elenco non vanno bene. Aggiungi la risposta per ricordartelo.'} Resta su questo telefono.${gia ? ` Prende il posto di quella che ${esc(x.nome)} aveva già dato.` : ''}</p>
    <p><button class="btn wide" type="button" data-aggiungi>${gia ? 'Aggiorna la risposta' : 'Aggiungi la risposta'}</button></p>`}${elencoHTML(L, '#vedi-')}${autori(L)}`);
}
// Un viaggio con le sue risposte: quelle di chi guarda tornano appena si esce, come dalle mete. Il mese si può cambiare
function vedi(c, su) {
  const x = S.leggi(c), D = x && cat.destinazioni.find(D => D.routes.some(y => y.id === x.id)), route = D?.routes.find(y => y.id === x.id); if (!route) return nonCe();
  vere = r; r = { ...x.r, mese: 0 }; if (!uno(x.id)) r = A.risposte(route, D, R());
  mesi[x.id] = x.r.mese; varianti[x.id] = x.via; delete misura[x.id]; delete cambi[x.id]; if (x.m && window.MODIFICHE) cambi[x.id] = window.Cambia.nuovo(x.m); if (x.s && window.SU_MISURA) misura[x.id] = { gusti: new Set(), ids: x.s.split('~'), detto: '' };
  return viaggio(x.id, su);
}

// ——— un viaggio, giorno per giorno ———
// Le domande hanno solo il sommario: qui si legge la destinazione intera, una volta sola
const intere = {};
const prezza = (x, D, tempi) => C.prezza(x, D, tempi, cat.regole.limits.local_min);
// La terra sotto il percorso (mappa.js). Se non arriva, il viaggio si vede lo stesso, senza mappa
const terra = id => new Promise(ok => document.head.append(Object.assign(document.createElement('script'), { src: `catalogo/${id}/mappa.js`, onload: () => ok(window.MAPDATA), onerror: () => ok(null) })));
const intera = id => intere[id] ||= Promise.all([A.completa(leggi, id), leggi(id + '/tempi.json'), terra(id)]).then(([D, tempi, M]) => [{ ...D, routes: D.routes.map(x => prezza(x, D, tempi)) }, tempi, M]).catch(e => { delete intere[id]; throw e; });
// Un viaggio solo, con le risposte di adesso. null = non va bene
function uno(id) {
  const D = cat.destinazioni.find(D => D.routes.some(x => x.id === id)), x = D?.routes.find(x => x.id === id);
  return x ? A.uno(x, D, r, R(), mese0()) : null;
}
// #apri-<id>: chi arriva da una pagina del sito (strumenti/pagine.js) vede subito quel viaggio. Se le sue risposte non vanno bene, o non ci sono, valgono quelle del viaggio.
// #apri-<id>.<risposte>[.<variante>[.<tappe>[.<giorni cambiati>]]][.p<in quanti>] viene da "Manda a chi viene con te": valgono le risposte di chi manda, così tutti vedono lo stesso viaggio. Quelle di prima si possono rimettere
// In quanti si è (.p4) è il numero che chi manda ha accanto al prezzo; i link di prima non ce l'hanno. Un'app non ancora aggiornata la prende per una variante che non c'è, e apre lo stesso il viaggio
function apri(codice) {
  const [, resto, siamo] = codice.match(/^(.*?)(?:\.p(\d{1,2}))?$/), [id, n, via, cambiate, giorni] = resto.split('.'), D = cat.destinazioni.find(D => D.routes.some(x => x.id === id));
  if (!D) return nonCe();
  const mie = mancante() < 0 ? { ...r } : null, sue = V.risposte(n);
  if (sue) { r = sue; ospite = mie && V.numeri(mie) === V.numeri(sue) ? '' : V.numeri(sue); }   // con le stesse risposte è il proprio link, riaperto
  if (sue && uno(id)) { if (via) varianti[id] = via; if (cambiate && window.SU_MISURA) misura[id] = { gusti: new Set(), ids: cambiate.split('~'), detto: '' }; if (giorni && window.MODIFICHE) cambi[id] = window.Cambia.nuovo(giorni); }   // una variante, o un cambio, che non va più li toglie viaggio()
  else if (r = mie || {}, !mie || !uno(id)) r = A.risposte(D.routes.find(x => x.id === id), D, R());
  prima = mie && !stesse(mie, r) ? mie : null; chiPrima = null; salva();
  ospiti = sue && siamo >= V.PERSONE[0] && siamo <= V.PERSONE[1] ? Number(siamo) : 0;
  if (ospiti && ospiti !== chi.persone) { chiPrima = prima && chi; chi = { ...chi, persone: ospiti }; salvaChi(); }
  location.replace('#viaggio-' + id);
}
// Il link di una proposta, prima che il viaggio esista: porta con sé le risposte, la variante e le tappe cambiate
const codiceOra = () => S.codice({ id: prova.id, r: prova.r, via: varianti[prova.id], s: prova.scambiati, m: prova.modifiche });
const linkProposta = () => location.href.split('#')[0] + '#apri-' + codiceOra() + '.p' + quanti();
const mandaProposta = b => { const url = linkProposta(); return manda({ title: prova.route.name, url }, url, b, 'Il link', 'Link copiato'); };
async function manda(cosa, testo, b, titolo, detto) {
  const prima = b.textContent;
  if (navigator.share) try { await navigator.share(cosa); return true; } catch (e) { if (e.name === 'AbortError') return false; }   // se il foglio del telefono non si apre, si copia
  try { await navigator.clipboard.writeText(testo); } catch (e) { prompt(titolo, testo); return true; }
  b.textContent = detto; setTimeout(() => { b.textContent = prima; }, 2500);
  return true;
}
async function viaggio(id, su = prova?.id === id && prova.su || { href: '#proposte', t: 'Tutte le proposte' }) {
  const s = uno(id);
  if (!s) return location.replace('#proposte');
  const qui = location.hash;
  if (s.mesi && !s.mesi.includes(mesi[id])) mesi[id] = s.mese;
  const rr = { ...sue(s), mese: r.mese || mesi[id] };
  let D, tempi, M;
  // Chi arriva dal link di un amico guarda con le risposte di chi l'ha mandato (ospite): non gli si dice «le tue»
  const daAltri = su.href === '#proposte' && !!diUnAltro(), sua = t => daAltri ? t.replace(/\bhai (chiesto|scelto)\b/g, 'ha $1 chi ti ha scritto').replace('il tuo budget', 'il budget scelto') : t;
  const cima = (o, segno = '') => `<div class="pfoto grande"><a class="indietro" href="${esc(su.href)}">${daAltri ? 'Le proposte di chi ti ha scritto' : esc(su.t)}</a>${segno}${testata(o, 'h2', true)}</div>`;
  if (!intere[s.D.id]) mostra(`${cima(s)}<p class="mute carico" role="status">Carico i giorni…</p>`, 'anteprima');
  try { [D, tempi, M] = await intera(s.D.id); } catch (e) {
    console.error(e);
    if (location.hash === qui) mostra('<h2>Non riesco a caricare il viaggio</h2><p>Controlla la connessione e riprova.</p><button class="btn" type="button" data-riprova>Riprova</button> <a class="btn ghost" href="#proposte">Tutte le proposte</a>');
    return;
  }
  if (location.hash !== qui) return;   // nel frattempo si è andati altrove
  const scritto = D.routes.find(x => x.id === id), primo = scritto && A.valuta(scritto, D, rr, R());
  if (!primo) return location.replace('#proposte');
  // Il percorso com'è scritto e le sue varianti. Quelle che non vanno bene con queste risposte (o = null) si vedono, ma non si scelgono
  const vie = [{ id: '', o: primo }, ...(scritto.variants || []).map(x => ({ id: x.id, route: prezza(A.variante(scritto, D, x.id), D, tempi) })).map(x => ({ ...x, o: A.valuta(x.route, D, rr, R(), true) }))];
  if (!vie.find(x => x.id === varianti[id])?.o) delete varianti[id];
  let { o } = vie.find(x => x.id === (varianti[id] || ''));
  // «Su misura»: le tappe cambiate. Si ricontrollano ogni volta: con un altro mese o aeroporto un cambio può non reggere più
  const m = window.SU_MISURA && !window.MODIFICHE ? misura[id] ||= { gusti: new Set(), ids: [], detto: '' } : null;
  const tappe = m ? window.Scambi.opzioni(o.route, D, rr, tempi, cat.regole) : [];
  let fatte = [];
  if (m?.ids.length) {
    const x = window.Scambi.applica(o.route, D, rr, tempi, cat.regole, m.ids);
    fatte = x.fatte;
    if (fatte.length) o = A.valuta(x.route, D, rr, R(), true);
  }
  // «Cambia qualcosa»: i cambi accettati si ricontrollano ogni volta, come sopra. null = qui non si può cambiare niente
  const suo = window.MODIFICHE ? cambi[id] ||= window.Cambia.nuovo() : null, cambia = suo && window.Cambia.prepara({ com: o.route, D, tempi, regole: cat.regole, r: rr, terra: M, codice: x => '#vedi-' + S.codice({ id: x.route.id, r: rr }) }, suo);
  if (suo?.L.length && cambia) o = cambia.ora.o;
  const route = o.route;
  const base = b => o.D.bases[b]?.name || b;
  // Visitati da Daniele o solo dalle fonti: se sono tutti uguali basta la frase in alto
  const misto = new Set(o.days.flatMap(d => d.tappe.map(t => t.b.level))).size > 1;
  const tappa = ({ b }, ora) => `<li><b>${esc(b.name)}</b>${b.optional ? ' <span class="tag opt">Facoltativa</span>' : ''}${misto ? ` <span class="tag ${b.level === 'visited' ? 'ok' : 'fonti'}">${esc(A.LIVELLI[b.level])}</span>` : ''}<small>${[ora, 'circa ' + ore(b.duration_h), b.cost_eur == null ? 'prezzo da verificare' : b.cost_eur ? '~' + C.euro(b.cost_eur) : 'gratis', b.book_ahead && 'da prenotare prima'].filter(Boolean).join(' · ')}</small>
    <p>${esc(b.text)}</p>${b.optional && b.alternative ? `<p class="small"><b>In alternativa:</b> ${esc(b.alternative)}</p>` : ''}${chiude(b) ? `<p class="small">${esc(chiude(b))}.</p>` : ''}${b.warning ? `<p class="small avv"><b>Attenzione:</b> ${esc(b.warning)}</p>` : ''}</li>`;
  const passaggio = (x, ora) => `<li><b>${esc(A.nomePassaggio(o.D, x))}</b><small>${[ora, 'circa ' + ore(x.l.hours), C.biglietto(x.l), x.l.overnight && 'di notte', x.l.book_ahead && 'da prenotare prima'].filter(Boolean).join(' · ')}</small>
    ${C.salita(x) ? `<p>Si sale qui: ${esc(C.salita(x).name)}.</p>` : ''}${x.l.text ? `<p>${esc(x.l.text)}</p>` : ''}${x.new_car ? '<p class="small">All\'arrivo si prende un\'altra auto a noleggio.</p>' : ''}${chiude(x.l) ? `<p class="small">${esc(chiude(x.l))}.</p>` : ''}${x.l.warning ? `<p class="small avv"><b>Attenzione:</b> ${esc(x.l.warning)}</p>` : ''}</li>`;
  const G = C.guida(o.days, route, D, tempi, cat.regole.limits.local_min);
  const figure = A.figure(o.days.map(d => ({ t: d.title, L: d.tappe.map(({ b }) => ({ k: b.photo, n: b.name, opt: b.optional })) })));
  // Si apre il primo giorno con la foto e uno o due posti da vedere, che si legge in fretta: quello di arrivo spesso è solo un autobus
  const cerca = q => { const i = o.days.findIndex(q); return i < 0 ? null : i; }, aperto = cerca((d, i) => figure[i] && d.tappe.length && d.tappe.length < 3) ?? cerca((d, i) => figure[i] && d.tappe.length) ?? cerca(d => d.tappe.length) ?? cerca(d => d.programma.length) ?? 0;
  // Un giorno chiuso dice già che cosa si vede, quanto si viaggia. Gli avvisi no: li hanno sette giorni su dieci, e contarli spaventa senza dire quali contano. Un luogo che è già nel titolo non si ripete
  const vede = d => { const T = d.tappe.map(t => t.b), L = (T.some(b => !b.optional) ? T.filter(b => !b.optional) : T).map(b => b.name).filter(n => !d.title.toLowerCase().includes(n.toLowerCase())); return L.length > 4 ? `${L.slice(0, 3).join(', ')} e altri ${L.length - 3} luoghi` : L.join(', '); };
  const viaggia = (d, i) => { const n = {}; for (const { l } of d.programma) if (CORSE[l?.by]) n[l.by] = (n[l.by] || 0) + 1;
    return [G[i].h && C.guidaTesto(G[i].h) + ' di guida', ...Object.entries(n).map(([by, q]) => q === 1 ? CORSE[by][0] : `${q} ${CORSE[by][1]}`), d.over_limit && 'giornata lunga'].filter(Boolean).map(x => x.replace(/ /g, '\u00a0')).join(' · '); };
  const giorno = (d, i) => {
    const v = vede(d), t = viaggia(d, i);
    return `<details class="pday"${i === aperto ? ' open' : ''}><summary><span class="fig">${figure[i] ? `<img src="${foto(o, figure[i], true)}" alt="" loading="lazy">` : ''}<span class="n">${i + 1}</span></span><span><b>${esc(d.title)}</b>${v ? `<small class="vede">${esc(v)}</small>` : ''}${t ? `<small>${esc(maiu(t))}</small>` : ''}</span></summary>
      <div class="in">${d.over_limit ? `<p class="small avv"><b>Giornata lunga:</b> ${esc(d.over_limit)}</p>` : ''}${d.programma.length ? `<ul class="ptappe">${d.programma.map(x => (x.l ? passaggio : tappa)(x, Voli.oraDetta(x, date.map(g => C.piu(g, i))))).join('')}</ul>` : `<p class="mute">${{ arrival: 'Giorno di arrivo.', departure: 'Giorno di rientro.', transfer: 'Giorno di trasferimento.' }[d.kind] || ''}</p>`}
      ${d.via.length ? `<p class="small mute">Tolto dal programma: ${esc(nomi(d.via))}.</p>` : ''}${d.plan_b ? `<p class="small"><b>Piano B:</b> ${esc(d.plan_b)}</p>` : ''}</div></details>${notte(d, i)}`;
  };
  // La strada passa per i giorni: tra uno e l'altro, sul tratteggio, c'è il letto dove si arriva, con lo stesso segno della strada in alto. Chi resta più notti lo legge una volta, con un punto più grande
  const notte = (d, i) => {
    if (!d.base) return d.programma.some(x => x.l?.overnight) ? '<p class="dorme viva">Notte in viaggio</p>' : '';
    if (i && o.days[i - 1].base === d.base) return '';
    let n = 1; while (o.days[i + n]?.base === d.base) n++;
    return `<p class="dorme${i ? '' : ' inizio'}" style="--n:${Math.min(n, 7)}">${n === 1 ? 'Notte' : n + ' notti'} ${esc(`${A.prepA(base(d.base))} ${base(d.base)}`)}</p>`;
  };
  const porto = c => D.dest.airports.find(x => x.code === c).name, arrivo = porto(route.airport), rientro = porto(route.airport_out || route.airport);
  const date = Dettagli.date(route, D, rr, cat.regole), letti = [...new Set(o.days.map(d => d.base && base(d.base)).filter(Boolean))];
  // I giorni di chiusura che possono toccare questo viaggio nel mese scelto: il 25 dicembre non interessa a chi parte a maggio
  const giorniBuoni = date.length ? [...new Set(date.flatMap(g => o.days.map((_, i) => C.piu(g, i))))] : undefined, chiude = b => Voli.chiusure(b, null, giorniBuoni);
  prova = { id, su, route, D, tempi, date, r: rr, o, days: o.days, tolte: o.tolte, regole: cat.regole, chi, conto, salva() { salvaChi(); quantiInAlto(); }, cambi: tappe, modifiche: cambia && suo.L.at(-1) || '', scambiati: fatte.map(f => f.id).join('~'),
    altroMese: r.mese ? `${daAltri ? 'Chi ti ha scritto ha scelto' : 'Hai chiesto'} ${A.MESI[r.mese - 1]}: per un altro mese cambia la prima risposta.` : `Hai scelto ${A.MESI[rr.mese - 1]}: per un altro mese toccalo qui sopra, in "In che mese?".` };
  // La mappa com'è larga la colonna. Chi dorme sempre nello stesso posto ha una strada corta: basta bassa, se la terra disegnata arriva fino ai lati. Un viaggio tutto da nord a sud (Helsinki e Inari) la farebbe più alta dello schermo: resta alta 480, più stretta, con i nomi della stessa grandezza
  const disegno = () => {
    const c = Cartina(C.sullaMappa(o.days, route, D, G), M), w = matchMedia('(min-width:900px)').matches ? 400 : Math.min(Math.max(innerWidth - 32, 340), 420), vb = s => s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), dentro = ([x, y, l, h]) => x >= 0 && y >= 0 && x + l <= M.w && y + h <= M.h;
    const basso = letti.length === 1 && c.svg(null, 'hero', w, 1.5); if (basso && dentro(vb(basso))) return basso;
    const s = c.svg(null, 'hero', w), [, , l, h] = vb(s), stretta = 480 * l / h;
    return stretta < w * .99 ? `<div class="alta">${c.svg(null, 'hero', stretta)}</div>` : s;
  };
  const sapere = stagione(o, D, route, rr.mese), mesi1 = s.mesi?.length > 1, via = altroAeroporto(vie, scritto, porto, rr.mese, varianti[id] || '');
  if (pieghe.id !== id) pieghe = { id, L: new Set() };
  const piega = (k, titolo, ora, dentro) => `<details class="road piega" data-piega="${k}"${pieghe.L.has(k) || k === 'giorni' && (suo.L.length || suo.detto) ? ' open' : ''}><summary><span><b>${titolo}</b><small>${esc(ora)}</small></span></summary><div class="rbody">${dentro}</div></details>`;
  const attenti = [pocoSole(o, D, rr.mese), ...avvisi(o).map(sua)].filter(Boolean).map(esc);
  if (sapere.length) attenti.unshift(`<button class="lnk" type="button" data-sapere>Da sapere ${esc(A.aMese(rr.mese))}: ${sapere.length === 1 ? 'una cosa' : sapere.length + ' cose'} su questa stagione</button>`);
  const piccini = conPiccoli() ? perBambini(o) : null;
  const nPiccini = piccini ? piccini.attenti.length + piccini.bene.length : 0;
  if (nPiccini) attenti.unshift(`<button class="lnk" type="button" data-bambini>Con i bambini: ${nPiccini === 1 ? 'una cosa' : nPiccini + ' cose'} da sapere</button>`);
  mostra(`${cima(o, cuore(codiceOra(), route.name))}
    <div class="colonne scegli"><div class="sinistra"><div class="presenta"><div class="insintesi">${strada(o)}${quattro(perQuanti() || o)}${perQuanti() ? `<div class="gente"><p><span id="lgente">In quanti siete?</span><b aria-live="polite"></b></p><div class="conta" role="group" aria-labelledby="lgente"><button type="button" data-gente="-1" aria-label="Una persona in meno">−</button><output></output><button type="button" data-gente="1" aria-label="Una persona in più">+</button></div></div>` : ''}<button class="btn sec" type="button" data-manda aria-live="polite">${mandaA()}</button></div>${daAltri ? '<p class="nota">Questo viaggio te l\'ha mandato un\'altra persona: ' + (ospiti === quanti() ? 'mese, giorni, budget e numero di persone' : 'mese, giorni e budget') + ' sono quelli che ha scelto. <a href="#1">Rispondi tu</a></p>' : ''}<p class="racconto">${esc(o.route.text)}</p>
    <div class="azioni">${mesi1 ? '<button class="btn sec" type="button" data-mesi>Cambia mese</button>' : ''}${cambia ? `<button class="btn sec" type="button" data-cambia>${suo.L.length ? 'Cambiato da voi: vedi che cosa' : 'Cambia qualcosa'}</button>` : ''}</div>
    ${attenti.length ? `<ul class="attenti">${attenti.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>
    ${date.length ? `<div class="barra"><span><b>Quando partite?</b><small>${maiu(A.aMese(rr.mese))}</small></span><button class="btn" type="button" data-date>Scegli la data</button></div>` : ''}<h2 class="gg">Giorno per giorno</h2>
    <p class="small mute gg2">Tocca un giorno: dentro ci sono orari, prezzi, avvisi e spesso un piano B.</p>
    <div class="dopo"><div class="giorni">${o.days.map(giorno).join('')}</div>
    ${sapere.length ? `<section class="stagione"><h2 tabindex="-1">Da sapere ${esc(A.aMese(rr.mese))}</h2>${[sapere.slice(0, BREVI), sapere.slice(BREVI)].map(L => `<ul class="attenti">${L.map(g => `<li>${esc(g.text)}</li>`).join('')}</ul>`).map((u, i) => !i ? u : sapere.length > BREVI ? `<details><summary>${sapere.length - BREVI === 1 ? 'Ancora una cosa' : `Altre ${sapere.length - BREVI} cose`} da sapere</summary>${u}</details>` : '').join('')}</section>` : ''}
    ${piccini ? `<section class="stagione piccini"><h2 tabindex="-1">Con i bambini</h2>${nomeFrase(piccini.attenti, 'attenti')}${nomeFrase(piccini.bene, 'si')}<p class="small mute">${nPiccini ? 'Degli altri luoghi' : 'Di questi luoghi'} non abbiamo controllato se vanno bene per i bambini, né i limiti d'età: guardate i siti ufficiali prima di prenotare.</p></section>` : ''}
    ${mesi1 || via.scegli || cambia ? `<h2>Adattalo a voi</h2>${mesi1 ? piega('mese', 'In che mese?', maiu(A.MESI[rr.mese - 1]), `<p class="small mute">Questo viaggio va bene ${esc(neiMesi(s.mesi))}. Cambiando mese possono cambiare il clima e qualche tappa.</p>
    <div class="chips wrap" role="group" aria-label="Mese del viaggio">${s.mesi.map(m => `<button type="button" data-mese="${m}" aria-pressed="${m === rr.mese}">${esc(maiu(A.MESI[m - 1]))}</button>`).join('')}</div>`) : ''}${via.scegli ? piega('via', 'Altro aeroporto?', via.ora, via.scegli) : ''}${cambia ? piega('giorni', 'Cambia i giorni', 'Un giorno in più o in meno, un posto da togliere o da aggiungere', '<div data-riquadro></div>') : ''}` : ''}${via.scegli ? '' : `<p class="small mute">${esc(via.ora)}. Per ora questo viaggio è preparato solo così.</p>`}${m ? suMisura(D, m, tappe, fatte) : ''}
    ${!o.costo && o.route.budget_note ? `<p class="small mute">${esc(o.route.budget_note)}</p>` : ''}${ingressi(o)}${o.biglietti ? `<p class="small mute">Treni, traghetti e altri passaggi con prezzo noto: circa ${euro(o.biglietti)} a persona in tutto.</p>` : ''}${nonContati(o) ? `<p class="small mute">${esc(nonContati(o))}</p>` : ''}${conosciuti(o)}
    <p class="credit">${credito(o, o.route.photo).replace('Foto', 'Foto in alto')}. Foto dei giorni: ${creditiGiorni(o, figure)}.</p></div>
    </div>
    <div class="lato">${M ? `<div class="hero vmap" role="img" aria-label="${esc(`Mappa del percorso. Si arriva ${A.prepA(arrivo)} ${arrivo}, si dorme ${letti.map(n => `${A.prepA(n)} ${n}`).join(', ')}, si riparte da ${rientro}.`)}">${disegno()}</div>` : ''}<div class="corsa"><div class="fianco">${date.length ? `<form class="box parti" data-parti><h2>Quando partite?</h2>
      ${Dettagli.campi(prova)}
      <p class="small">Daniele può vedere i viaggi creati qui, per migliorarli e aiutarti. Non servono dati personali. <a href="?privacy">Che cosa si salva</a></p>
      <button class="btn wide" type="submit">Crea il mio viaggio</button>
      <p class="small mute">Si apre come un'app e ha un suo link: lo mandate a chi parte con voi.</p></form>`
    : `<div class="nota">Con queste risposte non c'è un giorno di partenza adatto ${esc(A.aMese(rr.mese))}: il viaggio finirebbe in un mese in cui non si può fare.</div>`}</div></div></div></div>`, 'anteprima');
  quantiInAlto(); seguiBarra();
  modulo = date.length ? Dettagli.attiva(box.querySelector('[data-parti]'), prova) : null;
  if (cambia) window.Cambia.attiva(box.querySelector('[data-riquadro]'), cambia, suo, cambiaGiorni);
}
// In quanti si è, accanto al prezzo in alto: lo stesso numero, lo stesso conto e la stessa memoria del modulo in fondo (Componi.costo). Chi lo cambia da una parte lo vede cambiare dall'altra.
// perQuanti: il viaggio con il costo per quanti si è davvero; null se manca un prezzo, e allora in alto non si chiede
const quanti = () => Math.min(V.PERSONE[1], Math.max(V.PERSONE[0], chi.persone || 2));
const mandaA = () => quanti() === 1 ? 'Manda a un amico' : 'Manda a chi viene con te';   // chi parte da solo non ha nessuno che viene con lui
function perQuanti() {
  const { o, route, D, r: rr } = prova, costo = window.Costi.calcola(route, D, { mese: rr.mese, persone: quanti(), biglietti: o.days.flatMap(d => d.programma).reduce((s, x) => s + ((x.b || x.l).cost_eur || 0), 0) }, R().costs);
  return o.costo && costo ? { ...o, costo } : null;
}
function quantiInAlto() {
  const g = box.querySelector('.gente'), x = g && perQuanti(), n = quanti(); if (!x) return;
  box.querySelector('.insintesi .fatti4').outerHTML = quattro(x);
  g.querySelector('b').textContent = n === 1 ? 'Una persona sola' : `Per ${n}: circa ${euro(x.costo.tutti)}`;
  g.querySelector('output').textContent = n; box.querySelector('.insintesi > [data-manda]').textContent = mandaA();
  const qui = document.activeElement;
  for (const b of g.querySelectorAll('[data-gente]')) b.disabled = n === V.PERSONE[b.dataset.gente < 0 ? 0 : 1];
  if (qui?.disabled && g.contains(qui)) g.querySelector('[data-gente]:enabled').focus({ preventScroll: true });   // il pulsante arrivato in fondo si spegne: la tastiera passa all'altro
}
// Il tocco in alto è un tocco sul modulo, che rifà il conto e i voli. Senza date adatte il modulo non c'è
function gente(piu) {
  const b = box.querySelector(`[data-parti] [data-conta="${piu}"]`); if (b) return b.click();
  chi.persone = Math.min(V.PERSONE[1], Math.max(V.PERSONE[0], quanti() + Number(piu))); salvaChi(); quantiInAlto();
}
// Quello che si può cambiare sta chiuso sotto i giorni. Se la pagina si ridisegna resta aperto quello che si era aperto
let pieghe = { L: new Set() };
box.addEventListener('toggle', e => { const k = e.target.dataset?.piega; if (k) pieghe.L[e.target.open ? 'add' : 'delete'](k); }, true);
const spiega = k => { const d = box.querySelector(`[data-piega=${k}]`); d.open = true; return d; };
// Sul telefono «Scegli la data» resta in basso, finché non si vede il modulo: è l'unico pulsante arancione. Sul computer il modulo è accanto ai giorni
let barraOsserva;
function seguiBarra() {
  barraOsserva?.disconnect();
  const b = box.querySelector('.barra'); if (!b) return;
  // Lo schermo si allunga all'infinito in su: così conta solo se il modulo è ancora sotto, anche saltando da un punto all'altro
  barraOsserva = new IntersectionObserver(L => { b.hidden = L.at(-1).isIntersecting; }, { rootMargin: '99999px 0px 0px 0px' }); barraOsserva.observe(box.querySelector('[data-parti]'));
}
// Accettato o tolto un cambio: la pagina si rifà e si torna al riquadro, che dice che cosa è cambiato
async function cambiaGiorni() {
  await rifai(); segui();
  const t = box.querySelector('#cambia'); t?.focus({ preventScroll: true }); t?.scrollIntoView({ block: 'start' });
}
// La pagina si ridisegna, ma restano il giorno scelto e gli orari degli aeroporti che non cambiano
async function rifai() {
  const { id, route: prima } = prova, [g, a, h] = ['parti', 'atterra', 'decolla'].map(c => modulo?.campo(c)), fine = x => x.airport_out || x.airport;
  await viaggio(id);
  if (!modulo || !prova.date.includes(g)) return;
  modulo.metti('parti', g);
  if (prova.route.airport === prima.airport) modulo.metti('atterra', a);
  if (fine(prova.route) === fine(prima)) modulo.metti('decolla', h);
  modulo.rientra(); modulo.voli();
}

// «Su misura»: si tocca cosa piace, e cambiano al massimo due tappe con altre della stessa zona. Se non c'è niente da cambiare non si vede
function suMisura(D, m, L, fatte) {
  const S = window.Scambi, G = S.gusti(L, D), nome = i => esc(D.blocks[i].name);
  if (!G.length && !fatte.length) return '';
  return `<section class="box sumisura" aria-labelledby="su-misura"><h2 id="su-misura" tabindex="-1">Su misura per voi</h2>${fatte.length
    ? `<ul>${fatte.map(f => `<li>Giorno ${f.giorno + 1}: <b>${nome(f.metti)}</b> al posto di «${nome(f.via)}».</li>`).join('')}</ul><button class="btn ghost" type="button" data-come-era>Rimetti com'era</button>`
    : `<p class="small">Cosa vi piace di più? Possono cambiare una o due tappe, con altre della stessa zona.</p>
    <div class="chips wrap" role="group" aria-label="Cosa vi piace">${G.map(g => `<button type="button" data-gusto="${g}" aria-pressed="${m.gusti.has(g)}">${esc(S.GUSTI[g][0])}</button>`).join('')}</div>
    <button class="btn sec" type="button" data-adatta${m.gusti.size ? '' : ' disabled'}>Adatta le tappe</button>`}<p class="small" role="status">${esc(m.detto)}</p></section>`;
}
// La pagina si ridisegna dov'era
function ridisegna() {
  const y = scrollY;
  viaggio(prova.id).then(() => { segui(); scrollTo(0, y); box.querySelector('#su-misura')?.focus({ preventScroll: true }); });
}
// La scelta: l'AI se c'è il servizio; se non c'è, o non risponde, la regola semplice di scambi.js
async function adatta(b) {
  const id = prova.id, m = misura[id], { D, cambi: L } = prova, qui = location.hash;
  b.disabled = true; b.textContent = 'Un momento…';
  let scelte = null;
  if (window.SU_MISURA !== 'regole') try {
    const x = await fetch(window.SU_MISURA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(12000),
      body: JSON.stringify({ dest: D.id, gusti: [...m.gusti], opzioni: L.slice(0, 40).map(({ giorno, via, metti }) => ({ giorno, via, metti })) }) });
    if (x.ok) scelte = (await x.json()).scelte.map(i => L[i]?.id).filter(Boolean);
  } catch (e) { console.warn(e); }
  m.ids = scelte || window.Scambi.scegli(L, D, m.gusti);
  m.detto = m.ids.length ? '' : 'Il viaggio è già adatto a voi: non cambiamo niente.';
  if (location.hash === qui) ridisegna();
}

// "Altro aeroporto?": le varianti scritte nel catalogo, con quello che si perde e si guadagna. L'app non ne inventa: se non ce ne sono lo dice
function altroAeroporto(vie, scritto, porto, mese, ora) {
  const dove = x => { const a = porto(x.airport), z = porto(x.airport_out || x.airport); return a === z ? `Arrivo e rientro: ${a}` : `Arrivo ${A.prepA(a)} ${a}, rientro da ${z}`; };
  if (vie.length < 2) return { ora: dove(scritto) };
  const durate = new Set(vie.map(x => (x.route || scritto).days.length)).size > 1;
  return { ora: dove(vie.find(x => x.id === ora).route || scritto), scegli: `<p class="small mute">Se con altri aeroporti trovate voli migliori, questo viaggio si può fare anche così. I giorni cambiano con la scelta.</p>
    <div class="scelte vie" role="group" aria-label="Aeroporto di arrivo e di rientro">${vie.map(x => { const w = x.route || scritto; return `<button type="button" data-variante="${esc(x.id)}" aria-pressed="${x.id === ora}"${x.o ? '' : ' disabled'}><b>${esc(dove(w))}</b><small>${esc([durate && w.days.length + ' giorni.', x.id ? w.text : 'Il viaggio com\'è nella proposta.', !x.o && (w.months.includes(mese) ? 'Non va bene con le tue risposte.' : `Non si può fare ${A.aMese(mese)}.`)].filter(Boolean).join(' '))}</small></button>`; }).join('')}</div>` };
}
// Cambiata la variante restano il giorno scelto e gli orari degli aeroporti che non cambiano, e la pagina non salta
const cambiaVia = b => { varianti[prova.id] = b.dataset.variante; return dovEra(b, rifai, '[data-variante][aria-pressed=true]'); };
// I giorni stanno sopra e possono diventare più lunghi o più corti: resta fermo quello che si è toccato, e segui() ricorda la scelta
async function dovEra(b, fai, chi) {
  const y = b.getBoundingClientRect().top;
  await fai(); segui();
  const ora = box.querySelector(chi);
  ora?.focus({ preventScroll: true }); if (ora) scrollBy(0, ora.getBoundingClientRect().top - y);
}

// Il costo per quanti si è, con le parti di cui è fatto. Il numero scritto nel percorso non dice per quante persone vale: da soli non basta, e non si fa un totale
function conto(n) {
  const { o, route, D, r: rr } = prova, x = C.costo(route, o.days, D, rr.mese, n, R().costs), voi = n === 1 ? 'una persona' : n + ' persone';
  if (!x) return o.costo ? `<p class="small mute">Il costo per ${voi} è ancora da calcolare.</p>` : !route.budget_day_eur ? '' : `<p class="small mute">${n === 1 ? `Da soli si spende più di ${euro(route.budget_day_eur)} al giorno: ${route.vehicle === 'public' ? 'la camera non si divide' : 'l\'auto e la camera non si dividono'}.`
    : `In tutto circa ${euro(Math.round(route.budget_day_eur * route.days.length * n / 10) * 10)} per ${voi}, senza il volo.`}</p>`;
  // Il totale e che cosa ne resta fuori si leggono sempre; di che cosa è fatto, con un tocco, come in Programma
  return `<details class="road"><summary><span><b>${esc(x.giorno)}</b><small>${esc(['È una stima.', x.tutto, x.fuori].filter(Boolean).join(' '))}</small></span></summary><div class="rbody"><dl class="costo">${x.parti.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p class="small mute">${esc(x.nota)}</p></div></details>`;
}
// In quanti e da dove si ricorda per la prossima volta
const salvaChi = () => { contaGente(); try { localStorage.setItem(K_CHI, JSON.stringify(chi)); } catch (e) {} };

let prova, modulo, nuovo;   // il viaggio aperto in questo momento, il modulo dei dettagli (dettagli.js) e il codice di quello che si sta creando
box.addEventListener('submit', async e => {
  if (e.target.matches('[data-scelta]')) { e.preventDefault(); return mandaScelta(e.target); }
  if (!e.target.matches('[data-parti]')) return;
  e.preventDefault();
  const { route, D, r: rr } = prova, no = modulo.problema();
  if (no) return modulo.avvisa(no);
  // Il codice resta lo stesso se si riprova: così una risposta persa per strada non crea due viaggi
  const v = V.pulito({ dest: D.id, route: route.id, r: rr, ...chi, flessibile: !r.mese, ...modulo.leggi(), variante: varianti[route.id], ...(prova.modifiche ? { modifiche: prova.modifiche } : { scambi: prova.scambiati }) }), che = JSON.stringify(v);
  if (nuovo?.che !== che) nuovo = { che, id: B.codice(), k: B.codice() };
  const btn = e.target.querySelector('[type=submit]'), testo = btn.textContent, { id, k } = nuovo;
  btn.disabled = true; btn.textContent = 'Creo il viaggio…'; modulo.avvisa('');
  try { await B.crea(id, k, v); } catch (err) {
    console.error(err);
    btn.disabled = false; btn.textContent = testo;
    // La scadenza parte dalla data del telefono: se è sbagliata di giorni il database la rifiuta. Rifiuta anche i giorni cambiati, se nella console ci sono ancora le regole di prima
    modulo.avvisa(`Non riesco a creare il viaggio. Controlla ${err.stato === 'PERMISSION_DENIED' ? 'che la data del telefono sia giusta' : 'la connessione'} e riprova.${err.stato === 'PERMISSION_DENIED' && v.modifiche ? ' Se è giusta, per ora un viaggio con i giorni cambiati non si può creare: con «Rimetti com\'era» si crea quello di prima.' : ''}`);
    return;
  }
  V.ricorda(id, route.name, { v, k });
  // «Con bambini» segue il viaggio, ma resta su questo telefono: nel database non va (app.js, conBambini)
  if (conPiccoli()) try { localStorage.setItem(`trip:${id}:ui:bambini`, 'true'); } catch (err) {}
  location.href = '?v=' + id;
});

// ——— navigazione ———
// «Raccontaci il viaggio» (verifica.js): che cosa gli serve di questa pagina. Le risposte cambiano solo in fine(), quando chi scrive le ha controllate; quelle di prima si possono rimettere
const racconto = { mostra, get cat() { return cat; }, get Q() { return Q; }, meta(id, mese, nomi) { quando = mese; posto = nomi?.length ? { id, nomi } : null; location.hash = 'mete-' + id; }, pieno: () => mancante() < 0, adesso: () => maiu([...risposteDate().map(q => q.s(r[q.k]).toLowerCase()), ...(r.senza ? ['senza auto'] : []), ...(nomiVoglie(r) ? [nomiVoglie(r)] : [])].join(', ')),
  fine(nuove, gente) { prima = mancante() < 0 && !stesse(r, nuove) ? r : null; chiPrima = prima && chi; r = nuove; salva(); chi = { ...chi, ...gente }; salvaChi(); posti.proposte = 0; location.hash = 'proposte'; } };
// Le sei domande e le mete si vedono con la prima parte dei file (loader.js). Per tutto il resto serve la seconda: chi tocca prima che sia arrivata la aspetta qui, sulla pagina dov'è
const SUBITO = /^([1-6]|mete(-.*)?)?$/, qui = () => location.hash.slice(1);
let tutto = false, inArrivo = null;
const serve = () => inArrivo ||= (() => {
  const lento = setTimeout(() => { if (!SUBITO.test(qui()) && box.firstChild) avviso('Un momento, sto caricando…'); }, 500);
  return Resto().then(() => { C = window.Componi; tutto = true; if (cat && vista !== qui()) vai(); }, e => {
    console.error(e); if (SUBITO.test(qui())) inArrivo = null;   // qui non servono: lo si dice quando servono
    else mostra('<div class="empty"><h2>Non riesco ad aprire la pagina</h2><p>Controlla la connessione e riprova.</p><button class="btn" type="button" data-riprova>Riprova</button></div>');
  }).finally(() => clearTimeout(lento));
})();
function vai() {
  if (!tutto && !SUBITO.test(qui())) return void serve();
  if (vere) { r = vere; vere = null; prova = null; }
  document.querySelector('.toast')?.remove();
  const h = location.hash.slice(1), m = mancante(), da = vista; vista = h;
  // Tornando indietro da una scheda l'elenco si ritrova dov'era, e la tastiera è sul viaggio appena guardato
  const dov = prefisso => { if (vista === h && (prefisso.test ? prefisso.test(da) : da.startsWith(prefisso))) {
    scrollTo(0, posti[h] || 0); const a = [...box.querySelectorAll('a[href]:not([tabindex="-1"])')].find(a => a.hash === '#' + da), y = a?.getBoundingClientRect(); if (y && y.bottom > 0 && y.top < innerHeight) a.focus({ preventScroll: true });
  } };
  if (h === 'racconto' && window.Verifica) return Verifica.apri(racconto);
  if (h === 'racconta' && window.Verifica && window.RACCONTA && m < 0) return Verifica.scrivi();
  if (h === 'mete') posto = null;
  if (h === 'mete') return mete(), dov('mete-');
  if (h.startsWith('mete-')) return meta(h.slice(5)), dov('scheda-');
  if (h.startsWith('scheda-')) return guarda(h.slice(7));
  if (h.startsWith('apri-')) return apri(h.slice(5));
  if (h === 'da-parte') return daParte().then(() => dov(/^(salvato|vedi)-/));
  if (h.startsWith('scegli-')) return scegli(h.slice(7)).then(() => dov('vedi-'));
  if (h.startsWith('voto-')) return voto(h.slice(5)).then(() => dov('vedi-'));
  if (h.startsWith('salvato-')) { const x = S.mio(h.slice(8)); return x ? vedi(x.c, { href: '#da-parte', t: 'Messi da parte' }) : location.replace('#scheda-' + h.slice(8)); }
  if (h.startsWith('vedi-')) return vedi(h.slice(5), /^(scegli|voto)-/.test(da) ? { href: '#' + da, t: 'L\'elenco' } : { href: '#da-parte', t: 'Messi da parte' });
  if (/^[1-6]$/.test(h) && (m < 0 || h - 1 <= m)) return domanda(h - 1);
  if (!h && m === 0) return domanda(0);
  if (m >= 0) return location.replace('#' + (m + 1));
  if (h.startsWith('viaggio-')) return viaggio(h.slice(8));
  if (h !== 'proposte') return location.replace('#proposte');
  proposte(); dov('viaggio-');
}
// Dov'era ogni elenco quando se n'è aperta una scheda
const posti = {}; let vista = '';
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) posti[vista] = scrollY; });
const morbido = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const vaiA = (e, fuoco = e) => { e.scrollIntoView({ behavior: morbido() }); if (!fuoco.matches('summary')) fuoco.tabIndex = -1; fuoco.focus({ preventScroll: true }); };
// Rifà la pagina e resta dov'era, con il fuoco su quello appena toccato, che è rinato
async function fermo(fai, chi) { const y = scrollY; await fai(); scrollTo(0, y); box.querySelector(chi)?.focus({ preventScroll: true }); annuncia(); }
// Chi ascolta sente com'è cambiato l'elenco: quanti viaggi, e qual è il primo. Il pulsante toccato è lo stesso, e da solo non lo dice
const ascolta = Object.assign(document.createElement('p'), { className: 'sr' }); ascolta.setAttribute('role', 'status'); box.after(ascolta);
function annuncia() { ascolta.textContent = ''; setTimeout(() => { ascolta.textContent = ['h2', '.prop h3'].map(s => box.querySelector(s)?.textContent).filter(Boolean).join('. '); }, 150); }
// Le risposte cambiano con un tocco e le proposte si rifanno. Quelle di prima si possono rimettere
function cambiaRisposte(fai) { prima = { ...r }; chiPrima = null; fai(); salva(); }
// Che cosa fa ogni pulsante: il nome è il suo data-… nell'HTML, v il valore. L'ordine non conta, un pulsante ne ha uno solo di questi
const AZIONI = {
  // le domande
  v: v => rispondi(Number(v)),
  avanti: () => rispondi(Number(box.querySelector('input[type=range]').value)),
  vai: v => { location.hash = v; },
  ricomincia() { r = {}; prima = null; salva(); location.hash = 1; },
  // le proposte
  cambi(v, b) {
    cambiaRisposte(() => { const x = JSON.parse(v); for (const k in x) r = A.chiudi(r, k); Object.assign(r, x); });
    posti.proposte = 0; if (b.dataset.apri) location.hash = 'viaggio-' + b.dataset.apri; else proposte();
  },
  offerta: v => prendiOfferta(+v),
  ovunque() { cambiaRisposte(() => { const { dove, ...x } = r; r = x; }); proposte(); },
  rimetti(v) {
    cambiaRisposte(() => { const c = id => cat.destinazioni.some(D => D.id === id); r.via = r.via.filter(v === 'viaggi' ? c : id => id !== v); if (!r.via.length) delete r.via; });
    proposte();
  },
  prima() { r = prima; prima = null; salva(); if (chiPrima) { chi = chiPrima; chiPrima = null; salvaChi(); } proposte(); },
  senza() { if (r.senza) delete r.senza; else r.senza = true; prima = null; salva(); fermo(proposte, '[data-senza]'); },
  voglia(k) { const L = A.voglie(r); r.voglie = L.includes(k) ? L.filter(x => x !== k) : [...L, k]; if (!r.voglie.length) delete r.voglie; prima = null; salva(); fermo(proposte, `[data-voglia=${k}]`); },
  cosa(k) { r.cose = A.cose(r).filter(x => x !== k); if (!r.cose.length) delete r.cose; prima = null; salva(); fermo(proposte, '.filtri summary'); },
  confronta() { const d = box.querySelector('.confronto'); d.open = true; vaiA(d, d.querySelector('summary')); },
  viaMio: (v, b) => toglieMio(b),
  // un viaggio
  mese(v, b) { mesi[prova.id] = Number(v); dovEra(b, () => viaggio(prova.id), '[data-mese][aria-pressed=true]'); },
  mesi() { const d = spiega('mese'); vaiA(d, d.querySelector('summary')); },
  bambini() { const s = box.querySelector('.piccini'); vaiA(s, s.querySelector('h2')); },
  sapere() { const s = box.querySelector('.stagione:not(.piccini)'), d = s.querySelector('details'); if (d) d.open = true; vaiA(s, s.querySelector('h2')); },
  variante: (v, b) => cambiaVia(b),
  manda: (v, b) => mandaProposta(b),
  gente: v => gente(v),
  date() { const f = box.querySelector('[data-parti]'); vaiA(f, f.querySelector('h2')); },
  cambia() { spiega('giorni'); vaiA(box.querySelector('#cambia')); },
  gusto(g, b) { const G = misura[prova.id].gusti; if (!G.delete(g)) G.add(g); b.setAttribute('aria-pressed', G.has(g)); box.querySelector('[data-adatta]').disabled = !G.size; },
  adatta: (v, b) => adatta(b),
  comeEra() { Object.assign(misura[prova.id], { ids: [], detto: '' }); ridisegna(); },
  // i viaggi messi da parte
  cuore: (v, b) => toccaCuore(b),
  butta(v, b) { S.togli(v); b.closest('p').remove(); },
  elenco: (v, b) => mandaElenco(b),
  aggiungi() { S.aggiungi(S.votoDalLink(location.hash.slice(6))); location.replace('#da-parte'); },
  togliVoti() { if (confirm('Togliere le risposte degli amici da questo telefono? I messaggi restano nella chat: da lì si possono aggiungere di nuovo.')) { S.togliVoti(); daParte(); } },
  riprova: () => location.reload()
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act === 'tema-flip') { temaSet(temaDark() ? 'chiaro' : 'scuro'); return temaIcon(); }
  const k = Object.keys(b.dataset).find(k => Object.hasOwn(AZIONI, k)); if (k) AZIONI[k](b.dataset[k], b);
});

temaIcon(); box.hidden = false;
if (!SUBITO.test(qui()) || (!qui() && 'fatica' in r)) serve();   // si apre su una pagina che vuole tutto: si parte insieme al catalogo
A.carica(leggi).then(c => {
  cat = c; contaGente(); Q = domande(); window.Verifica?.usa(racconto); addEventListener('hashchange', vai); vai(); serve();
}).catch(e => { console.error(e); Resto().catch(() => {}); mostra('<div class="empty"><h2>Non riesco a caricare i viaggi</h2><p>Controlla la connessione e riprova.</p><button class="btn" type="button" data-riprova>Riprova</button></div>'); });
})();
