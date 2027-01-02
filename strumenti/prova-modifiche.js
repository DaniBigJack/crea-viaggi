// Prove di «Cambia qualcosa» (modifiche.js): ogni cambio proposto deve essere un viaggio vero. Uso: node strumenti/prova-modifiche.js [tutto] (dopo build.ps1)
// Si cerca su ogni percorso, con ogni desiderio, in un mese (con "tutto": in ogni suo mese). Quello che esce si ricontrolla da capo, senza fidarsi di modifiche.js: si apre con componi.js come un viaggio creato, si rifanno i conti e si rileggono i testi.
// Le destinazioni si dividono fra più processi: su questi conti il tempo è quasi tutto calcolo
const fs = require('fs'), os = require('os'), path = require('path'), { fork } = require('child_process');
const Voli = require('../voli.js'), A = require('../abbina.js'), C = require('../componi.js'), V = require('../viaggi.js'), S = require('../salvati.js'), Sc = require('../scambi.js'), K = require('../controlla.js'), M = require('../modifiche.js');
const dir = path.join(__dirname, '..', 'catalogo'), leggi = async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const due = n => String(n).padStart(2, '0'), luoghi = r => r.days.flatMap(d => d.stops.map(s => s.block).filter(Boolean));

const ALL_APERTO = 'cascata lago sorgente fiume cammino trekking escursione montagna natura panorama canyon gola vulcano ghiacciaio geotermia costa mare spiaggia scogliera faro animali fauna'.split(' ');

async function apri(id, cat) {
  const [D0, extra, libro, tempi] = await Promise.all([A.completa(leggi, id), ...['extra', 'libro', 'tempi'].map(f => leggi(`${id}/${f}.json`))]), prezza = x => C.prezza(x, D0, tempi, cat.regole.limits.local_min);
  // Come nell'anteprima (crea.js): i percorsi con il loro costo. Un viaggio creato invece li prende com'è scritto il catalogo (scritta)
  const D = { ...D0, routes: D0.routes.map(prezza) }, vie = D.routes.filter(x => !x.retired).flatMap(x => [{ route: x, via: '' }, ...(x.variants || []).map(w => ({ route: prezza(A.variante(x, D, w.id)), via: w.id }))]);
  return { D, scritta: D0, extra, libro, tempi, vie };
}

// Un viaggio cambiato, riguardato da capo. Restituisce quello che non va
function guai(q, P, { route, via, r, k, cat, ora, chiesti = [] }) {
  const { D, scritta, extra, libro, tempi } = P, no = [], days = q.route.days, prima = new Set(luoghi(route)), dopo = luoghi(q.route), regole = cat.regole;
  if (new Set(dopo).size !== dopo.length) no.push('un luogo due volte');
  // Il piano B del primo giorno può perdere una frase, se parlava del secondo: il resto no
  const bordo = L => JSON.stringify([L[0], L.at(-1)].map(d => [d.title, d.base, d.stops]));
  if (bordo(days) !== bordo(route.days) || route.days[0].plan_b?.includes('si parte la mattina dopo') && !days[0].plan_b?.includes('si parte la mattina dopo') || q.route.airport !== route.airport || q.route.airport_out !== route.airport_out) no.push('toccati il primo o l\'ultimo giorno');
  route.days.forEach(d => { if (d.keep && !days.some(x => x.title === d.title)) no.push('tolto un giorno che resta sempre: ' + d.title); });
  if (!q.route.months.includes(r.mese) || q.route.months.some(m => !route.months.includes(m))) no.push('mesi');
  if (K.controlla(q.route, D, tempi, regole.limits, [r.mese]).errori.length) no.push('controlla');
  // Il desiderio, rifacendo i conti
  const G = x => C.guida(A.adatta(x, D, r, regole.matching, true).days, x, D, tempi, regole.limits.local_min).filter(g => ['car', '4x4', 'guided'].includes(g.modo)).reduce((s, g) => s + g.h, 0), di = L => L.filter(b => !D.blocks[b].optional && (k === 'citta' ? ['paesi', 'storia'] : [k]).some(g => Sc.GUSTI[g][1].includes(D.blocks[b].category))).length;
  const aperta = L => L.filter(b => !D.blocks[b].optional && ['natura', 'mare', 'cammini', 'animali'].some(g => Sc.GUSTI[g][1].includes(D.blocks[b].category))).length;
  const letti = L => L.filter((d, i) => i && d.base && d.base !== L[i - 1].base).length, aBordo = L => L.flatMap(d => d.stops).filter(s => D.links[s.link]?.overnight).length, precisi = L => L.filter(b => !D.blocks[b].optional && A.piace(D.blocks[b], k)).length;
  const tutto = x => x.o.costo.esatto * x.route.days.length, buono = { guida: () => G(route) - G(q.route) >= .4, costo: () => tutto(ora) - tutto(q) >= 20 && q.o.senzaPrezzo.every(b => prima.has(b.id)), piu: () => days.length === route.days.length + 1, meno: () => days.length === route.days.length - 1, vedere: () => chiesti.every(b => dopo.includes(b)), via: () => true, alberghi: () => letti(days) < letti(route.days) && days.length === route.days.length, notte: () => aBordo(days) < aBordo(route.days) }[k] || (k in M.LARGO ? () => precisi(dopo) > precisi([...prima]) : null) || (() => di(dopo) > di([...prima]) && (k !== 'natura' || aperta(dopo) >= aperta([...prima])));
  if (!buono()) no.push('non dà quello che si voleva');
  // Le giornate nuove: si rifanno gli orari, uno per uno. Prima la strada o la corsa, poi la visita, e chi ha un orario si trova aperto
  const T = (a, z) => a === z ? 0 : tempi.min[tempi.points.indexOf(a)][tempi.points.indexOf(z)], min = s => +s.slice(0, 2) * 60 + +s.slice(3), piedi = Sc.senzaAuto(D), gia = new Set(luoghi({ days: route.days.filter(d => K.modo(d, route) === 'public') }));
  // A piedi non si va in auto: i minuti di tempi.json sono in auto, e qui la strada a piedi si rifà dalla mappa. Vicini = a non più di mezz'ora di cammino (1,6 km in linea d'aria, se la strada non gira al largo, o 2 km di strada), o un tratto che un viaggio scritto fa già senza auto e senza corse
  const dove0 = x => (D.blocks[x] || D.bases[x] || D.dest.hubs?.find(h => h.id === x) || D.dest.airports?.find(h => h.code === x)).ll, linea = (a, z) => { const [[p, q], [s, u]] = [dove0(a), dove0(z)], g = Math.PI / 180, h = Math.sin((s - p) * g / 2) ** 2 + Math.cos(p * g) * Math.cos(s * g) * Math.sin((u - q) * g / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
  const aDuePassi = (a, z) => { const x = linea(a, z), km = tempi.km[tempi.points.indexOf(a)][tempi.points.indexOf(z)]; return T(a, z) <= 15 && (x <= 1.61 && (x <= 1 || km <= 3 * x) || km <= 2 && x <= 2.25); };
  const fatti = P.fatti ||= new Set(D.routes.flatMap(x => [x, ...(x.variants || [])]).flatMap(x => (x.days || []).flatMap((d, i, L) => { if (!i || i === L.length - 1 || K.modo(d, x) !== 'public') return []; const Q = [L[i - 1].base, ...d.stops.flatMap(s => { const l = D.links[s.link]; return l ? s.back ? [l.to, '|', l.from] : [l.from, '|', l.to] : [s.block, s.block]; }), d.base]; return Q.slice(1).map((z, j) => Q[j] + '>' + z); })));
  const cammino = x => !!D.blocks[x]?.walk, scritto = (a, z) => fatti.has(a + '>' + z) || !cammino(a) && !cammino(z) && fatti.has(z + '>' + a), accanto = (a, z) => T(a, z) != null && T(a, z) <= 15 && (aDuePassi(a, z) || fatti.has(a + '>' + z) || fatti.has(z + '>' + a)), siSa = x => !!D.blocks[x] && piedi(D.blocks[x]);
  days.forEach((d, i) => { if (!d.nuova) return; const prima = days[i - 1].base, senza = K.modo(d, q.route) === 'public', dorme = b => D.blocks[b]?.base || b; let ora = d.stops[0].link ? 450 : 510, dove = prima, perse = null;   // non si parte prima delle 8 e mezza, o delle 7 e mezza per una corsa
    const va = (z, at, che) => { const b = D.blocks[z], preso = b?.pickup && b.base === dove || D.blocks[dove]?.pickup && D.blocks[dove].base === z, letto = dorme(dove);
      // Fra due posti dello stesso paese troppo lontani per andarci a piedi si ripassa dal paese: il tempo è quello delle due strade
      const passa = senza && !preso && !D.links[che] && dove !== z && !aDuePassi(dove, z) && !scritto(dove, z) && dove !== letto && z !== letto && letto === dorme(z), minuti = (a, y) => a === y ? 0 : Math.max(T(a, y), aDuePassi(a, y) ? linea(a, y) / 4.5 * 60 : 0);
      const strada = preso ? 0 : !senza ? T(dove, z) : passa ? minuti(dove, letto) + minuti(letto, z) : minuti(dove, z); if (at != null && at < ora + strada) no.push(`giorno ${i + 1}: ${che} alle ${at} minuti, ma non prima di ${ora + strada}`);
      const daQui = (x, l) => x === l || aDuePassi(x, l) || siSa(x) && dorme(x) === l && T(x, l) <= regole.limits.local_min;
      if (senza && !preso && dove !== z && !aDuePassi(dove, z) && !(scritto(dove, z) && T(dove, z) <= regole.limits.local_min) && !(letto === dorme(z) && daQui(dove, letto) && daQui(z, letto))) no.push(`giorno ${i + 1}: senza auto da ${dove} a ${z}, ${T(dove, z)} minuti in auto e ${linea(dove, z).toFixed(1)} km, senza una corsa`);
      // Se una corsa fa quasi tutta la strada, da due passi a due passi, quella strada non si dà per fatta a piedi: la miniera di Wieliczka è a 13 km da Cracovia
      if (senza && !preso && !D.links[che] && T(dove, z) > 15 && Object.values(D.links).some(l => l.months.includes(r.mese) && !l.overnight && l.hours > 0 && [[l.from, l.to], ...(l.both_ways ? [[l.to, l.from]] : [])].some(([a, y]) => (dove === a || accanto(dove, a)) && (y === z || accanto(y, z)) && T(dove, a) + T(y, z) < T(dove, z)))) no.push(`giorno ${i + 1}: da ${dove} a ${z}, ${T(dove, z)} minuti in auto, senza prendere la corsa che c'è`);
      // Le isole, scritte a mano: in auto non ci si va, e non se ne esce
      const isola = x => ['san-sebastian hermigua valle-gran-rey', 'drake', 'tortuguero', 'vestmannaeyjar', 'holbox'].findIndex(L => L.split(' ').includes(dorme(x))); if (!senza && isola(dove) !== isola(z)) no.push(`giorno ${i + 1}: in auto da ${dove} a ${z}, e c'è il mare`); dove = z; };
    for (const s of d.stops) { const at = min(s.at);
      if (s.link) { const l = D.links[s.link], [a, z] = s.back ? [l.to, l.from] : [l.from, l.to], fra = s.back ? l.runs_back : l.runs; if (perse != null && T(perse, a) != null && T(perse, a) <= 15) no.push(`giorno ${i + 1}: una corsa che non serve prima di ${s.link}, che parte da lì`); perse = dove; va(a, at, s.link); ora = at + l.hours * 60; dove = z;
        if (!(fra && l.every_min <= 60 && at >= min(fra[0]) && at <= min(fra[1])) && !D.routes.some(x => x.days.some(g => g.stops.some(y => y.link === s.link && !!y.back === !!s.back && y.at === s.at)))) no.push(`giorno ${i + 1}: l'ora ${s.at} di ${s.link} non è scritta da nessuna parte`);
        if (s.back && !l.both_ways || !l.months.includes(r.mese) || l.overnight || l.weather && d.base !== prima) no.push(`giorno ${i + 1}: ${s.link} non si può prendere così`); if (!senza) no.push('una corsa in un giorno in auto: ' + s.link); continue; }
      perse = null; const b = D.blocks[s.block]; va(b.id, at, b.id); if (Array.isArray(b.open) && (at < min(b.open[0]) || at > min(b.open[1]))) no.push(`giorno ${i + 1}: ${b.id} chiuso alle ${s.at}`); if (b.open === 'dark' && at < 1020) no.push(`${b.id} di giorno`); if (!b.open && b.cost_eur > 0 && at < 540 && !D.routes.some(x => x.days.some(g => g.stops.some(y => y.block === b.id && y.at && min(y.at) <= at)))) no.push(`giorno ${i + 1}: ${b.id} alle ${s.at}, e a che ora apre non si sa`); ora = at + (b.duration_h || 0) * 60;
      if (senza && !b.pickup && (b.car_free === false || !b.car_free && !piedi(b) && !gia.has(b.id))) no.push(`giorno ${i + 1}: ${b.id} senza auto non si sa come si raggiunge`); }
    va(d.base, null, 'il letto'); if (luoghi({ days: [d] }).length > regole.limits.stops_day || !d.title || d.over_limit) no.push('giornata nuova: ' + d.title); });
  // Una visita messa dall'app che vuole la luce finisce prima del tramonto di metà mese, e mai più di mezz'ora dopo quello del giorno in cui fa buio prima. Anche dove il catalogo non dice l'ora, se è all'aperto e nessuno dice di andarci la sera
  days.forEach((d, i) => { const messe = d.nuova ? luoghi({ days: [d] }) : (M.leggi(q.ricetta)[i].si || []).map(x => x[0]);
    for (const s of d.stops) { const b = D.blocks[s.block]; if (!b || !messe.includes(b.id) || !(b.open === 'light' || !b.open && ALL_APERTO.includes(b.category) && !b.pickup && !/sera|notte|tramonto/i.test(b.text))) continue;
      const cala = g => { const x = b.ll, y = Voli.fuso(D, b.id); return Voli.sole(y ? { timezone: y } : D.dest, `2027-${due(r.mese)}-${due(g)}`, x).tramonto; }, fine = min(s.at) + b.duration_h * 60, T = [1, 15, new Date(Date.UTC(2027, r.mese, 0)).getUTCDate()].map(cala);
      if (fine > T[1] + 1 || fine > Math.min(...T) + 31) no.push(`giorno ${i + 1}: ${b.id} fino alle ${Voli.ora(fine)}, e il sole tramonta alle ${Voli.ora(T[1])}`); } });
  // La ricetta: si riscrive uguale, passa dal database, dal link e dal cuore
  const v = { dest: D.id, route: route.id, start: `2027-${due(r.mese)}-10`, r, ...(via ? { variante: via } : {}), modifiche: q.ricetta }, pulito = V.pulito(v), codice = S.codice({ id: route.id, r, via, m: q.ricetta });
  if (M.scrivi(M.leggi(q.ricetta)) !== q.ricetta || pulito?.modifiche !== q.ricetta || S.leggi(codice)?.m !== q.ricetta) no.push('ricetta');
  const x = M.valida(route, D, r, tempi, regole, q.ricetta); if (!x || JSON.stringify(luoghi(x.route)) !== JSON.stringify(dopo)) no.push('riaperto dal link non è lo stesso');
  // Il viaggio creato
  let t; try { t = C.componi('prova', pulito, { D: scritta, extra, libro, tempi, regole }); } catch (e) { return [...no, 'non si apre: ' + e.message]; }
  const rivisto = C.componi('prova', { ...pulito, modifiche: undefined, start: v.start }, { D: scritta, extra, libro, tempi, regole }).rivedere || [];
  if (t.days.length !== days.length || t.rivedere?.some(f => !rivisto.includes(f))) no.push('da rivedere: ' + t.rivedere);
  if (/undefined|NaN|\[object/.test(JSON.stringify(t))) no.push('testo rotto');
  if (t.titolo !== undefined && t.titolo !== q.route.name) no.push('nome');
  if (!Object.hasOwn(D.photos, q.route.photo)) no.push('copertina');
  if (!q.route.text.includes(`«${route.name}»`) || !q.route.text.includes(`${days.length} giorni`)) no.push('racconto');
  if (q.route.budget_day_eur || q.route.budget_note || q.route.tested) no.push('dice cose dell\'altro viaggio');
  // I testi che parlano di altri giorni: chi non ha più lo stesso giorno accanto non può nominarlo
  const L = M.leggi(q.ricetta), via2 = x => x.r ? A.variante(D.routes.find(y => y.id === x.r), D, x.v) : route;
  days.forEach((d, i) => {
    const a = L[i], F = via2(a), lato = p => { const y = L[i + p]; return !!y && !y.no && !y.si && y.r === a.r && y.v === a.v && y.g === a.g + p || !y && !F.days[a.g + p]; }, testo = [d.title, d.plan_b, d.over_limit].filter(Boolean).join(' ');
    if (!lato(-1) && /(^|[^\p{L}])(ieri|scambi\p{L}* con il giorno prima)/iu.test(testo)) no.push(`giorno ${i + 1} parla di ieri: ${testo}`);
    if (!lato(1) && !(!i && !/domani|sera dopo/i.test(testo)) && /(^|[^\p{L}])(domani|dopodomani|(il|al) giorno dopo|la mattina dopo)($|[^\p{L}])/iu.test(testo)) no.push(`giorno ${i + 1} parla di domani: ${testo}`);
    if (a.r && /(^|[^\p{L}])(ultim[oaie]|prim[oaie]) (giorn|sera|notte|mattin)/iu.test(d.title)) no.push('titolo: ' + d.title);
    const con = /scambi\p{L}*[^.]*? con (?:quell[ao] d|il giorno d)([^.,;]+)/iu.exec(d.plan_b || ''); if (con) { const N = Object.values(D.blocks).filter(b => Sc.nomina(con[1], b)); if (N.length && !N.some(b => dopo.includes(b.id))) no.push(`giorno ${i + 1} scambia con un giorno che non c'è: ${con[0]}`); }
    if (d.stops.some(s => (D.blocks[s.block] || D.links[s.link]).weather) && !d.plan_b) no.push(`giorno ${i + 1} senza piano B`);
  });
  return no;
}

async function figlio() {
  const cat = await A.carica(leggi), regole = cat.regole;
  process.on('message', async ({ id, tutto }) => {
    const P = await apri(id, cat), { D, tempi } = P, E = { id, n: {}, guai: [], cercati: 0, vuoti: [], altri: 0, lento: 0, posti: [0, 0], lista: [0, 0], senza: {}, corse: 0, notti: 0 };
    for (const [i, { route, via }] of P.vie.entries()) {
      const com = JSON.stringify(route), base = A.risposte(route, D, regole.matching), mesi = tutto ? route.months : [route.months[i % route.months.length]];
      for (const mese of mesi) {
        const r = { ...base, mese }, { ora } = M.cerca(route, D, r, tempi, regole, '', { voglie: [] }), nome = `${route.id}${via && ':' + via} ${mese}`; if (!ora) { E.vuoti.push(nome); continue; }
        // Togliere un posto: nelle proposte non c'è più, e il viaggio si riapre dal suo link
        { const c = luoghi(ora.route), b = c[i % c.length]; if (b) { const x = M.cerca(route, D, r, tempi, regole, '', { voglie: [], via: [b] }), n = E.n.via ||= [0, 0]; n[0]++; if (x.proposte.length) n[1]++; for (const q of x.proposte) { if (luoghi(q.route).includes(b)) E.guai.push([nome, 'via', b, 'c\'è ancora']); for (const g of guai(q, P, { route, via, r, k: 'via', cat, ora })) E.guai.push([nome, 'via', q.ricetta, g]); } } }
        for (const k of [...M.voglie(ora, D), ...M.precise(D)]) {
          const t0 = performance.now(), x = M.cerca(route, D, r, tempi, regole, '', { voglie: [k] }); E.lento = Math.max(E.lento, performance.now() - t0); E.cercati++;
          const n = E.n[k] ||= [0, 0]; n[0]++; if (x.proposte.length) n[1]++;
          if (x.proposte.length > 3 || new Set(x.proposte.map(q => luoghi(q.route).sort().join())).size !== x.proposte.length) E.guai.push([nome, k, 'proposte uguali']);
          for (const q of x.proposte) for (const g of guai(q, P, { route, via, r, k, cat, ora })) E.guai.push([nome, k, q.ricetta, g]);
          // "Tieni": quello che si vuole tenere resta, o si dice che non si può
          const [q] = x.proposte, perso = q && M.differenze(ora, q).via[0]; if (perso) for (const y of M.cerca(route, D, r, tempi, regole, '', { voglie: [k], tieni: [perso.id] }).proposte) if (!luoghi(y.route).includes(perso.id)) E.guai.push([nome, k, 'tolto quello da tenere']);
          // Un secondo cambio, sopra il primo
          if (q && k === 'meno') for (const y of M.cerca(route, D, r, tempi, regole, q.ricetta, { voglie: ['piu'] }).proposte) { if (y.route.days.length !== route.days.length) E.guai.push([nome, 'due cambi', y.ricetta]); try { C.componi('prova', V.pulito({ dest: id, route: route.id, start: `2027-${due(mese)}-10`, r, ...(via ? { variante: via } : {}), modifiche: y.ricetta }), { ...P, D: P.scritta, regole }); } catch (e) { E.guai.push([nome, 'due cambi', y.ricetta, e.message]); } }
          if (!x.proposte.length) for (const y of M.altri(route, D, r, tempi, regole, ora, { voglie: [k] })) { E.altri++; if (y.route.id === route.id || y.route.retired || !y.route.months.includes(mese) || !(M.VOGLIE[k][1](ora, y) > 0)) E.guai.push([nome, k, 'altro viaggio', y.route.id]); }
        }
      }
      // Un posto che si vuole vedere: quattro per percorso, e poi due insieme
      { const r = { ...base, mese: mesi[0] }, { ora } = M.cerca(route, D, r, tempi, regole, '', { voglie: [] }), L = ora ? M.chiedibili(ora, D, r) : [], scelti = L.filter((_, j) => j % Math.ceil(L.length / 4) === i % Math.ceil(L.length / 4)), nome = `${route.id}${via && ':' + via} ${r.mese}`, riusciti = [];
        const va = (chiesti, tieni = []) => { const t0 = performance.now(), x = M.aggiungi(route, D, r, tempi, regole, '', { vedere: chiesti, tieni }); E.lento = Math.max(E.lento, performance.now() - t0); for (const q of x.proposte) { for (const g of guai(q, P, { route, via, r, k: 'vedere', cat, ora, chiesti: chiesti.filter(b => !x.senza.some(y => y.b === b)) })) E.guai.push([nome, 'vedere ' + chiesti, q.ricetta, g]); if (tieni.some(b => !luoghi(q.route).includes(b))) E.guai.push([nome, 'tolto quello da tenere', q.ricetta]); } return x; };
        // La lista di cambia.js li prova tutti di fila e a pezzi, tenendo i conti già fatti: ognuno deve avere la stessa risposta che ha da solo, in un viaggio aperto adesso
        const ricette = x => x.proposte.map(q => q.ricetta).join(' '), fila = new Map(L.map(b => { const g = M.aPezzi(route, D, r, tempi, regole, '', { vedere: [b.id] }); for (;;) { const { done, value } = g.next(); if (done) return [b.id, ricette(value)]; } })); E.lista[0] += L.length; E.lista[1] += [...fila.values()].filter(Boolean).length;
        for (const b of scelti) if (ricette(M.aggiungi({ ...route }, D, r, tempi, regole, '', { vedere: [b.id] })) !== fila.get(b.id)) E.guai.push([nome, 'vedere ' + b.id, 'in fila con gli altri la risposta è un\'altra']);
        for (const b of scelti) { const x = va([b.id]), q = x.proposte[0]; E.posti[0]++; if (q) { E.posti[1]++; const letti = y => y.route.days.map(d => d.base).filter((b, i, L) => b !== L[i - 1]).join(); if (q.route.days.some(d => d.nuova && d.stops.some(s => s.link))) E.corse++; if (letti(q) !== letti(ora)) E.notti++; riusciti.push(b.id); const perso = M.differenze(ora, q).via[0]; if (perso) va([b.id], [perso.id]); } else { const che = x.senza[0]?.che; E.senza[che] = (E.senza[che] || 0) + 1; } }
        if (riusciti.length > 1) va(riusciti.slice(0, 2)); }
      if (JSON.stringify(route) !== com) E.guai.push([route.id, 'il percorso scritto è cambiato']);
    }
    process.send(E);
  });
  process.send('pronto');
}

const min0 = s => +s.slice(0, 2) * 60 + +s.slice(3);
async function padre() {
  let ok = 0, ko = 0;
  const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 1500))); };
  const cat = await A.carica(leggi), regole = cat.regole, P = await apri('croazia', cat), { D, tempi } = P, { route } = P.vie[0], r = { ...A.risposte(route, D, regole.matching), mese: route.months[0] }, N = route.days.length;
  prova('acceso o spento in config.js', /^window\.MODIFICHE = (true|false);$/m.test(fs.readFileSync(path.join(__dirname, '..', 'config.js'), 'utf8')));

  // Un viaggio già creato si apre sempre, e se i suoi giorni non si leggono più lo dice
  { const y = M.cambiato(route, D, { modifiche: 'g1-99', r }, tempi, regole), z = M.cambiato(route, D, { r }, tempi, regole); prova('una ricetta che non si legge: il viaggio com\'era, e si dice', y.route === route && y.rivedere.length === 1 && z.route === route && !z.rivedere.length, y.rivedere); }

  // La ricetta
  const buone = ['g1-8', 'g1-2~hr-laghi--g4~g5-8', 'g1~hr-laghi--da-spalato--g2-3~g4--no--hr-luogo~g5--si--hr-altro--0930~g6', 'g1--no--a--no--b--si--c-d--1615', 'g1~g2--no--a--si--bus--0930--si--b--1100--ri--bus--1730~g3'];
  prova('una ricetta si legge e si riscrive uguale', buone.every(x => M.scrivi(M.leggi(x)) === x), buone.map(x => M.leggi(x) && M.scrivi(M.leggi(x))));
  const storte = ['', 'x', 'g0', 'g3-1', 'g1--no', 'g1--si--a', 'g1--si--a--9999', 'g1--ri--a', 'g1--ro--a--0930', 'g1-2--no--a', 'g1~', '~g1', 'g1~~g2', 'a--b--c--g1', 'g1<b>', 'G1', 'g1 ', 'g1-99', 'g1--forse--a', 'g1.g2', null, 5, {}, 'g1~'.repeat(200) + 'g2'];
  prova('una ricetta scritta male non si legge', storte.every(x => M.leggi(x) === null), storte.filter(x => M.leggi(x)));
  const v = { dest: 'croazia', route: route.id, start: `2027-${due(r.mese)}-10`, r };
  prova('  e nel viaggio non entra', storte.filter(x => x !== 'x' && !/^g|^a/.test(String(x))).every(x => !('modifiche' in V.pulito({ ...v, modifiche: x }))) && !('scambi' in V.pulito({ ...v, modifiche: 'g1-8', scambi: 'g2-a-b' })));
  const rotte = [`g1-${N - 1}`, `g2-${N}`, `g1-${N}~g1`, `g1~non-esiste--g2~g3-${N}`, `g1~${route.id}--g77~g3-${N}`, `g1-2~g2-${N}`, `g1~g${N}`];
  prova('una ricetta con giorni che non ci sono, ripetuti o senza arrivo e rientro non vale', rotte.every(x => M.valida(route, D, r, tempi, regole, x) === null), rotte.filter(x => M.valida(route, D, r, tempi, regole, x)));
  const chiede = x => { try { return C.componi('p', { ...v, modifiche: x }, { ...P, D: P.scritta, regole }); } catch (e) { return e.message; } };
  prova('un viaggio creato con un giorno sparito dal catalogo lo dice, e si usa la copia sul telefono', [`g1~non-esiste--g2~g3-${N}`, `g1~${route.id}--g77~g3-${N}`].every(x => /non trovat/.test(chiede(x))), chiede(`g1~non-esiste--g2~g3-${N}`));

  // Il viaggio com'è scritto
  const intero = C.componi('p', v, { ...P, D: P.scritta, regole }), rifatto = chiede(`g1-${N}`), senza = x => JSON.stringify({ ...x, titolo: 0, nome: 0, testo: 0 });
  prova('rimesso com\'era, il programma è identico', JSON.stringify(intero.days) === JSON.stringify(rifatto.days) && JSON.stringify(M.rifai(route, D, M.diPartenza(route)).route.days) === JSON.stringify(route.days), senza(rifatto).slice(0, 200));
  // Il catalogo cambia dopo: un luogo tolto da un giorno preso altrove, un letto spostato. Il viaggio si apre e dice quale giorno riguardare
  const P2 = await apri('norvegia-occidentale', cat); let y, suo; for (const x of P2.vie) if (!y) { suo = { ...A.risposte(x.route, P2.D, regole.matching), mese: x.route.months[0] }; if (!x.via && (y = M.cerca(x.route, P2.D, suo, P2.tempi, regole, '', { voglie: ['piu'] }).proposte.find(q => M.leggi(q.ricetta).some(z => z.r && !z.no)))) suo = { dest: P2.D.id, route: x.route.id, start: `2027-${due(suo.mese)}-10`, r: suo }; }
  const copia = JSON.parse(JSON.stringify(P2.scritta)), g = y && M.leggi(y.ricetta).findIndex(x => x.r), da = y && M.leggi(y.ricetta)[g];
  if (y) { const { tempi } = P2, F = copia.routes.find(x => x.id === da.r), altroLetto = Object.keys(copia.bases).find(b => b !== F.days[da.g].base && !(tempi.min[tempi.points.indexOf(b)][tempi.points.indexOf(F.days[da.g].base)] < 300)); F.days[da.g].base = altroLetto || Object.keys(copia.bases).find(b => b !== F.days[da.g].base); F.days[da.g].drive_h = 9; delete F.days[da.g].over_limit; }
  const t = y && C.componi('p', { ...suo, modifiche: y.ricetta }, { ...P2, D: copia, regole });
  prova('se nel catalogo un giorno cambia, il viaggio si apre e dice quale riguardare', !!y && t.days.length === y.route.days.length && t.rivedere?.some(f => f.startsWith(`Il giorno ${g + 1} va riguardato`)), [y?.ricetta, t?.rivedere]);

  // Senza auto, i minuti in auto non sono minuti a piedi: Letoon è a 6 km da Kinik, dove ferma l'autobus, e da Xanthos o da Letoon alla gola di Saklikent non ci va niente. Qui si dà per detto che senza auto ci si arriva
  { const Q = await apri('turchia-licia', cat), G = [], no = []; for (const b of ['tr-letoon', 'tr-saklikent']) Q.D.blocks[b].car_free = true;
    for (const { route, via } of Q.vie) { const r = { ...A.risposte(route, Q.D, regole.matching), mese: route.months[1], fatica: 3 }, { ora } = M.cerca(route, Q.D, r, Q.tempi, regole, '', { voglie: [] }); if (ora) for (const b of ['tr-letoon', 'tr-saklikent']) for (const q of M.aggiungi(route, Q.D, r, Q.tempi, regole, '', { vedere: [b] }).proposte) { G.push(b); no.push(...guai(q, Q, { route, via, r, k: 'vedere', cat, ora, chiesti: [b] })); } }
    prova('senza auto: a Saklikent si va con il suo autobus, e nessuna giornata fa a piedi 6 o 20 km', G.includes('tr-saklikent') && !no.length, [G, no]); }
  // L'ultimo giorno si riconosce da quello che è, la partenza, e non dalla parola «volo» nel titolo: con un altro titolo le proposte sono le stesse. «In volo verso Pico», a metà viaggio, vuole ancora i suoi giorni accanto
  // Senza auto (Licia) e in auto (Yucatán): la notte prima del volo e il giorno del volo restano quelli
  for (const [meta, id, come] of [['turchia-licia', 'tr-cirali-e-antalya', 'senza auto'], ['messico-yucatan', 'mx-valladolid-e-cenote', 'in auto']]) {
    const Q = await apri(meta, cat), { route } = Q.vie.find(x => x.route.id === id), r = { ...A.risposte(route, Q.D, regole.matching), mese: route.months[1] }, posti = Q.D.blocks, ultimo = route.days.at(-1), chiama = (com, D) => Object.keys(posti).flatMap(b => M.aggiungi(com, D, r, Q.tempi, regole, '', { vedere: [b] }).proposte);
    const altra = { ...route, days: route.days.map((d, i, L) => i === L.length - 1 ? { ...d, title: 'La cascata nel mare' } : d) }, X = chiama(route, Q.D), Y = chiama(altra, { ...Q.D, routes: Q.D.routes.map(x => x === route ? altra : x) }), prima = X.filter(q => q.route.days.at(-2).nuova);
    prova(`${come}: un giorno in più anche subito prima del volo, qualunque sia il titolo dell'ultimo giorno`, /volo/.test(ultimo.title) && prima.length > 0 && prima.every(q => q.route.days.at(-2).base === route.days.at(-2).base && ['title', 'stops', 'drive_h'].every(k => JSON.stringify(q.route.days.at(-1)[k]) === JSON.stringify(ultimo[k]))) && X.map(q => q.ricetta).join() === Y.map(q => q.ricetta).join(), [id, ultimo.title, X.length, Y.length, prima.length]);
  }
  { const Z = await apri('azzorre', cat), pico = Z.vie.find(x => x.route.id === 'az-tre-isole').route, g = pico.days.findIndex(d => d.title.startsWith('In volo')), L = M.leggi(`g1-${g - 1}~g${g + 1}-${pico.days.length}`);
    prova('  un volo a metà viaggio invece no', g > 1 && M.rifai(pico, Z.D, L).male.some(x => x.che === 'titolo' && x.g === g - 1), [g, M.rifai(pico, Z.D, L).male]); }

  // Il buio. Ogni posto per cui un giorno c'è si chiede come se durasse otto ore e volesse la luce: o si va prima, o non si propone, e si dice che è per il buio. Una ricetta già fatta invece si apre uguale
  { const Q = await apri('giappone-kansai', cat), { route } = Q.vie[0], r = { ...A.risposte(route, Q.D, regole.matching), mese: 12 }, con = (b, open, altro) => ({ ...Q.D, blocks: { ...Q.D.blocks, [b]: { ...Q.D.blocks[b], open, duration_h: 8, difficulty: 1, ...altro } } }), chiama = (b, D) => M.aggiungi(route, D, r, Q.tempi, regole, '', { vedere: [b] });
    const { ora } = M.cerca(route, Q.D, r, Q.tempi, regole, '', { voglie: [] }), fine = (q, id) => min0(q.route.days.flatMap(d => d.stops).find(s => s.block === id).at) + 480, cala = id => Voli.sole(Q.D.dest, '2027-12-15', Q.D.blocks[id].ll).tramonto, no = [], salvate = [], muti = [], ricette = x => x.proposte.map(q => q.ricetta).join(); let n = 0, prima = 0, buio = 0;
    for (const { id } of M.chiedibili(ora, Q.D, r)) { const x = chiama(id, con(id, 'any')), y = chiama(id, con(id, 'light')); if (!x.proposte.length) continue; n++; if (x.proposte.every(q => fine(q, id) > cala(id))) y.proposte.length ? prima++ : buio++;
      if (y.proposte.some(q => fine(q, id) > cala(id)) || !y.proposte.length && (y.senza[0].che !== 'buio' || Math.abs(y.senza[0].cala - cala(id)) > 1)) no.push([id, y.senza, y.proposte.map(q => q.ricetta)]);
      // Dove il catalogo non dice l'ora: all'aperto vuole la luce; in un paese, o se il testo ci manda la sera, no
      const [fuori, paese, notte, luce, tutte] = [[null, { category: 'cascata' }], [null, { category: 'citta' }], [null, { category: 'animali', text: 'Di sera tornano dal mare.' }], ['light', {}], ['any', {}]].map(([o, y]) => ricette(chiama(id, con(id, o, { text: '', cost_eur: 0, pickup: false, ...y })))); if (fuori !== luce || paese !== tutte || notte !== tutte) muti.push(id);
      for (const q of x.proposte) { const z = M.valida(route, con(id, 'light'), r, Q.tempi, regole, q.ricetta); if (!z || JSON.stringify(z.route.days) !== JSON.stringify(q.route.days)) salvate.push([id, q.ricetta]); } }
    prova(`un posto da vedere con la luce non si propone al buio: ${prima} si vedono partendo prima, ${buio} no, e si dice perché`, prima > 0 && buio > 0 && !no.length, [n, prima, buio, no]);
    prova('  dove l\'ora non è scritta vale lo stesso all\'aperto, ma non in un paese o per chi si visita la sera', n > 0 && !muti.length, muti);
    prova('  un cambio già fatto si apre uguale, anche se finisce al buio', n > 0 && !salvate.length, salvate.slice(0, 5)); }
  // Per il tramonto (open: "sunset"): ogni posto si chiede come se fosse per quello, lungo due ore. Il sole cala durante la visita, o non si propone e si dice perché. Un viaggio già cambiato che ci va di mattina si apre lo stesso, con le sue ore, e si dice di riguardarlo
  { const Q = await apri('creta', cat), no = [], perche = new Set(); let n = 0, vecchi = 0;
    for (const { route } of Q.vie.slice(0, 4)) for (const mese of new Set([route.months[0], route.months.at(-1)])) { const r = { ...A.risposte(route, Q.D, regole.matching), mese }, { ora } = M.cerca(route, Q.D, r, Q.tempi, regole, '', { voglie: [] });
      for (const { id } of ora ? M.chiedibili(ora, Q.D, r) : []) { const D = { ...Q.D, blocks: { ...Q.D.blocks, [id]: { ...Q.D.blocks[id], open: 'sunset', duration_h: 2 } } }, y = M.aggiungi(route, D, r, Q.tempi, regole, '', { vedere: [id] }), cala = Voli.sole(D.dest, `2027-${String(mese).padStart(2, '0')}-15`, D.blocks[id].ll).tramonto;
        for (const q of y.proposte) { n++; const d = q.route.days.find(d => d.stops.some(s => s.block === id)), at = min0(d.stops.find(s => s.block === id).at); if (at > cala || at + 120 < cala || d.stops.slice(d.stops.findIndex(s => s.block === id) + 1).some(s => s.block)) no.push([id, mese, q.ricetta]); } if (!y.proposte.length) perche.add(y.senza[0]?.che);
        for (const q of M.aggiungi(route, Q.D, r, Q.tempi, regole, '', { vedere: [id] }).proposte) { const i = q.route.days.findIndex(d => d.nuova && d.stops.length > 1 && d.stops[0].block === id); if (i < 0) continue; vecchi++; const z = M.cambiato(route, D, { r, modifiche: q.ricetta }, Q.tempi, regole), d = Voli.conDate(A.adatta(z.route, D, r, regole.matching, true).days, `2027-${String(mese).padStart(2, '0')}-04`, D)[i]; if (!z.rivedere.length || d.programma[0].at !== q.route.days[i].stops[0].at) no.push(['vecchio', id, q.ricetta]); } } }
    prova(`un posto per il tramonto si propone solo al tramonto: ${n} proposte; ${vecchi} viaggi già cambiati che ci andavano di mattina si aprono, e si dice`, n > 5 && vecchi > 5 && !no.length && [...perche].every(Boolean), [n, vecchi, [...perche], no.slice(0, 5)]); }
  // Il giorno in più in un viaggio con la data: vale il tramonto di quei giorni, non quello del mese. A fine ottobre in Marocco e in Europa fa buio prima che all'inizio
  { const Q = await apri('creta', cat), { route } = Q.vie.find(x => x.route.months.includes(10)), r0 = { ...A.risposte(route, Q.D, regole.matching), mese: 10 }, ultimo = z => { let u = ''; for (const { id } of M.chiedibili(M.cerca(route, Q.D, r0, Q.tempi, regole, '', { voglie: [] }).ora, Q.D, r0)) for (const q of M.aggiungi(route, { ...Q.D, blocks: { ...Q.D.blocks, [id]: { ...Q.D.blocks[id], open: 'light' } } }, z, Q.tempi, regole, '', { vedere: [id] }, 9).proposte) for (const d of q.route.days) for (const s of d.stops) if (s.block === id) { const f = min0(s.at) + Q.D.blocks[id].duration_h * 60; if (f > min0(u || '00:00')) u = Voli.ora(f); } return u; };
    const presto = ultimo({ ...r0, dal: '2027-10-01', al: '2027-10-08' }), tardi = ultimo({ ...r0, dal: '2027-10-28', al: '2027-11-04' });
    prova('in un viaggio già creato vale il tramonto delle sue date', presto && tardi && tardi <= '17:26' && presto <= '19:00', [presto, tardi]); }
  // Tutti i percorsi
  const lavoro = cat.destinazioni.map(x => x.id), tutto = process.argv[2] === 'tutto', E = await new Promise(fine => {
    const L = []; let attesi = lavoro.length;
    for (let i = 0; i < Math.min(4, os.cpus().length, attesi); i++) { const f = fork(__filename, ['--figlio']); f.on('message', x => { if (x !== 'pronto') { L.push(x); if (!--attesi) fine(L); } const id = lavoro.shift(); id ? f.send({ id, tutto }) : f.disconnect(); }); f.on('exit', c => { if (c) { console.error('un processo si è fermato'); process.exit(1); } }); }
  });
  const somma = f => E.reduce((s, x) => s + f(x), 0), male = E.flatMap(x => x.guai), n = {}; for (const x of E) for (const k in x.n) (n[k] ||= [0, 0]).forEach((_, i) => { n[k][i] += x.n[k][i]; });
  prova('ogni percorso si può provare a cambiare', !E.some(x => x.vuoti.length), E.flatMap(x => x.vuoti));
  prova(`${somma(x => x.cercati)} ricerche: ogni cambio è un viaggio vero, dà quello che si voleva e non dice cose false`, somma(x => x.cercati) > 500 && !male.length, [male.length, ...male.slice(0, 8)]);
  prova('ogni desiderio riesce in qualche percorso', Object.keys(M.VOGLIE).every(k => n[k]?.[1] || k === 'notte'), n);
  // Con le sole giornate intere scambiate erano 38% e 34%: qui si vede se si smette di provare un posto alla volta
  prova('un genere di posti si trova anche aggiungendone uno solo: città e storia in metà dei viaggi, templi e castelli in quattro su dieci', n.citta[1] / n.citta[0] >= .5 && n.antico[1] / n.antico[0] >= .4, [n.citta, n.antico]);
  prova(`dove non riesce, ${somma(x => x.altri)} volte c'è un altro viaggio da guardare`, somma(x => x.altri) > 0);
  { const [n, si] = [0, 1].map(j => somma(x => x.posti[j])), W = {}; for (const x of E) for (const k in x.senza) W[k] = (W[k] || 0) + x.senza[k]; prova(`${n} posti chiesti, ${si} con una giornata nuova (${Math.round(si / n * 100)}%), ${somma(x => x.corse)} volte con una corsa e ${somma(x => x.notti)} dormendo altrove; degli altri si sa il perché`, si / n > .25 && somma(x => x.corse) && somma(x => x.notti) && Object.keys(W).every(k => ['gia', 'mese', 'mezzo', 'senzaauto', 'corse', 'isola', 'strada', 'lontano', 'fatica', 'tempo', 'buio'].includes(k)), W); }
  { const [n, si] = [0, 1].map(j => somma(x => x.lista[j])); prova(`${n} posti nelle liste, ${si} per cui un giorno c'è: provati di fila o da soli la risposta è la stessa`, si > 200 && !male.some(x => /in fila/.test(x[2]))); }
  prova('la ricerca più lenta resta sotto i 2 secondi', Math.max(...E.map(x => x.lento)) < 2000, E.map(x => [x.id, Math.round(x.lento)]));
  console.log('      ' + Object.entries(n).map(([k, [a, b]]) => `${(M.VOGLIE[k] || ['Togliere un posto'])[0]} ${Math.round(b / a * 100)}%`).join(', ') + `. La più lenta: ${Math.round(Math.max(...E.map(x => x.lento)))} ms`);
  console.log(`\n${ok} ok, ${ko} no`); process.exit(ko ? 1 : 0);
}
(process.argv[2] === '--figlio' ? figlio() : padre()).catch(e => { console.error(e); process.exit(1); });
