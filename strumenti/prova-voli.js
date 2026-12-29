// Prove dei voli: ogni percorso, ogni mese, ogni ora di atterraggio e di decollo. Uso: node strumenti/prova-voli.js
// Per fare più in fretta: node strumenti/prova-voli.js '^no-' prova a tutte le ore solo i percorsi con quel nome.
// Il risultato di voli.js si ricontrolla da capo, con un altro conto: orari, strada, luce, notti, e che ogni cambiamento sia detto.
const fs = require('fs'), path = require('path'), A = require('../abbina.js'), O = require('../voli.js');
const dir = path.join(__dirname, '..', 'catalogo'), leggi = async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 700))); };
const min = O.min, due = n => String(n).padStart(2, '0');

(async () => {
  const regole = await leggi('regole.json'), F = regole.flights, L = regole.limits, tutti = {};
  for (const id of (await leggi('indice.json')).destinations) {
    const D = await A.completa(leggi, id), tempi = await leggi(id + '/tempi.json');
    for (const route of D.routes) { tutti[route.id] = { D, tempi, route, regole }; for (const v of route.variants || []) tutti[route.id + ':' + v.id] = { D, tempi, route: A.variante(route, D, v.id), regole }; }
  }
  const caso = (id, mese, giorno = 10, fatica = 5) => { const x = tutti[id], a = A.adatta(x.route, x.D, { mese, fatica }, regole.matching); return a && { ...x, days: a.days, tolte: a.tolte, start: `2027-${due(mese)}-${due(giorno)}` }; };
  // '16:00' = quel giorno; '02:00' = la notte dopo. giorni in più o in meno per il rientro
  const voli = (x, arr, rie, piu = 0) => { const g = (h, d) => h && O.piu(d, min(h) < min(F.night_until) ? 1 : 0) + 'T' + h; return { ...(arr ? { arrivo: g(arr, x.start) } : {}), ...(rie ? { rientro: g(rie, O.piu(x.start, x.days.length - 1 + piu)) } : {}) }; };
  const fai = (x, arr, rie, piu) => O.adatta(x, voli(x, arr, rie, piu));
  const dove = (r, id) => r.days.findIndex(d => d.tappe.some(t => t.b.id === id)) + 1, ids = days => days.flatMap(d => d.tappe.map(t => t.b.id));

  // ——— il secondo conto ———
  // Dove una base ha un fuso suo: di quanti minuti cambia l'orologio andando da a a z. Letto da capo, senza le funzioni dell'app
  const vicina = (D, ll) => D.dest.bases.reduce((s, b) => { const k = Math.hypot(b.ll[0] - ll[0], (b.ll[1] - ll[1]) * Math.cos(ll[0] * Math.PI / 180)); return !s || k < s.k ? { k, b } : s; }, null).b;
  const zona = (D, p) => { const b = D.blocks[p], s = D.dest.bases.find(y => y.id === (b?.base || p)), a = !s && D.dest.airports.find(y => y.code === (D.bases[p]?.porto || p)); return b?.timezone || a?.timezone || (s || D.ll[p] && vicina(D, a?.ll || D.ll[p]) || {}).timezone || D.dest.timezone; };
  const anticipo = (tz, g) => { const t = Date.parse(g + 'T12:00Z'); return (Date.parse(new Date(t).toLocaleString('sv-SE', { timeZone: tz }).replace(' ', 'T') + 'Z') - t) / 6e4; };
  function controlla(x, V, r) {
    const { D, route, tempi } = x, guai = [], no = (c, m) => c || guai.push(m), n = Object.fromEntries(tempi.points.map((p, i) => [p, i]));
    // Un letto accanto all'aeroporto conta come l'aeroporto, più il pezzo fin lì
    const porto = p => D.bases[p]?.porto, strada = (a, z) => { if (a === z) return 0; const p = porto(a) || a, q = porto(z) || z; return (p === q ? 0 : tempi.min[n[p]][n[q]]) + (porto(a) ? D.bases[a].min : 0) + (porto(z) ? D.bases[z].min : 0); };
    const IN = route.airport, OUT = route.airport_out || IN, detto = [...r.frasi, ...r.date].join(' ');
    const confine = D.dest.entry.border !== false, prima = D.dest.airports.find(a => a.code === OUT).before_min ?? (confine ? F.before_border_min : F.before_min), mai = D.dest.driving?.dark === 'never', vecchi = ids(x.days), nuovi = ids(r.days);
    const auto = d => ['car', '4x4'].includes(d.vehicle || route.vehicle), T1 = V.arrivo && O.volo(V.arrivo, F).min, T2 = V.rientro && O.volo(V.rientro, F).min;
    const lista = route.early_visits || [];
    no(new Set(nuovi).size === nuovi.length && nuovi.every(b => vecchi.includes(b) || lista.includes(b)), 'tappe doppie o inventate');
    for (const b of vecchi) if (!nuovi.includes(b)) no(detto.includes(D.blocks[b].name), 'persa senza dirlo: ' + b);
    no(nuovi.some(b => D.blocks[b].photo === route.photo), 'copertina persa');
    const tieni = x.days.filter(d => d.keep).map(d => d.title); no(tieni.every(t => r.days.some(d => d.title === t || d.keep)), 'giorno da tenere saltato');
    for (const b of nuovi.filter(b => vecchi.includes(b))) { const i = x.days.findIndex(d => d.tappe.some(t => t.b.id === b)), j = r.days.findIndex(d => d.tappe.some(t => t.b.id === b)); if (r.giorni === r.previsti && i !== j) no(detto.includes(D.blocks[b].name) || detto.includes(`"${x.days[i].title}"`), 'spostata senza dirlo: ' + b); }
    if (r.giorni === r.previsti) r.days.forEach((d, i) => { if (d.base !== x.days[i].base) no(/notte è ad? /.test(detto), 'letto cambiato senza dirlo'); });
    // Treni e autobus non si perdono: ci sono tutti quelli dei giorni rimasti, nello stesso ordine. Tranne un giro che torna da dove è partito, quando nel viaggio non c'è più nessuna delle sue visite
    const capi = y => y.back ? [y.l.to, y.l.from] : [y.l.from, y.l.to], ci = new Set(r.days.flatMap(d => d.tappe.map(t => t.b.id)));
    const inutili = P => new Set(P.flatMap((y, a) => y.l ? P.flatMap((w, z) => { const V = P.slice(a, z + 1).filter(t => t.b); return z > a && w.l && capi(y)[0] === capi(w)[1] && V.length && !V.some(t => ci.has(t.b.id)) ? P.slice(a, z + 1) : []; }) : []));
    const senzaInutili = d => { const via = inutili(d.programma); return { ...d, programma: d.programma.filter(y => !via.has(y)) }; };
    const corse = L => L.flatMap(d => d.programma.filter(y => y.l).map(y => y.l.id + !!y.back)), rimasti = x.days.filter(d => !detto.includes(`si salta "${d.title}"`)).map(senzaInutili);
    // Con le giornate scambiate cambia l'ordine tra un giorno e l'altro, non dentro il giorno
    const perGiorno = L => JSON.stringify(/scambiato due|l'ordine dei giorni/.test(detto) ? L.map(d => corse([d]).join()).filter(Boolean).sort() : corse(L));
    no(perGiorno(r.days) === perGiorno(rimasti), 'corse perse o cambiate');
    const N = r.days.length; no(N === r.giorni, 'giorni ' + N);
    // Un letto cambiato, con l'aeroporto prima delle 8 o la camera dopo le 22, sta nella zona accanto all'aeroporto, se il catalogo la dice
    const Z = D.bases['notte-' + OUT], u = r.days[N - 2].base, uVecchio = x.days.at(-2).base;
    if (T2 != null && T2 - prima < 8 * 60 && Z && u !== uVecchio) no(u === Z.id, `prima delle 8 in aeroporto, ma si dorme a ${u}`);
    let hotel = null;
    const fusi = D.dest.bases.some(b => b.timezone), orologio = (a, z) => fusi && a !== z ? anticipo(zona(D, z), r.start) - anticipo(zona(D, a), r.start) : 0;
    // Solo i giorni vicino ai voli, che sono quelli toccati, e quelli dove è arrivata una tappa
    r.days.forEach((d, i) => {
      const vecchio = x.days.find(g => g.title === d.title && g.base === d.base), arrivata = d.tappe.some(t => !vecchio?.tappe.some(y => y.b.id === t.b.id));
      const oggi = O.piu(r.start, i), luceA = p => { const g = O.sole(D.dest, oggi, D.ll[d.base || OUT]), s = orologio(d.base || OUT, p); return { alba: g.alba + s, tramonto: g.tramonto + s }; }, luce = luceA(d.base || OUT), primo = i === 0 && T1 != null, ultimo = i === N - 1 && T2 != null;
      if (!(primo || ultimo || i === 1 && T1 != null || i === N - 2 && T2 != null || arrivata)) { hotel = null; return; }
      // Dopo una notte a bordo si comincia dove e quando si arriva
      const n_ = i && !r.days[i - 1].base && r.days[i - 1].programma.at(-1), arriva = n_?.l ? min(n_.at) + n_.l.hours * 60 + orologio(...capi(n_)) - 1440 : null;
      let pos = arriva != null ? capi(n_)[1] : i ? r.days[i - 1].base : IN, haAuto = auto(d) && !(i === 1 && r.taxi.arrivo), t = primo ? T1 + (confine ? F.exit_border_min : F.exit_min) + (auto(d) ? F.car_out_min : 0) : null, km = 0, sulFerro = false;
      if (primo && auto(d)) no(T1 + (confine ? F.exit_border_min : F.exit_min) <= min(F.car_desk_until), 'noleggio chiuso');
      const riposo = arriva != null ? ultimo && !auto(d) ? arriva : Math.max(min(F.wake), arriva) : hotel == null || !i ? min(F.wake) : ultimo && !auto(d) ? hotel - 1440 + F.rest_h * 60 : Math.max(min(F.wake), hotel - 1440 + F.rest_h * 60);
      // Una gita con il ritiro in albergo: la strada, all'andata e al ritorno, la fa chi viene a prendere. Come misura() in voli.js e guida() in componi.js
      const vai = z => { if (pos == null) { pos = z; return 0; } const gita = [[pos, z], [z, pos]].some(([b, letto]) => D.blocks[b]?.pickup && D.blocks[b].base === letto), m = gita ? 0 : strada(pos, z) ?? 0, s = orologio(pos, z); pos = z; if (haAuto && !sulFerro) km += m; if (!haAuto && !['guided'].includes(d.vehicle || route.vehicle)) no(m <= Math.max(L.local_min, 60) || D.blocks[z]?.pickup, `${i + 1}: a ${z} senza auto e senza treno`); return m * F.slow + s; };
      for (const [k, y] of d.programma.entries()) {
        const z = y.b ? y.b.id : y.auto ? y.porto : y.back ? y.l.to : y.l.from, m = vai(z), pick = y.b?.pickup;
        const at = y.at ? min(y.at) + (primo && min(y.at) < T1 - 720 || ultimo && min(y.at) < T2 - 1440 ? 1440 : 0) : null, da = t ?? (y.auto && !y.at ? Math.max(riposo, min(F.start)) : riposo);
        if (at != null && !pick) no(da + m <= at + F.late_min + 6, `${i + 1} ${z}: ci si arriva alle ${O.ora(da + m)}, non alle ${y.at}`);
        if (y.b && Array.isArray(y.b.open) && at != null) no(at >= min(y.b.open[0]) && at <= min(y.b.open[1]), `${z} chiuso alle ${y.at}`);
        if (y.b?.open === 'light' && at != null) no(at >= luceA(z).alba - 1 && at <= luceA(z).tramonto - y.b.duration_h * 60 + F.late_min, `${z} al buio alle ${y.at}`);
        if (y.b?.open === 'dark' && at != null) { const s = O.sole(D.dest, oggi, D.ll[z]), g = orologio(d.base || OUT, z); no(s.buio !== Infinity && at >= s.buio + g - 1 && at + y.b.duration_h * 60 <= s.chiaro + g + 1441, `${z} con la luce alle ${y.at}`); }
        if (y.b?.open === 'sunset' && at != null) { const c = luceA(z).tramonto; no(at <= c - Math.min(30, y.b.duration_h * 15) + 1 && at + y.b.duration_h * 60 >= c + Math.min(30, y.b.duration_h * 15) - 1, `${z}: il sole cala alle ${O.ora(c)}, ci si va alle ${y.at}`); }
        if (y.b) no(y.b.months.includes(Number(O.piu(r.start, i).slice(5, 7))), z + ' chiuso quel mese');
        const via = Math.max(da + m, at ?? 0);
        if (y.l && ['train', 'bus', 'transfer'].includes(y.l.by) && (primo && !k || ultimo && (y.back ? y.l.from : y.l.to) === OUT)) {
          // Si può aspettare al massimo un'ora e mezza: la prima corsa all'arrivo, o in aeroporto dopo l'ultima
          const R = y.back ? y.l.runs_back : y.l.runs, u = via % 1440, resta = T2 - prima - orologio(z, OUT) - y.l.hours * 60 - via;
          if (primo) no(via - da - m < (R && u === min(R[0]) ? 96 : 6), `dall'aeroporto si aspetta fino alle ${y.at}`); else no(Math.abs(resta) < 11 || R && u === min(R[1]) % 1440 && resta > 0 && resta < 101, `verso l'aeroporto alle ${y.at}, si decolla alle ${O.ora(T2)}`);
          if (R) no((u >= min(R[0]) && u <= min(R[1]) || u + 1440 <= min(R[1])) === !/ma (il primo|l'ultimo) è (alle|all')/.test(detto) || T1 != null && T2 != null, `corsa alle ${y.at}, orari ${R}: detto male`);
          else if (u < min(F.wake) || u > min(F.base_until)) no(/non sappiamo se a quell'ora/.test(detto), `corsa alle ${y.at} senza dire che può non esserci`);
        }
        if (mai && haAuto && m && !sulFerro && !vecchio) no(da + m <= luceA(z).tramonto + 1 && via >= luceA(z).alba, `${i + 1} ${z}: strada al buio`);
        t = via + (y.b ? y.b.duration_h * 60 : y.auto ? y.auto === 'ritiro' ? F.car_out_min : F.car_in_min : y.l.hours * 60 + orologio(z, y.back ? y.l.from : y.l.to));
        if (y.l) { pos = y.back ? y.l.from : y.l.to; if (!y.l.takes_car) sulFerro = true; }
        if (y.auto) haAuto = y.auto === 'ritiro';
      }
      if (d.base) { const ultima = d.tappe.at(-1)?.b.id, scritta = x.days.some(g => g.base === d.base && g.tappe.at(-1)?.b.id === ultima); const m = vai(d.base), da = t ?? min(F.start); t = da + m; if (mai && haAuto && m && !scritta && !sulFerro) no(t <= luce.tramonto + 1, `${i + 1}: in albergo al buio, ${O.ora(t)}`); hotel = t;
        // Dove è arrivata una visita non si finisce più tardi delle 21, o di quando finiva già quella giornata. Se l'ultima è una visita della sera spostata, di quando finiva la sua
        const finiva = g => { const v = g?.tappe.at(-1), u = v && O.nelGiorno(v, oggi, D); return !u ? 0 : !u.at || g.programma.at(-1) !== v ? Infinity : min(u.at) + u.b.duration_h * 60 + (strada(u.b.id, g.base || OUT) ?? 0) * F.slow; }, sua = x.days.find(g => g.tappe.at(-1)?.b.id === ultima);
        if (arrivata && vecchio && !primo && !ultimo) no(t <= Math.max(min(F.base_until), finiva(vecchio), finiva(sua)) + 6, `${i + 1}: in albergo alle ${O.ora(t)}`); }
      else if (ultimo) {
        const m = vai(OUT), resa = auto(d) ? F.car_in_min : 0, da = d.programma.length ? t : riposo;
        no(da + m + resa + prima <= T2 + 6, `ultimo giorno: in aeroporto alle ${O.ora(da + m + resa)}, si decolla alle ${O.ora(T2)}`);
      }
      if (!d.base && !ultimo && i < N - 1) { hotel = null; no(d.programma.at(-1)?.l?.overnight, `${i + 1}: senza letto e senza treno di notte`); }
      const max = primo ? Math.abs(O.scartoUTC(D.dest, r.start) - O.scartoUTC({ timezone: 'Europe/Rome' }, r.start)) >= F.far_h ? F.drive_h_far : F.drive_h : L.drive_h_day;
      if (!d.over_limit) no(km / 60 <= max + .06, `${i + 1}: ${(km / 60).toFixed(1)} ore di guida`);
      if (arrivata) no(d.tappe.length <= L.stops_day, `${i + 1}: troppe tappe`);
    });
    return guai;
  }

  // Fra una giornata e l'altra si dorme: rest_h dal ritorno in albergo all'uscita, in tutto il viaggio. Restano solo le notti corte già scritte nel catalogo: la stessa ultima tappa e la stessa prima della mattina dopo
  function dormono(x, r) {
    const { D, tempi } = x, n = Object.fromEntries(tempi.points.map((p, i) => [p, i])), porto = p => D.bases[p]?.porto, m = (a, z) => a === z ? 0 : (tempi.min[n[porto(a) || a]]?.[n[porto(z) || z]] ?? 0) + (porto(a) ? D.bases[a].min : 0) + (porto(z) ? D.bases[z].min : 0), chi = y => y && (y.b || y.l), prima = d => d.programma[0], ultima = d => d.programma.at(-1);
    return r.days.flatMap((d, i) => {
      const g = r.days[i - 1], a = g && ultima(g), z = prima(d); if (!g?.base || !a?.b || !a.at || !chi(z) || !z.at) return [];
      if (x.days.some((h, j) => j && chi(prima(h)) === chi(z) && chi(ultima(x.days[j - 1])) === a.b)) return [];
      const sera = min(a.at) + a.b.duration_h * 60 + m(a.b.id, g.base) * F.slow, esce = min(z.at) + 1440 - m(g.base, z.b ? z.b.id : z.back ? z.l.to : z.l.from) * F.slow;
      return esce - sera < F.rest_h * 60 - 6 ? [`${i + 1}: ${a.b.id} finisce alle ${O.ora(sera)}, e per ${chi(z).id} si esce alle ${O.ora(esce)}`] : [];
    });
  }
  // Le frasi dicono il vero, e una visita spostata sta dove si può
  function coerente(x, V, r) {
    const guai = [], no = (c, m) => c || guai.push(m), detto = [...r.frasi, ...r.date], IN = x.route.airport, OUT = x.route.airport_out || IN, eraIl = b => x.days.findIndex(d => d.tappe.some(t => t.b === b)) + 1;
    // Due giorni con lo stesso titolo non si distinguono, e una nota (note.js) finirebbe nel giorno sbagliato
    { const T = r.days.map(d => d.title), doppio = T.find((t, i) => T.indexOf(t) !== i); no(!doppio, `due giorni si chiamano "${doppio}"`); }
    // I giorni scambiati si trovano nel programma, con il titolo che si legge
    for (const f of r.date) for (const [, titolo, n, nuovo] of f.matchAll(/"([^"]+)" ora è il giorno (\d+) \([^)]*\)(?:, e si chiama "([^"]+)")?/g)) no(r.days[n - 1]?.title === (nuovo || titolo), `il giorno ${n} non si chiama "${nuovo || titolo}"`);
    r.days.forEach((d, i) => d.tappe.forEach(({ b, at }) => detto.filter(f => f.startsWith(b.name + ':') || f.startsWith(b.name + ' (')).forEach(f => {
      const [, come, ora, ore, , era] = /: (ora è|resta) il giorno (\d+) \([^)]*\), verso l[e'] ?(\d\d:\d\d)(, e non il giorno (\d+))?/.exec(f) || []; if (!come) return;
      no(+ora === i + 1 && ore === at, `${b.id} detta il giorno ${ora} alle ${ore}, ma è il ${i + 1} alle ${at}`); if (r.giorni === r.previsti) no(come === 'resta' ? eraIl(b) === i + 1 : +era === eraIl(b) && +era !== i + 1, `${b.id}: ${f}, ma era il giorno ${eraIl(b)}`);
    })));
    no(!r.perse.some(b => r.days.some(d => d.tappe.some(t => t.b === b))), 'non ci sta, ma c\'è'); no(!r.frasi.some(f => r.chiuse.some(b => b.name && f.startsWith(b.name + ':'))), 'di una tappa chiusa si dice l\'ora');
    no(!/ogni 1 or/.test(detto.join()), 'ogni 1 ora');
    // Le ore nuove si dicono, anche senza voli
    const prime = x.days.flatMap(d => d.programma), chi = t => t.b || t.l, capi = t => t.back ? [t.l.to, t.l.from] : [t.l.from, t.l.to];
    // Un orario che cambia in una data (cambio): vale quello del giorno in cui la corsa cade davvero. Contato da capo, senza nelGiorno()
    const delGiorno = (y, i) => O.colSole(y.b) ? O.nelGiorno(y, O.piu(r.start, i), x.D).at : y.cambio ? O.piu(r.start, i) < y.cambio[0] ? y.cambio[1] : y.cambio[2] : y.at, giornoDi = new Map(r.days.flatMap((d, i) => d.programma.map(t => [t, i])));
    r.days.forEach((d, i) => d.programma.forEach(t => { if (t.l && t.cambio && !t.l.every_min && !t.l.takes_car && capi(t)[0] !== IN && capi(t)[1] !== OUT) no(t.at === delGiorno(t, i), `${t.l.id} il ${O.piu(r.start, i)} alle ${t.at}, non alle ${delGiorno(t, i)}`); }));
    for (const t of r.days.flatMap(d => d.programma)) { const S = chi(t) ? prime.filter(y => chi(y) === chi(t) && !!y.back === !!t.back) : [], s = S[0]; if (S.length !== 1 || !s.at || !t.at || t.chiuso || t.l && (capi(t)[0] === IN || capi(t)[1] === OUT)) continue; if (Math.abs(min(t.at) - min(delGiorno(s, giornoDi.get(t)))) > F.late_min + 5) no(detto.some(f => f.startsWith(t.b ? t.b.name : A.nomePassaggio(x.D, t))), `${chi(t).id} dalle ${s.at} alle ${t.at} senza dirlo`); }
    // Senza auto, in una gita con lo stesso treno all'andata e al ritorno non si infila una visita di un altro giorno
    r.days.forEach((d, i) => { if ((d.vehicle || x.route.vehicle) === 'public') d.programma.forEach((t, k, P) => { if (t.b) for (const l of new Set(P.slice(0, k).filter(y => y.l && P.slice(k).some(z => z.l === y.l && !!z.back !== !!y.back)).map(y => y.l))) no(x.days.some(g => g.tappe.some(y => y.b === t.b) && g.programma.some(y => y.l === l)), `giorno ${i + 1}: ${t.b.id} dentro la gita ${l.id}`); }); });
    // La notte in più che si propone c'è davvero, si vede quello che promette, e non fa perdere altro
    if (r.ok !== false && r.offerta) {
      const fine = V.rientro ? O.piu(V.rientro.slice(0, 10), 1) + V.rientro.slice(10) : O.piu(r.start, r.giorni), w = O.adatta(x, { ...V, rientro: fine }), viste = q => ids(q.days.map(d => ({ tappe: d.tappe.filter(t => !t.chiuso) })));
      no(w?.ok && r.offerta.torna.every(b => viste(w).includes(b.id)) && viste(r).every(b => viste(w).includes(b) || x.route.early_visits?.includes(b)), `la notte in più promette ${r.offerta.torna.map(b => b.id)}, e ${w?.ok ? 'si vedono ' + viste(w) : w?.perche}`);
    }
    return guai;
  }

  // Una tappa dell'ultimo giorno passata al primo: vicino al primo letto, aperta, facile, con il tempo per la strada e i bagagli, senza spostare le altre
  const alPrimo = { casi: 0 }, dormePrima = (days, i) => i ? days[i - 1].base : null;
  function primoGiorno(x, V, r) {
    if (!r.ok || !V.arrivo || !V.rientro || r.giorni !== r.previsti) return [];
    const { D, route, tempi } = x, d = r.days[0], N = x.days.length, nuove = d.tappe.filter(t => x.days[N - 1].tappe.some(y => y.b === t.b)), guai = [], no = (c, m) => c || guai.push('giorno 1: ' + m); if (!nuove.length) return guai;
    alPrimo.casi++;
    const n = Object.fromEntries(tempi.points.map((p, i) => [p, i])), porto = p => D.bases[p]?.porto, min_ = (a, z) => a === z ? 0 : (porto(a) === z || porto(z) === a ? 0 : tempi.min[n[porto(a) || a]][n[porto(z) || z]]) + (porto(a) ? D.bases[a].min : 0) + (porto(z) ? D.bases[z].min : 0);
    const A = O.volo(V.arrivo, F), auto = ['car', '4x4'].includes(d.vehicle || route.vehicle), lontano = Math.abs(O.scartoUTC(D.dest, r.start) - O.scartoUTC({ timezone: 'Europe/Rome' }, r.start)) >= F.far_h, corsa = d.programma.filter(y => y.l).at(-1);
    // In albergo: dall'uscita dell'aeroporto, o dalla fine dell'ultima corsa. Poi tre quarti d'ora
    const inAlbergo = corsa ? min(corsa.at) + corsa.l.hours * 60 : A.min + (D.dest.entry.border !== false ? F.exit_border_min : F.exit_min) + (auto ? F.car_out_min : 0) + min_(route.airport, d.base) * F.slow;
    const altri = x.days.slice(0, -1).flatMap(g => [g.title, g.plan_b]).join(' ');
    for (const t of nuove) {
      const b = t.b, da = min(t.at), W = Array.isArray(b.open) ? b.open.map(min) : null, s = O.sole(D.dest, r.start, D.ll[b.id]);
      no(min_(d.base, b.id) <= L.local_min, `${b.id} lontano dal primo letto`); no(b.difficulty <= 2 && (A.min >= 540 && !lontano || b.difficulty === 1 && b.duration_h <= 2), b.id + ' faticoso dopo il volo');
      no(da >= Math.max(480, inAlbergo + 45 + min_(d.base, b.id) * F.slow) - 6 && da + b.duration_h * 60 + min_(b.id, d.base) * F.slow <= min(F.base_until) + 6, `${b.id} alle ${t.at}, in albergo alle ${O.ora(inAlbergo)}`);
      no(W ? da >= W[0] && da <= W[1] : b.open === 'any' || b.open === 'light' && da >= s.alba - 1 && da + b.duration_h * 60 <= s.tramonto + F.late_min, `${b.id} chiuso alle ${t.at}`); no(!t.chiuso && b.months.includes(Number(r.start.slice(5, 7))), b.id + ' chiuso quel giorno');
      no(!b.weather && !b.guide && !b.pickup && !b.book_ahead && !b.book_days_before && !b.book_opens_days, b.id + ' si prenota o dipende dal tempo'); no(!altri.includes(b.name.split(/[,:(]/)[0].trim()), b.id + ' nominato in un altro giorno');
      if (!auto) no(b.car_free && b.base === d.base || x.days.some((g, i) => { const k = g.programma.findIndex(y => y.b === b); return k >= 0 && !g.programma.slice(0, k).some(y => y.l) && dormePrima(x.days, i) === d.base; }), b.id + ' senza auto non si sa come arrivarci');
      no(r.frasi.some(f => f.startsWith(b.name + ': ora è il giorno 1')), b.id + ' spostato senza dirlo');
    }
    // Le tappe che il primo giorno ha già restano alla loro ora, e la giornata sta nei limiti
    const solo = O.adatta(x, { arrivo: V.arrivo }); if (solo.ok) for (const t of solo.days[0].tappe.filter(t => !t.inPiu)) no(d.tappe.some(y => y.b === t.b && (!t.at || Math.abs(min(y.at) - min(t.at)) <= F.late_min)), t.b.id + ' cambia ora');
    no(d.tappe.length <= L.stops_day && d.tappe.reduce((h, t) => h + t.b.duration_h, 0) <= L.day_h && !d.programma.some(y => y.bagagli), 'troppo pieno');
    no(d.bagagli === d.programma.findIndex(y => nuove.includes(y)) || d.programma.slice(d.bagagli).filter(y => y.b).length > nuove.length, 'non si sa quando si lasciano i bagagli');
    // In auto le ore di guida contano anche la strada fino all'albergo
    if (auto && !d.programma.some(y => y.l)) { const giro = [route.airport, ...d.programma.slice(0, d.bagagli).map(y => y.b.id), d.base, ...d.programma.slice(d.bagagli).map(y => y.b.id), d.base]; no(giro.slice(1).reduce((s, z, i) => s + min_(giro[i], z), 0) / 60 <= (lontano ? F.drive_h_far : F.drive_h) + .05, 'troppa guida con il passaggio in albergo'); }
    return guai;
  }

  // La visita in più di chi atterra presto (early_visits): solo il primo giorno, una sola e solo se no non c'erano visite; leggera, gratis, vicina, aperta, dopo l'albergo, mai di sera.
  // Il resto del viaggio è identico a quello senza la lista
  const inPiu = { casi: 0 };
  function visitaInPiu(x, V, r) {
    if (!r.ok) return [];
    const { D, route, tempi } = x, vecchi = ids(x.days), nuove = r.days.flatMap((d, i) => d.tappe.filter(t => !vecchi.includes(t.b.id)).map(t => ({ t, i }))), guai = [], no = (c, m) => c || guai.push('in più: ' + m); if (!nuove.length) return guai;
    inPiu.casi++;
    const [{ t, i }] = nuove, b = t.b, d = r.days[0], da = min(t.at), s = O.sole(D.dest, r.start, D.ll[b.id]);
    const n = Object.fromEntries(tempi.points.map((p, k) => [p, k])), porto = p => D.bases[p]?.porto, min_ = (a, z) => a === z ? 0 : (porto(a) === z || porto(z) === a ? 0 : tempi.min[n[porto(a) || a]][n[porto(z) || z]]) + (porto(a) ? D.bases[a].min : 0) + (porto(z) ? D.bases[z].min : 0);
    no(nuove.length === 1 && i === 0 && d.tappe.length === 1 && V.arrivo && route.early_visits?.includes(b.id), 'dove non deve');
    no(b.difficulty === 1 && b.duration_h <= 2 && b.cost_eur === 0 && !b.weather && !b.guide && !b.pickup && !b.book_ahead && !b.book_days_before && !b.book_opens_days, b.id + ' non è leggera, gratis e senza prenotare');
    const A = O.volo(V.arrivo, F), auto = ['car', '4x4'].includes(d.vehicle || route.vehicle), corsa = d.programma.filter(y => y.l).at(-1);
    const inAlbergo = corsa ? min(corsa.at) + corsa.l.hours * 60 : A.min + (D.dest.entry.border !== false ? F.exit_border_min : F.exit_min) + (auto ? F.car_out_min : 0) + min_(route.airport, d.base) * F.slow;
    no(min_(d.base, b.id) <= L.local_min, b.id + ' lontana dal primo letto');
    no(d.bagagli === d.programma.findIndex(y => y.b === b) && da >= inAlbergo + 45 + min_(d.base, b.id) * F.slow - 6, `${b.id} alle ${t.at}, in albergo alle ${O.ora(inAlbergo)}`);
    no(Array.isArray(b.open) ? da >= min(b.open[0]) && da <= min(b.open[1]) : b.open === 'any' || b.open === 'light' && da >= s.alba - 1 && da + b.duration_h * 60 <= s.tramonto + F.late_min, `${b.id} chiusa alle ${t.at}`);
    no(!t.chiuso && b.months.includes(Number(r.start.slice(5, 7))), b.id + ' chiusa quel giorno');
    no(da <= Math.min(18 * 60, Math.max(15 * 60, s.tramonto)), `${b.id} alle ${t.at}: è sera`);
    if (!auto) no(b.car_free && b.base === d.base, b.id + ' senza auto non si sa come arrivarci');
    no(r.frasi.some(f => f.startsWith('Atterrate presto:') && f.includes(b.name)), 'non è detta');
    const senza = O.adatta({ ...x, route: { ...route, early_visits: undefined } }, V);
    no(senza.ok && !senza.days[0].tappe.length && JSON.stringify([senza.days.slice(1), senza.perse, senza.offerta]) === JSON.stringify([r.days.slice(1), r.perse, r.offerta]), 'cambia anche il resto');
    return guai;
  }

  // ——— ogni percorso, a tutte le ore ———
  const ARR = Array.from({ length: 24 }, (_, i) => due((i + 5) % 24) + ':' + (i % 2 ? '30' : '00')), RIE = ['05:00', '07:15', '08:30', '10:00', '12:00', '15:00', '19:00', '23:30', '02:00'];
  // Il tempo di calcolo del processo, non quello dell'orologio: con tutte le prove insieme si aspetta il proprio turno, e l'attesa non è lentezza dell'app
  const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
  let lento = 0;
  for (const id in tutti) {
    if (process.argv[2] && !new RegExp(process.argv[2]).test(id)) continue;
    const guai = new Set(); let n = 0, si = 0, t0;
    for (const mese of tutti[id].route.months) for (const fatica of [2, 5]) {
      const x = caso(id, mese, 3, fatica); if (!x || fatica === 2 && JSON.stringify(ids(x.days)) === JSON.stringify(ids(caso(id, mese, 3, 5).days))) continue;   // gli stessi giorni si provano una volta sola
      const una = (V, che) => { t0 = cpu(); const r = O.adatta(x, V); let ms = cpu() - t0; for (let k = 0; k < 2 && ms > 200; k++) { t0 = cpu(); O.adatta(x, V); ms = Math.min(ms, cpu() - t0); } lento = Math.max(lento, ms); n++;   /* una pausa del computer non conta: si riprova */ if (!r.ok) { if (!r.perche || /undefined|null/.test(r.perche)) guai.add('rifiuto senza motivo ' + che); return; } si++; if (/undefined|NaN|null/.test(r.frasi.join() + r.conti)) guai.add('frase rotta ' + r.frasi); for (const g of [...controlla(x, V, r), ...dormono(x, r), ...primoGiorno(x, V, r), ...visitaInPiu(x, V, r), ...coerente(x, V, r)]) guai.add(`${mese} ${che}: ${g}`); };
      ARR.forEach((h, i) => { una(voli(x, h), h + ' -'); una(voli(x, h, RIE[i % RIE.length]), h + ' ' + RIE[i % RIE.length]); });
      for (const h of RIE) una(voli(x, null, h), '- ' + h);
      for (const piu of [-1, 1]) for (const [a, z] of [['09:00', '15:00'], ['18:00', '08:30'], ['23:00', '12:00']]) una(voli(x, a, z, piu), `${a} ${z} ${piu > 0 ? '+1' : '-1'}`);
    }
    prova(`${id}: ${n} voli, ${si} vanno bene, e tutti tornano con un altro conto`, si && !guai.size, [guai.size, ...guai].slice(0, 6));
  }
  // Il consiglio prima di comprare i voli: due orari qualsiasi dentro quelli consigliati, insieme, non fanno perdere niente. Le facoltative possono restare fuori solo se è detto
  const intere = (x, q = O.insieme(x)) => {
    const ore_ = L => L.flatMap(([a, z]) => Array.from({ length: (z - a) / 30 + 1 }, (_, i) => a + i * 30)), P = ore_(q.arrivo), Z = ore_(q.rientro), no = [], quando = (g, m) => O.piu(g, m >= 1440 ? 1 : 0) + 'T' + O.ora(m), estremi = L => [L[0], L.at(-1)];
    const coppie = P.length && Z.length ? [...estremi(P).flatMap(m => estremi(Z).map(n => [m, n])), ...Array.from({ length: 12 }, (_, i) => [P[i * 7 % P.length], Z[i * 11 % Z.length]])] : [];
    for (const [m, n] of coppie) { const r = O.adatta(x, { arrivo: quando(x.start, m), rientro: quando(O.piu(x.start, x.days.length - 1), n) }); if (!r.ok || r.perse.some(b => !q.fuori.has(b) || !b.optional)) no.push(`${x.start} ${O.ora(m)} e ${O.ora(n)}: ${r.ok ? r.perse.map(b => b.id) : r.perche}`); }
    return { no, coppie: coppie.length };
  };
  // Quando un viaggio non funziona l'app dice con quali ore funzionerebbe. Quelle ore si cercano per la via breve (chiede, in risolvi): provate una per una devono andare bene davvero
  { const M = [], q = m => O.ora(m); let quante = 0, rifiuti = 0;
    for (const id in tutti) { if (process.argv[2] && !new RegExp(process.argv[2]).test(id)) continue; const x = caso(id, tutti[id].route.months.at(-1), 9); if (!x) continue;
      const r = O.adatta(x, voli(x, '02:30', '05:00')); if (r.ok || !r.orari) continue; rifiuti++;
      for (const [dove, L] of Object.entries(r.orari)) for (const [a, z] of L || []) for (const m of new Set([a, a + Math.floor((z - a) / 60) * 30, z])) { quante++; const y = O.adatta(x, dove === 'arrivo' ? voli(x, q(m), '05:00') : voli(x, '02:30', q(m))); if (!y.ok) M.push(`${id} ${dove} ${q(m)}: ${y.perche}`); } }
    prova(`le ore proposte al posto di quelle che non vanno funzionano (${quante} ore, ${rifiuti} viaggi)`, !M.length, M.slice(0, 5)); }
  let consigli = 0; const falsi = [];
  for (const id in tutti) { if (process.argv[2] && !new RegExp(process.argv[2]).test(id)) continue; const M = tutti[id].route.months; for (const mese of new Set([M[0], M[M.length >> 1]])) { const x = caso(id, mese, 3 + mese % 7), c = x && intere(x); if (c?.coppie) { consigli++; falsi.push(...c.no.map(g => id + ' ' + g)); } } }
  prova(`il consiglio sulle ore vale per i due voli insieme: ${consigli} consigli`, (consigli || process.argv[2] && process.argv[3] !== '--solo-percorsi') && !falsi.length, [falsi.length, ...falsi.slice(0, 5)]);
  console.log(`      (una tappa dell'ultimo giorno passata al primo: ${alPrimo.casi} casi; una visita in più per chi atterra presto: ${inPiu.casi})`);
  prova(`la risposta più lenta arriva in ${Math.round(lento)} ms`, lento < 400, lento);

  // Una parte di prova-tutto.js: solo i suoi percorsi. Tutto il resto, da qui in giù e prima, è uguale per ogni parte e lo fa la prima
  if (process.argv[3] === '--solo-percorsi') { console.log(`\n${ok} prove su ${ok + ko} superate`); process.exit(ko ? 1 : 0); }

  // ——— gli esempi della proposta, sezione 7 ———
  let x = caso('is-ring-road', 7), r = fai(x, '16:00');
  prova('A. Islanda alle 16:00: in auto alle 17:30, la grotta non ci sta, si dorme lo stesso a Eldborg', r.ok && r.volo.arrivo.strada === '17:30' && !dove(r, 'is-vidgelmir') && r.days[0].base === 'eldborg' && r.perse.length === 1, r.frasi);
  prova('  con una notte in più la si vede', r.offerta?.torna[0].id === 'is-vidgelmir', r.offerta);
  // Il consiglio prima dei voli: le facoltative non contano, e si sa quali restano fuori
  const fuori = new Set(), dure = O.tutte(x, 'arrivo', true), molli = O.tutte(x, 'arrivo', true, fuori), dentro = ([a, z]) => molli.some(([da, fino]) => da <= a && z <= fino);
  prova('  le ore per le tappe principali comprendono quelle per tutte, e restano fuori solo facoltative', molli.length && dure.every(dentro) && [...fuori].every(b => b.optional), [dure, molli, [...fuori].map(b => b.id)]);
  r = fai(x, '16:00', '15:00', 1); prova('  e infatti: prima notte a Reykjavík, niente perso', r.ok && r.days.length === 12 && !r.perse.length && r.days[0].base === 'reykjavik' && dove(r, 'is-vidgelmir') === 2, r.frasi);
  r = fai(caso('is-ring-road', 9, 15), '16:00'); prova('  a metà settembre sarebbe buio: prima notte a Reykjavík', r.ok && r.days[0].base === 'reykjavik' && r.days[1].base === 'budardalur', r.frasi);
  x = caso('cr-vulcano-nuvole-pacifico', 2, 11); r = fai(x, null, '09:30');   // l'11, così Manuel Antonio cade di mercoledì: il martedì è chiuso
  prova('B. Costa Rica alle 09:30: ultima notte vicino all\'aeroporto, auto resa la sera prima, niente perso', r.ok && r.days[6].base === 'notte-SJO' && r.taxi.rientro && r.volo.rientro.entro === '06:30' && !r.perse.length && dove(r, 'cr-manuel-antonio') === 7, r.frasi);
  r = fai(x, null, '14:00'); prova('  alle 14:00 il viaggio resta com\'è', r.ok && !r.cambia && JSON.stringify(ids(r.days)) === JSON.stringify(ids(x.days)), r.frasi);
  r = fai(caso('no-settimana-dei-fiordi', 7), '19:00'); prova('Bergen alle 19:00: Bryggen e il Fløyen si vedono il giorno 6', r.ok && dove(r, 'no-bryggen') === 6 && dove(r, 'no-floyen') === 6 && !r.perse.length, r.frasi);
  r = fai(caso('al-canyon-riviera', 7), '16:00'); prova('Albania alle 16:00: Berat, la copertina, passa alla sera del giorno 2', r.ok && dove(r, 'al-berat') === 2, r.frasi);
  r = fai(caso('is-selvaggia', 7), '10:00'); prova('Islanda selvaggia: non funziona, si dice perché e si propone una notte in più', !r.ok && r.offerta && r.perche.length > 20, r);
  // Una sosta breve non salva la giornata: Súgandisey (mezz'ora) nel giorno di Látrabjarg (due ore e mezza). Se nel catalogo non c'è, si aggiunge qui
  const isola = (mese, giorno) => { const x = caso('is-selvaggia', mese, giorno), b = x.D.blocks['is-sugandisey'], t = { b, at: '08:00' }; if (x.days[1].tappe.some(y => y.b.id === b.id)) return x; return { ...x, days: x.days.map((d, i) => i === 1 ? { ...d, programma: [t, ...d.programma], tappe: [t, ...d.tappe] } : d) }; };
  r = ['10:00', '16:00', '20:30'].map(h => fai(isola(8), h)); prova('  resta solo una sosta breve e si perde la visita principale: non funziona, e si propone una notte in più', r.every(q => !q.ok && q.offerta && q.perche.length > 20), r.map(q => q.frasi || q.perche));
  r = fai(isola(9, 20), '16:00'); prova('  ma se una notte in più non si può avere, meglio la sosta breve che niente, e si dice che cosa si perde', r.ok && !r.offerta && dove(r, 'is-sugandisey') && !dove(r, 'is-latrabjarg') && /Látrabjarg/.test(r.frasi.join()), r);
  r = fai(caso('al-canyon-riviera', 6), null, '06:00'); prova('  tra due tappe da perdere si perde la più breve: Tirana resta, il passo di Llogara no', r.ok && dove(r, 'al-tirana') && !dove(r, 'al-llogara'), r.frasi);
  r = fai(caso('is-ring-road', 7), '23:30'); prova('  atterrando di sera tardi l\'anello d\'Islanda si fa ancora', r.ok, r);

  // ——— altro aeroporto ———
  x = caso('no-fiordi-grande-traversata:bergen', 7); r = fai(x, '10:00', '15:00');
  prova('altro aeroporto: si decolla da Bergen, con le 2 ore che chiede, e i giorni sono quelli della variante', r.ok && r.volo.rientro.entro === '13:00' && r.days.length === 12 && r.days.at(-2).base === 'bergen' && dove(r, 'no-floyen') === 11 && !dove(r, 'no-trollstigen'), r.frasi);
  r = fai(caso('no-bergen-alesund:contrario', 7), '10:00', '15:00'); prova('  al contrario: si atterra ad Ålesund e si riparte da Bergen', r.ok && r.days[0].base === 'alesund' && r.days.at(-2).base === 'bergen', r.frasi);
  r = fai(caso('nz-alpi-e-fiordi:contrario', 2), '13:00', '13:00', -1); prova('  al contrario in Nuova Zelanda resta il giorno leggero dopo il volo', !r.ok || r.days.some(d => d.keep), r.frasi);

  // ——— la notte accanto all'aeroporto (sleep dell'aeroporto) ———
  x = caso('is-ring-road', 7); r = fai(x, null, '07:30');
  prova('volo presto da Keflavík: ultima notte lì e non a Reykjavík, e si dice perché', r.ok && r.days.at(-2).base === 'notte-KEF' && r.frasi.some(f => /è a Keflavík, vicino all'aeroporto, e non a Reykjavík: per il volo/.test(f)), r.frasi);
  r = fai(x, null, '11:00'); prova('  con un volo più tardi si resta a Reykjavík', r.ok && r.days.at(-2).base === 'reykjavik', r.frasi);
  r = fai(x, '23:00', '15:00', 1); prova('  atterraggio alle 23 e una notte in più: la prima è a Keflavík, detta una volta sola', r.ok && r.days.length === 12 && r.days[0].base === 'notte-KEF' && r.days[0].title === 'Arrivo e notte a Keflavík' && r.frasi.filter(f => /notte è a/.test(f)).length === 1, [r.frasi, r.days?.[0].title]);
  r = fai(caso('cr-vulcano-nuvole-pacifico', 2), null, '12:00'); prova('  non serve se in aeroporto si va dopo le 8', r.ok && r.days[6].base !== 'notte-SJO', r.frasi);
  x = JSON.parse(JSON.stringify(caso('cr-vulcano-nuvole-pacifico', 2))); x.days.forEach(d => { d.tappe = d.programma.filter(t => t.b); }); delete x.D.bases['notte-SJO']; r = fai(x, null, '09:30');
  prova('  se il catalogo non dice dove, vale la base più vicina', r.ok && r.days[6].base === 'alajuela', r.frasi);

  // ——— senza auto: treni e autobus ———
  // Un viaggio finto, così le prove valgono anche se il catalogo cambia: aeroporto AAA, Lontana a 98 minuti di strada, Vicina a 47
  const finto = (cambia = () => {}) => {
    const ll = [34.6, 135.4], anno = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], base = (id, name) => ({ id, name, ll }), passa = (id, by, from, to, hours) => ({ id, by, from, to, both_ways: true, hours, months: anno });
    const posto = (id, b) => ({ id, name: 'Posto ' + id, base: b, ll, months: anno, duration_h: 2, open: ['08:00', '19:00'], photo: id, optional: false });
    const dest = { airports: [{ code: 'AAA', name: 'Aeroporto', ll }], bases: [base('lontana', 'Lontana'), base('vicina', 'Vicina')], entry: { border: true }, driving: null, timezone: 'Asia/Tokyo' };
    const B = Object.fromEntries([posto('uno', 'lontana'), posto('due', 'lontana'), posto('tre', 'vicina'), posto('quattro', 'vicina')].map(b => [b.id, b]));
    const K = { andata: passa('andata', 'train', 'AAA', 'lontana', 1.5), mezzo: passa('mezzo', 'train', 'lontana', 'vicina', 1), ritorno: passa('ritorno', 'train', 'AAA', 'vicina', 1) };
    const g = (title, dove, ...programma) => ({ title, art: 'x', base: dove, programma, tappe: programma.filter(y => y.b) });
    const route = { id: 'finto', vehicle: 'public', airport: 'AAA', months: anno, photo: 'uno' };
    const y = { D: { dest, blocks: B, links: K, bases: Object.fromEntries(dest.bases.map(b => [b.id, b])), places: { AAA: 'Aeroporto', lontana: 'Lontana', vicina: 'Vicina' }, ll: Object.fromEntries(['AAA', 'lontana', 'vicina', ...Object.keys(B)].map(k => [k, ll])) }, route, regole, tolte: [], start: '2027-04-10',
      tempi: { points: ['AAA', 'lontana', 'vicina', 'uno', 'due', 'tre', 'quattro'], min: [[0, 98, 47, 105, 105, 50, 50], [98, 0, 55, 15, 15, 60, 60], [47, 55, 0, 62, 62, 15, 15], [105, 15, 62, 0, 10, 65, 65], [105, 15, 62, 10, 0, 65, 65], [50, 60, 15, 65, 65, 0, 10], [50, 60, 15, 65, 65, 10, 0]] },
      days: [g('Arrivo e treno', 'lontana', { l: K.andata, at: '15:00' }), g('A Lontana', 'lontana', { b: B.uno, at: '10:00' }, { b: B.due, at: '16:00' }), g('Verso Vicina', 'vicina', { l: K.mezzo, at: '10:00' }, { b: B.tre, at: '14:00' }), g('A Vicina', 'vicina', { b: B.quattro, at: '10:00' }), g('Rientro', null, { l: K.ritorno, at: '09:00', back: true })] };
    cambia(y, K); return y;
  };
  const corsa = (r, i) => r.days?.at(i)?.programma.find(y => y.l) || {}, tutteLeOre = Array.from({ length: 48 }, (_, i) => O.ora(300 + i * 30));
  for (const [nome, y] of [['un viaggio finto', finto()], ...Object.values(tutti).filter(t => t.route.vehicle === 'public').map(t => [t.route.id, caso(t.route.id, t.route.months[0])])]) {
    const guai = new Set(), no = [];
    for (const h of tutteLeOre) for (const V of [voli(y, h), voli(y, null, h), voli(y, h, h)]) { const r = O.adatta(y, V); if (!r.ok) no.push([h, r.perche]); else for (const g of controlla(y, V, r)) guai.add(h + ': ' + g); }
    prova(`senza auto, ${nome}: ogni ora va bene, il treno segue il volo e i conti tornano`, !no.length && !guai.size, [no.slice(0, 2), ...guai].slice(0, 5));
  }
  x = finto(); r = fai(x, '16:00', '13:00'); prova('  atterraggio alle 16:00: treno alle 17:15, detto e da verificare; quello del ritorno resta alle 09:00', corsa(r, 0).at === '17:15' && corsa(r, 0).verifica && /treno per Lontana è verso le 17:15 e non alle 15:00/.test(r.frasi.join()) && corsa(r, -1).at === '09:00' && !corsa(r, -1).verifica && r.volo?.rientro.ferma === '09:00', r.frasi);
  r = fai(x, '22:30', '08:00'); prova('  alle 22:30: treno alle 23:45, e si dice che può non esserci; lo stesso alle 04:00 per il volo delle 08:00', corsa(r, 0).at === '23:45' && corsa(r, -1).at === '04:00' && r.cambia && r.frasi.filter(f => /non sappiamo se a quell'ora/.test(f)).length === 2, r.frasi);
  // Quando il catalogo dice la prima e l'ultima corsa (runs, runs_back) non si dice "non sappiamo": o c'è, o si dice qual è
  const conOre = (a, b, warning) => finto((y, K) => { Object.assign(K.andata, { runs: a, warning }); if (b) K.ritorno.runs_back = b; });
  r = fai(conOre(['05:30', '24:15'], ['03:30', '23:00']), '22:30', '08:00'); prova('  con la prima e l\'ultima corsa nel catalogo: alle 23:45 e alle 04:00 ci sono, e non si mette il dubbio', corsa(r, 0).at === '23:45' && corsa(r, -1).at === '04:00' && !/non sappiamo|ultimo|il primo/.test(r.frasi.join()), r.frasi);
  r = fai(conOre(['05:30', '21:40'], ['05:00', '23:00'], 'Dopo c\'è la 711.'), '22:30', '08:00'); prova('  se non ci sono si dice qual è l\'ultima, o la prima', /verso le 23:45, ma l'ultimo è alle 21:40\. Che cosa sappiamo .*la prima notte/.test(r.frasi.join()) && /verso le 04:00, ma il primo è alle 05:00\. Se non c'è altro.*l'ultima notte/.test(r.frasi.join()) && corsa(r, 0).verifica && corsa(r, -1).verifica, r.frasi);
  r = fai(conOre(['07:00', '21:40']), '05:20'); prova('  se la prima corsa parte entro un\'ora e mezza la si aspetta, senza cercare un albergo', corsa(r, 0).at === '07:00' && /Il primo treno per .* è alle 07:00\. Fuori dall'aeroporto sarete verso le 06:\d\d: basta aspettarlo/.test(r.frasi.join()) && !/albergo|non sappiamo/.test(r.frasi.join()), r.frasi);
  r = fai(conOre(['05:30', '21:40']), '03:20'); prova('  chi atterra di notte non aspetta la prima corsa: gli serve un letto', corsa(r, 0).at === '04:35' && /il primo è alle 05:30.*albergo/.test(r.frasi.join()), r.frasi);
  r = fai(conOre(['08:30', '21:40']), '05:20'); prova('  se manca di più no', /il primo è alle 08:30.*la prima notte/.test(r.frasi.join()), r.frasi);
  r = fai(conOre(['05:30', '21:40'], ['05:00', '19:00']), null, '23:50'); prova('  per l\'aeroporto si prende l\'ultima, e si aspetta là', corsa(r, -1).at === '19:00' && /L'ultimo treno per l'aeroporto parte da .* alle 19:00: arriverete circa \d+ minuti prima/.test(r.frasi.join()) && !/albergo/.test(r.frasi.join()), r.frasi);
  r = fai(conOre(['05:30', '19:00']), '19:30'); prova('  anche se l\'ultima è presto la sera', /ma l'ultimo è alle 19:00/.test(r.frasi.join()), r.frasi);
  r = fai(conOre(['05:30', '24:45']), '23:15'); prova('  dopo mezzanotte: alle 00:30 c\'è ancora', corsa(r, 0).at === '00:30' && !/ultimo/.test(r.frasi.join()), r.frasi);
  r = fai(x, '04:30'); prova('  atterraggio alle 04:30 della notte dopo: treno alle 05:45, forse troppo presto', corsa(r, 0).at === '05:45' && /ce n'è già uno/.test(r.frasi.join()), r.frasi);
  r = fai(x, null, '23:00'); prova('  decollo alle 23:00: non si va in aeroporto la mattina', corsa(r, -1).at === '19:00' && r.volo?.rientro.entro === '20:00', r.frasi);
  r = fai(x, '10:00', '13:00', 1); prova('  una notte in più: un giorno libero nella stessa città, i treni restano', r.ok && r.days.length === 6 && corsa(r, 0).l && corsa(r, -1).l && !controlla(x, voli(x, '10:00', '13:00', 1), r).length, r.frasi);
  // Le visite della sera, la notte prima di un volo che parte presto: in un'altra sera, o fuori e detto. Mai "questo viaggio non funziona", e mai di mattina
  const serata = (orario, at, cambia = () => {}) => finto((y, K) => {
    const B = y.D.blocks, g = (title, base, ...programma) => ({ title, art: 'x', base, programma, tappe: programma.filter(t => t.b) });
    B.quattro.open = orario; y.days[3] = g('Una sera a Vicina', 'vicina', { b: B.quattro, at }); cambia(y, B, g);
  }), giornoDi = (r, b) => r.days?.findIndex(d => d.tappe.some(t => t.b.id === b)), oraDiB = (r, b) => r.days?.flatMap(d => d.tappe).find(t => t.b.id === b)?.at;
  x = serata(['17:00', '20:30'], '19:00'); r = fai(x, null, '05:00');
  prova('una visita solo di sera prima di un decollo alle 05:00 va in un\'altra sera, e si dice', r.ok && giornoDi(r, 'quattro') === 2 && min(oraDiB(r, 'quattro')) >= 1020 && /^Posto quattro: ora è il giorno 3/m.test(r.frasi.join('\n')) && !/sera/.test(r.days[3].title) && !controlla(x, voli(x, null, '05:00'), r).length, r.frasi || r.perche);
  x = serata(['17:00', '20:30'], '19:00', (y, B) => { B.quattro.weather = 'sereno'; for (const b of ['uno', 'due', 'tre']) B[b].duration_h = 5; y.days[2].tappe[0].at = '16:00'; }); r = fai(x, null, '05:00');
  prova('  e se le altre sere sono piene resta fuori, si dice, e il viaggio si fa', r.ok && r.perse.some(b => b.id === 'quattro') && /Non ci sta: Posto quattro/.test(r.frasi.join()), r.frasi || r.perche);
  x = serata(['17:00', '20:30'], '19:00', y => { y.route.photo = 'quattro'; y.days[2].tappe[0].b.duration_h = 5; y.days[2].tappe[0].at = '16:00'; }); r = fai(x, null, '05:00');
  prova('  la visita della copertina invece non si perde mai', !r.ok || giornoDi(r, 'quattro') >= 0, r.frasi || r.perche);
  // Quello che si vede solo con il buio (open: "dark"): l'ora la dà il sole di quel giorno in quel posto
  const buio = (giorno, at) => { const y = serata('dark', at); y.start = giorno; return oraDiB({ days: O.conDate(y.days, giorno, y.D) }, 'quattro'); }, notteDi = giorno => O.sole(finto().D.dest, O.piu(giorno, 3), [34.6, 135.4]).buio;
  prova('con il buio: ogni data ha la sua ora, d\'estate più tardi', ['2027-01-10', '2027-04-10', '2027-06-18', '2027-12-10'].every(g => { const h = min(buio(g)); return h >= notteDi(g) && h < notteDi(g) + 5; }) && min(buio('2027-06-18')) > min(buio('2027-12-10')) + 90, ['2027-01-10', '2027-04-10', '2027-06-18', '2027-12-10'].map(g => buio(g)));
  prova('  un\'ora scritta vuol dire "non prima", e non resta niente di interno nel programma', buio('2027-12-10', '21:00') === '21:00' && buio('2027-06-18', '18:00') === buio('2027-06-18') && !JSON.stringify(O.conDate(serata('dark', '18:00').days, '2027-06-18', finto().D)).includes('voluta'), [buio('2027-12-10', '21:00'), buio('2027-06-18', '18:00')]);
  prova('  prima della data si legge "quando è buio"', O.oraDetta({ b: { open: 'dark' }, at: '21:00' }) === 'quando è buio', O.oraDetta({ b: { open: 'dark' }, at: '21:00' }));
  // Quello per cui si va al tramonto (open: "sunset"): il sole cala durante la visita, qualunque sia la data. La visita dura 2 ore, quindi il bordo è di mezz'ora
  { const cala = giorno => O.sole(finto().D.dest, O.piu(giorno, 3), [34.6, 135.4]).tramonto, quando = (giorno, at, cambia) => oraDiB({ days: O.conDate(serata('sunset', at, cambia).days, giorno, finto().D) }, 'quattro'), DATE = ['2027-01-10', '2027-04-10', '2027-06-18', '2027-12-10'];
    prova('al tramonto: in ogni data il sole cala durante la visita, con un\'ora scritta o senza', DATE.every(g => [undefined, '09:00', '18:00', '22:00'].every(at => { const h = min(quando(g, at)), t = cala(g); return h <= t - 29 && h + 120 >= t + 29; })), DATE.map(g => [O.ora(cala(g)), quando(g), quando(g, '18:00')]));
    prova('  un\'ora scritta che va già bene resta quella, e non resta niente di interno', quando('2027-04-10', '17:30') === '17:30' && !JSON.stringify(O.conDate(serata('sunset', '09:00').days, '2027-04-10', finto().D)).includes('voluta'), quando('2027-04-10', '17:30'));
    prova('  prima della data si legge "al tramonto"', O.oraDetta({ b: { open: 'sunset' }, at: '19:00' }) === 'al tramonto');
    const dopo = (y, B, g) => { y.days[3] = g('Una sera a Vicina', 'vicina', { b: B.quattro, at: '09:00' }, { b: B.tre, at: '12:00' }); y.days[2].programma.pop(); };
    prova('  un viaggio vecchio, con un\'altra visita dopo, tiene le sue ore', quando('2027-04-10', '09:00', dopo) === '09:00', quando('2027-04-10', '09:00', dopo));
    const y = serata('sunset', '18:00'); y.D.ll.quattro = [69.6, 18.9]; y.D.dest.timezone = 'Europe/Oslo'; prova('  con il sole di mezzanotte non si inventa un\'ora, e nemmeno quando il sole non sorge', ['2027-06-10', '2027-12-10'].every(g => O.conDate(y.days, g, y.D)[3].tappe[0].at === '18:00')); }
  x = serata('sunset', '17:30'); r = fai(x, null, '05:00');
  prova('  se un volo la sposta, va al tramonto di un\'altra sera, mai di mattina', r.ok && giornoDi(r, 'quattro') === 2 && Math.abs(min(oraDiB(r, 'quattro')) + 60 - O.sole(x.D.dest, '2027-04-12', [34.6, 135.4]).tramonto) <= 36 && !controlla(x, voli(x, null, '05:00'), r).length, r.frasi || r.perche);
  { const y = serata('dark'); y.D.ll.quattro = [69.6, 18.9]; y.D.dest.timezone = 'Europe/Oslo'; const h = O.conDate(y.days, '2027-06-10', y.D)[3].tappe[0]; prova('  dove d\'estate non fa mai buio non si inventa un\'ora', !h.at && O.sole(y.D.dest, '2027-06-13', y.D.ll.quattro).buio === Infinity, h.at); }
  for (const g of ['2027-01-10', '2027-06-18']) { x = serata('dark'); x.start = g; const guai = []; let ok = 0;
    for (const a of [null, '09:00', '16:00']) for (const d of [null, '05:00', '08:00', '13:00', '20:00']) { if (!a && !d) continue; const V = voli(x, a, d); r = O.adatta(x, V); if (r.ok) { ok++; guai.push(...controlla(x, V, r)); } else guai.push(`${a} ${d}: ${r.perche}`); }
    prova(`  con i voli, dal ${g}: mai con la luce, mai un viaggio rifiutato`, ok === 14 && !guai.length, guai.slice(0, 4)); }
  // Chi va a letto tardi: la tappa che arriva la mattina dopo aspetta le ore di riposo
  x = finto((y, K) => { const B = y.D.blocks, g = (title, base, ...programma) => ({ title, art: 'x', base, programma, tappe: programma.filter(t => t.b) }); for (const b of ['uno', 'due']) B[b].car_free = true;
    B.uno.open = ['08:00', '11:30']; B.due.open = 'dark'; y.route.photo = 'quattro';
    y.days[1] = g('A Lontana', 'lontana', { b: B.uno, at: '09:00' }, { b: B.due, at: '22:45' }); y.days[2] = g('Verso Vicina', 'vicina', { l: K.mezzo, at: '14:00' }, { b: B.tre, at: '16:00' }); });
  { const V = voli(x, '01:00', null); r = O.adatta(x, V); prova('  dopo una sera che finisce tardi la visita spostata aspetta le ore di riposo', r.ok && giornoDi(r, 'uno') === 2 && min(oraDiB(r, 'uno')) >= 590 && !controlla(x, V, r).length, r.ok ? [r.frasi, controlla(x, V, r)] : r.perche); }
  // Una notte in treno: quel giorno non ha un letto. Le ore a bordo non allungano la giornata, e la mattina dopo si comincia quando si arriva, senza 9 ore di riposo. quale: il giorno che finisce sul treno
  const notturno = (quale, at = '19:30', cambia = () => {}) => finto((y, K) => {
    const B = y.D.blocks, g = (title, base, ...programma) => ({ title, art: 'x', base, programma }), n = { ...K.mezzo, id: 'notturno', hours: 11, overnight: true }; y.D.links.notturno = n; for (const b of Object.values(B)) b.difficulty = 1;
    y.days = [
      () => [g('Arrivo e subito il treno', null, { l: K.andata, at: '15:00' }, { l: n, at }), g('Vicina', 'vicina', { b: B.tre, at: '14:00' }), g('Ancora Vicina', 'vicina', { b: B.quattro, at: '10:00' }), g('Verso Lontana', 'lontana', { l: K.mezzo, at: '10:00', back: true }, { b: B.uno, at: '14:00' }), g('Rientro', null, { l: K.andata, at: '12:00', back: true })],
      () => [g('Arrivo e treno', 'lontana', { l: K.andata, at: '15:00' }), g('Posto uno e la notte in treno', null, { b: B.uno, at: '10:00' }, { b: B.due, at: '16:00' }, { l: n, at }), g('Vicina', 'vicina', { b: B.tre, at: '14:00' }), g('Ancora Vicina', 'vicina', { b: B.quattro, at: '10:00' }), g('Rientro', null, { l: K.ritorno, at: '12:00', back: true })],
      () => [g('Arrivo e treno', 'vicina', { l: K.ritorno, at: '15:00' }), g('Vicina', 'vicina', { b: B.tre, at: '10:00' }), g('Verso Lontana', 'lontana', { l: K.mezzo, at: '10:00', back: true }, { b: B.uno, at: '14:00' }), g('Posto due e la notte in treno', null, { b: B.due, at: '10:00' }, { l: n, at }), g('Un ultimo posto', null, { b: B.quattro, at: '09:00' }, { l: K.ritorno, at: '12:00', back: true })]
    ][quale](); cambia(y, B, n); y.days.forEach(d => { d.tappe = d.programma.filter(t => t.b); });
  });
  const orarioNotte = r => r.days?.flatMap(d => d.programma).find(y => y.l?.overnight)?.at;
  for (const [k, nome] of ['il primo giorno', 'il giorno 2', 'il penultimo giorno'].entries()) {
    const y = notturno(k), guai = new Set(), no = { arrivo: [], rientro: [] };
    for (const h of tutteLeOre) for (const [dove_, V] of [['arrivo', voli(y, h)], ['rientro', voli(y, null, h)]]) { const r = O.adatta(y, V); if (!r.ok) no[dove_].push(h); else { for (const g of controlla(y, V, r)) guai.add(h + ': ' + g); if (orarioNotte(r) !== '19:30') guai.add(h + ': il treno di notte ha cambiato ora'); } }
    // Con il treno il primo giorno si perde solo atterrando dopo le 16:45 (75 minuti per uscire, un'ora e mezza di treno). Con il treno la notte prima si arriva alle 06:30: un'ora per l'aeroporto, tre prima del decollo
    const attesi = [t => t > 1005, () => false, () => false][k], perI = [() => false, () => false, t => t < 630][k], dopoLe5 = h => min(h) < 300 ? min(h) + 1440 : min(h);
    prova(`una notte in treno, ${nome}: le ore di volo che vanno bene, e i conti tornano`, !guai.size && no.arrivo.every(h => attesi(dopoLe5(h))) && tutteLeOre.filter(h => attesi(dopoLe5(h))).length === no.arrivo.length && no.rientro.every(h => perI(dopoLe5(h))) && tutteLeOre.filter(h => perI(dopoLe5(h))).length === no.rientro.length, { guai: [...guai].slice(0, 4), arrivo: no.arrivo.join(' '), rientro: no.rientro.join(' ') });
  }
  r = fai(notturno(0), '18:00'); prova('  chi atterra tardi per il treno di notte lo perde, e si dice', !r.ok && /perdereste l'autobus o il treno/.test(r.perche), r.perche || r.frasi);
  const perde = notturno(1, '19:30', (y, B) => { B.due.open = ['08:00', '12:00']; y.days[1].programma = [{ b: B.due, at: '10:00' }, { b: B.uno, at: '15:00' }, y.days[1].programma.at(-1)]; y.days[1].title = 'Posto due e la notte in treno'; });
  r = fai(perde, '01:30'); prova('  una tappa persa: il titolo dice dove si va, non quello che non si vede più', r.ok && r.perse.map(b => b.id).join() === 'due' && r.days[1].title === 'Verso Vicina, di notte' && orarioNotte(r) === '19:30' && !controlla(perde, voli(perde, '01:30'), r).length, [r.days?.[1].title, r.frasi || r.perche]);
  // Il treno arriva alle 10:40: la tappa che l'ultimo giorno perde va quella mattina, ma non prima
  const tardi_ = notturno(1, '23:40', (y, B) => { y.days[2].programma = [{ b: B.tre, at: '16:30' }]; y.days[3].keep = true; y.days[3].programma = [{ b: B.quattro, at: '08:00' }]; B.quattro.duration_h = 9; y.days[1].programma.splice(1, 1); B.due.base = 'vicina'; y.tempi.min[4][2] = y.tempi.min[2][4] = y.tempi.min[4][5] = y.tempi.min[5][4] = 15; B.due.car_free = true; y.days[4].programma.unshift({ b: B.due, at: '09:00' }); }), rT = fai(tardi_, null, '11:00');
  prova('  una tappa spostata la mattina dopo non comincia prima che il treno arrivi', rT.ok && dove(rT, 'due') === 3 && min(rT.days[2].tappe.find(t => t.b.id === 'due').at) >= 655 && !controlla(tardi_, voli(tardi_, null, '11:00'), rT).length, [dove(rT, 'due'), rT.days?.[2].tappe.map(t => t.b.id + ' ' + t.at), rT.frasi || rT.perche]);
  r = fai(notturno(2), '10:00', '15:00', 1); prova('  un giorno in più dopo l\'ultima notte in treno: libero, dove il treno arriva', r.ok && r.days.length === 6 && r.days[3].base === null && r.days[4].base === 'vicina' && r.days[4].title === 'Un giorno in più a Vicina' && corsa(r, -1).l, r.frasi || r.perche);
  r = fai(notturno(0), '10:00', '15:00', 1); prova('  e se il treno di notte è il primo giorno, si aggiunge alla fine', r.ok && r.days.length === 6 && r.days[0].base === null && r.days[4].title === 'Un giorno in più a Lontana', r.frasi || r.perche);
  // ——— un orario che cambia in una data ———
  const orarioDi = (y, id) => y.days.flatMap(d => d.programma).filter(t => (t.b || t.l).id === id), metti = (y, id, quando, prima) => { for (const t of orarioDi(y, id)) t.cambio = [quando, prima, t.at]; return y; }, oraDi = (r, id) => r.days?.flatMap(d => d.programma).find(t => (t.b || t.l)?.id === id)?.at;
  {
    const il12 = quando => metti(finto(), 'mezzo', quando, '08:20'), senza = quando => { const y = il12(quando); return oraDi({ days: O.conDate(y.days, y.start) }, 'mezzo'); };
    prova('un orario che cambia in una data, senza voli: il giorno prima vale quello vecchio, da quel giorno quello nuovo', senza('2027-04-13') === '08:20' && senza('2027-04-12') === '10:00' && senza('2027-04-11') === '10:00' && O.conDate(finto().days, '2027-04-10').every((d, i) => JSON.stringify(d) === JSON.stringify(finto().days[i])), ['2027-04-13', '2027-04-12', '2027-04-11'].map(senza));
    const tutteOk = (y, piu, id = 'mezzo') => { const guai = new Set(), viste = new Set(); for (const h of tutteLeOre) for (const V of piu ? [voli(y, h, '15:00', piu), voli(y, '10:00', h, piu)] : [voli(y, h), voli(y, null, h), voli(y, h, h)]) { const r = O.adatta(y, V); if (!r.ok) continue; const i = r.days.findIndex(d => d.programma.some(t => t.l?.id === id)); viste.add(i + 1 + ' ' + oraDi(r, id)); for (const g of [...controlla(y, V, r), ...coerente(y, V, r)]) guai.add(h + ': ' + g); } return { guai: [...guai].slice(0, 4), viste: [...viste].sort().join() }; };
    const a = tutteOk(il12('2027-04-13')), b = tutteOk(il12('2027-04-12')); prova('  con i voli, a ogni ora', !a.guai.length && !b.guai.length && a.viste === '3 08:20' && b.viste === '3 10:00', [a, b]);
    // Una notte in più all'inizio porta il treno al 13: se l'orario cambia proprio il 13 vale quello nuovo. Una in meno lo porta all'11
    const piu = tutteOk(metti(finto(y => { y.days[4].keep = true; }), 'mezzo', '2027-04-13', '08:20'), 1); prova('  con una notte in più il treno passa la data, e prende l\'ora nuova; se la notte è alla fine resta quella vecchia', !piu.guai.length && piu.viste === '3 08:20,4 10:00', piu);
    const corto = tutteOk(metti(finto(y => { y.route.photo = 'quattro'; }), 'mezzo', '2027-04-12', '08:20'), -1); prova('  con un giorno in meno torna indietro, e prende quella vecchia', !corto.guai.length && corto.viste === '2 08:20', corto);
    // Due giornate scambiate per una chiusura: la gita in autobus va dal 12 al 13
    const gita = quando => metti(finto((y, K) => { const l = { ...K.mezzo, id: 'giro', by: 'bus', from: 'lontana', to: 'uno', hours: .5 }, B = y.D.blocks, g = (title, base, ...programma) => ({ title, art: 'x', base, programma, tappe: programma.filter(t => t.b) }); y.D.links.giro = l; y.D.places.uno = 'Posto uno'; B.due.closed_dates = ['2027-04-13']; y.days = [y.days[0], g('Libero', 'lontana'), g('Gita', 'lontana', { l, at: '08:00' }, { b: B.uno }, { l, at: '16:00', back: true }), g('Posto due', 'lontana', { b: B.due, at: '10:00' }), g('Rientro', null, { l: K.andata, at: '12:00', back: true })]; }), 'giro', quando, '07:30');
    const sc = O.adatta(gita('2027-04-13'), null), scV = fai(gita('2027-04-13'), '10:00', '15:00'), fermo = O.adatta(gita('2027-04-14'), null); prova('  due giornate scambiate per una chiusura: la corsa prende l\'ora del giorno dove va', sc?.days[3].title === 'Gita' && sc.days[3].programma.map(t => t.at).join() === '08:00,,16:00' && scV.ok && oraDi(scV, 'giro') === '08:00' && oraDi(fermo, 'giro') === '07:30', [sc?.days.map(d => d.title), oraDi(sc, 'giro'), oraDi(scV, 'giro'), oraDi(fermo, 'giro')]);
    // Una tappa che si sposta da sola prende l'ora scritta per il giorno dove va
    const sola = finto((y, K) => { const B = y.D.blocks, g = (title, base, ...programma) => ({ title, art: 'x', base, programma, tappe: programma.filter(t => t.b) }); y.tempi.min[4][2] = y.tempi.min[2][4] = y.tempi.min[4][6] = y.tempi.min[6][4] = 15; B.due.car_free = B.quattro.car_free = true; B.due.base = 'vicina'; y.route.photo = 'tre'; B.quattro.closed_dates = ['2027-04-12'];
      y.days = [g('Arrivo e treno', 'vicina', { l: K.ritorno, at: '15:00' }), g('Vicina', 'vicina', { b: B.tre, at: '10:00' }), g('Un ultimo giorno pieno', 'vicina', { b: B.due, at: '10:00' }, { b: B.quattro, at: '14:00' }), g('Rientro', null, { l: K.ritorno, at: '12:00', back: true })]; }); metti(sola, 'quattro', '2027-04-12', '16:00');
    const so = O.adatta(sola, null); prova('  una tappa spostata da sola prende l\'ora del giorno dove va', dove(so, 'quattro') === 2 && oraDi(so, 'quattro') === '16:00', so && [dove(so, 'quattro'), oraDi(so, 'quattro'), so.date]);
    // Il treno di notte: con l'ora vecchia arriva alle 10:40, e la mattina dopo si comincia più tardi
    const notte_ = quando => { const y = notturno(1, '19:30', (y, B) => { y.days[2].programma = [{ b: B.tre, at: '08:00' }]; }); return metti(y, 'notturno', quando, '23:40'); }, prima_ = fai(notte_('2027-04-12'), '10:00', '18:00'), dopo_ = fai(notte_('2027-04-11'), '10:00', '18:00'), N1 = tutteOk(notte_('2027-04-12'), 0, 'notturno'), N2 = tutteOk(notte_('2027-04-11'), 0, 'notturno');
    const sveglia = quando => { const y = notte_(quando); return O.officina(y).scritti[2].parte; };
    prova('  un treno di notte: il giorno dopo comincia quando arriva quello di quella data', orarioNotte(prima_) === '23:40' && orarioNotte(dopo_) === '19:30' && sveglia('2027-04-12') === 640 && sveglia('2027-04-11') === 390 && !N1.guai.length && !N2.guai.length, [orarioNotte(prima_), orarioNotte(dopo_), sveglia('2027-04-12'), sveglia('2027-04-11'), N1, N2]);
    const t = { at: '07:56', cambio: ['2099-03-15', '08:23', '07:56'], l: {} }, G = ['2099-03-10', '2099-03-14'], H = ['2099-03-15', '2099-03-20'];
    prova('  prima di scegliere la data: una sola ora se si sa, se no tutte e due', O.oraDetta(t, G) === 'ore 08:23' && O.oraDetta(t, H) === 'ore 07:56' && [[...G, ...H], [], undefined].every(L => O.oraDetta(t, L) === 'ore 08:23, dal 15 marzo 2099 ore 07:56') && O.oraDetta({ at: '10:00' }) === 'ore 10:00' && O.oraDetta({}) === '', [G, H, undefined].map(L => O.oraDetta(t, L)));
    prova('  l\'orario nuovo si dice solo finché chi controlla trova ancora quello vecchio', O.orarioNuovo(t, H[0]) === 'È l\'orario nuovo, che vale dal 15 marzo 2099: fino al 14 marzo si parte alle 08:23.' && !O.orarioNuovo(t, G[1]) && !O.orarioNuovo({ ...t, cambio: ['2026-03-15', '08:23', '07:56'] }, '2099-01-01') && !O.orarioNuovo({ at: '10:00' }, H[0]), O.orarioNuovo(t, H[0]));
  }
  // Il giorno 2 si va in un posto in autobus e si torna: chi è arrivato di notte esce tardi
  const inGiro = altro => finto((y, K) => { const l = { ...K.mezzo, id: 'giro', by: 'bus', from: 'lontana', to: 'uno', hours: .5, both_ways: true, ...altro }; y.D.links.giro = l; y.D.places.uno = 'Posto uno'; y.days[1] = { ...y.days[1], programma: [{ l, at: '08:00' }, { b: y.D.blocks.uno }, { l, at: '16:00', back: true }], tappe: [{ b: y.D.blocks.uno }] }; });
  const andata = r => r.days?.[1].programma[0] || {};
  r = fai(inGiro(), '23:30'); prova('  un autobus con la sua ora: se si perde si dice, e non si parla di traghetti', !r.ok && /perdereste l'autobus o il treno/.test(r.perche), r);
  r = fai(inGiro({ every_min: 40 }), '23:30'); prova('  un autobus che passa spesso: si prende quello dopo, e si dice', r.ok && min(andata(r).at) > 480 && (min(andata(r).at) - 480) % 40 === 0 && andata(r).verifica && /Autobus da Lontana a Posto uno: verso .* e non alle 08:00\. Ce n'è uno più o meno ogni 40 minuti/.test(r.frasi.join()) && !controlla(inGiro({ every_min: 40 }), voli(inGiro(), '23:30'), r).length, r.frasi || r);
  r = fai(inGiro({ every_min: 40, runs: ['06:00', '08:20'] }), '23:30'); prova('  ma non dopo l\'ultimo', !r.ok && /perdereste l'autobus/.test(r.perche), r.frasi || r);
  r = fai(inGiro({ every_min: 40 }), '15:00'); prova('  chi arriva in tempo prende il suo', andata(r).at === '08:00' && !andata(r).verifica, r.frasi);
  // ——— il primo giorno vuoto: chi atterra presto ci trova la tappa che l'ultimo giorno perde ———
  // Si dorme sempre a Lontana, vicino a casa (niente volo di notte). Giorno 2 posto uno, giorno 3 gita in treno, ultimo giorno posto due e poi il treno
  const conDue = (cambia = () => {}, fuso_ = 'Europe/Rome') => finto((y, K) => {
    const B = y.D.blocks, g = (title, base, ...programma) => ({ title, art: 'x', base, programma }); y.D.dest.timezone = fuso_; if (fuso_ === 'Europe/Rome') for (const k in y.D.ll) y.D.ll[k] = [41.9, 12.5]; for (const b of Object.values(B)) b.difficulty = 1;
    y.days = [g('Arrivo e treno', 'lontana', { l: K.andata, at: '15:00' }), g('A Lontana', 'lontana', { b: B.uno, at: '10:00' }), g('Una gita', 'lontana', { l: K.mezzo, at: '08:30' }, { b: B.tre, at: '10:00' }, { b: B.quattro, at: '13:00' }, { l: K.mezzo, at: '16:00', back: true }), g('Ultima passeggiata', null, { b: B.due, at: '10:00' }, { l: K.andata, at: '14:00', back: true })];
    cambia(y, B.due); y.days.forEach(d => { d.tappe = d.programma.filter(t => t.b); });
  });
  const primoSi = (r, ora_) => r.ok && dove(r, 'due') === 1 && r.days[0].tappe.at(-1).at === ora_ && !r.perse.length, primoNo = r => r.ok && dove(r, 'due') !== 1;
  x = conDue(); r = fai(x, '10:00', '11:00');
  prova('ultimo giorno troppo corto, atterraggio alle 10:00: la tappa va al primo giorno, dopo il treno, l\'albergo e tre quarti d\'ora', primoSi(r, '13:50') && /Posto due: ora è il giorno 1 \(10 aprile\), verso le 13:50, e non il giorno 4, dopo aver lasciato i bagagli in albergo\./.test(r.frasi.join(' ')) && r.volo.arrivo.bagagli && r.days[0].programma.length === 2 && r.days[3].title === 'Rientro da Aeroporto' && !controlla(x, voli(x, '10:00', '11:00'), r).length && !primoGiorno(x, voli(x, '10:00', '11:00'), r).length, r.frasi || r);
  r = fai(x, '05:30', '11:00'); prova('  atterrando prestissimo resta alla sua ora', primoSi(r, '10:00'), r.frasi || r);
  prova('  se l\'ultimo giorno ci sta, o non si sa quando si atterra, il primo resta com\'è', dove(fai(x, '10:00', '20:00'), 'due') === 4 && primoNo(fai(x, null, '11:00')) && !fai(x, '10:00', '20:00').volo.arrivo.bagagli);
  prova('  atterrando di sera va altrove, come prima', primoNo(fai(x, '16:00', '11:00')) && primoNo(fai(x, '23:00', '11:00')), [fai(x, '16:00', '11:00').frasi, fai(x, '23:00', '11:00').frasi]);
  r = fai(conDue((y, b) => { b.duration_h = 1; b.closed_dates = ['04-11/04-12']; }), '15:00', '11:00'); prova('  la sera dell\'arrivo si riempie solo se altrimenti la tappa si perde', primoSi(r, '18:50') && primoNo(fai(conDue((y, b) => { b.duration_h = 1; }), '15:00', '11:00')), r.frasi || r);
  const inverno = conDue(); inverno.start = '2027-12-10'; prova('  e nemmeno quando è già buio: alle 17:50 ad aprile sì, a dicembre no', primoSi(fai(conDue(), '14:00', '11:00'), '17:50') && primoNo(fai(inverno, '14:00', '11:00')) && primoSi(fai(inverno, '10:00', '11:00'), '13:50'), [fai(conDue(), '14:00', '11:00').frasi, fai(inverno, '14:00', '11:00').frasi]);
  for (const [come, cambia_, fuso_] of [
    ['si prenota', (y, b) => { b.book_ahead = true; }], ['si prenota giorni prima', (y, b) => { b.book_days_before = 10; }], ['vuole una guida', (y, b) => { b.guide = true; }], ['dipende dal tempo', (y, b) => { b.weather = true; }], ['ha un\'ora sola, più presto', (y, b) => { b.open = ['09:00', '09:30']; }],
    ['un altro giorno la nomina nel piano B', y => { y.D.blocks.due.name = 'Torre Azzurra'; y.days[1].plan_b = 'Con la pioggia si va alla Torre Azzurra.'; }], ['un altro giorno la nomina nel titolo', y => { y.D.blocks.due.name = 'Torre Azzurra'; y.days[2].title = 'Una gita, poi la torre azzurra'; }],
    ['è chiusa il giorno dell\'arrivo', (y, b) => { b.closed_dates = ['04-10']; }], ['è chiusa quel mese', (y, b) => { b.months = [5]; }], ['è faticosa', (y, b) => { b.difficulty = 3; }], ['non ci si arriva senza auto', (y, b) => { b.car_free = false; }], ['è lontana dal primo letto', y => { const n = y.tempi.points.indexOf('due'); y.tempi.min[1][n] = y.tempi.min[n][1] = 41; }],
    ['il volo era di notte, da lontano, e la visita è lunga', (y, b) => { b.duration_h = 2.5; }, 'Asia/Tokyo'], ['il volo era di notte, da lontano, e si cammina', (y, b) => { b.difficulty = 2; }, 'Asia/Tokyo'], ['sposterebbe una tappa del primo giorno', (y, b) => { b.open = ['08:00', '14:00']; b.closed_dates = ['04-11/04-12']; const T = y.tempi.min; for (const k of [1, 4]) T[k][6] = T[6][k] = 15; y.days[0].programma[0].at = '08:00'; y.days[0].programma.push({ ...y.days[2].programma.splice(2, 1)[0], at: '14:00' }); }],
    ['il primo giorno pesa più dell\'altro', y => { const T = y.tempi.min, q = y.days[2].programma.splice(2, 1)[0]; for (const k of [1, 4]) T[k][6] = T[6][k] = 15; q.b.duration_h = 3; y.days[0].programma[0].at = '08:00'; y.days[0].programma.push({ ...q, at: '16:00' }); }],
    ['il primo giorno è pieno', y => { y.L = 0; y.days[0].programma.push(...['quattro', 'tre', 'uno'].map(k => ({ b: { ...y.D.blocks.due, id: 'due', name: 'Altro ' + k } }))); }]
  ]) { const y = conDue(cambia_, fuso_), q = fai(y, '10:00', '11:00'); prova(`  non ci va se ${come}`, !q.ok || !q.days[0].programma.some(t => t.b === y.D.blocks.due), q.frasi || q); }
  prova('  una parola che è anche nel nome di una tappa di quel giorno parla di quella: la tappa ci va', primoSi(fai(conDue(y => { y.D.blocks.due.name = 'Cattedrale di legno'; y.D.blocks.uno.name = 'Cattedrale Artica'; y.days[1].title = 'La cattedrale'; }), '10:00', '11:00'), '13:50'));
  // In auto: vicino all'aeroporto non basta, ci vuole vicino al primo letto
  const inAuto2 = minuti => conDue(y => { const n = y.tempi.points.indexOf('due'), T = y.tempi.min; T[0][n] = T[n][0] = 20; T[1][n] = T[n][1] = minuti; y.route.vehicle = 'car'; y.days.forEach(d => { d.programma = d.programma.filter(t => t.b); }); });
  prova('  in auto ci va se è vicina al primo letto, non se è solo vicina all\'aeroporto', dove(fai(inAuto2(30), '09:30', '10:00'), 'due') === 1 && dove(fai(inAuto2(80), '09:30', '10:00'), 'due') !== 1, [30, 80].map(m => fai(inAuto2(m), '09:30', '10:00')).map(q => q.frasi || q));
  // L'ultima notte è a Vicina: il posto due si vede arrivando in treno, quindi non si sa se da Lontana ci si va a piedi
  const daVicina = car_free => conDue((y, b) => { b.car_free = car_free; y.days[2].base = 'vicina'; y.days[2].programma.pop(); y.days[3].programma.unshift({ l: y.D.links.mezzo, at: '08:00', back: true }); });
  prova('  senza auto, un posto dove si arriva in treno ci va solo con car_free', primoNo(fai(daVicina(), '10:00', '14:00')) && primoSi(fai(daVicina(true), '10:00', '14:00'), '13:50'), [undefined, true].map(c => fai(daVicina(c), '10:00', '14:00')).map(q => q.frasi || q));
  // ——— il primo giorno vuoto: se l'ultimo non dà niente, una visita leggera dalla lista del percorso (early_visits) ———
  // Come sopra, con due posti vicini a casa che nessun giorno usa. Con il decollo alle 20:00 l'ultimo giorno ci sta, e il primo resta vuoto
  const conLista = (cambia = () => {}, fuso_) => conDue(y => {
    for (const id of ['extra', 'altro']) {
      y.D.blocks[id] = { ...y.D.blocks.uno, id, name: 'Posto ' + id, difficulty: 1, duration_h: 1, cost_eur: 0, car_free: true }; y.D.ll[id] = y.D.ll.uno;
      y.tempi.points.push(id); y.tempi.min.forEach(riga => riga.push(riga[3])); y.tempi.min.push([...y.tempi.min[3]]);
    }
    y.route.early_visits = ['extra', 'altro']; cambia(y, y.D.blocks.extra);
  }, fuso_);
  const primo = r => r.days?.[0].tappe.map(t => t.b.id).join();
  x = conLista(); r = fai(x, '10:00', '20:00');
  prova('primo giorno vuoto e ultimo giorno che ci sta, atterraggio alle 10:00: c\'è la prima visita della lista, una sola, dopo il treno e l\'albergo, ed è detto', r.ok && primo(r) === 'extra' && r.days[0].tappe[0].at === '13:50' && r.days[0].tappe[0].inPiu && r.volo.arrivo.bagagli && r.days[0].bagagli === 1 && !r.perse.length && r.frasi.includes('Atterrate presto: il giorno 1 (10 aprile) abbiamo aggiunto Posto extra, verso le 13:50, dopo aver lasciato i bagagli in albergo.') && !controlla(x, voli(x, '10:00', '20:00'), r).length && !visitaInPiu(x, voli(x, '10:00', '20:00'), r).length, [r.frasi, visitaInPiu(x, voli(x, '10:00', '20:00'), r)]);
  prova('  atterrando nel pomeriggio, di sera o di notte no, e nemmeno se non si sa quando', ['16:00', '23:00', '02:00', null].every(h => !primo(fai(x, h, '20:00'))), ['16:00', '23:00', '02:00', null].map(h => primo(fai(x, h, '20:00'))));
  prova('  se al primo giorno va già la tappa dell\'ultimo, non se ne aggiunge un\'altra', primo(fai(x, '10:00', '11:00')) === 'due', primo(fai(x, '10:00', '11:00')));
  prova('  se il primo giorno ha già una visita scritta, nessuna aggiunta', primo(fai(conLista(y => { y.days[0].programma.push({ b: y.D.blocks.uno }); y.days[1].programma = []; }), '10:00', '20:00')) === 'uno');
  for (const [come, cambia_, fuso_] of [
    ['si prenota', (y, b) => { b.book_ahead = true; }], ['vuole una guida', (y, b) => { b.guide = true; }], ['dipende dal tempo', (y, b) => { b.weather = true; }], ['vi vengono a prendere', (y, b) => { b.pickup = true; }],
    ['si paga', (y, b) => { b.cost_eur = 5; }], ['non si sa quanto costa', (y, b) => { b.cost_eur = null; }], ['è faticosa', (y, b) => { b.difficulty = 2; }], ['dura più di due ore', (y, b) => { b.duration_h = 2.5; }],
    ['è chiusa quel giorno', (y, b) => { b.closed_dates = ['04-10']; }], ['è chiusa quel mese', (y, b) => { b.months = [5]; }], ['non si sa quando apre', (y, b) => { delete b.open; }], ['apre solo la sera', (y, b) => { b.open = ['18:30', '20:00']; }],
    ['non ci si arriva senza auto', (y, b) => { delete b.car_free; }], ['è lontana dal primo letto', y => { const n = y.tempi.points.indexOf('extra'); y.tempi.min[1][n] = y.tempi.min[n][1] = 41; }], ['è già in un altro giorno', (y, b) => { y.days[1].programma = [{ b, at: '10:00' }]; }]
  ]) { const y = conLista(cambia_, fuso_); r = fai(y, '10:00', '20:00'); prova(`  se la prima della lista ${come} si prende la seconda`, r.ok && primo(r) === 'altro' && !visitaInPiu(y, voli(y, '10:00', '20:00'), r).length, r.frasi || r); }
  x = conLista(y => { y.route.early_visits = ['non-ce', 'extra']; y.D.blocks.extra.cost_eur = 3; }); r = fai(x, '10:00', '20:00');
  prova('  se non ne va bene nessuna il viaggio è quello di prima, e non si dice niente', r.ok && !primo(r) && JSON.stringify([r.days, r.frasi]) === JSON.stringify((q => [q.days, q.frasi])(fai({ ...x, route: { ...x.route, early_visits: undefined } }, '10:00', '20:00'))), r.frasi || r);
  const inverno2 = conLista(); inverno2.start = '2027-12-10'; prova('  quando viene buio presto, chi arriva in albergo nel pomeriggio non la trova', primo(fai(conLista(), '13:00', '20:00')) === 'extra' && !primo(fai(inverno2, '13:00', '20:00')) && primo(fai(inverno2, '10:00', '20:00')) === 'extra', [fai(conLista(), '13:00', '20:00').frasi, fai(inverno2, '13:00', '20:00').frasi]);
  prova('  dopo un volo di notte da lontano la trova lo stesso: è leggera e corta', primo(fai(conLista(() => {}, 'Asia/Tokyo'), '07:00', '20:00')) === 'extra', fai(conLista(() => {}, 'Asia/Tokyo'), '07:00', '20:00').frasi);
  const listaAuto = minuti => conLista(y => { const n = y.tempi.points.indexOf('extra'), T = y.tempi.min; y.route.early_visits = ['extra']; delete y.D.blocks.extra.car_free; T[0][n] = T[n][0] = 20; T[1][n] = T[n][1] = minuti; y.route.vehicle = 'car'; y.days.forEach(d => { d.programma = d.programma.filter(t => t.b); }); });
  prova('  in auto basta che sia vicina al primo letto, non solo all\'aeroporto', primo(fai(listaAuto(30), '09:30', '20:00')) === 'extra' && !primo(fai(listaAuto(80), '09:30', '20:00')), [30, 80].map(m => fai(listaAuto(m), '09:30', '20:00')).map(q => q.frasi || q));

  r = fai(finto((y, K) => { K.andata.by = 'boat'; }), '16:00'); prova('  una barca invece ha la sua ora: se non si arriva in tempo si dice', !r.ok && /perdereste il traghetto o la barca/.test(r.perche) && r.orari?.arrivo.at(-1)?.[1] === 810, r);
  r = fai(finto((y, K) => { K.andata.by = 'bus'; }), '16:00'); prova('  l\'autobus ha il suo articolo', /L'autobus per Lontana è verso/.test(r.frasi.join()), r.frasi);
  r = fai(finto(y => { y.days[0].programma = []; }), '10:00'); prova('  se il treno manca nel catalogo non si parla di un\'auto che non c\'è', !r.ok && /senza auto/.test(r.perche) && !/non avete l'auto/.test(r.perche), r.perche);

  // ——— date ———
  x = caso('hr-laghi-canyon', 7); r = O.adatta(x, { arrivo: '2027-07-11T01:30' });
  prova('atterraggio all\'1:30 dell\'11: il giorno 1 è il 10', r.start === '2027-07-10' && O.giorno1('2027-07-11T01:30', F) === '2027-07-10' && O.giorno1('2027-07-11T05:00', F) === '2027-07-11', r.start);
  r = fai(x, '13:00', '13:00', -1); prova('un giorno in meno: ne salta uno tra due notti uguali, mai la copertina', r.ok && r.days.length === 7 && dove(r, 'hr-plitvice') && r.offerta, r.frasi);
  r = fai(caso('nz-alpi-e-fiordi', 2), '13:00', '13:00', -1); prova('  in Nuova Zelanda non salta il giorno da tenere', !r.ok || r.days.some(d => d.keep), r.frasi);
  prova('  due giorni in più o in meno: è un altro viaggio', !fai(x, '13:00', '13:00', -2).ok && !fai(x, '13:00', '13:00', 2).ok && !O.adatta(x, { arrivo: '2027-07-10T10:00', rientro: '2027-07-01T10:00' }).ok);
  r = O.adatta(x, { rientro: O.piu(x.start, 8) }); prova('  solo la data del rientro, un giorno dopo: si aggiunge una notte', r.ok && r.days.length === 9, r);
  prova('senza orari non c\'è niente da adattare', O.adatta(x, null) === null && O.adatta(x, {}) === null && O.adatta({ ...x, regole: { ...regole, flights: undefined } }, voli(x, '10:00')) === null);

  // ——— giorni di chiusura: ogni tappa di ogni percorso, chiusa proprio nel giorno in cui ci si va ———
  const lettera = (g, n = 0) => (new Date(O.piu(g, n) + 'T00:00Z').getUTCDay() || 7), sette = [1, 2, 3, 4, 5, 6, 7], esiti = { scambio: 0, spostata: 0, resta: 0 }, brutti = [];
  let conVoli = 0;
  // Le chiusure vere del catalogo si mettono da parte: qui se ne prova una alla volta
  const CHIAVI = ['closed_days', 'closed_days_months', 'closed_dates'], vere = new Map(Object.values(tutti).flatMap(t => [...Object.values(t.D.blocks), ...Object.values(t.D.links)]).filter(b => b.closed_days || b.closed_dates).map(b => [b, CHIAVI.map(k => b[k])])); for (const b of vere.keys()) for (const k of CHIAVI) delete b[k];
  // È chiuso quel giorno? Con un altro conto: le date chiuse si scrivono tutte, una per una
  const serrato = (b, g) => {
    if (b.closed_days?.includes(lettera(g)) && (b.closed_days_months || [Number(g.slice(5, 7))]).includes(Number(g.slice(5, 7)))) return true;
    return (b.closed_dates || []).some(e => { const [da, a] = e.includes('/') ? e.split('/') : [e, e]; return (da.length === 10 ? [['', '']] : [2026, 2027, 2028].map(n => [n + '-', (a < da ? n + 1 : n) + '-'])).some(([x, z]) => { for (let d = x + da; d <= z + a; d = O.piu(d, 1)) if (d === g) return true; return false; }); });
  };
  for (const id in tutti) {
    const route = tutti[id].route, y = caso(id, route.months[Math.floor(route.months.length / 2)], 4); if (!y) continue;
    for (const [i, d] of y.days.entries()) for (const { b } of d.tappe) for (const inData of [false, true]) {
      if (inData) b.closed_dates = [O.piu(y.start, i).slice(5)]; else b.closed_days = [lettera(y.start, i)];
      const guasto = (come, r) => {
        const no = (c, m) => c || brutti.push(`${id} ${b.id} ${come}: ${m}`); if (!no(!!r, 'nessun risultato')) return;
        r.days.forEach((g, j) => g.tappe.forEach(t => { const k = t.b === b && serrato(b, O.piu(r.start, j)); no(!!t.chiuso === k && r.chiuse.includes(t.b) === (t.b === b && r.days.some((h, m) => h.tappe.some(z => z.b === b) && serrato(b, O.piu(r.start, m)))), 'chiusa e non detta, o detta e aperta'); if (k) no(r.date.some(f => f.startsWith(b.name) && /non si può visitare/.test(f)), 'chiusa senza dirlo'); }));
        no(!r.days.some(g => g.programma.some(t => 'perChiuso' in t)), 'segni rimasti');
      };
      const r = O.adatta(y, null); guasto('senza voli', r);
      if (r) {
        if (JSON.stringify(ids(r.days).sort()) !== JSON.stringify(ids(y.days).sort()) || r.days.some((g, j) => g.base !== y.days[j].base) || !r.date.length) brutti.push(`${id} ${b.id}: tappe o letti diversi`);
        if (r.days.some((g, j) => j && j < r.days.length - 1 && !g.programma.length && y.days.every(h => h.title !== g.title || h.programma.length))) brutti.push(`${id} ${b.id}: giorno vuoto`);
        brutti.push(...[...controlla(y, {}, r), ...dormono(y, r), ...coerente(y, {}, r)].map(m => `${id} ${b.id} controllo: ${m}`));
        esiti[r.chiuse.length ? 'resta' : /l'ordine dei giorni|scambiato due/.test(r.date[0]) ? 'scambio' : 'spostata']++;
      }
      if (!inData) for (const V of [['11:00', '15:00'], ['20:30', null], [null, '08:30']]) { const q = fai(y, ...V); if (!q?.ok) continue; conVoli++; guasto(V.join('-'), q); brutti.push(...[...controlla(y, voli(y, ...V), q), ...dormono(y, q), ...coerente(y, voli(y, ...V), q)].map(m => `${id} ${b.id} ${V.join('-')}: ${m}`)); }
      delete b.closed_days; delete b.closed_dates;
    }
  }
  prova(`una tappa chiusa nel suo giorno: ${esiti.scambio} volte si scambiano le giornate, ${esiti.spostata} si sposta, ${esiti.resta} resta e si dice; con i voli ${conVoli} casi`, !brutti.length && Math.min(...Object.values(esiti)) > 20 && conVoli > 500, [brutti.length, ...brutti.slice(0, 6)]);
  x = caso('jp-kyoto-nara-osaka', 10, 4); const castello = x.D.blocks['jp-nijo'] || x.days[2].tappe[0].b, suo = x.days.findIndex(d => d.tappe.some(t => t.b === castello));
  castello.closed_days = sette.filter(n => n !== lettera(x.start, suo)); prova('chiusa tutti gli altri giorni: non si tocca niente', O.adatta(x, null) === null);
  castello.closed_days = sette; r = O.adatta(x, null); prova('chiusa sempre: resta dov\'è, con la spiegazione', r.chiuse[0] === castello && dove(r, castello.id) === suo + 1 && /non ci sta/.test(r.date[0]), r?.date);
  delete castello.closed_days; prova('senza closed_days non cambia niente', O.adatta(x, null) === null);
  castello.closed_dates = [O.piu(x.start, suo).slice(5) + '/' + O.piu(x.start, suo + 1).slice(5)]; castello.closed_days = [lettera(x.start, suo)]; castello.closed_days_months = [1]; r = O.adatta(x, null);
  prova('chiusa in due date: va altrove, e dice da quando a quando; il giorno della settimana vale solo nel suo mese', !r.chiuse.length && !serrato(castello, O.piu(x.start, dove(r, castello.id) - 1)) && /\(dal(l')? ?\d.* è chiuso\)/.test(r.date[0]), r.date);
  delete castello.closed_dates; prova('  fuori da quel mese non si tocca niente', O.adatta(x, null) === null); delete castello.closed_days; delete castello.closed_days_months;
  // I treni, gli autobus e i traghetti di ogni percorso, fermi proprio nel giorno in cui si prendono: la giornata si scambia, o si dice. Mai spostati da soli
  const mezzi = { scambio: 0, resta: 0 }, storti = [], righe = (r, l) => r.days.flatMap((d, j) => d.programma.filter(t => t.l === l).map(t => ({ t, fermo: serrato(l, O.piu(r.start, j)) })));
  for (const id in tutti) {
    const route = tutti[id].route, y = caso(id, route.months[Math.floor(route.months.length / 2)], 4); if (!y) continue;
    for (const [i, d] of y.days.entries()) for (const l of new Set(d.programma.filter(t => t.l).map(t => t.l))) {
      l.closed_dates = [O.piu(y.start, i).slice(5)];
      for (const V of [null, ['11:00', '15:00']]) {
        const r = V ? fai(y, ...V) : O.adatta(y, null), no = (c, m) => c || storti.push(`${id} ${l.id} ${V || 'senza voli'}: ${m}`);
        if (V && !r?.ok) continue; if (!r) { no(false, 'nessun risultato'); continue; }
        const L = righe(r, l), nome = A.nomePassaggio(y.D, L[0].t), fermi = L.filter(x => x.fermo);
        no(L.every(x => !!x.t.chiuso === x.fermo) && r.chiuse.filter(c => c === l).length === fermi.length, 'fermo e non detto, o detto e parte');
        no(fermi.length ? r.date.some(f => /non c'è, e cambiare l'ordine dei giorni non basta/.test(f) && /serve un altro modo/.test(f)) : r.date.some(f => /non c'è\)/.test(f)), 'niente da leggere: ' + r.date);
        controlla(y, V ? voli(y, ...V) : {}, r).forEach(m => no(false, m)); if (!V) mezzi[fermi.length ? 'resta' : 'scambio']++;
      }
      delete l.closed_dates;
    }
  }
  prova(`un treno o un autobus fermo nel suo giorno: ${mezzi.scambio} volte si scambiano le giornate, ${mezzi.resta} si dice`, !storti.length, [storti.length, ...storti.slice(0, 6)]);
  // Una gita in giornata con l'autobus si può scambiare con un altro giorno; il treno che porta in un altro letto no
  const gita = (chiudi = {}) => { const y = finto((y, K) => {
    y.D.dest.timezone = 'Europe/Rome';   // vicino a casa: in un viaggio lontano il secondo giorno non si scambia
    K.gita = { id: 'gita', by: 'bus', from: 'lontana', to: 'vicina', both_ways: true, hours: 1, months: [4], cost_eur: 5 };
    const [a, b, ...resto] = y.days; b.programma = [{ b: y.D.blocks.uno, at: '10:00' }]; const g = { title: 'Gita a Vicina', art: 'x', base: 'lontana', programma: [{ l: K.gita, at: '09:00' }, { b: y.D.blocks.quattro, at: '10:30' }, { l: K.gita, at: '15:00', back: true }] };
    resto[1].programma = []; y.days = [a, b, g, ...resto]; y.days.forEach(d => { d.tappe = d.programma.filter(t => t.b); });
  }); for (const [k, g] of Object.entries(chiudi)) y.D.links[k].closed_dates = [g]; return y; };
  x = gita({ gita: '04-12' }); r = O.adatta(x, null);
  prova('  la gita in autobus cambia giorno, e si dice una volta sola perché', r?.ok && r.days[1].title === 'Gita a Vicina' && !r.chiuse.length && r.date.length === 1 && /^Autobus da Lontana a Vicina \(il 12 aprile non c'è\): per questo abbiamo scambiato due giorni/.test(r.date[0]), r?.date);
  x = gita({ gita: '04-11/04-12' }); r = O.adatta(x, null);
  prova('  se non c\'è in nessuno dei due giorni resta e si dice, andata e ritorno insieme', r?.ok && r.days[2].title === 'Gita a Vicina' && r.chiuse.length === 2 && r.date.length === 1 && /^Autobus da Lontana a Vicina e ritorno, giorno 3 \(12 aprile\): dall'11 al 12 aprile non c'è, .*serve un altro modo/.test(r.date[0]) && r.days[2].programma.filter(t => t.chiuso).length === 2, r?.date);
  x = gita({ mezzo: '04-13' }); r = O.adatta(x, null);
  prova('  il treno per un altro letto non si sposta: si dice', r?.ok && JSON.stringify(r.days.map(d => d.title)) === JSON.stringify(x.days.map(d => d.title)) && r.chiuse[0] === x.D.links.mezzo && /^Treno da Lontana a Vicina, giorno 4 \(13 aprile\): quel giorno non c'è/.test(r.date[0]), r?.date);
  prova('  a parole è "non c\'è", non "chiuso"; senza chiusure non cambia niente', O.chiusure({ by: 'bus', closed_dates: ['12-25', '2027-03-28'] }) === 'Non c\'è il 25 dicembre e il 28 marzo' && O.adatta(gita(), null) === null, O.chiusure({ by: 'bus', closed_dates: ['12-25', '2027-03-28'] }));
  // Un viaggio creato prima può finire in un mese che il percorso non ha più: con i voli si rifiuta, senza voli si apre, e le chiusure si dicono lo stesso
  const aCavallo = chiudi => { const y = finto(y => { y.route.months = [4]; }); y.start = '2027-04-28'; for (const [b, g] of Object.entries(chiudi)) y.D.blocks[b].closed_dates = [g]; return y; };
  x = aCavallo({ quattro: '05-01' }); r = O.adatta(x, null);
  prova('finisce in un mese che il percorso non ha: la tappa chiusa resta e si dice', r?.ok && r.chiuse.map(b => b.id).join() === 'quattro' && dove(r, 'quattro') === 4 && /^Posto quattro, giorno 4 .*non si può visitare/.test(r.date[0]), r);
  prova('  con i voli resta il motivo del mese, e senza chiusure non cambia niente', /mese in cui non si può fare/.test(fai(x, '16:00').perche) && O.adatta(aCavallo({}), null) === null, fai(x, '16:00'));
  // ——— le chiusure insieme agli orari dei voli ———
  // Si dorme sempre a Lontana, vicino a casa: ogni giorno un posto, e i giorni si possono scambiare. Il giorno 1 è il 10 aprile. Atterrando alle 23:30 il giorno 2 comincia verso le 11
  const fila = (cambia = () => {}) => finto((y, K) => {
    const B = y.D.blocks, T = y.tempi.min, g = (title, base, ...programma) => ({ title, art: 'x', base, programma }); y.D.dest.timezone = 'Europe/Rome'; for (const k in y.D.ll) y.D.ll[k] = [41.9, 12.5];
    for (const [i, id] of [[5, 'tre'], [6, 'quattro']]) { B[id].base = 'lontana'; T[i][0] = T[0][i] = 105; T[i][1] = T[1][i] = 15; T[i][3] = T[3][i] = T[i][4] = T[4][i] = 10; } for (const b of Object.values(B)) b.difficulty = 1;
    y.route.photo = 'tre'; y.days = [g('Arrivo e treno', 'lontana', { l: K.andata, at: '15:00' }), ...[['Un posto', 'uno'], ['Un altro posto', 'due'], ['Un posto ancora', 'tre'], ['La quinta mattina', 'quattro']].map(([t, id]) => g(t, 'lontana', { b: B[id], at: '10:00' })), g('Rientro', null, { l: K.andata, at: '14:00', back: true })];
    cambia(y, B, K); y.days.forEach(d => { d.tappe = d.programma.filter(t => t.b); });
  });
  const torna = (y, ...V) => { const r = fai(y, ...V); return r.ok ? [...controlla(y, voli(y, ...V), r), ...coerente(y, voli(y, ...V), r)] : [r.perche]; };
  // Una visita lunga che comincia solo la mattina: nel giorno che un volo accorcia si perde
  const lunga = b => Object.assign(b, { duration_h: 7, open: ['08:00', '10:30'] });
  x = fila((y, B) => { lunga(B.due).closed_dates = ['04-12/04-13']; }); r = fai(x, '23:30');
  prova('chiusa il giorno 3 e il 4, e atterrando tardi il giorno 2 è corto: si scambia con il giorno 5, e si vede tutto', dove(O.adatta(x, null), 'due') === 2 && r.ok && !r.perse.length && !r.chiuse.length && dove(r, 'due') === 5 && !torna(x, '23:30').length, r.date?.concat(r.frasi) || r);
  x = fila((y, B) => { lunga(B.uno); lunga(B.due).closed_dates = ['04-12/04-15']; B.tre.duration_h = 6; B.quattro.open = 'any'; y.days.splice(4, 1); y.days[2].programma.push({ b: B.quattro, at: '17:30' }); }); r = fai(x, '23:30');
  prova('  se si può vedere solo il giorno 2 si perde lei sola, e si dice una volta sola perché', r.ok && r.perse.map(b => b.id).join() === 'due' && r.date.length === 1 && /^Posto due \(dal 12 al 15 aprile è chiuso\): con questi voli non ci sta nemmeno negli altri giorni\. Abbiamo scambiato due giorni per perdere il meno possibile\./.test(r.date[0]) && !/Non ci sta/.test(r.frasi.join()) && !torna(x, '23:30').length, r.date?.concat(r.frasi) || r);
  x = fila((y, B) => { B.uno.open = 'any'; Object.assign(B.quattro, { duration_h: 4, closed_days: sette }); y.days[1].programma = []; y.days[4].programma.push({ b: B.uno, at: '15:00' }); B.uno.closed_dates = ['04-10/04-13', '04-15']; }); r = fai(x, null, '06:00');
  prova('una tappa chiusa non toglie il posto a una aperta: il penultimo giorno è corto, e resta quella che si vede', r.ok && dove(r, 'uno') === 5 && !dove(r, 'quattro') && !r.perse.length && r.chiuse.map(b => b.id).join() === 'quattro' && r.date.some(f => /^Posto quattro: .* è chiuso, e negli altri giorni non ci sta\. L'abbiamo tolto dal programma\.$/.test(f)) && !torna(x, null, '06:00').length, r.date?.concat(r.frasi) || r);
  x = fila((y, B) => { B.tre.duration_h = 9; Object.assign(B.due, { duration_h: 6, closed_days: sette }); B.uno.duration_h = 1; Object.assign(B.quattro, { duration_h: 4, closed_dates: ['04-13'] }); y.days[1].programma = [{ b: B.tre, at: '09:00' }]; y.days[2].programma.push({ b: B.uno, at: '17:00' }); y.days[3].programma = []; y.days.splice(4, 1); y.days[4].programma.unshift({ b: B.quattro, at: '09:00' }); }); r = fai(x, null, '11:00');
  prova('  nemmeno in mezzo al viaggio, dove può andare quella che l\'ultimo giorno si perde', r.ok && dove(r, 'quattro') === 3 && dove(r, 'uno') === 3 && !dove(r, 'due') && !r.perse.length && r.chiuse.length === 1 && !torna(x, null, '11:00').length, r.date?.concat(r.frasi) || r);
  // Il piano B parla del giorno dopo e di ieri: con i giorni scambiati non sono più quelli. "Il giorno prima" per prenotare vale sempre
  x = fila((y, B) => { B.due.closed_dates = ['04-12']; y.days.forEach(d => { d.plan_b = 'Con la pioggia si scambia con il giorno dopo. Ieri si è camminato: oggi si riposa. Si prenota il giorno prima.'; }); }); r = O.adatta(x, null);
  const mossi = r?.days.map((d, i) => d.title !== x.days[i].title), pb = r?.days.map(d => d.plan_b);
  prova('  i giorni scambiati cambiano anche il piano B, che parla di quelli accanto', r?.ok && mossi.filter(Boolean).length === 2 && mossi.every((m, i) => !m || pb[i] === 'Con la pioggia si scambia con un altro giorno. Si prenota il giorno prima.') && r.days.every((d, i) => mossi[i - 1] || mossi[i] || mossi[i + 1] || d.plan_b === x.days[i].plan_b), pb);
  // Senza voli: la tappa spostata fa prendere l'autobus dopo, e si dice
  x = fila((y, B, K) => { const l = y.D.links.spesso = { ...K.mezzo, id: 'spesso', by: 'bus', every_min: 60 }; B.quattro.closed_dates = ['04-11/04-13']; B.due.duration_h = B.tre.duration_h = 9; y.days[1].programma = [{ b: B.quattro, at: '10:00' }, { b: B.uno, at: '14:00' }];
    y.days[4] = { ...y.days[4], base: 'vicina', programma: [{ l, at: '09:00' }] }; y.days[5].programma = [{ l: K.ritorno, at: '14:00', back: true }]; });
  r = O.adatta(x, null); prova('  senza voli, le ore che cambiano per una tappa spostata si dicono', r?.ok && dove(r, 'quattro') === 5 && r.date.some(f => /^Autobus da Lontana a Vicina: verso l.* e non alle 09:00\. Ce n'è uno più o meno ogni ora:/.test(f)) && !torna(x).length, [r?.date, r && torna(x)]);
  // Dopo le stelle, che finiscono alle 23:45, si dorme: la mattina dopo una visita spostata aspetta, anche se il giorno scritto comincia più tardi e anche se un volo lo anticipa
  const stelle = (uno, due, tre, cambia) => fila((y, B) => { Object.assign(B.quattro, { open: ['22:00', '22:00'], duration_h: 1.75 }); B.due.open = 'light'; y.days = [y.days[0], ...[uno, due, tre].map((P, i) => ({ ...y.days[i + 1], programma: P.map(([id, at]) => ({ b: B[id], at })) })), y.days[5]]; cambia(y, B); });
  x = stelle([['uno', '08:30']], [['due', '15:30'], ['quattro', '22:00']], [['tre', '14:00']], (y, B) => { B.uno.duration_h = 11; B.due.closed_dates = ['04-12']; ['Il primo posto', 'Le prime stelle', 'La prima mattina'].forEach((t, i) => { y.days[i + 1].title = t; }); });   // con questi titoli le giornate non si scambiano: si sposta la visita
  { const Q = [[], ['11:00', '15:00'], [null, '08:30'], [null, '06:00']].map(V => V.length ? fai(x, ...V) : O.adatta(x, null)); prova('la mattina dopo le stelle una visita spostata comincia dopo nove ore di riposo, con i voli e senza', Q.every(q => q?.ok && dove(q, 'due') === 4 && min(q.days[3].tappe[0].at) >= 525 && !dormono(x, q).length), Q.map(q => q?.days?.map(d => d.tappe.map(t => t.b.id + ' ' + t.at).join()) || q)); }
  x = stelle([['uno', '10:00']], [['tre', '08:00']], [['due', '15:30'], ['quattro', '22:00']], (y, B) => { B.uno.closed_dates = ['04-11/04-12']; });
  r = O.adatta(x, null); prova('  e le giornate scambiate per una chiusura non mettono le stelle prima di chi esce presto', r?.ok && dove(r, 'uno') === 4 && dove(r, 'tre') === 2 && dove(r, 'quattro') === 3 && !r.chiuse.length && !dormono(x, r).length, r && [r.date, dormono(x, r)]);
  // Una visita scritta per la sera, se cambia giorno resta della sera quando si può
  x = fila((y, B) => { B.uno.open = 'any'; y.days[1].programma = [{ b: B.due, at: '14:00' }]; y.days[2].programma = []; y.days[0].programma.push({ b: B.uno, at: '18:30' }); }); r = fai(x, '22:00');
  prova('una visita della sera che cambia giorno resta alle 18:30, non va alle 08:00', r.ok && r.days[dove(r, 'uno') - 1]?.tappe.find(t => t.b.id === 'uno').at === '18:30' && !torna(x, '22:00').length, r.frasi || r);
  // Una visita della sera fa finire tardi la sua giornata, non quella dove va la tappa che le stava accanto
  x = fila((y, B, K) => { const l = y.D.links.spesso = { ...K.mezzo, id: 'spesso', by: 'bus', every_min: 30 }; B.quattro.base = 'vicina'; const T = y.tempi.min; for (const [i, m] of [[1, 60], [2, 15], [3, 65], [4, 65], [5, 65]]) T[6][i] = T[i][6] = m; B.due.open = 'any'; Object.assign(B.uno, { duration_h: 4, open: ['11:00', '14:30'] }); B.quattro.duration_h = 4.2;
    y.days = [y.days[0], { ...y.days[1], programma: [{ b: B.uno, at: '14:00' }, { b: B.due, at: '20:00' }] }, { ...y.days[2], base: 'vicina', programma: [{ l, at: '10:00' }, { b: B.quattro, at: '14:00' }] }, { ...y.days[5], programma: [{ l: K.ritorno, at: '14:00', back: true }] }]; y.route.photo = 'due'; B.quattro.open = ['08:00', '20:00']; });
  { const no = tutteLeOre.flatMap(h => fai(x, h).ok ? torna(x, h).map(g => h + ': ' + g) : []); prova('  e nessun giorno finisce più tardi delle 21 per una visita arrivata da una giornata che finiva tardi', !no.length, no.slice(0, 4)); }
  // Dentro una gita in treno si è lontani dall'albergo
  x = conDue((y, b) => { const T = y.tempi.min; for (const i of [2, 5, 6]) T[4][i] = T[i][4] = 20; b.duration_h = 1; b.closed_dates = ['04-11']; y.days[2].programma.splice(2, 1); }); r = fai(x, '16:00', '11:00');
  prova('senza auto, una visita vicino all\'albergo non va in mezzo a una gita in treno: prima o dopo', r.ok && dove(r, 'due') === 3 && r.days[2].programma.at(-1).b?.id === 'due' && !torna(x, '16:00', '11:00').length, [r.days?.[2].programma.map(t => (t.b || t.l).id + ' ' + t.at), r.frasi || r]);
  // Una tappa persa può essere anche nella lista di chi atterra presto
  x = conLista(y => { y.route.early_visits = ['due']; y.days[0].keep = true; Object.assign(y.D.blocks.due, { cost_eur: 0, car_free: true, duration_h: 1, closed_dates: ['04-11/04-12'] }); }); r = fai(x, '10:00', '11:00');
  prova('non si dice insieme che una tappa non ci sta e che è aggiunta', r.ok && !(r.perse.some(b => b.id === 'due') && dove(r, 'due')) && !torna(x, '10:00', '11:00').length, r.frasi || r);
  // Atterrare tardi fa passare la tappa del giorno 1 al giorno 2, decollare presto quella dell'ultimo: insieme non ci stanno
  x = fila((y, B) => { y.days = [y.days[0], y.days[1], y.days[5]]; y.days[0].programma.push({ b: B.due, at: '18:00' }); y.days[1].programma.push({ b: B.quattro, at: '14:00' }); y.days[2].programma.unshift({ b: B.tre, at: '10:00' }); B.quattro.difficulty = 3; y.route.photo = 'uno'; });
  { const da = O.tutte(x, 'arrivo', true), a = O.tutte(x, 'rientro', true), q = O.insieme(x), c = intere(x, q), quante_ = L => L.reduce((n, [p, z]) => n + (z - p) / 30 + 1, 0); prova('il consiglio sulle ore stringe quelle che vanno bene solo da sole', !c.no.length && c.coppie && quante_(q.arrivo) + quante_(q.rientro) < quante_(da) + quante_(a), { da, a, insieme: [q.arrivo, q.rientro], no: c.no.slice(0, 3) }); }
  // Quelle vere, tutte insieme, arrivando in ognuno dei sette giorni della settimana e intorno alle feste
  for (const [b, c] of vere) CHIAVI.forEach((k, i) => { if (c[i]) b[k] = c[i]; });
  const male = [], quante = { arrivi: 0, aperti: 0, voli: 0 }, COPPIE = [['19:00', '10:00'], ['23:00', null], ['02:30', '08:30'], [null, '05:30'], ['08:00', '07:15'], ['20:30', '12:00'], ['17:30', '02:00'], ['05:30', '22:00']];
  for (const id in tutti) for (const mese of tutti[id].route.months) for (const giorno of [4, 5, 6, 7, 8, 9, 10, ...(mese === 12 ? [21, 23, 25, 27, 29, 31] : mese === 1 ? [1, 2, 3] : mese === 3 ? [20, 22, 24, 26, 28] : [])]) {
    const y = caso(id, mese, giorno); if (!y || !y.days.some(d => d.programma.some(t => vere.has(t.b || t.l)))) continue;
    const q = O.adatta(y, null), giorni = q ? q.days : y.days, no = (c, m) => c || male.push(`${id} ${y.start}: ${m}`), chiuse = giorni.flatMap((g, j) => g.programma.filter(t => (t.b || t.l) && serrato(t.b || t.l, O.piu(y.start, j))).map(t => t.b || t.l));
    quante.arrivi++; if (!chiuse.length) quante.aperti++;
    no(chiuse.length === (q?.chiuse.length || 0) && chiuse.every(b => q.chiuse.includes(b) && q.date.some(f => b.by ? /serve un altro modo/.test(f) : f.startsWith(b.name))), 'chiusa senza dirlo');
    if (!q) continue;
    [...controlla(y, {}, q), ...coerente(y, {}, q)].forEach(m => no(false, m));
    // Le chiusure e i voli insieme: due coppie di orari per ogni arrivo, a turno, anche le più scomode
    for (const V of [0, 1].map(k => COPPIE[(quante.arrivi + k * 4) % COPPIE.length])) { const r = fai(y, ...V); if (!r.ok) continue; quante.voli++; [...controlla(y, voli(y, ...V), r), ...coerente(y, voli(y, ...V), r)].forEach(m => no(false, `${V.join('-')}: ${m}`)); }
  }
  prova(`le chiusure vere del catalogo: ${vere.size} luoghi, ${quante.arrivi} arrivi, ${quante.aperti} con tutto aperto; il resto si dice, anche con ${quante.voli} coppie di voli`, !male.length, [male.length, ...male.slice(0, 6)]);
  prova('i giorni di chiusura a parole', O.chiusure({ closed_days: [1, 2, 7] }) === 'Chiuso il lunedì, il martedì e la domenica' && O.chiusure({}) === '' && O.chiusure({ closed_days: [] }) === '');
  const nijo = { closed_dates: ['12-26/01-03'], closed_days: [2], closed_days_months: [1, 7, 8, 12] }, feste = { closed_dates: ['12-24', '12-25', '12-31', '01-01', '2026-03-01'] };
  prova('  e le date: a cavallo di Capodanno, solo in certi mesi, solo quelle vicine alla visita', O.chiusure(nijo) === 'Chiuso il martedì a gennaio, luglio, agosto e dicembre; dal 26 dicembre al 3 gennaio' && O.chiusure(nijo, '2027-05-04') === '' && O.chiusure(nijo, '2027-07-06') === 'Chiuso il martedì' && O.chiusure(feste) === 'Chiuso il 24, il 25, il 31 dicembre e il 1° gennaio' && O.chiusure({ closed_dates: ['12-08/12-11'] }) === 'Chiuso dall\'8 all\'11 dicembre'
    && O.chiuso(nijo, '2027-01-02') === 'dal 26 dicembre al 3 gennaio' && O.chiuso(nijo, '2027-01-05') === 'il martedì' && O.chiuso(nijo, '2027-05-04') === null && O.chiuso(feste, '2027-12-25') === 'il 25 dicembre' && O.chiuso(feste, '2026-03-01') === 'il 1° marzo' && O.chiuso(feste, '2027-03-01') === null, [O.chiusure(nijo), O.chiusure(feste), O.chiuso(feste, '2026-03-01')]);

  const nelMese = (m, n = 30) => Array.from({ length: n }, (_, i) => O.piu(`2027-${m}-01`, i));
  prova('  senza la data, solo quello che può toccare il viaggio in quel mese', O.chiusure(feste, null, nelMese('05')) === '' && O.chiusure(feste, null, nelMese('12', 28)) === 'Chiuso il 24 e il 25 dicembre' && O.chiusure(nijo, null, nelMese('05')) === '' && O.chiusure(nijo, null, nelMese('07')) === 'Chiuso il martedì a gennaio, luglio, agosto e dicembre' && O.chiusure({ closed_days: [2] }, null, nelMese('05')) === 'Chiuso il martedì',
    [O.chiusure(feste, null, nelMese('05')), O.chiusure(feste, null, nelMese('12', 28)), O.chiusure(nijo, null, nelMese('05')), O.chiusure(nijo, null, nelMese('07'))]);

  // ——— quello che non si sa: la scelta prudente ———
  const cieco = (id, cambia) => { const y = JSON.parse(JSON.stringify(caso(id, 7))); y.days.forEach(d => { d.tappe = d.programma.filter(t => t.b); }); cambia(y); return y; };
  x = cieco('hr-laghi-canyon', y => { delete y.D.dest.entry.border; }); prova('controllo passaporti non noto: si conta', fai(x, '10:00').volo.arrivo.fuori === '11:15', fai(x, '10:00').volo);
  x = cieco('hr-laghi-canyon', y => { y.D.dest.airports[0].before_min = 150; }); prova('l\'aeroporto dice quanto prima: vale quello', fai(x, null, '15:00').volo.rientro.entro === '12:30', fai(x, null, '15:00').volo);
  x = cieco('no-settimana-dei-fiordi', y => { for (const d of y.days) for (const t of d.programma) if (t.b) delete t.b.open; }); r = fai(x, '19:00'); prova('orari di apertura non noti: la tappa non si sposta', r.ok && r.perse.map(b => b.id).includes('no-bryggen') || !r.ok, r.frasi);

  // ——— due fusi nello stesso viaggio (timezone su una base) ———
  const ore24 = Array.from({ length: 24 }, (_, i) => O.ora(i * 60)), senza = r => JSON.stringify({ ...r, days: r.days?.map(d => [d.title, d.base, d.programma.map(y => [y.b?.id || y.auto || y.l.id, y.at])]), perse: r.perse?.map(b => b.id), offerta: !!r.offerta, chiuse: 0 });
  {
    const uno = cieco('hr-laghi-canyon', y => { y.D.dest.timezone = 'Europe/Helsinki'; }), due_ = cieco('hr-laghi-canyon', y => { for (const b of [...y.D.dest.bases, ...Object.values(y.D.bases)]) b.timezone = 'Europe/Helsinki'; }), no = [];
    for (const h of ore24) for (const V of [voli(uno, h), voli(uno, null, h)]) if (senza(O.adatta(uno, V)) !== senza(O.adatta(due_, V))) no.push([h, V]);
    prova('tutte le basi in un altro fuso: come se fosse quello del Paese', !no.length && O.fuso(due_.D, due_.days[1].tappe[0].b.id) === 'Europe/Helsinki' && O.fuso(due_.D, 'ZAG') === 'Europe/Helsinki' && O.fuso(uno.D, 'ZAG') === undefined, no.slice(0, 3));
  }
  // Vicina è un'ora indietro (Shanghai) o avanti (Vladivostok) rispetto all'aeroporto (Tokyo)
  const vicinaIn = (tz, qui = 'vicina') => finto(y => { y.D.dest.airports[0].timezone = 'Asia/Tokyo'; y.D.dest.bases.find(b => b.id === qui).timezone = tz; });
  prova('volo alle 08:00: il treno parte alle 04:00, alle 03:00 dove l\'orologio è un\'ora indietro, alle 05:00 dove è avanti', ['Asia/Tokyo', 'Asia/Shanghai', 'Asia/Vladivostok'].map(tz => corsa(fai(vicinaIn(tz), null, '08:00'), -1).at).join() === '04:00,03:00,05:00', ['Asia/Tokyo', 'Asia/Shanghai', 'Asia/Vladivostok'].map(tz => corsa(fai(vicinaIn(tz), null, '08:00'), -1).at));
  const inAuto = tz => { const y = cieco('hr-laghi-canyon', () => {}), u = y.days.at(-2).base; y.D.dest.airports[0].timezone = 'Europe/Zagreb'; for (const B of [y.D.dest.bases.find(b => b.id === u), y.D.bases[u]]) B.timezone = tz; return fai(y, null, '18:00').volo.rientro.ferma; };
  prova('in auto: dall\'albergo si parte un\'ora prima o dopo, sull\'orologio di lì', min(inAuto('Europe/Zagreb')) - min(inAuto('Europe/London')) === 60 && min(inAuto('Europe/Helsinki')) - min(inAuto('Europe/Zagreb')) === 60, ['Europe/Zagreb', 'Europe/London', 'Europe/Helsinki'].map(inAuto));
  const messico = { dest: { timezone: 'America/Merida', airports: [{ code: 'CUN', ll: [21.04, -86.87] }, { code: 'MID', ll: [20.93, -89.66] }], bases: [{ id: 'valladolid', ll: [20.69, -88.2] }, { id: 'tulum', ll: [20.21, -87.46], timezone: 'America/Cancun' }] }, blocks: { coba: { id: 'coba', base: 'valladolid' }, sian: { id: 'sian', base: 'tulum' }, suo: { id: 'suo', base: 'valladolid', timezone: 'America/Cancun' } } };
  messico.bases = Object.fromEntries(messico.dest.bases.map(b => [b.id, b])); messico.ll = { CUN: [21.04, -86.87], MID: [20.93, -89.66], valladolid: [20.69, -88.2], tulum: [20.21, -87.46], coba: [20.49, -87.73], sian: [19.8, -87.5], suo: [20.49, -87.73] };
  prova('Messico: gli aeroporti prendono il fuso della base più vicina, le tappe quello della loro base o il proprio', ['CUN', 'MID', 'tulum', 'valladolid', 'coba', 'sian', 'suo'].map(k => +!!O.fuso(messico, k)).join('') === '1010011', ['CUN', 'MID', 'tulum', 'valladolid', 'coba', 'sian', 'suo'].map(k => O.fuso(messico, k)));
  prova('  da Valladolid a Tulum un\'ora avanti, d\'inverno e d\'estate, e il sole tramonta un\'ora dopo', ['2027-02-10', '2027-07-10'].every(g => O.salto(messico, 'valladolid', 'tulum', g) === 60 && O.salto(messico, 'tulum', 'valladolid', g) === -60) && Math.abs(O.sole({ timezone: 'America/Cancun' }, '2027-02-10', [20.21, -87.46]).tramonto - O.sole(messico.dest, '2027-02-10', [20.21, -87.46]).tramonto - 60) < 1e-6);

  // ——— sole ———
  const S = (dest, g, ll) => { const s = O.sole(dest, g, ll); return [O.ora(s.alba), O.ora(s.tramonto)]; }, circa = (h, v) => Math.abs(min(h) - min(v)) <= 4;
  let s = S({ timezone: 'Europe/Rome' }, '2027-06-21', [41.9, 12.5]); prova('Roma il 21 giugno: alba 5:35, tramonto 20:49', circa(s[0], '05:35') && circa(s[1], '20:49'), s);
  s = S({ timezone: 'Africa/Casablanca', utc_h: 0 }, '2027-04-10', [31.63, -8]); prova('Marocco: vale l\'ora scritta nel catalogo, non quella del telefono', min(s[1]) > min('18:40') && min(s[1]) < min('19:10'), s);
  prova('sole di mezzanotte: non fa mai buio', O.sole({ timezone: 'Europe/Oslo' }, '2027-06-21', [69.6, 18.9]).tramonto === Infinity);
  prova('le ore a parole', O.fasce([[300, 1710]], F) === 'a qualsiasi ora' && O.fasce([[300, 870]], F) === 'entro le 14:30' && O.fasce([[600, 1710]], F) === 'dalle 10:00 in poi' && O.fasce([[300, 1500]], F) === 'entro l\'01:00 di notte', [O.fasce([[300, 1500]], F), O.fasce([[600, 1710]], F)]);

  console.log(`\n${ok} prove su ${ok + ko} superate`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
