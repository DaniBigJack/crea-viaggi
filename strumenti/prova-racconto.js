// «Raccontaci il viaggio» (racconto.js): che cosa si capisce da una frase scritta con parole proprie, che cosa resta aperto e che cosa si dice di non aver capito. node strumenti/prova-racconto.js
// Le frasi sono in frasi-racconto.json: [frase, atteso]. Una risposta che manca nell'atteso DEVE restare aperta: indovinare è un errore come sbagliare. Una lista vuol dire che va bene una qualunque di quelle; null nella lista, che può anche restare aperta.
const fs = require('fs'), path = require('path'), R = require('../racconto.js'), A = require('../abbina.js');
let ok = 0, ko = 0; const prova = (nome, bene, visto) => { bene ? ok++ : ko++; if (!bene || !process.argv.includes('--corto')) console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 1500))); };
const cat = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo', 'sommario.json'), 'utf8')), OGGI = '2026-12-28', leggi = f => R.capisci(f, { cat, oggi: OGGI, citta: A.CITTA });
const ord = L => [...new Set(L)].sort().join(' ');

const visto = x => ({ ...Object.fromEntries(Object.entries(x.r).map(([k, y]) => [k, y.v])), ...(x.persone && { persone: x.persone.v }), ...(x.citta && { citta: x.citta.v }), ...(x.senza && { senza: true }), ...(x.altro.some(y => y.voglie) && { voglie: ord(x.altro.flatMap(y => y.voglie || [])) }), ...(x.mete.length && { mete: ord(x.mete.map(m => m.id)) }), ...(x.fuori.length && { fuori: x.fuori.map(f => f.nome).join(', ') }) });
function sbagli(f, atteso) {
  const x = leggi(f), v = visto(x), E = [];
  for (const k of [...R.CHIAVI, 'persone', 'citta', 'senza', 'voglie', 'mete', 'fuori']) { const a = atteso[k], va = Array.isArray(a) ? a.includes(v[k] ?? null) : a === v[k]; if (!va) E.push(`${k}: ${JSON.stringify(v[k] ?? null)} invece di ${JSON.stringify(a ?? null)}`); }
  if (atteso.resta && !x.dubbi.length && !x.altro.some(y => !y.voglie)) E.push('non dice che qualcosa non si può');
  return E;
}
for (const [file, nome] of [['frasi-racconto.json', 'scritte prima del codice'], ['frasi-racconto-nuove.json', 'scritte a codice finito']]) {
  const p = path.join(__dirname, file); if (!fs.existsSync(p)) continue; const L = JSON.parse(fs.readFileSync(p, 'utf8')); let bene = 0;
  for (const [f, atteso] of L) { const E = sbagli(f, atteso); if (!E.length) bene++; prova('«' + f + '»', !E.length, E); }
  console.log(`      ${bene} frasi giuste su ${L.length}, ${nome}`);
}

console.log(`${ok} ok, ${ko} da rivedere`); process.exitCode = ko ? 1 : 0;
