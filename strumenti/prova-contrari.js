// «Raccontaci il viaggio»: negazioni, contrari, viaggi passati, gusti degli altri, casa e viaggio, condizioni, numeri che non sono né giorni né persone. node strumenti/prova-contrari.js [--tutto]
// L'errore peggiore è una risposta sbagliata e sicura: non arriva mai all'AI, e chi scrive può non accorgersene. Di quelle qui ce ne devono essere zero. Una risposta lasciata aperta è solo un tocco in più: si conta, non si boccia.
// Le frasi: [frase, atteso]. Una chiave che manca nell'atteso deve restare aperta. In una lista va bene una qualunque di quelle; null nella lista = può anche restare aperta. "voglie" devono esserci, "forse" possono; "*" non si guarda.
const fs = require('fs'), path = require('path'), R = require('../racconto.js'), A = require('../abbina.js');
const cat = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'catalogo', 'sommario.json'), 'utf8')), leggi = f => R.capisci(f, { cat, oggi: '2026-12-28', citta: A.CITTA });
const tutto = process.argv.includes('--tutto');

function guarda(f, a) {
  const x = leggi(f), sbagliate = [], aperte = [];
  const v = { ...Object.fromEntries(Object.entries(x.r).map(([k, y]) => [k, y.v])), persone: x.persone?.v, citta: x.citta?.v, senza: x.senza ? true : undefined, mete: x.mete.map(m => m.id).join(' ') || undefined, fuori: x.fuori.map(m => m.nome).join(', ') || undefined };
  for (const k of [...R.CHIAVI, 'persone', 'citta', 'senza', 'mete', 'fuori']) {
    if (a[k] === '*') continue; const buone = Array.isArray(a[k]) ? a[k] : [a[k] ?? null], c = v[k] ?? null;
    if (!buone.includes(c)) (c === null ? aperte : sbagliate).push(`${k} ${JSON.stringify(c)}, giusto ${JSON.stringify(a[k] ?? null)}`);
    // Aperta, ma con segnate solo risposte sbagliate: chi scrive e l'AI scelgono fra quelle
    const tra = x.aperte[k]?.tra, si = buone.filter(y => y !== null); if (c === null && tra?.length && si.length && !si.some(y => tra.includes(y))) sbagliate.push(`${k} aperta fra ${JSON.stringify(tra)}, giusto ${JSON.stringify(a[k])}`);
  }
  const voglie = new Set(x.altro.flatMap(y => y.voglie || [])), si = a.voglie || [];
  for (const w of voglie) if (![w, R.larga(w)].some(y => si.includes(y) || (a.forse || []).includes(y))) sbagliate.push('desiderio di troppo: ' + w);
  for (const w of si) if (![...voglie].some(y => [y, R.larga(y)].includes(w))) aperte.push('desiderio non visto: ' + w);
  return { sbagliate, aperte };
}

let ko = 0;
// Quante devono essere giuste: chi migliora le regole alza il numero, chi le cambia per altro non deve farlo scendere
// Lette la prima volta, senza correggere: le 60 «oneste» 43 giuste e 9 sbagliate (come il codice di prima: 44 e 9), le 60 «oneste2», dopo l'ultimo cambio, 49 e 6 (il codice di prima 42 e 13). Ormai sono viste: per un numero onesto servono frasi nuove
for (const [file, nome, almeno] of [['frasi-contrari.json', 'scritte prima di leggere le regole', 260], ['frasi-contrari-altre.json', 'scritte fra una correzione e l\'altra', 316], ['frasi-contrari-oneste.json', 'nuove, ormai viste', 58], ['frasi-contrari-oneste2.json', 'nuove, ormai viste (2)', 55], ['frasi-racconto-capire.json', 'del 31 dicembre: anzi no, due che vogliono cose diverse, date e soldi indiretti, dettate', 219]]) {
  const L = JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8')); let bene = 0, lasciate = 0, male = 0;
  for (const [f, a] of L) {
    const { sbagliate, aperte } = guarda(f, a); if (sbagliate.length) male++; else if (aperte.length) lasciate++; else bene++;
    if (sbagliate.length) console.log(`NO    «${f}»  -> ${sbagliate.join('; ')}`); else if (aperte.length && tutto) console.log(`aperta «${f}»  -> ${aperte.join('; ')}`);
  }
  console.log(`      ${L.length} frasi ${nome}: ${bene} giuste, ${lasciate} con qualcosa lasciato aperto che si poteva capire, ${male} sbagliate e sicure`);
  if (male || bene < almeno) ko++;
}
// "Svegliarci con le mucche" non dice quanto selvaggio, ma comodo no: l'AI aveva risposto "soprattutto comodo" (29 dicembre 2026)
for (const f of ['vogliamo svegliarci con le mucche', 'addormentarci con i grilli', 'la mattina ci svegliano le mucche', 'il gallo come sveglia', 'una baita con la stufa a legna', 'guardare le stelle']) if (R.aggiungi(leggi(f), { selvaggio: { v: 2, per: f } }).r.selvaggio || !R.aggiungi(leggi(f), { selvaggio: { v: 4, per: f } }).r.selvaggio) { ko++; console.log(`NO    l'AI può rispondere comodo, o non può rispondere selvaggio: «${f}»`); }
console.log(ko ? 'da rivedere' : 'ok'); process.exitCode = ko ? 1 : 0;
