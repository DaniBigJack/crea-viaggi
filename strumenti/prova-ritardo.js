// «Siamo in ritardo» (ritardo.js): chi è in orario non salta niente, chi è in ritardo non trova mai una porta chiusa o una corsa partita. Su ogni giorno di ogni viaggio, e su giornate finte per ogni regola. Uso: node strumenti/prova-ritardo.js
const fs = require('fs'), path = require('path'), A = require('../abbina.js'), C = require('../componi.js'), V = require('../viaggi.js'), Z = require('../ritardo.js');
const leggi = async f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo', f), 'utf8')), inMin = h => h ? h.split(':').reduce((a, b) => a * 60 + +b, 0) : null;
let ok = 0, n = 0; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 700)); };
// Come minuti() in app.js: dopo mezzanotte è ancora la stessa giornata
const minuti = S => { const nott = s => s.c === 'volo' && s.h && inMin(s.h) < 300, vola = S.some(nott), atterra = S.length && nott(S[0]); let prima = -1; return S.map(s => { let m = inMin(s.h); if (m == null) return null; if (atterra || m < 300 && (vola || m < prima)) m += 1440; return prima = m; }); };

(async () => {
  // ——— giornate finte: tre visite da un'ora a dieci minuti l'una dall'altra, alle 10, 12 e 16, si entra fino alle 17; il letto a dieci minuti ———
  const v = o => ({ k: 'v', d: 60, t: 'o', w: [540, 1020], ...o }), giorno = (s, altro = {}) => ({ s, m: Array.from({ length: s.length + 1 }, (_, r) => Array(s.length - r + 1).fill(10)), g: [], sera: 1260, tr: 1200, letto: 1, ...altro });
  const nomi = L => L.map((x, j) => ({ n: 'T' + j, id: 't' + j, ...x })), chi = r => r.righe?.filter(q => q.si).map(q => q.j).join(), dice = (r, S, P) => [Object.values(Z.detto(r, S)).join('. '), ...(r.righe || []).filter(q => q.perche).map(q => Z.perche(q, S, P)), ...(r.righe || []).filter(q => q.si).map(Z.nota)].filter(Boolean).join(' | ');
  const caso = (s, M, o, altro, S = nomi(s.map(() => ({})))) => { const P = giorno(s, altro), r = Z.piano({ P, S, M, da: 0, t: 700, ...o }); return { r, k: chi(r), t: dice(r, S, P), h: r.righe?.map(q => q.h) }; };
  const tre = [v(), v(), v()], ORE = [600, 720, 960]; let x;
  x = caso(tre, ORE); prova('In orario: le ore del programma, e fino a quando si può restare', x.k === '1,2' && x.h.join() === '720,960' && x.r.tutto && !x.r.cambia && x.r.entro === 940 && /^Ci sta ancora tutto\. Ripartite entro le 15:40, e non perdete niente\./.test(x.t), x);
  x = caso(tre, ORE, { t: 960 }); prova('In ritardo: si salta una visita sola, e il perché', x.k.length === 1 && x.r.cambia && /Saltate T\d\. Il resto ci sta/.test(x.t) && /si entra fino alle 17:00|Per fare in tempo a vedere/.test(x.t), x);
  x = caso(tre, ORE, { t: 1100 }); prova('Troppo tardi per tutto: lo si dice, e resta il letto', x.k === '' && /^Saltate T1 e T2\. Per oggi non ci sono altre visite/.test(x.t) && x.r.fine === 1110, x);
  x = caso([v(), v(), v(), v()], [600, 720, 800, 960], { t: 1100 }); prova('  da tre in su non si fa l\'elenco', /^Le altre visite di oggi non ci stanno più/.test(x.t), x.t);
  x = caso(tre, ORE, { t: 960, foto: 'f' }, {}, nomi([{}, {}, { foto: 'f' }])); prova('Resta la visita per cui si è lì (la foto del giorno)', x.k === '2', x);
  x = caso(tre, ORE, { t: 960, foto: 'f', tieni: [1] }, {}, nomi([{}, {}, { foto: 'f' }])); prova('  se la persona ne tiene un\'altra vince la sua', x.k === '1' && x.r.righe[1].puo, x);
  x = caso(tre, ORE, { salta: [1] }); prova('Quella tolta a mano resta tolta', x.k === '2' && /L'avete tolta voi/.test(x.t), x);
  x = caso(tre, ORE, { fuori: [1] }); prova('Già vista o scartata: non conta, e l\'altra tiene la sua ora', x.k === '2' && x.h[1] === 960 && x.r.tutto, x);
  x = caso([v(), v(), v()], ORE, { t: 960 }, {}, nomi([{}, {}, { opt: { id: 't2' } }])); prova('Prima si salta la facoltativa', x.k === '1', x);
  x = caso([v(), v({ t: 'f', w: undefined, p: 1 }), v()], ORE, { t: 740 }); prova('Un\'ora fissa non aspetta, e si dice di avvisare', x.k === '2' && /Cominciava alle 12:00, e voi ci arrivate verso le 12:30\. Se avete prenotato, avvisate/.test(x.t), x);
  x = caso([v(), v({ t: 'f', w: undefined }), v()], ORE, { t: 720 }); prova('  dieci minuti sì', x.k === '1,2', x);
  x = caso([v(), v({ t: '?', w: [0, 1140] }), v()], ORE, { t: 800 }); prova('Dove non si sa fino a quando si entra, si dice di controllare', x.k === '1,2' && /Non sappiamo fino a quando si può entrare/.test(x.t), x);
  x = caso([v(), v({ t: 'l', w: [360, 1000] })], [600, 720], { t: 1000 }); prova('Con il buio non si comincia', x.k === '' && /troppo tardi, poi fa buio/.test(x.t), x);
  x = caso([v(), v({ k: 'x' }), v()], ORE); prova('Chiusa quel giorno: non si propone', x.k === '2' && x.r.righe[0].perche.c === 'chiusa' && !x.r.righe[0].puo, x);
  x = caso([v(), v({ t: 's', w: undefined, d: 180 })], [600, 1140], { t: 1140 }); prova('La sera ha un limite, ma si può tenere', x.k === '1', x);
  x = caso([v(), v({ t: 's', w: undefined, d: 180 })], [600, 720], { t: 1140 }); prova('  quando è molto tardi si propone di saltare, con l\'ora a cui si finirebbe', x.k === '' && x.r.righe[0].puo && /Con questa finite verso le 22:20/.test(x.t), x);
  // Le corse
  const c = o => ({ k: 'c', d: 60, ...o });
  x = caso([v(), v(), c()], [600, 720, 840], { t: 790 }); prova('Si salta una visita per non perdere la corsa', x.k === '2' && /Per non perdere la corsa delle 14:00: T2/.test(x.t) && x.r.entro === 830, x);
  x = caso([v(), v(), c()], [600, 720, 840], { t: 850 }); prova('La corsa è persa: si dice, e non si promette il resto', x.r.persa?.j === 2 && !x.r.righe && /Questa corsa non la prendete più\. T2: si partiva alle 14:00, e voi arrivereste verso le 14:20/.test(x.t), x);
  x = caso([v(), v(), c({ g: 30, u: 1200 })], [600, 720, 840], { t: 850 }); prova('Ne passa una ogni mezz\'ora: si prende la prossima', x.k === '1,2' && x.h[1] === 930 && /guardate a che ora c'è la prossima/.test(x.t), x);
  x = caso([v(), v(), c({ g: 30, u: 900 })], [600, 720, 840], { t: 1000 }); prova('  ma non dopo l\'ultima', x.r.persa?.perche === 'corsa', x);
  const gita = { g: [[1, 3]] }; x = caso([v(), c(), v(), c()], [600, 700, 780, 900], { t: 695 }, gita); prova('Una gita persa: si saltano la visita e le due corse, e si resta', x.k === '' && !x.r.persa && /La corsa per andarci partiva alle 11:40/.test(x.t) && x.r.righe.filter(q => q.gita).length === 2, x);
  x = caso([v(), c(), v(), c()], [600, 700, 780, 900], { da: 1, t: 860 }, gita); prova('  già partiti: la corsa per tornare non si salta', x.k === '3' && /Per non perdere la corsa delle 15:00/.test(x.t), x);
  // Il volo, l'auto, il buio
  const vola = { letto: undefined }, f = { k: 'f', d: 0, b: 120 };
  x = caso([v(), v(), f], [600, 720, 1000], { t: 830 }, vola); prova('L\'ultimo giorno si salta per il volo', x.k === '2' && /Per essere in aeroporto in tempo/.test(x.t) && x.r.volo && x.r.entro === 870, x);
  x = caso([v(), v(), f], [600, 720, 1000], { t: 900 }, vola); prova('  tardi anche così: subito in aeroporto', x.r.persa?.perche === 'volo' && /Andate subito in aeroporto\. Ci arrivate verso le 15:10\. Il volo è alle 16:40, e il programma diceva di esserci entro le 14:40/.test(x.t), x);
  x = caso([v(), v(), { k: 'f', d: 0 }], [600, 720, null], { t: 900 }, vola); prova('  senza l\'ora del volo non si inventa', !x.r.persa && x.k === '1,2' && x.r.righe[1].h === 980, x);
  x = caso([v(), { k: 'a', d: 45, u: 1320 }], [600, 1200], { t: 1300 }); prova('Il noleggio chiude', x.r.persa?.perche === 'banco' && /riconsegnare l'auto/.test(x.t), x);
  const lontano = bu => { const P = giorno([v(), v()], { bu, tr: 1060 }); P.m[2][0] = P.m[1][1] = 60; return Z.piano({ P, S: nomi([{}, {}]), M: [600, 720], da: 0, t: 970 }); };
  prova('Dove di notte è meglio non guidare si salta la visita, altrove si avvisa', lontano('never').righe[0].perche?.c === 'buio' && lontano('avoid').righe[0].si && lontano('avoid').alBuio && !lontano('ok').alBuio && lontano('ok').righe[0].si, [lontano('never'), lontano('avoid').alBuio]);
  prova('Le ore dopo mezzanotte si leggono bene', Z.ora(1470) === '00:30' && Z.ora(-10) === '23:50');

  // ——— ogni giorno di ogni viaggio ———
  const cat = await A.carica(leggi), male = {}, segna = (k, x) => { (male[k] ??= []).push(x); }; let giorni = 0, puntuali = 0, tardi = 0, rotti = 0; const tipi = {};
  for (const { id: d } of cat.destinazioni) {
    const [D, extra, libro, tempi] = await Promise.all([A.completa(leggi, d), ...['extra', 'libro', 'tempi'].map(f => leggi(`${d}/${f}.json`))]), F = { D, extra, libro, tempi, regole: cat.regole };
    for (const x of D.routes) for (const variante of [undefined, ...(x.variants || []).map(v => v.id)]) for (const [i, mese] of x.months.entries()) for (const voli of i % 3 ? [undefined] : [undefined, ['10:15', '18:40'], ['21:30', '07:30']]) {
      const start = `2027-${String(mese).padStart(2, '0')}-${10 + i % 7}`, rientro = new Date(Date.parse(start) + (x.days.length - 1) * 864e5).toISOString().slice(0, 10); let t;
      try { t = C.componi('p', V.pulito({ dest: d, route: x.id, start, variante, r: { mese, giorni: x.days.length, budget: 2, clima: 1, selvaggio: 3, fatica: 5 }, ...(voli ? { voli: { arrivo: `${start}T${voli[0]}`, rientro: `${rientro}T${voli[1]}` } } : {}) }), F); } catch (e) { rotti++; continue; }
      t.days.forEach((g, i) => {
        const P = JSON.parse(JSON.stringify(g.passi)), S = g.stops, M = minuti(S), W = Z.scritte(P, M), dove = `${x.id} ${start.slice(5)} g${i + 1}`; giorni++;
        if (P.s.length !== S.length || JSON.stringify(P) !== JSON.stringify(g.passi) || P.m.some((r, a) => r.length !== S.length - a + 1 || r[0] == null && !(a === S.length && !P.letto) && !(a === 0 && !i && !g.base))) segna('i passi non corrispondono alle tappe', dove + ' ' + JSON.stringify(P.m));
        for (let da = -1; da < S.length - 1; da++) {
          const j = da + 1, v = P.bag === j ? P.m[j].at(-1) + 45 + P.m[0][j] : P.m[j][0] || 0, libero = da < 0 ? 480 : W.N[da] == null ? 600 : W.N[da] + P.s[da].d, giusto = W.N[j] == null ? libero : W.N[j] - v - (P.s[j].b || 0); puntuali++;
          const r = Z.piano({ P, S, M, da, t: giusto }); if (r.persa || r.righe.some(q => !q.si && q.perche && q.perche.c !== 'chiusa') || r.fuori.length) segna('chi è in orario salta qualcosa', dove + ' ' + dice(r, S, P));
          for (const rit of [50, 130, 240]) {
            const q0 = libero + rit; if (q0 > 1560) continue; tardi++; const p = Z.piano({ P, S, M, da, t: q0 }), T = dice(p, S, P); tipi[p.persa ? p.persa.perche : p.tutto ? 'tutto' : 'salta'] = (tipi[p.persa ? p.persa.perche : p.tutto ? 'tutto' : 'salta'] || 0) + 1;
            if (/undefined|null|NaN|Infinity|\.\.|\?\./.test(T)) segna('parole rotte', dove + ' ' + T); if (p.persa) { if (!['corsa', 'volo', 'banco'].includes(p.persa.perche)) segna('persa senza motivo', dove); continue; }
            let prima = q0; for (const q of p.righe.filter(q => q.si)) {
              const s = P.s[q.j]; if (!(q.h >= prima)) segna('le ore tornano indietro', dove + ' ' + T); prima = q.h + s.d - 60;   // un'ora di fuso al massimo, e pochi minuti ripresi
              if (s.k === 'v' && s.w && s.t !== '?' && q.h > Math.max(s.w[1], (q.era ?? 0) + 10) + 5) segna('si arriva a porta chiusa', dove + ' ' + S[q.j].n); if (s.k === 'c' && !s.g && !s.l && q.era != null && q.h !== q.era) segna('corsa presa a un\'altra ora', dove);
            }
            if (p.entro != null && !p.fuori.length) { const y = Z.piano({ P, S, M, da, t: p.entro, tieni: p.righe.filter(q => q.si && q.v).map(q => q.j) }), a = L => L.righe?.filter(q => q.si).map(q => q.j).join(); if (a(y) !== a(p)) segna('«ripartite entro» promette troppo', dove + ' ' + a(p) + ' ' + a(y)); }
            for (const q of p.righe.filter(q => q.v)) { const o = q.si ? { salta: [q.j] } : { tieni: [q.j] }, y = Z.piano({ P, S, M, da, t: q0, ...o }); if (q.si ? y.righe?.find(z => z.j === q.j).si : q.puo !== !!y.righe?.find(z => z.j === q.j).si) segna('«Tieni» o «Salta» non fa quello che dice', dove + ' ' + S[q.j].n); }
          }
        }
      });
    }
  }
  prova(`Ogni giorno di ogni viaggio ha i suoi passi (${giorni}), e chi è in orario non salta niente (${puntuali} partenze)`, giorni > 5000 && !male['i passi non corrispondono alle tappe'] && !male['chi è in orario salta qualcosa'], [male['i passi non corrispondono alle tappe']?.slice(0, 3), male['chi è in orario salta qualcosa']?.slice(0, 5)]);
  for (const k of ['parole rotte', 'persa senza motivo', 'le ore tornano indietro', 'si arriva a porta chiusa', 'corsa presa a un\'altra ora', '«ripartite entro» promette troppo', '«Tieni» o «Salta» non fa quello che dice']) prova(`${tardi} ritardi: mai "${k}"`, !male[k], [male[k]?.length, ...(male[k] || []).slice(0, 4)]);
  prova('  e si trovano tutti i casi', ['tutto', 'salta', 'corsa', 'volo'].every(k => tipi[k] > 50) && rotti < giorni / 50, [tipi, rotti]);
  console.log(`${ok} prove su ${n} superate`); process.exitCode = ok === n ? 0 : 1;
})();
