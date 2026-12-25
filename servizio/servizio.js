// Il servizio dell'AI, senza le parti di Google e di Anthropic (quelle sono in index.js): si prova con node, senza chiavi.
// Riceve la meta, i cambi di tappa possibili (identificativi del catalogo) e cosa piace. Risponde con i numeri dei cambi scelti, al massimo due.
// Al modello non arriva niente di scritto da chi chiama: i nomi e i testi si leggono dal catalogo pubblicato. L'app ricontrolla la risposta (scambi.js).
const LIMITI = { persona: 5, giorno: 50, opzioni: 40 };
const GUSTI = { natura: 'natura e panorami', mare: 'mare e spiagge', paesi: 'città e paesi', storia: 'storia e musei', cammini: 'camminate', animali: 'animali' };
const ISTRUZIONI = 'Aiuti a personalizzare un viaggio di gruppo. Ti diamo cosa piace a chi viaggia e un elenco numerato di cambi di tappa possibili, tutti già controllati. '
  + 'Scegli al massimo due cambi, solo se il luogo nuovo è chiaramente più adatto a loro di quello che sostituisce. Se nessuno lo è, non scegliere niente.';
const corto = s => String(s || '').slice(0, 160);
const eId = s => typeof s === 'string' && s.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);

// La richiesta, controllata. null = non va bene
function richiesta(q) {
  if (!q || !eId(q.dest) || !Array.isArray(q.gusti) || !Array.isArray(q.opzioni)) return null;
  const gusti = [...new Set(q.gusti)];
  if (!gusti.length || !gusti.every(g => Object.hasOwn(GUSTI, g))) return null;
  if (!q.opzioni.length || q.opzioni.length > LIMITI.opzioni) return null;
  if (!q.opzioni.every(o => o && eId(o.via) && eId(o.metti) && Number.isInteger(o.giorno) && o.giorno >= 0 && o.giorno < 30)) return null;
  return { dest: q.dest, gusti, opzioni: q.opzioni };
}

// Il testo per il modello, fatto solo con il catalogo. null = un luogo non è nel catalogo
function testo({ dest, gusti, opzioni }, blocchi) {
  const B = new Map(blocchi.map(b => [b.id, b])), luogo = b => `«${b.name}» (${b.category}): ${corto(b.text)}`;
  if (!opzioni.every(o => B.has(o.via) && B.has(o.metti))) return null;
  return [`Meta: ${dest}`, `Piace: ${gusti.map(g => GUSTI[g]).join(', ')}`, 'Cambi possibili:',
    ...opzioni.map((o, i) => `${i + 1}. Giorno ${o.giorno + 1}. Ora: ${luogo(B.get(o.via))}\n   Al suo posto: ${luogo(B.get(o.metti))}`)].join('\n');
}

// modello(testo, quanti) -> numeri da 1 a quanti. conta(ip) -> false se il limite è raggiunto. catalogo(dest) -> i blocchi di quella meta
function crea({ modello, conta, catalogo, origini }) {
  return async (req, res) => {
    const origine = req.get('origin'), nostra = origini.includes(origine);
    if (nostra) res.set({ 'Access-Control-Allow-Origin': origine, Vary: 'Origin' });
    if (!nostra) return res.status(403).json({ errore: 'origine' });
    if (req.method === 'OPTIONS') return res.set({ 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' }).status(204).send('');
    if (req.method !== 'POST') return res.status(405).json({ errore: 'metodo' });
    const q = richiesta(req.body);
    if (!q) return res.status(400).json({ errore: 'richiesta' });
    try {
      const t = testo(q, await catalogo(q.dest));
      if (!t) return res.status(400).json({ errore: 'luogo' });
      if (!await conta(req.ip)) return res.status(429).json({ errore: 'limite' });   // si conta solo quello che si paga
      const n = q.opzioni.length, numeri = await modello(t, n);
      res.json({ scelte: [...new Set(numeri)].filter(x => Number.isInteger(x) && x >= 1 && x <= n).slice(0, 2).map(x => x - 1) });
    } catch (e) {
      console.error(e.status || '', e.message);
      res.status(502).json({ errore: 'servizio' });
    }
  };
}

module.exports = { crea, richiesta, testo, LIMITI, GUSTI, ISTRUZIONI };
