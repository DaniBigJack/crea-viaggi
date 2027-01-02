// «Chiedi al viaggio» (domande.js): ogni riga che si legge esiste nel viaggio, il posto nominato è quello giusto, e quello che il viaggio non sa si dice. Uso: node strumenti/prova-domande.js [tutti|gruppi]
// node strumenti/prova-domande.js tutti 1/3 guarda un terzo delle destinazioni: le tre parti si possono fare insieme
// Le domande di prova le ha scritte chi non conosceva il codice (domande-viaggio*.json). Il gruppo «sigillate» non si apre mentre si lavora: qui non si legge. Per il voto finale: node strumenti/prova-domande.js sigillate
const fs = require('fs'), path = require('path'), A = require('../abbina.js'), C = require('../componi.js'), V = require('../viaggi.js'), Q = require('../domande.js');
const leggi = async f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo', f), 'utf8')), qui = f => path.join(__dirname, f), modo = process.argv[2] || '', liscio = s => String(s).replace(/\s+/g, ' ').replace(/’/g, "'");
const [quale, di] = (process.argv[3] || '1/1').split('/').map(Number); let ok = 0, n = 0, cat; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 900)); }, gia = {};
async function viaggio(codice) {
  const v = V.leggi(codice), d = v.dest, P = gia[d] ??= Promise.all([A.completa(leggi, d), ...['extra', 'libro', 'tempi'].map(f => leggi(`${d}/${f}.json`))]), [D, extra, libro, tempi] = await P;
  return C.componi(codice, V.pulito(v), { D, extra, libro, tempi, regole: cat.regole });
}
const ore = s => s.replace(/\b0(\d[:.]\d\d)/g, '$1'), testo = r => liscio(r.risposte.map(x => [x.titolo, x.sotto, ...x.righe].join(' ')).join(' '));
// Il voto di un gruppo: giusta = dice di saperlo e la riga c'è (o non lo sa, e lo dice). forse = la riga c'è, sotto «Forse è questo». sicura = dice di saperlo, e sbaglia
async function voto(file) {
  const X = JSON.parse(fs.readFileSync(qui(file), 'utf8')).viaggi, R = { giuste: 0, forse: 0, sicure: 0, di: 0, no: [] };
  for (const v of X) { const T = await viaggio(v.codice); for (const d of v.domande) {
    const i = d.giorno ? d.giorno - 1 : null, r = Q.chiedi(T, d.domanda, { giorno: i, tappa: i == null ? null : 0 }), t = ore(testo(r)), c = x => t.includes(ore(liscio(x))), c1 = !d.non_lo_sa && !(d.mai || []).some(c) && (d.deve.every(c) || (d.anche || []).some(c)); R.di++;
    if (d.non_lo_sa ? !r.sa : r.sa && c1) R.giuste++; else { if (c1) R.forse++; else if (r.sa) R.sicure++; R.no.push([c1 ? 'forse' : r.sa ? 'sicura' : 'zitta', d.domanda].join(': ')); }
  } }
  return R;
}
(async () => {
  cat = await A.carica(leggi);
  if (modo === 'sigillate') { const R = await voto('domande-viaggio-sigillate.json'); return console.log(`Sigillate: ${R.giuste} giuste, ${R.forse} «forse è questo», ${R.sicure} sbagliate ma sicure, su ${R.di}`); }

  if (modo !== 'tutti') {
    // ——— una domanda per ogni regola, sull'Islanda in auto e sulla Thailandia in treno ———
    const IS = await viaggio('islanda.is-ring-road.2027-07-03.7-11-2-0-3-5'), TH = await viaggio('thailandia.th-andamane-in-treno.2027-01-10.1-12-1-2-2-3'), IT = await viaggio('islanda.is-ring-road.2027-07-03.7-11-2-0-3-5');
    const caso = (T, giorno, domanda, re, sa = true, altro = {}) => { const r = Q.chiedi(T, domanda, { giorno, tappa: giorno == null ? null : 0, sole: () => ({ tramonto: '22:00' }), ...altro }), t = testo(r); prova(domanda, r.sa === sa && re.test(t), [r.sa, r.manca, t.slice(0, 400)]); return r; };
    caso(IS, 2, 'dove si parcheggia?', /^Dynjandi .*parcheggio/); caso(IS, 2, 'quanto costa dynjandi', /^Dynjandi .*Cascata gratuita/); caso(IS, 2, 'quanto dura latrabjarg', /^Scogliere di Látrabjarg .*Circa 2 h 30 min/);
    caso(IS, 2, 'dove dormiamo stanotte', /^Si dorme a Barðaströnd/); caso(IS, 2, 'dove dormiamo domani', /^Si dorme a Varmahlíð/); caso(IS, 2, 'quanto guidiamo oggi', /413 km/); caso(IS, 2, 'che cosa facciamo domani', /Kolugljúfur.*Si dorme a Varmahlíð/);
    caso(IS, 2, 'dove dormiamo stanotte', /^Fattoria Blu .*Via 1/, true, { casa: () => ({ nome: 'Fattoria Blu', indirizzo: 'Via 1' }) }); caso(IS, 2, 'a che ora tramonta il sole', /22:00/); caso(IS, null, 'che cosa facciamo domani', /Giorno 11/);
    caso(IS, 2, 'numero ambulanza', /112/); caso(IS, 2, 'mio figlio sta male', /112/); caso(IS, 2, 'ho perso il passaporto', /^Ambasciata .*698 1223/); caso(IS, 2, 'quanti euro sono 5000 corone', /36,76 €/); caso(TH, 1, '300 baht quanti euro sono', /8,27 €/); caso(TH, 1, 'quanti baht sono 20 euro', /726 ฿/);
    caso(IS, null, 'limite di velocità', /90 sull'asfalto/); caso(IS, null, 'cosa metto in valigia', /Giacca impermeabile/); caso(IS, null, 'quanto costa il viaggio', /al giorno a persona/); caso(IS, null, 'che ore sono in italia', /2 ore più indietro/); caso(IS, 2, 'come si dice grazie', /Takk/); caso(IS, null, 'serve il passaporto?', /Passaporto oppure/);
    caso(TH, 1, 'a che ora parte il treno', /Bangkok .*alle 19:50/); caso(TH, 1, 'come arrivo al wat arun', /Tha Tien/); caso(TH, 1, 'si puo fumare la sigaretta elettronica', /sono vietate/); caso(TH, null, 'devo avere il visto', /^Visto .*30 giorni/); caso(TH, 1, 'come mi vesto al tempio', /Spalle e ginocchia/); caso(TH, 1, "c'è la malaria?", /malaria/); caso(TH, 1, 'si fa il bagno ad ao nang', /Nopparat Thara/);
    // Chi confronta o conta: i chilometri e le ore del viaggio, i letti, il prezzo del carburante. Dove i dati non bastano non è «sicura»
    caso(IS, 2, 'qual è il giorno più faticoso', /si cammina di più\. A piedi: 7,5 km/); caso(IS, 5, 'quale giorno guidiamo di più', /si guida di più\..*413 km/); caso(IS, 2, 'il giorno più tranquillo', /con meno strada/); caso(IS, 2, 'quanto costa la benzina', /Circa \d,\d\d € al litro/); caso(IS, 2, 'dove faccio benzina', /carburante/); caso(IS, 2, 'a che ora fa buio', /22:00/); caso(IS, 2, 'dove vediamo i puffin', /pulcinelle/);
    caso(TH, 2, 'quanti giorni a Ko Lanta', /Ko Lanta: 3 notti, giorni 7, 8 e 9/); for (const d of ['quanti giorni stiamo al mare', 'quando guidiamo di più', 'qual è il giorno più faticoso', 'il giorno più freddo']) prova('Non è sicura: ' + d, !Q.chiedi(TH, d, { giorno: 2, tappa: 0 }).sa, 0);
    // Un posto e non un'ora; com'è di solito e non il piano B; la scelta («meglio», «saltare») che il viaggio non dice non è «sicura»
    caso(IS, 2, 'a che ora fa giorno domani', /22:00|°C|luce/); prova('«Possiamo saltare» non è sicura', !Q.chiedi(IS, 'possiamo saltare Dynjandi?', { giorno: 2, tappa: 0 }).sa, 0); prova('«Col passeggino» non è sicura', !Q.chiedi(TH, 'si può andare col passeggino?', { giorno: 2, tappa: 0 }).sa, 0); caso(TH, 2, 'dove vediamo il tramonto', /tramonto|sole scende/); caso(IS, 2, 'fa freddo a luglio?', /°C/);
    // Chi si è fatto male, si è perso o ha l'auto ferma riceve prima di tutto i numeri, con l'ambulanza in testa dove il primo numero è la polizia
    for (const d of ['mi sono fatto male', 'sono caduta', 'non respira', 'un cane mi ha morso', 'mia figlia ha la febbre alta', 'sto malissimo', 'aiuto', 'abbiamo bucato', 'la macchina non parte', 'ci siamo persi', 'non so dove sono']) { const r = Q.chiedi(IS, d, { giorno: 2, tappa: 0 }); prova('Guaio: ' + d, r.guaio && r.risposte.some(x => x.tel?.[0][0] === '112'), r.risposte); }
    { const r = Q.chiedi(TH, 'mi sono fatto male', { giorno: 1, tappa: 0 }); prova('Prima l\'ambulanza, e un ospedale da cercare', r.risposte[0].tel[0][0] === '1669' && r.cerca?.che === 'ospedale', r); }
    for (const [d, re] of [['la valigia non è arrivata', /bagagli smarriti/], ['hanno cancellato il volo', /compagnia/], ['ho perso la carta di credito', /banca/], ['ho perso il telefono', /android\.com\/find/], ['l\'albergo non trova la prenotazione', /conferma/]]) caso(IS, 2, d, re);
    // Le stesse parole, e non è un guaio
    for (const d of ['cosa succede se mi faccio male', 'quando è caduta la città?', 'aiuto a scegliere cosa vedere', 'si è rotto l\'ombrellone', 'mi ha punto una zanzara', 'la valigia non entra in macchina', 'come si dice aiuto', 'quanto pesa il bagaglio a mano', 'a che ora chiude l\'albergo']) { const r = Q.chiedi(IS, d, { giorno: 2, tappa: 0 }); prova('Non è un guaio: ' + d, !r.guaio, r.risposte); }
    caso(IS, 2, 'quanto manca alla fine?', /^Giorno 3 di 11 .*restano 8 giorni/); caso(IS, 2, 'quanto manca?', /^Dynjandi .*Circa/); caso(IS, 10, 'che giorno è oggi', /ultimo giorno/); caso(IS, 2, 'e adesso?', /Dynjandi/); { const r = Q.chiedi(TH, 'come si arriva in aeroporto?', { giorno: 3, tappa: 0 }); prova('In aeroporto: la corsa dell\'ultimo giorno', r.sa && r.risposte[0].vai.i === TH.days.length - 1, r.risposte); }; prova('Piove', Q.fare('piove') === 'pioggia' && Q.fare('il bus non è passato') === 'ritardo' && !Q.fare('se piove?') && !Q.fare('piove spesso a gennaio?'), Q.fare('piove spesso a gennaio?'));
    // Quello che non c'è si dice, e si può cercare fuori: una parola fissa, mai quelle della persona
    let r = caso(IS, 2, "c'è una farmacia aperta adesso, sono Mario Rossi", /./, false); prova('  fuori si cerca «farmacia», e basta', r.cerca?.che === 'farmacia' && !/Mario/.test(JSON.stringify(r.cerca)), r.cerca);
    caso(IS, 2, 'chi gioca stasera in tv', /^$/, false); caso(IS, 2, "l'albergo ha la palestra?", /.*/, false); caso(IS, 2, 'che presa serve', /europee, a 230 volt/, true); caso(IS, 2, 'a che ora parte il traghetto', /.*/, false); caso(IS, null, '', /^$/, false); caso(IS, 2, '?!', /^$/, false); caso(IS, 10, 'dove dormiamo domani', /.*/, false);
    // Quando la giornata va storta si apre «Siamo in ritardo», quando avanza tempo «Abbiamo tempo»; per tutto il resto no
    const FARE = { ritardo: ['siamo in ritardo', 'siamo già un po\' in ritardo', 'siamo stanchi morti', 'siamo stanche', 'abbiamo perso il treno', 'ho perso l\'autobus', 'cosa posso saltare oggi?', 'che cosa saltiamo?', 'quale tappa conviene togliere', 'non ce la facciamo a fare tutto', 'non ci sta tutto', 'ci siamo svegliati tardi'], tempo: ['abbiamo un\'ora libera', 'abbiamo tempo libero', 'ci avanza tempo', 'ci avanza un po\' di tempo', 'siamo in anticipo', 'abbiamo finito prima'],
      '': ['se perdiamo il treno?', 'il volo è in ritardo', 'domani cosa possiamo saltare?', 'ho perso il passaporto', 'ho perso il portafoglio', 'quanto tempo abbiamo a dynjandi', 'che tempo fa', 'si può saltare la fila?', 'il pullman è in ritardo?', 'c\'è una bella vista?', 'a che ora parte il treno', 'siamo arrivati', 'quando siamo stanchi dove ci fermiamo', 'non ce la fa a camminare mia nonna', 'dove si dorme', 'è un sentiero stancante?'] };
    const male = Object.entries(FARE).flatMap(([k, L]) => L.filter(x => Q.fare(x) !== k).map(x => [x, Q.fare(x)])); prova('Quando si rifà la giornata, e quando no', !male.length, male);
    prova('Lo stesso viaggio, la stessa risposta', testo(Q.chiedi(IS, 'dove si parcheggia?', {})) === testo(Q.chiedi(IT, 'dove si parcheggia?', {})));
    prova('È tra i file che restano sul telefono', /'\.\/domande\.js'/.test(fs.readFileSync(qui('sw-modello.js'), 'utf8').match(/const CORE = .*/)[0]));
    // Una domanda lunghissima non ferma il telefono
    const t0 = Date.now(); Q.chiedi(IS, 'dove si parcheggia '.repeat(60), {}); prova('Una domanda lunghissima', Date.now() - t0 < 1500, Date.now() - t0);
    // ——— le domande scritte da chi non conosceva il codice: non si torna indietro ———
    // domande-viaggio-sigillate-3.json: letta la prima volta, 31 dicembre 2026, 31 giuste e 14 sbagliate ma sicure su 60 (il codice di prima 32 e 12). Poi è servita a correggere: non misura più
    for (const [f, minimo, tetto] of [['domande-viaggio.json', .92, .04], ['domande-viaggio-2.json', .63, .05], ['domande-viaggio-capire.json', .93, .01], ['domande-viaggio-sigillate-3.json', .8, .06]]) { if (!fs.existsSync(qui(f))) continue; const R = await voto(f); console.log(`      ${f}: ${R.giuste} giuste, ${R.forse} «forse è questo», ${R.sicure} sbagliate ma sicure, su ${R.di}`); prova(f + ': giuste', R.giuste >= R.di * minimo, R.no); prova(f + ': la riga giusta si vede', R.giuste + R.forse >= R.di * .77, R.no.filter(x => /^zitta|^sicura/.test(x))); prova(f + ': sbagliate ma sicure', R.sicure <= R.di * tetto, R.no.filter(x => /^sicura/.test(x))); }
  }

  if (modo !== 'gruppi') {
    // ——— ogni posto e ogni notte di ogni viaggio ———
    const NIENTE = ['chi ha vinto la partita ieri', "c'è una palestra aperta la notte", 'a che ora apre la posta', 'quanto costa un tatuaggio', 'posso noleggiare un monopattino', "c'è un cinema", 'dove trovo un parrucchiere', 'come si chiama la figlia del re']; let falsi = 0, chiesti = 0, posti = 0; const altri = [], inventate = new Set(), notti = [];
    for (const [k, d] of cat.destinazioni.entries()) if (k % di === quale - 1) for (const x of JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo', d.id, 'percorsi.json'), 'utf8')).routes.filter(x => !x.retired)) {
      const m = x.months[0], T = await viaggio(`${d.id}.${x.id}.2027-${String(m).padStart(2, '0')}-10.${m}-${x.days.length}-2-1-3-3`).catch(() => null); if (!T) continue; const tutto = JSON.stringify(T).replace(/\\"/g, '"'), ctx = { giorno: 0, tappa: 0 };
      for (const f of NIENTE) { chiesti++; if (Q.chiedi(T, f, ctx).sa) falsi++; }
      T.days.forEach((g, i) => {
        if (g.base) { const r = Q.chiedi(T, 'dove dormiamo il giorno ' + (i + 1), ctx); if (!r.sa || !testo(r).includes(g.base)) notti.push([x.id, i + 1, testo(r).slice(0, 80)]); }
        for (const s of g.stops) if (s.c !== 'volo' && s.c !== 'passaggio') for (const f of ['quanto costa ', 'parlami di ']) { posti++; const r = Q.chiedi(T, (f + s.n).toLowerCase(), ctx); if (r.risposte[0]?.titolo !== s.n) altri.push([x.id, f + s.n, r.risposte[0]?.titolo]); r.risposte.forEach(y => y.righe.forEach(w => { if (!/^A piedi: /.test(w) && !tutto.includes(w)) inventate.add(x.id + ': ' + w); })); }
      });
    }
    prova('Il posto nominato è quello giusto', altri.length <= posti * .01, [altri.length, posti, altri.slice(0, 12)]); prova('Ogni notte è quella giusta', !notti.length, notti.slice(0, 8)); prova('Nessuna riga inventata', !inventate.size, [...inventate].slice(0, 8)); prova('Domande senza risposta: quasi mai una certezza', falsi <= chiesti * .03, [falsi, chiesti]);
  }
  console.log(`${ok}/${n}`); process.exitCode = ok === n ? 0 : 1;
})().catch(e => { console.error(e); process.exit(1); });
