// Apre le pagine dell'app in un browser vero, come su un telefono: le altre prove non lo fanno, e un errore in una pagina non lo vedono.
// Dice NO se una pagina non si apre, se il browser segnala un errore, se qualcosa esce dai bordi, o se senza rete il viaggio non si riapre.
// Uso: node strumenti/prova-pagine.js, dopo build.ps1. Con una parola dopo il nome, solo le pagine che ce l'hanno nel titolo ('alloggio'): per lavorare, non per pubblicare. Serve Playwright con Chromium (npm install playwright, npx playwright install chromium, in una cartella fuori da qui)
const fs = require('fs'), path = require('path'), http = require('http'), { chromium, webkit, devices } = require('playwright'), A = require('../abbina.js'), O = require('../voli.js'), C = require('../componi.js'), M = require('../modifiche.js'), S = require('../salvati.js');
const radice = path.join(__dirname, '..'), TIPI = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', avif: 'image/avif', woff2: 'font/woff2' };
let ok = 0, ko = 0, senzaFoto = false; const mancanti = new Set();   // i file che l'app ha chiesto e che non ci sono
// MOTORE=webkit: le stesse pagine nel motore di Safari, che si presenta come un iPhone. Non è un iPhone vero: la tastiera, "Condividi", il file del calendario e l'installazione si provano solo lì
const SAFARI = process.env.MOTORE === 'webkit', TELEFONO = SAFARI ? { userAgent: devices['iPhone 13'].userAgent, deviceScaleFactor: 3 } : {};
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto))); };

const server = http.createServer((q, r) => {
  const f = path.join(radice, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(radice + path.sep) || (senzaFoto && f.endsWith('.avif')) || !fs.existsSync(f)) { if (!senzaFoto) mancanti.add(q.url); r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPI[path.extname(f).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise(fatto => server.listen(0, '127.0.0.1', fatto));
  const U = `http://127.0.0.1:${server.address().port}/`, browser = await (SAFARI ? webkit.launch() : chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] }));   // nemmeno un collegamento preparato in anticipo esce da qui
  const K = 'crea-viaggi:risposte', RISPOSTE = { mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 };
  // Un viaggio vero per ogni destinazione, con il link che ha tutto dentro: il primo percorso con una notte in treno, o se non ce n'è il primo, primo mese buono, l'anno prossimo
  const anno = new Date().getFullYear() + 1, due = n => String(n).padStart(2, '0');
  const POSTI = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', 'sommario.json'), 'utf8')).destinazioni.filter(d => d.routes.length);   // una destinazione può avere solo percorsi ritirati
  const VIAGGI = POSTI.map(d => {
    const bordo = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'percorsi.json'), 'utf8')).routes.filter(x => x.days.slice(0, -1).some(g => !g.base)).map(x => x.id);
    const r = d.routes.find(x => bordo.includes(x.id)) || d.routes[0], m = r.months[0];
    return { id: [d.id, r.id, `${anno}-${due(m)}-12`, [m, r.days.length, 1, 1, 3, 5].join('-')].join('.'), nome: r.name, mese: due(m) };
  });
  // Le risposte per provare "Solo viaggi senza auto" si cercano nel catalogo di oggi: così un viaggio nuovo non fa fallire la prova
  const cat = await A.carica(async f => JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', f), 'utf8'))), ogni = (...L) => L.reduce((T, V) => T.flatMap(t => V.map(v => [...t, v])), [[]]);
  const COMBINAZIONI = ogni([6, 4, 9, 1, 7, 12], [8, 5, 11], [1, 2, 0], [2, 1, 0], [3, 1, 5], [3, 2, 5]).map(([mese, giorni, budget, clima, selvaggio, fatica]) => ({ mese, giorni, budget, clima, selvaggio, fatica }));
  const guida = o => A.giorniAuto(o.route) > 0, conSenza = r => A.proponi(cat, { ...r, senza: true });
  const SENZA = [
    ['tra le proposte ci sono viaggi in auto e viaggi senza', r => { const P = A.proponi(cat, r); return P.some(guida) && !P.every(guida); }],
    ['ce ne sono solo in auto', r => A.proponi(cat, r).some(guida) && !conSenza(r).length]
  ].map(([nome, va]) => [nome, COMBINAZIONI.find(va)]).filter(([nome, r]) => r || console.log(`-     Solo viaggi senza auto, ${nome}: con il catalogo di oggi nessuna risposta è così`));

  // «Cambia qualcosa»: un viaggio che si può allungare con un giorno di un altro, e uno dove un desiderio non riesce ma c'è un altro viaggio da guardare. Si cercano nel catalogo di oggi
  const D2 = {}, DA_CAMBIARE = {}, interi = async id => { const l = async f => JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', f), 'utf8')), D = await A.completa(l, id), tempi = await l(id + '/tempi.json'); return { D: { ...D, routes: D.routes.map(x => C.prezza(x, D, tempi, cat.regole.limits.local_min)) }, tempi }; };
  for (const { id } of POSTI) {
    if (['si', 'no', 'posto', 'corsa', 'tessera', 'nessuno'].every(k => DA_CAMBIARE[k])) break;
    const { D, tempi } = await interi(id);
    for (const x of D.routes) { if (x.retired) continue; const r = { ...A.risposte(x, D, cat.regole.matching), mese: x.months[0] }, trova = k => M.cerca(x, D, r, tempi, cat.regole, '', { voglie: [k] }), y = trova('piu'), q = y.proposte[0], codice = S.codice({ id: x.id, r });
      if (!DA_CAMBIARE.posto && y.ora && x.vehicle === 'car') for (const b of M.chiedibili(y.ora, D, r)) { const e = M.aggiungi(x, D, r, tempi, cat.regole, '', { vedere: [b.id] }); if (e.proposte.length && !/[,:(]/.test(b.name)) { const tutti = M.chiedibili(y.ora, D, r).map(z => ({ z: z.id, x: M.aggiungi(x, D, r, tempi, cat.regole, '', { vedere: [z.id] }) })), no = tutti.map(z => z.x.senza[0]).find(z => z?.che === 'lontano'); if (no) { DA_CAMBIARE.posto = { b, no: D.blocks[no.b], codice, si: tutti.filter(z => z.x.proposte.length).map(z => z.z).sort(), restano: tutti.filter(z => !z.x.proposte.length).map(z => z.z).sort() }; break; } } }
      if (!DA_CAMBIARE.corsa && y.ora && x.vehicle === 'public') for (const b of M.chiedibili(y.ora, D, r)) { const q = M.aggiungi(x, D, r, tempi, cat.regole, '', { vedere: [b.id] }).proposte[0]; if (q?.route.days.some(d => d.nuova && d.stops.some(s => s.link))) { DA_CAMBIARE.corsa = { b, codice, letti: q.route.days.length }; break; } }
      // Un viaggio in cui nessuno dei posti che si possono chiedere ci sta
      if (!DA_CAMBIARE.nessuno && y.ora) { const L = M.chiedibili(y.ora, D, r); if (L.length > 2 && L.length < 15 && L.every(b => !M.aggiungi(x, D, r, tempi, cat.regole, '', { vedere: [b.id] }).proposte.length)) DA_CAMBIARE.nessuno = { codice, n: L.length }; }
      // Una corsa a zero euro perché sta in una tessera, in una giornata nuova
      if (!DA_CAMBIARE.tessera && y.ora && x.vehicle === 'public' && Object.values(D.links).some(l => l.cost_eur === 0 && l.cost_note && !l.takes_car)) for (const b of M.chiedibili(y.ora, D, r)) { const q = M.aggiungi(x, D, r, tempi, cat.regole, '', { vedere: [b.id] }).proposte[0], l = q?.route.days.filter(d => d.nuova).flatMap(d => d.stops.map(s => D.links[s.link])).find(l => l?.cost_eur === 0 && l.cost_note && !l.takes_car); if (l) { DA_CAMBIARE.tessera = { b, codice, nota: C.biglietto(l) }; break; } }
      if (q && M.leggi(q.ricetta).some(g => g.r)) DA_CAMBIARE.si ||= { x, r, D, codice, q, n: y.proposte.length };
      const k = y.ora && M.voglie(y.ora, D).find(k => !['piu', 'meno'].includes(k) && !trova(k).proposte.length && M.altri(x, D, r, tempi, cat.regole, y.ora, { voglie: [k] }).length); if (k) DA_CAMBIARE.no ||= { x, k, codice }; }
  }

  const CHIAVE = 'Chiave0Chiave0Chiave01', CODICE = 'Prova0Prova0Prova0Pro1', valore = v => typeof v === 'number' ? { integerValue: String(v) } : typeof v === 'object' ? { mapValue: { fields: campi(v) } } : { stringValue: v }, campi = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, valore(v)]));
  const DOC = { name: 'projects/x/databases/(default)/documents/viaggi/' + CODICE, fields: campi({ dest: 'islanda', route: 'is-ring-road', start: anno + '-07-03', persone: 3, citta: 'roma', r: { mese: 7, giorni: 11, budget: 2, clima: 0, selvaggio: 3, fatica: 5 } }) };

  // L'ora di una tappa del catalogo in un certo giorno, se cambia in una data (at_before)
  const oraDel = (s, giorno) => s.at_before && giorno < s.at_before[0] ? s.at_before[1] : s.at;

  const conB = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', 'islanda', 'percorsi.json'), 'utf8')).routes.find(r => r.id === 'is-ring-road').days.findIndex((g, i) => i && g.plan_b);

  // Apre una pagina con il telefono vuoto, o con quello che c'è in "memoria", e raccoglie gli errori. Fuori dal nostro sito non si va
  async function apri(indirizzo, { memoria = {}, altro = {}, database, ora, tempo, vicini, feste, booking, config, base = U, finto } = {}) {
    const cx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'it-IT', reducedMotion: 'reduce', serviceWorkers: 'block', ...TELEFONO, ...altro }), p = await cx.newPage(), errori = [];
    p.setDefaultTimeout(10000);
    await cx.route(u => !u.href.startsWith(base), r => r.abort());
    // database: il viaggio che risponde al posto di quello vero, a chiunque lo chieda
    if (database) await cx.route('https://firestore.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: r.request().method() === 'GET' ? JSON.stringify(database) : '{}' }));
    // ora: il telefono crede che sia quel momento. tempo: le previsioni di quei giorni, uguali a tutte le ore
    if (ora) await p.clock.setFixedTime(new Date(ora));
    if (tempo) await cx.route('https://api.met.no/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ properties: { timeseries: Array.from({ length: 200 }, (_, i) => ({ time: new Date(Date.parse(ora) + i * 36e5).toISOString(), data: { instant: { details: { air_temperature: 9, wind_speed: tempo.vento } }, next_1_hours: { summary: { symbol_code: tempo.segno }, details: { precipitation_amount: tempo.mm } } } })) } }) }));
    // vicini: un Paese accanto nella forma della mappa, anche se nel catalogo non c'è
    if (vicini) await cx.route('**/mappa.js', async r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(radice, new URL(r.request().url()).pathname), 'utf8') + `;MAPDATA.v="${vicini}";` }));
    // feste: al posto di quelle scritte nel catalogo
    if (feste) await cx.route('**/destinazione.json', async r => r.fulfill({ json: { ...JSON.parse(fs.readFileSync(path.join(radice, new URL(r.request().url()).pathname), 'utf8')), periods: feste } }));
    // booking: la riga di Booking.com in config.js come se fosse accesa, o con un numero (finto)
    if (booking) await cx.route('**/config.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(radice, 'config.js'), 'utf8') + `;Object.assign(PARTNER.booking, ${JSON.stringify(booking)});` }));
    // config: quello che si aggiunge in fondo a config.js, per provare una cosa ancora spenta; o come cambia tutto il file
    if (config) await cx.route('**/config.js', r => { const t = fs.readFileSync(path.join(radice, 'config.js'), 'utf8'); return r.fulfill({ contentType: 'text/javascript', body: typeof config === 'function' ? config(t) : t + config }); });
    p.on('pageerror', e => SAFARI && e.message === 'Context is stopped' || errori.push(e.message));   // il motore di Safari lo dice quando si lascia una pagina che sta ancora salvando le foto
    p.on('console', m => m.type() === 'error' && !/Failed to load resource|ERR_FAILED|ERR_INTERNET/.test(m.text()) && errori.push(m.text().slice(0, 200)));
    await p.addInitScript(o => { for (const k in o) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(o[k])); }, memoria);
    if (finto) await p.addInitScript(finto);   // un telefono che non sa fare qualcosa
    await p.goto(base + indirizzo);
    return { p, errori, chiudi: () => cx.close() };
  }
  // In Info le parti che non servono adesso sono chiuse: il pulsante in cima le apre. Le notti da prenotare, quando sono tante, stanno insieme in un riquadro
  const parte = (p, nome) => p.locator(`#v-info .indice [data-k="${nome}"]`).click(), notti = async p => { await p.locator('#v-info .todo').first().waitFor({ state: 'attached' }); await p.locator('#v-info .dormire:not([open]) summary').evaluateAll(L => L.forEach(e => e.click())); };
  const largo = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  // Prima di lasciare una pagina si aspetta che abbia finito di scaricare: il motore di Safari segna un errore per ogni file interrotto
  const quieta = async p => { if (SAFARI) await p.waitForLoadState('networkidle'); };
  // Una pagina va bene se compare quello che deve esserci (aspetta), senza errori e senza uscire dai bordi
  const pagina = (nome, indirizzo, aspetta, { memoria, poi, apre, atteso, ...altro } = {}) => async () => {
    if (process.argv[2] && !nome.includes(process.argv[2])) return;
    const visto = {}, { p, errori, chiudi } = await apri(indirizzo, { memoria, ...altro });
    try {
      if (apre) await p.locator(apre).first().click();   // quello che sta chiuso, con il suo pulsante
      await p.locator(aspetta).first().waitFor();
      if (poi) await poi(p, visto);
      await p.waitForTimeout(250);
      if (await largo(p)) visto.largo = true;
    } catch (e) { visto.manca = e.message.split('\n')[0]; visto.testo = (await p.locator('body').innerText().catch(() => '')).slice(0, 160); }
    const veri = errori.filter(e => !atteso?.test(e)); if (veri.length) visto.errori = veri;   // atteso: l'errore che la prova provoca apposta
    prova(nome, !Object.keys(visto).length, visto);
    await chiudi();
  };
  const apriTutto = p => p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
  // La mappa disegnata inquadra solo la parte dove si va: niente deve restare fuori, né un punto né un nome
  const fuori = (p, dove) => p.evaluate(dove => { const s = document.querySelector(dove), [x, y, w, h] = s.getAttribute('viewBox').split(' ').map(Number); return [...s.querySelectorAll('circle, rect[rx], text')].filter(e => { const b = e.getBBox(); return b.x < x || b.y < y || b.x + b.width > x + w || b.y + b.height > y + h; }).map(e => e.textContent || e.tagName); }, dove);
  const sezioni = async (p, visto) => {
    // Anche le notti in treno sono notti
    const [giorni, notti] = (await p.locator('#v-programma .facts b').allTextContents()).map(x => parseInt(x)); if (notti !== giorni - 1) visto.notti = `${giorni} giorni, ${notti} notti`;
    for (const s of ['mappa', 'scopri', 'giochi', 'info', 'programma']) {
      await p.locator(`nav.tabs a[href="#${s}"]`).click(); await p.locator(`#v-${s}.on h2`).first().waitFor();
      await apriTutto(p); if (await largo(p)) (visto.largo ||= []).push(s);
      if (s === 'mappa' || s === 'programma') { const d = s === 'mappa' ? '#map' : '.vmap svg'; await p.locator(d).waitFor(); const f = await fuori(p, d); if (f.length) visto['fuori dalla mappa, ' + s] = f; }
    }
    await p.locator('#v-programma .acc > button').nth(1).click(); await p.locator('#v-programma .day').first().waitFor();
    if (await largo(p)) (visto.largo ||= []).push('giorno aperto');
  };

  // Un viaggio che l'ultimo giorno, prima del volo, fa vedere ancora qualcosa. E il telefono che non apre il foglio "Condividi"
  const ULTIMO = POSTI.flatMap(d => d.routes.filter(r => r.days.at(-1).stops.length).map(r => { const m = r.months[0]; return { giorni: r.days.length, id: [d.id, r.id, `${anno}-${due(m)}-12`, [m, r.days.length, 1, 1, 3, 5].join('-')].join('.') }; }))[0];
  const muto = p => p.evaluate(() => { window.copiati = []; navigator.share = async () => { throw new DOMException('no', 'NotAllowedError'); }; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { copiati.push(t); } } }); });

  // 30x20, rossa sopra e bianca sotto, salvata girata come fanno i telefoni
  const FOTO = '/9j/4AAQSkZJRgABAQAAAQABAAD/4QA+RXhpZgAATU0AKgAAAAgAAgEOAAIAAAAPAAAAJgESAAMAAAABAAYAAAAAAABTZWdyZXRvIHNjYXR0bwAA/9sAQwAUDg8SDw0UEhASFxUUGB4yIR4cHB49LC4kMklATEtHQEZFUFpzYlBVbVZFRmSIZW13e4GCgU5gjZeMfZZzfoF8/9sAQwEVFxceGh47ISE7fFNGU3x8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8/8AAEQgAHgAUAwEiAAIRAQMRAf/EABcAAQEBAQAAAAAAAAAAAAAAAAAGBQf/xAAaEAEAAQUAAAAAAAAAAAAAAAAAAQQFNYKy/8QAFQEBAQAAAAAAAAAAAAAAAAAAAwX/xAAaEQEAAQUAAAAAAAAAAAAAAAAAAQMEMTNx/9oADAMBAAIRAxEAPwDOWdgw9Pt1KMWdgw9Pt1IKeVW91x1ogHSnO1nYMPT7dSjFnYMPT7dSCnlVvdcdaIB0p//Z';
  const VICINI = 'M0,0L90,0L90,90Z';
  const COMPUTER = { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false };
  // Tutto quello che un viaggio fa leggere: ogni giorno aperto, la mappa, le liste. E quello che la pagina chiede a Stay22 o a Booking.com
  const NOMI = /stay22|booking\.com/i;
  const leggiTutto = async p => {
    let t = ''; for (const s of ['mappa', 'scopri', 'giochi', 'info', 'programma']) { await p.locator(`nav.tabs a[href="#${s}"]`).click(); await p.locator(`#v-${s}.on h2`).first().waitFor(); t += await p.locator('main').innerHTML(); }
    for (let i = 0, n = await p.locator('#acc .acc').count(); i < n; i++) { const g = p.locator('#acc .acc').nth(i); if (!await g.evaluate(x => x.classList.contains('open'))) await g.locator('> button').click(); await g.locator('.day').waitFor(); t += await g.innerHTML(); }
    return t;
  };
  const spia = p => { const L = []; p.context().on('request', q => { if (NOMI.test(new URL(q.url()).hostname)) L.push(q.url()); }); return L; };
  const eco = async p => { const scritto = {}; await p.context().route('https://firestore.googleapis.com/**', r => { const q = r.request(), testa = { status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }; if (q.method() === 'GET') return r.fulfill({ ...testa, body: JSON.stringify(scritto) }); for (const w of q.postDataJSON()?.writes || []) if (/\/viaggi\//.test(w.update?.name)) Object.assign(scritto, w.update, { fields: { ...scritto.fields, ...w.update.fields } }); return r.fulfill({ ...testa, body: '{}' }); }); return scritto; };
  const lavori = [
    // Booking.com è pronto e spento (BOOKING.md): non si vede, non si chiede e la privacy non ne parla. Lo stesso se qualcuno accende la riga senza il numero
    ...[['com\'è online', undefined], ['acceso ma senza numero', { attivo: true, numero: '' }]].map(([come, booking]) => pagina('Booking.com spento, ' + come, '?v=' + VIAGGI[0].id, '#v-programma .acc', { booking, async poi(p, visto) {
      const chiesti = spia(p); if (booking === undefined && await p.evaluate(() => PARTNER.booking.attivo)) return void (visto.acceso = 'in config.js la riga booking è accesa: questa prova va cambiata insieme (BOOKING.md)');
      const t = await leggiTutto(p); if (NOMI.test(t) || !/Cerca dove dormire/.test(t)) visto.viaggio = t.match(/.{60}(stay22|booking\.com).{60}/i)?.[0] || 'manca Google Hotel';
      await p.goto(U + '?privacy'); await p.locator('.privacy').waitFor(); const q = await p.locator('main').innerHTML(); if (NOMI.test(q) || !/Da questi link Daniele non riceve commissioni/.test(q)) visto.privacy = 'ne parla';
      if (chiesti.length) visto.chiesti = chiesti;
    } })),
    // Acceso, con un numero finto e le richieste fermate qui: sta sotto Google Hotel, ogni volta, e finché non si tocca non parte niente. Toccando vanno via solo posto, notti e persone
    pagina('Booking.com acceso per prova', '?v=' + CODICE, '#v-programma .acc', { database: DOC, booking: { attivo: true, numero: 'PROVA' }, async poi(p, visto) {
      const chiesti = spia(p), t = await leggiTutto(p), quanti = r => (t.match(r) || []).length, google = quanti(/>Cerca dove dormire</g); if (!google || quanti(/>Vedi su Booking\.com</g) !== google) visto.quanti = [google, quanti(/>Vedi su Booking\.com</g)];
      if (chiesti.length) visto.prima = chiesti;
      const g = p.locator('#acc .acc').first(); if (!await g.evaluate(x => x.classList.contains('open'))) await g.locator('> button').click();
      const D = g.locator('.dormi'), a = D.locator('a', { hasText: 'Vedi su Booking.com' }), testi = await D.locator('.cerca').allInnerTexts(); if (!/^Cerca dove dormire/.test(testi[0]) || !/^Vedi su Booking\.com[^]*3 persone[^]*Daniele può ricevere una commissione/.test(testi[1]) || testi.length !== 2) visto.testi = testi;
      if (await a.getAttribute('rel') !== 'sponsored noopener noreferrer' || await a.getAttribute('target') !== '_blank') visto.rel = await a.getAttribute('rel');
      const [q] = await Promise.all([p.context().waitForEvent('request', q => NOMI.test(q.url())), a.click()]), u = new URL(q.url()), h = await q.allHeaders();
      if (u.origin + u.pathname !== 'https://www.stay22.com/allez/booking' || [...u.searchParams.keys()].join() !== 'aid,lat,lng,checkin,checkout,adults,lang,currency' || u.searchParams.get('checkin') !== anno + '-07-03' || u.searchParams.get('adults') !== '3' || q.url().includes(CODICE) || h.referer || q.postData()) visto.tocco = [q.url(), h.referer];
      if (chiesti.length !== 1) visto.chiesti = chiesti;
      // Il PDF va anche ad altri: lì il link non c'è
      await p.addScriptTag({ url: 'vendor/jspdf-4.2.1/jspdf.umd.min.js' });
      await p.evaluate(() => { const J = jspdf.jsPDF; window.link = []; jspdf.jsPDF = function (o) { const d = new J(o); for (const f of ['link', 'textWithLink']) { const fai = d[f]?.bind(d); if (fai) d[f] = (...x) => { link.push(JSON.stringify(x)); return fai(...x); }; } return d; }; });
      await p.locator('[data-act="pdf"]').first().click(); await p.locator('#pdf-b a[download]').waitFor(); const L = await p.evaluate(() => link); if (!L.some(x => /google\.com\/travel/.test(x)) || L.some(x => NOMI.test(x))) visto.pdf = L.filter(x => NOMI.test(x)).concat(L.length);
    } }),
    // La ricerca dei voli si trova: nel modulo c'è il suo posto prima ancora di scegliere la città, e nel viaggio sta nel primo e nell'ultimo giorno finché manca l'ora
    ...(o => o ? [pagina('Cerca i voli, prima di creare il viaggio', '#scheda-' + o.route.id, '[data-parti]', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      if (await p.locator('#citta').isVisible()) visto.voli = 'aperti senza averli chiesti'; await p.locator('[data-parti] .voli summary').click();   // i voli sono una cosa in più: stanno chiusi, a un tocco
      const C = p.locator('#cercavoli'), testo = async () => (await C.innerText()).replace(/\s+/g, ' ');
      if (await p.locator('#citta').inputValue() || !/^Scegliete la città/.test(await testo())) visto.prima = await testo();
      await p.locator('#citta').selectOption('altra'); if (!/una città dell'elenco/.test(await testo()) || await C.locator('a').count()) visto.altra = await testo();
      await p.locator('#citta').selectOption('roma'); if (!/^Cerca i voli .*Da Roma a/.test(await testo()) || !/^https:\/\/www\.google\.com\/travel\/flights\?/.test(await C.locator('a').first().getAttribute('href'))) visto.roma = await testo();
      const [c, v] = [await p.locator('#citta').boundingBox(), await C.boundingBox()]; if (v.y < c.y || v.y - c.y - c.height > 40) visto.lontano = [c, v];
    } })] : [])(A.proponi(cat, RISPOSTE)[0]),
    ...[['di chi l\'ha creato', CHIAVE, 'roma', 2], ['di un altro', undefined, 'roma', 2], ['senza una città, di chi l\'ha creato', CHIAVE, 'altra', 0], ['senza una città, di un altro', undefined, 'altra', 0]].map(([nome, k, citta, link]) => pagina('Cerca i voli, nel viaggio ' + nome, '?v=' + CODICE + (k ? '#creatore=' + k : ''), '#v-programma .acc', {
      database: { ...DOC, fields: { ...DOC.fields, ...campi({ citta, impronta: require('crypto').createHash('sha256').update(CHIAVE).digest('hex') }) } }, async poi(p, visto) {
        // Si vede anche senza aprire nessun giorno, nel riquadro dei voli
        const R = p.locator('#voli'), r = [await R.count(), await R.locator('a').count(), await R.locator('button').count()].join(); if (r !== (link ? k ? '1,1,1' : '1,1,0' : k ? '1,0,1' : '0,0,0')) visto.riquadro = r;
        const n = await p.locator('#acc .acc').count(), dove = []; for (let i = 0; i < n; i++) { const g = p.locator('#acc .acc').nth(i); if (!await g.evaluate(x => x.classList.contains('open'))) await g.locator('> button').click(); await g.locator('.day').waitFor(); if (await g.locator('.volo').count()) dove.push(i); }
        const V = p.locator('#acc .volo'); if (dove.join() !== (link || k ? `0,${n - 1}` : '')) visto.dove = dove; if (await V.locator('a').count() !== link) visto.link = await V.allInnerTexts();
        const b = await V.locator('button').allInnerTexts(); if (b.join() !== (!k ? '' : link ? 'Scrivi gli orari dei voli,Scrivi gli orari dei voli' : 'Scegli la città e cerca i voli,Scegli la città e cerca i voli')) visto.pulsanti = b;
        if (k) { await V.locator('button').first().click(); await p.locator('#atterra, #citta').first().waitFor(); }
      } })),
    pagina('Cerca i voli, nel viaggio con gli orari già scritti: non serve più', '?v=' + CODICE, '#v-programma .acc', { database: { ...DOC, fields: { ...DOC.fields, ...campi({ voli: { arrivo: anno + '-07-03T14:00' } }) } }, async poi(p, visto) {
      const A = p.locator('#acc .acc'), n = await A.count(); for (const i of [0, n - 1]) { if (!await A.nth(i).evaluate(x => x.classList.contains('open'))) await A.nth(i).locator('> button').click(); await A.nth(i).locator('.day').waitFor(); if (await A.nth(i).locator('.volo a').count() !== (i ? 1 : 0)) visto[i] = await A.nth(i).locator('.volo').allInnerTexts(); }
    } }),
    pagina('I Paesi vicini sulla mappa: sotto la terra del viaggio, in ogni disegno', '?v=' + VIAGGI[0].id, '.vmap svg', { vicini: VICINI, async poi(p, visto) {
      for (const [s, d] of [['programma', '.vmap svg'], ['mappa', '#map']]) { await p.locator(`nav.tabs a[href="#${s}"]`).click(); await p.locator(d).waitFor(); if (!await p.evaluate(([d, v]) => document.querySelector(d + ' .land').previousElementSibling.matches(`.vicini[d="${v}"]`), [d, VICINI])) visto[s] = 'mancano'; }
    } }),
    // In viaggio, il giorno prima di una festa e il giorno stesso: prima si legge subito che cosa fare, poi la spiegazione si apre
    ...[['la vigilia', 13], ['il giorno', 14]].map(([nome, g]) => pagina('In viaggio, una festa: ' + nome, '?v=' + VIAGGI[0].id, '.vcover.oggi', {
      feste: [{ name: 'Festa di prova', from: VIAGGI[0].mese + '-14', to: VIAGGI[0].mese + '-14', text: 'I negozi sono chiusi.', before: 'La spesa si fa oggi.' }], ora: `${anno}-${VIAGGI[0].mese}-${g}T10:00:00Z`, async poi(p, visto) {
        const O = p.locator('.vcover.oggi').locator('xpath=..'), t = g === 13 ? await O.locator('.vigilia').innerText() : (await O.locator('details', { hasText: 'In questo giorno:' }).locator('summary').click(), await O.locator('details[open]').first().innerText()).replace(/\s+/g, ' ').trim();
        if (t !== (g === 13 ? 'Domani: Festa di prova. La spesa si fa oggi.' : 'In questo giorno: Festa di prova. I negozi sono chiusi.') || g === 14 && await O.locator('.vigilia').count()) visto.festa = t;
      }
    })),
    pagina('Prima domanda, telefono nuovo', '', '.scelte button', {
      async poi(p, visto) {   // si risponde a tutte e sei con il dito, fino alle proposte
        for (let i = 0; i < 6; i++) {
          await p.locator('.quale', { hasText: `Domanda ${i + 1} ` }).waitFor();
          const scelta = p.locator('.scelte button:not(.niente)').nth(i ? 0 : 5), avanti = p.locator('.foglio .btn:not(.ghost)');
          if (await scelta.count()) await scelta.click(); else await avanti.click();
        }
        await p.locator('.prop').first().waitFor(); if (!await p.locator('.prop h3').count()) visto.proposte = 0;
      }
    }),
    // Da tre viaggi in su l'elenco è chiuso; ognuno si toglie, con quello che ci si è scritto sopra, e gli altri restano
    pagina('I tuoi viaggi: chiusi sotto una riga, e si tolgono uno alla volta', '', '.tuoi', { memoria: { 'crea-viaggi:viaggi': VIAGGI.slice(0, 3), [`trip:${VIAGGI[0].id}:note`]: { a: { t: 'nota' } }, [`trip:${VIAGGI[1].id}:note`]: { a: { t: 'nota' } } }, async poi(p, visto) {
      const quanti = () => p.locator('.miei li').count(), resta = () => p.evaluate(() => [JSON.parse(localStorage.getItem('crea-viaggi:viaggi')).map(x => x.id), Object.keys(localStorage).filter(k => k.endsWith(':note'))]); if (await p.locator('.miei a').first().isVisible() || !/3/.test(await p.locator('.tuoi summary').innerText())) visto.chiusi = true;
      await p.locator('.tuoi summary').click(); await p.locator('.miei a').first().waitFor(); if (await largo(p)) visto.largo = true; let detto = ''; p.once('dialog', d => { detto = d.message(); d.dismiss(); }); const x = p.locator(`[data-via-mio="${VIAGGI[0].id}"]`); await x.click(); if (!/^Togliere «/.test(detto) || await quanti() !== 3 || (await resta())[0].length !== 3) visto.no = [detto, await resta()];
      p.on('dialog', d => d.accept()); await x.click(); await x.waitFor({ state: 'detached' }); const [L, N] = await resta(); if (await quanti() !== 2 || L.join() !== [VIAGGI[1].id, VIAGGI[2].id].join() || N.join() !== `trip:${VIAGGI[1].id}:note` || !/2/.test(await p.locator('.tuoi summary').innerText())) visto.tolto = [L, N];
      for (let i = 2; i; i--) { await p.locator('[data-via-mio]').first().click(); await p.waitForFunction(n => document.querySelectorAll('.miei li').length === n, i - 1); } if (await p.locator('.tuoi').count()) visto.vuoto = true; await p.reload(); await p.locator('.scelte').waitFor(); if (await p.locator('.tuoi').count()) visto.torna = true; } }),
    pagina('Prima pagina con un viaggio nell\'elenco', '', '.miei a', { memoria: { 'crea-viaggi:viaggi': VIAGGI.slice(0, 2) } }),
    pagina('Proposte', '#proposte', '.prop', { memoria: { [K]: RISPOSTE } }),
    // Ogni viaggio dice se serve qualcuno che guidi. Con "Solo viaggi senza auto" quelli in auto spariscono, anche dopo aver riaperto l'app; spento torna tutto com'era
    ...SENZA.map(([nome, r]) => pagina('Solo viaggi senza auto: ' + nome, '#proposte', '.prop', { memoria: { [K]: r }, async poi(p, visto) {
      const leggi = () => p.locator('.prop').evaluateAll(L => L.map(x => [x.querySelector('h3').textContent, x.querySelector('.fatti4 li:nth-child(2)')?.textContent || 'manca'].join(': '))), solo = p.locator('[data-senza]'), auto = t => !/Senza auto/.test(t);
      if (!await solo.isVisible()) visto.nascosto = 'l\'interruttore si deve vedere senza aprire niente';
      const prima = await leggi(); if (prima.some(t => /manca$/.test(t)) || !prima.some(auto)) visto.prima = prima;
      await solo.click(); await p.locator('[data-senza][aria-checked=true]:focus').waitFor(); const senza = await leggi(); if (!senza.length || senza.some(auto)) visto.senza = senza;
      if (await largo(p)) visto.largo = 'senza auto';
      await p.reload(); await p.locator('.prop').first().waitFor(); if ((await leggi()).join() !== senza.join()) visto.riaperta = await leggi(); if (await solo.getAttribute('aria-checked') !== 'true') visto.chiuso = 'acceso, ma non si legge';
      await solo.click(); await p.locator('[data-senza][aria-checked=false]').waitFor(); if ((await leggi()).join() !== prima.join() || await p.evaluate(k => localStorage.getItem(k), K) !== JSON.stringify(r)) visto.dopo = await leggi();
    } })),
    pagina('Proposte arrivate con il link di un altro: si dice di chi sono le risposte, finché non se ne cambia una', '#proposte', '.prop', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const sue = await p.locator('.prop [data-cuore]').first().getAttribute('data-cuore'); if (/chi ti ha mandato/.test(await p.locator('main').innerText())) visto.mie = 'le mie risposte dette di un altro';
      const q = await p.context().newPage(); await q.addInitScript(k => { if (!sessionStorage.x) { localStorage.removeItem(k); sessionStorage.x = 1; } }, K); await q.goto(p.url().split('#')[0] + '#apri-' + sue); await q.locator('.dayx, [data-parti]').first().waitFor(); await q.locator('.indietro').click(); await q.locator('.prop').first().waitFor();
      if (!/chi ti ha mandato il link/.test(await q.locator('main').innerText())) visto.sue = (await q.locator('main').innerText()).slice(0, 300); await q.close(); } }),
    // Due pagine con lo stesso nome di classe si rompono a vicenda, e nessun testo manca: si guarda che le parti grandi siano larghe quanto lo schermo
    ...[['#proposte', '.prop .fatti4'], ['#scheda-is-ring-road', '.insintesi .fatti4, .racconto'], ['#mete-islanda', '.prop .fatti4, .confronto'], ['', '.testa h2, .foglio form'], ...[['scopri', '.pagina, .pagina .foto, .n1 .sc'], ['info', '.voceinfo, .alviaggio, .box.conv']].map(([v, che]) => ['?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#' + v, che])].map(([dove, che]) => pagina('Niente è schiacciato: ' + (dove || 'la prima pagina'), dove, che.split(', ')[0], { memoria: dove ? { [K]: RISPOSTE } : {}, async poi(p, visto) {
      const L = await p.locator(che).evaluateAll(L => L.filter(e => e.offsetParent).map(e => [e.className || e.tagName, Math.round(e.getBoundingClientRect().width / innerWidth * 100)])); const stretti = L.filter(([, w]) => w < 70); if (!L.length || stretti.length) visto.stretti = stretti; } })),
    // Chi ha scelto caratteri più grandi nel browser li trova più grandi anche qui (misure in rem), e la pagina non esce di lato
    ...['#proposte', '#mete', '#scheda-is-ring-road'].map(dove => pagina('Caratteri più grandi: ' + dove, dove, '#crea h2', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const misura = () => p.locator('#crea h2').first().evaluate(e => [e, document.body].map(x => parseFloat(getComputedStyle(x).fontSize))), prima = await misura(); await p.evaluate(() => { document.documentElement.style.fontSize = '130%'; }); await p.waitForTimeout(200);
      const dopo = await misura(); if (dopo.some((x, i) => x < prima[i] * 1.25)) visto.uguali = [prima, dopo]; if (await largo(p)) visto.largo = true; } })),
    // La strada sulla foto si riempie un giorno dopo l'altro: tratteggiata prima, piena fino al letto di stanotte, tutta piena alla fine. Mai sopra il titolo
    ...[['2027-06-20', 0, 10], ['2027-07-03', 0, 9], ['2027-07-07', 4, 5], ['2027-07-20', 9, 0]].map(([giorno, passi, poi]) => pagina(`La strada che si riempie, il ${giorno}`, '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#programma', '#v-programma .via-fatta svg', { ora: giorno + 'T14:00:00Z', async poi(p, visto) {
      const x = await p.evaluate(() => { const g = s => document.querySelector('#v-programma ' + s), a = g('.via-fatta svg').getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(g('.vtx h2')); return { passi: (g('.fatta')?.getAttribute('d').match(/L/g) || []).length, poi: document.querySelectorAll('#v-programma .poi').length, sopra: [...t.getClientRects()].some(r => r.right > a.left && r.top < a.bottom && r.left < a.right) }; });
      if (x.passi !== passi || x.poi !== (giorno === '2027-06-20' ? 0 : poi) || x.sopra) visto.strada = x; } })),
    pagina('Proposte quando niente va bene', '#proposte', '#crea h2', { memoria: { [K]: { mese: 1, giorni: 14, budget: 0, clima: 2, selvaggio: 5, fatica: 1 } } }),
    // Il cuore: dalle proposte e dalle mete all'elenco, il viaggio con il suo mese, le risposte di chi guarda che non cambiano
    pagina('Messi da parte: dal cuore all\'elenco', '#proposte', '.prop .cuore', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const salvati = () => p.evaluate(() => (JSON.parse(localStorage.getItem('crea-viaggi:da-parte')) || []).map(x => x.c)), nomi = () => p.locator('.voce h3').allInnerTexts();
      await p.locator('.prop .cuore').first().click(); const primo = await p.locator('.prop h3').first().innerText(); if (!await p.locator('.toast a').count()) visto.avviso = 'manca';
      const D = POSTI.find(d => d.routes.some(x => x.months.length > 2 && x.name !== primo)), x = D.routes.find(x => x.months.length > 2 && x.name !== primo);
      await p.goto(U + '#scheda-' + x.id); await p.locator('.grande .cuore').click(); await p.locator('[data-mesi]').click(); await p.locator('[data-mese]').last().click(); await p.locator('[data-mese][aria-pressed=true]:focus').waitFor();
      let L = await salvati(); if (L.length !== 2 || !L[0].startsWith(`${x.id}.${x.months.at(-1)}-`) || !L[1].includes('.6-')) visto.salvati = L;
      await p.locator('.indietro').click(); await p.locator('.su').waitFor(); if (await p.locator('.prop .cuore[aria-pressed=true]').count() !== D.routes.filter(y => [x.name, primo].includes(y.name)).length) visto.cuori = 'sulla meta'; await p.goto(U + '#1'); await p.locator('.mete a[href="#da-parte"]').click(); await p.locator('.voce').first().waitFor();
      if ((await nomi()).join() !== [x.name, primo].join()) visto.elenco = await nomi(); if (await largo(p)) visto.largo = 'elenco';
      await p.locator('.voce h3 a').first().click(); await p.locator('[data-parti]').waitFor(); if (Number((await p.locator('#parti').inputValue()).slice(5, 7)) !== x.months.at(-1)) visto.mese = await p.locator('#parti').inputValue();
      if (await p.evaluate(k => localStorage.getItem(k), K) !== JSON.stringify(RISPOSTE)) visto.risposte = 'cambiate';
      await p.goBack(); await p.locator('.voce').first().waitFor(); const c = p.locator('.voce .cuore'); await c.nth(1).click(); if (await c.count() !== 2 || (await salvati()).length !== 1) visto.tolto = await salvati(); await c.nth(1).click(); if ((await salvati()).length !== 2) visto.rimesso = await salvati();
      await c.nth(0).click(); await c.nth(1).click(); await p.reload(); await p.locator('.piede').waitFor(); if (await p.locator('.voce, [data-elenco]').count()) visto.vuoto = 'c\'è ancora qualcosa'; await p.goto(U + '#proposte'); await p.locator('.prop').first().waitFor(); if (await p.locator('.mete:has([href="#da-parte"])').count()) visto.riga = 'resta';
    } }),
    // L'amico: l'elenco si apre senza aver risposto a niente, sceglie, manda. Poi la sua risposta torna indietro
    pagina('Messi da parte: scegliere con gli amici', '#scegli-is-ring-road.8-11-2-0-3-5_hr-laghi-canyon.6-8-1-2-3-3_f', '[data-scelta]', { async poi(p, visto) {
      await muto(p); const invia = p.locator('[data-scelta] [type=submit]'), detto = () => p.evaluate(() => copiati.at(-1)); if (!/nessuno di questi/.test(await invia.innerText()) || await p.locator('.nota').count()) visto.inizio = await invia.innerText();
      await p.locator('.voce h3 a').first().click(); await p.locator('[data-parti]').waitFor(); if (Number((await p.locator('#parti').inputValue()).slice(5, 7)) !== 8) visto.mese = await p.locator('#parti').inputValue(); await p.locator('.grande .cuore').click(); await p.locator('.indietro').click(); await p.locator('.voce').first().waitFor();
      if (await p.locator('.voce .cuore[aria-pressed=true]').count() !== 1) visto.cuore = 'non segue'; await invia.click(); if (!await p.locator('[data-no]').isVisible() || await detto()) visto.nome = 'parte senza nome';
      await p.locator('[name=nome]').fill('Zoë <b>_1'); await invia.click(); await p.waitForFunction(() => copiati.length); const t = await detto(); if (!/^Zoë <b>_1 sceglie:\n• [^\n]+ \(Islanda\), ad agosto\n\n/.test(t)) visto.testo = t; if (await largo(p)) visto.largo = 'scelta';
      await p.goto(t.split('\n').at(-1)); await p.locator('[data-aggiungi]').waitFor(); if (!/^Zoë <b>_1: un viaggio scelto/.test(await p.locator('#crea h2').innerText()) || await p.locator('#crea h2 b').count()) visto.titolo = await p.locator('#crea h2').innerText(); await p.locator('[data-aggiungi]').click(); await p.locator('.voti').waitFor();
      await p.goto(U + '#voto-Marco_is-ring-road.7-11-2-0-3-5_hr-laghi-canyon.6-8-1-2-3-3_f'); await p.locator('[data-aggiungi]').click(); await p.locator('.scelto').waitFor(); await p.goto(U + '#voto-Luca_f'); await p.locator('[data-aggiungi]').click(); await p.locator('.insieme').waitFor(); await p.waitForFunction(() => /Luca: nessuno di questi/.test(document.querySelector('.insieme')?.textContent));
      const righe = await p.locator('.voti').allInnerTexts(), titoli = await p.locator('#crea h2').allInnerTexts(); if (righe.map(x => x.trim()).join('|') !== 'Piace a Zoë <b>_1 e Marco (a luglio)|Piace a Marco' || !titoli.includes('Piacciono agli amici') || await p.locator('.scelto').count() !== 1) visto.voti = [righe, titoli]; if (await largo(p)) visto.largo = 'risposte';
      // Arrivati a metà: si dice, e una risposta incompleta non si aggiunge
      await p.goto(U + '#voto-Marco_is-ring-road.7-11-2-0-3-5_hr-lag'); await p.locator('.nota').waitFor(); if (await p.locator('[data-aggiungi]').count() || await p.locator('.voce').count() !== 1) visto.meta = 'si aggiunge';
      for (const h of ['#voto-Marco_is-ri', '#scegli-boh', '#scegli-xx.7-11-2-0-3-5_f', '#voto-%_f']) { await p.goto(U + h); await p.waitForFunction(() => /non si apre/.test(document.querySelector('#crea h2').textContent)).catch(() => { visto[h] = 'si apre'; }); }
      p.once('dialog', d => d.accept()); await p.goto(U + '#da-parte'); await p.locator('[data-togli-voti]').click(); await p.waitForFunction(() => !document.querySelector('.voti')); if (await p.locator('.voce').count() !== 1) visto.dopo = 'il viaggio messo da parte non c\'è più';
    } }),
    // Chi sa già dove andare: un posto, un mese, un viaggio, la data. Le risposte date prima restano com'erano, e il tasto in alto torna ai viaggi di quel posto
    pagina('Dalle mete a un viaggio', '#mete', '.posti .prop', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const quanti = await p.locator('.posti .prop').count(); if (quanti !== POSTI.length) visto.posti = quanti;
      const D = POSTI[0], x = D.routes[0], m = x.months.at(-1);
      // Ogni foto ha il suo autore e la sua licenza in fondo, con i link, anche quando il mese cambia foto; e una ricerca lascia solo quelle che si vedono
      const foto = async nome => { const G = await p.evaluate(async () => { const c = await (await fetch('catalogo/sommario.json')).json(); return [...document.querySelectorAll('.tessera:not([hidden])')].filter(a => { const D = c.destinazioni.find(D => D.id === a.dataset.meta), f = D.photos[a.querySelector('img').getAttribute('src').match(/([^/]+?)(-p)?\.\w+$/)[1]], s = document.querySelector(`.dellefoto [data-foto="${D.id}"]`), l = s?.closest('p').querySelector('a'); return !s || s.hidden || !s.textContent.startsWith(D.dest.name) || s.querySelector('a').getAttribute('href') !== f.url || s.querySelector('a').textContent !== f.author || l.getAttribute('href') !== f.licence_url || l.textContent !== f.licence; }).map(a => a.dataset.meta); }); if (G.length) visto[nome] = G; };
      await foto('autori'); await p.locator('#cm-q').selectOption(String(m)); await foto('autori col mese');
      const buone = POSTI.filter(y => y.routes.some(z => z.months.includes(m))).length; if (await p.locator('.tessera').count() !== buone || !/altri mesi/.test(await p.locator('#mete-n').innerText()) && buone < POSTI.length) visto.delMese = await p.locator('#mete-n').innerText();
      await p.locator('#cm-t').fill(D.dest.name); if (await p.locator('.tessera:visible').count() !== await p.locator('.dellefoto [data-foto]:visible').count() || !await p.locator('.tessera:visible').count()) visto.cerca = 'autori e foto diversi';
      await p.locator('#cm-t').fill(''); await p.locator(`.posti a[href="#mete-${D.id}"]`).click();
      await p.locator(`.via-di a[href="#scheda-${x.id}"]`).waitFor(); if (await p.locator('.via-di .percorso').count() !== D.routes.length) visto.strade = 'non tutte'; if (await p.locator('#cm-q').inputValue() !== String(m)) visto.meseDetto = await p.locator('#cm-q').inputValue();
      // Il mese si cambia anche qui, e il confronto apre gli stessi viaggi
      await p.locator('#cm-q').selectOption('0'); if (await p.locator('.confronto thead a[href^="#scheda-"]').count() !== D.routes.length) visto.confronto = await p.locator('.confronto thead a').count(); if (await largo(p)) visto.largo = 'confronto'; await p.locator('#cm-q').selectOption(String(m)); if (await p.locator('.prop').count() !== D.routes.length) visto.viaggi = 'non tutti'; if (await largo(p)) visto.largo = 'meta';
      await p.locator(`.via-di a[href="#scheda-${x.id}"]`).click(); await p.locator('[data-parti]').waitFor();
      if (await p.locator('.ptx h2').innerText() !== x.name) visto.titolo = await p.locator('.ptx h2').innerText();
      if (Number((await p.locator('#parti').inputValue()).slice(5, 7)) !== m) visto.mese = await p.locator('#parti').inputValue();
      await p.locator('.indietro').click(); await p.locator('.su').waitFor();
      const dopo = await p.evaluate(k => localStorage.getItem(k), K); if (dopo !== JSON.stringify(RISPOSTE)) visto.risposte = dopo;
    } }),
    pagina('Dalle mete, su un telefono nuovo', '#scheda-is-ring-road', '[data-parti]', { async poi(p, visto) { await p.goto(U + '#mete-non-esiste'); await p.locator('.posti').first().waitFor(); if (await p.evaluate(k => localStorage.getItem(k), K)) visto.risposte = 'scritte'; } }),
    // Il PDF e il calendario di un viaggio per destinazione, e di uno a settembre (i nomi dei giorni più lunghi): le scritte del PDF si segnano mentre si scrive,
    // e niente esce dal foglio, si tocca o ha parole rotte. Nel calendario: un evento per giorno con la sua data, righe di 75 byte al massimo
    pagina('PDF e calendario di un viaggio per destinazione', '?v=' + VIAGGI[0].id + '#programma', '[data-act="pdf"]', { async poi(p, visto) {
      for (const id of [...VIAGGI.map(v => v.id), `islanda.is-ring-road.${anno}-09-12.9-11-1-1-3-5`]) {
        await quieta(p); await p.goto(U + '?v=' + id + '#programma'); await p.locator('[data-act="pdf"]').waitFor();
        const [f] = await Promise.all([p.waitForEvent('download'), p.locator('[data-act="ics"]').first().click()]);
        const ics = fs.readFileSync(await f.path(), 'utf8'), righe = ics.split('\r\n'), intero = ics.replace(/\r\n /g, ''), date = await p.evaluate(() => window.TRIP.days.map(d => d.d.replace(/-/g, '')));
        const senza = date.filter((d, i) => !new RegExp(`-g${i}@viaggi\r\nDTSTAMP:.{16}\r\nDTSTART;VALUE=DATE:${d}\r\n`).test(intero)), lunghe = righe.filter(l => Buffer.byteLength(l) > 75);
        await p.addScriptTag({ url: 'vendor/jspdf-4.2.1/jspdf.umd.min.js' });
        await p.evaluate(() => {
          const J = jspdf.jsPDF; window.scritte = [];
          jspdf.jsPDF = function (o) {
            const d = new J(o), scrivi = d.text.bind(d);
            d.text = (s, x, y, come) => { const L = [s].flat(), w = Math.max(...L.map(t => d.getTextWidth(t))); scritte.push({ pag: d.internal.getCurrentPageInfo().pageNumber, t: L.join(' '), x: come?.align === 'right' ? x - w : x, y, w }); return scrivi(s, x, y, come); };
            return d;
          };
        });
        await p.locator('[data-act="pdf"]').click(); await p.locator('#pdf-b a[download]').waitFor();
        const guai = await p.evaluate(() => {
          const fuori = scritte.filter(a => a.x < 15.9 || a.x + a.w > 194.1).map(a => 'fuori: ' + a.t);
          const attaccate = scritte.flatMap(a => scritte.filter(b => b !== a && b.pag === a.pag && Math.abs(b.y - a.y) < 1 && b.x >= a.x && b.x - a.x - a.w < .4).map(b => `attaccate: ${a.t} | ${b.t}`));
          const rotte = scritte.filter(a => /undefined|NaN|\[object|: ,/.test(a.t)).map(a => 'rotta: ' + a.t);
          return [...fuori, ...attaccate, ...rotte, ...(scritte.some(a => /Da ricontrollare prima di partire/.test(a.t)) && scritte.some(a => /^Letto ad? /.test(a.t)) ? [] : ['manca che cosa ricontrollare']), ...(scritte.length < 100 ? ['poche scritte: ' + scritte.length] : [])].slice(0, 4);
        });
        if (senza.length || lunghe.length || /undefined|NaN|\[object/.test(intero) || guai.length) visto[id.split('.')[1]] = { senza, lunghe, guai };
      }
    } }),
    pagina('Un viaggio prima di crearlo', '#viaggio-hr-laghi-canyon', '[data-parti]', { memoria: { [K]: RISPOSTE }, poi: apriTutto }),
    // Prima di scegliere si legge anche il buio del nord d'inverno e quello che il catalogo scrive solo per quei mesi; d'estate, in Islanda a giugno, niente di tutto questo
    pagina('Il buio e le cose di stagione prima di creare il viaggio', '#scheda-no-tromso-inverno', '[data-parti]', { async poi(p, visto) {
      const buio = () => p.locator('.attenti li', { hasText: 'sole' }).allInnerTexts(), mese = async m => { if (!await p.locator(`[data-mese="${m}"]`).isVisible()) await p.locator('[data-mesi]').click(); await p.locator(`[data-mese="${m}"]`).click(); await p.locator(`[data-mese="${m}"][aria-pressed=true]`).waitFor(); };
      await mese(12); const d = await buio(); if (!/non sorge/.test(d[0])) visto.dicembre = d;
      await mese(1); const g = await buio(); if (!/A gennaio a Tromsø c'è poco sole/.test(g[0])) visto.gennaio = g;
      // Sotto i giorni, sempre aperte; in alto una riga lo dice e ci porta
      if (!await p.locator('.stagione li').first().isVisible() || await p.locator('details .stagione').count()) visto.stagione = 'manca';
      await p.locator('.presenta [data-sapere]').click(); if (!await p.evaluate(() => document.activeElement.closest('.stagione'))) visto.sapere = 'la riga in alto non ci porta';
      await p.evaluate(() => { location.hash = 'scheda-is-ring-road'; }); await p.locator('.ptx h2', { hasText: 'Ring' }).waitFor(); await mese(6);
      if ((await buio()).length || await p.locator('.stagione, [data-sapere]').count()) visto.giugno = 'avvisi fuori stagione';
    } }),
    // Un orario che cambia in una data (at_before): prima di scegliere si leggono tutte e due le ore, poi solo quella del giorno. Una corsa vera, con un'ora finta fino a metà mese
    ...[POSTI.flatMap(d => { const D = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'percorsi.json'), 'utf8')), L = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'collegamenti.json'), 'utf8')).links;
      return D.routes.filter(x => d.routes.some(y => y.id === x.id)).flatMap(x => x.days.flatMap((g, i) => { const s = i > 1 && i < 6 && i < x.days.length - 1 && g.stops[0]; return s?.link && s.at && !s.at_before && g.stops.filter(y => y.link === s.link).length === 1 && L.some(l => l.id === s.link && !l.closed_dates && !l.closed_days) ? [{ d, x, i, s }] : []; })); })[0]].filter(Boolean).flatMap(({ d, x, i, s }) => {
      const m = x.months[0], quando = `${anno}-${due(m)}-15`, ora = `${anno - 1}-12-20T10:00:00Z`, r = { mese: m, giorni: x.days.length, budget: 1, clima: 1, selvaggio: 3, fatica: 5 }, dal = new RegExp(`ore 05:05, dal(l')? ?15 \\S+ ${anno} ore ${s.at}`), link = start => '?v=' + [d.id, x.id, start, Object.values(r).join('-')].join('.');
      const doppio = p => p.route('**/percorsi.json*', async q => { const y = await q.fetch(), J = await y.json(); for (const t of J.routes.find(y => y.id === x.id)?.days[i].stops || []) if (t.link === s.link) t.at_before = [quando, '05:05']; await q.fulfill({ response: y, json: J }); });
      return [pagina('Un orario che cambia in una data', '?privacy', 'main', { ora, async poi(p, visto) {
        await doppio(p); await p.goto(U + '#scheda-' + x.id); await p.locator('[data-parti]').waitFor(); if (await p.locator(`[data-mese="${m}"]`).count()) { await p.locator('[data-mesi]').click(); await p.locator(`[data-mese="${m}"]`).click(); await p.locator(`[data-mese="${m}"][aria-pressed=true]`).waitFor(); }
        await apriTutto(p); const t = (await p.locator('.pday').nth(i).innerText()).replace(/\s+/g, ' '); if (!dal.test(t) || await largo(p)) visto.anteprima = t.slice(0, 400);
        for (const [nome, start, h, nuovo] of [['prima', O.piu(quando, -i - 1), '05:05', false], ['dal giorno', O.piu(quando, -i), s.at, true]]) {
          await p.goto(U + '?privacy'); await p.goto(U + link(start)); await p.locator('#acc .acc').first().waitFor(); if (!await p.locator('#day-' + i).count()) await p.locator(`#acc [data-act=acc][data-i="${i}"]`).click();
          await apriTutto(p); const g = (await p.locator('#day-' + i).innerText()).replace(/\s+/g, ' '); if (!g.includes(h) || g.includes('È l\'orario nuovo') !== nuovo || !nuovo && g.includes(s.at)) visto[nome] = g.slice(0, 700);
        }
      } })];
    }),
    // La mappa del percorso si vede già prima: ogni posto dove si dorme ha il suo nome, e niente esce dal disegno. Si apre il primo giorno con qualcosa da vedere
    pagina('La mappa prima di creare il viaggio, per ogni viaggio', '#mete', '.posti .prop', { async poi(p, visto) {
      for (const x of POSTI.flatMap(D => D.routes)) {
        await p.evaluate(h => { location.hash = h; }, 'scheda-' + x.id); await p.locator('.ptx h2', { hasText: x.name }).waitFor(); await p.locator('.vmap svg').waitFor();
        const senza = await p.evaluate(() => { const T = [...document.querySelectorAll('.vmap text')].map(t => t.textContent), dorme = [...document.querySelectorAll('.giorni .dorme')].map(s => s.textContent.match(/nott[ei] (?:ad?|in) (.+)$/i)?.[1]).filter(n => n && n !== 'viaggio');   // "notte in viaggio": sul treno, non in un posto
          return dorme.length ? dorme.filter(n => !T.includes(n.split(' /')[0])) : ['nessun letto']; });
        const f = await fuori(p, '.vmap svg'), { aperti, bene } = await p.locator('.pday').evaluateAll(L => { const A = L.filter(g => g.open), foto = g => g.querySelector('.fig img') && g.querySelector('.ptappe'); return { aperti: A.map(g => L.indexOf(g)), bene: A.length === 1 && (foto(A[0]) || !L.some(foto)) }; });   // si apre un giorno con una foto
        if (senza.length || f.length || !bene || await largo(p)) visto[x.id] = { senza, f, aperti };
      }
    } }),
    // Sui telefoni stretti (320) la mappa del viaggio è piccola: ogni posto dove si dorme ha comunque il suo nome, se serve su due righe
    pagina('Telefono stretto: i nomi sulla mappa di ogni viaggio', '#mete', '.posti .prop', { altro: { viewport: { width: 320, height: 640 } }, async poi(p, visto) {
      for (const D of POSTI) for (const x of D.routes) {
        const m = x.months[0];
        await p.goto(U + `?v=${[D.id, x.id, `${anno}-${due(m)}-12`, [m, x.days.length, 1, 1, 3, 5].join('-')].join('.')}`); await p.locator('nav.tabs a[href="#programma"]').click(); await p.locator('.vmap svg').waitFor();
        const senza = await p.evaluate(() => { const T = [...document.querySelectorAll('.vmap text')].map(t => t.textContent); return [...new Set(window.TRIP.days.map(d => d.base?.split(' /')[0]).filter(n => n && !T.includes(n)))]; });
        const f = await fuori(p, '.vmap svg'); if (senza.length || f.length) visto[x.id] = { senza, f };
      }
    } }),
    // "Manda a chi viene con te": chi riceve il link vede lo stesso viaggio con le stesse risposte, anche se aveva già le sue, e le può rimettere
    ...[['un telefono nuovo', {}], ['chi aveva già risposto, e non guida', { [K]: { ...RISPOSTE, mese: 9, giorni: 5, fatica: 1, senza: true } }]].map(([chi, memoria]) => pagina('Una proposta mandata a un amico: ' + chi, '#viaggio-no-bergen-alesund', '[data-piega=via]', {
      memoria: { [K]: { ...RISPOSTE, mese: 7, giorni: 10, clima: 1 } }, async poi(p, visto) {
        await p.evaluate(() => { navigator.share = async x => { window.mandato = x; }; });
        await p.locator('[data-piega=via] summary').click(); await p.locator('[data-variante=contrario]').click(); await p.locator('[data-variante=contrario][aria-pressed=true]').waitFor(); await p.locator('[data-manda]').click();
        const vede = q => q.locator('.pday summary').allInnerTexts().then(L => L.join()), { url, title } = await p.evaluate(() => window.mandato), amico = await apri(url.replace(U, ''), { memoria }), q = amico.p;
        await q.locator('[data-variante=contrario][aria-pressed=true]').waitFor({ state: 'attached' }); if (await vede(p) !== await vede(q) || !title) visto.diverso = url;
        await q.locator('.indietro').click(); await q.locator('.risposte').waitFor(); if (!/^Luglio 10 giorni/.test((await q.locator('.risposte').innerText()).replace(/\s+/g, ' '))) visto.risposte = await q.locator('.risposte').innerText();
        const rimetti = q.locator('[data-prima]'); if (await rimetti.count() !== (memoria[K] ? 1 : 0)) visto.rimetti = await rimetti.count();
        if (memoria[K]) { await rimetti.click(); if (await q.evaluate(k => localStorage.getItem(k), K) !== JSON.stringify(memoria[K])) visto.mie = 'non sono tornate'; }
        if (amico.errori.length) visto.amico = amico.errori; await amico.chiudi();
      }
    })),
    // «Cambia qualcosa», dal primo tocco al viaggio creato. ACCESO: vale anche se un giorno si spegne in config.js, e non chiama l'AI vera
    ...(({ si: { x, r, D, codice, q, n }, no }) => { const ACCESO = ';window.MODIFICHE=true;window.PAROLE_AI="";', giorni = p => p.locator('.pday summary b').allInnerTexts().then(L => L.join('|')), v = { dest: D.id, route: x.id, start: `${anno}-${due(r.mese)}-12`, r, modifiche: q.ricetta }; return [
      pagina('Cambia qualcosa, spento: non si vede', '#apri-' + codice, '[data-parti]', { config: ';window.MODIFICHE=false;', async poi(p, visto) { if (await p.locator('[data-cambia], .cambia').count()) visto.bottone = true; } }),
      // L'indirizzo di prova: accende solo in quella pagina, e chi apre l'app senza non vede niente
      // ?prova accende solo quello che è ancora spento: adesso «Cambia i giorni» nei viaggi già creati
      pagina('Un viaggio già creato, in prova: con ?prova «Cambia i giorni» si vede solo in quella pagina, e dice che salva davvero', '?prova', '#ttl', { config: t => t.replace(/^window\.CAMBIA_CREATI = true;$/m, 'window.CAMBIA_CREATI = false;'),
        database: { ...DOC, fields: campi({ ...v, impronta: require('crypto').createHash('sha256').update(CHIAVE).digest('hex') }) }, async poi(p, visto) {
          await p.locator('#ttl', { hasText: 'Prova accesa' }).waitFor(); if (await p.evaluate(() => location.search)) visto.indirizzo = p.url(); const suo = '?v=' + CODICE + '#creatore=' + CHIAVE, bottone = x => x.locator('#v-programma [data-act="giorni"]');
          await p.goto(U + suo); await bottone(p).click(); await p.locator('.sheet .cambia', { hasText: 'però salva davvero' }).waitFor(); if (/Prova accesa/.test(await p.locator('#ttl').textContent())) visto.titolo = true;
          if (Object.entries(await p.evaluate(() => ({ ...localStorage }))).some(([k, t]) => /crea-viaggi:prova/.test(k + t))) visto.resta = true;
          const altra = await p.context().newPage(); await altra.goto(U + suo); await altra.locator('#v-programma .acc').first().waitFor(); if (await bottone(altra).count()) visto.altra = 'si vede anche in un\'altra pagina'; await altra.goto(U + '#apri-' + codice); await altra.locator('[data-cambia]').click(); await altra.locator('.cambia').waitFor(); if (/In prova/.test(await altra.locator('.cambia').innerText())) visto.pubblico = true; await altra.close();
      } }),
      pagina('Cambia qualcosa: si guarda, si rifiuta, si accetta, si rimette com\'era', '#apri-' + codice, '.cambia', { apre: '[data-cambia]', config: ACCESO, async poi(p, visto) {
        const nome = await p.locator('h2').first().innerText(), prima = await giorni(p), t = s => p.locator(`.cambia [data-cb="${s}"]`), N = x.days.length, bordi = async dove => { if (await largo(p)) (visto.largo ||= []).push(dove); };
        await p.locator('[data-cambia]').click(); if (await p.evaluate(() => document.activeElement?.id) !== 'cambia') visto.fuoco = 'il bottone in alto non porta al riquadro';
        await p.locator('[data-cb=voglia][data-val=piu]').click(); await t('guarda').first().waitFor(); if (await t('guarda').count() !== n) visto.proposte = await t('guarda').count(); await bordi('proposte');
        if (await giorni(p) !== prima) visto.dasolo = 'il viaggio è cambiato prima di accettare';
        await t('guarda').first().click(); await p.locator('.cfr').waitFor(); if (!(await p.locator('.cfr').innerText()).includes(`${N + 1} giorni`)) visto.tabella = await p.locator('.cfr').innerText();
        for (const l of ['prima', 'dopo']) { await p.locator(`[data-cb=lato][data-val=${l}]`).click(); await p.locator(`[data-cb=lato][data-val=${l}][aria-pressed=true]`).waitFor(); const f = await fuori(p, '.cambia .vmap svg'); if (f.length) visto['mappa ' + l] = f; } await bordi('confronto');
        const piccoli = await p.locator('.cambia button').evaluateAll(L => L.filter(b => b.getBoundingClientRect().height < 43.5).map(b => b.textContent)); if (piccoli.length) visto.piccoli = piccoli;
        await t('chiudi').click(); await t('guarda').first().waitFor(); if (await giorni(p) !== prima) visto.rifiutato = 'il viaggio è cambiato lo stesso';
        const parti = p.locator('#parti'), data = (await parti.getAttribute('min')); await parti.fill(data);
        await t('guarda').first().click(); await t('accetta').click(); await t('era').waitFor(); const dopo = await giorni(p); if (dopo.split('|').length !== N + 1 || await parti.inputValue() !== data) visto.accettato = [dopo, await parti.inputValue()]; await bordi('accettato');
        if (!(await p.locator('.racconto').innerText()).includes(`«${x.name}»`)) visto.racconto = await p.locator('.racconto').innerText();
        // Il link, il cuore e il viaggio creato portano con sé i giorni cambiati
        await p.evaluate(() => { navigator.share = async x => { window.mandato = x; }; }); await p.locator('[data-manda]').click(); const { url } = await p.evaluate(() => window.mandato), amico = await apri(url.replace(U, ''), { config: ACCESO });
        await amico.p.locator('[data-cb=era]').waitFor(); if (await giorni(amico.p) !== dopo) visto.amico = url; if (amico.errori.length) visto.amicoErrori = amico.errori; await amico.chiudi();
        await p.locator('.grande .cuore').click(); await p.goto(U + '#da-parte'); await p.locator('.voce h3 a').first().waitFor(); if (!(await p.locator('.voce').first().innerText()).includes(`${N + 1} giorni`)) visto.cuore = await p.locator('.voce').first().innerText();
        await p.locator('.voce h3 a').first().click(); await t('era').waitFor(); if (await giorni(p) !== dopo) visto.daParte = await giorni(p);
        await t('era').click(); await p.locator('[data-cambia]', { hasText: 'Cambia qualcosa' }).waitFor(); if (await giorni(p) !== prima || await p.locator('h2').first().innerText() !== nome) visto.comEra = await giorni(p);
        await p.locator('.grande .cuore').scrollIntoViewIfNeeded(); await p.goto(U + '#da-parte'); await p.locator('.voce').first().waitFor(); if (!(await p.locator('.voce').first().innerText()).includes(`${N} giorni`)) visto.cuoreDopo = await p.locator('.voce').first().innerText();
        // Con le regole di prima nella console il database rifiuta i giorni cambiati: si dice come uscirne, e non solo di guardare la data
        await p.goto(U + '#apri-' + S.codice({ id: x.id, r, m: q.ricetta })); await t('era').waitFor(); await p.evaluate(() => { window.verocrea = Database.crea; Database.crea = async () => { throw Object.assign(new Error('prova'), { stato: 'PERMISSION_DENIED' }); }; window.veroerrore = console.error; console.error = () => {}; });
        await p.locator('[data-parti] [type=submit]').click(); await p.locator('[data-parti]', { hasText: 'Rimetti com' }).waitFor(); await p.evaluate(() => { Database.crea = window.verocrea; console.error = window.veroerrore; });
        // Il viaggio che si crea porta con sé la ricetta, e si apre con quei giorni
        const mandati = [], sulPosto = { status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }; await p.context().route('https://firestore.googleapis.com/**', x => { mandati.push(x.request().postData() || ''); return x.fulfill({ ...sulPosto, body: x.request().method() === 'GET' ? JSON.stringify({ ...DOC, fields: campi(v) }) : '{}' }); });
        await p.goto(U + '#apri-' + S.codice({ id: x.id, r, m: q.ricetta })); await t('era').waitFor(); await p.locator('[data-parti] [type=submit]').click(); await p.locator('#v-programma .acc').first().waitFor();
        if (!mandati.some(b => b.includes(q.ricetta)) || await p.evaluate(() => window.TRIP.days.length) !== N + 1) visto.creato = mandati.join().slice(0, 300);
      } }),
      pagina('Cambia qualcosa, scritto a parole: accende i desideri, dice che cosa non ha capito, e non esce niente', '#apri-' + codice, '.cambia', { apre: '[data-cambia]', config: ACCESO, async poi(p, visto) {
        const prima = await giorni(p), fuoriDi = [], campo = p.locator('#cambia-t'), acceso = k => p.locator(`[data-cb=voglia][data-val=${k}][aria-pressed=true]`); p.on('request', q => { if (/ristoranti/i.test(decodeURIComponent(q.url()) + (q.postData() || ''))) fuoriDi.push(q.url()); });
        await campo.fill('Un giorno in più e ristoranti <b>migliori</b>'); await campo.press('Enter'); await p.locator('.cambia [data-cb=guarda]').first().waitFor();
        const detto = await p.locator('.capito').innerText(); if (!detto.includes('«Un giorno in più»') || !detto.includes('ristoranti <b>migliori') || !await acceso('piu').count() || await p.locator('[data-cb=guarda]').count() !== n) visto.capito = detto;
        if (await giorni(p) !== prima) visto.dasolo = 'il viaggio è cambiato prima di accettare'; if (await largo(p)) visto.largo = true;
        if (fuoriDi.length || /ristoranti/i.test(JSON.stringify(await p.evaluate(() => ({ ...localStorage, ...sessionStorage, dove: location.href }))))) visto.esce = fuoriDi;
        await campo.fill('boh'); await p.locator('[data-cb=voglia][data-val=piu]').click(); if (await p.locator('.capito').count() || await campo.inputValue() !== 'boh') visto.tocco = await campo.inputValue();
        await campo.press('Enter'); await p.locator('.capito', { hasText: '«boh»' }).waitFor(); if (await p.locator('[data-cb=voglia][aria-pressed=true]').count()) visto.boh = 'accende qualcosa che non ha capito';
      } }),
      pagina('Cambia qualcosa: un posto scritto per nome entra in una giornata nuova, e di uno troppo lontano si dice il perché', '#apri-' + DA_CAMBIARE.posto.codice, '.cambia', { apre: '[data-cambia]', config: ACCESO, async poi(p, visto) {
        const { b, no } = DA_CAMBIARE.posto, prima = await giorni(p), box = p.locator('.cambia'), t = s => p.locator(`.cambia [data-cb="${s}"]`), campo = p.locator('#cambia-t');
        await campo.fill('Vorrei vedere ' + b.name); await campo.press('Enter'); await t('guarda').first().waitFor(); if (!(await p.locator('.capito').innerText()).includes(`vedere «${b.name}»`) || !(await p.locator('.cambio .arriva').first().innerText()).includes(b.name)) visto.capito = await box.innerText(); if (await giorni(p) !== prima) visto.dasolo = true;
        await t('guarda').first().click(); await p.locator('.sara', { hasText: 'Giornata nuova' }).first().waitFor(); if (await largo(p)) visto.largo = true;
        await t('accetta').click(); await t('era').waitFor(); if (await giorni(p) === prima || !(await giorni(p)).includes(b.name)) visto.accettato = await giorni(p); await t('era').click(); await box.locator('text=com\'era').first().waitFor(); if (await giorni(p) !== prima) visto.era = await giorni(p);
        // Dalla lista, senza scrivere: uno troppo lontano
        await p.locator('.posti > summary').click(); await p.locator('.fuori summary').click(); const c = p.locator(`[data-cb=vedere][data-val="${no.id}"]`); if (!await c.isVisible()) visto.lista = true; await c.click(); await box.locator('text=non ci sta').first().waitFor(); if (!/di strada/.test(await box.innerText())) visto.perche = await box.innerText();
        await t('nonvedere').click(); if (await t('nonvedere').count() || await t('guarda').count()) visto.tolto = true;
      } }),
      pagina('Cambia qualcosa: nella lista vengono prima i posti che ci stanno, gli altri a parte, niente si sposta e il tocco dice lo stesso', '#apri-' + DA_CAMBIARE.posto.codice, '.cambia', { apre: '[data-cambia]', config: ACCESO, async poi(p, visto) {
        const { si, restano } = DA_CAMBIARE.posto, lista = p.locator('.posti'), ids = s => p.locator(s + ' [data-cb=vedere]').evaluateAll(L => L.map(b => b.dataset.val)), fine = () => p.locator('.posti .ci > .chips[data-fine]').waitFor({ state: 'attached' });
        // Prima che si apra non si prova niente; chiusa a metà ci si ferma; con il dito giù non si scrive niente
        const conti = await p.evaluate(async () => { const l = document.querySelector('.posti'), vero = Modifiche.aPezzi, dopo = ms => new Promise(f => setTimeout(f, ms)), n = () => l.querySelectorAll('[data-cb=vedere]').length; let passi = 0; Modifiche.aPezzi = function* (...a) { const g = vero(...a); for (;;) { const { done, value } = g.next(); if (done) return value; passi++; const t = performance.now(); while (performance.now() - t < .3); yield; } };
          const L = [passi], apri = f => new Promise(ok => { l.addEventListener('toggle', () => { f(); ok(); }, { once: true }); l.open = true; }), dito = che => document.dispatchEvent(new PointerEvent(che, { bubbles: true }));
          await apri(() => {}); l.open = false; await dopo(100); L.push(passi); await dopo(200); L.push(passi); await apri(() => dito('pointerdown')); const giu = n(); await dopo(250); L.push(passi, giu, n()); dito('pointerup');
          // Chi è già scritto non si muove di un punto mentre arrivano gli altri
          const posto = b => [b.offsetLeft, b.offsetTop].join(), era = new Map(); let mossi = 0; new MutationObserver(() => { for (const b of l.querySelectorAll('.ci > .chips button')) { if (era.has(b) && era.get(b) !== posto(b)) mossi++; era.set(b, posto(b)); } }).observe(l, { childList: true, subtree: true });
          window.mossi = () => mossi; Modifiche.aPezzi = vero; return L; });
        if (conti[0] || conti[1] !== conti[2] || conti[3] <= conti[2] || conti[4] !== conti[5]) visto.conti = conti; await fine(); if (await p.evaluate(() => window.mossi())) visto.mossi = true;
        if ((await ids('.posti .ci > .chips')).sort().join() !== si.join() || (await ids('.fuori')).sort().join() !== restano.join()) visto.gruppi = [await ids('.posti .ci > .chips'), si]; if (await p.locator('.fuori button').first().isVisible()) visto.aperti = true; if (await largo(p)) visto.largo = true;
        const [primo] = await ids('.posti .ci > .chips'), nome = await p.locator(`[data-cb=vedere][data-val="${primo}"]`).innerText(); await p.locator(`[data-cb=vedere][data-val="${primo}"]`).click(); await p.locator('.cambio .arriva', { hasText: nome }).first().waitFor();
        // Con un posto già scelto si guarda chi ci sta insieme a lui, e il tocco dice lo stesso
        await lista.locator('> summary').click(); await fine(); if (!(await lista.innerText()).includes('insieme a quello che avete scelto')) visto.insieme = await lista.innerText();
        for (const [dove, ci] of [['.posti .ci > .chips', true], ['.fuori', false]]) { const [id] = await ids(dove); if (!id) continue; if (!ci) { await lista.locator('> summary').click(); await fine(); await p.locator('.fuori summary').click(); } const b = p.locator(`[data-cb=vedere][data-val="${id}"]`), n = await b.innerText(); await b.click(); await p.locator('.quanti').waitFor(); if ((await p.locator('.cambio .arriva', { hasText: n }).count() > 0) !== ci) visto[dove] = await p.locator('.cambia').innerText(); await p.locator(`[data-cb=nonvedere][data-val="${id}"]`).click(); }
      } }),
      ...(DA_CAMBIARE.nessuno ? [pagina('Cambia qualcosa: dove non ci sta nessun posto lo dice con una frase, e fa vedere quali sono e perché', '#apri-' + DA_CAMBIARE.nessuno.codice, '.cambia', { apre: '[data-cambia]', config: ACCESO, async poi(p, visto) {
        await p.locator('.posti > summary').click(); await p.locator('.posti [role=status]', { hasText: 'non ce ne sta nessuno' }).waitFor(); if (await p.locator('.posti [data-cb=vedere]').first().isVisible() || await p.locator('.posti .ci > .chips').isVisible()) visto.lista = true;
        await p.locator('.fuori summary').click(); if (await p.locator('.fuori button').count() !== DA_CAMBIARE.nessuno.n) visto.quanti = await p.locator('.fuori button').count(); await p.locator('.fuori button').first().click(); await p.locator('.cambia', { hasText: 'non ci sta' }).waitFor(); await p.locator('.quanti', { hasText: 'Nessun cambio' }).waitFor(); if (await largo(p)) visto.largo = true;
      } })] : []),
      // L'AI (servizio/parole/) qui è finta: sceglie il posto giusto, uno che non ci sta e un numero che non esiste
      pagina('Cambia qualcosa, con l\'AI: la legge solo se da sola l\'app non capisce, e propone i posti che ci stanno', '#apri-' + DA_CAMBIARE.posto.codice, '.cambia', { apre: '[data-cambia]', config: ACCESO + `window.PAROLE_AI='${U}ai-finta';`, async poi(p, visto) {
        const { b, no: lontano } = DA_CAMBIARE.posto, campo = p.locator('#cambia-t'), prima = await giorni(p); let domande = [], giu = false;
        await p.context().route('**/ai-finta', async r => { const q = r.request().postDataJSON(), n = x => q.posti.findIndex(y => y[0] === x.name); domande.push(q); if (giu) return r.fulfill({ status: 502, json: { errore: 'servizio' } });
          await r.fulfill({ json: { posti: [lontano, b].map(x => ({ n: n(x), per: 'qualcosa <i>di speciale' })).filter(x => x.n >= 0).concat({ n: 999, per: '' }), desideri: [], resto: ['e un taxi'] } }); });
        await campo.fill('Un giorno in più'); await campo.press('Enter'); await p.locator('.quanti').waitFor(); if (domande.length) visto.inutile = 'chiesto all\'AI quello che si capisce da soli';
        await campo.fill('Vorremmo qualcosa <i>di speciale e un taxi'); await campo.press('Enter'); await p.locator('.capito', { hasText: 'intelligenza artificiale, fra quelli del nostro catalogo' }).waitFor(); await p.locator('.quanti').waitFor();
        const detto = await p.locator('.cambia').innerText(); if (!detto.includes('Con «' + b.name) || !detto.includes('Avete scritto: «qualcosa <i>di speciale»') || !detto.includes('non possiamo rispondere: «e un taxi»') || /undefined|NaN/.test(detto)) visto.detto = detto;
        if (domande.length !== 1 || Object.keys(domande[0]).sort().join() !== 'dentro,desideri,frase,meta,posti' || JSON.stringify(domande[0]).length > 36000 || domande[0].posti.length > 60) visto.manda = domande; if (await giorni(p) !== prima) visto.dasolo = true; if (await largo(p)) visto.largo = true;
        await p.locator(`[data-cb=nonidea][data-val="${b.id}"]`).click(); await p.locator('.quanti').waitFor(); if (await p.locator('.cambio', { hasText: 'Con «' + b.name }).count()) visto.togli = true;
        await campo.fill('Un bagno caldo'); await campo.press('Enter'); await p.locator('.cambio', { hasText: 'Con «' + b.name }).waitFor(); if (await p.locator('[data-cb=voglia][aria-pressed=true]').count()) visto.indovinato = 'il mare indovinato da una parola resta acceso anche con la risposta dell\'AI';
        giu = true; await campo.fill('Un giorno in più e un unicorno'); await campo.press('Enter'); await p.locator('.capito', { hasText: 'intelligenza artificiale non risponde' }).waitFor(); if (!await p.locator('[data-cb=voglia][data-val=piu][aria-pressed=true]').count()) visto.senzaAI = await p.locator('.capito').innerText();
        giu = false; await campo.fill('Vorremmo qualcosa <i>di speciale'); await campo.press('Enter'); await p.locator('.cambio', { hasText: 'Con «' + b.name }).locator('[data-cb=guarda]').click(); await p.locator('.cambia [data-cb=accetta]').click(); await p.locator('.cambia [data-cb=era]').waitFor(); if (await giorni(p) === prima) visto.accetta = true;
      } }),
      // La risposta si scrive da sola, senza rifare il resto: il campo, la tastiera e la lista aperta restano, e con il dito giù non si muove niente
      pagina('Cambia qualcosa: chi scrive, o apre la lista, mentre si cerca non perde niente', '#apri-' + DA_CAMBIARE.posto.codice, '.cambia', { apre: '[data-cambia]', config: ACCESO + `window.PAROLE_AI='${U}ai-finta';`, async poi(p, visto) {
        const campo = p.locator('#cambia-t'), qui = () => p.evaluate(() => [document.activeElement.id, document.querySelector('#cambia-t').value, window.campo === document.querySelector('#cambia-t')].join('|')); let via; const attesa = new Promise(r => { via = r; });
        await p.context().route('**/ai-finta', async r => { const n = r.request().postDataJSON().posti.findIndex(y => y[0] === DA_CAMBIARE.posto.b.name); await attesa; await r.fulfill({ json: { posti: [{ n, per: 'qualcosa' }], desideri: [], resto: [] } }); });
        await campo.fill('Vorremmo qualcosa di speciale'); await campo.press('Enter'); await p.locator('.capito', { hasText: 'Un momento' }).waitFor(); await campo.click(); await campo.fill(''); await p.keyboard.type('Un gior'); await p.evaluate(() => { window.campo = document.querySelector('#cambia-t'); });
        via(); await p.locator('.capito', { hasText: 'fra quelli del nostro catalogo' }).waitFor(); if (await qui() !== 'cambia-t|Un gior|true') visto.risposta = await qui(); await p.keyboard.type('no in'); await p.locator('.quanti').waitFor(); await p.keyboard.type(' più'); if (await qui() !== 'cambia-t|Un giorno in più|true') visto.scritto = await qui();
        await p.keyboard.press('Enter'); await p.locator('.capito', { hasText: 'Un giorno in più' }).waitFor(); await p.locator('.quanti').waitFor();
        // Un desiderio, e subito la lista; poi un altro, con il dito che resta giù
        await p.locator('[data-cb=voglia][aria-pressed=true]').first().click(); await p.evaluate(() => { document.querySelector('[data-cb=togli]').click(); document.querySelector('.posti > summary').click(); }); await p.locator('.quanti').waitFor(); await p.waitForTimeout(100); if (!await p.evaluate(() => document.querySelector('.posti').open)) visto.lista = 'si è chiusa';
        const evento = che => p.evaluate(che => document.body.dispatchEvent(new PointerEvent(che, { bubbles: true })), che); await p.evaluate(() => { document.querySelector('[data-cb=nonvia]').click(); document.querySelectorAll('[data-cb=togli]')[1].click(); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
        await p.waitForTimeout(700); if (await p.locator('.quanti').count()) visto.dito = 'scritto sotto il dito'; await evento('pointerup'); await p.locator('.quanti').waitFor();
      } }),
      ...(DA_CAMBIARE.tessera ? [pagina('Cambia qualcosa: una corsa compresa nella tessera non si dice gratis', '#apri-' + DA_CAMBIARE.tessera.codice, '.cambia', { apre: '[data-cambia]', config: ACCESO, async poi(p, visto) {
        const { b, nota } = DA_CAMBIARE.tessera; await p.locator('.posti > summary').click(); await p.locator(`[data-cb=vedere][data-val="${b.id}"]`).click(); await p.locator('.cambia [data-cb=guarda]').first().click(); await p.locator('.cambia .giornate').first().waitFor();
        const L = await p.locator('.cambia .giornate li small').allInnerTexts(); if (!L.includes(nota)) visto.tessera = L;
      } })] : []),
      pagina('Cambia qualcosa: senza auto, la giornata nuova dice a che ora si prende la corsa e che va ricontrollata', '#apri-' + DA_CAMBIARE.corsa.codice, '.cambia', { apre: '[data-cambia]', config: ACCESO, async poi(p, visto) {
        const { b } = DA_CAMBIARE.corsa, t = s => p.locator(`.cambia [data-cb="${s}"]`); await p.locator('.posti > summary').click(); await p.locator(`[data-cb=vedere][data-val="${b.id}"]`).click(); await t('guarda').first().click();
        const g = await p.locator('.sara').allInnerTexts().then(L => L.join('\n')); if (!/\d\d:\d\d [^\n]*→|\d\d:\d\d [^\n]* (a|–|-|>) /.test(g) || !/L'ora delle corse va ricontrollata/.test(g)) visto.corsa = g; if (await largo(p)) visto.largo = true;
        await t('accetta').click(); await t('era').waitFor(); if (/undefined|NaN/.test(await p.locator('#crea').innerText())) visto.rotto = true;
      } }),
      pagina('Cambia qualcosa: dove non si può lo dice, e fa vedere un altro viaggio', '#apri-' + no.codice, '.cambia', { apre: '[data-cambia]', config: ACCESO, async poi(p, visto) {
        const nome = await p.locator('h2').first().innerText(); await p.locator(`[data-cb=voglia][data-val=${no.k}]`).click(); await p.locator('.altri a').first().waitFor(); if (!/Nessun cambio possibile/.test(await p.locator('.cambia').innerText())) visto.testo = await p.locator('.cambia').innerText();
        await p.locator('.altri a').first().click(); await p.waitForFunction(n => document.querySelector('.racconto') && document.querySelector('h2').innerText !== n, nome);
      } }),
      pagina('Cambia qualcosa: un link con un cambio che non regge torna al viaggio com\'era, e lo dice', `#apri-${codice}...g1-2~g2-${x.days.length}`, '.cambia .nota', { config: ACCESO, async poi(p, visto) { if (!/non regge più/.test(await p.locator('.cambia .nota').innerText()) || (await giorni(p)).split('|').length !== x.days.length) visto.testo = await p.locator('.cambia').innerText(); } }),
      pagina('Un viaggio creato con i giorni cambiati si apre, anche con il bottone spento', '?v=' + CODICE, '#v-programma .acc', { config: ';window.MODIFICHE=false;', database: { ...DOC, fields: campi(v) }, async poi(p, visto) {
        const T = await p.evaluate(() => ({ n: window.TRIP.days.length, titolo: window.TRIP.titolo, rivedere: window.TRIP.rivedere })); if (T.n !== x.days.length + 1 || T.titolo !== q.route.name || T.rivedere?.some(f => /da quando avete cambiato/.test(f))) visto.viaggio = T; await sezioni(p, visto);
      } }),
      pagina('Un viaggio con i giorni cambiati: chi l\'ha creato ne cambia i dettagli, e i giorni restano', '?v=' + CODICE + '#creatore=' + CHIAVE, '#v-programma .acc', {
        database: { ...DOC, fields: campi({ ...v, impronta: require('crypto').createHash('sha256').update(CHIAVE).digest('hex') }) }, async poi(p, visto) {
          await p.locator('nav.tabs a[href="#info"]').click(); await p.locator('#v-info p', { hasText: 'con i giorni che avete cambiato' }).waitFor({ state: 'attached' });   // Info si disegna un attimo dopo il tocco
          await parte(p, 'Il link'); await p.locator('#v-info .box.creatore [data-act="dettagli"]').click(); await p.locator('.sheet [data-conta="1"]').click(); const scritta = p.waitForRequest(r => r.url().includes(':commit') && r.postData().includes('/prove/')), riaperta = p.waitForEvent('load'); await p.locator('.sheet [type=submit]').click();
          const w = (await scritta).postDataJSON().writes[1]; await riaperta; await p.locator('#v-programma .acc').first().waitFor();
          if (w.updateMask.fieldPaths.join() !== 'start,voli,persone,citta,variante' || w.update.fields.start.stringValue !== v.start || await p.evaluate(() => window.TRIP.days.length) !== x.days.length + 1) visto.scritta = w;
        }
      }),
      // «Cambia i giorni» in un viaggio già creato (giorni.js). Il database qui è finto, ma tiene quello che si scrive
      ...(() => {
        const CREATI = ACCESO + ';window.CAMBIA_CREATI=true;', impronta = require('crypto').createHash('sha256').update(CHIAVE).digest('hex'), { modifiche, ...prima } = v, doc = o => ({ ...DOC, fields: campi({ ...prima, impronta, ...o }) }), bottone = p => p.locator('#v-programma [data-act="giorni"]');
        const segna = async (p, D) => { const w = p.waitForRequest(r => r.url().includes(':commit') && r.postData().includes('/prove/')), l = p.waitForEvent('load'); await p.locator('.sheet [data-cb=salva]').click(); const x = (await w).postDataJSON().writes[1]; if (x.update.fields.modifiche) D.fields.modifiche = x.update.fields.modifiche; else delete D.fields.modifiche; await l; await p.locator('#rifatto').waitFor(); return x; };
        const D1 = doc({}), notte = d => d.locator('#rifatto li').allInnerTexts();
        return [
          pagina('Un viaggio già creato: chi l\'ha creato ne cambia i giorni, lo salva per tutti e lo rimette com\'era', '?v=' + CODICE + '#creatore=' + CHIAVE, '#v-programma .acc', { database: D1, config: CREATI, async poi(p, visto) {
            const n = await p.evaluate(() => { const T = window.TRIP, i = T.days.length - 2; localStorage.setItem(`trip:${T.id}:alloggi`, JSON.stringify({ a: { id: 'a', nome: 'Casa <b>Prova', dove: T.days[i].base, da: T.days[i].d, a: T.days[i + 1].d } })); return T.days.length; }); await p.reload(); await bottone(p).click();
            const F = p.locator('.sheet'), t = s => F.locator(`[data-cb="${s}"]`); await F.locator('[data-cb=voglia][data-val=piu]').click(); await t('guarda').first().click();
            const detto = await F.locator('.prenotati').innerText(); if (!/volo di ritorno/.test(detto) || !/solo gli alloggi salvati su questo telefono/.test(detto) || !/riadatta alla data\./.test(await F.innerText())) visto.avvisi = detto; if (!/Giorno 2, \d{1,2}°? [a-z]+:|Giorno \d+, \d{1,2}°? [a-z]+:/.test(await F.locator('.giornate').innerText())) visto.date = await F.locator('.giornate').innerText(); if (!await F.locator('.vmap svg').count()) visto.cartina = true;
            await t('accetta').click(); await F.locator('.dasalvare').waitFor(); if (/undefined|NaN/.test(await F.innerText()) || await largo(p) || await F.locator('.bdy').evaluate(e => e.scrollWidth > e.clientWidth)) visto.foglio = await F.innerText(); if (await p.evaluate(() => window.TRIP.days.length) !== n || D1.fields.modifiche) visto.dasolo = true;
            await F.locator('[data-x]').click(); await p.locator('text=non sono ancora salvati').waitFor(); await bottone(p).click(); await F.locator('.dasalvare').waitFor();
            const w = await segna(p, D1); if (w.updateMask.fieldPaths.join() !== 'modifiche' || Object.keys(w.update.fields).join() !== 'modifiche') visto.scritto = w;
            if (await p.evaluate(() => window.TRIP.days.length) !== n + 1 || !/aggiornato/.test(await p.locator('#rifatto').innerText()) || !(await notte(p)).length || !await p.evaluate(() => localStorage.getItem(`trip:${window.TRIP.id}:alloggi`)?.includes('Casa <b>Prova'))) visto.salvato = await p.locator('#rifatto').innerText(); await sezioni(p, visto);
            await p.locator('nav.tabs a[href="#programma"]').click(); await bottone(p).click(); await t('era').click(); const u = await segna(p, D1); if (Object.keys(u.update.fields || {}).length || await p.evaluate(() => window.TRIP.days.length) !== n) visto.era = u;
          } }),
          pagina('Un viaggio già creato: nella lista dei posti vengono prima quelli che vanno bene anche con la sua data', '?v=' + CODICE + '#creatore=' + CHIAVE, '#v-programma .acc', { database: doc({}), config: CREATI, async poi(p, visto) {
            await bottone(p).click(); const F = p.locator('.sheet'); await F.locator('.posti > summary').click(); await F.locator('.posti .ci > .chips[data-fine]').waitFor({ state: 'attached' }); const si = await F.locator('.posti .ci > .chips button').count(), no = await F.locator('.fuori button').count(); if (!si && !no) visto.lista = true;
            if (si) { const b = F.locator('.posti .ci > .chips button').first(), n = await b.innerText(); await b.click(); await F.locator('.cambio .arriva', { hasText: n }).first().waitFor(); } if (await F.locator('.bdy').evaluate(e => e.scrollWidth > e.clientWidth)) visto.largo = true;
          } }),
          pagina('Un viaggio già creato: se il database rifiuta i giorni nuovi, lo dice e il viaggio resta', '?v=' + CODICE + '#creatore=' + CHIAVE, '#v-programma .acc', { database: doc({}), config: CREATI, async poi(p, visto) {
            const n = await p.evaluate(() => window.TRIP.days.length), F = p.locator('.sheet'); await p.context().route(u => u.href.includes(':commit'), r => r.request().postData()?.includes('/prove/') ? r.fulfill({ status: 403, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"error":{"code":403,"message":"Missing or insufficient permissions.","status":"PERMISSION_DENIED"}}' }) : r.fallback());
            await bottone(p).click(); await F.locator('[data-cb=voglia][data-val=piu]').click(); await F.locator('[data-cb=guarda]').first().click(); await F.locator('[data-cb=accetta]').click(); await F.locator('[data-cb=salva]').click(); await F.locator('[data-no]', { hasText: 'non ha accettato' }).waitFor();
            if (!await F.locator('[data-cb=salva]').isEnabled() || await p.evaluate(() => window.TRIP.days.length) !== n) visto.rifiuto = await F.innerText();
          } }),
          pagina('Un viaggio già creato: con il volo di ritorno scritto i giorni restano quanti sono', '?v=' + CODICE + '#creatore=' + CHIAVE, '#v-programma .acc', { database: doc({ voli: { rientro: C.piu(v.start, x.days.length - 1) + 'T18:00' } }), config: CREATI, async poi(p, visto) {
            await bottone(p).click(); const F = p.locator('.sheet'); await F.locator('text=Il volo di ritorno è scritto').waitFor(); if (await F.locator('[data-val=piu],[data-val=meno]').count()) visto.giorni = true;
            await F.locator('#cambia-t').fill('un giorno in più'); await F.locator('#cambia-t').press('Enter'); await F.locator('.capito', { hasText: 'Avete scritto il volo di ritorno' }).waitFor();
          } }),
          pagina('Un viaggio già creato: chi lo riceve non ne cambia i giorni, e vede quali notti sono cambiate', '?v=' + CODICE, '#v-programma .acc', { database: Object.assign(D2, doc({})), config: CREATI, async poi(p, visto) {
            if (await p.locator('[data-act="giorni"]').count()) visto.bottone = true; D2.fields = campi({ ...prima, impronta, modifiche }); await p.reload(); await p.locator('#rifatto').waitFor();
            const t = await p.locator('#rifatto').innerText(); if (!/ha cambiato alcuni giorni/.test(t) || !(await notte(p)).some(x => /^Il |^L'/.test(x))) visto.detto = t; await p.reload(); await p.locator('#rifatto').waitFor(); if (await p.locator('#rifatto').innerText() !== t) visto.dopo = await p.locator('#rifatto').innerText();
          } }),
          pagina('Un viaggio già creato: in viaggio, o con il bottone spento, i giorni non si cambiano', '?v=' + CODICE + '#creatore=' + CHIAVE, '#v-programma .acc', { database: doc({}), config: ACCESO + ';window.CAMBIA_CREATI=false;', async poi(p, visto) {
            if (await p.locator('[data-act="giorni"]').count()) visto.spento = true; await p.addInitScript(() => Object.defineProperty(window, 'CAMBIA_CREATI', { get: () => true, set() {} })); await p.clock.setFixedTime(new Date(C.piu(v.start, 1) + 'T10:00:00Z')); await p.reload(); await p.locator('#v-programma .acc').first().waitFor(); if (await p.locator('[data-act="giorni"]').count()) visto.inviaggio = true;
          } })
        ];
      })()
    ]; })(DA_CAMBIARE),
    // «Raccontaci il viaggio» (racconto.js, verifica.js). RACC: acceso, senza chiamare l'AI vera; vale anche quando in config.js sarà acceso per tutti
    ...(() => { const RACC = ';window.RACCONTA=true;window.PAROLE_AI="";', SPENTO = t => t.replace(/^window\.RACCONTA = true;$/m, 'window.RACCONTA = false;'), FINTA = `;window.RACCONTA=true;window.PAROLE_AI='${U}ai-finta';`, K2 = 'crea-viaggi:chi';
      const scrivi = async (p, f) => { await p.locator('#rc-t').fill(f); await p.locator('.racconta button').click(); await p.locator('.racconto .rcs').waitFor(); }, riga = (p, k) => p.locator(`[data-riga=${k}]`), val = (p, k) => riga(p, k).locator('.val'), tocca = (p, k, v) => p.locator(`[data-rc=${k}][data-val="${v}"]`).click(), salvate = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), k), tutto = p => p.locator('.racconto').innerText();
      const controlla = async (p, visto, che) => { for (const [k, v] of Object.entries(che)) { const n = val(p, k), t = await n.count() ? await n.innerText() : ''; if (t !== v) (visto.risposte ||= {})[k] = t || 'aperta'; } };
      const nomi = p => p.locator('.proposte').first().locator('h3').allInnerTexts().then(L => L.map(x => x.replace(/\s+/g, ' ').trim())), titoli = P => P.map(o => o.route.name);
      // Risposte con cui il mare cambia le proposte, e risposte con cui il mare non c'è: si cercano nel catalogo di oggi
      const MAX = cat.regole.matching.options_max, DES = COMBINAZIONI.map(r => ({ r, k: 'mare', prima: titoli(A.proponi(cat, r)), dopo: titoli(A.proponi(cat, { ...r, voglie: ['mare'] })) })).find(x => x.prima.length === MAX && x.prima[0] !== x.dopo[0]), MANCA = COMBINAZIONI.map(r => ({ r, P: A.proponi(cat, { ...r, voglie: ['mare'] }) })).find(({ r, P }) => P.length && A.senzaVoglia(cat, { ...r, voglie: ['mare'] }, undefined, P).some(x => !x.o));
      const ESEMPIO = 'una settimana a maggio in due, mare e paesini, senza guidare tanto, circa 900 euro'; return [
      pagina('Racconta il viaggio, spento: non si vede niente, e l\'indirizzo porta alla prima domanda', '#racconto', '.scelte', { config: SPENTO, async poi(p, visto) { if (await p.locator('#rc-t, .racconto').count()) visto.riquadro = true; if (!p.url().endsWith('#1')) visto.indirizzo = p.url(); if (/Prova accesa/.test(await p.locator('#ttl').textContent())) visto.titolo = true; } }),
      pagina('Racconta il viaggio, in prova: con ?prova si accende solo in quella pagina, e un viaggio creato non cambia', '?prova', '#rc-t', { config: SPENTO, database: DOC, async poi(p, visto) {
        await p.locator('#ttl', { hasText: 'Prova accesa' }).waitFor(); await p.goto(U + '#2'); await p.goto(U); await p.locator('#rc-t').waitFor();
        const altra = await p.context().newPage(); await altra.goto(U); await altra.locator('.scelte').waitFor(); if (await altra.locator('#rc-t').count()) visto.altra = 'si vede anche in un\'altra pagina'; await altra.close();
        await p.goto(U + '?privacy'); await p.locator('.privacy').waitFor(); if (!/racconti un viaggio con parole tue/.test(await p.locator('.privacy').innerText())) visto.privacy = 'non ne parla'; } }),
      pagina('Racconta il viaggio, spento: la privacy non ne parla', '?privacy', '.privacy', { config: SPENTO, async poi(p, visto) { const t = await p.locator('.privacy').innerText(); if (/raccont/i.test(t)) visto.privacy = t.match(/.{40}raccont.{40}/i)?.[0]; } }),
      pagina('Racconta il viaggio: la frase, il controllo, le risposte che mancano, le proposte', '', '#rc-t', { config: RACC, async poi(p, visto) {
        await p.locator('#rc-t').click(); if (!await p.locator('.racconta button').isVisible() || /intelligenza/.test(await p.locator('.racconta').innerText())) visto.riquadro = true; if (await largo(p)) visto.largoPrima = true;
        await p.keyboard.type(ESEMPIO); await p.keyboard.press('Enter'); await p.locator('.racconto .rcs').waitFor(); if (!p.url().endsWith('#racconto')) visto.indirizzo = p.url();
        await controlla(p, visto, { mese: 'Maggio', giorni: '7 giorni', persone: '2 persone', budget: '', clima: '', selvaggio: '', fatica: '' });
        const b = await riga(p, 'budget').innerText(); if (!/129 €/.test(b) || !/64 €/.test(b) || await riga(p, 'budget').locator('.forse').count() !== 2) visto.budget = b;
        const t = await tutto(p); if (!/Mare, paesini e mercati, guidare poco\s+Da «mare e paesini», «senza guidare tanto»/.test(t)) visto.voglie = t.slice(-400);
        if (await salvate(p, K) || await salvate(p, K2)) visto.salvatoPrima = true;
        // Il bottone porta alla prima che manca; il conto dei soldi si rifà quando cambiano i giorni o le persone
        const fine = p.locator('[data-rc=fine]'); await fine.click(); if (await p.evaluate(() => document.activeElement.closest('[data-riga]')?.dataset.riga) !== 'budget' || !p.url().endsWith('#racconto')) visto.manca = 'non porta al budget';
        await riga(p, 'persone').locator('[data-rc=apri]').click(); await tocca(p, 'persone', 1); await controlla(p, visto, { persone: 'Una persona', budget: 'Medio: da 80 a 150 €' });
        await riga(p, 'persone').locator('[data-rc=apri]').click(); await tocca(p, 'persone', 3); if (await val(p, 'budget').count()) visto.budgetInTre = true;
        for (const [k, v] of [['budget', 1], ['clima', 1]]) await tocca(p, k, v); for (const k of ['selvaggio', 'fatica']) { await riga(p, k).locator('[data-rc=apri]').click(); await tocca(p, k, 2); }
        if (await p.evaluate(() => document.activeElement.dataset.val) !== 'fatica') visto.fuoco = 'dopo una scelta il tasto non resta lì'; if (await fine.innerText() !== 'Vedi i viaggi') visto.bottone = await fine.innerText();
        await fine.click(); await p.locator('.risposte').waitFor(); const r = await salvate(p, K), chi = await salvate(p, K2);
        if (JSON.stringify(r) !== '{"mese":5,"giorni":7,"budget":1,"clima":1,"selvaggio":2,"fatica":2,"voglie":["mare","paesi","guida"]}' || JSON.stringify(chi) !== '{"persone":3}') visto.salvate = [r, chi];
        if (/maggio in due|paesini/.test(JSON.stringify(await p.evaluate(() => ({ ...localStorage, ...sessionStorage }))))) visto.frase = 'la frase resta sul telefono';
        await p.goBack(); await p.locator('.racconto .rcs').waitFor(); await controlla(p, visto, { fatica: 'Passeggiate facili' });
        await p.reload(); await p.locator('#rc-t').waitFor(); if (await p.locator('.racconto').count() || await p.locator('#rc-t').inputValue()) visto.ricarica = true; } }),
      pagina('Racconta il viaggio: la prima pagina chiede una cosa sola, e nel controllo quello che manca sta in cima e non scappa quando si risponde', '', '#rc-t', { config: RACC, async poi(p, visto) {
        if (await p.locator('.testa h2').innerText() !== 'Che viaggio vuoi fare?' || !/Domanda 1 di 6\s+Quando vuoi partire\?/.test(await p.locator('.foglio .prima').innerText())) visto.prima = await p.locator('main').innerText();
        const ordine = () => p.locator('.racconto [data-riga]').evaluateAll(L => L.map(r => r.dataset.riga).join()), titolo = () => p.locator('.rch').first().innerText(), fine = p.locator('[data-rc=fine]');
        await scrivi(p, 'siamo in due, una settimana a settembre, ci piace il mare e non vogliamo spendere una follia, siamo a pezzi'); const o = await ordine(); if (o !== 'budget,clima,mese,giorni,persone,selvaggio,fatica,voglie') visto.ordine = o;
        const b = await riga(p, 'budget').innerText(), t = await tutto(p); if (!/«non vogliamo spendere una follia»: quanto, più o meno\?/.test(b) || await riga(p, 'budget').locator('.forse').count() !== 2) visto.budget = b; if (!/Da «ci piace il mare»\./.test(t) || !/Non abbiamo capito: «siamo a pezzi»\. Se conta per una delle domande, scegli tu/.test(t)) visto.testo = t;
        if (await titolo() !== 'Mancano 2 risposte' || /\bsec\b/.test(await fine.getAttribute('class'))) visto.quante = await titolo();
        await tocca(p, 'budget', 0); if (await ordine() !== o || await titolo() !== 'Manca una risposta') visto.dopo = [await ordine(), await titolo()]; await tocca(p, 'clima', 2); if (await titolo() !== 'Non manca più niente' || /\bsec\b/.test(await fine.getAttribute('class')) || await riga(p, 'fatica').locator('.chips').count()) visto.basta = await titolo();
        for (const [k, v] of [['selvaggio', 2], ['fatica', 1]]) { await riga(p, k).locator('[data-rc=apri]').click(); await tocca(p, k, v); } if (await ordine() !== o || await titolo() !== 'Non manca più niente' || /\bsec\b/.test(await fine.getAttribute('class'))) visto.tutte = [await ordine(), await titolo()];
        await fine.click(); await p.locator('.risposte').waitFor(); await p.goBack(); await p.locator('.racconto .rcs').waitFor(); if (await titolo() !== 'Abbiamo capito' || await ordine() !== 'mese,giorni,persone,budget,clima,selvaggio,fatica,voglie') visto.tornando = [await ordine(), await titolo()]; } }),
      // Due risposte lasciate aperte: si vedono i primi viaggi, si dice che possono cambiare, e il viaggio che si apre ha sei risposte vere
      pagina('Racconta il viaggio: con mese, giorni, budget e clima si vedono i primi viaggi, e selvaggio e fatica si scelgono dopo', '', '#rc-t', { config: RACC, async poi(p, visto) {
        await scrivi(p, 'siamo in due, una settimana a settembre, caldo, budget medio, mare'); if (await p.locator('.rch').first().innerText() !== 'Abbiamo capito' || await p.locator('.racconto .tag').count()) visto.controllo = await tutto(p);
        await p.locator('[data-rc=fine]').click(); await p.locator('.precisa').waitFor(); const r = await salvate(p, K); if (JSON.stringify(r.libere) !== '{"selvaggio":[],"fatica":[]}') visto.salvate = r; if (await largo(p)) visto.largo = true;
        const attese = titoli(A.proponi(cat, r)); if (attese.length !== MAX || (await nomi(p)).join() !== attese.join()) visto.proposte = [await nomi(p), attese];
        const t = await p.locator('main').innerText(); if (!t.includes(MAX + ' viaggi per cominciare') || !/Sono le prime proposte\. Con altre due risposte possono cambiare\./.test(t) || /più adatto a te|vicino a quello che cerchi|di quanto hai chiesto/i.test(t.replace(/giorn[oi] in (più|meno) di quanto hai chiesto/g, '')) || await p.locator('.risposte button').count() !== 4) visto.testo = t.slice(0, 700);
        // Il cuore e il viaggio aperto non portano con sé niente di aperto
        const codice = await p.locator('.prop .cuore').first().getAttribute('data-cuore'); if (!/^[a-z0-9-]+\.9-7-1-2-[1-5]-[1-5]$/.test(codice)) visto.codice = codice;
        await p.locator('.prop .btn.wide').first().click(); await p.locator('.anteprima .foglio, #crea .giorni, #crea [data-crea], #crea .acc').first().waitFor(); if (!/#viaggio-/.test(p.url())) visto.apre = p.url(); await p.goBack(); await p.locator('.precisa').waitFor();
        await p.locator('.precisa a').nth(1).click(); await p.locator('.scelte').waitFor(); if (!p.url().endsWith('#6') || await p.locator('.scelte [aria-pressed=true]').count()) visto.domanda = 'segna una risposta mai data';
        await p.locator('.scelte [data-v="2"]').click(); await p.locator('.precisa').waitFor(); if (!/Con un'altra risposta possono cambiare/.test(await p.locator('.precisa').innerText()) || JSON.stringify((await salvate(p, K)).libere) !== '{"selvaggio":[]}') visto.una = await p.locator('.precisa').innerText();
        await p.locator('.precisa a').click(); await p.locator('[data-avanti]').click(); await p.locator('.risposte').waitFor(); if (await p.locator('.precisa').count() || 'libere' in await salvate(p, K) || !/viaggi? adatt[io] a te/.test(await p.locator('main h2').first().innerText())) visto.chiuse = await salvate(p, K); } }),
      pagina('Racconta il viaggio: quando arriva l\'AI, la domanda che si sta guardando non si sposta', '', '#rc-t', { config: FINTA, async poi(p, visto) {
        let apri; const via = new Promise(f => { apri = f; }); await p.context().route('**/ai-finta', async r => { await via; await r.fulfill({ json: { risposte: { budget: { v: 0, per: 'nemmeno una casa' } } } }); });
        await scrivi(p, 'una settimana a giugno, nemmeno una casa intorno'); await p.locator('.stato', { hasText: 'sta leggendo' }).waitFor(); const y = () => riga(p, 'clima').evaluate(e => Math.round(e.getBoundingClientRect().top)); await riga(p, 'clima').evaluate(e => scrollBy(0, e.getBoundingClientRect().top - 90));
        const prima = await y(); apri(); await val(p, 'budget').waitFor({ state: 'attached' }); if (Math.abs(await y() - prima) > 2) visto.salto = [prima, await y()]; } }),
      // I desideri (abbina.js): detti nella frase o toccati fra le proposte, si vedono e si tolgono, e restano sul telefono
      pagina('I desideri, spento: non si vedono e non contano, nemmeno se sono rimasti da una prova', '#proposte', '.risposte', { config: SPENTO, memoria: { [K]: { ...DES.r, voglie: [DES.k] } }, async poi(p, visto) { if (await p.locator('.gusti, [data-voglia]').count() || /ti piace/i.test(await p.locator('main').innerText())) visto.gusti = true; const n = await nomi(p); if (n.join() !== DES.prima.join()) visto.proposte = n; } }),
      pagina('I desideri: si toglie nel controllo, si tocca fra le proposte, le proposte cambiano e dicono perché, e si torna come prima', '#proposte', '.filtri', { config: RACC, memoria: { [K]: DES.r }, async poi(p, visto) {
        await p.locator('.filtri summary').click(); const tasto = k => p.locator(`.gusti [data-voglia=${k}]`), acceso = async k => await tasto(k).getAttribute('aria-pressed') === 'true'; if ((await nomi(p)).join() !== DES.prima.join()) visto.prima = await nomi(p);
        await tasto(DES.k).click(); if (!await acceso(DES.k) || await p.evaluate(() => document.activeElement.dataset.voglia) !== DES.k) visto.tasto = 'non resta acceso o perde il fuoco'; const dopo = await nomi(p); if (dopo.join() !== DES.dopo.join()) visto.dopo = dopo;
        if (!/con il mare/.test(await p.locator('.proposte article').first().innerText())) visto.perche = await p.locator('.proposte').innerText(); if (JSON.stringify((await salvate(p, K)).voglie) !== JSON.stringify([DES.k])) visto.salvate = await salvate(p, K); if (await largo(p)) visto.largo = true;
        await p.reload(); await p.locator('.filtri summary').click(); await p.locator('.gusti').waitFor(); if (!await acceso(DES.k)) visto.ricarica = 'il desiderio si perde';
        // Le risposte che viaggiano nei link restano sei numeri
        const link = await p.locator('.proposte a[href*="#viaggio-"], .proposte [href*="viaggio"]').first().getAttribute('href').catch(() => ''); if (/mare|voglie/.test(link)) visto.link = link;
        await tasto(DES.k).click(); if ((await nomi(p)).join() !== DES.prima.join() || 'voglie' in await salvate(p, K)) visto.tolto = [await nomi(p), await salvate(p, K)];
        await p.locator('[data-ricomincia]').click(); await scrivi(p, 'mare e natura, siamo in due'); if (await val(p, 'voglie').innerText() !== 'Mare, natura') visto.controllo = await riga(p, 'voglie').innerText(); await tocca(p, 'voglia', 'natura'); if (await val(p, 'voglie').innerText() !== 'Mare') visto.togli = await riga(p, 'voglie').innerText();
        await tocca(p, 'voglia', 'mare'); if (await val(p, 'voglie').count()) visto.nessuno = await riga(p, 'voglie').innerText(); } }),
      pagina('Un posto nominato: viene per primo, o si vede il suo viaggio più vicino con quello che cambia', '', '#rc-t', { config: RACC, async poi(p, visto) {
        await scrivi(p, '8 giorni a maggio alle Canarie con due bambini piccoli, budget medio, clima mite, un po\' selvaggio, fatica 2'); if (!/più leggeri/.test(await riga(p, 'voglie').innerText())) visto.controllo = await riga(p, 'voglie').innerText();
        await p.locator('[data-rc=fine]').click(); const A1 = p.locator('.proposte article').first(); await A1.waitFor(); const t = await A1.innerText(); if (!/Il posto che hai nominato/.test(t) || !/Canarie/.test(t) || !/Con i bambini: /.test(t)) visto.primo = t; if (await largo(p)) visto.largo = true;
        await p.goto(p.url().split('#')[0] + '#viaggio-es-bus-nord'); await p.locator('[data-bambini]').click(); const s = await p.locator('.piccini').innerText(); if (!/Bajamar/.test(s) || !/non abbiamo controllato/.test(s) || !await p.evaluate(() => document.activeElement.closest('.piccini'))) visto.piccini = s;
        await p.goto(p.url().split('#')[0] + '#proposte'); await p.locator('[data-ricomincia]').click(); await scrivi(p, 'dieci giorni in Giappone ad aprile, budget alto, clima mite, comodo, fatica 2'); await p.locator('[data-rc=fine]').click(); const N = p.locator('.nominato'); await N.waitFor(); const v = await N.innerText(); if (!/Giappone/.test(v) || !/2 giorni in meno/.test(v)) visto.vicino = v; if (await largo(p)) visto.largo2 = true;
        await N.locator('[data-cambi]').click(); await p.locator('.pday').first().waitFor(); if (!/#viaggio-jp-/.test(p.url()) || (await salvate(p, K)).giorni !== 8) visto.apre = [p.url(), await salvate(p, K)]; } }),
      // Una cosa nominata («le balene»): vengono prima i viaggi che ce l'hanno, la scheda dice dove, si toglie con un tocco, e se nessuno ce l'ha si vede il più vicino
      pagina('Una cosa nominata: prima i viaggi che ce l\'hanno, con la tappa scritta, e si toglie', '', '#rc-t', { config: RACC, async poi(p, visto) {
        await scrivi(p, 'vedere le balene, una settimana a luglio, budget medio, clima mite, un po\' selvaggio, fatica 2'); const V = riga(p, 'voglie'), t = await V.innerText(); if (!/^Balene$/m.test(t) || !/una tappa dedicata/.test(t) || !/«vedere le balene»/.test(t)) visto.controllo = t;
        await V.locator('[data-rc=cosa]').click(); if (/tappa dedicata/.test(await V.innerText()) || await V.locator('[data-rc=cosa]').getAttribute('aria-pressed') !== 'false') visto.tolta = await V.innerText(); await V.locator('[data-rc=cosa]').click();
        await p.locator('[data-rc=fine]').click(); const P1 = p.locator('.proposte article').first(); await P1.waitFor(); if (!/Balene: .*balene/.test(await P1.innerText())) visto.primo = await P1.innerText(); if (/«Animali»/.test(await p.locator('main').innerText())) visto.contraddice = true; if (!/^balene$/m.test(await p.locator('.filtri summary span').innerText())) visto.chiuso = await p.locator('.filtri summary').innerText(); if ((await salvate(p, K)).cose?.join() !== 'balene') visto.salvate = await salvate(p, K); if (await largo(p)) visto.largo = true;
        await p.locator('.filtri summary').click(); await p.locator('[data-cosa=balene]').click(); await p.locator('[data-cosa]').waitFor({ state: 'detached' }); if ((await salvate(p, K)).cose) visto.resta = await salvate(p, K); if (!await p.evaluate(() => document.activeElement.matches('.filtri summary'))) visto.fuoco = true;
        await p.locator('#rt-t').fill('mettici anche il deserto, e spostiamo a novembre'); await p.locator('.ritocca button').click(); await p.locator('.rte').waitFor(); const N = p.locator('.nominato'); await N.first().waitFor(); const n = await N.innerText(); if (await N.count() !== 1 || !/Marocco/.test(n) || !/Deserto: Dune/.test(n)) visto.deserto = n; if (/non si può chiedere/.test(await p.locator('.rte').innerText())) visto.risposta = await p.locator('.rte').innerText();
        await p.locator('.annulla button').click(); await N.waitFor({ state: 'detached' }); if ((await salvate(p, K)).cose) visto.annulla = await salvate(p, K); } }),
      ...(MANCA ? [pagina('I desideri: se nessuna proposta ce l\'ha si dice, senza promettere', '#proposte', '.filtri', { config: RACC, memoria: { [K]: { ...MANCA.r, voglie: ['mare'] } }, async poi(p, visto) { const t = await p.locator('main').innerText(); if (!/nessuno ha una giornata di mare o spiaggia\./.test(t)) visto.nessuno = t; if (!/Nessuna giornata di mare o spiaggia\./.test(await p.locator('.proposte').first().innerText())) visto.scheda = true; } })] : []),
      // «Che cosa cambieresti?» (ritocchi.js): la frase cambia i viaggi subito, dice che cosa ha capito, e si torna com'era. Dal telefono non esce niente
      pagina('Che cosa cambieresti: una frase cambia le risposte, quello che non ha capito lo dice, e si rimette com\'era', '#proposte', '.ritocca', { config: RACC, memoria: { [K]: RISPOSTE }, async poi(p, visto) {
        const fuori = []; p.on('request', q => { if (/ai-finta/.test(q.url()) || q.method() !== 'GET') fuori.push(q.url()); }); const di = async f => { await p.locator('#rt-t').fill(f); await p.locator('.ritocca button').click(); await p.locator('.rte').waitFor(); return p.locator('.rte').innerText(); }, prima = await nomi(p), uguale = async () => JSON.stringify(await salvate(p, K)) === JSON.stringify(RISPOSTE);
        let t = await di('belli, ma un po\' meno cari e con la piscina'), y = await salvate(p, K); if (y.budget !== RISPOSTE.budget - 1 || !/Budget basso/.test(t) || !/«la piscina»: questo qui non si può chiedere/.test(t)) visto.caro = [t, y]; if (await p.evaluate(() => !document.activeElement.classList.contains('rte'))) visto.fuoco = true; if (await largo(p)) visto.largo = true;
        await p.locator('.annulla button').click(); await p.locator('.rte').waitFor({ state: 'detached' }); if (!await uguale() || (await nomi(p)).join() !== prima.join()) visto.rimesse = await salvate(p, K);
        t = await di('non troppo caro'); if (!await uguale() || !/Non è cambiato niente/.test(t)) visto.forse = t; await p.locator('.rte [data-cambi]').first().click(); await p.locator('.annulla').waitFor(); if ((await salvate(p, K)).budget !== RISPOSTE.budget - 1) visto.scelto = await salvate(p, K); await p.locator('.annulla button').click(); await p.locator('.rte').waitFor({ state: 'detached' });
        t = await di('<img src=x onerror=alert(1)> che bello'); if (!await uguale() || await p.locator('.rte img').count()) visto.innocuo = t; if (fuori.length) visto.fuori = fuori; } }),
      // Quello che il telefono non capisce lo legge l'AI (finta): propone, e cambia solo chi tocca. Una risposta arrivata tardi non tocca niente
      pagina('Che cosa cambieresti, con l\'AI: propone e non cambia da sola, le due proposte si prendono una alla volta, e si torna com\'era', '#proposte', '.ritocca', { config: FINTA, memoria: { [K]: RISPOSTE }, async poi(p, visto) {
        const chiesti = []; let apri, giu = false, dai = { fatica: { v: -1, per: 'ginocchio di vetro' }, natura: { v: 1, per: 'aria buona' } }; await p.context().route('**/ai-finta', async r => { chiesti.push(r.request().postDataJSON()); if (giu) return r.fulfill({ status: 400, json: { errore: 'richiesta' } }); await new Promise(f => { apri = f; }); await r.fulfill({ json: { cambi: dai } }).catch(() => {}); });
        const di = async f => { await p.locator('#rt-t').fill(f); await p.locator('.ritocca button').click(); await p.locator('.rte').waitFor(); }, uguale = async () => JSON.stringify(await salvate(p, K)) === JSON.stringify(RISPOSTE), prima = await nomi(p), aperta = async () => { while (!apri) await p.waitForTimeout(20); const f = apri; apri = null; f(); };
        await di('mia madre ha il ginocchio di vetro e le serve aria buona'); if (!/Leggiamo meglio/.test(await p.locator('.rte').innerText())) visto.aspetta = await p.locator('.rte').innerText(); await aperta(); await p.locator('[data-offerta]').first().waitFor();
        if (await p.locator('[data-offerta]').count() !== 2 || !await uguale() || !/Non è cambiato ancora niente/.test(await p.locator('.rte').innerText())) visto.offerte = [await p.locator('.rte').innerText(), await salvate(p, K)]; if (await largo(p)) visto.largo = true; if (Object.keys(chiesti[0]).sort().join() !== 'frase,mancano,tipo') visto.chiesto = chiesti[0];
        await p.locator('[data-offerta]').first().click(); let y = await salvate(p, K); if (y.fatica !== RISPOSTE.fatica - 1 || y.voglie || await p.locator('[data-offerta]').count() !== 1) visto.una = y; if (await p.evaluate(() => !document.activeElement.classList.contains('rte'))) visto.fuoco = true;
        await p.locator('[data-offerta]').click(); y = await salvate(p, K); if (y.fatica !== RISPOSTE.fatica - 1 || y.voglie?.join() !== 'natura' || await p.locator('[data-offerta]').count() || /Non abbiamo capito/.test(await p.locator('.rte').innerText())) visto.due = [y, await p.locator('.rte').innerText()];
        await p.locator('.annulla button').click(); await p.locator('.rte').waitFor({ state: 'detached' }); if (!await uguale() || (await nomi(p)).join() !== prima.join()) visto.rimesse = await salvate(p, K);
        await di('mia madre ha il ginocchio di vetro'); await di('meno caro'); await aperta(); await p.waitForTimeout(200); if (await p.locator('[data-offerta]').count() || (await salvate(p, K)).budget !== RISPOSTE.budget - 1) visto.tardi = await p.locator('.rte').innerText(); await p.locator('.annulla button').click();
        giu = true; await di('mia madre ha il ginocchio di vetro'); await p.getByText('Non abbiamo capito').waitFor(); if (!await uguale()) visto.giu = await salvate(p, K);
        giu = false; dai = {}; await di('mia madre ha il ginocchio di vetro'); await aperta(); await p.getByText('Non abbiamo capito').waitFor(); if (!await uguale() || await p.locator('[data-offerta]').count()) visto.niente = true; if (chiesti.length !== 4) visto.quante = chiesti; } }),
      pagina('Che cosa cambieresti: un posto lasciato fuori non esce più, resta scritto e si rimette; nei link non c\'è', '#proposte', '.ritocca', { config: RACC, memoria: { [K]: RISPOSTE }, async poi(p, visto) {
        const di = async f => { await p.locator('#rt-t').fill(f); await p.locator('#rt-t').press('Enter'); await p.locator('.rte').waitFor(); }, link = () => p.locator('.proposte a[href*="#viaggio-"]').evaluateAll(L => [...new Set(L.map(a => a.getAttribute('href').slice(9)))]), prima = await link(), cat = await p.evaluate(() => fetch('catalogo/sommario.json').then(x => x.json())), D = cat.destinazioni.find(D => D.routes.some(x => x.id === prima[0])), suoi = D.routes.map(x => x.id);
        await di('niente ' + D.dest.name.split(/[:,]/)[0]); let y = await salvate(p, K), ora = await link(); if (!y.via?.includes(D.id) || ora.some(id => suoi.includes(id))) visto.fuori = [y, ora]; await p.reload(); await p.locator('.fuori').waitFor(); if ((await link()).join() !== ora.join()) visto.riaperta = await link();
        if (/via|\*/.test(await p.locator('.proposte [data-cuore]').first().getAttribute('data-cuore').then(c => c.replace(/^[^.]+/, '')))) visto.codice = true;
        await di('fammene vedere altri'); y = await salvate(p, K); if (!ora.every(id => y.via.includes(id)) || (await link()).some(id => ora.includes(id))) visto.altri = [y, await link()];
        while (await p.locator('[data-rimetti]').count()) await p.locator('[data-rimetti]').first().click(); if ('via' in await salvate(p, K) || (await link()).join() !== prima.join()) visto.rimessi = [await salvate(p, K), await link()];
        // Il riquadro sta sotto i viaggi; che cosa è cambiato si legge sopra, quello che non ha cambiato niente resta accanto al riquadro
        const alto = s => p.locator(s).first().evaluate(e => e.getBoundingClientRect().top), sotto = async () => await alto('.ritocca') > await p.locator('.proposte').first().evaluate(e => e.getBoundingClientRect().bottom); if (!await sotto()) visto.sotto = 'il riquadro non è sotto i viaggi';
        await di('meno caro'); if (await alto('.rte') > await alto('.proposte') || !await p.locator('.rte').evaluate(e => { const q = e.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; })) visto.sopra = true; await p.locator('.annulla button').click(); await p.locator('.rte').waitFor({ state: 'detached' });
        await di('non troppo caro'); if (await alto('.rte') < await alto('.ritocca')) visto.accanto = true; } }),
      pagina('I desideri più precisi: si toccano, la scheda dice perché, e nel confronto c\'è la loro riga', '#proposte', '.filtri', { config: RACC, memoria: { [K]: RISPOSTE }, async poi(p, visto) {
        await p.locator('.filtri summary').click(); const T = p.locator('.gusti [data-voglia]'); if ((await T.evaluateAll(L => L.map(b => b.dataset.voglia))).join() !== Object.keys(A.VOGLIE).join()) visto.tasti = await T.allInnerTexts(); if (await largo(p)) visto.largo = true;
        for (const k of ['monti', 'acqua', 'animali', 'barca', 'paesi', 'antico', 'musei', 'terme', 'alberghi', 'volo', 'auto']) {
          const letto = k === 'alberghi', suo = { alberghi: /Si cambia albergo \d+ volte in/, volo: /Il volo è più lungo: da Roma almeno|Almeno \d+ ore di volo/, auto: null }[k];
          await p.locator(`.gusti [data-voglia=${k}]`).click(); const P = A.proponi(cat, { ...RISPOSTE, voglie: [k] }), t = await p.locator('.proposte').first().innerText(); if ((await nomi(p)).join() !== titoli(P).join()) (visto.nomi ||= {})[k] = await nomi(p); if (suo !== null && P.some(o => !A.voglia(o, k).ha) !== (suo ? suo.test(t) : t.includes(`Nessuna tappa dedicata per «${A.VOGLIE[k]}»`)) || /undefined/.test(await p.locator('main').innerText())) (visto.detto ||= {})[k] = t.slice(0, 500);
          await p.locator('.confronto summary').click(); if (k === 'volo') { if (!await p.locator('.cf tbody', { hasText: 'Volo da Roma' }).count()) (visto.righe ||= {})[k] = true; await p.locator(`.gusti [data-voglia=${k}]`).click(); continue; } const n = P.map(o => A.voglia(o, k)[letto ? 'cambi' : 'giorni']); if (new Set(n).size > 1 && (await p.locator('.cf tbody', { hasText: letto ? 'Cambi d\'albergo' : k === 'auto' ? 'Giorni in auto' : A.VOGLIE[k] }).locator('td').allInnerTexts()).map(x => parseInt(x) || 0).join() !== n.join()) (visto.righe ||= {})[k] = n; await p.locator(`.gusti [data-voglia=${k}]`).click();
        } } }),
      pagina('Confronto: i viaggi uno accanto all\'altro, con gli stessi numeri delle schede', '#proposte', '.confronto', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
        await p.locator('.confronto summary').click(); const n = await p.locator('.proposte').first().locator('.prop').count(), T = await p.locator('.confronto').innerText(), riga = async t => p.locator('.cf tbody', { hasText: t }).locator('td').allInnerTexts(), schede = await p.locator('.proposte').first().locator('.prop').evaluateAll(L => L.map(x => ({ id: x.querySelector('.pfoto').hash, costo: x.querySelector('.fatti4')?.innerText.match(/~[\d.]+\s€/)?.[0] })));
        if ((await p.locator('.cf thead a').evaluateAll(L => L.map(a => a.hash))).join() !== schede.map(x => x.id).join()) visto.nomi = schede; const costi = await riga('In tutto, a persona'); if (!costi.length || costi.some((c, i) => c.replace(' *', '') !== (schede[i].costo || 'da verificare'))) visto.costi = [costi, schede];
        if (await p.locator('.cf td').count() % n || /undefined|NaN|null/.test(T) || !/senza il volo/.test(T)) visto.testo = T; if (await largo(p)) visto.largo = true; await p.locator('.cf thead a').first().click(); await p.locator('.dayx, [data-parti]').first().waitFor(); if (!p.url().includes('#viaggio-')) visto.link = p.url(); } }),
      pagina('Racconta il viaggio: un posto che non si vuole resta fuori dalle proposte', '', '#rc-t', { config: RACC, async poi(p, visto) {
        await scrivi(p, '9 giorni a settembre, budget medio, clima mite, tranne la Slovenia'); const t = await tutto(p); if (!/«Slovenia»: lo lasciamo fuori/.test(t)) visto.testo = t.slice(0, 700); await p.locator('[data-rc=fine]').click(); await p.locator('.fuori').waitFor(); if ((await salvate(p, K)).via?.join() !== 'slovenia') visto.via = await salvate(p, K); } }),
      pagina('Racconta il viaggio: una meta che c\'è si apre, una che non c\'è si dice', '', '#rc-t', { config: RACC, async poi(p, visto) {
        await scrivi(p, 'Creta a maggio o la Sardegna, 8 giorni, con un hotel con piscina, partiamo da Bologna, niente macchina'); let t = await tutto(p); if (!/«Sardegna» non c'è ancora/.test(t) || !/«un hotel», «piscina»: questo non si può ancora chiedere/.test(t)) visto.testo = t.slice(0, 500);
        await controlla(p, visto, { citta: 'Bologna', senza: 'Solo viaggi senza auto' }); await tocca(p, 'togli', 'senza'); if (await riga(p, 'senza').count()) visto.togli = true;
        await tocca(p, 'meta', 'creta'); await p.locator('.proposte').waitFor(); if (!p.url().endsWith('#mete-creta')) visto.meta = p.url(); if (await salvate(p, K)) visto.salvato = true;
        await p.goto(U + '#1'); await scrivi(p, 'Cappadocia'); if (!/«Cappadocia» non c'è ancora[\s\S]*Dello stesso Paese abbiamo/.test(t = await tutto(p))) visto.paese = t.slice(0, 300); } }),
      pagina('Racconta il viaggio: a chi parla di sedia a rotelle si dice che "Per tutti" non vuol dire adatto; a chi parla di passeggino no', '#1', '.scelte', { config: RACC, async poi(p, visto) {
        const PERTUTTI = '"Per tutti" vuol dire che si cammina poco, non che il viaggio sia adatto a una sedia a rotelle: non lo abbiamo verificato.', dice = async () => (await p.locator('.rcr').innerText());
        await scrivi(p, 'mio figlio è in sedia a rotelle, 6 giorni a maggio'); let t = await dice(); if (!t.includes(PERTUTTI) || !t.includes('non sappiamo ancora quali tappe siano accessibili')) visto.rotelle = t;
        await p.locator('.su a').click(); await scrivi(p, 'abbiamo il passeggino, 6 giorni a maggio'); t = await dice(); if (t.includes('"Per tutti"') || !t.includes('non sappiamo ancora quali tappe siano accessibili')) visto.passeggino = t; } }),
      pagina('Racconta il viaggio: chi ha già delle risposte non trova il riquadro se cambia solo il mese, ma da capo sì; e un secondo racconto si può annullare', '#1', '.scelte', { config: RACC, memoria: { [K]: RISPOSTE }, async poi(p, visto) {
        if (await p.locator('#rc-t').count()) visto.riquadro = true; await p.goto(U + '#proposte'); await p.locator('[data-ricomincia]').click();
        await scrivi(p, '8 giorni a giugno, caldo, budget medio, un po\' selvaggio e un po\' comodo, fatica 3'); await p.locator('[data-rc=fine]').click(); await p.locator('.risposte').waitFor(); if (JSON.stringify(Object.entries(await salvate(p, K)).sort()) !== JSON.stringify(Object.entries(RISPOSTE).sort())) visto.salvate = await salvate(p, K);
        if (await p.locator('.annulla').count()) visto.annulla = 'non c\'era niente da annullare'; await p.goBack(); await riga(p, 'mese').locator('[data-rc=apri]').click(); await tocca(p, 'mese', 5); await p.locator('[data-rc=fine]').click(); await p.locator('.annulla button').click(); await p.locator('.annulla').waitFor({ state: 'detached' }); if ((await salvate(p, K)).mese !== 6) visto.rimesse = await salvate(p, K); } }),
      pagina('Racconta il viaggio, spento: chi ha già le sei risposte non vede la strada, e l\'indirizzo porta alle proposte', '#racconta', '.risposte', { config: SPENTO, memoria: { [K]: RISPOSTE }, async poi(p, visto) { if (await p.locator('.rc-via, #rc-t, .gusti').count()) visto.strada = true; if (!p.url().endsWith('#proposte')) visto.indirizzo = p.url(); } }),
      pagina('Racconta il viaggio: chi ha già le sei risposte ci arriva dalle proposte, e le sue restano finché non conferma', '#proposte', '.rc-via a', { config: RACC, memoria: { [K]: { ...RISPOSTE, senza: true }, [K2]: { persone: 2 } }, async poi(p, visto) {
        const prima = JSON.stringify(await salvate(p, K)), uguali = async dove => { if (JSON.stringify(await salvate(p, K)) !== prima || JSON.stringify(await salvate(p, K2)) !== '{"persone":2}') (visto.perse ||= []).push(dove); };
        await p.locator('.rc-via a').click(); await p.locator('#rc-t').waitFor(); const t = await p.locator('main').innerText(); if (!/Adesso cerchi: Giugno, 8 giorni, budget medio, caldo, un po' e un po', fatica 3 su 5, senza auto\./.test(t) || /Oppure rispondi/.test(t)) visto.pagina = t; if (await largo(p)) visto.largo = true;
        await scrivi(p, 'siamo in 4, 9 giorni a settembre, fresco, spendere poco, mare'); await uguali('dopo aver letto'); if (await p.locator('.su a').getAttribute('href') !== '#racconta') visto.cambia = await p.locator('.su a').getAttribute('href');
        await p.locator('.racconto a[href="#proposte"]').click(); await p.locator('.risposte').waitFor(); await uguali('tornando alle proposte'); if (await p.locator('.annulla').count()) visto.annulla = true;
        await p.goBack(); await p.locator('.su a').click(); if (await p.locator('#rc-t').inputValue() !== 'siamo in 4, 9 giorni a settembre, fresco, spendere poco, mare') visto.frase = 'sparita'; await p.locator('.racconta button').click(); await p.locator('.racconto .rcs').waitFor();
        await tocca(p, 'clima', 1); for (const [k, v] of [['selvaggio', 3], ['fatica', 2]]) { await riga(p, k).locator('[data-rc=apri]').click(); await tocca(p, k, v); } await uguali('scegliendo'); await p.locator('[data-rc=fine]').click(); await p.locator('.risposte').waitFor();
        if (JSON.stringify(await salvate(p, K)) !== '{"mese":9,"giorni":9,"budget":0,"clima":1,"selvaggio":3,"fatica":2,"voglie":["mare"]}' || (await salvate(p, K2)).persone !== 4) visto.nuove = [await salvate(p, K), await salvate(p, K2)];
        await p.locator('.annulla button').click(); await p.locator('.annulla').waitFor({ state: 'detached' }); await uguali('rimettendole'); await p.goto(U + '#racconto'); await p.reload(); await p.locator('#rc-t').waitFor(); if (!p.url().endsWith('#racconta')) visto.ricarica = p.url(); await uguali('ricaricando'); } }),
      pagina('Racconta il viaggio, con l\'AI: parte solo il pezzo non capito, entra solo quello che è negli elenchi, e chi ha già scelto vince', '', '#rc-t', { config: FINTA, async poi(p, visto) {
        const chiesti = []; let apri, giu = false; await p.context().route('**/ai-finta', async r => { chiesti.push(r.request().postDataJSON()); if (giu) return r.fulfill({ status: 400, json: { errore: 'richiesta' } }); await new Promise(f => { apri = f; }); await r.fulfill({ json: { risposte: { fatica: { v: 1, per: 'siamo a pezzi' }, clima: { v: 0, per: 'siamo a pezzi' }, selvaggio: { v: 9, per: 'siamo a pezzi' }, mese: { v: 1, per: 'siamo a pezzi' }, budget: { v: 2, per: 'siamo ricchi' } }, posti: ['Bali'] } }); });
        const nota = p.locator('#rc-n'); if (await nota.isVisible()) visto.nota = 'si vede prima di toccare il riquadro'; await p.locator('#rc-t').click();
        if (await p.locator('.racconta button').innerText() !== 'Pianifica' || !await nota.isVisible() || !/lo legge un'intelligenza artificiale: non scrivere nomi/.test(await nota.innerText())) visto.riquadro = await p.locator('.racconta').innerText();
        await p.locator('#rc-t').fill('x'.repeat(650)); if (await p.locator('[data-restano]').innerText() !== 'Puoi scrivere ancora 50 caratteri.') visto.restano = await p.locator('.racconta').innerText(); await p.locator('#rc-t').fill('');
        await scrivi(p, 'Siamo io e Giulia Bianchi, siamo a pezzi, una settimana a giugno da Milano'); await p.locator('.stato', { hasText: 'sta leggendo' }).waitFor(); await controlla(p, visto, { mese: 'Giugno', giorni: '7 giorni', clima: '' }); await tocca(p, 'clima', 2); apri();
        await val(p, 'fatica').waitFor(); await controlla(p, visto, { mese: 'Giugno', clima: 'Caldo', fatica: 'Per tutti', selvaggio: '', budget: '' }); if (!/Letto dall'intelligenza artificiale in «siamo a pezzi»\. Controlla/.test(await riga(p, 'fatica').innerText())) visto.scritta = await riga(p, 'fatica').innerText(); if (await p.locator('.stato').isVisible() || /Bali/.test(await tutto(p))) visto.dopo = true;
        if (chiesti.length !== 1 || /giulia|bianchi|milano|giugno/i.test(JSON.stringify(chiesti)) || Object.keys(chiesti[0]).join() !== 'tipo,frase,mancano') visto.parte = chiesti;
        // Il servizio che non conosce ancora la domanda, o che ha finito le sue: si va avanti da soli. Senza rete non si chiede nemmeno
        giu = true; await p.goto(U + '#1'); await scrivi(p, 'siamo a pezzi, 9 giorni'); await p.locator('.stato', { hasText: 'non risponde' }).waitFor(); await controlla(p, visto, { giorni: '9 giorni', fatica: '' });
        await p.goto(U + '#1'); await p.context().setOffline(true); const n = chiesti.length; await scrivi(p, 'siamo a pezzi, 10 giorni'); await p.locator('.stato', { hasText: 'senza rete' }).waitFor(); await controlla(p, visto, { giorni: '10 giorni' }); if (chiesti.length !== n) visto.senzaRete = 'ha chiesto lo stesso';
        for (const [k, v] of [['mese', 5], ['budget', 1], ['clima', 2]]) await tocca(p, k, v); await p.locator('[data-rc=fine]').click(); await p.locator('.risposte').waitFor(); await p.context().setOffline(false); } }),
      pagina('Racconta il viaggio: una frase con dentro del codice resta una frase, e su un telefono stretto non esce dai bordi', '', '#rc-t', { config: RACC, altro: { viewport: { width: 320, height: 640 }, colorScheme: 'dark' }, async poi(p, visto) {
        await scrivi(p, '<img src=x onerror="window.male=1"> <b>ciao</b> ' + 'parolalunghissima'.repeat(9) + ' in estate, 3 giorni, lusso ma economico, 500 euro'); await p.waitForTimeout(200); if (await p.evaluate(() => window.male || document.querySelector('.racconto img, .rcf b'))) visto.codice = true;
        const t = await tutto(p); for (const s of ['«in estate»: quale mese?', '«3 giorni»: qui i viaggi vanno da 4 a 14 giorni', 'non vanno d\'accordo']) if (!t.includes(s)) (visto.motivi ||= []).push(s);
        for (const m of [6, 7, 8]) if (!await p.locator(`[data-rc=mese][data-val="${m}"].forse`).count()) visto.estate = m; } }),
      pagina('Racconta il viaggio, dal computer: la frase da cui non esce niente', '', '#rc-t', { config: RACC, altro: COMPUTER, async poi(p, visto) { await scrivi(p, 'Qualcosa di bello'); const t = await tutto(p); if (!/non abbiamo ricavato risposte/.test(t) || !/Non abbiamo capito: «Qualcosa di bello»/.test(t) || !/Rispondi alle 4 che mancano/.test(t)) visto.testo = t.slice(0, 300); await p.goBack(); if (await p.locator('#rc-t').inputValue() !== 'Qualcosa di bello') visto.frase = 'sparita'; } })
    ]; })(),
    pagina('Viaggio d\'esempio', '?t=albania-sud', '#v-programma .acc', { poi: sezioni }),
    // Info è lunga: in cima un pulsante per ogni parte, che ci porta (e apre le liste, chiuse durante il viaggio); "Info" toccato di nuovo torna in cima
    ...[['prima', '2027-02-01T10:00:00Z'], ['in viaggio', '2027-07-06T10:00:00Z']].map(([quando, ora]) => pagina('L\'indice di Info, ' + quando, '?privacy', 'main h2', { async poi(p, visto) {
      await p.clock.setFixedTime(new Date(ora)); await p.goto(U + '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#info'); await p.locator('#v-info.on .indice').waitFor(); const B = p.locator('.indice button'), n = await B.count(), titoli = await p.locator('#v-info h2[data-s]').count(); if (n < 8 || n !== titoli) visto.voci = [n, titoli];
      for (let i = 0; i < n; i++) { const v = await B.nth(i).innerText(); await B.nth(i).click(); await p.waitForTimeout(60); const [s, y, vede] = await p.evaluate(() => { const e = document.activeElement; return [e.dataset.s, Math.round(e.getBoundingClientRect().top - document.querySelector('.indice').getBoundingClientRect().bottom), !!e.getClientRects().length]; }), fondo = await p.evaluate(() => innerHeight + scrollY >= document.body.scrollHeight - 2); if (s !== v || !vede || !fondo && (y < 0 || y > 30)) visto[v] = [s, y, vede]; }
      await p.locator('nav.tabs a[href="#info"]').click(); await p.waitForTimeout(80); if (await p.evaluate(() => scrollY)) visto.cima = 'non torna in cima';
    } })),
    // Il totale sulla proposta è quello dell'anteprima, e i due punti che parlano di ingressi dicono lo stesso
    pagina('I prezzi: la proposta e l\'anteprima', '#mete-islanda', '.via-di .fatti4', { memoria: { 'crea-viaggi:chi': { persone: 2 } }, async poi(p, visto) {
      const s = p.locator('.prop', { has: p.locator('a[href="#scheda-is-ring-road"]') }), t = (await s.innerText()).match(/~([\d.]+) € a testa\s+in due, senza il volo/)?.[1]; await s.locator('h3 a').click(); await p.locator('#conto summary').click(); await p.locator('[data-parti] dl.costo').waitFor(); const x = await p.locator('main').innerText(), d = x.match(/In tutto circa ([\d.]+) € a testa/)?.[1];
      const [, a, b] = x.match(/con prezzo noto: circa (\d+) € a persona in tutto, (\d+) € se fate anche le facoltative/) || [], f = x.match(/facoltative sono già nel conto, circa (\d+) €/)?.[1]; if (!t || t !== d || !f || Math.abs(b - a - f) > 1) visto.prezzi = { t, d, a, b, f };
    } }),
    // In quanti si è: accanto al prezzo in alto e nel modulo in fondo c'è lo stesso numero con lo stesso conto, da qualunque parte si tocchi, e resta la volta dopo
    pagina('In quanti siete: in alto e nel modulo sempre lo stesso conto', '#scheda-is-ring-road', '.gente', { async poi(p, visto) {
      const uguali = async (dove, n) => { const [alto, testa, sotto, modulo] = await p.evaluate(() => [document.querySelector('.gente').innerText, document.querySelector('.fatti4 li').innerText, document.querySelector('#quanti').textContent, document.querySelector('#conto').innerText]), t = modulo.match(/In tutto circa ([\d.]+) €(?: a testa, ([\d.]+) €)?/) || [];
        if (parseInt(sotto) !== n || !alto.includes(n === 1 ? 'Una persona sola' : `Per ${n}: circa ${t[2]} €`) || !testa.includes(`~${t[1]} €`) || (await p.evaluate(() => JSON.parse(localStorage.getItem('crea-viaggi:chi')).persone)) !== n) (visto.diversi ||= []).push([dove, alto, testa, sotto, modulo.slice(0, 120)]); };
      await uguali('aperta', 2); const piu = p.locator('[data-gente="1"]'), meno = p.locator('[data-gente="-1"]'); await piu.click(); await piu.click(); await uguali('in alto', 4); if (!await piu.evaluate(b => b === document.activeElement) || await p.evaluate(() => scrollY)) visto.fuoco = 'perso, o la pagina è saltata';
      await p.locator('[data-parti] [data-conta="1"]').click(); await uguali('nel modulo', 5); await p.reload(); await p.locator('.gente').waitFor(); await uguali('riaperta', 5);
      for (let i = 0; i < 4; i++) await meno.click(); await uguali('da soli', 1); if (await meno.isEnabled()) visto.zero = 'si può scendere sotto uno';
      if (await p.evaluate(() => document.querySelector('[data-manda]').getBoundingClientRect().top > document.querySelector('.racconto').getBoundingClientRect().top)) visto.manda = 'si trova solo dopo la descrizione';
    } }),
    // La tastiera non si perde mai: un pulsante che si spegne passa il fuoco al vicino, e tornando da un viaggio si è sul suo link. Chi ascolta sente com'è cambiato l'elenco
    pagina('Tastiera: in quanti siete, fino a uno', '#scheda-is-ring-road', '.gente', { async poi(p, visto) {
      await p.locator('[data-gente="-1"]').focus(); await p.keyboard.press('Enter'); await p.locator('.gente b', { hasText: 'Una persona sola' }).waitFor();
      if (!await p.evaluate(() => document.activeElement.matches('[data-gente="1"]'))) visto.fuoco = await p.evaluate(() => document.activeElement.outerHTML.slice(0, 80));
    } }),
    pagina('Tastiera: indietro da un viaggio si è sul suo link', '#proposte', '.prop', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const link = p.locator('.prop .btn[href^="#viaggio-"]').last(), h = await link.getAttribute('href'); await link.focus(); await p.keyboard.press('Enter'); await p.locator('.giorni').waitFor();
      await p.goBack(); await p.locator('.proposte').waitFor(); const x = await p.evaluate(() => { const e = document.activeElement, b = e.getBoundingClientRect(); return [e.getAttribute('href'), b.bottom > 0 && b.top < innerHeight]; }); if (x[0] !== h || !x[1]) visto.fuoco = x;
      const foto = await p.locator('.proposte .pfoto img').evaluateAll(L => L.map(i => [i.loading, i.fetchPriority])); if (foto[0][0] === 'lazy' || foto[0][1] !== 'high' || foto.slice(1).some(f => f[0] !== 'lazy')) visto.foto = foto;   // la prima foto subito, le altre quando servono
    } }),
    pagina('Per chi ascolta: cambiato un filtro si sente quanti viaggi sono', '#proposte', '[data-senza]', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      await p.locator('[data-senza]').click(); await p.waitForTimeout(400); const [detto, titolo] = await p.evaluate(() => [document.querySelector('.sr[role=status]')?.textContent, document.querySelector('#crea h2').textContent]); if (!detto?.startsWith(titolo)) visto.detto = [detto, titolo];
    } }),
    // Il contorno della tastiera si vede davvero, sopra la foto: si guardano i punti della schermata
    pagina('Scopri con la tastiera: il contorno sta sopra la foto', '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#scopri', '.sc img', { async poi(p, visto) {
      await p.keyboard.press('Tab'); await p.locator('.sc button').first().focus(); await p.waitForTimeout(300); const b = await p.locator('.sc').first().boundingBox(), png = await p.screenshot({ clip: { x: b.x + 40, y: b.y, width: 1, height: 2 } });
      const [r, g, bl] = await p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas').getContext('2d'); c.drawImage(i, 0, 0); return [...c.getImageData(0, 1, 1, 1).data]; }, 'data:image/png;base64,' + png.toString('base64')); if (Math.abs(r - 228) + Math.abs(g - 104) + Math.abs(bl - 43) > 30) visto.contorno = [r, g, bl];
    } }),
    // Sul computer la foto ha la mappa del suo viaggio, con la terra e i nomi, che non tocca il titolo. Sul telefono non c'è, e la terra non si scarica
    pagina('La mappa del viaggio sulla prima foto', '', '.testa .dove span', { async poi(p, visto) {
      const terre = []; p.on('request', q => { if (/mappa\.js/.test(q.url())) terre.push(q.url()); }); await p.waitForTimeout(300); if (await p.locator('.scena .traccia svg').count() || terre.length) visto.telefono = terre;
      for (const [w, h] of [[900, 640], [1440, 700], [1900, 930]]) {
        await p.setViewportSize({ width: w, height: h }); await p.reload(); await p.locator('.scena .traccia .land').waitFor({ state: 'attached' });
        const x = await p.evaluate(() => { const S = document.querySelector('.scena .traccia'), a = S.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(document.querySelector('.testa h2')); const tocca = b => b.right > a.left && b.left < a.right && b.bottom > a.top && b.top < a.bottom; return { nomi: S.querySelectorAll('text').length, posti: S.querySelectorAll('circle[fill="#fff"]').length, sopra: [...r.getClientRects(), document.querySelector('.testa .dove').getBoundingClientRect()].some(tocca), alta: Math.round(a.height / innerHeight * 100), mappa: 'MAPDATA' in window }; });
        if (!x.nomi || x.sopra || x.alta > 41 || x.mappa) visto[w] = x;
      }
    } }),
    pagina('Nelle proposte e nelle mete niente puntini uniti', '#proposte', '.prop', { memoria: { [K]: RISPOSTE }, async poi(p, visto) { if (await p.locator('.strada').count() || !await p.locator('.percorso b').count()) visto.puntini = true; } }),
    // Niente si sposta quando la pagina prende il posto di «Caricamento…»
    pagina('La pagina di un viaggio si apre senza salti', '#scheda-is-ring-road', '.giorni', { async poi(p, visto) {
      if (SAFARI) return; const s = await p.evaluate(() => new Promise(ok => { new PerformanceObserver(l => ok(l.getEntries().filter(e => e.sources.some(x => x.node?.tagName === 'MAIN')).map(e => e.value))).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => ok([]), 400); })); if (s.length) visto.salti = s;
    } }),
    // Il testo al 200%, scelto nel browser: serve un browser tutto suo. Niente esce dai lati, e nessun nome sopra una foto è tagliato
    async () => {
      const nome = 'Testo al 200%: niente esce e niente è tagliato'; if (SAFARI || process.argv[2] && !nome.includes(process.argv[2])) return;
      const b = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--blink-settings=defaultFontSize=32'] }), visto = {};
      try {
        for (const [u, aspetta, nomi] of [['#1', '.testa', '.testa .dove'], ['#proposte', '.prop', '.corta .ptx'], ['#scheda-is-ring-road', '.giorni', '.ptx'], ['#mete', '.tessera', '.tessera>span'], ['?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#scopri', '.sc', '.sc h4'], ['?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#info', '.voceinfo', 'nessuno'], ['?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#programma', '#acc .acc', 'nessuno'], ['?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#mappa', '#mchips button', 'nessuno'], ['?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#giochi', '.gcard', 'nessuno']]) {
          const c = await b.newContext({ viewport: { width: 320, height: 844 }, locale: 'it-IT', reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await c.newPage(); await p.addInitScript(([k, r]) => localStorage.setItem(k, r), [K, JSON.stringify(RISPOSTE)]);
          await p.goto(U + u); await p.locator(aspetta).first().waitFor(); await p.waitForTimeout(400); if (await largo(p)) (visto.largo ||= []).push(u); await apriTutto(p); await p.waitForTimeout(150); if (await largo(p)) (visto.largo ||= []).push(u + ' aperta');
          const no = await p.evaluate(s => [...document.querySelectorAll(s)].filter(e => { const q = e.closest('.sc,.pfoto,.tessera'), a = e.getBoundingClientRect(), z = q?.getBoundingClientRect(), t = document.querySelector('.testa .scritta')?.getBoundingClientRect(); return e.checkVisibility() && (q ? a.top < z.top - 1 || a.bottom > z.bottom + 1 : a.bottom > t.top); }).map(e => e.textContent.trim().slice(0, 40)), nomi); if (no.length) (visto.tagliati ||= []).push([u, no]);
          await c.close();
        }
      } catch (e) { visto.manca = e.message.split('\n')[0]; }
      await b.close(); prova(nome, !Object.keys(visto).length, visto);
    },
    // Il link porta in quanti si è. Chi lo apre vede lo stesso totale, e se aveva già le sue risposte rimette anche il suo numero
    pagina('In quanti siete: il link lo dice a chi viene con te', '#scheda-is-ring-road', '.gente', { async poi(p, visto) {
      await p.evaluate(() => { navigator.share = async x => { window.mandato = x.url; }; }); const manda = async () => { await p.locator('[data-manda]').first().click(); await p.waitForFunction(() => window.mandato); return p.evaluate(() => { const u = window.mandato; window.mandato = ''; return u; }); };
      const due = await manda(); if (!/\.p2$/.test(due)) visto.due = due;
      await p.locator('[data-gente="1"]').click(); await p.locator('[data-gente="1"]').click(); const suo = await manda(), alto = await p.locator('.gente b').innerText(); if (!/\.p4$/.test(suo) || suo.includes('..')) visto.link = suo;
      const apri = async (u, memoria) => { const q = await p.context().browser().newPage(); q.setDefaultTimeout(10000); await q.goto(U + '?privacy'); await q.evaluate(m => { for (const k in m) localStorage.setItem(k, JSON.stringify(m[k])); }, memoria); await q.goto(u); await q.locator('.gente').waitFor(); return q; }, letto = q => q.locator('.gente b').innerText();
      const nuovo = await apri(suo, {}); if (await letto(nuovo) !== alto || !/budget e numero di persone sono quelli/.test(await nuovo.locator('.presenta .nota').innerText())) visto.nuovo = [alto, await letto(nuovo), await nuovo.locator('.presenta').innerText()]; await nuovo.reload(); await nuovo.locator('.gente').waitFor(); if (await letto(nuovo) !== alto) visto.riaperto = await letto(nuovo); await nuovo.close();
      const mio = await apri(suo, { [K]: RISPOSTE, 'crea-viaggi:chi': { persone: 3 } }); if (await letto(mio) !== alto) visto.mio = await letto(mio);
      await mio.locator('.indietro').click(); await mio.locator('[data-prima]').first().click(); await mio.locator('.prop').first().waitFor(); if (await mio.evaluate(() => JSON.parse(localStorage.getItem('crea-viaggi:chi')).persone) !== 3) visto.rimesso = 'il suo numero non torna'; await mio.close();
      for (const n of ['p0', 'p99', 'p4x']) { const q = await apri(suo.replace(/p4$/, n), { 'crea-viaggi:chi': { persone: 3 } }); if (!/^Per 3/.test(await letto(q))) (visto.strani ||= []).push([n, await letto(q)]); await q.close(); }
      const senza = await apri(due.replace(/\.p2$/, ''), { 'crea-viaggi:chi': { persone: 3 } }); if (!/^Per 3/.test(await letto(senza)) || /numero di persone/.test(await senza.locator('.presenta').innerText())) visto.senza = await letto(senza); await senza.close();
    } }),
    // Chi apre il link di un altro non legge «le tue» risposte, che non ha mai dato; chi ha risposto da sé sì
    pagina('Il link di un amico: di chi sono le risposte', '#apri-is-ring-road.6-11-1-0-3-3', '.presenta .nota', { async poi(p, visto) {
      const t = await p.locator('.grande, .presenta').allInnerTexts().then(L => L.join('\n')); if (!/Le proposte di chi ti ha scritto/.test(t) || /Tutte le proposte|hai (chiesto|scelto)|il tuo budget/.test(t)) visto.amico = t;
      await p.evaluate(([k, r]) => localStorage.setItem(k, JSON.stringify(r)), [K, RISPOSTE]); await p.goto(U + '?privacy'); await p.goto(U + '#viaggio-hr-laghi-canyon'); await p.locator('.presenta').waitFor(); if (await p.locator('.presenta .nota').count() || await p.locator('.indietro').innerText() !== 'Tutte le proposte') visto.mie = await p.locator('.grande').innerText();
    } }),
    // I consigli di Daniele: solo nei posti dove è stato. Qui i testi sono finti: quelli veri li scrive solo Daniele
    pagina('Il consiglio di Daniele', '?privacy', 'main h2', { async poi(p, visto) {
      const FINTO = 'Testo di prova <b>1 & 2</b>'; let visitati = 0;
      await p.route('**/islanda/blocchi.json*', async r => { const x = await r.fetch(), J = await x.json(); for (const b of J.blocks) { b.tip = b.level === 'visited' ? FINTO : 'NON VISITATO'; visitati += b.level === 'visited'; } await r.fulfill({ response: x, json: J }); });
      const V = '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5'; await p.goto(U + V); await p.locator('#acc .acc').first().waitFor(); while (await p.locator('#acc .acc:not(.open)').count()) await p.locator('#acc .acc:not(.open)>button').first().click();
      const n = await p.evaluate(() => TRIP.days.flatMap(d => d.stops).filter(s => s.liv === 'visited').length), giorni = p.locator('.stops .consiglio'), L = await giorni.locator('p').allInnerTexts();
      if (!visitati || !n || L.length !== n || L.some(t => t !== FINTO)) visto.giorni = { visitati, n, L: L.slice(0, 2) };
      await p.goto(U + V + '#scopri'); await p.locator('#v-scopri.on .sc').first().waitFor(); let s = 0; const L2 = p.locator('.luogo'); await p.locator('.sc button').first().click();
      for (let k = await p.locator('.sc').count(); k; k--) { const suo = await L2.locator('.tag', { hasText: 'Visitato da Daniele' }).count(); s += suo; if (await L2.locator('.consiglio').count() !== suo) (visto.scopri ||= []).push(await L2.locator('h3').innerText()); if ((await L2.innerHTML()).includes('NON VISITATO')) visto.inventato = true; if (k > 1) await L2.locator('.sfoglia .sf-dopo').click(); }
      if (!s || await L2.locator('.sfoglia .sf-dopo').count()) visto.scopri = s;
      // In viaggio, il 4 luglio alle 9:30: la riga di Kirkjufell dice che lì c'è un consiglio, e porta lì
      await p.clock.setFixedTime(new Date('2027-07-04T09:30:00Z')); await p.goto(U + '?privacy'); await p.goto(U + V); const riga = p.locator('.adesso .che', { has: p.locator('.dritta') }); await riga.first().waitFor(); if (await riga.count() !== 1) visto.adesso = await riga.count();
      await riga.first().click(); const li = p.locator('.stops>li:focus'); await li.waitFor(); if (!await li.locator('.consiglio').isVisible()) visto.arrivo = await li.innerText();
    } }),
    // Da un luogo di Scopri al suo punto del giorno, non in cima; e con "indietro" dove si era, nei due sensi. Lo scorrimento è quello morbido, come su un telefono
    ...[['islanda.is-ring-road.2027-07-03.7-11-2-0-3-5', 'v'], ['albania-sud', 't']].map(([id, q]) => pagina('Da Scopri al giorno: ' + id, `?${q}=${id}#scopri`, '#v-scopri.on .sc', { altro: { reducedMotion: 'no-preference' }, async poi(p, visto) {
      const ferma = async () => { await p.evaluate(() => { window.fermo = null; }); await p.waitForFunction(() => { const y = scrollY, f = window.fermo === y; window.fermo = y; return f; }, null, { polling: 250 }); }, y = () => p.evaluate(() => Math.round(scrollY)), n = await p.locator('.sc').count();
      for (const k of [0, n >> 1, n - 1]) {
        const s = p.locator('.sc').nth(k), foglio = p.locator('.luogo'), nome = await s.locator('h4').innerText(), link = foglio.locator('[data-act=open-day]'); await s.locator('button').scrollIntoViewIfNeeded(); await ferma(); const prima = await y(); await s.locator('button').click(); if (await foglio.locator('h3').first().innerText() !== nome) visto[nome + ', foglio'] = await foglio.innerText();
        await link.click(); if (await foglio.count()) visto[nome + ', foglio aperto'] = true; const li = p.locator('#v-programma.on .stops>li:focus'); await li.waitFor(); await ferma();
        const [foto, b] = [await li.locator('.sthumb').getAttribute('data-k'), await li.boundingBox()]; if ('sc-' + foto !== await s.getAttribute('id') || b.y < 40 || b.y > 400) visto[nome] = { foto, y: b.y };
        const giorno = await y(); await li.locator('.sthumb').click(); await p.locator('#v-scopri.on').waitFor(); await foglio.waitFor(); if (await foglio.locator('h3').first().innerText() !== nome) visto[nome + ', dalla foto'] = await foglio.innerText(); await ferma(); await p.goBack(); await p.locator('#v-programma.on').waitFor(); if (await foglio.count()) visto[nome + ', foglio sul giorno'] = true; await ferma(); if (Math.abs(await y() - giorno) > 30) visto[nome + ', dalla foto e indietro'] = [giorno, await y()];
        await p.goBack(); await p.locator('#v-scopri.on').waitFor(); await ferma(); if (Math.abs(await y() - prima) > 30) visto[nome + ', indietro'] = [prima, await y()];
      }
    } })),
    // Ogni giorno ha la foto di un suo posto, la stessa prima e dopo aver creato il viaggio. Se le foto non si caricano restano i disegni
    pagina('Le foto dei giorni', '#viaggio-hr-laghi-canyon', '.pday .fig img', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const chiavi = s => p.locator(s).evaluateAll(L => L.map(i => i.getAttribute('src').match(/([^/]+?)(-p)?\.\w+$/)[1])), prima = await chiavi('.pday .fig img');
      const R = Object.values(RISPOSTE).join('-'), V = `?v=croazia.hr-laghi-canyon.${anno}-06-12.${R}`; await p.goto(U + V); await p.locator('#acc .thumb img').first().waitFor();
      const dopo = await chiavi('#acc .thumb img'), giorni = await p.evaluate(() => TRIP.days.length); await p.waitForFunction(() => [...document.querySelectorAll('#acc .thumb img')].every(i => i.complete && i.naturalWidth));
      if (dopo.length < 5 || prima.join() !== dopo.join() || await p.locator('#acc .thumb').count() !== giorni) visto.foto = { prima, dopo, giorni };
      await p.route(/\/(foto|img)\//, r => r.abort()); await p.goto(U + '?privacy'); await p.goto(U + V); await p.waitForFunction(n => document.querySelectorAll('#acc .thumb svg').length === n && !document.querySelector('#acc .thumb img'), giorni);
    } }),
    // Sul computer: il modulo accanto ai giorni, con il bottone in vista mentre si leggono; nel viaggio i giorni accanto alla mappa, e la foto larga come lo schermo
    pagina('Sul computer: prima di crearlo', '#viaggio-hr-laghi-canyon', '[data-parti]', { memoria: { [K]: RISPOSTE }, altro: COMPUTER, async poi(p, visto) {
      await p.locator('.pday').nth(5).evaluate(x => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150);
      const [g, f, b] = await Promise.all(['.pday >> nth=5', '[data-parti]', '[data-parti] [type=submit]'].map(x => p.locator(x).boundingBox()));
      if (f.x < g.x + g.width || b.y < 0 || b.y + b.height > 900) visto.accanto = { g, f, b };
    } }),
    pagina('Sul computer: il viaggio', '?t=albania-sud', '#v-programma .acc', { altro: COMPUTER, async poi(p, visto) {
      const [m, g, foto] = await Promise.all(['.hero.vmap', '#acc', '.vcover'].map(x => p.locator(x).first().boundingBox()));
      if (g.x < m.x + m.width || foto.x > 0 || foto.width < 1425) visto.accanto = { m, g, foto };
      await sezioni(p, visto);
    } }),
    // Sul computer largo le sezioni stanno nella testata, senza toccare il titolo né gli altri pulsanti
    pagina('Sul computer: le sezioni nella testata', '?t=albania-sud', '#v-programma .acc', { altro: { viewport: { width: 1100, height: 800 }, isMobile: false, hasTouch: false }, async poi(p, visto) {
      await p.evaluate(() => { document.getElementById('ttl').textContent = 'Un titolo di viaggio lungo come nessuno ne ha mai scritti 2027'; });
      const [t, n, b, h] = await Promise.all(['#ttl', 'nav.tabs', '#temabtn', 'header'].map(x => p.locator(x).boundingBox()));
      if (n.y < h.y || n.y + n.height > h.y + h.height + 1 || t.x + t.width > n.x || n.x + n.width > b.x) visto.testata = { t, n, b, h };
      await p.locator('nav.tabs a[href="#scopri"]').click(); for (const g of await p.locator('.fissi button').evaluateAll(L => L.slice(0, 3).map(b => b.dataset.i))) { await p.locator(`.fissi [data-i="${g}"]`).click(); await p.waitForTimeout(300); const x = await p.evaluate(() => [document.activeElement.closest('.pagina').querySelector('h3').textContent, document.querySelector('.fissi [aria-current]')?.dataset.i, document.activeElement.closest('.pagina').offsetLeft === document.querySelector('.pagina').offsetLeft]); if (!x[0].startsWith(`Giorno ${+g + 1} `) || x[2] && x[1] !== g) (visto.giorni ||= []).push([g, x]); }
    } }),
    // «Scegli la data» resta in basso mentre si leggono i giorni: dall'inizio, unico pulsante arancione prima del modulo; non si vede quando c'è già il modulo, e porta lì
    pagina('La data sempre a portata', '#viaggio-hr-laghi-canyon', '[data-parti]', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const c = p.locator('.barra'), stato = async (nome, si) => { try { await c.waitFor({ state: si ? 'visible' : 'hidden', timeout: 2000 }); } catch (e) { visto[nome] = !si; } }, vai = f => p.evaluate(f);
      await stato('cima', true); if (await p.locator('#crea .btn:not(.sec, .ghost):visible').count() !== 2) visto.arancioni = 'in alto un altro pulsante arancione'; await vai(() => scrollTo(0, document.querySelector('.giorni').getBoundingClientRect().top + scrollY)); await stato('giorni', true);
      await vai(() => scrollTo(0, 1e6)); await stato('fondo', false); await vai(() => scrollTo(0, document.querySelector('.giorni').getBoundingClientRect().top + scrollY)); await stato('risalendo', true); if (await largo(p)) visto.largo = true;
      await c.locator('button').click(); await stato('modulo', false); if (await p.evaluate(() => document.activeElement.closest('[data-parti]') === null)) visto.fuoco = true;
    } }),
    // Un giorno aperto non ripete la riga che ha sopra e chiude solo le spiegazioni: avvisi, piano B e orari si leggono senza toccare niente. Prima di partire non c'è niente da segnare come visto
    pagina('Un giorno aperto: niente di ripetuto, e gli avvisi sempre in vista', `?v=islanda.is-ring-road.${anno}-07-03.7-11-2-0-3-5#programma`, '#v-programma .acc', { async poi(p, visto) {
      const T = await p.evaluate(() => TRIP.days.map(d => ({ t: d.t, b: d.b, avv: d.stops.map(s => s.avv).filter(Boolean), note: d.stops.map(s => s.info).filter(Boolean) }))), liscio = s => s.replace(/\s+/g, ' ');
      for (let i = 0; i < T.length; i++) { await p.locator('#acc .acc > button').nth(i).click(); const g = p.locator('#acc #day-' + i), t = liscio(await g.innerText()), manca = [...T[i].avv, ...T[i].note, T[i].b].filter(x => x && !t.includes(liscio(x))); if (manca.length) (visto.chiusi ||= {})[i] = manca; if (!(await g.locator('h3').textContent()).includes(T[i].t) || await g.locator('h3:not(.sr), .cover, .stampbtn').count()) (visto.ripete ||= []).push(i); }
      const c = p.locator('#acc .checosa', { hasText: 'Che cosa si apre' }).first(); if (await c.locator('p').isVisible()) visto.spiega = 'aperta'; await c.locator('summary').click(); if (!/Sponsorizzato/.test(await c.innerText())) visto.spiega = await c.innerText();
      const stretti = await p.locator('#acc .day').nth(1).evaluate(e => [...e.querySelectorAll('.acts > *, .checosa summary, .scrivi, .route')].filter(x => x.getClientRects().length && x.getBoundingClientRect().height < 44).map(x => x.textContent)); if (stretti.length) visto.stretti = stretti;
    } }),
    // In viaggio Mappa e Missioni si aprono su oggi; come si legge la mappa sta a un tocco
    pagina('In viaggio la mappa e le missioni partono da oggi', `?v=islanda.is-ring-road.${anno}-07-03.7-11-2-0-3-5#mappa`, '#mlist .day', { ora: `${anno}-07-11T10:00:00Z`, async poi(p, visto) {
      const b = p.locator('#mchips [aria-pressed=true]'), q = await b.boundingBox(); if (await b.getAttribute('data-i') !== '8' || q.x < 0 || q.x + q.width > 390) visto.oggi = [await b.innerText(), q]; if (!await p.locator('#mlist .day h3').isVisible()) visto.titolo = 'manca';
      if (await p.locator('#mlegend').isVisible()) visto.legenda = 'aperta'; await p.locator('.aiuto summary').click(); if (!/dove si dorme/.test(await p.locator('#mlegend').innerText())) visto.legenda = await p.locator('#mlegend').innerText();
      if (await b.innerText().then(t => !/^Oggi/.test(t))) visto.sigla = await b.innerText();
      // Sotto la mappa c'è la strada, non tutto il giorno: una riga per tappa, ognuna con "Naviga", e da lì si arriva al suo punto del programma
      const r = await p.evaluate(() => { const L = [...document.querySelectorAll('#mlist li')]; return { n: L.length, attese: TRIP.days[8].stops.length + !!TRIP.days[8].base, naviga: L.every(l => l.querySelector('a.nav[href*="destination="]')), alto: document.querySelector('#mlist').offsetHeight }; }); if (r.n !== r.attese || !r.naviga || r.alto > 900) visto.tappe = r;
      await p.locator('#mlist .tappa').nth(1).click(); await p.locator('#v-programma.on #day-8 .stops').waitFor(); await p.waitForFunction(() => { const y = document.querySelectorAll('#day-8 .stops > li')[1].getBoundingClientRect().top; return y > 0 && y < 500; }, null, { timeout: 5000 }).catch(() => { visto.alGiorno = 'non arriva alla tappa'; });
      await p.goBack(); await p.locator('#v-mappa.on #mlist .day').waitFor();
      await p.locator('#mchips button').first().click(); if (await p.locator('#mlist .day').count()) visto.tutto = 'resta il giorno';
      await p.locator('nav.tabs a[href="#giochi"]').click(); await p.locator('[data-act="g-mis"]').click(); const o = await p.locator('.sheet [data-oggi]').boundingBox(), t = await p.locator('.sheet .hd').boundingBox(); if (o.y < t.y + t.height - 1 || o.y > 420) visto.missioni = [o, t];
      // Il passaporto sta in Giochi e si apre lì, non in fondo alla mappa
      await p.keyboard.press('Escape'); await p.locator('[data-act="g-pass"]').click(); if (!/timbri su \d+/.test(await p.locator('.sheet').innerText()) || !await p.locator('#v-giochi.on').count()) visto.passaporto = 'non si apre';
    } }),
    // Chi viaggia da solo non ha le missioni da fare insieme
    pagina('Da soli: nelle missioni niente foto di gruppo', '?v=' + CODICE + '#giochi', '[data-act="g-mis"]', { database: { ...DOC, fields: { ...DOC.fields, persone: { integerValue: '1' } } }, async poi(p, visto) {
      await p.locator('[data-act="g-mis"]').click(); const t = await p.locator('.sheet').innerText(); if (/Insieme/.test(t) || !/Per conto tuo/.test(t)) visto.missioni = t.slice(0, 300);
    } }),
    // Un Paese lungo e stretto: la mappa sta tutta sullo schermo, e nessun giorno è più alto
    pagina('La mappa di un Paese lungo sta sullo schermo', '?v=lapponia-finlandese.fi-helsinki-lago-inari.2028-12-12.12-13-1-1-3-5#mappa', '#mchips button', { async poi(p, visto) {
      for (let i = 0, n = await p.locator('#mchips button').count(); i < n; i++) { await p.locator('#mchips button').nth(i).click(); const h = await p.evaluate(() => document.querySelector('.mapbox').offsetHeight); if (h > 844 * .6 + 2) (visto.alta ||= {})[i] = h; const f = await fuori(p, '#map'); if (i === 0 && f.length) visto.fuori = f; }
    } }),
    // eco: il database finto risponde con quello che la pagina gli ha appena scritto, invece che con un viaggio pronto
    // Per creare il viaggio basta il giorno: due tocchi, il pulsante già sullo schermo. Poi si dice che cosa si ha in mano: un link da mandare, e il proprio da tenere
    pagina('Creare il viaggio con due tocchi, e che cosa farne', '#scheda-is-ring-road', '[data-parti]', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const scritto = await eco(p); await p.locator('.barra button').click(); await p.waitForTimeout(200); const c = p.locator('[data-parti] [type=submit]'), b = await c.boundingBox(); if (b.y < 60 || b.y + b.height > 844) visto.pulsante = b;
      const g = await p.locator('#parti').inputValue(), dice = await p.locator('#durata').innerText(); if (!new RegExp(`^Da [a-zì]+ ${+g.slice(8)}\\D.*, \\d+ giorni\\.$`).test(dice)) visto.durata = [g, dice];
      if (!/È una stima\. In tutto circa .*senza il volo/.test(await p.locator('#conto').innerText())) visto.conto = await p.locator('#conto').innerText();
      await c.click(); await p.waitForURL(/\?v=/); await p.locator('#salvalink').waitFor(); if (!scritto.fields?.start || scritto.fields.citta) visto.citta = scritto.fields || 'niente';
      const id = new URL(p.url()).searchParams.get('v'), S = p.locator('#salvalink'), manda = S.locator('[data-act="condividi"]'), m = await manda.boundingBox(); if (m.y + m.height > 844 - 66) visto.manda = m; await muto(p);
      if (await p.locator('#v-programma .btn:not(.sec, .ghost):visible').count() !== 1) visto.arancioni = 'più di uno';
      await manda.click(); await manda.waitFor({ state: 'detached' }); if (await p.evaluate(() => document.activeElement.dataset.act) !== 'link-mio') visto.fuoco = true;
      await S.locator('[data-act="link-mio"]').click(); await S.waitFor({ state: 'detached' }); const L = await p.evaluate(() => copiati); if (L.length !== 2 || !L[0].endsWith('?v=' + id) || !new RegExp(`\\?v=${id}#creatore=.{20,}$`).test(L[1])) visto.link = L;
      await p.locator('nav.tabs a[href="#info"]').click(); await parte(p, 'Il link'); for (const a of ['condividi', 'link-mio']) if (!await p.locator(`#v-info [data-act="${a}"]`).isVisible()) visto[a] = 'in Info non si ritrova';
    } }),
    pagina('Con bambini: la scelta segue il viaggio creato, resta sul telefono e si cambia in Info', '#scheda-es-due-isole-piano', '[data-parti]', { config: ';window.RACCONTA=true;window.PAROLE_AI="";', memoria: { [K]: { ...RISPOSTE, giorni: 13, clima: 1, fatica: 2, voglie: ['bambini'] } }, async poi(p, visto) {
      const scritto = await eco(p); await p.locator('[data-parti] [type=submit]').click(); await p.waitForURL(/\?v=/); await p.locator('#v-programma .acc').first().waitFor(); const id = new URL(p.url()).searchParams.get('v'), tieni = () => p.evaluate(k => localStorage.getItem(k), `trip:${id}:ui:bambini`);
      if (!scritto.fields?.start || /bambin/i.test(JSON.stringify(scritto)) || await tieni() !== 'true') visto.salvata = [scritto.fields, await tieni()];
      await p.locator('nav.tabs a[href="#info"]').click(); const B = p.locator('#p-bambini'), I = B.locator('[role=switch]'); await B.waitFor(); if (!await B.evaluate(d => d.open) || await B.locator('li').count() !== 5 || !/non abbiamo controllato/.test(await B.innerText())) visto.info = await B.innerText();
      const g = B.locator('.giornoloro').first(), i = await g.getAttribute('data-i'); await g.click(); const G = p.locator(`#day-${i} .perloro`); await G.waitFor(); if (!/sotto i 3 anni/.test(await G.innerText())) visto.giorno = await G.innerText(); if (await largo(p)) visto.largo = true;
      await p.locator('nav.tabs a[href="#info"]').click(); await I.click(); if (await I.getAttribute('aria-checked') !== 'false' || await p.evaluate(() => document.activeElement.dataset.act) !== 'bambini' || await tieni() !== 'false') visto.spento = await tieni();
      await p.reload(); await B.waitFor({ state: 'attached' }); if (await B.evaluate(d => d.open) || await I.getAttribute('aria-checked') !== 'false') visto.ricarica = 'torna acceso'; await p.locator('nav.tabs a[href="#programma"]').click(); if (await p.locator('.perloro').count()) visto.resta = true;
      await p.evaluate(k => localStorage.removeItem(k), `trip:${id}:ui:bambini`); await p.goto(U + '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#info'); await p.locator('#v-info .indice').waitFor(); if (await p.locator('#p-bambini[open]').count()) visto.altri = 'aperta a chi non l\'ha chiesto'; } }),
    pagina('Creato da chi parte da solo: non c\'è a chi mandarlo', '#scheda-is-ring-road', '[data-parti]', { memoria: { [K]: RISPOSTE, 'crea-viaggi:chi': { persone: 1 } }, async poi(p, visto) {
      await eco(p);       await p.locator('[data-parti] [type=submit]').click(); await p.locator('#salvalink').waitFor(); if (await p.locator('#salvalink [data-act="condividi"]').count() || !await p.locator('#salvalink [data-act="link-mio"]').count()) visto.riquadro = await p.locator('#salvalink').innerText();
    } }),
    // Tutte le mete: si cerca un posto, un suo luogo o il Paese, dall'inizio delle parole e senza badare agli accenti
    // Chi cerca un posto trova prima i viaggi che ci passano, e lo stesso se l'ha scritto in «Raccontaci»
    pagina('Cercare un posto: prima i viaggi che ci passano', '#mete', '.posti .prop', { config: ';window.RACCONTA=true;window.PAROLE_AI="";', async poi(p, visto) {
      const D = cat.destinazioni.find(D => D.id === 'norvegia-nord'), lof = D.routes.filter(x => /Lofoten/.test(x.name)).length, controlla = async dove => { await p.locator('h3.nonora').first().waitFor(); const T = await p.locator('h3.nonora').allInnerTexts(), N = await p.locator('.via-di h3').allInnerTexts(); if (!T[0].includes(`${lof} viaggi con «Lofoten»`) || !/^Gli altri \d+ viaggi$/.test(T[1]) || N.length !== D.routes.length || N.slice(0, lof).some(n => !/Lofoten/.test(n)) || N.slice(lof).some(n => /Lofoten/.test(n))) visto[dove] = [T, N]; };
      await p.locator('#cm-t').fill('lofoten'); await p.waitForFunction(() => document.querySelectorAll('.tessera:not([hidden])').length === 1); if (!(await p.locator('.tessera:visible .trovato').innerText()).includes(`${lof} viaggi su ${D.routes.length}`) || !(await p.locator('#mete-n').innerText()).startsWith(lof + ' viaggi')) visto.tessera = await p.locator('#mete-n').innerText();
      await p.locator('#cm-t').fill('Lofoten'); await p.locator('.tessera:visible').click(); await controlla('cercando'); await p.locator('.su a').click(); await p.locator('#cm-t').fill('tromso'); await p.locator('.tessera:visible').first().waitFor();
      await p.locator('#cm-t').fill('valle dei re'); if (await p.locator('.tessera:visible').count() !== 1) visto.intera = await p.locator('#mete-n').innerText();
      await p.locator('#cm-t').fill('norvegia'); await p.locator('.tessera[data-meta="norvegia-nord"]').click(); await p.locator('.via-di').first().waitFor(); if (await p.locator('h3.nonora').count()) visto.tutta = await p.locator('h3.nonora').allInnerTexts();
      for (const [n, id, quanti] of [['creta', 'creta', 0], ['riga', 'baltici', 0], ['tallinn', 'baltici', 1], ['la canea', 'creta', 1], ['sintra', 'portogallo', 0]]) { await p.goto(U + '#mete'); await p.locator('#cm-t').fill(n); await p.locator(`.tessera[data-meta="${id}"]`).click(); await p.locator('.via-di').first().waitFor(); if (!!await p.locator('h3.nonora').count() !== !!quanti) (visto.nomi ||= []).push(n); }
      await p.goto(U + '#racconta'); await p.locator('#rc-t').fill('una settimana alle Lofoten'); await p.locator('.racconta [type=submit]').click(); await p.locator('[data-rc=meta]').first().click(); await controlla('raccontando');
    } }),
    pagina('Cercare fra le mete', '#mete', '.posti .prop', { async poi(p, visto) {
      const cerca = async t => { await p.locator('#cm-t').fill(t); return p.locator('.posti .prop:visible').evaluateAll(L => L.map(a => a.dataset.meta)); };
      const D = POSTI.at(-1), b = Object.values(D.blocks)[0]; if (!(await cerca(D.dest.name.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).includes(D.id)) visto.nome = D.id;
      if (!(await cerca(b.name)).includes(D.id)) visto.luogo = b.name; if (!(await cerca(D.dest.country)).includes(D.id)) visto.paese = D.dest.country;
      if ((await cerca('zzqx')).length || !/zzqx/.test(await p.locator('#mete-n').innerText())) visto.niente = await p.locator('#mete-n').innerText();
      await cerca(D.dest.name); await p.locator(`.posti a[href="#mete-${D.id}"]`).click(); await p.locator('.su a').click(); await p.locator('#cm-t').waitFor(); if (await p.locator('#cm-t').inputValue() !== D.dest.name) visto.torna = 'la ricerca si perde';
      if ((await cerca('')).length !== POSTI.length) visto.tutte = true;
    } }),
    pagina('«Confronta» in cima alle proposte apre il confronto', '#proposte', '[data-confronta]', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      await p.locator('[data-confronta]').click(); const y = await p.locator('.confronto').evaluate(e => [e.open, e.getBoundingClientRect().top, document.querySelector('header').getBoundingClientRect().bottom]); if (!y[0] || y[1] < y[2]) visto.confronto = y;
    } }),
    // Prima di partire i giorni vengono subito dopo la mappa. Il titolo di un giorno aperto resta in alto, e chiudendolo da lì si resta su quel giorno
    pagina('Il titolo del giorno resta in vista', '?t=albania-sud', '#v-programma .acc', { async poi(p, visto) {
      const T = p.locator('#acc [data-act="acc"][data-i="2"]'), alto = () => T.evaluate(e => Math.round(e.getBoundingClientRect().top)); if (await p.locator('.optsum').count() && await p.evaluate(() => document.querySelector('.optsum').getBoundingClientRect().top < document.querySelector('#acc').getBoundingClientRect().top)) visto.ordine = true;
      await T.click(); await p.locator('#acc [data-act="acc"][data-i="4"]').click(); await p.evaluate(() => scrollBy(0, document.querySelector('#day-2').getBoundingClientRect().top + 300)); const y = await alto(), h = await p.locator('header').evaluate(e => e.getBoundingClientRect().bottom); if (Math.abs(y - h) > 2) visto.fermo = [y, h];
      await T.click(); await p.waitForTimeout(100); if (Math.abs(await alto() - y) > 2 || await T.getAttribute('aria-expanded') !== 'false') visto.chiuso = [y, await alto()];
    } }),
    pagina('Scopri: i giorni in cima', '?t=albania-sud#scopri', '.fissi', { async poi(p, visto) {
      const g = await p.locator('.fissi button').last().getAttribute('data-i'); await p.locator('.fissi button').last().click(); await p.waitForTimeout(300);
      const x = await p.evaluate(() => { const s = document.activeElement.closest('.pagina'), c = document.querySelector('.fissi'), q = c.querySelector('[aria-current]'); return { giorno: q?.dataset.i, sotto: s && s.getBoundingClientRect().top >= c.getBoundingClientRect().bottom - 2, vista: q && q.getBoundingClientRect().right <= innerWidth }; });
      if (x.giorno !== g || !x.sotto || !x.vista) visto.giorno = { g, ...x };
    } }),
    // In viaggio l'album comincia da oggi, i giorni passati vanno in fondo e nessun luogo si perde. Un cuore messo nel foglio si vede sulla foto, e c'è ancora riaprendo
    pagina('Scopri in viaggio: si comincia da oggi', '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#scopri', '.album', { ora: '2027-07-06T10:00:00Z', async poi(p, visto) {
      const x = await p.evaluate(() => ({ g: [...document.querySelectorAll('.pagina')].map(e => +e.dataset.g), t: document.querySelector('.pagina h3').textContent, n: document.querySelectorAll('.sc').length - TRIP.scopri.length, sotto: document.querySelector('.passati').compareDocumentPosition(document.querySelector('.pagina[data-g="0"]')) & 4 }));
      if (x.g[0] !== 3 || x.g.at(-1) !== 2 || !/^Oggi/.test(x.t) || x.n || !x.sotto) visto.ordine = x;
      await p.locator('.sc button').first().click(); await p.locator('.luogo .wish').click(); if (await p.locator('.luogo .wish').getAttribute('aria-pressed') !== 'true') visto.cuore = 'nel foglio'; await p.keyboard.press('Escape'); await p.reload(); await p.locator('.sc.mia .cuoricino').waitFor();
    } }),
    // Prima di partire, sull'orologio di casa: il riquadro in cima dice che cosa viene prima, e dove si parte un giorno prima dell'arrivo lo scrive. La sera prima, a Bangkok è già domani ma il viaggio non è cominciato
    ...[['due mesi prima', '2026-11-16T18:00:00Z', 'Mancano 60 giorni alla partenza'], ['la sera prima di partire', '2027-01-14T19:30:00Z', 'Si parte domani'], ['la sera della partenza, a Bangkok è già domani', '2027-01-15T19:30:00Z', 'Si parte oggi'], ['tutto prenotato', '2027-01-08T10:00:00Z', 'Mancano 7 giorni alla partenza'], ['arrivati a Bangkok', '2027-01-16T05:00:00Z', null]].map(([nome, ora, titolo], n) => pagina('Prima di partire: ' + nome, '?v=' + CODICE + '#creatore=' + CHIAVE, '#v-programma .acc', {
      ora, altro: { timezoneId: n === 4 ? 'Asia/Bangkok' : 'Europe/Rome', viewport: { width: 320, height: 640 } }, memoria: { [`trip:${CODICE}:ui:link-mio`]: 1 },
      database: { ...DOC, fields: campi({ dest: 'thailandia', route: 'th-capitali-del-siam', start: '2027-01-16', persone: 2, r: { mese: 1, giorni: 12, budget: 1, clima: 2, selvaggio: 3, fatica: 2 }, impronta: require('crypto').createHash('sha256').update(CHIAVE).digest('hex') }) }, async poi(p, visto) {
        const c = p.locator('.conto[href="#info"]'); if (!titolo) { if (await c.count() || !/Oggi, giorno 1/.test(await p.locator('.vcover').innerText())) visto.oggi = true; return; }
        if (n === 3) { await p.evaluate(k => localStorage.setItem(k, JSON.stringify(Object.fromEntries(TRIP.todo.filter(x => x[3].q !== 'fine').map(x => [x[0], true])))), `trip:${CODICE}:ui:todo`); await p.reload(); await c.waitFor(); }
        const t = (await c.innerText()).replace(/\s+/g, ' ').trim(); if (!t.startsWith(titolo + ' ') || /15 gennaio/.test(t) !== [true, false, false, true][n] || !(n === 3 ? /Avete prenotato tutto\. Da controllare prima di partire: \d+ cose$/ : /Da prenotare: \d+ cose\. Per prima cosa: i voli/).test(t)) visto.conto = t;
        if (await p.locator('.acc.open').count() !== +(n === 2)) visto.primo = 'il primo giorno, la vigilia, è aperto';
        await p.locator('nav.tabs a[href="#info"]').click(); await p.locator('#p-prenotare').waitFor(); if (await largo(p)) visto.largo = true;
        const voci = await p.locator('.indice button').allTextContents(); if (voci[1] !== (n === 1 || n === 2 ? 'Valigia' : 'Ricontrollare')) visto.voci = voci;
        if (n === 3) { if (!/^Tutto prenotato/.test(await p.locator('.fatte').innerText())) visto.fatte = await p.locator('.fatte').innerText(); return; }
        // I voli vengono per primi: da lì si sceglie la città e si scrivono gli orari, senza cercare dove
        const b = p.locator('#p-prenotare li', { has: p.locator('#todo-volo') }).locator('[data-act="dettagli"]'), q = await b.boundingBox(); if (!q || q.width < 120 || q.x + q.width > 320) visto.bottone = q; await b.click(); await p.locator('.sheet').waitFor();
      }
    })),
    // Nel calendario anche il giorno in cui si parte dall'Italia, e nei promemoria nessuna data consigliata di mesi prima
    pagina('Il calendario prima di partire', '?v=thailandia.th-capitali-del-siam.2027-01-16.1-12-1-2-3-2', '[data-act="ics"]', { ora: '2026-11-16T18:00:00Z', async poi(p, visto) {
      const leggi = async () => { const s = p.waitForEvent('download'); await p.locator('[data-act="ics"]').first().click(); return fs.readFileSync(await (await s).path(), 'utf8').replace(/\r\n /g, ''); };
      let t = await leggi(); if (!/DTSTART;VALUE=DATE:20270115\r\nDTEND;VALUE=DATE:20270116\r\nSUMMARY:[^\r]*Partenza dall'Italia\r/.test(t)) visto.partenza = t.slice(0, 300);
      await p.goto(p.url().replace(/\?.*/, '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5')); await p.locator('[data-act="ics"]').first().waitFor();
      t = await leggi(); const settimana = t.split('BEGIN:VEVENT').find(e => /manca una settimana/.test(e)); if (/Partenza dall'Italia/.test(t) || !/Dormire a Mývatn\\, dall'8 luglio/.test(settimana) || /gennaio/.test(settimana)) visto.settimana = settimana;
    } }),
    // La sera prima: niente date passate da mesi, e le cose in ordine di quando servono. Con le date ancora davanti l'ordine è quello di sempre
    ...[['la sera prima', '2027-07-02T19:00:00Z'], ['un consiglio già passato', '2027-02-20T10:00:00Z'], ['date ancora davanti', '2026-12-31T10:00:00Z']].map(([nome, ora], n) => pagina('Che cosa prenotare: ' + nome, '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#info', '#p-prenotare', { ora, async poi(p, visto) {
      const t = await p.locator('#p-prenotare').textContent(), L = await p.locator('#p-prenotare .todo input').evaluateAll(L => L.map(e => e.dataset.k)), notti = L.filter(k => /^notte-/.test(k)).map(k => +k.slice(6)), fuori = await p.locator('#p-prenotare .todo input[id^="todo-notte-"]').evaluateAll(L => L.filter(e => !e.closest('.dormire')).map(e => e.dataset.k));
      if (/gennaio/.test(t) !== (n === 2) || /Il momento consigliato è passato: meglio farlo presto/.test(t) !== (n < 2) || /decidono le date|largo anticipo/.test(t) !== (n === 2)) visto.testo = t.slice(0, 600);
      if (n < 2 && (L[0] !== 'volo' || L[1] !== 'auto' || notti.some((x, i) => i && x < notti[i - 1])) || n === 2 && L[1] === 'auto') visto.ordine = L;
      if (fuori.join() !== (n ? '' : 'notte-0,notte-1')) visto.vicine = fuori; if (await largo(p)) visto.largo = true;
      if (!n) { await p.locator('nav.tabs a[href="#programma"]').click(); const c = await p.locator('.conto[href="#info"]').innerText(); if (/gennaio/.test(c)) visto.conto = c; }
    } })),
    // «Adesso» finisce quando la visita è finita: 12:30 più un'ora. Poi tocca alla prossima, e quella di prima è passata
    ...[['13:20', 'Adesso', 'Djúpalónssandur'], ['13:35', 'Prossima tappa', 'Kirkjufell']].map(([ora, dice, dove]) => pagina(`Adesso o prossima tappa, alle ${ora}`, '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5', '#v-programma .adesso', { ora: `2027-07-04T${ora}:00Z`, async poi(p, visto) {
      const o = p.locator('#v-programma > .adesso .ora'), t = await o.innerText(); if (await o.count() !== 1 || !t.startsWith(dice) || !t.includes(dove)) visto.ora = t;
    } })),
    pagina('Info: l\'indice segue la pagina, e si vede quante cose sono fatte', '?t=albania-sud#info', '#v-info .fissi', { async poi(p, visto) {
      const ora = () => p.evaluate(() => document.querySelector('#v-info .fissi [aria-current]')?.dataset.k), voci = await p.locator('.indice button').evaluateAll(L => L.map(b => b.dataset.k));
      for (const k of [voci.at(-1), voci[1]]) { await p.locator(`.indice [data-k="${k}"]`).click(); await p.waitForTimeout(250); const y = await p.evaluate(k => document.querySelector(`#v-info [data-s="${k}"]`).getBoundingClientRect().top - document.querySelector('.indice').getBoundingClientRect().bottom, k); if (await ora() !== k || y < 0) (visto.indice ||= []).push([k, await ora(), y]); }
      const f = p.locator('.fatte'), prima = await f.innerText(); await p.locator('#v-info [data-lista="todo"]').first().check(); if (!/^0 su \d+/.test(prima) || !/^1 su \d+ prenotata/.test(await f.innerText())) visto.fatte = [prima, await f.innerText()];
    } }),
    pagina('Privacy', '?privacy', 'main h2'),
    // iPhone fermi a iOS 16 o prima: non conoscono light-dark() e loader.js riscrive i fogli di stile. Qui si finge uno di quelli: i colori devono essere gli stessi, chiari e scuri
    ...['light', 'dark'].map(tema => pagina('I colori sugli iPhone vecchi, tema ' + (tema === 'dark' ? 'scuro' : 'chiaro'), '?v=' + VIAGGI[0].id + '#info', '#v-info .todo', { altro: { colorScheme: tema }, async poi(p, visto) {
      const colori = q => q.evaluate(() => [...document.querySelectorAll('body, header, nav.tabs, nav.tabs a, #v-info .box, #v-info .btn, #v-info h2, .indice button, .sosbtn')].map(e => { const s = getComputedStyle(e); return [e.tagName, s.color, s.backgroundColor, s.borderTopColor].join(' '); }));
      const vecchio = await apri('?v=' + VIAGGI[0].id + '#info', { altro: { colorScheme: tema }, finto: () => { const vero = CSS.supports.bind(CSS); CSS.supports = (...x) => !String(x.join()).includes('light-dark') && vero(...x); } });
      try {
        await vecchio.p.locator('#v-info .todo').first().waitFor(); await vecchio.p.waitForFunction(() => document.querySelectorAll('link[rel=stylesheet] + style').length === 2); await vecchio.p.waitForTimeout(400); await p.waitForTimeout(400);
        const giusti = await colori(p), visti = await colori(vecchio.p), diversi = giusti.flatMap((g, i) => g === visti[i] ? [] : [[g, visti[i]]]); if (giusti.length < 20 || diversi.length) visto.diversi = [giusti.length, ...diversi.slice(0, 3)];
      } finally { await vecchio.chiudi(); }
    } })),
    pagina('Pagina di Daniele', '?daniele', 'main h2'),
    pagina('Link sbagliato', '?v=non-esiste', '.empty .btn'),
    ...VIAGGI.map(v => pagina('Viaggio ' + v.id, '?v=' + v.id, '#v-programma .acc', { poi: sezioni })),
    // Chi riceve il link: un codice segreto, un telefono dove non c'è ancora niente. Sceglie, e manda scelte ed elenco agli altri
    pagina('Il viaggio di un amico, dal link', '?v=' + CODICE, '#amico', {
      database: DOC, async poi(p, visto) {
        await p.evaluate(() => { window.mandati = []; navigator.share = async x => { mandati.push(x.text); }; });
        await p.locator('#amico button').click(); await p.locator('#amico').waitFor({ state: 'detached' });
        await p.locator('.optsum').first().click(); await p.locator('.rsvp .si').first().click(); await p.locator('[data-act="scelte"]').click();
        await p.locator('nav.tabs a[href="#info"]').click(); await p.locator('#todo-volo').check(); await p.locator('[data-act="todo-manda"]').click();
        const [a, b] = await p.evaluate(() => mandati);
        if (!/^Le mie scelte.*\nSì: .+\nhttp.*\?v=\w{22}$/.test(a || '') || !/Da fare:\n- [^]*Già fatto:\n- Prenotare i voli\nhttp/.test(b || '') || /undefined|null/.test(a + b)) visto.mandati = [a, b];
      }
    }),
    // La pagina si ridisegna spesso (un giorno aperto, un timbro, il tema, la barra del browser): quello che si è aperto o scritto resta, e niente salta
    pagina('Nel viaggio, ridisegnando non si perde niente', '?v=' + CODICE, '#costo', {
      database: DOC, async poi(p, visto) {
        const giorno = p.locator('#acc .acc > button').nth(2), y = async () => Math.round((await giorno.boundingBox()).y);
        await p.locator('#costo summary').click(); await giorno.scrollIntoViewIfNeeded(); const prima = await y(); await giorno.click(); await p.locator('#acc .acc.open').waitFor();
        if (!await p.locator('#costo[open]').count() || Math.abs(await y() - prima) > 2) visto.costo = [prima, await y()];
        await p.locator('nav.tabs a[href="#mappa"]').click(); await p.locator('#mchips [data-i="2"]').click(); await p.locator('#mlist .day').waitFor();
        const segna = () => p.locator('#mlist .day').evaluate(e => { e.segnato = 1; }), resta = async (w, h) => { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150); return p.locator('#mlist .day').evaluate(e => !!e.segnato); };
        await segna(); if (!await resta(390, 760)) visto.barra = 'ridisegna'; if (await resta(700, 390)) visto.girato = 'non ridisegna';
        await p.setViewportSize({ width: 390, height: 844 }); await p.locator('nav.tabs a[href="#info"]').click(); await parte(p, 'Cambio'); await p.locator('#nok').fill('5000'); const euro = await p.locator('#eur').inputValue();
        await p.locator('header [data-act="tema-flip"]').click(); const dopo = [await p.locator('#nok').inputValue(), await p.locator('#eur').inputValue(), await p.locator('[data-act="tema"][aria-pressed="true"]').getAttribute('data-k')];
        if (dopo.join() !== ['5000', euro, 'scuro'].join()) visto.cambio = dopo;
      }
    }),
    ...(ULTIMO ? [pagina('Sulla mappa si sceglie anche l\'ultimo giorno, se c\'è qualcosa da vedere', '?v=' + ULTIMO.id + '#mappa', '#mchips button', { async poi(p, visto) {
      await p.locator('#mchips button').last().click(); await p.locator('#mlist .day .stops > li').first().waitFor(); const g = await p.locator('#mchips [aria-pressed=true]').innerText(); if (!g.startsWith('G' + ULTIMO.giorni)) visto.ultimo = g;
    } })] : []),
    // Il calendario: ogni riga al massimo 75 byte, come vuole il formato, e nessuna lettera tagliata a metà
    pagina('Il file del calendario', '?v=' + CODICE, '[data-act="ics"]', { database: DOC, async poi(p, visto) {
      const scarica = p.waitForEvent('download'); await p.locator('[data-act="ics"]').first().click(); const f = fs.readFileSync(await (await scarica).path()), righe = f.toString('utf8').split('\r\n');
      const lunghe = righe.filter(r => Buffer.byteLength(r) > 75); if (lunghe.length || f.includes('\uFFFD') || righe[0] !== 'BEGIN:VCALENDAR' || righe.at(-1) !== 'END:VCALENDAR' || !/[^\x00-\x7f]/.test(f.toString('utf8'))) visto.righe = [lunghe.slice(0, 3), righe.at(-1)];
      const giorni = await p.locator('#acc .acc').count(), eventi = righe.filter(r => /^UID:.*-g\d+@viaggi$/.test(r)).length; if (eventi !== giorni) visto.eventi = [eventi, giorni];
    } }),
    // Se il telefono non apre il foglio per condividere, si copia: nessun pulsante resta muto, nemmeno in SOS
    pagina('Se non si apre il foglio per condividere, si copia', '?v=' + CODICE, '[data-act="condividi"]', { database: DOC, altro: { permissions: ['geolocation'], geolocation: { latitude: 64.1, longitude: -21.9 } }, async poi(p, visto) {
      await muto(p); await p.locator('[data-act="condividi"]').first().click(); await p.waitForFunction(() => copiati.length === 1);
      await p.locator('.sosbtn').click(); await p.locator('[data-sos-loc]').click(); await p.waitForFunction(() => copiati.length === 2);
      const [a, b] = await p.evaluate(() => copiati); if (!a.endsWith('?v=' + CODICE) || !b.endsWith('?q=64.10000,-21.90000')) visto.copiati = [a, b];
      await quieta(p); await p.goto(U + '#scheda-is-ring-road'); await quieta(p); await p.reload(); await p.locator('[data-manda]').waitFor(); await muto(p); await p.locator('[data-manda]').click(); await p.waitForFunction(() => copiati.length === 1);
      if (!/#apri-is-ring-road/.test((await p.evaluate(() => copiati))[0]) || await p.locator('[data-manda]').innerText() !== 'Link copiato') visto.proposta = await p.evaluate(() => copiati);
    } }),
    // Chi ha creato il viaggio ne cambia i dettagli: parte la prova con la chiave, insieme ai soli campi che si possono cambiare
    pagina('Chi ha creato il viaggio ne cambia i dettagli', '?v=' + CODICE + '#creatore=' + CHIAVE, '#v-programma .acc', {
      database: { ...DOC, fields: { ...DOC.fields, ...campi({ impronta: require('crypto').createHash('sha256').update(CHIAVE).digest('hex') }) } }, async poi(p, visto) {
        await p.locator('nav.tabs a[href="#info"]').click(); await parte(p, 'Il link'); await p.locator('#v-info .box.creatore [data-act="dettagli"]').click(); await p.locator('.sheet [data-conta="1"]').click();
        const scritta = p.waitForRequest(r => r.url().includes(':commit') && r.postData().includes('/prove/')), riaperta = p.waitForEvent('load'); await p.locator('.sheet [type=submit]').click();
        const [prova, v] = (await scritta).postDataJSON().writes; await riaperta; await p.locator('#v-programma .acc').first().waitFor();
        if (!prova.update.name.endsWith('/prove/' + CODICE) || prova.update.fields.chiave.stringValue !== CHIAVE || v.updateMask.fieldPaths.join() !== 'start,voli,persone,citta,variante' || v.update.fields.persone.integerValue !== '4' || 'r' in v.update.fields) visto.scritta = [prova, v];
      }
    }),
    // Un alloggio già prenotato: si salva da Info o dal giorno, spunta la cosa da fare, e in viaggio "Stanotte" e SOS portano lì. Resta sul telefono, si cambia e si toglie. Verso il database non parte niente
    // Che cosa ricontrollare (fonti.js): lontano dalla partenza si dice da quando, vicino è tutto aperto, in viaggio resta quello da oggi in poi, dopo niente. Un viaggio con gli autobus ha sempre orari da guardare
    ...[['lontano', '2027-07-12', true, false], ['vicino', '2027-12-29', false, false], ['in viaggio', '2028-01-07', false, true], ['dopo', '2028-02-01', false, false]].map(([nome, oggi, lontano, durante]) => pagina('Da ricontrollare: ' + nome, '?v=canarie-tenerife-gomera.es-bus-creste.2028-01-04.1-8-1-1-3-5#info', '#v-info h2', { ora: oggi + 'T09:00:00Z', async poi(p, visto) {
      const righe = 'input[id^="todo-r-"], input[id^="todo-v-"]', R = p.locator(righe), n = await R.count(), dentro = await p.locator('#piu-avanti').locator(righe).count();
      if (nome === 'dopo') { if (n || await p.locator('[data-s="Ricontrollare"]').count()) visto.dopo = n; return; }
      if (!n || (lontano ? dentro !== n : dentro)) visto.righe = [n, dentro];
      if (await p.locator('[data-s="Ricontrollare"]').textContent() !== (durante ? 'Da ricontrollare, da oggi in poi' : 'Da ricontrollare prima di partire')) visto.titolo = true;
      if (lontano && !/Dal 21 dicembre, due settimane prima/.test(await p.locator('#piu-avanti summary').innerText())) visto.quando = await p.locator('#piu-avanti summary').innerText();
      const tutti = await p.evaluate(() => TRIP.todo.filter(x => /^[rv]-/.test(x[0])).map(x => x[3].ric.al)); if (n !== tutti.filter(d => !durante || d >= oggi).length || durante && n === tutti.length) visto.quante = [n, tutti];
      const male = await p.locator('.fonte a, .voci a, .credit a[href*="viaggiaresicuri"]').evaluateAll(L => L.filter(a => a.target !== '_blank' || !/noopener/.test(a.rel) || !/noreferrer/.test(a.rel) || !/^https?:/.test(a.href)).map(a => a.outerHTML)); if (male.length) visto.link = male;
      if (durante) return;
      // Il conto della prima pagina non chiede adesso quello che ha senso guardare dopo. La spunta resta dopo aver riaperto
      const conta = async () => { await p.locator('nav.tabs a[href="#programma"]').click(); return +(await p.locator('.conto[href="#info"]').innerText()).match(/prenotare: (\d+)/)[1]; }, c = await conta(), adesso = await p.evaluate(() => TRIP.todo.filter(x => x[3].q !== 'fine').length); if (c !== adesso) visto.conto = [c, adesso];
      await p.locator('nav.tabs a[href="#info"]').click(); if (lontano) { await parte(p, 'Ricontrollare'); await p.locator('#piu-avanti summary').click(); } const id = await R.first().getAttribute('id'); await R.first().check(); await p.reload(); await p.locator('#v-info .todo').first().waitFor(); if (!await p.locator('#' + id).isChecked() || await p.locator('#v-info :checked').count() !== 1) visto.spunta = id;
    } })),
    // Una copia salvata prima di questa novità, senza rete: niente fonti, l'elenco è quello di allora e le spunte ci sono
    pagina('Da ricontrollare: una copia di prima, senza fonti', '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#info', '#v-info .todo', { memoria: { 'trip:islanda.is-ring-road.2027-07-03.7-11-2-0-3-5:ui:todo': { verifica: true } }, async poi(p, visto) {
      if (!await p.locator('#todo-verifica').isChecked()) visto.prima = 'la spunta non c\'è';
      await p.evaluate(() => { TRIP.todo = TRIP.todo.filter(x => !/^[rv]-|^ingresso/.test(x[0])).map(([k, a, b, { ric, fonte, ...c }]) => [k, a, b, c]); for (const d of TRIP.days) for (const s of d.stops) delete s.fonte; delete TRIP.ingressoFonte; if (TRIP.costo) delete TRIP.costo.fonti; });
      for (const s of ['programma', 'scopri', 'info']) { await p.locator(`nav.tabs a[href="#${s}"]`).click(); await p.locator(`#v-${s}.on h2`).first().waitFor(); if (s === 'programma') await p.locator('.acc > button').nth(1).click(); }
      if (await p.locator('.letto, .fonte, .voci, #piu-avanti, [data-s="Ricontrollare"]').count() || !await p.locator('#todo-verifica').isChecked() || !await p.locator('label[for="todo-verifica"] small').count()) visto.vecchia = true;
    } }),
    // Nel giorno e in Scopri: la data accanto al prezzo, le pagine a un tocco. E da dove vengono i prezzi del costo
    pagina('Quando e dove è stato letto', '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#programma', '#costo', { async poi(p, visto) {
      const foglio = async () => { const s = p.locator('.sheet').last(); await s.locator('.pagine a').first().waitFor(); const L = await s.locator('.pagine a').evaluateAll(L => L.map(a => [a.href, a.target, a.rel])); if (await largo(p) || L.some(([h, t, r]) => !/^https?:/.test(h) || t !== '_blank' || r !== 'noopener noreferrer')) visto.pagine = L; const t = await s.innerText(); await s.locator('[data-x]').click(); return t; };
      if (!/una stima/.test(await p.locator('#costo summary').innerText())) visto.stima = await p.locator('#costo summary').innerText();
      await p.locator('#costo summary').click(); await p.locator('[data-act="costo-fonti"]').click(); const c = await foglio(); if (!/Auto a noleggio/.test(c) || !/Letti/.test(c)) visto.costo = c;
      await p.locator('.acc > button').nth(1).click(); const L = p.locator('.day .letto'), n = await p.evaluate(() => TRIP.days[1].stops.filter(s => s.fonte).length); if (!n || await L.count() !== n) visto.giorno = [n, await L.count()];
      await L.first().click(); if (!/Da allora può essere cambiato/.test(await foglio())) visto.foglio = true;
      await p.locator('nav.tabs a[href="#scopri"]').click(); await p.locator('#v-scopri.on .sc').first().waitFor(); const F = p.locator('.luogo'); await p.locator('.sc button').first().click();
      for (let k = await p.locator('.sc').count(); k; k--) { if (await F.locator('.credit', { hasText: /^Letto ad? / }).count() !== 1 || !await F.locator('.credit', { hasText: /^Foto: / }).locator('a').count()) (visto.scopri ||= []).push(await F.locator('h3').innerText()); if (k > 1) await F.locator('.sfoglia .sf-dopo').click(); }
      // Gli autori anche tutti insieme, in fondo alla pagina
      await p.keyboard.press('Escape'); await p.locator('#crediti summary').click(); if (await p.locator('#crediti li:has(a)').count() !== await p.locator('.sc').count()) visto.autori = true;
    } }),
    pagina('Un alloggio salvato', '?v=' + CODICE + '#info', '#v-info .todo', {
      database: DOC, async poi(p, visto) {
        const mandato = [], K2 = `trip:${CODICE}:alloggi`, tieni = () => p.evaluate(k => Object.values(JSON.parse(localStorage.getItem(k) || '{}')), K2), V1 = p.locator('#v-info li:has(#todo-notte-0)'), segnata = () => p.locator('#todo-notte-0').isChecked(); p.on('request', r => { if (/Casa|ZX81/.test(decodeURIComponent(r.url()) + (r.postData() || ''))) mandato.push(r.url()); });
        await notti(p); await V1.locator('[data-act="alloggio"]').click(); await p.locator('.sheet [type=submit]').click(); if ((await tieni()).length) visto.vuoto = 'salvato senza nome';
        await p.locator('#al-nome').fill('   '); await p.locator('.sheet [type=submit]').click(); if ((await tieni()).length) visto.vuoto = 'salvati gli spazi';
        await p.locator('#al-nome').fill('Casa "Blu" <b>'); await p.locator('#al-indirizzo').fill('Hverfisgata 5, 101 Reykjavík'); await p.locator('#al-codice').fill('ZX81'); if (await largo(p)) visto.largo = 'foglio'; await p.locator('.sheet [type=submit]').click(); await p.locator('.sheet').waitFor({ state: 'detached' });
        await V1.locator('.gia', { hasText: "Casa 'Blu' b" }).waitFor(); if (!await segnata() || !/ZX81/.test(await V1.innerText())) visto.info = await V1.innerText();
        const giorno = async (ora, dove) => { await p.clock.setFixedTime(new Date(ora)); await p.goto(U + '?privacy'); await p.goto(U + '?v=' + CODICE + dove); await p.locator('#v-programma .acc').first().waitFor(); };
        const PORTA = 'https://www.google.com/maps/dir/?api=1&destination=Hverfisgata%205%2C%20101%20Reykjav%C3%ADk';
        await giorno(`${anno}-07-03T20:00:00Z`, ''); const st = p.locator('.stanotte'); if (!/Casa 'Blu' b/.test(await st.innerText()) || !/ZX81/.test(await st.innerText()) || await st.locator('a').getAttribute('href') !== PORTA) visto.stanotte = [await st.innerText(), await st.locator('a').getAttribute('href')];
        const casa = p.locator('.day .casa').first(); if (await casa.locator('a').getAttribute('href') !== PORTA || await p.locator('.day').first().locator('.base .cerca').count()) visto.giorno = await casa.innerText();
        await p.locator('.sosbtn').click(); if (!/Hverfisgata 5/.test(await p.locator('.sheet').innerText()) || !/query=Hverfisgata/.test(await p.locator('.sheet a', { hasText: 'Portami' }).getAttribute('href'))) visto.sos = await p.locator('.sheet').innerText(); await p.keyboard.press('Escape'); await p.locator('.sheet').waitFor({ state: 'detached' });
        await casa.locator('[data-act="alloggio"]').click(); await p.locator('#al-indirizzo').fill(''); await p.locator('.sheet [type=submit]').click(); const base = await p.evaluate(() => TRIP.days[0].base); await st.locator(`a[href$="destination=${encodeURIComponent(`Casa 'Blu' b, ${base}, Islanda`)}"]`).waitFor();
        // La data cambia: l'alloggio non sparisce, si dice in cima con il suo codice, e con un tocco passa alle notti nuove. Se il posto non c'è più si può solo togliere, e si conferma
        await p.evaluate(k => { const x = Object.values(JSON.parse(localStorage.getItem(k)))[0]; localStorage.setItem(k, JSON.stringify({ prima: { ...x, id: 'prima', da: x.da.replace('-07-', '-06-'), a: x.a.replace('-07-', '-06-') } })); }, K2); await giorno(`${anno}-07-03T20:00:00Z`, '');
        const vecchio = p.locator('#alloggi [data-act="alloggio"]'); if (!(await p.locator('#alloggi').innerText()).includes(`Casa 'Blu' b a ${base}: salvato dal 3 al 4 giugno, ora si dorme lì dal 3 al 4 luglio. Codice: ZX81`) || !/^A /.test(await p.locator('.stanotte b').innerText())) visto.passa = await p.locator('#alloggi').innerText();
        await vecchio.click(); if (await p.locator('#al-codice').inputValue() !== 'ZX81') visto.passa = 'foglio vuoto'; await p.locator('.sheet [type=submit]').click(); await p.locator('#alloggi').waitFor({ state: 'detached' }); if (!/Casa 'Blu'/.test(await st.innerText()) || (await tieni()).length !== 1) visto.passa = await tieni();
        await p.evaluate(k => { const x = Object.values(JSON.parse(localStorage.getItem(k)))[0], y = { ...x, id: 'altro', dove: 'Altrove', da: x.da.replace('-07-', '-08-'), a: x.a.replace('-07-', '-08-') }; localStorage.setItem(k, JSON.stringify({ altro: y })); }, K2); await giorno(`${anno}-07-03T20:00:00Z`, '');
        const box = p.locator('#alloggi'); if (!(await box.innerText()).includes(`Casa 'Blu' b ad Altrove, dal 3 al 4 agosto: nel programma quelle notti non ci sono più. Codice: ZX81`) || await p.locator('.stanotte [data-act="alloggio"]').count() !== 1) visto.rivedi = await box.innerText(); if (await largo(p)) visto.largo = 'da rivedere';
        await box.locator('button').click(); await p.locator('.sheet [data-no]').click(); if ((await tieni()).length !== 1) visto.tolto = 'senza conferma'; await box.locator('button').click(); await p.locator('.sheet [data-ok]').click(); await box.waitFor({ state: 'detached' }); if ((await tieni()).length) visto.tolto = await tieni();
        if (mandato.length) visto.mandato = mandato;
      }
    }),
    // Una nota in un giorno: resta sul telefono, si vede in Oggi e in Domani, segue il suo giorno, si manda e si riceve solo dopo un sì. Verso i siti non parte niente
    pagina('Una nota', '?v=' + CODICE, '#acc .acc', {
      database: DOC, async poi(p, visto) {
        const K2 = `trip:${CODICE}:note`, mandato = [], ascolta = x => x.on('request', r => { if (/Marco|ZX81|note=/.test(decodeURIComponent(r.url()) + (r.postData() || ''))) mandato.push(r.url()); }), tiene = (x = p) => x.evaluate(k => Object.values(JSON.parse(localStorage.getItem(k) || '{}')).map(y => y.testo), K2), foglio = p.locator('.sheet'), salva = foglio.locator('[type=submit]'), testo = p.locator('#nt-testo'), via = () => foglio.waitFor({ state: 'detached' }); ascolta(p);
        const apriGiorno = async (ora, i) => { await p.clock.setFixedTime(new Date(ora)); await p.goto(U + '?privacy'); await p.goto(U + '?v=' + CODICE); await p.locator('#acc .acc').first().waitFor(); if (i != null && !await p.locator('#day-' + i).count()) await p.locator(`#acc [data-act=acc][data-i="${i}"]`).click(); await p.evaluate(() => { window.partiti = []; navigator.share = async x => { partiti.push(x.text); }; }); };
        await apriGiorno(`${anno}-05-03T10:00:00Z`, 2); const G = p.locator('#day-2'), piu = G.locator('.scrivi');
        await piu.click(); await salva.click(); await testo.fill('  \n '); await salva.click(); if ((await tiene()).length) visto.vuota = await tiene();
        // Chi chiude senza salvare ritrova quello che ha scritto
        await testo.fill('Cena <3 "da Marco"\nZX81'); if (await largo(p)) visto.largo = 'foglio'; await p.keyboard.press('Escape'); await via(); if ((await tiene()).length) visto.bozza = 'salvata da sola'; await piu.click(); if (!/ZX81/.test(await testo.inputValue()) || !/senza salvarlo/.test(await foglio.innerText())) visto.bozza = await testo.inputValue(); await salva.click(); await via();
        await G.locator('.appunto', { hasText: "Cena ‹3 'da Marco'" }).waitFor(); await piu.click(); if (await testo.inputValue()) visto.seconda = await testo.inputValue(); await testo.fill('Parcheggio'); await salva.click(); await via(); await p.locator('#acc .acc').nth(2).locator('.ro', { hasText: '2 note' }).waitFor(); if ((await tiene()).length !== 2 || await largo(p)) visto.due = await tiene();
        await G.locator('.appunto', { hasText: 'Parcheggio' }).locator('[data-act=nota]').click(); await testo.fill('Parcheggio 2'); await salva.click(); await via(); if ((await tiene()).join() !== "Cena ‹3 'da Marco'\nZX81,Parcheggio 2") visto.cambiata = await tiene();
        // Si manda quella scelta: il messaggio si legge da solo, e il calendario non le porta
        await G.locator('.appunto', { hasText: 'Marco' }).locator('[data-act="nota-manda"]').click(); if (await foglio.locator('input:checked').count() !== 1) visto.manda = 'non è una sola'; await salva.click(); await via(); const T1 = await p.evaluate(() => partiti.at(-1)); if (!/^Una nota per il viaggio: .+\n\nGiorno 3, .+: .+\nCena ‹3 'da Marco'\nZX81\n\nPer salvarla/.test(T1) || /Parcheggio/.test(T1) || !/\/\?v=\w+#note=[\w-]+f$/.test(T1)) visto.testo = T1;
        const scarica = p.waitForEvent('download'); await p.locator('[data-act="ics"]').first().click(); if (/ZX81/.test(fs.readFileSync(await (await scarica).path(), 'utf8'))) visto.calendario = 'c\'è una nota';
        // In viaggio: domani la sera prima, oggi in cima
        await apriGiorno(`${anno}-07-04T20:00:00Z`); if (!/ZX81/.test(await p.locator('.domani').innerText())) visto.domani = await p.locator('.domani').innerText(); await apriGiorno(`${anno}-07-05T09:00:00Z`); if (await p.locator('.adesso').evaluate(e => e.previousElementSibling?.className) !== 'lnk scrivi' || await p.locator('.appunto').count() < 2) visto.oggi = await p.locator('.adesso').evaluate(e => e.previousElementSibling?.className);
        // Il viaggio cambia data: la nota segue il giorno. Se il giorno non c'è più si dice, e si sposta senza riscriverla
        await p.evaluate(k => { const x = JSON.parse(localStorage.getItem(k)), [a, b] = Object.values(x); a.d = a.d.replace('-07-', '-06-'); Object.assign(b, { t: 'Un giorno tolto', d: b.d.replace('-07-', '-09-') }); localStorage.setItem(k, JSON.stringify(x)); }, K2); await apriGiorno(`${anno}-05-03T10:00:00Z`, 2);
        if (!/Scritta per il 5 giugno: questo giorno si è spostato/.test(await G.innerText()) || !/Parcheggio 2 Scritta per il 5 settembre, «Un giorno tolto»/.test(await p.locator('#note').innerText()) || await largo(p)) visto.spostata = [await p.locator('#note').innerText()];
        await p.locator('#note [data-act=nota]').click(); await p.locator('#nt-giorno').selectOption('1'); await salva.click(); await p.locator('#note').waitFor({ state: 'detached' }); await p.locator('#acc .acc').nth(1).locator('.ro', { hasText: 'una nota' }).waitFor();
        await G.locator('.appunto [data-act=nota]').click(); await foglio.locator('[data-togli]').click(); await foglio.last().locator('[data-no]').click(); if ((await tiene()).length !== 2) visto.tolta = 'senza conferma'; await foglio.locator('[data-togli]').click(); await foglio.last().locator('[data-ok]').click(); await G.locator('.appunto').waitFor({ state: 'detached' }); if ((await tiene()).join() !== 'Parcheggio 2') visto.tolta = await tiene();
        // L'altro telefono: niente prima del sì, si aggiunge alle sue, non due volte, e un link tagliato non porta niente. Il messaggio si può incollare anche nel modulo dell'alloggio
        const link = T1.match(/#note=.*$/)[0], q = await apri('?v=' + CODICE + link, { database: DOC }), P2 = q.p, F2 = P2.locator('.sheet'), va = h => P2.evaluate(h => { location.hash = h; }, h); ascolta(P2);
        try {
          await F2.waitFor(); if ((await tiene(P2)).length || !/ZX81/.test(await F2.innerText()) || await largo(P2)) visto.arrivo = await F2.innerText(); await F2.locator('[data-no]').click(); if ((await tiene(P2)).length || new URL(P2.url()).hash) visto.no = P2.url();
          await P2.evaluate(k => localStorage.setItem(k, JSON.stringify({ a: { id: 'a', testo: 'Mia', d: TRIP.days[2].d, t: TRIP.days[2].t } })), K2); await P2.reload(); await P2.locator('#acc .acc').first().waitFor(); await va(link); await F2.locator('[type=submit]').click(); await F2.waitFor({ state: 'detached' }); if ((await tiene(P2)).join() !== "Mia,Cena ‹3 'da Marco'\nZX81" || new URL(P2.url()).hash) visto.ricevuta = await tiene(P2);
          await va(link); await P2.locator('.toast', { hasText: 'già su questo telefono' }).waitFor(); await va(link.slice(0, -9)); await P2.locator('.toast', { hasText: 'non è intero' }).waitFor(); if (await F2.count() || (await tiene(P2)).length !== 2) visto.dueVolte = await tiene(P2);
          await P2.evaluate(k => localStorage.removeItem(k), K2); await P2.reload(); await P2.locator('nav.tabs a[href="#info"]').click(); await notti(P2); await P2.locator('#v-info [data-act="alloggio"]').first().click(); await P2.locator('#al-nome').evaluate((e, t) => { const d = new DataTransfer(); d.setData('text', t); e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, T1); await F2.locator('text=Nota ricevuta').waitFor(); await F2.locator('[type=submit]').click(); if ((await tiene(P2)).length !== 1) visto.incollata = await tiene(P2); if (q.errori.length) visto.errori = q.errori;
        } finally { await q.chiudi(); }
        if (mandato.length) visto.mandato = mandato;
      }
    }),
    // L'immagine ricordo: dall'ultimo giorno, con le parole che si disegnano davvero. Le foto si scelgono, ne resta sempre almeno una, e senza foto si fa lo stesso
    pagina('Il ricordo del viaggio', '?v=' + CODICE, '#acc .acc', {
      database: DOC, async poi(p, visto) {
        const carta = p.locator('.conto[data-act="ricordo"]'), img = p.locator('.ricordo > img'), giorno = async d => { await p.clock.setFixedTime(new Date(`${anno}-07-${d}T09:00:00Z`)); await p.reload(); await p.locator('#acc .acc').first().waitFor(); };
        await p.context().addInitScript(() => { window.parole = []; for (const f of ['fillText']) { const fai = CanvasRenderingContext2D.prototype[f]; CanvasRenderingContext2D.prototype[f] = function (t, ...x) { parole.push(t); const w = this.measureText(t).width, a = { center: w / 2, right: w }[this.textAlign] || 0, m = this.getTransform(), k = m.a; if (this.canvas.width === 1080 && !m.b && (m.e + (x[0] - a) * k < 0 || m.e + (x[0] - a + w) * k > 1080)) parole.push('FUORI ' + t); return fai.call(this, t, ...x); }; } });
        const apri = async () => { await p.evaluate(() => { parole.length = 0; }); const prima = await img.count() && await img.getAttribute('src'); return async () => { await p.waitForFunction(q => { const i = document.querySelector('.ricordo > img'); return i?.complete && i.src !== q; }, prima || null); return { t: (await p.evaluate(() => parole)).join(' '), l: await img.evaluate(i => [i.naturalWidth, i.naturalHeight].join('x')) }; }; };
        const dopo = async fai => { const w = await apri(); await fai(); return w(); }, scelte = () => p.locator('.francobolli [aria-pressed="true"]').allInnerTexts(), chiudi = async () => { await p.keyboard.press('Escape'); await p.locator('.sheet').waitFor({ state: 'detached' }); };
        await giorno(12); if (await carta.count()) visto.presto = 'si vede prima dell\'ultimo giorno'; await giorno(13); await carta.waitFor(); await giorno(20);
        // A viaggio finito non si dice più che cosa controllare prima di partire, né di scegliere le facoltative
        if (/prima di partire|Attività facoltative/.test(await p.locator('#v-programma').innerText())) visto.finito = 'parla ancora della partenza';
        // Senza timbri: i luoghi del programma, e l'immagine non dice che sono stati visti
        let r = await dopo(() => carta.click()); if (r.l !== '1080x1920' || !/Il nostro viaggio/.test(r.t) || !r.t.includes(`Islanda · 3–13 luglio ${anno}`) || !/11 .*giorni|giorni 11/.test(r.t) || !/notti/.test(r.t) || /vist/.test(r.t) || !/Vík/.test(r.t) || !/Foto: .+\(/.test(r.t) || /FUORI|undefined|NaN|Partenza/.test(r.t)) visto.senza = r;
        if ((await scelte()).length !== 3 || await largo(p)) visto.tre = await scelte(); await chiudi();
        // Con i timbri: solo quelli, e quanti sono
        await p.evaluate(k => { const S = TRIP.scopri.slice(0, 5).map(s => TRIP.days.flatMap(d => d.stops).find(x => x.foto === s.k).id); localStorage.setItem(k, JSON.stringify(Object.fromEntries(S.map(id => [id, { id, t: 1 }])))); }, `trip:${CODICE}:timbri`); await giorno(20);
        r = await dopo(() => carta.click()); if (!/luoghi visti 5/.test(r.t) || await p.locator('.francobolli button').count() !== 5) visto.timbri = r.t;
        const libero = p.locator('.francobolli [aria-pressed="false"]').first(), nome = await libero.innerText(); r = await dopo(() => libero.click()); if ((await scelte()).length !== 3 || !(await scelte()).includes(nome) || !r.t.replace(/ /g, '').includes(nome.replace(/\s/g, ''))) visto.cambio = [nome, await scelte(), r.t];
        for (let i = 0; i < 2; i++) await dopo(() => p.locator('.francobolli [aria-pressed="true"]').first().click()); await p.locator('.francobolli [aria-pressed="true"]').click(); if ((await scelte()).length !== 1) visto.ultima = await scelte();
        const [f] = await Promise.all([p.waitForEvent('download'), p.locator('.ricordo a[download]').click()]); if (f.suggestedFilename() !== 'ring-road-e-fiordi-occidentali.jpg' || fs.readFileSync(await f.path()).readUInt16BE(0) !== 0xffd8) visto.file = f.suggestedFilename(); await chiudi();
        // Le foto di chi viaggia: prendono il posto di quelle dell'app, girate per il verso giusto e senza autore. Una che non si apre si dice. Chiudendo restano, ricaricando no: non si salvano
        r = await dopo(() => carta.click()); const file = p.locator('.sheet [type="file"]'), jpg = n => ({ name: n + '.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(FOTO, 'base64') });
        const una = p.locator('.francobolli:not(.mie) [aria-pressed="false"]'); for (let i = 0; i < 2; i++) await dopo(() => una.first().click()); r = await dopo(() => file.setInputFiles([jpg('a')])); let S = await scelte(); if (S.length !== 3 || S[0] !== 'La tua foto 1' || !/Foto: /.test(r.t) || /La tua/.test(r.t)) visto.mia = [S, r.t];
        const verso = await p.locator('.mie img').evaluate(i => i.naturalWidth + 'x' + i.naturalHeight); if (verso !== '30x20') visto.verso = verso;
        r = await dopo(() => file.setInputFiles([jpg('b'), { name: 'c.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('non è una foto') }, jpg('d'), jpg('e')])); S = await scelte(); if (S.length !== 3 || S.some(x => !/^La tua foto/.test(x)) || await p.locator('.mie button').count() !== 4 || /Foto:|undefined/.test(r.t) || !/Una foto non si apre/.test(await p.locator('.toast').innerText()) || await largo(p)) visto.mie = [S, r.t];
        await chiudi(); r = await dopo(() => carta.click()); if (JSON.stringify(await scelte()) !== JSON.stringify(S)) visto.riaperto = await scelte(); await chiudi(); await giorno(20); r = await dopo(() => carta.click()); if (await p.locator('.mie button').count() || await p.evaluate(() => /mia-|data:image/.test(JSON.stringify({ ...localStorage })))) visto.salvate = 'le foto sono rimaste'; await chiudi();
        // Dove il telefono sa mandare i file parte solo l'immagine. E senza rete e senza foto si fa con la mappa e basta
        await p.context().route(/\/(foto|img)\//, x => x.abort()); await giorno(20);   // riaperto: se no le foto sono ancora nella memoria della pagina
        await p.evaluate(() => { navigator.canShare = () => true; navigator.share = async x => { window.partita = [x.files.length, x.files[0].type, x.text, x.url].join(); }; });
        r = await dopo(() => carta.click()); await p.locator('.ricordo [data-manda]').click(); const m = await p.evaluate(() => partita); if (m !== '1,image/jpeg,,') visto.mandata = m; if (/Foto:/.test(r.t) || !/Le foto non si sono caricate/.test(await p.locator('.ricordo').innerText())) visto.foto = r.t;
      }
    }),
    // Le foto della prima pagina cambiano da sole: si fermano toccando il nome del posto, restano ferme anche alla domanda dopo, e ripartono
    pagina('Le foto della prima pagina si fermano', '#1', '.testa .dove span', { altro: { reducedMotion: 'no-preference' }, async poi(p, visto) {
      const f = p.locator('.ferma'), foto = () => p.locator('.scena img').last().getAttribute('src'), cambia = async (era, ms) => p.waitForFunction(e => [...document.querySelectorAll('.scena img')].at(-1)?.getAttribute('src') !== e, era, { timeout: ms }).then(() => true, () => false);
      if (await f.getAttribute('aria-label') !== 'Ferma le foto') visto.nome = await f.getAttribute('aria-label'); let a = await foto(); if (!await cambia(a, 12000)) visto.gira = 'non cambiano';
      const r = await p.locator('.dove').boundingBox(); await p.mouse.click(r.x + 12, r.y + r.height / 2); if (await f.getAttribute('aria-label') !== 'Fai scorrere le foto') visto.tocca = 'toccando il nome non si ferma';
      await p.waitForTimeout(1000); a = await foto(); if (await cambia(a, 6500)) visto.ferma = 'cambia ancora';
      await f.focus(); await p.keyboard.press('Enter'); if (!await cambia(a, 4000) || await f.getAttribute('aria-label') !== 'Ferma le foto') visto.riparte = 'non riparte';
    } }),
    // A caso davvero: aprendo sei volte non torna sempre la stessa, e di fila non ci sono due foto dello stesso paese. Niente righe sopra la foto: sembravano la barra delle foto
    pagina('Le foto delle domande sono a caso, un paese alla volta', '#1', '.testa .dove span', { memoria: { [K]: RISPOSTE }, async poi(p, visto) {
      const prime = new Set; for (let i = 0; i < 6; i++) { await p.reload(); await p.locator('.scena img').first().waitFor(); prime.add(await p.locator('.scena img').last().getAttribute('src')); } if (prime.size < 3) visto.prime = [...prime];
      const L = await p.evaluate(() => new Promise(f => { const g = Scena.gira; Scena.gira = L => { Scena.gira = g; g(L); f(L.map(x => x.meta)); }; location.hash = '#2'; })), paesi = new Set(L).size; if (paesi < 5 || new Set(L.slice(0, paesi)).size !== paesi) visto.paesi = L;
      if (await p.locator('.passi').count() || !/^Domanda 2 di 6$/.test(await p.locator('#quale').innerText())) visto.righe = true;
    } }),
    // Due viaggi con la stessa copertina uno dopo l'altro: la foto dopo è comunque un'altra (prima si restava fermi lì, una volta su sette)
    pagina('Le foto della prima pagina non si inceppano su due copertine uguali', '#1', '.testa .dove span', { altro: { reducedMotion: 'no-preference' }, async poi(p, visto) {
      await p.evaluate(() => { const uno = (nome, x) => ({ url: Foto.url('islanda', x), nome, credito: '', giorni: 1 }); Scena.gira([uno('A', 'jokulsarlon'), uno('B', 'jokulsarlon'), uno('C', 'skogafoss')]); });
      const nome = p.locator('.testa .dove span'); await nome.filter({ hasText: /^[AC], 1/ }).waitFor({ timeout: 3500 }).catch(() => { visto.subito = 'la prima foto non arriva subito'; }); await nome.filter({ hasText: 'A, 1' }).waitFor({ timeout: 9000 }).catch(() => { visto.prima = true; }); await nome.filter({ hasText: 'C, 1' }).waitFor({ timeout: 14000 }).catch(() => { visto.inceppata = true; });
    } }),
    // «Siamo stanchi», chiesto al viaggio: c'è il pulsante che rifà il programma di oggi, e si apre. Prima di partire no
    pagina('Chiedi al viaggio: quando la giornata va storta si rifà il programma', '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#programma', '#acc .acc', { ora: '2027-07-05T14:00:00Z', async poi(p, visto) {
      const chiedi = async q => { await p.locator('[data-act="domanda"]').first().click(); await p.locator('#do-q').fill(q); await p.locator('.av-form [type=submit]').click(); return p.locator('.av-esito').innerText(); }, b = p.locator('.av-esito [data-act="ritardo"]');
      const t = await chiedi('siamo stanchi'); if (!/Rifate il programma di oggi/.test(t) || /non lo dice/.test(t)) visto.stanchi = t; if (await b.evaluate(e => { const s = getComputedStyle(e); return s.color === s.backgroundColor; })) visto.colore = 'scritta dello stesso colore del fondo'; await b.click(); await p.locator('.sheet h3, .sheet h2').filter({ hasText: 'Siamo in ritardo' }).waitFor({ timeout: 5000 }); await p.keyboard.press('Escape'); await p.locator('.sheet').waitFor({ state: 'detached' });
      const n = await chiedi('dove dormiamo stanotte?'); if (await b.count() || !/Barðaströnd/.test(n)) visto.notte = n;
      await p.clock.setFixedTime(new Date('2027-06-01T10:00:00Z')); await p.reload(); await p.locator('#acc .acc').first().waitFor(); await chiedi('siamo stanchi'); if (await b.count()) visto.prima = 'il pulsante c\'è anche prima di partire';
    } }),
    // L'app arriva in due parti (avvio.js). Il titolo si vede prima ancora della prima, e quando arriva la domanda non si sposta
    pagina('Due parti: il titolo si vede subito e non si sposta', '?privacy', 'main h2', { async poi(p, visto) {
      let apri; const via = new Promise(f => { apri = f; }); await p.context().route('**/crea.js', async r => { await via; await r.continue(); }); await p.goto(U, { waitUntil: 'commit' }); const h = p.locator('#crea h2'); await h.waitFor(); await p.waitForTimeout(300);
      if (await h.innerText() !== 'Che viaggio vuoi fare?' || await p.locator('.quale').count()) visto.prima = await p.locator('main').innerText(); const era = await h.boundingBox(); apri(); await p.locator('.quale').waitFor(); const ora = await h.boundingBox(); if (Math.abs(era.y - ora.y) > 1) visto.salta = [era.y, ora.y];
    } }),
    pagina('Due parti: se la prima non arriva si dice, e il titolo da solo non resta lì', '?privacy', 'main h2', { atteso: /^Error: crea\.js/, async poi(p, visto) {
      await p.context().route('**/crea.js', r => r.abort()); await p.goto(U); await p.getByText('Non riesco ad aprire la pagina').waitFor(); if (await p.locator('#crea').isVisible() || !await p.locator('button', { hasText: 'Riprova' }).isVisible()) visto.resta = await p.locator('main').innerText();
    } }),
    // Chi scrive o tocca prima che sia arrivata la seconda: si aspetta sulla pagina dov'è, lo si dice, e poi si va dove voleva
    pagina('Due parti: chi tocca prima della seconda la aspetta, e la frase non si perde', '?privacy', 'main h2', { async poi(p, visto) {
      let apri; const via = new Promise(f => { apri = f; }); await p.context().route('**/ritocchi.js', async r => { await via; await r.continue(); }); await p.goto(U, { waitUntil: 'commit' }); await p.locator('.quale').waitFor();
      await p.locator('[data-v="5"]').click(); await p.locator('.quale', { hasText: 'Domanda 2' }).waitFor(); await p.evaluate(() => { location.hash = '1'; }); await p.locator('.quale', { hasText: 'Domanda 1' }).waitFor();   // le domande vanno avanti anche senza
      await p.locator('#rc-t').fill('Una settimana a maggio in due, mare e paesini'); await p.locator('.racconta button').click(); await p.locator('.toast', { hasText: 'Un momento, sto caricando' }).waitFor(); if (!await p.locator('.quale').isVisible()) visto.via = 'la pagina è sparita prima del tempo';
      apri(); await p.locator('h2', { hasText: 'Controlla se abbiamo capito' }).waitFor(); if (!/Una settimana a maggio in due, mare e paesini/.test(await p.locator('.rcf').innerText())) visto.frase = await p.locator('.rcf').innerText(); if (await p.locator('.toast').count()) visto.avviso = 'resta';
    } }),
    pagina('Due parti: se la seconda non arriva le domande e le mete restano, e aprendo un viaggio si dice', '?privacy', 'main h2', { atteso: /^Error: voli\.js/, async poi(p, visto) {
      await p.context().route('**/voli.js', r => r.abort()); await p.goto(U + '#mete'); await p.locator('#mete-l a').first().click(); const carta = p.locator('#crea a[href^="#scheda-"]:visible').first(); await carta.waitFor(); await p.waitForTimeout(400);
      if (await p.getByText('Non riesco').count()) visto.presto = 'lo dice prima che serva'; await carta.click(); await p.getByText('Non riesco ad aprire la pagina').waitFor(); if (!await p.locator('[data-riprova]').isVisible()) visto.riprova = 'manca';
    } }),
    // La pagina di un viaggio invita prima di avvertire: nelle righe chiuse niente conto degli avvisi, tre note di stagione in vista, di quanto si supera il budget
    pagina('Un viaggio: gli avvisi stanno dentro i giorni, le note di stagione sono corte, chi è solo non ha compagni', '?privacy', 'main h2', { async poi(p, visto) {
      await p.evaluate(() => { localStorage.setItem('crea-viaggi:risposte', JSON.stringify({ mese: 1, giorni: 12, budget: 1, clima: 2, selvaggio: 3, fatica: 2 })); localStorage.setItem('crea-viaggi:chi', '{"persone":1}'); });
      await p.goto(U + '#viaggio-th-capitali-del-siam'); await p.locator('.gente output').waitFor(); if (/avvis/.test((await p.locator('.pday summary').allInnerTexts()).join())) visto.conta = 'gli avvisi si contano ancora'; if (!await p.locator('.pday .avv').count()) visto.persi = 'nei giorni non ci sono più avvisi';
      const v = p.locator('.stagione li:visible'), tutte = await p.locator('.stagione li').count(); if (tutte < 4 || await v.count() !== 3) visto.note = [tutte, await v.count()]; await p.locator('.presenta [data-sapere]').click(); if (await v.count() !== tutte) visto.apre = await v.count();
      const m = p.locator('.insintesi [data-manda]'); if (await m.innerText() !== 'Manda a un amico') visto.solo = await m.innerText(); await p.locator('[data-gente="1"]').click(); if (!/chi viene con te/.test(await m.innerText())) visto.due = await m.innerText();
      await p.evaluate(() => localStorage.setItem('crea-viaggi:risposte', JSON.stringify({ mese: 6, giorni: 8, budget: 0, clima: 2, selvaggio: 3, fatica: 2 }))); await p.reload(); await p.evaluate(() => { location.hash = 'viaggio-tr-costa-licia'; }); await p.locator('.ptx h2', { hasText: 'licia' }).waitFor(); if (!/Costa circa \d+ € al giorno più del budget/.test((await p.locator('.presenta .attenti').innerText()).replace(/\u00a0/g, ' '))) visto.budget = await p.locator('.presenta .attenti').innerText();
    } }),
    // Oggi, in viaggio: la corsa di adesso ha il testo sotto e largo, la sera domani viene prima delle note, l'ultimo giorno non si chiede di domani, chi si è fatto male vede i numeri
    pagina('Oggi: testo largo, domani la sera, e i numeri a chi si è fatto male', '?privacy', 'main h2', { async poi(p, visto) {
      const V = '?v=turchia-licia.tr-costa-licia.2027-06-05.6-8-1-2-3-2', vai = async ora => { await p.clock.setFixedTime(new Date(ora)); await p.goto(U + '?privacy'); await p.goto(U + V); await p.locator('.adesso').waitFor(); };
      await vai('2027-06-07T08:10:00Z'); const m = await p.evaluate(() => { const r = x => document.querySelector(x).getBoundingClientRect(), l = r('.adesso .ora'), t = r('.adesso .ora .dice'), b = r('.adesso .ora .btn'); return { largo: t.width / l.width, sotto: t.top >= b.bottom - 8, notte: document.querySelector('.oggi + .facts').innerText }; }); if (m.largo < .85 || !m.sotto || !/Stanotte\s*Kaş/.test(m.notte)) visto.corsa = m; if (!/Attenzione:/.test(await p.locator('.adesso .ora').innerText())) visto.avviso = 'manca';
      await p.locator('[data-act="domanda"]').first().click(); await p.locator('#do-q').fill('mi sono fatto male'); await p.locator('#do-q').press('Enter'); if (!await p.locator('.av-risp a[href="tel:112"]').count() || /non lo dice/.test(await p.locator('.av-esito').innerText())) visto.male = await p.locator('.av-esito').innerText();
      await p.locator('#do-q').fill('piove'); await p.locator('#do-q').press('Enter'); if (!await p.locator('.av-esito [data-act="ritardo"]').count()) visto.piove = await p.locator('.av-esito').innerText();
      await p.locator('#do-q').fill('ci siamo persi'); await p.locator('#do-q').press('Enter'); await p.locator('.av-esito [data-act="sos"]').click(); await p.locator('[data-sos-loc]').waitFor();
      await vai('2027-06-08T18:30:00Z'); if (!await p.evaluate(() => !!(document.querySelector('.domani').compareDocumentPosition(document.querySelector('[data-act="nota"]')) & 4))) visto.sera = 'domani viene dopo le note'; await vai('2027-06-12T05:30:00Z'); if (/domani/.test(await p.locator('.alviaggio').first().innerText())) visto.ultimo = 'si chiede di domani';
    } }),
    // Sulla scheda l'etichetta e il cuore non coprono mai il nome, anche a 320 px con una destinazione dal nome lungo
    pagina('Proposte: l\'etichetta e il cuore non coprono il nome del viaggio', '?privacy', 'main h2', { async poi(p, visto) {
      await p.setViewportSize({ width: 320, height: 844 }); await p.evaluate(() => localStorage.setItem('crea-viaggi:risposte', JSON.stringify({ mese: 11, giorni: 4, budget: 1, clima: 1, selvaggio: 3, fatica: 3 }))); await p.goto(U + '#proposte'); await p.locator('.primo').waitFor();
      const L = await p.evaluate(() => [...document.querySelectorAll('.prop.corta')].flatMap(a => { const t = a.querySelector('.ptx').getBoundingClientRect(), f = a.querySelector('.pfoto').getBoundingClientRect(); return [...a.querySelectorAll('.primo, .pfoto + button')].filter(e => e.getBoundingClientRect().bottom > t.top + 1).map(e => e.className).concat(t.top < f.top || t.bottom > f.bottom ? ['fuori dalla foto'] : []); })); if (L.length) visto.coperto = L;
    } }),
    // «Cambia qualcosa» offre solo i bottoni che portano a un cambio, e dice gli altri in una riga; un posto si toglie chiamandolo per nome
    pagina('Cambia qualcosa: solo i bottoni che servono, e si toglie un posto', '?privacy', 'main h2', { async poi(p, visto) {
      await p.route(/workers\.dev/, r => r.abort()); await p.evaluate(() => localStorage.setItem('crea-viaggi:risposte', JSON.stringify({ mese: 6, giorni: 5, budget: 1, clima: 2, selvaggio: 3, fatica: 2 }))); await p.goto(U + '#scheda-ro-brasov-e-castelli'); await p.locator('.nonqui').waitFor({ state: 'attached' }); await p.locator('[data-cambia]').first().click(); await p.locator('.nonqui').waitFor();
      const si = await p.locator('[data-cb="voglia"]').allInnerTexts(), no = await p.locator('.nonqui').innerText(); if (!si.length || si.some(t => no.includes(t.toLowerCase()))) visto.bottoni = [si, no];
      for (const k of await p.locator('[data-cb="voglia"]').evaluateAll(L => L.map(b => b.dataset.val))) { const b = p.locator(`[data-cb="voglia"][data-val="${k}"]`); await b.click(); await p.locator('.cambi-l li').first().waitFor(); await b.click(); }
      for (const [q, n, t] of [['meno castelli', 3, /meno castelli\. Il viaggio ne ha/], ['troppo faticoso', 11, /giornate più tranquille\. Si fa togliendo/], ['meno musei', 0, /meno musei\. Ma in questo viaggio non ce ne sono/]]) { await p.locator('#cambia-t').fill(q); await p.locator('#cambia-t').press('Enter'); await p.locator('.capito', { hasText: 'Abbiamo capito' }).waitFor(); const c = await p.locator('.capito').innerText(), k = await p.locator('div.togliere [data-cb="togli"]').count(); if (!t.test(c) || k !== n) visto[q] = [c, k]; }
      await p.locator('#cambia-t').fill('meno castelli'); await p.locator('#cambia-t').press('Enter'); await p.locator('div.togliere button', { hasText: 'Bran' }).click(); await p.locator('.cambi-l li').first().waitFor(); if (await p.locator('div.togliere').count()) visto.genere = 'la scelta resta aperta';
      await p.locator('#cambia-t').fill('non voglio andare a Bran'); await p.locator('#cambia-t').press('Enter'); await p.locator('.cambi-l li').first().waitFor(); const t = await p.locator('.cambia').innerText(); if (!/togliere «Il castello di Bran»/.test(t) || !/Da togliere/.test(t) || !/Senza «Il castello di Bran»/.test(t)) visto.bran = t.slice(0, 600);
      if (await p.locator('.cambi-l .va [data-val="ro-bran"]').count()) visto.tienilo = 'si offre di tenere quello da togliere'; await p.locator('[data-cb="nonvia"]').click(); await p.locator('.togliere > summary').click(); await p.locator('[data-cb="togli"]', { hasText: 'Bran' }).click(); await p.locator('.cambi-l li').first().waitFor();
      await p.locator('[data-cb="guarda"]').first().click(); await p.locator('[data-cb="accetta"]').click(); await p.locator('.cambia [data-cb="era"]').waitFor(); if (/castello di Bran/.test(await p.locator('.pday').allInnerTexts().then(L => L.join()))) visto.resta = 'Bran c\'è ancora';
    } }),
    // Un letto in meno: la proposta lo dice, e una volta accettata le notti sono davvero in meno posti. Chi dorme già sempre lì, o viaggia di notte, ha una risposta vera
    pagina('Cambia qualcosa: meno cambi d\'albergo, niente notti in treno, più castelli', '?privacy', 'main h2', { async poi(p, visto) {
      await p.route(/workers\.dev/, r => r.abort()); await p.evaluate(() => localStorage.setItem('crea-viaggi:risposte', JSON.stringify({ mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 2 })));
      const apri = async (id, q) => { await p.goto(U + '?x=' + id + '#scheda-' + id); await p.locator('[data-cambia]').first().click(); await p.locator('#cambia-t').fill(q); await p.locator('#cambia-t').press('Enter'); await p.locator('.capito').waitFor(); return p.locator('.capito').innerText(); };
      let c = await apri('no-lofoten-piano', 'non voglio cambiare albergo ogni notte'); await p.locator('.cambi-l li').first().waitFor(); const t = await p.locator('.cambi-l li').first().innerText(); if (!/«Meno cambi d'albergo»/.test(c) || !/^Un cambio d'albergo in meno/.test(t) || !/Si dorme altrove/.test(t)) visto.letti = [c, t];
      await p.locator('[data-cb="guarda"]').first().click(); await p.locator('[data-cb="accetta"]').click(); await p.locator('.cambia [data-cb="era"]').waitFor(); const dove = await p.locator('#app, main').first().innerText(); if (!/Svolvær e Leknes/.test(dove) || !/Leknes \(3\)/.test(dove) || /Reine \(\d/.test(dove)) visto.accettato = dove.slice(0, 500);
      c = await apri('no-tromso-inverno', 'troppi alberghi'); if (!/Qui si dorme già sempre nello stesso posto/.test(c)) visto.gia = c;
      c = await apri('th-kwai-e-andamane', 'niente notti in treno'); await p.locator('.cambia', { hasText: 'Ma un altro viaggio' }).waitFor(); if (!/«Niente notti in viaggio»/.test(c) || !/notti? in viaggio in meno/.test(await p.locator('.cambia').innerText())) visto.notte = await p.locator('.cambia').innerText();
      c = await apri('pt-lisbona-porto-treno', 'più castelli'); await p.locator('.cambi-l li').first().waitFor(); if (!/«Più templi e castelli»/.test(c) || !/castello/i.test(await p.locator('.cambi-l li').first().innerText())) visto.castelli = c;
    } }),
    // Quello che la frase dice resta nelle proposte: la zona, in quanti si è, il posto nominato
    pagina('La frase nelle proposte: la zona, i prezzi per quanti si è, il posto nominato', '', '.quale', { async poi(p, visto) {
      const scrivi = async t => { await p.evaluate(() => localStorage.clear()); await p.goto(U); await p.locator('#rc-t').fill(t); await p.locator('.racconta button').click(); await p.locator('.rcf').waitFor(); for (let i = 0; i < 6 && /racconto/.test(p.url()); i++) { await p.locator('[data-rc=fine]').click(); await p.waitForTimeout(300); if (!/racconto/.test(p.url())) break; await p.locator('.rc.manca [data-rc]').first().click(); } await p.locator('.proposte').first().waitFor(); };
      await scrivi('Templi in Asia a gennaio, 12 giorni, siamo in quattro, 100 euro al giorno a testa, al caldo'); const mete = await p.locator('.prop .hand').allInnerTexts(); if (!mete.length || mete.some(m => !/Nepal|Thai|Viet|Sri|Giap|Georg|turca/.test(m))) visto.zona = mete;
      if (!/in quattro/.test(await p.locator('.prop').first().innerText())) visto.quanti = await p.locator('.prop').first().innerText();
      await p.locator('.risposte [data-ovunque]').click(); if (await p.evaluate(() => 'dove' in JSON.parse(localStorage.getItem('crea-viaggi:risposte')))) visto.ovunque = 'cerca ancora solo in Asia'; await p.locator('[data-prima]').click(); if (!await p.locator('.risposte [data-ovunque]').count()) visto.torna = 'non torna in Asia';
      await scrivi('Vorrei vedere l\'aurora boreale a febbraio, una settimana, in due, 100 euro al giorno a testa'); const a = p.locator('.rcm a[href="#mete-norvegia-nord"]'); if (!await a.count() && !(await p.locator('.prop .hand').allInnerTexts()).some(m => /Norvegia del nord/.test(m))) visto.aurora = 'dimenticata';
    } }),
    // Il libro arriva dopo i giorni: il suo posto c'è già. Se non arriva il viaggio si apre lo stesso, e il posto si chiude
    pagina('Due parti: in un viaggio il libro arriva dopo e i giorni non si spostano', '?privacy', 'main h2', { async poi(p, visto) {
      const V = '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#programma', y = () => p.evaluate(() => document.getElementById('acc').getBoundingClientRect().top + scrollY); let apri; const via = new Promise(f => { apri = f; }); await p.context().route('**/esperimenti.js', async r => { await via; await r.continue(); });
      await p.goto(U + V, { waitUntil: 'commit' }); await p.locator('#acc .acc').first().waitFor(); await p.waitForTimeout(500); if (await p.locator('[data-esp-book]').count()) visto.presto = 'il libro c\'è già'; const era = await y(); apri(); await p.locator('#v-programma [data-esp-book]').waitFor(); await p.waitForTimeout(400); if (Math.abs(await y() - era) > 2) visto.salta = [era, await y()];
    } }),
    pagina('Due parti: senza il libro il viaggio si apre lo stesso', '?privacy', 'main h2', { async poi(p, visto) {
      await p.context().route('**/esperimenti.js', r => r.abort()); await p.goto(U + '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#programma'); await p.locator('#acc .acc').first().waitFor(); await p.waitForFunction(() => document.documentElement.classList.contains('senzalibro')); if (await p.locator('.postolibro').isVisible()) visto.buco = true;
      await p.locator('nav.tabs a[href="#scopri"]').click(); await p.locator('.album').waitFor(); await p.locator('.album button').first().click(); await p.locator('.luogo').waitFor(); if (await p.locator('[data-esp-saga]').count()) visto.saga = 'un pulsante che non apre niente';
    } }),
    // Un viaggio ritirato (percorsi.json, "retired") non è più nell'elenco: chi apre il link di un amico, o la sua scheda, lo legge in cima a tutte le mete, una volta sola
    ...['#apri-is-ritirato.9-10-1-2-3-2.p2', '#scheda-is-ritirato'].map(h => pagina('Un link a un viaggio che non c\'è più lo dice: ' + h.slice(0, 8), h, '#mete-l a', { async poi(p, visto) {
      const n = p.locator('main .nota'), t = await n.innerText().catch(() => ''); if (!/non si propone più\. Qui ci sono tutti gli altri/.test(t) || !p.url().endsWith('#mete') || await largo(p)) visto.nota = [t, p.url()];
      await p.locator('#mete-l a').first().click(); await p.waitForFunction(() => /#mete-./.test(location.hash)); await p.evaluate(() => { location.hash = 'mete'; }); await p.locator('#mete-l a').first().waitFor(); if (await n.count()) visto.resta = await n.innerText();
    } })),
    // Il manifesto: c'è dal primo giorno. Le parole che si disegnano davvero, e quanto sono grandi i file. La foto di chi viaggia non ha autore e non si salva; senza rete si fa con la mappa
    pagina('Il manifesto del viaggio', '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5#programma', '[data-act="manifesto"]', { ora: '2027-06-01T10:00:00Z', async poi(p, visto) {
      await p.evaluate(() => { window.parole = []; const fai = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, x, y) { const w = this.measureText(t).width, a = this.textAlign === 'right' ? w : 0, m = this.getTransform(); if (this.canvas.height > 3000) { parole.push(String(t)); if (m.e + (x - a) * m.a < 0 || m.e + (x - a + w) * m.a > this.canvas.width || m.f + y * m.d > this.canvas.height) parole.push('FUORI ' + t); } return fai.call(this, t, x, y); }; });
      const img = p.locator('.manifesto > img'), dopo = async fa => { const era = await img.count() ? await img.getAttribute('src') : ''; await p.evaluate(() => { parole.length = 0; }); await fa(); await p.waitForFunction(e => { const i = document.querySelector('.manifesto > img'); return i?.complete && i.naturalWidth && i.src !== e; }, era); return p.evaluate(() => parole.join('|')); }, scarica = async i => { const [f] = await Promise.all([p.waitForEvent('download'), p.locator('.manifesto a[download]').nth(i).click()]); return [f.suggestedFilename(), fs.readFileSync(await f.path())]; };
      let t = await dopo(() => p.locator('[data-act="manifesto"]').click()); const titoli = await p.evaluate(() => TRIP.days.map(d => d.t)); if (titoli.some(x => !t.replace(/\|/g, ' ').includes(x)) || !/3–13 luglio 2027/.test(t) || !/Islanda/.test(t) || !/11 giorni +10 notti +2.701 km in auto/.test(t) || !/Foto: .+\(/.test(t) || /FUORI|undefined|NaN|null/.test(t)) visto.parole = t;
      const [nj, j] = await scarica(0), [np, q] = await scarica(1); if (nj !== 'ring-road-e-fiordi-occidentali-manifesto.jpg' || j.readUInt16BE(0) !== 0xffd8 || np !== 'ring-road-e-fiordi-occidentali-manifesto.pdf' || q.subarray(0, 5).toString() !== '%PDF-' || !q.includes(j)) visto.file = [nj, np];
      // Ogni pezzo del PDF sta dove dice l'indice in fondo: se no qualche stampante non lo apre
      const coda = q.subarray(-400).toString('latin1'), da = Number(coda.match(/startxref\n(\d+)/)[1]), righe = q.subarray(da).toString('latin1').split('\n').slice(3, 8); if (q.subarray(da, da + 4).toString() !== 'xref' || righe.some((r, i) => !q.subarray(Number(r.slice(0, 10))).subarray(0, 8).toString('latin1').startsWith(`${i + 1} 0 obj`))) visto.indice = righe;
      t = await dopo(() => p.locator('.sfondo label').nth(1).click()); if (await p.locator('.sfondo input').nth(1).evaluate(i => !i.checked) || await largo(p)) visto.scuro = true;
      const altra = p.locator('.francobolli [aria-pressed="false"]').first(); await dopo(() => altra.click()); if (await p.locator('.francobolli [aria-pressed="true"]').count() !== 1) visto.scelte = 'più di una foto scelta';
      t = await dopo(() => p.locator('.sheet [type="file"]').setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(FOTO, 'base64') })); if (/Foto:/.test(t) || await p.locator('.francobolli [aria-pressed="true"]').count() || await p.evaluate(() => /data:image|blob:/.test(JSON.stringify({ ...localStorage })))) visto.mia = t;
      await p.context().route(/\/(foto|img)\//, x => x.abort()); await p.reload(); await p.locator('[data-act="manifesto"]').click(); await img.waitFor(); if (!/La foto non si è caricata/.test(await p.locator('.manifesto').innerText())) visto.senza = await p.locator('.manifesto').innerText();
    } }),
    // Le spese in comune, su due telefoni: il primo comincia e manda, il secondo unisce, aggiunge le sue e rimanda. Alla fine i conti sono gli stessi. Verso i siti non parte niente
    pagina('Le spese in comune', '?v=' + CODICE, '#acc .acc', {
      database: DOC, ora: `${anno}-07-06T17:00:00Z`, async poi(p, visto) {
        const K2 = `trip:${CODICE}:`, mandato = [], ascolta = x => x.on('request', r => { if (/Bartolo|ZX81|spese=/.test(decodeURIComponent(r.url()) + (r.postData() || ''))) mandato.push(r.url()); }); ascolta(p);
        const tiene = x => x.evaluate(K => JSON.stringify([Object.values(JSON.parse(localStorage.getItem(K + 'spese') || '{}')).sort((a, b) => a.id < b.id ? -1 : 1).map(y => y.via ? [y.id, y.r] : [y.id, y.r, y.c, y.o, y.da, [...y.per].sort(), y.d, y.t]), Object.values(JSON.parse(localStorage.getItem(K + 'gruppo') || '{}')).filter(y => !y.via).map(y => y.n).sort()]), K2), spia = x => x.evaluate(() => { window.partiti = []; navigator.share = async y => { partiti.push(y.text); }; });
        const su = x => { const F = x.locator('.sheet'), ok = F.locator('[type=submit]'), via = () => F.waitFor({ state: 'detached' }); return { F, ok, via, conti: async () => (await x.locator('.dare').innerText()).replace(/\s+/g, ' '), manda: async () => { await x.locator('[data-act="spese-manda"]').click(); return x.evaluate(() => partiti.at(-1)); },
          async spesa(quanto, cosa, { da, senza, euro } = {}) { await F.locator('#sp-quanto').fill(quanto); if (euro) await F.getByLabel('€', { exact: true }).check(); await F.locator('#sp-cosa').fill(cosa); if (da) await F.getByRole('radio', { name: da, exact: true }).check(); if (senza) await F.getByRole('checkbox', { name: senza, exact: true }).uncheck(); if (await largo(x)) visto.largo = cosa; await ok.click(); await via(); } }; };
        // Da Oggi: prima i nomi, poi la spesa. In corone, con il cambio detto prima di salvare
        const A = su(p); await spia(p); await p.locator('#v-programma [data-act="spesa"]').click(); await A.F.locator('[name=p]').nth(0).fill('Anna'); await A.ok.click(); if (!await A.F.locator('[name=p]:invalid').count()) visto.nomi = 'uno solo va bene'; await A.F.locator('[name=p]').nth(1).fill('Bartolo'); await A.F.locator('[name=p]').nth(2).fill(' anna'); await A.ok.click(); if (!await A.F.locator('[name=p]:invalid').count()) visto.nomi = 'due volte lo stesso';
        await A.F.locator('[name=p]').nth(2).fill('Giulia'); await A.ok.click(); await A.F.locator('#sp-quanto').waitFor(); await A.ok.click(); if (!await A.F.locator('#sp-quanto:invalid').count()) visto.vuota = 'senza importo';
        await A.F.locator('#sp-quanto').fill('12.500'); if (!/Circa [\d,]+\s€ \(1 € = /.test(await A.F.locator('#sp-euro').innerText())) visto.cambio = await A.F.locator('#sp-euro').innerText(); await p.keyboard.press('Escape'); await A.via(); await p.locator('#v-programma [data-act="spesa"]').click(); if (await A.F.locator('#sp-quanto').inputValue() !== '12.500') visto.bozza = 'persa'; await A.spesa('90', 'Cena ZX81', { euro: true });
        await p.locator('nav.tabs a[href="#info"]').click(); await p.locator('.dare li').nth(1).waitFor(); if (!/Bartolo ti dà 30,00 €.*Giulia ti dà 30,00 €/.test(await A.conti()) || await largo(p)) visto.conti = await A.conti();
        // Dopo una spesa in euro si riparte dalla moneta del posto. Un importo strano fa chiedere quale delle due è
        await p.locator('.spese [data-act="spesa"]').click(); const euro = A.F.getByLabel('€', { exact: true }), dice = () => p.locator('#sp-euro .avv').count(); if (await euro.isChecked()) visto.valuta = 'resta in euro'; const d = [await dice()]; await A.F.locator('#sp-quanto').fill('12500'); d.push(await dice()); await euro.check(); d.push(await dice()); await A.F.locator('#sp-quanto').fill('92,40'); d.push(await dice()); await A.F.locator('[name=valuta]').first().check(); d.push(await dice()); if (d.join() !== '0,0,1,0,1') visto.strano = d; await A.F.locator('#sp-quanto').fill(''); await p.keyboard.press('Escape'); await A.via();
        // Cambiata: si rilegge com'era. Una mai mandata, tolta, sparisce davvero
        await p.locator('.spese [data-act="spesa"]').click(); await A.spesa('5', 'Sbagliata'); await p.locator('#spese-tutte summary').click(); await p.locator('#spese-tutte li', { hasText: 'Sbagliata' }).locator('button').click(); await A.F.locator('[data-togli]').click(); await A.F.last().locator('[data-ok]').click(); await A.via(); if (/Sbagliata|,1\]/.test(await tiene(p))) visto.tolta = await tiene(p);
        await p.locator('#spese-tutte li', { hasText: 'ZX81' }).locator('button').click(); if (await A.F.locator('#sp-quanto').inputValue() !== '90') visto.riletta = await A.F.locator('#sp-quanto').inputValue(); await A.spesa('120', 'Cena ZX81', { senza: 'Giulia' }); await p.locator('.dare', { hasText: /^Bartolo ti dà 60,00\s€/ }).waitFor();
        const T1 = await A.manda(); if (!/^Le spese del viaggio: .+\n\nAbbiamo speso 120,00 € in tutto\.\nBartolo dà 60,00 € ad Anna\.\n\nPer averle/.test(T1) || !/\/\?v=\w+#spese=[\w-]+f$/.test(T1)) visto.testo = T1; await p.locator('.spese', { hasText: 'da mandare' }).waitFor({ state: 'detached' });
        // L'altro telefono: niente prima del sì. Dice chi è, aggiunge le sue, segna i soldi dati, e rimanda
        const link = T1.match(/#spese=.*$/)[0], q = await apri('?v=' + CODICE + link, { database: DOC, ora: `${anno}-07-06T18:00:00Z` }), P2 = q.p, B = su(P2); ascolta(P2);
        try {
          await B.F.waitFor(); if (!/ZX81/.test(await B.F.innerText()) || await tiene(P2) !== '[[],[]]' || await largo(P2)) visto.arrivo = await tiene(P2); await spia(P2); await B.F.locator('[name=io]').selectOption({ label: 'Bartolo' }); await B.ok.click(); await P2.locator('.dare', { hasText: 'Tu dai 60,00 € ad Anna' }).waitFor(); if (await tiene(P2) !== await tiene(p) || new URL(P2.url()).hash !== '#info') visto.unite = await tiene(P2);
          await P2.locator('.spese [data-act="spesa"]').click(); await B.spesa('30', 'Pieno', { euro: true }); for (const chi of ['Tu dai', 'Giulia']) { await P2.locator('.dare li', { hasText: chi }).locator('button').click(); await B.ok.click(); await B.via(); } await P2.locator('.spese', { hasText: 'Siete pari' }).waitFor(); const T2 = await B.manda();
          // Anna segna gli stessi soldi anche lei, corregge un nome, e incolla il messaggio nel modulo
          await p.locator('[data-act="spesa-pari"]').first().click(); await A.F.locator('#pa-quanto').fill((await P2.evaluate(K => Object.values(JSON.parse(localStorage.getItem(K + 'spese'))).find(x => x.pari).c, K2) / 100).toFixed(2)); await A.ok.click(); await A.via();
          await p.locator('[data-act="spese-chi"]').click(); await A.F.locator('[data-k="p-giulia"]').fill('Giulia B'); await A.ok.click(); await A.via(); const giro = async () => { const t = JSON.parse(await tiene(p))[0].map(x => x.slice(2)); await p.locator('[data-act="spese-chi"]').click(); const [x, y] = [A.F.locator('[data-k="p-giulia_wb"]'), A.F.locator('[data-k="p-bartolo"]')], n = [await x.inputValue(), await y.inputValue()]; await x.fill(n[1]); await y.fill(n[0]); await A.ok.click(); await A.via(); return JSON.stringify(t); }, com = await giro(), scambio = JSON.parse(await tiene(p)); if (await giro() === com || scambio[1].length !== 3 || JSON.stringify(JSON.parse(await tiene(p))[0].map(x => x.slice(2))) !== com) visto.scambio = [com, scambio]; await p.locator('.spese [data-act="spesa"]').click(); await p.locator('#sp-cosa').evaluate((e, t) => { const d = new DataTransfer(); d.setData('text', t); e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, T2); await A.F.locator('text=Spese ricevute').waitFor(); if (/ZX81/.test(await A.F.innerText()) || !/Pieno/.test(await A.F.innerText())) visto.ritorno = await A.F.innerText(); await A.ok.click(); await A.via();
          if (JSON.parse(await tiene(p))[0].length !== 4) visto.doppi = await tiene(p);
          const T3 = await A.manda(); await P2.evaluate(h => { location.hash = h; }, T3.match(/#spese=.*$/)[0]); await B.ok.click(); await B.via(); if (await tiene(P2) !== await tiene(p) || !/Giulia B/.test(await tiene(P2))) visto.uguali = [await tiene(p), await tiene(P2)];
          await P2.evaluate(h => { location.hash = h; }, T3.match(/#spese=.*$/)[0]); await P2.locator('.toast', { hasText: 'ci sono già' }).waitFor(); await P2.evaluate(h => { location.hash = h; }, link.slice(0, -9)); await P2.locator('.toast', { hasText: 'non è intero' }).waitFor(); if (await B.F.count() || await tiene(P2) !== await tiene(p)) visto.dueVolte = await tiene(P2); if (q.errori.length) visto.errori = q.errori;
        } finally { await q.chiudi(); }
        // Dopo il viaggio i conti sono la prima scheda, e portano al loro posto in Info
        await p.locator('.spese [data-act="spesa"]').click(); await A.spesa('10', 'Ultimo caffè', { euro: true }); await p.locator('.dare').waitFor();
        await p.clock.setFixedTime(new Date(`${anno}-07-20T10:00:00Z`)); await p.goto(U + '?privacy'); await p.goto(U + '?v=' + CODICE); await p.locator('.conto[data-act="spese-vai"]').click(); await p.waitForFunction(() => { const y = document.querySelector('[data-s="Spese"]')?.getBoundingClientRect().y; return y > 40 && y < 140; });
        if (mandato.length) visto.mandato = mandato;
      }
    }),
    // Chi viaggia da solo segna le spese senza dire nomi, e vede quanto resta della stima o di quanto vuole spendere. Se poi divide con qualcuno, le spese di prima restano sue
    pagina('Le spese di chi viaggia da solo', '?v=' + CODICE + '#info', '#v-info h2', {
      database: { ...DOC, fields: { ...DOC.fields, ...campi({ persone: 1 }) } }, ora: `${anno}-07-06T17:00:00Z`, async poi(p, visto) {
        const S = p.locator('#p-spese'), F = p.locator('.sheet'), ok = async () => { await F.locator('[type=submit]').click(); await F.waitFor({ state: 'detached' }); }, t = async () => (await S.innerText()).replace(/\s+/g, ' ');
        if (/comune|deve dare/.test(await t()) || !/La stima del viaggio è circa [\d.]+ € a testa/.test(await t())) visto.prima = await t();
        await S.locator('[data-act="spesa"]').click(); if (await F.locator('fieldset').count() || /dividere|Te le hanno/.test(await F.innerText())) visto.modulo = await F.innerText(); await F.locator('#sp-quanto').fill('90'); await F.getByLabel('€', { exact: true }).check(); await F.locator('#sp-cosa').fill('Cena'); await ok(); await S.locator('.box', { hasText: 'Hai speso 90,00 € in tutto' }).waitFor();
        await S.locator('[data-act="tetto"]').click(); await F.locator('#tt-q').fill('zero'); await F.locator('[type=submit]').click(); if (!await F.locator('#tt-q:invalid').count()) visto.tetto = 'zero va bene'; await F.locator('#tt-q').fill('790'); if (await largo(p)) visto.largo = true; await ok(); await S.locator('.tetto', { hasText: 'Restano 700 €: 100 € al giorno per gli altri 7 giorni' }).waitFor(); if (await S.locator('progress').getAttribute('value') !== '11' || await largo(p)) visto.barra = await t();
        await S.locator('[data-act="tetto"]').click(); await F.locator('#tt-q').fill('50'); await ok(); await S.locator('.tetto', { hasText: 'Sei sopra di 40 €' }).waitFor(); await S.locator('[data-act="tetto"]').click(); await F.locator('#tt-q').fill(''); await ok(); await S.locator('.tetto', { hasText: 'La stima del viaggio' }).waitFor();
        await S.locator('[data-act="spese-chi"]').click(); if (await F.locator('[name=p]').first().inputValue()) visto.nome = await F.locator('[name=p]').first().inputValue(); await F.locator('[name=p]').nth(1).fill('Bartolo'); await F.locator('[type=submit]').click(); if (!await F.locator('[name=p]').first().evaluate(x => !x.validity.valid)) visto.senza = 'senza il mio nome'; await F.locator('[name=p]').first().fill('Anna'); await ok();
        await S.locator('.box', { hasText: 'Siete pari' }).waitFor(); const G = await p.evaluate(C => [Object.values(JSON.parse(localStorage.getItem(`trip:${C}:gruppo`))).filter(x => !x.via).map(x => x.n).sort().join(), Object.values(JSON.parse(localStorage.getItem(`trip:${C}:spese`))).map(x => x.da + x.per).join(), localStorage.getItem(`trip:${C}:ui:io`)], CODICE); if (G.join() !== 'Anna,Bartolo,p-annap-anna,"p-anna"' || !/comune/.test(await t())) visto.insieme = G;
      }
    }),
    // La voce del telefono legge le frasi, i luoghi e la giornata. Con le voci solo in rete, o senza, i pulsanti non ci sono. Un tocco in più, o un altro foglio, e smette
    pagina('Ascolta', '?v=' + CODICE + '#info', '#v-info h2', {
      database: DOC, ora: `${anno}-07-04T12:00:00Z`, async poi(p, visto) {
        if (await p.locator('.ascolto').count()) visto.senzaVoci = await p.locator('.ascolto').count(); const S = () => p.evaluate(() => detto.splice(0)), finta = rete => p.addInitScript(rete => {
          window.detto = []; window.SpeechSynthesisUtterance = function (t) { this.text = t; }; const E = new EventTarget(); let V = [];
          Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: Object.assign(E, { getVoices: () => V, cancel() { const u = E.u; E.u = null; if (u) setTimeout(() => u.onerror?.({ error: 'canceled' })); }, speak(u) { E.u = u; detto.push(u.lang + ' ' + u.text); }, finita() { const u = E.u; E.u = null; u.onend(); } }) });
          setTimeout(() => { V = ['it-IT', 'is-IS'].map(lang => ({ lang, localService: !rete })); E.dispatchEvent(new Event('voiceschanged')); }, 300);
        }, rete);
        await finta(true); await p.reload(); await p.locator('#v-info h2').first().waitFor(); await p.waitForTimeout(700); if (await p.locator('.ascolto').count()) visto.inRete = await p.locator('.ascolto').count();
        await finta(false); await p.reload(); const f = p.locator('.phr .ascolto').first(); await f.waitFor(); await f.click(); const a = await S(); if (a.join() !== 'is-IS Halló, Hæ' || await f.getAttribute('aria-pressed') !== 'true' || await largo(p)) visto.frase = a; await p.evaluate(() => speechSynthesis.finita()); if (await f.getAttribute('aria-pressed') !== 'false') visto.finita = 'resta premuto';
        await p.locator('nav.tabs a[href="#programma"]').click(); const g = p.locator('#v-programma .ascolto').first(); await g.click(); await p.evaluate(() => { for (let i = 0; i < 400 && speechSynthesis.u; i++) speechSynthesis.finita(); }); const G = await S(); if (!/^it-IT Giorno 2\. /.test(G[0]) || !/Si dorme a/.test(G.at(-1)) || G.some(x => x.length > 190 || /undefined|null|<|\[object/.test(x))) visto.giorno = G; if (await g.innerText() !== 'Ascolta la giornata') visto.dopo = await g.innerText();
        await g.click(); await p.locator('#v-programma .ascolto', { hasText: 'Ferma' }).first().click(); if (await p.evaluate(() => Voce.chi() || speechSynthesis.u)) visto.ferma = 'legge ancora';
        await p.locator('nav.tabs a[href="#scopri"]').click(); await p.locator('#v-scopri .sc button').first().click(); const l = p.locator('.sheet .ascolto'); await S(); await l.click(); if (!(await S())[0]?.startsWith('it-IT ') || await l.innerText() !== 'Ferma' || await largo(p)) visto.luogo = await l.innerText(); await p.locator('.sheet .sf-dopo').click(); if (await p.evaluate(() => Voce.chi()) || await l.innerText() !== 'Ascolta') visto.sfoglia = 'legge ancora quello di prima'; await l.click(); await p.keyboard.press('Escape'); await p.locator('.sheet').waitFor({ state: 'detached' }); if (await p.evaluate(() => Voce.chi())) visto.chiuso = 'legge ancora';
      }
    }),
    // La valigia su due telefoni: le proprie cose non partono, quelle per tutti sì, con chi ci pensa. Alla fine le due liste sono uguali
    pagina('La valigia, e chi ci pensa', '?v=' + CODICE + '#info', '#p-valigia', {
      database: DOC, async poi(p, visto) {
        const K2 = `trip:${CODICE}:valigia`, mandato = [], spia = x => { x.on('request', r => { if (/valigia=|ZX81/.test(decodeURIComponent(r.url()) + (r.postData() || ''))) mandato.push(r.url()); }); return x.evaluate(() => { window.partiti = []; navigator.share = async y => { partiti.push(y.text); }; }); }; await spia(p);
        const V = x => x.locator('#p-valigia'), F = x => x.locator('.sheet'), ok = async x => { await F(x).locator('[type=submit]').click(); await F(x).waitFor({ state: 'detached' }); }, quante = x => V(x).locator('.quante').textContent(), tutti = x => x.evaluate(K => Object.values(JSON.parse(localStorage.getItem(K) || '{}')).filter(y => y.tutti && !y.via).map(y => y.t + ':' + y.chi).sort().join(), K2);
        const n0 = parseInt(await quante(p)); await V(p).locator('summary').click(); await V(p).locator('[data-act="cosa-su"]', { hasText: 'Medicine' }).click(); await V(p).locator('li', { hasText: 'Medicine personali' }).waitFor(); if (parseInt(await quante(p)) !== n0 + 1) visto.quante = [n0, await quante(p)];
        // Una cosa mia, scritta a mano: non due volte, e spuntata si conta
        const mia = V(p).locator('[data-act="cosa"]:not([data-tutti]):not([data-k])'); await mia.click(); await F(p).locator('#vl-t').fill('diario ZX81'); if (await F(p).locator('#vl-chi').isVisible()) visto.chi = 'si chiede chi ci pensa per una cosa mia'; await ok(p); await mia.click(); await F(p).locator('#vl-t').fill('Diario  zx81'); await F(p).locator('[type=submit]').click(); if (!await F(p).locator('#vl-t:invalid').count()) visto.doppia = true; await p.keyboard.press('Escape'); await F(p).waitFor({ state: 'detached' });
        await V(p).locator('li', { hasText: 'Diario ZX81' }).locator('input').check(); if (!/^1 pronta su /.test(await quante(p))) visto.pronta = await quante(p);
        // «Ci penso io» chiede il nome una volta sola
        await V(p).locator('[data-act="cosa-su"][data-tutti]', { hasText: 'Phon' }).click(); await V(p).locator('[data-act="cosa-su"][data-tutti]', { hasText: 'Cerotti' }).click(); await V(p).locator('li', { hasText: 'Phon' }).locator('[data-act="cosa-io"]').click(); await F(p).locator('#vl-chi').fill('Anna'); await F(p).locator('#vl-io').check(); if (await largo(p)) visto.largo = 'modulo'; await ok(p); await V(p).locator('li', { hasText: 'Cerotti' }).locator('[data-act="cosa-io"]').click(); await V(p).locator('li', { hasText: 'Cerotti' }).locator('small', { hasText: 'Ci pensi tu' }).waitFor(); if (await F(p).count()) visto.nome = 'chiesto due volte';
        const manda = async x => { await V(x).locator('[data-act="cose-manda"]').click(); return x.evaluate(() => partiti.at(-1)); }, T1 = await manda(p); if (!/^Che cosa portare per tutti: .+\n\n- Cerotti e disinfettante: Anna\n- Phon: Anna\n\nPer averlo/.test(T1) || /ZX81|Medicine/.test(T1) || !/#valigia=[\w-]+f$/.test(T1)) visto.testo = T1;
        const link = T1.match(/#valigia=.*$/)[0], q = await apri('?v=' + CODICE + link, { database: DOC }), P2 = q.p; await spia(P2);
        try {
          await F(P2).waitFor(); if (await tutti(P2)) visto.prima = await tutti(P2); if (!/Cerotti e disinfettante\s+Ci pensa Anna/.test(await F(P2).innerText()) || await largo(P2)) visto.arrivo = await F(P2).innerText(); await ok(P2); await V(P2).locator('li', { hasText: 'Phon' }).waitFor(); if (new URL(P2.url()).hash !== '#info' || await V(P2).locator('li', { hasText: 'Phon' }).locator('input').count()) visto.altrui = 'si spunta quello che porta un altro';
          // Il secondo cambia, toglie e aggiunge, e rimanda
          await V(P2).locator('li', { hasText: 'Phon' }).locator('[data-act="cosa"]').click(); await F(P2).locator('#vl-chi').fill('Bartolo'); await ok(P2); await V(P2).locator('li', { hasText: 'Cerotti' }).locator('[data-act="cosa"]').click(); await F(P2).locator('[data-togli]').click(); await F(P2).waitFor({ state: 'detached' }); await V(P2).locator('[data-act="cosa"][data-tutti]').click(); await F(P2).locator('#vl-t').fill('caffettiera'); await ok(P2); const T2 = await manda(P2);
          await p.evaluate(h => { location.hash = h; }, T2.match(/#valigia=.*$/)[0]); await F(p).waitFor(); if (!/Caffettiera\s+Ancora nessuno/.test(await F(p).innerText()) || !/Prima: ci pensa Anna/.test(await F(p).innerText()) || !/Non serve più/.test(await F(p).innerText())) visto.cambi = await F(p).innerText(); await ok(p); if (await tutti(p) !== 'Caffettiera:,Phon:Bartolo' || await tutti(P2) !== await tutti(p)) visto.uguali = [await tutti(p), await tutti(P2)];
          await p.evaluate(h => { location.hash = h; }, T2.match(/#valigia=.*$/)[0]); await p.locator('.toast', { hasText: 'ci sono già' }).waitFor(); await p.evaluate(h => { location.hash = h; }, link.slice(0, -9)); await p.locator('.toast', { hasText: 'non è intero' }).waitFor(); if (await F(p).count()) visto.tagliato = true; if (q.errori.length) visto.errori = q.errori;
        } finally { await q.chiudi(); }
        if (mandato.length) visto.mandato = mandato;
      }
    }),
    // Il diario: due foto e due righe nella pagina di oggi, che restano dopo una ricarica; il libretto in PDF; tolta la pagina non restano foto
    pagina('Il diario con le sue foto', '?v=' + CODICE, '#acc .acc', {
      database: DOC, ora: `${anno}-07-05T20:00:00Z`, memoria: { [`trip:${CODICE}:note`]: { n1: { id: 'n1', testo: 'Cena da Marco', d: `${anno}-07-05`, t: 'x' } } }, async poi(p, visto) {
        const S = p.locator('.sheet').first(), F = p.locator('.sheet').nth(1), jpg = Buffer.from(FOTO, 'base64'), via = async L => L.waitFor({ state: 'detached' }), file = () => p.evaluate(async () => { const db = await Viaggi.deposito(); return new Promise(ok => { const r = db.transaction('file').objectStore('file').getAll(); r.onsuccess = () => { db.close(); ok(r.result.map(x => new TextDecoder('latin1').decode(x.byte))); }; }); }), apri = () => p.locator('#v-programma .conto[data-act="diario"]').first().click();
        if (await p.locator('.conto[data-act="diario"]').count() !== 1) visto.pulsante = await p.locator('.conto[data-act="diario"]').count(); await apri();
        const date = await S.locator('.pagdiario').evaluateAll(L => L.map(x => x.dataset.d)); if (date.join() !== [5, 4, 3].map(n => `${anno}-07-0${n}`).join()) visto.giorni = date; if (await S.locator('[data-libretto]').count()) visto.presto = 'il libretto si offre senza pagine'; if (await largo(p)) visto.largo1 = true;
        await S.locator('[data-scrivi]').first().click(); await F.locator('[type=submit]').click(); await F.locator('[data-no]', { hasText: 'Scrivi qualcosa' }).waitFor();
        await F.locator('textarea').fill('Una giornata "lunga" 😀\n\nVento <forte>'); await F.locator('[data-appunti]').click(); if (!/forte>\nCena da Marco$/.test(await F.locator('textarea').inputValue())) visto.nota = await F.locator('textarea').inputValue();
        // Chiuso per sbaglio: le parole si ritrovano
        await F.locator('[data-x]').click(); await via(F); await S.locator('[data-scrivi]').first().click(); if (!/^Una giornata/.test(await F.locator('textarea').inputValue())) visto.bozza = await F.locator('textarea').inputValue();
        await F.locator('[type=file]').setInputFiles([...Array.from({ length: 7 }, (_, i) => ({ name: `f${i}.jpg`, mimeType: 'image/jpeg', buffer: jpg }))]); await F.locator('[data-no]', { hasText: 'Al massimo 6' }).waitFor(); if (await F.locator('.fotine img').count() !== 6) visto.sei = await F.locator('.fotine img').count(); for (let i = 0; i < 4; i++) await F.locator('.fotine button').last().click();
        await F.locator('[data-x]').click(); await via(F); await p.locator('.toast', { hasText: 'Non hai salvato' }).waitFor(); await S.locator('[data-scrivi]').first().click(); await p.waitForFunction(() => [...document.querySelectorAll('.diarioform .fotine img')].filter(i => i.naturalWidth === 30).length === 2); if ((await file()).length) visto.chiuso = 'chiuso senza salvare, le foto sono nel deposito';
        await F.locator('[type=file]').setInputFiles([{ name: 'finta.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('<!doctype html>') }]); await F.locator('[data-no]', { hasText: 'finta.jpg' }).waitFor(); await F.locator('[type=file]').setInputFiles([{ name: 'carta.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') }]); await F.locator('[data-no]', { hasText: 'carta.pdf' }).waitFor();
        if (await largo(p)) visto.largo2 = true; if ((await file()).length) visto.subito = 'le foto si salvano prima del sì'; await F.locator('[type=submit]').click(); await via(F); const dentro = await file(); if (dentro.length !== 2 || dentro.some(x => /Segreto|Exif/.test(x))) visto.file = dentro.map(x => x.slice(0, 40));
        await p.reload(); await p.locator('#acc .acc').first().waitFor(); if (!/pagina di oggi è scritta/.test(await p.locator('.conto[data-act="diario"]').innerText())) visto.conto = await p.locator('.conto[data-act="diario"]').innerText(); await apri(); await p.waitForFunction(() => document.querySelectorAll('.pagdiario a[href^="blob:"] img').length === 2 && [...document.querySelectorAll('.pagdiario img')].every(i => i.naturalWidth === 30));
        const t = await S.locator('.pagdiario').first().innerText(); if (!/Una giornata 'lunga' 😀\s+Vento ‹forte›\nCena da Marco/.test(t)) visto.testo = t;
        // Il libretto: copertina e una pagina, le faccine che non si vedono sono dette, e una foto che manca pure
        await p.evaluate(() => { const vero = Biglietti.prendi; let n = 0; window.ridai = () => { Biglietti.prendi = vero; }; Biglietti.prendi = async (...a) => n++ ? vero(...a) : null; }); await S.locator('[data-libretto]').click(); const giu = F.locator('a[download$="-diario.pdf"]'); await giu.waitFor({ timeout: 60000 }); await p.evaluate(() => ridai()); const avv = await F.locator('#pdf-b .avv').innerText(); if (!/Una foto non è più/.test(avv) || !/faccine/.test(avv)) visto.avv = avv;
        const [carta] = await Promise.all([p.waitForEvent('download'), giu.click()]), pdf = fs.readFileSync(await carta.path(), 'latin1'); if (!pdf.startsWith('%PDF-') || (pdf.match(/\/Type \/Page\b/g) || []).length !== 2) visto.pdf = [pdf.slice(0, 20), pdf.match(/\/Type \/Page\b/g)?.length]; await F.locator('[data-x]').click(); await via(F);
        await S.locator('[data-scrivi]').first().click(); await F.locator('[data-togli]').click(); await p.locator('.sheet [data-ok]').click(); await via(F); if ((await file()).length || await S.locator('.pagdiario img').count() || await p.evaluate(C => localStorage.getItem(`trip:${C}:diario`), CODICE) !== '{}') visto.tolto = await file();
      }
    }),
    // Un biglietto con una foto e un PDF: si salva dalla cosa da prenotare, sta nel suo giorno, si apre dopo una ricarica, e tolto non lascia file
    pagina('Un biglietto con i suoi file', '?v=' + CODICE + '#info', '#v-info h2', {
      database: DOC, ora: `${anno}-07-03T12:00:00Z`, async poi(p, visto) {
        const F = p.locator('.sheet'), ok = async () => { await F.locator('[type=submit]').click(); await F.waitFor({ state: 'detached' }); }, file = () => p.evaluate(async () => { const db = await Viaggi.deposito(); return new Promise(ok => { const r = db.transaction('file').objectStore('file').getAllKeys(); r.onsuccess = () => { db.close(); ok(r.result); }; }); }), jpg = Buffer.from(FOTO, 'base64');
        await p.evaluate(() => { window.partiti = []; navigator.share = async y => { partiti.push(y); }; }); await apriTutto(p); await p.locator('.todo li', { has: p.locator('#todo-volo') }).locator('[data-act="biglietto-nuovo"]').click();
        if (await F.locator('#bg-t').inputValue() !== 'Volo' || await F.locator('#bg-d').inputValue() !== `${anno}-07-03`) visto.pronto = [await F.locator('#bg-t').inputValue(), await F.locator('#bg-d').inputValue()];
        await F.locator('#bg-h').fill('10:05'); await F.locator('#bg-c').fill('zx81'); await F.locator('[type=file]').setInputFiles([{ name: 'carta.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') }, { name: 'foto.jpg', mimeType: 'image/jpeg', buffer: jpg }, { name: 'finta.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('<!doctype html><script>alert(1)</script>') }]);
        await F.locator('[data-no]', { hasText: 'finta.jpg' }).waitFor(); await F.locator('[data-file] li').nth(1).waitFor(); if (await F.locator('[data-file] li').count() !== 2 || await largo(p)) visto.file = await F.locator('[data-file]').innerText(); if ((await file()).length) visto.presto = 'i file si salvano prima del sì'; await ok();
        await p.waitForFunction(() => document.querySelector('#todo-volo')?.checked); if ((await file()).length !== 2 || !(await file()).every(k => k.startsWith(CODICE + '/'))) visto.salvato = await file(); if (/PDF-|base64/.test(await p.evaluate(() => JSON.stringify({ ...localStorage })))) visto.memoria = 'i byte sono finiti tra le parole';
        // Nel giorno, in cima a Oggi; dopo una ricarica si apre, e la foto non porta più il luogo dello scatto
        await p.reload(); await p.locator('nav.tabs a[href="#programma"]').click(); const B = p.locator('#v-programma .biglietto').first(); if (!/10:05 Volo\s+Codice: zx81 · 2 file/.test(await B.innerText())) visto.riga = await B.innerText(); await B.click(); await F.locator('img').waitFor(); await p.waitForFunction(() => document.querySelector('.bigvedi img')?.naturalWidth === 30);
        const dentro = await p.evaluate(() => { return [document.querySelector('.bigvedi .btn[href^="blob:"]').textContent, document.querySelector('.codone').textContent]; }); if (dentro.join() !== 'Apri carta.pdf,zx81' || await largo(p)) visto.dentro = dentro;
        const byte = await p.evaluate(async C => { const db = await Viaggi.deposito(), L = await new Promise(ok => { const r = db.transaction('file').objectStore('file').getAll(); r.onsuccess = () => ok(r.result); }); db.close(); return L.map(x => new TextDecoder('latin1').decode(x.byte)); }); if (byte.some(x => /Segreto|Exif/.test(x)) || !byte.some(x => x.startsWith('%PDF-1.4'))) visto.scatto = byte.map(x => x.slice(0, 60));
        await p.evaluate(() => { window.partiti = []; navigator.canShare = () => true; navigator.share = async y => { partiti.push([y.text, ...y.files.map(f => f.name + ' ' + f.type)]); }; }); await F.locator('[data-manda]').click(); const M = (await p.evaluate(() => partiti))[0]; if (!/^Volo: .+\n\n.+, alle 10:05\nCodice: zx81$/.test(M?.[0]) || M.slice(1).sort().join() !== 'carta.pdf application/pdf,foto.jpg image/jpeg') visto.manda = M;
        // Un telefono lento: finché i file non sono letti tutti «Manda» aspetta. Se ne manca uno, o se il telefono manda solo il testo, si dice
        const via = async () => { await p.keyboard.press('Escape'); await F.waitFor({ state: 'detached' }); await B.click(); }, mandato = async () => { await p.evaluate(() => { partiti.length = 0; }); await p.locator('.sheet [data-manda]:enabled').click(); await p.waitForFunction(() => partiti.length); return (await p.evaluate(() => partiti))[0].length - 1; };
        await p.evaluate(() => { window.vero = Biglietti.prendi; window.letti = 0; const porta = new Promise(ok => { window.apri = ok; }); Biglietti.prendi = async (...a) => { if (letti++) await porta; return vero(...a); }; }); await via(); await p.waitForFunction(() => letti === 2); if (!await F.locator('[data-manda]').isDisabled()) visto.lento = 'si manda prima che i file siano letti'; await p.evaluate(() => apri()); const due = await mandato(); if (due !== 2) visto.lento = due;
        await p.evaluate(() => { let n = 0; Biglietti.prendi = async (...a) => n++ ? vero(...a) : null; }); await via(); const uno = await mandato(); if (uno !== 1) visto.manca1 = uno; await p.locator('.toast', { hasText: 'Un file non è più su questo telefono, e nel messaggio non' }).waitFor();
        await p.evaluate(() => { Biglietti.prendi = vero; window.cs = navigator.canShare; navigator.canShare = () => false; navigator.share = async y => { partiti.push([y.text]); }; }); await via(); if (await mandato() !== 0) visto.soloTesto = true; await p.locator('.toast', { hasText: 'solo il testo, senza i file' }).waitFor();
        // Un file buttato dal browser si dice, e si toglie tutto senza lasciare niente
        await F.locator('[data-cambia]').click(); await F.locator('[data-file] [data-via]').first().click(); await ok(); if ((await file()).length !== 1) visto.unoVia = await file(); await p.evaluate(C => Viaggi.deposito().then(db => new Promise(ok => { const t = db.transaction('file', 'readwrite'); t.objectStore('file').clear(); t.oncomplete = () => { db.close(); ok(); }; }))); await B.click(); await F.locator('.avv', { hasText: 'non è più su questo telefono' }).waitFor();
        await F.locator('[data-cambia]').click(); await F.locator('[data-togli]').click(); await F.last().locator('[data-ok]').click(); await F.first().waitFor({ state: 'detached' }); await p.waitForFunction(() => !document.querySelector('#v-programma .biglietto')); if ((await file()).length) visto.tolto = await file(); await p.locator('nav.tabs a[href="#info"]').click(); await p.locator('#todo-volo').waitFor({ state: 'attached' }); await p.waitForFunction(() => !document.querySelector('#todo-volo').checked && !document.querySelector('#v-info .biglietto'));
        // Un codice QR su fondo trasparente: in JPEG il trasparente diventerebbe nero, come il codice
        const qr = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 20; c.getContext('2d').fillRect(0, 0, 9, 20); return c.toDataURL('image/png').split(',')[1]; }); await apriTutto(p); await p.locator('#p-biglietti [data-act="biglietto-nuovo"]').click(); await F.locator('#bg-t').fill('Museo'); await F.locator('[type=file]').setInputFiles([{ name: 'qr.png', mimeType: 'image/png', buffer: Buffer.from(qr, 'base64') }]); await F.locator('[data-file] li').waitFor(); await ok(); await p.locator('#p-biglietti .biglietto').click(); await p.waitForFunction(() => document.querySelector('.bigvedi img')?.naturalWidth === 20);
        const colori = await p.evaluate(() => { const x = Object.assign(document.createElement('canvas'), { width: 20, height: 20 }).getContext('2d'); x.drawImage(document.querySelector('.bigvedi img'), 0, 0); return [3, 16].map(n => x.getImageData(n, 9, 1, 1).data[0]); }); if (colori[0] > 30 || colori[1] < 225) visto.trasparente = colori;
      }
    }),
    // Gli alloggi mandati a chi parte con noi: il messaggio si legge da solo, il link li fa salvare sull'altro telefono ma solo dopo un sì. Il sito non li riceve
    pagina('Un alloggio mandato agli altri', '?v=' + CODICE + '#info', '#v-info .todo', {
      database: DOC, async poi(p, visto) {
        const K2 = `trip:${CODICE}:alloggi`, mandato = [], ascolta = x => x.on('request', r => { if (/Casa|ZX81|alloggi=/.test(decodeURIComponent(r.url()) + (r.postData() || ''))) mandato.push(r.url()); });
        const S = await p.evaluate(k => { const S = Alloggi.soste(TRIP.days).slice(0, 3); localStorage.setItem(k, JSON.stringify(Object.fromEntries(S.map((s, i) => [s.da, { id: s.da, dove: s.base, da: s.da, a: s.a, nome: 'Casa ' + (i + 1), indirizzo: i ? '' : 'Hverfisgata 5, 101 Reykjavík', codice: i === 1 ? '' : 'ZX81' + i }])))); return S; }, K2);
        const pronto = async () => { await p.goto(U + '?privacy'); await p.goto(U + '?v=' + CODICE + '#info'); await p.locator('#v-info .todo').first().waitFor(); await p.evaluate(() => { window.partiti = []; navigator.share = async x => { partiti.push(x.text); }; }); }, manda = p.locator('.sheet [type=submit]'), testo = () => p.evaluate(() => partiti.at(-1));
        await pronto(); await p.locator('#v-info [data-act="alloggio-manda"]').click(); if (await p.locator('.sheet input[name=s]:checked').count() !== 3) visto.tutti = 'non sono tutti scelti'; if (await largo(p)) visto.largo = 'manda';
        await p.locator('.sheet #am-' + S[1].i).uncheck(); await manda.click(); await p.locator('.sheet').waitFor({ state: 'detached' }); const T1 = await testo();
        if (!T1.includes(`\n\nCasa 1\n`) || !T1.includes('\nHverfisgata 5, 101 Reykjavík\nCodice: ZX810\n') || /Casa 2/.test(T1) || !/\n\nCasa 3\n.+\nCodice: ZX812\n/.test(T1) || !/\/\?v=\w+#alloggi=[\w-]+f$/.test(T1)) visto.testo = T1;
        // Dal giorno parte solo quello, e il codice si può lasciare a casa: allora non c'è nemmeno nel link
        await p.locator('nav.tabs a[href="#programma"]').click(); await p.locator('#acc [data-act=acc][data-i="0"]').click(); await p.locator('.day .casa [data-act="alloggio-manda"]').first().click(); if (await p.locator('.sheet input[name=s]:checked').count() !== 1) visto.uno = 'non è uno solo';
        await p.locator('.sheet #am-codici').uncheck(); await manda.click(); const T2 = await testo(), L2 = await p.evaluate(t => Alloggi.dalLink(t), T2); if (/ZX81|Casa 3/.test(T2) || JSON.stringify(L2.map(x => [x.nome, x.codice])) !== '[["Casa 1",""]]') visto.senzaCodice = [T2, L2];
        // L'altro telefono: prima del sì non si salva niente
        const link = T1.match(/#alloggi=.*$/)[0], q = await apri('?v=' + CODICE + link, { database: DOC }), P2 = q.p, foglio = P2.locator('.sheet'), tiene = () => P2.evaluate(k => Object.values(JSON.parse(localStorage.getItem(k) || '{}')).map(x => [x.nome, x.codice]).sort(), K2), va = async h => { await P2.evaluate(h => { location.hash = h; }, h); }; ascolta(P2);
        try {
          await foglio.waitFor(); if ((await tiene()).length || !/Casa 1[\s\S]*Hverfisgata 5[\s\S]*ZX810[\s\S]*Casa 3/.test(await foglio.innerText()) || await largo(P2)) visto.arrivo = [await tiene(), await foglio.innerText()];
          await foglio.locator('[data-no]').click(); if ((await tiene()).length || new URL(P2.url()).hash) visto.no = [await tiene(), P2.url()];
          await va(link); await foglio.locator('[type=submit]').click(); await foglio.waitFor({ state: 'detached' }); if (JSON.stringify(await tiene()) !== '[["Casa 1","ZX810"],["Casa 3","ZX812"]]' || new URL(P2.url()).hash) visto.salvato = [await tiene(), P2.url()];
          await va('info'); if (!await P2.locator('#todo-notte-' + S[0].i).isChecked() || await P2.locator('#todo-notte-' + S[1].i).isChecked()) visto.spunte = 'le cose da fare non seguono';
          await va(link); await P2.locator('.toast', { hasText: 'già su questo telefono' }).waitFor(); if (await foglio.count()) visto.gia = await foglio.innerText();
          // Chi ha già un altro alloggio per quelle notti lo perde solo se lo sceglie. Lo stesso alloggio senza codice non cancella il codice che c'è
          await P2.evaluate(k => { const x = JSON.parse(localStorage.getItem(k)), y = Object.values(x).find(y => y.nome === 'Casa 1'); y.nome = 'Mia'; localStorage.setItem(k, JSON.stringify(x)); }, K2); await P2.reload(); await P2.locator('#v-info .todo, .acc').first().waitFor();
          await va(link); await foglio.waitFor(); if (!/Prende il posto di «Mia»/.test(await foglio.innerText()) || await foglio.locator('input:checked').count()) visto.posto = await foglio.innerText(); await foglio.locator('[type=submit]').click(); if (!/Mia/.test(JSON.stringify(await tiene()))) visto.posto = await tiene(); await foglio.locator('input').check(); await foglio.locator('[type=submit]').click(); await foglio.waitFor({ state: 'detached' }); if (!/Casa 1/.test(JSON.stringify(await tiene()))) visto.posto = await tiene();
          await va(link.slice(0, -9)); await P2.locator('.toast', { hasText: 'non è intero' }).waitFor(); if (await foglio.count() || (await tiene()).length !== 2) visto.tagliato = await tiene();
          // Il messaggio intero incollato nel modulo: serve a chi usa l'icona sulla schermata Home
          await P2.evaluate(k => localStorage.removeItem(k), K2); await P2.goto(U + '?privacy'); await P2.goto(U + '?v=' + CODICE + '#info'); await notti(P2); await P2.locator('#v-info [data-act="alloggio"]').first().click();
          await P2.locator('#al-nome').evaluate((e, t) => { const d = new DataTransfer(); d.setData('text', t); e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, T1); await foglio.locator('text=Alloggi ricevuti').waitFor(); await foglio.locator('[type=submit]').click(); if ((await tiene()).length !== 2) visto.incollato = await tiene();
          if (q.errori.length) visto.errori2 = q.errori;
        } finally { await q.chiudi(); }
        if (mandato.length) visto.mandato = mandato;
      }
    }),
    // In viaggio, in un giorno che ha un piano B: con il sole sta chiuso, con il temporale si apre da solo sotto la previsione. Prima di partire le previsioni stanno sopra la valigia
    ...(conB < 0 ? [] : [['sole', { segno: 'clearsky_day', mm: 0, vento: 3 }], ['temporale', { segno: 'heavyrainandthunder', mm: 2, vento: 15 }]].map(([nome, tempo]) => pagina('In viaggio, con il ' + nome, '?v=' + CODICE, '.pianob', {
      database: DOC, ora: `${anno}-07-${due(3 + conB)}T08:00:00Z`, tempo, async poi(p, visto) {
        await p.locator('.meteo b').first().waitFor(); const x = await p.locator('.pianob').first().evaluate(b => [b.open, b.previousElementSibling?.className]), t = await p.locator('.meteo').first().innerText();
        if (nome === 'sole' ? x[0] || /vento/.test(t) : !x[0] || x[1] !== 'meteo' || !/vento 55/.test(t)) visto.pianob = [x, t];
      }
    }))),
    // Un piano B che non parla del tempo (qui la stanchezza del volo) anche con il temporale resta chiuso, e il tempo non viene dato per colpevole
    pagina('In viaggio, con il temporale e un piano B che parla d\'altro', '?v=' + CODICE, '.pianob', {
      database: { ...DOC, fields: campi({ dest: 'nuova-zelanda-sud', route: 'nz-alpi-e-fiordi', start: anno + '-12-12', persone: 3, citta: 'roma', r: { mese: 12, giorni: 9, budget: 2, clima: 1, selvaggio: 3, fatica: 3 } }) },
      ora: `${anno}-12-12T23:00:00Z`, tempo: { segno: 'heavyrainandthunder', mm: 2, vento: 15 }, async poi(p, visto) {
        await p.locator('.meteo b').first().waitFor(); const x = await p.locator('.pianob').first().evaluate(b => [b.open, b.firstChild.textContent, b.textContent]);
        if (x[0] || /tempo non aiuta/.test(x[1]) || !/stanchezza del volo/.test(x[2])) visto.pianob = x;
      }
    }),
    // Il treno di notte: di sera si dice che la notte è in viaggio, all'alba che si è ancora a bordo e quando si arriva, e a mattina fatta non se ne parla più. Il primo viaggio del catalogo che ne ha uno con l'ora
    ...[POSTI.flatMap(d => { const D = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'percorsi.json'), 'utf8')), L = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'collegamenti.json'), 'utf8')).links;
      return D.routes.filter(x => d.routes.some(y => y.id === x.id)).flatMap(x => x.days.flatMap((g, i) => { const s = g.stops.find(s => s.at && L.some(y => y.id === s.link && y.overnight)); return s && x.days[i + 1]?.base ? [{ d, x, i, s, l: L.find(y => y.id === s.link) }] : []; })); })[0]].filter(Boolean).flatMap(({ d, x, i, s, l }) => {
      const m = x.months[0], start = `${anno}-${due(m)}-12`, posto = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'destinazione.json'), 'utf8')), r = { mese: m, giorni: x.days.length, budget: 1, clima: 1, selvaggio: 3, fatica: 5 }, at = oraDel(s, O.piu(start, i)), [h, min] = at.split(':').map(Number), arrivo = h * 60 + min + Math.round(l.hours * 60) - 1440, alle = `${due(arrivo / 60 | 0)}:${due(arrivo % 60)}`, dopo = Math.max(720, arrivo + 150), fatta = `${due(dopo / 60 | 0)}:${due(dopo % 60)}`;
      // Quel giorno si è ancora dove il treno parte: il tramonto è quello di là, non quello di dove si arriva
      const qui = posto.bases.find(b => b.id === l.from)?.ll, cala = qui && O.sole(posto, O.piu(start, i), qui).tramonto;
      return [['di sera', i, '22:30', false], ['a bordo', i + 1, '05:00', true], ['a mattina fatta', i + 1, fatta, false]].map(([nome, g, ora, bordo]) => pagina('Il treno di notte, ' + nome, '?v=' + [d.id, x.id, start, Object.values(r).join('-')].join('.'), '.adesso', {
        ora: new Date(Date.parse(`${O.piu(start, g)}T${ora}Z`) - O.scartoUTC(posto, O.piu(start, g)) * 36e5).toISOString(), async poi(p, visto) {
          const t = await p.locator('main').innerText(), n = await p.locator('#bordo').count(), b = n ? await p.locator('#bordo').innerText() : '';
          if (n !== +bordo || bordo && (!b.includes(at) || !b.includes(alle) || !b.includes(l.text)) || g === i && !/stanotte\s+in viaggio/i.test(t)) visto.notte = [n, b.slice(0, 300)];
          const letto = t.match(/tramonto\s+(\d\d):(\d\d)/i); if (g === i && qui && letto && Math.abs(letto[1] * 60 + +letto[2] - cala) > 3) visto.tramonto = [letto[0], O.ora(cala)];
        }
      }));
    }),
    // La giornata non finisce a mezzanotte: di notte "Oggi" e la scheda delle emergenze parlano ancora dell'albergo di quella sera. Un volo alle 2:30 è la fine della giornata, non il suo mattino, e resta in vista finché non è passato
    ...[['di giorno, si atterra dopo mezzanotte', '07-03T15:00', 1, /prossima tappa, dopo mezzanotte\s+02:30\s+arrivo/i], ['prima di atterrare', '07-04T01:00', 1, /prossima tappa\s+02:30\s+arrivo/i], ['appena atterrati', '07-04T03:00', 1, /adesso\s+02:30\s+arrivo/i], ['la mattina dopo', '07-04T07:00', 2, /prossima tappa/i],
      ['una notte qualunque', '07-07T01:00', 4, /stanotte/i], ['e la sua mattina', '07-07T06:30', 5, /prossima tappa/i], ['il pomeriggio prima di un volo di notte', '07-13T16:00', 11, /rientro da/i], ['prima del volo', '07-14T00:30', 11, /prossima tappa\s+02:00\s+rientro/i], ['dopo il volo', '07-14T07:00', 0, /./]
    ].map(([nome, ora, giorno, c]) => pagina('La notte in viaggio, ' + nome, '?v=' + CODICE, '#v-programma .acc', {
      database: { ...DOC, fields: { ...DOC.fields, ...campi({ voli: { arrivo: anno + '-07-04T02:30', rientro: anno + '-07-14T02:00' } }) } }, ora: `${anno}-${ora}:00Z`, async poi(p, visto) {
        const t = await p.locator('main').innerText(), g = +(t.match(/oggi, giorno (\d+) di 11/i) || [])[1] || 0; if (g !== giorno || !c.test(t)) visto.notte = [g, t.slice(0, 500)];
        if (giorno !== 4) return; const casa = (t.match(/stanotte\s+an? ([^\n]+)/i) || [])[1]; await p.locator('[data-act="sos"]').first().click(); const e = await p.locator('.sos-sheet').innerText(); if (!casa || !e.includes(casa)) visto.sos = [casa, e.slice(0, 300)];
      }
    })),
    // In viaggio si tocca camminando e di fretta: SOS, "Naviga" e "Segna come visto" prendono il dito su almeno 44 punti
    // «Segna come visto» c'è solo dal primo giorno del viaggio: si guarda in viaggio
    pagina('I pulsanti si toccano bene', '?v=' + VIAGGI[0].id + '#programma', '.sosbtn', { ora: VIAGGI[0].id.split('.')[2] + 'T10:00:00Z', async poi(p, visto) {
      await p.locator('#acc .acc > button').nth(1).click(); await p.locator('.stops .nav').first().scrollIntoViewIfNeeded();
      const stretti = await p.evaluate(() => ['header .casa', '.temabtn', '.sosbtn', '.stops .nav', '.stampbtn', '.acts .letto', 'nav.tabs a'].filter(q => { const e = document.querySelector(q); if (e.closest('.stops')) e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(), y = r.top + r.height / 2; return [y - 21, y + 21].some(v => !e.contains(document.elementFromPoint(r.left + r.width / 2, v))); }));
      if (stretti.length) visto.stretti = stretti;
    } }),
    // Un giorno di autobus: la corsa di adesso dice già in Oggi quale, da dove e che cosa fare se si perde, e "Naviga" chiede i mezzi pubblici. Il primo viaggio del catalogo che ha un giorno così
    ...[POSTI.flatMap(d => { const D = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'percorsi.json'), 'utf8')), L = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'collegamenti.json'), 'utf8')).links;
      return D.routes.filter(x => x.vehicle === 'public' && d.routes.some(y => y.id === x.id)).flatMap(x => x.days.flatMap((g, i) => { const s = i && i < x.days.length - 1 && !g.vehicle && g.stops[0], l = s?.link && L.find(y => y.id === s.link); return l?.warning && l.text && s.at && !x.climate ? [{ d, x, i, s, l }] : []; })); })[0]].filter(Boolean).map(({ d, x, i, s, l }) => {
      const m = x.months[0], start = `${anno}-${due(m)}-12`, giorno = O.piu(start, i), r = { mese: m, giorni: x.days.length, budget: 1, clima: 1, selvaggio: 3, fatica: 5 };
      return pagina('In viaggio, la corsa di adesso', '?v=' + [d.id, x.id, start, Object.values(r).join('-')].join('.'), '.adesso .ora', {
        ora: new Date(Date.parse(`${giorno}T${oraDel(s, giorno)}Z`) + 3e5 - O.scartoUTC(JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'destinazione.json'), 'utf8')), giorno) * 36e5).toISOString(), async poi(p, visto) {
          const t = await p.locator('.adesso .ora').innerText(), va = await p.locator('.adesso .ora a.btn').getAttribute('href');
          if (!/^adesso/i.test(t) || !t.includes(l.text) || !t.includes(l.warning) || !va.endsWith('&travelmode=transit')) visto.corsa = [t.slice(0, 200), va];
        }
      });
    }),
    // In viaggio Info comincia dai numeri di emergenza; le liste di prima della partenza stanno in fondo, chiuse, e restano aperte quando la pagina si ridisegna
    // Alle 15:40 ancora alla prima di tre tappe: il foglio, la scelta di chi viaggia, Oggi con le ore nuove, e il giorno dopo più niente
    pagina('Siamo in ritardo: dal foglio a Oggi', '?v=' + CODICE, '.rifai', {
      database: DOC, ora: `${anno}-07-05T15:40:00Z`, altro: { viewport: { width: 320, height: 640 } }, async poi(p, visto) {
        const box = p.locator('.esito .box'), righe = () => p.locator('.esito .adesso li').evaluateAll(L => L.map(l => (l.className ? 'x ' : '') + l.querySelector('.che > span').innerText.replace(/\s+/g, ' '))), apri = async () => { await p.locator('.rifai').click(); await box.waitFor(); };
        const riapri = async ora => { await p.clock.setFixedTime(new Date(ora)); await p.goto(U + '?privacy'); await p.goto(U + '?v=' + CODICE); await p.locator('.adesso').waitFor(); };
        await apri(); if (await p.locator('[name=ora]').inputValue() !== '15:40' || await p.evaluate(() => document.activeElement.tagName) !== 'H3') visto.apre = await p.locator('[name=ora]').inputValue();
        await p.locator('[name=da]').selectOption('0'); let L = await righe(); if (!/^Saltate [^.]+ Il resto ci sta\. Ripartite entro le 1\d:\d5\.$/.test((await box.innerText()).replace(/\s+/g, ' ')) || L.length !== 3 || !/^x /.test(L[1]) || !/^18:\d\d A .+ per la notte$/.test(L[2])) visto.foglio = [await box.innerText(), L];
        if (await p.evaluate(() => { const b = document.querySelector('.sheet .pn'); return b.scrollWidth > b.clientWidth; })) visto.largo = 'il foglio';
        await p.locator('[data-tieni]').click(); L = await righe(); if (L.some(x => /^x/.test(x)) || !/Finite verso le 22:\d\d\./.test(await box.innerText())) visto.tieni = [L, await box.innerText()];
        await p.locator('[data-via="2"]').click(); await p.locator('[data-piu="60"]').click(); L = await righe(); if (await p.locator('[name=ora]').inputValue() !== '16:40' || !/^18:/.test(L[0]) || !/^x /.test(L[1])) visto.dopo = L;
        await p.locator('[data-usa]').click(); await p.locator('#rifatte').waitFor(); const oggi = () => p.locator('#v-programma > .adesso').innerText(), t = await oggi(); if (!/Prossima tappa\s+18:\d\d/.test(t) || !/Oggi la saltate/.test(t) || !/dalle 16:40/.test(await p.locator('#rifatte').innerText()) || await largo(p)) visto.oggi = t;
        if (!(await p.locator('#day-2 .stops .t').allInnerTexts()).every(h => !/^18/.test(h))) visto.giorno = 'il programma scritto è cambiato';
        await riapri(`${anno}-07-05T18:20:00Z`); if (!/Adesso\s+18:/.test(await oggi())) visto.resta = await oggi();
        await p.locator('[data-act="ritardo-via"]').click(); await p.locator('#rifatte').waitFor({ state: 'detached' }); if (/saltate/.test(await oggi()) || await oggi() === t) visto.torna = await oggi();
        await apri(); await p.locator('[name=da]').selectOption('0'); await p.locator('[data-usa]').click(); await p.locator('#rifatte').waitFor(); await riapri(`${anno}-07-06T09:00:00Z`); if (await p.locator('#rifatte').count()) visto.domani = 'valgono anche domani';
      }
    }),
    // «Chiedi al viaggio»: la domanda, la risposta con le righe del viaggio, il salto al posto giusto. Non parte e non si salva niente
    pagina('Chiedi al viaggio: dal campo alla risposta', '?v=' + CODICE, '#v-programma .alviaggio', {
      database: DOC, ora: `${anno}-07-05T11:30:00Z`, altro: { viewport: { width: 320, height: 640 } }, async poi(p, visto) {
        const partite = [], R = p.locator('.av-esito'), q = p.locator('#do-q'), testo = async () => (await R.innerText()).replace(/\s+/g, ' '), chiedi = async x => { await q.fill(x); await q.press('Enter'); return testo(); };
        await p.locator('#v-programma .alviaggio').click(); await p.locator('.av-esempi button').first().waitFor(); p.on('request', r => partite.push(r.url()));
        const E = p.locator('.av-esempi button'), n = await E.count(); for (let i = 0; i < n; i++) { await E.nth(i).click(); if (!await R.locator('.av-risp').count() || await R.locator('.box').count()) visto.esempio = [await E.nth(i).innerText(), await testo()]; } if (n < 4) visto.pochi = n;
        let t = await chiedi('dove si parcheggia a jokulsarlon'); if (!/Jökulsárlón .*parcheggio 1\.\d+ corone/.test(t)) visto.posto = t;
        t = await chiedi('una farmacia aperta adesso'); const u = new URL(await R.locator('a[target]').first().getAttribute('href')); if (!/Nel viaggio non si parla di «farmacia»/.test(t) || !/Cerca una farmacia vicino a/.test(t) || u.host !== 'www.google.com' || !/^farmacia vicino a /.test(u.searchParams.get('query'))) visto.manca = [t, u.href];
        t = await chiedi('ho perso il passaporto'); if (await R.locator('a[href^="tel:"]').count() < 2 || !await R.locator('a[href="tel:112"]').count()) visto.numeri = t;
        if (await p.evaluate(() => { const s = document.querySelector('.sheet .pn'), h = s.querySelector('h3').getBoundingClientRect(), q = document.querySelector('#do-q').getBoundingClientRect(); return q.top < h.bottom; })) visto.coperto = 'il campo sta sotto il titolo';
        t = await chiedi('abracadabra zum zum'); if (!/abracadabra/.test(t) || await R.locator('.av-risp').count()) visto.niente = t;
        if (await p.evaluate(() => { const b = document.querySelector('.sheet .pn'); return b.scrollWidth > b.clientWidth; }) || await largo(p)) visto.largo = 'il foglio';
        if (partite.length || await p.evaluate(() => /parcheggia|abracadabra/.test(JSON.stringify({ ...localStorage })))) visto.esce = partite;
        await chiedi('quanto dura latrabjarg'); await R.locator('[data-act="open-day"]').first().click(); await p.waitForFunction(() => /Látrabjarg/.test(document.activeElement.innerText)); if (await p.locator('.sheet').count()) visto.foglio = 'resta aperto';
        await p.locator('nav.tabs a[href="#info"]').click(); await p.locator('#v-info .alviaggio').click(); if (await q.inputValue() !== 'quanto dura latrabjarg') visto.ritrova = await q.inputValue();
        await chiedi('serve il passaporto?'); await R.locator('[data-act="info-apri"]').first().click(); await p.waitForFunction(() => /^Entrare in/.test(document.activeElement.innerText)); if (!await p.locator('#p-documenti[open]').count()) visto.info = 'la lista è chiusa';
      }
    }),
    // In viaggio: il cambiamento si scrive alla tappa, resta sul telefono, e in WhatsApp c'è già scritto. Le tappe di domani non lo chiedono
    pagina('Qualcosa è cambiato: dalla tappa al messaggio', '?v=' + CODICE, '#day-2 .va-link', {
      database: DOC, ora: `${anno}-07-05T15:30:00Z`, altro: { viewport: { width: 320, height: 640 } }, async poi(p, visto) {
        const L = p.locator('#day-2 .va-link'), testo = () => p.locator('.va-manda [data-wa]').getAttribute('data-wa'), foglio = () => p.evaluate(() => { const b = document.querySelector('.sheet .pn'); return b.scrollWidth > b.clientWidth; });
        if (await L.count() !== 3) visto.tappe = await L.count();
        await L.first().click(); await p.locator('[data-che]').first().waitFor(); if (await p.locator('.va-manda').isVisible()) visto.vuoto = 'si può mandare senza aver scritto niente'; if (await p.evaluate(() => document.activeElement.tagName) === 'TEXTAREA') visto.tastiera = 'si apre da sola';
        await p.locator('[data-che="prezzo"]').click(); await p.locator('#va-che').fill('Costa 1.200 corone'); await p.locator('#va-che').blur();
        const t = await testo(); if (!/^Ciao Daniele!.*«.+» \(Islanda, luglio \d{4}\)/.test(t) || !/\nDynjandi: prezzo diverso\. Costa 1\.200 corone\n/.test(t) || !/islanda, is-ring-road, is-dynjandi$/.test(t) || t.includes(CODICE) || /http/.test(t)) visto.testo = t;
        await p.locator('.va-leggi summary').click(); if (await p.locator('.va-leggi p').innerText() !== t) visto.leggi = await p.locator('.va-leggi p').innerText(); if (await foglio()) visto.largo = 'il foglio';
        // Chiuso subito dopo l'ultima lettera: non si perde
        await p.locator('#va-che').fill('Costa 1.300 corone'); await p.locator('.sheet [data-x]').click(); await p.reload(); await L.first().waitFor(); if (!/Avete segnato/.test(await L.first().innerText())) visto.segnato = await L.first().innerText();
        await L.first().click(); if (await p.locator('#va-che').inputValue() !== 'Costa 1.300 corone' || await p.locator('[data-che="prezzo"]').getAttribute('aria-pressed') !== 'true') visto.ritrova = await p.locator('#va-che').inputValue();
        await p.locator('[data-che="prezzo"]').click(); await p.locator('#va-che').fill(''); await p.locator('.sheet [data-x]').click(); await p.waitForFunction(() => /cambiato\?/.test(document.querySelector('#day-2 .va-link').innerText));
        await p.locator('#acc .acc').nth(3).locator('> button').click(); await p.locator('#day-3').waitFor(); if (await p.locator('#day-3 .va-link').count()) visto.domani = 'si chiede prima di esserci';
      }
    }),
    // A viaggio finito: prima i luoghi visti, un tocco per ognuno, quello che era cambiato, e un messaggio solo. Senza il numero di Daniele niente si perde
    pagina('Com\'è andata: dalla scheda al messaggio', '?v=' + CODICE, '.conto[data-act="andata"]', {
      database: DOC, ora: `${anno}-07-20T09:00:00Z`, altro: { viewport: { width: 320, height: 640 } }, memoria: { [`trip:${CODICE}:timbri`]: { 'is-dynjandi': { id: 'is-dynjandi', t: 1 }, 'is-godafoss': { id: 'is-godafoss', t: 1 } }, [`trip:${CODICE}:cambiato`]: { 'is-hverir': { id: 'is-hverir', n: 'Hverir', che: ['orari'], testo: '' }, 'is-sparito': { id: 'is-sparito', n: 'Un posto tolto', che: ['chiuso'], testo: '' } } }, async poi(p, visto) {
        const carta = p.locator('.conto[data-act="andata"]'), voto = (k, v) => p.locator(`[data-voto="${k}"][data-v="${v}"]`), testo = () => p.locator('.va-leggi p').textContent();
        if (await p.locator('.conto', { hasText: 'Com\'è andata?' }).count() !== 1) visto.schede = 'il nome c\'è due volte';
        await carta.click(); await p.locator('.va-luoghi').first().waitFor(); if (await p.locator('.bdy > .va-luoghi li').count() !== 2) visto.visti = await p.locator('.bdy > .va-luoghi li').count();
        await voto('is-dynjandi', 'no').click(); await voto('is-dynjandi', 'si').click(); await voto('is-godafoss', 'no').click(); await p.locator('.va-altri summary').click(); await voto('is-dettifoss', 'si').click(); await voto('is-dettifoss', 'si').click();
        await p.locator('#va-dove').selectOption('is-stokksnes'); await p.locator('.va-fatto').waitFor(); await p.locator('[data-che="chiuso"]').click(); await p.locator('.va-fatto').click(); await p.locator('#va-testo').fill('Il terzo giorno era pieno'); await p.locator('#va-testo').blur();
        const t = await testo(); if (!/pena:\n- Dynjandi\n\nNon ne valeva la pena:\n- Goðafoss\n\nChe cosa era cambiato:\n- Hverir: orari diversi\n- Un posto tolto: era chiuso\n- Stokksnes[^\n]*: era chiuso\n\nIl terzo giorno era pieno\n\n/.test(t) || /Dettifoss|http/.test(t) || t.includes(CODICE)) visto.testo = t;
        if (await p.evaluate(() => { const b = document.querySelector('.sheet .pn'); return b.scrollWidth > b.clientWidth; })) visto.largo = 'il foglio';
        // Il numero può mancare: si dice, e quello che si è scritto resta
        const manda = p.locator('.va-manda a'), senza = p.locator('.va-senza'), numero = await manda.isVisible(); if (numero === await senza.isVisible()) visto.numero = 'pulsante e spiegazione insieme, o nessuno dei due';
        await p.evaluate(() => { document.querySelector('.va-manda [data-wa]').hidden = true; }); if (!await senza.isVisible()) visto.senza = 'non si dice niente';
        await p.locator('.sheet [data-x]').click(); await p.reload(); await carta.click(); await p.locator('.va-luoghi').first().waitFor(); if (await testo() !== t) visto.dopo = await testo();
      }
    }),
    // Dove non c'è rete il viaggio si apre dalla copia salvata: i passi sono lì dentro. Una copia di prima non li ha, e il pulsante non c'è
    pagina('Siamo in ritardo: senza rete', '?v=' + CODICE, '.rifai', {
      database: DOC, ora: `${anno}-07-05T15:40:00Z`, async poi(p, visto) {
        const copia = () => p.evaluate(async c => { const r = await (await caches.open('creaviaggi-dati')).match(new URL('catalogo/copia/' + c, location.href)); return r ? (await r.json()).trip.days.filter(d => d.passi).length : -1; }, CODICE); for (let i = 0; i < 50 && await copia() < 1; i++) await p.waitForTimeout(100);
        await p.context().route(/firestore|\/percorsi\.json/, r => r.abort()); await p.reload(); await p.locator('.rifai').click(); await p.locator('[name=da]').selectOption('0'); if (!/^Saltate /.test(await p.locator('.esito .box').innerText())) visto.rete = await p.locator('.esito').innerText();
        await p.evaluate(async c => { const C = await caches.open('creaviaggi-dati'), u = new URL('catalogo/copia/' + c, location.href).href, x = await (await C.match(u)).json(); x.trip.days.forEach(d => { delete d.passi; }); await C.put(u, new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json' } })); }, CODICE);
        await p.reload(); await p.locator('.adesso').waitFor(); if (await p.locator('.rifai').count()) visto.vecchia = 'il pulsante senza i passi';
      }
    }),
    // «Abbiamo tempo»: il primo viaggio del catalogo dove, finita una tappa e prima della successiva, c'è un luogo vicino che ci sta. Il foglio lo dice, il programma non cambia, non si salva e non parte niente
    ...[await (async () => {
      const A = require('../abbina.js'), C = require('../componi.js'), V = require('../viaggi.js'), T = require('../tempo.js'), Z = require('../ritardo.js'), leggi = async f => JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', f), 'utf8')), cat = await A.carica(leggi);
      for (const { id } of cat.destinazioni) {
        const [D, extra, libro, tempi] = await Promise.all([A.completa(leggi, id), ...['extra', 'libro', 'tempi'].map(f => leggi(`${id}/${f}.json`))]);
        for (const x of D.routes) {
          const m = x.months.at(-1), v = [id, x.id, `${anno}-${due(m)}-12`, [m, x.days.length, 1, 1, 3, 5].join('-')].join('.'), t = C.componi(v, V.leggi(v), { D, extra, libro, tempi, regole: cat.regole });
          for (const [i, g] of t.days.entries()) for (let j = 0; i && j < g.stops.length - 1; j++) {
            const M = g.stops.map(s => s.h ? +s.h.slice(0, 2) * 60 + +s.h.slice(3) : null); if (M.includes(null)) continue; const ora = Math.ceil((M[j] + g.passi.s[j].d) / 5) * 5, r = T.proposte({ P: g.passi, M, da: j, t: ora });
            if (r.posti.length) return { v, i, j, ora: Z.ora(ora), g, r, scarto: O.scartoUTC(D.dest, g.d), tz: g.tz };
          }
        }
      }
    })()].filter(x => x && !x.tz).map(({ v, j, ora, g, r, scarto }) => pagina('Abbiamo tempo: il foglio', '?v=' + v, '.avanza', {
      ora: new Date(Date.parse(`${g.d}T${ora}Z`) - scarto * 36e5).toISOString(), altro: { viewport: { width: 320, height: 640 } }, async poi(p, visto) {
        const partite = [], tutto = () => p.evaluate(() => JSON.stringify({ ...localStorage })), oggi = () => p.locator('#v-programma > .adesso').innerText(), prima = [await tutto(), await oggi()]; await p.locator('.avanza').click(); await p.locator('.esito .box').waitFor(); p.on('request', q => partite.push(q.url()));
        await p.locator('[name=da]').selectOption(String(j)); await p.locator('[data-piu="0"]').click(); const L = await p.locator('.vicini li').allInnerTexts(), box = await p.locator('.esito .box').innerText();
        if (await p.locator('[name=ora]').inputValue() !== ora || L.length !== r.posti.length || !L.every((t, k) => t.includes(r.posti[k].q.n) && /Ripartite entro le \d\d:\d\d/.test(t)) || !box.includes(g.stops[r.prossima.j].n)) visto.foglio = [box, L];
        const u = new URL(await p.locator('.vicini a').first().getAttribute('href')); if (u.host !== 'www.google.com' || u.searchParams.get('destination') !== r.posti[0].q.ll.join() || (u.searchParams.get('travelmode') === 'transit') === r.posti[0].auto) visto.naviga = u.href;
        if (await p.evaluate(() => { const b = document.querySelector('.sheet .pn'); return b.scrollWidth > b.clientWidth || [...b.querySelectorAll('.parti :is(button, select, input), .esito a')].some(x => x.getBoundingClientRect().height < 43.5); }) || await largo(p)) visto.largo = 'il foglio, o un pulsante basso';
        await p.locator('[name=ora]').fill('23:00'); await p.locator('[name=ora]').dispatchEvent('change'); if (await p.locator('.vicini').count() || !/Oggi non avete tempo in più|non c'è altro/.test(await p.locator('.esito .box').innerText())) visto.tardi = await p.locator('.esito').innerText();
        if (partite.length || await tutto() !== prima[0] || await oggi() !== prima[1]) visto.esce = [partite, await tutto() === prima[0]];
      }
    })),
    // La corsa persa e il volo che non aspetta: niente elenco, ma che cosa fare
    pagina('Siamo in ritardo: la corsa persa', '?v=norvegia-nord.no-lofoten-senza-auto.2027-06-10.6-8-2-1-3-5', '.rifai', {
      ora: '2027-06-12T12:35:00Z', async poi(p, visto) {
        await p.locator('.rifai').click(); const a = p.locator('.esito a.btn'); await a.waitFor(); const u = new URL(await a.getAttribute('href')); if (!/non la prendete più/.test(await p.locator('.esito .guaio').innerText()) || u.host !== 'www.google.com' || u.searchParams.get('travelmode') !== 'transit' || !/^[\d.]+,[\d.]+$/.test(u.searchParams.get('origin')) || await p.locator('[data-usa], .esito .adesso').count()) visto.corsa = [u.href, await p.locator('.esito').innerText()];
      }
    }),
    pagina('In viaggio, Info comincia dalle emergenze', '?v=' + CODICE + '#info', '#p-prenotare', {
      database: DOC, ora: `${anno}-07-05T08:00:00Z`, async poi(p, visto) {
        const primo = await p.locator('#v-info h2').first().innerText(), chiuse = !await p.locator('#p-prenotare[open], #p-documenti[open], #p-valigia[open]').count(), avvisi = await p.locator('#v-info h2[data-s=Sicurezza], #v-info h2[data-s=Guidare], #v-info h2[data-s="Da sapere"]').evaluateAll(L => L.length === 3 && L.every(h => !h.closest('details') && h.getClientRects().length));   // gli avvisi non stanno mai in una parte chiusa
        await parte(p, 'Prenotare'); await p.locator('header [data-act="tema-flip"]').click();
        if (!/^emergenze/i.test(primo) || !chiuse || !avvisi || !await p.locator('#p-prenotare[open] #todo-volo').count()) visto.info = [primo, chiuse, avvisi];
      }
    }),
    pagina('Valigia con le previsioni, tre giorni prima','?v=' + CODICE + '#info', '#meteo-valigia', {
      database: DOC, ora: `${anno}-06-30T08:00:00Z`, tempo: { segno: 'rain', mm: .2, vento: 3 }, async poi(p, visto) {
        await p.locator('#meteo-valigia:not(:empty)').waitFor(); const t = await p.locator('#meteo-valigia').innerText(); if (!/^Previsioni per i primi \d giorni: da 9° a 9°, pioggia in \d giorni su \d\.$/.test(t)) visto.valigia = t;
      }
    }),
    // Il catalogo è cambiato dopo la creazione del viaggio: si apre lo stesso e dice che cosa rivedere. Solo se il percorso non c'è proprio più, si dice quello
    pagina('Un viaggio che in quel mese non va più bene', '?v=' + CODICE, '#rivedere li', { database: { ...DOC, fields: { ...DOC.fields, ...campi({ start: anno + '-01-10', r: { mese: 1, giorni: 11, budget: 2, clima: 0, selvaggio: 3, fatica: 5 } }) } } }),
    pagina('Un viaggio con un percorso che non c\'è più', '?v=' + CODICE, '.empty h2:has-text("non si apre più")', { database: { ...DOC, fields: { ...DOC.fields, ...campi({ route: 'is-che-non-esiste' }) } } }),
    // Il libro ha una musica per il Nord e una per il Sud: un viaggio per ogni stile
    ...[...new Map(POSTI.map((d, i) => [JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', d.id, 'libro.json'), 'utf8')).style, i]))].map(([stile, i]) =>
      pagina(`Il libro e la sua musica, stile ${stile}`, `?v=${VIAGGI[i].id}#scopri`, '[data-esp-book]:visible', {
        async poi(p) { const musica = p.waitForResponse(/\/audio\//); await p.locator('[data-esp-book]:visible').first().click(); const r = await musica; if (!r.ok()) throw Error(r.url() + ' ' + r.status()); }
      })),
    pagina('Foglio SOS e libro', '?v=' + VIAGGI[0].id, '#v-programma .acc', {
      async poi(p) {
        await p.locator('.sosbtn').click(); await p.locator('.sheet .sosn').first().waitFor();
        await p.keyboard.press('Escape'); await p.locator('.sheet').waitFor({ state: 'detached' });
        await p.locator('[data-esp-book]:visible').first().click(); await p.locator('.bk-cover').waitFor();
      }
    }),
    async () => {   // la prima visita salva l'app: dopo, il viaggio si riapre senza rete
      // Nel motore di Safari l'interruttore "senza rete" di Playwright non lascia ricaricare la pagina: lì si spegne il server (chiudendo solo le richieste la prova falliva una volta su cinque)
      let giu = false; const solo = http.createServer((q, r) => server.emit('request', q, r)); await new Promise(fatto => solo.listen(0, '127.0.0.1', fatto));
      const base = `http://127.0.0.1:${solo.address().port}/`, { p, errori, chiudi } = await apri('?v=' + VIAGGI[0].id, { altro: { serviceWorkers: 'allow' }, base }), visto = {};
      try {
        await p.locator('#v-programma .acc').first().waitFor();
        await p.locator('nav.tabs a[href="#info"]').click(); await parte(p, 'App e dati'); await p.locator('#rete', { hasText: 'Pronto senza rete' }).waitFor({ timeout: 25000 });
        if (SAFARI) { giu = true; errori.length = 0; solo.closeAllConnections(); await new Promise(fatto => solo.close(fatto)); } else await p.context().setOffline(true); await p.reload(); await p.locator('nav.tabs a[href="#scopri"]').click();
        const foto = p.locator('.scimg img'); await foto.first().waitFor(); const n = await foto.count();
        for (let i = 0; i < n; i++) { await foto.nth(i).scrollIntoViewIfNeeded(); await p.waitForFunction(i => document.querySelectorAll('.scimg img')[i].naturalWidth, i); }
        await p.goto(base); await p.locator('.scelte button').first().waitFor();
      } catch (e) { visto.manca = e.message.split('\n')[0]; }
      const guai = errori.filter(x => !(giu && /Load failed|due to access control|Connection terminated|^\/127\.0\.0\.1:\d+\/\S+\.$/.test(x))); if (guai.length) visto.errori = guai;
      prova('Senza rete dopo la prima visita', !Object.keys(visto).length, visto);
      await chiudi(); if (!giu) solo.close();
    }
  ];
  await Promise.all([0, 1, 2].map(async () => { while (lavori.length) await lavori.shift()(); }));

  prova('Tutti i file chiesti dalle pagine ci sono', !mancanti.size, [...mancanti]);

  // Se la copia leggera di una foto manca si vede quella del catalogo. Per ultima: toglie le copie al server
  senzaFoto = true;
  const { p, chiudi } = await apri('?v=' + VIAGGI[0].id);
  const src = await p.waitForFunction(() => { const i = document.querySelector('.vcover img'); return i && i.complete && i.naturalWidth && i.getAttribute('src'); }).then(x => x.jsonValue(), () => null);
  prova('Senza le copie leggere si vede la foto del catalogo', /^catalogo\/.*\.jpg$/.test(src || ''), src);
  await chiudi();

  console.log(`\n${ok} ok, ${ko} NO`);
  await browser.close(); server.close(); process.exit(ko ? 1 : 0);
})();
