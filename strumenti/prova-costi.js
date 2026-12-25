// Prove del costo al giorno: i conti su prezzi finti facili da rifare a mano, e i km del sommario uguali a quelli dell'app su tutto il catalogo.
// Uso: node strumenti/prova-costi.js, dopo build.ps1
const fs = require('fs'), path = require('path'), A = require('../abbina.js'), C = require('../componi.js'), Costi = require('../costi.js');
const dir = process.env.CATALOGO || path.join(__dirname, '..', 'catalogo'), leggi = async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto))); };

A.carica(leggi).then(async cat => {
  const R = cat.regole.matching, K = R.costs, vicino = cat.regole.limits.local_min, tutte = {};
  // Il sommario lo scrive build.ps1, il catalogo intero lo legge l'app: il conto deve partire dagli stessi numeri
  const diverse = [];
  for (const S of cat.destinazioni) {
    const D = await A.completa(leggi, S.id), tempi = await leggi(S.id + '/tempi.json'); tutte[S.id] = { D, tempi, S };
    for (const s of S.routes) { const x = C.prezza(D.routes.find(q => q.id === s.id), D, tempi, vicino); if (JSON.stringify(x.cost) !== JSON.stringify(s.cost)) diverse.push([s.id, x.cost, s.cost]); }
  }
  prova('km, giorni d\'auto e letti: il sommario e l\'app dicono lo stesso, su ' + cat.destinazioni.flatMap(D => D.routes).length + ' percorsi', !diverse.length, diverse);

  // Prezzi finti e tondi: 4 giorni, 3 notti, 400 km
  const p = eur => ({ eur, checked_at: '2026-12-20' }), D = { dest: { prices: { high: [7, 8], car: p([40, 60]), car_big: p([60, 100]), fuel: p(2), food: { eur: 30, checked_at: '2026-11-05' } } } };
  const giro = { vehicle: 'car', days: [1, 2, 3, 4], cost: { km: 400, car_days: 4, bed: [240, 360], bed_at: '2026-12-01', extra: 24 } };
  const fai = (mese, persone, x = {}, prezzi = {}) => Costi.calcola({ ...giro, ...x }, { dest: { prices: { ...D.dest.prices, ...prezzi } } }, { mese, persone, biglietti: 20 }, K);
  let x = fai(5, 2);   // auto 160 e strada 56 + 24 = 80 in due, letti 240 in due, cibo 120, biglietti 20
  prova('in due, mesi normali: 80 + 40 + 120 + 120 + 20 = 380 a testa', x.persona === 380 && x.tutti === 760 && x.giorno === 95 && !x.alta, x);
  prova('  le parti, al giorno', JSON.stringify(x.parti) === JSON.stringify({ noleggio: 20, strada: 10, letti: 30, cibo: 30, biglietti: 5 }), x.parti);
  prova('  la data è quella del prezzo più vecchio', x.data === '2026-11-05', x.data);
  x = fai(7, 2); prova('a luglio valgono i prezzi alti: 120 + 40 + 180 + 120 + 20 = 480', x.alta && x.persona === 480 && x.giorno === 120, x);
  x = fai(5, 1); prova('da soli auto e camera non si dividono: 160 + 80 + 240 + 120 + 20 = 620', x.persona === 620 && x.tutti === 620 && x.giorno === 155, x);
  x = fai(5, 3); prova('in tre servono due camere: 53 + 27 + 160 + 120 + 20 = 380', x.persona === 380 && x.parti.letti === 40, x);
  x = fai(5, 4); prova('in quattro l\'auto è più grande e consuma di più: 60 + 22 + 120 + 120 + 20 = 342', x.persona === 340 && x.parti.noleggio === 15, x);
  prova('da sei a dodici si prendono più auto', JSON.stringify([5, 6, 7, 10, 11, 12].map(n => Object.values(Costi.auto(giro, n, K)))) === JSON.stringify([[1, 'big'], [2, 'car'], [2, 'big'], [2, 'big'], [3, 'big'], [3, 'big']]), [5, 6, 7, 10, 11, 12].map(n => Costi.auto(giro, n, K)));
  const costa = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => fai(5, n).tutti); prova('più si è, più si spende in tutto', costa.every((v, i) => !i || v > costa[i - 1]), costa);

  prova('manca una parte: niente numero', [{ fuel: undefined }, { food: undefined }, { car: undefined }].every(m => fai(5, 2, {}, m) === null) && [{ ...giro.cost, bed: undefined }, { ...giro.cost, extra: undefined }].every(cost => fai(5, 2, { cost }) === null), 'un costo senza una parte');
  prova('  l\'auto grande serve solo da quattro in su', fai(5, 3, {}, { car_big: undefined }) && fai(5, 4, {}, { car_big: undefined }) === null);
  prova('con guida o autista non si calcola', fai(5, 2, { vehicle: 'guided' }) === null);
  const senza = { vehicle: 'public', cost: { km: 0, car_days: 0, bed: [240, 360], bed_at: '2026-12-01' } };
  x = fai(5, 2, senza, { local: p(5) }); prova('senza auto: letti 120, cibo 120, città 20, biglietti 20 = 280', x?.persona === 280 && x.parti.noleggio === 0 && fai(5, 2, senza) === null, x);
  prova('4x4: ha il suo prezzo e consuma di più', fai(5, 2, { vehicle: '4x4' }) === null && fai(5, 2, { vehicle: '4x4' }, { car_4x4: p(100) }).esatto * 4 === 200 + 52 + 120 + 120 + 20, fai(5, 2, { vehicle: '4x4' }, { car_4x4: p(100) }));

  // Dentro le proposte: lo stesso viaggio con prezzi finti, con il prezzo che cambia la fascia
  const base = { mese: 7, giorni: 8, budget: 2, clima: 2, selvaggio: 3, fatica: 3 }, finto = f => { const S = structuredClone(cat.destinazioni.find(d => d.id === 'albania-sud')); S.routes = S.routes.filter(r => r.id === 'al-canyon-riviera'); const r = S.routes[0]; S.dest.prices = D.dest.prices; Object.assign(r.cost, { bed: [1000 * f, 1000 * f], bed_at: '2026-12-01', extra: 0 }); return { ...cat, destinazioni: [S] }; };
  const [a] = A.proponi(finto(1), base), [b] = A.proponi(finto(3), base);
  prova('nelle proposte vale il costo calcolato, non quello scritto', a?.alGiorno === a?.costo?.giorno && a.alGiorno !== a.route.budget_day_eur && a.dBudget < 0 && b?.dBudget === 0, [a?.alGiorno, b?.alGiorno]);
  prova('  e chi ha un budget basso non vede un viaggio troppo caro', !A.proponi(finto(3), { ...base, budget: 0 }).length);
  // Al limite. costa(n, manca): lo stesso viaggio da n euro al giorno esatti, con o senza una visita di cui manca il prezzo
  const [limite] = R.budget_day_eur, costa1 = (n, manca) => { const c = finto(0), S = c.destinazioni[0], r = S.routes[0], T = Object.values(S.blocks), b = S.blocks[r.days.flatMap(g => g.stops).find(s => s.block).block]; if (manca) b.cost_eur = null; else b.cost_eur ??= 0;
    for (const q of [...T, ...Object.values(S.links)]) if (q !== b) q.cost_eur ??= 0; r.cost.bed = [0, 0]; const zero = A.proponi(c, base)[0].costo.esatto; r.cost.bed = [0, 1].map(() => (n - zero) * r.days.length * 2); return c; };   // una camera in due: la metà a testa
  const al = (n, manca, budget = 0) => A.proponi(costa1(n, manca), { ...base, budget })[0], sopra = o => o && o.dBudget > 0;
  prova('  il viaggio finto costa davvero quanto si dice', Math.abs(al(77.3).costo.esatto - 77.3) < .01 && al(77.3).alGiorno === 75, al(77.3)?.costo);
  prova('al limite del budget: se c\'è tutto vale il numero che si legge', !sopra(al(limite)) && !sopra(al(limite + 2)) && sopra(al(limite + 3)), [0, 2, 3].map(q => al(limite + q)?.dBudget));
  prova('  se manca un prezzo vale quello esatto, e al limite si è già oltre', !sopra(al(limite - .5, true)) && sopra(al(limite, true)) && sopra(al(limite + 2, true)) && al(limite + 2, true).alGiorno === limite, [-.5, 0, 2].map(q => al(limite + q, true)?.dBudget));
  prova('  pochi euro oltre non tolgono il viaggio: vale di meno, ma non sparisce dove prima c\'era', [[.5, false], [2, true], [5, false]].every(([q, m]) => { for (const selvaggio of [1, 3, 5]) for (const giorni of [7, 8, 9]) { const r = { ...base, budget: 0, selvaggio, giorni }; if (A.proponi(costa1(limite - 5, false), r).length && !A.proponi(costa1(limite + q, m), r).length) return false; } return true; }) && al(limite + 2, true).punti < al(limite - 5).punti);
  const tanti = [40, 63.9, 77.3, 101, 152.6].flatMap(n => { const c = al(n, false, 1)?.costo || al(n, false, 0)?.costo; return c ? [c] : []; });
  prova('il giorno per i giorni fa il totale, come si leggono', tanti.length > 3 && tanti.every(c => c.persona === c.giorno * finto(1).destinazioni[0].routes[0].days.length && c.tutti === c.persona * c.persone && c.giorno % 5 === 0), tanti);
  const [y] = A.proponi(cat, { ...base, budget: 0 }).filter(o => o.id === 'al-canyon-riviera');
  prova('senza le parti resta il numero scritto nel percorso', !y || y.costo || y.alGiorno === y.route.budget_day_eur, y?.alGiorno);

  console.log(`${ok} prove su ${ok + ko} superate`);
  process.exit(ko ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
