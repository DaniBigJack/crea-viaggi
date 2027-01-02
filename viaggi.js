// I viaggi creati da chi usa l'app. Un viaggio è solo: destinazione, percorso, data del giorno 1, le sei risposte e, se detti, quante persone sono, da quale città partono, gli orari dei voli, la variante del percorso (altro aeroporto) e i giorni cambiati.
// Sta nel database (database.js) sotto un codice segreto, che è il suo link: ?v=<codice>.
// I primi viaggi non erano nel database: hanno tutto scritto nel link (croazia.hr-laghi-canyon.2027-06-12.6-8-1-2-3-3) e devono continuare ad aprirsi.
// Giorni, testi e foto si rimettono insieme dal catalogo (componi.js). Qui si tiene l'elenco dei viaggi aperti su questo telefono.
(function (root) {
  const A = typeof module === 'object' ? require('./abbina.js') : root.Abbina;
  const K = 'crea-viaggi:viaggi', CHIAVI = ['mese', 'giorni', 'budget', 'clima', 'selvaggio', 'fatica'];
  const LIMITI = { mese: [1, 12], giorni: [1, 60], budget: [0, 2], clima: [0, 2], selvaggio: [1, 5], fatica: [1, 5] };
  const PERSONE = [1, 12];
  const dataVera = s => /^20\d\d-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T00:00Z')) && new Date(s + 'T00:00Z').toISOString().slice(0, 10) === s;

  // croazia.hr-laghi-canyon.2027-06-12.6-8-1-2-3-3
  const scrivi = v => [v.dest, v.route, v.start, numeri(v.r)].join('.');
  // Le sei risposte come numeri: 6-8-1-2-3-3
  const numeri = r => CHIAVI.map(k => r[k]).join('-');
  function risposte(n) {
    if (!/^\d+(-\d+){5}$/.test(n || '')) return null;
    const r = Object.fromEntries(n.split('-').map((x, i) => [CHIAVI[i], Number(x)]));
    return CHIAVI.every(k => r[k] >= LIMITI[k][0] && r[k] <= LIMITI[k][1]) ? r : null;
  }
  // L'indirizzo può arrivare da chiunque: si accetta solo se ogni pezzo ha la forma giusta
  function leggi(id) {
    const [dest, route, start, n, ...altro] = String(id || '').split('.');
    if (altro.length || ![dest, route].every(x => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x || '')) || !dataVera(start)) return null;
    const r = risposte(n);
    return r?.mese === Number(start.slice(5, 7)) ? { dest, route, start, r } : null;
  }

  // Quello che arriva dal database lo può aver scritto chiunque: passa dallo stesso controllo
  // Gli orari dei voli, nell'ora del posto: arrivo = atterraggio, rientro = decollo (solo la data se l'ora non si sa). Di notte si atterra con la data dopo il giorno 1
  const QUANDO = /^\d{4}-\d\d-\d\d(T([01]\d|2[0-3]):[0-5]\d)?$/, dopo = (s, n) => new Date(Date.parse(s + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
  function voli(x, start) {
    const buono = s => typeof s === 'string' && QUANDO.test(s) && dataVera(s.slice(0, 10)), V = {};
    if (buono(x?.arrivo) && x.arrivo.length > 10 && [start, dopo(start, 1)].includes(x.arrivo.slice(0, 10))) V.arrivo = x.arrivo;
    if (buono(x?.rientro) && x.rientro.slice(0, 10) > start && x.rientro.slice(0, 10) <= dopo(start, 60)) V.rientro = x.rientro;
    return Object.keys(V).length ? V : null;
  }
  // persone, citta e flessibile (il mese lo ha scelto l'app) mancano nei primi viaggi: se non ci sono, o non vanno bene, si lasciano fuori
  // I giorni cambiati prima di creare il viaggio (modifiche.js): la forma si guarda qui, se quei giorni esistono lo guarda lui. Con questi non ci sono mai anche le tappe di scambi.js: parlerebbero di altri giorni
  // Un pezzo alla volta: con una regola sola per tutta la riga, un link scritto apposta (g1--g1--g1~ tante volte) bloccava il telefono
  const PEZZO = /^([a-z0-9]+(-[a-z0-9]+)*--){0,2}g[0-9]{1,2}(-[0-9]{1,2})?(--[a-z0-9]+(-[a-z0-9]+)*)*$/, eRicetta = x => typeof x === 'string' && x.length <= 300 && x.split('~').every(p => PEZZO.test(p)), cambiato = d => eRicetta(d.modifiche);
  const dettagli = d => ({
    ...(Number.isInteger(d.persone) && d.persone >= PERSONE[0] && d.persone <= PERSONE[1] ? { persone: d.persone } : {}),
    ...(typeof d.citta === 'string' && Object.hasOwn(A.CITTA, d.citta) ? { citta: d.citta } : {}),
    ...(d.flessibile === true ? { flessibile: true } : {}),
    ...(voli(d.voli, d.start) ? { voli: voli(d.voli, d.start) } : {}),
    ...(typeof d.variante === 'string' && d.variante.length <= 60 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.variante) ? { variante: d.variante } : {}),
    ...(cambiato(d) ? { modifiche: d.modifiche } : {}),
    ...(!cambiato(d) && typeof d.scambi === 'string' && d.scambi.length <= 200 && /^g\d{1,2}(-[a-z0-9]+)+(~g\d{1,2}(-[a-z0-9]+)+)?$/.test(d.scambi) ? { scambi: d.scambi } : {})   // le tappe cambiate (scambi.js)
  });
  const pulito = d => { try { const v = leggi(scrivi(d)); return v && { ...v, ...dettagli(d) }; } catch (e) { return null; } };
  // Un viaggio dell'elenco: { id, nome } e, se è nel database, v (percorso, data, risposte) e k, la chiave di chi l'ha creato
  const dati = x => x.v ? pulito(x.v) : leggi(x.id);

  const miei = () => { try { const L = JSON.parse(localStorage.getItem(K)); return Array.isArray(L) ? L.filter(x => x && dati(x)) : []; } catch (e) { return []; } };
  const mio = id => miei().find(x => x.id === id);
  const tieni = L => { try { localStorage.setItem(K, JSON.stringify(L)); } catch (e) {} };
  const ricorda = (id, nome, altro) => tieni([{ ...mio(id), id, nome, ...altro }, ...miei().filter(x => x.id !== id)]);

  // Copia dell'ultimo viaggio composto bene: si usa senza rete, o se nel catalogo qualcosa è cambiato a metà
  const DATI = 'creaviaggi-dati', copia = id => new URL('catalogo/copia/' + id, location.href).href;
  const salvaCopia = async (id, dati) => {
    const metti = async () => (await caches.open(DATI)).put(copia(id), new Response(JSON.stringify(dati), { headers: { 'Content-Type': 'application/json' } }));
    // Senza più posto si butta la mappa interattiva, che si riscarica: i giorni del viaggio contano di più
    try { await metti(); } catch (e) { try { if (e.name === 'QuotaExceededError' && await caches.delete('creaviaggi-map')) await metti(); } catch (e) {} }
  };
  const leggiCopia = async id => { try { const x = await (await caches.open(DATI)).match(copia(id)); return x ? await x.json() : null; } catch (e) { return null; } };

  // Il programma è cambiato (prima, ora: due TRIP). Quello che la persona ha segnato con il numero del giorno, della domanda o della casella del bingo si sposta sulla stessa cosa di prima; se non c'è più si toglie.
  // Le cose da fare con altre date o altre persone tornano da fare, se a cambiare i dettagli è stato chi ha creato il viaggio (cambiato): un letto prenotato per la notte sbagliata va rivisto
  function riporta(id, prima, ora, cambiato) {
    const nuovi = { timbri: {}, giochi: {}, 'ui:todo': {} }, dove = (L, f) => { const i = (L || []).findIndex(f); return i < 0 ? null : i; };
    prima.days.forEach((d, i) => d.stops.forEach((s, j) => {
      if (s.id) return;   // gli altri timbri hanno il nome della tappa
      const a = dove(ora.days, x => x.stops.some(y => !y.id && y.n === s.n));
      nuovi.timbri[i + '-' + j] = a == null ? null : a + '-' + ora.days[a].stops.findIndex(y => !y.id && y.n === s.n);
    }));
    prima.quiz.forEach((q, i) => { const a = dove(ora.quiz, x => x.q === q.q); nuovi.giochi['quiz_' + i] = a == null ? null : 'quiz_' + a; });
    (prima.bingo || []).forEach((x, i) => { const a = dove(ora.bingo, y => y === x); nuovi.giochi['bingo_' + i] = a == null ? null : 'bingo_' + a; });
    prima.missioni.forEach((m, i) => { for (const k of ['s', 'p']) if (m[k]) { const a = dove(ora.missioni, x => x[k] === m[k]); nuovi.giochi[`mis_${i}_${k}`] = a == null ? null : `mis_${a}_${k}`; } });
    for (const [k, titolo, testo] of prima.todo) {
      // Una correzione nel catalogo non toglie le spunte, tranne quella di un letto che ora è in un altro posto
      const x = ora.todo.find(y => y[1] === titolo && y[2] === testo) || (!cambiato && (ora.todo.find(y => y[0] === k && y[1] === titolo) || ora.todo.find(y => y[1] === titolo) || (!k.startsWith('notte-') && ora.todo.find(y => y[0] === k))));
      nuovi['ui:todo'][k] = x ? x[0] : null;
    }
    for (const [c, N] of Object.entries(nuovi)) {
      if (Object.entries(N).every(([a, b]) => a === b)) continue;
      const K = `trip:${id}:${c}`;
      try {
        const x = JSON.parse(localStorage.getItem(K)); if (!x) continue;
        const y = Object.entries(x).map(([k, v]) => [k in N ? N[k] : k, v]).filter(([k]) => k != null);
        localStorage.setItem(K, JSON.stringify(Object.fromEntries(y.map(([k, v]) => [k, v?.id ? { ...v, id: k } : v]))));
      } catch (e) {}
    }
  }

  // I file dei biglietti (biglietti.js) e le foto del diario (diario.js), che in localStorage non ci stanno: una scatola sola per tutti i viaggi, con chiave viaggio/file
  const deposito = () => new Promise((ok, ko) => { const r = indexedDB.open('crea-viaggi-file', 1); r.onupgradeneeded = () => r.result.createObjectStore('file'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ko(r.error); });
  const togliFile = id => deposito().then(db => new Promise(ok => { const t = db.transaction('file', 'readwrite'); t.objectStore('file').delete(IDBKeyRange.bound(id + '/', id + '/\uffff')); t.oncomplete = t.onerror = t.onabort = () => { db.close(); ok(); }; })).catch(() => {});

  const SUE = ['alloggi', 'note', 'spese', 'gruppo', 'biglietti', 'diario'];
  // Quello che ha scritto chi usa questo telefono: gli alloggi e i biglietti con i loro codici, le note, le spese con chi le divide, e il diario
  const scritti = id => { const [alloggi, note, spese, gruppo, biglietti, diario] = SUE.map(c => { try { return Object.values(JSON.parse(localStorage.getItem(`trip:${id}:${c}`)) || {}); } catch (e) { return []; } }); return { alloggi, note, spese: spese.filter(x => !x.via), gruppo, biglietti, diario }; };
  // Toglie tutto quello che questo telefono sa di un viaggio, anche le previsioni dei suoi posti. tranne: le raccolte che restano
  async function dimentica(id, tranne = []) {
    const c = await leggiCopia(id), posti = new Set((c?.trip?.days || []).filter(d => d.ll).map(d => 'meteo:' + d.ll.map(x => x.toFixed(3)).join(','))), restano = tranne.map(x => `trip:${id}:${x}`);
    tieni(miei().filter(x => x.id !== id));
    try { for (const k of Object.keys(localStorage)) if (posti.has(k) || (k.startsWith('trip:' + id + ':') && !restano.includes(k)) || (k.startsWith('crea-viaggi:libro:') && k.endsWith(':' + id))) localStorage.removeItem(k); } catch (e) {}
    try { await (await caches.open(DATI)).delete(copia(id)); } catch (e) {}
    if (!tranne.includes('biglietti')) await togliFile(id);
  }
  // Nel database il viaggio non c'è più: l'ha cancellato chi l'ha creato, o sono passati 12 mesi. Gli alloggi, i biglietti, le note, le spese e il diario però sono di chi li ha scritti: restano, e il viaggio resta nell'elenco (finito), finché non li toglie lui (loader.js)
  async function finito(id) {
    const x = mio(id), s = scritti(id), tiene = s.alloggi.length + s.note.length + s.spese.length + s.biglietti.length + s.diario.length > 0;
    await dimentica(id, tiene ? SUE : []);
    if (tiene && x) { const { dest, route, start, r } = dati(x); tieni([{ id, nome: x.nome, v: { dest, route, start, r }, finito: true }, ...miei()]); }   // i voli, le persone e la città no: erano del viaggio cancellato
  }

  const api = { eRicetta, PERSONE, scrivi, leggi, numeri, risposte, pulito, dati, miei, mio, ricorda, riporta, deposito, scritti, dimentica, finito, salvaCopia, leggiCopia };
  if (typeof module === 'object') module.exports = api; else root.Viaggi = api;
})(this);
