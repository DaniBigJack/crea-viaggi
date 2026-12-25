// Su misura: cambiare una o due tappe di un percorso con altri luoghi del catalogo, senza inventare niente. Solo calcoli: niente pagina, niente rete.
// opzioni() elenca i cambi che rispettano le regole; scegli() ne prende uno o due in base a cosa piace; applica() li mette nel percorso e li ricontrolla.
// L'AI (cartella servizio/, spenta) non scrive niente: indica solo quali cambi dell'elenco preferisce, quindi non può uscire dalle regole.
(function (root) {
  const A = typeof module === 'object' ? require('./abbina.js') : root.Abbina;
  const C = () => typeof module === 'object' ? require('./componi.js') : root.Componi;   // anche componi.js usa questo file: si prende solo quando serve

  const MASSIMI = 2;
  // Quanto il luogo nuovo può differire da quello che sostituisce: così gli orari del giorno restano quasi gli stessi
  const PIU_GUIDA_H = .5, PIU_TRATTO_MIN = 20, PIU_DURATA_H = .5, PIU_EURO = 15;
  // Che cosa piace a chi viaggia: un tocco, niente da scrivere. Le categorie sono quelle del catalogo
  const GUSTI = {
    natura: ['Natura e panorami', ['natura', 'cascata', 'lago', 'vulcano', 'panorama', 'ghiacciaio', 'canyon', 'gola', 'grotta', 'terme', 'geotermia', 'montagna', 'scogliera', 'neve', 'cenote', 'oasi', 'fiordo', 'fiume', 'sorgente', 'passo', 'deserto', 'giardino', 'battello']],
    mare: ['Mare e spiagge', ['mare', 'spiaggia', 'costa', 'faro']],
    paesi: ['Città e paesi', ['citta', 'villaggio', 'mercato']],
    storia: ['Storia e musei', ['storia', 'maya', 'tempio', 'castello', 'kasbah', 'palazzo', 'museo', 'arte', 'sami']],
    cammini: ['Camminate', ['cammino', 'trekking', 'escursione']],
    animali: ['Animali', ['animali', 'fauna']]
  };
  // Un luogo della sera non va di giorno, e al contrario
  const SERA = /tramonto|\bsera\b|notte|notturn|\balba\b|\bluci\b|aurora|stelle/;
  // Si cambia solo una tappa di giorno: l'ora resta quella, e il luogo nuovo deve essere ancora aperto
  const DALLE = '08:30', ALLE = '16:00';
  // Se il titolo del giorno parla di quel genere di luogo, lo si può cambiare solo con un altro dello stesso genere
  const TEMI = { cascata: /cascat/, spiaggia: /spiagg/, mare: /\bmar[ei]\b|\bcost[ae]\b/, tempio: /templ|tempi[oi]/, castello: /castell/, lago: /\b(lago|laghi)\b/, vulcano: /vulcan/, ghiacciaio: /ghiacci/, canyon: /canyon|\bgol[ae]\b/, terme: /\bterm[ae]\b/, grotta: /grott/, maya: /\bmaya\b/, animali: /balen|animal|foch|pinguin|delfin/, villaggio: /villagg|\bpaes[ei]\b/, citta: /\bcitta\b/ };

  const piano = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // Parole che da sole non dicono quale luogo è
  const COMUNI = new Set('cascata cascate spiaggia spiagge monte monti lago laghi canyon parco citta centro vecchia vecchio grotta grotte isola isole valle gole museo tempio castello porto strada giro punta capo nazionale sentiero villaggio paese terme fiume ponte chiesa'.split(' '));
  const parole = s => piano(s).split(/[^a-z0-9]+/).filter(w => w.length > 3 && !COMUNI.has(w));
  // I testi sono scritti per il percorso com'è: se nominano il luogo, toglierlo li farebbe mentire
  const nominato = (route, b) => { const t = new Set(parole([route.name, route.text, ...route.days.flatMap(d => [d.title, d.plan_b])].join(' '))); return parole(b.name).some(w => t.has(w)); };

  const nelPercorso = route => new Set([route, ...(route.variants || [])].flatMap(x => x.days || []).flatMap(d => (d.stops || []).map(s => s.block)).filter(Boolean));
  const conProgramma = (days, D) => days.map(d => ({ ...d, programma: d.stops.map(s => s.link ? { l: D.links[s.link], back: !!s.back, new_car: !!s.new_car } : { b: D.blocks[s.block] }) }));
  // La guida ricalcolata dai tempi, senza le ore scritte nel catalogo: serve a confrontare prima e dopo
  const guida = (route, D, tempi, limiti) => C().guida(conProgramma(route.days.map(d => ({ ...d, drive_h: undefined })), D), route, D, tempi, limiti.local_min);

  // I tratti di un giorno: dal letto di ieri, di tappa in tappa, al letto di stasera
  function tratti(route, i, tempi) {
    const n = z => tempi.points.indexOf(z);
    const L = [route.days[i - 1]?.base || route.airport, ...route.days[i].stops.map(s => s.block), route.days[i].base || route.airport_out || route.airport];
    return L.slice(1).map((z, j) => L[j] === z ? 0 : tempi.min[n(L[j])]?.[n(z)] ?? null);
  }

  // Un giorno in cui si può toccare qualcosa: non il primo né l'ultimo (i voli), senza treni o traghetti, senza avvisi scritti su quelle tappe
  const libero = (route, i) => i > 0 && i < route.days.length - 1 && route.days[i].stops.length > 0 && route.days[i].stops.every(s => s.block) && !route.days[i].plan_b && !route.days[i].over_limit;

  // Il luogo nuovo è di quelli che si possono mettere senza cambiare niente altro: niente prenotazioni, chiusure, meteo o mezzi speciali
  function adatto(route, r, via, b) {
    return b.months.includes(r.mese) && b.difficulty <= Math.min(r.fatica, Math.max(via.difficulty, route.difficulty))
      && !b.optional && !b.weather && !b.closed_days && !b.closed_dates && !b.book_ahead && !b.guide && !b.book_days_before && !b.book_opens_days && !b.pickup
      && (!b.vehicle || b.vehicle === route.vehicle)
      && (b.level === 'visited' || via.level !== 'visited')   // un posto visitato da Daniele non lascia il posto a uno letto solo nelle fonti
      && b.duration_h <= via.duration_h + PIU_DURATA_H
      && typeof b.cost_eur === 'number' && b.cost_eur <= (via.cost_eur || 0) + PIU_EURO;
  }

  // Il percorso con quel cambio, se il giorno e il viaggio reggono ancora; se no null
  function cambia(route, D, r, tempi, regole, i, via, nuovo) {
    const d = route.days[i], k = d.stops.findIndex(s => s.block === via), L = regole.limits;
    if (k < 0 || !libero(route, i)) return null;
    const stops = d.stops.map((s, j) => j === k ? { ...s, block: nuovo } : s);
    const con = giorno => ({ ...route, days: route.days.map((x, j) => j === i ? giorno : x) });
    let dopo = con({ ...d, stops });
    const prima = tratti(route, i, tempi), poi = tratti(dopo, i, tempi);
    if ([k, k + 1].some(j => prima[j] == null || poi[j] == null || poi[j] > prima[j] + PIU_TRATTO_MIN)) return null;
    const g0 = guida(route, D, tempi, L)[i], g = guida(dopo, D, tempi, L)[i];
    if (g.modo === 'public') { if ([poi[k], poi[k + 1]].some(m => m > L.local_min)) return null; }
    else if ([poi[k], poi[k + 1]].some(m => m > L.drive_h_leg * 60) || g.h > g0.h + PIU_GUIDA_H) return null;
    // Le ore scritte nel catalogo restano, più quelle che il cambio aggiunge
    const ore = d.drive_h == null ? g.h : +(d.drive_h + Math.max(0, g.h - g0.h)).toFixed(2);
    if (g.modo !== 'public' && ore > L.drive_h_day) return null;
    if (stops.reduce((s, x) => s + D.blocks[x.block].duration_h, ore) > L.day_h) return null;
    if (d.drive_h != null) dopo = con({ ...d, stops, drive_h: ore });
    const a = A.valuta(route, D, r, regole.matching), b = A.valuta(dopo, D, r, regole.matching);
    return a && b && b.tolte.length <= a.tolte.length && b.punti >= a.punti ? dopo : null;
  }

  // r: le sei risposte, con il mese vero. Restituisce [{ id, giorno (da 0), via, metti }]
  function opzioni(route, D, r, tempi, regole) {
    if (!A.valuta(route, D, r, regole.matching)) return [];
    const dentro = nelPercorso(route), L = [];
    route.days.forEach((d, i) => {
      if (!libero(route, i)) return;
      const letti = [d.base, route.days[i - 1].base].filter(Boolean), titolo = piano(d.title);
      for (const s of d.stops) {
        const via = D.blocks[s.block];
        if (!s.at || s.at < DALLE || s.at > ALLE || SERA.test(piano(via.name))) continue;
        // Restano: le facoltative, la foto di copertina, le cose da prenotare e quelle che i testi nominano
        if (via.optional || via.photo === route.photo || via.book_ahead || via.guide || nominato(route, via)) continue;
        for (const b of Object.values(D.blocks)) {
          if (dentro.has(b.id) || !letti.includes(b.base) || !adatto(route, r, via, b) || SERA.test(piano(b.name))) continue;
          if (TEMI[via.category]?.test(titolo) && b.category !== via.category) continue;
          if (cambia(route, D, r, tempi, regole, i, via.id, b.id)) L.push({ id: `g${i + 1}-${via.id}-${b.id}`, giorno: i, via: via.id, metti: b.id });
        }
      }
    });
    return L;
  }

  const piace = (voglio, D, id) => [...voglio].some(g => GUSTI[g]?.[1].includes(D.blocks[id].category));
  // Il cambio porta un luogo che piace al posto di uno che non è fra quelli che piacciono
  const meglio = (o, D, voglio) => piace(voglio, D, o.metti) && !piace(voglio, D, o.via);
  // I gusti per cui c'è almeno un cambio: gli altri bottoni non si mostrano
  const gusti = (L, D) => Object.keys(GUSTI).filter(g => L.some(o => meglio(o, D, [g])));

  // La scelta senza AI: i primi cambi che portano qualcosa che piace, in giorni diversi
  function scegli(L, D, voglio) {
    const scelti = [];
    for (const o of L) if (scelti.length < MASSIMI && meglio(o, D, voglio) && !scelti.some(x => x.giorno === o.giorno || x.via === o.via || x.metti === o.metti)) scelti.push(o);
    return scelti.map(o => o.id);
  }

  // Applica al massimo MASSIMI cambi fra quelli dati, uno alla volta, ricontrollando ognuno insieme a quelli già fatti.
  // Ciò che non è fra le opzioni si ignora: una risposta sbagliata dell'AI, o un link modificato a mano, non fanno danni.
  function applica(route, D, r, tempi, regole, ids) {
    const fatte = [];
    let ora = route;
    const tutte = Array.isArray(ids) && ids.length ? opzioni(route, D, r, tempi, regole) : [];
    for (const id of ids || []) {
      if (fatte.length >= MASSIMI) break;
      const o = tutte.find(x => x.id === id);
      if (!o || fatte.some(f => f.giorno === o.giorno || f.via === o.via || f.metti === o.metti)) continue;
      const dopo = cambia(ora, D, r, tempi, regole, o.giorno, o.via, o.metti);
      if (dopo) { ora = dopo; fatte.push(o); }
    }
    return { route: ora, fatte };
  }

  // Il percorso di un viaggio creato, con i cambi salvati ("id~id"). Se il catalogo è cambiato e un cambio non regge più, quella tappa torna com'era
  const scambiato = (route, D, v, tempi, regole) => v.scambi ? applica(route, D, v.r, tempi, regole, v.scambi.split('~')).route : route;

  const api = { GUSTI, MASSIMI, opzioni, gusti, scegli, applica, scambiato };
  if (typeof module === 'object') module.exports = api; else root.Scambi = api;
})(this);
