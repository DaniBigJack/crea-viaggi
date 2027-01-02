// I biglietti e le prenotazioni di chi parte: voli, auto, treni, visite. Che cosa, il giorno, l'ora, il codice, una nota, e la foto o il PDF da mostrare, anche senza rete. Per gli alloggi c'è alloggi.js.
// Stanno solo su questo telefono: le parole in archivio.js (raccolta "biglietti"), i file nel deposito del browser (Viaggi.deposito). Niente nel database, nel PDF o nel calendario. Escono solo con «Manda», verso chi si sceglie.
// Un biglietto vale per la sua data, non per il numero del giorno: se il viaggio si sposta resta dov'è, perché la prenotazione non si è spostata.
(function (root) {
  const A = root.Alloggi || require('./alloggi.js'), MAX = { t: 80, codice: 60, nota: 300, per: 160, file: 6, byte: 12e6, lato: 2400 };
  const nota = s => String(s ?? '').replace(/["`]/g, '\'').replace(/</g, '‹').replace(/>/g, '›').replace(/\\/g, '/').replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX.nota).trim();
  let ultimo = 0;
  const nuovo = () => 'b' + (ultimo = Math.max(Date.now(), ultimo + 1)).toString(36);
  // { t: che cosa, d: il giorno o vuoto, h: l'ora o vuota, codice, nota, per: la cosa da prenotare a cui risponde (il suo titolo), f: [{ id, n: il nome, tipo }] }
  const pulito = x => ({ t: A.riga(x.t, MAX.t), d: A.eData(x.d) ? x.d : '', h: /^([01]\d|2[0-3]):[0-5]\d$/.test(x.h) ? x.h : '', codice: A.riga(x.codice, MAX.codice), nota: nota(x.nota), per: A.riga(x.per, MAX.per), f: (x.f || []).slice(0, MAX.file).map(({ id, n, tipo }) => ({ id, n: A.riga(n, 80), tipo })) });
  // Prima quelli con un giorno, in ordine d'ora; una cosa senza ora viene prima di quelle del suo giorno
  const ordina = L => [...L].sort((a, b) => (a.d || '9') < (b.d || '9') ? -1 : a.d !== b.d ? 1 : a.h < b.h ? -1 : a.h > b.h ? 1 : a.id < b.id ? -1 : 1);
  const delGiorno = (L, d) => ordina(L.filter(x => x.d === d)), diQuesto = (L, titolo) => ordina(L.filter(x => x.per && x.per === A.riga(titolo, MAX.per)));

  // Che file è, dai suoi primi byte: il nome e il tipo che dichiara possono dire il falso, e qui dentro non deve entrare una pagina che si esegue. Le immagini si ridisegnano sempre (app.js), e così perdono anche il luogo dello scatto
  const tipo = u8 => { const s = String.fromCharCode(...u8.slice(0, 12)); return s.startsWith('%PDF-') ? 'application/pdf' : s.startsWith('\xff\xd8\xff') || s.startsWith('\x89PNG') || /^RIFF.{4}WEBP/s.test(s) || s.slice(4, 8) === 'ftyp' && /^(hei|hev|mif|avif)/.test(s.slice(8)) || s.startsWith('GIF8') ? 'image' : ''; };

  // ——— il deposito dei file: la chiave è viaggio/file, così si tolgono tutti insieme con il viaggio ———
  const passa = (modo, fai) => root.Viaggi.deposito().then(db => new Promise((ok, ko) => { const t = db.transaction('file', modo), r = fai(t.objectStore('file')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); ko(t.error); }; }));
  // Byte e non Blob: qualche Safari i Blob li perde
  const metti = (viaggio, id, byte, tipo) => passa('readwrite', s => s.put({ byte, tipo }, viaggio + '/' + id));
  const prendi = async (viaggio, id) => { const x = await passa('readonly', s => s.get(viaggio + '/' + id)).catch(() => null); return x?.byte ? new Blob([x.byte], { type: x.tipo === 'application/pdf' ? 'application/pdf' : 'image/jpeg' }) : null; };
  const togli = (viaggio, id) => passa('readwrite', s => s.delete(viaggio + '/' + id)).catch(() => {});

  // Il messaggio per chi parte con noi. quando: la data già scritta bene
  const testo = (x, titolo, quando) => [`${x.t}: ${titolo}`, [[quando, x.h && 'alle ' + x.h].filter(Boolean).join(', '), x.codice && 'Codice: ' + x.codice, x.nota].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');

  const api = { MAX, nuovo, pulito, ordina, delGiorno, diQuesto, tipo, metti, prendi, togli, testo };
  if (typeof module === 'object') module.exports = api; else root.Biglietti = api;
})(typeof window === 'object' ? window : globalThis);
