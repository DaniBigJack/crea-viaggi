// La mappa disegnata di un viaggio: il percorso e i posti dove si dorme, sulla terra di mappa.js. È la stessa prima di creare il viaggio (crea.js), nel viaggio (app.js) e nel PDF.
// DAYS: i giorni, { base, ll, stops: [{ ll, n, da }] }; da: dove si sale su un treno o un traghetto. M: la terra (window.MAPDATA). visto(i, j): quella tappa ha già il timbro
(function (root) {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Il pezzo di mappa da mostrare: un riquadro largo quanto alto, o poco più, intorno al percorso, con il posto per i nomi. forma: quanto deve essere largo rispetto all'alto, se il posto è già deciso (ricordo.js): lì può uscire dal disegno, perché la terra si spegne prima del taglio. Se no mai oltre il disegno della terra, che lì finisce con un taglio dritto; dove finisce col mare, come a ovest dell'Islanda, si può andare un po' più in là
function riquadro(punti, M, forma) {
  const [xs, ys] = [0, 1].map(k => punti.map(p => p[k])), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const N = M.d.match(/-?\d+(\.\d+)?/g).map(Number), X = N.filter((_, i) => i % 2 === 0), Y = N.filter((_, i) => i % 2), mare = M.w * .05;
  const sx = X.some(n => n < 2) ? 0 : -mare, dx = X.some(n => n > M.w - 2) ? M.w : M.w + mare, su = Y.some(n => n < 2) ? 0 : -mare, giu = Y.some(n => n > M.h - 2) ? M.h : M.h + mare;
  // minimo: chi dorme sempre nello stesso posto vede anche che cosa c'è intorno
  const intorno = minimo => {
    let w = Math.max((x1 - x0) * 1.35, minimo), h = Math.max((y1 - y0) * 1.25, minimo);
    if (forma) { if (w / h > forma) h = w / forma; else w = h * forma; const dove = (c, q, a, b) => q > b - a ? c - q / 2 : Math.min(Math.max(c - q / 2, a), b - q); return [dove((x0 + x1) / 2, w, sx, dx), dove((y0 + y1) / 2, h, su, giu), w, h]; }
    if (w / h > 1.5) h = w / 1.5; else if (w / h < .85) w = h * .85;
    w = Math.min(w, dx - sx); h = Math.min(h, giu - su);
    return [Math.min(Math.max((x0 + x1 - w) / 2, sx), dx - w), Math.min(Math.max((y0 + y1 - h) / 2, su), giu - h), w, h];
  };
  const [x, y, w, h] = intorno(M.w * .25), costa = X.some((n, i) => n > x && n < x + w && Y[i] > y && Y[i] < y + h);
  return costa ? [x, y, w, h] : intorno(M.w * .75);   // in mezzo alla terra, senza coste né confini (Rovaniemi), si guarda da più lontano
}
function Cartina(DAYS, M, visto = () => false) {
const xy = ll => [(ll[1] - M.B[0]) * M.K * M.sx, (M.B[3] - ll[0]) * M.sx];
const RP = DAYS.flatMap(d => [...d.stops.flatMap(s => s.da ? [s.da, s.ll] : [s.ll]), d.ll]).map(xy), P0 = RP[0], P1 = RP.at(-1);   // il percorso, dall'aeroporto di arrivo a quello di rientro
// sel: un giorno solo (null = tutto il viaggio). mode 'hero': la mappa di copertina, blu, con le frecce; 'ricordo': la stessa, senza le parole Partenza e Rientro, e i nomi stanno lontani dai puntini se appena possono. width: quanto sarà larga, per la grandezza dei nomi
function svg(sel, mode, width, forma) {
  const all = DAYS.flatMap((d, i) => d.stops.map((s, j) => ({ ...s, i, j }))), bases = DAYS.filter(d => d.base);
  let vb;
  if (sel == null) vb = riquadro(RP, M, forma);
  else {
    const pts = [...DAYS[sel].stops.map(s => s.ll), DAYS[sel].ll, sel ? DAYS[sel - 1].ll : DAYS[0].ll].map(xy);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let w = Math.max(Math.max(...xs) - Math.min(...xs), 160) * 1.35, h = Math.max(Math.max(...ys) - Math.min(...ys), 160) * 1.35;
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    if (w / h < M.w / M.h) w = h * M.w / M.h; else h = w * M.h / M.w;
    vb = [cx - w / 2, cy - h / 2, w, h];
  }
  const [vx, , vw] = vb, fs = vw / (width || 380) * 13, r = fs * .42, hero = mode === 'hero' || mode === 'ricordo';
  const on = s => sel == null || s.i === sel;
  const L = [], capi = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) > r * 6 ? [P0, P1] : [P0];   // i due capi del percorso, uno solo se si torna dove si è arrivati
  if (mode === 'hero') L.push({ p: P0, t: 'Partenza', f: fs * .9, o: r * 2.6, k: 'p' });
  // Mappa di copertina: solo il percorso e i posti dove si dorme, ognuno col suo nome (niente tappe né città di riferimento)
  const notti = hero ? bases.filter((d, k) => bases.findIndex(e => e.base === d.base) === k) : [];
  notti.forEach(d => L.push({ p: xy(d.ll), t: d.base.split(' /')[0], f: fs * .92, o: r * 2, k: 'b' }));
  if (mode === 'hero' && capi[1]) L.push({ p: P1, t: 'Rientro', f: fs * .9, o: r * 2.6, k: 'p' });
  if (!hero) {
    bases.forEach(d => { const i = DAYS.indexOf(d); if (sel == null ? bases.findIndex(e => e.base === d.base) === bases.indexOf(d) : i === sel) L.push({ p: xy(d.ll), t: d.base.split(' /')[0], f: fs, o: r * 2.2, base: true }); });
    // Un luogo con lo stesso nome del posto dove si dorme (Te Anau, Dunedin) si scrive una volta sola
    if (sel != null) DAYS[sel].stops.forEach(s => { const t = s.n.split(',')[0].replace(/^(Traghetto|Strada) /, '').split(' – ')[0]; if (!L.some(l => l.t === t)) L.push({ p: xy(s.ll), t, f: fs * .85, o: r * 1.6 }); });
  }
  const box = [], dots = hero ? notti.map(d => xy(d.ll)) : [...all.filter(on).map(s => xy(s.ll)), ...bases.map(d => xy(d.ll))];
  const hit = b => b[0] < vx + fs * .4 || b[2] > vx + vw - fs * .4 || box.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]) || dots.some(([x, y]) => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
  const hitL = b => b[0] < vx + fs * .4 || b[2] > vx + vw - fs * .4 || box.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);   // nomi della mappa grande: possono passare sopra i puntini
  const cerchio = b => capi.some(([x, y]) => x + r * 2.4 > b[0] && x - r * 2.4 < b[2] && y + r * 2.4 > b[1] && y - r * 2.4 < b[3]);   // il cerchio della partenza e del rientro: un nome ci passa sopra solo se non c'è altro posto (San José)
  // Un nome lungo su due righe, il più possibile uguali
  const spezza = t => { const P = t.split(' '); if (P.length < 2) return null; return P.slice(1).map((_, i) => [P.slice(0, i + 1).join(' '), P.slice(i + 1).join(' ')]).sort((a, b) => Math.max(...a.map(r => r.length)) - Math.max(...b.map(r => r.length)))[0]; };
  const labels = L.map(l => {
    const [x, y] = l.p, letto = l.k === 'b' || l.base, due = letto && spezza(l.t);
    // Il nome di dove si dorme non deve mancare: se non c'è posto si prova su due righe, poi più piccolo (telefoni stretti, viaggi lunghi)
    const forme = [[l.f, [l.t]]]; if (letto) forme.push(...[due && [l.f, due], [l.f * .85, [l.t]], due && [l.f * .85, due]].filter(Boolean));
    for (const [n, [f, righe]] of forme.entries()) {
      const w = Math.max(...righe.map(r => r.length)) * f * .6, mezzo = (righe.length - 1) * f * .55;
      const tries = [[x + l.o, y, 'start'], [x - l.o, y, 'end']];
      if (l.k || l.base) tries.push([x, y - l.o - f * .35 - mezzo, 'middle'], [x, y + l.o + f * .75 + mezzo, 'middle']);
      if (letto) {
        const giu = l.o + f * .75 + mezzo, su = -l.o - f * .35 - mezzo;
        for (const dy of [giu, su]) tries.push([x + l.o, y + dy, 'end'], [x - l.o, y + dy, 'start']);   // vicino al bordo: sopra o sotto, spostato di lato
        tries.push([x, y + su - f, 'middle'], [x, y + giu + f, 'middle']);   // accanto a un altro nome: una riga più in là
      }
      // prima un posto libero da tutto; se non c'è, il nome di dove si dorme può passare sopra un puntino: meglio che non averlo
      for (const [bx, by, a, prima] of letto ? [...tries.map(t => [...t, true]), ...tries] : tries) {
        const x0 = a === 'start' ? bx : a === 'end' ? bx - w : bx - w / 2, b = [x0, by - f * .7 - mezzo, x0 + w, by + f * .5 + mezzo];
        // Le forme di riserva cercano prima un posto che non copra nemmeno i puntini
        const preso = prima && (n || mode === 'ricordo') ? hit(b) || cerchio(b) : l.base ? (prima ? hit : hitL)(b) : l.k && l.k !== 'p' ? hitL(b) || prima && cerchio(b) : hit(b);
        if (!preso && b[1] > vb[1] && b[3] < vb[1] + vb[3]) {
          box.push(b);
          const testo = righe.length < 2 ? esc(l.t) : `<tspan x="${bx.toFixed(1)}">${esc(righe[0])} </tspan><tspan x="${bx.toFixed(1)}" dy="${(mezzo * 2).toFixed(1)}">${esc(righe[1])}</tspan>`;
          return `<text x="${bx.toFixed(1)}" y="${(by + f * .35 - mezzo).toFixed(1)}" font-size="${f.toFixed(1)}" text-anchor="${a}"${l.k ? ` class="ml ml-${l.k}" style="stroke-width:${(f * .32).toFixed(1)}px"` : ''}>${testo}</text>`;
        }
      }
    }
    return '';
  }).join('');
  const sea = hero ? '#163c54' : 'var(--sea)';
  const terra = hero ? 'style="fill:#24597a;stroke:#2f6a8d"' : '', vicini = hero ? ' style="fill:#1f5070;stroke:#1f5070"' : '';   // vicini: gli altri Paesi (M.v, da strumenti/mappa-vicini.js), tra il mare e la terra del viaggio
  const route = RP.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  // Frecce sul percorso (solo mappa grande): a metà dei tratti lunghi, distanziate, nel verso del viaggio
  let arrows = '';
  if (hero) {
    const min = vw * .1, gap = vw * .17, sz = r * 1.75, put = [];
    for (let k = 1; k < RP.length; k++) {
      const [x1, y1] = RP[k - 1], [x2, y2] = RP[k], dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
      if (len < min) continue;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (put.some(([px, py]) => Math.hypot(px - mx, py - my) < gap)) continue;
      put.push([mx, my]);
      const ux = dx / len, uy = dy / len, f = (a, b) => `${(mx + ux * a - uy * b).toFixed(1)},${(my + uy * a + ux * b).toFixed(1)}`;
      arrows += `<polygon class="rarr" points="${f(sz, 0)} ${f(-sz * .7, sz * .75)} ${f(-sz * .35, 0)} ${f(-sz * .7, -sz * .75)}"/>`;
    }
  }
  return `<svg viewBox="${vb.join(' ')}" data-terra="0 0 ${M.w} ${M.h}" class="mp" ${hero ? 'aria-hidden="true"' : ''}><rect x="-2000" y="-2000" width="6000" height="6000" fill="${sea}"/>${M.v ? `<path class="vicini" d="${M.v}"${vicini}/>` : ''}<path class="land" d="${M.d}" ${terra}/>
  <polyline class="route${hero ? ' route-flow' : ''}" fill="none" ${hero ? 'stroke="#e4682b" stroke-width="2" stroke-dasharray="6 5" vector-effect="non-scaling-stroke"' : ''} points="${route}"/>${arrows}
  ${(hero ? [] : all).map(s => { const [x, y] = xy(s.ll), v = visto(s.i, s.j); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${v ? r * 1.15 : r}" fill="${v ? '#f6c344' : 'var(--fjord2)'}" ${v ? `stroke="var(--ink)" stroke-width="1.5" vector-effect="non-scaling-stroke"` : ''} class="${on(s) ? '' : 'dim'}"/>`; }).join('')}
  ${notti.map(d => { const [x, y] = xy(d.ll); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 1.15).toFixed(1)}" fill="#fff" stroke="#163c54" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`; }).join('')}
  ${(hero ? [] : bases).map(d => { const [x, y] = xy(d.ll), i = DAYS.indexOf(d), show = sel == null || i === sel || i === sel - 1; return `<rect x="${x - r * 1.5}" y="${y - r * 1.5}" width="${r * 3}" height="${r * 3}" rx="${r * .5}" fill="#e4682b" class="${show ? '' : 'dim'}"/>`; }).join('')}${hero ? `<circle class="spulse" cx="${P0[0].toFixed(1)}" cy="${P0[1].toFixed(1)}" r="${(r * 2.2).toFixed(1)}"/>${capi.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 1.5).toFixed(1)}" fill="#fff" stroke="#e4682b" stroke-width="3" vector-effect="non-scaling-stroke"/>`).join('')}` : ''}${labels}</svg>`;
}
return { svg };
}
// La mappa di copertina su una tela larga w pixel, per il PDF e per l'immagine ricordo: un'immagine fatta dall'svg non avrebbe i nostri caratteri. Senza il colore del mare lo sfondo resta trasparente. sfuma: in quanti pixel la terra si spegne ai bordi, della tela o del disegno; il percorso e i nomi restano interi. piena: il percorso è una linea continua, senza frecce, con il bordo di questo colore
Cartina.tela = (svg, w, { mare, terra, costa, vicini, via, segno, giro, nomi, alone, sfuma, piena }) => {
  const s = new DOMParser().parseFromString(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml').documentElement;
  const [vx, vy, vw, vh] = s.getAttribute('viewBox').split(' ').map(Number), c = document.createElement('canvas'), x = c.getContext('2d'), k = w / vw, px = n => n / k * w / 800;
  c.width = w; c.height = Math.round(vh * k); x.scale(k, k); x.translate(-vx, -vy); x.lineJoin = 'round';
  if (mare) { x.fillStyle = mare; x.fillRect(vx, vy, vw, vh); }
  const n = (e, a) => Number(e.getAttribute(a)), punti = e => { const p = new Path2D(); e.getAttribute('points').trim().split(/\s+/).forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](...q.split(',').map(Number))); return p; };
  const spegni = () => {
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out';
    const T = s.dataset.terra.split(' ').map(Number), [a, b, d, e] = [Math.max(0, (T[0] - vx) * k), Math.max(0, (T[1] - vy) * k), Math.min(w, (T[2] - vx) * k), Math.min(c.height, (T[3] - vy) * k)];
    // Solo dove la terra continua oltre il disegno: dove finisce col mare il bordo è la costa, e resta netta
    const N = [...s.querySelectorAll('path')].flatMap(q => q.getAttribute('d').match(/-?\d+(\.\d+)?/g).map(Number)), tocca = (asse, f) => N.some((z, i) => i % 2 === asse && f(z));
    for (const [x0, y0, x1, y1] of [tocca(0, z => z < 2) && [a, 0, a + sfuma, 0], tocca(0, z => z > T[2] - 2) && [d, 0, d - sfuma, 0], tocca(1, z => z < 2) && [0, b, 0, b + sfuma], tocca(1, z => z > T[3] - 2) && [0, e, 0, e - sfuma]].filter(Boolean)) { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, c.height); }
    x.restore(); sfuma = 0;
  };
  for (const e of s.children) {
    if (e.matches('.spulse')) continue;
    if (sfuma && e.tagName === 'polyline') spegni();
    if (e.tagName === 'path') { const p = new Path2D(e.getAttribute('d')), v = e.matches('.vicini'); x.fillStyle = v ? vicini : terra; x.fill(p); x.strokeStyle = v ? vicini : costa; x.lineWidth = px(2); x.stroke(p); }
    else if (e.tagName === 'polyline') { const p = punti(e); if (piena) { x.lineCap = 'round'; x.strokeStyle = piena; x.lineWidth = px(9); x.stroke(p); } x.strokeStyle = via; x.lineWidth = px(piena ? 5.5 : 4); if (!piena) x.setLineDash([px(12), px(9)]); x.stroke(p); x.setLineDash([]); x.lineCap = 'butt'; }
    else if (e.tagName === 'polygon' && !piena) { const p = punti(e); p.closePath(); x.fillStyle = via; x.fill(p); }
    else if (e.tagName === 'circle') { x.beginPath(); x.arc(n(e, 'cx'), n(e, 'cy'), n(e, 'r'), 0, 7); x.fillStyle = segno; x.fill(); x.strokeStyle = e.getAttribute('stroke') === '#e4682b' ? via : giro; x.lineWidth = px(3.5); x.stroke(); }
    else if (e.tagName === 'text') {
      x.font = `800 ${n(e, 'font-size')}px Montserrat, sans-serif`; x.textAlign = { start: 'left', end: 'right', middle: 'center' }[e.getAttribute('text-anchor')];
      // un nome lungo può stare su due righe (tspan)
      let y = n(e, 'y'); x.strokeStyle = alone; x.lineWidth = n(e, 'font-size') * .3;
      for (const r of e.children.length ? [...e.children] : [e]) { y += n(r, 'dy'); x.strokeText(r.textContent.trim(), n(e, 'x'), y); x.fillStyle = nomi; x.fillText(r.textContent.trim(), n(e, 'x'), y); }
    }
  }
  return c;
};
// La strada di un viaggio in piccolo: i posti dove si dorme uniti nell'ordine, nella loro posizione vera, senza la terra sotto. È il segno con cui un viaggio si riconosce, uguale ovunque: sulle proposte, nelle mete, nel viaggio.
// L: [{ ll, n }], n le notti. Il cerchio vuoto è il primo letto, un punto è più grande se ci si resta di più. Dentro un <svg> si colora con currentColor (i punti) e --via (la strada)
// fatta: in viaggio, a quale letto si è arrivati. Fin lì la strada è una linea piena, poi resta tratteggiata
Cartina.strada = function (L, w = 96, h = 72, fatta = -1) {
  if (!L.length) return '';
  const k = Math.cos(L.reduce((s, p) => s + p.ll[0], 0) / L.length * Math.PI / 180), P = L.map(p => [p.ll[1] * k, -p.ll[0]]), X = P.map(p => p[0]), Y = P.map(p => p[1]);
  const x0 = Math.min(...X), y0 = Math.min(...Y), dx = Math.max(...X) - x0, dy = Math.max(...Y) - y0, m = 11, s = Math.min((w - 2 * m) / (dx || 1e-9), (h - 2 * m) / (dy || 1e-9));
  const q = P.map(([x, y]) => dx || dy ? [(w - dx * s) / 2 + (x - x0) * s, (h - dy * s) / 2 + (y - y0) * s].map(n => Math.round(n * 10) / 10) : [w / 2, h / 2]);
  // Due volte nello stesso posto: un punto solo, con tutte le sue notti
  const punti = [...q.reduce((M, p, i) => { const c = p.join(); M.set(c, { p, n: (M.get(c)?.n || 0) + L[i].n, primo: M.get(c)?.primo || !i, qui: M.get(c)?.qui || i === fatta, poi: (M.get(c)?.poi ?? true) && i > fatta }); return M; }, new Map()).values()];
  return `<svg class="strada" viewBox="0 0 ${w} ${h}" aria-hidden="true">${q.length > 1 ? `<path d="M${q.map(p => p.join(' ')).join('L')}"/>` : ''}${fatta > 0 ? `<path class="fatta" pathLength="1" d="M${q.slice(0, fatta + 1).map(p => p.join(' ')).join('L')}"/>` : ''}${punti.map(({ p, n, primo, qui, poi }) => `<circle${qui ? ' class="qui"' : fatta >= 0 && poi ? ' class="poi"' : primo ? ' class="inizio"' : ''} cx="${p[0]}" cy="${p[1]}" r="${Math.min(3 + n * .55, 7).toFixed(1)}"/>`).join('')}</svg>`;
};
if (typeof module === 'object') module.exports = { riquadro, Cartina }; else root.Cartina = Cartina;
})(this);
