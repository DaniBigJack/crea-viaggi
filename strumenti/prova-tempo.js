// «Abbiamo tempo» (tempo.js): un luogo si propone solo se tutto torna, e il resto della giornata resta com'era. Su giornate finte per ogni regola, e su ogni giorno di ogni viaggio rifacendo i conti dal catalogo. Uso: node strumenti/prova-tempo.js
const fs = require('fs'), path = require('path'), A = require('../abbina.js'), C = require('../componi.js'), V = require('../viaggi.js'), O = require('../voli.js'), S = require('../scambi.js'), Z = require('../ritardo.js'), T = require('../tempo.js');
const leggi = async f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo', f), 'utf8')), inMin = h => h ? h.split(':').reduce((a, b) => a * 60 + +b, 0) : null;
let ok = 0, n = 0; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 700)); };
// Come minuti() in app.js: dopo mezzanotte è ancora la stessa giornata
const minuti = S => { const nott = s => s.c === 'volo' && s.h && inMin(s.h) < 300, vola = S.some(nott), atterra = S.length && nott(S[0]); let prima = -1; return S.map(s => { let m = inMin(s.h); if (m == null) return null; if (atterra || m < 300 && (vola || m < prima)) m += 1440; return prima = m; }); };

(async () => {
  // ——— giornate finte: due visite da un'ora, alle 10 e alle 15, a dieci minuti l'una dall'altra; il letto a dieci minuti; un luogo vicino, a dieci minuti da tutto ———
  const v = o => ({ k: 'v', d: 60, t: 'o', w: [540, 1020], ...o }), vicino = o => ({ id: 'q', n: 'Q', p: 'Un posto.', i: 'Gratis.', d: 60, t: 'o', w: [540, 1020], da: [10, 10, 10], z: [10, 10, 10], y: [null, null, null], ...o });
  const caso = ({ s = [v(), v()], M = [600, 900], q = [vicino()], o, ...altro } = {}) => {
    const P = { s, m: Array.from({ length: s.length + 1 }, (_, r) => Array(s.length - r + 1).fill(10)), g: [], sera: 1260, tr: 1200, letto: 1, auto: [1, 1, 1], resta: 200, v: q, ...altro }, prima = JSON.stringify(P), r = T.proposte({ P, M, da: 0, t: 660, ...o }), N = s.map((x, j) => ({ n: 'T' + j, c: x.k === 'f' ? 'volo' : 'x', h: M[j] == null ? undefined : Z.ora(M[j]) })), d = T.detto(r, N);
    return { r, x: r.posti[0], uguale: prima === JSON.stringify(P), t: [d.titolo, d.sotto, ...r.posti.flatMap(x => T.righe(x, P)), T.nota(r)].join(' | ') };
  };
  let x = caso(); prova('C\'è tempo: si dice quando si arriva e quando ripartire', x.x?.h === 670 && x.x.entro === 880 && x.uguale && /Dopo c'è: T1, alle 15:00, e non cambia niente.*Ci arrivate alle 11:10: in auto sono circa 10 minuti.*dura circa un'ora\. Ripartite entro le 14:40.*Si entra fino alle 17:00/.test(x.t), x);
  x = caso({ o: { t: 820 } }); prova('Manca poco alla prossima tappa: non si propone niente, e si dice fino a quando restare', !x.x && x.r.motivo === 'niente' && x.r.qui === 880 && /restate fino alle 14:40/.test(x.t), x);
  x = caso({ o: { t: 815 } }); prova('  dieci minuti di margine contano', !x.x, x);
  x = caso({ s: [v(), v({ p: 1 })] }); prova('Prima di un\'ora prenotata il margine è più largo', x.x?.entro === 870, x);
  x = caso({ s: [v(), { k: 'c', d: 60 }] }); prova('  e prima di una corsa', x.x?.entro === 870, x);
  x = caso({ s: [v(), { k: 'f', d: 0, b: 120 }], letto: undefined }); prova('  il volo: l\'ora è quella in cui si deve essere in aeroporto', x.x?.entro === 750 && /Dopo c'è il volo delle 15:00/.test(x.t), x);
  x = caso({ s: [v(), { k: 'f', d: 0 }], M: [600, null], letto: undefined }); prova('  senza l\'ora del volo non si propone', !x.x && x.r.motivo === 'ora' && !/undefined|null/.test(x.t), x);
  x = caso({ o: { da: 1, t: 960 } }); prova('Dopo l\'ultima tappa: si torna in albergo entro la sera', x.x?.entro <= 1260 - 20 && x.x.entro === 1080 && /albergo entro le 21:00/.test(x.t), x);
  x = caso({ q: [vicino({ t: 's', w: undefined })], o: { da: 1, t: 1110 } }); prova('  mai più tardi, anche dove si entra sempre', x.x?.entro === 1240, x);
  x = caso({ q: [vicino({ t: 's', w: undefined })], o: { da: 1, t: 1110 }, bu: 'never', m: [[10, 10, 10], [10, 10], [40]], tr: 1100 }); prova('  dove di notte non si guida si torna con la luce', !x.x, x);
  x = caso({ q: [vicino({ w: [540, 660] })] }); prova('Chiude prima che si arrivi', !x.x, x);
  x = caso({ q: [vicino({ w: [720, 1020] })] }); prova('Apre troppo tardi: non si aspetta un\'ora fuori', !x.x, x);
  x = caso({ q: [vicino({ w: [540, 700] })] }); prova('Non si promette di restare più di quello che si sa', x.x?.entro === 760, x);
  x = caso({ q: [vicino({ da: [60, 60, 60] })] }); prova('Troppo lontano', !x.x, x);
  x = caso({ q: [vicino({ da: [40, 40, 40], z: [40, 40, 40] })] }); prova('Troppa strada in più', !x.x, x);
  x = caso({ resta: 5 }); prova('Le ore di guida del giorno sono finite', !x.x, x);
  x = caso({ auto: [0, 0, 0] }); prova('Senza auto e senza un modo per andarci', !x.x, x);
  x = caso({ auto: [0, 0, 0], q: [vicino({ y: [10, 10, 10] })] }); prova('  con un modo sì, e si dice di guardare gli orari dei mezzi', x.x && !x.x.auto && /a piedi o con i mezzi.*Guardate gli orari dei mezzi, anche per tornare/.test(x.t), x);
  x = caso({ q: [vicino({ z: [10, null, 10] })] }); prova('Una strada che non si sa non si inventa', !x.x, x);
  x = caso({ o: { t: 900 } }); prova('Chi è in ritardo va all\'altro foglio', x.r.motivo === 'tardi' && /Siamo in ritardo/.test(x.t), x);
  x = caso({ o: { fuori: [1] } }); prova('Una tappa scartata non conta', x.x?.entro === 1080 && !x.r.prossima, x);
  x = caso({ s: [{ k: 'i', d: 60 }, v()] }); prova('Appena atterrati no', !x.x && x.r.motivo === 'arrivo', x);
  x = caso({ q: [1, 2, 3, 4, 5].map(k => vicino({ id: 'q' + k, da: [k, k, k] })).reverse() }); prova('Al massimo tre, i più comodi per primi', x.r.posti.map(p => p.q.id).join() === 'q1,q2,q3' && x.r.quanti === 5, x);
  prova('Una copia di prima non ha i luoghi', T.proposte({ P: { s: [], m: [[]] }, M: [], da: -1, t: 600 }).motivo === 'vecchio');
  const b = { open: 'any' }; prova('Niente da prenotare, nemmeno se lo dice solo una frase', T.libero(b) && T.libero({ ...b, warning: 'Non si prenota: si aspetta.' }) && ![{ guide: true }, { pickup: true }, { book_ahead: true }, { book_days_before: 3 }, { book_opens_days: 9 }, { weather: true }, { open: undefined }, { open: ['10:00', '10:00'] }, { warning: 'Si prenota sul sito.' }].some(x => T.libero({ ...b, ...x })));

  // ——— ogni giorno di ogni viaggio: i conti rifatti dal catalogo, senza i passi ———
  const cat = await A.carica(leggi), male = {}, segna = (k, x) => { (male[k] ??= []).push(x); }, conQualcosa = new Set(), tutti = new Set(); let giorni = 0, proposti = 0, rotti = 0, peso = 0;
  for (const { id: d } of cat.destinazioni) {
    const [D, extra, libro, tempi] = await Promise.all([A.completa(leggi, d), ...['extra', 'libro', 'tempi'].map(f => leggi(`${d}/${f}.json`))]), F = { D, extra, libro, tempi, regole: cat.regole }, strada = O.strade(D, tempi).min, piedi = S.senzaAuto(D);
    for (const x of D.routes) for (const variante of [undefined, ...(x.variants || []).map(v => v.id)]) for (const [i, mese] of x.months.entries()) for (const voli of [undefined, ...(i % 3 ? [] : [['10:15', '18:40']])]) {
      const start = `2027-${String(mese).padStart(2, '0')}-${10 + i % 7}`, rientro = O.piu(start, x.days.length - 1); let t;
      try { t = C.componi('p', V.pulito({ dest: d, route: x.id, start, variante, r: { mese, giorni: x.days.length, budget: 2, clima: 1, selvaggio: 3, fatica: 5 }, ...(voli ? { voli: { arrivo: `${start}T${voli[0]}`, rientro: `${rientro}T${voli[1]}` } } : {}) }), F); } catch (e) { rotti++; continue; }
      tutti.add(x.id); peso = Math.max(peso, JSON.stringify(t.days.map(g => g.passi.v)).length);
      const dentro = t.days.flatMap(g => g.stops.map(s => D.blocks[s.id]).filter(Boolean)), fatica = Math.max(1, ...dentro.filter(b => !b.optional).map(b => b.difficulty));
      t.days.forEach((g, i) => {
        const P = JSON.parse(JSON.stringify(g.passi)), tappe = g.stops, M = minuti(tappe), W = Z.scritte(P, M); giorni++;
        for (let da = i ? -1 : 0; da < tappe.length; da++) for (const prima of [0, 30, 60]) {
          const fine = da < 0 ? 540 : W.N[da] == null ? 600 : W.N[da] + P.s[da].d, t0 = fine - (da < 0 ? prima : Math.min(prima, P.s[da].d / 2)), r = T.proposte({ P, M, da, t: t0 }), dove = `${x.id} ${start} g${i + 1} dopo ${da} alle ${Z.ora(t0)}`;
          const rotte = [...Object.values(T.detto(r, tappe)), ...r.posti.flatMap(x => [...T.righe(x, P), x.q.i])].find(p => /undefined|null|NaN|Infinity|\.\.|\?\./.test(p)); if (rotte) segna('parole rotte', dove + ' ' + rotte);
          if (r.posti.length > 3) segna('più di tre', dove);
          for (const { q, h, entro, auto } of r.posti) {
            const b = D.blocks[q.id], qui = dove + ' ' + b.id, cielo = O.cielo(D, b.id, g.d), dopo = tappe.findIndex((s, j) => j > da && P.s[j].k !== 'x'), s = tappe[dopo]; proposti++; conQualcosa.add(x.id);
            if (dentro.includes(b) || b.retired) segna('è già nel viaggio', qui); if (!b.months.includes(Number(g.d.slice(5, 7))) || O.chiuso(b, g.d)) segna('quel giorno è chiuso', qui);
            if (b.difficulty > fatica) segna('più faticoso del viaggio', qui); if (b.guide || b.pickup || b.weather || b.book_ahead || b.book_days_before || b.book_opens_days) segna('da prenotare o con il tempo bello', qui);
            if (h < t0 || entro < h + b.duration_h * 60 - 1) segna('non c\'è il tempo per la visita', qui);
            if (!b.open || Array.isArray(b.open) && (h < inMin(b.open[0]) || h > inMin(b.open[1]) + 5) || b.open === 'light' && (h < cielo.alba || entro > cielo.tramonto + 6)) segna('porta chiusa o buio', qui);
            // La strada, dal punto di prima e verso quello dopo, con i minuti nudi di tempi.json
            const punto = j => j < 0 ? null : D.blocks[tappe[j].id]?.id, a = punto(da), z = dopo < 0 ? null : punto(dopo); if (a && (strada(a, b.id) == null || h - t0 < strada(a, b.id) - 1)) segna('la strada per andarci è più corta del vero', qui);
            if (dopo >= 0 && P.s[dopo].k === 'v' && z && entro + strada(b.id, z) + O.salto(D, b.id, z, g.d) + 9 > Math.max(W.N[dopo], 0)) segna('si arriva tardi alla tappa dopo', qui + ' ' + Z.ora(entro) + ' ' + s.n); if (dopo >= 0 && P.s[dopo].k === 'c' && entro + 19 > W.N[dopo]) segna('si perde la corsa', qui);
            if (s?.c === 'volo' && (!voli || entro + strada(b.id, t.days.length - 1 === i && (D.routes.find(y => y.id === x.id).airport_out || x.airport)) + 120 > M[dopo]) && !variante) segna('si perde il volo', qui);
            if (dopo < 0 && entro > Math.max(1260, W.fine) - 10) segna('troppo tardi per l\'albergo', qui); if (!auto && !piedi(b)) segna('senza auto non ci si arriva', qui);
            if (auto && (x.days[i]?.vehicle || x.vehicle) === 'public' && !variante && t.days.length === x.days.length) segna('un\'auto che non c\'è', qui); if (b.cost_eur == null && !/da verificare/.test(q.i)) segna('il prezzo che manca non si dice', qui);
          }
        }
      });
    }
  }
  prova(`${proposti} proposte in ${giorni} giornate`, giorni > 5000 && proposti > 500 && rotti < giorni / 50, [giorni, proposti, rotti]);
  for (const k of ['parole rotte', 'più di tre', 'è già nel viaggio', 'quel giorno è chiuso', 'più faticoso del viaggio', 'da prenotare o con il tempo bello', 'non c\'è il tempo per la visita', 'porta chiusa o buio', 'la strada per andarci è più corta del vero', 'si arriva tardi alla tappa dopo', 'si perde la corsa', 'si perde il volo', 'troppo tardi per l\'albergo', 'senza auto non ci si arriva', 'un\'auto che non c\'è', 'il prezzo che manca non si dice']) prova(`Mai "${k}"`, !male[k], [male[k]?.length, ...(male[k] || []).slice(0, 4)]);
  prova('I luoghi vicini non appesantiscono la copia salvata', peso < 80000, peso);
  console.log(`${ok} prove su ${n} superate. Percorsi con almeno una proposta: ${conQualcosa.size} su ${tutti.size}`); process.exitCode = ok === n ? 0 : 1;
})();
