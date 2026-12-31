// Prova il cambio di indirizzo da capo a fondo: prima i conti, senza browser, poi in un browser vero, da un indirizzo di prova a un altro.
// Un telefono con l'app salvata al vecchio indirizzo, due viaggi, una chiave e delle spunte: dopo il cambio deve ritrovare tutto nel nuovo, anche con i vecchi link, e senza rete aprire ancora il suo programma.
// Uso: node strumenti/prova-trasloco.js, dopo build.ps1. Serve Playwright con Chromium, come per prova-pagine.js
const fs = require('fs'), path = require('path'), http = require('http'), { createHash } = require('crypto');
const T = require('../trasloco.js'), P = require('./pubblica.js');
const radice = path.join(__dirname, '..');
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto))); };
const uguale = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ——— un telefono finto ———
const memoria = (o = {}) => { const M = new Map(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])); return { get length() { return M.size; }, key: i => [...M.keys()][i] ?? null, getItem: k => M.has(k) ? M.get(k) : null, setItem: (k, v) => { M.set(k, String(v)); }, tutto: () => Object.fromEntries([...M].map(([k, v]) => { try { return [k, JSON.parse(v)]; } catch (e) { return [k, v]; } })) }; };
const anno = new Date().getFullYear() + 1, CODICE = 'Prova0Prova0Prova0Pro1', ALTRO = 'Altro0Altro0Altro0Alt2', CHIAVE = 'Chiave0Chiave0Chiave01', VECCHIO = `croazia.hr-laghi-canyon.${anno}-06-12.6-8-1-2-3-3`;
const v = { dest: 'islanda', route: 'is-ring-road', start: anno + '-07-03', r: { mese: 7, giorni: 11, budget: 2, clima: 0, selvaggio: 3, fatica: 5 }, persone: 3, citta: 'roma', voli: { arrivo: anno + '-07-03T14:30' } };
const TELEFONO = {
  'crea-viaggi:viaggi': [{ id: CODICE, nome: 'L\'anello d\'Islanda', v, k: CHIAVE }, { id: VECCHIO, nome: 'Laghi, cascate e canyon' }], 'crea-viaggi:risposte': v.r, 'crea-viaggi:chi': { persone: 3, citta: 'roma' }, 'crea-viaggi:tema': 'scuro',
  'crea-viaggi:da-parte': [{ c: 'is-ring-road.7-11-2-0-3-5', n: 'L\'anello d\'Islanda' }], 'crea-viaggi:voti': [{ nome: 'Zoë', L: ['is-ring-road.8-11-2-0-3-5'] }, { nome: 'Marco', L: [] }], 'crea-viaggi:nome': 'Niccolò',
  ['crea-viaggi:libro:saga-letti:' + VECCHIO]: ['berat', 'osum'], ['trip:' + CODICE + ':timbri']: { berat: { t: 1, id: 'berat' }, '0-1': { t: 2, id: '0-1' } }, ['trip:' + CODICE + ':ui:todo']: { volo: true }, ['trip:' + CODICE + ':alloggi']: { [anno + '-07-03']: { nome: 'Casa d\'Anna, 2° piano', indirizzo: 'Klettsvegur 1/3, 870 Vík', codice: 'AB-12.3', dove: 'Vík', da: anno + '-07-03', a: anno + '-07-04', id: anno + '-07-03' } }, ['trip:' + CODICE + ':note']: { mk1a2b3c: { testo: 'Cena alle 20:30, da Marco.\n' + 'Una nota lunga arriva intera. '.repeat(15).trim(), d: anno + '-07-04', t: 'Snæfellsnes, fino al Kirkjufell', id: 'mk1a2b3c' } }, ['trip:' + VECCHIO + ':giochi']: { quiz_0: { a: 2, ok: true, id: 'quiz_0' } }, 'trip:albania-sud:ui:mapmode': 'svg'
};
const RESTANO = { 'crea-viaggi:whatsapp': '390000000000', ['trip:' + CODICE + ':ui:link-mio']: 1, ['trip:' + CODICE + ':ui:sim']: '2027-07-04', 'meteo:1.000,2.000': { t: 1 }, 'trip:no27:ui:me': 'altra app', 'trip:al27:timbri': { x: { t: 1 } }, tema: 'altra app' };

async function conti() {
  const da = memoria({ ...TELEFONO, ...RESTANO }), pacco = await T.prendi(da), a = memoria();
  const n = await T.metti(pacco, a), { 'crea-viaggi:trasloco': fatti, ...tutto } = a.tutto(), inFila = o => Object.fromEntries(Object.entries(o).sort());
  prova('arriva tutto quello che serve, e solo quello', n === 2 && uguale(inFila(tutto), inFila(TELEFONO)), tutto);
  prova('i viaggi dell\'altra app sullo stesso indirizzo, il numero WhatsApp e le previsioni restano dove sono', !Object.keys(tutto).some(k => k in RESTANO));
  prova('nel link ci sono solo lettere, cifre, - e _', /^[01][\w-]+$/.test(pacco) && pacco.length < 1500, pacco.length);
  prova('telefono vuoto, o solo con l\'altra app: niente nel link', await T.prendi(memoria()) === '' && await T.prendi(memoria({ 'trip:no27:ui:me': 'x', 'crea-viaggi:whatsapp': '39' })) === '');

  // Quello che nel nuovo indirizzo c'è già vale di più
  const b = memoria({ 'crea-viaggi:tema': 'chiaro', 'crea-viaggi:viaggi': [{ id: ALTRO, nome: 'Nuovo', v }, { id: CODICE, nome: 'Nome di qui', v }], ['trip:' + CODICE + ':timbri']: { berat: { t: 99, id: 'berat' } } });
  await T.metti(pacco, b); const B = b.tutto();
  prova('si aggiunge e non si cambia: tema, nomi e timbri di qui restano', B['crea-viaggi:tema'] === 'chiaro' && B[`trip:${CODICE}:timbri`].berat.t === 99 && B[`trip:${CODICE}:timbri`]['0-1'].t === 2 && uguale(B['crea-viaggi:viaggi'].map(x => [x.id, x.nome]), [[ALTRO, 'Nuovo'], [CODICE, 'Nome di qui'], [VECCHIO, 'Laghi, cascate e canyon']]), B);
  prova('la chiave arriva anche se il viaggio qui c\'era già senza', B['crea-viaggi:viaggi'][1].k === CHIAVE);
  b.setItem('crea-viaggi:viaggi', '[]');
  prova('lo stesso pacco non si apre due volte: quello che si è tolto non torna', await T.metti(pacco, b) === null && b.getItem('crea-viaggi:viaggi') === '[]');

  // Link scritti da altri
  const cattivo = async d => { const m = memoria(TELEFONO), prima = m.tutto(); const e = await T.metti(await T.imballa(JSON.stringify(d)), m).then(() => '', x => x.message); const { 'crea-viaggi:trasloco': f, ...dopo } = m.tutto(); return { e, cambiati: Object.keys(dopo).filter(k => !uguale(dopo[k], prima[k])), dopo }; };
  const c1 = await cattivo({ 'crea-viaggi:whatsapp': '391234567890', 'crea-viaggi:trasloco': [], altro: 1, 'trip:no27:ui:me': 'x', 'crea-viaggi:viaggi': [{ id: CODICE, nome: 'Rubato', k: 'x'.repeat(22), v: {} }, { id: '../../x', nome: 'x' }, { id: 'a"b', nome: 'x' }, 7, null] });
  prova('chiavi, nomi e numeri di chi usa l\'app non si cambiano da un link', !c1.cambiati.length, c1);
  const c2 = await cattivo({ 'crea-viaggi:viaggi': [{ id: ALTRO, nome: '<img src=x onerror=alert(1)>', k: 'corta' }], ['trip:' + ALTRO + ':giochi']: { bene: { t: 1 }, male: { t: '<b>x</b>' }, 'a b<': 1, ['__proto__']: { t: 1 } }, ['trip:' + ALTRO + ':ui:amico']: '"><script>' });
  prova('niente segni con cui si scrive una pagina', !/[<>]/.test(JSON.stringify(c2.dopo)) && c2.dopo['crea-viaggi:viaggi'].at(-1).k === undefined && uguale(c2.dopo[`trip:${ALTRO}:giochi`], { bene: { t: 1 }, male: {} }) && !(`trip:${ALTRO}:ui:amico` in c2.dopo), c2.dopo);
  const m = memoria(TELEFONO), prima = JSON.stringify(m.tutto()), rotti = ['', '1', '0', '2abc', '1AAAA', pacco.slice(0, 80), '0' + Buffer.from('[1]').toString('base64url'), '0' + Buffer.from('null').toString('base64url'), await T.imballa(JSON.stringify({ 'crea-viaggi:viaggi': 'x'.repeat(3e6) }))];
  const esiti = await Promise.all(rotti.map(x => T.metti(x, m).then(() => 'preso', () => 'rifiutato')));
  prova('un pacco rotto, tagliato o che si gonfia non cambia niente', esiti.every(x => x === 'rifiutato') && JSON.stringify(m.tutto()) === prima, esiti);

  // Chi ha usato l'app moltissimo: si lasciano indietro le spunte dei viaggi più vecchi, mai i viaggi
  const caso = i => createHash('sha256').update('x' + i).digest('hex'), tanti = Array.from({ length: 120 }, (_, i) => ({ id: caso(i).slice(0, 22), nome: 'Viaggio ' + i, v, k: caso('k' + i).slice(0, 22) }));
  const pieno = memoria({ 'crea-viaggi:viaggi': tanti, ...Object.fromEntries(tanti.map((x, i) => [`trip:${x.id}:timbri`, Object.fromEntries(Array.from({ length: 40 }, (_, j) => [caso(i + '-' + j).slice(0, 12), { t: parseInt(caso(j + '.' + i).slice(0, 10), 16) }]))])) });
  const grosso = await T.prendi(pieno), g = memoria(); await T.metti(grosso, g); const G = g.tutto();
  prova('un telefono pieno: il link resta sotto il limite, con tutti i viaggi e le chiavi', grosso.length <= T.MAX_LINK && G['crea-viaggi:viaggi'].length === 120 && G['crea-viaggi:viaggi'].every(x => x.k) && `trip:${tanti[0].id}:timbri` in G && !(`trip:${tanti[119].id}:timbri` in G), [grosso.length, Object.keys(G).length]);

  // pwa.js applica una versione nuova anche se il browser ha cominciato a scaricarla prima che la pagina la guardasse: altrimenti chi apre il vecchio indirizzo resterebbe lì fino alla volta dopo
  const aggiorna = async (gia) => {
    const detti = [], attese = [], ascolta = () => { const L = {}; return { L, addEventListener: (n, f) => { (L[n] ||= []).push(f); }, fai: n => (L[n] || []).forEach(f => f()) }; };
    const w = Object.assign(ascolta(), { state: 'installing', postMessage: m => detti.push(m) }), reg = Object.assign(ascolta(), { installing: gia ? w : null, waiting: null, update: () => Promise.resolve() });
    const pagina = ascolta(), sw = Object.assign(ascolta(), { controller: { postMessage() {} }, register: () => Promise.resolve(reg) }), documento = Object.assign(ascolta(), { visibilityState: 'visible', querySelectorAll: () => [], body: {} });
    const finestra = {}; new Function('window', 'navigator', 'location', 'document', 'addEventListener', 'caches', 'setInterval', 'setTimeout', 'MutationObserver', fs.readFileSync(path.join(radice, 'pwa.js'), 'utf8'))(finestra, { serviceWorker: sw }, { protocol: 'https:', reload() {} }, documento, pagina.addEventListener, { keys: async () => [] }, () => 0, (f, ms) => { attese.push([f, ms]); return 0; }, class { observe() {} });
    pagina.fai('load'); await new Promise(r => setTimeout(r, 20));
    if (!gia) { reg.installing = w; reg.fai('updatefound'); }
    // Mai nel momento in cui è pronta: Chrome a volte non darebbe mai il cambio (pwa.js)
    const quanti = () => detti.filter(x => x === 'aggiorna').length; attese.length = 0; w.state = 'installed'; w.fai('statechange'); const subito = quanti();
    attese.filter(([, ms]) => ms >= 300 && ms <= 1500).forEach(([f]) => f()); return [subito, quanti()].join();
  };
  prova('una versione nuova si applica da sola, un attimo dopo che è pronta, anche se lo scaricamento era già cominciato', await aggiorna(false) === '0,1' && await aggiorna(true) === '0,1', [await aggiorna(false), await aggiorna(true)]);

  // Le cartelle da pubblicare
  const L = P.fileApp(), F = P.vecchio({ indirizzo: 'https://nuovo.example/', vecchio: 'https://prima.example/app/' });
  prova('nel nuovo sito c\'è l\'app e non i nostri appunti', ['index.html', 'sw.js', 'trasloco.js', 'catalogo/sommario.json', 'vendor/jspdf-4.2.1/LICENSE.txt'].every(f => L.includes(f)) && !L.some(f => /\.md$|^strumenti|^\./.test(f)), L.length);
  prova('la paginetta ha i due indirizzi e nessun segnaposto', ![...F.values()].some(x => /__[A-Z]+__/.test(x)) && F.get('index.html').includes('href="https://nuovo.example/"') && F.get('index.html').includes('src="/app/passa.js"') && F.get('404.html') === F.get('index.html'));
  const no = o => { try { P.vecchio(o); return false; } catch (e) { return true; } };
  prova('indirizzi vuoti, uguali o senza / finale si rifiutano', [{}, { indirizzo: 'https://a.example/', vecchio: '' }, { indirizzo: 'https://a.example/x/', vecchio: 'https://a.example/' }, { indirizzo: 'https://a.example', vecchio: 'https://b.example/' }].every(no));
}

// ——— in un browser vero ———
const TIPI = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', avif: 'image/avif', woff2: 'font/woff2' };
// Quanto si aspetta una pagina prima di dire NO: molto, perché con altre prove accese il computer è lento. Se la pagina c'è si va avanti subito
const PAZIENZA = 60000;
async function browserVero() {
  const { chromium } = require('playwright'), app = new Set(P.fileApp());
  // Due siti: il vecchio in una cartella, come su GitHub Pages, il nuovo in cima al suo indirizzo. *.localhost è questo computer, ma per il browser sono due siti diversi
  const manda = (r, f, corpo, stato = 200) => { r.writeHead(stato, { 'Content-Type': TIPI[path.extname(f).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(corpo); };
  let paginetta = null, chiesti = [];
  const sito = cartella => http.createServer((q, r) => {
    if (!cartella) chiesti.push(q.url);
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (!p.startsWith('/' + cartella)) return manda(r, 'x.html', '404', 404);
    const f = p.slice(1 + cartella.length).replace(/(^|\/)$/, '$1index.html');
    if (cartella && paginetta) return paginetta.has(f) ? manda(r, f, paginetta.get(f)) : manda(r, 'x.html', paginetta.get('404.html'), 404);
    app.has(f) ? manda(r, f, fs.readFileSync(path.join(radice, f))) : manda(r, 'x.html', P.NON_TROVATA, 404);
  });
  const s1 = sito('crea-viaggi/'), s2 = sito(''); await Promise.all([s1, s2].map(s => new Promise(fatto => s.listen(0, '127.0.0.1', fatto))));
  const PRIMA = `http://prima.localhost:${s1.address().port}/crea-viaggi/`, NUOVO = `http://nuovo.localhost:${s2.address().port}/`;
  const pagine = P.vecchio({ indirizzo: NUOVO, vecchio: PRIMA }), browser = await chromium.launch();

  // Il database finto: un viaggio creato con la sua chiave. Sta nella pagina, perché le richieste che passano dal service worker non si possono fermare da fuori
  const valore = x => typeof x === 'number' ? { integerValue: String(x) } : typeof x === 'object' ? { mapValue: { fields: campi(x) } } : { stringValue: x }, campi = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, valore(x)]));
  const DOC = { name: 'projects/x/databases/(default)/documents/viaggi/' + CODICE, fields: campi({ ...v, impronta: createHash('sha256').update(CHIAVE).digest('hex'), aperto: new Date().toISOString() }) };
  const telefono = async (altro = {}, prima) => {
    const cx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'it-IT', reducedMotion: 'reduce', ...altro }), errori = [];
    await cx.addInitScript(([D, C]) => { const vera = window.fetch; window.fetch = (u, o) => { const s = String(u?.url || u); if (!/^https:/.test(s)) return vera(u, o); if (!navigator.onLine) return Promise.reject(new TypeError('Failed to fetch')); return Promise.resolve(s.includes('/viaggi/' + C) ? new Response(JSON.stringify(D)) : new Response('{"error":{"status":"NOT_FOUND","message":"Document non c\'è"}}', { status: 404 })); }; }, [DOC, CODICE]);
    if (prima) await cx.addInitScript(prima);
    const p = await cx.newPage(); p.setDefaultTimeout(PAZIENZA);
    p.on('pageerror', e => errori.push(e.message));
    p.on('console', m => m.type() === 'error' && !/Failed to load resource|ERR_|Failed to fetch/.test(m.text()) && errori.push(m.text().slice(0, 200)));
    return { cx, p, errori };
  };
  const elenco = p => p.evaluate(() => JSON.parse(localStorage.getItem('crea-viaggi:viaggi') || '[]').map(x => [x.id, x.k || '']));
  // Il service worker comanda la pagina e l'app è tutta salvata
  const salvata = async p => { for (const fine = Date.now() + PAZIENZA; Date.now() < fine;) { if (await p.evaluate(async () => !!navigator.serviceWorker.controller && (await caches.keys()).some(k => /^creaviaggi-[0-9a-f]{10}$/.test(k)))) return; await p.waitForTimeout(250); } throw new Error('l\'app non si salva'); };
  const ACC = '#v-programma .acc';
  const passo = async (nome, f) => { const visto = {}; try { await f(visto); } catch (e) { visto.fermo = e.message.split('\n')[0]; } prova(nome, !Object.keys(visto).length, visto); };

  const { cx, p, errori } = await telefono();
  await passo('prima del cambio: due viaggi aperti al vecchio indirizzo, e l\'app salvata', async () => {
    await p.goto(PRIMA + '?v=' + VECCHIO); await p.locator(ACC).first().waitFor();
    await p.goto(PRIMA + '?v=' + CODICE + '#creatore=' + CHIAVE); await p.locator(ACC).first().waitFor();
    await p.locator('nav.tabs a[href="#info"]').click(); await p.locator('#todo-volo').check();
    await p.evaluate(() => { temaSet('scuro'); Store.put('timbri', 'prova', { t: 5 }); localStorage.setItem('trip:no27:ui:me', '"altra app"'); return caches.open('viaggi-altra'); });
    await salvata(p);
    await p.locator('.indice [data-k="App e dati"]').click(); await p.locator('#rete', { hasText: 'Pronto senza rete' }).waitFor();
  });

  paginetta = pagine; chiesti = [];
  await passo('dopo il cambio: il vecchio link porta nel nuovo indirizzo, con il viaggio', async visto => {
    await p.goto(PRIMA + '?v=' + CODICE); await p.waitForURL(u => u.href.startsWith(NUOVO)); await p.locator(ACC).first().waitFor();
    if (p.url() !== NUOVO + '?v=' + CODICE) visto.indirizzo = p.url();
  });
  await passo('con le chiavi, le spunte, i timbri e il tema', async visto => {
    const L = await elenco(p); if (!uguale(L.sort(), [[CODICE, CHIAVE], [VECCHIO, '']].sort())) visto.elenco = L;
    const x = await p.evaluate(C => ({ timbro: Store.get('timbri', 'prova')?.t, tema: document.documentElement.dataset.theme, altra: localStorage.getItem('trip:no27:ui:me') }), CODICE); if (x.timbro !== 5 || x.tema !== 'dark' || x.altra) visto.x = x;
    await p.locator('.upd', { hasText: 'i tuoi viaggi sono già qui' }).getByRole('button').click();
    if (!await p.locator('#salvalink').isVisible()) visto.salvalink = 'il link personale con il nuovo indirizzo va salvato di nuovo';
    await p.locator('nav.tabs a[href="#info"]').click(); if (!await p.locator('#todo-volo').isChecked()) visto.spunta = false;
    if (!await p.getByText('Cancella per tutti').count()) visto.cancella = 'manca';
  });
  await passo('le chiavi non passano da nessun server', async visto => { const x = chiesti.filter(u => u.includes(CHIAVE) || u.includes('trasloco=')); if (x.length || !chiesti.length) visto.x = x; });
  await passo('un viaggio tolto nel nuovo non torna ripassando dal vecchio', async visto => {
    await p.evaluate(id => Viaggi.dimentica(id), CODICE);
    await p.goto(PRIMA + '?v=' + VECCHIO); await p.waitForURL(NUOVO + '?v=' + VECCHIO); await p.locator(ACC).first().waitFor();
    const L = await elenco(p); if (!uguale(L, [[VECCHIO, '']])) visto.elenco = L;
  });
  await passo('il nuovo indirizzo salva l\'app per conto suo', () => salvata(p));
  await passo('senza rete il vecchio link apre ancora il programma', async visto => {
    await cx.setOffline(true); await p.goto(PRIMA + '?v=' + CODICE); await p.locator(ACC).first().waitFor();
    if (!p.url().startsWith(PRIMA)) visto.indirizzo = p.url();
    await p.goto(NUOVO + '?v=' + VECCHIO); await p.locator(ACC).first().waitFor();
    await cx.setOffline(false); await p.goto(PRIMA); await p.waitForURL(u => u.href.startsWith(NUOVO));
  });
  prova('nessun errore nel browser', !errori.length, errori); await cx.close();

  await passo('un telefono nuovo: il link personale, la privacy e un indirizzo qualsiasi si aprono nel nuovo', async visto => {
    const { cx, p, errori } = await telefono({ serviceWorkers: 'block' });
    await p.goto(PRIMA + '?v=' + CODICE + '#creatore=' + CHIAVE); await p.waitForURL(u => u.href.startsWith(NUOVO)); await p.locator(ACC).first().waitFor();
    const L = await elenco(p); if (!uguale(L, [[CODICE, CHIAVE]]) || p.url() !== NUOVO + '?v=' + CODICE) visto.elenco = [L, p.url()];
    if (await p.locator('.upd').count()) visto.avviso = 'non ha portato niente: non serve';
    await p.goto(PRIMA + '?privacy'); await p.waitForURL(NUOVO + '?privacy'); await p.locator('main h2').first().waitFor();
    await p.goto(PRIMA + 'viaggi/croazia/'); await p.waitForURL(NUOVO + 'viaggi/croazia/');
    await p.goto(PRIMA + 'index.html'); await p.waitForURL(NUOVO); await p.locator('.scelte button').first().waitFor();
    if (errori.length) visto.errori = errori; await cx.close();
  });

  // La stessa pagina, aperta da due indirizzi veri: dice chi tiene in linea l'app in ognuno dei due
  await passo('la privacy nomina GitHub al vecchio indirizzo e Firebase al nuovo, e il numero dei servizi è quello vero', async visto => {
    const cfg = fs.readFileSync(path.join(radice, 'config.js'), 'utf8'), giusti = 5 + (/^window\.(MODIFICHE|RACCONTA) = true;$/m.test(cfg) && /^window\.PAROLE_AI = 'https:/m.test(cfg));   // con l'AI di «Cambia qualcosa» o di «Raccontaci il viaggio» c'è anche Cloudflare
    for (const [casa, github] of [['https://danibigjack.github.io/crea-viaggi/', true], ['https://nuovo.example/', false]]) {
      const { cx, p } = await telefono({ serviceWorkers: 'block' });
      await cx.route(casa + '**', r => { const f = r.request().url().slice(casa.length).replace(/\?.*/, '') || 'index.html'; app.has(f) ? r.fulfill({ contentType: TIPI[path.extname(f).slice(1)], body: fs.readFileSync(path.join(radice, f)) }) : r.abort(); });
      await p.goto(casa + '?privacy'); await p.locator('.servizi').waitFor(); const t = await p.locator('.privacy').innerText(), n = await p.locator('.servizi > li').count();
      if (t.includes('GitHub') !== github || t.includes('Firebase Hosting') === github || !t.includes(github ? 'Tutte e quattro' : 'Tutte e tre') || n !== giusti || n !== { cinque: 5, sei: 6, sette: 7 }[t.match(/L'app ne usa (\p{L}+)/u)?.[1]]) visto[casa] = [n, giusti, t.match(/L'app ne usa \S+/)?.[0], t.match(/.{40}Tutte e .{12}/)?.[0]];
      await cx.close();
    }
  });
  await passo('un link lungo quasi quanto il massimo si apre', async visto => {
    const { cx, p } = await telefono({ serviceWorkers: 'block' }), pacco = await T.imballa(JSON.stringify({ 'crea-viaggi:viaggi': TELEFONO['crea-viaggi:viaggi'], [`trip:${VECCHIO}:attese`]: Object.fromEntries(Array.from({ length: 1400 }, (_, i) => [createHash('sha256').update('' + i).digest('base64url').slice(0, 38), 1])) }));
    await p.goto(NUOVO + '?v=' + VECCHIO + '#trasloco=' + pacco); await p.locator(ACC).first().waitFor();
    const n = await p.evaluate(k => Object.keys(JSON.parse(localStorage.getItem(k) || '{}')).length, `trip:${VECCHIO}:attese`); if (n !== 1400 || pacco.length < 5e4 || pacco.length > T.MAX_LINK) visto.n = [n, pacco.length];
    await cx.close();
  });

  // L'icona sulla schermata Home. Su iPhone tiene le sue cose da parte: per portarle in Safari si copia il link
  for (const [nome, fa] of [['iPhone', () => { Object.defineProperty(navigator, 'standalone', { value: true }); }], ['Android', () => { const vera = window.matchMedia; window.matchMedia = q => q.includes('standalone') ? { matches: true } : vera.call(window, q); }]]) await passo('l\'icona sulla schermata Home, ' + nome, async visto => {
    const { cx, p, errori } = await telefono({ serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] }, `if (location.href.startsWith(${JSON.stringify(PRIMA)})) { (${fa})(); for (const [k, x] of Object.entries(${JSON.stringify(TELEFONO)})) localStorage.setItem(k, typeof x === 'string' && k.endsWith('tema') ? x : JSON.stringify(x)); }`);
    await p.goto(PRIMA + '?v=' + CODICE); await p.locator('#apri').waitFor();
    if (await p.locator('#copia').isVisible() !== (nome === 'iPhone') || await p.locator('#vai').isVisible()) visto.pagina = await p.locator('main').innerText();
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) visto.largo = true;
    let link = await p.locator('#apri').getAttribute('href');
    if (nome === 'iPhone') { await p.locator('#copia').click(); await p.locator('#nota', { hasText: 'Copiato' }).waitFor(); const c = await p.evaluate(() => navigator.clipboard.readText()); if (c !== link) visto.copiato = c.slice(0, 80); }
    // Incollato dove l'app nuova è già aperta
    const safari = await telefono({ serviceWorkers: 'block' }); await safari.p.goto(NUOVO + '?v=' + CODICE); await safari.p.locator(ACC).first().waitFor();
    await safari.p.evaluate(l => { location.href = l; }, link); await safari.p.locator('.upd').waitFor(); await safari.p.locator(ACC).first().waitFor();
    const L = await elenco(safari.p); if (!uguale(L.sort(), [[CODICE, CHIAVE], [VECCHIO, '']].sort()) || safari.p.url().includes('trasloco')) visto.elenco = [L, safari.p.url()];
    if (errori.length + safari.errori.length) visto.errori = [errori, safari.errori]; await cx.close(); await safari.cx.close();
  });
  await browser.close(); s1.close(); s2.close();
}

(async () => {
  await conti();
  if (!process.argv.includes('--conti')) await browserVero();
  console.log(`\n${ok} ok, ${ko} NO`);
  process.exit(ko ? 1 : 0);
})();
