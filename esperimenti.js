// ————————————————————————————————————————————————————————————
// SFONDI E LIBRO DELLE SAGHE · nati come esperimenti, ora fanno parte dell'app pubblicata
//  1. Sfondi (Info → Aspetto → Sfondo): Semplice, Foto, Aurora, Disegno, Diario (cambiano da sezione a sezione)
//  2. Il Libro delle saghe: un libro vero sul tavolo, con copertina che si apre e si chiude,
//     pagine che si girano e i titoli incisi "come rune", ma in italiano
// Tutto sta in questo file e in esperimenti.css (più il font in fonts/): per toglierli basta non caricarli.
// Nel libro non ci sono foto: le tavole sono le illustrazioni dell'app (art.js) con qualche disegno in più, così non servono crediti.
// ————————————————————————————————————————————————————————————
(function () {
  const T = window.TRIP, V = window.VIAGGIO || { id: T.id, dir: '.' };
  const TID = V.id, DIR = V.dir || '.', SC = T.scopri || [];
  // un viaggio può portare il suo libro: TRIP.libro = { reg, copertina, animale, tavole, capitoli } (vedi trips/albania-2027/trip.js)
  const LIB = T.libro || {};
  const REG = LIB.reg || (/^is/.test(TID) ? 'is' : /^hr/.test(TID) ? 'hr' : 'no');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lsG = (k, d) => { try { const v = localStorage.getItem('crea-viaggi:libro:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsS = (k, v) => { try { localStorage.setItem('crea-viaggi:libro:' + k, JSON.stringify(v)); } catch (e) {} };
  const img = k => DIR + '/img/' + k + '.jpg';
  const ROMAN = n => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svgURL = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
  const root = document.documentElement;

  // ——— lettere "incise come rune": l'alfabeto italiano disegnato solo con tratti dritti ———
  // Ogni lettera: [larghezza, tratti] su una griglia alta 10. Si legge in italiano, ma ha l'aria di una pietra runica.
  const GL = {
    A: [6, 'M0 10L3 0L6 10M1.1 6.6L4.9 4.8'], B: [5, 'M0 0V10M0 0L5 2.5L0 5L5 7.5L0 10'], C: [5, 'M5 .6L.4 3.6V6.4L5 9.4'],
    D: [5.2, 'M0 0V10M0 0L5.2 3.2V6.8L0 10'], E: [4.8, 'M4.8 .7L0 0V10L4.8 9.3M0 5.2L3.9 4.3'], F: [4.8, 'M0 10V0L4.8 1.3M0 4.6L4 5.6'],
    G: [5.8, 'M5.4 1.4L3 0L0 3V7L3 10L5.8 8.4V5.4H3.2'], H: [5.2, 'M0 0V10M5.2 0V10M0 6.4L5.2 3.8'], I: [1.4, 'M.7 0V10'],
    J: [4.2, 'M3.8 0V7.6L2 10L0 8.6'], K: [5, 'M0 0V10M5 0L.4 5L5 10'], L: [4.4, 'M0 0V10L4.4 8.8'],
    M: [6.6, 'M0 10V0L3.3 5.4L6.6 0V10'], N: [5.4, 'M0 10V0L5.4 10V0'], O: [5.8, 'M2.9 0L5.8 3V7L2.9 10L0 7V3Z'],
    P: [5, 'M0 10V0L5 2.6L0 5.2'], Q: [5.8, 'M2.9 0L5.8 3V7L2.9 10L0 7V3ZM3.4 7.2L6.4 10.6'], R: [5, 'M0 10V0L5 2.5L.2 5L5 10'],
    S: [5, 'M5 .6L.2 3.2L4.8 6.8L0 9.4'], T: [5.8, 'M0 1.3L2.9 0L5.8 1.3M2.9 0V10'], U: [5.2, 'M0 0V7.8L2.6 10L5.2 7.8V0'],
    V: [5.8, 'M0 0L2.9 10L5.8 0'], W: [8, 'M0 0L2 10L4 3.6L6 10L8 0'], X: [5.2, 'M0 0L5.2 10M5.2 0L0 10'],
    Y: [5.8, 'M0 0L2.9 5L5.8 0M2.9 5V10'], Z: [5.2, 'M0 .4H5.2L0 9.6H5.2'], 'Þ': [4.8, 'M0 0V10M0 2.2L4.6 4.4L0 6.8'],
    0: [5.2, 'M2.6 0L5.2 3V7L2.6 10L0 7V3Z'], 1: [3, 'M0 2.4L2.2 0V10'], 2: [5, 'M0 1.8L2.6 0L5 2L0 10H5'], 3: [5, 'M0 .6L5 1.8L1.6 5L5 7.8L0 9.6'],
    4: [5.4, 'M4 10V0L0 7H5.4'], 5: [5, 'M5 0H.6L0 4.6L5 5.8L4.2 9.2L0 10'], 6: [5, 'M4.4 0L0 6L2.4 10L5 7.8L2.6 5L.6 6.4'],
    7: [5, 'M0 0H5L1.6 10'], 8: [5, 'M2.5 0L5 2.4L0 7.6L2.5 10L5 7.6L0 2.4Z'], 9: [5, 'M.6 10L5 4L2.6 0L0 2.2L2.4 5L4.4 3.6'],
    '.': [1.4, 'M.7 9.3V10'], ',': [1.6, 'M1.1 8.8L.3 10.9'], "'": [1.6, 'M1.1 0L.4 2.6'], '’': [1.6, 'M1.1 0L.4 2.6'], '-': [3.4, 'M.4 5.6L3 4.6'], '–': [4.4, 'M.4 5.6L4 4.6'],
    ':': [1.4, 'M.7 3V3.7M.7 9.3V10'], '!': [1.4, 'M.7 0V7M.7 9.3V10'], '?': [5, 'M0 1.8L2.6 0L5 2L2.6 5V7M2.6 9.3V10'],
    '«': [4.4, 'M2.2 3L0 5L2.2 7M4.4 3L2.2 5L4.4 7'], '»': [4.4, 'M0 3L2.2 5L0 7M2.2 3L4.4 5L2.2 7'], '(': [2.4, 'M2.2 0L0 3V7L2.2 10'], ')': [2.4, 'M.2 0L2.4 3V7L.2 10'], '&': [5.4, 'M5.4 10L.6 3.4L2.6 0L4.4 2L0 7.4L2.4 10L5 7']
  };
  const MARKS = { '\u0304': c => `M${c - 1.5} -2.2H${c + 1.5}`, '\u0301': c => `M${c - .5} -1.3L${c + 1.1} -3.4`, '\u0300': c => `M${c - 1.1} -3.4L${c + .5} -1.3`, '\u0308': c => `M${c - 1.4} -2.4v.3M${c + 1.4} -2.4v.3`,
    '\u030a': c => `M${c} -1.2L${c + 1.1} -2.3L${c} -3.4L${c - 1.1} -2.3Z`, '\u030c': c => `M${c - 1.4} -3.4L${c} -1.6L${c + 1.4} -3.4`, '\u0302': c => `M${c - 1.4} -1.6L${c} -3.4L${c + 1.4} -1.6`, '\u0303': c => `M${c - 1.6} -2L${c - .4} -3L${c + .4} -2L${c + 1.6} -3` };
  function glyph(ch) {
    if (ch === 'Ø' || ch === 'ø') { const [w, d] = GL.O; return [w, d + 'M.2 10.6L5.6 -.6']; }
    if (/[ĐđÐð]/.test(ch)) { const [w, d] = GL.D; return [w, d + 'M-.9 5H2.2']; }
    if (ch === 'Æ' || ch === 'æ') return [9.4, 'M0 10L3 0H9.4M3 0V10H9.4M3 5H8M1 6.4H3'];
    if (ch === 'þ') return GL['Þ'];
    const n = ch.normalize('NFD'), base = n[0].toUpperCase(), g = GL[base];
    if (!g) return null;
    let [w, d] = g;
    for (const m of n.slice(1)) if (MARKS[m]) d += MARKS[m](w / 2);
    return [w, d];
  }
  // Scrive un testo "inciso": SVG con le parole che vanno a capo entro la larghezza data (px)
  let carveId = 0;
  function carve(text, { w = 320, size = 28, color = '#3a2414', hi = null, sw = 1.15, cls = '' } = {}) {
    let defs = '';
    if (color === 'gold') { const id = 'cg' + (++carveId); defs = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-1" x2="0" y2="11"><stop offset="0" style="stop-color:var(--M1,#fff0b8)"/><stop offset=".4" style="stop-color:var(--M2,#e0b158)"/><stop offset=".6" style="stop-color:var(--M3,#a8721e)"/><stop offset="1" style="stop-color:var(--M2,#f3d488)"/></linearGradient></defs>`; color = `url(#${id})`; }
    const LS = 1.5, WS = 3.6, LH = 16, sc = size / 10, maxU = w / sc;
    const words = String(text).split(/\s+/).filter(Boolean).map(wd => {
      let x = 0; const gs = [];
      for (const ch of wd) { const g = glyph(ch); if (!g) continue; gs.push([x, g[1]]); x += g[0] + LS; }
      return { gs, w: Math.max(0, x - LS) };
    });
    const lines = [[]]; let lw = 0;
    for (const wd of words) {
      const add = (lines[lines.length - 1].length ? WS : 0) + wd.w;
      if (lines[lines.length - 1].length && lw + add > maxU) { lines.push([wd]); lw = wd.w; } else { lines[lines.length - 1].push(wd); lw += add; }
    }
    const widths = lines.map(l => l.reduce((s, wd, i) => s + wd.w + (i ? WS : 0), 0)), W = Math.max(1, ...widths);
    let out = '';
    lines.forEach((l, li) => {
      let x = (W - widths[li]) / 2; const y = li * LH;
      l.forEach(wd => { wd.gs.forEach(([gx, d]) => { out += `<path transform="translate(${(x + gx).toFixed(2)} ${y})" d="${d}"/>`; }); x += wd.w + WS; });
    });
    const H = (lines.length - 1) * LH + 10;
    const grp = (c, dx, dy) => `<g fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="miter"${dx ? ` transform="translate(${dx} ${dy})"` : ''}>${out}</g>`;
    return `<svg class="carve ${cls}" viewBox="-1 -4.5 ${(W + 2).toFixed(2)} ${(H + 6).toFixed(2)}" style="width:min(100%,${Math.round((W + 2) * sc)}px)" role="img" aria-label="${esc(text)}">${defs}${hi ? grp(hi, .28, .34) : ''}${grp(color)}</svg>`;
  }

  // ——— i testi del libro, per luogo (chiave = la k di trip.scopri; valgono per tutti i viaggi che passano di lì) ———
  // t: titolo del capitolo · s: la storia · f: "Lo sapevi?" · w: avviso
  // ATTENZIONE: testi scritti per l'esperimento, da rileggere prima di pubblicarli.
  const SAGA = {
    // Norvegia
    heddal: { t: 'Il troll che costruì la chiesa', s: "La leggenda racconta che il contadino Raud, per costruire la chiesa, fece un patto con un troll: in tre giorni la chiesa sarebbe stata pronta, ma in cambio il troll avrebbe preso il sole e la luna, oppure il cuore di Raud. A meno che Raud non indovinasse il suo nome. L'ultimo giorno, camminando disperato nel bosco, Raud sentì la moglie del troll cantare una ninna nanna al figlio, e nella canzone c'era il nome del padre: Finn. Raud lo gridò, e il troll sparì per sempre.", f: "Le chiese di legno si chiamano stavkirker per i grandi pali portanti, gli «stav». Nel Medioevo in Norvegia ne furono costruite più di mille: oggi ne restano 28." },
    gausta: { t: 'Il treno segreto nella montagna', s: "Dentro il Gaustatoppen corre una ferrovia che per decenni nessuno poteva vedere. La costruì la NATO negli anni Cinquanta, per portare uomini e materiali alle antenne militari sulla vetta, a 1.883 metri. Oggi la Gaustabanen porta i visitatori su per un tunnel scavato nel cuore della roccia, fin quasi in cima.", f: "Ai piedi della montagna c'è Rjukan. Nel 1943, nella centrale di Vemork, un commando norvegese sabotò la produzione di acqua pesante che serviva al programma nucleare nazista: è la storia degli «eroi di Telemark»." },
    preik: { t: 'Il pulpito scolpito dal ghiaccio', s: "Circa diecimila anni fa, alla fine dell'era glaciale, l'acqua gelava nelle fessure della roccia e la spaccava, blocco dopo blocco. I ghiacciai si portarono via i pezzi e lasciarono un terrazzo quasi piatto, sospeso a 604 metri sopra il Lysefjord.", f: "Nel 2018 il Pulpito è comparso nel gran finale di Mission: Impossible – Fallout, dove faceva finta di essere in Kashmir." },
    late: { t: 'Le sorelle gemelle', s: "Låtefossen scende dalla montagna in due getti separati che si riuniscono proprio davanti alla strada, dopo un salto di 165 metri. Poi l'acqua passa sotto un vecchio ponte di pietra a sei archi: per questo è una delle cascate più fotografate della Norvegia, e la si vede senza nemmeno scendere dall'auto.", f: "Il nome viene probabilmente da «låt», suono: la cascata che si fa sentire." },
    steins: { t: 'Dietro il velo', s: "A Steinsdalsfossen il sentiero passa dietro la cascata: si cammina in una specie di grotta d'acqua, con il fiume che cade davanti agli occhi. È a due passi da Norheimsund, sulle rive del fiordo di Hardanger.", f: "L'Hardanger è la terra del violino hardingfele: oltre alle quattro corde normali ne ha altre quattro o cinque sotto, che vibrano da sole e danno alla musica popolare norvegese quel suono «incantato»." },
    hbridge: { t: 'Il ponte che vola sul fiordo', s: "Aperto nel 2013, il ponte di Hardanger ha una campata di 1.310 metri: è il ponte sospeso più lungo della Norvegia. Le sue torri sono alte circa 200 metri e da entrambe le parti la strada si infila subito in galleria, dritta dentro la montagna.", f: "Prima del ponte, per passare da una sponda all'altra si prendeva il traghetto. In Norvegia ancora oggi decine di traghetti fanno parte delle strade nazionali, come se fossero ponti galleggianti." },
    voring: { t: 'Il fiume che precipita', s: "Il fiume Bjoreio arriva dall'altopiano dell'Hardangervidda e si getta nella gola di Måbødalen con un salto di circa 180 metri, di cui più di 160 in caduta libera. Terrazze e passerelle permettono di affacciarsi sopra il vuoto.", f: "L'Hardangervidda, sopra la cascata, è il più grande altopiano d'Europa e ospita il branco di renne selvatiche più numeroso del continente." },
    naeroy: { t: 'Il fiordo stretto', s: "Nel 2005 il Nærøyfjord è entrato nel Patrimonio dell'UNESCO insieme al Geirangerfjord. È lungo circa 17 chilometri e nel punto più stretto le pareti distano solo 250 metri: dal battello sembra di navigare dentro una gola.", f: "Secondo una delle ipotesi, il nome ricorda Njord, il dio norreno del mare e dei venti, protettore dei marinai." },
    stega: { t: 'Il trampolino sul vuoto', s: "Stegastein è una piattaforma di legno e acciaio che sporge per circa 30 metri dalla montagna, a 650 metri sopra l'Aurlandsfjord. Finisce con una lastra di vetro: sotto, solo aria e fiordo.", f: "Sotto queste montagne passa il tunnel stradale più lungo del mondo, il Lærdalstunnelen: 24,5 chilometri, con tre grandi grotte illuminate di blu per dare una pausa agli occhi di chi guida." },
    boya: { t: 'La lingua del gigante', s: "Bøyabreen è una lingua del Jostedalsbreen, il ghiacciaio più grande dell'Europa continentale. Scende verso un laghetto dove galleggiano pezzi di ghiaccio azzurro, a pochi minuti a piedi dalla strada.", f: "Il ghiaccio è azzurro perché è così compatto che quasi tutte le bolle d'aria sono state schiacciate via: assorbe il rosso della luce e lascia passare il blu." },
    briks: { t: 'Il ghiacciaio che se ne va', s: "Fino a pochi decenni fa Briksdalsbreen arrivava a toccare il suo lago. Negli anni Novanta era addirittura avanzato, poi ha cominciato a ritirarsi in fretta: oggi la lingua di ghiaccio si è staccata dall'acqua ed è risalita sulla roccia.", f: "Un tempo si saliva verso il ghiacciaio su carretti trainati dai fjording, i cavalli norvegesi color crema con la criniera bicolore." },
    loen: { t: 'Dal fiordo al cielo', s: "Aperta nel 2017, la Loen Skylift sale dal fiordo fino al monte Hoven, a 1.011 metri, in pochi minuti: è una delle funivie più ripide del mondo. In cima la vista abbraccia il Nordfjord e i ghiacciai intorno.", f: "Il lago di Loen, poco lontano, fu colpito due volte da enormi frane, nel 1905 e nel 1936: crollarono in acqua e sollevarono onde alte decine di metri, che cancellarono i villaggi sulle rive." },
    geir: { t: 'Le Sette Sorelle e il Pretendente', s: "Sul Geirangerfjord sette cascate scendono una accanto all'altra: sono le Sette Sorelle. Proprio di fronte, sull'altra sponda, ce n'è una sola: il Pretendente. La leggenda dice che corteggiò le sorelle una per una, ma tutte lo respinsero. Lui, sconsolato, si diede al bere: e infatti la sua cascata ha la forma di una bottiglia.", f: "Le fattorie aggrappate alle pareti, come Skageflå, si raggiungevano solo con sentieri ripidissimi. Si racconta che quando arrivava l'esattore delle tasse, i contadini tirassero su la scala." },
    ornes: { t: 'La strada delle aquile', s: "La Ørnevegen, la «strada delle aquile», sale da Geiranger con 11 tornanti fino alla curva di Ørnesvingen. Aperta nel 1955, regala la vista più famosa sul Geirangerfjord e sulle Sette Sorelle.", f: "Non lontano, sopra il Sunnylvsfjord, la montagna di Åkerneset ha una grande spaccatura che viene sorvegliata giorno e notte: se la roccia cadesse in acqua, solleverebbe un'onda enorme." },
    troll: { t: 'La scala dei troll', s: "Trollstigen, la «scala dei troll», sale la montagna con 11 tornanti e pendenze fino al 10%. Ci vollero anni di lavoro, in gran parte a mano, e fu inaugurata nel 1936 alla presenza del re Haakon VII. D'inverno chiude: la neve la seppellisce.", f: "Le cime intorno si chiamano il Re, la Regina e il Vescovo. Nelle leggende norvegesi i troll diventano pietra se li colpisce la luce del sole: chissà quante di queste montagne erano troll sorpresi dall'alba." },
    tveggen: { t: 'Il muro dei troll', s: "Trollveggen è la parete verticale più alta d'Europa: circa mille metri di roccia che in cima strapiombano in avanti. Fu scalata per la prima volta nel 1958 ed è ancora una delle salite più temute dagli alpinisti.", f: "Negli anni Ottanta divenne famosa per il base jumping, i lanci con il paracadute dalla parete. Dopo diversi incidenti, dal 1986 è vietato." },
    musk: { t: "I sopravvissuti dell'era glaciale", s: "I buoi muschiati vivevano qui ai tempi dei mammut, poi scomparvero dalla Scandinavia. Furono riportati sul Dovrefjell dalla Groenlandia, prima nel 1932 e poi tra la fine degli anni Quaranta e i primi anni Cinquanta: oggi il branco conta qualche centinaio di animali.", w: 'State ad almeno 200 metri: un bue muschiato può caricare, e corre più veloce di voi.', f: "Dovre è nel giuramento più famoso della Norvegia: nel 1814, a Eidsvoll, i padri della Costituzione promisero di restare «uniti e fedeli finché crolleranno i monti di Dovre»." },
    // Islanda
    vidgelmir: { t: 'Il tunnel lasciato dal fuoco', s: "Più di mille anni fa la lava dello Hallmundarhraun scendeva verso valle. In superficie si raffreddò e diventò una crosta, mentre sotto il fiume di fuoco continuava a scorrere. Quando la lava si svuotò, rimase un tunnel lungo circa un chilometro e mezzo.", f: "Dentro la grotta sono stati trovati resti dell'epoca vichinga: qualcuno la frequentava già poco dopo l'arrivo dei primi coloni." },
    latrabjarg: { t: "La fine dell'Europa", s: "Látrabjarg è il punto più occidentale dell'Islanda: una scogliera lunga 14 chilometri e alta fino a 440 metri, dove d'estate nidificano milioni di uccelli marini, pulcinelle di mare comprese.", f: "Nel dicembre del 1947 un peschereccio inglese, il Dhoon, naufragò sotto la scogliera. I contadini della zona si calarono con le corde lungo la parete ghiacciata e salvarono dodici marinai." },
    dynjandi: { t: 'La rimbombante', s: "Dynjandi vuol dire «la rimbombante»: scende per un centinaio di metri allargandosi come un velo. Sotto, il fiume salta ancora in una serie di cascate più piccole, ognuna con il suo nome.", f: "Gli islandesi di oggi riescono a leggere le saghe scritte nel Medioevo: la loro lingua è cambiata pochissimo rispetto al norreno dei vichinghi." },
    godafoss: { t: 'La cascata degli dei', s: "Nell'anno 1000 l'Islanda doveva scegliere tra gli antichi dei e il cristianesimo. Il saggio Þorgeir rimase un giorno e una notte sotto il suo mantello di pelliccia a riflettere, poi decise: tutti cristiani. Tornato a casa, si racconta che gettò nella cascata le statue degli dei pagani.", f: "Il parlamento islandese, l'Alþingi, fu fondato nel 930: è uno dei più antichi del mondo ancora in funzione." },
    askja: { t: 'Il cratere della Luna', s: "Askja è una caldera, un enorme cratere sprofondato. Dopo la grande eruzione del 1875 si è formato l'Öskjuvatn, uno dei laghi più profondi d'Islanda, e accanto il piccolo cratere Víti, con l'acqua tiepida color latte. Nel 1907 il geologo Walther von Knebel e il pittore Max Rudloff uscirono in barca sul lago e non tornarono mai più.", f: "Nel 1965 e nel 1967 gli astronauti delle missioni Apollo vennero ad allenarsi qui: il paesaggio somigliava alla Luna." },
    dettifoss: { t: 'La più potente', s: "Il fiume Jökulsá á Fjöllum nasce dal ghiacciaio Vatnajökull e qui salta 44 metri in un canyon largo un centinaio: è la cascata più potente d'Europa. L'acqua è grigia perché trasporta la polvere di roccia macinata dal ghiacciaio.", f: "Il film Prometheus di Ridley Scott si apre proprio qui." },
    kerlingarfjoll: { t: 'La troll di pietra', s: "Il nome vuol dire «montagne della vecchia»: una guglia di roccia, la Kerling, sarebbe una troll sorpresa dal sole mentre tornava a casa e rimasta pietrificata. Intorno, nella valle di Hveradalir, il terreno fuma e ribolle tra montagne gialle e rosse.", f: "Le montagne hanno quei colori perché sono di riolite, una roccia vulcanica chiara trasformata dal calore e dai gas del sottosuolo." },
    landmannalaugar: { t: 'Le montagne a strisce', s: "Le montagne di Landmannalaugar sono a strisce rosa, verdi, gialle e azzurre: la riolite cambia colore con i minerali che contiene. Ai piedi della colata di lava Laugahraun sgorga una sorgente calda dove ci si può immergere.", f: "Da qui parte il Laugavegur, uno dei trekking più famosi del mondo: 55 chilometri fino a Þórsmörk, la «foresta di Thor»." },
    jokulsarlon: { t: 'La laguna degli iceberg', s: "Jökulsárlón è giovane: ha cominciato a formarsi negli anni Trenta, quando il ghiacciaio Breiðamerkurjökull ha iniziato a ritirarsi. Oggi è il lago più profondo d'Islanda, e gli iceberg che si staccano galleggiano lentamente verso il mare, fino alla spiaggia di sabbia nera dove brillano come diamanti.", f: "Qui sono state girate scene di due film di James Bond: Bersaglio mobile e La morte può attendere, con un inseguimento in auto sul ghiaccio." },
    // Croazia
    plit: { t: 'La pioggia della Regina Nera', s: "Racconta una leggenda che un'estate la siccità era così terribile che la gente pregò perfino la misteriosa Regina Nera. Lei mandò una pioggia che durò giorni e giorni, finché l'acqua riempì la valle e nacquero i laghi. Nel 1979 il parco di Plitvice è stato uno dei primi luoghi al mondo a entrare nel Patrimonio dell'UNESCO.", f: "Le barriere tra un lago e l'altro sono di travertino: muschi e alghe trattengono il calcare dell'acqua e le fanno crescere di circa un centimetro l'anno. Per proteggerle, fare il bagno è vietato." },
    krka: { t: 'La luce del fiume', s: "Skradinski buk scende in 17 gradini di travertino. Lungo le passerelle si vedono ancora i vecchi mulini ad acqua dove per secoli si è macinato il grano.", f: "Nel 1895 sulla Krka entrò in funzione la centrale di Jaruga, una delle prime al mondo a corrente alternata: grazie a lei Šibenik ebbe presto le strade illuminate con la luce elettrica." },
    visovac: { t: "L'isola dei frati", s: "Su un isolotto in mezzo alla Krka vivono i frati francescani, arrivati qui nel 1445. Il convento, circondato dagli alberi e dall'acqua, custodisce libri antichi e una pace che si sente anche dal battello.", f: "In Croazia per secoli si è scritto anche con la glagolitica, il più antico alfabeto slavo: alcuni preti la usarono nella messa fino all'Ottocento." },
    zagreb: { t: 'Il cannone di mezzogiorno', s: "Ogni giorno a mezzogiorno, dal 1877, dalla torre Lotrščak spara il cannone di Grič. La leggenda dice che una volta, con un solo colpo, centrò il pollo che il pascià turco stava mangiando sull'altra riva: l'esercito si spaventò e se ne andò.", f: "Le tegole colorate del tetto di San Marco disegnano due stemmi: a sinistra quello del Regno di Croazia, Dalmazia e Slavonia, a destra quello di Zagabria." },
    // ——— Croazia: storie per i capitoli che ne avevano solo una riga ———
    plit2: { t: 'Il salto del ruscello', s: "Il ruscello Plitvica, che forse ha dato il nome ai laghi, arriva dall'altopiano e salta tutto in una volta nel canyon dei laghi inferiori: è Veliki slap, la Grande cascata, 78 metri, la più alta della Croazia. Il salto non sta fermo: il travertino continua a crescere sul bordo e la cascata cambia forma poco a poco, anno dopo anno.", f: "Nel 1962 qui si girò Il tesoro del lago d'argento, il primo dei western tedeschi tratti dai romanzi di Karl May: i laghi di Plitvice facevano la parte del Far West." },
    skradin: { t: 'Il risotto delle dodici ore', s: "Skradin è una delle città più antiche della costa: i Romani la chiamavano Scardona e già allora era un porto sulla Krka, dove l'acqua dolce del fiume incontra quella salata del mare. Le stradine di pietra salgono verso i resti della fortezza Turina, da cui si vede tutto il fiume.", f: "Lo skradinski rižot, il risotto di vitello del paese, cuoce per otto-dodici ore e per tradizione lo preparano gli uomini, mescolando piano con un grande mestolo di legno. Va ordinato con qualche giorno di anticipo. Anthony Bourdain disse che ci avrebbe fatto il bagno dentro." },
    vranj: { t: 'La grotta disegnata da un minatore', s: "Vranjača ha due grandi sale. La prima, già conosciuta nell'Ottocento, è spoglia; la seconda è piena di stalattiti, stalagmiti, colonne e archi. Il primo disegno della grotta lo fece un minatore, Luigi Miotto: finì nelle mani del geologo viennese Fritz von Kerner, che nel 1904-1905 ne pubblicò la prima descrizione scientifica.", f: "Negli strati più profondi sono state trovate ossa di orso delle caverne, un gigante dell'era glaciale ormai estinto. Dal 1963 la grotta è un monumento naturale protetto." },
    cetina: { t: "L'Occhio della Terra", s: "Ai piedi della Dinara, la montagna più alta della Croazia, l'acqua sale da un abisso carsico in una pozza così blu che la chiamano l'Occhio della Terra. I sub l'hanno esplorata per oltre cento metri senza trovarne la fine. Da qui nasce la Cetina, che dopo un centinaio di chilometri arriva al mare a Omiš.", f: "A pochi passi c'è la chiesa del Santo Salvatore, Sveti Spas, costruita nel IX secolo: è una delle chiese antico-croate meglio conservate, circondata da un antico cimitero.", w: "La pozza è profonda e gelida: si guarda dal bordo." },
    zrmanja: { t: 'Il Far West di Winnetou', s: "Negli anni Sessanta le troupe dei film di Winnetou, l'eroe apache dei romanzi di Karl May, trovarono qui il loro Far West: il canyon della Zrmanja diventò il Rio Pecos, e dal belvedere di Pariževačka glavica gli eroi guardavano il fiume. Ancora oggi c'è chi viene fin qui per ritrovare i luoghi dei film.", f: "La Zrmanja è lunga quasi settanta chilometri e scende a salti di travertino: a Berberov buk i kayak scendono proprio giù per la cascata.", w: "In kayak tenete sempre il giubbotto salvagente e seguite la guida sui salti." },
    rastoke: { t: 'Dove il fiume si scioglie', s: "Il nome viene da una parola che vuol dire sciogliersi, disperdersi: qui la Slunjčica si divide in tanti rami che scorrono su barriere di travertino e cadono a cascatelle nella Korana. Per secoli i mulini ad acqua di Rastoke hanno macinato il grano per tutta la zona: un tempo erano più di venti, con le ruote che giravano sotto le case.", f: "Il primo a scriverne fu il sacerdote e scrittore Adolfo Veber Tkalčević, nel 1860: parlò di una Slunjčica «sorprendentemente bella e verdolina». Per le cascate e il travertino, Rastoke è chiamata la piccola Plitvice." },
    zvir: { t: 'La centrale nella grotta verde', s: "Zeleni vir vuol dire «vortice verde»: l'acqua sgorga in una grotta e cade a cascata in una pozza color smeraldo. Nel 1921, proprio qui, fu costruita una piccola centrale idroelettrica, la Munjara: fu la prima di questa parte della Croazia e funziona ancora.", f: "Dal 1962 Zeleni vir è protetto insieme al Vražji prolaz, il Passo del Diavolo: un canyon lungo 800 metri, largo in certi punti appena due metri, tra pareti alte fino a cento.", w: "Il sentiero del Vražji prolaz è stato chiuso dopo i danni delle alluvioni: controllate sul posto se è aperto prima di entrarci." },
    // ——— Croazia: capitoli nuovi ———
    nutjak: { t: 'La sentinella sulla Cetina', s: "Tra il 1482 e il 1492 Žarko Dražojević, principe di Poljica, costruì questa fortezza su uno sperone di roccia sopra la Cetina, proprio dove il fiume lascia la piana di Sinj ed entra nel canyon. Doveva sorvegliare il ponte e fermare le incursioni ottomane. Era così importante che nel 1492 papa Innocenzo VIII destinò alla sua manutenzione le offerte raccolte dai pellegrini.", f: "Con la pace di Karlowitz del 1699 il fiume diventò un confine: Nutjak passò a Venezia, mentre la riva di fronte restò all'Impero ottomano." },
    kamacnik: { t: 'Un canyon in miniatura', s: "Il Kamačnik esce da una sorgente carsica profondissima e dopo appena tre chilometri si getta nella Dobra. In così poco spazio ha scavato un canyon stretto e verde, che si percorre su un sentiero con passerelle e ponticelli sopra le rapide. I sub hanno seguito la sorgente fino a 118 metri di profondità, e il condotto continua ancora.", f: "Lungo il sentiero c'è la Panova staza, il sentiero di Pan: strumenti musicali di quercia da suonare, il primo percorso musicale in un'area protetta della Croazia." },
    lokve: { t: 'Il lago della gioventù', s: "Il lago di Lokve non c'era: tra il 1952 e il 1955 più di ventimila persone delle brigate di lavoro volontario costruirono la diga che sbarrò il fiume, per dare acqua alla centrale idroelettrica di Vinodol. Per questo all'inizio si chiamava Omladinsko jezero, il Lago della Gioventù. Sott'acqua è rimasto un piccolo borgo sommerso, che riaffiora quando il lago viene svuotato per la manutenzione.", f: "Nel 1973 qui fu pescata una trota di 25,4 chili: allora era la trota di fiume più grande mai pescata al mondo." },
    lokvarka: { t: 'La grotta dei cento anni', s: "Lokvarka fu scoperta nel 1911 e già l'anno dopo era aperta ai visitatori: è la grotta turistica più profonda della Croazia. Si scende per sale e cunicoli pieni di stalattiti e stalagmiti; in tutto la grotta è lunga circa 1.200 metri e arriva a quasi 280 metri sotto l'ingresso.", f: "A Lokve si raccontano storie di creature misteriose dei boschi e delle grotte, che in paese ogni tanto vengono messe in scena. Nel 2012 la grotta ha festeggiato i suoi primi cent'anni di visite." },
    // ——— Islanda: capitoli nuovi ———
    helgafell: { t: 'La collina dei tre desideri', s: "Helgafell, il «monte sacro», è una collinetta di settanta metri vicino a Stykkishólmur, ma per i primi coloni era un luogo santo: credevano che, morendo, sarebbero andati ad abitarci dentro. Ai suoi piedi, secondo la tradizione, è sepolta Guðrún Ósvífursdóttir, l'eroina della saga di Laxdæla.", f: "Chi sale per la prima volta può esprimere tre desideri, rispettando le regole: partire dalla tomba di Guðrún, non parlare e non voltarsi mai durante la salita, e in cima guardare verso est. I desideri devono essere buoni e non vanno raccontati a nessuno." },
    gardar: { t: 'La nave che riposa', s: "Il Garðar BA 64 fu costruito in Norvegia nel 1912 come baleniera, e per quasi settant'anni passò da un armatore all'altro, a caccia di balene, aringhe e merluzzi. Nel 1981, finito il servizio, fu portato a riva e lasciato qui, sulla spiaggia di Skápadalur: è la più vecchia nave d'acciaio d'Islanda.", f: "Il nome di Patreksfjörður viene da san Patrizio: il colono che lo abitò per primo era stato cresciuto da un vescovo delle isole Ebridi devoto al santo.", w: "Non salite sul relitto: lamiere e ruggine possono cedere." },
    grettislaug: { t: 'La nuotata di Grettir', s: "Grettir il Forte, il più famoso fuorilegge delle saghe, passò gli ultimi tre anni sull'isola di Drangey, una fortezza di roccia in mezzo al fiordo. Una notte il fuoco si spense: Grettir si buttò in mare e nuotò per circa sette chilometri fino alla costa per prenderne dell'altro. Arrivato a riva, si scaldò in questa sorgente calda, che da allora porta il suo nome.", f: "Dalla vasca si vede Drangey all'orizzonte. Nella saga Grettir è forte come dieci uomini, ma ha paura del buio: è la maledizione del fantasma Glámr, che aveva sconfitto." },
    glaumbaer: { t: 'Il bambino nato in America', s: "Le case di Glaumbær sono fatte di torba e zolle d'erba su uno scheletro di legno: per secoli in Islanda si è vissuto così, al caldo sotto il prato. In questa fattoria visse Snorri Þorfinnsson, il primo europeo nato nel continente americano: sua madre Guðríður lo mise al mondo poco dopo l'anno Mille nel Vínland, la terra trovata dai vichinghi oltre la Groenlandia.", f: "Accanto alla chiesa c'è una statua di Guðríður con il piccolo Snorri sulla spalla. Fu una delle donne più viaggiate del Medioevo: arrivò fino a Roma in pellegrinaggio." },
    dimmuborgir: { t: 'La casa dei Ragazzi di Natale', s: "Dimmuborgir vuol dire «castelli scuri»: torri, archi e grotte di lava nati circa 2.300 anni fa, quando un lago di lava si raffreddò sopra una palude e poi si svuotò, lasciando in piedi solo le colonne. Per gli islandesi è la casa degli Jólasveinar, i tredici Ragazzi di Natale, figli della terribile orchessa Grýla. Ognuno ha il suo vizio: c'è chi lecca le pentole, chi ruba le salsicce, chi sbatte le porte.", f: "Una leggenda più antica dice che qui atterrò il diavolo quando fu cacciato dal cielo, e che Dimmuborgir sia una porta dell'inferno. Oggi, più tranquillamente, a dicembre i Ragazzi di Natale accolgono i bambini tra le rocce." },
    grjotagja: { t: 'Il bagno dei fuorilegge', s: "Dentro questa spaccatura nella lava c'è un laghetto di acqua calda e limpidissima. Si racconta che nel Settecento lo usasse di nascosto un fuorilegge, Jón Markússon; più tardi diventò il bagno degli abitanti del Mývatn. Poi, tra il 1975 e il 1984, le eruzioni del vicino Krafla scaldarono l'acqua oltre i cinquanta gradi, e il bagno finì.", f: "Nella serie Il Trono di Spade qui si amano Jon Snow e Ygritte, nella terza stagione.", w: "Fare il bagno è vietato: l'acqua è troppo calda e la grotta è fragile." },
    holuhraun: { t: 'Sei mesi di fuoco', s: "Tra l'agosto 2014 e il febbraio 2015 da una fessura del sistema vulcanico del Bárðarbunga uscì lava per sei mesi di fila. Nacque un campo di lava di circa 85 chilometri quadrati, più grande dell'isola di Manhattan: la più grande eruzione islandese dai tempi del Laki, nel Settecento.", f: "È uno dei paesaggi della Terra più simili a Marte: qui sono stati provati prototipi di rover marziani.", w: "La lava è giovane e il campo è protetto: si cammina solo dove la guida indica." },
    asbyrgi: { t: 'Lo zoccolo di Sleipnir', s: "Ásbyrgi è un canyon a ferro di cavallo lungo circa tre chilometri e mezzo, con pareti alte fino a cento metri. La leggenda dice che lo ha lasciato Sleipnir, il cavallo a otto zampe di Odino, appoggiando uno zoccolo mentre galoppava sopra l'Islanda. I geologi raccontano un'altra storia: enormi alluvioni glaciali del fiume Jökulsá á Fjöllum scavarono la roccia in pochissimo tempo.", f: "In mezzo al ferro di cavallo c'è uno sperone di roccia chiamato Eyjan, «l'isola». Per qualcuno Ásbyrgi è anche la capitale del popolo nascosto, gli elfi d'Islanda." },
    hveravellir: { t: 'Eyvindur e Halla', s: "Nel Settecento, in questa zona di sorgenti bollenti in mezzo agli altipiani deserti, visse per anni Fjalla-Eyvindur, «Eyvindur delle montagne», il fuorilegge più famoso d'Islanda, insieme a sua moglie Halla. Si nascondevano in rifugi di pietra e cuocevano la carne nell'acqua di una sorgente che ancora oggi si chiama Eyvindarhver.", f: "Si vedono ancora i resti del loro rifugio. La loro storia è diventata un dramma teatrale e, nel 1918, un celebre film muto svedese.", w: "Le sorgenti sono bollenti: restate sulle passerelle." },
    gullfoss: { t: 'La ragazza che difese la cascata', s: "Il fiume Hvítá precipita in due salti, per circa 32 metri in tutto, dentro un canyon stretto: con il sole la nebbiolina si colora e sembra oro, da qui il nome, «cascata d'oro». All'inizio del Novecento c'era chi voleva sfruttarla per produrre elettricità. Sigríður Tómasdóttir, figlia del contadino di Brattholt, si oppose per anni e, si racconta, andò a piedi fino a Reykjavík per difenderla.", f: "Una targa vicino al sentiero ricorda Sigríður come la prima ambientalista d'Islanda. La cascata è protetta dal 1979." },
    glymur: { t: 'La balena Testa rossa', s: "Un uomo tradì una donna degli elfi, e lei per vendetta lo trasformò nella balena più cattiva del mare: Rauðhöfði, Testa rossa, che affondava le barche nel fiordo. Un vecchio prete cieco riuscì ad attirarla su per il fiume: quando la balena passò la gola della cascata, la terra tremò e il fragore fu tale che la cascata si chiamò Glymur, «il rombo». La balena morì nel lago in cima, che da allora si chiama Hvalvatn, il lago della balena.", f: "Con i suoi 198 metri, per secoli Glymur è stata considerata la cascata più alta d'Islanda; nel 2011 è stata superata da Morsárfoss, misurata solo allora.", w: "Il sentiero guada il fiume e corre sul bordo del canyon: scarpe buone e prudenza." },
    berserkjahraun: { t: 'Il prezzo della sposa', s: "Nella saga di Eyrbyggja il contadino Víga-Styrr aveva al suo servizio due berserker, guerrieri svedesi che in battaglia entravano in una furia selvaggia. Uno di loro chiese in sposa sua figlia. Styrr finse di accettare, a una condizione: aprire in una sola notte un sentiero attraverso il campo di lava. I due ci riuscirono, ma Styrr li fece morire con un inganno e li seppellì accanto al sentiero.", f: "Il sentiero dei berserker, Berserkjagata, si vede ancora tra i blocchi di lava, con i muretti di pietra ai lati." },
    raudfeldsgja: { t: 'Lo spirito del ghiacciaio', s: "Bárður era per metà uomo e per metà troll. Un giorno i suoi nipoti Rauðfeldur e Sölvi spinsero la figlia di Bárður, Helga, su un iceberg, che la portò via fino in Groenlandia. Bárður, furioso, gettò Rauðfeldur in questa spaccatura della montagna e Sölvi giù da una scogliera. Poi sparì dentro il ghiacciaio dello Snæfellsjökull, e da allora ne è lo spirito protettore.", f: "Ad Arnarstapi, poco lontano, c'è una grande statua di pietra di Bárður: per la gente della penisola è lui che veglia su chi va per mare.", w: "Dentro la gola si cammina nell'acqua del ruscello: scarpe impermeabili e attenzione ai sassi bagnati." },
    djupalonssandur: { t: 'Quanto sei forte?', s: "Qui un tempo c'era una delle stazioni di pesca più affollate d'Islanda, con decine di barche a remi. Per essere presi come rematori bisognava superare una prova: sulla spiaggia ci sono ancora quattro pietre, Fullsterkur (154 chili), Hálfsterkur (100), Hálfdrættingur (54) e Amlóði (23). Chi non riusciva a sollevare almeno quella da 54 non saliva in barca.", f: "I pezzi di ferro arrugginito sulla spiaggia sono del peschereccio inglese Epine, naufragato qui il 13 marzo 1948: dei diciannove uomini a bordo se ne salvarono cinque. Sono un ricordo protetto: lasciateli dove sono.", w: "Le onde qui arrivano all'improvviso molto più in alto del solito: non voltate mai le spalle al mare." },
    kirkjufell: { t: 'La montagna a punta di freccia', s: "Kirkjufell, la «montagna chiesa», alta 463 metri, si alza da sola sul mare vicino a Grundarfjörður: vista di fianco sembra un campanile. Con la cascatella di Kirkjufellsfoss davanti è forse il paesaggio più fotografato d'Islanda. La sua forma viene dai ghiacciai, che l'hanno levigata da tutti i lati.", f: "Nel Trono di Spade è la «montagna a punta di freccia» che i personaggi vedono oltre la Barriera.", w: "La salita in cima è ripida ed esposta: si fotografa dal basso." },
    gudrunarlaug: { t: 'Guðrún e i suoi amori', s: "Nella saga di Laxdæla, Guðrún Ósvífursdóttir è la donna più bella e intelligente del suo tempo, e cresce proprio qui, a Laugar. Si sposa quattro volte, e i due uomini che ama di più diventano nemici, fino alla tragedia. In questa sorgente calda, racconta la saga, Guðrún faceva il bagno.", f: "Da vecchia, quando il figlio le chiese chi avesse amato di più, rispose con una frase diventata famosa: «Fui peggiore con colui che amavo di più». La vasca di oggi è stata ricostruita nel 2009 sul luogo di quella antica." },
    kolugljufur: { t: 'La troll che scavò il canyon', s: "Il fiume Víðidalsá qui precipita in una serie di cascate, i Kolufossar, dentro una gola profonda quaranta-cinquanta metri e lunga circa un chilometro. La leggenda dice che a scavarla fu una donna troll di nome Kola, che viveva nel canyon.", f: "Il Víðidalsá è uno dei fiumi da salmone più famosi d'Islanda." },
    hvitserkur: { t: 'Il troll sorpreso dal sole', s: "Hvítserkur è uno scoglio di basalto alto circa 15 metri, con due archi alla base: sembra un drago, o un animale enorme che si china a bere dal mare. La leggenda dice che era un troll venuto dai fiordi dello Strandir per abbattere le campane del convento di Þingeyrar, che non sopportava. Era così concentrato che non si accorse dell'alba: il primo raggio di sole lo trasformò in pietra.", f: "Il nome vuol dire «camicia bianca»: è il guano degli uccelli marini che ci fanno il nido." },
    studlagil: { t: 'Il canyon che nessuno vedeva', s: "Fino a pochi anni fa quasi nessuno conosceva Stuðlagil: le sue pareti di colonne di basalto erano nascoste dalle acque grigie e impetuose del fiume Jökla. Poi, negli anni Duemila, a monte fu costruita la grande diga di Kárahnjúkar: il fiume si abbassò e l'acqua diventò di un azzurro-verde limpido. Così sono comparse le colonne, e Stuðlagil è diventato uno dei canyon più belli d'Islanda.", f: "Le colonne di basalto si formano quando la lava si raffredda lentamente e si spacca come il fango che secca, in prismi quasi sempre a sei lati." },
    stokksnes: { t: 'Il villaggio di un film mai girato', s: "Sotto le punte nere del Vestrahorn, che si specchiano nella sabbia bagnata, c'è un villaggio vichingo con case di legno e torba. Sembra antico, ma è una scenografia: fu costruito per un film che poi non è mai stato girato, e da allora è rimasto lì, consumato dal vento.", f: "Il Vestrahorn è alto circa 450 metri ed è fatto di gabbro, una roccia vulcanica che si è raffreddata in profondità, sotto terra." },
    svartifoss: { t: 'La cascata che ispirò una chiesa', s: "Svartifoss, la «cascata nera», scende per una ventina di metri davanti a una parete di colonne di basalto scuro che pendono come le canne di un organo. Le colonne si formarono quando la lava si raffreddò lentamente, spaccandosi in prismi.", f: "L'architetto Guðjón Samúelsson si ispirò a queste colonne per la chiesa di Hallgrímskirkja a Reykjavík e per il Teatro Nazionale." },
    fjadrargljufur: { t: 'Colpa di una canzone', s: "Il fiume Fjaðrá ha scavato questo canyon serpeggiante, profondo fino a cento metri, alla fine dell'ultima glaciazione. Per migliaia di anni ci sono venuti in pochi. Poi, nel 2015, Justin Bieber girò qui il video di I'll Show You: arrivarono così tanti visitatori che nel 2019 il canyon fu chiuso per un periodo, per proteggere la vegetazione.", f: "Fjaðrárgljúfur vuol dire «canyon del fiume delle piume»." },
    reynisfjara: { t: 'I troll e la nave', s: "Davanti alla spiaggia nera escono dal mare i Reynisdrangar, punte di basalto alte fino a 66 metri. Secondo la leggenda erano due troll che di notte cercavano di trascinare a riva una nave a tre alberi: lavorarono troppo a lungo, il sole li sorprese e li trasformò in pietra, insieme alla nave.", f: "Sulla spiaggia, le colonne di basalto della grotta di Hálsanefshellir sembrano una scala per giganti.", w: "È una delle spiagge più pericolose d'Islanda: onde anomale arrivano all'improvviso molto in alto e trascinano in mare. Restate lontani dall'acqua e non voltatele mai le spalle." },
    skogafoss: { t: 'Il forziere di Þrasi', s: "Skógafoss cade da sessanta metri ed è larga venticinque; nei giorni di sole ha quasi sempre un arcobaleno. La leggenda dice che il primo colono della zona, il vichingo Þrasi Þórólfsson, nascose un forziere pieno d'oro in una grotta dietro la cascata. Anni dopo un ragazzo riuscì ad afferrarne l'anello, ma il forziere scivolò via e gli rimase in mano solo quello.", f: "Si dice che l'anello sia finito sulla porta della chiesa di Skógar e che oggi si trovi nel museo del paese." },
    strokkur: { t: 'Il geyser che non delude', s: "Nella valle di Haukadalur c'è il Geysir, la sorgente che ha dato il nome a tutti i geyser del mondo: in islandese geysa vuol dire «sgorgare». Oggi il Geysir dorme quasi sempre, ma accanto c'è Strokkur, che non delude mai: ogni cinque-dieci minuti lancia l'acqua bollente a 15-20 metri, a volte fino a 40.", f: "Prima del getto guardate la pozza: l'acqua si gonfia in una grande bolla azzurra che per un istante sembra vetro.", w: "Restate dietro le corde: l'acqua è bollente e il vento porta gli spruzzi." },
    aldeyjarfoss: { t: 'Le canne d\'organo del fiume', s: "Lo Skjálfandafljót, lo stesso fiume di Goðafoss, qui salta in una gola di colonne di basalto nere, dritte come le canne di un organo. Aldeyjarfoss si trova dove comincia la pista di Sprengisandur, l'antica via che attraversa il deserto degli Highlands: chi la percorreva un tempo voleva arrivare in fretta dall'altra parte, per paura del freddo, dei fuorilegge e dei fantasmi.", f: "Su quella paura gli islandesi hanno scritto una canzone, «Á Sprengisandi»: un viaggiatore che sprona il cavallo perché si fa buio e nel deserto si aggirano spiriti e banditi." },
    hverfjall: { t: 'Il cratere di cenere', s: "Circa 2.500 anni fa il magma salì fino a una falda d'acqua e la fece esplodere in vapore. In pochi giorni la cenere ricadde tutta intorno alla bocca e formò un anello perfetto, largo circa un chilometro. Dal bordo si vedono il lago Mývatn, i campi di lava di Dimmuborgir e, nelle giornate limpide, le montagne degli Highlands.", f: "Gli islandesi non sono d'accordo nemmeno sul nome: c'è chi dice Hverfjall, «montagna», e chi Hverfell, «collina». Sulle mappe si trovano tutti e due.", w: "Si sale e si cammina solo sul sentiero segnato: la cenere dei fianchi si rovina con un passo e i segni restano per anni." },
    hverir: { t: 'Dove la terra respira', s: "Ai piedi del Námafjall il terreno fuma, sibila e ribolle. Le fumarole soffiano vapore come camini, le pozze di fango grigio fanno bolle lente e la terra si colora di giallo, arancio e rosso per lo zolfo e i minerali. Qui sotto, a poca profondità, c'è il calore della zona vulcanica di Krafla.", f: "L'odore di uova marce è idrogeno solforato: dopo qualche minuto il naso quasi non lo sente più.", w: "Il fango e l'acqua sono vicini ai 100 gradi e la crosta può essere sottile: restate sempre sui sentieri e dietro le corde." },
    haifoss: { t: 'La cascata alta e il suo vicino', s: "Il fiume Fossá arriva dall'altopiano e si butta per 122 metri in un canyon enorme, scavato nei basalti della valle di Þjórsárdalur. Accanto, quasi spalla a spalla, scende una seconda cascata più piccola. Dal bordo del canyon le si vede insieme, con il fondo della gola così lontano che l'acqua sembra cadere al rallentatore.", f: "Háifoss vuol dire «cascata alta». La sorella si chiama Granni, cioè «il vicino».", w: "Sul bordo del canyon non ci sono parapetti: restate a qualche metro dal ciglio, soprattutto con il vento." },
    husavik: { t: 'La baia delle case', s: "Intorno all'870, prima ancora che l'Islanda avesse coloni stabili, il vichingo svedese Garðar Svavarsson passò qui un inverno e costruì una casa sulla riva. Da quella casa viene il nome: Húsavík, «la baia delle case». Oggi il paese vive del mare e delle balene: nella baia di Skjálfandi si vedono megattere, balenottere e delfini, e d'estate escono le barche ogni giorno.", f: "Húsavík ha un museo delle balene in un vecchio macello sul porto, e nel 2020 è finita in una canzone del film «Eurovision Song Contest», candidata all'Oscar." },
    hengifoss: { t: 'Le strisce del tempo', s: "Hengifoss scende per 128 metri lungo una parete a strisce: strati scuri di basalto e, in mezzo, sottili fasce rosse. Ogni striscia nera è una colata di lava; quelle rosse sono il terreno e la cenere che si depositarono nelle lunghe pause tra un'eruzione e l'altra, cotti dalla lava arrivata dopo. È un libro di pietra, da leggere dal basso verso l'alto.", f: "Il lago Lagarfljót, ai piedi del sentiero, ha il suo mostro: secondo la leggenda una ragazza mise un piccolo verme su un anello d'oro per far crescere l'oro, ma crebbe il verme, finché lei spaventata non lo gettò nel lago. Lì sarebbe diventato il Lagarfljótsormurinn, il serpente gigante." },
    hvalnes: { t: 'Il faro delle volpi', s: "Sulla punta di una lingua di ghiaia, tra l'oceano e una laguna, sta un piccolo faro arancione. Alle spalle si alza l'Eystrahorn, una montagna di roccia vulcanica raffreddata in profondità, scura e tagliente. È uno degli angoli più solitari della costa orientale: capita di vedere cigni nella laguna e, se si è fortunati, una volpe artica che attraversa la spiaggia.", f: "Hvalnes vuol dire «promontorio delle balene»: le balene arenate sulla spiaggia erano una ricchezza per chi viveva qui." },
    dyrholaey: { t: 'La collina con la porta', s: "Dyrhólaey è un promontorio che finisce in mare con un enorme arco di roccia: il nome vuol dire proprio «l'isola della collina con la porta». Dall'alto, vicino al faro, si vedono a est i faraglioni di Reynisdrangar e la spiaggia nera, a ovest una costa di sabbia che sembra non finire mai.", f: "L'arco è così grande che nel 1993 un pilota ci passò in mezzo con un piccolo aereo.", w: "Le scogliere franano e il vento è fortissimo: restate dietro le corde, lontani dal bordo." },
  };
  Object.assign(SAGA, LIB.capitoli);
  const COVER = LIB.copertina || {
    no: ['Il libro delle saghe', 'Leggende, storie e curiosità della Norvegia, da leggere prima di partire.'],
    is: ['Il libro delle saghe', "Storie dell'isola dove le saghe sono nate, un capitolo per luogo."],
    hr: ['Il libro delle storie', 'Leggende e curiosità della Croazia, un capitolo per luogo.']
  }[REG];
  // capitoli in più, solo nel libro: si agganciano a una tappa del programma (m = parte del suo nome), da cui prendono giorno e posizione sulla carta
  const XCH = {
    hr27: [['nutjak', 'Nutjak', 'Fortezza di Nutjak'], ['kamacnik', 'Kamačnik', 'Canyon del Kamačnik'], ['lokve', 'Lago di Lokve', 'Lago di Lokve'], ['lokvarka', 'Lokvarka', 'Grotta Lokvarka']],
    is27a: [['helgafell', 'Helgafell', 'Helgafell'], ['gardar', 'Garðar', 'Relitto del Garðar'], ['grettislaug', 'Grettislaug', 'Grettislaug'], ['glaumbaer', 'Glaumbær', 'Fattoria di Glaumbær'], ['dimmuborgir', 'Dimmuborgir', 'Dimmuborgir'], ['grjotagja', 'Grjótagjá', 'Grjótagjá'],
      ['holuhraun', 'Holuhraun', 'Holuhraun'], ['asbyrgi', 'Ásbyrgi', 'Ásbyrgi'], ['hveravellir', 'Hveravellir', 'Hveravellir'], ['gullfoss', 'Gullfoss', 'Gullfoss']],
    is27b: [['glymur', 'Glymur', 'Glymur'], ['berserkjahraun', 'Berserkjahraun', 'Berserkjahraun'], ['raudfeldsgja', 'Rauðfeldsgjá', 'Rauðfeldsgjá'], ['djupalonssandur', 'Djúpalónssandur', 'Djúpalónssandur'], ['kirkjufell', 'Kirkjufell', 'Kirkjufell'],
      ['gudrunarlaug', 'Guðrúnarlaug', 'Guðrúnarlaug'], ['kolugljufur', 'Kolugljúfur', 'Kolugljúfur'], ['hvitserkur', 'Hvítserkur', 'Hvítserkur'], ['studlagil', 'Stuðlagil', 'Stuðlagil'], ['stokksnes', 'Stokksnes', 'Stokksnes e il Vestrahorn'],
      ['svartifoss', 'Svartifoss', 'Svartifoss'], ['fjadrargljufur', 'Fjaðrárgljúfur', 'Fjaðrárgljúfur'], ['reynisfjara', 'Reynisfjara', 'Reynisfjara'], ['skogafoss', 'Skógafoss', 'Skógafoss'], ['gullfoss', 'Gullfoss', 'Gullfoss'], ['strokkur', 'Gullfoss e Strokkur', 'Geysir e Strokkur']]
  };
  function stopOf(test) {   // la tappa del programma che soddisfa test: giorno, ordine nella giornata e la tappa stessa
    const days = T.days || [];
    for (let d = 0; d < days.length; d++) {
      let hit = null, n = 0; const walk = o => { if (hit || !o || typeof o !== 'object') return; if (typeof o.n === 'string' && Array.isArray(o.ll)) { n++; if (test(o)) { hit = { o, d, i: n }; return; } } for (const v of Object.values(o)) walk(v); };
      walk(days[d]); if (hit) return hit;
    }
    return null;
  }
  let CH = null;
  const chapters = () => CH || (CH = (() => {
    const base = SC.map(s => { const st = stopOf(o => o.foto === s.k); return { ...s, sg: SAGA[s.k], _o: st ? st.d * 1000 + st.i : (s.day || 0) * 1000 + 999 }; });
    const extra = (XCH[TID] || []).map(([k, m, n]) => { const st = stopOf(o => o.n.includes(m)); return st && SAGA[k] && { k, n, hook: SAGA[k].t, day: st.d, ll: st.o.ll, sg: SAGA[k], _o: st.d * 1000 + st.i + .5 }; }).filter(Boolean);
    return [...base, ...extra.filter(x => !base.some(b => b.k === x.k))].sort((a, b) => a._o - b._o);
  })());

  // ——— texture: carta e cuoio, disegnate una volta sola in un'immagine (i filtri SVG rallentavano le animazioni) ———
  function bakeTexture(kind) {
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const c = cv.getContext('2d'), img = c.createImageData(N, N), d = img.data;
    let seed = kind === 'paper' ? 11 : 29; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    // rumore morbido che si ripete senza giunture
    const G = 32, grid = Array.from({ length: G * G }, rnd), at = (x, y) => grid[((y % G + G) % G) * G + ((x % G + G) % G)];
    const val = (x, y, s) => { const gx = x / s, gy = y / s, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, sm = t => t * t * (3 - 2 * t);
      const a = at(x0, y0), b = at(x0 + 1, y0), cc = at(x0, y0 + 1), dd = at(x0 + 1, y0 + 1); return a + (b - a) * sm(fx) + (cc - a) * sm(fy) + (a - b - cc + dd) * sm(fx) * sm(fy); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      if (kind === 'paper') {
        const v = val(x, y, 8) * .5 + val(x, y, 2) * .5, grain = rnd();
        d[i] = 115; d[i + 1] = 76; d[i + 2] = 30; d[i + 3] = Math.round(18 * v + 22 * grain * grain);
      } else {   // cuoio: piccoli rilievi illuminati da sinistra in alto
        const h = (x2, y2) => val(x2, y2, 2.2) * .55 + val(x2, y2, .9) * .45, sl = h(x + 1, y + 1) - h(x - 1, y - 1);
        if (sl > 0) { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.min(255, Math.round(sl * 70)); } else { d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = Math.min(255, Math.round(-sl * 120 + val(x, y, 16) * 22)); }
      }
    }
    c.putImageData(img, 0, 0);
    return 'url(' + cv.toDataURL('image/png') + ')';
  }
  root.style.setProperty('--esp-paper', bakeTexture('paper'));
  root.style.setProperty('--esp-leather', bakeTexture('leather'));

  // ——— 1. SFONDI DA PROVARE: cambiano da sezione a sezione ———
  const BGS = [['semplice', 'Semplice'], ['aurora', 'Aurora'], ['disegno', 'Disegno'], ['diario', 'Diario']];
  const PHOTOS = { no: ['geir', 'preik', 'troll', 'lofo', 'aur'], is: ['kirk', 'jok', 'dynj', 'landm', 'selja', 'skoga', 'puff', 'cave', 'sand', 'aur'], hr: ['plit', 'krka', 'zag'] }[REG];
  const ILLUS = T.libro ? [...new Set(T.days.map(d => d.art))] : { no: ['geiranger', 'telemark', 'preikestolen', 'hardanger', 'naeroy', 'ghiacciai', 'trollstigen', 'dovre', 'ryfylke', 'arrivo'], is: ['iceberg', 'vulcano', 'scogliere', 'geotermia', 'cascatais', 'riolite', 'basalto', 'balena'], hr: ['laghi', 'krka', 'zagabria', 'rastoke', 'canyon', 'grotta'] }[REG];
  const SECT = ['programma', 'mappa', 'scopri', 'giochi', 'info'];
  const sect = () => Math.max(0, SECT.indexOf(location.hash.slice(1)));
  const artSVG = k => { if (!window.ART) return ''; let s = window.ART.card(k); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); return s; };
  const isDark = () => { const t = root.dataset.theme; return t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches); };
  const cloud = '<svg viewBox="0 0 200 70"><path d="M20 60C2 60 2 38 22 36C20 16 50 10 62 26C70 6 108 4 116 28C130 14 160 20 158 40C182 36 192 60 170 62Z"/></svg>';
  const bird = '<svg viewBox="0 0 40 16"><path d="M2 12Q10 2 20 10Q30 2 38 12"/></svg>';
  const FX = `<div class="clouds"><i style="top:8%;animation-duration:95s;animation-delay:-20s;width:220px">${cloud}</i><i style="top:22%;animation-duration:130s;animation-delay:-80s;width:160px;opacity:.7">${cloud}</i><i style="top:40%;animation-duration:110s;animation-delay:-50s;width:260px;opacity:.5">${cloud}</i></div>
    <div class="birds"><i style="--y:16%">${bird}${bird}${bird}${bird}</i><i style="--y:30%;animation-delay:-14s;animation-duration:34s">${bird}${bird}${bird}</i></div>
    <div class="shoot"><i></i><i style="top:12%;left:70%;animation-delay:-9s;animation-duration:19s"></i></div>`;
  // diario: schizzi a inchiostro sui lati della pagina (come in un taccuino di viaggio) e due colonne di rune nei margini.
  // Ogni sezione ha i suoi due schizzi, che si disegnano da soli quando ci arrivi; gli altri due restano fissi per tutto il viaggio.
  const dot = (x, y, r = 1.6) => `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;
  const waves = (y, n, x = 2, w = 16) => `M${x},${y}` + Array.from({ length: n }, () => `q${w / 2},-5 ${w},0`).join('');
  const SKETCH = {
    nave: ['M10,70Q60,92 108,66', 'M14,64Q60,76 104,60', 'M16,68Q60,82 104,64', 'M104,60Q114,48 108,36Q104,30 99,34Q97,38 101,40', 'M14,64Q6,54 12,44Q15,40 18,44',
      [30, 68.5, 44, 71, 58, 71.5, 72, 70.5, 86, 67.5].reduce((a, v, k, A) => k % 2 ? a : a + dot(v, A[k + 1], 4), ''), 'M58,66L58,12', 'M32,17L84,17', 'M34,18Q29,40 36,58L80,58Q87,40 82,18',
      'M46,18Q42,40 47,58M58,18L58,58M70,18Q74,40 69,58', 'M28,76L20,90M42,79L36,94M74,78L80,93M88,74L96,88', waves(98, 7), waves(108, 6, 10)],
    monti: ['M2,80L28,40L40,56L58,24L76,52L88,40L118,80', 'M52,34L58,24L64,34Q61,31 58,35Q55,31 52,34', 'M23,48L28,40L33,48Q30,45 28,48Q26,45 23,48',
      'M58,32L53,48M62,38L57,54M66,44L61,60M71,50L67,62M30,46L26,60M34,52L30,66M90,46L86,62M96,54L92,68M102,62L98,72', 'M6,86L114,86M16,92L56,92M70,92L104,92M30,98L80,98',
      dot(96, 18, 8), 'M96,4L96,7M107,8L105,10M110,18L107,18M85,8L87,10M82,18L85,18', 'M14,22q4,-4 8,0q4,-4 8,0M34,14q3,-3 6,0q3,-3 6,0'],
    bussola: [dot(60, 62, 42), dot(60, 62, 37), 'M60,16L66,56L106,62L66,68L60,108L54,68L14,62L54,56Z', 'M60,16L60,108M14,62L106,62',
      'M60,62L80,42L68,58M60,62L80,82L64,70M60,62L40,82L52,66M60,62L40,40L56,54', dot(60, 62, 3), 'M56,10L56,2L64,10L64,2',
      Array.from({ length: 24 }, (_, k) => { const a = k * Math.PI / 12, c = Math.cos(a), s = Math.sin(a), r = k % 2 ? 39 : 38; return `M${(60 + c * r).toFixed(1)},${(62 + s * r).toFixed(1)}L${(60 + c * 42).toFixed(1)},${(62 + s * 42).toFixed(1)}`; }).join('')],
    chiesa: ['M30,110L90,110L90,80L30,80Z', 'M22,84L60,62L98,84', 'M40,66L80,66L80,54L40,54', 'M32,68L60,44L88,68', 'M50,48L70,48L70,38L50,38', 'M43,50L60,24L77,50', 'M60,24L60,8',
      'M77,50Q85,44 83,38Q81,35 78,39M43,50Q35,44 37,38Q39,35 42,39M88,68Q96,62 94,56Q92,53 89,57M32,68Q24,62 26,56Q28,53 31,57', 'M54,110L54,94Q60,87 66,94L66,110',
      'M30,76L37,73M41,72L48,69M72,69L79,72M83,73L90,76M38,92L38,102M82,92L82,102', 'M8,113Q60,118 112,113'],
    geyser: ['M4,104Q60,94 116,104', 'M38,101Q60,88 82,101', 'M56,92Q51,62 57,34Q60,22 63,34Q69,62 64,92', 'M58,32q-15,-3 -13,-14q2,-11 15,-7q6,-11 17,-2q12,-2 10,10q9,8 -3,13q-9,6 -18,0',
      'M42,52l-2,5M78,48l2,5M38,66l-3,3M82,64l3,3M48,40l-2,4', 'M6,30L18,12L26,24L32,18L44,34', 'M90,22l-3,-4M96,20l0,-5M102,22l3,-4'],
    faro: ['M48,96L53,40L67,40L72,96Z', 'M50,80L70,80M51,66L69,66M52,52L68,52', 'M50,40L50,30L70,30L70,40', 'M50,30Q60,18 70,30', 'M60,19L60,13',
      'M73,33L112,22M73,37L112,48M47,33L8,22M47,37L8,48', 'M28,102Q38,90 49,96L72,96Q84,88 96,102', waves(110, 7), 'M57,96L57,88Q60,84 63,88L63,96'],
    borsa: ['M30,56Q12,80 22,100Q40,113 62,100Q72,80 54,56Z', 'M30,56Q42,63 54,56', 'M33,49L30,56M42,47L42,58M51,49L54,56', 'M37,62Q30,70 35,76',
      'M72,102a14,5 0 1,0 28,0a14,5 0 1,0 -28,0M72,102L72,94M100,102L100,94M72,94a14,5 0 1,0 28,0a14,5 0 1,0 -28,0M72,94L72,86M100,94L100,86M72,86a14,5 0 1,0 28,0a14,5 0 1,0 -28,0',
      'M90,83q-4,-3 -7,0q-3,3 0,6q3,3 7,0M80,85L87,85M80,87.5L87,87.5', dot(98, 40, 7), 'M96,37q-2,3 0,6', 'M84,28L88,32M90,23L92,29M101,24L100,30', 'M40,86q-5,-4 -9,0q-4,4 0,8q4,4 9,0M28,88L37,88M28,91.5L37,91.5'],
    dadi: ['M30,50L66,50L66,86L30,86Z', 'M30,50L46,36L82,36L66,50', 'M66,86L82,72L82,36', [38, 58, 58, 58, 48, 68, 38, 78, 58, 78].reduce((a, v, k, A) => k % 2 ? a : a + dot(v, A[k + 1], 2), ''),
      dot(56, 43, 2.2), dot(71, 52, 1.8) + dot(77, 66, 1.8), 'M84,94L101,87L107,104L90,110Z', dot(93, 97, 1.6) + dot(99, 102, 1.6),
      'M14,110L34,110', 'M16,110Q18,100 22,96Q18,94 20,90L28,90Q30,94 26,96Q30,100 32,110', dot(24, 84, 5.5), 'M98,20l6,6M104,20l-6,6M10,30l5,5M15,30l-5,5'],
    camera: ['M16,46L104,46Q110,46 110,52L110,92Q110,98 104,98L16,98Q10,98 10,92L10,52Q10,46 16,46Z', 'M40,46L46,36L74,36L80,46', dot(60, 72, 18), dot(60, 72, 12), dot(60, 72, 4),
      'M88,53L100,53L100,59L88,59Z', 'M20,46L20,41L32,41L32,46', 'M10,58Q2,62 4,72', 'M53,66q4,-4 9,-2', 'M80,8L108,14L104,33L76,27Z', 'M80,24L88,18L92,22L99,15L104,28'],
    piuma: ['M70,84L70,100Q70,108 80,108L100,108Q110,108 110,100L110,84Q110,78 102,78L78,78Q70,78 70,84Z', 'M80,78L80,70L100,70L100,78M77,70L103,70', 'M86,72Q62,40 18,8',
      'M18,8Q40,13 52,29Q64,45 81,65', 'M18,8Q22,30 40,40Q58,50 77,68', 'M30,12L27,23M40,18L35,31M50,26L45,39M60,36L55,47M68,46L63,56', 'M76,92q6,4 12,0', waves(116, 3, 8, 20)],
    mappa: ['M18,20L104,20L104,96Q104,104 96,104L18,104Q10,104 10,96L10,28Q10,20 18,20Z', 'M104,20Q113,22 109,31Q105,33 104,28',
      Array.from({ length: 14 }, (_, k) => { const f = t => { const u = 1 - t; return [u * u * u * 20 + 3 * u * u * t * 40 + 3 * u * t * t * 60 + t * t * t * 88, u * u * u * 90 + 3 * u * u * t * 62 + 3 * u * t * t * 84 + t * t * t * 36]; }; const [a, b] = f(k / 14), [c, d] = f(k / 14 + .035); return `M${a.toFixed(1)},${b.toFixed(1)}L${c.toFixed(1)},${d.toFixed(1)}`; }).join(''),
      'M86,28L96,38M96,28L86,38', 'M14,50Q30,44 34,36Q40,29 47,34', 'M68,98Q78,86 90,90Q100,92 100,84', 'M36,62L41,55L46,62M52,58L57,51L62,58', 'M86,64l0,8M82,68l8,0'],
    balena: ['M60,72Q58,52 50,42Q36,31 18,35Q33,39 40,47Q50,57 54,68', 'M60,72Q62,52 70,42Q84,31 102,35Q87,39 80,47Q70,57 66,68', 'M54,68Q50,84 46,92M66,68Q70,84 74,92',
      'M28,42l-2,8M92,42l2,8M42,46l-1,6M80,46l1,6', waves(94, 7), waves(104, 5, 20, 18)]
  };
  const SKSET = { oggi: ['bussola', 'nave'], programma: ['mappa', 'nave'], mappa: ['mappa', 'bussola'], spese: ['borsa', 'piuma'], foto: ['camera', 'mappa'], giochi: ['dadi', 'nave'], scopri: ['balena', 'bussola'], info: ['piuma', 'mappa'] };
  const SKREG = { no: 'chiesa', is: 'geyser', hr: 'faro' }[REG] || 'monti';
  const skSVG = (k, cls) => `<svg class="sk ${cls}" viewBox="0 0 120 120">${SKETCH[k].map(d => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`;
  let runeMask = '';
  function doodle() {
    let d = document.getElementById('espdoodle');
    if (!root.classList.contains('bg-diario')) { if (d) d.remove(); return; }
    setTimeout(() => {   // dopo l'avvio: le rune usano il generatore del libro, definito più in basso
      if (!root.classList.contains('bg-diario')) return;
      d = document.getElementById('espdoodle');
      if (!d) {
        d = document.createElement('div'); d.id = 'espdoodle'; d.setAttribute('aria-hidden', 'true');
        if (!runeMask) {
          const st = stile(), g = Array.from({ length: 8 }, (_, k) => `<path transform="translate(10 ${14 + k * 26}) scale(.3)" d="${signD(st, 'm' + k)}"/>`).join('');
          runeMask = svgURL(`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="208" viewBox="0 0 20 208"><g fill="none" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${g}</g></svg>`);
        }
        d.style.setProperty('--rm', runeMask);
        d.innerHTML = '<i class="rb l"></i><i class="rb r"></i><b class="s1"></b><b class="s2"></b><b class="s3">' + skSVG(SKREG, 'old') + '</b><b class="s4">' + skSVG('monti', 'old') + '</b>';
        document.body.prepend(d);
      }
      const k = location.hash.slice(1) || 'oggi', set = SKSET[k] || SKSET.oggi;
      if (d.dataset.k === k) return; d.dataset.k = k;
      d.querySelector('.s1').innerHTML = skSVG(set[0], 'new'); d.querySelector('.s2').innerHTML = skSVG(set[1], 'new');
    }, 0);
  }
  let layer = null;
  function bgLayer() {
    if (!layer) { layer = document.createElement('div'); layer.id = 'espbg'; layer.setAttribute('aria-hidden', 'true'); layer.innerHTML = '<div class="par"><div class="s"></div><div class="s"></div></div><canvas></canvas><div class="wash"></div><div class="fx">' + FX + '</div>'; document.body.prepend(layer); }
    return layer;
  }
  function showBg(url) {
    const L = bgLayer(), [a, b] = L.querySelectorAll('.s'), on = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null;
    if (on && on.dataset.u === url) return;
    const next = on === a ? b : a; next.style.backgroundImage = url; next.dataset.u = url;
    requestAnimationFrame(() => { a.classList.toggle('on', next === a); b.classList.toggle('on', next === b); });
  }
  // Aurora: tende di luce che ondeggiano piano (di notte sul cielo scuro, di giorno in colori tenui)
  let auroraRaf = 0;
  function aurora() {   // cielo artico sempre notturno: tende di luce disegnate in piccolo (sfumano da sole) sopra stelle e montagne
    const cv = bgLayer().querySelector('canvas'), c = cv.getContext('2d'), lo = document.createElement('canvas'), l = lo.getContext('2d'), h1 = document.createElement('canvas'), h2 = document.createElement('canvas'), x1 = h1.getContext('2d'), x2 = h2.getContext('2d'), sm = document.createElement('canvas'), xs = sm.getContext('2d');
    let W = 0, H = 0, dpr = 1, last = 0, lw = 0, lh = 0, ridge = null;
    const calm = reduced(), stars = Array.from({ length: 170 }, (_, i) => { const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.17; return [a - Math.floor(a), (b - Math.floor(b)) * .82, i % 11 === 0 ? 1.7 : i % 3 ? .8 : 1.15, i * 1.7]; });
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
      // una colonna ogni 2 px circa (anche sul telefono, dove prima erano 4 e si vedevano i quadretti), proporzioni dello schermo
      lw = Math.round(Math.min(420, Math.max(160, W / 2))); lh = Math.max(60, Math.round(H * lw / W)); lo.width = lw; lo.height = lh;
      sm.width = lw; sm.height = lh; h1.width = Math.ceil(lw / 2); h1.height = Math.ceil(lh / 2); h2.width = Math.ceil(lw / 4); h2.height = Math.ceil(lh / 4);
      const m = (y, a, f, ph) => { const pts = []; for (let x = 0; x <= W + 8; x += 8) pts.push([x, H * y - (Math.abs(Math.sin(x / W * f + ph)) * .6 + Math.sin(x / W * f * 2.7 + ph * 2) * .25 + Math.sin(x / W * 23 + ph) * .04) * H * a]); return pts; };
      ridge = [m(.9, .16, 3.1, 1.2), m(.96, .11, 4.3, 3.7)];
    };
    size(); addEventListener('resize', size);
    // tre tende: altezza del bordo basso, ondeggiare, lunghezza dei raggi, fase, velocità, forza
    const SM = [[0, 0], [0, -2], [0, 2], [0, -4], [0, 4], [-1, -1], [1, 1], [0, -6]];
    const CUR = [[.36, .05, .24, 0, 1, 1], [.24, .035, .16, 2.3, 1.35, .7], [.5, .03, .12, 4.1, .8, .5]];
    const frame = t => {
      if (!root.classList.contains('bg-aurora')) { auroraRaf = 0; return; }
      auroraRaf = requestAnimationFrame(frame);
      if (document.hidden || bk || (t - last < 45 && !calm)) return; last = t;   // con il libro aperto l'aurora si ferma
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#01050d'); sky.addColorStop(.45, '#04142a'); sky.addColorStop(.8, '#0a2a3c'); sky.addColorStop(1, '#0d3140');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff';
      for (const [x, y, r, ph] of stars) { c.globalAlpha = .25 + .5 * (.5 + .5 * Math.sin(ph + t / (700 + ph * 9 % 600))); c.fillRect(x * W, y * H, r, r); }
      // l'aurora in piccolo: ogni colonna è un raggio, verde e netto in basso, che sale sfumando nel viola
      l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, lw, lh); l.globalCompositeOperation = 'lighter';
      for (const [y0, amp, len, ph, sp, a0] of CUR) {
        const top = lh * (y0 - len - amp * 2), bot = lh * (y0 + amp * 2), g = l.createLinearGradient(0, top, 0, bot);
        g.addColorStop(0, 'rgba(120,40,200,0)'); g.addColorStop(.3, 'rgba(150,60,220,.35)'); g.addColorStop(.62, 'rgba(40,200,170,.7)'); g.addColorStop(.86, 'rgba(110,255,170,1)'); g.addColorStop(.93, 'rgba(200,255,220,.9)'); g.addColorStop(1, 'rgba(90,255,160,0)');
        l.fillStyle = g;
        for (let x = 0; x < lw; x++) {
          const u = x / lw, ts = t / 1000 / sp;
          const yb = lh * (y0 + Math.sin(u * 5.1 + ts * .55 + ph) * amp + Math.sin(u * 13 - ts * .8 + ph * 2) * amp * .35);
          let k = .55 + .3 * Math.sin(u * 7 + ts * .9 + ph) + .25 * Math.sin(u * 29 - ts * 2.1 + ph * 3) + .2 * Math.sin(u * 61 + ts * 3.3);
          k *= .6 + .4 * Math.sin(u * 2.3 - ts * .3 + ph * 1.7); if (k <= .05) continue;
          const hh = lh * len * (.55 + .45 * Math.sin(u * 17 + ts * .7 + ph));
          l.globalAlpha = Math.min(1, k * a0); l.fillRect(x, yb - hh, 1, hh + lh * .012);
        }
      }
      // alone morbido senza il filtro blur (Safari su iPhone non lo applica alle canvas): si rimpicciolisce due volte e si riallarga
      // ammorbidisce le punte dei raggi (in verticale soprattutto), così niente gradini: media di copie spostate
      xs.globalCompositeOperation = 'source-over'; xs.globalAlpha = 1; xs.clearRect(0, 0, lw, lh); xs.globalCompositeOperation = 'lighter';
      for (const [dx, dy] of SM) { xs.globalAlpha = 1 / SM.length; xs.drawImage(lo, dx, dy); }
      x1.globalCompositeOperation = x2.globalCompositeOperation = 'copy';
      x1.drawImage(sm, 0, 0, h1.width, h1.height); x2.drawImage(h1, 0, 0, h2.width, h2.height);
      c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.globalAlpha = .8; c.drawImage(sm, 0, 0, W, H);
      c.globalAlpha = .45; c.drawImage(h2, 0, 0, W, H);
      // montagne in controluce, con il bordo appena illuminato dall'aurora
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      ridge.forEach((pts, i) => {
        c.beginPath(); c.moveTo(0, H); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(W, H); c.closePath();
        c.fillStyle = i ? '#020a10' : '#06161f'; c.fill();
        c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = i ? 'rgba(90,220,170,.10)' : 'rgba(110,240,180,.16)'; c.lineWidth = 1; c.stroke();
      });
      if (calm) { cancelAnimationFrame(auroraRaf); auroraRaf = 0; }
    };
    if (!auroraRaf) auroraRaf = requestAnimationFrame(frame);
  }
  // ——— leggibilità sugli sfondi movimentati: il testo appoggiato direttamente sullo sfondo riceve un alone del colore della pagina ———
  // (quello sulle schede e sui pulsanti ha già il suo fondo e resta com'è). Si ricontrolla dopo ogni disegno della sezione, quando il telefono è libero.
  const hasBg = e => { const st = getComputedStyle(e), c = st.backgroundColor; return st.backgroundImage !== 'none' || (!!c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c)); };
  let looseRun = 0;
  function tagLoose() {   // a pezzetti, solo quando il telefono è libero, così non rallenta mai lo scorrimento
    const main = document.querySelector('main'); if (!main || !root.classList.contains('bgfx')) return;
    const run = ++looseRun, memo = new Map(), list = [];
    main.querySelectorAll('*').forEach(e => { if (e.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !e.firstChild) return; for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { list.push(e); break; } });
    const onBg = e => { const path = []; let a = e, res = true;
      while (a && a !== main) { if (memo.has(a)) { res = memo.get(a); break; } path.push(a); if (hasBg(a)) { res = false; break; } a = a.parentElement; }
      path.forEach(x => memo.set(x, res)); return res; };
    let i = 0;
    const step = dl => { if (run !== looseRun) return; const end = performance.now() + 6;
      while (i < list.length && (dl && dl.timeRemaining ? dl.timeRemaining() > 1 : performance.now() < end)) { const e = list[i++]; if (e.isConnected) e.classList.toggle('esp-onbg', onBg(e)); }
      if (i < list.length) idle(step); };
    step();
  }
  let looseT = 0; const looseSoon = () => { clearTimeout(looseT); looseT = setTimeout(() => idle(tagLoose), 150); };
  try { const mo = new MutationObserver(m => { if (m.some(r => !(r.target.closest && r.target.closest('.bk')))) looseSoon(); }); const mm = document.querySelector('main'); if (mm) mo.observe(mm, { childList: true, subtree: true }); } catch (e) {}

  function applyBg() {
    const v = lsG('sfondo2', 'semplice');
    BGS.forEach(([k]) => root.classList.toggle('bg-' + k, k === v && k !== 'semplice'));
    root.classList.toggle('bgfx', v === 'foto' || v === 'disegno' || v === 'aurora');
    looseSoon(); doodle(); root.dataset.espsec = SECT[sect()];
    root.classList.remove('bgx');
    const n = sect();
    if (v === 'foto') showBg(`url(sfondi/${PHOTOS[n % PHOTOS.length]}-${innerWidth > innerHeight ? 'l' : 'p'}.webp)`);
    if (v === 'disegno') showBg(svgURL(artSVG(ILLUS[n % ILLUS.length])));
    if (v === 'aurora') { bgLayer(); aurora(); }
  }
  applyBg(); addEventListener('hashchange', applyBg);

  // ——— 2. IL LIBRO ———
  // le tavole: un'illustrazione dell'app (art.js) per ogni luogo, a volte specchiata, più un disegno che la rende sua
  const PLATE = {
    heddal: ['telemark', 0, 'church'], gausta: ['telemark', 1, 'train'], preik: ['preikestolen', 0], late: ['ryfylke', 0], steins: ['hardanger', 0], hbridge: ['hardanger', 1, 'bridge'], voring: ['hardanger', 1],
    naeroy: ['naeroy', 0, 'ship'], stega: ['naeroy', 1, 'deck'], boya: ['ghiacciai', 0], briks: ['ghiacciai', 1], loen: ['ghiacciai', 0, 'cable'], geir: ['geiranger', 0], ornes: ['geiranger', 1, 'eagle'],
    troll: ['trollstigen', 0, 'troll'], tveggen: ['trollstigen', 1, 'troll'], musk: ['dovre', 0, 'ox'],
    vidgelmir: ['grotta', 0], latrabjarg: ['scogliere', 0], dynjandi: ['cascatais', 0], godafoss: ['cascatais', 1], askja: ['vulcano', 0], dettifoss: ['cascatais', 0], kerlingarfjoll: ['geotermia', 0, 'troll'], landmannalaugar: ['riolite', 0], jokulsarlon: ['iceberg', 0],
    nutjak: ['canyon', 1, 'abbey'], kamacnik: ['canyon', 0], lokve: ['laghi', 0], lokvarka: ['grotta', 1],
    helgafell: ['riolite', 1], gardar: ['scogliere', 0, 'ship'], grettislaug: ['geotermia', 1], glaumbaer: ['basalto', 1], dimmuborgir: ['vulcano', 1, 'troll'], grjotagja: ['grotta', 1], holuhraun: ['vulcano', 0], asbyrgi: ['basalto', 0], hveravellir: ['geotermia', 0], gullfoss: ['cascatais', 1],
    glymur: ['cascatais', 0], berserkjahraun: ['vulcano', 1, 'troll'], raudfeldsgja: ['canyon', 1], djupalonssandur: ['scogliere', 1, 'ship'], kirkjufell: ['vulcano', 1], gudrunarlaug: ['geotermia', 1], kolugljufur: ['cascatais', 1, 'troll'], hvitserkur: ['scogliere', 0, 'troll'],
    studlagil: ['basalto', 0], stokksnes: ['riolite', 0], svartifoss: ['basalto', 1], fjadrargljufur: ['canyon', 0], reynisfjara: ['basalto', 1, 'troll'], skogafoss: ['cascatais', 0], strokkur: ['geotermia', 0],
    aldeyjarfoss: ['cascatais', 1], hverfjall: ['vulcano', 0], hverir: ['geotermia', 1], haifoss: ['canyon', 1], husavik: ['balena', 0], hengifoss: ['cascatais', 0], hvalnes: ['scogliere', 1], dyrholaey: ['scogliere', 0, 'ship'],
    plit: ['laghi', 0], plit2: ['laghi', 1], skradin: ['krka', 1], krka: ['krka', 0], visovac: ['krka', 1, 'abbey'], vranj: ['grotta', 0], cetina: ['canyon', 0], zrmanja: ['canyon', 1], rastoke: ['rastoke', 0], zvir: ['laghi', 1], zagreb: ['zagabria', 0, 'cannon']
  };
  Object.assign(PLATE, LIB.tavole);
  const OVER = {
    church: `<g transform="translate(262 84)"><path d="M6 116V62H58V116Z" fill="#5a3a26"/><path d="M-8 66L32 38L72 66Z" fill="#3a2214"/><path d="M6 44L32 20L58 44Z" fill="#3a2214"/><path d="M16 24L32 4L48 24Z" fill="#3a2214"/><path d="M32 4V-12M27 -6H37" stroke="#3a2214" stroke-width="3"/><path d="M-8 66l-9-8M72 66l9-8M6 44l-7-7M58 44l7-7" stroke="#3a2214" stroke-width="4" stroke-linecap="round"/><path d="M26 116V96a6 6 0 0 1 12 0V116Z" fill="#24140a"/><path d="M12 76h40M12 88h40" stroke="#4a2e1c" stroke-width="2"/></g>`,
    train: `<g transform="translate(228 160)"><path d="M70 40V10a30 30 0 0 1 60 0V40Z" fill="#1c1410"/><rect x="0" y="12" width="46" height="26" rx="5" fill="#c8402e"/><rect x="48" y="14" width="30" height="24" rx="4" fill="#b23526"/><rect x="6" y="17" width="10" height="9" fill="#f6e9c8"/><rect x="22" y="17" width="10" height="9" fill="#f6e9c8"/><circle cx="12" cy="40" r="4" fill="#222"/><circle cx="36" cy="40" r="4" fill="#222"/></g>`,
    bridge: `<g><path d="M78 200V64h10v136M312 200V64h10v136" fill="#c8402e"/><path d="M0 172H400" stroke="#2a2a2a" stroke-width="6"/><path d="M0 120Q60 80 83 64Q200 170 317 64Q340 80 400 120" fill="none" stroke="#2a2a2a" stroke-width="3"/>${Array.from({ length: 13 }, (_, i) => { const x = 100 + i * 17, y = 64 + 106 * (1 - Math.pow((x - 200) / 117, 2)); return `<path d="M${x} ${y.toFixed(0)}V172" stroke="#2a2a2a" stroke-width="1.4"/>`; }).join('')}</g>`,
    deck: `<g><path d="M0 118H168Q192 118 198 132V142H0Z" fill="#8a5f34"/><path d="M168 118Q192 118 198 132" fill="none" stroke="#bfe3ee" stroke-width="5" opacity=".9"/><path d="M0 104H170" stroke="#5a3a1c" stroke-width="3"/><path d="M20 104V118M60 104V118M100 104V118M140 104V118" stroke="#5a3a1c" stroke-width="2"/><g transform="translate(150 84)"><circle cx="0" cy="0" r="5" fill="#2a2018"/><path d="M0 5V22M0 10L-7 16M0 10L7 4M0 22L-5 34M0 22L5 34" stroke="#2a2018" stroke-width="3" stroke-linecap="round"/></g></g>`,
    ship: `<g transform="translate(120 150)"><path d="M0 30Q60 58 150 30Q140 50 75 52Q20 52 0 30Z" fill="#5a3418"/><path d="M150 30Q162 10 152 0Q146 -2 146 6" fill="none" stroke="#5a3418" stroke-width="6" stroke-linecap="round"/><path d="M0 30Q-8 14 4 8" fill="none" stroke="#5a3418" stroke-width="6" stroke-linecap="round"/><path d="M75 36V-60" stroke="#3a2210" stroke-width="4"/><path d="M40 -56H110L104 14H46Z" fill="#f2ead6"/><path d="M52 -56L50 14M68 -56V14M86 -56V14M100 -56L100 14" stroke="#c8402e" stroke-width="7"/>${[20, 40, 60, 90, 110, 130].map(x => `<circle cx="${x}" cy="38" r="6" fill="#e4b84a" stroke="#5a3418" stroke-width="2"/>`).join('')}</g>`,
    cable: `<g><path d="M-10 214L410 26" stroke="#222" stroke-width="2.5"/><g transform="translate(246 88) rotate(-24)"><path d="M0 -4V-22" stroke="#222" stroke-width="3"/><rect x="-26" y="-4" width="52" height="34" rx="7" fill="#c8402e"/><rect x="-19" y="2" width="38" height="13" rx="2" fill="#d6ecf4"/></g></g>`,
    eagle: `<g transform="translate(200 54)"><path d="M0 0L-78 -18Q-56 4 -20 8L-30 26L-6 16L16 28L8 8Q46 4 78 -18Z" fill="#2c2018"/><circle cx="0" cy="-2" r="7" fill="#f2ead6"/><path d="M5 -2l6 3l-6 2z" fill="#e4a52a"/></g>`,
    troll: `<g transform="translate(268 74)"><ellipse cx="54" cy="122" rx="62" ry="48" fill="#6b7a62"/><ellipse cx="54" cy="52" rx="38" ry="36" fill="#7a8a70"/><path d="M24 26Q30 8 44 18Q50 4 62 16Q74 6 80 26" fill="#4f6b3a"/><ellipse cx="66" cy="62" rx="17" ry="13" fill="#8c9a80"/><circle cx="44" cy="46" r="6" fill="#f2ead6"/><circle cx="64" cy="44" r="6" fill="#f2ead6"/><circle cx="46" cy="47" r="2.6" fill="#222"/><circle cx="66" cy="45" r="2.6" fill="#222"/><path d="M36 76Q52 86 70 78" stroke="#3a4634" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M16 48l-12-10M92 46l12-12" stroke="#7a8a70" stroke-width="10" stroke-linecap="round"/><path d="M2 120Q-14 100 4 96M104 120Q124 98 108 94" stroke="#6b7a62" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M30 104q6-6 12 0M64 112q6-6 12 0" stroke="#4f6b3a" stroke-width="5" fill="none"/></g>`,
    ox: `<g transform="translate(214 142)"><path d="M0 46Q-6 4 42 -8Q96 -14 118 22Q124 50 104 56H10Q2 54 0 46Z" fill="#4a3220"/><path d="M8 50l2 16M30 54v14M86 54v14M106 50l-2 16" stroke="#3a2616" stroke-width="8" stroke-linecap="round"/><path d="M6 40q6 10 12 0q6 10 12 0q6 10 12 0q6 10 12 0q6 10 12 0q6 10 12 0q6 10 12 0q6 10 12 0" stroke="#5e4028" stroke-width="3" fill="none"/><path d="M104 12Q132 4 138 32Q136 50 120 50Q106 44 102 26Z" fill="#3a2616"/><path d="M110 12Q98 -4 116 -2Q132 0 128 14" stroke="#eadfc4" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="124" cy="28" r="2.5" fill="#111"/></g>`,
    abbey: `<g transform="translate(130 150)"><ellipse cx="70" cy="40" rx="96" ry="18" fill="#4f7a4a"/><circle cx="10" cy="22" r="16" fill="#3e6a3a"/><circle cx="132" cy="20" r="18" fill="#3e6a3a"/><rect x="40" y="0" width="56" height="36" fill="#f2ead6"/><path d="M36 2L68 -18L100 2Z" fill="#b8452e"/><rect x="92" y="-26" width="16" height="62" fill="#f2ead6"/><path d="M90 -26L100 -42L110 -26Z" fill="#b8452e"/><rect x="62" y="16" width="10" height="20" fill="#5a3a26"/></g>`,
    cannon: `<g transform="translate(296 60)"><rect x="0" y="40" width="60" height="70" fill="#d9cdb4" stroke="#8a7a5a" stroke-width="2"/><path d="M0 40h60v-8h-60z" fill="#b8452e"/><path d="M14 30L52 14" stroke="#222" stroke-width="10" stroke-linecap="round"/><circle cx="20" cy="34" r="8" fill="#5a3a26"/><circle cx="70" cy="2" r="12" fill="#fff" opacity=".85"/><circle cx="88" cy="-8" r="16" fill="#fff" opacity=".7"/><circle cx="62" cy="-12" r="9" fill="#fff" opacity=".75"/></g>`
  };
  const plateImg = {};   // k -> indirizzo dell'immagine già pronta (blob: si decodifica una volta sola)
  const idle = fn => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 150));
  const calmNow = () => !bk || (!busy && !turn && !bk.classList.contains('moving'));
  function bakePlate(k) {
    if (plateImg[k]) return Promise.resolve(plateImg[k]);
    const svg = plateSVG(k); if (!svg) return Promise.resolve(null);
    return new Promise(res => {
      const im = new Image(), W = 640, H = 384;
      im.onload = () => {
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
        if ('filter' in c) c.filter = 'sepia(.3) saturate(.85) contrast(1.04)';   // filtro del browser, veloce; dove manca resta a colori
        c.drawImage(im, 0, 0, W, H); c.filter = 'none';
        c.globalCompositeOperation = 'multiply'; c.strokeStyle = 'rgba(70,40,15,.09)'; c.lineWidth = 1;
        c.beginPath(); for (let x = -H; x < W; x += 6) { c.moveTo(x, H); c.lineTo(x + H * .55, 0); } c.stroke();
        const v = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .62); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(90,55,20,.45)');
        c.fillStyle = v; c.fillRect(0, 0, W, H);
        cv.toBlob(bl => { plateImg[k] = bl ? URL.createObjectURL(bl) : null; res(plateImg[k]); }, 'image/jpeg', .86);
      };
      im.onerror = () => res(null);
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
    });
  }
  // prepara le tavole quando il libro è fermo: prima quelle vicine alla pagina aperta, poi le altre, una alla volta
  let bakeQ = [], baking = false;
  function bakeAround(i) {
    const C = chapters();
    bakeQ = [i, i + 1, i - 1, i + 2, i - 2, ...C.map((_, k) => k + 1)].filter((x, n, a) => x >= 1 && x <= C.length && a.indexOf(x) === n).map(x => C[x - 1].k).filter(k => !plateImg[k]);
    if (!baking) bakeNext();
  }
  function bakeNext() {
    if (!bakeQ.length) { baking = false; return; }
    baking = true;
    idle(() => {
      if (!calmNow()) { setTimeout(bakeNext, 300); return; }
      const k = bakeQ.shift(); if (plateImg[k]) return bakeNext();
      bakePlate(k).then(u => { if (u && bk) bk.querySelectorAll(`.pl[data-k="${k}"]`).forEach(pl => {   // il disegno resta finché l'immagine non è pronta: niente riquadro vuoto
        if (pl.querySelector('img')) return; const im = new Image(800, 480); im.alt = ''; im.src = u;
        const put = () => { if (!pl.querySelector('img')) pl.replaceChildren(im); }; im.decode ? im.decode().then(put, put) : (im.onload = put);
      }); setTimeout(bakeNext, 60); });
    });
  }
  const plateHTML = k => plateImg[k] ? `<img src="${plateImg[k]}" alt="" width="800" height="480" decoding="sync">` : plateSVG(k);
  function plateSVG(k) {
    const [key, mirror, over] = PLATE[k] || [ILLUS[0], 0];
    let s = artSVG(key); if (!s) return '';
    if (mirror) s = s.replace(/(<svg[^>]*>)/, '$1<g transform="translate(400 0) scale(-1 1)">').replace(/<\/svg>\s*$/, '</g></svg>');
    if (over && OVER[over]) s = s.replace(/<\/svg>\s*$/, OVER[over] + '</svg>');
    return s.replace('<svg', '<svg aria-hidden="true"');
  }

  // disegni a inchiostro sul tavolo intorno al libro
  const INK = {
    compass: [160, 160, `<circle class="bk-ink" cx="80" cy="80" r="70"/><circle class="bk-ink thin" cx="80" cy="80" r="61"/><circle class="bk-ink thin" cx="80" cy="80" r="8"/><path class="bk-ink" d="M80 12L89 80L80 148L71 80ZM12 80L80 71L148 80L80 89Z"/><path class="bk-ink thin" d="M80 80L120 40M80 80L40 40M80 80L120 120M80 80L40 120"/><path class="bk-ink" d="M75 -6V-18L85 -6V-18"/>`],
    candle: [90, 180, `<defs><radialGradient id="cg"><stop offset="0" stop-color="#ffcf80" stop-opacity=".55"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient></defs><circle class="glow" cx="45" cy="36" r="80" fill="url(#cg)"/><path class="flame" d="M45 14C52 28 54 38 45 50C36 38 38 28 45 14Z" fill="#ffc35a"/><path class="flame" d="M45 30C48 37 48 43 45 48C42 43 42 37 45 30Z" fill="#fff4c8"/><path d="M45 48V58" stroke="#1c120a" stroke-width="2.5"/><path d="M31 58H59V150H31Z" fill="#efe2c4"/><path d="M31 58q5 12 1 22M52 58q4 16 -1 26M40 58q2 7 0 11" stroke="#d6c39b" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="45" cy="154" rx="38" ry="10" fill="#7a5a30"/><ellipse cx="45" cy="151" rx="30" ry="6" fill="#9a7840"/><path d="M82 150c14 0 14 18 0 16" stroke="#9a7840" stroke-width="4" fill="none"/>`],
    quill: [150, 170, `<path class="bk-ink" d="M18 158h62a7 7 0 0 0 7-7v-32a22 13 0 0 0-22-13H33a22 13 0 0 0-22 13v32a7 7 0 0 0 7 7z"/><path class="bk-ink" d="M36 106V94h30v12"/><path class="bk-ink" d="M51 94C62 62 96 26 142 4"/><path class="bk-ink thin" d="M142 4C118 12 100 30 88 52M140 8C134 30 116 52 96 62M128 10L114 34M120 16L102 46M134 14L124 38M110 24L94 54"/>`],
    map: [210, 150, `<path d="M6 10L70 2L140 12L204 4L200 140L136 148L66 138L2 146Z" fill="#d9c49a" opacity=".85"/><path d="M70 2L66 138M140 12L136 148" stroke="#a88a5a" stroke-width="1.5" opacity=".7"/><path d="M24 116C50 90 60 104 84 80S120 40 150 56S182 40 188 30" fill="none" stroke="#8a2a12" stroke-width="2.4" stroke-dasharray="6 5"/><path d="M182 22l12 12M194 22l-12 12" stroke="#8a2a12" stroke-width="3"/><path d="M20 40q10-8 20 0t20 0M110 110q10-8 20 0t20 0" stroke="#6a8aa0" stroke-width="2" fill="none"/><path d="M40 70l8-14l8 14M150 90l8-14l8 14" stroke="#6a5030" stroke-width="2" fill="none"/>`],
    ship: [230, 150, `<path class="bk-ink" d="M10 92C40 120 175 120 212 94C204 108 172 120 112 120C60 120 26 110 10 92Z"/><path class="bk-ink" d="M212 94C222 72 220 52 206 46C198 44 196 54 203 56"/><path class="bk-ink" d="M10 92C2 74 6 58 17 56C24 56 24 65 17 65"/><path class="bk-ink" d="M112 108V18"/><path class="bk-ink" d="M72 26H152L146 88H78Z"/><path class="bk-ink thin" d="M92 26L90 88M112 26V88M132 26L134 88"/><g class="bk-ink thin">${[40, 62, 84, 140, 162, 184].map(x => `<circle cx="${x}" cy="102" r="7"/>`).join('')}</g><path class="bk-ink thin" d="M0 144q12-7 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0"/>`],
    boat: [200, 150, `<path class="bk-ink" d="M20 104H182L160 128H42Z"/><path class="bk-ink" d="M100 104V14"/><path class="bk-ink" d="M100 18L158 96H100"/><path class="bk-ink" d="M96 26L46 96H96"/><path class="bk-ink thin" d="M0 140q12-7 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0"/>`],
    whale: [190, 100, `<path class="bk-ink" d="M10 60C20 30 90 22 132 40C150 48 158 58 158 66C130 76 60 82 26 74C16 72 10 66 10 60Z"/><path class="bk-ink" d="M156 64L182 42M156 64L184 80M182 42L184 80"/><path class="bk-ink thin" d="M60 34C58 22 52 16 46 14M60 34C64 22 70 18 76 16M60 34V18"/><path class="bk-ink thin" d="M0 92q12-7 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0"/>`],
    volcano: [190, 130, `<path class="bk-ink" d="M0 124L66 52H96L170 124"/><path class="bk-ink thin" d="M66 52Q81 60 96 52M74 52L70 70M88 52L94 74"/><path class="bk-ink" d="M80 46C70 34 84 26 78 14C90 22 98 10 96 2"/>`],
    lighthouse: [110, 190, `<path class="bk-ink" d="M36 176L44 52H66L74 176Z"/><path class="bk-ink thin" d="M40 120H70M42 90H68M38 150H72"/><path class="bk-ink" d="M40 52H70V40H40ZM44 40V28H66V40M48 28L55 18L62 28"/><path class="bk-ink thin" d="M70 34L106 20M70 40L108 44M40 34L4 20M40 40L2 44"/>`],
    stars: [140, 80, `<path class="bk-ink thin" d="M20 10l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM100 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM60 60l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/>`]
  };
  const SET = { no: ['compass', 'candle', 'ship', 'quill', 'map', 'whale', 'stars'], is: ['compass', 'candle', 'ship', 'quill', 'map', 'volcano', 'stars'], hr: ['compass', 'candle', 'boat', 'quill', 'map', 'lighthouse', 'stars'] }[REG];
  const POS = ['top:62px;left:-40px;width:150px;transform:rotate(-12deg)', 'top:50px;right:-4px;width:84px', 'bottom:70px;right:-30px;width:200px;transform:rotate(6deg)', 'bottom:84px;left:-26px;width:124px;transform:rotate(-8deg)',
    'bottom:150px;left:20%;width:200px;transform:rotate(-7deg)', 'top:48%;right:-60px;width:160px;transform:rotate(-82deg)', 'top:74px;left:40%;width:130px'];
  // fumo e falena della candela: livelli a sé, che la scheda grafica muove senza ridisegnare il tavolo
  const SMOKE = ['M45 10C39 0 51 -10 45 -22S39 -40 46 -52', 'M45 10C51 -2 40 -12 46 -26S52 -42 44 -56', 'M45 10C41 0 49 -8 44 -18S40 -34 47 -46'];
  const candleFx = (w, h) => SMOKE.map((d, i) => `<svg class="smk s${i}" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="transform-origin:50% ${(10 / h * 100).toFixed(1)}%"><path d="${d}"/></svg>`).join('')
    + `<div class="mothw" style="transform-origin:${(45 / w * 100).toFixed(1)}% ${(32 / h * 100).toFixed(1)}%"><svg class="moths" viewBox="0 0 ${w} ${h}" aria-hidden="true" style="transform-origin:50% ${(-6 / h * 100).toFixed(1)}%"><g transform="translate(45 -6)"><path d="M0 0C-7 -6 -11 -2 -9 3C-7 6 -3 4 0 1"/><path d="M0 0C7 -6 11 -2 9 3C7 6 3 4 0 1"/><path d="M0 -3V4" stroke="#3a2818" stroke-width="1.6"/></g></svg></div>`;
  const desk = () => SET.map((k, i) => { const [w, h, b] = INK[k]; return `<div class="dkw" style="${POS[i]}"><svg class="dk dk-${k}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${b.replace('stroke-dasharray="6 5"', 'stroke-dasharray="6 5" class="route"')}</svg>${k === 'candle' ? candleFx(w, h) : ''}</div>`; }).join('');
  const emblem = (c = 'gold', st = STILE0) => {
    const g = c === 'gold' ? `<defs><linearGradient id="eg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="200"><stop offset="0" style="stop-color:var(--M1,#fff0b8)"/><stop offset=".45" style="stop-color:var(--M2,#d6a24a)"/><stop offset=".7" style="stop-color:var(--M3,#9a6618)"/><stop offset="1" style="stop-color:var(--M2,#e9c46e)"/></linearGradient></defs>` : '';
    const col = c === 'gold' ? 'url(#eg)' : c;
    if (st === 'ghiaccio') {
      const sg = 'emblema-' + TID, gi = c === 'gold' ? `<defs><linearGradient id="egi" gradientUnits="userSpaceOnUse" x1="-20" y1="-20" x2="20" y2="20"><stop offset="0" style="stop-color:var(--M1,#fff)"/><stop offset=".5" style="stop-color:var(--M2,#b9c6d2)"/><stop offset="1" style="stop-color:var(--M3,#5d6b78)"/></linearGradient></defs>` : '', ci = c === 'gold' ? 'url(#egi)' : c;
      return `<svg class="emb" viewBox="0 0 200 200" aria-hidden="true">${g}${gi}<g fill="none" stroke="${col}"><circle cx="100" cy="100" r="92" stroke-width="3"/><circle cx="100" cy="100" r="84" stroke-width="1.2" stroke-dasharray="1 6" stroke-linecap="round"/></g><g transform="translate(100 100) scale(3.7)" fill="none" stroke="${ci}" stroke-width=".95" stroke-linecap="round" stroke-linejoin="round"><path d="${signD('ghiaccio', sg + 'a')}"/><path d="${signD('ghiaccio', sg + 'b')}" transform="rotate(45) scale(.72)"/></g></svg>`;
    }
    return st === 'corallo'
      ? `<svg class="emb" viewBox="0 0 200 200" aria-hidden="true">${g}<g fill="none" stroke="${col}"><circle cx="100" cy="100" r="92" stroke-width="3"/><circle cx="100" cy="100" r="80" stroke-width="1.4" stroke-dasharray="2 5"/><circle cx="100" cy="100" r="58" stroke-width="2.4"/></g><path d="M100 30L112 88L170 100L112 112L100 170L88 112L30 100L88 88Z" fill="${col}"/><circle cx="100" cy="100" r="10" fill="#3c2012" stroke="${col}" stroke-width="2"/></svg>`
      : `<svg class="emb" viewBox="0 0 200 200" aria-hidden="true">${g}<g fill="none" stroke="${col}" stroke-linejoin="round"><circle cx="100" cy="100" r="92" stroke-width="3"/><circle cx="100" cy="100" r="82" stroke-width="1.4"/>${Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, x = 100 + Math.cos(a) * 87, y = 100 + Math.sin(a) * 87; return `<path d="M${(x - 2.6).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y - 2.6).toFixed(1)}L${(x + 2.6).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y + 2.6).toFixed(1)}Z" stroke-width="1.2"/>`; }).join('')}<rect x="52" y="52" width="96" height="96" stroke-width="3.4" transform="rotate(45 100 100)"/><rect x="58" y="58" width="84" height="84" stroke-width="3.4"/><circle cx="100" cy="100" r="30" stroke-width="3.4"/><path d="M100 70V130M70 100H130M79 79L121 121M121 79L79 121" stroke-width="2.4"/></g><circle cx="100" cy="100" r="7" fill="${col}"/></svg>`;
  };
  const corner = cls => `<svg class="corner ${cls}" viewBox="0 0 62 62" aria-hidden="true"><defs><linearGradient id="br${cls}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--M1,#f6dc90)"/><stop offset=".5" style="stop-color:var(--M2,#b8842c)"/><stop offset="1" style="stop-color:var(--M3,#6e4a14)"/></linearGradient></defs><path d="M0 0H60Q54 7 46 10H16Q11 11 10 16V46Q7 54 0 60Z" fill="url(#br${cls})"/><path d="M6 6H44M6 6V44" stroke="#fff0c0" stroke-width="1" opacity=".5"/><circle cx="24" cy="5.5" r="2.2" fill="#5a3a10"/><circle cx="5.5" cy="24" r="2.2" fill="#5a3a10"/><path d="M14 14l8 8" stroke="#6e4a14" stroke-width="2"/></svg>`;
  // ——— stili del tomo e segni runici: ogni luogo ha il suo segno, generato dal nome (sempre uguale per lo stesso posto) ———
  const STILI = { ferro: 'Ferro', ghiaccio: 'Ghiaccio', corallo: 'Corallo' };
  const STILE0 = { no: 'ferro', is: 'ghiaccio', hr: 'corallo' }[REG];
  const stile = () => { const s = lsG('saga-stile', STILE0); return STILI[s] ? s : STILE0; };
  const hashS = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = s => { let x = hashS(s) || 1; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const P2 = n => +n.toFixed(2);
  // un segno in un quadrato di 40×40 centrato sullo zero
  function signD(st, seed) {
    const r = rngOf(st + ':' + seed), out = [];
    const line = (...p) => out.push('M' + p.reduce((a, v, i) => a.concat(i % 2 ? [] : [P2(v) + ' ' + P2(p[i + 1])]), []).join('L'));
    if (st === 'ferro') {             // runa a bastoncino: un'asta (a volte due) e rami obliqui, spesso specchiati
      const B = [[0, -16, 9, -8], [0, -8, 9, 0], [0, 0, 9, 8], [0, 8, 9, 16], [0, -16, 9, -10, 0, -4], [0, -4, 9, 2, 0, 8], [-9, -12, 9, 4], [0, -16, 9, -4], [0, 16, 9, 4], [0, -12, 9, -12]];
      const two = r() < .2, mir = r() < .4, n = 2 + (r() < .45 ? 1 : 0);
      if (two) { line(-5, -16, -5, 16); line(5, -16, 5, 16); } else line(0, -16, 0, 16);
      for (let i = 0; i < n; i++) {
        const b = pick(r, B).slice(), dx = two ? 5 : 0, flip = r() < .5 ? -1 : 1;
        const p = b.map((v, j) => j % 2 ? v : v * flip + (v === 0 ? flip * dx : 0));
        line(...p); if (mir) line(...p.map((v, j) => j % 2 ? v : -v));
      }
    } else if (st === 'ghiaccio') {   // segno magico islandese (inventato): bracci dal centro, ognuno con la sua punta
      const n = pick(r, [4, 4, 6, 8]), L = 15, ends = Array.from({ length: n / 2 }, () => pick(r, ['fork', 'bar', 'ring', 'tri', 'hook', 'bar2']));
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + k * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a), tx = c * L, ty = s * L, e = ends[k % (n / 2)];
        const px = -s, py = c;   // perpendicolare
        line(0, 0, tx, ty);
        if (e === 'fork') { line(tx, ty, tx + (c * 4 + px * 4), ty + (s * 4 + py * 4)); line(tx, ty, tx + (c * 4 - px * 4), ty + (s * 4 - py * 4)); }
        if (e === 'bar') line(tx - px * 5, ty - py * 5, tx + px * 5, ty + py * 5);
        if (e === 'bar2') { line(tx - px * 4, ty - py * 4, tx + px * 4, ty + py * 4); line(c * 9 - px * 3, s * 9 - py * 3, c * 9 + px * 3, s * 9 + py * 3); }
        if (e === 'ring') out.push(`M${P2(tx + c * 2.6 - px * 2.6)} ${P2(ty + s * 2.6 - py * 2.6)}a2.6 2.6 0 1 0 ${P2(px * 5.2)} ${P2(py * 5.2)}a2.6 2.6 0 1 0 ${P2(-px * 5.2)} ${P2(-py * 5.2)}`);
        if (e === 'tri') { line(tx - px * 5, ty - py * 5, tx + px * 5, ty + py * 5); line(tx - px * 5, ty - py * 5, tx - px * 5 + c * 4, ty - py * 5 + s * 4); line(tx + px * 5, ty + py * 5, tx + px * 5 + c * 4, ty + py * 5 + s * 4); line(tx, ty, tx + c * 4, ty + s * 4); }
        if (e === 'hook') out.push(`M${P2(tx)} ${P2(ty)}q${P2(c * 4 + px * 6)} ${P2(s * 4 + py * 6)} ${P2(px * 6)} ${P2(py * 6)}`);
      }
      if (r() < .6) out.push('M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0');
    } else {                          // corallo: nodi intrecciati come il pleter dalmata, a petali che si incrociano
      const n = pick(r, [3, 4, 5, 6, 8]), L = 16, w = .38 + r() * .3;
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + k * 2 * Math.PI / n, c1 = [Math.cos(a - w) * L * 1.15, Math.sin(a - w) * L * 1.15], c2 = [Math.cos(a + w) * L * 1.15, Math.sin(a + w) * L * 1.15];
        out.push(`M0 0Q${P2(c1[0])} ${P2(c1[1])} ${P2(Math.cos(a) * L)} ${P2(Math.sin(a) * L)}Q${P2(c2[0])} ${P2(c2[1])} 0 0`);
        if (r() < .5) { const b = a + Math.PI / n; out.push(`M${P2(Math.cos(b) * 14 - .1)} ${P2(Math.sin(b) * 14)}a1.4 1.4 0 1 0 .2 0`); }
      }
      if (r() < .55) out.push('M-17 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0');
    }
    return out.join('');
  }
  const signSVG = (st, seed, cls = 'sig') => `<svg class="${cls}" viewBox="-21 -21 42 42" aria-hidden="true"><path d="${signD(st, seed)}"/></svg>`;
  // la fascia incisa lungo i bordi della copertina: segni in fila (o, per il corallo, una treccia)
  function band(st, side) {
    const v = side === 'l' || side === 'r', id = 'bp' + side;
    let tile, W, H;
    if (st === 'corallo') {
      W = 26; H = 18;
      const a = 'M0 4.5C6.5 4.5 6.5 13.5 13 13.5S19.5 4.5 26 4.5', b = 'M0 13.5C6.5 13.5 6.5 4.5 13 4.5S19.5 13.5 26 13.5';
      tile = `<path d="M0 .8H26M0 17.2H26" style="stroke:var(--M2)" stroke-width="1"/><path d="${a}" style="stroke:var(--L3)" stroke-width="4.2"/><path d="${a}" style="stroke:var(--M2)" stroke-width="1.6"/><path d="${b}" style="stroke:var(--L3)" stroke-width="4.2"/><path d="${b}" style="stroke:var(--M2)" stroke-width="1.6"/>`;
    } else {
      W = 22; H = 22; const n = 12, seeds = Array.from({ length: n }, (_, i) => side + i);
      W = n * 22;
      tile = seeds.map((s, i) => { const d = signD(st, 'band' + s); return `<g transform="translate(${i * 22 + 11} 11) scale(.42)"><path d="${d}" transform="translate(1.6 2)" style="stroke:rgba(0,0,0,.55)" stroke-width="3.2"/><path d="${d}" style="stroke:var(--M2)" stroke-width="3"/><path d="${d}" style="stroke:var(--M1)" stroke-width="1" opacity=".55"/></g>`; }).join('');
    }
    const pw = v ? H : W, ph = v ? W : H, tr = v ? ` patternTransform="rotate(90) translate(0 ${-H})"` : '';
    return `<svg class="band ${side}" aria-hidden="true"><defs><pattern id="${id}" width="${W}" height="${H}" patternUnits="userSpaceOnUse"${tr}><g fill="none" stroke-linecap="round" stroke-linejoin="round">${tile}</g></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
  }
  // i segni luminosi sul tavolo intorno al tomo: uno per ogni luogo del viaggio, quello del capitolo aperto si accende
  function ring(st) {
    const C = chapters(), N = Math.max(12, C.length);
    return Array.from({ length: N }, (_, i) => {
      const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / N, seed = C[i] ? C[i].k : TID + i;
      return `<i class="rn${C[i] ? ' pl' + (i + 1) : ''}" style="left:calc(50% + ${Math.cos(a).toFixed(3)} * var(--rx));top:calc(50% + ${Math.sin(a).toFixed(3)} * var(--ry));animation-delay:${(-i * .73).toFixed(2)}s">${signSVG(st, seed, 'rsg')}</i>`;
    }).join('');
  }
  // ——— l'animale in copertina: uno per viaggio, stampato in lamina come nelle vecchie rilegature ———
  // f = lamina piena, fo = lamina con il bordo inciso, k/c = cuoio (pieno/linea), l = filo di metallo, kl/klr/kl2 = cuoio col filo di metallo
  const ANIM = {
    fenicottero: ['translate(100 100) scale(.88) translate(-95 -107)', '<path class="l" stroke-width="3.4" d="M97 130L95.5 152L97 176"/><path class="f" d="M95.5 148.5C98.4 148.5 99 151 98.6 153C98.2 155.4 93.4 155.4 92.8 153C92.4 151 93 148.5 95.5 148.5Z"/><path class="f" d="M97 173L108 178.5L101 178L98 180.5L94 178L86 179.5L94.5 174.5Z"/><path class="l" stroke-width="3.2" d="M85 128L72 146L87 157"/><path class="f" d="M71.6 142.8C74.4 143 75.4 145.6 74.4 147.6C73 149.6 69.4 149 69 146.6C68.8 144.6 69.8 143 71.6 142.8Z"/><path class="f" d="M85 154.4L95 160L88 164L87 160.4L80 163Z"/><path class="fo" d="M103.7 127C105.2 130 109.4 127.7 113.3 127.2C117.2 126.8 123.3 126.1 127.4 124.3C131.5 122.5 135.2 119.5 137.8 116.3C140.4 113 142.4 108.5 143 104.8C143.5 101.1 142.4 97.3 141 94C139.5 90.7 136.7 87.6 134.5 85C132.3 82.5 129.8 80.9 127.7 78.8C125.6 76.7 123.5 74.4 122 72.4C120.5 70.4 119.4 68.8 118.6 66.7C117.9 64.5 117.4 61.8 117.3 59.7C117.3 57.6 117.5 55.7 118.1 53.9C118.7 52.1 119.8 50.2 120.8 49C121.9 47.8 122.9 47.5 124.3 46.8C125.8 46.1 128.7 45.3 129.5 45C130.4 44.7 130.4 46.7 129.5 45C128.7 43.3 126.1 36.2 124.5 35C122.9 33.8 121.6 36.2 119.8 37.6C117.9 39 114.9 41.2 113.2 43.4C111.5 45.7 110.3 48.3 109.5 51C108.7 53.8 108.3 56.9 108.4 60C108.4 63.1 108.9 66.5 109.9 69.5C111 72.5 112.8 75.6 114.6 78.2C116.3 80.8 118.2 82.8 120.3 85.2C122.4 87.6 125.5 90.3 127.3 92.4C129 94.5 130 95.9 130.6 97.8C131.3 99.7 131.6 102.2 131.2 103.6C130.9 105.1 130.3 105.5 128.6 106.6C127 107.6 123.7 109.4 121.3 110C118.8 110.6 116.8 110.3 113.9 110.2C111.1 110 105.9 109.2 104.3 109C102.7 108.8 104.4 106 104.3 109C104.2 112 102.2 124 103.7 127Z"/><path class="fo" d="M44 118C52 100 72 90 94 92C112 94 124 104 123 117C122 130 106 137 88 136C74 135 64 129 54 129C47 130 40 134 33 139C35 131 38 124 44 118Z"/><path class="fo" d="M121 38C124 31 133 28.5 139.5 32C146 34 152 39.5 153.4 47C154.6 54.6 151 61.6 145.4 64.6C146.4 58.6 144.8 53 139.6 49.6C133 50.6 124 48.6 121 44C120 42 120 40 121 38Z"/><path class="k" d="M153.4 47C154.6 54.6 151 61.6 145.4 64.6C146.4 58.6 144.8 53.8 141.4 50.8C145 48.4 149.4 47 153.4 47Z"/><path class="l" stroke-width="1.5" d="M153.1 48.6C153.8 55 150.8 60.6 146.6 63.4C147 58.4 145.6 54 142.6 51.2"/><path class="c" stroke-width="1.5" d="M139.6 32.4C138.6 38 139 44 141 50"/><path class="c" stroke-width="1.3" d="M142 41C146 42.4 149.6 45 152 48.4"/><path class="k" d="M127.4 38.6C128.8 36 132.6 36 133.8 38.6C132.6 41.2 128.8 41.2 127.4 38.6Z"/><path class="f" d="M131 37.6C132 37.2 132.8 38 132.4 38.9C131.6 39.6 130.6 38.8 131 37.6Z"/><path class="c" stroke-width="1.9" d="M106 104C96 97 80 99 68 107C58 113.6 50 120 41 127.6"/><path class="c" stroke-width="1.7" d="M110 113C99 106 84 108 73 114.6C64 120 58 123.4 50 126.4"/><path class="c" stroke-width="1.6" d="M110 121C100 115.4 88 117 78 121.6C72 124.6 68 126 63 127.4"/><path class="c" stroke-width="1.5" d="M106 128C98 124 90 125 83 128.4"/><path class="l" stroke-width="1.8" d="M57 178q5-3 10 0t10 0M112 178q5-3 10 0t10 0t10 0M74 185q5-3 10 0t10 0t10 0t10 0"/>'],
    lucertola: ['translate(100 100) scale(.98) translate(-107 -101)', '<path class="l" stroke-width="6" d="M106 72C103.7 71.3 95.7 70.3 92 68C88.3 65.7 86.2 61.7 84 58C81.8 54.3 79.8 48 79 46"/><path class="l" stroke-width="2.3" d="M79 46L71.2 41.5"/><path class="l" stroke-width="2.3" d="M79 46L73.8 36.3"/><path class="l" stroke-width="2.3" d="M79 46L79.4 35"/><path class="l" stroke-width="2.3" d="M79 46L84.2 38.6"/><path class="l" stroke-width="6" d="M116 76C118.3 76.7 125.8 80.3 130 80C134.2 79.7 137.7 76.3 141 74C144.3 71.7 148.5 67.3 150 66"/><path class="l" stroke-width="2.3" d="M150 66L150.8 57"/><path class="l" stroke-width="2.3" d="M150 66L156.8 57.3"/><path class="l" stroke-width="2.3" d="M150 66L160.2 61.9"/><path class="l" stroke-width="2.3" d="M150 66L158.9 67.6"/><path class="l" stroke-width="6.6" d="M100 122C97.5 122.3 89.2 125 85 124C80.8 123 78.8 117 75 116C71.2 115 64.2 117.7 62 118"/><path class="l" stroke-width="2.3" d="M62 118L54.2 113.5"/><path class="l" stroke-width="2.3" d="M62 118L50 118.4"/><path class="l" stroke-width="2.3" d="M62 118L51.6 124"/><path class="l" stroke-width="2.3" d="M62 118L57.8 125.9"/><path class="l" stroke-width="6.6" d="M110 126C112.5 125.3 120.7 121.2 125 122C129.3 122.8 132.3 128.3 136 131C139.7 133.7 145.2 136.8 147 138"/><path class="l" stroke-width="2.3" d="M147 138L154.8 133.5"/><path class="l" stroke-width="2.3" d="M147 138L159 138"/><path class="l" stroke-width="2.3" d="M147 138L157.4 144"/><path class="l" stroke-width="2.3" d="M147 138L150.7 146.2"/><path class="fo" d="M135 29.2C134.6 29.1 134.2 29.1 133.5 29.3C132.8 29.5 132 29.8 131 30.4C130 31 128.9 31.9 127.7 32.9C126.5 33.8 125.3 34.8 124 36C122.6 37.2 121 38.6 119.6 40.1C118.1 41.6 116.4 43.3 115.3 45C114.2 46.6 113.6 48.3 112.9 49.9C112.2 51.5 111.7 53 110.9 54.5C110.2 55.9 109.3 57.1 108.3 58.6C107.3 60.1 106.1 61.8 104.7 63.4C103.3 65.1 101.6 66.6 99.9 68.5C98.3 70.5 96.2 72.8 94.7 75.2C93.1 77.5 91.8 80 90.7 82.7C89.5 85.3 88.4 88.4 87.7 91.3C87 94.2 86.6 97 86.5 100C86.4 103 86.5 106.2 87.1 109.3C87.7 112.4 88.9 115.8 90 118.5C91.1 121.2 92.4 123.3 93.6 125.5C94.9 127.7 96.6 130.1 97.7 131.8C98.8 133.4 99.5 133.8 100.3 135.3C101.2 136.8 102 139 102.6 140.6C103.1 142.3 103.6 143.5 103.6 145.3C103.7 147.2 103.5 149.6 103.1 151.5C102.6 153.5 102.2 155.2 101.1 156.8C100.1 158.4 98.5 159.9 96.8 161.1C95.1 162.3 93.1 163.5 91 164.1C89 164.8 86.8 165 84.6 165C82.5 165 80.2 164.7 78.2 164C76.2 163.3 74.3 162.2 72.6 161C70.9 159.7 69.3 158.1 68.2 156.6C67 155 66.2 153.2 65.7 151.5C65.1 149.7 64.8 147.9 65 146.3C65.2 144.7 66 143 66.7 141.7C67.5 140.4 68.7 138.9 69.7 138.3C70.8 137.7 71.9 138 73.1 138.1C74.3 138.2 76.2 138.8 76.8 139C77.4 139.1 76.7 139.3 76.8 139C76.9 138.7 77.7 137.6 77.2 137C76.7 136.5 75.2 136 73.7 135.8C72.2 135.5 69.9 135 68.3 135.7C66.7 136.3 65.1 138 63.9 139.7C62.7 141.4 61.5 143.6 61 145.7C60.6 147.8 60.7 150.3 61.2 152.5C61.7 154.8 62.6 157.3 63.8 159.4C65.1 161.6 66.9 163.6 68.9 165.4C70.9 167.2 73.3 168.9 75.8 170C78.4 171.1 81.3 171.8 84.1 172.1C87 172.4 90.1 172.4 93 171.9C95.9 171.3 98.8 170.2 101.4 168.7C104.1 167.3 106.8 165.4 108.9 163.2C110.9 160.9 112.6 157.8 113.8 155.1C115.1 152.3 115.9 149.5 116.4 146.7C116.8 143.8 116.8 140.6 116.7 138C116.5 135.3 116.2 133.1 115.7 130.7C115.1 128.2 114.1 125.4 113.6 123.4C113 121.3 112.8 120.4 112.4 118.5C112 116.6 111.4 113.9 111.2 111.9C111 109.9 110.9 108.3 110.9 106.7C111 105 111.2 103.7 111.4 102C111.6 100.3 111.9 98.5 112.3 96.7C112.7 94.9 113.1 93.1 113.6 91.1C114.1 89.1 114.8 86.9 115.3 84.8C115.9 82.8 116.3 80.9 116.9 78.8C117.6 76.8 118.5 74.4 119.3 72.6C120.1 70.7 120.9 69.5 121.9 68C122.9 66.5 124 65 125.1 63.5C126.2 62.1 127.5 60.7 128.6 59.3C129.7 57.9 130.7 56.7 131.7 55C132.6 53.4 133.4 51.2 134.1 49.2C134.9 47.2 135.6 45 136 43C136.5 41.1 136.8 39.2 136.9 37.6C137.1 36.1 137.1 34.7 137 33.6C136.9 32.6 136.7 31.9 136.5 31.2C136.3 30.6 136.1 30 136 29.8C135.9 29.6 136.2 29.9 136 29.8C135.8 29.7 135.4 29.3 135 29.2Z"/><ellipse class="k" cx="123.4" cy="40.3" rx="2.7" ry="2.1" transform="rotate(-58 123.4 40.3)"/><circle class="f" cx="123.9" cy="39.8" r=".7"/><ellipse class="k" cx="132.3" cy="45.8" rx="2.7" ry="2.1" transform="rotate(-58 132.3 45.8)"/><circle class="f" cx="132.8" cy="45.3" r=".7"/><circle class="k" cx="115.9" cy="50.8" r="1.7"/><circle class="k" cx="114.5" cy="55" r="1.4"/><circle class="k" cx="111.8" cy="58.4" r="1.2"/><circle class="k" cx="126.3" cy="57.1" r="1.7"/><circle class="k" cx="123.1" cy="60.4" r="1.4"/><circle class="k" cx="120.9" cy="64.6" r="1.2"/><path class="c" stroke-width="1.6" d="M106.9 65.9L107.9 74.6L116.1 71.6"/><path class="c" stroke-width="1.6" d="M101.8 72.2L104.1 81.9L113 78.7"/><path class="c" stroke-width="1.6" d="M97 80L101.1 89.9L110.4 85.7"/><path class="c" stroke-width="1.6" d="M93.3 88.8L99.3 98L108.2 93.1"/><path class="c" stroke-width="1.6" d="M91.4 98L98.8 106L106.9 100"/><path class="c" stroke-width="1.6" d="M91.4 107.6L100.3 114.2L106.4 106.4"/><path class="c" stroke-width="1.6" d="M94.1 117.2L103 122L107.2 113.1"/><path class="c" stroke-width="1.6" d="M97.7 125.2L106 128.3L109 120.6"/><path class="c" stroke-width="1.3" d="M103.3 132.2L109 136.5L111 128.9"/><path class="c" stroke-width="1.3" d="M105.4 137.5L110.1 143.1L112.6 135.6"/><path class="c" stroke-width="1.3" d="M106.7 143.3L109.3 150.1L113.4 143"/><path class="c" stroke-width="1.3" d="M106.4 149.4L106.7 157.4L112.2 150.8"/><path class="c" stroke-width="1.3" d="M104.4 156.1L101.9 163L109 158.6"/><path class="c" stroke-width="1.3" d="M100.5 161.2L95.1 167L103.4 164.8"/><path class="c" stroke-width="1.3" d="M94.3 165L87.7 168.6L95.9 168.9"/><path class="c" stroke-width="1.3" d="M87.7 166.7L80 167.9L87.8 170.5"/>'],
    kiwi: ['translate(100 100) scale(.9) translate(-110 -112)', '<path class="f" d="M80 142L91 143L88 160L93 171L107 175L93 177L87 182L83 177L67 179L80 171L82 160Z"/><path class="f" d="M103 140L114 136L114 156L121 166L135 169L121 172L116 177L111 172L97 174L107 166L106 157Z"/><path class="fo" d="M151 64C164 72 176 92 183 121C184 127 180 128 177 123C169 103 158 90 146 82C142 77 145 65 151 64Z"/><path class="fo" d="M44 117C39 90 56 66 86 60C102 57 112 58 120 53C125 42 136 37 147 41C160 46 165 58 160 70C156 80 146 84 139 91C137 109 131 127 114 138C95 151 65 151 53 137C48 131 45 125 44 117Z"/><path class="c" stroke-width="1.8" d="M56 104C59 93 66 84 76 78M53 118C56 107 63 98 73 92M60 131C62 119 70 109 81 103M75 139C77 127 84 118 95 112M91 142C93 132 100 123 110 118M84 72C94 67 104 66 113 67M83 87C93 80 105 78 116 80M94 99C103 92 114 90 125 92M107 110C114 104 121 101 130 101M108 134C112 127 117 121 124 116"/><path class="c" stroke-width="1.5" d="M124 62C129 66 132 71 133 77M133 52C130 55 128 58 127 61"/><path class="k" d="M140 57C142 52.6 149 52.6 151 57C149 61.4 142 61.4 140 57Z"/><path class="f" d="M146.4 55.4C147.6 54.6 149 55.4 148.6 56.8C147.4 57.8 146 57 146.4 55.4Z"/><path class="c" stroke-width="1.4" d="M153 71C163 80 171 94 177 112"/><path class="c" stroke-width="1.3" d="M145 76L138 79M147 79L141 84"/><path class="l" stroke-width="1.8" d="M46 186q8-4.6 16 0t16 0t16 0t16 0t16 0t16 0t16 0"/>'],
    aquila: ['translate(100 100) scale(.9) translate(-100 -104)', '<path class="f" d="M92 78C78 62 58 52 34 48C24 46 16 42 10 36C11 50 16 60 24 67C18 67 13 66 8 63C12 76 20 85 31 89C26 91 21 91 16 90C23 101 34 107 46 108C42 111 38 113 33 113C43 121 56 123 68 119C76 116 84 110 90 102Z"/><path class="f" d="M108 78C122 62 142 52 166 48C176 46 184 42 190 36C189 50 184 60 176 67C182 67 187 66 192 63C188 76 180 85 169 89C174 91 179 91 184 90C177 101 166 107 154 108C158 111 162 113 167 113C157 121 144 123 132 119C124 116 116 110 110 102Z"/><path class="c" stroke-width="1.8" d="M24 67C44 72 62 78 80 88M31 89C48 92 64 94 82 97M46 108C58 107 70 105 84 103M176 67C156 72 138 78 120 88M169 89C152 92 136 94 118 97M154 108C142 107 130 105 116 103"/><path class="fo" d="M100 142L78 172L88 170L90 180L98 173L100 184L102 173L110 180L112 170L122 172Z"/><path class="c" stroke-width="1.6" d="M94 156L89 169M106 156L111 169M100 156V172"/><path class="fo" d="M100 58C112 62 118 76 118 96C118 118 112 136 100 148C88 136 82 118 82 96C82 76 88 62 100 58Z"/><path class="c" stroke-width="1.6" d="M90 92Q95 98 100 92Q105 98 110 92M89 104Q95 110 100 104Q105 110 111 104M91 116Q96 122 100 116Q104 122 109 116M94 128Q97 133 100 128Q103 133 106 128"/><path class="fo" d="M84 146L80 158L85 154L87 161L91 154L95 157L93 144ZM116 146L120 158L115 154L113 161L109 154L105 157L107 144Z"/><path class="fo" d="M92 66C88 54 91 40 102 35C113 31 122 36 125 43C131 44 136 49 135 57C131 53 126 52 121 53C117 60 113 64 110 68C104 72 96 71 92 66Z"/><path class="k" d="M109 43.5C111 41 115 41 116.6 43.6C114.6 46 111 46 109 43.5Z"/><path class="c" stroke-width="1.5" d="M121 53C123 49 124 46 125 43M95 60C96 52 99 46 103 43"/>'],
    alce: ['translate(100 101) scale(.84) translate(-100 -103)', '<path class="f" d="M109 84C114 78 120 74 125 72C122 66 120 60 121 52C125 56 128 60 131 65C133 56 133 46 136 36C140 42 142 48 143 55C147 46 150 38 155 30C157 38 157 45 156 53C161 47 166 42 172 38C172 46 170 53 167 60C171 58 176 56 181 57C178 68 170 80 157 86C144 92 130 88 121 88C117 90 114 92 112 95ZM91 84C86 78 80 74 75 72C78 66 80 60 79 52C75 56 72 60 69 65C67 56 67 46 64 36C60 42 58 48 57 55C53 46 50 38 45 30C43 38 43 45 44 53C39 47 34 42 28 38C28 46 30 53 33 60C29 58 24 56 19 57C22 68 30 80 43 86C56 92 70 88 79 88C83 90 86 92 88 95Z"/><path class="f" d="M115 97C124 92 137 94 147 103C137 110 124 111 115 106ZM85 97C76 92 63 94 53 103C63 110 76 111 85 106Z"/><path class="c" stroke-width="1.8" d="M122 102C129 99 135 100 140 103M78 102C71 99 65 100 60 103"/><path class="f" d="M100 160C105 163 108 168 106 174C104 179 102 182 100 186C98 182 96 179 94 174C92 168 95 163 100 160Z"/><path class="fo" d="M100 82C107 81 113 85 115 93C118 103 114 112 113 121C113 129 119 134 121 143C123 154 116 163 100 164C84 163 77 154 79 143C81 134 87 129 87 121C86 112 82 103 85 93C87 85 93 81 100 82Z"/><path class="c" stroke-width="1.7" d="M127 78C136 80 146 78 154 72M136 74C138 68 140 62 140 58M148 74C151 66 153 60 154 56M159 70C162 65 165 60 167 56M73 78C64 80 54 78 46 72M64 74C62 68 60 62 60 58M52 74C49 66 47 60 46 56M41 70C38 65 35 60 33 56"/><path class="k" d="M107.6 103C109.4 99.8 113 100 114.6 103.6C112.4 106.4 109.4 106.2 107.6 103ZM92.4 103C90.6 99.8 87 100 85.4 103.6C87.6 106.4 90.6 106.2 92.4 103Z"/><path class="c" stroke-width="1.5" d="M105 94C105 104 105 116 108 128C110 133 113 136 114 141M95 94C95 104 95 116 92 128C90 133 87 136 86 141"/><path class="k" d="M108 146C112 143 116 145 116 150C113 153 109 152 108 146ZM92 146C88 143 84 145 84 150C87 153 91 152 92 146Z"/><path class="c" stroke-width="1.8" d="M100 150 V156"/><path class="c" stroke-width="1.8" d="M100 156C105 160 110 159 114 157M100 156C95 160 90 159 86 157"/><path class="c" stroke-width="1.5" d="M100 87 L104 94 L100 101 L96 94Z M100 106 V122"/><path class="c" stroke-width="1.2" d="M100 168 V178"/>'],
    bue: ['translate(100 100) scale(.88) translate(-100 -108)', '<path class="f" d="M134 156L152 152L150 176C146 179 139 179 136 176ZM66 156L48 152L50 176C54 179 61 179 64 176Z"/><path class="f" d="M100 40C116 37 130 42 142 52C158 62 166 80 167 102C168 118 170 132 174 146L166 142L167 156L158 149L157 163L148 153L145 166L137 155L132 168L125 156L119 167L113 157L107 165L100 158L93 165L87 157L81 167L75 156L68 168L63 155L55 166L52 153L43 163L42 149L33 156L34 142L26 146C30 132 32 118 33 102C34 80 42 62 58 52C70 42 84 37 100 40Z"/><path class="c" stroke-width="1.6" d="M136 170L150 170M64 170L50 170"/><path class="c" stroke-width="1.7" d="M130 56C144 64 152 76 155 92M116 50C124 52 132 56 138 62M162 104C162 118 164 128 167 138M153 124C154 134 156 142 157 150M143 128C144 138 146 146 147 154M133 124C134 136 136 146 136 154M124 130C124 142 125 148 125 154M158 92C160 98 161 102 161 108M114 150L114 156M70 56C56 64 48 76 45 92M84 50C76 52 68 56 62 62M38 104C38 118 36 128 33 138M47 124C46 134 44 142 43 150M57 128C56 138 54 146 53 154M67 124C66 136 64 146 64 154M76 130C76 142 75 148 75 154M42 92C40 98 39 102 39 108M86 150L86 156"/><path class="c" stroke-width="1.6" d="M100 58C108 56 116 58 122 62M100 58C92 56 84 58 78 62"/><path class="c" stroke-width="1.5" d="M100 48C110 46 118 48 126 52M100 48C90 46 82 48 74 52"/><path class="k" d="M100 82C110 82 117 86 119 95C121 106 117 118 115 128C114 138 109 145 100 145C91 145 86 138 85 128C83 118 79 106 81 95C83 86 90 82 100 82Z"/><path class="fo" d="M101 72C110 68 121 69 127 77C133 86 133 98 137 106C140 112 147 111 150 105C152 99 152 93 150 86C158 93 162 104 157 114C152 123 138 124 130 114C123 105 122 95 116 90C111 87 106 87 101 88ZM99 72C90 68 79 69 73 77C67 86 67 98 63 106C60 112 53 111 50 105C48 99 48 93 50 86C42 93 38 104 43 114C48 123 62 124 70 114C77 105 78 95 84 90C89 87 94 87 99 88Z"/><path class="c" stroke-width="1.4" d="M108 74L108 84M114 74L115 84M120 76L120 86M92 74L92 84M86 74L85 84M80 76L80 86"/><path class="f" d="M100 125C107 124 112 128 112 134C111 141 106 143 100 143C94 143 89 141 88 134C88 128 93 124 100 125Z"/><path class="k" d="M103.5 130C106 128 109 130 108.6 133C106.4 135 104 134 103.5 130ZM96.5 130C94 128 91 130 91.4 133C93.6 135 96 134 96.5 130Z"/><path class="c" stroke-width="1.5" d="M100 134 V139"/><path class="f" d="M109 102C111 99.5 115 100 116.4 103C114 105.6 110.6 105.4 109 102ZM91 102C89 99.5 85 100 83.6 103C86 105.6 89.4 105.4 91 102Z"/><path class="k" d="M111.6 101.4C113 101 114 102 113.8 103.4C112.8 104.4 111.4 103.6 111.6 101.4ZM88.4 101.4C87 101 86 102 86.2 103.4C87.2 104.4 88.6 103.6 88.4 101.4Z"/>'],
    volpe: ['translate(100 100) scale(.92) translate(-111 -104)', '<path class="f" d="M100 90C114 92 125 96 130 108C136 122 138 140 136 154C135 164 130 170 122 172L100 172L78 172C70 170 65 164 64 154C62 140 64 122 70 108C75 96 86 92 100 90Z"/><path class="c" stroke-width="1.8" d="M113 172C112 158 111 146 113 132M100.8 172L100.8 150M129 120C132 134 131 146 128 156M87 172C88 158 89 146 87 132M99.2 172L99.2 150M71 120C68 134 69 146 72 156"/><path class="c" stroke-width="1.6" d="M100 126L104 120L108 124L113 116L117 120L122 110M100 126L96 120L92 124L87 116L83 120L78 110"/><path class="c" stroke-width="1.4" d="M100 114L104 109L108 112L112 106M100 114L96 109L92 112L88 106"/><path class="fo" d="M128 128 C146 122 166 132 168 150 C169 166 152 178 128 178 C110 179 92 178 78 175 C70 173 64 169 60 163 C74 168 92 168 108 165 C120 162 126 156 125 146 C125 139 125 133 128 128Z"/><path class="c" stroke-width="1.7" d="M150 139 C156 146 156 156 147 163 M139 141 C143 148 142 157 134 163 M121 169 C112 171 100 172 90 171"/><path class="c" stroke-width="1.4" d="M60 163 M82 170.5 L78 174"/><path class="fo" d="M100 47C106 45 111 46 115 49C117 41 122 33 128 29C134 34 136 45 134 57C140 63 145 70 147 79L140 79L141 87L133 86C126 93 114 97 109 101C106 104 103 105 100 105C97 105 94 104 91 101C86 97 74 93 67 86L59 87L60 79L53 79C55 70 60 63 66 57C64 45 66 34 72 29C78 33 83 41 85 49C89 46 94 45 100 47Z"/><path class="k" d="M120 48C122 42 125 38 128 36C131 41 131 48 130 54C127 51 124 49 120 48ZM80 48C78 42 75 38 72 36C69 41 69 48 70 54C73 51 76 49 80 48Z"/><path class="k" d="M112 71C115 66 121 66 125 70C121 75 115 75 112 71ZM88 71C85 66 79 66 75 70C79 75 85 75 88 71Z"/><path class="f" d="M117.4 69C118.6 68 120 69 119.6 70.4C118.4 71.4 117 70.6 117.4 69ZM82.6 69C81.4 68 80 69 80.4 70.4C81.6 71.4 83 70.6 82.6 69Z"/><path class="c" stroke-width="1.4" d="M104 58C107 68 106 78 109 86M134 66C136 70 137 73 137 76M96 58C93 68 94 78 91 86M66 66C64 70 63 73 63 76"/><path class="k" d="M100 89C104 88 107 90 106 93C104 97 102 98 100 98C98 98 96 97 94 93C93 90 96 88 100 89Z"/><path class="c" stroke-width="1.5" d="M100 98C103 101 107 100 110 97M100 98C97 101 93 100 90 97"/>'],
    pulcinella: ['translate(100 100) scale(.88) translate(-102 -106)', '<path class="kl" d="M58 182 L68 174 L86 173 L98 171 L124 172 L138 176 L146 182"/><path class="l" stroke-width="1.8" d="M50 184 q8-4.6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0"/><path class="l" stroke-width="1.2" d="M80 177 L90 178 M118 176.5 L128 178"/><path class="fo" d="M92 157 L91 167 L79 174 L87 173.4 L91 176 L96 173 L103 173 L97 166 L97.4 156Z"/><path class="fo" d="M114 155 L113 165 L101 172 L109 171.4 L113 174 L118 171 L125 171 L119 164 L119.4 154Z"/><path class="kl" d="M101 30 C82 30 70 43 70 60 C70 70 66 78 60 90 C50 110 47 132 56 150 L44 164 L66 160 C76 165 92 166 104 162 C126 156 138 136 136 112 C135 98 129 88 126 78 C128 72 128 64 127 57 C125 40 116 30 101 30Z"/><path class="f" d="M124 82 C130 92 133.5 102 133.5 113 C135 134 123 153 104 159 C94 161 86 160 80 157 C94 150 102 138 104 122 C106 108 104 98 98 90 C107 92 117 89 124 82Z"/><path class="f" d="M100 38 C112 36 122 44 124 56 C125 66 122 76 113 81 C104 85 94 82 90 74 C85 62 88 42 100 38Z"/><path class="fo" d="M121 44 C134 42 150 52 158 68 C160 72 158 75 154 74 C142 76 130 78 121 79 C125 68 125 55 121 44Z"/><path class="c" stroke-width="1.7" d="M128.6 46 C132.4 56 132.6 67 129.4 77 M136 49 C139.6 57 139.8 67 137.4 75.6 M143.4 54 C146 60 146.4 67 145 74.6 M125 64 C136 64 147 67 156 73"/><path class="k" d="M103 53 L112 60 L102.6 64.6 C100 61 100 56.6 103 53Z"/><path class="f" d="M105.2 57.4 C106.8 56.8 108 58 107.6 59.4 C106.4 60.6 104.8 59.6 105.2 57.4"/><path class="c" stroke-width="1.5" d="M99 62 C95 66 92 70 91 74"/><path class="l" stroke-width="2" d="M74 90 C66 106 62 126 70 146 C82 140 92 128 94 112 C95 102 92 94 86 88"/><path class="l" stroke-width="1.5" d="M76 104 C73 114 72 124 75 134 M84 100 C83 110 81 120 78 128"/><path class="l" stroke-width="1.5" d="M50 160 L62 152"/>'],
    dalmata: ['translate(100 100) scale(.9) translate(-100 -105)', '<path class="f" d="M100 100C112 104 122 110 126 122C132 132 146 142 155 160C142 170 122 176 100 177C78 176 58 170 45 160C54 142 68 132 74 122C78 110 88 104 100 100Z"/><path class="klr" d="M125 40C138 36 150 46 154 62C158 78 156 94 146 104C136 100 130 88 129 76C130 64 130 52 125 40ZM75 40C62 36 50 46 46 62C42 78 44 94 54 104C64 100 70 88 71 76C70 64 70 52 75 40Z"/><path class="l" stroke-width="1.6" d="M142 60C146 70 146 80 143 90M58 60C54 70 54 80 57 90"/><path class="fo" d="M100 34C114 33 126 38 131 50C135 62 131 76 127 86C124 98 122 112 100 115C78 112 76 98 73 86C69 76 65 62 69 50C74 38 86 33 100 34Z"/><path class="k" d="M110 65C113 60 120 60 123 65C120 70 113 70 110 65ZM90 65C87 60 80 60 77 65C80 70 87 70 90 65Z"/><path class="f" d="M115.6 63C117 62 118.6 63 118 64.8C116.8 65.8 115 65 115.6 63ZM84.4 63C83 62 81.4 63 82 64.8C83.2 65.8 85 65 84.4 63Z"/><path class="k" d="M100 88C106 87 111 89 110 93C108 98 104 100 100 100C96 100 92 98 90 93C89 89 94 87 100 88Z"/><path class="c" stroke-width="1.8" d="M100 100 V105"/><path class="c" stroke-width="1.8" d="M100 105C105 109 112 108 116 102M100 105C95 109 88 108 84 102"/><path class="c" stroke-width="1.3" d="M109 74C108 80 110 84 112 86M91 74C92 80 90 84 88 86"/><ellipse class="k" cx="85" cy="48" rx="5" ry="4" transform="rotate(-20 85 48)"/><ellipse class="k" cx="109" cy="45" rx="3.6" ry="3" transform="rotate(0 109 45)"/><ellipse class="k" cx="120" cy="54" rx="3" ry="2.4" transform="rotate(30 120 54)"/><ellipse class="k" cx="97" cy="56" rx="2.4" ry="2.8" transform="rotate(0 97 56)"/><ellipse class="k" cx="77" cy="76" rx="2.8" ry="3.4" transform="rotate(0 77 76)"/><ellipse class="k" cx="121" cy="79" rx="2.6" ry="3" transform="rotate(0 121 79)"/><ellipse class="k" cx="86" cy="96" rx="1.3" ry="1.3" transform="rotate(0 86 96)"/><ellipse class="k" cx="83" cy="91" rx="1.2" ry="1.2" transform="rotate(0 83 91)"/><ellipse class="k" cx="115" cy="95" rx="1.3" ry="1.3" transform="rotate(0 115 95)"/><ellipse class="k" cx="118" cy="90" rx="1.2" ry="1.2" transform="rotate(0 118 90)"/><path class="kl2" d="M74 121 C82 130 118 130 126 121 L130 130 C120 141 80 141 70 130Z"/><path class="l" stroke-width="1.2" d="M76 129 q4 4.6 8 3.4 t8 2 t8 .6 t8-.6 t8-2 t8-3.4 M76 126 q4 7.4 8 8.4 t8-1.6 t8 2 t8-2 t8 1.6 t8-8.4"/><circle class="fo" cx="100" cy="143" r="6"/><ellipse class="k" cx="100" cy="143" rx="2" ry="2" transform="rotate(0 100 143)"/><ellipse class="k" cx="66" cy="157" rx="5" ry="4" transform="rotate(-30 66 157)"/><ellipse class="k" cx="82" cy="150" rx="4" ry="3.2" transform="rotate(20 82 150)"/><ellipse class="k" cx="88" cy="165" rx="4.6" ry="3.6" transform="rotate(0 88 165)"/><ellipse class="k" cx="114" cy="156" rx="4.4" ry="3.6" transform="rotate(-20 114 156)"/><ellipse class="k" cx="131" cy="151" rx="3.8" ry="3" transform="rotate(30 131 151)"/><ellipse class="k" cx="128" cy="164" rx="4.8" ry="3.4" transform="rotate(-20 128 164)"/><ellipse class="k" cx="104" cy="170" rx="3.4" ry="2.6" transform="rotate(0 104 170)"/><ellipse class="k" cx="73" cy="169" rx="2.6" ry="2" transform="rotate(0 73 169)"/>']
  };
  const BESTIA = LIB.animale ? LIB.animale.k : { no27: 'alce', no27b: 'bue', is27a: 'volpe', is27b: 'pulcinella', hr27: 'dalmata' }[TID] || { no: 'alce', is: 'pulcinella', hr: 'dalmata' }[REG];
  const BESTIA_TX = LIB.animale ? LIB.animale.testo : {
    alce: 'Sul retro del libro, l\'alce: i norvegesi lo chiamano skogens konge, il re della foresta.',
    bue: 'Sul retro del libro, il bue muschiato: un sopravvissuto dell\'era glaciale, che in Norvegia vive libero sul Dovrefjell.',
    volpe: 'Sul retro del libro, la volpe artica: l\'unico mammifero di terra arrivato in Islanda prima dell\'uomo.',
    pulcinella: 'Sul retro del libro, la pulcinella di mare: nessun altro paese ne ospita quante l\'Islanda.',
    dalmata: 'Sul retro del libro, il dalmata: prende il nome dalla Dalmazia, la costa di questo viaggio.'
  }[BESTIA];
  // Un nome che qui non c'è (il catalogo può essere più nuovo dell'app): dietro va la runa, e il libro si apre lo stesso
  const C_E = Object.hasOwn(ANIM, BESTIA);
  const beast = (col, cut) => {
    const L = `fill="none" stroke-linecap="round" stroke-linejoin="round"`, A = { f: `fill="${col}"`, fo: `fill="${col}" stroke="${cut}" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke"`, k: `fill="${cut}"`, c: `${L} stroke="${cut}"`, l: `${L} stroke="${col}"`, kl: `fill="${cut}" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"` };
    A.klr = A.kl2 = A.kl; const [tr, d] = ANIM[BESTIA];
    return `<g transform="${tr}">${d.replace(/class="(\w+)"/g, (_, k) => A[k])}</g>`;
  };
  // la runa del viaggio con la sua corona di rune minori: davanti in lamina, sul pulsante da sola
  const runeIn = (st, C) => `<defs><linearGradient id="emi" gradientUnits="userSpaceOnUse" x1="-14" y1="-20" x2="14" y2="20"><stop offset="0" style="stop-color:var(--M1,#fff0b8)"/><stop offset="1" style="stop-color:var(--M2,#d6a24a)"/></linearGradient></defs><g fill="none" stroke="${C}" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="4.6">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 - Math.PI / 2; return `<path transform="translate(${P2(100 + Math.cos(a) * 67)} ${P2(100 + Math.sin(a) * 67)}) rotate(${i * 30}) scale(.42)" d="${signD(st, TID + ':r' + i)}"/>`; }).join('')}</g><circle cx="100" cy="100" r="53" stroke-width="2" style="stroke:${C === 'url(#emi)' ? 'url(#emr)' : C}"/><path transform="translate(100 100) scale(2.35)" stroke-width="3" d="${signD(st, TID)}"/></g>`;
  // il medaglione: la cornice cambia con lo stile del tomo, l'animale resta
  const medal = (st, col, cut, cls = 'emb', runa = !C_E) => {
    const gid = runa ? 'emr' : 'em', gold = col === 'gold', C = gold ? `url(#${gid})` : col, N = st === 'ghiaccio' ? 36 : 24;
    const orn = st === 'corallo'
      ? `<path d="${Array.from({ length: 73 }, (_, i) => { const a = i * Math.PI / 36, r = 88 + (i % 2 ? 3.2 : -3.2); return `${i ? 'L' : 'M'}${P2(100 + Math.cos(a) * r)} ${P2(100 + Math.sin(a) * r)}`; }).join('')}" stroke-width="1.3"/><path d="${Array.from({ length: 73 }, (_, i) => { const a = i * Math.PI / 36, r = 88 + (i % 2 ? -3.2 : 3.2); return `${i ? 'L' : 'M'}${P2(100 + Math.cos(a) * r)} ${P2(100 + Math.sin(a) * r)}`; }).join('')}" stroke-width="1.3"/>`
      : Array.from({ length: N }, (_, i) => { const a = i * 2 * Math.PI / N, x = 100 + Math.cos(a) * 88.5, y = 100 + Math.sin(a) * 88.5; return st === 'ghiaccio' ? (i % 3 ? `<circle cx="${P2(x)}" cy="${P2(y)}" r=".9" stroke-width="1.2"/>` : `<path transform="translate(${P2(x)} ${P2(y)})" d="M-3.4 0H3.4M-1.7 -2.9L1.7 2.9M1.7 -2.9L-1.7 2.9" stroke-width="1.1"/>`) : `<path d="M${P2(x - 3)} ${P2(y)}L${P2(x)} ${P2(y - 3)}L${P2(x + 3)} ${P2(y)}L${P2(x)} ${P2(y + 3)}Z" stroke-width="1.3"/>`; }).join('');
    return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true">${gold ? `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="190" y2="190"><stop offset="0" style="stop-color:var(--M1,#fff0b8)"/><stop offset=".42" style="stop-color:var(--M2,#d6a24a)"/><stop offset=".74" style="stop-color:var(--M3,#7a5214)"/><stop offset="1" style="stop-color:var(--M2,#d6a24a)"/></linearGradient></defs>` : ''}<g fill="none" stroke="${C}" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="100" r="96" stroke-width="3"/><circle cx="100" cy="100" r="81" stroke-width="1.2"${gold ? '' : ` style="fill:${cut}"`}/>${orn}</g>${runa ? runeIn(st, gold ? 'url(#emi)' : C) : beast(gold ? C : '#f1e3bf', cut)}</svg>`;
  };
  const coverFront = st => `<i class="shine"></i>${band(st, 't')}${band(st, 'b')}${band(st, 'l')}${band(st, 'r')}${corner('tl')}${corner('tr')}${corner('bl')}${corner('br')}${medal(st, 'gold', 'var(--L3)', 'emb med', true)}<div class="tt">${carve(COVER[0], { size: 26, w: 280, color: 'gold', hi: '#1a0c04', sw: 1.45 })}</div><p>${esc(COVER[1])}</p><div class="yr">${carve('MMXXVII', { size: 12, w: 100, color: 'gold', hi: '#1a0c04', sw: 1.4 })}</div>${logoSVG('var(--M2)', 'var(--G)', 'logo cv')}<div class="strap"><div class="clasp"></div></div>`;
  // ——— il logo (aurora, montagne, il pupazzo con le corna e la sciarpa), inciso nel metallo di ogni tomo ———
  let logoN = 0;
  // dietro, l'animale simbolo in lamina; sul dorso la runa del viaggio
  const backSeal = st => medal(st, 'gold', 'var(--L3)', 'emb');
  const spineSeal = st => `<svg class="seal sp" viewBox="-30 -42 60 84" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 -40L28 0L0 40L-28 0Z" style="stroke:var(--M2)" stroke-width="2.2"/><path d="M0 -33L23 0L0 33L-23 0Z" style="stroke:var(--M3,var(--M2))" stroke-width=".9" opacity=".8"/><path transform="scale(.95)" d="${signD(st, TID)}" style="stroke:var(--M2)" stroke-width="2.2"/></g></svg>`;
  const logoSVG = (col = 'var(--M2,#d6a24a)', glow = 'var(--G,#5fe6cf)', cls = 'logo') => { const id = 'lgc' + (++logoN); return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="44"/></clipPath></defs>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="50" r="46" style="stroke:${col}" stroke-width="3.2"/>
    <g clip-path="url(#${id})"><path d="M4 46C22 30 44 34 60 25S84 8 98 14" style="stroke:${glow}" stroke-width="6" opacity=".9"/><path d="M4 56C24 42 44 44 62 35S86 22 98 28" style="stroke:${glow}" stroke-width="2.6" opacity=".5"/>
    <path d="M2 78L20 62L30 72L46 54L62 72L78 57L98 76" style="stroke:${col}" stroke-width="2.6"/><path d="M41 59.5L46 54L51 59.5M73 62L78 57L83 62" style="stroke:${col}" stroke-width="1.8"/>
    <path d="M4 86Q50 76 96 84" style="stroke:${col}" stroke-width="2"/>
    <path d="M23 86V68Q23 63.5 28 63.5Q33 63.5 33 68V86" style="stroke:${col}" stroke-width="2.2"/><circle cx="28" cy="57.5" r="5" style="stroke:${col}" stroke-width="2"/>
    <path d="M22.5 56.5a5.5 5.5 0 0 1 11 0z" style="fill:${col};stroke:${col}" stroke-width="1"/><path d="M25 52L22 45M22.6 47.5L18.5 46.5M31 52L34 44M33.3 46.5L37.5 45.5" style="stroke:${col}" stroke-width="1.7"/>
    <path d="M22.5 64.5H33.5M31.5 64.5V74" style="stroke:${glow}" stroke-width="2.2" opacity=".85"/></g>
    <path d="M24 13.5l1.4 3.1 3.1 1.4-3.1 1.4-1.4 3.1-1.4-3.1-3.1-1.4 3.1-1.4zM79 26l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1z" style="fill:${col}"/></g></svg>`; };

  // ——— la carta del viaggio sul risguardo (l'interno della copertina): un punto per ogni capitolo ———
  function placeLL(k) {
    const ch = chapters().find(c => c.k === k); if (ch && ch.ll) return ch.ll;
    let hit = null; const walk = o => { if (hit || !o || typeof o !== 'object') return; if (o.foto === k && Array.isArray(o.ll)) { hit = o.ll; return; } for (const v of Object.values(o)) walk(v); };
    walk(T.days); return hit;
  }
  function mapModel(A) {
    const M = window.MAPDATA; if (!M) return null;
    const xy = ll => [(ll[1] - M.B[0]) * M.K * M.sx, (M.B[3] - ll[0]) * M.sx];
    const pts = chapters().map((c, i) => { const ll = placeLL(c.k); return ll && { i: i + 1, c, p: xy(ll) }; }).filter(Boolean);
    if (!pts.length) return null;
    const xs = pts.map(q => q.p[0]), ys = pts.map(q => q.p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    let W = Math.max((Math.max(...xs) - Math.min(...xs)) * 1.3, 180), H = Math.max((Math.max(...ys) - Math.min(...ys)) * 1.3, 180);
    const inner = .66;   // in alto il titolo, in basso l'ex libris
    if (W / (H / inner) > A) H = W / A * inner; else W = H / inner * A;
    const HT = H / inner;
    return { M, pts, vb: [cx - W / 2, cy - H / 2 - HT * .19, W, HT] };
  }
  function mapSVG(m, px) {
    const [x, y, w, h] = m.vb, u = w / 300;
    const route = m.pts.map(q => q.p.map(P2).join(' ')).join('L');
    const waves = Array.from({ length: 70 }, (_, i) => `M${P2(x)} ${P2(y + i * h / 70)}H${P2(x + w)}`).join('');
    const rose = (rx, ry, r) => `<g transform="translate(${P2(rx)} ${P2(ry)})" fill="none" stroke="#6a4424" stroke-width="${P2(u * .9)}"><circle r="${P2(r)}"/><circle r="${P2(r * .8)}" stroke-dasharray="${P2(u)} ${P2(u * 2)}"/><path d="M0 ${P2(-r * 1.25)}L${P2(r * .18)} 0L0 ${P2(r * 1.25)}L${P2(-r * .18)} 0Z" fill="#8a2a12"/><path d="M${P2(-r * 1.25)} 0L0 ${P2(r * .18)}L${P2(r * 1.25)} 0L0 ${P2(-r * .18)}Z" fill="#6a4424"/></g>`;
    const bl = Math.min(w, h) * .03, ins = bl * 1.6;   // la carta sfuma ai bordi dei dati, come una vecchia carta consumata
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px[0]}" height="${px[1]}" viewBox="${m.vb.map(P2).join(' ')}" preserveAspectRatio="none">
      <defs><filter id="mf" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${P2(bl)}"/></filter>
      <mask id="mk" maskUnits="userSpaceOnUse" x="${P2(x - w)}" y="${P2(y - h)}" width="${P2(w * 3)}" height="${P2(h * 3)}"><rect x="${P2(ins)}" y="${P2(ins)}" width="${P2(m.M.w - 2 * ins)}" height="${P2(m.M.h - 2 * ins)}" fill="#fff" filter="url(#mf)"/></mask></defs>
      <g mask="url(#mk)"><path d="${waves}" stroke="#5d7d92" stroke-width="${P2(u * .5)}" opacity=".28"/>
      <path d="${m.M.d}" fill="none" stroke="#5d7d92" stroke-width="${P2(u * 7)}" stroke-linejoin="round" opacity=".22"/>
      <path d="${m.M.d}" fill="#ead9ad" stroke="#6a4424" stroke-width="${P2(u * 1.3)}" stroke-linejoin="round"/></g>
      <path d="M${route}" fill="none" stroke="#8a2a12" stroke-width="${P2(u * 1.6)}" stroke-dasharray="${P2(u * 4)} ${P2(u * 3)}" stroke-linecap="round" opacity=".8"/>
      ${rose(x + w * .84, y + h * .26, w * .07)}</svg>`;
  }
  let mapImg = null;
  function mapHTML() {
    const nm = meName();
    return `<div class="tmap"><img class="tm-img" alt=""${mapImg ? ` src="${mapImg}"` : ''}><div class="tm-h">${carve('Carta del viaggio', { size: 19, w: 260 })}</div><div class="tm-dots"></div>
      <div class="tm-foot"><div class="exlib">${carve('Ex libris', { size: 11, w: 110 })}<b>${esc(nm || 'chi parte con noi')}</b></div>${logoSVG('#6a4424', '#3f7f86', 'logo stamp')}</div></div>`;
  }
  function drawMap() {   // misura il risguardo, disegna la carta una volta sola in un'immagine e mette i punti cliccabili
    const box = $b('.cf.back .tmap'); if (!box) return;
    const A = box.offsetWidth / box.offsetHeight, m = mapModel(A); if (!m) { $b('.tmap').classList.add('nomap'); return; }
    const [x, y, w, h] = m.vb;
    setTimeout(refreshRead, 0);
    $b('.tm-dots').innerHTML = m.pts.map(q => `<button type="button" class="tm-dot" data-go="${q.i}" style="left:${((q.p[0] - x) / w * 100).toFixed(2)}%;top:${((q.p[1] - y) / h * 100).toFixed(2)}%" aria-label="Capitolo ${ROMAN(q.i)}: ${esc(q.c.n)}"><b>${ROMAN(q.i)}</b><span>${esc(q.c.n)}</span></button>`).join('');
    if (mapImg) return;
    const px = [Math.round(box.offsetWidth * 2), Math.round(box.offsetHeight * 2)];
    const im = new Image();
    im.onload = () => { const cv = document.createElement('canvas'); cv.width = px[0]; cv.height = px[1]; cv.getContext('2d').drawImage(im, 0, 0);
      cv.toBlob(b => { if (!b) return; mapImg = URL.createObjectURL(b); const i = $b('.tm-img'); if (i) i.src = mapImg; }); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mapSVG(m, px));
  }
  function showMap() {   // dal pulsante "Mappa": torna all'indice; sul telefono sposta il libro per mostrare la pagina sinistra
    if (!bk || bk.classList.contains('closed')) return;
    const narrow = !matchMedia('(min-width:900px)').matches;
    const slide = () => { if (bk && narrow) { toTop(); bk.classList.add('showleft'); setNav(); } };
    if (cur === 0) return slide();
    go(0); const w = () => { if (!bk) return; if (cur === 0 && !busy) slide(); else setTimeout(w, 80); }; setTimeout(w, 200);
  }

  const paletteIcon = '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.5-1.2-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4.1-4-7.5-9-7.5z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/></svg>';

  const ornament = `<svg class="orn" viewBox="0 0 160 14" aria-hidden="true"><g fill="none" stroke="#9a6a3a" stroke-width="1.3" stroke-linecap="round"><path d="M4 7H58M102 7H156"/><path d="M80 1L86 7L80 13L74 7Z"/><path d="M62 7l5-4l5 4l-5 4zM88 7l5-4l5 4l-5 4z"/></g></svg>`;
  const meName = () => { try { const id = JSON.parse(localStorage.getItem('trip:' + T.id + ':ui:me') || 'null'); const t = id && window.Store && Store.get('viaggiatori', id); return (t && t.nome) || ''; } catch (e) { return ''; } };

  let bk = null, cur = 0, busy = false, turn = null;
  // `cur` è la pagina aperta: 0 = indice, 1..n = capitoli, n+1 = fine
  const FINE = () => chapters().length + 1, LAST = FINE;
  const BM = 'saga-segno:' + TID;                // il segnalibro
  const $b = s => bk && bk.querySelector(s);

  // ——— progressi di lettura: ogni capitolo letto riceve un sigillo di ceralacca col segno del suo luogo ———
  const RD = 'saga-letti:' + TID;
  const readSet = () => new Set((lsG(RD, []) || []).filter(k => chapters().some(c => c.k === k)));
  const isRead = i => { const c = chapters()[i - 1]; return !!c && readSet().has(c.k); };
  function waxSVG(seed, cls = 'wax') {
    const r = rngOf('wax:' + seed), N = 22, pts = Array.from({ length: N }, (_, k) => { const a = k / N * Math.PI * 2, R = 19 + r() * 2.6 - (r() < .18 ? 2.2 : 0); return [Math.cos(a) * R, Math.sin(a) * R]; });
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = `M${mid(pts[N - 1], pts[0]).map(P2).join(' ')}`; pts.forEach((p, k) => { const m = mid(p, pts[(k + 1) % N]); d += `Q${P2(p[0])} ${P2(p[1])} ${P2(m[0])} ${P2(m[1])}`; });
    const g = signD(stile(), seed), id = 'wx' + hashS(seed + cls).toString(36);
    return `<svg class="${cls}" viewBox="-24 -24 48 48" aria-hidden="true"><defs><radialGradient id="${id}" cx="38%" cy="32%" r="75%"><stop offset="0" style="stop-color:var(--W1,#c2302a)"/><stop offset=".55" style="stop-color:var(--W2,#8e1515)"/><stop offset="1" style="stop-color:var(--W3,#4f0808)"/></radialGradient></defs>
      <path d="${d}" transform="translate(1.2 2)" fill="rgba(40,10,0,.3)"/><path d="${d}" fill="url(#${id})"/><circle r="13.2" fill="none" style="stroke:var(--W3,#4f0808)" stroke-width="1.6" opacity=".7"/><circle r="12" fill="none" stroke="#fff" stroke-width=".6" opacity=".22"/>
      <g transform="scale(.52)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${g}" transform="translate(.9 1.1)" stroke="#fff" stroke-width="2.6" opacity=".2"/><path d="${g}" style="stroke:var(--W3,#4f0808)" stroke-width="3"/></g>
      <ellipse cx="-8" cy="-10" rx="5" ry="2.4" transform="rotate(-35 -8 -10)" fill="#fff" opacity=".22"/></svg>`;
  }
  let readT = 0;
  function markRead(i) {   // dopo qualche secondo sulla pagina il capitolo è letto: il sigillo si posa con un tonfo
    const c = chapters()[i - 1]; if (!bk || !c) return; const S = readSet(); if (S.has(c.k)) return;
    S.add(c.k); lsS(RD, [...S]);
    const s = sheets.get(cur), slot = s && s.querySelector('.front .waxslot');
    if (slot) { slot.innerHTML = waxSVG(c.k, 'wax stamp'); }
    sfx('seal'); refreshRead();
  }
  function refreshRead() {   // indice, carta e segni sul tavolo seguono i capitoli letti
    if (!bk) return; const S = readSet(), C = chapters();
    bk.querySelectorAll('.toc button[data-go]').forEach(b => { const c = C[+b.dataset.go - 1], on = !!c && S.has(c.k); b.classList.toggle('read', on); const w = b.querySelector('.tw'); if (w) w.innerHTML = on ? waxSVG(c.k, 'wax mini') : ''; });
    bk.querySelectorAll('.tm-dot').forEach(b => { const c = C[+b.dataset.go - 1]; b.classList.toggle('read', !!c && S.has(c.k)); });
    C.forEach((c, k) => { const r = $b('.bk-runes .pl' + (k + 1)); r && r.classList.toggle('read', S.has(c.k)); });
    bk.querySelectorAll('.prog-n').forEach(x => x.textContent = S.size);
  }

  // ——— le pagine: ogni capitolo sta su una pagina sola, più alta dello schermo ———
  // Il libro aperto è alto quanto il capitolo che si legge e scorre TUTTO INTERO sul tavolo (.bk-wrap è lo scorrimento vero del telefono,
  // il libro ci sta dentro): niente testo che scivola in una cornice ferma. Chiuso, invece, il tomo sta nello schermo (--ch).
  const tocLi = (c, k) => { const rd = readSet().has(c.k); return `<li><button type="button" data-go="${k + 1}" class="${lsG(BM, 0) === k + 1 ? 'here' : ''}${rd ? ' read' : ''}"><span class="tn">${ROMAN(k + 1)}</span><span class="td">${esc(c.n)}${c.sg ? `<small>${esc(c.sg.t)}</small>` : ''}</span><span class="tdots"></span><span class="tw">${rd ? waxSVG(c.k, 'wax mini') : ''}</span><span class="tp">${k + 2}</span></button></li>`; };
  function pageHTML(i, dry) {   // dry: per misurare, senza disegnare la tavola
    const C = chapters(), run = r => `<div class="run"><span>${esc(T.titolo)}</span><span>${r}</span></div>`, folio = `<p class="folio">— ${i + 1} —</p>`;
    if (i === 0) return `${run('Indice')}<div class="ptitle" role="heading" aria-level="2" tabindex="-1">${carve('Indice', { size: 30, w: 300 })}</div>${ornament}
      <p class="center" style="margin:0 0 6px;font-style:italic">${C.length} capitoli, uno per ogni luogo del viaggio. Gira le pagine come in un libro vero: con un dito, con il mouse o con le frecce.</p>
      <p class="maphint">‹ scorri verso destra: la carta del viaggio</p>
      <p class="prog-l"><span>Sigilli</span> <b class="prog-n">${readSet().size}</b> di ${C.length}</p>
      <ul class="toc">${C.map(tocLi).join('')}</ul>${folio}`;
    if (i === FINE()) return `${run('Fine')}<div style="height:40px"></div><div class="ptitle" role="heading" aria-level="2" tabindex="-1">${carve('Fine', { size: 34, w: 300 })}</div>${ornament}
      <p class="center" style="font-style:italic">Il libro resta qui: puoi tornare a leggerlo quando vuoi, anche durante il viaggio, quando le storie diventano posti veri.</p>
      ${readSet().size >= C.length ? `<div class="center done"><p class="hook" style="margin-top:14px">${REG === 'hr' ? 'Libro completo' : 'Saga completa'}: hai letto tutti i ${C.length} capitoli.</p>${waxSVG('saga-' + TID, 'wax big')}</div>` : `<p class="center prog-f">Sigilli raccolti: <b class="prog-n">${readSet().size}</b> di ${C.length}</p>`}
      <div class="center" style="margin:22px 0 0">${medal(stile(), '#8a5a30', '#6b4224').replace('class="emb"', 'class="emb" style="width:160px;opacity:.88"')}</div><p class="center" style="font-style:italic;margin:8px 0 0;font-size:16px">${C_E ? BESTIA_TX : ''}</p>${folio}`;
    const c = C[i - 1], sg = c.sg;
    return `${run('Giorno ' + (c.day + 1))}<div class="psig">${signSVG(stile(), c.k)}</div><p class="chap">Capitolo ${ROMAN(i)}</p>
      <div class="ptitle" role="heading" aria-level="2" tabindex="-1">${carve(c.n, { size: 27, w: 300 })}</div>${ornament}
      <p class="hook">${esc(sg ? sg.t : c.hook)}</p>
      <figure class="plate"><div class="pl" data-k="${c.k}">${dry ? '<svg viewBox="0 0 400 240"></svg>' : plateHTML(c.k)}</div><figcaption>Tavola ${ROMAN(i)} · ${esc(c.n)}</figcaption></figure>
      <p class="story">${esc(sg ? sg.s : c.txt)}</p>${sg && sg.w ? `<p class="bk-warn">${esc(sg.w)}</p>` : ''}${sg && sg.f ? `<div class="note"><b>Lo sapevi?</b>${esc(sg.f)}</div>` : ''}<i class="waxslot">${readSet().has(c.k) ? waxSVG(c.k) : ''}</i>${folio}`;
  }
  let setOk = false, setFor = '', HS = [];       // per quale misura il libro è impaginato, quanto è alta ogni pagina
  function typeset(force) {
    const w = $b('.bk-wrap'), st = getComputedStyle($b('.bk-stage')), av = w.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom), ch = Math.max(180, Math.min(880, av)), W = getComputedStyle($b('.bk-float')).width, key = W + 'x' + ch;
    const V = (k, v) => bk.style.setProperty(k, v); V('--wh', w.clientHeight + 'px'); V('--ch', ch + 'px'); V('--mt', Math.max(0, (av - ch) / 2) + 'px');
    if (!(setFor === key && setOk === fontsOk && HS.length && !force)) {      // già impaginato a questa misura: il libro si riapre subito
      setFor = key; setOk = fontsOk;
      const box = el('div', 'bk-measure'), n = FINE(); box.style.width = W; bk.appendChild(box);
      const tall = i => { box.innerHTML = `<div class="bk-sc">${pageHTML(i, true)}</div>`; return box.firstChild.offsetHeight; };
      HS = []; for (let i = 0; i <= n; i++) HS.push(Math.ceil(Math.max(ch, tall(i)))); box.remove();
    }
    fit();
  }
  // La pagina nuova può essere più lunga o più corta: il libro cambia altezza solo quando è fermo e tornato in cima,
  // con il bordo basso fuori dallo schermo. Finché il foglio gira, il fondo della pagina sotto sfuma nella carta.
  let gliding = false;
  function fit() { if (bk && !turn && !gliding) bk.style.setProperty('--ph', HS[Math.min(cur, HS.length - 1)] + 'px'); }
  // cambia la misura della pagina (telefono ruotato, finestra allargata) o arrivano i caratteri: si rimisura tutto
  function resetType(force) {
    if (!bk) return; if (force && setOk === fontsOk && force !== 2) return;
    if (turn || busy || g) { setTimeout(() => resetType(force), 300); return; }
    const was = setFor + HS; typeset(force === 2); onScroll(); if (was === setFor + HS) return;
    sheets.forEach(x => x.remove()); sheets.clear(); ensureSheets(true); layout(true); setNav();
  }
  // ——— lo scorrimento: si muove il libro, il punto di vista resta al centro dello schermo e il tavolo si sposta appena ———
  // Prospettiva: il libro aperto e fermo è piatto (classe .flat). Chrome taglia le pagine se si scorre dentro un elemento con `perspective`,
  // quindi quella generale c'è solo a copertina in movimento, in cima; il foglio che gira ha la sua, puntata al centro dello schermo.
  let glideRaf = 0;
  const eyeY = y => `0 ${(y + $b('.bk-wrap').clientHeight * .41 - $b('.bk-float').offsetTop).toFixed(0)}px`;
  function onScroll() {
    if (!bk) return; const y = $b('.bk-wrap').scrollTop;
    if (turn) turn.s.style.transformOrigin = eyeY(y);
    $b('.bk-desk').style.transform = $b('.bk-runes').style.transform = y ? `translateY(${(-y * .22).toFixed(1)}px)` : '';
    readCheck();
  }
  function glide(to, ms, then) {   // porta il libro a una certa altezza; ferma anche lo slancio del dito
    cancelAnimationFrame(glideRaf); gliding = false; const w = $b('.bk-wrap'), y0 = w.scrollTop; to = Math.max(0, Math.min(to, w.scrollHeight - w.clientHeight)); if (Math.abs(y0 - to) < 1 || reduced()) { w.scrollTop = to; w.style.overflowY = ''; then && then(); return; }
    gliding = true; w.style.overflowY = 'hidden'; const t0 = performance.now();
    const f = now => { if (!bk) return; const k = Math.min(1, (now - t0) / ms); w.scrollTop = y0 + (to - y0) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k < 1) glideRaf = requestAnimationFrame(f); else { w.style.overflowY = ''; gliding = false; fit(); readCheck(); then && then(); } };
    glideRaf = requestAnimationFrame(f);
  }
  const toTop = then => { const y = $b('.bk-wrap').scrollTop; if (y) glide(0, 420 + Math.min(y, 900) * .3, then); else then && then(); };
  // il capitolo è letto quando si arriva in fondo, dove va il sigillo, e ci si ferma un momento
  function readCheck() {
    if (!bk || cur < 1 || cur >= FINE() || turn || busy || gliding || bk.classList.contains('closed') || isRead(cur)) { clearTimeout(readT); readT = 0; return; }
    const sh = sheets.get(cur), sl = sh && sh.querySelector('.front .waxslot'); if (!sl) return;
    const seen = sl.getBoundingClientRect().bottom < $b('.bk-nav').getBoundingClientRect().top + 14;
    if (!seen) { clearTimeout(readT); readT = 0; return; }
    if (!readT) { const at = cur; readT = setTimeout(() => { readT = 0; if (bk && cur === at && !turn) markRead(at); }, $b('.bk-wrap').scrollTop > 20 ? 1400 : 6000); }
  }
  const FONTS = ['17px Fell', 'italic 17px Fell', '600 21px Caveat', '700 11px Montserrat'];
  // si misura con i caratteri veri: si caricano appena l'app è ferma; se il libro si apre prima, si reimpagina quando arrivano (document.fonts.check non basta: Safari dice di sì troppo presto)
  let fontsOk = !(document.fonts && document.fonts.load), fontsP = null;
  const loadFonts = () => fontsP || (fontsP = fontsOk ? Promise.resolve() : Promise.all(FONTS.map(f => document.fonts.load(f, 'Aàþ'))).then(() => { fontsOk = true; }, () => { fontsP = null; }));
  if (SC.length) idle(loadFonts);
  let rsT = 0; addEventListener('resize', () => { if (!bk) return; clearTimeout(rsT); rsT = setTimeout(() => { if (!bk) return; resetType(); mapImg = null; drawMap(); }, 250); });
  const scHTML = n => `<div class="bk-sc">${pageHTML(n)}</div>`;
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };

  // ——— le pagine come fogli veri: ogni foglio ha un fronte (la pagina) e un retro (la stessa pagina in trasparenza) ———
  // A destra stanno i fogli da leggere (quello aperto in cima), a sinistra quelli già girati (l'ultimo in cima, mostra il retro).
  // Girare pagina = ruotare un foglio da una parte all'altra: niente viene ridisegnato o sostituito, quindi niente scatti.
  const sheets = new Map();          // indice -> foglio
  const Z0 = 'calc(var(--T) / 2 + 4px)';
  function makeSheet(i) {
    const s = el('div', 'bk-sheet'), front = el('div', 'bk-face front', scHTML(i)), back = el('div', 'bk-face back');
    const thru = el('div', 'thru'); thru.appendChild(front.firstElementChild.cloneNode(true)); back.appendChild(thru);
    front.appendChild(el('i', 'fx')); back.appendChild(el('i', 'fx')); back.inert = true;   // il retro è solo una figura: chi ascolta il libro non deve sentire ogni pagina due volte
    s.append(front, back); s.dataset.i = i; return s;
  }
  // posizione di ogni foglio: a destra (0°) o a sinistra (-180°), un filo più in alto quelli più vicini alla pagina aperta
  const zOf = i => i >= cur ? -(i - cur) * 1.2 : -(cur - 1 - i) * 1.2;
  function place(s, i, open) {
    const left = open && i < cur;
    s.style.transform = `translateZ(calc(${Z0} + ${open ? zOf(i) : -4 - Math.abs(i - cur) * .4}px)) rotateY(${left ? -180 : 0}deg)`;
    s.style.zIndex = 40 - (i >= cur ? i - cur : cur - 1 - i);   // a libro aperto e fermo l'ordine lo dà questo (vedi .flat)
    s.classList.toggle('cur', open && i === cur); s.classList.toggle('left', left); s.firstChild.inert = !(open && i === cur);
  }
  function layout(snap) {
    if (!bk) return; const book = $b('.bk-book'), open = !bk.classList.contains('closed');
    if (snap) book.classList.add('snap');
    sheets.forEach((s, i) => place(s, i, open));
    if (snap) requestAnimationFrame(() => requestAnimationFrame(() => book && book.classList.remove('snap')));
  }
  // tiene pronti i fogli intorno alla pagina aperta: due a sinistra, la pagina e la successiva a destra
  function ensureSheets(sync) {
    if (!bk) return; const book = $b('.bk-book'), want = [cur - 2, cur - 1, cur, cur + 1].filter(i => i >= 0 && i <= LAST());
    sheets.forEach((s, i) => { if (!want.includes(i) && (!turn || (turn.s !== s && turn.under !== s))) { s.remove(); sheets.delete(i); } });
    const anchor = $b('.bk-ribbon');
    want.forEach(i => { if (!sheets.has(i)) { const s = makeSheet(i); sheets.set(i, s); place(s, i, !bk.classList.contains('closed')); book.insertBefore(s, anchor); } });
    if (!sync) bakeAround(Math.max(1, Math.min(cur, chapters().length)));
  }
  const narrow = () => !matchMedia('(min-width:900px)').matches;
  function phoneSide(d) {
    if (!bk || bk.classList.contains('closed') || !narrow()) return false;
    if (bk.classList.contains('showleft')) { if (d > 0) { bk.classList.remove('showleft'); setNav(); } return true; }
    if (cur === 0 && d < 0) { toTop(); bk.classList.add('showleft'); setNav(); return true; }
    return false;
  }
  const step = d => phoneSide(d) || go(cur + d);
  // Per la tastiera e per chi ascolta: si raggiunge solo quello che si vede, e girata la pagina si riparte dal suo titolo. Aperta, la copertina non è più un pulsante
  function voce(sl, shut) {
    const cop = $b('.bk-cover'), via = document.activeElement;
    for (const [k, v] of [['role', 'button'], ['tabindex', '0'], ['aria-label', 'Apri il libro']]) shut ? cop.setAttribute(k, v) : cop.removeAttribute(k);
    cop.querySelector('.back').inert = shut || cur > 0 || (narrow() && !sl);
    if (bk.contains(via) && !via.closest('[inert]') && (shut || via !== cop)) return;
    const t = shut ? cop : sl ? $b('[data-nav=next]') : $b('.bk-sheet.cur .ptitle'); if (t) t.focus({ preventScroll: true });
  }
  function setNav() {
    const sl = bk.classList.contains('showleft');
    $b('[data-nav=prev]').disabled = sl || (cur <= 0 && !narrow());
    $b('[data-nav=next]').disabled = cur >= LAST();
    const shut = bk.classList.contains('closed');
    bk.querySelectorAll('.bk-runes .rn.on').forEach(x => x.classList.remove('on')); const rl = !shut && $b('.bk-runes .pl' + cur); rl && rl.classList.add('on');
    clearTimeout(readT); readT = 0; readCheck();
    $b('.pn').innerHTML = shut ? '' : sl ? 'Carta del viaggio' : cur === 0 ? 'Indice' : cur === FINE() ? 'Fine' : `Capitolo ${ROMAN(cur)}<span class="sr">: ${esc(chapters()[cur - 1].n)}</span>`;
    voce(sl, shut);
    $b('.bk-stack').style.setProperty('--k', ((4 + 20 * (1 - cur / LAST())) / 24).toFixed(3));   // lo spessore delle pagine ancora da leggere
  }

  // ——— girare pagina: il foglio si solleva dal libro, ruota sulla cucitura e la sua ombra segue la piega ———
  function beginTurn(dir, target, jump) {
    if (!bk || busy || bk.classList.contains('closed')) return false;
    bk.classList.remove('showleft');
    const ni = target == null ? cur + dir : target; if (ni < 0 || ni > LAST() || ni === cur) return false;
    if (!jump) ensureSheets(true);
    const s = dir > 0 ? sheets.get(cur) : (jump ? sheets.get(ni) : sheets.get(cur - 1)); if (!s) return false;
    busy = true;
    s.classList.add('turning'); s.classList.remove('cur'); bk.classList.add('turning');
    turn = { z0: parseFloat(getComputedStyle(bk).getPropertyValue('--T')) / 2 + 4 || 34, dir, ni, s, jump, a: dir > 0 ? 0 : -180, from: dir > 0 ? 0 : -180, to: dir > 0 ? -180 : 0, ff: s.querySelector('.front .fx'), bf: s.querySelector('.back .fx'), fold: $b('.bk-fold'), foldl: $b('.bk-foldl'), w: $b('.bk-float').offsetWidth, cx: ($b('.bk-stage').clientWidth / 2 - $b('.bk-float').getBoundingClientRect().left).toFixed(1) };
    s.style.transformOrigin = eyeY($b('.bk-wrap').scrollTop);
    turn.fold.style.opacity = 0; turn.foldl.style.opacity = 0; turn.fold.hidden = turn.foldl.hidden = false;
    setAngle(turn.a); return true;
  }
  function turnLook(t, a) {   // com'è il foglio che gira a un certo angolo: sollevamento, ombreggiature e ombra della piega
    const p = -a / 180, lift = Math.sin(p * Math.PI), edge = Math.cos(a * Math.PI / 180) * t.w, z = t.z0;
    return { s: `translateX(${t.cx}px) perspective(1600px) translateX(${-t.cx}px) translateZ(${(z + 3 + lift * 26).toFixed(2)}px) rotateY(${a.toFixed(2)}deg)`, ff: Math.min(1, p * 1.6).toFixed(3), bf: Math.max(0, (1 - p) * 1.6).toFixed(3),
      fold: `translateZ(${(z + 1).toFixed(1)}px) translateX(${Math.max(0, edge).toFixed(1)}px)`, fo: (p < .5 ? lift * .9 : 0).toFixed(3),
      foldl: `translateZ(${(z + 1).toFixed(1)}px) translateX(${Math.min(0, edge).toFixed(1)}px)`, flo: (p > .5 ? lift * .9 : 0).toFixed(3) };
  }
  function setAngle(a) {
    const t = turn; t.a = a; const L = turnLook(t, a);
    t.s.style.transform = L.s; t.ff.style.opacity = L.ff; t.bf.style.opacity = L.bf;
    t.fold.style.transform = L.fold; t.fold.style.opacity = L.fo; t.foldl.style.transform = L.foldl; t.foldl.style.opacity = L.flo;
  }
  function endTurn(commit, fast) {
    const t = turn; if (!t) return;
    const target = commit ? t.to : t.from, from = t.a, d = Math.abs(target - from), ms = reduced() ? 1 : (fast ? 140 : 260) + d * (fast ? 2 : 2.6);
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;   // parte piano, accelera, si posa piano
    if (commit) { sfx('page'); toTop(); }                    // la pagina nuova si legge dall'inizio: mentre il foglio gira, il libro torna su
    const done = () => {
      if (turn !== t) return;
      if (commit) cur = t.ni;
      t.s.classList.remove('turning'); if (bk) bk.classList.remove('turning'); t.fold.hidden = t.foldl.hidden = true;
      turn = null; busy = false; if (!bk) return; fit();
      if (t.jump && commit) { sheets.forEach((x, i) => { if (i !== cur && (t.dir > 0 ? i > cur || x === t.s : i < cur)) { x.remove(); sheets.delete(i); } }); ensureSheets(true); }
      layout(true); setNav(); lsS(BM, cur);
      if (commit && navigator.vibrate) navigator.vibrate(8);
      setTimeout(() => idle(() => { if (bk && !turn) ensureSheets(); }), 250);
    };
    if (ms > 30 && t.s.animate) {
      const N = 24, K = { s: [], ff: [], bf: [], fold: [], foldl: [] };
      for (let i = 0; i <= N; i++) { const L = turnLook(t, from + (target - from) * ease(i / N));
        K.s.push({ transform: L.s }); K.ff.push({ opacity: L.ff }); K.bf.push({ opacity: L.bf }); K.fold.push({ transform: L.fold, opacity: L.fo }); K.foldl.push({ transform: L.foldl, opacity: L.flo }); }
      const opt = { duration: ms, easing: 'linear', fill: 'forwards' };
      const an = [t.s.animate(K.s, opt), t.ff.animate(K.ff, opt), t.bf.animate(K.bf, opt), t.fold.animate(K.fold, opt), t.foldl.animate(K.foldl, opt)];
      an[0].finished.then(() => { setAngle(target); an.forEach(x => x.cancel()); done(); }, () => {});
      return;
    }
    const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / ms); setAngle(from + (target - from) * ease(k)); if (k < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  }
  // salti (indice ↔ capitolo): un foglio solo gira, e sotto c'è già la pagina di destinazione
  function go(ni) {
    if (!bk || ni === cur || ni < 0 || ni > LAST() || busy || bk.classList.contains('closed')) return;
    if (Math.abs(ni - cur) === 1) { if (beginTurn(ni - cur)) endTurn(true); return; }
    const book = $b('.bk-book'), anchor = $b('.bk-ribbon');
    if (ni > cur) {   // avanti: la pagina aperta gira, sotto trova la destinazione
      ensureSheets(true);
      sheets.forEach((x, i) => { if (i > cur) { x.remove(); sheets.delete(i); } });
      const t = makeSheet(ni); sheets.set(ni, t); place(t, ni, true); book.insertBefore(t, anchor);
      if (beginTurn(1, ni, true)) endTurn(true);
    } else {          // indietro: la destinazione arriva da sinistra e si posa sopra la pagina aperta
      sheets.forEach((x, i) => { if (i < cur) { x.remove(); sheets.delete(i); } });
      const t = makeSheet(ni); sheets.set(ni, t); place(t, ni, true); book.insertBefore(t, anchor);
      if (beginTurn(-1, ni, true)) endTurn(true);
    }
  }
  function dustBurst() {   // all'apertura della copertina si solleva polvere d'oro dalle pagine
    if (!bk || bk.classList.contains('closed')) return; const w = $b('.bk-wrap'), fr = $b('.bk-float').getBoundingClientRect(), wr = w.getBoundingClientRect();
    const d = document.createElement('div'); d.className = 'bk-dust'; d.setAttribute('aria-hidden', 'true');
    const r = rngOf('dust' + Date.now()), x0 = fr.left - wr.left, y0 = fr.top - wr.top;
    d.innerHTML = Array.from({ length: 42 }, () => { const a = -Math.PI / 2 + (r() - .5) * 3, v = 80 + r() * 240;
      return `<i style="--dx:${(Math.cos(a) * v).toFixed(0)}px;--dy:${(Math.sin(a) * v - 40).toFixed(0)}px;--s:${(.5 + r() * 1.1).toFixed(2)};animation-delay:${(r() * .5).toFixed(2)}s;left:${(x0 + fr.width * (.05 + r() * .9)).toFixed(0)}px;top:${(y0 + fr.height * (.15 + r() * .7)).toFixed(0)}px"></i>`; }).join('');
    w.appendChild(d); setTimeout(() => d.remove(), 3400);
  }
  // inclinare il libro chiuso: si gira tutto, anche di spalle. Il lato che non si vede viene spento (Safari lo disegnerebbe in trasparenza)
  const soft = (v, lo, hi) => v < 0 ? -lo * Math.tanh(-v / lo) : hi * Math.tanh(v / hi);
  const REST = { rx: 15, ry: 32 }, tilt = { rx: 15, ry: 32 }; let tiltRaf = 0;
  function setTilt(rx, ry) {
    tilt.rx = rx; tilt.ry = ry; const b = $b('.bk-book'); if (!b) return;
    b.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(-3deg) scale(var(--cs))`;
    const r = Math.PI / 180, back = Math.cos(rx * r) * Math.cos(ry * r) < 0;   // il dorso della copertina guarda verso di noi?
    if (bk.classList.contains('showback') !== back) bk.classList.toggle('showback', back);
  }
  // rilasciato, il libro si posa sulla faccia che guarda verso di noi: copertina o retro (dove resta finché non lo si gira o tocca)
  const RETRO = 180 - 24;
  const suRetro = ry => Math.cos(ry * Math.PI / 180) < 0;
  function tiltTo(retro, poi) {
    cancelAnimationFrame(tiltRaf); if (!bk) return; bk.classList.add('grab');
    const base = retro ? RETRO : REST.ry, rx1 = retro ? 9 : REST.rx, rx0 = tilt.rx, ry0 = tilt.ry, ry1 = base + 360 * Math.round((ry0 - base) / 360), t0 = performance.now(), ms = 700;
    $b('.bk-hint').textContent = retro ? HINT_R : HINT;
    const step = now => {
      if (!bk) return; const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      setTilt(rx0 + (rx1 - rx0) * e, ry0 + (ry1 - ry0) * e);
      if (k < 1) { tiltRaf = requestAnimationFrame(step); return; }
      tiltRaf = 0; bk.classList.remove('grab'); tilt.rx = rx1; tilt.ry = base;
      if (!retro) { bk.classList.remove('showback'); $b('.bk-book').style.transform = ''; if (poi) poi(); }
    };
    tiltRaf = requestAnimationFrame(step);
  }
  const HINT = 'Tocca il libro per aprirlo · giralo per vedere il retro', HINT_R = 'Tocca il libro per tornare alla copertina';
  function calmBob() {   // ferma il tomo che galleggia portandolo piano in posizione, senza salti
    const b = $b('.bk-bob'); if (!b || !b.animate) return;
    const tf = getComputedStyle(b).transform; if (!tf || tf === 'none') return;
    b.animate([{ transform: tf }, { transform: 'none' }], { duration: 450, easing: 'ease-out' });
  }
  const moving = ms => { bk.classList.add('moving'); clearTimeout(bk._mv); bk._mv = setTimeout(() => bk && bk.classList.remove('moving'), ms); };
  let tallT = 0;   // il libro diventa alto (o torna piccolo) mentre la copertina è quasi chiusa: il bordo basso è già sotto i pulsanti e non si vede
  const openCover = () => { if (!bk || !bk.classList.contains('closed') || tiltRaf) return; if (suRetro(tilt.ry)) { tiltTo(false, openCover); return; } busy = true; moving(2400); calmBob(); setTimeout(dustBurst, reduced() ? 99999 : 1050); bk.classList.remove('closed'); bk.classList.add('open'); layout(); setNav(); clearTimeout(tallT); tallT = setTimeout(() => bk && bk.classList.add('tall'), reduced() ? 0 : 1000); setTimeout(() => sfx('cover'), reduced() ? 0 : 950); setTimeout(() => { busy = false; if (!bk) return; bk.classList.add('flat'); ensureSheets(); setNav(); }, reduced() ? 10 : 2400); };
  const closeCover = () => { if (!bk || busy || bk.classList.contains('closed')) return; busy = true; toTop(shutCover); };   // prima il libro torna in cima, poi la copertina si chiude
  const shutCover = () => { if (!bk) return; moving(2300); clearTimeout(tallT); tallT = setTimeout(() => bk && bk.classList.remove('tall'), reduced() ? 0 : 1000); bk.classList.remove('open', 'showleft', 'flat'); bk.classList.add('closed'); layout(); setNav(); sfx('cover'); setTimeout(() => { busy = false; }, reduced() ? 10 : 1900); };

  // ——— musica del libro: un tema composto apposta (tools/musica-saga.py), nordico o mediterraneo; si spegne dalla barra ———
  const MUS = { a: null, ctx: null, gain: null, t: 0 };
  const musOn = () => lsG('saga-musica', true);
  function audioCtx() {
    if (!MUS.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { MUS.ctx = new C(); } catch (e) { return null; } }
    if (MUS.ctx.state === 'suspended') MUS.ctx.resume().catch(() => {});
    return MUS.ctx;
  }
  function musEl() {
    if (MUS.a) return MUS.a;
    const a = new Audio(), mp4 = a.canPlayType('audio/mp4; codecs="mp4a.40.2"');
    a.src = `audio/saga-${REG === 'hr' ? 'sud' : 'nord'}.${mp4 ? 'm4a' : 'webm'}`; a.loop = true; a.preload = 'auto';
    const c = audioCtx();
    if (c) { try { const src = c.createMediaElementSource(a); MUS.gain = c.createGain(); MUS.gain.gain.value = 0; src.connect(MUS.gain).connect(c.destination); } catch (e) { MUS.gain = null; } }
    if (!MUS.gain) try { a.volume = 0; } catch (e) {}
    return MUS.a = a;
  }
  function musFade(to, secs) {
    const g = MUS.gain;
    if (g) { const t = MUS.ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(to, t + secs); }
    else if (MUS.a) try { MUS.a.volume = to; } catch (e) {}
  }
  function musPlay() {
    if (!bk || !musOn() || document.hidden) return;
    if (typeof window.musStop === 'function') try { window.musStop(); } catch (e) {}   // la musica del trailer si ferma
    const a = musEl(); clearTimeout(MUS.t);
    const p = a.play(); if (p && p.then) p.then(() => musFade(.85, 2.5)).catch(() => {}); else musFade(.85, 2.5);
  }
  function musPause(fast) {
    if (!MUS.a) return; musFade(0, fast ? .05 : .9); clearTimeout(MUS.t);
    MUS.t = setTimeout(() => { if (MUS.a && (!bk || !musOn() || document.hidden)) MUS.a.pause(); }, fast ? 80 : 950);
  }
  document.addEventListener('visibilitychange', () => { if (bk) document.hidden ? musPause(true) : musPlay(); });
  // il fruscio della pagina e il cuoio della copertina: rumore filtrato, niente file
  function sfx(kind) {
    if (!musOn() || reduced()) return; const c = audioCtx(); if (!c) return;
    if (kind === 'seal') { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(55, t + .18); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .32); return; }
    const page = kind === 'page', dur = page ? .42 : .8, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) { const x = i / n; d[i] = (Math.random() * 2 - 1) * (page ? Math.pow(Math.sin(Math.PI * Math.min(1, x * 1.5)), 2) * (1 - x) * (.7 + .3 * Math.random()) : Math.sin(Math.PI * x) * (.55 + .45 * Math.sin(x * 70))); }
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = page ? 2400 : 380; f.Q.value = page ? .6 : 2.2;
    const g = c.createGain(); g.gain.value = page ? .3 : .22;
    src.connect(f).connect(g).connect(c.destination); src.start();
  }
  const noteIcon = on => `<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>${on ? '' : '<path d="M3 3l18 18"/>'}</svg>`;

  let daDove = null;   // il pulsante che ha aperto il libro: chiudendolo si torna lì
  function openBook(startK, da) {
    if (bk) return;
    const C = chapters(), si = startK ? C.findIndex(c => c.k === startK) + 1 : 0;
    tilt.rx = REST.rx; tilt.ry = REST.ry; tiltRaf = 0;
    bk = el('div', 'bk closed th-' + stile()); bk.setAttribute('role', 'dialog'); bk.setAttribute('aria-modal', 'true'); bk.setAttribute('aria-label', COVER[0]);
    const bookIcon = '<svg viewBox="0 0 24 24"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5"/></svg>', nm = meName();
    bk.innerHTML = `<div class="bk-desk">${desk()}</div>
      <div class="bk-bar"><button type="button" data-x aria-label="Torna all'app">×</button><span class="t">${esc(T.titolo)}</span><button type="button" class="txt" data-stile aria-label="Cambia stile del tomo">${paletteIcon}<span class="bk-lb">${STILI[stile()]}</span></button><button type="button" class="txt" data-mus aria-pressed="${musOn()}" aria-label="Musica">${noteIcon(musOn())}</button><button type="button" class="txt when-open" data-mappa aria-label="Carta del viaggio"><svg viewBox="0 0 24 24"><path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4zM9 4v13M15 6.5v13"/></svg><span class="bk-lb">Mappa</span></button><button type="button" class="txt when-open" data-go="0" aria-label="Indice"><svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg><span class="bk-lb">Indice</span></button><button type="button" class="txt when-open" data-shut aria-label="Chiudi il libro">${bookIcon}<span class="bk-lb">Chiudi</span></button></div>
      <div class="bk-runes" aria-hidden="true">${ring(stile())}</div><div class="bk-wrap"><div class="bk-stage"><div class="bk-float"><div class="bk-bob"><div class="bk-book">
        <div class="bk-back"><div class="bd"><i class="fr"></i><b class="bks">${backSeal(stile())}</b><div class="bdt">${carve(T.titolo, { size: 15, w: 260, color: 'gold', hi: '#1a0c04', sw: 1.5 })}</div></div></div><div class="bk-tedge"></div><div class="bk-bedge"></div><div class="bk-pedge"></div><div class="bk-stack"></div>
        <div class="bk-fold" hidden></div><div class="bk-foldl" hidden></div>
        <div class="bk-ribbon"></div>
        <div class="bk-cover" role="button" tabindex="0" aria-label="Apri il libro">
          <div class="cf front">${coverFront(stile())}</div>
          <div class="cf back"><div class="paste">${mapHTML()}</div></div>
        </div>
        <div class="bk-spine"><div class="sp-t">${carve(T.titolo, { size: 13, w: 400, color: 'gold', hi: '#000', sw: 1.5 })}</div><b class="sps">${spineSeal(stile())}</b></div>
      </div></div></div></div></div>
      <div class="bk-nav"><button type="button" class="when-open" data-nav="prev" aria-label="Pagina precedente">‹</button><span class="pn when-open" role="status"></span><button type="button" class="when-open" data-nav="next" aria-label="Pagina successiva">›</button></div>
      <div class="bk-light" aria-hidden="true"><i class="lt"></i>${Array.from({ length: 12 }, (_, i) => `<b style="left:${(58 + (i * 37) % 40)}%;top:${(8 + (i * 53) % 70)}%;animation-delay:${(-i * 2.3).toFixed(1)}s;animation-duration:${(16 + (i * 7) % 11)}s"></b>`).join('')}</div><p class="bk-hint when-closed">${HINT}</p>`;
    sheets.clear();
    document.body.appendChild(bk); document.body.style.overflow = 'hidden'; root.classList.add('esp-book');   // l'app sotto il libro smette di disegnarsi
    daDove = da; typeset(); onScroll(); cur = si > 0 ? si : Math.min(lsG(BM, 0), LAST()); fit();
    if (!fontsOk) loadFonts().then(() => resetType(true));
    idle(() => { drawMap(); refreshRead(); }); ensureSheets(true); setNav();   // i fogli intorno alla pagina segnata ci sono già, chiusi sotto la copertina
    bk.addEventListener('click', onClick);
    const wrap = $b('.bk-wrap');
    bk.addEventListener('dragstart', e => e.preventDefault());   // le immagini non si trascinano fuori: dal disegno si sfoglia come dal testo
    wrap.addEventListener('scroll', onScroll, { passive: true });
    wrap.addEventListener('pointerdown', onDown); wrap.addEventListener('pointermove', onMove); wrap.addEventListener('pointerup', onUp); wrap.addEventListener('pointercancel', onCancel);
    addEventListener('keydown', onKey);
    if (startK) setTimeout(openCover, reduced() ? 0 : 500);
    musPlay(); skipPop = 0; guardOn();
  }
  function cycleStile(btn) {   // prova gli stili: ferro, ghiaccio, corallo
    if (!bk || turn) return;
    const ks = Object.keys(STILI), st = ks[(ks.indexOf(stile()) + 1) % ks.length]; lsS('saga-stile', st);
    ks.forEach(k => bk.classList.toggle('th-' + k, k === st));
    $b('.cf.front').innerHTML = coverFront(st); $b('.bks').innerHTML = backSeal(st); $b('.sps').innerHTML = spineSeal(st); $b('.bk-runes').innerHTML = ring(st); btn.querySelector('.bk-lb').textContent = STILI[st]; refreshRead();
    sheets.forEach(x => x.remove()); sheets.clear(); ensureSheets(true); layout(true); setNav();
  }
  // ——— il gesto «indietro» resta dentro il libro (bordo sinistro su iPhone, tasto indietro su Android, trackpad del computer) ———
  // Aprendo il libro si aggiunge un passo nella cronologia: «indietro» sfoglia verso la carta, poi chiude la copertina, poi esce dal libro.
  // Senza, Safari tornava all'elenco dei viaggi.
  let guard = false, skipPop = 0;
  function guardOn() { if (guard) return; try { history.pushState({ espBook: 1 }, '', location.href); guard = true; } catch (e) {} }
  addEventListener('popstate', () => {
    if (skipPop) { skipPop--; return; }
    if (!guard) return;
    guard = false;
    if (!bk) return;
    if (bk.classList.contains('closed')) { exitBook(true); return; }
    if (!busy && !turn) { if (bk.classList.contains('showleft') || (cur === 0 && !narrow())) closeCover(); else step(-1); }
    guardOn();
  });
  function exitBook(fromBack) { if (!bk) return; if (guard && fromBack !== true) { guard = false; skipPop++; history.back(); } const was = bk; bk = null; musPause(); bk = was; bk.remove(); bk = null; sheets.clear(); root.classList.remove('esp-book'); busy = false; turn = null; gliding = false; clearTimeout(tallT); document.body.style.overflow = ''; removeEventListener('keydown', onKey); injectAll(); (daDove?.isConnected ? daDove : document.querySelector('section.on [data-esp-book]'))?.focus({ preventScroll: true }); }

  // ——— gesti: libro chiuso = lo giri in 3D; libro aperto = sfogli ———
  let g = null;
  const giro = () => Math.max(.45, Math.min(.75, 240 / innerWidth));   // gradi per pixel: sul telefono basta mezzo schermo per vedere il retro
  function onDown(e) {
    if (!bk || e.button > 0) return;
    g = { x0: e.clientX, y0: e.clientY, t0: performance.now(), id: e.pointerId, mode: null, w: $b('.bk-float').getBoundingClientRect().width, sc: $b('.bk-wrap').scrollTop, onBtn: !!e.target.closest('button,a') };
    if (bk.classList.contains('closed')) { g.mode = 'tilt'; if (tiltRaf) { cancelAnimationFrame(tiltRaf); tiltRaf = 0; } g.rx0 = tilt.rx; g.ry0 = tilt.ry; g.lx = e.clientX; g.lt = g.t0; g.vx = 0; }
  }
  function onMove(e) {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (g.mode === 'tilt') {
      if (Math.hypot(dx, dy) > 6) { if (!bk.classList.contains('grab')) { calmBob(); try { e.currentTarget.setPointerCapture(g.id); } catch (_) {} } bk.classList.add('grab'); g.moved = true; const n = performance.now(), dt = Math.max(1, n - g.lt); g.vx = g.vx * .6 + (e.clientX - g.lx) / dt * .4; g.lx = e.clientX; g.lt = n; setTilt(soft(g.rx0 - dy * .3, 75, 75), g.ry0 + dx * giro()); }
      return;
    }
    if (g.mode === null) {
      if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (phoneSide(dx < 0 ? 1 : -1)) g.mode = 'none'; else if (beginTurn(dx < 0 ? 1 : -1)) { g.mode = 'turn'; try { e.currentTarget.setPointerCapture(g.id); } catch (_) {} } else g.mode = 'none';
      } else if (Math.abs(dy) > 7 && e.pointerType === 'mouse' && !bk.classList.contains('showleft')) { g.mode = 'pan'; try { e.currentTarget.setPointerCapture(g.id); } catch (_) {} }   // col dito scorre il telefono da solo
    }
    if (g.mode === 'pan') { $b('.bk-wrap').scrollTop = g.sc - dy; return; }
    if (g.mode === 'turn' && turn) {
      const k = dx / g.w * 180 * 1.05;
      setAngle(turn.dir > 0 ? Math.max(-180, Math.min(0, k)) : Math.max(-180, Math.min(0, -180 + k)));
    }
  }
  function onUp(e) {
    if (!g || e.pointerId !== g.id) return;
    const gg = g; g = null;
    if (gg.mode === 'tilt') {
      if (gg.moved) { const v = performance.now() - gg.lt > 90 ? 0 : gg.vx; const d = Math.abs(tilt.ry - gg.ry0 + Math.max(-60, Math.min(60, v * 130 * giro()))) % 360; tiltTo((d > 55 && d < 305) !== suRetro(gg.ry0)); }   // oltre un terzo di giro (o con un colpetto) si volta, in tutt'e due i versi
      else if (bk.classList.contains('grab')) tiltTo(suRetro(tilt.ry)); else if (suRetro(tilt.ry)) tiltTo(false); else openCover();
      return;
    }
    if (gg.mode === 'turn' && turn) {
      const v = (e.clientX - gg.x0) / Math.max(1, performance.now() - gg.t0), p = -turn.a / 180;
      endTurn(turn.dir > 0 ? (p > .35 || v < -.5) : (p < .65 || v > .5));
      return;
    }
    if (gg.mode === null && !gg.onBtn && !bk.classList.contains('closed')) {   // un tocco sul bordo della pagina la gira
      const r = $b('.bk-float').getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x > .78) step(1); else if (x < .16) step(-1);
    }
  }
  function onCancel() { if (g && g.mode === 'turn' && turn) endTurn(false); if (g && g.mode === 'tilt' && bk && bk.classList.contains('grab')) tiltTo(suRetro(tilt.ry)); g = null; }
  function onKey(e) {
    if (!bk) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const closed = bk.classList.contains('closed'), k = e.key;
    if (k === 'Escape') closed ? exitBook() : closeCover();
    else if (closed && (k === 'ArrowRight' || k === 'PageDown')) openCover();
    else if (k === 'ArrowRight' || k === 'PageDown') step(1); else if (k === 'ArrowLeft' || k === 'PageUp') step(-1);
    else if (!closed && (k === 'ArrowDown' || k === 'ArrowUp')) { e.preventDefault(); $b('.bk-wrap').scrollBy({ top: k === 'ArrowDown' ? 120 : -120, behavior: 'smooth' }); }
    else if (k === 'Home') go(0); else if (k === 'End') go(LAST());
    else if (k === 'm' || k === 'M') showMap();
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.bk-cover')) { e.preventDefault(); openCover(); }
  }
  function onClick(e) {
    const t = e.target.closest('button'); if (!t) return;
    if (t.matches('[data-x]')) return exitBook();
    if (t.matches('[data-mus]')) { const on = !musOn(); lsS('saga-musica', on); t.setAttribute('aria-pressed', on); t.innerHTML = noteIcon(on); t.setAttribute('aria-label', on ? 'Spegni la musica' : 'Accendi la musica'); on ? musPlay() : musPause(true); return; }
    if (t.matches('[data-shut]')) return closeCover();
    if (t.matches('[data-stile]')) return cycleStile(t);
    if (t.matches('[data-mappa]')) return showMap();
    if (t.dataset.nav) return step(t.dataset.nav === 'next' ? 1 : -1);
    if (bk.classList.contains('showleft')) { bk.classList.remove('showleft'); setNav(); }
    if (t.dataset.go != null) return go(+t.dataset.go);
  }

  // ——— punti d'ingresso: scheda in Oggi e in Scopri, "Leggi la saga" su ogni luogo, scelta dello sfondo in Info ———
  const bookCard = () => {
    const C = chapters(), b = lsG(BM, 0), here = b > 0 && b <= C.length;
    return `<button type="button" class="esp-bookcard" data-esp-book><span class="ic"><svg viewBox="-20 -20 40 40" width="38" height="38" aria-hidden="true"><path d="${signD(stile(), TID)}" fill="none" stroke="#efcd80" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span style="min-width:0;flex:1"><span class="tt">${carve(COVER[0], { size: 17, w: 200, color: 'gold', hi: '#1c0e06', sw: 1.4 })}</span><small>${here ? `Sei al capitolo ${ROMAN(b)}: ${esc(C[b - 1].n)}` : `${C.length} capitoli · leggende e curiosità dei luoghi`}</small></span><span class="go">${here ? 'Continua' : 'Apri'}</span></button>`;
  };
  function injectAll() {
    if (!SC.length) return;
    const o = document.getElementById('v-programma');
    if (o && o.children.length) {
      const c = o.querySelector('[data-esp-book]'), html = bookCard();
      if (!c) { const a = o.querySelector('.hero') || o.firstElementChild; a && a.insertAdjacentHTML('afterend', html); }
      else if (c.dataset.sig !== String(lsG(BM, 0))) c.outerHTML = html;
      const n = o.querySelector('[data-esp-book]'); if (n) n.dataset.sig = String(lsG(BM, 0));
    }
    const sc = document.getElementById('v-scopri');
    if (sc && sc.querySelector('.schead') && !sc.querySelector('[data-esp-book]')) sc.querySelector('.schead').insertAdjacentHTML('afterend', bookCard());
    if (sc) sc.querySelectorAll('article.sc').forEach(a => {
      const row = a.querySelector('.row'), k = a.id.replace(/^sc-/, '');
      if (row && !row.querySelector('[data-esp-saga]')) row.insertAdjacentHTML('afterbegin', `<button type="button" class="esp-saga-btn" data-esp-saga="${esc(k)}">📖 ${REG === 'hr' ? 'Leggi la storia' : 'Leggi la saga'}</button>`);
    });
    const inf = document.getElementById('v-info'), tema = inf && inf.querySelector('.seg.tema:not(.esp-sf)');
    if (tema && !inf.querySelector('.esp-sf')) {
      const v = lsG('sfondo2', 'semplice'), after = tema.nextElementSibling && tema.nextElementSibling.tagName === 'P' ? tema.nextElementSibling : tema;
      after.insertAdjacentHTML('afterend', `<h3 style="margin:18px 0 0">Sfondo</h3><div class="seg tema esp-sf" role="group" aria-label="Sfondo delle pagine">${BGS.map(([k, n]) => `<button type="button" data-esp-bg="${k}" aria-pressed="${k === v}">${n}</button>`).join('')}</div><p class="small mute" style="margin:4px 0 0">Disegno cambia da una sezione all'altra · Aurora: il cielo di notte con l'aurora boreale (sempre scuro) · Diario: carta con schizzi e rune.</p>`);
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-esp-book],[data-esp-saga],[data-esp-bg]'); if (!b) return;
    if (b.dataset.espBg) { lsS('sfondo2', b.dataset.espBg); applyBg(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    openBook(b.dataset.espSaga || null, b);
  });
  const mo = new MutationObserver(() => { mo.disconnect(); try { injectAll(); } finally { watch(); } });
  const watch = () => ['v-programma', 'v-scopri', 'v-info'].forEach(id => { const e2 = document.getElementById(id); e2 && mo.observe(e2, { childList: true }); });
  injectAll(); watch();
  window.__esp = { musOn, musPlay, musPause, sfx, MUS, applyBg, openBook, exitBook, openCover, closeCover, go, step, carve, chapters, resetType, ph: () => HS, page: () => cur, beginTurn, setAngle, endTurn };   // per le prove
})();
