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
})();
