// Un giro dell'app nel motore di Safari (WebKitGTK), quando `MOTORE=webkit node strumenti/prova-pagine.js` non si può: nelle chat cloud Playwright non riesce a scaricare il suo WebKit.
// Una volta sola: apt-get install -y --no-install-recommends webkit2gtk-driver xvfb. Poi: xvfb-run -a -s "-screen 0 1500x1300x24" node strumenti/giro-webkit.js [cartella per le foto]
// Non sta in prove.js. Non è un iPhone: tastiera, "Condividi", installazione e calendario si provano solo lì. Non crea viaggi: nel database non scrive niente
const { spawn } = require('child_process'), fs = require('fs'), http = require('http'), path = require('path');
const radice = path.join(__dirname, '..'), foto = process.argv[2], BROWSER = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', TIPI = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };
if (!fs.existsSync(BROWSER)) { console.error('Manca WebKitGTK: apt-get install -y --no-install-recommends webkit2gtk-driver xvfb'); process.exit(1); }
// L'orologio finto: le pagine del viaggio si guardano il secondo giorno. Senza sw.js, che si prenderebbe le pagine
const ORA = "(()=>{const o=localStorage.ora;if(!o)return;const D=Date,d=D.parse(o)-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+d)}static now(){return D.now()+d}}})()";
const server = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/__ora.js') return s.writeHead(200, { 'Content-Type': 'text/javascript' }).end(ORA);
  const f = path.join(radice, u === '/' ? 'index.html' : u); if (u === '/sw.js' || !f.startsWith(radice) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return s.writeHead(404).end();
  let b = fs.readFileSync(f); if (u === '/') b = b.toString().replace('<script', '<script src="/__ora.js"></script><script');
  s.writeHead(200, { 'Content-Type': TIPI[path.extname(f).slice(1)] || 'application/octet-stream' }).end(b);
});
const aspetta = ms => new Promise(r => setTimeout(r, ms)), V = '?v=islanda.is-ring-road.2027-07-03.7-11-2-0-3-5', X = 'button[aria-label*="hiudi"]';
const R = { mese: 5, giorni: 10, budget: 1, clima: 1, selvaggio: 3, fatica: 3 };
// [nome, indirizzo, [che cosa toccare, testo], …]. SCRIVI: riempie un campo e manda. FILE: un biglietto con un PDF e una foto, che poi si devono rivedere
const GIRI = [
  ['frase', '', ['SCRIVI', 'textarea', 'siamo in due, una settimana a maggio, mare e paesini, budget medio, clima mite'], ['main button', 'Vedi i viaggi']],
  ['proposte', '#proposte', ['a,button', 'Confronta i'], ['SCRIVI', '#rt-t', 'costa troppo, vorrei più mare'], ['summary', 'Che cosa ti piace'], ['a,button', 'Vedi i giorni']],
  ['mete', '#mete'], ['meta', '#mete-islanda', ['summary', 'Confronta gli']], ['scheda', '#scheda-is-ring-road', ['button', 'Scegli la data']],
  ['programma', V, ['button', 'Siamo in ritardo'], [X, ''], ['button', 'Aggiungi una nota'], [X, ''], ['button', 'SOS']],
  ['mappa', V + '#mappa'], ['manifesto', V + '#programma', ['button', 'Il manifesto da appendere']], ['scopri', V + '#scopri', ['button,a', 'Kirkjufell']], ['giochi', V + '#giochi', ['button,a', 'Quiz']], ['info', V + '#info', ['button,a', 'Chiedi al viaggio'], [X, ''], ['button,a', 'Spese']],
  ['biglietto', V + '#info', ['#p-biglietti summary', ''], ['button', 'Aggiungi un biglietto'], ['FILE', ''], ['button', 'Salva'], ['.biglietto', 'Volo'], ['button', 'Modifica'], ['button', 'Togli']],
  ['diario', V, ['.conto', 'Il tuo diario'], ['button', 'Scrivi'], ['FILE', ''], ['button', 'Salva'], ['button', 'Fanne un libretto']],
  ['valigia', V + '#info', ['#p-valigia summary', ''], ['button', 'Aggiungi una cosa per tutti'], [X, ''], ['#p-valigia .forse button', 'Medicine'], ['#p-spese button', 'Comincia']]
];
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const O = `http://127.0.0.1:${server.address().port}/`; let no = 0;
  const uno = async ([nome, u, ...passi], i) => {
    const porta = 4700 + i, d = spawn('WebKitWebDriver', ['--port=' + porta], { stdio: 'ignore' }); let S = '';
    const q = async (m, w, b) => { const j = await (await fetch(`http://127.0.0.1:${porta}${w}`, { method: m, ...(b && { body: JSON.stringify(b) }) })).json(); if (j.value?.error) throw Error(j.value.message || j.value.error); return j.value; };
    const js = (f, ...a) => q('POST', S + '/execute/sync', { script: `return (${f})(...arguments)`, args: a });
    try {
      await aspetta(700); S = '/session/' + (await q('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: BROWSER, args: ['--automation'] } } } })).sessionId;
      await q('POST', S + '/window/rect', { width: 430, height: 860 }); await q('POST', S + '/url', { url: O + 'robots.txt' });
      await js((r, viaggio) => { if (r) localStorage['crea-viaggi:risposte'] = JSON.stringify(r); if (viaggio) localStorage.ora = '2027-07-04T09:30:00Z'; }, nome === 'frase' ? null : R, u.startsWith('?'));
      await q('POST', S + '/url', { url: O + u }); await js(() => { window.__e = []; addEventListener('error', e => __e.push(e.message || 'non si carica ' + (e.target.src || e.target.href)), true); addEventListener('unhandledrejection', e => __e.push('' + e.reason)); }); await aspetta(3000);
      for (const p of [['', ''], ...passi]) {
        const r = !p[0] || await js((sel, testo, scritto) => {
          if (sel === 'FILE') { const c = document.createElement('canvas'); c.width = 40; c.height = 30; const b = Uint8Array.from(atob(c.toDataURL('image/png').split(',')[1]), x => x.charCodeAt(0)), d = new DataTransfer(), e = document.querySelector('.sheet [type=file]'); if (!e) return false; d.items.add(new File(['%PDF-1.4\n%%EOF'], 'carta.pdf', { type: 'application/pdf' })); d.items.add(new File([b], 'foto.png', { type: 'image/png' })); const t = document.querySelector('#bg-t'); if (t) t.value = 'Volo'; e.files = d.files; e.dispatchEvent(new Event('change', { bubbles: true })); return true; }
          if (sel === 'SCRIVI') { const t = document.querySelector(testo); if (!t) return false; t.value = scritto; t.dispatchEvent(new Event('input', { bubbles: true })); t.closest('form').requestSubmit(); return true; }
          const su = [...document.querySelectorAll('dialog[open],[role=dialog]')].filter(e => e.getClientRects().length).pop() || document, e = [...su.querySelectorAll(sel)].find(e => e.getClientRects().length && e.innerText.includes(testo)); if (!e) return false; e.click(); return true;
        }, ...p); if (p[0]) await aspetta(p[0] === 'SCRIVI' ? 5000 : p[1] === 'Fanne un libretto' ? 8000 : 1200);
        const x = await js(() => ({ largo: document.documentElement.scrollWidth - innerWidth, errori: __e.splice(0), testo: document.body.innerText.length })), resto = nome === 'diario' ? p[1] === 'Salva' ? await js(() => document.querySelector('.pagdiario a[href^="blob:"] img')?.naturalWidth === 40) : p[1] === 'Fanne un libretto' ? await js(() => !!document.querySelector('a[download$="-diario.pdf"]')) : true : nome !== 'biglietto' ? true : p[0] === 'FILE' ? await js(() => document.querySelectorAll('.sheet [data-file] li').length === 2) : p[0] === '.biglietto' ? await js(() => document.querySelector('.bigvedi img')?.naturalWidth === 40 && (() => { const c = document.createElement('canvas'), x = c.getContext('2d'); x.drawImage(document.querySelector('.bigvedi img'), 0, 0); return x.getImageData(5, 5, 1, 1).data[0] > 240; })() && !!document.querySelector('.bigvedi a[href^="blob:"]')) : true, bene = r && resto && x.largo <= 0 && !x.errori.length && x.testo > 200; if (!bene) no++;
        console.log(bene ? 'ok   ' : 'NO   ', nome, p[1] || p[0] || 'si apre', bene ? '' : JSON.stringify({ trovato: r, ...x }));
        if (foto) fs.writeFileSync(path.join(foto, `${nome}-${[['', ''], ...passi].indexOf(p)}.png`), Buffer.from(await q('GET', S + '/screenshot'), 'base64'));
      }
    } catch (e) { no++; console.log('NO   ', nome, e.message); } finally { if (S) await q('DELETE', S).catch(() => {}); d.kill(); }
  };
  await Promise.all([0, 1, 2].map(async k => { for (let i = k; i < GIRI.length; i += 3) await uno(GIRI[i], i); }));
  console.log(no ? no + ' da guardare' : 'tutto bene'); process.exit(no ? 1 : 0);
})();
