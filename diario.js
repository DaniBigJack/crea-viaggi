// Il diario di chi viaggia: una pagina per ogni giorno, con due righe e le sue foto. Alla fine diventa un libretto in PDF (pdf.js).
// Sta solo su questo telefono: le parole in archivio.js (raccolta "diario", una pagina per data), le foto nel deposito del browser (Viaggi.deposito), come i file dei biglietti. Niente nel database, nel PDF del viaggio o nel calendario. Esce solo il libretto, e lo manda chi l'ha scritto.
// Una pagina vale per la sua data, non per il numero del giorno: racconta quello che è successo quel giorno, anche se poi il programma cambia.
(function (root) {
  const MAX = { testo: 2000, foto: 6, lato: 1600 };   // testo: di più trasloco.js lo lascerebbe indietro
  // Gli a capo restano, e i segni che trasloco.js non fa passare diventano i loro simili, come nelle note
  const pulito = s => String(s ?? '').replace(/["`]/g, '\'').replace(/</g, '‹').replace(/>/g, '›').replace(/\\/g, '/').replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX.testo).trim();
  let ultimo = 0;
  const nuova = () => 'd' + (ultimo = Math.max(Date.now(), ultimo + 1)).toString(36);
  const piena = x => !!x && !!(x.testo || x.f?.length);
  // days: i giorni del viaggio (d la data, t il titolo). Una pagina è { id: la data, testo, t: il titolo di quel giorno quando si è scritta, f: [{ id }] }.
  // Torna, in ordine di data, i giorni fino a oggi e le pagine scritte per una data che nel viaggio non c'è più: { d, i: il giorno o null, t, x: la pagina o niente }
  function pagine(days, salvate, oggi) {
    const S = new Map(salvate.filter(piena).map(x => [x.id, x])), L = [];
    days.forEach((g, i) => { const x = S.get(g.d); S.delete(g.d); if (x || g.d <= oggi) L.push({ d: g.d, i, t: g.t, x }); });
    for (const x of S.values()) L.push({ d: x.id, i: null, t: x.t || '', x });
    return L.sort((a, b) => a.d < b.d ? -1 : 1);
  }
  // Le foto di una pagina in righe, senza tagliarle: due per riga, e quella che avanza da sola è la prima. forme: larghezza diviso altezza. Torna righe di { i, w, h }
  function righe(forme, largo, tra, alto) {
    const R = [], n = forme.length, prima = n % 2; if (prima) R.push([0]); for (let i = prima; i < n; i += 2) R.push([i, i + 1]);
    return R.map(r => { const spazio = tra * (r.length - 1), h = Math.min(alto, (largo - spazio) / r.reduce((s, i) => s + forme[i], 0)); return r.map(i => ({ i, w: forme[i] * h, h })); });
  }

  const api = { MAX, pulito, nuova, piena, pagine, righe };
  if (typeof module === 'object') module.exports = api; else root.Diario = api;
})(typeof window === 'object' ? window : globalThis);
