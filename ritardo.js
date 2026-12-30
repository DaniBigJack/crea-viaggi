// «Siamo in ritardo»: che cosa ci sta ancora oggi, partendo da dove si è. Solo calcoli e parole: niente rete, niente pagina, niente AI. La disegna app.js.
// prepara() gira quando il viaggio si compone (componi.js) e lascia in ogni giorno i «passi»: quanto ci vuole da un posto all'altro e fino a quando si entra. Così piano() funziona anche senza rete, dalla copia salvata.
// I minuti si contano dalla mezzanotte del giorno, nell'ora del posto, come in voli.js. Non si inventa niente: dove il catalogo non sa fino a quando si entra, si dice di controllare.
(function (root) {
  const O = () => typeof module === 'object' ? require('./voli.js') : root.Voli;
  const BAGAGLI = 45, SERALE = 17 * 60, TOLLERA = 10, TARDI = 30, BREVE = 20;   // TARDI: quanto si può arrivare in albergo dopo l'ora buona. BREVE: minuti di strada; sotto, il buio non conta
  const CORSE = ['train', 'bus', 'transfer'], GIORNO = 1440, capi = x => x.back ? [x.l.to, x.l.from] : [x.l.from, x.l.to];
  const su5 = m => Math.ceil(m / 5 - 1e-6) * 5, dentro = m => Math.round(Math.max(0, Math.min(2 * GIORNO, m)));
  const ora = m => { const x = (Math.round(m) % GIORNO + GIORNO) % GIORNO; return String(x / 60 | 0).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };

  // ——— quando il viaggio si compone ———
  // s: una riga per ogni tappa di DAYS[i].stops. k = v visita, c corsa, a auto, i volo d'arrivo, f volo di ritorno, x chiusa quel giorno. d: quanto dura.
  //    Visita: t = o orari, l con la luce, n al buio, s sempre, f a un'ora fissa, ? non si sa; w = [da, a] quando si può cominciare. Corsa: l = l'ora non conta (treni per l'aeroporto; p: trasferimenti che si chiamano), g = una ogni tanti minuti, u = l'ultima
  // m: i minuti di strada. m[0] = dal letto della notte prima (il giorno 1 da quello della sera), m[j + 1] = da dopo la tappa j; ogni riga ha le tappe che seguono, e in fondo il letto di stasera
  function prepara({ days, G, route, D, tempi, regole, start, VA, VR }) {
    const V = O(), min = V.min, F = regole.flights, strada = V.strade(D, tempi).min, vicino = regole.limits.local_min, IN = route.airport, OUT = route.airport_out || IN, N = days.length;
    const tra = (a, z) => (min(z) - min(a) + GIORNO) % GIORNO, confine = D.dest.entry?.border !== false;
    // Quando si può cominciare una visita quel giorno. at: l'ora scritta nel programma, se c'è. pren: ha un appuntamento
    const apertura = (q, data, at, pren) => {
      const dura = Math.round(q.duration_h * 60), S = V.cielo(D, q.id, data), H = Array.isArray(q.open) && q.open.map(min);
      const W = q.open === 'sunset' && V.alTramonto(S, q), T = W && (!at || min(at) > W[0] - 6 && min(at) < W[1] + 6) ? W : null;   // con un'ora scritta che non è quella del tramonto (contro() in voli.js) vale come una visita di giorno
      const [t, w] = H ? [H[0] === H[1] ? 'f' : 'o', H] : q.open === 'any' ? ['s'] : q.open === 'light' ? ['l', [S.alba, S.tramonto - dura]] : q.open === 'sunset' && T ? ['l', T] : q.open === 'dark' && S.buio !== Infinity ? ['n', [S.buio, S.chiaro + GIORNO - dura]] : pren ? ['f'] : ['?', [0, S.tramonto - dura]];
      return { t, ...(w ? { w: w.map(dentro) } : {}) };
    };
    const punti = [], minuti = (i, a, z) => { if (a === z || [[a, z], [z, a]].some(([b, c]) => D.blocks[b]?.pickup && D.blocks[b].base === c)) return 0; const m = strada(a, z); return m == null ? null : Math.round(m * F.slow + V.salto(D, a, z, V.piu(start, i))); };
    const passi = days.map((d, i) => {
      const data = V.piu(start, i), ultimo = i === N - 1, ieri = days[i - 1], notte = ieri && !ieri.base && ieri.programma.at(-1), guida = ['car', '4x4'].includes(G[i].modo);
      const va = (a, z) => a == null || z == null ? null : minuti(i, a, z);
      const X = [...(i ? [] : [{ volo: IN }]), ...d.programma, ...(ultimo ? [{ volo: OUT }] : [])], P = X.map(x => x.b ? [x.b.id, x.b.id] : x.l ? capi(x) : Array(2).fill(x.volo || (x.auto === 'ritiro' ? IN : OUT)));
      const s = X.map((x, j) => {
        // L'arrivo dura finché si è fuori dall'aeroporto, in auto se si ritira subito. Per il ritorno b dice quanto prima bisogna esserci
        if (x.volo) return i || j ? { k: 'f', d: 0, ...(VR ? { b: tra(VR.auto || VR.entro, VR.ora) } : {}) } : { k: 'i', d: VA ? tra(VA.ora, VA.auto ? VA.strada : VA.fuori) : (confine ? F.exit_border_min : F.exit_min) + (guida ? F.car_out_min : 0) };
        if (x.auto) return { k: 'a', d: x.auto === 'ritiro' ? F.car_out_min : F.car_in_min, ...(x.auto === 'ritiro' ? {} : { u: min(F.car_desk_until) }) };
        const q = x.b || x.l, dura = Math.round((x.b ? x.b.duration_h : x.l.hours) * 60);
        if (x.l) {
          const [p, z] = P[j], R = x.back ? x.l.runs_back : x.l.runs, libera = !x.l.overnight && (x.l.by === 'transfer' || !i && CORSE.includes(x.l.by) && p === IN || ultimo && CORSE.includes(x.l.by) && z === OUT);
          return { k: 'c', d: dura + V.salto(D, p, z, data), ...(libera ? { l: 1, ...(x.l.by === 'transfer' ? { p: 1 } : {}) } : x.l.every_min ? { g: x.l.every_min, u: R ? min(R[1]) : min(F.base_until) } : {}) };
        }
        if (x.chiuso || !q.months.includes(Number(data.slice(5, 7)))) return { k: 'x', d: dura };
        const pren = !!(q.guide || q.pickup || q.book_ahead || q.book_days_before || q.book_opens_days);
        return { k: 'v', d: dura, ...apertura(q, data, x.at, pren), ...(pren ? { p: 1 } : {}), ...(x.inPiu ? { z: 1 } : {}) };
      });
      const da = [i ? ieri.base || (notte?.l ? capi(notte)[1] : null) : d.base, ...P.map(p => p[1])], letto = ultimo ? null : d.base || null; punti.push({ P, da, letto });
      const m = da.map((a, r) => [...P.slice(r).map(p => va(a, p[0])), va(a, letto)]);
      // Una gita: si parte e si torna nello stesso posto. Se si salta, si saltano anche le corse
      const g = []; for (let a = 0; a < X.length; a++) if (X[a].l && !X[a].l.overnight) { const z = X.findIndex((y, b) => b > a && y.l && !y.l.overnight && (P[b][1] === P[a][0] || (strada(P[b][1], P[a][0]) ?? Infinity) <= vicino)); if (z > 0) { g.push([a, z]); a = z; } }
      return { s, m, g, sera: min(F.base_until), tr: dentro(V.cielo(D, d.base || (ultimo ? OUT : P.at(-1)[0]), data).tramonto), ...(guida ? { bu: D.dest.driving?.dark || 'avoid' } : {}), ...(letto ? { letto: 1 } : {}), ...(d.bagagli != null ? { bag: d.bagagli + (i ? 0 : 1) } : {}) };
    });
    // «Abbiamo tempo»: i luoghi vicini che nel viaggio non ci sono
    return (typeof module === 'object' ? require('./tempo.js') : root.Tempo).prepara({ passi, days, G, route, D, tempi, regole, start, punti, va: minuti, apertura });
  }

  // ——— in viaggio ———
  // Le ore del programma, anche per le tappe che non ne hanno una scritta, e quella in cui si sarebbe a letto. M: i minuti scritti (null = senza ora)
  function scritte(P, M) {
    let t = null; const N = P.s.map((s, j) => { const v = P.m[j][0], n = M[j] ?? (t == null ? (j ? null : v == null || s.k === 'i' ? null : 480 + v) : t + (v || 0)); t = n == null ? null : n + s.d; return n; });
    return { N, fine: t == null || !P.letto ? null : t + (P.m.at(-1)[0] || 0) };
  }
  // Una giornata con le tappe K, partendo alle t dopo la tappa da (-1 = dal letto). noti: quelle che si sapeva già di saltare, e le altre tengono le loro ore. { no } = la prima cosa che non riesce; altrimenti le ore, quando si finisce e che cosa si sfora (sera, buio)
  function prova(P, W, K, da, t, noti) {
    // La strada è contata con prudenza (slow in regole.json). Dove il programma stesso ne conta meno, si crede al programma: chi è in orario non salta niente
    const o = {}, note = {}, via = (a, z) => {
      const r = P.m[a + 1], v = r[z - a - 1]; if (v == null) return v; if (a >= 0 && P.bag > a && P.bag <= z && z < P.s.length) return r.at(-1) + BAGAGLI + P.m[0][z];
      const buco = z === a + 1 && a >= 0 && W.N[a] != null && W.N[z] != null ? W.N[z] - W.N[a] - P.s[a].d : v; return Math.min(v, Math.max(buco, Math.round(v / 1.2)));
    };
    let a = da, salti = false, alBuio = false;
    const buio = () => alBuio && P.bu === 'never' ? ['buio'] : [];
    // Una strada in auto con il buio, che nel programma non c'era
    const guida = (v, arr, n) => { if (P.bu && P.bu !== 'ok' && v >= BREVE && arr > Math.max(P.tr, n ?? 0) + (P.bu === 'never' ? 1 : TARDI)) alBuio = true; };
    for (let j = da + 1; j < P.s.length; j++) {
      const s = P.s[j], n = W.N[j]; if (!K.has(j)) { salti ||= !noti.includes(j); continue; }
      const v = via(a, j), arr = t + (v || 0), no = (perche, x) => ({ no: { j, perche, arr, ...x } }); let i;
      if (v == null) return no('strada');   // un'isola senza il suo traghetto
      guida(v, arr, n);
      if (s.k === 'f') { if (n != null && s.b != null && arr > n - s.b + 1) return no('volo', { entro: n - s.b }); o[j] = arr; return { o, note, fine: arr, fuori: buio() }; }
      if (s.k === 'a') { i = n != null && arr <= n ? n : su5(arr); if (s.u && i + s.d > s.u) return no('banco', { entro: s.u - s.d }); }
      else if (s.k === 'c') {
        if (n == null) i = su5(arr); else if (arr <= n + (a > da && P.s[a].k === 'v' ? TOLLERA : 1)) i = n;   // pochi minuti si riprendono accorciando la visita di prima
        else if (s.l) { i = su5(arr); note[j] = s.p ? 'avvisa' : 'prossima'; }
        else if (s.g) { i = n + Math.ceil((arr - n) / s.g) * s.g; if (i > s.u) return no('corsa', { entro: s.u }); note[j] = 'prossima'; }
        else return no('corsa', { entro: n });
      } else {
        // In orario si tiene l'ora del programma. Se prima si è saltato qualcosa si può cominciare prima, dove si sa quando apre; ma una visita della sera resta di sera
        const [da_, a_] = s.w || [0, 2 * GIORNO], fermo = n != null && (!salti || n >= SERALE || s.t === 'f' || s.t === '?');
        i = n != null && arr <= n && fermo ? n : Math.max(arr, s.t === 'f' && n != null ? n : da_); if (i !== n) i = su5(i);
        const entro = s.t === 'f' && n != null ? n + TOLLERA : s.t === '?' && n > a_ ? n + 90 : Math.max(a_, n == null ? 0 : n + TOLLERA); if (i > entro + 1) return no('tardi', { entro });
        if (n != null && i > n + 30 && s.t === '?') note[j] = 'chiedi'; else if (s.p && n != null && Math.abs(i - n) > 15) note[j] = 'avvisa'; else if (s.t === 'o' && a_ >= i && a_ - i < 45 && i !== n) { note[j] = 'entro'; note[j + 'e'] = a_; }
      }
      o[j] = i; t = i + s.d; a = j;
    }
    if (!P.letto) return { o, note, fine: t, fuori: buio(), alBuio };
    const v = P.m[a + 1].at(-1) || 0, fine = t + v; guida(v, fine, W.fine);
    return { o, note, fine, fuori: [...(fine > Math.max(P.sera, W.fine ?? 0) + TARDI ? ['sera'] : []), ...buio()], alBuio };
  }

  // P: i passi del giorno. S: le sue tappe. M: le ore scritte. da: dopo quale tappa si è (-1 = al letto). t: quando si riparte.
  // tieni e salta: quello che ha scelto la persona. fuori: tappe che non contano più (già viste, facoltative scartate). foto: la foto del giorno, che di solito è la visita per cui si è lì
  function piano({ P, S, M, da, t, tieni = [], salta = [], fuori = [], foto }) {
    const W = scritte(P, M), noti = P.s.map((s, j) => j).filter(j => 'xi'.includes(P.s[j].k) || fuori.includes(j)), dopo = P.s.map((_, j) => j).filter(j => j > da && P.s[j].k !== 'i'), libere = j => P.s[j].k === 'v' && !fuori.includes(j), visite = dopo.filter(libere), gite = P.g.filter(([a]) => a > da), di = j => gite.find(([a, z]) => j >= a && j <= z);
    const vuota = g => !dopo.some(j => j > g[0] && j < g[1] && (libere(j) || P.s[j].k === 'v')), unita = [...visite, ...gite.filter(vuota).map(g => g[0])];
    // Le tappe che restano, scelte le visite: le corse di una gita ci sono solo se resta una sua visita
    const insieme = V => new Set(dopo.filter(j => { const g = di(j), s = P.s[j]; if (s.k === 'x') return false; if (s.k === 'v') return V.includes(j); return !g || (vuota(g) ? V.includes(g[0]) : V.some(x => x > g[0] && x < g[1])); }));
    const peso = V => V.reduce((n, j) => n + (P.s[j].k !== 'v' ? 100 : (P.s[j].z ? 40 : S[j].opt ? 60 : 100) + (foto && S[j].foto === foto ? 60 : 0) + Math.min(P.s[j].d / 60, 4) * 10), 0);
    const tutte = Array.from({ length: 1 << unita.length }, (_, k) => unita.filter((_, i) => k >> i & 1)).map(V => ({ V, K: insieme(V) })).map(x => ({ ...x, r: prova(P, W, x.K, da, t, noti), p: peso(x.V) }));
    // Se si sfora comunque, conta prima di tutto finire presto; se no contano le visite che restano
    const buone = tutte.filter(x => !x.r.no), mezze = x => x.r.fuori.length ? Math.round(x.r.fine / 30) : 0, prima = L => L.sort((a, b) => a.r.fuori.length - b.r.fuori.length || mezze(a) - mezze(b) || b.p - a.p || a.r.fine - b.r.fine)[0], con = (L, V) => L.filter(x => V.every(j => x.V.includes(j)));
    if (!buone.length) { const x = tutte.find(x => !x.V.length), { no } = x.r; return { persa: { ...no, scritta: W.N[no.j] }, W }; }
    const senza = buone.filter(x => !x.V.some(j => salta.includes(j))), voluti = tieni.filter(j => unita.includes(j) && !salta.includes(j)), L = senza.length ? senza : buone;
    const x = prima(con(L, voluti)) || prima(con(L, voluti.slice(-1))) || prima(L), { r } = x;
    // Il più tardi possibile, senza perdere niente di quello che resta
    const regge = q => { const y = prova(P, W, x.K, da, q, noti); return !y.no && y.fuori.length <= r.fuori.length; }; let entro = t; while (entro < t + GIORNO && regge(entro + 5)) entro += 5;
    const perche = j => {
      if (salta.includes(j)) return { c: 'scelta' };
      const V = [...x.V, j], y = prova(P, W, insieme(V), da, t, noti); if (!y.no) return { c: y.fuori[0] || 'altro', fine: y.fine };
      return { c: y.no.perche, j: y.no.j, arr: y.no.arr, entro: y.no.entro, sua: y.no.j === j || !!di(j) && y.no.j === di(j)[0] };
    };
    const righe = dopo.map(j => {
      const s = P.s[j], v = unita.includes(j); if (x.K.has(j)) return { j, si: true, h: s.k === 'f' ? su5(r.o[j]) : r.o[j], era: W.N[j], v, nota: r.note[j], entro: r.note[j + 'e'] };
      if (s.k === 'x') return { j, si: false, perche: { c: 'chiusa' } }; if (fuori.includes(j)) return { j, si: false, perche: { c: 'fuori' } };
      return v ? { j, si: false, v, perche: perche(j), puo: con(buone, [j]).length > 0 } : { j, si: false, gita: true };
    });
    const saltate = righe.filter(q => !q.si && q.v), voli = P.s.at(-1).k === 'f' && P.s.length - 1 > da;
    return { righe, da, W, voluta: voluti.some(j => x.V.includes(j)), fine: su5(r.fine), fuori: r.fuori, alBuio: r.alBuio, fermi: r.fine - t <= 40, entro: entro >= t + GIORNO ? null : entro, tutto: !saltate.length, volo: voli, letto: !!P.letto, cambia: righe.some(q => !q.si ? q.v || q.gita : q.era != null && P.s[q.j].k !== 'f' && Math.abs(q.h - q.era) > 10) };
  }

  // ——— le parole ———
  const lista = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' e ' + L.at(-1), alle = m => 'alle ' + ora(m), verso = m => 'verso le ' + ora(su5(m));
  // In una riga che cosa fare, e sotto fino a quando si può restare
  function detto(r, S) {
    if (r.persa) {
      const { j, perche, arr, entro, scritta } = r.persa, s = S[j];
      return perche === 'volo' ? { titolo: 'Andate subito in aeroporto', sotto: `Ci arrivate ${verso(arr)}. Il volo è ${alle(scritta)}, e il programma diceva di esserci entro le ${ora(entro)}. Se pensate di perderlo, chiamate la compagnia mentre siete in viaggio.` }
        : perche === 'banco' ? { titolo: 'Andate subito a riconsegnare l\'auto', sotto: `Ci arrivate ${verso(arr)}, e il noleggio può aver chiuso. Chiamatelo adesso.` }
        : { titolo: 'Questa corsa non la prendete più', sotto: `${s.n}: si partiva ${alle(scritta)}, e voi arrivereste ${verso(arr)}. Prima di muovervi cercate la prossima: da quella dipende tutto il resto di oggi.` };
    }
    const via = r.righe.filter(q => !q.si && q.v), corse = r.volo || r.righe.some(q => q.si && !q.v), nomi = via.map(q => S[q.j].n), resta = r.righe.filter(q => q.si && q.v), entro = r.entro == null ? '' : `Ripartite entro le ${ora(r.entro)}`;
    const tardi = r.fuori.includes('buio') ? `Guidate al buio fino ${alle(su5(r.fine))}, e qui è meglio evitarlo: partite prima che potete.` : r.fuori.length ? `Finite ${verso(r.fine)}${r.voluta ? '' : ': prima non si riesce'}.` : '', libera = r.da < 0 && !corse && r.fermi;
    if (!via.length && !resta.length) return { titolo: r.volo ? 'Resta il volo' : 'Per oggi non ci sono altre visite', sotto: tardi || (libera ? '' : entro && entro + '.') };
    if (!via.length) return { titolo: 'Ci sta ancora tutto', sotto: tardi || entro && entro + ', e non perdete niente.' };
    return { titolo: nomi.length < 3 ? `Saltate ${lista(nomi)}` : resta.length ? `Saltate ${nomi.length} visite` : 'Le altre visite di oggi non ci stanno più', sotto: [resta.length ? 'Il resto ci sta.' : libera ? 'La giornata è libera.' : 'Per oggi non ci sono altre visite.', tardi || !libera && entro && entro + '.'].filter(Boolean).join(' ') };
  }
  // Perché una tappa si salta. P: i passi del giorno
  function perche({ j, perche: x }, S, P) {
    const { c, arr, entro, sua, fine } = x, s = P.s[j], altra = x.j != null && S[x.j];
    if (c === 'scelta') return 'L\'avete tolta voi.';
    if (c === 'chiusa') return 'Oggi non si può visitare.';
    if (c === 'fuori') return '';
    if (c === 'sera') return `Con questa finite ${verso(fine)}.`;
    if (c === 'buio') return `Con questa guidate al buio fino ${alle(su5(fine))}, e qui è meglio non farlo.`;
    if (c === 'volo') return 'Per essere in aeroporto in tempo.';
    if (c === 'banco') return 'Per riconsegnare l\'auto prima che il noleggio chiuda.';
    if (c === 'corsa') return sua ? `La corsa per andarci partiva ${alle(entro)}, e voi arrivate ${verso(arr)}.` : `Per non perdere la corsa delle ${ora(entro)}: ${altra.n}.`;
    if (c === 'tardi') return !sua ? `Per fare in tempo a vedere: ${altra.n}.` : s.t === 'f' ? `Cominciava ${alle(entro - TOLLERA)}, e voi ci arrivate ${verso(arr)}.${s.p ? ' Se avete prenotato, avvisate.' : ''}` : s.t === 'o' ? `Ci arrivate ${verso(arr)}, e si entra fino alle ${ora(entro)}.` : s.t === '?' ? `Ci arrivate ${verso(arr)}, ed è tardi per cominciarla.` : `Ci arrivate ${verso(arr)}: troppo tardi, poi fa buio.`;
    return 'Non ci sta insieme al resto.';
  }
  // Accanto a una tappa che resta. entro: fino a quando si entra
  const NOTE = { prossima: 'La corsa scritta è passata: guardate a che ora c\'è la prossima.', chiedi: 'Non sappiamo fino a quando si può entrare: controllate prima di andarci.', avvisa: 'Se avete prenotato, dite che arrivate a un\'altra ora.' };
  const nota = q => q.nota === 'entro' ? `Si entra fino alle ${ora(q.entro)}.` : NOTE[q.nota] || '';

  const api = { prepara, scritte, prova, piano, ora, detto, perche, nota };
  if (typeof module === 'object') module.exports = api; else root.Ritardo = api;
})(this);
