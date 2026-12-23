// Prove dell'abbinamento sul catalogo vero. Uso: node strumenti/prova-abbina.js
const fs = require('fs'), path = require('path'), A = require('../abbina.js');
const dir = path.join(__dirname, '..', 'catalogo');
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto))); };

A.carica(async f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).then(cat => {
  const R = cat.regole.matching, base = { mese: 7, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 };
  const p = r => A.proponi(cat, { ...base, ...r }), ids = o => o.map(x => x.id);
  let o;
  // I casi del brief, sezione 9
  o = p({ mese: 7, giorni: 7, budget: 0, clima: 2, fatica: 2 });
  prova('luglio, 7 giorni, budget basso, caldo: Albania per prima', o[0]?.id === 'al-canyon-riviera', ids(o));
  prova('  il canyon dell\'Osum è facoltativo, con alternativa', o[0]?.facoltative.some(b => b.id === 'al-osum' && b.alternative), o[0]?.facoltative);
  prova('  il giorno in più è segnalato', o[0]?.scarto === 1, o[0]?.scarto);
  o = p({ mese: 6, giorni: 8 }); prova('giugno, 8 giorni: c\'è la Croazia', ids(o).includes('hr-laghi-canyon'), ids(o));
  o = p({ mese: 9, giorni: 11, clima: 0 }); prova('settembre, 11 giorni, freddo: Islanda per prima', o[0]?.id === 'is-ring-road', ids(o));
  o = p({ mese: 11, giorni: 7, budget: 0, clima: 2 }); prova('novembre al caldo: nessun viaggio', !o.length, ids(o));
  o = p({ mese: 3, giorni: 7, clima: 0 }); prova('marzo al freddo: nessun viaggio (manca la Lapponia)', !o.length, ids(o));
  let q = A.quasi(cat, { ...base, mese: 11 }); prova('novembre: si propone il mese più vicino, settembre', q[0]?.cambi.mese === 9, q.map(x => [x.cambi, x.o.id]));
  q = A.quasi(cat, { ...base, giorni: 5 }); prova('5 giorni: si propone di arrivare a 7', q[0]?.cambi.giorni === 7, q.map(x => [x.cambi, x.o.id]));
  q = A.quasi(cat, { ...base, mese: 11, giorni: 5 }); prova('novembre, 5 giorni: servono due cambi', q.length && Object.keys(q[0].cambi).length === 2, q.map(x => [x.cambi, x.o.id]));

  // Tutte le combinazioni: i filtri duri non si passano mai
  const guai = new Set(), da = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  let n = 0, vuote = 0, mute = 0;
  for (const mese of da(1, 12)) for (const giorni of da(...R.days)) for (const budget of da(0, 2)) for (const clima of da(0, 2)) for (const selvaggio of da(1, 5)) for (const fatica of da(1, 5)) {
    const os = A.proponi(cat, { mese, giorni, budget, clima, selvaggio, fatica }); n++; if (!os.length) { vuote++; if (n % 97 === 0 && !A.quasi(cat, { mese, giorni, budget, clima, selvaggio, fatica }).length) mute++; }
    if (os.length > R.options_max) guai.add('troppe proposte');
    for (const x of os) {
      if (!x.route.months.includes(mese)) guai.add('mese ' + x.id);
      if (Math.abs(x.route.days.length - giorni) > R.days_shift) guai.add('durata ' + x.id);
      if (Math.abs(x.clima - clima) === 2) guai.add('clima opposto ' + x.id);
      if (x.fatica > fatica) guai.add('fatica ' + x.id);
      for (const { b } of x.days.flatMap(d => d.tappe)) {
        if (!b.months.includes(mese)) guai.add('tappa chiusa ' + b.id);
        if (b.difficulty > fatica && !(b.optional && b.alternative)) guai.add('tappa faticosa ' + b.id);
      }
    }
  }
  prova(`${n} combinazioni: mese, durata, clima e fatica sempre rispettati`, !guai.size, [...guai]);
  prova('quando non c\'è niente, un viaggio vicino si trova sempre (una combinazione su 97)', !mute, mute);
  console.log(`\n${vuote} combinazioni su ${n} (${Math.round(vuote / n * 100)}%) non hanno ancora un viaggio`);
  console.log(`${ok} prove su ${ok + ko} superate`);
  process.exit(ko ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
