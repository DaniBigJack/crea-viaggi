// Controlla le pagine per Google (pagine.js), anche se sono spente: le fa in memoria, non scrive niente.
// Prima senza browser: link, titoli, foto con autore, indirizzo cambiabile, date. Poi in un browser vero: pagine larghe giuste, senza errori, il pulsante che apre il viaggio nell'app, e le pagine su un telefono che ha già l'app.
// Uso: node strumenti/prova-google.js, dopo build.ps1. Senza Playwright si ferma alla prima parte e lo dice
const fs = require('fs'), path = require('path'), P = require('./pagine.js'), A = require('../abbina.js');
const radice = path.join(__dirname, '..'), testo = f => fs.readFileSync(path.join(radice, f), 'utf8'), leggi = async f => JSON.parse(testo('catalogo/' + f));
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 700))); };
const nessuno = (nome, L) => prova(nome, !L.length, [L.length, ...L.slice(0, 6)]);
const ALTRO = 'https://altro-indirizzo.invalid/';
const chiaro = s => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, x) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': '\'' })[x]);

(async () => {
  const sito = P.leggiSito().indirizzo, F = await P.tutto(sito), cat = await A.carica(leggi), M = cat.regole.matching;
  const pagine = [...F].filter(([f]) => f.endsWith('.html')).map(([f, html]) => ({ f, dove: f.replace(/index\.html$/, ''), html, uno: re => chiaro(html.match(re)?.[1] || '') }));
  const viaggi = cat.destinazioni.flatMap(D => D.routes.map(route => ({ D, route })));

  // ——— che cosa c'è ———
  prova('una pagina per ogni viaggio e destinazione, più l\'elenco', pagine.length === viaggi.length + cat.destinazioni.length + 1, pagine.length);
  nessuno('indirizzi semplici, solo lettere minuscole, numeri e trattini', pagine.filter(p => !/^viaggi\/([a-z0-9]+(-[a-z0-9]+)*\/){0,2}$/.test(p.dove)).map(p => p.dove));
  for (const [nome, re, min, max] of [['titoli', /<title>([^<]*)/, 15, 75], ['descrizioni', /<meta name="description" content="([^"]*)"/, 60, 160]]) {
    const L = pagine.map(p => p.uno(re)); nessuno(`${nome}: tutti diversi, da ${min} a ${max} lettere`, L.filter((x, i) => L.indexOf(x) !== i || x.length < min || x.length > max));
  }
  nessuno('un titolo solo in ogni pagina, e niente livelli saltati', pagine.filter(p => { const H = [...p.html.matchAll(/<h([1-6])[ >]/g)].map(x => +x[1]); return H.filter(x => x === 1).length !== 1 || H.some((x, i) => i && x > H[i - 1] + 1); }).map(p => p.dove));
  nessuno('niente parole rotte', pagine.filter(p => /undefined|NaN|\bnull\b|\[object|Infinity/.test(p.html.replace(/<script[\s\S]*?<\/script>/, ''))).map(p => p.dove));
  nessuno('un traghetto gratis solo per i passeggeri non sembra gratis anche per l\'auto', pagine.filter(p => /class="passaggio"><h4>Traghetto[^<]*<\/h4><p class="dati">[^<]*gratis(?! per i passeggeri)/.test(p.html)).map(p => p.dove));
  nessuno('niente codice da eseguire e niente stile nell\'HTML: la regola in cima alla pagina li blocca', pagine.filter(p => /<script(?! type="application\/ld\+json")|\son[a-z]+="|\sstyle="|javascript:/.test(p.html)).map(p => p.dove));
  nessuno('nessuna pagina pesa più di 90 KB, senza le foto', pagine.filter(p => Buffer.byteLength(p.html) > 90e3).map(p => [p.dove, Buffer.byteLength(p.html)]));
  prova('le pagine si possono trovare, l\'app con i viaggi privati no', pagine.every(p => !/noindex/.test(p.html)) && /<meta name="robots" content="noindex">/.test(testo('index.html')));

  // ——— link ———
  const ids = new Map(pagine.map(p => [p.dove, new Set([...p.html.matchAll(/ id="([^"]+)"/g)].map(x => x[1]))])), rotti = [], doppi = [], arrivi = new Set();
  for (const p of pagine) {
    const I = [...p.html.matchAll(/ id="([^"]+)"/g)].map(x => x[1]); if (new Set(I).size < I.length) doppi.push(p.dove);
    const L = [...p.html.matchAll(/(?:href|src)="([^"]*)"/g)].map(x => x[1]).concat([...p.html.matchAll(/srcset="([^"]*)"/g)].flatMap(x => x[1].split(', ').map(y => y.split(' ')[0])));
    for (const x of L) {
      const u = new URL(chiaro(x), 'https://prova.invalid/' + p.dove); if (u.origin !== 'https://prova.invalid') { if (u.protocol !== 'https:' && u.protocol !== 'http:') rotti.push([p.dove, x]); continue; }
      const f = decodeURIComponent(u.pathname.slice(1)), id = u.hash.slice(1);
      if (!f) { if (id && !viaggi.some(v => id === 'apri-' + v.route.id)) rotti.push([p.dove, x]); continue; }   // l'app
      if (ids.has(f)) { arrivi.add(f); if (id && !ids.get(f).has(id)) rotti.push([p.dove, x]); }
      else if (!F.has(f) && !fs.existsSync(path.join(radice, f))) rotti.push([p.dove, x]);
    }
  }
  nessuno('ogni link, foto e file porta a qualcosa che c\'è', rotti);
  nessuno('nessun nome interno ripetuto nella stessa pagina', doppi);
  nessuno('a ogni pagina si arriva da un\'altra', pagine.filter(p => !arrivi.has(p.dove)).map(p => p.dove));
  nessuno('ogni pagina di un viaggio apre proprio quel viaggio', viaggi.filter(({ route }) => pagine.filter(p => p.html.includes(`#apri-${route.id}"`)).length !== 1).map(v => v.route.id));

  // ——— foto ———
  const senza = [];
  for (const p of pagine) for (const [, dest, k] of p.html.matchAll(/<img src="[^"]*catalogo\/([^/]+)\/img\/([^"]+)\.jpg"/g)) {
    const f = JSON.parse(testo(`catalogo/${dest}/foto.json`)).photos[k], h = chiaro(p.html); if (!h.includes(`href="${f.url}"`) || !h.includes(f.author) || !h.includes(`href="${f.licence_url}"`)) senza.push([p.dove, k]);
  }
  // Le schede "Altri viaggi" mostrano la foto di un'altra pagina, che ha il suo autore: qui basta che ci sia là
  nessuno('ogni foto ha autore e licenza, nella pagina o in quella che apre', senza.filter(([dove, k]) => { const h = pagine.find(p => p.dove === dove).html, a = [...h.matchAll(/<a href="([^"]+)"[^>]*><picture>[\s\S]*?<\/picture>/g)].find(x => x[0].includes(`/${k}.jpg"`)); return !a || senza.some(s => s[1] === k && s[0] === new URL(a[1], 'https://x/' + dove).pathname.slice(1)); }));
  nessuno('le foto hanno misure e descrizione (vuota solo se accanto c\'è il nome)', pagine.filter(p => /<img(?![^>]* alt=")|<img(?![^>]* width="\d+" height="\d+")/.test(p.html)).map(p => p.dove));

  // ——— quello che legge Google ———
  const strani = [];
  for (const p of pagine) {
    const g = JSON.parse(p.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'], b = g.find(x => x['@type'] === 'BreadcrumbList').itemListElement;
    if (p.uno(/<link rel="canonical" href="([^"]*)"/) !== sito + p.dove || p.uno(/og:url" content="([^"]*)"/) !== sito + p.dove) strani.push([p.dove, 'indirizzo']);
    if (b.at(-1).item !== sito + p.dove || b.some(x => !ids.has(x.item.slice(sito.length)))) strani.push([p.dove, 'briciole']);
    const fig = p.uno(/og:image" content="([^"]*)"/).slice(sito.length); if (!fs.existsSync(path.join(radice, fig)) || fs.statSync(path.join(radice, fig)).size > 600e3) strani.push([p.dove, 'figura', fig]);
    for (const x of g.filter(x => x['@type'] === 'ImageObject')) if (!x.license || !x.creditText || !p.html.includes(x.contentUrl.split('/').pop())) strani.push([p.dove, x.contentUrl]);
  }
  nessuno('indirizzo, briciole, figura e autori delle foto sono giusti anche nei dati per Google', strani);

  // ——— l'indirizzo sta in un posto solo ———
  const altro = await P.tutto(ALTRO);
  nessuno('cambiando strumenti/sito.json non resta il vecchio indirizzo', [...altro].filter(([, x]) => x.includes(sito)).map(([f]) => f));
  nessuno('e le pagine non cambiano in altro', [...altro].filter(([f, x]) => x.replaceAll(ALTRO, sito) !== F.get(f)).map(([f]) => f));
  const scritto = fs.readdirSync(radice).filter(f => /\.(js|css|html|webmanifest)$/.test(f) && testo(f).includes(sito));
  prova('nell\'app l\'indirizzo intero c\'è solo nell\'immagine dei messaggi, che pagine.js aggiorna', scritto.join() === 'index.html' && testo('index.html').split(sito).length === 2 && testo('index.html').includes(`og:image" content="${sito}icons/anteprima.jpg"`), scritto);

  // ——— sitemap ———
  const s1 = P.sitemap(F, sito, '2027-01-01', () => null), loc = s => [...s.matchAll(/<loc>([^<]*)<\/loc><lastmod>([^<]*)</g)].map(x => x.slice(1));
  prova('sitemap: tutte le pagine una volta, con l\'indirizzo intero', loc(s1).map(x => x[0]).sort().join() === pagine.map(p => sito + p.dove).sort().join());
  const prima = f => f === 'sitemap.xml' ? s1 : F.get(f), G = new Map(F), una = viaggi[0], qui = pagine.find(p => p.html.includes(`#apri-${una.route.id}"`));
  G.set(qui.f, qui.html.replace('Giorno per giorno', 'Un giorno dopo l\'altro')); G.set('viaggi/index.html', F.get('viaggi/index.html').replace('class="racconto"', 'class="altro"'));
  const cambiate = loc(P.sitemap(G, ALTRO, '2027-02-02', prima)).filter(x => x[1] === '2027-02-02');
  prova('sitemap: la data cambia solo dove cambiano le parole, non lo stile o l\'indirizzo', cambiate.length === 1 && cambiate[0][0] === ALTRO + qui.dove, cambiate);

  // ——— spente ———
  const acceso = P.leggiSito().pagine, C = fs.existsSync(path.join(radice, 'viaggi')), S = fs.existsSync(path.join(radice, 'sitemap.xml'));
  prova(acceso ? 'accese: le pagine scritte sono quelle di adesso' : 'spente: nessuna pagina nella cartella', acceso ? [...F].every(([f, x]) => fs.existsSync(path.join(radice, f)) && testo(f) === x) : !C && !S, { acceso, C, S });
  prova('le pagine non entrano nell\'app salvata sul telefono', !/"\.\/(viaggi\/|sitemap|robots|google)/.test(testo('sw.js')));

  // ——— le risposte di chi arriva da una pagina ———
  const male = [];
  for (const { D, route } of viaggi) {
    const r = A.risposte(route, D, M), buoni = route.months.filter(mese => A.adatta(route, D, { mese, fatica: 5 }, M));
    for (let oggi = 1; oggi <= 12; oggi++) { const o = A.flessibile(route, D, r, M, oggi); if (!o || o.mesi.join() !== buoni.sort((a, b) => a - b).join() || o.tolte.some(t => t.perche === 'fatica')) { male.push([route.id, r, o?.mesi, buoni]); break; } }
  }
  nessuno('chi arriva da una pagina trova quel viaggio in tutti i suoi mesi, senza tappe tolte per la fatica', male);

  // ——— nel browser ———
  let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('--    Playwright non c\'è: la parte nel browser non è stata provata'); }
  if (chromium) {
    const server = P.servi(F); await new Promise(fatto => server.listen(0, '127.0.0.1', fatto));
    const U = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch(), K = 'crea-viaggi:risposte';
    const apri = async (opz = {}, memoria = {}) => {
      const cx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'it-IT', reducedMotion: 'reduce', serviceWorkers: 'block', ...opz }), p = await cx.newPage(), errori = [];
      p.setDefaultTimeout(15000); await cx.route(u => !u.href.startsWith(U), x => x.abort());
      p.on('pageerror', e => errori.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errori.push(m.text().slice(0, 200)));
      await p.addInitScript(o => { for (const k in o) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(o[k])); }, memoria);
      return { cx, p, errori };
    };
    await Promise.all([[390, 'light', 100], [320, 'dark', 100], [1280, 'light', 100], [390, 'dark', 200]].map(async ([w, schema, testo]) => {
      const { cx, p, errori } = await apri({ viewport: { width: w, height: 844 }, colorScheme: schema, bypassCSP: testo > 100 }), larghe = [];
      for (const x of pagine) { await p.goto(U + x.dove, { waitUntil: 'load' }); if (testo > 100) await p.addStyleTag({ content: `html{font-size:${testo}%}` }); const n = await p.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); return document.documentElement.scrollWidth - innerWidth; }); if (n > 0) larghe.push([x.dove, n]); }
      nessuno(`tutte le pagine a ${w} px${testo > 100 ? `, testo al ${testo}%` : ''}: niente fuori dai bordi, nessun errore`, [...larghe, ...errori]); await cx.close();
    }));
    const bottone = 'main .invito a', titolo = async p => { await p.locator('[data-parti]').waitFor(); return p.locator('.ptx h2').innerText(); };
    {
      const guasti = [], { cx, p, errori } = await apri();
      for (const x of pagine.filter(p => p.html.includes('#apri-'))) {
        await p.goto(U + x.dove); await p.evaluate(() => localStorage.clear()); await p.locator(bottone).first().click();
        const v = viaggi.find(v => x.html.includes(`#apri-${v.route.id}"`)).route, t = await titolo(p).catch(e => e.message.split('\n')[0]); if (t !== v.name) guasti.push([v.id, t]);
      }
      await p.goBack(); await p.locator(bottone).first().waitFor().catch(() => guasti.push('indietro non torna alla pagina'));
      nessuno('ogni pulsante apre il suo viaggio a chi non ha mai usato l\'app, e indietro torna alla pagina', [...guasti, ...errori]); await cx.close();
    }
    {
      const altre = { mese: 1, giorni: 14, budget: 0, clima: 2, selvaggio: 5, fatica: 1 }, ring = pagine.find(p => p.html.includes('#apri-is-ring-road"')), { cx, p, errori } = await apri({}, { [K]: altre });
      await p.goto(U + ring.dove); await p.locator(bottone).first().click(); await titolo(p); await p.locator('.indietro').click();
      await p.locator('.prop').first().waitFor(); const c = await p.locator('[data-prima]').count(), sue = await p.locator('.prop h3', { hasText: 'Ring Road' }).count();
      if (c) await p.locator('[data-prima]').click();
      prova('chi aveva altre risposte vede il viaggio, e le può rimettere', c === 1 && sue === 1 && JSON.stringify(await p.evaluate(k => JSON.parse(localStorage.getItem(k)), K)) === JSON.stringify(altre) && !errori.length, { c, sue, errori }); await cx.close();
      const buone = { mese: 7, giorni: 11, budget: 2, clima: 0, selvaggio: 3, fatica: 4 }, due = await apri({}, { [K]: buone });
      await due.p.goto(U + ring.dove); await due.p.locator(bottone).first().click(); await titolo(due.p);
      prova('se le sue risposte vanno già bene restano le sue', JSON.stringify(await due.p.evaluate(k => JSON.parse(localStorage.getItem(k)), K)) === JSON.stringify(buone)); await due.cx.close();
      const tre = await apri(); await tre.p.goto(U + '#apri-non-esiste'); await tre.p.locator('.nota', { hasText: 'non si propone più' }).waitFor().then(() => prova('un viaggio che non c\'è più lo dice, e fa vedere gli altri', true), e => prova('un viaggio che non c\'è più lo dice, e fa vedere gli altri', false, e.message.slice(0, 200))); await tre.cx.close();
    }
    {
      // Un telefono che ha già l'app: il service worker risponde a tutto il sito, ma non deve mettere l'app al posto delle pagine
      const { cx, p, errori } = await apri({ serviceWorkers: 'allow' });
      await p.goto(U); await p.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', ok)); });
      const visti = []; for (const x of [pagine[0], pagine[1], pagine[2]]) { await p.goto(U + x.dove); visti.push(await p.evaluate(() => !!navigator.serviceWorker.controller) && await p.locator('main#contenuto h1').count() === 1); }
      prova('su un telefono che ha già l\'app si apre la pagina, non l\'app', visti.every(Boolean) && !errori.length, { visti, errori }); await cx.close();
    }
    await browser.close(); server.close();
  }
  console.log(`\n${ok} ok, ${ko} no`); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
