// I viaggi già creati si devono aprire sempre: nel database c'è solo il codice del percorso, e i giorni si rifanno dal catalogo ogni volta.
// Confronta il catalogo di questa cartella con quello online (origin/main): ogni viaggio che ieri si poteva creare, oggi si deve aprire. Uso: node strumenti/prova-vecchi.js [un altro ramo o commit], dopo git fetch
// NO     un percorso, una variante o una destinazione che sparisce, o che con lo stesso codice cambia aeroporto o numero di giorni: chi lo ha già creato ha i voli presi.
//        Un percorso non si cancella: si lascia dov'è con "retired": true, e quello nuovo prende un codice nuovo.
// guarda quello che si può fare ma che chi ha già il viaggio si trova cambiato: una notte in un altro posto, un mese tolto, una tappa chiusa in quel mese
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), A = require('../abbina.js'), C = require('../componi.js'), M = require('../modifiche.js'), V = require('../viaggi.js');
const radice = path.join(__dirname, '..'), RAMO = process.argv[2] || 'origin/main', due = n => String(n).padStart(2, '0');
let ok = 0, ko = 0; const guarda = [];
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 900))); };
const git = (...a) => execFileSync('git', a, { cwd: radice, encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] });
const oggi = async f => JSON.parse(fs.readFileSync(path.join(radice, 'catalogo', f), 'utf8')), ieri = async f => JSON.parse(git('show', `${RAMO}:catalogo/${f}`));

(async () => {
  try { git('rev-parse', '--verify', RAMO + '^{commit}'); } catch (e) { return console.log(`Non provato: qui non c'è ${RAMO}. Prima: git fetch origin main`); }
  const vecchie = (await ieri('indice.json')).destinations, nuove = (await oggi('indice.json')).destinations, R0 = (await ieri('regole.json')).matching, regole = await oggi('regole.json');
  prova('nessuna destinazione è sparita', vecchie.every(d => nuove.includes(d)), vecchie.filter(d => !nuove.includes(d)));
  const spariti = [], altri = [], rotti = [], cambiati = []; let viaggi = 0, percorsi = 0, conCambi = 0;
  for (const d of vecchie.filter(d => nuove.includes(d))) {
    const [D0, D, tempi0] = await Promise.all([A.completa(ieri, d), A.completa(oggi, d), ieri(d + '/tempi.json')]), [extra, libro, tempi] = await Promise.all(['extra', 'libro', 'tempi'].map(f => oggi(`${d}/${f}.json`)));
    for (const x0 of D0.routes) for (const variante of [undefined, ...(x0.variants || []).map(v => v.id)]) {
      const nome = x0.id + (variante ? ':' + variante : ''), x = D.routes.find(y => y.id === x0.id); percorsi++;
      if (!x || (variante && !(x.variants || []).some(v => v.id === variante))) { spariti.push(nome); continue; }
      const era = A.variante(x0, D0, variante), ora = A.variante(x, D, variante), fine = y => y.airport_out || y.airport;
      if (era.days.length !== ora.days.length || era.airport !== ora.airport || fine(era) !== fine(ora)) altri.push([nome, `${era.airport} ${era.days.length} giorni ${fine(era)}`, `${ora.airport} ${ora.days.length} giorni ${fine(ora)}`]);
      era.days.forEach((g, i) => { const n = (Q, b) => Q.bases[b]?.name; if (g.base && ora.days[i] && n(D0, g.base) !== n(D, ora.days[i].base)) guarda.push(`${nome}, notte ${i + 1}: ${n(D, ora.days[i].base) || 'nessun letto'}, prima ${n(D0, g.base)}`); });
      // Un viaggio cambiato con «Cambia qualcosa» ha giorni di altri percorsi, trovati per numero: con il catalogo di ieri se ne fanno alcuni, e oggi si devono aprire con gli stessi letti
      { const r = { mese: era.months[0], giorni: era.days.length, budget: 1, clima: 1, selvaggio: 3, fatica: 5 }, D1 = { ...D0, routes: D0.routes.map(y => C.prezza(y, D0, tempi0, regole.limits.local_min)) };
        for (const k of ['meno', 'piu', 'guida']) for (const q of M.cerca(C.prezza(era, D0, tempi0, regole.limits.local_min), D1, r, tempi0, regole, '', { voglie: [k] }, 2).proposte) {
          conCambi++; const v = V.pulito({ dest: d, route: x0.id, start: `2027-${due(r.mese)}-10`, r, ...(variante ? { variante } : {}), modifiche: q.ricetta }), letti = (Q, L) => L.map(g => Q.bases[g.base]?.name).join();
          try { const t = C.componi('prova', v, { D, extra, libro, tempi, regole }), ora = M.rifai(A.variante(x, D, variante), D, M.leggi(q.ricetta)).route; if (t.days.length !== q.route.days.length) throw new Error('altri giorni'); if (letti(D0, q.route.days) !== letti(D, ora.days)) cambiati.push([nome, q.ricetta]); }
          catch (e) { rotti.push([nome, q.ricetta, e.message]); }
        } }
      for (const mese of era.months) {
        const detto = new Set();
        for (const fatica of [1, 2, 3, 4, 5]) {
          const r = { mese, giorni: era.days.length, budget: 1, clima: 1, selvaggio: 3, fatica }, start = `2027-${due(mese)}-10`; if (!A.adatta(era, D0, r, R0)) continue;
          viaggi++;
          try { const t = C.componi('prova', { dest: d, route: x0.id, start, r, variante }, { D, extra, libro, tempi, regole }); (t.rivedere || []).forEach(f => detto.add(f)); if (t.days.length < 2 || /undefined|NaN|\[object/.test(JSON.stringify(t))) throw new Error('testo rotto'); }
          catch (e) { rotti.push([nome, mese, fatica, e.message]); }
        }
        for (const f of detto) guarda.push(`${nome}, ${A.MESI[mese - 1]}: ${f}`);
      }
    }
  }
  prova(`nessun percorso è sparito, tra ${percorsi} con le varianti`, !spariti.length, spariti);
  prova('con lo stesso codice restano gli stessi aeroporti e lo stesso numero di giorni', !altri.length, altri);
  prova(`i ${viaggi} viaggi che si potevano creare si aprono ancora`, viaggi > 0 && !rotti.length, rotti);
  prova(`e i ${conCambi} con i giorni cambiati si aprono, con gli stessi letti`, conCambi > 0 && !cambiati.length, cambiati);
  if (guarda.length) console.log(`\n${guarda.length} cose che chi ha già il viaggio trova cambiate. L'app le dice, ma guardate se è quello che volete:\n` + guarda.slice(0, 40).map(x => '  ' + x).join('\n') + (guarda.length > 40 ? `\n  … e altre ${guarda.length - 40}` : ''));
  console.log(`\n${ok} prove su ${ok + ko} superate`); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
