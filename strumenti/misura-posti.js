// Misura «Aggiungi un posto»: per ogni viaggio pubblicato, quanti posti si possono chiedere, quanti trovano un giorno e quanto ci vuole a saperlo. Non è una prova: serve a decidere e a confrontare prima e dopo.
// Uso: node strumenti/misura-posti.js [cartella dell'app] [--json file]. Con un'altra cartella (git worktree) si misura il codice di prima. Un mese per viaggio, quello in mezzo ai suoi; le risposte sono quelle che il viaggio soddisfa, come per chi arriva da un link
const fs = require('fs'), os = require('os'), path = require('path'), { fork } = require('child_process');
const arg = process.argv.slice(2).filter(x => x !== '--figlio'), J = arg.indexOf('--json'), json = J >= 0 ? path.resolve(arg.splice(J, 2)[1]) : '', app = path.resolve(arg[0] || path.join(__dirname, '..'));
const A = require(path.join(app, 'abbina.js')), C = require(path.join(app, 'componi.js')), M = require(path.join(app, 'modifiche.js')), leggi = async f => JSON.parse(fs.readFileSync(path.join(app, 'catalogo', f), 'utf8'));

async function figlio() {
  const { regole } = await A.carica(leggi);
  process.on('message', async id => {
    const D0 = await A.completa(leggi, id), tempi = await leggi(id + '/tempi.json'), D = { ...D0, routes: D0.routes.map(x => C.prezza(x, D0, tempi, regole.limits.local_min)) };
    for (const x of D.routes) {
      if (x.retired) continue;
      const mese = x.months[x.months.length >> 1], r = { ...A.risposte(x, D, regole.matching), mese }, { ora } = M.cerca(x, D, r, tempi, regole, '', { voglie: [] }); if (!ora) { process.send({ id, via: x.id, vuoto: true }); continue; }
      const L = M.chiedibili(ora, D, r).map(b => { const t = performance.now(), y = M.aggiungi(x, D, r, tempi, regole, '', { vedere: [b.id] }); return { b: b.id, ricette: y.proposte.map(q => q.ricetta), che: y.senza[0]?.che, ms: performance.now() - t }; });
      process.send({ id, via: x.id, auto: x.vehicle !== 'public', mese, L });
    }
    process.send('fatto');
  });
  process.send('pronto');
}
async function padre() {
  const lavoro = JSON.parse(fs.readFileSync(path.join(app, 'catalogo', 'sommario.json'), 'utf8')).destinazioni.map(d => d.id), T = [], N = Math.min(4, os.cpus().length);
  await Promise.all(Array.from({ length: N }, () => new Promise(fine => {
    const f = fork(__filename, [app, '--figlio']); f.on('exit', c => { if (c) { console.error('un processo si è fermato'); process.exit(1); } fine(); });
    f.on('message', x => { if (x !== 'pronto' && x !== 'fatto') return void T.push(x); const id = lavoro.shift(); id ? f.send(id) : f.disconnect(); });
  })));
  T.sort((a, b) => a.id.localeCompare(b.id) || a.via.localeCompare(b.via)); if (json) fs.writeFileSync(json, JSON.stringify(T, null, 1));
  const conta = X => { const V = X.filter(x => !x.vuoto), L = V.flatMap(x => x.L), si = x => x.L.filter(y => y.ricette.length).length, ms = V.map(x => x.L.reduce((s, y) => s + y.ms, 0)); return [V.length, L.length, V.reduce((s, x) => s + si(x), 0), V.filter(x => x.L.length && !si(x)).length, ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) : 0, Math.round(Math.max(0, ...ms)), Math.round(Math.max(0, ...L.map(y => y.ms)))]; };
  const riga = (nome, X) => { const [v, n, si, zero, media, max, uno] = conta(X); console.log(`| ${nome} | ${v} | ${n} | ${si} | ${n ? Math.round(si / n * 100) : 0}% | ${zero} | ${media} | ${max} | ${uno} |`); };
  console.log('| Meta | Viaggi | Posti offerti | Con un giorno | % | Viaggi dove nessuno ci sta | Tempo per viaggio, ms (media) | (il più lento) | Un posto, il più lento |\n|---|---|---|---|---|---|---|---|---|');
  for (const id of [...new Set(T.map(x => x.id))]) riga(id, T.filter(x => x.id === id));
  riga('**In auto**', T.filter(x => x.auto)); riga('**Senza auto**', T.filter(x => x.auto === false)); riga('**Tutti**', T);
  for (const x of T.filter(x => x.vuoto)) console.log('non si apre: ' + x.via);
}
process.argv.includes('--figlio') ? figlio() : padre();
