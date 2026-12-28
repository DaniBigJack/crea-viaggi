// Quanto costa al giorno, a persona: auto, strada, letti, cibo e biglietti, secondo il mese e quanti si è. Solo calcoli: niente pagina, niente rete.
// I prezzi stanno nel catalogo, i numeri nostri in catalogo/regole.json ("matching.costs"). Se manca una parte non si indovina: il risultato è null, "da calcolare".
(function (root) {
  const AUTO = ['car', '4x4'];
  const due = n => Array.isArray(n) ? n : [n, n];   // un prezzo solo vale tutto l'anno, due sono [mesi normali, mesi cari]
  const somma = L => L.reduce((s, x) => s + x, 0);
  const tondo = (n, a) => Math.round(n / a) * a;

  // Quello che del percorso serve al conto. Nel sommario lo scrive build.ps1, nel catalogo intero Componi.prezza(): deve venire uguale.
  // bed: una camera per tutte le notti, [mesi normali, mesi cari], e bed_at il controllo più vecchio. Mancano se manca il prezzo di una notte
  // min: i minuti al volante, che al conto non servono ma dicono quanto si guida (abbina.js)
  function scheda(route, D, km, min) {
    const auto = route.days.map(d => AUTO.includes(d.vehicle || route.vehicle)), notti = route.days.filter(d => d.base).map(d => D.dest.bases.find(b => b.id === d.base)?.bed || D.dest.prices?.bed);
    return {
      km: Math.round(km), ...(min == null ? {} : { min: Math.round(min) }), car_days: auto.includes(true) ? auto.lastIndexOf(true) - auto.indexOf(true) + 1 : 0,
      ...(notti.every(Boolean) && notti.length ? { bed: [0, 1].map(i => somma(notti.map(n => due(n.eur)[i]))), bed_at: notti.map(n => n.checked_at).sort()[0] } : {}),
      ...(route.car_extra ? { extra: route.car_extra.eur } : {})
    };
  }

  // Quante auto e di che tipo: fino a big_from - 1 persone una piccola, poi una grande, al massimo car_max persone per auto
  function auto(route, persone, K) {
    const quante = Math.ceil(persone / K.car_max), tipo = route.vehicle === '4x4' ? '4x4' : Math.ceil(persone / quante) >= K.big_from ? 'big' : 'car';
    return { quante, tipo };
  }

  // biglietti: ingressi, treni e traghetti di tutto il viaggio, a persona.
  // Restituisce { persone, alta, giorno, persona, tutti, parti, data }: giorno è già arrotondato (esatto no), parti sono euro al giorno a persona
  function calcola(route, D, { mese, persone, biglietti }, K) {
    const P = D.dest.prices, c = route.cost, n = route.days.length;
    if (!K || !P || !c?.bed || !P.food || route.vehicle === 'guided') return null;
    const alta = P.high.includes(mese), eur = x => due(x.eur)[alta ? 1 : 0], date = [P.food.checked_at, c.bed_at];
    let noleggio = 0, strada = 0;
    if (c.car_days) {
      const { quante, tipo } = auto(route, persone, K), p = P[{ car: 'car', big: 'car_big', '4x4': 'car_4x4' }[tipo]];
      if (!p || !P.fuel || c.extra == null) return null;
      noleggio = eur(p) * c.car_days * quante / persone;
      strada = (c.km / 100 * K.l_100km[tipo] * eur(P.fuel) + c.extra) * quante / persone;
      date.push(p.checked_at, P.fuel.checked_at);
    } else if (!P.local) return null;   // senza auto: gli spostamenti di ogni giorno
    else { strada = eur(P.local) * n; date.push(P.local.checked_at); }
    // Una camera ogni due: chi è dispari dorme da solo, e il costo si divide tra tutti
    const letti = c.bed[alta ? 1 : 0] * Math.ceil(persone / 2) / persone, totale = noleggio + strada + letti + eur(P.food) * n + biglietti;
    const parti = Object.fromEntries(Object.entries({ noleggio, strada, letti, cibo: eur(P.food) * n, biglietti }).map(([k, x]) => [k, Math.round(x / n)]));
    // Il totale è il giorno per i giorni, tutti e due come si leggono: 65 per 8 fa 520, e chi fa il conto lo ritrova
    const giorno = tondo(totale / n, K.round);
    return { persone, alta, giorno, esatto: totale / n, persona: giorno * n, tutti: giorno * n * persone, parti, data: date.sort()[0] };
  }

  const api = { scheda, auto, calcola };
  if (typeof module === 'object') module.exports = api; else root.Costi = api;
})(this);
