// Le parti di Google e di Anthropic del servizio dell'AI. La chiave sta nel "Secret Manager" di Google e arriva nella variabile ANTHROPIC_API_KEY: mai nel repository.
const crypto = require('crypto');
const functions = require('@google-cloud/functions-framework');
const { Firestore, Timestamp } = require('@google-cloud/firestore');
const Anthropic = require('@anthropic-ai/sdk').default;
const { jsonSchemaOutputFormat } = require('@anthropic-ai/sdk/helpers/json-schema');
const { crea, LIMITI, ISTRUZIONI } = require('./servizio.js');

const MODELLO = 'claude-haiku-5-5';
const SITO = process.env.SITO || 'https://danibigjack.github.io/crea-viaggi/';
const ORIGINI = [new URL(SITO).origin];

const claude = new Anthropic({ timeout: 9000, maxRetries: 1 });
async function modello(testo, quanti) {
  const numeri = Array.from({ length: quanti }, (_, i) => i + 1);
  const r = await claude.messages.parse({
    model: MODELLO,
    max_tokens: 2000,
    system: ISTRUZIONI,
    messages: [{ role: 'user', content: testo }],
    output_config: { effort: 'low', format: jsonSchemaOutputFormat({ type: 'object', properties: { scelte: { type: 'array', items: { type: 'integer', enum: numeri } } }, required: ['scelte'], additionalProperties: false }) }
  });
  console.log('token', r.usage.input_tokens, r.usage.output_tokens);   // per tenere d'occhio la spesa: niente di chi chiama
  if (r.stop_reason !== 'end_turn' || !r.parsed_output) throw new Error('risposta inutilizzabile: ' + r.stop_reason);
  return r.parsed_output.scelte;
}

// Quante richieste oggi, in tutto e per persona. La persona è un'impronta dell'indirizzo IP che cambia ogni giorno, fatta con la chiave segreta:
// senza la chiave, che non è nel database né nelle sue copie, dall'impronta non si torna all'indirizzo.
// I conti dei giorni passati si cancellano alla prima richiesta di un giorno nuovo, e comunque da soli: scadono a fine giornata (campo "scade", vedi README.md)
const db = new Firestore();
async function conta(ip) {
  const oggi = new Date().toISOString().slice(0, 10), chi = crypto.createHmac('sha256', process.env.ANTHROPIC_API_KEY).update(oggi + '|' + ip).digest('hex').slice(0, 16);
  const conti = db.collection('ai'), doc = conti.doc(oggi);
  const [si, primo] = await db.runTransaction(async t => {
    const x = await t.get(doc), d = x.data() || { totale: 0, persone: {} }, mie = d.persone[chi] || 0;
    if (d.totale >= LIMITI.giorno || mie >= LIMITI.persona) return [false, false];
    t.set(doc, { totale: d.totale + 1, persone: { ...d.persone, [chi]: mie + 1 }, scade: Timestamp.fromMillis(Date.parse(oggi) + 864e5) });
    return [true, !x.exists];
  });
  if (primo) await conti.listDocuments().then(L => Promise.all(L.filter(x => x.id < oggi).map(x => x.delete()))).catch(e => console.warn(e.message));
  return si;
}

const letti = new Map();
async function catalogo(dest) {
  const c = letti.get(dest);
  if (c && Date.now() - c.quando < 36e5) return c.blocchi;
  const x = await fetch(`${SITO}catalogo/${dest}/blocchi.json`, { signal: AbortSignal.timeout(5000) });
  if (!x.ok) throw new Error('catalogo ' + x.status);
  const blocchi = (await x.json()).blocks;
  letti.set(dest, { blocchi, quando: Date.now() });
  return blocchi;
}

const gestisci = crea({ modello, conta, catalogo, origini: ORIGINI });
// Dietro Cloud Run l'indirizzo di chi chiama è l'ultimo di X-Forwarded-For: quelli prima li può scrivere chiunque
functions.http('adatta', (req, res) => {
  Object.defineProperty(req, 'ip', { value: String(req.get('x-forwarded-for') || req.socket.remoteAddress).split(',').pop().trim() });
  return gestisci(req, res);
});
