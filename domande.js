// «Chiedi al viaggio»: una domanda scritta come viene, e la risposta con le righe che il viaggio ha già. Solo i conti, niente pagina (quella è chiediSheet() in app.js).
// Tutto succede sul telefono, anche senza rete: la domanda non parte e non si salva. Qui non si scrive mai una risposta nuova: si sceglie quale riga far vedere, e se non c'è si dice che non c'è.
// Domande.chiedi(T, testo, { giorno, tappa, sole, casa }) → { sa, manca, fuori, tutto, cerca, risposte: [{ titolo, sotto, righe, vai, ll, tel }] }
//   giorno, tappa: dove si è adesso (null prima e dopo il viaggio). sole(i) → { alba, tramonto }. casa(i) → l'alloggio salvato di quella notte
//   sa: false = il viaggio non lo dice; allora risposte è quello che c'è di più vicino, e manca sono le parole che non ha trovato (fuori: tra queste c'è una cosa da cercare su una mappa). tutto: il posto nominato, quando si fa vedere tutto quello che se ne sa
(function (root) {
  // ——— le parole ———
  const piatto = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[ðđ]/g, 'd').replace(/þ/g, 'th').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ł/g, 'l').replace(/ı/g, 'i').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  // Via le vocali in fondo: treno e treni, lago e laghi, aperta e aperto diventano uguali
  const radice = w => { if (w === 'tempio') return 'templ'; if (w.length < 4 || /\d/.test(w)) return w; if (/ier[aeio]$/.test(w)) return w.slice(0, -1); const x = w.replace(/(iamo|iate|ando|endo|[aei]ndosi|[aei]rsi|[aei]r[cvmt]i|[aei]r[lnm][aeio]|[aeo]no|[aei]r[ae]|[aiu]t[aeio])$/, ''); const y = (x.length > 3 ? x : w).replace(/[aeiou]+$/, '').replace(/([cg])h$/, '$1'); return y.length > 2 ? y : /[aeo]$/.test(w) ? w.slice(0, -1) : w; };   // «bandiere» e «bandiera» sono la stessa, «thai» non è «th»
  // Parole che in una domanda non dicono di che cosa si parla
  const VUOTE = new Set(piatto(`a ad al allo alla ai agli alle da dal dallo dalla dai dagli dalle di del dello della dei degli delle in nel nello nella nei negli nelle su sul sullo sulla sui sugli sulle con per tra fra il lo la i gli le l un uno una un d c n s e o ed od ma se che chi cui non piu meno anche solo ancora gia poi quindi pero oppure come dove dov quando quanto quanta quanti quante quant quale quali qual cosa cose cos perche mi ti ci vi si ne me te noi voi io tu lui lei loro nostro nostra nostri nostre mio mia miei mie vostro suo sua questo questa questi queste quel quello quella quelli quelle qui qua li ecco
    sono sei siamo siete essere stato e era sara saranno sia ho hai ha abbiamo avete hanno avere avra avremo aver puo possiamo posso possono potete poter potere possibile devo deve dobbiamo devono dovete dover bisogna serve servono servira vuole vogliono voglio vorrei volevo vogliamo va vado vai vanno andare andiamo andate vengo venire viene fa fare faccio facciamo fanno fate fatto sta stare stiamo sto stanno dare da dice dire dici sai sapete sapere sapreste so sa c e ce trovo trova trovare troviamo trovano succede capita conviene consigli consigliate consiglia pensate credo
    ciao salve buongiorno buonasera grazie scusa scusate scusi favore piacere cortesia aiuto ok allora senti domanda info informazioni informazione curiosita mica tipo proprio davvero veramente magari circa quasi piu molto molta molti tanto tanta tanti troppo troppa poco poca pochi abbastanza bene male meglio peggio bello bella belli brutto grande piccolo primo prima dopo durante mentre fino entro verso sempre mai ogni tutto tutta tutti tutte altro altra altri altre qualche qualcosa qualcuno niente nessuno nessun stesso stessa
    oggi domani dopodomani ieri stasera stanotte stamattina stamani pomeriggio mattina mattino sera adesso ora ore subito tardi presto giorno giorni giornata volta volte posto posti luogo luoghi zona parte viaggio vacanza gita tappa tappe visita visitare vedere vedo vediamo persona persone testa noi famiglia gente turisti italiani italiano italia zona vicino intorno dintorni li la cosa roba tipo modo caso problema problemi senza dentro fuori sopra sotto davanti eventualmente comunque appena quello momento minuti minuto mezza mezzora oretta paio
    mamma papa padre madre marito moglie mariti mogli fratello sorella amico amica amici amiche compagno compagna fidanzato fidanzata zia zio suocera invece visto normale normali comodo comoda vero vera veri vere giusto giusta sicuramente almeno soltanto tranquilli tranquillo problema sbaglio insomma tipo mentre siccome siamo eravamo vorremmo potremmo dovremmo dovrei potrei potrebbe dovrebbe sarebbe avrei avremmo capire capito capisco significa vuol
    settimana mese anno anni ore due tre quattro cinque sei sette otto nove dieci entrambi entrambe insieme ecc per x ke xke cmq nn qlc pls pero addirittura purtroppo finalmente intanto allora oramai ormai apposta esattamente preciso precisamente possibilmente solito solita
    dall dell all nell sull quest com cos quell no si rispetto ultimo ultima ultimi ultime saremo bicchiere do dai danno sta sto ste sti eh boh tipo
    pure nemmeno neanche neppure scorso scorsa frattempo coi col fin lassu laggiu quassu quaggiu tizio tizi rispetto noialtri ciascuno ognuno vabbe ehi mah ops uffa accidenti normalmente tranne eccetto almeno anzi cosi dappertutto ovunque provare senso tubo pesante basta tristezza senno altrimenti quei quegli esserci starci farci farlo farla farli dirmi dimmi domattina sapermi riesco riesce riusciamo riuscire tocca volessimo potessimo volendo secondo assurda assurdo tremenda tremendo pazzesco pazzesca fantastico incredibile`).split(' '));
  // Parole che aiutano a scegliere la riga, ma che la riga può non avere
  const LEGGERE = /^(lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica|mal$|bere$|bev|beviam|prend|pres[aoi]$|us[aio]|usan|part|tor?n|riparti|lasci|port|ferm|rest|(?:pass)(?!word|aport)|aspett|chied|chiest|compr|vend|mett|mess[oi]|cerc|tenere|tien|teng|usc|entr|sal[iegt]|scend|gir|funzion|vien|veng|vengon|mand|scriv|legg|sent|segu|cambi|inizi|cominc|finisc|finit|rimane|riman|rimast|rend|perd|pers|aspet|pens|cred|ricord|spieg|piac|interess|divert|stanc|importan|necessari|obbligator|valgon|vale|valid|arriv|ragg|raggiung|vicin|lontan|tropp|tant|nuov|vecchi|apposit|divers|division|special|famos|macchin|auto|soldi|euro|spend|trov|sembr|parl|vist|ved|mostr|incontr|sceg|scelt|decid|rischi|convien|bast|manc|avanz|mezz|mett|esist|normal|bagagl|zain|quant|compres|inclus|testa|becc|muov|mov|tocc|punt|garant|blocc|conced|sbrig|organizz|allung|spar|tir[aio]|riesc|riusc|smont|sbarc|acchiapp|azzard|regg|prov[aio]|sogn|guard|accorci|salt|evit|capit|accompagn|lev[aio]|togl|infil|butt|scapp|corr[eio]|sped|aggiung|unir|combin|incastr|sistem|scegl|prefer|merit|esager|imped|obblig|accett|serv|dur[aio]|stuf|cerch|apprez|god|riempi|usufru|approfitt|incontr|scopr|scatt|assagg|bast|avvicin|sfrutt|gest|frega|entr|andat|paur|soffr|preoccup|stanch|stanc|alternativ|ripar|ritard|centr|bord|buon|fiss|onlin|onest|sched|indietr|paes[ei]$|compil|stamp|import|extra|event)/;
  // Un verbo che il viaggio non usa conta poco: chi parla ne ha mille. Un nome che il viaggio non usa conta: è di quello che si chiede
  const VERBO = /[^i](are|ere|ire)$|iare$|(ar|er|ir)([cmtv]i|[lnm][aeio]|sel[aeio]|cel[aeio]|tel[aeio])$|(iamo|iate|ando|endo|assimo|essimo|issimo|erebbe|irebbe|eremo|iremo|erei|irei|[gtdcvlm]ono|[cgdtvz]ano)$/;
  // Parole che per chi chiede sono la stessa: se il viaggio non ha quella scritta, si prova con le altre. La prima è quella dei temi qui sotto
  const GRUPPI = `pedaggio casello caselli|giacca kway impermeabile giaccone giubbotto giubbino piumino mantellina parka antivento|felpa maglione pile golfino cardigan maglia|funivia funicolare cabinovia ovovia teleferica|rotelle carrozzina|bambini bimbo piccolini nipotino nipotina marmocchi pupi|febbre influenza raffreddore tosse febbricitante|medico aspirina tachipirina pastiglie pillole antidolorifico|abbandonato rovina rudere diroccato fatiscente|odore puzza tanfo puzzolente|zolfo uova|chiesa cattedrale duomo basilica santuario|monastero convento abbazia frati monaci monache|bosco foresta giungla selva|folla coda fila ressa calca affollamento affollato|spiaggia lido riva litorale|fondale profondo bassa|temporale diluvio diluvia acquazzone rovescio nubifragio pioggia|nuvole nuvoloso coperto annuvolato|negozio bottega botteghe|vista panorama veduta belvedere|birra birretta birrozza lattina|contanti banconote banconota monete spiccioli moneta|taxi tassi tassista|barca barchetta motoscafo gommone battello|treno trenino|autobus pullman corriera pulman bus|scarpe scarponi sneakers stivali|costume bikini|asciugamano telo|vietato proibito illegale|rubinetto lavandino lavabo|borraccia bottiglia|grotta caverna spelonca|cima vetta sommita|vasca vascona|nuotare sguazzare mollo nuotata|passeggiata camminata scarpinata|gradini scalini scale|ristorante trattoria osteria|destra lato sinistra|bacio baci sbaciucchiano|jeep fuoristrada|cane cagnolino|cammello dromedario|mercato mercatino bancarelle|souvenir regalini ricordini|elettricita corrente|deposito armadietto armadietti|scalzi scalzo|canoa kayak pagaia|guida accompagnatore|orario orari|ghiaccio ghiacciato|neve innevato|strapiombo dirupo precipizio|ponte passerella|quota altitudine|bici bicicletta|scooter motorino moto vespa|noleggiare affittare|morti morirono vittime|auto macchina automobile|commissione prelievo|valigia valigie borsoni trolley valigioni|crema protezione solare|campeggio tenda campeggiare accamparsi`.split('|').map(x => x.split(' '));
  // Una parola scritta male: una lettera cambiata, in più, in meno o scambiata; due nelle parole lunghe
  const lontane = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return 9;
    let p2, p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { const c = a[i - 1] !== b[j - 1]; r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + c); if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1); } p2 = p; p = r; }
    return p[b.length];
  };
  const simile = (w, x) => w === x || w.length > 4 && x.length > 4 && w[0] === x[0] && lontane(w, x, w.length > 8 ? 2 : 1) <= (w.length > 8 ? 2 : 1);
  const parole = s => piatto(s).split(' ').filter(Boolean), piene = s => parole(s).filter(w => !VUOTE.has(w) && w.length > 1 && !/^\d+$/.test(w)).map(radice);
  const CAPO = new Map(GRUPPI.flatMap(G => G.map(x => [radice(x), radice(G[0])]))), largo = s => { const L = piene(s); return new Set(L.concat(L.map(w => CAPO.get(w)).filter(Boolean))); }, ce = (W, w) => W.has(w) || CAPO.has(w) && W.has(CAPO.get(w));
  // Senza lookbehind, che i vecchi iPhone non leggono. «S. Maria» non è la fine di una frase
  const frasi = s => String(s || '').replace(/([^\s.][^\s.]["»)]?[.!?]["»)]?)\s+(?=[A-ZÀ-ÝŁŚŞİ«"0-9])/g, '$1\n').split('\n').map(x => x.trim()).filter(Boolean);
  const unici = L => [...new Set(L)], cap = s => s.replace(/^./, c => c.toUpperCase());

  // ——— di che cosa si può chiedere ———
  // chiede: nella domanda, già piatta. dice: nella riga del viaggio, com'è scritta. dove: t = le tappe, p = le righe del Paese, in quest'ordine. detto: «Il viaggio non dice …»
  const TEMI = [
    { k: 'parcheggio', chiede: /parchegg|parcheg|parcegg|posteggi|lasci\w* (la |l )?(macchina|auto)/, dice: /parchegg|posteggi/i, dove: 'tpz', detto: 'dove si parcheggia' },
    { k: 'acqua', chiede: /\bacqua\b.*(rubinett|potabil|bottigl|bev|bere|compr|trov)|rubinett|potabil|si beve|da bere|borracc|fontanell/, sue: /^(acqua|bev|bere|rubin)/, dice: /rubinetto|potabil|bottiglia|da bere|c'è acqua|\bacqua (e|con sé)|borracc|fontanell/i, dove: 'dptv', detto: 'se l\'acqua si beve' },
    { k: 'mance', chiede: /\bmanc[ei]\b|\bmancia/, dice: /\bmanc(e|ia)\b/i, dove: 'pt', detto: 'come funzionano le mance' },
    { k: 'prese', chiede: /\b(presa|prese|spin[ae]|adattator\w*|corrente|elettric\w*|caricator\w*|caricabatteri\w*|volt)\b|(ri)?caric\w+ (il |la |le |i |l )?(telefon|cellular|batteri|computer|power|pc\b|macchina fotografica|fotocamer)/, dice: /prese? elettric|\bspin[ae]\b|adattator|\d+ volt|corrente elettrica|lamelle|\btipo [A-N]\b/i, dove: 'pv', detto: 'che prese elettriche ci sono' },
    { k: 'internet', chiede: /internet|wi ?fi|\be?sim\b|roaming|\bgiga\b|telefon(o|are|ino)|cellular|prende il tel|\brete\b|segnale|tariffa (del |telefon)|bolletta/, nomi: /password/, dice: /internet|tariff\w* (del |per il )?telefon|offert\w* (del |per il )?telefon|accendere i dati|wi-?fi|\be?SIM\b|roaming|segnale|rete (mobile|del telefono)|telefono non prende|copertura/i, dove: 'pt', detto: 'come funziona Internet' },
    { k: 'soldi', chiede: /contant|banconot|\bmonete\b|spicciol|bancomat|preliev|preleva|carta (di credito|di debito|prepagata)|carte (di credito|si)|con (la )?carta|\bpos\b|\bcarta\b(?! (d|di) (identit|imbarc|arrivo))|\bcarte\b|soldi|satispay|apple pay|cash/, dice: /contant|bancomat|prelev|preliev|carta di credito|carte di credito|con (la )?carta|solo carta|\bcarte\b(?! d'identità)/i, dove: 'tpv', detto: 'come si paga' },
    { k: 'bambini', chiede: /bambin|bimb|figli|neonat|nipot|\bpiccoli\b|passeggin|ragazz|(^|[^\d])(\d|1[0-7]|due|tre|quattro|cinque|sei|sette|otto|nove|dieci) anni\b|ridott/, dice: /bambin|ragazz|under|fino a \d+ anni|sotto i \d+|\d+ anni|ridott/i, dove: 'tp', detto: 'niente per i bambini' },
    { k: 'cani', chiede: /\bcan[ei]\b|cagnolin|animali domestic/, dice: /\bcan[ei]\b|guinzagl/i, dove: 'tp', detto: 'niente sui cani' },
    { k: 'noleggio', chiede: /nolegg|affitt/, dice: /nolegg|affitt/i, dove: 'tpg', detto: 'dove si noleggia' },
    { k: 'droni', chiede: /\bdron[ei]\b/, dice: /\bdron[ei]\b/i, dove: 'pt', detto: 'se si può usare il drone' },
    { k: 'foto', chiede: /fotograf|\bselfie\b|\bflash\b|(fare|scattare) (le |una |delle )?foto|foto si|fare video|filmare/, dice: /fotograf|\bfoto\b/i, dove: 'tp', detto: 'niente sulle foto' },
    { k: 'mangiare', chiede: /dove .*mangi|si mangia|mangiamo|(c e|ci sara|trov\w+) (qualcosa )?(da|per) mangiare|ristorant|\bcen(a|are|iamo|ett\w*)\b|pranz|colazion|\bbar\b|caff[eè]|tipic[oi]|trattori|\bfame\b|specialita|sushi|ramen|pizz|gelat|kebab|celiac|glutin|vegan|vegetar|birreri|\bpub\b|piatt[oi] /, sue: /^(mang|pranz|cen[ae]|cib)/, dice: /ristorant|si mangia|locand|bancarell|street food|specialità|caffè|trattori|\bbar\b|griglie|piatt[oi] |cucina|chioschi|tavern|si (pranza|cena|mangia)|formagg/i, dove: 'tpz', nomi: /sushi|ramen|pizz|gelat|kebab|celiac|glutin|vegan|vegetar|birrer|pub/, detto: 'dove si mangia' },
    { k: 'cibo', chiede: /\bcibo\b|panin|merend|pic ?nic|supermercat|alimentari|(fare|faccio|facciamo) la spesa|da mangiare|portar\w* .*mangi/, sue: /^mang/, nomi: /supermercat/, dice: /\bcibo\b|\bnegozi\b|da mangiare|supermercat|la spesa|si mangia|alimentari|panin/i, dove: 'tpzb', detto: 'niente sul cibo da portare' },
    { k: 'bagni', chiede: /\bwc\b|toilet|gabinett|servizi igien|\bbagno pubblic|\bbagni pubblic|(c e|ci sono) (un |il |i |dei )?bagn[oi]\b/, dice: /toilet|servizi igienici|\bWC\b|\bbagni pubblici/i, dove: 't', detto: 'dove sono i bagni' },
    { k: 'nuotare', chiede: /nuot|fa\w* (il |un )?bagno|bagnarsi|tuff|balneabil|(entra|butta|salta|sta)\w* (a mollo|in acqua)|\bmare\b.*(pericol|calmo|fredd|cald)/, sue: /^(bagn|mar[ei]|moss|agitat|calm|ond[ae])/, dice: /bagno|nuot|tuff|in acqua|correnti|\bonde\b|costume/i, dove: 'tp', detto: 'se si può fare il bagno' },
    { k: 'vestiti', chiede: /\bvest[aeio]\w*|spalle|ginocchi|copert[ae]\b|(testa|capo) copert|veloc?o in testa|\bvelo\b|pantalon|\bscarpe\b|scalz|dress|maniche|indossa|abbigliament/, dice: /spalle|ginocchia|copert[aeio] |\bvelo\b|foulard|scarpe|scalzi|vestiti|abiti|maniche/i, dove: 'tpv', detto: 'come ci si veste' },
    { k: 'fumo', chiede: /fuma|sigarett|svap|vape/, dice: /fumare|fumo\b|sigarett/i, dove: 'pt', detto: 'niente sul fumo' },
    { k: 'alcol', chiede: /alcol|birr|\bvin[oi]\b|ubriac|bere e guid|tasso/, dice: /alcol|birra|\bvino\b/i, dove: 'gpt', detto: 'niente sull\'alcol' },
    { k: 'benzina', chiede: /benzin|carburant|distributor|gasolio|diesel|rifornim|(fare|faccio|facciamo) il pieno/, dice: /benzin|carburant|distributor|il pieno/i, dove: 'gptz', detto: 'dove si fa benzina' },
    { k: 'pedaggi', chiede: /pedagg|vignett|autostrad|\bztl\b|bollino/, dice: /pedagg|vignett|autostrad\w*[^.]*(pag|€|gratis|gratuit)|(pag\w*|gratis|gratuit\w*)[^.]*autostrad|zona a traffico|\bZTL\b/i, dove: 'gpt', detto: 'niente sui pedaggi' },
    { k: 'velocita', chiede: /limit[ei]\b|velocita|quanto veloc|a quanto (si |posso |possiamo |devo )?(puo |deve )?(andare|va\b|correre|tirare|spingere)|autovelox|\bmult[ae]\b|all ora/, dice: /limit|km\/h|velocità|autovelox|\bmult[ae]/i, dove: 'g', detto: 'i limiti di velocità' },
    { k: 'patente', chiede: /patent|guidiamo noi|chi guida|guido io|(dobbiamo|devo|bisogna) guidare/, sue: /^(guid|patent)/, dice: /patent|non si guida/i, dove: 'gpd', detto: 'quale patente serve' },
    { k: 'notte', chiede: /(guid|strad|macchin|\bauto\b).*(\bnotte\b|buio|tramont)|(\bnotte\b|buio|tramont).*(guid|macchin|\bauto\b|strad)/, dice: /di notte|\bbuio\b|con la luce|dopo il tramonto/i, sue: /^(guid|strad|macchin|auto|notte|buio|tramont|sera)/, dove: 'gplt', detto: 'se si può guidare di notte' },
    { k: 'guida', nomi: /^(4x4|sterrat|cintur|gomm)/, chiede: /si guida|guidare|guidano|al contrario|contromano|\bstrad[ae] .*(\bf\b|sterrat|(?:ghiacci)(o|at\w+)\b|chius|brutt|asfalt|buche|strett)|(macchina|auto) (normale|piccola|bassa)|\bfari\b|cintur|\bdestra\b|\bsinistra\b|codice della strada|regole (della strada|di guida|per guidare)|sterrat|\b4x4\b|\bgomme\b/, dice: /./, dove: 'g', detto: 'le regole per guidare' },
    { k: 'documenti', chiede: /document|passaport|\bmodul[oi]\b|(devo|dobbiamo|bisogna|da) (compilare|stampare)|carta (d |di )?identita|\bcie\b|dogana|frontier|confine|schengen/, dice: /passaport|carta d'identità|document|si compila|dogana|frontier|confine|schengen/i, dove: 'dp', detto: 'quali documenti servono' },
    { k: 'visto', chiede: /\b(il|un|serve|servono|ci vuole|per il|fare il|visto) visto\b|visto (per|d|turist|ingress|elettron)|\be ?visa\b|\bvisa\b|\besta\b|\beta\b|tassa d (ingresso|entrata)|carta d arrivo/, dice: /\bvist[oi]\b|e-?visa|ESTA|carta d'arrivo|tassa d'ingresso|\bVisto\b/, dove: 'dp', detto: 'se serve il visto' },
    { k: 'salute', chiede: /vaccin|medic|malari|farmac|ospedal|dottor|assicurazion|tessera sanitaria|zanzar|dengue|malatti|altitudin|febbre|febbric|aspirin|medicin|tachipirin|\btosse\b|mal di (montagna|quota|pancia|mare|testa|gola|denti)|\bteam\b|antibiotic|\bmalat[oai]|sta\w* male|mi fa male/, nomi: /farmac|medic|dottor|ospedal|malari|dengue|zanzar|altitud|assicur/, dice: /vaccin|\bmedic|malaria|farmac|ospedal|assicurazion|tessera sanitaria|zanzar|dengue|febbre|altitudin|quota|rabbia|dissenteria/i, dove: 'dpv', detto: 'niente su questo' },
    { k: 'sicurezza', chiede: /sicur[oai]\b|sicurezza|pericol|rischi|borseg|rubano|furt[oi]|truff|fregat|fregatur|imbrogl|(chied\w*|vuole|vogliono|pretend\w*) .*soldi|tranquill\w+ (di|la) (sera|notte)|(sera|notte) (e |si sta )?tranquill|stare attent/, sue: /^(sold|chied|vuol|tranquill|attent|sera|notte|pretend)/, dice: /sicur|pericol|rischi|borseg|furt[oi]|truff|attenzion|crimin|ufficial|chied\w* soldi|tranquill/i, dove: 'tdpgz', detto: 'niente sui pericoli' },
    { k: 'bagagli', chiede: /deposit|\bbagagl|(lasci|portar|tener|spedir)\w* .*(zain|valigi|bagagl|bors[ae]|\broba\b|cose)|(zain|valigi|bagagl)\w* .*(lasci|spedi)/, sue: /^(zain|valigi|bagagl|bors|roba)/, nomi: /deposit/, dice: /deposit|bagagl|valigi|zain|non si lascia|incustodit|in vista/i, dove: 'tdbp', detto: 'dove si lasciano i bagagli' },
    { k: 'guida_turistica', chiede: /\bguida\b.*(obbligator|serve|privat|turistic|con)|\bsenza guida\b|con (la |una )?guida|guid[ae] (in )?(italian|ingles)|visita guidata|da sol[io]\b|audioguid/, dice: /guida|guidat[ae]|audioguid|da soli/i, dove: 't', detto: 'se serve una guida' },
    { k: 'prenotare', chiede: /prenot|(comprare|prendere|biglietti|acquistare).*(online|prima|anticipo|sito)|in anticipo|per tempo|esaurit|si trova posto|posso gia|da quando (si|li|le|posso)|mettono in vendita/, dice: /prenot|in vendita|giorni prima|si comprano|settimane prima|mesi prima|online|in anticipo|esaurit|posto libero|per tempo/i, dove: 'tnp', detto: 'se bisogna prenotare' },
    { k: 'prezzo', chiede: /\bcost[aoi]\w{0,3}\b|spend|\bpaghiamo|\bpagano|\bpaghi\w*|\bpaga\b|prezz|si paga|pagare|\bpago\b|gratis|gratuit|bigliett|quant e\b|\beuro\b|tariff|\bcaro\b|\bcara\b|sconto|ingresso|entrata|a pagamento/, dice: /€|\d ?\$|\beuro\b|a persona|gratis|gratuit|prezz|\bcosta(no)?\b|si paga|a pagamento|bigliett|tariff|\d (NOK|ISK|EGP|MAD|TRY|THB|JPY|HUF|PLN|CZK|USD|lek|baht|yen|corone|dirham|lire|sterline|zloty|rupie|pesos|colones|soles)\b/i, dove: 't', detto: 'quanto costa' },
    { k: 'partenza', chiede: /entro (che|quale|quando)|a che ora .*(part|muov|usc|ritorn|torn)|quando (dobbiamo |bisogna |conviene )?(part|muov)|a che ora (mi |ci )?convien/, dice: /\bentro le|si parte|\bpresto\b|parte (alle|tra)|parton|prima delle|si torna|conviene muoversi/i, dove: 'btl', detto: 'a che ora si parte' },
    { k: 'orari', chiede: /orari|\b(ri)?apre\b|(ri)?aprono|apert[aoi]|apertur|chiu[ds]\w*|(a|fino a|da|entro) che ora|quanto prima|ogni quanto|quant[ei] (cors|volte|bus|treni)|prossim[oa] (bus|tren|autobus|cors|traghett|battell)|a che ore|che ora|ultimo ingresso|\bquando (apre|chiude|parte|passa|arriva|c e|ci sono)|(ultim|prim|altr)[oai] (bus|tren|autobus|cors|traghett|battell|navett|barc|metro|funivi)\w*(?! (ha|e|va)\b)|(bus|treno|treni|autobus|traghetto|battello|navetta|barca|barche) (dopo|piu tardi|successiv\w)\b/, dice: /apert|\bapre|aprono|chiu[ds]|orari|\b(dalle|alle|fino alle|entro le) \d|ultimo ingresso|si entra|ogni \d+ minuti|ogni (ora|mezz'ora)|\b\d{1,2}[:.]\d\d\b/i, dove: 't', detto: 'gli orari' },
    { k: 'altezza', chiede: /altezza|\bquot[ae]\b|altitudin|quanto e alt|metri (e|sono|sul)|livello del mare/, dice: /\d ?m\b|\d metri|altitudin|\bquota\b/i, dove: 'tps', detto: 'quanto è alto' },
    { k: 'fatica', chiede: /fatic|difficil|dislivell|cammin|a piedi|sentier|salit[ae]|in salita|scalin|gradini|\bscale\b|trekking|escursion|sedia a rotelle|carrozz|disabil|anzian|nonn[aoi]|ginocch\w* mal|quanti (km|chilometri|passi)|tosta|impegnativ|ripid/, dice: /cammin|a piedi|sentier|salit|sale\b|scalin|gradin|scale\b|dislivell|ripid|fatic|facile|difficil|passerell|\bkm\b/i, dove: 't', nomi: /gradin|scalin|scale|carrozz|rotelle/, detto: 'quanto si cammina' },
    { k: 'arrivare', chiede: /(come|dove) (ci |si |ci si )?(arriv|va\b|vado|andiamo|andare|raggiun|sale|salgo|prend)|raggiung|dov e\b|dove si trova|indirizz|\bfermata\b|che strada|\bstrada per|per arrivare|da dove (parte|si parte|partono|si prende|si sale)|dove (parte|partono|si sale|ci si trova|si prende)|punto di (ritrovo|incontro)|\bstazione\b|\bmolo\b|come (ci|si) (va|arriv)/, dice: /arriva|fermata|ferma\b|si sale|si scende|si parte|parte (da|dal|ogni|alle)|partono|metropolitana|autobus|\bbus\b|navetta|\btaxi\b|a piedi|traghetto|raggiung|\bstrada\b|dal centro|vicino|dietro|accanto|di fronte|stazione|\bmolo\b|attracco|terminal/i, dove: 't', detto: 'come ci si arriva' },
    { k: 'durata', chiede: /quanto dura|\bdurata\b|quanto tempo|quanto ci (vuole|si mette|mette|sta|stiamo)|quanto ci si (sta|mette|ferma)|quant[eo] ore|quanto (stiamo|restiamo|ci fermiamo|e lung[oa])|\bdura\b/, dice: /^Circa .*(\bh\b|min)|\bdura\b|durano|minuti|\bor[ae]\b|mezz'ora/i, dove: 't', detto: 'quanto dura' },
    { k: 'periodo', chiede: /si vedono|si vede|si riesce a vedere|avvist|fioritur|periodo|stagion|mese/, dice: /da \w+ a \w+|si vedono|si vede\b|comparire|di solito|stagion|aurora|avvist|\b(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\b/i, dove: 'tps', nomi: /./, detto: 'niente su questo' },
    { k: 'seno', chiede: /\bse (domani|oggi|stasera|piov|c e|non|il|la|l|i|le|ci|chiud|perd|salt|annull|arriv|fa)\b|annullat|cancellat|in ritardo|rimandat|perdiamo|perdo/, dice: /./, dove: 'b', detto: 'che cosa fare in quel caso' },
    { k: 'cose', chiede: /(che )?cos e\b|cosa sono|che (cosa )?e\b|cosa (si vede|c e da vedere|ha di speciale)|parlami|raccont|descri|vale la pena|\bstoria\b|perche (e famos|ci andiamo|andiamo|si chiama)|famos|costruit|quanto e (alt|largh|grand|lung|vecchi|antic)\w*|quanti anni ha|chi (ha|era|l ha)|curiosit/, dice: /./, dove: 'x', detto: 'altro' }
  ];
  const NETTI = new Set(['fumo', 'mance', 'droni', 'acqua', 'prese', 'velocita']);   // argomenti stretti: «fumare in albergo» è già «fumare»
  const TEMA = Object.fromEntries(TEMI.map(t => [t.k, t]));
  // Qualità di una cosa (quanto costa, quando apre): da sole bastano, ma se la domanda nomina anche un argomento conta quello. E chi ne ha una più precisa lascia fuori quella larga
  const QUALITA = new Set(['prezzo', 'orari', 'durata', 'arrivare', 'fatica', 'foto', 'periodo', 'seno', 'prenotare', 'altezza', 'partenza']);
  const FUORI = { mance: ['mangiare', 'prezzo'], documenti: ['prezzo'], internet: ['prezzo'], soldi: ['prezzo'], partenza: ['orari', 'arrivare'], notte: ['guida', 'arrivare'], velocita: ['guida', 'arrivare'], bagagli: ['sicurezza', 'fatica'], alcol: ['mangiare', 'cibo'], altezza: ['cose'], guida: ['arrivare', 'fatica'], acqua: ['mangiare', 'cibo', 'arrivare'], benzina: ['arrivare'], parcheggio: ['arrivare'] };
  const MEZZO = /\b(bus|autobus|pul+man|passaggio|trasferimento|corrier[ae]|tren[oi]|traghett\w*|nav[ei]|barc[ah]e?|battell\w*|aliscaf\w*|metro\w*|tram|funivi[ae]|seggiovi[ae]|cabinovi[ae]|van|minivan|transfer|navett[ae]|taxi|cors[ae]|mezz[oi]|cuccett[ae])\b/;
  const SPECIE = { bus: 'autobus', autobus: 'autobus', pullman: 'autobus', pulman: 'autobus', corriera: 'autobus', treno: 'treno', treni: 'treno', cuccetta: 'treno', cuccette: 'treno', nave: 'traghetto', barca: 'barca', barche: 'barca', battello: 'battello', van: 'minivan', minivan: 'minivan', transfer: 'transfer', navetta: 'navetta', taxi: 'taxi', metro: 'metropolitana', funivia: 'funivia' };
  const MESI = 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split(' '), SETT = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'], CONTA = ['primo', 'secondo', 'terzo', 'quarto', 'quinto', 'sesto', 'settimo', 'ottavo', 'nono', 'decimo'];

  // ——— tutto quello che il viaggio sa, riga per riga ———
  const gia = new WeakMap();
  function indice(T) {
    if (gia.has(T)) return gia.get(T);
    const tappe = [], paese = [], ang = (s, sez, dove, titolo) => frasi(s).forEach(t => paese.push({ t, sez, dove, titolo: titolo || sez }));
    T.days.forEach((d, i) => d.stops.forEach((s, j) => {
      const nome = unici(piene(s.n)), corpo = [...frasi(s.p), ...frasi(s.info), ...(s.avv ? frasi(s.avv) : []), ...(s.mezzi ? frasi(s.mezzi.join(' ')) : []), ...(s.opt?.alt ? frasi(s.opt.alt) : [])];
      if (s.trek) corpo.push(`A piedi: ${[s.trek.km, s.trek.su !== '—' && s.trek.su && `${s.trek.su} di salita`, s.trek.ore, s.trek.diff && s.trek.diff.toLowerCase()].filter(Boolean).join(', ')}.`);
      tappe.push({ i, j, s, nome, corpo: unici(corpo), corsa: s.c === 'passaggio', volo: s.c === 'volo', avv: new Set(frasi(s.avv).filter(t => !/^Apert|\d[:.]\d\d/.test(t))) });
    }));
    (T.sapere || []).forEach(x => ang(x, 'Da sapere', 'p', 'Buono a sapersi'));
    (T.ingresso || []).forEach(([a, b]) => ang(b, a === 'Sicurezza' ? a : 'Documenti', 'd', a));
    (T.guida || []).forEach(x => ang(x, 'Guidare', 'g', `Guidare in ${T.paese}`));
    (T.feste || []).forEach(f => ang(`${f.nome}, ${f.quando}. ${f.testo || ''}`, 'Da sapere', 'p', f.nome));
    (T.valigia || []).forEach(v => paese.push({ t: v[1] + (v[2] ? `: ${v[2]}` : '') + '.', sez: 'Valigia', dove: 'v', titolo: 'In valigia' }));
    if (T.tempo) ang(T.tempo, 'Valigia', 'w', 'Che tempo fa di solito');
    (T.todo || []).forEach(x => { if (!/^(notte|volo|ingresso)/.test(x[0])) paese.push({ t: `${x[1]}. ${x[2] || ''}`.trim(), sez: 'Prenotare', dove: 'n', titolo: 'Da prenotare', id: x[0].replace(/^[gv]-/, '') }); });
    T.days.forEach((d, i) => { [...frasi(d.b).map(t => [t, 'b']), ...frasi(d.lungo).map(t => [t, 'l']), ...(d.sap || []).map(t => [t, 's']), ...[d.letto?.perche, d.letto?.evita, d.letto?.attenti].flatMap(frasi).map(t => [t, 'z']), ...frasi(d.letto?.parcheggio).map(t => [t, 'z', 1])].forEach(([t, q, parc]) => paese.push({ t, i, parc, dove: q, titolo: `Giorno ${i + 1} · ${d.t}` })); });
    // Quanto è rara una parola: quelle dei nomi pesano di più
    const conta = {}, voci = [...tappe.map(x => x.corpo.join(' ') + ' ' + x.s.n), ...paese.map(x => x.t)].map(t => { const L = unici(piene(t)); L.forEach(w => conta[w] = (conta[w] || 0) + 1); return L; });
    const peso = w => Math.log(1 + voci.length / (conta[w] || .5)), vocab = Object.keys(conta);
    paese.forEach(x => { x.w = new Set(piene(x.t + ' ' + x.titolo)); }); tappe.forEach(x => { x.w = new Set(piene(x.corpo.join(' ') + ' ' + x.s.n)); });
    const I = { tappe, paese, peso, vocab, conta, nomi: new Set(tappe.flatMap(x => x.nome)), basiDi: T.days.map(d => piene(d.base)), basi: new Set(T.days.flatMap(d => piene(d.base))) }; gia.set(T, I); return I;
  }

  // ——— la domanda ———
  function leggi(T, I, testo, ctx) {
    // «Vicino all'albergo» dice dove, non che cosa
    const q0 = piatto(testo).replace(/\bk way\b/g, 'kway').replace(/luci del nord/g, 'aurora boreale').replace(/domattina/g, 'domani mattina').replace(/\bin orario\b/g, 'puntuale').replace(/\bal chiuso\b/g, 'al coperto').replace(/\brest\w+ a piedi\b/g, 'restiamo bloccati').replace(/(vicin[oa]|attorno|intorno|nei pressi|a due passi) (a|al|all|da|dal|dall) (hotel|albergo|alloggio|casa|dove dormiamo|noi)/g, 'vicino').replace(/\s+/g, ' ');
    const q0q = q0.split(' ').map(w => { const r = radice(w); if (w.length < 3 || VUOTE.has(w) || I.conta[r]) return w; const G = GRUPPI.find(G => G.some(x => radice(x) === r)); return G ? G.find(x => I.conta[radice(x)]) || G[0] : w; }).join(' '), W = q0q.split(' '), g = ctx.giorno, N = T.days.length, giorni = new Set();
    let q = q0q, oltre = false; const metti = i => { if (i >= 0 && i < N) giorni.add(i); else oltre = true; };
    // «Oggi, anzi no, domani»: vale quello che viene dopo
    const tutta = q, dopoAnzi = tutta.split(/\banzi\b/).pop(); q = /\b(oggi|stasera|stamattina|domani|dopodomani|giorno|lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica)\b/.test(dopoAnzi) ? dopoAnzi : tutta;
    if (g != null) { if (/\b(oggi|stasera|stanotte|stamattin\w|stamani|adesso|pomeriggio|questa (sera|notte|mattina))\b/.test(q)) metti(g); if (/\bdomani\b/.test(q)) metti(g + 1); if (/dopodomani/.test(q)) metti(g + 2); if (/\bieri\b/.test(q)) metti(g - 1); }
    for (const m of q.matchAll(/\bgiorno (\d{1,2})\b|\b(\d{1,2}) giorno\b/g)) metti(+(m[1] || m[2]) - 1);
    CONTA.forEach((c, k) => { if (RegExp(`\\b${c} giorno|giorno ${c}\\b|${c.slice(0, -1)}a (notte|sera|giornata|tappa)`).test(q)) metti(k); });
    if (/\bultim[oa] (giorno|notte|sera|giornata|tappa)|giorno del (ritorno|rientro)/.test(q)) metti(/notte|sera/.test(q) ? N - 2 : N - 1);
    if (/quando arriviamo|all arrivo|appena (arriv|atterr)|giorno dell arrivo/.test(q)) metti(0);
    for (const m of q.matchAll(RegExp(`\\b(\\d{1,2})(?: di)? (${MESI.join('|')}|\\d{1,2})\\b`, 'g'))) { const mm = MESI.indexOf(m[2]) + 1 || +m[2], k = T.days.findIndex(d => d.d.slice(5) === `${String(mm).padStart(2, '0')}-${m[1].padStart(2, '0')}`); metti(k); }
    if (!giorni.size) SETT.forEach((s, k) => { if (!RegExp(`\\b${s}\\b`).test(q)) return; const da = g ?? 0, x = T.days.findIndex((d, i) => i >= da && new Date(d.d + 'T12:00:00Z').getUTCDay() === k); metti(x); });
    q = tutta;
    // Le parole che dicono di che cosa si parla, corrette se sono scritte male
    const temiDi = s => TEMI.filter(t => t.chiede.test(s));
    let temi = temiDi(q); const tutti = temi, via = new Set(temi.flatMap(t => FUORI[t.k] || [])); temi = temi.filter(t => !via.has(t.k)); if (temi.length > 1 && /\b(siamo|sono|arriviamo) (gia |un po |tanto )?in ritardo/.test(q)) temi = temi.filter(t => t.k !== 'seno'); if (/\b(non|nn) si ved/.test(q)) temi = temi.filter(t => t.k !== 'periodo');
    const cerca = unici(W.filter(w => !VUOTE.has(w) && w.length > 1 && !/^\d+$/.test(w))), trovate = [], manca = [];
    const nomi = unici(I.tappe.flatMap(x => x.nome).concat(T.days.flatMap(d => piene(d.base)))), corretta = {};
    for (const w of cerca) {
      const r = radice(w);
      if (I.conta[r] || nomi.includes(r)) { trovate.push(r); corretta[w] = r; continue; }
      const n = nomi.find(x => simile(r, x)) || (r.length > 4 && nomi.find(x => x.length > 5 && (x.startsWith(r) || r.startsWith(x)))) || (r.length > 4 && I.vocab.find(x => x.startsWith(r))) || (r.length > 5 && I.vocab.find(x => simile(r, x)));
      if (n) { trovate.push(n); corretta[w] = n; } else manca.push(w);
    }
    // Un tema scritto con un errore: «quanto csota», «parcegio»
    if (!temi.length) { const PAROLE = 'costa prezzo parcheggio orari apre chiude biglietto prenotare passaporto vaccini contanti benzina dormire albergo mangiare ristorante fatica cammina dura'.split(' '); const s = W.map(w => VUOTE.has(w) || w.length < 4 ? w : PAROLE.find(x => lontane(w, x, 2) <= (x.length > 6 ? 2 : 1)) || w).join(' '); if (s !== q) temi = temiDi(s); }
    // «Soffro di vertigini», «io ho paura»: racconta di chi chiede. Le parole che il viaggio non conosce, lì, non contano
    const pezzi = String(testo).split(/[.,;:!?\n]+|\s(?=(?:io|noi|che|perch[eé]|siccome|ma|e) (?:io |noi )?(?:ho|abbiamo|sono|siamo|soffr\w+)\s)/i).map(piatto).filter(Boolean), diSe = pezzi.filter(x => /^(?:(?:e|ma|che|perche|siccome|io|noi|poi|visto|guarda|senti|scusa) )*(?:ho|abbiamo|sono|siamo|soffr\w+|mi[ao] [a-z]+ (?:ha|e|soffr\w+|non|vuole|dice)|i miei [a-z]+ (?:hanno|sono))\b/.test(x)), contorno = new Set(diSe.length < pezzi.length ? diSe.filter(x => !/\bmal\b|\bmale\b|febbr|dolor|nause|tosse|sangu|pers[oaie]\b|rubat|rott[oaie]\b|\b(ho|abbiamo) [a-z]*(at|ut|it|tt|rs|st|es|os|us)o\b/.test(x)).flatMap(x => x.split(' ')) : []);
    // Il paese dove si dorme dice dove, non che cosa: «la funicolare a Bergen»
    const inBase = trovate.filter(w => I.basi.has(w)), basi = inBase.length ? T.days.map((d, i) => i).filter(i => inBase.some(w => I.basiDi[i].includes(w))) : [];
    const suoi = new Set(piene(T.paese)); return { q, intera: q, W, contorno, basi, oltre: oltre && !giorni.size, giorni: [...giorni], temi, tutti: tutti.concat(temi), trovate: trovate.filter(w => !suoi.has(w)), manca, corretta, mezzo: MEZZO.test(q), qui: /\b(qui|qua|questo posto|questa (tappa|visita)|adesso|dove siamo)\b/.test(q) };
  }
  // Quali tappe nomina la domanda. Le parole di tutti i giorni («la cascata», «il museo») scelgono la più vicina
  const COMUNI = new Set(piene('cascata cascate grotta museo castello chiesa cattedrale spiaggia mare isola lago parco faro ponte porto villaggio paese citta centro storico torre tempio templi moschea piazza mercato vulcano ghiacciaio canyon sentiero giro escursione barca battello traghetto treno autobus bus minivan aereo notte arrivo rientro ritorno stazione aeroporto nazionale vecchia vecchio antico antica rovine terme punto panoramico montagna fiume baia casa case strada'));
  const VAGHE = new Set(piene('arrivo rientro ritorno notte giro centro casa strada nazionale montagna punto escursione'));
  function luoghi(T, I, Q, ctx) {
    const R = [], g = ctx.giorno ?? -1, specie = Q.W.map(w => SPECIE[w]).filter(Boolean).map(radice);
    for (const x of I.tappe) {
      const giuste = x.nome.filter(n => Q.trovate.includes(n)), quasi = giuste.length / x.nome.length > .7, proprie = giuste.filter(n => !COMUNI.has(n) && (x.corsa && Q.mezzo || quasi || !I.basi.has(n)));
      if (x.volo && !/\bvol[oi]\b|arriv|atterr|aere|rientr|ritorn|ripart|parten|imbarc/.test(Q.q)) continue;
      if (giuste.every(n => VAGHE.has(n)) && !specie.some(s => x.nome.includes(s))) continue;
      let p = proprie.reduce((a, n) => a + 3 + I.peso(n), 0) + (giuste.length - proprie.length) * 1.5 + proprie.length / Math.max(1, x.nome.filter(n => !COMUNI.has(n)).length) * 3;
      if (x.corsa) p += Q.mezzo ? 5 + (specie.some(s => x.nome.includes(s)) ? 3 : 0) : -4; else if (Q.mezzo && !specie.some(s => x.nome.includes(s))) p -= 2;
      // «Il treno per Osaka» è quello che ci arriva, «da Osaka» quello che ne parte
      if (proprie.length && Q.W.some(w => w.length > 4 && piatto(x.s.n).split(' ').includes(w) && !COMUNI.has(radice(w)))) p += 1.5;
      if (x.corsa && Q.mezzo && proprie.length) { const [, da, a] = piatto(x.s.n).match(/ d(?:a|al|alla|all|allo|ai) (.+) (?:a|ad|al|alla|all|allo|ai) (.+)$/) || []; if (a) { const verso = piene(a).some(n => RegExp(`\\b(a|ad|per|fino a|fino ad|verso|all|alla|al) ([a-z]+ )?${n}`).test(Q.q)), via = piene(da).some(n => RegExp(`\\b(da|dal|dalla|dall) ([a-z]+ )?${n}`).test(Q.q)); p += verso ? 4 : 0; p += via ? 4 : 0; } }
      if (Q.giorni.length) p += Q.giorni.includes(x.i) ? 4 : -2; else if (x.i === g) p += 1.5; else if (Q.basi.length && !x.corsa) p += Q.basi.includes(x.i) ? 1 : -1;
      // Il nome scritto quasi per intero vince su tutto
      if (x.nome.length > 1 && giuste.length / x.nome.length > .7) p += 14;
      if (p > 0) R.push({ x, p, propria: proprie.length > 0, v: x.i < g ? 50 + x.i : x.i - g });
    }
    if (!R.length) return [];
    R.sort((a, b) => b.p - a.p || a.v - b.v);
    const alto = R[0].p, L = R.filter(r => r.p >= alto - 1.2);
    if (R[0].x.corsa && !R[0].propria && g >= 0) { const v = R.find(r => r.x.i === g && !r.x.corsa && !r.x.volo && !L.includes(r)) || (x => x && { x, p: 1, propria: false, v: 0 })(I.tappe.find(x => x.i === g && !x.corsa && !x.volo && x.nome.some(n => Q.trovate.includes(n) && !specie.includes(n)))); if (v) return [L.find(r => r.x.i === g) || L[0], v]; }
    // «La barca per l'isola»: anche la corsa che ci porta, dove c'è scritto come si paga
    if (Q.mezzo && !R[0].x.corsa && !R[0].x.volo) { const y = I.tappe.find(x => x.corsa && x.i === R[0].x.i && x.j < R[0].x.j && x.nome.some(n => !COMUNI.has(n) && !I.basi.has(n) && R[0].x.nome.includes(n))); if (y) return [L[0], { x: y, p: L[0].p, propria: L[0].propria, v: L[0].v }]; }
    return R[0].propria ? L.slice(0, 3) : L.sort((a, b) => a.v - b.v).slice(0, Q.giorni.length ? 3 : 2);
  }

  // ——— le risposte ———
  // Quello che può andare storto: come lo dice chi è lì (q, già piatta) e come lo dice il piano B (b, com'è scritto)
  const CHE_FARE = /\b(adesso|e ora|(che|cosa|come) (si fa|facciamo|fare|faccio|si puo fare|(possiamo|posso|potremmo) fare)|alternativ\w*|da dove (passiamo|si passa)|invece|dove (andiamo|si va|ci ripariamo|possiamo)|piano b|lo stesso|saliamo|andiamo|conviene|come accorciamo|ha senso)\b/;
  const GUAI = [{ q: /piov|piogg|diluvi|temporal|acquazzon|rovesci|nubifrag|tempo (e |fa )?(brutto|schifo|pessimo)|brutto tempo|maltempo|\btuon|fulmin|grandin/, tempo: 1, b: /piogg|piov|brutto|maltempo|bagnat|tuoni|temporal/i }, { q: /nevic|bufera|tormenta/, tempo: 1, b: /\bneve\b|nevic|brutto|maltempo|tormenta/i }, { q: /\bvent[oi]\b|raffic/, tempo: 1, b: /\bvento\b/i }, { q: /nuvol|nebbi|(non|nn) si vede (niente|nulla)|(cielo|tutto) (e )?(tutto )?coperto/, tempo: 1, b: /nuvol|nebbi/i },
    { q: /\b(ha|hanno|han) chiuso\b|\b(chius[oaie]|bloccat[oaie]|sbarrat[oaie]|interrott[oaie])\b(?! (il|la|di|a|al|alle|dalle|dal|domenica|lunedi|martedi)\b)(?!.*\b(quando|a che ora)\b)/, b: /chius|chiud/i }, { q: /\b(pien[oaie]|esaurit[oaie]|finiti i (posti|biglietti)|non c e (piu )?posto)\b/, b: /pien|esaurit/i },
    { q: /(troppo|tropp\w|gran|un|da morire) cald|cald\w (tremend|assurd|bestial|insopport)\w*|caldo (che si muore|da morire)|si (muore|scoppia|crepa) (di |dal )?cald/, tempo: 1, b: /\bcaldo\b|\d gradi|mezzogiorno/i }, { q: /mare (e )?(mosso|agitato|grosso)|\bonde (alte|grosse)/, tempo: 1, b: /mare mosso|\bonde\b/i }, { q: /(non|nn) .*(alzar\w*|svegliar\w*) .*(presto|alle)|dormire di piu|troppo presto|levatacc/, b: /dormire di più|alzarsi/i }, { q: /\bvolo\b.*\b(mattina|presto|sera|tardi)\b/, b: /volo (di |la |alla |in )?(mattina|sera|presto|pomeriggio)/i }, { q: /(arriv|atterr|sbarc)\w* .*(\bnotte\b|mezzanotte|tardi\b|buio)/, b: /di notte|dopo mezzanotte|\btardi\b|\bbuio\b/i }];
  const giornoDi = (T, i) => `Giorno ${i + 1}${T.days[i].d ? `, ${+T.days[i].d.slice(8)} ${MESI[+T.days[i].d.slice(5, 7) - 1]}` : ''}`;
  const tappa = (T, x, righe) => ({ titolo: x.s.n, sotto: giornoDi(T, x.i) + (x.s.h ? ` · alle ${x.s.h}` : ''), righe, vai: { v: 'programma', i: x.i, j: x.j }, ll: x.s.sale || x.s.ll });
  const info = (titolo, righe, s) => ({ titolo, righe: unici(righe), vai: { v: 'info', s } });
  const raggruppa = L => { const M = new Map(); L.forEach(x => { const k = x.titolo; M.has(k) || M.set(k, { ...(x.i == null ? { titolo: x.titolo, vai: { v: 'info', s: x.sez } } : { titolo: x.titolo, vai: { v: 'programma', i: x.i } }), righe: [] }); M.get(k).righe.push(x.t); }); return [...M.values()]; };

  // Domande che hanno una risposta già pronta nei dati, e non in una frase
  function pronte(T, I, Q, ctx, L) {
    const { q, giorni } = Q, D = T.days, N = D.length, g = ctx.giorno, G = giorni.length ? giorni : g != null ? [g] : [];
    const R = [], ha = k => Q.temi.some(t => t.k === k);
    let m;
    // Come si dice
    if (/come si dice|come dico|come si (saluta|ringrazia|chiede)|tradu|in (lingua )?(locale|del posto)|parol[ae] (util|di)|frasi/.test(q) || T.lingua && RegExp(`in ${piatto(T.lingua)}\\b`).test(q)) {
      const F = (T.frasi || []).filter(f => piene(f[1]).concat(parole(f[1])).some(w => w.length > 2 && parole(q.replace(/come si dice|quanto si dice/, '')).some(x => simile(radice(x), radice(w)) && !/^(come|dice|dico|si|parla)$/.test(x))));
      if (T.frasi?.length) return { sa: F.length > 0 || !/come si dice|come dico/.test(q) || !Q.manca.length, R: [info(`In ${T.lingua}`, (F.length ? F : T.frasi).map(f => `${f[1]}: ${f[0]}${f[2] ? ` (si dice «${f[2]}»)` : ''}`), 'Frasi')] };
    }
    if (/che lingua|quale lingua|parlano (inglese|italiano)|si parla\b/.test(q) && T.lingua) { const X = I.paese.filter(x => /inglese|italiano|lingua/i.test(x.t) && x.i == null); return { sa: !/inglese|italiano/.test(q) || X.length > 0, R: [...raggruppa(X), info('La lingua', [`In ${T.paese} si parla ${T.lingua}.`], 'Frasi')] }; }
    // I numeri da chiamare
    if (/sta(re|nno|r)? (molto |tanto |troppo )?male|sent\w* male|svenut|ferit[oai]\b|guardia medica|(numer|telefon|chiam)\w* .*(medic|dottor|ospedal)|(medic|dottor|ospedal|pronto soccorso)\w* .*(numer|telefon|vicin)|emergenz|ambulanz|polizia|pompier|carabinier|soccors|pronto intervento|numer\w* (di|da|per|utili)|chi (chiam|devo chiamare)|chiamare|\b112\b|ambasciat|consolat|(pers|rubat|smarrit)\w* .*(passaport|document|portafogl)|incident|investit[oai]|tamponat|(mi|ci) hanno (derubat|rubat|scippat)|scippat|derubat/.test(q)) {
      // «Il numero per sapere se la barca va»: quello scritto nel posto di oggi, se c'è
      if (/numer|telefon|chiam/.test(q) && !/emergenz|ambulanz|polizia|pompier|carabinier|soccors|male\b|medic|dottor|ospedal|ambasciat|consolat|rubat|pers[oaie]/.test(q)) { const X = (L[0]?.propria ? [L[0].x] : I.tappe.filter(x => G.includes(x.i))).map(x => [x, x.corpo.filter(t => /\+\d\d[ \d]{6,}/.test(t))]).filter(([, t]) => t.length); if (X.length) return { sa: true, sempre: 1, R: [...X.map(([x, t]) => tappa(T, x, t)), { ...info('Numeri di emergenza', T.emergenze.map(([n, w]) => `${n}: ${w}`), 'Emergenze'), tel: T.emergenze }] }; }
      const urto = /investit|tamponat|incident/.test(q) ? raggruppa(I.paese.filter(x => x.i == null && /\burto\b|incident|animale/i.test(x.t) && x.dove === 'g')) : [], locale = /polizia|rubat|derubat|scippat|numer/.test(q) ? raggruppa(I.paese.filter(x => /numero|polizia/i.test(x.t) && /\b\d{3,4}\b/.test(x.t) && x.dove !== 'g')).slice(0, 1) : [];
      const A = T.ambasciata, amb = A && { ...info('Ambasciata e consolato', [A.n, A.ind, A.tel].filter(Boolean), 'Emergenze'), ...(A.tel && { tel: [[A.tel, '']] }) }, docs = /ambasciat|consolat|passaport|document/.test(q);
      const dove = /(c e|ci sono|dove|vicin\w)\b.*(medic|dottor|ospedal|pronto soccorso)|(medic|dottor|ospedal|pronto soccorso)\w* .*vicin/.test(q) && !/numer|chiam/.test(q), oggetto = /(lasciat|dimenticat|pers)[oaie] .*(zain|valigi|bors|telefon|giacc|occhial|macchina fotografica)/.test(q);
      return { sa: !dove && !oggetto, sempre: 1, R: [...urto, ...(docs && amb ? [amb] : []), ...locale, { ...info('Numeri di emergenza', T.emergenze.map(([n, w]) => `${n}: ${w}`), 'Emergenze'), tel: T.emergenze }, ...(!docs && amb ? [amb] : [])] };
    }
    // Quanti euro sono
    const V = T.valuta;
    if (V && V.cod !== 'EUR' && !L[0]?.propria) {
      const S = [V.cod, V.simbolo, ...parole(V.nome)].map(piatto).filter(x => x.length > 1), re = RegExp(`\\b(\\d[\\d ]*)(?: di)? ?(${S.map(radice).join('|')})`);
      if ((m = (/quant|\beuro\b|\bcambi|valgono|\bvale\b|corrispond/.test(q) || parole(q).length < 4) && !(Q.temi.some(t => !QUALITA.has(t.k) && t.k !== 'cose')) && q.match(re)) || (m = /quant\w* (\w+ )?(sono|e|fa|fanno|vale|valgono)\b|in euro/.test(q) && q.match(/\b(\d[\d ]*)\b/))) { m[1] = m[1].trim(); const x = +m[1].replace(/ /g, ''), e = /\beuro\b/.test(q) && !m[2] && RegExp(`${m[1]} euro`).test(q) ? null : x / V.cambio; const nr = n => n.toLocaleString('it-IT', { maximumFractionDigits: n < 100 ? 2 : 0 }); if (x) return { sa: true, R: [info('Il cambio', [e == null ? `${nr(x)} € sono circa ${nr(x * V.cambio)} ${V.simbolo}.` : `${nr(x)} ${V.simbolo} sono circa ${nr(e)} €.`, `Cambio indicativo: 1 € = ${String(V.cambio).replace('.', ',')} ${V.simbolo}`], 'Cambio')] }; }
      if (/cambio\b(?! (treno|bus|autobus))|moneta|valuta|quanto vale|che soldi|quali soldi|si usa l euro|accettano (l |gli )?euro|cambiare (i |gli )?(soldi|euro)/.test(q)) R.push(info('Il cambio', [`Si usano ${V.nome}: 1 € = ${String(V.cambio).replace('.', ',')} ${V.simbolo}, cambio indicativo.`], 'Cambio'));
    } else if (/cambio\b(?! (treno|bus|autobus))|moneta|valuta|si usa l euro|cambiare (i |gli )?(soldi|euro)/.test(q) && V) R.push(info('La moneta', unici([`In ${T.paese} si usa l'euro.`, ...I.paese.filter(x => x.i == null && /(paga|usa)\w* (in |l')euro/i.test(x.t)).map(x => x.t)]), 'Da sapere'));
    if (R.length) return { sa: true, R: [...R, ...raggruppa(I.paese.filter(x => TEMA.soldi.dice.test(x.t) && x.i == null)).slice(0, 2)] };
    // La domenica e i giorni di festa: che cosa resta aperto
    if (/\bdomenica\b|festiv/.test(q) && /negoz|spesa|supermercat|apert|chius/.test(q) && !L.some(r => r.propria)) { const X = I.paese.filter(x => x.i == null && /domenica|festiv/i.test(x.t) && /negoz|supermercat|chius|chiud|apert/i.test(x.t)); if (X.length) return { sa: true, sempre: 1, R: raggruppa(X) }; }
    // Il fuso orario
    if (/fuso|che or[ae] (sono|fa|fanno|hanno|e)\b(?! (il|la|lo|l|le|i)\b)|differenza (di|d) or|or[ae] (di|in) (meno|piu|avanti|indietro)|orologio/.test(q)) {
      const i = G[0] ?? 0, h = T.utc != null && !D[i].tz ? null : D[i].tz || T.tz, off = z => { const t = new Date(D[i].d + 'T12:00:00Z'), f = new Intl.DateTimeFormat('en-GB', { timeZone: z, hour: '2-digit', minute: '2-digit', hourCycle: 'h23', day: '2-digit' }).formatToParts(t), n = k => +f.find(p => p.type === k).value; return n('hour') * 60 + n('minute') + (n('day') - t.getUTCDate()) * 1440; };
      const diff = (h ? off(h) : 720 + T.utc * 60) - off('Europe/Rome'), a = Math.abs(diff), dice = a % 60 ? `${Math.floor(a / 60)} ore e ${a % 60} minuti` : a === 60 ? 'un\'ora' : `${a / 60} ore`;
      return { sa: true, R: [info('Il fuso orario', [diff ? `In ${T.paese} è ${dice} ${diff > 0 ? 'più avanti' : 'più indietro'} che in Italia, nei giorni del viaggio.` : `In ${T.paese} è la stessa ora dell'Italia, nei giorni del viaggio.`, ...D.map(d => d.orologio).filter(Boolean)], 'Da sapere')] };
    }
    // Qualcosa va storto oggi: piove, è chiuso, è pieno, fa troppo caldo. Il piano B di quel giorno, se parla proprio di quello
    const guai = /\bpers[oaie]\b|perdiamo|perdo\b/.test(q) ? [] : GUAI.filter(y => y.q.test(q)), suo = L[0]?.propria && !L[0].x.corsa ? L[0].x.i : null, dove = giorni.length ? giorni : unici(suo == null ? G : [suo, ...G]);
    if (guai.length && dove.length && !Q.temi.some(t => !QUALITA.has(t.k) && !['guida', 'notte', 'cose', 'bambini'].includes(t.k))) {
      const cose = Q.trovate.filter(w => w.length > 3 && !LEGGERE.test(w) && !I.basi.has(w) && !guai.some(y => y.q.test(w) || y.b.test(w))), i = dove.find(i => guai.some(y => y.b.test(D[i].b || ''))) ?? dove.find(i => { const B = new Set(piene(D[i].b)); return cose.some(w => B.has(w)); }), cheFare = CHE_FARE.test(q), ignote = Q.manca.filter(k => !Q.contorno.has(k) && !VERBO.test(k) && !PRONTE.test(k) && !LEGGERE.test(k));
      if (i != null && ignote.length <= (cheFare ? 1 : 0) && (cheFare || !/\b(a che ora|quando|quanto|perche|chi|orari)\b/.test(q))) {
        const y = guai.find(y => y.b.test(D[i].b)) || guai[0], suoi = I.tappe.filter(x => x.i === i && !x.corsa && (!L[0]?.propria || L.some(r => r.x === x))).map(x => [x, x.corpo.filter(t => y.b.test(t) || x.s.opt?.alt === t && L.some(r => r.x === x))]).filter(([, t]) => t.length);
        const suoB = suo == null || suo === i || Q.trovate.some(w => w.length > 4 && piene(D[i].b).some(k => k.startsWith(w)));
        return { sa: suoB && !/in questo momento|proprio adesso|\b(e|sono) (gia )?(apert|chius)\w+ (adesso|ora)$/.test(q), sempre: 1, R: [{ titolo: 'Il piano B', sotto: giornoDi(T, i), righe: [D[i].b], vai: { v: 'programma', i } }, ...suoi.slice(0, 2).map(([x, t]) => tappa(T, x, t))] };
      }
      // Il piano B di oggi parla d'altro (il volo in ritardo, il museo chiuso): non è la risposta. Restano le righe delle visite di oggi e del Paese che parlano di questo; se non ce ne sono, il viaggio non lo dice
      if (i == null && ignote.length <= (cheFare ? 1 : 0) && (cheFare || parole(q).length < 9) && !/\b(a che ora|quando|quanto|perche|chi|orari|di solito|a (gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre))\b/.test(q)) {
        const dice = t => guai.some(y => y.b.test(t.replace(/\b(al|vento) caldo\b/gi, '')) && !/°C|\bgradi\b|giorni al mese|giorno su |\bvol[oi]\b/.test(t)), X = (L[0]?.propria && !L[0].x.corsa ? [L[0].x] : I.tappe.filter(x => dove.includes(x.i))).map(x => [x, x.corpo.filter(dice)]).filter(([, t]) => t.length).map(([x, t]) => tappa(T, x, t)), P = guai.some(y => y.tempo) ? raggruppa(I.paese.filter(x => x.i == null && 'pgd'.includes(x.dove) && dice(x.t))) : [];
        // Un altro giorno nello stesso paese ha un'idea buona anche oggi: si fa vedere, ma come «forse»
        const qua = dove[0], MALE = /piogg|piov|brutto|maltempo|\bvento\b|nuvol|nebbi|temporal/i, simile = !X.length && guai.some(y => y.tempo && !/cald/.test(y.b.source)) && MALE.test(D[qua].b || '');
        if (simile) return { sa: false, sempre: 1, R: [{ titolo: 'Il piano B', sotto: giornoDi(T, qua), righe: [D[qua].b], vai: { v: 'programma', i: qua } }, ...P.slice(0, 1)] };   // per la nebbia non dice niente, per la pioggia sì
        const altro = X.length || P.length || !guai.some(y => y.tempo) ? -1 : D.findIndex((d, j) => j !== qua && d.base && d.base === D[qua].base && guai.some(y => y.b.test(d.b || '')));
        return { sa: guai.some(y => y.tempo) && X.length + P.length > 0, sempre: 1, R: altro >= 0 ? [{ titolo: 'Il piano B di un altro giorno qui', sotto: giornoDi(T, altro), righe: [D[altro].b], vai: { v: 'programma', i: altro } }] : [...X.slice(0, 2), ...P.slice(0, 2)] };
      }
    }
    // Stanchi, o qualcuno non se la sente: che cosa si può lasciare, e che cosa si fa al suo posto
    if (/(saltare|saltiamo|salto|lasciar perdere|rinunci\w+|eliminare|togliere) ?|(non (se la|ce la|me la) (sent|fa)\w*|alternativ|non (vuole|vogliono|vogliamo|voglio|ha voglia|abbiamo voglia|hanno voglia)( di)? (andar|venir|salir|veder|far)\w*)/.test(q) && !Q.temi.some(t => !QUALITA.has(t.k) && !['cose', 'bambini'].includes(t.k))) {
      const X = (L[0]?.propria ? L.map(r => r.x) : I.tappe.filter(x => G.includes(x.i))).filter(x => x.s.opt?.alt); if (X.length) return { sa: true, sempre: 1, R: X.slice(0, 3).map(x => tappa(T, x, frasi(x.s.opt.alt))) };
    }
    // Spostare una visita: lo dice il piano B, quando lo dice
    if (/spostar|rimandar|posticipar|anticipar|invertir|scambiar|cambiar\w* (giorno|ordine)|un altro giorno/.test(q) && !Q.temi.some(t => !QUALITA.has(t.k) && !['cose', 'seno'].includes(t.k))) {
      const i = (L[0]?.propria ? [L[0].x.i] : g != null ? [g] : []).find(i => /spost|scambi|invert|passare a|anticip|riprova|altro giorno|domattina/i.test(D[i].b || '')); if (i != null) return { sa: true, sempre: 1, R: [{ titolo: 'Il piano B', sotto: giornoDi(T, i), righe: [D[i].b], vai: { v: 'programma', i } }] };
    }
    // La corsa persa: il piano B di quel giorno, e la corsa con quello che se ne sa
    if (Q.mezzo && /\b(pers[oaie]|perdiamo|perdo|perdessimo|scappat[oa]|andat[oa] via|(e|era) (gia )?(andat|partit)[oa]|(e|fa|ha|porta) (molto |tanto |un )?(in )?ritardo)\b/.test(q) && !/(siamo|arriviamo) (gia |un po |tanto )?in ritardo/.test(q)) {
      const C = L.filter(r => r.x.corsa).map(r => r.x), S = Q.W.map(w => SPECIE[w]).filter(Boolean), Y = C.length && !(G.length && !C.some(x => G.includes(x.i))) ? C : I.tappe.filter(x => x.corsa && G.includes(x.i) && (!S.length || S.some(s => piatto(x.s.n).includes(s))));
      const i = Y[0]?.i, b = i != null && D[i].b; const tardi = /ritardo/.test(q) && !/pers|andat|partit/.test(q); if (Y.length) return { sa: tardi ? [b, ...Y.flatMap(x => x.corpo)].some(t => /fa\w* tardi|in ritardo/i.test(t || '')) && !/arriva o no|quando arriva|quanto/.test(q) : !!b && MEZZO.test(piatto(b)), sempre: tardi, R: [...(b ? [{ titolo: 'Il piano B', sotto: giornoDi(T, i), righe: [b], vai: { v: 'programma', i } }] : []), ...Y.slice(0, 2).map(x => tappa(T, x, x.corpo))] };
      if (tardi) return { sa: false, sempre: 1, R: C.slice(0, 1).map(x => tappa(T, x, x.corpo)) };
    }
    // Dall'aeroporto: il taxi e gli altri mezzi, scritti all'arrivo
    if (Q.mezzo && (/(dall|dell) aeroport|atterr|sbarc/.test(q) || g === 0 && !/aeroport/.test(q) && !L.some(r => r.propria && r.x.corsa)) && !/ritorn|rientr|ripart|ultimo|(per|all) (l )?aeroport/.test(q)) {
      const S = Q.W.map(w => SPECIE[w]).filter(Boolean), Y = I.tappe.filter(x => x.i === 0 && (x.volo || x.corsa) && x.corpo.length && (!S.length || S.some(s => piatto(x.s.n + ' ' + x.corpo.join(' ')).includes(s))));
      if (Y.length) { const t = Y.flatMap(x => x.corpo), qual = Q.temi.filter(t => QUALITA.has(t.k)); return { sa: S.length > 0 && qual.every(k => t.some(r => k.dice.test(r))), R: Y.slice(0, 2).map(x => tappa(T, x, x.corpo)) }; }
    }
    // Quanto si spende oggi: i prezzi delle visite del giorno
    if (/(quanto (si |ci )?spend|quanto (costa|costano|viene|paghiamo)|spesa)/.test(q) && giorni.length && !L.length && !ha('mangiare')) { const X = I.tappe.filter(x => giorni.includes(x.i)).map(x => [x, x.corpo.filter(t => TEMA.prezzo.dice.test(t))]).filter(([, t]) => t.length); if (X.length) return { sa: true, R: X.slice(0, 4).map(([x, t]) => tappa(T, x, t)) }; }
    // Quanto costa tutto
    if (T.costo && /budget|quanto (si )?spend|quanti soldi (servono|porto|portare|ci vogliono)|(costa|costo|viene|spesa).*(tutto|viaggio|al giorno|a testa|totale|vacanza)|(tutto|viaggio|totale).*(costa|costo)/.test(q) && !L.length && !Q.trovate.some(w => I.nomi.has(w)) && !Q.temi.some(t => !QUALITA.has(t.k) && !['soldi', 'cose'].includes(t.k)))
      return { sa: true, R: [info('Quanto costa il viaggio', [T.costo.giorno + '.', T.costo.tutto, ...T.costo.parti.map(([a, b]) => `${a}: ${b} al giorno a persona`), T.costo.nota, T.costo.fuori].filter(Boolean), 'Da sapere')].map(r => ({ ...r, vai: { v: 'programma' } })) };
    // Dove si dorme
    const letto = i => { const d = D[i]; if (!d) return null; const c = ctx.casa?.(i), notte = d.stops.find(s => s.notte); return d.base || c ? { titolo: c ? c.nome : `Si dorme a ${d.base}`, sotto: `${giornoDi(T, i)}${c ? ` · ${d.base}` : ''}`, righe: [c?.indirizzo, !c && d.letto?.zona && `La zona giusta: ${d.letto.zona}.`, !c && d.letto?.perche].filter(Boolean), vai: { v: 'programma', i }, ll: d.ll } : notte ? { titolo: notte.n, sotto: giornoDi(T, i), righe: [notte.notte], vai: { v: 'programma', i, j: d.stops.indexOf(notte) } } : null; };
    if (/dorm[ei]|\bhotel|alberg|alloggi|pernott|\bcamer[ae]\b|b ?b\b|ostell|\bletto\b|dove (siamo|stiamo) (stanotte|stasera|la notte)|passiamo la notte|check ?in|\bnott[ei]\b.*\bdove\b/.test(q) && !/mascherin|treno di notte|\btend[ae]\b|campegg|(in|sulla) (spiaggia|macchina|auto)\b/.test(q) && !Q.temi.some(t => NETTI.has(t.k))) {
      const per = giorni.length ? giorni : g != null && !Q.trovate.some(w => D.some(d => piene(d.base).includes(w))) ? [g] : g != null && !giorni.length && /\btorn|\bo no\b|\bdopo\b/.test(q) ? [g] : D.map((d, i) => i).filter(i => piene(D[i].base).some(w => Q.trovate.includes(w)));
      const X = (per.length ? per : D.map((d, i) => i)).map(i => [i, letto(i)]).filter(([, x]) => x), visti = new Set(), U = X.filter(([i, x]) => { const k = D[i].base || i; if (visti.has(k)) return false; visti.add(k); return true; }).map(([, x]) => x);
      if (U.length) return { sa: !/(quanto|altra notte|notte in piu|di piu|costa|prezz|a che ora|chiude|colazion|parchegg|wi ?fi|telefono|numero)/.test(q), R: per.length ? U.slice(0, 3) : [{ titolo: 'Dove si dorme', righe: D.map((d, i) => d.base && `${giornoDi(T, i)}: ${d.base}`).filter(Boolean), vai: { v: 'programma' } }] };
    }
    // La giornata: che si fa, quanto si guida, a che ora si comincia
    const giornata = i => ({ titolo: D[i].t, sotto: giornoDi(T, i), righe: D[i].stops.map(s => (s.h ? `${s.h} ` : '') + s.n).concat(...frasi(D[i].b).filter(t => (q.match(/\b(pomeriggio|mattina|sera)\b/g) || []).some(w => RegExp(`\\b${w}\\b[^.]*\\b(liber[oa]|vuot[oa])|\\b(vuot|liber)[oa] ${w}|\\b(pomeriggio) vuoto`, 'i').test(t))), D[i].base ? `Si dorme a ${D[i].base}` : []), vai: { v: 'programma', i } });
    if (/quant\w* .*(guid|in (macchina|auto)|di (macchina|auto|strada|viaggio)|\bkm\b|chilometr)|ore di (guida|macchina|auto)|\bkm (facciamo|al giorno|in tutto)|(guid\w+|macchina) (oggi|domani)|(oggi|domani) (si guida|guidiamo|guido)/.test(q) && !ha('velocita') && !ha('notte') && !L.some(r => r.propria && !r.x.corsa && !giorni.length)) {
      const X = (G.length ? G : D.map((d, i) => i)).filter(i => D[i].drive || D[i].km);
      if (X.length) return { sa: true, R: G.length ? X.map(i => ({ titolo: `${D[i].drive ? `Guida: ${D[i].drive}` : ''}${D[i].km ? `${D[i].drive ? ', ' : ''}${D[i].km} km` : ''}`, sotto: giornoDi(T, i), righe: [D[i].lungo, ...frasi(D[i].b).filter(x => /guida|strada/i.test(x))].filter(Boolean), vai: { v: 'programma', i } })) : [{ titolo: 'Quanto si guida', righe: X.map(i => `${giornoDi(T, i)}: ${[D[i].drive, D[i].km && D[i].km + ' km'].filter(Boolean).join(', ')}`), vai: { v: 'programma' } }] };
    }
    // «Quanto manca a Flåm»: il giorno intero, non quello che resta. Si dice, ma non è la risposta esatta
    if (/quanto (manca|dista|e distante|e lontan\w)|quanto ci (mettiamo|vuole) (per |ad |a )?(arriv|raggiung)/.test(q) && Q.basi.length && !L.some(r => r.propria)) { const i = Q.basi.find(i => i >= (g ?? 0) && (D[i].drive || D[i].km)); if (i != null) return { sa: false, forse: 1, R: [{ titolo: `Guida: ${[D[i].drive, D[i].km && D[i].km + ' km'].filter(Boolean).join(', ')}`, sotto: `${giornoDi(T, i)}, tutto il giorno`, righe: [], vai: { v: 'programma', i } }] }; }
    if (/\bvol[oi]\b|\baere[oi]|aeroport|atterr|decoll|imbarc/.test(q) && !Q.mezzo && !ha('bagagli') && !(L[0]?.propria && !L[0].x.volo)) {
      const X = I.tappe.filter(x => x.volo), fine = /ritorn|rientr|torn|ripart|decoll|imbarc|ultimo/.test(q), S = X.filter(x => fine ? x.i === N - 1 : /arriv|atterr|andata/.test(q) ? x.i === 0 : true);
      const anticipo = /(quanto|quante ore) (tempo )?prima|quanto anticipo/.test(q) && [...I.tappe.filter(x => x.i === (g ?? N - 1) || x.volo).map(x => [x, x.corpo.filter(t => /\bor[ae] prima/i.test(t))]).filter(([, t]) => t.length).map(([x, t]) => tappa(T, x, t)), ...raggruppa(I.paese.filter(x => (x.i == null || x.i === (g ?? N - 1)) && /\bor[ae] prima/i.test(x.t)))]; if (anticipo) return { sa: anticipo.length > 0, sempre: 1, R: anticipo };
      if (X.length) { const Y = S.length ? S : X; const vivo = /puntual|ritard|cancellat|\bgate\b|terminal|numero (del|di) volo/.test(q); return { sempre: vivo, sa: !vivo && !(/a che ora|orari|quando/.test(q) && Y.every(x => !x.s.h && !x.corpo.some(t => /\d{1,2}:\d\d/.test(t)))), R: Y.map(x => tappa(T, x, x.corpo)) }; }
    }
    if (/tramont|\balba\b|\bbuio\b|fa notte|\bsole\b.*(spunt|sorg|si vede|c e\b)|spunta il sole|quando fa luce|ore di luce|sole di mezzanotte|sorge/.test(q) && !ha('notte')) {
      const i = G[0] ?? 0, s = ctx.sole?.(i), X = I.paese.filter(x => /tramont|\balba\b|buio|mezzanotte|\bluce\b|\bil sole\b/i.test(x.t) && (x.i == null || G.includes(x.i)));
      const luce = s && (s.tramonto || s.alba || s.testo) ? [{ titolo: 'Il sole', sotto: giornoDi(T, i), righe: [s.testo, s.alba && `Alba alle ${s.alba}`, s.tramonto && `Tramonto alle ${s.tramonto}`].filter(Boolean), vai: { v: 'programma', i } }] : [];
      if (luce.length || X.length) return { sa: true, R: [...luce, ...raggruppa(X).slice(0, 2)] };
    }
    if (/valigia|zaino|bagagli\w* (cosa|serve)|(cosa|che) (mi |ci )?(metto|mettere|mettiamo|porto|portare|portiamo|serve portare|devo portare|ci vuole)|(devo|bisogna|serve|conviene) portar|mi porto|ci portiamo/.test(q) && !ha('bagagli') && !ha('mangiare') && !ha('cibo') && !(L.length && /fredd|cald/.test(q) && !/(cosa|che) (mi |ci )?(port|mett)/.test(q)) || ha('vestiti') && !L.length) {
      const X = I.paese.filter(x => x.dove === 'v'), mie = X.filter(x => Q.trovate.some(w => x.w.has(w))), altri = ha('vestiti') ? I.paese.filter(x => x.i == null && x.dove === 'p' && TEMA.vestiti.dice.test(x.t)) : [];
      if (X.length) return { sa: true, R: [...raggruppa(altri), info('In valigia', (mie.length ? mie : X).map(x => x.t), 'Valigia'), ...raggruppa(I.paese.filter(x => x.dove === 'w'))] };
    }
    if (/\b(mare|acqua)\b.*\b(fredd|cald|gelid|fresc|temperatur|gradi)|(temperatur|gradi)\w* .*\b(mare|acqua)\b/.test(q)) {
      const M = t => /\b(mare|acqua|lago)\b[^.]*(\bgradi\b|°C|fresc|fredd|gelid|\bcald)/i.test(t), X = [...(L[0]?.propria ? [L[0].x] : I.tappe.filter(x => G.includes(x.i))).map(x => [x, x.corpo.filter(M)]).filter(([, t]) => t.length).map(([x, t]) => tappa(T, x, t)), ...raggruppa(I.paese.filter(x => x.i == null && x.dove !== 'v' && M(x.t)))]; if (X.length) return { sa: true, sempre: 1, R: X.slice(0, 3) };
    }
    if (/meteo|piov|pioggia|piogge|temperatur|\bgradi\b|\bfredd[oa]|\bcald[oa]\b|che tempo|tempo (fa|fara|c e|e previsto|brutto)|brutto tempo|maltempo|\bneve\b|nevic|vento|nebbia|\bclima\b|piano b\b|temporale|nuvol|cielo (tutto )?coperto/.test(q)) {
      const B = G.filter(i => D[i].b), brutto = /piov|piogg|brutto|maltempo|piano b|vento|nebbia|nevic|temporale|nuvol|coperto|\bse\b/.test(q), P = brutto ? B.map(i => ({ titolo: 'Il piano B', sotto: giornoDi(T, i), righe: [D[i].b], vai: { v: 'programma', i } })) : [], W = I.paese.filter(x => x.dove === 'w'), X = I.paese.filter(x => x.i == null && x.dove === 'p' && /\btempo\b|piogg|piov|temperatur|°C|vento|neve|caldo|freddo|nebbia|monson/i.test(x.t));
      const chiuso = brutto ? I.tappe.filter(x => G.includes(x.i)).map(x => [x, x.corpo.filter(r => /brutto tempo|(con|quando) (la )?piogg|se piove|al coperto|al chiuso/i.test(r))]).filter(([, r]) => r.length).map(([x, r]) => tappa(T, x, r)) : [];
      const lui = L.length ? L[0].x.corpo.filter(r => /nuvol|nebbia|piogg|piov|vento|sereno|°C|\bfredd|\bcald[oa]\b|fresc|\bneve\b|ghiacci/i.test(r)) : [];
      const tutto = [...(lui.length ? [tappa(T, L[0].x, lui)] : []), ...P, ...chiuso.slice(0, 2), ...raggruppa(W), ...raggruppa(X).slice(0, 1)]; if (tutto.length) return { sa: true, R: tutto };
    }
    if (/\bfest[ae]\b|festiv|capodanno|natale|pasqua|ramadan|ferragosto/.test(q)) {
      const X = I.paese.filter(x => x.i == null && (/\bfest[ae]\b|festiv|capodanno|natale|pasqua|ramadan/i.test(x.t) || (T.feste || []).some(f => f.nome === x.titolo)));
      return { sa: X.length > 0, R: raggruppa(X).slice(0, 3) };
    }
    { const dp = g != null && Q.intera.match(/\b(dopo|prima di|prima del|prima della) (?:il |la |lo |l |i |le |questo |questa )?([a-z]+)\b/), r0 = dp && !VUOTE.has(dp[2]) && radice(dp[2]), rif = r0 && I.tappe.find(x => x.i === g && x.nome.includes(r0)) || r0 && I.tappe.find(x => x.i === g && x.w.has(r0)), v = rif && I.tappe.find(x => x.i === g && x.j === rif.j + (dp[1] === 'dopo' ? 1 : -1));
      if (v && /\b(cosa|che|dove)\b.*\b(c e|si fa|facciamo|vediamo|andiamo|si va|visitiamo|abbiamo)\b/.test(Q.intera)) return { sa: true, sempre: 1, R: [tappa(T, v, v.corpo)] }; }
    if (/prossim|dove (siamo|saremo)|da dove (cominci|inizi)amo|(cosa|che) (ci |mi )?(resta|rimane)|(che|cosa) (altro )?c e da (vedere|fare)|(cosa|che) (si fa|si vede|visitiamo|facciamo|vediamo|prevede|c e (da fare|in programma|oggi|domani|dopo))|programma|\bpoi\b.*\b(dove|cosa)|dove (andiamo|si va)|cosa ci aspetta|\bitinerario|tappe\b|\be dopo\b|dopo (questo|questa|qui|di)/.test(q) && !L.some(r => r.propria)) {
      if (G.length) { const P = g != null && G[0] === g && /prossim|\bpoi\b|dopo/.test(q) && ctx.tappa != null && I.tappe.find(x => x.i === g && x.j === ctx.tappa + 1); return { sa: true, R: [...(P ? [tappa(T, P, P.corpo)] : []), ...G.slice(0, 2).map(giornata)] }; }
      return { sa: true, R: [{ titolo: T.titolo, righe: D.map((d, i) => `${giornoDi(T, i)}: ${d.t}`), vai: { v: 'programma' } }] };
    }
    // Un treno, un autobus, una barca: orari, prezzo e fermata stanno insieme, e si fanno vedere insieme
    const C = Q.mezzo ? L.filter(r => r.x.corsa).map(r => r.x) : [], qual = Q.temi.filter(t => QUALITA.has(t.k));
    if (C.length && L[0].x.corsa && qual.length && !Q.temi.some(t => !QUALITA.has(t.k) && t.k !== 'cose')) {
      const risponde = x => qual.filter(t => x.corpo.some(r => t.dice.test(r)) || x.s.h && /partenza|orari/.test(t.k)).length;
      return { sa: C.some(x => risponde(x) === qual.length), R: C.slice(0, 2).map(x => tappa(T, x, x.corpo)) };
    }
    const T0 = L[0]?.propria ? L[0].x : null;
    if (T0?.s.h && /(a che ora|quando|che giorno|quale giorno) (ci |lo |la |le |li )?(andiamo|siamo|arriviamo|vediamo|visitiamo|abbiamo|facciamo|si va|si visita|tocca|e (il|la|l|lo)\b)/.test(q) && !/apre|chiud|apert|chius/.test(q)) return { sa: true, R: [tappa(T, T0, T0.corpo)] };
    if (/a che ora (ci |si |dobbiamo |devo |ci dobbiamo |bisogna )?(part|svegli|alz|usc|cominc|iniz|inizia)|\bsveglia\b|levatacc|a che ora e la prima/.test(q) && G.length && !L.length && !Q.mezzo) {
      const i = G[0], p = D[i].stops.find(s => s.h); if (p) return { sa: true, R: [{ titolo: `${p.h} ${p.n}`, sotto: `${giornoDi(T, i)}: la prima cosa del giorno`, righe: [D[i].lungo].filter(Boolean), vai: { v: 'programma', i, j: D[i].stops.indexOf(p) }, ll: p.sale || p.ll }] };
    }
    return null;
  }

  // Parole che una risposta pronta usa già: non sono «quello che resta» della domanda
  const PRONTE = /^(copert$|coperto$|ritard|cas[ae]$|dirott|catinell|scivolos|bagnat|andat|alternativ|smett|svegliat|quel|dist[ao]|dorm|hotel|alberg|allogg|pernott|camer|ostell|lett|nott|guid|macchin|auto$|strad|km|chilometr|vol[oi]$|aere|aeroport|atterr|decoll|imbarc|tramont|alba$|buio|luce|sorge|mete|piov|piogg|temperatur|grad|fredd|cald|tempo$|bruttO?|maltemp|nev[ei]|vent|nebbi|clima|piano$|valigi|zain|bagagl|fest|capodann|natale|pasqua|ramadan|prossim|programm|itinerar|svegli|emergenz|ambulanz|polizi|pompier|carabinier|soccors|numer|chiam|ambasciat|consolat|passaport|document|portafogl|rubat|incident|fuso|differenz|orolog|cambi|monet|valut|euro|corone|sold|budget|spend|costa|total|lingu|ingles|italian|parl|frasi|dic|part|alz|inizi|cominc|telefon|indirizz|zon[ae]$|sole?$|spunt|bancomat|carta$|medic|dottor|ospedal|mal[aei]$|serv|bus|autobus|treno|treni|traghett|barc|battell|taxi|metro|navett|passaggio|trasferiment|stazion|fermata|orari|dura|biglietti?$|prenot|programm)/;

  // Quello che il viaggio non ha e una mappa sì. Si cerca una parola fissa vicino al posto, mai le parole di chi scrive
  const FUORI_DI_QUI = [[/farmac|medicin/, 'farmacia', 'una '], [/ospedal|pronto soccorso|medic|dottor|sta\w* male/, 'ospedale', 'un '], [/benzin|carburant|distributor|gasolio|diesel|\bpieno\b/, 'distributore di benzina', 'un '], [/bancomat|preliev|preleva|contant/, 'bancomat', 'un '], [/\bwc\b|toilet|gabinett|servizi igien|\bbagn[oi]\b(?!.*(mare|lago|fare))/, 'bagni pubblici'], [/supermercat|alimentari|la spesa/, 'supermercato', 'un '], [/parchegg|parcegg|posteggi/, 'parcheggio', 'un '], [/lavander|lavare i/, 'lavanderia', 'una '], [/deposit|(lasci|tener)\w* .*(zain|valigi|bagagl)/, 'deposito bagagli', 'un '], [/mangi|ristorant|\bcen(a|are|iamo)\b|pranz|sushi|pizz|\bfame\b/, 'ristoranti']];
  function cercaFuori(T, Q, L, ctx) {
    const che = FUORI_DI_QUI.find(([re]) => re.test(Q.q)); if (!che) return null;
    const x = L[0]?.propria ? L[0].x : null, i = Q.giorni[0] ?? x?.i ?? ctx.giorno, qui = x || (i != null && i === ctx.giorno && ctx.tappa != null ? { s: T.days[i].stops[ctx.tappa] } : null);
    const s = qui?.s && qui.s.c !== 'volo' && qui.s.c !== 'passaggio' ? qui.s : null, d = i != null && T.days[i];
    return s ? { che: che[1], un: che[2] || '', vicino: s.n } : d && d.base ? { che: che[1], un: che[2] || '', vicino: d.base } : null;
  }

  function chiedi(T, testo, ctx = {}) {
    const I = indice(T), Q = leggi(T, I, testo, ctx), L = luoghi(T, I, Q, ctx), g = ctx.giorno;
    // «In feluca al tramonto», «Stegastein, con il bus»: le parole di un nome non sono la domanda
    if (L[0]?.propria && !L[0].x.corsa) { const N = L[0].x.nome, suoi = N.filter(n => !COMUNI.has(n)), giusti = suoi.filter(n => Q.trovate.includes(n)); if (giusti.length > suoi.length / 2) { const q = Q.W.filter(w => !N.includes(Q.corretta[w])).join(' '); if (q) { Q.q = q; Q.temi = Q.temi.filter(t => t.chiede.test(q)); Q.mezzo = MEZZO.test(q); } } }
    if (!Q.q) return { sa: false, manca: [], risposte: [] };
    const di = w => Object.keys(Q.corretta).find(k => Q.corretta[k] === w) || w, temi = Q.temi.filter(t => t.k !== 'cose'), nomi = new Set(L.flatMap(r => r.x.nome)), propria = L[0]?.propria;
    const soldi = new Set(parole(`${T.valuta?.nome || ''} ${T.valuta?.cod || ''}`));
    const delTema = (k, pronta) => pronta ? PRONTE.test(k) || soldi.has(k) : Q.tutti.some(t => (t.chiede.test(k) || t.sue?.test(k)) && !t.nomi?.test(k)) || soldi.has(k);
    // Quello che resta della domanda, tolti il posto e le parole del tema: la risposta ne deve parlare, se no parla d'altro. Le parole che il viaggio non conosce contano anche loro
    const resta = pronta => [...Q.trovate.filter(w => !nomi.has(w) && !(pronta && I.nomi.has(w))).map(w => ({ w, k: di(w), p: Math.min(5, I.peso(w)) })), ...Q.manca.filter(k => !Q.contorno.has(k)).map(k => ({ w: radice(k), k, p: VERBO.test(k) ? 1 : 5, no: 1 }))].filter(x => !delTema(x.k, pronta) && !LEGGERE.test(x.k) && !(L[0]?.x.corsa && MEZZO.test(x.k)));
    const copre = (R, W) => { const tot = R.reduce((a, x) => a + x.p, 0); return tot ? R.reduce((a, x) => a + (!x.no && ce(W, x.w) ? x.p : 0), 0) / tot : 1; };
    const paroleDi = R => largo(R.map(r => [r.titolo, r.vai?.i != null ? T.days[r.vai.i].t : '', ...r.righe].join(' ')).join(' '));
    const fatto = (sa, R, detto, di) => ({ sa: sa && R.length > 0, fuori: Q.manca.some(k => FUORI_DI_QUI.some(([re]) => re.test(k))), ...(di && { tutto: di }), manca: resta(true).filter(x => x.no && !delTema(x.k)).map(x => x.k), risposte: R.slice(0, 4).map(r => ({ ...r, righe: unici(r.righe) })), ...(detto && { detto }), ...((!sa || Q.temi.some(t => t.k === 'mangiare')) && (x => x && { cerca: x })(cercaFuori(T, Q, L, ctx))) });
    const P = pronte(T, I, Q, ctx, L); if (P && /(meglio|conviene) .*cambi/.test(Q.q)) P.sa = false; const basta = P && copre(resta(true), paroleDi(P.R)) >= .5;
    if (P?.sempre) return fatto(P.sa, P.R); if (P?.forse) return fatto(false, P.R);
    // «Domani», l'ultimo giorno: il viaggio è finito
    if (Q.oltre && !L.length) return fatto(false, []);
    if (P && P.sa && basta && !Q.oltre) return fatto(true, P.R);

    // «Dove prelevo?», «meglio cambiare qui o a casa?», «quanto si cammina in tutto»: le righe dicono altro
    const altroChiede = !propria && (/\bdove\b.*(prelev|bancomat|cambi)|(meglio|conviene) .*cambi/.test(Q.q) || /in tutto|in totale/.test(Q.q) && !Q.temi.some(t => t.k === 'prezzo'));
    // Tutte le righe, con un voto: il tema, le parole, il posto, il giorno
    const R = resta(false), qui = Q.qui && !L.length && ctx.tappa != null ? I.tappe.find(x => x.i === g && x.j === ctx.tappa) : null, posti = L.length ? L.map(r => r.x) : qui ? [qui] : [], giorniQ = Q.giorni.length ? Q.giorni : null;
    const deboli = temi.some(t => !QUALITA.has(t.k)), gruppi = new Map(), tutte = Q.trovate.filter(w => !nomi.has(w));
    const vota = (r, x, p) => {
      const tm = temi.filter(t => t.dove.includes(p ? p.dove : 't') && (t.dice.test(r) || t.k === 'sicurezza' && x?.avv.has(r) || p?.parc && t.k === 'parcheggio' || !p && t.k === 'durata' && /^Circa .*(\bh\b|min)/.test(r) || p?.dove === 'd' && piatto(p.titolo).startsWith(t.k.slice(0, 5)) && t.k !== 'documenti')), w = largo(r), nome = x ? x.nome : piene(p.titolo), i = x ? x.i : p.i;
      let v = tm.reduce((a, t) => a + (t.dice.source === '.' ? 1.5 : QUALITA.has(t.k) ? 3 : 5) + (t.dove[0] === (p ? p.dove : 't') ? .5 : 0), 0), c = 0;
      R.forEach(y => { if (!y.no) { if (ce(w, y.w)) c += y.p; else if (nome.includes(y.w)) c += y.p * .6; } });
      tutte.forEach(k => { if (w.has(k) && !R.some(y => y.w === k)) v += LEGGERE.test(di(k)) ? .7 : 1.5; });
      if (!tm.length && !c && !(posti.includes(x) && tutte.some(k => w.has(k)))) return;
      if (p && tm.some(t => piatto(p.titolo).startsWith(t.k.slice(0, 5)))) v += 2;
      v += c - (temi.length && !tm.length ? c ? 1 : 4 : 0) - (tm.length && deboli && !tm.some(t => !QUALITA.has(t.k)) ? 2 : 0);
      if (posti.length) { const n = posti.indexOf(x); const nominato = propria && x && n < 0 && c > 0 && [...nomi].some(k => !COMUNI.has(k) && w.has(k)); v += nominato ? 2 : n >= 0 ? (propria || g == null || giorniQ || x.i === g ? 6 : 3) - n * .5 : x ? (propria ? -5 : -2) : p && p.i != null && posti.some(y => y.i === p.i) ? 2 : [...nomi].some(n => w.has(n)) ? 3 : 0; }
      if (giorniQ && i != null) v += giorniQ.includes(i) ? 3 : -3; else if (Q.basi.length && i != null) v += Q.basi.includes(i) ? 2 : Q.basi.includes(i - 1) ? 1 : -2; else if (g != null && i != null) v += i === g ? 2 : p ? -4 : i < g ? -.5 : 0;   // il piano B di un altro giorno non serve oggi
      const k = x ? `${x.i}.${x.j}` : p.titolo; let G = gruppi.get(k); if (!G) gruppi.set(k, G = { x, p, r: [], v: -9, tm: new Set() });
      G.r.push({ r, v, n: G.r.length }); G.v = Math.max(G.v, v); tm.forEach(t => G.tm.add(t.k));
    };
    I.tappe.forEach(x => x.corpo.forEach(r => vota(r, x))); I.paese.forEach(p => vota(p.t, null, p));
    // Le righe migliori, e quelle che dicono le parole che mancano ancora: «la funivia» in una riga, il prezzo dei bambini in un'altra
    const scelte = G => {
      const S = new Set(G.r.filter(y => y.v >= G.v - (posti.includes(G.x) && !temi.length ? 99 : 4.5)).slice(0, 7)), dette = largo([G.x ? G.x.s.n : G.p.titolo, ...[...S].map(y => y.r)].join(' '));
      if (G.x) for (const w of tutte) if (!ce(dette, w)) { const r = G.x.corpo.find(r => ![...S].some(y => y.r === r) && ce(largo(r), w)); if (r) { S.add({ r }); largo(r).forEach(k => dette.add(k)); } }
      const L = [...S]; return G.x ? L.sort((a, b) => G.x.corpo.indexOf(a.r) - G.x.corpo.indexOf(b.r)) : L;
    };
    const V = [...gruppi.values()].map(G => { const tutta = G.x?.corsa && posti.includes(G.x) && temi.length, r0 = tutta ? G.x.corpo.map((r, n) => ({ r, n })) : scelte(G), segue = r0.length === 1 && G.r.length ? (G.x ? G.x.corpo : I.paese.filter(p => p.titolo === G.p.titolo).map(p => p.t)) : [], r = r0.map(y => y.r).concat(segue.slice(segue.indexOf(r0[0].r) + 1).slice(0, 1)), base = G.x ? tappa(T, G.x, posti.includes(G.x) && G.x.s.avv ? r.concat(frasi(G.x.s.avv)) : r) : { ...raggruppa([G.p])[0], righe: r }; return { ...G, base, cop: copre(R, paroleDi([base])) + (G.tm.size === temi.length ? .01 : 0) }; }).sort((a, b) => b.v - a.v);
    const primo = V[0], buoni = V.filter(x => x.v >= primo.v - 2.5 && x.v > 2 && (!primo.tm.size || x.tm.size));
    const forti = temi.filter(t => !QUALITA.has(t.k)), parla = primo && (forti.length ? forti.some(t => primo.tm.has(t.k)) : temi.length ? primo.tm.size > 0 : R.length > 0 && !R.some(x => x.no && x.p > 1)) && (temi.length ? copre(R, paroleDi(buoni.slice(0, 2).map(x => x.base))) >= .5 || temi.some(t => NETTI.has(t.k) && primo.tm.has(t.k)) : copre(R, paroleDi(buoni.slice(0, 2).map(x => x.base))) >= .6 && copre(R, paroleDi([primo.base])) >= .45) && !(primo.p && primo.p.i != null && g != null && primo.p.i !== g && !L.length && !giorniQ && !forti.length);
    const nominate = Q.trovate.filter(w => nomi.has(w)), suo = primo && (!posti.length || !propria && nominate.some(w => (primo.x || primo.p).w.has(w)) || posti.includes(primo.x) || primo.p && ([...nomi].some(n => primo.p.w.has(n) && !COMUNI.has(n)) || !temi.every(t => t.dove[0] === 't')));
    if (parla && suo) return fatto(!altroChiede, buoni.slice(0, propria && posti.includes(primo.x) ? 2 : 3).map(x => x.base));
    // Un posto e basta, o «che cos'è»: tutto quello che se ne sa
    const tutto = r => tappa(T, r.x, [...r.x.corpo, ...(T.days[r.x.i].sap || []).filter(s => piene(s).some(w => r.x.nome.includes(w) && !COMUNI.has(w)))]);
    if (L.length && !temi.length && !R.length) return fatto(true, L.slice(0, propria ? 1 : 2).map(tutto));
    if (P && P.R.length && (!buoni.length || copre(resta(true), paroleDi(P.R)) >= copre(R, paroleDi(buoni.slice(0, 2).map(x => x.base))))) return fatto(false, P.R);
    return fatto(false, L.length ? L.slice(0, 1).map(tutto) : temi.length || primo && copre(R, paroleDi([primo.base])) >= .5 ? buoni.slice(0, 2).map(x => x.base) : P ? P.R : [], temi[0]?.detto, propria && L[0].x.s.n);
  }
  const spia = (T, testo, ctx = {}) => { const I = indice(T), Q = leggi(T, I, testo, ctx); return { temi: Q.temi.map(t => t.k), trovate: Q.trovate, manca: Q.manca, L: luoghi(T, I, Q, ctx).map(r => [r.x.s.n, r.p, r.propria]) }; };
  // La giornata di oggi va storta, o avanza del tempo: più di una riga serve il pulsante che rifà il programma. Se parla di un altro giorno, del volo, di un «se», no
  const RITARDO = [/\b(siamo|sono|arriviamo|arrivo) (gia |un po |molto |tanto |troppo |davvero )*(in ritardo|indietro|stanch|sfinit|distrutt|cott[ie])/, /\bsvegliat\w tardi/, /\b(pers[oa]|perdiamo) (il |lo |la |l )?(tren|bus|pullman|autobus|traghett|battell|cors|aliscaf|coincidenz|metro|tram)/, /\b(cosa|quale|quali|tapp[ae]|qualcosa) (oggi )?(si puo |posso |possiamo |potremmo |dobbiamo |conviene |ci conviene )?(saltare|saltiamo|togliere|togliamo|tagliare|tagliamo|lasciar perdere)\b/, /\bnon (ce la facciamo|facciamo in tempo|facciamo piu in tempo|ci sta tutto|riusciamo a fare tutto)\b/];
  const TEMPO = [/\b(abbiamo|ci avanza|ci resta|avanza) (un po di |del |ancora |un ora |due ore |mezz ora )*(tempo |ore )?(liber[oai]|in piu|d avanzo)\b/, /\b(ci avanza|avanza) (un po di |del )?tempo\b/, /\bsiamo (gia |un po |molto )*in anticipo\b/, /\bfinito (prima|presto|in anticipo)\b/];
  const fare = testo => { const q = piatto(testo); return /\b(domani|dopodomani|ieri|vol[oi]|aereo|se|quando)\b/.test(q) ? '' : RITARDO.some(r => r.test(q)) ? 'ritardo' : TEMPO.some(r => r.test(q)) ? 'tempo' : ''; };
  const api = { chiedi, spia, fare };
  if (typeof module === 'object') module.exports = api; else root.Domande = api;
})(this);
