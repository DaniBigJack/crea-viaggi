// I desideri (mare, natura, città e storia, camminate, guidare poco) e le proposte: abbina.js. Uso: node strumenti/prova-voglie.js, dopo build.ps1
// Senza desideri le proposte devono essere quelle di sempre, punti e ordine compresi: qui sotto c'è il modo di scegliere di prima che i desideri esistessero, e si confronta su tutte le risposte possibili.
// node strumenti/prova-voglie.js <commit> confronta anche con abbina.js di quel commit: il 28 dicembre 2026, 38edb9b, tutte uguali.
const fs = require('fs'), path = require('path'), { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), { execFileSync } = require('child_process'), A = require('../abbina.js');
const radice = path.join(__dirname, '..'), leggi = async f => JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', f), 'utf8')), da = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), K = Object.keys(A.VOGLIE);

// Il modo di scegliere di prima: valuta() è la stessa, cambia solo chi si prende. Non si corregge insieme ad abbina.js: serve a dire se lì è cambiato qualcosa
function flessibilePrima(route, D, r, R, dal = 1) {
  const tutti = route.months.map(mese => A.valuta(route, D, { ...r, mese }, R)).filter(Boolean), attesa = o => (o.mese - dal + 12) % 12; if (!tutti.length) return null;
  const [o] = [...tutti].sort((a, b) => b.punti - a.punti || a.tolte.length - b.tolte.length || attesa(a) - attesa(b)); return { ...o, mesi: tutti.map(x => x.mese).sort((a, b) => a - b) };
}
function proponiPrima(cat, r, dal) {
  const R = cat.regole.matching, L = cat.destinazioni.flatMap(D => D.routes.map(x => r.mese ? A.valuta(x, D, r, R) : flessibilePrima(x, D, r, R, dal))).filter(Boolean).sort((a, b) => b.punti - a.punti);
  const luoghi = new Map(L.map(o => [o, new Set(o.days.flatMap(d => d.tappe.map(t => t.b.id)))])), scelti = [], comuni = (a, b) => { const [x, y] = [luoghi.get(a), luoghi.get(b)], n = Math.min(x.size, y.size); return n ? [...x].filter(k => y.has(k)).length / n : 0; };
  const vale = o => o.punti - Math.max(0, ...scelti.map(s => s.D === o.D ? 25 + 10 * comuni(s, o) : 0));   // 5 fino al 30 dicembre 2026, quando le proposte erano tre
  while (L.length && scelti.length < R.options_max) scelti.push(...L.splice(L.reduce((m, o, i) => vale(o) > vale(L[m]) ? i : m, 0), 1));
  return scelti;
}
// Tutto quello che la pagina legge di una proposta
const succo = L => JSON.stringify(L.map(({ route, D, days, ...o }) => [route.id, D.id, days.map(d => d.tappe.map(t => t.b.id)), { ...o, passaggi: o.passaggi.length, tolte: o.tolte.map(t => t.b.id), facoltative: o.facoltative.map(b => b.id), senzaPrezzo: o.senzaPrezzo.map(b => b.id), passaggiSenzaPrezzo: o.passaggiSenzaPrezzo.length }]));
const male = o => [o.dBudget == null ? 1 : Math.max(0, o.dBudget), Math.abs(o.scarto)], bene = (o, p) => male(o).every((x, i) => x <= male(p)[i]);
// Ogni viaggio proposto con un desiderio prende il posto di uno di sempre, uno a uno, e rispetta budget e giorni almeno quanto lui
const abbinati = (W, T) => !W.length || T.some((p, i) => bene(W[0], p) && abbinati(W.slice(1), T.filter((_, j) => j !== i)));

if (!isMainThread) (async () => {
  const cat = await A.carica(leggi), R = cat.regole.matching, { mesi, vecchio } = workerData; let V = null;
  if (vecchio) { const m = { exports: {} }; new Function('module', 'require', vecchio)(m, () => require('../costi.js')); V = m.exports; }
  const x = { n: 0, diverse: [], vecchie: [], desideri: 0, rotte: [], prima: {}, dopo: {}, primo: {}, primoDopo: {}, pool: {}, fuori: {}, ms: 0 }, piu = (o, k) => { o[k] = (o[k] || 0) + 1; }, no = (c, che, r) => c || x.rotte.push([che, r]);
  for (const mese of mesi) for (const giorni of da(...R.days)) for (const budget of [0, 1, 2]) for (const clima of [0, 1, 2]) for (const selvaggio of da(1, 5)) for (const fatica of da(1, 5)) for (const senza of [false, true]) {
    const r = { mese, giorni, budget, clima, selvaggio, fatica, ...(senza && { senza }) }; x.n++;
    const T = A.proponi(cat, r, 12), t = succo(T); if (t !== succo(proponiPrima(cat, r, 12)) || t !== succo(A.proponi(cat, { ...r, voglie: x.n % 2 ? [] : ['', 'toString', 'budget'] }, 12))) x.diverse.push(r);
    if (V && t !== succo(V.proponi(cat, r, 12))) x.vecchie.push(r);
    // I desideri si provano su una parte delle risposte: uno alla volta, due e tutti
    if (x.n % 37 || !T.length) continue;
    const L = cat.destinazioni.flatMap(D => D.routes.map(y => mese ? A.valuta(y, D, r, R) : A.flessibile(y, D, r, R, 12))).filter(Boolean);
    const K_ = senza ? K.filter(k => k !== 'auto') : K;   // con «solo senza auto» l'altro desiderio non conta: si prova più sotto
    for (const voglie of [...K_.map(k => [k]), [K_[x.n % K_.length], K_[(x.n + 1 + x.n % 3) % K_.length]], K_]) {
      const q = { ...r, voglie }, ora = performance.now(), W = A.proponi(cat, q, 12); x.ms = Math.max(x.ms, performance.now() - ora); x.desideri++;
      no(W.length === T.length && new Set(W.map(o => o.id)).size === W.length, 'quante', q);
      no(W.every(o => L.some(y => y.id === o.id)), 'un viaggio che non andava bene', q); no(abbinati(W, T), 'budget o giorni peggio di prima', q);
      no(W.every(o => o.route.months.includes(o.mese) && (!mese || o.mese === mese) && (!senza || !A.giorniAuto(o.route)) && Math.abs(o.scarto) <= R.days_shift && o.fatica <= fatica), 'una risposta non rispettata', q);
      // I punti restano quelli delle sei risposte
      if (mese) no(W.every(o => o.punti === L.find(y => y.id === o.id).punti), 'punti', q);
      const M = A.senzaVoglia(cat, q, 12, W); no(M.every(m => !W.some(o => A.voglia(o, m.k).ha) && (!m.o || A.voglia(m.o, m.k).ha && !W.some(o => o.id === m.o.id))) && voglie.every(k => W.some(o => A.voglia(o, k).ha) || M.some(m => m.k === k)), 'quello che manca', q);
      if (voglie.length === 1) { const [k] = voglie, ha = o => A.voglia(o, k).ha; if (L.some(ha)) { piu(x.pool, k); if (T.some(ha)) piu(x.prima, k); if (W.some(ha)) piu(x.dopo, k); if (ha(T[0])) piu(x.primo, k); if (ha(W[0])) piu(x.primoDopo, k); if (!T.some(ha) && !W.some(ha) && L.some(o => ha(o) && T.some(p => bene(o, p)))) piu(x.fuori, k); if (T.some(ha) && !W.some(ha)) no(false, 'c\'era e non c\'è più', q); } else no(!W.some(ha) && M.length === 1 && !M[0].o, 'promette quello che non c\'è', q); }
    }
  }
  parentPort.postMessage(x);
})();
else (async () => {
  let ok = 0, ko = 0; const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 1200))); };
  const cat = await A.carica(leggi), R = cat.regole.matching, commit = process.argv[2], vecchio = commit && execFileSync('git', ['show', commit + ':abbina.js'], { cwd: radice, encoding: 'utf8' });

  // ——— quello che si dice di un viaggio viene dal catalogo ———
  const categorie = [...new Set(cat.destinazioni.flatMap(D => Object.values(D.blocks).map(b => b.category)))], nuove = categorie.filter(c => !A.NESSUNO.has(c) && !Object.values(A.GENERI).some(G => G.has(c)));
  if (nuove.length) console.log('guarda categorie che nessun desiderio conosce (GENERI o NESSUNO in abbina.js): ' + nuove.join(', '));
  const luoghi = cat.destinazioni.flatMap(D => Object.values(D.blocks)), tutti = new Set((await leggi('indice.json')).destinations.flatMap(d => JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d, 'blocchi.json'), 'utf8')).blocks.map(b => b.id))),   // il catalogo intero, non il sommario: lì mancano i luoghi che stanno solo in un percorso ritirato
    persi = Object.values(A.ANCHE).flatMap(S => [...S]).filter(id => !tutti.has(id));
  prova('ogni luogo scritto a mano per un desiderio (ANCHE) è nel catalogo', !persi.length, persi);
  // Solo da guardare: il nome fa pensare a un desiderio, ma né la categoria né ANCHE lo dicono
  const FORSE = { animali: /\b(?:balene|delfini|elefanti|leopardi|pinguini|foche|otarie|tartarughe|coccodrilli|fenicotteri|safari)\b/i, barca: /\bin (?:barca|battello|feluca|zattera|canoa)\b/i, terme: /\b(?:terme|bagni di|acque calde|sauna)\b/i, musei: /\bmuseo\b/i, acqua: /\b(?:lago|laghi|cascat[ae])\b/i, monti: /\b(?:vulcano|ghiacciaio|monte)\b/i, antico: /\b(?:tempio|castello|rovine|fortezza)\b/i };
  const dubbi = Object.entries(FORSE).flatMap(([k, q]) => luoghi.filter(b => q.test(b.name) && !A.GENERI[k].has(b.category) && !A.ANCHE[k]?.has(b.id)).map(b => `${k}: ${b.id} «${b.name}»`)); if (dubbi.length) console.log('guarda se mancano in ANCHE (abbina.js): ' + dubbi.join(', '));
  prova('nel sommario ogni tappa ha la sua categoria', !categorie.includes(undefined), categorie);
  const b = (category, altro = {}) => ({ b: { id: category, name: category, category, ...altro } }), giro = (giorni, cost = { car_days: 1, min: 0 }) => ({ route: { days: giorni, cost }, days: giorni.map(tappe => ({ tappe })) });
  let o = giro([[b('mare'), b('spiaggia')], [b('citta')], [b('mare', { optional: true })], [b('templi'), b('cascata', { walk: { km: 4 } })], []]);
  prova('due spiagge nello stesso giorno sono un giorno di mare, una facoltativa non conta', A.voglia(o, 'mare').giorni === 1 && A.voglia(o, 'mare').luoghi.length === 2, A.voglia(o, 'mare'));
  prova('un tempio è storia, una camminata di 4 km conta dovunque sia', A.voglia(o, 'citta').giorni === 2 && A.voglia(o, 'cammini').giorni === 1 && A.voglia(o, 'natura').giorni === 1);
  o = giro([[b('mare', { id: 'mx-bacalar' }), b('miniera', { walk: { km: 9 } }), b('lago', { walk: { km: 3.9, hours: 3 } }), b('gola', { walk: { km: null, hours: 2 } })]]);
  prova('una laguna d\'acqua dolce non è mare; in miniera non si fa una camminata; se i km non si sanno valgono le ore', !A.voglia(o, 'mare').ha && A.voglia(o, 'cammini').luoghi.map(x => x.id).join() === 'gola', [A.voglia(o, 'mare'), A.voglia(o, 'cammini')]);
  const ore = (cost, k = 'guida') => A.voglia(giro([[], [], [], []], cost), k);
  prova('la guida è la media di ogni giorno: fino a un\'ora e mezza è poca, senza auto è zero, e se non si sa non si promette', ore({ car_days: 4, min: 360 }).ha && !ore({ car_days: 4, min: 364 }).ha && ore({ car_days: 0, min: 0 }).ore === 0 && !ore({ car_days: 4 }).ha, [ore({ car_days: 4, min: 360 }), ore({ car_days: 4 })]);

  const auto = (car_days, n = 8) => A.voglia({ route: { days: Array(n).fill([]), cost: { car_days } }, days: [] }, 'auto').ha, volo = id => A.voglia({ D: cat.destinazioni.find(D => D.id === id) }, 'volo');
  prova('in auto: almeno metà dei giorni. Volo corto: fino a tre ore da Roma', auto(4) && !auto(3) && !auto(0) && ['creta', 'slovenia', 'portogallo'].every(id => volo(id).ha) && !['islanda', 'sri-lanka', 'nuova-zelanda-sud'].some(id => volo(id).ha), [volo('islanda')]);
  prova('«solo senza auto» e «in auto» insieme: vale l\'interruttore', A.voglie({ voglie: ['mare', 'auto'], senza: true }).join() === 'mare' && A.voglie({ voglie: ['mare', 'auto'] }).join() === 'mare,auto');
  const notti = (...L) => A.voglia({ route: { beds: L.map((n, i) => ['b' + i, n]), days: [] }, days: [] }, 'alberghi');
  prova('pochi alberghi: uno o due, o almeno tre notti per letto in media', [[4], [3, 1], [3, 3, 3]].every(L => notti(...L).ha) && ![[3, 3, 2], [1, 1, 1], []].some(L => notti(...L).ha) && notti(3, 3, 3).cambi === 2, [notti(4), notti(3, 3, 2)]);

  // ——— le combinazioni, divise fra quattro ———
  const pezzi = [[0], [1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], X = await Promise.all(pezzi.map(mesi => new Promise((si, no) => { const w = new Worker(__filename, { workerData: { mesi, vecchio } }); w.on('message', si); w.on('error', no); })));
  const somma = k => X.reduce((s, x) => s + x[k], 0), unisci = k => Object.fromEntries(K.map(v => [v, X.reduce((s, x) => s + (x[k][v] || 0), 0)])), tutte = k => X.flatMap(x => x[k]);
  prova(`senza desideri le proposte sono quelle di sempre, punti e ordine compresi: ${somma('n')} combinazioni, anche senza auto`, !tutte('diverse').length, [tutte('diverse').length, tutte('diverse').slice(0, 3)]);
  if (commit) prova(`  e sono quelle di abbina.js del commit ${commit}`, !tutte('vecchie').length, [tutte('vecchie').length, tutte('vecchie').slice(0, 3)]);
  prova(`con i desideri mese, giorni, budget, senza auto e fatica si rispettano come prima, e non si promette quello che non c'è: ${somma('desideri')} prove`, !tutte('rotte').length, [tutte('rotte').length, tutte('rotte').slice(0, 4)]);
  const [pool, prima, dopo, primo, primoDopo, fuori] = ['pool', 'prima', 'dopo', 'primo', 'primoDopo', 'fuori'].map(unisci), per = (x, k) => Math.round(x[k] / pool[k] * 100) + '%';
  for (const k of K) console.log(`      ${A.VOGLIE[k]}: il primo viaggio ce l'ha ${per(primo, k)} delle volte, con il desiderio ${per(primoDopo, k)}; almeno uno dei proposti ${per(prima, k)}, con il desiderio ${per(dopo, k)}`);
  // Limite 85%. Il 29 dicembre 2026, con il Cile, le camminate erano scese a 84,7% e il limite, con il sì di Daniele, a 84%; con il Nepal sono all'88% e il limite è tornato a 85%
  { // Pochi euro e pochi gradi oltre non mandano in fondo il viaggio che ha quello che si è chiesto
    const cat = await A.carica(leggi), male = [], R = cat.regole.matching; let n = 0;
    for (const k of ['mare', 'animali', 'cammini', 'citta']) for (let mese = 1; mese < 13; mese++) for (const giorni of [6, 9]) for (const budget of [0, 1]) for (const clima of [0, 1, 2]) {
      const P = A.proponi(cat, { mese, giorni, budget, clima, selvaggio: 3, fatica: 3, voglie: [k] }); if (P.length < 2 || A.voglia(P[0], k).ha) continue; n++;
      const o = P.find(o => A.voglia(o, k).ha && o.costo && o.alGiorno <= R.budget_day_eur[budget] + R.costs.round && !o.dClima && !o.scarto && o.punti >= P[0].punti - 10); if (o) male.push([k, mese, giorni, budget, clima, P[0].id, o.id]);
    }
    prova(`cinque euro oltre il budget non mandano in fondo chi ha il desiderio (${n} pagine)`, n && !male.length, male.slice(0, 4));
  }
  prova('un desiderio che un viaggio adatto può dare di solito si vede fra i proposti', K.every(k => dopo[k] >= prima[k] && dopo[k] / pool[k] > .85 && primoDopo[k] >= primo[k]), [pool, dopo]);
  // La prima proposta senza il desiderio va bene solo se quelle che ce l'hanno costano di più, hanno un altro clima o vanno bene molto meno. Vale anche con le risposte ancora aperte, come dopo una frase
  const strane = []; let guardate = 0; for (const k of K) for (const aperte of [false, true]) for (const mese of [2, 5, 9]) for (const budget of [0, 1, 2]) for (const clima of [0, 2]) {
    const P = A.proponi(cat, { mese, giorni: 9, budget, clima, selvaggio: 3, fatica: 3, voglie: [k], ...(aperte && { libere: { selvaggio: [], fatica: [] } }) }), p = P[0]; if (!p) continue; guardate++; const oltre = o => o.dBudget == null ? 1 : Math.max(0, o.dBudget);
    if (!A.voglia(p, k).ha) for (const o of P) if (A.voglia(o, k).ha && oltre(o) <= oltre(p) && Math.abs(o.dClima || 0) <= Math.abs(p.dClima || 0) && o.punti > p.punti - 18) strane.push([k, mese, budget, clima, aperte, p.id, o.id]);
  }
  prova(`la prima proposta ha quello che si è chiesto, se un'altra altrettanto adatta ce l'ha: ${guardate} prove`, !strane.length, [strane.length, strane.slice(0, 3)]);
  console.log(`      la scelta più lenta: ${Math.round(Math.max(...X.map(x => x.ms)))} ms su questo computer`);
  console.log(`${ok} prove su ${ok + ko} superate`); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
