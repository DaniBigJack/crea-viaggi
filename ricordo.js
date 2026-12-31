// L'immagine ricordo del viaggio (1080×1920, come una storia): il percorso, i giorni e tre luoghi come francobolli. Si disegna sul telefono, niente server. La carica app.js solo quando serve.
(function () {
const W = 1080, H = 1920, MX = 70, LARGO = W - MX * 2;
const TITOLI = 'Montserrat, sans-serif', MANO = 'Caveat, cursive', TESTO = '"Open Sans", sans-serif';
// Gli stessi colori della mappa di copertina. Il mare manca: lo fa lo sfondo, e la terra si spegne ai bordi (sfuma), così dove continua non si vede un taglio
const NOTTE = { terra: '#24597a', costa: '#3b7ba1', vicini: '#1d4a67', via: '#ff8146', segno: '#fff', giro: '#0f2c40', nomi: '#fff', alone: '#123449', sfuma: 90 };

const carica = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { const d = Foto.dopo(i.src); if (d) i.src = d; else ok(null); }; i.src = src; });
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// Un testo su più righe, con il carattere che c'è adesso
function righe(x, t, max) {
  const out = []; let r = '';
  for (const p of String(t).split(' ')) { const q = r ? r + ' ' + p : p; if (r && x.measureText(q).width > max) { out.push(r); r = p; } else r = q; }
  if (r) out.push(r);
  if (out.length !== 2) return out;
  // Due righe: il più possibile uguali, senza una parola sola in fondo
  const P = String(t).split(' '), largo = R => Math.max(...R.map(q => x.measureText(q).width));
  return P.slice(1).map((_, i) => [P.slice(0, i + 1).join(' '), P.slice(i + 1).join(' ')]).sort((a, b) => largo(a) - largo(b))[0];
}
// Il carattere più grande, da dim in giù, con cui t sta in n righe larghe max
function adatta(x, t, max, n, dim, minimo, stile) {
  for (let d = dim; ; d -= 2) { x.font = stile(d); const R = righe(x, t, max); if (d <= minimo || R.length <= n && R.every(r => x.measureText(r).width <= max)) return [d, R.length > n ? [...R.slice(0, n - 1), R[n - 1] + '…'] : R]; }
}
// Un francobollo: la foto con il bordo bianco dentellato e il nome sotto. Senza nome (le foto di chi viaggia) la foto lo riempie. w e h: tutto il francobollo
function francobollo(foto, nome, w, h) {
  const [c, x] = tela(w, h), d = 9, passo = q => q / Math.round(q / 27), m = 24, sotto = nome ? 92 : m;
  x.fillStyle = '#fff'; x.fillRect(d, d, w - d * 2, h - d * 2);
  x.globalCompositeOperation = 'destination-out'; x.beginPath();
  for (let i = 0, p = passo(w - d * 2); i <= Math.round((w - d * 2) / p); i++) for (const y of [d, h - d]) { x.moveTo(d + i * p + d, y); x.arc(d + i * p, y, d, 0, 7); }
  for (let i = 0, p = passo(h - d * 2); i <= Math.round((h - d * 2) / p); i++) for (const z of [d, w - d]) { x.moveTo(z + d, d + i * p); x.arc(z, d + i * p, d, 0, 7); }
  x.fill(); x.globalCompositeOperation = 'source-over';
  const fw = w - m * 2, fh = h - m - sotto, k = Math.max(fw / foto.width, fh / foto.height);
  x.save(); x.beginPath(); x.rect(m, m, fw, fh); x.clip(); x.drawImage(foto, m + (fw - foto.width * k) / 2, m + (fh - foto.height * k) * .4, foto.width * k, foto.height * k); x.restore();   // .4: in una foto alta le facce stanno sopra la metà
  if (!nome) return c;
  const [dim, R] = adatta(x, nome, fw, 2, 27, 21, q => `700 ${q}px ${TITOLI}`), riga = dim * 1.16;
  x.fillStyle = '#1d2428'; x.textAlign = 'center'; x.textBaseline = 'middle'; const y = h - sotto + (sotto - d) / 2 - (R.length - 1) * riga / 2; R.forEach((r, i) => x.fillText(r, w / 2, y + i * riga));
  return c;
}
// sopra, titolo, sotto ([dove, quando]): le scritte in alto. mappa(larga, forma): l'svg della mappa di copertina. numeri: [[quanto, che cosa]…]. luoghi: [{ src, n, cr }…], o { foto } già pronta senza nome né autore, al massimo tre. Torna l'immagine e quante foto ci sono: senza rete possono mancare
window.creaRicordo = async function ({ sopra, titolo, sotto, mappa, numeri, luoghi }) {
  const [logo, ...foto] = await Promise.all([carica('icons/logo.png'), ...luoghi.map(l => l.foto || carica(l.src)), ...['800 90px Montserrat', '700 40px Montserrat', '600 70px Caveat', '400 22px "Open Sans"'].map(f => document.fonts.load(f).catch(() => {}))]);
  const L = luoghi.map((l, i) => ({ ...l, foto: foto[i] })).filter(l => l.foto), [c, x] = tela(W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f2c40'); g.addColorStop(.42, '#163f59'); g.addColorStop(1, '#0c2233'); x.fillStyle = g; x.fillRect(0, 0, W, H);

  // Dal basso: firma, autori delle foto, francobolli, numeri. In alto le scritte. Quello che resta in mezzo è della mappa
  let giu = H - 64;
  x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `800 32px ${TITOLI}`; x.fillText('I Viaggi di Daniele', MX + (logo ? 76 : 0), giu);
  if (logo) { x.save(); x.beginPath(); x.arc(MX + 29, giu, 29, 0, 7); x.clip(); x.drawImage(logo, MX, giu - 29, 58, 58); x.restore(); }
  giu -= 62; x.textBaseline = 'alphabetic';
  if (L.length) {
    x.font = `400 21px ${TESTO}`; x.fillStyle = 'rgba(255,255,255,.72)'; const autori = L.filter(l => l.cr), A = !autori.length ? [''] : righe(x, 'Foto: ' + [...new Set(autori.map(l => `${l.cr.a} (${l.cr.l.replace(/ /g, '\u00a0')})`))].join(', '), LARGO);
    giu -= (A.length - 1) * 28; A.forEach((r, i) => x.fillText(r, MX, giu + i * 28)); giu -= 46;
    const w = 304, h = 372, spazio = (LARGO - w * 3) / 2, x0 = (W - w * L.length - spazio * (L.length - 1)) / 2; giu -= h;
    L.forEach((l, i) => { x.save(); x.translate(x0 + i * (w + spazio) + w / 2, giu + h / 2 + [6, -8, 4][i]); x.rotate([-.035, .018, .04][i]); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 26; x.shadowOffsetY = 10; x.drawImage(francobollo(l.foto, l.n, w, h), -w / 2, -h / 2); x.restore(); });
    giu -= 48;
  }
  x.textAlign = 'center'; const col = LARGO / numeri.length;
  numeri.forEach(([n, t], i) => { const cx = MX + col * (i + .5); x.fillStyle = 'rgba(255,255,255,.82)'; x.font = `600 31px ${TITOLI}`; x.fillText(t, cx, giu); x.fillStyle = '#fff'; x.font = `800 84px ${TITOLI}`; x.fillText(n, cx, giu - 44); });
  giu -= 140;

  let su = 185;
  x.fillStyle = '#ffd7b8'; x.font = `600 70px ${MANO}`; x.fillText(sopra, W / 2, su);
  const [dim, T] = adatta(x, titolo, LARGO, 2, 88, 56, d => `800 ${d}px ${TITOLI}`); x.fillStyle = '#fff'; T.forEach(r => { su += dim * 1.1; x.fillText(r, W / 2, su); });
  // Dove e quando: su una riga se ci sta
  su += 14; x.font = `600 37px ${TITOLI}`; x.fillStyle = 'rgba(255,255,255,.88)'; const S = x.measureText(sotto.join(' · ')).width > LARGO ? sotto : [sotto.join(' · ')]; S.forEach(r => { su += 48; x.fillText(r, W / 2, su); }); su += 18;

  // La mappa riempie tutto il posto che resta
  const alta = Math.round(giu - su); x.drawImage(Cartina.tela(mappa(470, W / alta), W, NOTTE), 0, su, W, alta);
  return new Promise((ok, ko) => c.toBlob(b => b ? ok({ blob: b, foto: L.length }) : ko(new Error('immagine vuota')), 'image/jpeg', .9));
};

// ——— Il manifesto: un foglio A3 da appendere. La foto del viaggio ha la forma vera del Paese, la strada ci passa sopra, e sotto ci sono i giorni ———
// Si disegna in un foglio largo 1000 e alto 1414, ingrandito K volte: 2480 pixel, che stampati su un A3 sono 210 per pollice
const FL = 1000, FH = 1414, K = 2.48, M0 = 66, ARIA = FL - M0 * 2;
const CARTA = { fondo: '#ffffff', titolo: '#123a53', mano: '#b84a14', testo: '#24353f', piano: '#5b6870', numero: '#b84a14', linea: '#c9d5dc', terra: '#cfdde5', vicini: '#eef2f5', velo: 'rgba(18,58,83,.10)', nomi: '#0f2c40', alone: 'rgba(255,255,255,.92)', via: '#e4682b', segno: '#fff', giro: '#123a53' };
const SERA = { fondo: '#0f2c40', titolo: '#ffffff', mano: '#ffb58a', testo: '#e6eef3', piano: '#a9bfcc', numero: '#ff9a63', linea: '#33566c', terra: '#24597a', vicini: '#163c54', velo: 'rgba(15,44,64,.26)', nomi: '#ffffff', alone: 'rgba(15,44,64,.88)', via: '#ff8146', segno: '#fff', giro: '#0f2c40' };
const VUOTO = { terra: 'rgba(0,0,0,0)', costa: 'rgba(0,0,0,0)', vicini: 'rgba(0,0,0,0)', via: 'rgba(0,0,0,0)', segno: 'rgba(0,0,0,0)', giro: 'rgba(0,0,0,0)', nomi: 'rgba(0,0,0,0)', alone: 'rgba(0,0,0,0)' };
// Sopra e sotto la terra si spegne, se continua: un taglio dritto in mezzo al foglio sembrerebbe un errore. Di lato arriva al bordo del foglio
function sfumata(c) {
  const x = c.getContext('2d'), h = c.height, z = Math.min(150, h * .1); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out';
  for (const [a, b] of [[0, z], [h, h - z]]) { const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, Math.min(a, b), c.width, z); }
  x.globalCompositeOperation = 'source-over'; return c;
}
// La terra riempita con la foto. senza foto (manca la rete) resta di un colore solo
// mare: isole troppo piccole per farci stare la foto (Azzorre): la foto è il mare, e le isole sono chiare
function terraFoto(svg, w, foto, C, mare) {
  const c = Cartina.tela(svg, w, { ...VUOTO, terra: C.terra, costa: C.terra, sfuma: 150 }), x = c.getContext('2d'); if (!foto) return c;
  if (mare) { const isole = Cartina.tela(svg, w, { ...VUOTO, terra: 'rgba(255,255,255,.82)', costa: '#fff' }), [t, y] = tela(c.width, c.height); y.fillRect(0, 0, t.width, t.height); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, 0, 0); riempi(x, c, foto, C); x.globalCompositeOperation = 'source-over'; x.drawImage(isole, 0, 0); return c; }
  riempi(x, c, foto, C); return c;
}
function riempi(x, c, foto, C) {
  const k = Math.max(c.width / foto.width, c.height / foto.height); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.imageSmoothingQuality = 'high';
  x.drawImage(foto, (c.width - foto.width * k) / 2, (c.height - foto.height * k) / 2, foto.width * k, foto.height * k); x.globalCompositeOperation = 'source-atop'; x.fillStyle = C.velo; x.fillRect(0, 0, c.width, c.height);
}
// Quanta parte del disegno è terra, e di quanto spostarla perché un'isola stia in mezzo al suo posto, in parti dell'altezza. Se la terra arriva al bordo, sopra o sotto, resta dov'è
function misura(t) {
  const h = 200, [, x] = tela(100, h); x.drawImage(t, 0, 0, 100, h); const D = x.getImageData(0, 0, 100, h).data, Y = []; let n = 0;
  for (let y = 0; y < h; y++) { let q = 0; for (let i = 0; i < 100; i++) q += D[(y * 100 + i) * 4 + 3] > 40; if (q) Y.push(y); n += q; }
  return { quanta: n / 100 / h, sposta: !Y.length || Y[0] < 2 || Y.at(-1) > h - 3 ? 0 : (h / 2 - (Y[0] + Y.at(-1)) / 2) / h };
}
// Un PDF di una pagina sola, con dentro il JPEG così com'è: non serve la libreria
async function foglio(jpeg, w, h) {
  const b = new Uint8Array(await jpeg.arrayBuffer()), [pw, ph] = [841.89, 1190.55], e = new TextEncoder(), P = [], dove = []; let n = 0;
  const metti = p => { const u = typeof p === 'string' ? e.encode(p) : p; P.push(u); n += u.length; }, ogg = (i, ...x) => { dove[i] = n; metti(i + ' 0 obj\n'); x.forEach(metti); metti('\nendobj\n'); }, disegna = `q ${pw} 0 0 ${ph} 0 0 cm /F Do Q`;
  metti('%PDF-1.4\n'); ogg(1, '<</Type/Catalog/Pages 2 0 R>>'); ogg(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); ogg(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</F 4 0 R>>>>/Contents 5 0 R>>`);
  ogg(4, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>\nstream\n`, b, '\nendstream'); ogg(5, `<</Length ${disegna.length}>>\nstream\n${disegna}\nendstream`);
  const x = n; metti('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map(i => String(dove[i]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(P, { type: 'application/pdf' });
}
// sopra: il Paese. giorni: i titoli, nell'ordine. numeri: ['11 giorni', …]. foto: { src, cr } o { foto } già pronta, senza autore. scuro: di sera, per lo schermo; se no bianco, che stampato non consuma inchiostro. mappa(larga, forma) come sopra
window.creaManifesto = async function ({ sopra, titolo, quando, numeri, giorni, foto, scuro, mappa }) {
  const [logo, pic] = await Promise.all([carica('icons/logo.png'), foto.foto || carica(foto.src), ...['800 90px Montserrat', '700 40px Montserrat', '600 70px Caveat', '400 22px "Open Sans"'].map(f => document.fonts.load(f).catch(() => {}))]);
  const C = scuro ? SERA : CARTA, [c, x] = tela(Math.round(FL * K), Math.round(FH * K)); x.fillStyle = C.fondo; x.fillRect(0, 0, c.width, c.height); x.scale(K, K); x.imageSmoothingQuality = 'high';

  // In alto il Paese e il titolo
  let su = M0 + 34; x.fillStyle = C.mano; x.font = `600 52px ${MANO}`; x.fillText(sopra, M0, su); su += 8;
  const [dim, T] = adatta(x, titolo, ARIA, 2, 92, 54, d => `800 ${d}px ${TITOLI}`); x.fillStyle = C.titolo; T.forEach(r => { su += dim * 1.04; x.fillText(r, M0 - dim * .04, su); }); su += 22;

  // Dal basso: la firma, i giorni in colonna, la data e i numeri
  let giu = FH - 46; x.textBaseline = 'middle'; const lx = M0 + (logo ? 34 : 0); if (logo) { x.save(); x.beginPath(); x.arc(M0 + 13, giu, 13, 0, 7); x.clip(); x.drawImage(logo, M0, giu - 13, 26, 26); x.restore(); }
  x.font = `800 15px ${TITOLI}`; x.fillStyle = C.titolo; x.fillText('I Viaggi di Daniele', lx, giu);
  if (pic && foto.cr) { x.textAlign = 'right'; x.font = `400 11px ${TESTO}`; x.fillStyle = C.piano; x.fillText(`Foto: ${foto.cr.a} (${foto.cr.l})`, FL - M0, giu); x.textAlign = 'left'; }
  giu -= 40; x.textBaseline = 'alphabetic';
  const col = giorni.length > 5 ? 2 : 1, tra = 36, cw = (ARIA - tra * (col - 1)) / col, G = giorni.length > 16 ? 14.5 : 16.5, riga = G * 1.24, L = giorni.map(t => { x.font = `400 ${G}px ${TESTO}`; return righe(x, t, cw - 40); }), alto = l => l.length * riga + 9;
  // Le colonne: le prima metà dei giorni a sinistra, poi si ricomincia in alto
  const meta = Math.ceil(giorni.length / col), colonne = Array.from({ length: col }, (_, i) => L.slice(i * meta, (i + 1) * meta)), H1 = Math.max(...colonne.map(q => q.reduce((s, l) => s + alto(l), 0))); giu -= H1;
  colonne.forEach((q, i) => { let y = giu + G; const x0 = M0 + i * (cw + tra); q.forEach((l, j) => { x.fillStyle = C.numero; x.font = `800 ${G}px ${TITOLI}`; x.fillText(i * meta + j + 1, x0, y); x.fillStyle = C.testo; x.font = `400 ${G}px ${TESTO}`; l.forEach((r, z) => x.fillText(r, x0 + 34, y + z * riga)); y += alto(l); }); });
  giu -= 20; x.fillStyle = C.linea; x.fillRect(M0, giu, ARIA, 1.2); giu -= 20;
  x.fillStyle = C.titolo; x.font = `800 27px ${TITOLI}`; x.fillText(quando, M0, giu); x.textAlign = 'right'; x.font = `600 17px ${TITOLI}`; x.fillStyle = C.piano; x.fillText(numeri.join('   '), FL - M0, giu); x.textAlign = 'left'; giu -= 42;

  // In mezzo, da un bordo all'altro, la terra con la foto e la strada
  const alta = giu - su, svg = mappa(620, FL / alta), w = c.width, strato = t => x.drawImage(t, 0, su, FL, alta);
  const vicini = Cartina.tela(svg, w, { ...VUOTO, vicini: C.vicini, sfuma: 150 }), nuda = misura(terraFoto(svg, w, null, C)), mare = pic && nuda.quanta < .1, terra = sfumata(terraFoto(svg, w, pic, C, mare)); if (!mare && misura(vicini).quanta < .02) su += nuda.sposta * alta;   // con altri Paesi intorno il disegno riempie già il suo posto
  strato(sfumata(vicini)); strato(terra); strato(Cartina.tela(svg, w, { ...VUOTO, via: C.via, segno: C.segno, giro: C.giro, nomi: C.nomi, alone: C.alone, piena: C.segno }));
  const blob = await new Promise((ok, ko) => c.toBlob(b => b ? ok(b) : ko(new Error('immagine vuota')), 'image/jpeg', .9));
  return { blob, pdf: await foglio(blob, c.width, c.height), foto: !!pic };
};
})();
