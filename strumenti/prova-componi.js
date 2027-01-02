// Prove dei viaggi creati: indirizzo, date, composizione di ogni percorso del catalogo. Uso: node strumenti/prova-componi.js (dopo build.ps1)
const fs = require('fs'), path = require('path'), A = require('../abbina.js'), C = require('../componi.js'), V = require('../viaggi.js'), Z = require('../alloggi.js'), N = require('../note.js'), { Cartina } = require('../cartina.js');
const dir = path.join(__dirname, '..', 'catalogo'), leggi = async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 600))); };

(async () => {
  const id = 'croazia.hr-laghi-canyon.2027-06-12.6-8-1-2-3-3';
  prova('indirizzo: si legge e si riscrive uguale', V.scrivi(V.leggi(id)) === id, V.leggi(id));
  const rotti = ['', 'croazia', id + '.x', id.replace('croazia', '../x'), id.replace('croazia', 'a/b'), id.replace('06-12', '06-31'), id.replace('06-12', '13-01'), id.replace('6-8-1', '7-8-1'), id.replace('-3-3', '-3-9'), id.replace('-3-3', '-3'), id.replace('hr-', '<b>')];
  prova('indirizzo: quelli sbagliati si rifiutano', rotti.every(x => V.leggi(x) === null), rotti.filter(x => V.leggi(x)));

  prova('risposte: i sei numeri si leggono e si riscrivono uguali, e quelli sbagliati si rifiutano', V.numeri(V.risposte('6-8-1-2-3-3')) === '6-8-1-2-3-3' && ['', undefined, '6-8-1-2-3', '0-8-1-2-3-3', '6-8-1-2-3-9', '6-8-1-2-3-3-1', '6-8-1-2-3-x'].every(x => V.risposte(x) === null));

  const v0 = { ...V.leggi(id), persone: 4, citta: 'palermo', flessibile: true }, meno = d => Object.keys(V.pulito({ ...v0, ...d })).length;
  prova('dal database: persone, città e flessibile restano', JSON.stringify(V.pulito({ ...v0, creato: 'x' })) === JSON.stringify(v0), V.pulito(v0));
  prova('  quelli sbagliati si lasciano fuori, il viaggio si apre', meno({ persone: 0 }) === 6 && meno({ persone: '4' }) === 6 && meno({ citta: '<b>' }) === 6 && meno({ citta: 'constructor' }) === 6 && meno({ flessibile: 'si' }) === 6);

  prova('  la variante resta solo se ha la forma giusta', V.pulito({ ...v0, variante: 'bergen' }).variante === 'bergen' && ['', '<b>', 'Bergen', 'a'.repeat(61), 3, null].every(x => meno({ variante: x }) === 7), V.pulito({ ...v0, variante: 'bergen' }));

  const cat = await A.carica(leggi), R = cat.regole.matching;
  const file = async d => { const [D, extra, libro, tempi] = await Promise.all([A.completa(leggi, d), ...['extra', 'libro', 'tempi'].map(f => leggi(`${d}/${f}.json`))]); return { D, extra, libro, tempi, regole: cat.regole }; };
  // La mappa dell'immagine ricordo ha una forma decisa prima: nessun posto dove si dorme resta senza nome, e i nomi non si coprono tra loro
  const mappaRicordo = (t, M) => {
    const s = Cartina(t.days, M).svg(null, 'ricordo', 470, 1.3), [x, y, w, h] = s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), T = [...s.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)" font-size="([\d.]+)" text-anchor="(\w+)"[^>]*>(.*?)<\/text>/g)].map(m => { const f = +m[3], R = m[5].split('</tspan>').map(r => r.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").trim()).filter(Boolean), q = Math.max(...R.map(r => r.length)) * f * .6, a = +m[1] - { start: 0, middle: q / 2, end: q }[m[4]]; return { t: R.join(' '), b: [a, +m[2] - f * .9, a + q, +m[2] + f * .1 + (R.length - 1) * f * 1.1] }; });
    const manca = [...new Set(t.days.filter(g => g.base).map(g => g.base.split(' /')[0]))].filter(n => !T.some(l => l.t === n)), sopra = T.flatMap((a, i) => T.slice(i + 1).filter(b => a.b[0] < b.b[2] - 1 && b.b[0] < a.b[2] - 1 && a.b[1] < b.b[3] - 1 && b.b[1] < a.b[3] - 1).map(b => a.t + ' / ' + b.t)), fuori = T.filter(l => l.b[0] < x || l.b[2] > x + w || l.b[1] < y || l.b[3] > y + h).map(l => l.t);
    return Math.abs(w / h - 1.3) > .01 ? 'mappa del ricordo: forma ' + w / h : manca.length + sopra.length + fuori.length + (/Partenza|Rientro/.test(s) ? 1 : 0) ? 'mappa del ricordo: ' + JSON.stringify({ manca, sopra, fuori }) : '';
  };
  // Quando e dove è stato letto, e che cosa ricontrollare (fonti.js): si rifà da capo dal catalogo, tappa per tappa
  const UFF = cat.regole.official_domains, ufficiale = u => { const h = new URL(u).hostname.toLowerCase(); return UFF.some(z => h === z || h.endsWith('.' + z)); }; let conFonte = 0, daRiguardare = 0, daPrenotare = 0;
  const guaiFonti = (t, a, F) => {
    const T = new Map(t.todo.map(q => [q[0], q])), ric = t.todo.filter(q => /^[rv]-/.test(q[0])), giusta = (f, x) => !!f && f.su.length === new Set(x.sources).size && f.su.every(p => x.sources.includes(p[1]) && new URL(p[1]).hostname.toLowerCase().replace(/^www\./, '') === p[0]) && f.quando === `${A.aMese(+x.checked_at.slice(5, 7))} ${x.checked_at.slice(0, 4)}` && (!x.sources.some(ufficiale) || ufficiale(f.su[0][1])), attese = new Set();
    for (const [i, g] of t.days.entries()) for (const s of g.stops) {
      const b = F.D.blocks[s.id], l = !b && F.D.links[(s.id || '').replace(/-ritorno$/, '')], x = b || l; if (!x) continue;
      conFonte++; if (!giusta(s.fonte, x)) return 'fonte della tappa ' + s.id;
      const prenota = x.book_ahead || x.book_days_before != null || x.book_opens_days != null || x.guide, k = (b ? 'v-' : 'r-') + x.id, q = T.get(k);
      if (prenota) { daPrenotare++; if (q) return 'da prenotare e da ricontrollare insieme: ' + k; const p = T.get(b ? 'g-' + x.id : [...T.keys()].find(z => z.startsWith(`p-${i}-${x.id}`))); if (p && !/^Trovare/.test(p[1]) && !giusta(p[3].fonte, x)) return 'da prenotare senza la fonte ' + k; continue; }
      const orario = /orario di partenza/.test(s.why || ''), chiuso = /: in questa data (non si può visitare|serve un altro modo)/.test(s.avv || ''), serve = chiuso ? false : b ? !!(b.cost_eur || b.closed_days || b.closed_dates) : l.by !== 'transfer' && !(l.every_min <= 30) && !orario;
      if (serve) { attese.add(k); if (!q) return 'manca tra le cose da ricontrollare: ' + k; }
      if (q) { attese.add(k); daRiguardare++; if (!giusta(q[3].ric.fonte, x) || q[3].ric.dal !== C.piu(t.start, -14) || q[3].ric.al < g.d || !q[2].includes(String(+g.d.slice(8)))) return 'voce sbagliata ' + JSON.stringify(q);
        if (b && !b.cost_eur && !b.closed_days && !b.closed_dates && !/apr|chiu|orari|apert/i.test([b.warning, b.cost_note].join(' '))) return 'una cosa che non cambia: ' + k; if (b && !b.cost_eur && /biglietto/.test(q[2])) return 'un biglietto che non c\'è: ' + k; }
    }
    if (ric.some(q => !attese.has(q[0]))) return 'voci di un altro viaggio';
    if (new Set(ric.map(q => q[1] + q[2])).size !== ric.length) return 'due voci uguali';
    // Quello che manca: una riga per ogni "Da verificare" dei giorni, tranne i voli
    const dubbi = new Set(t.days.flatMap(g => g.stops.filter(s => s.s === 'check' && s.why !== 'giorno e orario del volo').map(s => s.n + s.why))), voci = T.get('verifica')?.[3].ric.voci || []; if (dubbi.size !== voci.length || voci.some(v => !dubbi.has(v.n + v.che) || !v.quando)) return 'dettagli che mancano';
    if (F.D.dest.entry && !(T.get('ingresso')?.[3].ric && !T.get('ingresso')[3].ric.dal && giusta(T.get('ingresso')[3].ric.fonte, F.D.dest.entry))) return 'regole d\'ingresso';
    if (/sicur[oa]\b|verificat|garanti/i.test(ric.map(q => q[1].length + q[2]).join() + t.nota + (t.costo?.nota || '')) || !/li abbiamo letti/.test(t.nota)) return 'parole: ' + t.nota;
    return t.costo && (!t.costo.fonti.length || t.costo.fonti.some(([n, f]) => !n || !f.su.length)) ? 'fonti del costo' : '';
  };
  // Per prove.js: dopo il nome quali percorsi comporre, e con --solo-percorsi ci si ferma lì. Senza niente si prova tutto
  const QUALI = process.argv[2] && new RegExp(process.argv[2]);
  for (const { id: d } of cat.destinazioni) {
    const F = await file(d), terra = {}; new Function('window', fs.readFileSync(path.join(dir, d, 'mappa.js'), 'utf8'))(terra); const arte = fs.readFileSync(path.join(dir, '..', 'art.js'), 'utf8') + (fs.existsSync(path.join(dir, d, 'disegni.js')) ? fs.readFileSync(path.join(dir, d, 'disegni.js'), 'utf8') : '');
    for (const [x, variante] of F.D.routes.flatMap(y => [[y], ...(y.variants || []).map(w => [A.variante(y, F.D, w.id), w.id])])) {
      if (QUALI && !QUALI.test(x.id)) continue;
      const guai = new Set(); let n = 0;
      for (const mese of x.months) for (const fatica of [1, 2, 3, 4, 5]) {
        const r = { mese, giorni: x.days.length, budget: 1, clima: 1, selvaggio: 3, fatica };
        if (!A.adatta(x, F.D, r, R)) continue;
        const date = C.partenze(x, F.D, r, '2026-12-23', R);
        for (const start of new Set([date[0], date.at(-1)])) {
          if (!start) continue; n++;
          const t = C.componi('prova', { dest: d, route: x.id, start, r, variante }, F), sbaglia = (c, m) => c || guai.add(m);
          const testo = JSON.stringify(t);
          sbaglia(!/undefined|NaN|\[object|null null/.test(testo), 'testo rotto ' + testo.match(/.{40}(undefined|NaN|\[object).{20}/)?.[0]);
          // La mappa che si vede prima di creare il viaggio passa dagli stessi punti, se la data non sposta niente
          const a = A.adatta(x, F.D, r, R), prima = C.sullaMappa(a.days, x, F.D, C.guida(a.days, x, F.D, F.tempi, cat.regole.limits.local_min)), nomi = L => L.join(), punti = L => JSON.stringify(L.map(g => [g.base, g.ll, g.stops.map(s => [s.da, s.ll])]));
          sbaglia(nomi(t.days.flatMap(g => g.stops.filter(s => s.id).map(s => s.id))) !== nomi(a.days.flatMap(g => g.programma.map(q => q.b ? q.b.id : q.l.id + (q.back ? '-ritorno' : '')))) || punti(t.days) === punti(prima), 'mappa prima di creare');
          sbaglia(t.days.length === x.days.length && t.end === t.days.at(-1).d, 'giorni');
          sbaglia(new Set(t.days.map(g => g.t)).size === t.days.length, 'due giorni con lo stesso titolo: una nota (note.js) finirebbe nel giorno sbagliato');
          const mr = n === 1 && mappaRicordo(t, terra.MAPDATA); sbaglia(!mr, mr);   // la mappa non cambia con la data: una volta basta
          sbaglia(!t.rivedere, 'da rivedere, appena creato: ' + t.rivedere?.[0]);
          t.days.forEach((g, i) => {
            sbaglia(g.stops.length || g.base, 'giorno vuoto ' + (i + 1));
            sbaglia([g.ll, ...g.stops.map(s => s.ll)].every(l => Array.isArray(l) && l.every(Number.isFinite)), 'coordinate ' + (i + 1));
            sbaglia(new RegExp(`^\\s+${g.art}\\(\\)`, 'm').test(arte), 'disegno ' + g.art);
            for (const s of g.stops) { const b = F.D.blocks[s.id]; if (b) { sbaglia(b.months.includes(Number(g.d.slice(5, 7))), 'chiuso ' + s.id); sbaglia(b.difficulty <= fatica || s.opt, 'faticoso ' + s.id); sbaglia(!b.warning || s.avv.includes(b.warning), 'avviso perso ' + s.id); sbaglia(b.cost_eur != null || s.why, 'prezzo ignoto non detto ' + s.id); } }
            sbaglia(!x.days[i].over_limit || g.lungo, 'giornata lunga non detta');
            const s = x.days[i].base && F.D.bases[x.days[i].base].sleep, l = g.letto || {}, lb = l.ancora ? {} : l;
            sbaglia(!x.days[i].base === !g.letto && (!g.letto || !s === !!l.manca), 'dove dormire non detto ' + (i + 1));
            if (s) { sbaglia(l.zona === s.area && l.solo === (s.only || undefined) && (l.ancora ? t.days[i - 1].base === g.base : l.perche === s.why && (l.evita || null) === s.avoid), 'dove dormire ' + g.base); sbaglia(!s.busy?.includes(Number(g.d.slice(5, 7))) || l.presto, 'prenotare presto non detto ' + g.base); sbaglia(!l.presto || s.busy, 'prenotare presto inventato ' + g.base); sbaglia(!lb.parcheggio || lb.parcheggio === s.parking && x.vehicle !== 'public', 'parcheggio ' + g.base); }
          });
          sbaglia(t.scopri.every(s => s.cr.a && s.cr.l && s.cr.lu && s.cr.u && fs.existsSync(path.join(dir, d, 'img', s.k + '.jpg'))), 'foto o crediti');
          // La foto di ogni giorno: di un suo posto, mai due volte la stessa. Se manca, i suoi posti non ne hanno o si sono già viste
          const figure = A.figure(t.days.map(g => ({ t: g.t, L: g.stops.map(s => ({ k: s.foto, n: s.n, opt: s.opt })) })));
          sbaglia(new Set(figure.filter(Boolean)).size === figure.filter(Boolean).length && t.days.every((g, i) => figure[i] ? g.stops.some(s => s.foto === figure[i]) : g.stops.every(s => !s.foto || figure.slice(0, i).includes(s.foto))), 'foto dei giorni ' + figure);
          sbaglia(t.scopri.every(s => t.days[s.day].stops.some(q => q.foto === s.k)), 'il giorno scritto in Scopri non ha quel posto');
          sbaglia(t.scopri.some(s => s.k === t.copertina), 'copertina'); sbaglia(t.quiz.length >= 5, 'quiz corto ' + t.quiz.length);
          sbaglia(new Set(t.todo.map(q => q[0])).size === t.todo.length, 'todo doppi');
          { const g = guaiFonti(t, a, F); sbaglia(!g, g); }
          const soste = Z.soste(t.days); sbaglia(soste.map(q => `notte-${q.i} Dormire ${A.prepA(q.base)} ${q.base}`).join() === t.todo.filter(q => /^notte-/.test(q[0])).map(q => q[0] + ' ' + q[1]).join() && soste.every(q => q.a === C.piu(q.da, q.fine - q.i)), 'alloggi: le soste non sono quelle da prenotare');
          sbaglia(t.scopri.every(s => !t.libro.capitoli[s.k] || t.libro.tavole[s.k]), 'tavole');
        }
      }
      prova(`${x.id}${variante ? ':' + variante : ''}: ${n} viaggi composti senza errori`, n && !guai.size, [...guai]);
    }
  }
  if (process.argv[3] === '--solo-percorsi') { console.log(`\n${ok} prove su ${ok + ko} superate`); process.exit(ko ? 1 : 0); }

  // In quanti e da dove
  const G = await file('croazia'), con = C.componi('prova', v0, G), senza = C.componi('prova', V.leggi(id), G), detto = t => JSON.stringify([t.chi, t.todo.map(q => q.slice(0, 3)), t.days.map(g => g.stops.map(s => s.p))]);
  prova('persone e città: nel viaggio e nelle cose da prenotare', con.chi === '4 persone, partenza da Palermo' && /Da Palermo/.test(con.todo[0][2]) && con.todo.filter(q => /4 persone/.test(q[2])).length > 3 && con.days[0].stops[0].p.includes('da Palermo') && con.days.at(-1).stops.at(-1).p.includes('per Palermo'), con.todo);
  prova('  senza, il viaggio non ne parla', senza.chi === '' && !/person[ae]|undefined|Palermo/.test(detto(senza)), detto(senza));
  prova('ogni luogo dice se Daniele lo ha visitato o viene dalle fonti', con.days.flatMap(g => g.stops).every(s => !G.D.blocks[s.id] || s.liv === G.D.blocks[s.id].level) && con.conosciuti === A.conosciuti(con.days.flatMap(g => g.stops).filter(s => s.liv).map(s => G.D.blocks[s.id])), con.conosciuti);

  // Altro aeroporto
  const noF = await file('norvegia-occidentale'), nzF = await file('nuova-zelanda-sud'), vai = (F0, dest, route, start, variante, altro) => C.componi('prova', V.pulito({ dest, route, start, variante, r: { mese: Number(start.slice(5, 7)), giorni: 10, budget: 1, clima: 1, selvaggio: 3, fatica: 3 }, ...altro }), F0);
  const scr = vai(noF, 'norvegia-occidentale', 'no-bergen-alesund', '2027-07-10'), ctr = vai(noF, 'norvegia-occidentale', 'no-bergen-alesund', '2027-07-10', 'contrario'), ane = vai(noF, 'norvegia-occidentale', 'no-bergen-alesund', '2027-07-10', 'bergen');
  prova('altro aeroporto: al contrario si arriva ad Ålesund e si riparte da Bergen, ovunque', ctr.days[0].stops[0].n === 'Arrivo ad Ålesund' && ctr.days.at(-1).stops.at(-1).n === 'Rientro da Bergen' && /^da Ålesund a Bergen/.test(ctr.formula) && /Arrivo ad Ålesund .*rientro da Bergen/.test(ctr.todo[0][2]), [ctr.formula, ctr.todo[0]]);
  prova('  il testo è quello della variante, mai quello del percorso', [ctr, ane].every(t => t.testo !== scr.testo && !JSON.stringify(t).includes(scr.testo)) && /al contrario/.test(ctr.testo), [ctr.testo, ane.testo]);
  prova('  il nome non dice più la direzione vecchia', scr.titolo === 'Da Bergen ad Ålesund' && ctr.titolo === 'Da Ålesund a Bergen' && ane.titolo === 'Anello da Bergen' && vai(noF, 'norvegia-occidentale', 'no-fiordi-grande-traversata', '2027-07-10', 'bergen').titolo === 'La grande traversata dei fiordi', [ctr.titolo, ane.titolo]);
  prova('  gli stessi posti al contrario, quelli persi non ci sono più', scr.scopri.map(s => s.k).sort().join() === ctr.scopri.map(s => s.k).sort().join() && scr.scopri.some(s => s.k === noF.D.blocks['no-aksla'].photo) && !ane.scopri.some(s => s.k === noF.D.blocks['no-aksla'].photo), ctr.scopri.map(s => s.k));
  const nzS = vai(nzF, 'nuova-zelanda-sud', 'nz-alpi-e-fiordi', '2027-02-06'), nzV = vai(nzF, 'nuova-zelanda-sud', 'nz-alpi-e-fiordi', '2027-02-06', 'christchurch'), nzC = vai(nzF, 'nuova-zelanda-sud', 'nz-alpi-e-fiordi', '2027-02-06', 'contrario');
  prova('  la variante può durare di più', nzS.days.length === 9 && nzV.days.length === 10 && nzV.end === '2027-02-15', nzV.end);
  // Una missione d'arrivo scritta qui, che nomina la città: quelle del catalogo cambiano
  const nzM = JSON.parse(JSON.stringify(nzF)), cielo = v => JSON.stringify(vai(nzM, 'nuova-zelanda-sud', 'nz-alpi-e-fiordi', '2027-02-06', v).missioni).includes('cielo di Christchurch');
  nzM.extra.missions.unshift({ block: null, team: 'La prima foto di gruppo sotto il cielo di Christchurch.' });
  prova('  arrivando a Queenstown nessuna missione parla del cielo di Christchurch', cielo() && !cielo('contrario'), nzC.missioni);
  const vS = vai(noF, 'norvegia-occidentale', 'no-bergen-alesund', '2027-07-10', 'contrario', { voli: { arrivo: '2027-07-10T12:00', rientro: '2027-07-19T15:00' } });
  prova('  con gli orari dei voli', !vS.voli.guaio && vS.days[0].stops[0].h === '12:00' && /entro le 13:00/.test(vS.days.at(-1).stops.at(-1).info), [vS.voli, vS.days.at(-1).stops.at(-1)]);
  let mai; try { vai(noF, 'norvegia-occidentale', 'no-bergen-alesund', '2027-07-10', 'altra'); } catch (e) { mai = e.message; } prova('  una variante che non c\'è non diventa in silenzio il percorso scritto', /non trovata/.test(mai), mai);

  // Il viaggio segue la sua data: feste, valigia, tombola e temperature. Sempre su una copia: queste cose il catalogo può averle o no
  const clona = F0 => JSON.parse(JSON.stringify(F0)), jpF = clona(await file('giappone-kansai')), hrF = clona(G), treni = F0 => vai(F0, 'giappone-kansai', 'jp-kyoto-nara-osaka', '2027-05-01'), inverno = (g = '2027-01-05') => vai(hrF, 'croazia', 'hr-plitvice-inverno', g);
  jpF.D.dest.periods = [{ name: 'Capodanno', from: '12-29', to: '01-04', text: 'Molto chiude.' }, { name: 'Golden Week', from: '2027-04-29', to: '2027-05-05', text: 'Tutto pieno.', avoid: true }];
  const nomi = (da, a) => C.periodi(jpF.D.dest, da, a).map(x => x.nome + ' ' + x.da).join();
  prova('periodi: con l\'anno valgono una volta, senza anno sempre, anche a cavallo di Capodanno', nomi('2027-05-05', '2027-05-12') === 'Golden Week 2027-04-29' && nomi('2028-05-01', '2028-05-08') === '' && nomi('2028-01-03', '2028-01-10') === 'Capodanno 2027-12-29' && nomi('2027-12-20', '2027-12-29') === 'Capodanno 2027-12-29' && nomi('2027-05-06', '2027-05-12') === '', [nomi('2028-01-03', '2028-01-10'), nomi('2027-12-20', '2027-12-29')]);
  const oro = treni(jpF); prova('  nel viaggio si dicono in cima e nei loro giorni, non negli altri', oro.feste.length === 1 && oro.feste[0].quando === 'dal 29 aprile al 5 maggio' && oro.days.every(g => (g.festa?.slice(0, 2).join(' ') === 'In questi giorni: Golden Week.') === (g.d <= '2027-05-05')), oro.days.map(g => g.festa));
  jpF.D.dest.periods = [{ name: 'Stagione', from: '04-20', to: '05-20', text: 'Lunga.' }, { name: 'Festa', from: '05-03', to: '05-03', text: 'Breve.' }]; const lunga = treni(jpF);
  prova('  un periodo che dura tutto il viaggio si dice solo in cima', lunga.feste.length === 2 && lunga.days.every(g => (g.festa?.slice(0, 2).join(' ') || '') === (g.d === '2027-05-03' ? 'In questo giorno: Festa.' : '')), lunga.days.map(g => g.festa));
  const vigilia = T => T.days.filter(g => g.vigilia).map(g => `${g.d} ${g.vigilia[0]} ${g.vigilia[2].map(k => T.feste[k].testo).join(' ')}`).join('|');
  prova('  il giorno prima di una festa si dice che domani comincia, con quale; mai per quella già in corso', vigilia(lunga) === '2027-05-02 Domani: Breve.' && vigilia(oro) === '' && lunga.days.filter(g => g.festa).every(g => lunga.feste[g.festa[2][0]].nome === 'Festa'), [vigilia(lunga), vigilia(oro)]);
  jpF.D.dest.periods = [{ name: 'Ponte', from: '05-03', to: '05-04', text: 'Due giorni.' }, { name: 'Festa', from: '05-03', to: '05-03', text: 'Breve.', before: 'Si fa la spesa.' }]; const ponte = treni(jpF);
  prova('  due che cominciano insieme si dicono insieme, con quello che c\'è da fare prima', vigilia(ponte) === '2027-05-02 Da domani: Due giorni. Breve.' && ponte.days.find(g => g.vigilia).vigilia[1] === 'Ponte, Festa. Si fa la spesa.', ponte.days.map(g => g.vigilia));
  const letti = jpF.D.routes.find(x => x.id === 'jp-kyoto-nara-osaka').days.map(d => d.base), mezzo = letti.find(b => b !== letti[0]);
  jpF.D.dest.periods = [{ name: 'Fiera', from: '04-20', to: '05-07', text: 'In una città.', bases: [mezzo] }, { name: 'Altrove', from: '05-02', to: '05-03', text: 'Lontano.', bases: ['nessuna'] }]; const fiera = treni(jpF);
  prova('  un periodo di un posto solo vale per chi dorme lì, nei giorni in cui è lì', fiera.feste.map(f => f.nome).join() === 'Fiera' && fiera.days.every((g, i) => !!g.festa === (g.d <= '2027-05-07' && (letti[i] === mezzo || letti[i - 1] === mezzo))), [fiera.feste, fiera.days.map(g => g.festa)]);
  delete jpF.D.dest.periods; prova('  senza periodi nel catalogo non cambia niente', !('feste' in treni(jpF)) && treni(jpF).days.every(g => !('festa' in g)));
  const unaSua = hrF.D.routes.find(x => x.id === 'hr-plitvice-inverno').days.flatMap(d => d.stops).find(s => s.block).block;   // una sua tappa, qualunque sia oggi
  hrF.D.dest.packing = [['sempre', 'Zaino', 'x'], ['zanzare', 'Antizanzare', 'x', { months: [6, 7, 8] }], ['neve', 'Guanti', 'x', { months: [12, 1, 2] }], ['krka', 'Costume', 'x', { blocks: ['hr-krka'] }], ['laghi', 'Scarpe', 'x', { blocks: [unaSua, 'hr-krka'], months: [1] }], ['patente', 'Patente', 'x', { car: true }]];
  prova('valigia: solo quello che serve in quel mese, in quelle tappe e a chi guida', inverno().valigia.map(x => x.join()).join('|') === 'sempre,Zaino,x|neve,Guanti,x|laghi,Scarpe,x|patente,Patente,x', inverno().valigia);
  jpF.D.dest.packing = [['patente', 'Patente', 'x', { car: true }], ['sempre', 'Zaino', 'x']]; prova('  in treno la patente non serve', treni(jpF).valigia.map(x => x[0]).join() === 'sempre', treni(jpF).valigia);
  hrF.extra.bingo = ['Gatto', { text: 'Lucertola al sole', months: [6, 7] }, { text: 'Neve', months: [1] }]; hrF.extra.missions = [{ block: null, team: 'Bagno di sera', months: [7] }, { block: null, team: 'Pupazzo di neve', months: [1] }];
  prova('  così anche la tombola, le missioni e "Buono a sapersi"', inverno().bingo.join() === 'Gatto,Neve' && /Pupazzo/.test(JSON.stringify(inverno().missioni)) && !/Bagno/.test(JSON.stringify(inverno().missioni)), inverno().bingo);
  const rf = hrF.D.routes.find(x => x.id === 'hr-plitvice-inverno'); delete rf.climate; const altrove0 = inverno().tempo;
  rf.climate = { base: 'zagabria', tmax_c: [4, 6, 11, 16, 21, 25, 27, 27, 21, 16, 9, 4], tmin_c: [-3, -2, 1, 5, 10, 14, 15, 15, 11, 6, 2, -2], years: '1991–2020' };
  prova('  le temperature solo se si dorme dove sono state misurate', altrove0 === undefined && inverno().tempo.startsWith('A Zagabria di solito ci sono 4 °C di giorno e −3 °C di notte a gennaio. Sono le medie degli anni 1991–2020'), [altrove0, inverno().tempo]);

  // Dove dormire
  const dorme = (F0, d, route, start, r) => C.componi('prova', { dest: d, route, start, r: { mese: Number(start.slice(5, 7)), giorni: 11, budget: 1, clima: 0, selvaggio: 3, fatica: 5, ...r } }, F0).days.filter(g => g.base).map(g => ({ base: g.base, ...g.letto }));
  const iF = await file('islanda'), lug = dorme(iF, 'islanda', 'is-ring-road', '2027-07-10'), giu = dorme(iF, 'islanda', 'is-ring-road', '2027-06-10');
  prova('dove dormire: a luglio in Islanda si prenota presto, a giugno solo dove lo dice la fonte', lug.every(l => l.presto) && giu.filter(l => l.presto).every(l => l.base === 'Vík'), giu.filter(l => l.presto));
  const muto = JSON.parse(JSON.stringify(G)); muto.D.bases.smoljanac.sleep = null;
  const zitto = C.componi('prova', V.leggi(id), muto); prova('  zona non ancora controllata: si dice, e non si inventa', zitto.days.filter(g => g.base === 'Smoljanac').every(g => g.letto.manca && !g.letto.zona) && !/undefined|null/.test(JSON.stringify(zitto.todo)), zitto.todo);
  prova('  nel viaggio non c\'è nessun indirizzo web: quelli dei partner li fa partner.js, se sono accesi', !/https?:|www\./.test(JSON.stringify([lug, giu, con.todo], (k, x) => ['fonte', 'voci'].includes(k) ? undefined : x)));   // tranne le pagine dove si è letto (fonti.js)

  // I link ai siti dei partner. Gli indirizzi qui sotto sono finti: quelli veri stanno solo in config.js
  const P = require('../partner.js'), casa = {}; require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'config.js'), 'utf8'), { window: casa });
  const TIPI = ['hotel', 'booking', 'volo', 'auto', 'biglietti', 'esim'], pieno = { cerca: 'x', posto: 'prova.x', lat: 1.5, lng: -2.25, arrivo: '2027-06-01', partenza: '2027-06-02', persone: 2, da: 'FCO', a: 'KEF', rientro_da: 'KEF', andate: ['2027-06-01'], ritorno: '2027-06-08', detto: 'Prova' }, primoLink = (...x) => P.links(...x)[0] || null;
  prova('partner: in config.js ci sono tutti i tipi, e una riga accesa ha un indirizzo che funziona', TIPI.join() === Object.keys(casa.PARTNER).join() && TIPI.every(k => { const p = casa.PARTNER[k], l = primoLink(k, pieno, casa.PARTNER); return typeof p.attivo === 'boolean' && p.testo && (p.attivo ? l : l === null); }), casa.PARTNER);
  const riga = (url, altro) => ({ hotel: { attivo: true, testo: 'Cerca', url, ...altro }, volo: { attivo: true, testo: 'Cerca', url, ...altro } }), HO = 'https://hotel.example/s?ss={cerca}&in={arrivo}&out={partenza}&n={persone}', VO = 'https://voli.example/s?da={da}&a={a}&g={andata}&r={ritorno}&n={persone}', VO2 = VO + '&rda={rientro_da}';
  prova('  spento, senza indirizzo, a metà o non https: nessun link', [riga(HO, { attivo: false }), riga(''), riga([]), riga(undefined), {}, undefined, riga(HO + '&x={altro}'), riga(HO + '&x={}'), riga('http://hotel.example/{cerca}'), riga('javascript:{cerca}')].every(t => primoLink('hotel', pieno, t) === null) && primoLink('hotel', { ...pieno, cerca: '' }, riga(HO)) === null && primoLink('hotel', undefined, riga(HO)) === null);
  prova('  le date nella forma che vuole il sito', primoLink('volo', pieno, riga('https://voli.example/{da}{andata:GGMM}{a}{ritorno:GGMM}?x={andata:GG/MM/AAAA}&y={andata:AAMMGG}')).url === 'https://voli.example/FCO0106KEF0806?x=01%2F06%2F2027&y=270601', primoLink('volo', pieno, riga('https://voli.example/{da}{andata:GGMM}{a}{ritorno:GGMM}?x={andata:GG/MM/AAAA}&y={andata:AAMMGG}')));
  const dentro = primoLink('hotel', { ...pieno, cerca: "N'Kob & Përmet, 100% (Vík)" }, riga(HO, { via: 'https://partner.example/r?id=1&u={link}' })).url;
  prova('  passando dal sito del partner, la ricerca arriva intera', !/['()]/.test(dentro) && new URL(new URL(dentro).searchParams.get('u')).searchParams.get('ss') === "N'Kob & Përmet, 100% (Vík)", dentro);
  const open = { ...pieno, rientro_da: 'BGO' }, singolo = { solo_andata: 'https://voli.example/s?da={da}&a={a}&g={andata}' }, cerca = (...x) => P.links(...x).map(l => l.testo + ' ' + new URL(l.url).search);
  prova('  si riparte da un altro aeroporto: solo un modello che lo dice', primoLink('volo', open, riga(VO)) === null && new URL(primoLink('volo', open, riga([VO, VO2])).url).searchParams.get('rda') === 'BGO' && !primoLink('volo', pieno, riga([VO, VO2])).url.includes('rda'));
  prova('  o, se il sito cerca un volo solo, uno all\'andata e uno al ritorno', cerca('volo', open, riga(VO, singolo)).join() === 'Volo di andata: 1° giugno ?da=FCO&a=KEF&g=2027-06-01,Volo di ritorno: 8 giugno ?da=BGO&a=FCO&g=2027-06-08' && !cerca('volo', { ...open, da: undefined }, riga(VO, singolo)).length && cerca('volo', pieno, riga(VO, singolo)).length === 1, cerca('volo', open, riga(VO, singolo)));
  const lontano = { ...pieno, andate: ['2027-05-30', '2027-05-31'] };
  prova('  due date possibili: una ricerca per ognuna', cerca('volo', lontano, riga(VO)).join() === 'Cerca: 30 maggio ?da=FCO&a=KEF&g=2027-05-30&r=2027-06-08&n=2,Cerca: 31 maggio ?da=FCO&a=KEF&g=2027-05-31&r=2027-06-08&n=2', cerca('volo', lontano, riga(VO)));
  const accanto = (url, altro) => { const t = riga(url, altro); return P.spiega('volo', pieno, P.links('volo', pieno, t), t); };
  prova('  la commissione si dice sempre, salvo dove non c\'è; le persone solo se il sito le riceve', accanto(VO) === 'Prova, 2 persone. ' + P.NOTA && accanto('https://voli.example/{a}', { commissione: false, nota: 'Nota.' }) === 'Prova. Nota.', [accanto(VO), accanto('https://voli.example/{a}', { commissione: false, nota: 'Nota.' })]);
  prova('  Google Voli: l\'indirizzo provato da Daniele, e acceso solo quello che non dà commissioni', primoLink('volo', { ...pieno, da: 'MXP', andate: ['2027-04-10'], ritorno: '2027-04-17' }, casa.PARTNER)?.url === 'https://www.google.com/travel/flights?q=Flights%20from%20MXP%20to%20KEF%20on%202027-04-10%20through%202027-04-17&hl=it&curr=EUR' && TIPI.every(k => !casa.PARTNER[k].attivo || casa.PARTNER[k].commissione === false), casa.PARTNER);
  const privacy = fs.readFileSync(path.join(__dirname, '..', 'privacy.js'), 'utf8');
  prova('  ogni ricerca accesa è nella pagina della privacy', TIPI.every(k => !casa.PARTNER[k].attivo || privacy.includes(`P.${k}.attivo &&`)));
  const dormi = { hotel: { ...casa.PARTNER.hotel, attivo: true } };
  prova('  Google Hotel, anche da spento: l\'indirizzo provato da Daniele', primoLink('hotel', { ...pieno, cerca: 'Reykjavik', arrivo: '2027-06-12', partenza: '2027-06-14' }, dormi).url === 'https://www.google.com/travel/search?q=hotels%20in%20Reykjavik%202027-06-12%20to%202027-06-14&hl=it&curr=EUR', primoLink('hotel', pieno, dormi));
  // Booking.com, passando da Stay22: spento. Con un numero finto si prova l'indirizzo, che qui non si apre mai. Come si accende: BOOKING.md
  const conB = altro => ({ booking: { ...casa.PARTNER.booking, ...altro } }), BO = conB({ attivo: true, numero: 'PROVA' }), vik = { ...pieno, cerca: 'Vík í Mýrdal, Islanda', posto: 'islanda.vik', lat: 63.419, lng: -19.005, arrivo: '2027-06-12', partenza: '2027-06-14' };
  prova('  Booking.com: spento, senza numero o con un numero di soli spazi non c\'è', casa.PARTNER.booking.attivo === false && casa.PARTNER.booking.numero === '' && [{}, { numero: 'PROVA' }, { attivo: true }, { attivo: true, numero: ' ' }, { attivo: true, numero: undefined }].every(x => primoLink('booking', vik, conB(x)) === null), casa.PARTNER.booking);
  prova('  acceso: solo posto, notti e persone, e accanto si dice della commissione', primoLink('booking', vik, BO)?.url === 'https://www.stay22.com/allez/booking?aid=PROVA&lat=63.419&lng=-19.005&checkin=2027-06-12&checkout=2027-06-14&adults=2&lang=it&currency=EUR' && primoLink('booking', { ...vik, lat: undefined }, BO) === null
    && P.spiega('booking', vik, P.links('booking', vik, BO), BO) === `Prova, 2 persone. ${P.NOTA} ${casa.PARTNER.booking.nota} ${casa.PARTNER.booking.pochi.testo}` && P.spiega('booking', pieno, P.links('booking', pieno, BO), BO) === `Prova, 2 persone. ${P.NOTA} ${casa.PARTNER.booking.nota}`, [primoLink('booking', vik, BO), P.spiega('booking', vik, P.links('booking', vik, BO), BO)]);
  prova('  e la pagina non può caricare niente da Stay22 o da Booking.com, nemmeno per sbaglio', !/stay22|booking/i.test(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')));
  prova('  senza città: il modello che non la chiede, o niente', primoLink('volo', { ...pieno, da: undefined }, riga(VO)) === null && primoLink('volo', { ...pieno, da: undefined }, riga([VO, 'https://voli.example/s?a={a}'])).url === 'https://voli.example/s?a=KEF');
  prova('  ogni città da cui si parte ha il suo codice', Object.keys(A.CITTA).every(c => /^[A-Z]{3}$/.test(A.CODICI[c])) && new Set(Object.values(A.CODICI)).size === Object.keys(A.CITTA).length && Object.keys(A.CODICI).length === Object.keys(A.CITTA).length, A.CODICI);

  // Tutto il catalogo: le parole di ogni zona, le notti di ogni viaggio, gli aeroporti di ogni variante
  const guaiP = new Set(); let zone = 0, soste = 0;
  for (const { id: d } of cat.destinazioni) {
    const F0 = await file(d), no = m => guaiP.add(d + ' ' + m);
    for (const s of [...Object.values(F0.D.bases), ...F0.D.dest.airports].map(x => x.sleep?.search).filter(Boolean)) for (const persone of [1, 12]) {
      zone++; const q = new URL(primoLink('hotel', { cerca: s, arrivo: '2027-12-30', partenza: '2028-01-02', persone }, riga(HO)).url).searchParams;
      if (q.get('ss') !== s || q.get('in') !== '2027-12-30' || q.get('out') !== '2028-01-02' || q.get('n') !== String(persone) || new URL(primoLink('hotel', { cerca: s, arrivo: '2027-12-30', partenza: '2028-01-02' }, dormi).url).searchParams.get('q') !== `hotels in ${s} 2027-12-30 to 2028-01-02`) no('zona ' + s);
    }
    for (const [y, variante] of F0.D.routes.flatMap(y => [[y], ...(y.variants || []).map(w => [A.variante(y, F0.D, w.id), w.id])])) for (const mese of new Set([y.months[0], y.months.at(-1), ...y.months.filter(m => m === 12)])) for (const persone of [undefined, 12]) {
      const r = { mese, giorni: y.days.length, budget: 1, clima: 1, selvaggio: 3, fatica: 5 }, L = C.partenze(y, F0.D, r, '2026-12-23', R), start = L.at(-1), n = y.days.length - 1; if (!start) continue;
      for (const voli of [undefined, { arrivo: start + 'T21:30' }, { arrivo: C.piu(start, 1) + 'T00:40' }, { rientro: C.piu(start, n + 1) + 'T08:30' }, { arrivo: start + 'T12:00', rientro: C.piu(start, n) + 'T15:00' }]) {
        const t = C.componi('codicesegreto', V.pulito({ dest: d, route: y.id, start, variante, voli, persone, citta: 'roma', r }), F0), chi = `${y.id} ${variante || ''} ${JSON.stringify(voli)}: `;
        // Ogni notte sta in una ricerca sola, e la ricerca finisce quando si cambia letto
        t.days.forEach((g, i) => {
          if (!g.base || g.letto.manca) return;
          const prima = i && t.days[i - 1].base === g.base, k = g.letto.cerca, parole = [...Object.values(F0.D.bases), ...F0.D.dest.airports.map(p => ({ name: p.sleep?.area.split(',')[0], sleep: p.sleep }))].find(b => b.name === g.base)?.sleep.search;
          if (!parole && !k) return;   // il catalogo non ha parole che funzionano: nessun link
          if (prima ? k : k?.cerca !== parole) return no(chi + 'ricerca doppia o mancante, giorno ' + (i + 1));
          if (prima) return; soste++;
          let z = i; while (t.days[z].base === g.base) z++;
          const u = primoLink('hotel', k, riga(HO)).url, q = new URL(u).searchParams;
          const B = new URL(primoLink('booking', k, BO)?.url || 'x:'), letto = F0.D.bases[k.posto.split('.')[1]];   // lo stesso letto su Booking.com: il suo posto, le sue notti, e nient'altro
          if (letto?.name !== g.base || !k.posto.startsWith(d + '.') || [...B.searchParams].join('&') !== `aid,PROVA&lat,${letto.ll[0]}&lng,${letto.ll[1]}&checkin,${g.d}&checkout,${t.days[z].d}&adults,${persone || 2}&lang,it&currency,EUR`) no(chi + 'Booking ' + B);
          if (q.get('in') !== g.d || q.get('out') !== t.days[z].d || q.get('n') !== String(persone || 2) || !q.get('ss') || u.includes('codicesegreto')) no(chi + 'notti ' + u);
        });
        const x = t.todo[0][3]?.volo, tutti = t.voli && !t.voli.guaio && voli.arrivo && voli.rientro;
        if (tutti ? x : !x) { no(chi + 'voli da cercare'); continue; } if (tutti) continue;
        const L = P.links('volo', x, riga(VO2)).map(l => new URL(l.url).searchParams), prima = (C.anticipo(F0.D.dest, start) || [0]).slice().sort().reverse(), atterra = voli?.arrivo?.slice(0, 10) || t.start;
        if (L.length !== prima.length || L.some((q, i) => q.get('da') !== 'ROM' || q.get('a') !== y.airport || q.get('rda') !== (y.airport_out || y.airport) || C.piu(q.get('g'), prima[i]) !== (atterra > t.start && !prima[i] ? t.start : atterra) || q.get('r') !== (voli?.rientro?.slice(0, 10) || t.end) || q.get('n') !== String(persone || 2))) no(chi + 'voli ' + L);
      }
    }
  }
  prova(`  ${zone / 2} zone per 1 e 12 persone, ${soste} soste e i voli di ogni percorso e variante: date, parole e aeroporti giusti`, zone > 100 && soste > 400 && !guaiP.size, [guaiP.size, ...guaiP].slice(0, 6));
  // I posti con poche strutture sono codici del catalogo: uno che cambia nome perde la sua frase. Si dice, ma non è un errore: il catalogo cambia ogni giorno
  const persi = []; for (const x of casa.PARTNER.booking.pochi.dove) { const [d, b] = x.split('.'); if (!cat.destinazioni.some(y => y.id === d) || !(await file(d)).D.bases[b]) persi.push(x); }
  if (persi.length) console.log('-     Booking.com, "pochi" in config.js: questi posti non sono più nel catalogo: ' + persi.join(', '));
  const nzP = vai(nzF, 'nuova-zelanda-sud', 'nz-alpi-e-fiordi', '2027-02-06', undefined, { citta: 'milano', persone: 1 }).todo[0][3].volo, noP = vai(noF, 'norvegia-occidentale', 'no-bergen-alesund', '2027-07-11', undefined, { persone: 12 }).todo[0][3].volo;
  const nzL = P.links('volo', nzP, casa.PARTNER).map(l => l.testo + ' ' + new URL(l.url).searchParams.get('q'));
  prova('  Google Voli, ritorno da un altro aeroporto: un link per ogni volo', nzL.join() === 'Volo di andata: 4 febbraio Flights from MIL to CHC on 2027-02-04 oneway,Volo di andata: 5 febbraio Flights from MIL to CHC on 2027-02-05 oneway,Volo di ritorno: 14 febbraio Flights from ZQN to MIL on 2027-02-14 oneway' && !P.links('volo', noP, casa.PARTNER).length, nzL);
  prova('  accanto al link c\'è scritto che cosa si cerca', nzP.detto === 'Da Milano a Christchurch, andata il 4 o il 5 febbraio, ritorno da Queenstown il 14 febbraio' && /più aeroporti/.test(P.spiega('volo', nzP, P.links('volo', nzP, casa.PARTNER), casa.PARTNER)) && !noP.avviso && noP.detto === 'A Bergen, andata l\'11 luglio, ritorno da Ålesund il 20 luglio' && con.days[0].letto.cerca.detto === 'Dal 12 giugno al 13 giugno', [nzP.detto, noP.detto, con.days[0].letto.cerca]);

  // Dall'aeroporto alla città (to_town), quando si è senza auto. CITTA: dove si dorme, scritto a mano per i primi aeroporti.
  // Un aeroporto nuovo non ha bisogno di una riga: il testo del catalogo deve nominare il paese dove si dorme, altrimenti l'app non deve dire niente
  const citta = {}, guaiC = new Set(), CITTA = { TIA: 'Tirana', ZAG: 'Zagabria', KEF: 'Reykjavík', SVG: null, BGO: 'Bergen', AES: 'Ålesund', RAK: 'Marrakech', SJO: 'San José', CHC: 'Christchurch', ZQN: 'Queenstown', KIX: /^(Kyoto|Osaka)$/ };
  for (const { id: d } of cat.destinazioni) {
    const F0 = await file(d);
    for (const [y, variante] of F0.D.routes.flatMap(y => [[y], ...(y.variants || []).map(w => [A.variante(y, F0.D, w.id), w.id])])) {
      const start = `2027-${String(y.months[0]).padStart(2, '0')}-08`, giorno = n => C.piu(start, n), ultimo = y.days.length - 1, porto = c => F0.D.dest.airports.find(p => p.code === c);
      for (const voli of [undefined, { arrivo: giorno(0) + 'T14:00', rientro: giorno(ultimo) + 'T15:00' }, { arrivo: giorno(0) + 'T20:30', rientro: giorno(ultimo) + 'T09:30' }, { arrivo: giorno(0) + 'T23:00' }, { rientro: giorno(ultimo) + 'T07:15' }, { arrivo: giorno(0) + 'T23:00', rientro: giorno(ultimo + 1) + 'T08:30' }]) {
        const t = C.componi('prova', V.pulito({ dest: d, route: y.id, start, variante, voli, r: { mese: y.months[0], giorni: ultimo + 1, budget: 1, clima: 1, selvaggio: 3, fatica: 5 } }), F0), no = m => guaiC.add(`${y.id} ${variante || ''} ${JSON.stringify(voli)}: ${m}`);
        t.days.forEach((g, i) => g.stops.forEach(s => {
          const c = i ? y.airport_out || y.airport : y.airport, senza = !i && s.c === 'volo' && /albergo|corse|come andare da/.test(s.why) || s.id === 'auto-riconsegna', p = porto(c), atteso = Object.hasOwn(CITTA, c) ? CITTA[c] ?? (g.base === 'Stavanger' ? g.base : null) : p.to_town?.includes(g.base) || g.base === p.name ? g.base : undefined, inZona = g.base === p.sleep?.area.split(',')[0] || /aeroporto/.test(g.base);
          if (!senza && !(y.vehicle === 'public' && !i && s.c === 'volo')) return s.mezzi && no('detto dove non serve: ' + s.n);
          // Se il viaggio ha già la sua corsa dall'aeroporto all'albergo, quelle parole non servono: la corsa è lì sotto
          if (inZona) { if (s.mezzi || !y.days[0].stops?.[0]?.link && !/^come andare in albergo/.test(s.why)) no('indicazioni per la città, ma si dorme all\'aeroporto'); return; }
          if (atteso === undefined) { if (s.mezzi) no('indicazioni per un altro paese: ' + s.mezzi[0]); return; }
          if (!s.mezzi || s.mezzi[1] !== p.to_town || senza && s.s !== 'check') return no('non detto: ' + s.n);
          citta[c] = (citta[c] || 0) + 1;
          if (atteso === null ? s.mezzi[0] !== 'Dall\'aeroporto a Stavanger:' || !/^come andare da Stavanger a Jørpeland/.test(s.why) : s.mezzi[0] !== 'Dall\'aeroporto alla città:' || !(atteso.test ? atteso.test(g.base) : atteso === g.base)) no(`${s.mezzi[0]} ${g.base} ${s.why}`);
        }));
      }
    }
  }
  prova('dall\'aeroporto alla città: detto quando si è senza auto e si dorme lì, mai se si dorme all\'aeroporto o con l\'auto', !guaiC.size, [guaiC.size, ...guaiC].slice(0, 5));
  prova('  provato in tutti gli aeroporti che lo hanno', cat.destinazioni.length < 8 || Object.keys(CITTA).every(c => citta[c]), citta);
  const mu = JSON.parse(JSON.stringify(nzF)); mu.D.dest.airports.forEach(p => { delete p.to_town; });
  const conT = vai(nzF, 'nuova-zelanda-sud', 'nz-balene-e-baie', '2027-02-06', undefined, { voli: { arrivo: '2027-02-06T19:30' } }), senzaT = vai(mu, 'nuova-zelanda-sud', 'nz-balene-e-baie', '2027-02-06', undefined, { voli: { arrivo: '2027-02-06T19:30' } });
  prova('  se il catalogo non lo dice resta "Da verificare", come prima', conT.days[0].stops[0].mezzi && !senzaT.days[0].stops[0].mezzi && /^come andare in albergo senza auto/.test(senzaT.days[0].stops[0].why), [conT.days[0].stops[0], senzaT.days[0].stops[0]]);

  // Date
  const F = await file('islanda'), x = F.D.routes.find(q => q.id === 'is-ring-road'), r = { mese: 9, giorni: 11, budget: 1, clima: 0, selvaggio: 3, fatica: 3 };
  const date = C.partenze(x, F.D, r, '2026-12-23', R);
  prova('Islanda a settembre: si parte al massimo il 20, per non finire a ottobre', date[0] === '2027-09-01' && date.at(-1) === '2027-09-20', [date[0], date.at(-1)]);
  prova('  e si dice perché', /ottobre/.test(C.problema(x, F.D, r, '2027-09-25', R)), C.problema(x, F.D, r, '2027-09-25', R));
  prova('mese in corso: solo giorni futuri', C.partenze(x, F.D, r, '2027-09-10', R)[0] === '2027-09-11' && C.partenze(x, F.D, r, '2027-09-29', R)[0] === '2028-09-01');
  const due = C.partenze(x, F.D, r, '2027-09-10', R), solo = C.partenze(x, F.D, r, '2027-08-10', R);
  prova('  ci sono anche quelli dell\'anno dopo, solo se il mese è quello di oggi', due.some(g => g.startsWith('2028')) && solo.every(g => g.startsWith('2027')), due.at(-1));
  prova('"ad agosto", non "a agosto"', A.aMese(8) === 'ad agosto' && A.aMese(4) === 'ad aprile' && A.aMese(6) === 'a giugno');

  // Treni e traghetti, senza auto, notte in viaggio: un viaggio finto sulla Croazia
  const H = JSON.parse(JSON.stringify(await file('croazia'))), y = H.D.routes[0];
  Object.assign(H.D.links, {
    'hr-treno': { id: 'hr-treno', by: 'train', from: 'ZAG', to: 'smoljanac', both_ways: true, hours: 2.5, months: [6], weather: false, cost_eur: 12, book_ahead: true, checked_at: '2026-12-01' },
    'hr-notte': { id: 'hr-notte', by: 'ferry', from: 'skradin', to: 'slunj', both_ways: false, hours: 9, months: [6], weather: false, cost_eur: null, cost_note: 'Orario non ancora uscito.', overnight: true, checked_at: '2026-12-01' }
  });
  y.vehicle = 'public'; y.days.forEach(g => delete g.drive_h);
  y.days[0].stops = [{ link: 'hr-treno', at: '10:00' }]; y.days[3].stops.push({ link: 'hr-notte', at: '21:00' }); y.days[3].base = null;
  const t = C.componi('finto', { dest: 'croazia', route: y.id, start: '2027-06-08', r: { mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 } }, H), tr = t.days[0].stops[1], no = t.days[3];
  prova('senza auto: niente guida, niente auto da prenotare', t.days.every(g => !g.km && !g.drive && !g.strada) && !t.todo.some(q => q[0] === 'auto') && !t.guida.length, t.todo);
  prova('  treno: nome, partenza e arrivo', tr.n === 'Treno da Zagabria a Smoljanac' && tr.da[0] === 45.74 && tr.ll[0] === 44.941 && t.todo.some(q => /^Prenotare: Treno/.test(q[1])), tr);
  prova('  notte in traghetto', no.notte === 'in viaggio' && !no.base && no.stops.at(-1).why === 'il prezzo del biglietto' && Array.isArray(no.ll), no);
  prova('  "l\'8 giugno", non "il 8"', t.todo[0][2].includes('l\'8 giugno'), t.todo[0]);
  // Un treno che cambia orario in una data (at_before): vale quello del suo giorno, e sul nuovo si dice da quando
  { const prima = y.days[1].stops, con = quando => { y.days[1].stops = [{ link: 'hr-treno', at: '08:00', at_before: [quando, '07:35'], back: true }, ...prima]; return C.componi('finto', { dest: 'croazia', route: y.id, start: '2099-06-08', r: { mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 } }, H).days[1].stops[0]; }, a = con('2099-06-10'), b = con('2099-06-09'), c = con('2020-06-09'); y.days[1].stops = prima;
    prova('  un orario che cambia in una data: vale quello del giorno, e quello nuovo si dice', a.h === '07:35' && !/orario nuovo/.test(a.info) && b.h === '08:00' && /È l'orario nuovo, che vale dal 9 giugno 2099: fino all'8 giugno si parte alle 07:35\./.test(b.info) && c.h === '08:00' && !/orario nuovo/.test(c.info), [a.h, a.info, b.h, b.info]); }
  const gita = y.days[1].stops; y.days[1].stops = [{ link: 'hr-treno', at: '08:00', back: true }, ...gita, { link: 'hr-treno', at: '18:00' }];
  const ar = C.componi('finto', { dest: 'croazia', route: y.id, start: '2027-06-08', r: { mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 } }, H).todo.filter(q => /^Prenotare: Treno/.test(q[1]));
  prova('  lo stesso treno, andata e ritorno in un giorno: due righe, ognuna con la sua spunta', ar.length === 3 && new Set(ar.map(q => q[0])).size === 3 && ar[1][1] !== ar[2][1], ar);
  y.days[1].stops = gita;
  // La fermata dove si sale, la tessera, e le ore libere di chi atterra presto
  const suoi = { dest: 'croazia', route: y.id, start: '2027-06-08', r: { mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 } }, L1 = H.D.links['hr-treno'], fa = voli => C.componi('finto', { ...suoi, voli }, H);
  y.days[1].stops = [{ link: 'hr-treno', at: '08:00', back: true }, ...gita, { link: 'hr-treno', at: '18:00' }];
  Object.assign(L1, { board: { name: 'Stazione centrale', ll: [45.8, 15.9] }, board_back: { name: 'Fermata del parco', ll: [44.9, 15.6] }, cost_eur: 0, cost_note: 'Compreso nella tessera da 10 € per 24 ore. Altro.' });
  const sa = fa().days[1].stops.filter(q => q.c === 'passaggio'), te = fa().todo.filter(q => /^tessera/.test(q[0]));
  prova('  la fermata dove si sale, diversa all\'andata e al ritorno', sa[0].p.startsWith('Si sale qui: Fermata del parco.') && sa[0].sale[0] === 44.9 && sa[1].p.startsWith('Si sale qui: Stazione centrale.') && sa[1].sale[0] === 45.8 && !tr.sale && !/Si sale qui/.test(tr.p), sa);
  prova('  la tessera: una riga sola, con i giorni', te.length === 1 && te[0][2] === 'Compreso nella tessera da 10 € per 24 ore. Le corse sono nei giorni 1 e 2.', te);
  prova('  i giorni senza auto lo dicono, per le indicazioni', fa().days.every(g => g.piedi));
  const vuoto = JSON.parse(JSON.stringify(await file('croazia'))); vuoto.D.routes[0].days[0].stops = [];
  const arrivo = h => C.componi('finto', { ...suoi, voli: { arrivo: '2027-06-08T' + h } }, vuoto).days[0].stops[0].info; prova('  chi atterra presto sa che la giornata è libera, chi atterra tardi non legge niente', /giornata è libera: chiedete all'alloggio/.test(arrivo('07:00')) && !/libera/.test(arrivo('15:00') + arrivo('21:00')), arrivo('07:00'));
  // La tappa che l'ultimo giorno perde e che va al primo: prima si passa dall'albergo
  const mosso = JSON.parse(JSON.stringify(vuoto)), giorniZ = mosso.D.routes[0].days, zagabria = mosso.D.blocks['hr-zagabria']; Object.assign(zagabria, { name: 'Torre Azzurra', duration_h: 2, open: ['09:00', '18:00'] }); mosso.D.routes[0].vehicle = 'car';
  giorniZ[0].base = 'zagabria'; Object.assign(giorniZ.at(-2), { title: 'Riposo', stops: [] }); giorniZ.at(-1).stops = [{ block: 'hr-zagabria', at: '10:00' }];
  const conVoli = C.componi('finto', { ...suoi, voli: { arrivo: '2027-06-08T09:30', rientro: '2027-06-15T11:00' } }, mosso).days[0], T1 = require('../voli.js').strade(mosso.D, mosso.tempi).km;
  prova('  se al primo giorno arriva una tappa dell\'ultimo, prima si passa dall\'albergo e si chiede per i bagagli', conVoli.stops[1]?.n === zagabria.name && conVoli.stops.length === 2 && /Prima di cominciare si passa dall'albergo: chiedete all'alloggio se potete lasciare i bagagli/.test(conVoli.stops[0].info), conVoli.stops);
  prova('  e i km di quel giorno contano anche la strada fino all\'albergo', conVoli.bagagli === 0 && conVoli.km === Math.round(T1('ZAG', 'zagabria') + T1('zagabria', 'hr-zagabria') + T1('hr-zagabria', 'zagabria')) && conVoli.km > Math.round(T1('ZAG', 'hr-zagabria') + T1('hr-zagabria', 'zagabria')), [conVoli.km, conVoli.bagagli, T1('ZAG', 'zagabria'), T1('zagabria', 'hr-zagabria'), T1('ZAG', 'hr-zagabria')]);
  // La visita in più di chi atterra presto (early_visits): sulla tappa si dice perché c'è, nel libro non entra, e il costo non cambia
  {
  const lista = JSON.parse(JSON.stringify(vuoto)), via = lista.D.routes[0], z = lista.D.blocks['hr-zagabria'];
  via.days.forEach(g => { g.stops = g.stops.filter(t => t.block !== 'hr-zagabria'); }); via.days[0].base = 'zagabria'; via.vehicle = 'car'; via.early_visits = ['hr-zagabria']; Object.assign(z, { duration_h: 1.5, cost_eur: 0, difficulty: 1, open: ['09:00', '18:00'] });
  const fatto = (early, h = '09:30') => { via.early_visits = early; return C.componi('finto', { ...suoi, voli: { arrivo: '2027-06-08T' + h } }, lista); }, conPiu = fatto(['hr-zagabria']), senzaPiu = fatto(undefined), extra = conPiu.days[0].stops.find(t => t.id === 'hr-zagabria');
  prova('  chi atterra presto trova la visita in più, e sulla tappa si dice perché', extra?.h && /È una visita in più, perché atterrate presto: se siete stanchi saltatela\.$/.test(extra.info) && conPiu.days[0].stops.length === senzaPiu.days[0].stops.length + 1 && conPiu.voli.frasi.some(f => f.startsWith('Atterrate presto: ')) && !fatto(['hr-zagabria'], '19:00').days[0].stops.some(t => t.id === 'hr-zagabria'), [conPiu.days[0].stops, conPiu.voli]);
  prova('  nel libro non entra, e il costo è lo stesso', z.chapter && !conPiu.libro.capitoli[z.photo] && !(z.chapter in senzaPiu.libro.tavole) && !conPiu.libro.tavole[z.photo] && JSON.stringify(conPiu.costo) === JSON.stringify(senzaPiu.costo) && conPiu.scopri.some(t => t.k === z.photo), [Object.keys(conPiu.libro.capitoli), conPiu.costo, senzaPiu.costo]);
  }
  for (const k of ['board', 'board_back']) delete L1[k]; Object.assign(L1, { cost_eur: 12, cost_note: undefined }); y.days[0].stops = [{ link: 'hr-treno', at: '10:00' }]; y.days[1].stops = gita;
  prova('  un biglietto da 0 euro: compreso nella tessera sull\'autobus, gratis solo sul traghetto con l\'auto', C.biglietto({ by: 'bus', cost_eur: 0, cost_note: 'Compreso nella tessera da 10,50 € per 24 ore. Il resto non si sa.' }) === 'compreso nella tessera da 10,50 € per 24 ore' && /^gratis per i passeggeri/.test(C.biglietto({ by: 'ferry', takes_car: true, cost_eur: 0, cost_note: 'Passeggeri gratis.' })) && C.biglietto({ cost_eur: 0 }) === 'gratis' && C.biglietto({ cost_eur: null }) === 'prezzo da verificare' && C.biglietto({ cost_eur: 12.5 }) === '~12,50 €');
  H.D.links['hr-treno'].closed_dates = ['06-08'];
  const fermo = C.componi('finto', { dest: 'croazia', route: y.id, start: '2027-06-08', r: { mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 } }, H), tf = fermo.days[0].stops.find(s => s.id === 'hr-treno'); delete H.D.links['hr-treno'].closed_dates;
  prova('  un treno che quel giorno non c\'è: si dice sulla tratta, in cima e nell\'elenco, e non si manda a prenotarlo', /^L'8 giugno non c'è: in questa data serve un altro modo/.test(tf.avv) && fermo.chiusure.restano === 1 && fermo.todo.some(q => q[1] === 'Trovare un altro modo: Treno da Zagabria a Smoljanac' && q[2] === 'L\'8 giugno non c\'è') && !fermo.todo.some(q => /^Prenotare: Treno/.test(q[1])), [tf.avv, fermo.chiusure, fermo.todo.map(q => q.slice(0, 3))]);
  y.vehicle = 'car';
  const q = C.componi('finto', { dest: 'croazia', route: y.id, start: '2027-06-12', r: { mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 } }, H);
  prova('auto lasciata prima del treno: quel giorno non si guida', q.days[0].km === 0 && !q.days[0].strada && q.days[2].km >= 0, q.days.map(g => g.km));

  // Mete lontane: il giorno 1 è l'arrivo, e l'aereo parte prima
  const lontane = ['Pacific/Auckland', 'Asia/Tokyo', 'Europe/Oslo', 'Atlantic/Reykjavik', 'Africa/Casablanca', 'America/Costa_Rica'].filter(timezone => C.anticipo({ timezone }, '2027-02-06') || C.anticipo({ timezone }, '2027-07-06'));
  prova('mete lontane: solo dove si arriva una o due date dopo', lontane.join() === 'Pacific/Auckland,Asia/Tokyo', lontane);

  const nz = { timezone: 'Pacific/Auckland', leave_before: [1, 2] }, uno = { timezone: 'Asia/Tokyo', leave_before: [1] };
  prova('mete lontane: i giorni in cui partire dall\'Italia', C.partenza(nz, '2027-02-06') === 'il 4 o il 5 febbraio' && C.partenza(nz, '2027-02-09') === 'il 7 o l\'8 febbraio' && C.partenza(nz, '2027-03-02') === 'il 28 febbraio o il 1° marzo', ['2027-02-06', '2027-02-09', '2027-03-02'].map(g => C.partenza(nz, g)));
  prova('  quanti giorni prima lo dice il catalogo', C.partenza(uno, '2027-02-06') === 'il 5 febbraio' && C.partenza({ timezone: 'Europe/Rome' }, '2027-02-06') === null, C.partenza(uno, '2027-02-06'));

  // Con gli orari dei voli (i calcoli si provano in prova-voli.js: qui come arrivano nel viaggio)
  const isl = await file('islanda'), costa = await file('costa-rica'), vIs = { dest: 'islanda', route: 'is-ring-road', start: '2027-07-10', r: { mese: 7, giorni: 11, budget: 1, clima: 0, selvaggio: 3, fatica: 3 } };
  const w = C.componi('prova', V.pulito({ ...vIs, voli: { arrivo: '2027-07-10T16:00', rientro: '2027-07-20T13:30' } }), isl), zero = C.componi('prova', vIs, isl);
  prova('voli: atterraggio e decollo nel viaggio, con quando essere in aeroporto (Keflavík chiede 3 ore)', w.days[0].stops[0].h === '16:00' && !w.days[0].stops[0].s && w.days.at(-1).stops.at(-1).h === '13:30' && /entro le 10:30/.test(w.days.at(-1).stops.at(-1).info), [w.days[0].stops[0], w.days.at(-1).stops.at(-1)]);
  prova('  la grotta che non ci sta non è più in nessun giorno, e si dice', !JSON.stringify([w.days, w.scopri, w.todo]).includes('Víðgelmir') && w.voli.frasi.some(f => f.includes('Víðgelmir')), w.voli);
  prova('  senza orari il viaggio non cambia e non ne parla', !zero.voli && zero.days[0].stops.some(s => s.id === 'is-vidgelmir') && zero.days[0].stops[0].s === 'check', zero.days[0].stops);
  const crT = C.componi('prova', V.pulito({ dest: 'costa-rica', route: 'cr-vulcano-nuvole-pacifico', start: '2027-02-13', r: { mese: 2, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 }, voli: { arrivo: '2027-02-13T19:00', rientro: '2027-02-20T09:30' } }), costa), auto = crT.todo.find(q => q[0] === 'auto')[2], notti = crT.todo.filter(q => /^notte/.test(q[0]));
  prova('voli: auto e alberghi seguono i giorni nuovi', auto === 'Dal 14 febbraio al 19 febbraio' && notti.length === 5 && /^Dormire ad Alajuela$/.test(notti.at(-1)[1]) && crT.days[6].base === 'Alajuela' && !crT.days[0].km && !crT.days[7].km, [auto, notti]);
  prova('  ritiro e riconsegna dell\'auto hanno il loro posto', crT.days[1].stops[0].id === 'auto-ritiro' && crT.days[6].stops.at(-1).id === 'auto-riconsegna' && crT.days.flatMap(g => g.stops).every(s => s.n && Array.isArray(s.ll)), crT.days.map(g => g.stops.map(s => s.n)));
  const la = crT.days[6].letto, sj = crT.days[0].letto;
  prova('  ultima notte ad Alajuela: la zona dell\'aeroporto, da prenotare presto, senza parcheggio perché l\'auto è già resa', /^Alajuela/.test(la.zona) && la.presto && !la.parcheggio && la.perche, la);
  prova('  prima notte senza auto: niente parcheggio', sj.zona && !sj.parcheggio && zero.days.some(g => g.letto?.parcheggio), sj);
  const rottoV = C.componi('prova', V.pulito({ ...vIs, route: 'is-selvaggia', r: { ...vIs.r, fatica: 5 }, voli: { arrivo: '2027-07-10T16:00' } }), isl);
  prova('  un volo che non funziona più: il viaggio si apre com\'è scritto, e lo dice', rottoV.voli.guaio && rottoV.days.length === 11, rottoV.voli);
  // Il costo nel viaggio: lo stesso dell'anteprima, su tutti i percorsi che hanno i prezzi, da 1 a 12 persone. Il secondo conto si rifà qui, con i numeri del catalogo
  // Quello che manca dal conto si dice, con il giorno delle corse; se c'è tutto non si dice niente
  const inventati = L => C.costo({ days: L, vehicle: 'public', cost: { car_days: 0, bed: [100, 100], bed_at: '2026-12-01' } }, L.map(programma => ({ programma })), { dest: { prices: { high: [], food: { eur: 40, checked_at: '2026-12-01' }, local: { eur: 5, checked_at: '2026-12-01' } } } }, 5, 2, R.costs);
  const corsa = (by, cost_eur) => ({ l: { id: by, by, cost_eur } }), visita = (n, cost_eur) => ({ b: { id: 'v' + n, name: 'Visita ' + n, cost_eur } }), dice = L => inventati(L).fuori;
  prova('fuori dal conto: niente se i prezzi ci sono, anche a zero', dice([[corsa('bus', 0), visita(1, 0)], [visita(2, 12)]]) === undefined, dice([[corsa('bus', 0)]]));
  prova('  una corsa con il suo giorno, due visite per nome', dice([[corsa('bus', 3)], [corsa('transfer', null), visita(1, null)], [visita(2, null)]]) === 'Fuori dal conto, perché non ne abbiamo il prezzo: il trasferimento del giorno 2, «Visita 1» e «Visita 2».', dice([[corsa('bus', 3)], [corsa('transfer', null), visita(1, null)], [visita(2, null)]]));
  prova('  andata e ritorno lo stesso giorno e in giorni diversi, e tante visite solo contate', dice([[corsa('transfer', null), corsa('transfer', null)], [corsa('train', null), visita(1, null), visita(2, null)], [corsa('train', null), visita(3, null)]]) === 'Fuori dal conto, perché non ne abbiamo il prezzo: i trasferimenti del giorno 1, i treni dei giorni 2 e 3 e 3 visite.', dice([[corsa('transfer', null), corsa('transfer', null)], [corsa('train', null), visita(1, null), visita(2, null)], [corsa('train', null), visita(3, null)]]));
  const storti = []; let conti = 0, prezzati = 0;
  for (const { id: d } of cat.destinazioni) {
    const F = await file(d), P = F.D.dest.prices, K = R.costs;
    for (const x of F.D.routes) for (const m of [x.months[0], x.months.at(-1)]) {
      const r = { mese: m, giorni: x.days.length, budget: 1, clima: 1, selvaggio: 3, fatica: 5 }, start = C.partenze(x, F.D, r, '2026-12-23', R)[0], a = A.adatta(x, F.D, r, R), anteprima = C.prezza(x, F.D, F.tempi, F.regole.limits.local_min); if (!start) continue;
      for (const persone of [undefined, 1, 2, 3, 4, 7, 12]) {
        const t = C.componi('prova', V.pulito({ dest: d, route: x.id, start, r, ...(persone ? { persone } : {}) }), F), n = persone || K.people, no = (c, q) => c || storti.push([x.id, m, persone, q]), c = t.costo; conti++;
        const { per, fonti, ...resto } = c || {}, atteso = C.costo(anteprima, a.days, F.D, m, n, K); no(JSON.stringify(c ? resto : null) === JSON.stringify(atteso), 'diverso dall\'anteprima'); if (!c) continue; prezzati++;
        const alto = P.high.includes(m), e = q => [q.eur].flat().at(alto ? -1 : 0), giorni = x.days.length, auto = Math.ceil(n / K.car_max), tipo = x.vehicle === '4x4' ? '4x4' : Math.ceil(n / auto) >= K.big_from ? 'big' : 'car', notti = x.days.filter(g => g.base).reduce((q, g) => q + e(F.D.bases[g.base].bed || P.bed), 0);
        const strada = x.vehicle === 'public' ? e(P.local) * giorni : (e(P[{ car: 'car', big: 'car_big', '4x4': 'car_4x4' }[tipo]]) * anteprima.cost.car_days + anteprima.cost.km / 100 * K.l_100km[tipo] * e(P.fuel) + x.car_extra.eur) * auto / n;
        const tot = strada + notti * Math.ceil(n / 2) / n + e(P.food) * giorni + t.days.flatMap(g => g.stops).reduce((q, s) => q + ((F.D.blocks[s.id] || F.D.links[(s.id || '').replace(/-ritorno$/, '')])?.cost_eur || 0), 0);
        const scritto = Number(c.tutto.match(/circa ([\d.]+) €/)[1].replace('.', '')); no(Math.abs(scritto - tot) <= K.round / 2 * giorni + 1 && scritto === Number(c.giorno.match(/([\d.]+) €/)[1].replace('.', '')) * giorni, `in tutto ${scritto}, il secondo conto dice ${Math.round(tot)}`);
        // Le facoltative a pagamento sono nel conto: si dice nella voce e nella nota, con quanto pesano. Se non ce ne sono non si dice niente
        const opz = t.days.flatMap(g => g.stops).reduce((q, s) => q + (F.D.blocks[s.id]?.optional && F.D.blocks[s.id].cost_eur || 0), 0), detto = c.nota.match(/facoltative sono già nel conto, circa ([\d.]+) €/); no(opz ? detto && Math.abs(Number(detto[1].replace('.', '')) - opz) <= .5 && c.parti.some(([k]) => /facoltative/.test(k)) : !detto && !c.parti.some(([k]) => /facoltative/.test(k)), 'facoltative ' + opz);
        no(per === (n === 1 ? '1 persona' : n + ' persone') && /senza il volo/.test(c.tutto) && /il prezzo più vecchio è di [a-z]+ 20\d\d/.test(c.nota) && c.parti.length >= 3, 'parole');
        // Dove il prezzo degli autobus locali non si trova (local 0, il Cile) la voce non c'è, né nel conto né tra le pagine lette: le corse stanno in "Fuori dal conto"
        // Senza auto le parole valgono per una metro, per l'autobus di un'isola e per un tuk-tuk
        // La tessera vale sui mezzi pubblici: un'auto con autista già pagata (l'Egitto) non è una tessera
        no(d !== 'egitto-nilo' || !c.parti.some(([k]) => /tessera/.test(k)), 'tessera in Egitto');
        no(x.vehicle !== 'public' || !e(P.local) && !c.parti.concat(fonti).some(([k]) => k === 'Spostamenti di ogni giorno') || c.parti.some(([k]) => ['Spostamenti di ogni giorno', 'Mezzi pubblici, con la tessera'].includes(k)) && !c.parti.some(([k]) => /metro|in città/i.test(k)), 'spostamenti: ' + c.parti.map(([k]) => k).join());
      }
    }
  }
  prova(`il costo nel viaggio: ${conti} casi, ${prezzati} con i prezzi, come nell'anteprima e come un secondo conto`, prezzati > 20 && !storti.length, storti.slice(0, 5));
  {
    // Con i voli i giorni veri possono essere di più, e una notte può passare accanto all'aeroporto
    const v = { ...vIs, persone: 2 }, parte = (t, n) => Number(t.costo.parti.find(p => p[0] === n)[1].replace(/\D/g, '')), base = C.componi('prova', V.pulito(v), isl), fine = base.end, N = base.days.length;
    const inPiu = C.componi('prova', V.pulito({ ...v, voli: { rientro: C.piu(fine, 1) } }), isl), presto = C.componi('prova', V.pulito({ ...v, voli: { rientro: fine + 'T07:00' } }), isl);
    prova('  una notte in più si conta nei letti e nel cibo', inPiu.days.length === N + 1 && Math.abs(parte(inPiu, 'Letti') * (N + 1) - parte(base, 'Letti') * N) > 40 && Math.abs(parte(inPiu, 'Cibo') - parte(base, 'Cibo')) <= 1, [base.costo, inPiu.costo]);
    prova('  una notte accanto all\'aeroporto costa come nella base più vicina', presto.days.at(-2).base === 'Keflavík' && presto.costo && presto.costo.parti.length === base.costo.parti.length && Math.abs(parte(presto, 'Letti') - parte(base, 'Letti')) <= 6, [base.costo.parti, presto.costo?.parti]);
  }

  // Due fusi nello stesso viaggio, e i giorni di chiusura
  const copia = JSON.parse(JSON.stringify(isl)), basi = isl.D.routes.find(z => z.id === vIs.route).days.map(d => d.base), dueFusi = basi.findIndex((b, i) => i && b && b !== basi[i - 1]), altra = basi[dueFusi];
  copia.D = { ...copia.D, dest: { ...copia.D.dest, bases: copia.D.dest.bases.map(b => b.id === altra ? { ...b, timezone: 'Europe/London' } : b) } }; copia.D.bases = { ...copia.D.bases, [altra]: copia.D.dest.bases.find(b => b.id === altra) };
  const fus = C.componi('prova', V.pulito(vIs), copia), pari = C.componi('prova', V.pulito(vIs), isl);
  prova('una base in un altro fuso: il giorno lo sa, e il cambio si dice quando si arriva e quando si riparte', fus.days.every((d, i) => (d.tz === 'Europe/London') === (basi[i] === altra)) && / un'ora più avanti che /.test(fus.days[dueFusi].orologio) && fus.days.filter(d => d.orologio).length === 2 && / un'ora più indietro che /.test(fus.days.findLast(d => d.orologio).orologio), fus.days.map(d => [d.base, d.tz, d.orologio]));
  prova('  senza timezone sulle basi non c\'è niente di nuovo', pari.days.every(d => !('tz' in d) && !('orologio' in d)));
  const settimana = g => new Date(g + 'T00:00Z').getUTCDay() || 7, ferma = Object.values(isl.D.blocks).find(b => b.id === pari.days[2].stops.find(s => isl.D.blocks[s.id])?.id);
  ferma.closed_days = [settimana(pari.days[2].d)]; const chi = C.componi('prova', V.pulito(vIs), isl), inVolo = C.componi('prova', V.pulito({ ...vIs, voli: { arrivo: vIs.start + 'T11:00' } }), isl), rotta = C.componi('prova', V.pulito({ ...vIs, start: C.piu(vIs.start, 1) }), isl);
  const tap = t => t.days.flatMap(d => d.stops.filter(s => s.id === ferma.id).map(s => ({ ...s, d: d.d })))[0], sincera = t => { const s = tap(t); return settimana(s.d) === ferma.closed_days[0] ? /è chiuso: in questa data non si può visitare/.test(s.avv) && t.chiusure.restano === 1 : t.chiusure.restano === 0 && /Chiuso (il|la) /.test(s.info); };
  prova('una tappa chiusa quel giorno: si sposta o si dice, anche con i voli', chi.chiusure.frasi.length && sincera(chi) && sincera(inVolo) && inVolo.voli && !chi.voli, [chi.chiusure, tap(chi)]);
  prova('  con un altro giorno di arrivo è aperta: niente da dire, solo quando chiude', !rotta.chiusure && /Chiuso (il|la) /.test(tap(rotta).info) && !/è chiuso/.test(tap(rotta).avv || ''), tap(rotta));
  delete ferma.closed_days;
  // Lo stesso con una data: "chiuso dal … al …", e negli altri mesi non se ne parla
  const suo = pari.days[2].d; ferma.closed_dates = [`${C.piu(suo, -1).slice(5)}/${suo.slice(5)}`]; const inData = C.componi('prova', V.pulito(vIs), isl), dopo = C.componi('prova', V.pulito({ ...vIs, start: C.piu(vIs.start, 20) }), isl), ora = tap(inData), dentroIl = ora.d >= C.piu(suo, -1) && ora.d <= suo;
  prova('una tappa chiusa in certe date: si sposta o si dice, venti giorni dopo non se ne parla', inData.chiusure.frasi.length && (dentroIl ? /^Dal(l')? ?\d.* è chiuso: in questa data non si può visitare/.test(ora.avv) : /Chiuso dal/.test(ora.info) && inData.chiusure.restano === 0) && !dopo.chiusure && !/[Cc]hiuso/.test(tap(dopo).info), [inData.chiusure, ora, tap(dopo).info]);
  delete ferma.closed_dates;

  {
    const g = (t, ...L) => ({ t, L: L.map(([k, n, opt]) => ({ k, n, opt })) }), va = (...G) => A.figure(G).map(k => k || '-').join(' ');
    const visto = va(g('Verso Geiranger', ['a', 'Belvedere di Flydalsjuvet'], ['b', 'Geirangerfjord in battello']), g('Balconi e giardini', ['c', 'Il centro storico'], ['d', 'Il Giardino botanico']), g('Un giorno di sabbia', ['e', 'Museo', true], ['f', 'Le dune']), g('Dalla costa alla città', ['g', 'Il porto dalla collina'], ['h', 'Il mercato']), g('Di nuovo al Giardino', ['d', 'Il Giardino botanico'], ['c', 'Il centro storico']), g('Rientro', [undefined, 'Volo'], ['d', 'Il Giardino botanico']));
    prova('la foto di un giorno: il posto del titolo, poi la prima tappa, le facoltative per ultime, mai due volte', visto === 'b d f g c -', visto);
  }
  // Gli alloggi salvati (alloggi.js) seguono il posto e le notti
  {
    const isola = C.componi('X', V.pulito({ ...vIs, persone: 2 }), isl), S = Z.soste(isola.days), salvati = S.map((s, i) => ({ id: s.da, nome: 'Casa ' + i, indirizzo: '', codice: 'C' + i, dove: s.base, da: s.da, a: s.a }));
    const nomi = L => L.map(s => (s.x ? s.x.nome : '-') + (s.diverso ? '!' : '')).join(), giusti = Z.abbina(S, salvati);
    prova('alloggi salvati: ognuno sotto la sua sosta', S.length > 4 && nomi(giusti.soste) === salvati.map(x => x.nome).join() && !giusti.restano.length && !Z.abbina(S, []).soste.some(s => s.x), nomi(giusti.soste));
    // Nel link vanno e tornano uguali, con ogni alfabeto. Un link tagliato o scritto male non salva niente, e i segni con cui si scrive una pagina non passano
    const strani = S.map((s, i) => ({ dove: s.base, da: s.da, a: s.a, nome: 'Casa ñ 日本 «Blu» ' + i, indirizzo: i % 2 ? '' : 'Via 5, ' + s.base, codice: i % 3 ? 'ZX-81' : '' })), link = Z.nelLink(strani), torna = Z.dalLink('Ciao\nhttps://esempio.it/?v=x#alloggi=' + link + '\n\na presto'), brutto = L => Z.dalLink('#alloggi=' + Buffer.from(JSON.stringify(L)).toString('base64url') + 'f');
    const tagliati = Array.from({ length: link.length }, (_, n) => Z.dalLink('#alloggi=' + link.slice(0, n))).filter(L => !L || L.length).length, R = ['Vík', '2027-07-03', '2027-07-05', 'Casa', '', ''];
    prova('alloggi mandati: dal link tornano uguali', JSON.stringify(torna) === JSON.stringify(strani) && Z.dalLink('#info') === null && /^[\w-]+f$/.test(link), torna);
    prova('alloggi mandati: un link tagliato non porta niente', tagliati === 0, tagliati);
    prova('alloggi mandati: un link scritto male non porta niente', [['Vík', '2027-07-05', '2027-07-03', 'Casa'], ['Vík', '2027-13-03', '2027-13-05', 'Casa'], ['Vík', 5, {}, 'Casa'], [], ['', ...R.slice(1)], [...R.slice(0, 3), ' ', '', '']].every(r => !brutto([r]).length) && !brutto({ a: 1 }).length && !brutto([null]).length && brutto(Array(500).fill(R)).length <= 40 && brutto([[...R.slice(0, 3), '<img src=x onerror=alert(1)>', '"><b>', 'x'.repeat(900)]]).every(x => !/[<>"]/.test(JSON.stringify(Object.values(x)).replace(/","|^\["|"\]$/g, '')) && x.codice.length === 40), brutto([R]));
    const D = (base, g) => ({ base, d: '2027-06-' + g }), prima = Z.soste([D('A', 10), D('A', 11), D('B', 12), D('A', 13), D('', 14)]), L = prima.map((s, i) => ({ id: s.da, nome: String(i), dove: s.base, da: s.da, a: s.a })), con = (...g) => { const r = Z.abbina(Z.soste(g), L); return nomi(r.soste) + ' | ' + r.restano.map(({ x, s }) => x.nome + (s ? '>' + s.da.slice(8) : '')).join(); };
    prova('  un giorno in più all\'inizio, una notte tolta, un posto che non c\'è più: niente si perde e niente finisce sotto un altro posto', JSON.stringify([con(D('A', 10), D('A', 11), D('B', 12), D('A', 13)), con(D('A', '09'), D('A', 10), D('A', 11), D('B', 12), D('A', 13)), con(D('A', 11), D('B', 12), D('A', 13)), con(D('A', 10), D('A', 11), D('C', 12), D('A', 13)), con(D('A', 20), D('B', 21))]) === JSON.stringify(['0,1,2 | ', '0!,1,2 | ', '0!,1,2 | ', '0,-,2 | 1', '-,- | 0>20,1>21,2']), con(D('A', '09'), D('A', 10), D('A', 11), D('B', 12), D('A', 13)));
    prova('  una notte "in viaggio" divide due soste nello stesso posto', Z.soste([D('A', 30), D(undefined, 30), D('A', 30)]).length === 2 && Z.soste([D('A', 30)])[0].a === '2027-07-01');
    const g = (nome, indirizzo, base = 'Vík', paese = 'Islanda') => Z.cerca(Z.pulito({ nome, indirizzo }), base, paese);
    prova('  a Google Maps: l\'indirizzo com\'è se dice già la città o sono coordinate, se no con il posto e il Paese', JSON.stringify([g('Hotel Prova', 'Klettsvegur 1, 870 Vík'), g('Hotel Prova', '63.4187, -19.0065'), g('Hotel Prova', 'Klettsvegur 1'), g('Hotel Prova Vík', ''), g('Casa', '', 'Keflavík (aeroporto)'), g('Casa', '', 'Aoraki / Mount Cook', null)]) === JSON.stringify(['Klettsvegur 1, 870 Vík', '63.4187, -19.0065', 'Klettsvegur 1, Vík, Islanda', 'Hotel Prova Vík, Islanda', 'Casa, Keflavík, Islanda', 'Casa, Aoraki Mount Cook']), g('Hotel Prova Vík', ''));
    const strano = Z.pulito({ nome: '  <b>Da "Nino"</b>\n`x`\\ ', indirizzo: 'x'.repeat(500), codice: undefined, altro: 1 });
    prova('  il testo salvato non ha i segni che trasloco.js lascerebbe indietro', strano.nome === "b Da 'Nino' /b 'x'" && strano.indirizzo.length === 160 && strano.codice === '' && Object.keys(strano).join() === 'nome,indirizzo,codice', strano);
  }

  // Le note (note.js) seguono il giorno: lo stesso titolo, poi la stessa data
  {
    const G = (t, d) => ({ t, d: '2027-06-' + d }), n = (id, t, d) => ({ id, testo: id, ...G(t, d) }), L = [n('c', 'Tre', 12), n('a', 'Uno', 10), n('b', 'Uno', 10)], con = (...g) => { const r = N.abbina(g, L); return r.giorni.map(D => D.map(x => x.id + (x.spostata ? '>' : x.diverso ? '!' : '')).join('') || '-').join() + ' | ' + r.restano.map(x => x.id).join(''); };
    const visti = [con(G('Uno', 10), G('Due', 11), G('Tre', 12)), con(G('Uno', 20), G('Due', 21), G('Tre', 22)), con(G('Zero', 10), G('Uno', 11), G('Tre', 12)), con(G('Altro', 10), G('Due', 11)), con(G('Due', 25))]; prova('note: seguono il loro giorno se la data cambia, dicono se il programma è un altro, e non se ne perde nessuna', visti.join(' / ') === 'ab,-,c |  / a>b>,-,c> |  / -,a>b>,c |  / a!b!,- | c / - | abc', visti);
    const gemelli = [G('Uno', 10), G('Uno', 11)], due = N.abbina(gemelli, [{ id: 'z', testo: 'z', ...gemelli[1] }]); prova('  con due giorni dallo stesso titolo, resta in quello della sua data', !due.giorni[0].length && due.giorni[1].length === 1 && !due.giorni[1][0].spostata, due);
    const nomi = Array.from({ length: 50 }, N.nuova); prova('  ogni nota ha il suo nome, in ordine di tempo', new Set(nomi).size === 50 && [...nomi].sort().join() === nomi.join(), nomi.slice(0, 3));
    const strane = [{ d: '2027-07-05', t: 'Dynjandi e Látrabjarg', testo: 'Cena alle 20:30 ñ 日本 🎉\nda «Marco»' }, { d: '2027-07-06', t: 'Dai fiordi al Nord', testo: 'x' }], link = N.nelLink(strane), brutto = L => N.dalLink('#note=' + Buffer.from(JSON.stringify(L)).toString('base64url') + 'f');
    prova('note mandate: dal link tornano uguali, e alloggi e note non si confondono', JSON.stringify(N.dalLink('Ciao\nhttps://esempio.it/?v=x#note=' + link + '\n\na presto')) === JSON.stringify(strane) && N.dalLink('#alloggi=' + link) === null && Z.dalLink('#note=' + link) === null && /^[\w-]+f$/.test(link), N.dalLink('#note=' + link));
    prova('note mandate: un link tagliato o scritto male non porta niente', Array.from({ length: link.length }, (_, k) => N.dalLink('#note=' + link.slice(0, k))).every(L => L && !L.length) && [[['2027-13-05', 'T', 'x']], [['2027-07-05', '', 'x']], [['2027-07-05', 'T', ' \n ']], [[5, {}, []]], [null], { a: 1 }, 'ciao'].every(x => !brutto(x).length) && brutto(Array(500).fill(['2027-07-05', 'T', 'x'])).length <= 40, link);
    const p = N.pulito('  <3 "Nino"  \\ `x`\r\n\n\n\n  fine -> \n ' + 'y'.repeat(900)); prova('  il testo resta leggibile, con i suoi a capo, senza i segni che trasloco.js lascerebbe indietro', p.startsWith("‹3 'Nino' / 'x'\n\nfine -›\nyyy") && p.length === N.MAX && !/[<>"`\\]/.test(p) && N.pulito(p) === p, p.slice(0, 60));
  }

  // Chi ha creato il viaggio cambia i dettagli: quello che si è segnato resta attaccato alla cosa giusta
  const memoria = {}, scritto = k => JSON.parse(memoria['trip:X:' + k] || 'null'); global.localStorage = { getItem: k => memoria[k] ?? null, setItem: (k, v) => { memoria[k] = v; } };
  const conta = t => t.days.length - 1, corto = C.componi('X', V.pulito({ ...vIs, persone: 2 }), isl), ultimaMissione = corto.missioni.findLastIndex(m => m.s);
  const lungo = C.componi('X', V.pulito({ ...vIs, persone: 2, voli: { arrivo: vIs.start + 'T12:00', rientro: C.piu(vIs.start, corto.days.length) + 'T15:00' } }), isl), z = conta(corto) + '-' + (corto.days.at(-1).stops.length - 1);
  const segna = () => { memoria['trip:X:timbri'] = JSON.stringify({ '0-0': { t: 1, id: '0-0' }, [z]: { t: 2, id: z }, 'is-gullfoss': { t: 3, id: 'is-gullfoss' } }); memoria['trip:X:giochi'] = JSON.stringify({ quiz_2: { ok: true, id: 'quiz_2' }, bingo_3: { t: 1, id: 'bingo_3' }, [`mis_${ultimaMissione}_s`]: { t: 1, id: `mis_${ultimaMissione}_s` } }); memoria['trip:X:ui:todo'] = JSON.stringify(Object.fromEntries(corto.todo.map(x => [x[0], true]))); };
  segna(); const primaDi = JSON.stringify(memoria); V.riporta('X', corto, corto, true);
  prova('dettagli uguali: niente si sposta', JSON.stringify(memoria) === primaDi);
  V.riporta('X', corto, lungo, true);
  const zz = conta(lungo) + '-' + (lungo.days.at(-1).stops.length - 1), mm = lungo.missioni.findIndex(m => m.s === corto.missioni[ultimaMissione].s), qq = lungo.quiz.findIndex(q => q.q === corto.quiz[2].q);
  prova('una notte in più: il timbro del rientro segue l\'ultimo giorno, quelli delle tappe restano', lungo.days.length === corto.days.length + 1 && JSON.stringify(scritto('timbri')) === JSON.stringify({ '0-0': { t: 1, id: '0-0' }, [zz]: { t: 2, id: zz }, 'is-gullfoss': { t: 3, id: 'is-gullfoss' } }), scritto('timbri'));
  prova('  missioni e quiz seguono il loro testo, il bingo resta', JSON.stringify(Object.keys(scritto('giochi')).sort()) === JSON.stringify(['bingo_3', mm >= 0 && `mis_${mm}_s`, qq >= 0 && 'quiz_' + qq].filter(Boolean).sort()) && Object.entries(scritto('giochi')).every(([k, v]) => v.id === k), scritto('giochi'));
  const giuste = (t, prima) => t.todo.every(x => !!scritto('ui:todo')[x[0]] === prima.todo.some(y => y[1] === x[1] && y[2] === x[2]));
  prova('  le cose da fare con altre date tornano da fare, le altre restano spuntate', giuste(lungo, corto) && Object.keys(scritto('ui:todo')).length < corto.todo.length, scritto('ui:todo'));
  const inTre = C.componi('X', V.pulito({ ...vIs, persone: 3 }), isl); segna(); V.riporta('X', corto, inTre, true);
  prova('  una persona in più: i letti tornano da prenotare', inTre.todo.filter(x => /^notte-/.test(x[0])).every(x => !scritto('ui:todo')[x[0]]) && scritto('timbri')[z]?.id === z, scritto('ui:todo'));
  segna(); V.riporta('X', corto, { ...corto, todo: corto.todo.map(([k, a, b]) => [k, a, b + ' Corretto.']) }, false);
  prova('una correzione nel catalogo non toglie le spunte', Object.keys(scritto('ui:todo')).length === corto.todo.length);
  const letto1 = corto.todo.find(x => /^notte-/.test(x[0])); segna(); V.riporta('X', corto, { ...corto, todo: corto.todo.map(x => x === letto1 ? [x[0], 'Dormire altrove', x[2]] : x) }, false);
  prova('  tranne quella di un letto che ora è in un altro posto', !(letto1[0] in scritto('ui:todo')) && Object.keys(scritto('ui:todo')).length === corto.todo.length - 1, scritto('ui:todo'));
  // Da ricontrollare (fonti.js). Una copia salvata prima non ha le voci nuove: le spunte di allora restano dove sono, e le voci nuove cominciano senza
  const nuova = x => /^[rv]-/.test(x[0]) || x[0] === 'ingresso', vecchia = { ...corto, todo: corto.todo.filter(x => !nuova(x)).map(([k, a, b, { ric, fonte, ...c }]) => [k, a, b, c]) }, spunta = L => { memoria['trip:X:ui:todo'] = JSON.stringify(Object.fromEntries(L.map(x => [x[0], true]))); };
  spunta(vecchia.todo); V.riporta('X', vecchia, corto, false);
  prova('da ricontrollare: le spunte messe prima restano tutte, e nessuna passa a una voce nuova', corto.todo.some(nuova) && vecchia.todo.some(x => x[0] === 'verifica') && Object.keys(scritto('ui:todo')).sort().join() === vecchia.todo.map(x => x[0]).sort().join(), scritto('ui:todo'));
  spunta([...vecchia.todo, ['ingresso']]); V.riporta('X', { ...vecchia, todo: [...vecchia.todo, ['ingresso', 'Controllare le regole d\'ingresso', 'Islanda: documenti, visto, salute e sicurezza su viaggiaresicuri.it', { q: 'primi' }]] }, corto, false);
  prova('  chi aveva già guardato le regole d\'ingresso ritrova la spunta', scritto('ui:todo').ingresso === true, scritto('ui:todo'));
  segna(); V.riporta('X', corto, corto, false); const primaV = corto.todo.filter(x => /^[rv]-/.test(x[0])), spostato = C.componi('X', V.pulito({ ...vIs, persone: 2, start: C.piu(vIs.start, 1) }), isl);
  V.riporta('X', corto, spostato, true); prova('  con un\'altra data si riguarda: orari e chiusure sono di un altro giorno', primaV.length > 0 && primaV.every(x => !scritto('ui:todo')[x[0]]) && scritto('ui:todo').ingresso, scritto('ui:todo'));
  { const Fo = require('../fonti.js'), x = (sources, checked_at = '2026-12-24', altro) => Fo.di({ sources, checked_at, ...altro }, ['gov.xx']), W = 'https://it.wikipedia.org/wiki/A', B = 'https://blog.example/a', G = 'https://www.parchi.gov.xx/b', S = 'https://straeto.example/x';
    prova('la fonte: prima l\'ufficiale, poi chi fa la corsa, le enciclopedie in fondo', x([W, B, G]).su.map(p => p[0]).join() === 'parchi.gov.xx,blog.example,it.wikipedia.org' && x([B, S], '2026-08-01', { operator: 'Strætó o Straeto' }).su[0][1] === S && x([B], '2026-08-01').quando === 'ad agosto 2026', x([W, B, G]));
    prova('  senza data, senza pagine o con un indirizzo strano non si scrive niente', [x([]), x([B], ''), x([B], '2026-13-01'), x(['javascript:alert(1)']), Fo.di(null), Fo.di({})].every(f => f === null) && x([B, 'javascript:alert(1)']).su.length === 1);
    // Le parole di "Controllare i dettagli che mancano" non cambiano: da quelle si ritrova la spunta
    prova('  andata e ritorno nello stesso giorno: la data una volta sola', C.componi('X', { dest: 'canarie-tenerife-gomera', route: 'es-bus-creste', start: '2027-01-04', r: { mese: 1, giorni: 8, budget: 1, clima: 1, selvaggio: 3, fatica: 5 } }, await file('canarie-tenerife-gomera')).todo.filter(q => /^r-/.test(q[0])).every(q => { const G = q[2].match(/\b(lun|mar|mer|gio|ven|sab|dom) \d+/gi) || []; return G.length > 0 && new Set(G.map(g => g.toLowerCase())).size === G.length; })); }
  segna(); V.riporta('X', corto, { ...corto, bingo: ['Una casella solo d\'inverno', 'Un\'altra', ...corto.bingo.filter((_, i) => i !== 5)] }, false);
  prova('caselle nuove in cima al bingo: il segno resta sulla sua casella', scritto('giochi').bingo_5?.id === 'bingo_5' && !scritto('giochi').bingo_3 && scritto('giochi').quiz_2, scritto('giochi'));
  segna(); V.riporta('X', corto, { ...corto, bingo: corto.bingo.filter((_, i) => i !== 3) }, false);
  prova('  una casella che non c\'è più non lascia il segno su un\'altra', !Object.keys(scritto('giochi')).some(k => /^bingo/.test(k)), scritto('giochi'));
  delete memoria['trip:X:timbri']; memoria['trip:X:giochi'] = 'rotto'; V.riporta('X', corto, lungo, true);
  prova('  senza niente di segnato, o con dati rovinati, non si rompe', !memoria['trip:X:timbri'] && memoria['trip:X:giochi'] === 'rotto');
  delete global.localStorage;
  const pv = x => V.pulito({ ...vIs, voli: x }).voli;
  prova('dal database: orari dei voli sbagliati si lasciano fuori', JSON.stringify(pv({ arrivo: '2027-07-11T01:30', rientro: '2027-07-21' })) === '{"arrivo":"2027-07-11T01:30","rientro":"2027-07-21"}' && [{ arrivo: '2027-07-10' }, { arrivo: '2027-07-13T10:00' }, { arrivo: '2027-07-10T25:00' }, { rientro: '2027-07-10T10:00' }, { rientro: '2028-07-10' }, { rientro: '<b>' }, 'x', [], { altro: 1 }, null].every(x => pv(x) === undefined), pv({ arrivo: '2027-07-10' }));

  // La regola in cima a index.html (Content-Security-Policy): il browser blocca in silenzio quello che non c'è scritto, quindi i servizi dell'app devono esserci tutti
  const radice = path.join(__dirname, '..'), testo = f => fs.readFileSync(path.join(radice, f), 'utf8'), pagina = testo('index.html');
  const regola = Object.fromEntries((pagina.match(/Content-Security-Policy" content="([^"]+)"/)?.[1] || '').split('; ').map(x => [x.split(' ')[0], x.split(' ').slice(1)]));
  const nostri = fs.readdirSync(radice).filter(f => f.endsWith('.js') && f !== 'sw.js'), codice = nostri.map(testo).join('\n'), FB = casa.FIREBASE;
  const servizi = [...codice.matchAll(/fetch\(`(https:\/\/[^/`$]+)|_(?:STYLE|TILES) = '(https:\/\/[^/']+)/g)].map(x => x[1] || x[2]);
  prova('sicurezza: ogni servizio che l\'app chiama è nella regola di index.html', servizi.length >= 3 && servizi.every(h => regola['connect-src'].some(x => x === h || x.startsWith(h + '/'))) && regola['connect-src'].includes(`https://firestore.googleapis.com/v1/projects/${FB.projectId}/`) && regola['frame-src'].includes('https://' + FB.authDomain), servizi);
  prova('  la regola blocca il codice scritto nella pagina e quello degli altri siti', regola['default-src']?.join() === "'none'" && regola['script-src'].join() === "'self',https://apis.google.com" && /script-src 'self'; worker-src/.test(testo('loader.js')), regola);
  const attributi = [pagina, codice].join('\n').match(/<[a-z][^<>`]*\son[a-z]+=["'][^<>]*>|javascript:/g), scritti = pagina.match(/<script(?![^>]*\ssrc=)[^>]*>/g);
  prova('  e quindi nell\'app non c\'è codice scritto dentro l\'HTML (onclick="…"): non partirebbe', !attributi && !scritti, [attributi, scritti]);

  // Ogni funzione chiamata esiste. Una spostata in un altro file (con(), il 24 dicembre 2026) rompeva la prima pagina solo a chi aveva già un viaggio
  const note = new Set(`if for while switch catch return typeof await function async super import of in new void delete throw else do yield case
    addEventListener removeEventListener matchMedia prompt confirm scrollTo scrollBy requestAnimationFrame cancelAnimationFrame requestIdleCallback getComputedStyle require temaGet temaSet temaDark temaIcon creaPDF creaDiario nonInPDF creaRicordo creaManifesto
    not var min calc rgba rotate scale saturate contrast translate translateX translateY translateZ perspective rotateX rotateY rotateZ`.split(/\s+/)), orfane = [];
  for (const f of nostri) {
    const x = testo(f).replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
    // «parola(?:» sta in un'espressione regolare: una chiamata vera non comincia mai così
    for (const [, n] of x.matchAll(/(?<![.\w$'"’àèéìòù\\-])([a-z_$][\w$]*)\((?!\?)/g)) if (!note.has(n) && !(n in globalThis)) {
      const N = n.replace(/\$/g, '\\$');
      if (!new RegExp(`(?:function\\*?|const|let|var)\\s+${N}(?![\\w$])|(?<![\\w$.])${N}\\s*(?:=(?!=)|,|\\)|\\}|=>)|\\b${N}\\([^()]*\\)\\s*\\{`).test(x)) orfane.push(f + ': ' + n);
    }
  }
  // Ogni viaggio ha almeno un badge da prendere, e ogni genere di luogo del catalogo conta per uno: un genere nuovo si aggiunge a BADGES in app.js
  { const B = Function(testo('app.js').match(/const BADGES = \[[\s\S]*?\n\];/)[0] + 'return BADGES')(), di = new Map(B.flatMap(b => b.cats.map(c => [c, b.k]))), niente = [], nuovi = new Set(), cat = path.join(radice, 'catalogo'), leggi = f => JSON.parse(fs.readFileSync(path.join(cat, f), 'utf8')); let n = 0;
    for (const d of fs.readdirSync(cat).filter(x => fs.existsSync(path.join(cat, x, 'percorsi.json')))) { const c = new Map(leggi(d + '/blocchi.json').blocks.map(b => [b.id, b.category])); for (const x of leggi(d + '/percorsi.json').routes.filter(x => x.days && !x.retired)) { n++; const K = x.days.flatMap(g => g.stops).filter(s => s.block).map(s => c.get(s.block)); if (!K.some(k => di.has(k))) niente.push(x.id); for (const k of K) if (!di.has(k)) nuovi.add(k); } }
    if (nuovi.size) console.log('      generi di luogo che non contano per nessun badge: ' + [...nuovi].join(', '));
    prova(`${n} viaggi: ognuno ha almeno un badge, e nessun genere conta per due`, n && !niente.length && di.size === B.flatMap(b => b.cats).length, niente); }
  prova('ogni funzione chiamata esiste nel suo file, o è del browser', !orfane.length, [...new Set(orfane)]);

  // Safari prima di 16.4 (iPhone fermi a iOS 15 e primi 16) non apre nemmeno il file se un'espressione regolare "guarda indietro": l'app restava vuota (26 dicembre 2026)
  const indietro = nostri.filter(f => /\(\?<[=!]/.test(testo(f).replace(/^\s*\/\/.*$/gm, '')));
  prova('nessun file usa "(?<=" o "(?<!": sugli iPhone fermi a iOS 15 l\'app non si aprirebbe', !indietro.length, indietro);

  // Un aggiornamento si installa solo se arrivano tutti i file che le pagine caricano in fila: senza uno solo, il viaggio non si apre più
  const core = testo('strumenti/sw-modello.js').match(/const CORE = \[(.*?)\];/)[1], soloDaniele = ['daniele.js', 'privacy.js', 'trasloco.js'];   // trasloco.js serve una volta sola, a chi arriva dal vecchio indirizzo: se manca, l'app si apre lo stesso
  const caricati = [...new Set([...(testo('avvio.js') + testo('loader.js')).matchAll(/'([a-z-]+\.js)'/g)].map(m => m[1]))].filter(f => !soloDaniele.includes(f) && fs.existsSync(path.join(radice, f)));
  prova('i file che le pagine caricano sono tutti indispensabili nel service worker', caricati.length > 10 && caricati.every(f => core.includes(`'./${f}'`)), caricati.filter(f => !core.includes(`'./${f}'`)));

  // Il link in un messaggio: l'immagine c'è, pesa poco (WhatsApp ne vuole una leggera) e niente toglie il codice dal link
  const og = Object.fromEntries([...pagina.matchAll(/<meta property="(og:[a-z:_]+)" content="([^"]*)"/g)].map(x => x.slice(1))), sito = JSON.parse(testo('strumenti/sito.json')).indirizzo, figura = path.join(dir, '..', (og['og:image'] || '').replace(sito, ''));
  prova('il link in un messaggio ha la sua immagine e il suo testo, uguali per tutti i viaggi', og['og:image']?.startsWith(sito) && fs.statSync(figura).size < 300e3 && og['og:title'] && og['og:description'] && !('og:url' in og) && !/rel="canonical"/.test(pagina), og);

  // Alba, tramonto e ore di luce (app.js): per un anno intero, in ogni base, i minuti stanno sotto 60 e tornano con alba e tramonto
  const sole = new Function('T', testo('app.js').match(/function sun\([\s\S]*?\n}\n/)[0] + 'return sun;'), buio = [], inMinuti = h => h.split(/[h:]/).reduce((s, x) => s * 60 + Number(x), 0);
  for (const D of cat.destinazioni) for (const b of (await leggi(D.id + '/destinazione.json')).bases) for (let g = '2027-01-01'; g < '2028'; g = C.piu(g, 1)) {
    const x = sole({ tz: 'UTC' })(g, b.ll[0], b.ll[1]); if (x.h === 24 || x.h === 0) continue;
    const luce = (inMinuti(x.set) - inMinuti(x.rise) + 1440) % 1440; if (!/^\d+h[0-5]\d$/.test(x.len) || Math.abs(luce - inMinuti(x.len)) > 1) buio.push([b.id, g, x]);
  }
  prova('ore di luce: mai "11h60", e tornano con alba e tramonto', !buio.length, [buio.length, buio[0]]);
  // Dove il sole non sorge o non tramonta (Saariselkä, 68,4° nord) si dice a parole, mai "Invalid Date"
  const luce = new Function('T', testo('app.js').match(/function sun\([\s\S]*?\n}\n/)[0] + testo('app.js').match(/const diGiorno = .*\n/)[0] + testo('app.js').match(/function luce\([\s\S]*?\n}\n/)[0] + 'return luce;')({ tz: 'Europe/Helsinki' }), nord = (d, ll = [68.4205, 27.413]) => JSON.stringify(luce({ d, ll, base: 'x' }));
  const casi = [nord('2027-12-21'), nord('2027-06-21'), nord('2027-02-10'), nord('2027-12-21', [78.22, 15.65])], anno = []; for (let g = '2027-01-01'; g < '2028'; g = C.piu(g, 1)) for (const lat of [65.6, 66.5, 67.6, 68.9, 71.2, 78.2]) if (/Invalid|NaN|undefined|null/.test(nord(g, [lat, 27]))) anno.push([g, lat]);
  prova('notte polare e sole di mezzanotte: parole giuste, in tutto l\'anno e fino a 78° nord', !anno.length && /Non sorge.*luce azzurra dalle 09:3\d alle 14:4\d/.test(casi[0]) && /non tramonta/.test(casi[1]) && /Tramonto","15:5\d/.test(casi[2]) && !/frase/.test(casi[2]) && /buio anche a mezzogiorno/.test(casi[3]), [anno.slice(0, 3), casi]);

  // La sera del treno di notte si è passata la giornata dove il treno parte: a Helsinki il 21 dicembre ci sono quasi sei ore di luce, a Rovaniemi poco più di due
  { const HEL = [60.17, 24.94], ROV = [66.5, 25.73], ore = d => luce({ d: '2027-12-21', ll: ROV, ...d }).box[1][1], notte = { stops: [{ ll: HEL }, { notte: 'cuccetta', da: HEL, ll: ROV }] };
    prova('il giorno del treno di notte ha la luce di dove il treno parte, il giorno dopo quella di dove arriva', /^5h/.test(ore(notte)) && /^2h/.test(ore({ base: 'Rovaniemi', stops: [] })) && /^2h/.test(ore({ stops: [] })), [ore(notte), ore({ base: 'Rovaniemi', stops: [] })]); }

  // Si atterra tardi e il giorno 1 ha una corsa e una tappa: si va in albergo con la corsa, la tappa passa a un altro giorno
  {
    const F = JSON.parse(JSON.stringify(await file('giappone-kansai')));
    const x = F.D.routes.find(r => r.id === 'jp-kyoto-nara-osaka'), g = x.days[1].stops.pop(); x.days[0].stops.push({ ...g, at: '18:30' });
    const nel = h => C.componi('prova', V.pulito({ dest: 'giappone-kansai', route: x.id, start: '2027-04-03', persone: 2, r: { mese: 4, giorni: x.days.length, budget: 1, clima: 1, selvaggio: 3, fatica: 3 }, voli: { arrivo: '2027-04-03T' + h } }), F);
    const dove = t => t.days.findIndex(d => d.stops.some(s => s.id === g.block)), tutti = ['15:00', '19:00', '20:00', '21:00', '23:00'].map(nel);
    prova('atterraggio tardi con corsa e tappa il giorno 1: la tappa si sposta, il viaggio non si rifiuta', tutti.every(t => !t.voli.guaio && dove(t) >= 0) && dove(tutti[0]) === 0 && tutti.slice(2).every(t => dove(t) > 0 && t.days[0].stops.length === 2), tutti.map(t => [t.voli.guaio, dove(t), t.days[0].stops.length]));
    const D = { places: { RVN: 'Rovaniemi', rovaniemi: 'Rovaniemi', inari: 'Inari' } }, l = { by: 'bus', from: 'RVN', to: 'rovaniemi' };
    prova('  quando aeroporto e città hanno lo stesso nome si dice "dall\'aeroporto"', [A.nomePassaggio(D, { l }), A.nomePassaggio(D, { l, back: true }), A.nomePassaggio(D, { l: { ...l, to: 'inari' } })].join() === "Autobus dall'aeroporto a Rovaniemi,Autobus da Rovaniemi all'aeroporto,Autobus da Rovaniemi a Inari");
    const P = { bases: { oro: {} }, places: { oro: 'La Orotava', blu: 'La Orotava', bianco: 'Il Tempio Bianco', gola: 'La gola di Saklıkent', molo: 'Molo di Sierpe', via: 'Inizio del sentiero', pat: 'Patara, la capitale dei Lici', ago: 'Agios Nikolaos' } }, giro = (a, z) => A.nomePassaggio(P, { l: { by: 'bus', from: a, to: z } }).slice(8), modi = [['oro', 'bianco'], ['bianco', 'blu'], ['gola', 'molo'], ['molo', 'via'], ['via', 'pat'], ['pat', 'gola'], ['ago', 'ago']].map(x => giro(...x));
    prova('  un posto dopo "da" e "a" prende il suo articolo, un paese no, e senza la spiegazione dopo la virgola', modi.join() === "da La Orotava al Tempio Bianco,dal Tempio Bianco a La Orotava,dalla gola di Saklıkent al molo di Sierpe,dal molo di Sierpe all'inizio del sentiero,dall'inizio del sentiero a Patara,da Patara alla gola di Saklıkent,da Agios Nikolaos ad Agios Nikolaos", modi);
  }

  // Che cosa prenotare e quando: ogni cosa ha il suo gruppo, e una data solo dove la fonte dice quanto prima
  {
    // Una copia dell'Islanda senza le date: la prova non deve chiedere che al catalogo manchi qualcosa
    const isl = JSON.parse(JSON.stringify(await file('islanda'), (k, x) => /^book_(days_before|opens_days)$/.test(k) ? undefined : x)), copia = JSON.parse(JSON.stringify(isl)), nel = F => C.componi('prova', V.pulito({ dest: 'islanda', route: 'is-ring-road', start: '2027-07-03', persone: 4, citta: 'roma', r: { mese: 7, giorni: 11, budget: 1, clima: 0, selvaggio: 3, fatica: 5 } }), F), di = (t, k) => t.todo.find(x => x[0] === k)?.[3];
    const t = nel(isl), b = copia.D.blocks[isl.D.routes.find(x => x.id === 'is-ring-road').days.flatMap(d => d.stops).find(x => x.block && !isl.D.blocks[x.block].guide).block], i = t.days.findIndex(g => g.stops.some(s => s.id === b.id));
    prova('che cosa prenotare e quando: ogni cosa ha il suo gruppo', t.todo.every(x => ['primi', 'dopo', 'fine'].includes(x[3].q) && !x[3].entro && !x[3].apre) && di(t, 'volo').q === 'primi' && di(t, 'auto').q === 'dopo', t.todo.map(x => [x[0], x[3]]));
    prova('  i letti che si riempiono presto stanno tra le prime cose, gli altri dopo', t.todo.filter(x => /^notte-/.test(x[0])).every(x => (x[3].q === 'primi') === !!t.days[x[0].slice(6)].letto.presto));
    const R0 = isl.D.routes.find(x => x.id === 'is-ring-road'), casa0 = copia.D.bases[R0.days[0].base]; casa0.sleep.busy = [7];
    b.book_days_before = 30; casa0.book_days_before = 60; const u = nel(copia);
    prova('  dove la fonte dice quanto prima c\'è la data: 30 giorni prima della tappa, 60 prima della notte', i >= 0 && di(u, 'g-' + b.id)?.entro === C.piu(u.days[i].d, -30) && di(u, 'notte-0')?.entro === C.piu('2027-07-03', -60) && di(u, 'notte-0').q === 'data', [di(u, 'g-' + b.id), di(u, 'notte-0')]);
    casa0.sleep.busy = [8]; const w = nel(copia);
    prova('  per un letto solo nei mesi pieni: negli altri nessuna data', di(w, 'notte-0').q === 'dopo' && !di(w, 'notte-0').entro, di(w, 'notte-0'));
    delete b.book_days_before; delete casa0.book_days_before; b.book_opens_days = 28; casa0.book_opens_days = 90; const y = nel(copia);
    prova('  e se prima non si può, la data è quella in cui si comincia a prenotare, in ogni mese', di(y, 'g-' + b.id)?.apre === C.piu(y.days[i].d, -28) && di(y, 'notte-0')?.apre === C.piu('2027-07-03', -90) && !di(y, 'notte-0').entro, [di(y, 'g-' + b.id), di(y, 'notte-0')]);
    delete b.book_opens_days; const senza = di(nel(copia), 'g-' + b.id); b.book_ahead = true; const con = di(nel(copia), 'g-' + b.id);
    prova('  una tappa da prenotare (book_ahead) è nell\'elenco anche quando la fonte non dice quanto prima, e senza data', !senza && con?.q === 'dopo' && !con.entro && !con.apre, [senza, con]);
    const S = (c, g) => { const x = C.scadenza(c, g); return [x.d || (x.subito ? 'subito' : '?'), x.testo].join(' | '); }, viste = [S({ entro: '2027-01-08' }, '2027-01-08'), S({ entro: '2027-01-08' }, '2027-01-09'), S({ apre: '2027-01-08' }, '2027-01-07'), S({ apre: '2027-01-08' }, '2027-01-08')];
    prova('  una data passata non si scrive più: "è tardi", una vendita aperta "si può già prenotare"', JSON.stringify(viste) === JSON.stringify(["2027-01-08 | Entro l'8 gennaio.", 'subito | Il momento consigliato è passato: meglio farlo presto.', "2027-01-08 | Si prenota da circa l'8 gennaio.", 'subito | Si può già prenotare.']) && C.scadenza({ q: 'primi' }, '2027-01-08') === null, viste);
  }

  // Un viaggio già creato si apre sempre, anche se poi il catalogo è cambiato e il percorso in quel mese non va più bene: si dice che cosa rivedere
  {
    const rotti = [], muti = []; let n = 0;
    for (const { id: d } of cat.destinazioni) {
      const F = await file(d);
      for (const x of F.D.routes) for (const variante of [undefined, ...(x.variants || []).map(w => w.id)]) for (let mese = 1; mese <= 12; mese++) for (const fatica of mese % 3 ? [1] : [1, 5]) {
        const r = { mese, giorni: x.days.length, budget: 1, clima: 1, selvaggio: 3, fatica }, w = A.variante(x, F.D, variante); if (A.adatta(w, F.D, r, R) && w.months.includes(mese)) continue; n++;
        try { const t = C.componi('prova', { dest: d, route: x.id, start: `2027-${String(mese).padStart(2, '0')}-10`, r, variante }, F); if (/undefined|NaN|\[object/.test(JSON.stringify(t)) || t.days.length !== w.days.length) throw new Error('testo rotto'); if (!t.rivedere?.length) muti.push([x.id, mese, fatica]); }
        catch (e) { rotti.push([x.id, variante, mese, fatica, e.message]); }
      }
    }
    prova(`un viaggio che oggi non si potrebbe creare si apre lo stesso (${n} casi)`, n > 300 && !rotti.length, rotti);
    prova('  e dice sempre che cosa non va più bene', !muti.length, muti);
    const F = await file('croazia'), x = F.D.routes.find(q => q.id === 'hr-laghi-canyon'), v = V.leggi(id), ferma = x.days.map((g, i) => i && g.stops.filter(q => q.block && !F.D.blocks[q.block].optional).map(q => F.D.blocks[q.block])).find(L => L && L.length > 1)[0];
    ferma.months = [1]; const t = C.componi(id, v, F), D2 = await file('croazia'); D2.D.routes = D2.D.routes.filter(q => q.id !== x.id);
    prova('  una tappa che chiude dopo la creazione non resta in silenzio, o non c\'è più', !t.days.some(g => g.stops.some(q => q.id === ferma.id && !/non è disponibile/.test(q.avv))), t.rivedere);
    let mai; try { C.componi(id, v, D2); } catch (e) { mai = e.message; } prova('  un percorso tolto dal catalogo dà un errore che loader.js riconosce', /non trovat/.test(mai), mai);
  }

  // Con tante destinazioni le proposte restano veloci
  const tante = { ...cat, destinazioni: Array.from({ length: 60 }, (_, i) => cat.destinazioni[i % cat.destinazioni.length]).map((D, i) => ({ ...D, id: D.id + i, routes: D.routes.map(z => ({ ...z, id: z.id + i })) })) };
  let lento = 0; for (const rr of [{ mese: 0, giorni: 5, budget: 0, clima: 0, selvaggio: 1, fatica: 1 }, { mese: 11, giorni: 5, budget: 0, clima: 2, selvaggio: 1, fatica: 1 }, { mese: 1, giorni: 14, budget: 0, clima: 2, selvaggio: 5, fatica: 1 }, { mese: 2, giorni: 4, budget: 0, clima: 0, selvaggio: 1, fatica: 1 }]) { const z = process.cpuUsage(); A.proponi(tante, rr).length || A.quasi(tante, rr); const u = process.cpuUsage(z); lento = Math.max(lento, (u.user + u.system) / 1000); }
  prova(`60 destinazioni: risposta in ${Math.round(lento)} ms`, lento < 400, lento);

  console.log(`\n${ok} prove su ${ok + ko} superate`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
