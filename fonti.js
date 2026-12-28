// Quando e dove è stato letto quello che l'app dice, e che cosa ricontrollare prima di partire. Solo fatti: una data e una pagina, mai "sicuro" o "verificato".
// Legge sources e checked_at del catalogo. Lo usa componi.js: in ogni tappa resta "fonte" ({ quando, su }), e tra le cose da fare le voci con "ric". app.js e pdf.js le disegnano e basta.
(function (root) {
  const nodo = typeof module === 'object', A = nodo ? require('./abbina.js') : root.Abbina;
  // Due settimane prima: orari e chiusure cambiano fino all'ultimo, chi guarda mesi prima deve rifarlo
  const PRIMA = 14;
  // Una corsa che passa spesso non fa perdere la giornata se l'orario cambia: fino a tanti minuti tra una e l'altra non si mette nell'elenco
  const SPESSO = 30;

  const pezzi = u => u.match(/^https?:\/\/(?:www\.)?([^/?#]+)([^?#]*)/i);
  const sede = u => pezzi(u)?.[1].toLowerCase() || '';
  // La pagina come si legge: "titsa.com/index.php/linea-363", senza la parte tecnica
  const pagina = u => { const [, h, p] = pezzi(u); let t = p.replace(/\/$/, ''); try { t = decodeURI(t); } catch (e) {} return h.toLowerCase() + t; };
  const liscio = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // La pagina da mettere per prima: un sito ufficiale (official_domains in regole.json), poi quello di chi fa la corsa o del posto (ha il suo nome), le enciclopedie in fondo. A pari merito quella che nell'indirizzo parla di orari o prezzi, poi l'ordine del catalogo
  const DI_CORSE = /timetable|schedule|horari|orar|departure|ticket|price|prezz|tarif|bigliett/i, DI_LUOGHI = /opening|hours|ticket|price|prezz|tarif|bigliett|billet|godziny/i;   // l'orario di un autobus non dice se il sentiero è aperto
  function ordina(L, ufficiali, nome, indizio) {
    const nomi = liscio(nome).split(/[^a-z0-9]+/).filter(x => x.length > 4), voto = u => {
      const h = sede(u), piatto = h.replace(/[^a-z0-9]/g, '');
      return (ufficiali.some(d => h === d || h.endsWith('.' + d)) ? 8 : nomi.some(n => piatto.includes(n)) ? 6 : /(^|\.)(wikipedia|wikivoyage|wikidata)\.org$/.test(h) ? 0 : 3) + (indizio.test(pezzi(u)[2]) ? 1 : 0);
    };
    return L.map((u, i) => [u, voto(u), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
  }
  // x: qualunque cosa del catalogo con sources e checked_at. null se manca uno dei due: non si scrive una data senza pagina, né una pagina senza data
  const memoria = new WeakMap();
  function di(x, ufficiali = [], nome = x?.operator || x?.name) {
    if (!x || typeof x !== 'object') return null;
    if (memoria.has(x)) return memoria.get(x);
    const L = [...new Set(x.sources || [])].filter(u => typeof u === 'string' && pezzi(u)), [anno, mese] = String(x.checked_at || '').split('-').map(Number);
    const f = L.length && A.MESI[mese - 1] ? { quando: `${A.aMese(mese)} ${anno}`, su: ordina(L, ufficiali, nome, x.by ? DI_CORSE : DI_LUOGHI).map(u => [sede(u), u, pagina(u)]) } : null;
    memoria.set(x, f); return f;
  }

  // "sab 12 giugno alle 09:30 e alle 17:00, e lun 14 giugno"
  const giorno = d => new Date(d + 'T00:00Z').toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/ 1 /, ' 1° ');
  const insieme = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L.at(-1) : L.join('');
  function quandoSi(V) {
    const G = new Map(); for (const v of V) G.set(v.d, [...new Set([...(G.get(v.d) || []), ...(v.h ? ['alle ' + v.h] : [])])]);
    const L = [...G].map(([d, H]) => [giorno(d), insieme(H)].filter(Boolean).join(' ')); return L.length === 2 && [...G.values()].some(H => H.length > 1) ? L.join(', e ') : insieme(L);
  }
  const Maiu = s => s[0].toUpperCase() + s.slice(1);

  // Di un luogo gratis il catalogo non dice con una chiave se ha un orario vero: "open" è quando conviene andarci, anche per una spiaggia. Lo dicono le sue note, quando parlano di aperture e chiusure
  const PARLA = /\b(apre|aprono|chiude|chiudono|chiudere|chius[aoei]|orari|(è|sono) apert[aoei])\b/i, ALTRO = /\b(scarpe|posto|tiene) chius[aoei]/gi;
  function perche(b) {
    const chiude = !!(b.closed_days || b.closed_dates);
    if (b.cost_eur) return chiude ? 'orari, giorni di chiusura e biglietto' : 'orari e biglietto';
    return chiude ? 'orari e giorni di chiusura' : PARLA.test([b.warning, b.cost_note].filter(Boolean).join(' ').replace(ALTRO, '')) ? 'orari e chiusure' : '';
  }

  // Le voci di questo viaggio, nell'ordine dei giorni. Quello che si prenota non c'è: orario e prezzo si vedono prenotando, e la sua riga ha già la fonte.
  // Quello che il catalogo non sa sta in "Controllare i dettagli che mancano": un orario che manca non è anche "da ricontrollare"
  // programma: i giorni di componi.js ({ programma: [{ b | l, at, back, chiuso, verifica }] }), date: il loro giorno
  function voci({ programma, date, D, ufficiali, dal }) {
    const M = new Map(), metti = (k, v, che, f) => { const x = M.get(k) || M.set(k, { k, V: [], che, f }).get(k); x.V.push(v); };
    programma.forEach((P, i) => P.forEach(x => {
      const v = { d: date[i], h: x.at, x };
      if (x.l && !x.chiuso && !x.verifica && !prenota(x.l) && x.l.by !== 'transfer' && !(x.l.every_min <= SPESSO)) metti('r-' + x.l.id, v, 'orari delle corse', di(x.l, ufficiali));
      if (x.b && !x.chiuso && !prenota(x.b) && !x.b.guide && perche(x.b)) metti('v-' + x.b.id, v, perche(x.b), di(x.b, ufficiali));
    }));
    return [...M.values()].map(({ k, V, che, f }) => {
      const { b, l } = V[0].x, torna = l && V.some(v => !v.x.back !== !V[0].x.back);
      return [k, b ? b.name : A.nomePassaggio(D, V[0].x) + (torna ? ' e ritorno' : ''), `${Maiu(quandoSi(V))}${b?.optional ? ', se la fate' : ''}: ${che}.`, { q: 'fine', ric: { dal, al: V.at(-1).d, ...(f ? { fonte: f } : {}) } }];
    });
  }
  const prenota = x => !!x.book_ahead || x.book_days_before != null || x.book_opens_days != null;

  // Quello che manca, tappa per tappa: le stesse cose della riga "Controllare i dettagli che mancano", con il giorno e la pagina dove cominciare a guardare. days: i giorni del viaggio già composto
  function mancano(days) {
    const M = new Map();
    days.forEach(g => g.stops.forEach(s => { if (s.s !== 'check' || !s.why || s.why === 'giorno e orario del volo') return; const k = s.n + '|' + s.why, x = M.get(k) || M.set(k, { n: s.n, che: s.why, V: [], f: s.fonte }).get(k); x.V.push({ d: g.d }); }));
    return [...M.values()].map(({ n, che, V, f }) => ({ n, che, quando: quandoSi(V), al: V.at(-1).d, ...(f ? { su: f.su[0] } : {}) }));
  }

  const api = { PRIMA, di, voci, mancano };
  if (nodo) module.exports = api; else root.Fonti = api;
})(this);
