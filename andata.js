// «Com'è andata?» e «Qualcosa è cambiato?»: le parole del messaggio per Daniele. Solo calcoli, nessuna pagina: i fogli li disegna app.js (andataSheet, cambiatoSheet).
// Nel messaggio ci sono la meta, il percorso, il mese, i luoghi e quello che hanno scritto. Mai il link del viaggio, le date precise, i nomi delle persone, gli alloggi, le note o le spese.
(function (root) {
  const MAX = { cambio: 300, testo: 600 };
  // Che cosa può cambiare in un luogo, e in una corsa (autobus, treno, traghetto)
  const CHE = { prezzo: 'Prezzo diverso', orari: 'Orari diversi', chiuso: 'Era chiuso', strada: 'Strada chiusa', altro: 'Altro' }, CORSA = { prezzo: 'Prezzo diverso', orari: 'Orari diversi', corsa: 'La corsa non c\'era', altro: 'Altro' };
  const scelte = corsa => Object.entries(corsa ? CORSA : CHE);
  // Una riga sola, senza spazi doppi, e senza tagliare a metà un segno (le emoji ne occupano due)
  const pulito = (t, max = MAX.cambio) => [...String(t ?? '').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();
  const vuoto = x => !x || !(x.che || []).length && !pulito(x.testo);
  // "prezzo diverso, era chiuso. Adesso costa 12 euro". «Altro» da solo non dice niente: resta quello che hanno scritto
  function detto(x) {
    const L = (x.che || []).filter(k => k !== 'altro').map(k => (CHE[k] || CORSA[k] || '').toLowerCase()).filter(Boolean), t = pulito(x.testo);
    return L.length ? L.join(', ') + (t ? '. ' + t : '') : t || 'qualcosa è diverso';
  }
  const mese = start => { const [a, m] = start.split('-').map(Number); return ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'][m - 1] + ' ' + a; };
  const quale = V => `«${V.titolo}» (${[V.paese, mese(V.start)].filter(Boolean).join(', ')})`;
  // In fondo, su una riga: i nomi con cui il catalogo chiama il percorso e i luoghi da correggere. Chi legge può saltarla
  const codici = (V, C) => { const L = [V.dest, V.route, V.variante, ...C.map(x => x.id)].filter(Boolean); return L.length ? `Per ritrovare le righe nell'app: ${L.join(', ')}` : ''; };
  const elenco = (t, L) => L.length ? `${t}\n${L.map(x => '- ' + x).join('\n')}` : '', unisci = L => L.filter(Boolean).join('\n\n');

  // V: { titolo, paese, start, dest, route, variante }. x: { id, n, che, testo }
  const cambio = (V, x) => vuoto(x) ? '' : unisci([`Ciao Daniele! Sono in viaggio con la tua app: ${quale(V)}. Qui qualcosa è cambiato:`, `${x.n}: ${detto(x)}`, codici(V, [x])]);
  // si, no: i nomi dei luoghi. cambi: come sopra. testo: la riga libera
  function racconto(V, { si = [], no = [], cambi = [], testo } = {}) {
    const C = cambi.filter(x => !vuoto(x)), t = pulito(testo, MAX.testo); if (!si.length && !no.length && !C.length && !t) return '';
    return unisci([`Ciao Daniele! Ecco com'è andato il viaggio fatto con la tua app: ${quale(V)}.`, elenco('Ne valeva la pena:', si), elenco('Non ne valeva la pena:', no), elenco('Che cosa era cambiato:', C.map(x => `${x.n}: ${detto(x)}`)), t, codici(V, C)]);
  }

  const api = { MAX, scelte, pulito, vuoto, detto, cambio, racconto };
  if (typeof module === 'object') module.exports = api; else root.Andata = api;
})(this);
