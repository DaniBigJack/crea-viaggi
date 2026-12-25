// I link ai siti dove si cerca e si prenota: dormire, voli, auto, biglietti, eSIM. Un solo posto per tutti: la tabella è PARTNER in config.js, e finché una riga non è accesa e completa non si vede niente.
// Qui si riempie solo l'indirizzo: nessuna rete, nessun logo, nessun riquadro del sito. Il link si apre in una scheda nuova quando lo si tocca, e non porta mai il codice del viaggio.
(function (root) {
  // Accanto a ogni link di un partner, nell'app e nel PDF. Che il prezzo non cambia si potrà scrivere solo dopo averlo letto nelle condizioni del programma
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
  // I link di una ricerca: di solito uno. Per i voli uno per ogni data in cui si può partire e, se si riparte da un altro aeroporto, andata e ritorno da soli (solo_andata), se il sito non sa cercarli insieme
  // url può essere un elenco: vale il primo modello che va bene. Uno che non dice da dove si riparte cercherebbe il volo sbagliato: si salta
  function links(tipo, dati, tabella = root.PARTNER) {
    const p = tabella?.[tipo]; if (!p?.attivo || !dati) return [];
    dati = { ...dati, numero: p.numero?.trim() };   // un numero vuoto è un pezzo che manca: niente link
    const fai = (modelli, d, testo, verso) => { for (const m of modelli) { const u = m && riempi(m, d), url = u && p.via ? riempi(p.via, { link: u }) : u; if (url) return { testo, url, ...(verso && { verso }), persone: /\{persone[:}]/.test(m) }; } };
    const buoni = [p.url].flat().filter(m => m && (dati.rientro_da === dati.a || /\{rientro_da[:}]/.test(m)));
    const date = dati.andate || [null], quando = (testo, g) => `${testo}: ${giorno(g)}`;
    const L = buoni.length ? date.map(andata => fai(buoni, { ...dati, andata }, date.length > 1 ? quando(p.testo, andata) : p.testo))
      : p.solo_andata && dati.andate ? [...date.map(andata => fai([p.solo_andata], { ...dati, andata }, quando('Volo di andata', andata), 'andata')), fai([p.solo_andata], { da: dati.rientro_da, a: dati.da, andata: dati.ritorno, persone: dati.persone }, quando('Volo di ritorno', dati.ritorno), 'ritorno')] : [];
    return L.every(Boolean) ? L.filter(l => !dati.verso || !l.verso || l.verso === dati.verso) : [];   // verso: chi chiede vuole solo l'andata o solo il ritorno
  }
  const giorno = s => new Date(s + 'T00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1° ');
  // Accanto ai link: che cosa è già scritto nella ricerca, la commissione (subito, salvo dove non ce n'è), che cosa si trova di là e se lì c'è poco
  const spiega = (tipo, dati, L, tabella = root.PARTNER) => { const p = tabella[tipo]; return [dati.detto + (L[0].persone ? `, ${dati.persone === 1 ? '1 persona' : dati.persone + ' persone'}.` : '.'), p.commissione === false ? '' : NOTA, dati.avviso, p.nota, p.pochi?.dove.includes(dati.posto) && p.pochi.testo].filter(Boolean).join(' '); };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function html(tipo, dati) {
    const L = links(tipo, dati); if (!L.length) return '';
    // noreferrer: chi riceve non sa da quale pagina si arriva. sponsored: è un link che può rendere qualcosa
    const rel = root.PARTNER[tipo].commissione === false ? 'noopener noreferrer' : 'sponsored noopener noreferrer';
    return `<div class="cerca">${L.map(l => `<a class="btn sec" href="${esc(l.url)}" target="_blank" rel="${rel}">${esc(l.testo)}</a>`).join('')}<p class="small mute">${esc(spiega(tipo, dati, L))}</p></div>`;
  }

  const api = { NOTA, links, spiega, html };
  if (typeof module === 'object') module.exports = api; else root.Partner = api;
})(typeof window === 'object' ? window : globalThis);
