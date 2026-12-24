// Cartoline dei giorni dell'Isola del Sud, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, grad, rng, birds, stars, C }) => {
  const conifera = (x, y, k, c) => `<path d="M${x},${y - 34 * k} L${x + 9 * k},${y} L${x - 9 * k},${y}Z" fill="${c}"/><rect x="${x - 1.2 * k}" y="${y}" width="${2.4 * k}" height="${5 * k}" fill="#4a3626"/>`;
  const fronda = (x, y, g, k, c) => { let o = `<path d="M0,0 Q34,-20 74,-6" stroke="${c}" stroke-width="3" fill="none"/>`; for (let i = 1; i < 10; i++) { const px = i * 7.6, py = -Math.sin(i / 10 * 2.2) * 15 + i * .35, l = 17 - i * 1.3; o += `<path d="M${px.toFixed(1)},${py.toFixed(1)} l${(l * .45).toFixed(1)},${l.toFixed(1)} M${px.toFixed(1)},${py.toFixed(1)} l${(l * .7).toFixed(1)},${(-l * .8).toFixed(1)}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`; } return `<g transform="translate(${x} ${y}) rotate(${g}) scale(${k})">${o}</g>`; };
  const felce = (x, y, k, c) => `<path d="M${x - 3 * k},${y} L${x - 2 * k},${y - 62 * k} L${x + 2 * k},${y - 62 * k} L${x + 4 * k},${y}Z" fill="#4b3a2c"/>` + [-168, -205, -140, -30, 8, -62, -110].map(g => fronda(x, y - 62 * k, g, k * .8, c)).join('');
  const masso = (x, y, r) => `<ellipse cx="${x}" cy="${y + r * .72}" rx="${r * 1.15}" ry="${r * .2}" fill="#2f4a52" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="#7d7468"/><path d="M${x - r},${y} A${r},${r} 0 0 1 ${x + r * .5},${y - r * .86} A${r * 1.25},${r * 1.25} 0 0 0 ${x - r},${y}Z" fill="#a89e8d"/><path d="M${x - r * .5},${y - r * .5} L${x - r * .1},${y - r * .1} L${x - r * .3},${y + r * .5} M${x - r * .1},${y - r * .1} L${x + r * .55},${y - r * .2} L${x + r * .7},${y + r * .35} M${x + r * .1},${y - r * .15} L${x + r * .25},${y - r * .75}" stroke="#574f46" stroke-width="1.6" fill="none"/>`;
  const pinguino = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-8,0 Q-12,-18 -7,-27 Q0,-36 7,-27 Q12,-18 8,0Z" fill="#3d6486"/><path d="M-5,0 Q-8,-14 -3,-21 Q3,-23 5,-17 Q8,-9 5,0Z" fill="#f7f7f2"/><path d="M-9,-20 L-14,-7 L-9,-9Z M9,-20 L14,-7 L9,-9Z" fill="#2f5070"/><path d="M3,-27 L11,-25 L3,-23Z" fill="#22303a"/><circle cx="2" cy="-28" r="1.3" fill="#fff"/><path d="M-6,1 h5 M1,1 h5" stroke="#e8b7a0" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const pecora = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-7,0 v8 M-3,0 v8 M4,0 v8 M8,0 v8" stroke="#3a3530" stroke-width="2"/><path d="M-12,-3 q-3,-7 4,-8 q3,-6 9,-3 q7,-3 9,4 q5,4 0,8 q-4,5 -10,3 q-8,3 -12,-4Z" fill="#f6f1e6"/><ellipse cx="13" cy="-8" rx="4" ry="5" fill="#3a3530"/></g>`;
  return {
    fiordo() {
      const s = sky([[0, '#6f8fa3'], [.7, '#c3d3da'], [1, '#e9efef']]), w = water(170, '#35606f', '#12303c', 41);
      return wrap([s.def, w.def], s.svg + range(172, [[330, 90, 260], [30, 100, 240]], '#7f9aa6', 60) +
        `<path d="M96,172 Q140,120 168,64 Q182,30 192,24 Q204,34 214,66 Q236,120 286,172Z" fill="#35505a"/><path d="M168,64 Q182,30 192,24 Q204,34 214,66 L204,58 L196,74 L186,56 L178,72Z" fill="${C.snow}" opacity=".9"/>` +
        `<path d="M0,20 L40,44 L74,110 L92,172 L0,172Z" fill="#2b433f"/><path d="M400,6 L350,40 L318,112 L300,172 L400,172Z" fill="#243a37"/>` +
        `<path d="M44,60 L46,170 M352,58 L349,170 M372,40 L372,170" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".9"/>` + w.svg +
        `<path d="M96,172 Q160,190 192,226 Q230,190 286,172Z" fill="#1d3a44" opacity=".45"/>` +
        `<g transform="translate(170 196)"><path d="M0,0 L56,0 L48,11 L8,11Z" fill="#fff"/><rect x="12" y="-10" width="30" height="10" fill="#e8eef0"/><path d="M15,-7 h24" stroke="${C.deep}" stroke-width="4" stroke-dasharray="4 3"/></g>`, 'Battello nel fiordo di Milford, tra cascate e montagne ripide');
    },
    ponte() {
      const s = sky([[0, '#5d9cc4'], [1, '#eaf3f6']]), w = water(196, '#a9bfc4', '#7f9aa2', 43);
      return wrap([s.def, w.def], s.svg + range(150, [[70, 80, 220], [340, 84, 230]], '#7f9db0', 50) +
        `<path d="M70,152 L150,62 L182,20 L204,34 L222,24 L262,84 L330,152Z" fill="#54707f"/><path d="M150,62 L182,20 L204,34 L222,24 L262,84 L240,76 L226,96 L208,66 L190,98 L172,72 L160,86Z" fill="${C.snow}"/>` +
        `<path d="M0,150 Q100,138 200,150 T400,146 L400,200 L0,200Z" fill="#8c9a63"/>` + w.svg +
        `<path d="M46,196 V128 M354,196 V128" stroke="#5a4332" stroke-width="7"/><path d="M0,148 L46,130 Q200,206 354,130 L400,148" stroke="#3c4a50" stroke-width="2.6" fill="none"/><path d="M0,184 L46,178 Q200,206 354,178 L400,184" stroke="#6d5038" stroke-width="6" fill="none"/>` +
        Array.from({ length: 19 }, (_, i) => { const x = 62 + i * 15.5, t = (x - 46) / 308, u = 4 * t * (1 - t); return `<path d="M${x},${(130 + 38 * u).toFixed(1)} V${(178 + 14 * u).toFixed(1)}" stroke="#3c4a50" stroke-width="1.2"/>`; }).join('') +
        `<g transform="translate(196 172)"><circle cx="0" cy="-10" r="4" fill="#e0b08c"/><path d="M-5,18 L-4,-5 L4,-5 L5,18Z" fill="${C.or}"/></g>`, 'Ponte sospeso nella valle Hooker, sotto una grande montagna innevata');
    },
    stellesud() {
      const s = sky([[0, '#0b1430'], [.6, '#1f3560'], [1, '#4a6a8e']]), w = water(182, '#2a5674', '#0f2a40', 47);
      return wrap([s.def, w.def], s.svg + `<path d="M40,0 Q130,70 210,78 Q300,92 400,170 L400,120 Q310,50 226,44 Q160,34 120,0Z" fill="#cfd8f5" opacity=".14"/>` + stars(130, 53, 150) +
        `<g fill="#fff"><circle cx="300" cy="28" r="2.6"/><circle cx="296" cy="66" r="2.8"/><circle cx="282" cy="46" r="2.4"/><circle cx="312" cy="44" r="2.2"/></g>` +
        range(184, [[60, 44, 220], [220, 56, 260], [370, 48, 220]], '#24405a', 40) + w.svg +
        `<path d="M0,206 Q120,184 260,196 T400,190 L400,240 L0,240Z" fill="#33402f"/>` +
        `<path d="M118,200 L118,168 L128,154 L138,168 L170,168 L170,200Z" fill="#8a8275"/><path d="M114,170 L128,150 L142,170Z M136,168 L144,156 L168,156 L174,168Z" fill="#4c4a4c"/><rect x="124" y="178" width="8" height="12" rx="4" fill="#ffd98a"/><rect x="146" y="176" width="16" height="12" fill="#ffd98a"/><path d="M128,150 V140 M124,144 h8" stroke="#d8d2c4" stroke-width="1.8"/>` +
        Array.from({ length: 16 }, (_, i) => `<path d="M${196 + i * 13},${222 + (i * 7) % 12} v-14" stroke="${['#8d6bb5', '#c77fae', '#6f7fc4'][i % 3]}" stroke-width="5" stroke-linecap="round"/>`).join(''), 'Chiesetta di pietra sul lago Tekapo, sotto la Croce del Sud');
    },
    massi() {
      const s = sky([[0, '#8db7cf'], [.7, '#f6dcc0'], [1, '#f6c79c']]), w = water(132, '#7fa9b5', '#c9b79c', 59);
      return wrap([s.def, w.def], s.svg + sun(310, 118, 14, '#fff0cf', '#ffd9a0') + `<path d="M0,132 L0,96 Q50,92 90,118 L112,132Z" fill="#7a7a5c"/>` + w.svg +
        `<path d="M0,190 Q120,170 240,182 T400,172 L400,240 L0,240Z" fill="#d9c09a"/><path d="M0,190 Q120,170 240,182 T400,172" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>` +
        masso(300, 172, 16) + masso(238, 178, 22) + masso(150, 186, 34) + masso(66, 194, 24) + masso(344, 196, 28) + birds(196, 60), 'Grandi massi rotondi sulla spiaggia');
    },
    specchio() {
      const s = sky([[0, '#5d8fbd'], [.55, '#cfe3ee'], [1, '#f4e3cf']]), g = grad([[0, '#a9c6d6'], [1, '#35586c']]);
      const monti = range(120, [[60, 50, 190], [330, 56, 210]], '#7f9db0', 40) + range(120, [[164, 92, 170], [250, 78, 160]], '#4f7089', 40);
      const bosco = Array.from({ length: 21 }, (_, i) => conifera(i * 20, 124, .62 + (i * 7 % 5) * .1, i % 2 ? '#2c5140' : '#24443a')).join('');
      return wrap([s.def, g.def], s.svg + monti + bosco + `<rect x="0" y="122" width="400" height="118" fill="url(#${g.id})"/><g transform="matrix(1 0 0 -.9 0 232)" opacity=".5">${monti}${bosco}</g>` +
        `<path d="M40,150 h60 M250,162 h80 M130,186 h50 M300,206 h44 M60,214 h38" stroke="#fff" stroke-width="1.8" opacity=".5"/><path d="M0,240 L0,212 Q50,206 84,226 L100,240Z" fill="#3f5a38"/>` + [8, 20, 34, 50, 66].map((x, i) => `<path d="M${x},226 q${i - 2},-20 ${i * 2 - 5},-34" stroke="#6f8a4c" stroke-width="3" fill="none"/>`).join('') + birds(286, 34), 'Lago scuro che riflette le montagne innevate');
    },
    castello() {
      const s = sky([[0, '#86b4d2'], [1, '#eef1e4']]);
      const sasso = (x, y, w, h) => `<path d="M${x},${y} Q${x - w * .06},${y - h * .7} ${x + w * .2},${y - h * .94} Q${x + w * .5},${y - h * 1.1} ${x + w * .78},${y - h * .86} Q${x + w * 1.08},${y - h * .5} ${x + w},${y}Z" fill="#b3aea2"/><path d="M${x + w * .2},${y - h * .94} Q${x + w * .5},${y - h * 1.1} ${x + w * .78},${y - h * .86} Q${x + w * .56},${y - h * .72} ${x + w * .5},${y} L${x},${y} Q${x - w * .06},${y - h * .7} ${x + w * .2},${y - h * .94}Z" fill="#cdc8bb"/><path d="M${x + w * .08},${y - h * .5} Q${x + w * .4},${y - h * .42} ${x + w * .9},${y - h * .52} M${x + w * .06},${y - h * .26} Q${x + w * .5},${y - h * .18} ${x + w * .96},${y - h * .28}" stroke="#8d887c" stroke-width="2" fill="none"/>`;
      return wrap([s.def], s.svg + range(132, [[70, 74, 220], [330, 82, 230]], '#8fa9b8', 60) + `<path d="M0,132 Q110,86 220,118 T400,112 L400,240 L0,240Z" fill="#a5a868"/>` +
        sasso(96, 134, 40, 34) + sasso(140, 130, 56, 60) + sasso(200, 128, 44, 44) + sasso(250, 130, 60, 54) + `<path d="M0,172 Q130,138 260,164 T400,156 L400,240 L0,240Z" fill="#8f9a55"/>` +
        sasso(22, 196, 74, 66) + sasso(286, 194, 92, 84) + `<path d="M196,240 Q214,206 188,184 Q170,168 196,150" stroke="#e2d3ab" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(212 196)"><path d="M0,0 v-26 h6 v26Z" fill="#7a3f2a"/><circle cx="3" cy="-30" r="5" fill="#7a3f2a"/></g>` + birds(186, 44), 'Grandi rocce di calcare grigio tra i prati di montagna');
    },
    felci() {
      const s = sky([[0, '#cfe0d2'], [1, '#eef3e2']]), g = grad([[0, '#8fdcdc'], [1, '#3aa6b4']]);
      return wrap([s.def, g.def], s.svg + `<path d="M0,40 Q90,20 160,60 L176,150 L0,170Z" fill="#5d8a5c"/><path d="M400,30 Q320,16 246,58 L228,150 L400,170Z" fill="#4f7c53"/>` +
        `<path d="M168,60 Q200,90 206,60 L246,58 L230,150 L300,240 L90,240 L176,150Z" fill="url(#${g.id})"/><path d="M0,150 Q90,140 176,150 L120,206 L90,240 L0,240Z" fill="#e8e6dc"/><path d="M400,150 Q310,140 230,150 L270,200 L300,240 L400,240Z" fill="#dcd9cc"/>` +
        `<path d="M176,160 Q200,166 228,160 M160,186 Q204,196 252,184 M134,214 Q200,228 276,212" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>` +
        `<path d="M40,104 Q200,150 360,100 M40,118 Q200,164 360,114" stroke="#5a4332" stroke-width="2.6" fill="none"/>` + felce(64, 214, 1.15, '#2f6b41') + felce(346, 210, 1, '#37764a') + felce(20, 238, .8, '#24573a'), 'Fiume turchese in una gola, tra le felci giganti');
    },
    spiaggiaoro() {
      const s = sky([[0, '#4f9fd0'], [1, '#e8f4f6']]), w = water(112, '#2f9fb0', '#8fdccf', 61);
      return wrap([s.def, w.def], s.svg + range(114, [[60, 34, 220], [180, 24, 200]], '#5f8f86') + w.svg +
        `<path d="M400,60 Q330,64 286,112 Q262,140 210,150 L400,176Z" fill="#3e7a4e"/><path d="M400,168 Q300,140 214,150 Q120,160 60,240 L400,240Z" fill="#f0c97d"/><path d="M214,150 Q120,160 60,240" stroke="#fff" stroke-width="4" fill="none" opacity=".75"/>` +
        [[330, 98, 1], [356, 92, 1.2], [300, 122, .8], [384, 100, 1.1]].map(([x, y, k]) => conifera(x, y, k, '#2c5f3c')).join('') + felce(372, 214, .85, '#2f6b41') +
        `<g transform="translate(96 150)"><path d="M0,0 L54,0 L46,10 L8,10Z" fill="#fff"/><path d="M10,-8 h28 v8 h-28Z" fill="#dfeaec"/></g><path d="M250,196 q3,-3 6,0 M268,208 q3,-3 6,0 M240,214 q3,-3 6,0" stroke="#c49a55" stroke-width="2" fill="none"/>`, 'Spiaggia dorata e mare verde nel parco Abel Tasman');
    },
    albatro() {
      const s = sky([[0, '#7fb0cd'], [1, '#eef4f3']]), w = water(158, '#3a728c', '#1b4358', 67);
      return wrap([s.def, w.def], s.svg + w.svg + `<path d="M400,96 Q340,92 306,120 L290,160 L268,176 L400,190Z" fill="#6d8a58"/><path d="M306,120 L290,160 L268,176 L330,182 L322,130Z" fill="#6b5b4a"/><path d="M352,96 L354,64 L366,64 L368,96Z" fill="#f7f5ef"/><path d="M351,64 h18 l-4,-8 h-10Z" fill="#c8402e"/>` +
        `<g transform="translate(150 96) rotate(-8)"><path d="M-6,4 Q-60,-34 -132,-10 Q-70,-14 -10,14Z M10,2 Q64,-42 140,-24 Q76,-18 14,14Z" fill="#26323a"/><path d="M-6,4 Q-34,-16 -62,-19 Q-34,-6 -8,12Z M10,2 Q36,-18 64,-26 Q38,-6 14,12Z" fill="#f4f4ef"/><path d="M-24,12 Q0,-6 34,4 Q42,6 40,10 Q20,20 -10,16 L-34,20Z" fill="#fff"/><path d="M39,5 L56,9 L52,13 L38,11Z" fill="#e9b7a4"/><circle cx="35" cy="6" r="1.5" fill="#26323a"/></g>` + birds(60, 150), 'Albatro in volo davanti al faro di Taiaroa Head');
    },
    pinguini() {
      const s = sky([[0, '#26375c'], [.6, '#a86b7c'], [1, '#f0b88a']]), w = water(128, '#4d6f8c', '#23405a', 71);
      return wrap([s.def, w.def], s.svg + stars(24, 73, 50) + w.svg + `<path d="M0,178 Q110,160 220,176 T400,168 L400,240 L0,240Z" fill="#8c7f70"/><path d="M0,178 Q110,160 220,176 T400,168" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>` +
        `<path d="M290,140 h110 v40 h-110Z" fill="#efe6d2"/><path d="M286,140 h114 v-8 h-108Z" fill="#d9cdb2"/>` + [302, 326, 350, 374].map(x => `<path d="M${x},176 v-18 a7,7 0 0 1 14,0 v18Z" fill="#ffd98a"/>`).join('') +
        pinguino(80, 204, 1.05) + pinguino(118, 212, 1.2) + pinguino(158, 204, 1) + pinguino(196, 216, 1.25) + pinguino(236, 206, 1), 'Pinguini blu che tornano a riva al tramonto');
    },
    giardino() {
      const s = sky([[0, '#8cc0dc'], [1, '#f1f5ea']]), w = water(176, '#7aa7a0', '#476f6c', 79);
      return wrap([s.def, w.def], s.svg + `<path d="M250,150 V96 L262,78 L274,96 V104 H330 V92 L340,74 L350,92 V150Z" fill="#a9a198"/><path d="M270,104 L300,82 L330,104Z" fill="#6d6a6c"/>` + [284, 300, 316].map(x => `<path d="M${x - 4},140 v-20 l4,-7 l4,7 v20Z" fill="#5a6f7c"/>`).join('') +
        `<path d="M0,152 Q200,136 400,150 L400,180 L0,180Z" fill="#7fae62"/>` + [[50, 118, 40], [130, 126, 30], [380, 122, 34]].map(([x, y, r]) => `<rect x="${x - 3}" y="${y}" width="6" height="44" fill="#5a4332"/><circle cx="${x}" cy="${y - 8}" r="${r}" fill="#4f8650"/><circle cx="${x - r * .4}" cy="${y - 18}" r="${r * .6}" fill="#63995a"/>`).join('') +
        [180, 196, 212, 228].map((x, i) => `<circle cx="${x}" cy="${158 - i % 2 * 5}" r="6" fill="${['#d9546a', '#f2c14e', '#e98aa6', '#fff'][i]}"/>`).join('') + w.svg +
        `<g transform="translate(150 200)"><path d="M0,0 L96,0 Q90,12 78,12 L16,12 Q6,12 0,0Z" fill="#3f6b5c"/><circle cx="34" cy="-8" r="5" fill="#e0b08c"/><path d="M27,0 q0,-6 7,-6 q7,0 7,6Z" fill="${C.or}"/><circle cx="54" cy="-8" r="5" fill="#e0b08c"/><path d="M47,0 q0,-6 7,-6 q7,0 7,6Z" fill="#f2c14e"/><path d="M80,0 L82,-22 L88,-22 L88,0Z" fill="#fff"/><circle cx="85" cy="-27" r="5" fill="#e0b08c"/><path d="M80,-32 h10" stroke="#caa86a" stroke-width="3"/><path d="M92,-44 L78,34" stroke="#6d5038" stroke-width="2.4"/></g>`, 'Barca lungo il fiume Avon, tra il giardino botanico e un edificio gotico');
    },
    orovia() {
      const s = sky([[0, '#7db2d0'], [1, '#f6e6c8']]);
      const casa = (x, l, h, c, t) => `<rect x="${x}" y="${178 - h}" width="${l}" height="${h}" fill="${c}"/><path d="M${x - 4},${178 - h} L${x + l / 2},${178 - h - 20} L${x + l + 4},${178 - h}Z" fill="${t}"/><rect x="${x + l / 2 - 6}" y="152" width="12" height="26" fill="#5a3a26"/><path d="M${x + 7},156 h10 v12 h-10Z M${x + l - 17},156 h10 v12 h-10Z" fill="#dff0f4"/><path d="M${x - 6},146 h${l + 12}" stroke="#f4efe6" stroke-width="5"/>`;
      return wrap([s.def], s.svg + range(150, [[90, 84, 280], [300, 96, 300]], '#8a8a5e', 80) + [[16, 150, 28], [386, 144, 34], [206, 140, 26]].map(([x, y, r], i) => `<rect x="${x - 3}" y="${y}" width="6" height="34" fill="#5a4332"/><circle cx="${x}" cy="${y - 6}" r="${r}" fill="${['#e9a93c', '#d9762f', '#f0c14e'][i]}"/>`).join('') +
        casa(40, 64, 46, '#c98a5a', '#7a3f2c') + casa(116, 56, 40, '#e8dcc0', '#5f6f6a') + casa(236, 60, 48, '#9fb3a6', '#6d4a36') + casa(308, 56, 42, '#d9b070', '#4f5f6c') + `<path d="M0,178 h400 v62 h-400Z" fill="#c9b38c"/><path d="M0,184 h400" stroke="#e8d9b8" stroke-width="4"/>` +
        `<g transform="translate(200 214)"><ellipse rx="26" ry="8" fill="#6d6a66"/><ellipse cy="-2" rx="20" ry="5" fill="#8fb7bf"/><circle cx="-6" cy="-1" r="2" fill="#ffd24a"/><circle cx="5" cy="-2" r="2.4" fill="#ffd24a"/><circle cx="1" cy="1" r="1.6" fill="#ffd24a"/></g>`, 'La via di Arrowtown in autunno, con la padella dei cercatori d\'oro');
    },
    vapore() {
      const s = sky([[0, '#6aa3c8'], [1, '#eef3ee']]), w = water(166, '#2f6d94', '#14405c', 83);
      return wrap([s.def, w.def], s.svg + range(168, [[70, 96, 220], [190, 110, 200], [320, 100, 260]], '#6d7f86', 60) + w.svg +
        `<path d="M196,92 Q176,72 190,56 Q168,40 140,48 Q120,30 96,42 Q120,50 130,64 Q156,64 170,86 Q180,100 196,100Z" fill="#5b6066" opacity=".55"/>` +
        `<path d="M92,176 L318,176 Q312,198 290,202 L112,202 Q96,196 92,176Z" fill="#fbfaf5"/><path d="M94,184 H316" stroke="#c8402e" stroke-width="3"/><path d="M122,158 h164 v18 h-164Z" fill="#f2efe6"/><path d="M140,142 h120 v16 h-120Z" fill="#fbfaf5"/><path d="M128,166 h152 M146,150 h108" stroke="#3a5a6c" stroke-width="6" stroke-dasharray="8 6"/><path d="M194,96 h16 l2,46 h-20Z" fill="#c8402e"/><path d="M193,96 h18" stroke="#26323a" stroke-width="6"/><path d="M108,176 V120 M300,176 V120" stroke="#6d5038" stroke-width="3"/>` +
        `<path d="M80,206 Q200,216 330,206" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>`, 'Il vecchio vapore sul lago di Queenstown');
    },
    pecore() {
      const s = sky([[0, '#8cbfe0'], [1, '#f4f6ea']]);
      return wrap([s.def], s.svg + range(120, [[70, 44, 220], [230, 54, 260], [370, 40, 200]], '#8fa9b5', 46) + `<path d="M60,40 q10,-14 26,-6 q12,-14 28,0 q16,-2 16,12 h-78 q-6,-4 8,-6Z M270,30 q10,-12 24,-4 q14,-10 24,2 q14,0 12,10 h-66 q-4,-4 6,-8Z" fill="#fff" opacity=".9"/>` +
        `<path d="M0,122 Q110,96 220,120 T400,108 L400,240 L0,240Z" fill="#8dbb62"/><path d="M0,166 Q140,132 280,160 T400,152 L400,240 L0,240Z" fill="#74a650"/>` +
        `<path d="M170,240 Q214,190 196,160 Q184,138 214,120" stroke="#6b6b6b" stroke-width="16" fill="none"/><path d="M170,240 Q214,190 196,160 Q184,138 214,120" stroke="#fff" stroke-width="1.6" stroke-dasharray="8 8" fill="none"/>` +
        pecora(60, 192, 1.2) + pecora(104, 212, 1.4) + pecora(300, 186, 1.1) + pecora(346, 208, 1.4) + pecora(262, 212, 1.2) + pecora(320, 146, .7) + pecora(110, 146, .7), 'Strada tra le colline verdi, con le pecore');
    }
  };
};
