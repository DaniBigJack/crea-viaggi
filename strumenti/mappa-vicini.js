// I Paesi vicini sulla mappa disegnata: senza, la Bosnia ha il colore del mare. Scrive la chiave "v" in catalogo/<destinazione>/mappa.js, accanto alla forma del Paese ("d").
// La forma viene da Natural Earth 1:10m (pubblico dominio), nel pacchetto npm world-atlas, da tenere fuori dal repository:
//   npm install --prefix /tmp/ne world-atlas@2
//   node strumenti/mappa-vicini.js /tmp/ne/node_modules/world-atlas/countries-10m.json             tutte le destinazioni
//   node strumenti/mappa-vicini.js /tmp/ne/node_modules/world-atlas/countries-10m.json croazia     solo queste
// Dopo ogni mappa nuova o cambiata si lancia di nuovo: la chiave si riscrive da capo. Dove attorno c'è solo mare (Islanda) non si scrive niente.
const fs = require('fs'), path = require('path');
const [, , atlante, ...solo] = process.argv, dir = path.join(__dirname, '..', 'catalogo');
if (!atlante) { console.log('uso: node strumenti/mappa-vicini.js <countries-10m.json> [destinazione …]'); process.exit(1); }
const topo = JSON.parse(fs.readFileSync(atlante, 'utf8')), { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
// TopoJSON: ogni arco è una fila di passi, un anello è una fila di archi (~i = al contrario)
const archi = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); });
const giro = L => L.flatMap((i, k) => { const a = i < 0 ? [...archi[~i]].reverse() : archi[i]; return k ? a.slice(1) : a; });
// La Russia passa il 180° meridiano: si scrive senza salti, e poi la si cerca anche un giro di mondo più in là
const anello = L => { let giri = 0, prima; return giro(L).map(([x, y]) => { if (prima !== undefined && Math.abs(x - prima) > 180) giri += x < prima ? 360 : -360; prima = x; return [x + giri, y]; }); };
const paesi = topo.objects.countries.geometries.filter(g => g.arcs).map(g => ({ nome: g.properties.name, forme: (g.type === 'Polygon' ? [g.arcs] : g.arcs).map(p => p.map(anello)) }));
const dentro = ([x, y], P) => { let si = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) si = !si; return si; };
// Un anello tagliato sul riquadro della mappa, un lato alla volta
function taglia(P, w, h) {
  for (const [k, lim, s] of [[0, 0, 1], [0, w, -1], [1, 0, 1], [1, h, -1]]) {
    const ok = p => (p[k] - lim) * s >= 0, Q = [];
    P.forEach((p, i) => { const q = P[(i + P.length - 1) % P.length]; if (ok(p) !== ok(q)) { const t = (lim - q[k]) / (p[k] - q[k]); Q.push([q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]); } if (ok(p)) Q.push(p); });
    P = Q; if (!P.length) return P;
  }
  return P;
}
// Meno punti, senza spostare la linea di più di un pixel e mezzo su mille (Douglas-Peucker)
function snella(P, e = 1.5) {
  if (P.length < 3) return P;
  const [a, z] = [P[0], P.at(-1)], L = Math.hypot(z[0] - a[0], z[1] - a[1]); let m = 0, n = 0;
  P.forEach((p, i) => { const d = L ? Math.abs((z[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (z[1] - a[1])) / L : Math.hypot(p[0] - a[0], p[1] - a[1]); if (d > m) { m = d; n = i; } });
  return m <= e ? [a, z] : [...snella(P.slice(0, n + 1), e).slice(0, -1), ...snella(P.slice(n), e)];
}
const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

for (const id of JSON.parse(fs.readFileSync(path.join(dir, 'indice.json'), 'utf8')).destinations.filter(d => !solo.length || solo.includes(d))) {
  const file = path.join(dir, id, 'mappa.js'), testo = fs.readFileSync(file, 'utf8'), [, prima, json, dopo] = testo.match(/^([\s\S]*?window\.MAPDATA\s*=\s*)(\{[\s\S]*\})([\s\S]*)$/), M = JSON.parse(json);
  const xy = ([lng, lat]) => [(lng - M.B[0]) * M.K * M.sx, (M.B[3] - lat) * M.sx];
  const basi = JSON.parse(fs.readFileSync(path.join(dir, id, 'destinazione.json'), 'utf8')).bases.map(b => [b.ll[1], b.ll[0]]);
  // Il Paese del viaggio è quello con più posti dove si dorme: nessun nome da scrivere a mano
  const quanti = p => basi.filter(b => p.forme.some(f => dentro(b, f[0]))).length, suo = paesi.reduce((m, p) => quanti(p) > quanti(m) ? p : m);
  const v = [], nomi = [];
  for (const p of paesi) if (p !== suo) {
    const R = p.forme.flatMap(f => [0, 360, -360].map(g => snella(taglia(f[0].map(([x, y]) => xy([x + g, y])), M.w, M.h)))).filter(P => P.length > 2 && area(P) > 12);
    if (R.length) { nomi.push(p.nome); v.push(...R.map(P => 'M' + P.map(q => q.map(Math.round).join()).join('L') + 'Z')); }
  }
  delete M.v; if (v.length) M.v = v.join('');
  fs.writeFileSync(file, prima + JSON.stringify(M) + dopo);
  console.log(`${id} (${suo.nome}): ${nomi.length ? `${nomi.join(', ')}, ${M.v.length} caratteri` : 'solo mare'}`);
}
