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
- **Il modello ragiona di più** (`reasoning_effort: 'medium'`, solo qui; «Cambia qualcosa» resta `low`). Sulle 24 frasi più difficili: 20 giuste contro 17, risposte sbagliate 2 contro 4. Ci mette circa quattro volte tanto. Se non finisce entro 1.600 parole-token risponde il secondo modello.
- **Quanto è bravo:** 20 frasi mai guardate prima (`strumenti/frasi-racconto-ultime.json`), una volta sola: con le istruzioni di prima 10 giuste, con queste 14 (una è stata ripetuta: la prima volta il computer era troppo carico e il modello non aveva risposto). Una parte del resto non è sbagliata: resta la domanda, e la persona tocca la risposta. Quelle 20 ormai sono state viste: la prossima prova onesta vuole frasi nuove.
- **La frase intera invece dei pezzi: provata e lasciata stare** (31 dicembre 2026, servizio vero, 10 frasi di `frasi-racconto-sigillate-3.json` prese a passo regolare fra le 42 in cui cambia qualcosa, ognuna nei due modi). Pezzi: 6 risposte giuste, 0 sbagliate. Frase intera: 5 giuste, 1 sbagliata («piumino» = poca fatica). Sono poche frasi, ma nessun segno che serva, e partirebbero più parole di chi scrive. Daniele aveva dato il permesso: si può riprovare con frasi di persone vere.
- **Come si prova:** `node strumenti/prova-modello.js <file di frasi> [da-a]` con un `llama-server` acceso su questo computer (`SFORZO=low|medium`, `SEME`). Stampa anche che cosa ha pensato. Non consuma le frasi gratis e non esce dal computer.
- Consumo stimato, non misurato sul servizio vero: circa 900 parole-token lette e 600 scritte, cioè intorno a 30 neuroni a frase, 300 frasi al giorno. Le domande gratis del giorno sono le stesse di «Cambia qualcosa». Da misurare anche il tempo: il telefono aspetta 15 secondi.
- Il servizio pubblicato prima di questa versione risponde 400 senza chiamare l'AI: l'app lo dice e va avanti da sola.

## La terza domanda: «Che cosa cambieresti?» (provata con il modello vero il 30 dicembre 2026)

Sotto i viaggi proposti si scrive che cosa cambiare. Il telefono legge da solo «meno caro, più mare» (`ritocchi.js`); al servizio va solo il pezzo che non ha capito: `{ tipo: 'ritocchi', frase, mancano: ['budget', 'clima'] }`. La risposta è `{ cambi: { fatica: { v: -1, per: 'ginocchio di vetro' } } }`.

- `CAMBI` è l'elenco chiuso; -1 e 1 dicono solo da che parte. `rispostaRitocchi()` ne tiene al massimo due, solo fra quelli chiesti e con parole della frase. **Non cambia niente da sola:** nell'app è un pulsante da toccare.
- **Un altro modello, solo qui:** `gemma-4-26b-a4b-it`, senza ragionare (`enable_thinking: false`: su Cloudflare di suo ragiona, e al primo giro online finiva le parole prima di rispondere). Con `gpt-oss-20b` una proposta su tre era sbagliata, anche con istruzioni più chiare; fargli scrivere prima il significato lo peggiorava. Per questo se Gemma non risponde non si prova l'altro: l'app dice «Non abbiamo capito».
- **Quanto è bravo:** 60 frasi mai viste (`strumenti/frasi-ritocchi-ai-2.json`), una volta sola, con le istruzioni ferme: 49 giuste. L'AI ne ha lette 50: 32 proposte, 4 con qualcosa di sbagliato; su 12 frasi che non chiedevano niente è sempre stata zitta. Una decina somiglia alle frasi vecchie: senza quelle, circa una proposta sbagliata su 7. Ormai sono viste: la prossima prova onesta vuole frasi nuove.
- **Dove sbaglia:** chi si lamenta di una cosa e ne sogna un'altra («qua non si respira, sogno il piumone» = più caldo), e il cammino detto per immagini.
- **Come si prova:** `node strumenti/prova-modello-ritocchi.js [file]` con un `llama-server` acceso e `SOLO=gemma` (era una copia compressa a 4 bit: su Cloudflare può andare un po' diverso).
- Consumo stimato: 960 parole-token lette e 30-40 scritte, a 9.091 e 27.273 neuroni per milione, circa 10 neuroni a frase. Le domande gratis del giorno sono le stesse di «Cambia qualcosa».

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
