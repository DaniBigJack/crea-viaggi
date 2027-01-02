// Le parole scritte in «Cambia qualcosa» (parole.js): che cosa si capisce, che cosa si tiene, e che cosa si dice di non aver capito. node strumenti/prova-parole.js
const fs = require('fs'), path = require('path'), P = require('../parole.js'), M = require('../modifiche.js');
let ok = 0, ko = 0; const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 1500))); };
const ord = L => [...L].sort().join(' '), parti = s => s.split(' ').filter(Boolean);
const dati = { giorni: 8, luoghi: [['peles', 'Il castello di Peleș'], ['pelisor', 'Pelișor, il castello piccolo'], ['bran', 'Il castello di Bran'], ['sighi', 'La cittadella di Sighișoara'], ['sinaia', 'Il monastero di Sinaia']].map(([id, name]) => ({ id, name })) };
// [frase, desideri, posti da tenere, deve restare un pezzo non capito]. Inventate da noi: quelle vere delle persone vanno aggiunte qui, quando ci sono. Le ultime 40 sono state scritte prima di provarle: al primo colpo ne andavano bene 35
const FRASI = [
  // Chi cammina poco non chiede più camminate; se è nel viaggio che si cammina poco, sì
  ['mia madre cammina poco ma adora i fiori','','',1],
  ['i nonni camminano poco','','',1],
  ['mio padre fa fatica a camminare','','',1],
  ['ho problemi a camminare, vorrei più mare','mare','',1],
  ['mia figlia non cammina ancora','','',1],
  ['si cammina poco','cammini'],
  ['vorrei guidare meno e vedere più mare','guida mare'],
  ['Meno guida','guida'],
  ['meno guida più mare','guida mare'],
  ['Guidare meno, spendere meno','guida costo'],
  ['un giorno in più','piu'],
  ['Vorremmo un giorno in meno','meno'],
  ['Costa troppo','costo'],
  ['troppo caro','costo'],
  ['più economico','costo'],
  ['vorrei risparmiare','costo'],
  ['Troppa macchina!','guida'],
  ['non voglio guidare così tanto','guida'],
  ['Ci piacerebbe camminare di più','cammini'],
  ['più passeggiate nella natura','cammini natura'],
  ['Più musei e castelli','citta'],
  ['più natura e meno città','natura','',1],
  ['non mi interessa il mare','','',1],
  ['c’è poco mare','mare'],
  ['troppo poco mare','mare'],
  ['non c\'è abbastanza natura','natura'],
  ['accorciare il viaggio','meno'],
  ['allungare di un giorno','piu'],
  ['due giorni in più','piu'],
  ['abbiamo solo 7 giorni','meno'],
  ['Vorrei ristoranti migliori','','',1],
  ['ciao, vorrei più spiaggia grazie','mare'],
  ['guidare meno senza perdere il castello di Peleș','guida','peles'],
  ['più natura ma tenere Sighișoara','natura','sighi'],
  ['non più di 3 ore di guida al giorno','guida'],
  ['una guida turistica','','',1],
  ['spendere di più','','',1],
  ['vorrei guidare meno perché ci stanchiamo','guida'],
  ['meno città e musei','','',1],
  ['mare invece di città','mare'],
  ['un giorno di mare in più','piu mare'],
  ['','' ],
  ['ciao','' ],
  ['ci piace molto guidare','','',1],
  ['guidare non è un problema','','',1],
  ['guidare tanto non ci spaventa','','',1],
  ['non ci pesa guidare','','',1],
  ['nessun problema a guidare','','',1],
  ['guidiamo volentieri','','',1],
  ['spendere non è un problema','','',1],
  ['non ci piace guidare, ci stanca','guida','',1],
  ['guidare tanto è un problema','guida'],
  ['mio marito odia guidare','guida'],
  ['senza problemi di soldi','','',1],
  ['escursioni e trekking','cammini'],
  ['la costa','mare'],
  ['Possiamo stare meno in auto?','guida'],
  ['Mi sembra un viaggio troppo lungo','meno'],
  ['È un po\' troppo costoso per noi','costo'],
  ['Preferiremmo più spiagge','mare'],
  ['Vorrei fare più trekking e meno chilometri','cammini guida'],
  ['aggiungere una giornata','piu'],
  ['aggiungi un giorno e più storia','piu citta'],
  ['Troppe ore in macchina, vorremmo più natura','guida natura'],
  ['Non vogliamo spendere tanto','costo'],
  ['Il budget è basso','costo'],
  ['Meno soldi','costo'],
  ['Togliere un giorno','meno'],
  ['mi piacerebbe vedere qualche villaggio in più','citta'],
  ['Vorrei nuotare','mare'],
  ['Amiamo camminare','cammini'],
  ['Vorremmo più laghi e cascate','natura'],
  ['non voglio togliere il castello di Bran, ma guidare meno','guida','bran'],
  ['Tappe più vicine tra loro','','',1],
  ['più relax','','',1],
  ['posso cambiare hotel?','','',1],
  ['Meno guida, più mare, un giorno in più.','guida mare piu'],
  ['siamo stanchi di guidare','guida'],
  ['viaggio più breve ed economico','meno costo'],
  ['Vorrei 9 giorni invece di 8','piu'],
  ['Vorrei restare di più','piu'],
  ['poca strada e tanta natura','guida natura'],
  ['odio guidare','guida'],
  ['ci sono troppi musei','','',1],
  ['vorrei portare i bambini','','',1],
  ['Più tempo al mare','mare'],
  ['niente città','','',1],
  ['Vorrei spendere un po\' meno e magari fare qualche passeggiata','costo cammini'],
  ['più cultura','citta'],
  ['Più panorami senza spendere di più','natura','',1],
  ['un viaggio meno caro','costo'],
  ['fare un giorno in meno di auto','guida'],
  ['Si può evitare tutta quella strada?','guida'],
  ['Vogliamo vedere borghi e mercati','citta'],
  ['Non mi piace camminare','','',1],
  ['meno mare più montagna','natura','',1]
];
const male = FRASI.map(([f, v, t = '', d = 0]) => [f, P.capisci(f, dati), v, t, d]).filter(([, x, v, t, d]) => ord(x.voglie) !== ord(parti(v)) || ord(x.tieni) !== ord(parti(t)) || !!x.dubbi.length !== !!d);
prova(`${FRASI.length} frasi si capiscono, e il resto si dice`, !male.length, male);
{ const v = (f, precisi) => { const x = P.capisci(f, { ...dati, precisi }); return ord(x.voglie) + (x.dubbi.length ? '?' : ''); }, tutti = Object.keys(M.LARGO);
  const A1 = ['meno cambi d\'albergo', 'troppi alberghi', 'non voglio cambiare hotel ogni notte', 'odio fare e disfare le valigie', 'vorremmo dormire sempre nello stesso posto', 'più notti nello stesso posto', 'cambiare posto ogni giorno mi stanca', 'un solo albergo', 'base fissa e gite in giornata'].filter(f => !/^alberghi\??$/.test(v(f, tutti)));
  prova('chi non vuole cambiare albergo si capisce, in tanti modi', !A1.length, A1.map(f => [f, v(f, tutti)]));
  const A2 = [['hotel meno cari', 'costo'], ['spendere meno in hotel', 'costo'], ['un hotel più bello', '?'], ['posso cambiare hotel?', '?'], ['niente treno di notte', 'notte'], ['non vogliamo dormire in treno', 'notte'], ['una notte in treno sarebbe bella', '?'], ['ci piace cambiare albergo spesso', '?'], ['meno alberghi tutti uguali', '?'], ['niente hotel anonimi, troppi alberghi turistici', '?'], ['troppi alberghi, e troppo cari', ord(['alberghi', 'costo'])]].filter(([f, x]) => v(f, tutti) !== x);
  prova('un albergo più bello o meno caro è un\'altra cosa, e di notte in treno non si va solo se lo si dice', !A2.length, A2.map(([f]) => [f, v(f, tutti)]));
  const g = f => { const x = P.capisci(f, { giorni: 8, precisi: tutti, luoghi: [{ id: 'm', name: 'Il museo di Sibiu', category: 'museo' }, { id: 'c', name: 'Il castello di Bran', category: 'castello' }] }); return `${ord(x.voglie)}|${x.quali}|${x.piano ? 'piano' : ''}${x.dubbi.length ? '?' : ''}`; };
  const A4 = [['preferiamo i laghi ai musei', 'acqua|m|'], ['preferisco andare al mare', 'mare||'], ['invece dei musei più montagne', 'monti|m|'], ['al posto dei musei vorrei i laghi', 'acqua|m|'], ['basta castelli', '|c|'], ['i musei ci annoiano', '|m|'], ['i musei non mi stancano', '||?'], ['mi basta un museo', '||?'], ['troppo di corsa', '||piano'], ['giornate troppo piene', '||piano'], ['due notti in ogni posto', 'alberghi||'], ['una notte in ogni posto va bene', '||?'], ['cambiare albergo una volta sola', 'alberghi||'], ['restare di più', 'piu||']].filter(([f, x]) => g(f) !== x);
  prova('«i laghi ai musei», «invece dei musei», «basta castelli», «di corsa»: si capisce che cosa si vuole e che cosa no', !A4.length, A4.map(([f, x]) => [f, x, g(f)]));
  const A3 = [['più castelli', 'antico', 'citta'], ['più laghi e cascate', 'acqua', 'natura'], ['più natura e laghi', ord(['natura', 'acqua']), 'natura'], ['più borghi e meno guida', ord(['paesi', 'guida']), ord(['citta', 'guida'])], ['una gita in barca', 'barca', '?'], ['più animali', 'animali', '?'], ['più musei', 'musei', 'citta']].filter(([f, si, no]) => v(f, tutti) !== si || v(f, []) !== no);
  prova('«più castelli» sono castelli, dove ci sono; se no, città e storia', !A3.length, A3.map(([f]) => [f, v(f, tutti), v(f, [])])); }
{ const vero = require('fs').readFileSync(require('path').join(__dirname, '..', 'servizio', 'parole', 'worker.js'), 'utf8').match(/const DESIDERI = \{([^}]*)\}/)[1], mandati = eval(require('fs').readFileSync(require('path').join(__dirname, '..', 'cambia.js'), 'utf8').match(/const PER_AI = (\[.*?\]);/)[1]); prova('al servizio si mandano solo i desideri che conosce', mandati.every(k => new RegExp(`\\b${k}:`).test(vero))); }
const nomi = Object.keys(M.VOGLIE).filter(k => ord(P.capisci(M.VOGLIE[k][0], { ...dati, precisi: Object.keys(M.LARGO) }).voglie) !== k); prova('il nome di ogni desiderio, scritto a mano, è quel desiderio', !nomi.length, nomi);
prova('quello che non si capisce torna com\'era scritto', P.capisci('Più MARE, e un Hotel più bello è meglio', dati).dubbi.join() === 'un Hotel più bello è meglio', P.capisci('Più MARE, e un Hotel più bello è meglio', dati));
{ const D = { giorni: 5, luoghi: [{ id: 'bran', name: 'Il castello di Bran' }, { id: 'via', name: 'La via della Corda' }], altri: [{ id: 'peles', name: 'Il castello di Peleș' }] }, v = f => { const x = P.capisci(f, D); return `${x.via}|${x.voglie}|${x.tieni}`; };
  const B = [['non voglio andare a Bran', 'bran||'], ['togliete Bran e più natura', 'bran|natura|'], ['senza Bran', 'bran||'], ['non mi interessa Bran', 'bran||'], ['non togliete Bran', '||bran'], ['non voglio un castello', '||'], ['niente barca, soffro il mal di mare', '||'], ['un giorno in meno', '|meno|']].filter(([f, x]) => v(f) !== x); prova('un posto del viaggio si toglie per nome, e il mal di mare non chiede il mare', !B.length, B.map(([f]) => [f, v(f)])); }
{ const D = { giorni: 5, luoghi: [['m', 'Il museo archeologico', 'museo'], ['c', 'Il castello', 'castello'], ['v', 'Il centro', 'citta'], ['b', 'Le isole in barca', 'mare'], ['s', 'La cascata', 'cascata']].map(([id, name, category]) => ({ id, name, category })) }, v = f => { const x = P.capisci(f, D); return `${x.quali}|${x.voglie}|${x.piano}|${x.dubbi.length}`; };
  const B = [['meno musei', 'm||false|0'], ['ci sono troppi musei', 'm||false|0'], ['meno città e musei', 'v,m||false|0'], ['più natura e meno musei', 'm|natura|false|0'], ['più musei', '|citta|false|0'], ['niente barca, soffro il mal di mare', 'b||false|0'], ['meno chiese', '||false|0'], ['troppo faticoso', '||true|0'], ['vorremmo più calma', '||true|0'], ['meno cose da vedere', '||true|0'], ['non meno musei', '||false|1']].filter(([f, x]) => v(f) !== x); prova('meno musei, mal di mare, più calma: dice quali posti si possono togliere', !B.length, B.map(([f]) => [f, v(f)])); }
prova('un giorno alla volta', P.capisci('tre giorni in più', dati).molti && !P.capisci('un giorno in più', dati).molti);
prova('in più e in meno insieme: si chiede', !P.capisci('un giorno in più e un giorno in meno', dati).voglie.length && P.capisci('un giorno in più e un giorno in meno', dati).dubbi.length === 1);

// Ogni posto di ogni viaggio: "tenere ..." trova quello, o dice che non ha capito. Mai un altro
const cat = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo', f), 'utf8')), sbagli = []; let trovati = 0, tutti = 0, persi = [];
for (const d of fs.readdirSync(path.join(__dirname, '..', 'catalogo'), { withFileTypes: true }).filter(x => x.isDirectory() && fs.existsSync(path.join(__dirname, '..', 'catalogo', x.name, 'percorsi.json')) && fs.existsSync(path.join(__dirname, '..', 'catalogo', x.name, 'blocchi.json')))) {
  const lista = x => Array.isArray(x) ? x : Object.values(x).find(Array.isArray) || Object.values(x), B = new Map(lista(cat(d.name + '/blocchi.json')).map(b => [b.id, b]));
  for (const r of lista(cat(d.name + '/percorsi.json'))) {
    const luoghi = [...new Set((r.days || []).flatMap(g => (g.stops || []).map(s => s.block)))].map(b => B.get(b)).filter(Boolean);
    for (const b of luoghi) { tutti++; const x = P.capisci(`meno guida senza togliere ${b.name}`, { giorni: r.days.length, luoghi }); if (x.tieni.includes(b.id)) trovati++; else persi.push(b.name); if (x.tieni.some(k => k !== b.id) && !x.tieni.includes(b.id)) sbagli.push([r.id, b.name, x.tieni]); }
  }
}
prova(`${tutti} posti da tenere: ${trovati} trovati, nessuno scambiato con un altro`, tutti > 500 && trovati / tutti > .8 && !sbagli.length, [trovati, sbagli.length, sbagli.slice(0, 6), [...new Set(persi)].slice(0, 6)]);

// Qualunque cosa si scriva non si blocca e non si rompe
const strani = ['più '.repeat(200), 'meno più '.repeat(99), 'e '.repeat(300), 'è'.repeat(400), '😀 più mare 😀', '<b>più mare</b>', 'un giorno '.repeat(60), 'giorni a b c '.repeat(40) + 'in più', 'non '.repeat(100) + 'mare', 'İİ più mare', '\u0000', null, undefined, 42, '\'è\'è\'è', 'aggiungere a b '.repeat(40)], t0 = process.cpuUsage().user; let rotti = [];
for (const s of strani) try { P.capisci(s, dati); } catch (e) { rotti.push([s, e.message]); }
prova('le frasi strane non rompono niente, e in un attimo', !rotti.length && process.cpuUsage().user - t0 < 300000 && P.capisci('😀 più mare 😀', dati).voglie.join() === 'mare' && P.capisci('<b>più mare</b>', dati).voglie.includes('mare'), [rotti, process.cpuUsage().user - t0]);
// I posti che nel viaggio non ci sono: chi ne scrive il nome trova quello e non un altro, e chi non ne nomina nessuno non se ne vede aggiungere
{ const cat = path.join(__dirname, '..', 'catalogo'), leggi = f => JSON.parse(fs.readFileSync(path.join(cat, f), 'utf8')), falsi = [], altro = []; let n = 0, si = 0;
  for (const d of fs.readdirSync(cat).filter(x => fs.existsSync(path.join(cat, x, 'percorsi.json')))) { const B = leggi(d + '/blocchi.json').blocks; for (const x of leggi(d + '/percorsi.json').routes.filter(x => x.days && !x.retired)) {
    const c = new Set(x.days.flatMap(g => g.stops.map(s => s.block))), D = { giorni: x.days.length, luoghi: B.filter(b => c.has(b.id)), altri: B.filter(b => !c.has(b.id)) };
    for (const [f] of FRASI) for (const b of P.capisci(f, D).vedere) falsi.push([f, b]);
    for (const b of D.altri) { const y = P.capisci('Vorrei vedere ' + b.name.split(/[,:(]/)[0].trim(), D).vedere; n++; if (y.join() === b.id) si++; else if (y.length) altro.push([b.name, y]); } } }
  prova(`${n} nomi di posti da aggiungere: ${si} capiti, nessuno scambiato per un altro`, si / n > .9 && !altro.length, altro.slice(0, 5)); prova('chi non nomina un posto non se ne vede aggiungere', !falsi.length, falsi.slice(0, 5)); }
// Con un'AI accesa, l'app risponde da sola solo a chi chiede una cosa semplice: se la frase dice altro la legge anche l'AI (resta), e i desideri indovinati da una parola non sono certi
{ const semplici = ['guidare meno', 'più mare', 'vorrei guidare meno e vedere più mare', 'un giorno in più', 'costa troppo', 'siamo stanchi di guidare', 'ci piacerebbe camminare di più'], altre = require('../servizio/parole/frasi.json').flatMap(x => x[2].map(y => y[0])), va = f => { const x = P.capisci(f, { giorni: 6 }); return x.resta || x.dubbi.length > 0 || !x.voglie.length; };
  const si = semplici.filter(va), no = altre.filter(f => !va(f)); prova('le richieste semplici restano sul telefono, le altre le legge anche l\'AI', !si.length && no.length <= 1, [si, no]);
  const b = P.capisci('un bagno caldo dopo tanta strada', { giorni: 6 }), g = P.capisci('siamo stanchi di guidare e un bagno caldo', { giorni: 6 }); prova('un desiderio indovinato non è certo, uno chiesto sì', !b.certe.length && g.certe.join() === 'guida', [b, g]); }
console.log(`\n${ok} ok, ${ko} no`); process.exitCode = ko ? 1 : 0;
