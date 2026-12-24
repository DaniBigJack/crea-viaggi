// I link ai siti dei partner: dormire, voli, auto, biglietti, eSIM. Un solo posto per tutti: la tabella è PARTNER in config.js, e finché una riga non è accesa e completa non si vede niente.
// Qui si riempie solo l'indirizzo: nessuna rete, nessun logo, nessun riquadro del sito. Il link si apre in una scheda nuova quando lo si tocca, e non porta mai il codice del viaggio.
(function (root) {
  // Accanto a ogni link, nell'app e nel PDF. Che il prezzo non cambia si potrà scrivere solo dopo averlo letto nelle condizioni del programma
  const NOTA = 'Se prenotate da qui, Daniele può ricevere una commissione.';
  // Anche ' ( ) ! * : encodeURIComponent li lascia come sono, e in alcuni indirizzi spezzano il link
  const cod = s => encodeURIComponent(s).replace(/['()!*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  const forma = (g, f) => { const [a, m, d] = g.split('-'); return f.replace(/AAAA|AA|MM|GG/g, x => ({ AAAA: a, AA: a.slice(2), MM: m, GG: d }[x])); };

  // Un modello: "https://…?ss={cerca}&checkin={arrivo}". Le date sono aaaa-mm-gg, o come dice il modello: {arrivo:GG/MM/AAAA}. Se un pezzo manca non c'è link, mai uno a metà
  function riempi(modello, dati) {
    let manca = false;
    const url = modello.replace(/\{(\w+)(?::([^}]+))?\}/g, (_, k, f) => { const v = dati[k]; if (v == null || v === '') { manca = true; return ''; } return cod(f ? forma(String(v), f) : v); });
    return manca || /[{}]/.test(url) || !/^https:\/\/[^/]+\.[^/]+/.test(url) ? null : url;
  }
  // url può essere un elenco: vale il primo modello che va bene. Se si riparte da un altro aeroporto, uno che non lo dice cercherebbe il volo sbagliato: si salta
  function link(tipo, dati, tabella = root.PARTNER) {
    const p = tabella?.[tipo]; if (!p?.attivo || !dati) return null;
    for (const m of [p.url].flat()) {
      if (!m || dati.rientro_da !== dati.a && !/\{rientro_da[:}]/.test(m)) continue;
      const u = riempi(m, dati), url = u && p.via ? riempi(p.via, { link: u }) : u;
      if (url) return { testo: p.testo, url };
    }
    return null;
  }

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // dati.detto: che cosa è già scritto nella ricerca (date, persone), così chi tocca sa che cosa trova
  const html = (tipo, dati) => { const l = link(tipo, dati); return l ? `<div class="cerca"><a class="btn sec" href="${esc(l.url)}" target="_blank" rel="noopener nofollow sponsored">${esc(l.testo)}</a><p class="small mute">${esc([dati.detto, NOTA].filter(Boolean).join(' '))}</p></div>` : ''; };

  const api = { NOTA, link, html };
  if (typeof module === 'object') module.exports = api; else root.Partner = api;
})(typeof window === 'object' ? window : globalThis);
