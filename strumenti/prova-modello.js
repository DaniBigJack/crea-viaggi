// «Raccontaci il viaggio» con il modello vero, senza toccare il servizio online né le frasi gratis dei visitatori: il telefono legge (racconto.js), worker.js di questa cartella chiede, un gpt-oss-20b acceso su questo computer risponde.
//   llama-server -m gpt-oss-20b.gguf --jinja -c 4096 --port 8790     e poi     node strumenti/prova-modello.js [file.json] [da-a]
// Il file è fatto come frasi-racconto.json. Una risposta che manca nell'atteso deve restare aperta
const fs = require('fs'), path = require('path'), radice = path.join(__dirname, '..'), R = require(path.join(radice, 'racconto.js')), A = require(path.join(radice, 'abbina.js'));
const URL_ = process.env.MODELLO || 'http://127.0.0.1:8790', [file = path.join(__dirname, 'frasi-racconto-ai.json'), quali = ''] = process.argv.slice(2);
(async () => {
  const cat = JSON.parse(fs.readFileSync(path.join(radice, 'catalogo/sommario.json'), 'utf8')), W = (await import('data:text/javascript;base64,' + fs.readFileSync(path.join(radice, 'servizio/parole/worker.js')).toString('base64'))).default;
  let pensa = '', grezzo = ''; const AI = { async run(m, x) { const r = await fetch(URL_ + '/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: x.messages, max_tokens: x.max_completion_tokens || x.max_tokens, temperature: x.temperature ?? 1, seed: +process.env.SEME || 7, cache_prompt: true, chat_template_kwargs: { reasoning_effort: process.env.SFORZO || x.reasoning_effort || 'low' } }) }); if (!r.ok) throw new Error('modello ' + r.status); const j = await r.json(); pensa = (j.choices[0].message.reasoning_content || '').replace(/\s+/g, ' ').trim(); grezzo = (j.choices[0].message.content || '').replace(/\s+/g, ' ').trim(); return j; } };
  const [da, a] = quali.split('-').map(Number), L = JSON.parse(fs.readFileSync(file, 'utf8')).slice(da ? da - 1 : 0, a || undefined), n = { giuste: 0, chieste: 0, bene: 0, sbagliate: 0, mancate: 0 }; let ip = 0;
  for (const [f, atteso] of L) {
    const x = R.capisci(f, { cat, oggi: '2026-12-28', citta: A.CITTA }); let y = x, detto = ''; pensa = grezzo = '';
    const t = Date.now(); if (x.chiedere) { n.chieste++; const r = await W.fetch(new Request('https://servizio/', { method: 'POST', headers: { Origin: W.prove.ORIGINE, 'CF-Connecting-IP': String(++ip) }, body: JSON.stringify({ tipo: 'racconto', ...x.chiedere }) }), { AI }), j = await r.json(); detto = JSON.stringify(j.risposte || j); if (j.risposte) y = R.aggiungi(x, j.risposte); }
    const v = { ...Object.fromEntries(Object.entries(y.r).map(([k, z]) => [k, z.v])), ...(y.persone && { persone: y.persone.v }), ...(y.senza && { senza: true }) }, E = [];
    for (const k of [...R.CHIAVI, 'persone', 'senza']) { const w = [].concat(atteso[k] ?? null), va = w.includes(v[k] ?? null), diAI = k === 'persone' || k === 'senza' ? y[k]?.ai : y.r[k]?.ai; if (diAI) va ? n.bene++ : n.sbagliate++; if (!va) { E.push(`${k}: ${v[k] ?? 'aperta'} invece di ${w}`); if (v[k] == null) n.mancate++; } }
    if (!E.length) n.giuste++; console.log(`${E.length ? 'NO   ' : 'ok   '} «${f}»${x.chiedere ? ` ${Math.round((Date.now() - t) / 1000)}s [${x.chiedere.frase}] ${detto}` : ''}${E.length ? '  -> ' + E.join('; ') : ''}${E.length && pensa ? '\n        pensa: ' + pensa.slice(0, 700) + '\n        scrive: ' + grezzo.slice(0, 300) : ''}`);
  }
  console.log(`${n.giuste} frasi giuste su ${L.length}; chieste al modello ${n.chieste}; risposte sue: ${n.bene} giuste, ${n.sbagliate} sbagliate; rimaste aperte e si capivano: ${n.mancate}`);
})();
