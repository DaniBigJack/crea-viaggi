// I giorni di un viaggio già creato (giorni.js): i cambi proposti reggono con la data e i voli, e quello che è prenotato si dice prima. node strumenti/prova-giorni.js
const fs = require('fs'), path = require('path'), radice = path.join(__dirname, '..', 'catalogo');
const A = require('../abbina.js'), C = require('../componi.js'), M = require('../modifiche.js'), S = require('../alloggi.js'), G = require('../giorni.js');
const leggi = async f => JSON.parse(fs.readFileSync(path.join(radice, f), 'utf8'));
let ok = 0, ko = 0; const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 600))); };

(async () => {
  const regole = await leggi('regole.json'), oggi = new Date().toISOString().slice(0, 10), male = { rotti: [], voli: [], uguale: [], giorni: [] }; let provati = 0, cambi = 0, scartati = 0, giro = 0; const casi = [];
  for (const id of fs.readdirSync(radice).filter(x => fs.existsSync(path.join(radice, x, 'percorsi.json')))) {
    const D = await A.completa(leggi, id), [extra, libro, tempi] = await Promise.all(['extra', 'libro', 'tempi'].map(f => leggi(`${id}/${f}.json`))), pezzi = { D, extra, libro, tempi, regole };
    for (const r0 of D.routes) {
      const x = C.prezza(r0, D, tempi, regole.limits.local_min), r = { ...A.risposte(x, D, regole.matching), mese: x.months[Math.floor(x.months.length / 2)] }, date = C.partenze(x, D, r, oggi, regole.matching); if (!date.length) continue;
      const start = date[Math.floor(date.length / 2)], fine = C.piu(start, x.days.length - 1), base = { dest: id, route: x.id, start, persone: 2, citta: 'roma', r };
      for (const v of [base, { ...base, voli: { arrivo: start + 'T11:00', rientro: fine + 'T18:00' } }]) {
        const T = G.rifatto('x', v, '', pezzi), com = C.percorso(v, pezzi).route, ora = M.valida(com, D, r, tempi, regole, M.scrivi(M.diPartenza(com))); if (!ora) continue; ora.m = M.misure(ora); provati++;
        const V = M.voglie(ora, D).filter(k => !(v.voli && ['piu', 'meno'].includes(k))), k = V[giro++ % V.length];   // uno a testa: tutti quanti ci metterebbero un minuto
        // Un desiderio, e un posto da aggiungere. fissi, come nella pagina: con il ritorno scritto un giorno in più si vedeva nel confronto e poi spariva (2 gennaio 2027)
        const fissi = !!v.voli, P = M.chiedibili(ora, D, r), b = P[giro % (P.length || 1)];
        for (const q of [...M.cerca(com, D, r, tempi, regole, ora.ricetta, { voglie: [k], fissi }, 9).proposte, ...(b ? M.aggiungi(com, D, r, tempi, regole, ora.ricetta, { vedere: [b.id], fissi }, 4).proposte : [])]) {
          if (fissi && q.route.days.length !== x.days.length) male.giorni.push([x.id, q.ricetta, 'un giorno in più con il ritorno scritto']);
          let T2 = null; try { T2 = G.rifatto('x', v, q.ricetta, pezzi); } catch (e) { male.rotti.push([x.id, q.ricetta, e.message]); continue; }
          if (G.guaio(T, T2, v)) { scartati++; continue; } cambi++;
          if (v.voli && (T2.voli?.guaio || T2.days.at(-1).d !== fine || T2.days[0].d !== start)) male.voli.push([x.id, q.ricetta]);
          if (T2.days.length !== q.o.days.length || T2.days[0].d !== T.days[0].d) male.giorni.push([x.id, q.ricetta, T2.days.length, q.o.days.length]);
          if (JSON.stringify(G.rifatto('x', G.con(v, q.ricetta), '', pezzi).days) !== JSON.stringify(T.days)) male.uguale.push([x.id, q.ricetta]);
          casi.push({ v, T, T2, D });
        }
      }
    }
  }
  prova(`${provati} viaggi già creati, con la data e i voli: ${cambi} cambi che reggono, ${scartati} scartati, nessuno si rompe`, cambi > 100 && !male.rotti.length, [cambi, male.rotti]);
  prova('  con i voli scritti il primo e l\'ultimo giorno non si muovono', !male.voli.length, male.voli);
  prova('  i giorni sono quelli visti nel confronto', !male.giorni.length, male.giorni);
  prova('  «Rimetti com\'era» ridà lo stesso viaggio, giorno per giorno', !male.uguale.length, male.uguale);

  // Quello che è prenotato: ogni alloggio salvato le cui notti cambiano si dice, gli altri no
  const zitti = [], troppo = []; let detti = 0, resta = 0;
  for (const { v, T, T2 } of casi) for (const [i, s] of S.soste(T.days).entries()) {
    const x = { id: 'a' + i, nome: 'Casa ' + i, dove: s.base, da: s.da, a: s.a }, L = G.avvisi(T, T2, { salvati: [x], voli: v.voli, persone: 2 }), notte = (t, g) => t.days.find(d => d.d === g)?.base || '';
    let tocca = false; for (let g = s.da; g < s.a; g = C.piu(g, 1)) if (notte(T2, g) !== s.base) tocca = true; if (notte(T2, s.a) === s.base || notte(T2, C.piu(s.da, -1)) === s.base) tocca = true;
    const dice = L.some(t => t.includes('Casa ' + i)); if (tocca) { detti++; if (!dice) zitti.push([v.route, v.start, s.base, s.da, s.a]); } else { resta++; if (dice) troppo.push([v.route, s.base, L]); }
  }
  prova(`un alloggio salvato le cui notti cambiano si dice sempre (${detti})`, detti > 50 && !zitti.length, zitti.slice(0, 5));
  prova(`  e se le sue notti restano non si dice niente (${resta})`, resta > 50 && !troppo.length, troppo.slice(0, 3));
  const piu = casi.find(c => !c.v.voli && c.T.days.length !== c.T2.days.length), letti = casi.find(c => JSON.stringify(c.T.days.map(d => d.base)) !== JSON.stringify(c.T2.days.map(d => d.base)));
  prova('  se cambia l\'ultimo giorno si parla del volo di ritorno', !!piu && G.avvisi(piu.T, piu.T2, {}).some(t => /volo di ritorno/.test(t)), piu && G.avvisi(piu.T, piu.T2, {}));
  prova('  se cambiano le notti si pensa a chi viaggia insieme; a chi è solo no', /gruppo/.test(G.avvisi(letti.T, letti.T2, { persone: 3 }).join()) && !/gruppo/.test(G.avvisi(letti.T, letti.T2, { persone: 1 }).join()), G.avvisi(letti.T, letti.T2, { persone: 1 }));
  prova('  un viaggio uguale non dà avvisi', !G.avvisi(letti.T, letti.T, { salvati: [{ id: 'a', nome: 'x', dove: letti.T.days[0].base, da: letti.T.days[0].d, a: C.piu(letti.T.days[0].d, 1) }] }).length);
  const T = letti.T, con = o => ({ ...T, ...o });
  prova('non si propone quello che rompe i voli, la data o una chiusura che prima non c\'era', G.guaio(T, con({ voli: { guaio: true } }), {}) === 'voli' && G.guaio(T, con({ rivedere: ['nuovo'] }), {}) === 'data' && G.guaio(T, con({ chiusure: { restano: true } }), {}) === 'chiuso' && G.guaio(T, con({ days: T.days.slice(0, -1) }), { voli: { rientro: 'x' } }) === 'ritorno'
    && G.guaio(con({ rivedere: ['vecchio'], chiusure: { restano: true }, voli: { guaio: true } }), con({ rivedere: ['vecchio'], chiusure: { restano: true }, voli: { guaio: true } }), {}) === '');
  prova('la ricetta si aggiunge e si toglie senza toccare il resto', JSON.stringify(G.con({ a: 1, modifiche: 'x' }, '')) === '{"a":1}' && G.con({ a: 1 }, 'y').modifiche === 'y');
  console.log(`\n${ok} prove, ${ko} errori`); process.exit(ko ? 1 : 0);
})();
