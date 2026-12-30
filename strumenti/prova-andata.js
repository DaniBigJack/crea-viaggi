// «Com'è andata?» e «Qualcosa è cambiato?»: le parole del messaggio per Daniele. Uso: node strumenti/prova-andata.js
const N = require('../andata.js');
let ok = 0, n = 0; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 600)); }, uguale = (nome, a, b) => prova(nome, JSON.stringify(a) === JSON.stringify(b), [a, b]);
const V = { titolo: 'Ring Road', paese: 'Islanda', start: '2027-07-03', dest: 'islanda', route: 'is-ring-road' }, x = o => ({ id: 'is-dynjandi', n: 'Dynjandi', che: [], testo: '', ...o });

uguale('Durante il viaggio: un luogo, che cosa è cambiato, i codici in fondo', N.cambio(V, x({ che: ['prezzo'], testo: ' Adesso  costa\n12 euro ' })),
  'Ciao Daniele! Sono in viaggio con la tua app: «Ring Road» (Islanda, luglio 2027). Qui qualcosa è cambiato:\n\nDynjandi: prezzo diverso. Adesso costa 12 euro\n\nPer ritrovare le righe nell\'app: islanda, is-ring-road, is-dynjandi');
uguale('Dopo: solo le parti che ci sono', N.racconto(V, { si: ['Kirkjufell', 'Dettifoss'], cambi: [x({ che: ['chiuso'] }), x({ id: 'vuoto' })], testo: 'Bello.' }),
  'Ciao Daniele! Ecco com\'è andato il viaggio fatto con la tua app: «Ring Road» (Islanda, luglio 2027).\n\nNe valeva la pena:\n- Kirkjufell\n- Dettifoss\n\nChe cosa era cambiato:\n- Dynjandi: era chiuso\n\nBello.\n\nPer ritrovare le righe nell\'app: islanda, is-ring-road, is-dynjandi');
uguale('Niente di scritto, niente messaggio', [N.racconto(V), N.racconto(V, { cambi: [x()], testo: ' \n ' }), N.cambio(V, x({ testo: '  ' })), N.vuoto(undefined)], ['', '', '', true]);
uguale('«Altro» da solo, con le parole, e insieme ad altro', [N.detto(x({ che: ['altro'] })), N.detto(x({ che: ['altro'], testo: 'Il ponte non c\'è più' })), N.detto(x({ che: ['orari', 'altro'] })), N.detto(x({ che: ['corsa'] }))], ['qualcosa è diverso', 'Il ponte non c\'è più', 'orari diversi', 'la corsa non c\'era']);
uguale('Una scelta che questa versione non conosce non scrive «undefined»', N.detto(x({ che: ['boh'] })), 'qualcosa è diverso');
prova('Senza i dati del percorso il messaggio c\'è lo stesso', !/undefined|null/.test(N.cambio({ titolo: 'A', start: '2027-12-30' }, x({ che: ['prezzo'] })) + N.racconto({ titolo: 'A', start: '2027-01-01' }, { no: ['B'] })), 0);
uguale('Il testo si taglia senza rompere un\'emoji', [[...N.pulito('😀'.repeat(400))].length, encodeURIComponent(N.pulito('a' + '😀'.repeat(400))).includes('%F0')], [300, true]);
// Un viaggio lungo, tutto votato, dieci luoghi cambiati: l'indirizzo di WhatsApp resta di una misura che le app aprono
const lungo = encodeURIComponent(N.racconto(V, { si: Array.from({ length: 40 }, (_, i) => `Un luogo dal nome piuttosto lungo ${i}`), cambi: Array.from({ length: 10 }, (_, i) => x({ id: 'is-luogo-' + i, che: ['prezzo', 'orari'], testo: 'Adesso costa 12 euro e apre alle dieci. '.repeat(3) })), testo: 'a'.repeat(600) })).length;
prova('Il messaggio di un viaggio lungo sta in un link', lungo < 8000, lungo);
console.log(`${ok} prove su ${n} superate`); process.exitCode = ok === n ? 0 : 1;
