// «Ascolta» (voce.js): quale voce legge quale frase del catalogo, e come si taglia il testo. Uso: node strumenti/prova-voce.js
const fs = require('fs'), path = require('path'), V = require('../voce.js'); let ok = 0, n = 0;
const prova = (nome, bene, visto) => { n++; bene ? ok++ : console.log('NO    ' + nome + '  -> ' + JSON.stringify(visto)?.slice(0, 700)); }, uguale = (nome, a, b) => prova(nome, JSON.stringify(a) === JSON.stringify(b), [a, b]);
const v = (lang, localService = true, altro = {}) => ({ lang, localService, name: lang, ...altro });

// ——— la voce giusta ———
prova('Una voce in rete non si usa mai', V.scegli([v('it-IT', false)], 'it') === null && V.scegli([v('it-IT', false), v('it-CH')], 'it').lang === 'it-CH');
prova('Prima la regione del posto, poi quella di sempre', V.scegli([v('pt-BR', true, { default: true }), v('pt_PT')], 'pt-PT').lang === 'pt_PT' && V.scegli([v('es-ES'), v('es-MX', true, { default: true })], 'es').lang === 'es-MX' && V.scegli([v('pt-BR')], 'pt-PT').lang === 'pt-BR');
prova('Il norvegese si chiama in due modi, e una lingua che manca è null', V.scegli([v('no-NO')], 'nb').lang === 'no-NO' && V.scegli([v('it-IT')], 'is') === null && V.scegli([], 'it') === null && V.scegli(undefined, 'it') === null && V.scegli([v('it-IT')], '') === null);

// ——— la lingua di una frase ———
uguale('La lingua si capisce dal catalogo', [V.lingua('islandese', 'Takk'), V.lingua('lituano, lettone ed estone', 'Ačiū', 'Grazie (Lituania)'), V.lingua('inglese e māori', 'Kia ora', 'Ciao (māori)'), V.lingua('arabo', 'شكرا'), V.lingua('greco', 'Ευχαριστώ')], ['is', 'lt', 'mi', 'ar', 'el']);
uguale('Se è scritta in altre lettere, o non si sa di chi è, non si legge', [V.lingua('giapponese', 'Arigatō gozaimasu'), V.lingua('arabo e tamazight', 'Shukran'), V.lingua('kirghiso e russo', 'Rahmat'), V.lingua('klingon', 'Qapla'), V.lingua('', 'x'), V.lingua('kirghiso e russo', 'Рахмат')], ['', '', '', '', '', '']);
const mute = {}, dette = {}; for (const d of fs.readdirSync(path.join(__dirname, '../catalogo'))) { let D; try { D = JSON.parse(fs.readFileSync(path.join(__dirname, '../catalogo', d, 'destinazione.json'), 'utf8')); } catch (e) { continue; } for (const [a, b] of D.phrases || []) { const l = V.lingua(D.language, a, b); if (l) dette[l] = (dette[l] || 0) + 1; else mute[D.language] = (mute[D.language] || 0) + 1; if (!V.daDire(a) || /[\/…]/.test(V.daDire(a))) prova('Una frase da dire: ' + a, false, V.daDire(a)); } }
prova('Le frasi del catalogo hanno quasi tutte la loro lingua', Object.keys(dette).length >= 15 && ['is', 'es', 'pt-PT', 'el', 'pl', 'hr'].every(l => dette[l]), { dette, mute });
uguale('Le alternative si dicono con una pausa', [V.daDire('Halló / Hæ'), V.daDire('Gdzie jest…?')], ['Halló, Hæ', 'Gdzie jest?']);

// ——— il testo a pezzi ———
const senza = s => s.replace(/\s+/g, ''), T = []; for (const d of fs.readdirSync(path.join(__dirname, '../catalogo'))) { try { for (const b of JSON.parse(fs.readFileSync(path.join(__dirname, '../catalogo', d, 'blocchi.json'), 'utf8')).blocks) T.push(b.text); } catch (e) { /* non è una meta */ } }
const male = T.filter(t => { const P = V.pezzi(t); return senza(P.join('')) !== senza(t) || P.some(p => !p || p.length > 180); });
prova(`Di ${T.length} testi non si perde una lettera, e nessun pezzo è lungo`, T.length > 300 && !male.length, male[0] && [male[0], V.pezzi(male[0])]);
uguale('Si taglia tra una frase e l\'altra, non dopo un numero o un\'abbreviazione', [V.pezzi('Costa 3.500 corone, ca. 20 euro. Si paga dopo.', 40), V.pezzi(''), V.pezzi('x'.repeat(400)).map(x => x.length)], [['Costa 3.500 corone, ca. 20 euro.', 'Si paga dopo.'], [], [180, 180, 40]]);

// ——— leggere, con una voce finta ———
(async () => {
  const dette2 = [], uno = () => new Promise(r => setTimeout(r, 1)); let viva = null;
  globalThis.SpeechSynthesisUtterance = function (t) { this.text = t; };
  globalThis.speechSynthesis = { getVoices: () => [v('it-IT'), v('is-IS')], cancel() { const u = viva; viva = null; if (u) setTimeout(() => u.onerror?.({ error: 'canceled' })); }, speak(u) { viva = u; dette2.push(u.lang + ' ' + u.text); setTimeout(() => { if (viva === u) { viva = null; u.onend(); } }, 5); } };
  delete require.cache[require.resolve('../voce.js')]; const W = require('../voce.js'), fine = []; const quando = k => fine.push(k);
  W.leggi('a', [['Ciao a tutti.', 'it'], ['Takk', 'is'], ['Merci', 'fr']], { quando }); prova('Mentre legge si sa che cosa', W.chi() === 'a'); await new Promise(r => setTimeout(r, 40));
  uguale('Legge in fila, ognuno con la sua voce; quella che manca si salta', [dette2, fine, W.chi()], [['it-IT Ciao a tutti.', 'is-IS Takk'], ['a'], '']);
  dette2.length = fine.length = 0; W.leggi('b', [['Uno. ' + 'Due tre quattro. '.repeat(20), 'it']], { quando }); await uno(); W.leggi('c', [['Altro', 'it']], { quando }); await new Promise(r => setTimeout(r, 60));
  uguale('Un altro pulsante ferma il primo, e il primo non riparte', [dette2.length, dette2[1], fine, W.chi()], [2, 'it-IT Altro', ['b', 'c'], '']);
  fine.length = 0; W.leggi('d', [['Uno', 'it']], { quando }); W.ferma(); W.ferma(); await new Promise(r => setTimeout(r, 20)); uguale('Fermata si dice una volta', [fine, W.chi()], [['d'], '']);
  console.log(`${ok} prove su ${n} superate`); process.exit(ok === n ? 0 : 1);
})();
