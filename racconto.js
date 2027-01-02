// «Raccontaci il viaggio»: una frase scritta con parole proprie ("una settimana a maggio in due, circa 900 euro") diventa le risposte delle sei domande. Solo calcoli: niente pagina, niente rete, niente AI. La frase non si salva e da qui non parte.
// Non tira a indovinare. Quello che non è detto resta aperto; quello che è detto in due modi diversi resta aperto, con le risposte fra cui scegliere; quello che le domande non chiedono si dice. La pagina è verifica.js, il servizio dell'AI servizio/parole/.
// Prove: strumenti/prova-racconto.js. Una frase vera che va storta si aggiunge prima lì.
(function (root) {
  const P = typeof module === 'object' ? require('./parole.js') : root.Parole, A = typeof module === 'object' ? require('./abbina.js') : root.Abbina, LUNGO = 700;   // l'AI ne legge 300 (worker.js): il resto lo legge solo il telefono
  const CHIAVI = ['mese', 'giorni', 'budget', 'clima', 'selvaggio', 'fatica'];
  // Una lettera per una, come in parole.js, più quelle del nord e della Turchia: "Tromsø" si trova scrivendo "tromso"
  const LETTERE = { 'ø': 'o', 'Ø': 'o', 'ł': 'l', 'Ł': 'l', 'ı': 'i', 'æ': 'a', 'Æ': 'a', 'ð': 'd', 'Ð': 'd', 'þ': 't', 'Þ': 't' };
  const piano = s => P.liscio(String(s).replace(/[øØłŁıæÆðÐþÞ]/g, c => LETTERE[c]));
  const re = (s, f = 'g') => new RegExp(s, f), sicura = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // ——— i numeri a parole: "millecinquecento", "venticinque" ———
  const DECINE = { dieci: 10, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, settanta: 70, ottanta: 80, novanta: 90 };
  function parola(w) {
    if (!w) return null; if (P.NUMERI[w]) return P.NUMERI[w]; if (DECINE[w]) return DECINE[w];
    const mila = w.match(/^(.*?)(mila|mille)(.*)$/), cento = !mila && w.match(/^(.*?)cento(.*)$/), resto = (n, r) => { if (!r) return n; const x = parola(r); return x == null ? null : n + x; };
    if (mila) { const k = mila[1] ? parola(mila[1]) : 1; return k == null || (mila[2] === 'mille') === !!mila[1] ? null : resto(k * 1000, mila[3]); }
    if (cento) { const k = cento[1] ? parola(cento[1]) : 1; return k == null || k > 9 ? null : resto(k * 100, cento[2]); }
    for (const [d, n] of Object.entries(DECINE)) if (n > 10 && w.startsWith(d.slice(0, -1))) { const u = P.NUMERI[w.slice(d.length)] || P.NUMERI[w.slice(d.length - 1)]; if (u && u < 10) return n + u; }
    return null;
  }
  const numero = s => /^\d/.test(s) ? Number(s.replace(/[.' ](?=\d{3}\b)/g, '').replace(',', '.')) : parola(s);

  // ——— i posti ———
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  // I posti più chiesti che il catalogo può non avere: il Paese, poi quello che ci sta dentro. Serve solo a dire "non c'è ancora", o "in Grecia abbiamo Creta": che cosa c'è davvero lo dice sempre il catalogo, che si guarda prima
  const MONDO = `Italia|Sardegna|Sicilia|Toscana|Puglia|Salento|Calabria|Campania|Basilicata|Umbria|Liguria|Cinque Terre|Dolomiti|Trentino|Alto Adige|Valle d'Aosta|Veneto|Friuli|Lombardia|Piemonte|Abruzzo|Molise|Emilia Romagna|Costiera Amalfitana|Capri|Ischia|Elba|Pantelleria|Lampedusa|Eolie|Egadi|Matera|Venezia|Roma|Firenze|Napoli|Milano|Torino|Bologna|Genova|Verona|Siena|Pisa|Palermo|Catania|Siracusa|Cagliari|Lago di Garda|Gargano|Cilento
Francia|Parigi|Provenza|Corsica|Normandia|Bretagna|Costa Azzurra|Nizza|Marsiglia|Lione|Alsazia|Camargue|Disneyland
Spagna|Barcellona|Madrid|Andalusia|Siviglia|Granada|Valencia|Malaga|Maiorca|Minorca|Ibiza|Formentera|Baleari|Galizia|Paesi Baschi|Bilbao|Cammino di Santiago|Fuerteventura|Lanzarote|Gran Canaria
Portogallo|Lisbona|Porto|Algarve|Madera
Grecia|Atene|Santorini|Mykonos|Corfù|Rodi|Zante|Cefalonia|Naxos|Paros|Milos|Peloponneso|Salonicco|Cicladi|Karpathos|Elafonissi|Balos|Gole di Samaria
Albania|Saranda|Ksamil|Theth|Valbona
Turchia|Istanbul|Cappadocia|Efeso|Pamukkale|Bodrum
Croazia|Dubrovnik|Spalato|Istria|Zara|Hvar|Dalmazia
Slovenia|Lubiana
Bosnia|Sarajevo|Mostar
Montenegro|Cattaro
Serbia|Belgrado
Macedonia
Kosovo
Bulgaria
Ungheria|Budapest
Austria|Vienna|Salisburgo|Tirolo|Innsbruck
Germania|Berlino|Monaco di Baviera|Baviera|Foresta Nera|Amburgo|Colonia|Dresda
Svizzera|Zurigo|Ginevra|Lucerna
Belgio|Bruxelles|Bruges
Olanda|Paesi Bassi|Amsterdam|Rotterdam
Lussemburgo
Repubblica Ceca|Praga
Slovacchia|Bratislava
Polonia|Varsavia|Danzica|Breslavia|Auschwitz
Romania|Maramures|Bucovina
Moldavia
Ucraina
Russia|Mosca|San Pietroburgo
Estonia|Tallinn
Lettonia|Riga
Lituania|Vilnius
Finlandia
Svezia|Stoccolma
Danimarca|Copenaghen|Isole Faroe|Groenlandia
Norvegia|Oslo|Svalbard|Capo Nord|Trolltunga
Islanda|Snaefellsnes|Fiordi occidentali
Irlanda|Dublino
Regno Unito|Gran Bretagna|Inghilterra|Londra|Scozia|Edimburgo|Galles|Cornovaglia
Malta
Cipro
Georgia|Kazbegi|Svaneti|Mestia
Armenia
Azerbaigian
Marocco|Fes|Casablanca|Chefchaouen|Tangeri
Tunisia|Djerba
Algeria
Egitto|Cairo|Sharm el Sheikh|Marsa Alam|Hurghada|Mar Rosso|Abu Simbel|Piramidi di Giza|Piramidi d'Egitto
Giordania|Petra
Israele|Gerusalemme
Libano
Oman
Emirati Arabi|Dubai|Abu Dhabi
Qatar
Arabia Saudita
Iran
Uzbekistan|Samarcanda
India|Rajasthan|Kerala|Ladakh
Nepal|Everest|Annapurna|Chitwan
Bhutan
Sri Lanka|Mirissa
Maldive
Thailandia|Phuket|Koh Samui|Koh Lanta|Koh Phi Phi
Vietnam|Hanoi|Ha Long|Halong|Sapa|Saigon|Ho Chi Minh|Hoi An|Hue
Cambogia|Angkor
Laos
Birmania|Myanmar
Malesia|Borneo
Singapore
Indonesia|Bali|Giava|Lombok
Filippine
Cina|Pechino|Shanghai|Tibet|Hong Kong
Taiwan
Mongolia
Corea
Giappone|Tokyo|Hokkaido|Okinawa|Hiroshima|Monte Fuji
Australia|Sydney|Melbourne
Nuova Zelanda|Auckland
Polinesia|Tahiti|Bora Bora
Figi
Stati Uniti|USA|New York|California|Florida|Miami|Los Angeles|San Francisco|Las Vegas|Hawaii|Alaska|Boston|Chicago|Grand Canyon|Yellowstone|New Orleans|Texas
Canada|Toronto|Vancouver|Montreal|Quebec
Messico|Città del Messico|Oaxaca|Chiapas|Baja California|Palenque
Guatemala
Belize
Nicaragua
Panama
Cuba|Avana
Repubblica Dominicana|Santo Domingo
Giamaica
Colombia
Ecuador|Galapagos
Perù|Machu Picchu|Cusco
Bolivia
Cile|Atacama|Isola di Pasqua|Torres del Paine
Argentina|Buenos Aires|Patagonia
Brasile|Rio de Janeiro|Amazzonia
Uruguay
Venezuela
Kenya|Masai Mara
Tanzania|Zanzibar|Serengeti|Kilimangiaro
Uganda
Etiopia
Madagascar
Mauritius
Seychelles
Sudafrica|Città del Capo
Namibia
Botswana
Senegal
Capo Verde`.split('\n').map(r => r.split('|'));
  // Zone larghe: nessuna domanda le chiede, e il catalogo si sfoglia da «Tutte le mete»
  const ZONE = /\b(?:nord|sud|est|centro)[ -]?(?:europa|america|est asiatico)|\b(?:europa|asia|africa|america|oceania)(?: (?:del (?:nord|sud)|dell'est|centrale|orientale))?\b|\b(?:paesi dell'est|est europeo|scandinavia|caraibi|mediterraneo|balcani|paesi (?:nordici|baltici)|medio oriente|estremo oriente|tropici)\b/g;
  // Sono anche parole comuni, o nomi di persona: contano solo con la maiuscola
  const MAIUSCOLE = new Set('porto riga mosca colonia lione rodi elba zara petra pico faial nelson hella reine nara vik flam loen odda mertola usa kas hue'.split(' '));
  const GENERICHE = new Set('costa isola valle nord sud est ovest centro nuova monti lago laghi terra mare grande'.split(' '));
  const paesi = D => String(D.dest.country || '').split(/,|\/| ed? /).map(s => s.trim()).filter(Boolean);
  // I nomi che si riconoscono: { n: il nome liscio, che: 'meta' o 'fuori', id o paese, largo: è solo il nome del Paese }. I più lunghi per primi: "Costa Rica" prima di "costa"
  const memoria = new WeakMap();
  function nomi(cat) {
    if (memoria.has(cat)) return memoria.get(cat);
    const L = new Map(), metti = (nome, x) => { const n = piano(nome).trim(); if (n.length < 3) return; const y = L.get(n); if (!y) L.set(n, { n, nome, ids: [], ...x }); else if (y.che === 'meta' && x.che === 'meta') { y.largo &&= x.largo; } const z = L.get(n); if (x.id && !z.ids.includes(x.id)) z.ids.push(x.id); };
    for (const D of cat.destinazioni) {
      for (const p of paesi(D)) metti(p, { che: 'meta', id: D.id, largo: true });
      for (const p of D.dest.name.split(/[:,()]| e | del(?:la)? | dei /)) { const s = p.trim().replace(/^(?:(?:la|il|lo|i|le) |l')/i, ''); if (/^\p{Lu}/u.test(s) && !GENERICHE.has(piano(s).split(' ')[0])) { metti(s, { che: 'meta', id: D.id, largo: paesi(D).some(x => piano(x) === piano(s)) }); for (const w of s.split(' ')) if (/^\p{Lu}/u.test(w) && w.length > 4) metti(w, { che: 'meta', id: D.id, largo: paesi(D).some(x => piano(x) === piano(w)) }); } }
      for (const p of A.altriNomi(D.id)) metti(p, { che: 'meta', id: D.id });
      for (const t of D.dest.towns || []) for (const p of t.split(/[,()/]| e /)) if (p.trim().length > 3) metti(p.trim(), { che: 'meta', id: D.id });
    }
    for (const [paese, ...posti] of MONDO) for (const nome of [paese, ...posti]) metti(nome, { che: 'fuori', paese });
    const fatto = [...L.values()].sort((a, b) => b.n.length - a.n.length); memoria.set(cat, fatto); return fatto;
  }

  // ——— gli errori di battitura ———
  const VERE = new Set('marco mario maria carlo carla romeo giorno giornata giornate giungo aprire aprirle aprirsi gennaro angosto romana romani romano greca greco franca titolo persona bambino bambina bambine coppie settimanale marchi corsia vienne'.split(' ')), BERSAGLI = [...MESI, 'settimana', 'settimane', 'giorni', 'persone', 'bambini', 'budget', 'primavera', 'autunno', 'inverno', 'macchina', 'economico', 'coppia'];
  const stretta = w => w.replace(/(.)\1+/g, '$1');
  // Una lettera in più, in meno, diversa, o due scambiate
  function vicine(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
    const c = a.slice(i), d = b.slice(i); return c.slice(1) === d.slice(1) || c.slice(1) === d || c === d.slice(1) || c.length > 1 && c[0] === d[1] && c[1] === d[0] && c.slice(2) === d.slice(2);
  }
  function giusta(w, posti) {
    if (w.length < 5 || VERE.has(w) || BERSAGLI.includes(w) || posti.has(w)) return w;
    const s = stretta(w), va = b => b[0] === w[0] && (s === stretta(b) || stretta(b).length > 5 && vicine(s, stretta(b)));
    return BERSAGLI.find(va) || [...posti].find(b => b.length > 5 && b[0] === w[0] && (s === stretta(b) || b.length > 6 && w.length > 5 && vicine(s, stretta(b)))) || w;
  }
  // Come si scrive di fretta: "nn", "x 5 giorni", "a sett" è settembre, "2 sett" sono settimane, "il 3 sett" di nuovo settembre. "mar" no: è anche il Mar Rosso
  const FRETTA = { nn: 'non', cmq: 'comunque', gg: 'giorni', inn: 'in', nun: 'non', semo: 'siamo', semu: 'siamo' }, MESE_CORTO = { gen: 0, feb: 1, apr: 3, mag: 4, giu: 5, lug: 6, ago: 7, set: 8, sett: 8, ott: 9, nov: 10, dic: 11 };
  function intera(w, prima, dopo) {
    if (Object.hasOwn(FRETTA, w)) return FRETTA[w]; if (w === 'x') return /(?:^|[^\d\s])\s*$/.test(prima) && /^\s+[a-z\d]/.test(dopo) ? 'per' : w;
    if (w === 'mar' && /\b(?:gen|feb|gennaio|febbraio)\s*(?:a|e|o|-|\/)\s*$/.test(prima)) return 'marzo';
    if (!Object.hasOwn(MESE_CORTO, w)) return w;
    if (w === 'sett' && /(?:^|[^\da-z])(?:[1-4]|una?|due|tre|quattro)\s*$/.test(prima) && !/\b(?:il|dal|al|del|entro il|partenza|ritorno)\s+\d\s*$|[-\u2013/]\s*\d\s*$/.test(prima)) return /(?:^|[^\da-z])(?:1|una?)\s*$/.test(prima) ? 'settimana' : 'settimane';
    return /(?:^|[,.;:(]\s*|\b(?:a|ad|in|di|per|fine|inizio|meta|tra|fra|da|e|o)\s+|\d\s*)$/.test(prima) ? MESI[MESE_CORTO[w]] : w;
  }
  const NESSUN_POSTO = new Set();
  // Il testo liscio e corretto, con la strada per tornare alle parole com'erano scritte
  function pulisci(vero, posti) {
    let t = ''; const da = [];
    const tutto = piano(vero); for (const m of tutto.matchAll(/[a-z]+|[^a-z]+/g)) { if (/^'(?![a-z])/.test(m[0]) && /(?:^|[^a-z])(?:e|piu|perche|gia|citta|cosi|puo|pero|ne|si|meta|sara|finche|eta|qualita|comodita)$/.test(t)) { for (let i = 1; i < m[0].length; i++) { t += m[0][i]; da.push(m.index + i); } continue; } const corta = /^[a-z]/.test(m[0]) ? intera(m[0], tutto.slice(0, m.index), tutto.slice(m.index + m[0].length)) : m[0], w = corta !== m[0] || !/^[a-z]/.test(m[0]) ? corta : giusta(m[0], /\p{Lu}/u.test(vero[m.index]) || /(?:^|[^a-z])(?:a|ad|in|per|di|da|la|le|il|l'|alle|alla|verso|tra|fra|e|o|dell[ae]|nell[ae]|sull[ae]|vedere|visitare)\s*$/.test(tutto.slice(0, m.index)) || !tutto.slice(0, m.index).trim() ? posti : NESSUN_POSTO); for (let i = 0; i < w.length; i++) { t += w[i]; da.push(m.index + (i === w.length - 1 ? m[0].length - 1 : Math.min(i, m[0].length - 1))); } }
    // «Vorrei sapere se a febbraio si può…»: è un modo gentile di chiedere, non una condizione. «se» perde il suo significato, e le lettere restano tante quante erano
    t = t.replace(/\b((?:saper|chied|capir|domand)[a-z]*) se\b/g, '$1 xx');
    return { t, da };
  }

  // ——— i soldi ———
  // Il budget delle domande è a persona, al giorno e senza volo. soldi: { eur: [da, a], per: 'testa', 'tutti' o '', giorno, notte, volo: 'dentro', 'fuori' o '' }
  // Restituisce { v } se il conto dà una risposta sola, altrimenti { conti: [{ come, giorno, v }], manca }: la pagina li fa vedere e chiede. "900 euro in due": a testa o in tutto?
  function conto(s, giorni, persone, R) {
    const [b1, b2] = R.budget_day_eur, fascia = n => n <= b1 ? 0 : n <= b2 ? 1 : 2;
    if (s.notte) return { conti: [], manca: 'notte' }; if (s.volo === 'dentro') return { conti: [], manca: 'volo' }; if (!s.giorno && !giorni) return { conti: [], manca: 'giorni' };
    const come = s.per ? [s.per] : persone === 1 || s.giorno && !persone ? ['testa'] : persone ? ['testa', 'tutti'] : ['testa', '?'], conti = [];
    for (const c of come) { if (c === '?' || c === 'tutti' && !persone) continue; const a = s.eur.map(e => e / (s.giorno ? 1 : giorni) / (c === 'tutti' ? persone : 1)); conti.push({ come: c, giorno: a.map(Math.round), v: [...new Set(a.map(fascia))] }); }
    const v = [...new Set(conti.flatMap(x => x.v))];
    // Non si sa in quanti: se già a testa è basso, diviso fra più persone resta basso
    if (v.length === 1 && (!come.includes('?') && !(s.per === 'tutti' && !persone) || v[0] === 0)) return { v: v[0], conti };
    return { conti, manca: come.includes('?') || s.per === 'tutti' && !persone ? 'persone' : '' };
  }

  // ——— quello che c'è intorno ———
  // Una parola trovata non è ancora una risposta: "il caldo" può essere quello che si cerca, quello che si rifiuta ("il caldo mi fa male"), quello di casa ("abito in Sicilia"), di un altro viaggio, di uno solo ("a mio marito piace"), una condizione ("se fa caldo").
  // Regole generali, che valgono per tutte le domande. Nel dubbio la risposta resta aperta: una sbagliata e sicura non la rivede nessuno. Prove: strumenti/prova-contrari.js
  const STACCO = /[;:!?\n()]|[.,](?!\d)|\b(?:ma|pero|anzi|mentre|quindi|percio|stavolta|questa volta|quest'anno|adesso|ora|poi|basta che|purche|solo(?= (?:citta|mare|montagn\w+|natura|spiagg\w+|muse[oi]|relax)\b)|perche|siccome|visto che|dato che|anche se|se no|senno|altrimenti|invece(?! d)|(?:vorrei|vorremmo|preferirei|preferiremmo)|e (?=(?:io|noi|a me|a noi|vorr\w+|vogl\w+|cerc\w+|mi|ci|abbiamo|ho|siamo|sono|part\w+|prefer\w+|quest\w*|stavolta|ora|adesso|poi|quindi|niente|non|senza|magari|possibilmente|soprattutto|per)\b)|(?=(?:non|nn) (?:(?:ci|mi|gli|le) )?(?:piac|sopport|regg|toller|am[oi]|vogl|vorr|interess)\w* (?:il|lo|la|l'|i|gli|le|un|una|cammin\w+|guid\w+|spend\w+)\b)|(?=(?:non|nn) (?:siamo|sono|badiamo|bado|abbiamo|ho) (?!d'accordo|convint|sicur|a (?:favore|nostro)|(?:il |un )?(?:nostr|mi[ao]|problem))[a-z]+)|(?=(?:amiamo|adoriamo|cerchiamo|vogliamo|preferiamo) (?!che\b|solo\b|anche\b|ma\b)[a-z])|(?=siamo (?:stanch|una coppia|in (?:\d|due|tre|quattro|cinque|sei|sette|otto)\b))|(?=(?:niente|nessun\w*) (?!ferie|giorn|vacanz|viagg|male|di (?:che|piu)|da )[a-z]{3,})|(?=(?:ci|mi) (?:piac|interess|attir)\w+ (?:il|lo|la|l'|i|gli|le|un|una)\b))\b/g;
  const PERSONE_VICINE = "(?:mogli\\w*|marit\\w+|fidanzat\\w+|compagn\\w+|ragazz\\w+|partner|amic\\w+|sorell\\w+|fratell\\w+|madre|mamma|padre|papa|babbo|figli\\w*|nonn\\w+|cugin\\w+|zi[aoie]|suocer\\w+|cognat\\w+|nipot\\w+|bambin\\w+|bimb\\w+|genitor\\w+|gemell\\w+|capo|colleg\\w+)";
  const UN_ALTRO = re(`\\b(?:mi[ao]|mie[i]?|nostr[aoei]|su[aoei]+|l[aeo]|il|i|lui|lei|un|un'|una|qualcuno)(?: (?:altr\\w+|${PERSONE_VICINE}))?(?: [a-z]+)? (?:non )?(?:vuole|vorrebbe|vogliono|vorrebbero|piace|piacciono|piacerebbe|ama|amano|adora|adorano|preferisce|preferiscono|preferirebbe|sogna|sognano|cerca|pretende|insiste)\\b`, '');
  const DICONO = /\b(?:dice|dicono|dicevano|diceva|sostiene|(?:consigli)(?:a|ano)|secondo (?:mi[ao]|lui|lei|l[ao]|il|i|alcuni|tutti))\b/;
  const ANCHE_IO = /^[\s,]*(?:e )?(?:anch'io|(?:io|noi|a me|a noi) (?:pure|anche|idem|uguale)|(?:anche|pure) (?:io|noi|a me|a noi)|idem)\b/;
  const IO_NO = re(`^[\\s,.;]*(?:(?:ma|pero|e|invece) )?(?:(?:(?:a|ai|al|alla) )?(?:io|noi|me|lei|lui|loro|gli altri|agli altri|i miei|(?:(?:i|il|la|le|gli|l') ?)?(?:(?:mi[aeo]i?|nostr[aoei]) )?${PERSONE_VICINE})|stavolta|questa volta|quest'anno|adesso|ora)(?: (?:invece|proprio|pero))? (?:no|per niente|di no|mica|non (?:tanto|molto|troppo|sono d'accordo|siamo d'accordo|la penso|la pensiamo)|(?:l[oaie]|li) (?:soffr|odi|detest|patisc|regg\\w+ (?:poco|male)|sopport\\w+ (?:poco|male))\\w*|(?:non |nn )(?:l[oaie]|li) (?:regg|sopport|toller|am|vuol|vogl)\\w*)\\b`, ''), DOMANDA_NO = /^\s*\?+\s*(?:mai|no|per carita|anche no|nemmeno|neanche|macche|non|ma va|figuriamoci)\b/, EVITA = /^[\s,.;:]*(?:(?:da |quindi |percio )?(?:evit)(?:iamo|erei|are|ate|o)\w*|lasciamo\w* perdere|(?:lo |la |li |le )?(?:salt|esclud)\w+)/, NON_SI_PUO = /^[\s,.;]*(?:ma|pero|solo che|peccato che) (?:poi |purtroppo |quest'anno )?(?:(?:ne|me ne|ce ne) (?:ho|abbiamo|danno)|non (?:trov|poss|riusc|riesc|ho|abbiamo|ci dann|mi dann|si puo|se ne fa|va bene|ci sta)|e (?:troppo|impossibile))\w*/, IO_ANCORA_SI = /^[\s,.;]*(?:(?:ma|pero|e|mentre) )?(?:io|noi|a me|a noi)(?: invece)? si\b/, IO_SI = /^[\s,.;]*(?:(?:ma|pero|e) )?(?:(?:io|noi|a me|lei|lui)(?: invece)? si\b|guid\w+ (?:io|lui|lei|mi[ao])\b)/;
  const VUOTO = "(?: (?!(?:si|che|dove|quando|e|con|senza|o|ma|non|nn|mai|nemmeno|neanche)\\b)[a-z']+)";   // una parola qualunque in mezzo, che non comincia un altro discorso
  const RIFIUTO_PRIMA = /\b(?:peggior\w*|stuf\w+|stanc[oaie]|stanchissim\w+|abbastanza d\w*|basta (?:con|col|coi|di)|tranne|eccetto|fuorche|esclus[oaie]|salvo|piene? d\w*|scapp\w+|fugg\w+|via dal\w*|lontan\w+ d\w*|paura|terrore|fobia|allergic\w+|invece d\w*|anziche|piuttosto (?:che|di|del\w*)|al posto d\w*|piu che|a parte|evit\w+|(?:mor|crep|schiatt|scoppi)\w+ d\w*|patisc\w+|patiamo|patit\w+|soffr\w+|(?:odi)(?:o|a|amo|ano)|detest\w+|(?:tem)(?:o|iamo|e|ono)|rinunci\w+|dopo (?:tant\w+|ann\w+|mesi|una vita)|mai (?:piu|nella vita)|tropp[oaie]|men[oa]|nessuna voglia d\w*)(?: [a-z']+){0,3} ?$/;
  const PARAGONE = /\b(?:meglio|piu|piuttosto) (?:[a-z']+ ){1,4}che (?:[a-z']+ ){0,2}$|\b(?:meglio|piu (?:bello|bella)) (?:il |la |l'|i |le |un |una )[a-z]+ (?:del |della |dei |delle |di |dell')(?:[a-z]+ )?$|\bpreferi\w+ (?:di gran lunga )?(?:il |la |l'|i |le )[a-z]+ (?:al |alla |ai |alle |all')$/;
  const RIFIUTO_DOPO = re(`^${VUOTO}{0,4}? (?:(?:mi|ci|gli|le|vi|li|lo|la) (?:annoi|stanc|stuf|uccid|ammazz|distrugg|pes[ao]|spavent|deprim|stress|innervos|disturb|(?:fa|fanno) (?:male|paura|schifo|senso|venire)|(?:da|danno) (?:fastidio|noia))\\w*|(?:fa|fanno) (?:male|malissimo|paura|schifo)|anche no\\b|no\\b(?! (?:problem|resort|hotel|alberg|villagg|crocier|ostell|camper|tend|aere|gruppi|tour))|basta\\b|(?:e|sono) (?:troppo|esclus|vietat|fuori discussione)\\w*|(?:l'(?:ho|abbiamo) gia|ce l'(?:ho|abbiamo))|ne (?:ho|abbiamo) (?:abbastanza|basta|fin|pien)\\w*|(?:mi|ci) sciol\\w+|(?:mi sento|sto|sta|stiamo|stanno) male|sveng\\w+|muoi\\w+|non (?:fa per|fanno per|(?:mi|ci|gli|le) (?:piac|va\\b|vanno|interess|attir|ispir|entusiasm)|(?:l[oiae]|ne) (?:regg|sopport|vogl|vorr)|(?:sopport|regg|toller))|(?:l[oaie]|li) (?:lasc|salt|evit|esclud)\\w+)`, '');
  const NON_PRIMA = /\b(?:non|nn|mai|nemmeno|neanche|neppure|nessun\w*|ne|niente|no|mica)\b(?!(?: vedo| vediamo) l'ora| solo\b| importa (?:dove|quando|come)| so (?:dove|quando|ancora)| sappiamo (?:dove|quando|ancora)| di meglio)/g, NON_DOPO = re(`^${VUOTO}{0,2} (?:non (?!(?:tropp|esager|solo)\\w*)|quando (?:muo|sar|torn|and))`, '');
  // Un fatto, non un desiderio: "prendiamo freddo tutto l'inverno in cantiere", "col caldo mi si gonfiano le gambe". Il clima è una risposta se si dice che lo si vuole, o se il pezzo dice quasi solo quello
  const CERCA = /\b(?:vogl\w+|vorr\w+|volev\w+|cerc\w+|piac\w+|am(?:o|iamo)|ador\w+|sogn\w+|prefer\w+|serv\w+|bisogno|desider\w+|mi va|ci va|and(?:are|iamo|rei|remmo)|part\w+|(?:port)(?:a|ate|ami|atemi|ateci)\w*|post[oi]|clim\w+|paes[ei]|met[ae]|dove|mare|spiagg\w*|sole|viagg\w+|vacanz\w+|giorn\w+|settiman\w+|temperatur\w+|basta che|purche|meglio|magari|possibil\w*|ideal\w+|perfett\w+|benissimo|bene|manca|stare|spero|speriamo|sper\w+)\b/, VERBO = /\b(?:[a-z]{3,}iamo|mi|ci|si|ho|ha|hanno|fa|fanno|viene|vengono|[a-z]{4,}ono)\b|^ ?(?:io |noi )?[a-z]{4,}o (?:il|lo|la|i|gli|le|l'|al|alla|tutt[oaie])\b/,
    // Chi vuole qualcosa lo dice con questi verbi. Con un altro verbo ("mi hanno consigliato un posto freddo", "tremo al pensiero della neve") il pezzo racconta un fatto, e la parola da sola non basta: gli altri modi di dire no sono infiniti, non si possono elencare
    VOLERE = /\b(?:dove (?:si |ci |mi )?(?:(?:sti)(?:a|ano|amo)|(?:facci)(?:a|ano)|(?:poss)(?:a|ano|iamo))|vogl\w+|vorr\w+|volev\w+|volendo|cerc\w+|piac\w+|am(?:o|iamo)|ador\w+|sogn\w+|prefer\w+|serv\w+|bisogno|desider\w+|mi va|ci va|and(?:are|iamo|rei|remmo)|part\w+|(?:port)(?:a|ate|ami|atemi|ateci)\w*|basta che|purche|meglio|magari|ideal\w+|perfett\w+|manca|sper\w+|pens\w+|punt\w+|opt\w+|scegli\w+|interess\w+|attir\w+|affascin\w+)\b/, IN_VIAGGIO = /\b(?:giorn\w+|settiman\w+|nott[ei]|viagg\w+|vacanz\w+|ferie|liber[oaie]|via|salto|giro|gita|decis\w+|scelt\w+|prenot\w+|volo|aereo|weekend|ponte|dove|post[oi]|si sta)\b/,
    CATTIVO = /\b(?:(?:in (?:(?:tele)(?:vision)?|tv|cartolin|fotografi))|incub|trem[oa]\b|orror|schif|nervos|angosc|noios|insopport|infern|tortur|terribil|pessim|bruttissim|odios|sconsigli|non (?:sono|siamo) (?:convint|sicur))\w*/, COL = /\b(?:col|con|con (?:il|questo|tutto questo)|per(?: il)?|dal|colpa del|causa|via del|quel|questo|sto) ?$/;
  // "Il lusso mi mette a disagio", "la neve la vedo già dalla finestra": se dopo la parola comincia un commento, è una risposta solo se il commento è buono ("il caldo mi piace", "la comodità è fondamentale")
  const COMMENTA = /^ (?:e|sono|sarebbe|mi|ci|gli|le|la|lo|li|ne|si|costa|costano|esiste|esistono) /, BUONO = /^ (?:(?:mi|ci|gli|le) (?:piac|serv|manc|vanno? bene|(?:fa)(?:nno|rebbe)? bene|attir|ispir|rilass|calma|tenta|incurios|affascin|bast)|(?:e|sono|sarebbe) (?:quell|cio|il mio|la mia|il nostro|la nostra|fondamental|important|necessari|obbligatori|d'obbligo|la priorit|una priorit|l'ideale|ideal|perfett|il massimo|il top|ok|gradit|benvenut|indispensabil|essenzial|bell|un must|prima di tutto)|(?:la|lo|li|le|ne) (?:vogl|vorr|cerc|ador|am[oi]|prefer|desider|sogn))/;
  const SE = /\b(?:se|qualora|metti che|metti caso|mettiamo che|casomai|a meno che|nel caso|dipende)\b(?! (?:possibile|si puo|si riesce|si potesse|riusc\w+|potess\w+|poss\w+|fosse possibile|no\b|mai\b|ne\b|stess[aoie]\b))/;
  const CASA = /\b(?:(?:viv)(?:o|iamo)|abit(?:o|iamo)|sto a|stiamo a|risied\w+|sono (?:nat|cresciut)\w+|siamo (?:nat|cresciut)\w+|(?:qui|qua|da noi|a casa(?: nostra| mia)?|dalle mie parti) (?:fa|c'e|e|si|abbiamo|ho)|(?:il caldo|il freddo|la neve|il mare|la montagna) (?:di|a) casa)\b/;
  const TRASPORTO = /\b(?:aeroport\w*|vol[oi]|aere[oi]|orar\w+|tren[oi]|scarp\w+|poltron\w+|sedil\w+)\b/;
  const FIGURATO = [/\b(?:accoglien\w+|person\w+|gente|cuore|atmosfer\w+|color\w+|ton[oi]|rapport\w*|abbracc\w+|parol\w+|aeroport\w*|vol[oi]|poltron\w+|orar\w+|scarp\w+|cuscin\w*|sedil\w+|post[oi] auto|past[oi]|cib[oi]|cen[ae]) (?:piu |molto |un po' )?$/, /^ (?:uman\w+|abbracc\w+|accoglien\w+|da (?:raggiunger|prender|arrivar)\w+|(?:in|sull'|sul) ?(?:aereo|volo|macchina|treno))\b/];
  // Mesi e giorni che parlano d'altro: un compleanno, gli esami, le ferie che non ci sono, il preavviso
  // "Un collega mi racconta delle sue notti in tenda", "mi fanno ridere quelli che…": è il viaggio di un altro, all'AI non si chiede
  const RACCONTANO = /\b(?:mi|ci) (?:ha |hanno )?(?:raccont)(?:a|ano|ato|ava|avano)\b|\b(?:mi|ci) (?:fa|fanno) (?:ridere|sorridere|pena) (?:quell|chi\b|la gente)/;
  const CHI = re(`^(?:e |con )?(?:(?:(?:il |la |i |le )?(?:mi[ao]|miei|mie|nostr[oaie]) )?(?:${PERSONE_VICINE})|lui|lei|loro)$`, '');
  // Le zone del mondo che si possono chiedere, con i Paesi del catalogo. Un Paese nuovo va messo qui: se manca lo dice prova-racconto.js. L'America da sola no: di solito sono gli Stati Uniti, che non ci sono
  const NEL_MONDO = Object.fromEntries(Object.entries({
    'Europa': 'Albania Croazia Islanda Norvegia Spagna Finlandia Polonia Grecia Romania Portogallo Slovenia Lituania Lettonia Estonia Georgia',
    'Nord Europa': 'Islanda Norvegia Finlandia Lituania Lettonia Estonia', 'Sud Europa': 'Albania Croazia Spagna Grecia Portogallo Slovenia', 'Est Europa': 'Polonia Romania Albania Croazia Slovenia Lituania Lettonia Estonia Georgia', 'Centro Europa': 'Polonia Slovenia',
    'Scandinavia': 'Norvegia Finlandia', 'Paesi nordici': 'Islanda Norvegia Finlandia', 'Paesi baltici': 'Lituania Lettonia Estonia', 'Balcani': 'Albania Croazia Slovenia Romania Grecia', 'Mediterraneo': 'Albania Croazia Grecia Turchia Slovenia',
    'Asia': 'Nepal Sri_Lanka Thailandia Vietnam Giappone Georgia Turchia Kirghizistan', 'Sud Est Asiatico': 'Thailandia Vietnam', 'Est Asia': 'Giappone Vietnam Thailandia', 'Centro Asia': 'Kirghizistan', 'Estremo oriente': 'Giappone Vietnam Thailandia', 'Medio oriente': 'Egitto Turchia',
    'Africa': 'Marocco Egitto', 'Nord Africa': 'Marocco Egitto', 'Centro America': 'Costa_Rica Messico', 'Sud America': 'Cile', 'Caraibi': 'Messico Costa_Rica', 'Tropici': 'Costa_Rica Messico Thailandia Vietnam Sri_Lanka', 'Oceania': 'Nuova_Zelanda'
  }).map(([k, s]) => [k, s.split(' ').map(x => x.replace('_', ' '))]));
  const inPaesi = D => String(D.dest.country).split(/, | ed? /);
  // Quale zona è: «europa del nord», «nord europa», «nordeuropa» sono la stessa. { nome, ids } con le destinazioni che ci stanno; null se non è una zona che si può chiedere
  function zona(detto, cat) {
    const t = piano(detto).trim(), base = t.match(/europa|america|asiatico|asia|africa|oceania/)?.[0], verso = [[/nord/, 'Nord'], [/sud/, 'Sud'], [/centr/, 'Centro'], [/\best\b|orientale/, 'Est']].find(([q]) => q.test(t))?.[1]; if (/^(?:paesi dell'est|est europeo)$/.test(t)) return zona('est europa', cat);
    const nome = !base ? Object.keys(NEL_MONDO).find(k => k.toLowerCase() === t) : base === 'asiatico' ? /sud/.test(t) ? 'Sud Est Asiatico' : 'Est Asia' : (verso ? verso + ' ' : '') + base[0].toUpperCase() + base.slice(1);
    return !nome || nome === 'America' || !cat?.destinazioni ? null : { nome: nome.replace('Sud Est Asiatico', 'Sud-est asiatico').replace('Est Asia', 'Asia orientale').replace('Centro Asia', 'Asia centrale'), ids: cat.destinazioni.filter(D => inPaesi(D).some(p => NEL_MONDO[nome]?.includes(p))).map(D => D.id) };
  }
  // Un desiderio largo si restringe se le parole lo dicono: "laghi" è acqua, "borghi" è paesi. Quello largo resta solo se è detto anche lui ("natura e laghi")
  const STRETTI = {
    natura: [/\b(?:natur\w*|paesagg\w*|panoram\w*|canyon|(?:parc)(?:o|hi)|bosc\w*|forest\w*|fiord\w*|aria aperta|all'aperto|verde)\b/, { monti: /\b(?:montagn\w*|vulcan\w*|ghiacciai\w*)\b/, acqua: /\b(?:(?:lag)(?:o|hi)|cascat\w*)\b/ }],
    citta: [/\b(?:citta|cittadin\w*|storia|storic\w*|cultur\w*|chies[ae]|monument\w*|arte|architettur\w*|archeologi\w*|palazz[oi])\b/, { paesi: /\b(?:(?:borg)(?:o|hi)|paesin[oi]|villagg\w*|mercat\w*)\b/, antico: /\b(?:castell[oi]|templ[oi]|tempi[oi]?|rovine|fortezz[ae])\b/, musei: /\bmuse[oi]\b/ }]
  };
  const precisa = (V, testo) => { const t = piano(testo); return V.flatMap(k => { const [largo, S] = STRETTI[k] || [], L = S ? Object.keys(S).filter(y => S[y].test(t)) : []; return !L.length ? [k] : largo.test(t) ? [k, ...L] : L; }); };
  const larga = k => Object.keys(STRETTI).find(w => k in STRETTI[w][1]) || k;
  const EVENTO = /\b(?:compleann\w+ (?:e|era|sara|cade) (?:a|ad|in|il|l')|nat[oaie]|nasce|partorisc\w+|compi\w*|(?:spos)(?:o|iamo|a|ano)|matrimoni\w+|laure\w+|battesim\w+|comunion\w+|finisc\w+|finiamo|(?:ri)?cominci\w+|(?:ri)?(?:apr)(?:e|ono) (?:la|le) scuol\w+|(?:inizi)(?:o|a|amo|ano)(?= (?:il lavoro|la scuola|a lavorare|l'universit))|cominci\w+|(?:lavor)(?:o|a|iamo|ano)|esam[ei]|scad\w+|operat\w*|operazion\w+|trasloc\w+|consegn\w+|scrutin\w+)\b/;
  const MESE_NO = re(`^(?:${VUOTO}{0,1}? (?:no\\b(?! (?:problem|resort|hotel|alberg|villagg|crocier|ostell|camper|tend|aere|gruppi|tour))|(?:salta|saltano)\\b)|${VUOTO}{0,3}? non (?:ho|ha|abbiamo|hanno|poss|puo|riesc|c'e|ci sono|va|mi va|ci va|se ne parla|vien|veng|si)|${VUOTO}{0,1}? (?:fa troppo|fa (?:cald|fredd)|c'e tropp|costa (?:tropp|tant|di piu)|e (?:troppo|pien|impossib|esclus)|lavor|ho gli|ha gli|abbiamo gli))`, '');
  const GIORNI_NO = re(`^(?! (?:lontan\\w+|via|fuori) da)(?:${VUOTO}{0,2}? (?:no\\b|(?:e|sono|sarebb\\w+|(?:mi |ci )?(?:sembr|par)\\w+) (?:un po' |decisamente )?(?:troppo|troppi|troppe|poch|poc[oa]|tant|lung|cort)|non (?:bast|si |ce |ne |mi |ci |poss|vogl|riesc))|(?: [a-z]+)? (?:dal(?! \\d)|dalla|dopo|prima|fa|da quando|di (?:anticipo|ritardo|preavviso|gelo|lavoro|malattia|febbre|pioggia|convalescenza)|(?:l'anno|al mese|a settimana)|(?:piu|e|\\+) (?:un|uno|una|due|tre|quattro|\\d) (?:di|per il) (?:viagg|vol)\\w*))`, '');
  const GIORNI_PRIMA = /\b(?:entro|ogni|dopo|da|sono|saranno|passat\w+|meno di) (?:circa |quasi |gia )?$/;
  const DESIDERI = /\b(?:mare|spiagg\w*|bagn[oi]|isol[ae]|natura|montagn\w*|bosc\w*|(?:lag)(?:o|hi)|muse[oi]|chies[ae]|castell[oi]|villagg\w*|monument\w*|mercat\w*|palazz[oi]|cascat\w*|vulcan\w*|fiord\w*|paesagg\w*|citta|(?:borg)(?:o|hi)|paesin[oi]|storia|arte|cammin\w*|passeggi\w*|trek\w*|escursion\w*|sentier\w*|(?:guid)(?:are|o|a|iamo)|auto|macchina)\b/g;
  const ORE = '(?:[1-4]|una|due|tre|quattro) or[ae]', VOLO = [/\b(?:(?:senza|niente|no|evit\w+(?: il)?) )(?:jet ?lag|fuso orario)\b/g, new RegExp(`\\b(?:(?:e )?(?:quindi|percio|allora) )?(?:(?:con |solo )?(?:un |i |dei )?vol[oi] (?:piu |non troppo |piuttosto |abbastanza |molto )?(?:cort|brev)\\w|(?:niente|no|senza|non (?:voglio|vogliamo|vorrei|vorremmo)|evit\\w+)(?: (?:un|i|il|fare|troppi))* vol[oi] (?:troppo |cosi |molto )?(?:lung\\w+|intercontinental\\w)|(?:poche|meno) ore (?:di|in) (?:volo|aereo)|vol[oi] (?:di |da )?(?:al )?(?:massimo|max) (?:di )?${ORE}|(?:massimo|max|non piu di|meno di) ${ORE} (?:di|in) (?:volo|aereo)|senza volare (?:troppo|tanto)(?: lontano)?|(?:(?:(?:(?:il |la )?(?:mi[ao]|nostr[oa]) [a-z]+ )?(?:ho|ha|abbiamo) )(?:tanta |molta |un po' di )?)?(?:paura|terrore|fobia) (?:di volare|dell'aereo|degli aerei|del volo))\\b`, 'g'),
    /\b(?:non (?:troppo|tanto|cosi|molto) lontan[oi]|(?:(?:io )?(?:preferi\w+|vorre\w+) )?(?:qualcosa|(?:un |dei )?post[oi]|(?:un )?viaggio|(?:una )?met[ae]|restiam\w+|stiam\w+|restare|stare|rimanere|preferi\w+) (?:di |un posto )?(?:(?:piu|abbastanza|piuttosto) )?vicin[oi]|vicin[oi] (?:a casa|all'italia))(?: (?:a casa|da casa|all'italia|dall'italia))?\b(?! (?:a|ad|al|alla|allo|ai|agli|alle|da|dal|dalla|dai|dalle)\b| (?:all|dall)')/g, /(?:^|[,;] ?)(?:ma )?(?:vicino)(?= ?(?:$|[,;.!]))/g];
  // Chi parte con dei bambini. «Figli» da solo non basta: possono avere vent'anni
  // [cosa, come si dice, si toglie dalla frase]. «Posto deserto» e «hotel a quattro stelle» parlano d'altro
  const COSE_DETTE = [
    ['balene', /\b(?:(?:le |delle )?balen[ae]|capodogli\w*|whale ?watching)\b/g], ['delfini', /\bdelfin[oi]\b/g], ['pinguini', /\bpinguin[oi]\b/g], ['pulcinelle', /\b(?:(?:vedere |fotografare )?(?:le )?pulcinell[ae](?: di mare)?|puffins?)\b/g, 1],
    ['tartarughe', /\b(?:vedere |fotografare )?(?:le )?(?:tartarughe)(?: marine)?\b/g, 1], ['elefanti', /\belefant[ei]\b/g], ['leopardi', /\bleopard[oi]\b/g],
    ['deserto', /\b(?:(?:nel |il |del |dal |un |al |sul |col )(?:mezzo al )?|(?:notte|notti|dune|campo|tenda|vedere|mare|citta|montagn[ae]|e|o) (?:nel |del |il )?)?(?:sahara|deserto)\b/g, 1, /(?:post[oi]|luog\w+|angol\w+|quasi|semi|piu|mezzo|tutto|era|e) deserto$/],
    ['stelle', /\b(?:(?:vedere|guardare|osservare|fotografare|ammirare|dormire|notte|notti) (?:sotto )?(?:(?:tante|tutte|di) )?(?:le )?stelle|sotto (?:le |un cielo di )stelle|(?:un |il )?ciel[oi] (?:stellat[oi]|pien[oi] di stelle)|stelle cadenti|nott[ei] stellat[ae]|(?:la )?via lattea|osservazione (?:delle stelle|astronomic\w+|del cielo))\b|(?:^|[, ]|\be )stelle(?= ?(?:$|[,.;!]| e ))/g, 1, /(?:\d|una|due|tre|quattro|cinque|sei|sette|hotel|alberghi|albergo|piu|mille) stelle$/],
    ['ghiacciai', /\bghiacciai\w*/g], ['vulcani', /\bvulcan[oi]\b/g], ['grotte', /\b(?:(?:vedere|visitare|esplorare) )?(?:le |delle |qualche )?(?:grott[ae]|cavern[ae])\b/g, 1], ['canyon', /\bcanyon\b/g], ['cascate', /\bcascat[ae]\b/g], ['castelli', /\bcastell[oi]\b/g],
    ['yurte', /\b(?:(?:dormire|notte|notti) )?(?:in |nelle |una |le )?(?:yurt[ae]|iurt[ae])\b/g, 1], ['vigne', /\b(?:(?:visitare|vedere) )?(?:(?:tra|fra) )?(?:le |i |delle )?(?:vign[ae]|vignet[oi]|cantine)\b/g, 1]
  ];
  const PICCOLI = /\b(?:(?:(?:qualcosa|(?:un |dei )?post[oi]|(?:un )?viaggio|(?:un )?viaggi|(?:una )?vacanz[ae]) )?(?:(?:di )?(?:adatt\w+|bell\w+|comod\w+|facil\w+|divertent\w+) )?(?:con|per|ai|a|insieme a) )?(?:(?:i|le|il|la|un|una|dei|delle|due|tre|quattro|\d) )?(?:(?:nostr[oaie]|mi[oa]|miei|mie|suoi|su[oa]) )?(?:(?:(?:due|tre|quattro) )?(?:bambin[oaie]|bimb[oaie]|neonat[oaie]|nipotin[oaie]|passeggino)(?: (?:molto |ancora )?(?:piccol\w+|picolin\w+))?|figli\w* (?:molto |ancora )?piccol\w+|figli\w* (?:di|ha|che ha|hanno) (?:\d|10|un|due|tre|quattro|cinque|sei|sette|otto|nove|dieci) (?:ann[oi]|mes[ei])|(?:piccol[oa]|nipot[ei]) (?:ha|di) (?:\d|10|un|due|tre|quattro|cinque|sei|sette|otto|nove|dieci) (?:ann[oi]|mes[ei]))\b/g;
  const PICCOLI_NO = /\b(?:senza|niente|no|nessun\w*|zero|pochi|non (?:abbiamo|ho|ci sono|portiamo|vengono)|via|lontan\w+|da|dai|dal|ero|er[oa]vam\w+|aspett\w+|nasc\w+|nascer\w+|incint\w+|come|gratis|sta|stanno|tien\w+|teng\w+|lasci\w+|rest\w+|affid\w+|maestr\w+|lavor\w+|insegn\w+|sembr\w+)(?: (?:con|per|ai|a|i|gli|il|la|le|un|una|dei|piu|altri|tanti|troppi|urlanti))*$/, PICCOLI_VIA = /^ (?:no\b|a casa\b|(?:sono |ormai |gia )+grand|rest\w+|stanno? (?:con|dai|dalla|a casa)|non (?:vien|veng|ci sono|li portiamo)|gratis|dai nonn\w+|dalla nonna|ai nonn\w+|(?:di|hanno|ha) (?:1[3-9]|[2-9]\d)\b)/;
  const GUIDA_SI = /\b(?:non|nessun\w*)(?: [a-z']+){0,2} (?:problem|pes[ao]|spavent|dispiac|paura|disturb)\w*|\bvolentieri\b|\bnoleggi\w+|\bpiace guidare\b|\bama guidare\b/;
  const CONTRARI = { budget: [0, 2], clima: [0, 2], selvaggio: [1, 5], fatica: [1, 5] };
  // "Io soffro il freddo e mio marito il caldo": il verbo è quello di prima
  const SENZA_VERBO = re(`\\be (?:a )?(?:(?:mi[ao]|nostr[ao]|l[ao]|il|i|le) )?(?:${PERSONE_VICINE}|lei|lui|io)(?: invece)? $`, '');
  const CORREGGE = /\b(?:(?:no,? )?(?:anzi)(?: no)?|no,? scus\w+|scus\w+(?= (?:in|siamo|a|ad|per) )|scus\w+ volevo dire|volevo dire|no,? aspett\w+|mi correggo|no,? mi sbaglio)\b/g;
  // Il pezzo piccolo dove sta la parola: [da, a]
  function tagli(t, verbo) {
    const L = [0], F = []; for (const m of t.matchAll(STACCO)) { if (m[0] === 'ora' && /(?:un'|\d ?|mezz'?)$/.test(t.slice(0, m.index))) continue; if (!m[0] && (!m.index || /\b(?:non|nn|che|se|dove|cosa|quanto|perche|e|ma|o|noi|quando|quello|poi|mai|cui|si|ci|gia|ora) $/.test(t.slice(0, m.index)))) continue; if (m[0][0] === 'e' && verbo(m.index)) continue; F.push(m.index); L.push(/^[a-z]/.test(m[0]) ? m.index : m.index + m[0].length); } F.push(t.length);
    return (a, z = a + 1) => { let i = L.length - 1; while (i > 0 && L[i] > a) i--; let f = i; while (f < F.length - 1 && F[f] < z) f++; return [L[i], F[f]]; };
  }

  // ——— la frase ———
  const N = `(\\d{1,3}|un|uno|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|tredici|quattordici|quindici|venti|trenta)`, M = `(${MESI.join('|')})`, CORTI = `(${MESI.join('|')}|gen|feb|mar|apr|mag|giu|lug|ago|sett?|ott|nov|dic)`, mese = w => MESI.findIndex(m => m.startsWith(w.slice(0, 3))) + 1;
  const FRA = `(?:(?:a|ad|al|allo|alla|ai|in|nel|nella|il|lo|la|i|gli|le|di|del|dei|della|da|dal|un|una|uno|e|o|ne|mi|ci|si|vogliamo|voglio|vorremmo|vorrei|cerchiamo|cerco|piace|piacciono|piacerebbe|amo|amiamo|sopport\\w+|regg\\w+|andare|partire|viaggiare|fare|stare|posso|possiamo|troppo|tanto|molto|per|con|sia|essere|siamo|sono|ancora|certo|proprio|affatto|post[oi]|viaggi\\w*|vacanz\\w+|clima|paes[ei]|mare|local\\w+|cos[ae]|roba|percors\\w+|sentier\\w+|escursion\\w+)\\s+|l'|d'|dell'|all'|nell'|dall')*`;
  const NEGA = re(`\\b(?:non|tranne|evit\\w*|eccetto|esclus\\w+|mai|niente|nessun\\w*|no|odi\\w+|detest\\w*|senza|basta\\b(?! un))\\s+${FRA}(?:[\\w]+\\s+(?:e|o|ne)\\s+${FRA})?$`, '');
  const PASSATO = /\b(?:siamo|sono|eravamo|ero) (?:gia |appena )?(?:stat|andat|tornat)[aieo]\b|\b(?:abbiamo|ho) (?:gia |appena )?(?:visto|fatto|visitato)\b|\bgia (?:stat|vist|visitat)[aieo]\b|\bdovev(?:o|amo)\b|\bl'anno scorso\b|\bci (?:e|sono) piaciut\w+|\b(?:dell'|nell'|l')(?:anno|estate|inverno|autunno) (?:scors|passat)[oa]\b|\b(?:l'altr[ao]|l'ultim[ao]) (?:volta|anno|estate|viaggio|vacanza)\b|\b(?:settimana|mese|primavera|natale|vacanza|viaggio) (?:scors|passat)[oa]\b|\b(?:di solito|solitamente|normalmente|ogni anno|tutti gli anni|ogni estate|da giovan[ei]|da piccol[aoi]|da ragazz[aoi]|anni fa|ieri|un tempo)\b|\b(?:andav|facev|durav|costav|spendev|viaggiav|dormiv)\w+|\b(?:partiv)(?:o|a|amo|ano)\b|\b(?:eravamo|erano|ero)\b|\b(?:veniamo|vengo|usciamo|esco|reduc[ei]) da (?=un|mesi|ann|tant|tropp|due|tre)|\b(?:abbiamo|ho) (?:gia |appena |sempre |solo )?(?:speso|corso|dormito|camminato|scalato|girato|provato|passato|viaggiato|lavorato|trascorso|pagato|sofferto|patito)\b/;
  const GENTE = '(?:bambin|bimb|ragazz|figli|minor|neonat|nipot|gemell)\\w*', CARO = "(?:moglie|marito|fidanzat[oa]|ragazz[oa]|ragazzin[oa]|bestie|compagn[oa]|partner|amic[oa]|tipa|moros[oa]|sorella|fratello|madre|mamma|padre|papa|babbo|figli[oa]|nonn[oa]|cugin[oa]|zi[oa]|suocer[oa]|cognat[oa]|nipote|nipotin[oa]|bambin[oa]|bimb[oa]|neonat[oa]|collega)\\b";
  // Quello che il catalogo non sa, detto in una parola: non serve chiederlo nemmeno all'AI
  const SERVIZI = /\b(?:hotel|alberg\w*|ostell\w*|appartament\w*|b&b|resort|villagg\w+ turistic\w*|all inclusive|tutto incluso|ristorant\w*|piscin\w*|spa|vol[oi]|aere[oi]|aeroport\w*|prenot\w*|bigliett\w*|codice|telefon\w*|tel|taxi|discotec\w*|aperitiv\w*|street food|rifugi[o]?|vita notturna|movida|locali notturni|mezza pensione|pensione completa|concert\w*|wi-?fi|settimana bianca|parchegg\w*|assicurazion\w*|passaport\w*|cane|cani|gatt[oi]|camper|roulotte|tend[ae]|campeggi\w*|camping|glamping|bungalow|(?:bassa|alta|media|fuori) stagione|(?:post[oi]|paes[ei]|luog\w+|met[ae]|zon[ae]|citta) (?:molto |piu )?sicur[oaie]|sicurezza|furgon\w*|moto|bici\w*|crocier\w*|nave|barca a vela|sciare|sci|snowboard|immersion\w*|surf|windsurf|kite\w*|golf|yoga|pescare|lontan\w+|vicin\w+|distan\w+|mangi\w+|cib[oi]|cucina|vin[oi]|enogastronomi\w+|shopping|vegetarian\w*|vegan\w*|celiac\w*|glutine)\b/;
  const VUOTE = new Set(('bastano cercano vado andro andremmo partiremmo partirei partiro partiamo ovunque dappertutto preferisco preferiamo preferirei preferiremmo preferibilmente compio compiamo compie laurea maturita nubilato celibato addio siamo sono saremo saremmo abbiamo avremmo avrei essere avere stare andare partire partiamo parto partenza viaggiare viaggio viaggi viaggiamo vacanza vacanze giro giri fare facciamo trovare trova cercare cerchiamo cerco cerca posto posti qualche qualcosa meta mete dove quando come circa massimo max minimo almeno budget euro eur spesa spendere spendendo costo costi soldi giorno giorni notte notti settimana settimane mese mesi periodo date data clima tempo temperatura temperature gradi persone persona amici amiche famiglia coppia solo sola soli insieme anni eta bambini bambino figli figlio figlia moglie marito tutti tutto tutta tutte andiamo andremo bello bella belli belle bel buono buona proprio davvero molto molta tanto tanta poco poca piu meno troppo troppa oppure inizio fine meta primi verso intorno durante ora adesso prossimo prossima anno estate inverno primavera autunno euro testa totale compreso incluso escluso tipo ideale sogno sognamo piace piacciono amiamo adoriamo niente non senza nel nella nei nelle dal dalla dei delle degli alle agli sul sulla sulle sugli per con tra fra ogni nostro nostra nostri nostre mio mia miei mie noi voi loro ci mi vi si ne sia vorrei vorremmo voglio vogliamo vorrebbe vogliono piacerebbe avrei sui sotto sopra ferie quindi pero allora poi anche ritorno tornare torniamo torno rientro andata lunedi martedi mercoledi giovedi venerdi sabato domenica dintorni zona zone ciao buongiorno salve grazie prego favore please altro altri altre cosa cose persona forse magari penso pensavamo pensavo abbastanza possibile possibilmente preferibilmente preferenza almeno certo certa stesso stessa ecc eccetera qualsiasi qualunque sola so dopo prima entro mai stato stati stata state posso possiamo lavoro libero libera liberi scoperta solo vedere visitare chiamo dormire quale quali questo questa quest stavolta volta chi che non gli spenderei spenderemmo diciamo viaggetto vacanzina').split(' '));
  const tiene = s => piano(s).split(/[^a-z]+/).filter(w => w.length > 2 && !VUOTE.has(w) && !P.NUMERI[w]);   // le parole che dicono qualcosa

  const PAUSA = /[;:!?\n]|[.,](?!\d)|\b(?:ma|pero|basta che|purche)\b/g;   // dove finisce un pezzo di frase: il punto di "2.500" no

  // cat: il sommario (destinazioni e regole). oggi: aaaa-mm-gg. citta: le città di partenza { chiave: nome }
  // Restituisce { r: { mese: { v, per } … } le risposte capite, con le parole da cui vengono; aperte: { giorni: { tra, detto, corto, lungo } } quelle dette a metà; persone, citta, senza: { v, per } o null; mete: [{ id, per }]; fuori: [{ nome, per, ids }] i posti che il catalogo non ha, con le mete dello stesso Paese;
  //   altro: [{ per, che, voglie }] quello che si è capito ma le domande non chiedono; dubbi: i pezzi non capiti; luoghi: le parole che sono nomi di posti; soldi; chiedere: { frase, mancano } quello che resta per l'AI, o null }
  function capisci(testo, { cat, oggi, citta = {} }) {
    const vero = String(testo ?? '').normalize('NFC').slice(0, LUNGO), R = cat.regole.matching, NOMI = nomi(cat), { t, da } = pulisci(vero, new Set(NOMI.flatMap(x => /^[a-z]+$/.test(x.n) ? [x.n] : [])));
    let v = t;   // il testo che resta da leggere: quello già letto diventa ###
    const x = { r: {}, aperte: {}, persone: null, citta: null, senza: null, mete: [], fuori: [], altro: [], dubbi: [], soldi: null, luoghi: [], chiedere: null }, voci = Object.fromEntries(CHIAVI.map(k => [k, []]));
    const scritto = (a, z) => vero.slice(da[a], (da[z - 1] ?? -1) + 1).replace(/\s+/g, ' ').trim(), leva = (a, z) => { v = v.slice(0, a) + '#'.repeat(z - a) + v.slice(z); };
    const inizio = a => { const m = [...t.slice(0, a).matchAll(PAUSA)].at(-1); return m ? m.index + m[0].length : 0; }, fine = a => { const m = t.slice(a).search(PAUSA); return m < 0 ? t.length : a + m; };
    const nega = a => NEGA.test(t.slice(inizio(a), a).replace(CORREGGE, ' ')), prima = (a, r) => re(`(?:^|[^a-z])(?:${r})\\s*$`, '').test(t.slice(Math.max(0, a - 40), a));
    const verbo = i => /[èÈ]/.test(vero[da[i]]) || /['’`´]/.test(vero[da[i] + 1] || ''), pezzo = tagli(t, verbo), corretto = [...t.matchAll(CORREGGE)].map(m => m.index).at(-1) ?? -1, incerti = [], rifiutati = [];
    // "La città mi manda in tilt", "il villaggio con l'animazione è il mio incubo", "giugno per me è sacro": un commento che non dice di volerlo, anche qualche parola dopo
    const commento = (post, z) => { for (let p = 0, n = 0; n < 5 && p >= 0; n++, p = post.indexOf(' ', p + 1)) { const w = post.slice(p).match(/^ ([a-z']+)/)?.[1]; if (!w || /^(?:dove|che|quando|si|ma)$/.test(w)) return false; if (/^(?:mi|ci|e)$/.test(w) && (w !== 'e' || verbo(z + p + 1))) return !BUONO.test(post.slice(p)); } return false; };
    // Che cosa dicono le parole intorno: '' niente, 'no' si rifiuta, 'boh' non si capisce, 'uno' lo vuole uno solo, 'meta' sì ma con qualcosa ("isolato, ma con un bar vicino"), 'altro' parla di un'altra cosa
    const giudizio = (k, a, z, immagine) => {
      const [i, f] = pezzo(a, z), pre = t.slice(i, a).replace(/\b(?:vol[oi]|aereo|aerei|pasti|cene) esclus[oaie]\b/g, w => ' '.repeat(w.length)), post = t.slice(z, f), dopo = t.slice(f), numeri = ['mese', 'giorni', 'persone', 'soldi'].includes(k);
      if (DOMANDA_NO.test(dopo) || EVITA.test(dopo)) return 'no'; if (DICONO.test(pre)) return numeri ? 'uno' : 'boh';
      if (SE.test(pre) || numeri && k !== 'mese' && SE.test(t.slice(Math.max(...['.', ';', '!', '?', '\n', ' ma ', ' pero '].map(s => t.lastIndexOf(s, a - 1))) + 1, a))) return 'boh';
      if (IO_ANCORA_SI.test(dopo) && re(`\\b${CARO}`, '').test(t.slice(i, z))) return 'boh';   // «mio marito non vuole camminare, io sì»
      if (IO_NO.test(dopo) || NON_SI_PUO.test(dopo) && k !== 'budget') return 'boh';
      if (k === 'mese' && /\b(?:invece|piuttosto|anziche|al posto|atmosfera)(?: che| d[a-z]*)? (?:[a-z]+ )?$/.test(pre)) return 'no';
      if (k === 'mese') return MESE_NO.test(post) || /\bpeggior\w*/.test(pre) ? 'no' : EVENTO.test(t.slice(i, f).replace(/\bprima (?:che|di) .*$/, '')) || !VOLERE.test(t.slice(i, f)) && !IN_VIAGGIO.test(t.slice(i, f)) && commento(post, z) || VERBO.test(pre + ' ' + post) && tiene(pre + ' ' + post).length && !VOLERE.test(t.slice(i, f)) && !IN_VIAGGIO.test(t.slice(i, f)) ? 'altro' : '';
      if (k === 'giorni' && re(`^[\\s,(]*(?:di cui ${N}|(?:ma |pero )?${N} (?:le|li|se ne|sono|van\\w+|se li|devo|dobbiamo))\\b`, '').test(dopo)) return 'boh';
      if (k === 'giorni') return GIORNI_NO.test(post) || GIORNI_PRIMA.test(pre) && !(/\b(?:sono|saranno) (?:circa |quasi )?$/.test(pre) && (/^ (?:in tutto|totali|di (?:ferie|vacanza|viaggio))\b/.test(post) || !post.trim() && /\b(?:ferie|vacanz\w+|viaggio)\b/.test(t))) || RIFIUTO_PRIMA.test(pre.replace(/\b(?:(?:scapp|fugg|evad)\w+|lontan\w+|via) (?:da|dal|dalla|dallo|dai|dagli|dalle|dall')\b ?[a-z]+/g, ' ')) ? 'no' : '';
      if (k === 'persone') return /\b(?:non|nn)\b(?: [a-z']+){0,3} $/.test(pre) || /^ (?:non (?:vien|veng|poss(?!\w+ (?:spend|permett|super))|puo)|no\b)/.test(post) ? 'no' : /^ (?:(?:mi|ci) (?:ha|han|racc|cons|raggiun|aspett|osp)|in (?:ufficio|famiglia|casa|classe|squadra)\b|al lavoro|a casa|hanno|ha|vivono|abitano|vive|abita|consigli|dicono|dice)/.test(post) || /\b(?:tavol\w+|cen[ae]|pranzo|festa|camer[ae]) (?:da |di |per |in )?$/.test(pre) ? 'altro' : '';
      if (k === 'soldi') return /\b(?:vint[oaie]|pagat\w+|trovat\w+)\b/.test(pre) ? 'altro' : '';
      if (FIGURATO[0].test(pre) || k === 'selvaggio' && TRASPORTO.test(t.slice(i, f)) && /comod/.test(t.slice(a, z)) || FIGURATO[1].test(post)) return 'altro';
      const nega = [...pre.matchAll(NON_PRIMA)].some(m => v[i + m.index] !== '#' && pre.slice(m.index).split(' ').length < 9), rifiuta = RIFIUTO_PRIMA.test(pre) && !t.slice(i, a).split('').every((c, j) => v[i + j] === '#') || PARAGONE.test(pre);
      if (nega || /^(?:il|la|l'|i|le)\b/.test(t.slice(a, z)) && SENZA_VERBO.test(t.slice(Math.max(0, a - 40), a))) return 'boh'; if (rifiuta) return 'no'; if (RIFIUTO_DOPO.test(post)) return 'no'; if (NON_DOPO.test(post) || CASA.test(t.slice(i, f))) return 'boh';
      const pezzetto = t.slice(i, f); if (k === 'voglie' && (/^(?:cammin|guid)a$/.test(t.slice(a, z)) && re(`\\b(?:${CARO}|lei|lui) $`, '').test(pre) || /^ ne (?!vogl|vorr|cerc)/.test(post) || t.slice(a, z) === 'bagno' && / in $/.test(pre))) return 'boh';
      if (k === 'clima' && COL.test(pre) || CATTIVO.test(pezzetto) || /^ ?(?:ma|pero) /.test(dopo) && CATTIVO.test(dopo.slice(0, 40))) return 'boh';
      if (k !== 'fatica' && !immagine && !VOLERE.test(pezzetto) && VERBO.test((pre + ' ' + post).replace(/\b(?:capodanno|compleanno|ferragosto|gennaio|febbraio|marzo|maggio|giugno|luglio|agosto|viaggio|periodo|autunno|inverno|anniversario) (?=al|il|la)/g, '# ')) && tiene(pre + ' ' + post).length > 1) return 'boh';
      if (!VOLERE.test(pre) && commento(post, z)) return 'boh';
      if (k === 'selvaggio' && /^(?: [a-z]+){0,2}[, ]+(?:ma|pero) (?:con|vicin|anche)/.test(t.slice(z))) return 'meta';
      if (k !== 'voglie') {
        if (/\bchi $|^ ?che (?:gran )?$/.test(pre) && !/^non/.test(t.slice(a, z)) || !CERCA.test(pre) && (post[1] !== 'e' || post[2] !== ' ' || verbo(z + 1)) && COMMENTA.test(post) && !BUONO.test(post)) return 'boh';
        if (k === 'budget' && /^ (?:sul|sui|sull[ae'])/.test(post) || k === 'fatica' && /^(?: mort\w+)? ?,? ?(?:ma|e) (?:felic|content|soddisfatt)/.test(t.slice(z))) return 'boh';
      }
      return k !== 'voglie' && UN_ALTRO.test(pre) && !ANCHE_IO.test(dopo) && !ANCHE_IO.test(post) ? 'uno' : '';
    };
    // Ogni parola trovata si legge una volta sola. fai(m, a, z) restituisce false se non va bene, 'resta' se la parola serve ancora a chi legge dopo
    const trova = (r, fai) => { for (const m of [...v.matchAll(typeof r === 'string' ? re(r) : r)]) { const a = m.index, z = a + m[0].length; if (!m[0] || v.slice(a, z).includes('#')) continue; const e = fai(m, a, z); if (e !== false && e !== 'resta') leva(a, z); } };
    // vv: le risposte possibili. forse: da sola non basta a rispondere. meglio: quella che si prende se niente la contraddice
    // Una parola negata non risponde mai: "non vogliamo un posto freddo" non vuol dire freddo. I modi di dire con la negazione dentro ("non troppo caldo") si leggono prima, interi
    const dice = (k, vv, a, z, altro = {}) => { const no = !['mese', 'giorni'].includes(k) && nega(a); const V = [].concat(vv), g = no ? '' : giudizio(k, a, z, altro.immagine), [n1, n2] = CONTRARI[k] || [], per = scritto(a, z);
      if (g === 'altro' && !['mese', 'giorni'].includes(k)) return; if (g === 'boh') incerti.push(a);
      voci[k].push({ a, v: no ? [] : V, per, ...altro, ...(no && { forse: true }), ...(g && { forse: true, debole: true, meglio: undefined }), ...(g === 'no' && { v: n2 && V.length ? Array.from({ length: n2 - n1 + 1 }, (_, i) => n1 + i).filter(n => !V.includes(n)) : [], ...(k === 'mese' && { tranne: V[0] }) }), ...(g === 'meta' && { v: V.includes(5) ? [3, 4] : [2, 3] }), ...((g === 'boh' || g === 'altro') && { v: [], libera: true }) }); };

    // Un incidente è passato, ma "al volante non ci torno" vale per il viaggio
    trova(/\b(?:al volante|a guidare) (?:non|nn) (?:(?:ci|mi) )?(?:torn|rimett|mett|sied|vogl|vad)\w*(?: piu)?\b|\b(?:non|nn) (?:(?:ci|mi) )?(?:torno|tornero|rimetto|rimettero|metto|mettero|siedo) (?:piu )?(?:al volante|a guidare)\b/g, (m, a, z) => { x.senza ||= { v: true, per: scritto(a, z) }; });
    // Quello che è già successo non è un desiderio: "siamo stati in Norvegia a luglio"
    for (const m of [...t.matchAll(re(PASSATO.source))]) { const [a, z] = pezzo(m.index, m.index + m[0].length); if (v.slice(a, z).includes('#')) continue; x.altro.push({ per: scritto(a, z), che: 'passato' }); leva(a, z); }

    // «Almeno due notti in ogni posto», «due o tre basi»: pochi alberghi
    trova(/\b(?:(?:almeno|minimo|stare|restare|fermar\w*|dormire) )*(?:due|tre|quattro|[2-4]|piu|qualche|divers[ei]|un paio di|parecchi[e]?) (?:o (?:due|tre|quattro|[2-4]|piu) )?(?:giorni|notti|notte) (?:in|per|a) (?:ogni|ciascun\w*|ciascuna|tutti i|tutte le) ?(?:singol\w )?(?:post[oi]|luog\w+|tapp[ae]|citta|bas[ei]|alberg\w+|hotel|met[ae])\b|\b(?:(?:solo|al massimo|massimo|con) )*(?:due|tre|2|3|poche|un paio di) (?:(?:o|massimo) (?:tre|3) )?bas[ei]\b(?: (?:fiss[ae]|divers[ei]))?/g, (m, a, z) => { if (nega(a) || /\bbas/.test(m[0]) && /^ (?:aere|milit)/.test(t.slice(z))) return false; x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['alberghi'] }); });

    // «Due o tre posti soltanto», «solo due posti»: pochi alberghi
    trova(/\b(?:due|tre|[23]|pochi|un paio di) (?:o (?:tre|3) )?(?:posti|luoghi|tappe|citta) (?:soltanto|solo|solamente|al massimo|massimo)\b|\b(?:solo|soltanto|solamente|al massimo|massimo) (?:due|tre|[23]|pochi|poche|un paio di) (?:o (?:tre|3) )?(?:posti|luoghi|tappe)\b/g, (m, a, z) => { if (nega(a)) return false; x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['alberghi'] }); });
    // «Tanta strada in macchina», «strade panoramiche»: a chi racconta un viaggio così, guidare piace. «Tanta strada in macchina no» lo dice giudizio
    trova(/\b(?:(?:tant|molt)[aei]|un sacco di|parecchi[ae]?) (?:strada|chilometri|km|ore) (?:(?:in|di|con la) )?(?:macchina|auto|guida)\b|\b(?:per |le |su )?strade panoramiche\b/g, (m, a, z) => { if (nega(a) || giudizio('voglie', a, z) || /^,? (?:ma|pero|solo|se|basta|purche)\b/.test(t.slice(z))) return false; x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['auto'] }); });
    // "Mia sorella adora il freddo, noi no": il gusto di uno solo, e gli altri dicono il contrario
    for (const m of [...t.matchAll(re(`\\b(?:mi[ao]|nostr[ao]|su[ao]) ${CARO} [^.;!?\n]{0,30}\\b(?:cald|fredd|fresc|nev|sol|tropical|gel)\\w*[^.;!?\n]{0,20}?,? (?:ma |pero |mentre )?(?:io|noi|gli altri|tutti gli altri) (?:invece )?(?:no|per niente|proprio no)\\b`))]) { const a = m.index, z = a + m[0].length; if (v.slice(a, z).includes('#')) continue; x.dubbi.push(scritto(a, z)); leva(a, z); }

    // "Mio figlio vuole scalare, noi preferiamo dormire": decide chi viaggia insieme, non uno solo
    for (const m of [...t.matchAll(re(`\\b(?:mi[ao]|nostr[ao]) ${CARO} (?:vuole|vorrebbe|ama|adora) [^.;!?,\n]{3,40},? (?:ma |mentre )?(?=noi (?:invece )?preferi)`))]) { const a = m.index, z = a + m[0].length; if (v.slice(a, z).includes('#')) continue; x.dubbi.push(scritto(a, z)); leva(a, z); }
    // "Dopo un'estate a quaranta gradi": è quello che si lascia, non quello che si cerca
    for (const m of t.matchAll(/\bdopo (?:un'|un |una |l'|quest[oa'] ?|tant[aeio] |tutt[oa] (?:l'|il |la |un |un'|quest[oa'] ?)?|mesi|settimane|giorni|anni)(?: ?[a-z0-9']+){0,4}? ?(?:gradi|cald\w+|fredd\w+|gel\w+|afa|neve|nebbia|pioggia|grigio)\b/g)) { const a = m.index, z = a + m[0].length; if (v.slice(a, z).includes('#')) continue; x.dubbi.push(scritto(a, z)); leva(a, z); }
    // "Qui si muore di caldo": è il tempo di casa, non quello che si cerca. Può voler dire il contrario: la domanda resta aperta
    for (const m of [...t.matchAll(re(`\\b(?:qui|qua|a casa|da noi|in ufficio|in citta|da queste parti)(?: da noi| a casa| in citta)? (?:si (?:muore|crepa|schiatta|gela|congela|soffoca|sta morendo)(?: di| dal)?|fa|c'e|e(?: sempre| tutto)?|piove|nevica)(?: (?:sempre|troppo|un|gia|cosi|tanto))*(?: (?:cald|fredd|gel|afa|umid|neve|nebbia|grigi|piogg)\\w*)?`))]) { const a = m.index, z = a + m[0].length; if (v.slice(a, z).includes('#') || !/muore|crepa|schiatta|gela|soffoca|morendo|piove|nevica|cald|fredd|gel|afa|umid|neve|nebbia|grigi|piogg/.test(m[0])) continue; x.dubbi.push(scritto(a, z)); leva(a, z); }
    // «Tutti vanno in Thailandia, io voglio…»: è quello che fanno gli altri
    for (const m of [...t.matchAll(/\b(?:tutti|gli altri|i miei amici|tutti i miei amici)(?: (?:ci|mi|ormai|adesso|sempre))? (?:vanno|va|sono (?:stati|andati)|stanno andando|parlano|partono|scelgono|consigliano) [^,.;!?\n]*?(?=[,.;!?\n]| (?:io|noi|ma|pero|a me|a noi)\b|$)/g)]) { const a = m.index, z = a + m[0].length; if (v.slice(a, z).includes('#')) continue; x.dubbi.push(scritto(a, z)); leva(a, z); }
    // ——— date ———
    const [aa, mm, gg] = oggi.split('-').map(Number), giorniTra = (g1, m1, g2, m2) => Math.round((Date.UTC(m2 < m1 ? 2028 : 2027, m2 - 1, g2) - Date.UTC(2027, m1 - 1, g1)) / 864e5) + 1, bene = (g, m) => g >= 1 && g <= 31 && m >= 1 && m <= 12;
    const [d1, d2] = R.days, durata = (n, a, z, altro = {}) => dice('giorni', n < d1 || n > d2 ? [] : n, a, z, { ...altro, ...(n < d1 ? { corto: true, forse: true } : n > d2 ? { lungo: true, forse: true } : {}) });
    const periodo = (g1, m1, g2, m2, a, z) => { if (!bene(g1, m1) || !bene(g2, m2)) return false; const n = giorniTra(g1, m1, g2, m2); if (n < 2) return false; dice('mese', m1, a, z, n > 45 ? { forse: true } : {}); if (n <= 21) durata(n, a, z); };
    const nominato = (id, a, z) => { if (nega(a) || giudizio('voglie', a, z) || !cat?.destinazioni?.some(D => D.id === id)) return false; if (!x.mete.some(m => m.id === id)) x.mete.push({ id, per: scritto(a, z), largo: true }); };
    // «Il sole di mezzanotte»: il nord, d'estate
    trova(/\b(?:(?:il |le |vedere il |vedere le )?(?:sole di mezzanotte|notti bianche))\b/g, (m, a, z) => { const L = ['norvegia-nord', 'lapponia-finlandese', 'islanda'].filter(id => nominato(id, a, z) !== false); if (!L.length) return false; dice('mese', [6, 7], a, z, { forse: true }); });
    // «Settimana bianca» e «mercatini di Natale» dicono quanto o quando, ma non sono viaggi nostri: si tiene il numero e si dice che il resto no
    trova(/\b(?:(?:una |la |in |per la )?settimana bianca|(?:(?:i|dei|ai|per i|un|vedere i) )?mercatin[oi] (?:di|del) natale|(?:(?:i|dei|ai) )?mercatini natalizi)\b/g, (m, a, z) => { if (nega(a)) return; x.altro.push({ per: scritto(a, z), che: 'servizio' }); /bianca/.test(m[0]) ? durata(7, a, z) : dice('mese', 12, a, z); });
    trova(/\b(?:quando|appena|dopo che|non appena) (?:finisc\w+|chiud\w+) (?:la |le )?scuol[ae]\b|\ba scuol[ae] (?:finit[ae]|chius[ae])\b/g, (m, a, z) => dice('mese', 6, a, z));
    const G = '(\\d{1,2}|primo)', g = s => s === 'primo' ? 1 : Number(s);
    trova(`\\b(?:dal|dall'|da|tra il|fra il)\\s*${G}°?\\s*(?:di )?${CORTI}?\\.?\\s*(?:al|all'|e il|fino al|-)\\s*${G}°?\\s*(?:di )?${CORTI}\\b`, (m, a, z) => { const m2 = mese(m[4]), m1 = m[2] ? mese(m[2]) : g(m[1]) > g(m[3]) ? (m2 + 10) % 12 + 1 : m2; return periodo(g(m[1]), m1, g(m[3]), m2, a, z); });
    trova(`\\b(\\d{1,2})\\s*[-–]\\s*(\\d{1,2})\\s+${M}\\b`, (m, a, z) => periodo(g(m[1]), mese(m[3]), g(m[2]), mese(m[3]), a, z));
    // "Partiamo da Torino il 3 agosto e torniamo il 12": due date con in mezzo altre parole, che servono ancora
    const SETT = '(?:(?:lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica) )?'; trova(`\\b(?:il |dal )?${SETT}${G}°?(?: (?:di )?${M})?\\b([^.;\\d#]{0,40}\\b(?:ritorn|torn|rientr)\\w*[ :]+(?:il |a casa |al )*${SETT})${G}°?(?: (?:di )?${M})?\\b(?! ?(?:giorn|notti|persone|ann|euro))`, (m, a, z) => { if (!m[2] && !m[5]) return false; const g1 = g(m[1]), g2 = g(m[4]), m2 = m[5] ? mese(m[5]) : g(m[1]) > g2 ? mese(m[2]) % 12 + 1 : mese(m[2]), m1 = m[2] ? mese(m[2]) : m2; if (periodo(g1, m1, g2, m2, a, z) === false) return false; const c = m[0].indexOf(m[3]); leva(a, a + c); leva(a + c + m[3].length, z); return 'resta'; });
    trova('\\b(?:dal )?(\\d{1,2})[/.](\\d{1,2})(?:[/.](?:20)?\\d{2})?\\s*(?:-|–|al|a)\\s*(\\d{1,2})[/.](\\d{1,2})(?:[/.](?:20)?\\d{2})?\\b', (m, a, z) => periodo(+m[1], +m[2], +m[3], +m[4], a, z));
    trova(`(?:\\b(?:il|dal|dall'|l') ?)?\\b${G}°? (?:di )?${M}\\b(?: 20\\d\\d)?`, (m, a, z) => { if (!bene(g(m[1]), mese(m[2]))) return false; if (!nega(a)) dice('mese', mese(m[2]), a, z); });
    trova('\\b(?:(?:il|dal|al) )(\\d{1,2})/(\\d{1,2})(?:/(?:20)?\\d{2})?\\b', (m, a, z) => bene(+m[1], +m[2]) && dice('mese', +m[2], a, z));
    // "Tra due mesi", "fra tre settimane": si conta da oggi. "Tra 5 e 7 giorni" invece è una durata
    trova(`\\b(?:tra|fra) (?:circa )?${N} (giorni|settiman[ae]|mes[ei])\\b`, (m, a, z) => { const n = numero(m[1]), d = new Date(Date.UTC(aa, mm - 1, gg)); if (m[2][0] === 'm') { dice('mese', (mm - 1 + n) % 12 + 1, a, z); return; } d.setUTCDate(gg + n * (m[2][0] === 's' ? 7 : 1)); dice('mese', d.getUTCMonth() + 1, a, z); });
    trova('\\b(?:il |nel |dal )?(?:mese prossimo|prossimo mese)\\b', (m, a, z) => dice('mese', mm % 12 + 1, a, z));
    // Gli anni di chi parte non sono giorni né persone
    trova('\\b(?:(?:di|da|ho|ha|hanno|abbiamo) )?\\d{1,2}(?:(?:,| e| o|/|-) ?\\d{1,2})* ann[oi]\\b', () => {});

    // ——— in quanti ———
    const gruppi = [], quanti = (n, a, z) => {
      if (n < 1 || n > 12) return false; const g = giudizio('persone', a, z); if (g) return g === 'boh' ? void incerti.push(a) : undefined;
      if (re(`\\b(?:mi[ao]|nostr[ao]) ${CARO}(?: di \\S+ ann[oi])?(?:,| e|, e)? $`, '').test(t.slice(0, a))) return void incerti.push(a);   // "mio figlio, io e la nonna": non sono due
      gruppi.push({ v: n, per: scritto(a, z), a }); };
    // «Viaggio padre figlio», «sposi novelli», «un weekend per due»: sono in due
    trova(/\b(?:viaggio |vacanza |weekend |fuga )?(?:(?:tra |fra )?(?:padre|papa|madre|mamma)(?: e |[ -]?)(?:figli[oa])|(?:siamo )?(?:sposi novelli|novelli sposi|neosposi|sposini|neo sposi)|per due(?= ?(?:$|[,.;!?])))(?: cercano)?/g, (m, a, z) => prima(a, 'nostr[oa]|mi[oa]|e|con|tavolo|cena|camera|diviso|spesa|euro') ? false : quanti(2, a, z));
    // Chi c'è in un elenco di persone: "mia moglie" 1, "due figli" 2, "i miei genitori" 2
    const UNO = `(?:(?:il |la |un |una |un')?(?:mi[ao] |nostr[aoei] |su[ao] )?${CARO}|(?:i |le )?(?:mie[i]? |nostr[ie] |suoi |sue |loro )?${N} ${GENTE}|un[ao]? ${GENTE}|(?:i |le )?(?:mie[i]? |nostr[ie] )?gemell[ie]|i miei genitori)`, loro = s => (s.match(re(`\\b${CARO}`)) || []).length + (/i miei genitori/.test(s) ? 2 : 0) + (/\bgemell[ie]\b/.test(s.replace(re(`\\b${N} gemell[ie]\\b`), ' ')) ? 2 : 0) + [...s.replace(re(`\\b${CARO}`), ' ').matchAll(re(`\\b${N} ${GENTE}`))].reduce((n, y) => n + numero(y[1]), 0);
    trova(`\\b${N} (?:adult[oi]|amici|amiche)(?:(?:,| e| con| piu| \\+) ?${N} ${GENTE})?`, (m, a, z) => (m[2] || /adult/.test(m[0])) && quanti(numero(m[1]) + (m[2] ? numero(m[2]) : 0), a, z));
    trova(`\\b(?:famiglia|gruppo) (?:di|da) ${N}\\b(?: persone)?`, (m, a, z) => quanti(numero(m[1]), a, z));
    trova(`\\b(?:siamo |in )?${N} (?:coppie)(?:(?:,| e| con| piu)(?: con)? (?:${N} ${GENTE}|((?:i |le |dei |delle )?(?:rispettiv\\w+ |nostr[ie] )?${GENTE})))?\\b`, (m, a, z) => !m[3] && quanti(numero(m[1]) * 2 + (m[2] ? numero(m[2]) : 0), a, z));   // "due coppie con i bambini" non dice quanti sono
    // "Io e altre tre amiche", "con i miei due amici": chi scrive non è fra loro
    // "Siamo tre sorelle con i rispettivi mariti": ognuna con il suo. Con altri ancora ("e i figli") non si contano
    trova(`\\b(?:siamo |noi )?${N} (?:sorelle|fratelli|amic\\w+|cugin[ie]|collegh\\w+)(?:,| e)? con (?:i |le )?(?:rispettiv[ie] |nostr[ie] |loro )?(?:mariti|mogli|compagn[ie]|fidanzat[ie]|partner|consorti)\\b((?:,| e| piu| con)+ (?:i |le |gli )?(?:nostr[ie] |rispettiv[ie] |loro )?(?:${N} )?${GENTE})?`, (m, a, z) => { if (!m[2] || m[3]) return quanti(2 * numero(m[1]) + (m[3] ? numero(m[3]) : 0), a, z); x.dubbi.push(scritto(a, z)); });
    trova(`\\b(?:con|insieme a|io(?:,| e| con| piu)) (?:i |le )?(?:mie[i]? )?(?:altr[ie] )?${N} (?:altr[ie] )?(?:amic\\w+|person\\w+|collegh\\w+|cugin[ie]|sorelle|fratelli)`, (m, a, z) => quanti(numero(m[1]) + 1, a, z));
    // Una coppia o due genitori con i figli, se si dice quanti sono. "Mia madre con due figli" non parla di chi scrive
    trova(`\\b(?:(?:siamo |per )?una coppia|(?:mamma|papa|babbo)(?:,| e)? (?:mamma|papa|babbo))(?:,| e| con| piu) ${N} ${GENTE}`, (m, a, z) => quanti(2 + numero(m[1]), a, z));
    trova(`\\b(?:siamo )?marito e moglie\\b(?!,? (?:con|e|piu) )`, (m, a, z) => quanti(2, a, z));
    trova(`\\b(?:mamma|papa|babbo|madre|padre)(?: single| sol[ao]| separat[ao])? (?:con|e) ${N} ${GENTE}`, (m, a, z) => prima(a, 'mia|mio|sua|suo|nostr[ao]|la|il|e|con|io|,') ? false : quanti(1 + numero(m[1]), a, z));
    trova('\\b(?:mamma|madre|papa|babbo|padre) e figli[ao]\\b', (m, a, z) => prima(a, 'mia|mio|sua|suo|nostr[ao]|la|il|e|con|io|,') ? false : quanti(2, a, z));
    const GRUPPO = '(?:persone|pax|adulti|amic\\w+|ragazz\\w+)', tanti = (m, a, z) => { const w = m.slice(1).find(Boolean); return !/^una?$|^uno$/.test(w) && !/^per \S+$/.test(m[0]) && !(/ragazz/.test(m[0]) && prima(a, '(?:con|piu|e)(?: i| gli| le| altri| altre)?')) && quanti(numero(w), a, z); };   // "una famiglia con tre ragazzi" non sono tre persone
    trova(`\\b(?:noi ${N}(?:,| e| con| piu)|(?:siamo |saremo )?(?:in )?${N} piu) (${UNO}(?:(?:,| e| con| piu) ${UNO})*)`, (m, a, z) => { const n = numero(m[1] || m[2]), x = m[0].replace(/^.*?(?:,| e| con| piu) /, ''); return n > 1 && quanti(n + loro(x), a, z); });
    // "Mia moglie, io e i miei due figli": chi scrive può stare in mezzo
    trova(/\b(?:io e (?:lei|lui)|(?:lei|lui) e io)\b(?!,? (?:e|piu|con)\b)/g, (m, a, z) => quanti(2, a, z));
    trova(`\\b(?:mi[ao] )${CARO}(?:,| e| ed) io\\b((?:(?:,| e| con| ed) ${UNO})*)`, (m, a, z) => { if (/^ ?(?:,|e) (?:i|le|gli|altr|dei|degli) /.test(t.slice(z))) return false; return quanti(2 + loro(m[1] || ''), a, z); });
    trova(`\\b(?:siamo |saremo |saremmo )?(?:in |per |noi )?${N} ${GRUPPO}\\b(?!(?:,| e| con| piu) (?:i |le )?${N} ${GENTE})`, tanti);
    // Senza "persone" conta solo se dopo non c'è un'altra cosa: "in due settimane", "per 3 notti", "siamo tre famiglie"
    trova(`\\b(?:(?:siamo |saremo |saremmo )?(?:in|per) ${N}|siamo ${N}|noi ${N})\\b(?! ?(?:giorn|gg|settiman|nott|mes[ei]|ore|ann[oi]|euro|eur|€|tapp|citta|isol|post|paes|part[ie]\\b|cammer|camer|stanz|volt|copp|famigl|\\d+\\b(?! ?(?:giorn|gg\\b|nott|settiman|euro|eur\\b|€))))(?!,? (?:con|e|piu) (?:i |le |dei |delle )?(?:mie[i]? |nostr[ie] )?(?:${N} )?${GENTE})(?! piu )(?!(?:,| e| con) (?:i|le|gli|dei) (?:mie[i]? |nostr[ie] |suoi )?(?:nonn|genitor|suocer|cugin|zi[ie]|amic|fratell|sorell|parent|collegh|gemell))`, tanti);
    trova(`\\b(?:in cop+ia|(?:siamo |per )?una coppia|(?:per |siamo )?(?:coppia)(?= (?:di (?:spos|amic|pension|fidanzat|anzian|mezza)|in pensione|adulta|giovane))|viaggio di nozze|luna di miele)\\b(?!,? (?:con|e|piu) (?:i |le |dei |delle )?(?:mie[i]? |nostr[ie] )?${GENTE})`, (m, a, z) => quanti(2, a, z));
    trova(`\\b${N} (?:uomini|maschi|ragazzi),? (?:e )?${N} (?:donne|femmine|ragazze)\\b`, (m, a, z) => quanti(numero(m[1]) + numero(m[2]), a, z));
    trova(`\\bper me e (?:per )?mi[ao] ${CARO}(?!,? (?:e|piu|con) )`, (m, a, z) => quanti(2, a, z));
    trova(`\\btutt[ie] e (due|tre|quattro|cinque|sei|sette|otto)\\b`, (m, a, z) => quanti(numero(m[1]), a, z));
    trova('\\b(?:da sol[oa]|sol[oa] solett[oa]|in solitaria|per una persona|(?:part|vad|viaggi|veng)[a-z]* (?:solo|solamente) io|(?:viaggi|part|vad)[a-z]* per conto mio)\\b', (m, a, z) => quanti(1, a, z));
    // "Sono sola": solo se la frase finisce lì. "Sono solo 5 giorni" dice altro
    trova(/\b(?:(?:solo|soltanto) io|sono sol[oa])(?= ?(?:$|[,;.!)\n]| e (?:vorrei|vorremmo|voglio|vogliamo|cerco|cerchiamo)\b))/g, (m, a, z) => /(?:^|[,;.!(\n]) ?$/.test(t.slice(0, a)) ? quanti(1, a, z) : false);
    trova(/\b(?:sono|per) (?:una |un )(?:donna|ragazza|uomo|ragazzo|signora|signore) sol[ao]\b|\b(?:donna|ragazza) (?:sola|che viaggia (?:da )?sola)\b/g, (m, a, z) => quanti(1, a, z));
    // "Con mia moglie e due figli", "io, mio marito e i nostri due figli": si contano, ma solo se si capisce chi sono tutti. "Con due bambini" non dice quanti grandi ci sono
    trova(`\\b(?:(io)(?:,| e| con)?|con|insieme a)\\s+(?:(?:il |la |un |una |un'|i |le )?(?:mi[ao] |nostr[aoei] |su[ao] )?${CARO}|(?:i |le )?(?:mie[i]? |nostr[ie] |suoi |sue |loro )?${N} ${GENTE}|i miei genitori|i miei(?= ?(?:$|[^a-z ]|(?:e|per|in|a|ad|da|al|alla|di|con|ma|che|non|vorr\\w+|vogl\\w+|cerc\\w+|siamo|andiamo|partiamo|quest\\w*|una?|dal|verso)\\b)))(?:(?:,| e|, e| con) (?:(?:il |la |un |una |un')?(?:mi[ao] |nostr[aoei] |su[ao] )?${CARO}|(?:i |le )?(?:mie[i]? |nostr[ie] |suoi |sue |loro )?${N} ${GENTE}|(?:i |le )?(?:mie[i]? |nostr[ie] )?gemell[ie]|i miei genitori))*(?! ?(?:e|,) (?:i|le|gli|altr|dei|degli) )`, (m, a, z) => {
      const s = m[0], miei = /i miei$|i miei(?=,| e\b| con\b)/.test(s) ? 2 : 0; if (!m[1] && !miei && !/genitori/.test(s) && !re(`\\b${CARO}`, '').test(s) || /^(?:con|insieme a) (?:un |una |il |la )?(?:bambin|bimb|neonat|nipotin|figli)[oa]$/.test(s)) return;
      quanti(1 + miei + loro(s), a, z); });
    trova(`\\b(?:(?:i |le |con |dei |due |tre )?(?:nostri |miei )?${N} ${GENTE})`, () => {});

    // «Un viaggio romantico», «il nostro anniversario»: in due, se non si dice altro. Resta scritto nel controllo, e si cambia
    trova(/\b(?:(?:un |una |il |la |qualcosa di |molto )?(?:(?:viaggi|viaggetti|post|weekend|fug|vacanz|met|settiman|cos)\w* )?(?:molto |magic\w+ e )?romantic\w+(?: (?:in due|a due))?|(?:(?:per |e )?(?:il |l')?(?:nostro )?|festeggia\w+ (?:il |l')(?:nostro )?)(?:anniversario)(?: di (?:matrimonio|nozze))?)(?! (?:de[il]|di|dell[ae]) )\b/g, (m, a, z) => { if (nega(a) || /\b(?:tropp\w+|poco|niente|piu|meno) $/.test(t.slice(0, a))) return false; if (!gruppi.length && !re(`\\b${GENTE}`, '').test(t)) gruppi.push({ v: 2, per: scritto(a, z), a }); });
    // Detto in due modi diversi ("eravamo in sei, siamo in quattro") resta da scegliere; dopo "anzi" vale l'ultimo. "Siamo in cinque ma due restano a casa": non è cinque
    { const G = gruppi.some(y => y.a > corretto) ? gruppi.filter(y => y.a > corretto) : gruppi, meno = re(`\\b(?:${N}|qualcuno|un\\w* di noi)(?: [a-z]+)? (?:rest\\w+ a casa|non (?:vien|veng)\\w*|(?:ha|hanno) (?:rinunciat|dato buca)\\w*)`, '');
      const perso = t.match(meno), dopo = perso && G.filter(y => y.a > perso.index && /^(?:in|siamo|saremo|restiamo|rimaniamo)\b/.test(t.slice(y.a)) && /\b(?:quindi|percio|cosi|ora|adesso|e|ma)? ?(?:siamo|restiamo|rimaniamo|saremo)? ?$/.test(t.slice(perso.index, y.a)) && /\b(?:siamo|restiamo|rimaniamo|saremo)\b/.test(t.slice(perso.index + perso[0].length, y.a + 9)));
      // «I miei vogliono i musei, io e mia sorella la natura»: chi c'è in viaggio non è solo «io e mia sorella»
      const altri = re(`\\b(?:i miei|i nonni|(?:mi[ao]|nostr[ao]) ${CARO}) (?:invece )?(?:vogl|vuol|vorr|prefer|sogn|am[ao]|ador|cerc)\\w*`), fuori = y => /^io e\b/.test(t.slice(y.a)) && [...t.matchAll(altri)].some(m => m.index < y.a || m.index > y.a + y.per.length);
      if (dopo?.length) x.persone = { v: dopo[0].v, per: dopo[0].per };
      else if (G.length && !G.some(fuori) && new Set(G.map(y => y.v)).size === 1 && !(meno.test(t) && !/\brimast\w+|\b(?:ora|adesso) siamo\b/.test(t))) x.persone = { v: G[0].v, per: G[0].per }; }

    // ——— da dove, e verso dove ———
    const partenze = [], CITTA = Object.entries(citta).map(([k, n]) => [k, piano(n).split(' ')[0]]), ALTRE = 'genova|trieste|ancona|pescara|rimini|parma|perugia|trapani|alghero|reggio|trento|bolzano|udine|padova|treviso|brescia|modena|ferrara|livorno|siena|salerno|lecce|foggia|messina|siracusa|sassari|cuneo|novara|varese|como|la spezia';
    trova(`\\b(?:(?:in )?parten\\w+(?: da|:)?|part\\w+ da|vol\\w+ da|aeroporto di|viv\\w+ a|abit\\w+ a|da|vicino a) (${[...CITTA.map(c => c[1]), ALTRE].join('|')})\\b(?: terme)?`, (m, a, z) => { if (!nega(a) && !/^ (?:no\b|non )/.test(t.slice(z, pezzo(a, z)[1]))) partenze.push({ v: CITTA.find(c => c[1] === m[1])?.[0] || 'altra', per: scritto(a, z), casa: /^(?:viv|abit)/.test(m[0]) }); const o = t.slice(z).match(re(`^ (?:o|oppure) (?:da )?(${[...CITTA.map(c => c[1]), ALTRE].join('|')})\\b`, '')); if (o) partenze.push({ v: CITTA.find(c => c[1] === o[1])?.[0] || 'altra2', per: scritto(z, z + o[0].length) }); });
    if (partenze.some(y => y.casa) && partenze.some(y => !y.casa)) partenze.splice(0, partenze.length, ...partenze.filter(y => !y.casa));   // "abito a Verona ma parto da Venezia"
    if (new Set(partenze.map(y => y.v)).size > 1) x.altro.push({ per: partenze.map(y => y.per).join(', '), che: 'citta' }); else x.citta = partenze[0] || null;
    const PER = "(?:(?:in|a|ad|al|alla|alle|ai|agli|nel|nella|nelle|sul|sulla|sulle|per|verso|visitare|vedere|il|la|le|l'|i|gli|lo|del|della|delle|dell') ?)*";
    const posti = []; for (const y of NOMI) trova(`\\b${sicura(y.n)}\\b`, (m, a, z) => {
      if (MAIUSCOLE.has(y.n) && !/\p{Lu}/u.test(vero[da[a]]) && !(y.n === 'usa' && prima(a, 'in|gli|negli'))) return false; if (y.paese === 'Italia' && !prima(a, "in|a|ad|al|alla|alle|sul|sulla|sulle|nel|nella|per|verso|visitare|vedere|la|il|le|l'") && CITTA.some(c => c[1] === y.n)) { x.altro.push({ per: scritto(a, z), che: 'citta' }); leva(a, z); return false; }
      const inizia = a - t.slice(Math.max(0, a - 30), a).match(re(`(?:\\b${PER})?$`, ''))[0].length;
      const [pi, pf] = pezzo(a, z); if (CASA.test(t.slice(pi, pf)) || prima(a, 'a|in') && /^ (?:c'e\b|fa (?:cald|fredd|tropp)|si (?:muore|gela|soffoca|crepa|sta )|e (?:un forno|tropp))/.test(t.slice(z, pf))) { x.altro.push({ per: scritto(a, z), che: 'citta' }); leva(a, z); return false; }
      if (nega(a) || /^,? (?:no\b|anche no|esclus|(?:gia )?(?:l'|la |lo |le |li )(?:conosc\w+ (?:gia|bene|benissimo|a memoria)|(?:abbiamo|ho) (?:gia )?(?:vist|girat|fatt|visitat)\w*)|ci (?:siamo|sono) (?:gia )?(?:stat|andat)\w*|gia (?:vist|fatt|visitat)\w*)/.test(t.slice(z)) || /\bne l?'?$/.test(t.slice(Math.max(0, a - 5), a)) && /né/i.test(vero)) x.altro.push({ per: scritto(a, z), che: 'tranne', ids: y.ids }); else posti.push({ y, per: scritto(a, z) }); leva(inizia, z); return false; });
    const dette = ` ${parole(t)} `; x.luoghi = [...new Set(NOMI.filter(y => dette.includes(` ${y.n} `)).flatMap(y => y.n.split(' ')))];   // i nomi di posti scritti nella frase, anche quelli da evitare: servono ad aggiungi()
    // "Norvegia" e "Tromsø" insieme: vale il posto più preciso
    const precisi = posti.filter(p => p.y.che === 'meta' && !p.y.largo).flatMap(p => p.y.ids);
    for (const { y, per } of posti) if (y.che === 'meta') { const ids = y.largo && y.ids.some(i => precisi.includes(i)) ? [] : y.ids; for (const id of ids) { const m = x.mete.find(m => m.id === id); if (!m) x.mete.push({ id, per, largo: !!y.largo }); else if (m.per !== per) (m.anche ||= []).push(per); } }   // anche: la stessa meta detta con due nomi, «Estonia e Lettonia»
      else x.fuori.push({ nome: y.nome, per, paese: y.paese, ids: cat.destinazioni.filter(D => paesi(D).some(p => piano(p) === piano(y.paese))).map(D => D.id) });
    // Nominato per fare un paragone, o per dire che non ci si va: «un posto simile alla Norvegia», «sognavo il Giappone, ma…», «costa caro il Giappone?». Non si mette davanti agli altri
    for (const m of x.mete) { const nome = re(`\\b${piano(m.per).replace(/[^a-z0-9' ]/g, '.')}\\b`, '').exec(t); if (!nome) continue; const prima = t.slice(0, nome.index), dopo = t.slice(nome.index + nome[0].length); if (/\b(?:simil\w+|somigli\w+|assomigli\w+|tipo|come|stile|sogn\w+|stat[oaie]|costa\w*(?: car\w+| tanto| troppo)?|invece (?:di|del\w*)|al posto|atmosfera)(?: (?:a|al|alla|all'|il|la|l'|le|i|di|in|del|della|dell'|nostro|era|e|ma))*[ ']*$/.test(prima) || /^,? ?(?:ma|pero|anche se|mi attira|e car\w+|costa\w*|non fa per)\b/.test(dopo) || /\b(?:restiamo|restare|resto) vicin/.test(t)) m.paragone = true; }
    // «In Asia» cerca solo lì; «niente Asia» la lascia fuori. Due zone valgono tutte e due. Quello che non si può chiedere si ripete e basta
    // «Fuori dall'Europa», «un posto esotico»: tutte le mete tranne l'Europa. «Mai stati fuori dall'Europa» racconta, e non si sa se ne vogliono uscire
    trova(/\b(?:(?:(?:qualcosa|un (?:posto|viaggio)|una meta|posti|mete) )?(?:di )?(?:piu |molto )?(?:esotic\w+|extra ?europe\w+)|(?:al di )?(?:fuori|lontan\w|via) (?:dall'|dell'|d')?europa|(?:un )?altr[oi] continent[ei])\b/g, (m, a, z) => {
      const E = zona('europa', cat); if (!E || nega(a) || /\b(?:cib\w|cucin\w|piatt\w|frutt\w|animal\w|spezi\w+) $/.test(t.slice(0, a))) return false; if (/\bmai (?:stat\w|andat\w|uscit\w) $/.test(t.slice(0, a))) { const i = t.slice(0, a).search(/\S+ \S+ $/); x.dubbi.push(scritto(i, z)); leva(i, z); return; }
      x.dove = { v: { nome: 'fuori dall\'Europa', ids: cat.destinazioni.map(D => D.id).filter(id => !E.ids.includes(id)) }, per: scritto(a, z) };
    });
    // «Vietnam del nord»: è il nome del posto già letto
    if (x.mete.length) for (const m of [...v.matchAll(/# ?(?:del|di) (?:nord|sud)\b/g)]) leva(m.index, m.index + m[0].length);
    // «Una settimana al nord», «verso sud»: di Europa si parla. Con un posto accanto («al nord dell'Islanda») o per chi ci abita («sono del nord») no
    trova(/\b(?:(?:qualcosa|un posto|posti|una meta|mete|paesi|un paese) )?(?:(?:al|verso|su al|giu al|piu a|a|verso il|del) )(?:grande |profondo )?(nord|sud)\b(?![ -]?(?:d[aeio]\w*|d'|est|ovest|africa|america|europa|italia|tenerife)\b)(?! [a-z]*(?:sardegna|sicilia))/g, (m, a, z) => {
      const pre = t.slice(pezzo(a, z)[0], a); if (x.mete.length || x.fuori.length || x.dove || nega(a) || /\b(?:abit|viv|sono|siamo|veng|part|nat|cresciut|lavor|stat|stanz|camer|espost|affacc)\w* (?:[a-z]+ )?$/.test(pre) && !/\b(?:partir\w*|parto|partiamo) $/.test(pre) || /^(?:del|a) /.test(m[0]) || giudizio('zona', a, z).replace('altro', '')) return false;
      const dove = zona(m[1] + ' europa', cat); if (!dove?.ids.length) return false; x.dove = { v: dove, per: scritto(a, z) };
    });
    trova(ZONE, (m, a, z) => {
      const per = scritto(a, z), dove = zona(m[0], cat), no = nega(a) || (/\b(?:viv|abit|lavor|trasferit|nat|cresciut)\w+ (?:in|nel|nei|ai) $/.test(t.slice(0, a)) ? 'casa' : giudizio('zona', a, z).replace('altro', ''));   // «in treno», dopo, non toglie la zona
      if (no === true || no === 'no') { x.altro.push(dove?.ids.length ? { per, che: 'tranne', ids: dove.ids } : { per, che: 'zona' }); return; }
      if (!no && dove?.ids.length) x.dove = x.dove ? { v: { nome: x.dove.v.nome + ' e ' + dove.nome, ids: [...new Set([...x.dove.v.ids, ...dove.ids])] }, per: x.dove.per + ', ' + per } : { v: dove, per }; else x.altro.push({ per, che: 'zona' });
    });

    // ——— soldi ———
    const CIFRA = "(\\d{1,3}(?:[.' ]\\d{3})+|\\d+(?:,\\d+)?|[a-z]*(?:cento|mila|mille)[a-z]*|(?:venti|trenta|quaranta|cinquanta|sessanta|settanta|ottanta|novanta)[a-z]*)(k| mila)?", EURO = '(?:€|euro|eur|euri)', CODA = '(?:\\s*(?:al giorno|a giornata|giornalieri|al di|a testa|a persona|per persona|pro capite|ciascuno|l\'uno|a cranio|ognuno|cadauno|a coppia|per coppia|in tutto|in totale|totali|complessiv\\w+|per tutti|a notte))*';
    const eur = (s, k) => { const n = numero(s); return n == null || Number.isNaN(n) ? null : k ? n * 1000 : n; };
    const somma = (L, a, z) => {
      if (x.soldi || L.some(n => n == null || n < 5) || giudizio('soldi', a, z)) return false; const f = t.slice(a, Math.min(fine(a), z + 60)) + ' ' + t.slice(Math.max(inizio(a), a - 25), a), volo = /\b(?:vol[oi]|aere[oi]|viaggio)(?: aere[oi])? (?:compres|inclus)\w+|(?:compres|inclus)\w+ (?:il |i |di |anche il )?(?:vol[oi]|aere[oi])|\btutto (?:compreso|incluso)|\bcon (?:il |i )?vol[oi]\b/.test(t) ? 'dentro' : /\bvol[oi] esclus\w+|esclus\w+ (?:il |i )?vol[oi]|senza (?:il |contare il |i )?vol[oi]|(?:piu|oltre) (?:il |al )?vol[oi]/.test(t) ? 'fuori' : '';
      if (/(?:a|per) coppia/.test(f)) L = L.map(n => n / 2); x.soldi = { eur: L.length > 1 ? [Math.min(...L), Math.max(...L)] : L, per: /a testa|a persona|per persona|pro capite|ciascuno|l'uno|a cranio|ognuno|cadauno|coppia/.test(f) ? 'testa' : /in tutto|in totale|total[ei]|complessiv|per tutti|\b(?:in|per) (?:due|tre|quattro|cinque|sei|sette|otto|\d+)(?! ?(?:giorn|nott|settiman|mes))\b/.test(f) ? 'tutti' : '', giorno: /al giorno|a giornata|giornalier|al di\b/.test(f), notte: /a notte/.test(f), volo, per_: scritto(a, z) };
    };
    // «Lavoro da remoto»: è il lavoro, non un posto remoto
    trova(/\b(?:(?:lavor\w+) )?(?:(?:da|in) remoto|(?:in )?smart ?working)\b/g, () => undefined);
    // «Mia moglie è incinta»: si va piano
    trova(/\b(?:(?:la )?mia (?:moglie|compagna|ragazza|fidanzata) (?:e )?|(?:io )?sono |siamo )?(?:incinta|in dolce attesa|in gravidanza)\b(?: di (?:[a-z]+|\d) mesi)?/g, (m, a, z) => { if (nega(a)) return false; dice('fatica', [1, 2], a, z, { forse: true }); });
    trova(`(?:(?:tra|fra|dai|da|dagli|dalle) (?:i |le |gli )?)?\\b${CIFRA}\\s*${EURO}?\\s*(?:-|–|/|o|e|ai|a|ed|alle)\\s*(?:i |le |gli )?${CIFRA}\\s*${EURO}(?![a-z])${CODA}`, (m, a, z) => { const n2 = eur(m[3], m[4]); let n1 = eur(m[1], m[2]); if (n1 != null && n2 != null && n1 < 10 && n2 >= 1000) n1 *= 1000; return somma([n1, n2], a, z); });
    trova(`${EURO}\\s*${CIFRA}${CODA}|\\b${CIFRA}\\s*${EURO}(?![a-z])${CODA}`, (m, a, z) => somma([eur(m[1] || m[3], m[2] || m[4])], a, z));
    trova(`\\b(?:budget|spesa|spend\\w+)(?: (?:di|circa|massimo|max|volentieri|anche|al|un|e|sui|intorno|a|ai|fino|non|oltre|piu))*:? ${CIFRA}\\b${CODA}(?! ?(?:giorn|person|nott|settiman|mes|ann|adult|gradi))`, (m, a, z) => { const n = eur(m[1], m[2]); return n >= 30 && somma([n], a, z); });
    trova(`\\b(?:(?:max|massimo|circa|sui|sulle|intorno ai|fino a) )?(\\d{3,4}|\\d[.']\\d{3}|[a-z]*(?:cento|mila|mille)[a-z]*) (?=(?:a testa|a persona|per persona|a cranio|ciascuno|cadauno)\\b)${CODA.replace('\\s*', ' ?')}`, (m, a, z) => { const n = eur(m[1]); return n >= 100 && somma([n], a, z); });
    if (x.soldi) trova(/\b(?:vol[oi]|aere[oi]|viaggio)(?: aere[oi])? (?:compres|inclus|esclus)\w+|(?:compres|inclus|esclus)\w+ (?:il |i |di |anche il )?(?:vol[oi]|aere[oi])|\btutto (?:compreso|incluso)|\b(?:con|senza|piu|oltre) (?:il |i |al |contare il )?vol[oi]\b/g, () => {});
    trova(/\b(?:senza|non|niente) (?:[a-z]+ )?(?:bad|guard)\w+(?: troppo)? (?:a(?:l prezzo|i prezzi|lle spese|i soldi| spese)|i prezzi)\b|\bsenza limiti di (?:spesa|budget)\b|\bbudget (?:molto )?(?:alto|elevato|importante|illimitato|generoso)\b/g, (m, a, z) => dice('budget', 2, a, z));
    trova(/\b(?:di |extra)?(?:lusso|lussuos\w+)\b/g, (m, a, z) => nega(a) || prima(a, 'senza|niente') ? dice('budget', [0, 1], a, z, { forse: true }) : dice('budget', 2, a, z));
    trova(re(`\\b(?:senza|non) ${FRA}spend\\w+ (?:troppo|tanto|molto|un capitale|una fortuna|un sacco)\\b|\\bnon troppo (?:car[oaie]|costos\\w+)\\b|\\bprezz[oi] (?:ragionevol|onest|giust|moderat)\\w+`), (m, a, z) => dice('budget', [0, 1], a, z, { forse: true }));
    trova(/\b(?:il )?(?:prezzo|costo|budget) (?:non (?:e un problema|importa|conta)|non ci interessa|libero|indifferente)\b/g, (m, a, z) => dice('budget', [1, 2], a, z, { forse: true }));
    trova(/\b(?:budget|spesa|fascia) (?:medi[oa][- ](?:bass|alt)[oa]|(?:bass|alt)[oa][- ]medi[oa])\b/g, (m, a, z) => dice('budget', /bass/.test(m[0]) ? [0, 1] : [1, 2], a, z, { forse: true }));
    trova(/\b(?:budget|spesa|prezzo)(?: (?:medio|normale|media))?,? ne (?:troppo )?(?:alt|bass|car|econom)\w+,? ne (?:troppo )?(?:alt|bass|car|econom)\w+/g, (m, a, z) => dice('budget', 1, a, z));
    trova(/\b(?:budget (?:medio|normale)|spesa media)\b/g, (m, a, z) => dice('budget', 1, a, z));
    trova(/\b(?:abbiamo|ho) (?:gia )?(?:risparmiato|messo da parte)\b/g, (m, a, z) => dice('budget', [1, 2], a, z, { forse: true }));
    trova(/\b(?:non|nn) (?:(?:possiamo|posso) permett\w+|(?:ci|mi) (?:possiamo|posso) permettere) (?:granche|molto|tanto|chissa che|grandi cose)\b|\bminimo sindacale\b/g, (m, a, z) => /^min/.test(m[0]) && !/\b(?:spend\w+|soldi|budget)\b/.test(t) ? false : dice('budget', 0, a, z));
    trova(/\b(?:il )?meglio del meglio\b/g, (m, a, z) => dice('budget', 2, a, z));
    trova(/\b(?:non (?:(?:ci|mi) )?(?:interessa|importa|serve|occorre|bisogna|vogliamo|voglio|dobbiamo|devo)|senza(?: dover)?) risparmiare\b/g, (m, a, z) => dice('budget', [1, 2], a, z));
    trova(/\b(?:siamo|sono|siam|resto|restiamo) (?:rimast\w+ |quasi |sempre |un po' |completamente )?al verde\b/g, (m, a, z) => dice('budget', 0, a, z));   // senza soldi, non in mezzo ai prati
    trova(/\b(?:(?:il |i |le |la )?(?:nostr[oaie] |mi[oa] )?(?:conto|portafogli\w*|finanze|tasche|carta)(?: in banca| di credito)? (?:piang\w+|langu\w+|(?:e|sono) (?:vuot|in rosso|a secco|magr|leggere)\w*)|piang\w+ (?:il |i )(?:nostro |mio )?(?:conto|portafogli\w*))/g, (m, a, z) => dice('budget', 0, a, z));
    trova(/\b(?:con )?(?:(?:poc|minim|ridott)[ao] spesa|spesa (?:minima|ridotta|al minimo)|(?:budget|soldi) (?:ridicol|misero|miser|da fame|inesistent|zero|striminzit|risicat|minim|da student|all'osso)[a-z]*|low budget)\b/g, (m, a, z) => nega(a) ? false : dice('budget', 0, a, z));
    trova(/\b(?:il )?budget (?:(?:e|un po(?:'|co)?|abbastanza|piuttosto|molto|non) )*(?:strett\w+|risicat\w+|limitat\w+|ridott\w+)/g, (m, a, z) => / non /.test(m[0]) || nega(a) ? false : /un po|abbastanza|piuttosto/.test(m[0]) ? dice('budget', [0, 1], a, z, { meglio: 0 }) : dice('budget', 0, a, z));
    // Come si parla di soldi tutti i giorni: "non vogliamo spendere una follia" dice poco o medio, non quale dei due. Resta da scegliere, con le due segnate
    const DUE = { forse: true }; trova(/\b(?:senza|non|nn) (?:[a-z']+ ){0,3}?(?:(?:spend|cost|pag)\w+ (?:(?:una?|delle?|tutta?) )*(?:(?:foll)(?:ia|ie)|cifr[ae] \w+|(?:occhio)(?: della testa)?|occhi della testa|rene|patrimonio|capitale|botto|esagerazione)|(?:sven|dissangu)ar\w+)\b|\bsenza (?:fare |troppe )?(?:follie|pazzie)(?: economiche)?\b|\bsenza esagerare (?:con|nella) (?:i costi|le spese|la spesa|i prezzi|il budget|spesa)\b/g, (m, a, z) => dice('budget', [0, 1], a, z, DUE));
    trova(/\b(?:a )?prezz[oi] uman[oi]\b|\babbordabil\w+\b|\b(?:prezz[oi]|cost[oi]|spes[ae]|cifr[ae]) (?:abbordabil|accessibil|contenut|moderat|modest|ragionevol|normal|giust|bass|limitat)\w+|\b(?:spend|cost|pag)\w+ il giusto\b|\b(?:qualita[ /-]*prezzo)\b/g, (m, a, z) => nega(a) ? false : dice('budget', [0, 1], a, z, DUE));
    trova(/\bnon (?:abbiamo|ho) (?:(?:un|dei|a disposizione) )?(?:grand[ei]|gran|molt[oi]|tant[oi]|chissa che) (?:budget|soldi|disponibilita|risorse)\b/g, (m, a, z) => dice('budget', 0, a, z));
    trova(/\b(?:il )?(?:nostro |mio )?budget non (?:e|sara) (?:(?:molto|cosi|tanto|troppo|proprio) )?(?:alt|grand|ampi|enorm|elevat|illimitat)\w+/g, (m, a, z) => dice('budget', [0, 1], a, z, DUE));
    trova(/\b(?:siamo|sono)(?: (?:una?|due|tre|quattro|ancora|solo))* student\w+\b|\bda student[ie]\b/g, (m, a, z) => dice('budget', [0, 1], a, z, DUE));
    trova(/\b(?:possiamo|posso|potremmo|vogliamo|vorremmo|voglio) (?:permetterci |permettermi |spendere )(?:bene|qualcosa (?:di|in) piu|un po'? di piu|qualche sfizio)\b|\b(?:trattar)(?:ci|mi) bene\b/g, (m, a, z) => dice('budget', [1, 2], a, z, DUE));
    trova(/\bne (?:(?:troppo|molto) )?(?:car|lussuos)\w+,? ne (?:(?:troppo|molto) )?(?:spartan|economic|scars|pover|low cost)\w*/g, (m, a, z) => dice('budget', 1, a, z, DUE));
    // Un hotel economico non dice quanto si spende per il resto, e un volo economico non conta: il budget è senza volo
    trova(/\b(vol[oi]|bigliett[oi]|aere[oi]|(?:hotel|albergh?[oi]|camer[ae]|appartament[oi]|alloggi\w*)) (?:[a-z]+ )?(?:economic\w+|low ?cost|a poco)\b/g, (m, a, z) => /^(?:vol|big|aer)/.test(m[1]) ? undefined : dice('budget', [0, 1], a, z, { forse: true }));
    trova(/\b(?:i |il )?(?:soldi|denaro) non (?:(?:sono|e)(?: (?:un|certo|affatto))* problema|(?:ci )?mancano)\b|\b(?:non (?:ho|abbiamo)|nessun|senza) problem\w* di (?:soldi|budget)\b|\balto budget\b/g, (m, a, z) => dice('budget', 2, a, z));
    trova(/\b(?:zero|niente|senza|nessun|0) (?:soldi|budget|quattrini|una lira)\b|\b(?:i |il )?(?:soldi|budget|denaro)(?: (?!non\b)[a-z]+)? (?:sono|e|resta|restano) (?:sempre )?un (?:grosso |grande |bel )?problema\b/g, (m, a, z) => dice('budget', 0, a, z));
    trova(/\blow ?cost\b|\beconomic\w*|\bspend\w+ (?:il )?(?:molto |pochissim)?(?:poco|meno possibile|meno|minimo|o)\b|\bpoch\w* (?:soldi|spesa|budget)|\bpoco budget\b|\bbudget (?:molto )?(?:bass|ridott|limitat|piccol|risicat|contenut|minim|strett)\w+|\bbasso budget\b|\b(?:budget|spesa|spese|costi|soldi) (?:ridott[oaie] )?all'osso\b|\b(?:abbiamo|ho|con|qualche) problem\w+ (?:di|con i) soldi\b|\bbudget (?:e|sara|resta|rimane) (?:molto |abbastanza |piuttosto )?(?:bass|ridott|limitat|strett|minim)\w+|\brisparmi\w*|\bsquattrinat\w+|\ba buon mercato\b/g, (m, a, z) => nega(a) ? false : dice('budget', 0, a, z));

    // ——— quanti giorni ———
    const LIMITE = '(?:almeno|minimo|oltre|sotto i|meno di|piu di|non meno di)';
    trova(`(?:(?:tra|fra|da|dai|dalle|tra i|fra i|tra le) )?\\b${N}(?:\\s*(?:-|–|/|o|e|a|ai|e i|agli|o anche|alle|massimo|max)\\s*| )${N} (?:o piu )?(giorni|gg|notti|settimane)\\b`, (m, a, z) => { const k = m[3] === 'settimane' ? 7 : 1, u = m[3] === 'notti' ? 1 : 0, [n1, n2] = [numero(m[1]) * k + u, numero(m[2]) * k + u]; if (n1 >= n2 || n2 - n1 > 14) return false; const L = []; for (let i = Math.max(n1, d1); i <= Math.min(n2, d2); i += 1) if (k === 1 || i === n1 || i === n2) L.push(i); dice('giorni', L, a, z, { forse: true, ...(n2 < d1 ? { corto: true } : n1 > d2 ? { lungo: true } : {}) }); });
    trova(/\b(?:un |nel |il )?(?:lungo )?(?:week ?-?end|fine settimana)( lung[oh]i?)?\b|\bun ponte\b|\bponte (?=de\w*[' ] ?(?:\d|primo|immacolata|ognissanti|santi|morti|liberazione|repubblica|lavoratori))/g, (m, a, z) => dice('giorni', /lung/.test(m[0]) ? d1 : [], a, z, { corto: true, forse: true }));
    trova(/\b(?:prima|seconda|terza|quarta|ultima|ultime|prossima) settiman[ae](?: di| del)?\b/g, () => {});
    trova('\\b(?:una )?(decina|dozzina|quindicina) di giorni\\b', (m, a, z) => durata({ decina: 10, dozzina: 12, quindicina: 15 }[m[1]], a, z));
    trova(`(?:\\b${LIMITE} )?\\b${N} settiman\\w+( e mezz[ao])?(?=\\b)`, (m, a, z) => { const n = numero(m[1]) * 7; if (m[2]) return dice('giorni', [n + 3, n + 4].filter(i => i <= d2), a, z, { forse: true }); if (re('^' + LIMITE, '').test(m[0]) && !prima(a, 'non')) return dice('giorni', [], a, z, { forse: true }); durata(n, a, z, n > d2 ? { v: [d2] } : {}); });
    // "7 giorni e 6 notti" si dice una volta sola
    trova(`\\b${N} giorni(?:,| e|/) ?${N} notti\\b`, (m, a, z) => durata(numero(m[1]), a, z));
    trova(`(?:\\b${LIMITE} )?\\b${N} ?(giorni|gg|notti)\\b(?= (di|al|in) (?!viaggio|vacanza|ferie)[a-z]+)?`, (m, a, z) => { const n = numero(m[1]) + (m[2] === 'notti' ? 1 : 0); if (re('^' + LIMITE, '').test(m[0]) && !prima(a, 'non')) return dice('giorni', [], a, z, { forse: true }); if (n < d1 && m[3]) return dice('giorni', [], a, z, { forse: true, parte: true }); durata(n, a, z); });
    trova(`\\b${N} mes[ei]\\b|\\btutto il mese\\b`, (m, a, z) => dice('giorni', [], a, z, { lungo: true, forse: true }));
    // "Ho 14 giorni ma ne bastano 9", "facciamone 10": due numeri, sceglie la persona
    if (voci.giorni.length) trova(`\\b(?:ne (?:[a-z]+ ){1,3}|(?:facciamo|prendiamo|usiamo)(?:ne)? |(?:(?:divent)(?:o|iamo|ano)|(?:arriv)(?:o|iamo) a|fanno|farebbero) )(?:solo |al massimo |circa )?${N}\\b(?! ?(?:person|adult|bambin|euro|ann|or[ae]\\b|volt))`, (m, a, z) => { const n = numero(m[1]); if (n < 2) return false; dice('giorni', n < d1 || n > d2 || voci.giorni.some(y => y.corto) && !/^divent/.test(m[0]) ? [] : n, a, z, { forse: true }); if (n >= d1 && n <= d2 && !voci.giorni.some(y => y.v.includes(n))) for (const y of voci.giorni) y.forse = true; });
    trova(/\b(?:qualche giorn\w+|pochi giorni|alcuni giorni|un paio di giorni)\b/g, (m, a, z) => dice('giorni', [], a, z, { forse: true }));
    trova(/\bsettimana\b/g, (m, a, z) => prima(a, 'la|alla|a|ogni|in') ? false : durata(7, a, z));

    // ——— quando ———
    trova(`\\b(?:da|tra|fra) (?:fine |inizio |meta )?${M} (?:a|ad|e) (?:fine |inizio |meta )?${M}\\b`, (m, a, z) => { const m1 = mese(m[1]), m2 = mese(m[2]), L = []; for (let i = m1; ; i = i % 12 + 1) { L.push(i); if (i === m2) break; } if (!nega(a)) dice('mese', L, a, z, { forse: true }); });
    trova(`(?:\\b(?:a|ad|in|di|per|nel|verso|fine|a fine|inizio|a inizio|meta|a meta|(?:ai |i )?primi di|il mese di) )*\\b${M}(?: 20\\d\\d)?\\b`, (m, a, z) => { const w = a + m[0].search(re(`\\b${M}`)); if (nega(a) || nega(w)) return dice('mese', [], a, z, { forse: true, tranne: mese(m[1]) }); if (prima(a, 'dopo|entro|prima|fino|oltre') || /^(?:da|dopo|entro|oltre) /.test(m[0]) || /^ in poi/.test(t.slice(z))) return dice('mese', [], a, z, { forse: true }); dice('mese', mese(m[1]), a, z); });
    for (const [r, L] of [["(?:(?:a|per|di|sotto) )?(?:le vacanze di )?natal\\w+", [12]], ['(?:a |per |di |e )?capodanno', [12, 1]], ['(?:a |per |di |le vacanze di )*pasqua\\w*', [3, 4]], ['(?:a )?ferragosto', [8]], ['(?:a |per |ad )?(?:ognissanti|tutti i santi)', [10, 11]], ["(?:all'|la |per la )?(?:epifania|befana)", [1]], ['(?:a )?san valentino', [2]], ['(?:a )?carnevale', [2, 3]], ['(?:a |ad )?halloween', [10]], ["(?:per l'|all'|dell')immacolata", [12]], ["(?:in |a |d'|questa |di )*primavera", [3, 4, 5]], ["(?:in |d'|quest'|l'|per l')*estate|estiv[oaie]", [6, 7, 8]], ["(?:in |d'|quest'|l')*autunno|autunnal[ei]", [9, 10, 11]], ["(?:in |d'|quest'|l')*inverno|invernal[ei]", [12, 1, 2]]])
      trova(`\\b(?:${r})\\b`, (m, a, z) => { const no = nega(a) || prima(a, 'dopo|prima d[i\'eo]l*a?|prima|entro'); dice('mese', no ? [] : L, a, z, L.length > 1 || no ? { forse: true } : {}); });
    trova(/\bflessibil\w*(?: (?:sul mese|sulle date|con le date|sul periodo|come date|nelle date))?(?! (?:sul|con il|sui|nel|con i) (?:budget|prezzo|giorni|numero|costo))|\b(?:in |un )?(?:qualsiasi|qualunque) (?:mese|periodo|momento|data)\b|\bnon import\w+ (?:quando|il mese|il periodo)\b|\bquando (?:vuoi|volete|capita|conviene|costa meno|si spende meno)\b|\b(?:date|periodo) (?:liber|apert)\w+/g, (m, a, z) => nega(a) || /\bnon siamo $/.test(t.slice(0, a)) ? false : dice('mese', 0, a, z));

    // ——— auto ———
    const ALTRO_MEZZO = /\b(?:(?:la |l')?(?:nostra|mia|propria) (?:auto|macchina)|(?:auto|macchina) (?:nostra|propria))\b/g; trova(ALTRO_MEZZO, (m, a, z) => { x.altro.push({ per: scritto(a, z), che: 'mezzo' }); });
    let conAuto = false; const IN_AUTO = /\b(?:(?:un |una )?(?:viaggio |vacanza )?(?:on the road|road trip)|(?:un )?(?:viaggi)(?:o|are) in (?:auto|macchina)|girare (?:tutto )?in (?:auto|macchina)|con (?:l'|la |una |un')?(?:auto|macchina) a noleggio|(?:(?:mi|ci|gli|le) )?piace (?:molto |tanto )?guidare|guidare (?:mi|ci) piace|(?:ador|am)\w+ guidare)\b(?! (?:tropp|cosi tant|un po' meno|meno|poco))/g;
    trova(IN_AUTO, (m, a, z) => { if (nega(a) || UN_ALTRO.test(t.slice(pezzo(a, z)[0], a)) && !/piace|ama|ador/.test(m[0])) return false; conAuto = true; x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['auto'] }); });
    trova(/\b(?:con |in )?(?:l'|la |una |un')?(?:auto|macchina) a noleggio\b|\bnoleggi\w+ (?:l'|la |una |un'|un )?(?:auto|macchina|suv)\b|\bon the road\b/g, (m, a) => { if (nega(a)) return false; conAuto = true; });
    // «Non voglio guidare di notte»: non è senza auto, e non è un desiderio
    trova(/\b(?:non|niente|mai|senza|evit\w+) (?:[a-z]+ ){0,3}?(?:guidare|guida|guidiamo|guido) (?:di notte|la notte|al buio|di sera|la sera|a sinistra)\b/g, (m, a, z) => { x.dubbi.push(scritto(a, z)); });
    const TROPPO = '(?! ?(?:tant|tropp|molt|per |a lungo|ogni|cosi|di notte|la notte|al buio|di sera|la sera|a sinistra|contromano|(?:in|nel|nella|sul|sulla|sulle|su|con) (?:citta|centro|montagna|autostrada|neve|la neve|la pioggia|il ghiaccio|strad\\w+|traffico)|un camper|un furgone|un pulmino|piu di|piu che|il giusto))', guida = (a, z) => { const [i, f] = pezzo(a, z), pre = t.slice(i, a); if (SE.test(pre) || /^ no\b/.test(t.slice(z, f)) || /^ (?:mi sent|ci sent|mi perd|(?:sono|siamo) pers|come (?:si fa|facci)|e (?:un problema|dura|impossib|difficil|un casino))/.test(t.slice(z, f)) || /^ non (?:and|si|poss|ci |mi |riesc|viv|sapp|vogl)/.test(t.slice(z, f)) || IO_SI.test(t.slice(f)) || IO_SI.test(t.slice(z)) || re(`(?:\\b${CARO}|\\blei|\\blui) $`, '').test(pre) && /^non /.test(t.slice(a))) return void (incerti.push(a), rifiutati.push([i, f])); x.senza ||= { v: true, per: scritto(a, z) }; };
    trova(`\\b(?:senza|niente|no|nessuna|zero|evitando|(?:preferirei|preferiremmo|preferisco|preferiamo) non|non (?:voglio|vogliamo|vorrei|vorremmo|posso|possiamo)) (?:l'|la |un'|una |usare (?:l'|la )?|prendere (?:l'|la )?|noleggiare (?:l'|la |un'|una )?|(?:auto|macchina) o )?(?:auto(?:mobile)?|macchina|guidare)(?: a noleggio)?\\b${TROPPO}|\\bnon (?:serv\\w+|occorr\\w+|(?:ci )?(?:sia|e) bisogno (?:di|del)\\w*|si debba|si deve)(?: usare| avere| prendere)? ?(?:l'|la |un'|una )?(?:auto|macchina|guidare)\\b${TROPPO}|\\b(?:non|nessuno)(?: di noi)?(?: si)? (?:vogliamo |voglio |vorremmo |vorrei |posso |possiamo |sappiamo |sa |so |vuole |puo |(?:mi|ci) va di |(?:ho|abbiamo) voglia di |me la sento di )?(?:guido|guidiamo|guidare|guida|guidiate)\\b${TROPPO}|\\b(?:non (?:ho|abbiamo)(?: piu)?|ne \\w+ ne \\w+(?: \\w+)? (?:ho|ha|abbiamo|hanno)|nessuno (?:di noi )?ha|senza) (?:la )?patente\\b|\\b(?:ritirat\\w+|sospes\\w+|tolt\\w+) la patente\\b|\\bpatente (?:ritirata|sospesa|scaduta)\\b|\\b(?:la macchina|l'auto|l'automobile) non la (?:tocc|us|prend|vogl|guid|noleggi)\\w+|\\bguidare (?:proprio )?non (?:mi|ci) va\\b(?! (?:di |bene|male))`, (m, a, z) => guida(a, z));
    if (!conAuto) trova(/\b(?:(?:girare |muoverci |muovermi |spostarci |spostarmi |viaggiare )?(?:in treno|in (?:auto)?bus|in pullman|in corriera|con i mezzi pubblici|coi mezzi pubblici|con i mezzi|coi mezzi|con (?:i )?trasporti pubblici)|solo (?:con |in )?(?:i |il )?(?:tren[oi]|(?:auto)?bus|mezzi|pullman)|(?:vorr\w+|vogl\w+|preferi\w+|meglio|useremo|usiamo|usare|prendere|prendiamo) (?:usare |prendere )?(?:il |i |gli )?(?:tren[oi]|(?:mezzi)(?: pubblici)?|bus|autobus|pullman))\b/g, (m, a, z) => nega(a) ? false : guida(a, z));

    // ——— clima ———
    const VA = z => /^ (?:ok|va bene|(?:non|nessun) )/.test(t.slice(z, pezzo(z - 1, z)[1])) ? { forse: true } : {};   // "freddo ok" lo accetta, non lo chiede
    const [t1, t2] = R.tmax_c, fascia = n => n < t1 ? 0 : n < t2 ? 1 : 2, NO = `(?:nemmeno |neanche |neppure |ne |non (?:(?:c'e|ci (?:sia|siano|sono|sara)|fa|faccia|fara|sia|e) (?:mai |piu )?(?:la |il )?)?${FRA}|niente |no |senza |odi\\w+ |detest\\w* |soffr\\w+ |fug\\w+ |scapp\\w+ |stanc\\w+ |stuf\\w+ |lontan\\w+ )(?:il |l'|al |dal |dall'|del |dell'|di |i |un |posti |posto |clima |paese |troppo |lontano dal )*`, TANTO = '(?:troppo|tanto|molto|esageratamente)';
    // "Odio il freddo ma anche il caldo" e "non temiamo il freddo": la prima parola da sola direbbe il contrario
    trova(/\b(?:odi\w+|detest\w*|non (?:sopport|toller|regg|am)\w+) (?:il |i )?(?:freddo|caldo) (?:e|ma|e pure|ma pure|e anche|ma anche|come)(?: (?:anche|pure|nemmeno|neanche))? (?:il |i )?(?:freddo|caldo)\b/g, (m, a, z) => dice('clima', 1, a, z));
    trova(/\bnon (?:(?:ci|mi) (?:dispiace|spaventa|pesa|da fastidio|fa paura)|temiamo|temo|abbiamo paura del|ho paura del) (?:il |del |un po' di )?(freddo|caldo)\b/g, (m, a, z) => dice('clima', m[1] === 'freddo' ? [0, 1] : [1, 2], a, z));
    // "Sotto i 25 gradi" non è 25; "40 gradi non li reggo" è il contrario di 40; l'acqua a 25 gradi non è l'aria
    const NUMG = '(\\d{1,2}|venti\\w*|trenta\\w*|quindici|dieci|quaranta)', fino = n => Array.from({ length: fascia(n - 1) + 1 }, (_, i) => i), da_ = n => Array.from({ length: 3 - fascia(n) }, (_, i) => fascia(n) + i), piu = (V, a, z) => dice('clima', V, a, z, V.length > 1 ? { forse: true } : {});
    trova(`\\b(?:(?:non|mai) )?(?:sotto|meno di|massimo|al massimo|max|(?:non|mai) (?:piu di|oltre|sopra)|fino a)(?: a)?(?: i| ai)? ${NUMG} ?(?:gradi|°)|\\b(?:stare|restare|temperatur\\w+) (?:sotto|entro) (?:i |ai )?${NUMG}(?! ?[a-z]*(?:giorn|euro|person|or[ae]))\\b`, (m, a, z) => { if (prima(a, 'acqua|acqua a|mare|mare a')) return; const n = numero(m[1] || m[2]); if (n == null) return false; if (/^(?:non|mai) (?:sotto|meno)/.test(m[0])) return void piu(da_(n), a, z); piu(fino(n), a, z); });
    trova(`\\b(?:super\\w+|passa\\w*) (?:i |ai )?${NUMG} ?(?:gradi|°)`, (m, a, z) => { const n = numero(m[1]); if (n == null) return false; dice('clima', [], a, z, { forse: true, libera: true }); incerti.push(a); });
    trova(`\\b(?:sopra|oltre|almeno|piu di|minimo)(?: i| ai)? ${NUMG} ?(?:gradi|°)`, (m, a, z) => { if (prima(a, 'acqua|acqua a|mare|mare a')) return; const n = numero(m[1]); if (n == null) return false; piu(da_(n), a, z); });
    trova(`\\b${NUMG} ?(?:gradi|°)(?: [a-z']+){0,2} (?:non (?:li|ci|mi|fa|fanno|e|sono) ?\\w*|son\\w* tropp\\w+|e tropp\\w+|anche no)|\\b(?:non (?:reggo|reggiamo|sopporto|sopportiamo|voglio|vogliamo|vorrei|vorremmo)|soffr\\w+)(?: i)? ${NUMG} ?(?:gradi|°)`, (m, a, z) => { const n = numero(m[1] || m[2]); if (n == null) return false; dice('clima', [0, 1, 2].filter(k => k !== fascia(n)), a, z, { forse: true }); });
    trova(`(?:\\b(?:sui|sopra i|circa|intorno ai|almeno|tra i|fra i|con) )*\\b(\\d{1,2}|venti\\w*|trenta\\w*|quindici|dieci|quaranta)(?:\\s*(?:-|/|e i|e|o)\\s*(\\d{1,2}|venti\\w*|trenta\\w*|quindici))? ?(?:gradi|°)`, (m, a, z) => { const L = [m[1], m[2]].filter(Boolean).map(numero); if (prima(a, 'acqua|acqua a|mare|mare a')) return; if (L.some(n => n == null)) return false; const V = [...new Set(L.map(fascia))]; dice('clima', V, a, z, V.length > 1 ? { forse: true } : {}); });
    trova(`(?:\\b(?:non (?:sopport|toller|regg|am)\\w+|odi\\w+|detest\\w+) )?\\b(?:ne|non) (?:il )?(?:${TANTO} )?(?:cald\\w+|fredd\\w+),? (?:e |ne |o )(?:ne |non )?(?:il )?(?:${TANTO} )?(?:cald\\w+|fredd\\w+)\\b`, (m, a, z) => dice('clima', 1, a, z));
    trova(`\\bnon (?:fa\\w* |sia |essere |vogliamo |voglio |un |posti? )*${TANTO} (?:cald|fredd)\\w+|\\bsenza ${TANTO} (?:cald|fredd)o|\\bpoco (?:cald|fredd)o|\\b(?:cald|fredd)\\w+ (?:ma )?non (?:troppo|esagerat\\w+)`, (m, a, z) => /fredd/.test(m[0]) && /\bneve\b|\bnevic/.test(t) ? dice('clima', [0, 1], a, z, { forse: true }) : dice('clima', 1, a, z));   // «neve sì ma non troppo freddo» non è mite
    // "Dove non si muore di caldo", "col caldo divento uno straccio": non lo vuole. Fra mite e l'opposto sceglie la persona
    trova(/\b(?:non|senza) (?:(?:si|ci|mi|voglio|vogliamo|vorrei|vorremmo) )*(?:muoi|muor|mor|crep|schiatt|soffoc|scopp)\w* (?:dal |di |per il |del )(?:gran |troppo )?(caldo|freddo|afa)\b|\bcol (?:gran |troppo )?(caldo|freddo) (?:(?:mi|ci) (?:sent\w+ male|sciol\w+|spen\w+|blocc\w+)|(?:io )?(?:divento uno|diventiamo degli) stracc\w+|sto male|stiamo male|sveng\w+|croll\w+|non (?:vivo|viviamo|dormo|dormiamo|ragiono))\b/g, (m, a, z) => dice('clima', (m[1] || m[2]) === 'freddo' ? [1, 2] : [0, 1], a, z, { forse: true }));
    trova(/\b(?:cald[oa] no,? (?:e |ma |nemmeno )*fredd[oa] no|fredd[oa] no,? (?:e |ma |nemmeno )*cald[oa] no)\b/g, (m, a, z) => dice('clima', 1, a, z));
    trova(/\b(?:dove|che) nevic\w+\b/g, (m, a, z) => dice('clima', 0, a, z));
    trova(/\b(?:battere i denti|vin brule|cioccolat[ae] cald[ae]|pupazz[oi] di neve)\b/g, (m, a, z) => dice('clima', 0, a, z));
    trova(`\\b${NO}(?:cald\\w+|afa)\\b`, (m, a, z) => dice('clima', [0, 1], a, z, { forse: true })); trova(/\b(?:in |stare in )(?:costume|maglietta|infradito|maniche corte)\b(?! d)/g, (m, a, z) => dice('clima', 2, a, z, { forse: true, ai: [1, 2] }));
    trova(`\\b${NO}(?:fredd\\w+|gelo|neve)`, (m, a, z) => dice('clima', [1, 2], a, z, { forse: true }));
    trova(/\b(?:clima |temperature? |tempo )?(?:mit[ei]|temperat[oi]|tiepid\w+|primaveril[ei]|piacevoli|gradevoli)\b/g, (m, a, z) => /^(?:piacevoli|gradevoli)/.test(m[0]) ? false : dice('clima', 1, a, z));
    trova(/\b(?:al |clima |posti? )?fresc[oaih]\w*/g, (m, a, z) => dice('clima', [0, 1], a, z, { forse: true }));
    trova(/\b(?:al |il |clima |posti? |mare |paes[ei] |temperature )?(?:cald[oaie]|caldissim\w+|torrid\w+|tropical[ei]|temperature alte)\b/g, (m, a, z) => prima(a, "bagn[oi]|acqu[ae]|cioccolat\\w+|piatt[oi]|vin[oi]|terme|sorgent[ei]|docc[ie]a?") ? false : (dice('clima', 2, a, z, VA(z)), /mare/.test(m[0]) ? 'resta' : undefined));
    trova(/\b(?:al |il |la |clima |posti? |paes[ei] )?(?:fredd[oaie]|gelid\w+|gelo|neve|innevat\w+|sotto ?zero)\b/g, (m, a, z) => dice('clima', 0, a, z, VA(z)));
    trova(/\b(?:al |il |con il |col )?(?:sole|soleggiat\w+)\b/g, (m, a, z) => prima(a, 'da') ? undefined : dice('clima', [1, 2], a, z, { forse: true }));

    // ——— selvaggio o comodo ———
    trova(/\b(?:una )?via di mezzo (?:fra|tra) (?:un |l'|il )?(?:ostell|tend|campegg|pension)\w* e (?:un |il )?(?:grand hotel|hotel|albergo|resort|cinque stelle|5 stelle)(?: di lusso| (?:a )?(?:cinque|5) stelle)?/g, (m, a, z) => dice('budget', 1, a, z));
    // «Io vorrei il caldo, lui il fresco: una via di mezzo?» parla del tempo
    const mezzo = t.match(/\b(?:una )?via di mezzo\b/), intorno = mezzo ? t.slice(Math.max(0, mezzo.index - 90), mezzo.index + 60) : '';
    if (mezzo && !/\b(?:selvagg|comod|natura|avventur)\w*/.test(intorno)) { const k = /\b(?:soldi|budget|spes[ae]|prezz[oi]|spend\w+)\b/.test(intorno) ? 'budget' : /\b(?:km|chilometri|cammin\w+|a piedi|trek\w*|pigr\w+)\b/.test(intorno) ? 'fatica' : ''; if (k) trova(/\b(?:una )?via di mezzo\b/g, (m, a, z) => { dice(k, k === 'budget' ? 1 : 3, a, z); }); }
    if (/\bcald\w+/.test(t) && /\b(?:fresc|fredd)\w+/.test(t) && !/\b(?:selvagg|comod|natura|citta|avventur|ostell|hotel)\w*/.test(t)) trova(/\b(?:una )?via di mezzo\b/g, (m, a, z) => { voci.clima.length = 0; dice('clima', 1, a, z); });
    trova(/\b(?:una )?via di mezzo\b|\bun po'? di (?:citta|paes\w+|borgh\w+|comodita) e un po'? di (?:natura|bosc\w+|montagn\w+|avventura)\b|\bun po'? di (?:natura|bosc\w+|montagn\w+|avventura) e un po'? di (?:citta|paes\w+|borgh\w+|comodita)\b|\bun po'? (?:selvagg|comod)\w+ (?:e|ma) un po'? (?:selvagg|comod)\w+/g, (m, a, z) => dice('selvaggio', 3, a, z));
    trova(re(`\\b(?:non|niente|senza) ${FRA}(?:di )?(?:troppo )?selvagg\\w+`), (m, a, z) => dice('selvaggio', /troppo/.test(m[0]) ? [2, 3] : [1, 2], a, z, { forse: true }));
    trova(re(`\\b(?:non|niente|senza) ${FRA}(?:troppe |tante )?comod\\w+`), (m, a, z) => dice('selvaggio', [3, 4, 5], a, z, { forse: true }));
    trova(/\blontan\w+ da tutt\w+|\blontan\w+ da (?:ogni|qualsiasi|qualunque) (?:luc|rumor|strad|cas|citt|paes)\w+|\bin mezzo al nulla|\bfuori dal mondo|\b(?:sperdut|remot|isolat)[oaie]\b|\b(?:dove )?non (?:c'e|ci sia|va|vada|si vede|passa) (?:mai )?nessuno\b|\bsenza (?:vedere|incontrare) (?:mai )?nessuno\b/g, (m, a, z) => dice('selvaggio', 5, a, z));
    // Immagini di campagna: "svegliarci con le mucche", "addormentarci con i grilli". Quanto selvaggio non si sa, ma comodo no: l'AI sceglie solo fra queste. La parola resta da leggere. "Formaggio di capra" è cibo
    trova(/\b(?:(?:mucc)(?:a|he)|vacche|pecor[ae]|capr[ae]|caprett\w+|(?:asin)(?:o|i|ell\w+)|gall(?:o|i)|galline|grill[oi]|cical[ae]|lucciol[ae]|civett[ae]|gufi|cinghial[ei]|cervi|marmott[ae]|pastor[ei]|pascol[oi]|malg[ah]e?|fienil[ei]|stall[ae]|stufa a legna|cielo stellato|via lattea|(?:guard\w+|cont\w+|sotto|vedere) (?:le )?stelle|luci intorno)\b/g, (m, a, z) => prima(a, 'di|al|alla') && /^(?:mucc|vacc|pecor|capr|asin|cingh|cerv|gall)/.test(m[0]) ? 'resta' : (dice('selvaggio', [3, 4, 5], a, z, { forse: true, immagine: true }), 'resta'));
    trova(/\b(?:in mezzo|immers\w+|dentro|persi|circondat\w+) (?:a|al|alla|alle|ai|agli|nella|nel|nei|nelle|dalla|dal|dai|dalle)(?: \w+)? (?:natura|bosc\w+|forest\w+|montagn\w+|mont[ei]|verde|giungla)\b/g, (m, a, z) => (dice('selvaggio', [4, 5], a, z, { forse: true }), 'resta'));
    trova(/\b(?:natura |posti? |molto )?(?:selvagg\w+|wild|incontaminat\w+)\b/g, (m, a, z) => { dice('selvaggio', [4, 5], a, z, { meglio: 4 }); if (/^natura/.test(m[0]) && !nega(a) && !giudizio('voglie', a, z)) x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['natura'] }); });
    trova(/\b(?:lontan\w+ dal(?:la folla|la gente|le folle|(?: turismo)(?: di massa)?| caos)|(?:poc|men|nient|no|senza|zero|pochissim)\w* (?:turist\w*|folla|gente)|poco turistic\w+|niente di (?:troppo |cosi |molto )?turistic\w+|(?:che )?non (?:sia |siano |troppo |molto |cosi |tanto )+turistic\w+|fuori (?:dai?|dalle) (?:giri|percorsi|rotte|sentieri|strade) (?:piu )?(?:turistic|battut)\w+|fuori dai (?:soliti (?:giri|posti|percorsi)|(?:giri|percorsi) soliti)|(?:dove|che) non (?:conosce|conoscono|ci va|va|c'e) (?:quasi |ancora )?nessuno|(?:poco conosciut|sconosciut)[oaie](?: ai (?:piu|turisti))?|(?:stacc\w+|scapp\w+|fugg\w+|fuga) (?:via )?da tutto(?: e (?:da )?tutti)?|(?:(?:di|in|nel|per il|il) )?silenzio(?: assoluto| totale| piu totale)?|(?:post[oi]|luog\w+|angol\w+|spiagg\w+|natura) silenzios[oaie]|avventur\w+)\b/g, (m, a, z) => { dice('selvaggio', [4, 5], a, z, { forse: true }); });
    trova(/\bdove (?:la gente|gli altri|i turisti) non (?:va|vanno|arriv\w+)\b|\bsacco a pelo\b|\bdormire in (?:tenda|rifugio|bivacco)\b/g, (m, a, z) => dice('selvaggio', [4, 5], a, z, { meglio: 4 }));
    trova(/\b(?:comod[oaiei]\w*|comodita|com?nfort\w*|comfort\w*)\b/g, (m, a, z) => dice('selvaggio', [1, 2], a, z, { meglio: 2 }));

    // ——— fatica ———
    const CAMMINA = '(?:cammin|passeggi)\\w+', FACILE = '(?:facil|brev|legger|tranquill|semplic|cort)\\w+';
    trova(/\b(?:non|nn) (?:(?:mi|ci) (?:va|piace|sento|sentiamo)|ho voglia|abbiamo voglia) (?:(?:di|tanto|molto) )*(?:camminare|fare (?:camminate|fatica|sforzi)|stancar\w+) ?(?:troppo|tanto|molto|a lungo|lunghe)?/g, (m, a, z) => dice('fatica', [1, 2], a, z, { meglio: 2 }));
    trova(/\bdislivell[oi] (?:ok|va bene|nessun problema|non (?:e un problema|ci spavent\w+|mi spavent\w+))/g, (m, a, z) => dice('fatica', [4, 5], a, z, { forse: true }));
    trova(/\btemperatur[ae] (?:sopportabil|gradevol|umane?|accettabil|piacevol)\w*/g, (m, a, z) => dice('clima', [0, 1], a, z, { forse: true }));
    trova(/\b(?:(?:il )?(?:mese|periodo)|(?:le )?date) (?:(?:e|sono|mi e|ci e) )?(?:indifferent|qualsiasi|qualunque|a piacere|da decidere)\w*\b/g, () => undefined);
    // Lo zaino in spalla: spesa bassa, se non si dice altro
    trova(/\b(?:(?:viagg\w+|vacanz\w+|giro|part\w+|andare) )?(?:(?:con )?(?:lo )?zaino in spalla|zaino e (?:ostell\w+|tenda|via)|con (?:lo |uno |il nostro )?zaino|zaini in spalla|con gli zaini|backpack\w*|da backpacker|saccopelist\w+|(?:con il |col )?sacco a pelo)\b(?! (?:legger|piccol|del bambin|porta))/g, (m, a, z) => { if (nega(a) || /\b(?:meno|basta|poco|piu) $/.test(t.slice(0, a)) || /\b(?:trek\w*|cammin\w+|sentier\w+|escursion\w*|rifugi\w*)\b/.test(t)) return false; dice('budget', [0, 1], a, z, { meglio: 0 }); });
    trova(/\b(?:con|insieme a|portiamo|porto|siamo) (?:i |le |la |il |due |anche i )?(?:mie[i]? |nostr[ie] |mi[ao] |nostr[ao] )?(?:(?:genitori|suocer[ioae]|zi[aeio]?|amic[ih]e?|mamma|padre|madre|coppi[ae]) )?(?:di )?(?:ultra)?(?:settant|ottant|novant)enn[ei]\b/g, (m, a, z) => { dice('fatica', [1, 2], a, z, { forse: true }); });
    // «Con i nonni»: si cammina poco. Una nonna sola contata fra gli altri non basta
    trova(/\b(?:con|insieme a|portiamo|porto) (?:i |anche i |i miei |i nostri )(?:nonni|genitori anziani)\b/g, (m, a, z) => dice('fatica', [1, 2], a, z, { forse: true }));
    trova(/\b(?:in )?(?:sedia a rotelle|carrozzina|carrozzella|passeggino)\b|\bdisabil\w+/g, (m, a, z) => { x.altro.push({ per: scritto(a, z), che: 'accesso' }); dice('fatica', 1, a, z, { forse: true }); });
    trova(/\bfatica (?:di )?([1-5])(?: su 5)?\b/g, (m, a, z) => dice('fatica', Number(m[1]), a, z));
    trova(re(`\\b(?:non|senza|niente) ${FRA}(?:cammin\\w+|fatic\\w+) (?:troppo|tanto|molto)|\\bsenza ${TANTO.replace(')', '|troppa)')} (?:fatica|camminare)|\\b(?:non|niente)(?: di| siamo| sono)? (?:troppo |molto |tanto )?(?:impegnativ|faticos|allenat|sportiv)\\w+|\\bpoco (?:impegnativ|faticos|allenat)\\w+`), (m, a, z) => dice('fatica', [1, 2], a, z, { forse: true }));
    trova(`\\b(?:(?:mi[ao] |la |il )${CARO} (?:che )?)?${CAMMINA} (?:molto |troppo |piuttosto |davvero )?(?:poco|male|a fatica|con fatica|lentamente|piano)\\b|\\b(?:poca|niente|nessuna|zero|senza|pochissima) (?:fatica|faticare|camminare|camminate)\\b|\\b(?:fatica|difficolta|problemi|dolor\\w+) (?:a|di|nel|per|quando) cammin\\w+|\\bcamminare (?:troppo )?(?:mi|ci) (?:pesa|stanca)\\b|\\b(?:non (?:ho|abbiamo)|nessuna|zero|senza|poca) (?:nessuna )?voglia di (?:fatic|cammin|stancar)\\w+|\\b(?:viaggi\\w*|vacanz\\w+) (?:molto |davvero )?poco faticos\\w+|\\bnon (?:(?:ci|mi|gli|le) piac\\w+ |poss\\w+ |riesc\\w+ a |puo |vogliamo |voglio |vuole )?cammin\\w+`, (m, a, z) => dice('fatica', [1, 2], a, z, { meglio: 1 }));
    trova(`\\b(?:passeggiat|camminat)\\w+(?: [a-z]+)? ${FACILE}|\\b${FACILE} (?:passeggiat|camminat)\\w+`, (m, a, z) => { dice('fatica', 2, a, z); if (/camminat/.test(m[0]) && !nega(a) && !giudizio('voglie', a, z)) x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['cammini'] }); });
    trova(/\b(?:molto|davvero|super) (?:impegnativ|faticos)\w+|\bdurissim\w+|\balpinis\w+|\bestrem[oaie]\b/g, (m, a, z) => dice('fatica', 5, a, z));
    trova(/\bmezza giornata a piedi\b|\bfatica media\b|\bdifficolta media\b|\bmedia difficolta\b/g, (m, a, z) => dice('fatica', 3, a, z));
    trova(/\b(?:impegnativ|allenat|sportiv|faticos)\w+/g, (m, a, z) => { dice('fatica', [4, 5], a, z, { meglio: 4 }); });
    // Come sta chi parte, e che vacanza vuole. "Siamo stanchi" sì, "stanchi del freddo" no; una nonna o un giorno di relax non bastano a rispondere per tutto il viaggio
    const PIANO = { meglio: 2 }, FORSE = { forse: true }, CORPO = '(?:ginocch\\w+|schiena|anca|cavigli\\w+|gamb[ae]|pied[ei]|cuore|menisco)';
    trova(/\b(?:(?:siamo|sono|mi sento|ci sentiamo) )?(?:(?:molto|cosi|troppo|davvero|sempre|piuttosto|un po'?) )?(?:stanco|stanca|stanchi|stanche|sfinit[oaie]|esaust[oaie]|spossat[oaie])(?: mort[oaie])?\b(?! (?:di|del|dello|della|dei|degli|delle) | dell')/g, (m, a, z) => prima(a, 'si|mi|ti|ci|vi') ? false : dice('fatica', [1, 2], a, z, PIANO));
    trova(/\b(?:(?:un|qualche|due|ultim\w+|mezza) giorn\w+ di|un po'? di|momenti di|anche|anche un po'? di|giornat[ae] di) (?:relax|riposo)\b/g, (m, a, z) => dice('fatica', [1, 2, 3], a, z, FORSE));
    trova(/\b(?:(?:viaggi\w*|vacanz\w+|settiman\w+) )?(?:relax|rilassant\w+|rilassarci|rilassarmi|rilassarsi|rilassare|rilassat[oaie]|riposo|riposarci|riposarmi|riposarsi|riposare|riposante|pigr[oaie]|poltrir\w*|ozio|oziare|in panciolle)\b/g, (m, a, z) => prima(a, "massagg\\w+|bagn\\w+|music\\w+|hotel|serat\\w+|cen[ae]|casa di") ? false : dice('fatica', [1, 2], a, z, PIANO));
    trova(/\b(?:siamo|sono|coppia di|noi)(?: (?:due|tre|tutti|un po'?|persone|ormai|gia|molto|abbastanza|piuttosto))* anzian\w+|\bnon (?:siamo|sono) piu (?:tanto |cosi |dei |dei? )?(?:giovan|ragazz)\w+/g, (m, a, z) => dice('fatica', [1, 2], a, z, PIANO));
    trova(`\\b(?:(?:moglie|compagna|ragazza|fidanzata|sorella|figlia|amica|lei|io) (?:e |sono )?|sono )(?:gia |quasi )?(?:al|nel) (?:secondo|terzo|quarto|quinto|sesto|settimo|ottavo) mese(?: di gravidanza)?\\b`, (m, a, z) => dice('fatica', [1, 2], a, z, FORSE));
    trova(/\banzian\w+\b|\bincinta\b|\bin gravidanza\b/g, (m, a, z) => (dice('fatica', [1, 2], a, z, FORSE), 'resta'));
    trova(`\\b(?:(?:problem\\w+|dolor\\w+|operat\\w+|mal[ei]?) (?:a|al|alla|alle|ai|all'|di|con il|con la) ?(?:un |una |il |la |le )?${CORPO}|(?:un |il |la |le |una )?${CORPO}(?: \\w+)? (?:operat|malat|malandat|rott|fragil|dolorant|sofferent|delicat|fuori uso)\\w*)`, (m, a, z) => dice('fatica', [1, 2], a, z, { meglio: 1 }));
    trova(/\b(?:(?:ha|hanno|ho|abbiamo) (?:gia |quasi )?\d\d anni,? (?:e|ed) )?(?:(?:si )?cammin\w+|(?:va|vanno|gira|girano) in giro|si (?:muov\w+|aiut\w+))?(?: (?:piano|lentamente|solo|sempre|ancora|bene|male))* ?\b(?:col|con il|con un|con le|con la|usa il|usa un|usa le|usa la|ha il|serve il) (?:bastone|stampelle|stampella|deambulatore|girello)\b(?! (?:da|per) )/g, (m, a, z) => dice('fatica', [1, 2], a, z, { meglio: 1 }));
    trova(/\b(?:poltron\w+|(?:amac)(?:a|he)|sedia a dondolo)\b/g, (m, a, z) => dice('fatica', [1, 2], a, z, PIANO));
    trova(re(`\\b(?:niente|senza|no|evit\\w+|non (?:ce la (?:fa|faccio|facciamo) (?:a|con) |riesc\\w+ a fare |poss\\w+ fare |puo fare |regg\\w+ |vogliamo |voglio |fa |facciamo ))\\s*${FRA}(?:salit\\w+|dislivell\\w+|scalinat\\w+|sforz\\w+|faticat\\w+)`), (m, a, z) => dice('fatica', [1, 2], a, z, { meglio: 1 }));
    trova(/\bnon ce la (?:fa|faccio|facciamo) a cammin\w+|\b(?:non (?:vogli\w+|vorr\w+|dobbiamo|devo)|senza) (?:stancar|affaticar)\w+(?: troppo)?|\b(?:si|mi|ci) stanc\w+ (?:presto|subito|facilmente|in fretta)\b/g, (m, a, z) => /guid/.test(t.slice(Math.max(0, a - 40), a)) ? false : dice('fatica', [1, 2], a, z, { meglio: 1 }));
    trova(/\bzero sbatt\w+|\bsolo chill\b|\b(?:non )?fare niente\b/g, (m, a, z) => dice('fatica', [1, 2], a, z, { meglio: 1 }));
    trova(/\b(?:niente|senza|no) sport\b|\b(?:viaggi\w*|vacanz\w+|ritm[oi]|giro|settiman\w+|itinerari\w*|giornat\w+)(?: \w+)? (?:tranquill\w+|rilassat\w+|lent[oaie])\b|\bcon (?:molta )?calma\b|\bsenza (?:fretta|corse|correre|stress)\b/g, (m, a, z) => dice('fatica', [1, 2], a, z, FORSE));
    trova(/\btranquill[oa]\b/g, (m, a, z) => /\b(?:vacanz\w+|viaggi\w*|settimana)\b[^.;!?]{0,40}, ?(?:molto )?$/.test(t.slice(0, a)) ? dice('fatica', [1, 2], a, z, FORSE) : false);
    // Scarponi, chilometri a piedi, "camminiamo tutti i giorni": non dice quanto, ma poco no
    trova(/\bscarpon\w+(?: ai piedi)?\b/g, (m, a, z) => { dice('fatica', [3, 4, 5], a, z, FORSE); if (!nega(a) && !giudizio('voglie', a, z)) x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['cammini'] }); });
    trova(/\b(?:in (?:gran )?forma|in gamba|arzill\w+|(?:vacanz\w+|viaggi\w*|persone|siamo|sono) (?:molto )?attiv[oaie])\b/g, (m, a, z) => dice('fatica', [3, 4], a, z, FORSE));
    trova(/\bcammin\w+ (?:tantissimo|moltissimo|tutti i giorni|ogni giorno|tutto il giorno|per ore)\b/g, (m, a, z) => (dice('fatica', [3, 4, 5], a, z, FORSE), 'resta'));
    // Facili o dure: "trekking leggero", "escursioni impegnative". La parola resta anche un desiderio
    // Le terme e gli animali da vedere: due desideri che parole.js non conosce, perché «Cambia qualcosa» non li ha. «Abbiamo animali» e «allergico agli animali» no
    // I ciliegi fioriscono in Giappone all'inizio di aprile; «isole greche» vuol dire Creta, l'unica che abbiamo. Chi le ha già viste o non le vuole non le cerca
    trova(/\b(?:(?:la |per la |vedere la )?fioritura (?:dei|di)|(?:i |dei )?fiori d(?:i|ei|el)|(?:i |dei )) ?(?:ciliegio|ciliegi)\b(?: in fiore)?|\b(?:l')?hanami\b/g, (m, a, z) => { if (nominato('giappone-kansai', a, z) === false) return false; dice('mese', 4, a, z, { forse: true }); });
    trova(/\b(?:(?:una |un'|un |le |delle |nelle |sulle |alle |in |su |qualche )+)?(?:isol[ae] (?:greca|greche|della grecia)|(?:le )?cicladi|dodecaneso)\b/g, (m, a, z) => nominato('creta', a, z));
    // «Siamo in pensione»: dice chi sono, non che cosa vogliono
    trova(/\b(?:(?:siamo|sono|ormai|gia|e) )*(?:(?:in pensione)|pensionat[oaie])\b(?! (?:completa|familiare))/g, () => undefined);
    // L'aurora si cerca solo dove il catalogo ce l'ha: si dice la meta, e fa freddo
    trova(/\b(?:(?:l'|un'|un |le |la )?(?:aurora boreale|aurore boreali|aurora|luci del nord|northern lights))\b/g, (m, a, z) => { const D = nega(a) || giudizio('voglie', a, z) ? [] : cat?.destinazioni?.filter(D => Object.values(D.blocks).some(b => b.category === 'aurora')) || []; if (!D.length) return false; dice('clima', 0, a, z); for (const { id } of D) if (!x.mete.some(m => m.id === id)) x.mete.push({ id, per: scritto(a, z), largo: true }); });
    for (const [k, q] of [['barca', /\b(?:(?:una |un |delle |qualche |fare (?:una |un )?)?(?:gita|gite|giro|giri|escursione|escursioni|uscita|uscite) in (?:barca|battello|kayak|canoa)|(?:andare|uscire|stare|un giorno|qualche giorno) in (?:barca)(?! a vela)|(?:in |la )?barca(?= ?(?:$|[,.;!]))|crocier[ae] (?:sul (?:fiume|nilo|lago)|nei fiordi))\b/g], ['antico', /\b(?:(?:la |le |di |delle )?(?:storia antica|antiche (?:rovine|civilta)|rovine(?: antiche)?|civilta antiche|siti archeologici|archeologia))\b/g], ['terme', /\b(?:(?:alle|le|delle|qualche|anche) )?(?:terme|bagn[oi] termal[ei]|acque termali|acque calde|bagni caldi|piscine termali|sorgenti calde|onsen)\b/g], ['animali', /\b(?:(?:vedere|osservare|incontrare|cercare|fotografare) (?:(?:le|i|gli|degli|delle|dei|tanti|qualche) )?(?:animali|balene|delfini|elefanti|pinguini|leopardi)|(?:un )?safari|animali selvatici|balene|delfini|elefanti|pinguini)\b/g]]) trova(q, (m, a, z) => { if (nega(a) || giudizio('voglie', a, z)) return false; x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: [k] }); });
    // Le cose che si nominano (abbina.js, COSE): quelle che parole.js non conosce si leggono qui, le altre restano anche un desiderio largo
    for (const [k, q, letta, no] of COSE_DETTE) for (const m of t.matchAll(q)) { const a = m.index + m[0].search(/\S/), z = m.index + m[0].length; const g = giudizio('voglie', a, z); if (no?.test(t.slice(0, z)) || nega(a) || g && !(g === 'boh' && /\bdove (?:(?:si|ci|c'e|sia|siano|sono|poss\w+|poter|vivono|nuotano|passano|ved\w+|incontr\w+) )*$/.test(t.slice(0, a)))) continue; const per = scritto(a, z).replace(/^(?:[,\s]+|[eo] )+/i, ''), y = x.altro.find(y => y.cose); if (!y) x.altro.push({ per, che: 'cosa', cose: [k] }); else if (!y.cose.includes(k)) { y.cose.push(k); y.per += ', ' + per; } if (letta && !v.slice(a, z).includes('#')) leva(a, z); }
    // Il volo corto: le ore si sanno dal catalogo (abbina.js, oreVolo). «Vicino al mare» è un'altra cosa, e chi l'aereo non lo prende proprio non si accontenta di un volo corto
    for (const q of VOLO) trova(q, (m, a, z) => { if (nega(a)) return false; x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['volo'] }); });
    // «Animali» da solo, in un elenco o amati: non quelli di casa («con i nostri animali», «accettano animali»)
    trova(/(?:^|[,;.:] ?| e |\b(?:per|molti|tanti|qualche|natura|mare|spiaggia) )(?:gli )?animal[i](?= ?(?:$|[,;.!?]| e | o ))|\b(?:am[aoi]|amano|amiamo|ador\w+|piaccion\w*(?: tanto| molto)?|appassionat\w+ d\w+|amant\w+ d\w+) (?:gli )?animali\b/g, (m, a, z) => { const i = a + m[0].search(/(?:gli )?animali/); if (nega(i) || giudizio('voglie', i, z)) return false; x.altro.push({ per: scritto(i, z), che: 'voglia', voglie: ['animali'] }); });
    const GITE = '(?:trek\\w*|escursion\\w*|sentier\\w*|scarpinat\\w+|cammin[oi]|gite)', DURI = '(?:dur[oaie]|tost[oaie]|impegnativ\\w+|faticos\\w+|difficil\\w+|pesant\\w+|hard|sever[oaie])', gita = (a, z) => { if (!nega(a) && !giudizio('voglie', a, z)) x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['cammini'] }); };
    trova(`\\b${GITE}(?: (?:molto|piuttosto|abbastanza|davvero|un po'?|solo|e|belli|belle|bei))* ${DURI}\\b`, (m, a, z) => { dice('fatica', [4, 5], a, z, { meglio: 4 }); gita(a, z); });
    trova(`\\b${GITE}(?: (?:molto|piuttosto|abbastanza|davvero|solo|belli|belle|bei))* ${FACILE}|\\b${FACILE} (?:trek\\w*|escursion\\w*|sentier\\w*)`, (m, a, z) => { dice('fatica', [2, 3], a, z, { meglio: 2 }); gita(a, z); });
    trova(`\\b${GITE} (?:di |a )?(?:(?:livello|impegno|intensita) medi[oa]|medio livello|medi[oa]?)\\b`, (m, a, z) => { dice('fatica', 3, a, z); gita(a, z); });
    // "Trekking" da solo non dice quanto: resta da scegliere. La parola serve ancora, è anche un desiderio. ai: l'AI, che legge il resto ("ma siamo alle prime armi"), può scendere di uno
    trova(/\b(?:trek\w*|escursion\w*|sentier\w*|camminat\w+|scarpinat\w+|cammin\w+ (?:tanto|molto|di piu|parecchio))\b/g, (m, a, z) => (dice('fatica', [3, 4, 5], a, z, { forse: true, ai: [2, 3, 4, 5] }), 'resta'));
    trova(/\bcammin\w+ (?:volentieri|con piacere)\b|\b(?:(?:ci|mi) piace|am(?:o|iamo)|ador\w+) camminare\b/g, (m, a, z) => (dice('fatica', [2, 3, 4], a, z, { forse: true }), 'resta'));
    trova(/\bpasseggiat\w+/g, (m, a, z) => (dice('fatica', [2, 3], a, z, { forse: true }), 'resta'));

    // ——— quello che resta ———
    // Le risposte dette in un modo solo si danno; dette in due modi restano da scegliere
    const una = k => {
      const L = voci[k].some(y => y.a > corretto && (y.v.length || k === 'mese')) ? voci[k].filter(y => y.a > corretto) : voci[k]; if (!L.length) return; const piene = L.filter(y => y.v.length), S = piene.length ? piene.map(y => y.v).reduce((a, b) => a.filter(n => b.includes(n))) : [], detto = [...new Set(L.map(y => y.per))];
      const scelta = S.length === 1 ? S[0] : S.length ? piene.map(y => y.meglio).find(n => S.includes(n)) : undefined, certa = scelta != null && (piene.some(y => !y.forse) || piene.filter(y => !y.debole).length > 1);
      if (certa) return void (x.r[k] = { v: scelta, per: detto.join(', ') });
      const contro = piene.length > 1 && !S.length; x.aperte[k] = { tra: k === 'selvaggio' && contro ? [3] : [...new Set((S.length ? S : piene.flatMap(y => y.v)))].filter(n => !L.some(y => y.tranne === n)), detto, ...(contro && { contro: true }), ...(!piene.length && L.some(y => y.libera) && { libera: true }), ...(piene.length && L.every(y => y.ai) && { ai: [...new Set(L.flatMap(y => y.ai))].sort() }), ...(L.some(y => y.corto) && { corto: true }), ...(L.some(y => y.lungo) && { lungo: true }) };
    };
    CHIAVI.forEach(una);
    // «Siamo allenati, però con un bimbo di 3 anni»: quanta fatica lo dice chi parte
    if (x.r.fatica?.v > 3 && /\b(?:neonat\w+|passeggin\w+|(?:bamb|bimb|figli|nipot)\w*(?: [a-z]+)? di (?:pochi|qualche|un|due|tre|quattro|cinque|sei|[1-6]) (?:mes|ann)\w+)\b/.test(t)) { x.aperte.fatica = { tra: [2, 3, 4], detto: [x.r.fatica.per] }; delete x.r.fatica; }
    if (x.soldi) { const c = conto(x.soldi, x.r.giorni?.v, x.persone?.v, R), gia = x.r.budget || x.aperte.budget; if (c.v != null && (!gia || x.r.budget?.v === c.v)) { x.r.budget = { v: c.v, per: x.soldi.per_ }; delete x.aperte.budget; } else { x.aperte.budget = { tra: [...new Set([...c.conti.flatMap(y => y.v), ...(gia ? [].concat(gia.v ?? gia.tra) : [])])], detto: [x.soldi.per_, ...(gia ? [].concat(gia.per ?? gia.detto) : [])], ...(gia && { contro: true }) }; delete x.r.budget; } }

    // "Mare no", "stufi di musei", "abitiamo al mare", "guidare non è un problema": non sono desideri. Il pezzo si dice com'è, e parole.js non lo legge
    for (const m of t.matchAll(DESIDERI)) { const a = m.index, z = a + m[0].length, [i, f] = pezzo(a, z); if (v.slice(a, z).includes('#')) continue; const guida = /^(?:guid|auto|macchin)/.test(m[0]), c = t.slice(i, f); const g = guida ? (GUIDA_SI.test(c) || /^[ ,]*(?:ma |pero )?(?:la |ne |una )(?:noleggi|affitt|prend)/.test(t.slice(f))) && 'no' : giudizio('voglie', a, z); if (g) rifiutati.push(PARAGONE.test(t.slice(i, a)) ? [a, z, true] : [i, f, g === 'no']); }
    const muti = []; for (const [i, f, no] of rifiutati) if (!muti.includes(i) && tiene(t.slice(i, f)).length) { muti.push(i); if (!no) incerti.push(i); x.dubbi.push(scritto(i, f)); leva(i, f); }

    // «Viaggio fotografico», «posti fotogenici»: i panorami. Chi dice che cosa fotografa ha già il suo desiderio
    trova(/\b(?:(?:un |una |il |la |dei )?(?:viagg\w+|vacanz\w+|itinerar\w+|safari|post[oi]|tour) )?(?:fotografic\w+|fotogenic\w+|instagramm\w+|da instagram)\b|\b(?:(?:mi piace|ci piace|amo|adoro|amiamo|vogli\w+|vorre\w+|per) )?(?:(?:fotografar)e(?= ?(?:$|[,.;!)]|e\b))|(?:fare|scattare) (?:belle |tante |molte |un sacco di )?(?:foto|fotografie))\b(?! (?:del|dell'|al) )/g, (m, a, z) => { if (nega(a)) return false; if (!x.altro.some(y => y.voglie?.some(k => larga(k) === 'natura' || k === 'citta' || larga(k) === 'citta'))) x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['natura'] }); });
    // I bambini che partono: si guarda nella frase intera, perché «due bambini» è già servito a contare le persone
    for (const m of t.matchAll(PICCOLI)) {
      const a = m.index, z = a + m[0].length, prima_ = t.slice(pezzo(a, z)[0], a).trimEnd(), dopo = t.slice(z); if (PICCOLI_NO.test(prima_) || PICCOLI_NO.test((prima_ + ' ' + m[0]).replace(/ \S+$/, '')) || PICCOLI_VIA.test(dopo) || /^(?:da|ai?) (?:piccol|bambin[oa]$|bimb[oa]$)/.test(m[0]) && /\b(?:da|ero)\b/.test(m[0])) continue;
      if (!x.altro.some(y => y.voglie?.includes('bambini'))) x.altro.push({ per: scritto(a, z), che: 'voglia', voglie: ['bambini'] });
      if (!/^ (?:si|non|ha|hanno|vogl\w+|vuol\w*|am[ao]\w*|ador\w+|odi\w+|patisc\w+|soffr\w+|dorm\w+|cammin\w+|sono|piac\w+|va|vanno)\b/.test(dopo)) leva(a, z);
    }

    trova(/\b(?:(?:per|durante|nel|al|il|nei|i) )*(?:il |lungo )?pont[ei] (?:lungo )?(?:del|dell'|di|dei)(?= *(?:#|\d|primo|pasqu|ognissanti|immacolata|ferragost|mort))/g, () => undefined);
    // «Meglio a giugno», «maggio va bene»: dicono solo che la risposta accanto è quella giusta. «Il meglio» e «non va bene» no
    trova(/\bmeglio\b(?! (?:di no|che|di))/g, (m, a) => !/\b(?:il|del|al|molto|niente di) $/.test(t.slice(0, a)) && undefined);
    trova(/\b(?:(?:mi|ci|ti|vi) )?(?:va|vanno|andrebbe|andrebbero) (?:bene|benissimo)\b(?: (?:anche|pure))?/g, (m, a, z) => (/# *$/.test(v.slice(0, a)) || /^ *#/.test(v.slice(z))) && !/\b(?:non|nn|piu o meno|se|dove|che) $/.test(t.slice(0, a)) && !nega(a) && undefined);
    // I pezzi non letti: quelli che parole.js conosce sono desideri per «Cambia qualcosa», gli altri si dicono come sono scritti
    const pezzi = []; { let a = 0; for (const m of [...t.matchAll(/(?:[;:!?\n()]|[.,](?!\d))+|\b(?:ma|pero)\b/g), { index: t.length, 0: '' }]) { pezzi.push([a, m.index]); a = m.index + m[0].length; } }
    const daChiedere = [];
    for (const [a, z] of pezzi) {
      let resto = ''; for (let i = a; i < z; i++) resto += v[i] === '#' ? '\n' : vero.slice(i && da[i] === da[i - 1] ? da[i] + 1 : da[i], da[i] + 1); if (!tiene(resto.replace(/\n/g, ' ')).length) continue;
      const y = P.capisci(resto), aPiedi = /\b(?:chilometri|km)\b/.test(piano(resto)) && !/\b(?:auto|macchina|guid\w+|volante|strada)\b/.test(piano(resto)) && /\b(?:a piedi|scarpon\w+|cammin\w+|trek\w*|sentier\w*)\b/.test(t), voglie = y.voglie.filter(k => !['piu', 'meno', 'costo', 'notte', aPiedi && 'guida', /\bvillagg\w+ (?:turistic|vacanz)/.test(piano(resto)) && 'citta'].includes(k)), dubbi = [...y.dubbi, ...(y.voglie.length > voglie.length && !y.dubbi.length ? [resto] : [])].map(s => s.replace(/\s+/g, ' ').trim()).filter(s => tiene(s).length && !(CHI.test(piano(s)) && voci.fatica.some(y => y.a >= a && y.a < z && y.v.length)));   // "mio padre" [cammina col bastone]: il resto è già una risposta
      if (voglie.length) x.altro.push({ per: resto.replace(/\s+/g, ' ').trim(), che: 'voglia', voglie: precisa(voglie, resto) });
      for (const d of dubbi) SERVIZI.test(piano(d)) ? x.altro.push({ per: d, che: 'servizio' }) : x.dubbi.push(d);
      if (dubbi.some(d => !SERVIZI.test(piano(d)) && tiene(d).some(w => w.length > 3)) || voglie.length && y.resta || incerti.some(i => i >= a && i < z)) if (!RACCONTANO.test(t.slice(a, z))) daChiedere.push(scritto(a, z));
    }
    // Una frase da cui non esce niente si dice tutta: "qualcosa di bello"
    if (vero.trim() && !x.dubbi.length && !x.altro.length && !x.mete.length && !x.fuori.length && !x.persone && !x.citta && !x.senza && !x.soldi && !x.dove && CHIAVI.every(k => !voci[k].length)) x.dubbi.push(vero.replace(/\s+/g, ' ').trim());
    // All'AI resta solo questo: i pezzi con dentro qualcosa di non capito, e le domande di cui non si è detto niente. Mese e giorni no: date e numeri si leggono qui, e un'AI li indovinerebbe
    // Una risposta capita a metà ("trekking": 3, 4 o 5?) si chiede anche all'AI, che può scegliere solo fra quelle rimaste. Se la frase si contraddice sceglie la persona
    const resta = k => x.aperte[k].ai || x.aperte[k].tra, libera = k => !!x.aperte[k]?.libera, ameta = k => x.aperte[k] && !x.aperte[k].contro && resta(k).length > 1, mancano = [...['budget', 'clima', 'selvaggio', 'fatica'].filter(k => (!voci[k].length || ameta(k) || libera(k)) && !(k === 'budget' && x.soldi)), ...(x.persone ? [] : ['persone']), ...(x.senza || conAuto ? [] : ['senza'])];
    if (daChiedere.length && mancano.length) { const frase = nascondi(daChiedere.join(', '), NOMI); if (tiene(frase).length && !daSolo('clima', parole(frase), x.luoghi)) x.chiedere = { frase, mancano, ...(mancano.some(ameta) && { tra: Object.fromEntries(mancano.filter(ameta).map(k => [k, resta(k)])) }) }; }   // solo nomi di posti e paesaggi: un'AI potrebbe solo indovinare
    // «Isole greche ma non Creta»: quello che si esclude vince su quello che si è solo indovinato
    x.mete = x.mete.filter(m => !m.largo || !x.altro.some(y => y.che === 'tranne' && y.ids.includes(m.id)));
    return x;
  }

  // Prima di mandare la frase all'AI si tolgono i dati personali che si riconoscono: indirizzi, numeri lunghi, codici, e i nomi propri (una maiuscola in mezzo alla frase che non è un posto, o la parola dopo "mi chiamo" e "io e"). Non li trova tutti: la pagina chiede di non scriverli
  const PERSONE = new Set('alessandro alessandra alessia alessio alice andrea angela angelo anna antonella antonio arianna barbara beatrice camilla carla carlo caterina cinzia claudia claudio cristian cristina daniela daniele dario davide debora diego edoardo elena eleonora elisa emanuele emma enrico fabio fabrizio federica federico filippo francesca francesco gabriele gaia giacomo gianluca gianni giorgia giorgio giovanna giovanni giulia giulio giuseppe greta ilaria irene jacopo laura leonardo lisa lorenzo luca lucia luigi marco marcello maria mario marta martina massimiliano matteo mattia maurizio michela michele monica nicola nicolo noemi paola paolo patrizia pietro raffaele riccardo roberta roberto rosanna sabrina salvatore samuele sara silvia simona simone sofia stefania stefano teresa tommaso valentina valeria vincenzo vittoria viola'.split(' '));
  function nascondi(s, NOMI) {
    const posti = new Set([...NOMI.flatMap(x => x.n.split(' ')), ...MESI]), grande = w => /^\p{Lu}/u.test(w), via = w => grande(w) && !posti.has(piano(w));
    return s.replace(/\S+@\S+|\bhttps?:\S+|\bwww\.\S+/gi, '…')
      // Un indirizzo di casa: "in via Roma 12", "piazza Garibaldi, 3". Non "andiamo via per 10 giorni"
      .replace(/\b(?:(?:in|a|abit\w+|vi[vt]\w+|sto|stiamo) via|viale|piazza|piazzale|corso|largo|vicolo|contrada)\s+(?:(?!(?:per|a|ad|al|alla|ai|da|dal|con|ma|tra|fra|in)\s)[\p{L}'’.]+[\s,]+){1,4}?(?:n\.?°?\s*|numero\s+)?\d{1,4}\b(?!\s*(?:giorni|notti|settimane|euro|€|persone))/giu, '…').replace(/\+?\d[\d\s./-]{5,}\d/g, '…').replace(/(^|[^\p{L}\d])(?=[\p{L}\d]*\d)(?=[\p{L}\d]*\p{L})[\p{L}\d]{5,}/gu, '$1…')
      .replace(/\b\d{1,2}(?:°|º)? (?:di )?(?=(?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\b)|\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/gi, '')
      .replace(/\b(mi chiamo|di nome|chiamat[oa]|io e)(\s+)([\p{L}']+)((?:\s+[\p{L}']+)?)/giu, (m, a, b, w, c) => /^io e$/i.test(a) && /^(?:il|la|l'.*|i|le|lo|un|una|due|tre|quattro|mi[aeo]i?|nostr\w+|su[aeo]i?|altr\w+)$/i.test(w) ? m : `${a}${b}…${via(c.trim()) ? '' : c}`)
      .replace(/\p{L}{2,}/gu, (w, i, t) => PERSONE.has(piano(w)) || via(w) && !/(?:^|[.!?\n…]\s*)$/.test(t.slice(0, i)) ? '…' : w).replace(/…(?:[\s,]*…)+/g, '…').replace(/\s+/g, ' ').trim();
  }

  // ——— la risposta dell'AI ———
  // Entra solo quello che è negli elenchi, era stato chiesto e viene da parole che nella frase ci sono davvero. Il servizio controlla già: qui si ricontrolla, perché chi risponde potrebbe non essere lui
  // Il nome di un posto non è una risposta: "tra Marrakech e il deserto" non dice caldo, "simile alla Norvegia" non dice freddo. Il deserto o le spiagge da soli dicono al massimo quanto è selvaggio, e una stagione non dice che tempo si vuole
  const LEGA = new Set("a ad al allo alla alle ai agli all da dal dalla dalle dai di del dello della delle dei degli dell e ed o in nel nella nelle nei nell il lo la le i gli l un uno una su sul sulla sulle sui per con tra fra verso vicino intorno dintorni zona simile simili come tipo stile qualcosa posto posti atmosfera atmosfere paesaggio paesaggi aria ricorda ricordi assomiglia assomigli sembra viaggio vacanza andare vedere visitare vorrei vorremmo".split(' '));
  const PAESAGGIO = new Set("deserto deserti mare spiaggia spiagge isola isole costa montagna montagne monte monti collina colline campagna lago laghi fiume fiumi fiordo fiordi giungla foresta foreste bosco boschi vulcano vulcani cascata cascate ghiacciaio ghiacciai canyon natura citta borgo borghi paesini villaggi primavera estate autunno inverno".split(' ').concat(MESI));
  function daSolo(k, p, luoghi) {
    const W = p.split(' '), altre = W.filter(w => !luoghi.includes(w) && !LEGA.has(w)); if (!altre.length) return true;
    return !['persone', 'senza'].includes(k) && altre.every(w => PAESAGGIO.has(w)) && (k !== 'selvaggio' || altre.length < W.filter(w => !LEGA.has(w)).length);
  }
  const VALORI = { budget: [0, 2], clima: [0, 2], selvaggio: [1, 5], fatica: [1, 5], persone: [1, 12], senza: [1, 1] };
  const parole = s => piano(s).replace(/[^a-z0-9]+/g, ' ').trim();
  function aggiungi(x, risposte) {
    const y = { ...x, r: { ...x.r }, aperte: { ...x.aperte }, dubbi: [...x.dubbi] }, F = ` ${parole(x.chiedere?.frase || '')} `.replace(/ basta (?=un[ao]? )/g, ' ecco  '), letti = [];   // "basta una felpa" non è un no

    for (const [k, e] of Object.entries(risposte && typeof risposte === 'object' ? risposte : {})) {
      const per = typeof e?.per === 'string' ? e.per.trim().slice(0, 80) : '', p = parole(per); if (!Object.hasOwn(VALORI, k) || !x.chiedere?.mancano.includes(k) || !p || !F.includes(` ${p} `) || daSolo(k, p, x.luoghi || []) || NEGA.test(F.slice(1, F.indexOf(` ${p} `) + 1))) continue;
      const [a, z] = VALORI[k]; if (!Number.isInteger(e.v) || e.v < a || e.v > z || y.aperte[k] && !y.aperte[k].libera && !(y.aperte[k].ai || y.aperte[k].tra).includes(e.v)) continue;
      if (k === 'senza') y.senza = { v: true, per, ai: true }; else if (k === 'persone') y.persone = { v: e.v, per, ai: true }; else { y.r[k] = { v: e.v, per, ai: true }; delete y.aperte[k]; }
      letti.push(p);
    }
    y.dubbi = y.dubbi.filter(d => { const q = ` ${parole(d)} `; return !letti.some(p => q.includes(` ${p} `) || ` ${p} `.includes(q)); }); y.ai = letti.length;
    return y;
  }

  const api = { COSE_DETTE, precisa, zona, NEL_MONDO, inPaesi, larga, capisci, conto, aggiungi, nascondi: (s, cat) => nascondi(s, nomi(cat)), luoghi: nomi, parola, CHIAVI, LUNGO };
  if (typeof module === 'object') module.exports = api; else root.Racconto = api;
})(this);
