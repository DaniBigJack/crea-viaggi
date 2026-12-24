// La foto dietro le sei domande: una dopo l'altra le copertine dei viaggi del catalogo, con il nome del posto e l'autore.
// L'elemento è uno solo e passa da una domanda all'altra: così la foto sfuma e non lampeggia. Quali foto mostrare lo decide crea.js.
(function () {
  const PAUSA = 5200, AL_MASSIMO = 6 /* foto diverse per domanda: pesano 80 KB l'una */, ferma = matchMedia('(prefers-reduced-motion:reduce)');
  const el = document.createElement('div'); el.className = 'scena';
  el.innerHTML = '<p class="dove" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg><span></span></p>';
  const dove = el.firstChild;
  let coda = [], ora = null, volta = 0, orologio;

  // Il credito sta in fondo alla pagina, che si riscrive a ogni domanda
  function firma() {
    dove.hidden = !ora; if (!ora) return;
    dove.lastChild.textContent = ora.nome;
    const c = document.querySelector('[data-credito]'); if (c) c.innerHTML = ora.credito;
  }
  // x = { url, nome, credito }. Senza rete resta la foto di prima, o il fondo blu
  async function metti(x) {
    const n = ++volta;
    if (ora?.url === x.url) return firma();
    const img = new Image(); img.alt = '';
    // La copia leggera e, se non va, la foto del catalogo
    for (let u = x.url; ; u = Foto.dopo(u)) { if (!u) return; img.src = u; if (await img.decode().then(() => true, () => false)) break; }
    if (n !== volta) return;
    ora = x; dove.before(img); firma();
    setTimeout(() => { while (img.previousSibling) img.previousSibling.remove(); }, 900);
  }
  const avanti = () => { const i = coda.findIndex(x => x.url === ora?.url); return coda[(i + 1) % coda.length]; };

  window.Scena = {
    el, metti,
    // Parte dalla prima foto diversa da quella che si vede, poi cambia da sola
    gira(L) {
      clearInterval(orologio); coda = L.slice(0, AL_MASSIMO); if (!L.length) return;
      metti(avanti());
      if (coda.length > 1 && !ferma.matches) orologio = setInterval(() => { if (!document.hidden && el.isConnected) metti(avanti()); }, PAUSA);
    },
    smetti() { clearInterval(orologio); }
  };
})();
