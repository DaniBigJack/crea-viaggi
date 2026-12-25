// Cartoline dei giorni della Norvegia del nord, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, grad, rng, birds, stars, C }) => {
  const n = v => v.toFixed(0);
  const giorno = [[0, '#7fb2d0'], [1, '#e9f2f3']], sera = [[0, '#4f7fa3'], [.6, '#f3c08a'], [1, '#fbe3bf']];
  const rosso = '#c2402c', giallo = '#dfa23a';
  // rorbu: casetta su pali sopra l'acqua, y = piano del pavimento
  const rorbu = (x, y, k, c = rosso) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M4,0 V20 M18,0 V22 M32,0 V22 M46,0 V20" stroke="${C.wood}" stroke-width="2.4"/><rect x="-3" y="-2" width="56" height="4" fill="${C.wood}"/><rect y="-26" width="50" height="24" fill="${c}"/><path d="M-4,-25 L25,-45 L54,-25Z" fill="#4a5560"/><path d="M-4,-25 L25,-45 L54,-25" stroke="#fff" stroke-width="2.2" fill="none"/><rect x="8" y="-20" width="10" height="10" fill="#fff"/><rect x="9.6" y="-18.4" width="6.8" height="6.8" fill="#27485e"/><rect x="29" y="-20" width="11" height="18" fill="#fff"/><rect x="31" y="-18" width="7" height="16" fill="#7c2a1e"/></g>`;
  const barca = (x, y, k, c = C.or) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-24,-6 H26 Q22,7 12,7 H-14 Q-22,6 -24,-6Z" fill="${c}"/><path d="M-24,-6 H26 L25,-2 H-23Z" fill="#fff"/><rect x="-10" y="-19" width="16" height="13" fill="#fff"/><rect x="-7" y="-16" width="10" height="5" fill="#27485e"/><path d="M12,-6 V-32 M12,-30 L22,-8" stroke="#33424d" stroke-width="1.5"/></g>`;
  const casa = (x, y, l, h, m) => `<rect x="${x}" y="${y - h}" width="${l}" height="${h}" fill="${m}"/><path d="M${x - 3},${y - h + 1} L${x + l / 2},${y - h - l * .5} L${x + l + 3},${y - h + 1}Z" fill="#47535d"/><rect x="${x + l * .16}" y="${y - h * .74}" width="${l * .24}" height="${h * .3}" fill="#ffe3a0"/><rect x="${x + l * .58}" y="${y - h * .74}" width="${l * .24}" height="${h * .3}" fill="#ffe3a0"/>`;
  const chiesetta = (x, y, k, m, t = '#47535d') => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="0" y="-26" width="52" height="26" fill="${m}"/><path d="M-3,-25 L6,-44 H46 L55,-25Z" fill="${t}"/><rect x="-16" y="-46" width="19" height="46" fill="${m}"/><path d="M-18,-46 L-6.5,-84 L5,-46Z" fill="${t}"/><path d="M-6.5,-84 V-94 M-10,-90 H-3" stroke="#33424d" stroke-width="1.6"/><path d="M12,-6 V-16 Q15,-21 18,-16 V-6Z M26,-6 V-16 Q29,-21 32,-16 V-6Z M40,-6 V-16 Q43,-21 46,-16 V-6Z M-10,0 V-14 Q-6.5,-20 -3,-14 V0Z" fill="#27485e"/></g>`;
  const scogli = (y, c = '#55646c') => `<path d="M0,${y} Q40,${y - 14} 86,${y - 4} T170,${y + 10} L190,240 H0Z" fill="${c}"/><path d="M0,${y + 16} Q50,${y + 4} 96,${y + 14} T150,${y + 34} L156,240 H0Z" fill="#43525a"/>`;
  const aurora = s => {
    const r = rng(s), id = grad([[0, '#fff']]).id + 'a';
    const def = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f7be0" stop-opacity="0"/><stop offset=".55" stop-color="#5fd6a0" stop-opacity=".45"/><stop offset="1" stop-color="#a8f5c8" stop-opacity=".75"/></linearGradient>`;
    let o = '';
    [[92, 70], [126, 56]].forEach(([b, h], i) => {
      const p = []; for (let x = -10; x <= 420; x += 43) p.push([x, b + Math.sin(x / 62 + i * 2.3 + r()) * 16]);
      o += `<path d="${p.map(([a, y], j) => (j ? 'L' : 'M') + n(a) + ',' + n(y)).join(' ')} ${p.slice().reverse().map(([a, y]) => `L${n(a + 14)},${n(y - h - r() * 18)}`).join(' ')}Z" fill="url(#${id})"/>`;
    });
    return { def, svg: o };
  };
  const neve = (y, c = '#e6eef4') => `<path d="M0,${y + 6} Q100,${y - 8} 210,${y + 4} T400,${y} V240 H0Z" fill="${c}"/>`;
  const fiocchi = (q, s) => { const r = rng(s); let o = ''; for (let i = 0; i < q; i++) o += `<circle cx="${n(r() * 400)}" cy="${n(r() * 230)}" r="${(.8 + r() * 1.5).toFixed(1)}" fill="#fff" opacity=".8"/>`; return o; };
  const ponteLungo = (y, c) => { let o = `<path d="M-5,${y} Q200,${y - 46} 405,${y}" stroke="${c}" stroke-width="5" fill="none"/>`; for (let x = 24; x < 400; x += 32) { const t = x / 400, yy = y - 46 * 2 * t * (1 - t); o += `<path d="M${x},${n(yy)} V${y + 26}" stroke="${c}" stroke-width="3"/>`; } return o; };
  return {
    porto() {
      const s = sky(giorno), w = water(160, '#5d93b3', '#1c4a66', 3);
      return wrap([s.def, w.def], s.svg + range(162, [[80, 100, 190], [210, 130, 200], [340, 96, 210]], '#5f7f86', 104) + casa(20, 162, 34, 24, '#f2ece0') + casa(62, 162, 40, 30, rosso) + casa(110, 162, 34, 24, giallo) + casa(152, 162, 40, 28, '#f2ece0') + w.svg + barca(250, 188, 1.2) + barca(330, 172, .8, '#2f6a8d') + rorbu(18, 196, 1.05) + birds(270, 60), 'Un porto delle Lofoten con barche e case colorate');
    },
    stretto() {
      const s = sky(giorno), w = water(170, '#3f7f8f', '#12404f', 8);
      return wrap([s.def, w.def], s.svg + range(172, [[200, 90, 200]], C.far, 60) + `<path d="M0,0 H92 Q104,60 134,96 Q142,140 164,174 H0Z" fill="#4c6660"/><path d="M400,0 H306 Q292,70 262,104 Q254,146 236,174 H400Z" fill="#3f5953"/><path d="M0,60 Q60,90 100,174 H0Z M400,80 Q340,110 300,174 H400Z" fill="#35503f" opacity=".7"/>` + `<path d="M118,72 Q124,120 132,172" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/>` + w.svg + `<g transform="translate(200 186)"><path d="M-32,-8 H34 Q30,8 20,8 H-22 Q-30,6 -32,-8Z" fill="${rosso}"/><rect x="-22" y="-19" width="40" height="11" fill="#fff"/><rect x="-14" y="-28" width="24" height="9" fill="#fff"/><path d="M-18,-14 H14" stroke="#27485e" stroke-width="3" stroke-dasharray="5 3"/></g>` + birds(210, 70), 'Un battello in un fiordo strettissimo');
    },
    rorbu() {
      const s = sky(giorno), w = water(166, '#4f93a6', '#17485c', 5);
      return wrap([s.def, w.def], s.svg + range(168, [[60, 80, 180], [330, 90, 220]], C.far, 60) + `<path d="M110,168 Q150,70 188,34 Q206,20 224,44 Q262,90 290,168Z" fill="#5f7277"/><path d="M188,34 Q200,90 186,168 H232 Q236,90 224,44 Q206,20 188,34Z" fill="#738589"/>` + w.svg + scogli(190) + rorbu(40, 182, .95) + rorbu(100, 190, 1.1) + rorbu(232, 176, .8) + rorbu(284, 178, .85, giallo) + birds(300, 50), 'Le casette rosse dei pescatori su pali, sotto la montagna');
    },
    ponte() {
      const s = sky(giorno), w = water(172, '#6fb0b8', '#1f5a70', 12);
      return wrap([s.def, w.def], s.svg + range(174, [[70, 96, 200], [190, 70, 180], [330, 110, 230]], '#6d8a8e', 90) + w.svg + ponteLungo(166, '#e8edf0') + `<path d="M0,196 Q50,176 110,192 T190,240 H0Z" fill="#6f8f5a"/><path d="M400,190 Q350,178 300,198 T250,240 H400Z" fill="#5c7f55"/>` + casa(40, 194, 26, 18, rosso) + casa(340, 196, 26, 18, '#f2ece0'), 'Un ponte ad arco tra due isole');
    },
    spiaggia() {
      const s = sky(giorno), w = water(130, '#2f8f9f', '#8fd6cf', 4);
      return wrap([s.def, w.def], s.svg + range(134, [[60, 80, 200], [200, 54, 180], [340, 100, 240]], '#5e7d74', 92) + w.svg + `<path d="M0,178 Q90,160 200,184 T400,176 V240 H0Z" fill="#fff" opacity=".8"/><path d="M0,186 Q90,168 200,192 T400,184 V240 H0Z" fill="#f1e3c6"/><path d="M300,206 Q318,186 346,196 Q366,202 362,214 H296Z" fill="#66747a"/><path d="M60,226 q5,-4 9,0 M84,220 q5,-4 9,0 M108,215 q5,-4 9,0 M132,211 q5,-4 9,0" stroke="#cbb48c" stroke-width="2.2" fill="none"/>` + birds(230, 60), 'Una spiaggia bianca con acqua turchese e montagne');
    },
    lago() {
      const s = sky(giorno), w = water(150, '#3d7d94', '#15465a', 9);
      return wrap([s.def, w.def], s.svg + range(152, [[200, 40, 260]], C.far, 90) + `<path d="M0,20 Q60,50 120,110 Q150,136 176,152 L0,200Z" fill="#6b8c58"/><path d="M400,10 Q330,60 280,116 Q256,140 232,152 L400,204Z" fill="#587a52"/>` + w.svg + `<path d="M0,170 Q70,164 120,190 T190,240 H0Z" fill="#7c9b5c"/><path d="M400,176 Q340,170 300,196 T250,240 H400Z" fill="#688a55"/><path d="M168,186 Q190,176 216,186 Q196,196 168,186Z" fill="#6b8c58"/>` + rorbu(312, 190, .8) + birds(180, 60), 'Il lago tra le montagne dove finisce la strada');
    },
    isola() {
      const s = sky(giorno), w = water(140, '#5f9bb0', '#1a4d64', 7); let v = '';
      [[150, 24, rosso], [178, 20, '#f2ece0'], [202, 24, giallo], [230, 22, '#f2ece0'], [256, 20, rosso]].forEach(([x, l, c], i) => { v += casa(x, 178 - (i % 2) * 5, l, 13, c); });
      return wrap([s.def, w.def], s.svg + range(144, [[50, 116, 170], [140, 78, 140], [280, 90, 170], [370, 124, 170]], '#5d757c', 76) + w.svg + `<path d="M126,184 Q206,162 296,184 Q210,200 126,184Z" fill="#6f8f5a"/><path d="M290,184 L400,196" stroke="#8a8f93" stroke-width="5"/>` + v + barca(90, 208, .8) + birds(200, 50), 'Un villaggio su un\'isoletta in mezzo al fiordo');
    },
    cabina() {
      const s = sky(giorno), w = water(170, '#6da3bd', '#2a607d', 6); let c = ''; const r = rng(4);
      for (let i = 0; i < 46; i++) c += `<rect x="${n(96 + r() * 180)}" y="${n(178 + r() * 26)}" width="6" height="4" fill="${['#f2ece0', rosso, giallo, '#dfe7ea'][i % 4]}"/>`;
      return wrap([s.def, w.def], s.svg + range(172, [[60, 50, 200], [190, 64, 240], [340, 46, 200]], C.far, 44) + w.svg + `<path d="M80,186 Q180,164 290,186 Q300,206 190,212 Q90,208 80,186Z" fill="#7f9c72"/>` + c + `<path d="M400,40 Q340,70 300,150 Q286,196 270,240 H400Z" fill="#5c7f55"/><path d="M0,16 L400,72" stroke="#33424d" stroke-width="1.6"/><g transform="translate(150 37)"><path d="M0,0 V16" stroke="#33424d" stroke-width="2.4"/><rect x="-26" y="16" width="52" height="30" rx="5" fill="${C.or}"/><rect x="-21" y="21" width="42" height="13" fill="#dff0f6"/><path d="M-7,21 V34 M7,21 V34" stroke="${C.or}" stroke-width="2"/></g>`, 'La cabina della funivia sopra Tromsø');
    },
    cattedrale() {
      const s = sky([[0, '#2b4a78'], [.7, '#8fa6c8'], [1, '#e3c9c4']]); let v = '';
      for (let i = 0; i < 6; i++) v += `<path d="M${n(252 + i * 17)},204 L${n(272 + i * 17)},${n(94 + i * 13)} L${n(288 + i * 17)},204Z" fill="${i % 2 ? '#c4d3df' : '#dbe6ee'}"/>`;
      return wrap([s.def], s.svg + range(180, [[70, 70, 260], [330, 90, 280]], '#7189a8', 50) + neve(188, '#d3e0ea') + v + `<path d="M130,206 L214,56 L298,206Z" fill="#f4f9fb"/><path d="M152,206 L214,94 L276,206Z" fill="#ffcf7a"/><path d="M214,94 V206 M183,150 H245 M170,174 H258" stroke="#b97a35" stroke-width="2"/><path d="M214,108 V160 M200,126 H228" stroke="#fff" stroke-width="4"/>` + neve(204) + fiocchi(40, 6), 'La Cattedrale artica illuminata nella neve');
    },
    molo() {
      const s = sky([[0, '#5d7da8'], [1, '#e8d5cf']]), w = water(182, '#6f93ad', '#27506b', 11);
      return wrap([s.def, w.def], s.svg + range(150, [[90, 60, 220], [300, 76, 260]], '#8ea6bd', 44) + w.svg + `<path d="M60,176 V206 M100,176 V210 M140,176 V210 M180,176 V210 M220,176 V210 M260,176 V210 M300,176 V206" stroke="${C.wood}" stroke-width="5"/><rect x="40" y="170" width="280" height="8" fill="${C.wood}"/><rect x="60" y="112" width="240" height="58" fill="${rosso}"/><path d="M50,114 L78,76 H282 L310,114Z" fill="#59656f"/><path d="M50,114 L78,76 H282 L310,114 Q280,106 240,110 T140,108 T50,114Z" fill="${C.snow}" opacity=".9"/><rect x="164" y="82" width="32" height="34" fill="${rosso}"/><path d="M160,84 L180,66 L200,84Z" fill="#59656f"/><rect x="172" y="92" width="16" height="22" fill="#e9c58a"/><path d="M80,130 h16 v16 h-16z M116,130 h16 v16 h-16z M228,130 h16 v16 h-16z M264,130 h16 v16 h-16z" fill="#fff3cf"/><rect x="168" y="132" width="24" height="38" fill="#7c2a1e"/>` + barca(356, 204, 1, '#2f6a8d') + fiocchi(26, 9), 'Il vecchio magazzino rosso sul molo di Tromsø');
    },
    citta() {
      const s = sky(sera); let v = '';
      [['#5b7f95', 46], ['#e2b25a', 40], [rosso, 44], ['#f2ece0', 42], ['#7f9c72', 46], ['#dfa27a', 40], ['#5b7f95', 44]].forEach(([c, h], i) => { v += casa(6 + i * 56, 196, 50, h, c); });
      return wrap([s.def], s.svg + sun(330, 104, 15, '#fff3cf', '#ffd98a') + range(170, [[80, 60, 260], [250, 50, 260]], '#8a90a5', 60) + chiesetta(170, 172, .9, '#e2c07a') + v + `<rect y="196" width="400" height="44" fill="#6b6f78"/><path d="M0,218 H400" stroke="#e8e2d6" stroke-width="2" stroke-dasharray="16 12"/>`, 'Le case di legno di Storgata nel sole di mezzanotte');
    },
    aurora() {
      const s = sky([[0, '#0b1636'], [1, '#27506a']]), a = aurora(11), w = water(182, '#31596c', '#142e44', 2);
      return wrap([s.def, a.def, w.def], s.svg + stars(80, 12, 140) + a.svg + range(184, [[70, 60, 220], [210, 78, 240], [350, 56, 200]], '#152b42', 40) + w.svg + neve(212, '#a9c6d6') + `<g transform="translate(96 220)"><path d="M-5,0 L-3,-16 L4,-16 L7,1" stroke="#26394a" stroke-width="5" fill="none"/><path d="M-8,-14 Q-9,-34 0,-35 Q10,-34 8,-14Z" fill="${C.or}"/><circle cy="-41" r="6" fill="#f0c9a4"/><path d="M-7,-42 Q0,-54 7,-42Z" fill="${rosso}"/></g>`, 'L\'aurora boreale sopra il fiordo');
    },
    luceblu() {
      const s = sky([[0, '#16264f'], [.7, '#4c6da6'], [1, '#d9a9a6']]), w = water(172, '#4d6f9b', '#1c3558', 14); let v = '';
      for (let i = 0; i < 8; i++) v += casa(8 + i * 48, 178, 38, 20 + (i % 3) * 5, ['#8d3a33', '#c9a25c', '#dfe7ea', '#4f6f8c'][i % 4]);
      return wrap([s.def, w.def], s.svg + stars(30, 5, 70) + range(166, [[60, 84, 220], [200, 60, 220], [340, 92, 240]], '#8fa3c4', 34) + w.svg + ponteLungo(156, '#33466b') + neve(186, '#c9d8ea') + v + neve(206, '#e6eef7') + fiocchi(50, 3), 'Tromsø nella luce blu dell\'inverno');
    },
    strada() {
      const s = sky(giorno), w = water(150, '#5d9bb0', '#2a657c', 10);
      return wrap([s.def, w.def], s.svg + range(154, [[300, 60, 200], [380, 96, 180]], C.far, 70) + w.svg + `<path d="M0,10 Q80,40 130,110 Q160,150 170,240 H0Z" fill="#5c7463"/><path d="M0,150 Q90,150 190,196 T330,240 H0Z" fill="#7c9b5c"/><path d="M150,240 Q176,206 146,184 Q120,166 70,160 L70,164 Q104,172 120,188 Q136,206 88,240Z" fill="#6b6f78"/><path d="M120,238 Q152,206 130,186" stroke="#fff" stroke-width="2" stroke-dasharray="7 6" fill="none"/><g fill="#f7f4ea"><ellipse cx="214" cy="214" rx="10" ry="6.5"/><ellipse cx="240" cy="224" rx="9" ry="6"/></g><g fill="#33424d"><circle cx="224" cy="211" r="3.2"/><circle cx="249" cy="221" r="3"/></g>` + birds(250, 60), 'La strada lungo il mare, con le pecore sul prato');
    },
    mezzanotte() {
      const s = sky([[0, '#6f7fa8'], [.55, '#f2a56a'], [1, '#ffe0a6']]), w = water(166, '#e9a36c', '#5a5f86', 15);
      return wrap([s.def, w.def], s.svg + sun(214, 146, 17, '#fff6d8', '#ffd07a') + range(168, [[50, 116, 180], [350, 124, 210]], '#5a5672', 160) + w.svg + `<path d="M198,170 H230 L240,236 H188Z" fill="#fff1c4" opacity=".55"/>` + scogli(204, '#4a4a60') + rorbu(52, 196, .95, '#9c3529') + birds(250, 90), 'Il sole di mezzanotte sul mare');
    },
    faro() {
      const s = sky(giorno), w = water(160, '#4f8fae', '#17485f', 13);
      return wrap([s.def, w.def], s.svg + `<path d="M250,162 Q276,96 300,92 Q330,100 352,162Z" fill="#6b7a72"/>` + w.svg + scogli(184) + `<path d="M84,184 L92,70 H116 L124,184Z" fill="${rosso}"/><rect x="86" y="64" width="36" height="6" fill="#33424d"/><rect x="92" y="46" width="24" height="18" fill="#ffe3a0"/><path d="M88,46 Q104,26 120,46Z" fill="${rosso}"/><path d="M94,96 h6 v8 h-6z M106,126 h6 v8 h-6z" fill="#fff"/>` + casa(134, 196, 40, 22, '#f2ece0') + birds(280, 70) + birds(320, 56), 'Il faro rosso e l\'isola delle pulcinelle');
    },
    traghetto() {
      const s = sky(giorno), w = water(158, '#4f8fae', '#17485f', 16);
      return wrap([s.def, w.def], s.svg + range(160, [[60, 96, 190], [170, 70, 170], [290, 112, 200], [380, 80, 160]], '#617d86', 84) + w.svg + `<g transform="translate(196 190)"><path d="M-104,-18 H104 L92,10 H-92Z" fill="#1d3f57"/><path d="M-104,-18 H104 L102,-12 H-102Z" fill="${C.or}"/><rect x="-80" y="-40" width="160" height="22" fill="#fff"/><path d="M-72,-30 H72" stroke="#27485e" stroke-width="7" stroke-dasharray="11 7"/><rect x="-36" y="-58" width="72" height="18" fill="#fff"/><path d="M-30,-50 H30" stroke="#27485e" stroke-width="7"/><rect x="14" y="-74" width="14" height="16" fill="${C.or}"/></g><path d="M80,204 Q196,216 316,204" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>` + birds(70, 60), 'Il traghetto tra le isole');
    },
    chiesa() {
      const s = sky(giorno), w = water(160, '#5f97a8', '#1f566b', 17);
      return wrap([s.def, w.def], s.svg + range(164, [[70, 110, 220], [220, 90, 200], [350, 120, 220]], '#5d7a70', 92) + w.svg + `<path d="M110,184 Q200,160 330,182 Q220,206 110,184Z" fill="#6f8f5a"/>` + chiesetta(196, 176, 1, '#f7f4ea', rosso) + `<path d="M0,210 L120,240 H0Z" fill="#8a6b45"/><path d="M0,206 L130,238" stroke="#6b4f30" stroke-width="3"/>` + birds(110, 60), 'La piccola chiesa bianca sul fiordo');
    }
  };
};
