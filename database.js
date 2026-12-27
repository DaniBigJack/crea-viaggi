// I viaggi creati, nel database (Firestore). Si parla direttamente con il suo servizio web: niente librerie da scaricare, niente account.
// Un viaggio ha un codice segreto, che è il suo link. Chi lo crea ha anche una chiave: serve per cambiarne i dettagli e per cancellarlo per tutti.
(function (root) {
  const LETTERE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', ANNO = 365 * 864e5, DETTAGLI = ['start', 'voli', 'persone', 'citta', 'variante'];
  const eCodice = s => /^[A-Za-z0-9]{22}$/.test(s || '');
  // 22 caratteri a caso: più di 10^39 possibilità, non si indovina
  function codice() {
    let s = '';
    while (s.length < 22) for (const n of crypto.getRandomValues(new Uint8Array(32))) if (n < 248 && s.length < 22) s += LETTERE[n % 62];
    return s;
  }
  const impronta = async chiave => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chiave)))].map(n => n.toString(16).padStart(2, '0')).join('');

  const scrivi = v => typeof v === 'number' ? { integerValue: String(v) } : typeof v === 'boolean' ? { booleanValue: v } : v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === 'object' ? { mapValue: { fields: campi(v) } } : { stringValue: v };
  const campi = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, scrivi(v)]));
  const leggi = f => 'integerValue' in f ? Number(f.integerValue) : 'booleanValue' in f ? f.booleanValue : 'mapValue' in f ? valori(f.mapValue.fields) : f.timestampValue || f.stringValue;
  const valori = (o = {}) => Object.fromEntries(Object.entries(o).map(([k, f]) => [k, leggi(f)]));
  const viaggio = d => ({ id: d.name.split('/').pop(), ...valori(d.fields) });

  function apri({ projectId, apiKey, url = 'https://firestore.googleapis.com/v1' }) {
    const nome = `projects/${projectId}/databases/(default)/documents`;
    // gettone: solo per Daniele, dopo l'accesso con Google
    async function chiedi(dove, { corpo, metodo = corpo ? 'POST' : 'GET', gettone } = {}) {
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
      try {
        const x = await fetch(`${url}/${nome}${dove}${dove.includes('?') ? '&' : '?'}key=${apiKey}`, { method: metodo, signal: stop.signal, cache: 'no-store', headers: { ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(gettone ? { Authorization: 'Bearer ' + gettone } : {}) }, body: corpo && JSON.stringify(corpo) });
        const j = await x.json();
        if (!x.ok) throw Object.assign(new Error(`database ${x.status}: ${j.error?.message}`), { stato: j.error?.status });
        return j;
      } finally { clearTimeout(t); }
    }
    const adesso = (...c) => c.map(fieldPath => ({ fieldPath, setToServerValue: 'REQUEST_TIME' }));
    const scritture = writes => chiedi(':commit', { corpo: { writes } }), cambia = scrittura => scritture([scrittura]);

    // null = non c'è più (cancellato o scaduto). Se il database non risponde dà errore: non vuol dire che il viaggio non ci sia
    async function prendi(id) {
      try { const d = viaggio(await chiedi('/viaggi/' + id)); return d.cancella ? null : d; }
      catch (e) { if (e.stato === 'NOT_FOUND' && /^database 404: Document /.test(e.message)) return null; throw e; }
    }
    return {
      prendi,
      // v: il viaggio come lo restituisce Viaggi.pulito
      async crea(id, chiave, v) {
        try {
          await cambia({ update: { name: `${nome}/viaggi/${id}`, fields: campi({ ...v, impronta: await impronta(chiave), scade: new Date(Date.now() + ANNO) }) }, updateTransforms: adesso('creato', 'aperto'), currentDocument: { exists: false } });
        } catch (e) { if (e.stato !== 'ALREADY_EXISTS') throw e; }   // la prima prova era arrivata, ma non la risposta
      },
      // Aperto oggi: la scadenza riparte da 12 mesi. Al massimo una volta al giorno
      async segna(d) {
        if (Date.now() - Date.parse(d.aperto) < 864e5) return;
        await cambia({ update: { name: `${nome}/viaggi/${d.id}`, fields: campi({ scade: new Date(Date.now() + ANNO) }) }, updateMask: { fieldPaths: ['scade'] }, updateTransforms: adesso('aperto'), currentDocument: { exists: true } });
      },
      // Con la chiave si cambiano i dettagli, o solo i giorni (quali: ['modifiche']): quello che in v non c'è si toglie. La chiave passa in un documento che nessuno può leggere,
      // nella stessa scrittura, e subito dopo si toglie. Se quest'ultima parte non riesce non fa danni: da sola quella prova non vale più.
      // Però ferma la scrittura dopo: per questo, a un rifiuto, la si toglie e si riprova una volta
      async aggiorna(id, chiave, v, quali = DETTAGLI) {
        const fields = campi(Object.fromEntries(quali.filter(k => k in v).map(k => [k, v[k]])));
        const via = () => chiedi('/prove/' + id, { metodo: 'DELETE' }), manda = () => scritture([
          { update: { name: `${nome}/prove/${id}`, fields: campi({ chiave }) }, updateTransforms: adesso('quando') },
          { update: { name: `${nome}/viaggi/${id}`, fields }, updateMask: { fieldPaths: quali }, currentDocument: { exists: true } }
        ]);
        await manda().catch(async e => { if (e.stato !== 'PERMISSION_DENIED') throw e; await via(); await manda(); });
        await via().catch(e => console.warn(e));
      },
      // Con la chiave il viaggio si svuota subito, poi si toglie. Se la seconda parte non riesce, ci pensa Google
      async cancella(id, chiave) {
        if (!await prendi(id)) return;
        await cambia({ update: { name: `${nome}/viaggi/${id}`, fields: campi({ impronta: await impronta(chiave), cancella: chiave }) }, updateTransforms: adesso('scade'), currentDocument: { exists: true } });
        // Con il viaggio va via anche la chiave rimasta in "prove", se un cambio si era interrotto a metà
        await Promise.all(['/viaggi/', '/prove/'].map(d => chiedi(d + id, { metodo: 'DELETE' }).catch(e => console.warn(e))));
      },
      // Il numero WhatsApp di Daniele, che lo scrive nella console. null = non c'è ancora
      contatto: () => chiedi('/pubblico/contatto').then(d => valori(d.fields).whatsapp ?? null, e => { if (e.stato === 'NOT_FOUND') return null; throw e; }),
      // Solo Daniele
      async elenco(gettone, pagina = '') {
        const x = await chiedi(`/viaggi?pageSize=100&orderBy=creato%20desc${pagina ? '&pageToken=' + encodeURIComponent(pagina) : ''}`, { gettone });
        return { viaggi: (x.documents || []).map(viaggio), altri: x.nextPageToken || '' };
      },
      togli: (gettone, id) => chiedi('/viaggi/' + id, { metodo: 'DELETE', gettone })
    };
  }

  const api = { eCodice, codice, impronta, apri };
  if (typeof module === 'object') module.exports = api; else root.Database = { ...api, ...apri(root.FIREBASE) };
})(this);
