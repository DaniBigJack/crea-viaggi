// «Cambia qualcosa», scritto a parole: "vorrei guidare meno e vedere più mare" diventa i desideri che modifiche.js conosce già. Niente AI e niente rete: si guardano le parole più comuni, sul telefono, e quello che si scrive non si salva e non parte.
// Non tira a indovinare: un pezzo che non capisce lo restituisce com'è scritto, e cambia.js lo dice. Prove: strumenti/prova-parole.js
(function (root) {
  const S = typeof module === 'object' ? require('./scambi.js') : root.Scambi;
  const LUNGO = 300;
  // Senza maiuscole e accenti, una lettera per una: così un pezzo si ritrova nel testo com'era scritto
  const liscio = s => s.normalize('NFC').split('').map(c => /[’`´]/.test(c) ? '\'' : (c.normalize('NFD')[0] || c).toLowerCase()[0]).join('');
  const senzaVerbo = (vero, t) => vero.toLowerCase().length === t.length ? t.replace(/\be\b/g, (e, i) => /[èéÈÉ]/.test(vero[i]) || t[i - 1] === '\'' ? '_' : e) : t;
  const NUMERI = { un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, undici: 11, dodici: 12, tredici: 13, quattordici: 14, quindici: 15 };
  // Di che cosa si parla. "costa" da sola è quasi sempre il verbo costare, "guida" con "turistica" è una persona, "bagno" in camera non è il mare
  // (?:guid)(are|o) e non guid(are|o): prova-componi legge "nome(" come una funzione chiamata
  const TEMI = {
    guida: /\b((?:guid)(are|o|i|a|iamo|iate|ando|ato|arla)|auto|automobile|macchina|volante|chilometri|km|tragitt[oi]|spostament[oi]|trasferiment[oi]|distanz[ae]|strada)\b/,
    costo: /\b(spend\w*|spes[ae]|cost(a|ano|are|i|o|os[oaie])|soldi|budget|economic\w*|car[oaie]|risparmi\w*|prezz[oi]|euro|low cost)\b|€/,
    mare: /\b(mare|mari|spiagg\w*|spiaggett\w*|(la|le|sulla|lungo la) cost[ae]|nuot\w*|bagn[oi]|snorkeling|scoglier[ae]|calett[ae]|isol[ae])\b/,
    cammini: /\b(cammin\w*|passeggi\w*|trek\w*|escursion\w*|sentier\w*|a piedi|scarpinat\w*)\b/,
    natura: /\b(natur\w*|paesagg\w*|panoram\w*|montagn\w*|cascat\w*|(?:lag)(o|hi)|vulcan\w*|ghiacciai\w*|canyon|(?:parc)(o|hi)|bosc\w*|forest\w*|fiord\w*|aria aperta|all'aperto|verde)\b/,
    citta: /\b(citta|cittadin\w*|storia|storic\w*|muse[oi]|cultur\w*|castell[oi]|chies[ae]|tempio|templ[oi]|palazz[oi]|monument\w*|(?:borg)(o|hi)|paesin[oi]|villagg\w*|arte|architettur\w*|archeologi\w*|mercat\w*)\b/
  };
  // I desideri precisi: «più castelli» non è «più città». Valgono solo dove la destinazione li ha (precisi, da chi chiama), se no resta quello largo
  const PRECISI = {
    monti: /\b(?:montagn\w*|monti|vulcan\w*|ghiacciai\w*)\b/, acqua: /\b(?:(?:lag)(?:o|hi|hetti)|cascat\w*)\b/, paesi: /\b(?:(?:borg)(?:o|hi)|paesin[oi]|villagg\w*|mercat\w*)\b/, antico: /\b(?:castell[oi]|tempio|templ[oi]|palazz[oi]|rovin[ae]|fortezz[ae])\b/, musei: /\bmuse[oi]\b/,
    animali: /\b(?:animal[ei]|fauna|balen[ae]|delfin[oi]|pinguin[oi]|foch[ea]|elefant[ei]|uccell[oi]|scimmi[ae]|renn[ae]|tartarug\w*|safari)\b/, barca: /\b(?:barc[a]|barche|battell[oi]|crocier[ae]|kayak|catamaran[oi])\b/, terme: /\b(?:terme|termal[ei]|bagn[oi] cald[oi]|acque calde|sorgent[ei] cald[ei])\b/
  };
  // «Troppi alberghi», «non voglio cambiare hotel ogni notte», «fare e disfare le valigie», «dormire sempre nello stesso posto». «Posso cambiare hotel?» no: è un'altra domanda
  const LETTO = '(?:alberg\\w*|hotel|alloggi\\w*|lett[oi]|valig\\w*|post[oi] (?:dove|in cui|per) dormire)';
  // «Meno alberghi tutti uguali» parla di come sono, non di quanti
  const ALBERGHI = [new RegExp(`\\b(?:meno|tropp[oaie]|poch[ie]|evit\\w+|ridu\\w+|limit\\w+)\\b.*\\b${LETTO}\\b(?!.*\\b(?:ugual|anonim|turistic|impersonal|lussu|eleganti|brutt|sporc|caten|modern|rumor|affollat|grandi|enorm)\\w*)`), new RegExp(`\\b(?:non|senza|sempre|spesso|tropp\\w*|continu\\w*|ogni)\\b.*\\bcambi\\w*\\b.*\\b${LETTO}\\b|\\bcambi\\w*\\b.*\\b${LETTO}\\b.*\\b(?:sempre|spesso|ogni|tropp\\w*|continu\\w*)\\b|\\bcambi\\w*\\b.*\\b(?:ogni|tutte le) (?:nott[ei]|ser[ae]|giorn[oi])\\b`),
    /\b(?:disfare|rifare)\b.*\bvalig\w*/, /\b(?:(?:base|posto|albergo|hotel|alloggio) fiss[oa]|(?:un|una) (?:posto|base|citta) (?:solo|sola|unic[oa]))\b/, /\bgite (?:in giornata|intorno|nei dintorni)\b/, new RegExp(`\\bcambi\\w*\\b.*\\b${LETTO}\\b.*\\b(?:una volta|una sola volta|poche volte|(?:al )?massimo)\\b`), /^(?!.*\b(?:una|1) notte\b|.*\bun giorno\b).*\b(?:ferm\w*|rest\w*|star[ei]\w*|riman\w*|notti|giorni)\b.*\b(?:ogni|ciascun\w*) (?:posto|citta|tappa|luogo|paese)\b/, /\b(?:stess[oa]|unic[oa]|un solo|una sola) (?:alberg\w*|hotel|letto|alloggio|casa|base)\b/, /\b(?:dorm\w*|nott[ei])\b.*\bstess[oa] (?:post[oi]|citta|paese)\b/];
  const MEZZI = '(?:tren[oi]|autobus|pullman|bus|nav[ei]|traghett[oi])', NOTTE = new RegExp(`\\b${MEZZI}\\b.*\\b(?:notte|notti|notturn\\w+)\\b|\\bnott[ei]\\b.*\\b(?:in|sul|su un) (?:${MEZZI}|viaggio)\\b|\\bdorm\\w*\\b.*\\b(?:in|sul|su un) ${MEZZI}\\b|\\bviaggi\\w* di notte\\b`);
  const PERSONA = /\b(guid[ae] (turistic\w*|local\w*|espert\w*|alpin\w*|italian\w*)|(una|con|con la|la nostra) guida\b(?! ?(piu|meno))|visit[ae] guidat[ae]|bagn[oi] (privat\w*|in camera|in comune))/;
  const GIORNO = '(giorn[oi]|giornat[ae]|nott[ei]|settiman[ae])';
  const PIU_G = new RegExp(`\\b${GIORNO}( \\w+){0,3} (in piu|di piu|extra|in aggiunta)\\b|\\bpiu (giorni|notti|giornate)\\b|\\b(altr[oi]|un'altra|un altro|altre)( \\w+)? ${GIORNO}\\b|\\b(allung|prolung)\\w*|\\b(restare|rimanere|stare|fermarci|fermarmi)( \\w+){0,2} (di piu|piu a lungo)\\b|\\baggiung\\w*( \\w+){0,3} ${GIORNO}\\b|\\b(viaggio|vacanza|giro)( \\w+){0,2} (piu lung[oa]|troppo (cort|brev)\\w+)\\b|^\\W*(piu lung[oa]|troppo (cort|brev)\\w+)\\W*$|\\bdura (troppo )?poco\\b`);
  const MENO_G = new RegExp(`\\b${GIORNO}( \\w+){0,3} (in|di) meno\\b|\\bmeno (giorni|notti|giornate)\\b|\\baccorci\\w*|\\b(togli\\w*|tolg\\w*|taglia\\w*|levare|leviamo)( \\w+){0,2} ${GIORNO}\\b|\\b(viaggio|vacanza|giro)( \\w+){0,2} (piu (cort|brev)\\w+|troppo lung[oa])\\b|^\\W*((un po' )?piu (cort|brev)\\w+|troppo lung[oa])\\W*$|\\bdura troppo\\b|\\btroppi giorni\\b`);
  // Poco mare = se ne vuole di più; poca guida = se ne vuole poca
  const MENO = /\b(meno|minore|ridu\w+|diminui\w*|tagliare|limit\w+|evit\w+|senza|tropp[oaie]|basta|niente|nessun\w*|(?:odi)(o|a|amo|ano)|detest\w*|togli\w*|tolg\w*|saltare|stanc\w*|annoia\w*)\b/, NON = /\bnon\b|^no\b(?=.)/, PIU = /\b(piu|maggior\w*|aument\w*|aggiung\w*|ancora|altr[oaie])\b/;
  const POCO = /\b((?:poc)(o|a|hi|he)|(?:manca)(no)?|abbastanza)\b/, TANTO = /\b(tant[oaie]|molt[oaie]|cosi|massimo|max|ore)\b/, PIACE = /\b(piac\w*|(?:am)(o|iamo)|ador\w*)\b/;
  const VUOLE = /\b(vorre\w*|vogli\w*|vedere|fare|visitare|stare|andare|passare|preferi\w*|desider\w*|piacerebbe|sogn\w*)\b/;
  const TIENI = /\b((?:ten)(ere|iamo|ete|endo|go|iamoci)|mantene\w*|(?:lasci)(are|amo|ando|ate)|(non|senza)( \w+)? (togli\w*|tolg\w*|perd\w*|tocc\w*|salt\w*|rinunci\w*)|(?:resti)(no)?|rimang\w*)\b/;
  const VAGHE = /^(brev\w*|lung\w*|cort\w*|centr\w*|vecchi\w*|nuov\w*|grand\w*|piccol\w*|antic\w*|alt[oaie]|bass[oaie]|nord|sud|est|ovest|giro|gita|visita|giorno|notte|sera|tramonto|alba|valle|punta|ponte|piazza|strada|fiume|acqua|vista|quartiere|porto|giardin\w*|barca|treno|traghetto|cibo|cucina|local\w*|tradizional\w*|famos\w*|bell\w*)$/;
  const VUOTE = new Set('ciao salve buongiorno buonasera grazie mille per favore piacere cortesia vorrei vorremmo voglio vogliamo mi ci piacerebbe un una uno il lo la i gli le l di a da in su del della e ed o ma se possibile si no ok magari forse solo anche pero po cosa qualcosa viaggio vacanza itinerario questo questa cosi cioe quindi poi insomma ecco bello bella che'.split(' '));

  // "Guidare non è un problema", "spendere non ci spaventa": il no è del problema, non della guida. Non è chiedere di guidare meno
  const VA_BENE = /\b(?:(?:non|nessun\w*|senza)(?: e| sono| fa| fanno| ci| mi| gli| le| vi| da| danno| e' | affatto| certo| mai)* (?:un |alcun )?(?:problem\w*|pes[ao]\w*|spavent\w*|disturb\w*|dispiac\w*|paura|fastidio|stanca\w*|preoccup\w*)|volentieri)\b/;
  const segno = (k, c, prima) => {
    const non = NON.test(c), piu = PIU.test(c), meno = MENO.test(c), poco = POCO.test(c), proprio = piu || meno || poco || non || VUOLE.test(c);
    if (k === 'guida' || k === 'costo') {
      if (VA_BENE.test(c)) return 1;
      if (k === 'costo' && /\b(economic\w*|risparmi\w*|low cost)\b/.test(c)) return non ? 0 : -1;
      if (k === 'costo' && /\bbudget\b.*\b(bass|ridott|piccol|limitat|strett)\w*/.test(c)) return -1;
      if (/\bpiu (vicin\w*|cort\w*|brev\w*|bass\w*)\b/.test(c)) return -1;
      if ((non || /\bsenza\b/.test(c)) && /\bdi piu\b/.test(c)) return 0;
      if (meno || poco || non) return non && /\bmeno\b/.test(c) ? 0 : -1;
      if (piu || PIACE.test(c)) return 1;
      if (TANTO.test(c) || /\bcar[oaie]\b|\bcostos\w*/.test(c)) return -1;
      return proprio ? 0 : prima;
    }
    if (/\bnon solo\b/.test(c)) return 0;
    if (/\btropp[oaie] poc\w*/.test(c) || poco || (non && /\b(c'e|ci sono|basta)\b/.test(c))) return 1;
    if (non) return /\bmeno\b/.test(c) ? 0 : -1;
    if (/\b((?:va)(nno)? bene|gia|perfett\w*)\b/.test(c) && !meno && !piu) return 0;
    return meno ? -1 : proprio || TANTO.test(c) || PIACE.test(c) ? 1 : prima || 1;
  };
  // "Mia madre cammina poco", "fa fatica a camminare": è un limite di chi parte, non un desiderio. "Si cammina poco" invece parla del viaggio
  const LIMITE = c => /\b(?:cammin)(a|o|ano) (molto |troppo |piuttosto )?(poco|male|piano|lent\w+|a fatica|con fatica)\b/.test(c) && !/\bsi cammina\b/.test(c) || /\b(fatica|difficolta|problemi|dolor[ei]|mal\w*) (a|di|nel|per|quando) cammin\w*/.test(c);
  // «Soffro il mal di mare»: chi lo scrive non chiede più mare
  const TOGLI = /\b(non (?:\w+ )?(?:vogli\w*|vorre\w*|interess\w*|piac\w*|andare|andiamo|vedere|visitare|passare)|senza|niente|togli\w*|tolg\w*|togliere|elimin\w*|salt[a](?:re|mo|te)?|evit\w*|via)\b/;
  // «Meno musei», «senza castelli», «troppe chiese»: un genere di posti. Quale togliere lo sceglie chi legge, fra quelli che il viaggio ha: [come si scrive, le categorie, i nomi]
  const GENERI = {
    musei: [/\bmuse[oi]\b|\bgalleri[ae]\b/, /^muse[oi]$/, /\bmuse[oi]\b|\bgalleria\b/], chiese: [/\bchies[ae]\b|\bcattedral[ei]\b|\babbazi[ae]\b|\bmonaster[oi]\b/, /^(chiesa|abbazia)$/, /\b(chiesa|chiese|cattedrale|abbazia|monastero|monasteri)\b/],
    templi: [/\btemp(?:io|li)\b/, /^(templi|tempio)$/, /\b(tempio|templi)\b/], castelli: [/\bcastell[oi]\b/, /^castello$/, /\bcastell[oi]\b/], 'città e paesi': [/\bcitta\b|\bpaesi\b|\bborghi\b/, /^(citta|paese|villaggio)$/],
    spiagge: [/\bspiagg(?:ia|e)\b/, /^spiaggia$/, /\bspiagg(?:ia|e)\b/], camminate: [/\bcammin\w*|\btrekking\b|\bescursion[ei]\b|\bsentier[oi]\b/, /^(cammino|passeggiate|trekking|escursione)$/], 'gite in barca': [/\bbarc(?:a|he)\b|\bbattell[oi]\b|\bcrocier[ae]\b|\bmal di mare\b/, /^battello$/, /\b(barca|battello|crociera)\b/] };
  const PIANO = /\bfaticos\w*|\bstancant\w*|\bcalma\b|\brelax\b|\brilass\w*|\brallent\w*|\bpiu (?:lent|tranquill)\w*|\b(?:troppe|meno) (?:cose|tappe|visite)\b|\bcorsa continua\b|\bdi corsa\b|\btroppo (?:pien|fitt|intens)\w*/;
  const temi = c0 => { const c = c0.replace(/\bmal di mare\b/g, ' '); return PERSONA.test(c) || LIMITE(c) ? [] : Object.keys(TEMI).filter(k => TEMI[k].test(k === 'costo' ? c.replace(/\b(la|le|sulla|lungo la) cost[ae]\b/g, '') : k === 'cammini' ? c : c.replace(/\ba piedi\b/g, ''))); };

  // Oltre al tema e a quanto se ne vuole, il pezzo dice altro? "Guidare meno" no; "un bagno caldo", "una vecchia chiesa di legno" sì: lì il tema da solo non basta a capire
  const NOTE = [...Object.values(TEMI), /\banimali\b|\bfauna\b|\bbarca\b|\bterme\b|\bgit[ae]\b/, MENO, NON, PIU, POCO, TANTO, PIACE, VUOLE, new RegExp(`\\b${GIORNO}\\b`)].map(r => new RegExp(r.source, 'g'));
  const altro = c => NOTE.reduce((s, r) => s.replace(r, ' '), c).split(/[^a-z]+/).some(w => w.length > 2 && !VUOTE.has(w) && !NUMERI[w] && !/^(siamo|sono|abbiamo|essere|avere|tutto|sempre|davvero|proprio|nel|nell|nella|nelle|dei|degli|delle|dell|del|dal|dalla|con|troppo)$/.test(w));
  // I pezzi della frase: [inizio, fine, come]. come: 'invece' = quello che segue si vuole di meno, 'motivo' = spiega soltanto
  // s: lo stesso testo dove "è" non si confonde con "e"
  function pezzi(t, s) {
    const R = /[.,;:!?\n()+/]+|\b(?:anziche|invece (?:di|che|del|della|dei|delle)|al posto (?:di|del|della|dei|delle)|piuttosto che|perche|poiche|siccome|visto che|dato che|invece|ma|pero|mentre|oppure|poi|con|ed?|o)\b(?!')|\b(?=senza\b)/g, L = []; let da = 0, come = '';
    for (let m; (m = R.exec(s));) { if (!m[0]) R.lastIndex++; L.push([da, m.index, come]); da = m.index + m[0].length; come = /^(anziche|invece |al posto|piuttosto)/.test(m[0]) ? 'invece' : /^(perche|poiche|siccome|visto|dato)/.test(m[0]) ? 'motivo' : ''; }
    L.push([da, t.length, come]);
    // "meno guida più mare", senza virgole: si taglia davanti al secondo più o meno
    // "Preferiamo i laghi ai musei": di quello che viene dopo se ne vuole meno
    const P = L.flatMap(([a, z, come]) => { const c = t.slice(a, z), m = come ? null : /\bpreferi\w*\b.*?\s(?=(?:ai|agli|alle|alla|allo|al|all')(?:\b|$))/.exec(c), i = m ? m.index + m[0].length : 0; return m && temi(c.slice(0, i)).length && temi(c.slice(i)).length ? [[a, a + i, ''], [a + i, z, 'invece']] : [[a, z, come]]; });
    return P.flatMap(([a, z, come]) => {
      const X = []; let da = a;
      for (const m of t.slice(a, z).matchAll(come === 'invece' ? /\b(piu|meno|vorre\w*|vogl\w*|preferi\w*)\b/g : /\b(piu|meno)\b/g)) { const i = a + m.index, c = t.slice(da, i); if ((temi(c).length || PIU_G.test(c) || MENO_G.test(c)) && (come === 'invece' || /\b(piu|meno)\b/.test(c) || PIU_G.test(c) || MENO_G.test(c))) { X.push([da, i, come]); da = i; come = ''; } }
      return [...X, [da, z, come]];
    }).filter(([a, z]) => t.slice(a, z).trim());
  }
  // Il posto del viaggio di cui si parla: solo se è uno, senza dubbi
  function posto(c, luoghi) {
    const W = new Set(S.radici(c)), punti = luoghi.map(b => [b, [...new Set(S.radici(b.name))].filter(r => W.has(r))]).filter(x => x[1].length).sort((a, b) => b[1].length - a[1].length);
    return !punti.length || punti[1]?.[1].length === punti[0][1].length ? null : punti[0][0];
  }

  // Il posto che si vorrebbe vedere: deve avere una parola tutta sua. "Un castello" non è il castello di Bran, "Bran" sì
  const suo = (c, L) => { const b = posto(c, L); if (!b) return null; const W = new Set(S.radici(c)); return b.name.split(/[^\p{L}\p{N}]+/u).some(w => w.length > 3 && !temi(liscio(w)).length && !VAGHE.test(liscio(w)) && S.radici(w).some(r => W.has(r))) ? b : null; };
  // giorni: quanti sono adesso; luoghi: i posti del viaggio [{ id, name }]; altri: quelli della stessa destinazione che non ci sono. Restituisce { voglie, tieni, vedere: quelli da aggiungere, molti: più di un giorno alla volta, dubbi: i pezzi non capiti, com'erano scritti, certe: i desideri chiesti chiaramente ("meno guida") e non solo indovinati da una parola, resta: la frase dice anche altro, e un'AI la capirebbe; via: i posti da togliere, generi e quali: «meno musei», e i musei che il viaggio ha; piano: si vogliono giornate meno piene meglio }
  function capisci(testo, { giorni = 0, luoghi = [], altri = [], precisi = [] } = {}) {
    const vero = String(testo || '').slice(0, LUNGO).normalize('NFC'), t = liscio(vero).replace(/\bfare e disfare\b/, 'fare _ disfare'), voglie = new Set(), tieni = new Set(), vedere = new Set(), via = new Set(), certe = new Set(), dubbi = [], generi = new Set(), quali = new Set(), tutti = [...luoghi, ...altri]; let prima = 0, piano = false, pochi = false, tengo = false, molti = false, resta = false;
    for (const [a, z, come] of pezzi(t, senzaVerbo(vero, t))) {
      const c = t.slice(a, z).trim(), scritto = vero.slice(a, z).trim(), dubbio = () => { if (come !== 'motivo') dubbi.push(scritto); };
      let T = temi(c);
      if (come !== 'motivo' && !T.includes('costo') && ALBERGHI.some(q => q.test(c)) && !/\bpiu (?:alberg|hotel)/.test(c) && !(/\bcambi/.test(c) && /\b(?:piac\w*|am[oi]|amiamo|ador\w+|diverte\w*|bello)\b/.test(c) && !/\b(?:non|senza|meno)\b/.test(c))) { voglie.add('alberghi'); certe.add('alberghi'); prima = -1; continue; }
      if (come !== 'motivo' && NOTTE.test(c) && (come === 'invece' || MENO.test(c) || NON.test(c))) { voglie.add('notte'); certe.add('notte'); prima = -1; continue; }
      // Quelli precisi prendono il posto del largo, se la frase non dice anche altro: «più laghi» sì, «natura e laghi» tutti e due
      const Z = PERSONA.test(c) ? [] : precisi.filter(k => PRECISI[k]?.test(c)); if (Z.length) { const resto = temi(Z.reduce((s, k) => s.replace(new RegExp(PRECISI[k].source, 'g'), ' '), c)); T = [...T.filter(k => !['natura', 'citta', 'mare'].includes(k) || resto.includes(k)), ...Z]; }
      if (TIENI.test(c) || (tengo && !T.some(k => MENO.test(c) || PIU.test(c)) && !VUOLE.test(c) && posto(c, luoghi))) { tengo = true; const b = posto(c, luoghi); b ? tieni.add(b.id) : dubbio(); continue; }
      tengo = false; let capito = false;
      // «Non voglio andare a Bran», «togliete il museo di Cnosso»: un posto che nel viaggio c'è, detto per nome
      const no = !come && TOGLI.test(c) && suo(c, luoghi); if (no) { via.add(no.id); continue; }
      // Un genere di posti di troppo, o giornate troppo piene: si dice quali posti si possono togliere (quali)
      const G = luoghi.some(b => b.category) && come !== 'motivo' && !PIU.test(c) && !POCO.test(c) && !(NON.test(c) && /\bmeno\b/.test(c)) ? Object.keys(GENERI).filter(k => GENERI[k][0].test(c) && (pochi || come === 'invece' || /\bmeno\b|\btropp[oaie]\b|\bmal di mare\b|^basta\b(?! (?:un|una|uno|solo|il|lo|la)\b)/.test(c) || TOGLI.test(c) || !NON.test(c) && /\b(?:annoi|stanc|stuf)\w*/.test(c))) : [];
      if (G.length) { pochi = true; prima = -1; for (const k of G) { generi.add(k); for (const b of luoghi) if (GENERI[k][1].test(b.category) || GENERI[k][2]?.test(liscio(b.name)) || k === 'camminate' && b.walk) quali.add(b.id); } continue; }
      pochi = false; if (luoghi.some(b => b.category) && PIANO.test(c) && !/\bnon\b.*\b(?:calma|relax|rilass|rallent|piu )/.test(c)) { piano = true; continue; }
      const b = altri.length && !come && !NON.test(c) && !MENO.test(c) && suo(c, tutti);
      if (b) { (altri.includes(b) ? vedere : tieni).add(b.id); capito = true; if (!/\bpiu\b/.test(c)) T = []; }
      const g = PIU_G.test(c) ? 'piu' : MENO_G.test(c) && !(T.includes('guida') && /\bin meno (di|d')/.test(c)) ? 'meno' : '', n = c.match(/\b(\d{1,2}|[a-z]+) (?:giorni|notti|settimane)\b/), quanti = n && (Number(n[1]) || NUMERI[n[1]] || 0);
      if (g) { if (NON.test(c)) { dubbio(); continue; } voglie.add(g); capito = true; if (quanti > 1 || /\b(qualche|paio di|alcuni) (giorn|nott)|\bsettiman/.test(c)) molti = true; prima = g === 'piu' ? 1 : -1; }
      else if (quanti && !T.length && giorni) { if (quanti === giorni) { capito = true; } else { voglie.add(quanti > giorni ? 'piu' : 'meno'); molti ||= Math.abs(quanti - giorni) > 1; capito = true; } }
      for (const k of T) {
        const v = come === 'invece' ? -1 : segno(k, c, prima); if (v) prima = v;
        if (v && (k === 'guida' || k === 'costo' ? v < 0 : v > 0)) { voglie.add(k); capito = true; if (k === 'costo' || MENO.test(c) || PIU.test(c) || POCO.test(c) || NON.test(c)) certe.add(k); if (!b && altro(c)) resta = true; }
        else if (come === 'invece' || /\bnon solo\b/.test(c)) capito = true;
      }
      if (come === 'invece' && /^\d+( giorni)?$/.test(c)) capito = true;
      if (!capito && c.split(/[^a-z0-9]+/).some(w => w && !VUOTE.has(w))) dubbio();
    }
    if (voglie.has('piu') && voglie.has('meno')) { voglie.delete('piu'); voglie.delete('meno'); dubbi.push('un giorno in più o uno in meno'); }
    return { voglie: [...voglie], via: [...via].slice(0, 3), tieni: [...tieni].slice(0, 4), generi: [...generi], quali: [...quali].filter(b => !tieni.has(b) && !via.has(b)), piano, vedere: [...vedere].slice(0, 3), molti, dubbi, certe: [...voglie].filter(k => certe.has(k) || k === 'piu' || k === 'meno'), resta };
  }

  const api = { capisci, LUNGO, liscio, NUMERI };   // liscio e NUMERI servono anche a racconto.js
  if (typeof module === 'object') module.exports = api; else root.Parole = api;
})(this);
