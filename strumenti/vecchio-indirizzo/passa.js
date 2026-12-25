// La paginetta del vecchio indirizzo: porta nel nuovo con lo stesso viaggio, e con quello che il telefono teneva qui. In cima a questo file strumenti/pubblica.js mette trasloco.js.
(async function () {
  const { nuovo, qui } = document.documentElement.dataset, $ = id => document.getElementById(id);
  const dove = location.pathname.startsWith(qui) ? location.pathname.slice(qui.length).replace(/^index\.html$/, '') : '', resto = location.hash.slice(1);
  // Solo l'app sa che cosa fare di quello che si porta: le altre pagine del sito si aprono e basta. Se la navigazione è privata, qui non c'è niente
  let pacco = '';
  if (!dove) try { pacco = await Trasloco.prendi(localStorage); } catch (e) { console.error(e); }
  const link = nuovo + dove + location.search + (pacco ? '#trasloco=' + pacco + (resto && '~' + resto) : resto && '#' + resto);
  $('link').href = $('apri').href = link;

  // Dall'icona sulla schermata Home il nuovo indirizzo si apre in una finestra a parte: prima si spiega, così si può tornare qui e cambiare l'icona
  if (!matchMedia('(display-mode: standalone)').matches && navigator.standalone !== true) return location.replace(link);
  const iphone = navigator.standalone !== undefined;
  $('vai').hidden = true; $('icona').hidden = false; $('iphone').hidden = !iphone; $('android').hidden = iphone;
  $('copia').onclick = async () => {
    try { await navigator.clipboard.writeText(link); $('nota').textContent = 'Copiato. Adesso apri Safari e incollalo in alto.'; } catch (e) { $('nota').textContent = 'Non riesco a copiarlo: tieni premuto «Apri i miei viaggi» e scegli «Copia link».'; }
  };
})();
