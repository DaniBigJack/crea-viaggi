// «Ascolta»: la voce che il telefono ha già legge le frasi nella lingua del posto, i luoghi e la giornata, mentre si guida o si cammina. Nessun file da scaricare, nessun costo, funziona senza rete.
// Solo voci che stanno sul telefono (localService): quelle in rete manderebbero il testo a chi le fa. Se per una lingua non ce n'è una, il pulsante non si vede: una frase greca letta da una voce italiana insegna a dirla male.
(function (root) {
  // Le lingue come le scrive il catalogo (destinazione.json, language). Dove si parla in più modi la voce del posto viene prima
  const LINGUE = { albanese: 'sq', croato: 'hr', finlandese: 'fi', francese: 'fr', greco: 'el', inglese: 'en', islandese: 'is', norvegese: 'nb', polacco: 'pl', portoghese: 'pt-PT', romeno: 'ro', sloveno: 'sl', spagnolo: 'es', tedesco: 'de', turco: 'tr', vietnamita: 'vi',
    // Con un alfabeto loro: se il catalogo scrive la frase in lettere latine la voce non la sa leggere, e il pulsante non c'è
    arabo: 'ar', georgiano: 'ka', giapponese: 'ja', nepalese: 'ne', singalese: 'si', tamil: 'ta', thailandese: 'th', kirghiso: 'ky', russo: 'ru', lituano: 'lt', lettone: 'lv', estone: 'et', 'māori': 'mi' };
  const LETTERE = { ar: /\p{Script=Arabic}/u, ka: /\p{Script=Georgian}/u, ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u, ne: /\p{Script=Devanagari}/u, si: /\p{Script=Sinhala}/u, ta: /\p{Script=Tamil}/u, th: /\p{Script=Thai}/u, ky: /\p{Script=Cyrillic}/u, ru: /\p{Script=Cyrillic}/u, el: /\p{Script=Greek}/u };
  // Nei Baltici e in Nuova Zelanda le frasi sono di più lingue: lo dice la traduzione, «Grazie (Lituania)»
  const DOVE = [[/\(lituania\)/i, 'lt'], [/\(lettonia\)/i, 'lv'], [/\(estonia\)/i, 'et'], [/\(māori\)/i, 'mi'], [/\(russo\)/i, 'ru'], [/\(tamil\)/i, 'ta']];

  // La lingua di una frase, o '' se non si può dire con certezza
  function lingua(nome, frase, it = '') {
    const detta = DOVE.find(([c]) => c.test(it)), L = String(nome || '').toLowerCase().split(/,| e /).map(s => s.trim()).filter(Boolean).map(s => LINGUE[s]);
    if (detta) return !LETTERE[detta[1]] || LETTERE[detta[1]].test(frase) ? detta[1] : '';
    const conLettere = L.find(l => LETTERE[l]?.test(frase)); if (conLettere) return L.filter(l => LETTERE[l]?.test(frase)).length === 1 ? conLettere : '';
    return L.length === 1 && L[0] && !LETTERE[L[0]] ? L[0] : '';
  }
  const piano = s => String(s || '').toLowerCase().replace(/_/g, '-'), base = s => piano(s).split('-')[0].replace(/^no$/, 'nb');
  // La voce per una lingua: prima quella con la stessa regione, poi quella che il telefono usa di solito. null: non c'è
  const scegli = (voci, l) => { if (!l) return null; const L = [...voci || []].filter(v => v.localService && base(v.lang) === base(l)); return L.find(v => piano(v.lang) === piano(l)) || L.find(v => v.default) || L[0] || null; };
  // Una frase da dire: le alternative con una pausa, senza i puntini che stanno per «qui la parola»
  const daDire = s => String(s || '').replace(/\s*\/\s*/g, ', ').replace(/…/g, '').trim();
  // Il testo a pezzi corti: su Android una lettura lunga si ferma da sola a metà. Non si taglia dopo un'abbreviazione o un numero («ca. 20», «3.500»)
  function pezzi(testo, max = 180) {
    const F = String(testo || '').replace(/\s+/g, ' ').trim().split(/([.!?]+[»")]*) (?=[«"(]*\p{Lu})/u), R = []; let f = '';
    for (let i = 0; i < F.length; i += 2) {
      let t = (F[i] + (F[i + 1] || '')).trim(); if (!t) continue;
      if (f && (f + ' ' + t).length <= max) { f += ' ' + t; continue; } if (f) R.push(f); f = '';
      while (t.length > max) { const q = t.slice(0, max), k = Math.max(q.lastIndexOf(', '), q.lastIndexOf('; '), q.lastIndexOf(': ')), n = k > max / 3 ? k + 1 : q.lastIndexOf(' ') > 0 ? q.lastIndexOf(' ') : max; R.push(t.slice(0, n).trim()); t = t.slice(n).trim(); }
      f = t;
    }
    if (f) R.push(f); return R;
  }

  // ——— la voce del browser ———
  const S = root.speechSynthesis; let chi = '', avvisa = null, giro = 0, tenute = [];
  const voci = () => { try { return S?.getVoices() || []; } catch (e) { return []; } };
  const puo = l => !!root.SpeechSynthesisUtterance && !!scegli(voci(), l);
  function ferma() { if (!chi) return; giro++; const k = chi, a = avvisa; chi = ''; avvisa = null; tenute = []; try { S.cancel(); } catch (e) { /* già ferma */ } a?.(k); }
  // id: che cosa si legge, per il suo pulsante. L: [[testo, lingua]…]. quando: si chiama alla fine, fermata o finita da sola
  function leggi(id, L, { lento, quando } = {}) {
    ferma(); const io = ++giro, fila = L.flatMap(([t, l]) => pezzi(t).map(x => [x, l])); if (!fila.length) return false; chi = id; avvisa = quando;
    const avanti = i => {
      if (io !== giro) return; if (i >= fila.length) { chi = ''; avvisa = null; tenute = []; return quando?.(id); }
      const [t, l] = fila[i], v = scegli(voci(), l); if (!v) return avanti(i + 1);
      const u = new root.SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = lento ? .8 : 1; u.onend = () => avanti(i + 1); u.onerror = e => { if (io === giro) e.error === 'interrupted' || e.error === 'canceled' ? ferma() : avanti(i + 1); };
      tenute = [u]; S.speak(u);   // tenuta: Chrome butta via quelle che nessuno guarda, e onend non arriva
    };
    try { S.cancel(); avanti(0); } catch (e) { ferma(); return false; } return true;
  }
  // Le voci arrivano un attimo dopo la pagina: allora si rifanno i pulsanti
  const pronte = fai => S?.addEventListener?.('voiceschanged', fai);
  if (S && typeof addEventListener === 'function') addEventListener('pagehide', ferma);

  const api = { lingua, scegli, daDire, pezzi, puo, leggi, ferma, pronte, chi: () => chi };
  if (typeof module === 'object') module.exports = api; else root.Voce = api;
})(typeof window === 'object' ? window : globalThis);
