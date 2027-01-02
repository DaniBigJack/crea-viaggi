// «Cambia qualcosa» in un viaggio già creato: lo stesso riquadro dell'anteprima (cambia.js), aperto in un foglio da app.js. Lo vede solo chi ha creato il viaggio, prima della partenza.
// Qui c'è quello che un viaggio già creato ha in più: la data è scelta, i voli possono essere scritti, gli alloggi prenotati. Un cambio si propone solo se il viaggio intero, rifatto con quei giorni, sta in piedi; quello che tocca una prenotazione si dice prima.
// I cambi accettati restano nel foglio finché non si tocca «Salva per tutti». Acceso in config.js (CAMBIA_CREATI).
(function (root) {
const nodo = typeof module === 'object', C = nodo ? require('./componi.js') : root.Componi, S = nodo ? require('./alloggi.js') : root.Alloggi;

const notti = (da, a) => `${C.con('dal', da, da.slice(0, 7) === a.slice(0, 7) ? { day: 'numeric' } : undefined)} ${C.con('al', a)}`;
// Il viaggio v con quella ricetta ('' = com'è scritto nel catalogo). Gli altri dati restano quelli
const con = (v, ricetta) => { const { modifiche, ...altro } = v; return ricetta ? { ...altro, modifiche: ricetta } : altro; };
const rifatto = (id, v, ricetta, pezzi) => C.componi(id, con(v, ricetta), pezzi);

// Perché il viaggio T2, rifatto con altri giorni, non si può proporre al posto di T1. '' = si può
function guaio(T1, T2, v) {
  if (v.voli?.rientro && T2.days.at(-1).d !== T1.days.at(-1).d) return 'ritorno';
  if (T2.voli?.guaio && !T1.voli?.guaio) return 'voli';
  if ((T2.rivedere || []).some(x => !(T1.rivedere || []).includes(x))) return 'data';
  if (T2.chiusure?.restano && !T1.chiusure?.restano) return 'chiuso';
  return '';
}
// Quello che il cambio tocca di già prenotato, a parole. salvati: gli alloggi scritti su questo telefono; via: i luoghi che non ci sono più
function avvisi(T1, T2, { salvati = [], via = [], voli, persone } = {}) {
  const L = [], prima = S.abbina(S.soste(T1.days), salvati), dopo = S.abbina(S.soste(T2.days), salvati), fine = T => T.days.at(-1).d;
  for (const x of salvati) {
    if (!prima.soste.some(s => s.x === x)) continue;   // non trovava le sue notti neanche prima
    const s = dopo.soste.find(s => s.x === x), era = prima.soste.find(s => s.x === x);
    if (!s) L.push(`«${x.nome}», ${x.dove}, ${notti(x.da, x.a)}: con questo cambio quelle notti lì non ci sono più. Prima di salvare guardate se si può disdire.`);
    else if (s.da !== era.da || s.a !== era.a) L.push(`«${x.nome}», ${x.dove}: era ${notti(era.da, era.a)}, ora serve ${notti(s.da, s.a)}. Prima di salvare sentite l'alloggio.`);
  }
  const letti = T => JSON.stringify(T.days.map(d => [d.d, d.base]));
  if (letti(T1) !== letti(T2)) L.push(persone === 1 ? 'Cambiano le notti. Da qui si vedono solo gli alloggi salvati su questo telefono: se ne avete prenotati altri, guardateli prima.' : `${L.length ? 'Gli altri del gruppo possono averne prenotati altri' : 'Cambiano le notti: se qualcuno del gruppo ha già prenotato, sentitelo prima'}. Da qui si vedono solo gli alloggi salvati su questo telefono.`);
  if (fine(T1) !== fine(T2) && !voli?.rientro) L.push(`Il viaggio finisce ${C.con('il', fine(T2))} e non più ${C.con('il', fine(T1))}: se avete già il volo di ritorno, il cambio non va bene.`);
  for (const b of via) if (b.book_ahead) L.push(`«${b.name}» si prenota prima, e con questo cambio non c'è più: se avete già i biglietti, guardate se si possono rimborsare.`);
  return L;
}

// ——— il foglio ———
let stato = null;   // i cambi non ancora salvati restano se il foglio si chiude e si riapre
// x: { id, T, pezzi, terra, salvati(): gli alloggi, sheet, toast, salva(ricetta): scrive nel database e ricarica, prova }
function apri(x) {
  const { T, pezzi } = x, { v, D, tempi, regole } = pezzi, com = C.percorso(con(v, ''), pezzi).route, gia = v.modifiche || '', fatti = new Map(), vanno = new Map();
  stato ||= root.Cambia.nuovo(gia);
  // La lista dei posti prova centinaia di viaggi: di ognuno resta se va o no, e per intero solo gli ultimi venti
  const tutto = ricetta => { if (!fatti.has(ricetta)) { let t = null; try { t = rifatto(x.id, v, ricetta, pezzi); } catch (e) { console.warn(e); } fatti.set(ricetta, t); if (fatti.size > 20) fatti.delete(fatti.keys().next().value); } return fatti.get(ricetta); };
  const M = root.Modifiche, ricettaDi = q => q.ricetta === M.scrivi(M.diPartenza(com)) ? '' : q.ricetta;
  const base = {
    com, D, tempi, regole, r: { ...v.r, dal: T.days[0].d, al: T.days.at(-1).d }, terra: x.terra, fissi: !!v.voli?.rientro, data: i => C.con('il', C.piu(T.days[0].d, i)).replace(/^\S+?[ ']/, ''),
    prova: x.prova && 'In prova: questo bottone per ora lo vede solo questo telefono. «Salva per tutti» però salva davvero: il viaggio cambia per chiunque abbia il link.',
    orari: `Gli orari qui sono quelli del programma scritto: salvando, l'app li riadatta alla data${v.voli ? ' e ai vostri voli' : ''}.`,
    // Tanti giorni quanti se ne vedono nel confronto: con il ritorno scritto, quelli in più li taglierebbe il programma
    vale: q => { const k = ricettaDi(q); if (!vanno.has(k)) { const t = tutto(k); vanno.set(k, !!t && t.days.length === q.route.days.length && !guaio(T, t, v)); } return vanno.get(k); },
    avvisi: q => { const t = tutto(ricettaDi(q)); if (!t) return []; const ci = new Set(q.o.days.flatMap(d => d.tappe.map(y => y.b.id))), via = T.days.flatMap(d => d.stops.map(s => D.blocks[s.id])).filter((b, i, L) => b && !ci.has(b.id) && L.indexOf(b) === i); return avvisi(T, t, { salvati: x.salvati(), via, voli: v.voli, persone: v.persone }); },
    daSalvare: s => (s.L.at(-1) || '') !== gia,
    salva: (s, btn, no) => { btn.disabled = true; btn.textContent = 'Salvo…'; x.salva(s.L.at(-1) || '').catch(e => { console.warn(e); btn.disabled = false; btn.textContent = 'Salva per tutti'; no(e.stato === 'PERMISSION_DENIED' ? 'Il database non ha accettato il cambio: il viaggio è rimasto com\'era.' : 'Non riesco a salvare: il viaggio è rimasto com\'era. Controlla la connessione e riprova.'); }); }
  };
  x.sheet('I giorni del viaggio', '<div data-riquadro></div>', { mount: b => {
    const el = b.querySelector('[data-riquadro]'), disegna = () => {
      const p = root.Cambia.prepara(base, stato); if (!p) return void (el.innerHTML = '<p>Con il catalogo di oggi i giorni di questo viaggio non si possono cambiare.</p>');
      root.Cambia.attiva(el, p, stato, disegna); const t = el.querySelector('#cambia'); t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'start' });
    };
    disegna();
  }, fine: () => { if (base.daSalvare(stato)) x.toast('I cambi non sono ancora salvati: li ritrovate in «Cambia i giorni»'); } });
}

const api = { con, rifatto, guaio, avvisi, apri };
if (nodo) module.exports = api; else root.Giorni = api;
})(typeof window === 'object' ? window : globalThis);
