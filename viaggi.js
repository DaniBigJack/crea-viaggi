// I viaggi creati da chi usa l'app. Un viaggio è solo: destinazione, percorso, data di partenza, le sei risposte e, se dette, quante persone sono e da quale città partono.
// Sta nel database (database.js) sotto un codice segreto, che è il suo link: ?v=<codice>.
// I primi viaggi non erano nel database: hanno tutto scritto nel link (croazia.hr-laghi-canyon.2027-06-12.6-8-1-2-3-3) e devono continuare ad aprirsi.
// Giorni, testi e foto si rimettono insieme dal catalogo (componi.js). Qui si tiene l'elenco dei viaggi aperti su questo telefono.
(function (root) {
  const A = typeof module === 'object' ? require('./abbina.js') : root.Abbina;
  const K = 'crea-viaggi:viaggi', CHIAVI = ['mese', 'giorni', 'budget', 'clima', 'selvaggio', 'fatica'];
  const LIMITI = { mese: [1, 12], giorni: [1, 60], budget: [0, 2], clima: [0, 2], selvaggio: [1, 5], fatica: [1, 5] };
  const PERSONE = [1, 12];
  const dataVera = s => /^20\d\d-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s + 'T00:00Z')) && new Date(s + 'T00:00Z').toISOString().slice(0, 10) === s;

  // croazia.hr-laghi-canyon.2027-06-12.6-8-1-2-3-3
  const scrivi = v => [v.dest, v.route, v.start, CHIAVI.map(k => v.r[k]).join('-')].join('.');
  // L'indirizzo può arrivare da chiunque: si accetta solo se ogni pezzo ha la forma giusta
  function leggi(id) {
    const [dest, route, start, n, ...altro] = String(id || '').split('.');
    if (altro.length || ![dest, route].every(x => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x || '')) || !dataVera(start) || !/^\d+(-\d+){5}$/.test(n || '')) return null;
    const r = Object.fromEntries(n.split('-').map((x, i) => [CHIAVI[i], Number(x)]));
    return CHIAVI.every(k => r[k] >= LIMITI[k][0] && r[k] <= LIMITI[k][1]) && r.mese === Number(start.slice(5, 7)) ? { dest, route, start, r } : null;
  }

  // Quello che arriva dal database lo può aver scritto chiunque: passa dallo stesso controllo
  // persone, citta e flessibile (il mese lo ha scelto l'app) mancano nei primi viaggi: se non ci sono, o non vanno bene, si lasciano fuori
  const dettagli = d => ({
    ...(Number.isInteger(d.persone) && d.persone >= PERSONE[0] && d.persone <= PERSONE[1] ? { persone: d.persone } : {}),
    ...(typeof d.citta === 'string' && Object.hasOwn(A.CITTA, d.citta) ? { citta: d.citta } : {}),
    ...(d.flessibile === true ? { flessibile: true } : {})
  });
  const pulito = d => { try { const v = leggi(scrivi(d)); return v && { ...v, ...dettagli(d) }; } catch (e) { return null; } };
  // Un viaggio dell'elenco: { id, nome } e, se è nel database, v (percorso, data, risposte) e k, la chiave di chi l'ha creato
  const dati = x => x.v ? pulito(x.v) : leggi(x.id);

  const miei = () => { try { const L = JSON.parse(localStorage.getItem(K)); return Array.isArray(L) ? L.filter(x => x && dati(x)) : []; } catch (e) { return []; } };
  const mio = id => miei().find(x => x.id === id);
  const tieni = L => { try { localStorage.setItem(K, JSON.stringify(L)); } catch (e) {} };
  const ricorda = (id, nome, altro) => tieni([{ ...mio(id), id, nome, ...altro }, ...miei().filter(x => x.id !== id)]);

  // Copia dell'ultimo viaggio composto bene: si usa senza rete, o se nel catalogo qualcosa è cambiato a metà
  const DATI = 'creaviaggi-dati', copia = id => new URL('catalogo/copia/' + id, location.href).href;
  const salvaCopia = async (id, dati) => { try { await (await caches.open(DATI)).put(copia(id), new Response(JSON.stringify(dati), { headers: { 'Content-Type': 'application/json' } })); } catch (e) {} };
  const leggiCopia = async id => { try { const x = await (await caches.open(DATI)).match(copia(id)); return x ? await x.json() : null; } catch (e) { return null; } };

  async function dimentica(id) {
    tieni(miei().filter(x => x.id !== id));
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('trip:' + id + ':') || (k.startsWith('crea-viaggi:libro:') && k.endsWith(':' + id))) localStorage.removeItem(k); } catch (e) {}
    try { await (await caches.open(DATI)).delete(copia(id)); } catch (e) {}
  }

  const api = { PERSONE, scrivi, leggi, pulito, dati, miei, mio, ricorda, dimentica, salvaCopia, leggiCopia };
  if (typeof module === 'object') module.exports = api; else root.Viaggi = api;
})(this);
