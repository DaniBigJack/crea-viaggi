--- a/servizio/parole/worker.js
+++ b/servizio/parole/worker.js
@@ -2,7 +2,7 @@
 // L'AI risponde solo con nomi o numeri degli elenchi e con parole copiate dalla frase: qui si controlla, e tutto il resto si butta. Così non può inventare posti, prezzi o orari, e non serve a nessuno per altro.
 // Non si salva niente: né la frase, né chi l'ha scritta. Il conto delle domande sta in memoria e sparisce da solo.
 const ORIGINE = 'https://danibigjack.github.io';
-const MODELLI = ['@cf/openai/gpt-oss-20b', '@cf/mistralai/mistral-small-3.1-24b-instruct'];   // il secondo solo se il primo non risponde
+const MODELLI = ['@cf/google/gemma-4-26b-a4b-it'];   // il secondo solo se il primo non risponde
 const LIMITI = { frase: 200, racconto: 300, posti: 60, dentro: 40, nome: 90, testo: 260, corpo: 36000, persona: 20 };
 const DESIDERI = { guida: 'drive less', costo: 'spend less', piu: 'a longer trip', meno: 'a shorter trip', natura: 'more nature', mare: 'more sea and beaches', citta: 'more towns, history and museums', cammini: 'more hiking' };
 
