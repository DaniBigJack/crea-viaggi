// Dagli orari di atterraggio e decollo ai primi e agli ultimi giorni che ci stanno davvero. Solo calcoli: niente AI, niente rete, niente pagina.
// Le regole sono in catalogo/FORMATO.md ("Flights"), i numeri in catalogo/regole.json ("flights"): margini prudenti nostri, non fatti su un aeroporto.
// I minuti si contano dalla mezzanotte del giorno, nell'ora del posto: 26:30 è l'una e mezza della notte dopo.
(function (root) {
  const { prepA, aMese, MESI, nomePassaggio, tieni, elenco } = typeof module === 'object' ? require('./abbina.js') : root.Abbina;
  const Scambi = () => typeof module === 'object' ? require('./scambi.js') : root.Scambi;   // si carica dopo questo file: si prende solo quando serve
  const minuti_ = {}, min = s => minuti_[s] ??= Number(s.slice(0, s.indexOf(':'))) * 60 + Number(s.slice(s.indexOf(':') + 1));   // le stesse ore si leggono migliaia di volte
  const ora = m => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
  const date_ = {}, piu = (s, n) => (date_[s] ||= {})[n] ||= new Date(Date.parse(s + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const giorniTra = (a, z) => Math.round((Date.parse(z + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / 864e5);
  // Quando un posto resta chiuso tutto il giorno. closed_days: i giorni della settimana, 1 = lunedì … 7 = domenica, solo in certi mesi se c'è closed_days_months.
  // Lo stesso per i giorni in cui un treno, un autobus o un traghetto non c'è: le chiavi sono le stesse, le parole no.
  // closed_dates: "12-25" o "12-28/01-01" ogni anno, con l'anno ("2027-03-26") una volta sola. Non scritto = non si sa, o sempre aperto
  const SETTIMANA = ['', 'il lunedì', 'il martedì', 'il mercoledì', 'il giovedì', 'il venerdì', 'il sabato', 'la domenica'], settimana = s => new Date(s + 'T00:00Z').getUTCDay() || 7;
  const periodo = e => { const [da, a = da] = e.split('/'); return { da, a, ogni: da.length < 6 }; };
  const cade = ({ da, a, ogni }, giorno) => { const g = ogni ? giorno.slice(5) : giorno; return da <= a ? g >= da && g <= a : g >= da || g <= a; };
  const settimanale = (b, giorno) => !b.closed_days_months || b.closed_days_months.includes(Number(giorno.slice(5, 7)));
  // In quel giorno è chiuso? null, o il perché da mettere prima di "è chiuso": "il lunedì", "dal 28 dicembre al 1° gennaio"
  function chiuso(b, giorno) {
    const p = b.closed_dates?.map(periodo).find(x => cade(x, giorno)), n = settimana(giorno);
    return p ? quandoChiude(p) : b.closed_days?.includes(n) && settimanale(b, giorno) ? SETTIMANA[n] : null;
  }
  const quandoChiude = ({ da, a, ogni }) => { const [x, z] = [da, a].map(g => ogni ? '2000-' + g : g); return x === z ? con('il', x) : `${con('dal', x).replace(x.slice(0, 7) === z.slice(0, 7) ? / \S+$/ : '', '')} ${con('al', z)}`; };
  // Quando chiude, in una frase. giorno: quello della visita, allora si dicono solo le date lì vicino e i mesi non servono. giorni: tutti quelli in cui il viaggio può cadere, quando la data non è ancora scelta.
  // Senza niente si dice tutto, meno gli anni passati
  function chiusure(b, giorno, giorni) {
    const P = (b.closed_dates || []).map(periodo).filter(p => giorno ? [...Array(15)].some((_, i) => cade(p, piu(giorno, i - 7))) : giorni ? giorni.some(g => cade(p, g)) : p.ogni || p.a >= new Date().toISOString().slice(0, 10));
    // "il 24, il 25 e il 31 dicembre": il mese una volta sola
    const D = P.map((p, i) => { const q = P[i + 1], t = quandoChiude(p); return q && p.da === p.a && q.da === q.a && p.da.slice(0, -3) === q.da.slice(0, -3) ? t.replace(/ \S+$/, '') : t; });
    const m = !giorno && b.closed_days_months, S = b.closed_days?.length && (giorno ? settimanale(b, giorno) : !giorni || giorni.some(g => settimanale(b, g))) && elenco(b.closed_days.map(n => SETTIMANA[n]));
    if (S) D.unshift(m ? `${S} ${elenco([aMese(m[0]), ...m.slice(1).map(x => MESI[x - 1])])}` : S);
    return D.length ? (b.by ? 'Non c\'è ' : 'Chiuso ') + (S && m ? D.join('; ') : elenco(D)) : '';
  }
  // Un orario che cambia in una data (il 15 marzo 2027 le ferrovie thailandesi): x.cambio, da abbina.js. Vale l'ora del giorno in cui la tappa cade davvero, anche se un volo o una chiusura la spostano
  // Quello che si vede solo al buio (open: "dark", le stelle): l'ora è quella in cui quel giorno, lì, è buio; quella scritta (at) dice solo "non prima di". Serve D, per sapere dov'è
  // Quello per cui si va al tramonto (open: "sunset"): l'ora scritta resta se il sole cala durante la visita (alTramonto), se no è la più vicina che va bene. Senza ora scritta, la prima
  function nelGiorno(x, giorno, D) {
    if (x.cambio) x = { ...x, at: x.cambio[giorno < x.cambio[0] ? 1 : 2] };
    if (!D || !colSole(x.b)) return x;
    const voluta = x.voluta === undefined || x.cambio ? x.at ?? null : x.voluta, S = cielo(D, x.b.id, giorno), { buio } = S;
    if (x.b.open === 'sunset') { const W = alTramonto(S, x.b); return { ...x, voluta, at: !W ? voluta ?? undefined : ora(Math.min(giu5(W[1]), Math.max(su5(W[0]), voluta ? min(voluta) : 0))) }; }
    return { ...x, voluta, at: buio === Infinity ? voluta ?? undefined : ora(su5(Math.max(buio, voluta ? min(voluta) : 0))) };
  }
  const colSole = b => b?.open === 'dark' || b?.open === 'sunset';   // la sua ora la dà il sole di quel giorno
  // Da quando a quando può cominciare una visita per il tramonto: il sole cala mentre si è lì, mai nel primo né nell'ultimo quarto della visita (mezz'ora al massimo). null = quel giorno il sole non cala, non sorge o cala dopo MEZZANOTTE. Gli stessi numeri sono in strumenti/valida.ps1
  const alTramonto = (S, b) => { const dura = b.duration_h * 60, bordo = Math.min(30, dura / 4); return S.tramonto > S.alba && S.tramonto <= MEZZANOTTE ? [S.tramonto - dura + bordo, S.tramonto - bordo] : null; };
  // Le tappe di un giorno, con le ore di quella data. Se con l'ora del tramonto una visita finisse sopra quella dopo o quella prima (un viaggio cambiato quando il catalogo non diceva ancora "sunset") resta l'ora scritta: contro() dice quali
  function contro(P, giorno, D) {
    if (!P.some(x => x.b?.open === 'sunset')) return [];
    const Q = P.map(x => nelGiorno(x, giorno, D)), dura = x => (x.b ? x.b.duration_h : x.l ? x.l.hours : 0) * 60;
    return Q.filter((x, k) => { if (x.b?.open !== 'sunset' || !x.voluta || x.at === x.voluta) return false; const n = Q.slice(k + 1).find(y => y.at), p = Q.slice(0, k).findLast(y => y.at); return n && min(n.at) < min(x.at) + dura(x) || p && min(x.at) < min(x.voluta) && min(p.at) + dura(p) > min(x.at); }).map(x => x.b.id);
  }
  function giornata(P, giorno, D) { const no = D ? contro(P, giorno, D) : []; return P.map(x => { const y = nelGiorno(x, giorno, D); return no.includes(y.b?.id) ? { ...y, at: y.voluta } : y; }); }
  // I giorni come sono scritti, con le ore di quelle date: quando voli e chiusure non cambiano niente
  const conDate = (days, start, D) => days.map((d, i) => { if (!d.programma.some(x => x.cambio || colSole(x.b))) return d; const programma = giornata(d.programma, piu(start, i), D).map(({ voluta, ...y }) => y); return { ...d, programma, tappe: programma.filter(x => x.b) }; });
  // L'ora prima di scegliere la data. giorni: quelli in cui può cadere; se sono di qua e di là dal cambio, o non si sanno, si dicono tutte e due
  function oraDetta(x, giorni) {
    if (colSole(x.b)) return x.b.open === 'dark' ? 'quando è buio' : 'al tramonto';
    if (!x.cambio || !x.at) return x.at ? 'ore ' + x.at : '';
    const [quando, prima, poi] = x.cambio, L = giorni?.length ? giorni : ['', quando];
    return L.every(g => g < quando) ? 'ore ' + prima : L.every(g => g >= quando) ? 'ore ' + poi : `ore ${prima}, ${con('dal', quando)} ${quando.slice(0, 4)} ore ${poi}`;
  }
  // La prima e l'ultima corsa del giorno, se il catalogo le dice: runs da from a to, runs_back al ritorno. "24:35" è mezzanotte e 35. null = c'è, o non si sa; altrimenti quale delle due si è mancata
  function fuoriOrario({ l, back }, v) {
    const R = back ? l.runs_back : l.runs; if (!R) return null;
    const [a, z] = R.map(min), u = v % 1440; if (u >= a && u <= z || u + 1440 <= z) return null;
    return u < a && u >= 180 ? { prima: a } : { ultima: z };
  }
  // Se la prima corsa parte entro 90 minuti la si aspetta. Se l'ultima per l'aeroporto è partita da meno di 90 minuti si prende quella, e si aspetta là. Quanti minuti cambia la partenza: 0 = c'è già una corsa, o l'attesa è troppa. Chi atterra di notte non aspetta: ha già pagato quella notte, e gli serve un letto
  const ATTESA = 90, breve = m => m > 0 && m <= ATTESA ? m : 0;
  const finoAllaPrima = (x, v) => v < 1440 && fuoriOrario(x, v) ? breve(min((x.back ? x.l.runs_back : x.l.runs)[0]) - v % 1440) : 0;
  const dallUltima = (x, v) => fuoriOrario(x, v) ? breve((v - min((x.back ? x.l.runs_back : x.l.runs)[1])) % 1440) : 0;
  // Un autobus che passa spesso (every_min) non si perde: chi arriva tardi prende quello dopo. Mai dopo l'ultimo; se l'ultimo non si sa, mai dopo tardi. null = questa corsa non c'è più
  function dopo(x, arr, tardi) {
    const k = x.l.every_min, v = k && x.at ? min(x.at) + Math.ceil((arr - min(x.at)) / k) * k : null, R = x.back ? x.l.runs_back : x.l.runs;
    return v == null || (R ? fuoriOrario(x, v) : v > tardi) ? null : v;
  }
  const su5 = m => Math.ceil(m / 5 - 1e-6) * 5, giu5 = m => Math.floor(m / 5 + 1e-6) * 5;
  const VICINA_MAX = 60;   // minuti di strada: oltre, la base più vicina non si può dire "vicino all'aeroporto"
  // Una tappa che l'ultimo giorno perde può andare al primo, se si atterra presto. Prima si passa dall'albergo: BAGAGLI minuti per lasciarli e ripartire.
  // Chi atterra prima delle 9, o in un fuso lontano, ha viaggiato di notte: allora solo cose per tutti e corte (LEGGERA_H). Mai più di una passeggiata facile
  const BAGAGLI = 45, VOLO_DI_NOTTE = 9 * 60, LEGGERA_H = 2, SERA = 18 * 60, POMERIGGIO = 15 * 60, PIU_TARDI = 17 * 60;   // PIU_TARDI: da quest'ora una visita è scritta per la sera
  const TARDI = 22 * 60, PRESTO = 8 * 60;   // in camera dopo le 22, o in aeroporto prima delle 8: si dorme nella zona accanto all'aeroporto, non nella base più vicina

  // Ore di differenza da UTC a mezzogiorno di quel giorno. utc_h vince sul telefono, che può avere fusi vecchi
  const scarti = {}, orologi = {}, N = 'numeric';
  function scartoUTC(dest, giorno) {
    if (dest.utc_h != null) return dest.utc_h;
    const t = new Date(giorno + 'T12:00Z'); if (isNaN(t)) return NaN;   // una data sbagliata non deve fermare tutto: format() darebbe errore
    return scarti[dest.timezone + giorno] ??= (Date.parse((orologi[dest.timezone] ||= new Intl.DateTimeFormat('sv-SE', { timeZone: dest.timezone, year: N, month: N, day: N, hour: N, minute: N, second: N })).format(t).replace(' ', 'T') + 'Z') - t) / 36e5;
  }
  // Un Paese può avere due fusi (Messico): timezone su una base, solo dove è diverso da quello della destinazione. Una tappa ha il fuso della sua base, un aeroporto o un molo quello della base più vicina, se non hanno il loro.
  // undefined = quello della destinazione
  const fusi = new WeakMap();
  function fuso(D, id) {
    if (!fusi.has(D)) fusi.set(D, D.dest.bases.some(b => b.timezone) ? {} : null);
    const M = fusi.get(D); if (!M) return undefined;
    if (id in M) return M[id];
    const letto = D.bases[id], qui = letto?.porto ? null : letto || D.blocks[id], suo = qui || [...D.dest.airports.map(a => ({ ...a, id: a.code })), ...(D.dest.hubs || [])].find(x => x.id === (letto?.porto || id));
    const [lat, lng] = D.ll[id], lontana = b => (b.ll[0] - lat) ** 2 + ((b.ll[1] - lng) * Math.cos(lat * Math.PI / 180)) ** 2;
    const base = letto && !letto.porto ? letto : D.bases[qui?.base] || [...D.dest.bases].sort((a, b) => lontana(a) - lontana(b))[0], tz = suo?.timezone || base.timezone;
    return M[id] = tz === D.dest.timezone ? undefined : tz;
  }
  const orologio = (D, id) => { const tz = fuso(D, id); return tz ? { timezone: tz } : D.dest; };
  // I minuti da aggiungere all'orologio andando da a a z: in Quintana Roo è un'ora più avanti che nello Yucatán
  const salto = (D, a, z, giorno) => fuso(D, a) === fuso(D, z) ? 0 : (scartoUTC(orologio(D, z), giorno) - scartoUTC(orologio(D, a), giorno)) * 60;

  // Alba e tramonto in minuti, nell'ora del posto. Con il sole di mezzanotte non fa mai buio
  function sole(dest, giorno, [lat, lng]) {
    const r = Math.PI / 180, mezzanotte = Date.parse(giorno + 'T00:00Z');
    const n = mezzanotte / 864e5 + .5 + 2440587.5 - 2451545 + .0008, J = n - lng / 360;
    const M = (357.5291 + .98560028 * J) % 360, C = 1.9148 * Math.sin(M * r) + .02 * Math.sin(2 * M * r) + .0003 * Math.sin(3 * M * r);
    const L = (M + C + 282.9372) % 360, mezzo = 2451545 + J + .0053 * Math.sin(M * r) - .0069 * Math.sin(2 * L * r);
    const sd = Math.sin(L * r) * Math.sin(23.4397 * r), cw = (Math.sin(-.833 * r) - Math.sin(lat * r) * sd) / (Math.cos(lat * r) * Math.cos(Math.asin(sd)));
    // buio e chiaro: quando finisce e quando ricomincia il crepuscolo, con il sole 12 gradi sotto l'orizzonte (NOTTE). chiaro è quello del giorno, non della mattina dopo. Se il buio non arriva prima di MEZZANOTTE, quella sera non c'è
    const locale = j => ((j - 2440587.5) * 864e5 - mezzanotte) / 6e4 + scartoUTC(dest, giorno) * 60, cn = (Math.sin(NOTTE * r) - Math.sin(lat * r) * sd) / (Math.cos(lat * r) * Math.cos(Math.asin(sd))), wn = cn < -1 ? null : cn > 1 ? 0 : Math.acos(cn) / r / 360, tardi = wn == null || locale(mezzo + wn) > MEZZANOTTE;
    const notte = { buio: tardi ? Infinity : locale(mezzo + wn), chiaro: tardi ? -Infinity : locale(mezzo - wn) };
    if (cw < -1) return { alba: -Infinity, tramonto: Infinity, ...notte };
    const w = cw > 1 ? 0 : Math.acos(cw) / r / 360;
    return { alba: locale(mezzo - w), tramonto: locale(mezzo + w), ...notte };
  }
  const NOTTE = -12, MEZZANOTTE = 23 * 60 + 30;
  // Il sole di un posto in un giorno, una volta sola
  const cieli = {}, cielo = (D, id, giorno) => { const o = orologio(D, id), ll = D.ll[id]; return cieli[[o.timezone, o.utc_h, ll, giorno].join()] ||= sole(o, giorno, ll); };

  // Un volo di notte, prima di night_until, appartiene alla sera prima: { giorno, min } con min oltre 1440
  function volo(s, F) {
    if (!s) return null;
    const [g, h] = s.split('T');
    if (!h) return { giorno: g, min: null };
    return min(h) < min(F.night_until) ? { giorno: piu(g, -1), min: min(h) + 1440 } : { giorno: g, min: min(h) };
  }
  // Il giorno 1 del viaggio, da quando si atterra
  const giorno1 = (arrivo, F) => volo(arrivo, F).giorno;

  // Minuti e km tra due punti. Un letto accanto all'aeroporto (abbina.js) non è nella tabella: si conta dall'aeroporto, più il pezzo fin lì. null = non si sa
  function strade(D, tempi) {
    const n = Object.fromEntries(tempi.points.map((p, i) => [p, i])), da = k => (a, z) => {
      if (a === z) return 0;
      const A = D.bases[a]?.porto && D.bases[a], Z = D.bases[z]?.porto && D.bases[z], p = A?.porto || a, q = Z?.porto || z, m = p === q ? 0 : tempi[k][n[p]]?.[n[q]] ?? null;
      return m == null ? null : m + (A?.[k] || 0) + (Z?.[k] || 0);
    };
    return { min: da('min'), km: da('km') };
  }

  const sottoinsiemi = L => Array.from({ length: 1 << L.length }, (_, k) => L.filter((_, i) => !(k >> i & 1))).sort((a, b) => b.length - a.length);
  const permuta = L => L.length < 2 ? [L] : L.flatMap((x, i) => permuta([...L.slice(0, i), ...L.slice(i + 1)]).map(p => [x, ...p]));
  const meglio = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };

  // Tutto quello che serve per provare le giornate di un percorso. days = da Abbina.adatta
  function officina({ days, tolte = [], route, D, tempi, regole, start }) {
    const F = regole.flights, L = regole.limits, dest = D.dest, vicino = L.local_min;
    const strada = strade(D, tempi).min;
    const porto = c => dest.airports.find(x => x.code === c), IN = route.airport, OUT = route.airport_out || route.airport;
    const confine = dest.entry?.border !== false;   // non si sa = si conta il controllo passaporti
    const uscita = confine ? F.exit_border_min : F.exit_min, prima = c => porto(c).before_min ?? (confine ? F.before_border_min : F.before_min);
    const buio = dest.driving?.dark || 'avoid';     // non si sa = meglio evitare
    const modo = g => g.vehicle || route.vehicle, auto = g => ['car', '4x4'].includes(modo(g));
    const lontano = Math.abs(scartoUTC(dest, start) - scartoUTC({ timezone: 'Europe/Rome' }, start)) >= F.far_h;
    const fuoriGia = tolte.filter(t => !t.b.optional).length;
    // Dove si può dormire vicino a un aeroporto: la base più vicina, o la zona che il catalogo indica accanto all'aeroporto (se c'è)
    const vicine = {}, vicina = c => vicine[c] !== undefined ? vicine[c] : vicine[c] = (() => { const x = dest.bases.map(b => [strada(c, b.id) ?? Infinity, b.id]).sort((a, b) => a[0] - b[0])[0]; return x && x[0] <= VICINA_MAX ? x[1] : null; })();
    const zona = c => D.bases['notte-' + c] ? 'notte-' + c : null;
    const accanto = (c, base) => !!base && (base === vicina(c) || base === zona(c) || (strada(c, base) ?? Infinity) <= vicino);
    // Una notte a bordo (overnight): quel giorno non ha un letto, e la corsa è l'ultima cosa. Le sue ore sono la notte, non la giornata; il giorno dopo si comincia quando si arriva, senza aspettare le ore di riposo di chi va a letto
    const aBordo = g => g.programma.find(x => x.l?.overnight), dormito = (g, fine) => fine - 1440 + (aBordo(g) ? 0 : F.rest_h * 60);
    // Da quando si può uscire, dopo la giornata ieri. Il programma scritto che esce prima resta com'è; quello che l'app mette o anticipa no
    const riposati = ieri => ieri?.base ? Math.max(min(F.wake), dormito(ieri, ieri.fine ?? ieri.scritta?.fine ?? 0)) : min(F.wake);
    // Un treno o un autobus tra l'aeroporto e la città: l'ora scritta è solo un esempio, e segue il volo. Traghetti, barche e voli interni invece hanno la loro ora
    const capi = x => x.back ? [x.l.to, x.l.from] : [x.l.from, x.l.to], CORSE = ['train', 'bus', 'transfer'];
    const daQui = x => !!x?.l && !x.l.overnight && CORSE.includes(x.l.by) && capi(x)[0] === IN, perVolo = x => !!x?.l && !x.l.overnight && CORSE.includes(x.l.by) && capi(x)[1] === OUT;
    const luci = {}, luce = (g, dove) => luci[g + dove] ||= cielo(D, dove, g);
    // Da quando a quando può cominciare la visita. null = non si sa, quindi non si sposta
    const finestra = (b, s, piu = 0) => Array.isArray(b.open) ? b.open.map(min) : b.open === 'any' ? [0, Infinity] : b.open === 'light' ? [s.alba + piu, s.tramonto + piu - b.duration_h * 60] : b.open === 'sunset' ? alTramonto(s, b)?.map(m => m + piu) || null : b.open === 'dark' && s.buio !== Infinity ? [s.buio + piu, s.chiaro + piu + 1440 - b.duration_h * 60] : null;
    // Una visita della sera: scritta dalle 17 in poi, o che prima non si può fare. Se un volo la fa perdere, il giorno resta com'era di giorno: non è un giorno vuoto
    const dellaSera = x => !!x.b && (x.at && min(x.at) >= PIU_TARDI || x.b.open === 'dark' || Array.isArray(x.b.open) && min(x.b.open[0]) >= PIU_TARDI), soloSera = T => T.every(dellaSera);

    // Una giornata minuto per minuto. s = { pos, auto }: auto true = con noi, false = non c'è, una sigla = parcheggiata lì
    // o: data, parte (da quando si può uscire), presto (non aspetta gli orari dove è aperto), anticipo (prima di start), buio (si accetta), scritto (com'è nel catalogo, senza controlli),
    //    guida (ore al massimo), sera (ora massima di arrivo, null = nessuna), decollo
    function prova(g, s, o) {
      let { pos, auto: a } = s, t = o.parte, raw = 0, corsa = 0, visite = 0, parte = null, ferma = null;
      const G = modo(g), guida = G !== 'public', qui = g.base || (g.programma.find(x => x.b)?.b.id) || OUT, S = luce(o.data, qui), R = g.scritta;
      const ore = (a, z) => salto(D, a, z, o.data);   // dove cambia il fuso la strada "dura" un'ora in più o in meno, sull'orologio. Il sole è quello di qui
      if (s.modo && s.modo !== G && a) a = true;
      if (!guida) a = false;
      const orari = [], no = (perche, x) => ({ no: perche, x });
      const margine = o.scritto || o.buio && buio !== 'never' || buio === 'ok' ? Infinity : buio === 'never' ? 0 : F.late_min;
      // Un tratto di strada. entro = quando comincia la visita, se si aspetta: si può partire più tardi e arrivare giusti
      const tratto = z => { const da = pos, v = misura(z), s = ore(da, z); return v.no ? v : { ...v, m: v.m + s, a: ore(qui, da), z: ore(qui, z) }; };
      const misura = z => {
        const da = pos; pos = z;
        if (da === z) return { m: 0 };
        if ([[da, z], [z, da]].some(([b, base]) => D.blocks[b]?.pickup && D.blocks[b].base === base)) return { m: 0 };
        if (typeof a === 'string') { const x = strada(da, a); if (x != null && x <= vicino) a = true; }
        const m = strada(da, z);
        if (m == null) return o.scritto || R?.ignoti.has(da + z) ? { m: 0, ignoto: da + z } : { no: 'strada' };
        if (a === true) { raw += m; return { m: m * F.slow, auto: true, che: da + z }; }
        const navetta = [[da, z], [z, da]].some(([c, b]) => porto(c) && (vicina(c) === b || zona(c) === b));
        return m <= vicino || navetta || o.scritto ? { m: m * F.slow } : { no: 'auto' };
      };
      // La strada si fa con la luce se c'è un momento buono tra quando si può partire e quando si deve arrivare
      const vede = (x, da, entro) => !x.auto || margine === Infinity || R?.notte.has(x.che) || Math.max(da, S.alba + x.a - margine) + x.m <= Math.min(entro, S.tramonto + x.z + margine) + 1;
      const notte = new Set(), ignoti = new Set();
      const primo = g.programma[0], conOra = primo && (primo.auto === 'ritiro' || !o.scritto && o.decollo != null && perVolo(primo) || primo.at && !(primo.b && (primo.mossa && primo.nom == null || o.presto && finestra(primo.b, S))));
      if (!conOra && !o.anticipo && !o.atterrato) t = Math.max(t, min(F.start));
      const aspetta = x => { if (x.auto && margine !== Infinity && !R?.notte.has(x.che)) t = Math.max(t, S.alba + x.a - margine); };   // al mattino si parte con la luce
      const partiti = (x, arrivo) => { parte ??= arrivo - x.m; };
      // Se dopo il ritiro dell'auto si aspetterebbe, si ritira più tardi: non prima di start, quando si può
      let ritiro = null; const comodo = attesa => { if (ritiro != null) orari[ritiro] = Math.max(orari[ritiro], Math.min(orari[ritiro] + attesa, min(F.start))); ritiro = null; };

      for (const x of g.programma) {
        if (x.auto) {
          const c = x.auto === 'ritiro' ? IN : OUT, v = tratto(c); if (v.no) return no(v.no, x);
          aspetta(v); if (!vede(v, t, t + v.m)) return no('buio', x);
          t += v.m; partiti(v, t); if (x.auto === 'ritiro') ritiro = orari.length; orari.push(t); t += x.auto === 'ritiro' ? F.car_out_min : F.car_in_min;
          if (x.auto === 'riconsegna' && t > min(F.car_desk_until)) return no('banco', x);
          a = x.auto === 'ritiro'; continue;
        }
        if (x.bagagli) {
          const v = tratto(g.base); if (v.no) return no(v.no, x);
          aspetta(v); if (!vede(v, t, t + v.m)) return no('buio', x);
          t += v.m; partiti(v, t); t += BAGAGLI; orari.push(t); continue;
        }
        if (x.l) {
          const [p, z] = capi(x), v = tratto(p); if (v.no) return no(v.no, x); if (v.ignoto) ignoti.add(v.ignoto);
          aspetta(v); const arr = t + v.m, segue = o.scritto || a === true ? null : o.atterrato && daQui(x) ? 'atterra' : o.decollo != null && perVolo(x) ? 'decolla' : null;
          // Dall'aeroporto si parte appena si può, verso l'aeroporto il più tardi possibile
          let via = segue === 'atterra' ? su5(arr) : segue ? giu5(o.decollo - prima(OUT) - x.l.hours * 60 - ore(p, z)) : x.at ? min(x.at) : arr;
          if (segue === 'atterra') via += finoAllaPrima(x, via);
          else if (segue && arr <= via - dallUltima(x, via) + 1) via -= dallUltima(x, via);
          if (segue === 'decolla') { if (arr > via + 1) return no('volo', x); ferma = giu5(via - v.m); }
          else if (!o.scritto && !segue && arr > Math.max(via, x.nom ?? 0) + 1) { via = dopo(x, arr, min(F.base_until)); if (via == null) return no(CORSA[x.l.by] ? 'corsa' : 'traghetto', x); }
          if (!vede(v, t, Math.max(arr, via))) return no('buio', x);
          t = Math.max(arr, via); partiti(v, t); comodo(t - arr); orari.push(t); corsa += x.l.overnight ? 0 : x.l.hours; t += x.l.hours * 60 + ore(p, z); pos = z;
          if (x.new_car) a = true; else if (auto(g) && !x.l.takes_car && a === true) a = p;
          continue;
        }
        const v = tratto(x.b.id); if (v.no) return no(v.no, x); if (v.ignoto) ignoti.add(v.ignoto);
        aspetta(v);
        const arr = t + v.m, W = finestra(x.b, S, v.z), at = x.at ? min(x.at) : null, nom = o.scritto ? Math.max(at ?? 0, arr) : x.nom ?? (x.mossa ? null : at);
        let i;
        if (o.scritto) i = nom;
        else if (nom == null) i = W ? Math.max(arr, W[0]) : arr;
        else if (arr <= nom) i = o.presto && W ? Math.max(arr, W[0]) : at != null ? Math.max(at, arr) : W ? Math.max(arr, W[0]) : Math.max(arr, nom - F.late_min);
        else i = W ? Math.max(arr, W[0]) : arr;
        if (!o.scritto) {
          if (x.mossa && o.atterrato) i = Math.max(i, min(F.start));
          if (i !== nom) i = su5(i);
          if (W ? i > Math.max(W[1], x.mossa ? 0 : nom ?? 0) + 1 : nom != null && i > su5(nom + F.late_min)) return no('tardi', x);
          if (x.mossa && (!W || i < W[0] - 1)) return no('tardi', x);
          if (!vede(v, t, i)) return no('buio', x);
        } else if (v.auto && (t + v.m > S.tramonto + v.z || i - v.m < S.alba + v.a)) notte.add(v.che);
        partiti(v, i); comodo(i - arr); orari.push(i); visite += x.b.duration_h; t = i + x.b.duration_h * 60;
      }

      if (g.base) {
        const v = tratto(g.base); if (v.no) return no(v.no); if (v.ignoto) ignoti.add(v.ignoto);
        aspetta(v);
        if (o.scritto) { if (v.auto && t + v.m > S.tramonto) notte.add(v.che); } else if (!vede(v, t, t + v.m)) return no('buio');
        t += v.m; partiti(v, t); comodo(Math.min(o.sera ?? 1440, S.tramonto) - t);
        if (!o.scritto && o.sera != null && t > Math.max(o.sera, R && !g.nuova ? R.fine : 0) + 1) return no('sera');
      } else if (o.ultimo) {
        const v = tratto(OUT); if (v.no) return no(v.no); if (v.ignoto) ignoti.add(v.ignoto);
        const resa = a === true && auto(g) ? F.car_in_min : 0;
        if (o.decollo != null) {
          const entro = Math.min(o.decollo - prima(OUT) - resa, resa ? min(F.car_desk_until) - resa : Infinity);
          // Senza tappe si parte il più tardi possibile, ma con la luce
          if (!g.programma.length) t = o.parte;
          aspetta(v);
          if (t + v.m > entro + 1) return no('volo');
          if (!vede(v, t, entro)) return no('buio');
          if (ferma == null) { ferma = giu5(Math.min(entro, v.auto && margine !== Infinity ? S.tramonto + v.z + margine : Infinity) - v.m);   // al più tardi si lascia l'ultima tappa, o l'albergo
          t = ferma + v.m; partiti(v, t); }
        } else { t += v.m; partiti(v, t); }
      }
      if (!o.scritto) {
        const limite = (x, k) => g.over_limit && R ? Math.max(x, R[k]) : x, h = raw / 60;
        if (h > (o.guida ?? limite(L.drive_h_day, 'guida')) + .05) return no('guida');
        if (corsa && h + corsa > limite(L.travel_h_day, 'viaggio') + .05 || h + corsa + visite > limite(L.day_h, 'tutto') + .05) return no('lunga');
      }
      return { fine: t, parte: parte ?? t, ferma, orari, guida: raw / 60, viaggio: raw / 60 + corsa, tutto: raw / 60 + corsa + visite, notte, ignoti, tramonto: S.tramonto, stato: { pos, auto: a, modo: G } };
    }

    // Prima la giornata com'è nel catalogo: dà l'ora alle tappe che non ce l'hanno, e dice cosa supera già di suo
    // i: il giorno del percorso, data: quando cade. sveglia: l'ora in cui si arriva, dopo una notte a bordo
    const scrivi = (d, i, data, s, sveglia) => {
      const g = { ...d, i, programma: giornata(d.programma, data, D).map(x => ({ ...x })), ...(sveglia && { parte: sveglia }) }, x = prova(g, s, { data, parte: sveglia || min(F.wake), scritto: true, ultimo: i === days.length - 1 });
      g.programma.forEach((p, k) => { if (i || p.at) p.nom = x.orari[k]; });
      return Object.assign(g, { scritta: { ...x, da: s } });
    };
    const giornate = quando => { let s = { pos: IN, auto: true }, sveglia; return days.map((d, i) => { const g = scrivi(d, i, piu(start, quando(i)), s, sveglia); s = g.scritta.stato; sveglia = aBordo(g) && Math.max(min(F.wake), dormito(g, g.scritta.fine)); return g; }); };
    const scritti = giornate(i => i);
    // Un giorno spostato può passare la data in cui un orario cambia: allora si riscrive con le ore di quel giorno. Se no resta quello che c'è
    const altraOra = (g, da, a) => da !== a && g.programma.some(x => x.cambio || colSole(x.b)) && (P => giornata(g.programma, piu(start, da), D).some((x, k) => x.at !== P[k].at))(giornata(g.programma, piu(start, a), D));
    const riscritti = quando => days.some((d, i) => altraOra(d, i, quando(i))) ? giornate(quando) : scritti;
    const passato = (g, da, a) => altraOra(g, da, a) ? scrivi(g, g.i, piu(start, a), g.scritta.da, g.parte) : g;
    const luoghi = g => g.programma.filter(x => x.b), copertina = b => b.photo === route.photo;
    const con = (g, L) => ({ ...g, programma: tieni(g.programma, x => L.includes(x)) });

    // Lo stato all'inizio di un giorno: quello del catalogo, salvo dove i giorni prima sono cambiati
    const inizio = (gg, i) => gg[i].da || gg[i].scritta?.da || { pos: gg[i - 1].base, auto: true };
    const MODI = [{}, { presto: true }, { presto: true, anticipo: true }];
    const primaBuona = (g, s, o, modi = MODI) => { let e; for (const m of modi) { const x = prova(g, s, { ...o, ...m }); if (!x.no) return { ...x, modo: m }; e ||= x; } return e; };

    // Una tappa in un altro giorno che passa lì vicino, senza cambiare quello che c'è già.
    // Le combinazioni dei primi e degli ultimi giorni chiedono molte volte la stessa cosa: stesso giorno (l'oggetto), stessa tappa, stesso inizio. Si calcola una volta sola
    const provate = new WeakMap();
    function sposta(gg, x, giorni, o) {
      let scelta = null;
      for (const j of giorni) {
        const g = gg[j], data = piu(start, j);
        if (!finestra(x.b, luce(data, x.b.id)) || !x.b.months.includes(Number(data.slice(5, 7))) || chiuso(x.b, data) || luoghi(g).length >= L.stops_day || !g.base) continue;
        if (x.b.vehicle === '4x4' && !x.b.pickup && modo(g) === 'car') continue;
        if (modo(g) === 'public' && ![g.base, gg[j - 1]?.base].some(l => l && aPiedi(x.b, l))) continue;   // senza auto, dove ci porta una corsa non si va in un giorno che non ha quella corsa
        // Il sonno: la sera prima può finire tardi, e il giorno dopo può cominciare presto
        const ieri = gg[j - 1], y = gg[j + 1], sonno = { dopo: riposati(ieri), entro: y ? (y.partenza ?? y.scritta?.parte ?? 1440) + 1440 - F.rest_h * 60 : Infinity };
        const s = inizio(gg, j), gia = (s === g.da || s === g.scritta?.da) && !ieri?.tocca && !y?.tocca ? (provate.get(g) || provate.set(g, new Map()).get(g)) : new Map();
        let bene = gia.get(x);
        if (bene === undefined) gia.set(x, bene = inserisci(g, j, x, s, data, o, sonno));
        if (bene && (!scelta || bene.voto[0] < scelta.spinte)) scelta = { gg: gg.map((y, i) => i === j ? bene.g : y), spinte: bene.voto[0], ore: bene.r.tutto };
        if (scelta && !scelta.spinte) break;
      }
      const p = alPrimo(gg, x, o);
      return p && (!scelta || scelta.spinte || p.ore < scelta.ore && p.comoda) ? p : scelta;
    }
    // Il primo giorno, per una tappa che l'ultimo perde: se si atterra presto resta vuoto, e gli altri sono già pieni. Solo se non sposta niente, e se pesa meno del giorno dove la tappa andrebbe.
    // La sera dell'arrivo, o quando è già buio, si riempie solo se altrimenti la tappa si perde. Dove d'inverno il sole non sorge conta il pomeriggio.
    function alPrimo(gg, x, o) {
      return x.g === gg.length - 1 && !gg[0].keep && !fissa(x.b) ? nelPrimo(gg, x, o) : null;
    }
    // La tappa nel primo giorno di chi è atterrato, se ci sta con le regole del giorno di arrivo e senza spostare niente. comoda = non comincia di sera, né con il buio
    function nelPrimo(gg, x, o) {
      const g = gg[0], A = g.atterrato, b = x.b;
      if (!A || !g.base || g.over_limit || luoghi(g).length >= L.stops_day) return null;
      if (b.difficulty > (A.notte ? 1 : 2) || A.notte && b.duration_h > LEGGERA_H) return null;
      if (!finestra(b, luce(start, b.id)) || !b.months.includes(Number(start.slice(5, 7))) || chiuso(b, start)) return null;
      if ((strada(g.base, b.id) ?? Infinity) > vicino || b.vehicle === '4x4' && modo(g) === 'car' || (modo(g) === 'public' || !g.da.auto) && !aPiedi(b, g.base)) return null;
      const gia = provate.get(g) || provate.set(g, new Map()).get(g); if (!gia.has(x)) gia.set(x, inserisci(g, 0, x, g.da, start, o));
      const bene = gia.get(x); return bene && !bene.voto[0] ? { gg: [bene.g, ...gg.slice(1)], spinte: 0, ore: bene.r.tutto, comoda: bene.via <= Math.min(SERA, Math.max(POMERIGGIO, luce(start, b.id).tramonto)) } : null;
    }
    // Chi atterra presto e ha ancora il primo giorno senza visite: un posto leggero vicino al primo letto, preso dalla lista del percorso (early_visits, il migliore per primo).
    // Uno solo, il primo che ci sta, mai di sera né con il buio; se non ci sta nessuno non cambia niente. È in più: si aggiunge a viaggio già scelto, e nella scelta non conta.
    // Il catalogo mette in lista solo cose per tutti, corte, gratis e senza prenotare: qui si ricontrolla, perché il totale del viaggio non deve cambiare. Vale anche in un giorno con keep: la lista è scritta per quello
    const leggera = b => b.difficulty === 1 && b.duration_h <= LEGGERA_H && b.cost_eur === 0 && !(b.weather || b.guide || b.pickup || b.book_ahead || b.book_days_before || b.book_opens_days);
    // fuori: le tappe che con questi voli non ci stanno, o che sono chiuse. Con «Su misura» una può essere anche nella lista: non si dice insieme che non ci sta e che è aggiunta
    function inAnticipo(gg, fuori) {
      if (!gg[0].atterrato || luoghi(gg[0]).length) return gg;
      for (const id of route.early_visits || []) {
        const b = D.blocks[id];
        if (!b || !leggera(b) || fuori.includes(b) || gg.some(g => g.programma.some(y => y.b === b))) continue;
        const y = nelPrimo(gg, { b, g: 0, inPiu: true }, { buio: false });
        if (y?.comoda) return y.gg;
      }
      return gg;
    }
    // Non va al primo giorno: quello che si prenota, che dipende dal tempo, o che un altro giorno nomina nel titolo o nel piano B. Quelli dell'ultimo giorno li cambia già racconta(), se una tappa se ne va
    const fisse = new Map(), fissa = b => fisse.has(b) ? fisse.get(b) : fisse.set(b, !!(b.weather || b.guide || b.pickup || b.book_ahead || b.book_days_before || b.book_opens_days) || scritti.some(g => {
      const altri = g.programma.filter(y => y.b !== b), suo = altri.length < g.programma.length;
      return [!suo && g.title, (!suo || altri.some(y => cosa(y).weather)) && g.plan_b].some(t => t && Scambi().nomina(t, b, altri.filter(y => y.b).map(y => y.b)));
    })).get(b);
    // Senza auto i minuti di tempi.json non bastano: ci vuole car_free, o che il percorso ci vada già da quel letto senza prendere niente
    const aPiedi = (b, letto) => b.car_free === false ? false : b.car_free && b.base === letto || scritti.some((g, i) => modo(g) === 'public' && g.programma.some((y, k, P) => y.b === b
      && (g.base === letto && !P.slice(k).some(z => z.l) || i && scritti[i - 1].base === letto && !P.slice(0, k).some(z => z.l))));
    function inserisci(g, j, x, s, data, o, sonno = { dopo: 0, entro: Infinity }) {
      x = nelGiorno(x, data, D);
      const nodi = [s.pos, ...luoghi(g).map(y => y.b.id), g.base], A = g.atterrato, P = g.programma;
      if (!nodi.some(p => (strada(p, x.b.id) ?? Infinity) <= vicino)) return null;
      // Non si esce prima di avere dormito, a meno che il programma scritto quel giorno non esca già prima: vale per lui, non per una visita messa davanti a tutto (guarda)
      const via = { data, parte: g.parte ?? Math.max(min(F.wake), Math.min(sonno.dopo, g.scritta?.parte ?? 0)), ...(A && { atterrato: true, guida: A.guida }) };
      const senza = prova(g, s, { ...via, buio: true, scritto: true }).guida, tardi = min(F.base_until), serale = x.at && min(x.at) >= PIU_TARDI;   // una visita della sera (finoA) resta della sera, ma non fa finire tardi le altre
      const nuova = { ...x, nom: null, mossa: true, daGiorno: x.daGiorno ?? x.g, g: j };
      let bene = null;
      const guarda = (programma, y) => {
        const p = { ...g, programma }, r = prova(p, s, { ...via, ...(g.parte == null && programma[0] === y && { parte: Math.max(via.parte, sonno.dopo) }), sera: !A && programma.at(-1) === y ? Math.max(tardi, (x.finoA || 0) + (colSole(x.b) ? F.late_min : 0)) : tardi, buio: o.buio });
        // Lì vicino vuol dire anche una deviazione corta
        if (r.no || r.guida - senza > 2 * vicino / 60) return false;
        if (g.domani && r.fine + F.rest_h * 60 > g.domani) return false;
        const spinte = programma.filter((z, i) => z !== y && z.b && z.nom != null && !(A && z.mossa) && r.orari[i] > su5(z.nom + F.late_min)).length + (r.fine > Math.max(sonno.entro, g.fine ?? g.scritta?.fine ?? 0) ? 1 : 0), via_ = r.orari[programma.indexOf(y)];
        const voto = [spinte, serale && via_ < min(x.at) - F.late_min * 2 ? 1 : 0, Math.round(r.guida * 20)];   // una visita della sera si mette di giorno solo se la sera non si può
        if (!bene || meglio(voto, bene.voto)) bene = { r, voto, via: via_, g: { ...p, orari: r.orari, fine: r.fine, tocca: true } };
        return true;
      };
      const modi = (x.at ? [min(x.at), null] : [null]).map(nom => ({ ...nuova, nom }));   // prima alla sua ora, se si può; poi appena si arriva
      // Dentro una gita (un treno all'andata e lo stesso al ritorno) si è lontani dall'albergo: chi è senza auto non ci mette una visita vicino all'albergo
      const inGita = k => modo(g) === 'public' && P.some((y, i) => i < k && y.l && P.some((z, h) => h >= k && z.l === y.l && !z.back !== !y.back));
      if (!A) { for (let k = 0; k <= P.length; k++) if (!inGita(k)) modi.some(y => guarda([...P.slice(0, k), y, ...P.slice(k)], y)); return bene; }
      // Appena atterrati: dopo la corsa dall'aeroporto, dopo l'albergo e dopo le tappe già arrivate dall'ultimo giorno. Il primo posto buono è il primo della giornata
      const oltre = f => P.reduce((n, y, i) => f(y) ? i + 1 : n, 0), da = oltre(y => y.l), gia = P.some(y => y.bagagli);
      for (let k = oltre(y => y.l || y.bagagli || y.mossa); k <= P.length && !(bene && !bene.voto[0]); k++)
        for (const h of new Set([da, k])) if (modi.some(y => guarda([...P.slice(0, h), ...(gia ? [] : [{ bagagli: true }]), ...P.slice(h, k), y, ...P.slice(k)], y))) break;
      return bene;
    }
    // Mette altrove le tappe rimaste fuori. Restituisce i giorni e quelle che si perdono, o null se non si possono perdere
    function sistema(gg, fuori, giorni, o) {
      const perse = [], mosse = []; let spinte = 0;
      for (const x of fuori) {
        const y = sposta(gg, x, giorni(x), o);
        if (y) { gg = y.gg; spinte += y.spinte; mosse.push(x); } else if (copertina(x.b)) return null; else perse.push(x);
      }
      return { gg, perse, mosse, spinte };
    }
    // Il secondo e il penultimo giorno non si possono svuotare, salvo di una visita della sera: quel giorno era già libero fino a sera. Un giorno è vuoto anche se si perde la visita principale (la più lunga, non facoltativa) e quello che resta dura meno di un quarto: una sosta di mezz'ora non salva la giornata
    // Una tappa chiusa proprio quel giorno (ferma) non si vede comunque: se occupa il posto di un'altra se ne va lei, e non conta fra quelle che i voli fanno perdere
    const aperte = L => L.filter(x => !x.ferma), minuti = L => Math.round(L.reduce((t, x) => t + x.b.duration_h * 60, 0));
    const svuota = (T, K, perse) => { const x = aperte(T).filter(y => !y.b.optional && !dellaSera(y)).sort((a, b) => b.b.duration_h - a.b.duration_h)[0]; return !!x && perse.includes(x) && minuti(K) < minuti([x]) / 4; };
    // Il motivo di ogni tappa persa: quello che succede rimettendola
    const sigla = (base, altra, K1, K2) => [base, altra, K1.map(x => x.b.id).sort(), K2 ? K2.map(x => x.b.id).sort() : '*'].join('|');
    const nonFac = L => L.filter(x => !x.b.optional).length;
    const ritardi = (g, r) => g.programma.filter((x, k) => x.b && !x.mossa && x.nom != null && Math.abs(r.orari[k] - x.nom) > F.late_min).length;
    const presti = (g, r) => r.modo.anticipo ? g.programma.filter((x, k) => x.b && r.orari[k] < min(F.start)).length : 0;
    const orario = (g, r, altro) => ({ ...g, orari: r.orari, fine: r.fine, partenza: r.parte, tocca: true, ...altro });

    // Il conto più basso che una combinazione può avere: nessuna tappa persa, ognuna di quelle rimaste fuori messa altrove, niente spinto. Se neanche così batte la migliore trovata, non serve cercare dove metterle: è la parte lunga del conto
    const almeno = (via, male, letto, presti, altra, ritardi, zona_) => [0, 0, 0, male, letto, presti, aperte(via).length, altra, ritardi, zona_];

    const spiega = ({ perse, K1, K2, base, altra }, cause) => Object.fromEntries(perse.map(x => [x.b.id, cause[sigla(base, altra, [...K1, x], K2)] || cause[sigla(base, altra, [...K1, x])] || cause[sigla(base, altra, K1, [...K2, x])] || null]));

    // Vicino all'aeroporto si dorme nella base più vicina, o nella zona accanto se è tardi o presto (male).
    // Il letto del percorso resta, salvo quando è lontano e quel volo farebbe viaggiare nel cuore della notte (notte)
    const scomodo = (c, base, suo, male, notte) => !base || base === zona(c) ? 0 : +(suo ? notte && strada(c, base) > vicino : male);
    const letti = (c, g) => g.base ? [...new Set([g.base, vicina(c), zona(c)])].filter(Boolean) : [null];   // chi dorme in viaggio non cambia letto

    // ——— andata ———
    function arrivo(gg, T, o) {
      const fuori = T + uscita, [g1, g2] = gg, inAuto = auto(g1), basi = letti(IN, g1);
      let bene = null, motivo = null, notte = false; const cause = {};
      const max = lontano ? F.drive_h_far : F.drive_h, d1 = start, d2 = piu(start, 1), T1 = luoghi(g1), T2 = luoghi(g2);
      T1.forEach(x => x.g ??= 0); T2.forEach(x => x.g ??= 1);
      const corse = g1.programma.some(x => x.l), solo = K => !K.length && g1.programma.every(x => !x.l || daQui(x));   // solo = quel giorno si va soltanto in albergo, anche con la corsa dall'aeroporto. Le tappe passano a un altro giorno
      for (const base of basi) for (const domani of inAuto ? [false, true] : [false]) {
        if (inAuto && !domani && fuori > min(F.car_desk_until)) { motivo ||= 'banco'; continue; }
        if (domani && !accanto(IN, base) || corse && base !== g1.base) continue;   // una corsa porta alla sua città, non a un'altra
        for (const K1 of sottoinsiemi(T1)) {
          let r1 = null, h1;
          for (const ordine of corse ? [con(g1, K1).programma] : K1.every(x => x.b.open) ? permuta(K1) : [K1]) {
            const h = { ...g1, base, programma: ordine }, r = primaBuona(h, { pos: IN, auto: !domani, modo: modo(g1) }, { data: d1, parte: fuori + (inAuto && !domani ? F.car_out_min : 0), atterrato: true, guida: max, sera: solo(K1) && (corse || accanto(IN, base)) ? null : min(F.base_until), buio: o.buio }, MODI.slice(0, 2));
            if (!r.no && (!r1 || r1.no || ritardi(h, r) < ritardi(h1, r1))) { r1 = r; h1 = h; } else r1 ||= r;
          }
          if (r1.no) { cause[sigla(base, domani, K1)] = r1.no; if (!K1.length) motivo = r1.no; continue; }
          for (const K2 of sottoinsiemi(T2)) {
            if (!soloSera(aperte(T2)) && !K2.length) continue;
            const parte = Math.max(min(F.wake), dormito(h1, r1.fine));
            const h2 = { ...con(g2, K2), parte }; if (domani) h2.programma = [{ auto: 'ritiro' }, ...h2.programma];
            const s2 = { ...r1.stato, auto: domani ? false : r1.stato.auto, modo: modo(g1) };
            const r2 = primaBuona(h2, s2, { data: d2, parte, sera: min(F.base_until), buio: o.buio });
            if (r2.no) { cause[sigla(base, domani, K1, K2)] = r2.no; if (K2.length === T2.length && !K1.length) motivo = r2.no; continue; }
            const via = [...T1.filter(x => !K1.includes(x)), ...T2.filter(x => !K2.includes(x))];
            const nuovi = [orario(h1, r1, { domani: null, parte: fuori + (inAuto && !domani ? F.car_out_min : 0), da: { pos: IN, auto: !domani, modo: modo(g1) }, atterrato: { guida: max, notte: T < VOLO_DI_NOTTE || lontano } }), { ...orario(h2, r2), da: s2 }, ...gg.slice(2)];
            const tardi = r1.fine > TARDI, male = scomodo(IN, base, base === g1.base && !g1.nuova, tardi, tardi), voti = [male, base === g1.base ? 0 : 1, presti(h2, r2)], tarde = ritardi(h1, r1) + ritardi(h2, r2), accanto_ = base === zona(IN) ? 1 : 0;
            if (bene && !(male && base === g1.base && !notte) && !meglio(almeno(via, ...voti, domani ? 1 : 0, tarde, accanto_), bene.costo)) continue;
            const z = sistema(nuovi, via, x => gg.map((_, j) => j).filter(j => j > x.g && j < gg.length - 1), o); if (!z) continue;
            if (o.pieni && svuota(T2, K2, z.perse)) { motivo ||= cause[sigla(base, domani, K1, T2)]; continue; }
            const perse = aperte(z.perse); if (nonFac(perse) + fuoriGia > regole.matching.removed_max) { motivo ||= 'troppe'; continue; }
            if (male && base === g1.base) notte = true;
            const costo = [nonFac(perse), perse.length, minuti(perse), ...voti, z.mosse.length, domani ? 1 : 0, tarde + z.spinte, accanto_];
            if (!bene || meglio(costo, bene.costo)) bene = { costo, ...z, K1, K2, altra: domani, base, letto: base !== g1.base, domani, fuori, parte: fuori + (inAuto && !domani ? F.car_out_min : 0), tramonto: r1.tramonto };
            if (o.una) return bene;
          }
        }
      }
      return bene ? { ...bene, notte: notte && bene.base === zona(IN), perche: spiega(bene, cause) } : { no: motivo || 'tardi' };
    }

    // ——— ritorno: lo stesso, all'indietro ———
    function ritorno(gg, T, o) {
      const N = gg.length, g1 = gg[N - 2], g2 = gg[N - 1], inAuto = auto(g2), basi = letti(OUT, g1), s1 = inizio(gg, N - 2);
      const d1 = piu(start, N - 2), d2 = piu(start, N - 1), T1 = luoghi(g1), T2 = luoghi(g2);
      T1.forEach(x => x.g ??= N - 2); T2.forEach(x => x.g ??= N - 1);
      let bene = null, motivo = null, notte = false; const cause = {};
      for (const base of basi) for (const sera of inAuto ? [false, true] : [false]) {
        if (sera && !accanto(OUT, base) || base !== g1.base && g2.programma.some(x => x.l)) continue;
        for (const K1 of sottoinsiemi(T1)) {
          if (!soloSera(aperte(T1)) && !K1.length) continue;
          const h0 = { ...con(g1, K1), base }, serate = new Map(), o1 = { data: d1, parte: g1.parte ?? Math.max(min(F.wake), Math.min(riposati(gg[N - 3]), g1.scritta?.parte ?? 0)), sera: min(F.base_until), buio: o.buio }, giri = [];
          // La sera prima l'auto si riconsegna dopo l'ultima tappa che ne ha bisogno: si prova dal fondo
          if (!sera) giri.push(h0); else for (let k = h0.programma.length; k >= 0; k--) giri.push({ ...h0, programma: [...h0.programma.slice(0, k), { auto: 'riconsegna' }, ...h0.programma.slice(k)] });
          for (const K2 of sottoinsiemi(T2)) {
            let ok = null;
            for (const h1 of giri) { for (const m1 of MODI.slice(0, 2)) {
              const S1 = serate.get(h1) || serate.set(h1, new Map()).get(h1), r1 = S1.get(m1) || S1.set(m1, prova(h1, s1, { ...o1, ...m1 })).get(m1); if (r1.no) { cause[sigla(base, sera, K1)] = r1.no; if (K1.length === T1.length) motivo ||= r1.no; continue; }
              const riposo = dormito(h1, r1.fine), h2 = con(g2, K2);
              // Con il taxi o con il treno, e senza tappe, si parte anche prima dell'alba: lo decide il volo
              const r2 = primaBuona(h2, { ...r1.stato, auto: sera ? false : r1.stato.auto, modo: modo(g1) }, { data: d2, parte: !K2.length && (sera || h2.programma.length === 1 && perVolo(h2.programma[0])) ? riposo : Math.max(min(F.wake), riposo), ultimo: true, decollo: T, buio: o.buio }, K2.length ? MODI : MODI.slice(0, 1));
              if (r2.no) { cause[sigla(base, sera, K1, K2)] = r2.no; if (!K2.length) motivo = r2.no; continue; }
              ok = { h1, r1: { ...r1, modo: m1 }, h2, r2 }; break;
            } if (ok) break; }
            if (!ok) continue;
            const via = [...T2.filter(x => !K2.includes(x)), ...T1.filter(x => !K1.includes(x))];
            const nuovi = [...gg.slice(0, N - 2), { ...orario(ok.h1, ok.r1), domani: ok.r2.parte + 1440, sera }, { ...orario(ok.h2, ok.r2), da: ok.r1.stato, ferma: ok.r2.ferma }];
            const male = scomodo(OUT, base, base === g1.base && !g1.nuova, T - prima(OUT) < PRESTO, ok.r2.parte < min(F.night_until)), voti = [male, base === g1.base ? 0 : 1, presti(ok.h2, ok.r2)], tarde = ritardi(ok.h1, ok.r1) + ritardi(ok.h2, ok.r2), accanto_ = base === zona(OUT) ? 1 : 0;
            if (bene && !(male && base === g1.base && !notte) && !meglio(almeno(via, ...voti, sera ? 1 : 0, tarde, accanto_), bene.costo)) continue;
            const z = sistema(nuovi, via, x => gg.map((_, j) => j).filter(j => j > 0 && j < x.g).reverse(), o); if (!z) continue;
            if (o.pieni && svuota(T1, K1, z.perse)) { motivo ||= cause[sigla(base, sera, T1)] || cause[sigla(base, sera, T1, K2)]; continue; }
            const perse = aperte(z.perse); if (nonFac(perse) + fuoriGia + (o.gia || 0) > regole.matching.removed_max) { motivo ||= 'troppe'; continue; }
            if (male && base === g1.base) notte = true;
            const costo = [nonFac(perse), perse.length, minuti(perse), ...voti, z.mosse.length, sera ? 1 : 0, tarde + z.spinte, accanto_];
            if (!bene || meglio(costo, bene.costo)) bene = { costo, ...z, K1, K2, altra: sera, base, letto: base !== g1.base, sera, ferma: ok.r2.ferma, entro: T - prima(OUT), auto: sera ? null : inAuto ? Math.min(T - prima(OUT), min(F.car_desk_until)) - F.car_in_min : null, tramonto: ok.r2.tramonto };
            if (o.una) return bene;
          }
        }
      }
      return bene ? { ...bene, notte: notte && bene.base === zona(OUT), perche: spiega(bene, cause) } : { no: motivo || 'volo' };
    }

    // ——— i giorni di chiusura ———
    // Un treno o un autobus che quel giorno non c'è conta più di ogni luogo chiuso: si scambiano le giornate, ma da solo non si sposta mai.
    // Se una tappa cade nel giorno in cui è chiusa, prima si scambiano le giornate intere che cominciano e finiscono nello stesso letto; se non basta, la tappa va da sola in un altro giorno che passa lì vicino.
    // Se non ci sta da nessuna parte resta dov'è, e si dice. Il primo giorno intero di un viaggio lontano è leggero apposta, e un "ultimo giorno" ha senso solo alla fine: questi non si scambiano. gg: i giorni di una delle lunghezze qui sotto
    const cosa = x => x.b || x.l, fermi = (g, i) => g.programma.filter(x => cosa(x) && chiuso(cosa(x), piu(start, i)));
    const chiuse = gg => gg.flatMap((g, i) => fermi(g, i).map(x => ({ x, i })));
    const pesa = L => { const P = L.filter(x => x.b); return [nonFac(P) + 10 * (L.length - P.length), L.length, minuti(P)]; };
    // fissi: i giorni che non si scambiano (vedi ordini)
    function riordina(gg, fissi = []) {
      if (!chiuse(gg).length) return { gg };
      const gruppi = {}, scambi = [], stato = s => s.pos + '|' + s.auto, mese = i => Number(piu(start, i).slice(5, 7));
      gg.forEach((g, i) => { if (i && i < gg.length - 1 && !fissi.includes(i) && g.base && g.base === gg[i - 1].base && !g.nuova && !(lontano && i === 1) && !/\b(prim|ultim)[oaie]\b/i.test(g.title) && stato(g.scritta.da) === stato(g.scritta.stato)) (gruppi[stato(g.scritta.da)] ||= []).push(i); });
      for (const I of Object.values(gruppi)) {
        const male = P => P.flatMap((era, k) => fermi(gg[era], I[k])), prima = male(I);
        if (I.length < 2 || !prima.length) continue;
        // Fino a sei giorni si provano tutti gli ordini, oltre solo gli scambi a due a due
        const ordini = I.length <= 6 ? permuta(I) : I.flatMap((a, x) => I.slice(x + 1).map(b => I.map(i => i === a ? b : i === b ? a : i)));
        const dentro = P => P.every((era, k) => gg[era].programma.every(x => x.auto || (x.b || x.l).months.includes(mese(I[k])) || !(x.b || x.l).months.includes(mese(era))));
        // Due giornate che si trovano in fila solo per lo scambio lasciano dormire: dopo le stelle non si mette quella che esce all'alba
        const come = {}, messa = (era, i) => come[[era, i]] ||= passato(gg[era], era, i), dorme = P => { const Q = gg.map((_, i) => I.includes(i) ? P[I.indexOf(i)] : i); return Q.every((era, i) => !i || Q[i - 1] === era - 1 || !cosa(gg[era].programma[0] || {}) || !messa(era, i).programma[0].at || messa(era, i).scritta.parte + 1 >= riposati(messa(Q[i - 1], i - 1))); };
        let bene = { P: I, voto: [...pesa(prima), 0, 0] };
        for (const P of ordini) if (dentro(P) && dorme(P)) { const voto = [...pesa(male(P)), P.filter((era, k) => era !== I[k]).length, P.reduce((t, era, k) => t + Math.abs(era - I[k]), 0)]; if (meglio(voto, bene.voto)) bene = { P, voto }; }
        if (bene.P === I) continue;
        const resta = male(bene.P), perche = I.flatMap(i => fermi(gg[i], i).filter((x, k, L) => !resta.includes(x) && !L.slice(0, k).some(y => x.l && y.l === x.l)).map(x => ({ x, quando: chiuso(cosa(x), piu(start, i)) })));
        scambi.push({ perche, giorni: bene.P.map((era, k) => ({ title: gg[era].title, era, i: I[k] })).filter(x => x.era !== x.i) });
        const nuovi = [...gg]; bene.P.forEach((era, k) => { nuovi[I[k]] = passato(gg[era], era, I[k]); }); gg = nuovi;
      }
      for (const { x, i } of chiuse(gg).filter(y => y.x.b)) {
        const g = gg[i], K = luoghi(g).filter(y => y !== x), estremo = !i || i === gg.length - 1;
        if (!estremo && (!K.length || svuota(luoghi(g), K, [x]))) continue;   // un giorno non resta vuoto per questo
        const altri = gg.map((_, j) => j).filter(j => j && j < gg.length - 1 && j !== i && !fermi(gg[j], j).some(y => y.l)).sort((a, b) => Math.abs(a - i) - Math.abs(b - i));
        const y = sposta(gg.map((d, j) => j === i ? { ...con(d, K), tocca: true } : d), { ...x, g: i, perChiuso: true }, altri, { buio: false });
        if (y) gg = y.gg;
      }
      return { gg, scambi };
    }
    // Lo scambio che va meglio senza voli può mettere la tappa proprio nel giorno che un volo accorcia: chi atterra la sera la perderebbe il giorno 2. Allora si provano anche gli scambi che lasciano stare il giorno 2, il penultimo, tutti e due, o tutti i giorni.
    // Il primo della lista è quello senza voli: gli altri servono solo se con i voli quello perde o sposta qualcosa (risolvi)
    function ordini(gg) {
      const primo = riordina(gg), n = gg.length, L = [primo], nome_ = y => y.gg.map(g => [g.i, ...luoghi(g).map(x => x.b.id)].join()).join('|');
      if (primo.scambi?.length) for (const fissi of [[1], [n - 2], [1, n - 2], gg.map((_, i) => i)]) { const y = riordina(gg, fissi); if (!L.some(z => nome_(z) === nome_(y))) L.push({ ...y, altro: true }); }
      // Una tappa che resta chiusa in mezzo al viaggio occupa il posto dove andrebbe una di quelle che un volo sposta: si prova anche senza, se quel giorno c'è altro da vedere
      const inutili = chiuse(primo.gg).filter(y => y.x.b && !copertina(y.x.b) && luoghi(primo.gg[y.i]).some(x => !chiuso(x.b, piu(start, y.i))));
      if (inutili.length) L.push({ ...primo, gg: primo.gg.map((g, i) => inutili.some(y => y.i === i) ? { ...con(g, luoghi(g).filter(x => !inutili.some(y => y.x === x))), tocca: true } : g), senza: inutili.map(y => ({ ...y.x, g: y.i })), altro: true });
      return L;
    }

    // ——— le date: una notte in più o un giorno in meno ———
    const nome = b => D.bases[b].name;
    function lunghezze(diff) {
      if (!diff) return [{ gg: scritti }];
      const a = vicina(IN), z = vicina(OUT), ult = scritti[scritti.length - 1], pen = scritti[scritti.length - 2];
      // Senza auto la corsa da e per l'aeroporto resta dov'è: il giorno in più è libero, nella stessa città
      const dove = g => g.base || g.i === pen.i && D.bases[g.scritta.stato.pos]?.id;   // dopo l'ultima notte in treno, dove si arriva
      const libero = (in_, k) => { const W = riscritti(i => i > k ? i + 1 : i), g = W[k], b = dove(g); return { in: in_, dove: b, gg: [...W.slice(0, k + 1), { title: `Un giorno in più ${prepA(nome(b))} ${nome(b)}`, art: g.art, base: b, kind: 'transfer', vehicle: g.vehicle, programma: [], i: -1, nuova: true, da: { pos: b, auto: false }, parte: W[k + 1].parte }, ...W.slice(k + 1)] }; };
      const treno = [ult.programma.some(perVolo) && dove(pen), scritti[0].programma.some(daQui) && scritti[0].base];
      if (diff === 1) return [
        treno[0] ? libero('fine', scritti.length - 2) : z && { in: 'fine', dove: z, gg: [...scritti.slice(0, -1), { ...ult, base: z, nuova: true, kind: 'transfer', title: pen.base === z ? `Un giorno in più ${prepA(nome(z))} ${nome(z)}` : `Verso ${nome(z)}`, plan_b: undefined }, { title: 'Rientro da ' + porto(OUT).name, art: 'rientro', base: null, kind: 'departure', programma: [], i: scritti.length, nuova: true, da: { pos: z, auto: auto(ult) } }] },
        treno[1] ? libero('inizio', 0) : a && scritti[0].base && { in: 'inizio', dove: a, gg: (W => [{ title: `Arrivo e notte ${prepA(nome(a))} ${nome(a)}`, art: 'arrivo', base: a, kind: 'arrival', programma: [], i: -1, nuova: true }, { ...W[0], nuova: true, da: { pos: a, auto: true }, title: /arriv/i.test(W[0].title) ? `Verso ${nome(W[0].base)}` : W[0].title }, ...W.slice(1)])(riscritti(i => i + 1)) }
      ].filter(Boolean);
      if (diff === -1) return scritti.flatMap((g, i) => i && i < scritti.length - 1 && g.base && g.base === scritti[i - 1].base && !g.keep && !luoghi(g).some(x => copertina(x.b)) ? [{ meno: g, gg: riscritti(j => j > i ? j - 1 : j).filter((_, j) => j !== i) }] : []);
      return [];
    }
    // I mesi si guardano sulle date vere: con un giorno in più, o una tappa spostata, si può passare al mese dopo
    const aperto = gg => gg.every((g, i) => { const m = Number(piu(start, i).slice(5, 7)); return route.months.includes(m) && g.programma.every(x => !cosa(x) || cosa(x).months.includes(m)); });

    // T = { arrivo, rientro } in minuti (null = non si sa). Restituisce la soluzione che perde meno. pieni: nessun giorno con solo una sosta breve al posto della visita principale
    // Per dire quali orari andrebbero bene si passa di qui 48 volte: le copie dei giorni e l'andata già calcolata si tengono. Nessuno le cambia dopo
    const lunghe = {}, copie = {}, andate = {};
    // chiede: 'luce' = interessa solo se c'è una soluzione senza buio, e quale; 'basta' = solo se c'è. Così per le ore da consigliare non si cerca la migliore di ognuna.
    // A cavallo di due mesi la migliore può cadere in un mese chiuso (aperto): lì si cerca tutto anche con 'basta'
    function risolvi(diff, T, pieni = true, chiede) {
      const una = chiede === 'basta' && start.slice(0, 7) === piu(start, scritti.length + diff - 1).slice(0, 7);
      const strade = lunghe[diff] ||= lunghezze(diff).flatMap(l => ordini(l.gg).map(y => ({ ...l, ...y, scritti: l.gg }))); let bene = null, no = { no: strade.length ? null : 'giorni' };
      for (const b of chiede ? [false] : [false, true]) {   // il buio solo se non c'è altro modo
        for (const [n, l] of strade.entries()) {
          if (l.altro && (T.arrivo == null && T.rientro == null || bene && ![0, 1, 2, 6].some(k => bene.costo[k]))) continue;   // senza voli, o con niente perso e niente spostato, gli altri scambi non servono
          // Chi arriva al giorno 1 del percorso dopo una notte in più non lo guida appena atterrato
          // era: il giorno del programma scritto, prima degli scambi. finoA: a che ora finiva la sua giornata, se era l'ultima
          const k = [diff, n, b].join(), copia = () => { const L = l.gg.map(g => ({ ...g, programma: g.programma.map(x => ({ ...x })) })); L.forEach((g, i) => luoghi(g).forEach((x, j, T) => { x.g = i; x.era = l.scritti.findIndex(h => h.programma.some(y => y.b === x.b)); x.ferma = !!chiuso(x.b, piu(start, i)); x.finoA = j === T.length - 1 ? g.scritta?.fine : 0; })); return L; };
          let gg = copie[k] ||= copia(), a = null, z = null;
          if (T.arrivo != null) { const sola = una && T.rientro == null; a = andate[[k, pieni, T.arrivo, sola]] ||= arrivo(gg, T.arrivo, { buio: b, pieni, una: sola }); if (a.no) { no = { no: a.no, dove: 'arrivo' }; continue; } gg = a.gg; }
          if (T.rientro != null) { z = ritorno(gg, T.rientro, { buio: b, pieni, una, gia: a ? nonFac(a.perse) : 0 }); if (z.no) { no = { no: z.no, dove: 'rientro' }; continue; } gg = z.gg; }
          // Senza voli e con gli stessi giorni il viaggio c'è già in quelle date, anche se finisce in un mese che il percorso non ha: non si rifiuta, così le chiusure si dicono
          if ((diff || a || z) && !aperto(gg)) { no = { no: 'mese' }; continue; }
          const saltate = l.meno ? luoghi(l.meno) : [], saltato = [nonFac(saltate), saltate.length, minuti(saltate)], via = [...(a?.perse || []), ...(z?.perse || [])], ferme = [...via.filter(x => x.ferma), ...(l.senza || [])], restano = pesa([...chiuse(gg).map(y => y.x), ...ferme]);
          // A parità, meno cose cambiate per le chiusure: una giornata scambiata conta meno di una tappa spostata da sola
          const costo = [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => (a?.costo[k] || 0) + (z?.costo[k] || 0) + (saltato[k] || 0) + (restano[k] || 0)), 10 * gg.flatMap(luoghi).filter(x => x.perChiuso).length + (l.scambi || []).reduce((n, x) => n + x.giorni.length, 0)];
          if (l.altro && bene && costo[2] > bene.costo[2]) continue;   // un altro scambio serve a vedere di più: mai al posto di una visita più lunga
          if (una) return { ...l, gg, a, z, costo, buio: b };
          if (!bene || meglio(costo, bene.costo)) bene = { ...l, gg, a, z, costo, buio: b, saltate, primaBase: l.gg[0].base, ultimaBase: l.gg[l.gg.length - 2].base, perse: aperte(via), ferme };
        }
        if (bene || buio === 'never' || buio === 'ok') break;
      }
      return bene || no;
    }
    return { F, L, IN, OUT, capi, porto, uscita, prima, auto, buio, lontano, vicina, nome, luoghi, scritti, aBordo, risolvi, inAnticipo, prova, strada, route, D, start, confine, chiuse, senzaAuto: !scritti.some(auto), N: scritti.length };
  }

  // ——— il risultato: i giorni nuovi, da dare a componi.js, e le frasi che dicono tutto quello che è cambiato ———
  const MOTIVI = {
    tardi: 'ci arrivereste troppo tardi', buio: 'si guiderebbe con il buio', guida: 'troppe ore di guida in un giorno', sera: 'arrivereste in albergo troppo tardi',
    volo: 'non c\'è tempo prima del volo', banco: 'a quell\'ora il noleggio può essere chiuso', traghetto: 'perdereste il traghetto o la barca', corsa: 'perdereste l\'autobus o il treno', lunga: 'la giornata diventa troppo lunga', troppe: 'si perderebbero troppe tappe',
    auto: 'in quel momento non avete l\'auto', strada: 'non sappiamo quanto ci vuole', mese: 'il viaggio finirebbe in un mese in cui non si può fare', giorni: 'questo viaggio non si può allungare o accorciare così'
  };
  const motivo = (O, k) => k === 'auto' && O.senzaAuto ? 'non sappiamo come arrivarci senza auto' : MOTIVI[k];
  const CORSA = { train: 'Il treno', bus: 'L\'autobus', transfer: 'Il transfer' };
  const notturna = m => m >= 1440 ? ' di notte' : '';
  const durata = m => { const h = Math.floor(m / 60), r = m % 60; return [h && (h === 1 ? '1 ora' : h + ' ore'), r && r + ' minuti'].filter(Boolean).join(' e '); };
  const alle = m => { const s = ora(m); return /^01:/.test(s) ? 'all\'' + s : 'alle ' + s; }, le = m => { const s = ora(m); return /^01:/.test(s) ? 'l\'' + s : 'le ' + s; };
  const giorno = s => new Date(s + 'T00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1° ');
  const con = (prep, s) => { const t = giorno(s); return /^(8|11)\b/.test(t) ? { il: 'l\'', al: 'all\'', dal: 'dall\'' }[prep] + t : prep + ' ' + t; };
  const nomi = L => elenco(L.map(x => x.b.name));

  // x = { days, tolte, route, D, tempi, regole, start }; voli = { arrivo: 'aaaa-mm-ggThh:mm', rientro: idem, o solo la data se l'ora non si sa }
  // start conta solo se manca arrivo. voli può mancare: allora si guardano solo i giorni di chiusura. null = non c'è niente da adattare
  function adatta(x, voli) {
    const F = x.regole.flights, con = !!(voli?.arrivo || voli?.rientro);
    if (!F || !con && !x.days.some(d => d.programma.some(t => (t.b || t.l)?.closed_days || (t.b || t.l)?.closed_dates))) return null;
    voli ||= {};
    const A = volo(voli.arrivo, F), Z = volo(voli.rientro, F), start = A ? A.giorno : x.start, O = officina({ ...x, start });
    const N = Z ? giorniTra(start, Z.giorno) + 1 : O.N, diff = N - O.N, T = { arrivo: A?.min ?? null, rientro: Z?.min ?? null };
    const base = { start, giorni: N, previsti: O.N };
    if (Math.abs(diff) > 1) return { ...base, ok: false, perche: N < 1 ? 'Il rientro è prima dell\'arrivo.' : `Questo viaggio dura ${O.N} giorni, tra questi voli ce ne sono ${N}. Si può avere un giorno in più o in meno, non di più.` };
    let S = O.risolvi(diff, T);
    if (!con) { const y = S.no ? null : racconta(O, S, T, diff); return y && y.date.length ? { ...base, ok: true, ...y, date: [...y.date, ...y.dette], frasi: [], cambia: true, offerta: null } : null; }   // dette: le ore che cambiano per una tappa spostata
    // Con una notte in più si perde meno, o il viaggio diventa possibile?
    const offre = () => {
      if (diff > 0) return null;
      const P = O.risolvi(diff + 1, T); if (P.no) return null;
      // Un posto che con una notte in più sarebbe chiuso non torna, e una notte che ne fa perdere un altro non si offre
      const nonViste = s => [...new Set([...s.perse, ...s.saltate, ...s.ferme, ...O.chiuse(s.gg).map(y => y.x)].filter(y => y.b).map(y => y.b))], la = nonViste(P); if (S.no) return { torna: [], buio: false };
      const qui = nonViste(S), torna = qui.filter(b => !la.includes(b)), buio = S.buio && !P.buio;
      return (torna.length || buio) && la.every(b => qui.includes(b)) ? { torna, buio } : null;
    };
    // Se nemmeno una notte in più lo salva, un giorno con la sola sosta breve è meglio di niente
    const notte = S.no && offre();
    if (S.no && !notte) { const x = O.risolvi(diff, T, false); if (!x.no) S = x; }
    if (S.no) {
      const dove = S.dove === 'arrivo' ? `Atterrando ${alle(T.arrivo)}` : S.dove === 'rientro' ? `Con il decollo ${alle(T.rientro)}` : diff < 0 ? 'Con un giorno in meno' : diff > 0 ? 'Con un giorno in più' : 'Con questi voli';
      return { ...base, ok: false, perche: `${dove} questo viaggio non funziona: ${motivo(O, S.no) || MOTIVI.tardi}.`, orari: { arrivo: T.arrivo == null ? null : buoni(O, diff, 'arrivo', T), rientro: T.rientro == null ? null : buoni(O, diff, 'rientro', T) }, offerta: notte };
    }
    return { ...base, ok: true, ...racconta(O, { ...S, gg: O.inAnticipo(S.gg, [...S.perse, ...S.saltate, ...S.ferme].map(y => y.b)) }, T, diff), offerta: S.perse.length || S.saltate.length || S.buio ? offre() : null };
  }

  function racconta(O, S, T, diff) {
    const { F, D, IN, OUT, nome, porto } = O, { a, z, gg } = S, frasi = [], date = [], data = i => piu(O.start, i), N = gg.length;
    const quale = i => `giorno ${i + 1} (${giorno(data(i))})`;
    if (T.arrivo >= 1440) frasi.push(`Atterrate di notte: il giorno 1, e la prima notte in albergo, sono ${con('il', O.start)}.`);
    if (T.rientro >= 1440) frasi.push(`Decollate di notte: l'ultimo giorno è ${con('il', data(N - 1))}.`);
    const a_ = b => `${prepA(nome(b))} ${nome(b)}`, letto = b => a_(b).replace(' (aeroporto)', '') + (b === S.dove ? '' : ', vicino all\'aeroporto');
    if (S.in) frasi.push(`Un giorno in più, ${S.in === 'inizio' ? 'appena arrivati: la prima' : 'alla fine: l\'ultima'} notte è ${letto(gg[S.in === 'inizio' ? 0 : N - 2].base)}.`);
    if (S.meno) frasi.push(`Un giorno in meno: si salta "${S.meno.title}"${S.saltate.length ? ` (${nomi(S.saltate)})` : ''}.`);
    if (a?.letto && S.in !== 'inizio') frasi.push(`La prima notte è ${letto(a.base)}, e non ${a_(S.primaBase)}${a.notte ? ': ci arrivereste troppo tardi' : ''}.`);
    if (a?.domani) frasi.push(`L'auto si ritira la mattina dopo, ${con('il', data(1))}: ${a.fuori > min(F.car_desk_until) ? 'quando uscite dall\'aeroporto il noleggio può essere chiuso' : 'il giorno dell\'arrivo guidereste con il buio'}.`);
    if (z?.letto && S.in !== 'fine') frasi.push(`L'ultima notte è ${letto(z.base)}, e non ${a_(S.ultimaBase)}${z.notte ? ': per il volo partireste nel cuore della notte' : ''}.`);
    if (z?.sera) frasi.push(`L'auto si riconsegna il giorno prima del volo, ${con('il', data(N - 2))}.`);
    // Dove ci si sveglia: nel letto della notte prima, o dove arriva il treno di notte
    const venivo = i => { const y = gg[i - 1], n = !y.base && O.aBordo(y); return n ? O.capi(n)[1] : y.base; };
    const days = gg.map((g, i) => {
      const { scritta, orari, da, fine, partenza, ferma, tocca, sera, domani, parte, atterrato, nuova, i: era, ...d } = g, inFila = j => !gg[j] || gg[j].i - era === j - i;   // il giorno accanto è quello che c'era nel programma scritto
      if (!tocca && !nuova) return pulisci({ ...d, plan_b: d.plan_b && altriGiorni(d.plan_b, inFila(i - 1), inFila(i + 1)) }, d.programma);
      const programma = d.programma.map((x, k) => {
        if (x.bagagli) return null;
        if (x.auto) return { auto: x.auto, at: x.auto === 'ritiro' || d.programma.some(y => y.b) ? ora(su5(orari[k])) : undefined, porto: x.auto === 'ritiro' ? IN : OUT };
        const { nom, mossa, daGiorno, g: _, finoA, perChiuso, era: scritto, ferma: _f, voluta, ...y } = x;
        // La corsa da o per l'aeroporto. Il catalogo non ha gli orari: si dice, e molto presto o molto tardi si dice che può non esserci
        if (orari && x.l && (i === 0 && a && O.capi(x)[0] === IN || i === N - 1 && z && O.capi(x)[1] === OUT)) {
          const v = orari[k], c = CORSA[x.l.by], dove = D.places[O.capi(x)[1]], via = D.places[O.capi(x)[0]];
          if (!c) return y;
          const uno = `${c} ${i ? 'per l\'aeroporto' : 'per ' + dove}`, u = v % 1440, detto = x.back ? x.l.runs_back : x.l.runs, manca = fuoriOrario(x, v), dubbio = detto ? !!manca : u < min(F.wake) || u > min(F.base_until), diversa = x.at == null || Math.abs(v - min(x.at)) > 1;
          if (diversa) y.at = ora(v);
          // Si aspetta la prima corsa, o si prende l'ultima e si aspetta in aeroporto
          const attesa = detto && !manca && (i ? u === min(detto[1]) % 1440 && z.entro - v - x.l.hours * 60 - salto(D, ...O.capi(x), data(i)) : u === min(detto[0]) && v - a.fuori), tipo = c.replace(/^(Il |L')/, '');
          if (diversa || dubbio) y.verifica = true;
          const avviso = x.l.warning ? `Che cosa sappiamo ${detto ? 'delle altre ore ' : ''}è scritto nell'avviso di questa corsa. ` : '';
          if (attesa > 10) frasi.push(i ? `L'ultimo ${tipo} per l'aeroporto parte da ${via} ${alle(v)}: arriverete circa ${su5(attesa)} minuti prima di quando serve.` : `Il primo ${tipo} per ${dove} è ${alle(v)}. Fuori dall'aeroporto sarete verso ${le(a.fuori)}: basta aspettarlo.`);
          else if (manca) frasi.push(`${uno} dovrebbe partire${i ? ` da ${via}` : ''} verso ${le(v)}, ma ${manca.prima != null ? `il primo è ${alle(manca.prima)}` : `l'ultimo è ${alle(manca.ultima)}`}. ${avviso}Se non c'è altro, cercate un albergo vicino all'aeroporto per ${i ? 'l\'ultima' : 'la prima'} notte.`);
          else if (dubbio) frasi.push(`${uno} dovrebbe partire${i ? ` da ${via}` : ''} verso ${le(v)}: non sappiamo se a quell'ora ce n'è ${u >= 180 && u < min(F.wake) ? 'già' : 'ancora'} uno. ${avviso}Controllate gli orari, o cercate un albergo vicino all'aeroporto per ${i ? 'l\'ultima' : 'la prima'} notte.`);
          else if (diversa) frasi.push(`${uno} è verso ${le(v)}${x.at ? ` e non ${alle(min(x.at))}` : ''}: controllate gli orari.`);
          return y;
        }
        if (orari && x.l?.every_min && x.at && orari[k] - min(x.at) > 1) {   // si è preso uno di quelli dopo
          y.at = ora(orari[k]); y.verifica = true;
          frasi.push(`${nomePassaggio(D, x)}: ${le(orari[k]).replace(/^l/, 'verso l')} e non ${alle(min(x.at))}. Ce n'è uno più o meno ogni ${durata(x.l.every_min).replace(/^1 ora/, 'ora')}: controllate gli orari.`);
        }
        if (!orari || !x.b) return y;
        const v = orari[k];
        if (chiuso(x.b, data(i))) { if (nom != null && Math.abs(v - nom) > 1 && x.at) y.at = ora(v); return y; }   // chiuso: si dice sotto, e la sua ora non interessa a nessuno
        if (y.inPiu) { y.at = ora(v); frasi.push(`Atterrate presto: il ${quale(i)} abbiamo aggiunto ${x.b.name}, verso ${le(v)}, dopo aver lasciato i bagagli in albergo.`); }
        else if (mossa) { y.at = ora(v); (perChiuso ? date : frasi).push(`${x.b.name}${perChiuso ? ` (${chiuso(x.b, data(daGiorno))} è chiuso)` : ''}: ${scritto === i ? 'resta' : 'ora è'} il ${quale(i)}, verso ${le(v)}${scritto === i ? '' : `, e non il giorno ${scritto + 1}`}${d.programma.find(z => z.mossa) === x && atterrato ? ', dopo aver lasciato i bagagli in albergo' : ''}.`); }
        else if (nom != null && Math.abs(v - nom) > 1 && (x.at || Math.abs(v - nom) > F.late_min)) { y.at = ora(v); if (Math.abs(v - nom) > F.late_min) frasi.push(`${x.b.name}: si comincia ${alle(v)}${x.at ? ` e non ${alle(min(x.at))}` : ''}.`); }
        return y;
      }).filter(Boolean);
      const prima = O.scritti[era], via = prima ? O.luoghi(prima).filter(x => !programma.some(y => y.b === x.b)) : [];
      const estremo = i === 0 || i === N - 1, letto = prima && prima.base !== d.base, cambia = via.length || letto || programma.some(x => x.auto);
      const out = { ...d }, deposito = d.programma.findIndex(x => x.bagagli);
      if (deposito >= 0) out.bagagli = deposito;   // prima di quale tappa si passa dall'albergo: i km e il percorso lo contano (componi.js, app.js)
      if (nuova || programma.length !== prima.programma.length || via.length || letto) delete out.drive_h;   // contava altre tappe
      const bordo = !d.base && i < N - 1 && O.aBordo(d);   // un giorno che finisce su un treno di notte non ha un letto da mettere nel titolo
      if (bordo) { if (via.length) out.title = `${i ? 'Verso' : 'Arrivo, poi verso'} ${D.places[O.capi(bordo)[1]]}, di notte`; }
      else if (via.length || letto && i < N - 1 && !nuova) out.title = i === 0 ? `Arrivo e notte ${a_(d.base)}` : i === N - 1 ? 'Rientro da ' + porto(OUT).name : letto || prima.base !== venivo(i) ? `Verso ${nome(d.base)}` : `${nome(d.base)} e dintorni`;
      if (S.in && d.base !== S.dove && i === (S.in === 'inizio' ? 0 : N - 2)) out.title = i ? `Verso ${nome(d.base)}` : `Arrivo e notte ${a_(d.base)}`;
      // Il piano B parla del giorno com'era: resta se c'è ancora qualcosa che dipende dal tempo
      const altroModo = i === 0 && (a?.domani || a?.letto) || i === N - 1 && (z?.sera || z?.letto);
      if ((altroModo || cambia && (estremo || via.length)) && !programma.some(x => (x.b || x.l)?.weather)) delete out.plan_b;
      if (i === 0 && a?.domani) out.vehicle = 'public';
      if (i === N - 1 && z?.sera) out.vehicle = 'public';
      if (out.plan_b && prima) out.plan_b = altriGiorni(out.plan_b, inFila(i - 1), inFila(i + 1));
      return pulisci(out, programma);
    });
    // Due giorni non hanno mai lo stesso titolo: chi legge non li distinguerebbe, e una nota segue il suo giorno dal titolo (note.js). Cambia quello scritto qui, mai quello del catalogo
    const scrittoQui = days.map((d, i) => d.title !== O.scritti[gg[i].i]?.title), presi = new Set(days.filter((_, i) => !scrittoQui[i]).map(d => d.title));
    days.forEach((d, i) => { if (!scrittoQui[i]) return;
      if (presi.has(d.title)) d.title = (/ e dintorni$/.test(d.title) ? [`Una giornata ${a_(d.base)}`, `Un altro giorno ${a_(d.base)}`] : /^Verso /.test(d.title) ? [`In viaggio v${d.title.slice(1)}`, `Ancora v${d.title.slice(1)}`] : []).find(t => !presi.has(t)) || d.title;
      presi.add(d.title); });
    // Le giornate scambiate perché una tappa sarebbe stata chiusa. Con i voli un giorno scambiato può perdere delle tappe e cambiare titolo: si dice anche quello nuovo, che è quello che si legge nel programma
    // Se con i voli la tappa non ci sta nemmeno lì, lo scambio serve a perdere solo quella e non anche un'altra: si dice insieme, una volta sola
    const andate = new Set();
    date.unshift(...(S.scambi || []).map(({ perche, giorni }) => {
      const cosa = elenco(perche.map(({ x, quando }) => `${x.b ? x.b.name : nomePassaggio(D, x)} (${quando} ${x.b ? 'è chiuso' : 'non c\'è'})`)), perso = perche.every(({ x }) => x.b && S.perse.some(y => y.b === x.b)), molti = giorni.length > 2;
      if (perso) perche.forEach(({ x }) => andate.add(x.b));
      return `${cosa}: ${perso ? `con questi voli non ci sta nemmeno negli altri giorni. ${molti ? 'Abbiamo cambiato l\'ordine dei giorni' : 'Abbiamo scambiato due giorni'} per perdere il meno possibile` : `per questo ${molti ? 'abbiamo cambiato l\'ordine dei giorni' : 'abbiamo scambiato due giorni'}`}. ${giorni.map(x => `"${x.title}" ora è il ${quale(x.i)}${days[x.i].title === x.title ? '' : `, e si chiama "${days[x.i].title}"`}`).join(', ')}.`;
    }));
    // Quello che resta in un giorno in cui è chiuso si dice, e la tappa lo porta con sé
    const ferme = O.chiuse(gg);
    for (const { x, i } of ferme.filter(y => y.x.l)) {
      const n = chiuso(x.l, data(i)), insieme = ferme.filter(y => y.i === i && y.x.l === x.l); days[i].programma.forEach((y, k, L) => { if (y.l === x.l && !!y.back === !!x.back) L[k] = { ...y, chiuso: n }; });
      if (insieme[0].x === x) date.push(`${nomePassaggio(D, x)}${insieme.length > 1 ? ' e ritorno' : ''}, ${quale(i)}: ${n === con('il', data(i)) ? 'quel giorno' : n} non c'è, e cambiare l'ordine dei giorni non basta. Con questa data serve un altro modo per fare questo tratto.`);
    }
    for (const { x, i } of ferme.filter(y => y.x.b)) { const n = chiuso(x.b, data(i)); for (const L of [days[i].programma, days[i].tappe]) L.forEach((y, k) => { if (y.b === x.b) L[k] = { ...y, chiuso: n }; }); date.push(`${x.b.name}, ${quale(i)}: ${n === con('il', data(i)) ? 'quel giorno' : n} è chiuso, e negli altri giorni non ci sta. In questa data non si può visitare.`); }
    for (const x of S.ferme) date.push(`${x.b.name}: ${chiuso(x.b, data(x.g))} è chiuso, e negli altri giorni non ci sta. L'abbiamo tolto dal programma.`);
    const cause = { ...a?.perche, ...z?.perche }, gruppi = {};
    for (const x of S.perse) if (!andate.has(x.b)) (gruppi[cause[x.b.id] || ''] ||= []).push(x);
    for (const [c, L] of Object.entries(gruppi)) frasi.push(`Non ${L.length > 1 ? 'ci stanno' : 'ci sta'}: ${nomi(L)}${c ? ` (${motivo(O, c)})` : ''}.`);
    if (S.buio) frasi.push(`Un tratto si guida dopo il tramonto: ${D.dest.driving?.dark ? 'qui è meglio evitarlo' : 'non abbiamo trovato indicazioni, quindi è meglio evitarlo'}.`);
    const arrivoTesto = a && { ora: ora(T.arrivo), fuori: ora(a.fuori), strada: ora(a.parte), auto: O.auto(O.scritti[0]) && !a.domani, base: gg[0].base, bagagli: gg[0].programma.some(x => x.bagagli) };
    const rientroTesto = z && { ora: ora(T.rientro), entro: ora(z.entro), auto: z.auto == null ? null : ora(z.auto), ferma: ora(z.ferma), sera: z.sera };
    return { days, dette: frasi, frasi: frasi.length ? frasi : [date.length ? 'Per i voli non cambia altro.' : 'Con questi orari il programma resta com\'è scritto.'], cambia: !!(frasi.length || date.length), date, chiuse: [...ferme.map(y => y.x.b || y.x.l), ...S.ferme.map(x => x.b)], perse: S.perse.map(x => x.b), volo: { arrivo: arrivoTesto, rientro: rientroTesto }, conti: conti(O, T), taxi: { arrivo: !!a?.domani, rientro: !!z?.sera } };
  }
  // Il piano B è scritto per i giorni in fila com'erano. Se quello prima o quello dopo ora è un altro, "si scambia con il giorno dopo" diventa "con un altro giorno", e le frasi che parlano di ieri o di domani se ne vanno. "La sera prima" e "il giorno prima", per controllare o prenotare, valgono sempre
  function altriGiorni(testo, prima, dopo) {
    if (prima && dopo) return testo;
    const frasi = testo.replace(/([.!?])\s+/g, '$1\u0000').split('\u0000').map(f => f.replace(/(scambi\p{L}*(?: questo giorno)? con) il (giorno dopo|giorno prima|prossimo)/u, (tutto, x, quale) => (quale === 'giorno prima' ? prima : dopo) ? tutto : x + (/questo giorno/.test(x) ? ' un altro' : ' un altro giorno')));
    return frasi.filter(f => (prima || !/(^|[^\p{L}])(ieri|se il giorno prima)($|[^\p{L}])/iu.test(f)) && (dopo || !/(^|[^\p{L}])domani($|[^\p{L}])/iu.test(f))).join(' ') || undefined;
  }
  const pulisci = (d, programma) => { const p = programma.map(({ nom, g, mossa, daGiorno, finoA, perChiuso, era, ferma, voluta, ...x }) => x); return { ...d, programma: p, tappe: p.filter(x => x.b) }; };
  const conti = (O, T) => T.arrivo == null && T.rientro == null ? '' : `Abbiamo contato ${[T.arrivo != null && `${durata(O.uscita)} per uscire dall'aeroporto`, O.auto(O.scritti[0]) && `${durata(O.F.car_out_min)} per ${T.arrivo == null ? 'riconsegnare' : 'ritirare'} l'auto`, T.rientro != null && `${durata(O.prima(O.OUT))} in aeroporto prima del decollo`].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' e $1')}. Sono stime prudenti: controllate cosa chiede la compagnia.`;

  // Le ore che vanno bene per uno dei due voli, ogni mezz'ora. intere = solo quelle che non fanno perdere niente.
  // fuori = un insieme: con intere, le tappe facoltative non contano, e ci finiscono quelle che a quelle ore restano fuori
  function buoni(O, diff, dove, T, intere, fuori) {
    const L = [];
    for (let m = min(O.F.night_until); m < min(O.F.night_until) + 1440; m += 30) {
      const S = O.risolvi(diff, { ...T, [dove]: m }, true, intere ? 'luce' : 'basta'); if (S.no || S.buio) continue;
      const perse = intere ? [...S.perse, ...S.saltate].map(y => y.b) : [];
      if (intere && perse.some(b => !fuori || !b.optional)) continue;
      if (intere) perse.forEach(b => fuori?.add(b));
      const u = L[L.length - 1]; if (u && u[1] === m - 30) u[1] = m; else L.push([m, m]);
    }
    return L;
  }
  // "entro le 14:30", "dalle 09:00 in poi", "a qualsiasi ora"
  function fasce(L, F) {
    const da = min(F.night_until), a = da + 1410;
    return elenco(L.map(([x, y]) => x === da && y === a ? 'a qualsiasi ora' : x === da ? `entro ${le(y)}${notturna(y)}` : y === a ? `da${le(x).replace(/^le /, 'lle ').replace(/^l'/, 'll\'')} in poi` : `tra ${le(x)} e ${le(y)}${notturna(y)}`)).replace(' e tra', ' o tra').replace(' e da', ' o da');
  }
  const tutte = (x, dove, intere, fuori) => buoni(officina(x), 0, dove, {}, intere, fuori);
  // Le ore buone per i due voli insieme: atterrare tardi e decollare presto possono andar bene da soli e non insieme, perché la tappa che l'ultimo giorno perde va al primo, o al contrario.
  // Si provano gli orari ai bordi: dove insieme non va si stringe quello che toglie meno voli (fra le 23 e le 7 ce ne sono pochi, e contano un quarto). Se non c'è un orario che fa vedere tutto le tappe facoltative non contano, e fuori dice quali
  function insieme(x) {
    const O = officina(x), fuori = new Set(), prova = {}; let largo = false;
    const una = dove => { const L = buoni(O, 0, dove, {}, true); if (L.length) return L; largo = true; return buoni(O, 0, dove, {}, true, fuori); };
    const orari = { arrivo: una('arrivo'), rientro: una('rientro') }, { arrivo: A, rientro: Z } = orari;
    const perse = (m, n) => prova[[m, n]] ||= (S => S.no || S.buio ? [null] : [...S.perse, ...S.saltate].map(y => y.b))(O.risolvi(0, { arrivo: m, rientro: n }, true, 'luce')), va = (m, n) => perse(m, n).every(b => b && largo && b.optional);
    // Un bordo (la fascia, 0 l'inizio o 1 la fine) spostato verso l'interno finché con l'altro orario va; null = mai
    const stringi = ([L, i, k], bene) => { for (let m = L[i][k], n = 0; m >= L[i][0] && m <= L[i][1]; n += (m + 60) % 1440 < 480 ? .25 : 1, m += k ? -30 : 30) if (bene(m)) return { n, fai: () => { L[i][k] = m; } }; return { n: 1e3, fai: () => L.splice(i, 1) }; };
    const bordi = L => L.flatMap((_, i) => [[L, i, 0], [L, i, 1]]);
    for (let male = true; male && A.length && Z.length;) {
      male = false;
      for (const a of bordi(A)) for (const z of bordi(Z)) if (!male && !va(a[0][a[1]][a[2]], z[0][z[1]][z[2]])) {
        const m = a[0][a[1]][a[2]], n = z[0][z[1]][z[2]], x = stringi(a, t => va(t, n)), y = stringi(z, t => va(m, t)); (x.n < y.n ? x : y).fai(); male = true;
      }
    }
    if (largo) for (const [m, n] of bordi(A).flatMap(a => bordi(Z).map(z => [a[0][a[1]][a[2]], z[0][z[1]][z[2]]]))) perse(m, n).forEach(b => fuori.add(b));
    return { ...orari, fuori };
  }

  // Chi legge oggi un orario trova ancora quello di prima: finché il nuovo non è in vigore, su una corsa di un giorno dopo si dice. '' = niente da dire
  const orarioNuovo = (x, giorno) => { const [quando, prima] = x.cambio || []; return quando && giorno >= quando && new Date().toISOString().slice(0, 10) < quando ? `È l'orario nuovo, che vale ${con('dal', quando)} ${quando.slice(0, 4)}: fino ${con('al', piu(quando, -1))} si parte ${alle(min(prima))}.` : ''; };

  const api = { adatta, nelGiorno, giornata, contro, alTramonto, colSole, conDate, oraDetta, orarioNuovo, tutte, insieme, fasce, elenco, chiuso, chiusure, fuso, salto, officina, sole, cielo, volo, giorno1, ora, min, piu, giorniTra, scartoUTC, strade, MOTIVI };
  if (typeof module === 'object') module.exports = api; else root.Voli = api;
})(this);
