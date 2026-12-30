// «Abbiamo tempo»: la giornata è andata svelta. Fino a tre luoghi del catalogo che nel viaggio non ci sono, vicini a dove si è adesso, e fino a quando ci si può restare senza toccare il resto della giornata. Solo calcoli e parole: niente rete, niente pagina, niente AI. Li disegna app.js.
// prepara() gira quando il viaggio si compone (la chiama ritardo.js) e lascia nei «passi» di ogni giorno i luoghi vicini (v): così proposte() funziona anche senza rete, dalla copia salvata.
// Le ore sono quelle di ritardo.js: minuti dalla mezzanotte, nell'ora del posto. Quello che non si sa non si propone: un luogo senza orari, una strada senza minuti, un ultimo giorno senza l'ora del volo.
(function (root) {
  const nodo = typeof module === 'object', R = () => nodo ? require('./ritardo.js') : root.Ritardo, O = () => nodo ? require('./voli.js') : root.Voli, C = () => nodo ? require('./componi.js') : root.Componi, M = () => nodo ? require('./modifiche.js') : root.Modifiche, S = () => nodo ? require('./scambi.js') : root.Scambi;
  // VICINO: minuti prudenti per arrivarci. DEVIA: minuti di strada in più, in tutto. MARGINE: quanto prima si riparte; di più se dopo c'è una corsa, un volo o un'ora prenotata. ATTESA: quanto si può aspettare che apra
  const VICINO = 50, DEVIA = 60, MARGINE = 10, MARGINE_FISSO = 20, ATTESA = 15, MASSIMI = 3, AUTO = ['car', '4x4'], GIORNO = 1440, su5 = m => Math.ceil(m / 5 - 1e-6) * 5;

  // Un lungomare o un lago si può vedere a ogni ora, ma non si manda nessuno a vederli al buio
  const NATURA = ['mare', 'spiaggia', 'lago', 'fiume', 'panorama', 'vulcano', 'giardino'];
  // Non serve prenotare, non dipende dal tempo che fa, e si sa quando si può entrare (non a un'ora sola)
  const senza = s => String(s || '').replace(/non (si prenota|serve prenotare)/gi, '');
  const libero = b => !b.guide && !b.pickup && !b.book_ahead && !b.book_days_before && !b.book_opens_days && !b.weather && b.open && !(Array.isArray(b.open) && b.open[0] === b.open[1]) && ![b.warning, b.cost_note, b.text].some(t => /si prenota|prenotazion/i.test(senza(t)));

  // La nota del catalogo, e prima la cifra se la nota non la dice già. Senza cifra il prezzo è da verificare
  function prezzo({ cost_eur: e, cost_note: nota = '' }) {
    if (e == null) return ['Prezzo da verificare.', nota].filter(Boolean).join(' ');
    const cifra = C().euro(e < 10 ? e : Math.round(e)); return [e ? !nota.includes(cifra) && !nota.includes(C().euro(e)) && `Circa ${cifra} a persona.` : !/gratuit|gratis/i.test(nota) && 'Gratis.', nota].filter(Boolean).join(' ');
  }

  // Con l'auto o senza, dopo ogni tappa (il primo posto è la mattina). Su un treno o un traghetto che non la porta l'auto resta giù; in una gita la si ritrova al ritorno
  function conAuto(days, route, passi) {
    let ha = !days.some(d => d.programma.some(x => x.auto === 'ritiro')), prima = null;
    return days.map((d, i) => {
      const m = d.vehicle || route.vehicle, g = passi[i].g, k = i ? 0 : 1; if (m !== prima && i) ha = true; prima = m;
      if (m === 'public') return passi[i].m.map(() => false); if (!AUTO.includes(m)) return passi[i].m.map(() => true);
      return [ha, ...passi[i].s.map((_, j) => { const x = d.programma[j - k]; if (x?.auto) ha = x.auto === 'ritiro'; else if (x?.l) { if (x.new_car) ha = true; else if (!x.l.takes_car) ha = ha && g.some(([a]) => a === j) ? 'gita' : ha === 'gita' && g.some(([, z]) => z === j); } return ha === true; })];
    });
  }

  // passi: quelli di Ritardo.prepara, uno per giorno. strade(i): i minuti prudenti di quel giorno, con il cambio di fuso. In ogni giorno mette v, i luoghi vicini:
  //   id, n, p, i (durata, prezzo, chiusure), a (avviso), ll, c, d (durata), t e w (quando si può cominciare, come in ritardo.js), da (minuti per arrivarci: dal letto della mattina, poi dopo ogni tappa), a_ (minuti per ogni tappa, e in fondo il letto), u (1 = in auto)
  function prepara({ passi, days, G, route, D, tempi, regole, start, punti, va, apertura }) {
    const V = O(), L = regole.limits, strada = V.strade(D, tempi).min, dentro = days.flatMap(d => d.tappe.map(t => t.b)), fatica = Math.max(1, ...dentro.filter(b => !b.optional).map(b => b.difficulty)), auto = conAuto(days, route, passi), piedi = S().senzaAuto(D);
    const giro = { ...route, days: days.map(d => ({ ...d, stops: d.tappe.map(t => ({ block: t.b.id })) })) }, perMese = {};
    const scelti = mese => perMese[mese] ||= M().chiedibili({ route: giro }, D, { mese }).filter(b => b.difficulty <= fatica && libero(b));
    days.forEach((d, i) => {
      const data = V.piu(start, i), P = punti[i], letto = P.letto, inizi = [...P.P.map(p => p[0]), letto], modo = d.vehicle || route.vehicle, resta = modo === 'public' ? Infinity : (L.drive_h_day - G[i].h) * 60;
      const min = (a, z) => a == null || z == null ? null : va(i, a, z), locale = (a, z) => { const m = min(a, z); return m != null && strada(a, z) <= L.local_min ? m : null; };
      // Senza auto i minuti di tempi.json valgono solo tra il paese dove si dorme e un luogo che si raggiunge così (car_free): si passa dal paese
      const inPaese = (z, base) => z === base ? 0 : z == null ? null : D.blocks[z] ? D.blocks[z].base === base && piedi(D.blocks[z]) ? locale(z, base) : null : D.dest.airports.some(a => a.code === z) ? null : D.bases[z] ? null : locale(z, base);
      const somma = (a, b) => a == null || b == null ? null : a + b;
      passi[i].v = scelti(Number(data.slice(5, 7))).flatMap(b => {
        if (V.chiuso(b, data) || b.vehicle === '4x4' && modo !== '4x4') return [];
        const { t, w } = apertura(NATURA.includes(b.category) && b.open === 'any' ? { ...b, open: 'light' } : b, data); if (!'ols'.includes(t)) return [];
        const qui = piedi(b) ? inPaese(b.id, b.base) : null;
        const da = P.da.map((a, r) => auto[i][r] ? locale(a, b.id) : somma(inPaese(a, b.base), qui)), verso = inizi.map((z, j) => [min(b.id, z), somma(qui, inPaese(z, b.base))]);
        if (!da.some((m, r) => m != null && m <= L.local_min && (r || i))) return [];
        return [{ b, t, w, da, verso }];
      }).map(({ b, t, w, da, verso }) => {
        const chiude = V.chiusure(b, data);
        return { id: b.id, n: b.name, c: b.category, ll: b.ll, p: b.text, i: [prezzo(b), chiude && chiude + '.'].filter(Boolean).join(' '), ...(b.warning ? { a: b.warning } : {}), ...(b.cost_eur == null ? { x: 1 } : {}), d: Math.round(b.duration_h * 60), t, ...(w ? { w } : {}), da, z: verso.map(v => v[0]), y: verso.map(v => v[1]) };
      });
      passi[i].auto = auto[i].map(Number); if (resta !== Infinity) passi[i].resta = Math.round(resta);
    });
    return passi;
  }

  // Il giorno con quel luogo in più, dopo la tappa da
  function conLuogo(P, q, da) {
    const c = da + 1, z = P.auto[da + 1] ? q.z : q.y, m = P.m.map((r, a) => a <= c ? [...r.slice(0, c - a), a === c ? q.da[a] : null, ...r.slice(c - a)] : r);
    return { ...P, s: [...P.s.slice(0, c), { k: 'v', d: q.d, t: q.t, ...(q.w ? { w: q.w } : {}) }, ...P.s.slice(c)], m: [...m.slice(0, c + 1), z.slice(c), ...m.slice(c + 1)], g: [], ...(P.bag != null ? { bag: P.bag >= c ? P.bag + 1 : P.bag } : {}) };
  }

  // Che cosa ci sta. P, M, da, t, fuori: come in Ritardo.piano. Un luogo va bene solo se tutto quello che viene dopo comincia alla stessa ora di prima, la sera si torna in tempo e non si guida al buio.
  // posti: fino a tre, i più comodi per primi: q = il luogo, h = quando si comincia, entro = quando ripartire, al massimo. prossima: la tappa che viene dopo, e la sua ora. qui: fino a quando si può restare dove si è. motivo: perché non c'è niente
  function proposte({ P, M, da, t, fuori = [] }) {
    if (!P.v) return { posti: [], motivo: 'vecchio' };
    const Z = R(), W = Z.scritte(P, M), tutte = P.s.map((_, j) => j), K = new Set(tutte.filter(j => j > da && !'xi'.includes(P.s[j].k) && !fuori.includes(j))), noti = tutte.filter(j => !K.has(j)), poi = [...K][0];
    const senzaOra = [...K].find(j => (P.s[j].k === 'f' ? M[j] : W.N[j]) == null), base = Z.prova(P, W, K, da, t, noti), prossima = poi == null || (P.s[poi].k === 'f' ? M[poi] : W.N[poi]) == null ? null : { j: poi, h: base.o?.[poi] ?? W.N[poi] }, no = motivo => ({ posti: [], motivo, prossima });
    if (P.s[da]?.k === 'i') return no('arrivo');
    if (senzaOra != null) return no('ora');
    if (base.no || base.fuori.length || [...K].some(j => P.s[j].k !== 'f' && base.o[j] > W.N[j] + 1)) return no('tardi');
    const sera = Math.max(P.sera, base.fine), margine = [...K].some(j => 'cfa'.includes(P.s[j].k) || P.s[j].p || P.s[j].t === 'f') ? MARGINE_FISSO : MARGINE;
    // Partendo alle u dalla tappa a, il resto resta com'era? piu: 1 se nel giorno c'è un luogo in più. Il volo non ha un'ora d'inizio: lo guarda già prova(), con l'ora in cui bisogna essere in aeroporto
    const regge = (X, w, k, a, u, n, piu) => { const y = Z.prova(X, w, k, a, u, n); return !y.no && !y.alBuio && (!P.letto || y.fine <= sera) && [...K].every(j => P.s[j].k === 'f' || y.o[j + piu] <= base.o[j]); };
    const oltre = (da_, fine, ok) => { let u = da_; while (u + 5 <= fine && ok(u + 5 + margine)) u += 5; return u; };
    const qui = regge(P, W, K, da, t + margine, noti, 0) ? oltre(t, t + GIORNO, u => regge(P, W, K, da, u, noti, 0)) : null;
    const c = da + 1, giu = j => j >= c ? j + 1 : j, K2 = new Set([c, ...[...K].map(giu)]), W2 = { N: [...W.N.slice(0, c), null, ...W.N.slice(c)], fine: W.fine }, noti2 = noti.map(giu), dopo = (poi ?? P.s.length) - c;
    const posti = P.v.flatMap(q => {
      const v = q.da[c]; if (v == null || v > VICINO) return [];
      const X = conLuogo(P, q, da), torna = X.m[c + 1][dopo]; if (torna == null) return [];
      const devia = v + torna - (P.m[c][dopo] || 0); if (devia > DEVIA || P.auto[c] && devia > P.resta) return [];
      const y = Z.prova(X, W2, K2, da, t, noti2); if (y.no || y.alBuio) return [];
      const h = su5(y.o[c]), minimo = su5(h + q.d), chiude = q.w ? q.w[1] + q.d : 2 * GIORNO, ok = u => regge(X, W2, K2, c, u, noti2, 1);
      if (h - t - v > ATTESA + 4 || minimo > chiude + 5 || !ok(minimo + margine)) return [];
      return [{ q, h, strada: su5(v), devia, entro: oltre(minimo, chiude, ok), auto: !!P.auto[c] }];
    }).sort((a, b) => a.devia - b.devia || b.q.d - a.q.d);
    return { posti: posti.slice(0, MASSIMI), quanti: posti.length, prossima, qui, sera: su5(sera), letto: !!P.letto, ...(posti.length ? {} : { motivo: 'niente' }) };
  }

  // ——— le parole ———
  const ora = m => R().ora(m), dura = m => m < 60 ? `${m} minuti` : [m < 120 ? 'un\'ora' : `${m / 60 | 0} ore`, m % 60 && `${m % 60} minuti`].filter(Boolean).join(' e '), alle = m => 'alle ' + ora(m), circa = m => m <= 5 ? 'pochi minuti' : `circa ${dura(m)}`;
  // In una riga che cosa c'è, e sotto che cosa resta com'è. S: le tappe del giorno
  function detto(r, S) {
    const p = r.prossima, s = p && S[p.j], dopo = !s ? '' : s.c === 'volo' ? `Dopo c'è il volo${s.h ? ` delle ${s.h}` : ''}` : `Dopo c'è: ${s.n}, ${alle(p.h)}`, casa = r.letto && r.sera ? `La sera siete in albergo entro le ${ora(r.sera)}` : '';
    if (r.motivo === 'tardi') return { titolo: 'Oggi non avete tempo in più', sotto: `${dopo ? dopo + '. ' : ''}Per vedere che cosa ci sta ancora toccate «Siamo in ritardo».` };
    if (r.motivo === 'arrivo') return { titolo: 'Prima si arriva', sotto: 'Quando siete alla prima tappa, o in albergo, guardiamo che cosa c\'è vicino.' };
    if (r.motivo === 'ora') return { titolo: 'Manca un\'ora nel programma', sotto: 'Senza quella non sappiamo quanto tempo avete, e non vi mandiamo in giro.' };
    if (r.motivo) return { titolo: 'Qui vicino non c\'è altro che ci stia', sotto: [dopo && dopo + '.', p && r.qui != null && `Se vi piace dove siete, restate fino alle ${ora(r.qui)}.`].filter(Boolean).join(' ') };
    return { titolo: r.posti.length > 1 ? 'Vicino a voi ci sono questi' : 'Vicino a voi c\'è questo', sotto: `Sceglietene uno. ${dopo || casa || 'Il resto della giornata resta com\'è'}${dopo ? ', e non cambia niente' : ''}.` };
  }
  // Di un luogo: come ci si arriva, quanto ci vuole e fino a quando si può restare, che cosa sapere prima di andarci
  function righe({ q, h, strada, entro, auto }, P) {
    return [`Ci arrivate ${alle(h)}: ${auto ? 'in auto' : 'a piedi o con i mezzi'} sono ${circa(strada)}.`, `La visita dura ${circa(q.d)}. Ripartite entro le ${ora(entro)}.`,
      q.t === 'o' && q.w && `Si entra fino alle ${ora(q.w[1])}.`, entro > P.tr && P.tr > 0 && `Il sole tramonta ${alle(P.tr)}.`].filter(Boolean);
  }

  // In fondo all'elenco, una volta sola
  const nota = r => ['È una stima prudente: conta la strada e la visita, non le soste per mangiare.', r.posti.some(x => !x.auto) && 'Guardate gli orari dei mezzi, anche per tornare.', 'Prima di muovervi guardate che oggi sia aperto. Il programma del viaggio non cambia.'].filter(Boolean).join(' ');

  const api = { prepara, proposte, detto, righe, nota, libero, MASSIMI };
  if (nodo) module.exports = api; else root.Tempo = api;
})(this);
