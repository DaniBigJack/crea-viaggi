// Cartoline dei giorni della Lapponia finlandese, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, grad, rng, birds, stars, C }) => {
  const n = v => v.toFixed(0);
  // abete carico di neve
  const abete = (x, y, k, c = '#2f5549') => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3" y="-10" width="6" height="12" fill="#4a3426"/><path d="M-20,-8 Q0,-40 20,-8Z M-16,-26 Q0,-58 16,-26Z M-11,-44 Q0,-78 11,-44Z" fill="${c}"/><path d="M-17,-12 Q-8,-24 0,-22 Q-6,-14 -17,-12Z M-13,-30 Q-4,-42 4,-40 Q-4,-32 -13,-30Z M-8,-48 Q0,-70 6,-54 Q0,-52 -8,-48Z M6,-14 Q12,-22 17,-11Z M4,-32 Q10,-38 13,-29Z" fill="${C.snow}"/></g>`;
  const suolo = (y, c = '#e6eef4', c2 = '#f7fbfd') => `<path d="M0,${y + 8} Q100,${y - 8} 210,${y + 4} T400,${y} V240 H0Z" fill="${c}"/><path d="M0,${y + 34} Q130,${y + 14} 260,${y + 32} T400,${y + 26} V240 H0Z" fill="${c2}"/>`;
  const colline = (y, c, h = 40) => `<path d="M-10,${y} Q50,${y - h} 120,${y - h * .7} Q170,${y - h * .5} 210,${y - h * .8} Q290,${y - h * 1.3} 350,${y - h * .5} Q390,${y - h * .3} 420,${y}Z" fill="${c}"/>`;
  const fila = (y, s, k, c) => { const r = rng(s); let o = ''; for (let x = 6; x < 400; x += 20 + r() * 16) o += abete(n(x), n(y + r() * 7), (k * (.7 + r() * .5)).toFixed(2), c); return o; };
  const fiocchi = (q, s) => { const r = rng(s); let o = ''; for (let i = 0; i < q; i++) o += `<circle cx="${n(r() * 400)}" cy="${n(r() * 230)}" r="${(.8 + r() * 1.6).toFixed(1)}" fill="#fff" opacity="${(.5 + r() * .5).toFixed(2)}"/>`; return o; };
  // veli di aurora: fasce verdi che sfumano verso l'alto
  const aurora = s => {
    const g = grad([[0, '#7be0a8'], [1, '#7be0a8']]), r = rng(s), id = g.id + 'a';
    const def = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f7be0" stop-opacity="0"/><stop offset=".55" stop-color="#5fd6a0" stop-opacity=".45"/><stop offset="1" stop-color="#a8f5c8" stop-opacity=".75"/></linearGradient>`;
    let o = '';
    [[96, 74], [128, 60]].forEach(([b, h], i) => {
      let su = '', giu = '', x = -10; const p = [];
      for (; x <= 420; x += 43) p.push([x, b + Math.sin(x / 58 + i * 2 + r()) * 15]);
      p.forEach(([a, y], j) => { giu += (j ? ' L' : 'M') + n(a) + ',' + n(y); });
      p.slice().reverse().forEach(([a, y]) => { su += ` L${n(a + 14)},${n(y - h - r() * 18)}`; });
      o += `<path d="${giu}${su}Z" fill="url(#${id})"/>`;
    });
    return { def, svg: o };
  };
  const persona = (x, y, k, c, ciaspole) => `<g transform="translate(${x} ${y}) scale(${k})">${ciaspole ? '<ellipse cx="-6" cy="1" rx="9" ry="3" fill="#8a5a34"/><ellipse cx="8" cy="3" rx="9" ry="3" fill="#8a5a34"/><path d="M-15,2 L-9,-26 M17,3 L10,-26" stroke="#5a3a26" stroke-width="1.6"/>' : ''}<path d="M-5,0 L-3,-16 L4,-16 L7,1" stroke="#26394a" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M-8,-14 Q-9,-34 0,-35 Q10,-34 8,-14Z" fill="${c}"/><circle cy="-41" r="6" fill="#f0c9a4"/><path d="M-7,-42 Q0,-54 7,-42Z" fill="#c8402f"/><circle cy="-51" r="2.4" fill="#fff"/></g>`;
  const casa = (x, y, l, h, m, luce) => `<rect x="${x}" y="${y - h}" width="${l}" height="${h}" fill="${m}"/><path d="M${x - 6},${y - h + 2} L${x + l / 2},${y - h - l * .36} L${x + l + 6},${y - h + 2}Z" fill="#5a3a26"/><path d="M${x - 9},${y - h + 1} Q${x + l * .2},${y - h - l * .24} ${x + l / 2},${y - h - l * .46} Q${x + l * .8},${y - h - l * .24} ${x + l + 9},${y - h + 1} L${x + l / 2},${y - h - l * .3}Z" fill="${C.snow}"/><rect x="${x + l * .2}" y="${y - h * .72}" width="${l * .22}" height="${h * .34}" fill="${luce}"/><rect x="${x + l * .58}" y="${y - h * .72}" width="${l * .22}" height="${h * .72}" fill="#4a3022"/>`;
  return {
    arktikum() {
      const s = sky([[0, '#26436b'], [.7, '#d98a7a'], [1, '#f6d3b0']]); let v = '';
      for (let i = 0; i < 13; i++) v += `<path d="M${118 + i * 13.6},196 V${n(150 - Math.sin(i / 12 * Math.PI) * 14)}" stroke="#eaf3f7" stroke-width="1.6"/>`;
      return wrap([s.def], s.svg + stars(20, 5, 60) + colline(170, '#5f7894', 34) + fila(184, 7, .55, '#3a5a5c') + suolo(192) + `<path d="M112,198 V156 Q200,112 288,156 V198Z" fill="#ffd98a" opacity=".85"/><path d="M112,156 Q200,112 288,156" stroke="#eaf3f7" stroke-width="4" fill="none"/>` + v + `<path d="M112,176 H288" stroke="#eaf3f7" stroke-width="1.4"/><path d="M70,200 L112,164 V200Z M330,200 L288,164 V200Z" fill="${C.rock}"/><path d="M66,200 L112,160 L112,166 L74,200Z M334,200 L288,160 L288,166 L326,200Z" fill="${C.snow}"/>` + persona(200, 218, .7, C.or), 'Il museo Arktikum con il corridoio di vetro illuminato');
    },
    aurora_fiume() {
      const s = sky([[0, '#0b1636'], [1, '#27506a']]), a = aurora(11);
      return wrap([s.def, a.def], s.svg + stars(80, 12, 140) + a.svg + colline(176, '#152b42', 26) + `<path d="M0,176 H400 V212 H0Z" fill="#a9c6d6"/><path d="M0,184 Q120,178 220,188 T400,182 V200 Q260,206 160,198 T0,204Z" fill="#c9dfe9"/>` + fila(180, 14, .4, '#17333a') + `<path d="M0,216 Q160,196 400,212 V240 H0Z" fill="#dfe9f0"/>` + abete(42, 226, 1.1, '#1f403f') + abete(368, 230, 1.2, '#1f403f') + persona(206, 224, .8, '#3c6f8a') + persona(230, 226, .74, C.or), "L'aurora sopra il fiume gelato, vista dalla riva");
    },
    aurora_lago() {
      const s = sky([[0, '#0a1230'], [1, '#1f4a63']]), a = aurora(23);
      return wrap([s.def, a.def], s.svg + stars(110, 24, 150) + a.svg + `<path d="M0,170 Q60,160 120,166 Q200,154 260,166 Q330,158 400,168 V180 H0Z" fill="#12283a"/><path d="M0,176 H400 V240 H0Z" fill="#b9d2df"/><path d="M0,190 Q140,182 260,192 T400,188 V206 Q240,212 120,204 T0,210Z" fill="#d4e6ee"/><path d="M150,178 q18,-14 40,-10 q22,-2 32,10Z" fill="#17333a"/>` + abete(172, 176, .4, '#17333a') + abete(190, 174, .5, '#17333a') + abete(206, 177, .36, '#17333a') + `<path d="M0,226 Q120,206 260,222 T400,214 V240 H0Z" fill="#eef4f8"/>` + casa(48, 224, 46, 26, '#8a3a2c', '#ffd98a') + abete(24, 228, 1, '#1f403f') + abete(120, 230, .8, '#1f403f'), 'Aurora sopra un lago gelato');
    },
    citta() {
      const s = sky([[0, '#3a5f8f'], [1, '#f3c7a6']]);
      let k = ''; [[20, 60, 44, '#e9ddc8'], [92, 78, 58, '#f4efe4'], [184, 96, 40, '#dfe6ea'], [296, 78, 54, '#e6cdb4']].forEach(([x, l, h, c], i) => { k += `<rect x="${x}" y="${196 - h}" width="${l}" height="${h}" fill="${c}"/><rect x="${x - 3}" y="${191 - h}" width="${l + 6}" height="7" rx="3" fill="${C.snow}"/>`; for (let j = 0; j < Math.floor(l / 15); j++) k += `<rect x="${x + 6 + j * 15}" y="${206 - h}" width="8" height="${i % 2 ? 24 : 14}" fill="#ffd98a"/>`; });
      return wrap([s.def], s.svg + sun(324, 118, 14, '#fff0cf', '#ffc98a') + colline(170, '#7f93ab', 26) + suolo(190) + k + `<g stroke="#8a5a34" stroke-width="5" fill="none" stroke-linecap="round"><path d="M200,150 Q160,128 154,84 M200,150 Q240,128 246,84 M162,112 Q142,106 134,90 M238,112 Q258,106 266,90 M155,92 Q168,82 168,68 M245,92 Q232,82 232,68"/></g><circle cx="200" cy="152" r="6" fill="#8a5a34"/>` + persona(140, 222, .8, C.or) + persona(272, 224, .8, '#3c6f8a'), 'La città con le corna di renna disegnate sopra');
    },
    bosco() {
      const s = sky([[0, '#5f86b8'], [1, '#f8d9c0']]);
      return wrap([s.def], s.svg + sun(210, 120, 13, '#fff2d2', '#ffcf9a') + colline(164, '#9db2c8', 34) + fila(176, 31, .6, '#58796f') + suolo(182, '#dbe7f0') + `<path d="M170,240 Q196,214 188,200 Q182,188 204,178 L214,178 Q200,190 210,202 Q226,220 236,240Z" fill="#b9cfdf"/>` + abete(50, 226, 1.7) + abete(112, 212, 1.1, '#3a6456') + abete(300, 214, 1.2, '#3a6456') + abete(358, 230, 1.8) + persona(206, 212, .55, C.or) + fiocchi(40, 33), 'Un sentiero tra gli abeti carichi di neve');
    },
    linea() {
      const s = sky([[0, '#1f3560'], [1, '#8fa9cf']]);
      return wrap([s.def], s.svg + stars(40, 41, 100) + fila(172, 42, .8, '#24484a') + suolo(176) + casa(36, 190, 74, 40, '#a4472f', '#ffd98a') + casa(292, 190, 74, 40, '#7a3a28', '#ffd98a') + `<path d="M196,240 L198,176 H204 L212,240Z" fill="${C.or}"/><path d="M168,176 V112 M234,176 V112" stroke="#5a3a26" stroke-width="5"/><rect x="146" y="102" width="110" height="24" rx="5" fill="#1c4a66"/><rect x="142" y="98" width="118" height="7" rx="3" fill="${C.snow}"/><path d="M158,114 H244" stroke="#fff" stroke-width="3" stroke-dasharray="7 5"/>` + persona(184, 222, .9, '#3c6f8a') + persona(228, 224, .9, '#c98a2b') + fiocchi(30, 44), 'La linea del Circolo polare tra le case di legno');
    },
    rapide() {
      const s = sky([[0, '#7ba3c9'], [1, '#f5e0cf']]), w = water(166, '#2f6a8d', '#123f58', 51);
      return wrap([s.def, w.def], s.svg + colline(150, '#a9bccd', 30) + fila(166, 52, .8, '#476c60') + w.svg + `<path d="M0,240 V170 Q40,166 62,184 Q96,196 84,214 Q76,230 96,240Z M400,240 V168 Q352,168 338,186 Q304,198 318,216 Q326,232 304,240Z" fill="${C.snow}"/><g fill="#fff" opacity=".8"><path d="M110,196 q30,-10 60,0 q30,10 60,0 q30,-10 56,0 v5 q-30,-8 -58,1 q-30,8 -60,0 q-30,-8 -58,0Z M96,218 q40,-10 80,2 q40,8 80,-2 q30,-6 46,2 v5 q-30,-8 -56,0 q-40,10 -76,0 q-40,-8 -74,0Z"/></g><path d="M40,150 Q200,192 360,150" stroke="#5a3a26" stroke-width="4" fill="none"/><path d="M40,124 Q200,170 360,124" stroke="#5a3a26" stroke-width="2" fill="none"/>` + [70, 105, 140, 175, 210, 245, 280, 315].map(x => { const t = (x - 40) / 320, y = 4 * t * (1 - t); return `<path d="M${x},${n(124 + y * 23)} V${n(150 + y * 21)}" stroke="#5a3a26" stroke-width="1.5"/>`; }).join('') + `<path d="M40,156 V108 M360,156 V108" stroke="#4a3022" stroke-width="7"/>` + persona(206, 170, .6, C.or) + `<g fill="#fff" opacity=".35"><ellipse cx="150" cy="184" rx="60" ry="8"/><ellipse cx="262" cy="190" rx="52" ry="7"/></g>`, 'Un ponte sospeso sopra le rapide che non gelano');
    },
    collina() {
      const s = sky([[0, '#4f7fb8'], [.7, '#f2b9a4'], [1, '#fbe2c6']]);
      return wrap([s.def], s.svg + sun(96, 132, 12, '#fff3d6', '#ffc79a') + colline(168, '#a7b9d1', 30) + `<path d="M-10,190 Q90,150 190,168 T420,150 V240 H-10Z" fill="#c4d3e3"/><path d="M-10,240 Q90,168 210,122 Q276,104 336,128 Q384,150 420,196 V240Z" fill="${C.snow}"/><path d="M210,122 Q276,104 336,128 Q300,150 316,240 H190 Q240,170 210,122Z" fill="#dfe9f2"/>` + [[118, 206], [154, 182], [190, 158], [226, 138]].map(([x, y]) => `<path d="M${x},${y} v-20" stroke="#5a3a26" stroke-width="2.4"/><rect x="${x - 2}" y="${y - 20}" width="4" height="5" fill="${C.or}"/>`).join('') + persona(262, 122, .75, '#3c6f8a') + persona(286, 120, .7, C.or) + abete(30, 232, 1) + abete(64, 236, .8, '#3a6456') + abete(382, 236, .9), 'Due persone in cima a una collina bianca');
    },
    sauna() {
      const s = sky([[0, '#101c3c'], [1, '#4b5f8a']]);
      return wrap([s.def], s.svg + stars(70, 61, 120) + fila(170, 62, .9, '#1c3a3c') + suolo(176, '#cfdcea', '#e8f0f6') + `<g fill="#fff"><path d="M176,98 q-16,-16 0,-32 q16,-18 -2,-38 q26,16 14,40 q-10,14 4,30Z" opacity=".35"/><path d="M206,96 q-10,-14 4,-28 q14,-14 2,-30 q20,14 10,32 q-10,12 2,26Z" opacity=".25"/></g>` + `<rect x="124" y="128" width="128" height="62" fill="#6b4530"/><path d="M124,140 H252 M124,152 H252 M124,164 H252 M124,176 H252" stroke="#4a2f20" stroke-width="2"/><path d="M110,132 L188,88 L266,132Z" fill="#4a3022"/><path d="M106,134 Q150,104 188,82 Q226,104 270,134 L188,96Z" fill="${C.snow}"/><rect x="176" y="146" width="24" height="44" fill="#2f1d13"/><rect x="140" y="146" width="20" height="16" fill="#ffc05c"/><rect x="216" y="146" width="20" height="16" fill="#ffc05c"/><path d="M282,240 Q296,214 330,206 Q366,198 400,204 V240Z" fill="#1d4660"/><path d="M296,230 q24,-8 50,-2 M320,216 q24,-6 50,0" stroke="#9fd0e0" stroke-width="2" fill="none"/><path d="M286,214 V186 M298,210 V184 M286,194 H298 M286,204 H298" stroke="#8a5a34" stroke-width="3"/>` + abete(56, 226, 1.4, '#2a4c48') + fiocchi(24, 63), 'La sauna di legno accanto al ruscello, di notte');
    },
    oro() {
      const s = sky([[0, '#7f9fc0'], [1, '#f7dfb8']]);
      return wrap([s.def], s.svg + colline(156, '#a3b3c2', 30) + fila(170, 71, .7, '#55776a') + suolo(176) + casa(28, 196, 88, 46, '#7b4f35', '#ffd98a') + `<ellipse cx="250" cy="196" rx="92" ry="26" fill="#6d7a84"/><ellipse cx="250" cy="190" rx="92" ry="26" fill="#9aa8b1"/><ellipse cx="250" cy="193" rx="74" ry="18" fill="#3f86a3"/><path d="M196,198 Q240,212 300,202 Q276,186 236,192 Q212,190 196,198Z" fill="#8a6a45"/>` + [[222, 200], [238, 204], [252, 198], [268, 202], [282, 199], [246, 206]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2.2 + i % 3}" fill="#ffd24a"/>`).join('') + `<path d="M330,150 l4,-10 l4,10 l10,4 l-10,4 l-4,10 l-4,-10 l-10,-4Z" fill="#ffe08a"/>`, "Il piatto per cercare l'oro, con le pagliuzze");
    },
    siida() {
      const s = sky([[0, '#335a86'], [1, '#e9c3b0']]);
      return wrap([s.def], s.svg + colline(162, '#8ea3bb', 28) + fila(172, 81, .6, '#3f6560') + suolo(182) + `<path d="M70,196 V150 L330,132 V196Z" fill="#8b6a4c"/><path d="M62,152 L338,132 L338,124 L62,144Z" fill="${C.snow}"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${86 + i * 34}" y="${n(160 - i * 2.2)}" width="22" height="${n(28 + i * 2.2)}" fill="#ffdc96"/>`).join('') + `<path d="M40,226 Q120,196 200,216 Q290,238 350,210 Q372,198 356,190 Q340,186 336,200" stroke="#b5442f" stroke-width="4" fill="none" stroke-linecap="round"/>` + persona(136, 222, .8, '#2f6a8d') + persona(160, 224, .72, C.or) + abete(376, 224, 1.2), 'Il museo di Inari nella neve, con un laccio da renne');
    },
    capanna() {
      const s = sky([[0, '#5b7fae'], [1, '#f4d8c4']]);
      return wrap([s.def], s.svg + fila(168, 91, .9, '#4a6f66') + suolo(174) + `<path d="M84,206 L140,104 L196,206Z" fill="#c9ab84"/><path d="M140,104 L128,206 H152Z" fill="#6b4a32"/><path d="M130,92 L148,120 M150,92 L132,120 M140,88 V116" stroke="#5a3a26" stroke-width="3"/><path d="M84,206 L118,144 Q112,186 100,206Z M196,206 L162,144 Q168,186 180,206Z" fill="${C.snow}"/>` + `<path d="M242,170 V210 M300,170 V210 M250,170 L244,210 M292,170 L298,210" stroke="#5a3a26" stroke-width="4"/>` + casa(236, 172, 70, 34, '#7b563b', '#4a3022') + `<path d="M40,232 Q130,204 220,226 T390,214" stroke="#b9cfdf" stroke-width="9" fill="none" stroke-linecap="round"/>` + abete(28, 214, 1.1) + abete(366, 212, 1.3) + fiocchi(26, 93), 'Una tenda e una dispensa sui pali, nella neve');
    },
    renna() {
      const s = sky([[0, '#7f9cc6'], [1, '#fbd9bf']]);
      return wrap([s.def], s.svg + sun(320, 118, 13, '#fff1d0', '#ffcf9c') + colline(160, '#aebfd2', 30) + fila(172, 101, .7, '#54776c') + suolo(178) + `<g transform="translate(176 206)"><path d="M-44,-34 Q-50,-54 -26,-58 L22,-60 Q38,-64 46,-82 L62,-84 Q74,-78 72,-70 L56,-64 Q50,-40 34,-30 L-30,-28Z" fill="#8c6f58"/><path d="M22,-60 Q38,-64 46,-82 L56,-70 Q46,-44 30,-34 Q22,-44 22,-60Z" fill="#d8c8b4"/><path d="M-38,-32 L-42,2 M-26,-30 L-24,2 M20,-32 L18,2 M32,-32 L36,2" stroke="#6b523f" stroke-width="6" stroke-linecap="round"/><path d="M-48,-48 q-8,2 -8,10" stroke="#fff" stroke-width="5" fill="none"/><g stroke="#6b4a32" stroke-width="3.4" fill="none" stroke-linecap="round"><path d="M50,-84 Q36,-104 44,-128 M42,-104 Q30,-108 26,-120 M43,-118 Q34,-124 34,-134 M56,-85 Q62,-106 78,-122 M64,-104 Q76,-104 84,-110 M50,-90 Q62,-94 68,-90"/></g><circle cx="60" cy="-77" r="1.8" fill="#1f1510"/></g><path d="M250,206 q12,-10 26,0 q-12,6 -26,0Z" fill="#9aa67c"/>` + persona(296, 214, 1, '#2f5f86') + abete(36, 226, 1.4) + abete(380, 226, 1.1), 'Una renna nella neve e chi le porta da mangiare');
    },
    ciaspole() {
      const s = sky([[0, '#6f9fd2'], [1, '#fde6cf']]);
      return wrap([s.def], s.svg + sun(86, 104, 13, '#fff3d6', '#ffd6a0') + colline(158, '#b1c3d8', 44) + fila(178, 111, .7, '#4f7568') + suolo(184) + [[150, 236], [176, 226], [196, 218], [214, 211]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="3" fill="#b4cbdc" transform="rotate(-20 ${x} ${y})"/>`).join('') + [[120, 206], [330, 202]].map(([x, y]) => `<path d="M${x},${y} v-44" stroke="#7a5236" stroke-width="4"/><rect x="${x - 3}" y="${y - 44}" width="6" height="9" fill="#2f6fb5"/>`).join('') + persona(240, 214, 1.05, C.or, true) + persona(284, 206, .9, '#3c6f8a', true) + abete(44, 230, 1.6) + abete(376, 232, 1.5), 'Due persone con le ciaspole seguono i pali con il segno blu');
    },
    cabina() {
      const s = sky([[0, '#3f78b5'], [1, '#e6eef4']]);
      const cab = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,-24 V-8" stroke="#33485a" stroke-width="3"/><rect x="-18" y="-8" width="36" height="32" rx="7" fill="${C.or}"/><rect x="-13" y="-3" width="26" height="13" rx="3" fill="#dff0f8"/></g>`;
      return wrap([s.def], s.svg + sun(66, 56, 14, '#fff6da', '#ffe2a6') + colline(170, '#a8bed4', 36) + `<path d="M0,240 V214 Q120,190 230,116 Q286,78 336,84 Q374,92 400,124 V240Z" fill="${C.snow}"/><path d="M230,116 Q286,78 336,84 Q310,130 330,240 H230 Q266,170 230,116Z" fill="#dbe7f1"/><path d="M0,150 L300,58" stroke="#33485a" stroke-width="2"/><path d="M286,104 V54 H316 V92" stroke="#4a5f70" stroke-width="5" fill="none"/>` + cab(92, 146, 1) + cab(206, 111, .8) + abete(28, 234, 1.2) + abete(70, 238, .9, '#3a6456') + abete(372, 238, .9), 'La cabinovia che sale sulla collina bianca');
    },
    bus() {
      const s = sky([[0, '#2d4a7a'], [1, '#eab39a']]);
      return wrap([s.def], s.svg + stars(24, 121, 70) + colline(160, '#7488a6', 30) + fila(176, 122, .9, '#355a58') + suolo(184) + `<path d="M0,206 H400 V230 H0Z" fill="#c3d0db"/><path d="M0,218 H400" stroke="#fff" stroke-width="2" stroke-dasharray="18 12"/><rect x="112" y="152" width="172" height="56" rx="9" fill="#c8402f"/><rect x="122" y="162" width="136" height="20" rx="4" fill="#ffe6ac"/><path d="M148,162 V182 M176,162 V182 M204,162 V182 M232,162 V182" stroke="#c8402f" stroke-width="4"/><rect x="264" y="162" width="16" height="28" rx="3" fill="#dff0f8"/><path d="M112,152 q86,-9 172,0 v5 H112Z" fill="${C.snow}"/><circle cx="148" cy="209" r="12" fill="#1f2b36"/><circle cx="248" cy="209" r="12" fill="#1f2b36"/><circle cx="148" cy="209" r="5" fill="#aebac4"/><circle cx="248" cy="209" r="5" fill="#aebac4"/><path d="M284,196 L352,188 V214 L284,204Z" fill="#fff2c4" opacity=".5"/>` + abete(38, 206, 1.2) + abete(372, 204, 1.1) + fiocchi(50, 123), 'Il bus rosso nella neve verso nord');
    }
  };
};
