# L'AI di «Cambia qualcosa» - si vede solo con `?prova`

Serve a capire le frasi che l'app da sola non capisce: «mia madre cammina poco ma adora i fiori». L'AI sceglie fra i posti del catalogo che nel viaggio non ci sono; l'app prova ogni posto, calcola orari e strade, e propone solo quello che regge.

- `worker.js`: tutto il servizio, un file solo. Si prova con `node strumenti/prova-servizio.js` (AI finta).
- L'app lo chiama da `cambia.js` (`chiediAI`), **solo** se la frase dice più di una richiesta semplice («guidare meno» resta sul telefono, «un bagno caldo dopo tanta strada» no). Se non risponde, resta quello che si era capito da soli.
- L'AI risponde con nomi dell'elenco e parole copiate dalla frase. Il resto si butta: non può scrivere prezzi, orari o posti suoi.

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

## Come si pubblica

Daniele ha collegato il repository a Cloudflare (Worker `crea-viaggi`, 27 dicembre 2026). Da solo non basta: senza `wrangler.jsonc` Cloudflare pubblicherebbe una seconda copia di tutta l'app, a ogni aggiornamento di ogni ramo. Quindi nella console, Settings, Build:

- **Root directory**: `servizio/parole` (lì c'è `wrangler.jsonc`, che collega anche l'AI e tiene spento il registro).
- **Build watch paths**: `servizio/parole/*`, se no riparte a ogni cambio del catalogo.
- **Builds for non-production branches**: spento. Il ramo di produzione è `main`.

Da lì in poi `worker.js` va su Cloudflare da solo quando arriva su `main`, quindi con il sì di Daniele. Mai il piano Paid, mai una carta.

L'indirizzo è in `config.js` (`window.PAROLE_AI`) e in `connect-src` di `index.html`. Finché `MODIFICHE` è spento lo usa solo chi apre l'app con `?prova`. Per spegnere l'AI: `window.PAROLE_AI = ''`.

## Prima di accendere per tutti

1. Le frasi di `frasi.json` mandate al servizio vero, e quanto ci mette.
2. In Cloudflare, quanti neuroni consuma una frase.
3. Daniele approva la riga nuova della privacy (`privacy.js`, compare da sola con `MODIFICHE`).

I nomi dei bottoni di Cloudflare cambiano spesso: vanno ricontrollati.
