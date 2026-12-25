// Cartoline illustrate dei giorni, disegnate in SVG con la palette "Fiordo".
// ART.card(key) restituisce un <svg> 400×240. Sono illustrazioni, non foto.
(function () {
  let uid = 0;
  const C = { fjord: '#1c4a66', deep: '#123548', mid: '#2f6a8d', far: '#8fb3c8', mist: '#c9dbe5', ice: '#eaf3f7', or: '#e4682b', sand: '#f3d9b8', snow: '#f7fbfd', rock: '#3e5a6c', green: '#3f6b5c', wood: '#5a3a26' };
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // gradiente verticale con id univoco
  function grad(stops) {
    const id = 'g' + (++uid);
    return { id, def: `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>` };
  }
  // catena di montagne: [x, altezza, larghezza]; neve sopra una certa altezza
  function range(base, peaks, fill, snow) {
    return peaks.map(([x, h, w]) => {
      const top = base - h, l = x - w / 2, r = x + w / 2;
      let s = `<path d="M${l},${base} L${x - w * .12},${top + h * .1} Q${x},${top - 2} ${x + w * .1},${top + h * .08} L${r},${base}Z" fill="${fill}"/>`;
      if (snow && h > snow) {
        const d = h * .26;
        s += `<path d="M${x - w * .12 + 1},${top + h * .1} Q${x},${top - 2} ${x + w * .1},${top + h * .08} L${x + w * .1 + d * .35},${top + d} L${x + w * .03},${top + d * .7} L${x - w * .04},${top + d * 1.05} L${x - w * .12 - d * .2},${top + d * .8}Z" fill="${C.snow}" opacity=".92"/>`;
      }
      return s;
    }).join('');
  }
  function water(y, c1, c2, seed) {
    const g = grad([[0, c1], [1, c2]]), r = rng(seed);
    let lines = '';
    for (let i = 0; i < 14; i++) { const x = r() * 380, yy = y + 6 + r() * (240 - y - 8), w = 14 + r() * 40; lines += `<rect x="${x.toFixed(0)}" y="${yy.toFixed(0)}" width="${w.toFixed(0)}" height="1.6" rx=".8" fill="#fff" opacity="${(.12 + r() * .2).toFixed(2)}"/>`; }
    return { def: g.def, svg: `<rect x="0" y="${y}" width="400" height="${240 - y}" fill="url(#${g.id})"/>${lines}` };
  }
  function sky(stops) { const g = grad(stops); return { def: g.def, svg: `<rect width="400" height="240" fill="url(#${g.id})"/>` }; }
  function stars(n, seed, maxY) { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * maxY).toFixed(0)}" r="${(.5 + r() * 1.1).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}"/>`; return s; }
  function falls(x, y1, y2, w) { return `<path d="M${x},${y1} C${x + 2},${(y1 + y2) / 2} ${x - 2},${(y1 + y2) / 2} ${x + 1},${y2}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" fill="none" opacity=".95"/><path d="M${x + w * .3},${y1 + 4} L${x + w * .3},${y2}" stroke="${C.mist}" stroke-width="${w * .35}" opacity=".7"/><ellipse cx="${x + 1}" cy="${y2 + 2}" rx="${w * 2.2}" ry="${w * .8}" fill="#fff" opacity=".55"/>`; }
  // velo d'acqua largo (cascate di travertino): tante righe bianche verticali
  function veil(x1, x2, y1, y2) { const r = rng(Math.round(x1 * 7 + y1)); let o = `<path d="M${x1},${y1} L${x2},${y1} L${x2 + 2},${y2} L${x1 - 2},${y2}Z" fill="#fff" opacity=".55"/>`; for (let x = x1 + 1; x < x2; x += 2 + r() * 2) o += `<line x1="${x.toFixed(1)}" y1="${y1}" x2="${(x + (r() - .5) * 2).toFixed(1)}" y2="${y2}" stroke="#fff" stroke-width="${(.6 + r()).toFixed(1)}" opacity="${(.5 + r() * .5).toFixed(2)}"/>`; return o + `<ellipse cx="${(x1 + x2) / 2}" cy="${y2}" rx="${(x2 - x1) / 2 + 4}" ry="2.6" fill="#fff" opacity=".6"/>`; }
  function sun(x, y, r, c, glow) { return `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="${glow}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`; }
  function wrap(defs, body, label) { return `<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice"><defs>${defs.join('')}</defs>${body}</svg>`; }
  function birds(x, y) { return `<path d="M${x},${y} q4,-4 8,0 q4,-4 8,0 M${x + 22},${y - 8} q3,-3 6,0 q3,-3 6,0" stroke="${C.deep}" stroke-width="1.4" fill="none" opacity=".6"/>`; }

  // Scogliere sull'oceano. Con le pulcinelle solo dove ci sono davvero: Islanda, Norvegia. Altrove "falesie"
  const costa = pulcinelle => {
    const s = sky([[0, '#86b4d0'], [1, '#e8f0ee']]), w = water(170, '#2c6688', '#173f58', 81), r = rng(83);
    let waves = ''; for (let i = 0; i < 8; i++) { const y = 176 + r() * 56; waves += `<path d="M${(r() * 380).toFixed(0)},${y.toFixed(0)} q8,-4 16,0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".5"/>`; }
    const puff = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="0" rx="9" ry="12" fill="#1f1f24"/><ellipse cx="2" cy="3" rx="6" ry="8" fill="#f4f1ea"/><circle cx="1" cy="-12" r="7" fill="#1f1f24"/><circle cx="3" cy="-12" r="4.6" fill="#e9e6df"/><path d="M7,-13 L15,-10 L7,-7Z" fill="#e4682b"/><path d="M7,-11 L14,-10" stroke="#f2c14e" stroke-width="1.4"/><circle cx="3" cy="-13" r="1.1" fill="#1f1f24"/><path d="M-3,12 l-3,4 M3,12 l2,4" stroke="#e4682b" stroke-width="2"/></g>`;
    return wrap([s.def, w.def], s.svg + birds(250, 40) + birds(310, 70) + w.svg + waves +
      `<path d="M0,70 L150,64 Q170,62 178,80 L200,240 L0,240Z" fill="#4a3e36"/><path d="M0,64 L150,58 Q172,58 180,72 L176,78 Q160,68 0,74Z" fill="#6f9a52"/>` +
      Array.from({ length: 7 }, (_, i) => `<path d="M${20 + i * 22},${80 + i * 2} L${26 + i * 22},240" stroke="#3a302a" stroke-width="2" opacity=".6"/>`).join('') +
      `<path d="M240,240 L262,150 Q280,140 300,150 L318,240Z" fill="#3e342e"/>` +
      (pulcinelle ? puff(80, 50, 1.1) + puff(118, 48, .9) : birds(96, 46) + birds(216, 96)), pulcinelle ? 'Pulcinella di mare sulle scogliere sopra l\'oceano' : 'Scogliere a picco sull\'oceano, con gli uccelli in volo');
  };
  const S = {
    arrivo() {
      const s = sky([[0, '#0f2a3d'], [.55, '#3c5f7d'], [1, '#f2a46f']]), w = water(196, '#24506b', '#10293a', 3);
      const lights = (() => { const r = rng(9); let o = ''; for (let i = 0; i < 40; i++) o += `<circle cx="${(20 + r() * 360).toFixed(0)}" cy="${(184 + r() * 10).toFixed(0)}" r="${(.8 + r()).toFixed(1)}" fill="#ffd58a" opacity="${(.6 + r() * .4).toFixed(2)}"/>`; return o; })();
      return wrap([s.def, w.def], s.svg + stars(40, 4, 90) +
        range(198, [[60, 40, 160], [180, 30, 180], [320, 46, 200]], '#2a4a62') + range(200, [[120, 18, 200], [300, 22, 220]], '#1b3a4f') +
        w.svg + lights +
        `<g transform="translate(250 70) rotate(12)"><path d="M0,0 L46,0 Q54,0 56,3 Q54,6 46,6 L0,6 Z" fill="#fff"/><path d="M20,3 L8,-14 L14,-14 L32,3Z M20,4 L10,18 L15,18 L30,4Z M2,3 L-4,-6 L1,-6 L7,3Z" fill="#fff"/></g>` +
        `<path d="M250,70 Q170,40 60,52" stroke="#fff" stroke-width="1" stroke-dasharray="3 4" fill="none" opacity=".5"/>`, 'Aereo in arrivo al tramonto');
    },
    telemark() {
      const s = sky([[0, '#86b8d6'], [1, '#e8f2f6']]);
      const g = grad([[0, '#6f9a7c'], [1, '#3f6b5c']]);
      const church = `<g transform="translate(250 132)">
        <rect x="-4" y="70" width="88" height="34" fill="${C.wood}"/>
        <path d="M-14,72 L40,48 L94,72Z" fill="#3a2518"/><rect x="10" y="44" width="60" height="16" fill="${C.wood}"/>
        <path d="M2,46 L40,26 L78,46Z" fill="#3a2518"/><rect x="22" y="22" width="36" height="10" fill="${C.wood}"/>
        <path d="M14,24 L40,8 L66,24Z" fill="#3a2518"/><rect x="34" y="-6" width="12" height="16" fill="${C.wood}"/>
        <path d="M30,-4 L40,-40 L50,-4Z" fill="#3a2518"/>
        <path d="M-14,72 l-6,-8 M94,72 l6,-8 M2,46 l-5,-7 M78,46 l5,-7" stroke="#3a2518" stroke-width="3" stroke-linecap="round"/>
        <rect x="34" y="82" width="12" height="22" rx="6" fill="#2a1a10"/></g>`;
      return wrap([s.def, g.def], s.svg + sun(330, 46, 14, '#fff4d6', '#ffe9b0') + birds(70, 50) +
        range(170, [[150, 120, 260]], C.far, 70) + range(172, [[40, 50, 140], [330, 60, 180]], '#7c9fb3', 40) +
        `<path d="M0,190 Q120,160 240,182 T400,176 L400,240 L0,240Z" fill="url(#${g.id})"/>` + church +
        `<path d="M0,222 Q200,206 400,222 L400,240 L0,240Z" fill="#2f5a4a"/>`, 'Chiesa di legno e Gaustatoppen');
    },
    preikestolen() {
      const s = sky([[0, '#f6b98f'], [.6, '#fbe3c9'], [1, '#fdf1e2']]), w = water(206, '#2f6a8d', '#173a4e', 7);
      const cliffL = `<path d="M0,240 L0,96 L60,92 L96,100 L150,104 L176,112 L176,128 L150,132 L140,240Z" fill="#4a5f6d"/><path d="M96,100 L176,112 L176,128 L96,118Z" fill="#5f7686"/><path d="M176,112 L176,128 L168,240 L140,240 L150,132Z" fill="#33485a"/>`;
      return wrap([s.def, w.def], s.svg + sun(300, 70, 18, '#fff1d0', '#ffd7a1') +
        range(212, [[300, 120, 260], [390, 90, 160]], '#9cb3c2', 100) + range(214, [[250, 80, 240], [380, 100, 200]], '#6d8798') +
        w.svg + cliffL + `<circle cx="150" cy="99" r="2.6" fill="${C.or}"/><rect x="148.6" y="101" width="2.8" height="6" fill="${C.or}"/><circle cx="160" cy="101" r="2.4" fill="${C.deep}"/><rect x="158.8" y="103" width="2.4" height="6" fill="${C.deep}"/>` +
        `<path d="M200,226 l40,0" stroke="#fff" stroke-width="1" opacity=".5"/>`, 'Il Preikestolen sopra il Lysefjord');
    },
    ryfylke() {
      const s = sky([[0, '#9cc6df'], [1, '#e4f0f5']]);
      return wrap([s.def], s.svg + birds(300, 40) +
        range(200, [[90, 150, 240], [290, 170, 280]], '#5d7c8f', 120) +
        `<path d="M120,60 L160,58 L190,200 L110,200Z" fill="#4c6a7c"/>` + falls(140, 70, 196, 7) + falls(162, 66, 196, 6) +
        `<path d="M0,196 L400,196 L400,240 L0,240Z" fill="#3e5a4f"/>` +
        `<path d="M96,214 Q150,180 204,214 L204,226 L96,226Z" fill="#8a8f93"/><path d="M112,226 Q150,196 188,226Z" fill="#3e5a4f"/><path d="M60,214 L240,214" stroke="#6e7378" stroke-width="3"/>` +
        `<path d="M0,232 L400,226" stroke="#d9d2c4" stroke-width="5" opacity=".6"/>`, 'Låtefossen, la doppia cascata');
    },
    hardanger() {
      const s = sky([[0, '#8dbcd8'], [1, '#eaf3f7']]), w = water(170, '#4f8aa8', '#1f4d66', 11);
      const r = rng(5); let bl = ''; for (let i = 0; i < 70; i++) bl += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(212 + r() * 28).toFixed(0)}" r="${(1.4 + r() * 2.4).toFixed(1)}" fill="${r() > .5 ? '#fbd3df' : '#fff'}" opacity=".95"/>`;
      return wrap([s.def, w.def], s.svg + sun(70, 48, 12, '#fff6dc', '#fff0c0') +
        range(172, [[50, 110, 200], [370, 120, 220]], '#6f8fa3', 80) + range(174, [[200, 60, 300]], C.far, 90) +
        w.svg + `<rect x="92" y="88" width="6" height="96" fill="#cfd8de"/><rect x="302" y="88" width="6" height="96" fill="#cfd8de"/>` +
        `<path d="M20,150 Q95,88 95,88 Q200,160 305,88 Q380,140 380,150" stroke="#e8eef2" stroke-width="2" fill="none"/>` +
        `<path d="M0,150 L400,150" stroke="#e8eef2" stroke-width="5"/>` +
        Array.from({ length: 20 }, (_, i) => { const x = 105 + i * 10; const y = 88 + Math.pow((x - 200) / 105, 2) * 60; return `<path d="M${x},${y.toFixed(1)} L${x},150" stroke="#e8eef2" stroke-width=".8"/>`; }).join('') +
        `<path d="M0,214 Q100,200 200,212 T400,206 L400,240 L0,240Z" fill="#4a7a5c"/>` + bl, 'Il ponte di Hardanger e i ciliegi in fiore');
    },
    naeroy() {
      const s = sky([[0, '#a9cbe0'], [1, '#eef5f8']]), w = water(168, '#3c7896', '#163d52', 13);
      return wrap([s.def, w.def], s.svg +
        range(170, [[200, 60, 160]], C.far, 50) +
        `<path d="M0,240 L0,20 L60,30 L120,90 L170,150 L180,170 L150,240Z" fill="#3f5f52"/><path d="M400,240 L400,10 L330,40 L270,100 L228,150 L220,170 L250,240Z" fill="#355447"/>` +
        `<path d="M0,20 L60,30 L72,44 L20,40Z M400,10 L330,40 L320,52 L390,30Z" fill="${C.snow}" opacity=".85"/>` +
        falls(300, 60, 160, 3) + w.svg +
        `<g transform="translate(176 196)"><path d="M0,0 L48,0 L42,10 L6,10Z" fill="#fff"/><rect x="12" y="-10" width="22" height="10" fill="${C.fjord}"/><rect x="16" y="-8" width="5" height="4" fill="#bfe0f0"/><rect x="25" y="-8" width="5" height="4" fill="#bfe0f0"/></g>` +
        `<path d="M170,208 Q120,214 60,226 M226,208 Q280,214 340,226" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/>`, 'Battello nello stretto Nærøyfjord');
    },
    ghiacciai() {
      const s = sky([[0, '#9ccbe2'], [1, '#eef6fa']]), g = grad([[0, '#ffffff'], [.5, '#cfeaf5'], [1, '#7cc4df']]), w = water(196, '#5fb3c9', '#2a7b94', 17);
      return wrap([s.def, g.def, w.def], s.svg +
        range(150, [[70, 100, 200], [330, 110, 220]], '#7d9aad', 60) +
        `<path d="M110,40 Q200,20 290,40 L262,120 Q236,170 226,196 L174,196 Q164,170 138,120Z" fill="url(#${g.id})"/>` +
        `<path d="M168,90 Q200,110 232,90 M160,120 Q200,140 240,120 M168,150 Q200,166 232,150" stroke="#8fcde4" stroke-width="2" fill="none"/>` +
        `<path d="M0,240 L0,130 L60,120 L140,140 L176,198 L150,240Z" fill="${C.rock}"/><path d="M400,240 L400,120 L330,124 L262,140 L224,198 L250,240Z" fill="#344e5f"/>` +
        w.svg + `<path d="M150,214 l14,-6 l10,6Z M230,222 l10,-5 l8,5Z" fill="#fff" opacity=".9"/>`, 'Lingua di ghiacciaio sul lago');
    },
    geiranger() {
      const s = sky([[0, '#94c2dc'], [1, '#e9f3f7']]), w = water(180, '#2f7593', '#123a50', 19);
      let sis = ''; for (let i = 0; i < 7; i++) sis += falls(110 + i * 14, 70 + (i % 3) * 6, 176, 2.4);
      return wrap([s.def, w.def], s.svg + birds(300, 46) +
        range(182, [[60, 130, 220], [340, 140, 240]], '#56778b', 100) +
        `<path d="M70,182 L90,60 L230,58 L250,182Z" fill="#4a6b5e"/>` + sis + w.svg +
        `<g transform="translate(270 200)"><path d="M0,0 L70,0 L62,12 L8,12Z" fill="#fff"/><rect x="10" y="-12" width="44" height="12" fill="#fff"/><rect x="18" y="-20" width="28" height="8" fill="#fff"/><rect x="34" y="-28" width="6" height="8" fill="${C.or}"/></g>`, 'Le Sette Sorelle sul Geirangerfjord');
    },
    trollstigen() {
      const s = sky([[0, '#8cb9d3'], [1, '#e6f0f4']]);
      let road = 'M40,232 L150,214', y = 214, left = true;
      for (let i = 0; i < 10; i++) {
        const xl = 150 + i * 5, xr = 262 - i * 5, ny = y - 15 + i * .4;
        if (left) road += ` Q${xl - 16},${y - 7} ${xl},${ny} L${xr},${ny - 2}`;
        else road += ` Q${xr + 16},${y - 8} ${xr},${ny} L${xl},${ny - 2}`;
        y = ny - 2; left = !left;
      }
      return wrap([s.def], s.svg + birds(320, 40) +
        range(200, [[80, 170, 200], [320, 180, 220]], '#4e6d7d', 120) +
        `<path d="M30,240 L90,46 Q200,30 310,44 L380,240Z" fill="#46655a"/>` +
        `<path d="${road}" stroke="#d9d2c4" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="${road}" stroke="#f4efe6" stroke-width="1" stroke-dasharray="3 4" fill="none"/>` +
        falls(206, 40, 226, 6) + `<path d="M196,150 Q206,142 216,150" stroke="#8a8f93" stroke-width="5" fill="none"/>` +
        `<rect x="176" y="176" width="11" height="6" rx="2" fill="${C.or}"/>` +
        `<path d="M0,226 L400,226 L400,240 L0,240Z" fill="#355447"/>`, 'I tornanti della Trollstigen');
    },
    dovre() {
      const s = sky([[0, '#a7c8db'], [1, '#eef4f6']]), g = grad([[0, '#9a9c74'], [1, '#6e7a55']]);
      const ox = `<g transform="translate(150 150)">
        <path d="M0,40 Q-6,10 20,4 Q50,-8 84,6 Q106,14 108,34 L112,52 Q96,60 84,52 L80,66 L72,66 L70,52 L32,54 L30,68 L22,68 L20,54 Q4,56 0,40Z" fill="#3b2c22"/>
        <path d="M2,40 Q10,58 26,60 L82,58 Q100,58 108,48" stroke="#2a1f18" stroke-width="7" fill="none"/>
        <path d="M84,10 Q100,6 106,18 Q100,14 92,16" fill="#e8dcc4"/><circle cx="100" cy="26" r="1.8" fill="#111"/></g>`;
      return wrap([s.def, g.def], s.svg + sun(320, 50, 12, '#fff8e2', '#fff2c6') +
        range(170, [[260, 110, 300]], '#c4d6e0', 40) + range(176, [[90, 60, 240], [380, 50, 200]], '#8da3ae', 40) +
        `<path d="M0,180 Q200,168 400,182 L400,240 L0,240Z" fill="url(#${g.id})"/>` + ox +
        `<path d="M0,226 Q200,214 400,228 L400,240 L0,240Z" fill="#5f6b4a"/>`, 'Bue muschiato sul Dovrefjell');
    },

    // ——— Croazia ———
    laghi() {
      const s = sky([[0, '#8cc4dc'], [1, '#e6f3ee']]), r = rng(31);
      let trees = '';
      for (let i = 0; i < 30; i++) { const x = r() * 400, y = 84 + r() * 18, h = 16 + r() * 20; trees += `<path d="M${x.toFixed(0)},${(y - h).toFixed(0)} L${(x + 7).toFixed(0)},${y.toFixed(0)} L${(x - 7).toFixed(0)},${y.toFixed(0)}Z" fill="${r() > .5 ? '#2f6b4c' : '#3f7d58'}"/>`; }
      const tier = (y, c, seed) => { const q = rng(seed); let v = ''; for (let i = 0; i < 6; i++) { const x = 20 + i * 66 + q() * 20, w = 18 + q() * 22; v += veil(x, x + w, y, y + 16); } return `<path d="M0,${y - 22} Q200,${y - 30} 400,${y - 20} L400,${y + 1} Q200,${y - 6} 0,${y + 2}Z" fill="${c}"/><path d="M0,${y + 2} Q200,${y - 6} 400,${y + 1} L400,${y + 5} Q200,${y - 2} 0,${y + 6}Z" fill="#c9d8a8"/>` + v; };
      return wrap([s.def], s.svg + sun(330, 36, 12, '#fff7dc', '#fff0bf') + range(104, [[90, 44, 260], [300, 36, 260]], '#8fb59a') + trees +
        `<path d="M0,96 L60,92 L66,150 L0,150Z" fill="#d6d2c4"/>` + veil(30, 44, 96, 146) +
        tier(130, '#5fc4bc', 3) + tier(172, '#3fb0b0', 5) + `<path d="M0,170 Q200,162 400,172 L400,240 L0,240Z" fill="#1f8a96"/>` + tier(214, '#1f8a96', 7) +
        `<path d="M30,232 Q200,214 380,226" stroke="#a07a4a" stroke-width="5" fill="none"/>` +
        Array.from({ length: 15 }, (_, i) => { const x = 40 + i * 23, y = 230 - Math.sin((x - 30) / 350 * Math.PI) * 9 - (x - 30) / 350 * 4; return `<line x1="${x}" y1="${(y - 1).toFixed(0)}" x2="${x}" y2="${(y + 8).toFixed(0)}" stroke="#7a5a34" stroke-width="1.6"/>`; }).join(''), 'Laghi a terrazze con cascate e passerella di legno');
    },
    krka() {
      const s = sky([[0, '#9cc9e0'], [1, '#f1f6ef']]), w = water(186, '#2f9aa0', '#1d6f78', 41), r = rng(43);
      let trees = ''; for (let i = 0; i < 26; i++) { const x = r() * 400, y = 96 + r() * 8, h = 16 + r() * 20; trees += `<ellipse cx="${x.toFixed(0)}" cy="${(y - h / 2).toFixed(0)}" rx="${(9 + r() * 7).toFixed(0)}" ry="${(h / 2).toFixed(0)}" fill="${r() > .5 ? '#4f7f4a' : '#6a9a58'}"/>`; }
      let steps = '';
      [[100, 30, 370], [124, 20, 380], [148, 10, 390], [168, 0, 400]].forEach(([y, a, b], k) => {
        steps += `<path d="M${a},${y} Q200,${y - 10} ${b},${y} L${b},${y + 6} Q200,${y - 4} ${a},${y + 6}Z" fill="${k % 2 ? '#7fa36a' : '#93b77a'}"/>`;
        for (let x = a + 6; x < b - 20; x += 26 + r() * 18) { const wd = 12 + r() * 20; steps += veil(x, Math.min(b - 4, x + wd), y + 3, y + 22); }
      });
      return wrap([s.def, w.def], s.svg + birds(300, 40) + range(100, [[100, 34, 260], [320, 28, 240]], '#9db58a') + trees + steps + w.svg +
        `<ellipse cx="200" cy="190" rx="190" ry="5" fill="#fff" opacity=".5"/>`, 'Cascate di travertino della Krka');
    },
    grotta() {
      const g = grad([[0, '#241b28'], [1, '#3f3230']]), r = rng(51);
      let st = '';
      for (let i = 0; i < 26; i++) { const x = r() * 400, h = 16 + r() * 56, w = 5 + r() * 10; st += `<path d="M${(x - w).toFixed(0)},0 Q${x.toFixed(0)},${(h * .6).toFixed(0)} ${x.toFixed(0)},${h.toFixed(0)} Q${x.toFixed(0)},${(h * .6).toFixed(0)} ${(x + w).toFixed(0)},0Z" fill="${r() > .5 ? '#a88a70' : '#8a6e5a'}"/>`; }
      for (let i = 0; i < 14; i++) { const x = r() * 400, h = 14 + r() * 46, w = 6 + r() * 10; st += `<path d="M${(x - w).toFixed(0)},214 Q${x.toFixed(0)},${(214 - h * .6).toFixed(0)} ${x.toFixed(0)},${(214 - h).toFixed(0)} Q${x.toFixed(0)},${(214 - h * .6).toFixed(0)} ${(x + w).toFixed(0)},214Z" fill="#b49478"/>`; }
      const col = x => `<path d="M${x - 14},0 Q${x - 4},60 ${x - 6},110 Q${x - 12},170 ${x - 18},214 L${x + 18},214 Q${x + 10},170 ${x + 6},110 Q${x + 4},60 ${x + 14},0Z" fill="#c4a283"/><path d="M${x - 2},10 Q${x + 2},110 ${x - 4},210" stroke="#e2c8a8" stroke-width="2" fill="none" opacity=".6"/>`;
      return wrap([g.def], `<rect width="400" height="240" fill="url(#${g.id})"/><circle cx="250" cy="150" r="120" fill="#ffcf8a" opacity=".12"/><circle cx="250" cy="150" r="70" fill="#ffcf8a" opacity=".12"/>` + st + col(110) + col(300) +
        `<rect y="212" width="400" height="28" fill="#2e2422"/><path d="M0,206 L400,198" stroke="#c9a27a" stroke-width="2"/>` +
        Array.from({ length: 9 }, (_, i) => `<line x1="${20 + i * 46}" y1="${205 - i}" x2="${20 + i * 46}" y2="${220 - i}" stroke="#c9a27a" stroke-width="1.6"/><circle cx="${20 + i * 46}" cy="${203 - i}" r="2.4" fill="#ffd28a"/>`).join(''), 'Grotta con stalattiti, colonne e passerella illuminata');
    },
    rastoke() {
      const s = sky([[0, '#a8d0e4'], [1, '#f4f1e6']]), w = water(190, '#3aa6a8', '#1e7680', 61);
      const house = (x, y, sc, c) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="0" y="0" width="44" height="30" fill="${c}"/><path d="M-6,2 L22,-26 L50,2Z" fill="#5a3a26"/><rect x="8" y="10" width="8" height="8" fill="#f3e3b0"/><rect x="28" y="10" width="8" height="8" fill="#f3e3b0"/><rect x="2" y="30" width="4" height="22" fill="#4a3220"/><rect x="38" y="30" width="4" height="22" fill="#4a3220"/></g>`;
      const wheel = (x, y) => `<g transform="translate(${x} ${y})"><circle r="16" fill="none" stroke="#4a3220" stroke-width="3"/>${[0, 45, 90, 135].map(a => `<line x1="${(16 * Math.cos(a * Math.PI / 180)).toFixed(1)}" y1="${(16 * Math.sin(a * Math.PI / 180)).toFixed(1)}" x2="${(-16 * Math.cos(a * Math.PI / 180)).toFixed(1)}" y2="${(-16 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#4a3220" stroke-width="2"/>`).join('')}</g>`;
      return wrap([s.def, w.def], s.svg + range(130, [[120, 40, 300], [330, 34, 240]], '#8fb58a') + `<rect y="126" width="400" height="44" fill="#6f9f62"/>` +
        `<path d="M0,166 Q200,158 400,168 L400,174 Q200,164 0,172Z" fill="#c9d8a8"/>` +
        house(40, 108, 1, '#d8c7a0') + house(150, 96, 1.1, '#e4d6b2') + house(290, 110, .95, '#cdb98e') +
        `<path d="M0,170 Q200,162 400,172 L400,192 L0,192Z" fill="#4fb4b0"/>` + w.svg +
        veil(96, 130, 170, 194) + veil(236, 270, 170, 194) + veil(340, 372, 172, 194) + veil(20, 40, 172, 194) + wheel(196, 180), 'Case e mulini di legno sopra le cascatelle di Rastoke');
    },
    canyon() {
      const s = sky([[0, '#b8dcd0'], [1, '#e9f2ea']]), w = water(206, '#3f8f7c', '#245a4c', 71);
      return wrap([s.def, w.def], s.svg +
        `<path d="M0,0 L150,0 Q130,60 150,110 Q120,160 160,206 L0,206Z" fill="#5d6f60"/><path d="M400,0 L250,0 Q272,70 246,120 Q284,170 240,206 L400,206Z" fill="#4c5e52"/>` +
        `<path d="M0,0 L110,0 Q96,80 120,206 L0,206Z" fill="#3f5246"/><path d="M400,0 L292,0 Q306,90 280,206 L400,206Z" fill="#33463b"/>` +
        `<path d="M120,0 L280,0 L276,50 Q248,68 214,62 L186,62 Q152,68 124,52Z" fill="#4f6356"/><path d="M124,52 Q152,68 186,62 L214,62 Q248,68 276,50 L276,56 Q248,74 214,68 L186,68 Q152,74 124,58Z" fill="#3a4c40"/>` +
        `<path d="M140,22 Q170,14 200,18 Q236,12 262,24" stroke="#3a4c40" stroke-width="1.4" fill="none"/><ellipse cx="150" cy="8" rx="26" ry="10" fill="#3f7d58"/><ellipse cx="252" cy="10" rx="22" ry="9" fill="#2f6b4c"/>` +
        `<path d="M195,0 Q190,22 198,40 Q202,52 189,62 L211,62 Q203,50 205,38 Q208,20 205,0Z" fill="#cfe7df"/><path d="M200,2 Q196,24 202,42 Q204,54 196,62" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7"/>` +
        `<ellipse cx="60" cy="40" rx="40" ry="22" fill="#3f7d58"/><ellipse cx="350" cy="30" rx="44" ry="24" fill="#2f6b4c"/>` + veil(188, 210, 62, 204) + w.svg +
        `<path d="M118,178 L282,170" stroke="#a07a4a" stroke-width="5"/>` + Array.from({ length: 9 }, (_, i) => `<line x1="${124 + i * 19}" y1="${178 - i}" x2="${124 + i * 19}" y2="${162 - i}" stroke="#7a5a34" stroke-width="1.6"/>`).join('') +
        `<path d="M124,162 L276,154" stroke="#7a5a34" stroke-width="1.6"/>`, 'Gola stretta con cascata e passerella di legno');
    },
    zagabria() {
      const s = sky([[0, '#7fb2d4'], [1, '#f6e2c4']]), cid = 'c' + (++uid);
      let tiles = ''; for (let y = 0; y < 6; y++) for (let x = 0; x < 16; x++) tiles += `<rect x="${158 + x * 8}" y="${116 + y * 8}" width="8" height="8" fill="${(x + y) % 2 ? '#c8402e' : '#f2efe6'}"/>`;
      const roof = 'M162,160 L190,116 L262,116 L276,160Z';
      return `<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="La chiesa di San Marco con il tetto a scacchi e la funicolare" preserveAspectRatio="xMidYMid slice"><defs>${s.def}<clipPath id="${cid}"><path d="${roof}"/></clipPath></defs>` + s.svg + sun(60, 50, 12, '#fff6d8', '#ffe6a8') +
        `<g fill="#cfc4b0"><rect x="300" y="60" width="16" height="120"/><path d="M296,62 L308,8 L320,62Z"/><rect x="330" y="60" width="16" height="120"/><path d="M326,62 L338,8 L350,62Z"/><rect x="290" y="120" width="70" height="60"/></g>` +
        `<rect x="0" y="180" width="400" height="60" fill="#b9a88a"/>` +
        `<g><rect x="168" y="160" width="100" height="40" fill="#efe6d2"/><path d="${roof}" fill="#c8402e"/><g clip-path="url(#${cid})">${tiles}</g><rect x="240" y="80" width="22" height="80" fill="#efe6d2"/><path d="M236,82 L251,52 L266,82Z" fill="#6a7a6a"/><rect x="208" y="176" width="16" height="24" rx="8" fill="#5a4030"/></g>` +
        `<path d="M20,236 L120,170" stroke="#5a4a40" stroke-width="3"/><g transform="translate(64 196) rotate(-34)"><rect x="-14" y="-10" width="28" height="18" rx="3" fill="#2f6aa6"/><rect x="-10" y="-6" width="8" height="7" fill="#dfeef8"/><rect x="2" y="-6" width="8" height="7" fill="#dfeef8"/></g></svg>`;
    },
    // ——— Islanda ———
    scogliere() {
      return costa(true);
    },
    falesie() {
      return costa(false);
    },
    vulcano() {
      const s = sky([[0, '#8fb0c4'], [1, '#ece6dc']]);
      return wrap([s.def], s.svg + range(110, [[90, 40, 260], [320, 56, 260]], '#8a8f94', 40) +
        `<rect y="104" width="400" height="136" fill="#6b5e55"/><path d="M0,104 Q200,92 400,106 L400,132 Q200,118 0,130Z" fill="#7e6f63"/>` +
        `<ellipse cx="200" cy="176" rx="150" ry="52" fill="#4a3f38"/><ellipse cx="200" cy="182" rx="122" ry="38" fill="#a7d7d2"/><ellipse cx="200" cy="182" rx="122" ry="38" fill="#e8f4ee" opacity=".35"/>` +
        `<path d="M86,170 Q120,150 160,148" stroke="#c7a77a" stroke-width="3" fill="none" opacity=".6"/><path d="M250,150 Q300,156 320,176" stroke="#b78b5a" stroke-width="3" fill="none" opacity=".6"/>` +
        `<path d="M0,240 L0,200 Q60,190 90,214 Q140,236 200,224 Q280,212 330,224 Q370,234 400,206 L400,240Z" fill="#3a302b"/>`, 'Cratere con un lago color latte in mezzo alla caldera');
    },
    geotermia() {
      const s = sky([[0, '#9fb9c8'], [1, '#efe4d0']]), r = rng(91);
      let steam = ''; [[90, 150], [210, 170], [320, 140]].forEach(([x, y]) => { for (let i = 0; i < 6; i++) steam += `<ellipse cx="${(x + (r() - .5) * 24).toFixed(0)}" cy="${(y - i * 22).toFixed(0)}" rx="${(14 + i * 6).toFixed(0)}" ry="${(10 + i * 3).toFixed(0)}" fill="#fff" opacity="${(.55 - i * .07).toFixed(2)}"/>`; });
      return wrap([s.def], s.svg + range(120, [[300, 50, 260]], '#b0845a') + `<rect y="118" width="400" height="122" fill="#c9a26e"/>` +
        `<path d="M0,140 Q100,128 200,146 T400,140 L400,160 Q300,150 200,166 T0,162Z" fill="#d9b882" opacity=".7"/>` +
        `<ellipse cx="90" cy="168" rx="38" ry="10" fill="#7a8fa0"/><ellipse cx="210" cy="190" rx="54" ry="13" fill="#5d93b4"/><ellipse cx="210" cy="190" rx="34" ry="7" fill="#8cc4dc"/><ellipse cx="320" cy="160" rx="26" ry="7" fill="#8a7a6a"/>` +
        `<path d="M0,228 Q100,214 200,226 T400,222 L400,240 L0,240Z" fill="#a8743f"/>` + steam, 'Fumarole e pozze di fango bollente');
    },
    basalto() {
      const s = sky([[0, '#90b6cc'], [1, '#e9f0ef']]), w = water(196, '#2f6f88', '#1b4a60', 101);
      let cols = ''; for (let i = 0; i < 22; i++) { const x = i * 18 - 2, top = 60 + Math.abs(Math.sin(i * .7)) * 50 + (i % 3) * 8; cols += `<rect x="${x}" y="${top.toFixed(0)}" width="17" height="${(200 - top).toFixed(0)}" fill="${i % 2 ? '#3b4148' : '#454c54'}"/><path d="M${x},${top.toFixed(0)} L${x + 8},${(top - 5).toFixed(0)} L${x + 17},${top.toFixed(0)}Z" fill="#5c646c"/>`; }
      return wrap([s.def, w.def], s.svg + birds(60, 40) + cols + `<path d="M0,${58} Q100,40 200,56 T400,50 L400,66 Q300,60 200,70 T0,72Z" fill="#6f9a52"/>` + w.svg +
        `<path d="M0,200 L40,196 L44,206 L80,202 L84,214 L0,216Z" fill="#2f353b"/>`, 'Colonne di basalto a picco sul mare');
    },
    riolite() {
      const s = sky([[0, '#9cc0d8'], [1, '#eef0ea']]);
      const hill = (pts, c) => `<path d="${pts}" fill="${c}"/>`;
      return wrap([s.def], s.svg +
        hill('M0,150 Q60,70 140,110 Q200,60 280,104 Q340,72 400,120 L400,240 L0,240Z', '#d9a86a') +
        `<path d="M0,170 Q80,120 160,150 Q240,110 320,150 T400,150" stroke="#7aa36a" stroke-width="10" fill="none" opacity=".7"/><path d="M20,190 Q100,150 180,176 Q260,150 340,178" stroke="#c96a4a" stroke-width="8" fill="none" opacity=".6"/><path d="M60,130 Q120,96 180,122" stroke="#e8d7a8" stroke-width="7" fill="none" opacity=".7"/>` +
        hill('M0,200 Q100,170 200,196 T400,190 L400,240 L0,240Z', '#4a4f55') + `<path d="M0,214 Q140,206 260,222 T400,216" stroke="#8fb8c8" stroke-width="5" fill="none"/>` +
        `<g fill="#e4682b"><circle cx="252" cy="186" r="2.4"/><circle cx="262" cy="184" r="2.4"/><circle cx="272" cy="186" r="2.4"/></g>`, 'Montagne a strisce colorate degli Highlands');
    },
    iceberg() {
      const s = sky([[0, '#b8cfdc'], [1, '#f2f4f2']]), w = water(140, '#5e8ea4', '#2f5e74', 111);
      const ice = (x, y, wd, h, c) => `<path d="M${x},${y} L${x + wd * .2},${y - h} L${x + wd * .55},${y - h * .8} L${x + wd * .7},${y - h * 1.1} L${x + wd},${y}Z" fill="${c}"/><path d="M${x + wd * .2},${y - h} L${x + wd * .35},${y} L${x},${y}Z" fill="#fff" opacity=".6"/>`;
      return wrap([s.def, w.def], s.svg + `<path d="M0,120 Q80,80 160,96 Q240,70 320,90 Q370,84 400,100 L400,142 L0,142Z" fill="#e8f1f5"/><path d="M0,128 Q120,112 240,124 T400,120 L400,142 L0,142Z" fill="#9fb8c4"/>` + w.svg +
        ice(40, 186, 90, 40, '#8fd0e8') + ice(170, 168, 60, 22, '#d6eef6') + ice(260, 204, 110, 50, '#6fc0e0') + ice(120, 222, 40, 14, '#e9f6fa'), 'Iceberg blu nella laguna glaciale');
    },
    cascatais() {
      const s = sky([[0, '#8fb7cf'], [1, '#e9f0ea']]), w = water(200, '#6b8f9a', '#3c5f6a', 121);
      return wrap([s.def, w.def], s.svg + range(96, [[90, 30, 260], [320, 40, 240]], '#7d8f8a') +
        `<path d="M0,96 L400,96 L400,200 L0,200Z" fill="#5a6a5e"/><path d="M0,96 Q200,88 400,98 L400,110 Q200,100 0,108Z" fill="#7aa060"/>` +
        `<path d="M110,100 L290,100 L320,200 L80,200Z" fill="#4a5850"/>` +
        `<path d="M96,98 Q150,72 200,62 Q252,72 306,98Z" fill="#6f9258"/><path d="M118,98 Q170,82 200,76 Q232,82 284,98Z" fill="#7aa060"/>` +
        `<path d="M194,62 Q186,72 196,80 Q206,88 180,93 Q148,98 118,100 L282,100 Q250,98 224,93 Q206,88 210,80 Q214,70 206,62Z" fill="#a9c8d4"/><path d="M200,64 Q193,74 203,82 Q210,89 186,95 M150,99 Q190,96 214,96 M240,98 Q262,99 276,100" stroke="#fff" stroke-width="1.2" fill="none" opacity=".75"/>` + veil(120, 280, 100, 196) + veil(150, 250, 104, 196) +
        `<ellipse cx="200" cy="196" rx="140" ry="14" fill="#fff" opacity=".45"/>` + w.svg +
        `<path d="M300,60 a40,40 0 0 1 60,40" stroke="#f2c14e" stroke-width="3" fill="none" opacity=".35"/><path d="M296,64 a44,44 0 0 1 68,38" stroke="#e46a8a" stroke-width="3" fill="none" opacity=".3"/>`, 'Cascata larga e possente in un canyon');
    },
    balena() {
      const s = sky([[0, '#7fa7c4'], [1, '#e9eef0']]), w = water(130, '#2d5f7c', '#163a50', 131);
      return wrap([s.def, w.def], s.svg + range(132, [[80, 40, 220], [260, 54, 260], [380, 36, 180]], '#6d8090', 40) + w.svg +
        `<path d="M200,190 Q196,150 208,128 Q190,120 168,126 Q186,112 214,118 Q236,108 260,116 Q240,122 222,130 Q228,156 220,192Z" fill="#1e2a33"/>` +
        `<path d="M196,188 Q186,200 172,198 M224,190 Q236,200 252,196" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>` +
        `<g transform="translate(60 150)"><path d="M0,0 L60,0 L52,12 L6,12Z" fill="#c8402e"/><rect x="20" y="-14" width="18" height="14" fill="#f2efe6"/></g>`, 'Coda di balena che si immerge nella baia');
    },
    rientro() {
      const s = sky([[0, '#2b5675'], [.6, '#e48a5a'], [1, '#f7c99c']]);
      return wrap([s.def], s.svg + sun(200, 180, 30, '#ffe0b0', '#ffc78a') +
        range(200, [[60, 40, 200], [340, 34, 220]], '#5a4a5a') + `<rect y="198" width="400" height="42" fill="#2a2a3a"/>` +
        `<path d="M0,222 L400,222" stroke="#f4efe6" stroke-width="2" stroke-dasharray="14 10" opacity=".7"/>` +
        `<g transform="translate(110 120) rotate(-14)"><path d="M0,0 L70,0 Q82,0 84,4 Q82,8 70,8 L0,8 Z" fill="#fff"/><path d="M30,4 L14,-20 L22,-20 L48,4Z M30,6 L16,28 L24,28 L46,6Z M4,4 L-4,-10 L2,-10 L10,4Z" fill="#fff"/></g>`, 'Aereo che decolla al tramonto');
    },
    benvenuto() {
      const s = sky([[0, '#0d2233'], [1, '#1c4a66']]), a = grad([[0, '#7c5cc4'], [.5, '#3fd1a0'], [1, '#3fd1a0']]);
      return wrap([s.def, a.def], s.svg + stars(70, 21, 160) +
        `<path d="M-20,90 Q80,20 200,60 T420,30 L420,70 Q300,90 200,100 T-20,130Z" fill="url(#${a.id})" opacity=".55"/><path d="M-20,110 Q120,60 240,96 T420,70" stroke="#9ff0d0" stroke-width="2" fill="none" opacity=".5"/>` +
        range(200, [[80, 90, 200], [230, 120, 240], [360, 80, 200]], '#2d5873', 70) + `<rect y="196" width="400" height="44" fill="#a9c6d6"/><path d="M0,206 Q200,196 400,208 L400,240 L0,240Z" fill="#c9dbe5"/>`, 'Aurora boreale sulle montagne');
    }
  };
  // un viaggio può portare le sue cartoline: TRIP.disegni riceve gli attrezzi di questo file e restituisce { chiave() { … } }
  if (window.TRIP && typeof window.TRIP.disegni === 'function') Object.assign(S, window.TRIP.disegni({ grad, range, water, sky, stars, falls, veil, sun, wrap, birds, rng, C }));
  window.ART = { card: k => (S[k] || S.benvenuto)(), keys: Object.keys(S) };
})();
