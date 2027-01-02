// I biglietti (biglietti.js): che cosa si tiene, in che ordine, che file entrano, e il messaggio. Il deposito dei file si prova in un browser vero: prova-pagine.js e prova-privacy.js. Uso: node strumenti/prova-biglietti.js
const B = require('../biglietti.js'), TR = require('../trasloco.js');
let ok = 0, n = 0; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 600)); }, uguale = (nome, a, b) => prova(nome, JSON.stringify(a) === JSON.stringify(b), [a, b]);
uguale('Si tiene solo quello che ha la forma giusta', B.pulito({ t: ' Volo  "AZ" ', d: '2027-13-40', h: '25:00', codice: 'X<1>', nota: 'a\r\n\n\n\nb ', per: 'Prenotare i voli', altro: 1, f: [{ id: 'b1', n: 'a.pdf', tipo: 'application/pdf', byte: 'pesante' }] }), { t: 'Volo \'AZ\'', d: '', h: '', codice: 'X 1', nota: 'a\n\nb', per: 'Prenotare i voli', f: [{ id: 'b1', n: 'a.pdf', tipo: 'application/pdf' }] });
const L = [['c', '', ''], ['a', '2027-07-04', '18:30'], ['b', '2027-07-04', '09:05'], ['d', '2027-07-04', ''], ['e', '2027-07-03', '23:00']].map(([id, d, h]) => ({ id, t: id, d, h, codice: '', nota: '', per: id === 'a' ? 'Prenotare: Museo' : '', f: [] }));
uguale('In ordine di giorno e di ora, in fondo quelli senza giorno', B.ordina(L).map(x => x.id).join(''), 'edbac');
uguale('Quelli di un giorno, e quelli di una cosa da prenotare', [B.delGiorno(L, '2027-07-04').map(x => x.id).join(''), B.diQuesto(L, 'Prenotare: Museo').map(x => x.id).join(''), B.diQuesto(L, '').length], ['dba', 'a', 0]);
const byte = (...x) => Uint8Array.from(x.flatMap(y => typeof y === 'string' ? [...y].map(c => c.charCodeAt(0)) : y));
uguale('Un file si riconosce da com\'è fatto, non da come si chiama', [byte('%PDF-1.7 xxx'), byte([0xff, 0xd8, 0xff, 0xe0], 'JFIFxxxx'), byte([0x89], 'PNG', [13, 10, 26, 10], 'xxxx'), byte('RIFF', [1, 2, 3, 10], 'WEBP'), byte([0, 0, 0, 24], 'ftypheic'), byte('<svg xmlns='), byte('<!doctype ht'), byte('PK', [3, 4], 'xxxxxxxx'), byte()].map(B.tipo), ['application/pdf', 'image', 'image', 'image', 'image', '', '', '', '']);
prova('Ogni biglietto ha il suo nome', new Set(Array.from({ length: 50 }, B.nuovo)).size === 50);
uguale('Il messaggio', B.testo({ t: 'Volo', h: '10:05', codice: 'ABC', nota: 'Posto 4' }, 'Ring Road', 'sab 3 luglio'), 'Volo: Ring Road\n\nsab 3 luglio, alle 10:05\nCodice: ABC\nPosto 4');
(async () => {
  const memoria = o => { const M = new Map(Object.entries(o)); return { get length() { return M.size; }, key: i => [...M.keys()][i], getItem: k => M.has(k) ? M.get(k) : null, setItem: (k, v) => M.set(k, v) }; }, id = 'Prova0Prova0Prova0Pro1', k = `trip:${id}:biglietti`;
  const di = memoria({ 'crea-viaggi:viaggi': JSON.stringify([{ id, nome: 'X', v: {} }]), [k]: JSON.stringify({ b1: { id: 'b1', ...B.pulito({ ...L[1], nota: 'a < b\n"c"', f: [{ id: 'f1', n: 'carta.pdf', tipo: 'application/pdf' }] }) } }) }), a = memoria({});
  await TR.metti(await TR.prendi(di), a); uguale('Il trasloco porta le parole dei biglietti (i file no: l\'app dice di aggiungerli di nuovo)', a.getItem(k), di.getItem(k));
  console.log(`${ok} prove su ${n} superate`); process.exitCode = ok === n ? 0 : 1;
})();
