// La pagina di Daniele (?daniele): i viaggi creati, dal più nuovo. Si entra con Google.
// Che sia Daniele non lo decide questa pagina ma il database: senza il suo permesso (organizzatori/<codice utente>) non arriva niente.
(function () {
const V = window.Viaggi, B = window.Database, A = window.Abbina, box = document.getElementById('crea');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const data = s => new Date(s).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });
const quando = s => `il ${data(s.slice(0, 10) + 'T12:00')}${s.length > 10 ? ' alle ' + s.slice(11) : ''}`;
const BUDGET = ['basso', 'medio', 'alto'], CLIMA = ['freddo', 'mite', 'caldo'];
const { url, ...conf } = window.FIREBASE;   // url c'è solo nelle prove
const auth = firebase.initializeApp(conf).auth(), gettone = () => auth.currentUser.getIdToken();
let nomi = {}, L = [], altri = '';
const titolo = '<h2>Viaggi creati</h2>', esci = '<p class="piede"><button class="btn ghost" type="button" data-esci>Esci</button></p>';
const mostra = html => { box.innerHTML = html; };

const riga = d => {
  const v = V.pulito(d), n = v && nomi[v.dest + '/' + v.route], r = v?.r;
  if (!v) return `<li><b>Viaggio non leggibile</b><small>creato il ${esc(data(d.creato))}</small><div class="row"><button class="btn ghost" type="button" data-via="${esc(d.id)}">Cancella</button></div></li>`;
  return `<li><b>${esc(n ? n.route : v.route)}</b><small>${esc(n ? n.dest : v.dest)} · giorno 1: ${esc(data(v.start + 'T12:00'))}${v.variante ? ` · altro aeroporto: ${esc(v.variante)}` : ''}${v.modifiche ? ' · giorni cambiati' : ''}</small>
    <p class="small">${v.persone ? (v.persone === 1 ? '1 persona' : v.persone + ' persone') : 'Persone non dette'}, ${v.citta ? 'da ' + esc(A.CITTA[v.citta]) : 'città non detta'}</p>
    ${v.voli ? `<p class="small">Voli: ${[v.voli.arrivo && 'atterra ' + quando(v.voli.arrivo), v.voli.rientro && 'riparte ' + quando(v.voli.rientro)].filter(Boolean).map(esc).join(', ')}</p>` : ''}
    <p class="small">${v.flessibile ? 'Mese flessibile, ' : ''}${r.giorni} giorni, budget ${BUDGET[r.budget]}, clima ${CLIMA[r.clima]}, selvaggio ${r.selvaggio} su 5, fatica ${r.fatica} su 5</p>
    <p class="small mute">Creato il ${esc(data(d.creato))} · aperto il ${esc(data(d.aperto))}</p>
    <div class="row">${n ? `<a class="btn sec" href="?v=${esc(d.id)}">Apri</a>` : ''}<button class="btn ghost" type="button" data-via="${esc(d.id)}">Cancella per tutti</button></div></li>`;
};
const lista = () => mostra(`${titolo}<p class="mute small">${L.length ? `${altri ? 'Gli ultimi ' : ''}${L.length} ${L.length === 1 ? 'viaggio' : 'viaggi'}. Chi li ha creati non si vede: il database non lo sa.` : 'Ancora nessun viaggio.'}</p>
  <ul class="creati">${L.map(riga).join('')}</ul>${altri ? '<button class="btn wide" type="button" data-altri>Mostra altri</button>' : ''}<p class="small avv" role="alert" id="guaio"></p>${esci}`);
async function carica() {
  const x = await B.elenco(await gettone(), altri);
  L.push(...x.viaggi); altri = x.altri; lista();
}
const guaio = (e, t) => { console.error(e); const g = document.getElementById('guaio'); if (g) g.textContent = t; };

document.title = 'Viaggi creati · I Viaggi di Daniele';
temaIcon(); box.hidden = false; mostra(`${titolo}<p class="mute" role="status">Carico…</p>`);
auth.onAuthStateChanged(async u => {
  L = []; altri = '';
  if (!u) return mostra(`${titolo}<p>Questa pagina è solo per Daniele.</p><button class="btn" type="button" data-entra>Entra con Google</button><p class="small avv" role="alert" id="guaio"></p>`);
  try {
    const cat = await A.carica(f => fetch('catalogo/' + f).then(x => { if (!x.ok) throw new Error(f + ' ' + x.status); return x.json(); }));
    nomi = Object.fromEntries(cat.destinazioni.flatMap(D => D.routes.map(r => [D.id + '/' + r.id, { dest: D.dest.name, route: r.name }])));
    await carica();
  } catch (e) {
    console.error(e);
    mostra(e.stato === 'PERMISSION_DENIED'
      ? `${titolo}<p>Questo account Google non può vedere i viaggi.</p><p class="small">Se sei Daniele: nella console Firebase, in Firestore, crea la raccolta <b>organizzatori</b> con un documento che ha come ID questo codice, poi ricarica la pagina.</p><p class="box codice">${esc(u.uid)}</p>${esci}`
      : `${titolo}<p>Non riesco a leggere i viaggi. Controlla la connessione e riprova.</p><button class="btn" type="button" data-riprova>Riprova</button>${esci}`);
  }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act === 'tema-flip') { temaSet(temaDark() ? 'chiaro' : 'scuro'); temaIcon(); }
  else if ('riprova' in b.dataset) location.reload();
  else if ('esci' in b.dataset) auth.signOut();
  else if ('entra' in b.dataset) auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(x => { if (!/popup-closed|cancelled-popup/.test(x.code)) guaio(x, 'Accesso non riuscito: ' + ({ 'auth/popup-blocked': 'il browser ha bloccato la finestra di Google.', 'auth/admin-restricted-operation': 'questa pagina è solo per Daniele.' }[x.code] || 'riprova.')); });
  else if ('altri' in b.dataset) { b.disabled = true; carica().catch(x => { b.disabled = false; guaio(x, 'Non riesco a leggere gli altri: riprova.'); }); }
  else if (b.dataset.via) {
    // Due tocchi: il primo chiede conferma
    if (!b.dataset.certo) { b.dataset.certo = 1; b.textContent = 'Sicuro? Tocca ancora'; return; }
    b.disabled = true;
    try { await B.togli(await gettone(), b.dataset.via); L = L.filter(x => x.id !== b.dataset.via); lista(); }
    catch (x) { b.disabled = false; guaio(x, 'Non riesco a cancellarlo: riprova.'); }
  }
});
})();
