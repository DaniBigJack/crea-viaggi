// Cartoline dei giorni di Cracovia e dei Tatra, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, rng, birds, stars, C }) => {
  const n = v => v.toFixed(0);
  // case alte e strette del centro: [x, larghezza, altezza, colore]
  const case_ = (y, L, tetto = '#a5523a', luce = '#fff1c9') => L.map(([x, l, h, c]) => {
    let s = `<path d="M${x - 2},${y - h} L${x + l * .2},${y - h - 14} H${n(x + l * .8)} L${x + l + 2},${y - h}Z" fill="${tetto}"/><rect x="${x}" y="${y - h}" width="${l}" height="${h}" fill="${c}"/>`;
    for (let r = 0; r < Math.floor((h - 14) / 17); r++) for (let j = 0; j < Math.floor(l / 13); j++) s += `<rect x="${x + 5 + j * 13}" y="${y - h + 8 + r * 17}" width="6" height="9" fill="${luce}"/>`;
    return s + `<rect x="${n(x + l / 2 - 4)}" y="${y - 13}" width="8" height="13" fill="#5a3a2c"/>`;
  }).join('');
  const persona = (x, y, k, c, berretto) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4,0 L-3,-15 M5,0 L3,-15" stroke="#26394a" stroke-width="4.6" stroke-linecap="round"/><path d="M-8,-12 Q-9,-33 0,-34 Q10,-33 8,-12Z" fill="${c}"/><circle cy="-40" r="6" fill="#f0c9a4"/>${berretto ? `<path d="M-7,-41 Q0,-53 7,-41Z" fill="${berretto}"/>` : ''}</g>`;
  const abete = (x, y, k, neve) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3" y="-10" width="6" height="12" fill="#4a3426"/><path d="M-20,-8 Q0,-40 20,-8Z M-16,-26 Q0,-58 16,-26Z M-11,-44 Q0,-78 11,-44Z" fill="#2f5549"/>${neve ? `<path d="M-17,-12 Q-8,-24 0,-22 Q-6,-14 -17,-12Z M-13,-30 Q-4,-42 4,-40 Q-4,-32 -13,-30Z M-8,-48 Q0,-70 6,-54 Q0,-52 -8,-48Z" fill="${C.snow}"/>` : ''}</g>`;
  const albero = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,0 V-30" stroke="#5a3a26" stroke-width="5"/><circle cy="-44" r="20" fill="${c}"/><circle cx="-13" cy="-34" r="13" fill="${c}"/><circle cx="14" cy="-35" r="14" fill="${c}"/></g>`;
  const selciato = (y, c, c2) => { const r = rng(y * 7); let s = `<rect x="0" y="${y}" width="400" height="${240 - y}" fill="${c}"/>`; for (let i = 0; i < 46; i++) s += `<rect x="${n(r() * 390)}" y="${n(y + 4 + r() * (232 - y))}" width="${n(8 + r() * 14)}" height="2" rx="1" fill="${c2}"/>`; return s; };
  // casa di legno di montagna, con il tetto ripido
  const chalet = (x, y, k, neve) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-56" y="-14" width="112" height="14" fill="#8d8f92"/><rect x="-52" y="-56" width="104" height="42" fill="#8a5a34"/><path d="M-52,-46 H52 M-52,-36 H52 M-52,-26 H52" stroke="#5f3b20" stroke-width="1.6"/><path d="M-68,-52 L-34,-92 H34 L68,-52Z" fill="#4a3022"/><path d="M-26,-56 L0,-108 L26,-56Z" fill="#9a683d"/><path d="M-32,-52 L0,-114 L32,-52 L24,-52 L0,-98 L-24,-52Z" fill="#3a2518"/>${neve ? `<path d="M-68,-52 L-34,-94 H-13 L-30,-62 Q-50,-60 -68,-52Z M68,-52 L34,-94 H13 L30,-62 Q50,-60 68,-52Z" fill="${C.snow}"/>` : ''}<rect x="-8" y="-82" width="16" height="16" fill="#ffd98a"/><rect x="-42" y="-46" width="16" height="16" fill="#ffd98a"/><rect x="26" y="-46" width="16" height="16" fill="#ffd98a"/><rect x="-9" y="-42" width="18" height="42" fill="#4a3022"/></g>`;
  const tatra = (y, neve) => range(y, [[40, 62, 130], [110, 86, 150], [190, 104, 160], [270, 80, 150], [350, 96, 170]], '#7f97ad', neve);
  return {
    piazza() {
      const s = sky([[0, '#6d9cc4'], [1, '#f6dfc4']]);
      const archi = Array.from({ length: 11 }, (_, i) => `<path d="M${112 + i * 17},190 v-14 a5.5,6 0 0 1 11,0 v14Z" fill="#5a3f33"/>`).join('');
      const merli = Array.from({ length: 19 }, (_, i) => `<path d="M${109 + i * 10},142 q4,-14 8,0Z" fill="#e2c48e"/>`).join('');
      return wrap([s.def], s.svg + birds(150, 60) + case_(188, [[0, 40, 62, '#e7cfa6'], [40, 34, 74, '#d9a98c'], [334, 34, 70, '#cfd6c2'], [368, 36, 60, '#e9d9b8']]) +
        `<g fill="#b0553c"><rect x="58" y="72" width="24" height="118"/><rect x="88" y="86" width="22" height="104"/></g><path d="M58,72 L62,52 L66,60 L70,22 L74,60 L78,52 L82,72Z" fill="#3e5a6c"/><path d="M88,86 Q90,72 99,70 Q108,72 110,86Z M96,70 L99,52 L102,70Z" fill="#3f6b5c"/><path d="M66,86 h8 v18 h-8Z M66,116 h8 v18 h-8Z M95,98 h7 v16 h-7Z" fill="#4a2a20"/>` +
        `<rect x="108" y="142" width="192" height="48" fill="#ecd3a2"/>` + merli + archi + `<path d="M108,160 H300" stroke="#c9a368" stroke-width="2"/>` + selciato(188, '#c7bba9', '#b1a492') + persona(170, 222, .8, C.or) + persona(192, 224, .76, '#2f6a8d') + persona(286, 214, .6, '#7a4b6a') +
        `<path d="M236,226 v-20 M222,206 q14,-14 28,0Z" stroke="#7a5236" stroke-width="2" fill="#f2c14e"/>`, 'La grande piazza di Cracovia con le due torri e il mercato dei tessuti');
    },
    porta() {
      const s = sky([[0, '#7fa6c6'], [1, '#f3e3cf']]);
      let muro = ''; for (let i = 0; i < 20; i++) muro += `<rect x="${i * 21}" y="126" width="12" height="10" fill="#a9623f"/>`;
      return wrap([s.def], s.svg + birds(300, 50) + albero(30, 206, 1.5, '#6c8a4e') + albero(368, 206, 1.6, '#8a8f45') + `<rect x="0" y="134" width="400" height="66" fill="#b9ad9d"/>` + muro + `<rect x="0" y="136" width="400" height="8" fill="#6b4530"/>` +
        `<rect x="164" y="70" width="72" height="130" fill="#c9bda9"/><rect x="158" y="62" width="84" height="16" fill="#a9623f"/><path d="M160,62 L176,30 H224 L240,62Z" fill="#3f6b5c"/><path d="M196,30 L200,12 L204,30Z" fill="#3f6b5c"/><path d="M180,200 v-34 a20,22 0 0 1 40,0 v34Z" fill="#4a3a30"/><path d="M188,200 v-30 a12,14 0 0 1 24,0 v30Z" fill="#f0dcb4"/><rect x="190" y="96" width="20" height="26" rx="10" fill="#d8a13a"/>` +
        selciato(198, '#bfb4a5', '#a89c8c') + persona(120, 226, .85, C.or) + persona(144, 228, .8, '#3f6b5c') + persona(270, 222, .75, '#7a4b6a'), 'La porta di San Floriano nelle mura di Cracovia');
    },
    castello() {
      const s = sky([[0, '#5f8fc0'], [1, '#f8dcc0']]), w = water(198, '#3a7791', '#1c4a66', 17);
      return wrap([s.def, w.def], s.svg + sun(66, 60, 13, '#fff3d2', '#ffd694') + `<path d="M0,200 Q60,170 110,150 H320 Q360,172 400,190 V204 H0Z" fill="#6f8f58"/><path d="M96,160 H330 V146 H96Z" fill="#a9623f"/>` +
        `<rect x="206" y="98" width="112" height="50" fill="#ecd9b4"/><path d="M200,98 L212,82 H312 L324,98Z" fill="#b0553c"/>` + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${216 + i * 17}" y="108" width="8" height="12" fill="#5f6f7a"/><rect x="${216 + i * 17}" y="127" width="8" height="12" fill="#5f6f7a"/>`).join('') +
        `<rect x="118" y="66" width="26" height="82" fill="#b0553c"/><path d="M118,66 Q122,52 131,50 Q140,52 144,66Z M128,50 L131,30 L134,50Z" fill="#3f6b5c"/><rect x="172" y="76" width="22" height="72" fill="#c0694a"/><path d="M172,76 L183,48 L194,76Z" fill="#3e5a6c"/><rect x="144" y="106" width="28" height="42" fill="#d8c6a4"/><path d="M144,106 Q146,90 158,88 Q170,90 172,106Z" fill="#e8b23a"/><path d="M156,88 l2,-10 l2,10Z" fill="#e8b23a"/><path d="M126,80 h10 v14 h-10Z M178,88 h10 v14 h-10Z" fill="#4a2a20"/>` +
        w.svg + `<path d="M286,214 H346 L336,226 H294Z" fill="#fff"/><rect x="298" y="204" width="34" height="10" fill="${C.or}"/>`, 'La collina del Wawel sopra la Vistola');
    },
    drago() {
      const s = sky([[0, '#253a63'], [1, '#e0a184']]);
      return wrap([s.def], s.svg + stars(24, 31, 70) + `<path d="M0,240 V120 Q60,96 130,104 Q180,112 196,150 Q210,200 240,240Z" fill="#8f8a80"/><path d="M0,120 Q60,96 130,104 L128,84 H0Z" fill="#a9623f"/><path d="M84,240 Q80,186 112,178 Q146,184 146,240Z" fill="#3a332e"/>` + `<path d="M0,226 H400 V240 H0Z" fill="#6f8f58"/>` +
        `<g transform="translate(262 228)"><path d="M-40,0 L-30,-26 L-34,-54 Q-30,-84 -6,-104 Q-2,-126 20,-130 L44,-124 L46,-116 L26,-110 Q20,-84 16,-62 L24,-28 L34,0 H20 L8,-26 L-8,-26 L-20,0Z" fill="#4f6b52"/><path d="M-30,-58 Q-62,-78 -60,-30 Q-58,-8 -78,-4 Q-46,4 -46,-34 Q-46,-50 -32,-44Z" fill="#4f6b52"/><path d="M-8,-104 l-10,-6 M-16,-94 l-12,-4 M-24,-82 l-12,-2 M-30,-68 l-12,2" stroke="#3a5240" stroke-width="5" stroke-linecap="round"/><path d="M16,-84 L38,-88 L42,-82 M14,-72 L36,-70 L40,-64" stroke="#4f6b52" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="24" cy="-123" r="2.4" fill="#ffe08a"/></g>` +
        `<path d="M308,108 Q336,92 354,100 Q376,84 396,96 Q382,104 392,116 Q366,112 352,122 Q334,112 308,114Z" fill="#ffb347"/><path d="M308,109 Q332,100 350,106 Q364,100 374,104 Q358,110 346,114 Q330,110 308,113Z" fill="#fff0b0"/>` + persona(178, 228, .7, C.or) + persona(196, 230, .56, '#3c6f8a'), 'Il drago del Wawel soffia fuoco davanti alla sua grotta');
    },
    kazimierz() {
      const s = sky([[0, '#8fb0c8'], [1, '#f7e6cf']]);
      return wrap([s.def], s.svg + case_(190, [[0, 46, 76, '#f1ddb0'], [46, 38, 90, '#dfa58d'], [84, 42, 72, '#cfe0d2'], [330, 40, 84, '#eec9a0'], [370, 36, 70, '#dcd3e2']]) +
        `<rect x="150" y="112" width="156" height="78" fill="#a8583c"/><path d="M146,112 H310 V102 H146Z" fill="#8a4530"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${148 + i * 16},102 v-10 h8 v10Z" fill="#a8583c"/>`).join('') + [0, 1, 2].map(i => `<path d="M${170 + i * 44},172 v-28 a10,12 0 0 1 20,0 v28Z" fill="#4a2f28"/><path d="M${173 + i * 44},170 v-25 a7,9 0 0 1 14,0 v25Z" fill="#f6d58b"/>`).join('') +
        selciato(188, '#c2b5a2', '#aa9c88') + `<path d="M40,220 v-26 M22,196 q18,-18 36,0Z M352,220 v-26 M334,196 q18,-18 36,0Z" stroke="#6b4a32" stroke-width="2.4" fill="#e9e2d0"/><rect x="26" y="212" width="28" height="4" fill="#6b4a32"/><rect x="338" y="212" width="28" height="4" fill="#6b4a32"/>` + persona(130, 224, .8, '#2f6a8d') + persona(152, 226, .76, C.or), 'La vecchia sinagoga di mattoni e le case di Kazimierz');
    },
    miniera() {
      const s = sky([[0, '#1f2a36'], [1, '#3b4a55']]), r = rng(77);
      let q = ''; for (let i = 0; i < 40; i++) q += `<path d="M${n(r() * 400)},${n(r() * 90)} l5,-7 l5,7 l-5,7Z" fill="#cfe0e4" opacity="${(.12 + r() * .3).toFixed(2)}"/>`;
      const lamp = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,-60 V0" stroke="#c9b98a" stroke-width="2"/><path d="M-34,0 Q0,22 34,0 M-22,8 V-2 M0,12 V0 M22,8 V-2" stroke="#e8dcb2" stroke-width="3" fill="none"/>${[-34, -22, 0, 22, 34].map(a => `<circle cx="${a}" cy="-4" r="5" fill="#ffe9a8"/>`).join('')}<circle r="44" fill="#ffe9a8" opacity=".14"/><path d="M-18,14 l3,12 l3,-12 M-3,18 l3,14 l3,-14 M12,14 l3,12 l3,-12" fill="#f4fbff" opacity=".9"/></g>`;
      return wrap([s.def], s.svg + `<path d="M0,0 H400 V240 H0Z" fill="#6f7d80"/><path d="M24,240 V120 Q40,34 200,28 Q360,34 376,120 V240Z" fill="#8d9a99"/><path d="M60,240 V134 Q76,62 200,56 Q324,62 340,134 V240Z" fill="#a9b4b0"/>` + q +
        `<path d="M176,196 V150 a24,28 0 0 1 48,0 V196Z" fill="#5f6d70"/><path d="M196,190 v-34 M186,166 h20" stroke="#f3efe0" stroke-width="5"/><path d="M160,196 H240 V204 H160Z" fill="#dfe7e4"/>` + lamp(120, 92, .9) + lamp(280, 92, .9) + `<path d="M60,240 L150,204 H250 L340,240Z" fill="#c9d2cd"/><path d="M90,240 L166,204 M150,240 L188,204 M250,240 L212,204 M310,240 L234,204 M104,222 H296" stroke="#aab5b0" stroke-width="2"/>` + persona(178, 232, .8, C.or) + persona(214, 230, .74, '#2f6a8d'), 'La cappella scavata nel sale, con i lampadari');
    },
    legno() {
      const s = sky([[0, '#6d9fd0'], [1, '#fbe6d2']]);
      return wrap([s.def], s.svg + sun(330, 50, 13, '#fff4d6', '#ffe0a8') + tatra(168, 60) + `<path d="M0,240 V170 Q110,152 220,168 T400,160 V240Z" fill="#e9f0f5"/>` + abete(36, 196, 1.2, true) + abete(80, 186, .8, true) + abete(350, 194, 1.3, true) + abete(310, 184, .8, true) + chalet(200, 218, 1.12, true) + `<path d="M0,240 V222 Q120,206 220,220 T400,214 V240Z" fill="${C.snow}"/>` + persona(292, 226, .8, C.or, '#2f6a8d') + persona(314, 228, .72, '#3f6b5c', '#c8402f'), 'Una casa di legno di Zakopane nella neve');
    },
    paese() {
      const s = sky([[0, '#7fa9cf'], [1, '#f7e2ca']]);
      return wrap([s.def], s.svg + tatra(164, 66) + `<path d="M0,170 Q100,140 210,158 T400,146 V240 H0Z" fill="#54785a"/>` + abete(24, 178, .8) + abete(376, 176, .8) + chalet(82, 200, .82) + chalet(318, 200, .82) + `<path d="M0,240 V204 Q200,190 400,204 V240Z" fill="#c4b7a4"/><path d="M150,240 L190,196 H212 L252,240Z" fill="#d9cdb9"/>` +
        `<path d="M164,198 h72 v-24 h-72Z" fill="#7b4f35"/><path d="M156,176 q44,-26 88,0Z" fill="#f2ead6"/>` + [172, 186, 200, 214].map(x => `<path d="M${x},192 q6,-12 12,0 q-6,10 -12,0Z" fill="#d99a3c"/>`).join('') + persona(148, 226, .8, C.or) + persona(258, 226, .8, '#2f6a8d'), 'Le case di legno di Zakopane e un banco di formaggi, con i monti dietro');
    },
    valle() {
      const s = sky([[0, '#6fa3cf'], [1, '#f4e8cf']]);
      return wrap([s.def], s.svg + sun(66, 46, 12, '#fff4d6', '#ffe0a8') + birds(286, 40) + tatra(150, 52) + `<path d="M0,240 V120 Q70,128 150,176 L172,240Z M400,240 V112 Q330,126 254,174 L236,240Z" fill="#4b6f52"/><path d="M0,240 V178 Q200,158 400,176 V240Z" fill="#a8ad5c"/>` +
        [[22, 178, 1.3], [62, 184, 1], [100, 180, .7], [382, 178, 1.4], [340, 184, 1], [302, 178, .7]].map(a => abete(...a)).join('') + `<path d="M196,170 Q216,186 178,204 Q150,220 176,240 H262 Q214,218 226,202 Q240,184 204,170Z" fill="#d8c8a6"/><path d="M210,170 Q262,190 262,206 Q264,222 318,240 H350 Q286,218 280,202 Q272,184 216,170Z" fill="#7fb4c9"/>` +
        `<rect x="98" y="190" width="50" height="20" fill="#8a5a34"/><path d="M98,197 H148 M98,204 H148" stroke="#5f3b20" stroke-width="1.6"/><path d="M90,192 L112,164 H134 L156,192Z" fill="#4a3022"/>` + persona(196, 226, .8, C.or) + persona(216, 222, .7, '#2f6a8d'), 'Una valle dei Tatra con il sentiero, il torrente e una capanna di pastori');
    },
    funicolare() {
      const s = sky([[0, '#4f86bf'], [1, '#e8eef2']]);
      return wrap([s.def], s.svg + tatra(150, 54) + `<path d="M0,240 V146 H400 V240Z" fill="#cfdbe4"/><path d="M0,240 V200 Q140,178 260,120 Q330,92 400,86 V240Z" fill="#dfe8ee"/><path d="M0,240 V212 Q150,190 270,132 Q336,106 400,100 V240Z" fill="${C.snow}"/><path d="M40,240 L352,92 L364,96 L70,240Z" fill="#8d8f92"/><path d="M50,240 L355,94 M62,240 L361,96" stroke="#3a4650" stroke-width="2"/>` +
        `<g transform="translate(206 166) rotate(-25)"><rect x="-38" y="-32" width="76" height="30" rx="5" fill="#c8402f"/><rect x="-32" y="-27" width="18" height="14" fill="#dff0f8"/><rect x="-9" y="-27" width="18" height="14" fill="#dff0f8"/><rect x="14" y="-27" width="18" height="14" fill="#dff0f8"/></g>` + chalet(352, 96, .42, true) + abete(120, 180, .8, true) + abete(84, 192, .9, true) + abete(290, 176, 1.1, true) + abete(330, 196, 1.3, true) + abete(376, 222, 1.5, true), 'La funicolare sale verso Gubałówka, con i Tatra dietro');
    },
    autobus() {
      const s = sky([[0, '#6f97bd'], [1, '#f6d9bd']]);
      return wrap([s.def], s.svg + tatra(160, 62) + `<path d="M0,240 V164 Q120,140 240,160 T400,150 V240Z" fill="#6f8f68"/>` + abete(40, 190, 1) + abete(74, 184, .7) + abete(356, 188, 1.1) + `<path d="M0,200 H400 V232 H0Z" fill="#6d747a"/><path d="M0,216 H400" stroke="#fff" stroke-width="2" stroke-dasharray="18 12"/><rect x="112" y="148" width="172" height="58" rx="9" fill="${C.or}"/><rect x="122" y="158" width="136" height="20" rx="4" fill="#dff0f8"/><path d="M148,158 V178 M176,158 V178 M204,158 V178 M232,158 V178" stroke="${C.or}" stroke-width="4"/><rect x="264" y="158" width="16" height="30" rx="3" fill="#dff0f8"/><circle cx="148" cy="207" r="12" fill="#1f2b36"/><circle cx="248" cy="207" r="12" fill="#1f2b36"/><circle cx="148" cy="207" r="5" fill="#aebac4"/><circle cx="248" cy="207" r="5" fill="#aebac4"/>`, 'Il bus tra Cracovia e i monti');
    },
    cimitero() {
      const s = sky([[0, '#8aa9bd'], [1, '#efe3cf']]);
      return wrap([s.def], s.svg + `<path d="M0,240 V150 H400 V240Z" fill="#5d7d56"/>` + [[30, 176, 1.3], [92, 160, .9], [330, 164, 1], [376, 178, 1.4]].map(a => abete(...a)).join('') + `<rect x="128" y="124" width="150" height="58" fill="#8a5a34"/><path d="M128,138 H278 M128,152 H278 M128,166 H278" stroke="#5f3b20" stroke-width="2"/><path d="M118,126 L140,88 H268 L290,126Z" fill="#4a3426"/><path d="M146,88 v-20 h16 v20Z" fill="#8a5a34"/><path d="M142,68 Q144,54 154,52 Q164,54 166,68Z M152,52 L154,34 L156,52Z" fill="#4a3426"/><rect x="152" y="142" width="18" height="40" rx="8" fill="#3a2518"/><rect x="196" y="140" width="13" height="18" rx="6" fill="#ffd98a"/><rect x="236" y="140" width="13" height="18" rx="6" fill="#ffd98a"/><path d="M0,240 V206 Q200,190 400,206 V240Z" fill="#6f9162"/>` +
        [[56, 222], [112, 230], [300, 228], [350, 220]].map(([x, y]) => `<path d="M${x},${y} v-34 M${x - 9},${y - 24} h18" stroke="#6b4a32" stroke-width="4"/><path d="M${x - 13},${y - 26} L${x},${y - 42} L${x + 13},${y - 26}" stroke="#4a3022" stroke-width="3" fill="none"/>`).join(''), 'La vecchia chiesa di legno di Zakopane tra gli alberi');
    },
    zattera() {
      const s = sky([[0, '#7fb0cf'], [1, '#f4e6cd']]), w = water(170, '#4f9a8c', '#1f5a58', 21);
      const omino = (x, c) => `<circle cx="${x}" cy="196" r="4.6" fill="#e9c39c"/><path d="M${x - 6},212 q0,-11 6,-11 q6,0 6,11Z" fill="${c}"/>`;
      return wrap([s.def, w.def], s.svg + birds(196, 44) + `<path d="M0,172 V44 Q34,30 62,58 Q92,70 104,104 Q124,128 150,172Z" fill="#b9b3a2"/><path d="M0,172 V96 Q40,84 70,120 Q100,140 118,172Z" fill="#5f7f52"/>` +
        `<path d="M400,172 V22 Q356,18 340,60 Q306,82 296,120 Q272,140 250,172Z" fill="#cbc4b1"/><path d="M340,60 Q352,100 344,150 M372,40 Q366,90 376,140" stroke="#9f9887" stroke-width="3" fill="none"/><path d="M400,172 V110 Q350,112 326,140 Q300,152 284,172Z" fill="#4f7347"/>` +
        w.svg + [22, 52, 350, 380].map((x, i) => abete(x, 178 + i % 2 * 4, .9)).join('') +
        `<path d="M118,212 H284 L276,222 H128Z" fill="#8a5a34"/><path d="M118,212 H284" stroke="#c79257" stroke-width="4"/>` + [152, 176, 200, 224, 248].map((x, i) => omino(x, ['#b0553c', '#3f6b5c', '#e0a13e', '#5c7fa3', '#8a4a6a'][i])).join('') +
        persona(132, 212, .95, '#f4f1e6') + `<path d="M138,168 L112,236" stroke="#6b4a32" stroke-width="3"/>`, 'Una zattera di legno tra le rocce del Dunajec');
    },
    abbazia() {
      const s = sky([[0, '#8fb6cf'], [1, '#f8e2c2']]), w = water(196, '#4b8397', '#234f66', 23);
      return wrap([s.def, w.def], s.svg + sun(330, 62, 14, '#fff3d2', '#ffd694') + birds(290, 96) + range(172, [[60, 26, 170], [220, 18, 190], [350, 30, 160]], '#8fa88a') +
        `<path d="M40,204 L58,170 L82,166 L96,146 H286 L304,164 L330,170 L352,204Z" fill="#cfc6b4"/><path d="M40,204 Q90,176 120,204 M250,204 Q300,172 352,204" fill="#6f8f58"/>` +
        `<rect x="104" y="112" width="176" height="36" fill="#f0e2c6"/><path d="M98,112 L112,94 H272 L286,112Z" fill="#b0553c"/>` + Array.from({ length: 9 }, (_, i) => `<rect x="${114 + i * 18}" y="122" width="8" height="13" fill="#7d6a58"/>`).join('') +
        `<path d="M168,112 V78 L192,60 L216,78 V112Z" fill="#f7ecd6"/><rect x="156" y="58" width="18" height="54" fill="#efdfc0"/><rect x="210" y="58" width="18" height="54" fill="#efdfc0"/><path d="M154,58 Q156,44 165,38 Q174,44 176,58Z M208,58 Q210,44 219,38 Q228,44 230,58Z" fill="#3f6b5c"/><path d="M165,38 V26 M161,30 h8 M219,38 V26 M215,30 h8" stroke="#7a5236" stroke-width="2"/><path d="M185,112 v-14 a7,8 0 0 1 14,0 v14Z" fill="#5a3f33"/>` +
        albero(76, 178, .8, '#6c8a4e') + albero(312, 176, .8, '#5f7f45') + w.svg, "L'abbazia di Tyniec sulla roccia sopra la Vistola");
    },
    cascata() {
      const s = sky([[0, '#6fa8d0'], [1, '#e8f0e4']]);
      return wrap([s.def], s.svg + birds(84, 52) + tatra(150, false) + `<path d="M0,240 V150 Q70,120 150,142 L170,240Z" fill="#5f7f52"/><path d="M400,240 V140 Q330,112 250,140 L232,240Z" fill="#4f7347"/>` +
        `<path d="M150,142 Q168,128 184,130 H220 Q238,130 250,140 L240,184 L262,240 H140 L160,184Z" fill="#8f938f"/><path d="M184,130 H218 L214,166 H188Z M176,176 H224 L228,206 H172Z" fill="#eaf6f8"/><path d="M160,216 H244 L262,240 H140Z" fill="#5fa3b5"/>` +
        `<path d="M194,134 V162 M206,134 V160 M186,180 V202 M200,178 V204 M214,180 V202" stroke="#a9d3dd" stroke-width="2.4"/><path d="M166,206 Q200,198 236,206 L240,216 H162Z" fill="#fff" opacity=".85"/>` +
        [[22, 206, 1.2], [58, 222, 1.3], [104, 204, 1], [288, 200, 1], [330, 216, 1.3], [376, 204, 1.2]].map(([x, y, k]) => abete(x, y, k)).join('') + persona(270, 232, .8, C.or) + persona(290, 234, .75, '#3f6b5c'), 'Una cascata tra gli abeti negli Alti Tatra');
    }
  };
};
