// "Chiedi a Daniele": apre WhatsApp con il messaggio già scritto. Chi scrive vede il testo e decide se mandarlo: solo allora Daniele vede il suo numero.
// Il numero di Daniele non sta nel codice, che è pubblico: si legge dal database (pubblico/contatto) e si tiene sul telefono per quando manca la rete. Se non c'è, il pulsante non si vede.
(function () {
  const K = 'crea-viaggi:whatsapp', esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Con il prefisso del Paese e senza segni, come lo vuole wa.me. Un cellulare italiano scritto senza prefisso ha 9 o 10 cifre e inizia con 3
  const pulito = x => { const n = String(x ?? '').replace(/\D/g, '').replace(/^00/, ''); return /^3\d{8,9}$/.test(n) ? '39' + n : /^\d{10,15}$/.test(n) ? n : ''; };
  let numero = '';
  try { numero = pulito(localStorage.getItem(K)); } catch (e) {}
  const riempi = () => document.querySelectorAll('[data-wa]').forEach(e => {
    const url = numero && `https://wa.me/${numero}?text=${encodeURIComponent(e.dataset.wa)}`, a = e.querySelector('a');
    if (e.hidden === !url && (!url || a.getAttribute('href') === url)) return;
    e.hidden = !url; url ? a.href = url : a.removeAttribute('href');
  });
  const box = (titolo, spiega, testo) => `<div class="box chiedi" data-wa="${esc(testo)}" hidden><b>${esc(titolo)}</b><p class="small">${esc(spiega)}</p><a class="btn" target="_blank" rel="noopener">Chiedi a Daniele</a><p class="small mute">Si apre WhatsApp con il messaggio già scritto: puoi cambiarlo prima di mandarlo. Daniele vede il tuo numero solo se lo mandi.</p></div>`;
  new MutationObserver(riempi).observe(document.querySelector('main'), { childList: true, subtree: true });
  Database.contatto().then(x => {
    numero = pulito(x);
    try { numero ? localStorage.setItem(K, numero) : localStorage.removeItem(K); } catch (e) {}
    riempi();
  }).catch(e => console.warn(e));
  riempi();
  window.Chiedi = { box, pulito, riempi };
})();
