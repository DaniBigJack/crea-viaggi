// Le cose da portare che aggiunge chi parte: le proprie, e quelle che servono a tutti con scritto chi le porta. Quelle consigliate per il viaggio vengono dal catalogo (T.valigia).
// Come le spese (spese.js) stanno solo su questo telefono (archivio.js, raccolta "valigia"): niente nel database, nel PDF o nel calendario. Con «Manda» escono solo quelle per tutti, e aprire il link le unisce a quelle dell'altro telefono: le proprie non partono mai.
(function (root) {
  const A = root.Alloggi || require('./alloggi.js'), MAX = { cosa: 60, chi: 24, quante: 80 };
  const cosa = s => A.riga(s, MAX.cosa).replace(/^./, c => c.toUpperCase()), chi = s => A.riga(s, MAX.chi);
  // Una cosa è il suo nome: «Phon» e «phon», scritti su due telefoni, sono la stessa. Solo segni che trasloco.js fa passare
  const piano = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const chiave = t => 'v-' + [...piano(cosa(t))].map(c => /[a-z0-9]/.test(c) ? c : c === ' ' ? '-' : '_' + c.codePointAt(0).toString(36)).join('').slice(0, 100);

  // ——— una cosa: { id, t: il nome, r: quante volte è cambiata, tutti: serve a tutti, chi: chi la porta (vuoto = ancora nessuno), via: tolta } ———
  // via si tiene solo per quelle di tutti: se no tornerebbero dal telefono di un altro
  const vive = L => L.filter(x => !x.via), mie = L => vive(L).filter(x => !x.tutti), comuni = L => vive(L).filter(x => x.tutti), nomi = L => L.slice().sort((a, b) => a.t.localeCompare(b.t, 'it'));
  // prima: quella che su questo telefono ha già quel nome, anche se tolta
  const nuova = (t, tutti, porta, prima) => ({ id: chiave(t), t: cosa(t), r: prima?.tutti ? prima.r + 1 : 0, ...(tutti ? { tutti: true, chi: chi(porta) } : {}) });
  const tolta = x => ({ id: x.id, t: x.t, r: x.r + 1, tutti: true, via: true });
  const stesso = (a, b) => !!piano(a) && piano(a) === piano(b);

  // ——— unire due telefoni: della stessa cosa vale quella cambiata più volte. Se sono pari si sceglie sempre la stessa, chiunque apra il link di chi ———
  const vince = (a, b) => a.r !== b.r ? a.r > b.r : !a.via !== !b.via ? !!a.via : !a.via && piano(a.chi) > piano(b.chi);
  // arrivano: quello che c'è di nuovo in loro. che: nuova, cambiata, tolta, o vuoto se qui non c'è niente da vedere. Una cosa solo mia che arriva per tutti diventa di tutti
  function novita(qui, loro) {
    const M = new Map(qui.filter(x => x.tutti).map(x => [x.id, x]));
    return loro.filter(x => !M.has(x.id) || vince(x, M.get(x.id))).map(x => { const p = M.get(x.id), era = p && !p.via; return { x, prima: p, che: x.via ? (era ? 'tolta' : '') : era ? 'cambiata' : 'nuova' }; });
  }

  // ——— il link: [[nome, quante volte, chi, tolta]…], solo quelle di tutti ———
  const nelLink = L => A.impacca(L.filter(x => x.tutti).map(x => x.via ? [x.t, x.r, '', 1] : [x.t, x.r, x.chi || '']));
  // null = nel testo non ce ne sono. [] = c'erano, ma il link non è intero. Può averlo scritto chiunque: si prende solo quello che ha la forma giusta
  const dalLink = s => A.spacchetta(s, 'valigia', MAX.quante * 2)?.map(([t, r, c, via]) => typeof t !== 'string' || !cosa(t) || !Number.isInteger(r) || r < 0 || r > 1e6 ? null : { id: chiave(t), t: cosa(t), r, tutti: true, ...(via ? { via: true } : { chi: chi(typeof c === 'string' ? c : '') }) })
    .filter((x, i, L) => x && L.findIndex(y => y?.id === x.id) === i) ?? null;

  // ——— quelle che si dimenticano: si aggiungono con un tocco. Non compaiono se l'elenco del viaggio o il proprio le ha già. Solo cose che valgono ovunque: quello che dipende dal posto lo dice il catalogo ———
  const SPESSO = [['Caricatore del telefono', /caricator|caricabatter/], ['Medicine personali', /medicin|farmac/], ['Lenti o occhiali da vista di riserva', /lenti|da vista/], ['Spazzolino e dentifricio', /spazzolin/], ['Powerbank', /powerbank|batteria/], ['Cavo per caricare in auto', /cavo/, 'auto'], ['Qualcosa da leggere', /legger|libro/, 'mezzi']];
  const TUTTI = [['Cerotti e disinfettante', /cerott|disinfett|soccorso/], ['Phon', /phon|asciugacap/], ['Sapone per lavare i panni', /sapone|bucato/], ['Presa multipla', /multipla|ciabatta elettrica/]];
  // ci sono: i nomi già in elenco. auto: se qualcuno guida
  function spesso(ciSono, { auto, tutti } = {}) {
    const L = ciSono.map(piano); return (tutti ? TUTTI : SPESSO).filter(([t, re, solo]) => (!solo || (solo === 'auto') === !!auto) && !L.some(x => re.test(x) || x === piano(t))).map(x => x[0]);
  }

  // Le righe del messaggio, da leggere anche senza aprire il link
  const righe = L => nomi(comuni(L)).map(x => `- ${x.t}: ${x.chi || 'ancora nessuno'}`);

  const api = { MAX, cosa, chi, chiave, vive, mie, comuni, nomi, nuova, tolta, stesso, novita, nelLink, dalLink, spesso, righe };
  if (typeof module === 'object') module.exports = api; else root.Valigia = api;
})(typeof window === 'object' ? window : globalThis);
