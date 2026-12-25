// Le note che chi parte scrive in un giorno del viaggio: una cena, un telefono, che cosa portare. Come gli alloggi (alloggi.js) stanno solo su questo telefono (archivio.js, raccolta "note"): niente nel database, nel PDF o nel calendario. Escono solo con «Manda» (nelLink).
// Una nota segue il suo giorno, non il numero: prima lo stesso titolo e la stessa data, poi lo stesso titolo (due giorni non hanno mai lo stesso, voli.js), poi la stessa data. Se il giorno non c'è più si dice, e non si butta mai via da sola.
(function (root) {
  const A = root.Alloggi || require('./alloggi.js'), MAX = 500;   // più lunga di così trasloco.js la lascerebbe indietro
  // Gli a capo restano. I segni che trasloco.js non fa passare diventano i loro simili: «<3» e «->» si leggono ancora
  const pulito = s => String(s ?? '').replace(/["`]/g, '\'').replace(/</g, '‹').replace(/>/g, '›').replace(/\\/g, '/').replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX).trim();
  // Ogni nota ha il suo nome, anche se ne arrivano tante insieme. In ordine di nome sono in ordine di tempo
  let ultimo = 0;
  const nuova = () => (ultimo = Math.max(Date.now(), ultimo + 1)).toString(36);

  // days: i giorni del viaggio (d la data, t il titolo). Una nota è { id, testo, d, t }: il giorno per cui è stata scritta.
  // giorni: le note di ogni giorno. spostata: il giorno ha cambiato data. diverso: quella data ora ha un altro programma. restano: quelle senza più un giorno
  function abbina(days, salvate) {
    const giorni = days.map(() => []), restano = [];
    for (const x of [...salvate].sort((a, b) => a.id < b.id ? -1 : 1)) {
      let i = days.findIndex(g => g.t === x.t && g.d === x.d); if (i < 0) i = days.findIndex(g => g.t === x.t); if (i >= 0) { giorni[i].push(days[i].d === x.d ? x : { ...x, spostata: true }); continue; }
      i = days.findIndex(g => g.d === x.d); if (i >= 0) giorni[i].push({ ...x, diverso: true }); else restano.push(x);
    }
    return { giorni, restano };
  }

  const nelLink = L => A.impacca(L.map(x => [x.d, x.t, x.testo]));
  // null = nel testo non ci sono note. [] = c'erano, ma il link non è intero
  const dalLink = s => A.spacchetta(s, 'note')?.map(r => ({ d: r[0], t: A.riga(r[1], 80), testo: pulito(r[2]) })).filter(x => x.testo && x.t && A.eData(x.d)) ?? null;

  const api = { MAX, pulito, nuova, abbina, nelLink, dalLink };
  if (typeof module === 'object') module.exports = api; else root.Note = api;
})(typeof window === 'object' ? window : globalThis);
