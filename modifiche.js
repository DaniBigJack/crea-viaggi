// Cambiare un viaggio già scritto: meno guida, meno spesa, più mare, un giorno in più o in meno. Senza AI e senza inventare niente. Solo calcoli: niente pagina, niente rete.
// Il mattone è la giornata: al posto di alcuni giorni si mettono giornate intere di altri viaggi della stessa destinazione, che cominciano e finiscono negli stessi letti. Hanno già orari, titolo e piano B controllati.
// In più si può togliere o aggiungere una visita. cerca() prova tutti i cambi possibili e tiene solo quelli che reggono (controlla.js, abbina.js) e che non rendono falso nessun testo: chi chiede, un bottone o l'AI, sceglie fra quelli.
// Un viaggio cambiato si salva come una riga sola, la ricetta: l'elenco dei suoi giorni, ognuno con il viaggio e il numero da cui viene. "g1-2~hr-laghi--g4~g5-8" = i giorni 1 e 2 di questo viaggio, il 4 di hr-laghi, poi dal 5 all'8 di questo.
// Ricetta vuota = il viaggio com'è scritto. Dopo un giorno: --no--<luogo> = senza quella visita, --si--<luogo>--0930 = con quella visita in più a quell'ora. <viaggio>--<variante>--g4 = da una variante (altro aeroporto).
(function (root) {
  const nodo = typeof module === 'object', A = nodo ? require('./abbina.js') : root.Abbina, K = nodo ? require('./controlla.js') : root.Controlla, S = nodo ? require('./scambi.js') : root.Scambi;
  const C = () => nodo ? require('./componi.js') : root.Componi, O = () => nodo ? require('./voli.js') : root.Voli;   // anche componi.js usa questo file: si prendono solo quando servono
  const AUTO = ['car', '4x4'], LUNGA = 300;

  // ——— la ricetta ———
  // Un giorno: { r: l'altro viaggio ('' = questo), v: la sua variante, g: il numero da 0, no: [luoghi tolti], si: [[luogo, 'HH:MM']] }
  const chi = x => [x.r, x.v, x.g].join('.'), chiave = x => chi(x) + (x.no || []).map(b => '-' + b).join('') + (x.si || []).map(b => '+' + b.join()).join('');
  const intero = x => !x.no?.length && !x.si?.length;
  function scrivi(L) {
    const pezzi = [];
    for (const x of L) {
      const u = pezzi.at(-1);
      if (u && intero(x) && intero(u.x) && u.x.r === x.r && u.x.v === x.v && u.a + 1 === x.g) u.a = x.g; else pezzi.push({ x, a: x.g });
    }
    return pezzi.map(({ x, a }) => [x.r, x.v, `g${x.g + 1}${a > x.g ? '-' + (a + 1) : ''}`, ...(x.no || []).flatMap(b => ['no', b]), ...(x.si || []).flatMap(([b, h]) => ['si', b, h.replace(':', '')])].filter(Boolean).join('--')).join('~');
  }
  // Una ricetta può arrivare da chiunque, in un link: ogni pezzo deve avere la forma giusta (la stessa di viaggi.js e delle regole del database). Se quei giorni esistono lo guarda rifai()
  function leggi(s) {
    if (typeof s !== 'string' || !s || s.length > LUNGA || !/^[a-z0-9~-]+$/.test(s)) return null;
    const L = [];
    for (const pezzo of s.split('~')) {
      const T = pezzo.split('--'), k = T.findIndex(t => /^g\d{1,2}(-\d{1,2})?$/.test(t)); if (k < 0 || k > 2) return null;
      const [da, a = da] = T[k].slice(1).split('-').map(Number), x = { r: k ? T[0] : '', v: k > 1 ? T[1] : '' }, resto = T.slice(k + 1), no = [], si = [];
      while (resto.length) {
        const che = resto.shift(), b = resto.shift();
        if (che === 'no' && b) no.push(b);
        else if (che === 'si' && b && /^([01]\d|2[0-3])[0-5]\d$/.test(resto[0] || '')) si.push([b, resto.shift().replace(/^../, '$&:')]);
        else return null;
      }
      if (!da || a < da || (no.length + si.length && a > da)) return null;
      for (let g = da; g <= a; g++) L.push({ ...x, g: g - 1, ...(no.length ? { no } : {}), ...(si.length ? { si } : {}) });
      if (L.length > 40) return null;
    }
    return L;
  }
  const diPartenza = com => com.days.map((_, g) => ({ r: '', v: '', g }));

  // ——— i testi: quello che un giorno dice degli altri giorni deve restare vero ———
  const frasi = t => t.replace(/([.!?])\s+/g, '$1\u0000').split('\u0000');
  const DOPO = /(^|[^\p{L}])(domani|dopodomani|(giorno|sera|mattina|mattino|pomeriggio) dopo|giorni dopo)($|[^\p{L}])/iu, PRIMA = /(^|[^\p{L}])(ieri|se il giorno prima)($|[^\p{L}])/iu, SUO = /di riserva|apposta|dopo tanti|giorno della partenza|(^|[^\p{L}])(volo)($|[^\p{L}])/iu;
  const SCAMBIA = /(scambi\p{L}*(?: quest[oa] (?:giorno|giornata))? con) (il giorno prima|il giorno dopo|il prossimo|ieri|quell[ao] di ieri|quell[ao] d[^,.:;]+|il giorno d[^,.:;]+)/iu;
  // Il giorno dell'arrivo, "se il volo fa tardi si dorme qui e si parte la mattina dopo" vale qualunque cosa ci sia il giorno 2: si comincia sempre da lì
  const TARDO = f => /(mattina|mattino|giorno) dopo/i.test(f) && !/domani|sera dopo/i.test(f);
  // x: { prima, dopo: il giorno accanto è lo stesso di quando il testo è stato scritto; suo: è un giorno di questo viaggio; ceAncora(testo): il luogo nominato è in un altro giorno del viaggio }
  // Restituisce { testo, perse: le frasi che non valgono più }
  function pianoB(testo, x) {
    if (!testo || x.prima && x.dopo && x.suo && x.tutto) return { testo, perse: 0 };
    const F = frasi(testo).map(f => f.replace(SCAMBIA, (tutto, inizio, con) => (/prima|ieri/i.test(con) ? x.prima : /dopo|prossimo/i.test(con) ? x.dopo : x.ceAncora(con)) ? tutto : inizio + ' un altro giorno'));
    const buone = F.filter(f => (x.dopo || !DOPO.test(f) || x.arrivo && TARDO(f)) && (x.prima || !PRIMA.test(f)) && (x.suo && x.prima && x.dopo || x.capo || !SUO.test(f)));
    return { testo: buone.join(' ') || undefined, perse: F.length - buone.length };
  }
  // Un titolo con "ultimo", "primo" o "di nuovo" vale solo se è ancora così
  function titoloVale(t, x) {
    return !(/(^|[^\p{L}])ultim[oaie]($|[^\p{L}])/iu.test(t) && !(x.suo && x.finoInFondo) || /(^|[^\p{L}])prim[oaie]($|[^\p{L}])/iu.test(t) && !(x.suo && x.daCapo) || /di nuovo|ritorn|(^|[^\p{L}])(torna|ancora)($|[^\p{L}])/iu.test(t) && !x.giaStati && !(x.suo && x.daCapo) || /(^|[^\p{L}])(volo)($|[^\p{L}])/iu.test(t) && !(x.suo && x.prima && x.dopo));
  }

  const nelTitolo = (t, b) => { const w = new Set(radiciDi(b)); return S.nomina(t, b) || S.parlaDi(t, b).length > 0 || S.radici(t).some(x => w.has(x)); };
  const DI = new WeakMap(), radiciDi = b => { let w = DI.get(b); if (!w) DI.set(b, w = S.radici(S.scheda(b))); return w; };   // le parole di un luogo: si cercano una volta sola
  const luoghi = days => days.flatMap(d => d.stops.map(s => s.block).filter(Boolean));
  const notti = (days, D) => { const N = new Map(); for (const d of days) if (d.base) N.set(d.base, (N.get(d.base) || 0) + 1); return [...N].map(([id, n]) => ({ id, nome: D.bases[id].name, n })); };
  const elenco = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L.at(-1) : L.join('');

  // Il nome scritto nel catalogo resta se quello che dice c'è ancora: gli stessi letti, nessuna parola che parlava di un posto tolto e, se dice quanto dura o com'è il ritmo, gli stessi giorni. Se no sono i posti dove si dorme
  const DURATA = /settiman|giorn|weekend|(^|[^\p{L}])(due|tre|quattro|cinque|sei|sette|otto|nove|dieci|grande|tutt[oaie]|inter[oa]|brev\p{L}*|lung[oaie]|lent[oaie]|calma|fretta|piano)($|[^\p{L}])/iu;
  function nome(com, days, D) {
    const B = notti(days, D), uguali = JSON.stringify(notti(com.days, D).map(b => b.id)) === JSON.stringify(B.map(b => b.id)) && (days.length === com.days.length || !DURATA.test(com.name));
    const parole = L => new Set(L.flatMap(b => radiciDi(D.blocks[b]))), prima = parole(luoghi(com.days)), dopo = parole(luoghi(days));
    if (uguali && S.radici(com.name).every(w => !prima.has(w) || dopo.has(w))) return com.name;
    const da = days[0].base, a = days.findLast(d => d.base)?.base; if (B.length > 3 && da && a !== da) return `Da ${D.bases[da].name} a ${D.bases[a].name}`;
    const nomi = B.length > 3 ? B.filter(b => [...B].sort((a, z) => z.n - a.n).slice(0, 3).includes(b)) : B;
    return nomi.length > 1 ? elenco(nomi.map(b => b.nome)) : nomi[0].nome + ' e dintorni';
  }
  function racconto(com, days, D) {
    const B = notti(days, D), via = days.slice(0, -1).filter(d => !d.base).length;
    return `Un viaggio cambiato da voi, partendo da «${com.name}». ${days.length} giorni: si dorme ${elenco([...B.map((b, i) => `${A.prepA(b.nome)} ${b.nome} (${b.n}${i ? '' : b.n === 1 ? ' notte' : ' notti'})`), ...(via ? [via === 1 ? 'una notte in viaggio' : via + ' notti in viaggio'] : [])])}.`;
  }

  // Un viaggio del catalogo con la sua variante. Quelli ritirati si trovano ancora: un viaggio già creato può avere un loro giorno
  function fonte(com, D, { r, v }) {
    if (!r) return com;
    const x = D.routes.find(y => y.id === r); if (!x) throw new Error('percorso non trovato: ' + r);
    return A.variante(x, D, v);
  }
  // Quanto è faticoso un viaggio lo dicono le sue visite; dove il catalogo scrive di più (una gita che è una corsa, non una visita) vale quello
  const fatica = (days, D) => Math.max(1, ...luoghi(days).filter(b => D.blocks[b] && !D.blocks[b].optional).map(b => D.blocks[b].difficulty));

  // Dalla ricetta al percorso, che poi vale come tutti gli altri. com: il percorso scritto, già con la sua variante.
  // male: quello che non va: testi che non valgono più, luoghi spariti dal catalogo. Chi cerca un cambio lo scarta; un viaggio già creato si apre lo stesso, senza quelle frasi
  function rifai(com, D, L) {
    const male = [], fonti = new Map(), prendi = x => { const k = x.r + '.' + x.v; if (!fonti.has(k)) fonti.set(k, fonte(com, D, x)); return fonti.get(k); };
    let days = L.map((x, i) => {
      const F = prendi(x), d = F.days[x.g]; if (!d) throw new Error('giorno non trovato: ' + chi(x));
      let stops = x.no ? d.stops.filter(s => !x.no.includes(s.block)) : d.stops;
      for (const [b, at] of x.si || []) if (!D.blocks[b]) male.push({ g: i, che: 'manca', cosa: b }); else { const k = stops.findIndex(s => s.at > at); n = k < 0 ? stops.length : k; stops = [...stops.slice(0, n), { block: b, at }, ...stops.slice(n)]; }
      if (!x.r && stops === d.stops) return d;
      const testi = {};
      // Tolta una visita: se il titolo parlava di lei diventano i nomi di quelle che restano, e il suo piano B non serve più. Se il piano B serve anche ad altre il cambio non va
      for (const b of (x.no || []).map(k => D.blocks[k]).filter(Boolean)) {
        if (d.swappable?.includes(b.id)) continue;
        if (nelTitolo(d.title, b)) testi.title = elenco(luoghi([{ stops }]).map(k => D.blocks[k]?.name.split(/[,:(]/)[0].trim()).filter(Boolean)) || d.title;
        if (d.plan_b && S.servePianoB(d, b)) { testi.plan_b = undefined; if (stops.some(s => D.blocks[s.block]?.weather)) male.push({ g: i, che: 'pianoB' }); }
      }
      const e = K.modo(d, F), m = e === 'car' && com.vehicle === '4x4' ? '4x4' : e, { vehicle, keep, swappable, ...resto } = d;
      return { ...resto, ...testi, stops, ...(m === com.vehicle ? {} : { vehicle: m }), ...(x.r ? {} : { keep, swappable }) };
    });
    const pos = new Map(luoghi(days).map(b => [b, 1])), stesso = (i, passo) => { const x = L[i], y = L[i + passo], g = x.g + passo; return y ? intero(y) && y.r === x.r && y.v === x.v && y.g === g : g < 0 || g >= prendi(x).days.length; };
    days = days.map((d, i) => {
      const x = L[i], F = prendi(x), suo = !x.r, altri = F.days.flatMap((y, g) => g === x.g ? [] : luoghi([y])), tuo = (a, z) => L.slice(a, z).every((y, k) => intero(y) && !y.r && y.g === (a ? x.g + 1 + k : k));
      const q = { suo, arrivo: suo && !x.g, capo: suo && (!x.g || x.g === com.days.length - 1), prima: stesso(i, -1), dopo: stesso(i, 1), daCapo: suo && tuo(0, i) && x.g === i, finoInFondo: suo && tuo(i + 1, L.length) && com.days.length - x.g === L.length - i, giaStati: !!d.base && days.slice(0, i).some(y => y.base === d.base) };
      q.tutto = q.daCapo && q.finoInFondo;
      if (q.tutto) return d;
      q.ceAncora = t => { const N = altri.map(b => D.blocks[b]).filter(b => b && (S.nomina(t, b) || S.parlaDi(t, b).length)); return N.length > 0 && N.some(b => pos.has(b.id)) && N.filter(b => S.nomina(t, b)).every(b => pos.has(b.id)); };
      if (!titoloVale(d.title, q)) male.push({ g: i, che: 'titolo' });
      const p = pianoB(d.plan_b, q), o = pianoB(d.over_limit, q);
      if (p.perse && (!p.testo || d.stops.some(s => (D.blocks[s.block] || D.links[s.link])?.weather)) || o.perse) male.push({ g: i, che: 'pianoB' });
      return p.testo === d.plan_b ? d : { ...d, plan_b: p.testo };
    });
    const F = [...fonti.values()], { variants, budget_day_eur, budget_note, tested, ...resto } = com, dentro = new Set(luoghi(days));
    // Le spese fisse dell'auto (pedaggi, parcheggi, riconsegna altrove) sono scritte per un viaggio intero: si tiene la più alta fra quelli da cui vengono i giorni. Se una manca, manca il conto
    const auto = F.filter(x => x.days.some(d => AUTO.includes(K.modo(d, x)))), extra = auto.length && auto.every(x => x.car_extra) ? auto.map(x => x.car_extra).reduce((a, b) => b.eur > a.eur ? b : a) : undefined;
    const foto = b => D.photos[D.blocks[b]?.photo], copertina = () => {
      const B = [...dentro].filter(b => foto(b) && !D.blocks[b].optional), larga = b => foto(b).w >= foto(b).h ? 1 : 0;
      return (B.find(b => F.some(x => x.photo === D.blocks[b].photo)) || B.sort((a, z) => larga(z) - larga(a) || D.blocks[z].duration_h - D.blocks[a].duration_h)[0]);
    };
    const c = [...dentro].some(b => D.blocks[b]?.photo === com.photo) ? com.photo : D.blocks[copertina()]?.photo || com.photo;
    const route = { ...resto, name: nome(com, days, D), text: racconto(com, days, D), photo: c, days, cambiato: true, car_extra: extra,
      months: com.months.filter(m => F.every(x => x.months.includes(m))), difficulty: Math.max(...F.map(x => fatica(x.days, D) === x.difficulty ? fatica(days.filter((_, i) => prendi(L[i]) === x), D) : x.difficulty)),
      ...(com.early_visits ? { early_visits: com.early_visits.filter(b => !dentro.has(b)) } : {}) };
    return { route, male, fonti: F };
  }

  // Il percorso cambiato di un viaggio già creato: si apre sempre. Se il catalogo è cambiato e un giorno non torna più, rivedere dice quale
  function cambiato(com, D, v, tempi, regole) {
    const L = leggi(v.modifiche); if (!L) return { route: com, rivedere: v.modifiche ? ['I giorni che avevate cambiato non si leggono più: questo è il viaggio com\'era prima del cambio.'] : [] };
    const { route, male } = rifai(com, D, L), x = K.controlla(route, D, tempi, regole.limits, [v.r.mese]).errori.filter(e => e.che !== 'mese');   // il mese lo dice già componi.js
    return { route, rivedere: [...new Set([...male.filter(e => e.che === 'manca'), ...x].map(e => e.g))].sort((a, b) => a - b).map(g => `Il giorno ${g + 1} va riguardato: da quando avete cambiato il viaggio, nel catalogo è stato corretto qualcosa.`) };
  }

  // ——— il viaggio regge? ———
  // Tutte le prove insieme, per chi risponde così (r, con il mese vero). null = no. Se sì: { L, ricetta, route, o: la proposta di abbina.js, giorni: le ore di ogni giorno }
  function prova(com, D, r, tempi, regole, L, tolte = 0) {
    const ricetta = scrivi(L); if (ricetta.length > LUNGA || L.length > regole.matching.days[1] + regole.matching.days_shift) return null;
    let x; try { x = rifai(com, D, L); } catch (e) { return null; }
    if (x.male.length || !x.route.months.includes(r.mese)) return null;
    // Le temperature che si dicono sono misurate in un posto: chi ci dormiva ci deve dormire ancora
    const clima = A.clima(com, D).base, ci = y => y.days.some(d => d.base === clima); if (clima && ci(com) && !ci(x.route)) return null;
    const k = K.controlla(x.route, D, tempi, regole.limits, [r.mese]); if (k.errori.length) return null;
    const route = C().prezza(x.route, D, tempi, regole.limits.local_min), o = A.valuta(route, D, r, regole.matching, true);
    return o && o.tolte.length <= tolte ? { L, ricetta, route, o, giorni: k.giorni } : null;
  }
  const valida = (com, D, r, tempi, regole, ricetta) => {
    const L = leggi(ricetta), prima = L && A.valuta(com, D, r, regole.matching, true), fine = com.days.length - 1; if (!prima) return null;
    // Il primo e l'ultimo giorno sono quelli dei voli: non si toccano mai
    return chiave(L[0]) === '..0' && chiave(L.at(-1)) === '..' + fine ? prova(com, D, r, tempi, regole, L, prima.tolte.length) : null;
  };

  // ——— i cambi possibili ———
  const vuole = (x, com, regole, D) => Math.abs(O().scartoUTC(D.dest, '2027-06-15') - O().scartoUTC({ timezone: 'Europe/Rome' }, '2027-06-15')) >= (regole.flights?.far_h ?? 4);   // lontano: il primo giorno intero è leggero apposta
  // Tutte le ricette a un cambio da L. piu: [giorni in meno, giorni in più] ammessi
  function vicine(com, D, r, tempi, regole, L, [menoG, piuG]) {
    const ora = rifai(com, D, L).route.days, N = ora.length, letto = (days, i) => i < 0 ? null : days[i].base, usciti = [], fermo = i => ora[i].keep, primo = vuole(0, com, regole, D) ? 2 : 1;
    const miei = new Map(com.days.map((d, g) => [d, g])), modi = L.map((x, i) => K.modo(ora[i], com)), visti = new Set([L.map(chiave).join()]);
    const metti = M => { const k = M.map(chiave).join(); if (!visti.has(k)) { visti.add(k); usciti.push(M); } };
    const vie = D.routes.filter(x => !x.retired && x.days).flatMap(x => [{ x, r: x.id, v: '' }, ...(x.variants || []).map(w => ({ x: A.variante(x, D, w.id), r: x.id, v: w.id }))]);
    vie.unshift({ x: com, r: '', v: '' });   // anche i giorni di questo viaggio: quelli tolti si possono rimettere
    // Giornate intere: i giorni da a a z (nessuno, se z = a - 1) diventano quelli da j a k di un altro viaggio. Il letto della sera prima e quello dell'ultima sera sono gli stessi
    for (let a = primo; a < N; a++) for (let z = a - 1; z < Math.min(N - 1, a + 5); z++) {
      if (z >= a && fermo(z)) break;
      if (z < a && fermo(a)) continue;   // il giorno leggero dopo un volo lungo viene subito dopo il volo
      const da = letto(ora, a - 1), al = letto(ora, z), n = z - a + 1; if (!da || !al) continue;
      if (n && da === al && n >= 1 && -n >= menoG) metti([...L.slice(0, a), ...L.slice(z + 1)]);
      const m1 = modi[a - 1], m2 = modi[z + 1], suoi = modi.slice(a, z + 1), restano = new Set(luoghi([...ora.slice(0, a), ...ora.slice(z + 1)]));
      for (const { x: Q, r: id, v } of vie) for (let j = 1; j < Q.days.length - 1; j++) {
        if (letto(Q.days, j - 1) !== da) continue;
        for (let k = j; k < Q.days.length - 1 && k - j + 1 <= n + piuG && k - j < 6; k++) {
          const m = k - j + 1; if (letto(Q.days, k) !== al || m < n + menoG) continue;
          const nuovi = Q.days.slice(j, k + 1); if (luoghi(nuovi).some(b => restano.has(b)) || !luoghi(nuovi).length && m > n) continue;
          // Come ci si muove: come nei giorni accanto, o come in quelli che se ne vanno. In un viaggio in auto, un giro a piedi che torna allo stesso letto va bene
          const E = nuovi.map(d => { const e = K.modo(d, Q); return e === 'car' && com.vehicle === '4x4' ? '4x4' : e; });
          if (!(E.every(e => e === m1 && e === m2) || n && [...new Set(E)].join() === [...new Set(suoi)].join() || da === al && E.every(e => e === 'public') && AUTO.includes(m1) && AUTO.includes(m2))) continue;
          metti([...L.slice(0, a), ...nuovi.map((d, i) => miei.has(d) ? { r: '', v: '', g: miei.get(d) } : { r: id, v, g: j + i }), ...L.slice(z + 1)]);
        }
      }
    }
    // Una visita in meno, o una in più, in un giorno senza corse. Solo da un viaggio dove quel giorno è intero: due ritocchi nello stesso giorno sarebbero troppi per i suoi testi
    if (menoG <= 0 && piuG >= 0) {
      const G = C().guida(A.adatta(rifai(com, D, L).route, D, r, regole.matching, true).days, com, D, tempi, regole.limits.local_min), aPiedi = S.senzaAuto(D), dentro = new Set([...luoghi(ora), ...(com.early_visits || [])]);
      const T = (a, z) => a === z ? 0 : tempi.min[tempi.points.indexOf(a)]?.[tempi.points.indexOf(z)] ?? null;
      ora.forEach((d, i) => {
        if (i < primo || i > N - 2 || !intero(L[i]) || d.over_limit || !letto(ora, i - 1) || !d.base || !d.stops.length || d.stops.some(s => s.link || s.at_before)) return;
        const cambia = x => metti(L.map((y, k) => k === i ? { ...y, ...x } : y)), B = d.stops.map(s => D.blocks[s.block]), senza = G[i].modo === 'public' || G[i].lasciata, letti = [ora[i - 1].base, d.base];
        const pronti = d.stops.every(s => s.at) && !B.some(S.diSera) ? Object.values(D.blocks).filter(b => !dentro.has(b.id) && letti.includes(b.base) && semplice(b, r, com) && !(senza && !aPiedi(b)) && !(d.plan_b && S.nomina(d.plan_b, b))) : [];
        const aggiungi = (V, no) => { for (const b of pronti) if (V.length || b.duration_h >= 1.5) { const at = quando(V.map(s => ({ id: s.block, at: K.min(s.at), dura: D.blocks[s.block].duration_h * 60 })), b, letti, T, senza ? regole.limits.local_min : 90, G[i].h); if (at) cambia({ ...no, si: [[b.id, at]] }); } };
        if (d.stops.length < regole.limits.stops_day) aggiungi(d.stops);
        // Senza una visita, o con un'altra al suo posto. Quello che resta deve essere ancora una giornata
        B.forEach((b, k) => {
          const V = d.stops.filter((_, j) => j !== k), restano = V.map(s => D.blocks[s.block]).filter(x => !x.optional), no = { no: [b.id] };
          if (restano.reduce((s, x) => s + x.duration_h, 0) >= 1.5) cambia(no);
          aggiungi(V, no);
        });
      });
    }
    return usciti;
  }
  // Una visita che si aggiunge senza pensarci: niente da prenotare, niente giorni di chiusura, meteo o mezzi speciali, e il prezzo si sa
  const semplice = (b, r, com) => b.months.includes(r.mese) && b.difficulty <= r.fatica && !b.optional && !b.weather && !b.closed_days && !b.closed_dates && !b.book_ahead && !b.guide && !b.book_days_before && !b.book_opens_days && !b.pickup
    && (!b.vehicle || b.vehicle === com.vehicle) && typeof b.cost_eur === 'number' && !S.diSera(b);
  // A che ora ci sta: tra due visite, o prima, o dopo, con un quarto d'ora di margine e mai più tardi delle 16:30. Si sceglie il posto che allunga meno la strada
  const MATTINA = 9 * 60, TARDI = 16 * 60 + 30, CENA = 19 * 60, MARGINE = 15;
  function quando(V, b, [da, al], T, tratto, guida) {
    const dura = b.duration_h * 60; if (V.reduce((s, v) => s + v.dura, 0) + dura + guida * 60 > 9 * 60) return null;
    let bene = null;
    for (let k = 0; k <= V.length; k++) {
      const p = V[k - 1], n = V[k], a = T(p ? p.id : da, b.id), z = T(b.id, n ? n.id : al), era = T(p ? p.id : da, n ? n.id : al); if (a == null || z == null || a > tratto || z > tratto) continue;
      const at = Math.ceil(Math.max(MATTINA, p ? p.at + p.dura + a + MARGINE : 0) / 15) * 15, fine = at + dura + z; if (at > TARDI || fine + (n ? MARGINE : 0) > (n ? n.at : CENA)) continue;
      if (Array.isArray(b.open) && (at < K.min(b.open[0]) || at > K.min(b.open[1]))) continue;
      const giro = a + z - (era || 0); if (giro <= 60 && (!bene || giro < bene.giro)) bene = { giro, at };
    }
    return bene && `${String(Math.floor(bene.at / 60)).padStart(2, '0')}:${String(bene.at % 60).padStart(2, '0')}`;
  }

  // ——— che cosa si vuole ———
  const genere = (o, ...G) => o.days.flatMap(d => d.tappe).filter(t => !t.b.optional && G.some(g => S.GUSTI[g][1].includes(t.b.category))).length;
  // Quello che si misura di un viaggio: ore al volante, euro a testa in tutto, giorni, luoghi
  // Con i luoghi e le corse di cui manca il prezzo: un viaggio non costa meno solo perché non si sa quanto costa
  const ignoti = x => [...x.o.senzaPrezzo.map(b => b.id), ...x.o.passaggiSenzaPrezzo.map(y => y.l.id)];
  const misure = x => ({ ignoti: ignoti(x), guida: x.giorni.reduce((s, g) => s + g.guida, 0), costo: x.o.costo ? x.o.costo.esatto * x.route.days.length : null, giorni: x.route.days.length, luoghi: x.o.days.flatMap(d => d.tappe).length });
  // ogni desiderio: il nome sul bottone, e quanto un viaggio (dopo) lo soddisfa rispetto a un altro (prima): 0 o meno = no, 1 = abbastanza, di più = meglio
  const piu = (...G) => (p, d) => genere(d.o, ...G) - genere(p.o, ...G);
  const VOGLIE = {
    guida: ['Meno guida', (p, d) => { const x = p.m.guida - d.m.guida; return x >= .5 ? x : 0; }],
    costo: ['Spendere meno', (p, d) => { const x = p.m.costo == null || d.m.costo == null || d.m.ignoti.some(i => !p.m.ignoti.includes(i)) ? 0 : p.m.costo - d.m.costo; return x >= 20 ? x / 40 : 0; }],
    piu: ['Un giorno in più', (p, d) => d.m.giorni - p.m.giorni === 1 ? 1 : 0],
    meno: ['Un giorno in meno', (p, d) => p.m.giorni - d.m.giorni === 1 ? 1 : 0],
    // Chi perde le scogliere e le balene per un vulcano non ha più natura: insieme a mare, cammini e animali non deve calare
    natura: ['Più natura', (p, d) => piu('natura', 'mare', 'cammini', 'animali')(p, d) < 0 ? 0 : piu('natura')(p, d)], mare: ['Più mare', piu('mare')], cammini: ['Più camminate', piu('cammini')], citta: ['Più città e storia', piu('paesi', 'storia')]
  };
  // I desideri che per questo viaggio hanno un senso: chi non guida non può guidare meno, e dove non c'è mare non lo si promette
  const voglie = (x, D) => Object.keys(VOGLIE).filter(k => k === 'guida' ? x.giorni.some(g => g.guida) : k === 'costo' ? x.o.costo : ['piu', 'meno'].includes(k) || Object.values(D.blocks).some(b => (k === 'citta' ? ['paesi', 'storia'] : [k]).some(g => S.GUSTI[g][1].includes(b.category))));

  // Quanto costa un cambio a chi viaggia, a parte quello che voleva: posti persi, giorni toccati, più strada o più soldi
  function peso(p, d, D) {
    const a = new Set(luoghi(p.route.days)), z = new Set(luoghi(d.route.days)), via = [...a].filter(b => !z.has(b)).map(b => D.blocks[b]), nuovi = [...z].filter(b => !a.has(b)).map(b => D.blocks[b]), veri = L => L.filter(b => !b.optional);
    const giorni = d.L.filter(x => !p.L.some(y => chiave(y) === chiave(x))).length + p.L.filter(y => !d.L.some(x => chi(x) === chi(y))).length, vuoti = d.o.days.filter((g, i) => i && i < d.o.days.length - 1 && !g.tappe.length).length;
    return veri(via).length * .6 - veri(nuovi).length * .4 + (via.filter(b => b.level === 'visited').length - nuovi.filter(b => b.level === 'visited').length) * .3 + (via.some(b => b.photo === p.route.photo) ? 1 : 0) + giorni * .25 + vuoti * .8
      + Math.max(0, d.m.guida - p.m.guida) * .5 + (p.m.costo != null && d.m.costo != null ? Math.max(0, d.m.costo / d.m.giorni - p.m.costo / p.m.giorni) / 10 : .5);
  }

  // vuoi: { voglie: ['guida', 'mare'…], tieni: [luoghi che devono restare] }. Al massimo tre proposte, la migliore per prima, diverse fra loro.
  // Restituisce { ora: il viaggio com'è adesso, proposte: [{ L, ricetta, route, o, giorni, m }], sole: le voglie che da sole si possono avere } ; ora è null se il viaggio di partenza non va
  function cerca(com, D, r, tempi, regole, ricetta, vuoi, quante = 3) {
    const L0 = leggi(ricetta) || diPartenza(com), scritto = A.valuta(com, D, r, regole.matching, true), tolte = scritto ? scritto.tolte.length : 0, conta = x => x && { ...x, m: misure(x) }, ora = conta(prova(com, D, r, tempi, regole, L0, tolte));
    if (!ora) return { ora: null, proposte: [], sole: [] };
    const W = vuoi.voglie.filter(k => VOGLIE[k]), tieni = vuoi.tieni || [], piuG = W.includes('piu') ? 1 : 0, menoG = W.includes('meno') ? -1 : 0, sole = new Set(), buone = [];
    if (!W.length) return { ora, proposte: [], sole: [] };
    const uno = W.length === 1 && piuG - menoG, tutte = L => vicine(com, D, r, tempi, regole, L, [menoG, piuG]).filter(M => !uno || M.length !== L.length).map(M => conta(prova(com, D, r, tempi, regole, M, tolte))).filter(x => x && tieni.every(b => luoghi(x.route.days).includes(b)));
    const voto = x => { const V = W.map(k => VOGLIE[k][1](ora, x)); V.forEach((v, i) => { if (v > 0) sole.add(W[i]); }); return { V, punti: V.reduce((s, v) => s + Math.min(v, 4), 0) - peso(ora, x, D) }; };
    const prime = tutte(L0).map(x => ({ x, ...voto(x) })), va = ({ V, punti }) => V.every(v => v > 0) && punti > -1.5;
    buone.push(...prime.filter(va));
    // Due desideri insieme spesso vogliono due cambi: si parte dai migliori che ne danno uno senza rovinare l'altro
    if (W.length > 1 && buone.length < quante) for (const p of prime.filter(p => p.V.some(v => v > 0) && !va(p)).sort((a, b) => b.V.filter(v => v > 0).length - a.V.filter(v => v > 0).length || b.punti - a.punti).slice(0, 6)) {
      buone.push(...vicine(com, D, r, tempi, regole, p.x.L, [p.x.m.giorni > ora.m.giorni ? 0 : menoG, p.x.m.giorni < ora.m.giorni ? 0 : piuG].map((n, i) => p.x.m.giorni !== ora.m.giorni ? 0 : n)).map(M => conta(prova(com, D, r, tempi, regole, M, tolte))).filter(x => x && tieni.every(b => luoghi(x.route.days).includes(b))).map(x => ({ x, ...voto(x) })).filter(va));
    }
    buone.sort((a, b) => b.punti - a.punti);
    // Diverse fra loro: almeno due luoghi, o altri giorni del viaggio. Lo stesso cambio con una visita di differenza non è un'altra proposta
    const suoi = x => x.L.filter(y => !y.r).map(chiave).join();
    const scelte = [], visite = x => new Set(luoghi(x.route.days)), diversa = (a, b) => { const p = visite(a), q = visite(b); return [...p].filter(k => !q.has(k)).length + [...q].filter(k => !p.has(k)).length; };
    for (const altri of [false, true]) for (const { x } of buone) if (scelte.length < quante && !scelte.includes(x) && scelte.every(y => diversa(x, y) >= 2 || altri && diversa(x, y) && suoi(x) !== suoi(y))) scelte.push(x);
    return { ora, proposte: scelte, sole: [...sole] };
  }

  // Quando nessun cambio va: gli altri viaggi dello stesso posto che, così come sono scritti, danno quello che si voleva. Il più vicino per primo
  function altri(com, D, r, tempi, regole, ora, vuoi, quanti = 2) {
    const W = vuoi.voglie.filter(k => VOGLIE[k]), L = D.routes.filter(x => x.id !== com.id && !x.retired && x.months.includes(r.mese) && !(r.senza && A.giorniAuto(x)) && Math.abs(x.days.length - ora.m.giorni) <= 2).map(x => {
      const o = A.valuta(x, D, r, regole.matching, true), k = o && !o.tolte.length && K.controlla(x, D, tempi, regole.limits, [r.mese]); if (!k || k.errori.length) return null;
      const y = { route: x, o, giorni: k.giorni, L: x.days.map((_, g) => ({ r: x.id, v: '', g })) }; y.m = misure(y); return { x: y, V: W.map(k => VOGLIE[k][1](ora, y)) };
    });
    const punti = ({ x, V }) => V.reduce((s, v) => s + Math.min(v, 4), 0) - Math.abs(x.m.giorni - ora.m.giorni) - (x.o.fatica > r.fatica ? 1 : 0);
    return L.filter(y => y && y.V.every(v => v > 0)).sort((a, b) => punti(b) - punti(a)).slice(0, quanti).map(y => y.x);
  }

  // ——— il confronto ———
  // I due programmi affiancati: [{ uguale, prima: [numeri dei giorni], dopo: [numeri dei giorni] }], in ordine
  function confronta(P, Q) {
    const a = P.L.map(chiave), b = Q.L.map(chiave), t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)), G = [];
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const metti = (uguale, k, n) => { if (G.at(-1)?.uguale !== uguale) G.push({ uguale, prima: [], dopo: [] }); G.at(-1)[k].push(n); };
    for (let i = 0, j = 0; i < a.length || j < b.length;) {
      if (i < a.length && a[i] === b[j]) { metti(true, 'prima', i++); metti(true, 'dopo', j++); }
      else if (j >= b.length || i < a.length && t[i + 1][j] >= t[i][j + 1]) metti(false, 'prima', i++); else metti(false, 'dopo', j++);
    }
    return G;
  }
  // Che cosa se ne va e che cosa arriva: { via: [luoghi], nuovi: [luoghi] }
  function differenze(P, Q) {
    const B = x => new Map(x.o.days.flatMap(d => d.tappe.map(t => [t.b.id, t.b]))), a = B(P), b = B(Q);
    return { via: [...a.values()].filter(x => !b.has(x.id)), nuovi: [...b.values()].filter(x => !a.has(x.id)) };
  }

  const api = { VOGLIE, leggi, scrivi, diPartenza, rifai, cambiato, valida, voglie, cerca, altri, prova, misure, confronta, differenze };
  if (nodo) module.exports = api; else root.Modifiche = api;
})(this);
