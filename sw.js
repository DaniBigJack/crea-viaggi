// Service worker: tiene l'app sul telefono per usarla anche senza rete.
// sw.js è generato da strumenti/build.ps1: si modifica questo modello, mai sw.js.
// I nomi delle cache iniziano con "creaviaggi-" e non con "viaggi-": l'app dei partecipanti, se sta sullo stesso sito, cancella le sue.
const VERSION = 'd0d1d5ed8c';
const CACHE = 'creaviaggi-' + VERSION;
const TIENI = ['creaviaggi-map', 'creaviaggi-lib', 'creaviaggi-img', 'creaviaggi-dati'];
const FILES = [
  "./",
  "./abbina.js",
  "./alloggi.js",
  "./andata.js",
  "./app.css",
  "./app.js",
  "./archivio.js",
  "./art.js",
  "./avvio.js",
  "./biglietti.js",
  "./cambia.js",
  "./cartina.js",
  "./catalogo/breve.json",
  "./catalogo/sommario.json",
  "./chiedi.js",
  "./componi.js",
  "./config.js",
  "./controlla.js",
  "./costi.js",
  "./crea.js",
  "./daniele.js",
  "./database.js",
  "./dettagli.js",
  "./diario.js",
  "./domande.js",
  "./esperimenti.css",
  "./esperimenti.js",
  "./fonti.js",
  "./fonts/caveat-latin-ext.woff2",
  "./fonts/caveat-latin.woff2",
  "./fonts/im-fell-english-latin-400-italic.woff2",
  "./fonts/im-fell-english-latin-400-normal.woff2",
  "./fonts/montserrat-latin-ext.woff2",
  "./fonts/montserrat-latin.woff2",
  "./fonts/open-sans-latin-ext.woff2",
  "./fonts/open-sans-latin.woff2",
  "./g-a.png",
  "./g-b.png",
  "./g-c.png",
  "./g-d.png",
  "./giorni.js",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/logo.png",
  "./index.html",
  "./loader.js",
  "./manifest.webmanifest",
  "./modifiche.js",
  "./note.js",
  "./parole.js",
  "./partner.js",
  "./pdf.js",
  "./privacy.js",
  "./pwa.js",
  "./racconto.js",
  "./ricordo.js",
  "./ritardo.js",
  "./ritocchi.js",
  "./salvati.js",
  "./scambi.js",
  "./scena.js",
  "./spese.js",
  "./tempo.js",
  "./trasloco.js",
  "./valigia.js",
  "./verifica.js",
  "./viaggi.js",
  "./voce.js",
  "./voli.js"
];
const CORE = ['./', './index.html', './app.js', './app.css', './avvio.js', './loader.js', './cartina.js', './archivio.js', './alloggi.js', './note.js', './spese.js', './valigia.js', './biglietti.js', './diario.js', './voce.js', './ricordo.js', './salvati.js', './ritardo.js', './tempo.js', './domande.js', './andata.js', './esperimenti.js', './esperimenti.css', './art.js', './abbina.js', './componi.js', './scambi.js', './controlla.js', './modifiche.js', './costi.js', './fonti.js', './voli.js', './config.js', './partner.js', './database.js', './viaggi.js', './dettagli.js', './parole.js', './cambia.js', './racconto.js', './ritocchi.js', './verifica.js', './crea.js', './scena.js', './chiedi.js', './catalogo/sommario.json', './catalogo/breve.json'];

self.addEventListener('install', e => {
  // cache: 'no-cache' = si chiede sempre al server, ma un file appena scaricato dalla pagina e non cambiato non si scarica due volte. Si fallisce solo se manca un file indispensabile
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(u => c.add(new Request(u, { cache: 'no-cache' })).then(() => null, () => u))))
    .then(miss => { const bad = miss.filter(u => u && CORE.includes(u)); if (bad.length) throw new Error('mancano ' + bad.join(', ')); }));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('creaviaggi-') && k !== CACHE && !TIENI.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'aggiorna') self.skipWaiting();
  if (e.data === 'versione' && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION);
});

// Si usa la copia salvata; con aggiorna:true intanto si scarica quella nuova
const conCache = (nome, req, { aggiorna = false, dopo } = {}) => caches.open(nome).then(async c => {
  const hit = await c.match(req);
  if (hit && !aggiorna) return hit;
  const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { c.put(req, r.clone()); dopo && dopo(c); } return r; });
  if (hit) { net.catch(() => {}); return hit; }
  return net;
});
// Prima la rete, così prezzi e avvisi sono quelli nuovi; la copia salvata serve senza rete o se la rete è lenta.
// Un viaggio chiede i suoi file in più riprese: se uno ha già aspettato invano, per un po' gli altri prendono subito la copia, se no su un telefono con poco segnale le attese si sommano
let lentaFino = 0;
const primaRete = nome => async req => {
  const c = await caches.open(nome), hit = await c.match(req);
  const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
  if (!hit) return net;
  if (Date.now() < lentaFino) { net.catch(() => {}); return hit; }
  return new Promise(ok => {
    const attesa = setTimeout(() => { lentaFino = Date.now() + 20000; ok(hit); }, 2500);
    net.then(r => r.ok ? r : hit, () => hit).then(r => { clearTimeout(attesa); ok(r); });
  });
};
const destinazione = primaRete('creaviaggi-dati');
const trimMap = async c => { if (Math.random() > 0.02) return; const k = await c.keys(); for (const x of k.slice(0, Math.max(0, k.length - 3000))) await c.delete(x); };

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url), p = url.pathname;
  if (p.includes('/audio/')) return;   // la musica va diretta in rete: i browser la chiedono a pezzi
  if (url.hostname === 'tiles.openfreemap.org' || (url.hostname === 's3.amazonaws.com' && p.startsWith('/elevation-tiles-prod/'))) return e.respondWith(conCache('creaviaggi-map', req, { aggiorna: true, dopo: trimMap }));
  if (url.origin !== location.origin) return;
  if (p.includes('/vendor/')) return e.respondWith(conCache('creaviaggi-lib', req));
  if (/\/(catalogo\/[^/]+\/img|foto\/[^/]+)\//.test(p)) return e.respondWith(conCache('creaviaggi-img', req));
  if (/\/catalogo\/[^/]+\/[^/]+$/.test(p)) return e.respondWith(destinazione(req));   // una destinazione si salva quando la si apre
  if (p.startsWith(new URL('viaggi/', registration.scope).pathname)) return;   // le pagine per Google (strumenti/pagine.js) non sono l'app: vengono sempre dalla rete
  if (req.mode === 'navigate') return e.respondWith(caches.match('./index.html', { cacheName: CACHE }).then(r => r || fetch(req)));
  e.respondWith(caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then(r => r || fetch(req)));
});
