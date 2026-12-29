// Prove di controlla.js: le regole di un percorso, nell'app, sono le stesse di strumenti/valida.ps1. Ogni percorso online passa, e quelli rotti apposta no.
// Uso: node strumenti/prova-controlla.js (dopo build.ps1). Se cambia una regola in Test-Route o Move-To, qui e in controlla.js va cambiata anche quella
const fs = require('fs'), path = require('path'), A = require('../abbina.js'), { controlla } = require('../controlla.js');
const dir = path.join(__dirname, '..', 'catalogo'), leggi = async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 600))); };

(async () => {
  const cat = await A.carica(leggi), L = cat.regole.limits, tutti = [], no = [];
  for (const dest of cat.destinazioni) {
    const [D, tempi] = await Promise.all([A.completa(leggi, dest.id), leggi(dest.id + '/tempi.json')]);
    for (const x of D.routes) for (const v of ['', ...(x.variants || []).map(w => w.id)]) {
      const route = A.variante(x, D, v), y = controlla(route, D, tempi, L, route.months); tutti.push({ route, D, tempi });
      if (y.errori.length) no.push([x.id, v, y.errori[0]]);
      if (y.giorni.length !== route.days.length || y.giorni.some(g => !(g.guida >= 0) || !(g.corse >= 0) || !(g.visite >= 0))) no.push([x.id, v, 'ore']);
    }
  }
  prova(`i ${tutti.length} percorsi del catalogo, con le varianti, passano`, tutti.length > 100 && !no.length, no);

  // Ogni guasto si fa su tutti i percorsi dove si può, e va sempre visto. cambia(copia del percorso, D) restituisce false dove quel guasto non si può fare
  const guasto = (nome, che, cambia, mesi = r => r.months) => {
    let n = 0; const persi = [];
    for (const { route, D, tempi } of tutti) {
      const r = JSON.parse(JSON.stringify(route)); if (cambia(r, D, tempi) === false) continue; n++;
      if (!controlla(r, D, tempi, L, mesi(r, D)).errori.some(e => che.includes(e.che))) persi.push(route.id);
    }
    prova(`${nome}: visto in ${n} percorsi`, n > 0 && !persi.length, persi);
  };
  const visite = r => r.days.flatMap((d, i) => d.stops.filter(s => s.block).map(s => ({ d, s, i }))), T = (t, a, z) => t.min[t.points.indexOf(a)]?.[t.points.indexOf(z)];
  guasto('lo stesso luogo due volte', ['doppio'], r => { const v = visite(r); if (!v.length) return false; r.days.at(-1).stops.push({ block: v[0].s.block }); });
  guasto('un luogo che non esiste', ['manca'], r => { const v = visite(r); if (!v.length) return false; v[0].s.block = 'non-esiste'; });
  guasto('una notte senza letto', ['letto'], (r, D) => { const d = r.days[1]; if (d.stops.some(s => D.links[s.link]?.overnight)) return false; d.base = null; });
  guasto('un letto che non esiste', ['letto'], r => { const d = r.days.find(d => d.base); d.base = 'non-esiste'; });
  guasto('l\'ultimo giorno con un letto', ['letto'], r => { r.days.at(-1).base = r.days[0].base || r.days[1].base; });
  guasto('gli orari al contrario', ['ore'], r => { const d = r.days.find(d => d.stops.filter(s => s.at).length > 1); if (!d) return false; const O = d.stops.filter(s => s.at); [O[0].at, O[1].at] = [O[1].at, O[0].at]; });
  guasto('un luogo per il tramonto (open: "sunset") con altre visite dopo', ['tramonto'], (r, D) => { const v = visite(r).find(({ d, s }) => { const n = d.stops[d.stops.indexOf(s) + 1]; return D.ll[s.block]?.[0] < 60 && s.at && s.at < '12:00' && n?.at && n.at < '15:00' && D.blocks[s.block].duration_h <= 4; }); if (!v) return false; const b = 'finto-tramonto'; D.blocks[b] = { ...D.blocks[v.s.block], id: b, open: 'sunset' }; D.ll[b] = D.ll[v.s.block]; v.s.block = b; }, r => r.months.filter(m => ![5, 6, 7].includes(m)).slice(0, 1).concat(r.months[0]));
  guasto('un luogo chiuso in quel mese', ['mese'], () => {}, (r, D) => { const fuori = visite(r).filter(v => !D.blocks[v.s.block].optional).flatMap(v => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(m => !D.blocks[v.s.block].months.includes(m))); return fuori.length ? [fuori[0]] : [13]; });
  guasto('un luogo che dipende dal tempo senza piano B', ['pianoB'], (r, D) => { const v = visite(r).find(v => D.blocks[v.s.block].weather); if (!v) return false; delete v.d.plan_b; });
  guasto('un giorno vuoto senza dire perché', ['vuoto'], r => { const d = r.days[1]; d.stops = []; delete d.kind; });
  guasto('senza auto, un letto lontano dove non porta niente', ['strada'], (r, D, t) => { if (r.vehicle !== 'public' || r.days.some(d => d.vehicle)) return false; const d = r.days[1], qui = r.days[0].base; if (!qui || d.stops.some(s => s.link)) return false; const via = Object.keys(D.bases).find(b => !(T(t, d.stops.at(-1)?.block || qui, b) <= L.local_min)); if (!via) return false; d.base = via; });
  guasto('troppe ore al volante', ['guida'], r => { const d = r.days.find((d, i) => i && ['car', '4x4'].includes(d.vehicle || r.vehicle)); if (!d) return false; delete d.over_limit; d.drive_h = L.drive_h_day + 1; });
  guasto('una giornata di visite che non finisce più', ['giornata', 'guida', 'viaggio'], (r, D) => { const usati = new Set(visite(r).map(v => v.s.block)), d = r.days[1]; delete d.over_limit; let h = 0; for (const b of Object.values(D.blocks)) if (h <= L.day_h && !usati.has(b.id)) { d.stops.push({ block: b.id }); h += b.duration_h || 0; } return h > L.day_h; });
  guasto('troppi giorni', ['durata'], r => { while (r.days.length <= L.days_max) r.days.splice(1, 0, r.days[1]); });

  console.log(`\n${ok} ok, ${ko} no`); process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
