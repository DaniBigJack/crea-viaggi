# Il servizio di «Su misura» (l'AI) - spento

Serve a una cosa sola: fra i cambi di tappa che l'app ha già calcolato e controllato (`scambi.js`), l'AI dice quali preferire in base a cosa piace a chi viaggia.
Non scrive testi, non inventa luoghi, prezzi o orari. Se non risponde, o il limite è raggiunto, l'app sceglie con la sua regola semplice.

- `servizio.js`: controlli, testo per il modello, limiti. Si prova con `node strumenti/prova-scambi.js`.
- `index.js`: la parte di Google (Cloud Run) e di Anthropic. Modello: `claude-haiku-5-5`, il più piccolo ed economico.

## Limiti e spesa

- 5 richieste al giorno per persona, 50 in tutto (`LIMITI` in `servizio.js`).
- Una richiesta costa di solito meno di 0,05 centesimi di dollaro, al massimo circa 0,15 (prezzi di dicembre 2026: 0,10 dollari per milione di parole-token in entrata, 0,50 in uscita). Con 50 richieste al giorno: di solito meno di 1 dollaro al mese, al massimo circa 2.
- Il tetto vero è il credito prepagato di Anthropic, **senza ricarica automatica**: finito il credito si ferma tutto, senza altri addebiti.

## Accendere

Senza AI (gratis): in `config.js` mettere `window.SU_MISURA = 'regole'`, incollare le regole del database (passo 1) e far approvare la riga nuova della privacy.

Con l'AI, nell'ordine:

1. Daniele incolla nella console di Firebase le regole di `strumenti/regole-database.rules` (aggiungono il campo `scambi`).
2. Daniele crea un account su console.anthropic.com, compra il minimo di credito (5 dollari), lascia spenta la ricarica automatica e crea una chiave API. La chiave non si scrive mai in un file, in una chat o nel repository.
3. Nella console di Google Cloud, progetto `trip-planner-dani`:
   - Secret Manager: nuovo segreto `anthropic-key` con la chiave.
   - Cloud Run, "Write a function": nome `su-misura`, regione `europe-west8`, Node.js 22, accesso pubblico senza autenticazione, al massimo 1 istanza, punto d'ingresso `adatta`; incollare `index.js`, `servizio.js` e `package.json`.
   - Nella funzione: il segreto `anthropic-key` come variabile `ANTHROPIC_API_KEY`; l'account di servizio deve poter leggere il segreto e usare Firestore.
   - Firestore, TTL: nuova regola sul gruppo `ai`, campo `scade`.
   - Billing, Budget: un avviso via email a 3 euro al mese.
4. In un solo commit: l'indirizzo della funzione in `config.js` (`window.SU_MISURA`) e in `connect-src` della sicurezza di `index.html`.
5. Daniele approva le frasi nuove della privacy (in `privacy.js`, compaiono da sole quando `SU_MISURA` è acceso). Devono dire **per quanti giorni** resta l'impronta dell'indirizzo IP: di solito entro 2 giorni nel database (scade a fine giornata, e Firestore cancella i documenti scaduti di solito entro 24 ore, senza garanzia) e al massimo 98 giorni nelle copie di sicurezza. Prima di accendere controllare che la regola TTL del passo 3 sia attiva e che le copie durino ancora 98 giorni; se no, cambiare la frase.
6. Prova dal telefono; poi controllare che il limite per persona conti davvero le persone e non un indirizzo di Google (documento di oggi nella raccolta `ai`: due telefoni su reti diverse devono avere due righe).

I passi nella console di Google vanno ricontrollati quel giorno: cambiano spesso.
