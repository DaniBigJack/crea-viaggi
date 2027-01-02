// I conti delle spese in comune: gli importi scritti a mano, i centesimi, chi dà quanto a chi, e i telefoni che si mandano le spese in ogni ordine. Uso: node strumenti/prova-spese.js
const S = require('../spese.js'), TR = require('../trasloco.js');
let ok = 0, n = 0; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 600)); }, uguale = (nome, a, b) => prova(nome, JSON.stringify(a) === JSON.stringify(b), [a, b]);
// Sempre gli stessi numeri "a caso": se dice NO, lo ridice
let seme = 7; const caso = m => { seme = (seme * 1103515245 + 12345) % 2147483648; return Math.floor(seme / 2147483648 * m); }, uno = L => L[caso(L.length)], mescola = L => [...L].map(x => [caso(1e6), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const NOMI = ['Anna', 'Marco', 'Giulia', 'Zoë', 'Niccolò', 'Li'], P = NOMI.map(x => ({ id: S.chiave(x), n: x, r: 0 })), K = P.map(p => p.id), nome = k => P.find(p => p.id === k)?.n;
const spesa = (c, da, per, altro) => ({ id: S.nuova(), r: 0, c, da, per, d: '2027-07-03', t: 'Cena', ...altro });

// ——— gli importi come li scrive la gente ———
for (const [t, v] of [['42,50', 42.5], ['42.50', 42.5], ['1.250', 1250], ['12,500', 12500], ['1.250,00', 1250], ['1,250.00', 1250], ['1 250', 1250], ['1.234.567,8', 1234567.8], ['0,5', .5], ['0,500', .5], ['42,', 42], ['€ 12', 12], ['12500', 12500], ['', null], ['abc', null], ['0', null], ['-5', null], ['1.2.3', null], ['1.25.000', null], ['1,2345', null], ['1e5', null], ['99999999999', null]]) uguale(`Si scrive «${t}»`, S.numero(t), v);
uguale('Gli importi si leggono all\'italiana', [S.soldi(123456), S.soldi(5), S.altri(12500, 'kr'), S.altri(12.5, 'zł')], ['1.234,56\u00a0€', '0,05\u00a0€', '12.500\u00a0kr', '12,50\u00a0zł']);
for (let i = 0; i < 300; i++) { const c = 1 + caso(5e6), t = S.altri(c / 100, '').trim(); if (Math.round(S.numero(t) * 100) !== c) prova('Un importo mostrato nel modulo si rilegge uguale', false, [c, t]); }

// ——— le persone ———
prova('Accenti, maiuscole e spazi non fanno due persone', S.chiave(' niccolo ') === S.chiave('Niccolò') && S.chiave('Anna  Maria') === S.chiave('anna maria'));
prova('Nomi diversi sono persone diverse', new Set(['Anna', 'Anna M', 'AnnaM', 'Лев', '恵', '😀', 'Li'].map(S.chiave)).size === 7);
prova('La chiave ha solo segni che il trasloco fa passare', ['Лев Толстой', '😀😀😀😀😀😀😀😀😀😀😀😀', '__proto__', 'constructor', '각'.repeat(24)].every(x => /^p-[\w.:-]{1,100}$/.test(S.chiave(x))));

// ——— i centesimi: la somma delle parti è la spesa, i saldi fanno zero, i passaggi pareggiano tutti ———
let male = null, passaggi = 0;
for (let g = 0; g < 400 && !male; g++) {
  const chi = K.slice(0, 2 + caso(5)), L = Array.from({ length: caso(25) }, () => spesa(1 + caso(uno([100, 5000, 1e6])), uno(chi), mescola(chi).slice(0, 1 + caso(chi.length)), caso(9) ? {} : { via: true })), { tot, di } = S.conti(L), R = S.pareggia(di), dopo = S.conti([...L, ...R.map(([a, b, c]) => spesa(c, a, [b], { pari: true }))]);
  for (const x of L) { const p = S.parti(x).map(q => q[1]); if (p.reduce((a, b) => a + b, 0) !== x.c || Math.max(...p) - Math.min(...p) > 1) male = ['parti', x, p]; }
  if (Object.values(di).reduce((a, x) => a + x.saldo, 0) || Object.values(di).reduce((a, x) => a + x.parte, 0) !== tot || Object.values(di).reduce((a, x) => a + x.pagato, 0) !== tot) male = ['somme', tot, di];
  if (R.some(([a, b, c]) => a === b || c <= 0 || !Number.isInteger(c)) || R.length > Math.max(0, chi.length - 1)) male = ['passaggi', R];
  if (Object.values(dopo.di).some(x => x.saldo) || dopo.tot !== tot) male = ['non sono pari', R, dopo];
  const m = S.conti(mescola(L).map(x => ({ ...x, per: mescola(x.per) }))); if (JSON.stringify(S.pareggia(m.di)) !== JSON.stringify(R)) male = ['un altro ordine dà altri conti', R, S.pareggia(m.di)];
  passaggi += R.length;
}
prova('400 gruppi: i conti tornano al centesimo e i soldi ridati pareggiano tutti', !male && passaggi > 400, male || passaggi);
uguale('Una cena di 90 € in tre', S.pareggia(S.conti([spesa(9000, K[0], K.slice(0, 3))]).di).map(r => S.daDare(r, nome)), ['Giulia dà 30,00\u00a0€ ad Anna', 'Marco dà 30,00\u00a0€ ad Anna']);
uguale('Con «tu»', [S.daDare([K[1], K[0], 3000], nome, K[1]), S.daDare([K[1], K[0], 3000], nome, K[0]), S.chiPaga({ da: K[0], per: K.slice(0, 2) }, nome, K[0], K.slice(0, 2)), S.chiPaga({ da: K[1], per: [K[0]] }, nome, K[0], K)], ['Tu dai 30,00\u00a0€ ad Anna', 'Marco ti dà 30,00\u00a0€', 'Hai pagato tu, per tutti e due', 'Ha pagato Marco, per te']);

// ——— i telefoni: ognuno scrive, cambia e toglie; i messaggi arrivano in ordine sparso, doppi, vecchi. Alla fine, quando tutti si sono sentiti, i conti sono gli stessi ———
const unisci = (T, R) => { for (const k of ['gruppo', 'spese']) for (const { x } of S.novita([...T[k].values()], R[k]).arrivano) T[k].set(x.id, x); }, manda = T => S.pezzi([...T.gruppo.values()], [...T.spese.values()], 'ISK').map(p => 'ciao\nhttps://x.it/?v=abc#spese=' + p), ordinati = T => JSON.stringify([[...T.spese.values()].sort((a, b) => a.id < b.id ? -1 : 1).map(x => x.via ? [x.id, x.r] : [x.id, x.r, x.c, x.o, x.da, [...x.per].sort(), x.d, x.t]), [...T.gruppo.values()].map(p => [p.id, p.n, p.r, !!p.via]).sort()]);
male = null;
for (let g = 0; g < 60 && !male; g++) {
  const TT = Array.from({ length: 2 + caso(3) }, () => ({ gruppo: new Map(P.map(p => [p.id, p])), spese: new Map() })), posta = [];
  for (let i = 0; i < 40; i++) {
    const T = uno(TT), V = S.vive([...T.spese.values()]), che = caso(10);
    if (che < 5 || !V.length) { const x = spesa(1 + caso(9999), uno(K), mescola(K).slice(0, 1 + caso(6)), { t: uno(['Cena', 'Però “così”', '']), ...(caso(3) ? {} : { o: 1 + caso(9999), v: 'ISK' }) }); T.spese.set(x.id, x); }
    else if (che < 7) { const x = uno(V); T.spese.set(x.id, { ...x, r: x.r + 1, c: 1 + caso(9999) }); }
    else if (che < 8) { const x = uno(V); T.spese.set(x.id, { id: x.id, r: x.r + 1, via: true }); }
    else posta.push(...manda(T));
    if (posta.length && !caso(3)) unisci(uno(TT), S.dalLink(uno(posta)));
  }
  for (let giro = 0; giro < 2; giro++) for (const A of mescola(TT)) for (const m of manda(A)) for (const B of mescola(TT)) unisci(B, S.dalLink(m));
  if (new Set(TT.map(ordinati)).size !== 1) male = TT.map(ordinati);
  const d = S.novita([...TT[0].spese.values()], S.dalLink(manda(TT[1])[0]).spese); if (d.arrivano.length || d.mancano.length) male = ['c\'è ancora qualcosa di nuovo', d];
}
prova('60 gruppi di telefoni: alla fine hanno tutti gli stessi conti', !male, male);
const a = { ...spesa(1000, K[0], K.slice(0, 2)) }, tolta = { id: a.id, r: 1, via: true };
prova('Una spesa tolta non torna dal telefono di un altro', !S.novita([tolta], [a]).arrivano.length && S.novita([a], [tolta]).arrivano[0].che === 'tolta' && S.novita([a], [tolta]).arrivano[0].prima === a && !S.novita([], [tolta]).arrivano[0].che);

// ——— soldi ridati segnati da tutti e due ———
const segna = m => { const x = S.nuovaPari(K[1], K[0], 3000, k => m.get(k)); m.set(x.id, { ...x, c: 3000, da: K[1], per: [K[0]], d: '2027-07-20', t: '', pari: true }); return x; }, m1 = new Map(), m2 = new Map(), p1 = segna(m1), p2 = segna(m2), p3 = segna(m1); m1.set(p1.id, { id: p1.id, r: 1, via: true }); const p4 = segna(m1);
prova('Se li segnano in due contano una volta, e se sono ridati davvero due volte contano due', p1.id === p2.id && p3.id !== p1.id && p4.id === p1.id && p4.r === 2 && S.nuovaPari(K[0], K[1], 3000, () => {}).id !== p1.id && /^1[a-z0-9]{8,14}$/.test(p1.id), [p1, p2, p3, p4]);
const gemella = { ...spesa(1000, K[0], K), d: '2027-07-04' };
prova('La stessa cena scritta da due persone si riconosce', S.somiglia(gemella, [a]) === a && !S.somiglia({ ...gemella, d: '2027-07-09' }, [a]) && !S.somiglia({ ...gemella, c: 999 }, [a]) && !S.somiglia({ ...gemella, da: K[1] }, [a]) && !S.somiglia(a, [a]));

// ——— quanto resta ———
uguale('Quanto resta di una cifra, e al giorno: sopra la cifra o a viaggio finito non si divide', [S.bilancio(30000, 100000, 7), S.bilancio(100000, 100000, 3), S.bilancio(120050, 100000, 3), S.bilancio(0, 100000, 0)], [{ resta: 70000, alGiorno: 10000 }, { resta: 0, alGiorno: null }, { resta: -20050, alGiorno: null }, { resta: 100000, alGiorno: null }]);

// ——— il link ———
const tutte = [spesa(9191, K[0], K, { o: 12500, v: 'ISK', t: 'Cena a Mývatn, «da ’Sæla»' }), spesa(3000, K[1], [K[0]], { pari: true, t: '' }), spesa(1, K[4], [K[4]], { d: '2020-01-01', t: '' }), { id: S.nuova(), r: 3, via: true }], L = S.pezzi(P, tutte, 'ISK'), R = S.dalLink('Testo prima\nhttps://x/?v=a#spese=' + L[0] + '\ne dopo');
const fila = L => L.map(x => Object.entries(x).sort());
uguale('Il link porta tutto com\'era', [L.length, R.parte, R.parti, R.gruppo, fila(R.spese)], [1, 1, 1, P, fila(tutte)]);
const cento = Array.from({ length: 500 }, (_, i) => spesa(100 + i, uno(K), K, { t: 'Una spesa con un nome abbastanza lungo ' + i })), M = S.pezzi(P, cento, 'ISK'), T = { gruppo: new Map(), spese: new Map() }; for (const x of mescola(M)) unisci(T, S.dalLink('#spese=' + x));
prova('500 spese: più messaggi, nessuno troppo lungo, e insieme ci sono tutte', M.length > 1 && M.every(x => x.length < 11000) && T.spese.size === 500 && T.gruppo.size === 6, [M.length, M.map(x => x.length), T.spese.size]);
prova('Senza spese il link porta i nomi', S.dalLink('#spese=' + S.pezzi(P, [], 'EUR')[0]).gruppo.length === 6);
prova('Un link tagliato si riconosce, in qualunque punto', [...Array(L[0].length).keys()].every(i => { const x = S.dalLink('#spese=' + L[0].slice(0, i)); return x.rotto || !x.spese.length || JSON.stringify(fila(x.spese)) === JSON.stringify(fila(tutte)); }) && S.dalLink('#spese=').rotto && S.dalLink('#note=abc') === null && S.dalLink('') === null);
const { impacca } = require('../alloggi.js'), brutto = (...righe) => S.dalLink('#spese=' + impacca([['ISK', 1, 1], [['Anna', 0], ['<b>Marco</b>"', 0], ['', 0], [7, 0], ['anna', 0], ['Lia', -1]], ...righe])), giusta = ['1abcdefghij', 0, 100, 0, 0, [0, 1], 10, 'x'];
prova('Righe scritte male si lasciano fuori', brutto(giusta).spese.length === 1 && ![['constructor', 0, 100, 0, 0, [0], 1, ''], ['__proto__', 0], [...giusta.slice(0, 1), -1, ...giusta.slice(2)], [giusta[0], 0, 1.5, 0, 0, [0], 1, ''], [giusta[0], 0, -100, 0, 0, [0], 1, ''], [giusta[0], 0, 1e12, 0, 0, [0], 1, ''], [giusta[0], 0, 100, 0, 9, [0], 1, ''], [giusta[0], 0, 100, 0, 0, [], 1, ''], [giusta[0], 0, 100, 0, 0, [2], 1, ''], [giusta[0], 0, 100, 0, 0, 'x', 1, ''], [giusta[0], 0, 100, 0, 0, [0], 'x', ''], [giusta[0], 0, 100, 0, 0, [0], 1e9, ''], 7].some(r => brutto(r).spese.length));
prova('I nomi arrivano senza segni strani, e quelli doppi sono uno', brutto(giusta).gruppo.map(p => p.n).join() === 'Anna,b Marco /b \'' && brutto([...giusta.slice(0, 4), 4, [0, 4], 10, 'x']).spese[0].per.length === 1, brutto(giusta).gruppo);

// ——— il cambio di indirizzo dell'app porta spese e nomi così come sono ———
(async () => {
  const memoria = o => { const M = new Map(Object.entries(o)); return { get length() { return M.size; }, key: i => [...M.keys()][i], getItem: k => M.has(k) ? M.get(k) : null, setItem: (k, v) => M.set(k, v) }; }, id = 'Prova0Prova0Prova0Pro1', per = L => JSON.stringify(Object.fromEntries(L.map(x => [x.id, x])));
  const di = memoria({ 'crea-viaggi:viaggi': JSON.stringify([{ id, nome: 'X', v: {} }]), [`trip:${id}:spese`]: per(tutte), [`trip:${id}:gruppo`]: per(P), [`trip:${id}:ui:io`]: JSON.stringify(K[0]) }), a2 = memoria({});
  await TR.metti(await TR.prendi(di), a2); uguale('Il trasloco porta spese, nomi e chi sono io', ['spese', 'gruppo', 'ui:io'].map(k => a2.getItem(`trip:${id}:${k}`)), ['spese', 'gruppo', 'ui:io'].map(k => di.getItem(`trip:${id}:${k}`)));
  console.log(`${ok} prove su ${n} superate`); process.exit(ok === n ? 0 : 1);
})();
