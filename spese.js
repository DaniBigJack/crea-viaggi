// Le spese in comune: chi ha pagato che cosa, per chi, e chi deve dare quanto a chi. Come le note (note.js) stanno solo su questo telefono (archivio.js, raccolte "spese" e "gruppo"): niente nel database, nel PDF o nel calendario. Escono solo con «Manda» (pezzi).
// Ognuno scrive le sue sul suo telefono. Il link porta tutte quelle che si hanno, e aprirlo le unisce alle proprie: nello stesso ordine o in un altro, una volta o tre, alla fine i telefoni hanno gli stessi conti (novita).
// I soldi sono sempre centesimi interi di euro: con i decimali, dopo cento cene i conti non tornerebbero.
(function (root) {
  const A = root.Alloggi || require('./alloggi.js'), MAX = { nome: 24, cosa: 60, persone: 20, cent: 1e8 };

  // ——— le persone: { id, n: il nome, r, via } ———
  const nome = s => A.riga(s, MAX.nome), cosa = s => A.riga(s, MAX.cosa);
  // Una persona è il suo nome: scritto su due telefoni, «Niccolò» e «niccolo» sono la stessa. Solo segni che trasloco.js fa passare
  const chiave = n => 'p-' + [...nome(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')].map(c => /[a-z0-9]/.test(c) ? c : '_' + c.codePointAt(0).toString(36)).join('').slice(0, 100);

  // ——— una spesa: { id, r: quante volte è cambiata, c: centesimi di euro, da: chi ha pagato, per: [per chi], d: il giorno, t: che cosa } ———
  // o e v: l'importo e la valuta scritti, se non sono euro (c si calcola una volta sola, così è uguale su tutti i telefoni). pari: non è una spesa, sono soldi ridati. via: tolta, ma si ricorda che c'era: se no tornerebbe dal telefono di un altro
  let ultimo = 0;
  const nuova = () => '1' + (ultimo = Math.max(Date.now(), ultimo + 1)).toString(36) + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');
  const vive = L => L.filter(x => !x.via);
  // I soldi ridati li segna chi li dà, o chi li prende, o tutti e due: il nome viene da quello che c'è scritto, così sui due telefoni è lo stesso e non contano doppio. c'è: la spesa con quel nome su questo telefono
  function nuovaPari(da, a, c, ce) {
    for (let k = 0; ; k++) {
      let h = 0xdeadbeef, j = 0x41c6ce57; for (const l of `${da}>${a}:${c}:${k}`) { const n = l.codePointAt(0); h = Math.imul(h ^ n, 2654435761); j = Math.imul(j ^ n, 1597334677); }
      const id = '1' + ((j >>> 0).toString(36) + (h >>> 0).toString(36)).padStart(12, '0').slice(0, 14), x = ce(id); if (!x || x.via) return { id, r: x ? x.r + 1 : 0 };
    }
  }
  // Una spesa arrivata che forse c'è già, scritta da due persone: stessi soldi, stesso che paga, al massimo un giorno di differenza
  const somiglia = (x, mie) => x.via || x.pari ? undefined : vive(mie).find(y => y.id !== x.id && !y.pari && y.c === x.c && y.da === x.da && Math.abs(Date.parse(y.d) - Date.parse(x.d)) <= 864e5);

  // Quello che si scrive in un campo: «42,50», «42.50», «1.250», «1.250,00». Tre cifre dopo il segno sono migliaia: nessuno paga millesimi. null = non è un importo
  function numero(s) {
    const t = String(s ?? '').replace(/[\s'’€]/g, ''), [, intero, , dopo] = t.match(/^(\d{1,3}(?:([.,])\d{3})(?:\2\d{3})*|\d+)(?:[.,](\d{0,2}))?$/) || [];
    if (!intero) return null;
    const n = +((/^0[.,]/.test(intero) ? intero.replace(',', '.') : intero.replace(/[.,]/g, '')) + (dopo ? '.' + dopo : '')); return n > 0 && n < 1e10 ? Math.round(n * 100) / 100 : null;
  }
  const cifre = (n, dec) => { const [a, b] = n.toFixed(dec).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : ''); };
  const soldi = c => cifre(c / 100, 2) + '\u00a0€', altri = (o, simbolo) => cifre(o, Number.isInteger(o) ? 0 : 2) + '\u00a0' + simbolo;
  const centesimi = (o, cambio) => Math.round(o / cambio * 100);

  // La parte di ognuno, al centesimo. Quelli che avanzano (10 € in tre) toccano a turno, a seconda della spesa, ma sempre agli stessi su ogni telefono
  function parti(x) {
    const P = [...x.per].sort(), n = P.length, base = Math.floor(x.c / n), resto = x.c - base * n, primo = [...x.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % n;
    return P.map((p, i) => [p, base + ((i - primo + n) % n < resto ? 1 : 0)]);
  }
  // di: per ognuno quanto ha pagato, la sua parte, e il saldo (più di zero: deve avere). tot: quanto si è speso, senza i soldi ridati
  function conti(L) {
    const di = {}, chi = k => di[k] = di[k] || { pagato: 0, parte: 0, saldo: 0 }; let tot = 0;
    for (const x of vive(L)) {
      chi(x.da).saldo += x.c; if (!x.pari) { chi(x.da).pagato += x.c; tot += x.c; }
      for (const [p, c] of parti(x)) { chi(p).saldo -= c; if (!x.pari) chi(p).parte += c; }
    }
    return { tot, di };
  }
  // Chi dà quanto a chi, con pochi passaggi: [da, a, centesimi]. Prima chi si pareggia giusto con un altro, poi sempre i due con di più. A parità, in ordine di nome: uguale su tutti i telefoni
  function pareggia(di) {
    const lato = segno => Object.entries(di).map(([k, x]) => ({ k, n: x.saldo * segno })).filter(x => x.n > 0), D = lato(-1), H = lato(1), R = [];
    const ordina = L => L.sort((a, b) => b.n - a.n || (a.k < b.k ? -1 : 1)), passa = (d, h) => { const n = Math.min(d.n, h.n); R.push([d.k, h.k, n]); d.n -= n; h.n -= n; };
    ordina(D); ordina(H); for (const d of D) { const h = H.find(h => h.n === d.n && h.n); if (h) passa(d, h); }
    for (;;) { const d = ordina(D)[0], h = ordina(H)[0]; if (!d?.n || !h?.n) return R; passa(d, h); }
  }

  // Quanto resta di una cifra a testa (centesimi), e quanto fa al giorno per i giorni che mancano. Si conta su tutto il viaggio e non a giornate: il noleggio e i letti si pagano spesso in una volta, e una media di due giorni direbbe il falso
  const bilancio = (speso, tetto, giorni) => { const resta = tetto - speso; return { resta, alGiorno: resta > 0 && giorni > 0 ? Math.floor(resta / giorni) : null }; };

  // ——— unire due telefoni ———
  // Della stessa spesa (o persona) vale quella cambiata più volte. Se sono cambiate tutte e due lo stesso numero di volte si sceglie sempre la stessa, chiunque apra il link di chi
  const dentro = x => x.n != null ? x.n : JSON.stringify([x.c, x.o || 0, x.da, [...(x.per || [])].sort(), x.d, x.t, !!x.pari]);
  const vince = (a, b) => a.r !== b.r ? a.r > b.r : !a.via !== !b.via ? !!a.via : !a.via && dentro(a) > dentro(b);
  // arrivano: quello che c'è di nuovo in loro, con quello che c'era (prima). mancano: quello che loro non hanno ancora
  function novita(mie, loro) {
    const M = new Map(mie.map(x => [x.id, x])), L = new Map(loro.map(x => [x.id, x]));
    return {
      arrivano: loro.filter(x => !M.has(x.id) || vince(x, M.get(x.id))).map(x => ({ x, prima: M.get(x.id), che: x.via ? (M.get(x.id) && !M.get(x.id).via ? 'tolta' : '') : M.get(x.id) && !M.get(x.id).via ? 'cambiata' : 'nuova' })),
      mancano: mie.filter(x => L.has(x.id) ? vince(x, L.get(x.id)) : !x.via)
    };
  }

  // ——— il link ———
  // Righe corte: [[valuta, parte, parti], [[nome, r, via]…], [id, r, centesimi, importo, da, [per], giorno, che cosa, pari]…]. Le persone sono numeri dell'elenco, i giorni si contano dal 2020. Una spesa tolta è [id, r]
  const ZERO = Date.parse('2020-01-01'), PEZZO = 7000;   // byte: con le lettere del link sono meno di 10.000, e una chat li porta interi
  const riga = (x, dove) => x.via ? [x.id, x.r] : [x.id, x.r, x.c, x.o || 0, dove.get(x.da), x.per.map(p => dove.get(p)), Math.round((Date.parse(x.d) - ZERO) / 864e5), x.t, ...(x.pari ? [1] : [])];
  // Un link per ogni pezzo: quasi sempre uno. Se le spese sono tante se ne fanno di più, e si aprono in qualunque ordine
  function pezzi(gruppo, spese, valuta) {
    const dove = new Map(gruppo.map((p, i) => [p.id, i])), G = gruppo.map(p => [p.n, p.r, ...(p.via ? [1] : [])]), peso = x => new TextEncoder().encode(JSON.stringify(x)).length + 1, P = [[]]; let n = peso(G);
    for (const r of [...spese].sort((a, b) => a.id < b.id ? -1 : 1).map(x => riga(x, dove))) { if (n + peso(r) > PEZZO && P[P.length - 1].length) { P.push([]); n = peso(G); } P[P.length - 1].push(r); n += peso(r); }
    return P.map((L, i) => A.impacca([[valuta, i + 1, P.length], G, ...L]));
  }
  // null = nel testo non ci sono spese. rotto = c'erano, ma il link non è intero. Può averlo scritto chiunque: si prende solo quello che ha la forma giusta
  const intero = (n, max, min = 0) => Number.isInteger(n) && n >= min && n <= max;
  function dalLink(testo) {
    const [H, P, ...S] = A.spacchetta(testo, 'spese', 2000) || [null]; if (H === null) return null; if (!H || !P) return { rotto: true };
    const gruppo = P.slice(0, 60).map(x => Array.isArray(x) && typeof x[0] === 'string' && nome(x[0]) && intero(x[1], 1e6) ? { id: chiave(x[0]), n: nome(x[0]), r: x[1], ...(x[2] ? { via: true } : {}) } : null), id = i => intero(i, 59) ? gruppo[i]?.id : undefined;
    const spese = S.map(([k, r, c, o, da, per, g, t, pari]) => {
      if (!/^1[a-z0-9]{8,14}$/.test(k) || !intero(r, 1e6)) return null;
      if (c == null) return { id: k, r, via: true };
      const p = Array.isArray(per) ? [...new Set(per.slice(0, 60).map(id))] : [];
      if (!intero(c, MAX.cent, 1) || !id(da) || !p.length || p.includes(undefined) || !intero(g, 36000)) return null;
      return { id: k, r, c, ...(Number.isFinite(o) && o > 0 && o < 1e10 && /^[A-Z]{3}$/.test(H[0]) ? { o, v: H[0] } : {}), da: id(da), per: p, d: new Date(ZERO + g * 864e5).toISOString().slice(0, 10), t: cosa(t), ...(pari && p.length === 1 && p[0] !== id(da) ? { pari: true } : {}) };
    });
    // Lo stesso nome due volte: vale una volta. Ognuno resta al suo numero, se no le spese cambierebbero persona
    return { parte: intero(H[1], 99, 1) ? H[1] : 1, parti: intero(H[2], 99, 1) ? H[2] : 1, gruppo: gruppo.filter((p, i) => p && gruppo.findIndex(q => q?.id === p.id) === i), spese: spese.filter(Boolean) };
  }

  // ——— le parole, uguali nell'app, nel messaggio e nella pagina di un viaggio che non c'è più (loader.js) ———
  const insieme = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0] || '', ad = n => (/^[aàáâåä]/i.test(n) ? 'ad ' : 'a ') + n;
  // io: chi usa questo telefono. Nei messaggi non c'è: lì tutti hanno il loro nome
  const daDare = ([a, b, c], n, io) => a === io ? `Tu dai ${soldi(c)} ${ad(n(b))}` : b === io ? `${n(a)} ti dà ${soldi(c)}` : `${n(a)} dà ${soldi(c)} ${ad(n(b))}`;
  const ridati = (x, n, io) => { const b = x.per[0]; return x.da === io ? `Hai ridato soldi ${ad(n(b))}` : b === io ? `${n(x.da)} ti ha ridato soldi` : `${n(x.da)} ha ridato soldi ${ad(n(b))}`; };
  const chiPaga = (x, n, io, tutti = []) => `${x.da === io ? 'Hai pagato tu' : 'Ha pagato ' + n(x.da)}, ${tutti.length > 1 && x.per.length === tutti.length && tutti.every(p => x.per.includes(p)) ? tutti.length === 2 ? 'per tutti e due' : 'per tutti' : 'per ' + insieme(x.per.map(p => p === io ? 'te' : n(p)))}`;

  const api = { MAX, nome, cosa, chiave, nuova, nuovaPari, somiglia, vive, numero, soldi, altri, centesimi, parti, conti, pareggia, bilancio, novita, pezzi, dalLink, insieme, ad, daDare, ridati, chiPaga };
  if (typeof module === 'object') module.exports = api; else root.Spese = api;
})(typeof window === 'object' ? window : globalThis);
