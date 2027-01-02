// La pagina della privacy (?privacy): che cosa si salva, dove, per quanto tempo e quali servizi si chiamano. Parla a nome di Daniele: si cambia insieme all'app, e la legge Daniele prima che vada online.
// Le ricerche su altri siti si leggono da PARTNER (config.js): una riga accesa compare qui da sola, una spenta no. Le frasi per booking non sono ancora qui: la bozza è in BOOKING.md.
(function () {
const box = document.getElementById('crea'), P = window.PARTNER;
// Nome ed email li ha dati Daniele per questa pagina. L'indirizzo di casa non va scritto da nessuna parte
const TITOLARE = 'Daniele Giaccone', EMAIL = 'danielegiaccone02@gmail.com', scrivi = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
const fuori = (url, t) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const lista = L => `<ul class="tips">${L.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>`;
// Chi tiene in linea l'app si capisce dall'indirizzo: durante un cambio la stessa pagina dice il vero nel vecchio posto e nel nuovo. Su un computer di prova vale quello di oggi, GitHub
const GITHUB = /(^|\.)(github\.io|localhost)$|^127\./.test(location.hostname);
const CON_AI = !!window.SU_MISURA && window.SU_MISURA !== 'regole', RACCONTA = !!window.RACCONTA && !!window.PAROLE_AI, PAROLE_AI = !!window.PAROLE_AI && (!!window.MODIFICHE || RACCONTA);
const servizi = L => L.map(([chi, quando, che, url, dove]) => `<li><b>${chi}</b><p>${quando}</p><p class="small mute">${che} ${fuori(url, dove)}</p></li>`).join('');

box.innerHTML = `<div class="privacy">
<p class="torna"><button class="btn ghost" type="button" data-indietro>Indietro</button></p>
<h2 tabindex="-1">I tuoi dati, in parole semplici</h2>
<div class="box"><b>In breve</b>${lista([
  'Non serve un account, e l\'app non ti chiede nome, email o numero di telefono.',
  'Non ci sono pubblicità, statistiche sulle visite o cookie.',
  'Se crei un viaggio, il viaggio sta in un database a Milano. Il tuo nome no, perché non lo sappiamo.',
  'Quello che spunti, timbri e giochi, i viaggi che metti da parte, le note, il diario, le spese e le cose da portare che scrivi, gli alloggi e i biglietti che salvi restano sul tuo telefono, finché non li mandi tu a qualcuno.',
  'Se tocchi un link di Google, WhatsApp o altri, esci dall\'app e valgono le loro regole.'
])}</div>

<h3>Chi è responsabile dei dati</h3>
<p>${TITOLARE}, che ha fatto l'app: è il «titolare del trattamento». Per ogni domanda sui tuoi dati scrivi a ${scrivi}.</p>

<h3>Che cosa resta sul tuo telefono</h3>
${lista([
  'Le tue risposte alle sei domande, se cerchi solo viaggi senza auto, ' + (window.RACCONTA ? 'che cosa ti piace, quali posti cerchi o lasci fuori, ' : '') + 'in quanti siete e da quale città partite.',
  'I viaggi che metti da parte con il cuore, con le risposte con cui li hai visti. Con «Manda l\'elenco» prepari un messaggio con quei viaggi, e con «Manda la tua scelta» uno con il tuo nome e i viaggi che ti piacciono: decidi tu a chi mandarli, e noi non li riceviamo. Restano sul telefono anche il nome che hai scritto e le risposte degli amici che aggiungi, con i loro nomi.',
  'L\'elenco dei viaggi che hai aperto, con le date, le risposte e i dettagli di ognuno, anche gli orari dei voli, e una copia del programma per leggerlo senza rete. Per quelli creati da te c\'è anche la chiave che serve a ' + (window.CAMBIA ? 'cambiarli e ' : '') + 'cancellarli.',
  'Gli alloggi che salvi in un viaggio: nome, indirizzo e codice della prenotazione. Non vanno nel database, nel PDF o nel calendario. Google Maps riceve l\'indirizzo, o il nome, solo se tocchi «Naviga» o «Portami lì». Con «Manda» prepari un messaggio con gli alloggi che scegli, il codice se lo lasci, e il link del viaggio: decidi tu a chi mandarlo, e noi non lo riceviamo.',
  'I biglietti e le prenotazioni che salvi: che cosa sono, giorno, ora, codice, nota, e le foto o i PDF che aggiungi. I file restano sul telefono, per aprirli senza rete. Le foto grandi le rimpiccioliamo, e togliamo quello che portano scritto dentro, come il posto dello scatto; i PDF restano come sono. Non vanno nel database, nel PDF o nel calendario. Con «Manda» prepari un messaggio con un biglietto e i suoi file: decidi tu a chi mandarlo, e noi non lo riceviamo. Chi usa il tuo telefono sbloccato li può vedere.',
  'Le cose da mettere in valigia che aggiungi, e per quelle che servono a tutti il nome di chi ci pensa. Non vanno nel database, nel PDF o nel calendario. Con «Manda agli altri» prepari un messaggio con le sole cose per tutti, i nomi e il link del viaggio: decidi tu a chi mandarlo, e noi non lo riceviamo.',
  'Le note che scrivi nei giorni del viaggio. Non vanno nel database, nel PDF o nel calendario. Con «Manda» prepari un messaggio con le note che scegli e il link del viaggio: decidi tu a chi mandarlo, e noi non lo riceviamo.',
  'Il diario: quello che scrivi per ogni giorno, e le foto che ci metti. Le foto sono copie più piccole, senza quello che portano scritto dentro, come il posto dello scatto. Non vanno nel database, nel PDF del viaggio o nel calendario. Con «Fanne un libretto» il tuo telefono prepara un PDF con quello che hai scritto, le foto, i luoghi che hai segnato come visti, le date e la mappa: decidi tu a chi mandarlo, e noi non lo riceviamo. Il link del viaggio non c\'è. Chi usa il tuo telefono sbloccato può leggere il diario.',
  'Le spese: i nomi di chi le divide, chi ha pagato, che cosa, quanto e quando. E quanto vuoi spendere, se lo scrivi: questo non parte nemmeno con «Manda». Non vanno nel database, nel PDF o nel calendario. Con «Manda agli altri» prepari un messaggio con tutte le spese, i nomi e il link del viaggio: decidi tu a chi mandarlo, e noi non lo riceviamo.',
  'Spunte, scelte, timbri, giochi, le ore nuove di una giornata in ritardo, tema chiaro o scuro e le ultime previsioni del tempo.',
  'Quello che senti con «Ascolta»: legge la voce del telefono, anche senza rete, e il testo non parte. Le voci che lavorano in rete non le usiamo.',
  'Quello che scrivi in «Chiedi al viaggio»: risponde il telefono, anche senza rete. La domanda non parte, e si perde quando chiudi la pagina.',
  'Le risposte di «Com\'è andata?» e «Qualcosa è cambiato?»: quali luoghi valevano la pena, che cosa era diverso o chiuso, e quello che scrivi. Daniele le riceve solo se tocchi «Manda a Daniele» e poi mandi il messaggio.',
  'Il numero WhatsApp di Daniele, e una copia di pagine, foto e mappe già viste, per usare l\'app senza rete.'
])}
<p>Da qui non esce niente da solo: le risposte e i dettagli vanno nel database solo se crei un viaggio, come è scritto più sotto, e il resto parte solo se lo mandi tu. «Togli da questo telefono», in fondo a Info, cancella un viaggio e quello che ci hai fatto. Se invece un viaggio lo cancella per tutti chi l'ha creato, gli alloggi, i biglietti con i loro file, le note, le spese e il diario con le sue foto restano sul tuo telefono finché non li togli.${GITHUB ? '' : ' Se usavi l\'app al vecchio indirizzo, danibigjack.github.io, quello che avevi salvato è rimasto anche lì: per toglierlo cancella i dati di quel sito.'}</p>
<p>Su iPhone l'icona sulla schermata Home ha una memoria sua: quello che hai salvato lì si toglie da lì. Per cancellare tutto, cancella i dati di questo sito nelle impostazioni del browser. Safari può farlo da solo se non apri l'app per sette giorni, salvo che sia nella schermata Home.</p>
<p>Sono dati tecnici: servono solo a fare quello che chiedi all'app, e nessuno li usa per seguirti. Per questo non trovi un avviso con il consenso.</p>

<h3>Che cosa va nel database</h3>
<p>Solo quando tocchi «Crea il mio viaggio»${window.CAMBIA ? ', o «Salva» quando ne cambi uno' : ''}. Poi, quando qualcuno apre il viaggio, si aggiornano solo la data dell'ultima apertura e la scadenza. Si salvano:</p>
${lista([
  'la destinazione, il percorso, il giorno di arrivo e le tue sei risposte;',
  'se li hai detti: in quanti siete, da quale città partite, le date e gli orari dei voli, l\'altro aeroporto e se eri flessibile sul mese;' + (window.SU_MISURA ? ' quali tappe hai cambiato con «Su misura»;' : '') + (window.MODIFICHE ? ' quali giorni hai cambiato con «Cambia qualcosa»;' : ''),
  'quando il viaggio è stato creato, quando è stato aperto l\'ultima volta e quando scade;',
  'una sigla che serve a riconoscere la tua chiave. Dalla sigla non si può risalire alla chiave.' + ` Quando ${window.CAMBIA ? 'cambi o ' : ''}cancelli il viaggio, la chiave passa dal database per essere controllata, poi si toglie: chi ha il link non può usarla.`
])}
<p>Non ci sono nomi, email, numeri di telefono, numeri di volo o di prenotazione.</p>
<p><b>Chi lo vede.</b> Chi ha il link del viaggio, e Daniele, che vede l'elenco dei viaggi creati. Chi ha il link legge tutto il viaggio, anche gli orari dei voli, e può mandarlo ad altri: dallo solo a chi parte con te. Non può ${window.CAMBIA ? 'cambiarlo né ' : ''}cancellarlo: serve la chiave, che sta sul telefono di chi l'ha creato e nel suo link personale. Il database è di Google (Firestore), che lo gestisce per Daniele a Milano.</p>
<p><b>Per quanto tempo.</b> Fino a 12 mesi dopo l'ultima volta che qualcuno lo apre. Poi il link non funziona più e Google cancella il viaggio, di solito entro un giorno. Chi l'ha creato può ${window.CAMBIA ? `cambiarne i dettagli${window.CAMBIA_CREATI ? ' e i giorni' : ''}, o ` : ''}cancellarlo prima, con «Cancella per tutti» in Info. Chi lo aveva già aperto ne ha una copia sul suo telefono, che sparisce la prima volta che lo riapre con internet; PDF, calendari e messaggi già mandati restano a chi li ha. Un viaggio cancellato${window.CAMBIA ? ', o i dettagli com\'erano prima di un cambio, restano' : ' resta'} ancora nelle copie di sicurezza del database, che si cancellano da sole dopo 98 giorni.</p>

<h3>I servizi che l'app usa da sola</h3>
<p>Ogni volta che il telefono chiede qualcosa a un sito, quel sito vede il tuo indirizzo IP (il numero con cui sei collegato a internet), l'ora e il tipo di browser. L'app ne usa ${['cinque', 'sei', 'sette'][CON_AI + PAROLE_AI]}:</p>
<ul class="servizi">${servizi([
  GITHUB ? ['GitHub', 'Quando apri o aggiorni l\'app. È il posto dove stanno le pagine e le foto.', 'La prima volta che apri il link di un viaggio, e finché l\'app non è salvata sul telefono, riceve anche il codice del viaggio. Registra gli indirizzi IP per motivi di sicurezza.', 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'Privacy di GitHub']
    : ['Google (Firebase Hosting)', 'Quando apri o aggiorni l\'app. È il posto dove stanno le pagine e le foto.', 'La prima volta che apri il link di un viaggio, e finché l\'app non è salvata sul telefono, riceve anche il codice del viaggio. Tiene gli indirizzi IP per qualche mese, per scoprire gli abusi e misurare il traffico del sito.', 'https://firebase.google.com/support/privacy', 'Privacy di Firebase'],
  ['Google (Firestore)', 'Quando apri l\'app e quando crei, apri' + (window.CAMBIA ? ', cambi' : '') + ' o cancelli un viaggio.', 'Riceve il codice del viaggio e i dati scritti qui sopra.', 'https://firebase.google.com/support/privacy', 'Privacy di Firebase'],
  ['OpenFreeMap', 'Quando apri la mappa.', 'Riceve quale zona della mappa stai guardando, non dove sei. È un servizio ungherese che passa da Cloudflare, un\'azienda degli Stati Uniti.', 'https://openfreemap.org/privacy/', 'Privacy di OpenFreeMap'],
  ['Amazon (Terrain Tiles)', 'Solo se sulla mappa tocchi «3D».', 'Riceve quale zona della mappa stai guardando.', 'https://aws.amazon.com/privacy/', 'Privacy di Amazon Web Services'],
  ['MET Norway', 'Da nove giorni prima e durante il viaggio, per le previsioni del tempo.', 'Riceve le coordinate dei posti dove si dorme e, l\'ultimo giorno, dell\'aeroporto, non la tua posizione. Registra gli indirizzi IP insieme alle coordinate chieste.', 'https://www.met.no/en/About-us/privacy', 'Privacy di MET Norway'],
  ...(CON_AI ? [['Google (Cloud Run) e Anthropic', 'Solo quando tocchi «Adatta le tappe».', 'Arrivano la meta, le tappe che si possono cambiare e quello che hai scelto, senza nomi né altri dati tuoi. Il nostro servizio su Google li passa ad Anthropic, un\'azienda degli Stati Uniti, e la sua intelligenza artificiale (Claude) sceglie le tappe. Google registra la richiesta con l\'indirizzo IP per 30 giorni. Per limitare il numero di richieste ne teniamo anche un\'impronta, da cui senza una chiave segreta non si torna all\'indirizzo: si cancella di solito entro 2 giorni, e resta nelle copie di sicurezza del database al massimo 98 giorni.', 'https://www.anthropic.com/legal/privacy', 'Privacy di Anthropic']] : []),
  ...(PAROLE_AI ? [['Cloudflare (Workers AI)', 'Solo quando ' + [window.MODIFICHE && 'in «Cambia qualcosa» scrivi una frase che dice più di una richiesta semplice', RACCONTA && 'nella prima pagina racconti un viaggio con parole tue, o sotto i viaggi scrivi in «Che cosa cambieresti?», e l\'app non capisce tutto da sola'].filter(Boolean).join(', o quando ') + '.', (window.MODIFICHE ? (RACCONTA ? 'Da «Cambia qualcosa» arrivano' : 'Arrivano') + ' la frase, la meta, i posti già nel viaggio e quelli fra cui scegliere, senza nomi, date o codice del viaggio. Un\'intelligenza artificiale, sui computer di Cloudflare, un\'azienda degli Stati Uniti, sceglie i posti più vicini a quello che hai scritto. ' : '') + (RACCONTA ? `Dal viaggio raccontato e da «Che cosa cambieresti?» arrivano solo i pezzi di frase dove c\'è qualcosa che l\'app non ha capito, e quali domande, risposte e cambi sono ancora aperti: prima di mandarli l\'app toglie email, numeri lunghi, codici, giorni precisi e i nomi di persona che riconosce, ma può non riconoscerli tutti. ${window.MODIFICHE ? 'La stessa' : 'Un\'intelligenza artificiale, sui computer di Cloudflare, un\'azienda degli Stati Uniti,'}${window.MODIFICHE ? ' intelligenza artificiale' : ''} dice quali risposte o quali cambi ci sono dentro: le risposte le controlli tu, e i cambi si fanno solo se li tocchi. ` : '') + 'Noi non conserviamo niente; Cloudflare dice che non conserva le frasi e non le usa per addestrare l\'intelligenza artificiale. Non scriverci nomi o dati personali.', 'https://www.cloudflare.com/privacypolicy/', 'Privacy di Cloudflare']] : [])
])}</ul>

<h3>I link che apri tu</h3>
<p>Partono solo quando li tocchi. Nell'indirizzo c'è quello che serve alla ricerca, mai il codice del viaggio. Solo il messaggio di «Chiedi a Daniele» contiene il link del viaggio, se scrivi da lì:</p>
${lista([
  P.volo.attivo && '<b>Cerca i voli</b> apre Google Voli con gli aeroporti e le date.',
  P.hotel.attivo && '<b>Cerca dove dormire</b> apre Google Hotel con la zona e le date.',
  '<b>Naviga</b> e gli altri pulsanti con la mappa aprono Google Maps con i posti del programma o, se hai salvato un alloggio, con il suo indirizzo o il suo nome. Quando in «Chiedi al viaggio» cerchi una cosa che il viaggio non ha, un pulsante apre Google Maps con una parola scelta da noi e il nome del posto, come «farmacia vicino a Dynjandi»: mai con la tua domanda.',
  '<b>Chiedi a Daniele</b> apre WhatsApp con un messaggio già scritto. Nel messaggio ci sono le tue risposte o, se scrivi da un viaggio, le date, in quanti siete, da dove partite e il link: puoi cambiarlo prima di mandarlo. Se lo mandi, Daniele vede il tuo numero, e il nome e la foto del tuo profilo se li mostri, e cancella la chat 12 mesi dopo l\'ultimo messaggio.',
  '<b>Manda a Daniele</b> apre WhatsApp con le risposte di «Com\'è andata?» o di «Qualcosa è cambiato?». Nel messaggio ci sono la meta, il percorso, il mese, i luoghi e quello che hai scritto, non il link del viaggio: puoi cambiarlo prima di mandarlo. Daniele lo usa per correggere i viaggi, e non pubblica quello che hai scritto. Per il tuo numero e la chat vale quello che è scritto per «Chiedi a Daniele».',
  'In un viaggio ci sono anche i link alle pagine dove abbiamo letto prezzi e orari: siti di musei, parchi, autobus, enti del turismo e simili. Si aprono solo se li tocchi, e a quelle pagine non diciamo da dove arrivi.',
  'Gli altri link aprono le pagine degli autori e delle licenze delle foto e della mappa, di Viaggiare Sicuri (Ministero degli Esteri) e di MET Norway.'
])}
<p>${Object.values(P).some(p => p.attivo && p.numero !== '' && p.commissione !== false) ? 'Accanto ai link da cui Daniele può ricevere una commissione c\'è scritto. Dagli altri non riceve niente.' : 'Da questi link Daniele non riceve commissioni.'}</p>
<p class="small mute">Le regole di Google: ${fuori('https://policies.google.com/privacy?hl=it', 'Norme sulla privacy')}. Quelle di WhatsApp: ${fuori('https://www.whatsapp.com/legal/privacy-policy-eea', 'Informativa sulla privacy')}.</p>

<h3>La tua posizione</h3>
<p>L'app la chiede solo se tocchi il pulsante della posizione sulla mappa, o «Condividi la mia posizione» in SOS, e solo se il telefono ha il tuo permesso. Non la salviamo e non la riceviamo. Sulla mappa ti fa vedere dove sei, quindi OpenFreeMap riceve la zona intorno a te. In SOS prepara un messaggio con un link di Google Maps, e scegli tu a chi mandarlo.</p>

<h3>Link, PDF e immagini</h3>
<p>Il PDF, il calendario e le immagini si preparano sul tuo telefono. Il PDF contiene il programma, il link del viaggio e, se li hai detti, in quanti siete, da dove partite e gli orari dei voli: chi lo riceve può aprire il viaggio, come chi riceve il link. Il calendario contiene il programma, i promemoria e gli orari dei voli, ma non il link. Nelle immagini dei luoghi ci sono la foto, il giorno e i nomi del posto e del viaggio. In quella del ricordo ci sono il percorso con i posti dove si dorme, le date, qualche numero e tre luoghi: non i vostri nomi, gli alloggi, le note, le spese, il diario o il link. Se ci metti le tue foto, restano sul tuo telefono: l'app le usa solo per fare l'immagine, non le salva e noi non le riceviamo. Il luogo dello scatto, che una foto può portare scritto dentro, nell'immagine non passa. Il tuo link personale, quello di «Salva il mio link», contiene anche la chiave: chi lo riceve può ${window.CAMBIA ? 'cambiare il viaggio e ' : ''}cancellarlo per tutti, quindi tienilo per te. Il link di una proposta contiene le tue sei risposte e in quanti siete: chi lo riceve vede lo stesso viaggio. Quello di un elenco le contiene per ogni viaggio, e quello di una scelta contiene anche il nome di chi la manda: chi li riceve li vede, il sito no. Il link degli alloggi contiene nome, indirizzo, notti e, se lo lasci, codice: chi lo riceve li vede, il sito no. Lo stesso vale per il link delle note, che contiene il loro giorno e il loro testo, e per quello delle spese, che contiene le spese e i nomi di chi le divide.</p>

<h3>Perché usiamo questi dati</h3>
<p>Per creare il viaggio, riaprirlo, mandarlo a chi parte con te, rispondere se scrivi a Daniele e migliorare i viaggi. Non li vendiamo e non li usiamo per la pubblicità. Creare un viaggio è una tua scelta: domande e proposte funzionano anche senza. Le proposte le calcola il telefono con regole uguali per tutti.</p>
<p>La legge chiede di dire anche su che base li usiamo (articolo 6 del GDPR). Creare e riaprire il viaggio e rispondere ai messaggi servono a darti quello che hai chiesto (lettera b). Le copie di sicurezza e l'elenco dei viaggi che Daniele guarda per migliorarli sono un suo interesse legittimo (lettera f): puoi opporti scrivendo all'email qui sotto.</p>
<p>${GITHUB ? 'GitHub, Google' : 'Google'}, Amazon e Cloudflare sono aziende degli Stati Uniti, e i dati possono arrivare lì. Tutte e ${GITHUB ? 'quattro' : 'tre'} dichiarano di seguire il ${fuori('https://www.dataprivacyframework.gov/', 'Data Privacy Framework')}, l'accordo con cui l'Unione Europea considera protetti i dati mandati alle aziende che lo seguono. WhatsApp in Europa è di WhatsApp Ireland, del gruppo Meta: anche i suoi dati possono arrivare negli Stati Uniti, con le sue regole.</p>

<h3>I tuoi diritti</h3>
<p>Puoi chiedere di vedere, correggere, cancellare o ricevere i tuoi dati, di limitarne l'uso o di opporti. Scrivi a ${scrivi}: la risposta arriva entro un mese. Nel database non c'è il tuo nome: per trovare il tuo viaggio serve il suo link.</p>
<p>Se pensi che qualcosa non vada, puoi fare reclamo al ${fuori('https://www.garanteprivacy.it/i-miei-diritti', 'Garante per la protezione dei dati personali')}.</p>
<p class="ver">Aggiornata il 2 gennaio 2027. Se l'app cambia, cambia anche questa pagina.</p>
</div>`;

document.title = 'Privacy · I Viaggi di Daniele';
temaIcon(); box.hidden = false;
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act === 'tema-flip') { temaSet(temaDark() ? 'chiaro' : 'scuro'); temaIcon(); }
  else if ('indietro' in b.dataset) history.length > 1 ? history.back() : location.replace('./');
});
})();
