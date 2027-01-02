// Dalle sei risposte ai viaggi pronti del catalogo, senza AI. Solo calcoli: niente pagina, niente rete.
// I numeri stanno in catalogo/regole.json ("matching"), le regole sono spiegate in catalogo/FORMATO.md.
(function (root) {
  const Costi = typeof module === 'object' ? require('./costi.js') : root.Costi;
  // Tre pezzi di italiano e di calendario che servono già alla prima pagina, quando componi.js e voli.js non sono ancora arrivati (crea.js)
  const piu = (s, n) => new Date(Date.parse(s + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
  // Preparare un formato di data costa più che usarlo: ognuno si prepara una volta sola
  const formati = {}, data = (s, o = { day: 'numeric', month: 'long' }) => isNaN(Date.parse(s + 'T00:00Z')) ? 'Invalid Date' : (formati[JSON.stringify(o)] ||= new Intl.DateTimeFormat('it-IT', { ...o, timeZone: 'UTC' })).format(new Date(s + 'T00:00Z'));
  // "il 12 giugno", ma "l'8 giugno" e "dall'11 giugno"
  const con = (prep, s, o) => { const t = data(s, o).replace(/^1 /, '1° '); return /^(8|11)\b/.test(t) ? { il: 'l\'', al: 'all\'', dal: 'dall\'' }[prep] + t : prep + ' ' + t; };
  const elenco = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L.join('');   // i nomi possono avere una virgola dentro
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  // "a giugno", ma "ad agosto" e "ad aprile"
  const aMese = m => (MESI[m - 1][0] === 'a' ? 'ad ' : 'a ') + MESI[m - 1];
  // "a Berat", ma "ad Alajuela" e "ad Ålesund"
  const prepA = s => /^[aàáâåä]/i.test(s) ? 'ad' : 'a';
  // Le città da cui si può partire: quelle con un aeroporto da cui di solito si vola, da nord a sud
  // Altri nomi con cui si cerca una meta, oltre al suo nome, al Paese e alle città dove si dorme: posti famosi dove i viaggi si fermano davvero, e modi diversi di scrivere («Oporto=Porto»). «=*» è un nome che vale per tutti i viaggi della meta.
  // Li usano «Raccontaci», che dice «c'è!», e la ricerca fra le mete. Un posto che si vede solo da lontano qui non va: prova-racconto.js controlla che stia nel catalogo
  const ALTRI_NOMI = {
    islanda: 'Jökulsárlón|Landmannalaugar|Geysir=Strokkur', 'norvegia-occidentale': 'Fiordi norvegesi=*|Geirangerfjord|Preikestolen', 'norvegia-nord': 'Lofoten', 'croazia': 'Plitvice|Krka', slovenia: 'Bled|Postumia|Vintgar',
    baltici: 'Baltici=*|Repubbliche baltiche=*|Trakai', 'tatra-cracovia': 'Wieliczka|Monti Tatra=*|Tatra=*', transilvania: 'Castello di Bran|Castello di Dracula=Castello di Bran|Peleș', 'albania-sud': 'Himara=Himarë|Butrinto',
    creta: 'La Canea=Chania|Candia=Heraklion|Cnosso|Matala', 'turchia-licia': 'Kaş|Ölüdeniz|Kekova|Olympos', georgia: 'Caucaso=*|Vardzia', portogallo: 'Oporto=Porto|Sintra=Quinta da Regaleira', azzorre: 'Sete Cidades|São Miguel=Ponta Delgada|São Miguel=Furnas', 'canarie-tenerife-gomera': 'Teide|Masca|Anaga',
    'marocco-sud': 'Aït Benhaddou|Ait Ben Haddou=Aït Benhaddou|Erg Chebbi|Sahara=Erg Chebbi|Dadès|Todra', 'egitto-nilo': 'Karnak|Valle dei Re|Edfu', kirghizistan: 'Kyrgyzstan=*|Kirghisistan=*|Issyk-Kul|Via della Seta|Ala Archa', nepal: 'Kathmandu=*|Katmandu=*|Himalaya=*',
    'sri-lanka': 'Ceylon=*', thailandia: 'Krabi=Railay|Railay', 'vietnam-nord': 'Ninh Binh|Trang An|Lan Ha', 'giappone-kansai': 'Arashiyama|Fushimi Inari|Kumano', 'messico-yucatan': 'Chichén Itzá', 'costa-rica': 'Arenal|Corcovado', 'nuova-zelanda-sud': 'Milford Sound|Mount Cook=Aoraki|Monte Cook=Aoraki', 'cile-laghi': 'Osorno'
  };
  const altriNomi = id => (ALTRI_NOMI[id] || '').split('|').filter(Boolean).map(x => x.split('=')[0]);
  const CITTA = { torino: 'Torino', milano: 'Milano', bergamo: 'Bergamo', venezia: 'Venezia', verona: 'Verona', bologna: 'Bologna', firenze: 'Firenze', pisa: 'Pisa', roma: 'Roma', napoli: 'Napoli', bari: 'Bari', brindisi: 'Brindisi', 'lamezia-terme': 'Lamezia Terme', olbia: 'Olbia', cagliari: 'Cagliari', palermo: 'Palermo', catania: 'Catania' };
  // I codici per cercare i voli (partner.js). Milano e Roma hanno quello della città: quali aeroporti comprende non è provato, quindi si invita a guardare (PIU_AEROPORTI)
  const CODICI = { torino: 'TRN', milano: 'MIL', bergamo: 'BGY', venezia: 'VCE', verona: 'VRN', bologna: 'BLQ', firenze: 'FLR', pisa: 'PSA', roma: 'ROM', napoli: 'NAP', bari: 'BRI', brindisi: 'BDS', 'lamezia-terme': 'SUF', olbia: 'OLB', cagliari: 'CAG', palermo: 'PMO', catania: 'CTA' };
  const PIU_AEROPORTI = ['milano', 'roma'];
  const fascia = (v, [a, b], sopra) => sopra ? (v < a ? 0 : v < b ? 1 : 2) : (v <= a ? 0 : v <= b ? 1 : 2);
  const fasciaBudget = (eur, R) => eur == null ? null : fascia(eur, R.budget_day_eur);          // 0 basso, 1 medio, 2 alto
  const fasciaClima = (tmax, R) => fascia(tmax, R.tmax_c, true);                                // 0 freddo, 1 mite, 2 caldo

  // Il programma di un giorno con le sole tappe che vanno bene a tiene(). Tolta una tappa, le corse che portavano solo lì non servono più: via tutto il giro che torna da dove è partito, anche se il ritorno è un'altra corsa.
  // Un giro che il catalogo scrive senza visite resta
  function tieni(L, tiene) {
    const capi = x => x.back ? [x.l.to, x.l.from] : [x.l.from, x.l.to], a = []; let tolta = 0;   // tolta: quante cose c'erano prima dell'ultima tappa tolta
    for (const x of L) {
      if (x.b && !tiene(x)) { tolta = a.length; continue; }
      const k = x.l ? a.findIndex((y, i) => i < tolta && y.l && capi(y)[0] === capi(x)[1] && a.slice(i).every(z => z.l)) : -1;
      if (k < 0) a.push(x); else a.length = tolta = k;
    }
    return a;
  }

  // "Treno da Tokyo a Kyoto"
  const MEZZI = { train: 'Treno', bus: 'Autobus', ferry: 'Traghetto', boat: 'Battello', flight: 'Volo', transfer: 'Trasferimento', cable_car: 'Funivia' };
  // Un posto dopo "da" e "a": "dal Tempio Bianco", "alla gola di Saklıkent", "dal molo di Sierpe", senza la spiegazione dopo la virgola. Il nome di un paese resta com'è (a La Orotava)
  const ARTICOLI = [['il ', 'l '], ['lo ', 'llo '], ['la ', 'lla '], ['i ', 'i '], ['gli ', 'gli '], ['le ', 'lle '], ['l\'', 'll\'']];
  const SENZA = [[/^(molo|belvedere|porto) /i, 'l '], [/^(stazione|fermata|teleferica) /i, 'lla '], [/^inizio /i, 'll\''], [/^Parador /, 'l '], [/^Valle /, 'lla ']];
  function conPrep(D, id, prep) {
    const tutto = D.places[id], piano = n => `${prep === 'a' ? prepA(n) : prep} ${n}`; if (D.bases?.[id] || /^[A-Z]{3}$/.test(id)) return piano(tutto);
    const n = tutto.split(', ')[0], a = ARTICOLI.find(([x]) => n.toLowerCase().startsWith(x) && (x === 'il ' || /^[a-zà-ù]/.test(n.slice(x.length)))), s = !a && SENZA.find(([r]) => r.test(n));
    return a ? prep + a[1] + n.slice(a[0].length) : s ? prep + s[1] + (s[0].flags ? n[0].toLowerCase() + n.slice(1) : n) : piano(n);
  }
  const nomePassaggio = (D, { l, back }) => { const [a, z] = back ? [l.to, l.from] : [l.from, l.to], uguali = D.places[a] === D.places[z], volo = x => /^[A-Z]{3}$/.test(x);
    // L'aeroporto spesso si chiama come la città: "da Rovaniemi a Rovaniemi" non dice niente
    return `${MEZZI[l.by]} ${uguali && volo(a) ? 'dall\'aeroporto' : conPrep(D, a, 'da')} ${uguali && volo(z) ? 'all\'aeroporto' : conPrep(D, z, 'a')}`; };

  // Andata e ritorno si dicono una volta sola: "Treno da Bergen a Stazione di Myrdal e ritorno". nomi: quelli da scrivere, passaggi: le corse da cui vengono
  const conRitorno = (D, passaggi, nomi) => {
    const torna = new Map(passaggi.map(x => [nomePassaggio(D, x), nomePassaggio(D, { l: x.l, back: !x.back })])), L = [...new Set(nomi)];
    return L.flatMap((n, i) => { const j = L.indexOf(torna.get(n)); return j < 0 || j === i ? [n] : j > i ? [n + ' e ritorno'] : []; });
  };

  // Come si conosce un luogo: lo ha visitato Daniele, o viene solo dalle fonti. Nel sommario c'è "visited", nel catalogo intero "level"
  const LIVELLI = { visited: 'Visitato da Daniele', researched: 'Da fonti controllate' };
  const visitato = b => !!b.visited || b.level === 'visited';
  function conosciuti(bb) {
    const L = [...new Set(bb)], n = L.filter(visitato).length;
    if (!n) return 'Daniele non ha ancora visitato questi luoghi: vengono da fonti controllate.';
    return `Luoghi visitati da Daniele: ${n} su ${L.length}.${n < L.length ? ' Gli altri vengono da fonti controllate.' : ''}`;
  }

  // La foto di ogni giorno, sulla pagina del viaggio e nel programma: quella del posto che il titolo nomina, se no della prima tappa, e una facoltativa per ultima. Mai la stessa due volte: senza foto resta il numero, o il disegno.
  // giorni: [{ t: il titolo, L: [{ k: la foto, n: il nome, opt: facoltativa }] }]. Le parole si confrontano dall'inizio: "Geiranger" trova "Geirangerfjord", "giardini" trova "Giardino"
  const VUOTE = new Set('della dello delle degli dalla dallo dalle dagli nella nello nelle negli sulla sullo sulle sugli alla alle allo agli verso fino dopo lungo tutto senza prima ancora'.split(' '));
  const radici = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^\p{L}]+/u).filter(w => w.length > 3 && !VUOTE.has(w)).map(w => w.slice(0, 5));
  function figure(giorni) {
    const viste = new Set();
    return giorni.map(({ t, L }) => {
      const R = radici(t), posto = s => radici(s.n).some(w => R.includes(w)) ? 0 : s.opt ? 2 : 1;
      const k = L.filter(s => s.k && !viste.has(s.k)).sort((a, b) => posto(a) - posto(b))[0]?.k;
      viste.add(k); return k;
    });
  }

  // Lo stesso viaggio da un altro aeroporto, o al contrario (variants in FORMATO.md): il percorso intero con i giorni nuovi, che poi vale come tutti gli altri.
  // Serve il catalogo intero (completa). Il testo è quello della variante, perché quello del percorso racconta l'altra direzione. id vuoto = il percorso com'è scritto
  function variante(route, D, id) {
    if (!id) return route;
    const v = (route.variants || []).find(x => x.id === id);
    if (!v) throw new Error('variante non trovata: ' + id);
    const nome = c => D.dest.airports.find(x => x.code === c).name, fine = route.airport_out || route.airport, [a, z] = v.replace;
    const airport = v.airport || route.airport, airport_out = v.airport_out || fine, da = nome(airport), al = nome(airport_out);
    // "Da Bergen ad Ålesund" non va più bene se si arriva o si riparte altrove
    const vecchi = [[route.airport, airport], [fine, airport_out]].filter(([x, y]) => x !== y).map(([x]) => nome(x));
    const name = v.name || (!vecchi.some(n => route.name.includes(n)) ? route.name : da === al ? 'Anello da ' + da : `Da ${da} ${prepA(al)} ${al}`);
    return { ...route, name, text: v.text, airport, airport_out, months: v.months || route.months, days: [...route.days.slice(0, a - 1), ...v.days, ...route.days.slice(z)] };
  }

  // Una riga di un giorno del catalogo: un luogo { b } o un passaggio { l }, con la sua ora. cambio: l'ora che cambia in una data (at_before), [la data, l'ora prima, l'ora da quel giorno]; quale vale lo dice voli.js (nelGiorno), quando il giorno si sa
  const riga = (s, D) => ({ ...(s.link ? { l: D.links[s.link], at: s.at, back: !!s.back, new_car: !!s.new_car } : { b: D.blocks[s.block], at: s.at }), ...(s.at_before && { cambio: [...s.at_before, s.at] }) });

  // Le tappe del percorso per questo mese e questa fatica. null = il percorso non si può adattare.
  // comunque = il viaggio esiste già, e da allora il catalogo è cambiato: si apre lo stesso, senza le tappe chiuse in quel mese (tolteDopo) e con i giorni rimasti senza visite (vuoti). Che cosa non va lo dice componi.js
  function adatta(route, D, r, R, comunque) {
    const tolte = [];
    let fuori = 0;
    if (!comunque && route.days.some(d => d.stops.some(s => s.link && !D.links[s.link].months.includes(r.mese)))) return null;   // un traghetto o un treno fermo non si può togliere
    // programma = luoghi { b } e passaggi { l } in ordine; tappe = solo i luoghi
    const days = route.days.map(d => tieni(d.stops.map(s => riga(s, D)), ({ b }) => {
      const mese = b.months.includes(r.mese), facile = b.difficulty <= r.fatica;
      if (mese && (facile || comunque || (b.optional && b.alternative))) return true;
      tolte.push({ b, perche: mese ? 'fatica' : 'mese' });
      if (!b.optional) fuori++;
      return false;
    })).map((programma, i) => {
      const d = route.days[i], via = tolte.filter(t => d.stops.some(s => s.block === t.b.id)).map(t => t.b);
      // Il piano B parla delle tappe del giorno: se quella delicata è stata tolta non serve più
      return { ...d, programma, tappe: programma.filter(x => x.b), via, plan_b: !via.length || programma.some(x => (x.b || x.l).weather) ? d.plan_b : undefined };
    });
    const vuoti = days.map((d, i) => route.days[i].stops.some(s => s.block) && !d.tappe.length);
    if (!comunque && (fuori > R.removed_max || vuoti.includes(true) || tolte.some(t => !t.b.optional && t.b.photo === route.photo))) return null;
    const ferme = days.flatMap(d => d.tappe).filter(t => !t.b.optional).map(t => t.b.difficulty);
    // Se qualcosa cambia, la fatica è quella delle tappe rimaste; altrimenti quella del percorso
    const cambia = tolte.some(t => t.perche === 'fatica') || route.difficulty > r.fatica;
    const fatica = cambia ? Math.max(1, ...ferme) : route.difficulty;
    if (comunque) return { days, tolte, fatica, tolteDopo: tolte.filter(t => !t.b.optional).map(t => t.b), vuoti: vuoti.flatMap((x, i) => x ? [i] : []) };
    return fatica > r.fatica ? null : { days, tolte, fatica };
  }

  // Il clima della destinazione, o quello suo quando un percorso sta altrove: a Plitvice d'inverno non fa il caldo della costa
  const clima = (route, D) => route.climate || D.dest.climate;

  // Per quanti giorni qualcuno deve guidare un'auto a noleggio: 0 = mai. Li conta già il costo, giorno per giorno: un viaggio in treno con un giorno in auto dice 1
  const giorniAuto = x => x.cost ? x.cost.car_days : ['car', '4x4'].includes(x.vehicle) ? x.days.length : 0;

  // ——— i desideri: che cosa piace a chi parte ———
  // Non sono risposte: non tolgono e non aggiungono viaggi, cambiano solo quali vengono prima (proponi). Stanno in r.voglie, solo sul telefono: mai in un link, in un viaggio creato o nel database.
  // mare, natura, citta, cammini e guida hanno le chiavi di modifiche.js; gli altri, più precisi, sono solo qui. Le categorie no: qui ci sono tutte quelle che il catalogo usa per quel genere di luogo, e scambi.js (GUSTI) ne conosce meno
  const VOGLIE = { mare: 'Mare', natura: 'Natura', monti: 'Montagne e vulcani', acqua: 'Laghi e cascate', animali: 'Animali', barca: 'Gite in barca', citta: 'Città e storia', paesi: 'Paesini e mercati', antico: 'Templi e castelli', musei: 'Musei', terme: 'Terme', cammini: 'Camminate', guida: 'Guidare poco', alberghi: 'Pochi alberghi', volo: 'Volo corto', auto: 'Viaggi in auto', bambini: 'Con bambini' };
  const GENERI = Object.fromEntries(Object.entries({
    mare: 'mare spiaggia costa faro scogliera',
    natura: 'natura cascata lago vulcano panorama ghiacciaio canyon gola grotta geotermia montagna scogliera neve cenote oasi fiordo fiume sorgente passo deserto battello fauna dunajec strada aurora stelle cielo',
    citta: 'citta villaggio paese mercato kazimierz storia maya tempio templi rovine tombe castello kasbah palazzo museo musei arte sami chiesa abbazia mura legno miniera monumento',
    cammini: 'cammino trekking escursione',
    monti: 'montagna vulcano passo ghiacciaio', acqua: 'lago cascata', animali: 'animali fauna', barca: 'battello', paesi: 'villaggio paese mercato',
    antico: 'tempio templi maya rovine tombe castello kasbah palazzo mura', musei: 'museo musei', terme: 'terme'
  }).map(([k, s]) => [k, new Set(s.split(' '))]));
  // Le categorie che si sa già che non c'entrano con nessun desiderio. Una che non sta né qui né sopra la dice prova-voglie.js
  const NESSUNO = new Set('treno funivia giardino tradizione cinema passeggiate'.split(' '));
  // Un luogo ha una categoria sola: Phaselis è «storia», ma ha anche le rovine. Qui i luoghi che vanno bene per un desiderio anche se la categoria non lo dice, letti uno a uno nei testi del catalogo
  const ANCHE = Object.fromEntries(Object.entries({
    monti: 'al-llogara is-kirkjufell is-landmannalaugar no-loen-skylift no-trollveggen no-trollstigen no-aurlandsfjellet no-funivia-tromso es-alto-garajonay tr-babadag az-montagna cl-gita-vulcano np-nagarkot is-stokksnes is-kerlingarfjoll is-hvalnes no-floyen no-aksla no-naeroyfjord no-geirangerfjord no-austnesfjorden no-ersfjord no-haukland no-hamnoy no-aa no-husoy no-stegastein no-stegastein-bus no-svolvaer no-flamsbana ma-ameln ma-dades ma-todra si-lago-bohinj si-castello-bled az-sete-cidades az-lagoa-fogo az-criacao-velha az-madalena az-altopiano nz-matheson nz-milford-road es-masca es-masca-guagua th-doi-suthep vn-hang-mua cl-battello-peulla jp-garan pl-zattere-dunajec pl-szczawnica',
    acqua: 'is-cerchio-oro-bus no-brekkefossen fi-lago-inari pl-stary-smokovec gr-agios-nikolaos vn-hoan-kiem az-sete-cidades az-lagoa-fogo az-furnas-lago az-caldeiroes az-altopiano lk-ravana lk-kandy-lago tr-duden cl-gita-vulcano is-askja nz-milford-road nz-tasman np-stupa-pace',
    animali: 'no-balene-andenes cr-balene cr-carara cr-tartarughe cr-canali cr-corcovado cr-san-gerardo mx-celestun mx-rio-lagartos ma-souss-massa mx-gita-celestun nz-crociera-albatri',
    barca: 'hr-zrmanja is-husavik cr-balene cr-canali nz-milford-sound nz-balene nz-queenstown es-balene az-balene mx-bacalar mx-celestun mx-rio-lagartos mx-gita-celestun nz-crociera-albatri pl-zattere-dunajec tr-kekova eg-feluca cl-battello-peulla np-stupa-pace',
    paesi: 'nz-arrowtown tr-kas hr-rastoke es-santa-cruz ma-imlil th-mercato-chiang-mai eg-corniche-luxor eg-suk-assuan lk-moschea-rossa',
    antico: 'al-butrint ma-tombe-saadiane ma-taroudant cr-guayabo cr-orosi tr-porta-adriano tr-phaselis tr-olympos tr-tombe-fethiye tr-xanthos gr-koules gr-gortina gr-fortezza eg-elefantina lk-galle-mura vn-hoa-lu np-patan np-durbar-bhaktapur np-kali mx-campeche fi-suomenlinna',
    musei: 'fi-siida cr-museo-oro cl-frutillar-museo np-patan'
  }).map(([k, s]) => [k, new Set(s.split(' '))]));
  // Le cose che si nominano: chi scrive «balene» non vuole animali qualunque. n: il nome; c: le categorie; q: il nome della tappa; si: le tappe che le hanno anche se il nome non lo dice; no: quelle che ne portano solo il nome (un acquario, una leggenda, una spiaggia a forma di coda). Letti uno a uno nei testi del catalogo; un luogo nuovo entra da solo, dal nome o dalla categoria
  const COSE = Object.fromEntries(Object.entries({
    balene: ['Balene', '', /\bbalen[ae]\b|capodogl/i, '', 'cr-marino-ballena jp-kaiyukan'], delfini: ['Delfini', '', /delfin/i, 'cr-balene nz-akaroa az-balene'],
    pinguini: ['Pinguini', '', /pinguin/i], pulcinelle: ['Pulcinelle di mare', '', /pulcinell/i, 'is-latrabjarg is-londrangar'],
    tartarughe: ['Tartarughe', '', /tartarug/i, 'tr-cirali-spiaggia tr-patara-spiaggia'], elefanti: ['Elefanti', '', /\belefant[ei]\b/i, 'lk-yala', 'is-herjolfsdalur'], leopardi: ['Leopardi', '', /leopard/i, 'lk-wilpattu'],
    deserto: ['Deserto', 'deserto', /\bdeserto\b|\bsahara\b/i], stelle: ['Cielo stellato', 'stelle', /\bstelle\b/i, 'ma-erg-chebbi kg-yurta'], ghiacciai: ['Ghiacciai', 'ghiacciaio', /ghiacciai/i, 'is-svartifoss is-costa-sud-bus'],
    vulcani: ['Vulcani', 'vulcano', /\bvulcan[oi]\b/i], grotte: ['Grotte', 'grotta', /\bgrott[ae]\b/i, '', 'vn-ospedale'], canyon: ['Canyon e gole', 'canyon gola', /\bcanyon\b|\bgol[ae]\b/i, '', 'es-masca tr-kaputas'],
    cascate: ['Cascate', 'cascata', /\bcascat[ae]\b/i, 'is-cerchio-oro-bus'], castelli: ['Castelli', 'castello', /\bcastell[oi]\b/i, '', 'pl-wawel-cattedrale pl-grotta-drago'], yurte: ['Yurte', '', /\byurt[ae]\b/i], vigne: ['Vigne', '', /\bvign[ae]\b|\bcantine?\b/i, 'ge-sighnaghi']
  }).map(([k, [n, c, q, si = '', no = '']]) => [k, { n, c: new Set(c.split(' ').filter(Boolean)), q, si: new Set(si.split(' ')), no: new Set(no.split(' ')) }]));
  // Il desiderio largo da cui viene ognuna: detta quella, non si ripete
  for (const [l, s] of [['animali', 'balene delfini pinguini pulcinelle tartarughe elefanti leopardi'], ['acqua', 'cascate'], ['antico', 'castelli'], ['monti', 'vulcani ghiacciai']]) for (const k of s.split(' ')) COSE[k].largo = l;
  const haCosa = (b, k) => { const x = COSE[k]; return !x.no.has(b.id) && (x.c.has(b.category) || x.si.has(b.id) || x.q.test(b.name)); };
  const cose = r => Array.isArray(r.cose) ? Object.keys(COSE).filter(k => r.cose.includes(k)) : [];
  // Dove un viaggio ha una di queste cose, in quel mese: { ha, luoghi, facoltativa: solo in tappe facoltative }. Qui le facoltative contano, e si dice che lo sono: le balene quasi sempre sono un'uscita che si sceglie
  function cosa(o, k) { const L = [...new Set(o.days.flatMap(d => d.tappe.map(t => t.b)))].filter(b => haCosa(b, k)).sort((a, b) => !!a.optional - !!b.optional); return { ha: L.length > 0, luoghi: L, facoltativa: L.length > 0 && L.every(b => b.optional) }; }
  const DOLCE = new Set(['mx-bacalar']);   // nel catalogo la categoria è mare, ma è una laguna d'acqua dolce: il mare non si promette
  // Una camminata è almeno 4 km, o 2 ore se i km non si sanno. In miniera si cammina, ma non è quello che si cerca
  const lunga = w => !!w && (w.km == null ? w.hours >= 2 : w.km >= 4);
  const piace = (b, k) => k === 'mare' && DOLCE.has(b.id) ? false : GENERI[k].has(b.category) || !!ANCHE[k]?.has(b.id) || k === 'cammini' && b.category !== 'miniera' && lunga(b.walk);
  // Le tappe dove si dorme, in ordine: [[letto, notti]]. Il sommario le ha già contate (build.ps1)
  const letti = route => route.beds || route.days.reduce((L, d) => { if (d.base) L.at(-1)?.[0] === d.base ? L.at(-1)[1]++ : L.push([d.base, 1]); return L; }, []);
  // Quello che un viaggio dà di un desiderio, con le tappe che restano in quel mese e con quella fatica. Le facoltative non contano: non si promette quello che forse non si fa.
  // { ha, giorni, luoghi } o, per la guida, { ha, ore }: ore al volante al giorno, in media. Fino a un'ora e mezza è poco. Per gli alberghi { ha, cambi }: pochi è uno solo, o almeno tre notti per letto in media. Per il volo { ha, ore }: corto è fino a tre ore da Roma (oreVolo). Per l'auto { ha, giorni }: almeno metà dei giorni
  function voglia(o, k) {
    if (k === 'guida') { const ore = giorniAuto(o.route) ? o.route.cost?.min == null ? null : o.route.cost.min / 60 / o.route.days.length : 0; return { ha: ore != null && ore <= 1.5, ore }; }
    if (k === 'alberghi') { const L = letti(o.route), notti = L.reduce((s, x) => s + x[1], 0); return { ha: L.length > 0 && (L.length < 3 || notti >= 3 * L.length), cambi: Math.max(0, L.length - 1), media: L.length ? notti / L.length : 0 }; }
    // Con i bambini: quello che pesa di più e che il catalogo sa. Si guida poco, si cambia letto poco, si cammina poco, non si vola per mezza giornata. Non dice che un posto sia adatto a loro
    if (k === 'bambini') { const g = voglia(o, 'guida'), l = voglia(o, 'alberghi'), fatica = o.fatica ?? o.route.difficulty, pochi = l.ha || l.cambi <= 2, volo = oreVolo(o.D); return { ha: g.ha && pochi && fatica <= 2 && volo < 6, ore: g.ore, cambi: l.cambi, media: l.media, fatica, poca: g.ha, pochi, volo }; }
    if (k === 'volo') { const ore = oreVolo(o.D); return { ha: ore > 0 && ore <= 3, ore }; }
    if (k === 'auto') { const giorni = giorniAuto(o.route); return { ha: giorni * 2 >= o.route.days.length, giorni }; }
    const L = o.days.map(d => d.tappe.map(t => t.b).filter(b => !b.optional && piace(b, k))), giorni = L.filter(x => x.length).length;
    return { ha: giorni > 0, giorni, luoghi: [...new Set(L.flat())] };
  }
  // Da 0 a 1. Averne conta quasi la metà, il resto è quanto: il massimo è in sei giorni su dieci. Con più desideri conta anche il meno servito, così non vince chi ne ha uno solo
  const pocaGuida = x => Math.max(0, 1 - (x.ore ?? 3) / 3), pochiLetti = (x, ha) => ha && !x.cambi ? 1 : Math.max(ha ? .6 : 0, Math.min(.9, (x.media - 1) / 3));
  function quantoPiace(o, V) {
    const L = V.map(k => { const x = voglia(o, k); return k === 'guida' ? pocaGuida(x) : k === 'alberghi' ? pochiLetti(x, x.ha) : k === 'bambini' ? (x.ha ? .5 : 0) + (pocaGuida(x) + pochiLetti(x, x.pochi) + Math.max(0, Math.min(1, (4 - x.fatica) / 2))) / 6 * (x.volo >= 6 ? .6 : 1) : k === 'volo' ? x.ore ? Math.max(0, Math.min(1, (5 - x.ore) / 2)) : 0 : k === 'auto' ? Math.min(1, x.giorni / o.route.days.length / .8) : x.ha ? .4 + .6 * Math.min(1, x.giorni / o.days.length / .6) : 0; });
    return (L.reduce((s, x) => s + x, 0) / L.length + Math.min(...L)) / 2;
  }
  // Chi ha chiesto solo viaggi senza auto non può volere anche l'auto: vale l'interruttore
  const voglie = r => Array.isArray(r.voglie) ? Object.keys(VOGLIE).filter(k => r.voglie.includes(k) && !(k === 'auto' && r.senza)) : [];
  // Le risposte vengono prima dei desideri: un viaggio passa davanti a un altro solo se il budget e i giorni li rispetta almeno quanto lui. Mese e "senza auto" li rispettano già tutti (valuta)
  const nonPeggio = (o, p) => ['dBudget', 'scarto'].every(k => { const male = x => x[k] == null ? 1 : k === 'scarto' ? Math.abs(x[k]) : Math.max(0, x[k]); return male(o) <= male(p); });

  // r = { mese 1-12 (0 = flessibile, solo per flessibile() e proponi()), giorni, budget 0-2, clima 0-2, selvaggio 1-5, fatica 1-5 }
  // e senza: true, se si vogliono solo viaggi in cui non serve guidare. Non è una delle sei risposte: serve a scegliere, e nel viaggio creato non c'è
  // scelta: la variante l'ha voluta chi viaggia, quindi durata e punti non la escludono (la durata diversa si dice)
  // Quanto è lontano un posto: da Roma al letto più vicino, in linea d'aria. Viene dalle coordinate del catalogo, così una meta nuova va da sola nel suo gruppo
  const chilometri = new WeakMap();
  // Nel catalogo intero ci sono anche letti che nessun viaggio usa: valgono quelli usati, arrotondati come nel sommario (build.ps1)
  const dormiti = D => [...new Set((D.routes || []).filter(x => !x.retired).flatMap(x => x.days || []).map(d => d.base))].map(b => D.bases?.[b]?.ll).filter(Boolean).map(L => L.map(n => Math.round(n * 1000) / 1000));
  function km(D) {
    if (!chilometri.has(D)) { const g = Math.PI / 180, L = D.sleep ? Object.values(D.sleep).map(x => [x[1], x[2]]) : dormiti(D); chilometri.set(D, L.length ? Math.min(...L.map(([a, b]) => 12742 * Math.asin(Math.sqrt(Math.sin((a - 41.9) * g / 2) ** 2 + Math.cos(a * g) * Math.cos(41.9 * g) * Math.sin((b - 12.5) * g / 2) ** 2)))) : 0); }
    return chilometri.get(D);
  }
  // Le ore di volo, almeno: in linea d'aria, a 850 km all'ora, più mezz'ora per salire e scendere. Gli scali non si sanno
  const oreVolo = D => km(D) ? Math.round(km(D) / 85 + 5) / 10 : 0;
  // Dieci ore di aereo per quattro giorni sono tante, per due settimane no. Conta solo per l'ordine: un viaggio lontano non sparisce. Chi ha nominato quel posto lo sa già, e a chi ha un desiderio (gli animali, le terme) questi punti tornano, per quanto il viaggio ce l'ha (volo)
  const troppoVolo = (route, D, r) => r.detti?.includes?.(D.id) ? 0 : Math.min(25, Math.max(0, oreVolo(D) - 5) * Math.max(0, 9 - route.days.length));
  // Chi vuole caldo è più contento con 23 gradi che con 17, anche se sono "miti" tutti e due: oltre i 3 gradi di distanza ogni grado conta. Anche questo solo per l'ordine
  const lontanoDalClima = (t, clima, R) => { const [a, b] = R.tmax_c, g = clima === 2 ? b - t : clima === 0 ? t - a : Math.max(a - t, t - b); return Math.min(12, Math.max(0, g - 3) * 1.5); };
  function valuta(route, D, r, R, scelta) {
    if (!route.months.includes(r.mese) || r.senza && giorniAuto(route)) return null;
    const scarto = route.days.length - r.giorni;
    if (!scelta && Math.abs(scarto) > R.days_shift) return null;
    const volo = troppoVolo(route, D, r), { tmax_c, tmin_c } = clima(route, D), tmax = tmax_c[r.mese - 1], tmin = tmin_c[r.mese - 1];
    const dClima = Math.abs(fasciaClima(tmax, R) - r.clima);
    if (dClima === 2) return null;
    const a = adatta(route, D, r, R);
    if (!a) return null;
    // Il costo per il mese scelto e per costs.people persone: quante sono davvero si chiede dopo, nell'anteprima. Senza le parti vale il numero scritto nel percorso
    const tappe = a.days.flatMap(d => d.tappe), passaggi = a.days.flatMap(d => d.programma).filter(x => x.l), eur = L => L.reduce((s, x) => s + ((x.b || x.l).cost_eur || 0), 0);
    const spese = eur(tappe) + eur(passaggi), costo = Costi.calcola(route, D, { mese: r.mese, persone: R.costs?.people, biglietti: spese }, R.costs);
    const alGiorno = costo ? costo.giorno : route.budget_day_eur;
    // Se qualcosa resta fuori dal conto perché manca il prezzo, il costo vero è più alto di quello calcolato: vale quello esatto, e chi arriva proprio al limite è già oltre. Sullo schermo resta il numero arrotondato.
    const fuori = costo && a.days.some(d => d.programma.some(x => (x.b || x.l).cost_eur == null));
    const fb = fuori ? fascia(costo.esatto, R.budget_day_eur, true) : fasciaBudget(alGiorno, R), dBudget = fb == null ? null : fb - r.budget;
    // Pochi euro oltre il limite (un arrotondamento) contano per l'ordine e si dicono, ma da soli non tolgono un viaggio: 85 euro con un budget fino a 80 è meglio di nessuna risposta
    const largo = fb == null ? null : Math.min(fb, fasciaBudget(alGiorno - (costo ? R.costs.round : 0), R)) - r.budget;
    if (dBudget === 2) return null;
    const P = R.points;
    const quanto = d => P.budget * (d == null ? .25 : d > 0 ? .3 : d < 0 ? .8 : 1);
    const punti = P.climate * (dClima ? .4 : 1)
      + quanto(dBudget)
      + P.wild * (1 - Math.abs(route.wild - r.selvaggio) / 4)
      + P.effort * (1 - (r.fatica - a.fatica) * .2)
      + P.days * (scarto ? .5 : 1);
    // Un costo che non si sa ancora vale un po' meno di uno vero appena oltre il budget. Conta per l'ordine: da solo non toglie un viaggio
    if (!scelta && punti + (dBudget == null ? P.budget * .25 : Math.max(0, quanto(largo) - quanto(dBudget))) < R.points_min) return null;
    return {
      id: route.id, route, D, mese: r.mese, volo, pieni: punti, punti: punti - volo - lontanoDalClima(tmax, r.clima, R), scarto, tmax, tmin, dClima, clima: fasciaClima(tmax, R), moltoCaldo: tmax >= R.very_hot_c, dBudget, alGiorno, costo, spese, ...a,
      facoltative: tappe.filter(t => t.b.optional).map(t => t.b),
      oltre: a.days.filter(d => d.over_limit).length,
      ingressi: eur(tappe.filter(t => !t.b.optional)),
      passaggi, biglietti: eur(passaggi),
      passaggiSenzaPrezzo: passaggi.filter(x => x.l.cost_eur == null),
      senzaPrezzo: tappe.filter(t => t.b.cost_eur == null).map(t => t.b)
    };
  }

  // Chi è flessibile sul mese: si provano tutti e si tiene il migliore. A parità, quello che toglie meno tappe, poi il primo che arriva da oggi (dal = mese di oggi).
  // mesi: tutti quelli in cui il viaggio va bene, in ordine di calendario
  function flessibile(route, D, r, R, dal = 1) {
    const tutti = route.months.map(mese => valuta(route, D, { ...r, mese }, R)).filter(Boolean), attesa = o => (o.mese - dal + 12) % 12;
    if (!tutti.length) return null;
    let [o] = [...tutti].sort((a, b) => b.punti - a.punti || a.tolte.length - b.tolte.length || attesa(a) - attesa(b));
    // Con un desiderio può essere migliore un altro mese: d'inverno una spiaggia può essere chiusa. Mai uno in cui costa di più
    const V = voglie(r); if (V.length) { const W = R.points.wish, primo = o, vale = x => x.punti + (W + x.volo) * quantoPiace(x, V); o = tutti.filter(x => nonPeggio(x, primo)).reduce((a, b) => vale(b) > vale(a) ? b : a, primo); }
    return { ...o, mesi: tutti.map(x => x.mese).sort((a, b) => a - b) };
  }

  // Chi racconta il viaggio a parole può lasciare aperte queste due risposte: le prime proposte si vedono lo stesso.
  // r.libere = { fatica: [1, 2], selvaggio: [] }: le risposte aperte, ognuna con quelle che la frase fa pensare (nessuna = una vale l'altra). In r c'è comunque un numero, che da solo non decide niente
  const LIBERE = ['selvaggio', 'fatica'], GRADI = [1, 2, 3, 4, 5], IMPROBABILE = .15;
  const libere = r => LIBERE.filter(k => Array.isArray(r.libere?.[k]));
  // Le stesse risposte senza quelle aperte, o senza una (k): da lì in poi vale il numero
  const chiudi = (r, k) => { const { libere: L, ...x } = r, resto = Object.fromEntries(libere(r).filter(y => k && y !== k).map(y => [y, L[y]])); return Object.keys(resto).length ? { ...x, libere: resto } : x; };
  // Un viaggio solo, con il mese scelto o il migliore. Alle risposte aperte si dà quella che gli va meglio fra le probabili, poi fra tutte: o.r le dice. A parità, quella che toglie meno tappe
  function uno(route, D, r, R, dal) {
    const q = chiudi(r), una = x => x.mese ? valuta(route, D, x, R) : flessibile(route, D, x, R, dal), L = libere(r); if (!L.length) return una(q);
    if (L.includes('selvaggio')) q.selvaggio = route.wild;
    const prova = F => F.map(fatica => { const o = una({ ...q, fatica }); return o && { ...o, r: { selvaggio: q.selvaggio, fatica } }; }).filter(Boolean).reduce((a, b) => !a || b.punti > a.punti || b.punti === a.punti && b.tolte.length < a.tolte.length ? b : a, null);
    return !L.includes('fatica') ? prova([q.fatica]) : prova(r.libere.fatica) || prova(GRADI);
  }
  // Le proposte con risposte ancora aperte: si provano tutte, e vengono prima i viaggi che escono più spesso
  function probabili(cat, r, dal) {
    const L = libere(r), q = chiudi(r), conta = new Map(), pesa = (k, v) => !r.libere[k].length || r.libere[k].includes(v) ? 1 : IMPROBABILE;
    for (const x of L.reduce((C, k) => C.flatMap(c => GRADI.map(v => ({ ...c, [k]: v }))), [{}])) {
      const peso = L.reduce((s, k) => s * pesa(k, x[k]), 1); for (const o of scegli(cat, { ...q, ...x }, dal)) conta.set(o.id, { o, n: (conta.get(o.id)?.n || 0) + peso });
    }
    const P = [...conta.values()].sort((a, b) => b.n - a.n || b.o.punti - a.o.punti).slice(0, cat.regole.matching.options_max).map(({ o }) => uno(o.route, o.D, r, cat.regole.matching, dal)).filter(Boolean);
    const V = voglie(r), W = cat.regole.matching.points.wish; return V.length ? inOrdine(P.map(o => ({ ...o, voto: o.punti + (W + o.volo) * quantoPiace(o, V) })), V, q, cat.regole.matching) : P;
  }

  // Con i desideri le stesse proposte si mettono in fila: chi chiede il mare vede per primo un viaggio con il mare, anche di un giorno più corto. Budget e clima no: quelli li ha scelti lui, e chi li rispetta meno del primo resta dietro.
  // Prima, una volta su quattro la prima proposta non aveva il desiderio e un'altra della stessa pagina sì (quasi una su due con risposte ancora aperte)
  // Pochi euro o pochi gradi oltre la risposta tolgono punti e sulla scheda si leggono, ma non mandano in fondo: 85 euro con un limite di 80, o 27 gradi con un clima mite fino a 26, sono meno dell'errore di una stima
  const POCHI_GRADI = 3;
  function inOrdine(P, V, r, R) {
    if (P.length < 2) return P;
    const [freddo, afa] = R.tmax_c, gradi = o => r.clima === 0 ? o.tmax - freddo : r.clima === 2 ? afa - o.tmax : Math.max(freddo - o.tmax, o.tmax - afa);
    const oltre = o => o.dBudget == null ? 1 : Math.max(0, fasciaBudget(o.alGiorno - (o.costo ? R.costs.round : 0), R) - r.budget), caldo = o => o.dClima && gradi(o) > POCHI_GRADI ? 1 : 0, dietro = o => oltre(o) > oltre(P[0]) || caldo(o) > caldo(P[0]);
    const vale = new Map(P.map(o => [o, (o.voto ?? o.punti) + 10 * V.filter(k => voglia(o, k).ha).length / V.length]));
    return [...P].sort((a, b) => dietro(a) - dietro(b) || vale.get(b) - vale.get(a));
  }

  // Quanti punti (su 100) perde un viaggio nello stesso posto di uno già proposto, e quanti in più se i luoghi sono tutti gli stessi.
  // Con cinque proposte e 5 punti erano cinque mete diverse il 62% delle volte, con 25 il 90%: di più non serve, e in media i viaggi valgono un punto in meno
  const UGUALI = { paese: 25, luoghi: 10 };
  // Che cosa dice il catalogo dei bambini, luogo per luogo: L = [{ id, n, avv: l'avviso, altro: [testo, prezzo] }]. Si citano le sue frasi, senza aggiungere giudizi. { attenti: [[nome, frase, posto in L]], bene }
  const PICCINI = /(^|[^a-zà-ù])(bambin|passeggin|sotto i \d+ anni|sotto i \d+ cm)/i, NON_PICCINI = /bambini dei paesi/i, parlaDiLoro = s => PICCINI.test(s.replace(/aspetta un bambino/g, '')) && !NON_PICCINI.test(s);
  function diBambini(L) {
    const visti = new Set(), soli = L.map((x, i) => ({ ...x, i })).filter(x => !visti.has(x.id ?? x.n) && visti.add(x.id ?? x.n));
    const di = (x, t) => { const f = String(t || '').replace(/([.;]) (?=\S)/g, '$1\n').split('\n').filter(parlaDiLoro).map(s => s.replace(/[;.]$/, '')).join('. '); return f ? [[x.n, f[0].toUpperCase() + f.slice(1) + '.', x.i]] : []; };
    return { attenti: soli.flatMap(x => di(x, x.avv)), bene: [0, 1].flatMap(k => soli.flatMap(x => di(x, x.altro?.[k]))) };
  }
  // Chi nomina un posto («8 giorni alle Canarie») lo vede per primo, se un suo viaggio va bene con le risposte: gli altri restano sotto. In r.chiesti i posti voluti davvero, non i paragoni (racconto.js)
  function proponi(cat, r, dal) {
    const P = conCose(cat, r, dal), C = Array.isArray(r.chiesti) ? cat.destinazioni.filter(D => r.chiesti.includes(D.id)) : []; if (!C.length) return P;
    const suoi = C.map(D => (K => K.length ? conCose({ ...cat, destinazioni: [D] }, r, dal)[0] : P.find(o => o.D === D) || scegli({ ...cat, destinazioni: [D] }, r, dal)[0])(cose(r))).filter(Boolean).sort((a, b) => (b.voto ?? b.punti) - (a.voto ?? a.punti));
    return [...suoi, ...P.filter(o => !suoi.includes(o))].slice(0, Math.max(P.length, cat.regole.matching.options_max));
  }
  // Con r.cose vengono prima i viaggi che ci passano davvero, fra quelli adatti alle risposte: chi ne ha di più davanti. Un viaggio lontano passa davanti solo se le ha tutte: «deserto e stelle» non porta in Nuova Zelanda per le sole stelle. Nessuno ce l'ha: le proposte di sempre, e la pagina dice dov'è (crea.js)
  const solo = (cat, K) => ({ ...cat, destinazioni: cat.destinazioni.map(D => ({ D, L: D.routes.filter(x => x.days.some(d => (d.stops || []).some(s => { const b = D.blocks[s.block]; return b && K.some(k => haCosa(b, k)); }))) })).filter(y => y.L.length).map(({ D, L }) => L.length === D.routes.length ? D : { ...D, routes: L }) });
  function conCose(cat, r, dal) {
    const K = cose(r), P = scegli(cat, r, dal); if (!K.length) return P;
    const quante = o => K.filter(k => cosa(o, k).ha).length, suoi = scegli(solo(cat, K), r, dal).filter(o => quante(o) === K.length || quante(o) && oreVolo(o.D) < 6).sort((a, b) => quante(b) - quante(a)).map(o => ({ ...o, D: cat.destinazioni.find(D => D.id === o.D.id) }));
    return [...suoi, ...P.filter(o => !suoi.some(y => y.id === o.id))].slice(0, Math.max(P.length, suoi.length));
  }
  function scegli(cat, r, dal) {
    if (libere(r).length) return probabili(cat, r, dal);
    const R = cat.regole.matching;
    const L = cat.destinazioni.flatMap(D => D.routes.map(x => r.mese ? valuta(x, D, r, R) : flessibile(x, D, r, R, dal))).filter(Boolean).sort((a, b) => b.punti - a.punti);
    // Il primo è sempre quello con più punti. Gli altri si scelgono anche perché siano diversi: chi sta nello stesso posto di uno già scelto parte più indietro, di più se passa dagli stessi luoghi
    const luoghi = new Map(L.map(o => [o, new Set(o.days.flatMap(d => d.tappe.map(t => t.b.id)))])), scelti = [];
    const comuni = (a, b) => { const [x, y] = [luoghi.get(a), luoghi.get(b)], n = Math.min(x.size, y.size); return n ? [...x].filter(k => y.has(k)).length / n : 0; };
    const vale = o => o.punti - Math.max(0, ...scelti.map(s => s.D === o.D ? UGUALI.paese + UGUALI.luoghi * comuni(s, o) : 0));
    const tutti = [...L]; while (L.length && scelti.length < R.options_max) scelti.push(...L.splice(L.reduce((m, o, i) => vale(o) > vale(L[m]) ? i : m, 0), 1));
    const V = voglie(r); if (!V.length) return scelti;
    // Con i desideri si parte dalle proposte di sempre (posti). A ogni posto può andare un altro viaggio, se piace di più e non rispetta meno budget e giorni di quello che c'era: così ognuno che entra prende il posto di uno solo
    const posti = scelti.splice(0), W = R.points.wish, voto = new Map(tutti.map(o => [o, (W + o.volo) * quantoPiace(o, V)]));
    while (posti.length) {
      const p = posti[0], o = tutti.filter(x => !scelti.includes(x) && nonPeggio(x, p)).reduce((a, b) => vale(b) + voto.get(b) > vale(a) + voto.get(a) ? b : a, p);
      scelti.push(o); posti.splice(Math.max(0, posti.indexOf(o)), 1);
    }
    return inOrdine(scelti.map(o => ({ ...o, voto: o.punti + voto.get(o) })), V, r, R);
  }
  // Il catalogo senza quello che si è lasciato fuori (r.via: destinazioni o viaggi). Con r.dove = { nome, ids } si cerca solo in quelle destinazioni (una zona: «in Asia»). Serve solo a scegliere le proposte: un viaggio lasciato fuori si apre lo stesso, dalle mete o da un link. Come r.voglie resta sul telefono
  let ultimo = {};
  function lascia(cat, r) {
    const via = Array.isArray(r.via) ? r.via : [], solo = r.dove?.ids?.length ? r.dove.ids : null, come = via.join() + '|' + (solo || ''); if (come === '|') return cat;
    if (ultimo.cat !== cat || ultimo.come !== come) ultimo = { cat, come, senza: { ...cat, destinazioni: cat.destinazioni.filter(D => !via.includes(D.id) && (!solo || solo.includes(D.id))).map(D => D.routes.some(x => via.includes(x.id)) ? { ...D, routes: D.routes.filter(x => !via.includes(x.id)) } : D) } };
    return ultimo.senza;
  }
  // I desideri che nessuna delle proposte ha: [{ k, o: il viaggio migliore che ce l'ha, fra quelli adatti rimasti fuori, o null }]
  function senzaVoglia(cat, r, dal, P) {
    const R = cat.regole.matching;
    return voglie(r).filter(k => !P.some(o => voglia(o, k).ha)).map(k => ({ k, o: cat.destinazioni.flatMap(D => D.routes.map(x => uno(x, D, { ...r, voglie: [k] }, R, dal))).filter(o => o && voglia(o, k).ha).sort((a, b) => b.punti - a.punti)[0] || null }));
  }

  // Chi arriva da una pagina su un viaggio (strumenti/pagine.js) non ha risposto alle domande: si prendono le risposte che quel viaggio soddisfa in più mesi, con il mese ancora da scegliere
  function risposte(route, D, R) {
    const r = { mese: 0, giorni: Math.min(R.days[1], Math.max(R.days[0], route.days.length)), selvaggio: route.wild, fatica: route.difficulty };
    const quanto = x => route.months.reduce((s, mese) => s + (valuta(route, D, { ...x, mese }, R)?.pieni || 0), 0);   // pieni: quanto è lontano e quanti gradi mancano servono a mettere in ordine più viaggi, qui ce n'è uno
    return [0, 1, 2].flatMap(clima => [0, 1, 2].map(budget => ({ ...r, clima, budget }))).reduce((a, b) => quanto(b) > quanto(a) ? b : a);
  }

  // Mentre si risponde: con le risposte già date, e quelle che mancano libere, può ancora uscire un viaggio?
  // I punti di ogni risposta non dipendono dalle altre: per ogni viaggio basta provare le risposte libere che gli vanno meglio
  function esce(cat, r) {
    const R = cat.regole.matching, data = k => r[k] != null, provo = (k, L) => data(k) ? [r[k]] : L;
    return cat.destinazioni.some(D => D.routes.some(x => (r.mese ? [r.mese] : x.months).some(mese => {
      const q = { ...r, mese, giorni: r.giorni ?? Math.min(R.days[1], Math.max(R.days[0], x.days.length)), clima: r.clima ?? fasciaClima(clima(x, D).tmax_c[mese - 1], R), selvaggio: r.selvaggio ?? x.wild };
      return provo('fatica', [1, 2, 3, 4, 5]).some(fatica => provo('budget', [0, 1, 2]).some(budget => valuta(x, D, { ...q, fatica, budget }, R)));
    })));
  }

  // Quanto pesa cambiare una risposta: un giorno, un mese o un gradino di fatica contano 1, le risposte a tre scelte di più
  const PESO = { giorni: 1, mese: 1, clima: 2, fatica: 1, budget: 2, selvaggio: 1 };
  const pesa = (r, k, v) => { const d = Math.abs(v - r[k]); return PESO[k] * (k === 'mese' ? Math.min(d, 12 - d) : d); };
  // Tutti i cambi di una risposta sola: { k: campo, v: valore, c: quanto pesa }
  function mosse(cat, r) {
    const R = cat.regole.matching, da = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    const campi = { giorni: da(...R.days), mese: da(1, 12), clima: da(0, 2), fatica: da(1, 5), budget: da(0, 2), selvaggio: da(1, 5) };
    if (!r.mese) delete campi.mese;   // vanno già bene tutti
    for (const k of libere(r)) delete campi[k];   // qui non c'è una risposta da cambiare
    return Object.entries(campi).flatMap(([k, vv]) => vv.filter(v => v !== r[k]).map(v => ({ k, v, c: pesa(r, k, v) })));
  }
  // Un cambio grosso, da non proporre da solo: più di 4 giorni, 3 mesi o 3 gradini di fatica e oltre, da una risposta all'opposta
  const grosso = (r, k, v) => pesa(r, k, v) > (k === 'giorni' ? 4 : 2);
  // Se non esce niente, o poco: quali risposte, cambiate il meno possibile, fanno uscire un viaggio? Prima una sola, poi due, poi tre…
  // Restituisce [{ cambi: { campo: valore }, o: proposta }], al massimo una volta lo stesso viaggio. tranne: i viaggi che si vedono già
  function quasi(cat, r, dal, tranne = []) {
    const R = cat.regole.matching, tutte = mosse(cat, r); r = chiudi(r); const somma = cambi => Object.entries(cambi).reduce((s, [k, v]) => s + pesa(r, k, v), 0);
    // Un viaggio di 11 giorni esce già chiedendone 12, e uno al caldo chiedendo un clima mite: valgono i numeri del viaggio, se con quelli resta tra le proposte
    const vero = ({ cambi, o }) => {
      const n = o.route.days.length, x = { ...cambi, ...('giorni' in cambi && n >= R.days[0] && n <= R.days[1] ? { giorni: n } : {}), ...('clima' in cambi ? { clima: o.clima } : {}) };
      return { cambi, o, x, c: somma(x) };
    };
    const conferma = ({ cambi, o, x }) => { const y = Object.keys(x).every(k => x[k] !== r[k]) && proponi(cat, { ...r, ...x }, dal).find(y => y.id === o.id); return y ? { cambi: x, o: y } : { cambi, o }; };
    const cerca = prove => {
      const visti = new Map();
      for (const p of prove.sort((a, b) => a.c - b.c)) for (const o of proponi(cat, { ...r, ...p.cambi }, dal)) if (!visti.has(o.id) && !tranne.includes(o.id)) visti.set(o.id, { cambi: p.cambi, o });
      return [...visti.values()];
    };
    // Ogni giro aggiunge un cambio su una risposta non ancora toccata
    const giro = (prove, mosse) => prove.flatMap(p => mosse.slice(p.da).flatMap((m, i) => m.k in p.cambi ? [] : [{ c: p.c + m.c, cambi: { ...p.cambi, [m.k]: m.v }, da: p.da + i + 1 }]));
    const inizio = [{ c: 0, cambi: {}, da: 0 }], ordina = L => L.map(vero).sort((a, b) => a.c - b.c || b.o.punti - a.o.punti), tanto = x => Object.entries(x).some(([k, v]) => grosso(r, k, v));
    let prove = inizio;
    for (let n = 1; n <= 4; n++) {
      prove = giro(prove, tutte);
      const trovati = ordina(cerca(prove)).slice(0, R.options_max);
      if (!trovati.length) continue;
      // Da solo c'è solo un cambio grosso? Allora davanti anche il viaggio migliore con due cambi piccoli
      if (n === 1 && trovati.every(t => tanto(t.x))) {
        const piccole = tutte.filter(m => !grosso(r, m.k, m.v)), due = ordina(cerca(giro(giro(inizio, piccole), piccole))).find(t => !tanto(t.x));
        if (due) return [due, ...trovati.filter(t => t.o.id !== due.o.id)].slice(0, R.options_max).map(conferma);
      }
      return trovati.map(conferma);
    }
    return [];
  }
  // Per ogni risposta il cambio più piccolo che fa uscire un viaggio nuovo: [{ k, v, n: quanti viaggi escono }], prima i cambi più piccoli
  function cambi(cat, r, dal, tranne = []) {
    const primi = {}, prova = (k, v) => { const P = proponi(cat, { ...chiudi(r), [k]: v }, dal); return P.some(o => !tranne.includes(o.id)) ? P : []; };
    for (const m of mosse(cat, r).sort((a, b) => a.c - b.c)) {
      const u = primi[m.k]; if (u && u.c < m.c) continue;
      const P = prova(m.k, m.v), n = m.k === 'clima' && P.length && !P.some(o => o.clima === m.v) ? 0 : P.length;   // un clima che poi nessuno di quei viaggi ha non si propone
      if (n && (!u || n > u.n)) primi[m.k] = { ...m, n };
    }
    return Object.values(primi).sort((a, b) => a.c - b.c || b.n - a.n);
  }

  // Le domande usano solo catalogo/sommario.json (scritto da build.ps1): le destinazioni intere si leggono una alla volta, quando servono.
  // Le due forme hanno gli stessi nomi, quindi valuta() funziona con entrambe. leggi(percorso) restituisce il JSON.
  const perId = L => Object.fromEntries(L.map(x => [x.id, x]));
  async function carica(leggi) {
    const s = await leggi('sommario.json');
    return { regole: s.regole, destinazioni: s.destinazioni.map(D => ({ ...D, blocks: perId(D.blocks), links: perId(D.links) })) };
  }
  // La zona dove dormire accanto a un aeroporto non è una base: diventa un letto in più, che solo voli.js può scegliere (dest.bases non cambia).
  // Il catalogo dice dov'è, non quanto ci vuole: km e minuti sono una stima larga, almeno 10 minuti
  function lettoAeroporto({ code, name, ll, sleep }) {
    const [a, b] = ll, [c, d] = sleep.ll || ll, km = Math.hypot(c - a, (d - b) * Math.cos(a * Math.PI / 180)) * 111 * 1.4;
    const nome = sleep.area.split(/[,(:]/)[0].trim();
    return { id: 'notte-' + code, porto: code, name: /aeroporto/i.test(nome) ? name + ' (aeroporto)' : nome, ll: [c, d], sleep, km, min: Math.max(10, Math.ceil(km * 1.5)) };
  }
  async function completa(leggi, id) {
    const [dest, bl, ro, fo, co] = await Promise.all(['destinazione', 'blocchi', 'percorsi', 'foto', 'collegamenti'].map(f => leggi(`${id}/${f}.json`)));
    const letti = dest.airports.filter(a => a.sleep).map(lettoAeroporto), luoghi = [...dest.airports.map(a => ({ ...a, id: a.code })), ...(dest.hubs || []), ...dest.bases, ...letti, ...bl.blocks];
    return { id, dest, routes: ro.routes, photos: fo.photos, blocks: perId(bl.blocks), links: perId(co.links), bases: perId([...dest.bases, ...letti]),
      places: Object.fromEntries(luoghi.map(p => [p.id, p.name])), ll: Object.fromEntries(luoghi.map(p => [p.id, p.ll])) };
  }

  const api = { COSE, cose, cosa, haCosa, solo, diBambini, ALTRI_NOMI, altriNomi, km, oreVolo, piu, data, con, elenco, MESI, aMese, prepA, clima, CITTA, CODICI, PIU_AEROPORTI, LIVELLI, visitato, conosciuti, variante, giorniAuto, VOGLIE, GENERI, NESSUNO, ANCHE, voglie, voglia, letti, piace, senzaVoglia, valuta, riga, adatta, flessibile, uno, libere, chiudi, lascia, proponi, risposte, esce, quasi, cambi, carica, completa, nomePassaggio, conRitorno, tieni, figure };
  if (typeof module === 'object') module.exports = api; else root.Abbina = api;
})(this);
