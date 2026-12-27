// I viaggi messi da parte e la scelta con gli amici: i codici, i link (anche tagliati o scritti da altri), i nomi, chi ha scelto cosa. Uso: node strumenti/prova-salvati.js
const fs = require('fs'), path = require('path');
const memoria = new Map(); let piena = false;
global.localStorage = { getItem: k => memoria.has(k) ? memoria.get(k) : null, setItem: (k, v) => { if (piena) throw new Error('piena'); memoria.set(k, v); }, removeItem: k => memoria.delete(k) };
const S = require('../salvati.js');
let ok = 0, n = 0; const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 600)); }, uguale = (nome, a, b) => prova(nome, JSON.stringify(a) === JSON.stringify(b), [a, b]);
const r = { mese: 7, giorni: 11, budget: 2, clima: 0, selvaggio: 3, fatica: 5 }, ISLANDA = 'is-ring-road.7-11-2-0-3-5', CROAZIA = 'hr-laghi-canyon.6-8-1-2-3-3', ALBANIA = 'al-canyon-riviera.9-8-1-2-3-3';

// ——— i codici ———
for (const x of [{ id: 'is-ring-road', r, via: '', s: '' }, { id: 'is-ring-road', r, via: 'da-akureyri', s: '' }, { id: 'is-ring-road', r, via: '', s: 'g3-is-gullfoss' }, { id: 'is-ring-road', r, via: 'x', s: 'g3-is-gullfoss~g10-is-vik' }, { id: 'is-ring-road', r, via: '', s: '', m: 'g1-2~is-costa-sud--g3~g4-11' }, { id: 'is-ring-road', r, via: 'da-akureyri', s: '', m: 'g1~is-costa-sud--da-x--g3-4~g5--no--is-vik--si--is-altro--0930~g6-11' }]) uguale('Un codice si rilegge uguale', S.leggi(S.codice(x)), x);
// I codici di prima, senza i giorni cambiati, restano scritti uguali: i link già mandati valgono
uguale('Un codice senza giorni cambiati è quello di sempre', [S.codice({ id: 'is-ring-road', r }), S.codice({ id: 'is-ring-road', r, via: 'da-akureyri' }), S.codice({ id: 'is-ring-road', r, s: 'g3-a' })], [ISLANDA, ISLANDA + '.da-akureyri', ISLANDA + '..g3-a']);
// Un link scritto apposta non blocca il telefono: la forma dei giorni cambiati si guarda in un attimo, qualunque cosa ci sia scritta
{ const strani = ['g1--g1--g1~'.repeat(27) + '-', 'g1~'.repeat(99) + '!', 'a-'.repeat(149) + '!', 'g1' + '--a'.repeat(99) + '!', 'a'.repeat(299) + '!', 'g1--a--g1--a~'.repeat(23) + '!'], t = process.cpuUsage().user;
  uguale('Un link scritto apposta con giorni strani si scarta', strani.map(x => S.leggi(ISLANDA + '...' + x)), strani.map(() => null)); uguale('e in un attimo', process.cpuUsage().user - t < 200000, true); }
// Tutti i percorsi e le varianti del catalogo stanno in un link
const catalogo = path.join(__dirname, '..', 'catalogo'), tutti = JSON.parse(fs.readFileSync(path.join(catalogo, 'indice.json'), 'utf8')).destinations.flatMap(d => JSON.parse(fs.readFileSync(path.join(catalogo, d, 'percorsi.json'), 'utf8')).routes.flatMap(x => ['', ...(x.variants || []).map(v => v.id)].map(via => S.codice({ id: x.id, r, via }))));
prova('Ogni percorso del catalogo, con ogni aeroporto, ha un codice buono', tutti.length > 70 && tutti.every(S.leggi) && tutti.every(c => !/[^\w.~-]/.test(c) && !c.includes('_')), tutti.filter(c => !S.leggi(c)));
const cattivi = [null, '', 'x', 'is-ring-road', '.7-11-2-0-3-5', 'is-ring-road.13-11-2-0-3-5', 'is-ring-road.0-11-2-0-3-5', 'is-ring-road.7-11-2-0-3', '<img>.7-11-2-0-3-5', 'IS.7-11-2-0-3-5', ISLANDA + '.<b>', ISLANDA + '.a.b', ISLANDA + '.a.g1-x.c', ISLANDA + '...g1-2~', ISLANDA + '...g1-2.g3', ISLANDA + '...<b>', ISLANDA + '...g1' + '~g2'.repeat(120), 'a'.repeat(61) + '.7-11-2-0-3-5', '__proto__.7-11-2-0-3-5'];
prova('Un codice scritto male non passa', cattivi.every(c => S.leggi(c) === null), cattivi.filter(c => S.leggi(c)));

// ——— su questo telefono ———
prova('Si comincia senza niente', !S.lista().length && !S.voti().length && S.nome() === '' && !S.mio('is-ring-road'));
S.metti(ISLANDA, 'Ring Road'); S.metti(CROAZIA, 'Laghi'); S.metti('is-ring-road.8-11-2-0-3-5', 'Ring Road');
uguale('Il più nuovo sta in cima, e lo stesso viaggio con un altro mese resta uno', S.lista().map(x => x.c), [CROAZIA, 'is-ring-road.8-11-2-0-3-5']);
S.togli('hr-laghi-canyon'); uguale('Tolto uno, l\'altro resta', S.lista().map(x => x.c), ['is-ring-road.8-11-2-0-3-5']);
prova('Un codice scritto male non si salva', !S.metti('boh', 'x') && S.lista().length === 1);
for (let i = 0; i < 30; i++) S.metti(`x-${i}.7-11-2-0-3-5`, 'X');
prova(`Al massimo ${S.MAX}: gli altri si rifiutano, e quelli che ci sono si possono ancora cambiare`, S.lista().length === S.MAX && !S.metti(ALBANIA, 'x') && S.metti(ISLANDA, 'Ring Road') && S.mio('is-ring-road').c === ISLANDA);
piena = true; prova('Un telefono che non salva lo dice', !S.togli('is-ring-road') && !S.metti(ISLANDA, 'x') && !S.nome('Anna')); piena = false;
for (const x of ['', '{', '{}', '[null,1,"a",{},{"c":5},{"c":"boh"}]']) { memoria.set('crea-viaggi:da-parte', x); memoria.set('crea-viaggi:voti', x); memoria.set('crea-viaggi:nome', x); prova('Una memoria rovinata non ferma la pagina', !S.lista().length && !S.voti().length && typeof S.nome() === 'string', x); } memoria.clear();

// ——— i nomi ———
uguale('Un nome è una riga corta, senza segni invisibili', [S.riga('  Anna\n Maria\u200b '), S.riga('\u202eanna'), [...S.riga('😀'.repeat(50))].length, S.riga(null)], ['Anna Maria', 'anna', S.LUNGO, '']);
prova('Accenti e maiuscole non fanno due persone', S.chiave(' ZOË') === S.chiave('zoe') && S.chiave('Anna') !== S.chiave('Anna M'));
S.nome(' Zoë '); prova('Il nome si ricorda', S.nome() === 'Zoë');

// ——— i link ———
const L = [ISLANDA, CROAZIA, ALBANIA, 'no-x.7-11-2-0-3-5.da-bergen'];
uguale('Un elenco si rilegge uguale', S.dalLink(S.nelLink(L)), { intero: true, L });
// Una chat può tagliare il link in ogni punto: o non si apre, o si dice che manca qualcosa. Mai un viaggio diverso
const intero = S.nelLink(L), voto = S.votoNelLink({ nome: 'Zoë_(D\'Aquí) 😀', L }), tagli = s => Array.from({ length: s.length }, (_, i) => s.slice(0, i));
prova('Un elenco tagliato si riconosce', tagli(intero).every(s => { const x = S.dalLink(s); return !x || !x.intero && x.L.every(c => L.includes(c)); }), tagli(intero).filter(s => S.dalLink(s)?.intero));
prova('Una risposta tagliata si riconosce', tagli(voto).every(s => { const x = S.votoDalLink(s); return !x || !x.intero && x.L.every(c => L.includes(c)); }), tagli(voto).filter(s => S.votoDalLink(s)?.intero));
for (const nome of ['Anna', 'Zoë_(D\'Aquí) 😀', '_', '100%', 'a_2_b', '<b>x</b>', 'Лев', '1_' + ISLANDA]) for (const X of [L, [ISLANDA], []]) { const s = S.votoNelLink({ nome, L: X }); uguale('Una risposta si rilegge uguale', S.votoDalLink(s), { intero: true, L: X, nome }); prova('  e nel link ci sono solo segni che le chat lasciano stare', /^[\w.~%-]+$/.test(s) && /[a-z]$/.test(s), s); }
prova('Link scritti male: niente', ['', '_', '1', '%_f', '%E0%A4%A_f', ' _f', '%20_f', '_f', 'Anna', 'Anna_'].every(s => !S.votoDalLink(s)) && ['x_y', 'x_y_f', 'x__f'].every(s => { const x = S.votoDalLink(s); return !x.intero && !x.L.length; }) && S.dalLink('') === null);
uguale('Viaggi doppi e finti si lasciano fuori', S.dalLink(`${ISLANDA}_${ISLANDA}_<b>_${CROAZIA}_f`), { intero: false, L: [ISLANDA, CROAZIA] });
prova('Un elenco enorme si ferma', S.dalLink(S.nelLink(Array.from({ length: 99 }, (_, i) => `x-${i}.7-11-2-0-3-5`))).L.length === S.MAX);

// ——— chi ha scelto cosa ———
S.aggiungi({ nome: 'Anna', L: [ISLANDA, CROAZIA] }); S.aggiungi({ nome: 'Marco', L: ['is-ring-road.8-11-2-0-3-5'] }); S.aggiungi({ nome: 'Luca', L: [] });
uguale('Chi ha scelto un viaggio, e per quale mese', S.chi('is-ring-road'), [{ nome: 'Anna', mese: 7 }, { nome: 'Marco', mese: 8 }]);
prova('Il più scelto è uno solo', S.primo() === 'is-ring-road'); S.aggiungi({ nome: 'Li', L: [CROAZIA] }); prova('  a pari non si dice', S.primo() === '', S.primo());
S.aggiungi({ nome: 'ANNA', L: [ALBANIA] }); uguale('Chi risponde di nuovo cambia la sua risposta', [S.voti().length, S.chi('hr-laghi-canyon').map(x => x.nome), S.chi('al-canyon-riviera').map(x => x.nome)], [4, ['Li'], ['ANNA']]);
prova('Una risposta sola non fa "il più scelto"', S.primo([{ nome: 'A', L: [ISLANDA] }]) === '' && S.primo([]) === ''); S.togliVoti(); prova('Le risposte si tolgono', !S.voti().length);

// ——— i messaggi: si leggono anche senza aprire il link, che sta da solo sull'ultima riga ———
const v = (nome, dove) => ({ nome, dove, fatti: '8 giorni, circa 85 € al giorno a persona', quando: 'a luglio' }), U = 'https://esempio/#x', M = [S.testoElenco([v('Ring Road', 'Islanda')], U), S.testoElenco([v('Ring Road', 'Islanda'), v('Laghi', 'Croazia')], U), S.testoVoto('Anna', [v('Ring Road', 'Islanda')], U), S.testoVoto('Anna', [], U)];
prova('Ogni messaggio finisce con il link, da solo', M.every(t => t.endsWith('\n' + U) && !/undefined|null|\n{3}/.test(t)), M);
prova('  uno, più di uno, nessuno', /^Ti piace questo viaggio\?/.test(M[0]) && /^Quale viaggio ti piace\?/.test(M[1]) && M[1].split('•').length === 3 && /^Anna sceglie:/.test(M[2]) && /^Anna: nessuno di questi/.test(M[3]), M);
console.log(`${ok} prove su ${n} superate`); process.exitCode = ok === n ? 0 : 1;
