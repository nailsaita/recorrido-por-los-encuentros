/* =====================================================================
   LA OTRA POSTAL · Bariloche 1999
   Se raspa la postal turística y abajo aparece la ciudad que no se vende.
   Los textos están acá arriba: se cambian sin tocar el resto.
   ===================================================================== */
{
'use strict';
/* caja: [x, y, ancho, alto] sobre una postal de 360 x 460 */
const HALLAZGOS = [
  { id: 'hotel', caja: [12, 196, 164, 116], pista: '¿Quién tiende las camas del gran hotel?', t: 'Las que sostienen el turismo', x: 'Alguien tiende cada cama, cocina y limpia. Muchas de las que hacen ese trabajo viven en los barrios del Alto.', f: ['Al Margen', 'https://almargen.org.ar/2023/10/31/una-investigacion-demuestra-que-las-mujeres-ganan-menos-que-los-hombres-en-restoranes-y-hoteles/'] },
  { id: 'alto', caja: [12, 72, 164, 116], pista: '¿Qué hay allá arriba, donde no llega la excursión?', t: 'Los barrios del Alto', x: 'En los noventa, más de 300 familias fueron trasladadas a un loteo lejos del centro: las 34 Hectáreas. Ese Bariloche no salía en ninguna postal.', f: ['Al Margen', 'https://almargen.org.ar/2015/06/19/cuando-vivir-solo-cuesta-vida/'] },
  { id: 'taller', caja: [184, 72, 164, 116], pista: 'Esos días, ¿en qué escuela se aprendió más?', t: 'Las escuelas, llenas de talleres', x: 'Hubo 32 talleres con las aulas repletas. Se habló de trabajo, de violencia, de pueblos originarios y del triple crimen de Cipolletti.', f: ['Canal Abierto', 'https://canalabierto.com.ar/2023/10/11/unificado-y-plurinacional-el-36-encuentro-llega-a-bariloche/'] },
  { id: 'lago', caja: [12, 322, 336, 118], pista: '¿Quiénes estaban en este lago mucho antes que las postales?', t: 'La bienvenida, en mapuzungun', x: 'Abrió el Encuentro Lucerinda Cañumil, lonko del paraje Chenqueniyeun. Habló en la lengua de su pueblo, en el salón de Bomberos Voluntarios.', f: ['Al Margen', 'https://almargen.org.ar/la-euforia-de-ser-anfitrionas/'] },
  { id: 'marcha', caja: [184, 196, 164, 116], pista: '¿Qué se escucha en el Centro Cívico?', t: 'Los tambores de la marcha', x: 'Salieron unas 5.000 de la Escuela 16 y llegaron cerca de 7.000 al Centro Cívico. Otra crónica cuenta diez mil.', f: ['Diario Río Negro', 'https://www.rionegro.com.ar/?p=5466'] },
];
const FRASES = ['El paisaje es un derecho', 'Acá también vivimos nosotras', 'Esta postal no se vende'];
const ANCHO = 360, ALTO = 460, ALCANZA = .74;

/* ---------- dibujo ---------- */
const PIEL = ['#b97a53', '#f0c6a0', '#6e4128', '#d79a6c', '#8f5a3a', '#e6b48c'], PELO = ['#1c1520', '#3b2418', '#6b3f22', '#d9d9de', '#8f2f3c', '#171214'], ROPA = ['#e8486f', '#7a4bc2', '#ffb52e', '#2f8f9d', '#ff7a45', '#3f5f9a', '#d94f9a', '#2fa35a'];
const n = v => +(+v).toFixed(1), azar = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const r = (x, y, w, h, c, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${c}" ${e}/>`, p = (d, c, e = '') => `<path d="${d}" fill="${c}" ${e}/>`, o = (x, y, q, c, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(q)}" fill="${c}" ${e}/>`, l = (d, c, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const txt = (t, x, y, z, c, e = '') => `<text x="${x}" y="${y}" font-family="Caveat Brush,Barlow,cursive" font-size="${z}" fill="${c}" text-anchor="middle" dominant-baseline="central" ${e}>${t}</text>`;
/* una persona de la cintura para arriba o entera; base en (x, y) */
const per = (x, y, k, q, { piel, pelo, ropa, brazos = '', encima = '', estilo } = {}) => {
  const s = piel || PIEL[q() * 6 | 0], h = pelo || PELO[q() * 6 | 0], c = ropa || ROPA[q() * 8 | 0], t = estilo ?? (q() * 4 | 0), g = [`<g transform="translate(${n(x)} ${n(y)}) scale(${k})">`];
  if (t === 0) g.push(p('M-8.500 -34q8.500 -11 17 0l2 15h-21z', h)); if (t === 1) g.push(o(0, -36, 10, h)); if (t === 2) g.push(o(0, -45, 4.500, h));
  if (brazos === 'arriba') g.push(l('M-7 -21L-13 -40', s, 4), l('M7 -21L13 -40', s, 4)); if (brazos === 'uno') g.push(l('M7 -21L13 -41', s, 4));
  g.push(p('M-10 0q-1 -25 10 -25t10 25z', c), r(-2.500, -28, 5, 5, s), o(0, -33, 6.800, s), p(t === 3 ? 'M-7.200 -33a7.200 7.200 0 0 1 14.400 0q-7 -4 -14.400 0z' : 'M-7.200 -33a7.200 7.200 0 0 1 14.400 0q-3 -4 -7.400 -3.500t-7 3.500z', h), o(-2.400, -32.500, 1, '#241620'), o(2.400, -32.500, 1, '#241620'), l('M-2.200 -29.300q2.200 1.800 4.400 0', '#7a2a35', 1));
  return g.join('') + encima + '</g>';
};
const pino = (x, y, k, c = '#2f5f4a') => `<g transform="translate(${x} ${y}) scale(${k})">` + r(-1.5, -5, 3, 6, '#5b3b28') + p('M0 -34L-11 -4H11Z M0 -42L-8 -18H8Z', c) + '</g>';
const svg = (w, h, d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${d}</svg>`;

/* la que venden */
function turistica() {
  const copo = azar(11);
  return svg(ANCHO, ALTO, `<defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="#3f9be0"/><stop offset="1" stop-color="#d3f0fb"/></linearGradient><linearGradient id="a" x2="0" y2="1"><stop stop-color="#2f8fc8"/><stop offset="1" stop-color="#0f5b94"/></linearGradient></defs>`
    + r(0, 0, ANCHO, ALTO, 'url(#c)')
    + p('M0 150L46 92L74 118L112 66L160 128L196 88L236 132L288 74L330 118L360 92V220H0Z', '#8fb4d2') + p('M112 66L90 97l12 -5 9 9 9 -9 15 9Z M288 74l-24 31 14 -6 10 10 9 -10 15 7Z M46 92L30 112l10 -3 7 7 12 -7Z M196 88l-16 20 10 -2 8 6 15 -5Z', '#fff')
    + p('M0 184Q70 120 180 158T360 130V320H0Z', '#f5fbff') + p('M0 210Q90 160 190 190T360 170V320H0Z', '#dfeefa')
    /* pista de esquí */
    + l('M200 176Q260 138 348 142', '#b9d3e6', 2) + r(300, 106, 3, 50, '#6b4a32') + r(258, 92, 88, 24, '#c8303f', 'rx="3"')
    + `<g transform="translate(226 160) rotate(-10)">` + l('M-17 4H19q4 0 5 -3', '#ffcb3d', 3) + p('M-6 2l3 -15 9 -2 3 17z', '#2f4f9a') + p('M-6 -12q2 -14 9 -14t7 12z', '#e8486f') + o(4, -31, 6, '#f0c6a0') + p('M-3 -32a7 7 0 0 1 14 0z', '#ffcb3d') + l('M9 -20L18 -14L16 3M-3 -20L-12 -14L-15 3', '#33204f', 2) + '</g>'
    /* aerosilla */
    + l('M0 102L176 142', '#4f6a80', 1.3) + [[38, 110.600], [88, 122], [138, 133.400]].map(([x, y]) => l(`M${x} ${y}v12`, '#4f6a80', 1.3) + p(`M${x - 8} ${y + 12}h16v3h-16z`, '#c8303f') + o(x - 3, y + 7, 3, '#f0c6a0') + o(x + 4, y + 7, 3, '#d79a6c')).join('')
    + [[20, 186, .9], [62, 178, .7], [158, 186, .8], [340, 184, .9], [196, 196, .7]].map(a => pino(...a)).join('')
    /* gran hotel */
    + r(22, 226, 142, 82, '#e9cfa6') + p('M12 230L44 196H142L174 230Z', '#a8452f') + p('M68 230L93 200L118 230Z', '#c9a06a') + Array.from({ length: 14 }, (_, i) => r(30 + i % 7 * 19, 240 + (i / 7 | 0) * 24, 11, 15, '#ffe9a8', 'stroke="#7a4a2a" stroke-width="1.5"')).join('') + r(82, 284, 22, 24, '#7a4a2a')
    /* centro cívico */
    + r(196, 252, 146, 56, '#a59a8f') + Array.from({ length: 36 }, (_, i) => r(198 + i % 12 * 12, 254 + (i / 12 | 0) * 18, 10, 8, i % 3 ? '#b8ada0' : '#90857a', 'rx="2"')).join('') + p('M190 254L206 226H332L348 254Z', '#5f4334') + [222, 252, 282, 312].map(x => p(`M${x - 8} 308v-20a8 8 0 0 1 16 0v20z`, '#3d332e') + p(`M${x - 7} 250l7 -13 7 13z`, '#d6b88a')).join('') + r(254, 200, 28, 60, '#b0a498') + p('M249 203L268 172L287 203Z', '#4f7a5a') + o(268, 220, 8.500, '#fff8ea', 'stroke="#5f4334" stroke-width="1.5"') + l('M268 220v-5M268 220l4 2', '#33204f', 1.600)
    + p('M0 306Q180 296 360 306V330H0Z', '#7fae5c')
    /* lago */
    + r(0, 318, ANCHO, 142, 'url(#a)') + Array.from({ length: 22 }, (_, i) => l(`M${n(copo() * 330)} ${n(330 + copo() * 104)}h${n(10 + copo() * 22)}`, '#9fdcf5', 1.500, 'opacity=".6"')).join('')
    + `<g transform="translate(236 372)">` + p('M-52 6H58L44 28H-42Z', '#fff') + r(-32, -12, 62, 18, '#f5fbff') + [-25, -10, 5, 18].map(x => r(x, -7, 9, 8, '#2f6fb0')).join('') + r(-51, 11, 105, 4, '#c8303f') + l('M34 -12V-34', '#6b4a32', 2) + p('M34 -34l18 6 -18 6z', '#ffcb3d') + '</g>'
    + p('M0 424Q70 404 150 430T210 460H0Z', '#e9d3a0') + p('M0 418Q70 398 150 426', '#fff', 'opacity=".7"') + `<g transform="translate(72 394)">` + p('M-34 30q-6 -44 14 -48t32 8q14 30 6 40z', '#b5713a') + p('M-10 30q-6 -34 6 -40t16 40z', '#fff8ea') + o(0, -22, 17, '#fff8ea') + p('M-17 -26q-10 2 -8 22 8 4 11 -12z M17 -26q10 2 8 22 -8 4 -11 -12z', '#8a4f28') + o(-6, -24, 2.200, '#241620') + o(6, -24, 2.200, '#241620') + p('M-4 -17h8l-4 5z', '#241620') + r(-9, -4, 18, 13, '#a8452f', 'rx="5"') + p('M-1.500 -2h3v3h3v3h-3v3h-3v-3h-3v-3h3z', '#fff') + '</g>'
    + Array.from({ length: 30 }, () => o(copo() * 360, copo() * 300, .8 + copo() * 1.700, '#fff', 'opacity=".9"')).join('')
    + `<rect x="5" y="5" width="350" height="450" fill="none" stroke="#fff" stroke-width="10"/>`);
}

/* la otra: cinco fotos pegadas en un cartón */
const ESCENAS = {
  alto: q => r(0, 0, 164, 116, '#f6c58f') + p('M0 50L30 26L56 44L92 18L128 42L164 24V116H0Z', '#9a86b0') + p('M0 66Q80 40 164 60V116H0Z', '#a98a58') + p('M0 92Q80 78 164 92V116H0Z', '#8f7145') + l('M6 40H160M34 40V74M118 40V72', '#4a3a3a', 1.200)
    + [[10, 58, '#d98f66'], [48, 50, '#7fb0a0'], [90, 54, '#e0b85a'], [128, 58, '#b97a9a']].map(([x, y, c], i) => r(x, y, 27, 21, c) + p(`M${x - 3} ${y + 1}l${i % 2 ? '4 -8h25l4 8' : '16.5 -11l16.500 11'}z`, '#6f6a72') + r(x + 4, y + 7, 7, 7, '#ffe9a8') + r(x + 16, y + 8, 7, 13, '#5b3b28') + r(x + 20, y - 13, 3, 9, '#4a4450') + o(x + 23, y - 17, 3.500, '#fff', 'opacity=".7"') + o(x + 27, y - 22, 4.500, '#fff', 'opacity=".5"')).join('')
    + l('M58 88Q86 94 112 86', '#4a3a3a', 1.200) + [[64, '#e8486f'], [76, '#fff'], [88, '#7a4bc2'], [99, '#ffcb3d']].map(([x, c]) => r(x, 90, 8, 10, c)).join('') + per(28, 115, .95, q, { estilo: 0, ropa: '#e8486f', brazos: 'uno' }) + per(50, 116, .66, q, { estilo: 2, ropa: '#ffb52e' }) + per(134, 115, .95, q, { estilo: 1, ropa: '#2f8f9d' }),
  taller: q => r(0, 0, 164, 116, '#f3dcae') + r(0, 84, 164, 32, '#b98a5a') + r(38, 8, 88, 40, '#8a5a3a', 'rx="2"') + r(42, 12, 80, 32, '#2f5f45') + txt('TALLER', 82, 22, 13, '#fffdf6') + txt('Mujer y trabajo', 82, 35, 10.500, '#ffe39a') + r(6, 14, 24, 28, '#bfe3f5', 'stroke="#8a5a3a" stroke-width="3"') + r(134, 14, 24, 28, '#bfe3f5', 'stroke="#8a5a3a" stroke-width="3"')
    + [[18, 82, .74], [44, 77, .7], [70, 75, .68], [96, 75, .68], [122, 77, .7], [147, 82, .74], [30, 115, .98], [64, 117, 1], [100, 117, 1], [135, 115, .98]].map(([x, y, k], i) => per(x, y, k, q, { brazos: i === 4 || i === 7 ? 'uno' : '' })).join(''),
  hotel: q => r(0, 0, 164, 116, '#d8c3dd') + r(0, 92, 164, 24, '#8a6a5a') + r(104, 10, 46, 42, '#bfe3f5', 'stroke="#fff8ea" stroke-width="4"') + p('M106 50V38l12 -14 9 10 8 -8 13 14v10z', '#7d9ab8') + r(8, 50, 7, 48, '#6b4a32') + r(12, 68, 88, 26, '#fff8ea') + p('M12 70q44 -12 88 0v12q-44 -8 -88 0z', '#f0f4fb') + r(14, 60, 28, 13, '#fff', 'rx="5" stroke="#d6cde0"')
    + `<g transform="translate(88 104)">` + per(0, 0, 1.450, q, { piel: '#b97a53', pelo: '#1c1520', ropa: '#5f8fb0', estilo: 2, encima: p('M-6 -22h12l3 22h-18z', '#fff8ea') + l('M-8 -18L-20 -14M7 -18L-8 -10', '#b97a53', 4) }) + p('M-50 -24Q-34 -38 -22 -22L-18 -12Q-36 -18 -52 -12Z', '#fff') + '</g>' + r(122, 70, 32, 30, '#9a8fa8') + r(125, 62, 26, 7, '#fff', 'rx="2"') + r(125, 55, 26, 7, '#ffd6e0', 'rx="2"') + o(128, 103, 4, '#33204f') + o(149, 103, 4, '#33204f') + per(144, 60, .01, q),
  marcha: q => r(0, 0, 164, 116, '#f7b27a') + p('M0 46L26 22L50 42L82 14L120 44L146 24L164 38V70H0Z', '#8d7aa8') + r(8, 42, 148, 36, '#a59a8f') + p('M2 44L16 26H148L162 44Z', '#5f4334') + r(70, 12, 22, 40, '#b0a498') + p('M66 14L81 -6L96 14Z', '#4f7a5a') + o(81, 24, 6.500, '#fff8ea') + [30, 54, 108, 132].map(x => p(`M${x - 7} 78v-16a7 7 0 0 1 14 0v16z`, '#3d332e')).join('') + r(0, 76, 164, 40, '#8d8794')
    + Array.from({ length: 9 }, (_, i) => per(10 + i * 18, 86 + q() * 4, .62, q, { brazos: i % 2 ? 'arriba' : 'uno' })).join('') + r(22, 48, 120, 18, '#7a3fc0', 'rx="2" stroke="#fffdf6" stroke-width="1.500"') + txt('14° ENCUENTRO', 82, 57.5, 15, '#fffdf6')
    + [26, 82, 138].map((x, i) => per(x, 117, .98, q, { estilo: i, encima: o(0, -9, 11, ['#c8303f', '#ffb52e', '#2f8f9d'][i]) + o(0, -9, 8, '#fff4df') + l('M-15 -25L-4 -12M15 -25L4 -12', '#6b4a32', 2.200) })).join('') + [54, 110].map(x => per(x, 115, .9, q, { brazos: 'arriba' })).join(''),
  lago: q => r(0, 0, 336, 118, '#f4d9a0') + p('M0 52L40 24L78 46L124 12L176 46L214 22L262 48L304 20L336 40V66H0Z', '#7d86b0') + r(0, 58, 336, 26, '#3f86b0') + Array.from({ length: 12 }, (_, i) => l(`M${10 + i * 28} ${64 + i % 3 * 6}h14`, '#a8dcf0', 1.400)).join('') + p('M0 82Q168 70 336 82V118H0Z', '#a98a58')
    + r(20, 16, 3, 92, '#6b4a32') + r(23, 17, 54, 36, '#1c1520') + r(23, 21, 54, 9.500, '#2f6fc0') + r(23, 30.500, 54, 9.500, '#2f9a4f') + r(23, 40, 54, 9.500, '#d8303f') + l('M25 19h50M25 51h50', '#fff', 1.500, 'stroke-dasharray="1.500 4"') + o(50, 35, 9, '#ffd23d') + l('M41 35h18M50 26v18', '#1c1520', 1.300)
    + [100, 126, 154, 184, 214, 242, 270, 300, 322].map((x, i) => per(x, 99 + Math.abs(i - 4) * 2.400, .86, q)).join('')
    + `<g transform="translate(166 108)"><ellipse cx="0" cy="2" rx="27" ry="8" fill="#5b3b28"/>` + p('M-27 -4q0 16 27 16t27 -16z', '#8a5a3a') + `<ellipse cx="0" cy="-4" rx="27" ry="9.500" fill="#fff4df"/>` + l('M-27 -4H27M0 -13.500V5.500', '#c8303f', 1.800) + o(-13, -8, 2.200, '#2f6fc0') + o(13, -8, 2.200, '#2f6fc0') + o(-13, .5, 2.200, '#2f6fc0') + o(13, .5, 2.200, '#2f6fc0') + '</g>',
};
function laOtra() {
  const q = azar(77), giro = { alto: -1.200, taller: 1.100, hotel: .9, marcha: -1, lago: -.4 };
  return svg(ANCHO, ALTO, r(0, 0, ANCHO, ALTO, '#4b2a7a') + Array.from({ length: 90 }, () => o(q() * 360, q() * 460, .8 + q(), '#7a55ad', 'opacity=".6"')).join('') + txt('Bariloche', 180, 29, 40, '#ffcb3d') + txt('la otra postal', 180, 57, 19, '#fff4df')
    + HALLAZGOS.map(h => { const [x, y, w, a] = h.caja; return `<g transform="rotate(${giro[h.id]} ${x + w / 2} ${y + a / 2})">` + r(x - 1, y - 1, w + 2, a + 2, '#fffdf6', 'rx="2"') + `<svg x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${a - 8}" viewBox="0 0 ${w} ${a}" preserveAspectRatio="xMidYMid slice">` + ESCENAS[h.id](q) + '</svg></g>'; }).join(''));
}
/* los carteles de la postal turística se escriben aparte, para que usen la letra del juego: [texto, x, y, tamaño, color, borde] */
const CARTELES = [['Bariloche', 180, 32, 46, '#c8303f', 7], ['Recuerdo de la «Suiza argentina»', 180, 62, 16, '#1f4f8a', 4], ['ESCUELA DE ESQUÍ', 302, 105, 11.5, '#fff', 0], ['GRAN HOTEL', 93, 219, 13, '#7a2a1a', 0]];
const escribir = i => { const c = document.createElement('canvas'); c.width = ANCHO * 2; c.height = ALTO * 2; const x = c.getContext('2d'); x.scale(2, 2); if (i) x.drawImage(i, 0, 0, ANCHO, ALTO); else { x.fillStyle = '#8fc4e6'; x.fillRect(0, 0, ANCHO, ALTO); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const [t, a, b, z, k, w] of CARTELES) { x.font = `${z}px "Caveat Brush", Barlow, sans-serif`; if (w) { x.strokeStyle = '#fff'; x.lineWidth = w; x.strokeText(t, a, b); } x.fillStyle = k; x.fillText(t, a, b); } return c; };
const foto = t => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t); });

const CSS = `#otra{max-width:420px;margin:0 auto;text-align:center}#otra .po{position:relative;width:min(100%,calc(41vh * .7826),380px);min-width:190px;margin:0 auto;aspect-ratio:360/460;border-radius:5px;box-shadow:0 8px 22px #33204f55;background:#4b2a7a;overflow:hidden}#otra .po>svg,#otra .po>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#otra canvas{touch-action:none;cursor:grab}#otra canvas:focus-visible{outline:4px solid #ffc72e;outline-offset:-4px}
#otra .cuantas{display:flex;justify-content:center;gap:7px;margin:8px 0 0}#otra .cuantas i{width:13px;height:13px;border-radius:50%;border:2px solid #6a35a8;transition:background .3s}#otra .cuantas i.ya{background:#6a35a8}
#otra .dice{min-height:164px;padding-top:2px}#otra .dice h3{margin:4px 0;font:400 25px/1.1 "Caveat Brush",Barlow,sans-serif;color:#b3164a}#otra .dice p{margin:3px 0 7px;font-size:16px;line-height:1.32}#otra .dice .pi{font:400 24px/1.15 "Caveat Brush",Barlow,sans-serif;color:#5a2494}#otra .dice .ay{font-size:16px}#otra .dice .fu{font-size:14px}#otra .dice>:last-child{scroll-margin-bottom:26px}#otra .elige{display:flex;flex-direction:column;gap:8px;align-items:center}
#otra .sello{position:absolute;right:4%;top:1.5%;width:23%;transform:rotate(12deg);pointer-events:none;animation:sella .35s cubic-bezier(.2,1.6,.5,1)}#otra .lema{position:absolute;left:0;right:0;bottom:.8%;margin:0 auto;width:max-content;max-width:94%;white-space:nowrap;padding:3px 14px 5px;background:#ffcb3d;color:#33204f;font:400 clamp(16px,4.5vw,23px)/1.1 "Caveat Brush",Barlow,sans-serif;transform:rotate(-2deg);animation:sella .35s}
@keyframes sella{from{transform:scale(1.9) rotate(20deg);opacity:0}}@media (min-width:760px) and (max-height:820px){#otra{max-width:760px;display:grid;grid-template-columns:auto 1fr;gap:0 26px;align-items:center;text-align:left}#otra .po{grid-row:1/3;width:min(285px,calc(60vh * .7826))}#otra .cuantas{justify-content:flex-start;align-self:end}#otra .dice{align-self:start}#otra .elige{align-items:flex-start}}@media (prefers-reduced-motion:reduce){#otra *{animation:none!important}}`;

/* j: dónde va · gana(): se llama al final · ayuda(hay): avisa si el botón de ayuda sirve en ese momento · devuelve la función de ayuda */
function jugar(j, d, gana, { S = window.motor?.S, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, ayuda = () => {} } = {}) {
  if (!document.getElementById('otra-css')) { const s = document.createElement('style'); s.id = 'otra-css'; s.textContent = CSS; document.head.append(s); }
  j.innerHTML = `<div id="otra"><div class="po">${laOtra()}<canvas width="720" height="920" tabindex="0" role="img" aria-label="Postal turística de Bariloche. Con las flechas del teclado movés la moneda y raspás."></canvas></div><div class="cuantas" role="img" aria-label="0 de 5 encontradas">${'<i></i>'.repeat(5)}</div><div class="dice" aria-live="polite"></div></div>`;
  const caja = j.firstChild, po = caja.firstChild, cv = po.lastChild, x = cv.getContext('2d'), dice = caja.lastChild, pts = caja.children[1];
  const masc = document.createElement('canvas'); masc.width = ANCHO; masc.height = ALTO; const m = masc.getContext('2d'); m.lineCap = m.lineJoin = 'round';
  const chico = document.createElement('canvas'); chico.width = 90; chico.height = 115; const ch = chico.getContext('2d', { willReadFrequently: true });
  const van = new Set(), abriendo = [], copos = []; let tapa, moneda = null, abajo = false, leyendo = false, fin = false, luz = 0, ult = 0, mira = 0, son = 0, raspo = false;
  const falta = () => HALLAZGOS.find(h => !van.has(h.id)), bip = (...a) => S?.nota?.(...a);
  /* en pantallas chicas, que el botón quede siempre a la vista */
  const aLaVista = () => dice.lastElementChild.scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
  const pista = () => { leyendo = false; ayuda(true); const h = falta(); dice.innerHTML = `<p class="pi"></p><p class="ay"></p>`; dice.firstChild.textContent = h.pista; dice.lastChild.textContent = van.size ? 'Buscalo en la postal y raspá ahí.' : calmo ? 'Buscalo en la postal y raspá ahí con el dedo.' : `Buscalo en la postal y raspá con el ${matchMedia('(pointer:coarse)').matches ? 'dedo' : 'mouse'}. Lo que dejás a medias se vuelve a tapar.`; };
  const contar = h => {
    leyendo = true; ayuda(false); abajo = false; moneda = null; const ultima = van.size === HALLAZGOS.length; dice.innerHTML = `<h3></h3><p><span></span> <small>Fuente: <a target="_blank" rel="noopener"></a>.</small></p><button class="pri"></button>`; const [t, c, b] = dice.children, f = c.lastElementChild; t.textContent = h.t; c.firstElementChild.textContent = h.x; f.firstElementChild.textContent = h.f[0]; f.firstElementChild.href = h.f[1]; b.textContent = ultima ? 'Terminar mi postal' : 'Seguir raspando'; b.onclick = ultima ? elegir : e => { pista(); if (!e.detail) cv.focus({ preventScroll: true }); }; aLaVista();
  };
  const hallar = h => { van.add(h.id); abriendo.push({ h, k: 0 }); [...pts.children].forEach((i, k) => i.classList.toggle('ya', k < van.size)); pts.setAttribute('aria-label', `${van.size} de 5 encontradas`); S?.sube?.(); for (let i = 0; i < 26; i++) copo(h.caja[0] + Math.random() * h.caja[2], h.caja[1] + Math.random() * h.caja[3]); contar(h); };
  const elegir = () => {
    fin = true; ayuda(false); abriendo.push({ h: { caja: [0, 0, ANCHO, ALTO] }, k: 0 }); dice.innerHTML = '<p class="pi">¿Qué le escribís a tu postal?</p><div class="elige"></div>';
    for (const f of FRASES) { const b = document.createElement('button'); b.textContent = f; b.onclick = () => { dice.innerHTML = '<h3>Esta es tu postal</h3><p>Así quisieron mostrarla quienes organizaron el Encuentro de 1999: una ciudad con trabajadoras, barrios y pueblo mapuche, y no solo nieve y chocolate.</p><button class="pri">Ganar mi insignia</button>'; const fi = dice.lastChild; fi.onclick = () => { fi.remove(); dice.style.minHeight = 0; gana?.(); }; fi.focus({ preventScroll: true }); aLaVista(); po.insertAdjacentHTML('beforeend', `<svg class="sello" style="inset:auto 3% auto auto;top:1.5%;width:23%;height:auto" viewBox="0 0 100 100" aria-hidden="true">${`<circle cx="50" cy="50" r="44" fill="none" stroke="#fff4df" stroke-width="4"/><circle cx="50" cy="50" r="35" fill="none" stroke="#fff4df" stroke-width="2"/>` + txt('OCTUBRE', 50, 38, 15, '#fff4df') + txt('1999', 50, 58, 26, '#fff4df')}</svg><p class="lema"></p>`); po.lastChild.textContent = f; cv.hidden = true; cv.style.display = 'none'; bip(196, .12, .25); }; dice.lastChild.append(b); } aLaVista();
  };
  const copo = (a, b) => { if (!calmo && copos.length < 160) copos.push({ x: a, y: b, vx: (Math.random() - .5) * 90, vy: -40 - Math.random() * 50, t: .8, g: Math.random() * 6, c: ['#fff', '#d3f0fb', '#8fb4d2', '#f5fbff'][Math.random() * 4 | 0] }); };
  const raspar = (a, b) => { const [A, B] = moneda || [a, b]; m.strokeStyle = '#000'; m.lineWidth = 34; m.beginPath(); m.moveTo(A, B); m.lineTo(a + .01, b); m.stroke(); moneda = [a, b]; raspo = true; copo(a + (Math.random() - .5) * 30, b); if (performance.now() - son > 90) { son = performance.now(); bip(150 + Math.random() * 70, .04, .035); } };
  const donde = e => { const q = cv.getBoundingClientRect(); return [(e.clientX - q.left) * ANCHO / q.width, (e.clientY - q.top) * ALTO / q.height]; };
  cv.addEventListener('pointerdown', e => { if (leyendo || fin) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} abajo = true; moneda = null; raspar(...donde(e)); });
  cv.addEventListener('pointermove', e => { if (abajo && !leyendo && !fin) raspar(...donde(e)); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(t, () => { abajo = false; moneda = null; });
  cv.addEventListener('keydown', e => { const v = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (!v || leyendo || fin) return; e.preventDefault(); const [a, b] = moneda || [180, 190]; raspar(Math.max(8, Math.min(352, a + v[0])), Math.max(8, Math.min(452, b + v[1]))); });
  const medir = () => {
    ch.clearRect(0, 0, 90, 115); ch.drawImage(masc, 0, 0, 90, 115); const D = ch.getImageData(0, 0, 90, 115).data;
    for (const h of HALLAZGOS) { if (van.has(h.id)) continue; const [a, b, w, k] = h.caja.map(v => v / 4 | 0); let s = 0; for (let i = b; i < b + k; i++) for (let q = a; q < a + w; q++) if (D[(i * 90 + q) * 4 + 3] > 110) s++; if (s / (w * k) > ALCANZA) return hallar(h); }
  };
  const vuelta = t => {
    if (!caja.isConnected) return; requestAnimationFrame(vuelta); if (!tapa) return; const dt = Math.min(.05, (t - ult) / 1000 || 0); ult = t;
    /* la nieve vuelve sobre lo que quedó a medias; lo encontrado queda abierto */
    if (!calmo && !leyendo && !fin && !abajo && van.size < 5) { luz += dt; if (luz > .12) { luz = 0; m.globalCompositeOperation = 'destination-out'; m.fillStyle = 'rgba(0,0,0,.035)'; m.fillRect(0, 0, ANCHO, ALTO); m.globalCompositeOperation = 'source-over'; m.fillStyle = '#000'; for (const h of HALLAZGOS) if (van.has(h.id) && !abriendo.some(q => q.h === h)) m.fillRect(h.caja[0] - 4, h.caja[1] - 4, h.caja[2] + 8, h.caja[3] + 8); } }
    for (const q of [...abriendo]) { q.k = calmo ? 1 : Math.min(1, q.k + dt * 1.700); const [a, b, w, h] = q.h.caja; m.save(); m.beginPath(); m.rect(a - 4, b - 4, w + 8, h + 8); m.clip(); m.fillStyle = '#000'; m.beginPath(); m.arc(a + w / 2, b + h / 2, q.k * Math.hypot(w, h) * .56, 0, 7); m.fill(); m.restore(); if (q.k === 1) abriendo.splice(abriendo.indexOf(q), 1); }
    x.globalCompositeOperation = 'source-over'; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 720, 920); x.drawImage(tapa, 0, 0, 720, 920); x.globalCompositeOperation = 'destination-out'; x.drawImage(masc, 0, 0, 720, 920); x.globalCompositeOperation = 'source-over'; x.setTransform(2, 0, 0, 2, 0, 0);
    if (guia && performance.now() < guia.h) { const [a, b, w, h] = guia.c; x.strokeStyle = '#ffcb3d'; x.lineWidth = 5; x.setLineDash([12, 8]); x.lineDashOffset = -t / 40; x.strokeRect(a + 3, b + 3, w - 6, h - 6); x.setLineDash([]); }
    for (let i = copos.length; i--;) { const c = copos[i]; c.t -= dt; c.vy += 420 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.t <= 0) { copos.splice(i, 1); continue; } x.save(); x.translate(c.x, c.y); x.rotate(c.g + c.t * 6); x.globalAlpha = Math.min(1, c.t * 2); x.fillStyle = c.c; x.fillRect(-3, -2, 6, 4); x.restore(); }
    if (moneda && !leyendo && !fin) { const [a, b] = moneda; x.fillStyle = '#9a6a1a'; x.beginPath(); x.arc(a + 1, b + 2, 14, 0, 7); x.fill(); x.fillStyle = '#ffcb3d'; x.beginPath(); x.arc(a, b, 14, 0, 7); x.fill(); x.strokeStyle = '#c98a1a'; x.lineWidth = 2; x.beginPath(); x.arc(a, b, 10, 0, 7); x.stroke(); }
    if (raspo && !leyendo && !fin && t - mira > 120) { mira = t; raspo = false; medir(); }
  };
  let guia = null; pista(); (document.fonts?.load ? document.fonts.load('20px "Caveat Brush"').catch(() => {}) : Promise.resolve()).then(() => foto(turistica())).then(i => { tapa = escribir(i); }); requestAnimationFrame(vuelta);
  return () => { if (leyendo || fin) return; const h = falta(); guia = { c: h.caja, h: performance.now() + 4000 }; bip(523, .1, .1); };
}
window.otraPostal = jugar;
}
