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
  // Di che cosa può parlare un testo senza fare il nome del luogo («la torre», «i villaggi», «la barca»).
  // Si cerca nel testo del giorno e nella scheda del luogo (categoria, nome, descrizione): se c'è in tutti e due, parlano di lui
  const COSE = [/spiagg/, /\bmare\b|\bcost[ae]\b|\bbarc|\bbattell|\bnav[ei]\b|crocier|traghett|\bkayak/, /villagg|\bpaes[ei]\b|\bborg[oh]/, /\bcitta\b/, /muse[oi]|acquari/, /chies[ae]|cattedral|basilic/,
    /\btempl|\btempi[oi]\b|santuari/, /castell|palazz/, /\btorr[ei]\b/, /\bpont[ei]\b/, /cascat/, /\b(lago|laghi)\b/, /fiord/, /ghiacciai/, /vulcan|crater/, /giardin|\bparc[oh]/, /\bbosc|forest|giungl/,
    /sentier|cammin|passeggiat|\bsalit[ae]\b|escursion|trekk/, /funivi|telefer|skylift|cabinovi|seggiovi/, /\bcim[ae]\b|\bvett[ae]\b|belveder|panoram/, /mercat|\bsouk/, /\bport[oi]\b/,
    /pinguin|balen|delfin|\bfoch|animal/, /\bterm[ae]\b/, /grott/, /canyon|\bgol[ae]\b/, /cenot/, /desert|\bdun[ae]\b/, /\bisol[ae]\b/, /rorbu/, /vichingh/, /\bstud[ij]/, /finisce la strada|fine della strada/];
  // Parole che da sole non dicono quale luogo è
  const COMUNI = new Set('cascata cascate spiaggia spiagge monte monti lago laghi canyon parco citta centro vecchia vecchio grotta grotte isola isole valle gole museo tempio castello porto strada giro punta capo nazionale sentiero villaggio paese terme fiume ponte chiesa'.split(' '));
  const parole = s => piano(s).split(/[^a-z0-9]+/).filter(w => w.length > 3 && !COMUNI.has(w));
  // Il testo fa il nome del luogo: una parola del nome, o il nome intero prima della virgola (così si trova anche «Å»)
  // altri: i luoghi di cui quel testo parla di sicuro. Una parola che è anche nel loro nome («la cattedrale») è loro
  function nomina(testo, b, altri = []) {
    const t = new Set(parole(testo)), loro = new Set(altri.flatMap(x => radici(x.name)));
    if (parole(b.name).some(w => t.has(w) && !radici(w).some(r => loro.has(r)))) return true;
    const nome = b.name.split(/[,:(]/)[0].trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|[^\\p{L}])' + nome + '($|[^\\p{L}])', 'u').test(testo || '');
  }
  const scheda = b => piano([b.category, b.name, b.text].join(' '));
  // Le cose di cui il testo parla e che quel luogo è o ha
  const parlaDi = (testo, b) => { const t = piano(testo), s = scheda(b); return COSE.filter(c => c.test(t) && c.test(s)); };
  // Parole di un titolo che non dicono di quale luogo parla, e le altre senza l'ultima lettera (pietra e pietre)
  const VUOTE = new Set('che con del dal tra per poi una uno gli sul nel dei dove come piu ancora delle della dell dalla dallo alla allo alle agli nell nella all degl dentro chi fino verso vicino giorno giornata ritorno prima primo dopo ultimo mezza tutto altro solo anche quasi sera mattina notte'.split(' '));
  const radici = s => piano(s).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !VUOTE.has(w)).map(w => w.length > 4 ? w.slice(0, -1) : w);
  // I testi sono scritti per il percorso com'è: se nominano il luogo, toglierlo li farebbe mentire
  const nominato = (route, b) => nomina([route.name, route.text, ...route.days.flatMap(d => [d.title, d.plan_b])].join(' '), b);
  // Le tappe a cui il piano B serve restano. Si capisce dalle parole: se il giorno ha una tappa sola, è di quella che parla
  const servePianoB = (d, b) => !!d.plan_b && (d.stops.length === 1 || nomina(d.plan_b, b) || parlaDi(d.plan_b, b).length > 0);

  // I tempi di tempi.json sono minuti di guida: un luogo vicino può non avere autobus. Senza auto si offre solo un luogo che il catalogo dice
  // raggiungibile (car_free), o che un percorso senza auto visita già, senza corse, dormendo nel paese di quel luogo
  function senzaAuto(D) {
    const visti = new Set();
    for (const r of D.routes || []) if (r.vehicle === 'public') for (const x of [r, ...(r.variants || [])]) (x.days || []).forEach((d, i) => {
      if ((d.vehicle || r.vehicle) !== 'public' || (d.stops || []).some(s => s.link)) return;
      for (const s of d.stops || []) if ([d.base, x.days[i - 1]?.base].includes(D.blocks[s.block].base)) visti.add(s.block);
    });
    return b => b.car_free ?? visti.has(b.id);
  }

  const nelPercorso = route => new Set([route, ...(route.variants || [])].flatMap(x => x.days || []).flatMap(d => (d.stops || []).map(s => s.block)).filter(Boolean));
  const conProgramma = (days, D) => days.map(d => ({ ...d, programma: d.stops.map(s => s.link ? { l: D.links[s.link], back: !!s.back, new_car: !!s.new_car } : { b: D.blocks[s.block] }) }));
  // La guida ricalcolata dai tempi, senza le ore scritte nel catalogo: serve a confrontare prima e dopo
  const guida = (route, D, tempi, limiti) => C().guida(conProgramma(route.days.map(d => ({ ...d, drive_h: undefined })), D), route, D, tempi, limiti.local_min);

  // Un luogo della sera: lo dice il nome, o si vede solo con il buio o al tramonto. Il luogo nuovo prende l'ora di quello che esce: a quell'ora deve essere aperto
  const diSera = b => b.open === 'dark' || b.open === 'sunset' || SERA.test(piano(b.name)), aperto = (b, at) => !Array.isArray(b.open) || at >= b.open[0] && at <= b.open[1];

  // I tratti di un giorno: dal letto di ieri, di tappa in tappa, al letto di stasera
  function tratti(route, i, tempi) {
    const n = z => tempi.points.indexOf(z);
    const L = [route.days[i - 1]?.base || route.airport, ...route.days[i].stops.map(s => s.block), route.days[i].base || route.airport_out || route.airport];
    return L.slice(1).map((z, j) => L[j] === z ? 0 : tempi.min[n(L[j])]?.[n(z)] ?? null);
  }

  // Un giorno in cui si può toccare qualcosa: non il primo né l'ultimo (i voli), senza treni o traghetti, senza giorni oltre i limiti
  const libero = (route, i) => i > 0 && i < route.days.length - 1 && !!route.days[i - 1].base && route.days[i].stops.length > 0 && route.days[i].stops.every(s => s.block) && !route.days[i].over_limit;

  // Il luogo nuovo è di quelli che si possono mettere senza cambiare niente altro: niente prenotazioni, chiusure, meteo o mezzi speciali
  function adatto(route, r, via, b) {
    return b.months.includes(r.mese) && b.difficulty <= Math.min(r.fatica, Math.max(via.difficulty, route.difficulty))
      && !b.optional && !b.weather && !b.closed_days && !b.closed_dates && !b.book_ahead && !b.guide && !b.book_days_before && !b.book_opens_days && !b.pickup
      && (!b.vehicle || b.vehicle === route.vehicle)
      && (b.level === 'visited' || via.level !== 'visited')   // un posto visitato da Daniele non lascia il posto a uno letto solo nelle fonti
      && b.duration_h <= via.duration_h + PIU_DURATA_H
      && typeof b.cost_eur === 'number' && b.cost_eur <= (via.cost_eur || 0) + PIU_EURO;
  }

  // Quel giorno non si ha l'auto: il viaggio è senza, o è rimasta a una stazione o a un porto
  const senzaMacchina = g => g.modo === 'public' || g.lasciata;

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
    if (senzaMacchina(g)) { if ([poi[k], poi[k + 1]].some(m => m > L.local_min)) return null; }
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
    const dentro = nelPercorso(route), aPiedi = senzaAuto(D), G = guida(route, D, tempi, regole.limits), L = [];
    route.days.forEach((d, i) => {
      if (!libero(route, i)) return;
      // swappable, nel catalogo: le tappe di quel giorno che si possono cambiare senza rendere falsi titolo e piano B. Se c'è, non si indovina dalle parole
      const letti = [d.base, route.days[i - 1].base].filter(Boolean), titolo = piano(d.title), senza = senzaMacchina(G[i]), scritte = d.swappable;
      for (const s of d.stops) {
        const via = D.blocks[s.block];
        if (!s.at || s.at < DALLE || s.at > ALLE || diSera(via)) continue;
        // Restano: le facoltative, la foto di copertina, le cose da prenotare, quelle che i testi nominano, quelle col tempo e quelle del piano B
        if (via.optional || via.photo === route.photo || via.book_ahead || via.guide || via.weather || nominato(route, via)) continue;
        if (scritte ? !scritte.includes(via.id) : servePianoB(d, via)) continue;
        // Il titolo del giorno descrive i luoghi senza nominarli («la torre», «le sfere di pietra»): quello nuovo deve avere le stesse cose
        const diVia = new Set(radici(scheda(via)));
        const delTitolo = scritte ? [] : parlaDi(d.title, via), paroleTitolo = scritte ? [] : radici(d.title).filter(w => diVia.has(w));
        for (const b of Object.values(D.blocks)) {
          if (dentro.has(b.id) || !letti.includes(b.base) || !adatto(route, r, via, b) || diSera(b) || !aperto(b, s.at)) continue;
          if (TEMI[via.category]?.test(titolo) && b.category !== via.category) continue;
          if (delTitolo.some(c => !c.test(scheda(b))) || (senza && !aPiedi(b)) || (d.plan_b && nomina(d.plan_b, b))) continue;
          if (paroleTitolo.length && paroleTitolo.some(w => !radici(scheda(b)).includes(w))) continue;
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

  // Dopo scambiato: le prove sui testi e sui luoghi, che usa anche modifiche.js
  const api = { GUSTI, MASSIMI, nomina, opzioni, gusti, scegli, applica, scambiato, piano, radici, scheda, parlaDi, servePianoB, senzaAuto, diSera };
  if (typeof module === 'object') module.exports = api; else root.Scambi = api;
})(this);
