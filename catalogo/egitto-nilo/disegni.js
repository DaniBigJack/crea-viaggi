// Cartoline dei giorni dell'Egitto, nello stile di art.js (400×240). Una funzione: resta nel catalogo e si richiama per nome.
window.DISEGNI = ({ sky, water, range, sun, wrap, birds, stars, C }) => {
  const ORO = '#d9a55b', ORO2 = '#efc987', OMBRA = '#b07b3f', SCURO = '#7c5230', BLU = '#2f7f97', ROSSO = '#b5482f';
  const sole = (x, y, r) => sun(x, y, r, '#fff0c0', '#ffd98a');
  const giorno = () => sky([[0, '#5aa6c9'], [1, '#fbe9c8']]);
  const sabbia = (y, c = '#e6c48c', c2 = '#d3a868') => `<rect y="${y}" width="400" height="${240 - y}" fill="${c}"/><path d="M0,${y + 28} Q110,${y + 14} 220,${y + 28} T400,${y + 22} V240 H0Z" fill="${c2}"/>`;
  const palma = (x, y, k = 1, c = '#3f7050') => { let f = ''; for (const a of [-165, -132, -98, -64, -30, 6]) { const r = a * Math.PI / 180, x2 = (Math.cos(r) * 34).toFixed(0), y2 = (Math.sin(r) * 22 - 58).toFixed(0); f += `<path d="M2,-66 Q${(x2 * .6).toFixed(0)},${y2 - 16} ${x2},${y2} Q${(x2 * .45).toFixed(0)},${+y2 - 2} 2,-62Z" fill="${c}"/>`; } return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3,2 Q-3,-34 1,-66 L4,-65 Q2,-32 4,2Z" fill="#7a5637"/>${f}</g>`; };
  // colonna con il capitello a papiro
  const colonna = (x, y, h, w, c = ORO) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/><rect x="${x + w * .12}" y="${y - h}" width="${w * .38}" height="${h}" fill="#000" opacity=".12"/><path d="M${x - w / 2},${y - h} L${x - w * .95},${y - h - w * .7} H${x + w * .95} L${x + w / 2},${y - h}Z" fill="${ORO2}"/><rect x="${x - w * .6}" y="${y - h - w * .95}" width="${w * 1.2}" height="${w * .28}" fill="${c}"/>${[.25, .5, .75].map((t, i) => `<rect x="${x - w / 2}" y="${(y - h * t).toFixed(0)}" width="${w}" height="${(w * .16).toFixed(1)}" fill="${i % 2 ? ROSSO : BLU}" opacity=".7"/>`).join('')}`;
  // le due torri della porta di un tempio
  const pilone = (x, y, k, c = ORO, figure = true) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-96,0 L-84,-104 H-20 L-16,0Z M96,0 L84,-104 H20 L16,0Z" fill="${c}"/><path d="M-88,-104 H-18 V-110 H-90Z M88,-104 H18 V-110 H90Z" fill="${ORO2}"/><path d="M-20,-66 H20 V-56 H-20Z" fill="${ORO2}"/><path d="M-17,-56 H17 L16,0 H-16Z" fill="${SCURO}" opacity=".75"/><path d="M52,0 L46,-104 H84 L96,0Z" fill="#000" opacity=".1"/>${figure ? [-1, 1].map(s => `<g transform="translate(${s * 54} 0) scale(${s} 1)"><circle cx="0" cy="-82" r="7" fill="${OMBRA}"/><path d="M-9,-74 H9 L6,-46 H-6Z M-7,-46 L-12,-12 H-5 L0,-40 L8,-12 H15 L7,-46Z M8,-72 L26,-88 L28,-84 L10,-64Z" fill="${OMBRA}"/></g>`).join('') : ''}</g>`;
  const obelisco = (x, y, h, c = '#d08a62') => `<path d="M${x - 8},${y} L${x - 5},${y - h} L${x},${y - h - 12} L${x + 5},${y - h} L${x + 8},${y}Z" fill="${c}"/><path d="M${x},${y} V${y - h - 12} L${x + 5},${y - h} L${x + 8},${y}Z" fill="#000" opacity=".15"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${x - 2}" cy="${y - 16 - i * (h - 24) / 5}" r="1.8" fill="${SCURO}" opacity=".6"/>`).join('')}`;
  const feluca = (x, y, k, v = '#fffaf0') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-46,0 Q-30,14 6,14 H30 Q46,10 52,-4 L34,0Z" fill="${C.wood}"/><path d="M-46,0 L34,0 L52,-4" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M-4,0 V-58" stroke="${C.wood}" stroke-width="3"/><path d="M-34,-10 L40,-118" stroke="${C.wood}" stroke-width="2.6"/><path d="M-32,-10 L40,-116 Q46,-56 30,-8Z" fill="${v}"/><path d="M40,-116 Q46,-56 30,-8 L16,-8 Q36,-60 40,-116Z" fill="#000" opacity=".08"/></g>`;
  const colosso = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34,0 H40 V-18 H-34Z" fill="${SCURO}"/><path d="M6,-18 H36 V-92 H14 V-60 H6Z" fill="${OMBRA}"/><path d="M-24,-18 H8 V-50 H-6 V-56 H22 V-96 H-2 L-8,-62 H-24Z" fill="${ORO}"/><path d="M-10,-128 H16 L22,-94 H-12Z" fill="${ORO2}"/><path d="M-4,-124 H12 V-102 Q4,-94 -4,-102Z" fill="${ORO}"/><path d="M-24,-18 V-60 M-10,-56 H-24" stroke="${OMBRA}" stroke-width="2.5"/></g>`;
  const falco = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26,0 H28 V-10 H-26Z" fill="#4a4a50"/><path d="M-12,-10 L-16,-52 Q-18,-82 2,-86 Q20,-84 18,-60 L26,-10Z" fill="#5d5f68"/><path d="M4,-60 Q24,-44 26,-10 H6Z" fill="#474952"/><path d="M-15,-72 l-9,7 l11,3Z" fill="${ORO}"/><circle cx="-5" cy="-73" r="3.4" fill="#fff"/><circle cx="-5.6" cy="-73" r="1.7" fill="#111"/><path d="M-10,-84 L-14,-104 H-2 L4,-116 H12 L14,-84Z" fill="#6f727c"/></g>`;
  const isola = (y, c) => `<path d="M40,${y} Q110,${y - 18} 200,${y - 16} T366,${y} L380,${y + 8} H26Z" fill="${c}"/>`;
  return {
    egkarnak() {
      const s = sky([[0, '#4d9ac2'], [1, '#ffe9bd']]);
      return wrap([s.def], s.svg + sole(322, 48, 17) + birds(70, 40) + obelisco(200, 190, 128) + sabbia(186) + colonna(28, 200, 128, 34) + colonna(92, 198, 116, 30) + colonna(146, 194, 100, 25, '#cc9850') + colonna(254, 194, 100, 25, '#cc9850') + colonna(308, 198, 116, 30) + colonna(372, 200, 128, 34) + `<rect x="0" y="36" width="116" height="15" fill="${ORO2}"/><rect x="284" y="36" width="116" height="15" fill="${ORO2}"/>`, 'Le colonne di Karnak e un obelisco');
    },
    egtempio() {
      const s = sky([[0, '#122a4a'], [.6, '#4a4f7e'], [1, '#e79a62']]);
      return wrap([s.def], s.svg + stars(46, 12, 110) + `<ellipse cx="200" cy="150" rx="190" ry="70" fill="#ffc870" opacity=".28"/>` + pilone(200, 186, 1.18, '#e3ab5e') + obelisco(102, 190, 112, '#e39a68') + sabbia(184, '#a87b4e', '#8a6240') + [40, 92, 144].map(d => `<g fill="${ORO2}"><path d="M${184 - d},${200 + d * .16} h-24 v-10 h12 v-8 h10Z"/><path d="M${216 + d},${200 + d * .16} h24 v-10 h-12 v-8 h-10Z"/></g>`).join(''), 'Il tempio illuminato di sera, con il viale delle sfingi');
    },
    egvalle() {
      const s = giorno(), porta = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20,0 V-36 H20 V0Z" fill="${ORO2}"/><path d="M-13,0 V-30 H13 V0Z" fill="#3a2a24"/><path d="M-13,0 h26 l5,9 h-36Z" fill="#c79b62"/></g>`;
      return wrap([s.def], s.svg + sole(64, 44, 16) + range(150, [[210, 118, 190], [60, 70, 200], [350, 84, 210]], '#cfa06b') + `<path d="M0,150 L40,118 L96,136 L150,96 L214,126 L276,92 L340,130 L400,108 V240 H0Z" fill="#c18e57"/><path d="M40,118 L58,170 M150,96 L160,168 M276,92 L262,168 M340,130 L350,176" stroke="${OMBRA}" stroke-width="3" opacity=".6"/>` + porta(98, 178, 1) + porta(212, 172, 1.15) + porta(318, 182, .95) + `<path d="M0,192 Q120,176 220,190 T400,186 V240 H0Z" fill="#e9cc9a"/><path d="M170,240 Q196,206 210,184 H222 Q226,210 262,240Z" fill="#f5e2ba"/>`, 'Le porte delle tombe nella montagna');
    },
    eghatshepsut() {
      const s = giorno(), piano = (x, y, w, n) => `<rect x="${x}" y="${y}" width="${w}" height="30" fill="${ORO2}"/>` + Array.from({ length: n }, (_, i) => `<rect x="${(x + 6 + i * (w - 8) / n).toFixed(1)}" y="${y + 6}" width="${((w - 8) / n * .5).toFixed(1)}" height="24" fill="#6b4a33"/>`).join('');
      return wrap([s.def], s.svg + `<path d="M0,20 Q50,44 90,26 T190,30 T290,22 T400,30 V170 H0Z" fill="#c99560"/>${Array.from({ length: 15 }, (_, i) => `<path d="M${12 + i * 28},${34 + (i % 3) * 7} L${8 + i * 28},${128 + (i % 2) * 10}" stroke="${OMBRA}" stroke-width="${4 + i % 3 * 2}" opacity=".5"/>`).join('')}` + piano(110, 98, 180, 16) + piano(70, 130, 260, 22) + piano(30, 164, 340, 28) + `<rect x="0" y="192" width="400" height="48" fill="#e6c48c"/><path d="M186,240 L191,98 H209 L214,240Z" fill="#f4dfb4"/>`, 'Le terrazze del tempio sotto la parete di roccia');
    },
    egcolossi() {
      const s = sky([[0, '#f0a26a'], [1, '#ffe9c0']]);
      return wrap([s.def], s.svg + sole(206, 134, 22) + range(158, [[70, 58, 230], [230, 40, 200], [360, 66, 200]], '#b9805a') + `<rect y="156" width="400" height="84" fill="#7f9a58"/><path d="M0,190 Q160,176 400,192 V240 H0Z" fill="#d9b779"/>` + colosso(110, 202, 1.1) + colosso(290, 202, 1.1) + palma(206, 172, .5), 'I due colossi seduti in mezzo ai campi');
    },
    egmuseo() {
      const s = sky([[0, '#2b3a4a'], [1, '#54687a']]);
      return wrap([s.def], s.svg + `<rect y="190" width="400" height="50" fill="#3a3f46"/><path d="M200,0 L120,200 H280Z M70,0 L20,200 H120Z M330,0 L280,200 H380Z" fill="#fff3cf" opacity=".13"/><rect x="164" y="170" width="72" height="34" fill="#8d8f94"/><rect x="38" y="178" width="60" height="26" fill="#8d8f94"/><rect x="302" y="178" width="60" height="26" fill="#8d8f94"/>` + colosso(198, 172, 1) + `<path d="M50,178 Q48,136 68,130 Q88,136 86,178Z" fill="${ORO}"/><path d="M56,140 Q68,118 80,140 V152 H56Z" fill="${BLU}"/><circle cx="68" cy="144" r="8" fill="${ORO2}"/>` + falco(332, 178, .72), 'Statue illuminate nel buio di un museo');
    },
    egedfu() {
      const s = giorno();
      return wrap([s.def], s.svg + sole(60, 44, 15) + birds(300, 40) + sabbia(182) + pilone(222, 190, 1.5) + falco(86, 222, 1.25), 'Il falco di pietra davanti alla porta di Edfu');
    },
    egkomombo() {
      const s = sky([[0, '#e98d5c'], [1, '#ffe3ad']]), w = water(196, '#7fb0ae', '#3b7480', 91);
      return wrap([s.def, w.def], s.svg + sole(330, 66, 18) + w.svg + `<path d="M0,204 L30,170 H370 L400,204Z" fill="#c79658"/>` + [62, 116, 170, 232, 286, 340].map(x => colonna(x, 172, 70, 20)).join('') + `<rect x="42" y="70" width="148" height="13" fill="${ORO2}"/><rect x="212" y="70" width="148" height="13" fill="${ORO2}"/><path d="M104,226 q14,-12 40,-10 h44 q30,0 58,8 q-30,8 -58,6 h-40 q-30,2 -44,-4Z" fill="#4d6b45"/><circle cx="118" cy="219" r="2.4" fill="#ffd98a"/><path d="M152,216 l5,-6 l5,6 l5,-6 l5,6 l5,-6 l5,6" fill="#3c5637"/>`, 'Il tempio doppio sopra il Nilo, con un coccodrillo');
    },
    egfile() {
      const s = giorno(), w = water(170, '#4c9fb4', '#1f5f7a', 92);
      return wrap([s.def, w.def], s.svg + range(172, [[60, 44, 170], [340, 56, 190]], '#c08e68') + w.svg + isola(182, '#b98a5c') + pilone(168, 168, .82) + [262, 284, 306, 328].map(x => colonna(x, 170, 50, 10)).join('') + `<rect x="252" y="106" width="86" height="8" fill="${ORO2}"/>` + palma(60, 178, .9) + palma(84, 180, .7) + `<g transform="translate(196 216)"><path d="M-44,-6 H46 L36,10 H-34Z" fill="#fff"/><path d="M-44,-6 H46 L43,-1 H-41Z" fill="${ROSSO}"/><path d="M-28,-24 H28 V-20 H-28Z" fill="#f3e4c4"/><path d="M-24,-20 V-6 M24,-20 V-6" stroke="${C.wood}" stroke-width="2"/></g>`, 'Il tempio sull\'isola e la barca che arriva');
    },
    egobelisco() {
      const s = giorno();
      return wrap([s.def], s.svg + sole(330, 42, 15) + `<path d="M0,92 L60,72 L140,88 L230,64 L320,86 L400,70 V240 H0Z" fill="#cf957a"/><path d="M0,128 L90,110 L210,120 L400,104 V240 H0Z" fill="#c07f66"/><path d="M34,226 L300,128 L352,122 L330,146 L78,240Z" fill="#8f5746"/><path d="M50,218 L300,132 L340,126 L322,142 L80,232Z" fill="#e2ab92"/><path d="M50,218 L300,132 L340,126 L304,138 L62,226Z" fill="#f0c4ae"/><path d="M196,170 l8,8 l-4,6 l10,8" stroke="#6d3d31" stroke-width="3" fill="none"/>${[[24, 176], [120, 150], [366, 176], [250, 206]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="9" fill="#a96a55"/>`).join('')}`, 'L\'obelisco ancora sdraiato nella cava di granito');
    },
    egnubia() {
      const s = giorno(), w = water(184, '#5aa9b8', '#266a80', 93), casa = (x, y, c, p) => `<rect x="${x}" y="${y - 46}" width="70" height="46" fill="${c}"/><path d="M${x + 6},${y - 46} Q${x + 35},${y - 84} ${x + 64},${y - 46}Z" fill="${c}"/><path d="M${x + 26},${y} V${y - 24} Q${x + 35},${y - 36} ${x + 44},${y - 24} V${y}Z" fill="${p}"/><path d="M${x + 8},${y - 34} l6,-8 l6,8Z M${x + 50},${y - 34} l6,-8 l6,8Z" fill="${p}"/>`;
      return wrap([s.def, w.def], s.svg + sole(56, 42, 15) + range(176, [[320, 62, 240], [120, 38, 220]], '#d9b07c') + w.svg + `<path d="M0,190 Q90,166 200,172 T400,178 V194 H0Z" fill="#5f8c55"/>` + casa(66, 180, '#4f9fc4', '#fff3d6') + casa(152, 178, '#f0c46a', '#2f7f97') + casa(238, 180, '#e98d6a', '#fff3d6') + palma(42, 186, 1) + palma(340, 186, 1.15) + palma(368, 188, .85) + feluca(110, 218, .4), 'Le case colorate e le palme sull\'isola');
    },
    egfeluca() {
      const s = sky([[0, '#5d4b86'], [.55, '#ee8a5c'], [1, '#ffd48e']]), w = water(158, '#e59a6c', '#5c5584', 94);
      return wrap([s.def, w.def], s.svg + sole(90, 136, 20) + range(160, [[60, 34, 190], [230, 46, 260], [370, 30, 160]], '#7d5570') + w.svg + feluca(230, 206, 1.05) + feluca(76, 178, .42) + feluca(346, 176, .36), 'Una feluca al tramonto sul Nilo');
    },
    egmercato() {
      const s = sky([[0, '#1d2b48'], [1, '#6a4a6a']]), tenda = (x, c) => `<path d="M${x},84 H${x + 92} L${x + 100},110 H${x - 8}Z" fill="${c}"/>${[0, 2].map(i => `<path d="M${x + 14 + i * 26},84 H${x + 34 + i * 26} L${x + 36 + i * 28},110 H${x + 10 + i * 28}Z" fill="#fff3d6" opacity=".85"/>`).join('')}<rect x="${x}" y="110" width="92" height="72" fill="#3a2a30"/>`, sacco = (x, c) => `<path d="M${x - 18},214 Q${x - 22},186 ${x - 14},180 H${x + 14} Q${x + 22},186 ${x + 18},214Z" fill="#d8bd92"/><path d="M${x - 14},180 Q${x},150 ${x + 14},180Z" fill="${c}"/>`;
      return wrap([s.def], s.svg + stars(20, 14, 60) + tenda(20, ROSSO) + tenda(154, BLU) + tenda(288, '#c98a2c') + `<rect y="182" width="400" height="58" fill="#8a6a50"/>` + [66, 134, 200, 266, 334].map(x => `<path d="M${x},0 V58" stroke="#caa" stroke-width="1"/><path d="M${x - 8},66 Q${x},48 ${x + 8},66 L${x},82Z" fill="#ffcf73"/>`).join('') + sacco(48, '#c8391f') + sacco(98, '#e0a526') + sacco(150, '#6d8c3a') + sacco(206, '#7a3a63') + sacco(258, '#d9722c') + sacco(310, '#8c4a26') + sacco(358, '#e8c84a'), 'Sacchi di spezie e lanterne al mercato');
    },
    egtreno() {
      const s = giorno(), w = water(196, '#5aa9b8', '#266a80', 95);
      return wrap([s.def, w.def], s.svg + sole(338, 44, 16) + range(140, [[80, 50, 220], [250, 36, 220], [370, 54, 180]], '#d9b07c') + `<rect y="138" width="400" height="60" fill="#7fa35d"/>` + palma(40, 150, .9) + palma(210, 146, .7) + palma(372, 150, .9) + `<rect y="176" width="400" height="7" fill="#7c6a55"/><g><rect x="-10" y="136" width="118" height="36" rx="4" fill="#f2ede1"/><rect x="112" y="136" width="118" height="36" rx="4" fill="#f2ede1"/><path d="M234,136 H318 Q346,140 354,172 H234Z" fill="#f2ede1"/><path d="M-10,160 H108 V166 H-10Z M112,160 H230 V166 H112Z M234,160 H351 L353,166 H234Z" fill="${BLU}"/>${[6, 32, 58, 84, 122, 148, 174, 200, 244, 270, 296].map(x => `<rect x="${x - 4}" y="143" width="18" height="12" rx="2" fill="#35566a"/>`).join('')}${[14, 84, 134, 206, 256, 326].map(x => `<circle cx="${x}" cy="174" r="5" fill="#333"/>`).join('')}</g>` + w.svg + feluca(300, 226, .34), 'Il treno che corre lungo il Nilo');
    }
  };
};
