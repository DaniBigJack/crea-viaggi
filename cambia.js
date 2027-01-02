// «Cambia qualcosa»: il riquadro nell'anteprima di un viaggio. Si tocca che cosa si vorrebbe diverso, si vedono al massimo tre cambi, si confrontano con il viaggio di adesso e si accettano o no. Niente cambia da solo, e "Rimetti com'era" c'è sempre.
// I cambi li trova modifiche.js, senza AI. Qui ci sono solo il riquadro e i suoi tocchi: la pagina attorno (crea.js, o giorni.js in un viaggio già creato) dà il viaggio e si ridisegna quando se ne accetta uno. Acceso in config.js (MODIFICHE).
(function () {
const A = window.Abbina, C = window.Componi, M = window.Modifiche, P = window.Parole;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const maiu = s => s[0].toUpperCase() + s.slice(1), elenco = L => window.Voli.elenco(L);

// Lo stato di un viaggio. L: le ricette accettate, una dopo l'altra; l'ultima è il viaggio di adesso. esito: quello che si è trovato; guarda: la proposta aperta nel confronto; lato: quale programma sta sulla cartina; vedere: i posti da aggiungere; idee: quelli che l'AI ha trovato vicini alla frase, [{ b, per: le parole della frase }], basta che uno ci stia; testo: quello che si sta scrivendo; capito: che cosa se n'è capito, a parole
const nuovo = m => ({ L: m ? [m] : [], voglie: new Set(), tieni: new Set(), vedere: new Set(), via: new Set(), idee: [], esito: null, guarda: null, lato: 'dopo', detto: '', testo: '', capito: '' });
const pulisci = s => Object.assign(s, { voglie: new Set(), tieni: new Set(), vedere: new Set(), via: new Set(), idee: [], esito: null, guarda: null, lato: 'dopo', detto: '', testo: '', capito: '' });

// ——— le differenze, a parole ———
const giorni = n => n === 1 ? 'un giorno' : n + ' giorni', cinque = n => Math.round(n / 5) * 5;
const guida = h => C.guidaTesto(h).replace('~', 'circa ').replace(/(\d+)h(\d\d)/, '$1 h $2 min').replace(/(\d+)h/, '$1 h');
const volte = (n, uno, tanti) => n ? `${Math.abs(n) === 1 ? uno : Math.abs(n) + ' ' + tanti} ${n > 0 ? 'in più' : 'in meno'}` : '';
// voglie: quello che si è chiesto sta davanti, nel titolo; il resto dopo. Restituisce [titolo, resto]
function delta(p, q, voglie = []) {
  const g = q.m.giorni - p.m.giorni, h = q.m.guida - p.m.guida, e = p.m.costo == null || q.m.costo == null ? null : cinque(q.m.costo - p.m.costo), come = n => n > 0 ? 'in più' : 'in meno', altri = q.m.ignoti.filter(i => !p.m.ignoti.includes(i)).length;
  const L = [[['piu', 'meno'], g ? `${giorni(Math.abs(g))} ${come(g)}` : 'gli stessi giorni'], [['guida'], Math.abs(h) >= .25 ? `${guida(Math.abs(h))} di guida ${come(h)}` : p.m.guida || q.m.guida ? 'la stessa guida' : ''],
    [['alberghi'], volte(q.m.cambi - p.m.cambi, 'un cambio d\'albergo', 'cambi d\'albergo')], [['notte'], volte(q.m.notti - p.m.notti, 'una notte in viaggio', 'notti in viaggio')],
    [['costo'], e == null ? 'costo da calcolare' : e ? `circa ${Math.abs(e)} € ${come(e)} a testa` : 'costo quasi uguale'], [[], altri ? (altri === 1 ? 'un prezzo ancora da verificare' : altri + ' prezzi ancora da verificare') : '']].filter(x => x[1]);
  const mia = x => x[0].some(k => voglie.includes(k)), temi = voglie.filter(k => !['piu', 'meno', 'guida', 'costo', 'alberghi', 'notte'].includes(k)).map(k => M.VOGLIE[k][0].toLowerCase());
  return [[...L.filter(mia).map(x => x[1]), ...temi], L.filter(x => !mia(x)).map(x => x[1])];
}
// "il giorno 4", "i giorni 4, 5 e 6"
const quali = L => L.length === 1 ? `il giorno ${L[0] + 1}` : `i giorni ${elenco(L.map(i => String(i + 1)))}`;
const nomi = L => elenco(L.map(b => `«${b.name}»`));
// I luoghi uno per riga: molti nomi hanno già una virgola o una "e" dentro. fine(b): quello che sta in fondo alla riga
const righe = (titolo, L, classe, fine = () => '') => L.length ? `<div class="${classe}"><h5>${titolo}</h5><ul>${L.map(b => `<li><span>${esc(b.name)}</span>${fine(b)}</li>`).join('')}</ul></div>` : '';
// Che cosa succede ai giorni: "Cambia il giorno 5", "Si toglie il giorno 3", "Al posto dei giorni 2 e 3 ce n'è uno nuovo". I numeri di quelli che c'erano sono quelli di adesso
function toccati(p, q) {
  return maiu(M.confronta(p.ora, q).filter(g => !g.uguale).map(({ prima: a, dopo: z }) => !a.length ? `${z.length > 1 ? 'si aggiungono' : 'si aggiunge'} ${quali(z)}` : !z.length ? `${a.length > 1 ? 'si tolgono' : 'si toglie'} ${quali(a)}`
    : a.length === z.length ? `${a.length > 1 ? 'cambiano' : 'cambia'} ${quali(a)}` : `al posto ${quali(a).replace(/^il /, 'del ').replace(/^i /, 'dei ')} ${z.length > 1 ? `ce ne sono ${z.length} nuovi` : 'ce n\'è uno nuovo'}`).join(', '));
}

// p: { com: il percorso scritto con la sua variante, D, tempi, regole, r: le risposte con il mese, terra: la mappa, prima: il viaggio com'è scritto, ora: quello di adesso, codice(o): il link di un altro viaggio }, da prepara().
// In un viaggio già creato (giorni.js) anche: vale(o): regge con la data e i voli scelti; fissi: il volo di ritorno è scritto, i giorni restano quanti sono; avvisi(o): che cosa tocca di prenotato; data(i): il giorno del mese; prova e orari: due frasi in più; daSalvare(s) e salva(s, bottone, no): i cambi accettati si salvano tutti insieme
function prepara(p, s) {
  const prova = m => { const x = m ? M.valida(p.com, p.D, p.r, p.tempi, p.regole, m) : null; return x && { ...x, m: M.misure(x) }; }, prima = prova(M.scrivi(M.diPartenza(p.com))); if (!prima) return null;
  // Con un altro mese o un altro aeroporto un cambio può non reggere più: si torna all'ultimo che va bene, e si dice
  const n = s.L.length; let ora = prima; while (s.L.length && !(ora = prova(s.L.at(-1)))) s.L.pop();
  if (n > s.L.length) { pulisci(s); s.detto = s.L.length ? 'L\'ultimo cambio qui non regge più, e l\'abbiamo tolto. Gli altri restano.' : 'Il cambio che avevate scelto qui non regge più: questo è di nuovo il viaggio com\'era.'; }
  return { ...p, prima, ora: s.L.length ? ora : prima };
}
const chiave = s => JSON.stringify([s.L.at(-1) || '', [...s.voglie], [...s.tieni], [...s.vedere], s.idee.map(x => x.b), [...s.via]]), chiesto = s => s.via.size || s.voglie.size || s.vedere.size || s.idee.length;
const tutto = g => { for (;;) { const { done, value } = g.next(); if (done) return value; } };
// La risposta è una sola, sia per chi tocca sia per la lista dei posti, che la prova prima (guarda()): se c'è già non si rifà
function* cerca(p, s) {
  const di = chiave(s), x = p.risposte?.get(di) || p.gia?.get(di) || (yield* risposta(p, s)); yield;
  s.esito = { di, ...x, altri: x.proposte.length || !p.codice || !s.voglie.size && !s.vedere.size && !s.idee.length ? [] : M.altri(p.com, p.D, p.r, p.tempi, p.regole, p.ora, { voglie: [...s.voglie], tieni: [...s.tieni], vedere: s.idee.length ? s.idee.slice(0, 1).map(x => x.b) : [...s.vedere] }) };
}
// A pezzi (yield), come aPezzi() in modifiche.js: chi la chiede mentre la pagina è in uso si ferma quando vuole
function* risposta(p, s) {
  if (s.idee.length) return yield* idee(p, s);
  const chi = [p.com, p.D, p.r, p.tempi, p.regole, p.ora.ricetta, { voglie: [...s.voglie], tieni: [...s.tieni], vedere: [...s.vedere], via: [...s.via], fissi: p.fissi }, p.vale ? 9 : 3], x = s.vedere.size ? yield* M.aPezzi(...chi) : yield* M.cercaPezzi(...chi), proposte = yield* buone(p, x.proposte);
  return { ...x, proposte, data: x.proposte.length > 0 && !proposte.length };
}

// In un viaggio già creato valgono solo i cambi che reggono con la sua data e i suoi voli: se ne cercano di più, e restano i primi tre che vanno
function* buone(p, L) { if (!p.vale) return L; const si = []; for (const q of L) if (si.length < 3) { if (p.vale(q)) si.push(q); yield; } return si; }
// Che cosa si può chiedere. Con il volo di ritorno già scritto, non i giorni in più o in meno
const voglieDi = p => M.voglie(p.ora, p.D).filter(k => !(p.fissi && (k === 'piu' || k === 'meno')));
// Con le idee dell'AI: si prova un posto alla volta, dal più vicino alla frase, e di ognuno si tiene il cambio migliore. Chi non ci sta non si nasconde: si dice il perché
function* idee(p, s) {
  const proposte = [], no = [], visti = new Set(); let soli = false;   // soli: con i desideri insieme non si può, restano i posti
  for (const V of s.voglie.size ? [[...s.voglie], []] : [[]]) { if (proposte.length) break; no.length = 0; soli = V.length < s.voglie.size; for (const { b, per } of s.idee) {
    if (proposte.length > 2) break;
    const x = yield* M.aPezzi(p.com, p.D, p.r, p.tempi, p.regole, p.ora.ricetta, { voglie: V, tieni: [...s.tieni], vedere: [...s.vedere, b], via: [...s.via], fissi: p.fissi }, p.vale ? 4 : 1), q = (yield* buone(p, x.proposte))[0];
    if (q && !visti.has(q.ricetta)) { visti.add(q.ricetta); proposte.push({ ...q, per, idea: b }); } else if (!q) no.push(...x.proposte.length ? [{ b, che: 'data' }] : x.senza.filter(y => y.b === b)); } }
  return { proposte, senza: no, sole: [], soli: soli && proposte.length > 0 };
}

// ——— il riquadro ———
const tocco = (che, valore, testo, classe = 'btn ghost', altro = '') => `<button class="${classe}" type="button" data-cb="${che}" data-val="${esc(valore)}"${altro}>${testo}</button>`;
// Quello che si chiede, e il viaggio ce l'ha già
const GIA = { alberghi: 'Qui si dorme già sempre nello stesso posto.', notte: 'In questo viaggio non si viaggia mai di notte.' };
// I desideri che il servizio conosce (DESIDERI in worker.js): uno in più, e rifiuta la domanda
const PER_AI = ['guida', 'costo', 'piu', 'meno', 'natura', 'mare', 'citta', 'cammini'];
// Quello che si è scritto diventa desideri accesi, che si vedono e si possono spegnere, e una frase che dice che cosa si è capito e che cosa no. Nessun cambio parte da qui
function ascolta(p, s) {
  const precisi = M.precise(p.D), qui = new Set([...voglieDi(p), ...precisi]), nomeV = k => `«${M.VOGLIE[k][0]}»`, ci = new Set(p.ora.o.days.flatMap(d => d.tappe.map(t => t.b.id))), posti = [...ci].map(id => p.D.blocks[id]), altri = Object.values(p.D.blocks).filter(b => !ci.has(b.id));
  const x = P.capisci(s.testo, { giorni: p.ora.m.giorni, luoghi: posti, altri, precisi });
  // Dove non si guida, «meno spostamenti» vuol dire meno letti
  if (x.voglie.includes('guida') && !qui.has('guida') && qui.has('alberghi') && /spostament|trasferiment/i.test(s.testo)) x.voglie.splice(x.voglie.indexOf('guida'), 1, 'alberghi');
  const si = [...new Set(x.voglie)].filter(k => qui.has(k)), gia = x.voglie.filter(k => !qui.has(k) && GIA[k]), no = x.voglie.filter(k => !qui.has(k) && !GIA[k]);
  s.voglie = new Set(si); s.tieni = new Set(x.tieni); s.vedere = new Set(x.vedere); s.via = new Set(x.via); s.idee = [];
  // «Meno musei», «più calma»: quale posto togliere lo sceglie chi legge (scegliete())
  const che = [x.generi.length ? 'meno ' + elenco(x.generi) : '', x.piano ? 'giornate più tranquille' : ''].filter(Boolean), L = x.piano ? posti.map(b => b.id).filter(b => !x.via.includes(b) && !x.tieni.includes(b)) : x.quali;
  s.quali = che.length ? { che, L, dice: L.length ? `${x.piano ? 'Si fa togliendo qualcosa' : 'Il viaggio ne ha'}: toccate qui sotto che cosa togliere.` : 'Ma in questo viaggio non ce ne sono.' } : null;
  s.capito = [
    si.length || x.tieni.length || x.vedere.length || x.via.length || che.length ? `Abbiamo capito: ${elenco([...che, ...x.via.map(b => `togliere «${p.D.blocks[b].name}»`), ...x.vedere.map(b => `vedere «${p.D.blocks[b].name}»`), ...si.map(nomeV), ...x.tieni.map(b => `tenere «${p.D.blocks[b].name}»`)])}. ${che.length ? s.quali.dice : `Se non è così, ${si.length || x.vedere.length || x.via.length ? 'toccate qui sotto per cambiare' : 'riscrivetelo'}.`}` : '',
    !si.length && !x.vedere.length && !x.via.length && !che.length && x.tieni.length ? 'E che cosa vorreste diverso?' : '', x.molti && (si.includes('piu') || si.includes('meno')) ? 'Si cambia un giorno alla volta: accettato il primo, si può continuare.' : '',
    ...gia.map(k => GIA[k]), no.length ? `Per questo viaggio non si può chiedere: ${elenco(no.map(nomeV))}.${p.fissi && no.some(k => k === 'piu' || k === 'meno') ? ' Avete scritto il volo di ritorno.' : ''}` : '', x.dubbi.length ? `Questo non l'abbiamo capito, o qui non si può ancora chiedere: ${elenco(x.dubbi.map(d => `«${d}»`))}.` : '',
    !si.length && !x.tieni.length && !x.vedere.length && !x.via.length && !che.length && !gia.length ? 'Provate con parole semplici, come «guidare meno» o «togliere» e il nome di un posto, oppure toccate qui sotto.' : ''
  ].filter(Boolean).join(' ');
  return x.dubbi.length || x.resta || !si.length && !che.length && !x.via.length && !x.vedere.length && !x.tieni.length && !no.length && !gia.length ? { capito: s.capito, certe: x.certe } : null;   // resta qualcosa da capire
}
// Le parole che non si capiscono da soli le legge un'AI (servizio/parole/). Partono la frase e i posti fra cui scegliere, che sono quelli pubblicati nel catalogo: niente nomi, date o codici
async function chiediAI(p, frase) {
  const posti = daAggiungere(p).slice(0, 60), nome = b => p.D.blocks[b].name;
  const x = await fetch(window.PAROLE_AI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ frase, meta: p.D.name || p.D.id, desideri: voglieDi(p).filter(k => PER_AI.includes(k)),
    dentro: [...new Set(p.ora.o.days.flatMap(d => d.tappe.map(t => t.b.id)))].slice(0, 40).map(nome), posti: posti.map(b => [b.name, b.category, b.difficulty || 0, b.duration_h || 0, String(b.text || '').slice(0, 260)]) }) });
  if (!x.ok) throw new Error('AI ' + x.status);
  const r = await x.json(); return { ...r, posti: r.posti.filter(i => posti[i.n]).map(i => ({ b: posti[i.n].id, per: i.per })) };
}
// La risposta si aggiunge a quello che si era già capito da soli. x: null = l'AI non risponde, e resta la lettura semplice
function ascoltaAI(p, s, x, { capito, certe }) {
  if (!x) return void (s.capito = `${capito} Adesso l'intelligenza artificiale non risponde: vale quello che l'app capisce da sola.`);
  if (x.posti.length) s.voglie = new Set([...s.voglie].filter(k => certe.includes(k)));   // trovato il posto, i desideri solo indovinati da una parola lasciano il passo
  const qui = voglieDi(p); for (const k of x.desideri) if (qui.includes(k) && !(k === 'piu' && s.voglie.has('meno')) && !(k === 'meno' && s.voglie.has('piu'))) s.voglie.add(k);
  s.idee = x.posti.filter(i => !s.vedere.has(i.b));
  const L = [...s.quali?.che || [], ...[...s.via].map(b => `togliere «${p.D.blocks[b].name}»`), ...[...s.vedere].map(b => `vedere «${p.D.blocks[b].name}»`), ...[...s.voglie].map(k => `«${M.VOGLIE[k][0]}»`), ...[...s.tieni].map(b => `tenere «${p.D.blocks[b].name}»`)];
  s.capito = [L.length ? `Abbiamo capito: ${elenco(L)}.${s.quali ? ' ' + s.quali.dice : ''}` : '', s.idee.length ? 'I posti qui sotto li ha scelti un\'intelligenza artificiale, fra quelli del nostro catalogo: può sbagliare. Gli orari e le strade li controlla l\'app.' : '',
    x.resto.length ? `A questo qui non possiamo rispondere: ${elenco(x.resto.map(d => `«${d}»`))}.` : '', !L.length && !s.idee.length ? `${x.resto.length ? '' : 'Fra i posti che possiamo aggiungere non ce n\'è uno che somigli a quello che avete scritto. '}Provate con altre parole, o toccate qui sotto.` : ''].filter(Boolean).join(' ');
}
const scrivi = s => `<form class="aparole"><label for="cambia-t">Scrivetelo con parole vostre</label><div><input id="cambia-t" type="text" maxlength="${P.LUNGO}" autocomplete="off" enterkeyhint="search" placeholder="Togliere un posto" value="${esc(s.testo)}"><button class="btn sec" type="submit">Cerca</button></div></form>${window.PAROLE_AI ? '<p class="small mute">Quello che l\'app non capisce da sola lo legge un\'intelligenza artificiale: non scriveteci nomi o dati personali.</p>' : ''}${s.capito ? `<p class="nota capito" role="status" tabindex="-1">${esc(s.capito)}</p>` : ''}`;
function chips(p, s) {
  // Quello che si è provato prima (sonda()) e non porta a niente non è un bottone: si dice in una riga. Chi l'ha scritto lo vede acceso, e lo può spegnere
  const tutte = [...new Set([...voglieDi(p), ...s.voglie])], L = tutte.filter(k => !p.puo || p.puo.has(k) || s.voglie.has(k)), no = tutte.filter(k => !L.includes(k)), lista = posti(p, s);
  return `${L.length || lista ? `<p class="small oppure">${L.length > 1 ? 'Oppure toccate, anche più di uno:' : L.length ? 'Oppure toccate:' : 'Oppure scegliete un posto:'}</p>` : ''}${p.fissi ? '<p class="small mute">Il volo di ritorno è scritto, quindi i giorni restano quanti sono.</p>' : ''}<div class="chips wrap" role="group" aria-label="Che cosa vorreste"${L.length ? '' : ' hidden'}>${L.map(k => tocco('voglia', k, esc(M.VOGLIE[k][0]), '', ` aria-pressed="${s.voglie.has(k)}"`)).join('')}</div>${no.length ? `<p class="small mute nonqui">Qui non troviamo un cambio per: ${esc(elenco(no.map(k => M.VOGLIE[k][0].toLowerCase())))}.</p>` : ''}${lista}${togliere(p, s)}`;
}
const scegliete = (p, s) => s.quali?.L.length ? `<div class="togliere"><div class="chips wrap" role="group" aria-label="Che cosa togliere">${s.quali.L.map(b => tocco('togli', b, esc(p.D.blocks[b].name), '')).join('')}</div></div>` : '';
// I posti del viaggio, da togliere con un tocco: quelli da vedere, non le corse
function togliere(p, s) {
  const L = [...new Map(p.ora.o.days.flatMap(d => d.tappe.map(t => [t.b.id, t.b]))).values()].filter(b => !s.via.has(b.id) && !s.tieni.has(b.id)); if (L.length < 2 || s.via.size > 2) return '';
  return `<details class="togliere"><summary>Togli un posto<small>${L.length} che nel viaggio ci sono</small></summary><div class="ci"><div class="chips wrap">${L.map(b => tocco('togli', b.id, esc(b.name), '')).join('')}</div></div></details>`;
}
// I posti che nel viaggio non ci sono, i più vicini a dove si dorme per primi
function daAggiungere(p) {
  if (p.lista) return p.lista;
  const n = new Map(p.tempi.points.map((x, i) => [x, i])), letti = [...new Set(p.ora.route.days.map(d => d.base).filter(Boolean))], quanto = b => Math.min(...letti.map(l => p.tempi.min[n.get(l)]?.[n.get(b.id)] ?? 9999));
  return p.lista = M.chiedibili(p.ora, p.D, p.r).map(b => [b, quanto(b)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
// Chi non ne conosce i nomi li sceglie da qui. Davanti quelli per cui un giorno c'è, con quello che si è già scelto; gli altri a parte, chiusi: chi li tocca sa il perché
// Si prova un posto alla volta, solo con la lista aperta (guarda()), e chi è già scritto non si muove: i nuovi vanno in fondo, e quelli che non ci stanno arrivano alla fine
const con = (s, b) => ({ ...s, vedere: new Set([...s.vedere, b]) }), offerti = (p, s) => s.vedere.size > 2 ? [] : daAggiungere(p).filter(b => !s.vedere.has(b.id));
const ciSta = (x, b) => x.proposte.some(q => q.route.days.some(d => d.stops.some(t => t.block === b)));
function provati(p, s) {
  const L = offerti(p, s), si = [], no = [];
  for (const b of L) { const x = p.risposte?.get(chiave(con(s, b.id))); if (!x) return { L, si, no, fine: false }; (ciSta(x, b.id) ? si : no).push(b); }
  return { L, si, no, fine: true };
}
function* provaTutti(p, s) { for (const b of offerti(p, s)) { const x = con(s, b.id), k = chiave(x); if (!p.risposte.has(k)) p.risposte.set(k, yield* risposta(p, x)); yield; } }
const bottoni = L => L.map(b => tocco('vedere', b.id, esc(b.name), '')).join('');
// Quello che si è scelto e che nel cambio c'è davvero: un posto che non ci sta non conta
const insieme = s => s.voglie.size || s.tieni.size || s.idee.length || [...s.vedere].some(b => !s.esito?.senza?.some(y => y.b === b)) ? ' insieme a quello che avete scelto' : '';
const questi = s => `Questi ci stanno${insieme(s)}, per primi i più vicini a dove dormite.`;
const nessuno = (s, L) => L.length === 1 ? `Resta solo «${L[0].name}», ma in questo viaggio non ci sta${insieme(s)}.` : `In questo viaggio non ce ne sta nessuno${insieme(s)}, neanche cambiando qualche giorno.`;
const fuori = (L, soli) => L.length ? `<details class="fuori"><summary>${L.length === 1 ? soli ? 'Vedi perché' : 'Uno non ci sta' : soli ? 'Vedi quali sono, e perché' : L.length + ' non ci stanno'}</summary><p class="small mute">${L.length === 1 ? 'Toccatelo' : 'Toccatene uno'}: vi diciamo il perché, e se c'è un altro viaggio che ci va.</p><div class="chips wrap">${bottoni(L)}</div></details>` : '';
function posti(p, s) {
  const { L, si, no, fine } = provati(p, s); if (!L.length) return '';
  return `<details class="posti"><summary>Aggiungi un posto<small>${L.length === 1 ? 'Uno che nel viaggio non c\'è' : L.length + ' che nel viaggio non ci sono'}</small></summary><div class="ci">
    <p class="small mute"${si.length ? '' : ' hidden'}>${esc(questi(s))}</p><div class="chips wrap"${si.length ? '' : ' hidden'}>${bottoni(si)}</div><p class="small${fine && si.length ? ' sr' : ''}" role="status">${esc(attesa(s, { si, no, fine }))}</p>${fine ? fuori(no, !si.length) : ''}</div></details>`;
}
const attesa = (s, { si, no, fine }) => !fine ? 'Guardiamo quali ci stanno…' : si.length ? `Fatto: ${si.length === 1 ? 'uno ci sta' : si.length + ' ci stanno'}${no.length ? `, ${no.length} no` : ''}.` : nessuno(s, no);
// Scrive nella lista aperta quello che si è saputo da poco, senza rifarla
function aggiorna(d, p, s) {
  const x = provati(p, s), [testa, chip, stato] = d.querySelector('.ci').children, nuovi = x.si.slice(chip.children.length), dice = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  dice(testa, questi(s)); dice(stato, attesa(s, x));
  if (nuovi.length) { chip.insertAdjacentHTML('beforeend', bottoni(nuovi)); testa.hidden = chip.hidden = false; }
  if (x.fine && !chip.dataset.fine) { chip.dataset.fine = 1; stato.classList.toggle('sr', x.si.length > 0); if (!d.querySelector('.fuori')) stato.insertAdjacentHTML('afterend', fuori(x.no, !x.si.length)); }
}
// Dove si dorme di più e dove di meno: "Una notte in più a Flåm, una in meno a Bergen"
function notti(p, q) {
  const N = x => { const m = new Map(); for (const d of x.route.days) if (d.base) m.set(d.base, (m.get(d.base) || 0) + 1); return m; }, a = N(p.ora), z = N(q), D = [...new Set([...z.keys(), ...a.keys()])].map(b => [b, (z.get(b) || 0) - (a.get(b) || 0)]).filter(x => x[1]);
  const quante = n => n === 1 ? 'una notte' : n + ' notti', dove = b => `${A.prepA(p.D.bases[b].name)} ${p.D.bases[b].name}`;
  return maiu(elenco(D.sort((x, y) => y[1] - x[1]).map(([b, n]) => `${quante(Math.abs(n))} ${n > 0 ? 'in più' : 'in meno'} ${dove(b)}`)));
}
function proposta(p, s, q, i) {
  const letti = x => x.route.days.map(d => d.base).filter((b, i, L) => b !== L[i - 1]).join(), { via, nuovi } = M.differenze(p.ora, q), [titolo, resto] = delta(p.ora, q, [...s.voglie]);
  const con = [...s.vedere, ...(q.idea ? [q.idea] : [])].map(b => p.D.blocks[b]).filter(b => q.route.days.some(d => d.stops.some(t => t.block === b.id)));
  return `<li class="cambio"><h4>${esc(maiu(elenco([...(s.via.size ? ['senza ' + nomi([...s.via].map(b => p.D.blocks[b]))] : []), ...(con.length ? ['con ' + nomi(con)] : []), ...titolo])))}<small>${esc(maiu(resto.join(' · ')))}</small></h4>${q.per ? `<p class="small">Avete scritto: «${esc(q.per)}».</p>` : ''}
    ${righe('Arriva', nuovi, 'arriva')}${righe('Se ne va', via.filter(b => !s.via.has(b.id)), 'va', b => s.tieni.size < 4 ? tocco('tieni', b.id, 'Tienilo', 'btn ghost', ` aria-label="${esc(`Tieni «${b.name}»`)}"`) : '')}
    ${letti(q) !== letti(p.ora) ? `<p class="small"><b>Si dorme altrove:</b> ${esc(notti(p, q).replace(/^./, c => c.toLowerCase()) || 'le stesse notti, in un altro ordine')}.</p>` : ''}<p class="small mute">${esc(toccati(p, q))}. Il resto non si tocca.</p>
    ${tocco('guarda', i, 'Confronta i giorni', 'btn sec wide')}</li>`;
}
// I posti che non ci stanno, ognuno con il suo perché
function senza(p, s) {
  const gia = con => `nel viaggio c'è già «${p.D.blocks[con].name}», che è lo stesso posto`, letto = ore => Number.isFinite(ore) ? `a circa ${guida(ore).replace(/^circa /, '')} di strada` : 'lontano', PERCHE = {
    mese: () => 'nel mese che avete scelto non si visita', mezzo: () => 'serve un fuoristrada, e questo viaggio non ce l\'ha', senzaauto: () => 'non sappiamo come ci si arriva senza auto', corse: () => 'non abbiamo trovato corse, con un orario che conosciamo, che ci arrivino in tempo', isola: () => 'in auto non ci si arriva: c\'è di mezzo il mare, o una strada che non conosciamo', strada: () => 'si passerebbe più tempo in viaggio che a vedere qualcosa',
    data: () => 'con la data o i voli di questo viaggio non va bene', lontano: ore => `è ${letto(ore)} dal posto più vicino dove dormite: è troppo, anche dormendo più vicino`, fatica: () => 'è più faticoso di quello che avete chiesto', tempo: () => 'non c\'è un giorno in cui ci stia senza orari impossibili',
    tramonto: (ore, cala) => `ci si va per il tramonto${cala ? ` (verso le ${window.Voli.ora(Math.round(cala / 5) * 5)})` : ''}, e ci arrivereste troppo tardi`,
    buio: (ore, cala) => `si visita con la luce, ma ci arrivereste troppo tardi, e prima di finire sarebbe già buio${cala ? ` (il sole tramonta verso le ${window.Voli.ora(Math.round(cala / 5) * 5)})` : ''}`
  };
  return s.esito.senza.map(({ b, che, ore, con, cala }) => esc(`«${p.D.blocks[b].name}» non ci sta: ${con ? gia(con) : PERCHE[che](ore, cala)}.`)).join(' ');
}
// Perché non c'è niente, e che cosa si può fare
function niente(p, s) {
  const nome = k => `«${M.VOGLIE[k][0]}»`, W = [...s.voglie], { sole, altri } = s.esito;
  const perche = s.esito.data ? 'Un cambio ci sarebbe, ma non va bene con la data o i voli di questo viaggio.' : s.idee.length ? s.esito.senza.length ? senza(p, s) : 'Questi posti, insieme al resto che avete chiesto, non ci stanno.' : s.vedere.size ? s.esito.senza.length ? senza(p, s) : `Insieme non si può: ${esc(nomi([...s.vedere].map(b => p.D.blocks[b])))} da ${s.vedere.size > 1 ? 'soli ci stanno' : 'solo ci sta'}, ma non con ${esc(elenco(W.map(nome)))}.` : s.tieni.size ? `Tenendo ${esc(nomi([...s.tieni].map(b => p.D.blocks[b])))} non c'è un cambio che regga.`
    : s.via.size ? `Togliere ${esc(nomi([...s.via].map(b => p.D.blocks[b])))} ${W.length ? `e avere ${esc(elenco(W.map(nome)))} ` : ''}qui non si può: il resto di quei giorni non torna più, e fra le giornate già controllate non ce n'è una che ci stia al ${s.via.size > 1 ? 'loro' : 'suo'} posto.`
    : W.length > 1 ? `Insieme non si può: nessun cambio dà ${esc(elenco(W.map(nome)))} senza rovinare il resto.${sole.length ? ` Da ${sole.length === 1 ? 'sola' : 'sole'} si può: ${esc(elenco(sole.map(nome)))}.` : ''}`
    : `Usiamo solo giornate già controllate, e nessuna di quelle che abbiamo qui dà ${esc(nome(W[0]))} senza un tragitto troppo lungo, un posto chiuso o un giorno che non torna.${p.puo?.size ? ` Qui si può: ${esc(elenco([...p.puo].map(nome)))}.` : ''}`;
  return `<p>${perche}</p>${altri.length ? `<p class="small">Ma un altro viaggio, già pronto, è più vicino a quello che volete:</p><ul class="altri">${altri.map(x => `<li><a class="btn sec wide" href="${esc(p.codice(x))}">${esc(x.route.name)}</a><small>${esc(maiu(delta(p.ora, x)[1].join(' · ')))}</small></li>`).join('')}</ul>` : ''}`;
}
function trovati(p, s) {
  if (!chiesto(s)) return '';
  const fermi = (s.via.size ? `<p class="small">Da togliere: ${[...s.via].map(b => tocco('nonvia', b, `${esc(p.D.blocks[b].name)} <span aria-hidden="true">✕</span>`, 'fermo', ` aria-label="${esc('Non togliere ' + p.D.blocks[b].name)}"`)).join(' ')}</p>` : '') + (s.vedere.size ? `<p class="small">Da vedere: ${[...s.vedere].map(b => tocco('nonvedere', b, `${esc(p.D.blocks[b].name)} <span aria-hidden="true">✕</span>`, 'fermo', ` aria-label="${esc('Non serve ' + p.D.blocks[b].name)}"`)).join(' ')}</p>` : '') + (s.idee.length ? `<p class="small">Vicini a quello che avete scritto: ${s.idee.map(({ b }) => tocco('nonidea', b, `${esc(p.D.blocks[b].name)} <span aria-hidden="true">✕</span>`, 'fermo', ` aria-label="${esc('Non serve ' + p.D.blocks[b].name)}"`)).join(' ')}</p>` : '') + (s.tieni.size ? `<p class="small">Restano: ${[...s.tieni].map(b => tocco('lascia', b, `${esc(p.D.blocks[b].name)} <span aria-hidden="true">✕</span>`, 'fermo', ` aria-label="${esc('Non serve tenere ' + p.D.blocks[b].name)}"`)).join(' ')}</p>` : '');
  const [classe, detto, resto] = esito(p, s); return `${fermi}<p class="${classe}" role="status" data-esito>${detto}</p>${resto}`;
}
// La riga che dice com'è andata, e quello che viene sotto. Quando la ricerca finisce si scrive solo questo (trova()): il resto del riquadro non si rifà sotto le dita
function esito(p, s) {
  if (s.esito?.di !== chiave(s)) return ['mute', 'Cerco i cambi che reggono…', ''];
  const n = s.esito.proposte.length;
  return ['quanti', n ? n === 1 ? 'Un cambio possibile. Niente cambia finché non accettate.' : `${n} cambi possibili. Niente cambia finché non accettate.` : 'Nessun cambio possibile.', `${s.esito.soli ? `<p class="small">Insieme a ${esc(elenco([...s.voglie].map(k => `«${M.VOGLIE[k][0]}»`)))} non si può: qui c'è solo il posto in più.</p>` : ''}${n ? `${s.esito.senza?.length ? `<p class="small">${senza(p, s)}</p>` : ''}<ul class="cambi-l">${s.esito.proposte.map((q, i) => proposta(p, s, q, i)).join('')}</ul>` : niente(p, s)}`];
}

// ——— il confronto: adesso e con il cambio ———
const G = (p, x) => C.guida(x.o.days, x.route, p.D, p.tempi, p.regole.limits.local_min);
function giorno(p, x, i, tutto) {
  const d = x.o.days[i], h = G(p, x)[i].h, base = d.base && p.D.bases[d.base].name;
  const ora = t => tutto && t.at || t.b && tutto && window.Voli.colSole(t.b) ? `<span class="ora">${esc(window.Voli.colSole(t.b) ? window.Voli.oraDetta(t) + ':' : t.at)}</span> ` : '';   // con il tramonto e con il buio l'ora segue la data
  const voce = t => t.l ? `<li>${tutto && t.at ? `<span class="ora">${esc(t.at)}</span> ` : ''}${esc(A.nomePassaggio(p.D, t))}${tutto ? ` <small>${esc(C.biglietto(t.l))}</small>` : ''}</li>` : `<li>${ora(t)}${esc(t.b.name)}${tutto ? ` <small>${esc([t.b.optional && 'facoltativa', t.b.cost_eur == null ? 'prezzo da verificare' : t.b.cost_eur ? '~' + C.euro(t.b.cost_eur) : 'gratis'].filter(Boolean).join(' · '))}</small>` : ''}</li>`;
  return `<div class="g"><b>Giorno ${i + 1}${p.data ? `, ${p.data(i)}` : ''}: ${esc(d.title)}</b>${d.programma.length ? `<ul>${d.programma.map(voce).join('')}</ul>` : ''}<small>${esc([h && maiu(guida(h)) + ' di guida', base && `notte ${A.prepA(base)} ${base}`].filter(Boolean).join(' · '))}</small>${tutto && d.nuova ? '<p class="small avv"><b>Giornata nuova:</b> gli orari li ha calcolati l\'app, con la strada e gli orari di apertura del catalogo.' + (d.programma.some(t => t.l) ? ' L\'ora delle corse va ricontrollata prima di partire.' : '') + ' Nessuno l\'ha ancora provata così.</p>' : ''}${tutto && d.over_limit ? `<p class="small avv"><b>Giornata lunga:</b> ${esc(d.over_limit)}</p>` : ''}${tutto && d.plan_b ? `<p class="small"><b>Piano B:</b> ${esc(d.plan_b)}</p>` : ''}</div>`;
}
function confronto(p, s) {
  const q = s.esito.proposte[s.guarda], a = p.ora, x = s.lato === 'prima' ? a : q, euro = m => m.costo == null ? 'da calcolare' : '~' + C.euro(cinque(m.costo)), n = m => m.giorni + ' giorni';
  const fatti = [['Durata', n(a.m), n(q.m)], ...(a.m.guida || q.m.guida ? [['Guida in tutto', guida(a.m.guida) || 'nessuna', guida(q.m.guida) || 'nessuna']] : []), ['Costo a testa', euro(a.m), euro(q.m)], ['Luoghi', a.m.luoghi, q.m.luoghi]];
  const fila = L => L.length > 1 ? `${L[0] + 1}–${L.at(-1) + 1}` : String(L[0] + 1);
  const giornate = M.confronta(a, q).map(g => g.uguale
    ? `<p class="uguali">${g.prima.length > 1 ? 'Giorni' : 'Giorno'} ${fila(g.prima)}: ${g.prima.length > 1 ? 'restano uguali' : 'resta uguale'}${g.prima[0] === g.dopo[0] ? '' : g.dopo.length > 1 ? `, diventano i giorni ${fila(g.dopo)}` : `, diventa il giorno ${fila(g.dopo)}`}.</p>`
    : `<div class="coppia">${g.prima.length ? `<div class="era"><h4>${g.dopo.length ? 'Adesso' : 'Si toglie'}</h4>${g.prima.map(i => giorno(p, a, i)).join('')}</div>` : ''}${g.dopo.length ? `<div class="sara"><h4>${g.prima.length ? 'Con il cambio' : 'Si aggiunge'}</h4>${g.dopo.map(i => giorno(p, q, i, true)).join('')}</div>` : ''}</div>`).join('');
  const auto = A.giorniAuto(q.route) && q.m.costo != null && JSON.stringify(a.route.car_extra) !== JSON.stringify(q.route.car_extra);
  return `<h3 id="cambia-c" tabindex="-1">Prima e dopo</h3><table class="cfr"><thead><tr><td></td><th scope="col">Adesso</th><th scope="col">Con il cambio</th></tr></thead><tbody>${fatti.map(([k, u, d]) => `<tr><th scope="row">${k}</th><td>${esc(u)}</td><td${u === d ? '' : ' class="altro"'}>${esc(d)}</td></tr>`).join('')}</tbody></table>
    <p class="small mute">${a.m.costo == null && q.m.costo == null ? 'Il costo di questo viaggio non è ancora calcolato.' : `Il costo è senza il volo, viaggiando in ${p.regole.matching.costs.people === 2 ? 'due' : p.regole.matching.costs.people}${q.m.ignoti.length ? ', e senza quello che non ha ancora un prezzo' : ''}.${auto ? ' Pedaggi e parcheggi sono una stima, presa dal viaggio più caro fra quelli da cui vengono i giorni.' : ''}`}</p>
    ${p.terra ? `<div class="chips lati" role="group" aria-label="Quale programma sulla cartina">${[['prima', 'Adesso'], ['dopo', 'Con il cambio']].map(([k, t]) => tocco('lato', k, t, '', ` aria-pressed="${s.lato === k}"`)).join('')}</div><div class="hero vmap" role="img" aria-label="${esc(`Cartina: si dorme ${[...new Set(x.o.days.map(d => d.base && p.D.bases[d.base].name).filter(Boolean))].map(b => `${A.prepA(b)} ${b}`).join(', ')}`)}">${Cartina(C.sullaMappa(x.o.days, x.route, p.D, G(p, x)), p.terra).svg(null, 'hero', 300)}</div>` : ''}
    <div class="giornate">${giornate}</div>
    ${p.orari ? `<p class="small mute">${esc(p.orari)}</p>` : ''}${avvisa(p, q)}<div class="scelta">${tocco('accetta', s.guarda, 'Accetta il cambio', 'btn wide')}${tocco('chiudi', '', 'No, grazie', 'btn ghost wide')}</div>`;
}

// Quello che il cambio tocca di già prenotato, prima di accettarlo e prima di salvarlo
const avvisa = (p, x) => { const L = p.avvisi?.(x) || []; return L.length ? `<div class="box guaio prenotati"><b>Prima controllate</b><ul class="small">${L.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''; };
const daSalvare = (p, s) => p.daSalvare?.(s) ? `<div class="box creatore dasalvare"><b>Non ancora salvato</b><p class="small">Per ora il viaggio nuovo lo vedete solo qui. Salvandolo, chi ha il link vede i giorni nuovi. Note, spese e alloggi salvati restano.</p>${avvisa(p, p.ora)}${tocco('salva', '', 'Salva per tutti', 'btn wide')}<p class="small" role="status" data-no></p></div>` : '';

function html(p, s) {
  const fatto = s.L.length, { via, nuovi } = fatto ? M.differenze(p.prima, p.ora) : {};
  return `<section class="box cambia" aria-labelledby="cambia"><h2 id="cambia" tabindex="-1"${fatto || !p.codice ? '' : ' class="sr"'}>${fatto ? 'L\'avete cambiato voi' : 'Cambia qualcosa'}</h2>${p.prova ? `<p class="small mute">${esc(p.prova)}</p>` : ''}${s.detto ? `<p class="nota" role="status">${esc(s.detto)}</p>` : ''}${s.guarda != null && s.esito?.proposte[s.guarda] ? confronto(p, s) : `${daSalvare(p, s)}${fatto
    ? `<p>Rispetto a «${esc(p.com.name)}»: ${esc(delta(p.prima, p.ora)[1].join(', '))}.</p>${righe('In più', nuovi, 'arriva')}${righe('Non c\'è più', via, 'va')}
      <div class="row">${tocco('era', '', 'Rimetti com\'era', 'btn sec')}${fatto > 1 ? tocco('ultimo', '', 'Togli l\'ultimo cambio') : ''}</div><h3>Volete cambiare altro?</h3>`
    : '<p class="small">Che cosa vorreste diverso? Vi facciamo vedere come cambierebbe il viaggio.</p>'}${scrivi(s)}${s.capito ? scegliete(p, s) + trovati(p, s) : ''}<div class="tocchi">${chips(p, s)}</div>${s.capito ? '' : trovati(p, s)}`}</section>`;   // a chi scrive la risposta va subito sotto; a chi tocca, sotto quello che ha toccato
}

// ——— i tocchi ———
// Con il dito sullo schermo non si scrive niente: quello che c'è sotto non deve spostarsi. dopo: nemmeno per questi millesimi da quando si è alzato. Non più di qualche secondo: di un tasto destro del mouse a volte non si sa quando finisce
let giu = 0, su = 0; for (const che of ['pointerdown', 'pointerup', 'pointercancel']) document.addEventListener(che, () => { const t = performance.now(); if (che === 'pointerdown') giu = t + 4000; else { giu = 0; su = t; } }, { capture: true, passive: true });
const sottoUnDito = (dopo = 0) => performance.now() < Math.max(giu, su + dopo);
// Un conto a pezzi, pochi millesimi per volta: fra uno e l'altro la pagina risponde. true = finito
const fetta = g => { const fino = performance.now() + 8; let x; do x = g.next(); while (!x.done && performance.now() < fino); return x.done; };
// el: dove sta il riquadro. cambiato(): si è accettato o tolto un cambio, e la pagina attorno va rifatta
function attiva(el, p, s, cambiato) {
  const disegna = (fuoco, su) => {
    const nuovo = document.createElement('template'); nuovo.innerHTML = html(p, s); const vivo = el.querySelector('.cambia > .aparole'), L = [...nuovo.content.firstElementChild.childNodes], k = L.findIndex(x => x.matches?.('.aparole'));
    // Il campo dove si scrive resta quello, e si rifà il resto attorno: se no chi sta scrivendo perde la tastiera e le parole
    if (vivo && k >= 0) { const c = campo(); if (c.value !== s.testo) c.value = s.testo; for (const x of [...vivo.parentNode.childNodes]) if (x !== vivo) x.remove(); vivo.before(...L.slice(0, k)); vivo.after(...L.slice(k + 1)); }
    else el.replaceChildren(nuovo.content);
    const lista = el.querySelector('.posti'); if (lista) lista.ontoggle = () => guarda(lista);
    const x = fuoco && el.querySelector(fuoco); if (!x) return;
    x.focus({ preventScroll: true }); const { top, bottom } = x.getBoundingClientRect(); if (!su && (top < 0 || bottom > innerHeight)) x.scrollIntoView({ block: 'center' });
    if (su) x.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };
  const campo = () => el.querySelector('#cambia-t');
  // Quali posti della lista ci stanno: si prova finché è aperta, a pezzi. Chiusa la lista, toccato altro o cambiata pagina, ci si ferma; riaperta, si riprende da dove si era
  // Con il dito sullo schermo, o se la lista è già passata sopra, non si scrive niente
  const guarda = lista => {
    if (!lista.open || lista.guarda) return; lista.guarda = true;
    const base = chiave(s); if (p.base !== base) { p.base = base; p.risposte = new Map(); }
    const g = provaTutti(p, s), passo = () => {
      if (!lista.isConnected || !lista.open || p.base !== base) { lista.guarda = false; return; }
      const finito = fetta(g), fermo = sottoUnDito(300) || lista.getBoundingClientRect().bottom < 0; if (!fermo) aggiorna(lista, p, s);
      if (!finito || fermo) setTimeout(passo, finito ? 100 : 0);
    };
    passo();
  };
  // Prima si vede il tocco, poi si cerca: su un telefono lento può volerci un attimo. Trovata la risposta si scrive solo quella: il campo, i desideri e la lista restano com'erano, con quello che intanto si è scritto o aperto
  const trova = fuoco => {
    s.guarda = null; s.detto = ''; if (p.risposte?.has(chiave(s)) || p.gia?.has(chiave(s))) tutto(cerca(p, s));
    disegna(fuoco); if (!chiesto(s) || s.esito?.di === chiave(s)) return;
    const di = chiave(s), riga = el.querySelector('[data-esito]'), lista = el.querySelector('.posti'), g = cerca(p, s); let finito = false;
    const passo = () => {
      if (!riga.isConnected || di !== chiave(s)) return;
      if (!finito) { finito = fetta(g); return setTimeout(passo, 0); }   // quello che si è toccato durante il conto passa prima
      if (sottoUnDito()) return setTimeout(passo, 100);
      const [classe, detto, resto] = esito(p, s); riga.className = classe; riga.textContent = detto; riga.insertAdjacentHTML('afterend', resto); if (lista?.open) aggiorna(lista, p, s);
    };
    setTimeout(passo, 30);
  };
  // Quali desideri qui portano a un cambio: si provano uno per uno, a pezzi, mentre si legge la pagina. Più di metà dei bottoni non portava a niente, e lo si scopriva dopo averli toccati
  const sonda = () => {
    if (p.puo) return;
    const puo = new Set(), prove = function* () { p.gia = new Map(); for (const k of voglieDi(p)) { const solo = { ...s, voglie: new Set([k]), tieni: new Set(), vedere: new Set(), via: new Set(), idee: [] }, x = yield* risposta(p, solo); p.gia.set(chiave(solo), x); if (x.proposte.length) puo.add(k); } }, g = prove();
    const passo = () => {
      if (!el.isConnected || !el.querySelector('.cambia')) return;
      if (!p.puo) { if (!fetta(g)) return setTimeout(passo, 4); p.puo = puo; }
      if (sottoUnDito(300)) return setTimeout(passo, 100);
      // Si rifanno solo i bottoni: la lista dei posti, se è aperta, resta com'è
      const t = el.querySelector('.tocchi'); if (!t) return; const su = document.activeElement?.closest?.('.tocchi [data-cb]'), nuovo = document.createElement('div'); nuovo.innerHTML = chips(p, s); const lista = t.querySelector('.posti'), sua = nuovo.querySelector('.posti'); if (lista && sua) sua.replaceWith(lista); const via = t.querySelector('details.togliere'), sue = nuovo.querySelector('details.togliere'); if (via && sue) sue.replaceWith(via);
      t.replaceChildren(...nuovo.childNodes); if (su) (el.querySelector(sel(su.dataset.cb, su.dataset.val)) || el.querySelector('#cambia'))?.focus({ preventScroll: true });
    };
    setTimeout(passo, 600);
  };
  const sel = (che, v) => `[data-cb="${che}"][data-val="${v}"]`, contrari = { piu: 'meno', meno: 'piu' };
  el.oninput = e => { if (e.target.id === 'cambia-t') s.testo = e.target.value; };
  el.onsubmit = e => {
    e.preventDefault(); if (!s.testo.trim()) return campo().focus();
    document.activeElement?.blur(); const resta = ascolta(p, s);   // la tastiera del telefono si chiude, se no copre le proposte
    if (!window.PAROLE_AI || !resta) return trova('.capito');
    const di = s.domanda = {}; s.capito = 'Un momento: lo facciamo leggere all\'intelligenza artificiale…'; const prima = { voglie: s.voglie, vedere: s.vedere, tieni: s.tieni, via: s.via }; Object.assign(s, { voglie: new Set(), via: new Set(), vedere: new Set(), tieni: new Set(), esito: null, guarda: null, detto: '' }); disegna('.capito');
    // Chi intanto ha ripreso a scrivere resta nel suo campo
    chiediAI(p, s.testo).catch(e => (console.warn(e), null)).then(function scrive(x) { if (s.domanda !== di) return; if (sottoUnDito()) return void setTimeout(scrive, 100, x); Object.assign(s, prima, { domanda: null }); ascoltaAI(p, s, x, resta); if (el.isConnected) trova(document.activeElement === campo() ? '' : '.capito'); });
  };
  el.onclick = e => {
    const b = e.target.closest('[data-cb]'); if (!b) return;
    const che = b.dataset.cb, v = b.dataset.val; if (s.domanda) { s.domanda = null; s.capito = ''; }   // chi tocca altro non aspetta più la risposta
    if (che === 'voglia') { s.capito = ''; if (!s.voglie.delete(v)) { s.voglie.add(v); s.voglie.delete(contrari[v]); } if (!chiesto(s)) s.tieni.clear(); trova(sel(che, v)); }
    else if (che === 'vedere') { s.capito = ''; s.vedere.add(v); trova(sel('nonvedere', v)); }
    else if (che === 'nonidea') { s.capito = ''; s.idee = s.idee.filter(x => x.b !== v); trova('#cambia'); }
    else if (che === 'nonvedere') { s.capito = ''; s.vedere.delete(v); trova('#cambia'); }
    else if (che === 'togli') { s.capito = ''; s.via.add(v); s.vedere.delete(v); trova(sel('nonvia', v)); }
    else if (che === 'nonvia') { s.capito = ''; s.via.delete(v); trova('#cambia'); }
    else if (che === 'tieni') { s.capito = ''; s.tieni.add(v); trova(sel('lascia', v)); }
    else if (che === 'lascia') { s.capito = ''; s.tieni.delete(v); trova('#cambia'); }
    else if (che === 'guarda') { s.guarda = Number(v); s.lato = 'dopo'; disegna('#cambia-c', true); }
    else if (che === 'lato') { s.lato = v; disegna(sel(che, v)); }
    else if (che === 'chiudi') { const i = s.guarda; s.guarda = null; disegna(sel('guarda', i)); el.querySelector(sel('guarda', i))?.scrollIntoView({ block: 'center' }); }
    else if (che === 'accetta') { const { ricetta } = s.esito.proposte[Number(v)]; pulisci(s).L.push(ricetta); s.detto = p.salva ? '' : 'Fatto: qui sotto i giorni sono già quelli nuovi.'; cambiato(); }
    else if (che === 'salva') p.salva(s, b, t => { const n = el.querySelector('[data-no]'); if (n) n.textContent = t; });
    else if (che === 'ultimo') { pulisci(s).L.pop(); s.detto = 'Tolto l\'ultimo cambio.'; cambiato(); }
    else if (che === 'era') { pulisci(s).L = []; s.detto = 'Questo è di nuovo il viaggio com\'era.'; cambiato(); }
  };
  disegna(); sonda();
}

window.Cambia = { nuovo, prepara, attiva };
// Con ?prova lo dice il titolo in cima, dalla prima pagina: chi ha ancora sul telefono la versione di prima, alla prima apertura si aggiorna soltanto, e senza un segno non capisce che il link va aperto di nuovo
if (window.IN_PROVA && !window.TRIP) document.getElementById('ttl').textContent = 'Prova accesa';
})();
