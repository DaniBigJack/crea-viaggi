// Cartoline dei giorni di Creta, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, birds, rng, C }) => {
  const pietra = '#e2c79c', ombra = '#b9976a', calce = '#fbf6ea', blu = '#2f6ea3', terra = '#c9a26b', ulivo = '#7f9660';
  const barca = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-24,0 L24,0 L16,10 L-16,10Z" fill="${c}"/><path d="M-24,0 L24,0" stroke="#fff" stroke-width="2"/><path d="M0,0 V-30" stroke="${C.wood}" stroke-width="2"/><rect x="4" y="-9" width="12" height="9" fill="#fff"/></g>`;
  const albero = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,0 Q-4,-10 1,-20 M1,-12 L8,-22" stroke="#6b5238" stroke-width="5" fill="none"/><ellipse cx="-7" cy="-27" rx="13" ry="10" fill="${ulivo}"/><ellipse cx="9" cy="-29" rx="14" ry="11" fill="#6f8852"/><ellipse cx="1" cy="-37" rx="12" ry="9" fill="#93a974"/></g>`;
  const cipresso = (x, y, h) => `<path d="M${x},${y} Q${x - 9},${y - h * .35} ${x},${y - h} Q${x + 9},${y - h * .35} ${x},${y}Z" fill="#3f6147"/>`;
  const casa = (x, y, l, h, m, porta) => `<rect x="${x}" y="${y - h}" width="${l}" height="${h}" fill="${m}"/><rect x="${x + l * .15}" y="${y - h + 6}" width="${l * .2}" height="8" fill="${porta}"/><rect x="${x + l * .62}" y="${y - h + 6}" width="${l * .2}" height="8" fill="${porta}"/>`;
  const merli = (x1, x2, y, c) => { let o = ''; for (let x = x1; x < x2; x += 12) o += `<rect x="${x}" y="${y - 7}" width="7" height="8" fill="${c}"/>`; return o; };
  const faro = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14,0 L-11,-34 L11,-34 L14,0Z" fill="${pietra}"/><path d="M-9,-34 L-7,-66 L7,-66 L9,-34Z" fill="#ead3ab"/><rect x="-12" y="-37" width="24" height="4" fill="${ombra}"/><rect x="-9" y="-69" width="18" height="4" fill="${ombra}"/><rect x="-5" y="-81" width="10" height="12" fill="#ffe39a"/><path d="M-7,-81 L0,-90 L7,-81Z" fill="${C.wood}"/></g>`;
  const giorno = () => sky([[0, '#74acd3'], [1, '#eaf4f3']]), sera = () => sky([[0, '#5b7fa6'], [.6, '#f0b98a'], [1, '#fbe3bd']]);
  return {
    palazzo() {
      const s = giorno(); let o = '';
      for (const x of [120, 176, 232]) o += `<path d="M${x - 9},176 L${x - 13},104 L${x + 13},104 L${x + 9},176Z" fill="#a83a28"/><rect x="${x - 17}" y="95" width="34" height="10" rx="4" fill="#22262b"/><rect x="${x - 12}" y="174" width="24" height="6" fill="#22262b"/>`;
      return wrap([s.def], s.svg + sun(336, 48, 14, '#fff0c0', '#ffe0a0') + range(182, [[60, 44, 190], [330, 58, 220]], '#a9b795') + `<rect y="180" width="400" height="60" fill="${terra}"/><rect x="86" y="108" width="182" height="72" fill="${pietra}"/><rect x="142" y="116" width="68" height="58" fill="#3f7da3"/><path d="M150,162 q10,-28 30,-20 q14,-12 22,-6 q-6,4 -5,12 q2,14 -6,20 l-5,-10 l-18,0 l-6,8Z" fill="#c9683f"/>` + o + `<rect x="80" y="78" width="194" height="18" fill="#efd9ae"/><rect x="74" y="68" width="206" height="11" fill="${ombra}"/>` + [92, 116, 140, 164, 188, 212, 236, 260].map(x => `<circle cx="${x}" cy="87" r="5" fill="#a83a28"/>`).join('') + `<path d="M292,180 V150 H330 V162 H352 V180Z" fill="${ombra}"/>` + cipresso(374, 184, 70), 'Colonne rosse di un palazzo minoico');
    },
    fontana() {
      const s = sera();
      return wrap([s.def], s.svg + casa(0, 190, 74, 104, '#e7c79a', '#7c5a3c') + casa(76, 190, 62, 84, '#f1dfc0', blu) + casa(270, 190, 60, 90, '#eccfa4', blu) + casa(332, 190, 68, 112, '#dbb585', '#7c5a3c') + `<rect y="188" width="400" height="52" fill="#d8c3a0"/><ellipse cx="204" cy="212" rx="104" ry="15" fill="${ombra}"/><path d="M112,184 H296 L286,210 H122Z" fill="${pietra}"/><ellipse cx="204" cy="184" rx="92" ry="10" fill="#7fb7cf"/>` + [172, 236].map(x => `<path d="M${x - 9},182 V160 q9,-9 18,0 V182Z" fill="#cfae7c"/><circle cx="${x}" cy="152" r="9" fill="${ombra}"/><circle cx="${x}" cy="153" r="5.5" fill="#e7cfa4"/>`).join('') + `<path d="M154,142 H254 L242,152 H166Z" fill="${pietra}"/><ellipse cx="204" cy="142" rx="50" ry="6" fill="#9cc9da"/><path d="M204,140 V112 M204,112 q-20,2 -26,26 M204,112 q20,2 26,26" stroke="#fff" stroke-width="2.4" fill="none" opacity=".85"/>` + birds(120, 40), 'La fontana dei leoni di Heraklion la sera');
    },
    castello() {
      const s = giorno(), w = water(170, '#4f93b8', '#1d5475', 7);
      return wrap([s.def, w.def], s.svg + sun(62, 46, 13, '#fff3cc', '#ffe6ad') + w.svg + `<path d="M96,180 L104,104 H262 L270,180Z" fill="${pietra}"/>` + merli(106, 260, 104, pietra) + `<path d="M262,180 L268,126 H342 L350,180Z" fill="#cfb081"/>` + merli(270, 338, 126, '#cfb081') + `<path d="M172,180 V152 q12,-14 24,0 V180Z" fill="#5a4329"/><rect x="168" y="116" width="32" height="20" fill="#f3e6c8"/><path d="M174,132 q4,-12 12,-10 q8,-2 9,10 M180,122 l-6,-4 M190,121 l7,-4" stroke="${ombra}" stroke-width="2" fill="none"/>` + [122, 142, 222, 242].map(x => `<rect x="${x}" y="140" width="8" height="10" fill="#6d5434"/>`).join('') + `<path d="M0,184 H92 L98,196 H0Z M350,182 H400 V196 H356Z" fill="${ombra}"/>` + barca(60, 212, 1, blu) + barca(318, 218, 1.2, '#b8432f') + birds(290, 56), 'Un castello veneziano sul mare');
    },
    uliveto() {
      const s = giorno(); let v = '';
      for (let i = 0; i < 7; i++) v += `<path d="M${-20 + i * 70},240 Q${70 + i * 45},196 ${130 + i * 24},172" stroke="#8a9d58" stroke-width="5" stroke-dasharray="7 4" fill="none"/>`;
      return wrap([s.def], s.svg + sun(330, 44, 14, '#fff0c0', '#ffe0a0') + range(172, [[90, 74, 260], [250, 96, 250], [380, 60, 190]], '#94aab4') + `<path d="M0,168 Q110,146 220,166 T400,158 V240 H0Z" fill="#cdbb7d"/>` + v + [[232, 166, 24, 20], [258, 168, 28, 26], [288, 166, 22, 18]].map(([x, y, l, h]) => casa(x, y, l, h, calce, blu)).join('') + cipresso(222, 168, 40) + albero(52, 206, 1.35) + albero(122, 192, .95) + albero(346, 214, 1.5), 'Ulivi e vigne sulle colline di Creta');
    },
    lago() {
      const s = giorno(), w = water(158, '#3f86a6', '#143f5a', 11); let c = '';
      const r = rng(5); for (let i = 0; i < 11; i++) { const h = 22 + r() * 30; c += casa(8 + i * 35, 158, 32, h, [calce, '#f3dcb4', '#eac6a0'][i % 3], i % 2 ? blu : '#8b5a3a'); }
      return wrap([s.def, w.def], s.svg + range(150, [[80, 66, 240], [300, 80, 280]], '#a9b9a0') + c + w.svg + `<path d="M0,240 V206 Q60,176 150,172 H290 Q360,176 400,204 V196 Q350,160 290,158 H120 Q50,162 0,190Z" fill="#d9c39b"/>` + barca(150, 200, 1.1, blu) + barca(224, 214, 1.4, '#fff') + barca(300, 198, 1, '#c0452f'), 'Il lago in mezzo alle case');
    },
    mulini() {
      const s = giorno(), w = water(160, '#59a3c0', '#23627f', 13);
      const mulino = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20,0 L-16,-52 H16 L20,0Z" fill="${pietra}"/><path d="M-19,-51 L0,-70 L19,-51Z" fill="#8a7a66"/><rect x="-5" y="-18" width="10" height="18" fill="${C.wood}"/><g stroke="${C.wood}" stroke-width="2">${[0, 45, 90, 135].map(a => `<path d="M-32,-52 H32" transform="rotate(${a} 0 -52)"/>`).join('')}</g>${[22, 112, 202, 292].map(a => `<path d="M0,-52 L30,-58 L30,-50Z" fill="#fff" transform="rotate(${a} 0 -52)"/>`).join('')}</g>`;
      return wrap([s.def, w.def], s.svg + sun(70, 44, 13, '#fff3cc', '#ffe6ad') + range(162, [[120, 50, 260], [330, 66, 250]], '#a7a78a') + w.svg + `<path d="M36,166 H112 V154 H100 V148 H52 V154 H36Z" fill="${ombra}"/><path d="M0,240 V212 Q120,188 260,196 T400,190 V240Z" fill="${terra}"/>` + mulino(176, 206, 1.05) + mulino(276, 208, 1.3) + albero(352, 212, 1), 'Mulini di pietra davanti alla baia');
    },
    chiesa() {
      const s = giorno();
      return wrap([s.def], s.svg + range(186, [[70, 62, 230], [320, 74, 260]], '#a5b392') + `<rect y="184" width="400" height="56" fill="#d9c08f"/>` + cipresso(84, 190, 96) + cipresso(106, 190, 76) + cipresso(318, 190, 104) + `<path d="M126,190 V132 L160,108 L176,118 V96 H226 V118 L242,108 L276,132 V190Z" fill="#f0deb9"/><path d="M182,96 V72 q19,-22 38,0 V96Z" fill="#f0deb9"/><path d="M191,94 V78 q10,-12 20,0 V94Z" fill="#74acd3"/><path d="M201,76 v6 M196,90 q0,-9 5,-9 q5,0 5,9Z" stroke="${C.wood}" fill="${ombra}"/><path d="M201,60 V46 M196,51 H206" stroke="${C.wood}" stroke-width="2.4"/><path d="M188,190 V152 q13,-16 26,0 V190Z" fill="${C.wood}"/><circle cx="152" cy="146" r="7" fill="#7b6446"/><circle cx="250" cy="146" r="7" fill="#7b6446"/><path d="M126,132 H276" stroke="${ombra}" stroke-width="3"/><path d="M170,240 L188,190 H214 L236,240Z" fill="#eee0c0"/>`, 'Una chiesa di pietra tra i cipressi');
    },
    galini() {
      const s = giorno(), w = water(180, '#3f95bd', '#17567a', 17); let c = '';
      [[64, 178, 7], [82, 152, 6], [106, 126, 5], [134, 102, 3]].forEach(([x, y, n], j) => { for (let i = 0; i < n; i++) c += casa(x + i * 38, y, 35, 25, (i + j) % 4 === 1 ? '#f2dcb6' : calce, (i + j) % 2 ? blu : '#6f9a8a'); });
      return wrap([s.def, w.def], s.svg + sun(350, 46, 14, '#fff0c0', '#ffe0a0') + `<path d="M0,184 L40,150 L110,92 L170,66 L240,78 L320,130 L400,160 V184Z" fill="#c4a672"/>` + c + w.svg + `<path d="M40,180 H336 V188 H40Z" fill="${ombra}"/>` + barca(120, 206, 1.1, blu) + barca(204, 216, 1.4, '#c0452f') + barca(296, 204, 1, '#fff'), 'Case bianche in cerchio sopra il porto');
    },
    marecreta() {
      const s = giorno(), w = water(128, '#4fb0c6', '#1f7396', 19);
      return wrap([s.def, w.def], s.svg + sun(74, 46, 15, '#fff0c0', '#ffe0a0') + range(130, [[300, 60, 240], [390, 46, 160]], '#b0a584') + w.svg + `<path d="M0,240 V206 Q110,176 230,196 T400,178 V240Z" fill="#edd6a4"/><path d="M0,206 Q110,176 230,196 T400,178" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/><path d="M116,214 V168" stroke="${C.wood}" stroke-width="3"/><path d="M80,172 Q116,136 152,172Z" fill="#e4682b"/><path d="M104,172 Q116,140 128,172Z" fill="#fff"/><path d="M134,218 L168,212 L172,217 L138,224Z" fill="${blu}"/>` + albero(342, 206, 1.4) + barca(236, 156, .8, '#fff') + birds(180, 60), 'Una spiaggia sul mare di Creta');
    },
    festo() {
      const s = sera(); let g = '';
      for (let i = 0; i < 8; i++) g += `<rect x="${112 + i * 7}" y="${196 - i * 9}" width="${168 - i * 7}" height="9" fill="${i % 2 ? pietra : '#d1b17f'}"/>`;
      return wrap([s.def], s.svg + range(150, [[70, 60, 260], [220, 84, 300], [370, 58, 220]], '#8f9fb0') + `<rect y="148" width="400" height="40" fill="#a3ad6d"/><path d="M0,166 H400" stroke="#8a9a58" stroke-width="5" stroke-dasharray="16 7"/><path d="M0,188 Q90,170 200,178 T400,176 V240 H0Z" fill="${terra}"/>` + g + `<rect x="0" y="204" width="400" height="36" fill="#dcc08d"/><path d="M296,204 V166 H320 V180 H346 V204Z M40,204 V180 H78 V204Z" fill="${ombra}"/><path d="M62,204 q-10,-20 2,-28 h12 q12,8 2,28Z" fill="#b5653a"/>` + albero(372, 200, 1), 'I gradoni di Festo sopra la pianura');
    },
    grotte() {
      const s = sera(), w = water(158, '#5d9db8', '#28607f', 23), r = rng(31); let g = '';
      for (let j = 0; j < 4; j++) for (let i = 0; i < 7 - j; i++) { const x = 172 + j * 24 + i * 30 + r() * 6, y = 146 - j * 22 + r() * 4; g += `<path d="M${x.toFixed(0)},${y.toFixed(0)} v-9 q6,-8 12,0 v9Z" fill="#5c3d28"/>`; }
      return wrap([s.def, w.def], s.svg + sun(70, 116, 15, '#fff0c0', '#ffcf8a') + w.svg + `<path d="M120,162 L176,120 L236,64 L306,42 L400,30 V190 H190Z" fill="#c98f58"/><path d="M150,140 L400,122 M190,106 L400,90 M236,74 L400,60" stroke="#a87245" stroke-width="3"/>` + g + `<path d="M0,240 V214 Q120,182 240,190 T400,176 V240Z" fill="#edd3a0"/>` + barca(70, 176, .8, '#fff') + albero(338, 214, 1.2), 'Le grotte nella roccia di Matala');
    },
    portocreta() {
      const s = sera(), w = water(166, '#4e86a8', '#1b4562', 29); let c = '';
      ['#e7b887', '#f3dcb4', '#cf7a5a', '#efc99b', '#f7ead0', '#d99a68'].forEach((m, i) => { c += casa(120 + i * 44, 168, 42, 50 + (i * 17) % 30, m, i % 2 ? blu : '#7a5436'); });
      return wrap([s.def, w.def], s.svg + range(168, [[260, 92, 320]], '#a69a94') + c + `<path d="M22,168 V138 H100 V168Z" fill="#ead6b0"/><path d="M34,138 q27,-44 54,0Z" fill="#cdb391"/>` + [30, 50, 70].map(x => `<path d="M${x},168 v-14 q8,-10 16,0 v14Z" fill="#8a6f52"/>`).join('') + w.svg + `<rect y="164" width="400" height="6" fill="${ombra}"/>` + barca(96, 198, 1.1, '#fff') + barca(196, 212, 1.4, blu) + barca(306, 200, 1.1, '#c0452f'), 'Un porto veneziano con la moschea');
    },
    farocreta() {
      const s = sera(), w = water(160, '#5a8bad', '#1c4766', 37);
      return wrap([s.def, w.def], s.svg + sun(110, 132, 17, '#fff0c0', '#ffc98a') + range(162, [[60, 30, 200], [360, 40, 200]], '#8593a5') + w.svg + `<path d="M150,172 H400 V194 H170Z" fill="${ombra}"/><path d="M150,172 H400" stroke="${pietra}" stroke-width="4"/>` + faro(226, 172, 1.35) + barca(96, 206, 1.2, blu) + barca(326, 216, 1, '#fff') + birds(286, 60), 'Il vecchio faro in fondo al molo');
    },
    vicolocreta() {
      const s = giorno(); const fiori = (x, y) => { const r = rng(x + y); let o = ''; for (let i = 0; i < 26; i++) o += `<circle cx="${(x + (r() - .5) * 56).toFixed(0)}" cy="${(y + (r() - .5) * 34).toFixed(0)}" r="${(3 + r() * 3).toFixed(1)}" fill="${i % 4 ? '#c8417a' : '#6f9a5a'}"/>`; return o; };
      return wrap([s.def], s.svg + `<path d="M0,0 H140 L172,60 V190 L120,240 H0Z" fill="#efc98f"/><path d="M400,0 H272 L236,54 V190 L286,240 H400Z" fill="#dd9b6c"/><path d="M172,96 H236 V190 H172Z" fill="#f4e3c2"/><path d="M120,240 L172,190 H236 L286,240Z" fill="#cbb594"/><path d="M190,190 V150 q14,-16 28,0 V190Z" fill="${blu}"/><path d="M30,240 V150 q22,-26 44,0 V240Z" fill="${blu}"/><path d="M52,136 V240" stroke="#1f5078" stroke-width="2"/><rect x="28" y="52" width="40" height="46" fill="#fff"/><rect x="32" y="56" width="15" height="38" fill="${blu}"/><rect x="49" y="56" width="15" height="38" fill="${blu}"/><rect x="316" y="60" width="42" height="46" fill="#fff"/><rect x="320" y="64" width="16" height="38" fill="#4d8a76"/><rect x="338" y="64" width="16" height="38" fill="#4d8a76"/><path d="M310,108 H366 V118 H310Z" fill="${C.wood}"/><path d="M322,240 V172 q18,-20 36,0 V240Z" fill="#4d8a76"/>` + fiori(126, 66) + fiori(292, 128) + `<path d="M96,240 q-9,-18 0,-24 h14 q9,6 0,24Z" fill="#b5653a"/>` + fiori(104, 206), 'Un vicolo colorato della città vecchia');
    }
  };
};
