// I viaggi messi da parte con il cuore, e la scelta fatta con gli amici. Qui dati, link e messaggi: la pagina la disegna crea.js.
// Tutto sta su questo telefono (localStorage), niente nel database. Esce solo con "Manda", in un messaggio che si legge anche senza aprire il link: i viaggi stanno dopo il # e quello che sta lì non arriva a nessun sito.
// Un viaggio è un codice come quello di #apri- : <percorso>.<sei risposte>[.<variante>[.<tappe cambiate>[.<giorni cambiati>]]]. Uno per percorso: messo di nuovo prende il posto del vecchio.
(function (root) {
  const V = typeof module === 'object' ? require('./viaggi.js') : root.Viaggi;
  const K = 'crea-viaggi:da-parte', K_VOTI = 'crea-viaggi:voti', K_NOME = 'crea-viaggi:nome', MAX = 20, LUNGO = 30;
  const NOME = /^[a-z0-9]+(-[a-z0-9]+)*$/, CAMBI = /^g\d{1,2}(-[a-z0-9]+)+(~g\d{1,2}(-[a-z0-9]+)+)?$/;

  const codice = ({ id, r, via, s, m }) => [id, V.numeri(r), ...(via || s || m ? [via || ''] : []), ...(s || m ? [s || ''] : []), ...(m ? [m] : [])].join('.');
  // Un codice può arrivare da chiunque, in un link: ogni pezzo deve avere la forma giusta. Se il percorso esiste lo guarda chi ha il catalogo
  function leggi(c) {
    const [id, n, via = '', s = '', m = '', ...altro] = String(c || '').split('.'), r = V.risposte(n);
    return !r || altro.length || id.length > 60 || !NOME.test(id) || (via && (via.length > 60 || !NOME.test(via))) || (s && (s.length > 200 || !CAMBI.test(s))) || (m && !V.eRicetta(m)) ? null : { id, r, via, s, ...(m ? { m } : {}) };
  }
  const idDi = c => String(c).split('.')[0];

  // ——— su questo telefono ———
  const prendi = k => { try { const L = JSON.parse(localStorage.getItem(k)); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  const tieni = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); return true; } catch (e) { return false; } };
  // { c: codice, n: nome del percorso, per dire quale non c'è più }. Il più nuovo per primo
  const lista = () => prendi(K).filter(x => x && leggi(x.c));
  const mio = id => lista().find(x => idDi(x.c) === id);
  const togli = id => tieni(K, lista().filter(x => idDi(x.c) !== id));
  // Dice false se non c'è più posto. Se c'era già resta al suo posto nell'elenco, con le risposte nuove
  function metti(c, n) {
    const L = lista(), i = L.findIndex(x => idDi(x.c) === idDi(c)), x = { c, n: riga(n, 90) };
    if (!leggi(c) || (i < 0 && L.length >= MAX)) return false;
    if (i < 0) L.unshift(x); else L[i] = x;
    return tieni(K, L);
  }

  // Il nome che uno scrive, o che arriva da un link: una riga sola, senza segni invisibili
  const riga = (s, max = LUNGO) => [...String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();
  // Anna, anna e ÀNNA sono la stessa persona: la risposta nuova prende il posto della vecchia
  const chiave = s => riga(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const nome = s => { if (s === undefined) { try { return riga(JSON.parse(localStorage.getItem(K_NOME))); } catch (e) { return ''; } } return tieni(K_NOME, riga(s)); };

  // Le risposte degli amici: { nome, L: i codici che hanno scelto }. L vuoto: nessuno di quelli dell'elenco
  const voti = () => prendi(K_VOTI).filter(x => x && riga(x.nome) && Array.isArray(x.L)).map(x => ({ nome: riga(x.nome), L: x.L.filter(leggi) }));
  const aggiungi = v => tieni(K_VOTI, [...voti().filter(x => chiave(x.nome) !== chiave(v.nome)), { nome: riga(v.nome), L: v.L }].slice(-MAX));
  const togliVoti = () => { try { localStorage.removeItem(K_VOTI); } catch (e) {} };
  // Chi ha scelto un percorso, e in che mese lo ha visto
  const chi = (id, L = voti()) => L.flatMap(v => { const c = v.L.find(c => idDi(c) === id); return c ? [{ nome: v.nome, mese: leggi(c).r.mese }] : []; });
  // Il percorso che piace a più persone, se è uno solo e sono almeno due
  function primo(L = voti()) {
    const n = {}; for (const v of L) for (const id of new Set(v.L.map(idDi))) n[id] = (n[id] || 0) + 1;
    const [a, b] = Object.entries(n).sort((x, y) => y[1] - x[1]);
    return a && a[1] > 1 && a[1] > (b?.[1] || 0) ? a[0] : '';
  }

  // ——— i link ———
  // In fondo c'è una f, come nei link degli alloggi e delle note: se una chat taglia il link, manca e si vede
  const nelLink = L => [...L, 'f'].join('_');
  function dalLink(s) {
    if (!s) return null;
    const L = String(s).split('_'), fine = L.at(-1) === 'f'; L.pop();   // senza la f l'ultimo può essere a metà: si lascia fuori
    const buoni = L.map(leggi);
    return { intero: fine && buoni.every(Boolean), L: L.filter((c, i) => buoni[i] && L.findIndex(x => idDi(x) === idDi(c)) === i).slice(0, MAX) };
  }
  const votoNelLink = v => encodeURIComponent(riga(v.nome)).replace(/[_!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()) + '_' + nelLink(v.L);
  function votoDalLink(s) {
    const i = String(s || '').indexOf('_'), x = i > 0 && dalLink(s.slice(i + 1)); if (!x) return null;
    try { const n = riga(decodeURIComponent(s.slice(0, i))); return n ? { ...x, nome: n } : null; } catch (e) { return null; }
  }

  // ——— i messaggi. voci: { nome, dove, fatti, quando } ———
  const testoElenco = (voci, url) => `${voci.length === 1 ? 'Ti piace questo viaggio?' : 'Quale viaggio ti piace?'}\n\n${voci.map(v => `• ${v.nome} (${v.dove}): ${v.fatti}, ${v.quando}`).join('\n')}\n\nGuarda i giorni ${voci.length === 1 ? 'e' : 'di ognuno e'} manda la tua scelta:\n${url}`;
  const testoVoto = (chi, voci, url) => `${voci.length ? `${chi} sceglie:\n${voci.map(v => `• ${v.nome} (${v.dove}), ${v.quando}`).join('\n')}` : `${chi}: nessuno di questi viaggi.`}\n\nPer segnarlo nell'app apri questo link:\n${url}`;

  const api = { MAX, LUNGO, codice, leggi, idDi, lista, mio, metti, togli, riga, chiave, nome, voti, aggiungi, togliVoti, chi, primo, nelLink, dalLink, votoNelLink, votoDalLink, testoElenco, testoVoto };
  if (typeof module === 'object') module.exports = api; else root.Salvati = api;
})(this);
