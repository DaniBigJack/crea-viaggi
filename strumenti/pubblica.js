// Prepara le cartelle da mettere in linea quando l'app cambia indirizzo. Non pubblica niente: scrive solo in strumenti/uscita/, che resta fuori da GitHub.
//   node strumenti/pubblica.js
// uscita/sito/     l'app per Firebase Hosting: public/ con i soli file che servono (niente .md, niente strumenti/) e firebase.json con le intestazioni. La pubblica .github/workflows/pubblica.yml
// uscita/vecchio/  la paginetta per il vecchio indirizzo (strumenti/vecchio-indirizzo/), se in strumenti/sito.json c'è "vecchio"
// L'ordine delle cose da fare è in STATO-APP.md, "If the app moves to another address".
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const radice = path.join(__dirname, '..'), USCITA = path.join(__dirname, 'uscita');
const testo = f => fs.readFileSync(path.join(radice, f), 'utf8');

// Solo i file che stanno in GitHub: quello che è rimasto per caso nella cartella non va in linea
const FUORI = /^(strumenti\/|\.)|\.md$/;
const fileApp = () => execFileSync('git', ['ls-files', '-z'], { cwd: radice, encoding: 'utf8' }).split('\0').filter(f => f && !FUORI.test(f) && fs.existsSync(path.join(radice, f)));

// Per quanto tempo si tiene ogni file già scaricato. Pagine, codice e catalogo: si chiede sempre se sono cambiati (costa pochissimo), così un aggiornamento non arriva a metà. Foto, caratteri e librerie non cambiano quasi mai.
// Un file sta in un gruppo solo: Firebase non scrive da nessuna parte quale regola vince, se due dicono cose diverse.
const DURATA = {
  'no-cache': ['/', '/*.@(html|js|css|webmanifest|xml)', '/catalogo/*.json', '/catalogo/*/*.@(json|js)', '/viaggi/**'],
  'public, max-age=604800': ['/foto/**/*.avif', '/catalogo/*/img/**', '/icons/**', '/audio/**'],
  'public, max-age=31536000, immutable': ['/vendor/**', '/fonts/**']
};
// Che nessuno possa chiudere l'app in una cornice si dice solo per la pagina: su Firebase, sotto /__/, c'è la finestra di Google per ?daniele, che è fatta così
const regola = (source, o) => ({ source, headers: Object.entries(o).map(([key, value]) => ({ key, value })) });
const INTESTAZIONI = [
  regola('**', { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin' }),
  ...['/', '/index.html'].map(f => regola(f, { 'Content-Security-Policy': 'frame-ancestors \'none\'' })),
  ...Object.entries(DURATA).flatMap(([v, L]) => L.map(f => regola(f, { 'Cache-Control': v })))
];
const firebase = sito => ({ hosting: { ...(sito ? { site: sito } : {}), public: 'public', headers: INTESTAZIONI } });
const NON_TROVATA = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Pagina non trovata · I Viaggi di Daniele</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-content:center;padding:20px;text-align:center;font:1.05rem/1.5 system-ui,-apple-system,sans-serif}</style></head>
<body><h1>Questa pagina non c'è</h1><p>Il link è incompleto, oppure la pagina è stata tolta.</p><p><a href="/">Vai all'inizio</a></p></body></html>
`;

// ——— la paginetta del vecchio indirizzo ———
function vecchio({ indirizzo, vecchio: prima }) {
  const buono = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && u === x.origin + x.pathname && u.endsWith('/') && !/["'<>\\]/.test(u); } catch (e) { return false; } };
  if (!buono(indirizzo) || !buono(prima) || indirizzo.startsWith(prima)) throw new Error('strumenti/sito.json: "indirizzo" e "vecchio" devono essere due indirizzi interi e diversi, con / alla fine');
  const metti = f => testo('strumenti/vecchio-indirizzo/' + f).replaceAll('__NUOVO__', indirizzo).replaceAll('__QUI__', new URL(prima).pathname), pagina = metti('index.html');
  // 404.html: GitHub Pages la mostra per gli indirizzi che non ci sono più, così anche quelli portano nel nuovo. .nojekyll: i file si pubblicano come sono
  return new Map([['index.html', pagina], ['404.html', pagina], ['passa.js', testo('trasloco.js') + '\n' + metti('passa.js')], ['sw.js', metti('sw.js')], ['.nojekyll', '']]);
}

function scrivi() {
  const s = JSON.parse(testo('strumenti/sito.json')), dove = path.join(USCITA, 'sito', 'public'), L = fileApp();
  // Tutto quello che il telefono salva quando installa l'app deve esserci
  const manca = [...testo('sw.js').match(/const FILES = (\[[^]*?\]);/)[1].matchAll(/"\.\/([^"]+)"/g)].map(m => m[1]).filter(f => !L.includes(f));
  if (manca.length) throw new Error('questi file servono all\'app ma non andrebbero in linea (mancano in GitHub?): ' + manca.join(', '));
  if (L.includes('404.html')) throw new Error('404.html la scrive questo programma: toglila dalla cartella principale');
  fs.rmSync(USCITA, { recursive: true, force: true });
  for (const f of L) { fs.mkdirSync(path.dirname(path.join(dove, f)), { recursive: true }); fs.copyFileSync(path.join(radice, f), path.join(dove, f)); }
  fs.writeFileSync(path.join(dove, '404.html'), NON_TROVATA);
  fs.writeFileSync(path.join(USCITA, 'sito', 'firebase.json'), JSON.stringify(firebase(s.firebase), null, 2) + '\n');
  const peso = L.reduce((n, f) => n + fs.statSync(path.join(radice, f)).size, 0) / 1e6;
  console.log(`uscita/sito: ${L.length + 1} file, ${Math.round(peso)} MB, per ${s.indirizzo}`);
  if (!s.vecchio) return console.log('uscita/vecchio: non fatta, in strumenti/sito.json "vecchio" è vuoto');
  fs.mkdirSync(path.join(USCITA, 'vecchio'), { recursive: true });
  for (const [f, x] of vecchio(s)) fs.writeFileSync(path.join(USCITA, 'vecchio', f), x);
  console.log(`uscita/vecchio: da ${s.vecchio} a ${s.indirizzo}`);
}

module.exports = { fileApp, firebase, vecchio, NON_TROVATA };
if (require.main === module) scrivi();
