// L'ultimo service worker del vecchio indirizzo. Senza questo, chi ha già l'app continuerebbe ad aprire per sempre la copia salvata, e non vedrebbe mai la paginetta che porta nel nuovo.
// Si installa come un aggiornamento qualsiasi: pwa.js lo applica quando si apre l'app, o chiede con "Aggiorna" se la si sta usando.
// Le copie salvate non si cancellano: chi è in viaggio senza rete apre ancora il suo programma da qui, finché non è passato una volta dal nuovo indirizzo con la rete.
const VERSION = 'vecchio', NUOVO = '__NUOVO__', PAGINA = 'creaviaggi-passaggio';
// L'app salvata sul telefono: creaviaggi- e dieci cifre (strumenti/sw-modello.js)
const appSalvata = async () => (await caches.keys()).find(k => /^creaviaggi-[0-9a-f]{10}$/.test(k));

self.addEventListener('install', e => e.waitUntil(caches.open(PAGINA).then(c => c.addAll(['./index.html', './passa.js'].map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  if (e.data === 'aggiorna') self.skipWaiting();
  if (e.data === 'versione' && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION);
});

// Il nuovo indirizzo risponde? Entro quattro secondi: con una rete che non va, meglio la copia salvata
const risponde = () => Promise.race([fetch(NUOVO + 'manifest.webmanifest', { mode: 'no-cors', cache: 'no-store' }).then(() => true, () => false), new Promise(ok => setTimeout(ok, 4000, false))]);
async function pagina(req) {
  const app = await appSalvata(), vecchia = app && !await risponde() && await caches.match('./index.html', { cacheName: app });
  return vecchia || await caches.match('./index.html', { cacheName: PAGINA }) || fetch(req);
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.pathname.includes('/audio/')) return;
  // La mappa interattiva già vista si apre anche lei senza rete
  if (url.origin !== location.origin && !/^(tiles\.openfreemap\.org|s3\.amazonaws\.com)$/.test(url.hostname)) return;
  if (req.mode === 'navigate') return e.respondWith(pagina(req));
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
