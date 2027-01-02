(function () {
// ————————————————————————————————————————————————————————————
// crea-viaggi · le schermate di un viaggio: Programma, Mappa, Scopri, Giochi, Info
// Nato dall'app dei partecipanti (DaniBigJack/Viaggi, ramo prova-albania), senza le parti di gruppo.
// Il viaggio arriva da loader.js in window.TRIP; quello che fa la persona resta in archivio.js.
// ————————————————————————————————————————————————————————————
// Valori di base: un viaggio può non avere tutte le sezioni
for (const [k, v] of Object.entries({ quiz: [], bingo: [], missioni: [], todo: [], valigia: [], guida: [], frasi: [], scopri: [], emergenze: [['112', 'Numero unico di emergenza']], valuta: { cod: 'EUR', simbolo: '€', cambio: 1 }, paese: '', lingua: '' })) if (window.TRIP[k] == null) window.TRIP[k] = v;
const T = window.TRIP, M = window.MAPDATA, Store = window.Store, DAYS = T.days, VIAGGIO = window.VIAGGIO;
const VAL = T.valuta.cod, EURO = VAL === 'EUR';
const $ = s => document.querySelector(s);

// ——— utilità ———
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = dt => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
const prepA = s => /^[aàáâåä]/i.test(s) ? 'ad' : 'a';   // come in abbina.js, che nel viaggio d'esempio non c'è
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtD = s => pd(s).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'long' });
const il = s => { const t = pd(s).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' }).replace(/^1 /, '1° '); return (/^(8|11)\b/.test(t) ? 'l\'' : 'il ') + t; };
const fmtS = s => pd(s).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
const r2 = n => Math.round(n * 100) / 100;
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('trip:' + T.id + ':ui:' + k)); localStorage.setItem('trip:' + T.id + ':ui:' + k, JSON.stringify(v)); } catch (e) { return null; } };
// "Portami lì": apre il punto su Google Maps (da lì, se serve, si chiedono le indicazioni)
const gmaps = ll => `https://www.google.com/maps/search/?api=1&query=${ll[0]},${ll[1]}`;
// "Naviga": indicazioni stradali. Nei giorni senza auto si chiedono i mezzi pubblici, che per un posto vicino dicono di andare a piedi. Per una corsa si va dove si sale
const gnav = (ll, d) => `https://www.google.com/maps/dir/?api=1&destination=${ll[0]},${ll[1]}${d?.piedi ? '&travelmode=transit' : ''}`, dove = s => s.sale || s.da || s.ll;
// La prossima corsa: da dove si sale a dove si arriva, con i mezzi pubblici
const corsaMaps = s => `https://www.google.com/maps/dir/?api=1&origin=${dove(s).join()}&destination=${s.ll.join()}&travelmode=transit`;

// ——— date e fasi del viaggio ———
// Il giorno del posto dove si va: un telefono rimasto sull'ora italiana, in Nuova Zelanda, sarebbe ancora a ieri. utc: ore fisse (Marocco)
// tz: il fuso di un giorno (DAYS[i].tz), quando non è quello del viaggio: in Messico ce ne sono due
const calendari = {};
const giornoIn = (t, tz) => T.utc == null || tz ? (calendari[tz || T.tz] ||= new Intl.DateTimeFormat('sv-SE', { timeZone: tz || T.tz, year: 'numeric', month: '2-digit', day: '2-digit' })).format(t) : new Date(t.getTime() + T.utc * 36e5).toISOString().slice(0, 10);
const giornoLi = t => { const g = giornoIn(t), tz = DAYS.find(d => d.d === g)?.tz; return tz ? giornoIn(t, tz) : g; };
// La sera prima di arrivare, da casa: in Giappone è già domani, ma il viaggio non è cominciato. Finché il telefono è a ieri conta il suo giorno, fino all'ora della prima tappa (chi è là con il telefono fermo sull'ora italiana)
const realToday = () => {
  const t = new Date(), g = giornoLi(t), qui = iso(t); if (g !== DAYS[0].d || qui >= g) return g;
  return oraLi(DAYS[0].tz) < (minuti(0).find(m => m != null) ?? 1440) ? qui : g;
};
const dayIdx = s => DAYS.findIndex(d => d.d === s);
// I minuti dalla mezzanotte di adesso, sull'orologio del posto
const oraLi = tz => { const t = Date.now(); if (T.utc != null && !tz) { const d = new Date(t + T.utc * 36e5); return d.getUTCHours() * 60 + d.getUTCMinutes(); } const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: tz || T.tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t).split(':'); return h * 60 + +m; };
const inMin = h => h ? h.split(':').reduce((a, b) => a * 60 + +b, 0) : null;
// I minuti di ogni tappa del giorno i. Le ore dopo mezzanotte sono la fine di quella giornata, non il suo mattino: contano 24 ore in più. Un volo prima delle 5 è sempre della sera prima (night_until in regole.json, come in voli.js), e le tappe intorno con lui
function minuti(i) {
  const S = DAYS[i].stops, notturno = s => s.c === 'volo' && s.h && inMin(s.h) < 300, vola = S.some(notturno), atterra = S.length && notturno(S[0]); let prima = -1;
  return S.map((s, j) => { let m = inMin(s.h); if (m == null) return null; if (atterra || m < 300 && (vola || m < prima)) m += 1440; return prima = m; });
}
// La giornata non finisce a mezzanotte: fino alle 4 "oggi" è ancora il giorno di ieri, con il suo albergo, e se c'è un volo di notte finché non è passato. Se la mattina si parte presto si cambia prima. Dà il giorno di ieri, o -1
function nottata(g) {
  const oggi = dayIdx(g), u = DAYS.length - 1, i = oggi < 0 ? (Math.round((pd(g) - pd(DAYS[u].d)) / 864e5) === 1 ? u : -1) : oggi - 1; if (i < 0) return -1;
  const ora = oraLi(DAYS[i].tz); if (ora >= 720) return -1;
  const S = DAYS[i].stops, tardi = minuti(i).reduce((x, m, j) => m >= 1440 && !S[j].notte ? m - 1440 + (S[j].dur || 2) * 60 + 30 : x, 0), P = oggi < 0 ? [] : minuti(oggi), k = P.findIndex(m => m != null), presto = k < 0 ? 240 : P[k] - (DAYS[oggi].stops[k].c === 'volo' ? 300 : 120);
  return ora < Math.max(tardi, Math.min(240, presto)) ? i : -1;
}
const today = () => { const s = ls('sim'); if (s) return s; const g = realToday(), i = nottata(g); return i < 0 ? g : DAYS[i].d; };
// L'ora di adesso nel giorno i: dopo mezzanotte, se è ancora la giornata di ieri, 24 ore in più
const oraDi = i => oraLi(DAYS[i].tz) + (!ls('sim') && DAYS[i].d < realToday() ? 1440 : 0);
const phase = () => today() < T.start ? 'pre' : today() > T.end ? 'post' : 'during';
const dayLabel = i => i < 0 ? 'Prima della partenza' : i >= DAYS.length ? 'Dopo il rientro' : `G${i + 1} · ${fmtS(DAYS[i].d)}`;

// Alba e tramonto (equazione solare), nel fuso orario del viaggio. T.utc: ore fisse da UTC, dove il telefono può avere un fuso vecchio (Marocco)
function sun(ds, lat, lng, tz) {
  const r = Math.PI / 180, [y, m, d] = ds.split('-').map(Number);
  const n = Date.UTC(y, m - 1, d, 12) / 864e5 + 2440587.5 - 2451545 + .0008, J = n - lng / 360;
  const Mm = (357.5291 + .98560028 * J) % 360, C = 1.9148 * Math.sin(Mm * r) + .02 * Math.sin(2 * Mm * r) + .0003 * Math.sin(3 * Mm * r);
  const L = (Mm + C + 282.9372) % 360, Jt = 2451545 + J + .0053 * Math.sin(Mm * r) - .0069 * Math.sin(2 * L * r);
  const sd = Math.sin(L * r) * Math.sin(23.4397 * r), cd = Math.cos(Math.asin(sd));
  const arco = gradi => (Math.sin(gradi * r) - Math.sin(lat * r) * sd) / (Math.cos(lat * r) * cd), cw = arco(-.833);
  if (cw < -1) return { rise: '—', set: '—', len: '24h', h: 24 };
  const t = j => new Date((j - 2440587.5) * 864e5 + (!tz && T.utc || 0) * 36e5).toLocaleTimeString('it-IT', { timeZone: tz || (T.utc == null ? T.tz : 'UTC'), hour: '2-digit', minute: '2-digit' });
  const mezzo = c => Math.acos(c) / r / 360, dura = h => { const min = Math.round(h * 60); return Math.floor(min / 60) + 'h' + String(min % 60).padStart(2, '0'); };   // prima i minuti, poi le ore: mai "11h60"
  // C'è chiaro finché il sole sta a meno di 6 gradi sotto l'orizzonte (crepuscolo civile). Conta d'inverno al nord, dove sorge per poco o non sorge
  const h = cw > 1 ? 0 : mezzo(cw) * 48, c = arco(-6), k = h < 5 && c > -1 && c < 1 && mezzo(c), altro = k ? { chiaro: [t(Jt - k), t(Jt + k)], dura: dura(k * 48) } : {};
  if (!h) return { rise: '—', set: '—', len: '0h', h, ...altro };
  return { rise: t(Jt - h / 48), set: t(Jt + h / 48), len: dura(h), h, ...altro };
}
// Dove si passa la giornata, per la luce e le previsioni: vicino al letto. Chi la sera sale su un treno di notte è ancora dove il treno parte, non dove arriva
const diGiorno = d => !d.base && d.stops.find(s => s.notte)?.da || d.ll;
// La luce di un giorno: le caselle [etichetta, valore], la riga dell'alba, e una frase quando il sole non tramonta o non sorge
function luce(d) {
  const s = sun(d.d, ...diGiorno(d), d.tz);
  if (s.h === 24) return { box: [['Sole', 'Non cala'], ['Luce', '24h']], alba: 'Il sole non tramonta', frase: 'Il sole non tramonta: resta chiaro anche di notte.' };
  if (!s.h) return { box: [['Sole', 'Non sorge'], ['Chiarore', s.dura || 'No']], alba: 'Il sole non sorge', frase: s.chiaro ? `Il sole non sorge: c'è una luce azzurra dalle ${s.chiaro[0]} alle ${s.chiaro[1]}, più o meno.` : 'Il sole non sorge, ed è buio anche a mezzogiorno.' };
  return { box: [['Tramonto', s.set], ['Luce', s.len]], alba: 'Alba ' + s.rise, frase: s.chiaro && `Il sole resta su per poco, ma c'è chiaro dalle ${s.chiaro[0]} alle ${s.chiaro[1]}, più o meno.` };
}
const luceBox = L => L.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('');
const luceFrase = l => l.frase ? `<p class="small mute">${l.frase}</p>` : '';

// ——— livelli: foglio, conferma, avviso breve ———
const layer = $('#layer');
// Per la tastiera e per chi ascolta: ridisegnando la pagina il pulsante appena usato rinasce, e si resta su quello
const stesso = e => !e || e === document.body ? null : e.isConnected ? e : [...(layer.lastElementChild || document).querySelectorAll(e.tagName + [...e.attributes].filter(a => /^(data-|id$)/.test(a.name)).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join(''))].find(x => x.getClientRects().length);
// Anche i riquadri che si aprono (il costo, il piano B…) restano aperti: se si richiudono, la pagina salta
const riquadro = d => d.id || (d.dataset.pb || '') + d.querySelector('summary')?.textContent;   // il titolo può cambiare: chi ha un nome si riconosce da quello
const resta = fai => {
  const a = document.activeElement, sez = '#v-' + curView + ' details', aperti = new Set([...document.querySelectorAll(sez + '[open]')].map(riquadro)), chiusi = new Set([...document.querySelectorAll(sez + '.voceinfo:not([open])')].map(riquadro)); fai();
  document.querySelectorAll(sez + '.voceinfo').forEach(d => { if (chiusi.has(riquadro(d))) d.open = false; });   // le parti di Info che si aprono da sole, chiuse da chi legge, restano chiuse
  if (aperti.size) document.querySelectorAll(sez).forEach(d => { if (aperti.has(riquadro(d))) d.open = true; });
  // Un attimo dopo, quando esperimenti.js ha rimesso il libro: misurando la pagina prima, Chrome la farebbe scorrere di quel pezzo
  queueMicrotask(() => { if (a !== document.activeElement) stesso(a)?.focus({ preventScroll: true }); });
};
const morbido = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const vaiA = e => { if (!e) return; if (e.tabIndex < 0) e.tabIndex = -1; e.focus({ preventScroll: true }); };
let toccato;   // su iPhone un pulsante toccato non prende il fuoco: si tiene a mente, per tornarci
// Un link che cambia sezione lascia scritto nella cronologia a che punto si era: con "indietro" si torna lì (route). Da solo il browser ci riesce solo qualche volta
const partenze = [];
document.addEventListener('click', e => {
  toccato = e.target.closest('button,a');
  // La sezione in cui si è già, toccata di nuovo in basso, torna in cima
  if (toccato?.matches('nav.tabs [aria-current]')) { scrollTo({ top: 0, behavior: morbido() }); vaiA($(`#v-${curView} h2`)); }
  if (RENDER[toccato?.hash?.slice(1)]) history.replaceState({ ...history.state, y: scrollY, n: toccato.dataset.act ? partenze.push(toccato.cloneNode()) - 1 : null, l: toccato.closest('.luogo')?.dataset.k }, '');
}, true);
// Sotto un foglio aperto non si arriva: né con Tab né ascoltando
const sotto = () => { const F = [...layer.children]; document.querySelectorAll('.salta,header,main,nav.tabs').forEach(e => { e.inert = F.length > 0; }); F.forEach((f, i) => { f.inert = i < F.length - 1; }); };
function sheet(title, html, { mount, lock, fine } = {}) {
  const w = document.createElement('div'), da = document.activeElement === document.body ? toccato : document.activeElement;
  w.className = 'sheet';
  w.innerHTML = `<div class="bd"></div><div class="pn" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd"><h3>${esc(title)}</h3>${lock ? '' : '<button type="button" data-x aria-label="Chiudi">×</button>'}</div><div class="bdy">${html}</div></div>`;
  layer.appendChild(w); sotto();
  // Su Android il tasto indietro chiude il foglio aperto, invece di portare via dalla pagina. Dove CloseWatcher manca (iPhone) tutto come prima
  const guardia = !lock && window.CloseWatcher ? new CloseWatcher() : null;
  const close = () => { guardia?.destroy(); if (w.dataset.k) layer.dataset.luogo = w.dataset.k; w.remove(); sotto(); stesso(da)?.focus({ preventScroll: true }); fine?.(); };
  if (guardia) guardia.onclose = close;
  if (!lock) { w.querySelector('.bd').onclick = close; w.querySelector('[data-x]').onclick = close; w._close = close; }
  mount && mount(w.querySelector('.bdy'), close);
  setTimeout(() => { const f = w.querySelector('.bdy input:not([type=checkbox]),.bdy textarea'); if (w.isConnected && !w.contains(document.activeElement)) vaiA(f || w.querySelector('.hd h3')); }, 60);
  return close;
}
function ask(msg, ok = 'Conferma') {
  return new Promise(res => {
    let done = false;
    sheet('Sei sicuro?', `<p>${esc(msg)}</p><div class="ft"><button class="btn sec" data-no type="button">Annulla</button><button class="btn" data-ok type="button">${esc(ok)}</button></div>`, {
      mount: (b, c) => { b.querySelector('[data-ok]').onclick = () => { done = true; c(); res(true); }; b.querySelector('[data-no]').onclick = () => { done = true; c(); res(false); }; }
    });
    const el = layer.lastElementChild;
    const obs = new MutationObserver(() => { if (!layer.contains(el)) { obs.disconnect(); if (!done) res(false); } });
    obs.observe(layer, { childList: true });
  });
}
let toastT;
function toast(m) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = m; clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 3200);
}
addEventListener('store-error', e => toast(e.detail));
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const s = [...layer.querySelectorAll('.sheet')].pop(); if (s && s._close) { e.preventDefault(); s._close(); }
});

// ——— mappa ———
// Il disegno sta in cartina.js, che serve anche prima di creare il viaggio
const { svg: mapSVG } = Cartina(DAYS, M, (i, j) => !!stamp(i, j));

// ——— testata ———
function renderHeader() {
  $('#ttl').textContent = T.titolo; $('#ttl').classList.toggle('lungo', T.titolo.length > 17); $('#motto').textContent = T.motto || '';
  document.title = (curView === 'programma' ? '' : $('nav.tabs a[aria-current]').textContent.trim() + ' · ') + T.titolo; temaIcon();
}

// ——— passaporto, badge, alloggi, diario ———
const BADGES = [
  { k: 'cascate', n: 'Cacciatore di cascate', cats: ['cascata'], c: '#3d7fa6', g: 'M12 3c0 6-4 7-4 12a4 4 0 0 0 8 0c0-5-4-6-4-12z' },
  { k: 'ghiacci', n: 'Ghiaccio blu', cats: ['ghiacciaio', 'neve'], c: '#4fa3c4', g: 'M4 18l5-12 3 6 2-3 6 9z' },
  { k: 'mare', n: 'Lupo di mare', cats: ['traghetto', 'battello', 'dunajec', 'fiordo'], c: '#1c4a66', g: 'M3 15h18l-3 5H6zM8 15V9h8v6M12 9V5' },
  { k: 'strade', n: 'Re delle strade', cats: ['strada', 'pista', 'passo'], c: '#b84a14', g: 'M6 21l3-6-3-4 4-4-2-4M14 21l2-6 4-4-3-4 2-4' },
  { k: 'vette', n: 'Sopra le nuvole', cats: ['funivia', 'panorama', 'montagna'], c: '#6b5fa8', g: 'M2 19l7-11 4 6 3-4 6 9z' },
  { k: 'pulpito', n: 'Gambe forti', cats: ['trekking', 'cammino', 'escursione', 'passeggiate'], c: '#2f8f83', g: 'M8 4v8l-2 4h13c0-2-1-3-3-3.500L14 12V4zM6 16v3h13v-3M11 7h3M11 9.500h3' },
  { k: 'natura', n: 'Spirito selvaggio', cats: ['natura', 'giardino', 'deserto', 'oasi'], c: '#5f7a3a', g: 'M12 3l4 7h-2l4 6h-5v5h-2v-5H6l4-6H8z' },
  { k: 'sauna', n: 'Vichingo della sauna', cats: ['sauna'], c: '#8a5a3a', g: 'M5 20h14M7 20v-7h10v7M9 10c0-2 2-2 2-4M13 10c0-2 2-2 2-4' },
  { k: 'laghi', n: 'Occhi di smeraldo', cats: ['lago', 'fiume'], c: '#1f8a7a', g: 'M3 15c3-2 6 2 9 0s6 2 9 0M3 19c3-2 6 2 9 0s6 2 9 0M12 4l3 6H9z' },
  { k: 'grotte', n: 'Esploratore di grotte', cats: ['grotta', 'cenote', 'miniera'], c: '#5a4a6e', g: 'M4 20c0-8 4-14 8-14s8 6 8 14M9 20v-4M15 20v-3M12 6v4' },
  { k: 'canyon', n: 'Re dei canyon', cats: ['canyon', 'gola'], c: '#7a5230', g: 'M4 4l4 16M20 4l-4 16M10 20c1-3 3-3 4 0' },
  { k: 'vulcani', n: 'Cuore di fuoco', cats: ['vulcano', 'geotermia'], c: '#b8452a', g: 'M3 20l6-11 2 3 2-5 2 5 2-3 4 11zM11 6c0-2 2-2 2-4' },
  { k: 'bagni', n: 'Re delle pozze calde', cats: ['bagno', 'terme', 'sorgente'], c: '#3d8fa6', g: 'M4 16c2-1 4 1 6 0s4 1 6 0 4 1 4 0M4 20h16M9 12c0-2 1-2 1-4M13 12c0-2 1-2 1-4' },
  { k: 'coste', n: 'Lupo di costa', cats: ['mare', 'costa', 'scogliera', 'spiaggia', 'faro'], c: '#2b5d7a', g: 'M10 7h4l1.500 9h-7zM10 7V4h4v3M9.500 11h5M3 20c3-2 6 1 9 0s6 1 9 0M5 5l2 .500M19 5l-2 .500' },
  { k: 'storia', n: 'Custode della storia', cats: ['fortezza', 'castello', 'citta', 'storia', 'mura', 'monumento', 'palazzo', 'kasbah', 'kazimierz'], c: '#9a6b2f', g: 'M4 20h16M6 20v-8M10 20v-8M14 20v-8M18 20v-8M3 11l9-6 9 6z' },
  { k: 'sacri', n: 'Passo silenzioso', cats: ['tempio', 'templi', 'chiesa', 'abbazia', 'sinagoga', 'legno'], c: '#a3483f', g: 'M12 2v4M12 6l5 5H7zM8 11v9M16 11v9M5 20h14M10.500 20v-4a1.500 1.500 0 0 1 3 0v4' },
  { k: 'rovine', n: 'Archeologo sul campo', cats: ['rovine', 'maya', 'tombe'], c: '#8c6a3c', g: 'M3 20h18M5 20v-4h14v4M7.500 16v-4h9v4M10 12V8h4v4' },
  { k: 'paesi', n: 'Uno del posto', cats: ['villaggio', 'paese', 'mercato', 'tradizione', 'sami'], c: '#a85a1e', g: 'M3 20V12l4.500-4 4.500 4v8M12 20v-6l4.500-4 4.500 4v6zM6 20v-4h3v4' },
  { k: 'musei', n: 'Occhio curioso', cats: ['museo', 'musei', 'arte', 'cinema'], c: '#4f5f9e', g: 'M4 4h16v13H4zM7 14l3-4 3 3 2-2 3 3M9 21l3-4 3 4' },
  { k: 'animali', n: 'Amico degli animali', cats: ['animali', 'fauna'], c: '#4d7d46', g: 'M12 12c-3 0-5 3-5 5s2 3 5 2c3 1 5 0 5-2s-2-5-5-5zM6 9.500v1M10 5.500v1.500M14 5.500v1.500M18 9.500v1' },
  { k: 'cielo', n: 'Cacciatore di stelle', cats: ['stelle', 'cielo', 'aurora'], c: '#3b4a86', g: 'M12 3l2.500 6 6.500.500-5 4.200 1.600 6.300-5.600-3.500L6.400 20 8 13.700 3 9.500 9.500 9z' },
  { k: 'treni', n: 'Capotreno', cats: ['treno'], c: '#6a5148', g: 'M7 3h10a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM5 10h14M8 17l-2 4M16 17l2 4M9 13.500h.100M15 13.500h.100' }
];
// I timbri seguono il luogo, non la sua posizione: se nel catalogo l'ordine cambia, restano al posto giusto
const stopKey = (i, j) => DAYS[i].stops[j].id || i + '-' + j;
const SPOSTA = ['volo', 'auto', 'passaggio'];   // spostamenti: niente timbro
const stamp = (i, j) => Store.get('timbri', stopKey(i, j));
function passport() {
  const all = DAYS.flatMap((d, i) => d.stops.map((s, j) => ({ ...s, i, j }))).filter(s => !SPOSTA.includes(s.c));
  const seen = all.filter(s => stamp(s.i, s.j));
  const badges = BADGES.map(b0 => { const b = (T.badge || {})[b0.k] ? { ...b0, n: T.badge[b0.k] } : b0; const t = all.filter(s => b.cats.includes(s.c)), v = t.filter(s => stamp(s.i, s.j)); return { ...b, tot: t.length, got: v.length, done: t.length > 0 && v.length === t.length }; }).filter(b => b.tot);
  return { all, seen, badges };
}
const badgeSVG = (b, size = 56) => `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="${b.done ? b.c : 'var(--card)'}" stroke="${b.done ? '#fff' : 'var(--line)'}" stroke-width="2" ${b.done ? '' : 'stroke-dasharray="4 3"'}/><circle cx="24" cy="24" r="17" fill="none" stroke="${b.done ? 'rgba(255,255,255,.35)' : 'var(--line)'}" stroke-width="1"/><g transform="translate(12 12)" fill="none" stroke="${b.done ? '#fff' : 'var(--mute)'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${b.g}"/></g></svg>`;
// articolo davanti a un numero: "gli 8", "gli 11", "i 17"
function routeURL(i) {
  const d = DAYS[i], from = i ? DAYS[i - 1].ll : d.stops[0].ll, to = d.base ? d.ll : d.stops[d.stops.length - 1].ll;
  const L = d.stops.filter(s => s.c !== 'volo').map(s => s.ll), tra = L => L.filter(ll => ll.join() !== from.join() && ll.join() !== to.join()), k = d.bagagli;   // k: prima di quale tappa si passa dall'albergo
  const wp = (k == null ? tra(L) : [...tra(L.slice(0, k)), to, ...tra(L.slice(k))]).slice(0, 8);
  return `https://www.google.com/maps/dir/?api=1&origin=${from.join(',')}&destination=${to.join(',')}${wp.length ? '&waypoints=' + wp.map(l => l.join(',')).join('%7C') : ''}&travelmode=driving`;
}
const cover = (d, cls = 'cover') => d.art && window.ART ? `<div class="${cls}" aria-hidden="true">${ART.card(d.art)}</div>` : '';

// ——— meteo: previsioni MET Norway (yr.no), gratuite anche per uso commerciale con citazione della fonte ———
// Si chiede una volta ogni 2 ore per posto e si tiene in memoria: senza rete resta l'ultima previsione.
const MET_SYM = [[/thunder/, '⛈️', 'Temporale'], [/snow/, '❄️', 'Neve'], [/sleet/, '🌨️', 'Nevischio'], [/showers/, '🌦️', 'Rovesci'], [/heavyrain/, '🌧️', 'Pioggia forte'], [/lightrain/, '🌧️', 'Pioggia debole'], [/rain/, '🌧️', 'Pioggia'], [/fog/, '🌫️', 'Nebbia'], [/cloudy/, '☁️', 'Nuvoloso'], [/partlycloudy/, '⛅', 'Parzialmente nuvoloso'], [/fair/, '🌤️', 'Poco nuvoloso'], [/clearsky/, '☀️', 'Sereno']];
const metSym = c => { c = String(c || '').replace(/_(day|night|polartwilight)$/, ''); if (c === 'partlycloudy') return ['⛅', 'Parzialmente nuvoloso']; const m = MET_SYM.find(([r]) => r.test(c)); return m ? [m[1], m[2]] : ['', '']; };
const tzHour = (t, tz) => T.utc != null && !tz ? new Date(t + T.utc * 36e5).getUTCHours() : +new Intl.DateTimeFormat('en-GB', { timeZone: tz || T.tz, hour: '2-digit', hourCycle: 'h23' }).format(new Date(t));
const meteoMem = {}, meteoBusy = {};
function meteoSummaries(series, tz) {
  const out = {};
  for (const e of series) {
    const t = Date.parse(e.time), k = giornoIn(new Date(t), tz), h = tzHour(t, tz), d = e.data || {}, x = (d.instant || {}).details || {};
    const o = out[k] || (out[k] = { min: 99, max: -99, mm: 0, vento: 0, sym: '', symH: 99 });
    if (x.air_temperature != null) { o.min = Math.min(o.min, x.air_temperature); o.max = Math.max(o.max, x.air_temperature); }
    o.vento = Math.max(o.vento, x.wind_speed || 0);
    if (d.next_1_hours) o.mm += (d.next_1_hours.details || {}).precipitation_amount || 0;
    else if (d.next_6_hours && h % 6 === 0) o.mm += (d.next_6_hours.details || {}).precipitation_amount || 0;
    const sc = (d.next_6_hours || d.next_1_hours || {}).summary;
    if (sc && Math.abs(h - 12) < o.symH) { o.sym = sc.symbol_code; o.symH = Math.abs(h - 12); }
  }
  for (const k in out) { const o = out[k]; if (o.min > o.max) delete out[k]; else { o.mm = Math.round(o.mm * 10) / 10; delete o.symH; } }
  return out;
}
async function meteoFor(ll, tz) {
  const k = 'meteo:' + ll[0].toFixed(3) + ',' + ll[1].toFixed(3);
  let c = meteoMem[k]; if (!c) { try { c = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {} }
  if (c && Date.now() - c.t < 2 * 36e5) return (meteoMem[k] = c);
  if (!navigator.onLine) return c || null;
  if (meteoBusy[k]) return meteoBusy[k];
  return (meteoBusy[k] = fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${ll[0].toFixed(4)}&lon=${ll[1].toFixed(4)}`)
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(j => { const n = { t: Date.now(), days: meteoSummaries((j.properties || {}).timeseries || [], tz) }; meteoMem[k] = n; try { localStorage.setItem(k, JSON.stringify(n)); } catch (e) {} return n; })
    .catch(() => c || null).finally(() => { delete meteoBusy[k]; }));
}
// Segnaposto nelle schede: si riempiono dopo, quando arriva la previsione (solo nei ~9 giorni coperti)
const meteoSlot = i => { const d = DAYS[i]; if (!d || !d.ll) return ''; const ahead = (pd(d.d) - pd(realToday())) / 864e5; return ahead >= 0 && ahead <= 9 ? `<div class="meteo" data-meteo="${i}" aria-live="polite"></div>` : ''; };
const meteoIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { meteoIO.unobserve(e.target); loadMeteo(e.target); } })) : null;
function fillMeteo() {
  document.querySelectorAll('[data-meteo]:not([data-done])').forEach(el => { el.dataset.done = '1'; meteoIO ? meteoIO.observe(el) : loadMeteo(el); });
}
new MutationObserver(() => fillMeteo()).observe(document.querySelector('main'), { childList: true, subtree: true });
// Vento in km/h, ai 5 più vicini. Si dice da 36 in su (10 m/s, vento teso: si sente in auto e sui sentieri)
const ventoTxt = v => v >= 10 ? `vento ${Math.round(v * 3.6 / 5) * 5}\u00a0km/h` : '';
// Un giorno da piano B: tanta pioggia (10 mm), temporali, neve, o vento da 50 km/h in su, quando gli alberi si piegano e si fatica a camminare
const brutto = x => x.mm >= 10 || x.vento >= 14 || /thunder|snow|sleet|heavyrain/.test(x.sym);
// Il piano B si apre da solo, e si dice che è per il tempo, solo se quel giorno il tempo conta: una tappa che il catalogo segna così, o un piano che ne parla. Gli altri (volo in ritardo, posto pieno) restano chiusi
const delTempo = d => d.meteo || /piogg|piov|\bvento|neve|nevica|ghiacci|nebbia|nuvol|temporal|maltempo|mare mosso|mare grosso|mare è mosso|onde alte|brutto tempo|tempo brutto|bel tempo|allag|calima|uragan|tifon|meteo|bufera|tempesta/i.test(d.b);
const pianoB = (i, titolo) => DAYS[i].b ? `<details class="road pianob" data-pb="${i}"><summary>${titolo}</summary><div class="rbody"><p>${esc(DAYS[i].b)}</p></div></details>` : '';
// Sopra la valigia, negli ultimi giorni prima di partire: che cosa dicono le previsioni, posto per posto, in una riga
async function meteoValigia() {
  const L = DAYS.map((d, i) => [d, i]).filter(([, i]) => meteoSlot(i)); if (!L.length) return;
  const X = (await Promise.all(L.map(([d, i]) => meteoFor(diGiorno(d), d.tz).then(c => c?.days[d.d] && { i, ...c.days[d.d] })))).filter(Boolean), el = $('#meteo-valigia'); if (!X.length || !el) return;
  const acqua = X.filter(x => x.mm >= 1).length, n = X.length, vento = ventoTxt(Math.max(...X.map(x => x.vento || 0))), giorni = n === DAYS.length ? 'Previsioni per tutto il viaggio' : n === 1 ? `Previsioni per il giorno ${X[0].i + 1}` : `Previsioni per i primi ${n} giorni`;
  el.textContent = `${giorni}: da ${Math.round(Math.min(...X.map(x => x.min)))}° a ${Math.round(Math.max(...X.map(x => x.max)))}°, ${acqua ? n === 1 ? 'con pioggia' : `pioggia in ${acqua} ${acqua === 1 ? 'giorno' : 'giorni'} su ${n}` : 'senza pioggia'}${vento ? `, ${vento} nel giorno più ventoso` : ''}.`;
}
async function loadMeteo(el) {
    const i = +el.dataset.meteo, d = DAYS[i], c = await meteoFor(diGiorno(d), d.tz), x = c && c.days[d.d];
    const dove = d.base || d.stops.some(s => s.notte) && DAYS[i - 1]?.base;   // la sera del treno di notte si è ancora dove si è dormito
    if (!x) { el.remove(); return; }
    const [ic, lab] = metSym(x.sym), old = Date.now() - c.t > 3 * 36e5;
    el.innerHTML = `<span class="ic" aria-hidden="true">${ic}</span><span><b>${Math.round(x.max)}° / ${Math.round(x.min)}°</b> · ${esc(lab || 'Previsione')}${x.mm >= 0.5 ? ` · ${String(x.mm).replace('.', ',')} mm` : ''}${ventoTxt(x.vento) ? ' · ' + ventoTxt(x.vento) : ''}<small>${dove ? prepA(dove) + ' ' + esc(dove) : ''}${old ? ` · previsione ${new Date(c.t).toDateString() === new Date().toDateString() ? '' : `del ${fmtS(iso(new Date(c.t)))}, `}delle ${new Date(c.t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}` : ''}</small></span>`;
    // Con il brutto tempo il piano B si apre e sale subito sotto la previsione
    const b = brutto(x) && DAYS[i].b && delTempo(DAYS[i]) && [...document.querySelectorAll(`[data-pb="${i}"]`)].find(b => b.parentElement === el.parentElement);
    if (b) { b.open = true; b.firstChild.textContent = 'Il tempo non aiuta: ecco il piano B'; el.after(b); }
}

// ——— luoghi e chilometri ———
const SC = T.scopri || [];
const imgURL = (k, piccola) => Foto.url(VIAGGIO.dir, k, piccola);
// Nell'elenco ogni giorno ha la foto di un suo posto. Arrivi, rientri e foto già usate hanno il disegno, che torna anche se la foto non si può caricare
const FIGURE = Abbina.figure(DAYS.map(d => ({ t: d.t, L: d.stops.map(s => ({ k: SC.some(x => x.k === s.foto) && s.foto, n: s.n, opt: s.opt })) })));
const figura = i => FIGURE[i] ? `<div class="thumb" data-g="${i}" aria-hidden="true"><img src="${imgURL(FIGURE[i], true)}" alt="" decoding="sync"></div>` : cover(DAYS[i], 'thumb');
document.addEventListener('error', e => { const t = e.target.classList?.contains('manca') && e.target.closest('.thumb'); if (t) t.outerHTML = cover(DAYS[t.dataset.g], 'thumb'); }, true);
// Km stimati in auto (calcolati su strada, traghetti esclusi): per giorno e in tutto
const kmFmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const kmTot = () => DAYS.reduce((s, d) => s + (d.km || 0), 0);
const kmTxt = d => d && d.km ? ` · circa ${kmFmt(d.km)} km` : '';
const credit = s => `Foto: ${/^https:\/\//.test(s.cr.u) ? `<a href="${esc(s.cr.u)}" target="_blank" rel="noopener">${esc(s.cr.a)}</a>` : esc(s.cr.a)} · ${/^https:\/\//.test(s.cr.lu) ? `<a href="${esc(s.cr.lu)}" target="_blank" rel="noopener">${esc(s.cr.l)}</a>` : esc(s.cr.l)}`;

// ——— il giorno ———
const factIdx = {};
const dayRange = () => `${fmtD(T.start)} – ${fmtD(T.end)} ${T.end.slice(0, 4)}`;
// Solo nei viaggi del catalogo: il luogo lo ha visitato Daniele, o viene dalle fonti
const livTag = x => x.liv ? ` <span class="tag ${x.liv === 'visited' ? 'ok' : 'fonti'}">${esc(Abbina.LIVELLI[x.liv])}</span>` : '';
// Quando e dove è stato letto: una riga con la prima pagina, e le altre a un tocco. dove: gli attributi che dicono di quale tappa si parla
const fonteHTML = (f, dove) => f ? `<p class="credit">Letto ${esc(f.quando)} su ${paginaHTML(f.su[0])}${dove && f.su.length > 1 ? ` e <button type="button" data-act="fonte" ${dove}>${f.su.length === 2 ? 'un\'altra pagina' : `altre ${f.su.length - 1} pagine`}</button>` : ''}</p>` : '';
const pagineHTML = f => `<ul class="pagine">${f.su.map(p => `<li>${paginaHTML(p, p[2])}</li>`).join('')}</ul>`;
const fonteSheet = s => sheet(s.n, `<p>Quello che scriviamo qui, con prezzi, orari e avvisi, lo abbiamo letto <b>${esc(s.fonte.quando)}</b> su ${s.fonte.su.length > 1 ? 'queste pagine' : 'questa pagina'}. Da allora può essere cambiato.</p>${pagineHTML(s.fonte)}`);
const costoSheet = () => sheet('Da dove vengono i prezzi', `<p>Il costo al giorno è una stima fatta con i prezzi di queste pagine. Ingressi e biglietti hanno la loro pagina nel giorno in cui ci andate.</p>${T.costo.fonti.map(([n, f]) => `<h3>${esc(n)}</h3><p class="small mute">Letto ${esc(f.quando)}</p>${pagineHTML(f)}`).join('')}`);
// Il consiglio di Daniele: c'è solo dove è stato di persona, e sono parole sue (tip nel catalogo)
const consiglio = t => t ? `<div class="consiglio"><b class="hand">Il consiglio di Daniele</b><p>${esc(t)}</p></div>` : '';
const scelta = id => (Store.get('facoltative', id) || {}).v;
// Attività facoltativa: prezzo, come si prenota, la scelta di chi viaggia e sempre un'alternativa per chi la salta
function optBox(o) {
  return `<div class="optbox">${o.prezzo || o.entro ? `<p class="meta">${[o.prezzo, o.entro].filter(Boolean).map(esc).join('<br>')}</p>` : ''}
  <div class="rsvp" role="group" aria-label="La fate?">${[['si', 'Sì'], ['forse', 'Forse'], ['no', 'No']].map(([v, t]) => `<button type="button" class="${v}" data-act="opz" data-opt="${esc(o.id)}" data-v="${v}" aria-pressed="${scelta(o.id) === v}">${t}</button>`).join('')}</div>
  <p class="alt"><b>Se non la fate:</b> ${esc(o.alt)}</p></div>`;
}
// I link per cercare e prenotare: si vedono solo se sono accesi in config.js
const cercaHTML = (tipo, dati) => dati && window.Partner ? Partner.html(tipo, dati) : '';
// Lo stesso, con la spiegazione chiusa: sotto ogni notte è sempre la stessa. Se il link rende una commissione si legge subito
const cercaCorta = (tipo, dati) => { const h = cercaHTML(tipo, dati); return window.PARTNER?.[tipo]?.commissione === false ? h.replace(/<p class="small mute">(.*)<\/p><\/div>$/, '<details class="checosa"><summary>Che cosa si apre</summary><p class="small mute">$1</p></details></div>') : h; };
// Sotto la notte: la zona dove cercare da dormire. I pezzi [etichetta, testo] li usa anche il PDF. Manca nel viaggio d'esempio
const lettoRighe = l => l.manca ? [['Dove dormire:', 'non abbiamo ancora controllato quale zona conviene.']] : [
  ['Dove dormire:', l.zona + (l.ancora ? ', come la notte prima.' : '.') + (l.perche ? ' ' + l.perche : '')],
  l.solo && ['Il posto:', l.solo + '.'], l.presto && ['Prenotate presto:', 'in questo periodo i letti si prenotano con largo anticipo.'],
  l.evita && ['Da evitare:', l.evita], l.attenti && ['Attenzione:', l.attenti], l.parcheggio && ['Parcheggio:', l.parcheggio]
].filter(Boolean);
const righeHTML = L => L.map(([a, b]) => `<p><b>${esc(a)}</b> ${esc(b)}</p>`).join('');
// Con l'alloggio salvato la zona dove cercare non serve più: restano le cose da sapere arrivando
// Nel primo e nell'ultimo giorno, finché manca l'ora: la ricerca, e per chi ha creato il viaggio il modulo dove scriverla (o dove scegliere la città, che nella ricerca serve)
const voloHTML = c => { const h = cercaHTML('volo', c), b = cambiaHTML(h || c.da ? 'Scrivi gli orari dei voli' : 'Scegli la città e cerca i voli'); return h || b ? `<div class="volo">${h}${b}</div>` : ''; };
const lettoHTML = (l, i) => { const s = sosta(i); return s?.x ? casaHTML(s, righeHTML(lettoRighe(l).filter(([a]) => /^(Attenzione|Parcheggio):/.test(a)))) : `<div class="dormi">${righeHTML(lettoRighe(l))}${cercaCorta('hotel', l.cerca)}${cercaHTML('booking', l.cerca)}${s?.i === i ? `<p class="gia">Avete già prenotato? ${salvaCasa(s)}</p>` : ''}</div>`; };

// Lo stesso nel riquadro dei voli, che nel Programma si vede senza aprire nessun giorno: la ricerca per tutti, il modulo per chi ha creato il viaggio
const senzaVoliHTML = () => {
  const c = DAYS[0].d >= today() && DAYS[0].stops[0]?.cerca, h = c ? cercaHTML('volo', { ...c, verso: undefined }) : ''; if (!h && !siCambia()) return '';
  return `<div class="box" id="voli"><b>Avete preso i voli?</b>${h ? `<p class="small">Se ancora no, cercateli da qui.</p>${h}` : ''}${siCambia() ? `<p class="small">${h ? 'Quando li avete, scrivete' : 'Scrivete'} gli orari: il primo e l'ultimo giorno si adattano. Qui si cambiano anche la data, in quanti siete e la città da cui partite${c && !c.da ? ': con la città appare la ricerca dei voli' : ''}.</p>${cambiaHTML('Scrivi i voli o cambia la data')}` : ''}</div>`;
};

// ——— gli alloggi già prenotati (alloggi.js): nome, indirizzo e codice, solo su questo telefono. Nel viaggio d'esempio non ci sono ———
const SOSTE = T.creato ? Alloggi.soste(DAYS) : [], alloggi = () => Alloggi.abbina(SOSTE, Store.all('alloggi')), sosta = i => alloggi().soste.find(s => s.i <= i && i < s.fine);
const notti = (da, a) => `${Componi.con('dal', da, da.slice(0, 7) === a.slice(0, 7) ? { day: 'numeric' } : undefined)} ${Componi.con('al', a)}`;
const casaMaps = (s, modo = 'dir/?api=1&destination=') => `https://www.google.com/maps/${modo}${encodeURIComponent(Alloggi.cerca(s.x, s.base, T.paese))}${modo.startsWith('dir') && DAYS[s.i]?.piedi ? '&travelmode=transit' : ''}`;
const salvaCasa = (s, testo = 'Salva l\'alloggio') => `<button class="lnk" type="button" data-act="alloggio" data-i="${s.i}"${s.vecchio ? ` data-k="${esc(s.x.id)}"` : ''}${s.x ? ` aria-label="Modifica ${esc(s.x.nome)}"` : ` aria-label="${testo} ${prepA(s.base)} ${esc(s.base)}"`}>${s.x ? 'Modifica' : testo}</button>`;
// Agli altri si manda quello che è a posto e che serve ancora
const siManda = s => s.x && !s.diverso && s.a >= today();
const codiceHTML = x => x.codice ? `Codice: <span class="cod">${esc(x.codice)}</span>` : '';
const casaHTML = (s, altro = '') => `<div class="dormi casa"><p><b>${esc(s.x.nome)}</b></p>${s.x.indirizzo ? `<p>${esc(s.x.indirizzo)}</p>` : ''}${s.x.codice ? `<p>${codiceHTML(s.x)}</p>` : ''}${s.diverso ? `<p class="avv">Salvato ${notti(s.x.da, s.x.a)}: ora si dorme qui ${notti(s.da, s.a)}.</p>` : ''}${altro}<div class="row"><a class="btn sec" href="${esc(casaMaps(s))}" target="_blank" rel="noopener" aria-label="Naviga verso ${esc(s.x.nome)}">Naviga</a>${salvaCasa(s)}${siManda(s) ? `<button class="lnk" type="button" data-act="alloggio-manda" data-i="${s.i}" aria-label="Manda ${esc(s.x.nome)} agli altri">Manda</button>` : ''}</div></div>`;
// Il programma è cambiato e la prenotazione forse non va più bene. Si dice in cima a Programma, con il codice: serve per sistemarla
const casaRivedi = () => {
  const { soste, restano } = alloggi(), qui = x => `<b>${esc(x.nome)}</b> ${prepA(x.dove)} ${esc(x.dove)}`, cod = x => x.codice ? ` ${codiceHTML(x)}.` : '';
  const L = [...[...soste.filter(s => s.diverso), ...restano.filter(r => r.s).map(({ x, s }) => ({ ...s, x, vecchio: true }))].map(s => `${qui(s.x)}: salvato ${notti(s.x.da, s.x.a)}, ora si dorme lì ${notti(s.da, s.a)}.${cod(s.x)} ${salvaCasa(s)}`),
    ...restano.filter(r => !r.s).map(({ x }) => `${qui(x)}, ${notti(x.da, x.a)}: nel programma quelle notti non ci sono più.${cod(x)} <button class="lnk" type="button" data-act="alloggio-via" data-k="${esc(x.id)}" aria-label="Togli ${esc(x.nome)}">Togli</button>`)];
  return L.length ? `<div class="box guaio" id="alloggi"><b>Alloggi da rivedere</b><ul class="small">${L.map(x => `<li>${x}</li>`).join('')}</ul></div>` : '';
};
// Salvare un alloggio spunta "Dormire a …" tra le cose da prenotare, toglierlo la rimette da fare
const spunta = (i, si) => { const s = ls('todo') || {}; s['notte-' + i] = si; ls('todo', s); };
const togliCasa = async x => { if (!await ask(`${x.nome} sparisce da questo telefono. La prenotazione resta: per disdirla bisogna scrivere all'alloggio.`, 'Togli')) return false; const s = alloggi().soste.find(s => s.x === x); if (s) spunta(s.i, false); Store.del('alloggi', x.id); return true; };
// vecchio: un alloggio salvato per notti che non ci sono più, da portare in questa sosta
function alloggioSheet(i, vecchio) {
  const s = sosta(i), x = Store.get('alloggi', vecchio) || s.x, campo = (k, nome, altro) => `<label for="al-${k}">${nome}</label><input id="al-${k}" name="${k}" maxlength="${Alloggi.MAX[k]}" value="${esc(x?.[k] || '')}" autocomplete="off" ${altro}>`;
  sheet(`Alloggio ${prepA(s.base)} ${s.base}`, `<form class="parti alloggio"><p class="small mute">${notti(s.da, s.a).replace('d', 'D')}, ${s.fine - s.i} ${s.fine - s.i === 1 ? 'notte' : 'notti'}.</p>
  ${x && (x.da !== s.da || x.a !== s.a) ? `<p class="small avv">L'hai salvato ${notti(x.da, x.a)}. Se la prenotazione è a posto per le notti nuove, tocca Salva.</p>` : ''}
  ${campo('nome', 'Nome', 'required')}${campo('indirizzo', 'Indirizzo', 'aria-describedby="al-citta"')}<p class="small mute" id="al-citta">Con la città: lo usa il tasto Naviga.</p>${campo('codice', 'Codice della prenotazione', 'autocapitalize="off" spellcheck="false"')}
  ${x ? '' : '<p class="small mute">Te l\'ha mandato chi parte con te? Incolla qui sopra tutto il messaggio.</p>'}
  <p class="small mute">Resta solo su questo telefono, finché non lo mandi tu, e si legge anche senza rete. Tieni comunque la conferma della prenotazione: il browser può cancellare quello che salva.</p>
  <button class="btn wide" type="submit">Salva</button>${x ? '<button class="btn ghost" type="button" data-togli>Togli da questo telefono</button>' : ''}</form>`, {
    mount: (b, chiudi) => {
      const f = b.querySelector('form');
      f.addEventListener('submit', e => {
        e.preventDefault();
        const n = Alloggi.pulito(Object.fromEntries(new FormData(f))); if (!n.nome) { f.elements.nome.value = ''; return f.reportValidity(); }
        chiudi(); spunta(s.i, true); toast('Alloggio salvato su questo telefono');   // prima di salvare: se non riesce, l'avviso di archivio.js prende il posto di questo
        if (x && x.id !== s.da) Store.del('alloggi', x.id);
        Store.put('alloggi', s.da, { ...n, dove: s.base, da: s.da, a: s.a });
      });
      if (x) f.querySelector('[data-togli]').onclick = async () => { if (await togliCasa(x)) chiudi(); };
      f.addEventListener('paste', e => incollato(e, chiudi));
    }
  });
}
// ——— mandarli a chi parte con noi: un messaggio che si legge da solo, con un link che li fa salvare anche sull'altro telefono ———
const doveQuando = x => `${prepA(x.dove)} ${x.dove}, ${notti(x.da, x.a)}`;
const rigaCasa = x => `<b>${esc(x.nome)}</b><small>${esc([doveQuando(x)[0].toUpperCase() + doveQuando(x).slice(1), x.indirizzo].filter(Boolean).join('. '))}</small>`;
function alloggiTesto(L) {
  const uno = L.length === 1;
  return [`Dove dormiamo: ${T.titolo}`, ...L.map(x => [x.nome, doveQuando(x)[0].toUpperCase() + doveQuando(x).slice(1), x.indirizzo, x.codice && `Codice: ${x.codice}`].filter(Boolean).join('\n')), `Per ${uno ? 'salvarlo' : 'salvarli'} nell'app, apri il link:\n${linkViaggio()}#alloggi=${Alloggi.nelLink(L)}`].join('\n\n');
}
// i: la sosta da cui si parte. Senza, si parte da tutti
function mandaAlloggi(i) {
  const L = alloggi().soste.filter(siManda), uno = L.length === 1;
  sheet('Manda agli altri', `<form class="parti alloggio"><ul class="todo">${L.map(s => `<li>${uno ? '' : `<input type="checkbox" name="s" value="${s.i}" id="am-${s.i}" ${i == null || +i === s.i ? 'checked' : ''}>`}<label ${uno ? '' : `for="am-${s.i}"`}>${rigaCasa(s.x)}</label></li>`).join('')}</ul>
  ${L.some(s => s.x.codice) ? '<ul class="todo"><li><input type="checkbox" name="codici" id="am-codici" checked><label for="am-codici"><b>Anche il codice della prenotazione</b><small>Con il codice a volte si può cambiare o disdire tutto: mandalo solo a chi parte con te.</small></label></li></ul>' : ''}
  <p class="small mute">Il messaggio contiene anche il link del viaggio. Chi lo apre può salvare ${uno ? 'l\'alloggio' : 'gli alloggi'} con un tocco.</p><button class="btn wide" type="submit">Manda</button></form>`, {
    mount: (b, chiudi) => b.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target), si = f.getAll('s'), M = L.filter(s => uno || si.includes(String(s.i))).map(({ x }) => f.has('codici') ? x : { ...x, codice: '' });
      if (!M.length) return toast('Scegli almeno un alloggio');
      chiudi(); mandaTesto(alloggiTesto(M), 'Il messaggio è copiato: incollalo nel gruppo');
    })
  });
}
// Quelli che arrivano da un altro telefono: si fanno vedere e si chiede. Chi ha già salvato qualcosa per le stesse notti lo perde solo se lo sceglie
function riceviAlloggi(L, fine) {
  const R = L.map(x => { const s = Alloggi.abbina(SOSTE, [x]).soste.find(s => s.x), c = s && sosta(s.i).x; return { x, s, c, gia: c && c.nome === x.nome && c.indirizzo === x.indirizzo && c.da === x.da && c.a === x.a && (!x.codice || c.codice === x.codice) }; });
  const N = R.filter(r => r.s && !r.gia), uno = R.length === 1, solo = N.length === 1 && uno;
  if (!L.length || !N.length && R.every(r => r.gia)) { toast(L.length ? `${uno ? 'Questo alloggio è' : 'Questi alloggi sono'} già su questo telefono` : 'Il link dell\'alloggio non è intero: fattelo rimandare'); return fine?.(); }
  const nota = r => r.gia ? 'Già salvato su questo telefono.' : !r.s ? 'Nel tuo programma quelle notti non ci sono.' : r.c ? `Prende il posto di «${r.c.nome}», che è già su questo telefono.` : '';
  sheet(uno ? 'Alloggio ricevuto' : 'Alloggi ricevuti', `<form class="parti alloggio"><ul class="todo">${R.map((r, j) => `<li>${solo || !N.includes(r) ? '' : `<input type="checkbox" name="r" value="${j}" id="ar-${j}" ${r.c ? '' : 'checked'}>`}<label ${solo || !N.includes(r) ? '' : `for="ar-${j}"`}>${rigaCasa(r.x)}${r.x.codice ? `<small>${codiceHTML(r.x)}</small>` : ''}${nota(r) ? `<small class="avv">${esc(nota(r))}</small>` : ''}</label></li>`).join('')}</ul>
  ${N.length ? `${isIOS() && !standalone() ? '<p class="small mute">Usi l\'icona sulla schermata Home? Lì gli alloggi vanno salvati a parte: copia il messaggio, apri l\'icona, tocca «Salva l\'alloggio» e incollalo.</p>' : ''}<button class="btn wide" type="submit">${solo && N[0].c ? 'Salva al suo posto' : 'Salva su questo telefono'}</button>` : ''}<button class="btn ghost" type="button" data-no>${N.length ? 'Non ora' : 'Chiudi'}</button></form>`, {
    fine, mount: (b, chiudi) => {
      const f = b.querySelector('form'); f.querySelector('[data-no]').onclick = chiudi;
      f.addEventListener('submit', e => {
        e.preventDefault();
        const si = new FormData(f).getAll('r'), M = N.filter(r => solo || si.includes(String(R.indexOf(r)))); if (!M.length) return toast('Scegli almeno un alloggio');
        chiudi(); toast(M.length === 1 ? 'Alloggio salvato su questo telefono' : 'Alloggi salvati su questo telefono');
        for (const { x, s, c } of M) { spunta(s.i, true); if (c && c.id !== x.da) Store.del('alloggi', c.id); Store.put('alloggi', x.da, { ...x, codice: x.codice || (c?.nome === x.nome ? c.codice : '') }); }
      });
    }
  });
}
// Il link può arrivare con il viaggio chiuso o già aperto. Alloggi, note, spese e cose da portare escono dall'indirizzo quando si è deciso, non prima: se intanto la pagina riparte, il foglio torna
function arrivati() {
  const A = Alloggi.dalLink(location.hash), N = Note.dalLink(location.hash), S = Spese.dalLink(location.hash), V = Valigia.dalLink(location.hash); if (!A && !N && !S && !V) return;
  const fine = () => history.replaceState(null, '', location.pathname + location.search);
  if (!T.creato) fine(); else if (A) riceviAlloggi(A, fine); else if (N) riceviNote(N, fine); else if (S) riceviSpese(S, fine); else riceviCose(V, fine);
}
// ——— le note di chi parte (note.js): solo su questo telefono, come gli alloggi. Nel viaggio d'esempio non ci sono ———
const note = () => T.creato ? Note.abbina(DAYS, Store.all('note')) : { giorni: DAYS.map(() => []), restano: [] }, noteDi = i => note().giorni[i];
const quanteNote = n => n === 1 ? 'una nota' : n + ' note', giornoNota = x => il(x.d);
const scriviNota = (i, altra) => T.creato ? `<button class="lnk scrivi" type="button" data-act="nota" data-i="${i}" aria-label="Aggiungi ${altra ? 'un\'altra' : 'una'} nota al giorno ${i + 1}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.5L16 4.5 19.5 8 8.5 19zM13.5 7L17 10.5"/></svg>${altra ? 'Aggiungi un\'altra nota' : 'Aggiungi una nota'}</button>` : '';
const notaHTML = (x, i) => `<div class="appunto"><p>${esc(x.testo)}</p>${x.spostata ? `<p class="avv">Scritta per ${giornoNota(x)}: questo giorno si è spostato.</p>` : x.diverso ? `<p class="avv">Scritta per «${esc(x.t)}»: il programma di questo giorno è cambiato.</p>` : ''}<div class="row"><button class="lnk" type="button" data-act="nota" data-i="${i}" data-k="${esc(x.id)}" aria-label="Modifica la nota: ${esc(x.testo.slice(0, 40))}">Modifica</button><button class="lnk" type="button" data-act="nota-manda" data-k="${esc(x.id)}" aria-label="Manda la nota agli altri: ${esc(x.testo.slice(0, 40))}">Manda</button></div></div>`;
const noteHTML = i => { const L = noteDi(i); return L.map(x => notaHTML(x, i)).join('') + scriviNota(i, L.length); };
// Il giorno di una nota non c'è più: si dice in cima a Programma, e la nota si può portare in un altro giorno
const noteRivedi = () => { const L = note().restano; return L.length ? `<div class="box guaio" id="note"><b>Note da rivedere</b><p class="small">Nel programma i loro giorni non ci sono più.</p><ul class="small">${L.map(x => `<li><q>${esc(x.testo)}</q> Scritta per ${giornoNota(x)}, «${esc(x.t)}».<span class="row"><button class="lnk" type="button" data-act="nota" data-k="${esc(x.id)}" aria-label="Sposta la nota: ${esc(x.testo.slice(0, 40))}">Sposta</button><button class="lnk" type="button" data-act="nota-via" data-k="${esc(x.id)}" aria-label="Togli la nota: ${esc(x.testo.slice(0, 40))}">Togli</button></span></li>`).join('')}</ul></div>` : ''; };
const togliNota = async k => { if (!await ask('La nota sparisce da questo telefono.', 'Togli')) return false; delete bozze[k]; Store.del('note', k); return true; };
// Quello che si è scritto senza salvare: un tocco fuori dal foglio non deve farlo perdere
const bozze = {};
// i: il giorno, vuoto per una nota rimasta senza. k: la nota da cambiare
function notaSheet(i, k) {
  const x = k && Store.get('note', k), chi = k || 'giorno-' + i, b0 = bozze[chi], dove = i == null || i === '';
  sheet(dove ? 'Sposta la nota' : `${x ? 'Nota' : 'Nuova nota'} per ${il(DAYS[i].d)}`, `<form class="parti alloggio">
  ${dove ? `<label for="nt-giorno">Giorno</label><select id="nt-giorno" name="giorno">${DAYS.map((d, j) => `<option value="${j}">${esc(`${j + 1}. ${d.t}`)}</option>`).join('')}</select>` : ''}
  <label for="nt-testo">Nota</label><textarea id="nt-testo" name="testo" rows="5" maxlength="${Note.MAX}" required placeholder="Cena alle 20:30, prenotata da Marco">${esc(b0 ?? x?.testo ?? '')}</textarea>
  ${b0 != null ? '<p class="small mute">Avevi scritto questo senza salvarlo.</p>' : ''}${x ? '' : '<p class="small mute">Te l\'ha mandata chi parte con te? Incolla qui sopra tutto il messaggio.</p>'}
  <p class="small mute">Resta solo su questo telefono, finché non la mandi tu, e si legge anche senza rete. Non scrivere password o numeri di carte. Quello che non puoi perdere tienilo anche altrove: il browser può cancellare quello che salva.</p>
  <button class="btn wide" type="submit">Salva</button>${x ? '<button class="btn ghost" type="button" data-togli>Togli da questo telefono</button>' : ''}</form>`, {
    mount: (b, chiudi) => {
      const f = b.querySelector('form'), c = f.elements.testo;
      c.addEventListener('input', () => { if (c.value.trim() && c.value !== x?.testo) bozze[chi] = c.value; else delete bozze[chi]; });
      f.addEventListener('submit', e => {
        e.preventDefault();
        const testo = Note.pulito(c.value), g = DAYS[dove ? f.elements.giorno.value : i]; if (!testo) { c.value = ''; return f.reportValidity(); }
        delete bozze[chi]; chiudi(); toast('Nota salvata su questo telefono');   // prima di salvare, come per gli alloggi
        Store.put('note', x ? k : Note.nuova(), { testo, d: g.d, t: g.t });
      });
      if (x) f.querySelector('[data-togli]').onclick = async () => { if (await togliNota(k)) chiudi(); };
      f.addEventListener('paste', e => incollato(e, chiudi));
    }
  });
}
const rigaNota = (x, i) => `<b>${i == null ? esc(x.t) : `Giorno ${i + 1}, ${esc(DAYS[i].t)}`}</b><small class="acapo">${esc(x.testo)}</small>`;
const noteTesto = L => [`${L.length === 1 ? 'Una nota' : 'Le note'} per il viaggio: ${T.titolo}`, ...L.map(({ x, i }) => `Giorno ${i + 1}, ${fmtD(DAYS[i].d)}: ${DAYS[i].t}\n${x.testo}`), `Per ${L.length === 1 ? 'salvarla' : 'salvarle'} nell'app, apri il link:\n${linkViaggio()}#note=${Note.nelLink(L.map(({ x, i }) => ({ d: DAYS[i].d, t: DAYS[i].t, testo: x.testo })))}`].join('\n\n');
// k: la nota da cui si parte. Le altre si possono aggiungere
function mandaNote(k) {
  const L = note().giorni.flatMap((N, i) => N.map(x => ({ x, i }))), uno = L.length === 1;
  sheet('Manda agli altri', `<form class="parti alloggio"><ul class="todo">${L.map(({ x, i }, j) => `<li>${uno ? '' : `<input type="checkbox" name="s" value="${j}" id="nm-${j}" ${x.id === k ? 'checked' : ''}>`}<label ${uno ? '' : `for="nm-${j}"`}>${rigaNota(x, i)}</label></li>`).join('')}</ul>
  <p class="small mute">Il messaggio contiene anche il link del viaggio. Chi lo apre può salvare ${uno ? 'la nota' : 'le note'} con un tocco.</p><button class="btn wide" type="submit">Manda</button></form>`, {
    mount: (b, chiudi) => b.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const si = new FormData(e.target).getAll('s'), M = L.filter((_, j) => uno || si.includes(String(j))), txt = noteTesto(M);
      if (!M.length) return toast('Scegli almeno una nota');
      if (txt.length > 12000) return toast('Sono troppe per un messaggio solo: scegline di meno');   // le chat tagliano i messaggi lunghi, e il link non sarebbe intero
      chiudi(); mandaTesto(txt, 'Il messaggio è copiato: incollalo nel gruppo');
    })
  });
}
// Quelle che arrivano da un altro telefono: si fanno vedere e si chiede. Si aggiungono alle proprie, non prendono mai il posto di un'altra
function riceviNote(L, fine) {
  const G = note().giorni, R = L.map(x => { const i = Note.abbina(DAYS, [x]).giorni.findIndex(N => N.length); return { x, i: i < 0 ? null : i, gia: i >= 0 && G[i].some(y => y.testo === x.testo) }; });
  const N = R.filter(r => r.i != null && !r.gia), uno = R.length === 1;
  if (!L.length || R.every(r => r.gia)) { toast(L.length ? `${uno ? 'Questa nota è' : 'Queste note sono'} già su questo telefono` : 'Il link della nota non è intero: fattelo rimandare'); return fine?.(); }
  const nota = r => r.gia ? 'Già salvata su questo telefono.' : r.i == null ? 'Nel tuo programma quel giorno non c\'è.' : '', scelgo = r => !uno && N.includes(r);
  sheet(uno ? 'Nota ricevuta' : 'Note ricevute', `<form class="parti alloggio"><ul class="todo">${R.map((r, j) => `<li>${scelgo(r) ? `<input type="checkbox" name="r" value="${j}" id="nr-${j}" checked>` : ''}<label ${scelgo(r) ? `for="nr-${j}"` : ''}>${rigaNota(r.x, r.i)}${nota(r) ? `<small class="avv">${nota(r)}</small>` : ''}</label></li>`).join('')}</ul>
  ${N.length ? `${isIOS() && !standalone() ? '<p class="small mute">Usi l\'icona sulla schermata Home? Lì le note vanno salvate a parte: copia il messaggio, apri l\'icona, tocca «Aggiungi una nota» e incollalo.</p>' : ''}<button class="btn wide" type="submit">Salva su questo telefono</button>` : ''}<button class="btn ghost" type="button" data-no>${N.length ? 'Non ora' : 'Chiudi'}</button></form>`, {
    fine, mount: (b, chiudi) => {
      const f = b.querySelector('form'); f.querySelector('[data-no]').onclick = chiudi;
      f.addEventListener('submit', e => {
        e.preventDefault();
        const si = new FormData(f).getAll('r'), M = N.filter(r => uno || si.includes(String(R.indexOf(r)))); if (!M.length) return toast('Scegli almeno una nota');
        chiudi(); toast(M.length === 1 ? 'Nota salvata su questo telefono' : 'Note salvate su questo telefono');
        for (const { x, i } of M) Store.put('note', Note.nuova(), { testo: x.testo, d: DAYS[i].d, t: DAYS[i].t });
      });
    }
  });
}
// ——— le spese in comune (spese.js): solo su questo telefono, come le note. Ognuno scrive le sue, e con «Manda» i conti si uniscono ———
// io: chi usa questo telefono, tra le persone del gruppo. In testa all'elenco
const io = () => ls('io'), spese = () => T.creato ? Store.all('spese') : [], nomeDi = k => Store.get('gruppo', k)?.n || '?';
const persone = () => { const usate = new Set(Spese.vive(spese()).flatMap(x => [x.da, ...x.per])); return Store.all('gruppo').filter(p => !p.via || usate.has(p.id)).sort((a, b) => (b.id === io()) - (a.id === io())); };
const speseSue = k => Spese.vive(spese()).filter(x => x.da === k || x.per.includes(k));
const frase = t => esc(t).replace(/[\d.]+,\d\d\u00a0€/g, '<b>$&</b>');
// Da soli non c'è niente da dividere: si segnano e basta, e i nomi non si chiedono
const daSolo = () => T.creato && Viaggi.mio(T.id)?.v?.persone === 1 && persone().length < 2;
// Quelle scritte o cambiate qui, che gli altri non hanno ancora: si dice, se no i conti sui telefoni restano diversi
const daMandare = () => (ls('spese-nuove') || []).filter(k => Store.get('spese', k));
const scriviSpesa = x => { ls('spese-nuove', [...new Set([...daMandare(), x.id])]); Store.put('spese', x.id, x); };
const spesaIcona = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>';
const nuovaSpesaHTML = () => T.creato && today() >= T.start ? `<button class="lnk scrivi" type="button" data-act="spesa">${spesaIcona}Aggiungi una spesa${daSolo() ? '' : ' in comune'}</button>` : '';
const spesaHTML = x => {
  const P = persone().map(p => p.id), estera = x.o ? ` (${Spese.altri(x.o, x.v === VAL ? T.valuta.simbolo : x.v)})` : '';
  return `<li><div><b>${esc(x.pari ? Spese.ridati(x, nomeDi, io()) : x.t || 'Spesa')}</b><small>${esc(x.pari ? fmtS(x.d) : (P.length < 2 ? fmtS(x.d) : `${fmtS(x.d)}. ${Spese.chiPaga(x, nomeDi, io(), P)}`) + estera)}</small></div><span><b>${Spese.soldi(x.c)}</b>${x.pari ? `<button class="lnk" type="button" data-act="spesa-via" data-k="${x.id}" aria-label="Togli: ${esc(Spese.ridati(x, nomeDi, io()))}">Togli</button>` : `<button class="lnk" type="button" data-act="spesa" data-k="${x.id}" aria-label="Modifica la spesa: ${esc(x.t || 'Spesa')}">Modifica</button>`}</span></li>`;
};
// Quanto si è speso a testa, accanto alla stima del viaggio o a quanto si vuole spendere (ls 'tetto', in euro). Solo se si sa chi sono: la mia parte è la mia
const inTondo = c => Spese.altri(Math.round(c / 100), '€'), tetto = () => ls('tetto') || T.costo?.testa || 0;
function bilancioHTML(mia) {
  const mio = ls('tetto'), t = tetto(), ph = phase(), n = DAYS.filter(d => d.d > today()).length, { resta, alGiorno } = Spese.bilancio(mia, t * 100, n), cambia = (x, piu = '') => `<button class="lnk" type="button" data-act="tetto"${piu}>${x}</button>`;
  if (!t) return `<p>${cambia('Scrivi quanto vuoi spendere')}</p>`;
  const che = mio ? `Volevi spendere al massimo ${inTondo(t * 100)}` : `La stima del viaggio è circa ${inTondo(t * 100)} a testa, senza il volo`, oltre = mio ? 'Sei sopra di' : 'Hai superato la stima di circa';
  const ora = ph === 'post' ? `Hai speso ${inTondo(Math.abs(resta))} ${resta < 0 ? 'in più' : 'in meno'}.` : resta < 0 ? `${oltre} ${inTondo(-resta)}.` : `Restano ${mio ? '' : 'circa '}${inTondo(resta)}${alGiorno ? `: ${n === 1 ? 'domani è l\'ultimo giorno' : `${inTondo(alGiorno)} al giorno per ${ph === 'pre' ? 'i' : 'gli altri'} ${n} giorni`}` : ''}.`;
  return `<div class="tetto"><progress max="100" value="${Math.min(100, Math.round(mia / t))}" aria-label="Speso ${inTondo(mia)} su ${inTondo(t * 100)}"${resta < 0 ? ' class="oltre"' : ''}></progress><p><b>${esc(ph === 'post' && !mia ? '' : ora)}</b></p><p class="small mute">${esc(che)}. Il conto torna solo se scrivi qui anche quello che hai già pagato, come i letti${DAYS.some(d => d.km || d.drive) ? ' e l\'auto' : ''}.</p>${cambia(mio ? 'Cambia quanto vuoi spendere' : 'Scegli tu quanto spendere')}</div>`;
}
function tettoSheet() {
  sheet('Quanto vuoi spendere', `<form class="parti alloggio" novalidate><label for="tt-q">Euro a testa, per tutto il viaggio</label><input id="tt-q" name="q" inputmode="decimal" autocomplete="off" maxlength="12" value="${ls('tetto') ? esc(Spese.altri(ls('tetto'), '').trim()) : ''}"${T.costo?.testa ? ` placeholder="${Spese.altri(T.costo.testa, '').trim()}"` : ''}>
  <p class="small mute">${T.costo?.testa ? 'Se lo lasci vuoto vale la stima del viaggio. ' : ''}Resta solo su questo telefono: gli altri non lo vedono.</p><button class="btn wide" type="submit">Salva</button></form>`, {
    mount: (b, chiudi) => b.querySelector('form').addEventListener('submit', e => {
      e.preventDefault(); const q = e.target.elements.q, n = Spese.numero(q.value); q.oninput = () => q.setCustomValidity('');
      if (q.value.trim() && (!n || n < 1 || n > 1e6)) { q.setCustomValidity('Scrivi un importo, per esempio 900'); return q.reportValidity(); }
      ls('tetto', q.value.trim() ? Math.round(n) : null); chiudi(); schedule();
    })
  });
}
// Chi viaggia da solo: quanto ha speso e quanto resta. Se poi si aggiunge qualcuno, le spese di prima restano sue
function speseSoloHTML(L) {
  const { tot } = Spese.conti(L);
  return `<div class="box spese"><p>${tot ? frase(`Hai speso ${Spese.soldi(tot)} in tutto.`) : '<b>Ancora nessuna spesa</b>'}</p>${bilancioHTML(tot)}<div class="row"><button class="btn" type="button" data-act="spesa">Aggiungi una spesa</button></div></div>
  ${L.length ? `<details class="road" id="spese-tutte"><summary><span><b>Tutte le spese</b><small>${L.length === 1 ? 'Per ora una sola' : `Sono ${L.length}`}. Qui si cambiano e si tolgono</small></span></summary><div class="rbody"><ul class="spesa">${L.map(spesaHTML).join('')}</ul></div></details>` : ''}
  <button class="lnk scrivi" type="button" data-act="spese-chi">Dividi le spese con qualcuno</button>`;
}
function speseHTML() {
  if (!T.creato) return '';
  const P = persone(), L = Spese.vive(spese()).sort((a, b) => b.d < a.d ? -1 : b.d > a.d ? 1 : b.id < a.id ? -1 : 1);
  if (daSolo()) return speseSoloHTML(L);
  if (P.length < 2) return `<div class="box spese"><p>Chi paga la cena, chi la benzina: scrivetelo qui, e l'app dice chi deve dare quanto a chi.</p><button class="btn sec" type="button" data-act="spese-chi">Comincia</button></div>`;
  const { tot, di } = Spese.conti(L), R = Spese.pareggia(di), n = daMandare().length, mia = di[io()]?.parte;
  return `<div class="box spese">${R.length ? `<ul class="dare">${R.map(r => `<li><span>${frase(Spese.daDare(r, nomeDi, io()))}</span><button class="lnk" type="button" data-act="spesa-pari" data-k="${r.join(' ')}" aria-label="Segna come pagato: ${esc(Spese.daDare(r, nomeDi, io()))}">Segna come pagato</button></li>`).join('')}</ul>` : `<p><b>${L.length ? 'Siete pari' : 'Ancora nessuna spesa'}</b></p>`}
  ${tot ? `<p class="small mute">${frase(`Avete speso ${Spese.soldi(tot)} in tutto.${mia ? ` La tua parte è ${Spese.soldi(mia)}.` : ''}`)}</p>` : ''}${mia ? bilancioHTML(mia) : ''}
  <div class="row"><button class="btn" type="button" data-act="spesa">Aggiungi una spesa</button><button class="btn sec" type="button" data-act="spese-manda">Manda agli altri</button></div>
  <p class="small mute">${n ? `<b>${n === 1 ? 'Una novità' : n + ' novità'} da mandare.</b> ` : ''}Ognuno scrive le sue sul suo telefono. Chi apre il messaggio le aggiunge alle proprie, e i conti diventano uguali.</p></div>
  ${L.length ? `<details class="road" id="spese-tutte"><summary><span><b>Tutte le spese</b><small>${L.length === 1 ? 'Per ora una sola' : `Sono ${L.length}`}. Qui si cambiano e si tolgono</small></span></summary><div class="rbody"><ul class="spesa">${L.map(spesaHTML).join('')}</ul></div></details>` : ''}
  ${tot ? `<details class="road" id="spese-chi"><summary><span><b>Quanto ha pagato ognuno</b><small>E quanto era la sua parte</small></span></summary><div class="rbody"><ul class="spesa">${P.map(p => `<li><div><b>${esc(p.id === io() ? 'Tu' : p.n)}</b><small>La ${p.id === io() ? 'tua' : 'sua'} parte: ${Spese.soldi(di[p.id]?.parte || 0)}</small></div><span><b>${Spese.soldi(di[p.id]?.pagato || 0)}</b></span></li>`).join('')}</ul></div></details>` : ''}
  <button class="lnk scrivi" type="button" data-act="spese-chi">Cambia le persone: ${esc(Spese.insieme(P.map(p => p.id === io() ? 'tu' : p.n)))}</button>`;
}
const speseVai = () => setTimeout(() => $('#v-info [data-s="Spese"]') && infoVai('Spese'), 60);
const chiSei = (P, id) => `<label for="${id}">Tu chi sei?</label><select id="${id}" name="io"><option value="">Scegli il tuo nome</option>${P.map(p => `<option value="${esc(p.id)}">${esc(p.n)}</option>`).join('')}</select>`;
// Un altro nome è un'altra persona (Spese.chiave): le sue spese la seguono, e gli altri telefoni la cambiano quando i conti arrivano. nomi: [[persona, nome nuovo]…], tutti insieme: due nomi si possono anche scambiare
function rinomina(nomi) {
  const M = new Map(nomi.map(([p, n]) => [p.id, Spese.chiave(n)])), dove = k => M.get(k) || k, prima = new Map(Store.all('gruppo').map(p => [p.id, p])), arrivi = new Set(M.values());
  for (const x of Spese.vive(spese())) { if (dove(x.da) === x.da && x.per.every(k => dove(k) === k)) continue; const y = { ...x, r: x.r + 1, da: dove(x.da), per: [...new Set(x.per.map(dove))] }; scriviSpesa(y.pari && y.per[0] === y.da ? { id: x.id, r: y.r, via: true } : y); }
  for (const [p, n] of nomi) { const k = M.get(p.id), c = prima.get(k); Store.put('gruppo', k, { n, r: c ? c.r + 1 : 0 }); }
  for (const [p] of nomi) if (!arrivi.has(p.id)) Store.put('gruppo', p.id, { n: p.n, r: p.r + 1, via: true });
  if (M.has(io())) ls('io', dove(io()));
}
// Chi divide le spese. poi: che cosa si stava facendo
function gruppoSheet(poi) {
  const P = persone(), nuovo = P.length < 2, quanti = Math.min(Math.max(Viaggi.mio(T.id)?.v?.persone || 2, 2), 8), righe = nuovo ? Array.from({ length: quanti }, (_, i) => P[i]) : P, sono = nuovo || P.some(p => p.id === io());
  const campo = (p, i) => `<input name="p" maxlength="${Spese.MAX.nome}" autocomplete="off" autocapitalize="words" ${p ? `data-k="${esc(p.id)}" value="${p.id === IO ? '' : esc(p.n)}"` : ''} aria-label="${sono && !i ? 'Il tuo nome' : `Nome ${i + 1}`}" placeholder="${sono && !i ? 'Il tuo nome' : 'Un altro nome'}">`;
  sheet('Chi divide le spese', `<form class="parti alloggio nomi">${sono ? '' : chiSei(P, 'gr-io')}<p class="small mute">${sono ? 'Prima il tuo nome, poi quelli di chi parte con te. ' : ''}Scriveteli uguali su tutti i telefoni: meglio se uno solo comincia e manda i conti agli altri.</p>
  <div data-nomi>${righe.map(campo).join('')}</div><button class="lnk" type="button" data-piu>Aggiungi una persona</button>
  ${nuovo ? '<p class="small mute">Ti hanno già mandato i conti? Incolla qui sopra tutto il messaggio.</p>' : ''}<p class="small mute">I nomi e le spese restano solo su questo telefono, finché non li mandi tu.</p>
  <button class="btn wide" type="submit">Salva</button></form>`, {
    mount: (b, chiudi) => {
      const f = b.querySelector('form'), box = f.querySelector('[data-nomi]'), campi = () => [...box.children];
      f.querySelector('[data-piu]').onclick = () => { if (campi().length >= Spese.MAX.persone) return toast(`Al massimo ${Spese.MAX.persone} persone`); box.insertAdjacentHTML('beforeend', campo(null, campi().length)); box.lastElementChild.focus(); };
      f.addEventListener('input', () => campi().forEach(c => c.setCustomValidity('')));
      f.addEventListener('paste', e => incollato(e, chiudi));
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const no = (c, t) => { c.setCustomValidity(t); c.reportValidity(); }, N = campi().map(c => ({ c, n: Spese.nome(c.value), p: c.dataset.k && Store.get('gruppo', c.dataset.k) })), si = N.filter(x => x.n), chiavi = si.map(x => Spese.chiave(x.n));
        if (nuovo && !N[0].n) return no(N[0].c, 'Scrivi il tuo nome');
        for (const { c, n, p } of N) if (p && !n && speseSue(p.id).length) return no(c, `${p.n} è in ${speseSue(p.id).length === 1 ? 'una spesa' : speseSue(p.id).length + ' spese'}: prima cambiale.`);
        if (sono && !N[0].n) return no(N[0].c, 'Scrivi il tuo nome');
        if (new Set(chiavi).size < 2) return no((N.find(x => !x.n) || N[1]).c, 'Servono almeno due persone');
        const doppio = si.find((x, i) => chiavi.indexOf(chiavi[i]) < i);
        if (doppio) {
          const altro = si[chiavi.indexOf(Spese.chiave(doppio.n))]; if (!doppio.p || !altro.p) return no(doppio.c, 'Questo nome c\'è già: aggiungi un\'iniziale');
          if (!await ask(`${altro.p.n} e ${doppio.p.n} diventano una persona sola, con le spese di tutti e due.`, 'Unisci')) return;
        }
        const tuo = f.elements.io?.value; chiudi();
        for (const { n, p } of N) if (p && !n) Store.put('gruppo', p.id, { n: p.n, r: p.r + 1, via: true });
        rinomina(N.filter(({ n, p }) => p && n && n !== p.n).map(({ n, p }) => [p, n]));
        for (const { n, p } of si) if (!p) { const k = Spese.chiave(n), c = Store.get('gruppo', k); if (!c || c.via) Store.put('gruppo', k, { n, r: c ? c.r + 1 : 0 }); }
        if (sono) ls('io', Spese.chiave(N[0].n)); else if (tuo) ls('io', Store.get('gruppo', tuo)?.via ? null : tuo);
        schedule(); poi ? poi() : toast('Nomi salvati su questo telefono');
      });
    }
  });
}
const pillole = (tipo, nome, L, si) => `<div class="pillole">${L.map(([v, t]) => `<label><input type="${tipo}" name="${nome}" value="${esc(v)}" ${si(v) ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`;
// Quello che si è scritto senza salvare, come per le note
let bozzaSpesa = null;
// Da soli le spese sono di «Io», finché non si scrive il nome vero per dividerle (rinomina)
const IO = Spese.chiave('Io');
function spesaSheet(k) {
  const solo = daSolo(); if (solo && !persone().length) { Store.put('gruppo', IO, { n: 'Io', r: (Store.get('gruppo', IO)?.r ?? -1) + 1 }); ls('io', IO); }
  const x = k && Store.get('spese', k), P = persone(); if (P.length < 2 && !solo) return gruppoSheet(() => spesaSheet());
  const b0 = !x && bozzaSpesa, chi = P.map(p => [p.id, p.id === io() ? 'Tu' : p.n]), v = b0 || { valuta: x ? (x.o && x.v === VAL ? 'x' : 'e') : phase() === 'during' ? 'x' : 'e', quanto: x ? Spese.altri(x.o && x.v === VAL ? x.o : x.c / 100, '').trim() : '', cosa: x?.t || '', da: x ? x.da : P[0].id, per: x ? x.per : P.map(p => p.id), d: x?.d || today() };
  // In viaggio si parte sempre dalla moneta del posto: con quella dell'ultima volta, 12.500 corone diventano 12.500 euro senza accorgersene
  const cambio = `1 € = ${String(T.valuta.cambio).replace('.', ',')} ${T.valuta.simbolo}`;
  sheet(x ? 'Modifica la spesa' : 'Nuova spesa', `<form class="parti alloggio" novalidate>${b0 ? '<p class="small mute">Avevi scritto questo senza salvarlo.</p>' : ''}
  <label for="sp-quanto">Quanto</label><div class="quanto"><input id="sp-quanto" name="quanto" inputmode="decimal" autocomplete="off" maxlength="16" placeholder="${EURO ? '42,50' : ''}" value="${esc(v.quanto)}" aria-describedby="sp-euro">${EURO ? '' : pillole('radio', 'valuta', [['x', T.valuta.simbolo], ['e', '€']], y => y === v.valuta)}</div>
  <p class="small mute" id="sp-euro" aria-live="polite"></p>
  <label for="sp-cosa">Che cosa</label><input id="sp-cosa" name="cosa" maxlength="${Spese.MAX.cosa}" autocomplete="off" placeholder="Cena" value="${esc(v.cosa)}">
  ${solo ? `<input type="hidden" name="da" value="${esc(P[0].id)}"><input type="hidden" name="per" value="${esc(P[0].id)}">` : `<fieldset><legend>Chi ha pagato</legend>${pillole('radio', 'da', chi, y => y === v.da)}</fieldset>
  <fieldset><legend>Per chi</legend>${pillole('checkbox', 'per', chi, y => v.per.includes(y))}</fieldset>`}
  <label for="sp-d">Quando</label><input id="sp-d" name="d" type="date" value="${esc(v.d)}">
  <button class="btn wide" type="submit">Salva</button>${x ? '<button class="btn ghost" type="button" data-togli>Togli la spesa</button>' : solo ? '' : '<p class="small mute">Te le hanno mandate? Incolla in «Che cosa» tutto il messaggio.</p>'}</form>`, {
    mount: (b, chiudi) => {
      const f = b.querySelector('form'), q = f.elements.quanto, leggi = () => { const F = new FormData(f); return { valuta: EURO ? 'e' : F.get('valuta'), quanto: F.get('quanto'), cosa: F.get('cosa'), da: F.get('da'), per: F.getAll('per'), d: F.get('d') }; };
      // I centesimi di euro. Se l'importo in valuta non è cambiato resta il cambio di quando è stato scritto
      const cent = F => { const n = Spese.numero(F.quanto); return n == null ? null : F.valuta === 'e' ? Math.round(n * 100) : x?.o === n && x.v === VAL ? x.c : Spese.centesimi(n, T.valuta.cambio); };
      const dice = () => {
        const F = leggi(), c = cent(F), n = F.per.length, estera = F.valuta === 'x';
        // Troppo per essere euro, o troppo poco per essere la moneta del posto: si chiede, e basta
        const strano = c && !EURO && (estera ? c < 100 : T.valuta.cambio >= 5 && n && c / n >= 30000) && `<b class="avv">Sono ${estera ? `${esc(T.valuta.simbolo)} o euro` : `euro o ${esc(T.valuta.simbolo)}`}?</b>`;
        $('#sp-euro').innerHTML = [strano, c && estera && `Circa ${Spese.soldi(c)} (${esc(cambio)}).`, c && n > 1 && `A testa ${c % n && !estera ? 'circa ' : ''}${Spese.soldi(Math.floor(c / n))}.`, estera && (c ? 'Se la banca ti ha già detto quanti euro sono, scegli € e scrivi quelli.' : `Cambio indicativo: ${esc(cambio)}.`)].filter(Boolean).join(' ');
      };
      f.addEventListener('input', () => { for (const c of f.elements) c.setCustomValidity?.(''); dice(); if (!x) { const F = leggi(); bozzaSpesa = F.quanto.trim() || F.cosa.trim() ? F : null; } }); dice();
      f.addEventListener('paste', e => incollato(e, chiudi));
      f.addEventListener('submit', e => {
        e.preventDefault();
        const F = leggi(), c = cent(F), no = (campo, t) => { campo.setCustomValidity(t); campo.reportValidity(); }, n = Spese.numero(F.quanto);
        if (!c || c > Spese.MAX.cent) return no(q, c === null || !c ? 'Scrivi un importo, per esempio 42,50' : 'È troppo: controlla l\'importo');
        if (!F.per.length) return no(f.querySelector('[name=per]'), 'Scegli almeno una persona');
        bozzaSpesa = null; chiudi(); toast('Spesa salvata su questo telefono');
        scriviSpesa({ id: x ? k : Spese.nuova(), r: x ? x.r + 1 : 0, c, ...(F.valuta === 'x' ? { o: n, v: VAL } : {}), da: F.da, per: F.per, d: F.d || today(), t: Spese.cosa(F.cosa) });
      });
      if (x) f.querySelector('[data-togli]').onclick = async () => { if (await togliSpesa(k)) chiudi(); };
    }
  });
}
const togliSpesa = async k => { const x = Store.get('spese', k); if (!await ask(daSolo() ? 'Sparisce dai conti di questo telefono.' : 'Sparisce dai conti di questo telefono, e da quelli degli altri quando glieli mandi.', 'Togli')) return false; if (!x.r && daMandare().includes(k)) Store.del('spese', k); else scriviSpesa({ id: k, r: x.r + 1, via: true }); return true; };   // mai mandata: non serve ricordarsi che c'era
// Qualcuno ha dato i soldi: tutti, o una parte
function pariSheet(da, a, c) {
  sheet('Segna come pagato', `<form class="parti alloggio" novalidate><p>${esc(da === io() ? `Hai dato i soldi ${Spese.ad(nomeDi(a))}?` : a === io() ? `${nomeDi(da)} ti ha dato i soldi?` : `${nomeDi(da)} ha dato i soldi ${Spese.ad(nomeDi(a))}?`)}</p><label for="pa-quanto">Quanto, in euro</label><input id="pa-quanto" name="quanto" inputmode="decimal" autocomplete="off" maxlength="16" value="${Spese.altri(c / 100, '').trim()}"><p class="small mute">L'app non muove soldi: lo scrive soltanto nei conti.</p><button class="btn wide" type="submit">Segna come pagato</button></form>`, {
    mount: (b, chiudi) => b.querySelector('form').addEventListener('submit', e => {
      e.preventDefault(); const q = e.target.elements.quanto, n = Spese.numero(q.value), n2 = n && Math.round(n * 100); q.oninput = () => q.setCustomValidity('');
      if (!n2 || n2 > Spese.MAX.cent) { q.setCustomValidity('Scrivi un importo, per esempio 42,50'); return q.reportValidity(); }
      chiudi(); toast('Segnato nei conti'); scriviSpesa({ ...Spese.nuovaPari(da, a, n2, k => Store.get('spese', k)), c: n2, da, per: [a], d: today(), t: '', pari: true });
    })
  });
}
// ——— mandarle: un messaggio che si legge da solo, con i conti, e un link che unisce le spese a quelle dell'altro telefono ———
function speseTesto(pezzo, i, quanti) {
  const { tot, di } = Spese.conti(spese()), R = Spese.pareggia(di);
  return [`Le spese del viaggio: ${T.titolo}`, [tot && `Abbiamo speso ${Spese.soldi(tot)} in tutto.`, ...(R.length ? R.map(r => Spese.daDare(r, nomeDi) + '.') : [tot ? 'Siamo pari.' : `Dividiamo le spese in ${persone().length}: ${Spese.insieme(persone().map(p => p.n))}.`])].filter(Boolean).join('\n'),
    `Per averle nell'app, e aggiungere le tue, apri ${quanti > 1 ? `tutti e ${quanti} i link. Questo è il numero ${i + 1}` : 'il link'}:\n${linkViaggio()}#spese=${pezzo}`].join('\n\n').replace(/\u00a0/g, ' ');
}
function mandaSpese() {
  const P = Spese.pezzi(Store.all('gruppo'), spese(), VAL);
  const va = async i => { if (!await mandaTesto(speseTesto(P[i], i, P.length), 'Il messaggio è copiato: incollalo nel gruppo')) return; const via = new Set(Spese.dalLink('#spese=' + P[i]).spese.map(x => x.id)); ls('spese-nuove', daMandare().filter(k => !via.has(k))); schedule(); };
  if (P.length === 1) return va(0);
  sheet('Manda agli altri', `<p>Le spese sono tante per un messaggio solo: mandatene ${P.length}, uno dopo l'altro.</p>${P.map((_, i) => `<p><button class="btn sec wide" type="button" data-p="${i}">Manda il messaggio ${i + 1} di ${P.length}</button></p>`).join('')}`, { mount: b => b.querySelectorAll('[data-p]').forEach(x => { x.onclick = () => va(+x.dataset.p); }) });
}
// Quelle che arrivano: si fa vedere che cosa cambia e si chiede. Si uniscono tutte insieme, se no i conti dei due telefoni sarebbero diversi
function riceviSpese(R, fine) {
  if (R.rotto) { toast('Il link delle spese non è intero: fattelo rimandare'); return fine?.(); }
  const S = Spese.novita(spese(), R.spese), G = Spese.novita(Store.all('gruppo'), R.gruppo), L = S.arrivano.filter(y => y.che), N = G.arrivano.filter(y => y.che === 'nuova'), n = k => R.gruppo.find(p => p.id === k)?.n || nomeDi(k);
  const mancano = () => { if (R.parti === 1) ls('spese-nuove', [...new Set([...daMandare().filter(k => { const a = R.spese.find(x => x.id === k), m = Store.get('spese', k); return !a || a.r < m.r; }), ...S.mancano.map(x => x.id)])]); };
  const unisci = () => { mancano(); for (const { x } of G.arrivano) Store.put('gruppo', x.id, x); for (const { x } of S.arrivano) Store.put('spese', x.id, x); };
  if (!L.length && !N.length) { unisci(); toast('Queste spese ci sono già'); return fine?.(); }
  const nota = ({ x, prima, che }) => che === 'tolta' ? 'Tolta.' : che === 'cambiata' ? (prima.c !== x.c ? `Cambiata: prima era ${Spese.soldi(prima.c)}.` : 'Cambiata.') : (y => y ? `Somiglia a «${y.t || 'Spesa'}», che hai già: se è la stessa, poi toglila.` : '')(Spese.somiglia(x, spese()));
  const riga = y => { const x = y.che === 'tolta' ? y.prima : y.x; return `<li><div><b>${esc(x.pari ? Spese.ridati(x, n, io()) : x.t || 'Spesa')}</b><small>${esc(x.pari ? fmtS(x.d) : `${fmtS(x.d)}. ${Spese.chiPaga(x, n, io(), R.gruppo.filter(p => !p.via).map(p => p.id))}`)}</small>${nota(y) ? `<small class="avv">${esc(nota(y))}</small>` : ''}</div><span><b>${Spese.soldi(x.c)}</b></span></li>`; };
  const P = [...new Map([...Store.all('gruppo'), ...G.arrivano.map(y => y.x)].map(p => [p.id, p])).values()].filter(p => !p.via), conosco = P.some(p => p.id === io());
  sheet('Spese ricevute', `<form class="parti alloggio">${R.parti > 1 ? `<p class="small mute">È il messaggio ${R.parte} di ${R.parti}: servono tutti.</p>` : ''}${L.length ? `<ul class="spesa">${L.map(riga).join('')}</ul>` : ''}${N.length ? `<p class="small mute">${L.length ? 'Nomi nuovi' : 'Chi divide le spese'}: ${esc(Spese.insieme(N.map(y => y.x.n)))}.</p>` : ''}${conosco ? '' : chiSei(P, 'sr-io')}
  ${isIOS() && !standalone() ? '<p class="small mute">Usi l\'icona sulla schermata Home? Lì le spese vanno aggiunte a parte: copia il messaggio, apri l\'icona, tocca «Aggiungi una spesa» e incollalo.</p>' : ''}<button class="btn wide" type="submit">Aggiungi ai miei conti</button><button class="btn ghost" type="button" data-no>Non ora</button></form>`, {
    fine, mount: (b, chiudi) => {
      const f = b.querySelector('form'); f.querySelector('[data-no]').onclick = chiudi;
      f.addEventListener('submit', e => {
        e.preventDefault(); const tuo = f.elements.io?.value; unisci(); if (tuo) ls('io', tuo);
        chiudi(); toast(R.parti > 1 ? `Fatto. Apri anche ${R.parti === 2 ? 'l\'altro messaggio' : 'gli altri messaggi'}` : 'Fatto: i conti sono aggiornati'); location.hash = '#info'; speseVai();
      });
    }
  });
}
// ——— I BIGLIETTI (biglietti.js): voli, auto, treni, visite. Solo su questo telefono, con la foto o il PDF da mostrare ———
const biglietti = () => T.creato ? Store.all('biglietti') : [];
const bigIcona = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v3.5a1.5 1.5 0 0 0 0 3V17H3v-3.5a1.5 1.5 0 0 0 0-3zM14 7v2M14 11v2M14 15v2"/></svg>';
const bigQuando = x => [x.d && fmtD(x.d), x.h && `alle ${x.h}`].filter(Boolean).join(', ');
// giorno: dentro il suo giorno la data non si ripete
const bigliettoHTML = (x, giorno) => `<button class="biglietto" type="button" data-act="biglietto" data-k="${esc(x.id)}">${bigIcona}<span><b>${giorno && x.h ? `${esc(x.h)} ` : ''}${esc(x.t)}</b><small>${[!giorno && esc(bigQuando(x)), x.codice && `Codice: <span class="cod">${esc(x.codice)}</span>`, x.f.length && (x.f.length === 1 ? 'Un file' : `${x.f.length} file`)].filter(Boolean).join(' · ') || 'Apri'}</small></span></button>`;
const bigliettiDi = d => Biglietti.delGiorno(biglietti(), d).map(x => bigliettoHTML(x, true)).join('');
const nuovoBiglietto = (testo, k = '') => `<button class="lnk scrivi" type="button" data-act="biglietto-nuovo" data-k="${esc(k)}">${bigIcona}${testo}</button>`;
// Sotto una cosa da prenotare, tranne i letti che hanno gli alloggi
const bigliettoTodo = (k, titolo) => { if (!T.creato || !/^(volo|auto|guida)$|^[pg]-/.test(k)) return ''; const L = Biglietti.diQuesto(biglietti(), titolo); return `<div class="gia">${L.map(x => bigliettoHTML(x)).join('')}<button class="lnk" type="button" data-act="biglietto-nuovo" data-k="${esc(k)}" aria-label="Salva il biglietto: ${esc(titolo.replace(/^Prenotare:? /, ''))}">${L.length ? 'Aggiungi un altro biglietto' : 'Già prenotato? Salva il biglietto'}</button></div>`; };
function bigliettiHTML() {
  if (!T.creato) return '';
  const L = Biglietti.ordina(biglietti()), oggi = today(), passati = phase() === 'post' ? [] : L.filter(x => x.d && x.d < oggi), ora = L.filter(x => !passati.includes(x));
  return `${L.length ? '' : '<p>Voli, auto, treni, visite: il codice, l\'ora, e la foto o il PDF da mostrare. Si aprono anche senza rete, e nel loro giorno li trovi in cima.</p>'}${ora.map(x => bigliettoHTML(x)).join('')}${nuovoBiglietto(L.length ? 'Aggiungi un altro biglietto' : 'Aggiungi un biglietto')}${passati.length ? `<details class="road" id="big-passati"><summary><span><b>Già usati</b><small>${passati.length === 1 ? 'Uno' : passati.length}</small></span></summary><div class="rbody">${passati.map(x => bigliettoHTML(x)).join('')}</div></details>` : ''}`;
}
const quantiBiglietti = () => { const n = biglietti().length; return !n ? 'Codici, foto e PDF, anche senza rete' : n === 1 ? 'Uno salvato' : `${n} salvati`; };
const pesoMax = () => Math.round(Biglietti.MAX.byte / 1e6);
// Da un file scelto ai byte da tenere: un PDF com'è, un'immagine ridisegnata. null: non è né l'uno né l'altra
async function leggiFile(f, lato = Biglietti.MAX.lato, q = .92) {
  const che = Biglietti.tipo(new Uint8Array(await f.slice(0, 12).arrayBuffer())); if (!che) return null;
  if (che === 'application/pdf') { if (f.size > Biglietti.MAX.byte) throw new Error('grande'); return { byte: await f.arrayBuffer(), tipo: che }; }
  const c = await riduci(f, lato), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);   // un codice QR su fondo trasparente in JPEG diventa tutto nero
  const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', q)); return b && { byte: await b.arrayBuffer(), tipo: 'image/jpeg' };
}
// k: il biglietto da cambiare. voce: la chiave della cosa da prenotare da cui si parte
function bigliettoForm(k, voce) {
  const x = k && Store.get('biglietti', k), todo = !x && voce && T.todo.find(y => y[0] === voce), g = todo ? Math.ceil(serveGiorno(voce)) : -1, d0 = x ? x.d : g >= 0 ? DAYS[Math.min(g, DAYS.length - 1)].d : voce ? T.start : phase() === 'during' ? today() : '', per = x ? x.per : todo ? todo[1] : '';
  const nome = x?.t || (todo ? voce === 'volo' ? 'Volo' : voce === 'auto' ? 'Auto a noleggio' : todo[1].replace(/^Prenotare(:| la guida:)? ?/, '').replace(/^./, c => c.toUpperCase()) : '');
  const date = [...new Set([...(T.via?.date || []), ...DAYS.map(d => d.d), d0].filter(Boolean))].sort(), tenuti = [...(x?.f || [])], nuovi = [], via = [];
  sheet(x ? 'Modifica il biglietto' : 'Nuovo biglietto', `<form class="parti alloggio big" novalidate><label for="bg-t">Che cosa</label><input id="bg-t" name="t" maxlength="${Biglietti.MAX.t}" required autocomplete="off" placeholder="Volo di andata" value="${esc(nome)}">
  <div class="due"><div><label for="bg-d">Giorno</label><select id="bg-d" name="d"><option value="">Nessuno</option>${date.map(d => `<option value="${d}"${d === d0 ? ' selected' : ''}>${esc(fmtD(d))}</option>`).join('')}</select></div><div><label for="bg-h">Ora</label><input id="bg-h" name="h" type="time" value="${esc(x?.h || '')}"></div></div>
  <label for="bg-c">Codice della prenotazione</label><input id="bg-c" name="codice" maxlength="${Biglietti.MAX.codice}" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(x?.codice || '')}">
  <label for="bg-n">Nota</label><textarea id="bg-n" name="nota" rows="2" maxlength="${Biglietti.MAX.nota}" placeholder="Posti 14A e 14B, bagaglio in stiva">${esc(x?.nota || '')}</textarea>
  <ul class="spesa" data-file></ul><p><label class="btn sec mettifile">Aggiungi una foto o un PDF<input type="file" accept="image/*,application/pdf" multiple></label></p>
  <p class="small mute">Resta solo su questo telefono, finché non lo mandi tu, e si apre anche senza rete. Chi ha in mano il telefono sbloccato lo vede. Tieni anche l'originale: il browser può cancellare quello che salva.</p>
  <p class="small avv" role="alert" data-no></p><button class="btn wide" type="submit">Salva</button>${x ? '<button class="btn ghost" type="button" data-togli>Togli da questo telefono</button>' : ''}</form>`, {
    mount: (b, chiudi) => {
      const f = b.querySelector('form'), ul = f.querySelector('[data-file]'), no = t => { f.querySelector('[data-no]').textContent = t; }, ok = f.querySelector('[type=submit]'), scegli = f.querySelector('[type=file]');
      const mostra = () => { ul.innerHTML = [...tenuti, ...nuovi].map(y => `<li><div><b>${esc(y.n)}</b><small>${y.tipo === 'application/pdf' ? 'PDF' : 'Foto'}</small></div><span><button class="lnk" type="button" data-via="${esc(y.id)}" aria-label="Togli il file ${esc(y.n)}">Togli</button></span></li>`).join(''); ul.hidden = !ul.children.length; }; mostra();
      ul.onclick = e => { const id = e.target.closest('[data-via]')?.dataset.via; if (!id) return; for (const L of [tenuti, nuovi]) { const i = L.findIndex(y => y.id === id); if (i >= 0) { if (L === tenuti) via.push(id); L.splice(i, 1); } } mostra(); scegli.focus(); };
      scegli.onchange = async () => {
        no(''); const S = [...scegli.files]; scegli.value = ''; ok.disabled = true;
        for (const s of S) {
          if (tenuti.length + nuovi.length >= Biglietti.MAX.file) { no(`Al massimo ${Biglietti.MAX.file} file per biglietto.`); break; }
          try { const y = await leggiFile(s); if (!y) { no(`«${s.name}» non è una foto o un PDF.`); continue; } nuovi.push({ id: Biglietti.nuovo(), n: Alloggi.riga(s.name, 80) || 'File', ...y }); } catch (e) { no(e?.message === 'grande' ? `«${s.name}» è troppo grande: al massimo ${pesoMax()} MB.` : `Non riesco a leggere «${s.name}». Prova con uno screenshot.`); }
        }
        ok.disabled = false; if (f.isConnected) mostra();
      };
      f.addEventListener('submit', async e => {
        e.preventDefault(); const n = Biglietti.pulito({ ...Object.fromEntries(new FormData(f)), per, f: [...tenuti, ...nuovi] }); if (!n.t) { f.elements.t.value = ''; return f.reportValidity(); }
        ok.disabled = true;
        try { for (const y of nuovi) await Biglietti.metti(T.id, y.id, y.byte, y.tipo); } catch (err) { console.warn(err); for (const y of nuovi) Biglietti.togli(T.id, y.id); ok.disabled = false; return no('Non riesco a salvare il file: lo spazio è pieno o la navigazione è privata. Toglilo, e il resto si salva.'); }
        if (nuovi.length) navigator.storage?.persist?.().catch(() => {});   // si chiede al browser di non buttarli via da solo
        for (const id of via) Biglietti.togli(T.id, id);
        chiudi(); toast('Biglietto salvato su questo telefono'); if (todo) { const s = ls('todo') || {}; s[voce] = true; ls('todo', s); }
        Store.put('biglietti', x ? k : Biglietti.nuovo(), n);
      });
      if (x) f.querySelector('[data-togli]').onclick = async () => {
        if (!await ask(`«${x.t}» sparisce da questo telefono, con i suoi file. La prenotazione resta.`, 'Togli')) return;
        for (const y of x.f) Biglietti.togli(T.id, y.id); const altri = biglietti().filter(y => y.id !== k && y.per === x.per).length, voce = x.per && !altri && T.todo.find(y => Alloggi.riga(y[1], Biglietti.MAX.per) === x.per); if (voce) { const s = ls('todo') || {}; s[voce[0]] = false; ls('todo', s); }
        chiudi(); Store.del('biglietti', k);
      };
    }
  });
}
// Il giorno in cui serve una cosa da prenotare, per scriverlo già nel modulo. -1: non si sa
const serveGiorno = k => k === 'auto' ? Math.max(0, DAYS.findIndex(d => d.drive || d.km)) : /^p-/.test(k) ? parseInt(k.slice(2)) : /^g-/.test(k) ? DAYS.findIndex(d => d.stops.some(s => s.id === k.slice(2))) : -1;
// Da mostrare al banco: il codice grande, le foto intere, e lo schermo resta acceso finché il foglio è aperto
function bigliettoSheet(k) {
  const x = Store.get('biglietti', k); if (!x) return; const U = []; let sveglia, chiuso = false;
  sheet(x.t, `<div class="bigvedi">${bigQuando(x) ? `<p>${esc(bigQuando(x).replace(/^./, c => c.toUpperCase()))}</p>` : ''}${x.codice ? `<p><small class="mute">Codice</small><b class="codone cod">${esc(x.codice)}</b></p>` : ''}${x.nota ? `<p class="acapo">${esc(x.nota)}</p>` : ''}<div data-file>${x.f.length ? '<p class="mute">Apro i file…</p>' : ''}</div>
  <div class="row"><button class="btn sec" type="button" data-manda${x.f.length ? ' disabled' : ''}>Manda</button><button class="btn ghost" type="button" data-cambia>Modifica</button></div><p class="small mute">Con il codice a volte si può cambiare o disdire tutto: mandalo solo a chi parte con te.</p></div>`, {
    fine: () => { chiuso = true; U.forEach(u => URL.revokeObjectURL(u)); sveglia?.release?.().catch(() => {}); },
    mount: async (b, chiudi) => {
      b.querySelector('[data-cambia]').onclick = () => { chiudi(); bigliettoForm(k); };
      // «Manda» aspetta che i file siano letti tutti: prima partirebbe un biglietto senza, e nessuno lo direbbe
      const pronti = [], manda = b.querySelector('[data-manda]');
      manda.onclick = async () => {
        const t = Biglietti.testo(x, T.titolo, x.d ? fmtD(x.d) : ''), files = pronti.map(y => new File([y.b], y.n.replace(/\.(heic|heif|png|webp|jpe?g|gif|avif)$/i, '') + (y.b.type === 'application/pdf' && !/\.pdf$/i.test(y.n) ? '.pdf' : y.b.type === 'image/jpeg' ? '.jpg' : ''), { type: y.b.type }));
        if (files.length && navigator.canShare?.({ files })) try { await navigator.share({ files, text: t }); const n = x.f.length - files.length; if (n) toast(n === 1 ? 'Un file non è più su questo telefono, e nel messaggio non c\'è' : `${n} file non sono più su questo telefono, e nel messaggio non ci sono`); return; } catch (e) { if (e.name === 'AbortError') return; }
        if (await mandaTesto(t, x.f.length ? 'Il testo è copiato, senza i file' : 'Il messaggio è copiato: incollalo nel gruppo') && x.f.length && navigator.share) toast('Nel messaggio c\'è solo il testo, senza i file');
      };
      navigator.wakeLock?.request('screen').then(s => { if (chiuso) s.release(); else sveglia = s; }).catch(() => {});
      const H = []; for (const y of x.f) { const blob = await Biglietti.prendi(T.id, y.id); if (!blob) { H.push(`<p class="small avv">«${esc(y.n)}» non è più su questo telefono: aggiungilo di nuovo con «Modifica».</p>`); continue; } const u = URL.createObjectURL(blob); U.push(u); pronti.push({ b: blob, n: y.n });
        H.push(blob.type === 'application/pdf' ? `<p class="row"><a class="btn" href="${u}" target="_blank" rel="noopener">Apri ${esc(y.n)}</a><a class="lnk" href="${u}" download="${esc(/\.pdf$/i.test(y.n) ? y.n : y.n + '.pdf')}">Scarica</a></p>` : `<a href="${u}" target="_blank" rel="noopener" aria-label="Apri grande: ${esc(y.n)}"><img src="${u}" alt="${esc(y.n)}"></a>`); }
      if (chiuso) return U.forEach(u => URL.revokeObjectURL(u)); b.querySelector('[data-file]').innerHTML = H.join(''); manda.disabled = false;
    }
  });
}
// ——— IL DIARIO (diario.js): una pagina per ogni giorno, con le proprie foto. Solo su questo telefono. Dal primo giorno del viaggio in poi ———
const diario = () => T.creato ? Store.all('diario').filter(Diario.piena) : [], pagineDiario = () => Diario.pagine(DAYS, diario(), today());
const giornoDiario = g => (g.i == null ? '' : `Giorno ${g.i + 1}, `) + fmtD(g.d), vistiDi = i => i == null ? [] : passport().seen.filter(s => s.i === i).map(s => s.n);
function diarioConto() {
  if (!T.creato || phase() === 'pre') return ''; const n = diario().length, oggi = phase() === 'during';
  return conto('#programma', 'Il tuo diario', oggi ? Store.get('diario', today()) ? 'La pagina di oggi è scritta: la puoi cambiare' : 'Due righe su com\'è andata oggi, e le tue foto' : n ? `${n === 1 ? 'Una pagina scritta' : n + ' pagine scritte'}. Puoi farne un libretto da tenere o da mandare` : 'Due righe e le tue foto per ogni giorno: diventano un libretto da tenere o da mandare', 'diario');
}
function diarioSheet() {
  const U = new Map(); let chiuso = false;   // le foto già lette, per non rileggerle a ogni ridisegno
  sheet('Il tuo diario', '<div data-pagine></div>', {
    fine: () => { chiuso = true; U.forEach(u => u && URL.revokeObjectURL(u)); },
    mount: b => {
      const box = b.querySelector('[data-pagine]');
      const mostra = async () => {
        const P = pagineDiario(), L = phase() === 'during' ? [...P].reverse() : P, scritte = P.filter(g => g.x).length;   // in viaggio oggi sta in cima. Dopo si legge dal primo giorno
        box.innerHTML = `${scritte ? '' : '<p>Due righe su com\'è andata, e le tue foto: una pagina per ogni giorno.</p>'}${scritte ? '<p><button class="btn" type="button" data-libretto>Fanne un libretto</button></p>' : ''}
        ${L.map(g => { const v = vistiDi(g.i), F = g.x?.f || []; return `<section class="pagdiario" data-d="${g.d}"><small>${esc(giornoDiario(g))}</small><h4>${esc(g.t)}</h4>${F.length ? `<div class="fotine">${F.map((y, j) => `<a data-f="${esc(y.id)}" target="_blank" rel="noopener" aria-label="Apri grande la foto ${j + 1}"></a>`).join('')}</div>` : ''}${g.x?.testo ? `<p class="acapo">${esc(g.x.testo)}</p>` : ''}${v.length ? `<p class="small mute">${v.length > 1 ? 'Luoghi visti' : 'Luogo visto'}: ${esc(v.join(', '))}</p>` : ''}<button class="${g.x ? 'lnk' : 'btn sec'}" type="button" data-scrivi="${g.d}" aria-label="${g.x ? 'Modifica la' : 'Scrivi la'} pagina: ${esc(giornoDiario(g))}">${g.x ? 'Modifica' : 'Scrivi'}</button></section>`; }).join('')}
        <p class="small mute">Il diario resta solo su questo telefono, finché non mandi tu il libretto. Le foto sono copie più piccole: tieni gli originali, perché il browser può cancellare quello che salva.</p>`;
        for (const a of box.querySelectorAll('[data-f]')) {
          const id = a.dataset.f; if (!U.has(id)) { const t = await Biglietti.prendi(T.id, id); if (chiuso) return; U.set(id, t && URL.createObjectURL(t)); }
          const u = U.get(id); if (u) { a.href = u; a.innerHTML = `<img src="${u}" alt="">`; } else { const s = document.createElement('span'); s.className = 'small mute'; s.textContent = 'Questa foto non è più su questo telefono'; a.replaceWith(s); }
        }
      };
      box.onclick = e => { const d = e.target.closest('[data-scrivi]')?.dataset.scrivi; if (d) diarioForm(d, () => { mostra(); box.querySelector(`[data-scrivi="${d}"]`)?.focus({ preventScroll: true }); }); else if (e.target.closest('[data-libretto]')) librettoSheet(); };
      mostra();
    }
  });
}
// Le foto di una pagina chiusa senza salvare, come le parole in bozze: restano finché l'app resta aperta
const bozzeFoto = {};
// d: la data della pagina. poi: si chiama quando è cambiata
function diarioForm(d, poi) {
  const x = Store.get('diario', d), i = DAYS.findIndex(g => g.d === d), titolo = i < 0 ? x?.t || '' : DAYS[i].t, chi = 'diario-' + d, b0 = bozze[chi], f0 = bozzeFoto[d], tenute = f0?.tenute || [...(x?.f || [])], nuove = f0?.nuove || [], via = f0?.via || [], U = new Map(), appunti = i < 0 ? [] : noteDi(i).map(n => n.testo); let chiuso = false, fatto = false;
  sheet(fmtD(d).replace(/^./, c => c.toUpperCase()), `<form class="parti alloggio diarioform" novalidate><label for="di-t">Com'è andata?</label><textarea id="di-t" name="testo" rows="7" maxlength="${Diario.MAX.testo}">${esc(b0 ?? x?.testo ?? '')}</textarea>
  ${b0 != null || f0 ? '<p class="small mute">Qui c\'è ancora quello che non avevi salvato.</p>' : ''}${appunti.length ? `<p><button class="lnk" type="button" data-appunti>${appunti.length === 1 ? 'Aggiungi la tua nota' : 'Aggiungi le tue note'} di questo giorno</button></p>` : ''}
  <div class="fotine" data-foto></div><p><label class="btn sec mettifile">Aggiungi le tue foto<input type="file" accept="image/*" multiple></label></p>
  <p class="small avv" role="alert" data-no></p><button class="btn wide" type="submit">Salva</button>${x ? '<button class="btn ghost" type="button" data-togli>Togli questa pagina</button>' : ''}</form>`, {
    fine: () => {
      chiuso = true; U.forEach(u => URL.revokeObjectURL(u)); if (fatto) return;
      if (nuove.length || via.length) bozzeFoto[d] = { tenute, nuove, via }; else delete bozzeFoto[d];
      if (bozzeFoto[d] || bozze[chi]) toast('Non hai salvato: riapri questa pagina e ritrovi tutto');
    },
    mount: (b, chiudi) => {
      for (const y of nuove) U.set(y.id, URL.createObjectURL(new Blob([y.byte], { type: 'image/jpeg' })));
      const f = b.querySelector('form'), c = f.elements.testo, box = f.querySelector('[data-foto]'), no = t => { f.querySelector('[data-no]').textContent = t; }, ok = f.querySelector('[type=submit]'), scegli = f.querySelector('[type=file]');
      const bozza = () => { if (c.value.trim() && c.value !== x?.testo) bozze[chi] = c.value; else delete bozze[chi]; }; c.oninput = bozza;
      const mostra = () => { const L = [...tenute, ...nuove]; box.hidden = !L.length; box.innerHTML = L.map((y, j) => `<span>${U.has(y.id) ? `<img src="${U.get(y.id)}" alt="Foto ${j + 1}">` : ''}<button type="button" data-via="${esc(y.id)}" aria-label="Togli la foto ${j + 1}">×</button></span>`).join(''); };
      mostra(); (async () => { for (const y of tenute.slice()) { const t = await Biglietti.prendi(T.id, y.id); if (chiuso) return; if (t) U.set(y.id, URL.createObjectURL(t)); } if (tenute.length) mostra(); })();
      box.onclick = e => { const id = e.target.closest('[data-via]')?.dataset.via; if (!id) return; for (const L of [tenute, nuove]) { const j = L.findIndex(y => y.id === id); if (j >= 0) { if (L === tenute) via.push(id); L.splice(j, 1); } } mostra(); scegli.focus(); };
      const ap = f.querySelector('[data-appunti]'); if (ap) ap.onclick = () => { c.value = [c.value.trim(), ...appunti].filter(Boolean).join('\n').slice(0, Diario.MAX.testo); bozza(); ap.parentElement.remove(); c.focus(); };
      scegli.onchange = async () => {
        no(''); const S = [...scegli.files]; scegli.value = ''; ok.disabled = true;
        for (const s of S) {   // una alla volta: quelle dei telefoni nuovi sono grandi
          if (tenute.length + nuove.length >= Diario.MAX.foto) { no(`Al massimo ${Diario.MAX.foto} foto per giorno.`); break; }
          try { const y = await leggiFile(s, Diario.MAX.lato, .85); if (chiuso) return; if (y?.tipo !== 'image/jpeg') { no(`«${s.name}» non è una foto.`); continue; } const id = Diario.nuova(); nuove.push({ id, byte: y.byte }); U.set(id, URL.createObjectURL(new Blob([y.byte], { type: y.tipo }))); mostra(); } catch (e) { no(`Non riesco a leggere «${s.name}». Prova con un'altra foto.`); }
        }
        ok.disabled = false;
      };
      f.addEventListener('submit', async e => {
        e.preventDefault(); const testo = Diario.pulito(c.value), F = [...tenute, ...nuove].map(({ id }) => ({ id })); if (!testo && !F.length) { no(x ? 'Per togliere la pagina usa «Togli questa pagina».' : 'Scrivi qualcosa o aggiungi una foto.'); return c.focus(); }
        ok.disabled = true;
        try { for (const y of nuove) await Biglietti.metti(T.id, y.id, y.byte, 'image/jpeg'); } catch (err) { console.warn(err); for (const y of nuove) Biglietti.togli(T.id, y.id); ok.disabled = false; return no('Non riesco a salvare le foto: lo spazio è pieno o la navigazione è privata. Toglile, e il testo si salva.'); }
        if (nuove.length) navigator.storage?.persist?.().catch(() => {}); for (const id of via) Biglietti.togli(T.id, id);
        delete bozze[chi]; delete bozzeFoto[d]; fatto = true; Store.put('diario', d, { testo, t: titolo, f: F }); chiudi(); toast('Pagina salvata su questo telefono'); poi?.();
      });
      if (x) f.querySelector('[data-togli]').onclick = async () => { if (!await ask('La pagina sparisce da questo telefono, con le sue foto. Gli originali restano tra le tue foto.', 'Togli')) return; for (const y of x.f) Biglietti.togli(T.id, y.id); delete bozze[chi]; delete bozzeFoto[d]; fatto = true; Store.del('diario', d); chiudi(); poi?.(); };
    }
  });
}
function librettoSheet() {
  sheet('Il libretto del diario', '<p>Una copertina con la mappa, poi le pagine che hai scritto, con le tue foto e i luoghi visti. Chi lo riceve legge tutto: controlla che cosa c\'è scritto prima di mandarlo.</p><div id="pdf-b" role="status"><p class="mute">Preparo il libretto…</p></div>', {
    mount: async b => {
      const box = b.querySelector('#pdf-b');
      try {
        if (!window.jspdf) await script('vendor/jspdf-4.2.1/jspdf.umd.min.js'); if (!window.creaDiario) await script('pdf.js');
        let via = 0; const pagine = []; for (const g of pagineDiario().filter(g => g.x)) { const foto = []; for (const y of g.x.f) { const t = await Biglietti.prendi(T.id, y.id); if (t) foto.push(t); else via++; } pagine.push({ sopra: giornoDiario(g), t: g.t, testo: g.x.testo, visti: vistiDi(g.i), foto }); }
        const { blob, mancano } = await creaDiario({ T, date: dateCorte(), pagine, mapSVG: w => mapSVG(null, 'hero', w) }), no = via + mancano, segni = pagine.some(p => nonInPDF(p.testo));
        pdfPronto(box, blob, nomeFile('pdf').replace(/\.pdf$/, '-diario.pdf'));
        if (no || segni) box.insertAdjacentHTML('beforeend', `<p class="small avv">${[no && (no === 1 ? 'Una foto non è più su questo telefono, e nel libretto non c\'è.' : `${no} foto non sono più su questo telefono, e nel libretto non ci sono.`), segni && 'Le faccine che hai scritto nel libretto non si vedono.'].filter(Boolean).join(' ')}</p>`);
      } catch (e) { console.warn(e); box.innerHTML = '<p class="avv">Non riesco a preparare il libretto. La prima volta serve la connessione: controllala e riprova.</p>'; }
    }
  });
}
// ——— LA VALIGIA (valigia.js): quelle consigliate per il viaggio, le proprie, e quelle per tutti con scritto chi le porta ———
const daPortare = () => T.creato ? Store.all('valigia') : [], inSieme = () => Viaggi.mio(T.id)?.v?.persone !== 1 || Valigia.comuni(daPortare()).length > 0;
// Il nome di chi usa questo telefono, se l'ha già detto qui o nelle spese
const ioNome = () => io() !== IO && Store.get('gruppo', io())?.n || ls('valigia-io') || '', portoIo = x => Valigia.stesso(x.chi, ioNome());
// Si spunta quello che va nella propria valigia: non quello che porta un altro
const daSpuntare = () => { const L = daPortare(); return [...T.valigia.map(x => x[0]), ...Valigia.mie(L).map(x => x.id), ...Valigia.comuni(L).filter(portoIo).map(x => x.id)]; };
const valigiaQuante = () => { const s = ls('bag') || {}, L = daSpuntare(), f = L.filter(k => s[k]).length; return !L.length ? 'Che cosa portare, e chi lo porta' : f === L.length ? 'Tutto pronto' : f ? `${f} ${f === 1 ? 'pronta' : 'pronte'} su ${L.length}` : L.length === 1 ? 'Una cosa da portare' : `${L.length} cose da portare`; };
const forse = (L, tutti) => L.length ? `<div class="pillole forse" role="group" aria-label="Da aggiungere con un tocco">${L.slice(0, 4).map(t => `<button type="button" data-act="cosa-su" data-k="${esc(t)}"${tutti ? ' data-tutti="1"' : ''} aria-label="Aggiungi: ${esc(t)}">+ ${esc(t)}</button>`).join('')}</div>` : '';
function valigiaHTML() {
  const L = daPortare(), s = ls('bag') || {}, mie = Valigia.nomi(Valigia.mie(L)), tutti = Valigia.nomi(Valigia.comuni(L)), nomi = [...T.valigia.map(x => x[1]), ...Valigia.vive(L).map(x => x.t)], auto = DAYS.some(d => d.km || d.drive);
  const cambia = x => `<button class="lnk" type="button" data-act="cosa" data-k="${esc(x.id)}" aria-label="Modifica: ${esc(x.t)}">Modifica</button>`, spunta = (x, sotto = '') => `<input type="checkbox" data-lista="bag" data-k="${esc(x.id)}" id="bag-${esc(x.id)}" ${s[x.id] ? 'checked' : ''}><label for="bag-${esc(x.id)}"><b>${esc(x.t)}</b>${sotto}</label>`;
  const elenco = T.valigia.length ? listaTodo('bag', T.valigia) : ''; if (!T.creato) return elenco;
  const aggiungi = (t, tutti) => `<button class="lnk scrivi" type="button" data-act="cosa"${tutti ? ' data-tutti="1"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>${t}</button>`;
  return `${elenco}<h3 class="gruppo">Le tue cose</h3>${mie.length ? `<ul class="todo cose">${mie.map(x => `<li class="${s[x.id] ? 'done' : ''}">${spunta(x)}${cambia(x)}</li>`).join('')}</ul>` : ''}${forse(Valigia.spesso(nomi, { auto }))}${aggiungi('Aggiungi una cosa')}
  ${inSieme() ? `<h3 class="gruppo">Una per tutti</h3><p class="small mute">Il phon, i cerotti, la caffettiera: ne basta uno. Scrivete chi ci pensa.</p>${tutti.length ? `<ul class="todo cose">${tutti.map(x => { const io = portoIo(x); return `<li class="${io && s[x.id] ? 'done' : ''}">${io ? spunta(x, '<small>Ci pensi tu</small>') : `<div class="chi"><b>${esc(x.t)}</b><small>${x.chi ? `Ci pensa ${esc(x.chi)}` : 'Ancora nessuno'}</small></div>`}${x.chi ? '' : `<button class="lnk" type="button" data-act="cosa-io" data-k="${esc(x.id)}" aria-label="Ci penso io: ${esc(x.t)}">Ci penso io</button>`}${cambia(x)}</li>`; }).join('')}</ul>` : ''}${forse(Valigia.spesso(nomi, { tutti: true }), true)}${aggiungi('Aggiungi una cosa per tutti', true)}
  ${L.some(x => x.tutti) ? `<button class="btn sec" type="button" data-act="cose-manda">Manda agli altri</button><p class="small mute">${ls('valigia-nuove') ? '<b>C\'è qualcosa da mandare.</b> ' : ''}Chi apre il messaggio ritrova qui le cose per tutti. Le tue restano tue.</p>` : ''}` : ''}`;
}
const scriviCosa = x => { if (x.tutti) ls('valigia-nuove', 1); Store.put('valigia', x.id, x); };
// Un tocco su un suggerimento. tutti: una cosa per tutti, ancora senza nome
const cosaSu = (t, tutti) => { const n = Valigia.nuova(t, tutti, '', Store.get('valigia', Valigia.chiave(t))); scriviCosa(n); toast(`Aggiunto all'elenco: ${n.t}`); };
// Senza sapere chi sono non si può scrivere chi la porta: si chiede il nome, una volta
function cosaIo(k) { const x = Store.get('valigia', k); if (!x) return; if (!ioNome()) return cosaSheet(k, true); scriviCosa({ ...x, r: x.r + 1, chi: ioNome() }); }
// k: la cosa da cambiare. tutti: si parte da «per tutti»
function cosaSheet(k, tutti) {
  const x = k && Store.get('valigia', k), per = x ? !!x.tutti : !!tutti, noti = [...new Map([ioNome(), ...persone().filter(p => p.id !== IO).map(p => p.n), ...Valigia.comuni(daPortare()).map(y => y.chi)].filter(Boolean).map(n => [n.toLowerCase(), n])).values()].slice(0, 8);
  sheet(x ? 'Modifica' : per ? 'Una cosa per tutti' : 'Una cosa da portare', `<form class="parti alloggio" novalidate><label for="vl-t">Che cosa</label><input id="vl-t" name="t" maxlength="${Valigia.MAX.cosa}" required autocomplete="off" autocapitalize="sentences" value="${esc(x?.t || '')}">
  ${inSieme() && !x?.tutti ? `<fieldset><legend>Per chi</legend>${pillole('radio', 'per', [['io', 'Solo per me'], ['tutti', 'Una per tutti']], v => v === (per ? 'tutti' : 'io'))}</fieldset>` : ''}
  <div data-chi${per ? '' : ' hidden'}><label for="vl-chi">Chi ci pensa</label><input id="vl-chi" name="chi" maxlength="${Valigia.MAX.chi}" autocomplete="off" autocapitalize="words" placeholder="Ancora nessuno" value="${esc(x?.chi || '')}">${noti.length ? `<div class="pillole nomi">${noti.map(n => `<button type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
  ${ioNome() ? '' : '<ul class="todo"><li><input type="checkbox" name="sonoio" id="vl-io"><label for="vl-io">Sono io: d\'ora in poi il mio nome è questo</label></li></ul>'}</div>
  ${x ? '' : '<p class="small mute">Te l\'hanno mandata? Incolla qui sopra tutto il messaggio.</p>'}
  <button class="btn wide" type="submit">Salva</button>${x ? '<button class="btn ghost" type="button" data-togli>Togli</button>' : ''}</form>`, {
    mount: (b, chiudi) => {
      const f = b.querySelector('form'), E = f.elements, perTutti = () => x?.tutti || E.per && new FormData(f).get('per') === 'tutti';
      f.addEventListener('input', () => { E.t.setCustomValidity(''); E.chi.setCustomValidity(''); f.querySelector('[data-chi]').hidden = !perTutti(); });
      b.querySelectorAll('[data-n]').forEach(y => { y.onclick = () => { E.chi.value = y.dataset.n; }; });
      f.addEventListener('paste', e => incollato(e, chiudi));
      f.addEventListener('submit', e => {
        e.preventDefault();
        const no = (c, t) => { c.setCustomValidity(t); c.reportValidity(); }, t = Valigia.cosa(E.t.value), id = Valigia.chiave(t), c = Store.get('valigia', id), chi = Valigia.chi(E.chi.value), si = perTutti(); if (!t) return no(E.t, 'Scrivi che cosa');
        if (c && !c.via && c.id !== x?.id) return no(E.t, 'C\'è già nell\'elenco');
        if (si && E.sonoio?.checked) { if (!chi) return no(E.chi, 'Scrivi il tuo nome'); ls('valigia-io', chi); }
        chiudi(); toast('Salvato su questo telefono');
        // Un altro nome è un'altra cosa: quella di prima va via, anche dai telefoni degli altri
        if (x && x.id !== id) { const s = ls('bag') || {}; if (s[x.id]) { s[id] = true; delete s[x.id]; ls('bag', s); } x.tutti ? scriviCosa(Valigia.tolta(x)) : Store.del('valigia', x.id); }
        scriviCosa(Valigia.nuova(t, si, chi, c));
      });
      if (x) f.querySelector('[data-togli]').onclick = () => { chiudi(); x.tutti ? scriviCosa(Valigia.tolta(x)) : Store.del('valigia', k); toast(`Tolto dall'elenco: ${x.t}`); };
    }
  });
}
const coseTesto = () => [`Che cosa portare per tutti: ${T.titolo}`, Valigia.righe(daPortare()).join('\n') || 'Per ora niente.', `Per averlo nell'app, e dire che cosa porti tu, apri il link:\n${linkViaggio()}#valigia=${Valigia.nelLink(daPortare())}`].join('\n\n');
// Quelle che arrivano: si fa vedere che cosa cambia e si chiede
function riceviCose(L, fine) {
  const N = Valigia.novita(daPortare(), L), V = N.filter(y => y.che); if (!L.length || !V.length) { if (L.length) for (const { x } of N) Store.put('valigia', x.id, x); toast(L.length ? 'Queste cose ci sono già' : 'Il link non è intero: fattelo rimandare'); return fine?.(); }
  const porta = x => x.chi ? `Ci pensa ${x.chi}` : 'Ancora nessuno';
  sheet('Cose da portare, per tutti', `<form class="parti alloggio"><ul class="todo cose">${V.map(({ x, prima, che }) => `<li><div class="chi"><b>${esc(x.t)}</b><small>${esc(che === 'tolta' ? 'Non serve più' : porta(x))}</small>${che === 'cambiata' ? `<small class="avv">Prima: ${esc(porta(prima).replace(/^./, c => c.toLowerCase()))}</small>` : ''}</div></li>`).join('')}</ul>
  ${isIOS() && !standalone() ? '<p class="small mute">Usi l\'icona sulla schermata Home? Lì vanno aggiunte a parte: copia il messaggio, apri l\'icona, tocca «Aggiungi una cosa» e incollalo.</p>' : ''}<button class="btn wide" type="submit">Aggiungi al mio elenco</button><button class="btn ghost" type="button" data-no>Non ora</button></form>`, {
    fine, mount: (b, chiudi) => {
      const f = b.querySelector('form'); f.querySelector('[data-no]').onclick = chiudi;
      f.addEventListener('submit', e => { e.preventDefault(); for (const { x } of N) Store.put('valigia', x.id, x); chiudi(); toast('Fatto: l\'elenco è aggiornato'); location.hash = '#info'; setTimeout(() => infoVai('Valigia'), 60); });
    }
  });
}
// Il messaggio intero incollato in un modulo, degli alloggi, delle note, delle spese o della valigia: si riconosce dal link
function incollato(e, chiudi) {
  const s = e.clipboardData?.getData('text') || '', A = Alloggi.dalLink(s), N = Note.dalLink(s), S = Spese.dalLink(s), V = Valigia.dalLink(s); if (!A && !N && !S && !V) return;
  e.preventDefault(); chiudi(); A ? riceviAlloggi(A) : N ? riceviNote(N) : S ? riceviSpese(S) : riceviCose(V);
}
// ——— CON I BAMBINI: le frasi del catalogo che parlano di loro. Chi li ha chiesti fra le proposte, o lo dice in Info, le ritrova anche nel giorno giusto. La scelta resta su questo telefono ———
const conBambini = () => ls('bambini') === true;
const diLoro = L => Abbina.diBambini(L.map(x => ({ id: x.id, n: x.n, avv: x.avv, altro: [x.p, x.info] })));
const bambiniDi = i => { if (!conBambini()) return ''; const { attenti, bene } = diLoro(DAYS[i].stops), L = [...attenti, ...bene]; return L.length ? `<div class="appunto perloro"><p class="small mute">Con i bambini</p>${L.map(([n, t]) => `<p><b>${esc(n)}:</b> ${esc(t)}</p>`).join('')}</div>` : ''; };
function bambiniHTML() {
  const S = DAYS.flatMap((d, i) => d.stops.map(x => ({ ...x, giorno: i }))), { attenti, bene } = diLoro(S), n = attenti.length + bene.length, si = conBambini(); if (!n && !si) return '';
  const lista = (L, c) => L.length ? `<ul class="${c}">${L.map(([nome, t, k]) => `<li><b>${esc(nome)}:</b> ${esc(t)} <a class="giornoloro" href="#programma" data-act="open-day" data-i="${S[k].giorno}">Giorno ${S[k].giorno + 1}</a></li>`).join('')}</ul>` : '';
  return `${lista(attenti, 'attenti')}${lista(bene, 'si')}<p class="small mute">${n ? 'Degli altri luoghi' : 'Dei luoghi di questo viaggio'} non abbiamo controllato se vanno bene per i bambini, né i limiti d'età: guardate i siti ufficiali prima di prenotare.</p>
  <button class="solo" type="button" role="switch" aria-checked="${si}" data-act="bambini"><span><b>Viaggiamo con bambini</b><small>${n ? 'Lo ricordiamo anche nel giorno giusto. ' : ''}Resta su questo telefono</small></span><i aria-hidden="true"></i></button>`;
}
// sotto: il giorno aperto sotto la sua riga, che dice già data, titolo e notte e resta in alto mentre si scorre. Nella mappa quella riga non c'è, e il titolo si vede qui
function dayHTML(d, i, sotto) {
  const l = luce(d), corto = d.base && d.km && (d.rit || d.drive), facts = d.sap || [], fi = (factIdx[i] || 0) % Math.max(1, facts.length), conNote = noteDi(i).length;
  const li = (x, j) => {
    const st = !!stamp(i, j), stampable = !SPOSTA.includes(x.c);
    // Nella fila dei pulsanti, senza una riga in più: la data. Le pagine sono a un tocco
    const letto = x.fonte ? `<button class="letto" type="button" data-act="fonte" data-i="${i}" data-j="${j}">Letto ${esc(x.fonte.quando)}</button>` : '';
    // La corsa di ritorno con le stesse parole dell'andata: si leggono una volta. Avvisi e prezzi restano
    const gia = x.p?.length > 120 && d.stops.findIndex(s => s.p === x.p), detto = gia !== false && gia >= 0 && gia < j ? `<details class="checosa"><summary>Come all'andata${d.stops[gia].h ? ', alle ' + esc(d.stops[gia].h) : ''}</summary><p>${esc(x.p)}</p></details>` : `<p>${esc(x.p)}</p>`;
    return `<li class="${x.opt ? 'opt' : ''}${st ? ' seen' : ''}">${x.foto && SC.some(s => s.k === x.foto) ? `<a class="sthumb" href="#scopri" data-act="scopri-go" data-k="${x.foto}" aria-label="Foto di ${esc(x.n)}"><img src="${imgURL(x.foto, true)}" alt="" loading="lazy"></a>` : ''}${x.h ? `<div class="t">${esc(x.h)}</div>` : ''}<span class="n">${esc(x.n)}</span>${x.opt ? ' <span class="tag opt">facoltativa</span>' : ''}${x.liv === 'visited' || !x.fonte ? livTag(x) : ''}${detto}
    ${x.info ? `<p class="small mute">${esc(x.info)}</p>` : ''}${x.avv ? `<p class="small avv"><b>Attenzione:</b> ${esc(x.avv)}</p>` : ''}${consiglio(x.tip)}
    ${x.trek ? trekHTML(x.trek) : ''}
    ${x.mezzi ? `<p class="small"><b>${esc(x.mezzi[0])}</b> ${esc(x.mezzi[1])}</p>` : ''}
    ${x.cerca && d.d >= today() ? voloHTML(x.cerca) : ''}
    ${x.s && x.why ? `<p class="verif"><b>Da verificare:</b> ${esc(x.why)}</p>` : ''}
    ${x.opt ? optBox(x.opt) : ''}<div class="row acts"><a class="nav" href="${gnav(dove(x), d)}" target="_blank" rel="noopener">Naviga →</a>${stampable && (st || phase() !== 'pre') ? `<button class="stampbtn" type="button" data-act="stamp" data-i="${i}" data-j="${j}" aria-pressed="${st}">${st ? '<span class="ink">✓</span> Visto' : 'Segna come visto'}</button>` : ''}${cambiatoHTML(x, i, j)}${letto}</div></li>`;
  };
  return `<div class="day" id="day-${i}"><div class="dayin"><h3${sotto ? ' class="sr"' : ''}>Giorno ${i + 1} · ${esc(d.t)}</h3><p class="sub">${sotto ? `Giorno ${i + 1}, ` : ''}${fmtD(d.d)}${d.base && !sotto ? ` · si dorme ${prepA(d.base)} <b>` + esc(d.base) + '</b>' : ''}</p>
  <div class="facts${!corto && d.km && (d.rit || d.drive) ? ' f4' : ''}">${d.rit || d.drive ? `<div><small>${d.rit ? 'Partenza' : 'Guida'}</small><b>${esc(d.rit ? d.rit.h : d.drive)}</b></div>` : ''}${d.km ? `<div><small>In auto</small><b>${kmFmt(d.km)} km</b></div>` : ''}${luceBox(corto ? l.box.slice(0, 1) : l.box)}</div>
  ${luceFrase(l)}
  ${d.rit && d.rit.dove ? `<p class="small mute prep">${esc(d.rit.dove)}.</p>` : ''}
  ${festaHTML(d)}${d.orologio ? `<p class="small"><b>Orologio:</b> ${esc(d.orologio)}</p>` : ''}
  ${d.lungo ? `<p class="small avv"><b>Giornata lunga:</b> ${esc(d.lungo)}</p>` : ''}
  ${meteoSlot(i)}
  ${d.strada === false ? '' : `<a class="btn sec wide route" href="${routeURL(i)}" target="_blank" rel="noopener">Percorso in Google Maps</a>`}
  ${ascoltaGiorno(i)}${bigliettiDi(d.d)}${bambiniDi(i)}${conNote ? noteHTML(i) : ''}
  <ol class="stops">${d.stops.map(li).join('')}
  ${d.base ? `<li class="base"><span class="n">Notte ${prepA(d.base)} ${esc(d.base)}</span><p>${l.alba}${corto && l.box[1]?.[0] === 'Luce' && l.box[0][0] === 'Tramonto' ? `, ${esc(l.box[1][1])} di luce` : ''}</p>${d.letto ? lettoHTML(d.letto, i) : ''}</li>` : ''}</ol>
  ${d.b ? `<div class="planb"><b>Piano B.</b> ${esc(d.b)}</div>` : ''}${conNote ? '' : scriviNota(i)}
  ${facts.length ? `<div class="fact"><span class="hand">Lo sapevi?</span><p>${esc(facts[fi])}</p>${facts.length > 1 ? `<button type="button" data-act="fact" data-i="${i}">Un'altra curiosità →</button>` : ''}</div>` : ''}</div></div>`;
}

// ——— OGGI: durante il viaggio è la prima cosa che si vede ———
// Una tappa è passata se è segnata come vista, se quella dopo è già cominciata, o se il suo tempo è finito (mezz'ora di margine se la durata non si sa, e per l'ultima: dopo non c'è una prossima da segnare). Dopo l'ultima passata viene quella di adesso, o la prossima
function aChePunto(i, ora, M = minuti(i), no = []) {
  const S = DAYS[i].stops, u = S.findLastIndex((s, j) => !no.includes(j)), finita = (s, j) => stamp(i, j) || M[j] != null && ora >= M[j] + (s.dur || 2) * 60 + (s.dur && j < u ? 0 : 30), iniziata = j => M[j] != null && ora >= M[j];
  let a = 0; S.forEach((s, j) => { if (no.includes(j)) return; if (finita(s, j)) a = j + 1; else if (iniziata(j)) a = j; });
  while (no.includes(a)) a++;
  return a;
}
// ——— «CHIEDI AL VIAGGIO» (domande.js: si legge al primo tocco, e c'è anche senza rete) ———
// Risponde con le righe che il viaggio ha già. La domanda sta nella memoria della pagina finché la pagina è aperta: non si salva e non parte
const domandaHTML = () => `<button class="alviaggio" type="button" data-act="domanda"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><span><b>Chiedi al viaggio</b><small>${phase() !== 'during' ? '«Che documenti servono?»' : dayIdx(today()) < DAYS.length - 1 ? '«Che cosa facciamo domani?»' : '«Che cosa facciamo oggi?»'}</small></span></button>`;
const ESEMPI = { during: ['Dove dormiamo stanotte?', 'Che cosa facciamo domani?', 'Dove si parcheggia?', 'Quanto si cammina oggi?', 'A che ora tramonta il sole?', 'Si paga con la carta?', 'L\'acqua del rubinetto si beve?', 'Come si dice grazie?', 'Che cosa si fa se piove?'],
  altro: ['Quali documenti servono?', 'Che cosa metto in valigia?', 'Che tempo fa?', 'Servono vaccini?', 'Come si paga?', 'Che prese elettriche ci sono?', 'Quanto costa il viaggio?', 'Quanto si guida?', 'Che differenza di orario c\'è?'] };
let domanda = '';
async function domandaSheet() {
  if (!window.Domande) try { await script('domande.js'); } catch (e) { console.error(e); toast('Non riesco ad aprirlo: riprova quando c\'è rete'); return; }
  const ph = phase(), i = ph === 'during' ? dayIdx(today()) : null, a = i == null ? null : Math.min(aChePunto(i, oraDi(i)), DAYS[i].stops.length - 1);
  const ctx = { giorno: i, tappa: a, casa: k => sosta(k)?.x, sole: k => { const d = DAYS[k], s = sun(d.d, ...diGiorno(d), d.tz); return { testo: luce(d).frase, ...(s.h && s.h < 24 ? { alba: s.rise, tramonto: s.set } : {}) }; } };
  const chiedi = q => Domande.chiedi(T, q, ctx);
  const vai = r => r.vai.v === 'sos' ? '<button class="btn sec" type="button" data-act="sos">Apri SOS</button>' : r.vai.v === 'info' ? `<a class="btn sec" href="#info" data-act="info-apri" data-k="${esc(r.vai.s)}">Vedi in Info</a>` : r.vai.i != null ? `<a class="btn sec" href="#programma" data-act="open-day" data-i="${r.vai.i}"${r.vai.j != null ? ` data-j="${r.vai.j}"` : ''}>Vedi il giorno ${r.vai.i + 1}</a>` : '<a class="btn sec" href="#programma" data-act="programma-apri">Vedi in Programma</a>';
  // Un numero da chiamare è un pulsante, come in SOS
  const chiama = L => L.map(([n, w]) => `<p class="av-tel"><a class="btn sec" href="${telHref(n)}">${esc(n)}</a>${w ? `<span>${esc(w)}</span>` : ''}</p>`).join('');
  const scheda = r0 => { const r = r0.tel ? { ...r0, righe: r0.righe.filter(x => !r0.tel.some(([n]) => x === n || x.startsWith(n + ': '))) } : r0; return `<div class="av-risp"><h4>${esc(r.titolo)}</h4>${r.sotto ? `<p class="small mute">${esc(r.sotto)}</p>` : ''}${r.righe.length > 1 ? `<ul>${r.righe.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : r.righe.length ? `<p>${esc(r.righe[0])}</p>` : ''}${r.tel ? chiama(r.tel) : ''}<div class="row">${vai(r)}${r.ll && ph === 'during' ? `<a class="btn sec" href="${gnav(r.ll, DAYS[r.vai.i])}" target="_blank" rel="noopener" aria-label="Naviga verso ${esc(r.titolo)}">Naviga</a>` : ''}</div></div>`; };
  const fuori = c => c ? `<p><a class="btn sec wide" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.che} vicino a ${c.vicino}${T.paese ? ', ' + T.paese : ''}`)}" target="_blank" rel="noopener">Cerca ${esc(c.un + c.che)} vicino a ${esc(c.vicino)}</a></p><p class="small mute">Si apre Google Maps.</p>` : '';
  // «Siamo stanchi», «abbiamo perso il treno»: oggi il programma si può rifare, ed è la risposta che serve
  const rifai = q => { const x = i == null ? '' : Domande.fare(q); return x === 'ritardo' && siRifa(i) ? `<div class="av-risp"><h4>Rifate il programma di oggi</h4><p>Dite dove siete: vedete che cosa ci sta ancora e che cosa saltare.</p><div class="row"><button class="btn sec" type="button" data-act="ritardo" data-i="${i}">Siamo in ritardo</button></div></div>`
    : x === 'pioggia' && siRifa(i) ? `<div class="av-risp"><h4>Saltate quello che è all'aperto</h4><p>Dite dove siete e togliete una tappa: vedete le ore nuove per il resto.</p><div class="row"><button class="btn sec" type="button" data-act="ritardo" data-i="${i}">Cambia la giornata</button></div></div>`
    : x === 'tempo' && siAvanza(i) ? `<div class="av-risp"><h4>Avete tempo in più</h4><p>Dite dove siete: vedete che cosa si può aggiungere oggi.</p><div class="row"><button class="btn sec" type="button" data-act="tempo" data-i="${i}">Abbiamo tempo</button></div></div>` : ''; };
  const risposta = q => { const r = chiedi(q), oggi = r.guaio || r.sa && Domande.fare(q) === 'pioggia' ? '' : rifai(q); if (oggi) return oggi + (r.risposte.length && !r.fuori ? `${r.sa ? '' : '<div class="box"><b>Forse serve anche questo</b></div>'}${r.risposte.map(scheda).join('')}` : '');
    return r.sa || r.guaio ? r.risposte.map(scheda).join('') + fuori(r.cerca)
      : `<div class="box">${!r.risposte.length || r.fuori ? `<b>${r.manca.length ? `Nel viaggio non si parla di «${esc(r.manca.slice(0, 2).join('» e «'))}»` : 'Il viaggio non lo dice'}</b><p class="small">${r.risposte.length ? 'Le righe più vicine sono queste.' : 'Prova con altre parole, o con il nome del posto.'}</p>` : r.tutto ? `<b>${esc(r.tutto)}: tutto quello che c'è nel viaggio</b><p class="small">Se la risposta non c'è, prova con altre parole.</p>` : '<b>Forse è questo</b><p class="small">Non siamo sicuri che risponda alla tua domanda.</p>'}</div>${fuori(r.cerca)}${r.risposte.map(scheda).join('')}${chiediHTML(q)}`; };
  sheet('Chiedi al viaggio', `<form class="parti av-form" role="search"><label for="do-q">Che cosa vuoi sapere?</label><div class="quanto"><input id="do-q" name="q" type="text" enterkeyhint="search" autocomplete="off" maxlength="200" placeholder="${T.guida?.length ? 'Dove si parcheggia?' : 'A che ora si parte?'}"><button class="btn" type="submit">Cerca</button></div></form>
  <div class="av-esito" aria-live="polite"></div><div class="av-esempi"></div><p class="small mute">Risponde con quello che c'è scritto nel viaggio, anche senza rete. La domanda resta su questo telefono.</p>`, {
    mount: (b, chiudi) => {
      const f = b.querySelector('form'), q = f.elements.q, R = b.querySelector('.av-esito'), E = b.querySelector('.av-esempi');
      const cerca = t => { domanda = t.trim(); q.value = domanda; if (!domanda) { R.innerHTML = ''; return; } R.innerHTML = risposta(domanda); window.Chiedi?.riempi(); const P = b.closest('.pn'); if (P) P.scrollTop = 0; };
      f.onsubmit = e => { e.preventDefault(); q.blur(); cerca(q.value); };
      // Chi va al giorno o in Info lascia il foglio: la domanda resta, e riaprendo la si ritrova
      R.addEventListener('click', e => { if (e.target.closest('[data-act]')) chiudi(); });
      E.addEventListener('click', e => { const x = e.target.closest('[data-q]'); if (x) cerca(x.dataset.q); });
      if (domanda) cerca(domanda);
      // Solo gli esempi a cui questo viaggio sa rispondere
      setTimeout(() => { if (!E.isConnected) return; const L = ESEMPI[ph === 'during' ? ph : 'altro'].filter(x => chiedi(x).sa).slice(0, 5); if (L.length) E.innerHTML = `<p class="small mute" id="do-es">Per esempio</p><div class="chips wrap" role="group" aria-labelledby="do-es">${L.map(x => `<button type="button" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div>`; }, 30);
    }
  });
}
const infoVai = k => { const h = $(`#v-info [data-s="${k}"]`) || $('#v-info h2'); if (!h) return; const d = h.closest('details'); if (d) d.open = true; h.scrollIntoView({ behavior: morbido(), block: 'start' }); vaiA(h); };
// ——— SIAMO IN RITARDO (ritardo.js) ———
// Le ore rifatte valgono solo oggi, su questo telefono, e finché il programma di oggi è quello. o: i minuti delle tappe che restano, no: quelle saltate
const firma = i => [DAYS[i].d, ...DAYS[i].stops.map(s => [s.id || s.n, s.h].join('@'))].join('|');
const rifatta = i => { const x = ls('ritardo'); return x?.f === firma(i) && x.o && Array.isArray(x.no) ? x : null; };
// Una copia salvata prima di questa versione non ha i passi: il pulsante torna alla prima apertura con la rete. Il giorno 1, senza niente dopo l'arrivo, non serve
const siRifa = i => !!DAYS[i].passi && DAYS[i].stops.some((s, j) => (i || j) && !stamp(i, j));
// Per l'orologio la giornata può essere finita proprio perché si è in ritardo: il pulsante resta, più piccolo
const rifaiHTML = (i, finite) => `<button class="btn ${finite ? 'ghost' : 'sec'} wide rifai" type="button" data-act="ritardo" data-i="${i}">Siamo in ritardo</button>`;
// Dove si è adesso, e i posti fra cui scegliere: lo chiedono «Siamo in ritardo» e «Abbiamo tempo». fuori: le tappe già viste e le facoltative scartate
function doveSiamo(i) {
  const d = DAYS[i], S = d.stops, M = minuti(i), R = rifatta(i), ora0 = oraDi(i), a = aChePunto(i, ora0, R ? M.map((m, j) => R.o[j] ?? m) : M, R?.no), ieri = DAYS[i - 1], u = S.length - 1;
  // Dove si è, di solito: all'ultima segnata come vista, o a quella cominciata, se no a quella prima. Sull'ultimo volo non si può essere
  const cominciata = a <= u && (R?.o[a] ?? M[a]) != null && ora0 >= (R?.o[a] ?? M[a]); const segnata = S.findLastIndex((s, j) => stamp(i, j)); let da = Math.min(segnata >= 0 ? segnata : cominciata ? a : a - 1, S[u]?.c === 'volo' && i ? u - 1 : u); if (!i) da = Math.max(da, 0);
  const letto = i ? ieri.base : d.base, qui = (s, j) => s.c === 'volo' ? 'In aeroporto' : s.c === 'passaggio' ? `Arrivati: ${s.n}` : s.n;
  const casa_ = letto ? [[-1, `In albergo, ${prepA(letto)} ${letto}`]] : i ? [[-1, 'Appena arrivati']] : [], posti = [...(i ? casa_ : []), ...S.map((s, j) => [j, qui(s, j)]).filter(([j]) => !(j === u && S[u].c === 'volo' && (i || u))), ...(i ? [] : casa_)];
  return { M, R, ora0, da, posti, fuori: S.map((s, j) => j).filter(j => S[j].opt && scelta(S[j].opt.id) === 'no' || stamp(i, j)) };
}
// Il modulo dei due fogli, e l'ora che c'è scritta. Un'ora molto prima di adesso è quella dopo mezzanotte
const daDove = (posti, da) => `<form class="parti ritardo"><label for="ri-da">Dove siete?</label><select id="ri-da" name="da">${posti.map(([j, n]) => `<option value="${j}"${j === da ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>
  <label for="ri-ora" id="ri-lora"></label><div class="quanto"><input id="ri-ora" name="ora" type="time" required><div class="pillole piu"><button type="button" data-piu="0">Adesso</button><button type="button" data-piu="30">+30 min</button><button type="button" data-piu="60">+1 ora</button></div></div><p class="small mute">Se siete già in strada, mettete l'ora in cui siete partiti.</p></form>
  <div class="esito" aria-live="polite"></div>`;
const oraScritta = (f, ora0) => { const m = inMin(f.elements.ora.value); return m == null ? null : m < ora0 - 720 ? m + 1440 : m; };
function ritardoSheet(i) {
  const d = DAYS[i], S = d.stops, P = d.passi, { M, ora0, da: qui, posti, fuori } = doveSiamo(i), tieni = [], salta = []; let r, da = qui, foto = FIGURE[i];
  sheet('Siamo in ritardo', daDove(posti, da), {
    mount: (b, chiudi) => {
      const f = b.querySelector('form'), esito = b.querySelector('.esito'), adesso = () => Math.ceil(oraDi(i) / 5) * 5, metti = m => { f.elements.ora.value = Ritardo.ora(m); fai(); };
      const quando = () => oraScritta(f, ora0);
      const riga = q => { const s = S[q.j];
        if (s.c === 'volo') return `<li><div class="che"><span><time>${Ritardo.ora(q.h)}</time><b>In aeroporto</b></span>${s.h ? `<small class="orari">Il volo è alle ${esc(s.h)}.</small>` : '<small class="orari">Nel programma manca l\'ora del volo: contate voi quando dovete esserci.</small>'}</div></li>`;
        const dice = q.si ? Ritardo.nota(q) : q.perche ? Ritardo.perche(q, S, P) : '';
        return `<li class="${q.si ? '' : 'tolta'}"><div class="che"><span>${q.si ? `<time>${Ritardo.ora(q.h)}</time>` : ''}<b>${esc(s.n)}</b></span>${dice ? `<small class="orari">${esc(dice)}</small>` : ''}</div>${q.v && (q.si || q.puo) ? `<button class="btn sec" type="button" data-${q.si ? 'via' : 'tieni'}="${q.j}" aria-label="${q.si ? 'Salta' : 'Tieni'} ${esc(s.n)}">${q.si ? 'Salta' : 'Tieni'}</button>` : ''}</li>`; };
      const fai = () => {
        da = +f.elements.da.value; b.querySelector('#ri-lora').textContent = !i && !da ? 'A che ora uscite dall\'aeroporto?' : 'A che ora ripartite?'; const t = quando(); if (t == null) return;
        r = Ritardo.piano({ P, S, M, da, t, tieni, salta, fuori: fuori.filter(j => j > da), foto }); const { titolo, sotto } = Ritardo.detto(r, S), casa = sosta(i), L = r.persa ? [] : r.righe.filter(q => q.perche?.c !== 'fuori' && !q.gita);
        const s = r.persa && S[r.persa.j], corsa = s?.c === 'passaggio', tardi = r.letto && r.fine > Math.max(P.sera, (r.W.fine || 0) + 30);
        esito.innerHTML = `<div class="box${r.persa ? ' guaio' : ''}"><b>${esc(titolo)}</b>${sotto ? `<p class="small">${esc(sotto)}</p>` : ''}</div>
        ${corsa ? `${s.avv ? `<p class="small"><b>Attenzione:</b> ${esc(s.avv)}</p>` : ''}<p><a class="btn wide" href="${corsaMaps(s)}" target="_blank" rel="noopener">Cerca la prossima corsa</a></p>` : s ? `<p><a class="btn wide" href="${gnav(dove(s), d)}" target="_blank" rel="noopener">Naviga</a></p>` : ''}
        ${L.length || r.letto ? `<ol class="adesso">${L.map(riga).join('')}${r.letto && !(da < 0 && r.fermi && !L.some(q => q.si)) ? `<li><div class="che"><span><time>${Ritardo.ora(r.fine)}</time><b>${prepA(d.base).replace('a', 'A')} ${esc(d.base)} per la notte</b></span>${tardi ? `<small class="orari">${casa?.x ? `Avvisate ${esc(casa.x.nome)}` : 'Avvisate l\'alloggio'}: la sera possono chiudere.</small>` : ''}${r.alBuio ? '<small class="orari">L\'ultimo pezzo di strada si fa al buio.</small>' : ''}</div></li>` : ''}</ol>` : ''}
        ${r.cambia ? '<button class="btn wide" type="button" data-usa>Segui queste ore</button>' : ''}${r.persa ? '' : '<p class="small mute">È una stima prudente: conta la strada e le visite, non le soste per mangiare. Le ore nuove restano su questo telefono, e domani si torna al programma.</p>'}`;
      };
      f.onsubmit = e => e.preventDefault(); f.elements.da.onchange = f.elements.ora.onchange = () => { tieni.length = salta.length = 0; fai(); };
      b.addEventListener('click', e => {
        const x = e.target.closest('button'); if (!x) return; const { piu, via, tieni: t } = x.dataset;
        if (piu != null) return metti(adesso() + +piu);
        // Chi ha cambiato idea: l'ultima scelta vince. Il tasto che si è toccato non c'è più: ci si ferma sull'esito
        if (via != null || t != null) { const j = +(via ?? t), [L, Z] = via != null ? [salta, tieni] : [tieni, salta]; if (Z.includes(j)) Z.splice(Z.indexOf(j), 1); L.push(j); fai(); vaiA(esito.querySelector('.box')); return; }
        if ('usa' in x.dataset) { ls('ritardo', { f: firma(i), alle: Ritardo.ora(quando() ?? oraDi(i)), da, o: Object.fromEntries(r.righe.filter(q => q.si && S[q.j].c !== 'volo').map(q => [q.j, q.h])), no: r.righe.filter(q => !q.si).map(q => q.j) }); chiudi(); resta(renderProg); toast(rifatta(i) ? 'Fatto: Oggi segue le ore nuove' : 'Il telefono non riesce a salvarle'); $('.adesso')?.scrollIntoView({ behavior: morbido(), block: 'center' }); }
      });
      metti(adesso()); vaiA(b.parentNode.querySelector('.hd h3'));   // non sull'ora: sul telefono si aprirebbe l'orologio
    }
  });
}
// ——— ABBIAMO TEMPO (tempo.js) ———
// Il contrario: la giornata è andata svelta. Fino a tre luoghi vicini che nel viaggio non ci sono. Propone soltanto: non cambia il programma e non salva niente
function piuTempo(i, da, t) {
  const { M, R, fuori } = doveSiamo(i); return Tempo.proposte({ P: DAYS[i].passi, M: R ? M.map((m, j) => R.o[j] ?? m) : M, da, t, fuori: [...fuori, ...(R?.no || [])].filter(j => j > da) });
}
// Il pulsante c'è solo se porta a qualcosa: da dove si è adesso, o da una tappa di oggi all'ora in cui finisce. Restituisce quel posto: [numero, nome]
const siAvanza = i => { const P = DAYS[i].passi; if (!P?.v?.length) return null; const { M, da, posti } = doveSiamo(i), ora = oraDi(i), N = Ritardo.scritte(P, M).N; return posti.find(([j]) => j >= da && piuTempo(i, j, j === da ? ora : Math.max(ora, N[j] == null ? 0 : N[j] + P.s[j].d)).posti.length); };
const avanzaHTML = i => siAvanza(i) ? `<button class="btn ghost wide avanza" type="button" data-act="tempo" data-i="${i}">Abbiamo tempo</button>` : '';
function tempoSheet(i) {
  const d = DAYS[i], { ora0, da, posti } = doveSiamo(i);
  sheet('Abbiamo tempo', daDove(posti, da), {
    mount: b => {
      const f = b.querySelector('form'), esito = b.querySelector('.esito'), metti = m => { f.elements.ora.value = Ritardo.ora(m); fai(); };
      const riga = x => { const { q } = x; return `<li><h4>${esc(q.n)}</h4><p>${Tempo.righe(x, d.passi).map(esc).join(' ')}</p><p class="small">${esc(q.p)}</p>${q.i ? `<p class="small mute">${esc(q.i)}</p>` : ''}${q.a ? `<p class="small"><b>Attenzione:</b> ${esc(q.a)}</p>` : ''}<a class="btn sec" href="${gnav(q.ll, { piedi: !x.auto })}" target="_blank" rel="noopener" aria-label="Naviga verso ${esc(q.n)}">Naviga</a></li>`; };
      const fai = () => {
        b.querySelector('#ri-lora').textContent = 'A che ora ripartite?'; const t = oraScritta(f, ora0); if (t == null) return;
        const r = piuTempo(i, +f.elements.da.value, t), { titolo, sotto } = Tempo.detto(r, d.stops), poi = r.motivo === 'niente' && siAvanza(i);
        esito.innerHTML = `<div class="box"><b>${esc(titolo)}</b>${sotto ? `<p class="small">${esc(sotto)}</p>` : ''}${poi && poi[0] > +f.elements.da.value ? `<p class="small">Più tardi sì: scegliete qui sopra «${esc(poi[1])}» e l'ora in cui ripartite.</p>` : ''}</div>${r.posti.length ? `<ol class="vicini">${r.posti.map(riga).join('')}</ol><p class="small mute">${esc(Tempo.nota(r))}</p>` : ''}`;
      };
      f.onsubmit = e => e.preventDefault(); f.elements.da.onchange = f.elements.ora.onchange = fai;
      f.addEventListener('click', e => { const x = e.target.closest('[data-piu]'); if (x) metti(Math.ceil(oraDi(i) / 5) * 5 + +x.dataset.piu); });
      metti(Math.ceil(ora0 / 5) * 5); vaiA(b.parentNode.querySelector('.hd h3'));
    }
  });
}
// La mattina dopo, chi ha preso il treno di notte è ancora a bordo: finché non arriva, e per due ore di possibile ritardo, si dice qui
function aBordoHTML(i) {
  const j = i ? DAYS[i - 1].stops.findIndex(s => s.notte && s.h && s.dur) : -1, s = DAYS[i - 1]?.stops[j], arrivo = s && minuti(i - 1)[j] + Math.round(s.dur * 60) - 1440;
  if (!s || arrivo <= 0 || oraDi(i) > arrivo + 120) return '';
  const alle = [arrivo / 60 | 0, arrivo % 60].map(n => String(n).padStart(2, '0')).join(':'), dove = DAYS[i].base;
  return `<div class="stanotte" id="bordo"><span><small>Siete ancora in viaggio?</small><b>${esc(s.n)}</b><small>È partito ieri alle ${esc(s.h)}.${dove ? ` Se è in orario siete ${prepA(dove)} ${esc(dove)} verso le ${alle}.` : ''}</small><small>${esc(s.notte)}</small>${s.avv ? `<small><strong>Attenzione:</strong> ${esc(s.avv)}</small>` : ''}</span></div>`;
}
// La strada del viaggio sulla foto: si riempie un giorno dopo l'altro, fino al letto di stanotte. Chi dorme sempre nello stesso posto non ce l'ha
function stradaFatta(i) {
  const L = DAYS.reduce((L, d, j) => { const u = L[L.length - 1]; if (d.base && u?.base === d.base) u.n++; else if (d.base && d.ll) L.push({ base: d.base, ll: d.ll, n: 1, da: j }); return L; }, []);
  return new Set(L.map(l => l.base)).size < 2 ? '' : `<div class="traccia via-fatta">${Cartina.strada(L, 128, 86, L.filter(l => l.da <= i).length - 1)}</div>`;
}
function oggiHTML(i) {
  const d = DAYS[i], ora = oraDi(i), R = rifatta(i), M = minuti(i).map((m, j) => R?.o[j] ?? m), no = R?.no || [], a = aChePunto(i, ora, M, no), finite = a >= d.stops.length, dopo = DAYS[i + 1], pic = SC.find(x => d.stops.some(s => s.foto === x.k)) || SC.find(x => x.k === T.copertina) || SC[0], primo = dopo?.stops[0], casa = sosta(i), conNote = noteDi(i).length;
  // Per un volo contano anche l'ora in cui muoversi e quella in cui si è fuori dall'aeroporto; per la tappa di adesso orari e biglietti
  // Per la corsa di adesso serve tutto: quale, da dove parte, e che cosa fare se si perde
  const dice = t => t ? `<small class="orari">${t}</small>` : '', nota = s => !s ? '' : (s.c === 'passaggio' ? dice(esc(s.p)) + dice(s.avv && `<strong>Attenzione:</strong> ${esc(s.avv)}`) : '') + dice(esc((s.info || '').replace(/ ?Nessun prezzo nelle fonti lette\./, ''))), volo = s => s?.c === 'volo';
  // La riga di adesso ha il testo sotto, largo quanto la scheda: accanto a «Naviga» diventava una colonna stretta e lunga. Di una corsa viene prima quanto dura e quanto costa, poi a che cosa stare attenti
  const sotto = s => s.c === 'passaggio' ? dice(esc(s.info)) + dice(s.avv && `<strong>Attenzione:</strong> ${esc(s.avv)}`) + dice(esc(s.p)) : nota(s);
  const riga = (s, j) => { const st = !!stamp(i, j), adesso = j === a && M[j] != null && ora >= M[j];
    if (no.includes(j) && !st) return `<li class="tolta"><a class="che" href="#programma" data-act="open-day" data-i="${i}" data-j="${j}"><span><b>${esc(s.n)}</b></span><small class="orari">Oggi la saltate</small></a></li>`;
    return `<li class="${j < a ? 'via' : j === a ? 'ora' : ''}"><a class="che" href="#programma" data-act="open-day" data-i="${i}" data-j="${j}">${j === a ? `<small class="tag">${adesso ? 'Adesso' : 'Prossima tappa' + (M[j] >= 1440 && ora < 1440 ? ', dopo mezzanotte' : '')}</small>` : ''}<span>${R?.o[j] != null || s.h ? `<time>${R?.o[j] != null ? Ritardo.ora(R.o[j]) : esc(s.h)}</time>` : ''}<b>${esc(s.n)}${st ? ' <span class="ink" aria-label="vista">✓</span>' : ''}</b></span>${j > a && volo(s) ? nota(s) : ''}${j >= a && s.tip ? '<small class="dritta">Un consiglio di Daniele</small>' : ''}</a><a class="btn sec" href="${gnav(dove(s), d)}" target="_blank" rel="noopener" aria-label="Naviga verso ${esc(s.n)}">Naviga</a>${j === a && sotto(s) ? `<div class="dice">${sotto(s)}</div>` : ''}</li>`; };
  // La sera, a tappe finite, quello che serve è domani: viene prima delle note e delle spese
  const domani = dopo && (finite || ora >= 17 * 60) ? `<div class="domani"><a href="#programma" data-act="open-day" data-i="${i + 1}"><small>Domani</small><b>${esc(dopo.t)}</b><span>${[primo && `${primo.h ? `alle ${esc(primo.h)}, ` : ''}${esc(primo.n)}`, dopo.drive && `guida ${esc(dopo.drive)}`].filter(Boolean).join(' · ')}</span>${volo(primo) ? nota(primo) : ''}</a>${bigliettiDi(dopo.d)}${bambiniDi(i + 1)}${noteDi(i + 1).map(x => `<div class="appunto"><p>${esc(x.testo)}</p></div>`).join('')}${meteoSlot(i + 1)}${pianoB(i + 1, 'Il piano B per domani')}</div>` : '', annota = `${conNote ? '' : scriviNota(i)}${nuovaSpesaHTML()}`;
  return `<div class="vcover oggi">${pic ? `<img src="${imgURL(pic.k)}" alt="${esc(pic.n)}">` : ''}${stradaFatta(i)}<div class="vtx"><span class="hand">Oggi, giorno ${i + 1} di ${DAYS.length}</span><h2>${esc(d.t)}</h2><p>${fmtD(d.d)}</p></div></div>
  <div class="facts">${d.drive ? `<div><small>Guida</small><b>${esc(d.drive)}</b></div>` : ''}${d.km ? `<div><small>In auto</small><b>${kmFmt(d.km)} km</b></div>` : ''}${luceBox(luce(d).box.slice(0, 1))}${d.drive || d.km ? '' : d.base ? `<div><small>Stanotte</small><b>${esc(d.base)}</b></div>` : d.notte ? '<div><small>Stanotte</small><b>In viaggio</b></div>' : ''}</div>
  ${luceFrase(luce(d))}
  ${pic ? `<p class="credit">${credit(pic)}</p>` : ''}
  ${festaHTML(d, true)}${d.orologio ? `<p class="small"><b>Orologio:</b> ${esc(d.orologio)}</p>` : ''}${finite ? '' : meteoSlot(i)}
  ${bigliettiDi(d.d)}${bambiniDi(i)}${conNote ? noteHTML(i) : ''}
  ${aBordoHTML(i)}
  ${R ? `<div class="box" id="rifatte"><b>Ore nuove, dalle ${esc(R.alle)}</b><p class="small">Valgono solo su questo telefono. Nei giorni qui sotto restano quelle del programma.</p><button class="lnk" type="button" data-act="ritardo-via">Torna alle ore del programma</button></div>` : ''}
  ${d.stops.length ? `<ol class="adesso">${d.stops.map(riga).join('')}</ol>` : ''}${siRifa(i) ? rifaiHTML(i, finite) : ''}${avanzaHTML(i)}${finite ? '' : ascoltaGiorno(i)}${domandaHTML()}
  ${!i && volo(d.stops[0]) && a < 2 ? `<details class="road tardi"><summary>Il volo è in ritardo?</summary><div class="rbody"><p>Avvisate ${d.stops[0].ritiro ? 'chi noleggia l\'auto e ' : ''}l'alloggio di stanotte${d.base ? `, ${prepA(d.base)} ${esc(d.base)}` : ''}: la sera possono chiudere.${d.stops.length > 1 ? ' Se si fa tardi andate dritti a dormire e saltate le altre tappe di oggi.' : ''}${d.stops.length > 1 && d.passi ? ' Con «Siamo in ritardo», qui sopra, vedete che cosa ci sta ancora.' : ''}</p></div></details>` : ''}
  ${finite ? '' : pianoB(i, 'Qualcosa non va? C\'è un piano B')}
  ${!d.base ? (d.notte ? `<div class="stanotte"><span><small>Stanotte</small><b>In viaggio</b></span></div>` : '') : casa?.x ? `<div class="stanotte"><span><small>Stanotte ${prepA(d.base)} ${esc(d.base)}</small><b>${esc(casa.x.nome)}</b>${[esc(casa.x.indirizzo), codiceHTML(casa.x)].filter(Boolean).map(t => `<small>${t}</small>`).join('')}</span><a class="btn sec" href="${esc(casaMaps(casa))}" target="_blank" rel="noopener" aria-label="Naviga verso ${esc(casa.x.nome)}">Naviga</a></div>`
    : `<div class="stanotte"><span><small>Stanotte</small><b>${prepA(d.base).replace('a', 'A')} ${esc(d.base)}</b>${casa ? salvaCasa(casa) : ''}</span><a class="btn sec" href="${gnav(d.ll, d)}" target="_blank" rel="noopener" aria-label="Naviga verso ${esc(d.base)}">Naviga</a></div>`}
  ${finite ? domani + annota : annota + domani}${!dopo && finite ? contoHTML('post') : diarioConto() + (dopo ? '' : ricordoHTML())}`;
}
// ——— «COM'È ANDATA?» E «QUALCOSA È CAMBIATO?» (andata.js: le parole del messaggio) ———
// Quello che si tocca e si scrive resta su questo telefono (Store: andata = ne valeva la pena, cambiato = che cosa è diverso), un luogo una volta sola. Parte solo se la persona apre WhatsApp e lo manda.
// Mentre si è in viaggio il link sta sotto le tappe di oggi e dei giorni passati; dopo c'è un foglio solo, che riprende tutto
const siCambiato = x => T.creato && !!x.id && x.c !== 'volo';
const cambiatoHTML = (x, i, j) => phase() === 'during' && DAYS[i].d <= today() && siCambiato(x) ? `<button class="lnk va-link" type="button" data-act="cambiato" data-i="${i}" data-j="${j}">${Store.get('cambiato', x.id) ? '<span class="ink" aria-hidden="true">✓</span> Avete segnato un cambiamento' : 'Qualcosa è cambiato?'}</button>` : '';
const conAndata = fai => async (...x) => { if (!window.Andata) try { await script('andata.js'); } catch (e) { console.error(e); toast('Non riesco ad aprirlo: riprova quando c\'è rete'); return; } fai(...x); };
const viaggioDetto = () => { const v = VIAGGIO.pezzi?.v || Viaggi.mio(T.id)?.v || {}; return { titolo: T.titolo, paese: T.paese, start: T.start, dest: v.dest, route: v.route, variante: v.variante }; };
// Il messaggio si legge prima, e in WhatsApp si può cambiare. Il numero lo mette chiedi.js, che senza numero nasconde il pulsante: allora si dice che niente è perso
const mandaHTML = '<div class="va-manda"><details class="road va-leggi"><summary>Leggi il messaggio</summary><div class="rbody"><p></p></div></details><div data-wa="" hidden><a class="btn wide" target="_blank" rel="noopener">Manda a Daniele</a><p class="small mute">Si apre WhatsApp con il messaggio già scritto: potete cambiarlo prima di mandarlo. Daniele vede il vostro numero solo se lo mandate. Il link del viaggio non c\'è.</p></div><p class="small va-senza">Adesso non riusciamo ad aprire la chat con Daniele: riprovate quando c\'è rete. Quello che avete scritto resta qui.</p></div>';
const metti = (b, testo) => { const e = b.querySelector('.va-manda'); e.hidden = !testo; e.querySelector('.va-leggi p').textContent = testo; e.querySelector('[data-wa]').dataset.wa = testo; window.Chiedi?.riempi(); };
// Si salva mentre si scrive, poco dopo l'ultima lettera, e subito se il foglio si chiude o si lascia la pagina
function tieni(campo, salva) {
  let t; const ora = () => { if (t) { clearTimeout(t); t = 0; salva(); } };
  campo.addEventListener('input', () => { clearTimeout(t); t = setTimeout(ora, 400); }); campo.addEventListener('blur', ora); addEventListener('pagehide', ora);
  return () => { ora(); removeEventListener('pagehide', ora); };
}
// x: la tappa, o un cambiamento già scritto su un luogo che nel programma non c'è più. dentro: aperto da «Com'è andata?», dove il messaggio è uno solo
const cambiatoSheet = conAndata((x, dentro) => {
  const k = x.id, s = Store.get('cambiato', k), che = new Set(s?.che || []), corsa = x.c === 'passaggio'; let ferma;
  sheet('Qualcosa è cambiato?', `<form class="parti"><p><b>${esc(x.n)}</b>${x.info ? `<br><span class="small mute">Nel viaggio c'è scritto: ${esc(x.info)}</span>` : ''}</p>
  <div class="chips wrap" role="group" aria-label="Che cosa è cambiato">${Andata.scelte(corsa).map(([c, t]) => `<button type="button" data-che="${c}" aria-pressed="${che.has(c)}">${esc(t)}</button>`).join('')}</div>
  <label for="va-che">Che cosa avete trovato? <span class="mute">Se volete</span></label><textarea id="va-che" name="testo" rows="2" maxlength="${Andata.MAX.cambio}" placeholder="${corsa ? 'Parte alle 9:15, non alle 8:40' : 'Adesso costa 12 euro'}">${esc(s?.testo || '')}</textarea></form>
  ${dentro ? '<button class="btn wide va-fatto" type="button">Fatto</button>' : mandaHTML}<p class="small mute">${dentro ? 'Finisce nel messaggio di «Com\'è andata?».' : 'Resta su questo telefono finché non lo mandate, anche senza rete. A viaggio finito lo ritrovate in «Com\'è andata?».'}</p>`, {
    fine: () => { ferma?.(); dentro?.(); }, mount: (b, chiudi) => {
      const f = b.querySelector('form'), testo = f.elements.testo, adesso = () => ({ n: x.n, che: Andata.scelte(corsa).map(([c]) => c).filter(c => che.has(c)), testo: Andata.pulito(testo.value) });
      const salva = () => { const y = adesso(); Andata.vuoto(y) ? Store.get('cambiato', k) && Store.del('cambiato', k) : Store.put('cambiato', k, y); if (!dentro) metti(b, Andata.cambio(viaggioDetto(), { ...y, id: k })); };
      ferma = tieni(testo, salva); f.onsubmit = e => e.preventDefault();
      f.addEventListener('click', e => { const c = e.target.closest('[data-che]'); if (!c) return; const v = c.dataset.che; che.has(v) ? che.delete(v) : che.add(v); c.setAttribute('aria-pressed', che.has(v)); salva(); });
      if (dentro) b.querySelector('.va-fatto').onclick = chiudi; else metti(b, Andata.cambio(viaggioDetto(), { ...adesso(), id: k }));
      vaiA(b.parentNode.querySelector('.hd h3'));   // non sul campo: si aprirebbe la tastiera sopra le scelte
    }
  });
});
const andataSheet = conAndata(() => {
  const unici = L => [...new Map(L.map(s => [s.id, s])).values()], tutte = unici(DAYS.flatMap(d => d.stops).filter(siCambiato)), luoghi = tutte.filter(s => !SPOSTA.includes(s.c)), voto = s => Store.get('andata', s.id)?.v;
  // Prima quelli segnati come visti, e quelli già votati. Se non ne hanno segnati, tutti
  const visti = luoghi.filter(s => Store.get('timbri', s.id) || voto(s)), altri = luoghi.filter(s => !visti.includes(s));
  const riga = s => `<li><span>${esc(s.n)}</span><span class="va-voto" role="group" aria-label="${esc(s.n)}: ne valeva la pena?">${[['si', 'Sì'], ['no', 'No']].map(([v, t]) => `<button type="button" data-voto="${esc(s.id)}" data-v="${v}" aria-pressed="${voto(s) === v}">${t}</button>`).join('')}</span></li>`, lista = L => `<ul class="va-luoghi">${L.map(riga).join('')}</ul>`;
  let ferma;
  sheet('Com\'è andata?', `<p>Rispondete solo dove volete. Serve a Daniele per correggere i viaggi: gli altri viaggiatori non lo vedono.</p>
  <h4>Ne valeva la pena?</h4>${visti.length ? lista(visti) + (altri.length ? `<details class="road va-altri"><summary>${altri.length === 1 ? 'Un altro luogo' : `Gli altri ${altri.length} luoghi`} del viaggio</summary><div class="rbody">${lista(altri)}</div></details>` : '') : lista(altri)}
  <h4>Qualcosa era chiuso o diverso?</h4><div class="va-cambi"></div>
  <form class="parti"><label for="va-dove" class="va-dove">Dove?</label><select id="va-dove"><option value="">Scegliete il luogo</option>${tutte.map(s => `<option value="${esc(s.id)}">${esc(s.n)}</option>`).join('')}</select>
  <label for="va-testo">Volete aggiungere qualcosa?</label><textarea id="va-testo" name="testo" rows="3" maxlength="${Andata.MAX.testo}" placeholder="Il terzo giorno era troppo pieno">${esc(ls('andata')?.testo || '')}</textarea></form>${mandaHTML}
  <p class="small mute">Quello che toccate e scrivete resta su questo telefono finché non lo mandate.</p>`, {
    fine: () => ferma?.(), mount: b => {
      const f = b.querySelector('form'), testo = f.elements.testo, dove = b.querySelector('#va-dove'), C = b.querySelector('.va-cambi');
      const fai = () => {
        const cambi = Store.all('cambiato'), nomi = v => luoghi.filter(s => voto(s) === v).map(s => s.n);
        C.innerHTML = cambi.map(x => `<button class="va-cambio" type="button" data-k="${esc(x.id)}" aria-label="Cambia: ${esc(x.n)}"><b>${esc(x.n)}</b><small>${esc(Andata.detto(x))}</small></button>`).join('');
        metti(b, Andata.racconto(viaggioDetto(), { si: nomi('si'), no: nomi('no'), cambi, testo: testo.value }));
      };
      const apri = k => cambiatoSheet(tutte.find(s => s.id === k) || Store.get('cambiato', k), fai);
      ferma = tieni(testo, () => { ls('andata', { ...ls('andata'), testo: Andata.pulito(testo.value, Andata.MAX.testo) }); fai(); }); f.onsubmit = e => e.preventDefault();
      dove.onchange = () => { const k = dove.value; dove.value = ''; if (k) apri(k); };
      b.addEventListener('click', e => {
        const v = e.target.closest('[data-voto]'), c = e.target.closest('[data-k]');
        if (c) return apri(c.dataset.k);
        if (e.target.closest('.va-manda a')) { ls('andata', { ...ls('andata'), pronto: 1 }); return schedule(); }
        if (!v) return; const k = v.dataset.voto, tolto = Store.get('andata', k)?.v === v.dataset.v;
        tolto ? Store.del('andata', k) : Store.put('andata', k, { v: v.dataset.v }); v.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', !tolto && x === v)); fai();
      });
      fai(); vaiA(b.parentNode.querySelector('.hd h3'));
    }
  });
});
// Prima di partire: quanto manca e quanto resta da prenotare. Dopo: i luoghi visti
const conto = (href, a, b, act) => `<a class="conto" href="${href}"${act ? ` data-act="${act}"` : ''}><span><b>${a}</b><small>${b}</small></span></a>`;
const ricordoHTML = () => conto('#programma', 'Il ricordo del viaggio', 'Un\'immagine da tenere o da mandare, con il percorso e i luoghi che avete visto', 'ricordo');
// Quanto manca, sul calendario di chi è a casa. T.via: quando si parte dall'Italia, se non è il giorno dell'arrivo. Con due date possibili si conta l'arrivo
const mancanoGiorni = d => Math.round((pd(d) - pd(ls('sim') || iso(new Date()))) / 864e5);
function quantoManca() {
  const parte = T.via ? T.via.date.length === 1 && T.via.date[0] : T.start, n = parte ? mancanoGiorni(parte) : -1, a = mancanoGiorni(T.start);
  return n > 1 ? `Mancano ${n} giorni alla partenza` : n >= 0 ? n ? 'Si parte domani' : 'Si parte oggi' : a > 1 ? `Mancano ${a} giorni all'arrivo` : a > 0 ? 'Si arriva domani' : 'Si arriva oggi';
}
function contoHTML(ph) {
  if (ph === 'pre') {
    if (!T.todo.length) return '';
    // Prima quello che si prenota, e da che cosa si comincia. I controlli vengono dopo, quando non c'è più niente da prenotare
    const L = mancaTodo(), P = L.filter(siPrenota), C = L.filter(x => !siPrenota(x)), quante = n => n === 1 ? 'una cosa' : n + ' cose', voli = P.some(x => x[0] === 'volo'), x = mancanoGiorni(T.start) > 7 ? scade(P)[0] : null;
    const primo = [voli ? 'Per prima cosa: i voli' : !x && P.length > 1 && 'Per prima cosa: ' + cosa(P[0]), x && `${x.subito ? voli ? 'Poi' : x.tardi ? 'Subito' : 'Si può già prenotare' : x.apre ? 'Si prenota da circa ' + il(x.d) : 'Entro ' + il(x.d)}: ${cosa(x.x)}`, !x && P.length === 1 && !voli && cosa(P[0])].filter(Boolean);
    return conto('#info', quantoManca(), [T.via && (T.via.date.length > 1 || mancanoGiorni(T.via.date[0]) > 1) && `Dall'Italia si parte ${T.via.detto}`, P.length ? `Da prenotare: ${quante(P.length)}` : C.length ? `${daFare().some(siPrenota) ? 'Avete prenotato tutto. ' : ''}Da controllare prima di partire: ${quante(C.length)}` : 'Avete segnato tutto come fatto', ...primo].filter(Boolean).map(esc).join('. '));
  }
  // Dopo il viaggio i conti vengono prima dei ricordi
  const R = Spese.pareggia(Spese.conti(spese()).di), conti = R.length ? conto('#info', 'I conti del viaggio', R.length > 1 ? `Per essere pari mancano ${R.length} pagamenti` : frase(Spese.daDare(R[0], nomeDi, io())), 'spese-vai') : '';
  const { all, seen } = passport(), visti = seen.length ? `Avete segnato ${seen.length === 1 ? 'un luogo' : seen.length + ' luoghi'} su ${all.length}` : '';
  // Nel viaggio d'esempio non c'è niente da raccontare a Daniele: restano i timbri
  return conti + (!all.length ? '' : T.creato ? conto('#programma', 'Com\'è andata?', ls('andata')?.pronto ? 'Il messaggio per Daniele è pronto: potete cambiarlo o rimandarlo' : `${visti ? visti + '. ' : ''}Dite a Daniele quali valevano il viaggio e che cosa era cambiato`, 'andata') : conto('#giochi', 'I luoghi visti', visti || `Segnate quelli che avete visto: sono ${all.length}`)) + diarioConto() + ricordoHTML();
}

// Feste e periodi particolari del Paese (componi.js): spiegati una volta in cima, e ricordati nel loro giorno e nel giorno prima.
// In Oggi la spiegazione si apre con un tocco; quello che c'è da fare il giorno prima (before nel catalogo) si vede subito
// Una passeggiata in numeri: quello che il catalogo non sa ("—") non prende posto. Le stesse parole del PDF
const trekHTML = t => { const L = [t.km, t.su !== '—' && t.su + ' di salita', t.ore, t.diff && t.diff !== '—' && 'difficoltà ' + t.diff.toLowerCase()].filter(v => v && v !== '—'); return L.length ? `<p class="small apiedi"><b>A piedi:</b> ${esc(L.join(', '))}.</p>` : ''; };
const festeHTML = () => (T.feste || []).length ? `<div class="box" id="feste"><b>Nei giorni del viaggio</b><ul class="small">${T.feste.map(f => `<li><b>${esc(f.nome)}</b>, ${esc(f.quando)}. ${esc(f.testo)}</li>`).join('')}</ul></div>` : '';
const festaHTML = (d, oggi) => [d.festa, d.vigilia].filter(Boolean).map(f => {
  const riga = `<b>${esc(f[0])}</b> ${esc(f[1])}`, L = oggi ? (f[2] || []).map(k => T.feste[k]).filter(Boolean) : [];
  return f === d.vigilia && L.some(x => x.prima) ? `<p class="planb vigilia">${riga}</p>` : L.length ? `<details class="road tardi"><summary><span>${riga}</span></summary><div class="rbody">${L.map(x => `<p>${esc(x.testo)}</p>`).join('')}</div></details>` : `<p class="small">${riga}</p>`;
}).join('');

// ——— PROGRAMMA: copertina, mappa, giorni ———
const openDays = new Set(), nottiHTML = () => `<p class="small">Se avete già prenotato, guardate queste notti:</p><ul class="small">${T.notti.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
function renderProg() {
  const el = $('#v-programma'), pic = SC.find(x => x.k === T.copertina) || SC[0], notti = DAYS.filter(d => d.base || d.notte).length, ph = phase();
  const opts = DAYS.flatMap((d, i) => d.stops.filter(s => s.opt).map(s => ({ ...s, i }))), LAB = { si: 'sì', forse: 'forse', no: 'no' };
  const fatti = `<div class="facts"><div><small>Durata</small><b>${DAYS.length} giorni</b></div><div><small>Notti</small><b>${notti}</b></div>${kmTot() ? `<div><small>In auto</small><b>${kmFmt(kmTot())} km</b></div>` : `<div><small>Luoghi</small><b>${SC.length}</b></div>`}</div>`;
  const novita = `${T.rifatto === iso(new Date()) ? `<div class="box creatore" id="rifatto"><b>${chiave() ? 'Fatto: il viaggio è aggiornato' : 'Il viaggio è cambiato'}</b><p class="small">${chiave() ? 'Gli altri vedono i nuovi dettagli la prossima volta che lo aprono con internet.' : T.giorniNuovi ? 'Chi l\'ha creato ha cambiato alcuni giorni del programma.' : 'Chi l\'ha creato ha cambiato la data, i voli, in quanti siete o da dove partite.'} Ricontrollate i giorni e quello che avete già prenotato: le cose da fare che sono cambiate non sono più spuntate.</p>${T.giorniNuovi && T.notti ? nottiHTML() : ''}</div>` : T.cambiato >= (T.notti ? iso(new Date(Date.now() - 7 * 864e5)) : iso(new Date())) ? `<div class="box creatore" id="cambiato"><b>Il programma è cambiato</b><p class="small">Dall'ultima volta che lo avete aperto abbiamo corretto qualcosa nel catalogo. Ricontrollate i giorni.</p>${T.notti ? nottiHTML() : ''}</div>` : ''}${T.rivedere ? `<div class="box guaio" id="rivedere"><b>Da rivedere</b><p class="small">Da quando questo viaggio è stato creato abbiamo corretto il catalogo, e qualcosa non va più bene:</p><ul class="small">${T.rivedere.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}${casaRivedi()}${noteRivedi()}`;
  const viaggio = `<p class="mute">${dayRange()}${T.formula ? ', ' + esc(T.formula) : ''}.${T.chi ? ` ${esc(T.chi)}.` : ''}</p>${T.testo ? `<p>${esc(T.testo)}</p>` : ''}${T.conosciuti ? `<p class="small mute">${esc(T.conosciuti)}</p>` : ''}
  <div class="hero vmap"><a href="#mappa" aria-label="Apri la mappa del viaggio">${mapSVG(null, 'hero', Math.min(innerWidth - 32, 380))}</a></div>${SC.length ? '<div class="postolibro"></div>' : ''}`;   // il libro (esperimenti.js) arriva dopo la pagina: qui c'è già il suo posto
  // Un guaio (un luogo chiuso, i voli che non vanno più bene) si legge prima dei giorni; quello che va bene, dopo
  const chiusure = T.chiusure ? `<div class="box${T.chiusure.restano ? ' guaio' : ''}" id="chiusure"><b>Giorni di chiusura</b><ul class="small">${T.chiusure.frasi.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>` : '';
  const voli = T.voli ? `<div class="box${T.voli.guaio ? ' guaio' : ''}" id="voli"><b>${T.voli.guaio ? 'I voli non vanno più bene' : 'Adattato ai vostri voli'}</b><ul class="small">${T.voli.frasi.map(f => `<li>${esc(f)}</li>`).join('')}</ul>${T.voli.conti ? `<p class="small mute">${esc(T.voli.conti)}</p>` : ''}${cambiaHTML('Cambia i voli o la data')}</div>` : senzaVoliHTML();
  const guai = (T.voli?.guaio ? voli : '') + (T.chiusure?.restano ? chiusure : '');
  const resto = `${T.nota && ph !== 'post' ? `<p class="nota">${esc(T.nota)}</p>` : ''}
  ${T.costo ? `<details class="road" id="costo"><summary><span><b>${esc(T.costo.giorno)}</b><small>È una stima per ${esc(T.costo.per)}, senza il volo${T.costo.fuori ? '. ' + esc(T.costo.fuori) : ''}</small></span></summary><div class="rbody"><p>${esc(T.costo.tutto)}</p><dl class="costo">${T.costo.parti.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><p class="small mute">${esc(T.costo.nota)}</p>${T.costo.fonti?.length ? '<button class="lnk" type="button" data-act="costo-fonti">Da dove vengono i prezzi</button>' : ''}</div></details>` : ''}
  ${festeHTML()}
  ${T.chiusure?.restano ? '' : chiusure}${T.voli?.guaio ? '' : voli}
  ${opts.length && ph !== 'post' ? `<h2>Attività facoltative</h2><p class="small mute">Apri ognuna e scegli: sì, forse o no. Gli altri vedono le tue scelte solo se le mandi.</p>${opts.map(s => { const m = scelta(s.opt.id); return `<a class="optsum" href="#programma" data-act="open-day" data-i="${s.i}"><span><b>${esc(s.n)}</b><br><small>${esc(dayLabel(s.i))}${m ? ' · hai scelto: ' + LAB[m] : ''}</small></span><span class="go" aria-hidden="true"></span></a>`; }).join('')}${opts.some(s => scelta(s.opt.id)) ? '<button class="btn sec manda" type="button" data-act="scelte">Manda le mie scelte</button>' : ''}` : ''}`;
  const conta = note().giorni, giorni = `<h2>Giorno per giorno</h2><div id="acc">${DAYS.map((d, i) => { const o = openDays.has(i); return `<div class="acc${o ? ' open' : ''}"><button type="button" data-act="acc" data-i="${i}" aria-expanded="${o}"><span class="num">${pd(d.d).getDate()}<small>${pd(d.d).toLocaleDateString('it-IT', { month: 'short' })}</small></span>${figura(i)}<span><span class="ti">${esc(d.t)}</span><br><span class="ro">${d.base ? `Notte ${prepA(d.base)} ` + esc(d.base) : d.notte ? 'Notte ' + esc(d.notte) : 'Volo di ritorno'}${d.km ? ' · ' + kmFmt(d.km) + ' km' : ''}${conta[i].length ? ` · <b>${quanteNote(conta[i].length)}</b>` : ''}</span></span><span class="chev" aria-hidden="true"></span></button><div class="body">${o ? dayHTML(d, i, true) : ''}</div></div>`; }).join('')}</div>`;
  // In viaggio prima oggi e i giorni, poi il resto. Prima di partire: che viaggio è, i giorni, e sotto costi, voli e attività da scegliere
  el.innerHTML = (ph === 'during' ? `${oggiHTML(dayIdx(today()))}${novita}${amicoHTML()}${giorni}<h2>Tutto il viaggio</h2>${fatti}${salvaLinkHTML()}${guai}${viaggio}${resto}`
    : `<div class="vcover">${pic ? `<img src="${imgURL(pic.k)}" alt="${esc(pic.n)}">` : ''}${stradaFatta(ph === 'post' ? DAYS.length : -1)}<div class="vtx"><span class="hand">Il tuo viaggio</span><h2>${esc(T.titolo)}</h2><p>${esc((T.slogan || [])[0] || T.motto || '')}</p></div></div>
  ${fatti}
  ${pic ? `<p class="credit">${credit(pic)}</p>` : ''}
  <div class="colonne tre"><div>${amicoHTML()}${novita}${salvaLinkHTML()}${contoHTML(ph)}${ph === 'pre' ? domandaHTML() : ''}
  ${guai}${viaggio}</div><div>${giorni}${giorniHTML(' wide')}</div><div>${resto}</div></div>`) + `
  <button class="shr cal" type="button" data-act="ics"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg> Aggiungi al calendario</button> <button class="shr cal" type="button" data-act="pdf"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Il viaggio in PDF</button> <button class="shr cal" type="button" data-act="manifesto"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 3h14v18H5zM8 14c2-5 5 1 8-6M8 18h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Il manifesto da appendere</button>${T.creato ? ` <button class="shr cal" type="button" data-act="condividi">${shareSVG} Manda il viaggio</button>` : ''}${chiediHTML()}`;
}

// ——— MAPPA ———
// Due mappe: quella interattiva (MapLibre su OpenFreeMap, con rilievi 3D) quando c'è rete,
// e quella disegnata (SVG) che funziona sempre, anche offline. Si passa dall'una all'altra in un tocco.
const inMappa = i => i < DAYS.length - 1 || DAYS[i].stops.some(s => s.c !== 'volo');   // l'ultimo giorno solo se c'è altro oltre al volo
// Il nome di un giorno nelle file di pulsanti (Mappa e Scopri): in viaggio si cerca oggi, non il suo numero
const siglaDi = i => phase() === 'during' && i === dayIdx(today()) ? 'Oggi' : 'G' + (i + 1);
let msel = phase() === 'during' && inMappa(dayIdx(today())) ? dayIdx(today()) : null;   // in viaggio si parte da oggi, come in Scopri
const ML_DIR = 'vendor/maplibre-5.24.2/';
const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const DEM_TILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
let gm = null, gmState = 'idle', gm3d = false, gmBaseMk = [], gmSel;
const webglOK = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };
const mapLive = () => ls('mapmode') !== 'svg' && webglOK();
function loadML() {
  if (window.maplibregl) return Promise.resolve();
  return loadML.p || (loadML.p = new Promise((ok, ko) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = ML_DIR + 'maplibre-gl.css'; document.head.appendChild(l);
    const sc = document.createElement('script'); sc.src = ML_DIR + 'maplibre-gl.js';
    sc.onload = () => ok(); sc.onerror = () => { loadML.p = null; ko(new Error('maplibre')); };
    document.head.appendChild(sc);
  }));
}
const lonlat = ll => [ll[1], ll[0]];
function gmData() {
  const stamped = (i, j) => !!Store.get('timbri', stopKey(i, j));
  return {
    stops: { type: 'FeatureCollection', features: DAYS.flatMap((d, i) => d.stops.map((x, j) => ({ type: 'Feature', id: i * 100 + j, geometry: { type: 'Point', coordinates: lonlat(x.ll) }, properties: { i, j, done: stamped(i, j) ? 1 : 0, opt: x.opt ? 1 : 0 } }))) },
    lines: { type: 'FeatureCollection', features: DAYS.map((d, i) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: [...(i ? [DAYS[i - 1].ll] : []), ...d.stops.map(x => x.ll), d.ll].map(lonlat) }, properties: { i } })) }
  };
}
function gmBounds(sel) {
  const pts = sel == null ? DAYS.flatMap(d => [...d.stops.map(x => x.ll), d.ll]) : [...DAYS[sel].stops.map(x => x.ll), DAYS[sel].ll, ...(sel ? [DAYS[sel - 1].ll] : [])];
  const la = pts.map(p => p[0]), lo = pts.map(p => p[1]);
  return [[Math.min(...lo), Math.min(...la)], [Math.max(...lo), Math.max(...la)]];
}
// A destra c'è posto per i nomi, che stanno a destra dei quadrati, e per i pulsanti
const GM_BORDI = { top: 40, bottom: 40, left: 30, right: 110 };
class Gm3D {
  onAdd() { this.el = document.createElement('div'); this.el.className = 'maplibregl-ctrl maplibregl-ctrl-group'; this.el.innerHTML = '<button type="button" class="gm3d" aria-pressed="false" title="Montagne e fiordi in 3D" aria-label="Rilievi in 3D">3D</button>'; this.el.firstChild.onclick = gmToggle3D; return this.el; }
  onRemove() { this.el.remove(); }
}
function gmToggle3D() {
  if (!gm || gmState !== 'ok') return;
  gm3d = !gm3d;
  if (!gm.getSource('dem')) {
    const src = { type: 'raster-dem', tiles: [DEM_TILES], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: 'Rilievi: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a>' };
    gm.addSource('dem', src); gm.addSource('demh', { ...src });
  }
  const firstLabel = (gm.getStyle().layers.find(l => l.type === 'symbol') || {}).id;
  if (gm3d) {
    if (!gm.getLayer('hill')) gm.addLayer({ id: 'hill', type: 'hillshade', source: 'demh', paint: { 'hillshade-exaggeration': 0.4, 'hillshade-shadow-color': '#2b4a5c' } }, firstLabel);
    gm.setTerrain({ source: 'dem', exaggeration: 1.4 });
    gm.easeTo({ pitch: 62, bearing: gm.getBearing() || -15, duration: 900 });
  } else {
    gm.setTerrain(null); if (gm.getLayer('hill')) gm.removeLayer('hill');
    gm.easeTo({ pitch: 0, bearing: 0, duration: 700 });
  }
  document.querySelectorAll('.gm3d').forEach(b => b.setAttribute('aria-pressed', gm3d));
}
function gmFail(why) {
  if (gm) { try { gm.remove(); } catch (e) {} }
  gm = null; gmState = 'fail'; gmBaseMk = [];
  $('#gmap').hidden = true; $('#map').style.display = '';
  $('#gmnote').textContent = why || 'La mappa interattiva ha bisogno della rete: intanto ecco la mappa disegnata, che funziona sempre.';
  $('#gmnote').hidden = false;
  mapTesti();
}
async function renderLiveMap() {
  const box = $('#gmap');
  if (gm) { box.hidden = false; $('#map').style.display = 'none'; gm.resize(); gmUpdate(gmSel !== msel); gmSel = msel; return; }
  if (gmState === 'loading') return;
  if (!navigator.onLine) return gmFail();
  gmState = 'loading'; box.hidden = false; $('#map').style.display = 'none'; $('#gmnote').hidden = true;
  box.innerHTML = '<p class="gmwait">Carico la mappa…</p>';
  try {
    await Promise.race([loadML(), new Promise((_, ko) => setTimeout(() => ko(new Error('timeout')), 15000))]);
  } catch (e) { return gmFail(); }
  box.innerHTML = '';
  try {
    gm = new maplibregl.Map({ container: box, style: MAP_STYLE, bounds: gmBounds(msel), fitBoundsOptions: { padding: GM_BORDI, maxZoom: 11.5 }, attributionControl: { compact: true }, maxPitch: 75, dragRotate: true });
  } catch (e) { return gmFail(); }
  gm.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  gm.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }), 'top-right');
  gm.addControl(new Gm3D(), 'top-right');
  box.insertAdjacentHTML('beforeend', '<p class="gmwait sopra">Carico la mappa…</p>');
  gm.on('load', gmSetup);
  gm.on('error', () => { if (gmState === 'loading' && !gm.isStyleLoaded()) gmFail(); });
  setTimeout(() => { if (gmState === 'loading') gmFail(); }, 20000);
}
function gmSetup() {
  gmState = 'ok'; $('#gmap .gmwait')?.remove();
  // Nomi in italiano dove la mappa li ha (Zagabria, Copenaghen…), altrimenti quelli locali
  for (const l of gm.getStyle().layers) if (l.type === 'symbol' && l.layout && /name/.test(JSON.stringify(l.layout['text-field'] || ''))) { try { gm.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:it'], ['get', 'name:latin'], ['get', 'name']]); } catch (e) {} }
  const g = gmData();
  gm.addSource('route', { type: 'geojson', data: g.lines });
  gm.addSource('stops', { type: 'geojson', data: g.stops });
  gm.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#1c4a66', 'line-width': 2, 'line-opacity': 0.55, 'line-dasharray': [2, 1.5] } });
  gm.addLayer({ id: 'route-sel', type: 'line', source: 'route', filter: ['==', ['get', 'i'], -1], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#e4682b', 'line-width': 4 } });
  gm.addLayer({ id: 'stops', type: 'circle', source: 'stops', paint: {
    'circle-radius': ['case', ['boolean', ['feature-state', 'on'], true], 6, 4],
    'circle-color': ['case', ['==', ['get', 'done'], 1], '#f2b705', ['==', ['get', 'opt'], 1], '#7aa6c2', '#1c4a66'],
    'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5,
    'circle-opacity': ['case', ['boolean', ['feature-state', 'on'], true], 1, 0.35], 'circle-stroke-opacity': ['case', ['boolean', ['feature-state', 'on'], true], 1, 0.35] } });
  const seen = new Set();
  DAYS.forEach((d, i) => {
    if (!d.base || seen.has(d.base)) return; seen.add(d.base);
    const el = document.createElement('button'); el.type = 'button'; el.className = 'gmbase'; el.innerHTML = `<i></i><span>${esc(d.base.split(' /')[0])}</span>`;
    el.setAttribute('aria-label', `Si dorme ${prepA(d.base)} ${d.base}`);
    el.onclick = ev => { ev.stopPropagation(); const nights = DAYS.map((x, k) => x.base === d.base ? k : -1).filter(k => k >= 0);
      new maplibregl.Popup({ offset: 14, maxWidth: '260px' }).setLngLat(lonlat(d.ll)).setHTML(`<b>Si dorme ${prepA(d.base)} ${esc(d.base)}</b><small>${nights.map(k => fmtD(DAYS[k].d)).join(', ')}</small><div class="row"><a class="btn sec" href="${gmaps(d.ll)}" target="_blank" rel="noopener">Portami lì</a><button class="btn sec" type="button" data-act="msel" data-i="${nights[0]}">Il giorno</button></div>`).addTo(gm); };
    gmBaseMk.push(new maplibregl.Marker({ element: el, anchor: 'left', offset: [-7, 0] }).setLngLat(lonlat(d.ll)).addTo(gm));
  });
  gm.on('click', 'stops', e => {
    const f = e.features[0], { i, j } = f.properties, x = DAYS[i].stops[j];
    const txt = (x.p || '').length > 150 ? x.p.slice(0, 147).replace(/\s+\S*$/, '') + '…' : (x.p || '');
    new maplibregl.Popup({ offset: 10, maxWidth: '270px' }).setLngLat(f.geometry.coordinates).setHTML(`<b>${esc(x.n)}</b><small>Giorno ${i + 1} · ${fmtD(DAYS[i].d)}${x.h ? ' · ' + esc(x.h) : ''}</small>${txt ? `<p>${esc(txt)}</p>` : ''}<div class="row"><a class="btn sec" href="${gmaps(x.ll)}" target="_blank" rel="noopener">Portami lì</a><button class="btn sec" type="button" data-act="msel" data-i="${i}">Il giorno</button></div>`).addTo(gm);
  });
  gm.on('mouseenter', 'stops', () => gm.getCanvas().style.cursor = 'pointer');
  gm.on('mouseleave', 'stops', () => gm.getCanvas().style.cursor = '');
  gmUpdate(false); gmSel = msel;
}
function gmUpdate(fly) {
  if (!gm || gmState !== 'ok') return;
  const g = gmData();
  gm.getSource('stops').setData(g.stops);
  g.stops.features.forEach(f => gm.setFeatureState({ source: 'stops', id: f.id }, { on: msel == null || f.properties.i === msel }));
  gm.setFilter('route-sel', ['==', ['get', 'i'], msel == null ? -1 : msel]);
  gm.setPaintProperty('route', 'line-opacity', msel == null ? 0.7 : 0.3);
  gmBaseMk.forEach(m => m.getElement().classList.toggle('dim', msel != null && !DAYS[msel].base?.startsWith(m.getElement().textContent)));
  document.querySelectorAll('.maplibregl-popup').forEach(p => p.remove());
  if (fly !== false) gm.fitBounds(gmBounds(msel), { padding: GM_BORDI, duration: 900, maxZoom: 11.5, pitch: gm3d ? 62 : 0 });
}
window.__mappa = () => ({ gm, state: gmState, msel, webgl: webglOK(), d3: gm3d });   // per i test automatici
// In Giochi: i timbri presi e i badge. Nella Mappa stava sotto a tutto il giorno, e chi lo cercava da Giochi non lo trovava
function passSheet() {
  const p = passport();
  sheet('Passaporto', `<p class="pct">${p.seen.length} <small>${p.seen.length === 1 ? 'timbro' : 'timbri'} su ${p.all.length}</small></p><div class="prog"><i style="width:${p.seen.length / Math.max(1, p.all.length) * 100}%"></i></div>
  <p class="mute small">In viaggio, sotto ogni luogo del programma c'è "Segna come visto": mette un timbro qui${p.badges.length ? ' e sblocca i badge' : ''}.</p>
  <div class="badges">${p.badges.map(b => `<div class="badge${b.done ? ' on' : ''}">${badgeSVG(b)}<b>${esc(b.n)}</b><small>${b.got}/${b.tot}</small></div>`).join('')}</div>`);
}
// Sotto la mappa di un giorno: dove si va, a che ora, e come arrivarci. Il resto è nel Programma, a un tocco: qui il giorno intero nascondeva "Naviga"
function tappeHTML(d, i) {
  const s = sosta(i), alGiorno = (j, testo, cls) => `<a class="${cls}" href="#programma" data-act="open-day" data-i="${i}"${j == null ? '' : ` data-j="${j}"`}>${testo}</a>`;
  const riga = (cls, ora, nome, url, chi) => `<li class="${cls}"><div>${ora ? `<span class="t">${esc(ora)}</span> ` : ''}${nome}</div><a class="nav" href="${esc(url)}" target="_blank" rel="noopener" aria-label="Naviga: ${esc(chi)}">Naviga →</a></li>`;
  return `<div class="day"><div class="dayin"><h3>Giorno ${i + 1} · ${esc(d.t)}</h3><p class="sub">${fmtD(d.d)}</p>
  <ol class="stops brevi">${d.stops.map((x, j) => riga((x.opt ? 'opt' : '') + (stamp(i, j) ? ' seen' : ''), x.h, alGiorno(j, `<span class="n">${esc(x.n)}</span>${x.opt ? ' <span class="tag opt">facoltativa</span>' : ''}`, 'tappa'), gnav(dove(x), d), x.n)).join('')}
  ${d.base ? riga('base', '', `<span class="n">${s?.x && !s.diverso ? esc(s.x.nome) : `Notte ${prepA(d.base)} ${esc(d.base)}`}</span>`, s?.x && !s.diverso ? casaMaps(s) : gnav(d.ll, d), s?.x && !s.diverso ? s.x.nome : d.base) : ''}</ol>
  ${d.strada === false ? '' : `<a class="btn sec wide" href="${routeURL(i)}" target="_blank" rel="noopener">Percorso in Google Maps</a>`}${alGiorno(null, `Tutto il giorno ${i + 1}${d.stops.some(x => x.avv) ? ', con gli avvisi' : ''} →`, 'btn ghost wide')}</div></div>`;
}
function renderMap() {
  const c = $('#mchips');
  c.innerHTML = `<button type="button" data-act="msel" data-i="" aria-pressed="${msel == null}">Tutto</button>` + DAYS.map((d, i) => inMappa(i) ? `<button type="button" data-act="msel" data-i="${i}" aria-pressed="${msel === i}">${siglaDi(i)}<span class="sr">, giorno ${i + 1}: ${esc(d.t)}</span></button>` : '').join('');
  const mio = c.querySelector('[aria-pressed=true]'); if (mio && (mio.offsetLeft < c.scrollLeft || mio.offsetLeft + mio.offsetWidth > c.scrollLeft + c.clientWidth)) c.scrollLeft = mio.offsetLeft - (c.clientWidth - mio.offsetWidth) / 2;   // il giorno scelto si vede nella fila
  const m = $('#map'), w = m.parentElement.clientWidth || Math.min(innerWidth, 640), tmp = document.createElement('div');
  // Un Paese lungo (Finlandia, Norvegia) uscirebbe dallo schermo: il disegno sta tutto in vista, e i nomi si misurano su quanto è largo davvero
  const disegna = w => { tmp.innerHTML = mapSVG(msel, null, w); return tmp.firstElementChild; }, alto = Math.max(innerHeight * (innerWidth < 900 ? .6 : .8), 340);
  let s = disegna(w); const [, , vw, vh] = s.getAttribute('viewBox').split(' '), stretta = w * vh / vw > alto, largo = alto * vw / vh; if (stretta) s = disegna(largo);
  m.style.width = stretta ? Math.round(largo) + 'px' : ''; m.parentElement.classList.toggle('stretta', stretta);
  m.setAttribute('viewBox', s.getAttribute('viewBox')); m.innerHTML = s.innerHTML;
  const live = mapLive() && gmState !== 'fail';
  mapTesti();
  if (live) renderLiveMap(); else { $('#gmap').hidden = true; m.style.display = ''; }
  $('#mlist').innerHTML = msel == null ? '' : tappeHTML(DAYS[msel], msel);
}
// Le parole sotto la mappa: seguono quella che si vede davvero
function mapTesti() {
  const live = mapLive() && gmState !== 'fail';
  if (!mapLive()) $('#gmnote').hidden = true;
  $('#mlegend').textContent = live
    ? 'Pizzica per ingrandire, trascina con due dita per inclinare, "3D" per vedere montagne e fiordi. Arancio: dove si dorme. Blu: tappe (gialle se timbrate, azzurre se facoltative). Tocca una tappa per i dettagli e "Portami lì".'
    : 'Quadrati arancio: dove si dorme. Punti blu: tappe. Punti gialli: tappe già timbrate. La linea tratteggiata collega le tappe in ordine, non segue le strade. Tocca un giorno per ingrandire.';
  $('#mmode').innerHTML = webglOK() ? `<button class="lnk" type="button" data-act="mapmode">${live ? 'Usa la mappa semplice (funziona anche senza rete)' : mapLive() ? 'Riprova la mappa interattiva' : 'Usa la mappa interattiva'}</button>` : '';
}

// ——— Immagine da storia (1080×1920) da condividere su Instagram o WhatsApp ———
async function storyShare({ img, kicker, title, line, file, cr }) {
  toast('Preparo l\'immagine…');
  try {
    await Promise.all(['800 92px Montserrat', '700 40px Montserrat', '600 52px Caveat'].map(f => document.fonts.load(f).catch(() => {})));
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const load = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
    x.fillStyle = '#0d2233'; x.fillRect(0, 0, W, H);
    if (img) { const p = await load(img).catch(() => load(Foto.dopo(img))), sc = Math.max(W / p.width, H / p.height), w = p.width * sc, h = p.height * sc; x.drawImage(p, (W - w) / 2, (H - h) / 2, w, h); }
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,20,30,.55)'); g.addColorStop(.22, 'rgba(8,20,30,0)'); g.addColorStop(.5, 'rgba(8,20,30,.1)'); g.addColorStop(1, 'rgba(8,20,30,.92)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    try { const lg = await load('icons/logo.png'); x.save(); x.beginPath(); x.arc(130, 150, 62, 0, 7); x.clip(); x.drawImage(lg, 68, 88, 124, 124); x.restore(); } catch (e) {}
    x.fillStyle = '#fff'; x.font = '800 44px Montserrat, sans-serif'; x.textBaseline = 'middle'; x.fillText(T.titolo, 222, 132);
    x.font = '600 34px Montserrat, sans-serif'; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(T.motto || '', 222, 182);
    const wrap = (t, max) => { const out = []; let ln = ''; for (const w of String(t).split(' ')) { const tr = ln ? ln + ' ' + w : w; if (x.measureText(tr).width > max && ln) { out.push(ln); ln = w; } else ln = tr; } if (ln) out.push(ln); return out; };
    x.textBaseline = 'alphabetic'; let y = H - 230;
    x.font = '600 40px Montserrat, sans-serif'; const L3 = line ? wrap(line, W - 160) : [];
    x.font = '800 96px Montserrat, sans-serif'; const L2 = wrap(title, W - 160);
    y -= L3.length * 56 + L2.length * 108;
    x.fillStyle = '#ffd7b8'; x.font = '600 58px Caveat, cursive'; x.fillText(kicker, 80, y - 40);
    x.fillStyle = '#fff'; x.font = '800 96px Montserrat, sans-serif'; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 24;
    L2.forEach(l => { y += 108; x.fillText(l, 80, y); }); x.shadowBlur = 0;
    x.font = '600 40px Montserrat, sans-serif'; x.fillStyle = 'rgba(255,255,255,.92)'; y += 20; L3.forEach(l => { y += 56; x.fillText(l, 80, y); });
    x.fillStyle = '#e4682b'; x.fillRect(80, H - 150, 120, 10);
    if (cr) { x.font = '400 24px "Open Sans", sans-serif'; x.fillStyle = 'rgba(255,255,255,.7)'; x.textAlign = 'right'; x.fillText(`Foto: ${cr.a} · ${cr.l}`.slice(0, 80), W - 60, H - 60); x.textAlign = 'left'; }
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), f = new File([blob], (file || 'storia') + '.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: T.titolo }); } catch (e) { if (e.name === 'NotAllowedError') storyPronta(f); else if (e.name !== 'AbortError') throw e; } }
    else { const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Immagine salvata: la trovi nei download'); }
  } catch (e) { console.warn(e); toast('Non sono riuscito a preparare l\'immagine'); }
}
// iPhone apre il menu solo subito dopo un tocco: se preparare l'immagine ha richiesto troppo, si tocca ancora
function storyPronta(f) {
  sheet('L\'immagine è pronta', '<button class="btn wide" type="button" data-manda>Salva o manda</button>', { mount: (b, chiudi) => { b.querySelector('[data-manda]').onclick = () => navigator.share({ files: [f], title: T.titolo }).then(chiudi, e => { if (e.name !== 'AbortError') toast('Non si apre: riprova'); }); } });
}
// La storia di un luogo, da Scopri
const storyPlace = k => { const s = SC.find(x => x.k === k); if (s) storyShare({ img: imgURL(s.k), kicker: `Giorno ${s.day + 1} · ${s.hook}`, title: s.n, file: s.k, cr: s.cr }); };
// Il nome dei file che si salvano (PDF e calendario): il titolo senza virgole, apostrofi e spazi
const nomeFile = est => T.titolo.toLowerCase().replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '') + '.' + est;
// ——— Il viaggio in PDF: si prepara sul telefono. Le parti pesanti (pdf.js e la libreria) si caricano solo qui ———
const script = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); ko(new Error(src)); }; document.head.appendChild(s); });
function pdfPronto(box, blob, nome) {
  const f = new File([blob], nome, { type: 'application/pdf' }), url = URL.createObjectURL(blob), manda = navigator.canShare?.({ files: [f] });
  // iPhone apre il menu per salvare o mandare solo subito dopo un tocco: per questo c'è un pulsante, e non parte da solo
  box.innerHTML = `<p><b>Il PDF è pronto</b> <span class="mute">(${(blob.size / 1048576).toLocaleString('it-IT', { maximumFractionDigits: 1 })} MB)</span></p><div class="row">${manda ? '<button class="btn" type="button" data-manda>Salva o manda</button>' : ''}<a class="btn${manda ? ' sec' : ''}" href="${url}" download="${esc(nome)}">Scarica</a></div>`;
  if (manda) box.querySelector('[data-manda]').onclick = () => navigator.share({ files: [f], title: T.titolo }).catch(e => { if (e.name !== 'AbortError') toast('Non si apre: prova con "Scarica"'); });
}
function pdfSheet() {
  sheet('Il viaggio in PDF', `<p>Copertina, mappa, tutti i giorni, cose da prenotare e numeri utili: da stampare o da tenere sul telefono.</p>${T.creato ? '<p class="small mute">C\'è anche il link del viaggio: chi riceve il PDF può aprirlo.</p>' : ''}<div id="pdf-b" role="status"><p class="mute">Preparo il PDF…</p></div>`, {
    mount: async b => {
      const box = b.querySelector('#pdf-b');
      try {
        if (!window.jspdf) await script('vendor/jspdf-4.2.1/jspdf.umd.min.js');
        if (!window.creaPDF) await script('pdf.js');
        const blob = await creaPDF({ T, SC, link: new URL(location.search || './', location.href).href, img: imgURL, mapSVG: w => mapSVG(null, 'hero', w), percorso: routeURL, letto: lettoRighe, todo: [...gruppiTodo(), ...ricontrollaPDF()], prepA, data: fmtD, date: dayRange(), km: kmFmt, kmTot: kmTot() });
        pdfPronto(box, blob, nomeFile('pdf'));
      } catch (e) { console.warn(e); box.innerHTML = '<p class="avv">Non riesco a preparare il PDF. La prima volta serve la connessione: controllala e riprova.</p>'; }
    }
  });
}
// ——— Il manifesto (ricordo.js): un foglio da appendere, da mandare o da stampare, con la strada del viaggio sulla foto. C'è dal primo giorno ———
let manifesto = {};   // come lo si è lasciato, finché la pagina resta aperta
function manifestoSheet() {
  const L = [...SC].sort((a, b) => a.day - b.day), notti = DAYS.filter(d => d.base || d.notte).length; let mia = manifesto.mia, k = manifesto.k || (L.find(s => s.k === T.copertina) || L[0])?.k, scuro = !!manifesto.scuro;
  sheet('Il manifesto del viaggio', `<div class="ricordo manifesto" role="status"><p class="mute">Preparo il manifesto…</p></div>
  <fieldset class="parti sfondo"><legend>Sfondo</legend>${pillole('radio', 'fondo', [['', 'Bianco, da stampare'], ['sera', 'Scuro']], v => !!v === scuro)}</fieldset>
  <h4>La foto</h4><p class="tue"><button class="btn sec" type="button" data-mie>Metti una tua foto</button><input type="file" accept="image/*" hidden></p><p class="small mute">La tua foto resta su questo telefono: serve solo per il manifesto, e l'app non la salva.</p>
  <div class="francobolli">${L.map(s => `<button type="button" data-k="${s.k}"><img src="${imgURL(s.k, true)}" alt="" loading="lazy"><span>${esc(s.n)}</span></button>`).join('')}</div>`, {
    mount: b => {
      const box = b.querySelector('.ricordo'), pulsante = b.querySelector('[data-mie]'), file = b.querySelector('[type=file]'); let giro = 0, url = [];
      const fai = async () => {
        const io = ++giro; manifesto = { k, mia, scuro }; b.querySelectorAll('.francobolli button').forEach(q => q.setAttribute('aria-pressed', !mia && q.dataset.k === k));
        try {
          if (!window.creaManifesto) await script('ricordo.js');
          const s = L.find(s => s.k === k), numeri = [`${DAYS.length} giorni`, `${notti} ${notti === 1 ? 'notte' : 'notti'}`, kmTot() && `${kmFmt(kmTot())} km in auto`].filter(Boolean);
          const { blob, pdf, foto } = await creaManifesto({ sopra: (T.slogan || [])[0] || T.motto || '', titolo: T.titolo, quando: dateCorte(), numeri, giorni: DAYS.map(d => d.t), foto: mia ? { foto: mia } : { src: imgURL(k), cr: s?.cr }, scuro, mappa: (w, forma) => mapSVG(null, 'ricordo', w, forma) });
          if (io !== giro || !box.isConnected) return;
          url.forEach(u => URL.revokeObjectURL(u)); url = [blob, pdf].map(x => URL.createObjectURL(x));
          const F = [['jpg', blob], ['pdf', pdf]].map(([e, x]) => new File([x], nomeFile(e).replace(/\.\w+$/, m => '-manifesto' + m), { type: x.type })), manda = F.map(f => navigator.canShare?.({ files: [f] }));
          box.innerHTML = `<img src="${url[0]}" width="2480" height="3507" alt="${esc(`${T.titolo}, ${dateCorte()}: la strada del viaggio sulla mappa, e i titoli dei ${DAYS.length} giorni`)}"><div class="row">${F.map((f, i) => manda[i] ? `<button class="btn${i ? ' sec' : ''}" type="button" data-manda="${i}">${i ? 'PDF da stampare' : 'Salva o manda'}</button>` : `<a class="btn${i ? ' sec' : ''}" href="${url[i]}" download="${esc(f.name)}">${i ? 'PDF da stampare' : 'Scarica l\'immagine'}</a>`).join('')}</div><p class="small mute">Il PDF è un foglio A3. Su un A4 si stampa bene lo stesso, scegliendo «adatta alla pagina».${foto ? '' : ' La foto non si è caricata: con la connessione riapri, e c\'è.'}</p>`;
          box.querySelectorAll('[data-manda]').forEach(q => q.onclick = () => navigator.share({ files: [F[q.dataset.manda]], title: T.titolo }).catch(e => { if (e.name !== 'AbortError') toast('Non si apre: riprova'); }));
        } catch (e) { console.warn(e); if (io === giro) box.innerHTML = '<p class="avv">Non riesco a preparare il manifesto. Controlla la connessione e riprova.</p>'; }
      };
      b.addEventListener('click', e => { const q = e.target.closest('.francobolli button')?.dataset.k; if (q && (mia || q !== k)) { mia = null; k = q; fai(); } });
      b.querySelector('.sfondo').onchange = e => { scuro = !!e.target.value; fai(); };
      pulsante.onclick = () => file.click();
      file.onchange = async () => { const x = file.files[0]; file.value = ''; if (!x) return; pulsante.disabled = true; try { if (x.type === 'image/svg+xml') throw 0; mia = await riduci(x, 2400); await fai(); box.scrollIntoView({ behavior: morbido(), block: 'start' }); } catch (e) { toast('La foto non si apre: prova con un\'altra'); } pulsante.disabled = false; };
      fai();
    }
  });
}
// ——— L'immagine ricordo (ricordo.js): dall'ultimo giorno in poi, anche mentre si aspetta il volo. Il percorso, i giorni e tre dei luoghi segnati come visti, che si possono cambiare ———
// "3-13 luglio 2027", "28 giugno - 8 luglio 2027": senza i giorni della settimana, che in un ricordo non servono
function dateCorte() {
  const [a, b] = [pd(T.start), pd(T.end)], anno = a.getFullYear() !== b.getFullYear(), mese = anno || a.getMonth() !== b.getMonth(), f = (d, o) => d.toLocaleDateString('it-IT', o);
  return `${f(a, { day: 'numeric', ...(mese && { month: 'long' }), ...(anno && { year: 'numeric' }) })}${mese ? ' – ' : '–'}${f(b, { day: 'numeric', month: 'long', year: 'numeric' })}`;
}
// Le foto di chi viaggia: piccole copie, finché la pagina resta aperta. Non si salvano. Ridisegnarle toglie anche quello che una foto porta scritto dentro, come il posto dove è stata scattata
const mieFoto = []; let ricordate = [];   // ricordate: le tre scelte l'ultima volta
const riduci = (file, lato = 900) => new Promise((ok, ko) => {
  const u = URL.createObjectURL(file), i = new Image(), fine = () => URL.revokeObjectURL(u);
  i.onload = () => { const q = Math.min(1, lato / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * q); c.height = Math.round(i.naturalHeight * q); if (!c.width || !c.height) return ko(fine()); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); fine(); ok(c); };
  i.onerror = () => ko(fine()); i.src = u;
});
function ricordoSheet() {
  const visti = passport().seen, ordine = [...SC].sort((a, b) => a.day - b.day), L = ordine.filter(s => visti.some(v => v.foto === s.k)), scelta = L.length ? L : ordine, uno = T.creato && Viaggi.mio(T.id)?.v?.persone === 1, notti = DAYS.filter(d => d.base || d.notte).length;
  // Tre sparsi nel viaggio: uno all'inizio, uno a metà, uno alla fine. Chi riapre ritrova la sua scelta
  let prese = ricordate.filter(k => mieFoto.some(m => m.k === k) || scelta.some(s => s.k === k)); if (!prese.length) prese = [...new Set([0, .5, 1].map(q => Math.round(q * (scelta.length - 1))))].map(i => scelta[i]?.k).filter(Boolean);
  const numeri = [[DAYS.length, 'giorni'], (!kmTot() || !visti.length) && [notti, notti === 1 ? 'notte' : 'notti'], kmTot() && [kmFmt(kmTot()), 'km in auto'], visti.length && [visti.length, visti.length === 1 ? 'luogo visto' : 'luoghi visti']].filter(Boolean).map(([n, t]) => [String(n), t]);
  sheet('Il ricordo del viaggio', `<div class="ricordo" role="status"><p class="mute">Preparo l'immagine…</p></div>
  <p class="tue"><button class="btn sec" type="button" data-mie>Metti le tue foto</button><input type="file" accept="image/*" multiple hidden></p><p class="small mute">Le tue foto restano su questo telefono: servono solo per quest'immagine, e l'app non le salva.</p>
  <div class="francobolli mie" hidden></div>
  ${scelta.length > 1 ? `<h4>${L.length ? 'I luoghi che avete visto' : 'I luoghi del viaggio'}</h4><p class="small mute">Nell'immagine ne stanno tre: tocca quelli che vuoi.${L.length ? '' : ' Se segnate i luoghi che avete visto, qui restano solo quelli e l\'immagine dice quanti sono.'}</p><div class="francobolli">${scelta.map(s => `<button type="button" data-k="${s.k}"><img src="${imgURL(s.k, true)}" alt="" loading="lazy"><span>${esc(s.n)}</span></button>`).join('')}</div>` : ''}`, {
    mount: b => {
      const box = b.querySelector('.ricordo'), mie = b.querySelector('.mie'), pulsante = b.querySelector('[data-mie]'), file = b.querySelector('[type=file]'); let giro = 0, url;
      const mostra = () => { mie.hidden = !mieFoto.length; mie.innerHTML = mieFoto.map((m, i) => `<button type="button" data-k="${m.k}"><img src="${m.url}" alt=""><span>La tua foto ${i + 1}</span></button>`).join(''); };
      // Più di tre: lascia il posto la prima tra quelle dell'app, poi la prima
      const metti = k => { prese = [...prese, k]; if (prese.length > 3) { const via = prese.findIndex(z => z !== k && !mieFoto.some(m => m.k === z)); prese.splice(Math.max(via, 0), 1); } };
      const segna = () => b.querySelectorAll('.francobolli button').forEach(q => q.setAttribute('aria-pressed', prese.includes(q.dataset.k)));
      const fai = async () => {
        const io = ++giro; segna(); ricordate = prese;
        try {
          if (!window.creaRicordo) await script('ricordo.js');
          const { blob, foto } = await creaRicordo({ sopra: uno ? 'Il mio viaggio' : 'Il nostro viaggio', titolo: T.titolo, sotto: [T.motto, dateCorte()].filter(Boolean), mappa: (w, forma) => mapSVG(null, 'ricordo', w, forma), numeri, luoghi: [...mieFoto.filter(m => prese.includes(m.k)).map(m => ({ foto: m.tela })), ...scelta.filter(s => prese.includes(s.k)).map(s => ({ src: imgURL(s.k), n: s.n, cr: s.cr }))] });
          if (io !== giro || !box.isConnected) return;   // intanto si è scelta un'altra foto, o si è chiuso
          const nome = nomeFile('jpg'), f = new File([blob], nome, { type: 'image/jpeg' }), manda = navigator.canShare?.({ files: [f] }); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
          box.innerHTML = `<img src="${url}" width="1080" height="1920" alt="${esc(`${T.titolo}, ${dateCorte()}: la mappa del percorso, ${numeri.map(n => n.join(' ')).join(', ')}`)}"><div class="row">${manda ? '<button class="btn" type="button" data-manda>Salva o manda</button>' : ''}<a class="btn${manda ? ' sec' : ''}" href="${url}" download="${esc(nome)}">Scarica</a></div>${foto < prese.length ? `<p class="small mute">${foto ? 'Qualche foto non si è caricata' : 'Le foto non si sono caricate'}: con la connessione riapri, e ci sono.</p>` : ''}`;
          if (manda) box.querySelector('[data-manda]').onclick = () => navigator.share({ files: [f], title: T.titolo }).catch(e => { if (e.name !== 'AbortError') toast('Non si apre: prova con "Scarica"'); });
        } catch (e) { console.warn(e); if (io === giro) box.innerHTML = '<p class="avv">Non riesco a preparare l\'immagine. Controlla la connessione e riprova.</p>'; }
      };
      // Una resta sempre
      b.addEventListener('click', e => { const k = e.target.closest('.francobolli button')?.dataset.k; if (!k) return; if (!prese.includes(k)) metti(k); else if (prese.length > 1) prese = prese.filter(z => z !== k); else return; fai(); });
      pulsante.onclick = () => file.click();
      file.onchange = async () => {
        const L = [...file.files].slice(0, 12); file.value = ''; if (!L.length) return;
        pulsante.disabled = true; let no = 0; const nuove = [];
        // Una alla volta: quelle dei telefoni nuovi sono grandi
        for (const f of L) try { if (f.type === 'image/svg+xml') throw 0; const tela = await riduci(f), k = 'mia-' + (mieFoto.length + 1); mieFoto.push({ k, tela, url: tela.toDataURL('image/jpeg', .7) }); nuove.push(k); } catch (e) { no++; }
        pulsante.disabled = false; pulsante.textContent = mieFoto.length ? 'Aggiungi altre foto' : 'Metti le tue foto'; if (no) toast(no === 1 ? 'Una foto non si apre: prova con un\'altra' : `${no} foto non si aprono: prova con altre`);
        if (!nuove.length) return; nuove.slice(0, 3).forEach(metti); mostra(); await fai(); box.scrollIntoView({ behavior: morbido(), block: 'start' });
      };
      mostra(); if (mieFoto.length) pulsante.textContent = 'Aggiungi altre foto';
      fai();
    }
  });
}
function tzOffset(t, tz) {
  if (T.utc != null && !tz) return T.utc * 36e5;
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz || T.tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(t));
  const g = k => +p.find(x => x.type === k).value;
  return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - t;
}
// Ora "da orologio" nel fuso del viaggio (es. 20:00 a destinazione) -> istante
function zoned(ds, hm, tz) {
  const [y, m, d] = ds.split('-').map(Number), [H, M] = String(hm).split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, H, M || 0); let t = guess - tzOffset(guess, tz);
  const o2 = tzOffset(t, tz); if (guess - o2 !== t) t = guess - o2;
  return t;
}
// ——— Il viaggio nel calendario del telefono: un evento per giorno, più la partenza ———
// Il codice del viaggio apre il viaggio: nel file, che finisce in calendari di altri, va solo la sua impronta. È sempre la stessa, così importarlo due volte non raddoppia i giorni
// I promemoria per il calendario, solo di quello che non è ancora segnato: una settimana prima di ogni data scritta (tre giorni prima di quella in cui si comincia a prenotare, che è circa), un mese prima del viaggio quello che resta, una settimana prima tutto
function promemoria() {
  const sposta = (ds, n) => { const p = pd(ds); p.setDate(p.getDate() + n); return iso(p); }, oggi = today(), domani = sposta(oggi, 1), M = mancaTodo(true), notti = x => x[0].startsWith('notte-') ? x[2].replace(/^.*?(Dal(?:l'| )[^,]*).*$/, (_, d) => ', ' + d.replace('D', 'd')) : '', righe = (L, d) => L.map(x => `- ${x[1]}${notti(x)}${x[3]?.apre > d ? ` (da circa ${il(x[3].apre)})` : ''}`).join('\n'), P = [];
  if (phase() !== 'pre') return P;
  for (const { x, d, apre } of scade(M)) if (d) { const prima = sposta(d, apre ? -3 : -7); P.push({ k: 'e-' + x[0], d: prima > oggi ? prima : domani, t: `${apre ? 'Si prenota da circa' : 'Da prenotare entro'} ${il(d)}: ${cosa(x)}`, p: x[2] }); }
  const resto = M.filter(x => x[3]?.q !== 'fine'), mese = sposta(T.start, -30), settimana = sposta(T.start, -7);
  if (mese > oggi && resto.length) P.push({ k: 'p30', d: mese, t: `${T.titolo}: manca un mese`, p: 'Da prenotare:\n' + righe(resto, mese) });
  if (settimana > oggi && M.length) P.push({ k: 'p7', d: settimana, t: `${T.titolo}: manca una settimana`, p: 'Da fare o ricontrollare:\n' + righe(M, settimana) });
  return P;
}
async function calendarExport() {
  const pad = n => String(n).padStart(2, '0'), d8 = ds => ds.replace(/-/g, '');
  const utc = ms => { const d = new Date(ms); return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`; };
  const txt = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, m => '\\' + m);
  // Una riga di calendario ha al massimo 75 byte, e una lettera accentata ne occupa due: si va a capo contando i byte, mai a metà di una lettera
  const byte = c => new TextEncoder().encode(c).length;
  const fold = l => { let n = 0, r = ''; for (const c of l) { const b = byte(c); if (n + b > 74) { r += '\r\n '; n = 1; } r += c; n += b; } return r; };
  const next = ds => { const [y, m, d] = ds.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10); };
  const uid = T.creato ? (await Database.impronta(T.id)).slice(0, 16) : T.id;
  const now = utc(Date.now()), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//I Viaggi di Daniele//Crea Viaggi//IT', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + txt(T.titolo)];
  DAYS.forEach((d, i) => {
    const stops = d.stops.map(x => (x.h ? x.h + ' ' : '') + x.n).join('\n');
    L.push('BEGIN:VEVENT', `UID:${uid}-g${i}@viaggi`, 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d8(d.d), 'DTEND;VALUE=DATE:' + d8(next(d.d)),
      'SUMMARY:' + txt(`${T.titolo} · G${i + 1} ${d.t}`), 'DESCRIPTION:' + txt(stops + (d.base ? `\nSi dorme ${prepA(d.base)} ${d.base}` : d.notte ? '\nNotte ' + d.notte : '')), ...(d.base ? ['LOCATION:' + txt([d.base, T.paese].filter(Boolean).join(', '))] : []), 'TRANSP:TRANSPARENT', 'END:VEVENT');
    const r = d.rit;
    if (r && r.h) { const st = zoned(d.d, r.h, d.tz); L.push('BEGIN:VEVENT', `UID:${uid}-r${i}@viaggi`, 'DTSTAMP:' + now, 'DTSTART:' + utc(st), 'DTEND:' + utc(st + 15 * 6e4), 'SUMMARY:' + txt('Partenza: ' + d.t), 'DESCRIPTION:' + txt(r.dove || ''), 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt('Partenza tra 30 minuti'), 'END:VALARM', 'END:VEVENT'); }
  });
  // Chi parte dall'Italia un giorno prima, o due, ha impegnato anche quelli
  if (T.via) L.push('BEGIN:VEVENT', `UID:${uid}-via@viaggi`, 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d8(T.via.date[0]), 'DTEND;VALUE=DATE:' + d8(next(T.via.date[T.via.date.length - 1])), 'SUMMARY:' + txt(`${T.titolo} · Partenza dall'Italia${T.via.date.length > 1 ? ' ' + T.via.detto : ''}`), 'TRANSP:TRANSPARENT', 'END:VEVENT');
  for (const p of promemoria()) L.push('BEGIN:VEVENT', `UID:${uid}-${p.k}@viaggi`, 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d8(p.d), 'DTEND;VALUE=DATE:' + d8(next(p.d)), 'SUMMARY:' + txt(p.t), 'DESCRIPTION:' + txt(p.p), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(p.t), 'END:VALARM', 'END:VEVENT');
  L.push('END:VCALENDAR');
  const blob = new Blob([L.map(fold).join('\r\n')], { type: 'text/calendar;charset=utf-8' }), u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = nomeFile('ics'); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000);
  toast(phase() === 'pre' && mancaTodo().length ? 'Apri il file: nel calendario vanno i giorni e quello che manca' : 'Apri il file per aggiungere i giorni al calendario');
}

// ——— SCOPRI: foto vere dei luoghi ———
let scTarget = null;
const shareSVG = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const heartSVG = f => `<svg viewBox="0 0 24 24" width="14" height="14" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.3 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.7 0 5.9 3.8 4.5 7.2C19.5 16.4 12 21 12 21z"/></svg>`;
// I giorni che hanno un luogo, nell'ordine della pagina. In viaggio si comincia da oggi, e quelli passati vanno in fondo
const giorniAlbum = () => { const G = [...new Set(SC.map(s => s.day))].sort((a, b) => a - b), o = phase() === 'during' ? dayIdx(today()) : -1; return { poi: G.filter(g => g >= o), passati: G.filter(g => g < o) }; };
const giorniScopri = G => G.length < 3 ? '' : `<div class="chips fissi" role="group" aria-label="Vai ai luoghi di un giorno">${G.map(g => `<button type="button" data-act="sc-giorno" data-i="${g}">${siglaDi(g)}<span class="sr">, giorno ${g + 1}: ${esc(DAYS[g].t)}</span></button>`).join('')}</div>`;
// I pulsanti che restano in alto mentre si scorre (i giorni in Scopri, le parti di Info): si accende quello del pezzo che si sta leggendo, e la fila scorre fino a lì.
// pezzi: gli elementi nell'ordine della pagina; suo: da un pezzo al suo pulsante. Vale l'ultimo pezzo già salito sopra una riga a due quinti dello schermo: l'osservatore guarda da lì in su, senza fine
const osservatori = {};
// Il pulsante appena toccato resta acceso finché non si scorre: l'ultimo pezzo della pagina può essere troppo basso per arrivare fin lassù
let scelto = null; ['wheel', 'touchmove', 'keydown'].forEach(t => addEventListener(t, () => { scelto = null; }, { passive: true }));
const accendi = b => { const fila = b.parentNode; fila.querySelector('[aria-current]')?.removeAttribute('aria-current'); b.setAttribute('aria-current', 'true'); fila.scrollLeft = b.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2; };
function segui(sez, pezzi, suo) {
  osservatori[sez]?.disconnect(); const fila = $(`#v-${sez} .fissi`); if (!fila) return;
  const L = [...pezzi], passati = new Set();
  osservatori[sez] = new IntersectionObserver(X => {
    X.forEach(x => passati[x.isIntersecting ? 'add' : 'delete'](x.target));
    const alto = e => e.getBoundingClientRect().top, u = L.findLast(e => passati.has(e)), p = u && L.find(e => passati.has(e) && Math.abs(alto(e) - alto(u)) < 4), b = scelto && fila.contains(scelto) ? scelto : p ? suo(p) : null;   // due giorni sulla stessa riga (computer): il primo
    if (!b) fila.querySelector('[aria-current]')?.removeAttribute('aria-current'); else if (!b.hasAttribute('aria-current')) accendi(b);
  }, { rootMargin: '99999px 0px -60% 0px' });
  L.forEach(e => osservatori[sez].observe(e));
}
// ——— ASCOLTA (voce.js): le frasi, i luoghi e la giornata letti dalla voce che il telefono ha già. Senza una voce per quella lingua il pulsante non c'è ———
// k: f:numero della frase, l:la foto di un luogo, g:numero del giorno
const voceSVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/></svg>';
const ascoltaHTML = (k, lingua, testo, { cls = 'lnk scrivi', nome = '' } = {}) => { if (!Voce.puo(lingua)) return ''; const si = Voce.chi() === k; return `<button class="${cls} ascolto" type="button" data-act="ascolta" data-k="${esc(k)}" aria-pressed="${si}"${nome ? ` aria-label="${esc(nome)}"` : ''}>${voceSVG}${testo ? `<span data-dice="${esc(testo)}">${si ? 'Ferma' : testo}</span>` : ''}</button>`; };
const linguaDi = ([a, b]) => Voce.lingua(T.lingua, a, b), ascoltaGiorno = i => ascoltaHTML('g:' + i, 'it', 'Ascolta la giornata');
// Di uno spostamento si dice solo il nome: orari e avvisi si leggono, e cambiano
function daAscoltare(k) {
  const x = k.slice(2), it = t => [t, 'it'], punto = t => /[.!?»]$/.test(t) ? t : t + '.';
  if (k[0] === 'f') { const f = T.frasi[x]; return f ? [[Voce.daDire(f[0]), linguaDi(f)]] : []; }
  if (k[0] === 'l') { const s = SC.find(s => s.k === x); return s ? [it(punto(s.n)), it(s.txt), ...DAYS[s.day].stops.filter(y => y.foto === s.k && y.avv).slice(0, 1).map(y => it('Attenzione: ' + y.avv))] : []; }
  const d = DAYS[x]; return d ? [it(`Giorno ${+x + 1}. ${punto(d.t)}`), ...d.stops.map(s => it(`${s.h ? `Alle ${s.h}: ` : ''}${punto(s.n)}${SPOSTA.includes(s.c) ? '' : ` ${s.opt ? 'È facoltativa. ' : ''}${s.p || ''}`}`)), ...(d.base ? [it(`Si dorme ${prepA(d.base)} ${d.base}.`)] : [])] : [];
}
const vociViste = () => document.querySelectorAll('.ascolto').forEach(b => { const si = Voce.chi() === b.dataset.k, t = b.querySelector('[data-dice]'); b.setAttribute('aria-pressed', si); if (t) t.textContent = si ? 'Ferma' : t.dataset.dice; });
function ascolta(k) { if (Voce.chi() === k) Voce.ferma(); else if (!Voce.leggi(k, daAscoltare(k), { lento: k[0] === 'f', quando: vociViste })) toast('La voce del telefono non risponde'); vociViste(); }
{ let c = Voce.puo('it'); Voce.pronte(() => { const ora = Voce.puo('it'); if (ora !== c || curView === 'info') { c = ora; schedule(); } }); }
// Scopri è un album: le foto grandi, una pagina per giorno, e del luogo solo il nome. Il resto si apre toccando la foto (luogoSheet)
const quandoAlbum = g => { const n = phase() === 'during' ? g - dayIdx(today()) : NaN; return n === 0 ? 'Oggi' : n === 1 ? 'Domani' : `Giorno ${g + 1}`; };
const fotoAlbum = (s, subito) => { const mia = !!Store.get('attese', s.k); return `<article class="sc${mia ? ' mia' : ''}" id="sc-${s.k}"><div class="scimg"><img src="${imgURL(s.k)}" alt="" ${subito ? 'fetchpriority="high"' : 'loading="lazy"'} width="${s.w}" height="${s.h}"></div><h4><button type="button" data-act="luogo" data-k="${s.k}">${esc(s.n)}</button></h4>${mia ? `<span class="cuoricino">${heartSVG(true)}<span class="sr">Non vedo l'ora</span></span>` : ''}</article>`; };
const paginaAlbum = (g, n) => { const L = SC.filter(s => s.day === g), q = quandoAlbum(g); return `<section class="pagina n${Math.min(L.length, 5)}" data-g="${g}"><h3>${q} <small>${q.startsWith('Giorno') ? '' : `giorno ${g + 1}, `}${fmtD(DAYS[g].d)}</small></h3><div class="foto">${L.map((s, i) => fotoAlbum(s, n === 0 && !i)).join('')}</div></section>`; };
function renderScopri() {
  const el = $('#v-scopri'), { poi, passati } = giorniAlbum(), dopo = poi.length ? passati : [], G = poi.length ? poi : passati;
  el.innerHTML = `<div class="schead"><div><h2>${phase() === 'post' ? 'I luoghi del viaggio' : 'Dove andiamo'}</h2><p class="mute">${SC.length} luoghi in ${DAYS.length} giorni. Tocca una foto per saperne di più.</p></div><button class="btn sec chiediqui" type="button" data-act="domanda" aria-label="Chiedi al viaggio"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>Chiedi</button></div>${giorniScopri([...poi, ...passati])}
  <div class="album">${G.slice(0, 2).map(paginaAlbum).join('')}<div data-libro></div>${G.slice(2).map(g => paginaAlbum(g)).join('')}${dopo.length ? `<h2 class="passati">I giorni passati</h2>${dopo.map(g => paginaAlbum(g)).join('')}` : ''}</div>
  <details class="road" id="crediti"><summary><span><b>Chi ha fatto le foto</b><small>Autori e licenze di tutte le ${SC.length} foto</small></span></summary><div class="rbody"><ul class="autori">${SC.map(s => `<li><b>${esc(s.n)}</b> ${credit(s)}</li>`).join('')}</ul></div></details>`;
  segui('scopri', el.querySelectorAll('.pagina'), e => el.querySelector(`.fissi [data-i="${e.dataset.g}"]`));
  if (scTarget) { const k = scTarget, t = $('#sc-' + k); scTarget = null; t && setTimeout(() => { if (curView !== 'scopri') return; t.scrollIntoView({ block: 'center' }); vaiA(t.querySelector('button')); luogoSheet(k); }, 40); }
}
// Un luogo: la foto intera, che cos'è, a che cosa stare attenti. Da qui si sfoglia al precedente e al successivo, nell'ordine del viaggio
function luogoSheet(k) {
  const L = [...SC].sort((a, b) => a.day - b.day), s = L.find(x => x.k === k); if (!s) return;
  const pagina = s => {
    const d = DAYS[s.day], j = d.stops.findIndex(x => x.foto === s.k), x = d.stops[j] || {}, n = L.indexOf(s), mia = !!Store.get('attese', s.k), vai = (y, verso) => y ? `<button type="button" class="${verso}" data-luogo="${y.k}"><small>${verso === 'sf-prima' ? 'Prima' : 'Dopo'}</small><b>${esc(y.n)}</b></button>` : '<span></span>';
    return `<img class="lfoto" src="${imgURL(s.k)}" alt="${esc(s.n)}" width="${s.w}" height="${s.h}"><p class="credit">${credit(s)}</p>
    <p class="lquando"><span><b>Giorno ${s.day + 1}</b>, ${fmtD(d.d)}</span> <span class="tag fonti">${esc(s.hook)}</span>${livTag(s)}</p><p>${esc(s.txt)}</p>${x.avv ? `<p class="avv"><b>Attenzione:</b> ${esc(x.avv)}</p>` : ''}${consiglio(x.tip)}
    <div class="row">${ascoltaHTML('l:' + s.k, 'it', 'Ascolta', { cls: 'shr' })}<button class="wish" type="button" data-act="wish" data-k="${s.k}" aria-pressed="${mia}">${heartSVG(mia)} Non vedo l'ora</button><button class="shr" type="button" data-act="story" data-k="${s.k}" aria-label="Condividi ${esc(s.n)} come storia">${shareSVG} Condividi</button>${window.Saga?.(s.k) || ''}<a class="btn ghost" href="#programma" data-act="open-day" data-i="${s.day}"${j < 0 ? '' : ` data-j="${j}"`}>Il giorno ${s.day + 1} →</a></div>${fonteHTML(x.fonte, `data-i="${s.day}" data-j="${j}"`)}
    <nav class="sfoglia" aria-label="Altri luoghi">${vai(L[n - 1], 'sf-prima')}${vai(L[n + 1], 'sf-dopo')}</nav>`;
  };
  sheet(s.n, pagina(s), { mount: (b, chiudi) => {
    const w = b.closest('.sheet'), pn = b.closest('.pn'), h = pn.querySelector('.hd h3'); w.classList.add('luogo'); w.dataset.k = s.k;
    b.addEventListener('click', e => {
      const v = e.target.closest('[data-luogo]'); if (e.target.closest('[data-act="open-day"],[data-esp-saga]')) return chiudi(); if (!v) return;   // chi va al giorno o apre il libro lascia il foglio
      const y = L.find(x => x.k === v.dataset.luogo); Voce.ferma(); w.dataset.k = y.k; h.textContent = y.n; pn.setAttribute('aria-label', y.n); b.innerHTML = pagina(y); pn.scrollTop = 0; vaiA(h);
    });
  }, fine: () => {   // chiuso il foglio si è sulla foto dell'ultimo luogo guardato, non del primo
    if (Voce.chi()[0] === 'l') Voce.ferma();
    const k = layer.dataset.luogo; delete layer.dataset.luogo; const t = curView === 'scopri' && k && $(`#sc-${k} button`); if (!t || k === s.k) return;
    t.closest('.sc').scrollIntoView({ block: 'center' }); vaiA(t);
  } });
}

// ——— GIOCHI: tutto su questo telefono, senza classifiche ———
const G = id => Store.get('giochi', id);
const cupSVG = (s = 40, c = '#f6c344') => `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><path d="M14 8h20v8a10 10 0 0 1-20 0z" fill="${c}"/><path d="M14 11H8a6 6 0 0 0 6 8M34 11h6a6 6 0 0 1-6 8" stroke="${c}" stroke-width="3" fill="none"/><rect x="21" y="25" width="6" height="8" fill="${c}"/><rect x="15" y="33" width="18" height="6" rx="2" fill="${c}"/></svg>`;
const flagSVG = `<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path d="M14 6v38" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M15 8h22l-5 7 5 7H15z" fill="#fff"/></svg>`;
const BL = (() => { const L = []; for (let r = 0; r < 4; r++) L.push([0, 1, 2, 3].map(c => r * 4 + c)); for (let c = 0; c < 4; c++) L.push([0, 1, 2, 3].map(r => r * 4 + c)); L.push([0, 5, 10, 15], [3, 6, 9, 12]); return L; })();
const bingoLines = () => BL.filter(l => l.every(i => G('bingo_' + i))).length;
const quizDone = () => T.quiz.map((_, k) => G('quiz_' + k)).filter(Boolean);
// Le missioni, nell'ordine dei giorni. Chi viaggia da solo non ha quelle da fare insieme ("Foto di gruppo…"), se gliene restano altre
const missioni = () => {
  const L = T.missioni.flatMap((m, d) => DAYS[d] ? [['s', 'Insieme'], ['p', 'Per conto tuo']].filter(([k]) => m[k]).map(([k, lab]) => ({ d, k, lab, txt: m[k], id: `mis_${d}_${k}` })) : []), sue = L.filter(m => m.k === 'p');
  return window.Viaggi?.mio(T.id)?.v?.persone === 1 && sue.length ? sue : L;
};
function renderGiochi() {
  const q = quizDone(), ok = q.filter(x => x.ok).length, M = missioni(), oggi = phase() === 'during' && M.find(m => m.d === dayIdx(today()) && !G(m.id)), nb = [...Array(16).keys()].filter(i => G('bingo_' + i)).length, bl = bingoLines(), P = passport();
  $('#v-giochi').innerHTML = `<div class="ghead"><h2>Giochi</h2><p class="mute">Per le ore ${kmTot() ? 'in auto' : 'in viaggio'} e per guardarsi intorno. I risultati restano su questo telefono.</p></div>
  <div class="games">
    ${T.quiz.length ? `<button class="gcard g2" type="button" data-act="g-quiz"><span class="gicon">?</span><span class="gtx"><b>Quiz del viaggio</b><span>${q.length ? `Risposte ${q.length} su ${T.quiz.length}, giuste ${ok}` : `${T.quiz.length} domande: quanto ne sai${phase() === 'pre' ? ' prima di partire' : ''}?`}</span></span></button>` : ''}
    ${M.length ? `<button class="gcard" type="button" data-act="g-mis"><span class="gicon m">${flagSVG}</span><span class="gtx"><b>Missioni</b><span>${oggi ? `Oggi: ${esc(oggi.txt)}` : `${M.filter(m => G(m.id)).length} fatte su ${M.length}: una cosa piccola da fare ogni giorno`}</span></span></button>` : ''}
    ${T.bingo.length >= 16 ? `<button class="gcard" type="button" data-act="g-bingo"><span class="gicon b">${nb}<small>/16</small></span><span class="gtx"><b>Bingo della strada</b><span>${nb ? `${bl} ${bl === 1 ? 'riga completa' : 'righe complete'}` : `${kmTot() ? 'In auto' : 'Dal finestrino e a piedi'}: chi avvista qualcosa tocca la casella`}</span></span></button>` : ''}
    <button class="gcard" type="button" data-act="g-pass"><span class="gicon s">${P.seen.length}<small>/${P.all.length}</small></span><span class="gtx"><b>Passaporto</b><span>I timbri dei luoghi visti${P.badges.length ? `. ${P.badges.filter(b => b.done).length} badge su ${P.badges.length}` : ''}</span></span></button>
  </div>`;
}
function quizSheet() {
  const next = () => T.quiz.findIndex((_, k) => !G('quiz_' + k));
  sheet('Quiz del viaggio', '<div id="q-b"></div>', {
    mount: b => {
      const box = b.querySelector('#q-b'); let primo = true;
      const draw = () => {
        const k = next();
        if (k < 0) {
          const ok = quizDone().filter(x => x.ok).length;
          box.innerHTML = `<div class="gend ok"><b>${ok} giuste su ${T.quiz.length}</b><p>Hai risposto a tutte le domande.</p></div><div class="ft"><button class="btn sec" type="button" data-again>Ricomincia</button></div>`;
          box.querySelector('[data-again]').onclick = () => { T.quiz.forEach((_, n) => Store.del('giochi', 'quiz_' + n)); draw(); };
          return;
        }
        const q = T.quiz[k];
        box.innerHTML = `<p class="small mute">Domanda ${k + 1} di ${T.quiz.length}</p><p class="qq">${esc(q.q)}</p><div class="opts">${q.o.map((o, i) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('')}</div><div data-end role="status"></div>`;
        if (!primo) vaiA(box.querySelector('.qq')); primo = false;
        box.querySelector('.opts').onclick = ev => {
          const x = ev.target.closest('button'); if (!x || x.disabled) return;
          const a = +x.dataset.i, ok = a === q.a;
          box.querySelectorAll('.opts button').forEach(y => { y.disabled = true; if (+y.dataset.i === q.a) y.classList.add('right'); });
          if (!ok) x.classList.add('wrong');
          Store.put('giochi', 'quiz_' + k, { a, ok });
          box.querySelector('[data-end]').innerHTML = `<div class="gend ${ok ? 'ok' : ''}"><b>${ok ? 'Giusto!' : 'Non era questa'}</b>${ok ? '' : `<p>La risposta giusta: <b class="giusta">${esc(q.o[q.a])}</b></p>`}<p>${esc(q.x)}</p></div><div class="ft"><button class="btn" type="button" data-next>Avanti</button></div>`;
          const n = box.querySelector('[data-next]'); n.onclick = draw; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
        };
      };
      draw();
    }
  });
}
function misSheet() {
  const M = missioni(), giorni = [...new Set(M.map(m => m.d))], vai = phase() === 'during' ? giorni.find(d => d >= dayIdx(today())) : null;   // in viaggio il foglio si apre sulle missioni di oggi, o sulle prossime
  const riga = m => { const on = !!G(m.id); return `<li class="${on ? 'done' : ''}"><input type="checkbox" id="${m.id}" data-m="${m.id}" ${on ? 'checked' : ''}><label for="${m.id}"><b>${m.lab}</b><small>${esc(m.txt)}</small></label></li>`; };
  sheet('Missioni', giorni.map(d => `<p class="dh"${d === vai ? ' data-oggi' : ''}><b>${esc(dayLabel(d))}</b> · ${esc(DAYS[d].t)}</p><ul class="todo">${M.filter(m => m.d === d).map(riga).join('')}</ul>`).join(''), {
    mount: b => { b.addEventListener('change', e => { const c = e.target.closest('[data-m]'); if (!c) return; c.checked ? Store.put('giochi', c.dataset.m, { t: Date.now() }) : Store.del('giochi', c.dataset.m); c.closest('li').classList.toggle('done', c.checked); }); b.querySelector('[data-oggi]')?.scrollIntoView({ block: 'start', behavior: 'instant' }); }
  });
}
function bingoSheet() {
  sheet('Bingo della strada', '', {
    mount: b => {
      const draw = () => {
        const inLine = new Set(BL.filter(l => l.every(i => G('bingo_' + i))).flat()), n = bingoLines();
        b.innerHTML = `<p class="mute small">Avvisti qualcosa? Tocca la casella. Vince chi completa una riga, una colonna o una diagonale.</p>
        <div class="bingo">${T.bingo.slice(0, 16).map((x, i) => { const c = !!G('bingo_' + i); return `<button type="button" data-i="${i}" class="${c ? 'on' : ''}${inLine.has(i) ? ' line' : ''}" aria-pressed="${c}">${esc(x)}</button>`; }).join('')}</div>
        <p class="small mute">${n ? `${n} ${n === 1 ? 'riga completa' : 'righe complete'}!` : 'Nessuna riga ancora.'} Tocca di nuovo per togliere il segno.</p>`;
      };
      draw();
      b.onclick = ev => {
        const x = ev.target.closest('[data-i]'); if (!x) return;
        const id = 'bingo_' + x.dataset.i, prima = bingoLines();
        G(id) ? Store.del('giochi', id) : Store.put('giochi', id, { t: Date.now() });
        resta(draw);
        if (bingoLines() > prima) party(cupSVG(80), 'Bingo!', 'Riga completa');
      };
    }
  });
}
function party(icon, title, sub) {
  const w = document.createElement('div'); w.className = 'cele'; w.setAttribute('role', 'status');
  const r = Math.random, bits = matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : Array.from({ length: 36 }, () => `<i style="left:${(r() * 100).toFixed(0)}%;background:${['#e4682b', '#f6c344', '#7fb3d1', '#3fd1a0', '#fff'][Math.floor(r() * 5)]};animation-delay:${(r() * .4).toFixed(2)}s;animation-duration:${(1.4 + r()).toFixed(2)}s"></i>`).join('');
  w.innerHTML = `${bits}<div class="cbox">${icon}<span class="hand">${esc(title)}</span><b>${esc(sub)}</b><button class="btn" type="button">Evviva</button></div>`;
  document.body.appendChild(w); const close = () => w.remove(); w.querySelector('button').onclick = close; setTimeout(close, 5000);
}

// ——— INFO ———
// Così un lettore di schermo legge le frasi con la voce giusta. Solo lingue che nel catalogo sono scritte con le loro lettere
const LINGUE = { albanese: 'sq', croato: 'hr', finlandese: 'fi', francese: 'fr', inglese: 'en', islandese: 'is', norvegese: 'nb', portoghese: 'pt', spagnolo: 'es', tedesco: 'de' };
// Le cose da prenotare in ordine di urgenza. componi.js dice il gruppo (q) e, dove la fonte lo scrive, la data (entro, o apre se prima non si può). Il viaggio d'esempio non li ha: resta un elenco solo
// Quando serve una cosa, in giorni dall'arrivo: i voli, poi l'auto per il primo giorno in cui si guida, e ogni letto, corsa o visita al suo giorno. In viaggio quelle dei giorni passati vanno in fondo
function serve(k) {
  const g = k === 'volo' ? -2 : k === 'ingresso' ? -1 : k === 'auto' ? Math.max(0, DAYS.findIndex(d => d.drive || d.km)) - .5 : /^notte-/.test(k) ? +k.slice(6) + .5 : /^p-/.test(k) ? parseInt(k.slice(2)) - .2 : /^g-/.test(k) ? Math.max(0, DAYS.findIndex(d => d.stops.some(s => s.id === k.slice(2)))) : -.4;
  return phase() === 'during' && g >= 0 && Math.floor(g) < dayIdx(today()) ? g + 1000 : g;
}
function gruppiTodo() {
  if (!T.todo.some(x => x[3]?.q)) return [{ t: '', nota: '', L: T.todo }];
  // Quello con la data già passata, o che si può già prenotare, sale tra le prime cose, subito dopo i voli
  const G = q => T.todo.filter(x => x[3]?.q === q), P = G('primi'), D = G('data').map(([k, a, b, c]) => { const s = Componi.scadenza(c, today()); return { d: s.d, tardi: s.tardi, x: [k, a, phase() === 'pre' || s.d ? `${s.testo} ${b}` : b, c] }; });
  const voli = P.some(x => x[0] === 'volo'), ora = D.filter(x => !x.d).map(x => x.x), primi = [...P.filter(x => x[0] === 'volo'), ...ora, ...P.filter(x => x[0] !== 'volo')], conData = { t: 'Con una data', nota: '', L: D.filter(x => x.d).sort((a, b) => a.d < b.d ? -1 : 1).map(x => x.x) }, fine = { t: 'Prima di partire', nota: '', L: G('fine').filter(x => !x[3].ric) };
  // Se un consiglio è già scaduto, o manca una settimana, le date consigliate non aiutano più: conta che cosa serve prima
  if (D.some(x => x.tardi) || (pd(T.start) - pd(today())) / 864e5 <= 7) return [{ t: 'Da fare adesso', nota: 'In ordine di quando servono.', L: [...P, ...ora, ...G('dopo')].sort((a, b) => serve(a[0]) - serve(b[0])) }, conData, fine].filter(g => g.L.length);
  return [
    { t: 'Per primi', nota: [voli && 'I voli decidono le date.', primi.some(x => /^notte-/.test(x[0])) && 'In questo periodo i letti si prenotano con largo anticipo.'].filter(Boolean).join(' '), L: primi },
    conData, { t: voli ? 'Quando avete i voli' : 'Poi', nota: '', L: G('dopo') }, fine
  ].filter(g => g.L.length);
}
// Quello che può essere cambiato da quando lo abbiamo letto (fonti.js). ora: da guardare adesso; dopo: ha senso solo da "dal", due settimane prima. In viaggio restano le cose da oggi in poi, dopo niente.
// Una copia salvata prima di questa versione non ha "ric": lì tutto resta nei gruppi di sopra
function daRicontrollare() {
  const oggi = today(), ph = phase(), L = ph === 'post' ? [] : T.todo.filter(x => x[3]?.ric && (ph === 'pre' || x[3].ric.al >= oggi)), poi = x => ph === 'pre' && x[3].ric.dal > oggi, dopo = L.filter(poi);
  return { ora: L.filter(x => !poi(x)), dopo, dal: dopo[0]?.[3].ric.dal };
}
// "a dicembre 2026", se è lo stesso mese per tutte le righe. Se no ogni riga dice il suo
const lettiQuando = L => { const Q = new Set(L.map(x => x[3].ric.fonte?.quando).filter(Boolean)); return Q.size === 1 ? [...Q][0] : ''; };
const notaRicontrolla = L => { const q = lettiQuando(L); return q ? `Orari e prezzi li abbiamo letti ${q} e possono essere cambiati. Sotto ogni riga c'è il sito dove guardare.` : 'Orari e prezzi possono essere cambiati da quando li abbiamo letti. Sotto ogni riga ci sono la data e il sito dove guardare.'; };
const daAnticipo = d => Componi.con('dal', d).replace(/^./, c => c.toUpperCase()) + ', due settimane prima';
function ricontrollaHTML() {
  const { ora, dopo, dal } = daRicontrollare(); if (!ora.length && !dopo.length) return '';
  return `${dopo.length ? '' : `<p class="small mute">${esc(notaRicontrolla(ora))}</p>`}${ora.length ? listaTodo('todo', ora) : ''}${dopo.length
    ? `<details class="road" id="piu-avanti"><summary><span><b>${esc(daAnticipo(dal))}</b><small>${dopo.length === 1 ? 'Una cosa' : dopo.length + ' cose'} da riguardare: prima possono cambiare ancora</small></span></summary><div class="rbody"><p class="small mute">${esc(notaRicontrolla(dopo))}</p>${listaTodo('todo', dopo)}</div></details>` : ''}`;
}
// Per il PDF, che si stampa: tutto aperto, con scritto da quando guardare
const ricontrollaPDF = () => { const { ora, dopo, dal } = daRicontrollare(), L = [...ora, ...dopo]; return L.length ? [{ t: phase() === 'pre' ? 'Da ricontrollare prima di partire' : 'Da ricontrollare, da oggi in poi', nota: `${notaRicontrolla(L)}${dopo.length ? ` Orari e aperture ha senso riguardarli ${daAnticipo(dal).replace('D', 'd')}: prima possono cambiare ancora.` : ''}`, L }] : []; };
// Una pagina letta, da aprire. Niente referrer: il sito non sa da quale viaggio si arriva
const paginaHTML = ([sede, url], t) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t || sede)}</a>`;
// Sotto una cosa da fare: la pagina dove guardare, o per i dettagli che mancano una riga per ognuno
const fonteTodo = (c, testo) => c?.ric?.voci ? `<ul class="voci">${c.ric.voci.filter(v => phase() === 'pre' || v.al >= today()).map(v => `<li>${esc(v.quando.replace(/^./, x => x.toUpperCase()))}, <b>${esc(v.n)}</b>: ${esc(v.che)}.${v.su ? ' ' + paginaHTML(v.su) : ''}</li>`).join('')}</ul>`
  : c?.fonte ? `<p class="fonte">Letto ${esc(c.fonte.quando)} su ${paginaHTML(c.fonte.su[0])}</p>` : c?.ric?.fonte ? `<p class="fonte">${esc(testo)} ${c.ric.dal && lettiQuando(daFare(true).filter(x => x[3]?.ric)) ? '' : `Letto ${esc(c.ric.fonte.quando)} su `}${paginaHTML(c.ric.fonte.su[0])}</p>` : '';
// Le cose con una data, prima quelle da fare subito e poi in ordine
const scade = L => L.map(x => ({ x, ...(x[3]?.q === 'data' && Componi.scadenza(x[3], today())) })).filter(x => x.d || x.subito).sort((a, b) => (a.d || '') < (b.d || '') ? -1 : a.d === b.d ? 0 : 1);
// Il nome della cosa, senza "Prenotare": "entro il 28 maggio: la guida: Te Anau"
const cosa = x => x[1].replace(/^Prenotare:? /, '');
// Le cose da fare adesso. tutte: anche quelle che ha senso guardare solo più avanti
const daFare = tutte => { const R = daRicontrollare(); return [...gruppiTodo().flatMap(g => g.L), ...R.ora, ...(tutte ? R.dopo : [])]; };
// Quello che si prenota, e non quello che si controlla o si fa prima di uscire di casa
const siPrenota = x => x[3]?.q !== 'fine';
const mancaTodo = tutte => { const s = ls('todo') || {}; return daFare(tutte).filter(x => !s[x[0]]); };
const listaTodo = (id, L) => { const s = ls(id) || {}; return `<ul class="todo">${L.map(([k, a, b, c]) => `<li class="${s[k] ? 'done' : ''}"><input type="checkbox" data-lista="${id}" data-k="${esc(k)}" id="${id}-${esc(k)}" ${s[k] ? 'checked' : ''}><label for="${id}-${esc(k)}"><b>${esc(a)}</b>${b && !c?.ric?.voci && !c?.ric?.fonte ? `<small>${esc(b)}</small>` : ''}</label>${c?.volo ? voloHTML(c.volo) : ''}${id === 'todo' ? fonteTodo(c, b) + casaTodo(k) + bigliettoTodo(k, a) : ''}</li>`).join('')}</ul>`; };
// Sotto "Dormire a …": l'alloggio salvato, o il pulsante per salvarlo
const casaTodo = k => { const s = /^notte-/.test(k) && sosta(+k.slice(6)); return s ? `<div class="gia">${s.x ? `<span>${esc(s.x.nome)}</span>${s.x.codice ? `<small>${codiceHTML(s.x)}</small>` : ''}` : ''}${salvaCasa(s, 'Già prenotato? Salva l\'alloggio')}</div>` : ''; };
const telHref = n => 'tel:' + String(n).replace(/[^\d+]/g, '');
const ambHTML = () => { const a = T.ambasciata; return a ? `<div class="box" style="margin-top:10px"><b>${esc(a.n)}</b><p class="small" style="margin:4px 0 8px">${esc(a.ind)}</p><a class="btn sec" href="${telHref(a.tel)}">${esc(a.tel)}</a></div>` : ''; };
// Senza la chiave: chi riceve il messaggio apre il viaggio, non lo cancella
const chiediHTML = q => T.creato && window.Chiedi ? Chiedi.box('Hai una domanda su questo viaggio?', 'Un consiglio, un dubbio, un posto da cambiare: Daniele riceve anche il link e vede il viaggio come lo vedi tu.',
  `Ciao Daniele! Ti scrivo per questo viaggio della tua app: "${T.titolo}" (${T.motto}), ${dayRange()}${T.chi ? ', ' + T.chi : ''}.\n${new URL('?v=' + T.id, location.href).href}\n\nVorrei chiederti: ${q || ''}`) : '';
// Il link del viaggio: chi lo riceve lo apre. Chi l'ha creato ne ha un secondo, solo suo, per cancellarlo per tutti
const segreto = () => T.creato && Database.eCodice(T.id), chiave = () => segreto() && Viaggi.mio(T.id)?.k;
function linkHTML() {
  const via = '<button class="btn sec" type="button" data-act="togli">Togli da questo telefono</button>';
  if (!segreto()) return `<p class="small mute">Il link del viaggio contiene solo il percorso, la data e le tue sei risposte. Chi lo riceve può aprire il viaggio.</p>${via}`;
  return `<p class="small mute">Questo viaggio si apre solo con il suo link: mandalo a chi parte con te. Daniele vede il percorso${VIAGGIO.pezzi?.v.modifiche ? ' con i giorni che avete cambiato' : ''}, la data, le risposte, in quanti siete, da dove partite e gli orari dei voli, non chi sei. Se nessuno lo apre per 12 mesi, si cancella da solo.</p><button class="btn sec manda" type="button" data-act="condividi">Manda il viaggio</button>${chiave()
    ? `<div class="box creatore"><b>Hai creato tu questo viaggio</b><p class="small">Puoi ${window.CAMBIA ? 'cambiarne i dettagli e ' : ''}cancellarlo per tutti, da questo telefono o con il tuo link personale. Salva il link in un posto sicuro e non mandarlo agli altri.</p><div class="row"><button class="btn sec" type="button" data-act="link-mio">Salva il mio link</button>${cambiaHTML('Cambia i dettagli')}${giorniHTML('')}<button class="btn sec" type="button" data-act="cancella">Cancella per tutti</button></div></div>` : ''}${via}`;
}
// Chi ha creato il viaggio ne cambia i dettagli finché non è finito. Serve il catalogo (pezzi, da loader.js) e si salva solo con la rete
const siCambia = () => window.CAMBIA && chiave() && VIAGGIO.pezzi && today() <= T.end;
const cambiaHTML = testo => siCambia() ? `<button class="btn sec" type="button" data-act="dettagli">${testo}</button>` : '';
// I giorni si cambiano prima di partire, con lo stesso riquadro dell'anteprima (giorni.js, cambia.js)
const siCambianoGiorni = () => window.CAMBIA_CREATI && siCambia() && phase() === 'pre' && !VIAGGIO.pezzi.v.scambi;
const giorniHTML = classe => siCambianoGiorni() ? `<button class="btn sec${classe}" type="button" data-act="giorni">Cambia i giorni</button>` : '';
async function giorniSheet() {
  try { for (const [f, c] of [['parole.js', 'Parole'], ['cambia.js', 'Cambia'], ['giorni.js', 'Giorni']]) if (!window[c]) await script(f); } catch (e) { return toast('Non riesco ad aprire questa parte: controlla la connessione e riprova'); }
  Giorni.apri({ id: T.id, T, pezzi: VIAGGIO.pezzi, terra: M, sheet, toast, prova: window.IN_PROVA, salvati: () => Store.all('alloggi'), async salva(ricetta) {
    const n = Viaggi.pulito(Giorni.con(VIAGGIO.pezzi.v, ricetta)); if ((n?.modifiche || '') !== ricetta) throw new Error('ricetta non valida: ' + ricetta);
    await Database.aggiorna(T.id, chiave(), n, ['modifiche']); riapri(n);
  } });
}
// Salvato: si riapre da Programma, lì c'è scritto che cosa è cambiato
const riapri = n => { Viaggi.ricorda(T.id, T.titolo, { v: n }); history.replaceState(null, '', location.pathname + location.search + '#programma'); location.reload(); };
async function dettagliSheet() {
  try { if (!window.Dettagli) await script('dettagli.js'); } catch (e) { return toast('Non riesco ad aprire il modulo: controlla la connessione e riprova'); }
  const { v, D, tempi, regole } = VIAGGIO.pezzi, { route } = Componi.percorso(v, VIAGGIO.pezzi), a = Abbina.adatta(route, D, v.r, regole.matching) || Abbina.adatta(route, D, v.r, regole.matching, true), via = v.start <= realToday();
  const p = {
    route, D, tempi, regole, days: a.days, tolte: a.tolte, r: v.r, ora: v, chi: { persone: v.persone, citta: v.citta || '' },
    // Il giorno di adesso va sempre bene. A viaggio cominciato si cambia solo il ritorno
    date: via ? [v.start] : [...new Set([v.start, ...Dettagli.date(route, D, v.r, regole)])].sort(),
    altroMese: `Questo viaggio è preparato per ${Abbina.MESI[v.r.mese - 1]}: per un altro mese creane uno nuovo.`
  };
  sheet('Cambia i dettagli', `<form class="parti">${Dettagli.campi(p)}<p class="small mute">Timbri, giochi, scelte, note, spese e alloggi salvati restano. Chi ha il link vede il programma nuovo.</p><button class="btn wide" type="submit">Salva</button></form>`, {
    mount: (b, chiudi) => {
      const f = b.querySelector('form'), m = Dettagli.attiva(f, p), btn = f.querySelector('[type=submit]');
      if (via) for (const c of ['#parti', '#atterra']) if (f.querySelector(c)) f.querySelector(c).disabled = true;
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const no = m.problema(); if (no) return m.avvisa(no);
        const n = Viaggi.pulito({ ...v, ...p.chi, ...m.leggi() });
        if (JSON.stringify(n) === JSON.stringify(v)) return chiudi();
        btn.disabled = true; btn.textContent = 'Salvo…'; m.avvisa('');
        try { await Database.aggiorna(T.id, chiave(), n); } catch (err) {
          console.error(err); btn.disabled = false; btn.textContent = 'Salva';
          return m.avvisa('Non riesco a salvare. Controlla la connessione e riprova.');
        }
        riapri(n);
      });
    }
  });
}
// true se il link è partito o è stato copiato, false se ci si è ripensato
const manda = (url, detto, text) => foglio({ title: T.titolo, ...(text ? { text } : {}), url }, url, detto, 'Il link');
// Un testo da mandare agli altri: con il foglio del telefono, o copiato
const mandaTesto = (txt, detto) => foglio({ text: txt }, txt, detto, 'Il messaggio');
// Se il foglio del telefono non si apre, il pulsante non resta muto: si copia
async function foglio(cosa, testo, detto, titolo) {
  if (navigator.share) try { await navigator.share(cosa); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  try { await navigator.clipboard.writeText(testo); toast(detto); } catch (e) { prompt(titolo, testo); }
  return true;
}
const linkViaggio = () => new URL(location.search || './', location.href).href;
// Le scelte e le spunte restano sul telefono di chi le fa: per decidere insieme si mandano nel gruppo
function scelteTesto() {
  const S = DAYS.flatMap(d => d.stops.filter(s => s.opt)).map(s => [scelta(s.opt.id), s.n]), riga = (k, t) => { const L = S.filter(x => x[0] === k).map(x => x[1]); return L.length ? `${t}: ${L.join(', ')}` : ''; };
  return [`Le mie scelte per "${T.titolo}"`, riga('si', 'Sì'), riga('forse', 'Forse'), riga('no', 'No'), linkViaggio()].filter(Boolean).join('\n');
}
function todoTesto() {
  const s = ls('todo') || {}, L = gruppiTodo().flatMap(g => g.L).filter(x => x[3]?.q !== 'fine'), quando = x => { const c = x[3]?.q === 'data' && Componi.scadenza(x[3], today()); return !c ? '' : c.subito ? ' (subito)' : c.apre ? ` (da circa ${il(c.d)})` : ` (entro ${il(c.d)})`; };
  const notti = x => { const d = /^notte-/.test(x[0]) && x[2].match(/Dal(?:l'| )[^,]*/); return d ? ', ' + d[0].replace('D', 'd') : ''; };   // due notti nello stesso posto si distinguono dalle date
  const manca = L.filter(x => !s[x[0]]).map(x => '- ' + x[1] + notti(x) + quando(x)), fatto = L.filter(x => s[x[0]]).map(x => '- ' + x[1] + notti(x));
  return [`${T.titolo}, ${dayRange()}`, ...(manca.length ? ['Da fare:', ...manca] : []), ...(fatto.length ? ['Già fatto:', ...fatto] : []), linkViaggio()].join('\n');
}
// Chi apre il link di un altro, la prima volta: che cos'è questa pagina, e che cosa vedono gli altri
const amicoHTML = () => segreto() && !chiave() && !ls('amico') && phase() !== 'post' ? `<div class="box creatore" id="amico"><b>Questo è il vostro viaggio</b><p class="small">Un programma giorno per giorno, fatto con l'app I Viaggi di Daniele. L'app non prenota niente: in Info c'è che cosa prenotare e quando. Qui non si vede che cosa hanno già prenotato gli altri: chiedilo a chi ti ha mandato il link.</p><div class="row"><button class="btn sec" type="button" data-act="amico-ok">Ho capito</button><a class="btn ghost" href="./">Crea un viaggio tuo</a></div></div>` : '';
// Safari cancella quello che un sito tiene sul telefono dopo sette giorni d'uso senza toccare il sito (webkit.org/tracking-prevention), se non è nella schermata Home.
// Chi ha creato il viaggio perderebbe la chiave: glielo si dice in cima, finché non salva il link o tocca "Non ora"
// Appena creato si dice prima di tutto che cosa si ha in mano: il viaggio è il suo link. Prima si manda agli altri, poi si tiene il proprio, che è un altro e non va mandato
const salvaLinkHTML = () => { if (!chiave() || ls('link-mio')) return '';
  const altri = Viaggi.mio(T.id)?.v?.persone !== 1 && !ls('mandato'), nuovo = phase() === 'pre';
  return `<div class="box creatore" id="salvalink"><b>${nuovo ? 'Il viaggio è pronto' : 'Salva il tuo link'}</b>${altri && nuovo ? `<p class="small">Sta tutto in un link: chi lo riceve apre queste stesse pagine, senza iscriversi.</p><button class="btn wide" type="button" data-act="condividi">Manda il viaggio</button><p class="tuo"><b>Poi tieni il tuo link</b></p>` : ''}<p class="small">Serve solo a te: con quello ritrovi il viaggio e puoi ${window.CAMBIA ? 'cambiarlo o ' : ''}cancellarlo per tutti, quindi non mandarlo agli altri. Alcuni browser, come Safari su iPhone, dimenticano i viaggi se non li apri per sette giorni.</p><div class="row"><button class="btn sec" type="button" data-act="link-mio">Salva il mio link</button><button class="btn ghost" type="button" data-act="link-dopo">Non ora</button></div></div>`; };
// A che punto è l'elenco: le stesse cose che conta il riquadro in cima al programma (contoHTML). Si aggiorna a ogni spunta
const quanteFatte = () => { const n = daFare().filter(siPrenota).length, f = n - mancaTodo().filter(siPrenota).length; return `<p class="small">${f === n ? '<b>Tutto prenotato.</b>' : `<b>${f} su ${n}</b> ${f === 1 ? 'prenotata' : 'prenotate'}`}</p><div class="prog" aria-hidden="true"><i style="width:${Math.round(f / n * 100)}%"></i></div>`; };
const fatteHTML = () => phase() === 'pre' && daFare().some(siPrenota) ? `<div class="fatte">${quanteFatte()}</div>` : '';
// Gli avvisi di sicurezza non si chiudono mai, e il catalogo non dice quali righe di "Buono a sapersi" lo sono. Così si chiudono solo quelle che di sicuro non lo sono: prese, telefono, mance. Nel dubbio una riga resta aperta
const TRANQUILLA = /^(Le prese (elettriche )?sono|La mancia|Le mance|Con un operatore italiano|Le offerte per il telefono|Chi porta un drone con la fotocamera si registra|L'acqua del rubinetto (di città e paesi |in Polonia )?si beve\b(?! quasi)|L'orologio è)|\bsi entra gratis\.$/;
// Le notti da prenotare possono essere dieci: insieme in un riquadro, che dice quante sono fatte. Quelle da qui a dopodomani restano fuori, in vista
const dormireQuante = (f, n) => f === n ? 'Tutti prenotati' : `${f} su ${n} ${f === 1 ? 'prenotato' : 'prenotati'}`;
function prenotaHTML(L, g = 0) {
  const s = ls('todo') || {}, tutte = L.filter(x => /^notte-/.test(x[0])), presto = x => { const n = (pd(DAYS[+x[0].slice(6)].d) - pd(today())) / 864e5; return n >= 0 && n <= 2; }, N = tutte.filter(x => !presto(x)), i = L.indexOf(N[0]); if (N.length < 4) return listaTodo('todo', L);
  const prima = L.slice(0, i), dopo = L.slice(i).filter(x => !N.includes(x));
  return `${prima.length ? listaTodo('todo', prima) : ''}<details class="road dormire" id="dormire-${g}"><summary><span><b>${N.length < tutte.length ? 'Le altre notti' : 'Dove dormire'}: ${N.length} posti</b><small>${dormireQuante(N.filter(x => s[x[0]]).length, N.length)}</small></span></summary><div class="rbody">${listaTodo('todo', N)}</div></details>${dopo.length ? listaTodo('todo', dopo) : ''}`;
}
// Info segue il momento: prima di partire è aperto quello che c'è da fare, in viaggio quello che serve lì. Il resto è una riga che si apre, e i pulsanti in cima portano a ogni parte
function renderInfo() {
  const el = $('#v-info'), tm = temaGet(), inP = T.paese ? ' in ' + esc(T.paese) : '', ph = phase(), pre = ph === 'pre', qui = ph === 'during', giorni = mancanoGiorni(T.start), vicino = pre && giorni <= 14;
  // nome: quello breve, per l'indice. sotto: che cosa c'è dentro, da leggere quando è chiusa
  const parte = (nome, titolo, sotto, html, aperta) => html ? `<details class="voceinfo" id="p-${nome.toLowerCase().replace(/\W/g, '-')}"${aperta ? ' open' : ''}><summary><span><h2 data-s="${nome}">${titolo}</h2><small>${sotto}</small></span></summary><div class="dentro">${html}</div></details>` : '';
  const fissa = (nome, titolo, html) => html ? `<h2 data-s="${nome}">${titolo}</h2>${html}` : '', righe = L => `<ul class="tips">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, cose = n => n === 1 ? 'Una cosa' : n + ' cose';
  const gruppi = gruppiTodo(), lingua = LINGUE[T.lingua] ? ` lang="${LINGUE[T.lingua]}"` : '', manca = mancaTodo().some(x => !x[3]?.ric), R = daRicontrollare(), nR = R.ora.length + R.dopo.length, fatte = ls('todo') || {};
  const manda = [promemoria().length && '<button class="btn sec" type="button" data-act="ics">Promemoria nel calendario</button>', gruppi.length > 1 && '<button class="btn sec" type="button" data-act="todo-manda">Manda l\'elenco agli altri</button>', alloggi().soste.some(siManda) && '<button class="btn sec" type="button" data-act="alloggio-manda">Manda gli alloggi agli altri</button>'].filter(Boolean).join('');
  const prenotare = parte('Prenotare', gruppi.length > 1 ? 'Che cosa prenotare e quando' : 'Prima di partire', pre ? manca ? 'Voli, alloggi, biglietti' : 'Tutto fatto' : 'L\'elenco di prima, con le vostre spunte',
    `${fatteHTML()}${gruppi.length > 1 ? gruppi.map((g, i) => `<h3 class="gruppo">${g.t}</h3>${g.nota ? `<p class="small mute">${g.nota}</p>` : ''}${prenotaHTML(g.L, i)}`).join('') : prenotaHTML(gruppi[0]?.L || [])}${manda ? `<div class="row invia">${manda}</div>` : ''}`, pre && manca);
  const ricontrollare = parte('Ricontrollare', pre ? 'Da ricontrollare prima di partire' : 'Da ricontrollare, da oggi in poi', !nR ? '' : R.ora.length ? `${cose(R.ora.length)}: prezzi e orari possono cambiare` : `${cose(nR)}, ${esc(daAnticipo(R.dal).replace('D', 'd'))}`, ricontrollaHTML(), pre && R.ora.some(x => !fatte[x[0]]));
  const ingresso = T.ingresso?.filter(([a]) => a !== 'Sicurezza');
  const documenti = parte('Documenti', `Entrare${inP}`, 'Documenti, visto, salute', ingresso ? `<ul class="tips">${ingresso.map(([a, b]) => `<li><b>${esc(a)}.</b> ${esc(b)}</li>`).join('')}</ul>${fonteHTML(T.ingressoFonte)}`
    : T.ingresso === null ? '<p class="nota">Non abbiamo ancora controllato documenti, visto e regole sanitarie. Guarda la scheda del Paese su <a href="https://www.viaggiaresicuri.it" target="_blank" rel="noopener">viaggiaresicuri.it</a>, il sito del Ministero degli Esteri.</p>' : '', pre);
  const valigia = parte('Valigia', 'Valigia', `<span class="quante">${valigiaQuante()}</span>`, `${pre ? '<p class="small" id="meteo-valigia"></p>' : ''}${T.tempo ? `<p class="small mute">${esc(T.tempo)}</p>` : ''}${valigiaHTML()}`, vicino);
  const emergenze = fissa('Emergenze', `Emergenze${inP}`, `<div class="grid2 numerisos">${T.emergenze.map(([n, w]) => `<div class="box"><a class="sos${n.length > 6 ? ' lungo' : ''}" href="${telHref(n)}">${esc(n)}</a><b>${esc(w)}</b></div>`).join('')}</div>${ambHTML()}`);
  const sicurezza = fissa('Sicurezza', 'Sicurezza', (T.ingresso || []).filter(([a]) => a === 'Sicurezza').map(([, b]) => `<p class="avvinfo">${esc(b)}</p>${fonteHTML(T.ingressoFonte)}`).join(''));
  // Regole e avvisi: aperti prima e durante. Dopo il viaggio non servono più, e si chiudono
  const avvisi = (nome, titolo, sotto, html) => ph === 'post' ? parte(nome, titolo, sotto, html) : fissa(nome, titolo, html);
  const guidare = avvisi('Guidare', `Guidare${inP}`, 'Limiti, strade, regole', T.guida.length ? righe(T.guida) : '');
  const S = T.sapere || [], tranquille = S.filter(x => TRANQUILLA.test(x)), altre = S.filter(x => !TRANQUILLA.test(x));
  const sapere = avvisi('Da sapere', 'Buono a sapersi', `${cose(S.length)} utili sul posto`, `${altre.length ? righe(altre) : ''}${tranquille.length ? altre.length ? `<details class="road" id="pratiche"><summary><span><b>Prese, telefono, mance e simili</b><small>${cose(tranquille.length)}</small></span></summary><div class="rbody">${righe(tranquille)}</div></details>` : righe(tranquille) : ''}`);
  const cambio = parte('Cambio', 'Cambio', `Da ${esc(T.valuta.nome || VAL)} a euro`, EURO ? '' : `<div class="box conv"><div><label for="nok">${esc((T.valuta.nome || VAL).replace(/^./, c => c.toUpperCase()))} (${VAL})</label><input id="nok" type="number" inputmode="decimal" value="1000"></div><div><label for="eur">Euro (€)</label><input id="eur" type="number" inputmode="decimal"></div><p class="small mute" style="grid-column:1/-1;margin:0">Cambio indicativo: 1 € = ${String(T.valuta.cambio).replace('.', ',')} ${esc(T.valuta.simbolo)}</p></div>`, qui);
  const frasi = parte('Frasi', `Due parole${T.lingua ? ' di ' + esc(T.lingua) : ''}`, 'Salutare, ringraziare, chiedere', T.frasi.length ? `<ul class="phr${T.frasi.some(f => Voce.puo(linguaDi(f))) ? ' ascolta' : ''}">${T.frasi.map(([a, b, c], i) => `<li>${ascoltaHTML('f:' + i, linguaDi([a, b]), '', { cls: 'ascoltafrase', nome: 'Ascolta: ' + a })}<b${lingua}>${esc(a)}</b><span>${esc(b)}${c ? `<br><small class="mute">si dice: ${esc(c)}</small>` : ''}</span></li>`).join('')}</ul>` : '', qui);
  const spese = parte('Spese', daSolo() ? 'Spese' : 'Spese in comune', daSolo() ? 'Quanto hai speso, e quanto resta' : 'Chi ha pagato, chi deve dare', speseHTML(), !pre);
  const bigliettiP = parte('Biglietti', 'Biglietti e prenotazioni', quantiBiglietti(), bigliettiHTML(), (pre || qui) && biglietti().length > 0);
  const conLoro = bambiniHTML(), nLoro = (conLoro.match(/class="giornoloro"/g) || []).length, bambini = parte('Bambini', 'Con i bambini', nLoro ? `${cose(nLoro)} da sapere` : 'Che cosa non abbiamo controllato', conLoro, conBambini() && ph !== 'post');
  let h = pre ? prenotare + (giorni <= 2 ? valigia + bigliettiP + documenti + ricontrollare : ricontrollare + bigliettiP + documenti + valigia) + (conBambini() ? bambini : '') + emergenze + sicurezza + guidare + sapere + (conBambini() ? '' : bambini) + cambio + frasi + spese
    : qui ? emergenze + bigliettiP + cambio + spese + (conBambini() ? bambini : '') + frasi + sicurezza + guidare + sapere + (conBambini() ? '' : bambini) + ricontrollare + prenotare + documenti + valigia
      : spese + bigliettiP + emergenze + sicurezza + guidare + cambio + frasi + sapere + bambini + prenotare + documenti + valigia;
  if (T.creato) h += parte('Il link', 'Questo viaggio', chiave() ? 'I tuoi link, i dettagli, cancellarlo' : 'Il link, toglierlo da questo telefono', linkHTML());
  h += parte('App e dati', 'App e dati', 'Aspetto, senza rete, privacy', `<h3>Aspetto</h3><div class="seg tema" role="group" aria-label="Tema dell'app">${[['auto', 'Automatico'], ['chiaro', 'Chiaro'], ['scuro', 'Scuro']].map(([k, n]) => `<button type="button" data-act="tema" data-k="${k}" aria-pressed="${k === tm}">${n}</button>`).join('')}</div><p class="small mute" style="margin:4px 0 0">Automatico segue l'impostazione del telefono.</p>
    <h3>Senza rete</h3><div class="box" id="rete">${reteHTML()}</div>${installHTML()}
    <h3>I tuoi dati</h3><p class="small mute">Spunte, giochi, timbri, note, spese, diario, cose da portare, biglietti e alloggi salvati restano solo su questo telefono, finché non li mandi tu. Non servono nome, email o numero. <a href="?privacy">Privacy: che cosa si salva e dove</a></p>`);
  h += chiediHTML();
  h += `<p class="ver">${T.creato ? '' : 'Prezzi e orari vanno ricontrollati prima di partire. '}Previsioni meteo: <a href="https://www.met.no/en" target="_blank" rel="noopener">MET Norway</a>, licenza CC BY 4.0.</p><p class="ver" style="margin-top:8px">App <span data-appver>—</span> · <button type="button" class="lnk" data-agg>Controlla aggiornamenti</button></p>`;
  const voci = [...h.matchAll(/<h2 data-s="([^"]+)"/g)].map(x => x[1]);
  el.innerHTML = `${domandaHTML()}<nav class="chips fissi indice" aria-label="Le parti di Info">${voci.map(v => `<button type="button" data-act="info-vai" data-k="${v}">${v}</button>`).join('')}</nav>${h}`; if (pre) meteoValigia();
  segui('info', el.querySelectorAll('h2[data-s]'), e => el.querySelector(`.indice [data-k="${CSS.escape(e.dataset.s)}"]`));
  if (!rete.manca && !rete.ferma) reteGuarda();
  const nok = $('#nok'), eur = $('#eur');
  if (nok) { const c = T.valuta.cambio || 1; nok.oninput = () => eur.value = r2((+nok.value || 0) / c); eur.oninput = () => nok.value = r2((+eur.value || 0) * c); nok.oninput(); }
}
function sosSheet() {
  const ph = phase(), i = ph === 'during' ? dayIdx(today()) : ph === 'pre' ? 0 : -1, d = DAYS[i], casa = sosta(i);
  sheet('Emergenza', `<div class="sosgrid">${T.emergenze.map(([n, w]) => `<a class="sosn" href="${telHref(n)}"><b>${esc(n)}</b><span>${esc(w)}</span></a>`).join('')}</div>
  <h3>Dove sono</h3><p class="small mute" style="margin:0 0 8px">Manda la tua posizione a chi vuoi.</p><button class="btn sec" type="button" data-sos-loc>Condividi la mia posizione</button>
  ${d && d.base ? `<h3>${ph === 'pre' ? 'Prima notte' : 'Stanotte'} · ${esc(d.base)}</h3>${casa?.x ? `<p style="margin:0 0 8px"><b>${esc(casa.x.nome)}</b>${casa.x.indirizzo ? `<br>${esc(casa.x.indirizzo)}` : ''}</p>` : ''}<a class="btn sec" href="${casa?.x ? esc(casaMaps(casa, 'search/?api=1&query=')) : gmaps(d.ll)}" target="_blank" rel="noopener">Portami lì</a>` : ''}
  ${ambHTML()}`, {
    mount: b => {
      b.closest('.sheet').classList.add('sos-sheet');
      b.querySelector('[data-sos-loc]').onclick = ev => {
        const btn = ev.currentTarget; if (!navigator.geolocation) return toast('Questo telefono non dà la posizione all\'app');
        const fine = () => { btn.disabled = false; btn.textContent = 'Condividi la mia posizione'; };
        btn.disabled = true; btn.textContent = 'Cerco la posizione…';
        navigator.geolocation.getCurrentPosition(p => {
          fine();
          const txt = `La mia posizione: https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`;
          mandaTesto(txt, 'Posizione copiata: incollala in un messaggio');   // il GPS può metterci tanto, e allora il telefono non apre più il foglio: si copia
        }, () => { fine(); toast('Posizione non disponibile: controlla che il GPS sia acceso'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
      };
    }
  });
}

// ——— installazione sul telefono ———
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (curView === 'info') renderInfo(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installHTML() {
  if (standalone()) return '';
  return `<h3>Mettilo sul telefono</h3><div class="box"><p style="margin:0 0 10px">Aggiungi il viaggio alla schermata Home: si apre come un'app e funziona anche senza rete.</p>${installEvt ? `<button class="btn" type="button" data-act="install">Aggiungi al telefono</button>` : isIOS() ? `<p class="small mute" style="margin:0">Su iPhone: apri questa pagina con <b>Safari</b>, tocca <b>Condividi</b> (il quadrato con la freccia), poi <b>Aggiungi alla schermata Home</b>. Fallo presto: nell'icona spunte, timbri, giochi, spese e alloggi salvati ripartono da zero, ma restano. In Safari si possono cancellare dopo sette giorni senza aprire il viaggio.</p>` : `<p class="small mute" style="margin:0">Su Android: menu del browser (i tre puntini), poi <b>Installa app</b> o <b>Aggiungi a schermata Home</b>.</p>`}</div>`;
}

// ——— Senza rete: foto e previsioni si salvano sul telefono, e in Info si legge a che punto siamo ———
// manca: gli indirizzi delle foto non ancora salvate (null = non si è ancora guardato). ferma: questo browser non tiene niente (navigazione privata, o vecchio)
const rete = { manca: null, inizio: false, lavora: false, ferma: false };
const tieneTutto = !!navigator.serviceWorker && !!window.caches;
async function reteGuarda() {
  if (!tieneTutto) { rete.ferma = true; return reteScrivi(); }
  // Durante il viaggio prima le foto di oggi e dei giorni vicini
  try {
    const c = await caches.open('creaviaggi-img'), oggi = pd(today()), lontano = s => Math.abs(pd(DAYS[s.day]?.d || today()) - oggi), L = [];
    for (const s of [...SC].sort((a, b) => lontano(a) - lontano(b))) { const u = imgURL(s.k); if (!await c.match(u) && !await c.match(Foto.dopo(u) || u)) L.push(u); }
    rete.manca = L;
  } catch (e) { rete.ferma = true; }
  reteScrivi();
}
// Il peso si dice prima di scaricare: una copia leggera (foto/) è in media 80 KB, una foto del catalogo 230
function reteHTML() {
  const n = SC.length, m = rete.manca?.length, foto = x => x === 1 ? 'una foto' : x + ' foto';
  if (rete.ferma) return '<b>Qui il viaggio non si salva</b><p class="small">Questo browser, o la navigazione privata, non tiene le pagine. Per avere il programma senza rete salva il PDF.</p>';
  if (m == null) return '<p class="small mute">Guardo che cosa c\'è già su questo telefono…</p>';
  if (!m) return `<b>Pronto senza rete</b><p class="small">Programma, storie, mappa semplice${n ? ` e ${foto(n)}` : ''} sono su questo telefono.</p><p class="small mute">Senza rete mancano solo la mappa interattiva, la musica, il meteo nuovo e il PDF, se non l\'hai già preparato una volta.</p>`;
  if (rete.lavora) return `<b>Salvo le foto: ${n - m} di ${n}</b><p class="small">Tieni aperto il viaggio ancora un momento.</p>`;
  return `<b>${m === 1 ? 'Manca' : 'Mancano'} ${foto(m)}</b><p class="small">Il programma e le storie ci sono già. Le foto si salvano quando apri il viaggio con la rete.</p>${navigator.onLine ? `<button class="btn sec" type="button" data-act="foto-salva">Salva ${m === 1 ? 'la foto' : `${m} foto (circa ${Math.ceil(m * (Foto.niente ? .23 : .08))} MB)`}</button>` : ''}`;
}
const reteScrivi = () => { const e = $('#rete'); if (e) e.innerHTML = reteHTML(); };
// Una foto nella memoria del telefono. Se non c'è più posto si butta la mappa interattiva, che è la più pesante e si riscarica: mai i giorni
async function salvaFoto(u) {
  const c = await caches.open('creaviaggi-img');
  try { await c.add(u); return true; } catch (e) {
    if (e.name !== 'QuotaExceededError') { const altra = navigator.onLine && Foto.dopo(u); return altra ? salvaFoto(altra) : false; }   // la copia leggera non c'è: si salva la foto del catalogo
    if (!await caches.delete('creaviaggi-map')) return false;
    return c.add(u).then(() => true, () => false);
  }
}
async function salvaTutto() {
  if (rete.inizio || !tieneTutto) return;
  rete.inizio = true;
  // Alla prima visita si aspetta che l'app sia salvata: con una rete lenta può volerci un po'
  await Promise.race([navigator.serviceWorker.ready, new Promise(ok => setTimeout(ok, 30000))]);
  if (!await navigator.serviceWorker.getRegistration().catch(() => null)) rete.ferma = true;
  if (standalone()) navigator.storage?.persist?.().catch(() => {});   // chi l'ha messa sulla schermata Home non la perde quando il telefono è pieno
  await reteGuarda();
  if (!rete.ferma && navigator.onLine) {
    rete.lavora = true;
    for (const u of [...rete.manca]) { if (await salvaFoto(u)) rete.manca = rete.manca.filter(x => x !== u); else if (!navigator.onLine) break; reteScrivi(); }
    rete.lavora = false; reteScrivi();
    // E le previsioni dei giorni vicini, un posto alla volta
    for (const [i, d] of DAYS.entries()) if (meteoSlot(i)) await meteoFor(diGiorno(d), d.tz);
  }
  rete.inizio = false;
}

// ——— festa per un badge nuovo ———
let badgeState = null, badgeMute = false;   // badgeMute: mentre si caricano i dati di esempio, nessuna festa
function checkBadges() {
  const now = passport().badges.filter(b => b.done).map(b => b.k);
  if (badgeState && !badgeMute) {
    const nw = now.filter(k => !badgeState.includes(k));
    if (nw.length) { const b = passport().badges.find(x => x.k === nw[0]); celebrate(b); }
  }
  badgeState = now;
}
function celebrate(b) {
  const w = document.createElement('div'); w.className = 'cele'; w.setAttribute('role', 'status');
  const r = Math.random, bits = matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : Array.from({ length: 36 }, () => `<i style="left:${(r() * 100).toFixed(0)}%;background:${['#e4682b', '#f6c344', '#7fb3d1', '#3fd1a0', '#fff'][Math.floor(r() * 5)]};animation-delay:${(r() * .4).toFixed(2)}s;animation-duration:${(1.4 + r()).toFixed(2)}s"></i>`).join('');
  w.innerHTML = `${bits}<div class="cbox">${badgeSVG({ ...b, done: true }, 96)}<span class="hand">Nuovo badge!</span><b>${esc(b.n)}</b><button class="btn" type="button">Evviva</button></div>`;
  document.body.appendChild(w);
  const close = () => w.remove(); w.querySelector('button').onclick = close; setTimeout(close, 6000);
}

// ——— azioni (un solo gestore per tutta l'app) ———
document.addEventListener('click', async e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const i = +a.dataset.i;
  switch (a.dataset.act) {
    case 'tema': case 'tema-flip': temaSet(a.dataset.k || (temaDark() ? 'chiaro' : 'scuro')); temaIcon(); document.querySelectorAll('[data-act="tema"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === temaGet())); break;
    case 'g-quiz': quizSheet(); break;
    case 'g-mis': misSheet(); break;
    case 'g-bingo': bingoSheet(); break;
    case 'g-pass': passSheet(); break;
    case 'scopri-go': scTarget = a.dataset.k; if (curView === 'scopri') { e.preventDefault(); renderScopri(); } break;
    case 'sc-giorno': { accendi(scelto = a); const t = $('#sc-' + SC.find(s => s.day === i).k); t.closest('.pagina').scrollIntoView({ behavior: morbido(), block: 'start' }); vaiA(t.querySelector('button')); break; }
    case 'luogo': luogoSheet(a.dataset.k); break;
    case 'wish': Store.get('attese', a.dataset.k) ? Store.del('attese', a.dataset.k) : Store.put('attese', a.dataset.k, { t: Date.now() }); { const si = !!Store.get('attese', a.dataset.k); a.setAttribute('aria-pressed', si); a.querySelector('svg').outerHTML = heartSVG(si); } break;
    case 'fonte': fonteSheet(DAYS[i].stops[+a.dataset.j]); break;
    case 'costo-fonti': costoSheet(); break;
    case 'ritardo': ritardoSheet(i); break;
    case 'tempo': tempoSheet(i); break;
    case 'ritardo-via': ls('ritardo', null); resta(renderProg); vaiA($('.rifai')); break;
    case 'stamp': { const k = stopKey(i, +a.dataset.j); Store.get('timbri', k) ? Store.del('timbri', k) : Store.put('timbri', k, { t: Date.now() }); break; }
    case 'opz': scelta(a.dataset.opt) === a.dataset.v ? Store.del('facoltative', a.dataset.opt) : Store.put('facoltative', a.dataset.opt, { v: a.dataset.v }); break;
    case 'fact': factIdx[i] = (factIdx[i] || 0) + 1; { const box = a.closest('.day'); if (box) resta(() => { box.outerHTML = dayHTML(DAYS[i], i, !!box.closest('#acc')); }); } break;
    case 'acc': {
      // Il titolo di un giorno aperto resta in vista mentre si scorre: chiudendolo da lì si resta su quel giorno, non in fondo alla pagina
      const y = a.getBoundingClientRect().top; openDays.has(i) ? openDays.delete(i) : openDays.add(i); resta(renderProg);
      queueMicrotask(() => scrollBy({ top: $(`#acc [data-act="acc"][data-i="${i}"]`).getBoundingClientRect().top - y, behavior: 'instant' })); break;
    }
    case 'open-day': {
      openDays.add(i);
      const go = () => setTimeout(() => { const d = a.dataset.j ? document.querySelectorAll(`#day-${i} .stops>li`)[a.dataset.j] : $('#day-' + i); if (!d) return; d.scrollIntoView({ behavior: morbido(), block: 'start' }); vaiA(a.dataset.j ? d : d.closest('.acc')?.querySelector('button') || d); }, 60);
      if (curView === 'programma') { e.preventDefault(); resta(renderProg); }
      go(); break;
    }
    case 'msel': msel = a.dataset.i === '' ? null : i; if (location.hash !== '#mappa') location.hash = '#mappa'; resta(renderMap); break;
    case 'mapmode': if (mapLive() && gmState === 'fail') { gmState = 'idle'; $('#gmnote').hidden = true; renderMap(); break; } ls('mapmode', mapLive() ? 'svg' : 'live'); if (!mapLive() && gm) { gm.remove(); gm = null; gmState = 'idle'; gmBaseMk = []; } if (mapLive()) gmState = 'idle'; renderMap(); break;
    case 'story': storyPlace(a.dataset.k); break;
    case 'bambini': ls('bambini', !conBambini()); renderInfo(); { const d = $('#p-bambini'); if (d) { d.open = true; d.querySelector('[data-act="bambini"]').focus({ preventScroll: true }); d.scrollIntoView({ behavior: morbido(), block: 'nearest' }); } } break;
    case 'info-vai': accendi(scelto = a); infoVai(a.dataset.k); break;
    case 'info-apri': setTimeout(() => infoVai(a.dataset.k), 60); break;
    case 'domanda': domandaSheet(); break;
    case 'ics': calendarExport(); break;
    case 'pdf': pdfSheet(); break;
    case 'manifesto': manifestoSheet(); break;
    case 'ricordo': e.preventDefault(); ricordoSheet(); break;
    case 'diario': e.preventDefault(); diarioSheet(); break;
    case 'andata': e.preventDefault(); andataSheet(); break;
    case 'cambiato': cambiatoSheet(DAYS[i].stops[+a.dataset.j]); break;
    case 'dettagli': dettagliSheet(); break;
    case 'giorni': giorniSheet(); break;
    case 'alloggio': alloggioSheet(i, a.dataset.k); break;
    case 'alloggio-manda': mandaAlloggi(a.dataset.i); break;
    case 'alloggio-via': togliCasa(Store.get('alloggi', a.dataset.k)); break;
    case 'nota': notaSheet(a.dataset.i, a.dataset.k); break;
    case 'nota-manda': mandaNote(a.dataset.k); break;
    case 'nota-via': togliNota(a.dataset.k); break;
    case 'spesa': spesaSheet(a.dataset.k); break;
    case 'spesa-via': togliSpesa(a.dataset.k); break;
    case 'spesa-pari': { const [da, a2, c] = a.dataset.k.split(' '); pariSheet(da, a2, +c); break; }
    case 'spese-chi': gruppoSheet(); break;
    case 'tetto': tettoSheet(); break;
    case 'ascolta': ascolta(a.dataset.k); break;
    case 'spese-manda': mandaSpese(); break;
    case 'biglietto': bigliettoSheet(a.dataset.k); break;
    case 'biglietto-nuovo': bigliettoForm(null, a.dataset.k); break;
    case 'cosa': cosaSheet(a.dataset.k, a.dataset.tutti); break;
    case 'cosa-su': cosaSu(a.dataset.k, !!a.dataset.tutti); break;
    case 'cosa-io': cosaIo(a.dataset.k); break;
    case 'cose-manda': mandaTesto(coseTesto(), 'Il messaggio è copiato: incollalo nel gruppo').then(ok => { if (ok) { ls('valigia-nuove', 0); schedule(); } }); break;
    case 'spese-vai': speseVai(); break;
    case 'condividi': manda(new URL('?v=' + T.id, location.href).href, 'Link copiato: incollalo in un messaggio', `${T.titolo}, ${dayRange()}`).then(ok => { if (!ok || !chiave() || ls('mandato')) return; ls('mandato', 1); const c = $('#salvalink'); if (c) { c.outerHTML = salvaLinkHTML(); vaiA($('#salvalink [data-act="link-mio"]')); } }); break;
    case 'link-mio': manda(new URL(`?v=${T.id}#creatore=${chiave()}`, location.href).href, 'Il tuo link è copiato: incollalo in una nota, solo per te').then(ok => { if (ok) { ls('link-mio', 1); $('#salvalink')?.remove(); } }); break;
    case 'link-dopo': ls('link-mio', 1); $('#salvalink')?.remove(); toast('Va bene: lo trovi in Info, in «Questo viaggio»'); break;
    case 'amico-ok': ls('amico', 1); $('#amico')?.remove(); break;
    case 'scelte': mandaTesto(scelteTesto(), 'Le tue scelte sono copiate: incollale nel gruppo'); break;
    case 'todo-manda': mandaTesto(todoTesto(), 'L\'elenco è copiato: incollalo nel gruppo'); break;
    case 'cancella': {
      if (!await ask('Il viaggio si cancella per tutti: il link smette di funzionare, anche per chi l\'ha già ricevuto.' + (L => L.length ? ` Spariscono anche ${L.join(' e ')} che hai salvato.` : '')([Store.all('alloggi').length && 'gli alloggi', Store.all('note').length && 'le note', Spese.vive(spese()).length && 'le spese', biglietti().length && 'i biglietti', diario().length && 'il diario'].filter(Boolean)) + ' Non si può tornare indietro.', 'Cancella per tutti')) break;
      a.disabled = true;
      try { await Database.cancella(T.id, chiave()); } catch (e) { console.error(e); a.disabled = false; toast('Non riesco a cancellarlo: controlla la connessione e riprova'); break; }
      await Viaggi.dimentica(T.id); location.href = './'; break;
    }
    case 'togli': if (await ask('Il viaggio sparisce dall\'elenco e si cancellano timbri, giochi, spunte, note, spese, diario, cose da portare, biglietti e alloggi salvati su questo telefono. Con il link si può riaprire.' + (chiave() ? ' Senza il tuo link personale, però, non potrai più ' + (window.CAMBIA ? 'cambiarlo o ' : '') + 'cancellarlo per tutti.' : ''), 'Togli')) { await Viaggi.dimentica(T.id); location.href = './'; } break;
    case 'sos': sosSheet(); break;
    case 'foto-salva': salvaTutto(); break;
    case 'install': if (installEvt) { installEvt.prompt(); installEvt = null; } break;
  }
});
document.addEventListener('change', e => {
  const a = e.target.closest('[data-lista]'); if (!a) return;
  const s = ls(a.dataset.lista) || {}; s[a.dataset.k] = a.checked; ls(a.dataset.lista, s); a.closest('li').classList.toggle('done', a.checked);
  const f = $('.fatte'); if (f && a.dataset.lista === 'todo') f.innerHTML = quanteFatte();
  const v = $('#p-valigia .quante'); if (v && a.dataset.lista === 'bag') v.textContent = valigiaQuante();
  const d = a.closest('.dormire'); if (d) d.querySelector('summary small').textContent = dormireQuante(d.querySelectorAll(':checked').length, d.querySelectorAll('input').length);
});

// ——— navigazione e ridisegno ———
const RENDER = { programma: renderProg, mappa: renderMap, scopri: renderScopri, giochi: renderGiochi, info: renderInfo };
let curView = '';
function route() {
  const h = location.hash.slice(1), v = RENDER[h] ? h : 'programma', changed = v !== curView, prima = !curView; curView = v;
  document.querySelectorAll('section[data-v]').forEach(s => s.classList.toggle('on', s.dataset.v === v));
  document.querySelectorAll('nav.tabs a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  RENDER[v](); renderHeader();
  if (!changed) return;
  layer.querySelector('.luogo')?._close();   // con "indietro" il foglio di un luogo non resta sopra un'altra sezione
  scrollTo(0, 0); if (prima) return;
  const da = history.state;   // c'è solo tornando indietro. Un attimo dopo, come in resta()
  vaiA(stesso(partenze[da?.n]) || da?.l && $(`#sc-${da.l} button`) || $(`#v-${v} h2`)); if (da?.y) queueMicrotask(() => scrollTo(0, da.y));   // se no, cambiata sezione si riparte dal suo titolo
}
let pend = false;
function schedule() { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; resta(RENDER[curView]); }); }
Store.on('*', schedule);
Store.on('timbri', () => setTimeout(checkBadges, 0));
addEventListener('hashchange', () => { route(); arrivati(); });
// Conta solo la larghezza: l'altezza cambia ogni volta che la barra del browser va e viene, e ridisegnando si chiuderebbe il posto appena toccato
let largo = innerWidth;
addEventListener('resize', () => { if (innerWidth === largo) return; largo = innerWidth; if (curView === 'mappa') resta(renderMap); });

if (phase() === 'during') openDays.add(dayIdx(today()));   // in viaggio si apre già il giorno di oggi
else if (phase() === 'pre' && mancanoGiorni(T.start) <= 1) openDays.add(0);   // la sera prima, il primo
// L'app resta aperta in tasca: quando si riprende in mano, "Adesso" e il giorno sono quelli giusti
let visto = Date.now(), giornoVisto = today();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { visto = Date.now(); return; }
  const nuovo = today() !== giornoVisto, ph = phase();
  if (curView !== 'programma' || !nuovo && (ph !== 'during' || Date.now() - visto < 6e4)) return;
  if (nuovo) { giornoVisto = today(); openDays.clear(); if (ph === 'during') openDays.add(dayIdx(giornoVisto)); scrollTo(0, 0); }
  resta(renderProg);
});
route(); arrivati();
checkBadges();
// Poco dopo l'apertura, una alla volta: chi apre il viaggio per mezzo minuto a casa lo ritrova intero dove non c'è segnale
if (!navigator.connection?.saveData) setTimeout(salvaTutto, 4000);
addEventListener('online', () => { if (!navigator.connection?.saveData) salvaTutto(); });
})();
