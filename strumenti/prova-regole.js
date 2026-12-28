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
  const ids = B.codice(), scambi = 'g2-hr-vecchio-luogo-hr-nuovo-luogo~g4-a-b';
  prova('con le tappe cambiate («Su misura») si crea e si rilegge', await esito(D.crea(ids, k, { ...v, scambi })) === 'ok' && (await D.prendi(ids)).scambi === scambi);
  prova('  e chi l\'ha creato cambia ancora i dettagli', await esito(D.aggiorna(ids, k, { ...v, persone: 2 })) === 'ok' && (await D.prendi(ids)).scambi === scambi);
  const storte = ['', 'x', 'g2-a-b~g3-c-d~g4-e-f', 'g2-<b>', 'g2-' + 'a'.repeat(300), 5], esiti = [];
  for (const x of storte) esiti.push(await esito(D.crea(B.codice(), k, { ...v, scambi: x })));
  prova('  scritte male, il database le rifiuta', esiti.every(x => x !== 'ok'), esiti);
  // I giorni cambiati prima di creare il viaggio («Cambia qualcosa», modifiche.js)
  const idm = B.codice(), modifiche = 'g1-2~hr-altro-viaggio--da-spalato--g3-4~g5--no--hr-un-luogo--si--hr-altro--0930~g6-8';
  prova('con i giorni cambiati («Cambia qualcosa») si crea e si rilegge', await esito(D.crea(idm, k, { ...v, modifiche })) === 'ok' && (await D.prendi(idm)).modifiche === modifiche);
  prova('  e chi l\'ha creato cambia ancora i dettagli, ma i giorni restano quelli', await esito(D.aggiorna(idm, k, { ...v, persone: 2 })) === 'ok' && (await D.prendi(idm)).modifiche === modifiche);
  const lunga = 'g1' + '~g2'.repeat(99), brutte = ['', 'x', 'g1~', 'a--b--c--g1', 'g1-2-3', 'g1--<b>', 'g123', 'G1', 'g1 ciao', lunga + '~g3', 5], esitiM = [];
  // I giorni si cambiano anche dopo (giorni.js): solo quelli, e solo con la chiave
  const nuovi1 = 'g1-3~g5-8', letto1 = await D.prendi(idm), diversi = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(c => !require('util').isDeepStrictEqual(a[c], b[c]));   // l'ordine dei campi lo decide il database
  prova('  dopo, con la chiave si cambiano solo i giorni, e il resto resta', await esito(D.aggiorna(idm, k, { modifiche: nuovi1 }, ['modifiche'])) === 'ok' && (x => x.modifiche === nuovi1 && diversi(x, letto1).join() === 'modifiche')(await D.prendi(idm)), diversi(await D.prendi(idm), letto1).map(c => [c, letto1[c]]));
  prova('  con una chiave sbagliata no, né scritti male, né dove ci sono le tappe cambiate', await esito(D.aggiorna(idm, B.codice(), { modifiche }, ['modifiche'])) === 'PERMISSION_DENIED' && await esito(D.aggiorna(idm, k, { modifiche: 'Ciao!' }, ['modifiche'])) === 'PERMISSION_DENIED' && await esito(D.aggiorna(ids, k, { modifiche }, ['modifiche'])) === 'PERMISSION_DENIED' && (await D.prendi(idm)).modifiche === nuovi1);
  prova('  si rimette il viaggio com\'era, e si cambia di nuovo', await esito(D.aggiorna(idm, k, {}, ['modifiche'])) === 'ok' && !('modifiche' in await D.prendi(idm)) && await esito(D.aggiorna(idm, k, { modifiche }, ['modifiche'])) === 'ok' && (await D.prendi(idm)).modifiche === modifiche);
  prova('  il percorso e le risposte no, neanche insieme ai giorni', await esito(D.aggiorna(idm, k, { modifiche: nuovi1, route: 'altro' }, ['modifiche', 'route'])) === 'PERMISSION_DENIED' && await esito(D.aggiorna(idm, k, { modifiche: nuovi1, r: { ...v.r, mese: 1 } }, ['modifiche', 'r'])) === 'PERMISSION_DENIED');
  for (const x of brutte) esitiM.push(await esito(D.crea(B.codice(), k, { ...v, modifiche: x })));
  prova('  scritti male il database li rifiuta, e al massimo sono 300 lettere', esitiM.every(x => x !== 'ok') && await esito(D.crea(B.codice(), k, { ...v, modifiche: lunga })) === 'ok', esitiM);
  prova('  insieme alle tappe cambiate no: parlerebbero di altri giorni', await esito(D.crea(B.codice(), k, { ...v, modifiche, scambi })) !== 'ok');

  // Nessuno elenca
  const estraneo = gettone('estraneo');
  await grezzo('PATCH', '/organizzatori/daniele', { fields: {} }, 'owner');
  prova('nessuno può elencare i viaggi', await grezzo('GET', '/viaggi') === 'PERMISSION_DENIED');
  prova('  nemmeno con una ricerca', await grezzo('POST', ':runQuery', { structuredQuery: { from: [{ collectionId: 'viaggi' }], limit: 1 } }) === 'PERMISSION_DENIED');
  const query = { from: [{ collectionId: 'viaggi', allDescendants: true }], limit: 1 };
  prova('  né contarli, cercarli in tutto il database o vedere che raccolte ci sono', await grezzo('POST', ':runAggregationQuery', { structuredAggregationQuery: { structuredQuery: query, aggregations: [{ alias: 'n', count: {} }] } }) === 'PERMISSION_DENIED' && await grezzo('POST', ':runQuery', { structuredQuery: query }) === 'PERMISSION_DENIED' && await grezzo('POST', ':listCollectionIds', {}) === 'PERMISSION_DENIED' && await grezzo('POST', `/viaggi/${id}:listCollectionIds`, {}) === 'PERMISSION_DENIED');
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

  // Chi l'ha creato lo cambia con la chiave
  const cv = B.codice(), nuovi = { start: '2027-06-13', voli: { arrivo: '2027-06-13T18:20', rientro: '2027-06-21T07:05' }, persone: 3, citta: 'roma', variante: 'zara' };
  await D.crea(cv, k, v);
  const nato = await D.prendi(cv);
  prova('con la chiave si cambiano data, voli, persone, città e aeroporto', await esito(D.aggiorna(cv, k, nuovi)) === 'ok');
  const dopo = await D.prendi(cv), uguali = (a, b, c) => c.every(x => JSON.stringify(a[x]) === JSON.stringify(b[x]));
  prova('  e si rileggono', uguali({ ...dopo, voli: [dopo.voli.arrivo, dopo.voli.rientro] }, { ...nuovi, voli: Object.values(nuovi.voli) }, Object.keys(nuovi)), dopo);
  prova('  il resto non cambia', ['dest', 'route', 'impronta', 'creato', 'aperto', 'scade'].every(x => dopo[x] === nato[x]) && Object.keys(v.r).every(x => dopo.r[x] === v.r[x]), dopo);
  prova('  la chiave non resta da nessuna parte', !JSON.stringify(dopo).includes(k) && await grezzo('GET', '/prove/' + cv, null, 'owner') === 'NOT_FOUND');
  prova('  si cambia di nuovo, e quello che manca si toglie', await esito(D.aggiorna(cv, k, { start: '2027-06-12' })) === 'ok' && (x => x.start === '2027-06-12' && !x.voli && !x.persone && !x.citta && !x.variante)(await D.prendi(cv)));
  prova('con una chiave sbagliata non si cambia niente', await esito(D.aggiorna(cv, B.codice(), nuovi)) === 'PERMISSION_DENIED' && await esito(D.aggiorna(cv, nato.impronta.slice(0, 22), nuovi)) === 'PERMISSION_DENIED');
  prova('  né un viaggio che non esiste', await esito(D.aggiorna(B.codice(), k, nuovi)) === 'PERMISSION_DENIED');
  const DOC = 'projects/demo-crea/databases/(default)/documents/', chiaveIn = (id, c, altro) => ({ update: { name: DOC + 'prove/' + id, fields: { chiave: s(c), ...altro } }, updateTransforms: [{ fieldPath: 'quando', setToServerValue: 'REQUEST_TIME' }] });
  const muta = (id, fields, paths = Object.keys(fields)) => ({ update: { name: DOC + 'viaggi/' + id, fields }, updateMask: { fieldPaths: paths }, currentDocument: { exists: true } }), data = { start: s('2027-06-20') };
  prova('(controllo: scritto a mano passa)', await scrivi(chiaveIn(cv, k), muta(cv, data)) === 'ok');
  // La prova di prima è rimasta lì, come se la connessione fosse caduta prima di toglierla
  prova('una prova rimasta lì non basta a chi ha solo il link', await scrivi(muta(cv, { start: s('2027-06-25') })) === 'PERMISSION_DENIED');
  prova('  e nessuno la legge, la cerca o la elenca', await grezzo('GET', '/prove/' + cv) === 'PERMISSION_DENIED' && await grezzo('GET', '/prove/' + cv, null, estraneo) === 'PERMISSION_DENIED' && await grezzo('GET', '/prove') === 'PERMISSION_DENIED' && await grezzo('POST', ':runQuery', { structuredQuery: { from: [{ collectionId: 'prove' }], where: { fieldFilter: { field: { fieldPath: 'chiave' }, op: 'GREATER_THAN', value: s('') } }, limit: 1 } }) === 'PERMISSION_DENIED');
  prova('  né la rinfresca senza sapere la chiave', await scrivi({ update: { name: DOC + 'prove/' + cv, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: 'quando', setToServerValue: 'REQUEST_TIME' }] }, muta(cv, { start: s('2027-06-25') })) !== 'ok' && (await D.prendi(cv)).start === '2027-06-20');
  prova('  e chi ha la chiave cambia lo stesso', await esito(D.aggiorna(cv, k, { start: '2027-06-20' })) === 'ok' && await grezzo('GET', '/prove/' + cv, null, 'owner') === 'NOT_FOUND');
  const altroViaggio = B.codice(), sua = B.codice(); await D.crea(altroViaggio, sua, v);
  const no = {
    'con la chiave di un altro viaggio': [chiaveIn(altroViaggio, sua), muta(cv, data)],
    'con una prova dell\'ora sbagliata': [{ update: { name: DOC + 'prove/' + cv, fields: { chiave: s(k), quando: t(0) } } }, muta(cv, data)],
    'con qualcosa in più nella prova': [chiaveIn(cv, k, { nota: s('x') }), muta(cv, data)],
    'il percorso': [chiaveIn(cv, k), muta(cv, { route: s('altro') })],
    'le risposte': [chiaveIn(cv, k), muta(cv, { r: { mapValue: { fields: { ...buono.r.mapValue.fields, mese: n(7) } } } })],
    'la scadenza': [chiaveIn(cv, k), muta(cv, { scade: t(365 * g) })],
    'l\'impronta': [chiaveIn(cv, k), muta(cv, { impronta: s('a'.repeat(64)) })],
    'aggiungendo un campo': [chiaveIn(cv, k), muta(cv, { email: s('a@b.it') })],
    'togliendo la data': [chiaveIn(cv, k), muta(cv, {}, ['start'])],
    'con una data strana': [chiaveIn(cv, k), muta(cv, { start: s('domani') })],
    'con un numero di volo': [chiaveIn(cv, k), muta(cv, { voli: mappa({ arrivo: s('AZ123') }) })],
    'con 13 persone': [chiaveIn(cv, k), muta(cv, { persone: n(13) })]
  };
  for (const [nome, w] of Object.entries(no)) { const x = await scrivi(...w); prova('non si cambia: ' + nome, x === 'PERMISSION_DENIED', x); }
  prova('  e la data è rimasta quella', (await D.prendi(cv)).start === '2027-06-20');
  prova('la prova si scrive solo con la chiave giusta', await scrivi(chiaveIn(cv, sua)) === 'PERMISSION_DENIED' && await scrivi(chiaveIn(B.codice(), k)) === 'PERMISSION_DENIED');
  prova('dopo un cambio si cancella come prima, e poi non si cambia più', await esito(D.cancella(cv, k)) === 'ok' && await D.prendi(cv) === null && await esito(D.aggiorna(cv, k, nuovi)) === 'PERMISSION_DENIED');

  // Apertura e scadenza
  const vecchio = async (aperto, scade) => { const x = B.codice(); await grezzo('PATCH', '/viaggi/' + x, { fields: { ...buono, impronta: s(await B.impronta(k)), creato: t(-300 * g), aperto: t(aperto), scade: t(scade) } }, 'owner'); return x; };
  const a = await vecchio(-200 * g, 165 * g);
  await D.segna(await D.prendi(a));
  prova('aperto dopo mesi: la scadenza riparte da 12 mesi', Math.round((Date.parse((await D.prendi(a)).scade) - Date.now()) / g) === 365, await D.prendi(a));
  const z = await vecchio(-366 * g, -g);
  prova('dopo 12 mesi senza aperture non si legge più', await esito(D.prendi(z)) === 'PERMISSION_DENIED');
  prova('  né si cambia, anche con la chiave', await esito(D.aggiorna(z, k, nuovi)) === 'PERMISSION_DENIED');
  prova('  e non si può riaprire', await esito(D.segna({ id: z, aperto: '2020-01-01T00:00:00Z' })) === 'PERMISSION_DENIED');

  // Chi ha solo il link, il giorno dopo l'ultima apertura: può rifare l'apertura, e nella stessa scrittura non passa nient'altro
  const ap = await vecchio(-2 * g, 300 * g), apre = (scade, ...altro) => scrivi({ update: { name: DOC + 'viaggi/' + ap, fields: { scade: t(scade) } }, updateMask: { fieldPaths: ['scade'] }, updateTransforms: [...ora('aperto'), ...altro], currentDocument: { exists: true } });
  prova('aprendo un viaggio non si cambia nient\'altro', await apre(365 * g, { fieldPath: 'persone', increment: n(1) }) === 'PERMISSION_DENIED' && await apre(365 * g, { fieldPath: 'start', setToServerValue: 'REQUEST_TIME' }) === 'PERMISSION_DENIED');
  prova('  né si fa scadere prima, o durare più di un anno', await apre(g) === 'PERMISSION_DENIED' && await apre(375 * g) === 'PERMISSION_DENIED' && await apre(365 * g) === 'ok');
  // Un cambio interrotto a metà lascia la chiave in "prove": cancellando il viaggio va via anche lei
  const cp = B.codice(); await D.crea(cp, k, v); await scrivi(chiaveIn(cp, k));
  prova('cancellando un viaggio va via anche la chiave rimasta da un cambio interrotto', await grezzo('GET', '/prove/' + cp, null, 'owner') === 'ok' && await esito(D.cancella(cp, k)) === 'ok' && await grezzo('GET', '/prove/' + cp, null, 'owner') === 'NOT_FOUND');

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
