// Gli alloggi che chi parte ha già prenotato: nome, indirizzo e codice. Stanno solo su questo telefono (archivio.js, raccolta "alloggi"): niente nel database, niente nel PDF o nel calendario, che vanno ad altri. Escono solo con «Manda» (nelLink).
// Un alloggio vale per un posto e per le sue notti, non per il numero del giorno: se il programma o la data cambiano si ritrova da solo, e se le notti non sono più quelle si dice. Non si butta mai via da solo: dentro c'è un codice che serve.
(function (root) {
  const MAX = { nome: 100, indirizzo: 160, codice: 40 };
  // Senza i segni che trasloco.js lascerebbe indietro (pulito): con il cambio di indirizzo dell'app l'alloggio deve arrivare intero
  const riga = (s, n) => String(s ?? '').replace(/["`]/g, '\'').replace(/[<>\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n).trim();
  const pulito = x => Object.fromEntries(Object.entries(MAX).map(([k, n]) => [k, riga(x?.[k], n)]));

  // Le soste di un viaggio: le notti di fila nello stesso posto, come "Dormire a …" in componi.js. i e fine: i giorni del viaggio. da e a: quando si arriva e quando si riparte
  const dopo = s => new Date(Date.parse(s + 'T00:00Z') + 864e5).toISOString().slice(0, 10);
  function soste(days) {
    const S = [];
    days.forEach((d, i) => { const u = S[S.length - 1]; if (!d.base) return; if (u && u.base === d.base && u.fine === i) Object.assign(u, { fine: i + 1, a: dopo(d.d) }); else S.push({ base: d.base, i, fine: i + 1, da: d.d, a: dopo(d.d) }); });
    return S;
  }
  // Ogni sosta con il suo alloggio (x): lo stesso posto e almeno una notte in comune, quello con più notti. diverso: le notti non sono più le stesse.
  // restano: quelli che nel programma non trovano più le loro notti. s: una sosta ancora libera nello stesso posto, per non riscrivere tutto quando cambia la data
  function abbina(S, salvati) {
    const comuni = (s, x) => x.dove === s.base ? (Date.parse(s.a < x.a ? s.a : x.a) - Date.parse(s.da > x.da ? s.da : x.da)) / 864e5 : 0;
    const L = S.map(s => { const x = salvati.filter(x => comuni(s, x) > 0).sort((p, q) => comuni(s, q) - comuni(s, p))[0]; return x ? { ...s, x, ...(x.da === s.da && x.a === s.a ? {} : { diverso: true }) } : s; });
    const libere = L.filter(s => !s.x), prendi = x => { const k = libere.findIndex(s => s.base === x.dove); return k < 0 ? null : libere.splice(k, 1)[0]; };
    return { soste: L, restano: salvati.filter(x => !L.some(s => s.x === x)).sort((p, q) => p.da < q.da ? -1 : 1).map(x => ({ x, s: prendi(x) })) };
  }

  // Quello che si scrive a Google Maps. Un indirizzo con una virgola ha già la città, o sono coordinate: va com'è. Se no si aggiungono il posto dove si dorme e il Paese; senza indirizzo si cerca il nome
  function cerca(x, base, paese) {
    if (/,/.test(x.indirizzo)) return x.indirizzo;
    const t = x.indirizzo || x.nome, posto = base.replace(/ \([^)]*\)$/, '').replace(/ \/ /g, ' ');
    return [t, ...[posto, paese].filter(p => p && !t.toLowerCase().includes(p.toLowerCase()))].join(', ');
  }

  // Per chi parte con noi: gli alloggi scelti (e le note, note.js) vanno nel link del viaggio, dopo #alloggi= o #note=, e le spese (spese.js) dopo #spese=. Quello che sta dopo # il browser non lo manda a nessun sito: lo legge solo il telefono di chi apre il link.
  // In fondo c'è sempre una f: un trattino alla fine le chat lo lasciano fuori dal link, e un link tagliato si riconosce
  const impacca = L => btoa(Array.from(new TextEncoder().encode(JSON.stringify(L)), n => String.fromCharCode(n)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + 'f';
  // Da un link, o da tutto il messaggio: le righe, come sono scritte. null = dopo # non c'è questo nome. [] = c'era, ma il link non è intero. Un link può averlo scritto chiunque: chi chiama prende solo quello che ha la forma giusta, e non salva niente senza chiederlo
  function spacchetta(testo, nome, quante = 40) {
    const [, s] = String(testo).match(new RegExp(`#${nome}=([\\w-]*)`)) || []; if (s == null) return null; if (!/f$/.test(s) || s.length > 20000) return [];
    try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.slice(0, -1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))).slice(0, quante).filter(Array.isArray); } catch (e) { return []; }
  }
  const eData = d => /^20\d\d-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d));
  const CAMPI = ['dove', 'da', 'a', 'nome', 'indirizzo', 'codice'], nelLink = L => impacca(L.map(x => CAMPI.map(k => x[k] || '')));
  const dalLink = testo => spacchetta(testo, 'alloggi')?.map(r => ({ dove: riga(r[0], 80), da: r[1], a: r[2], ...pulito({ nome: r[3], indirizzo: r[4], codice: r[5] }) })).filter(x => x.nome && x.dove && eData(x.da) && eData(x.a) && x.da < x.a) ?? null;

  const api = { MAX, pulito, riga, eData, soste, abbina, cerca, impacca, spacchetta, nelLink, dalLink };
  if (typeof module === 'object') module.exports = api; else root.Alloggi = api;
})(typeof window === 'object' ? window : globalThis);
