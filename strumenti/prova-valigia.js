// La valigia di chi parte (valigia.js): i nomi, chi porta che cosa, e i telefoni che si mandano l'elenco in ogni ordine. Uso: node strumenti/prova-valigia.js
const V = require('../valigia.js'), TR = require('../trasloco.js'), A = require('../alloggi.js');
let ok = 0, n = 0; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 600)); }, uguale = (nome, a, b) => prova(nome, JSON.stringify(a) === JSON.stringify(b), [a, b]);
let seme = 11; const caso = m => { seme = (seme * 1103515245 + 12345) % 2147483648; return Math.floor(seme / 2147483648 * m); }, uno = L => L[caso(L.length)], mescola = L => [...L].map(x => [caso(1e6), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

prova('Maiuscole, accenti e spazi non fanno due cose', V.chiave(' phon ') === V.chiave('Phon') && V.chiave('Caffè  solubile') === V.chiave('caffe solubile'));
prova('Cose diverse hanno nomi diversi', new Set(['Phon', 'Phon 2', 'Phon-2', 'Фен', '恵', '😀'].map(V.chiave)).size === 6, ['Phon 2', 'Phon-2'].map(V.chiave));
prova('La chiave ha solo segni che il trasloco fa passare', ['Фен', '😀'.repeat(30), '__proto__', 'constructor'].every(x => /^v-[\w.:-]{1,100}$/.test(V.chiave(x))));
uguale('Il nome si pulisce', [V.cosa('  <b>phon</b> "grande" '), V.cosa('x'.repeat(90)).length], ['B phon /b \'grande\'', 60]);

// ——— tre telefoni che aggiungono, cambiano e tolgono, e si mandano l'elenco in un ordine qualunque ———
const unisci = (T, loro) => { const L = V.dalLink('#valigia=' + V.nelLink(loro)); for (const { x } of V.novita([...T.values()], L)) T.set(x.id, x); };
let male = null, cambiate = 0;
for (let g = 0; g < 300 && !male; g++) {
  const F = [new Map(), new Map(), new Map()], COSE = ['Phon', 'phon', 'Cerotti', 'Caffettiera', 'Presa multipla'];
  for (let k = 0; k < 25; k++) {
    const T = uno(F), t = uno(COSE), x = T.get(V.chiave(t));
    if (caso(4) === 0 && x && !x.via && x.tutti) T.set(x.id, V.tolta(x)); else if (caso(3) === 0) unisci(T, [...uno(F).values()]); else { const y = V.nuova(t, caso(4) > 0 || x?.tutti, uno(['', 'Anna', 'Marco']), x); T.set(y.id, y); }
  }
  for (let giro = 0; giro < 2; giro++) for (const [a, b] of mescola([[0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1]])) unisci(F[a], [...F[b].values()]);
  const vede = F.map(T => V.righe([...T.values()]).join()); cambiate += vede[0].length > 0;
  if (new Set(vede).size > 1) male = vede;
}
prova('300 gruppi: alla fine i tre telefoni hanno lo stesso elenco', !male && cambiate > 200, male || cambiate);

// ——— il link ———
const L = [V.nuova('phon', true, 'Anna'), V.nuova('Cerotti', true, ''), V.nuova('Diario segreto', false), V.tolta(V.nuova('Tenda', true, 'Marco'))];
uguale('Andata e ritorno: nel link ci sono solo quelle di tutti', V.dalLink('ciao #valigia=' + V.nelLink(L) + ' fine'), L.filter(x => x.tutti).map(x => x.via ? { id: x.id, t: x.t, r: 1, tutti: true, via: true } : { id: x.id, t: x.t, r: 0, tutti: true, chi: x.chi }));
prova('Le proprie non escono mai', !Buffer.from(V.nelLink(L), 'base64url').toString().includes('segreto') && !V.righe(L).join().includes('segreto'));
uguale('Un testo senza cose da portare, e un link tagliato', [V.dalLink('#spese=abcf'), V.dalLink('#valigia=' + V.nelLink(L).slice(0, 20))], [null, []]);
uguale('Un link scritto male non fa entrare niente di strano', V.dalLink('#valigia=' + A.impacca([['Buona', 0, 'Anna'], ['', 0], [5, 0], ['X', -1], ['X', 1.5], ['X', '1'], 'no', null, ['<img src=x>', 0, { a: 1 }], ['buona', 3, 'Doppia']])), [{ id: 'v-buona', t: 'Buona', r: 0, tutti: true, chi: 'Anna' }, { id: V.chiave(' img src=x '), t: 'Img src=x', r: 0, tutti: true, chi: '' }]);
{ const mia = V.nuova('Phon', false), sua = V.nuova('Phon', true, 'Anna'); uguale('Una cosa solo mia, che un altro porta per tutti, arriva come nuova', V.novita([mia], [sua]).map(y => y.che), ['nuova']); }
uguale('Una cosa tolta e rimessa torna anche sugli altri telefoni', V.novita([V.tolta(L[0])], [V.nuova('Phon', true, 'Marco', V.tolta(L[0]))]).map(y => [y.che, y.x.r]), [['nuova', 2]]);
uguale('Tolta di là e mai vista qui: non si fa vedere', V.novita([], [V.tolta(L[0])]).map(y => y.che), ['']);

// ——— quelle che si dimenticano ———
prova('In auto il cavo, con i mezzi qualcosa da leggere', V.spesso([], { auto: true }).includes('Cavo per caricare in auto') && !V.spesso([], { auto: true }).includes('Qualcosa da leggere') && V.spesso([], {}).includes('Qualcosa da leggere'));
{
  const fs = require('fs'), path = require('path'), C = path.join(__dirname, '..', 'catalogo'), doppie = [];
  for (const d of fs.readdirSync(C)) { const f = path.join(C, d, 'destinazione.json'); if (!fs.existsSync(f)) continue; const P = JSON.parse(fs.readFileSync(f, 'utf8')).packing.map(x => x[1]), S = [...V.spesso(P, { auto: true }), ...V.spesso(P, { tutti: true })]; for (const s of S) if (P.some(p => V.stesso(p, s) || ['caricator', 'lenti', 'spazzolin', 'powerbank', 'cavo', 'cerott', 'phon', 'sapone', 'medicin'].some(w => p.toLowerCase().includes(w) && s.toLowerCase().includes(w)))) doppie.push([d, s, P]); }
  prova('Nessun suggerimento ripete l\'elenco di una destinazione', !doppie.length, doppie);
}

// ——— il cambio di indirizzo dell'app porta tutto ———
(async () => {
  const memoria = m => ({ m, get length() { return Object.keys(m).length; }, key: i => Object.keys(m)[i], getItem: k => m[k] ?? null, setItem(k, v) { m[k] = v; } }), id = 'Prova0Prova0Prova0Pro1', k = `trip:${id}:valigia`;
  const di = memoria({ 'crea-viaggi:viaggi': JSON.stringify([{ id, nome: 'X' }]), [k]: JSON.stringify(Object.fromEntries(L.map(x => [x.id, x]))) }), a2 = memoria({});
  await TR.metti(await TR.prendi(di), a2); uguale('Il trasloco porta la valigia intera', a2.getItem(k), di.getItem(k));
  console.log(`${ok} prove su ${n} superate`); process.exitCode = ok === n ? 0 : 1;
})();
