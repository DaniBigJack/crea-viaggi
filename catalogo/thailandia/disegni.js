// Cartoline dei giorni della Thailandia, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, grad, rng, birds, stars, C }) => {
  const sole = (x, y, r, c = '#ffe3a3') => sun(x, y, r, c, '#ffd98a');
  const n = v => v.toFixed(0), ORO = '#e2ab3c', ORO2 = '#f3cd74', MATTONE = '#a2583c', VERDE = '#3f6b4a';
  const terra = (y, c = '#c9a878', c2 = '#b8925f') => `<rect y="${y}" width="400" height="${240 - y}" fill="${c}"/><path d="M0,${y + 26} Q120,${y + 14} 230,${y + 26} T400,${y + 22} V240 H0Z" fill="${c2}"/>`;
  const palma = (x, y, k = 1, c = '#2f5b45') => { let f = ''; for (const a of [-160, -128, -96, -62, -28, 8]) { const r = a * Math.PI / 180, x2 = Math.cos(r) * 40, y2 = Math.sin(r) * 26 + 10; f += `<path d="M4,-74 Q${n(x2 * .6)},${n(-84 + Math.sin(r) * 18)} ${n(x2)},${n(-74 + y2)} Q${n(x2 * .5)},${n(-72 + Math.sin(r) * 10)} 4,-70Z" fill="${c}"/>`; } return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3,2 Q-4,-40 3,-74 L6,-73 Q1,-38 4,2Z" fill="#6b4a33"/>${f}</g>`; };
  // torre a campana, con la punta
  const campana = (x, y, k, c, o) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34,0 H34 V-8 H27 V-16 H-27 V-8 H-34Z" fill="${o}"/><path d="M-24,-16 Q-24,-50 -10,-60 H10 Q24,-50 24,-16Z" fill="${c}"/><rect x="-9" y="-68" width="18" height="9" fill="${o}"/><path d="M-7,-68 L0,-118 L7,-68Z" fill="${c}"/><path d="M0,-68 L0,-118 L7,-68Z M10,-60 Q24,-50 24,-16 H8 Q12,-46 0,-60Z" fill="#000" opacity=".1"/></g>`;
  // torre a pannocchia
  const pannocchia = (x, y, k, c, o) => { let r = ''; for (let i = 0; i < 6; i++) r += `<path d="M${-20 + i * 1.6},${-34 - i * 13} H${20 - i * 1.6}" stroke="${o}" stroke-width="3"/>`; return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-46,0 H46 L40,-10 H34 L28,-22 H-28 L-34,-10 H-40Z" fill="${o}"/><path d="M-22,-22 Q-24,-80 -8,-112 Q0,-126 8,-112 Q24,-80 22,-22Z" fill="${c}"/>${r}<path d="M0,-118 V-140" stroke="${o}" stroke-width="3"/></g>`; };
  // sala del tempio con i tetti uno sull'altro
  const sala = (x, y, k, t, o, m = '#f6ecd9') => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-46" y="-30" width="92" height="30" fill="${m}"/><path d="M-62,-28 Q-34,-40 -26,-62 H26 Q34,-40 62,-28Z" fill="${t}" stroke="${o}" stroke-width="3"/><path d="M-36,-58 Q-14,-72 0,-100 Q14,-72 36,-58Z" fill="${t}" stroke="${o}" stroke-width="3"/><path d="M0,-100 q-3,-9 5,-13" stroke="${o}" stroke-width="3" fill="none"/><path d="M-7,0 V-18 Q0,-26 7,-18 V0Z" fill="#6d3b2a"/><path d="M-30,0 V-28 M-19,0 V-28 M19,0 V-28 M30,0 V-28" stroke="${o}" stroke-width="3"/></g>`;
  const buddha = (x, y, k, c, o) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-44,0 Q-46,-16 -20,-20 L-24,-50 Q-22,-64 0,-66 Q22,-64 24,-50 L20,-20 Q46,-16 44,0Z" fill="${c}"/><ellipse cx="0" cy="-80" rx="13" ry="16" fill="${c}"/><path d="M-13,-84 Q0,-104 13,-84 Q0,-92 -13,-84Z" fill="${o}"/><path d="M-3,-97 L0,-112 L3,-97Z" fill="${o}"/><path d="M-22,-54 Q2,-44 22,-22" stroke="${o}" stroke-width="3" fill="none"/><path d="M-24,-22 Q0,-10 24,-22" stroke="${o}" stroke-width="3" fill="none"/><path d="M-7,-80 q3,2 5,0 M2,-80 q3,2 5,0 M-4,-72 q4,3 8,0" stroke="${o}" stroke-width="1.6" fill="none"/></g>`;
  const barca = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-62,-20 Q-50,4 -10,6 H40 Q56,4 62,-6 L50,-6 H-30 Q-48,-8 -62,-20Z" fill="${C.wood}"/><path d="M-60,-20 l-4,-9 l7,4Z" fill="${C.or}"/><path d="M-58,-14 l3,12 M-55,-13 l5,10" stroke="${C.or}" stroke-width="3"/><path d="M-14,-6 V-24 M28,-6 V-24" stroke="#4a3426" stroke-width="2"/><path d="M-20,-24 Q7,-33 34,-24Z" fill="#f3e3c2"/></g>`;
  const scoglio = (x, y, w, h, c = '#7f8d86', v = VERDE) => `<path d="M${x},${y} Q${x - w * .06},${y - h * .5} ${x + w * .16},${y - h * .82} Q${x + w * .36},${y - h * 1.04} ${x + w * .58},${y - h * .94} Q${x + w * .9},${y - h * .72} ${x + w * .92},${y - h * .3} L${x + w},${y}Z" fill="${c}"/><path d="M${x + w * .12},${y - h * .76} Q${x + w * .36},${y - h * 1.08} ${x + w * .6},${y - h * .94} Q${x + w * .86},${y - h * .76} ${x + w * .9},${y - h * .46} Q${x + w * .72},${y - h * .62} ${x + w * .56},${y - h * .56} Q${x + w * .36},${y - h * .76} ${x + w * .12},${y - h * .6}Z" fill="${v}"/><path d="M${x + w * .3},${y - h * .5} V${y - h * .1} M${x + w * .5},${y - h * .46} V${y - h * .14} M${x + w * .7},${y - h * .44} V${y - h * .08}" stroke="#fff" stroke-width="3" opacity=".25"/>`;
  const carro = (x, y, w, c, luce) => { let f = ''; for (let i = x + 10; i < x + w - 16; i += 22) f += `<rect x="${i}" y="${y - 32}" width="14" height="13" rx="2" fill="${luce}"/>`; return `<rect x="${x}" y="${y - 42}" width="${w}" height="36" rx="5" fill="${c}"/><rect x="${x}" y="${y - 14}" width="${w}" height="4" fill="${ORO2}"/>${f}<circle cx="${x + 20}" cy="${y - 4}" r="6" fill="#26313a"/><circle cx="${x + 36}" cy="${y - 4}" r="6" fill="#26313a"/><circle cx="${x + w - 20}" cy="${y - 4}" r="6" fill="#26313a"/><circle cx="${x + w - 36}" cy="${y - 4}" r="6" fill="#26313a"/>`; };
  const treno = (y, luce = '#dff0f8') => `<path d="M0,${y + 3} H400" stroke="#4c4038" stroke-width="3"/>${carro(-30, y, 140, '#8a3b52', luce)}${carro(114, y, 140, '#8a3b52', luce)}<path d="M258,${y - 6} V${y - 44} H322 Q340,${y - 42} 344,${y - 22} V${y - 6}Z" fill="${ORO}"/><path d="M318,${y - 38} H328 Q336,${y - 34} 338,${y - 24} H318Z" fill="${luce}"/><rect x="258" y="${y - 20}" width="86" height="7" fill="#c8402f"/><circle cx="278" cy="${y - 4}" r="6" fill="#26313a"/><circle cx="296" cy="${y - 4}" r="6" fill="#26313a"/><circle cx="324" cy="${y - 4}" r="6" fill="#26313a"/>`;
  const loti = (y, q, s) => { const r = rng(s); let o = ''; for (let i = 0; i < q; i++) { const x = 12 + r() * 376, z = y + r() * (232 - y); o += `<ellipse cx="${n(x)}" cy="${n(z)}" rx="13" ry="4" fill="#4d8060"/>` + (i % 3 ? '' : `<path d="M${n(x)},${n(z)} q-9,-4 -7,-10 q4,1 7,-5 q3,6 7,5 q2,6 -7,10Z" fill="#ef8fae"/>`); } return o; };
  const lanterne = (y, q, s) => { const r = rng(s); let o = `<path d="M0,${y} Q200,${y + 26} 400,${y}" stroke="#3b2430" stroke-width="1.5" fill="none"/>`; for (let i = 0; i < q; i++) { const x = 22 + i * (356 / (q - 1)), z = y + 24 - Math.pow((x - 200) / 200, 2) * 24; o += `<ellipse cx="${n(x)}" cy="${n(z + 10)}" rx="8" ry="9" fill="${r() > .4 ? '#d8402f' : ORO}"/><ellipse cx="${n(x)}" cy="${n(z + 10)}" rx="3" ry="8" fill="#ffd98a" opacity=".6"/>`; } return o; };
  return {
    thpalazzo() {
      const s = sky([[0, '#4f93b8'], [1, '#f6e2bd']]);
      return wrap([s.def], s.svg + birds(300, 50) + campana(112, 178, 1.15, ORO, '#c98d2a') + pannocchia(196, 178, .95, ORO2, ORO) + sala(288, 180, 1.15, '#c8502f', '#3f7a5c') + `<rect y="170" width="400" height="26" fill="#fbf6ea"/><path d="M0,170 h400" stroke="#d9cdb4" stroke-width="5" stroke-dasharray="12 7"/>` + terra(194, '#7fa56b', '#6c945a') + palma(38, 206, .9), 'I tetti del Grande Palazzo dietro il muro bianco');
    },
    thbuddha() {
      const s = sky([[0, '#5b2433'], [1, '#b2553c']]); let c = '';
      for (const x of [14, 74, 318, 378]) c += `<rect x="${x}" y="20" width="12" height="186" fill="#8d2f2f"/><path d="M${x},50 h12 M${x},90 h12 M${x},130 h12 M${x},170 h12" stroke="${ORO}" stroke-width="3"/>`;
      return wrap([s.def], s.svg + c + `<circle cx="200" cy="98" r="78" fill="#e9a94a" opacity=".25"/>` + buddha(200, 200, 1.5, ORO2, '#b97a24') + buddha(112, 206, .72, ORO, '#a76c1e') + buddha(288, 206, .72, ORO, '#a76c1e') + `<rect y="204" width="400" height="36" fill="#6d2b2b"/><path d="M0,206 h400" stroke="${ORO}" stroke-width="4"/>`, 'Un grande Buddha dorato in una sala rossa');
    },
    thwatarun() {
      const s = sky([[0, '#4a4a7e'], [.6, '#e28a5e'], [1, '#f8cf8d']]), w = water(176, '#c98566', '#41557a', 71);
      return wrap([s.def, w.def], s.svg + sole(312, 140, 20, '#ffe0a0') + pannocchia(196, 178, 1.12, '#e9d8c4', '#a98872') + pannocchia(118, 178, .52, '#dcc8b3', '#a98872') + pannocchia(274, 178, .52, '#dcc8b3', '#a98872') + `<rect y="172" width="400" height="7" fill="#4c4a56"/>` + palma(40, 176, .7, '#3a4a4c') + palma(360, 176, .7, '#3a4a4c') + w.svg + barca(122, 214, .8), 'Il Wat Arun sul fiume al tramonto');
    },
    thmercato() {
      const s = sky([[0, '#1d2244'], [1, '#7a3b4a']]); let b = '';
      [[14, '#c8402f'], [108, '#2f7a72'], [202, '#d98a2b'], [296, '#7a4a8a']].forEach(([x, c]) => { b += `<path d="M${x},128 h88 l8,22 h-104Z" fill="${c}"/><path d="M${x + 22},128 l-3,22 M${x + 44},128 v22 M${x + 66},128 l3,22" stroke="#fff" stroke-width="7" opacity=".35"/><rect x="${x + 4}" y="150" width="80" height="24" fill="#ffd998"/><rect x="${x}" y="174" width="88" height="30" fill="#5a3a2c"/><circle cx="${x + 18}" cy="172" r="6" fill="#e4682b"/><circle cx="${x + 32}" cy="172" r="6" fill="#8bb24a"/><circle cx="${x + 46}" cy="172" r="6" fill="#d9b13a"/><path d="M${x + 66},168 q-4,-8 1,-14 q4,-6 0,-12" stroke="#fff" stroke-width="2.5" fill="none" opacity=".5"/>`; });
      return wrap([s.def], s.svg + stars(16, 72, 50) + `<path d="M0,128 V70 H46 V52 H96 V78 H150 V46 H204 V74 H262 V56 H316 V82 H360 V62 H400 V128Z" fill="#2c2442"/><rect x="160" y="58" width="12" height="42" rx="2" fill="#e4682b"/><rect x="60" y="64" width="24" height="10" rx="2" fill="#5fc0b0"/><rect x="276" y="68" width="26" height="12" rx="2" fill="${ORO2}"/>` + lanterne(88, 11, 73) + b + `<rect y="204" width="400" height="36" fill="#3a2a3a"/>`, 'Le bancarelle accese di un mercato di sera');
    },
    thtreno() {
      const s = sky([[0, '#5fa3bf'], [1, '#f7e7c4']]), w = water(196, '#8fbf8a', '#5f9a66', 74);
      return wrap([s.def, w.def], s.svg + sole(70, 58, 18) + range(166, [[60, 34, 150], [190, 46, 190], [330, 32, 170]], '#93b7a4') + `<rect y="160" width="400" height="80" fill="#8db868"/>` + treno(176) + w.svg + `<path d="M0,196 H400 M0,214 H400 M90,196 L70,240 M220,196 L226,240 M330,196 L356,240" stroke="#6b8f4c" stroke-width="4"/>` + palma(372, 196, .95), 'Il treno lento tra le risaie');
    },
    thnotte() {
      const s = sky([[0, '#101a38'], [1, '#3a3f6e']]);
      return wrap([s.def], s.svg + stars(46, 75, 120) + `<circle cx="318" cy="52" r="18" fill="#f6ecc9"/><circle cx="326" cy="47" r="16" fill="#17213f"/>` + range(168, [[70, 48, 180], [230, 60, 210], [360, 40, 160]], '#232c52') + `<rect y="164" width="400" height="76" fill="#1b2743"/>` + treno(196, '#ffe0a0') + `<path d="M344,178 L400,164 V200 L344,186Z" fill="#ffe9b0" opacity=".35"/>` + palma(34, 172, .8, '#142036') + palma(392, 168, .7, '#142036'), 'Il treno di notte con i finestrini accesi');
    },
    thradici() {
      const s = sky([[0, '#8dbf9b'], [1, '#e9e2bd']]); let r = '';
      for (const [a, b, c, d] of [[96, 20, 120, 232], [130, 10, 140, 236], [168, 4, 152, 170], [236, 4, 250, 172], [270, 10, 262, 236], [306, 20, 282, 234], [150, 60, 60, 238], [250, 60, 344, 238]]) r += `<path d="M${a},${b} Q${(a + c) / 2 + 18},${(b + d) / 2} ${c},${d}" stroke="#7a6350" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${a + 3},${b} Q${(a + c) / 2 + 21},${(b + d) / 2} ${c + 3},${d}" stroke="#a08870" stroke-width="4" fill="none"/>`;
      return wrap([s.def], s.svg + terra(196, '#b88e62', '#a47a50') + `<path d="M60,0 H340 Q310,70 262,60 Q200,30 138,60 Q90,70 60,0Z" fill="#5d7d4b"/><rect x="104" y="60" width="192" height="150" rx="40" fill="#6b5543"/>` + r + `<ellipse cx="201" cy="134" rx="34" ry="44" fill="#cdbfa9"/><path d="M167,126 Q170,84 201,82 Q232,84 235,126 Q218,100 201,100 Q184,100 167,126Z" fill="#9f927e"/><path d="M194,84 Q201,66 208,84Z" fill="#9f927e"/><path d="M178,128 q9,6 17,0 M207,128 q9,6 17,0" stroke="#6f6353" stroke-width="2.6" fill="none"/><path d="M201,130 q-6,16 0,18" stroke="#a89a84" stroke-width="2.6" fill="none"/><path d="M190,158 q11,8 22,0" stroke="#6f6353" stroke-width="2.6" fill="none"/><ellipse cx="164" cy="138" rx="4" ry="14" fill="#b8a993"/><ellipse cx="238" cy="138" rx="4" ry="14" fill="#b8a993"/>`, 'La testa di un Buddha abbracciata dalle radici');
    },
    thchedi() {
      const s = sky([[0, '#6fa9c2'], [1, '#fae3b8']]);
      return wrap([s.def], s.svg + birds(330, 46) + terra(182, '#86a866', '#739757') + campana(92, 188, 1.12, '#cbb79c', '#9c8569') + campana(200, 188, 1.25, '#d6c3a8', '#a68e71') + campana(310, 188, 1.12, '#cbb79c', '#9c8569') + `<path d="M0,194 H60 V182 H84 V194 H400 V204 H0Z" fill="${MATTONE}"/>` + palma(30, 214, .9) + palma(380, 216, .8), 'Tre torri a campana in fila sul prato');
    },
    thponte() {
      const s = sky([[0, '#6b9fb6'], [1, '#f8dcae']]), w = water(182, '#6fa396', '#3e7168', 76); let a = '';
      for (const x of [10, 86, 238, 314]) a += `<path d="M${x},142 Q${x + 38},92 ${x + 76},142" stroke="#2f3a42" stroke-width="6" fill="none"/><path d="M${x + 19},142 V119 M${x + 38},142 V116 M${x + 57},142 V119 M${x + 19},119 L${x + 38},142 L${x + 57},119" stroke="#2f3a42" stroke-width="3" fill="none"/>`;
      a += '<path d="M162,142 L176,112 H224 L238,142 M176,112 L200,142 L224,112" stroke="#2f3a42" stroke-width="5" fill="none"/>';
      return wrap([s.def, w.def], s.svg + sole(330, 62, 17) + range(180, [[50, 60, 170], [180, 78, 200], [330, 62, 190]], '#7fa58f') + `<rect y="174" width="400" height="10" fill="#4f7f58"/>` + w.svg + [8, 84, 160, 236, 312, 386].map(x => `<path d="M${x - 7},206 L${x - 4},146 H${x + 8} L${x + 11},206Z" fill="#b9b1a2"/>`).join('') + a + `<rect y="140" width="400" height="7" fill="#39454e"/>`, 'Il ponte di ferro sul fiume Kwai');
    },
    thviadotto() {
      const s = sky([[0, '#79aec0'], [1, '#f4e6c2']]), w = water(196, '#7aa98e', '#477a68', 77); let g = '';
      for (let x = 6; x < 400; x += 34) g += `<path d="M${x},140 L${x - 7},216 M${x + 8},140 L${x + 15},216 M${x - 3},166 H${x + 11} M${x - 5},190 H${x + 13} M${x},142 L${x + 34},168" stroke="#7a573c" stroke-width="4" fill="none"/>`;
      return wrap([s.def, w.def], s.svg + `<path d="M0,0 H128 Q104,40 124,74 Q96,110 118,150 H0Z" fill="#9c9a86"/><path d="M0,0 H128 Q116,20 118,34 Q70,30 60,60 Q30,60 0,84Z" fill="${VERDE}"/>` + range(196, [[250, 66, 210], [370, 50, 160]], '#87ae93') + `<rect y="186" width="400" height="12" fill="#5c8a5c"/>` + w.svg + g + treno(136) + `<rect y="136" width="400" height="6" fill="#5b4030"/>`, 'Il treno sul viadotto di legno lungo il fiume');
    },
    thloto() {
      const s = sky([[0, '#84b2c4'], [1, '#fbe0b6']]), w = water(180, '#a9c6b8', '#5d8f86', 78); let c = '';
      for (const x of [70, 98, 300, 328]) c += `<rect x="${x}" y="122" width="9" height="56" fill="#b7a48b"/><rect x="${x - 2}" y="118" width="13" height="6" fill="#98866e"/>`;
      return wrap([s.def, w.def], s.svg + sole(62, 60, 18) + palma(26, 180, .8) + palma(376, 180, .9) + `<rect y="174" width="400" height="8" fill="#6f9a5a"/>` + campana(256, 178, .85, '#c8b59a', '#9a866c') + c + buddha(178, 178, .95, '#e6dccb', '#a4937b') + w.svg + loti(192, 18, 79), 'Un Buddha bianco e colonne dietro uno stagno di loti');
    },
    thtempionord() {
      const s = sky([[0, '#4f8fb0'], [1, '#f9e4bf']]);
      return wrap([s.def], s.svg + range(176, [[70, 60, 220], [260, 74, 260], [390, 50, 160]], '#7ba394') + terra(178, '#c9b48e', '#b8a077') + campana(300, 188, 1.15, ORO2, ORO) + sala(150, 192, 1.5, '#7a4632', ORO) + palma(26, 206, .8) + `<path d="M356,200 q4,-22 14,-24 q12,2 10,24Z" fill="#6b9b5b"/>`, 'Un tempio di legno del nord con la torre dorata');
    },
    thmontagna() {
      const s = sky([[0, '#5c93ad'], [1, '#f6dcb4']]); let g = '';
      for (let i = 0; i < 13; i++) g += `<path d="M${n(168 + i * 1.6)},${232 - i * 7} H${n(232 - i * 1.6)}" stroke="#efe3cc" stroke-width="4"/>`;
      return wrap([s.def], s.svg + range(200, [[40, 70, 200], [360, 84, 220]], '#8fb3a2') + `<path d="M-10,240 Q70,176 130,152 Q200,124 268,152 Q330,178 410,240Z" fill="#4b7a55"/><path d="M0,240 Q90,196 150,170 L250,170 Q320,200 400,240Z" fill="#3c6847"/>` + campana(200, 148, 1, ORO2, ORO) + sala(128, 156, .5, '#b5492f', ORO) + sala(272, 156, .5, '#b5492f', ORO) + g + `<path d="M160,236 Q170,190 188,148 M240,236 Q230,190 212,148" stroke="#3f8a6a" stroke-width="7" fill="none"/>` + `<path d="M60,120 q18,-10 34,0 q14,-8 26,2 M286,96 q16,-10 32,0 q14,-6 24,2" stroke="#fff" stroke-width="6" fill="none" opacity=".6" stroke-linecap="round"/>`, 'La scala dei serpenti verso il tempio sulla montagna');
    },
    thbianco() {
      const s = sky([[0, '#5a9fc6'], [1, '#dbeef4']]), w = water(190, '#a9d0de', '#5f9db5', 80); let p = '';
      for (const x of [118, 156, 246, 284]) p += `<path d="M${x},184 V120 q-9,-16 0,-32 q9,16 0,32" fill="#f7fbfd" stroke="#c9d9e2" stroke-width="2"/>`;
      return wrap([s.def, w.def], s.svg + birds(70, 54) + sala(200, 186, 1.55, '#fbfdfe', '#c3d6e0', '#eef5f8') + p + `<rect y="184" width="400" height="8" fill="#dfe9ee"/>` + w.svg + `<path d="M150,240 Q200,186 250,240" stroke="#f7fbfd" stroke-width="15" fill="none"/><path d="M150,238 Q200,184 250,238" stroke="#c9d9e2" stroke-width="2" fill="none"/>` + palma(24, 188, .7) + palma(384, 188, .7), 'Il Tempio Bianco con il ponte sull\'acqua');
    },
    thblu() {
      const s = sky([[0, '#8fc3d8'], [1, '#f8ead0']]);
      return wrap([s.def], s.svg + terra(186, '#c7bca6', '#b5a88f') + sala(200, 196, 1.75, '#1f55a5', ORO, '#2f73c4') + campana(322, 192, .8, '#2f73c4', ORO) + `<path d="M96,226 q-22,-10 -8,-24 q14,-8 8,-24 q14,14 8,26 q-4,12 12,20Z M304,226 q22,-10 8,-24 q-14,-8 -8,-24 q-14,14 -8,26 q4,12 -12,20Z" fill="#2f73c4" stroke="${ORO}" stroke-width="3"/>` + palma(34, 204, .8), 'Il Tempio Blu con i serpenti dorati');
    },
    thstazione() {
      const s = sky([[0, '#79b3c9'], [1, '#fbe8c6']]);
      return wrap([s.def], s.svg + palma(30, 184, 1) + palma(376, 184, 1) + `<rect x="96" y="124" width="208" height="58" fill="#f6e6c4"/><path d="M76,126 L110,92 H290 L324,126Z" fill="#b5402f"/><path d="M166,94 L200,58 L234,94Z" fill="#b5402f"/><path d="M196,60 L200,42 L204,60Z" fill="${ORO}"/><rect x="180" y="76" width="40" height="18" fill="#f6e6c4"/><circle cx="200" cy="84" r="7" fill="#fff" stroke="#6d3b2a" stroke-width="2"/><path d="M200,84 V79 M200,84 H204" stroke="#6d3b2a" stroke-width="1.6"/>` + [104, 136, 168, 226, 258, 290].map(x => `<rect x="${x}" y="126" width="6" height="56" fill="#b5402f"/>`).join('') + `<rect x="182" y="140" width="36" height="42" fill="#8c3527"/><rect x="118" y="142" width="16" height="20" fill="#9cc6d3"/><rect x="266" y="142" width="16" height="20" fill="#9cc6d3"/><rect y="182" width="400" height="16" fill="#cdbb9b"/><rect y="198" width="400" height="42" fill="#8d7f6c"/><path d="M0,210 H400 M0,226 H400" stroke="#4c4038" stroke-width="4"/><path d="M8,218 H400" stroke="#6a4a34" stroke-width="24" stroke-dasharray="7 15" opacity=".6"/>`, 'La stazione di legno rosso e crema');
    },
    thfaraglioni() {
      const s = sky([[0, '#4f9fc4'], [1, '#e9f4ea']]), w = water(166, '#4fb5b0', '#1f7f8e', 81);
      return wrap([s.def, w.def], s.svg + birds(60, 48) + scoglio(20, 168, 60, 46, '#a3b5b2', '#7ba392') + scoglio(312, 168, 74, 60, '#a3b5b2', '#7ba392') + w.svg + scoglio(126, 180, 132, 134) + barca(120, 210, .95) + `<path d="M210,240 Q280,206 400,204 V240Z" fill="#f0dcb4"/><path d="M210,240 Q280,206 400,204" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>`, 'La barca dalla coda lunga davanti agli scogli verdi');
    },
    thtramonto() {
      const s = sky([[0, '#6a4a7e'], [.55, '#ec8a5c'], [1, '#fbd08a']]), w = water(150, '#e79a6e', '#7a5a86', 82);
      return wrap([s.def, w.def], s.svg + sole(236, 134, 24, '#fff0c0') + w.svg + `<path d="M224,152 h24 M216,164 h40 M222,176 h28" stroke="#fff0c0" stroke-width="4" opacity=".7" stroke-linecap="round"/>` + barca(120, 176, .7) + `<path d="M0,206 Q130,186 260,204 T400,198 V240 H0Z" fill="#c99a76"/><path d="M0,206 Q130,186 260,204 T400,198" stroke="#ffe6c8" stroke-width="3" fill="none"/>` + palma(344, 224, 1.35, '#3a2f4a') + palma(384, 230, 1.1, '#3a2f4a'), 'Il tramonto sulla spiaggia lunga');
    },
    thpalafitte() {
      const s = sky([[0, '#6fb0c6'], [1, '#f9e6c6']]), w = water(176, '#7fb9b5', '#3c7f86', 83); let o = '';
      [[24, '#c76b4a', '#8b5a3e'], [118, '#5f8f86', '#7a5038'], [212, '#d9a24a', '#8b5a3e'], [306, '#8a6a9a', '#7a5038']].forEach(([x, t, m]) => { o += [6, 30, 54, 74].map(d => `<rect x="${x + d}" y="160" width="5" height="44" fill="#5b4030"/>`).join('') + `<rect x="${x}" y="116" width="84" height="46" fill="${m}"/><path d="M${x - 8},118 L${x + 20},88 H${x + 64} L${x + 92},118Z" fill="${t}"/><rect x="${x + 12}" y="128" width="18" height="18" fill="#ffe0a0"/><rect x="${x + 50}" y="126" width="18" height="36" fill="#4a3022"/><ellipse cx="${x + 40}" cy="128" rx="5" ry="6" fill="#d8402f"/><rect x="${x - 6}" y="160" width="96" height="5" fill="#a57c58"/>`; });
      return wrap([s.def, w.def], s.svg + range(178, [[90, 28, 180], [320, 34, 200]], '#8fb7a8') + w.svg + o + barca(190, 224, .8), 'Le case di legno sulle palafitte');
    }
  };
};
