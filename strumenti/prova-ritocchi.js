// «Che cosa cambieresti?» (ritocchi.js): che cosa cambia una frase scritta guardando le proposte. node strumenti/prova-ritocchi.js
// Le frasi sono in frasi-ritocchi.json: [frase, atteso], scritte da chi non aveva visto il codice. Una chiave che manca nell'atteso NON deve cambiare; una lista vuol dire che va bene una qualunque; null, che può restare com'è (o in forse).
const fs = require('fs'), path = require('path'), R = require('../ritocchi.js'), A = require('../abbina.js'), L_ = require('../racconto.js');
let ok = 0, ko = 0; const corto = process.argv.includes('--corto'), prova = (nome, bene, visto) => { bene ? ok++ : ko++; if (!bene || !corto) console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 900))); };
const cat = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo', 'sommario.json'), 'utf8')), OGGI = '2026-12-28';
const BASE = { mese: 5, giorni: 10, budget: 1, clima: 1, selvaggio: 3, fatica: 3 }, viste = ['portogallo-nord', 'andalusia', 'slovenia'].map((id, i) => ({ id: 'v' + i, D: cat.destinazioni.find(D => D.id === id) || cat.destinazioni[i] })), leggi = (f, r = BASE) => R.capisci(f, { cat, r, viste, oggi: OGGI, citta: A.CITTA });
const ord = L => [...new Set(L)].sort().join(' '), idi = n => { const y = L_.luoghi(cat).find(y => y.n === n.replace(/-/g, ' ')); return cat.destinazioni.some(D => D.id === n) ? [n] : y ? y.ids : [n]; };
function sbagli(f, atteso, r = BASE) {
  const x = leggi(f, r), E = [];
  for (const k of ['mese', 'giorni', 'budget', 'clima', 'selvaggio', 'fatica']) { const c = x.cambi.find(c => c.k === k), v = !c ? null : 'a' in c ? c.a : null, verso = !c ? null : ('a' in c ? c.a - r[k] : c.v) > 0 ? 'su' : 'giu', a = [].concat(k in atteso ? atteso[k] : null); if (!a.some(y => y === null ? !c : y === v && v !== null || y === verso || x.gia.some(c => c.k === k && c.a === y))) E.push([k, verso === null ? 'niente' : v ?? verso, a]); }
  for (const [k, v] of [['senza', x.senza ? x.senza.v : null], ['altri', x.altri || null]]) { const a = [].concat(k in atteso ? atteso[k] : null); if (!a.includes(v) && !(k === 'altri' && x.via.length)) E.push([k, v, a]); }
  for (const [k, v] of [['voglie', x.voglie.map(y => y.k)], ['voglie_no', x.voglieNo.map(y => y.k)], ['via', x.via.map(y => y.id)]]) { const a = !(k in atteso) ? [[]] : atteso[k].some(y => y === null || Array.isArray(y)) ? atteso[k].map(y => y || []) : [atteso[k]]; const largo = k === 'via' ? v : [...new Set(v.map(require('../racconto.js').larga))]; if (!a.some(y => [v, largo].some(w => ord(k === 'via' ? y.flatMap(idi) : y) === ord(w)))) E.push([k, v, a]); }
  return E;
}
for (const file of [...['frasi-ritocchi.json', 'frasi-ritocchi-altre.json', 'frasi-ritocchi-sigillate.json', 'frasi-ritocchi-sigillate-2.json', 'frasi-ritocchi-capire.json', 'frasi-ritocchi-sigillate-3.json'].filter(f => fs.existsSync(path.join(__dirname, f)))]) {
  const L = JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8')); let bene = 0, torto = 0;
  // Le due serie scritte da chi non aveva visto il codice sono difficili apposta: lette la prima volta ne uscivano giuste 58 e 52 su 80. Qui basta non peggiorare, e nessuna può cambiare la cosa sbagliata
  // La terza serie sigillata, letta la prima volta il 31 dicembre 2026: 50 giuste e 4 sbagliate su 60, prima e dopo il lavoro di quel giorno. Poi è servita a correggere
  const minimo = { 'frasi-ritocchi-sigillate.json': 79, 'frasi-ritocchi-sigillate-2.json': 75, 'frasi-ritocchi-capire.json': 139, 'frasi-ritocchi-sigillate-3.json': 58 }[file];
  for (const [f, a] of L) { const E = sbagli(f, a), storto = E.some(([k, v]) => v !== null && v !== 'niente' && !(Array.isArray(v) && !v.length)); if (!E.length) bene++; if (storto) torto++; if (minimo == null) prova('«' + f + '»', !E.length, E); else if (E.length && !corto) console.log('      non ancora: «' + f + '»  ' + JSON.stringify(E)); }
  if (minimo != null) prova(`${file}: almeno ${minimo} giuste, al massimo una con un cambio sbagliato`, bene >= minimo && torto <= 1, [bene, torto]);
  console.log(`      ${bene} frasi giuste su ${L.length}, ${torto} con un cambio sbagliato: ${file}`);
}

// ——— applica: i limiti, le risposte aperte, quello che si lascia fuori ———
const ap = (f, r, v = viste) => R.applica(r, leggi(f, r), { giorni: cat.regole.matching.days, viste: v });
prova('meno caro con il budget già basso: non cambia, e lo dice', (y => y.r.budget === 0 && y.fermi.length === 1)(ap('meno caro', { ...BASE, budget: 0 })));
prova('più lungo non supera il massimo', ap('più lungo', { ...BASE, giorni: cat.regole.matching.days[1] }).r.giorni === cat.regole.matching.days[1]);
prova('una risposta aperta si chiude solo se la frase ne parla', (y => y.r.fatica === 2 && JSON.stringify(y.r.libere) === '{"selvaggio":[]}')(ap('meno faticoso', { ...BASE, libere: { fatica: [], selvaggio: [] } })), ap('meno faticoso', { ...BASE, libere: { fatica: [], selvaggio: [] } }));
prova('altri: lascia fuori proprio quelli sullo schermo, e si sommano', ap('altri', { ...BASE, via: ['albania'] }).r.via.join() === 'albania,v0,v1,v2');
// ——— «Più giorni in ogni posto» allungava il viaggio ———
for (const f of ['più giorni in ogni posto', 'più notti in ogni città', 'fermarsi di più in ogni posto']) { const x = leggi(f); prova('«' + f + '»: meno cambi d\'albergo, non un viaggio più lungo', x.voglie.map(y => y.k).join() === 'alberghi' && !x.cambi.length, [x.voglie, x.cambi]); }
// ——— Il volo corto e i viaggi in auto: «un volo più corto» non accorcia il viaggio, «l'aeroporto più vicino» non è un volo corto, e chi dice «on the road» non vuole più solo viaggi senza auto ———
for (const [f, v] of [['troppo lontano', 'volo'], ['un volo più corto', 'volo'], ['il volo è troppo lungo', 'volo'], ['troppe ore di aereo', 'volo'], ['qualcosa di più vicino', 'volo'], ['vorrei un viaggio on the road', 'auto'], ['l\'aeroporto più vicino è Verona', ''], ['più vicino al mare', 'mare'], ['lontano dalla folla', '']]) { const x = leggi(f); prova('«' + f + '»: il volo e l\'auto', x.voglie.map(y => y.k).join() === v && !x.cambi.some(c => c.k === 'giorni'), [x.voglie, x.cambi]); }
{ const q = { ...BASE, senza: true }, n = R.applica(q, leggi('un viaggio on the road', q), { giorni: [4, 14], viste }).r; prova('«on the road» dopo «senza auto»: l\'interruttore si spegne', !n.senza && n.voglie.join() === 'auto', n); }
{ const cinque = Array.from({ length: 5 }, (_, i) => ({ id: 'v' + i, D: cat.destinazioni[i] })); prova('con cinque viaggi: «il quarto no», «togli il quinto»', ['il quarto no', 'togli il quinto'].map(f => R.capisci(f, { cat, r: BASE, viste: cinque, oggi: OGGI, citta: A.CITTA }).via.map(y => y.id).join()).join() === 'v3,v4'); }
prova('non tocca le risposte ricevute', (r => (ap('meno caro, più mare, non in Slovenia', r), JSON.stringify(r) === JSON.stringify(BASE)))({ ...BASE }));
prova('più mare e poi basta mare: il desiderio si toglie', !ap('niente mare', { ...BASE, voglie: ['mare'] }).r.voglie);
prova('un mese dopo, a dicembre, è gennaio; senza un mese scelto non si indovina', ap('un mese dopo', { ...BASE, mese: 12 }).r.mese === 1 && ap('un mese dopo', { ...BASE, mese: 0 }).r.mese === 0);
// Le stesse parole davanti alle proposte: «tanta strada in macchina» qui è un lamento
for (const [f, k, v] of [['invece di giugno settembre', 'mese', 9], ['ci sarebbe qualcosa a dicembre?', 'mese', 12], ['dura troppo', 'giorni', BASE.giorni - 2], ['i viaggi sono troppo lunghi', 'giorni', BASE.giorni - 2], ['il budget può salire', 'budget', 2]]) { const n = R.applica(BASE, leggi(f), { giorni: [3, 20] }).r[k]; prova(`«${f}»: ${k} ${v}`, n === v, n); }
prova('«tanta strada in macchina»: guidare meno', leggi('tanta strada in macchina').voglie.map(y => y.k).join() === 'guida', leggi('tanta strada in macchina')); prova('«sono tutti uguali»: altri viaggi', leggi('sono tutti uguali').altri === true, 0); prova('«e se fossimo in tre?»', leggi('e se fossimo in tre?').persone?.v === 3, 0); prova('«no mare» come «niente mare»', leggi('no mare').voglieNo[0]?.k === 'mare', 0);
// Le cose nominate («mettici le balene», «togli il deserto»): si aggiungono e si tolgono, e chi domanda soltanto non cambia niente
for (const [f, prima, dopo, dubbi = 0] of [['mettici anche il deserto', '', 'deserto'], ['vorrei vedere le balene', '', 'balene'], ['meno caro e con le balene', '', 'balene'], ['senza auto, e una grotta', '', 'grotte'], ['più cascate', 'castelli', 'castelli cascate'], ['meno castelli', '', '', 1], ['niente vulcani', '', '', 1], ['togli il deserto', 'deserto stelle', 'stelle'], ['basta castelli', 'castelli', ''], ['non mi interessano più le balene', 'balene', ''], ['le balene', 'balene', 'balene'], ['quando si vedono le balene?', '', '', null], ['dov\'è il castello di Bran?', '', '', null]]) {
  const r = { ...BASE, ...(prima && { cose: prima.split(' ') }) }, x = leggi(f, r), c = (R.applica(r, x, { giorni: [3, 20] }).r.cose || []).join(' '); prova(`«${f}»: ${prima || 'niente'} -> ${dopo || 'niente'}`, c === dopo && (dubbi === null || x.dubbi.length === dubbi), [c, x.dubbi]); }
for (const id of ['slovenia', cat.destinazioni[0].routes[0].id]) prova('lasciato fuori non esce più: ' + id, !JSON.stringify(A.lascia(cat, { via: [id] }).destinazioni.map(D => [D.id, D.routes.map(x => x.id)])).includes(`"${id}"`) && A.lascia(cat, {}) === cat && cat.destinazioni.some(D => D.id === id || D.routes.some(x => x.id === id)));
for (const f of ['', '   ', '((((', '«»', 'a'.repeat(900), '+++ ---', 'più '.repeat(80), '😀 meno caro 😀', '\n\n']) { let bene = true; try { ap(f, BASE); } catch (e) { bene = e.message; } prova('non si rompe con ' + JSON.stringify(f.slice(0, 12)), bene === true, bene); }
console.log(`\n${ok} ok, ${ko} no`); if (ko) process.exitCode = 1;
module.exports = { sbagli, leggi };
