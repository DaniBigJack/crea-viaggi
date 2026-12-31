// Da un percorso del catalogo e una data di partenza al viaggio completo, nel formato di app.js (window.TRIP). Senza AI e senza rete.
// Non inventa niente: ogni luogo, prezzo, orario e numero arriva dal catalogo; quello che manca diventa "Da verificare".
(function (root) {
  const A = typeof module === 'object' ? require('./abbina.js') : root.Abbina, O = typeof module === 'object' ? require('./voli.js') : root.Voli, Costi = typeof module === 'object' ? require('./costi.js') : root.Costi, Fonti = typeof module === 'object' ? require('./fonti.js') : root.Fonti;
  const piu = (s, n) => new Date(Date.parse(s + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const mese = s => Number(s.slice(5, 7));
  const data = (s, o = { day: 'numeric', month: 'long' }) => new Date(s + 'T00:00Z').toLocaleDateString('it-IT', { ...o, timeZone: 'UTC' });
  // "il 12 giugno", ma "l'8 giugno" e "dall'11 giugno"
  const con = (prep, s, o) => { const t = data(s, o).replace(/^1 /, '1° '); return /^(8|11)\b/.test(t) ? { il: 'l\'', al: 'all\'', dal: 'dall\'' }[prep] + t : prep + ' ' + t; };
  const Maiu = s => s[0].toUpperCase() + s.slice(1);
  const ore = h => { const m = Math.round(h * 60), o = Math.floor(m / 60), r = m % 60; return [o && o + ' h', r && r + ' min'].filter(Boolean).join(' '); };
  // I centesimi sono due o nessuno: "4,80 €", non "4,8 €"
  const euro = n => n.toLocaleString('it-IT', { useGrouping: 'always', minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';   // sempre il punto delle migliaia: da solo Chrome scrive 2640 e Safari 2.640
  const num = n => n.toLocaleString('it-IT', { useGrouping: 'always' });
  const punto = s => /[.!?]$/.test(s) ? s : s + '.';
  const FATICA = ['Facilissima', 'Facile', 'Media', 'Impegnativa', 'Molto impegnativa'];
  const AUTO = ['car', '4x4'];

  // Il mese decide cosa è aperto e sicuro: vale per ogni giorno, anche se il viaggio passa al mese dopo.
  // Restituisce null se la data va bene, altrimenti il motivo, da far leggere.
  function problema(route, D, r, start, R) {
    const a = A.adatta(route, D, { ...r, mese: mese(start) }, R);
    if (!route.months.includes(mese(start)) || !a) return `${Maiu(A.aMese(mese(start)))} questo viaggio non si può fare.`;
    for (const [i, d] of a.days.entries()) {
      const g = piu(start, i), m = mese(g);
      if (!route.months.includes(m)) return `Il viaggio finirebbe ${A.aMese(m)}, quando non si può fare.`;
      const x = d.programma.find(x => !(x.b || x.l).months.includes(m));
      if (x) return `${Maiu(con('il', g))} ${x.b ? `"${x.b.name}" non è disponibile` : `non c'è: ${A.nomePassaggio(D, x)}`}.`;
    }
    return null;
  }
  // I giorni buoni per partire nel mese scelto: quest'anno o, se è passato, il prossimo. Se il mese è quello di oggi ci sono tutti e due: pochi partono tra una settimana
  function partenze(route, D, r, oggi, R) {
    const L = [];
    for (const anno of [Number(oggi.slice(0, 4)), Number(oggi.slice(0, 4)) + 1]) {
      const primo = `${anno}-${String(r.mese).padStart(2, '0')}-01`;
      for (let g = primo; mese(g) === r.mese; g = piu(g, 1)) if (g > oggi && !problema(route, D, r, g, R)) L.push(g);
      if (L.length && r.mese !== mese(oggi)) break;
    }
    return L;
  }

  // Il giorno 1 è quello di arrivo. Quante date prima si parte dall'Italia: lo dice il catalogo (leave_before). Se non lo dice, dove l'orologio è molto avanti (Asia, Oceania) sono una o due
  function anticipo(dest, giorno) {
    if (dest.leave_before) return dest.leave_before;
    return O.scartoUTC(dest, giorno) - O.scartoUTC({ timezone: 'Europe/Rome' }, giorno) >= 4 ? [1, 2] : null;
  }
  // "il 4 o il 5 febbraio": quando si parte dall'Italia per arrivare quel giorno. null = non c'è niente da dire
  function partenza(dest, giorno) {
    const L = (anticipo(dest, giorno) || []).map(n => piu(giorno, -n)).sort();
    return L.length ? L.map((s, i) => con('il', s, i < L.length - 1 && mese(s) === mese(L[L.length - 1]) ? { day: 'numeric' } : undefined)).join(' o ') : null;
  }

  // Quello che serve ai siti per cercare (partner.js), e "detto": le stesse cose in parole, accanto al link. Senza il numero di persone si cerca per 2, come propone il modulo
  // posto, lat e lng: quale letto del catalogo è e dove sta. Mai dove si trova chi guarda
  const cercaLetto = (dest, b, arrivo, partenza, persone = 2) => ({ cerca: b.sleep.search, posto: `${dest}.${b.id}`, lat: b.ll?.[0], lng: b.ll?.[1], arrivo, partenza, persone, detto: `${Maiu(con('dal', arrivo))} ${con('al', partenza)}` });
  // start: il giorno 1. atterra e riparte: le date del posto. andate: quando si parte dall'Italia, anche due date per le mete lontane. Chi atterra di notte è partito la sera prima, cioè il giorno 1
  function cercaVoli(dest, route, { citta, persone = 2 }, start, atterra, riparte) {
    const a = route.airport, rientro_da = route.airport_out || a, da = A.CODICI[citta], prima = anticipo(dest, atterra), nome = c => dest.airports.find(x => x.code === c).name;
    return { da, a, rientro_da, andate: prima ? prima.map(n => piu(atterra, -n)).sort() : [start], ritorno: riparte, persone,
      ...(A.PIU_AEROPORTI.includes(citta) ? { avviso: `${A.CITTA[citta]} ha più aeroporti: guardate quale usa il volo.` } : {}),
      detto: `${da ? `Da ${A.CITTA[citta]} a` : 'A'}${A.prepA(nome(a)).slice(1)} ${nome(a)}, andata ${partenza(dest, atterra) || con('il', start)}, ritorno${rientro_da === a ? '' : ' da ' + nome(rientro_da)} ${con('il', riparte)}` };
  }

  // Minuti e km in auto di ogni giorno, con le stesse regole del validatore (Move-To in valida.ps1)
  function guida(giorni, route, D, tempi, vicino) {
    const T = O.strade(D, tempi);
    let pos = route.airport, auto = null, prima = null, g;   // auto: dove è rimasta, se si è saliti su un treno o un traghetto
    let resa = false;   // riconsegnata la sera prima del volo: poi si va in taxi
    const vai = z => {
      const a = pos; pos = z; if (a === z || resa) return;
      if ([[a, z], [z, a]].some(([b, base]) => D.blocks[b]?.pickup && D.blocks[b].base === base)) return;
      if (auto) { const x = auto === a ? 0 : T.min(a, auto); if (x != null && x <= vicino) auto = null; }
      if (g.modo === 'public' || auto) return;
      g.min += T.min(a, z) || 0; g.km += T.km(a, z) || 0;
    };
    return giorni.map((d, i) => {
      g = { modo: d.vehicle || route.vehicle, min: 0, km: 0 };
      if (g.modo !== prima) auto = null; prima = g.modo;
      for (const [k, x] of d.programma.entries()) {
        if (d.bagagli === k) vai(d.base);   // si lasciano i bagagli prima di cominciare (voli.js)
        if (x.b) { vai(x.b.id); continue; }
        if (x.auto) { if (x.auto === 'ritiro') pos = x.porto; else { vai(x.porto); resa = true; } continue; }   // l'auto si ritira la mattina dopo o si riconsegna la sera prima (voli.js)
        const [a, z] = x.back ? [x.l.to, x.l.from] : [x.l.from, x.l.to];
        vai(a);
        if (x.new_car) auto = null; else if (AUTO.includes(g.modo) && !x.l.takes_car && !auto) auto = a;
        pos = z;
      }
      if (d.base) vai(d.base); else if (i === giorni.length - 1) vai(route.airport_out || route.airport);
      return { ...g, h: g.modo === 'public' ? 0 : Math.max(d.drive_h || 0, g.min / 60), fine: pos, lasciata: !!auto };   // lasciata: l'auto è rimasta a una stazione o a un porto
    });
  }

  // I giorni come li vuole la mappa disegnata (cartina.js), prima che il viaggio esista: gli stessi punti di componi(), senza date né testi. G: la guida di quei giorni
  function sullaMappa(giorni, route, D, G) {
    const porto = c => ({ ll: D.dest.airports.find(x => x.code === c).ll }), ultimo = giorni.length - 1, rientro = porto(route.airport_out || route.airport);
    return giorni.map((d, i) => {
      const b = D.bases[d.base], tappe = d.programma.map(x => { if (x.b) return { ll: x.b.ll }; const L = [D.ll[x.l.from], D.ll[x.l.to]]; if (x.back) L.reverse(); return { da: L[0], ll: L[1] }; });
      return { base: b ? b.name : '', ll: b ? b.ll : i === ultimo ? rientro.ll : D.ll[G[i].fine], stops: [...(i ? [] : [porto(route.airport)]), ...tappe, ...(i === ultimo ? [rientro] : [])] };
    });
  }

  // Il percorso con quello che serve per calcolarne il costo (route.cost). I km sono quelli del percorso com'è scritto, anche se poi si toglie una tappa
  function prezza(route, D, tempi, vicino) {
    const giorni = route.days.map(d => ({ ...d, programma: d.stops.map(s => s.link ? { l: D.links[s.link], back: !!s.back, new_car: !!s.new_car } : { b: D.blocks[s.block] }) }));
    const G = guida(giorni, route, D, tempi, vicino).filter(g => AUTO.includes(g.modo)), somma = f => G.reduce((s, g) => s + f(g), 0);
    return { ...route, cost: Costi.scheda(route, D, somma(g => g.km), somma(g => g.h * 60)) };
  }

  // Il costo a parole, uguale nell'anteprima, nel viaggio e nel PDF. route e days: il percorso già prezzato e i giorni veri, che con i voli possono essere uno in più o in meno.
  // null se manca un prezzo: non si indovina
  // Chi non guida: i mezzi di ogni giorno. Autobus e metro in una città, l'autobus di tutta un'isola, un tuk-tuk: le parole devono essere vere dappertutto. Dove anche le corse lunghe sono nella tessera (cost_eur 0) sono tutti
  const OGNI_GIORNO = 'Spostamenti di ogni giorno';
  const PARTI = { noleggio: 'Auto a noleggio', strada: 'Carburante, pedaggi e parcheggi', letti: 'Letti', cibo: 'Cibo', biglietti: 'Ingressi e biglietti' };
  // Quello che il conto non può contare, perché manca il prezzo: le corse con il loro giorno, le visite per nome se sono una o due
  const elenco = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L.at(-1) : L.join('');
  const CORSE = { train: ['il treno', 'i treni'], bus: ['l\'autobus', 'gli autobus'], ferry: ['il traghetto', 'i traghetti'], boat: ['il battello', 'i battelli'], flight: ['il volo interno', 'i voli interni'], transfer: ['il trasferimento', 'i trasferimenti'], cable_car: ['la funivia', 'le funivie'] };
  function fuoriConto(days) {
    const corse = new Map(), visite = new Map();
    days.forEach((d, i) => d.programma.forEach(({ b, l }) => { if ((b || l)?.cost_eur !== null) return; b ? visite.set(b.id, b.name) : corse.set(l.by, [...(corse.get(l.by) || []), i + 1]); }));
    const L = [...corse].map(([by, g]) => { const quali = [...new Set(g)].map(String); return `${CORSE[by][g.length > 1 ? 1 : 0]} ${quali.length > 1 ? 'dei giorni' : 'del giorno'} ${elenco(quali)}`; }), nomi = [...visite.values()].map(x => `«${x}»`);
    if (nomi.length > 2) L.push(nomi.length + ' visite'); else L.push(...nomi);
    return L.length ? `Fuori dal conto, perché non ne abbiamo il prezzo: ${elenco(L)}.` : '';
  }
  function costo(route, days, D, m, n, K) {
    const eur = n => n.toLocaleString('it-IT', { useGrouping: 'always', maximumFractionDigits: 0 }) + ' €', cose = days.flatMap(d => d.programma).map(x => x.b || x.l).filter(Boolean);
    const x = Costi.calcola(route, D, { mese: m, persone: n, biglietti: cose.reduce((s, y) => s + (y.cost_eur || 0), 0) }, K); if (!x) return null;
    const facolt = cose.reduce((s, y) => s + (y.optional && y.cost_eur || 0), 0);   // il conto le tiene dentro: si dice, e si dice quanto pesano
    const [anno, quando] = x.data.split('-'), fuori = fuoriConto(days), voi = n === 1 ? 'una persona' : n + ' persone';
    return {
      giorno: `Circa ${eur(x.giorno)} al giorno a persona`, tutto: `In tutto circa ${eur(x.persona)}${n > 1 ? ` a testa, ${eur(x.tutti)} per ${voi}` : ''}, senza il volo.`,
      parti: Object.entries(x.parti).filter(([, v]) => v).map(([k, v]) => [k === 'strada' && !route.cost.car_days ? cose.some(y => y.by && y.by !== 'transfer' && y.cost_eur === 0 && !y.takes_car) ? 'Mezzi pubblici, con la tessera' : OGNI_GIORNO : k === 'biglietti' && facolt ? 'Ingressi, biglietti e attività facoltative' : PARTI[k], eur(v)]),
      nota: `I prezzi li abbiamo letti in rete: non è un preventivo. Euro al giorno a persona, con i prezzi ${x.alta ? 'dei mesi più cari' : 'fuori dai mesi più cari'}; il prezzo più vecchio è di ${A.MESI[quando - 1]} ${anno}. Camera doppia semplice${n % 2 ? n === 1 ? ' tutta per te' : ', una persona dorme da sola' : ''}, e una cena al ristorante al giorno.${facolt ? ` Le attività facoltative sono già nel conto, circa ${eur(facolt)} a testa in tutto: chi non le fa spende meno.` : ''} Non ci sono l'assicurazione di viaggio e gli acquisti${fuori ? ', e quello che è scritto fuori dal conto' : ''}.`, ...(fuori && { fuori })
    };
  }
  // Nel viaggio valgono i letti e i giorni veri; i km restano quelli del percorso. Un letto accanto all'aeroporto costa come nella base più vicina
  function costoVero(route, days, D, tempi, m, n, R) {
    if (!R.matching.costs) return null;
    const lontano = (b, p) => Math.hypot(b.ll[0] - p.ll[0], (b.ll[1] - p.ll[1]) * Math.cos(p.ll[0] * Math.PI / 180)), vicina = p => D.dest.bases.reduce((s, b) => lontano(b, p) < lontano(s, p) ? b : s).id;
    const veri = { ...route, days: days.map(d => ({ ...d, base: D.bases[d.base]?.porto ? vicina(D.bases[d.base]) : d.base })) };
    return costo({ ...veri, cost: Costi.scheda(veri, D, prezza(route, D, tempi, R.limits.local_min).cost.km) }, days, D, m, n, R.matching.costs);
  }

  // Dove sono stati letti i prezzi del conto: [voce, fonte]. I letti sono di più posti: le pagine insieme, con la data più vecchia
  function fontiCosto(route, days, D, n, R, ufficiali) {
    const P = D.dest.prices, K = R.matching.costs, inAuto = days.some(d => AUTO.includes(d.vehicle || route.vehicle)), tipo = inAuto && { car: 'car', big: 'car_big', '4x4': 'car_4x4' }[Costi.auto(route, n, K).tipo];
    const L = [...new Set(days.filter(d => d.base).map(d => D.dest.bases.find(b => b.id === d.base)?.bed || P.bed).filter(Boolean))], letti = { sources: L.flatMap(x => x.sources || []), checked_at: L.map(x => x.checked_at).sort()[0] };
    return [...(inAuto ? [['Auto a noleggio', P[tipo]], ['Carburante', P.fuel], ['Pedaggi e parcheggi', route.car_extra]] : [P.local?.eur].flat().some(Boolean) ? [[OGNI_GIORNO, P.local]] : []), ['Letti', letti], ['Cibo', P.food]].map(([t, x]) => [t, Fonti.di(x, ufficiali)]).filter(x => x[1]);
  }

  // "~3h30", arrotondato al quarto d'ora
  const guidaTesto = o => { const h = Math.round(o * 4) / 4; return !o ? '' : '~' + (h >= 1 ? Math.floor(h) + 'h' + (h % 1 ? String(h % 1 * 60).padStart(2, '0') : '') : Math.max(5, Math.round(o * 12) * 5) + ' min'); };

  // Se la nota dice già il prezzo (o "compreso nel biglietto") non si ripete
  const prezzo = x => x.cost_note && (!x.cost_eur || x.cost_note.includes(euro(x.cost_eur))) ? x.cost_note : [x.cost_eur ? `Circa ${euro(x.cost_eur < 10 ? x.cost_eur : Math.round(x.cost_eur))} a persona.` : x.cost_eur === 0 && 'Gratis.', x.cost_note].filter(Boolean).join(' ');
  // Il biglietto di una corsa in due parole. Zero euro vuol dire gratis su un traghetto che porta l'auto; su un autobus è compreso in qualcos'altro (la tessera di un giorno), e lo dice la prima frase della nota
  const biglietto = l => l.cost_eur == null ? 'prezzo da verificare' : l.cost_eur ? '~' + euro(l.cost_eur) : l.takes_car ? 'gratis per i passeggeri, l\'auto si paga a parte' : l.cost_note ? l.cost_note.replace(/[.!?](\s.*)?$/s, '').replace(/^./, c => c.toLowerCase()) : 'gratis';
  // chiuso: "il lunedì" o "il 25 dicembre", se in questa data il posto è chiuso (voli.js). Negli altri giorni si dice solo quando chiude
  function tappa({ b, at, chiuso, inPiu }, D, fermo, quel) {
    const w = b.walk, chiude = !chiuso && O.chiusure(b, quel), info = ['Circa ' + ore(b.duration_h) + '.', prezzo(b), chiude && chiude + '.'].filter(Boolean).join(' ');
    return {
      id: b.id, n: b.name, foto: D.photos[b.photo] ? b.photo : undefined, c: b.category, h: at, dur: b.duration_h, ll: b.ll, p: b.text, info, liv: b.level,
      avv: [fermo && 'In questo mese non è disponibile.', chiuso && `${chiuso[0].toUpperCase() + chiuso.slice(1)} è chiuso: in questa data non si può visitare.`, b.warning, b.vehicle === '4x4' && !b.pickup && 'Ci si arriva solo con un 4x4.'].filter(Boolean).join(' ') || undefined,
      tip: b.level === 'visited' ? b.tip : undefined,
      ...(b.cost_eur == null ? { s: 'check', why: 'il prezzo' } : {}),
      ...(b.optional ? { opt: { id: b.id, prezzo: b.guide ? 'Si fa solo con una guida.' : '', entro: b.pickup ? `Si parte da ${D.bases[b.base].name} e si torna lì.` : '', alt: b.alternative } } : {}),
      ...(!b.optional && (b.guide || b.pickup) ? { info: [info, b.guide && 'Si fa solo con una guida.', b.pickup && `Si parte da ${D.bases[b.base].name} e si torna lì.`].filter(Boolean).join(' ') } : {}),
      ...(inPiu ? { info: info + ' È una visita in più, perché atterrate presto: se siete stanchi saltatela.' } : {}),
      ...(w ? { trek: { km: w.km == null ? '—' : num(w.km) + ' km', su: w.up_m == null ? '—' : num(w.up_m) + ' m', ore: w.hours == null ? '—' : ore(w.hours), diff: FATICA[b.difficulty - 1] } } : {})
    };
  }
  // Dove si sale: la fermata o la stazione, se il catalogo la dice (board, e board_back per il ritorno). Senza, si sa solo la città
  const salita = x => (x.back ? x.l.board_back : x.l.board) || null;
  function passaggio(x, D, fermo, quel) {
    const S = salita(x), { l, chiuso } = x, ferma = !chiuso && O.chiusure(l, quel), [a, z] = x.back ? [l.to, l.from] : [l.from, l.to];
    return {
      id: l.id + (x.back ? '-ritorno' : ''), n: A.nomePassaggio(D, x), c: 'passaggio', h: x.at, dur: l.hours, ll: D.ll[z], da: D.ll[a], ...(S ? { sale: S.ll } : {}), ...(l.overnight && !chiuso && !fermo ? { notte: l.text } : {}),
      p: [S && `Si sale qui: ${S.name}.`, l.text, l.operator && `Con ${l.operator}.`, x.new_car && 'All\'arrivo si prende un\'altra auto a noleggio.', l.overnight && 'Si viaggia di notte.'].filter(Boolean).join(' '),
      info: [`Circa ${ore(l.hours)} in tutto.`, prezzo(l), l.book_ahead && 'Da prenotare prima.', !chiuso && O.orarioNuovo(x, quel), ferma && ferma + '.'].filter(Boolean).join(' '),
      avv: [fermo && 'In questo mese non c\'è.', chiuso && `${Maiu(chiuso)} non c'è: in questa data serve un altro modo per fare questo tratto.`, l.warning].filter(Boolean).join(' ') || undefined, ...(l.cost_eur == null || x.verifica ? { s: 'check', why: [x.verifica && 'l\'orario di partenza', l.cost_eur == null && 'il prezzo del biglietto'].filter(Boolean).join(' e ') } : {})
    };
  }

  // Senza auto dall'aeroporto al letto (to_town dell'aeroporto). Il testo parla della città: vale se il letto è lì (ha il nome dell'aeroporto, o il testo la nomina).
  // Se il letto è in un altro paese vale fino alla città, e il resto si dice che manca. Accanto all'aeroporto non serve: si andrebbe dalla parte sbagliata
  function inCitta(porto, base) {
    const t = porto.to_town, li = t && base && !base.porto && (base.name === porto.name || t.includes(base.name));
    if (li) return { etichetta: 'Dall\'aeroporto alla città:', testo: t };
    return t && base && !base.porto && t.includes(porto.name) ? { etichetta: `Dall'aeroporto ${A.prepA(porto.name)} ${porto.name}:`, testo: t, poi: `come andare da ${porto.name} ${A.prepA(base.name)} ${base.name} senza auto` } : null;
  }
  const senzaAuto = (porto, base) => { const m = inCitta(porto, base); return { ...(m ? { mezzi: [m.etichetta, m.testo] } : {}), s: 'check', why: !m ? 'come andare in albergo senza auto (taxi, navetta o autobus)' : m.poi || 'se a quell\'ora ci sono corse, e la fermata più vicina all\'albergo' }; };

  // L'auto quando non si prende appena atterrati, o non si lascia subito prima del volo
  const noleggio = (x, D, base) => {
    const p = D.dest.airports.find(a => a.code === x.porto), ritiro = x.auto === 'ritiro';
    return { id: 'auto-' + x.auto, n: ritiro ? 'Ritiro dell\'auto' : 'Riconsegna dell\'auto', c: 'auto', h: x.at, ll: p.ll,
      p: ritiro ? `All'aeroporto di ${p.name}, o dove l'avete prenotata.` : `All'aeroporto di ${p.name}. Il giorno del volo ci si torna senza auto.`, ...(ritiro ? {} : senzaAuto(p, base)) };
  };

  // Sotto ogni notte: la zona dove cercare, mai un elenco di alberghi (sleep in FORMATO.md). mesi: quelli di tutte le notti di fila nello stesso posto.
  // busy dice solo quando i letti finiscono prima: se manca, o il mese non c'è, non si scrive che si trova posto. ancora: la notte prima era lì, non si ripete tutto
  function dormire(base, mesi, auto, ancora) {
    const s = base.sleep; if (!s) return { manca: true };
    return {
      zona: s.area, presto: !!s.busy?.some(m => mesi.includes(m)), ...(s.only ? { solo: s.only } : {}),
      ...(ancora ? { ancora } : { perche: s.why, ...(s.avoid ? base.porto ? { attenti: s.avoid } : { evita: s.avoid } : {}), ...(s.parking && auto ? { parcheggio: s.parking } : {}) })
    };
  }

  // Feste e periodi in cui il Paese cambia passo (periods in destinazione.json): quelli che toccano i giorni da-a, in ordine.
  // from e to con l'anno valgono una volta sola ("2027-02-08": il Ramadan ogni anno si sposta), senza anno valgono sempre ("12-24"). avoid: se si può, meglio altre date. before: che cosa fare il giorno prima.
  // bases: vale solo per chi dorme in quei posti, nei giorni in cui è lì. basi: dove si dorme, giorno per giorno a partire da "da"
  const qui = (p, basi, i) => !p.basi || p.basi.includes(basi[i]) || p.basi.includes(basi[i - 1]);
  function periodi(dest, da, a, basi) {
    const y = Number(da.slice(0, 4)), anni = p => p.from.length > 5 ? [[p.from, p.to]] : [y - 1, y, y + 1].map(n => [`${n}-${p.from}`, `${p.to < p.from ? n + 1 : n}-${p.to}`]);
    return (dest.periods || []).flatMap(p => anni(p).filter(([x, z]) => x <= a && z >= da).map(([x, z]) => ({ nome: p.name, da: x, a: z, quando: x === z ? con('il', x) : `${con('dal', x, x.slice(0, 7) === z.slice(0, 7) ? { day: 'numeric' } : undefined)} ${con('al', z)}`, testo: p.text, ...(p.before ? { prima: p.before } : {}), ...(p.bases ? { basi: p.bases } : {}), ...(p.avoid ? { evita: true } : {}) })))
      .filter(p => !basi || basi.some((_, i) => p.da <= piu(da, i) && p.a >= piu(da, i) && qui(p, basi, i)))
      .sort((p, q) => p.da < q.da ? -1 : p.da > q.da ? 1 : 0);
  }
  // Una voce della valigia, della tombola, delle missioni o di "Buono a sapersi" può valere solo in certi mesi (months), per certe tappe (blocks) o per chi guida (car). Senza, vale sempre
  const vale = (x, { mesi, dentro, auto }) => (!x?.months || x.months.some(m => mesi.has(m))) && (!x?.blocks || x.blocks.some(b => dentro.has(b))) && (!x?.car || auto);

  // Il percorso di un viaggio creato: quello scritto, con la sua variante e quello che ha cambiato chi l'ha creato. rivedere: i giorni cambiati che con il catalogo di oggi non tornano più
  function percorso(v, { D, tempi, regole }) {
    const scritto = D.routes.find(x => x.id === v.route), nodo = typeof module === 'object'; if (!scritto) throw new Error('percorso non trovato: ' + v.route);
    const com = A.variante(scritto, D, v.variante);
    return v.modifiche ? (nodo ? require('./modifiche.js') : root.Modifiche).cambiato(com, D, v, tempi, regole) : { route: v.scambi ? (nodo ? require('./scambi.js') : root.Scambi).scambiato(com, D, v, tempi, regole) : com, rivedere: [] };
  }

  // v = { dest, route, start, r, persone, citta, voli, variante, modifiche } (viaggi.js; gli ultimi cinque possono mancare); D da Abbina.completa; extra, libro, tempi: i file della destinazione
  function componi(id, v, { D, extra, libro, tempi, regole }) {
    const { route, rivedere: giorniCambiati } = percorso(v, { D, tempi, regole }), scritto = D.routes.find(x => x.id === v.route), d0 = D.dest;
    // Il viaggio esiste già: se da allora il catalogo è cambiato e il percorso non andrebbe più bene, si apre lo stesso e si dice che cosa va rivisto
    const buono = A.adatta(route, D, v.r, regole.matching), a = buono || A.adatta(route, D, v.r, regole.matching, true);
    // Con gli orari dei voli cambiano i primi e gli ultimi giorni. Se non funzionano più (il catalogo è cambiato) resta il programma scritto, e si dice.
    // Con la data cambiano i giorni in cui una tappa è chiusa: questo si guarda anche senza voli
    const adatto = voli => O.adatta({ days: a.days, tolte: a.tolte, route, D, tempi, regole, start: v.start }, voli), volato = v.voli && adatto(v.voli), W = volato?.ok ? volato : adatto(null), inizio = W?.ok ? W.start : v.start;
    a.days = W?.ok ? W.days : O.conDate(a.days, inizio, D);
    const ufficiali = regole.official_domains || [], fonte = x => Fonti.di(x, ufficiali);
    const N = a.days.length, giorno = i => piu(inizio, i), G = guida(a.days, route, D, tempi, regole.limits.local_min);
    const citta = A.CITTA[v.citta], quanti = v.persone && (v.persone === 1 ? '1 persona' : v.persone + ' persone');
    const porto = c => d0.airports.find(x => x.code === c), arrivo = porto(route.airport), rientro = porto(route.airport_out || route.airport);
    const atterra = W?.ok && volato?.ok && v.voli.arrivo?.slice(0, 10) || inizio, via = partenza(d0, atterra), VA = W?.ok && W.volo.arrivo, VR = W?.ok && W.volo.rientro, quando1 = o => o ? ' alle ' + o.ora : '';
    const inAuto = G.map(g => AUTO.includes(g.modo)), dentro = new Map(a.days.flatMap((d, i) => d.tappe.map(t => [t.b.id, i])));
    const mesi = new Set(a.days.map((_, i) => mese(giorno(i)))), adesso = { mesi, dentro, auto: inAuto.includes(true) };
    const tutte = a.days.flatMap(d => d.tappe.map(t => t.b)), passaggi = a.days.flatMap((d, i) => d.programma.filter(x => x.l).map(x => ({ ...x, i })));

    // Curiosità: prima quelle dei luoghi del giorno, poi quelle sul Paese, distribuite dove ce ne sono meno
    const sap = a.days.map(() => []);
    for (const f of extra.facts) if (dentro.has(f.block)) sap[dentro.get(f.block)].push(f.text);
    for (const f of extra.facts) if (f.block === null) sap.reduce((m, x) => x.length < m.length ? x : m).push(f.text);
    // Missioni: al massimo una insieme e una per conto proprio al giorno
    const missioni = a.days.map(() => ({}));
    // "La prima foto sotto il cielo di Christchurch" non vale se si arriva altrove
    const altrove = route.airport !== scritto.airport && porto(scritto.airport).name;
    for (const [k, chi] of [['s', 'team'], ['p', 'solo']]) {
      const L = extra.missions.filter(m => m[chi] && vale(m, adesso) && !(altrove && m.block === null && m[chi].includes(altrove)));
      for (const m of L) if (dentro.has(m.block)) missioni[dentro.get(m.block)][k] ??= m[chi];
      // Quelle senza luogo seguono l'ordine dell'elenco: le ultime ("prima del volo") vanno negli ultimi giorni
      const fine = L.findLastIndex(m => dentro.has(m.block));
      for (const m of L.slice(0, fine + 1)) if (m.block === null) { const x = missioni.find(x => !x[k]); if (x) x[k] = m[chi]; }
      for (const m of L.slice(fine + 1).reverse()) if (m.block === null) { const x = missioni.findLast(x => !x[k]); if (x) x[k] = m[chi]; }
    }

    // Un viaggio senza auto: come si va in città sta all'arrivo, se il treno o l'autobus del programma porta lì
    const corsa = a.days[0].programma[0], verso = corsa?.l && !inAuto[0] && D.bases[corsa.back ? corsa.l.from : corsa.l.to], treno = verso && !inCitta(arrivo, verso)?.poi && inCitta(arrivo, verso);
    const resa = W?.ok && W.taxi.rientro && inCitta(rientro, D.bases[a.days[N - 2].base]);
    // Chi atterra la mattina presto ha ore libere prima della camera e della prima visita: si dice, invece di lasciare un buco nel programma
    const minuti = h => h.split(':').reduce((x, y) => x * 60 + +y, 0);
    const libero = (d, stessoGiorno) => { const fuori = minuti(VA.fuori), prima = d.tappe[0], h = prima?.at && minuti(prima.at);
      const presto = stessoGiorno && d.base && fuori <= 720 && minuti(VA.ora) <= fuori, buco = !prima || h != null && h - fuori >= 300;
      return !presto || !buco && !VA.bagagli ? '' : ` ${!prima ? 'Poi la giornata è libera' : buco ? `Poi il programma è libero fino alle ${prima.at}` : 'Prima di cominciare si passa dall\'albergo'}: chiedete all'alloggio se potete lasciare i bagagli prima dell'ora d'ingresso.`; };
    // La ricerca dei voli, finché manca un orario: in Info, e nel primo e nell'ultimo giorno, dove la si cerca. Lì, se andata e ritorno sono due ricerche, solo la sua
    const cerca = VA && VR ? null : cercaVoli(d0, route, v, inizio, atterra, v.voli?.rientro?.slice(0, 10) || giorno(N - 1)), cercaQui = verso => ({ cerca: { ...cerca, verso } });
    const days = a.days.map((d, i) => {
      const m = mese(giorno(i)), fermo = x => !(x.b || x.l).months.includes(m);
      const stops = d.programma.map(x => { if (x.auto) return noleggio(x, D, D.bases[d.base]); const f = fonte(x.b || x.l), s = (x.b ? tappa : passaggio)(x, D, fermo(x), giorno(i)); return f ? { ...s, fonte: f } : s; }), g = G[i];
      if (!i) stops.unshift({ n: `Arrivo ${A.prepA(arrivo.name)} ${arrivo.name}`, c: 'volo', ll: arrivo.ll, h: VA ? VA.ora : undefined, p: `Volo di andata${citta ? ' da ' + citta : ''}${inAuto[0] ? ', poi ritiro dell\'auto a noleggio' : ''}.${via ? ` Dall'Italia si parte ${via}.` : ''}`, ritiro: inAuto[0] || undefined,
        ...(VA ? { info: `Fuori dall'aeroporto verso le ${VA.fuori}${VA.auto ? `, in auto verso le ${VA.strada}` : ''}: è una stima prudente.${libero(d, atterra === inizio)}` } : {}),
        ...(treno ? { mezzi: [treno.etichetta, treno.testo] } : {}),
        ...(W?.ok && W.taxi.arrivo ? senzaAuto(arrivo, D.bases[d.base]) : VA ? {} : { s: 'check', why: 'giorno e orario del volo' }), ...(VA ? {} : cercaQui('andata')) });
      if (i === N - 1) stops.push({ n: 'Rientro da ' + rientro.name, c: 'volo', ll: rientro.ll, h: VR ? VR.ora : undefined, p: `${inAuto[i] ? 'Riconsegna dell\'auto e volo' : 'Volo'} di ritorno${citta ? ' per ' + citta : ''}.`,
        ...(VR ? { info: `In aeroporto entro le ${VR.entro}${VR.auto ? `, con l'auto da riconsegnare entro le ${VR.auto}` : ''}: conviene muoversi al più tardi alle ${VR.ferma}.` } : {}),
        ...(W?.ok && W.taxi.rientro ? { s: 'check', why: resa ? `gli orari per tornare in aeroporto senza auto. Nel giorno ${N - 1}, alla riconsegna dell'auto, c'è come si va dall'aeroporto alla città` : 'come andare in aeroporto senza auto (taxi, navetta o autobus)' } : VR ? {} : { s: 'check', why: 'giorno e orario del volo' }), ...(VR ? {} : cercaQui('ritorno')) });
      // Come si va in città lo dice la scheda dell'aeroporto: la sua fonte sta dove c'è quella frase
      for (const s of stops) if (s.mezzi && !s.fonte) { const f = fonte([arrivo, rientro].find(p => p.to_town === s.mezzi[1])); if (f) s.fonte = f; }
      const base = d.base && D.bases[d.base];
      return {
        d: giorno(i), ...(() => { const tz = O.fuso(D, d.base || route.airport_out || route.airport); return tz ? { tz } : {}; })(), art: d.art, t: d.title, base: base ? base.name : '', ll: base ? base.ll : i === N - 1 ? rientro.ll : D.ll[g.fine],
        drive: guidaTesto(g.h), km: Math.round(g.km),
        ...(g.modo === 'public' ? { piedi: true } : {}), strada: g.modo !== 'public' && !d.programma.some(x => x.l), notte: !base && i < N - 1 ? 'in viaggio' : undefined,
        stops, b: d.plan_b, ...(d.programma.some(x => (x.b || x.l)?.weather) ? { meteo: true } : {}), lungo: d.over_limit, ...(d.bagagli != null ? { bagagli: d.bagagli } : {}), sap: sap[i]
      };
    });
    // Quanto ci vuole da un posto all'altro e fino a quando si entra: con questi l'app dice, anche senza rete, che cosa ci sta ancora se si è in ritardo
    (typeof module === 'object' ? require('./ritardo.js') : root.Ritardo).prepara({ days: a.days, G, route, D, tempi, regole, start: inizio, VA, VR }).forEach((p, i) => { days[i].passi = p; });
    // Quello che non va più bene, perché il catalogo è stato corretto dopo la creazione del viaggio. Per un viaggio appena creato non c'è mai niente: la data è già passata da problema()
    const rivedere = [
      ...giorniCambiati,
      ...(route.months.includes(v.r.mese) ? [] : [`${Maiu(A.aMese(v.r.mese))} questo viaggio non lo proponiamo più.`]),
      ...a.days.flatMap((d, i) => d.programma.filter(x => !x.auto && !(x.b || x.l).months.includes(mese(giorno(i)))).map(x => `${Maiu(con('il', giorno(i)))} ${x.b ? `"${x.b.name}" non è disponibile` : `non c'è: ${A.nomePassaggio(D, x)}`}.`)),
      ...(buono ? [] : [
        ...a.tolteDopo.map(b => `"${b.name}" non c'è più nel programma: ${A.aMese(v.r.mese)} non è disponibile.`),
        ...a.vuoti.map(i => `Il giorno ${i + 1} resta senza visite.`),
        ...tutte.filter(b => !b.optional && b.difficulty > v.r.fatica).map(b => `"${b.name}" è più faticoso di quanto avevate chiesto.`)
      ])
    ];
    // Dove si passa in un altro fuso l'orologio va spostato: si dice nel giorno in cui succede
    a.days.forEach((d, i) => {
      const da = i ? a.days[i - 1].base : route.airport, al = d.base || route.airport_out || route.airport, m = da && O.salto(D, da, al, giorno(i)); if (!m) return;
      const n = x => D.bases[x] ? D.bases[x].name : porto(x).name, h = Math.abs(m) / 60;
      days[i].orologio = `Oggi cambia l'ora: ${A.prepA(n(al))} ${n(al)} è ${h === 1 ? 'un\'ora' : num(h) + ' ore'} più ${m > 0 ? 'avanti' : 'indietro'} che ${A.prepA(n(da))} ${n(da)}. Gli orari sono sempre quelli del posto.`;
    });

    // Una notte o più nella stessa base: una prenotazione sola
    const notti = [];
    days.forEach((d, i) => { const u = notti[notti.length - 1]; if (!d.base) return; if (u && u.base === d.base && u.a === i) u.a = i + 1; else notti.push({ base: d.base, da: i, a: i + 1 }); });
    for (const n of notti) for (let i = n.da; i < n.a; i++) {
      // L'auto è con noi se si guida quel giorno o il giorno dopo, ma non prima di averla ritirata o dopo averla resa
      const auto = (inAuto[i] || inAuto[i + 1]) && !(W?.ok && (W.taxi.arrivo && !i || W.taxi.rientro && i === N - 2));
      const b = D.bases[a.days[i].base]; days[i].letto = dormire(b, days.slice(n.da, n.a).map(d => mese(d.d)), auto, i > n.da);
      // Una ricerca sola per tutte le notti di fila. Solo i dati: l'indirizzo lo fa partner.js, se è acceso
      if (i === n.da && b.sleep?.search) days[i].letto.cerca = cercaLetto(v.dest, b, giorno(n.da), giorno(n.a), v.persone);
    }
    const ultima = inAuto.lastIndexOf(true), prima = inAuto.indexOf(true), quando = (x, z) => x === z ? Maiu(con('il', giorno(x))) : `${Maiu(con('dal', giorno(x)))} ${con('al', giorno(z))}`;
    // Che cosa prenotare e quando. q dice in che gruppo sta: "primi" quello che si riempie presto o decide le date, "dopo" il resto, "fine" i controlli.
    // Con i giorni di anticipo scritti dalla fonte c'è una data: entro quando (book_days_before) o da quando (book_opens_days; "circa", perché "un mese prima" nel catalogo sono 28 giorni). Senza, non se ne inventa una
    const conData = x => x?.book_days_before != null || x?.book_opens_days != null;
    const entro = (x, i, q) => x?.book_opens_days != null ? { q: 'data', apre: piu(giorno(i), -x.book_opens_days) } : x?.book_days_before != null ? { q: 'data', entro: piu(giorno(i), -x.book_days_before) } : { q };
    // Per un letto l'anticipo scritto vale nei mesi pieni: negli altri la data non si dice. Da quando si prenota vale sempre
    const letto = (b, i, presto) => { const x = conData(b) ? b : b.sleep; return entro(!presto && b.sleep?.busy?.length && x?.book_opens_days == null ? null : x, i, presto ? 'primi' : 'dopo'); };
    // Quello che il catalogo non sa ancora, tappa per tappa: { "il prezzo": ["Skógafoss", …] }
    const ignoto = {}; days.forEach(g => g.stops.forEach(s => { if (s.s === 'check' && s.why !== 'giorno e orario del volo') (ignoto[s.why] ||= new Set()).add(s.n); }));
    // Che cosa ricontrollare prima di partire (fonti.js): le voci con "ric". dal: da quando ha senso guardarle; senza, si può fare subito
    const dal = piu(inizio, -Fonti.PRIMA), conFonte = (c, x) => { const f = fonte(x); return f ? { ...c, fonte: f } : c; };
    const noti = VA && VR, todo = [
      ['volo', noti ? 'Ricontrollare gli orari dei voli' : 'Prenotare i voli', `${via ? `Partenza dall'Italia ${via}, arrivo` : 'Arrivo'} ${A.prepA(arrivo.name)} ${arrivo.name} ${con('il', atterra)}${quando1(VA)}, rientro da ${rientro.name} ${con('il', v.voli?.rientro?.slice(0, 10) || giorno(N - 1))}${quando1(VR)}${quanti ? ', ' + quanti : ''}.${citta ? ` Da ${citta}: controllare se c'è un volo diretto o serve uno scalo.` : ''}`, { q: noti ? 'fine' : 'primi', ...(noti ? { ric: { dal, al: giorno(N - 1) } } : { volo: cerca }) }],
      ...(d0.entry ? [] : [['ingresso', 'Controllare le regole d\'ingresso', `${d0.country}: documenti, visto, salute e sicurezza su viaggiaresicuri.it`, { q: 'primi' }]]),
      ...(prima < 0 ? [] : [['auto', a.days.some((d, i) => G[i].modo === '4x4') ? 'Prenotare il 4x4' : 'Prenotare l\'auto', quando(prima, ultima) + (v.persone > 3 ? `, con posto per ${quanti} e i bagagli` : ''), { q: 'dopo' }]]),
      ...(G.some(g => g.modo === 'guided') ? [['guida', 'Prenotare la guida o l\'autista', quando(G.findIndex(g => g.modo === 'guided'), G.findLastIndex(g => g.modo === 'guided')), { q: 'dopo' }]] : []),
      ...notti.map(n => { const l = days[n.da].letto, b = D.bases[a.days[n.da].base]; return [`notte-${n.da}`, `Dormire ${A.prepA(n.base)} ${n.base}`, `${quando(n.da, n.a)}, ${n.a - n.da} ${n.a - n.da === 1 ? 'notte' : 'notti'}${quanti ? ', ' + quanti : ''}${l.manca ? '' : `. ${l.solo ? 'Il posto: ' + l.solo : 'Zona: ' + l.zona}`}`, letto(b, n.da, l.presto)]; }),
      // Andata e ritorno lo stesso giorno sono due biglietti: ognuno ha la sua spunta
      ...passaggi.filter(x => x.chiuso || x.l.book_ahead || conData(x.l)).map((x, k, L) => [`p-${x.i}-${x.l.id}${L.slice(0, k).some(y => y.i === x.i && y.l === x.l) ? '-ritorno' : ''}`, ...(x.chiuso ? ['Trovare un altro modo: ' + A.nomePassaggio(D, x), `${Maiu(con('il', giorno(x.i)))} non c'è`, { q: 'primi' }] : ['Prenotare: ' + A.nomePassaggio(D, x), `Si parte ${con('il', giorno(x.i))}`, conFonte(entro(x.l, x.i, 'primi'), x.l)])]),
      // Le corse comprese in una tessera: quale, e in quali giorni serve
      ...[...passaggi.filter(x => x.l.cost_eur === 0 && x.l.cost_note && !x.l.takes_car).reduce((m, x) => { const t = biglietto(x.l); return m.set(t, (m.get(t) || new Set()).add(x.i + 1)); }, new Map())].map(([t, g], k) => ['tessera' + (k || ''), 'Biglietti dei mezzi', `${Maiu(t)}. Le corse sono ${g.size > 1 ? 'nei giorni' : 'nel giorno'} ${O.elenco([...g].map(String))}.`, { q: 'fine' }]),
      ...tutte.filter(b => b.guide || b.book_ahead || conData(b)).map(b => ['g-' + b.id, `Prenotare${b.guide ? ' la guida' : ''}: ${b.name}`, `Si va ${con('il', giorno(dentro.get(b.id)))}` + (b.optional ? ', se la fate' : ''), conFonte(entro(b, dentro.get(b.id), 'dopo'), b)]),
      // Stessa chiave e stesso titolo di quando le regole non si sapevano: chi le ha già guardate ritrova la sua spunta
      ...(d0.entry ? [['ingresso', 'Controllare le regole d\'ingresso', `${d0.country}: documenti, visto e salute. Meglio guardarle prima di prenotare.`, { q: 'fine', ric: { al: inizio, ...conFonte({}, d0.entry) } }]] : []),
      ...(Object.keys(ignoto).length ? [['verifica', 'Controllare i dettagli che mancano', Object.entries(ignoto).map(([k, L]) => `${Maiu(k)}: ${A.conRitorno(D, passaggi, L).join(', ')}.`).join(' '), { q: 'fine', ric: { al: giorno(N - 1), voci: Fonti.mancano(days) } }]] : []),
      ...Fonti.voci({ programma: a.days.map(d => d.programma), date: days.map(g => g.d), D, ufficiali, dal }),
      ['rete', 'Aprire il viaggio su ogni telefono', 'Una volta, con la rete: poi programma, storie e foto si leggono anche dove non c\'è segnale', { q: 'fine' }]
    ];

    // Nel libro solo i luoghi del viaggio: non la visita aggiunta a chi atterra presto (early_visits, voli.js)
    const capitoli = {}, usate = a.days.flatMap(d => d.tappe.filter(t => !t.inPiu).map(t => t.b)).filter(b => b.chapter && libro.chapters[b.chapter]);
    for (const b of usate) capitoli[b.photo] = libro.chapters[b.chapter];
    const tavole = Object.fromEntries(usate.map(b => [b.photo, libro.plates[b.chapter]]));
    const letture = [...tutte, ...passaggi.map(x => x.l), ...[arrivo, rientro].filter(p => p.to_town && days.some(g => g.stops.some(q => q.mezzi?.[1] === p.to_town)))].map(x => x.checked_at).sort(), controllo = letture[0];
    const foto = [...new Map(a.days.flatMap((d, i) => d.tappe.filter(t => D.photos[t.b.photo]).map(t => [t.b.photo, { b: t.b, i }])).reverse()).entries()].reverse();
    // Le temperature di solito, per la valigia: solo se si dorme dove sono state misurate, altrimenti direbbero il tempo di un altro posto
    const cl = A.clima(route, D), dove = cl.base && days.some(d => d.base === D.bases[cl.base]?.name) && D.bases[cl.base].name;
    const gradi = n => String(Math.round(n)).replace('-', '−'), tempo = dove && `${Maiu(A.prepA(dove))} ${dove} di solito ci sono ${[...mesi].map((m, i) => `${gradi(cl.tmax_c[m - 1])}${i ? '' : ' °C'} di giorno e ${gradi(cl.tmin_c[m - 1])}${i ? '' : ' °C'} di notte ${A.aMese(m)}`).join(', ')}. Sono le medie degli anni ${cl.years}: altrove, soprattutto in montagna, può essere diverso.`;
    // Le feste che cadono nel viaggio, in cima e nel loro giorno. Un periodo che dura tutto il viaggio si dice solo in cima.
    // g.festa vale quel giorno, g.vigilia il giorno prima che cominci, con quello che c'è da fare (before): [come si dice, i nomi e il resto, quali di "feste"]
    const basi = a.days.map(d => d.base), feste = periodi(d0, inizio, giorno(N - 1), basi), sempre = p => p.da <= inizio && p.a >= giorno(N - 1);
    const dette = (L, uno, tanti, prima = '') => [L.every(p => p.da === p.a) ? uno : tanti, L.map(p => p.nome).join(', ') + '.' + prima, L.map(p => feste.indexOf(p))];
    days.forEach((g, i) => {
      const L = feste.filter(p => p.da <= g.d && p.a >= g.d && !sempre(p) && qui(p, basi, i)), V = feste.filter(p => p.da === days[i + 1]?.d && qui(p, basi, i + 1));
      if (L.length) g.festa = dette(L, 'In questo giorno:', 'In questi giorni:');
      if (V.length) g.vigilia = dette(V, 'Domani:', 'Da domani:', V.map(p => p.prima ? ' ' + p.prima : '').join(''));
    });
    return {
      id, titolo: route.name, motto: d0.name, start: inizio, end: giorno(N - 1), tz: d0.timezone, ...(d0.utc_h == null ? {} : { utc: d0.utc_h }), paese: d0.country, lingua: d0.language, testo: route.text,
      chi: [quanti, citta && 'partenza da ' + citta].filter(Boolean).join(', '), conosciuti: A.conosciuti(tutte),
      ...(volato ? { voli: { frasi: volato.ok ? volato.frasi : [volato.perche, 'Il programma qui sotto è quello scritto, senza tenere conto dei voli.'], conti: volato.ok ? volato.conti : '', guaio: !volato.ok } } : {}),
      ...(rivedere.length ? { rivedere } : {}),
      ...(W?.date.length ? { chiusure: { frasi: W.date, restano: W.chiuse.length } } : {}),
      ...(c => c && { costo: { ...c, fonti: fontiCosto(route, a.days, D, v.persone || regole.matching.costs.people, regole, ufficiali), per: quanti || regole.matching.costs.people + ' persone' } })(costoVero(route, a.days, D, tempi, v.r.mese, v.persone || regole.matching.costs?.people, regole)),
      copertina: route.photo, slogan: [d0.name], etichette: d0.labels,
      formula: `da ${arrivo.name}${rientro === arrivo ? '' : ` ${A.prepA(rientro.name)} ${rientro.name}`}${{ car: ' in auto', '4x4': ' in 4x4', guided: ' con guida o autista', public: ' senza auto' }[route.vehicle]}`,
      nota: `${controllo ? `Prezzi e orari li abbiamo letti ${A.aMese(mese(controllo))} ${controllo.slice(0, 4)}${letture.at(-1).slice(0, 7) > controllo.slice(0, 7) ? ' o dopo' : ''}, e possono cambiare: in Info c'è che cosa ricontrollare prima di partire. ` : ''}Niente è prenotato.`,
      valuta: { cod: d0.currency.code, simbolo: d0.currency.symbol, nome: d0.currency.name, cambio: d0.currency.per_eur },
      categorie: d0.categories, days, creato: true,
      scopri: foto.map(([k, { b, i }]) => { const f = D.photos[k]; return { k, day: i, n: b.name, liv: b.level, hook: d0.categories[b.category], txt: b.text, w: f.w, h: f.h, cr: { a: f.author, l: f.licence, lu: f.licence_url, u: f.url } }; }),
      missioni, quiz: extra.quiz.filter(q => q.block === null || dentro.has(q.block)), bingo: extra.bingo.filter(x => vale(x, adesso)).map(x => x.text || x),
      todo, valigia: d0.packing.filter(x => vale(x[3], adesso)).map(x => x.slice(0, 3)), ...(tempo ? { tempo } : {}), ...(feste.length ? { feste: feste.map(({ nome, quando, testo, prima }) => ({ nome, quando, testo, ...(prima ? { prima } : {}) })) } : {}), frasi: d0.phrases, guida: inAuto.includes(true) && d0.driving ? d0.driving.rules : [],
      sapere: d0.good_to_know.filter(g => vale(g, adesso)).map(g => g.text),
      ...(fonte(d0.entry) ? { ingressoFonte: fonte(d0.entry) } : {}), ingresso: d0.entry ? [['Documenti', d0.entry.documents], ['Visto', d0.entry.visa], ['Salute', d0.entry.health], ['Sicurezza', d0.entry.safety]] : null,
      emergenze: d0.emergency.numbers, ambasciata: { n: d0.embassy.name, ind: d0.embassy.address, tel: d0.embassy.phone },
      libro: {
        reg: libro.style, copertina: [libro.cover[0], punto(libro.cover[1]) + (Object.values(capitoli).some(c => !c.checked) ? ' Alcune storie sono ancora da controllare.' : '')],
        animale: libro.animal, tavole, capitoli
      }
    };
  }

  // Una cosa da prenotare con la sua data, vista oggi. d: il giorno che conta. subito: è già ora
  function scadenza(c, oggi) {
    if (c?.apre) return c.apre > oggi ? { d: c.apre, apre: true, testo: `Si prenota da circa ${con('il', c.apre)}.` } : { subito: true, testo: 'Si può già prenotare.' };
    if (c?.entro) return c.entro >= oggi ? { d: c.entro, testo: `Entro ${con('il', c.entro)}.` } : { subito: true, testo: `Subito: il consiglio è di farlo entro ${con('il', c.entro)}.` };
    return null;
  }

  const api = { componi, percorso, euro, periodi, vale, scadenza, problema, partenze, piu, con, guida, sullaMappa, prezza, costo, biglietto, salita, guidaTesto, anticipo, partenza, cercaVoli };
  if (typeof module === 'object') module.exports = api; else root.Componi = api;
})(this);
