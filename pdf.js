// Il viaggio in PDF, preparato sul telefono: niente server. Lo carica app.js solo quando serve, insieme a vendor/jspdf-4.2.1.
// Dentro c'è quello che serve per viaggiare o da stampare: copertina, mappa, giorni, cose da prenotare e pratiche. Storie e giochi restano nell'app.
(function () {
const LIB = 'vendor/jspdf-4.2.1/', FONT = [['Montserrat-ExtraBold', 'titoli', 'normal'], ['OpenSans-Regular', 'testo', 'normal'], ['OpenSans-Bold', 'testo', 'bold']];
const W = 210, H = 297, MX = 16, LARGO = W - MX * 2, FONDO = H - 18;   // millimetri, foglio A4
const BLU = '#1c4a66', ARANCIO = '#b84a14', INK = '#1d2428', GRIGIO = '#5b6870', ROSSO = '#b3261e', LINEA = '#dde6eb', CHIARO = '#f2f6f8';
// Le lettere che i caratteri del PDF hanno: latine, greche e cirilliche. Le altre scritture si tolgono, resta la pronuncia
const FUORI = /[^\u0020-\u024F\u0259\u02BB\u02BC\u0370-\u03FF\u0400-\u045F\u1E00-\u1EFF\u2010-\u2027\u2030-\u203A\u20A0-\u20BF\u2122\u2192\u2212]/g;
// ʹ (nei nomi sami) nei caratteri non c'è: al suo posto ′
const pulito = s => String(s ?? '').replace(/\s+/g, ' ').replace(/ʹ/g, '′').replace(FUORI, '').trim();

const immagine = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { const d = Foto.dopo(i.src); if (d) i.src = d; else ok(null); }; i.src = src; });
// Ritaglia una foto alla misura giusta, così il file resta leggero. Se la foto non si carica il PDF si fa lo stesso
async function ritaglio(src, w, h, disegna) {
  const p = await immagine(src); if (!p) return null;
  const c = document.createElement('canvas'), x = c.getContext('2d'), k = Math.max(w / p.width, h / p.height); c.width = w; c.height = h;
  x.drawImage(p, (w - p.width * k) / 2, (h - p.height * k) / 2, p.width * k, p.height * k);
  disegna?.(x);
  return c.toDataURL('image/jpeg', .78);
}
// La mappa dell'app, ridisegnata con colori chiari che si stampano bene
const STAMPA = { mare: '#dcebf2', terra: '#f7f4ee', costa: '#b9cbd5', vicini: '#e6e6e1', via: '#e4682b', segno: '#fff', giro: BLU, nomi: INK, alone: '#fff' };
const mappa = (svg, w) => { const [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number); return { url: Cartina.tela(svg, w, STAMPA).toDataURL('image/jpeg', .88), ratio: vh / vw }; };

// I caratteri, già pronti per un documento nuovo
async function caratteri() {
  const font = await Promise.all(FONT.map(async ([f]) => {
    const r = await fetch(LIB + f + '.ttf'); if (!r.ok) throw new Error(f + ' ' + r.status);
    let s = ''; const b = new Uint8Array(await r.arrayBuffer()); for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
    return btoa(s);
  }));
  await document.fonts.load('800 20px Montserrat').catch(() => {});   // per i nomi sulla mappa
  return doc => { FONT.forEach(([f, nome, stile], i) => { doc.addFileToVFS(f + '.ttf', font[i]); doc.addFont(f + '.ttf', nome, stile); }); doc.setLanguage('it'); return doc; };
}

// d: quello che serve da app.js (vedi pdfSheet)
window.creaPDF = async function ({ T, SC, link, img, mapSVG, percorso, letto, todo, prepA, data, date, km, kmTot }) {
  const doc = (await caratteri())(new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }));
  doc.setProperties({ title: pulito(T.titolo), author: 'I Viaggi di Daniele' });
  let y = MX, prova = false;   // prova: si misura soltanto, senza scrivere
  const pagina = () => { doc.addPage(); y = MX + 2; }, posto = h => { if (!prova && y + h > FONDO) pagina(); };
  // Quello che sta in una pagina non si spezza su due
  const intero = f => { const su = y; prova = true; f(); const h = y - su; prova = false; y = su; if (h < 150) posto(h); f(); };
  const scrivi = ({ b, f }, dim, col) => { doc.setFont(f || 'testo', b ? 'bold' : 'normal'); doc.setFontSize(dim); doc.setTextColor(col); };

  // Un paragrafo che va a capo da solo, anche tra una pagina e l'altra. pezzi: testo, oppure [{ t, b: grassetto, col, f: carattere, url }]
  function par(pezzi, { x = MX, w = LARGO, dim = 10, col = INK, riga = dim * .5, dopo = 1.5, url } = {}) {
    const parole = [pezzi].flat().map(p => typeof p === 'object' && p ? p : { t: p }).flatMap(p => pulito(p.t).split(' ').filter(Boolean).map(t => ({ ...p, t })));
    if (!parole.length) return;
    const righe = [[]]; let largo = 0;
    for (const p of parole) {
      scrivi(p, dim, p.col || col); p.w = doc.getTextWidth(p.t); p.s = doc.getTextWidth(' ');
      if (largo + p.w > w && righe.at(-1).length) { righe.push([]); largo = 0; }
      righe.at(-1).push(p); largo += p.w + p.s;
    }
    for (const r of righe) {
      posto(riga); y += riga; let cx = x;
      // Parole vicine con lo stesso stile si scrivono insieme: il testo si copia e si cerca bene
      for (let i = 0; i < r.length;) {
        let j = i, t = '', l = 0; while (j < r.length && r[j].b === r[i].b && r[j].col === r[i].col && r[j].f === r[i].f && r[j].url === r[i].url) { t += (t ? ' ' : '') + r[j].t; l += r[j].w + r[j].s; j++; }
        const dove = r[i].url || url;
        if (!prova) { scrivi(r[i], dim, r[i].col || col); doc.text(t, cx, y - riga * .25); if (dove) doc.link(cx, y - riga, l, riga, { url: dove }); }
        cx += l; i = j;
      }
    }
    y += dopo;
  }
  const titolo = (t, dim = 16) => { posto(dim + 12); y += 4; par({ t, f: 'titoli' }, { dim, col: BLU, dopo: 2.5 }); };
  const punti = L => L.forEach(p => { posto(6); doc.setFillColor(ARANCIO); doc.circle(MX + 1.2, y + 3, .7, 'F'); par(p, { x: MX + 5, w: LARGO - 5, dopo: 1.2 }); });
  // I link per cercare e prenotare, solo se sono accesi (partner.js)
  const cerca = (tipo, dati, x, w) => { const L = dati && window.Partner?.links(tipo, dati) || []; if (L.length) par([...L.map(l => ({ t: l.testo + '.', b: 1, col: BLU, url: l.url })), { t: Partner.spiega(tipo, dati, L), col: GRIGIO }], { x, w, dim: 9, dopo: 1 }); };
  const caselle = L => L.forEach(([, a, b, c]) => { posto(11); doc.setDrawColor(GRIGIO); doc.setLineWidth(.3); doc.rect(MX, y + 1, 3.6, 3.6); par({ t: a, b: 1 }, { x: MX + 7, w: LARGO - 7, dopo: b ? 0 : 2 }); const o = { x: MX + 7, w: LARGO - 7, dim: 9, col: GRIGIO, dopo: c ? .5 : 2 }, pag = ([sede, url]) => ({ t: sede, col: BLU, url }), f = c?.fonte || c?.ric?.fonte;
    if (c?.ric?.voci) c.ric.voci.forEach(v => par([{ t: `${v.quando[0].toUpperCase() + v.quando.slice(1)}, ${v.n}: ${v.che}.` }, v.su && pag(v.su)].filter(Boolean), o)); else par(b, o);
    if (f) par([{ t: `Letto ${f.quando} su` }, pag(f.su[0])], o);
    if (c) { cerca('volo', c.volo, MX + 7, LARGO - 7); y += 1.5; } });

  // ——— copertina ———
  const pic = SC.find(x => x.k === T.copertina) || SC[0], alta = 118;
  const foto = pic && await ritaglio(img(pic.k), 1400, Math.round(1400 * alta / W), x => { const { width: a, height: b } = x.canvas, g = x.createLinearGradient(0, b * .35, 0, b); g.addColorStop(0, 'rgba(8,22,32,0)'); g.addColorStop(1, 'rgba(8,22,32,.88)'); x.fillStyle = g; x.fillRect(0, 0, a, b); });
  if (foto) doc.addImage(foto, 'JPEG', 0, 0, W, alta); else { doc.setFillColor(BLU); doc.rect(0, 0, W, alta, 'F'); }
  scrivi({ f: 'titoli' }, 27, '#ffffff');
  const tt = doc.splitTextToSize(pulito(T.titolo), LARGO); doc.text(tt, MX, alta - 17 - (tt.length - 1) * 11, { lineHeightFactor: 1.15 });
  scrivi({}, 13, '#ffffff'); doc.text(pulito((T.slogan || [])[0] || T.motto), MX, alta - 8);
  y = alta + 4;
  par({ t: date, b: 1 }, { dim: 12, dopo: .5 });
  par([T.chi && T.chi + '.', `${T.days.length} giorni${T.formula ? ', ' + T.formula : ''}${kmTot ? ` (circa ${km(kmTot)} km)` : ''}.`].filter(Boolean).join(' '), { col: GRIGIO, dopo: 2.5 });
  par(T.testo, { dopo: 2 });
  par(T.conosciuti, { dim: 9, col: GRIGIO });
  par(T.nota.replace('in Info c\'è', 'nelle ultime pagine c\'è'), { dim: 9, col: GRIGIO });
  if (T.costo) { par({ t: `Una stima: ${T.costo.giorno.replace('Circa', 'circa')}, senza il volo`, b: 1 }, { dim: 9.5, dopo: .5 }); par(`${T.costo.tutto} ${T.costo.fuori ? T.costo.fuori + ' ' : ''}Al giorno a persona: ${T.costo.parti.map(([k, v]) => k.toLowerCase() + ' ' + v).join('; ')}. ${T.costo.nota.replace('Euro al giorno a persona, con', 'Con')}`, { dim: 9, col: GRIGIO, dopo: 3 }); }
  if (T.feste?.length) { par({ t: 'Nei giorni del viaggio', b: 1 }, { dim: 9.5, dopo: .5 }); par(T.feste.map(f => `${f.nome}, ${f.quando}. ${f.testo}`).join(' '), { dim: 9, col: GRIGIO, dopo: 3 }); }
  if (T.rivedere) { par({ t: 'Da rivedere', b: 1 }, { dim: 9.5, dopo: .5 }); par('Da quando questo viaggio è stato creato il catalogo è stato corretto. ' + T.rivedere.join(' '), { dim: 9, dopo: 3 }); }
  if (T.chiusure) { par({ t: 'Giorni di chiusura', b: 1 }, { dim: 9.5, dopo: .5 }); par(T.chiusure.frasi.join(' '), { dim: 9, col: GRIGIO, dopo: 3 }); }
  if (T.voli) { par({ t: T.voli.guaio ? 'I voli non vanno più bene' : 'Adattato ai vostri voli', b: 1 }, { dim: 9.5, dopo: .5 }); par([...T.voli.frasi, T.voli.conti].filter(Boolean).join(' '), { dim: 9, col: GRIGIO }); }
  par([{ t: 'Sul telefono, con mappa, storie e giochi:', b: 1 }, { t: link, col: BLU }], { dim: 9, url: link, dopo: 3 });
  // La mappa prende lo spazio che resta nella prima pagina
  const forma = mappa(mapSVG(), 10).ratio, mh = Math.min(FONDO - y, LARGO * forma), mw = mh / forma, m = mappa(mapSVG(Math.max(300, mw * 4.3)), 1500);   // nomi alti circa 3 mm
  if (mh > 45) { doc.addImage(m.url, 'JPEG', (W - mw) / 2, y, mw, mh); doc.setDrawColor(LINEA); doc.rect((W - mw) / 2, y, mw, mh); }

  // ——— i giorni ———
  const usate = new Set(pic ? [pic.k] : []), piccole = {};
  const FX = MX + 34, FW = LARGO - 34, fw = 30, fh = 22;   // a sinistra la foto, a destra il testo
  for (const s of T.days.flatMap(d => d.stops)) if (s.foto && !(s.foto in piccole) && SC.some(z => z.k === s.foto)) piccole[s.foto] = await ritaglio(img(s.foto), 480, 352);
  // Prima tutto il viaggio in una tabella: è la pagina che si stampa e si tiene in tasca
  pagina(); titolo('Il viaggio in una pagina');
  for (const [i, d] of T.days.entries()) intero(() => {
    const C1 = 29, C3 = 42, fine = [], su = y + 1.2, colonna = f => { y = su; f(); fine.push(y); };
    if (!prova) { doc.setDrawColor(LINEA); doc.setLineWidth(.3); doc.line(MX, y, MX + LARGO, y); }
    colonna(() => { par({ t: 'Giorno ' + (i + 1), b: 1 }, { w: C1, dim: 9.5, col: BLU, dopo: 0 }); par(data(d.d), { w: C1, dim: 8.5, col: GRIGIO, dopo: 0 }); });
    colonna(() => { const o = { x: MX + C1, w: LARGO - C1 - C3 - 4 }; par({ t: d.t, b: 1 }, { ...o, dim: 9.5, dopo: 0 }); par(d.stops.map(s => [s.h, s.n + (s.opt ? ' (facoltativa)' : '')].filter(Boolean).join(' ')).join(' · '), { ...o, dim: 8.5, col: GRIGIO, dopo: 0 }); });
    colonna(() => { const o = { x: MX + LARGO - C3, w: C3 }; par({ t: d.base ? `Notte ${prepA(d.base)} ${d.base}` : d.notte ? 'Notte ' + d.notte : '', b: 1 }, { ...o, dim: 9, dopo: 0 }); par([d.drive && 'guida ' + d.drive, d.km && `${km(d.km)} km`].filter(Boolean).join(' · '), { ...o, dim: 8.5, col: GRIGIO, dopo: 0 }); });
    y = Math.max(...fine) + 1.8;
  });
  y += 6;
  for (const [i, d] of T.days.entries()) {
    posto(58); if (i) y += 3;
    doc.setFillColor(CHIARO); const alto = doc.setFont('titoli', 'normal').setFontSize(13).splitTextToSize(pulito(`Giorno ${i + 1} · ${d.t}`), LARGO - 10).length * 6.5 + 7;
    doc.rect(MX, y, LARGO, alto, 'F'); doc.setFillColor(BLU); doc.rect(MX, y, 1.6, alto, 'F');
    y += 1; par({ t: `Giorno ${i + 1} · ${d.t}`, f: 'titoli' }, { x: MX + 5, w: LARGO - 10, dim: 13, col: BLU, dopo: 0 });
    par([data(d.d), d.base ? `si dorme ${prepA(d.base)} ${d.base}` : d.notte && 'notte ' + d.notte, d.drive && 'guida ' + d.drive, d.km && `circa ${km(d.km)} km`].filter(Boolean).join(' · '), { x: MX + 5, w: LARGO - 10, dim: 9, col: GRIGIO, dopo: 3.5 });
    for (const f of [d.festa, d.vigilia]) if (f) par([{ t: f[0], b: 1 }, { t: f[1] }], { dim: 9 });
    if (d.orologio) par([{ t: 'Orologio:', b: 1 }, { t: d.orologio }], { dim: 9 });
    if (d.lungo) par([{ t: 'Giornata lunga:', b: 1, col: ROSSO }, { t: d.lungo }], { dim: 9 });
    for (const s of d.stops) {
      const f = s.foto && piccole[s.foto];
      intero(() => {
        posto(f ? fh + 3 : 14);
        const su = y, pg = doc.getNumberOfPages();
        if (f && !prova) { doc.addImage(f, 'JPEG', MX, y + 1, fw, fh); usate.add(s.foto); }
        const o = { x: FX, w: FW };
        par([s.h && { t: s.h, b: 1, col: ARANCIO }, { t: s.n, b: 1 }].filter(Boolean), { ...o, dim: 11, dopo: .3 });
        par([s.opt && 'Facoltativa', s.liv && Abbina.LIVELLI[s.liv]].filter(Boolean).join(' · '), { ...o, dim: 8, col: BLU, dopo: .5 });
        par(s.p, { ...o, dim: 9.5, dopo: .5 });
        par([s.info, s.trek && `A piedi: ${[s.trek.km, s.trek.su !== '—' && s.trek.su + ' di salita', s.trek.ore, 'difficoltà ' + s.trek.diff.toLowerCase()].filter(z => z && z !== '—').join(', ')}.`].filter(Boolean).join(' '), { ...o, dim: 8.5, col: GRIGIO, dopo: .5 });
        if (s.avv) par([{ t: 'Attenzione:', b: 1, col: ROSSO }, { t: s.avv }], { ...o, dim: 9, dopo: .5 });
        if (s.tip) {   // con una riga a fianco, come il fumetto nell'app
          y += .8; const da = y, qui = doc.getNumberOfPages(); par([{ t: 'Il consiglio di Daniele:', b: 1, col: BLU }, { t: s.tip }], { x: FX + 4, w: FW - 4, dim: 9.5, dopo: 0 });
          if (!prova && doc.getNumberOfPages() === qui) { doc.setFillColor(BLU); doc.rect(FX, da + .6, 1, y - da - .2, 'F'); }
          y += 1.6;
        }
        if (s.mezzi) par([{ t: s.mezzi[0], b: 1 }, { t: s.mezzi[1] }], { ...o, dim: 9, dopo: .5 });
        if (s.s && s.why) par([{ t: 'Da verificare:', b: 1, col: ARANCIO }, { t: s.why }], { ...o, dim: 9, dopo: .5 });
        if (s.opt) par([s.opt.prezzo, s.opt.entro].filter(Boolean).join(' '), { ...o, dim: 9, dopo: .5 });
        if (s.opt?.alt) par([{ t: 'Se non la fate:', b: 1 }, { t: s.opt.alt }], { ...o, dim: 9, dopo: .5 });
        y += 2; if (f && doc.getNumberOfPages() === pg) y = Math.max(y, su + fh + 4);
      });
    }
    if (d.letto) intero(() => {
      par([{ t: `Notte ${prepA(d.base)} ${d.base}`, b: 1 }], { x: FX, w: FW, dim: 11, dopo: .3 });
      for (const [a, b] of letto(d.letto)) par([{ t: a, b: 1 }, { t: b }], { x: FX, w: FW, dim: 9, dopo: .5 });
      cerca('hotel', d.letto.cerca, FX, FW);
      y += 2;
    });
    intero(() => {
      if (d.b) par([{ t: 'Piano B.', b: 1, col: ARANCIO }, { t: d.b }], { dim: 9.5 });
      if (d.strada !== false) par({ t: 'Percorso del giorno in Google Maps', b: 1 }, { dim: 9, col: BLU, url: percorso(i), dopo: 2 });
    });
  }

  // ——— pratiche ———
  const inP = T.paese ? ' in ' + T.paese : '';
  pagina(); titolo(todo.length > 1 ? 'Che cosa prenotare e quando' : 'Prima di partire'); for (const g of todo) { if (todo.length > 1) titolo(g.t, 12); if (g.nota) par(g.nota, { dim: 9, col: GRIGIO, dopo: 2 }); caselle(g.L); }
  if (T.ingresso) { titolo('Entrare' + inP); punti(T.ingresso.map(([a, b]) => [{ t: a + '.', b: 1 }, { t: b }])); }
  else if (T.ingresso === null) { titolo('Entrare' + inP); par('Documenti, visto e regole sanitarie non sono ancora stati controllati: si leggono su viaggiaresicuri.it.', { url: 'https://www.viaggiaresicuri.it' }); }
  if (T.sapere?.length) { titolo('Buono a sapersi'); punti(T.sapere); }
  titolo('Emergenze' + inP); punti(T.emergenze.map(([n, w]) => [{ t: n, b: 1 }, { t: w }]));
  if (T.ambasciata) punti([[{ t: T.ambasciata.n + '.', b: 1 }, { t: `${T.ambasciata.ind}. Tel. ${T.ambasciata.tel}` }]]);
  if (T.guida.length) { titolo('Guidare' + inP); punti(T.guida); }
  if (T.valigia.length) { titolo('Valigia'); if (T.tempo) par(T.tempo, { dim: 9, col: GRIGIO }); caselle(T.valigia); }
  const frasi = T.frasi.map(([a, b, c]) => [pulito(a) === String(a).replace(/\s+/g, ' ').trim() ? a : c, b, c]).filter(([a]) => pulito(a));
  if (frasi.length) { titolo('Due parole' + (T.lingua ? ' di ' + T.lingua : '')); punti(frasi.map(([a, b, c]) => [{ t: a + (/[?!.]$/.test(a) ? '' : ':'), b: 1 }, { t: b + (c && c !== a ? ` (si dice: ${c})` : '') }])); }
  // Le licenze chiedono di dire autore e licenza di ogni foto usata
  // Un autore scritto in caratteri che il PDF non ha (giapponese) resta nella pagina della foto, che si apre toccando la riga
  const crediti = SC.filter(s => usate.has(s.k));
  if (crediti.length) { titolo('Foto', 13); par(crediti.map((s, i) => ({ t: `${s.n}: ${pulito(s.cr.a) || 'autore nella pagina della foto'}, ${s.cr.l}${i < crediti.length - 1 ? ';' : '.'}`, url: /^https:/.test(s.cr.u) ? s.cr.u : undefined })), { dim: 8, col: GRIGIO }); }

  const tot = doc.getNumberOfPages();
  for (let p = 1; p <= tot; p++) { doc.setPage(p); scrivi({}, 8, GRIGIO); doc.text('I Viaggi di Daniele · ' + pulito(T.titolo), MX, H - 9); doc.text(`${p} di ${tot}`, W - MX, H - 9, { align: 'right' }); }
  return doc.output('blob');
};

// ——— Il libretto del diario (diario.js): un A5, che si legge bene sul telefono e si stampa. Solo i giorni che si sono scritti ———
// pagine: [{ sopra: 'Giorno 3, lunedì 5 luglio', t: il titolo, testo, visti: [nomi], foto: [Blob] }]. La copertina è la prima foto: è di chi viaggia, e non ha un autore da citare
window.creaDiario = async function ({ T, date, pagine, mapSVG }) {
  const W = 148, H = 210, MX = 13, LARGO = W - MX * 2, FONDO = H - 17, doc = (await caratteri())(new jspdf.jsPDF({ unit: 'mm', format: 'a5', compress: true })); let y = MX, mancano = 0;
  doc.setProperties({ title: 'Diario: ' + pulito(T.titolo) });
  const scrivi = (f, b, dim, col) => { doc.setFont(f, b ? 'bold' : 'normal'); doc.setFontSize(dim); doc.setTextColor(col); };
  const par = (t, { f = 'testo', b, dim = 10.5, col = INK, riga = dim * .53, dopo = 2.5 } = {}) => { const s = pulito(t); if (!s) return; scrivi(f, b, dim, col); for (const r of doc.splitTextToSize(s, LARGO)) { if (y + riga > FONDO) { doc.addPage(); y = MX; scrivi(f, b, dim, col); } y += riga; doc.text(r, MX, y - riga * .25); } y += dopo; };
  // Una foto alla volta, più piccola: un libretto si deve poter mandare
  const piccola = async (blob, lato) => { const u = URL.createObjectURL(blob), p = await immagine(u); URL.revokeObjectURL(u); if (!p?.width) { mancano++; return null; } const q = Math.min(1, lato / Math.max(p.width, p.height)), c = document.createElement('canvas'); c.width = Math.round(p.width * q); c.height = Math.round(p.height * q); c.getContext('2d').drawImage(p, 0, 0, c.width, c.height); return { url: c.toDataURL('image/jpeg', .8), r: c.width / c.height, p }; };

  const capo = pagine.flatMap(p => p.foto)[0], alta = 104, prima = capo && await piccola(capo, 100);
  if (prima) {
    const { p } = prima, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1184; c.height = Math.round(1184 * alta / W); const k = Math.max(c.width / p.width, c.height / p.height);
    x.drawImage(p, (c.width - p.width * k) / 2, (c.height - p.height * k) * .4, p.width * k, p.height * k); doc.addImage(c.toDataURL('image/jpeg', .84), 'JPEG', 0, 0, W, alta);
  } else { doc.setFillColor(BLU); doc.rect(0, 0, W, alta, 'F'); }
  y = alta + 7; par('Diario di viaggio', { b: 1, dim: 10, col: ARANCIO, dopo: 1 }); par(T.titolo, { f: 'titoli', dim: 22, col: BLU, dopo: 1.5 }); par(date, { col: GRIGIO, dopo: 4 });
  const forma = mappa(mapSVG(), 10).ratio, mh = Math.min(FONDO - y, LARGO * forma), mw = mh / forma; if (mh > 30) doc.addImage(mappa(mapSVG(Math.max(300, mw * 4.3)), 1200).url, 'JPEG', (W - mw) / 2, y, mw, mh);

  const alto = (t, f, b, dim) => { const s = pulito(t); scrivi(f, b, dim, INK); return s ? doc.splitTextToSize(s, LARGO).length * dim * .53 : 0; };
  for (const [n, g] of pagine.entries()) {
    const F = []; for (const b of g.foto) { const p = await piccola(b, g.foto.length > 1 ? 1100 : 1400); if (p) F.push(p); }
    const R = Diario.righe(F.map(p => p.r), LARGO, 3, 100), serve = 14 + alto(g.t, 'titoli', 0, 16) + R.reduce((s, r) => s + r[0].h + 3, 0) + g.testo.split('\n').reduce((s, t) => s + alto(t, 'testo', 0, 10.5) + 2.5, 0) + (g.visti.length ? 4 + alto('Luoghi visti: ' + g.visti.join(', '), 'testo', 0, 9) : 0);
    // Un giorno breve sta sotto quello prima, se ci entra tutto: una riga sola in una pagina bianca sembrava un errore
    if (n && y + 9 + serve <= FONDO) { y += 4; doc.setDrawColor(LINEA); doc.setLineWidth(.3); doc.line(MX, y, W - MX, y); y += 5; } else { doc.addPage(); y = MX; }
    par(g.sopra, { b: 1, dim: 9.5, col: ARANCIO, dopo: .5 }); par(g.t, { f: 'titoli', dim: 16, col: BLU, dopo: 3 });
    for (const r of R) {
      const h = r[0].h; if (y + h > FONDO) { doc.addPage(); y = MX; } let x = MX + (LARGO - r.reduce((s, q) => s + q.w, 3 * (r.length - 1))) / 2;
      for (const q of r) { doc.addImage(F[q.i].url, 'JPEG', x, y, q.w, h); x += q.w + 3; } y += h + 3;
    }
    if (F.length) y += 2; for (const t of g.testo.split('\n')) par(t);
    if (g.visti.length) { y += 1; par((g.visti.length > 1 ? 'Luoghi visti: ' : 'Luogo visto: ') + g.visti.join(', ') + '.', { dim: 9, col: GRIGIO }); }
  }
  const tot = doc.getNumberOfPages(); for (let p = 2; p <= tot; p++) { doc.setPage(p); scrivi('testo', 0, 8, GRIGIO); doc.text(pulito(T.titolo), MX, H - 8); doc.text(String(p), W - MX, H - 8, { align: 'right' }); }
  return { blob: doc.output('blob'), mancano };
};
// I segni che i caratteri del PDF non hanno, come le faccine: chi li ha scritti lo deve sapere
window.nonInPDF = s => pulito(s) !== String(s ?? '').replace(/\s+/g, ' ').replace(/ʹ/g, '′').trim();
})();
