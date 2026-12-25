// Le pagine che Google può trovare: una per ogni viaggio, una per ogni destinazione e l'elenco. Fatte dal catalogo, con le stesse regole dell'app: qui non si scrive niente a mano.
//   node strumenti/pagine.js           le scrive in viaggi/, con sitemap.xml, se in strumenti/sito.json "pagine" è true; se è false le toglie. Lo lancia anche build.ps1
//   node strumenti/pagine.js --guarda  le fa vedere su questo computer, senza scrivere niente: http://localhost:8124/viaggi/
// L'indirizzo del sito sta solo in strumenti/sito.json. I link tra le pagine e verso l'app sono relativi: l'indirizzo intero serve a Google e ai messaggi.
// Le pagine non hanno codice da eseguire e non chiamano nessuno: solo testo, foto e stile (strumenti/pagine.css).
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
const A = require('../abbina.js'), C = require('../componi.js'), Costi = require('../costi.js'), Voli = require('../voli.js');
const radice = path.join(__dirname, '..'), CARTELLA = 'viaggi', MARCA = 'I Viaggi di Daniele';
const testo = f => fs.readFileSync(path.join(radice, f), 'utf8'), leggi = async f => JSON.parse(testo('catalogo/' + f));

// ——— parole ———
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const maiu = s => s[0].toUpperCase() + s.slice(1);
const unici = L => [...new Set(L)];
const euro = n => n.toLocaleString('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' }) + ' €';
const num = n => n.toLocaleString('it-IT', { useGrouping: 'always' });
const ore = h => { const m = Math.round(h * 60), o = Math.floor(m / 60), r = m % 60; return [o && o + ' h', r && r + ' min'].filter(Boolean).join(' '); };
const quanti = (n, uno, tanti) => n === 1 ? uno : n + ' ' + tanti;
const elenco = L => L.join(', ').replace(/, ([^,]*)$/, ' e $1');
const giornoMese = s => C.con('il', s, { day: 'numeric', month: 'long', year: 'numeric' });
// Le descrizioni per Google: si tagliano alla fine di una parola
const taglia = (s, n) => s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.]+\S*$/, '') + '…';
// I mesi nell'ordine in cui si susseguono, partendo dopo un mese in cui non si va: 11, 12, 1, 2
function inFila(L) { const p = L.length === 12 ? 1 : L.find(m => !L.includes(m === 1 ? 12 : m - 1)); return [...L].sort((a, b) => (a - p + 12) % 12 - (b - p + 12) % 12); }
// "da giugno a settembre", "a maggio e settembre", "tutto l'anno", come nell'app (neiMesi in crea.js). Con due stagioni: "da marzo a maggio, a ottobre e novembre"
function neiMesi(L) {
  if (L.length === 12) return 'tutto l\'anno';
  const periodi = [];
  for (const m of inFila(L)) { const u = periodi.at(-1); if (u && m === u.at(-1) % 12 + 1) u.push(m); else periodi.push([m]); }
  const nomi = F => elenco(F.map((m, i) => i ? A.MESI[m - 1] : A.aMese(m)));
  return periodi.some(F => F.length > 2) ? periodi.map(F => F.length > 2 ? `da ${A.MESI[F[0] - 1]} ${A.aMese(F.at(-1))}` : nomi(F)).join(', ') : nomi(periodi.flat());
}
const breve = D => D.dest.name.split(/[:,]/)[0];   // "Canarie: Tenerife e La Gomera" → "Canarie"
const FATICA = ['Per tutti', 'Passeggiate facili', 'Mezza giornata a piedi o in acqua', 'Impegnativo', 'Molto impegnativo'];
const MEZZO = { car: 'In auto a noleggio', '4x4': 'In 4x4 a noleggio', guided: 'Con guida o autista', public: 'Senza auto' };

// ——— dal catalogo ———
// L'indirizzo di una pagina viene dagli id, che non cambiano mai, e non dal nome del viaggio: hr-laghi-canyon → viaggi/croazia/laghi-canyon/
const indirizzoDi = (D, route) => `${CARTELLA}/${D.id}/${route ? route.id.replace(/^[a-z]{2}-/, '') + '/' : ''}`;

function prepara(route, D, tempi, regole) {
  const vicino = regole.limits.local_min, K = regole.matching.costs, r = C.prezza(route, D, tempi, vicino);
  // Il viaggio com'è scritto, con tutte le tappe: una pagina non sa in che mese si parte. Quelle che non vanno bene tutto l'anno lo dicono
  const giorni = route.days.map(d => ({ ...d, programma: d.stops.map(s => s.link ? { l: D.links[s.link], at: s.at, back: !!s.back, new_car: !!s.new_car } : { b: D.blocks[s.block], at: s.at }) }));
  const tappe = unici(giorni.flatMap(d => d.programma.map(x => x.b).filter(Boolean))), passaggi = unici(giorni.flatMap(d => d.programma.map(x => x.l).filter(Boolean)));
  const mesi = inFila(route.months).map(m => {
    // Il costo del mese conta solo le tappe che in quel mese si possono fare, come nell'app
    const a = A.adatta(route, D, { mese: m, fatica: 5 }, regole.matching), cose = a ? a.days.flatMap(d => d.programma).map(x => x.b || x.l) : [];
    const costo = a && Costi.calcola(r, D, { mese: m, persone: K.people, biglietti: cose.reduce((s, x) => s + (x.cost_eur || 0), 0) }, K);
    return { m, max: D.dest.climate.tmax_c[m - 1], min: D.dest.climate.tmin_c[m - 1], costo, parole: costo && C.costo(r, a.days, D, m, K.people, K) };
  });
  const notti = [];
  giorni.forEach((d, i) => { const u = notti.at(-1); if (!d.base) return; if (u?.b.id === d.base && u.a === i) u.a = i + 1; else notti.push({ b: D.bases[d.base], da: i, a: i + 1 }); });
  return { route, D, giorni, tappe, passaggi, mesi, notti, guida: C.guida(giorni, route, D, tempi, vicino), dove: indirizzoDi(D, route), titolo: `${breve(D)} in ${giorni.length} giorni: ${route.name}` };
}

async function carica() {
  const regole = JSON.parse(testo('catalogo/regole.json')), indice = await leggi('indice.json');
  return Promise.all(indice.destinations.map(async id => {
    const D = await A.completa(leggi, id), tempi = await leggi(id + '/tempi.json'), w = {};
    new Function('window', testo(`catalogo/${id}/mappa.js`))(w);
    return { D, mappa: w.MAPDATA, viaggi: D.routes.filter(x => !x.retired).map(x => prepara(x, D, tempi, regole)), dove: indirizzoDi(D) };
  }));
}

// ——— la mappa: il percorso e i posti dove si dorme, come la copertina dell'app (mapSVG in app.js). Un file a parte, così la pagina resta leggera ———
function mappaSVG(v, M) {
  const { D, route, giorni, notti } = v, porto = c => D.dest.airports.find(x => x.code === c), xy = ll => [(ll[1] - M.B[0]) * M.K * M.sx, (M.B[3] - ll[0]) * M.sx];
  const arrivo = porto(route.airport), rientro = porto(route.airport_out || route.airport);
  const punti = [arrivo.ll, ...giorni.flatMap(d => [...d.programma.flatMap(x => x.b ? [x.b.ll] : [D.ll[x.back ? x.l.to : x.l.from], D.ll[x.back ? x.l.from : x.l.to]]), ...(d.base ? [D.bases[d.base].ll] : [])]), rientro.ll].map(xy).filter((p, i, L) => !i || p[0] !== L[i - 1][0] || p[1] !== L[i - 1][1]);
  // Un riquadro largo quanto alto, o poco più, intorno al percorso, con il posto per i nomi. Mai oltre il disegno della terra, che lì finisce con un taglio dritto
  const xs = punti.map(p => p[0]), ys = punti.map(p => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let w = Math.max((x1 - x0) * 1.35, M.w * .08), h = Math.max((y1 - y0) * 1.25, M.w * .08);
  if (w / h > 1.5) h = w / 1.5; else if (w / h < .85) w = h * .85;
  // Dove finisce col mare, come a ovest dell'Islanda, si può andare un po' oltre
  const N = M.d.match(/-?\d+(\.\d+)?/g).map(Number), X = N.filter((_, i) => i % 2 === 0), Y = N.filter((_, i) => i % 2), mare = M.w * .05;
  const sx = X.some(n => n < 2) ? 0 : -mare, dx = X.some(n => n > M.w - 2) ? M.w : M.w + mare, su = Y.some(n => n < 2) ? 0 : -mare, giu = Y.some(n => n > M.h - 2) ? M.h : M.h + mare;
  w = Math.min(w, dx - sx); h = Math.min(h, giu - su);
  const vx = Math.min(Math.max((x0 + x1 - w) / 2, sx), dx - w), vy = Math.min(Math.max((y0 + y1 - h) / 2, su), giu - h), f = Math.max(w, h * .8) / 30, r = f * .42, n1 = n => n.toFixed(1);
  // Solo i pezzi di terra che si vedono
  const terra = M.d.split(/(?=M)/).filter(p => { const N = p.match(/-?\d+(\.\d+)?/g).map(Number), X = N.filter((_, i) => i % 2 === 0), Y = N.filter((_, i) => i % 2); return Math.max(...X) > vx && Math.min(...X) < vx + w && Math.max(...Y) > vy && Math.min(...Y) < vy + h; }).join('');
  // I due capi del percorso, uno solo se si torna da dove si è partiti
  const capi = [{ p: punti[0], t: 'Partenza', c: 'p', o: r * 2.6 }, ...(rientro === arrivo ? [] : [{ p: xy(rientro.ll), t: 'Rientro', c: 'p', o: r * 2.6 }])], letti = unici(notti.map(n => n.b)).map(b => ({ p: xy(b.ll), t: b.name, c: 'b', o: r * 2 }));
  const intorno = ({ p: [x, y] }, k) => [x - k, y - k, x + k, y + k], segni = [...letti.map(x => intorno(x, r)), ...capi.map(x => intorno(x, r * 1.8))], nomi = [];
  const sopra = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])), usciti = b => b[0] < vx || b[2] > vx + w || b[1] < vy || b[3] > vy + h;
  const scritte = [...capi, ...letti].map(({ p: [x, y], t, c, o }) => {
    const l = t.length * f * .56, giu = o + f * .75, su = -o - f * .35;
    const prove = [[o, 0, 0], [-o, 0, 1], [0, su, .5], [0, giu, .5], [o, giu, 0], [o, su, 0], [-o, giu, 1], [-o, su, 1], [0, su - f, .5], [0, giu + f, .5], [0, su - f * 2.2, .5], [0, giu + f * 2.2, .5]].map(([dx, dy, a]) => [x + dx - l * a, y + dy, [x + dx - l * a, y + dy - f * .65, x + dx + l * (1 - a), y + dy + f * .5]]);
    // Il primo posto libero; se non c'è, quello che copre di meno. Coprire un punto è peggio che toccare un nome
    const peso = b => (usciti(b) ? 1e9 : 0) + segni.reduce((s, q) => s + sopra(b, q) * 20, 0) + nomi.reduce((s, q) => s + sopra(b, q), 0), [tx, ty, b] = prove.reduce((m, q) => peso(q[2]) < peso(m[2]) ? q : m);
    nomi.push(b);
    return `<text x="${n1(tx)}" y="${n1(ty + f * .35)}" class="${c}">${esc(t)}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[vx, vy, w, h].map(n1).join(' ')}" width="640" height="${Math.round(640 * h / w)}"><style>text{font:600 ${n1(f)}px system-ui,sans-serif;fill:#fff;stroke:#163c54;stroke-width:${n1(f * .3)}px;stroke-linejoin:round;paint-order:stroke}.p{fill:#ffd2b8}</style>`
    + `<rect x="${n1(vx)}" y="${n1(vy)}" width="${n1(w)}" height="${n1(h)}" fill="#163c54"/>${M.v ? `<path d="${M.v}" fill="#1f5070"/>` : ''}<path d="${terra}" fill="#24597a" stroke="#2f6a8d" stroke-width="${n1(f * .08)}"/>`
    + `<polyline points="${punti.map(p => p.map(n1).join(',')).join(' ')}" fill="none" stroke="#e4682b" stroke-width="${n1(f * .2)}" stroke-dasharray="${n1(f * .55)} ${n1(f * .4)}" stroke-linejoin="round" stroke-linecap="round"/>`
    + letti.map(({ p: [x, y] }) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="#fff" stroke="#163c54" stroke-width="${n1(r * .35)}"/>`).join('')
    + `${capi.map(({ p: [x, y] }) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * 1.4)}" fill="#fff" stroke="#e4682b" stroke-width="${n1(r * .7)}"/>`).join('')}${scritte}</svg>\n`;
}

// ——— pezzi di pagina. su = la strada per tornare alla radice del sito: "../../../" ———
const PICCOLA = 320;   // larghezza delle miniature di foto-leggere.py
const leggera = f => fs.existsSync(path.join(radice, f));
// La copia leggera a chi la sa aprire, la foto del catalogo agli altri e a Google Immagini
function foto(D, k, alt, su, { sizes = '(min-width:800px) 720px, 100vw', subito = false } = {}) {
  const p = D.photos[k], f = `foto/${D.id}/${k}`, L = [[f + '-p.avif', PICCOLA], [f + '.avif', p.w]].filter(([x]) => leggera(x));
  return `<picture>${L.length ? `<source type="image/avif" srcset="${L.map(([x, w]) => `${su}${x} ${w}w`).join(', ')}" sizes="${sizes}">` : ''}<img src="${su}catalogo/${D.id}/img/${k}.jpg" alt="${esc(alt)}" width="${p.w}" height="${p.h}"${subito ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></picture>`;
}
const credito = (D, k) => { const f = D.photos[k]; return `Foto: <a href="${esc(f.url)}" rel="noopener">${esc(f.author)}</a> · <a href="${esc(f.licence_url)}" rel="noopener">${esc(f.licence)}</a>`; };
const chi = (D, k) => Object.values(D.blocks).find(b => b.photo === k)?.name || D.dest.name;   // il luogo di una foto: serve a chi non la vede
const alt = (D, k, luogo = chi(D, k)) => luogo.includes(D.dest.country) ? luogo : `${luogo}, ${D.dest.country}`;

const fatti = L => `<dl class="fatti">${L.filter(Boolean).map(([k, v, w]) => `<div><dt>${k}</dt><dd>${v}${w ? `<small>${w}</small>` : ''}</dd></div>`).join('')}</dl>`;
const forbice = v => { const L = v.mesi.map(x => x.costo?.giorno).filter(Boolean), [a, b] = [Math.min(...L), Math.max(...L)]; return !L.length ? null : a === b ? '~' + euro(a) : `~${num(a)}–${euro(b)}`; };
const scheda = (v, su, tag = 'h3') => `<li class="scheda"><a href="${su}${v.dove}">${foto(v.D, v.route.photo, '', su, { sizes: '(min-width:700px) 340px, 100vw' })}<div><${tag}>${esc(v.route.name)}</${tag}><p>${[v.giorni.length + ' giorni', neiMesi(v.route.months), forbice(v) && forbice(v) + ' al giorno'].filter(Boolean).map(esc).join(' · ')}</p></div></a></li>`;
const DOPO = 'Scegli la data: il programma si adatta ai tuoi voli, e hai mappa, foto e storie dei luoghi anche senza rete. Senza iscrizione.';
const invito = (href, t, sotto = DOPO) => `<p class="invito"><a class="btn" href="${href}">${t}</a><small>${sotto}</small></p>`;

function pagina({ dove, titolo, descrizione, corpo, dati, briciole, figura, sito }) {
  const su = '../'.repeat(dove.split('/').length - 1), url = sito + dove, css = `${CARTELLA}/pagine.css?v=${crypto.createHash('sha256').update(testo('strumenti/pagine.css')).digest('hex').slice(0, 8)}`;
  const grafo = [{ '@type': 'BreadcrumbList', itemListElement: briciole.map(([n, d], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: sito + d })) }, ...dati];
  return `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(descrizione)}">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="${MARCA}"><meta property="og:locale" content="it_IT">
<meta property="og:url" content="${esc(url)}"><meta property="og:title" content="${esc(titolo)}"><meta property="og:description" content="${esc(descrizione)}">
<meta property="og:image" content="${esc(sito + figura.src)}"><meta property="og:image:width" content="${figura.w}"><meta property="og:image:height" content="${figura.h}"><meta property="og:image:alt" content="${esc(figura.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1c4a66">
<link rel="icon" type="image/png" href="${su}icons/icon-192.png"><link rel="apple-touch-icon" href="${su}icons/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff2" crossorigin href="${su}fonts/montserrat-latin.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="${su}fonts/open-sans-latin.woff2">
<link rel="stylesheet" href="${su}${css}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header><a class="casa" href="${su}${CARTELLA}/"><img src="${su}icons/logo.png" alt="" width="34" height="34">${MARCA}</a><a class="crea" href="${su}">Apri l'app</a></header>
<main id="contenuto">
${corpo(su)}
</main>
<footer><p><b>${MARCA}</b></p><p>Viaggi già pronti, giorno per giorno. Sei domande e l'app propone quelli adatti a te.</p>
<p><a href="${su}${CARTELLA}/">Tutti i viaggi</a> · <a href="${su}">Crea il tuo viaggio</a> · <a href="${su}?privacy">Privacy</a></p></footer>
</body>
</html>
`;
}
const passi = (L, su) => `<nav class="briciole" aria-label="Dove sei"><ol>${L.map(([n, d], i) => i < L.length - 1 ? `<li><a href="${su}${d}">${esc(n)}</a></li>` : `<li aria-current="page">${esc(n)}</li>`).join('')}</ol></nav>`;
const testata = (D, k, su, sopra, titolo) => `<div class="cima">${foto(D, k, alt(D, k), su, { sizes: '(min-width:1100px) 1100px, 100vw', subito: true })}<h1><span>${esc(sopra)}</span> ${esc(titolo)}</h1></div>`;
const figuraDi = (D, k) => ({ src: `catalogo/${D.id}/img/${k}.jpg`, w: D.photos[k].w, h: D.photos[k].h, alt: alt(D, k) });
// Autore e licenza di ogni foto che si vede nella pagina, nella forma che legge Google Immagini
const datiFoto = (D, L, sito) => unici(L).map(k => { const f = D.photos[k]; return { '@type': 'ImageObject', contentUrl: `${sito}catalogo/${D.id}/img/${k}.jpg`, license: f.licence_url, acquireLicensePage: f.url, creditText: f.author, creator: { '@type': 'Person', name: f.author }, copyrightNotice: f.author }; });
const sede = u => new URL(u).hostname.replace(/^www\./, '');
const fonti = L => `<details class="fonti"><summary>Fonti</summary><ul>${L.filter(x => x[1]?.length).map(([n, S, quando]) => `<li><b>${esc(n)}</b> ${unici(S).map(u => `<a href="${esc(u)}" rel="noopener">${esc(sede(u))}</a>`).join(', ')}${quando ? ` <small>controllato ${esc(giornoMese(quando))}</small>` : ''}</li>`).join('')}</ul></details>`;

// ——— un viaggio ———
// Con quanto anticipo, solo se lo dice la fonte (book_days_before, book_opens_days in FORMATO.md)
const mesiGiorni = n => n >= 60 ? `${n} giorni prima, circa ${Math.round(n / 30)} mesi` : n === 1 ? 'il giorno prima' : n + ' giorni prima';
const anticipo = x => x?.book_opens_days != null ? `si prenota da circa ${mesiGiorni(x.book_opens_days).replace(', circa ', ', ')}` : x?.book_days_before === 1 ? 'entro il giorno prima' : x?.book_days_before != null ? `almeno ${mesiGiorni(x.book_days_before)}` : '';
function daPrenotare(v) {
  const letti = unici(v.notti.map(n => n.b)).map(b => { const pieni = (b.sleep?.busy || []).filter(m => v.route.months.includes(m)), x = anticipo(b) || anticipo(b.sleep); return (pieni.length || b.book_opens_days != null) && [`Dormire ${A.prepA(b.name)} ${b.name}`, [pieni.length && `i letti finiscono presto ${neiMesi(pieni)}`, x].filter(Boolean).join(': ')]; });
  const corse = v.giorni.flatMap(d => d.programma).filter(x => x.l && (x.l.book_ahead || anticipo(x.l))).map(x => [A.nomePassaggio(v.D, x), anticipo(x.l)]);
  const visite = v.tappe.filter(b => b.guide || anticipo(b)).map(b => [b.name, [b.guide && 'si fa solo con una guida', anticipo(b)].filter(Boolean).join(', ')]);
  return [...new Map([...letti, ...corse, ...visite].filter(Boolean)).entries()];
}

function paginaViaggio(v, S, sito) {
  const { D, route, giorni, tappe, passaggi, mesi, notti, guida } = v, n = giorni.length, luogo = breve(D), porto = c => D.dest.airports.find(x => x.code === c), arrivo = porto(route.airport), rientro = porto(route.airport_out || route.airport);
  const briciole = [['Viaggi', CARTELLA + '/'], [D.dest.name, S.dove], [route.name, v.dove]], km = Math.round(guida.reduce((s, g) => s + g.km, 0) / 10) * 10, viste = new Set([route.photo]);
  // Una foto per giorno, quella della prima tappa che ne ha una non ancora vista
  const figure = giorni.map(d => { const k = d.programma.map(x => x.b?.photo).find(k => k && D.photos[k] && !viste.has(k)); viste.add(k); return k; });
  const misto = new Set(tappe.map(b => b.level)).size > 1, prima = [...new Set(route.months.flatMap(m => C.anticipo(D.dest, `2027-${String(m).padStart(2, '0')}-15`) || []))].sort();
  const quando = b => { const L = route.months.filter(m => b.months.includes(m)); return L.length < route.months.length ? `Solo ${neiMesi(L)}.` : ''; };
  const eur = x => x.cost_eur == null ? 'prezzo da verificare' : x.cost_eur ? '~' + x.cost_eur.toLocaleString('it-IT') + ' €' : x.takes_car ? 'gratis per i passeggeri, l\'auto si paga a parte' : 'gratis';
  const viste2 = new Set(), ancora = b => { const x = viste2.has(b.id); viste2.add(b.id); return x ? '' : ` id="${esc(b.id)}"`; };
  const tappa = ({ b, at }) => `<li${ancora(b)}><h4>${esc(b.name)}</h4><p class="dati">${[at && 'ore ' + at, 'circa ' + ore(b.duration_h), eur(b), b.optional && 'facoltativa', misto && A.LIVELLI[b.level].toLowerCase().replace('daniele', 'Daniele')].filter(Boolean).map(esc).join(' · ')}</p>
<p>${esc(b.text)}${quando(b) ? ` <b>${esc(quando(b))}</b>` : ''}</p>${b.optional && b.alternative ? `<p class="meno"><b>In alternativa:</b> ${esc(b.alternative)}</p>` : ''}${Voli.chiusure(b) ? `<p class="meno">${esc(Voli.chiusure(b))}.</p>` : ''}${b.warning ? `<p class="meno avviso"><b>Attenzione:</b> ${esc(b.warning)}</p>` : ''}</li>`;
  const passaggio = x => `<li class="passaggio"><h4>${esc(A.nomePassaggio(D, x))}</h4><p class="dati">${[x.at && 'ore ' + x.at, 'circa ' + ore(x.l.hours), eur(x.l), x.l.overnight && 'di notte'].filter(Boolean).map(esc).join(' · ')}</p>${x.l.text ? `<p>${esc(x.l.text)}</p>` : ''}${x.new_car ? '<p class="meno">All\'arrivo si prende un\'altra auto a noleggio.</p>' : ''}${x.l.warning ? `<p class="meno avviso"><b>Attenzione:</b> ${esc(x.l.warning)}</p>` : ''}</li>`;
  const giorno = (d, i) => {
    const b = d.base && D.bases[d.base], g = guida[i], riga = [g.h && C.guidaTesto(g.h) + ' di guida', g.h && Math.round(g.km) && num(Math.round(g.km)) + ' km', b ? `notte ${A.prepA(b.name)} ${b.name}` : d.programma.some(x => x.l?.overnight) && 'notte in viaggio'].filter(Boolean);
    return `<section class="giorno" id="giorno-${i + 1}"><h3><span>Giorno ${i + 1}</span> ${esc(d.title)}</h3>${riga.length ? `<p class="dati">${riga.map(esc).join(' · ')}</p>` : ''}
${figure[i] ? `<figure>${foto(D, figure[i], alt(D, figure[i]), S.su)}<figcaption>${credito(D, figure[i])}</figcaption></figure>` : ''}${d.over_limit ? `<p class="meno avviso"><b>Giornata lunga:</b> ${esc(d.over_limit)}</p>` : ''}${d.programma.length ? `<ul class="tappe">${d.programma.map(x => x.l ? passaggio(x) : tappa(x)).join('')}</ul>` : `<p>${{ arrival: `Giorno di arrivo ${A.prepA(arrivo.name)} ${esc(arrivo.name)}.`, departure: `Giorno di rientro da ${esc(rientro.name)}.`, transfer: 'Giorno di trasferimento.' }[d.kind] || ''}</p>`}${d.plan_b ? `<p class="meno"><b>Piano B:</b> ${esc(d.plan_b)}</p>` : ''}</section>`;
  };
  const conto = mesi.find(x => x.costo && !x.costo.alta) || mesi.find(x => x.costo), prenota = daPrenotare(v), altri = S.viaggi.filter(x => x !== v), controllo = [...tappe, ...passaggi].map(x => x.checked_at).sort()[0];
  const voli = arrivo === rientro ? `Arrivo e rientro: ${arrivo.name}` : `Arrivo ${A.prepA(arrivo.name)} ${arrivo.name}, rientro da ${rientro.name}`;
  const descrizione = taglia(`Itinerario di ${n} giorni, ${neiMesi(route.months)}: ${route.text}`, 158), app = `${S.su}#apri-${route.id}`;
  return pagina({ sito, dove: v.dove, titolo: v.titolo, descrizione, briciole, figura: figuraDi(D, route.photo),
    dati: [{ '@type': 'TouristTrip', name: v.titolo, description: route.text, url: sito + v.dove, image: sito + figuraDi(D, route.photo).src, itinerary: { '@type': 'ItemList', numberOfItems: tappe.length, itemListElement: tappe.map((b, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristAttraction', name: b.name, geo: { '@type': 'GeoCoordinates', latitude: b.ll[0], longitude: b.ll[1] } } })) } }, ...datiFoto(D, [route.photo, ...figure.filter(Boolean)], sito)],
    corpo: su => `${passi(briciole, su)}
${testata(D, route.photo, su, `${luogo} in ${n} giorni`, route.name)}
<p class="credito">${credito(D, route.photo)}</p>
${fatti([['Durata', n + ' giorni', prima.length ? `più ${prima.length > 1 ? 'uno o due' : prima[0] === 1 ? 'uno' : prima[0]} per il volo di andata` : ''], ['Periodo', esc(maiu(neiMesi(route.months)))], ['Al giorno', forbice(v) || 'Da calcolare', forbice(v) ? 'a persona in due, senza il volo' : ''], ['Fatica', `${route.difficulty} su 5`, FATICA[route.difficulty - 1]], ['Come si gira', MEZZO[route.vehicle], km ? `circa ${num(km)} km` : ''], ['Aeroporto', esc(arrivo === rientro ? arrivo.name : `${arrivo.name} e ${rientro.name}`)]])}
<p class="racconto">${esc(route.text)}</p>
<p class="meno">${esc(A.conosciuti(tappe))}</p>
${invito(app, 'Apri questo viaggio')}
<figure class="mappa"><img src="mappa.svg" alt="${esc(`Mappa del percorso. ${voli}. Si dorme a ${elenco(unici(notti.map(x => x.b.name)))}.`)}" width="640" height="${S.alta(v)}" loading="lazy" decoding="async"><figcaption>Il percorso e i posti dove si dorme.</figcaption></figure>
<h2>Giorno per giorno</h2>
<p class="meno">Il giorno 1 è quello di arrivo.${prima.length ? ` Dall'Italia si parte ${prima.length > 1 ? 'uno o due giorni' : prima[0] === 1 ? 'un giorno' : prima[0] + ' giorni'} prima.` : ''} Gli orari sono un esempio: nell'app si adattano ai tuoi voli.</p>
${giorni.map(giorno).join('\n')}
<h2>Quando andare</h2>
<div class="scorre" tabindex="0" role="region" aria-label="Temperature e costo mese per mese"><table><thead><tr><th scope="col">Mese</th><th scope="col">Massima</th><th scope="col">Minima</th>${conto ? '<th scope="col">Al giorno, a persona</th>' : ''}</tr></thead><tbody>${mesi.map(x => `<tr><th scope="row">${maiu(A.MESI[x.m - 1])}</th><td>${num(x.max)} °C</td><td>${num(x.min)} °C</td>${conto ? `<td>${x.costo ? '~' + euro(x.costo.giorno) : 'da calcolare'}</td>` : ''}</tr>`).join('')}</tbody></table></div>
<p class="meno">Medie del mese ${esc(A.prepA(D.bases[D.dest.climate.base].name))} ${esc(D.bases[D.dest.climate.base].name)}. Il resto del Paese può essere diverso.</p>
<h2>Quanto costa</h2>
${conto ? `<p><b>${esc(maiu(A.aMese(conto.m)))}, in ${{ 2: 'due' }[conto.costo.persone] || conto.costo.persone}:</b> ${esc(conto.parole.giorno[0].toLowerCase() + conto.parole.giorno.slice(1))}. ${esc(conto.parole.tutto)}</p><dl class="costo">${conto.parole.parti.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl><p class="meno">${esc(conto.parole.nota)}</p>` : '<p>Il costo di questo viaggio è ancora da calcolare: manca almeno un prezzo controllato, e non lo indoviniamo.</p>'}
<h2>Dove si dorme</h2>
<ul class="letti">${notti.map(({ b, da, a }) => `<li><b>${esc(b.name)}</b>, ${quanti(a - da, 'una notte', 'notti')}${b.sleep ? `<p>${esc(b.sleep.area)}. ${esc(b.sleep.why)}</p>` : ''}</li>`).join('')}</ul>
${prenota.length ? `<h2>Che cosa prenotare prima</h2>\n<ul>${prenota.map(([k, x]) => `<li><b>${esc(k)}</b>${x ? `: ${esc(x)}` : ''}</li>`).join('')}</ul>` : ''}
${route.variants?.length ? `<h2>Si può fare anche così</h2>\n<ul>${route.variants.map(x => `<li>${esc(x.text)}</li>`).join('')}</ul>` : ''}
<h2>Prima di partire</h2>
<p>Documenti, visto, salute${D.dest.driving && route.vehicle !== 'public' ? ', regole di guida' : ''} e come arrivare in città dall'aeroporto sono nella pagina <a href="${su}${S.dove}#documenti">${esc(D.dest.name)}</a>.</p>
<p class="meno">${controllo ? `Prezzi e orari controllati ${esc(A.aMese(Number(controllo.slice(5, 7))))} ${controllo.slice(0, 4)} o dopo. ` : ''}Possono cambiare: si ricontrollano prima di prenotare.</p>
${invito(app, 'Apri questo viaggio')}
${altri.length ? `<h2>Altri viaggi: ${esc(luogo)}</h2>\n<ul class="schede">${altri.map(x => scheda(x, su)).join('')}</ul>` : ''}
${fonti([...tappe.map(b => [b.name, b.sources, b.checked_at]), ...passaggi.map(l => [A.nomePassaggio(D, { l }), l.sources, l.checked_at]), ...unici(notti.map(x => x.b)).filter(b => b.sleep).map(b => ['Dormire ' + A.prepA(b.name) + ' ' + b.name, b.sleep.sources, b.sleep.checked_at]), ['Clima', D.dest.climate.sources, D.dest.climate.checked_at]])}` });
}

// ——— una destinazione ———
function paginaDestinazione(S, sito) {
  const { D, viaggi } = S, d = D.dest, briciole = [['Viaggi', CARTELLA + '/'], [d.name, S.dove]], base = D.bases[d.climate.base].name, in1 = b => viaggi.find(v => v.tappe.includes(b));
  const luoghi = Object.entries(d.categories).map(([k, n]) => [n, Object.values(D.blocks).filter(b => b.category === k && in1(b))]).filter(([, L]) => L.length), porti = unici(viaggi.flatMap(v => [v.route.airport, v.route.airport_out || v.route.airport])).map(c => d.airports.find(x => x.code === c));
  const titolo = `${d.name}: ${viaggi.length > 1 ? viaggi.length + ' itinerari pronti' : 'un itinerario pronto'} e quando andare`, durate = viaggi.map(v => v.giorni.length);
  return pagina({ sito, dove: S.dove, titolo, descrizione: taglia(`${viaggi.length > 1 ? `Da ${Math.min(...durate)} a ${Math.max(...durate)} giorni. ` : ''}${d.text}`, 158), briciole, figura: figuraDi(D, d.cover),
    dati: [{ '@type': 'ItemList', name: `Viaggi: ${d.name}`, itemListElement: viaggi.map((v, i) => ({ '@type': 'ListItem', position: i + 1, name: v.titolo, url: sito + v.dove })) }, ...datiFoto(D, [d.cover, ...viaggi.map(v => v.route.photo)], sito)],
    corpo: su => `${passi(briciole, su)}
${testata(D, d.cover, su, viaggi.length > 1 ? viaggi.length + ' viaggi già pronti' : 'Un viaggio già pronto', d.name)}
<p class="credito">${credito(D, d.cover)}</p>
<p class="racconto">${esc(d.text)}</p>
<h2>I viaggi</h2>
<ul class="schede">${viaggi.map(v => scheda(v, su)).join('')}</ul>
<p class="credito">Foto dei viaggi: ${unici(viaggi.map(v => v.route.photo)).map(k => credito(D, k).replace('Foto: ', '')).join(', ')}.</p>
<h2>Quando andare</h2>
<div class="scorre" tabindex="0" role="region" aria-label="Temperature e viaggi mese per mese"><table><thead><tr><th scope="col">Mese</th><th scope="col">Massima</th><th scope="col">Minima</th><th scope="col">Viaggi</th></tr></thead><tbody>${A.MESI.map((m, i) => { const q = viaggi.filter(v => v.route.months.includes(i + 1)).length; return `<tr${q ? '' : ' class="no"'}><th scope="row">${maiu(m)}</th><td>${num(d.climate.tmax_c[i])} °C</td><td>${num(d.climate.tmin_c[i])} °C</td><td>${q || 'nessuno'}</td></tr>`; }).join('')}</tbody></table></div>
<p class="meno">Medie del mese ${esc(A.prepA(base))} ${esc(base)}, anni ${esc(d.climate.years)}. "Viaggi" dice quanti dei nostri vanno bene in quel mese.</p>
${d.good_to_know.length ? `<ul class="sapere">${d.good_to_know.map(g => `<li><b>${esc(maiu(neiMesi(g.months)))}.</b> ${esc(g.text)}</li>`).join('')}</ul>` : ''}
<h2>I luoghi</h2>
<dl class="luoghi">${luoghi.map(([n, L]) => `<div><dt>${esc(n)}</dt><dd>${L.map(b => `<a href="${su}${in1(b).dove}#${esc(b.id)}">${esc(b.name)}</a>`).join(', ')}</dd></div>`).join('')}</dl>
${d.entry ? `<h2 id="documenti">Documenti e salute</h2>
<p><b>Documenti.</b> ${esc(d.entry.documents)}</p><p><b>Visto.</b> ${esc(d.entry.visa)}</p><p><b>Salute.</b> ${esc(d.entry.health)}</p><p><b>Sicurezza.</b> ${esc(d.entry.safety)}</p>
<p class="meno">Per chi ha la cittadinanza italiana, controllato ${esc(giornoMese(d.entry.checked_at))}. Le regole cambiano: prima di prenotare si guarda <a href="https://www.viaggiaresicuri.it/" rel="noopener">viaggiaresicuri.it</a>.</p>` : `<h2 id="documenti">Documenti e salute</h2><p>Le regole d'ingresso si leggono su <a href="https://www.viaggiaresicuri.it/" rel="noopener">viaggiaresicuri.it</a>.</p>`}
${porti.some(p => p.to_town) ? `<h2>Dall'aeroporto alla città</h2>\n${porti.filter(p => p.to_town).map(p => `<p><b>${esc(p.name)}.</b> ${esc(p.to_town)}</p>`).join('')}` : ''}
${d.driving && viaggi.some(v => v.route.vehicle !== 'public') ? `<h2>Guidare</h2>\n<ul>${d.driving.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
${invito(su, 'Trova il viaggio adatto a te', 'Sei domande e l\'app propone fino a tre viaggi già pronti, di questa destinazione e di altre. Senza iscrizione.')}
${fonti([['Clima', d.climate.sources, d.climate.checked_at], ['Documenti e salute', d.entry?.sources, d.entry?.checked_at], ['Guidare', d.driving?.sources, d.driving?.checked_at], ...porti.filter(p => p.to_town).map(p => ['Aeroporto: ' + p.name, p.sources, p.checked_at])])}` });
}

// ——— l'elenco ———
function paginaElenco(tutte, sito) {
  const dove = CARTELLA + '/', N = tutte.reduce((s, S) => s + S.viaggi.length, 0), durate = tutte.flatMap(S => S.viaggi.map(v => v.giorni.length)), { D: D0 } = tutte[0], briciole = [['Viaggi', dove]];
  return pagina({ sito, dove, titolo: `${N} viaggi già pronti, giorno per giorno · ${MARCA}`, descrizione: `${N} itinerari da ${Math.min(...durate)} a ${Math.max(...durate)} giorni in ${tutte.length} destinazioni, con tappe, mappa, costi, periodo migliore e dove dormire. Ogni luogo ha le sue fonti.`, briciole, figura: { src: 'icons/anteprima.jpg', w: 1200, h: 630, alt: 'Berat, il monte Kirkjufell e il lago Matheson' },
    dati: [{ '@type': 'ItemList', name: 'Destinazioni', itemListElement: tutte.map((S, i) => ({ '@type': 'ListItem', position: i + 1, name: S.D.dest.name, url: sito + S.dove })) }],
    corpo: su => `<h1 class="solo"><span>${tutte.length} destinazioni</span> ${N} viaggi già pronti, giorno per giorno</h1>
<p class="racconto">Ogni viaggio ha le tappe di ogni giorno, la mappa, i mesi giusti, quanto costa e dove dormire. I luoghi vengono da fonti controllate, e si dice quali ha visitato Daniele.</p>
${invito(su, 'Trova il viaggio adatto a te', 'Sei domande su mese, giorni, budget, clima e fatica. Senza iscrizione.')}
${tutte.map(({ D, viaggi, dove }) => `<section class="meta"><a class="quadro" href="${su}${dove}" tabindex="-1" aria-hidden="true">${foto(D, D.dest.cover, '', su, { sizes: '(min-width:700px) 340px, 100vw' })}</a><div><h2><a href="${su}${dove}">${esc(D.dest.name)}</a></h2><p>${esc(D.dest.text)}</p>
<ul>${viaggi.map(v => `<li><a href="${su}${v.dove}">${esc(v.route.name)}</a> <small>${v.giorni.length} giorni, ${esc(neiMesi(v.route.months))}</small></li>`).join('')}</ul><p class="credito">${credito(D, D.dest.cover)}</p></div></section>`).join('\n')}` });
}

// ——— tutte insieme: { file: contenuto }. Non scrive niente ———
async function tutto(sito = leggiSito().indirizzo) {
  const F = new Map(), tutte = await carica(), svg = new Map();
  for (const S of tutte) for (const v of S.viaggi) svg.set(v, mappaSVG(v, S.mappa));
  const metti = (dove, html) => { if (F.has(dove + 'index.html')) throw new Error('due pagine con lo stesso indirizzo: ' + dove); F.set(dove + 'index.html', html); };
  metti(CARTELLA + '/', paginaElenco(tutte, sito));
  for (const S of tutte) {
    metti(S.dove, paginaDestinazione(S, sito));
    Object.assign(S, { su: '../../../', alta: v => Number(svg.get(v).match(/ height="(\d+)"/)[1]) });
    for (const v of S.viaggi) { metti(v.dove, paginaViaggio(v, S, sito)); F.set(v.dove + 'mappa.svg', svg.get(v)); }
  }
  F.set(CARTELLA + '/pagine.css', testo('strumenti/pagine.css'));
  return F;
}

// ——— scrivere ———
const NOME_GOOGLE = /^google[0-9a-f]{8,32}\.html$/;
function leggiSito() {
  const s = JSON.parse(testo('strumenti/sito.json')), u = new URL(s.indirizzo);
  if (u.protocol !== 'https:' || u.search || u.hash || !s.indirizzo.endsWith('/')) throw new Error('strumenti/sito.json: "indirizzo" deve cominciare con https:// e finire con /');
  if (s.google && !NOME_GOOGLE.test(s.google)) throw new Error('strumenti/sito.json: "google" deve essere il nome del file di Search Console, come google1234567890abcdef.html');
  return s;
}
const parole = html => (html.match(/<main[\s\S]*<\/main>/)?.[0] || html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const disco = f => { const p = path.join(radice, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
// La data di una pagina cambia solo se cambiano le parole che si leggono: Google crede alla data solo se è vera. vecchio(file) = com'era l'ultima volta
function sitemap(F, sito, oggi, vecchio = disco) {
  const date = Object.fromEntries([...(vecchio('sitemap.xml') || '').matchAll(/<loc>([^<]*)<\/loc><lastmod>([^<]*)<\/lastmod>/g)].map(x => [x[1].slice(x[1].indexOf('/' + CARTELLA + '/') + 1), x[2]]));
  const righe = [...F].filter(([f]) => f.endsWith('/index.html')).map(([f, html]) => {
    const dove = f.replace(/index\.html$/, ''), prima = date[dove] && vecchio(f);
    return `<url><loc>${esc(sito + dove)}</loc><lastmod>${prima && parole(prima) === parole(html) ? date[dove] : oggi}</lastmod></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${righe.join('\n')}\n</urlset>\n`;
}
async function scrivi() {
  const s = leggiSito(), sito = s.indirizzo, F = s.pagine ? await tutto(sito) : new Map();
  if (s.pagine) {
    F.set('sitemap.xml', sitemap(F, sito, new Date().toLocaleDateString('sv-SE')));
    if (new URL(sito).pathname === '/') F.set('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${sito}sitemap.xml\n`);   // vale solo in cima a un sito: in una cartella Google non lo legge
    if (s.google) F.set(s.google, 'google-site-verification: ' + s.google);
  }
  // Quello che c'era e non serve più si toglie: solo i file fatti da qui
  const vecchi = [...(fs.existsSync(path.join(radice, CARTELLA)) ? fs.readdirSync(path.join(radice, CARTELLA), { recursive: true, withFileTypes: true }).filter(x => x.isFile()).map(x => path.relative(radice, path.join(x.parentPath, x.name)).replace(/\\/g, '/')) : []), ...fs.readdirSync(radice).filter(f => ['sitemap.xml', 'robots.txt'].includes(f) || NOME_GOOGLE.test(f))];
  for (const f of vecchi) if (!F.has(f)) fs.rmSync(path.join(radice, f));
  let nuovi = 0;
  for (const [f, x] of F) { if (disco(f) === x) continue; const p = path.join(radice, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, x); nuovi++; }
  // Le cartelle rimaste vuote
  const pota = d => { if (!fs.existsSync(d)) return; for (const x of fs.readdirSync(d, { withFileTypes: true })) if (x.isDirectory()) pota(path.join(d, x.name)); if (!fs.readdirSync(d).length) fs.rmdirSync(d); };
  pota(path.join(radice, CARTELLA));
  // L'immagine dei messaggi, in index.html, vuole l'indirizzo intero
  const home = testo('index.html'), nuova = home.replace(/(<meta property="og:image" content=")[^"]*(icons\/anteprima\.jpg")/, (_, a, b) => a + sito + b);
  if (nuova !== home) fs.writeFileSync(path.join(radice, 'index.html'), nuova);
  const pagine = [...F.keys()].filter(f => f.endsWith('/index.html')).length;
  console.log(s.pagine ? `pagine per Google: ${pagine} in ${CARTELLA}/, ${nuovi} file nuovi o cambiati, per ${sito}` : 'pagine per Google: spente (strumenti/sito.json)');
}

// Un piccolo sito su questo computer: le pagine dalla memoria, il resto dalla cartella. Serve a guardarle e a prova-google.js
const TIPI = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', avif: 'image/avif', woff2: 'font/woff2', xml: 'application/xml' };
const servi = F => http.createServer((q, r) => {
  const f = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1).replace(/(^|\/)$/, '$1index.html'), p = path.join(radice, f), c = F.get(f);
  if (c == null && (!p.startsWith(radice + path.sep) || !fs.existsSync(p) || !fs.statSync(p).isFile())) { r.writeHead(404); return r.end('404'); }
  r.writeHead(200, { 'Content-Type': TIPI[path.extname(f).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  if (c == null) fs.createReadStream(p).pipe(r); else r.end(c);
});

module.exports = { tutto, sitemap, servi, leggiSito };
if (require.main === module) (process.argv.includes('--guarda') ? tutto().then(F => servi(F).listen(8124, '127.0.0.1', () => console.log('http://localhost:8124/viaggi/  (Ctrl+C per chiudere)'))) : scrivi()).catch(e => { console.error(e); process.exit(1); });
