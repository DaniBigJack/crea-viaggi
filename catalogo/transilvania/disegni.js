// Cartoline dei giorni della Transilvania, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, rng, birds, stars, C }) => {
  const n = v => v.toFixed(0), TETTO = '#b0503a', TETTO2 = '#96422f';
  const persona = (x, y, k, c, berretto) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4,0 L-3,-15 M5,0 L3,-15" stroke="#26394a" stroke-width="4.6" stroke-linecap="round"/><path d="M-8,-12 Q-9,-33 0,-34 Q10,-33 8,-12Z" fill="${c}"/><circle cy="-40" r="6" fill="#f0c9a4"/>${berretto ? `<path d="M-7,-41 Q0,-53 7,-41Z" fill="${berretto}"/>` : ''}</g>`;
  const abete = (x, y, k, neve) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3" y="-10" width="6" height="12" fill="#4a3426"/><path d="M-20,-8 Q0,-40 20,-8Z M-16,-26 Q0,-58 16,-26Z M-11,-44 Q0,-78 11,-44Z" fill="#2f5549"/>${neve ? `<path d="M-17,-12 Q-8,-24 0,-22 Q-6,-14 -17,-12Z M-13,-30 Q-4,-42 4,-40 Q-4,-32 -13,-30Z M-8,-48 Q0,-70 6,-54 Q0,-52 -8,-48Z" fill="${C.snow}"/>` : ''}</g>`;
  // casa sassone: tetto alto a due spioventi, visto di fronte
  const casa = (x, y, l, h, c, occhi) => {
    let s = `<path d="M${x - 4},${y - h} L${x + l * .16},${y - h - l * .62} H${n(x + l * .84)} L${x + l + 4},${y - h}Z" fill="${TETTO}"/><rect x="${x}" y="${y - h}" width="${l}" height="${h}" fill="${c}"/>`;
    const q = Math.max(1, Math.floor(l / 18));
    for (let r = 0; r < Math.floor((h - 14) / 22) + 1; r++) for (let j = 0; j < q; j++) if (y - h + 9 + r * 22 < y - 20) s += `<rect x="${n(x + (j + .5) * l / q - 4)}" y="${n(y - h + 9 + r * 22)}" width="8" height="11" fill="#4d5d66"/>`;
    if (occhi) s += [.34, .66].map(p => `<path d="M${n(x + l * p - 9)},${n(y - h - l * .24)} q9,-9 18,0 q-9,4 -18,0Z" fill="#3a2a24"/><circle cx="${n(x + l * p)}" cy="${n(y - h - l * .25)}" r="1.8" fill="#ffe2a0"/>`).join('');
    return s + `<path d="M${n(x + l / 2 - 5)},${y} v-13 a5,5 0 0 1 10,0 v13Z" fill="#5a3a2c"/>`;
  };
  const pietre = (y, c, c2) => { const r = rng(y * 11); let s = `<rect x="0" y="${y}" width="400" height="${240 - y}" fill="${c}"/>`; for (let i = 0; i < 44; i++) s += `<ellipse cx="${n(r() * 400)}" cy="${n(y + 5 + r() * (232 - y))}" rx="${n(4 + r() * 6)}" ry="2" fill="${c2}"/>`; return s; };
  const carpazi = (y, neve) => range(y, [[30, 58, 140], [110, 84, 160], [200, 66, 150], [290, 92, 170], [380, 70, 150]], '#7f9aac', neve);
  const nevica = (k, q = 60) => { const r = rng(k); let s = ''; for (let i = 0; i < q; i++) s += `<circle cx="${n(r() * 400)}" cy="${n(r() * 236)}" r="${(.8 + r() * 1.6).toFixed(1)}" fill="#fff" opacity=".85"/>`; return s; };
  // torre con il tetto a punta e quattro torrette
  const torre = (x, y, l, h, p, c, t = TETTO2) => `<rect x="${x - l / 2}" y="${y - h}" width="${l}" height="${h}" fill="${c}"/><path d="M${x - l / 2 - 3},${y - h} L${x},${y - h - p} L${x + l / 2 + 3},${y - h}Z" fill="${t}"/>` + [-1, 1].map(s => `<path d="M${x + s * (l / 2 - 1) - 5},${y - h} L${x + s * (l / 2 - 1)},${y - h - p * .42} L${x + s * (l / 2 - 1) + 5},${y - h}Z" fill="${t}"/>`).join('');
  const orologio = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f7efd8" stroke="#5a3a26" stroke-width="1.6"/><path d="M${x},${y} V${y - r * .7} M${x},${y} H${x + r * .5}" stroke="#26394a" stroke-width="1.6" stroke-linecap="round"/>`;
  return {
    piazza() {
      const s = sky([[0, '#35507f'], [1, '#f2b98c']]);
      return wrap([s.def], s.svg + stars(22, 5, 60) + `<path d="M0,190 V104 Q90,40 200,52 Q320,60 400,112 V190Z" fill="#3f6152"/>` + casa(-6, 192, 58, 52, '#e9c98f') + casa(56, 192, 50, 58, '#d99f86') + casa(292, 192, 54, 56, '#bfd0c4') + casa(350, 192, 56, 50, '#ecd9ae') +
        `<path d="M136,132 L154,98 H246 L264,132Z" fill="${TETTO}"/><rect x="140" y="132" width="120" height="60" fill="#f0e0b8"/>` + torre(200, 132, 30, 58, 34, '#f0e0b8') + orologio(200, 92, 9) + [150, 172, 220, 242].map(x => `<path d="M${x - 6},192 v-22 a6,7 0 0 1 12,0 v22Z" fill="#6b4a36"/><rect x="${x - 4}" y="142" width="8" height="12" fill="#ffd98a"/>`).join('') +
        pietre(190, '#b9a893', '#a29079') + persona(120, 226, .85, C.or, '#2f6a8d') + persona(144, 228, .8, '#3f6b5c', '#e4682b') + persona(286, 222, .74, '#7a4b6a'), 'La piazza del Consiglio di Brașov la sera, sotto il monte Tâmpa');
    },
    chiesa() {
      const s = sky([[0, '#7fa3c0'], [1, '#f0dcc6']]);
      let archi = ''; for (let i = 0; i < 6; i++) archi += `<path d="M${152 + i * 34},190 v-44 a9,14 0 0 1 18,0 v44Z" fill="#2c3338"/><path d="M${161 + i * 34},190 v-52 M${152 + i * 34},160 h18" stroke="#8d8a82" stroke-width="1.4"/><rect x="${174 + i * 34}" y="112" width="7" height="80" fill="#5b5a56"/>`;
      return wrap([s.def], s.svg + birds(320, 44) + casa(-14, 194, 60, 46, '#ecd3a0') + `<path d="M130,116 L152,48 H346 L366,116Z" fill="${TETTO2}"/><rect x="136" y="114" width="226" height="80" fill="#6d6c67"/>` + archi + `<rect x="88" y="66" width="50" height="128" fill="#75736d"/><path d="M84,66 L113,28 L142,66Z" fill="${TETTO2}"/><path d="M113,28 v-12" stroke="#5a3a26" stroke-width="2"/>` + orologio(113, 84, 10) + `<path d="M104,194 v-28 a9,12 0 0 1 18,0 v28Z" fill="#33291f"/>` +
        pietre(192, '#bdb09c', '#a69884') + persona(60, 226, .86, C.or) + persona(300, 226, .82, '#2f6a8d'), 'Una grande chiesa gotica dai muri scuri');
    },
    porta() {
      const s = sky([[0, '#86a9c4'], [1, '#f4e2c8']]);
      return wrap([s.def], s.svg + `<path d="M0,196 V118 Q70,84 150,112 T400,96 V196Z" fill="#4f7459"/>` + abete(30, 190, 1.1) + abete(62, 194, .8) + abete(372, 190, 1.2) + `<path d="M0,196 V150 H400 V196Z" fill="#c4b79f"/><path d="M0,150 H400 V142 H0Z" fill="${TETTO}"/>` + Array.from({ length: 13 }, (_, i) => `<rect x="${14 + i * 30}" y="160" width="4" height="12" fill="#4a4038"/>`).join('') +
        torre(200, 196, 74, 88, 62, '#eadcbc') + `<path d="M182,196 v-30 a18,20 0 0 1 36,0 v30Z" fill="#4a3a30"/><path d="M188,196 v-28 a12,14 0 0 1 24,0 v28Z" fill="#cfd8c4"/><rect x="190" y="122" width="20" height="16" fill="#8c3a2e"/><path d="M194,126 h12 v5 q-6,8 -12,0Z" fill="#f0d27a"/>` + pietre(194, '#c2b59f', '#a99b84') + persona(140, 226, .86, '#2f6a8d', C.or) + persona(258, 224, .8, '#7a4b6a'), 'La porta con le quattro torrette nelle mura');
    },
    schei() {
      const s = sky([[0, '#7ba6cb'], [1, '#f7e4c9']]);
      return wrap([s.def], s.svg + `<path d="M0,240 V108 Q100,56 210,88 T400,70 V240Z" fill="#4c7257"/>` + [[24, 116, .7], [60, 104, .8], [340, 96, .9], [376, 98, .8]].map(a => abete(...a)).join('') + `<path d="M150,168 h100 v-44 h-100Z" fill="#efe4c8"/><path d="M144,124 L160,100 H240 L256,124Z" fill="#5f6b70"/>` + torre(200, 124, 26, 26, 44, '#efe4c8', '#5f6b70') + torre(162, 140, 18, 22, 32, '#efe4c8', '#5f6b70') + torre(238, 140, 18, 22, 32, '#efe4c8', '#5f6b70') + `<path d="M200,54 v-10 M196,48 h8" stroke="#d8a13a" stroke-width="2"/>` +
        `<path d="M0,240 V196 Q200,156 400,196 V240Z" fill="#b8a98f"/>` + casa(14, 204, 64, 34, '#dfa58d') + casa(88, 192, 48, 32, '#cfe0d2') + casa(268, 192, 50, 32, '#eec98c') + casa(326, 204, 64, 34, '#c9d3e2') + `<path d="M170,240 Q196,200 200,172 Q206,200 236,240Z" fill="#d9ccb2"/>` + persona(196, 228, .8, C.or) + persona(214, 226, .72, '#2f6a8d'), 'Le case basse di Șchei salgono verso la chiesa di San Nicola');
    },
    tampa() {
      const s = sky([[0, '#5b8fc2'], [1, '#eaf0ee']]);
      let t = ''; const r = rng(21); for (let i = 0; i < 34; i++) { const x = r() * 380, y = 184 + r() * 46, l = 16 + r() * 14; t += `<path d="M${n(x)},${n(y)} l${n(l / 2)},-${n(l * .5)} l${n(l / 2)},${n(l * .5)}Z" fill="${r() > .5 ? TETTO : TETTO2}"/><rect x="${n(x + 2)}" y="${n(y)}" width="${n(l - 4)}" height="9" fill="#eadab6"/>`; }
      return wrap([s.def], s.svg + carpazi(130, true) + `<path d="M400,240 V20 Q300,44 236,110 T80,186 L0,196 V240Z" fill="#3f6b52"/>` + [[380, 70, 1], [346, 88, .9], [308, 106, .9], [272, 130, .8], [236, 152, .8], [366, 124, 1], [322, 146, .9]].map(a => abete(...a, true)).join('') + t +
        `<rect x="150" y="164" width="44" height="26" fill="#6d6c67"/><path d="M146,166 L156,146 H188 L198,166Z" fill="${TETTO2}"/><rect x="138" y="148" width="14" height="42" fill="#75736d"/><path d="M136,148 l9,-14 l9,14Z" fill="${TETTO2}"/><path d="M96,190 L392,32" stroke="#26394a" stroke-width="2"/><g transform="translate(232 117)"><path d="M0,0 V14" stroke="#26394a" stroke-width="2.4"/><rect x="-17" y="14" width="34" height="25" rx="5" fill="${C.or}"/><rect x="-13" y="18" width="11" height="10" fill="#e6f3f8"/><rect x="2" y="18" width="11" height="10" fill="#e6f3f8"/></g>`, 'La funivia del Tâmpa sopra i tetti rossi di Brașov');
    },
    bran() {
      const s = sky([[0, '#4d6f9c'], [1, '#f0c3a0']]);
      return wrap([s.def], s.svg + sun(330, 60, 12, '#fff3d2', '#ffd694') + carpazi(160, true) + `<path d="M84,240 L112,170 Q130,136 168,130 H252 Q290,142 304,184 L326,240Z" fill="#8b8478"/><path d="M126,176 l20,-20 M180,160 l-10,34 M250,152 l16,40 M286,182 l-12,28" stroke="#6f695f" stroke-width="3"/>` +
        `<rect x="138" y="86" width="126" height="56" fill="#f2e8d2"/><path d="M132,88 L150,62 H252 L270,88Z" fill="${TETTO}"/>` + torre(152, 142, 28, 74, 40, '#f2e8d2') + torre(252, 142, 32, 62, 46, '#f2e8d2') + torre(206, 100, 22, 40, 34, '#e8dcc0') + [148, 170, 188, 206, 224, 248].map((x, i) => `<path d="M${x - 4},${112 + (i % 2) * 6} v-9 a4,4 0 0 1 8,0 v9Z" fill="#4a3a30"/>`).join('') +
        `<path d="M0,240 V206 Q110,188 200,214 T400,200 V240Z" fill="#3f6250"/>` + [[24, 216, 1.2], [58, 220, .9], [92, 222, .8], [330, 216, 1], [366, 214, 1.3]].map(a => abete(...a)).join(''), 'Il castello di Bran sulla sua roccia');
    },
    peles() {
      const s = sky([[0, '#7fa2c4'], [1, '#eef0ee']]);
      return wrap([s.def], s.svg + carpazi(150, true) + [[20, 176, 1.3], [54, 168, 1], [88, 172, .9], [316, 170, 1], [350, 168, 1.1], [384, 178, 1.4]].map(a => abete(...a, true)).join('') + `<path d="M0,240 V178 Q200,158 400,178 V240Z" fill="#eef4f8"/>` +
        `<rect x="126" y="128" width="150" height="56" fill="#efe3c6"/><path d="M126,140 H276 M126,154 H276 M146,128 V184 M172,128 V184 M230,128 V184 M254,128 V184" stroke="#6b4530" stroke-width="2.4"/><path d="M118,130 L142,98 H260 L284,130Z" fill="#6f4a3a"/>` + torre(200, 184, 34, 108, 58, '#efe3c6', '#4c5b60') + torre(136, 184, 24, 70, 46, '#e6d8b8', '#4c5b60') + torre(268, 184, 26, 62, 42, '#e6d8b8', '#4c5b60') + orologio(200, 92, 8) + `<path d="M190,184 v-22 a10,12 0 0 1 20,0 v22Z" fill="#4a3022"/>` + [152, 176, 224, 246].map(x => `<rect x="${x - 4}" y="160" width="8" height="13" fill="#ffd98a"/>`).join('') +
        persona(176, 224, .84, C.or, '#2f6a8d') + persona(200, 226, .78, '#3f6b5c', C.or) + nevica(41), 'Il castello di Peleș nella neve');
    },
    treno() {
      const s = sky([[0, '#6e9dc6'], [1, '#f6e0c6']]);
      const vag = (x, c) => `<g transform="translate(${x} 0)"><rect x="0" y="168" width="104" height="34" rx="5" fill="${c}"/><rect x="0" y="190" width="104" height="5" fill="#f2d36b"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${8 + i * 19}" y="174" width="13" height="11" rx="2" fill="#e6f3f8"/>`).join('')}<circle cx="20" cy="204" r="6" fill="#26394a"/><circle cx="36" cy="204" r="6" fill="#26394a"/><circle cx="70" cy="204" r="6" fill="#26394a"/><circle cx="86" cy="204" r="6" fill="#26394a"/></g>`;
      return wrap([s.def], s.svg + carpazi(158, true) + `<path d="M0,240 V164 Q120,140 240,162 T400,150 V240Z" fill="#6f9068"/>` + [[36, 176, 1], [66, 170, .7], [352, 168, .9], [382, 172, 1.1]].map(a => abete(...a)).join('') + casa(150, 172, 34, 20, '#efe0ba') + casa(192, 170, 30, 18, '#e2b494') +
        `<path d="M0,210 H400" stroke="#5b4a3c" stroke-width="4"/>` + Array.from({ length: 21 }, (_, i) => `<rect x="${i * 20}" y="211" width="9" height="5" fill="#7a5a40"/>`).join('') + `<path d="M0,218 H400 V240 H0Z" fill="#8aa673"/>` + vag(20, '#2f6a8d') + vag(130, '#2f6a8d') + `<path d="M240,202 V172 q0,-6 6,-6 h74 q26,4 34,30 v6Z" fill="#b83f30"/><path d="M318,172 h8 q14,4 18,14 h-26Z" fill="#e6f3f8"/><circle cx="262" cy="204" r="6" fill="#26394a"/><circle cx="282" cy="204" r="6" fill="#26394a"/><circle cx="318" cy="204" r="6" fill="#26394a"/><circle cx="336" cy="204" r="6" fill="#26394a"/>`, 'Il treno davanti ai Carpazi');
    },
    sibiu() {
      const s = sky([[0, '#6f9cc6'], [1, '#f8e2c4']]);
      return wrap([s.def], s.svg + birds(60, 40) + torre(300, 150, 26, 74, 62, '#e8d9b4', '#4f6b62') + casa(-12, 194, 98, 58, '#efd08f', true) + casa(92, 194, 92, 64, '#dba38b', true) + casa(190, 194, 88, 56, '#c5d6c8', true) + casa(284, 194, 122, 60, '#ecdcb4', true) + pietre(192, '#c6b89f', '#ad9e85') + `<ellipse cx="206" cy="214" rx="34" ry="7" fill="#8fb3c8"/><path d="M200,212 q6,-26 12,0" fill="none" stroke="#dff0f8" stroke-width="2.4"/>` + persona(110, 226, .86, C.or) + persona(134, 228, .8, '#3f6b5c') + persona(290, 226, .8, '#7a4b6a'), 'Le case di Sibiu con gli occhi sul tetto');
    },
    ponte() {
      const s = sky([[0, '#3d5a8a'], [1, '#f3bd95']]);
      return wrap([s.def], s.svg + stars(20, 13, 60) + casa(-8, 150, 84, 56, '#e8c88e', true) + casa(324, 150, 84, 56, '#d8a088', true) + torre(214, 140, 26, 66, 40, '#e8d9b4', '#4f6b62') + `<path d="M0,150 H86 V240 H0Z M314,150 H400 V240 H314Z" fill="#a4937c"/><path d="M86,240 V150 H314 V240Z" fill="#c9b594" opacity=".55"/><path d="M130,240 Q180,196 200,168 Q222,196 270,240Z" fill="#8d7c66"/>` +
        `<path d="M80,154 Q200,132 320,154 V146 Q200,122 80,146Z" fill="#2f4148"/><path d="M86,186 Q200,122 314,186" fill="none" stroke="#2f4148" stroke-width="5"/>` + Array.from({ length: 13 }, (_, i) => { const x = 92 + i * 18, a = Math.pow((x - 200) / 120, 2); return `<path d="M${x},${n(134 + a * 14)} v-18" stroke="#2f4148" stroke-width="2"/><circle cx="${x}" cy="${n(122 + a * 14)}" r="4" fill="none" stroke="#2f4148" stroke-width="1.4"/>`; }).join('') + `<path d="M84,130 Q200,102 316,130" fill="none" stroke="#2f4148" stroke-width="3"/>` + [100, 300].map(x => `<path d="M${x},132 v-32" stroke="#26394a" stroke-width="2.6"/><circle cx="${x}" cy="96" r="5.5" fill="#ffe2a0"/><circle cx="${x}" cy="96" r="13" fill="#ffe2a0" opacity=".25"/>`).join('') +
        persona(186, 126, .7, C.or) + persona(206, 126, .66, '#2f6a8d') + persona(200, 234, .8, '#7a4b6a'), 'Il Ponte delle Bugie sopra la strada che scende');
    },
    astra() {
      const s = sky([[0, '#74a4cd'], [1, '#f6e8cc']]), w = water(196, '#5f93a8', '#2f6a8d', 23);
      const mulino = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16,0 L-12,-22 H12 L16,0Z" fill="#6b4a32"/><rect x="-20" y="-66" width="40" height="46" fill="#9a6d42"/><path d="M-20,-54 H20 M-20,-42 H20 M-20,-30 H20" stroke="#6b4a32" stroke-width="1.6"/><path d="M-26,-64 L0,-90 L26,-64Z" fill="#5a3a26"/><g transform="translate(0 -56) rotate(20)">${[0, 60, 120, 180, 240, 300].map(a => `<path d="M0,0 V-44 L10,-40 V-12Z" fill="#f3ead2" stroke="#6b4a32" stroke-width="1.6" transform="rotate(${a})"/>`).join('')}<circle r="4" fill="#4a3022"/></g></g>`;
      return wrap([s.def, w.def], s.svg + birds(300, 40) + `<path d="M0,200 V120 Q90,96 190,116 T400,104 V200Z" fill="#4f7a5a"/>` + [[18, 150, 1], [380, 148, 1.1], [210, 136, .8], [238, 140, .7]].map(a => abete(...a)).join('') + `<path d="M0,200 V160 Q200,140 400,162 V200Z" fill="#86a66a"/>` + mulino(90, 184, 1.12) + mulino(168, 176, .8) + `<rect x="270" y="146" width="66" height="34" fill="#8a5a34"/><path d="M260,148 L282,116 H324 L346,148Z" fill="#4a3022"/><rect x="294" y="84" width="18" height="34" fill="#8a5a34"/><path d="M290,86 L303,48 L316,86Z" fill="#4a3022"/><path d="M303,48 v-9 M299,43 h8" stroke="#4a3022" stroke-width="2"/><rect x="297" y="158" width="12" height="22" fill="#4a3022"/>` + w.svg + persona(226, 192, .72, C.or) + persona(244, 193, .68, '#2f6a8d'), 'I mulini a vento e la chiesa di legno in riva al lago');
    },
    cittadella() {
      const s = sky([[0, '#5f8dbd'], [1, '#f7d8b4']]);
      return wrap([s.def], s.svg + sun(64, 56, 12, '#fff3d2', '#ffd694') + `<path d="M0,240 V170 Q80,132 200,126 T400,166 V240Z" fill="#5c8260"/><path d="M52,158 Q200,120 352,158 V172 Q200,136 52,172Z" fill="#b9ac95"/>` + casa(66, 152, 44, 28, '#dfa07f') + casa(116, 144, 40, 28, '#e9c77d') + casa(246, 144, 42, 30, '#a9c4b2') + casa(294, 152, 46, 28, '#d9b5c2') +
        torre(200, 146, 40, 74, 54, '#efe2c2', '#7a5a86') + `<path d="M178,74 L200,18 L222,74Z" fill="${TETTO}"/><path d="M184,60 h32 M189,46 h22" stroke="#4f7a5a" stroke-width="4"/>` + orologio(200, 88, 10) + `<rect x="192" y="102" width="16" height="10" fill="#4a3a30"/>` + [195, 200, 205].map((x, i) => `<path d="M${x},111 v-6" stroke="${['#e4682b', '#f2d36b', '#8fb3c8'][i]}" stroke-width="3"/>`).join('') + `<path d="M190,146 v-16 a10,10 0 0 1 20,0 v16Z" fill="#4a3a30"/>` +
        `<path d="M160,240 Q230,206 192,176 Q186,160 200,146 L208,146 Q202,162 214,178 Q256,210 226,240Z" fill="#d8c9ab"/>` + [[24, 206, 1.1], [60, 218, .9], [340, 212, 1], [378, 204, 1.2]].map(a => abete(...a)).join('') + persona(196, 226, .82, C.or) + persona(216, 224, .76, '#2f6a8d'), 'La Torre dell\'Orologio sopra la cittadella di Sighișoara');
    },
    scala() {
      const s = sky([[0, '#8fb0c6'], [1, '#eef0ea']]);
      let g = ''; for (let i = 0; i < 9; i++) g += `<path d="M${90 + i * 25},${216 - i * 13} v-44" stroke="#5a3a26" stroke-width="5"/>`;
      let p = ''; for (let i = 0; i < 18; i++) p += `<path d="M${84 + i * 12.5},${222 - i * 6.5} h13 v-7" stroke="#8a6a4a" stroke-width="3" fill="none"/>`;
      return wrap([s.def], s.svg + `<path d="M0,240 V210 Q160,190 270,116 Q330,84 400,82 V240Z" fill="#e6eef3"/>` + [[30, 214, 1.2], [62, 206, .9], [236, 126, .7], [380, 98, .9]].map(a => abete(...a, true)).join('') + `<rect x="306" y="50" width="62" height="44" fill="#d8cbb0"/><path d="M300,52 L316,26 H358 L374,52Z" fill="${TETTO2}"/>` + torre(304, 94, 18, 50, 24, '#d8cbb0') + [324, 340, 356].map(x => `<path d="M${x - 3},84 v-16 a3,5 0 0 1 6,0 v16Z" fill="#4a4a4a"/>`).join('') +
        p + `<path d="M84,226 L306,110 V84 L84,200Z" fill="#7b5232" opacity=".35"/>` + g + `<path d="M66,176 L300,54 L318,66 L88,186Z" fill="#6b4530"/><path d="M66,176 L300,54 L304,48 L74,168Z" fill="${C.snow}"/>` + persona(120, 212, .72, C.or, '#2f6a8d') + persona(160, 192, .66, '#3f6b5c', C.or) + persona(212, 166, .6, '#7a4b6a', '#f2d36b') + nevica(63), 'La scala coperta degli scolari, con la neve');
    },
    palazzo() {
      const s = sky([[0, '#6f9cc4'], [1, '#f3e3cb']]);
      const ala = (x, y, l, h, q) => { let g = `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="#ede4cf"/><path d="M${x - 2},${y} h${l + 4} v-4 h${-l - 4}Z" fill="#cdbf9f"/>`; for (let r = 0; r < Math.floor(h / 16); r++) for (let j = 0; j < q; j++) g += `<path d="M${n(x + (j + .5) * l / q - 2.5)},${y + 13 + r * 16} v-6 a2.5,3 0 0 1 5,0 v6Z" fill="#6d7f8c"/>`; return g; };
      const colonne = [...Array(9)].map((_, i) => `<rect x="${163 + i * 9}" y="142" width="3" height="28" fill="#cdbf9f"/>`).join('');
      const siepe = [...Array(11)].map((_, i) => `<ellipse cx="${20 + i * 36}" cy="186" rx="19" ry="9" fill="${i % 2 ? '#4f7a5a' : '#5f8a62'}"/>`).join('');
      return wrap([s.def], s.svg + birds(320, 40) + ala(20, 122, 360, 48, 34) + ala(84, 96, 232, 40, 22) + ala(142, 62, 116, 60, 11) + `<rect x="158" y="136" width="84" height="34" fill="#b9ab8c"/>` + colonne + `<path d="M200,58 v-22" stroke="#5a3a26" stroke-width="2"/><path d="M200,36 h6 v11 h-6Z" fill="#2f5a9a"/><path d="M206,36 h6 v11 h-6Z" fill="#f2d36b"/><path d="M212,36 h6 v11 h-6Z" fill="#c8452e"/><rect x="0" y="170" width="400" height="70" fill="#86a66a"/><path d="M150,240 L186,170 H214 L250,240Z" fill="#d8cdb6"/>` + siepe + `<path d="M150,240 L176,190 H224 L250,240Z" fill="#d8cdb6"/>` + persona(188, 228, .78, C.or, '#2f6a8d') + persona(212, 230, .74, '#3f6b5c'), 'Il palazzo del Parlamento di Bucarest, in fondo al viale');
    },
    giardino() {
      const s = sky([[0, '#8fc0d8'], [1, '#f6ead0']]), w = water(150, '#7fb0b8', '#4f8a98', 66);
      const albero = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3,0 V-34 h6 V0Z" fill="#6b4a36"/><circle cx="-12" cy="-42" r="17" fill="${c}"/><circle cx="13" cy="-44" r="18" fill="${c}"/><circle cy="-60" r="19" fill="${c}"/></g>`;
      return wrap([s.def, w.def], s.svg + birds(290, 42) + `<path d="M0,160 V116 Q100,96 210,112 T400,104 V160Z" fill="#6f9a66"/>` + [[26, 148, 1.15, '#4f7a5a'], [82, 142, .9, '#d8a044'], [136, 140, .75, '#5f8a62'], [272, 140, .8, '#c8783a'], [328, 144, 1, '#4f7a5a'], [384, 150, 1.2, '#d8a044']].map(a => albero(...a)).join('') + w.svg +
        `<path d="M0,214 Q200,198 400,214 V240 H0Z" fill="#d8c9ab"/><g transform="translate(214 186)"><path d="M-34,-6 H34 Q28,10 0,10 T-34,-6Z" fill="#b0503a"/><path d="M-22,2 L-46,12 M22,2 L46,12" stroke="#6b4a36" stroke-width="2.4" stroke-linecap="round"/></g>` + persona(204, 184, .62, C.or) + persona(226, 184, .62, '#2f6a8d') + `<path d="M56,222 h50 M56,214 h50 M60,222 v10 M102,222 v10 M60,214 v8 M102,214 v8" stroke="#33473f" stroke-width="3" stroke-linecap="round"/>` + persona(80, 224, .74, '#7a4b6a', '#f2d36b'), 'Una barca sul lago del giardino di Cișmigiu, in autunno');
    }
  };
};
