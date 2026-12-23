// Le sei domande e le proposte. La pagina segue l'indirizzo: #1…#6 le domande, #proposte, #viaggio-<id>.
// Così il tasto indietro funziona da solo. Le risposte restano su questo telefono.
(function () {
const A = window.Abbina, C = window.Componi, V = window.Viaggi, B = window.Database, box = document.getElementById('crea'), K = 'crea-viaggi:risposte';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const maiu = s => s[0].toUpperCase() + s.slice(1);
const euro = n => n.toLocaleString('it-IT', { maximumFractionDigits: 0 }) + ' €';
const ore = h => { const m = Math.round(h * 60), o = Math.floor(m / 60), r = m % 60; return [o && o + ' h', r && r + ' min'].filter(Boolean).join(' '); };

const leggi = f => fetch('catalogo/' + f).then(x => { if (!x.ok) throw new Error(f + ' ' + x.status); return x.json(); });
const oggi = () => new Date().toLocaleDateString('sv-SE');   // aaaa-mm-gg, nell'ora del telefono
const con = (prep, s) => C.con(prep, s, { day: 'numeric', month: 'long', year: 'numeric' });
let cat, r = {};
try { r = JSON.parse(localStorage.getItem(K)) || {}; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(r)); } catch (e) {} };

const R = () => cat.regole.matching;
const FATICA = ['Per tutti', 'Passeggiate facili', 'Mezza giornata a piedi o in acqua', 'Impegnativo', 'Molto impegnativo'];
const SELVAGGIO = ['Comodo: città e paesi', 'Soprattutto comodo', 'Un po\' e un po\'', 'Soprattutto selvaggio', 'Lontano da tutto'];
const BUDGET = ['Basso', 'Medio', 'Alto'], CLIMA = ['Freddo', 'Mite', 'Caldo'];
// Ogni domanda: chiave, titolo, spiegazione, scelte [valore, nome, dettaglio], forma, valori ammessi, riassunto
const domande = () => {
  const [g1, g2] = R().days, [b1, b2] = R().budget_day_eur, [t1, t2] = R().tmax_c;
  return [
    { k: 'mese', t: 'Quando vuoi partire?', p: 'Il mese decide cosa è aperto e cosa è sicuro.', forma: 'tre', v: A.MESI.map((m, i) => [i + 1, maiu(m)]), s: v => maiu(A.MESI[v - 1]) },
    { k: 'giorni', t: 'Quanti giorni hai?', p: 'Conta anche il giorno di arrivo e quello di rientro.', forma: 'quattro', v: Array.from({ length: g2 - g1 + 1 }, (_, i) => [g1 + i, String(g1 + i)]), s: v => v + ' giorni' },
    { k: 'budget', t: 'Quanto vuoi spendere al giorno?', p: 'A persona, senza il volo.', forma: 'una', v: [[0, 'Basso', `fino a ${b1} €`], [1, 'Medio', `da ${b1} a ${b2} €`], [2, 'Alto', `oltre ${b2} €`]], s: v => 'Budget ' + BUDGET[v].toLowerCase() },
    { k: 'clima', t: 'Che clima cerchi?', p: 'Guardiamo la temperatura massima media del mese.', forma: 'una', v: [[2, 'Caldo', `da ${t2} °C in su`], [1, 'Mite', `da ${t1} a ${t2} °C`], [0, 'Freddo', `sotto i ${t1} °C`]], s: v => CLIMA[v] },
    { k: 'selvaggio', t: 'Selvaggio o comodo?', p: 'Sposta il cursore.', forma: 'cursore', v: SELVAGGIO.map((n, i) => [i + 1, n]), s: v => SELVAGGIO[v - 1] },
    { k: 'fatica', t: 'Quanta fatica vuoi fare?', p: 'Non ti proponiamo tappe più faticose, se non facoltative e con un\'alternativa.', forma: 'una', v: FATICA.map((n, i) => [i + 1, n, `${i + 1} su 5`]), s: v => 'Fatica ' + v + ' su 5' }
  ];
};
let Q;
const valida = q => q.v.some(([v]) => v === r[q.k]);
const mancante = () => Q.findIndex(q => !valida(q));

function mostra(html) {
  box.innerHTML = html;
  scrollTo(0, 0);
  const h = box.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
}

// I viaggi già creati o aperti su questo telefono
const miei = () => { const L = V.miei(); return L.length ? `<h2 class="vicini">I tuoi viaggi</h2><ul class="miei">${L.map(x => `<li><a href="?v=${esc(x.id)}"><b>${esc(x.nome)}</b><small>${esc(con('dal', V.dati(x).start))}</small></a></li>`).join('')}</ul>` : ''; };

// ——— domande ———
function domanda(i) {
  const q = Q[i], ora = r[q.k];
  const scelte = q.forma === 'cursore'
    ? `<div class="cursore"><output id="cval">${esc(SELVAGGIO[(ora || 3) - 1])}</output><input type="range" min="1" max="5" step="1" value="${ora || 3}" aria-label="Da comodo a selvaggio" aria-valuetext="${esc(SELVAGGIO[(ora || 3) - 1])}"><div class="estremi" aria-hidden="true"><span>Comodo</span><span>Selvaggio</span></div></div><button class="btn wide" type="button" data-avanti>Avanti</button>`
    : `<div class="scelte ${q.forma}">${q.v.map(([v, n, d]) => `<button type="button" data-v="${v}" aria-pressed="${v === ora}"><b>${esc(n)}</b>${d ? `<small>${esc(d)}</small>` : ''}</button>`).join('')}</div>`;
  mostra(`<div class="passi"><div class="barra"><i style="width:${(i + 1) / Q.length * 100}%"></i></div><p class="small mute">Domanda ${i + 1} di ${Q.length}</p></div>
    <h2>${esc(q.t)}</h2><p class="mute">${esc(q.p)}</p>${scelte}
    <div class="row piede">${i ? `<a class="btn ghost" href="#${i}">Indietro</a>` : ''}${mancante() < 0 ? '<a class="btn ghost" href="#proposte">Torna alle proposte</a>' : ''}</div>
    ${i ? '' : '<p class="small mute esempio">Vuoi vedere prima un esempio? <a href="?t=albania-sud">Apri l\'Albania del Sud</a></p>' + miei()}`);
  const range = box.querySelector('input[type=range]');
  if (range) range.oninput = () => { const n = SELVAGGIO[range.value - 1]; box.querySelector('#cval').textContent = n; range.setAttribute('aria-valuetext', n); };
}
function rispondi(v) {
  const i = Number(location.hash.slice(1) || 1) - 1, completa = mancante() < 0;
  r[Q[i].k] = v; salva();
  const m = mancante();
  // Chi sta cambiando una risposta torna subito alle proposte
  location.hash = completa || m < 0 ? 'proposte' : m + 1;
}

// ——— proposte ———
const foto = (o, k) => `catalogo/${o.D.id}/img/${k}.jpg`;
const credito = (o, k) => { const f = o.D.photos[k]; return `Foto: <a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.author)}</a> · <a href="${esc(f.licence_url)}" target="_blank" rel="noopener">${esc(f.licence)}</a>`; };
const nomi = bb => bb.map(b => b.name).join(', ');

function avvisi(o) {
  const L = [], n = o.route.days.length, mese = A.MESI[r.mese - 1];
  if (o.scarto) L.push(`Dura ${n} giorni, uno ${o.scarto > 0 ? 'in più' : 'in meno'} di quelli che hai chiesto.`);
  if (o.dClima) L.push(`Il clima è ${CLIMA[o.clima].toLowerCase()}, non ${CLIMA[r.clima].toLowerCase()}: a ${mese} la massima media è ${o.tmax} °C.`);
  if (o.dBudget > 0) L.push('Costa più del budget che hai scelto.');
  if (o.dBudget == null) L.push('Il costo al giorno non è ancora calcolato: potrebbe superare il tuo budget.');
  if (o.senzaPrezzo.length) L.push(`Prezzo da verificare: ${nomi(o.senzaPrezzo)}.`);
  if (o.passaggiSenzaPrezzo.length) L.push(`Biglietto da verificare: ${[...new Set(o.passaggiSenzaPrezzo.map(x => A.nomePassaggio(o.D, x)))].join(', ')}.`);
  for (const [perche, testo] of [['fatica', 'Tolto perché troppo faticoso'], ['mese', `Non disponibile a ${mese}`]]) {
    const t = o.tolte.filter(x => x.perche === perche).map(x => x.b); if (t.length) L.push(`${testo}: ${nomi(t)}.`);
  }
  const dure = o.facoltative.filter(b => b.difficulty > r.fatica);
  if (dure.length) L.push(`Più faticoso di quanto hai chiesto, ma facoltativo e con un'alternativa: ${nomi(dure)}.`);
  if (o.route.vehicle === '4x4') L.push('Serve un 4x4 e qualcuno che lo sappia guidare su piste e guadi.');
  if (o.route.vehicle === 'public') L.push('Si viaggia senza auto a noleggio.');
  if (o.route.vehicle === 'guided') L.push('Si viaggia con una guida o un autista.');
  if (o.passaggi.some(x => x.l.overnight)) L.push('Almeno una notte si passa in viaggio.');
  if (o.oltre) L.push(o.oltre === 1 ? o.passaggi.length ? 'Un giorno ha più viaggio del solito.' : 'Un giorno ha più guida del solito.' : `${o.oltre} giorni hanno più ${o.passaggi.length ? 'viaggio' : 'guida'} del solito.`);
  return L;
}
function perche(o) {
  const L = [], mese = A.MESI[r.mese - 1];
  if (!o.dClima) L.push(`Clima ${CLIMA[o.clima].toLowerCase()}: a ${mese} la massima media è ${o.tmax} °C`);
  if (o.dBudget != null && o.dBudget <= 0) L.push(`Circa ${euro(o.route.budget_day_eur)} al giorno, ${o.dBudget ? 'sotto il' : 'nel'} tuo budget`);
  if (!o.scarto) L.push(`Dura ${o.route.days.length} giorni, come vuoi tu`);
  if (Math.abs(o.route.wild - r.selvaggio) <= 1) L.push(`${SELVAGGIO[o.route.wild - 1]}: vicino a quello che cerchi`);
  return L;
}
const fatti = o => `<div class="facts"><div><small>Durata</small><b>${o.route.days.length} giorni</b></div><div><small>Al giorno</small><b>${o.route.budget_day_eur == null ? 'da calcolare' : '~' + euro(o.route.budget_day_eur)}</b></div><div><small>Fatica</small><b>${o.fatica} su 5</b></div></div>`;
const lista = (L, c) => L.length ? `<ul class="${c}">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const testata = (o, tag) => `<img src="${foto(o, o.route.photo)}" alt="" loading="lazy"><div class="ptx"><span class="hand">${esc(o.D.dest.name)}</span><${tag}>${esc(o.route.name)}</${tag}></div>`;

const scheda = o => `<article class="prop"><a class="pfoto" href="#viaggio-${esc(o.id)}">${testata(o, 'h3')}</a><p class="credit">${credito(o, o.route.photo)}</p>
  ${fatti(o)}${lista(perche(o), 'si')}${lista(avvisi(o), 'attenti')}
  <a class="btn wide" href="#viaggio-${esc(o.id)}">Vedi i giorni</a></article>`;

const riassunto = () => `<div class="chips wrap risposte" role="group" aria-label="Le tue risposte: tocca per cambiarle">${Q.map((q, i) => `<button type="button" data-vai="${i + 1}">${esc(q.s(r[q.k]))}</button>`).join('')}</div>`;

const RICOMINCIA = '<p class="piede"><button class="btn ghost" type="button" data-ricomincia>Ricomincia da capo</button></p>';

function proposte() {
  const P = A.proponi(cat, r);
  if (P.length) return mostra(`<h2>${P.length === 1 ? 'Un viaggio adatto a te' : P.length + ' viaggi adatti a te'}</h2>
    <p class="mute small">Tocca una risposta per cambiarla.</p>${riassunto()}${miei()}
    ${P.length < R().options_max ? '<p class="small mute">Ti mostriamo solo quelli che vanno bene davvero.</p>' : ''}${P.map(scheda).join('')}${RICOMINCIA}`);
  const N = A.quasi(cat, r), q = k => Q.find(x => x.k === k);
  mostra(`<h2>Non abbiamo ancora un viaggio così</h2>
    <p class="mute">Il catalogo per ora ha ${cat.destinazioni.length > 6 ? cat.destinazioni.length + ' destinazioni' : cat.destinazioni.map(d => d.dest.name).join(', ').replace(/, ([^,]*)$/, ' e $1')}. Preferiamo dirtelo che proporti un viaggio che non va bene.</p>${riassunto()}${miei()}
    ${N.length ? '<h2 class="vicini">I più vicini</h2>' : ''}${N.map(({ cambi, o }, i) => `<article class="prop"><div class="pfoto">${testata(o, 'h3')}</div><p class="credit">${credito(o, o.route.photo)}</p>
      <p class="cambi">Cambiando: ${Object.entries(cambi).map(([k, v]) => `<s>${esc(q(k).s(r[k]))}</s> <b>${esc(q(k).s(v))}</b>`).join(' e ')}</p>
      <button class="btn wide" type="button" data-cambi="${esc(JSON.stringify(cambi))}">Cambia e guarda</button></article>`).join('')}${RICOMINCIA}`);
}

// ——— un viaggio, giorno per giorno ———
// Le domande hanno solo il sommario: qui si legge la destinazione intera, una volta sola
const intere = {};
const intera = id => intere[id] ||= A.completa(leggi, id).catch(e => { delete intere[id]; throw e; });
async function viaggio(id) {
  const s = A.proponi(cat, r).find(x => x.id === id);
  if (!s) return location.replace('#proposte');
  const qui = location.hash;
  let D;
  if (!intere[s.D.id]) mostra(`<h2>${esc(s.route.name)}</h2><p class="mute" role="status">Carico i giorni…</p>`);
  try { D = await intera(s.D.id); } catch (e) {
    console.error(e);
    if (location.hash === qui) mostra('<h2>Non riesco a caricare il viaggio</h2><p>Controlla la connessione e riprova.</p><button class="btn" type="button" data-riprova>Riprova</button> <a class="btn ghost" href="#proposte">Tutte le proposte</a>');
    return;
  }
  if (location.hash !== qui) return;   // nel frattempo si è andati altrove
  const route = D.routes.find(x => x.id === id), o = route && A.valuta(route, D, r, R());
  if (!o) return location.replace('#proposte');
  const base = b => o.D.bases[b]?.name || b;
  const tappa = ({ b, at }) => `<li><b>${esc(b.name)}</b>${b.optional ? ' <span class="tag opt">Facoltativa</span>' : ''}<small>${[at && 'ore ' + at, 'circa ' + ore(b.duration_h), b.cost_eur == null ? 'prezzo da verificare' : b.cost_eur ? '~' + b.cost_eur.toLocaleString('it-IT') + ' €' : 'gratis'].filter(Boolean).join(' · ')}</small>
    <p>${esc(b.text)}</p>${b.optional && b.alternative ? `<p class="small"><b>In alternativa:</b> ${esc(b.alternative)}</p>` : ''}${b.warning ? `<p class="small avv"><b>Attenzione:</b> ${esc(b.warning)}</p>` : ''}</li>`;
  const passaggio = x => `<li><b>${esc(A.nomePassaggio(o.D, x))}</b><small>${[x.at && 'ore ' + x.at, 'circa ' + ore(x.l.hours), x.l.cost_eur == null ? 'prezzo da verificare' : x.l.cost_eur ? '~' + x.l.cost_eur.toLocaleString('it-IT') + ' €' : 'gratis', x.l.overnight && 'di notte', x.l.book_ahead && 'da prenotare prima'].filter(Boolean).join(' · ')}</small>
    ${x.l.text ? `<p>${esc(x.l.text)}</p>` : ''}${x.new_car ? '<p class="small">All\'arrivo si prende un\'altra auto a noleggio.</p>' : ''}${x.l.warning ? `<p class="small avv"><b>Attenzione:</b> ${esc(x.l.warning)}</p>` : ''}</li>`;
  const giorno = (d, i) => {
    return `<details class="pday"${i ? '' : ' open'}><summary><span class="n">${i + 1}</span><span><b>${esc(d.title)}</b><small>${[d.drive_h && ore(d.drive_h) + ' di guida', d.base ? 'notte a ' + base(d.base) : d.programma.some(x => x.l?.overnight) && 'notte in viaggio'].filter(Boolean).map(esc).join(' · ')}</small></span></summary>
      <div class="in">${d.over_limit ? `<p class="small avv"><b>Giornata lunga:</b> ${esc(d.over_limit)}</p>` : ''}${d.programma.length ? `<ul class="ptappe">${d.programma.map(x => x.l ? passaggio(x) : tappa(x)).join('')}</ul>` : `<p class="mute">${{ arrival: 'Giorno di arrivo.', departure: 'Giorno di rientro.', transfer: 'Giorno di trasferimento.' }[d.kind] || ''}</p>`}
      ${d.via.length ? `<p class="small mute">Tolto dal programma: ${esc(nomi(d.via))}.</p>` : ''}${d.plan_b ? `<p class="small"><b>Piano B:</b> ${esc(d.plan_b)}</p>` : ''}</div></details>`;
  };
  const date = C.partenze(route, D, r, oggi(), R());
  prova = { route, D, date };
  mostra(`<a class="btn ghost indietro" href="#proposte">Tutte le proposte</a><div class="pfoto grande">${testata(o, 'h2')}</div><p class="credit">${credito(o, o.route.photo)}</p>
    <p>${esc(o.route.text)}</p>${fatti(o)}
    ${o.route.budget_note ? `<p class="small mute">${esc(o.route.budget_note)}</p>` : ''}
    ${o.ingressi ? `<p class="small mute">Ingressi e attività con prezzo noto, senza le facoltative: circa ${euro(o.ingressi)} a persona in tutto.</p>` : ''}
    ${o.biglietti ? `<p class="small mute">Treni, traghetti e altri passaggi con prezzo noto: circa ${euro(o.biglietti)} a persona in tutto.</p>` : ''}
    ${lista(avvisi(o), 'attenti')}<h2>Giorno per giorno</h2>${o.days.map(giorno).join('')}
    ${date.length ? `<form class="box parti" data-parti><h2>Quando parti?</h2>
      <p class="small mute">Per questo viaggio si può partire ${esc(con('dal', date[0]))} ${esc(con('al', date.at(-1)))}.</p>
      <label for="parti">Giorno di partenza</label><input id="parti" type="date" required value="${sabato(date)}" min="${date[0]}" max="${date.at(-1)}">
      <p class="small avv" role="alert" id="partino"></p>
      <p class="small">Daniele può vedere i viaggi creati qui, per migliorarli e aiutarti. Non servono dati personali.</p>
      <button class="btn wide" type="submit">Crea il mio viaggio</button>
      <p class="small mute">Si apre come un'app, con mappa, foto, storie e giochi. Non servono nome, email o numero.</p></form>`
    : `<div class="nota">Con queste risposte non c'è un giorno di partenza adatto a ${esc(A.MESI[r.mese - 1])}: il viaggio finirebbe in un mese in cui non si può fare.</div>`}`);
}

let prova, nuovo;   // il viaggio aperto in questo momento, e il codice di quello che si sta creando
const sabato = date => date.find(g => new Date(g + 'T00:00Z').getUTCDay() === 6) || date[0];
box.addEventListener('submit', async e => {
  if (!e.target.matches('[data-parti]')) return;
  e.preventDefault();
  const g = box.querySelector('#parti').value, { route, D, date } = prova;
  if (!date.includes(g)) {
    const m = Number(g.slice(5, 7));
    box.querySelector('#partino').textContent = !g ? 'Scegli un giorno.' : g <= oggi() ? 'Scegli un giorno futuro.' : m !== r.mese ? `Hai chiesto ${A.MESI[r.mese - 1]}: per un altro mese cambia la prima risposta.` : C.problema(route, D, r, g, R()) || `Scegli un giorno tra ${con('il', date[0])} e ${con('il', date.at(-1))}.`;
    return;
  }
  // Il codice resta lo stesso se si riprova: così una risposta persa per strada non crea due viaggi
  const v = { dest: D.id, route: route.id, start: g, r: V.leggi(V.scrivi({ dest: D.id, route: route.id, start: g, r })).r }, che = JSON.stringify(v);
  if (nuovo?.che !== che) nuovo = { che, id: B.codice(), k: B.codice() };
  const btn = e.target.querySelector('[type=submit]'), testo = btn.textContent, { id, k } = nuovo;
  btn.disabled = true; btn.textContent = 'Creo il viaggio…'; box.querySelector('#partino').textContent = '';
  try { await B.crea(id, k, v); } catch (err) {
    console.error(err);
    btn.disabled = false; btn.textContent = testo;
    box.querySelector('#partino').textContent = 'Non riesco a creare il viaggio. Controlla la connessione e riprova.';
    return;
  }
  V.ricorda(id, route.name, { v, k });
  location.href = '?v=' + id;
});

// ——— navigazione ———
function vai() {
  const h = location.hash.slice(1), m = mancante();
  if (/^[1-6]$/.test(h) && (m < 0 || h - 1 <= m)) return domanda(h - 1);
  if (!h && m === 0) return domanda(0);
  if (m >= 0) return location.replace('#' + (m + 1));
  if (h.startsWith('viaggio-')) return viaggio(h.slice(8));
  if (h !== 'proposte') return location.replace('#proposte');
  proposte();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act === 'tema-flip') { temaSet(temaDark() ? 'chiaro' : 'scuro'); temaIcon(); }
  else if (b.dataset.v) rispondi(Number(b.dataset.v));
  else if ('avanti' in b.dataset) rispondi(Number(box.querySelector('input[type=range]').value));
  else if (b.dataset.vai) location.hash = b.dataset.vai;
  else if (b.dataset.cambi) { Object.assign(r, JSON.parse(b.dataset.cambi)); salva(); proposte(); }
  else if ('ricomincia' in b.dataset) { r = {}; salva(); location.hash = 1; }
  else if ('riprova' in b.dataset) location.reload();
});

document.title = 'Crea il tuo viaggio · I Viaggi di Daniele';
temaIcon(); box.hidden = false;
A.carica(leggi).then(c => {
  cat = c; Q = domande(); addEventListener('hashchange', vai); vai();
}).catch(e => { console.error(e); mostra('<div class="empty"><h2>Non riesco a caricare i viaggi</h2><p>Controlla la connessione e riprova.</p><button class="btn" type="button" data-riprova>Riprova</button></div>'); });
})();
