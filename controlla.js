// Un percorso si può fare davvero? Le stesse prove che il catalogo passa prima di andare online (Test-Route e Move-To in strumenti/valida.ps1), ma nell'app:
// servono ai viaggi cambiati da chi viaggia (modifiche.js), che nel catalogo non ci sono. Solo calcoli: niente pagina, niente rete.
// Se cambia una regola lì va cambiata anche qui: strumenti/prova-modifiche.js controlla che ogni percorso online passi, e che quelli rotti apposta no.
(function (root) {
  const V = () => typeof module === 'object' ? require('./voli.js') : root.Voli;   // si carica dopo questo file
  const min = s => { const m = /^(\d\d):(\d\d)$/.exec(s || ''); return m ? m[1] * 60 + +m[2] : null; };
  const AUTO = ['car', '4x4'], modo = (d, route) => d.vehicle || route.vehicle;

  // mesi: quelli in cui il viaggio deve andare bene. limiti: "limits" in regole.json
  // Restituisce { errori: [{ g: giorno da 0, che: il codice dell'errore, cosa }], giorni: [{ guida: ore al volante, corse: ore su treni e barche, visite: ore di visita, modo }] }
  function controlla(route, D, tempi, limiti, mesi) {
    const n = controlla.indici.get(tempi) || new Map(tempi.points.map((p, i) => [p, i])); controlla.indici.set(tempi, n);
    const T = (a, z) => tempi.min[n.get(a)]?.[n.get(z)] ?? null, errori = [], usati = new Set(), ultimo = route.days.length - 1;
    let pos = route.airport, auto = null, prima = null;   // auto: dove è rimasta, se si è saliti su un treno o un traghetto
    if (route.days.length < limiti.days_min || route.days.length > limiti.days_max) errori.push({ g: 0, che: 'durata' });
    const giorni = route.days.map((d, g) => {
      const m = modo(d, route), male = (che, cosa) => { errori.push({ g, che, ...(cosa ? { cosa } : {}) }); };
      if (m !== prima) auto = null; prima = m;
      let minuti = 0, noto = true, corse = 0, visite = 0, luoghi = 0, meteo = false, notte = false, ora = null;
      const vai = z => {
        const a = pos; pos = z; if (a === z) return;
        if ([[a, z], [z, a]].some(([b, base]) => D.blocks[b]?.pickup && D.blocks[b].base === base)) return;   // porta chi organizza
        if (auto) { const x = auto === a ? 0 : T(a, auto); if (x != null && x <= limiti.local_min) auto = null; }
        const x = T(a, z);
        if (m === 'public' || auto) { if (x == null || x > limiti.local_min) male('strada', z); return; }
        if (x == null) noto = false; else minuti += x;
      };
      d.stops.forEach((s, k) => {
        const at = min(s.at);
        if (at != null) { if (ora != null && at <= ora) male('ore'); ora = at; }
        if (s.link) {
          const l = D.links[s.link]; if (!l) return male('manca', s.link);
          if (s.back && !l.both_ways) male('verso', l.id);
          if (mesi.some(x => !l.months.includes(x))) male('mese', l.id);
          if (l.weather) meteo = true;
          vai(s.back ? l.to : l.from);
          if (s.new_car) auto = null; else if (AUTO.includes(m) && !l.takes_car && !auto) auto = s.back ? l.to : l.from;
          pos = s.back ? l.from : l.to;
          if (l.overnight) { notte = true; if (k < d.stops.length - 1) male('notte', l.id); } else corse += l.hours || 0;
          return;
        }
        const b = D.blocks[s.block]; if (!b) return male('manca', s.block);
        luoghi++; visite += b.duration_h || 0; if (b.weather) meteo = true;
        if (at != null && Array.isArray(b.open) && (at < min(b.open[0]) || at > min(b.open[1]))) male('chiuso', b.id);
        if (usati.has(b.id)) male('doppio', b.id); usati.add(b.id);
        if (!b.optional && mesi.some(x => !b.months.includes(x))) male('mese', b.id);
        if (b.vehicle && !['4x4', 'guided'].includes(m) && !b.pickup) male('mezzo', b.id);
        vai(b.id);
      });
      // Chi va per il tramonto (open: "sunset") ci deve poter essere al tramonto: non prima di un'altra visita del pomeriggio
      if (d.stops.some(s => D.blocks[s.block]?.open === 'sunset')) { const P = d.stops.map(s => ({ b: D.blocks[s.block], l: D.links[s.link], at: s.at })); for (const id of new Set(mesi.flatMap(x => ['01', '15', '28'].flatMap(g => V().contro(P, `2027-${String(x).padStart(2, '0')}-${g}`, D))))) male('tramonto', id); }
      if (!luoghi && !d.kind) male('vuoto');
      if (meteo && !d.plan_b) male('pianoB');
      if (d.base) { if (g === ultimo || notte || !D.bases[d.base]) male('letto', d.base); else vai(d.base); }
      else if (g === ultimo) { if (notte) male('letto'); else vai(route.airport_out || route.airport); }
      else if (!notte) male('letto');
      if (!noto && d.drive_h == null) male('guida');
      const guida = m === 'public' && d.drive_h == null ? 0 : Math.max(Math.round(minuti / 6) / 10, d.drive_h || 0);
      if (!d.over_limit) {
        if (guida > limiti.drive_h_day) male('guida');
        if (corse && guida + corse > limiti.travel_h_day) male('viaggio');
        if (guida + corse + visite > limiti.day_h) male('giornata');
      }
      return { guida: m === 'public' ? 0 : guida, corse, visite, modo: m };
    });
    return { errori, giorni };
  }
  controlla.indici = new WeakMap();   // i posti di tempi.json con il loro numero: si preparano una volta per destinazione

  const api = { controlla, min, modo };
  if (typeof module === 'object') module.exports = api; else root.Controlla = api;
})(this);
