// Il cambio di indirizzo dell'app. Quello che il telefono tiene per un sito (elenco dei viaggi, chiavi di chi li ha creati, spunte, timbri, giochi, scelte) resta legato a quell'indirizzo: il browser non lo porta nel nuovo.
// Lo porta questo file: il vecchio indirizzo prepara tutto (prendi) e lo mette nel link, dopo #trasloco=. Quello che sta dopo # il browser non lo manda a nessun server. Il nuovo indirizzo lo mette al suo posto (metti).
// Un link può averlo scritto chiunque: si prende solo quello che ha la forma giusta, e si aggiunge senza cambiare niente di quello che nel nuovo indirizzo c'è già.
// Nel nuovo indirizzo lo carica loader.js, solo quando serve. Nel vecchio sta nella paginetta fatta da strumenti/pubblica.js.
(function (root) {
  const LISTA = 'crea-viaggi:viaggi', FATTI = 'crea-viaggi:trasloco', ESEMPIO = 'albania-sud';
  // Un viaggio creato, o uno dei primi, che hanno tutto scritto nel link
  const ID = /^([A-Za-z0-9]{22}|[a-z0-9-]{1,40}\.[a-z0-9-]{1,60}\.20\d\d-\d\d-\d\d\.\d{1,2}(-\d{1,2}){5})$/, CHIAVE = /^[A-Za-z0-9]{22}$/;
  // Restano di là: il numero WhatsApp e le previsioni, che si riscaricano, e "link salvato", perché il link personale con il nuovo indirizzo è un altro e va salvato di nuovo
  const NOSTRE = /^crea-viaggi:(viaggi|risposte|chi|tema|da-parte|voti|nome|libro:[\w.:-]{1,200})$/, DEL_VIAGGIO = /^trip:([\w.-]{1,130}):((?!ui:(link-mio|sim)$)[\w:-]{1,40})$/;
  const MAX_LINK = 60000, MAX_TESTO = 2e6;   // lettere: con link quasi così lunghi si è provato in Chromium e nel motore di Safari

  const leggi = s => { try { return JSON.parse(s); } catch (e) {} };
  const oggetto = x => !!x && typeof x === 'object' && !Array.isArray(x);
  // Numeri, sì e no, testi corti (il più lungo è una pagina del diario, diario.js) senza i segni con cui si scrive una pagina. Il resto si lascia fuori, pezzo per pezzo
  function pulito(x, sotto = 4) {
    if (x === null || typeof x === 'boolean' || Number.isFinite(x)) return x;
    if (typeof x === 'string') return x.length <= 2000 && !/[<>"`\\]/.test(x) ? x : undefined;
    if (!sotto || typeof x !== 'object') return;
    if (Array.isArray(x)) return x.slice(0, 500).map(y => pulito(y, sotto - 1)).filter(y => y !== undefined);
    return Object.fromEntries(Object.entries(x).slice(0, 2000).filter(([k]) => /^[\w.:-]{1,120}$/.test(k) && k !== '__proto__').map(([k, y]) => [k, pulito(y, sotto - 1)]).filter(([, y]) => y !== undefined));
  }
  // L'elenco dei viaggi: { id, nome, v: il viaggio, k: la chiave }. Che il viaggio sia giusto lo guarda viaggi.js ogni volta che lo legge
  const elenco = L => (Array.isArray(L) ? L : []).slice(0, 300).filter(x => oggetto(x) && typeof x.id === 'string' && ID.test(x.id))
    .map(x => ({ id: x.id, nome: String(x.nome || 'Viaggio').replace(/[<>"`\\]/g, '').slice(0, 200), ...(oggetto(x.v) ? { v: pulito(x.v) } : {}), ...(typeof x.k === 'string' && CHIAVE.test(x.k) ? { k: x.k } : {}) }));
  const chiavi = memoria => Array.from({ length: memoria.length }, (_, i) => memoria.key(i)).filter(Boolean).sort();
  // Nello stesso indirizzo può esserci un'altra app, che chiama "trip:" anche i suoi viaggi: si prendono solo quelli del nostro elenco
  const vaBene = (k, ids) => NOSTRE.test(k) || ids.has((k.match(DEL_VIAGGIO) || [])[1]);

  // ——— nel vecchio indirizzo ———
  function raccogli(memoria, senza = 0) {
    const L = elenco(leggi(memoria.getItem(LISTA))), ids = new Set([ESEMPIO, ...L.slice(0, L.length - senza).map(x => x.id)]), d = {};
    for (const k of chiavi(memoria)) if (vaBene(k, ids)) { const s = memoria.getItem(k), x = leggi(s); d[k] = k === LISTA ? L : x === undefined ? s : x; }
    if (!L.length) delete d[LISTA];
    return { d, altri: ids.size - 1 };
  }
  // Il testo da mettere nel link, vuoto se non c'è niente. Se è troppo lungo si lasciano indietro spunte e timbri dei viaggi aperti da più tempo: i viaggi e le chiavi ci sono sempre
  async function prendi(memoria) {
    for (let senza = 0; ; senza++) {
      const { d, altri } = raccogli(memoria, senza);
      if (!Object.keys(d).length) return '';
      const s = await imballa(JSON.stringify(d));
      if (s.length <= MAX_LINK || !altri) return s;
    }
  }

  // ——— dal testo al link e ritorno: '1' = compresso, '0' = così com'è, per i browser che non sanno comprimere ———
  const lettere = u8 => btoa(Array.from(u8, n => String.fromCharCode(n)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const numeri = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function passa(u8, filtro) {
    const r = new Blob([u8]).stream().pipeThrough(filtro).getReader(), pezzi = [];
    for (let n = 0; ;) {
      const { done, value } = await r.read();
      if (done) return new Uint8Array(await new Blob(pezzi).arrayBuffer());
      if ((n += value.length) > MAX_TESTO) { r.cancel().catch(() => {}); throw new Error('troppo grande'); }   // poche lettere possono gonfiarsi fino a riempire la memoria
      pezzi.push(value);
    }
  }
  async function imballa(testo) {
    const u8 = new TextEncoder().encode(testo);
    try { return '1' + lettere(await passa(u8, new CompressionStream('deflate-raw'))); } catch (e) { return '0' + lettere(u8); }
  }
  async function apri(s) {
    const u8 = numeri(s.slice(1));
    return new TextDecoder().decode(s[0] === '1' ? await passa(u8, new DecompressionStream('deflate-raw')) : u8);
  }
  const impronta = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 8).map(n => n.toString(16).padStart(2, '0')).join('');

  // ——— nel nuovo indirizzo ———
  // Dice quanti viaggi sono arrivati, o null se questo stesso pacco era già stato aperto: chi ripassa dal vecchio indirizzo non si ritrova le cose che qui ha tolto
  async function metti(pacco, memoria) {
    const testo = await apri(pacco), d = leggi(testo), chi = await impronta(testo), fatti = leggi(memoria.getItem(FATTI)) || [];
    if (!oggetto(d)) throw new Error('pacco illeggibile');
    if (Array.isArray(fatti) && fatti.includes(chi)) return null;
    const qui = elenco(leggi(memoria.getItem(LISTA))), arrivati = elenco(d[LISTA]), nuovi = arrivati.filter(x => !qui.some(y => y.id === x.id));
    const ids = new Set([ESEMPIO, ...qui.map(x => x.id), ...arrivati.map(x => x.id)]);
    if (arrivati.length) memoria.setItem(LISTA, JSON.stringify([...qui.map(x => ({ ...arrivati.find(y => y.id === x.id), ...x })), ...nuovi]));
    for (const [k, v] of Object.entries(d)) {
      const x = pulito(v), prima = memoria.getItem(k), y = prima != null && leggi(prima);
      if (k === LISTA || !vaBene(k, ids) || x === undefined) continue;
      if (k === 'crea-viaggi:tema') { if (prima == null && /^(chiaro|scuro)$/.test(x)) memoria.setItem(k, x); }
      else if (prima == null) memoria.setItem(k, JSON.stringify(x));
      else if (k.startsWith('trip:') && oggetto(x) && oggetto(y)) memoria.setItem(k, JSON.stringify({ ...x, ...y }));   // un timbro alla volta: vale quello che c'è già qui
    }
    memoria.setItem(FATTI, JSON.stringify([chi, ...(Array.isArray(fatti) ? fatti : [])].slice(0, 10)));
    return nuovi.length;
  }

  // Lo si dice una volta: chi aveva l'icona sulla schermata Home deve rimetterla, perché quella vecchia passa sempre dal vecchio indirizzo
  function avviso(n) {
    const d = document.createElement('div');
    d.className = 'upd'; d.setAttribute('role', 'status');
    d.innerHTML = `<span>L'app ha un indirizzo nuovo, e ${n === 1 ? 'il tuo viaggio è già qui' : 'i tuoi viaggi sono già qui'}. Se avevi l'icona, rimettila.</span><button type="button">Ho capito</button>`;
    d.querySelector('button').onclick = () => d.remove();
    document.body.append(d);
  }

  const api = { prendi, metti, avviso, imballa, MAX_LINK };
  if (typeof module === 'object') module.exports = api; else root.Trasloco = api;
})(this);
