// Prove dell'abbinamento: i casi con una risposta precisa su quattro percorsi fissi, le regole generali su tutto il catalogo. Uso: node strumenti/prova-abbina.js
const fs = require('fs'), path = require('path'), A = require('../abbina.js'), C = require('../componi.js');
const dir = path.join(__dirname, '..', 'catalogo');
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto))); };

const leggi = async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));

// Serve catalogo/sommario.json aggiornato: prima si lancia build.ps1
A.carica(leggi).then(async cat => {
  // Il catalogo intero come lo vede l'app: anche il costo al giorno si calcola qui (Componi.prezza), nel sommario lo scrive build.ps1
  const regole = await leggi('regole.json'), prezzata = async id => { const D = await A.completa(leggi, id), tempi = await leggi(id + '/tempi.json'); return { ...D, routes: D.routes.filter(x => !x.retired).map(x => C.prezza(x, D, tempi, regole.limits.local_min)) }; };
  const intero = { regole, destinazioni: await Promise.all((await leggi('indice.json')).destinations.map(prezzata)) };
  const R = cat.regole.matching, base = { mese: 7, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 };
  // Una destinazione o un percorso nuovo può dare, giustamente, un'altra risposta a questi casi: qui contano solo questi quattro percorsi
  const fisse = ['albania-sud', 'croazia', 'islanda'], percorsi = ['al-canyon-riviera', 'hr-laghi-canyon', 'is-ring-road', 'is-selvaggia'];
  // Anche il costo al giorno è fisso: quello vero cambia con i prezzi del catalogo
  const alGiorno = { 'al-canyon-riviera': 72 };
  const fissi = L => L.filter(D => fisse.includes(D.id)).map(D => ({ ...D, routes: D.routes.filter(x => percorsi.includes(x.id)).map(x => ({ ...x, cost: undefined, budget_day_eur: alGiorno[x.id] ?? null })) }));
  // Quattro percorsi e tre proposte: con cinque si vedrebbero sempre tutti, e «quello che manca» non capiterebbe mai
  const tre = { ...cat, regole: { ...cat.regole, matching: { ...R, options_max: 3 } }, destinazioni: fissi(cat.destinazioni) };
  const p = r => A.proponi(tre, { ...base, ...r }), vicini = r => A.quasi(tre, { ...base, ...r }), ids = o => o.map(x => x.id);
  let o;
  // I casi del brief, sezione 9, sui quattro percorsi fissi
  o = p({ mese: 7, giorni: 7, budget: 0, clima: 2, fatica: 2 });
  prova('luglio, 7 giorni, budget basso, caldo: Albania per prima', o[0]?.id === 'al-canyon-riviera', ids(o));
  prova('  il canyon dell\'Osum è facoltativo, con alternativa', o[0]?.facoltative.some(b => b.id === 'al-osum' && b.alternative), o[0]?.facoltative);
  prova('  il giorno in più è segnalato', o[0]?.scarto === 1, o[0]?.scarto);
  o = p({ mese: 6, giorni: 8 }); prova('giugno, 8 giorni: c\'è la Croazia', ids(o).includes('hr-laghi-canyon'), ids(o));
  o = p({ mese: 9, giorni: 11, clima: 0 }); prova('settembre, 11 giorni, freddo: Islanda per prima', o[0]?.id === 'is-ring-road', ids(o));
  // Il brief, sezione 5: dove fa molto caldo lo si dice sulla proposta (matching.very_hot_c). In Albania a luglio la massima media è 33, in Islanda a settembre no
  o = [p({ mese: 7, giorni: 7, budget: 0, clima: 2, fatica: 2 })[0], p({ mese: 9, giorni: 11, clima: 0 })[0]]; prova('dove fa molto caldo la proposta lo sa, dove no', o[0]?.moltoCaldo === true && o[1]?.moltoCaldo === false, o.map(x => [x?.id, x?.tmax, x?.moltoCaldo]));
  o = p({ mese: 11, giorni: 7, budget: 0, clima: 2 }); prova('novembre al caldo: nessun viaggio', !o.length, ids(o));
  o = p({ mese: 3, giorni: 7, clima: 0 }); prova('marzo al freddo: nessun viaggio', !o.length, ids(o));
  let q = vicini({ mese: 11 }); prova('novembre: si propone il mese più vicino, settembre', q[0]?.cambi.mese === 9, q.map(x => [x.cambi, x.o.id]));
  q = vicini({ giorni: 5 }); prova('5 giorni: si propone la durata vera del viaggio, 8 giorni, e non i 7 che bastano a farlo uscire', q[0]?.cambi.giorni === 8 && p({ giorni: 7 }).some(x => x.id === q[0].o.id), q.map(x => [x.cambi, x.o.id]));
  q = vicini({ mese: 11, giorni: 5 }); prova('novembre, 5 giorni: servono due cambi', q.length && Object.keys(q[0].cambi).length === 2, q.map(x => [x.cambi, x.o.id]));

  // Lo stesso viaggio, una volta con un costo appena oltre il budget e una senza: davanti quello che si sa. E chi non si sa si propone comunque
  const doppio = costo => ({ ...tre, destinazioni: tre.destinazioni.filter(D => D.id === 'albania-sud').map(D => ({ ...D, routes: [{ ...D.routes[0], id: 'ignoto', budget_day_eur: null }, { ...D.routes[0], id: 'noto', budget_day_eur: costo }] })) });
  o = A.proponi(doppio(R.budget_day_eur[0] + 5), { ...base, budget: 0 }); prova('un costo da calcolare viene dopo uno vero appena oltre il budget, ma c\'è', ids(o).join() === 'noto,ignoto', ids(o));

  // Due viaggi quasi uguali non stanno vicini se ce n'è un altro che va quasi altrettanto bene. Uno che va molto peggio non passa davanti solo perché è diverso
  const gemelli = altro => A.proponi({ ...tre, destinazioni: tre.destinazioni.filter(D => D.id !== 'islanda').map(D => ({ ...D, routes: D.id === 'croazia' ? [{ ...D.routes[0], ...altro }] : [D.routes[0], { ...D.routes[0], id: 'gemello' }].map(x => ({ ...x, wild: 3 })) })) }, { ...base, mese: 6 });
  o = [{ budget_day_eur: 72, wild: 2 }].map(gemelli);
  prova('le proposte sono diverse: tra due viaggi gemelli si mette quello di un altro posto, anche con qualche punto in meno', ids(o[0]).join() === 'al-canyon-riviera,hr-laghi-canyon,gemello' && o[0][1].punti < o[0][2].punti, o.map(L => L.map(x => [x.id, x.punti])));
  // Un secondo viaggio nello stesso posto, ma con altre tappe, resta davanti a uno di un altro posto che vale più di 25 punti in meno
  const cugini = tmax => A.proponi({ ...tre, destinazioni: tre.destinazioni.filter(D => D.id !== 'islanda').map(D => { const x = { ...D.routes[0], wild: 3 }; return D.id === 'croazia' ? { ...D, routes: [{ ...x, budget_day_eur: 72, wild: 1, climate: { tmax_c: Array(12).fill(tmax), tmin_c: Array(12).fill(10) } }] }
    : { ...D, blocks: { ...D.blocks, ...Object.fromEntries(Object.values(D.blocks).map(b => [b.id + '-altro', { ...b, id: b.id + '-altro' }])) }, routes: [x, { ...x, id: 'cugino', days: x.days.map(d => ({ ...d, stops: d.stops.map(s => s.block ? { ...s, block: s.block + '-altro' } : s) })) }] }; }) }, { ...base, mese: 6 });
  o = [R.tmax_c[1] + 2, R.tmax_c[1] - 2].map(cugini);
  prova('  ma non se va molto peggio', ids(o[0]).join() === 'al-canyon-riviera,hr-laghi-canyon,cugino' && ids(o[1]).join() === 'al-canyon-riviera,cugino,hr-laghi-canyon' && o[1][1].punti - o[1][2].punti > 25, o.map(L => L.map(x => [x.id, x.punti])));

  // Un percorso può avere un clima suo, diverso da quello della destinazione
  const alFreddo = clima => A.proponi({ ...tre, destinazioni: tre.destinazioni.filter(D => D.id === 'albania-sud').map(D => ({ ...D, routes: [{ ...D.routes[0], ...(clima ? { climate: { tmax_c: Array(12).fill(4), tmin_c: Array(12).fill(-3) } } : {}) }] })) }, { ...base, clima: 0 });
  o = [alFreddo(false), alFreddo(true)]; prova('il clima di un percorso vale più di quello della destinazione', !o[0].length && o[1][0]?.tmax === 4 && o[1][0].tmin === -3 && o[1][0].dClima === 0, o.map(L => L.map(x => [x.id, x.tmax])));

  // "Solo viaggi senza auto": gli stessi quattro percorsi, con la Croazia in treno, poi con una guida, poi in treno con un giorno in auto
  const mezzi = (vehicle, cost) => ({ ...tre, destinazioni: tre.destinazioni.map(D => D.id !== 'croazia' ? D : { ...D, routes: D.routes.map(x => ({ ...x, vehicle, cost })) }) }), a6 = { ...base, mese: 6, senza: true };
  o = [['car'], ['public'], ['guided'], ['public', { km: 80, car_days: 1 }]].map(([v, c]) => A.proponi(mezzi(v, c), a6)); prova('senza auto: solo i viaggi in cui nessuno guida, neanche per un giorno', o.map(ids).join('|') === '|hr-laghi-canyon|hr-laghi-canyon|', o.map(ids));
  prova('  i punti non cambiano, e chi non lo chiede vede tutto come prima', o[1][0].punti === A.proponi(mezzi('public'), { ...a6, senza: false }).find(x => x.id === 'hr-laghi-canyon').punti && ids(A.proponi(tre, { ...a6, senza: false })).join() === ids(p({ mese: 6 })).join(), o[1]);
  o = [A.quasi(mezzi('public'), { ...a6, mese: 7, giorni: 11 }), A.cambi(mezzi('public'), { ...a6, giorni: 11 })]; prova('  anche se bisogna cambiare qualcosa, l\'auto non torna', o[0].length && o[0].every(x => x.o.id === 'hr-laghi-canyon') && o[1].length, [o[0].map(x => [x.cambi, x.o.id]), o[1]]);
  prova('  e mentre si risponde si sa se ce ne sono', A.esce(mezzi('public'), a6) && !A.esce(tre, a6) && A.esce(tre, { ...a6, senza: false }), [A.esce(mezzi('public'), a6), A.esce(tre, a6)]);
  const conAuto = intero.destinazioni.flatMap(D => D.routes.filter(x => x.days.some(d => ['car', '4x4'].includes(d.vehicle || x.vehicle)) !== !!A.giorniAuto(x)).map(x => x.id)); prova('  giorni in auto: giusti su tutto il catalogo', !conAuto.length, conAuto);

  // Mese flessibile
  const set = A.MESI.indexOf('settembre') + 1, uno = (r, dal) => A.proponi(tre, { ...base, mese: 0, ...r }, dal).find(x => x.id === 'hr-laghi-canyon');
  o = uno(); prova('flessibile: la Croazia, con tutti i mesi in cui va bene', o && o.mesi.length && o.mesi.every(m => p({ mese: m }).some(x => x.id === o.id)) && A.MESI.every((_, i) => o.mesi.includes(i + 1) || !A.valuta(o.route, o.D, { ...base, mese: i + 1 }, R)), o?.mesi);
  prova('  il mese proposto è uno di quelli, con i punti più alti', o && o.mesi.includes(o.mese) && o.mesi.every(m => A.valuta(o.route, o.D, { ...base, mese: m }, R).punti <= o.punti), o && [o.mese, o.punti]);
  prova('  a parità, il primo che arriva da oggi', o && uno({}, 1).mese < uno({}, set).mese && uno({}, set).mese === set, [uno({}, 1)?.mese, uno({}, set)?.mese]);
  q = vicini({ mese: 0, giorni: 5 }); prova('  se non c\'è niente, non si propone di cambiare mese', q.length && q.every(x => !('mese' in x.cambi)), q.map(x => x.cambi));

  // Treni, traghetti e voli: un viaggio finto, costruito sulla Croazia
  const finto = (cambia = () => {}) => {
    const c = JSON.parse(JSON.stringify({ regole: cat.regole, destinazioni: fissi(intero.destinazioni).filter(D => D.id === 'croazia') })), D = c.destinazioni[0], x = D.routes[0];
    D.links = { 'hr-traghetto': { id: 'hr-traghetto', by: 'ferry', from: 'skradin', to: 'slunj', both_ways: true, hours: 2, months: [5, 6, 7], weather: true, cost_eur: 15 } };
    x.days[2].stops = [{ link: 'hr-traghetto', at: '08:00' }, ...x.days[2].stops, { link: 'hr-traghetto', back: true }];
    x.days[0].stops = [{ link: 'hr-traghetto' }];
    cambia(D, x); return c;
  };
  const f = (cambia, rr) => A.proponi(finto(cambia || undefined), { ...base, ...rr })[0];
  o = f(); prova('traghetto: il viaggio si propone, con i passaggi al loro posto', o && o.days[2].programma[0].l && o.days[2].tappe.every(t => t.b) && o.passaggi.length === 3, o);
  prova('  nome e biglietti', o && A.nomePassaggio(o.D, o.passaggi[2]) === 'Traghetto da Slunj a Skradin' && o.biglietti === 45, o && [A.nomePassaggio(o.D, o.passaggi[2]), o.biglietti]);
  prova('  un giorno di solo viaggio va bene', o && o.days[0].programma.length === 1 && !o.days[0].tappe.length);
  prova('  se non parte in quel mese, niente viaggio', f() && !f(null, { mese: 8 }) && !!A.proponi({ ...tre, destinazioni: tre.destinazioni.filter(D => D.id === 'croazia') }, { ...base, mese: 8 }).length);
  o = f((D, x) => { x.days[2].stops = [x.days[2].stops[1], { link: 'hr-traghetto' }, { block: 'hr-visovac' }, { link: 'hr-traghetto', back: true }]; D.blocks['hr-visovac'].months = [6]; });
  prova('  tolta l\'isola, spariscono andata e ritorno', o && o.tolte.some(t => t.b.id === 'hr-visovac') && o.days[2].programma.length === 1, o && o.days[2].programma);
  // Le corse che portavano solo a una tappa tolta: programmi inventati, scritti con le sigle. Le maiuscole sono corse, da dove a dove; le minuscole visite
  const giorno = s => s.split(' ').map(k => /^[a-z]/.test(k) ? { b: k } : { l: { id: k, from: k[0], to: k[1] }, at: '09:00' }), resta = (s, ...via) => A.tieni(giorno(s), x => !via.includes(x.b)).map(x => x.b || x.l.id).join(' ');
  prova('  anche se si torna con un\'altra corsa, o in due passi', resta('AB uno BA due', 'uno') === 'due' && resta('AB BC uno CA due', 'uno') === 'due' && resta('AB BC uno CB BA', 'uno') === '' && resta('AB uno BC due CA', 'uno', 'due') === '');
  prova('  ma non se resta qualcosa da vedere, se si va a dormire altrove o se il giro era scritto senza visite', resta('AB uno due BA', 'uno') === 'AB due BA' && resta('AB uno BC due CA', 'uno') === 'AB BC due CA' && resta('AB uno BC', 'uno') === 'AB BC' && resta('AB BA uno due', 'uno') === 'AB BA due' && resta('uno AB BA', 'uno') === 'AB BA');

  // Tutte le combinazioni: i filtri duri non si passano mai
  const guai = new Set(), da = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  // Le proposte dal sommario devono essere le stesse del catalogo intero
  const succo = os => JSON.stringify(os.map(o => [o.id, o.punti, o.fatica, o.oltre, o.ingressi, o.biglietti, o.senzaPrezzo.map(b => b.name), o.tolte.map(t => [t.b.name, t.perche]), o.facoltative.map(b => b.name), o.passaggiSenzaPrezzo.map(x => A.nomePassaggio(o.D, x))]));
  let n = 0, vuote = 0, mute = 0, diverse = 0, lista = 0;
  // Quando non esce niente: i viaggi vicini ci sono sempre, con il cambio detto escono davvero, e il cambio dice com'è il viaggio (durata e clima)
  const peso = { giorni: 4, mese: 2, fatica: 2, selvaggio: 2, clima: 1, budget: 1 }, grosso = (r, c) => Object.entries(c).some(([k, v]) => { const d = Math.abs(v - r[k]); return (k === 'mese' ? Math.min(d, 12 - d) : d) > peso[k]; });
  let coppie = 0; const storte = [], vicine = (r, cat) => {
    const Q = A.quasi(cat, r, 12), no = (c, m) => c || storte.push([m, r]); if (!Q.length) return mute++;
    for (const { cambi, o } of Q) {
      no(Object.entries(cambi).every(([k, v]) => v !== r[k]) && A.proponi(cat, { ...r, ...cambi }, 12).some(x => x.id === o.id), 'il cambio non fa uscire ' + o.id);
      if ('clima' in cambi) no(cambi.clima === o.clima, 'clima ' + o.id); if ('giorni' in cambi && o.route.days.length <= R.days[1]) no(Math.abs(cambi.giorni - o.route.days.length) === 0, 'durata ' + o.id);
    }
    // Due cambi in mezzo a cambi singoli: solo piccoli, e solo se quelli singoli sono grossi
    const soli = Q.filter(x => Object.keys(x.cambi).length === 1); if (soli.length && soli.length < Q.length) { coppie++; no(soli.every(x => grosso(r, x.cambi)) && !grosso(r, Q[0].cambi), 'due cambi piccoli'); }
    const visti = Q.map(x => x.o.id), L = A.cambi(cat, r, 12, visti); lista += L.length;
    for (const { k, v, n } of L) { const P = A.proponi(cat, { ...r, [k]: v }, 12); no(P.length === n && P.some(o => !visti.includes(o.id)), `${k} ${v}: ${n} viaggi`); }
    no(new Set(L.map(x => x.k)).size === L.length && Q.length <= R.options_max && new Set(visti).size === visti.length, 'doppi');
  };
  for (const mese of da(1, 12)) for (const giorni of da(...R.days)) for (const budget of da(0, 2)) for (const clima of da(0, 2)) for (const selvaggio of da(1, 5)) for (const fatica of da(1, 5)) {
    const os = A.proponi(cat, { mese, giorni, budget, clima, selvaggio, fatica }); n++; if (succo(os) !== succo(A.proponi(intero, { mese, giorni, budget, clima, selvaggio, fatica }))) diverse++; if (!os.length) { vuote++; if (n % 31 === 0) vicine({ mese, giorni, budget, clima, selvaggio, fatica }, cat); }
    if (os.length > R.options_max) guai.add('troppe proposte');
    for (const x of os) {
      if (!x.route.months.includes(mese)) guai.add('mese ' + x.id);
      if (Math.abs(x.route.days.length - giorni) > R.days_shift) guai.add('durata ' + x.id);
      if (Math.abs(x.clima - clima) === 2) guai.add('clima opposto ' + x.id);
      if (x.fatica > fatica) guai.add('fatica ' + x.id);
      for (const { b } of x.days.flatMap(d => d.tappe)) {
        if (!b.months.includes(mese)) guai.add('tappa chiusa ' + b.id);
        if (b.difficulty > fatica && !(b.optional && b.alternative)) guai.add('tappa faticosa ' + b.id);
      }
    }
  }
  // Le domande dicono prima quali risposte non hanno ancora un viaggio: deve essere vero, con le altre risposte date o ancora libere
  const campi = { mese: da(0, 12), giorni: da(...R.days), budget: da(0, 2), clima: da(0, 2), selvaggio: da(1, 5), fatica: da(1, 5) }, K = Object.keys(campi), bugie = [];
  const forza = (r, c) => { const k = K.find(k => r[k] == null); return k ? campi[k].some(v => forza({ ...r, [k]: v }, c)) : A.proponi(c, r, 12).length > 0; };
  let provate = 0, chiuse = 0, seme = 7; const caso = L => L[(seme = seme * 16807 % 2147483647) % L.length];
  // Un "no" e due cambi piccoli insieme devono capitare: si cercano sui quattro percorsi fissi. Sul catalogo vero conta solo che niente sia sbagliato, perché con più viaggi possono sparire
  for (let i = 0; i < 1200; i++) {
    const r = {}, quante = 2 + i % 5, c = i % 3 ? cat : tre; for (const k of K.slice(0, quante)) r[k] = caso(campi[k]); if (i % 4 === 0) delete r[caso(K.slice(0, quante))];
    const e = A.esce(c, r); provate++; if (!e && c === tre) chiuse++; if (e !== forza(r, c)) bugie.push([e, r]);
    if (c === tre && quante === 6 && K.every(k => r[k] != null) && !A.proponi(tre, r, 12).length) vicine(r, tre);
  }
  prova(`${provate} risposte a metà: l'app sa dire se può ancora uscire un viaggio (${chiuse} volte no, sui percorsi fissi)`, !bugie.length && chiuse > 20, bugie.slice(0, 3));
  prova(`${n} combinazioni: mese, durata, clima e fatica sempre rispettati`, !guai.size, [...guai]);
  // Un viaggio corto non comincia da dieci ore di aereo: fra i primi sono pochi, e chi nomina quel posto lo trova lo stesso. Nessun viaggio sparisce: cambia solo l'ordine
  { let corti = 0, lontani = 0; for (const giorni of [4, 5]) for (let mese = 1; mese <= 12; mese++) for (const clima of [1, 2]) for (const budget of [0, 1]) { const P = A.proponi(cat, { mese, giorni, budget, clima, selvaggio: 2, fatica: 2 }); if (P.length) { corti++; if (A.oreVolo(P[0].D) > 8) lontani++; } }
    const T = cat.destinazioni.find(D => D.id === 'thailandia'), q = { mese: 1, giorni: 5, budget: 0, clima: 2, selvaggio: 2, fatica: 2 }, x = T.routes.find(x => x.days.length === 5 && A.valuta(x, T, q, R)), p = r => x && A.valuta(x, T, r, R).punti;
    prova(`viaggi corti: il primo è oltre otto ore di volo ${lontani} volte su ${corti}`, corti > 80 && lontani / corti < .12 && x && p({ ...q, detti: ['thailandia'] }) > p(q) + 5, [lontani, corti, x?.id, p(q)]); }
  // Chi nomina un posto lo vede per primo, se un suo viaggio va bene: gli altri restano, nello stesso ordine, e non diventano di più
  { const storti = []; let primi = 0, quante = 0; for (const D of cat.destinazioni) for (const mese of [0, 2, 5, 8, 11]) for (const giorni of [7, 10]) { const q = { mese, giorni, budget: 1, clima: 1, selvaggio: 3, fatica: 2 }, P = ids(A.proponi(cat, q, 1)), x = A.proponi(cat, { ...q, chiesti: [D.id] }, 1), Q = ids(x), va = A.proponi({ ...cat, destinazioni: [D] }, q, 1).length > 0; quante++;
      if (va ? x[0]?.D.id !== D.id : Q.join() !== P.join()) storti.push([D.id, q, Q]); if (va) primi++; if (new Set(Q).size !== Q.length || Q.length > R.options_max || P.filter(i => Q.includes(i)).join() !== Q.filter(i => P.includes(i) && i !== Q[0]).concat(P.includes(Q[0]) ? [Q[0]] : []).sort((a, b) => P.indexOf(a) - P.indexOf(b)).join()) storti.push(['ordine', D.id, P, Q]); }
    prova(`il posto nominato viene per primo quando un suo viaggio va bene (${primi} su ${quante})`, primi > 50 && primi < quante && !storti.length, storti.slice(0, 3)); }
  prova('il sommario dà le stesse proposte del catalogo intero', !diverse, diverse);
  prova(`quando non c'è niente, un viaggio vicino si trova sempre, e il cambio proposto lo fa uscire (${lista} altri cambi, ${coppie} volte due cambi piccoli)`, !mute && !storte.length && lista > 0 && coppie > 0, [mute, storte.length, ...storte.slice(0, 4)]);
  // Due risposte lasciate aperte (r.libere): i viaggi che escono più spesso provandole tutte. Il numero scritto in r non deve contare
  { const G = [1, 2, 3, 4, 5], storti = [], L = []; for (const mese of [0, 1, 4, 7, 10]) for (const giorni of [5, 7, 12]) for (const [budget, clima] of [[0, 1], [1, 2], [1, 0], [2, 1]]) L.push({ mese, giorni, budget, clima });
    let resta = 0, prove = 0;
    for (const r of L) {
      const a = A.proponi(cat, { ...r, selvaggio: 3, fatica: 3, libere: { selvaggio: [], fatica: [] } }, 1), b = A.proponi(cat, { ...r, selvaggio: 1, fatica: 5, libere: { selvaggio: [], fatica: [] } }, 1), tutte = G.flatMap(selvaggio => G.map(fatica => A.proponi(cat, { ...r, selvaggio, fatica }, 1).map(o => o.id)));
      if (ids(a).join() !== ids(b).join()) storti.push(['conta il numero', r]);
      if (!a.length !== tutte.every(x => !x.length) || new Set(ids(a)).size !== a.length) storti.push(['vuota o doppia', r, ids(a)]);
      for (const o of a) { const { libere, ...q } = { ...r, ...o.r }, y = A.uno(o.route, o.D, q, R, 1); if (!y || y.fatica !== o.fatica || y.punti !== o.punti || o.r.selvaggio !== o.route.wild) storti.push(['con le sue risposte non è lo stesso', r, o.id, o.r]); if (!tutte.some(x => x.includes(o.id))) storti.push(['mai proposto', o.id]); }
      for (const x of tutte) if (x.length) { prove++; resta += x.filter(id => ids(a).includes(id)).length / x.length; }
    }
    prova(`${L.length} volte con selvaggio e fatica aperti: proposte vere, ognuna con risposte sue`, !storti.length, storti.slice(0, 4));
    prova(`  e quando poi si sceglie, almeno metà dei viaggi c'erano già (${Math.round(resta / prove * 100)}%)`, resta / prove > .5, resta / prove);
    // "Niente di faticoso" lascia la domanda aperta, ma pesa: si aprono con 1 o 2 di fatica se possono
    const f = { mese: 9, giorni: 7, budget: 1, clima: 2, selvaggio: 3, fatica: 2, libere: { fatica: [1, 2] } }, P = A.proponi(cat, f, 1); prova('fatica aperta fra 1 e 2: nessuna proposta più faticosa, se si può fare con meno', P.length && P.every(o => o.r.fatica <= 2 || ![1, 2].some(fatica => A.uno(o.route, o.D, { ...A.chiudi(f), fatica }, R, 1))), P.map(o => [o.id, o.r]));
    prova('una risposta data chiude solo la sua', JSON.stringify(A.chiudi({ fatica: 3, libere: { selvaggio: [], fatica: [] } }, 'fatica')) === '{"fatica":3,"libere":{"selvaggio":[]}}' && !('libere' in A.chiudi(f)) && A.libere({ libere: 'x' }).length === 0, A.chiudi(f)); }
  // Le cose nominate (COSE): ogni eccezione esiste ancora, ognuna sta in un viaggio, e chi la chiede la trova per prima se c'è
  { const fs = require('fs'), C = __dirname + '/../catalogo/', B = new Map(fs.readdirSync(C).filter(d => fs.existsSync(C + d + '/blocchi.json')).flatMap(d => { const y = JSON.parse(fs.readFileSync(C + d + '/blocchi.json', 'utf8')), b = y.blocks || y; return Array.isArray(b) ? b : Object.entries(b).map(([id, x]) => ({ id, ...x })); }).map(b => [b.id, b])), perse = Object.entries(A.COSE).flatMap(([k, x]) => [...x.si, ...x.no].filter(id => id && !B.has(id)).map(id => k + ' ' + id)), inutili = Object.entries(A.COSE).flatMap(([k, x]) => [...x.no].filter(id => id && !(x.c.has(B.get(id)?.category) || x.q.test(B.get(id)?.name || ''))).map(id => k + ' ' + id));
    prova('cose nominate: le tappe scritte a mano sono nel catalogo', !perse.length && !inutili.length, { perse, inutili });
    prova('  e ognuna sta in almeno un viaggio', Object.keys(A.COSE).every(k => A.solo(cat, [k]).destinazioni.length), Object.keys(A.COSE).filter(k => !A.solo(cat, [k]).destinazioni.length));
    const male = []; let prime = 0, casi = 0; for (const k of Object.keys(A.COSE)) for (const mese of [0, 3, 7, 10]) for (const giorni of [7, 10]) { const r = { mese, giorni, budget: 1, clima: 1, selvaggio: 3, fatica: 3 }, p = A.proponi(cat, r, 1), P = A.proponi(cat, { ...r, cose: [k] }, 1), ha = o => A.cosa(o, k).ha, fine = P.findIndex(o => !ha(o)); casi++; if (P[0] && ha(P[0])) prime++; if (new Set(P.map(o => o.id)).size !== P.length || P.length < p.length || P.length > R.options_max || fine >= 0 && P.slice(fine).some(ha) && !p.some(ha) || p.some(ha) && !ha(P[0]) || P.some(o => !cat.destinazioni.includes(o.D))) male.push([k, mese, giorni, P.map(o => o.id)]); }
    prova(`  chi la chiede la vede per prima (${prime} volte su ${casi}), senza doppioni e senza perdere proposte`, !male.length && prime > casi / 2, male.slice(0, 3));
    prova('  una risposta che non è una cosa non conta', !A.cose({ cose: ['unicorni', 3] }).length && !A.cose({ cose: 'balene' }).length && !A.cose({}).length, 0); }
  console.log(`\n${vuote} combinazioni su ${n} (${Math.round(vuote / n * 100)}%) non hanno ancora un viaggio`);
  console.log(`${ok} prove su ${ok + ko} superate`);
  process.exit(ko ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
