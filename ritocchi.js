// «Che cosa cambieresti?»: una frase scritta guardando le proposte ("belli, ma meno cari e non in Albania") diventa cambi alle risposte di adesso. Solo testo: la pagina è in crea.js, i viaggi li sceglie abbina.js.
// Legge il telefono, senza rete e senza AI; quello che non capisce crea.js può chiederlo al servizio (chiedere() e offerte(), in fondo), che propone e non cambia niente. Le parole che confrontano ("più corto", "troppo caro") si leggono qui; le risposte dette per intero ("10 giorni ad agosto") le legge racconto.js.
// Non indovina: quello che può voler dire due cose torna in forse, come domanda, e non cambia niente. Prove: strumenti/prova-ritocchi.js. Una frase vera che va storta si aggiunge prima lì.
(function (root) {
  const R = root.Racconto || require('./racconto.js'), P = root.Parole || require('./parole.js');
  // Come il testo, ma liscio e lungo uguale: le posizioni valgono in tutti e due
  const piano = s => [...String(s)].map(c => c.length > 1 ? ' ' : (c.normalize('NFD')[0] || ' ').toLowerCase().replace(/[’`´]/, "'")).join('').slice(0, s.length);
  const PAROLE_N = ['un', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove', 'venti'], NUM = `(\\d{1,2}|una|uno|${[...PAROLE_N].reverse().join('|')})`, numero = w => /^\d/.test(w) ? Number(w) : /^un[ao]?$/.test(w) ? 1 : PAROLE_N.indexOf(w) + 1;
  const DURATA = `${NUM} (giorn[oi]|gg|nott[ei]|settiman[ae])`, giorni = (n, u) => numero(n) * (u[0] === 's' ? 7 : 1) + (u[0] === 'n' ? 1 : 0), MESI = 'gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre';
  const TROPPO = '(?:tropp[oaie]|eccessivament\\w+|esageratament\\w+|un po(?:\'|co)? tropp[oaie]|un filo|parecchio|un po(?:\'|co)?)';
  const CARI = '(?:car[oaie]|costos[oaie]|dispendios[oaie]|salat[oaie]|cari?ssim[oaie])', FATICOSI = '(?:faticos\\w+|stancant\\w+|impegnativ\\w+|dur[oaie]|pesant[ei]|tost[oaie]|sfiancant\\w+|massacrant\\w+)', CALMI = '(?:rilassat\\w+|rilassant\\w+|tranquill\\w+|riposant\\w+|legger[oaie]|soft|facil[ei]|calm[oaie]|easy|slow)';
  const MACCHINA = '(?:macchina|auto|guida|guidare|strada|volante|ore di guida|ore di macchina|ore in (?:auto|macchina)|chilometri|km)', POSTI_SELVAGGI = '(?:selvagg\\w+|avventuros\\w+|isolat\\w+|sperdut\\w+|spartan\\w+|wild|estrem\\w+|remot\\w+|rustic\\w+)';
  // Ogni regola: [parole, che cosa cambia, di quanto]. L'ordine conta: chi legge prima copre le sue parole
  const D = (k, v) => ({ k, v }), REGOLE = [
    // giorni: un limite cambia solo se adesso si è oltre
    [`\\b(?:non (?:(?:ho|abbiamo|posso|possiamo|possiam|riesco|riusciamo|vorrei|vorremmo|voglio|vogliamo)(?: a)?(?: (?:fare|stare|prendere|restare|via|stare via))* )?(?:piu di|oltre|piu che|che)|al massimo|massimo|max|fino a|mai piu di|(?:non )?superare i|entro i?) ${DURATA}\\b|\\bpiu di ${DURATA} (?:non|nn)\\b(?: \\w+){0,2}|\\b${DURATA} (?:al massimo|massimo|max|non di piu)\\b`, (m, r) => ({ k: 'giorni', a: Math.min(r.giorni, giorni(m[1] || m[3] || m[5], m[2] || m[4] || m[6])) })],
    [`\\b(?:almeno|minimo|non meno di) ${DURATA}\\b(?! d[i'])`, (m, r) => ({ k: 'giorni', a: Math.max(r.giorni, giorni(m[1], m[2])) })],
    [`\\b(?:(?:facciamo)(?:ne|li)?|farne|farli|famone|portiam\\w+ a|arriviamo a) ${NUM}(?= ?(?:giorni|$|[.,;!?]))(?: giorni)?`, m => ({ k: 'giorni', a: numero(m[1]) })],
    [`\\b${NUM} mes[ei] (prima|dopo|piu tardi|piu avanti|piu in la)\\b`, (m, r) => r.mese && ({ k: 'mese', a: (r.mese - 1 + (m[2] === 'prima' ? -1 : 1) * numero(m[1]) + 24) % 12 + 1 })],
    [`\\b(?:${NUM}|un paio di) (giorn\\w+|nott[ei]) (?:(?:in|di|de) (?:meno|piu)|extra)\\b|\\b(?:aggiung\\w+|allung\\w+ di) (?:un altro|altri|ancora)? ?${NUM} giorn[oi]\\b`, m => ({ k: 'giorni', v: (/meno$/.test(m[0]) ? -1 : 1) * (/paio/.test(m[0]) ? 2 : numero(m[1] || m[3])) })],
    [`\\b${DURATA} (?:invece|anziche|al posto|e non)\\b(?: (?:di|che|a|dei|dieci|\\d+|giorni))*`, m => ({ k: 'giorni', a: giorni(m[1], m[2]) })],
    [`\\b(${MESI}) (?:invece|anziche|al posto)(?: (?:di|che|a|ad|del|${MESI}))*\\b`, m => ({ k: 'mese', a: MESI.split('|').indexOf(m[1]) + 1 })],
    [`\\b(?:spost\\w+|anticip\\w+|posticip\\w+|rimand\\w+|partiamo|partire|andiamo|andare)(?: (?:tutto|il viaggio|la partenza|le date|pure|direttamente))? (?:a|ad|in|per|verso) (?:meta |fine |inizio )?(${MESI})\\b`, m => ({ k: 'mese', a: MESI.split('|').indexOf(m[1]) + 1 })],
    ['\\b(?:piu (?:cort|brev)\\w+|meno (?:giorni|lung\\w+)|accorci\\w+|(?:durare?|stare|restare|rimanere|stare via) (?:di )?meno|(?:ridu\\w+|taglia\\w*|diminu\\w+) (?:un po\' )?(?:i |di qualche )?giorn\\w+|giorni (?:sono |mi sembrano |ci sembrano )?(?:un po\' )?tropp\\w+|qualche giorno (?:in|di) meno|meno tempo)\\b', D('giorni', -2)], [`\\b${TROPPO} lung[oaie]\\b|\\blung[oaie] ${TROPPO}\\b|\\btropp[oi] giorni\\b`, D('giorni', -2)],
    ['\\b(?:piu (?:lung\\w+|giorni|tempo)|allung\\w+|(?:durare?|stare|restare|rimanere|stare via) (?:un po\' )?(?:di )?piu(?! \\w+ment|(?: al| in| a) )|(?:aument\\w+|aggiung\\w+) (?:i |qualche )?giorn\\w+|giorni (?:sono |mi sembrano |ci sembrano )?(?:un po\' )?(?:pochi|pochini|pochetti)|qualche giorno (?:in|di) piu)\\b', D('giorni', 2)], [`\\b(?:tropp[oaie]|un po(?:'|co)?) (?:cort|brev)\\w+\\b|\\b(?:cort|brev)[oaie] tropp[oaie]\\b|\\btroppo pochi giorni\\b|\\bpochi giorni\\b`, D('giorni', 2)],
    // soldi
    [`\\bmeno ${CARI}\\b|\\bpiu (?:economic|abbordabil|accessibil|conveni|low ?cost)\\w*(?: cost)?|\\bspend\\w+ (?:un po(?:'|co)? |molto |decisamente )?(?:di )?meno\\b|\\ba buon mercato\\b|\\bnon arriv\\w+ a (?:quell[ae]|quest[ae]|tanto)(?: cifr\\w+)?|\\b(?:alla|di) (?:nostra |mia )?portata\\b|\\bper (?:le )?(?:nostre |mie )?tasche\\b|\\bspennat\\w+|\\b(?:spesa|prezz[oi]|budget|cifra)(?: [a-z']+){0,3} (?:inferior[ei]|uman[oi]|ragionevol[ei]|onest[oi]|minor[ei])\\b|\\bcheap\\b|\\bcost\\w+ (?:un po(?:'|co)? |molto )?(?:di )?meno\\b|\\bmeno (?:soldi|spesa|costi)\\b|\\brisparmi\\w+|\\b(?:abbass|riduc|ridurr|tagli|scend)\\w+ (?:un po(?:'|co)? )?(?:il |la |i |di |con il |col )*(?:budget|prezz[oi]|spes[ae]|cost[oi])\\b|\\bprezz[oi] piu bass[oi]\\b|\\bbudget piu basso\\b`, D('budget', -1)],
    [`\\b${TROPPO} ${CARI}\\b|\\b${CARI} (?:tropp[oaie]|assai|da morire|per noi|per me|per le nostre tasche)\\b|\\bcost\\w+ (?:un po(?:'|co)? )?(?:troppo|un botto|un sacco|una fortuna|parecchio|tanto|uno sproposito|(?:un |n')?occhio)(?: della testa)?\\b|\\btropp[oi] sold[oi]\\b|\\bfuori budget\\b|\\bnon (?:ce li |me li |ce lo |me lo |li )?(?:possiamo|posso) permett\\w+|\\bprezz[oi] (?:tropp[oi] )?(?:alt[oi]|esagerat[oi]|foll[ei])\\b|\\bsfor\\w+ (?:il |col |con il )?budget\\b|\\bche (?:prezzi|mazzata|salasso)\\b`, D('budget', -1)],
    [`\\b(?:ma|pero|(?:peccato)(?: che)?(?: siano| sia)?|(?:non )?(?:sono|e|mi sembrano|mi sembra)(?: davvero| proprio| molto| cosi| veramente| parecchio)?) ${CARI}(?! (?:solo|soltanto))|\\b(?:cari|costosi) (?:pero|purtroppo)\\b|\\bcost\\w+ (?:la meta|poco)\\b|\\b(?:spesa|spese|prezz[oi]|budget|costi) (?:piu )?(?:bass|contenut|ridott|modest)\\w+|\\b(?:siamo|sono) (?:a secco|al verde|in bolletta|squattrinat\\w+)\\b`, m => /^non /.test(m[0]) ? null : D('budget', -1)],
    [`\\bchi se ne (?:frega|importa) (?:di )?(?:quanto cost\\w+|del prezzo|dei soldi)|\\bpag\\w+ (?:la differenza|(?:qualcos\\w+ )?(?:di |in )?piu)\\b|\\balz\\w+ (?:[a-z']+ ){0,5}(?:spesa|budget|prezzo)\\b|\\bspend\\w+ (?:(?:pure|anche|qualcos\\w+|qualche soldo|qualche euro|un po(?:'|co)?|volentieri) )*(?:di |in )?piu\\b|\\b(?:alz|aument)\\w+ (?:un po(?:'|co)? )?(?:il |la )?(?:budget|spesa)\\b|\\bbudget piu alto\\b|\\bpiu (?:lusso|lussuos\\w+|di lusso|di livello|chic|esclusiv\\w+)|\\b(?:va bene|vanno bene|ok|bene) anche (?:se )?(?:cost\\w+ (?:di )?piu|piu car[oaie])\\b|\\bnon badiamo a spese\\b|\\bpiu car[oaie]\\b`, D('budget', 1)],
    // guidare: prima di «auto», che toglie proprio la macchina
    [`\\bmeno (?:ore (?:di|in) )?${MACCHINA}\\b|\\b${TROPP()} ${MACCHINA}\\b|\\bguid\\w+ (?:un po(?:'|co)? |molto )?(?:di )?meno\\b|\\bguid\\w+ (?:troppo|poco|cosi tanto|tanto)\\b|\\btropp[aeio] (?:tempo )?in (?:macchina|auto)\\b|\\bmeno spostamenti\\b|\\b(?:tappe|tragitti|tratte|spostamenti)(?: \\w+)? (?:piu )?(?:brevi|cort[ei])\\b|\\b(?:in )?(?:auto|macchina) (?:vomit|sta mal|soffr)\\w*|\\bmal d'auto\\b`, { voglie: ['guida'] }],
    ['\\bsolo (?:in |con (?:i )?)?(?:tren[oi]|bus|autobus|mezzi|pullman)\\b|\\bpatente (?:l\'ho |ce l\'ho |mi e |e )?(?:scordat|scadut|pers|ritirat)\\w+|\\bsenza (?:l\'|la |una |un\'|usare (?:l\'|la )|noleggiare (?:l\'|la |una |un\')|dover )?(?:auto|macchina|guidare|noleggio|patente)\\b|\\bniente (?:auto|macchina|guida|noleggio)\\b|\\b(?:non|nessuno|nessuna)(?: \\w+){0,2} (?:guid\\w+|patente|noleggi\\w+)\\b|\\bnon (?:mi|ci) serve (?:l\'|la |una |un\')?(?:auto|macchina)\\b|\\b(?:in|col|con il|coi|con i|preferi\\w+ (?:il|i)?|meglio (?:il|i)?|usiamo i|usare i) ?(?:treno|treni|mezzi|mezzi pubblici|autobus|pullman|bus)\\b', { senza: true }],
    ['\\b(?:va bene|ok|bene|possiamo|accettiamo|volendo|anche|si puo|noleggiamo|noleggiare|prendiamo|prendere|guido|guidiamo|guida|guidare)(?: \\w+){0,3} (?:in |con |l\'|la |una |un\'|col |con la |con l\')?(?:auto|macchina|guidare)\\b|\\bcon (?:la |l\'|una |un\')?(?:auto|macchina)\\b|\\b(?:auto|macchina)(?: (?:a noleggio|la|l\'|possiamo|posso|si puo|non|nn|vogliamo|voglio|volendo|anche|magari))* ?(?:prend\\w+|noleggi\\w+|affitt\\w+|guid\\w+|va bene|ok|e un problema)\\b', m => ({ senza: /\b(?:non|nn)\b/.test(m[0]) && !/problema/.test(m[0]) })],
    // clima
    ['\\bpiu (?:al )?cald[oaie]\\b|\\bpiu (?:al )?caldo\\b|\\bmeno fredd[oaie]\\b|\\b(?:soffr\\w+|(?:non|nn) (?:sopport|regg|toller)\\w+) (?:molto |tanto )?(?:il|al|di) freddo\\b|\\bfreddolos[oaie]\\b|\\bin (?:canottiera|maniche corte|costume|infradito)\\b|\\bpiu sole\\b|\\bpiu mite\\b(?=.*fredd)', D('clima', 1)], [`\\b${TROPPO} fredd[oaie]\\b|\\bfa (?:troppo|un po') freddo\\b|\\bfredd[oaie] tropp[oaie]\\b`, D('clima', 1)],
    ['\\b(?:stare |star |andare |(?:posto|posti|zone|zona|luoghi|luogo|aria|clima|temperature) (?:[a-z]+ ){0,3})(?:al |piu )?(?:fresc|frizzant)\\w+|\\bpiu (?:al )?(?:fresc|fredd)\\w+|\\bmeno cald[oaie]\\b|\\b(?:soffr\\w+|(?:non|nn) (?:sopport|regg|toller)\\w+) (?:molto |tanto )?(?:il|al|di) caldo\\b', D('clima', -1)], [`\\b${TROPPO} cald[oaie]\\b|\\bfa (?:troppo|un po') caldo\\b|\\bcald[oaie] tropp[oaie]\\b`, D('clima', -1)],
    // quanto selvaggio
    [`\\bpiu ${POSTI_SELVAGGI}|\\bpiu (?:avventura|autentic\\w+|particolar[ei])\\b|\\bmeno (?:turistic\\w+|turisti|gente|affollat\\w+|folla|battut\\w+|conosciut\\w+|famos\\w+|noti|comod[oaie]|scontat\\w+)\\b|\\b${TROPPO} (?:turistic\\w+|affollat\\w+|turisti|gente|folla|scontat\\w+|comod[oaie])|\\bfuori (?:da(?:lle|i|l)? )?(?:rotte|sentieri|giri|giro)(?: \\w+){0,2}|\\bmeno di massa\\b`, D('selvaggio', 1)],
    [`\\bpiu (?:comod[oaie]|civil\\w+|comfort|comodita)\\b|\\bmeno ${POSTI_SELVAGGI}|\\b${TROPPO} ${POSTI_SELVAGGI}|\\bmeno avventura\\b|\\b(?:letto vero|letti veri|doccia calda|bagno (?:privato|in camera)|(?:un po(?:'|co)?|un minimo|qualche) (?:di )?(?:comodita|comfort)|star\\w* comod\\w+|(?:post[oi]|alloggi\\w*|hotel|alberg\\w+|camer[ae]|lett[oi]|struttur[ae])(?: [a-z]+)? (?:confortevol\\w+|(?:piu|bene) (?:curat|bell|comod|decent|pulit)\\w+))\\b`, D('selvaggio', -1)],
    // fatica
    [`\\bmeno ${FATICOSI}|\\bpiu ${CALMI}|\\bpiu (?:relax|riposo|calma)\\b|\\b${TROPPO} ${FATICOSI}|\\bfaticos[oaie] tropp[oaie]\\b|\\bmeno (?:fatica|cose da fare|sbattimento|corse|di corsa)\\b|\\btroppa fatica\\b|\\bcammin\\w+ (?:di )?meno\\b|\\bmeno (?:camminat\\w+|cammin\\w+|trekking|escursioni|salite)\\b|\\b(?:salit[ae]|camminat[ae]|camminare|scale|trekking|fatica) (?:che )?(?:mi|ci) (?:ammazz|uccid|stanc|sfianc|distrugg|spavent|preoccup)\\w+|\\btropp[oaie] (?:camminat\\w+|cammin\\w+|trekking|escursioni|salite)\\b`, D('fatica', -1)],
    [`\\bpiu ${FATICOSI}|\\bpiu (?:di )?(?:attiv\\w+|sportiv\\w+|moviment\\w+|dinamic\\w+)|\\b${TROPPO} (?:${CALMI}|mosc\\w+|static\\w+)|\\bmeno (?:rilassa\\w+|tranquill\\w+)`, D('fatica', 1)]
  ].map(([s, f]) => [new RegExp(s, 'g'), typeof f === 'function' ? f : () => f]);
  function TROPP() { return '(?:tropp[oaie]|eccessiv[oaie]|tant[oaie])'; }
  // I desideri: "più mare", "anche un po' di mare", "niente musei"
  const COSE = { mare: 'mare|spiagg\\w+|bagn[oi]|costa|tuffi|nuotare|snorkeling|isole|isola', natura: 'natura|montagn\\w+|parch[io](?: naturali)?|panoram\\w+|paesagg\\w+|boschi|foreste|laghi|cascate|verde|animali', citta: 'citta|muse[oi]|storia|cultura|cultural\\w*|borgh[io]|arte|monument\\w+|paesini|templi|chiese|rovine|archeolog\\w+|centri storici', cammini: 'cammino|camminat\\w+|trekking|escursion\\w+|sentier\\w+|passeggiat\\w+|cammini' };
  const PIU = '(?:piu|anche|aggiung\\w+|mett\\w+(?:ci)?|con|(?:manca)(?:no)?|vorre\\w+|vogli\\w+|vogliam\\w+|pref\\w+|qualche|un po(?:\'|co)?(?: piu)?(?: di)?|magari|almeno|mi va|ci va|serve|voglia di|dove c\'e|dove si puo|poc[oaih]+|solo|tutto)', ARTICOLI = '(?: (?:\\d|due|tre|o|quattro|paio|di|del|della|dell\'|dei|delle|il|la|l\'|i|le|lo|un|una|un po(?:\'|co)?|po(?:\'|co)?|qualche|giorn[oi]|bel|bella|belle|bei|piu|al|alla|in|tanto|tanta|tante|tanti|fare|vedere|visitare|qualcosa|anche|e|po\'|una bella|un bel|parte|tappa|tappe|giornata|giornate))*';
  const SI = Object.entries(COSE).map(([k, s]) => [k, new RegExp(`\\b${PIU}${ARTICOLI} ?(?:${s})\\b`, 'g')]), NO = Object.entries(COSE).map(([k, s]) => [k, new RegExp(`\\b(?:meno|al posto|invece|anziche|piuttosto che|niente|nessun\\w*|basta|tropp[oaie]|tolto|togli\\w*|via|senza|evit\\w+)${ARTICOLI} ?(?:${s})\\b|\\b(?:${s})(?: [a-z]+)? (?:in|di) meno\\b|\\b(?:${s}) (?:no|anche no|lasci\\w+(?: [a-z]+){0,2}|non (?:mi|ci) (?:interess\\w+|piac\\w+|va|vanno))\\b`, 'g')]);
  const E_POI = /^(?:,| e| o| ed| oppure)+(?: di| del| della| dei| delle| il| la| le| i| un po(?:'|co)? di| qualche| anche| piu)* ?/;
  const ALTRI = /\b(?:cambia\w*(?: \w+){1,4} (?:proposte|viaggi|mete)|(?:fa\w+|mostra\w*|vedere|vediamo|proponi\w*|dammi|dacci|avete|hai|ci sono|ce ne sono|ne hai|ne avete|cerca\w*|vorre\w+|vogl\w+|prova\w*|trova\w*|passa\w*)(?: \w+){0,3} (?:altr[ioe]|divers[ioe]|qualcos'? ?altro|qualcosa di divers\w+)|(?:altr[ie]|nuov[ie]) (?:tre|viaggi|proposte|idee|opzioni|mete|posti|soluzioni|suggerimenti|alternative|possibilita|destinazioni)|qualcos'? ?altro|qualcosa di (?:completamente |totalmente |tutto )?(?:divers\w+|altro)|altro\?|altr[ie]$|alternative|che (?:barba|noia|pizza|palle|mortorio)(?= *(?:[,.!]|$))|(?:proposte|idee|mete|viaggi) (?:nuov|divers)[ie]|nessun[oa] (?:(?:dei|delle|di) (?:\d|tre|quest\w+|viaggi|proposte)|(?:mi|ci) \w+)|(?:non e che )?non (?:mi|ci) (?:convinc|piac|ispir|entusiasm|dic|attir)\w+|cambia\w* (?:tutto|proposte|viaggi|mete)|niente di (?:tutto )?(?:questo|questi|che)|(?:ne|che) (?:hai |avete )?altr[ie])\b/g;
  // Chi parla del passato, di un altro o per ipotesi non sta chiedendo un cambio
  const PASSATO = /\b(?:l'anno scorso|anno scorso|l'altra volta|l'ultima volta|(?:l')?(?:estate|inverno|volta) scors[ao]|l'altr'anno|anni fa|una volta|quella volta|di solito|(?:era)(?:no)?|eravamo|avevamo|abbiamo (?:speso|fatto|guidato)|siamo stati|ero|(?:voleva)(?:no)?|(?:avevo|avevamo|avendo) (?:paura|timore)|temev\w+|pensav\w+|credev\w+|(?:fosse)(?:ro)?)\b/, UNO_SOLO = /\b(?:a |per )?(?:mi[ao]|nostr[ao]|su[ao]) (?:marit\w+|mogli\w*|ragazz\w+|compagn\w+|figli\w*|mamma|madre|padre|papa|suocer\w+|amic\w+|sorella|fratello|fidanzat\w+)\b/, NON_CONTA = /\bnon (?:e|sono|sembra\w*|mi (?:sembra\w*|pare)|ci (?:sembra\w*|pare)|importa|conta|interessa|fa niente|e un problema|e il problema|c'e problema)\b|\b(?:nessun|nn|non e un|non c'e) problem\w+|\bpazienza\b|\bchissenefrega\b/;
  const NEGA = /\b(?:non|nn|mica|nemmeno|neanche|neppure|senza|niente|mai|ne)(?: [a-z']+){0,3} $/;
  const VIA_PRIMA = /(?:\b(?:non|no|niente|tranne|eccetto|escluso|esclusa|esclud\w+|togli\w*|leva\w*|basta|evit\w+|via|senza|scart\w+|al posto|invece|piuttosto che|meno che|fuorche|salvo|stuf\w+)|\bgia (?:stat|vist|fatt|andat|visitat)\w*|\b(?:conosc\w+|vist\w*|fatt\w*|visitat\w*) (?:gia|bene))(?: (?:di|del|della|dell'|in|a|ad|al|alla|per|l'|la|il|le|i|gli|voglio|vogliamo|vorrei|vorremmo|andare|andiamo|tornare|torniamo|mi|ci|va|interessa|ispira|piace|convince|attira|e|anche|quella|quello|proposta|viaggio|bene|due volte|tre volte|una volta|tante volte|piu volte|spesso))* ?$/, TRA = /^(?:,? (?:e|o|ne|ed|oppure|neanche|nemmeno|e nemmeno)|,)(?: (?:in|a|ad|al|alla|la|il|le|i|gli|per|l'|quella|quello|di|del|della))* ?$/, SI_DOPO = /^,? (?:si\b|ok|va bene|invece si|mi piace|ci piace|perche no)/, VIA_DOPO = /^,?(?: ne (?:ho|abbiamo) abbastanza| (?:mi|ci) ha (?:stufat|annoiat)\w*|(?: (?:che|invece|pero|proprio|purtroppo|ormai|a me|a noi))* ?(?:no\b(?! problem)|anche no\b|esclus\w+|(?:lasci\w+|lasc\w+) (?:stare|perdere|fuori)|bocciat\w+|scartat\w+|fuori\b(?! (?:stagione|mano))|vist[aeio]\b(?! (?:che|le|la|il|i|come)\b)|(?:l'|la |ci |le |li |lo )?(?:abbiamo|ho|siamo|sono|conosc\w+)?(?: \w+)? ?gia (?:vist|fatt|stat|andat|visitat)\w*|(?:l'|la |ci |lo |le )(?:abbiamo|ho|siamo|sono|e) (?:gia )?(?:girat|vist|fatt|visitat|stat|andat)\w*(?: (?:tutt\w|nel \d+|due volte|bene))*|(?:l'|la |ci |lo )?(?:conosc\w+|ho|abbiamo|siamo|sono) gia|ci (?:vado|andiamo|vivo|viviamo|abito|abitiamo|torno|torniamo)\b|non (?:mi|ci) (?:interess|ispir|piac|attir|convinc|va|dic)\w*))/;
  // Un mese che non va bene («tutto tranne agosto», «a luglio fa troppo caldo»), un numero di giorni non obbligatorio, il villaggio turistico: non sono risposte
  const NON_PER_ME = new RegExp(`\\b(?:tranne|eccetto|esclus[oa]|fuorche|meno|salvo)(?: che)?(?: (?:a|ad|in|il mese di))? (?:${MESI})(?:(?:,| e| o)(?: ad?)? (?:${MESI}))*\\b|\\b(?:a|ad|in) (?:${MESI})(?= (?:fa |c'e |ci sono |piove|non |costa |e (?:tropp|pien|alta)))|\\bnon (?:per forza|necessariamente) ${DURATA}\\b|\\bvillaggi\\w* (?:turistic\\w+|vacanz\\w+|con (?:l'|gli )?anima\\w+)`, 'g');
  // «Ne parlo stasera», «richiamo con calma», «non sto dicendo di abbassare il prezzo»: non chiedono niente. «Senza mare non vivo» lo chiede
  const SALUTI = /\b(?:(?:vi |ti |la )?richiam\w+|ne parl\w+|ci pens\w+|vi facc\w+ sapere|ti facci\w+ sapere|(?:non|nn|nessuno)(?: [a-z']+){0,3} (?:dicendo|chiedendo|detto|chiesto|parlato) (?:di|che))\b[^.,;!?]*/g, SENZA_NO = /\bsenza (?:il |la |l'|le |i |un po(?:'|co)? di )?([a-z]+) (?:mi sento|non (?:vivo|viviamo|resisto|posso|possiamo|sto|riesco|parto|partiamo|e vacanza)|muoio)\b/g;
  const CORNICE = /\b(?:e )?se (?:invece )?(?:si )?(?:partissimo|partissi|andassimo|andassi|facessimo|fosse|fossero|provassimo|spostassimo|viaggiassimo|partisse|andasse|facesse)\b|\b(?:spost\w+|anticip\w+|posticip\w+|rimand\w+)(?: (?:tutto|il viaggio|la partenza|le date))?\b|\b(?:(?:non|nn) )?(?:si (?:potrebbe|puo|riesce|riuscirebbe)|potremmo|possiamo|potrei|posso|riusciamo|sarebbe possibile|e possibile)(?: a)? (?:far\w+|partire|andar\w+|spostar\w+|viaggiare)\b/g;
  // «Qual è il più economico?», «il primo è più caro»: parla delle proposte, non chiede di cambiarle
  const COMMENTO = /(?:^| )(?:il|la|l'|i|le)(?: viaggi\w*| propost\w+)? $|\b(?:il|la) (?:prim|second|terz|ultim)[oa](?: \w+)?(?: (?:e|mi sembra|mi pare|sembra|costa|dura))?(?: (?:anche|molto|decisamente|un po(?:'|co)?))? $/, DOMANDA = /(?:^|[.;!?\n]) *(?:e |ma |scusa\w* )*(?:qual ?e|quale|quali|perche|come mai|dov'? ?e|quanto|quanta|quanti|quante|quando|dove|cosa|che differenza|come si|chi) [^.;!?\n]*\?/g;
  const ORDINE = { prim: 0, second: 1, terz: 2 };

  // r: le risposte di adesso. viste: le proposte sullo schermo [{ id, D, … }]. Torna { cambi: [{ k, v, per }], voglie, voglieNo, senza, via: [{ id, per }], altri, forse: [{ k, verso, per }], mete, dubbi, resto }
  function capisci(testo, { cat, r, viste = [], oggi, citta } = {}) {
    const vero = String(testo || '').replace(/(^|\s)\+ ?(?=\p{L})/gu, '$1più ').replace(/(^|\s)- ?(?=\p{L})/gu, '$1meno ').replace(/\s+/g, ' ').trim().slice(0, R.LUNGO), t0 = piano(vero); let t = t0;
    const x = { cambi: [], voglie: [], voglieNo: [], senza: null, via: [], altri: false, forse: [], mete: [], altro: [], dubbi: [] }, copri = (a, z) => { t = t.slice(0, a) + '#'.repeat(z - a) + t.slice(z); }, detto = (a, z) => vero.slice(a, z).trim();
    const pezzo = a => { let i = 0, f = t0.length; for (const m of t0.matchAll(/[;:.!?\n](?!\d)|,|\b(?:ma|pero|invece|anche se)\b/g)) if (m.index + m[0].length <= a) i = m.index + m[0].length; else if (m.index >= a) { f = m.index; break; } return [i, f]; };
    // Un cambio è certo, o è solo possibile. «Non c'è qualcosa di meno caro?» lo chiede; «non accorciatelo» no; «non troppo caro» e «è troppo faticoso per una bambina?» si chiedono indietro
    const peso = (a, z, y) => {
      const [i, f] = pezzo(a), c = t0.slice(i, f), chiede = t0[f] === '?', troppo = /\btropp|\btant/.test(t0.slice(a, z)); if ('senza' in y) { if (NEGA.test(t0.slice(i, a)) && !NON_CONTA.test(c)) y.senza = true; return 'si'; }
      if (/^(?:piu|meno|costa|dura) /.test(t0.slice(a, z)) && !troppo && COMMENTO.test(t0.slice(i, a)) && !/^ (?:possibile|che (?:si puo|potete|c'e|hai|avete))/.test(t0.slice(z))) return 'no';
      if (PASSATO.test(c) || NON_CONTA.test(c) && !chiede) return 'no';
      if (NEGA.test(t0.slice(i, a)) && !(chiede && !troppo)) return !troppo ? 'no' : y.voglie ? 'si' : 'forse';
      if (chiede && troppo) return 'forse';
      return UNO_SOLO.test(c) && /\b(?:ma|pero) (?:io|a me|noi|a noi|per me)\b/.test(t0) ? 'forse' : 'si';
    };
    const metti = (y, a, z) => {
      y = { ...y }; const per = detto(a, z), p = 'a' in y ? 'si' : peso(a, z, y); copri(a, z); if (p === 'no') return;
      if (p === 'forse') { const [i] = pezzo(a), no = t0.slice(i, a).match(NEGA); if (y.k) x.forse.push({ k: y.k, verso: Math.sign(y.v), per: no ? detto(i + no.index, z) : per }); return; }
      if (y.k) x.cambi.push({ ...y, per }); if (y.voglie) for (const k of y.voglie) x.voglie.push({ k, per }); if ('senza' in y) x.senza = { v: y.senza, per };
    };

    for (const m of t0.matchAll(SALUTI)) copri(m.index, m.index + m[0].length);
    for (const m of t0.matchAll(SENZA_NO)) { const k = Object.keys(COSE).find(k => new RegExp(`^(?:${COSE[k]})$`).test(m[1])); if (k) { x.voglie.push({ k, per: detto(m.index, m.index + m[0].length) }); copri(m.index, m.index + m[0].length); } }
    for (const m of t0.matchAll(/\bmeno (?:male)(?: che[^.,;!?]*)?|\bpiu o meno\b|\bne piu ne meno\b/g)) copri(m.index, m.index + m[0].length);
    for (const m of t0.matchAll(DOMANDA)) { x.domanda = true; copri(m.index, m.index + m[0].length); }

    // ——— i posti da lasciare fuori ———
    const nomi = []; let presi = t; for (const L of R.luoghi(cat)) for (const m of presi.matchAll(new RegExp(`\\b${L.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'))) { const a = m.index, z = a + m[0].length; if (presi.slice(a, z).includes('#') || L.maiuscola && !/\p{Lu}/u.test(vero[a])) continue; nomi.push({ L, a, z }); presi = presi.slice(0, a) + '#'.repeat(z - a) + presi.slice(z); }
    nomi.sort((p, q) => p.a - q.a); let ultimo = null; for (const [n, { L, a, z }] of nomi.entries()) {
      const [i] = pezzo(a), dopo = t0.slice(z, z + 45), da = t0.slice(i, a).match(VIA_PRIMA), g = dopo.match(VIA_DOPO), insieme = ultimo !== null && TRA.test(t0.slice(ultimo, a)) && !SI_DOPO.test(dopo) || x.via.length && /^,? (?:pure|anche|idem|lo stesso|uguale|nemmeno|neanche)\b/.test(dopo);
      // «Vietnam, Thailandia e Sri Lanka lasciateli stare»: vale per tutti, se si parla al plurale
      let u = n; while (nomi[u + 1] && TRA.test(t0.slice(nomi[u].z, nomi[u + 1].a))) u++; const tutti = u > n && t0.slice(nomi[u].z, nomi[u].z + 45).match(VIA_DOPO), plurale = tutti && /(?:bocciat[ei]|scartat[ei]|vist[ei]|esclus[ei]|fatt[ei]|visitat[ei]|(?:lasciate|lascia)(?:li|le)\b.*|fuori)$/.test(tutti[0]);
      if (!da && !g && !insieme && !plurale) { ultimo = null; continue; }
      for (const id of L.ids) x.via.push({ id, per: detto(a, z) }); if (!L.ids.length) x.altro.push({ che: 'fuori', per: detto(a, z) }); copri(da ? i + da.index : insieme ? ultimo : a, g ? z + g[0].length : z); ultimo = z;
    }
    // «Il secondo no», «togli il primo»: quel viaggio, non il suo posto
    for (const m of t.matchAll(/\b(?:(?:non|no|togli\w*|via|scart\w+|leva\w*|escludi\w*|elimina\w*) (?:il |la |l')?(prim|second|terz)[oa]\b|(?:il|la) (prim|second|terz)[oa](?: (?:viaggio|proposta))?,? (?:no\b|anche no|non (?:mi|ci) (?:piac|convinc|ispir|interess|dic)\w+|(?:lo |la )?(?:scarto|scartiamo|togli\w*|leva\w*)))/g)) { const o = viste[ORDINE[m[1] || m[2]]]; if (o) { x.via.push({ id: o.id, per: detto(m.index, m.index + m[0].length) }); copri(m.index, m.index + m[0].length); } }

    // ——— i confronti ———
    for (const [q, f] of REGOLE) for (const m of t.matchAll(q)) { const y = !m[0].includes('#') && f(m, r); if (y) metti(y, m.index, m.index + m[0].length); }
    for (const m of t.matchAll(/\bal verde\b(?! (?:di|del|dei|degli))/g)) copri(m.index, m.index + m[0].length);   // il fratello al verde non vuole la natura
    for (const [k, q] of NO) for (const m of t.matchAll(q)) if (!m[0].includes('#')) { const p = PASSATO.test(t0.slice(...pezzo(m.index))); if (!p) x.voglieNo.push({ k, per: detto(m.index, m.index + m[0].length) }); copri(m.index, m.index + m[0].length); }
    for (const [k, q] of SI) for (const m of t.matchAll(q)) if (!m[0].includes('#')) {
      let z = m.index + m[0].length; metti({ voglie: [k] }, m.index, z);
      for (let c; (c = t.slice(z).match(E_POI)); ) { const y = Object.entries(COSE).map(([k2, s]) => [k2, t.slice(z + c[0].length).match(new RegExp(`^(?:${s})\\b`))]).find(([, w]) => w); if (!y) break; const da = z + c[0].length, a = da + y[1][0].length; metti({ voglie: [y[0]] }, da, a); z = a; }   // «più mare e natura»
    }
    for (const m of t.matchAll(ALTRI)) if (!m[0].includes('#') && !/^non e che/.test(m[0])) { x.altri = true; copri(m.index, m.index + m[0].length); }

    // ——— le risposte dette per intero ———
    // «E se partissimo ad agosto?», «spostiamo tutto a ottobre»: conta il mese, non il giro di parole
    for (const m of t0.matchAll(NON_PER_ME)) if (!t.slice(m.index, m.index + m[0].length).includes('#')) copri(m.index, m.index + m[0].length);
    for (let i = 0; i < t0.length; ) { const [a, f] = pezzo(i); if (PASSATO.test(t0.slice(a, f))) copri(a, f); i = Math.max(f, i) + 1; }   // quello che è già successo
    for (const m of t.matchAll(CORNICE)) if (!m[0].includes('#') && !/^nn? |^non /.test(m[0])) copri(m.index, m.index + m[0].length);
    let resto = ''; for (let i = 0; i < vero.length; i++) resto += t[i] === '#' ? (t[i - 1] === '#' ? '' : ' , ') : vero[i];
    if (/[a-z0-9]/i.test(resto.replace(/\b(?:e|ma|il|la|i|un|po)\b/gi, ''))) {
      const y = R.capisci(resto, { cat, oggi, citta }), gia = k => x.cambi.some(c => c.k === k);
      for (const [k, e] of Object.entries(y.r)) if (!gia(k)) x.cambi.push({ k, a: e.v, per: e.per });
      for (const [k, e] of Object.entries(y.aperte)) if (!gia(k) && e.tra.length && e.tra.length < 5 && !e.tra.includes(r[k])) { const lato = [...new Set(e.tra.map(n => Math.sign(n - r[k])))]; if (k !== 'mese' && lato.length === 1) x.cambi.push({ k, a: e.tra.reduce((p, n) => Math.abs(n - r[k]) < Math.abs(p - r[k]) ? n : p), per: e.detto.join(', ') }); else x.forse.push({ k, tra: e.tra, per: e.detto.join(', ') }); }
      if (y.persone) x.persone = y.persone; if (y.citta) x.citta = y.citta; if (y.senza && !x.senza) x.senza = { v: true, per: y.senza.per };
      for (const e of y.altro) if (e.voglie) x.voglie.push(...e.voglie.map(k => ({ k, per: e.per }))); else x.altro.push(e);
      const mostrati = new Set(viste.map(o => o.D.id)); x.mete = y.mete.filter(m => !mostrati.has(m.id) && !x.via.some(v => v.id === m.id)); x.fuori = y.fuori; x.dubbi = y.dubbi.map(pulito).filter(Boolean);
    }
    // Due cose contrarie sulla stessa domanda: si chiede
    for (const k of new Set(x.cambi.map(c => c.k))) { const L = x.cambi.filter(c => c.k === k); if (new Set(L.map(c => 'a' in c ? 'a' + c.a : Math.sign(c.v))).size > 1) { x.cambi = x.cambi.filter(c => c.k !== k); x.forse.push(...L.filter(c => c.v).map(c => ({ k, verso: Math.sign(c.v), per: c.per }))); } else x.cambi = x.cambi.filter(c => c.k !== k || c === L[0]); }
    x.gia = x.cambi.filter(c => c.a !== undefined && c.a === r[c.k]); x.cambi = x.cambi.filter(c => !x.gia.includes(c));
    const uniche = L => L.filter((y, i) => L.findIndex(w => w.k === y.k) === i); x.voglieNo = uniche(x.voglieNo); x.voglie = uniche(x.voglie).filter(y => !x.voglieNo.some(w => w.k === y.k)); x.via = x.via.filter((y, i) => x.via.findIndex(w => w.id === y.id) === i);
    return x;
  }

  // I pezzi non capiti si dicono com'erano scritti, ma solo se dicono qualcosa: «belli ma» e «grazie» no
  const VUOTE = new Set("a ad al alla alle ai allora anche ancora bei bel bella belle belli bellissimi bello bene buonasera buongiorno c'e che chiedo ci ciao come comunque con cosi da dei del della di direi e e' ecco ed era facciamo fare grazie ha ho i il in invece io la le lei li lo loro ma magari me meglio mi mille molto ne nemmeno no noi non o ok oppure pero per perfetti perfetto piu po poi preferirei preferiremmo pure qualche qualcosa quelli questi questo scusa scusate se senza si sia siamo sono sarebbe solo tanto ti troppo tutti tutto un un' una va vi vorrei vorremmo voglio vogliamo".split(' '));
  const pulito = s => { const y = s.replace(/^[\s,.;:!?…]+|[\s,.;:!?…]+$/g, '').replace(/(?:\s*,)+\s*/g, ', '); return piano(y).split(/[^a-z0-9']+/).some(w => (w = w.replace(/^'|'$/g, '')).length > 1 && !VUOTE.has(w)) ? y.replace(/^(?:e|ma|però|o|poi)\s+/i, '').replace(/,?\s+(?:e|ma|però|o|un po'|senza|non|con|di|in|a),?$/i, '') : ''; };
  const LIMITI = { budget: [0, 2], clima: [0, 2], selvaggio: [1, 5], fatica: [1, 5] };
  // Le risposte dopo il cambio. fermi: quelle che erano già in fondo ("meno caro" con il budget più basso)
  function applica(r, x, { giorni, viste = [] }) {
    const { libere: L, ...n } = r, libere = { ...L }, fermi = [];
    for (const c of x.cambi) {
      const [a, z] = c.k === 'giorni' ? giorni : c.k === 'mese' ? [1, 12] : LIMITI[c.k], da = c.k in libere ? 3 : r[c.k], v = 'a' in c ? c.a : Math.min(z, Math.max(a, da + c.v)); if (v === r[c.k] && !(c.k in libere)) { fermi.push(c); continue; }
      n[c.k] = v; delete libere[c.k];
    }
    if (Object.keys(libere).length) n.libere = libere;
    if (x.senza) if (x.senza.v) n.senza = true; else delete n.senza;
    const V = [...new Set([...(r.voglie || []), ...x.voglie.map(y => y.k)])].filter(k => !x.voglieNo.some(y => y.k === k)); if (V.length) n.voglie = V; else delete n.voglie;
    const via = [...new Set([...(r.via || []), ...x.via.map(y => y.id), ...(x.altri ? viste.map(o => o.id) : [])])]; if (via.length) n.via = via;
    return { r: n, fermi };
  }

  // ——— quello che resta, per l'AI ———
  // Dopo una frase capita restano spesso solo code ("raga", "purtroppo"): si chiede solo se il pezzo dice qualcosa, perché le domande gratis del giorno sono di tutti. Partono i pezzi di frase dove c'è qualcosa di non capito (interi, da una virgola all'altra: "dopo mezz'ora" da solo non dice niente), senza i dati personali che si riconoscono, e quali cambi sono ancora aperti
  const CODICI = ['budget', 'clima', 'selvaggio', 'fatica', 'giorni'], GUSTI = ['mare', 'natura', 'citta', 'cammini', 'guida'], DICE = s => piano(s).split(/[^a-z]+/).filter(w => w.length > 2 && !VUOTE.has(w)).length;
  function chiedere(x, { cat, r, frase: vera = '' }) {
    if (x.domanda || !x.dubbi.length) return null; const capito = !!(x.cambi.length || x.voglie.length || x.voglieNo.length || x.via.length || x.altri || x.senza || x.forse.length || x.mete.length || x.altro.length || x.persone || x.citta);
    const L = capito ? x.dubbi.filter(d => DICE(d) > 2) : x.dubbi; if (!L.length || !capito && DICE(L.join(' ')) < 2) return null;
    const detti = new Set([...x.cambi, ...x.gia, ...x.forse, ...x.voglie, ...x.voglieNo].map(y => y.k)), mancano = [...CODICI.filter(k => !detti.has(k)), ...GUSTI.filter(k => !detti.has(k) && !(r.voglie || []).includes(k)), ...(x.senza || r.senza ? [] : ['senza']), ...(x.altri || x.via.length ? [] : ['altri'])], P_ = [...new Set(L.flatMap(d => d.split(', ')).filter(d => DICE(d)))], righe = String(vera).split(/[.;:!?,\n]+|\s(?:ma|per\u00f2|pero)\s/i).map(c => c.trim()).filter(c => P_.some(d => c.includes(d))), frase = R.nascondi((righe.length ? righe : L).join(', '), cat).slice(0, 200);
    return DICE(frase) ? { frase, mancano } : null;
  }
  // La risposta, ricontrollata: solo cambi chiesti, con parole che nella frase ci sono. Al massimo due
  function offerte(q, cambi) {
    const liscia = s => ' ' + piano(s).replace(/[^a-z0-9]+/g, ' ').trim() + ' ', F = liscia(q.frase);
    return Object.entries(cambi && typeof cambi === 'object' ? cambi : {}).flatMap(([k, e]) => q.mancano.includes(k) && (e?.v === 1 || e?.v === -1 && CODICI.includes(k)) && typeof e.per === 'string' && liscia(e.per).trim() && F.includes(liscia(e.per)) ? [{ k, v: e.v, per: e.per.trim().slice(0, 80) }] : []).slice(0, 2);
  }
  // Un'offerta toccata diventa un cambio come gli altri
  const daOfferta = ({ k, v, per }) => ({ cambi: CODICI.includes(k) ? [{ k, v: k === 'giorni' ? 2 * v : v, per }] : [], voglie: GUSTI.includes(k) ? [{ k, per }] : [], voglieNo: [], senza: k === 'senza' ? { v: true, per } : null, via: [], altri: k === 'altri' });

  const api = { capisci, applica, chiedere, offerte, daOfferta };
  if (typeof module === 'object') module.exports = api; else root.Ritocchi = api;
})(this);
