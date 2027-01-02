// «Raccontaci il viaggio», la pagina: il riquadro dove si scrive (nella prima domanda) e #racconto, dove si controlla quello che si è capito prima di cercare i viaggi. A leggere la frase è racconto.js; a scegliere i viaggi resta abbina.js, con le risposte confermate qui.
// La frase e quello che se ne capisce stanno solo in memoria: chiusa la pagina spariscono. Si salvano le risposte, e solo quando si tocca «Vedi i viaggi». Si accende e si spegne in config.js (RACCONTA).
(function () {
  // racconto.js, che legge la frase, arriva dopo la prima pagina (loader.js, Resto): qui si prende quando c'è. LUNGO è lo stesso di là
  const LUNGO = 700; let L, daLeggere = '';
  const A = window.Abbina, esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const maiu = s => s[0].toUpperCase() + s.slice(1), cita = s => `«${esc(s)}»`, citate = P => [...new Set(P.map(s => s.replace(/^(?:e|ed|ma|però|poi)\s+(?=\S+\s)|\s+(?:e|ed|o|ma)$/gi, '')))].map(cita).join(', '), euro = n => n.toLocaleString('it-IT') + ' €';
  // s: { frase, prime: le domande che mancavano aprendo la pagina: stanno in cima e lì restano anche dopo la risposta, x: quello che si è capito, tocchi: le risposte scelte a mano, voglie: i desideri accesi adesso, aperto: la domanda che si sta cambiando, ai: '', 'aspetta', 'no' o 'rete' }. p: quello che presta crea.js { cat, Q, mostra, fine(risposte, chi), meta(id, mese), pieno(): ha già le sei risposte, adesso(): come si dicono }
  let s = null, p = null, el = null;

  const box = solo => !window.RACCONTA ? '' : `<form class="racconta${solo || s?.frase ? ' aperto' : ''}"><label for="rc-t">Racconta il viaggio con parole tue</label><textarea id="rc-t" rows="2" maxlength="${LUNGO}" autocomplete="off" enterkeyhint="go"${window.PAROLE_AI ? ' aria-describedby="rc-n"' : ''} placeholder="Una settimana a maggio in due, mare e paesini, senza guidare tanto">${esc(s?.frase || '')}</textarea><p class="small mute" role="status" data-restano hidden></p>
    <div class="poi"><button class="btn wide" type="submit">Pianifica</button>${window.PAROLE_AI ? '<p class="small mute" id="rc-n">Quello che l\'app non capisce da sola lo legge un\'intelligenza artificiale: non scrivere nomi o cose private.</p>' : ''}</div></form>${solo ? '' : '<p class="oppure" id="oppure">Oppure rispondi alle sei domande</p>'}`;

  // ——— le risposte, come stanno adesso ———
  const NOMI = { mese: 'Quando', giorni: 'Quanti giorni', budget: 'Budget', clima: 'Clima', selvaggio: 'Selvaggio o comodo', fatica: 'Fatica', persone: 'In quanti', citta: 'Da dove', senza: 'Auto', dove: 'Dove' };
  const presa = k => k in s.tocchi ? s.tocchi[k] == null ? null : { v: s.tocchi[k], mio: true } : k === 'persone' || k === 'citta' || k === 'senza' || k === 'dove' ? s.x[k] : s.x.r[k];
  // La cifra detta si rifà a ogni risposta: "900 euro" vuol dire una cosa in 7 giorni e un'altra in 10
  const soldi = () => s.x.soldi && !s.x.aperte.budget?.contro && L.conto(s.x.soldi, presa('giorni')?.v, presa('persone')?.v, p.cat.regole.matching);
  const alGiorno = c => c.giorno.length > 1 && c.giorno[0] !== c.giorno[1] ? `da ${euro(c.giorno[0])} a ${euro(c.giorno[1])}` : `circa ${euro(c.giorno[0])}`;
  function risposta(k) {
    const y = presa(k); if (k !== 'budget' || y?.mio || !s.x.soldi || s.x.aperte.budget?.contro) return y;
    const c = soldi(); return c.v != null ? { v: c.v, per: s.x.soldi.per_, nota: c.conti.length === 1 ? `${alGiorno(c.conti[0])} al giorno a testa` : '' } : null;
  }
  // Perché una domanda è ancora aperta, e fra quali risposte si sceglie
  function aperta(k) {
    const a = s.x.aperte[k], [g1, g2] = p.cat.regole.matching.days, c = k === 'budget' && soldi();
    if (c) {
      const per = cita(s.x.soldi.per_), T = Object.fromEntries(c.conti.map(x => [x.come, x]));
      return { tra: c.conti.flatMap(x => x.v), testo: c.manca === 'notte' ? `${per} è un prezzo a notte. Qui conta tutto quello che spendi in un giorno, senza il volo.` : c.manca === 'volo' ? `${per} comprende il volo. Qui il budget è senza volo: quanto resta al giorno?` : c.manca === 'giorni' ? `${per}: per fare il conto serve sapere quanti giorni.`
        : c.manca === 'persone' ? `${per}: ${T.testa ? `se è a testa, ${T.testa.v.length ? alGiorno(T.testa) + ' al giorno' : ''}. Se è per tutti` : 'è per tutti: per fare il conto'}, serve sapere in quanti siete.` : T.tutti && T.testa ? `${per} a testa sono ${alGiorno(T.testa)} al giorno; se è per tutti, ${alGiorno(T.tutti)}.` : `${per}: ${alGiorno(c.conti[0])} al giorno a testa.` };
    }
    if (!a) return { tra: [], testo: 'Non l\'hai detto.' + ({ budget: ' Al giorno a persona, senza il volo.', clima: ` Mite vuol dire da ${p.cat.regole.matching.tmax_c.join(' a ')} °C.` }[k] || '') };
    const d = citate(a.detto); if (k === 'giorni' && (a.corto || a.lungo) && !a.tra.length) return { tra: [], testo: `${d}: qui i viaggi vanno da ${g1} a ${g2} giorni.` };
    return { tra: a.tra, testo: a.contro ? `${d}: non vanno d'accordo. Quale vale?` : `${d}: ${{ mese: 'quale mese?', giorni: 'quanti in tutto?', budget: 'quanto, più o meno?', clima: 'che clima, allora?', selvaggio: 'quanto?', fatica: 'quanta fatica?' }[k]}` };
  }
  const servonoPersone = () => !presa('persone') && s.x.soldi && !['notte', 'volo'].includes(soldi()?.manca) && risposta('budget') == null && s.x.soldi.per !== 'testa';
  // Queste due si possono lasciare aperte: cambiano meno le proposte, e si scelgono anche dopo, guardandole (A.libere)
  const DOPO = ['selvaggio', 'fatica'], mancano = () => L.CHIAVI.filter(k => !DOPO.includes(k) && risposta(k) == null);

  // ——— una riga per domanda ———
  const scelte = (k, V, tra, v) => `<div class="chips wrap" role="group" aria-label="${esc(NOMI[k])}">${V.map(([x, nome, intero]) => `<button type="button" data-rc="${k}" data-val="${x}" aria-pressed="${x === v}"${intero || tra.includes(x) ? ` aria-label="${esc((intero || nome) + (tra.includes(x) ? ', forse' : ''))}"` : ''}${tra.includes(x) ? ' class="forse"' : ''}>${esc(nome)}</button>`).join('')}</div>`;
  const VALORI = k => k === 'persone' ? Array.from({ length: 12 }, (_, i) => [i + 1, String(i + 1), i ? `${i + 1} persone` : 'Una persona']) : p.Q.find(q => q.k === k).v.map(([v, n, d, intero]) => [v, k === 'budget' ? maiu(d) : n, intero || (k === 'budget' || k === 'clima' ? `${n}: ${d}` : '')]);
  const detta = (k, v) => k === 'persone' ? v === 1 ? 'Una persona' : v + ' persone' : k === 'budget' ? p.Q.find(q => q.k === k).s(v).replace('Budget ', '').replace(/^./, c => c.toUpperCase()) + ': ' + VALORI(k)[v][1].toLowerCase() : k === 'fatica' ? VALORI(k)[v - 1][1] : p.Q.find(q => q.k === k).s(v);
  function riga(k) {
    const y = risposta(k), a = y ? null : k === 'persone' ? { tra: [], testo: 'Serve per il budget, che è a persona.' } : aperta(k), poi = !y && DOPO.includes(k), detto = poi && !!s.x.aperte[k], apre = s.aperto === k || !y && (!poi || detto);
    return `<section class="rc${y || poi ? apre ? '' : ' detta' : ' manca'}" data-riga="${k}"><div class="su2"><div><h4>${esc(NOMI[k])}</h4>${y ? `<p class="val">${esc(detta(k, y.v))}</p>` : ''}<p class="small mute">${y ? y.mio ? 'L\'hai scelto tu.' : `${y.ai ? 'Letto dall\'intelligenza artificiale in ' : 'Da '}${cita(y.per)}${y.nota ? ': ' + esc(y.nota) : ''}${y.ai ? '. Controlla.' : ''}` : a.testo}</p></div>${y || poi && !detto ? `<button class="btn ghost" type="button" data-rc="apri" data-val="${k}" aria-expanded="${apre}" aria-label="${y ? 'Cambia' : 'Scegli'}: ${esc(NOMI[k])}">${apre ? 'Chiudi' : y ? 'Cambia' : 'Scegli'}</button>` : poi || k === 'persone' ? '' : '<span class="tag">Manca</span>'}</div>${apre ? scelte(k, VALORI(k), a?.tra || [], y?.v) : ''}</section>`;
  }
  // Città e «senza auto» si possono solo togliere: la città si sceglie dopo, nel viaggio, e l'auto sopra le proposte
  function extra(k) {
    const y = presa(k); if (!y) return '';
    return `<section class="rc detta" data-riga="${k}"><div class="su2"><div><h4>${esc(NOMI[k])}</h4><p class="val">${esc(k === 'senza' ? 'Solo viaggi senza auto' : k === 'dove' ? `Solo ${y.v.nome}: ${y.v.ids.length === 1 ? 'una meta' : y.v.ids.length + ' mete'}` : y.v === 'altra' ? 'Un\'altra città' : A.CITTA[y.v])}</p><p class="small mute">${y.ai ? 'Letto dall\'intelligenza artificiale in ' : 'Da '}${cita(y.per)}${y.ai ? '. Controlla.' : ''}</p></div><button class="btn ghost" type="button" data-rc="togli" data-val="${k}" aria-label="Togli: ${esc(NOMI[k])}">Togli</button></div></section>`;
  }

  // ——— i posti nominati, e quello che le domande non chiedono ———
  const D = id => p.cat.destinazioni.find(d => d.id === id), quanti = n => n === 1 ? 'Un viaggio pronto' : n + ' viaggi pronti';
  function posti() {
    const m = risposta('mese')?.v, tasto = (id, cl = 'sec') => { const d = D(id), va = m ? d.routes.filter(r => r.months.includes(m)).length : 0; return `<button class="btn ${cl}" type="button" data-rc="meta" data-val="${esc(id)}">${esc(d.dest.name)}<small>${quanti(d.routes.length)}${m ? va ? `, ${va === d.routes.length ? d.routes.length === 1 ? 'va bene' : 'tutti vanno bene' : va === 1 ? 'uno va bene' : va + ' vanno bene'} ${esc(A.aMese(m))}` : `, nessuno va bene ${esc(A.aMese(m))}` : ''}</small></button>`; };
    const M = s.x.mete, F = s.x.fuori, detto = [...new Set(M.flatMap(x => [x.per, ...(x.anche || [])]))].sort((a, b) => s.frase.indexOf(a) - s.frase.indexOf(b));
    return (M.length ? `<div class="box rcm"><b>${citate(detto)}: ${detto.length > 1 ? 'ci sono' : 'c\'è'}!</b>${M.map(x => tasto(x.id, '')).join('')}<p class="small mute">${M.some(x => !x.paragone) ? 'Le risposte qui sotto cercano fra tutte le mete, ma questi viaggi vengono prima, se vanno bene.' : 'Le risposte qui sotto, invece, cercano fra tutte le mete.'}</p></div>` : '')
      + F.map(f => { const altre = f.ids.filter(id => !M.some(x => x.id === id)); return `<div class="nota rcm"><b>${cita(f.per)} non c'è ancora.</b> Non è fra le nostre mete.${altre.length ? ` Dello stesso Paese abbiamo:${altre.map(id => tasto(id)).join('')}` : ' Con le risposte qui sotto cerchi fra quelle che ci sono.'}</div>`; }).join('');
  }
  // I desideri: quelli detti nella frase sono già accesi, e si tolgono o si aggiungono con un tocco. Decidono quali viaggi vengono prima (abbina.js)
  function gusti() {
    const senza = !!presa('senza')?.v, V = A.voglie({ voglie: s.voglie, senza }), C = s.cose, per = s.x.altro.filter(y => y.voglie?.some(k => V.includes(k)) || y.cose?.some(k => C.includes(k))).map(y => y.per).filter((y, i, L) => !L.some((z, j) => j !== i && (z.length > y.length || z.length === y.length && j < i) && z.toLowerCase().includes(y.toLowerCase())));
    return `<section class="rc" data-riga="voglie"><h4>Che cosa ti piace</h4>${V.length || C.length ? `<p class="val">${esc(maiu([...C.map(k => A.COSE[k].n), ...V.filter(k => !C.some(c => A.COSE[c].largo === k)).map(k => A.VOGLIE[k])].join(', ').toLowerCase()))}</p>` : ''}<p class="small mute">${per.length ? `Da ${citate(per)}. ` : ''}${C.length ? 'Vengono prima i viaggi con una tappa dedicata. Tocca per togliere.' : V.length ? `Vengono prima i viaggi ${V.length === 1 && V[0] === 'bambini' ? 'più leggeri: poca guida, pochi cambi d\'albergo, poche camminate' : 'che ne hanno di più'}. Tocca per togliere.` : 'Se vuoi, tocca: vengono prima i viaggi che ne hanno di più.'}</p><div class="chips wrap" role="group" aria-label="Che cosa ti piace">${Object.entries(A.VOGLIE).filter(([k]) => k !== 'auto' || !senza).map(([k, n]) => `<button type="button" data-rc="voglia" data-val="${k}" aria-pressed="${V.includes(k)}">${esc(n)}</button>`).join('')}${A.cose({ cose: s.x.altro.flatMap(y => y.cose || []) }).map(k => `<button type="button" data-rc="cosa" data-val="${k}" aria-pressed="${C.includes(k)}">${esc(A.COSE[k].n)}</button>`).join('')}</div></section>`;
  }
  function resto() {
    const di = che => s.x.altro.filter(y => y.che === che), detti = che => citate(di(che).map(y => y.per)), R = [];
    if (di('servizio').length) R.push(`${detti('servizio')}: questo non si può ancora chiedere.`);
    if (di('zona').length) R.push(`${detti('zona')}: lì non abbiamo ancora mete, oppure non sappiamo quali intendi. Le trovi tutte in <a href="#mete">Tutte le mete</a>.`);
    for (const [L, t] of [[di('tranne').filter(y => y.ids.length), 'lo lasciamo fuori dalle proposte. Sopra i viaggi puoi rimetterlo.'], [di('tranne').filter(y => !y.ids.length), 'non è fra le nostre mete, quindi non esce.']]) if (L.length) R.push(`${citate(L.map(y => y.per))}: ${t}`);
    if (di('accesso').length) R.push(`${detti('accesso')}: non sappiamo ancora quali tappe siano accessibili. Da verificare prima di scegliere.${di('accesso').some(y => /rotelle|carrozz/i.test(y.per)) ? ' "Per tutti" vuol dire che si cammina poco, non che il viaggio sia adatto a una sedia a rotelle: non lo abbiamo verificato.' : ''}`);
    if (di('mezzo').length) R.push(`${detti('mezzo')}: i viaggi partono con un volo e, dove serve, un'auto a noleggio.`);
    if (di('citta').length) R.push(`${detti('citta')}: la città da cui parti si sceglie dopo, quando apri un viaggio. Fra le mete non c'è.`);
    if (di('passato').length) R.push(`${detti('passato')}: è un viaggio già fatto, non lo contiamo.`);
    if (!s.prime.length && nonCapito()) R.push(nonCapito());
    return R.length ? `<h3 class="rch">Quello che non entra nelle domande</h3><ul class="rcr">${R.map(t => `<li>${t}</li>`).join('')}</ul>` : '';
  }
  const nonCapito = () => s.x.dubbi.length && s.ai !== 'aspetta' ? `<b>Non abbiamo capito:</b> ${citate(s.x.dubbi)}.` : '';
  // Prima quello che manca, poi quello che si è capito: chi legge non deve cercare che cosa resta da fare
  function gruppi(chiedePersone, M) {
    const prime = L.CHIAVI.flatMap(k => !s.prime.includes(k) ? [] : k === 'budget' && (chiedePersone || s.prime.includes('persone')) ? ['persone', k] : [k]), poi = L.CHIAVI.filter(k => !s.prime.includes(k) && !s.dopo.includes(k)).flatMap(k => k === 'budget' && !prime.includes('persone') && (chiedePersone || presa('persone')) ? ['persone', k] : [k]);
    if (!prime.includes('persone') && !poi.includes('persone') && presa('persone')) poi.push('persone');
    const altre = poi.map(riga).join('') + extra('dove') + extra('citta') + extra('senza'), n = nonCapito();
    return `<div class="rcs">${prime.length ? `<h3 class="rch">${M.length ? M.length === 1 ? 'Manca una risposta' : `Mancano ${M.length} risposte` : 'Non manca più niente'}</h3><div class="gr">${prime.map(riga).join('')}</div>${n ? `<p class="small rcn">${n} Se conta per una delle domande, scegli tu.</p>` : ''}` : ''}${altre ? `<h3 class="rch">Abbiamo capito</h3><div class="gr">${altre}</div>` : ''}${s.dopo.length ? `<h3 class="rch">Se vuoi, adesso o dopo</h3><p class="small mute">Puoi scegliere anche guardando i viaggi.</p><div class="gr">${s.dopo.map(riga).join('')}</div>` : ''}${gusti()}</div>`;
  }
  const STATO = { aspetta: 'Un\'intelligenza artificiale sta leggendo il resto della frase…', no: 'Adesso l\'intelligenza artificiale non risponde: vale quello che l\'app ha capito da sola.', rete: 'Sei senza rete: vale quello che l\'app ha capito da sola.' };

  // Si ridisegna solo l'interno: chi sta toccando resta dov'è
  // ferma: la risposta dell'AI arriva mentre si legge o si tocca. La domanda che si sta guardando non si sposta sotto il dito
  function disegna(fuoco, ferma) {
    if (!el?.isConnected) return;
    const R = ferma ? [...el.querySelectorAll('[data-riga]')].map(r => [r, r.getBoundingClientRect()]) : [], [guarda, { top: alto } = {}] = R.find(([, b]) => b.top >= 58 && b.top < innerHeight) || R.find(([, b]) => b.bottom > 58) || [];   // 58: sotto l'intestazione
    const y = scrollY, M = mancano(), chiedePersone = servonoPersone();
    el.querySelector('.stato').textContent = STATO[s.ai] || ''; el.querySelector('.stato').hidden = !s.ai;
    el.querySelector('.corpo').innerHTML = `${posti()}${L.CHIAVI.every(k => risposta(k) == null) && !presa('persone') && !s.x.mete.length && !s.ai ? '<p>Da questa frase non abbiamo ricavato risposte. Puoi darle qui.</p>' : ''}${gruppi(chiedePersone, M)}${resto()}
      ${s.x.fuori.length && window.Chiedi ? Chiedi.box('Vuoi proprio quel posto?', 'Scrivi a Daniele dove vorresti andare: le destinazioni nuove si preparano su richiesta.', `Ciao Daniele! Nella tua app non ho trovato il posto che cerco.\n\nMi piacerebbe andare a: ${s.x.fuori.map(f => f.nome).join(', ')}`) : ''}
      <div class="fine"><button class="btn wide" type="button" data-rc="fine">${M.length ? M.length === 1 ? 'Rispondi a quella che manca' : `Rispondi alle ${M.length} che mancano` : 'Vedi i viaggi'}</button></div>${p.pieno() ? `<p class="small mute">${RESTANO} <a href="#proposte">Torna alle proposte</a></p>` : ''}`;
    scrollTo(0, y); if (guarda && scrollY > 0) scrollBy(0, el.querySelector(`[data-riga="${guarda.dataset.riga}"]`).getBoundingClientRect().top - alto); if (fuoco) el.querySelector(fuoco)?.focus({ preventScroll: true });
  }

  // ——— l'AI ———
  // Solo se resta qualcosa di non capito e qualche domanda è aperta. Parte il pezzo di frase, ripulito, con i nomi delle domande: niente altro. Chi intanto ha toccato una risposta tiene la sua
  async function chiediAI() {
    const io = s, x = io.x.chiedere; if (!window.PAROLE_AI || !x) return;
    if (navigator.onLine === false) return void (io.ai = 'rete');
    io.ai = 'aspetta';
    try {
      const q = await fetch(window.PAROLE_AI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ tipo: 'racconto', frase: x.frase, mancano: x.mancano, tra: x.tra }) });
      if (!q.ok) throw new Error('AI ' + q.status); const j = await q.json(); if (!j?.risposte) throw new Error('AI: risposta non leggibile');
      io.x = L.aggiungi(io.x, j.risposte); io.ai = '';
    } catch (e) { console.warn(e); io.ai = 'no'; }
    if (s === io) disegna(el?.contains(document.activeElement) && document.activeElement.dataset.rc ? `[data-rc="${document.activeElement.dataset.rc}"][data-val="${document.activeElement.dataset.val ?? ''}"]` : '', true);
  }

  function leggi(frase) {
    const x = L.capisci(frase, { cat: p.cat, oggi: new Date().toLocaleDateString('sv-SE'), citta: A.CITTA }); s = { frase, x, tocchi: {}, voglie: A.voglie({ voglie: x.altro.flatMap(y => y.voglie || []) }), cose: A.cose({ cose: x.altro.flatMap(y => y.cose || []) }), aperto: '', ai: '', prime: [], dopo: [] }; chiediAI();
  }
  // Chi ha già le sei risposte finisce subito fra le proposte, e la prima domanda gli serve a cambiare il mese: il viaggio lo riscrive qui. Le risposte di adesso restano finché, dopo il controllo, non tocca «Vedi i viaggi»
  const RESTANO = 'Le risposte di adesso restano finché non tocchi «Vedi i viaggi».';
  function scrivi() {
    p.mostra(`<p class="su"><a class="btn ghost" href="#proposte">Torna alle proposte</a></p><h2>Racconta un altro viaggio</h2><p class="mute">Prima controlli che cosa abbiamo capito. ${RESTANO}</p>${box(true)}<p class="small mute rc-ora"><b>Adesso cerchi:</b> ${esc(p.adesso())}.</p>`);
  }
  function apri(ponte) {
    p = ponte; L = window.Racconto; if (daLeggere) { leggi(daLeggere); daLeggere = ''; } const da = window.RACCONTA && p.pieno() ? '#racconta' : '#1'; if (!window.RACCONTA || !s) return location.replace(da);
    p.mostra(`<p class="su"><a class="btn ghost" href="${da}">Cambia la frase</a></p><h2>Controlla se abbiamo capito</h2><p class="mute rcf">«${esc(s.frase)}»</p><div class="racconto"><p class="nota stato" role="status" hidden></p><div class="corpo"></div></div>`);
    // Si guarda che cosa manca aprendo la pagina, non a ogni tocco: una risposta appena data non scappa più in basso. Se per il conto dei soldi serve sapere in quanti, si chiede qui
    s.prime = mancano(); if (s.prime.includes('budget') && servonoPersone()) s.prime.push('persone');
    s.dopo = DOPO.filter(k => risposta(k) == null);
    el = document.querySelector('#crea .racconto'); disegna();
  }

  document.addEventListener('focusin', e => e.target.id === 'rc-t' && e.target.form.classList.add('aperto'));
  document.addEventListener('keydown', e => { if (e.target.id === 'rc-t' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.querySelector('button').click(); } });
  // Dove il campo non cresce da solo con il testo (Safari), si allunga qui
  if (!CSS.supports('field-sizing', 'content')) document.addEventListener('input', e => { if (e.target.id === 'rc-t') { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 2 + 'px'; } });
  // Vicino alla fine si dice quanto posto resta: una frase tagliata senza dirlo si legge sbagliata
  document.addEventListener('input', e => { if (e.target.id !== 'rc-t') return; const n = LUNGO - e.target.value.length, c = e.target.form.querySelector('[data-restano]'); if (!c) return; c.hidden = n > 80; c.textContent = n > 80 ? '' : n > 0 ? `Puoi scrivere ancora ${n === 1 ? 'un carattere' : n + ' caratteri'}.` : 'La frase è al massimo: togli qualche parola per aggiungerne altre.'; });
  document.addEventListener('submit', e => { if (!e.target.classList.contains('racconta')) return; e.preventDefault(); const t = e.target.querySelector('textarea'), v = t.value.replace(/\s+/g, ' ').trim(); if (!v) return t.focus(); if (s?.frase !== v) daLeggere = v; location.hash = 'racconto'; });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-rc]'); if (!b || !s) return; const k = b.dataset.rc, v = b.dataset.val;
    if (k === 'meta') { const m = s.x.mete.find(x => x.id === v); p.meta(v, risposta('mese')?.v || 0, m && [m.per, ...(m.anche || [])]); }
    else if (k === 'apri') { s.aperto = s.aperto === v ? '' : v; disegna(`[data-rc="apri"][data-val="${v}"]`); }
    else if (k === 'togli') { s.tocchi[v] = null; disegna(); el.querySelector('[data-rc=fine]').focus({ preventScroll: true }); }
    else if (k === 'voglia') { s.voglie = A.voglie({ voglie: s.voglie.includes(v) ? s.voglie.filter(x => x !== v) : [...s.voglie, v] }); disegna(`[data-rc=voglia][data-val=${v}]`); }
    else if (k === 'cosa') { s.cose = A.cose({ cose: s.cose.includes(v) ? s.cose.filter(x => x !== v) : [...s.cose, v] }); disegna(`[data-rc=cosa][data-val=${v}]`); }
    else if (k === 'fine') {
      const [m] = mancano(); if (m) { const h = el.querySelector(`[data-riga="${m}"]`); h.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); return h.querySelector('button').focus({ preventScroll: true }); }
      // Una risposta aperta parte con quelle che la frase fa pensare; il numero è quello di mezzo, e da solo non decide
      const libere = Object.fromEntries(DOPO.filter(k => risposta(k) == null).map(k => [k, s.x.aperte[k]?.tra || []])), mezzo = T => T.length ? T[T.length >> 1] : 3, via = [...new Set(s.x.altro.filter(y => y.che === 'tranne').flatMap(y => y.ids))].filter(id => !s.x.mete.some(m => m.id === id));
      p.fine({ ...Object.fromEntries(L.CHIAVI.map(k => [k, k in libere ? mezzo(libere[k]) : risposta(k).v])), ...(Object.keys(libere).length && { libere }), ...(presa('senza') && { senza: true }), ...(presa('dove') && { dove: presa('dove').v }), ...(s.x.mete.length && { detti: s.x.mete.slice(0, 3).map(m => m.id) }), ...(s.x.mete.some(m => !m.paragone) && { chiesti: s.x.mete.filter(m => !m.paragone).map(m => m.id) }), ...(s.voglie.length && { voglie: s.voglie }), ...(s.cose.length && { cose: s.cose }), ...(via.length && { via }) }, { ...(presa('persone') && { persone: presa('persone').v }), ...(presa('citta') && { citta: presa('citta').v }) });
    } else { s.tocchi[k] = Number(v); s.aperto = ''; disegna(`[data-rc="apri"][data-val="${k}"]`); }
  });
  if (window.RACCONTA_IN_PROVA && !window.TRIP) document.getElementById('ttl').textContent = 'Prova accesa';
  window.Verifica = { box, scrivi, apri, usa: ponte => { p = ponte; } };
})();
