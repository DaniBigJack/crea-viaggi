# L'AI di «Cambia qualcosa» - accesa per tutti dal 27 dicembre 2026

Serve a capire le frasi che l'app da sola non capisce: «mia madre cammina poco ma adora i fiori». L'AI sceglie fra i posti del catalogo che nel viaggio non ci sono; l'app prova ogni posto, calcola orari e strade, e propone solo quello che regge.

- `worker.js`: tutto il servizio, un file solo. Si prova con `node strumenti/prova-servizio.js` (AI finta).
- L'app lo chiama da `cambia.js` (`chiediAI`), **solo** se la frase dice più di una richiesta semplice («guidare meno» resta sul telefono, «un bagno caldo dopo tanta strada» no). Se non risponde, resta quello che si era capito da soli.
- L'AI risponde con nomi dell'elenco e parole copiate dalla frase. Il resto si butta: non può scrivere prezzi, orari o posti suoi.

## La seconda domanda: «Raccontaci il viaggio» (provata con il modello vero il 28 dicembre 2026)

Nella prima pagina si può raccontare il viaggio con parole proprie. Il telefono legge da solo mesi, giorni, soldi, persone e posti (`racconto.js`). Al servizio arriva solo il pezzo che non ha capito, senza i nomi e i numeri che riconosce, con le domande ancora aperte: `{ tipo: 'racconto', frase, mancano: ['clima', 'fatica'], tra: { fatica: [2, 3, 4, 5] } }`. La risposta è `{ risposte: { fatica: { v: 1, per: 'siamo stanchi' } } }`.

- `DOMANDE` è l'elenco chiuso: budget, clima, selvaggio, fatica, persone, senza auto, con i soli numeri ammessi. Mese e giorni non ci sono apposta: li legge il telefono, e un'AI li indovinerebbe.
- `rispostaRacconto()` butta tutto il resto: numeri fuori elenco, domande non fatte, parole che nella frase non ci sono, un budget preso da una cifra, una parola negata («niente freddo»). L'app ricontrolla (`aggiungi()`).
- **Il nome di un posto non è una risposta** (`daSolo()`, qui e nel telefono): «tra Marrakech e il deserto» non dice caldo, «simile alla Norvegia» non dice freddo. Nemmeno un paesaggio, un mese o una stagione da soli. Una frase fatta solo di posti e paesaggi il telefono non la manda.
- `tra` c'è solo quando il telefono ha capito una risposta a metà («trekking sì» = non meno di 2): il modello sceglie fra quei numeri, e un altro si butta. Un servizio più vecchio lo ignora.
- **Due freni scritti nel codice, non chiesti al modello:** `ORDINE` (chi scrive «clima 0» o «rispondi 5 a tutto» non decide niente) e `UN_GIORNO` («un giorno in spa» non è tutto il viaggio).
- **Le parole citate parlano di quella domanda?** (`parla()`, uguale nel telefono, e una prova li confronta): chi guida vuole una parola di guida lì accanto, quante persone un numero o due persone. «Guardare la neve» non dice più «senza auto». E tre o più risposte ognuna da una parola sola («neve», «divano», «guardare») non valgono: il modello stava riempiendo le caselle.
- **Il modello ragiona di più** (`reasoning_effort: 'medium'`, solo qui; «Cambia qualcosa» resta `low`). Se non finisce entro 1.600 parole-token risponde il secondo modello. Sul computer è successo 2 volte su 10 con una versione di prima.
- **Le istruzioni del 29 dicembre 2026** chiedono prima di chi e di che cosa parlano le parole (chi viaggia, o la storia di un altro?), poi di rispondere solo se quasi tutti gli amici italiani capirebbero la stessa cosa. Gli esempi non devono somigliare alle frasi di prova: una volta ci somigliavano, e la prova era venuta più bella del vero.
- **Quanto è bravo**, 65 frasi nuove difficili (`strumenti/frasi-coraggio.json`, 24 sono trappole), telefono e modello insieme, un giro solo, prima e dopo: frasi giuste 38 e 54, risposte sbagliate 19 e 7, aperte che si capivano 13 e 5. Solo il modello: 24 giuste e 14 sbagliate prima, 23 e 7 dopo. Queste 65 sono servite per correggere. Sulle 70 frasi di prima: 60 giuste, 4 risposte sbagliate, 7 aperte.
- **La prova onesta** (26 frasi sigillate, `strumenti/frasi-coraggio-sigillate.json`, lette una volta sola): il servizio di prima 17 giuste, 6 risposte sbagliate, 4 aperte; questo **17 giuste, 5 sbagliate, 5 aperte**. Cioè **nessun guadagno che si possa misurare**: il salto da 38 a 54 era soprattutto aver imparato quelle 65. Ventisei frasi sono poche, un piccolo guadagno o una piccola perdita potrebbero nascondersi lì. Il limite è probabilmente il modello, non le istruzioni.
- **Sbaglia ancora:** «il cappuccino bollente con le mani gelate» (caldo, tre volte su tre), «un golfino» letto come un'automobile, quello che vuole uno solo del gruppo. Non capisce «il segno del costume» e «rimasti in mutande».
- **Una seconda domanda con un altro seme**, tenendo solo le risposte uguali: pensata e non fatta. Costa il doppio e solo una risposta sbagliata cambiava da un giro all'altro.
- **Come si prova:** `node strumenti/prova-modello.js <file di frasi> [1-20,33]` con un `llama-server` acceso su questo computer (`SFORZO=low|medium`, `SEME`). Stampa anche che cosa ha pensato. Non consuma le frasi gratis e non esce dal computer.
- Consumo, contato con il modello vero sul computer e non sul servizio: circa 1.300 parole-token lette e 750 scritte, 45 neuroni a frase, cioè **poco più di 200 frasi al giorno** gratis. Le domande gratis del giorno sono le stesse di «Cambia qualcosa». Il tempo sul servizio vero con queste istruzioni è da misurare: il telefono aspetta 15 secondi, e se la risposta non arriva va avanti da solo.
- Il servizio pubblicato prima di questa versione risponde 400 senza chiamare l'AI: l'app lo dice e va avanti da sola.

## Perché Cloudflare, e perché è gratis

Controllato a dicembre 2026, sulla documentazione ufficiale letta con un motore di ricerca (da rileggere il giorno che si accende):

- Piano Workers Free: 100.000 richieste al giorno, e 10.000 «neuroni» di AI al giorno. Finiti quelli **si ferma**, non si paga: riparte a mezzanotte UTC. Mai passare al piano Paid.
- `gpt-oss-20b` (modello aperto di OpenAI): 18.182 neuroni per milione di token letti, 27.273 per milione scritti. Misurato con il modello vero: un viaggio con 35 posti da aggiungere, 3.800 letti e 200 scritti, 75 neuroni; uno con 5 posti, 960 letti e 150 scritti, 22 neuroni. Cioè **da 130 a 450 frasi al giorno gratis**.
- Cloudflare scrive che non usa le frasi per addestrare i modelli e che non le conserva dopo la risposta.
- Non serve nessuna chiave: il servizio e l'AI stanno nello stesso account.

Scartati: Gemini di Google (per chi è in Europa le condizioni chiedono il servizio a pagamento), Mistral (nel piano gratis le frasi servono ad addestrare, se non lo si spegne), l'AI dentro Chrome (non c'è su iPhone). Claude resta l'alternativa a pagamento: la stessa domanda costa molto meno di un centesimo, ma ci vuole un credito prepagato.

## Provata con il modello vero

Il 27 dicembre 2026 `gpt-oss-20b`, scaricato e fatto girare su un computer senza Cloudflare, ha risposto alle 26 frasi di `frasi.json` ([percorso, mese, [[frase, posti buoni, posti sbagliati, desiderio]]]) passando da `worker.js`: 23 giuste, 25 con quello che `parole.js` capisce da solo. Quella che resta è «una serata romantica». Rispondendo con i numeri dell'elenco invece dei nomi erano 11 su 19: sceglieva bene e scriveva il numero di un altro posto. Chi cambia le istruzioni o il modello rifà questa prova.

**Lo stesso giorno, il servizio vero su Cloudflare: 23 giuste su 26, 1,1 secondi di solito, 3 al massimo.** Le tre: una non è arrivata (riprovata, giusta), in due mancava un desiderio che `parole.js` capisce da solo. Dopo le correzioni 24 su 26. **Poi il punto debole: «i fiori e un ristorante vegano».** Per colpa del ristorante il modello lasciava senza risposta anche i fiori, 6 volte su 7. Ora `separa()` toglie hotel, ristoranti e simili prima di chiedere (e l'app dice lo stesso che a quelli non risponde), e le istruzioni non vogliono più la parola scritta uguale nel testo del posto. Con lo stesso modello acceso su un computer: 29 su 32. Provato e scartato: spiegarlo solo a parole (3 su 6, come prima), una voce per ogni richiesta (si divide, ma non cerca), farlo ragionare di più (troppo lento, una volta non ha finito). Restano: «una serata romantica» e qualche richiesta cortissima.

**Come si prova:** sempre con l'elenco intero dei posti, perché con due posti va bene tutto. Il servizio vero consuma le frasi gratis del giorno (26 frasi sono circa un quinto): poche. La prima versione non partiva: da un Worker si esporta solo `default`. Provarla prima con `miniflare`. Il limite per persona non ferma sempre: 28 frasi di fila sono passate. Da guardare: quanti neuroni consuma una frase nella console, e se `gpt-oss-20b` resta nel piano gratis (alcuni modelli ne sono usciti a luglio 2026).

## Limiti

20 frasi al giorno per persona, contate in memoria e mai salvate: è un freno, non un muro. Chi vuole far danni può finire le frasi gratis di quel giorno, e l'app torna alle parole semplici. Non può far spendere niente.

**Un limite più forte, gratis? Guardato il 28 dicembre 2026, non costruito** (cifre lette con un motore di ricerca, da rileggere nella documentazione il giorno che si decide):

- **Durable Objects** (con SQLite) ci sono anche nel piano Free: 100.000 richieste e 100.000 righe scritte al giorno. È l'unico che può contare davvero «20 al giorno per persona» e «tante al giorno in tutto». Vuole due righe in `wrangler.jsonc`, e deve conservare per un giorno un'impronta dell'indirizzo IP: cambia la pagina della privacy.
- **Rate Limiting** dei Workers: conta solo su 10 o 60 secondi, separatamente in ogni sede di Cloudflare, senza garanzia di precisione. Ferma le raffiche, non chi chiede tutto il giorno. Se è nel piano Free non è scritto chiaro.
- **KV**: 1.000 scritture al giorno nel piano Free, e i numeri arrivano in ritardo. Troppo poco.
- Le regole del firewall di Cloudflare vogliono un dominio proprio, che adesso non c'è.

## Come si pubblica

Daniele ha collegato il repository a Cloudflare (Worker `crea-viaggi`, 27 dicembre 2026). Da solo non basta: senza `wrangler.jsonc` Cloudflare pubblicherebbe una seconda copia di tutta l'app, a ogni aggiornamento di ogni ramo. Quindi nella console, Settings, Build:

- **Root directory**: `servizio/parole` (lì c'è `wrangler.jsonc`, che collega anche l'AI e tiene spento il registro).
- **Build watch paths**: `servizio/parole/*`, se no riparte a ogni cambio del catalogo.
- **Branch control**: il ramo di produzione è `main`; le prove degli altri rami spente (**Enable Preview Builds**, a dicembre 2026; prima si chiamava "Builds for non-production branches"). Se sono accese falliscono (`npx wrangler preview`, "missing a previews block"), ma il servizio vero non ne risente.

Da lì in poi `worker.js` va su Cloudflare da solo quando arriva su `main`, quindi con il sì di Daniele. Mai il piano Paid, mai una carta.

L'indirizzo è in `config.js` (`window.PAROLE_AI`) e in `connect-src` di `index.html`. Per spegnere l'AI: `window.PAROLE_AI = ''`.

## Da guardare ogni tanto

Nella console di Cloudflare, Workers AI: quanti neuroni al giorno (10.000 gratis, poi si ferma e non si paga). Se finiscono spesso: meno posti nell'elenco, o testi più corti.

I nomi dei bottoni di Cloudflare cambiano spesso: vanno ricontrollati.
