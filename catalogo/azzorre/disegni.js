// Cartoline dei giorni delle Azzorre, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, grad, rng, birds, stars, C }) => {
  const pico = (x, y, k, c1, c2, neve) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-150,0 Q-70,-22 -34,-84 Q-22,-108 -12,-112 L-6,-122 L2,-121 L10,-110 Q22,-104 34,-82 Q72,-22 150,0Z" fill="${c1}"/><path d="M2,-121 L10,-110 Q22,-104 34,-82 Q72,-22 150,0 L30,0 Q26,-60 2,-121Z" fill="${c2}" opacity=".55"/>${neve ? `<path d="M-26,-98 Q-20,-108 -12,-112 L-6,-122 L2,-121 L10,-110 Q18,-106 24,-98 L14,-102 L8,-92 L0,-104 L-8,-90 L-14,-101Z" fill="${C.snow}"/>` : ''}</g>`;
  const ortensia = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="6" rx="17" ry="10" fill="#3d7a48"/>${[[-9, 0, '#6f8fd8'], [0, -6, '#8aa8ea'], [9, 0, '#7f9be0'], [-3, 5, '#9db7f0'], [12, 7, '#6f8fd8'], [-13, 8, '#8aa8ea']].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="5.4" fill="${c}"/>`).join('')}</g>`;
  const mucca = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13,0 v12 M-8,0 v12 M8,0 v12 M13,0 v12" stroke="#2c2a2c" stroke-width="3"/><rect x="-17" y="-13" width="34" height="16" rx="6" fill="#fbfaf5"/><path d="M-12,-13 q8,10 15,0Z M6,3 q5,-9 11,-4 v3Z" fill="#2c2a2c"/><path d="M15,-13 l9,-6 l7,5 l-4,8 l-10,1Z" fill="#2c2a2c"/><path d="M27,-13 l4,3 l-3,4Z" fill="#fbfaf5"/></g>`;
  const vapore = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0,0 Q-14,-18 0,-32 Q14,-46 0,-64 Q-10,-80 6,-94 Q22,-78 12,-62 Q28,-44 14,-28 Q6,-14 12,0Z" fill="#fff" opacity=".6"/>`;
  const barca = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,0 L44,0 L38,10 L7,10Z" fill="${c}"/><path d="M20,-2 V-58 M20,-56 L4,-6 L20,-6Z M23,-50 L40,-6 L23,-6Z" stroke="#5a4a3c" stroke-width="1.4" fill="#fbfaf5"/></g>`;
  return {
    duelaghi() {
      const s = sky([[0, '#6fb0d6'], [1, '#eef5f2']]), b = grad([[0, '#4f8fc4'], [1, '#1f5f96']]), g = grad([[0, '#7fb98a'], [1, '#3f8a62']]);
      return wrap([s.def, b.def, g.def], s.svg + range(104, [[60, 46, 220], [210, 38, 240], [350, 50, 220]], '#7fa58a') +
        `<path d="M0,104 Q200,84 400,104 L400,240 L0,240Z" fill="#5f9a5c"/><path d="M34,136 Q70,112 150,114 Q214,116 214,136 Q208,158 140,162 Q50,162 34,136Z" fill="url(#${b.id})"/><path d="M222,142 Q250,126 316,130 Q362,136 356,156 Q340,178 280,176 Q226,170 222,142Z" fill="url(#${g.id})"/>` +
        `<path d="M206,150 L230,144" stroke="#efe6d2" stroke-width="4"/>` + [[176, 172], [192, 176], [206, 170], [164, 180]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="7" fill="#fff"/><path d="M${x - 1.5},${y} l6,-5 l6,5Z" fill="#c4553c"/>`).join('') +
        `<path d="M0,196 Q110,176 230,200 T400,190 L400,240 L0,240Z" fill="#3f7a48"/>` + [[24, 214, 1.2], [70, 222, 1.4], [122, 216, 1.1], [300, 220, 1.3], [350, 210, 1.2], [388, 222, 1.4]].map(a => ortensia(...a)).join('') + birds(270, 46), 'I due laghi di Sete Cidades, uno azzurro e uno verde, tra le ortensie');
    },
    lagofuoco() {
      const s = sky([[0, '#8fb9cf'], [1, '#e9f0ee']]), w = grad([[0, '#6fc0d2'], [1, '#1f7094']]);
      return wrap([s.def, w.def], s.svg + range(112, [[40, 70, 220], [210, 50, 260], [370, 78, 230]], '#6d9474') +
        `<path d="M0,110 Q90,96 150,112 L260,112 Q330,94 400,106 L400,240 L0,240Z" fill="#4a7d52"/><path d="M52,150 Q110,118 210,120 Q320,122 354,152 Q330,194 200,200 Q80,196 52,150Z" fill="url(#${w.id})"/><path d="M52,150 Q66,180 120,192 Q92,170 88,150 Q80,142 52,150Z M300,184 Q352,172 354,152 Q330,160 312,168Z" fill="#f1e6c8"/>` +
        `<path d="M0,190 Q90,186 150,214 T400,206 L400,240 L0,240Z" fill="#2f5f3c"/><path d="M40,86 q14,-14 34,-6 q18,-14 38,0 q20,-2 22,12 h-88 q-14,-2 -6,-6Z M286,72 q12,-12 28,-4 q18,-10 30,4 q16,0 14,10 h-74Z" fill="#fff" opacity=".85"/>` + birds(196, 60), 'Lagoa do Fogo, un lago chiaro dentro un vulcano, con le nuvole basse');
    },
    poltecalda() {
      const s = sky([[0, '#a9c9b4'], [1, '#dfeada']]), g = grad([[0, '#c9a15a'], [1, '#8a6a34']]);
      const felce = (x, y, k, r) => `<g transform="translate(${x} ${y}) scale(${k}) rotate(${r})">${[-60, -30, 0, 30, 60].map(a => `<path transform="rotate(${a})" d="M0,0 Q4,-26 0,-46 M0,-12 l-9,-7 M0,-12 l9,-7 M0,-24 l-8,-7 M0,-24 l8,-7 M0,-34 l-6,-6 M0,-34 l6,-6" stroke="#2f6f42" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
      return wrap([s.def, g.def], s.svg + `<path d="M0,0 H150 L160,150 L0,176Z" fill="#3f6b48"/><path d="M400,0 H240 L232,150 L400,176Z" fill="#355f41"/><path d="M146,0 H246 L236,152 H156Z" fill="#8a5a34"/><path d="M160,20 L156,150 M232,30 L230,150" stroke="#6b4226" stroke-width="5"/>` +
        `<path d="M176,0 Q172,70 178,150 M196,0 Q200,80 194,152 M214,0 Q210,70 214,150" stroke="#fff" stroke-width="6" fill="none" opacity=".9"/><path d="M60,176 Q120,146 200,148 Q290,146 344,176 Q330,222 200,228 Q76,222 60,176Z" fill="url(#${g.id})"/><path d="M110,178 h56 M210,190 h70 M130,206 h60" stroke="#f3dca8" stroke-width="2.4" opacity=".7"/>` +
        [[128, 190], [262, 200]].map(([x, y]) => `<circle cx="${x}" cy="${y - 9}" r="6" fill="#e0b08c"/><path d="M${x - 6},${y - 10} q1,-8 7,-7 q6,1 5,7Z" fill="#5a3a26"/><path d="M${x - 11},${y} q11,-10 22,0Z" fill="#e0b08c"/>`).join('') + vapore(150, 170, .8) + vapore(250, 172, .9) + felce(26, 206, 1.4, 10) + felce(376, 208, 1.4, -12) + felce(70, 120, .9, 20) + felce(332, 116, .9, -18), 'Vasca di acqua calda color ruggine sotto una cascata, tra le felci');
    },
    te() {
      const s = sky([[0, '#79b4d8'], [1, '#eef5ee']]), w = water(92, '#2f7aa4', '#1b557c', 11);
      const fila = i => { const y = 128 + i * 15; return `<path d="M-10,${y + 14} Q100,${y - 8} 210,${y + 4} T410,${y - 4}" stroke="${i % 2 ? '#3f8a4a' : '#357a42'}" stroke-width="${9 + i}" fill="none" stroke-linecap="round"/><path d="M-10,${y + 10} Q100,${y - 12} 210,${y} T410,${y - 8}" stroke="#74b562" stroke-width="2.6" fill="none"/>`; };
      return wrap([s.def, w.def], s.svg + w.svg.replace('height="148"', 'height="60"') + `<path d="M0,120 Q120,100 230,114 T400,106 L400,240 L0,240Z" fill="#8a6a44"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(fila).join('') +
        `<path d="M268,120 v-34 h70 v32Z" fill="#fbfaf5"/><path d="M262,88 L303,66 L344,88Z" fill="#c4553c"/><path d="M322,72 v-22 h9 v26Z" fill="#b8a48a"/><path d="M278,96 h10 v10 h-10Z M296,96 h10 v10 h-10Z M316,96 h10 v10 h-10Z" fill="#5a7f94"/>` + birds(120, 52), 'File di tè verde che scendono verso il mare, con la fabbrica bianca');
    },
    fumarole() {
      const s = sky([[0, '#9fb9c4'], [1, '#eef0e4']]), w = grad([[0, '#6fa58c'], [1, '#356a5c']]);
      return wrap([s.def, w.def], s.svg + range(126, [[60, 72, 240], [220, 58, 260], [360, 80, 220]], '#5f8a68') + `<path d="M150,126 Q280,112 400,130 L400,176 Q280,170 170,160Z" fill="url(#${w.id})"/><path d="M0,130 Q90,120 170,150 Q280,176 400,172 L400,240 L0,240Z" fill="#cdbb98"/>` +
        [[70, 184, 30], [160, 206, 26], [252, 194, 24]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .34}" fill="#7a6a54"/><ellipse cx="${x}" cy="${y + 1}" rx="${r * .74}" ry="${r * .22}" fill="#a9b7ae"/>`).join('') + vapore(64, 180, 1.1) + vapore(154, 202, 1) + vapore(246, 190, .9) +
        `<g transform="translate(330 206)"><path d="M-22,0 Q-20,18 0,18 Q20,18 22,0Z" fill="#4c5358"/><ellipse rx="22" ry="6" fill="#6b747a"/><ellipse cy="-3" rx="19" ry="4" fill="#8d979d"/><path d="M-4,-7 h8" stroke="#2c3338" stroke-width="4"/><path d="M-22,2 q-8,2 -4,8 M22,2 q8,2 4,8" stroke="#2c3338" stroke-width="2.6" fill="none"/></g>`, 'Fumarole sulla riva del lago di Furnas e la pentola del cozido');
    },
    ortensie() {
      const s = sky([[0, '#74b3da'], [1, '#f2f6ea']]), w = water(96, '#2f7fae', '#1c5a86', 23);
      return wrap([s.def, w.def], s.svg + w.svg + `<path d="M0,116 Q130,92 250,116 T400,108 L400,240 L0,240Z" fill="#7fb85e"/><path d="M0,160 Q150,130 300,156 T400,150 L400,240 L0,240Z" fill="#65a04e"/>` +
        `<path d="M176,240 Q210,196 206,168 Q202,140 224,114" stroke="#7a7a7a" stroke-width="22" fill="none"/><path d="M176,240 Q210,196 206,168 Q202,140 224,114" stroke="#fff" stroke-width="1.8" stroke-dasharray="9 9" fill="none"/>` +
        [[196, 126, .7], [240, 126, .7], [180, 146, .9], [232, 150, .9], [176, 176, 1.2], [238, 182, 1.2], [146, 210, 1.6], [236, 220, 1.6]].map(a => ortensia(...a)).join('') + mucca(72, 160, 1.1) + mucca(330, 178, 1.3) + mucca(290, 134, .7) + mucca(52, 200, 1.4) + birds(110, 48), 'Strada tra ortensie azzurre, prati e mucche, con il mare in fondo');
    },
    faroarnel() {
      const s = sky([[0, '#f0c9a0'], [.6, '#f7e6cf'], [1, '#dfeef0']]), w = water(136, '#3b7f9e', '#1b4a66', 31);
      return wrap([s.def, w.def], s.svg + sun(330, 124, 13, '#fff3d6', '#ffdca8') + w.svg + `<path d="M0,40 Q70,50 110,110 Q136,150 190,166 L250,178 L236,204 L0,240Z" fill="#4f8450"/><path d="M110,110 Q136,150 190,166 L250,178 L236,204 L120,222 Q126,160 110,110Z" fill="#5b4a40"/><path d="M20,66 Q80,90 70,130 Q66,160 150,170" stroke="#e6d9bc" stroke-width="5" fill="none" stroke-linecap="round"/>` +
        `<path d="M176,168 V126 h54 v48Z" fill="#fbfaf5"/><path d="M172,126 h62 l-8,-12 h-46Z" fill="#c4553c"/><path d="M206,126 V76 h22 v50Z" fill="#fff"/><path d="M203,76 h28 v-5 h-28Z" fill="#c4553c"/><path d="M209,71 v-12 h16 v12Z" fill="#ffe6a0"/><path d="M207,59 h20 l-10,-9Z" fill="#c4553c"/><path d="M182,140 h8 v10 h-8Z M196,140 h8 v10 h-8Z M213,92 h7 v9 h-7Z" fill="#5a7f94"/>` + `<path d="M236,206 q14,-8 30,0 M250,218 q18,-8 38,0" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>` + birds(286, 60), 'Il faro bianco e rosso di Arnel, sotto le scogliere di Nordeste');
    },
    vigne() {
      const s = sky([[0, '#7fb6d8'], [1, '#f4ead6']]), w = water(134, '#2f7fa4', '#1f5f86', 37);
      let muri = ''; for (let r = 0; r < 4; r++) { const y = 164 + r * 20, h = 6 + r * 1.4; muri += `<path d="M0,${y} H400" stroke="#2f2b2e" stroke-width="${h}" stroke-dasharray="${9 + r * 2} 1.6"/>`; for (let i = 0; i < 9 - r; i++) { const x = 18 + i * (46 + r * 7) + (r % 2) * 18; muri += `<path d="M${x},${y} l${-4 - r},20" stroke="#2f2b2e" stroke-width="${h - 1}"/><circle cx="${x + 20}" cy="${y + 11}" r="${6 + r}" fill="#5f9a45"/><circle cx="${x + 29}" cy="${y + 12}" r="${4 + r}" fill="#78b255"/>`; } }
      return wrap([s.def, w.def], s.svg + pico(270, 138, .98, '#5f7f8e', '#3f5a6c') + `<path d="M196,72 q18,-10 40,-2 q26,-8 50,2 q24,-4 40,6 q-60,10 -130,2Z" fill="#fff" opacity=".85"/>` + `<path d="M0,134 H400 V152 H0Z" fill="#7fa565"/><path d="M0,150 H400 V240 H0Z" fill="#544a48"/>` + muri +
        `<g transform="translate(70 158)"><path d="M-16,0 L-11,-34 H11 L16,0Z" fill="#c8402e"/><path d="M-13,-34 L0,-50 L13,-34Z" fill="#8f2c20"/><path d="M-34,-48 L34,-14 M-28,-10 L28,-58" stroke="#fbfaf5" stroke-width="3.4"/><rect x="-4" y="-14" width="8" height="14" fill="#fbfaf5"/></g>`, 'Vigne tra i muretti di lava nera, un mulino rosso e il monte Pico');
    },
    montepico() {
      const s = sky([[0, '#3f6fa4'], [.6, '#f0b98a'], [1, '#fbe3c0']]);
      return wrap([s.def], s.svg + pico(200, 214, 1.42, '#4a5f70', '#2c4152', true) + `<path d="M-10,150 q30,-22 66,-8 q34,-20 72,0 q40,-14 70,6 q44,-18 84,0 q40,-16 74,2 q30,-8 54,6 V196 H-10Z" fill="#fff" opacity=".88"/><path d="M-10,180 q50,-18 100,-2 q60,-16 120,2 q60,-16 110,0 q44,-10 90,4 V240 H-10Z" fill="#f4ede6"/>` +
        `<path d="M0,240 Q80,206 170,222 T400,212 L400,240Z" fill="#3a3436"/><g transform="translate(96 214)"><path d="M0,0 L2,-13 L7,-13 L10,0" stroke="#23405a" stroke-width="4" fill="none"/><path d="M-1,-12 h11 v-14 h-11Z" fill="${C.or}"/><path d="M-6,-24 h6 v12 h-6Z" fill="#3f6b5c"/><circle cx="5" cy="-31" r="4.6" fill="#e0b08c"/><path d="M12,-20 L19,2" stroke="#6d5038" stroke-width="2"/></g>`, 'La cima del monte Pico sopra le nuvole, al mattino');
    },
    marinahorta() {
      const s = sky([[0, '#6fb1d8'], [1, '#f7ecd8']]), w = water(140, '#2f86a8', '#1b5a80', 53);
      const colori = ['#e4682b', '#f2c14e', '#3f8a62', '#c8402e', '#4f8fc4', '#fbfaf5', '#8d6bb5'];
      return wrap([s.def, w.def], s.svg + pico(300, 142, .8, '#7f9db0', '#5f7f94') + w.svg + barca(56, 158, 1.1, '#fff') + barca(130, 150, .9, '#2f5f86') + barca(196, 164, 1.2, '#c8402e') + barca(276, 152, .95, '#fff') + barca(330, 168, 1.15, '#3f6b5c') +
        `<path d="M0,190 H400 V240 H0Z" fill="#b9ada0"/><path d="M0,190 H400" stroke="#efe6d8" stroke-width="4"/>` + Array.from({ length: 11 }, (_, i) => { const x = 6 + i * 36, y = 200 + (i % 2) * 5; return `<rect x="${x}" y="${y}" width="30" height="24" fill="${colori[i % 7]}"/>${[`<path d="M${x + 6},${y + 16} h18 l-3,4 h-12Z M${x + 15},${y + 14} v-11 l8,11Z" fill="${colori[(i + 5) % 7]}"/>`, `<circle cx="${x + 15}" cy="${y + 12}" r="7" fill="${colori[(i + 3) % 7]}"/>`, `<path d="M${x + 4},${y + 14} q6,-10 14,-4 q6,2 8,-4 q-1,12 -10,12 q-8,1 -12,-4Z" fill="${colori[(i + 5) % 7]}"/>`][i % 3]}`; }).join('') + birds(90, 60), 'Il porto turistico di Horta, con i dipinti dei marinai sul molo e il monte Pico');
    },
    capelinhos() {
      const s = sky([[0, '#8fa9bd'], [.7, '#e6d6c4'], [1, '#f3e4cf']]), w = water(152, '#4a7c94', '#24526c', 61);
      return wrap([s.def, w.def], s.svg + w.svg + `<path d="M0,152 L0,112 Q40,74 96,78 Q140,92 176,152Z" fill="#8a6f5c"/><path d="M40,152 Q50,100 96,78 Q140,92 176,152Z" fill="#6b5648"/><path d="M0,206 Q60,150 170,152 Q270,154 330,176 L400,180 L400,240 L0,240Z" fill="#7d6e66"/><path d="M0,226 Q120,184 250,200 T400,204 L400,240 L0,240Z" fill="#5f534e"/>` +
        `<path d="M244,184 V146 h66 v40Z" fill="#a39a90"/><path d="M252,158 h9 v12 h-9Z M270,158 h9 v12 h-9Z M292,158 h9 v12 h-9Z" fill="#4c4643"/><path d="M262,146 L266,74 h22 l4,72Z" fill="#b8afa4"/><path d="M262,74 h30 v-6 h-30Z" fill="#8c8278"/><path d="M268,68 V54 h18 v14Z" fill="#6b645e"/><path d="M272,92 h9 v12 h-9Z" fill="#4c4643"/><path d="M244,186 q30,-12 70,0Z" fill="#7d6e66"/>` + `<path d="M176,152 q12,8 30,4" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>` + birds(180, 50), 'Il faro di Capelinhos, mezzo sepolto dalla cenere del vulcano');
    },
    portecitta() {
      const s = sky([[0, '#5f9fcb'], [1, '#f6ead4']]);
      const arco = (x, h, l) => `<path d="M${x},196 V${196 - h} Q${x},${196 - h - l / 2} ${x + l / 2},${196 - h - l / 2} Q${x + l},${196 - h - l / 2} ${x + l},${196 - h} V196Z" fill="#8fb7cf"/>`;
      return wrap([s.def], s.svg + `<path d="M0,196 V120 h60 v76Z M340,196 V112 h60 v84Z" fill="#fbfaf5"/><path d="M0,120 h62 v-6 h-62Z M338,112 h62 v-6 h-62Z" fill="#3a3a3e"/>` + [[14, 132], [36, 132], [352, 126], [376, 126]].map(([x, y]) => `<path d="M${x},${y} h12 v18 h-12Z" fill="#5a7f94" stroke="#3a3a3e" stroke-width="2.4"/>`).join('') +
        `<path d="M88,196 V104 h224 v92Z" fill="#fbfaf5"/><path d="M158,104 V84 Q200,56 242,84 V104Z" fill="#fbfaf5"/>` + arco(106, 50, 50) + arco(172, 56, 56) + arco(244, 50, 50) + `<path d="M84,108 h232 v-7 h-232Z M154,86 Q200,54 246,86 l0,-7 Q200,46 154,79Z" fill="#3a3a3e"/><path d="M88,104 V196 M312,104 V196 M164,104 V196 M236,104 V196" stroke="#3a3a3e" stroke-width="6"/><circle cx="200" cy="84" r="8" fill="#3a3a3e"/><circle cx="200" cy="84" r="4.6" fill="#f2c14e"/>` +
        `<path d="M0,196 H400 V240 H0Z" fill="#d8d2c6"/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${i * 30 - 6},240 q14,-22 28,0Z" fill="#3a3a3e" opacity=".85"/>`).join('') + birds(60, 60), 'Le Portas da Cidade di Ponta Delgada, tre archi bianchi e neri');
    }
  };
};
