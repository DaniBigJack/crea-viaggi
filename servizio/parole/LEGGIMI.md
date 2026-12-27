# L'AI di «Cambia qualcosa» - spenta

Serve a capire le frasi che l'app da sola non capisce: «mia madre cammina poco ma adora i fiori». L'AI sceglie fra i posti del catalogo che nel viaggio non ci sono; l'app prova ogni posto, calcola orari e strade, e propone solo quello che regge.

- `worker.js`: tutto il servizio, un file solo. Si prova con `node strumenti/prova-servizio.js` (AI finta).
- L'app lo chiama da `cambia.js` (`chiediAI`), **solo** se `parole.js` non capisce tutto. Se non risponde, resta quello che si era capito da soli.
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

Non provato: il servizio vero su Cloudflare, quanto ci mette, e se quel giorno `gpt-oss-20b` è ancora nel piano gratis (alcuni modelli ne sono usciti a luglio 2026).

## Limiti

20 frasi al giorno per persona, contate in memoria e mai salvate. Non ferma chi vuole far danni: può finire le frasi gratis di quel giorno, e l'app torna alle parole semplici. Non può far spendere niente.

## Accendere (Daniele, circa dieci tocchi)

1. Creare un account gratis su dash.cloudflare.com. Se chiede una carta o il piano Paid, fermarsi: non serve.
2. Workers & Pages, creare un Worker, nome `parole`. Nell'editor cancellare tutto, incollare `worker.js`, pubblicare.
3. Nel Worker: Settings, Bindings, aggiungere **Workers AI** con il nome `AI`. In Settings, Observability: lasciare spenti i log.
4. Mandare a Claude l'indirizzo del Worker (finisce con `.workers.dev`). Non è un segreto.
5. Claude, in un solo commit: l'indirizzo in `config.js` (`window.PAROLE_AI`) e in `connect-src` di `index.html`. Finché `MODIFICHE` è spento lo vede solo chi apre l'app con `?prova`.
6. Provare dal telefono con `?prova`, e guardare in Cloudflare quanti neuroni consuma una frase.
7. Prima di `MODIFICHE = true`: Daniele approva la riga nuova della privacy (`privacy.js`, compare da sola).

I passi nella console di Cloudflare vanno ricontrollati quel giorno: cambiano spesso.
