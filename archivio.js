// Quello che la persona fa in un viaggio (timbri, giochi, scelte) resta su questo telefono.
// Ogni raccolta è una mappa id -> documento. Dalla fase 3 il viaggio arriva dal database, ma questi dati restano qui.
(function () {
  const base = 'trip:' + window.TRIP.id + ':', cache = {}, subs = {};
  const load = c => { if (!cache[c]) { try { cache[c] = JSON.parse(localStorage.getItem(base + c) || '{}') || {}; } catch (e) { cache[c] = {}; } } return cache[c]; };
  const save = c => { try { localStorage.setItem(base + c, JSON.stringify(cache[c])); } catch (e) { window.dispatchEvent(new CustomEvent('store-error', { detail: 'Non riesco a salvare su questo telefono: lo spazio è pieno o la navigazione è privata.' })); } };
  const emit = c => [...(subs[c] || []), ...(subs['*'] || [])].forEach(f => f(c));
  window.Store = {
    all: c => Object.values(load(c)),
    get: (c, id) => load(c)[id],
    put(c, id, doc) { load(c)[id] = { ...doc, id }; save(c); emit(c); },
    del(c, id) { delete load(c)[id]; save(c); emit(c); },
    on(c, f) { (subs[c] = subs[c] || []).push(f); }
  };
})();
