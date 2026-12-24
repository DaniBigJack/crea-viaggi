// Prove del database: nessuno può elencare i viaggi, leggerne uno senza il link o cancellare quello di un altro.
// Usa una copia locale del database (emulatore di Firebase, serve Java 21), mai quello vero. Dalla cartella strumenti:
//   npx firebase-tools@15 emulators:exec --only firestore --project demo-crea "node prova-regole.js"
const B = require('../database.js');
const url = `http://${process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8085'}/v1`, D = B.apri({ projectId: 'demo-crea', apiKey: 'x', url });
const radice = `${url}/projects/demo-crea/databases/(default)/documents`;
let ok = 0, ko = 0;
const prova = (nome, bene, visto) => { bene ? ok++ : ko++; console.log((bene ? 'ok    ' : 'NO    ') + nome + (bene ? '' : '  -> ' + JSON.stringify(visto)?.slice(0, 400))); };
const esito = p => p.then(() => 'ok', e => e.stato || e.message);
const gettone = uid => { const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'); return `${b({ alg: 'none', typ: 'JWT' })}.${b({ sub: uid, user_id: uid, aud: 'demo-crea', iss: 'https://securetoken.google.com/demo-crea', iat: 1, exp: 4e9, firebase: { sign_in_provider: 'google.com', identities: {} } })}.`; };
// "owner" salta le regole: serve solo a preparare le prove
const grezzo = async (metodo, dove, corpo, chi) => { const x = await fetch(radice + dove, { method: metodo, headers: { 'Content-Type': 'application/json', ...(chi ? { Authorization: 'Bearer ' + chi } : {}) }, body: corpo && JSON.stringify(corpo) }); const j = await x.json(); return x.ok ? 'ok' : (Array.isArray(j) ? j[0] : j).error.status; };
const s = stringValue => ({ stringValue }), n = x => ({ integerValue: String(x) }), t = ms => ({ timestampValue: new Date(Date.now() + ms).toISOString() }), g = 864e5, mappa = fields => ({ mapValue: { fields } });

(async () => {
  const v = { dest: 'croazia', route: 'hr-laghi-canyon', start: '2027-06-12', r: { mese: 6, giorni: 8, budget: 1, clima: 2, selvaggio: 3, fatica: 3 } };
  const id = B.codice(), k = B.codice();
  prova('i codici sono lunghi 22 e sempre diversi', new Set(Array.from({ length: 5000 }, B.codice)).size === 5000 && Array.from({ length: 5000 }, B.codice).every(B.eCodice));
  prova('chiunque crea un viaggio', await esito(D.crea(id, k, v)) === 'ok');
  prova('  la stessa richiesta due volte non dà errore', await esito(D.crea(id, k, v)) === 'ok');
  const d = await D.prendi(id);
  prova('  con il link si legge, uguale', JSON.stringify([d.dest, d.route, d.start, Object.keys(v.r).map(x => d.r[x])]) === JSON.stringify([v.dest, v.route, v.start, Object.values(v.r)]), d);
  prova('  la chiave non è nel database, e la scadenza è tra 12 mesi', !JSON.stringify(d).includes(k) && Math.round((Date.parse(d.scade) - Date.now()) / g) === 365, d);
  const idd = B.codice(), voli = { arrivo: '2027-06-13T01:30', rientro: '2027-06-20' }, con = { ...v, persone: 4, citta: 'lamezia-terme', flessibile: true, voli };
  prova('con persone, città, mese flessibile e voli si crea', await esito(D.crea(idd, k, con)) === 'ok');
  const dd = await D.prendi(idd);
  prova('  e si rilegge uguale', dd.persone === 4 && dd.citta === 'lamezia-terme' && dd.flessibile === true && JSON.stringify([dd.voli.arrivo, dd.voli.rientro]) === JSON.stringify(Object.values(voli)), dd);
  prova('  chi l\'ha creato lo cancella', await esito(D.cancella(idd, k)) === 'ok' && await D.prendi(idd) === null);
  prova('un codice che non esiste: non c\'è', await D.prendi(B.codice()) === null);

  // Nessuno elenca
  const estraneo = gettone('estraneo');
  await grezzo('PATCH', '/organizzatori/daniele', { fields: {} }, 'owner');
  prova('nessuno può elencare i viaggi', await grezzo('GET', '/viaggi') === 'PERMISSION_DENIED');
  prova('  nemmeno con una ricerca', await grezzo('POST', ':runQuery', { structuredQuery: { from: [{ collectionId: 'viaggi' }], limit: 1 } }) === 'PERMISSION_DENIED');
  prova('  nemmeno con un account Google qualunque', await esito(D.elenco(estraneo)) === 'PERMISSION_DENIED');
  prova('nessuno può nominarsi organizzatore, o vedere chi lo è', await grezzo('PATCH', '/organizzatori/estraneo', { fields: {} }, estraneo) === 'PERMISSION_DENIED' && await grezzo('GET', '/organizzatori/daniele', null, estraneo) === 'PERMISSION_DENIED');
  prova('contatto non ancora scritto: non c\'è', await D.contatto() === null);
  await grezzo('PATCH', '/pubblico/contatto', { fields: { whatsapp: s('+39 000 0000000') } }, 'owner');
  prova('  scritto dalla console, lo legge chiunque', await D.contatto() === '+39 000 0000000');
  prova('  ma nessuno lo cambia, lo cancella o vede altro lì accanto', await grezzo('PATCH', '/pubblico/contatto', { fields: { whatsapp: s('1') } }) === 'PERMISSION_DENIED' && await grezzo('DELETE', '/pubblico/contatto', null, estraneo) === 'PERMISSION_DENIED' && await grezzo('GET', '/pubblico') === 'PERMISSION_DENIED' && await grezzo('GET', '/pubblico/altro') === 'PERMISSION_DENIED' && await grezzo('PATCH', '/pubblico/altro', { fields: {} }) === 'PERMISSION_DENIED');
  prova('non si può scrivere altrove', await grezzo('PATCH', '/altro/x', { fields: {} }) === 'PERMISSION_DENIED');

  // Nessuno cancella o cambia il viaggio di un altro
  prova('senza chiave non si cancella', await grezzo('DELETE', '/viaggi/' + id) === 'PERMISSION_DENIED' && await grezzo('DELETE', '/viaggi/' + id, null, estraneo) === 'PERMISSION_DENIED');
  prova('  né con una chiave sbagliata', await esito(D.cancella(id, B.codice())) === 'PERMISSION_DENIED');
  prova('  né con l\'impronta al posto della chiave', await grezzo('PATCH', '/viaggi/' + id, { fields: { impronta: s(d.impronta), cancella: s(d.impronta), scade: t(0) } }) === 'PERMISSION_DENIED');
  const cambiati = [];
  for (const [c, x] of [['route', s('altro')], ['start', s('2027-07-01')], ['impronta', s('0'.repeat(64))], ['nuovo', s('x')], ['persone', n(3)], ['citta', s('roma')], ['voli', mappa({ arrivo: s('2027-06-12T10:00') })]]) cambiati.push(await grezzo('PATCH', `/viaggi/${id}?updateMask.fieldPaths=${c}`, { fields: { [c]: x } }));
  prova('nessuno cambia percorso, data, impronta, persone, città o voli', cambiati.every(x => x === 'PERMISSION_DENIED'), cambiati);
  prova('appena aperto, la scadenza non si sposta', await esito(D.segna({ id, aperto: '2020-01-01T00:00:00Z' })) === 'PERMISSION_DENIED');

  // Viaggi mal fatti
  const buono = { dest: s('croazia'), route: s('hr-laghi-canyon'), start: s('2027-06-12'), r: { mapValue: { fields: Object.fromEntries(Object.entries(v.r).map(([c, x]) => [c, n(x)])) } }, impronta: s('a'.repeat(64)), scade: t(365 * g) };
  const crea = (cambi, codice = B.codice()) => { const fields = { ...buono, ...cambi }; for (const c in fields) if (!fields[c]) delete fields[c]; return grezzo('POST', ':commit', { writes: [{ update: { name: `projects/demo-crea/databases/(default)/documents/viaggi/${codice}`, fields }, updateTransforms: ['creato', 'aperto'].filter(c => !(c in cambi)).map(fieldPath => ({ fieldPath, setToServerValue: 'REQUEST_TIME' })), currentDocument: { exists: false } }] }); };
  prova('(controllo: quello giusto passa)', await crea({}) === 'ok');
  prova('  e con un volo solo, o con una variante del percorso', await crea({ voli: mappa({ arrivo: s('2027-06-12T16:00') }) }) === 'ok' && await crea({ variante: s('bergen'), voli: mappa({ rientro: s('2027-06-19T09:30') }) }) === 'ok');
  const mal = {
    'zero persone': { persone: n(0) }, '13 persone': { persone: n(13) }, 'persone a parole': { persone: s('due') }, 'città strana': { citta: s('Via Roma, 1') }, 'città lunga': { citta: s('a'.repeat(61)) }, 'voli vuoti': { voli: mappa({}) }, 'voli a parole': { voli: s('2027-06-12T16:00') }, 'numero di volo': { voli: mappa({ arrivo: s('2027-06-12T16:00'), numero: s('AZ123') }) }, 'numero di volo al posto dell\'ora': { voli: mappa({ arrivo: s('AZ123') }) }, 'ora con altro testo': { voli: mappa({ arrivo: s('2027-06-12T16:00 ABC') }) }, 'variante strana': { variante: s('<b>') }, 'flessibile falso': { flessibile: { booleanValue: false } },
    'un campo in più': { email: s('a@b.it') }, 'senza percorso': { route: null }, 'senza risposte': { r: null }, 'nome strano': { dest: s('../x') }, 'testo lungo': { route: s('a'.repeat(61)) }, 'data strana': { start: s('domani') },
    'risposta fuori scala': { r: { mapValue: { fields: { ...buono.r.mapValue.fields, mese: n(13) } } } }, 'risposta in più': { r: { mapValue: { fields: { ...buono.r.mapValue.fields, nome: s('x') } } } }, 'risposta mancante': { r: { mapValue: { fields: { mese: n(6) } } } },
    'risposta con testo': { r: { mapValue: { fields: { ...buono.r.mapValue.fields, fatica: s('x') } } } }, 'impronta corta': { impronta: s('abc') }, 'scade tra 10 anni': { scade: t(3650 * g) }, 'già scaduto': { scade: t(-g) }, 'data di creazione falsa': { creato: t(-9 * g) }, 'già cancellato': { cancella: s(k) }
  };
  for (const [nome, cambi] of Object.entries(mal)) { const x = await crea(cambi); prova('non si crea: ' + nome, x === 'PERMISSION_DENIED', x); }
  prova('non si crea: codice corto, facile da indovinare', await crea({}, 'prova') === 'PERMISSION_DENIED');

  // Chi ha solo il link prova a prendersi il viaggio: a riscriverlo, a toglierne un pezzo o a cancellarlo con una chiave sua
  const va = B.codice(), mia = B.codice(), suo = `projects/demo-crea/databases/(default)/documents/viaggi/${va}`, ora = (...c) => c.map(fieldPath => ({ fieldPath, setToServerValue: 'REQUEST_TIME' })), scrivi = (...writes) => grezzo('POST', ':commit', { writes });
  await D.crea(va, k, con);
  const prima = JSON.stringify(await D.prendi(va)), altro = { ...buono, impronta: s(await B.impronta(mia)) }, tentativi = {
    'riscriverlo con uno ben fatto': [{ update: { name: suo, fields: altro }, updateTransforms: ora('creato', 'aperto') }],
    'toglierlo e rifarlo in un colpo solo': [{ delete: suo }, { update: { name: suo, fields: altro }, updateTransforms: ora('creato', 'aperto') }],
    'togliere un pezzo': [{ update: { name: suo, fields: {} }, updateMask: { fieldPaths: ['persone'] } }],
    'cancellarlo con chiave e impronta proprie': [{ update: { name: suo, fields: { impronta: s(await B.impronta(mia)), cancella: s(mia) } }, updateTransforms: ora('scade') }],
    'spostare solo la scadenza': [{ update: { name: suo, fields: { scade: t(365 * g) } }, updateMask: { fieldPaths: ['scade'] } }],
    'scrivere qualcosa sotto il viaggio': [{ update: { name: suo + '/note/x', fields: { a: s('b') } } }]
  };
  for (const [nome, w] of Object.entries(tentativi)) { const x = await scrivi(...w); prova('con il link non si può: ' + nome, x === 'PERMISSION_DENIED', x); }
  prova('  e il viaggio è rimasto com\'era', JSON.stringify(await D.prendi(va)) === prima);
  for (const [nome, cambi] of Object.entries({ 'a capo dopo il nome': { dest: s('croazia\n<img>') }, 'a capo dopo la data': { start: s('2027-06-12\nx') }, 'numero con la virgola': { r: { mapValue: { fields: { ...buono.r.mapValue.fields, mese: { doubleValue: 6.5 } } } } }, 'elenco al posto delle risposte': { r: { arrayValue: { values: [n(1)] } } }, 'testo enorme': { citta: s('a'.repeat(1e5)) } })) { const x = await crea(cambi); prova('non si crea: ' + nome, x === 'PERMISSION_DENIED', x); }

  // Apertura e scadenza
  const vecchio = async (aperto, scade) => { const x = B.codice(); await grezzo('PATCH', '/viaggi/' + x, { fields: { ...buono, impronta: s(await B.impronta(k)), creato: t(-300 * g), aperto: t(aperto), scade: t(scade) } }, 'owner'); return x; };
  const a = await vecchio(-200 * g, 165 * g);
  await D.segna(await D.prendi(a));
  prova('aperto dopo mesi: la scadenza riparte da 12 mesi', Math.round((Date.parse((await D.prendi(a)).scade) - Date.now()) / g) === 365, await D.prendi(a));
  const z = await vecchio(-366 * g, -g);
  prova('dopo 12 mesi senza aperture non si legge più', await esito(D.prendi(z)) === 'PERMISSION_DENIED');
  prova('  e non si può riaprire', await esito(D.segna({ id: z, aperto: '2020-01-01T00:00:00Z' })) === 'PERMISSION_DENIED');

  // Chi l'ha creato, e Daniele
  prova('con la chiave si cancella per tutti', await esito(D.cancella(id, k)) === 'ok' && await D.prendi(id) === null && await grezzo('GET', '/viaggi/' + id, null, 'owner') === 'NOT_FOUND');
  prova('  cancellare due volte non dà errore', await esito(D.cancella(id, k)) === 'ok');
  const m = await vecchio(-g, 300 * g);
  await grezzo('PATCH', '/viaggi/' + m, { fields: { impronta: s('a'.repeat(64)), cancella: s(k), scade: t(0) } }, 'owner');
  prova('  se si interrompe a metà, per l\'app non c\'è già più', await D.prendi(m) === null);
  const io = gettone('daniele'), L = await D.elenco(io);
  prova('Daniele vede i viaggi, dal più nuovo', L.viaggi.length >= 3 && L.viaggi.every((x, i, y) => !i || !x.creato || y[i - 1].creato >= x.creato), L);
  prova('  e può cancellarne uno', await esito(D.togli(io, a)) === 'ok' && await D.prendi(a) === null);

  console.log(`\n${ok} prove su ${ok + ko} superate`);
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
