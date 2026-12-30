// Fa tutte le prove di strumenti/ e ne racconta solo il necessario: una riga per tutto, e le righe sbagliate di quelle che non passano.
// Serve a non far leggere a Claude migliaia di righe "ok" a ogni pubblicazione: ogni riga letta costa, e si ripaga a ogni messaggio dopo.
// Uso: node strumenti/prove.js, dopo build.ps1. Con dei nomi, solo quelle: node strumenti/prove.js abbina costi
// Il testo intero di ogni prova resta in una cartella fuori da qui, scritta nell'ultima riga.
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const FUORI = ['modello', 'modello-ritocchi', 'regole'];   // chiedono un servizio acceso (l'AI, il database di prova): si fanno a mano, chiamandole per nome
const DA_SOLE = ['pagine'];            // un browser vero: con altre prove accanto non fa in tempo
const LUNGHE = ['componi', 'voli', 'google', 'voglie', 'modifiche', 'vecchi'];   // partono per prime, così si finisce prima
const tutte = fs.readdirSync(__dirname).map(f => (/^prova-(.+)\.js$/.exec(f) || [])[1]).filter(Boolean), chieste = process.argv.slice(2);
const ignote = chieste.filter(n => !tutte.includes(n));
if (ignote.length) { console.log('Non esiste: ' + ignote.join(', ') + '. Ci sono: ' + tutte.join(', ')); process.exit(1); }
const nomi = chieste.length ? tutte.filter(n => chieste.includes(n)) : tutte.filter(n => !FUORI.includes(n));
// voli e componi sono lunghe e si dividono: una parte per le prove fisse, le altre con i percorsi del catalogo di oggi, ognuno in una parte sola. Una destinazione nuova c'è sempre
const DIVISE = { voli: 10, componi: 5 }, catalogo = path.join(__dirname, '..', 'catalogo');
const percorsi = fs.readdirSync(catalogo).map(d => path.join(catalogo, d, 'percorsi.json')).filter(f => fs.existsSync(f)).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')).routes.map(x => x.id));
const parti = n => Array.from({ length: n }, (_, i) => percorsi.filter((_, k) => k % n === i)).filter(L => L.length).map(L => `^(${L.join('|')})(:|$)`);
const lavori = n => DIVISE[n] ? [{ nome: n + '-fisse', prova: n, args: ['^nessuno$'] }, ...parti(DIVISE[n]).map((p, i) => ({ nome: `${n}-${i + 1}`, prova: n, args: [p, '--solo-percorsi'] }))] : [{ nome: n, prova: n, args: [] }];
const cartella = fs.mkdtempSync(path.join(os.tmpdir(), 'prove-')), posto = n => { const i = LUNGHE.indexOf(n); return i < 0 ? 99 : i; };

const fai = lavoro => new Promise(fatto => {
  const { nome, prova, args } = lavoro, file = path.join(cartella, nome + '.txt'), uscita = fs.openSync(file, 'w'), da = Date.now();
  const fine = codice => { fs.closeSync(uscita); fatto({ nome, lavoro, codice, secondi: Math.round((Date.now() - da) / 1000), testo: fs.readFileSync(file, 'utf8') }); };
  spawn(process.execPath, [path.join(__dirname, `prova-${prova}.js`), ...args], { cwd: path.join(__dirname, '..'), stdio: ['ignore', uscita, uscita] }).on('close', c => fine(c === null ? 'fermata' : c));
});
const insieme = async (coda, quante) => { const esiti = []; await Promise.all(Array.from({ length: quante }, async () => { while (coda.length) esiti.push(await fai(coda.shift())); })); return esiti; };

(async () => {
  const da = Date.now(), esiti = await insieme(nomi.filter(n => !DA_SOLE.includes(n)).sort((a, b) => posto(a) - posto(b)).flatMap(lavori), Math.max(1, Math.min(3, os.cpus().length - 1)));
  esiti.push(...await insieme(nomi.filter(n => DA_SOLE.includes(n)).flatMap(lavori), 1));
  // Chi non passa si rifà una volta da solo: qualche prova misura il tempo, e le altre accanto la rallentano. Se passa solo così, si dice
  const riprovate = [], male = [];
  for (const e of esiti.filter(x => x.codice !== 0)) { const di_nuovo = DA_SOLE.includes(e.nome) || esiti.length === 1 ? e : await fai(e.lavoro); (di_nuovo.codice === 0 ? riprovate : male).push(di_nuovo.codice === 0 ? e : di_nuovo); }
  const corta = r => r.length > 300 ? r.slice(0, 300) + '…' : r;
  const sbagliate = t => { const R = t.split('\n').filter(r => r.trim()), no = R.filter(r => /^\s*(no|ko|errore|\w*error)\b/i.test(r)); return [...no.slice(0, 12), ...(no.length > 12 ? [`… e altre ${no.length - 12}`] : []), ...R.slice(-3).filter(r => !no.includes(r))].map(r => '    ' + corta(r)).join('\n'); };
  for (const e of male) console.log(`NO  ${e.nome} (uscita ${e.codice}, ${e.secondi} s)\n${sbagliate(e.testo)}`);
  for (const e of riprovate) console.log(`ATTENZIONE  ${e.nome}: non passa insieme alle altre, passa da sola\n${sbagliate(e.testo)}`);
  const vecchi = esiti.find(e => e.nome === 'vecchi'); if (vecchi && !male.some(e => e.nome === 'vecchi')) console.log('vecchi, da leggere (che cosa trova cambiato chi ha già un viaggio):\n' + vecchi.testo.trim().split('\n').slice(0, 25).map(r => '    ' + corta(r)).join('\n'));
  console.log(`${esiti.length - male.length} prove su ${esiti.length} superate in ${Math.round((Date.now() - da) / 1000)} s${chieste.length ? '' : ` (non fatte: ${FUORI.join(', ')})`}. Testo intero: ${cartella}`);
  process.exitCode = male.length ? 1 : 0;
})();
