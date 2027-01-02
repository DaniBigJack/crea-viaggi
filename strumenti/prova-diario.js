// Il diario (diario.js): quali giorni si vedono, che cosa si tiene, come stanno le foto nel libretto. Le foto salvate e il PDF si provano in un browser vero: prova-pagine.js e prova-privacy.js. Uso: node strumenti/prova-diario.js
const D = require('../diario.js'), TR = require('../trasloco.js');
let ok = 0, n = 0; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 600)); }, uguale = (nome, a, b) => prova(nome, JSON.stringify(a) === JSON.stringify(b), [a, b]);
uguale('Il testo tiene gli a capo e perde i segni con cui si scrive una pagina', D.pulito('  a  "b"\r\n\n\n\n<c> \\ 😀 '), 'a \'b\'\n\n‹c› / 😀');
prova('  e non è più lungo di quello che il trasloco porta', D.pulito('x'.repeat(5000)).length === D.MAX.testo, D.MAX.testo);
const G = ['03', '04', '05'].map((d, i) => ({ d: '2027-07-' + d, t: 'Giorno ' + (i + 1) })), X = [{ id: '2027-07-05', testo: 'domani', t: 'z', f: [] }, { id: '2027-07-01', testo: '', t: 'Prima', f: [{ id: 'd1' }] }, { id: '2027-07-03', testo: '', t: 'vuota', f: [] }];
uguale('In ordine di data: i giorni fino a oggi, le pagine già scritte, e quelle di una data che non c\'è più', D.pagine(G, X, '2027-07-04').map(g => [g.d.slice(-2), g.i, g.t, !!g.x]), [['01', null, 'Prima', true], ['03', 0, 'Giorno 1', false], ['04', 1, 'Giorno 2', false], ['05', 2, 'Giorno 3', true]]);
for (const forme of [[1.5], [.75], [1.5, .75], [1.3, 1.3, .7], [.5, .5, .5, .5], [3, .3, 1, 1, 1.5, .6]]) {
  const R = D.righe(forme, 122, 3, 100), L = R.flat();
  prova('Le foto ci stanno tutte, intere e una volta sola: ' + forme, L.map(q => q.i).sort().join() === forme.map((_, i) => i).join() && L.every(q => Math.abs(q.w / q.h - forme[q.i]) < 1e-9 && q.h <= 100.001) && R.every(r => r.reduce((s, q) => s + q.w, 3 * (r.length - 1)) <= 122.001), R);
}
prova('Ogni foto ha il suo nome', new Set(Array.from({ length: 50 }, D.nuova)).size === 50);
(async () => {
  const memoria = o => { const M = new Map(Object.entries(o)); return { get length() { return M.size; }, key: i => [...M.keys()][i], getItem: k => M.has(k) ? M.get(k) : null, setItem: (k, v) => M.set(k, v) }; }, id = 'Prova0Prova0Prova0Pro1', k = `trip:${id}:diario`;
  const di = memoria({ 'crea-viaggi:viaggi': JSON.stringify([{ id, nome: 'X', v: {} }]), [k]: JSON.stringify({ '2027-07-03': { testo: D.pulito('Una riga.\n'.repeat(400)), t: 'Giorno 1', f: [{ id: 'd1' }], id: '2027-07-03' } }) }), a = memoria({});
  await TR.metti(await TR.prendi(di), a); uguale('Il trasloco porta le parole del diario, anche lunghe (le foto no)', a.getItem(k), di.getItem(k));
  console.log(`${ok} prove su ${n} superate`); process.exitCode = ok === n ? 0 : 1;
})();
