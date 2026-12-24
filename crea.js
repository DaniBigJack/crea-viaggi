// Le sei domande e le proposte. La pagina segue l'indirizzo: #1…#6 le domande, #proposte, #viaggio-<id>.
// Così il tasto indietro funziona da solo. Le risposte restano su questo telefono.
(function () {
const A = window.Abbina, C = window.Componi, O = window.Voli, V = window.Viaggi, B = window.Database, Costi = window.Costi, box = document.getElementById('crea'), K = 'crea-viaggi:risposte', K_CHI = 'crea-viaggi:chi';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const maiu = s => s[0].toUpperCase() + s.slice(1);
const euro = n => n.toLocaleString('it-IT', { maximumFractionDigits: 0 }) + ' €';
const gradi = n => n.toLocaleString('it-IT') + '\u00a0°C';
const ore = h => { const m = Math.round(h * 60), o = Math.floor(m / 60), r = m % 60; return [o && o + ' h', r && r + ' min'].filter(Boolean).join(' '); };

const leggi = f => fetch('catalogo/' + f).then(x => { if (!x.ok) throw new Error(f + ' ' + x.status); return x.json(); });
const oggi = () => new Date().toLocaleDateString('sv-SE');   // aaaa-mm-gg, nell'ora del telefono
const proponi = () => A.proponi(cat, r, Number(oggi().slice(5, 7)));
// "da giugno a settembre", "a maggio e settembre"; i mesi vanno in tondo: "da novembre a febbraio"
function neiMesi(L) {
  if (L.length === 12) return 'tutto l\'anno';
  const primo = L.find(m => !L.includes(m === 1 ? 12 : m - 1)), fila = L.map((_, i) => (primo - 1 + i) % 12 + 1), a = A.aMese;
  if (L.length > 2 && fila.every(m => L.includes(m))) return `da ${A.MESI[primo - 1]} ${a(fila.at(-1))}`;
  return L.map((m, i) => i ? A.MESI[m - 1] : a(m)).join(', ').replace(/, ([^,]*)$/, ' e $1');
}
const con = (prep, s) => C.con(prep, s, { day: 'numeric', month: 'long', year: 'numeric' });
// r: le sei risposte. chi: in quanti e da dove, chiesti dopo la scelta del viaggio
let cat, r = {}, chi = {};
const mesi = {};   // per chi è flessibile: il mese scelto per ogni viaggio
const varianti = {};   // "Altro aeroporto?": la variante scelta per ogni viaggio. Manca = com'è scritto
try { r = JSON.parse(localStorage.getItem(K)) || {}; chi = JSON.parse(localStorage.getItem(K_CHI)) || {}; } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(r)); } catch (e) {} };

const R = () => cat.regole.matching;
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
    { k: 'clima', t: 'Che clima cerchi?', p: 'Guardiamo la temperatura massima media del mese.', forma: 'una', v: [[2, 'Caldo', `da ${t2} °C in su`], [1, 'Mite', `da ${t1} a ${t2} °C`], [0, 'Freddo', `sotto i ${t1} °C`]], s: v => CLIMA[v] },
    { k: 'selvaggio', t: 'Selvaggio o comodo?', p: 'Sposta il cursore.', forma: 'cursore', v: SELVAGGIO.map((n, i) => [i + 1, n]), s: v => SELVAGGIO[v - 1] },
    { k: 'fatica', t: 'Quanta fatica vuoi fare?', p: 'Non ti proponiamo tappe più faticose, se non facoltative e con un\'alternativa.', forma: 'una', v: FATICA.map((n, i) => [i + 1, n, `${i + 1} su 5`]), s: v => 'Fatica ' + v + ' su 5' }
  ];
};
let Q;
const valida = q => q.v.some(([v]) => v === r[q.k]);
const mancante = () => Q.findIndex(q => !valida(q));

// pagina: "domanda" o "anteprima" hanno la foto fino in cima, sotto la testata; le altre no
function mostra(html, pagina = '') {
  for (const x of ['domanda', 'anteprima']) document.body.classList.toggle(x, x === pagina);
  if (pagina !== 'domanda') Scena.smetti();
  box.innerHTML = html;
  scrollTo(0, 0);
  const h = box.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
}

// I viaggi già creati o aperti su questo telefono
const miei = () => { const L = V.miei(); return L.length ? `<h2 class="vicini">I tuoi viaggi</h2><ul class="miei">${L.map(x => `<li><a href="?v=${esc(x.id)}"><b>${esc(x.nome)}</b><small>${esc(con('dal', V.dati(x).start))}</small></a></li>`).join('')}</ul>` : ''; };

// ——— domande ———
// Un segno per ogni scelta: gli euro, il tempo che fa, il profilo di una giornata sempre più ripida
const TEMPO = {
  2: '<circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v2.3M12 19.1v2.3M5.4 5.4 7 7M17 17l1.6 1.6M2.6 12h2.3M19.1 12h2.3M5.4 18.6 7 17M17 7l1.6-1.6"/>',
  1: '<path d="M8.2 7.6a3.6 3.6 0 0 1 6.6-.6M10.5 1.9v1.4M4.9 4.3l1 1M16.1 4.3l-1 1M7.3 20.2h9.4a4 4 0 0 0 .5-8 5.4 5.4 0 0 0-10.3 1.3 3.4 3.4 0 0 0 .4 6.7z"/>',
  0: '<path d="M12 2.8v18.4M4 7.4l16 9.2M20 7.4 4 16.6M9.6 4.4 12 6.6l2.4-2.2M9.6 19.6 12 17.4l2.4 2.2M4.2 10.6l3.2-.9-.8-3.2M19.8 13.4l-3.2.9.8 3.2M19.8 10.6l-3.2-.9.8-3.2M4.2 13.4l3.2.9-.8 3.2"/>'
};
const profilo = n => { const y = [.3, .85, .45, 1, .55].map(h => (24 - h * n * 4.2).toFixed(1)); return `<svg class="monte" viewBox="0 0 48 26" aria-hidden="true"><path d="M0 25 8 ${y[0]} 17 ${y[1]} 24 ${y[2]} 34 ${y[3]} 41 ${y[4]} 48 25z"/></svg>`; };
const segno = (k, v) => k === 'budget' ? `<i class="segno">${'€'.repeat(v + 1)}</i>` : k === 'clima' ? `<i class="segno t${v}"><svg viewBox="0 0 24 24" aria-hidden="true">${TEMPO[v]}</svg></i>` : k === 'fatica' ? `<i class="segno">${profilo(v)}</i>` : '';

// Le copertine di tutti i viaggi, ogni volta in un ordine diverso. Si apre con una di queste, le più luminose
const APRE = ['erg-chebbi', 'geirangerfjord', 'nachi', 'plit', 'fushimi-inari', 'jokulsarlon', 'skogafoss', 'berat'];
let copertine;
const mescola = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
// Dietro ogni domanda ci sono i viaggi che vanno ancora bene con le risposte date prima. Dietro all'ultima, quelli che si stanno per proporre
function possibili(i) {
  copertine ||= mescola(cat.destinazioni.flatMap(D => D.routes.map(route => ({ D, route, url: foto({ D }, route.photo), nome: D.dest.name, credito: credito({ D }, route.photo) })))).sort((a, b) => APRE.includes(b.route.photo) - APRE.includes(a.route.photo));
  const mese = i > 0 && r.mese ? copertine.filter(x => x.route.months.includes(r.mese)) : copertine;
  const giorni = i > 1 ? mese.filter(x => Math.abs(x.route.days.length - r.giorni) <= R().days_shift) : mese;
  const ultimi = i === 5 ? A.proponi(cat, { ...r, fatica: 5 }, Number(oggi().slice(5, 7))).map(o => copertine.find(x => x.route.id === o.id)) : [];
  return [ultimi, giorni, mese, copertine].find(L => L.length);
}
// Il cursore cambia la foto: un viaggio selvaggio quanto si è scelto, se si può nel mese giusto
const quanto = v => { const d = x => Math.abs(x.route.wild - v), L = possibili(1); return [...L, ...copertine].reduce((a, x) => d(x) < d(a) ? x : a); };

function domanda(i) {
  const q = Q[i], ora = r[q.k];
  const scelte = q.forma === 'cursore'
    ? `<div class="cursore"><output id="cval">${esc(SELVAGGIO[(ora || 3) - 1])}</output><input type="range" min="1" max="5" step="1" value="${ora || 3}" aria-label="Da comodo a selvaggio" aria-valuetext="${esc(SELVAGGIO[(ora || 3) - 1])}"><div class="estremi" aria-hidden="true"><span>Comodo</span><span>Selvaggio</span></div></div><button class="btn wide" type="button" data-avanti>Avanti</button>`
    : `<div class="scelte ${q.forma}">${q.v.map(([v, n, d, intero], j) => `<button type="button"${intero ? ` aria-label="${esc(intero)}"` : ''} style="--n:${j}"${q.k === 'mese' && !v ? ' class="largo"' : ''} data-v="${v}" aria-pressed="${v === ora}">${segno(q.k, v)}<b>${esc(n)}</b>${d ? `<small>${esc(d)}</small>` : ''}</button>`).join('')}</div>`;
  mostra(`<div class="testa"><div class="passi" aria-hidden="true">${Q.map((_, n) => `<i${n < i ? ' class="fatto"' : n === i ? ' class="ora"' : ''}></i>`).join('')}</div>
      ${i || valida(q) ? '' : '<p class="intro">Sei domande, e ti proponiamo fino a tre viaggi già pronti, giorno per giorno.</p>'}
      <p class="quale">Domanda ${i + 1} di ${Q.length}</p><h2>${esc(q.t)}</h2><p>${esc(q.p)}</p></div>
    <div class="foglio">${scelte}
      ${i || mancante() < 0 ? `<div class="row piede">${i ? `<a class="btn ghost" href="#${i}">Indietro</a>` : ''}${mancante() < 0 ? '<a class="btn ghost" href="#proposte">Torna alle proposte</a>' : ''}</div>` : ''}
      ${i ? '' : '<p class="small mute esempio">Vuoi vedere prima un esempio? <a href="?t=albania-sud">Apri l\'Albania del Sud</a> · <a href="?privacy">Privacy</a></p>' + miei()}
      <p class="credit" data-credito></p></div>`, 'domanda');
  box.querySelector('.testa').prepend(Scena.el);
  const range = box.querySelector('input[type=range]');
  if (!range) return Scena.gira(possibili(i));
  Scena.smetti();
  const segui = () => { range.style.setProperty('--p', (range.value - 1) * 25 + '%'); Scena.metti(quanto(Number(range.value))); };
  range.oninput = () => { const n = SELVAGGIO[range.value - 1]; box.querySelector('#cval').textContent = n; range.setAttribute('aria-valuetext', n); segui(); };
  segui();
  for (const [v] of q.v) new Image().src = quanto(v).url;   // pronte, così seguono il dito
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
  const L = [], n = o.route.days.length;
  if (o.scarto) L.push(`Dura ${n} giorni, ${['', 'uno', 'due', 'tre'][Math.abs(o.scarto)] || Math.abs(o.scarto)} ${o.scarto > 0 ? 'in più' : 'in meno'} di quelli che hai chiesto.`);
  if (o.dClima) L.push(`Il clima è ${CLIMA[o.clima].toLowerCase()}, non ${CLIMA[r.clima].toLowerCase()}: ${A.aMese(o.mese)} la massima media è ${gradi(o.tmax)}.`);
  if (o.dBudget > 0) L.push('Costa più del budget che hai scelto.');
  if (o.dBudget == null) L.push('Il costo al giorno non è ancora calcolato: potrebbe superare il tuo budget.');
  if (o.senzaPrezzo.length) L.push(`Prezzo da verificare: ${nomi(o.senzaPrezzo)}.`);
  if (o.passaggiSenzaPrezzo.length) L.push(`Biglietto da verificare: ${[...new Set(o.passaggiSenzaPrezzo.map(x => A.nomePassaggio(o.D, x)))].join(', ')}.`);
  for (const [perche, testo] of [['fatica', 'Tolto perché troppo faticoso'], ['mese', `Non disponibile ${A.aMese(o.mese)}`]]) {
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
  const L = [];
  if (o.mesi) L.push(o.mesi.length === 1 ? `Va bene solo ${neiMesi(o.mesi)}` : `Va bene ${neiMesi(o.mesi)}`);
  if (!o.dClima) L.push(`Clima ${CLIMA[o.clima].toLowerCase()}: ${A.aMese(o.mese)} la massima media è ${gradi(o.tmax)}`);
  if (o.dBudget != null && o.dBudget <= 0) L.push(`Circa ${euro(o.alGiorno)} al giorno${o.costo ? ` a persona, viaggiando in ${['', 'uno', 'due', 'tre', 'quattro'][o.costo.persone] || o.costo.persone}` : ''}, ${o.dBudget ? 'sotto il' : 'nel'} tuo budget`);
  if (!o.scarto) L.push(`Dura ${o.route.days.length} giorni, come vuoi tu`);
  if (Math.abs(o.route.wild - r.selvaggio) <= 1) L.push(`${SELVAGGIO[o.route.wild - 1]}: vicino a quello che cerchi`);
  return L;
}
const conosciuti = o => `<p class="small mute">${esc(A.conosciuti(o.days.flatMap(d => d.tappe.map(t => t.b))))}</p>`;
const fatti = o => `<div class="facts"><div><small>Durata</small><b>${o.route.days.length} giorni</b></div><div><small>Al giorno</small><b>${o.alGiorno == null ? 'da calcolare' : '~' + euro(o.alGiorno)}</b></div><div><small>Fatica</small><b>${o.fatica} su 5</b></div></div>`;
const lista = (L, c) => L.length ? `<ul class="${c}">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const testata = (o, tag) => `<img src="${foto(o, o.route.photo)}" alt="" loading="lazy"><div class="ptx"><span class="hand">${esc(o.D.dest.name)}</span><${tag}>${esc(o.route.name)}</${tag}></div>`;

// primo: il viaggio con più punti degli altri, quando ce n'è più d'uno
const scheda = (o, primo) => `<article class="prop"><a class="pfoto" href="#viaggio-${esc(o.id)}">${testata(o, 'h3')}${primo ? '<span class="primo">Il più adatto a te</span>' : ''}</a>
  <div class="sotto"><p class="credit">${credito(o, o.route.photo)}</p>${fatti(o)}${lista(perche(o), 'si')}${lista(avvisi(o), 'attenti')}${conosciuti(o)}
  <a class="btn wide" href="#viaggio-${esc(o.id)}">Vedi i giorni</a></div></article>`;

const riassunto = () => `<div class="chips wrap risposte" role="group" aria-label="Le tue risposte: tocca per cambiarle">${Q.map((q, i) => `<button type="button" data-vai="${i + 1}">${esc(q.s(r[q.k]))}</button>`).join('')}</div>`;

// Quello che manca nel catalogo si chiede a Daniele, con le sei risposte già scritte
const manca = titolo => Chiedi.box(titolo, 'Scrivi a Daniele che viaggio vorresti: le destinazioni nuove si preparano su richiesta.',
  `Ciao Daniele! Nella tua app non ho trovato il viaggio che cerco.\nLe mie risposte: ${Q.map(q => q.s(r[q.k])).join(', ')}.\n\nMi piacerebbe andare a: `);
const RICOMINCIA = '<p class="piede"><button class="btn ghost" type="button" data-ricomincia>Ricomincia da capo</button></p>';

function proposte() {
  const P = proponi();
  if (P.length) return mostra(`<h2>${P.length === 1 ? 'Un viaggio adatto a te' : P.length + ' viaggi adatti a te'}</h2>
    <p class="mute small">Tocca una risposta per cambiarla.</p>${riassunto()}${miei()}
    ${P.length < R().options_max ? '<p class="small mute">Ti mostriamo solo quelli che vanno bene davvero.</p>' : ''}<div class="proposte">${P.map((o, i) => scheda(o, !i && P[1]?.punti < o.punti)).join('')}</div>${manca('Cerchi un altro posto?')}${RICOMINCIA}`);
  const N = A.quasi(cat, r, Number(oggi().slice(5, 7))), q = k => Q.find(x => x.k === k);
  mostra(`<h2>Non abbiamo ancora un viaggio così</h2>
    <p class="mute">Il catalogo per ora ha ${cat.destinazioni.length > 6 ? cat.destinazioni.length + ' destinazioni' : cat.destinazioni.map(d => d.dest.name).join(', ').replace(/, ([^,]*)$/, ' e $1')}. Preferiamo dirtelo che proporti un viaggio che non va bene.</p>${riassunto()}${manca('Vuoi proprio questo viaggio?')}${miei()}
    ${N.length ? '<h2 class="vicini">I più vicini</h2>' : ''}<div class="proposte">${N.map(({ cambi, o }) => `<article class="prop"><div class="pfoto">${testata(o, 'h3')}</div><div class="sotto"><p class="credit">${credito(o, o.route.photo)}</p>
      <p class="cambi">Cambiando: ${Object.entries(cambi).map(([k, v]) => `<s>${esc(q(k).s(r[k]))}</s> <b>${esc(q(k).s(v))}</b>`).join(' e ')}</p>
      <button class="btn wide" type="button" data-cambi="${esc(JSON.stringify(cambi))}">Cambia e guarda</button></div></article>`).join('')}</div>${RICOMINCIA}`);
}

// ——— un viaggio, giorno per giorno ———
// Le domande hanno solo il sommario: qui si legge la destinazione intera, una volta sola
const intere = {};
const prezza = (x, D, tempi) => C.prezza(x, D, tempi, cat.regole.limits.local_min);
const intera = id => intere[id] ||= Promise.all([A.completa(leggi, id), leggi(id + '/tempi.json')]).then(([D, tempi]) => [{ ...D, routes: D.routes.map(x => prezza(x, D, tempi)) }, tempi]).catch(e => { delete intere[id]; throw e; });
async function viaggio(id) {
  const s = proponi().find(x => x.id === id);
  if (!s) return location.replace('#proposte');
  const qui = location.hash;
  if (s.mesi && !s.mesi.includes(mesi[id])) mesi[id] = s.mese;
  const rr = { ...r, mese: r.mese || mesi[id] };
  let D, tempi;
  const cima = o => `<div class="pfoto grande"><a class="indietro" href="#proposte">Tutte le proposte</a>${testata(o, 'h2')}</div>`;
  if (!intere[s.D.id]) mostra(`${cima(s)}<p class="mute carico" role="status">Carico i giorni…</p>`, 'anteprima');
  try { [D, tempi] = await intera(s.D.id); } catch (e) {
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
  const { o } = vie.find(x => x.id === (varianti[id] || '')), route = o.route;
  const base = b => o.D.bases[b]?.name || b;
  const tappa = ({ b, at }) => `<li><b>${esc(b.name)}</b>${b.optional ? ' <span class="tag opt">Facoltativa</span>' : ''} <span class="tag ${b.level === 'visited' ? 'ok' : 'fonti'}">${esc(A.LIVELLI[b.level])}</span><small>${[at && 'ore ' + at, 'circa ' + ore(b.duration_h), b.cost_eur == null ? 'prezzo da verificare' : b.cost_eur ? '~' + b.cost_eur.toLocaleString('it-IT') + ' €' : 'gratis'].filter(Boolean).join(' · ')}</small>
    <p>${esc(b.text)}</p>${b.optional && b.alternative ? `<p class="small"><b>In alternativa:</b> ${esc(b.alternative)}</p>` : ''}${b.warning ? `<p class="small avv"><b>Attenzione:</b> ${esc(b.warning)}</p>` : ''}</li>`;
  const passaggio = x => `<li><b>${esc(A.nomePassaggio(o.D, x))}</b><small>${[x.at && 'ore ' + x.at, 'circa ' + ore(x.l.hours), x.l.cost_eur == null ? 'prezzo da verificare' : x.l.cost_eur ? '~' + x.l.cost_eur.toLocaleString('it-IT') + ' €' : 'gratis', x.l.overnight && 'di notte', x.l.book_ahead && 'da prenotare prima'].filter(Boolean).join(' · ')}</small>
    ${x.l.text ? `<p>${esc(x.l.text)}</p>` : ''}${x.new_car ? '<p class="small">All\'arrivo si prende un\'altra auto a noleggio.</p>' : ''}${x.l.warning ? `<p class="small avv"><b>Attenzione:</b> ${esc(x.l.warning)}</p>` : ''}</li>`;
  const G = C.guida(o.days, route, D, tempi, cat.regole.limits.local_min);
  // La foto di un giorno è quella della sua prima tappa. Se la tappa ne usa una già vista si prova la successiva; senza foto resta il numero
  const viste = new Set(), figure = o.days.map(d => { const k = d.tappe.map(t => t.b.photo).find(k => k && !viste.has(k)); viste.add(k); return k; });
  const giorno = (d, i) => {
    return `<details class="pday"${i ? '' : ' open'}><summary><span class="fig">${figure[i] ? `<img src="${foto(o, figure[i])}" alt="" loading="lazy">` : ''}<span class="n">${i + 1}</span></span><span><b>${esc(d.title)}</b><small>${[G[i].h && C.guidaTesto(G[i].h) + ' di guida', d.base ? `notte ${A.prepA(base(d.base))} ${base(d.base)}` : d.programma.some(x => x.l?.overnight) && 'notte in viaggio'].filter(Boolean).map(esc).join(' · ')}</small></span></summary>
      <div class="in">${d.over_limit ? `<p class="small avv"><b>Giornata lunga:</b> ${esc(d.over_limit)}</p>` : ''}${d.programma.length ? `<ul class="ptappe">${d.programma.map(x => x.l ? passaggio(x) : tappa(x)).join('')}</ul>` : `<p class="mute">${{ arrival: 'Giorno di arrivo.', departure: 'Giorno di rientro.', transfer: 'Giorno di trasferimento.' }[d.kind] || ''}</p>`}
      ${d.via.length ? `<p class="small mute">Tolto dal programma: ${esc(nomi(d.via))}.</p>` : ''}${d.plan_b ? `<p class="small"><b>Piano B:</b> ${esc(d.plan_b)}</p>` : ''}</div></details>`;
  };
  const porto = c => D.dest.airports.find(x => x.code === c).name, arrivo = porto(route.airport), rientro = porto(route.airport_out || route.airport);
  const prima = C.anticipo(D.dest, oggi()), date = C.partenze(route, D, rr, prima ? C.piu(oggi(), Math.max(...prima)) : oggi(), R());
  prova = { id, route, D, tempi, date, r: rr, o };
  mostra(`${cima(o)}${fatti(o)}<p class="credit">${credito(o, o.route.photo)}</p>
    <p class="racconto">${esc(o.route.text)}</p>
    ${!o.costo && o.route.budget_note ? `<p class="small mute">${esc(o.route.budget_note)}</p>` : ''}
    ${o.ingressi ? `<p class="small mute">Ingressi e attività con prezzo noto, senza le facoltative: circa ${euro(o.ingressi)} a persona in tutto.</p>` : ''}
    ${o.biglietti ? `<p class="small mute">Treni, traghetti e altri passaggi con prezzo noto: circa ${euro(o.biglietti)} a persona in tutto.</p>` : ''}
    ${lista(avvisi(o), 'attenti')}${conosciuti(o)}
    ${s.mesi?.length > 1 ? `<h2>In che mese?</h2><p class="small mute">Questo viaggio va bene ${esc(neiMesi(s.mesi))}. Cambiando mese possono cambiare il clima e qualche tappa.</p>
    <div class="chips wrap" role="group" aria-label="Mese del viaggio">${s.mesi.map(m => `<button type="button" data-mese="${m}" aria-pressed="${m === rr.mese}">${esc(maiu(A.MESI[m - 1]))}</button>`).join('')}</div>` : ''}${altroAeroporto(vie, scritto, porto, rr.mese, varianti[id] || '')}<h2>Giorno per giorno</h2>${o.days.map(giorno).join('')}
    <p class="credit">Foto dei giorni: ${[...new Set(figure.filter(Boolean))].map(k => credito(o, k).replace('Foto: ', '')).join(', ')}.</p>
    ${date.length ? `<form class="box parti" data-parti><h2>Gli ultimi dettagli</h2>
      <p class="small mute">Per questo viaggio si può arrivare ${esc(periodi(date))}. Il giorno 1 è quello di arrivo${prima ? `: dall'Italia si parte ${prima.length > 1 ? 'uno o due giorni' : prima[0] === 1 ? 'un giorno' : prima[0] + ' giorni'} prima` : ''}.</p>
      <label for="parti">Giorno di arrivo ${A.prepA(arrivo)} ${esc(arrivo)}</label><input id="parti" type="date" required value="${sabato(date)}" min="${date[0]}" max="${C.piu(date.at(-1), 1)}">${prima ? '<p class="small" id="prima" aria-live="polite"></p>' : ''}
      <label id="lquanti">In quanti siete?</label><div class="conta" role="group" aria-labelledby="lquanti"><button type="button" data-conta="-1" aria-label="Una persona in meno">−</button><output id="quanti" aria-live="polite"></output><button type="button" data-conta="1" aria-label="Una persona in più">+</button></div>
      <label for="citta">Da quale città?</label><select id="citta" required><option value="">Scegli</option>${[...Object.entries(A.CITTA), ['altra', 'Un\'altra, o non lo so ancora']].map(([k, n]) => `<option value="${k}"${k === chi.citta ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <div id="conto" aria-live="polite"></div>
      ${cat.regole.flights ? `<fieldset class="voli"><legend>Avete già i voli?</legend>
        <p class="small mute">Se scrivete gli orari del biglietto, il primo e l'ultimo giorno si adattano. Valgono le ore del posto. Se i voli non ci sono ancora, lasciate vuoto.</p><div id="cercavoli"></div>
        <label for="atterra">Atterraggio ${A.prepA(arrivo)} ${esc(arrivo)}, ore</label><input id="atterra" type="time">
        <label id="ldecolla">Decollo da ${esc(rientro)}, giorno e ore</label><div class="due" role="group" aria-labelledby="ldecolla"><input id="riparti" type="date" aria-label="Giorno del decollo"><input id="decolla" type="time" aria-label="Ora del decollo"></div>
        <p class="small" id="consiglio"></p><div id="esito" aria-live="polite"></div></fieldset>` : ''}
      <p class="small avv" role="alert" id="partino"></p>
      <p class="small">Daniele può vedere i viaggi creati qui, per migliorarli e aiutarti. Non servono dati personali. <a href="?privacy">Che cosa si salva</a></p>
      <button class="btn wide" type="submit">Crea il mio viaggio</button>
      <p class="small mute">Si apre come un'app, con mappa, foto, storie e giochi. Non servono nome, email o numero.</p></form>`
    : `<div class="nota">Con queste risposte non c'è un giorno di partenza adatto ${esc(A.aMese(rr.mese))}: il viaggio finirebbe in un mese in cui non si può fare.</div>`}`, 'anteprima');
  conta(); rientra(); voli();
  setTimeout(consiglia, 50);
}

// "Altro aeroporto?": le varianti scritte nel catalogo, con quello che si perde e si guadagna. L'app non ne inventa: se non ce ne sono lo dice
function altroAeroporto(vie, scritto, porto, mese, ora) {
  const dove = x => { const a = porto(x.airport), z = porto(x.airport_out || x.airport); return a === z ? `Arrivo e rientro: ${a}` : `Arrivo ${A.prepA(a)} ${a}, rientro da ${z}`; };
  if (vie.length < 2) return `<p class="small mute">${esc(dove(scritto))}. Per ora questo viaggio è preparato solo così.</p>`;
  const durate = new Set(vie.map(x => (x.route || scritto).days.length)).size > 1;
  return `<h2>Altro aeroporto?</h2><p class="small mute">Se con altri aeroporti trovate voli migliori, questo viaggio si può fare anche così. I giorni qui sotto cambiano con la scelta.</p>
    <div class="scelte vie" role="group" aria-label="Aeroporto di arrivo e di rientro">${vie.map(x => { const w = x.route || scritto; return `<button type="button" data-variante="${esc(x.id)}" aria-pressed="${x.id === ora}"${x.o ? '' : ' disabled'}><b>${esc(dove(w))}</b><small>${esc([durate && w.days.length + ' giorni.', x.id ? w.text : 'Il viaggio com\'è nella proposta.', !x.o && (w.months.includes(mese) ? 'Non va bene con le tue risposte.' : `Non si può fare ${A.aMese(mese)}.`)].filter(Boolean).join(' '))}</small></button>`; }).join('')}</div>`;
}
// Cambiata la variante restano il giorno scelto e gli orari degli aeroporti che non cambiano, e la pagina non salta
async function cambiaVia(b) {
  const { id, route: prima } = prova, y = b.getBoundingClientRect().top, [g, a, h] = ['parti', 'atterra', 'decolla'].map(campo), fine = x => x.airport_out || x.airport;
  varianti[id] = b.dataset.variante;
  await viaggio(id);
  const metti = (c, v) => { const x = box.querySelector('#' + c); if (x) x.value = v; };
  if (prova.date.includes(g)) {
    metti('parti', g);
    if (prova.route.airport === prima.airport) metti('atterra', a);
    if (fine(prova.route) === fine(prima)) metti('decolla', h);
    rientra(); voli();
  }
  const ora = box.querySelector('[data-variante][aria-pressed=true]');
  ora?.focus({ preventScroll: true }); if (ora) scrollBy(0, ora.getBoundingClientRect().top - y);
}

// ——— i voli ———
const campo = id => box.querySelector('#' + id)?.value || '';
// Il giorno 1 è quello in cui si atterra. Chi atterra di notte, prima delle 5, arriva la sera prima: conta anche quella notte in albergo
const primoGiorno = () => { const g = campo('parti'), h = campo('atterra'); return g && h ? O.giorno1(g + 'T' + h, cat.regole.flights) : g; };
const ultimoGiorno = () => C.piu(primoGiorno(), prova.route.days.length - 1);
let toccato = false;   // il giorno del rientro segue quello di arrivo finché non lo si cambia
function rientra() {
  const x = box.querySelector('#riparti'); toccato = false;
  if (x && campo('parti')) { x.value = ultimoGiorno(); }
}
// Quello che si salva: solo gli orari scritti. Il giorno del rientro da solo conta se non è quello previsto
function orariVoli() {
  const g = campo('parti'), a = campo('atterra'), z = campo('riparti'), h = campo('decolla'), v = {};
  if (!g) return null;
  if (a) v.arrivo = g + 'T' + a;
  if (z && h) v.rientro = z + 'T' + h; else if (z && z !== ultimoGiorno()) v.rientro = z;
  return Object.keys(v).length ? v : null;
}
const perVoli = start => ({ days: prova.o.days, tolte: prova.o.tolte, route: prova.route, D: prova.D, tempi: prova.tempi, regole: cat.regole, start });
// "Cerca i voli", con quello che si è già scritto nel modulo. Si vede solo se è acceso in config.js e finché manca un orario
function cerca() {
  const q = box.querySelector('#cercavoli'); if (!q) return;
  const g = campo('parti'), serve = prova.date.includes(primoGiorno()) && !(campo('atterra') && campo('decolla'));
  const x = serve && C.cercaVoli(prova.D.dest, prova.route, chi, primoGiorno(), g, campo('riparti') || ultimoGiorno());
  // Senza città non c'è ricerca: si invita a sceglierla, se poi il link ci sarebbe
  q.innerHTML = !x ? '' : x.da ? (h => h && h + '<p class="small"><b>Avete scelto?</b> Scrivete qui sotto gli orari: il viaggio si adatta.</p>')(Partner.html('volo', x))
    : Partner.links('volo', { ...x, da: 'XXX' }).length ? '<p class="small">Per cercare i voli da qui, scegliete sopra la città da cui partite.</p>' : '';
}
let esito = null;   // l'ultimo risultato: null = non ci sono orari da guardare
function voli() {
  cerca();
  const p = box.querySelector('#prima'), q = box.querySelector('#esito'), g = primoGiorno(), bene = prova.date.includes(g);
  if (p) p.textContent = bene ? `Dall'Italia parti ${C.partenza(prova.D.dest, campo('parti'))}.` : '';
  if (!q) return;
  const v = bene && orariVoli(); esito = v ? O.adatta(perVoli(g), v) : null;
  box.querySelector('#consiglio').hidden = !!esito;
  if (!esito) { q.innerHTML = ''; return; }
  const F = cat.regole.flights, f = esito.offerta, dopo = C.piu(campo('riparti') || ultimoGiorno(), 1), nomi = f && O.elenco(f.torna.map(b => b.name));
  const buone = !esito.ok && esito.orari ? [['Atterraggio', esito.orari.arrivo], ['Decollo', esito.orari.rientro]].filter(([, L]) => L?.length).map(([n, L]) => `${n}: va bene ${O.fasce(L, F)}.`) : [];
  q.innerHTML = `<div class="nota${esito.ok ? '' : ' guaio'}"><b>${esito.ok ? 'Con questi voli' : 'Così non funziona'}</b>${esito.ok ? lista(esito.frasi, 'cosa') + (esito.conti ? `<p class="small mute">${esc(esito.conti)}</p>` : '') : `<p>${esc(esito.perche)}</p>${lista(buone, 'cosa')}`}
    ${f ? `<p>${f.torna.length ? `Con una notte in più ci ${f.torna.length > 1 ? 'stanno' : 'sta'} anche: ${esc(nomi)}.` : esito.ok ? 'Con una notte in più non si guida con il buio.' : 'Con una notte in più funziona.'} Il rientro sarebbe ${esc(C.con('il', dopo))}.</p><button class="btn sec" type="button" data-notte="${dopo}">Aggiungi una notte</button>` : ''}</div>`;
}
// Prima di comprare i voli: a che ora conviene atterrare e decollare per non perdere niente
function consiglia() {
  const p = box.querySelector('#consiglio'), g = campo('parti'); if (!p || !prova.date.includes(g)) return;
  const F = cat.regole.flights, x = perVoli(g), a = O.tutte(x, 'arrivo', true), z = O.tutte(x, 'rientro', true);
  const sempre = L => O.fasce(L, F) === 'a qualsiasi ora';
  p.textContent = sempre(a) && sempre(z) ? 'Per questo viaggio vanno bene voli a qualsiasi ora.' : a.length && z.length ? `Per non perdere nessuna tappa: atterrate ${O.fasce(a, F)} e decollate ${O.fasce(z, F)}.`
    : a.length ? '' : 'A qualunque ora si atterri, il primo giorno non ci sta tutto: conviene una notte in più.';
}
box.addEventListener('input', e => {
  const c = e.target.id; if (!['parti', 'atterra', 'riparti', 'decolla'].includes(c)) return;
  if (c === 'riparti') toccato = true; else if (!toccato && c !== 'decolla') rientra();
  if (c === 'parti') { clearTimeout(consiglia.t); consiglia.t = setTimeout(consiglia, 300); }
  voli();
});

// Il costo per quanti si è, con le parti di cui è fatto. Il numero scritto nel percorso non dice per quante persone vale: da soli non basta, e non si fa un totale
const PARTI = { noleggio: 'Auto a noleggio', strada: 'Carburante, pedaggi e parcheggi', letti: 'Letti', cibo: 'Cibo', biglietti: 'Ingressi e biglietti' };
function conto(n) {
  const { o, route, D, r: rr } = prova, x = Costi.calcola(route, D, { mese: rr.mese, persone: n, biglietti: o.spese }, R().costs), voi = n === 1 ? 'una persona' : n + ' persone';
  if (!x) return o.costo ? `<p class="small mute">Il costo per ${voi} è ancora da calcolare.</p>` : !route.budget_day_eur ? '' : `<p class="small mute">${n === 1 ? `Da soli si spende più di ${euro(route.budget_day_eur)} al giorno: ${route.vehicle === 'public' ? 'la camera non si divide' : 'l\'auto e la camera non si dividono'}.`
    : `In tutto circa ${euro(Math.round(route.budget_day_eur * route.days.length * n / 10) * 10)} per ${voi}, senza il volo.`}</p>`;
  const senza = o.senzaPrezzo.length || o.passaggiSenzaPrezzo.length, [a, m] = x.data.split('-');
  return `<p><b>Circa ${euro(x.giorno)} al giorno a persona.</b> In tutto circa ${euro(x.persona)}${n > 1 ? ` a testa, ${euro(x.tutti)} per ${voi}` : ''}, senza il volo.</p>
    <dl class="costo">${Object.entries(x.parti).filter(([, v]) => v).map(([k, v]) => `<dt>${k === 'strada' && !route.cost.car_days ? 'Autobus e metro in città' : PARTI[k]}</dt><dd>${euro(v)}</dd>`).join('')}</dl>
    <p class="small mute">Euro al giorno a persona, con i prezzi ${x.alta ? 'dei mesi più cari' : 'fuori dai mesi più cari'}; il prezzo più vecchio è di ${A.MESI[m - 1]} ${a}. Camera doppia semplice${n % 2 ? n === 1 ? ' tutta per te' : ', una persona dorme da sola' : ''}, e una cena al ristorante al giorno. Non ci sono l'assicurazione di viaggio e gli acquisti${senza ? ', e i biglietti con il prezzo da verificare' : ''}.</p>`;
}
// In quanti: si ricorda per la prossima volta
function conta(piu = 0) {
  const [a, b] = V.PERSONE, n = chi.persone = Math.min(b, Math.max(a, (chi.persone || 2) + piu));
  if (!box.querySelector('#quanti')) return;
  box.querySelector('#quanti').textContent = n === 1 ? '1 persona' : n + ' persone';
  for (const x of box.querySelectorAll('[data-conta]')) x.disabled = n === (x.dataset.conta < 0 ? a : b);
  box.querySelector('#conto').innerHTML = conto(n);
  salvaChi(); cerca();
}
const salvaChi = () => { try { localStorage.setItem(K_CHI, JSON.stringify(chi)); } catch (e) {} };
box.addEventListener('change', e => { if (e.target.id === 'citta') { chi.citta = e.target.value; salvaChi(); cerca(); } });

let prova, nuovo;   // il viaggio aperto in questo momento, e il codice di quello che si sta creando
// La data proposta: il primo sabato tra almeno due settimane, se c'è
const sabato = date => { const L = date.filter(g => new Date(g + 'T00:00Z').getUTCDay() === 6); return L.find(g => g >= C.piu(oggi(), 14)) || L[0] || date[0]; };
// "dal 1° giugno 2027 al 30 giugno 2027". Nel mese di oggi i periodi sono due: quest'anno e il prossimo
const periodi = date => [...new Set(date.map(g => g.slice(0, 4)))].map(a => date.filter(g => g.startsWith(a))).map(L => L.length === 1 ? con('il', L[0]) : `${con('dal', L[0])} ${con('al', L.at(-1))}`).join(', oppure ');
box.addEventListener('submit', async e => {
  if (!e.target.matches('[data-parti]')) return;
  e.preventDefault();
  const g = primoGiorno(), { route, D, date, r: rr } = prova;
  if (!date.includes(g)) {
    const m = Number(g.slice(5, 7));
    box.querySelector('#partino').textContent = !g ? 'Scegli un giorno.' : g <= oggi() ? 'Scegli un giorno futuro.' : m !== rr.mese ? r.mese ? `Hai chiesto ${A.MESI[r.mese - 1]}: per un altro mese cambia la prima risposta.` : `Hai scelto ${A.MESI[rr.mese - 1]}: per un altro mese toccalo qui sopra, in "In che mese?".` : C.problema(route, D, rr, g, R()) || `Si può arrivare ${periodi(date)}.`;
    return;
  }
  if (esito && !esito.ok) { box.querySelector('#partino').textContent = 'Con questi voli il viaggio non funziona: cambiate gli orari, o cancellateli per ora.'; return; }
  // Il codice resta lo stesso se si riprova: così una risposta persa per strada non crea due viaggi
  const v = V.pulito({ dest: D.id, route: route.id, start: g, r: rr, ...chi, flessibile: !r.mese, voli: orariVoli(), variante: varianti[route.id] }), che = JSON.stringify(v);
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
  const h = location.hash.slice(1), m = mancante(), daViaggio = vista.startsWith('viaggio-'); vista = h;
  if (/^[1-6]$/.test(h) && (m < 0 || h - 1 <= m)) return domanda(h - 1);
  if (!h && m === 0) return domanda(0);
  if (m >= 0) return location.replace('#' + (m + 1));
  if (h.startsWith('viaggio-')) return viaggio(h.slice(8));
  if (h !== 'proposte') return location.replace('#proposte');
  proposte();
  if (daViaggio) scrollTo(0, posto);
}
// Da un viaggio si torna alle proposte nel punto in cui si era
let posto = 0, vista = '';
box.addEventListener('click', e => { if (e.target.closest('a[href^="#viaggio-"]')) posto = scrollY; });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act === 'tema-flip') { temaSet(temaDark() ? 'chiaro' : 'scuro'); temaIcon(); }
  else if (b.dataset.conta) conta(Number(b.dataset.conta));
  else if (b.dataset.mese) { const y = scrollY; mesi[prova.id] = Number(b.dataset.mese); viaggio(prova.id).then(() => { scrollTo(0, y); box.querySelector('[data-mese][aria-pressed=true]')?.focus({ preventScroll: true }); }); }
  else if (b.dataset.variante != null) cambiaVia(b);
  else if (b.dataset.notte) { box.querySelector('#riparti').value = b.dataset.notte; toccato = true; voli(); box.querySelector('#esito').scrollIntoView({ block: 'nearest' }); }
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
