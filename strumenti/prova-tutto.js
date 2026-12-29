// Tutte le prove con un comando solo e una risposta corta: una riga se va tutto bene, altrimenti solo le righe NO. Il resto resta nei file del registro.
// Uso: node strumenti/prova-tutto.js, dopo build.ps1 e git fetch. Con dei nomi dopo ("abbina pagine"), solo quelle: per lavorare, non per pubblicare.
// Ne girano insieme quante sono i processori. prova-voli e prova-componi sono divise: una parte per le prove fisse, le altre con i percorsi del catalogo di oggi, cosi' una destinazione nuova c'e' sempre.
// Fuori: prova-regole (vuole il database finto) e prova-modello (vuole il modello vero). Una prova nuova, prova-*.js, entra da sola.
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const radice = path.join(__dirname, '..'), FUORI = ['tutto', 'regole', 'modello'], DIVISE = { voli: 10, componi: 5 }, LIMITE = 15 * 60000;
const PRIMA = ['pagine', 'google', 'componi', 'voli', 'trasloco', 'privacy'];   // le lunghe per prime, cosi' alla fine non se ne aspetta una sola

const ci = fs.readdirSync(__dirname).map(f => /^prova-(.+)\.js$/.exec(f)?.[1]).filter(n => n && !FUORI.includes(n)), scelte = process.argv.slice(2);
const ignote = scelte.filter(n => !ci.includes(n)); if (ignote.length) { console.error('Non esiste: ' + ignote.join(', ') + '. Ci sono: ' + ci.join(', ')); process.exit(1); }

// Ogni percorso in una parte sola; le varianti hanno il nome del percorso, i due punti e il loro
const percorsi = fs.readdirSync(path.join(radice, 'catalogo')).map(d => path.join(radice, 'catalogo', d, 'percorsi.json')).filter(f => fs.existsSync(f)).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')).routes.map(r => r.id));
const parti = n => Array.from({ length: n }, (_, i) => percorsi.filter((_, k) => k % n === i)).filter(L => L.length).map(L => `^(${L.join('|')})(:|$)`);

const posto = n => (PRIMA.indexOf(n) + 1 || 99), lavori = (scelte.length ? [...new Set(scelte)] : ci).sort((a, b) => posto(a) - posto(b))
  .flatMap(n => DIVISE[n] ? [{ nome: n + '-fisse', file: n, args: ['^nessuno$'] }, ...parti(DIVISE[n]).map((p, i) => ({ nome: `${n}-${i + 1}`, file: n, args: [p, '--solo-percorsi'] }))] : [{ nome: n, file: n, args: [] }]);
const registro = fs.mkdtempSync(path.join(os.tmpdir(), 'prove-')), inizio = Date.now(), secondi = t => Math.round((Date.now() - t) / 1000), rotte = [], tempi = [];

const una = ({ nome, file, args }) => new Promise(fatto => {
  const t = Date.now(), dove = path.join(registro, nome + '.txt'), fd = fs.openSync(dove, 'w');
  const p = spawn(process.execPath, [path.join(__dirname, `prova-${file}.js`), ...args], { cwd: radice, stdio: ['ignore', fd, fd] });
  let tardi = false; const sveglia = setTimeout(() => { tardi = true; p.kill('SIGKILL'); }, LIMITE);
  p.on('close', codice => {
    clearTimeout(sveglia); fs.closeSync(fd); tempi.push([secondi(t), nome]);
    if (codice !== 0) {
      const righe = fs.readFileSync(dove, 'utf8').trimEnd().split('\n'), no = righe.filter(r => /^\s*NO\b/.test(r));
      rotte.push(nome); console.log(`\nNO  ${nome} (${tardi ? 'fermata dopo 15 minuti' : 'uscita ' + codice}), tutto in ${dove}`);
      for (const r of (no.length ? no.slice(0, 12) : righe.slice(-12))) console.log('    ' + r.slice(0, 400));
      if (no.length > 12) console.log(`    ... e altre ${no.length - 12}`);
    }
    fatto();
  });
});

(async () => {
  const coda = [...lavori]; await Promise.all(Array.from({ length: Math.max(1, os.cpus().length) }, async () => { while (coda.length) await una(coda.shift()); }));
  const lente = tempi.sort((a, b) => b[0] - a[0]).slice(0, 4).map(([s, n]) => `${n} ${s}s`).join(', ');
  console.log(`${rotte.length ? '\nNON VA: ' + rotte.join(', ') : 'Tutto bene'}: ${lavori.length - rotte.length} su ${lavori.length} in ${secondi(inizio)}s (le piu' lunghe: ${lente}). Registro: ${registro}`);
  process.exit(rotte.length ? 1 : 0);
})();
