// Quello che dice la pagina della privacy è vero? Si usa un viaggio con parole segrete nelle note e negli alloggi, e si guarda in un browser vero che cosa esce dal telefono, verso chi, e che cosa resta dopo averlo tolto.
// Un servizio nuovo, o un dato che comincia a uscire, fa dire NO: allora si cambia la pagina (privacy.js) insieme all'app, poi questa prova.
// Uso: node strumenti/prova-privacy.js. Serve Playwright con Chromium, come per prova-pagine.js. Le regole del database hanno la loro prova: prova-regole.js
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright'), B = require('../database.js');
const radice = path.join(__dirname, '..'), TIPI = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', jpg: 'image/jpeg', png: 'image/png', avif: 'image/avif', woff2: 'font/woff2' };
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 700))); };

const CODICE = 'Prova0Prova0Prova0Pro1', CHIAVE = 'Chiave0Chiave0Chiave01', SEGRETI = /Segret/, FBCLID = 'TRACCIA';
// Chi riceve qualcosa mentre si usa l'app, e il nome con cui la pagina della privacy lo racconta. Un indirizzo che non è qui non deve ricevere niente
const SERVIZI = { 'firestore.googleapis.com': 'Google (Firestore)', 'api.met.no': 'MET Norway', 'tiles.openfreemap.org': 'OpenFreeMap', 's3.amazonaws.com': 'Amazon (Terrain Tiles)' };
// Dove portano i link che si toccano, e la parola che li racconta
const LINK = { 'www.google.com': 'Google Maps', 'wa.me': 'WhatsApp', 'www.met.no': 'MET Norway', 'www.viaggiaresicuri.it': 'Viaggiare Sicuri' }, FOTO = /^(www\.flickr\.com|unsplash\.com|commons\.wikimedia\.org|creativecommons\.org|www\.pexels\.com)$/;

const valore = v => typeof v === 'number' ? { integerValue: String(v) } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === 'object' ? { mapValue: { fields: campi(v) } } : { stringValue: v }, campi = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, valore(v)]));
const V = { dest: 'islanda', route: 'is-ring-road', start: '2027-07-03', r: { mese: 7, giorni: 11, budget: 2, clima: 0, selvaggio: 3, fatica: 5 }, persone: 3, citta: 'roma', voli: { arrivo: '2027-07-03T10:07', rientro: '2027-07-13T18:03' } };
const MIO = { id: CODICE, nome: 'Ring Road', v: V }, LISTA = 'crea-viaggi:viaggi', DEL = `trip:${CODICE}:`;
const ALLOGGI = { '2027-07-04': { id: '2027-07-04', nome: 'Segreto Hotel', indirizzo: 'Via Segreta 1, Stykkisholmur', codice: 'Segreto77', dove: 'Búðardalur', da: '2027-07-04', a: '2027-07-05' } }, NOTE = { n1: { id: 'n1', testo: 'Segreta cena\nalle 20:30', d: '2027-07-04', t: 'Snæfellsnes, fino al Kirkjufell' } };
const NOMI = { 'p-segreta': { id: 'p-segreta', n: 'Segreta', r: 0 }, 'p-segretino': { id: 'p-segretino', n: 'Segretino', r: 0 } }, SPESE = { '1mjabcdef00': { id: '1mjabcdef00', r: 0, c: 4242, da: 'p-segreta', per: ['p-segreta', 'p-segretino'], d: '2027-07-04', t: 'Segreta benzina' } };
const BIGLIETTI = { bsegreto: { id: 'bsegreto', t: 'Segreto volo', d: '2027-07-04', h: '10:05', codice: 'Segreto88', nota: 'Segreto posto', per: '', f: [{ id: 'fsegreto', n: 'Segreta carta.pdf', tipo: 'application/pdf' }] } };
const VALIGIA = { 'v-segretophon': { id: 'v-segretophon', t: 'Segreto phon', tutti: 1, chi: 'Segreta', r: 0 }, 'v-segretopigiama': { id: 'v-segretopigiama', t: 'Segreto pigiama', r: 0 } };
const DIARIO = { '2027-07-04': { id: '2027-07-04', testo: 'Segreto diario', t: 'x', f: [{ id: 'dsegreto' }] } };
const SCRITTI = { [LISTA]: [MIO], [DEL + 'alloggi']: ALLOGGI, [DEL + 'note']: NOTE, [DEL + 'spese']: SPESE, [DEL + 'gruppo']: NOMI, [DEL + 'ui:io']: 'p-segreta', [DEL + 'biglietti']: BIGLIETTI, [DEL + 'valigia']: VALIGIA, [DEL + 'diario']: DIARIO, [DEL + 'timbri']: { x: { id: 'x', t: 1 } } };

const FOTOMIA = '/9j/4AAQSkZJRgABAQAAAQABAAD/4QA+RXhpZgAATU0AKgAAAAgAAgEOAAIAAAAPAAAAJgESAAMAAAABAAYAAAAAAABTZWdyZXRvIHNjYXR0bwAA/9sAQwAUDg8SDw0UEhASFxUUGB4yIR4cHB49LC4kMklATEtHQEZFUFpzYlBVbVZFRmSIZW13e4GCgU5gjZeMfZZzfoF8/9sAQwEVFxceGh47ISE7fFNGU3x8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8/8AAEQgAHgAUAwEiAAIRAQMRAf/EABcAAQEBAQAAAAAAAAAAAAAAAAAGBQf/xAAaEAEAAQUAAAAAAAAAAAAAAAAAAQQFNYKy/8QAFQEBAQAAAAAAAAAAAAAAAAAAAwX/xAAaEQEAAQUAAAAAAAAAAAAAAAAAAQMEMTNx/9oADAMBAAIRAxEAPwDOWdgw9Pt1KMWdgw9Pt1IKeVW91x1ogHSnO1nYMPT7dSjFnYMPT7dSCnlVvdcdaIB0p//Z';
const chiesti = [];   // quello che arriva al nostro sito
const server = http.createServer((q, r) => {
  chiesti.push(q.url + ' ' + (q.headers.referer || ''));
  const f = path.join(radice, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(radice + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPI[path.extname(f).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise(fatto => server.listen(0, '127.0.0.1', fatto));
  const U = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
  const DOC = { name: 'projects/x/databases/(default)/documents/viaggi/' + CODICE, fields: campi({ ...V, impronta: await B.impronta(CHIAVE), creato: new Date('2027-06-01'), aperto: new Date('2027-06-01'), scade: new Date('2028-06-01') }) };
  const VIA = { status: 404, body: JSON.stringify({ error: { code: 404, message: `Document "${DOC.name}" not found.`, status: 'NOT_FOUND' } }) };

  // db.viaggio: come risponde il database quando si chiede il viaggio. db.attesa: una promessa da aspettare prima di rispondere
  async function telefono(memoria = {}, { ora = '2027-07-04T09:30:00Z', finto, sw = 'block' } = {}) {
    const cx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'it-IT', reducedMotion: 'reduce', serviceWorkers: sw, acceptDownloads: true, geolocation: { latitude: 41.9, longitude: 12.5 }, permissions: ['geolocation', 'clipboard-read', 'clipboard-write'] });
    const p = await cx.newPage(), usciti = [], errori = [], db = { viaggio: { status: 200, body: JSON.stringify(DOC) } };
    p.setDefaultTimeout(15000);
    await cx.route(u => !u.href.startsWith(U), async r => {
      const q = r.request(), u = new URL(q.url()), si = (body, status = 200) => r.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body });
      usciti.push({ host: u.hostname, url: decodeURIComponent(q.url()), corpo: q.postData() || '', da: q.headers().referer || '' });
      if (u.hostname === 'firestore.googleapis.com') {
        if (q.method() !== 'GET') return si('{}');
        if (/contatto/.test(u.pathname)) return si(JSON.stringify({ name: 'a/contatto', fields: { whatsapp: { stringValue: '+39 000 0000000' } } }));
        await db.attesa; return si(db.viaggio.body, db.viaggio.status).catch(() => {});
      }
      if (u.hostname === 'api.met.no') return si(JSON.stringify({ properties: { timeseries: Array.from({ length: 200 }, (_, i) => ({ time: new Date(Date.parse(ora) + i * 36e5).toISOString(), data: { instant: { details: { air_temperature: 9, wind_speed: 3 } }, next_1_hours: { summary: { symbol_code: 'cloudy' }, details: { precipitation_amount: 0 } } } })) } }));
      return r.abort();
    });
    p.on('pageerror', e => errori.push(e.message));
    if (finto) await p.clock.install({ time: new Date(ora) });   // il tempo va avanti solo con runFor
    else await p.clock.setFixedTime(new Date(ora));
    await p.addInitScript(o => { if (!sessionStorage.getItem('pronto')) { sessionStorage.setItem('pronto', 1); for (const k in o) localStorage.setItem(k, JSON.stringify(o[k])); } window.mandati = []; navigator.share = async x => { mandati.push([x.title, x.text, x.url].filter(Boolean).join('\n')); }; }, memoria);
    // Il file di un biglietto sta in un'altra memoria del telefono (IndexedDB), e si guarda anche lì
    const mettiFile = () => p.evaluate(({ id, foto }) => Viaggi.deposito().then(db => new Promise(ok => { const t = db.transaction('file', 'readwrite'); t.objectStore('file').put({ byte: new TextEncoder().encode('%PDF-1.4 Segreto file').buffer, tipo: 'application/pdf' }, id + '/fsegreto'); t.objectStore('file').put({ byte: Uint8Array.from(atob(foto), c => c.charCodeAt(0)).buffer, tipo: 'image/jpeg' }, id + '/dsegreto'); t.oncomplete = () => { db.close(); ok(); }; })), { id: CODICE, foto: FOTOMIA });
    const file = () => p.evaluate(() => Viaggi.deposito().then(db => new Promise(ok => { const r = db.transaction('file').objectStore('file').getAllKeys(); r.onsuccess = () => { db.close(); ok(r.result); }; })));
    const resta = () => p.evaluate(async () => ({ ...localStorage, copie: (await Promise.all((await caches.keys()).map(async k => (await (await caches.open(k)).keys()).map(r => r.url)))).flat().filter(u => /copia\//.test(u)).join() }));
    return { p, usciti, errori, db, resta, mettiFile, file, chiudi: () => cx.close() };
  }
  // Gli orari dei voli di V, come li mostra l'app: 15:05
  const voliIn = t => [V.voli.arrivo, V.voli.rientro].every(x => t.includes(x.slice(11)));
  const tocca = (p, a) => p.evaluate(a => { const e = document.querySelector(`main [data-act="${a}"]`); if (!e) throw new Error('manca il pulsante ' + a); e.click(); }, a);
  const vai = async (p, s) => { await p.locator(`nav.tabs a[href="#${s}"]`).click(); await p.locator(`#v-${s}.on h2`).first().waitFor(); };

  // Un viaggio intero: tutte le pagine, i messaggi, il PDF, il calendario, SOS. Poi «Togli da questo telefono»
  async function giro() {
    const { p, usciti, errori, resta, mettiFile, file, chiudi } = await telefono(SCRITTI, { sw: 'allow' });
    await p.goto(`${U}?v=${CODICE}&fbclid=${FBCLID}#creatore=${CHIAVE}`); await p.locator('#acc .acc').first().waitFor();
    prova('L\'indirizzo resta pulito: via la chiave e i pezzi aggiunti dalle chat', p.url() === `${U}?v=${CODICE}`, p.url());
    prova('  e la chiave è sul telefono di chi ha creato il viaggio', JSON.parse((await resta())[LISTA])[0].k === CHIAVE);
    for (const s of ['mappa', 'scopri', 'giochi', 'info', 'programma']) await vai(p, s);
    await p.locator('#v-programma .appunto').first().waitFor(); await mettiFile(); await p.waitForTimeout(500);
    const link = await p.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].map(a => a.href).filter(h => !h.startsWith(location.origin)));
    // Ogni pulsante che manda qualcosa
    const mandati = async () => p.evaluate(() => mandati.splice(0)), foglio = async a => { await tocca(p, a); await p.locator('.sheet [type=submit]').click(); };
    await tocca(p, 'condividi'); await tocca(p, 'todo-manda'); const senza = await mandati();
    await foglio('alloggio-manda'); const [alloggi] = await mandati(); await foglio('nota-manda'); const [nota] = await mandati(); await tocca(p, 'spese-manda'); const [conti] = await mandati();
    await tocca(p, 'alloggio-manda'); await p.locator('#am-codici').uncheck(); await p.locator('.sheet [type=submit]').click(); const [zitto] = await mandati(), dentro = t => Buffer.from(t.match(/#\w+=([\w-]*)f$/)[1], 'base64url').toString();
    prova('Il link del viaggio e le cose da fare non dicono né note né alloggi', senza.length === 2 && senza.every(t => t.includes('?v=' + CODICE) && !SEGRETI.test(t)), senza);
    prova('Gli alloggi e la nota partono con «Manda», ognuno per sé', /Segreto Hotel/.test(alloggi) && /Segreto77/.test(dentro(alloggi)) && !/cena/.test(alloggi + dentro(alloggi)) && /Segreta cena/.test(nota) && !/Hotel/.test(nota + dentro(nota)), [alloggi, nota]);
    prova('  e le spese pure, con i nomi e il link: niente note o alloggi', /Segretino dà 21,21 € a Segreta/.test(conti) && /Segreta benzina/.test(dentro(conti)) && !/Hotel|cena/.test(conti + dentro(conti)) && ![...senza, alloggi, nota].some(t => /benzina|Segretino/.test(t + (t.includes('#') ? dentro(t) : ''))), conti);
    prova('  senza la spunta il codice della prenotazione non c\'è, nemmeno dentro il link', /Segreto Hotel/.test(zitto) && !/Segreto77/.test(zitto + dentro(zitto)), zitto);
    prova('  e nessun messaggio porta la chiave o i pezzi delle chat', ![...senza, alloggi, nota, conti, zitto].some(t => t.includes(CHIAVE) || t.includes(FBCLID)), senza);
    await tocca(p, 'cose-manda'); const [cose] = await mandati();
    prova('  le cose per tutti partono con chi ci pensa: quelle solo mie no, e nemmeno il resto', /Segreto phon/.test(cose) && /Segreta/.test(cose) && !/pigiama|Hotel|cena|benzina|Segreto volo/.test(cose + dentro(cose)) && ![...senza, alloggi, nota, conti].some(t => /phon|pigiama/.test(t + (t.includes('#') ? dentro(t) : ''))) && !cose.includes(CHIAVE) && !cose.includes(FBCLID), cose);
    await p.evaluate(() => { navigator.canShare = () => true; navigator.share = async x => { mandati.push([x.text, ...(x.files || []).map(f => f.name)].join('\n')); }; }); await tocca(p, 'biglietto'); await p.locator('.sheet a[href^="blob:"]').first().waitFor(); await p.locator('.sheet [data-manda]').click(); const [carta] = await mandati(); await p.keyboard.press('Escape'); await p.locator('.sheet').waitFor({ state: 'detached' });
    prova('  e un biglietto parte da solo con «Manda», con il suo file e senza il link del viaggio', /Segreto volo/.test(carta) && /Segreto88/.test(carta) && /Segreta carta\.pdf/.test(carta) && !/\?v=|Hotel|cena|benzina|phon/.test(carta) && ![...senza, alloggi, nota, conti, cose].some(t => /Segreto volo|Segreto88/.test(t + (t.includes('#') ? dentro(t) : ''))), carta);
    await p.locator('header .sosbtn').click(); await p.locator('[data-sos-loc]').click(); await p.waitForFunction(() => mandati.length); const [sos] = await mandati(), porta = await p.locator('.sos-sheet a[href^="http"]').getAttribute('href'); link.push(porta);
    prova('SOS manda solo la posizione', /^La mia posizione: https:\/\/maps\.google\.com\/\?q=41\.90000,12\.50000$/.test(sos), sos);
    await p.reload(); await p.locator('#acc .acc').first().waitFor();
    const [ics] = await Promise.all([p.waitForEvent('download'), tocca(p, 'ics')]), calendario = fs.readFileSync(await ics.path(), 'utf8').replace(/\r\n /g, '');
    prova('Il calendario non dice note, diario, alloggi, biglietti, valigia, spese, codice o link del viaggio', /BEGIN:VEVENT/.test(calendario) && !SEGRETI.test(calendario) && !calendario.includes(CODICE) && !/http/.test(calendario));
    prova('  ma gli orari dei voli sì, e la pagina della privacy lo dice', voliIn(calendario), calendario.slice(0, 300));
    // Tutto quello che si scrive nel PDF passa da qui
    await p.addScriptTag({ url: 'vendor/jspdf-4.2.1/jspdf.umd.min.js' });
    await p.evaluate(() => { const J = jspdf.jsPDF; window.scritto = []; jspdf.jsPDF = function (o) { const d = new J(o); for (const f of ['text', 'link', 'textWithLink']) { const fai = d[f]?.bind(d); if (fai) d[f] = (...x) => { scritto.push(JSON.stringify(x)); return fai(...x); }; } return d; }; });
    await tocca(p, 'pdf'); await p.locator('a[download$=".pdf"]').waitFor({ timeout: 60000 }); const pdf = (await p.evaluate(() => scritto)).join('\n');
    prova('Il PDF ha il link del viaggio, senza chiave, note, diario, alloggi, biglietti, valigia o spese', pdf.includes('?v=' + CODICE) && !SEGRETI.test(pdf) && !pdf.includes(CHIAVE) && !pdf.includes(FBCLID), pdf.length);
    prova('  e gli orari dei voli, in quanti sono e da dove partono: anche questo la pagina lo dice', voliIn(pdf) && /persone, partenza da/.test(pdf), pdf.slice(0, 300));

    await p.keyboard.press('Escape'); await p.evaluate(() => { scritto.length = 0; }); await tocca(p, 'diario'); await p.locator('.sheet [data-libretto]').click(); await p.locator('a[download$="-diario.pdf"]').waitFor({ timeout: 60000 }); const lib = (await p.evaluate(() => scritto)).join('\n');
    prova('Il libretto ha solo il diario: niente link, chiave, note, alloggi, biglietti, spese o voli, come dice la pagina', /Segreto diario/.test(lib) && !/Hotel|cena|Segreto volo|benzina|phon|pigiama|http/.test(lib) && !lib.includes(CODICE) && !lib.includes(CHIAVE) && !voliIn(lib), lib.slice(0, 500));

    // Che cosa è uscito da solo
    const fuori = usciti.filter(x => SEGRETI.test(x.url + x.corpo + x.da)), altri = [...new Set(usciti.map(x => x.host))].filter(h => !SERVIZI[h]);
    prova('Note, diario, alloggi, biglietti, valigia e spese non sono andati da nessuna parte da soli', usciti.length > 5 && !fuori.length, fuori);
    prova('  si sono chiamati solo i servizi scritti nella pagina della privacy', !altri.length && ['firestore.googleapis.com', 'api.met.no', 'tiles.openfreemap.org'].every(h => usciti.some(x => x.host === h)), altri);
    const codice = usciti.filter(x => x.host !== 'firestore.googleapis.com' && (x.url + x.corpo + x.da).includes(CODICE));
    prova('  il codice del viaggio lo riceve solo il database', !codice.length, codice);
    prova('  la chiave non parte aprendo il viaggio', !usciti.some(x => (x.url + x.corpo + x.da).includes(CHIAVE)));
    const apre = usciti.filter(x => x.corpo).map(x => Object.keys(JSON.parse(x.corpo).writes[0].update.fields).join());
    prova('  e aprendolo nel database cambiano solo la scadenza e l\'ultima apertura', apre.length > 0 && apre.every(c => c === 'scade'), apre);
    const nostri = chiesti.filter(x => x.includes(CODICE));
    prova('  il nostro sito vede il codice solo quando si apre il link', nostri.length > 0 && nostri.every(x => x.startsWith('/?v=')) && !chiesti.some(x => x.includes(CHIAVE) || SEGRETI.test(decodeURIComponent(x))), nostri);

    // I link che si toccano
    // Le pagine dove abbiamo letto prezzi e orari: solo quelle scritte nel catalogo per questa destinazione, e senza dire da dove si arriva
    const lette = new Set(['destinazione', 'percorsi', 'blocchi', 'extra'].flatMap(f => { try { return [...fs.readFileSync(path.join(__dirname, '../catalogo', V.dest, f + '.json'), 'utf8').matchAll(/"(https?:[^"\s]+)"/g)].map(x => new URL(x[1]).href); } catch (e) { return []; } })), fonti = link.filter(h => lette.has(h));
    prova('Le pagine dove abbiamo letto prezzi e orari: la privacy lo dice, e non sanno da dove si arriva', fonti.length > 3 && /dove abbiamo letto prezzi e orari/.test(fs.readFileSync(path.join(__dirname, '../privacy.js'), 'utf8')) && await p.evaluate(L => [...document.querySelectorAll('a[href^="http"]')].every(a => !L.includes(a.href) || /noreferrer/.test(a.rel)), fonti), fonti);
    const strani = [...new Set(link.filter(h => !lette.has(h)).map(h => new URL(h).hostname))].filter(h => !LINK[h] && !FOTO.test(h)), conHotel = link.filter(h => SEGRETI.test(decodeURIComponent(h)));
    prova('I link portano solo dove dice la privacy', !strani.length, strani);
    prova('  l\'alloggio c\'è solo in quelli di Google Maps, senza il codice della prenotazione', conHotel.length > 0 && conHotel.every(h => h.startsWith('https://www.google.com/maps/') && !/Segreto77/.test(h)), conHotel);
    prova('  il link del viaggio solo nel messaggio per Daniele, senza la chiave', link.filter(h => decodeURIComponent(h).includes(CODICE)).every(h => h.startsWith('https://wa.me/')) && !link.some(h => h.includes(CHIAVE)));

    // Togliere un viaggio non lascia niente di suo, nemmeno le previsioni dei suoi posti
    await p.reload(); await p.locator('#acc .acc').first().waitFor(); await vai(p, 'info');
    const prima = Object.keys(await resta()).filter(k => /^meteo:/.test(k)).length, fileC = (await file()).length;
    await tocca(p, 'togli'); await p.locator('.sheet [data-ok]').click(); await p.waitForURL(U); await p.locator('#crea h2').first().waitFor();
    const dopo = await resta(), rimasti = Object.keys(dopo).filter(k => !['copie', 'crea-viaggi:whatsapp', LISTA].includes(k)).concat(fileC === 2 ? await file() : ['i file non c\'erano']);
    prova('«Togli da questo telefono» non lascia niente di quel viaggio', prima > 0 && !rimasti.length && !dopo.copie && dopo[LISTA] === '[]', { prima, rimasti, lista: dopo[LISTA], copie: dopo.copie });
    if (errori.length) prova('nessun errore nelle pagine', false, errori);
    await chiudi();
  }

  // Chi ha creato il viaggio lo cancella per tutti: chi aveva scritto alloggi e note li ritrova, e li toglie quando vuole. tardi: il database risponde quando il viaggio è già aperto
  const cancellato = tardi => async () => {
    const T = tardi ? 'Cancellato mentre lo si guarda' : 'Cancellato da chi l\'ha creato', { p, errori, db, resta, mettiFile, file, chiudi } = await telefono(SCRITTI);
    await p.goto(U); await p.locator('#crea h2').first().waitFor(); await mettiFile();
    db.viaggio = VIA; let rispondi; if (tardi) db.attesa = new Promise(ok => { rispondi = ok; });
    await p.goto(U + '?v=' + CODICE); if (tardi) { await p.locator('#acc .acc').first().waitFor(); rispondi(); }
    const box = p.locator('.rimasti'); await box.waitFor(); const CARTA = '\n\nSegreto volo\nIl 4 luglio alle 10:05\nCodice: Segreto88\nSegreto posto', CONTI = '\n\nDiario, il 4 luglio\nSegreto diario\n\nLe spese in comune\n42,42 € in tutto\nSegretino dà 21,21 € a Segreta\n\nSegreta benzina\n42,42 €, il 4 luglio\nHa pagato Segreta, per Segreta e Segretino\n\nApri Segreta carta.pdf Apri la foto 1 del diario, il 4 luglio', t = (await box.innerText()).replace(/\u00a0/g, ' '), visto = await resta(), x = JSON.parse(visto[LISTA])[0];
    prova(`${T}: gli alloggi, le note e i conti di questo telefono si leggono ancora`, t === 'Segreto Hotel\nBúðardalur, dal 4 luglio al 5 luglio\nVia Segreta 1, Stykkisholmur\nCodice: Segreto77' + CARTA + '\n\nNota per il 4 luglio\nSegreta cena\nalle 20:30' + CONTI || t.replace(/\n+/g, '\n') === 'Segreto Hotel\nBúðardalur, dal 4 luglio al 5 luglio\nVia Segreta 1, Stykkisholmur\nCodice: Segreto77' + CARTA.replace(/\n+/g, '\n') + '\nNota per il 4 luglio\nSegreta cena\nalle 20:30' + CONTI.replace(/\n+/g, '\n'), t.replace(/\u00a0/g, ' '));
    prova('  del viaggio restano solo il nome e la data, per ritrovarli', x?.finito && !x.v.voli && !x.v.persone && !x.v.citta && !visto.copie && !visto[DEL + 'timbri'], visto);
    prova('  e non si vedono pulsanti che non rispondono', !await p.locator('nav.tabs, .sosbtn, .temabtn').filter({ visible: true }).count());
    // Si ritrova dall'elenco, e senza chiedere niente al database
    db.viaggio = { status: 503, body: '{}' }; await p.goto(U); const voce = p.locator(`.miei a[href="?v=${CODICE}"]`); prova('  l\'elenco dice che non c\'è più', /Non c'è più/.test(await voce.innerText()), await voce.innerText()); await voce.click(); await box.waitFor();
    await p.getByRole('button', { name: 'Copia tutto' }).click(); await p.getByRole('button', { name: 'Copiato' }).waitFor(); const copiato = await p.evaluate(() => navigator.clipboard.readText());
    prova('  si riapre dall\'elenco, e si copia tutto', /Codice: Segreto77\n\nSegreto volo\nIl 4 luglio alle 10:05\nCodice: Segreto88\nSegreto posto\n\nNota per il 4 luglio\nSegreta cena/.test(copiato), copiato);
    const apre = await p.evaluate(async CODICE => { const a = document.querySelector('a[href^="blob:"]'); return a && a.textContent === 'Apri Segreta carta.pdf' && (await Biglietti.prendi(CODICE, 'fsegreto')).text(); }, CODICE);
    const via = p.locator('#v-programma button').last(); await via.click(); const uno = (await resta())[DEL + 'alloggi']; await via.click(); await p.waitForURL(U); await p.locator('#crea h2').first().waitFor();
    prova('  e il file del biglietto si apre ancora', apre === '%PDF-1.4 Segreto file', apre);
    const dopo = await resta(); prova('  con due tocchi si toglie, e non resta niente, nemmeno il file', !!uno && !(await file()).length && dopo[LISTA] === '[]' && !Object.keys(dopo).some(k => k.startsWith('trip:')), dopo);
    if (errori.length) prova('  nessun errore nelle pagine', false, errori);
    await chiudi();
  };
  async function niente() {
    const { p, db, resta, chiudi } = await telefono({ [LISTA]: [MIO], [DEL + 'timbri']: { x: { id: 'x', t: 1 } } }); db.viaggio = VIA;
    await p.goto(U + '?v=' + CODICE); await p.locator('#v-programma h2', { hasText: 'Questo viaggio non c\'è più' }).waitFor(); const dopo = await resta();
    prova('Cancellato, e qui non si era scritto niente: il viaggio sparisce e basta', !await p.locator('.rimasti').count() && dopo[LISTA] === '[]' && !Object.keys(dopo).some(k => k.startsWith('trip:')) && !dopo.copie, dopo);
    await chiudi();
  }

  // Il link personale su un telefono che conosce già il viaggio, mentre il database non risponde: la chiave non deve restare nell'indirizzo, né perdersi
  async function chiaveTardi() {
    const { p, db, resta, chiudi } = await telefono({ [LISTA]: [MIO] }, { finto: true }), buono = db.viaggio; db.viaggio = { status: 503, body: '{}' };
    await p.goto(`${U}?v=${CODICE}#creatore=${CHIAVE}`); for (let i = 0; i < 40 && !await p.locator('#acc .acc').count(); i++) { await p.clock.runFor(200); await p.waitForTimeout(100); }
    const prima = await p.locator('#acc .acc').count() > 0 && !(await resta())[LISTA].includes(CHIAVE); db.viaggio = buono; await p.clock.runFor(31000); await p.waitForFunction(k => localStorage.getItem('crea-viaggi:viaggi').includes(k), CHIAVE, { polling: 100, timeout: 5000 }).catch(() => {}); await p.waitForTimeout(200);
    prova('Il database non risponde: appena torna la chiave si salva, e si toglie dall\'indirizzo', prima && JSON.parse((await resta())[LISTA])[0].k === CHIAVE && p.url() === `${U}?v=${CODICE}`, [prima, p.url()]);
    await chiudi();
  }

  // L'immagine ricordo si manda in giro: tutto quello che ci si scrive passa da fillText
  async function ricordo() {
    const { p, usciti, errori, chiudi } = await telefono(SCRITTI, { ora: '2027-07-20T09:30:00Z' });
    await p.addInitScript(() => { window.scritto = []; const fai = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...x) { scritto.push(t); return fai.call(this, t, ...x); }; });
    await p.goto(U + '?v=' + CODICE); await p.locator('.conto[data-act=ricordo]').click(); await p.locator('.ricordo > img').waitFor(); const t = (await p.evaluate(() => scritto)).join(' ');
    prova('L\'immagine ricordo dice il viaggio e le date, non chi viaggia, gli alloggi, le note, le spese, i voli o il link', /3–13 luglio 2027/.test(t) && !SEGRETI.test(t) && !t.includes(CODICE) && !/http|\?v=|18:03|10:07/.test(t), t);
    // Una foto di chi viaggia, con qualcosa scritto dentro (EXIF, come il posto dello scatto) e nel nome
    const partite = []; p.on('request', q => { if (/^http/.test(q.url())) partite.push(q.method() + ' ' + q.url() + (q.postData() || '')); }); const prima = await p.locator('.ricordo > img').getAttribute('src'); await p.locator('.sheet [type=file]').setInputFiles([{ name: 'Segreta.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(FOTOMIA, 'base64') }]); await p.waitForFunction(a => { const i = document.querySelector('.ricordo > img'); return i && i.src !== a; }, prima);
    const [f] = await Promise.all([p.waitForEvent('download'), p.locator('.ricordo a[download]').click()]), dentro = fs.readFileSync(await f.path()), salvato = JSON.stringify(await p.evaluate(() => ({ ...localStorage })));
    prova('  con una foto tua: nell\'immagine non resta quello che la foto portava scritto, e sul telefono non si salva', SEGRETI.test(Buffer.from(FOTOMIA, 'base64').toString('latin1')) && !SEGRETI.test(dentro.toString('latin1')) && !dentro.includes('Exif') && !/data:image|mia-/.test(salvato) && !SEGRETI.test((await p.evaluate(() => scritto)).join()), dentro.length);
    const fuori = usciti.filter(x => !SERVIZI[x.host] || SEGRETI.test(x.url + x.corpo)).concat(partite.filter(x => !/^GET .+\/(foto|catalogo)\/[^?]+$/.test(x))); prova('  e si prepara sul telefono: non parte niente', !fuori.length && !errori.length, [fuori, errori]);
    await chiudi();
  }

  // Scegliere insieme: due telefoni si mandano viaggi e nomi solo nei messaggi, dopo il # del link. Un link aperto non salva niente da solo
  async function insieme() {
    const pronto = t => t.p.addInitScript(() => { window.mandati = []; navigator.share = async x => { mandati.push(x.text); }; }), ultimo = t => t.p.evaluate(() => mandati.at(-1)), a = await telefono(), b = await telefono(); await pronto(a); await pronto(b);
    await a.p.goto(U + '#mete-islanda'); await a.p.locator('.prop .cuore').first().click(); await a.p.locator('.toast a').click(); await a.p.locator('[data-elenco]').click(); const elenco = (await ultimo(a)).split('\n').at(-1);
    await b.p.goto(elenco); await b.p.locator('.voce').waitFor(); const vuoto = !/da-parte|voti|nome/.test(Object.keys(await b.p.evaluate(() => ({ ...localStorage }))).join()); await b.p.locator('.voce .cuore').click(); await b.p.locator('[name=nome]').fill('Segreta Rossi'); await b.p.locator('[data-scelta] [type=submit]').click(); const scelta = (await ultimo(b)).split('\n').at(-1);
    await a.p.goto(scelta); await a.p.locator('[data-aggiungi]').waitFor(); const prima = !(await a.resta())['crea-viaggi:voti']; await a.p.locator('[data-aggiungi]').click(); await a.p.locator('.voti').waitFor(); const dopo = SEGRETI.test((await a.resta())['crea-viaggi:voti']);
    prova('Scegliere insieme: un link aperto non salva niente finché non lo si dice', vuoto && prima && dopo, [vuoto, prima, dopo]);
    const nudo = s => s.split('#')[0], usciti = [...a.usciti, ...b.usciti].filter(x => !SERVIZI[x.host] || SEGRETI.test(x.url + x.corpo) || /is-/.test(x.url)); prova('  i viaggi e il nome stanno dopo il #, e non escono da soli', nudo(elenco) === U && nudo(scelta) === U && SEGRETI.test(scelta) && !usciti.length && !chiesti.some(x => SEGRETI.test(x) || /scegli-|voto-/.test(x)) && !a.errori.length && !b.errori.length, [elenco, scelta, usciti, a.errori, b.errori]);
    await a.chiudi(); await b.chiudi();
  }

  // La pagina: racconta tutti i servizi e i link di qui sopra
  // «Com'è andata?» e «Qualcosa è cambiato?»: parte solo con un tocco, e nel messaggio non c'è chi viaggia, né il link del viaggio
  async function andata() {
    const { p, usciti, errori, resta, chiudi } = await telefono({ ...SCRITTI, [DEL + 'cambiato']: { 'is-dynjandi': { id: 'is-dynjandi', n: 'Dynjandi', che: ['prezzo'], testo: 'Parolamia' } } }, { ora: '2027-07-20T09:30:00Z' });
    await p.goto(U + '?v=' + CODICE + '#creatore=' + CHIAVE); await p.locator('.conto[data-act=andata]').click(); await p.locator('[data-voto="is-godafoss"][data-v="si"]').click({ force: true }); await p.locator('#va-testo').fill('Altraparola'); await p.locator('#va-testo').blur();
    const a = p.locator('.va-manda a'); await a.waitFor(); const u = new URL(await a.getAttribute('href')), t = u.searchParams.get('text');
    prova('«Com\'è andata?»: il messaggio ha la meta, il mese e i luoghi, non il link, la chiave, le date, i voli, chi viaggia, gli alloggi, le note o le spese', u.hostname === 'wa.me' && /Islanda, luglio 2027/.test(t) && /Goðafoss/.test(t) && /Parolamia/.test(t) && /Altraparola/.test(t) && !SEGRETI.test(t) && ![CODICE, CHIAVE, 'http', '2027-07', '13 luglio', 'persone', 'Roma'].some(x => t.includes(x)) && !voliIn(t), t);
    await p.waitForTimeout(400); prova('  e da solo non parte niente', !usciti.some(x => /Parolamia|Altraparola|wa\.me/.test(x.url + x.corpo + x.da)) && !errori.length, errori);
    await p.locator('.sheet [data-x]').click(); await vai(p, 'info'); await tocca(p, 'togli'); await p.locator('.sheet [data-ok]').click(); await p.waitForURL(U); prova('  e «Togli da questo telefono» lo toglie', !/Parolamia|Altraparola/.test(JSON.stringify(await resta())));
    await chiudi();
  }
  async function pagina() {
    const { p, usciti, errori, chiudi } = await telefono(); await p.goto(U + '?privacy'); await p.locator('.privacy').waitFor(); const t = await p.locator('.privacy').innerText();
    const mancano = [...Object.values(SERVIZI), ...Object.values(LINK)].filter(n => !t.includes(n)); prova('La pagina della privacy nomina ogni servizio e ogni sito', !mancano.length && !/undefined|null|\$\{/.test(t), mancano);
    prova('  e dice che cosa c\'è nel PDF e nel calendario', /PDF contiene[^.]*in quanti siete, da dove partite e gli orari dei voli/.test(t) && /calendario contiene[^.]*orari dei voli, ma non il link/.test(t));
    prova('  e dice dove stanno i viaggi messi da parte e le risposte degli amici', /metti da parte con il cuore[^.]*\. Con «Manda l'elenco»[^.]*noi non li riceviamo\. Restano sul telefono anche il nome che hai scritto e le risposte degli amici/.test(t));
    prova('  e le ore nuove di una giornata in ritardo', /Spunte[^.]*le ore nuove di una giornata in ritardo/.test(t));
    prova('  e che cosa c\'è nel messaggio di «Com\'è andata?»', /Le risposte di «Com'è andata\?» e «Qualcosa è cambiato\?»/.test(t) && /Manda a Daniele apre WhatsApp[^:]*non il link del viaggio/.test(t));
    prova('  e aprirla non chiama nessuno', !usciti.length && !errori.length, [usciti, errori]);
    await chiudi();
  }

  const lavori = [giro, cancellato(false), cancellato(true), niente, chiaveTardi, ricordo, insieme, andata, pagina];
  await Promise.all(lavori.map(f => f().catch(e => prova((f.name || 'cancellato') + ': si è fermata', false, e.message.slice(0, 600)))));
  await browser.close(); server.close();
  console.log(`\n${ok} prove su ${ok + ko} superate`);
  process.exit(ko ? 1 : 0);
})();
