{
'use strict';
const $ = id => document.getElementById(id);
const T = window.THREE;
const lerp = (a, b, t) => a + (b - a) * t, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tactil = matchMedia('(pointer:coarse)').matches;
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Guardado (solo comodidad de este navegador) ---------- */
let guardado = { estrellas: {}, sonido: true };
try { guardado = Object.assign(guardado, JSON.parse(localStorage.getItem('rumbo') || '{}')); } catch {}
guardado.estrellas ||= {};
const guardar = () => { try { localStorage.setItem('rumbo', JSON.stringify(guardado)); } catch {} };

/* ---------- Render ---------- */
let render;
try { render = new T.WebGLRenderer({ canvas: $('lienzo'), antialias: true }); }
catch { $('carga').textContent = 'Este navegador no pudo iniciar los gráficos 3D. Probá con otro navegador o activá la aceleración por hardware.'; $('bJugar').disabled = true; throw new Error('sin WebGL'); }
let cortado = 0;
$('lienzo').addEventListener('webglcontextlost', e => { e.preventDefault(); clearTimeout(cortado); cortado = setTimeout(() => { document.querySelectorAll('.velo').forEach(v => v.remove()); try { recordar(nivel); } catch {} panel(`<h2>Se cortaron los gráficos</h2><p>A tu equipo le faltó memoria. Lo que ganaste está guardado: tocá el botón y seguís desde este año.</p><div class="botones"><button class="pri" id="bSeguir">Volver a cargar</button></div>`, 'bSeguir'); $('bSeguir').onclick = () => location.reload(); }, 1500); });
$('lienzo').addEventListener('webglcontextrestored', () => { clearTimeout(cortado); medir(); });
render.shadowMap.enabled = true; render.shadowMap.type = T.PCFSoftShadowMap;
let calidad = Math.min(devicePixelRatio || 1, tactil ? 1.75 : 2);
const cam = new T.PerspectiveCamera(60, 1, .3, 1400);
const medir = () => { const w = innerWidth, h = innerHeight; render.setPixelRatio(calidad); render.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 58; cam.updateProjectionMatrix(); };
addEventListener('resize', medir); medir();

/* ---------- Geometría low-poly: une piezas en una sola malla ---------- */
const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const matB = new T.MeshLambertMaterial({ flatShading: true });
const matBrillo = new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: '#5a5a66', shininess: 55 });
/* texturas calculadas en la placa de video a partir de la posición: pasto, tierra, asfalto, baldosas, revoque */
const DETALLE = {
  suelo: `float a_=ru(vW.xz*.045),b_=ru(vW.xz*.55),e_=ru(vW.xz*vec2(6.,2.6)),q_=ru(vW.xz*2.1); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.04,.78),a_*.6); diffuseColor.rgb*=.84+.16*a_+.18*b_+((e_-.5)*.42+(q_-.5)*.3)*c_;`,
  asfalto: `float a_=ru(vW.xz*.22),e_=ru(vW.xz*17.),k_=ru(vW.xz*.9+a_*3.); float g_=1.-smoothstep(.0,.022,abs(k_-.5)); diffuseColor.rgb*=.88+.2*a_+(e_-.5)*.34*c_-g_*.2*c_*step(.55,a_);`,
  urbano: `float l_=dot(diffuseColor.rgb,vec3(.33)); float a_=ru(vW.xz*.3+vW.y),e_=ru((vW.xz+vW.yy)*9.); if(vW.y<.36){ vec2 t_=abs(fract(vW.xz/1.25)-.5); float j_=smoothstep(.465,.49,max(t_.x,t_.y))*step(.3,l_)*c_; diffuseColor.rgb*=(.9+.16*a_+(e_-.5)*.2*c_)*(1.-.2*j_); } else diffuseColor.rgb*=(.92+.12*a_+(e_-.5)*.09*c_)*mix(.76,1.,smoothstep(.2,2.2,vW.y));`,
};
function detalle(m, modo) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;
float ha(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+vec2(1.,1.)),f.x),f.y);}`).replace('#include <color_fragment>', `#include <color_fragment>
{ float c_=1./(1.+pow(length(vW-cameraPosition)*.022,2.)); ${DETALLE[modo]} }`);
  };
  m.customProgramCacheKey = () => modo; return m;
}
const matSuelo = detalle(new T.MeshLambertMaterial({ vertexColors: true }), 'suelo'), matUrbano = detalle(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'urbano');
const FIJOS = new Set([mat, matB, matBrillo, matSuelo, matUrbano]);
/* sombra propia: más oscuro abajo, más claro arriba */
function volumen(g, abajo = .66, arriba = 1.14) { g.computeBoundingBox(); const { min, max } = g.boundingBox, p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = lerp(abajo, arriba, (p.getY(i) - min.y) / (max.y - min.y)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g; }
const caja = (x, y, z) => new T.BoxGeometry(x, y, z), cil = (a, b, h, n = 7) => new T.CylinderGeometry(a, b, h, n), bola = (r, d = 1) => new T.IcosahedronGeometry(r, d);
/* pieza: [geometría, color, x, y, z, rx, ry, rz, sx, sy, sz] */
function unir(piezas) {
  const P = [], N = [], C = [], m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
  for (const [g0, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of piezas) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    m.compose(new T.Vector3(x, y, z), q.setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)); g.applyMatrix4(m);
    const p = g.attributes.position.array, n = g.attributes.normal.array; c.set(col);
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
    for (let i = 0; i < p.length; i += 3) C.push(c.r, c.g, c.b);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return g;
}
const malla = (piezas, sombra = true, material = mat) => { const m = new T.Mesh(unir(piezas), material); m.castShadow = sombra; m.receiveShadow = true; return m; };
const O = new T.Object3D();
const TINTE = new T.Color();
function repetir(esc, geo, lista, sombra = true) {
  if (!lista.length) return;
  const m = new T.InstancedMesh(geo, mat, lista.length);
  lista.forEach((l, i) => { O.position.set(l[0], l[1], l[2]); O.rotation.set(0, l[3] || 0, 0); O.scale.setScalar(l[4] || 1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); const k = .84 + TB[i * 37 & 65535] * .3; m.setColorAt(i, TINTE.setRGB(k * (.95 + TB[i * 91 & 65535] * .12), k, k * .95)); });
  m.castShadow = sombra; m.frustumCulled = false; esc.add(m); return m;
}
function letrero(renglones, w, h, fondo, tinta, borde, pincel) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
  const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, c.width, c.height);
  if (borde) { x.strokeStyle = borde; x.lineWidth = 22; x.strokeRect(24, 24, c.width - 48, c.height - 48); }
  x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
  const alto = c.height / (renglones.length + .5);
  renglones.forEach((r, i) => { let t = alto * .74; do { x.font = pincel ? `400 ${t * 1.12}px "Caveat Brush", Barlow, sans-serif` : `800 ${t}px Barlow, Arial, sans-serif`; t *= .94; } while (x.measureText(r).width > c.width * .86); x.fillText(r, c.width / 2, alto * (i + .78)); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t, side: T.DoubleSide }));
}

/* ---------- Personas (instanciadas: cientos con 5 dibujos) ---------- */
const PIEL = ['#f0c6a0', '#d9a07a', '#b97a53', '#8f5a3a', '#e6b48c', '#c98a5e', '#6e4128', '#a5673f'], PELO = ['#2a1a14', '#4a2c1a', '#6e4423', '#171214', '#9a9aa0', '#a9702f'], ROPA = ['#e8486f', '#7a4bc2', '#ffcb3d', '#2f8f9d', '#f07f3c', '#fff0d8', '#4f7fd0', '#b8326a', '#5aa469'], PANT = ['#2f4a7c', '#3a3346', '#6b4a3a', '#22304f', '#7d3a5a'];
const col = Object.fromEntries([...PIEL, ...PELO, ...ROPA, ...PANT].map(h => [h, new T.Color(h)]));
/* cada persona es distinta: edad, cuerpo, pelo, ropa, y lo que elige mostrar */
const CANAS = ['#d9d9de', '#b9b9c2', '#f1efe9'].map(h => new T.Color(h)), BLANCO = new T.Color('#ffffff');
/* cada época tiene su ropa, sus autos, su luz y sus carteles: ver viaje.js */
let EP = epocaDe(2026);
const COLORES = new Map(), tono = h => { if (!COLORES.has(h)) COLORES.set(h, new T.Color(h)); return COLORES.get(h); };
/* socorristas con peluca fucsia: hay crónicas desde el Encuentro de 2015 */
const PELUCAS = 2015, FUCSIA = new T.Color('#ff1f93'); let anioGente = 1986;
const peluca = (p, x) => { if (anioGente >= PELUCAS && p.edad === 'adulta' && x < .1) Object.assign(p, { pelo: FUCSIA, peinado: 6, barba: false, socorrista: true }); return p; };
const fijarEpoca = n => { EP = epocaDe(n?.anio); if (n?.anio > 1900) anioGente = n.anio; const l = $('lienzo'); l.style.filter = calidad >= 1 ? EP.luz : ''; document.body.dataset.epoca = EP.k; };
const nueva = (r = Math.random) => variar(({ x: 0, y: 0, z: 0, ry: 0, f: r() * 9, e: .92 + r() * .16, piel: col[PIEL[r() * PIEL.length | 0]], pelo: col[PELO[r() * 6 | 0]], ropa: tono((EP.ropa || ROPA)[r() * 9 | 0]), pant: tono((EP.pant || PANT)[r() * 5 | 0]) }));
function variar(p) {
  const h = k => { const x = Math.sin(p.f * 917.3 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, a = h(1);
  p.edad = a < .11 ? 'infancia' : a < .3 ? 'mayor' : 'adulta'; p.ancho = .84 + h(2) * h(3) * .62 + h(4) * .1; p.peinado = (EP.k === 'd80' ? [0, 0, 2, 2, 2, 2, 1, 3, 4, 2] : [0, 0, 1, 1, 1, 2, 2, 3, 3, 4])[h(5) * 10 | 0]; p.falda = h(6) < .2; p.barba = false; p.capa = -1; p.mano = h(7) < .3; p.silla = p.baston = false;
  if (p.edad === 'infancia') { p.e = .58 + h(8) * .16; p.ancho = 1; p.mano = false; return p; }
  if (p.edad === 'mayor') { p.pelo = CANAS[h(8) * 3 | 0]; p.e *= .95; p.peinado = [1, 1, 3, 3, 0][h(9) * 5 | 0]; p.baston = h(10) < .45; if (h(11) < .24) { p.peinado = 5; p.pelo = BLANCO; } }
  p.silla = !p.baston && h(12) < .05; if (p.edad === 'adulta' && h(13) < .13) { p.barba = true; p.falda = false; p.peinado = h(14) < .75 ? 1 : 2; }
  if (h(15) < .22) p.capa = h(16) * 14 | 0; p.flamea = p.silla || h(17) < .4; if (p.silla) p.falda = p.mano = false; return peluca(p, h(18));
}
/* para grupos chicos: un mazo que se reparte en orden, así en cualquier grupo se cruzan identidades, edades y cuerpos */
const MAZO = [
  { edad: 'adulta', capa: 0, peinado: 0, falda: true },            /* mujer trans */
  { edad: 'mayor', peinado: 3 },                                   /* anciana */
  { edad: 'adulta', capa: 10, peinado: 0 },                        /* con la bandera de su pueblo */
  { edad: 'adulta', capa: 4, peinado: 1, falda: false, mano: true }, /* lesbiana */
  { edad: 'infancia' },
  { edad: 'adulta', capa: 0, barba: true, peinado: 1, falda: false }, /* varón trans */
  { edad: 'adulta', peinado: 2 },
  { edad: 'mayor', capa: 11, peinado: 4 },                         /* anciana con la bandera de su pueblo */
  { edad: 'mayor', baston: true, peinado: 5 },                     /* anciana de pañuelo blanco */
  { edad: 'adulta', capa: 7, silla: true, peinado: 4 },            /* en silla de ruedas, con la bandera del orgullo */
  { edad: 'infancia', peinado: 4 },
  { edad: 'adulta', capa: 4, peinado: 0, mano: true },             /* lesbiana */
  { edad: 'adulta', capa: 9, peinado: 1, falda: false },           /* persona no binarie */
  { edad: 'adulta', capa: 12, peinado: 3, falda: true },           /* con la bandera de su pueblo */
];
let turno = 0;
function mezcla(r = Math.random) {
  const p = nueva(r), c = MAZO[turno++ % MAZO.length], nena = c.edad === 'infancia';
  if (CANAS.includes(p.pelo) || p.pelo === BLANCO) p.pelo = col[PELO[r() * 4 | 0]];
  Object.assign(p, { capa: -1, barba: false, baston: false, silla: false, mano: false, falda: r() < .25, e: nena ? .6 + r() * .14 : .92 + r() * .16, ancho: nena ? 1 : .86 + r() * r() * .6, flamea: true }, c);
  if (p.edad === 'mayor') p.pelo = p.peinado === 5 ? BLANCO : CANAS[r() * 3 | 0]; if (p.silla) p.falda = false; delete p.socorrista; return peluca(p, c.peinado === 2 ? 0 : 1);
}
/* banderas que algunas personas eligen llevar: en la espalda o en la mano. El número es el año desde el que se usa cada una */
/* banderas de pueblos preexistentes. En niveles.js, "pueblos" dice cuáles van en cada año, según el territorio */
const PUEBLOS = {
  wiphala: { nombre: 'Wiphala', texto: 'La llevan los pueblos andinos, como el kolla, y muchos otros la tomaron como propia.', fuente: ['Wikipedia, banderas amerindias', 'https://es.wikipedia.org/wiki/Anexo:Banderas_amerindias'], cuadrada: true, dibujo: (x, w, h) => { const l = ['#ffffff', '#ffd400', '#f58220', '#e02b2b', '#7b2d90', '#1f5fb0', '#1f9a4d']; for (let f = 0; f < 7; f++) for (let k = 0; k < 7; k++) { x.fillStyle = l[(k - f + 7) % 7]; x.fillRect(k * w / 7, f * h / 7, w / 7 + 1, h / 7 + 1); } } },
  mapuche: { nombre: 'Wenufoye', texto: 'La bandera del pueblo mapuche, creada en 1992. En el centro lleva un kultrun, el tambor ceremonial.', fuente: ['Rebelión, historia de una bandera', 'https://rebelion.org/?p=854639'], dibujo: (x, w, h) => {
    ['#000000', '#1492e6', '#0c8f2c', '#e01818', '#000000'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h / 5, w, h / 5 + 1); }); x.fillStyle = '#ffffff'; const u = h / 45; for (const y of [h * .1, h * .9]) for (let i = 0; i < 8; i++) { const cx = w * (i + .5) / 8;[[1, 5], [3, 3], [5, 1]].forEach(([a, b]) => x.fillRect(cx - a * u / 2, y - b * u / 2, a * u, b * u)); }
    const cx = w / 2, cy = h / 2, R = h * .26; x.fillStyle = '#ffcb0d'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.strokeStyle = x.fillStyle = '#b01010'; x.lineWidth = h * .024; for (let k = 0; k < 4; k++) { x.save(); x.translate(cx, cy); x.rotate(k * Math.PI / 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R); x.moveTo(-R * .4, -R * .9); x.lineTo(0, -R * .52); x.lineTo(R * .4, -R * .9); x.stroke(); x.restore(); }
    const q = R * .42, s = R * .15; for (const [a, b] of [[1, -1], [-1, 1], [1, 1]]) { x.beginPath(); x.arc(cx + a * q, cy + b * q, s, 0, 7); x.fill(); } x.beginPath(); x.arc(cx - q, cy - q, s * 1.15, 0, 7); x.fill(); x.fillStyle = '#ffcb0d'; x.beginPath(); x.arc(cx - q + s * .55, cy - q, s * .95, 0, 7); x.fill(); } },
  tehuelche: { nombre: 'Bandera mapuche-tehuelche', texto: 'La creó Julio Antieco en Chubut: azul por el cielo, blanco por el caballo sagrado, amarillo por el sol, y una punta de flecha.', fuente: ['Educación Intercultural Bilingüe de Chubut', 'https://www.chubuteduca.ar/wp-content/uploads/2023/06/eib-efemerides-interculturales-7-sep-bandera-mapuche-tehuelche-2022w.pdf'], dibujo: (x, w, h) => { ['#0a1fc4', '#ffffff', '#ffcb0d'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h / 3, w, h / 3 + 1); }); x.fillStyle = '#0a1fc4'; x.beginPath();[[.68, .5], [.41, .37], [.44, .46], [.37, .44], [.39, .5], [.37, .56], [.44, .54], [.41, .63]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * w, b * h)); x.fill(); } },
  guarani: { nombre: 'Bandera guaraní', texto: 'Roja y verde, como la que usan comunidades guaraníes de Jujuy. En otros lugares tiene más franjas.', fuente: ['Cuarto, sobre la bandera guaraní', 'https://www.cuarto.com.ar/intendente-salteno-veta-la-ordenanza-que-incorporaba-la-bandera-guarani-en-el-ambito-educativo/'], dibujo: (x, w, h) => { x.fillStyle = '#e01818'; x.fillRect(0, 0, w, h / 2); x.fillStyle = '#0c7a2c'; x.fillRect(0, h / 2, w, h / 2); } },
  comechingon: { nombre: 'Bandera comechingona', texto: 'Roja y negra, los colores con que sus ancestros se pintaban la cara. Cada comunidad suma sus propios símbolos.', fuente: ['Comunidad Comechingón del Pueblo de La Toma', 'https://comechingonesdelpueblodelatoma.blogspot.com/2015/05/explicacion-bandera-de-la-comunidad.html'], dibujo: (x, w, h) => { x.fillStyle = '#17131a'; x.fillRect(0, 0, w / 2, h); x.fillStyle = '#c42a1e'; x.fillRect(w / 2, 0, w / 2, h); } },
};
const TODOS = Object.keys(PUEBLOS), deAca = n => n?.pueblos || TODOS; let aca = TODOS;
const BANDERAS = [['trans', 2005, ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa']], ['lésbica', 2018, ['#d52d00', '#ff9a56', '#ffffff', '#d362a4', '#a30262']], ['del orgullo', 1992, ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982']], ['no binarie', 2014, ['#fcf434', '#ffffff', '#9c59d1', '#2c2c2c']],
  ...Object.values(PUEBLOS).map(p => [p.nombre, 0, p.dibujo, p.cuadrada])];
const CAPAS = [0, 0, 0, 0, 1, 1, 1, 2, 2, 3]; 
const capaDe = p => { if (p.capa < 0) return -1; return p.capa < 10 ? CAPAS[p.capa] : 4 + TODOS.indexOf(aca[(p.capa - 10 + (p.f * 7 | 0)) % aca.length]); };
const TELAS = new Map(), telaDe = l => { if (!TELAS.has(l)) TELAS.set(l, hacerTela(l)); return TELAS.get(l); };
const hacerTela = l => { if (typeof l === 'function') { const c = document.createElement('canvas'); c.width = 320; c.height = 200; l(c.getContext('2d'), 320, 200); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; } const c = document.createElement('canvas'); c.width = 8; c.height = l.length * 8; const x = c.getContext('2d'); l.forEach((h, i) => { x.fillStyle = h; x.fillRect(0, i * 8, 8, 8); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; };
const B = '#ffffff';
/* ---------- El cuerpo: piezas suaves y articuladas. Brazos y piernas se doblan en codos y rodillas ---------- */
const matG = new T.MeshLambertMaterial({ vertexColors: true }); FIJOS.add(matG);
const OJO = '#241620', BOCA = '#8f2f3c';
/* la cabeza se dibuja con el cuello en el origen, para que pueda girar y asentir */
const CZ = 1.4, cab = l => unir(l).translate(0, -CZ, 0);
/* se arma dos veces: con todo el detalle para quien está cerca, y liviano para la multitud */
const armarCuerpo = D => {
const n = (v, m) => Math.max(m, Math.round(v * D)), fino = D === 1, esf = (r, a = 9, b = 7) => new T.SphereGeometry(r, n(a, 5), n(b, 3)), casco = (r, h = .62) => new T.SphereGeometry(r, n(11, 7), n(6, 3), 0, Math.PI * 2, 0, Math.PI * h), hueso = (a, b, l, k = 7) => new T.CylinderGeometry(a, b, l, n(k, 4), 1, true).translate(0, -l / 2, 0), perfil = (p, k = 11, a = 0, l = Math.PI * 2) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), n(k, 6), a, l), si = (...l) => fino ? l : [];
const P = {
  piel: cab([[esf(.195, 12, 9), B, 0, 1.6, 0, 0, 0, 0, .95, 1.06, .98], [esf(.13, 9, 6), B, 0, 1.5, -.035, 0, 0, 0, 1, .8, 1], [cil(.066, .078, .16, 8), B, 0, 1.4, .012], [esf(.026, 6, 4), B, 0, 1.575, -.19, 0, 0, 0, .9, 1.1, 1], [esf(.04, 6, 5), B, -.187, 1.585, .01, 0, 0, 0, .55, 1.1, .85], [esf(.04, 6, 5), B, .187, 1.585, .01, 0, 0, 0, .55, 1.1, .85], [esf(.034, 6, 4), '#fbd9d2', -.1, 1.55, -.158, 0, .5, 0, 1, .8, .2], [esf(.034, 6, 4), '#fbd9d2', .1, 1.55, -.158, 0, -.5, 0, 1, .8, .2]]),
  cara: cab([[esf(.03, 7, 5), '#ffffff', -.07, 1.622, -.168, 0, 0, 0, .95, 1.1, .6], [esf(.03, 7, 5), '#ffffff', .07, 1.622, -.168, 0, 0, 0, .95, 1.1, .6], [esf(.02, 6, 5), OJO, -.067, 1.62, -.18, 0, 0, 0, 1, 1.15, .6], [esf(.02, 6, 5), OJO, .067, 1.62, -.18, 0, 0, 0, 1, 1.15, .6], ...si([caja(.066, .013, .02), OJO, -.072, 1.672, -.176, 0, .3, .12], [caja(.066, .013, .02), OJO, .072, 1.672, -.176, 0, -.3, -.12]), [caja(.046, .017, .016), BOCA, 0, 1.504, -.17], ...si([caja(.034, .016, .016), BOCA, -.036, 1.512, -.164, 0, .25, -.55], [caja(.034, .016, .016), BOCA, .036, 1.512, -.164, 0, -.25, .55])]),
  ropa: unir([[perfil([[.001, .72], [.2, .73], [.225, .8], [.205, .95], [.215, 1.08], [.235, 1.2], [.215, 1.31], [.13, 1.375], [.07, 1.4]]), B, 0, 0, 0, 0, 0, 0, 1, 1, .7], [esf(.088, 7, 5), B, -.215, 1.285, 0], [esf(.088, 7, 5), B, .215, 1.285, 0], ...si([new T.TorusGeometry(.082, .018, 4, 10), '#d9cfe0', 0, 1.378, .008, Math.PI / 2]), [perfil([[.228, .745], [.232, .775]]), '#c9bccf', 0, 0, 0, 0, 0, 0, 1, 1, .72]]),
  brazo: unir([[hueso(.078, .062, .26), B], [esf(.06, 7, 5), B, 0, -.262, 0]]),
  ante: unir([[hueso(.057, .045, .2), B], [cil(.05, .05, .03, 7), '#e2d8e4', 0, -.195, 0]]),
  /* mano abierta, con cuatro dedos y pulgar; la palma mira hacia adelante */
  mano: unir([[hueso(.036, .034, .06, 6), B, 0, .01, 0], [esf(.05, 7, 5), B, 0, -.085, 0, 0, 0, 0, .95, 1.05, .5], ...(fino ? [-1.5, -.5, .5, 1.5].map(i => [new T.CapsuleGeometry(.0125, .058, 1, 5), B, i * .0245, -.155 + Math.abs(i) * .007, 0, 0, 0, i * .1]) : [[caja(.08, .085, .024), B, 0, -.15, 0]]), ...si([new T.CapsuleGeometry(.0145, .042, 1, 5), B, -.056, -.092, -.012, 0, 0, -.75])]),
  puno: unir([[hueso(.036, .034, .06, 6), B, 0, .01, 0], [esf(.054, 7, 5), B, 0, -.088, 0, 0, 0, 0, 1, .95, .85], ...si(...[-1.5, -.5, .5, 1.5].map(i => [esf(.018, 5, 4), B, i * .024, -.106, -.036]), [new T.CapsuleGeometry(.0145, .04, 1, 5), B, -.012, -.078, -.052, 0, 0, 1.3])]),
  muslo: unir([[esf(.1, 7, 5), B, 0, -.01, 0], [hueso(.1, .076, .36), B], [esf(.075, 7, 5), B, 0, -.36, 0]]),
  canilla: unir([[hueso(.073, .054, .31), B]]),
  zapato: unir([[esf(.074, 8, 6), B, 0, .012, -.06, 0, 0, 0, .86, .78, 1.75], [esf(.062, 7, 5), B, 0, .035, .03, 0, 0, 0, .95, 1.05, 1], [caja(.098, .022, .2), '#f3eee6', 0, -.048, -.05]]),
  pelo0: cab([[casco(.222, .56), B, 0, 1.63, .012, .42], [esf(.21, 10, 7), B, 0, 1.45, .085, 0, 0, 0, 1.06, 1.28, .62], [esf(.1, 6, 5), B, -.1, 1.75, -.1, 0, 0, .4, 1.2, .5, .7], [esf(.1, 6, 5), B, .08, 1.76, -.1, 0, 0, -.3, 1.2, .5, .7]]),
  pelo1: cab([[casco(.214, .57), B, 0, 1.625, .012, .5], [esf(.1, 6, 5), B, -.06, 1.765, -.1, 0, 0, .3, 1.35, .5, .75], [esf(.08, 6, 5), B, .09, 1.76, -.09, 0, 0, -.4, 1.1, .5, .7]]),
  pelo2: cab([[esf(.23, 10, 7), B, 0, 1.7, .06], ...Array.from({ length: fino ? 11 : 6 }, (_, j) => { const i = fino ? j : j * 2, a = i * 2.4, y = 1.56 + (i / 10) * .3, q = .19 * Math.cos((y - 1.68) * 3.2); return [esf(.095, 6, 5), B, Math.cos(a) * q * 1.18, y, .075 + Math.sin(a) * q]; }), [esf(.085, 6, 5), B, -.115, 1.8, -.1], [esf(.09, 6, 5), B, .02, 1.835, -.1], [esf(.08, 6, 5), B, .14, 1.78, -.08]]),
  pelo3: cab([[casco(.214, .57), B, 0, 1.625, .012, .46], [esf(.1, 8, 6), B, 0, 1.865, .11], [new T.TorusGeometry(.066, .02, 4, 9), '#e8486f', 0, 1.8, .085, 1.1], [esf(.09, 6, 5), B, -.08, 1.755, -.1, 0, 0, .5, 1.2, .5, .7]]),
  pelo4: cab([[casco(.216, .58), B, 0, 1.625, .012, .44], ...[-1, 1].flatMap(s => [...(fino ? [0, 1, 2, 3, 4] : [0, 2, 4]).map(i => [esf(.056 - i * .004, 6, 5), B, s * (.185 + i * .012), 1.5 - i * .078, .03 - i * .024, 0, 0, 0, 1, fino ? 1.05 : 1.6, .9]), [esf(.03, 5, 4), '#ffcb3d', s * .234, 1.125, -.085], [esf(.03, 5, 4), B, s * .236, 1.085, -.09, 0, 0, 0, 1, 1.5, 1]])]),
  pelo5: cab([[casco(.228, .6), B, 0, 1.622, .008, .4], [new T.ConeGeometry(.21, .34, 4), B, 0, 1.42, .16, Math.PI - .25, 0, 0, 1, 1, .4], [esf(.045, 6, 5), B, 0, 1.4, -.1], [esf(.04, 5, 4), B, -.05, 1.37, -.1, 0, 0, .6, .6, 1.4, .6], [esf(.04, 5, 4), B, .05, 1.37, -.1, 0, 0, -.6, .6, 1.4, .6]]),
  /* peluca: melena corta con flequillo */
  pelo6: cab([[casco(.236, .56), B, 0, 1.625, .012, .5], ...[-1, 1].map(s => [esf(.1, 8, 6), B, s * .165, 1.52, .03, 0, 0, 0, .62, 1.5, 1.35]), [esf(.18, 9, 6), B, 0, 1.52, .1, 0, 0, 0, 1.05, .95, .6], [caja(.3, .085, .07), B, 0, 1.712, -.165, .25]]),
  falda: unir([[perfil([[.205, .93], [.24, .8], [.29, .6], [.345, .42], [.33, .415]], 12), B, 0, 0, 0, 0, 0, 0, 1, 1, .84]]),
  barba: cab([[esf(.135, 9, 6), B, 0, 1.478, -.05, 0, 0, 0, 1.02, .72, .95], [caja(.1, .024, .03), B, 0, 1.535, -.182]]),
  anteojos: cab([...[-1, 1].flatMap(s => [[new T.TorusGeometry(.045, .009, 4, 10), OJO, s * .072, 1.62, -.196], [caja(.01, .012, .17), OJO, s * .184, 1.625, -.095, 0, -s * .3]]), [caja(.04, .011, .012), OJO, 0, 1.625, -.2]]),
  mochila: unir([[fino ? new T.CapsuleGeometry(.13, .2, 2, 8) : new T.CylinderGeometry(.11, .14, .4, 6), B, 0, 1.12, .225, 0, 0, 0, 1.15, 1, .72], [esf(.1, 7, 5), '#d5cadb', 0, 1.02, .31, 0, 0, 0, 1.1, .8, .5], ...(fino ? [-1, 1] : []).map(s => [new T.TorusGeometry(.13, .02, 4, 8, Math.PI), '#c9bccf', s * .125, 1.18, .02, Math.PI / 2, Math.PI / 2, 0, 1.15, 1.15, 1])]),
  mate: unir([[esf(.045, 7, 6), '#8a4a2a', 0, 0, 0, 0, 0, 0, 1, 1.1, 1], [cil(.034, .03, .02, 7), '#d8d8dc', 0, .045, 0], [cil(.007, .007, .12, 4), '#d8d8dc', .012, .09, .012, .3, 0, -.25]]),
  baston: unir([[cil(.02, .02, .86, 6), B, .4, .43, -.2], [new T.TorusGeometry(.05, .02, 5, 8, Math.PI), B, .4, .86, -.15, 0, Math.PI / 2]]),
  silla: unir([...[-1, 1].flatMap(s => [[new T.TorusGeometry(.31, .026, n(5, 3), n(16, 10)), B, s * .36, .33, .06, 0, Math.PI / 2], ...si([new T.TorusGeometry(.26, .012, 4, 14), '#e8e4f0', s * .395, .33, .06, 0, Math.PI / 2]), [cil(.05, .05, .06, 7), B, s * .36, .33, .06, 0, 0, Math.PI / 2], ...[0, 1, 2].map(i => [caja(.012, .6, .012), '#d8d4e4', s * .36, .33, .06, i * 1.047]), [cil(.08, .08, .04, 9), B, s * .27, .08, -.44, 0, 0, Math.PI / 2], [cil(.017, .017, .5, 5), B, s * .27, .74, .27], [caja(.05, .03, .36), B, s * .3, .74, .04], [caja(.14, .02, .14), B, s * .12, .14, -.5]]), [caja(.56, .05, .5), '#c8486a', 0, .49, 0], [caja(.54, .46, .04), '#c8486a', 0, .76, .27]]),
  palo: unir([[cil(.018, .02, 1.75, n(6, 4)), '#7a5a42', .42, 1.55, -.12]]),
};
for (const k of ['ropa', 'falda']) volumen(P[k], .74, 1.08); for (const k of ['pelo0', 'pelo1', 'pelo2', 'pelo3', 'pelo4', 'pelo6']) volumen(P[k], .8, 1.12); return P;
};
const PARTES = armarCuerpo(1), LEJOS = armarCuerpo(.5);
const TELA_MANO = new T.PlaneGeometry(.95, .62, 6, 2).translate(.9, 2.05, -.12);
const MANO_CUAD = new T.PlaneGeometry(.72, .72, 5, 2).translate(.79, 2, -.12), CAPA_CUAD = new T.PlaneGeometry(.84, .84, 5, 3).translate(0, 1, .27);
const TELA_CAPA = new T.PlaneGeometry(.98, .8, 5, 3).translate(0, 1.0, .27);
/* el mismo cuerpo, con los brazos en alto */
const FESTEJO = { ...PARTES, fiesta: true };
/* cada miembro son dos huesos: se le dice dónde va la mano o el pie y el codo o la rodilla se acomodan solos */
const ABAJO = new T.Vector3(0, -1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), UNO = new T.Vector3(1, 1, 1), q1 = new T.Quaternion(), q2 = new T.Quaternion(), HA = new T.Matrix4(), HB = new T.Matrix4(), HC = new T.Matrix4(), HM = new T.Matrix4(), PIE = new T.Matrix4();
/* S: arranque · m: destino · a, b: largos · polo: hacia dónde dobla. Deja HA (hueso de arriba), HB (de abajo) y HC (la punta) */
function miembro(S, mx, my, mz, a, b, px, py, pz, giro = 0) {
  v1.set(mx - S.x, my - S.y, mz - S.z); let d = v1.length() || .001; v1.divideScalar(d); d = lim(d, Math.abs(a - b) + .02, a + b - .002);
  const c = (a * a + d * d - b * b) / (2 * a * d), s = Math.sqrt(Math.max(0, 1 - c * c)); v2.set(px, py, pz); v2.addScaledVector(v1, -v2.dot(v1)); if (v2.lengthSq() < 1e-6) v2.set(0, 0, 1).addScaledVector(v1, -v1.z); v2.normalize();
  v3.copy(v1).multiplyScalar(c).addScaledVector(v2, s); v4.copy(S).addScaledVector(v3, a); HA.compose(S, q1.setFromUnitVectors(ABAJO, v3), UNO);
  v1.multiplyScalar(d).add(S).sub(v4).normalize(); q2.setFromUnitVectors(ABAJO, v1); if (giro) q2.multiply(q1.setFromAxisAngle(ABAJO, giro)); HB.compose(v4, q2, UNO); HC.compose(v4.addScaledVector(v1, b), q2, UNO);
}
const HOMBRO = [new T.Vector3(-.225, 1.285, 0), new T.Vector3(.225, 1.285, 0)], CADERA = [new T.Vector3(-.098, .78, 0), new T.Vector3(.098, .78, 0)], CADERA_S = [new T.Vector3(-.11, .8, 0), new T.Vector3(.11, .8, 0)];
const CALZADO = ['#2f2a35', '#f4efe6', '#7a4a32', '#e8486f', '#3f5f9a', '#2f2a35', '#8a6a4a'].map(h => new T.Color(h)), BOLSOS = ['#e8486f', '#2f8f9d', '#ffb52e', '#7a4bc2', '#4f8a4a'].map(h => new T.Color(h));
const sorteo = (p, k) => { const x = Math.sin(p.f * 517.7 + k * 41.13) * 43758.5453; return x - Math.floor(x); };
/* lo que hace cada persona cuando está quieta */
const GESTOS = ['nada', 'cintura', 'charla', 'saluda', 'mate', 'nada', 'charla', 'cruza', 'saluda', 'cintura'], ALEGRIAS = ['palmas', 'puno', 'arriba', 'saluda2', 'puno', 'palmas', 'arriba'];
const rasgos = p => { const g = p.rasgos = { calza: CALZADO[sorteo(p, 1) * 7 | 0], larga: sorteo(p, 2) < .55, gesto: GESTOS[sorteo(p, 3) * 10 | 0], alegre: ALEGRIAS[sorteo(p, 4) * 7 | 0], lentes: sorteo(p, 5) < (p.edad === 'mayor' ? .5 : .16), bolso: sorteo(p, 6) < .24, tono: BOLSOS[sorteo(p, 7) * 5 | 0], zurda: sorteo(p, 8) < .4 ? 0 : 1, mira: sorteo(p, 9) * 6.28 }; if (p.edad === 'infancia' && g.gesto === 'mate') g.gesto = 'saluda'; return g; };
const CON = ['piel', 'cara', 'ropa', 'brazo', 'ante', 'mano', 'puno', 'muslo', 'canilla', 'zapato', 'pelo0', 'pelo1', 'pelo2', 'pelo3', 'pelo4', 'pelo5', 'pelo6', 'falda', 'barba', 'anteojos', 'mochila', 'mate', 'baston', 'silla', 'palo'], DE_A_DOS = new Set(['brazo', 'ante', 'mano', 'puno', 'muslo', 'canilla', 'zapato']), SOMBREA = new Set(['piel', 'ropa', 'muslo', 'falda', 'silla', ...(tactil ? [] : ['brazo', 'ante', 'canilla'])]);
class Gente {
  constructor(esc, n, partes = PARTES, k = 1) {
    this.k = k; this.fiesta = !!partes.fiesta; this.m = {}; this.c = {}; this.n = this.nc = 0; this.max = n; const poco = Math.ceil(n * .45);
    for (const k of CON) { const base = ['piel', 'ropa', 'cara'].includes(k), m = this.m[k] = new T.InstancedMesh(LEJOS[k], matG, DE_A_DOS.has(k) ? n * 2 : base ? n : Math.max(12, poco)); m.frustumCulled = false; m.castShadow = SOMBREA.has(k); m.setColorAt(0, col[PIEL[0]]); esc.add(m); this.c[k] = 0; const j = k + '_', z = Math.min(m.instanceMatrix.count, (tactil ? 22 : 44) * (DE_A_DOS.has(k) ? 2 : 1)), f = this.m[j] = new T.InstancedMesh(PARTES[k], matG, z); f.frustumCulled = false; f.castShadow = m.castShadow; f.setColorAt(0, col[PIEL[0]]); esc.add(f); this.c[j] = 0; }
    BANDERAS.forEach(([, desde, l, cuad], k) => { const b = this.m['band' + k] = new T.InstancedMesh(cuad ? MANO_CUAD : TELA_MANO, ondear(new T.MeshLambertMaterial({ map: telaDe(l), side: T.DoubleSide }), 'float ff = instanceMatrix[3].x; transformed.z += (position.x - .42) * sin(uT * 7. + position.x * 5. + ff * 3.) * .16;'), Math.max(12, Math.ceil(n * .2))); b.frustumCulled = false; esc.add(b); this.c['band' + k] = 0; const m = this.m['capa' + k] = new T.InstancedMesh(cuad ? CAPA_CUAD : TELA_CAPA, ondear(new T.MeshLambertMaterial({ map: telaDe(l), side: T.DoubleSide }), 'float ff = instanceMatrix[3].x; transformed.z += (1.4 - position.y) * (.1 + sin(uT * 6. + position.x * 4. + ff * 3.) * .13);'), Math.max(12, Math.ceil(n * .2))); m.frustumCulled = false; esc.add(m); this.c['capa' + k] = 0; });
    this.a = new T.Matrix4(); this.b = new T.Matrix4(); this.h = new T.Matrix4();
  }
  va(k, M, color) { if (this.cerca && PARTES[k]) k += '_'; const m = this.m[k], i = this.c[k]; if (!m || i >= m.instanceMatrix.count) return; m.setMatrixAt(i, M); if (color) m.setColorAt(i, color); this.c[k]++; }
  /* brazo entero: del hombro a los dedos */
  brazo(a, p, l, x, y, z, puno, px = l ? .5 : -.5, py = -.5, pz = .7, giro = 0) {
    miembro(HOMBRO[l], x, y, z, .26, .2, px, py, pz, giro); this.va('brazo', HM.multiplyMatrices(a, HA), p.ropa); this.va('ante', HM.multiplyMatrices(a, HB), p.rasgos.larga ? p.ropa : p.piel); if (l) HC.scale(ESPEJO); this.va(puno ? 'puno' : 'mano', HM.multiplyMatrices(a, HC), p.piel);
  }
  /* junta: 1 da la mano derecha, 2 la izquierda, 3 las dos */
  poner(p, t, paso, junta) {
    if (this.n >= this.max) return; this.n++; this.cerca = this.nc < (tactil ? 22 : 44) && Math.hypot(p.x - cam.position.x, p.y + 1 - cam.position.y, p.z - cam.position.z) < 17 * this.k; if (this.cerca) this.nc++; const g = p.rasgos || rasgos(p), nena = p.edad === 'infancia', mayor = p.edad === 'mayor', ritmo = nena ? 12 : mayor ? 7.6 : 9, w = t * ritmo + p.f, an = p.e * (p.ancho || 1), rueda = p.silla, anda = paso && !rueda, sn = Math.sin(w), fi = this.fiesta;
    const sube = anda ? Math.abs(Math.cos(w)) * .045 : 0; O.position.set(p.x, rueda ? Math.min(p.y, .16) : p.y + sube * p.e, p.z); O.rotation.set(anda ? -.045 : 0, p.ry + (anda ? sn * .06 : 0), anda ? sn * .025 : Math.sin(t * .9 + p.f) * .012); O.scale.set(an * this.k, p.e * this.k, an * this.k);
    if (rueda) { O.updateMatrix(); this.va('silla', O.matrix, SILLA); O.position.y -= .22 * p.e * this.k; } if (p.baston) O.rotateX(-.1); O.updateMatrix(); const a = this.a.copy(O.matrix);
    /* cabeza: mira alrededor cuando está quieta y acompaña el paso cuando camina */
    const cz = nena ? 1.24 : 1.04; O.position.set(0, CZ, 0); O.rotation.set(anda ? .04 + Math.cos(w * 2) * .02 : fi ? .1 : Math.sin(t * .7 + p.f * 2) * .06, anda ? -sn * .06 : Math.sin(t * .45 + g.mira) * .42, Math.sin(t * .6 + g.mira) * .05); O.scale.set(cz * p.e / an, cz, cz * p.e / an); O.updateMatrix(); const h = this.h.multiplyMatrices(a, O.matrix);
    this.va('piel', h, p.piel); this.va('cara', h, BLANCO); this.va('pelo' + (p.peinado || 0), h, p.pelo); if (p.barba) this.va('barba', h, p.pelo); if (g.lentes && this.cerca && !p.personaje) this.va('anteojos', h, BLANCO);
    this.va('ropa', a, p.ropa); if (p.falda) this.va('falda', a, p.pant); if (p.baston) this.va('baston', a, MADERA);
    const c = capaDe(p), asta = c >= 0 && p.flamea; if (c >= 0) { this.va((asta ? 'band' : 'capa') + c, a); if (asta) this.va('palo', a, BLANCO); } else if (g.bolso && !rueda && !nena && !p.personaje) this.va('mochila', a, g.tono);
    /* piernas */
    for (let l = 0; l < 2; l++) {
      const s = l ? 1 : -1; let fz, fy, giro;
      if (rueda) { fz = -.5; fy = .43; giro = 0; } else if (anda) { const u = w + (l ? Math.PI : 0), va = Math.sin(u), alza = Math.max(0, Math.cos(u)); fz = -va * (nena ? .2 : .25); fy = .085 + alza * alza * .13 - sube; giro = va > 0 ? va * .5 : va * .75; } else { fz = l === g.zurda ? -.05 : .035; fy = .085; giro = 0; }
      miembro(rueda ? CADERA_S[l] : CADERA[l], s * (rueda ? .12 : anda ? .085 : .115), fy, fz, .36, .34, s * .12, 0, -1); const tela = p.falda ? p.piel : p.pant; this.va('muslo', HM.multiplyMatrices(a, HA), tela); this.va('canilla', HM.multiplyMatrices(a, HB), tela);
      v4.setFromMatrixPosition(HC); PIE.compose(v4, q1.setFromAxisAngle(EJEX, giro), UNO); this.va('zapato', HM.multiplyMatrices(a, PIE), g.calza);
    }
    /* brazos */
    for (let l = 0; l < 2; l++) {
      const s = l ? 1 : -1, o = l ? Math.PI : 0, bal = Math.sin(w + o), da = l ? junta & 1 : junta & 2;
      if (da) this.brazo(a, p, l, s * .46, .92, -bal * .05 * (paso ? 1 : 0), 1);
      else if (l && asta) this.brazo(a, p, 1, .415, 1.06, -.12, 1, .6, -.6, .5);
      else if (l && p.lleva) this.brazo(a, p, 1, .34, 1.12, -.1, 1, .7, -.7, .3);
      else if (!l && p.lleva) this.brazo(a, p, 0, p.lleva === 2 ? .2 : .26, p.lleva === 2 ? 1.02 : .96, -.2, 1, -.8, -.5, .1);
      else if (rueda) { const e = paso ? Math.sin(t * 5 + p.f) * .13 : 0; this.brazo(a, p, l, s * .36, .9 + Math.abs(e) * .3, -.06 + e, 1, s * .8, 0, .7); }
      else if (p.baston && l) this.brazo(a, p, 1, .4, .92, -.17, 1);
      else if (fi) {
        const k = g.alegre, q = Math.sin(t * 7 + p.f);
        if (p.sosten) this.brazo(a, p, l, s * .3, 1.62, -.16, 1, s, -.3, .3);
        else if (k === 'palmas') { const ab = .05 + Math.abs(Math.sin(t * 6.5 + p.f)) * .13; this.brazo(a, p, l, s * ab, 1.55, -.24, 0, s, -.4, 0, s * 1.4); }
        else if (k === 'puno' && l === g.zurda) this.brazo(a, p, l, s * .26, 1.66 + Math.max(0, q) * .07, -.06, 1, s, 0, .2);
        else if (k === 'puno') this.brazo(a, p, l, s * .3, .92, -.12, 0);
        else if (k === 'saluda2' && l !== g.zurda) this.brazo(a, p, l, s * .27, .86, 0, 0);
        else this.brazo(a, p, l, s * (.34 + q * .07), 1.68, -.03, 0, s, 0, .3);
      }
      else if (anda) this.brazo(a, p, l, s * .275, .87 + Math.max(0, bal) * .06, -bal * .2, 0, s * .25, -.2, 1);
      else {
        const k = g.gesto, m = l === g.zurda;
        if (k === 'saluda' && m) this.brazo(a, p, l, s * (.46 + Math.sin(t * 6 + p.f) * .08), 1.6, -.08, 0, s, -.4, .2);
        else if (k === 'cintura' && m) this.brazo(a, p, l, s * .19, .97, -.04, 1, s, .1, .25);
        else if (k === 'charla') this.brazo(a, p, l, s * (.2 + Math.sin(t * 2.6 + p.f + l) * .06), 1.03 + Math.max(0, Math.sin(t * 2.1 + p.f * 3 + l * 2)) * .16, -.24, 0, s, -.5, .4, -s * 1.1);
        else if (k === 'cruza') this.brazo(a, p, l, -s * .1, 1.08 - l * .035, -.2 - l * .025, 1, s, -.4, -.1);
        else if (k === 'mate' && l) { const e = suave(.72, .95, Math.sin(t * .8 + p.f)); this.brazo(a, p, 1, lerp(.2, .06, e), lerp(1.05, 1.36, e), -.27, 1, 1, -.4, .1); HM.multiplyMatrices(a, PIE.makeTranslation(lerp(.2, .06, e), lerp(1.12, 1.43, e), -.33)); this.va('mate', HM, BLANCO); }
        else this.brazo(a, p, l, s * .275, .845, -.02 + Math.sin(t * 1.3 + p.f) * .012, 0, s * .4, -.2, 1);
      }
    }
  }
  listo() { for (const k in this.m) { const m = this.m[k]; m.count = this.c[k]; m.visible = m.count > 0; this.c[k] = 0; if (!m.visible) continue; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } this.n = this.nc = 0; }
}
const EJEX = new T.Vector3(1, 0, 0), ESPEJO = new T.Vector3(-1, 1, 1);
const TINTA = new T.Color('#2a1a22'), SILLA = new T.Color('#4a4658'), MADERA = new T.Color('#7a5a42');

/* ---------- Modelos ---------- */
const rueda = (x, z, r = .55, y = r) => [[cil(r, r, .42, 14), '#1c1a22', x, y, z, 0, 0, Math.PI / 2], [cil(r * .5, r * .5, .46, 8), '#c9c9d2', x, y, z, 0, 0, Math.PI / 2]];
/* verde: aborto legal · naranja: separación de Iglesia y Estado · violeta: feminismos */
const LUCHA = ['#2fa35a', '#f58220', '#7a3fc0'];
/* ---------- El micro: larga distancia, un piso alto ----------
   Cada lado es una sola lámina pintada: vidrios, gente, banderas y franjas no se pisan, así que nada parpadea.
   El frente mira hacia -z. Medidas en metros del juego. Los dibujos de cada lado están en micro(). */
const micro = (() => {
const CREMA = '#fff1d6', VIDRIO = '#141a2b', OSCURO = '#33303f', [VERDE, NARANJA, VIOLETA] = LUCHA;
const PIEL = ['#b97a53', '#f0c6a0', '#6e4128', '#d79a6c', '#8f5a3a', '#e6b48c'], PELO = ['#1c1520', '#3b2418', '#6b3f22', '#d9d9de', '#8f2f3c', '#171214', '#a9702f'], ROPA = ['#e8486f', '#7a4bc2', '#ffb52e', '#2f8f9d', '#ff7a45', '#fff4df', '#4f86c6', '#2fa35a'];
const E = 150; /* puntos por metro */
const lona = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w * E); c.height = Math.round(h * E); const x = c.getContext('2d'); x.scale(E, E); x.lineJoin = x.lineCap = 'round'; return [c, x]; };
const tela = (c, geo) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(geo, new T.MeshPhongMaterial({ map: t, specular: '#3a3a44', shininess: 50, transparent: true, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); return m; };
const rr = (x, a, b, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
/* alguien detrás del vidrio: busto pintado, mirando hacia afuera */
function gente(x, a, b, k, q) {
  const s = PIEL[q() * 6 | 0], h = PELO[q() * 7 | 0], f = q() * 4 | 0, C = (c, X, Y, r) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }; x.save(); x.translate(a, b); x.scale(k, k);
  if (f === 0) rr(x, -.2, -.46, .4, .5, .16, h); if (f === 1) C(h, 0, -.4, .24); if (f === 2) C(h, 0, -.62, .1);
  rr(x, -.25, -.14, .5, .5, .17, ROPA[q() * 8 | 0]); rr(x, -.06, -.24, .12, .16, .04, s); C(s, 0, -.36, .165); x.fillStyle = h; x.beginPath(); x.arc(0, -.38, .178, Math.PI * .98, Math.PI * 2.02); x.quadraticCurveTo(0, -.46, -.178, -.38); x.fill();
  C('#241620', -.055, -.35, .018); C('#241620', .055, -.35, .018); x.strokeStyle = '#7a2a35'; x.lineWidth = .02; x.beginPath(); x.arc(0, -.31, .05, .3, 2.8); x.stroke();
  if (q() < .4) { x.strokeStyle = s; x.lineWidth = .085; x.beginPath(); x.moveTo(.2, 0); x.lineTo(.3, -.36); x.stroke(); C(s, .3, -.4, .055); } x.restore();
}
/* fila de ventanas con gente: desde a hasta b, techo t, alto h */
function ventanas(x, a, b, t, h, n, q, { junta = .07, curva = .14, lleno = .94, k = 1, banderas = [] } = {}) {
  rr(x, a, t, b - a, h, curva, VIDRIO); const w = (b - a - junta) / n;
  for (let i = 0; i < n; i++) {
    const X = a + junta + i * w, W = w - junta; x.save(); x.beginPath(); x.roundRect(X, t + junta, W, h - junta * 2, .07); x.clip(); const g = x.createLinearGradient(0, t, 0, t + h); g.addColorStop(0, '#5b7fa6'); g.addColorStop(1, '#2a3a5c'); x.fillStyle = g; x.fillRect(X, t, W, h);
    const m = Math.max(1, Math.round(W / .62)); for (let j = 0; j < m; j++) if (q() < lleno) gente(x, X + W * (j + .5) / m + (q() - .5) * .08, t + h - .2, k * (.95 + q() * .2), q);
    /* bandera desplegada contra el vidrio, con dos manos que la sostienen */
    const ba = banderas.find(b => b[0] === i); if (ba) { const cs = BANDERAS[ba[1]][2], bw = W - .3, bh = .46, by = t + h - .12 - bh; cs.forEach((c, j) => { x.fillStyle = c; x.fillRect(X + .15, by + j * bh / cs.length, bw, bh / cs.length + .01); }); for (const u of [.15, W - .15]) { x.fillStyle = PIEL[(i + (u > 1 ? 2 : 0)) % 6]; x.beginPath(); x.arc(X + u, by + .05, .07, 0, 7); x.fill(); } }
    x.fillStyle = '#ffffff26'; x.beginPath(); x.moveTo(X + W * .15, t); x.lineTo(X + W * .42, t); x.lineTo(X + W * .12, t + h); x.lineTo(X - W * .15, t + h); x.fill(); x.restore();
  }
}
const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647;
/* cinta pintada que sigue la curva del frente o de la cola: pts = [[z, y], ...] de arriba hacia abajo */
function cinta(pts, ancho, c, lado) {
  const P = pts.map(([z, y]) => new T.Vector2(z, y)), d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + P[i].distanceTo(P[i - 1])); const tot = d[d.length - 1], v = [], u = [], ix = [];
  P.forEach((p, i) => { const A = P[Math.max(0, i - 1)], B = P[Math.min(P.length - 1, i + 1)], t = B.clone().sub(A).normalize(), nz = t.y * lado, ny = -t.x * lado, s = nz * lado < 0 ? -1 : 1; for (const e of [0, 1]) { v.push((e - .5) * ancho * lado, p.y + ny * s * .025, p.x + nz * s * .025); u.push(e, 1 - d[i] / tot); } if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return tela(c, g);
}
const largoDe = pts => pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
/* carrocería: perfil de costado estirado a lo ancho */
function carroceria(perfil, ancho, color = CREMA) { const f = new T.Shape(); perfil.forEach(([z, y], i) => i ? f.lineTo(z, y) : f.moveTo(z, y)); f.closePath(); const g = new T.ExtrudeGeometry(f, { depth: ancho - .24, bevelEnabled: true, bevelSize: .0, bevelThickness: .12, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -(ancho - .24) / 2); g.rotateY(-Math.PI / 2); g.scale(1, 1, 1); return [g, color, 0, 0, 0]; }
const arco = (cz, cy, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cz + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const ruedas = (x, zs, r = .56) => zs.flatMap(z => [-1, 1].flatMap(s => [[cil(r, r, .4, 22), '#1c1a22', s * (x - .16), r, z, 0, 0, Math.PI / 2], [cil(r * .58, r * .58, .42, 16), '#c9c9d2', s * (x - .15), r, z, 0, 0, Math.PI / 2], [cil(r * .22, r * .22, .46, 8), '#8a8a96', s * (x - .15), r, z, 0, 0, Math.PI / 2]]));
const lateral = (L, H, y0, x, c, s) => { const g = new T.PlaneGeometry(L, H), m = tela(c, g); m.rotation.y = s * Math.PI / 2; m.position.set(s * (x + .012), y0 + H / 2, 0); return m; };
const franja = (x, c, w, p) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length; i += 3) x.bezierCurveTo(...p[i], ...p[i + 1], ...p[i + 2]); x.stroke(); };
const huecos = (x, L, H, zs, f) => { for (const z of zs) { x.fillStyle = '#15131b'; x.beginPath(); x.arc(f(z), H - .0, .74, Math.PI, 0); x.fill(); } };
const texto = (x, t, a, b, z, c, e = '400', w) => { x.fillStyle = c; x.font = `${e} ${z}px "Caveat Brush", Barlow, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; w ? x.fillText(t, a, b, w) : x.fillText(t, a, b); };

function armar({ L, A, y0, H, perfil, frente, cola, ejes, costado, pintaFrente, pintaCola, extra = [] }) {
  const g = new T.Group(), hw = A / 2; g.add(malla([carroceria(perfil, A), ...ruedas(hw, ejes), [caja(A - .5, .3, L - 1.5), OSCURO, 0, y0 - .02, 0], ...extra], true, new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: '#5a5a66', shininess: 55 })));
  /* el lado derecho mira con el frente a la derecha; el izquierdo, al revés */
  for (const s of [-1, 1]) { const [c, x] = lona(L, H), f = z => s > 0 ? L / 2 - z : z + L / 2; /* f: de la posición z al dibujo */
    x.save(); x.beginPath(); perfil.forEach(([z, y], i) => x[i ? 'lineTo' : 'moveTo'](f(z), H - (y - y0))); x.closePath(); x.clip(); if (s > 0) { x.save(); x.translate(L, 0); x.scale(-1, 1); costado(x, s); x.restore(); } else costado(x, s); huecos(x, L, H, ejes, f); costado.letras?.(x, L, H, f, s); x.restore(); g.add(lateral(L, H, y0, hw, c, s)); }
  for (const [pts, pinta, lado] of [[frente, pintaFrente, -1], [cola, pintaCola, 1]]) { const h = largoDe(pts), W = A - .22, [c, x] = lona(W, h); pinta(x, W, h); g.add(cinta(pts, W, c, lado)); }
  return g;
}
const faros = (x, W, y, k = 1) => [-1, 1].forEach(s => { rr(x, W / 2 + s * W * .36 - .3 * k, y, .6 * k, .24 * k, .1, '#fffbe6'); rr(x, W / 2 + s * W * .36 - .3 * k, y, .6 * k, .07 * k, .03, '#c9d6e6'); });
const traseras = (x, W, y, h = .5) => [-1, 1].forEach(s => { rr(x, W / 2 + s * W * .42 - .12, y, .24, h, .06, '#e3222f'); rr(x, W / 2 + s * W * .42 - .12, y + h * .66, .24, h * .3, .05, '#ffae2b'); });
const trio = (x, W, y, h) => [VERDE, NARANJA, VIOLETA].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, y + i * h, W, h + .01); });
const espejos = (hw, y, z) => [-1, 1].flatMap(s => [[caja(.08, .08, .5), OSCURO, s * (hw + .02), y + .32, z - .2], [caja(.14, .55, .3), OSCURO, s * (hw + .16), y, z - .48]]);

function micro(cartel = 'ENCUENTRO') {
  const L = 12.6, A = 2.9, y0 = .5, H = 3.75, F = -L / 2, C = L / 2, yt = y0 + H;
  const frente = [...arco(F + 1.5, yt - .6, .6, Math.PI / 2, Math.PI * .8, 5), [F + .55, yt - 1.15], [F + .2, 2.3], [F + .03, 1.7], [F, 1.3], [F, y0 + .3], [F + .15, y0]], cola = [...arco(C - .5, yt - .5, .5, Math.PI / 2, .1, 5), [C + .0, 2.4], [C, y0 + .2], [C - .12, y0]];
  const costado = (x, lado) => {
    franja(x, VIOLETA, 1.1, [[L, 1.9], [L * .7, 1.9], [L * .55, 3.5], [0, 3.35]]); franja(x, NARANJA, .36, [[L, 2.62], [L * .68, 2.62], [L * .5, 4.2], [0, 4.0]]); franja(x, VERDE, .36, [[L, 1.2], [L * .7, 1.2], [L * .5, 2.75], [0, 2.62]]);
    ventanas(x, 1.35, L - .35, .48, 1.35, 8, azar(lado > 0 ? 71 : 29), { k: 1.4, banderas: lado > 0 ? [[1, 0], [4, 2], [6, 3]] : [[0, 2], [2, 1], [5, 0]] }); if (lado > 0) rr(x, .72, 1.05, .9, 2.35, .1, VIDRIO), rr(x, .79, 1.12, .76, 2.2, .07, '#4a6a92');
    /* bodegas */ x.strokeStyle = '#00000038'; x.lineWidth = .03; for (const a of [3.95, 5.5, 7.05]) x.strokeRect(a, 2.5, 1.4, .8);
  }; costado.letras = (x, l, h, f) => texto(x, 'RUMBO AL ENCUENTRO', f(.6), .25, .36, '#5a2f96');
  return armar({ L, A, y0, H, ejes: [-3.5, 2.9, 4.2], frente, cola, costado, perfil: [...frente.slice().reverse(), ...cola], extra: [...espejos(A / 2, 2.9, F + .35), [caja(1.8, .24, 2.6), '#d9d3c6', 0, yt + .1, 1.2], [caja(1.1, .14, .8), '#d9d3c6', 0, yt + .06, -2.4]],
    pintaFrente: (x, W, h) => { rr(x, .25, .48, W - .5, .34, .08, '#15131b'); texto(x, [cartel].flat()[0], W / 2, .66, .31, '#ffcb3d', '400', W - .7); rr(x, .06, .88, W - .12, 1.55, .25, VIDRIO); rr(x, .13, .95, W - .26, 1.41, .2, '#5b7fa6'); x.save(); x.beginPath(); x.roundRect(.13, .95, W - .26, 1.41, .2); x.clip(); gente(x, .72, 2.32, 1.3, azar(23)); gente(x, 1.96, 2.32, 1.3, azar(31)); x.restore(); x.fillStyle = '#ffffff2e'; x.beginPath(); x.moveTo(1.3, .95); x.lineTo(1.75, .95); x.lineTo(1.25, 2.36); x.lineTo(.8, 2.36); x.fill(); trio(x, W, h - 1.5, .26); faros(x, W, h - .66); rr(x, 0, h - .28, W, .28, 0, OSCURO); },
    pintaCola: (x, W, h) => { rr(x, .25, .6, W - .5, .95, .2, VIDRIO); rr(x, .32, .67, W - .64, .81, .15, '#4f7299'); x.save(); x.beginPath(); x.roundRect(.32, .67, W - .64, .81, .15); x.clip(); const q = azar(15); [.8, 1.34, 1.88].forEach(a => gente(x, a, 1.42, 1.1, q)); x.restore(); trio(x, W, 1.75, .4); [cartel].flat().length > 1 ? texto(x, cartel.join(' · '), W / 2, 2.36, .36, '#2b1450', '400', W - .24) : texto(x, 'RUMBO AL ENCUENTRO', W / 2, 2.36, .34, '#2b1450', '400', W - .3); traseras(x, W, 3.0, .65); rr(x, 0, h - .3, W, .3, 0, OSCURO); } });
}
return micro;
})();
const bondi = R => { const g = micro(R.cartel); pegarRecuerdos(g); return g; };
/* ---------- Recuerdos: cada aventura terminada deja uno, y queda pegado en el micro ---------- */
const conEstrellas = n => !!(n && (n.ruta || deComision(n.anio)));
const maxEstrellas = () => NIVELES.filter(conEstrellas).length * 3;
const misEstrellas = () => NIVELES.reduce((a, n) => a + (conEstrellas(n) ? Math.min(3, guardado.estrellas[n.anio] || 0) : 0), 0);
const tieneDorada = () => misEstrellas() >= maxEstrellas();
const fotoDorada = (t = 180) => { const c = document.createElement('canvas'); c.width = c.height = t; dibujarInsigniaDorada(c.getContext('2d'), t / 2, t / 2, t * .9); return c.toDataURL(); };
const avisoDorada = () => `<div class="dorada-box"><img src="${fotoDorada(180)}" alt="Insignia dorada"><div><b>¡Insignia dorada!</b><span>Conseguiste las ${maxEstrellas()} estrellas del recorrido.</span></div></div>`;
const verInsignias = () => { const m = misRecuerdos(), est = misEstrellas(), max = maxEstrellas(), oro = est >= max; $('bViaje').classList.toggle('oro', oro); $('bViaje').innerHTML = `<span>${oro ? `<img src="${fotoDorada(96)}" alt="Insignia dorada">` : ''}${m.length ? m.slice(oro ? -2 : -3).map(a => `<img src="${fotoRecuerdo(a, 96)}" alt="">`).join('') : '<i>?</i>'}</span><b>Mis insignias<small>${m.length} de 39 · ${est}/${max} ★</small></b>`; };
const misRecuerdos = () => NIVELES.filter(n => RECUERDOS[n.anio] && (guardado.estrellas[n.anio] || guardado.palabras?.[n.anio])).map(n => n.anio);
function pegarRecuerdos(g) {
  const l = misRecuerdos(), oro = tieneDorada(); if (!l.length && !oro) return; const lona = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, tela = (c, w, h) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .35 })); };
  const [c, x] = lona(2048, 300), n = l.length, t = lerp(190, 132, lim(n / 24, 0, 1)); if (n > 12) { const col = Math.ceil(n / 2), an = 1900 / col, z = Math.min(138, an * (n > 24 ? 1.12 : .98)); l.forEach((a, i) => dibujarRecuerdo(x, a, 74 + an * ((i >> 1) + .5 + (i % 2 ? .22 : -.22)), i % 2 ? 222 : 80, z, ((i * 53) % 40 - 20) / 130, PUEBLOS)); } else l.forEach((a, i) => { const k = NIVELES.findIndex(q => q.anio === a), u = (k * .618034 + .12) % 1, f = [.3, .7, .5][k % 3]; dibujarRecuerdo(x, a, 90 + u * 1868, 300 * f + ((k * 37) % 30 - 15), t, ((k * 53) % 50 - 25) / 90, PUEBLOS); });
  if (oro) dibujarInsigniaDorada(x, 1920, 150, 210, .06);
  for (const s of [-1, 1]) { const m = tela(c, 8, 1.17); m.position.set(s * 1.49, 1.84, .1); m.rotation.y = s * Math.PI / 2; g.add(m); }
  const [b, y] = lona(640, 220); if (oro) dibujarInsigniaDorada(y, 320, 110, 185, 0); else l.slice(-4).forEach((a, i, q) => dibujarRecuerdo(y, a, 320 + (i - (q.length - 1) / 2) * 150, 112 + (i % 2 ? 12 : -10), 140, (i % 2 ? .12 : -.1), PUEBLOS)); const m = tela(b, 1.75, .6); m.position.set(0, 1.24, 6.36); g.add(m);
}
const fotoRecuerdo = (a, t = 120) => { const c = document.createElement('canvas'); c.width = c.height = t; dibujarRecuerdo(c.getContext('2d'), a, t / 2, t / 2, t * .84, 0, PUEBLOS); return c.toDataURL(); };
const premioDe = n => RECUERDOS[n.anio] ? `<div class="recuerdo"><img src="${fotoRecuerdo(n.anio, 160)}" alt=""><span>¡Ganaste una insignia!<b>${RECUERDOS[n.anio][0]}</b></span></div>` : '';
/* Alma y su gente, en 3D y con su nombre */
const enPersona = (p, s) => { const q = quienEs(s), n = q.edad < 14; return Object.assign(p, { edad: n ? 'infancia' : q.edad > 60 ? 'mayor' : 'adulta', e: n ? .66 + q.edad * .013 : 1.04, ancho: n ? 1 : .98, piel: tono(q.piel), pelo: q.edad > 60 ? CANAS[0] : tono(q.pelo), ropa: tono(q.ropa), pant: tono('#3a4a78'), peinado: q.rulos ? 2 : q.rodete ? 3 : q.trenzas ? 4 : 1, falda: false, barba: !!q.barba, baston: q.edad > 66, silla: false, capa: -1, mano: false, personaje: q.n }); };
function cartelito(esc, t) { const c = document.createElement('canvas'); c.width = 256; c.height = 88; const x = c.getContext('2d'); x.fillStyle = '#33204f'; x.beginPath(); x.roundRect(4, 4, 248, 64, 26); x.fill(); x.beginPath(); x.moveTo(112, 66); x.lineTo(144, 66); x.lineTo(128, 86); x.fill(); x.fillStyle = '#ffcb3d'; x.font = '400 50px "Caveat Brush", Barlow, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 37); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: m, depthTest: false, transparent: true, fog: false })); s.scale.set(2.5, .86, 1); s.renderOrder = 9; esc.add(s); return s; }
let vez = 0;
const luces = (x, y, z, a, b) => [-1, 1].flatMap(s => [[caja(.35, .16, .05), '#ff3b3b', s * x, y, a], [caja(.35, .16, .05), '#fff7cf', s * x, y, -b]]), ruedas = (x, z, r) => [-1, 1].flatMap(s => [...rueda(s * x, -z, r), ...rueda(s * x, z, r)]);
const auto = c => {
  const i = vez++, d = EP.k; c = EP.autos[i % 5];
  /* sedán cuadrado con portaequipaje */ if (d === 'd80' && i % 2 === 0) return malla([[caja(1.78, .5, 4.3), c, 0, .74, 0], [caja(1.8, .1, 4.36), '#d8d8dc', 0, .62, 0], [caja(1.5, .56, 1.9), '#33405a', 0, 1.26, .1], [caja(1.56, .1, 1.7), c, 0, 1.56, .1], [caja(1.3, .06, 1.3), '#c9c9d2', 0, 1.72, .1], [caja(.9, .3, .6), '#8a5a3a', -.1, 1.88, .1], [caja(1.86, .14, .12), '#d8d8dc', 0, .55, -2.18], [caja(1.86, .14, .12), '#d8d8dc', 0, .55, 2.18], ...ruedas(.8, 1.35, .35), ...luces(.68, .78, 0, 2.16, 2.16)], true, matBrillo);
  /* chiquito y redondeado de fierro */ if (d === 'd80') return malla([[caja(1.5, .55, 3.2), c, 0, .72, 0], [bola(.78), c, 0, .82, 0, 0, 0, 0, .93, .72, 1.5], [caja(1.3, .42, 1.3), '#33405a', 0, 1.22, .1], [caja(1.52, .1, .12), '#d8d8dc', 0, .5, -1.66], ...ruedas(.7, 1, .33), ...luces(.55, .78, 0, 1.63, 1.63)], true, matBrillo);
  /* tres puertas cuadradito */ if (d === 'd90' && i % 2) return malla([[caja(1.62, .58, 3.3), c, 0, .72, 0], [caja(1.48, .6, 2), '#2b3448', 0, 1.28, .45], [caja(1.52, .1, 1.9), c, 0, 1.6, .45], [caja(1.66, .2, .1), '#26262c', 0, .5, -1.66], [caja(1.66, .2, .1), '#26262c', 0, .5, 1.66], ...ruedas(.74, 1.05, .34), ...luces(.6, .8, 0, 1.68, 1.68)], true, matBrillo);
  /* camioneta alta */ if (d === 'd20') return i % 3 === 2 ? malla([[caja(1.95, .75, 4.7), c, 0, .95, 0], [caja(1.75, .75, 1.9), '#1f2531', 0, 1.65, -.35], [caja(1.8, .1, 1.8), c, 0, 2.05, -.35], [caja(1.7, .3, 1.8), '#26262c', 0, 1.36, 1.4], ...ruedas(.9, 1.5, .44), ...luces(.72, 1.08, 0, 2.36, 2.36)], true, matBrillo) : malla([[caja(1.88, .68, 4.1), c, 0, .86, 0], [bola(1), '#1f2531', 0, 1.3, .25, 0, 0, 0, .86, .56, 1.5], [caja(1.35, .08, 1.9), c, 0, 1.84, .35], [caja(1.5, .06, .05), '#ffffff', 0, 1.02, -2.06], [caja(1.6, .07, .05), '#ff3b3b', 0, 1.1, 2.06], [caja(1.92, .2, 4.14), '#26262c', 0, .55, 0], ...ruedas(.86, 1.3, .41)], true, matBrillo);
  return malla([[caja(1.8, .62, 4), c, 0, .72, 0], [caja(1.55, .55, 2), '#27304a', 0, 1.28, .2], [caja(1.5, .1, 1.8), c, 0, 1.58, .2], ...[-1, 1].flatMap(s => [...rueda(s * .82, -1.25, .36), ...rueda(s * .82, 1.25, .36), [caja(.35, .18, .05), '#ff3b3b', s * .65, .82, 2.01], [caja(.35, .18, .05), '#fff7cf', s * .65, .8, -2.01]])], true, matBrillo);
};
const camion = c => malla([[caja(2.4, 2, 2), c, 0, 1.75, -3.7], [caja(2.2, .75, .1), '#27304a', 0, 2.2, -4.72], [caja(2.5, .3, 7), '#3a3346', 0, .95, 1], [caja(2.5, 1.9, 6.6), '#b9854e', 0, 2.05, 1.2], [caja(2.55, .16, 6.7), '#7d5530', 0, 2.3, 1.2], [caja(2.3, .3, 6.2), '#e8cf6a', 0, 3.05, 1.2], ...[-1, 1].flatMap(s => [...rueda(s * 1.05, -3.6), ...rueda(s * 1.05, 1.8), ...rueda(s * 1.05, 3.4), [caja(.4, .2, .06), '#ff3b3b', s * .95, .95, 4.53]])]);
const tractor = () => malla([[caja(1, .9, 2.2), '#d8402f', 0, 1.3, -.8], [caja(1.3, .12, 1.4), '#d8402f', 0, 2.75, .8], [caja(1.1, .9, .1), '#27304a', 0, 2.2, 1.3], [cil(.07, .07, 1, 5), '#3a3346', .3, 2.1, -1.4], ...[-1, 1].flatMap(s => [...rueda(s * .9, .9, .85), ...rueda(s * .7, -1.6, .45)])]);
const vaca = () => malla([[caja(.9, .95, 1.9), '#8a4a2a', 0, 1.25, 0], [caja(.94, .5, .6), '#fff1d6', 0, 1.3, .2], [caja(.5, .55, .7), '#fff1d6', 0, 1.65, -1.2], [caja(.9, .1, .12), '#e8d9b8', 0, 1.95, -1.1], ...[[-.3, -.7], [.3, -.7], [-.3, .7], [.3, .7]].map(([x, z]) => [caja(.2, .85, .2), '#6b3820', x, .42, z])]);
const oveja = () => malla([[bola(.62), '#fff4e4', 0, .95, 0, 0, 0, 0, 1, .85, 1.25], [caja(.32, .4, .42), '#3a3346', 0, 1.15, -.85], ...[[-.25, -.4], [.25, -.4], [-.25, .45], [.25, .45]].map(([x, z]) => [caja(.12, .5, .12), '#3a3346', x, .25, z])]);
const guanaco = () => malla([[caja(.55, .62, 1.35), '#b9713c', 0, 1.25, 0], [caja(.5, .2, 1.2), '#f6e6cc', 0, .92, 0], [caja(.26, 1, .28), '#b9713c', 0, 1.95, -.68, .22], [caja(.27, .5, .1), '#f6e6cc', 0, 1.7, -.8, .22], [caja(.26, .28, .5), '#6d5648', 0, 2.46, -.92], [caja(.07, .22, .07), '#6d5648', -.09, 2.68, -.76], [caja(.07, .22, .07), '#6d5648', .09, 2.68, -.76], ...[[-.18, -.5], [.18, -.5], [-.18, .5], [.18, .5]].map(([x, z]) => [caja(.11, .95, .11), '#d9a878', x, .47, z])]);
const GEO = {
  guanaco: guanaco().geometry,
  choique: unir([[bola(.5), '#8d8172', 0, 1.15, 0, 0, 0, 0, .8, .75, 1.1], [cil(.05, .07, .9, 5), '#a59a8a', 0, 1.75, -.5, .15], [bola(.13), '#a59a8a', 0, 2.2, -.58], [caja(.05, .05, .2), '#4a4458', 0, 2.18, -.76], [cil(.04, .04, .9, 4), '#6d6257', -.15, .45, 0], [cil(.04, .04, .9, 4), '#6d6257', .15, .45, 0]]),
  coiron: unir([0, 1, 2, 3, 4, 5].map(i => [new T.ConeGeometry(.12, .95, 4), i % 2 ? '#e2c777' : '#cfae5c', Math.sin(i) * .22, .42, Math.cos(i) * .22, Math.cos(i) * .5, 0, -Math.sin(i) * .5])),
  jarilla: unir([[bola(.8, 0), '#6f7a3c', 0, .6, 0, 0, 0, 0, 1, .85, 1], [bola(.55, 0), '#8a9148', .6, .5, .3], [bola(.2, 0), '#f0c93a', .2, 1.2, .3], [bola(.17, 0), '#f0c93a', -.5, .95, .2]]),
  barda: unir([['#b98a58', 1.5, 1, .7, -.33], ['#b5643f', 1, .92, .34, .17], ['#d99a62', .92, .84, .22, .45], ['#a9573a', .84, .8, .24, .68], ['#e3b77c', .8, .78, .14, .87], ['#8f7a4e', .78, .77, .06, .97]].map(([c, a, b, h, y]) => [cil(b, a, h, 11), c, 0, y, 0])),
  sauce: unir([[cil(.2, .3, 2.6, 6), '#7a5a42', 0, 1.3, 0], [bola(1.9), '#9aa64a', 0, 3.7, 0, 0, 0, 0, 1.15, .8, 1.15], ...[0, 1, 2, 3, 4, 5].map(i => [new T.ConeGeometry(.55, 2.4, 5), '#8a9a41', Math.sin(i * 1.05) * 1.6, 2.3, Math.cos(i * 1.05) * 1.6, Math.PI])]),
  manzano: unir([[cil(.12, .18, 1.2, 5), '#7a5a42', 0, .6, 0], [bola(1.15), '#5d8a3c', 0, 1.9, 0], ...[0, 1, 2, 3, 4, 5, 6].map(i => [bola(.17, 0), '#d8342f', Math.sin(i * .9) * 1.08, 1.6 + (i % 3) * .35, Math.cos(i * .9) * 1.08])]),
  arbol: unir([[cil(.2, .34, 3, 6), '#7a5a42', 0, 1.5, 0], [cil(.08, .14, 1.8, 5), '#7a5a42', .7, 3, .2, 0, 0, -.7], [bola(1.9), '#4c7a3a', 0, 4.5, 0, .3, 0, 0, 1, .82, 1], [bola(1.35), '#5f9145', 1.2, 5.2, .4, 0, 1], [bola(1.3), '#46702f', -1.4, 4.1, -.4, 1], [bola(1.15), '#6b9c4b', -.4, 5.7, .5, 0, .5], [bola(1.05), '#527f3b', .5, 4, 1.4, .6], [bola(1), '#456c33', .3, 4.2, -1.5, 0, 0, .8]]),
  pasto: unir([0, 1, 2, 3, 4, 5, 6].map(i => [new T.ConeGeometry(.07, .5 + (i % 3) * .16, 3), i % 2 ? '#9dbb52' : '#7f9f43', Math.sin(i * 2.4) * .26, .24, Math.cos(i * 2.4) * .26, Math.cos(i * 2.4) * .3, 0, -Math.sin(i * 2.4) * .3])),
  flor: unir([0, 1, 2, 3].flatMap(i => [[cil(.018, .018, .5, 3), '#7f9f43', Math.sin(i * 2) * .3, .25, Math.cos(i * 2) * .3], [bola(.085, 0), ['#ffd84a', '#fff4df', '#b07be0', '#ffd84a'][i], Math.sin(i * 2) * .3, .52, Math.cos(i * 2) * .3]])),
  eucalipto: unir([[cil(.16, .3, 6, 6), '#c9b59a', 0, 3, 0], [bola(1.3), '#5e8560', 0, 7.6, 0, 0, 0, 0, 1, 1.4, 1], [bola(1.05), '#719a6b', .9, 5.9, .3, 0, 1, 0, 1, 1.3, 1], [bola(.95), '#547a57', -.8, 6.4, -.3, 0, 2, 0, 1, 1.3, 1], [bola(.7), '#7fa878', -.3, 4.8, .6, 0, 0, 0, 1, 1.2, 1]]),
  alamo: unir([[cil(.14, .2, 2, 5), '#8a7258', 0, 1, 0], [bola(1), '#d9b23c', 0, 5.2, 0, 0, 0, 0, .95, 4, .95], [bola(.8), '#c2982b', .15, 3.6, .2, 0, 0, 0, 1, 2.4, 1]]),
  quebracho: unir([[cil(.2, .3, 5.4, 6), '#6d4630', 0, 2.7, 0], [cil(.08, .14, 2, 5), '#6d4630', .7, 4.6, 0, 0, 0, -.8], [cil(.08, .14, 2, 5), '#6d4630', -.7, 4.4, 0, 0, 0, .8], [bola(1.7), '#5a7a35', 0, 6.3, 0, 0, 0, 0, 1.15, .55, 1.1], [bola(1.2), '#6f9142', 1.6, 5.8, .3, 0, 1, 0, 1, .55, 1], [bola(1.2), '#4d6c2d', -1.6, 5.6, -.2, 0, 2, 0, 1, .55, 1], [bola(.9), '#7d9c4b', .2, 6.9, .5, 0, 0, 0, 1, .5, 1]]),
  palma: unir([[cil(.13, .2, 5.6, 6), '#8f7a5e', 0, 2.8, 0], [bola(.6, 0), '#7a9a48', 0, 5.8, 0], ...Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.28, e = i % 2 ? .35 : -.25; return [new T.ConeGeometry(.34, 1.7, 3), i % 3 ? '#8fae55' : '#6f9142', Math.sin(a) * .9, 5.9 + e * .8, Math.cos(a) * .9, Math.cos(a) * (1.35 - e), 0, -Math.sin(a) * (1.35 - e), 1, 1, .35]; })]),
  cipres: unir([[cil(.16, .24, 1.6, 6), '#5f4734', 0, .8, 0], [new T.ConeGeometry(1.75, 3.2, 8), '#2f5f45', 0, 2.9, 0], [new T.ConeGeometry(1.4, 2.9, 8), '#386c4d', 0, 4.6, 0, 0, .4], [new T.ConeGeometry(1, 2.5, 8), '#437a56', 0, 6.2, 0, 0, .8], [new T.ConeGeometry(.55, 1.7, 7), '#4f8962', 0, 7.6, 0]]),
  lupino: unir([0, 1, 2, 3, 4].flatMap(i => [[cil(.02, .02, .4, 3), '#6f9142', Math.sin(i * 2.2) * .35, .2, Math.cos(i * 2.2) * .35], [new T.ConeGeometry(.1, .62, 5), ['#8a5fd0', '#b07be0', '#e58ac0', '#7a4bc2', '#9a7be8'][i], Math.sin(i * 2.2) * .35, .62, Math.cos(i * 2.2) * .35]])),
  cardon: unir([[cil(.34, .4, 5, 9), '#5f8a4a', 0, 2.5, 0], [bola(.34), '#6d9a55', 0, 5, 0], [cil(.2, .2, .9, 7), '#5f8a4a', .6, 2.6, 0, 0, 0, 1.57], [cil(.22, .22, 1.7, 7), '#688f50', 1, 3.35, 0], [bola(.22), '#6d9a55', 1, 4.2, 0], [cil(.2, .2, .8, 7), '#5f8a4a', -.55, 3.2, 0, 0, 0, 1.57], [cil(.22, .22, 1.3, 7), '#688f50', -.9, 3.8, 0], [bola(.22), '#6d9a55', -.9, 4.45, 0], [bola(.14, 0), '#fff4df', .1, 5.4, .05]]),
  roca: unir([[bola(1, 0), '#a9704a', 0, .4, 0, .3, .5, 0, 1.3, .8, 1], [bola(.6, 0), '#c28a5c', 1, .25, .4, 0, 1]]),
  mata: unir([[bola(.7, 0), '#7f8a4a', 0, .35, 0, 0, 0, 0, 1, .7, 1], [bola(.5, 0), '#9a9a55', .6, .25, .2]]),
  jacaranda: unir([[cil(.18, .32, 2.8, 6), '#6b5242', 0, 1.4, 0], [cil(.08, .14, 1.8, 5), '#6b5242', .7, 3, .2, 0, 0, -.7], [bola(1.85), '#9a6fd0', 0, 4.4, 0, .3, 0, 0, 1.1, .75, 1.1], [bola(1.3), '#b08ae2', 1.3, 4.9, .4, 0, 1], [bola(1.3), '#8a5fc4', -1.4, 4.1, -.4, 1], [bola(1.1), '#a980dc', -.3, 5.4, .5, 0, .5], [cil(2, 2, .05, 10), '#b79ae0', 0, .14, 0]]),
  lapacho: unir([[cil(.18, .3, 2.8, 6), '#5f4738', 0, 1.4, 0], [cil(.08, .14, 1.8, 5), '#5f4738', .7, 3, .2, 0, 0, -.7], [bola(1.75), '#e58ac0', 0, 4.4, 0, .3, 0, 0, 1.1, .78, 1.1], [bola(1.25), '#f0a4d2', 1.3, 4.9, .4, 0, 1], [bola(1.25), '#d672ac', -1.4, 4.1, -.4, 1], [bola(1.05), '#ee9acb', -.3, 5.4, .5, 0, .5]]),
  naranjo: unir([[cil(.16, .24, 1.7, 6), '#6b4e38', 0, .85, 0], [bola(1.5), '#3f7a3c', 0, 2.9, 0, 0, 0, 0, 1, .95, 1], ...Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, y = -.75 + i * .1, k = Math.sqrt(Math.max(0, 1 - y * y)) * 1.45; return [bola(.2, 0), '#ff9a2e', Math.cos(a) * k, 2.9 + y * 1.4, Math.sin(a) * k]; })]),
  poste: unir([[caja(.14, 1.3, .14), '#7a5a42', 0, .65, 0], [caja(.03, .03, 11), '#d8cfc0', 0, 1.1, 5.5], [caja(.03, .03, 11), '#d8cfc0', 0, .7, 5.5]]),
  luz: unir([[cil(.12, .18, 8, 6), '#7a6350', 0, 4, 0], [caja(2.4, .16, .16), '#7a6350', 0, 7.4, 0]]),
  silo: unir([[cil(2.6, 2.6, 8, 12), '#d5d9de', 0, 4, 0], [new T.ConeGeometry(2.8, 1.8, 12), '#aab2bb', 0, 8.9, 0], [cil(2, 2, 6, 12), '#c2c8cf', 5, 3, 0], [new T.ConeGeometry(2.2, 1.4, 12), '#9aa3ad', 5, 6.7, 0]]),
  molino: unir([[cil(.12, .8, 8, 4), '#a8a29a', 0, 4, 0], ...Array.from({ length: 8 }, (_, i) => [caja(.36, 1.4, .06), '#e8e2d6', Math.sin(i * .785) * .9, 8.2 + Math.cos(i * .785) * .9, .5, 0, 0, -i * .785]), [caja(.08, .7, 1.6), '#e8486f', 0, 8.2, -1]]),
  bomba: unir([[caja(3.4, .4, 1.6), '#4a4458', 0, .2, 0], [caja(.4, 4, .4), '#e8486f', 0, 2, 0, 0, 0, .15], [caja(.4, 4, .4), '#e8486f', 0, 2, 0, 0, 0, -.15], [caja(6, .5, .4), '#ffcb3d', 0, 4.1, 0, 0, 0, .22], [caja(.7, 1.5, .5), '#ffcb3d', -3, 3.2, 0], [caja(1.2, 1.4, 1), '#4a4458', 2.4, 1.1, 0]]),
  casa: unir([[caja(6, 3, 5), '#f3e2c4', 0, 1.5, 0], [caja(6.6, .3, 5.6), '#b5533a', 0, 3.1, 0], [caja(3, 1.2, 3), '#b5533a', -1, 3.6, 0], [caja(1, 2, .1), '#5a2f96', -1.5, 1, 2.52], [caja(1.3, 1, .1), '#27304a', 1.2, 1.7, 2.52], [caja(.1, 1, 1.3), '#27304a', -3.02, 1.7, 0], [caja(.1, 1, 1.3), '#27304a', 3.02, 1.7, 0]]),
  casa2: unir([[caja(5, 3.6, 6), '#e0a98a', 0, 1.8, 0], [caja(5.4, .5, 6.4), '#fff1d6', 0, 3.7, 0], [caja(.1, 2, 1), '#2f8f9d', -2.52, 1, -1], [caja(.1, 1, 1.5), '#27304a', -2.52, 2, 1.4], [caja(.1, 1, 1.5), '#27304a', 2.52, 2, 0], [cil(.6, .6, 1.2, 8), '#c2c8cf', 1, 4.5, 1]]),
};

for (const k of ['arbol', 'eucalipto', 'alamo', 'mata', 'coiron', 'jarilla', 'sauce', 'manzano', 'pasto', 'flor', 'quebracho', 'palma', 'cipres', 'lupino', 'cardon', 'jacaranda', 'lapacho', 'naranjo']) volumen(GEO[k]); volumen(GEO.barda, .8, 1.08);
/* ---------- Ambiente: cielo pintado, horizonte en capas, sol, luces ---------- */
const TB = (() => { const r = azar(99), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; })();
const ruido = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const q = (i, j) => TB[(i & 255) << 8 | j & 255]; return (q(X, Y) * (1 - u) + q(X + 1, Y) * u) * (1 - v) + (q(X, Y + 1) * (1 - u) + q(X + 1, Y + 1) * u) * v; };
const nube = (x, y) => ruido(x, y) * .5 + ruido(x * 2.1 + 7, y * 2.1) * .26 + ruido(x * 4.3, y * 4.3 + 3) * .15 + ruido(x * 8.9 + 1, y * 8.9) * .09;
const suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const SOL = (() => { const v = [-330, 175, -900], l = Math.hypot(...v); return v.map(x => x / l); })();
const cielos = new Map();
/* se pinta una sola vez por paisaje y queda como textura: no cuesta nada al jugar */
function pintarCielo(n) {
  const clave = n.cielo + n.sol + n.niebla; if (cielos.has(clave)) return cielos.get(clave);
  const W = tactil ? 1024 : 1536, H = tactil ? 288 : 400, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), D = im.data, top = rgb(n.cielo[0]), hor = rgb(n.cielo[1]), nie = rgb(n.niebla), med = n.cielo[2] ? rgb(n.cielo[2]) : top.map(v => v * .45 + 255 * .55), sol = rgb(n.sol), luz = sol.map(v => v * .4 + 255 * .6), som = med.map((v, i) => v * .62 + (top[i] * .35 + hor[i] * .65) * .38);
  for (let j = 0; j < H; j++) {
    const v = 1 - (j + .5) / H, el = v * v * Math.PI / 2, y = Math.sin(el), r = Math.cos(el), base = hor.map((h, i) => lerp(lerp(lerp(nie[i], h, suave(0, .05, y)), med[i], suave(.02, .3, y)), top[i], suave(.2, .85, y))), k = 1 / (y + .1), vis = suave(.03, .15, y);
    for (let i = 0; i < W; i++) {
      const a = (i + .5) / W * Math.PI * 2, dx = -Math.cos(a) * r, dz = Math.sin(a) * r, g = Math.max(0, dx * SOL[0] + y * SOL[1] + dz * SOL[2]), br = Math.min(1, Math.pow(g, 9) * .3 + Math.pow(g, 70) * .5); let op = 0, li = 0;
      if (vis > 0) { const px = dx * k * 1.25 + 31, pz = dz * k * 1.25 + 17, d = nube(px, pz); op = suave(.53, .7, d) * vis * .92; if (op > .004) li = lim(.52 + (d - nube(px + SOL[0] * .3, pz + SOL[2] * .3)) * 3.2 + br * .5, 0, 1); }
      const o = (j * W + i) * 4, gr = (TB[o & 65535] - .5) * 2.4; for (let q = 0; q < 3; q++) { let z = lerp(base[q], luz[q], br); z = lerp(z, lerp(som[q], luz[q], li), op); D[o + q] = z + gr; } D[o + 3] = 255;
    }
  }
  x.putImageData(im, 0, 0); cielos.set(clave, c); return c;
}
/* un cordón de horizonte que rodea toda la escena; franjas = [[hasta, color], ...] de abajo hacia arriba */
function cordon(rad, alto, franjas, bruma, cuanto, seg = 260, tope = 0) {
  const P = [], C = [], br = new T.Color(bruma), hs = Array.from({ length: seg + 1 }, (_, i) => alto((i % seg) / seg * Math.PI * 2)), c = new T.Color(), q = new T.Color();
  for (let i = 0; i < seg; i++) { let f0 = -.25; for (const [f1, col] of franjas) { const v = [[i, f0], [i + 1, f0], [i, f1], [i + 1, f1]].map(([k, f]) => { const a = k / seg * Math.PI * 2; return [Math.cos(a) * rad, tope ? Math.min(hs[k], f * tope) : hs[k] * f, Math.sin(a) * rad, f]; }); c.set(col); for (const n of [0, 2, 1, 1, 2, 3]) { const p = v[n]; P.push(p[0], p[1], p[2]); q.copy(c).lerp(br, lim(cuanto + (1 - Math.max(0, p[3])) * .3, 0, 1)); C.push(q.r, q.g, q.b); } f0 = f1; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }));
}
const anillo = (f, d = 0) => a => ruido(Math.cos(a) * f + 40 + d, Math.sin(a) * f + 40 - d);
function ambiente(esc, n) {
  const cielo = new T.Group(), g = new T.SphereGeometry(1150, 48, 40, 0, Math.PI * 2, 0, Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, Math.sqrt(uv.getY(i)));
  const tx = new T.CanvasTexture(pintarCielo(n)); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter;
  cielo.add(new T.Mesh(g, new T.MeshBasicMaterial({ map: tx, side: T.BackSide, fog: false, depthWrite: false })), new T.Mesh(new T.SphereGeometry(1140, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new T.MeshBasicMaterial({ color: n.niebla, side: T.BackSide, fog: false, depthWrite: false })));
  const sol = new T.Mesh(new T.CircleGeometry(44, 48), new T.MeshBasicMaterial({ color: '#fffbea', fog: false })); sol.position.set(SOL[0] * 1090, SOL[1] * 1090, SOL[2] * 1090); sol.lookAt(0, 0, 0); cielo.add(sol);
  let sierra; const h1 = anillo(5), h2 = anillo(13, 5), h3 = anillo(48, 9);
  if (n.sierras) { sierra = new T.Group(); [[960, 1.25, 7, '#8a86b4', .4], [900, .9, 12, '#6d7299', .24], [840, .55, 19, '#5b7070', .1]].forEach(([R, e, f, c, b], i) => { const p = anillo(f, i * 11), q = anillo(f * 5, i * 7); sierra.add(cordon(R, a => (24 + 115 * p(a) + 26 * q(a)) * e, [[.45, c], [1, c]], n.niebla, b)); }); cielo.add(sierra); }
  if (n.bardas) [[960, 1.5, 3, .42], [890, 1, 8, .18]].forEach(([R, e, d, b]) => { const p = anillo(9, d), q = anillo(60, d); cielo.add(cordon(R, a => (16 + Math.round(suave(.2, .8, p(a)) * 4) * 14 + q(a) * 4) * e, [[.3, '#b98a58'], [.48, '#b5643f'], [.6, '#dca46c'], [.76, '#a9573a'], [.88, '#e0b27c'], [1, '#94623f']], n.niebla, b, 420, 76 * e)); });
  if (n.nevados) { const p = anillo(9, 3), q = anillo(42, 8), t = anillo(8, 21), u = anillo(40, 2); cielo.add(cordon(980, a => 46 + 150 * p(a) + 44 * q(a), [[.42, '#6d86ab'], [.62, '#8ba3c4'], [1, '#f7fbff']], n.niebla, .22, 420), cordon(910, a => 22 + 88 * t(a) + 26 * u(a), [[.7, '#4f7187'], [1, '#e9f1f8']], n.niebla, .16, 420), cordon(850, a => 14 + 30 * p(a + 2) + 12 * q(a), [[1, '#2f5d4c']], n.niebla, .14, 520)); }
  if (n.colores && !Array.isArray(n.colores)) { const p = anillo(8, 4), q = anillo(38, 6), t = anillo(13, 15); cielo.add(cordon(960, a => 40 + 110 * p(a) + 24 * q(a), [[1, '#a58a9c']], n.niebla, .4, 380), cordon(890, a => 20 + 92 * t(a) + 20 * q(a), [[.16, '#b98a5a'], [.3, '#c4573d'], [.42, '#e8b36a'], [.54, '#8f4a63'], [.66, '#d8c79a'], [.78, '#6f9a88'], [.9, '#c9643f'], [1.2, '#9a4a52']], n.niebla, .12, 460, 118), cordon(830, a => 8 + 20 * t(a + 1.7) + 9 * q(a), [[1, '#7d7d45']], n.niebla, .16, 420)); }
  /* arboleda y lomas lejanas */
  if (!n.bardas && !n.nevados && !(n.colores && !Array.isArray(n.colores))) { cielo.add(cordon(880, a => 13 + 26 * h1(a), [[1, '#7f9a72']], n.niebla, .5)); cielo.add(cordon(820, a => 7 + 9 * h2(a) + 13 * h3(a) * suave(.35, .6, h2(a)), [[1, '#4f7350']], n.niebla, .34, 720)); }
  cielo.traverse(o => { o.renderOrder = -1; }); esc.add(cielo);
  esc.fog = new T.Fog(n.niebla, 150, 700);
  esc.add(new T.HemisphereLight('#d5e4ff', n.suelo ? n.suelo[1] : '#c9a98c', 1.75));
  const l = new T.DirectionalLight(n.sol, 3.1), sm = tactil ? 1024 : 2048; l.castShadow = true; l.shadow.mapSize.set(sm, sm);
  Object.assign(l.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 190 }); l.shadow.bias = -.0008; l.shadow.normalBias = .05; esc.add(l, l.target);
  const mover = p => { cielo.position.copy(cam.position); cielo.position.y = 0; l.target.position.copy(p); l.position.set(p.x - 42, p.y + 62, p.z + 26); }; mover.sierra = sierra; mover.sol = l; mover.cielo = cielo; return mover;
}
function liberar(esc) { esc?.traverse(o => { if (o.geometry && !compartida.has(o.geometry)) o.geometry.dispose(); if (o.material && !FIJOS.has(o.material)) { o.material.map?.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isLight) { o.shadow?.map?.dispose(); o.dispose?.(); } }); render.renderLists.dispose(); }
const compartida = new Set([...Object.values(GEO), ...Object.values(PARTES), ...Object.values(LEJOS), TELA_CAPA, TELA_MANO, MANO_CUAD, CAPA_CUAD]);

/* ---------- Partículas simples ---------- */
/* tela al viento: el tiempo es compartido y el movimiento lo hace la placa de video */
const viento = { value: 0 };
const ondear = (m, f) => { m.onBeforeCompile = s => { s.uniforms.uT = viento; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${f}`); }; m.customProgramCacheKey = () => f; return m; };
const ASTA = 'float fa = 0.; \n#ifdef USE_INSTANCING\nfa = instanceMatrix[3].x * 1.7 + instanceMatrix[0].x * 5.;\n#endif\ntransformed.z += (sin(position.x * 4.2 - uT * 7. + fa) * .17 + sin(position.x * 2.1 - uT * 4.3 + fa + position.y) * .1) * position.x; transformed.y -= position.x * position.x * .07;';
const PANO = 'transformed.z += sin(position.x * 1.25 + uT * 3.4) * .13 + sin(position.x * 2.9 - uT * 5.1 + position.y * 2.) * .05; transformed.y += sin(position.x * .9 + uT * 2.6) * .06;';
const perro = c => { const m = malla([[caja(.26, .3, .7), c, 0, .5, 0], [caja(.24, .26, .28), c, 0, .74, -.42], [caja(.13, .12, .17), c, 0, .69, -.62], [caja(.07, .14, .05), '#2b2622', -.1, .9, -.38], [caja(.07, .14, .05), '#2b2622', .1, .9, -.38], ...[[-.09, -.26], [.09, -.26], [-.09, .26], [.09, .26]].map(([x, z]) => [caja(.07, .38, .07), c, x, .19, z])]), q = malla([[cil(.03, .04, .34, 4), c, 0, .14, .08, .6]]); q.position.set(0, .56, .33); m.add(q); return m; };
/* murales pintados: rostros, manos, flores y una consigna */
function mural(k, frase) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const x = c.getContext('2d'), F = ['#5a2494', '#0f6f73', '#c8325f', '#2f6f3f', '#e08a1e'][k % 5], r = azar(k * 77 + 5), circ = (a, b, q, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); };
  x.fillStyle = F; x.fillRect(0, 0, 1024, 384); for (let i = 0; i < 9; i++) { x.globalAlpha = .28; circ(r() * 1024, r() * 384, 40 + r() * 90, ['#ffcb3d', '#ff8fa9', '#b07be0', '#5fd08a'][i % 4]); } x.globalAlpha = 1;
  const flor = (a, b, q, f) => { for (let i = 0; i < 6; i++) circ(a + Math.cos(i * 1.047) * q, b + Math.sin(i * 1.047) * q, q * .62, f); circ(a, b, q * .55, '#ffcb3d'); };
  const cara = (a, i) => { const p = PIEL[(k * 3 + i * 2) % PIEL.length], h = ['#2a1a14', '#d9d9de', '#6e4423', '#171214', '#b8326a', '#4a2c1a'][(k + i * 2) % 6], e = (k + i) % 4; if (e === 0) { x.fillStyle = h; x.beginPath(); x.ellipse(a, 205, 74, 100, 0, 0, 7); x.fill(); } else if (e === 1) for (let q = 0; q < 9; q++) circ(a + Math.cos(q * .7 + 3.1) * 58, 158 + Math.sin(q * .7 + 3.1) * 50, 36, h); else circ(a, 150, 64, h); if (e === 3) circ(a, 84, 25, h); x.fillStyle = ['#ff4f7b', '#ffcb3d', '#8a4fd0', '#2fa35a'][(i + k) % 4]; x.beginPath(); x.ellipse(a, 384, 104, 108, 0, 0, 7); x.fill(); x.fillStyle = p; x.fillRect(a - 19, 222, 38, 70); x.beginPath(); x.ellipse(a, 182, 50, 62, 0, 0, 7); x.fill(); x.strokeStyle = '#2b1450'; x.lineWidth = 5; x.lineCap = 'round'; for (const l of [-1, 1]) { x.beginPath(); x.arc(a + l * 20, 178, 9, 3.4, 6); x.stroke(); } x.beginPath(); x.arc(a, 200, 17, .3, 2.84); x.stroke(); if ((k + i) % 5 === 2) { x.fillStyle = h; x.beginPath(); x.arc(a, 204, 42, .1, 3.04); x.fill(); x.strokeStyle = '#fff4df'; x.beginPath(); x.arc(a, 205, 14, .3, 2.84); x.stroke(); } };
  [110, 268, 426].forEach(cara); flor(28, 330, 24, '#ff8fa9'); flor(190, 352, 20, '#fff4df'); flor(350, 350, 22, '#ff8fa9'); flor(505, 338, 24, '#fff4df'); flor(985, 48, 24, '#ff8fa9');
  const l = frase.split('|'); x.fillStyle = '#fff8ea'; x.textAlign = 'center'; x.textBaseline = 'middle'; const alto = Math.min(92, 330 / l.length); l.forEach((q, i) => { let t = alto; do { x.font = `400 ${t}px "Caveat Brush", Barlow, sans-serif`; t *= .94; } while (x.measureText(q).width > 440); x.fillText(q, 775, 196 + (i - (l.length - 1) / 2) * alto * .98); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(9.2, 3.45), new T.MeshLambertMaterial({ map: t })); m.receiveShadow = true; return m;
}
/* humo de color: pocos copos grandes y suaves */
class Humo {
  constructor(esc, n, colores) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, r = i ? 24 : 0, X = 64 + Math.cos(a) * r, Y = 64 + Math.sin(a) * r, g = x.createRadialGradient(X, Y, 0, X, Y, 38); g.addColorStop(0, '#ffffffa8'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } const map = new T.CanvasTexture(c);
    this.l = Array.from({ length: n }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color: colores[i % colores.length], transparent: true, depthWrite: false, opacity: 0 })); esc.add(s); return { s, v: i / n * 3.4, k: i % colores.length }; }); }
  paso(dt, x, z, f) { for (const p of this.l) { p.v -= dt; if (p.v <= 0) { p.v = 3.4; const l = p.k ? 1 : -1; p.s.position.set(x * .3 + l * (5.7 + Math.random() * .9), 2, z + Math.random() * 1.5); p.vx = l * (.3 + Math.random() * .7); p.s.material.rotation = Math.random() * 6; } const u = 1 - p.v / 3.4; p.s.position.x += (p.vx || 0) * dt; p.s.position.z -= 2.2 * dt; p.s.position.y += (1.5 - u * .6) * dt; p.s.scale.setScalar(1.3 + u * 5); p.s.material.opacity = Math.min(1, u * 7) * (1 - u) * f; } }
}
class Polvo {
  constructor(esc, n, geo, colores, recto) { this.recto = recto; this.m = new T.InstancedMesh(geo, matB, n); this.m.frustumCulled = false; this.l = Array.from({ length: n }, () => ({ v: 0 })); this.i = 0; const c = new T.Color(); for (let i = 0; i < n; i++) this.m.setColorAt(i, c.set(colores[i % colores.length])); esc.add(this.m); }
  tirar(x, y, z, vx, vy, vz, vida, tam, g = 0) { Object.assign(this.l[this.i++ % this.l.length], { x, y, z, vx, vy, vz, v: vida, t: vida, tam, g }); }
  paso(dt) { this.l.forEach((p, i) => { if (p.v > 0) { p.v -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= p.g * dt; O.position.set(p.x, p.y, p.z); this.recto ? O.rotation.set(.25, 0, 0) : O.rotation.set(p.v * 5, p.v * 4, i); O.scale.setScalar(Math.max(.001, p.tam * Math.min(1, p.v / p.t * 2))); } else O.scale.setScalar(.0001); O.updateMatrix(); this.m.setMatrixAt(i, O.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
}

/* ---------- Sonido (sintetizado, sin archivos) ---------- */
const S = {
  ini() { if (this.c) { this.c.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(); this.g = c.createGain(); this.g.gain.value = guardado.sonido ? .5 : 0; this.g.connect(c.destination);
    const o = this.mo = c.createOscillator(), o2 = this.mo2 = c.createOscillator(), f = c.createBiquadFilter(); this.mg = c.createGain(); this.mg.gain.value = 0; o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 240; o.connect(f); o2.connect(f); f.connect(this.mg); this.mg.connect(this.g); o.start(); o2.start(); },
  motor(v, on) { if (!this.c) return; const t = this.c.currentTime; this.mo.frequency.setTargetAtTime(38 + v * 2, t, .1); this.mo2.frequency.setTargetAtTime(19 + v, t, .1); this.mg.gain.setTargetAtTime(on ? .16 : 0, t, .15); },
  nota(f, d = .2, v = .2, tipo = 'triangle', cuando = 0) { if (!this.c) return; const t = this.c.currentTime + cuando, o = this.c.createOscillator(), g = this.c.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(this.g); o.start(t); o.stop(t + d); return o; },
  bombo(v = .5, aro) { if (!this.c) return; if (aro) return this.nota(720, .05, v * .4, 'square'); const o = this.nota(120, .34, v, 'sine'); o.frequency.exponentialRampToValueAtTime(48, this.c.currentTime + .2); },
  sube() { this.nota(523, .14, .16); this.nota(784, .2, .16, 'triangle', .07); }, mal() { this.nota(110, .3, .3, 'sawtooth'); this.nota(82, .4, .3, 'square', .05); },
  gana() { [392, 523, 659, 784, 1047].forEach((f, i) => this.nota(f, .4, .2, 'triangle', i * .12)); }, bocina() { this.nota(330, .5, .2, 'sawtooth'); this.nota(415, .5, .2, 'sawtooth'); },
};

/* ---------- Controles ---------- */
const K = {}, TECLAS = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'arr', KeyW: 'arr', ArrowDown: 'aba', KeyS: 'aba', Space: 'acc' };
const pal = { x: 0, y: 0 };
addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { if (J && !J.demo) $('panel').hidden ? pausar() : $('bSeguir')?.click(); return; } const k = TECLAS[e.code]; if (!k || !$('panel').hidden || !J || J.demo) return; e.preventDefault(); if (!K[k] && k === 'acc') J.accion?.(); K[k] = 1; });
addEventListener('keyup', e => { const k = TECLAS[e.code]; if (k) K[k] = 0; });
const soltar = () => { for (const k in K) K[k] = 0; pal.x = pal.y = 0; $('palanca').style.cssText = ''; document.querySelectorAll('#tactil .on').forEach(b => b.classList.remove('on')); };
addEventListener('blur', soltar);
document.querySelectorAll('#tactil [data-k]').forEach(b => { const s = v => e => { e.preventDefault(); K[b.dataset.k] = v; b.classList.toggle('on', !!v); }; b.addEventListener('pointerdown', s(1)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, s(0)); });
{ const p = $('palanca'); let id = null; const mover = e => { if (e.pointerId !== id) return; const r = p.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } pal.x = x; pal.y = y; p.style.setProperty('--x', x * 42 + 'px'); p.style.setProperty('--y', y * 42 + 'px'); };
  p.addEventListener('pointerdown', e => { id = e.pointerId; p.setPointerCapture(id); mover(e); }); p.addEventListener('pointermove', mover); for (const n of ['pointerup', 'pointercancel']) p.addEventListener(n, () => { id = null; pal.x = pal.y = 0; p.style.cssText = ''; }); }
/* el agite: cada toque llena la barra de energía; también se puede dejar apretado */
{ const b = $('bombo'); b.addEventListener('pointerdown', e => { e.preventDefault(); J?.accion?.(); K.acc = 1; }); for (const q of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(q, () => { K.acc = 0; }); b.addEventListener('contextmenu', e => e.preventDefault());
  b.insertAdjacentHTML('beforeend', '<span id="energia" aria-hidden="true"><u></u><em></em></span>');
  document.head.insertAdjacentHTML('beforeend', `<style>#bombo i{display:none}#bombo{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transition:transform .08s}#bombo.bien{transform:scale(.94)}
#energia{position:absolute;left:50%;bottom:calc(100% + 20px);width:min(300px,74vw);height:36px;transform:translateX(-50%);box-sizing:border-box;border:4px solid #fff8ea;border-radius:19px 15px 20px 14px;background:#2b1450;overflow:hidden;box-shadow:0 3px 0 #0005}#energia u{position:absolute;inset:0;width:calc(var(--e,0)*100%);background:linear-gradient(90deg,#8a4fd0,#ff4f7b 55%,#ffcb3d);background-size:min(292px,73vw) 100%}
#energia em{position:absolute;inset:0;display:grid;place-items:center;font:400 21px/1 "Caveat Brush",cursive;color:#fff8ea;white-space:nowrap;text-shadow:0 0 3px #2b1450,0 1px 3px #2b1450,0 0 7px #2b1450}#bombo.llena,#bombo.marea{background:#ffcb3d;border-color:#fff8ea}#bombo.llena{animation:latir .5s infinite alternate}#bombo.llena #energia{border-color:#ffcb3d}@keyframes latir{to{transform:scale(1.09)}}@media(prefers-reduced-motion:reduce){#bombo,#bombo.llena{animation:none;transition:none}}
@media(max-height:480px){#energia{height:30px;bottom:calc(100% + 13px);width:230px}#energia u{background-size:222px 100%}#energia em{font-size:18px}}</style>`); }
const barra = (e, texto, boton, clase = '') => { const b = $('bombo'); b.style.setProperty('--e', e.toFixed(3)); const t = b.querySelector('em'); if (t.textContent !== texto) t.textContent = texto; const n = b.childNodes[1]; if (n.nodeType === 3 && n.data !== boton) n.data = boton; b.classList.toggle('llena', clase === 'llena'); b.classList.toggle('marea', clase === 'marea'); };
const golpe = e => { S.bombo(.55); S.nota(260 + e * 360, .1, .07); if (!calmo) navigator.vibrate?.(12); $('bombo').classList.add('bien'); setTimeout(() => $('bombo').classList.remove('bien'), 90); };
const ejeX = () => lim((K.der || 0) - (K.izq || 0) + pal.x, -1, 1), ejeY = () => lim((K.aba || 0) - (K.arr || 0) + pal.y, -1, 1);

/* ---------- HUD ---------- */
let avisoT = 0;
const avisar = (t, mal, d = 1.8) => { const a = $('aviso'); a.textContent = t; a.className = 'ver' + (mal ? ' mal' : ''); avisoT = d; };
const datos = lista => { const e = $('datos'); if (e.children.length !== lista.length) e.innerHTML = lista.map(() => '<div class="dato"><span></span><span class="num"></span><i><b></b></i></div>').join('');
  lista.forEach(([n, v, barra, mal], i) => { const d = e.children[i]; d.children[0].textContent = n; const u = d.children[1]; if (u.textContent !== String(v)) u.textContent = v; u.hidden = v === ''; d.children[2].hidden = barra == null; if (barra != null) d.children[2].firstChild.style.width = barra * 100 + '%'; d.classList.toggle('mal', !!mal); }); };
const camino = marcas => { $('camino').hidden = false; $('camino').innerHTML = marcas.map(([p, c]) => `<span class="${c}" style="left:${p * 100}%"></span>`).join('') + '<span class="yo"></span>'; };
const avance = p => { $('camino').lastChild.style.left = lim(p, 0, 1) * 100 + '%'; };
const reloj = m => `${String((m / 60 | 0) % 24).padStart(2, '0')}:${String((m / 5 | 0) * 5 % 60).padStart(2, '0')}`;

/* =====================================================================
   ETAPA 1 · LA RUTA
   ===================================================================== */
const PULSO_CORTE = .72;
class Ruta {
  constructor(n, demo) {
    fijarEpoca(n); this.n = n; this.demo = demo; const R = this.R = n.ruta, esc = this.esc = new T.Scene(), r = azar(R.semilla), L = this.L = R.largo;
    this.luz = ambiente(esc, R); this.s = demo ? 60 : 0; this.off = 2.7; this.v = demo ? 20 : 0; this.lat = 0; this.t = 0; this.min = 360; this.nafta = 100; this.ayuda = []; $('ayudan').innerHTML = ''; this.sube = 0; this.golpe = 0; this.rafaga = 0; this.t2 = 0;
    this.paradas = R.paradas.map(([nombre, p, c]) => ({ nombre, s: p * L, total: c, quedan: Array.from({ length: c }, () => mezcla(r)) })); this.total = this.paradas.reduce((a, p) => a + p.total, 0); { const k = ALMA.parada[n.anio], z = this.paradas[k]; if (z && !demo) { const s = ALMA.capitulos[n.anio].q, g = z.quedan; this.alma = enPersona(g[g.length - 1], s[0]); if (s[1]) enPersona(g[g.length - 2], s[1]); this.almaEn = z; this.nom = cartelito(esc, ALMA.nombre); } if (!R.historia) [.13, .43, .77].forEach((u, i) => { const s = u * L, c = letrero([EP.ruta[i]], 6.4, 1.7, ['#2f5fb0', '#b5512f', '#3a6a4a'][i], '#fff4df', '#fff4df'); this.poner(c, s, -12.6, .1); c.position.y += 3.6; const p = malla([[cil(.1, .1, 3.6, 5), '#8b8794', -2.3, 1.8, -.1], [cil(.1, .1, 3.6, 5), '#8b8794', 2.3, 1.8, -.1]]); this.poner(p, s, -12.6, .1); esc.add(c, p); }); }
    this.alto2 = .6; this.bus = bondi(R); this.agua = R.lluvia && !demo ? new Polvo(esc, 260, new T.BoxGeometry(.035, 1.3, .035), ['#eef3ff', '#c3d1ee'], true) : null; this.moja = 0; esc.add(this.bus); this.gente = new Gente(esc, 120, PARTES, 1.18); this.orilla = demo ? Array.from({ length: 40 }, (_, i) => Object.assign(mezcla(r), { s: 40 + (i / 5 | 0) * (L - 80) / 8 + i % 5 * 1.5, o: (i / 5 | 0) % 2 ? 9.6 + i % 2 : -9.6 - i % 2 })) : []; this.polvo = new Polvo(esc, 70, bola(.5, 0), [R.suelo[1], '#e9d8b8']);
    this.corte = R.corte && !demo ? { ...R.corte, s: R.corte.en * L, est: 'lejos' } : null; this.extra = 0; this.armarMochila(demo); this.mujeres = (R.mujeres || []).map(([id, p]) => ({ s: p * L, m: MUJERES.find(m => m.id === id) })); this.terreno(r); this.costado(r); this.memoria(r); if (this.corte) this.armarCorte(r);
    this.trafico = demo ? [] : [camion('#d8402f'), auto('#4f7fd0'), auto('#fff1d6'), camion('#2f8f9d'), auto('#e8486f'), auto('#ffcb3d'), tractor()].map((m, i) => { esc.add(m); const o = { m, largo: i === 0 || i === 3 ? 4.7 : 2.3 }; this.reponer(o, i, 130 + i * 75); return o; });
    this.obst = []; if (!demo) { const nb = 14; for (let i = 0; i < nb; i++) { const s = (.07 + i / nb * .88 + r() * .02) * L; if (this.cerca(s, 45) || R.historia) continue; if (i % 4 === 2) for (let j = 0; j < 3; j++) { const m = { vaca, oveja, guanaco }[R.animal](); esc.add(m); this.obst.push({ tipo: R.animal, s: s + j * 3, off: -7 + j * 2, v: 1.1 + r() * .5, m, f: r() * 6 }); } else { const m = malla([[cil(1.25, 1.35, .05, 9), '#2b2830', 0, .07, 0], [cil(.8, .9, .05, 8), '#17151b', .1, .09, .1]], false); esc.add(m); const o = { tipo: 'bache', s, off: r() < .7 ? 2.6 : -2.4, m }; this.poner(m, s, o.off); this.obst.push(o); } } }
    if (R.historia) { this.hitos = NIVELES.filter(n => n.hito).map((n, i, a) => ({ n, s: 170 + i * (L - 330) / (a.length - 1), g: Array.from({ length: 6 + i * 4 }, (_, j) => Object.assign(mezcla(r), { l: j % 2 ? 1 : -1, d: (j / 2 | 0) })) }));
      for (const h of this.hitos) { const c = letrero([String(h.n.anio), h.n.hito], 17, 4.6, '#5a2f96', '#ffcb3d', '#fff4df'); this.poner(c, h.s, 0); c.position.y += 9; const p = malla([[cil(.3, .36, 11.3, 6), '#ff4f7b', -8.9, 5.6, -.2], [cil(.3, .36, 11.3, 6), '#ff4f7b', 8.9, 5.6, -.2]]); this.poner(p, h.s, 0); esc.add(c, p); for (const q of h.g) { const [x, y, z, g] = this.pos(h.s - 14 + q.d * 1.5, q.l * (11.6 + (q.d % 2) * .9)); Object.assign(q, { x, y, z, ry: g + q.l * Math.PI / 2 }); } } }
    cam.position.set(0, 9, 30); this.cx = 0;
  }
  X(s) { const c = this.R.curvas, k = lim(s / 120, 0, 1) * lim((this.L + 60 - s) / 160, 0, 1); return c * k * (46 * Math.sin(s / 175) + 18 * Math.sin(s / 83 + 1)); }
  Y(s) { return this.R.lomas * (Math.sin(s / 118) + .6 * Math.sin(s / 57 + 2)) * lim((this.L + 60 - s) / 200, 0, 1); }
  H(s) { return Math.atan((this.X(s + 1) - this.X(s - 1)) / 2); }
  pos(s, o) { const h = this.H(s); return [this.X(s) + o * Math.cos(h), this.Y(s), -s + o * Math.sin(h), -h]; }
  /* corte de ruta: una lucha del lugar y dos caminos posibles */
  armarCorte(r) {
    const c = this.corte, g = c.obj = new T.Group(), cs = ['#ff4f7b', '#ffcb3d', '#2fa35a', '#7a3fc0', '#f58220'];
    if (c.bandera) { const b = letrero(c.bandera, 9, 2.1, '#fff4df', '#5a2f96', '#ff4f7b', 1); b.position.set(0, 1.5, .9); g.add(b); }
    g.add(malla([...Array.from({ length: 9 }, (_, i) => [new T.TorusGeometry(.42, .17, 6, 12), '#26232c', -4.6 + i * 1.15, .2 + (i % 3 === 1 ? .3 : 0), 2 + (i % 2) * .5, Math.PI / 2]), [caja(4, .9, .12), '#b9854e', -7.4, .7, 1.6, 0, .3], [caja(4, .9, .12), '#b9854e', 7.4, .7, 1.6, 0, -.3], [cil(.4, .32, .7, 8), '#8b8794', 8.6, .35, -2], [bola(.34, 0), '#ff8a3c', 8.6, .85, -2]]));
    g.add(malla(Array.from({ length: 7 }, (_, i) => { const x = -6 + i * 2, z = -1.6 - (i % 2) * 1.3; return [[cil(.035, .035, 1.8, 4), '#7a5a42', x, 1.7, z], [caja(1.1, .75, .06), cs[i % 5], x, 2.75, z], [caja(.75, .08, .08), '#fff4df', x, 2.88, z], [caja(.75, .08, .08), '#fff4df', x, 2.64, z]]; }).flat()));
    this.poner(g, c.s, 0); this.esc.add(g);
    const t = malla([[new T.ConeGeometry(3.4, 1.7, 4), c.carpa ? '#2a2730' : '#ffcb3d', 0, 3.3, 0, 0, Math.PI / 4], ...[[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([x, z]) => [cil(.08, .08, 2.6, 5), '#fff4df', x, 1.3, z]), [caja(2.4, .1, .9), '#b9854e', 0, .85, 0], [cil(.12, .1, .3, 6), '#2fa35a', -.5, 1.05, 0], [cil(.12, .12, .42, 6), '#c9c9d2', .4, 1.1, .1]]); this.poner(t, c.s - 6, 14.5); this.esc.add(t);
    c.g = Array.from({ length: 24 }, (_, i) => Object.assign(mezcla(r), { o: -6.4 + (i % 8) * 1.85 + r() * .4, d: 1.4 + (i / 8 | 0) * 1.25 }));
    c.tierra = this.tira(-5.7, 5.7, .1, '#b98f5c', c.s + 14, c.s + 450, 6); c.tierra.visible = false;
  }
  /* la mochila: problemas del viaje que se resuelven con lo que llevaste */
  armarMochila(demo) {
    const q = this.R.mochila; this.casos = []; if (!q || demo) return; this.lleva = [...mochi.lleva]; this.gasto = {}; this.bien = 0;
    const el = (l, k) => mezclar(l.filter(p => !mochi.vistos.includes(p.con))).concat(mezclar(l.filter(p => mochi.vistos.includes(p.con)))).slice(0, k);
    const seg = el(PROBLEMAS.filter(p => q.seguro.includes(p.con)), 1), l = mezclar([...seg, ...el(PROBLEMAS.filter(p => !seg.includes(p)), q.en.length - 1)]); mochi.vistos = l.map(p => p.con);
    this.casos = [...q.en.map((u, i) => ({ s: u * this.L, p: l[i] })), { s: q.pide[0] * this.L, pide: q.pide[1] }];
  }
  verMochila() { $('moch').hidden = !this.lleva; if (this.lleva) $('moch').innerHTML = this.lleva.map(k => `<span class="${this.gasto[k] || ''}" title="${COSAS[k][1]}">${COSAS[k][0]}</span>`).join(''); }
  efecto(o, bien) { cerrar(); this.min += o.min || 0; this.nafta = Math.max(6, this.nafta - (o.nafta || 0)); this.extra += o.gente || 0; if (bien) this.bien++; if (o.con) this.gasto[o.con] ||= 'us'; this.verMochila(); this.golpe = .65; bien || o.gente > 0 ? S.gana() : (o.gente || 0) < 0 ? S.mal() : S.sube(); avisar(o.r + (o.min ? ` (${o.min} min)` : ''), (o.gente || 0) < 0, 3.4); }
  resolver(c) {
    this.v = Math.min(this.v, 9); const tengo = k => this.lleva.includes(k) && this.gasto[k] !== 'da', ops = []; let eta, t, x, falta = '';
    if (c.pide) {
      const k = mezclar(this.lleva.filter(k => !this.gasto[k]))[0]; if (!k) return; const [ic, nom, frase] = COSAS[k]; eta = `Saliendo de ${c.pide}`; t = '¿Lo compartimos?'; x = `${frase} Vos llevás ${ic} ${nom.toLowerCase()}.`;
      ops.push([`${ic} Dárselo`, 'Te quedás sin eso para lo que falta del viaje, pero se suman tres compañerxs.', () => { this.gasto[k] = 'da'; this.efecto({ gente: 3, r: 'Se suman tres compañerxs' }); }, 1], ['Guardarlo', 'Falta mucho y puede hacer falta.', () => this.efecto({ r: 'Lo guardaste, por las dudas' })]);
    } else {
      const p = c.p; eta = 'Un problema en el viaje'; t = p.t; x = p.x;
      if (tengo(p.con)) ops.push([`${COSAS[p.con][0]} ${p.si[0]}`, p.si[1], () => this.efecto({ con: p.con, r: p.si[2], gente: p.si[3] }, 1), 1]); else falta = `<p class="fte">Con ${COSAS[p.con][0]} ${COSAS[p.con][1].toLowerCase()} era más fácil${this.gasto[p.con] ? ', pero se lo diste a otrxs compañerxs' : ''}.</p>`;
      for (const o of p.op) if (!o.con || tengo(o.con)) ops.push([(o.con ? COSAS[o.con][0] + ' ' : '') + o.b, o.s, () => this.efecto(o)]);
    }
    S.nota(392, .3, .14); S.nota(330, .4, .12, 'triangle', .16);
    panel(`<p class="eta">${eta}</p><h2>${t}</h2><p>${x}</p>${falta}<div class="opc">${ops.map(([b, s, , pri], i) => `<button data-o="${i}"${pri ? ' class="pri"' : ''}>${b}<span>${s}</span></button>`).join('')}</div>`, '', 'moch'); $('caja').scrollTop = 0; $('caja').querySelector('.opc button').focus({ preventScroll: true });
    $('caja').querySelectorAll('.opc button').forEach((b, i) => { b.onclick = ops[i][2]; });
  }
  get cortada() { return this.corte && ['lejos', 'ritmo'].includes(this.corte.est); }
  preguntar() {
    const c = this.corte; S.motor(0, false);
    panel(`<p class="eta">Corte de ruta en el camino a ${this.n.sede}</p><h2>${c.titulo}</h2><p>${c.texto}</p><p class="fte">Fuente: <a href="${c.fuente[1]}" target="_blank" rel="noopener">${c.fuente[0]}</a>. El corte es ficción y la lucha es real.</p><div class="opc"><button class="pri" id="cSi">Sumarme un rato<span>Tarda media hora. Si agitás con ellxs, más compañerxs se suman al viaje.</span></button><button id="cNo">Ir por el camino de tierra<span>Unos 20 minutos más, despacio y gastando el doble de nafta.</span></button></div>`, 'cSi', 'corte');
    $('caja').scrollTop = 0;
    $('cSi').onclick = () => { cerrar(); c.est = 'ritmo'; c.t0 = this.t; c.n0 = Math.ceil(this.t / PULSO_CORTE) + 1; c.ult = -1; $('bombo').hidden = false; $('tactil').hidden = true; avisar('Agitá con ellxs', 0, 2.4); };
    $('cNo').onclick = () => { cerrar(); c.est = 'tierra'; c.tierra.visible = true; this.s = c.s + 18; this.off = 2.7; this.golpe = .65; avisar('Camino de tierra: andá despacio', 0, 2.6); };
  }
  pasoCorte(dt) {
    const c = this.corte; if (!c) return false; const d = c.s - this.s;
    if (c.est === 'lejos') { if (d < 210 && !c.av) { c.av = 1; avisar('Corte de ruta adelante', 1, 2.4); } if (d < 90) this.v = Math.min(this.v, Math.sqrt(2 * 17 * Math.max(0, d - 14)) + .4); if (d < 15.5) { this.v = 0; c.est = 'pregunta'; this.preguntar(); return true; } }
    if (c.est === 'ritmo') {
      this.v = 0; this.min += dt * 13 / 8.6; const k = Math.floor(this.t / PULSO_CORTE); if (K.acc) this.cargaCorte(dt * .13); barra(c.e || 0, c.e >= 1 ? '¡Se suman 8 al viaje!' : 'Tocá rápido o dejá apretado', 'Agitar'); if (k !== c.nb) { c.nb = k; S.bombo(.16, k % 2); }
      if (this.t - c.t0 > 8.6) { c.est = 'abierto'; c.ta = this.t; $('bombo').hidden = true; $('tactil').hidden = !tactil; soltar(); S.gana(); avisar(this.extra ? `¡Se suman ${this.extra} al viaje!` : 'Gracias por acompañar', 0, 2.6); }
    }
    if (c.est === 'tierra' && this.s > c.s + 450) { c.est = 'listo'; avisar('Volviste al asfalto'); }
    if (Math.abs(d) < 260) { const ab = c.est === 'abierto' ? lim((this.t - c.ta) / 1.6, 0, 1) : 0; if (ab) { const [x, y, z] = this.pos(c.s, -15 * ab); c.obj.position.set(x, y, z); c.obj.scale.setScalar(1 - ab * .35); }
      for (const q of c.g) { const lado = q.o < 0 ? -1 : 1, [x, y, z, g] = this.pos(c.s + q.d, lerp(q.o, lado * (11.6 + q.d * .5 + Math.abs(q.o) * .2), ab)); Object.assign(q, { x, y, z, ry: g + Math.PI - (ab * lado * -1.2) }); this.gente.poner(q, this.t * (c.est === 'ritmo' ? 1.1 : .8), c.est === 'ritmo' || (ab > 0 && ab < 1)); } }
    return false;
  }
  golpeCorte() { const c = this.corte; golpe(c.e || 0); this.cargaCorte(.05); }
  cargaCorte(q) { const c = this.corte; c.e = Math.min(1, (c.e || 0) + q); const x = Math.floor(c.e * 8 + .001); if (x > this.extra) { this.extra = x; S.nota(523 + x * 40, .12, .1); avisar(`+${x}`, 0, .5); } }
  /* paradas de la memoria: un mural con flores en la banquina */
  memoria(r) {
    for (const { s, m } of this.mujeres) {
      const c = letrero([m.nombre, m.provincia], 8.4, 2.9, '#6a2c8f', '#fff4df', '#ffcb3d'); this.poner(c, s, 14.6, -.16); c.position.y += 3.5; this.esc.add(c);
      const p = malla([[caja(8.9, .3, .3), '#ffcb3d', 0, 5.1, -.2], [cil(.14, .16, 5.2, 6), '#fff4df', -4.4, 2.5, -.2], [cil(.14, .16, 5.2, 6), '#fff4df', 4.4, 2.5, -.2], [caja(9.2, .5, 1.2), '#cdbba6', 0, .2, .5], ...Array.from({ length: 34 }, () => { const x = (r() - .5) * 8.4, z = .1 + r() * .9; return [bola(.16 + r() * .08, 0), ['#ff4f7b', '#ffcb3d', '#fff4df', '#b07be0', '#2fa35a'][r() * 5 | 0], x, .62 + r() * .2, z]; })]); this.poner(p, s, 14.6, -.16); this.esc.add(p);
      this.tira(6, 10.3, .05, '#b07be0', s - 10, s + 10, 4);
    }
  }
  poner(m, s, o, giro = 0) { const [x, y, z, r] = this.pos(s, o); m.position.set(x, y, z); m.rotation.y = r + giro; }
  cerca(s, d) { return this.paradas.some(p => Math.abs(p.s - s) < d) || this.R.estaciones.some(e => Math.abs(e * this.L - s) < d) || (this.corte && Math.abs(this.corte.s - s) < d) || this.mujeres?.some(m => Math.abs(m.s - s) < d * .7); }
  alto(s, o) { const a = Math.abs(o); const A = this.R.agua || [-86, -52]; if (this.R.rio && o < -20 && o > A[0] - 90) { const k = lim((s / this.L - this.R.rio) * 30 + 1, 0, 1); if (k > 0) return this.Y(s) - .12 - (o < A[1] + 7 && o > A[0] - 14 ? .3 : 0) * k + (1 - k) * this.R.relieve * lim((a - 16) / 90, 0, 1); } return this.Y(s) - .12 + (a > 16 ? this.R.relieve * lim((a - 16) / 90, 0, 1) * (1 + Math.sin(s / 61 + o / 37) + Math.sin(s / 143 - o / 80) * 1.4) + (a > 200 ? this.R.relieve * 2.5 * (1 + Math.sin(s / 210 + o)) : 0) : 0); }
  lago(a, b, y, c, s0, s1) { const P = [], q = []; for (let s = s0, i = 0; s <= s1; s += 12, i += 2) { P.push(this.X(s) + a, this.Y(s) + y, -s, this.X(s) + b, this.Y(s) + y, -s); if (i) q.push(i - 2, i - 1, i, i - 1, i + 1, i); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(q); g.computeVertexNormals(); this.esc.add(new T.Mesh(g, new T.MeshPhongMaterial({ color: c, specular: '#bcd8f0', shininess: 40, side: T.DoubleSide }))); }
  tira(a, b, y, c, s0, s1, paso, corte) { const P = [], q = []; for (let s = s0; s < s1; s += paso) { if (corte && (s / paso | 0) % 2) continue; const i = P.length / 3; for (const [u, o] of [[s, a], [s, b], [s + paso, a], [s + paso, b]]) { const p = this.pos(u, o); P.push(p[0], p[1] + y, p[2]); } q.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(q); g.computeVertexNormals(); const l = new T.MeshLambertMaterial({ color: c }); if (b - a > 4 && a > -45) detalle(l, c === '#5b5766' ? 'asfalto' : 'suelo'); const m = new T.Mesh(g, l); m.receiveShadow = true; this.esc.add(m); return m; }
  terreno(r) {
    const os = [-620, -330, -170, -95, -48, -24, -12, 0, 12, 24, 48, 95, 170, 330, 620], P = [], C = [], q = [], a = new T.Color(this.R.suelo[0]), b = new T.Color(this.R.suelo[1]), c = new T.Color(), w = os.length; let f = 0;
    for (let s = -80; s < this.L + 700; s += 12, f++) os.forEach((o, i) => { P.push(this.X(s) + o, this.alto(s, o), -s); c.copy(a).lerp(b, lim(.5 + .5 * Math.sin(s / 47 + i * 2.1) + (r() - .5) * .4, 0, 1)); C.push(c.r, c.g, c.b); if (f && i) { const k = f * w + i; q.push(k - w - 1, k - w, k - 1, k - w, k, k - 1); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(q); g.computeVertexNormals(); const m = new T.Mesh(g, matSuelo); m.receiveShadow = true; this.esc.add(m);
    const F = this.L + 120; this.tira(-10.5, 10.5, 0, '#c9b083', -80, F, 6); this.tira(-5.4, 5.4, .04, '#5b5766', -80, F, 6); this.tira(-.12, .12, .07, '#ffd75a', -80, F, 5, 1); this.tira(-5.15, -4.95, .07, '#f7f0e2', -80, F, 6); this.tira(4.95, 5.15, .07, '#f7f0e2', -80, F, 6);
  }
  costado(r) {
    const R = this.R, L = this.L, e = this.esc, V = {}, add = (k, s, o, giro = r() * 6, sc = 1) => (V[k] ||= []).push([this.X(s) + o, this.alto(s, o), -s, giro, sc]);
    for (let s = -60; s < L + 40; s += 11) for (const o of [-15, 15]) if (!this.cerca(s, 30)) add('poste', s, o, 0);
    for (let s = -40; s < L; s += 46) add('luz', s, -21, 0);
    const pampa = R.vegetacion === 'pampa', MONTE = { chaco: [['quebracho', .5], ['palma', .85], ['arbol', 1]], bosque: [['cipres', .78], ['arbol', 1]], quebrada: [['cardon', .5], ['jarilla', .74], ['roca', .88], ['arbol', 1]] }[R.vegetacion], CHICO = { chaco: ['pasto', 'pasto', 'flor'], bosque: ['pasto', 'lupino', 'flor'], quebrada: ['coiron', 'coiron', 'jarilla'] }[R.vegetacion];
    if (MONTE) {
      const A = R.agua || [-86, -52], mojado = (s, o) => R.rio && s > R.rio * L - 60 && o < A[1] + 8 && o > A[0] - 14, n = R.vegetacion === 'bosque' ? 1150 : 720;
      for (let i = 0; i < n; i++) { const s = -40 + r() * (L + 260), o = (r() < .5 ? -1 : 1) * (19 + Math.pow(r(), 1.7) * 190), k = r(); if (mojado(s, o) || (this.cerca(s, 26) && Math.abs(o) < 46) || (R.vegetacion === 'bosque' && s < L * .3 && r() < .75)) continue; add(MONTE.find(m => k < m[1])[0], s, o, r() * 6, .75 + r() * .75); }
      for (let i = 0; i < 1300; i++) { const s = -40 + r() * (L + 120), o = (r() < .5 ? -1 : 1) * (11.7 + Math.pow(r(), 2.3) * 44); if (!this.cerca(s, 22) && !mojado(s, o)) add(CHICO[r() * 3 | 0], s, o, r() * 6, .8 + r() * .8); }
      if (R.rio) this.lago(A[0], A[1], .05, '#2f7fb0', R.rio * L, L + 420);
      if (R.vegetacion === 'chaco') for (let i = 0; i < 12; i++) { const s = (i + .4) / 12 * L, o = (i % 2 ? 1 : -1) * (58 + r() * 50), m = new T.Mesh(new T.CircleGeometry(1, 18), new T.MeshPhongMaterial({ color: '#5fa3b8', specular: '#d8ecf4', shininess: 40 })); m.rotation.x = -Math.PI / 2; m.scale.set(16 + r() * 12, 9 + r() * 6, 1); m.position.set(this.X(s) + o, this.alto(s, o) + .5, -s); e.add(m); }
    }
    if (!MONTE) for (let i = 0; i < 520; i++) { const s = -40 + r() * (L + 300), l = r() < .5 ? -1 : 1, o = l * (26 + Math.pow(r(), 1.6) * 210); if (this.cerca(s, 26) && Math.abs(o) < 45) continue; if (pampa) add(r() < .6 ? 'arbol' : 'eucalipto', s, o, r() * 6, .8 + r() * .8); else add('mata', s, l * (13 + r() * 130), r() * 6, .7 + r() * 1.3); }
    if (pampa) for (let i = 0; i < 1500; i++) { const s = -40 + r() * (L + 120), o = (r() < .5 ? -1 : 1) * (11.6 + Math.pow(r(), 2.4) * 46); if (!this.cerca(s, 22)) add(r() < .82 ? 'pasto' : 'flor', s, o, r() * 6, .8 + r() * .9); }
    if (pampa) for (let i = 0; i < 9; i++) add(i % 2 ? 'silo' : 'molino', (.05 + i * .11) * L, (i % 3 ? 1 : -1) * (42 + r() * 30), 0, 1.2);
    else if (!MONTE) {
      for (let i = 0; i < 1300; i++) { const s = -40 + r() * (L + 200), l = r() < .5 ? -1 : 1, o = l * (12.5 + Math.pow(r(), 2.2) * 95); if (this.cerca(s, 24) || (R.rio && s > R.rio * L && Math.abs(o) > 24)) continue; add(r() < .75 ? 'coiron' : 'jarilla', s, o, r() * 6, .8 + r() * .9); }
      for (let i = 0; i < 30; i++) { const s = (i + r()) / 30 * L * 1.1, l = i % 2 ? 1 : -1; if (l < 0 && R.rio && s > (R.rio - .06) * L) continue; const d = 34 + r() * 26, o = l * (125 + d + r() * 150); (V.barda ||= []).push([this.X(s) + o, this.alto(s, o) - 3, -s, r() * 6, d]); }
      for (let i = 0; i < 11; i++) { const s = (.04 + i * .05) * L, l = i % 3 ? 1 : -1, o = 22 + r() * 22; if (this.cerca(s, 40)) continue; const n = i % 4 === 3 ? 3 : 5; for (let j = 0; j < n; j++) add(i % 4 === 3 ? 'choique' : 'guanaco', s + j * 3.4 + r() * 2, l * (o + r() * 9), r() * 6, 1 + r() * .25); }
      if (R.rio) { this.tira(-86, -52, .06, '#3f9fc0', R.rio * L, L + 118, 6); this.tira(-60, -56, .1, '#8fd0de', R.rio * L + 10, L + 110, 6, 1); for (let s = R.rio * L; s < L + 90; s += 17) { add('sauce', s, -45 - r() * 3, r() * 6, .9 + r() * .5); add('sauce', s + 8, -93 - r() * 8, r() * 6, 1 + r() * .6); }
        for (let s = L * .62; s < L * .97; s += 5) if (!this.cerca(s, 40)) for (let k = 0; k < 6; k++) add('manzano', s, 42 + k * 6.5, r() * 6, .95 + r() * .25); }
      for (let s = L * .6; s < L + 60; s += 5) for (const o of [-30, 34]) if (!this.cerca(s, 24) && !(o < 0 && R.rio && (s / 110 | 0) % 3)) add('alamo', s, o, 0, .9 + r() * .4); for (let i = 0; i < 6; i++) add('bomba', (.06 + i * .075) * L, (i % 2 ? 1 : -1) * (36 + r() * 20), r() * 6, 1.2); }
    for (const p of this.paradas) {
      for (let i = 0; i < 9; i++) add(i % 2 ? 'casa' : 'casa2', p.s - 32 + i * 8.4, (i % 3 ? 1 : -1) * (29 + r() * 18), r() < .5 ? 0 : Math.PI / 2, 1 + r() * .3);
      const g = malla([[caja(.2, 2.7, 6), '#e8486f', 1.4, 1.35, 0], [caja(3, .22, 6.6), '#fff1d6', 0, 2.8, 0], [cil(.1, .1, 2.8, 5), '#fff1d6', -1.2, 1.4, -2.8], [cil(.1, .1, 2.8, 5), '#fff1d6', -1.2, 1.4, 2.8], [caja(.6, .12, 4.6), '#7a5a42', .9, .6, 0]]); this.poner(g, p.s, 14); e.add(g);
      const c = letrero([p.nombre], 6, 1.7, '#1f7a4d', '#ffffff', '#ffffff'); this.poner(c, p.s - 95, 12.8); c.position.y += 3.4; e.add(c); const pa = malla([[cil(.1, .1, 3.4, 5), '#8b8794', -2, 1.7, -.1], [cil(.1, .1, 3.4, 5), '#8b8794', 2, 1.7, -.1]]); this.poner(pa, p.s - 95, 12.8); e.add(pa);
      this.tira(6, 10.3, .05, '#ff7d9e', p.s - 16, p.s + 16, 4);
      p.quedan.forEach((q, i) => { const [x, y, z, g] = this.pos(p.s - 5 + (i % 6) * 2, 11.3 + (i / 6 | 0) * 1.2); Object.assign(q, { x, y, z, ry: g + Math.PI / 2 }); });
    }
    for (const u of R.estaciones) { const s = u * L, g = malla([[caja(9, .5, 11), '#fff1d6', 0, 5, 0], [caja(9.2, .3, 11.2), '#2f8f9d', 0, 4.75, 0], [cil(.2, .2, 4.8, 6), '#c2c8cf', 0, 2.4, -3.5], [cil(.2, .2, 4.8, 6), '#c2c8cf', 0, 2.4, 3.5], [caja(.8, 1.7, .9), '#e8486f', 0, .85, -1.4], [caja(.8, 1.7, .9), '#e8486f', 0, .85, 1.4], [caja(6, 3.4, 9), '#f3e2c4', 9, 1.7, 0], [caja(.1, 1.7, 5), '#27304a', 5.95, 1.7, 0]]); this.poner(g, s, 15.5); e.add(g); this.tira(6, 10.3, .05, '#5fd08a', s - 16, s + 16, 4); const c = letrero(['NAFTA'], 4, 1.4, '#2f8f9d', '#ffffff', '#ffffff'); this.poner(c, s - 18, 13); c.position.y += 4; e.add(c); const pa = malla([[cil(.12, .12, 4, 5), '#8b8794', 0, 2, -.1]]); this.poner(pa, s - 18, 13); e.add(pa); }
    /* ciudad al fondo */
    const E = [], cs = ['#d9c7a5', '#c9b8a8', '#e6d8c0', '#cfa98c', '#b9a99a']; for (let i = 0; i < 90; i++) { const h = 6 + r() * r() * (pampa ? 60 : 22), x = -170 + r() * 340, z = -L - 95 - r() * 170; if (Math.abs(x) < 13) continue; const w = 9 + r() * 8; E.push([caja(w, h, 11), cs[i % 5], x, h / 2 - 1, z]); for (let y = 3; y < h - 2; y += 3.4) E.push([caja(w * .78, 1.3, .2), '#3d4662', x, y, z + 5.6]); } e.add(malla(E, false, matUrbano));
    const f = letrero([this.n.sede.toUpperCase()], 20, 3.6, '#1f7a4d', '#ffffff', '#ffffff'); this.poner(f, L - 6, 0); f.position.y += 8; e.add(f); const ar = malla([[cil(.3, .3, 9.8, 6), '#8b8794', -10.8, 4.9, 0], [cil(.3, .3, 9.8, 6), '#8b8794', 10.8, 4.9, 0]]); this.poner(ar, L - 6.2, 0); e.add(ar); const H = CIUDADES[this.n.sede]?.hito; if (H) { const h = malla(H({ T, caja, cil, bola }), true, matUrbano); h.scale.setScalar(1.8); this.poner(h, L + 42, innerWidth < innerHeight ? 24 : 32, -.3); e.add(h); }
    /* por tramos de 300 m, para dibujar solo lo que está cerca */
    this.tramos = []; for (const k in V) { const T3 = {}; for (const l of V[k]) (T3[Math.floor(-l[2] / 300)] ||= []).push(l); for (const t in T3) this.tramos.push({ s: t * 300, m: repetir(e, GEO[k], T3[t], !['poste', 'mata', 'coiron', 'barda', 'pasto', 'flor', 'lupino', 'roca'].includes(k)) }); }
  }
  reponer(o, i, d) { o.dir = i === 0 || i === 4 || i === 6 ? 1 : -1; o.s = this.s + d; o.v = i === 6 ? 7 : o.dir > 0 ? 13 + Math.random() * 5 : 17 + Math.random() * 6; o.off = o.dir * 2.7; if (o.dir > 0) for (const q of this.trafico || []) if (q !== o && q.dir > 0 && Math.abs(q.s - o.s) < 45) o.s += 70; }
  intro() { if (this.hitos) return { t: 'Viaje por los hitos', h: ['Manejá de 1986 a 2026. Cada pórtico es un momento de esta historia: al cruzarlo se abre su ficha.', 'Acá no hay reloj ni nafta, y cada vez te espera más gente al costado de la ruta.'], c: tactil ? 'Usá las flechas y los pedales de la pantalla.' : '<kbd>↑</kbd> acelerar, <kbd>↓</kbd> frenar, <kbd>←</kbd> <kbd>→</kbd> doblar, <kbd>Espacio</kbd> bocina.' }; return { t: 'La ruta', h: [`Salís de ${this.R.desde} a las 6 de la mañana. El acto de apertura en ${this.n.sede} es a las 18.`, 'Pará el micro sobre la banquina rosa para que suban lxs compañerxs, y en la verde para cargar nafta. Cada parada lleva tiempo: vos decidís.', this.mujeres.length ? `En las paradas de la memoria vas a conocer a mujeres de las provincias que cruzás. Ahí el reloj se detiene, así que leé con tranquilidad.` : '', this.lleva ? 'Lo que pusiste en la mochila queda a la vista arriba. En el camino van a aparecer problemas, y vas a decidir cómo resolverlos.' : '', this.R.viento ? 'Ojo con el viento patagónico, que te corre de carril.' : this.R.lluvia ? 'Después de Rosario hay tormenta: con la ruta mojada cuesta frenar y doblar.' : ''], c: tactil ? 'Usá las flechas y los pedales de la pantalla.' : '<kbd>↑</kbd> acelerar, <kbd>↓</kbd> frenar, <kbd>←</kbd> <kbd>→</kbd> doblar, <kbd>Espacio</kbd> bocina.' }; }
  empezar() { if (this.hitos) { camino(this.hitos.map(h => [h.s / this.L, 'p'])); $('mapa').hidden = $('bombo').hidden = true; return; } camino([...this.paradas.map(p => [p.s / this.L, 'p']), ...this.R.estaciones.map(e => [e, 'e']), ...this.mujeres.map(m => [m.s / this.L, 'm']), ...(this.corte ? [[this.R.corte.en, 'c']] : [])]); $('mapa').hidden = true; $('bombo').hidden = true; this.verMochila(); avisar(`Próxima parada: ${this.paradas[0].nombre}`); }
  accion() { if (this.corte?.est === 'ritmo') return this.golpeCorte(); S.bocina(); this.toco = 1.2; }
  get pas() { return this.total - this.paradas.reduce((a, p) => a + p.quedan.length, 0); }
  paso(dt) {
    this.t += dt; const L = this.L, D = this.demo; let gas = K.arr || 0, fre = K.aba || 0, dir = ejeX();
    if (D) { gas = this.v < 19 ? .6 : 0; fre = 0; dir = lim((2.7 - this.off) * .4 + this.curva(this.s) * 30, -1, 1); if (this.s > L - 300) this.s = 60; }
    this.golpe -= dt; if (this.toco > 0) this.toco -= dt; const enRitmo = this.corte?.est === 'ritmo', enTierra = this.corte?.est === 'tierra'; if (enRitmo) { gas = 0; fre = 1; dir = 0; }
    const ban = Math.abs(this.off) > 5.6, campo = Math.abs(this.off) > 10.6, tope = campo ? 9 : enTierra ? 19 : ban ? 23 : 36, seco = this.nafta <= 0;
    this.v += gas && !seco ? (this.v < tope ? gas * 12 * (1 - this.v / 46) * dt : 0) : 0; this.v -= (fre ? 26 - this.moja * 12 : 0) * dt + (gas ? 0 : 2.6 * dt); if (this.v > tope) this.v -= 24 * dt; this.v = Math.max(0, this.v);
    if (!D && !this.hitos) { this.nafta = Math.max(0, this.nafta - (gas ? 1.35 : enRitmo ? 0 : .3) * (enTierra ? 2 : 1) * (this.ayuda.includes('chofer') ? .5 : 1) * (velo() ? 1 : .4) * dt * (this.v > 1 || gas ? 1 : .2)); this.min += dt * 2 * velo(); }
    if (seco && this.v < .5 && !D) { this.min += 30; this.nafta = 45; avisar('Te quedaste sin nafta. El auxilio tardó media hora.', 1, 3); S.mal(); }
    /* viento */
    if (this.R.viento && !enRitmo) { this.t2 -= dt; if (this.t2 < 0) { this.t2 = 5 + Math.random() * 5; this.rafaga = 1.7; if (!D) avisar('¡Ráfaga!', 1, .9); } if (this.rafaga > 0) { this.rafaga -= dt; if (!D) this.off += 2.7 * this.R.viento * dt * Math.min(1, this.v / 12); for (let i = 0; i < 2; i++) { const p = this.pos(this.s + 10 + Math.random() * 40, -22); this.polvo.tirar(p[0], p[1] + Math.random() * 3, p[2], 26, .5, 0, 1.4, .5); } } }
    if (this.pasoCorte(dt)) return;
    const giro = dir * lim(this.v / 9, 0, 1); this.lat = lerp(this.lat, giro * 10.5, 1 - Math.exp(-(7 - this.moja * 3.6) * dt)); this.off += (this.lat - this.curva(this.s) * this.v * this.v * .85) * dt; if (Math.abs(this.off) > 13) { this.off = lim(this.off, -13, 13); this.v *= 1 - dt; }
    this.s += this.v * dt * Math.cos(this.lat / 45);
    if ((ban || enTierra) && this.v > 6 && Math.random() < .5) { const p = this.pos(this.s - 4, this.off + (Math.random() - .5) * 2); this.polvo.tirar(p[0], p[1] + .4, p[2], Math.random() * 2 - 1, 2, 2, .8, .9); }
    if (this.luz.sierra) this.luz.sierra.scale.y = .04 + .96 * lim(this.s / L, 0, 1);
    if (this.agua) { const [a, b] = this.R.lluvia, u = this.s / L, m = u > a && u < b ? 1 : 0; if (m && !this.avLl) { this.avLl = 1; avisar('Tormenta: frená con tiempo', 1, 3); } this.moja = lerp(this.moja, m, 1 - Math.exp(-1.2 * dt)); const f = this.esc.fog; this.cNie ||= [f.color.clone(), new T.Color('#7d86a3')]; f.color.copy(this.cNie[0]).lerp(this.cNie[1], this.moja); f.near = 150 - this.moja * 115; f.far = 700 - this.moja * 440; this.luz.sol.intensity = 2.9 - this.moja * 2.1; this.luz.cielo.traverse(o => o.material && o.material.color.setRGB(1 - this.moja * .5, 1 - this.moja * .56, 1 - this.moja * .62));
      if (this.moja > .15) for (let i = 0; i < 9; i++) this.agua.tirar(cam.position.x + (Math.random() - .5) * 34, cam.position.y + 6 + Math.random() * 5, cam.position.z - 3 - Math.random() * 30, 0, -30, 0, .5, 1.2); this.agua.paso(dt); }
    /* paradas */
    let zona = null; for (const p of this.paradas) { if (!p.quedan.length) continue; const d = p.s - this.s; if (!p.av && d < 190 && d > 0) { p.av = 1; if (!D) avisar(`${p.nombre}: esperan ${p.quedan.length}`, 0, 2.6); } if (Math.abs(d) < 17 && this.off > 5) zona = p; }
    if (zona && !D) { if (this.v < 3) { this.sube += dt; if (this.sube > .17) { this.sube = 0; const quien = zona.quedan.pop(); S.sube(); if (quien === this.alma) { this.nom.visible = false; avisar(`¡Subió ${ALMA.nombre}!`, 0, 2.4); } if (!zona.quedan.length) { avisar(`Subieron todxs en ${zona.nombre}`); if ([0, 2].includes(this.paradas.indexOf(zona))) setTimeout(() => { if (J === this && $('panel').hidden) this.copiloto(zona); }, 900); } } } else if (avisoT < .3) avisar('Frená acá', 0, .4); }
    for (const e of this.R.estaciones) if (!D && Math.abs(e * L - this.s) < 17 && this.off > 5) { if (this.v < 3 && this.nafta < 100) { this.nafta = Math.min(100, this.nafta + 34 * dt); if (this.nafta === 100) { avisar('Tanque lleno'); S.sube(); } } else if (this.nafta < 90 && avisoT < .3) avisar('Frená para cargar', 0, .4); }
    if (!D && this.nafta < 25 && !this.avN) { this.avN = 1; avisar('Queda poca nafta', 1); } if (this.nafta > 40) this.avN = 0;
    /* tráfico */
    this.trafico.forEach((o, i) => { o.s += o.dir * o.v * dt; if (o.s < this.s - 60 || o.s > this.s + 620) this.reponer(o, i, 260 + Math.random() * 260); if (o.s < 0 || o.s > L + 40) o.m.visible = false; else if (enTierra || (this.cortada && o.s > this.corte.s - 170 && o.s < this.corte.s + 80)) { o.m.visible = false; return; } else { o.m.visible = true; this.poner(o.m, o.s, o.off, o.dir > 0 ? 0 : Math.PI); } if (this.golpe <= 0 && Math.abs(o.s - this.s) < 6 + o.largo && Math.abs(o.off - this.off) < 2.35) this.choque(this.hitos ? '¡Cuidado!' : '¡Cuidado! Perdiste 10 minutos', 10, o.dir > 0 ? Math.min(this.v, o.v * .5) : 3, o); });
    for (const o of this.obst) { const d = o.s - this.s; if (o.tipo === 'bache') { if (this.golpe <= 0 && Math.abs(d + 3) < 3 && Math.abs(o.off - this.off) < 1.9 && this.v > 9) this.choque('¡Bache!', 8, this.v * .55); continue; } if (d < 170 && d > -30) { o.off += o.v * dt * (this.toco > 0 && d < 70 ? 5 : 1); if (o.off > 14) o.off = 14; const p = this.pos(o.s, o.off); o.m.position.set(p[0], p[1] + Math.abs(Math.sin(this.t * 5 + o.f)) * .08, p[2]); o.m.rotation.y = p[3] - Math.PI / 2; if (this.golpe <= 0 && Math.abs(d) < 7.2 && Math.abs(o.off - this.off) < 2 && this.v > 2) { this.choque(tactil ? 'Frenaste justo. Perdiste 10 minutos.' : 'Frenaste justo. Probá con la bocina.', 10, 0); o.off += 3.5; } } else if (d >= 170) this.poner(o.m, o.s, o.off, -Math.PI / 2); }
    /* dibujar */
    for (const t of this.tramos) t.m.visible = t.s < this.s + 640 && t.s + 300 > this.s - (D ? 640 : 60);
    const [x, y, z, ry] = this.pos(this.s, this.off), b = this.bus; b.position.set(x, y + Math.sin(this.t * 17) * .012 * Math.min(this.v, 20) / 5, z); b.rotation.set(Math.atan((this.Y(this.s + 4) - this.Y(this.s - 4)) / 8) + (gas ? .008 : 0) - (fre && this.v > 2 ? .025 : 0), ry - this.lat / 42, -this.lat * .006 + (this.golpe > .7 ? Math.sin(this.t * 40) * .03 : 0) + (enTierra ? Math.sin(this.t * 23) * .0009 * this.v : 0));
    for (const p of this.paradas) if (Math.abs(p.s - this.s) < 260) for (const q of p.quedan) this.gente.poner(q, this.t * 1.6, Math.abs(p.s - this.s) < 60); if (this.nom?.visible) { const a = this.alma; this.nom.position.set(a.x || 0, (a.y || 0) + 2.9 * a.e + .5, a.z || 0); this.nom.visible = Math.abs(this.almaEn.s - this.s) < 900; } for (const q of this.orilla) if (Math.abs(q.s - this.s) < 90) { const [x, y, z, g] = this.pos(q.s, q.o); q.x = x; q.y = y; q.z = z; q.ry = g + (q.o > 0 ? 1 : -1) * Math.PI / 2; this.gente.poner(q, this.t * .9, true); } if (this.hitos) for (const h of this.hitos) if (Math.abs(h.s - this.s) < 150) for (const q of h.g) this.gente.poner(q, this.t * 1.4, Math.abs(h.s - this.s) < 60); this.gente.listo(); this.polvo.paso(dt); this.luz(b.position);
    if (D) { const a = this.t * .09, d = this.encuadrar() * (1 + .55 * Math.abs(Math.cos(a + .7)) ** 3); cam.position.set(x + Math.sin(a + .7) * d, y + d * .27 + Math.sin(a) * 1.3, z + Math.cos(a + .7) * d); cam.lookAt(x, y + 1.9 + this.alto2 / 2, z); }
    else { const h = ry, atras = 15.8 + this.v * .09, qx = x + Math.sin(h) * atras, qz = z + Math.cos(h) * atras, k = 1 - Math.exp(-9 * dt); cam.position.x = lerp(cam.position.x, qx, k); cam.position.y = lerp(cam.position.y, y + 6.6 + this.alto2, k); cam.position.z = qz; const p = this.pos(this.s + 22, this.off * .55); if (innerWidth > innerHeight) p[1] -= 1.5 + this.alto2 * .5; cam.lookAt(p[0], p[1] + 2, p[2]); const enC = this.corte && ['ritmo', 'pregunta'].includes(this.corte.est) ? 1 : 0; this.cc = lerp(this.cc || 0, enC, 1 - Math.exp(-3 * dt)); if (this.cc > .01) { const a = this.pos(this.corte.s - 13, -8.5), t = this.pos(this.corte.s + 3, innerWidth < innerHeight ? -1.5 : 1.5), u = this.cc; cam.position.set(lerp(cam.position.x, a[0], u), lerp(cam.position.y, a[1] + 5.4, u), lerp(cam.position.z, a[2], u)); cam.lookAt(lerp(p[0], t[0], u), lerp(p[1] + 2, t[1] + (innerWidth < innerHeight ? -.5 : .6), u), lerp(p[2], t[2], u)); } if (this.golpe > .8 && !calmo) cam.position.y += Math.sin(this.t * 50) * .18; }
    if (D) return; S.motor(this.v, true); this.ritmo(dt);
    if (this.hitos) {
      const p = this.hitos.filter(h => h.ok), sig = this.hitos.find(h => !h.ok); datos([['Año', p.length ? p[p.length - 1].n.anio : 'Salida'], ['Hitos', `${p.length}/${this.hitos.length}`], ['km/h', Math.round(this.v * 2.6)]]); avance(this.s / L);
      if (sig && this.s > sig.s + 3) { sig.ok = 1; S.gana(); return ficha(false, sig.n, 'Seguir viaje'); } if (this.s > L) finHitos(); return;
    }
    datos([velo() ? ['Hora (acto 18:00)', reloj(this.min), null, this.min > 1080] : ['Ritmo', 'Tranqui'], ['Compañerxs', `${this.pas}/${this.total}${this.extra ? ` ${this.extra > 0 ? '+' : '−'}${Math.abs(this.extra)}` : ''}`], ['Nafta', '', this.nafta / 100, this.nafta < 25], ['km/h', Math.round(this.v * 2.6)]]); avance(this.s / L);
    for (const p of this.mujeres) {
      if (!p.av && p.s - this.s < 130) { p.av = 1; avisar(`Parada de la memoria: ${p.m.nombre}`, 0, 2.6); }
      if (!p.ok && this.s > p.s + 1) { p.ok = 1; { this.golpe = .65; S.nota(392, .5, .14); S.nota(523, .7, .14, 'triangle', .2); return mujer(p.m, cerrar, 'Seguir viaje', true); } }
    }
    for (const c of this.casos) if (!c.ok && this.s > c.s) { c.ok = 1; return this.resolver(c); }
    if (this.s > L) { S.motor(0, false); const sobra = Math.max(0, 1080 - this.min); fin({ bien: this.bien, canta: this.ayuda.includes('cantora') || (!!this.lleva?.includes('cancionero') && this.gasto.cancionero !== 'da'), corte: this.corte?.est === 'abierto', extra: this.extra, pas: this.pas, totP: this.total, tarde: this.min > 1080, seg: (this.ayuda.includes('maestra') ? 20 : 0) + 75 + Math.min(45, sobra / 4) }); }
  }
  /* menú: ubica el micro entero en el hueco que dejan el título y la línea de tiempo, en cualquier pantalla */
  encuadrar() {
    const w = innerWidth, h = innerHeight; if (this.enc && this.enc.w === w && this.enc.h === h && this.enc.n++ < 40) return this.enc.d;
    const pie = $('menu').querySelector('footer').getBoundingClientRect().top || h * .6, cab = $('menu').querySelector('header').getBoundingClientRect().bottom, ancho = w > h * 1.1, con = w >= 900 && h >= 560, libre = con ? $('pais').getBoundingClientRect().left || w * .64 : w, arriba = con ? Math.min(cab - 6, pie - 160) : ancho ? pie * .26 : Math.min(cab, pie - 120);
    const k = Math.min((pie - arriba - 8) / (6 + this.alto2), (con ? libre * .84 : w * (ancho ? .5 : .95)) / 14.6), d = lim(h / 2 / Math.tan(cam.fov * Math.PI / 360) / k, 12, 70);
    cam.setViewOffset(w, h, w / 2 - (con ? libre * .53 : w * (ancho ? .73 : .5)), h / 2 - (arriba + pie) / 2, w, h); this.enc = { w, h, n: 0, d }; return d;
  }
  ritmo(dt) { this.rt = (this.rt || 0) + dt; if (this.rt > .21) { this.rt -= .21; this.rn = ((this.rn || 0) + 1) % 12; if ([0, 4, 6, 10].includes(this.rn)) S.bombo(.16); else if ([2, 3, 8, 9].includes(this.rn)) S.bombo(.07, 1); } }
  curva(s) { return (this.X(s + 6) - 2 * this.X(s) + this.X(s - 6)) / 36; }
  /* en dos pueblos hay que elegir quién viene adelante: cada persona ayuda de otra manera */
  copiloto(z) {
    const l = mezclar(Object.keys(AYUDAS).filter(k => !this.ayuda.includes(k) && !(this.vistas ||= []).includes(k) && (!AYUDAS[k].marcha || this.n.marcha))).slice(0, 2); if (l.length < 2) return; this.vistas.push(...l);
    panel(`<p class="eta">${z.nombre}</p><h2>Queda un lugar adelante</h2><p>Las dos personas viajan, pero solo una puede ir de copiloto. ¿Quién?</p><div id="copi">${l.map(k => { const a = AYUDAS[k]; return `<button data-k="${k}">${retrato([a.cara], 1)}<span><b>${a.n}, ${a.de}</b>${a.hace}</span></button>`; }).join('')}</div>`, '', 'moch'); $('caja').scrollTop = 0;
    $('copi').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; cerrar(); this.ayuda.push(k); $('ayudan').innerHTML = this.ayuda.map(q => `<span title="${AYUDAS[q].n}: ${AYUDAS[q].hace}">${AYUDAS[q].ic}</span>`).join(''); if (k === 'delegada') this.extra += 3; S.gana(); avisar(`${AYUDAS[k].n} va adelante`, 0, 2.2); };
  }
  choque(t, m, v, o) { if (this.ayuda.includes('mecanica')) { m /= 2; t = t.replace('10 minutos', '5 minutos'); } this.golpe = 1.4; this.min += m; this.v = v; avisar(t, 1); S.mal(); if (o) { o.s += o.dir > 0 ? 18 : -14; this.off += this.off > o.off ? 1.6 : -1.6; } }
}

/* =====================================================================
   ETAPA 2 · LA CIUDAD
   ===================================================================== */
const PASO = 35, LADO = 12;
class Ciudad {
  constructor(n, res) {
    fijarEpoca(n); this.n = n; const Q = this.Q = n.ciudad, H = this.H = CIUDADES[n.sede] || {}, cl = H.calle || {}, esc = this.esc = new T.Scene(), r = azar(Q.semilla); this.luz = ambiente(esc, n.sede === 'Jujuy' ? { ...Q, colores: true } : Q); this.queda = res.seg + (Q.extra || 0); this.t = 0; this.llegaron = 0; this.afi = 0; this.golpe = 0;
    this.yo = Object.assign(nueva(r), { x: 0, z: 72, ropa: col['#ffcb3d'], pelo: col['#2a1a14'], pant: col['#7d3a5a'], e: 1.12, edad: 'adulta', ancho: 1, peinado: 0, falda: false, barba: false, baston: false, silla: false, capa: -1 }); this.cola = []; this.huella = [];
    let r2; const frentes = this.frentes = []; const P = [[caja(700, .2, 700), cl.suelo || '#c7b79b', 0, -.16, 0], [caja(PASO * 4 + 16, .2, PASO * 4 + 16), '#625e6e', 0, -.1, 0]], E = [], vent = '#3d4662'; this.bloques = []; const arb = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = (i - 1.5) * PASO, z = (j - 1.5) * PASO; P.push([caja(LADO * 2, .24, LADO * 2), cl.vereda || '#d8cfc0', x, 0, z]);
      if (i === 1 && j === 2 && H.hito) { P.push([caja(21, .26, 18), cl.rio && n.sede === 'Bariloche' ? '#7d9a55' : '#a9b56a', x, .03, z]); for (const [g, c, X = 0, Y = 0, Z = 0, ...t] of H.hito({ T, caja, cil, bola })) E.push([g, c, x + X, Y + .15, z + Z, ...t]); this.bloques.push({ x, z, l: 7.2, lx: 9.6 }); for (const [a, b] of [[-11.2, 11.2], [11.2, -11.2], [-11.2, -11.2], [11.2, 11.2]]) arb.push([x + a, 0, z + b, r() * 6, .6]); continue; }
      if (i === 2 && j === 2) { P.push([caja(20, .26, 20), '#7fa84c', x, .03, z], [caja(20.4, .28, 2.4), '#d9b98a', x, .04, z], [caja(2.4, .28, 20.4), '#d9b98a', x, .04, z], [cil(2.4, 2.6, .8, 10), '#efe2c8', x, .5, z], [cil(2, 2, .1, 10), '#58a8c9', x, .92, z], [cil(.3, .5, 2, 6), '#efe2c8', x, 1.2, z]); for (const [a, b] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) arb.push([x + a, 0, z + b, r() * 6, .8]); this.bloques.push({ x, z, l: 2.6 }); continue; }
      if (j === 0 && (i === 1 || i === 2)) continue;
      this.bloques.push({ x, z, l: 10.2 });
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const h = 3.6 + r() * (cl.techo ? 2.4 : 4), c = Q.colores[r() * 6 | 0], X = x + a * 6.7, Z = z + b * 6.7; (this.techos ||= []); if (cl.techo) E.push([new T.CylinderGeometry(.35, 4.95, cl.techo, 4), cl.tejas[r() * 3 | 0], X, h + .25 + cl.techo / 2, Z, 0, Math.PI / 4]); else this.techos.push([X, Z, h]); E.push([caja(6.6, h, 6.6), c, X, h / 2 + .1, Z], [caja(6.8, .35, 6.8), '#fff1d6', X, h + .1, Z], [caja(5.6, .1, 5.6), '#a88c78', X, h + .28, Z]); if (r() < .3) E.push([cil(.8, .8, 1.2, 8), '#c2c8cf', X + 1, h + .9, Z]);
        const cara = (fx, fz) => { const an = fz ? 0 : Math.PI / 2; for (const d of [-1.8, 1.8]) for (let y = 1.7; y < h - .8; y += 2.7) E.push([caja(1.62, y < 2 && d < 0 ? 2.3 : 1.5, .06), '#fff4e0', X + fx * 3.32 + (fz ? d : 0), y < 2 && d < 0 ? 1.25 : y + .2, Z + fz * 3.32 + (fx ? d : 0), 0, an], [caja(1.3, y < 2 && d < 0 ? 2.1 : 1.2, .12), y < 2 && d < 0 ? '#5a2f96' : vent, X + fx * 3.34 + (fz ? d : 0), y < 2 && d < 0 ? 1.2 : y + .2, Z + fz * 3.34 + (fx ? d : 0), 0, an]); if (r() < .4) E.push([caja(5.4, .14, 1.2), ['#e8486f', '#2f8f9d', '#ffb52e'][r() * 3 | 0], X + fx * 3.8, 2.75, Z + fz * 3.8, fz * .25, an]); };
        if (b === 1) { cara(0, 1); if (h > 5.4) frentes.push([X, Z + 3.3, i, j, a, h]); } if (a) cara(a, 0); if (b === -1) cara(0, -1); }
      for (const [a, b] of [[-11.2, 11.2], [11.2, -11.2], [11.2, 4]]) if (r() < .75) arb.push([x + a, 0, z + b, r() * 6, .5 + r() * .15]);
    }
    /* sede */
    const Z = -1.5 * PASO; this.sedes = [{ x: 0, z: Z + 14.5, nombre: Q.nombre || 'la sede', color: '#b14dff', claro: '#dcb0ff' }, ...(Q.sedes || []).map(s => ({ x: (s.bloque[0] - 1.5) * PASO, z: (s.bloque[1] - 1.5) * PASO + 14.2, nombre: s.nombre, color: s.color }))]; this.sede = this.sedes[0]; this.bloques.push({ x: -20, z: Z, l: 10.4 }, { x: 0, z: Z, l: 10.4 }, { x: 20, z: Z, l: 10.4 }, { x: -10, z: Z, l: 10.4 }, { x: 10, z: Z, l: 10.4 });
    P.push([caja(60, .24, 24), '#d8cfc0', 0, .01, Z]); E.push([caja(54, 8, 18), '#efe2c8', 0, 4, Z - 1], [caja(56, .8, 20), '#5a2f96', 0, 8.3, Z - 1], [caja(9, 4.6, .4), '#27304a', 0, 2.3, Z + 8], [caja(12, .4, 4), '#e8486f', 0, 4.9, Z + 9.6], [cil(.18, .18, 4.8, 6), '#fff1d6', -5.6, 2.4, Z + 11.2], [cil(.18, .18, 4.8, 6), '#fff1d6', 5.6, 2.4, Z + 11.2]);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (const y of [2.2, 5.6]) E.push([caja(2.4, 1.8, .15), vent, s * (9 + i * 3.2), y, Z + 8.05]);
    const l = letrero([Q.cartel], 22, 2, '#5a2f96', '#ffcb3d'); l.position.set(0, 7, Z + 8.2); l.rotation.x = -.12; esc.add(l);
    for (const s of this.sedes.slice(1)) { const c = letrero([s.nombre.toUpperCase()], 11, 1.7, s.color, '#2b1450', '#2b1450'); c.position.set(s.x, 5.2, s.z - 2.6); c.rotation.x = -.3; esc.add(c); E.push([caja(12, .35, 2.6), s.color, s.x, 4, s.z - 2.8], [cil(.14, .14, 4, 6), '#fff1d6', s.x - 5.4, 2, s.z - 1.8], [cil(.14, .14, 4, 6), '#fff1d6', s.x + 5.4, 2, s.z - 1.8]); }
    /* fondo */
    if (cl.rio) { const a = malla([[caja(760, .1, 150), cl.rio, 0, .02, -186], [caja(760, .12, 5), '#e8dcc0', 0, .03, -110], ...Array.from({ length: 26 }, (_, i) => [caja(9 + i % 4 * 4, .05, .5), '#ffffff', -230 + (i * 97) % 460, .1, -122 - (i * 41) % 100])], false); esc.add(a); if (cl.puente) esc.add(malla([[caja(420, 1.6, 7), '#f6f2ea', 120, 13, -170], ...[60, 150].flatMap(x => [...[-1, 1].map(q => [caja(2.4, 62, 2), '#f6f2ea', x, 28, -170 + q * 4]), [caja(2.2, 2, 8), '#f6f2ea', x, 46, -170], ...[14, 26, 38].flatMap(d => [-1, 1].map(q => { const l = Math.hypot(d, 42); return [caja(.5, l, .5), '#f6f2ea', x + q * d / 2, 35, -170, 0, 0, q * Math.atan2(d, 42)]; }))]), ...[-60, -20, 20, 105, 200, 250].map(x => [caja(2, 13, 4), '#e2dccf', x, 6, -170])], false)); }
    for (let i = 0; i < (cl.rio ? 0 : 60); i++) { const h = (9 + r() * (Q.obelisco ? 34 : 12)) * (cl.tejas ? .45 : 1), w = 10 + r() * 6, x = -190 + r() * 380, z = -98 - r() * 90; E.push([caja(w, h, 12), Q.colores[i % 6], x, h / 2, z]); for (let y = 3; y < h - 2; y += 3.2) E.push([caja(w * .8, 1.2, .2), vent, x, y, z + 6.1]); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const h = 4 + r() * 5; E.push([caja(12, h, 13), Q.colores[(i + 2) % 6], s * 92, h / 2, -68 + i * 17]); }
    for (let i = 0; i < 5; i++) for (let k = -70; k < 71; k += 6) { P.push([caja(.2, .04, 2.4), '#ffd75a', (i - 2) * PASO, .02, k]); P.push([caja(2.4, .04, .2), '#ffd75a', k, .02, (i - 2) * PASO]); }
    this.vida(esc, P, E, r2 = azar(Q.semilla + 500)); esc.add(malla(P, false, matUrbano), malla(E, true, matUrbano)); repetir(esc, GEO[cl.arbol || Q.arbol || 'arbol'], arb); if (cl.flores) repetir(esc, GEO[cl.flores], Array.from({ length: 60 }, (_, i) => [-1.5 * PASO + (i % 4) * PASO + (i % 2 ? 1 : -1) * (10.8 - i % 3 * .3), .12, -.5 * PASO + (i >> 4) % 3 * PASO - 10 + i % 15 * 1.4, i, .8]), false);
    const b = bondi(n.ruta); b.position.set(-9, 0, 71.5); b.rotation.y = Math.PI / 2; esc.add(b); this.bloques.push({ x: -9, z: 71.5, l: 1.6, lx: 6.7 });
    /* grupos perdidos */
    this.gente = new Gente(esc, 150, PARTES, 1.36); this.fiesta = new Gente(esc, 24, FESTEJO); const pun = []; for (let i = 0; i < 5; i++) for (let j = 1; j < 5; j++) pun.push([(i - 2) * PASO + 4.4, (j - 2) * PASO + 4.4]); for (let i = pun.length; i--;) { const k = r() * (i + 1) | 0;[pun[i], pun[k]] = [pun[k], pun[i]]; }
    this.grupos = pun.filter(([x, z]) => Math.hypot(x, z - 72) > 25).slice(0, 8).map(([x, z], i) => this.grupo(x, z, Array.from({ length: 4 + i % 3 }, () => { const k = i % this.sedes.length, p = mezcla(r); p.sede = k; if (this.sedes.length > 1) p.ropa = new T.Color(this.sedes[k].color); return p; }))); this.total = this.grupos.reduce((a, g) => a + g.g.length, 0);
    /* afiches */
    this.afiches = [[0, 1], [1, 1], [3, 1], [0, 2], [1, 3], [3, 3]].map(([i, j], k) => { const x = (i - 1.5) * PASO + 3.4, z = (j - 1.5) * PASO + 10.3, t = Q.consignas[k], [f1, f2] = [['#ff4f7b', '#fff4df'], ['#5a2f96', '#ffcb3d'], ['#1f7a4d', '#ffffff']][k % 3], m = letrero(t.toUpperCase().split('|'), 3, 2.5, f1, f2, f2, 1); m.position.set(x, 2.1, z + .1); m.visible = false; const h = malla([[caja(.9, 1.2, .1), '#ff4f7b', 0, 0, 0], [caja(.6, .12, .12), '#fff4df', 0, .25, .02], [caja(.6, .12, .12), '#fff4df', 0, 0, .02]]); h.position.set(x, 1.8, z + 1.4); esc.add(m, h); return { x, z: z + 1.4, m, h, t: t.replaceAll('|', ' ') }; });
    this.autos = ['#4f7fd0', '#ffcb3d', '#e8486f', '#fff1d6', '#2f8f9d'].map((c, i) => { const m = auto(c); esc.add(m); return { m, eje: i % 2, c: (i - 2) * PASO, p: -80 + i * 33, d: i % 3 ? 1 : -1, v: 9 + i }; });
    this.flecha = malla([[new T.ConeGeometry(.55, 1.1, 4), B, 0, 0, -.9, -Math.PI / 2], [caja(.4, .3, 1), B, 0, 0, 0]], false); this.flecha.material = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }); esc.add(this.flecha); for (const s of this.sedes) { const d = s.disco = new T.Mesh(new T.RingGeometry(3.4, 4.2, 32), new T.MeshBasicMaterial({ color: s.color })); d.rotation.x = -Math.PI / 2; d.position.set(s.x, .18, s.z); esc.add(d); s.c3 = new T.Color(s.color); } this.globo = repetir(esc, unir([[bola(.55), B, 0, 0, 0], [new T.ConeGeometry(.3, .5, 5), B, 0, -.65, 0, Math.PI]]), Array(16).fill([0, -50, 0]), false); for (let i = 0; i < 16; i++) this.globo.setColorAt(i, this.sede.c3);
  }
  /* banderines, murales, ferias, balcones, perros y gente del barrio */
  vida(esc, P, E, r) {
    const cs = ['#ff4f7b', '#ffcb3d', '#7a4bc2', '#2fa35a', '#fff4df', '#f58220'], G = PASO / 2; this.barrio = []; this.balcon = []; this.perros = [];
    for (const [cx, z] of [[0, 46], [0, 21], [0, -14], [-PASO, 30], [-PASO, -8], [PASO, 44], [PASO, 4], [-PASO, 58], [PASO, -26], [0, 62]]) { for (const l of [-1, 1]) E.push([cil(.09, .11, 5.4, 5), '#7a5a42', cx + l * 6.6, 2.7, z]); for (let k = 0; k <= 12; k++) { const u = k / 12, x = cx - 6.6 + u * 13.2, y = 5.3 - Math.sin(u * Math.PI) * 1.15; if (k < 12) E.push([caja(1.13, .04, .04), '#4b3a66', x + .55, 5.3 - Math.sin((u + .042) * Math.PI) * 1.15, z, 0, 0, -Math.cos((u + .042) * Math.PI) * .27]); if (k) E.push([new T.ConeGeometry(.36, .78, 4), cs[(k + (cx + z | 0) + 120) % 6], x, y - .42, z, Math.PI, 0, 0, 1, 1, .12]); } }
    [[2, 1], [1, 2], [2, 3], [3, 0], [0, 0]].forEach(([i, j], k) => { if (this.H.hito && i === 1 && j === 2) return; const m = mural(k, this.n.ciudad.consignas[(k + 1) % 6]); m.position.set((i - 1.5) * PASO - 2.6, 2.05, (j - 1.5) * PASO + 10.24); esc.add(m); });
    const puesto = (x, z, k) => { E.push([caja(2.6, .1, 1.1), '#b9854e', x, .95, z], [caja(2.6, .55, .05), cs[k % 6], x, .66, z + .55], [caja(3, .1, 1.9), cs[(k + 2) % 6], x, 2.6, z - .1, .16], [caja(1, .11, 1.91), '#fff4df', x, 2.605, z - .1, .16], ...[-1.3, 1.3].map(d => [cil(.05, .05, 2.6, 5), '#fff4df', x + d, 1.3, z + .5])); for (let q = 0; q < 6; q++) E.push([q % 2 ? caja(.28, .24, .28) : bola(.16, 0), cs[(q + k) % 6], x - 1 + q * .4, 1.12, z + (q % 3 - 1) * .28]); this.bloques.push({ x, z, l: .75, lx: 1.5 }); this.barrio.push(Object.assign(mezcla(r), { x: x + (r() - .5), y: 0, z: z - 1.1, ry: Math.PI, quieta: 1, silla: false })); };
    [-7, 0, 7].forEach((d, k) => puesto(G + d, G + 9.2, k)); [-24, -17, 17, 24].forEach((d, k) => puesto(d, -1.5 * PASO + 11, k + 3));
    for (const [x, z] of [[G - 5, G + 3.6], [G + 5, G + 3.6], [G - 5, G - 3.6], [G + 5, G - 3.6]]) E.push([caja(2.2, .12, .6), '#8a5a3a', x, .55, z], [caja(2.2, .5, .1), '#8a5a3a', x, .9, z - .3], [caja(.12, .5, .5), '#4b4658', x - .9, .28, z], [caja(.12, .5, .5), '#4b4658', x + .9, .28, z]);
    /* cosas de cada época: antenas, parabólicas, paneles, teléfonos y locales */
    for (const [i, f] of this.techos.entries()) { if (i % 3 === 2) continue; const x = f[0], y = f[2] + .3, z = f[1]; if (EP.k === 'd80' || EP.k === 'd90') { E.push([cil(.05, .05, 2.6, 4), '#6a6a72', x, y + 1.3, z], ...[0, 1, 2, 3].map(q => [caja(1.5 - q * .28, .05, .05), '#6a6a72', x, y + 2.4, z - .5 + q * .32]), [caja(.05, .05, 1.3), '#6a6a72', x, y + 2.4, z]); } else if (EP.k === 'd00') { if (i % 2) E.push([new T.ConeGeometry(.7, .3, 12), '#d8d8dc', x + 1, y + .8, z + 1.8, 1.9, 0, 0], [cil(.05, .05, .8, 4), '#8b8794', x + 1, y + .4, z + 1.7]); } else if (i % 2) E.push(...[-1.2, .2, 1.6].map(q => [caja(1.2, .07, 2), '#1f3f7a', x + q, y + .6, z, .45])); else E.push([caja(1, .7, .6), '#e6e6ea', x + 1.4, y + .3, z + 1]); }
    if (EP.hasta < 2013) for (const [i, j] of [[1, 2], [2, 3], [0, 1]]) { const x = (i - 1.5) * PASO + 11.2, z = (j - 1.5) * PASO + 8.2; E.push([caja(1, 2.4, 1), '#f58220', x, 1.3, z], [caja(.8, 1.3, 1.04), '#bcd3e0', x, 1.6, z], [caja(1.04, 1.3, .8), '#bcd3e0', x, 1.6, z], [caja(1.14, .3, 1.14), '#2f5fb0', x, 2.6, z]); this.bloques.push({ x, z, l: .5 }); }
    this.frentes.filter(f => f[4] !== 0 && !(f[4] === -1 && [[2, 1], [1, 2], [2, 3], [3, 0], [0, 0]].some(m => m[0] === f[2] && m[1] === f[3]))).slice(-6).forEach((f, i) => { const c = letrero([EP.locales[i % 5]], 4.4, .8, ['#7a2f3a', '#1f5a5e', '#5a2f96', '#8a5a1f', '#2f4f8a'][i % 5], '#fff4df', '#fff4df'); c.position.set(f[0], 2.72, f[1] + .16); esc.add(c); });
    /* balcones con vecinas y banderas */
    const hay = [], pu = deAca(this.n); for (let k = 0; k < 9; k++) hay.push(k % 2 ? BANDERAS[4 + TODOS.indexOf(pu[(k >> 1) % pu.length])] : BANDERAS[(k >> 1) % 4]); this.frentes.filter(f => !(f[4] === 0 || (this.n.ciudad.sedes || []).some(q => q.bloque[0] === f[2] && q.bloque[1] === f[3]) || (f[4] === -1 && [[2, 1], [1, 2], [2, 3], [3, 0], [0, 0]].some(m => m[0] === f[2] && m[1] === f[3])))).slice(0, 9).forEach(([x, z], k) => {
      E.push([caja(2.7, .16, 1), '#fff1d6', x, 3.2, z + .5], [caja(2.7, .06, .06), '#4b4658', x, 4.05, z + .97], ...Array.from({ length: 8 }, (_, q) => [cil(.022, .022, .8, 4), '#4b4658', x - 1.3 + q * .37, 3.66, z + .97])); for (let q = 0; q < 2; q++) if (q === 0 || r() < .5) this.balcon.push(Object.assign(mezcla(r), { x: x - .55 + q * 1.1, y: 3.28, z: z + .5, ry: Math.PI, silla: false }));
      const b = hay.length ? hay[k % hay.length] : null, m = new T.Mesh(new T.PlaneGeometry(1.9, .95, 8, 2), ondear(new T.MeshLambertMaterial(b ? { map: telaDe(b[2]), side: T.DoubleSide } : { color: ['#7a4bc2', '#ff4f7b', '#fff4df'][k % 3], side: T.DoubleSide }), 'transformed.z += sin(position.x * 3. + uT * 3.) * .05 * (.6 - position.y);')); m.position.set(x, 3.5, z + 1.06); esc.add(m); });
    /* gente que pasea por la vereda, sola, en pareja o en familia */
    [[0, 1], [1, 1], [3, 1], [0, 2], [1, 2], [3, 2], [1, 3], [2, 3], [0, 3], [3, 3]].forEach(([i, j], k) => { const v = .75 + r() * .7, d = r() * 88, s = r() < .5 ? 1 : -1, n = [2, 1, 3, 2, 1, 2, 1, 3, 2, 1][k]; for (let q = 0; q < n; q++) { const p = mezcla(r); if (k % 5 === 0) Object.assign(p, { edad: 'adulta', baston: false, silla: false, e: .95 + r() * .1 }); if (n === 3 && q === 1) Object.assign(p, { edad: 'infancia', e: .62, ancho: 1, barba: false, baston: false, silla: false, capa: -1 }); this.barrio.push(Object.assign(p, { bx: (i - 1.5) * PASO, bz: (j - 1.5) * PASO, d, v, s, q, junta: (q < n - 1 ? 1 : 0) | (q > 0 ? 2 : 0) })); } });
    for (let k = 0; k < 5; k++) this.balcon.push(Object.assign(mezcla(r), { edad: 'infancia', pelo: col['#2a1a14'], e: .6 + r() * .12, ancho: 1, barba: false, baston: false, silla: false, capa: -1, peinado: k % 5, x: G + Math.cos(k * 1.26) * 4.4, y: .12, z: G + Math.sin(k * 1.26) * 4.4, juega: 1, k }));
    ['#8a5a3a', '#2b2622', '#d9b48a', '#efe7da'].forEach((c, k) => { const m = perro(c); esc.add(m); this.perros.push({ m, bx: ([0, 3, 1, 0][k] - 1.5) * PASO, bz: ([1, 2, 3, 3][k] - 1.5) * PASO, d: k * 25, v: 2 + k * .4, s: k % 2 ? 1 : -1 }); });
  }
  /* recorre el borde de la manzana */
  borde(bx, bz, d, l) { const t = l * 2; d = ((d % (t * 4)) + t * 4) % (t * 4); const k = d / t | 0, u = d - k * t - l; return k === 0 ? [bx + u, bz + l, -Math.PI / 2] : k === 1 ? [bx + l, bz - u, 0] : k === 2 ? [bx - u, bz - l, Math.PI / 2] : [bx - l, bz + u, Math.PI]; }
  mover(dt, y) {
    const t = this.t, cerca = p => this.vuelo > 0 ? Math.hypot(p.x + PASO / 2, p.z - PASO) < 34 : Math.abs(p.x - y.x) < 34 && p.z - y.z < 14 && p.z - y.z > -46; viento.value = t;
    for (const p of this.barrio) { if (!p.quieta) { p.d += p.v * dt * p.s; const [x, z, g] = this.borde(p.bx, p.bz, p.d, 11.25); const c = Math.cos(g), s = Math.sin(g), o = p.q * .98; p.ry = g + (p.s < 0 ? Math.PI : 0); p.x = x - (p.s < 0 ? 1 : -1) * 0 + Math.cos(p.ry) * o - (p.junta === undefined ? 0 : 0); p.z = z - Math.sin(p.ry) * o; p.y = .12; } if (cerca(p)) this.gente.poner(p, t, !p.quieta, p.junta); }
    for (const p of this.balcon) { if (p.juega) { p.y = .12 + Math.abs(Math.sin(t * 5 + p.k)) * .35; p.ry = t * .5 + p.k; const a = p.k * 1.26 + t * .35; p.x = PASO / 2 + Math.cos(a) * 4.4; p.z = PASO / 2 + Math.sin(a) * 4.4; } if (cerca(p)) this.fiesta.poner(p, t, false); } this.fiesta.listo();
    for (const q of this.perros) { q.d += q.v * dt * q.s; const [x, z, g] = this.borde(q.bx, q.bz, q.d, 11.7); q.m.position.set(x, .12 + Math.abs(Math.sin(t * 9 + q.bx)) * .07, z); q.m.rotation.y = g + (q.s < 0 ? Math.PI : 0); q.m.children[0].rotation.y = Math.sin(t * 14) * .5; }
  }
  grupo(x, z, g) { g.forEach((p, i) => { const a = i / g.length * 6.28; p.x = x + Math.cos(a) * 1.55; p.z = z + Math.sin(a) * 1.55; p.y = .1; p.ry = -a + Math.PI / 2; }); return { x, z, g, k: g[0].sede }; }
  /* tarjeta de papel: dibujos simples y pocas palabras */
  papel() {
    const D = (s, t, x) => `<div><svg viewBox="0 0 62 62" fill="none" stroke="#33204f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg><div><b>${t}</b>${x}</div></div>`, varias = this.sedes.length > 1;
    return `<p class="eta">Etapa 2 de ${etapas(this.n).length}</p><h2>¡Llegaste a ${this.n.sede}!</h2><p class="obj">${varias ? 'Encontrá a los grupos perdidos y llevá a cada uno a la sede de su color.' : 'Encontrá a los grupos perdidos y llevalos a la sede.'}</p><div class="pasos">`
      + D('<path d="M31 6c12 0 18 9 17 19-1 9-9 16-17 17-8-1-16-8-17-17C13 15 19 6 31 6z" fill="#b14dff"/><path d="M27 42h8l-4-5zM31 43c-5 6 5 8 0 15M22 17c1-3 3-5 6-6"/>', 'Seguí los globos', varias ? `Acercate y el grupo te sigue. Cada color va a su sede:<div class="sedes">${this.sedes.map(s => `<span style="background:${s.claro || s.color}">${s.nombre}</span>`).join('')}</div>` : 'Acercate y el grupo te sigue hasta la puerta.')
      + D('<path d="M13 11l35-3 3 42-35 3z" fill="#ff5c86"/><path d="M21 20l21-2M22 28l20-1M23 37l13-1" stroke="#fff8ea"/><path d="M24 5l13 0 0 8-13 1z" fill="#ffd34e" stroke-width="2.4"/>', 'Pegá los afiches', 'Cada consigna que pegás te da 4 segundos más.')
      + D('<path d="M6 40c0-7 3-9 9-10l6-10c1-2 3-3 5-3h11c3 0 5 1 6 4l4 9c6 1 9 3 9 9v5H6z" fill="#4fbf74"/><path d="M20 30h24M32 18v12"/><circle cx="18" cy="45" r="6" fill="#fbf0d9"/><circle cx="45" cy="45" r="6" fill="#fbf0d9"/>', 'Mirá antes de cruzar', 'Un auto te dispersa el grupo.')
      + `</div><p class="nota">${this.tarde ? 'Llegaste tarde al acto: hay menos tiempo.' : '¡Llegaste temprano! Tenés tiempo extra.'}</p><p class="chico">${this.Q.origen[0]} ${tactil ? 'Te movés con la palanca, abajo a la derecha.' : 'Te movés con las flechas del teclado.'}</p>`;
  }
  intro() { return { papel: this.papel(), t: `Llegaste a ${this.n.sede}`, h: [this.sedes.length > 1 ? `Los talleres están repartidos en varias sedes: ${this.sedes.map(s => `<b style="color:${s.claro || s.color}">${s.nombre}</b>`).join(', ')}. El color del globo te dice a cuál va cada grupo.` : 'Cada grupo tiene un globo violeta arriba. Acercate y te siguen hasta la puerta de la sede.', 'Pegá los afiches que encuentres: cada uno tiene una consigna y te da más tiempo. Mirá antes de cruzar, porque un auto te dispersa el grupo.', this.Q.origen[0], this.tarde ? 'Llegaste tarde al acto de apertura, así que tenés menos tiempo.' : 'Por llegar antes de hora tenés tiempo extra.'], c: tactil ? 'Movete con la palanca amarilla, abajo a la derecha.' : 'Caminá con <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd>.' }; }
  empezar() { $('camino').hidden = true; $('mapa').hidden = false; $('bombo').hidden = true; cam.position.set(0, 24, 90); this.vuelo = this.H.hito && !calmo && !window.SINVIAJE ? 3.6 : 0; if (!this.vuelo) this.arranca(); }
  arranca() { avisar(this.sedes.length > 1 ? 'Cada grupo va a la sede de su color' : 'Buscá los globos violetas', 0, 3); }
  paso(dt) {
    this.t += dt; if (!(this.vuelo > 0)) this.queda -= dt * velo(); this.golpe -= dt; const y = this.yo; let x = ejeX(), z = ejeY(); const d = Math.hypot(x, z); if (d > 1) { x /= d; z /= d; } const v = 10.5, anda = d > .12;
    if (anda) { y.x += x * v * dt; y.z += z * v * dt; const o = Math.atan2(-x, -z); let k = o - y.ry; k = Math.atan2(Math.sin(k), Math.cos(k)); y.ry += k * Math.min(1, 14 * dt); }
    for (const b of this.bloques) { const lx = (b.lx || b.l) + .45, lz = b.l + .45, dx = y.x - b.x, dz = y.z - b.z; if (Math.abs(dx) < lx && Math.abs(dz) < lz) { if (lx - Math.abs(dx) < lz - Math.abs(dz)) y.x = b.x + Math.sign(dx) * lx; else y.z = b.z + Math.sign(dz) * lz; } }
    y.x = lim(y.x, -77, 77); y.z = lim(y.z, -77, 77);
    const u = this.huella[0]; if (!u || Math.hypot(u[0] - y.x, u[1] - y.z) > .35) { this.huella.unshift([y.x, y.z, y.ry]); if (this.huella.length > 260) this.huella.pop(); }
    this.cola.forEach((p, i) => { const h = this.huella[Math.min(this.huella.length - 1, 4 + (i / 2 | 0) * 3)]; if (!h) return; const l = i % 2 ? .6 : -.6, a = 1 - Math.exp(-9 * dt); p.x = lerp(p.x, h[0] + Math.cos(h[2]) * l, a); p.z = lerp(p.z, h[1] - Math.sin(h[2]) * l, a); p.y = 0; p.ry = h[2]; });
    for (let i = this.grupos.length; i--;) { const g = this.grupos[i]; if (Math.hypot(g.x - y.x, g.z - y.z) < 3.4 && this.golpe < 0) { this.cola.push(...g.g); this.grupos.splice(i, 1); S.sube(); avisar(`Se suman ${g.g.length}. Llevalas a ${this.sedes[g.k].nombre}.`); } }
    this.sedes.forEach((s, k) => { if (Math.hypot(s.x - y.x, s.z - y.z) > 4.6) return; const n = this.cola.filter(p => p.sede === k).length; if (!n) return; this.llegaron += n; this.cola = this.cola.filter(p => p.sede !== k); avisar(`Entraron ${n} a los talleres`); S.gana(); });
    for (const a of this.afiches) { a.h.rotation.y = this.t * 2; a.h.position.y = 1.8 + Math.sin(this.t * 3) * .15; if (!a.m.visible && Math.hypot(a.x - y.x, a.z - y.z) < 2.2) { a.m.visible = true; a.h.visible = false; this.afi++; this.queda += 4; S.sube(); avisar(`«${a.t}» +4 segundos`, 0, 3.2); } }
    for (const a of this.autos) { a.p += a.d * a.v * dt; if (Math.abs(a.p) > 88) a.p = -88 * a.d; const c = a.c + (a.eje ? 2.6 * a.d : -2.6 * a.d); a.m.position.set(a.eje ? a.p : c, 0, a.eje ? c : a.p); a.m.rotation.y = a.eje ? -a.d * Math.PI / 2 : a.d > 0 ? Math.PI : 0;
      if (this.golpe < 0 && Math.abs(a.m.position.x - y.x) < (a.eje ? 2.6 : 1.5) && Math.abs(a.m.position.z - y.z) < (a.eje ? 1.5 : 2.6)) { this.golpe = 1.8; S.bocina(); if (this.cola.length > 1) { const g = this.cola.splice(this.cola.length >> 1), h = this.huella[Math.min(this.huella.length - 1, 30)]; this.sedes.forEach((s, k) => { const q = g.filter(p => p.sede === k); if (q.length) this.grupos.push(this.grupo(h[0] + k * 2.4, h[1], q)); }); avisar('¡Bocinazo! Se dispersó parte del grupo', 1); } else avisar('¡Cuidado al cruzar!', 1); } }
    const G = this.gente; G.poner(y, this.t, anda); for (const p of this.cola) G.poner(p, this.t, anda); for (const g of this.grupos) for (const p of g.g) G.poner(p, this.t, false); this.mover(dt, y); G.listo();
    for (let i = 0; i < 16; i++) { const g = this.grupos[i]; O.position.set(g?.x || 0, g ? 4.7 + Math.sin(this.t * 3 + i) * .2 : -50, g?.z || 0); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); this.globo.setMatrixAt(i, O.matrix); if (g) this.globo.setColorAt(i, this.sedes[g.k].c3); } this.globo.instanceMatrix.needsUpdate = this.globo.instanceColor.needsUpdate = true;
    /* guía: al grupo más cercano o a la sede */
    let m = this.sede, tono = this.sede.c3, c = 1e9; const ver = (o, k) => { const e = Math.hypot(o.x - y.x, o.z - y.z); if (e < c) { c = e; m = o; tono = this.sedes[k].c3; } }; if (this.cola.length < 10) for (const g of this.grupos) ver(g, g.k); this.sedes.forEach((s, k) => { if (this.cola.some(p => p.sede === k)) ver(s, k); }); this.flecha.material.color.copy(tono);
    this.flecha.position.set(y.x, 3.9, y.z); this.flecha.rotation.y = Math.atan2(y.x - m.x, y.z - m.z); for (const s of this.sedes) s.disco.scale.setScalar(1 + Math.sin(this.t * 4) * .06);
    this.luz(new T.Vector3(y.x, 0, y.z)); const k = 1 - Math.exp(-6 * dt); cam.position.set(lerp(cam.position.x, y.x, k), lerp(cam.position.y, 17.6, k), lerp(cam.position.z, y.z + 11.6, k)); cam.lookAt(cam.position.x, 0, cam.position.z - 15); if (this.vuelo > 0) this.volar(dt, y, anda);
    datos([velo() ? ['Tiempo', Math.max(0, Math.ceil(this.queda)), null, this.queda < 15] : ['Ritmo', 'Tranqui'], ['Te siguen', this.cola.length], ['En los talleres', `${this.llegaron}/${this.total}`], ['Afiches', `${this.afi}/6`]]); this.plano(y);
    if (this.queda <= 0 || this.llegaron >= this.total) fin({ llegaron: this.llegaron, totC: this.total, afi: this.afi });
  }
  /* la llegada: primero se ve lo que distingue a la ciudad y después la cámara va con vos */
  volar(dt, y, anda) {
    if (this.vuelo === 3.6) titular(this.n.sede, this.n.anio); this.vuelo -= dt * (anda ? 5 : 1); const u = 3.6 - this.vuelo, e = suave(1.9, 3.5, u), ve = innerWidth < innerHeight, X = -PASO / 2, Z = PASO / 2, a = -.42 + u * .13, R = ve ? 31 : 24.2;
    v1.set(X + Math.sin(a) * R, 6.5 + u * .7, Z + Math.cos(a) * R); if (ve) v1.y += 7.5; v2.set(X, ve ? 5.2 : 6.2, Z - 2); v3.set(y.x, 17.6, y.z + 11.6); v4.set(y.x, 0, y.z - 3.4);
    v1.lerp(v3, e); v1.y += Math.sin(e * Math.PI) * 7; v2.lerp(v4, e); cam.position.copy(v1); cam.lookAt(v2); this.luz(v3.set(v2.x, 0, v2.z)); if (this.vuelo <= 0) { this.vuelo = 0; cam.position.set(y.x, 17.6, y.z + 11.6); titular(); this.arranca(); }
  }
  plano(y) { const c = $('mapa').getContext('2d'), e = v => 132 + v * 1.62; c.clearRect(0, 0, 264, 264); c.fillStyle = '#75679c'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.fillRect(e((i - 1.5) * PASO - 12), e((j - 1.5) * PASO - 12), 39, 39); const p = (x, z, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(e(x), e(z), r, 0, 7); c.fill(); }; this.sedes.forEach((s, k) => { c.fillStyle = s.color; k ? c.fillRect(e(s.x - 12), e(s.z - 26.2), 39, 39) : c.fillRect(e(-29), e(-1.5 * PASO - 12), 94, 39); }); for (const a of this.afiches) if (!a.m.visible) p(a.x, a.z, 5, '#ff4f7b'); for (const g of this.grupos) { p(g.x, g.z, 11, '#fff4df'); p(g.x, g.z, 8, this.sedes[g.k].color); } p(y.x, y.z, 10, '#fff4df'); }
}

/* =====================================================================
   ETAPA 3 · LA MARCHA
   ===================================================================== */
class Marcha {
  constructor(n, res) {
    fijarEpoca(n); this.n = n; const M = this.M = n.marcha, esc = this.esc = new T.Scene(), r = azar(M.semilla), L = this.L = M.largo; this.luz = ambiente(esc, M); this.pulso = M.pulso || .72; this.t = 0; this.s = 0; this.x = 0; this.en = .45; this.ult = -1; this.huella = [];
    const ini = lim(Math.round((res.pas || 20) + (res.llegaron || 10) + (res.extra || 0) * 2), 16, 90); this.ener = res.corte || res.canta ? .65 : .25; this.marea = 0; this.mareas = 0; this.canta = res.canta; this.col = Array.from({ length: ini }, (_, i) => i % 2 ? mezcla(r) : nueva(r)); { const q = ALMA.marcha[n.anio] || []; q.forEach((s, i) => { const p = enPersona(this.col[i + (q.length < 3 ? 1 : 0)], s); if (s.startsWith('alma')) { this.alma = p; this.nom = cartelito(esc, ALMA.nombre); } }); } this.ini = ini; this.grupos = []; this.sale = [];
    for (let i = 0; i < 20; i++) { const s = 34 + i * (L - 70) / 20, l = i % 5 === 3 ? (i % 2 ? 1 : -1) : (Math.floor(i / 2) % 2 ? 1 : -1), g = Array.from({ length: 5 + (r() * 4 | 0) }, (_, j) => Object.assign(mezcla(r), { x: l * (11.6 + (j % 2) * 1.1), z: -s + (j - 3) * .95, y: .15, ry: -l * -Math.PI / 2 })); this.grupos.push({ s, l, g }); } this.total = this.grupos.reduce((a, g) => a + g.g.length, 0);
    const H = CIUDADES[n.sede] || {}, cl = H.calle || {}; const P = [[caja(600, .2, L + 500), cl.suelo || '#b99a80', 0, -.2, -L / 2], [caja(20, .1, L + 240), '#5b5268', 0, -.04, -L / 2], [caja(5.4, .3, L + 240), '#cdbba6', -12.7, 0, -L / 2], [caja(5.4, .3, L + 240), '#cdbba6', 12.7, 0, -L / 2]], cs = n.ciudad.colores, arb = [];
    for (let z = 60; z > -L - 60; z -= 7) P.push([caja(.24, .04, 3), '#ffd75a', 0, .03, z]);
    for (let z = 50; z > -L - 20; z -= 13) for (const l of [-1, 1]) { const h = 4 + r() * 8, x = l * 21; P.push([caja(11, h, 12.4), cs[r() * 6 | 0], x, h / 2, z], [caja(11.6, .4, 12.8), '#fff1d6', x, h, z]); if (cl.techo) P.push([new T.CylinderGeometry(.5, 8.6, cl.techo * 1.4, 4), cl.tejas[r() * 3 | 0], x, h + .2 + cl.techo * .7, z, 0, Math.PI / 4]); for (let y = 1.6; y < h - 1; y += 2.8) for (const k of [-3.6, 0, 3.6]) P.push([caja(.06, y < 2 ? 2.5 : 1.75, 2.05), '#fff4e0', x - l * 5.54, y + .1, z + k], [caja(.12, y < 2 ? 2.2 : 1.4, 1.7), r() < .4 ? '#ffd98a' : '#3b3558', x - l * 5.56, y + .1, z + k]); if (r() < .5) P.push([caja(1.6, .14, 9), ['#e8486f', '#2f8f9d', '#ffb52e'][r() * 3 | 0], x - l * 6.2, 3.1, z, 0, 0, l * .2]); if (r() < .6) arb.push([l * 14.3, 0, z + 6.4, r() * 6, .55]); }
    /* plaza y escenario */
    if (H.hito) { const k = 1.9; for (const [g, c, X = 0, Y = 0, Z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of H.hito({ T, caja, cil, bola })) P.push([g, c, X * k, Y * k + .1, -L - 62 + Z * k, rx, ry, rz, sx * k, sy * k, sz * k]); }
    P.push([caja(60, .24, 50), '#8fa85a', 0, .02, -L - 52], [caja(20, .26, 50), '#d9b98a', 0, .04, -L - 52], [caja(16, 1.6, 7), '#5a2f96', 0, .8, -L - 34], [caja(16, 6, .4), '#e8486f', 0, 4.4, -L - 37], [cil(.2, .2, 8, 6), '#fff1d6', -8, 4, -L - 31], [cil(.2, .2, 8, 6), '#fff1d6', 8, 4, -L - 31]);
    esc.add(malla(P, true, matUrbano)); repetir(esc, GEO[cl.arbol || n.ciudad.arbol || 'arbol'], arb); for (const [i, c] of (M.tramos || []).entries()) for (const l of [-1, 1]) { const q = letrero([c], 4.6, 1, '#2f5fb0', '#ffffff', '#ffffff'); q.position.set(l * 12.2, 5.4, -14 - i * (L - 20) / M.tramos.length); esc.add(q); const po = malla([[cil(.09, .09, 5.6, 5), '#8b8794', l * 14.3, 2.8, q.position.z - .1]]); esc.add(po); }
    const t = letrero(M.escenario || M.bandera, 14, 4, '#e8486f', '#fff4df'); t.position.set(0, 4.8, -L - 36.7); esc.add(t);
    this.ban = letrero(M.bandera, 9.6, 1.75, '#5a2f96', '#ffcb3d', 0, 1); this.ban.geometry.dispose(); this.ban.geometry = new T.PlaneGeometry(9.6, 1.75, 30, 3); ondear(this.ban.material, PANO); this.ban.frustumCulled = false; this.onda = new T.Mesh(new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ color: '#ffcb3d', transparent: true, depthWrite: false })); this.onda.rotation.x = -Math.PI / 2; this.onda.visible = false; esc.add(this.onda); this.palos = malla([[cil(.05, .05, 3.7, 5), '#7a5a42', -4.85, -1, 0], [cil(.05, .05, 3.7, 5), '#7a5a42', 4.85, -1, 0]]); esc.add(this.ban, this.palos); this.gente = new Gente(esc, 270); this.salta = new Gente(esc, 130, FESTEJO); this.humo = new Humo(esc, calmo ? 0 : 26, ['#2fa35a', '#8a4fd0']);
    const tela = new T.PlaneGeometry(1.75, 1.15, 9, 3).translate(.875, 0, 0), asta = () => { const m = new T.InstancedMesh(cil(.035, .04, 3.9, 5), new T.MeshLambertMaterial({ color: '#7a5a42' }), 22); m.frustumCulled = false; esc.add(m); return m; }; this.astas = asta();
    const paño = (geo, m, n) => { const q = new T.InstancedMesh(geo, ondear(m, ASTA), n); q.frustumCulled = false; q.castShadow = true; esc.add(q); return q; }; this.telas = paño(tela, new T.MeshLambertMaterial({ side: T.DoubleSide, flatShading: true }), 22); { const c = new T.Color(); for (let i = 0; i < 22; i++) this.telas.setColorAt(i, c.set((M.telas || ['#8a4fd0', '#2fa35a', '#ff4f7b', '#f58220', '#ffcb3d'])[i % 5])); }
    this.wip = deAca(n).map(k => paño(PUEBLOS[k].cuadrada ? new T.PlaneGeometry(1.35, 1.35, 7, 7).translate(.675, 0, 0) : new T.PlaneGeometry(1.8, 1.12, 9, 4).translate(.9, 0, 0), new T.MeshLambertMaterial({ side: T.DoubleSide, map: telaDe(PUEBLOS[k].dibujo) }), 8)); if (M.panuelos) { this.pan = (Array.isArray(M.panuelos) ? M.panuelos : ['#3fa66b', '#8a4fd0']).map(c => { const m = new T.InstancedMesh(unir([[cil(.19, .25, .16, 7), c, 0, 1.38, 0], [new T.ConeGeometry(.24, .42, 3), c, 0, 1.2, .24, Math.PI + .2, 0, 0, 1, 1, .4]]), mat, 135); m.frustumCulled = false; esc.add(m); return m; }); }
    const cc = ['#ff4f7b', '#ffcb3d', '#7a4bc2', '#fff4df', '#2f8f9d']; this.pancartas = cc.map(c => { const m = new T.InstancedMesh(unir([[cil(.035, .035, 1.7, 4), '#7a5a42', 0, .85, 0], [caja(1.5, 1.05, .05), c, 0, 2.05, 0]]), mat, 16); m.frustumCulled = false; esc.add(m); return m; }); const osc = c => c === '#ffcb3d' || c === '#fff4df' ? '#4b2391' : '#fff8ea'; this.lemas = cc.map((c, i) => { const q = letrero(n.ciudad.consignas[i].toUpperCase().split('|'), 1.42, .98, c, osc(c), 0, 1); q.geometry.translate(0, 2.05, .035); const m = new T.InstancedMesh(q.geometry, q.material, 16); m.frustumCulled = false; esc.add(m); return m; });
    this.papel = new Polvo(esc, 160, new T.BoxGeometry(.16, .16, .03), cc); cam.position.set(0, 9, 14);
  }
  intro() { return { t: 'La marcha', h: [this.M.intro || 'Es la primera vez que un Encuentro cierra marchando. Vos llevás la bandera.', this.canta ? '🎶 En el micro ensayaron las canciones, así que la marcha arranca con más energía.' : '', '<b>Agitá</b> para llenar la barra de energía: tocá rápido o dejá apretado.', 'Con la barra llena, tocá <b>¡Ahora!</b> y soltá el canto: por unos segundos se suma toda la gente de las dos veredas. Elegí un buen momento.', 'Si pasás cerca de un grupo sin cantar, se suma solo una parte. Y si nadie agita, la marcha se apaga.'], c: tactil ? 'Flechas para moverte y el botón del centro para agitar.' : '<kbd>←</kbd> <kbd>→</kbd> para moverte y <kbd>Espacio</kbd> para agitar.' }; }
  empezar() { camino(this.grupos.map(g => [g.s / this.L, 'h'])); $('mapa').hidden = true; $('bombo').hidden = false; $('lema').hidden = true; }
  /* agitar llena la barra. Llena, un toque más suelta el canto: por unos segundos se suma toda la gente de las dos veredas */
  accion() {
    if (this.final) return; if (this.marea > 0) { golpe(1); return; }
    if (this.ener >= 1) { if (this.t - this.llena > .5) this.soltarCanto(); return; }
    golpe(this.ener); this.cargar(velo() ? .062 : .09); for (let i = 0; i < 3; i++) this.papel.tirar(this.x + (Math.random() - .5) * 6, 2.4, -this.s + Math.random() * 6, (Math.random() - .5) * 5, 5 + Math.random() * 3, 0, 1.6, 1.2, 7);
  }
  cargar(q) { if (this.ener >= 1) return; this.quieta = 0; this.ener = Math.min(1, this.ener + q); if (this.ener >= 1) { this.llena = this.t; S.sube(); } }
  soltarCanto() { const c = this.n.ciudad.consignas; this.marea = this.dura = 3.6; S.gana(); avisar(`«${c[this.mareas++ % c.length].replace(/\|/g, ' ')}»`, 0, 2.2); if (!calmo) navigator.vibrate?.([30, 40, 60]); for (let i = 0; i < 50; i++) this.papel.tirar(this.x + (Math.random() - .5) * 16, 2.5, -this.s + Math.random() * 12, (Math.random() - .5) * 9, 6 + Math.random() * 5, 0, 2, 1.4, 7); }
  paso(dt) {
    this.t += dt; if (this.final) { this.final -= dt; for (let i = 0; i < 3; i++) this.papel.tirar((Math.random() - .5) * 24, 11, -this.s - 18 + Math.random() * 24, 0, -1, 0, 3, 1.3, 1.5); if (this.final <= 0) { (this.alFin || fin)({ col: this.col.length, totM: this.ini + this.total }); return; } } else { this.s += (4.6 + this.en * 1.4) * dt; this.x = lim(this.x + ejeX() * 9.5 * dt, -6.2, 6.2); if (this.marea > 0) { this.marea -= dt; this.ener = Math.max(0, this.marea / this.dura); if (this.marea <= 0) { this.ener = 0; this.quieta = -2; } } else if (this.ener < 1) { this.quieta = (this.quieta || 0) + dt; if (K.acc) this.cargar(dt * (velo() ? .1 : .14)); else if (this.quieta > 1.5) this.ener = Math.max(0, this.ener - .05 * dt * (velo() || .5)); } this.en = lerp(this.en, this.marea > 0 ? 1 : .12 + this.ener * .4, 1 - Math.exp(-4 * dt)); }
    const z = -this.s, h = this.huella; if (!h[0] || h[0][1] - z > .4) { h.unshift([this.x, z]); if (h.length > 170) h.pop(); }
    /* al pasar cerca se anima una parte del grupo; con el canto vienen todxs, de los dos lados */
    if (!this.final) for (const g of this.grupos) {
      if (g.ok) continue; const d = g.s - this.s, canto = this.marea > 0 && d > -4 && d < 4 + (this.dura - this.marea) * 4;
      if (!canto && (g.medio || Math.abs(d) > 3.4 || Math.abs(g.l * 11.8 - this.x) > 7.2)) continue;
      const van = canto ? g.g.splice(0) : g.g.splice(0, Math.floor(g.g.length / 2)); this.col.push(...van); S.sube(); if (canto) g.ok = 1; else g.medio = 1; if (canto && this.dura - this.marea < 1.3) { this.tanda = (this.tanda || 0) + van.length; continue; } /* primero se lee el canto */ avisar(canto ? `¡Se suman ${this.tanda = (this.tanda || 0) + van.length}!` : `Se suman ${van.length}. Agitá para que vengan todxs`, 0, 1.2);
    }
    if (this.marea <= 0) this.tanda = 0;
    if (this.quieta > 3 && this.ener <= 0 && !this.final) { this.f = (this.f || 0) + dt; if (this.f > 1.1 && this.col.length > Math.max(12, this.ini * .6)) { this.f = 0; this.col.pop(); avisar('Se apaga la marcha: agitá', 1, 1); } }
    this.onda.visible = this.marea > 0 && !this.final; if (this.onda.visible) { const k = this.dura - this.marea, v = calmo ? .5 : k % 1.4 / 1.4; this.onda.position.set(this.x, .14, z); this.onda.scale.setScalar(3 + v * 17); this.onda.material.opacity = .75 * (1 - v); }
    let na = 0; const nw = this.wip.map(() => 0); viento.value = this.t; const G = this.gente, F = 6, pn = [0, 0, 0, 0, 0], np = [0, 0]; const vaMano = q => q && q.edad !== 'infancia' && !q.silla && !q.baston; this.col.forEach((p, i) => { const k0 = i < 4 ? -1 : (i - 4) % F, a0 = k0 < 0 || this.final ? null : k0 % 2 ? this.col[i - 1] : p, b0 = a0 && (k0 % 2 ? p : this.col[i + 1]), par = a0 && a0.mano && vaMano(a0) && vaMano(b0) ? (k0 % 2 ? -1 : 1) : 0, fila = i < 4 ? 0 : 1 + ((i - 4) / F | 0), c = i < 4 ? (i - 1.5) * 2.5 : ((i - 4) % F - 2.5) * 1.55 + par * .27, atras = fila * 1.75, q = h[Math.min(h.length - 1, Math.round(atras / .4))] || [this.x, z], a = 1 - Math.exp(-5 * dt), tx = q[0] + c + Math.sin(p.f * 7) * .3, tz = z + atras + Math.cos(p.f * 5) * .3; p.x = lerp(p.x, tx, a); p.z = i < 4 ? tz : lerp(p.z, tz, a); p.y = 0; p.ry = 0; if (tz > z + 23) return; /* quienes quedan detrás de la cámara no se dibujan */ const arriba = !par && ((!p.baston && (i < 4 || this.final)) || Math.sin(this.t * .55 + p.f * 3.1) > 1.05 - this.en * 1.5); if (arriba && this.salta.n < 130) { p.sosten = i < 4; p.y = i < 4 ? 0 : Math.abs(Math.sin(this.t * Math.PI / this.pulso + (i % 3) * .35)) * (.12 + (this.final ? .4 : this.en) * .38); this.salta.poner(p, this.t, !this.final && i < 4); } else { p.lleva = i > 5 && i % 7 === 0 ? 1 : i > 5 && i % 7 === 3 && na < 22 ? 2 : 0; G.poner(p, this.t, !this.final, par > 0 ? 1 : par < 0 ? 2 : 0); } if (i > 5 && i % 7 === 3 && na < 22) { const w = na % 5 === 1 || na % 5 === 3, ip = (na * 2 / 5 | 0) % nw.length, giro = Math.sin(this.t * 1.7 + p.f) * .13; O.position.set(p.x + .34, 2.35 + p.y, p.z); O.rotation.set(0, 0, giro); O.scale.setScalar(1); O.updateMatrix(); this.astas.setMatrixAt(na, O.matrix); O.translateY(w ? 1.25 : 1.35); if (w) O.updateMatrix(), this.wip[ip].setMatrixAt(nw[ip]++, O.matrix), O.scale.setScalar(.0001); O.updateMatrix(); this.telas.setMatrixAt(na++, O.matrix); O.scale.setScalar(1); } if (this.pan && i % 5) { const k = i % 2; if (np[k] < 135) { O.position.set(p.x, Math.abs(Math.sin(this.t * 9 + p.f)) * (this.final ? 0 : .09), p.z); O.rotation.set(0, p.ry, 0); O.scale.setScalar(p.e); O.updateMatrix(); this.pan[k].setMatrixAt(np[k]++, O.matrix); } } if (i > 5 && i % 7 === 0) { const k = (i / 7 | 0) % 5; if (pn[k] < 16) { O.position.set(p.x + .3, .95 + Math.abs(Math.sin(this.t * Math.PI / this.pulso)) * .22, p.z); O.rotation.set(0, Math.sin(p.f) * .25, Math.sin(this.t * 3 + p.f) * .1); O.scale.setScalar(1); O.updateMatrix(); this.lemas[k].setMatrixAt(pn[k], O.matrix); this.pancartas[k].setMatrixAt(pn[k]++, O.matrix); } } });
    this.pan?.forEach((m, k) => { m.count = np[k]; m.instanceMatrix.needsUpdate = true; });
    if (this.M.tramos && !this.final) { const k = Math.min(this.M.tramos.length - 1, this.s / this.L * this.M.tramos.length | 0); if (k !== this.tr) { this.tr = k; avisar(this.M.tramos[k], 0, 1.6); } }
    for (const l of [this.pancartas, this.lemas]) l.forEach((m, k) => { m.count = pn[k]; m.instanceMatrix.needsUpdate = true; }); for (const [m, k] of [[this.astas, na], [this.telas, na], ...this.wip.map((m, k) => [m, nw[k]])]) if (m) { m.count = k; m.instanceMatrix.needsUpdate = true; } this.salta.listo(); this.humo.paso(dt, this.x, z - 8, .5 + this.en * .4); if (this.en > .5 && !this.final && Math.random() < this.en * .35) this.papel.tirar(this.x + (Math.random() - .5) * 9, 2.6, z + Math.random() * 12, (Math.random() - .5) * 3, 4 + Math.random() * 2, 0, 1.6, 1, 6);
    for (const g of this.grupos) if (!g.ok && g.s - this.s < 130 && g.s - this.s > -30) for (const p of g.g) G.poner(p, this.t * .8, Math.abs(g.s - this.s) < 16); G.listo();
    if (this.nom) this.nom.position.set(this.alma.x, 4.3, this.alma.z - .4);
    const by = 2.85 + Math.sin(this.t * 4) * .05; this.ban.position.set(this.x, by, z - .1); this.palos.position.set(this.x, by, z - .12); this.papel.paso(dt); this.luz(new T.Vector3(this.x, 0, z - 6));
    const adel = innerWidth < innerHeight ? 1.25 : 1; cam.position.set(lerp(cam.position.x, this.x * .55, 1 - Math.exp(-4 * dt)), 9.5 * adel, z + 15 * adel); cam.lookAt(cam.position.x * .9, 1, z - 9);
    /* pulso */
    const nb = Math.floor(this.t / this.pulso * (this.marea > 0 ? 2 : 1)); if (nb !== this.nb) { this.nb = nb; S.bombo(this.marea > 0 ? .34 : .16, nb % 2); } if (!this.final) barra(this.ener, this.marea > 0 ? '¡Se suman de las dos veredas!' : this.ener >= 1 ? '¡Llena! Soltá el canto' : this.ener < .35 ? 'Agitá para llenar la energía' : 'Energía', this.marea > 0 ? '¡Dale!' : this.ener >= 1 ? '¡Ahora!' : 'Agitar', this.marea > 0 ? 'marea' : this.ener >= 1 ? 'llena' : '');
    datos([['En la marcha', this.col.length], ...(this.masDatos?.() || [])]); avance(this.s / this.L);
    if (this.s >= this.L && !this.final) { this.final = 4.5; $('bombo').hidden = $('lema').hidden = true; S.gana(); avisar(this.M.final || '¡Llegaron a la plaza!', 0, 4); }
  }
}

/* =====================================================================
   FLUJO: menú → ruta → ciudad → (marcha) → ficha
   ===================================================================== */
let J = null, nivel = NIVELES[0], res = {}, etapa = '', corre = true;
const poner = j => { if (typeof window.titular === 'function') window.titular(); $('lema').hidden = $('moch').hidden = true; if (!(j instanceof Ruta)) $('ayudan').innerHTML = ''; liberar(J?.esc); J = j; aca = deAca(j.n); if (!j.demo) cam.clearViewOffset(); };
/* un doble toque no puede apretar, sin querer, un botón del cartel que recién se abre */
let abierto = 0; $('panel').addEventListener('click', e => { if (performance.now() - abierto < 350 && e.isTrusted && !window.RAPIDO) { e.stopPropagation(); e.preventDefault(); } }, true);
const panel = (html, foco, clase = '') => { abierto = performance.now(); $('caja').className = `papel ${clase}`; $('marco').className = `m-papel ${clase}`; $('caja').innerHTML = html; $('pie').replaceChildren(...$('caja').querySelectorAll('.botones')); $('caja').scrollTop = 0; $('panel').hidden = false; corre = false; soltar(); S.motor(0, false); $(foco)?.focus(); };
const cerrar = () => { $('panel').hidden = true; corre = true; };
const NOMBRES = { ruta: 'La ruta', ciudad: 'La ciudad', marcha: 'La marcha' };
const etapas = n => ['ruta', 'ciudad', ...(n.marcha ? ['marcha'] : [])];
const objetivo = (n, e) => e === 'ruta' ? `Levantá a lxs compañerxs que esperan en ${n.ruta.paradas.length} pueblos y llegá a ${n.sede} antes de las 18.` : e === 'ciudad' ? (n.ciudad.sedes ? 'Buscá a los grupos perdidos y llevá a cada uno a la sede de su color, antes de que se acabe el tiempo.' : 'Buscá a los grupos perdidos y llevalos a la sede, antes de que se acabe el tiempo.') : 'Sumá a la gente de las veredas y agitá hasta el final para que la movilización crezca.';
/* ---------- Ritmo: sin reloj, normal o con desafío ---------- */
const RITMOS = { tranqui: ['Tranqui', 'Sin reloj.'], normal: ['Normal', 'Con tiempo de sobra.'], desafio: ['Desafío', 'El reloj corre más rápido.'] };
const velo = () => ({ tranqui: 0, desafio: 1.35 })[guardado.ritmo] ?? 1;
const ritmoHTML = () => `<div class="ritmo" role="group" aria-label="Ritmo del juego"><b>¿A qué ritmo?</b>${Object.entries(RITMOS).map(([k, [t]]) => `<button data-r="${k}" aria-pressed="${(guardado.ritmo || 'normal') === k}">${t}</button>`).join('')}<small>${RITMOS[guardado.ritmo || 'normal'][1]}</small></div>`;
const ritmoListo = () => { const d = $('caja').querySelector('.ritmo'); if (d) d.onclick = e => { const b = e.target.closest('button'); if (!b) return; guardado.ritmo = b.dataset.r; guardar(); d.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); d.querySelector('small').textContent = RITMOS[guardado.ritmo][1]; }; };
function mision() {
  fijarEpoca(nivel); const n = nivel; panel(`${postalDe(n)}${pieDePostal(n)}<p class="eta">${numAv(n)} · ${cualEs(n)[0]}</p><h2>Tu misión: ${n.sede} ${n.anio}</h2><p class="frase">${n.mision}</p><p class="epo">${EP.dice}</p><ol>${etapas(n).map((e, i) => `<li><span class="num">${i + 1}</span><span><b>${NOMBRES[e]}</b>${objetivo(n, e)}</span></li>`).join('')}</ol><p>Cuanta más gente llegue, más estrellas ganás, hasta tres.</p>${ritmoHTML()}<div class="botones"><button class="pri" id="bVamos">Empezar el viaje</button><button id="bSalir">Volver</button></div>`, 'bVamos', 'cartel');
  ritmoListo(); $('caja').scrollTop = 0; $('bVamos').onclick = () => ir('ruta'); $('bSalir').onclick = menu;
}
let mochi = { lleva: [], vistos: [] };
function mochila() {
  const q = nivel.ruta.mochila, tope = 6; let sel = [...mochi.lleva];
  panel(`<h2>Armá tu mochila</h2><p>Entran seis cosas. ${q.pista}</p><div id="cosas">${Object.entries(COSAS).map(([k, [i, n]]) => `<button data-k="${k}"><i aria-hidden="true">${i}</i>${n}</button>`).join('')}</div><p id="cuantas" role="status"></p><div class="botones"><button class="pri" id="bLista">Cerrar la mochila</button><button id="bSalir">Volver</button></div>`, '', 'moch'); $('caja').scrollTop = 0;
  const ver = t => { $('cosas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', sel.includes(b.dataset.k))); $('cuantas').textContent = t || (sel.length < tope ? `Llevás ${sel.length} de ${tope}` : 'Mochila completa. ¡A la ruta!'); };
  $('cosas').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; if (sel.includes(k)) sel = sel.filter(x => x !== k); else if (sel.length < tope) { sel.push(k); S.nota(392 + sel.length * 40, .1, .1); } else return ver('Ya no entra nada más. Sacá algo primero.'); ver(); };
  $('bLista').onclick = () => { if (sel.length < tope) return ver(`Todavía ${tope - sel.length === 1 ? 'entra una cosa' : `entran ${tope - sel.length} cosas`} más.`); mochi.lleva = sel; ir('ruta', true); }; $('bSalir').onclick = menu; ver();
}
function ir(e, lista) {
  if (e === 'ruta' && nivel.ruta.mochila && !lista) return mochila(); $('moch').hidden = true;
  etapa = e; poner(e === 'ruta' ? new Ruta(nivel) : e === 'ciudad' ? new Ciudad(nivel, res) : nivel.marcha.agua && window.comision ? new window.comision.Agua(nivel, res) : new Marcha(nivel, res)); if (e === 'ciudad') J.tarde = res.tarde;
  $('menu').hidden = true; $('hud').hidden = false; $('datos').innerHTML = ''; $('aviso').className = ''; $('tactil').hidden = !tactil; const c = { ruta: 't-r', ciudad: 't-c', marcha: 't-m' }[e]; document.querySelectorAll('#tactil>*').forEach(d => { d.hidden = !d.classList.contains(c); }); $('tactil').classList.toggle('marcha', e === 'marcha');
  J.empezar(); J.paso(.0001); render.render(J.esc, cam); const i = J.intro();
  const et = etapas(nivel), hi = nivel === HISTORIA;
  if (i.papel) panel(`${i.papel}<div class="botones"><button class="pri" id="bSeguir">¡Vamos!</button><button id="bSalir">Volver al menú</button></div>`, 'bSeguir', 'papel'), $('caja').scrollTop = 0; else panel(`${hi ? '' : `<p class="eta">Etapa ${et.indexOf(e) + 1} de ${et.length}</p>`}<h2>${i.t}</h2>${hi ? '' : `<p class="obj">${objetivo(nivel, e)}</p>`}${i.h.filter(Boolean).map(p => `<p>${p}</p>`).join('')}<p>${i.c}</p><div class="botones"><button class="pri" id="bSeguir">Arrancar</button><button id="bSalir">Volver al menú</button></div>`, 'bSeguir');
  $('bSeguir').onclick = () => { S.ini(); cerrar(); }; $('bSalir').onclick = menu;
}
function fin(r) {
  Object.assign(res, r); const hoja = (de, a, pie) => window.mapa?.hoja ? mapa.hoja(de, pie, () => ir(a)) : ir(a);
  if (etapa === 'ruta') return hoja('En la ruta', 'ciudad', `Viajaron ${res.pas} compañerxs`); if (etapa === 'ciudad' && nivel.marcha) return hoja(`En ${nivel.sede}`, 'marcha', `Llegaron ${res.llegaron} a los talleres`);
  const p = [res.pas / res.totP, res.llegaron / res.totC]; if (nivel.marcha) p.push(res.col / res.totM); const m = p.reduce((a, b) => a + b, 0) / p.length + (res.extra || 0) * .01, e = m >= .78 ? 3 : m >= .5 ? 2 : 1, antes = misEstrellas(); guardado.estrellas[nivel.anio] = Math.max(e, guardado.estrellas[nivel.anio] || 0); const ganoOro = antes < maxEstrellas() && misEstrellas() >= maxEstrellas(); guardar(); verInsignias(); pintarHechas(); S.gana();
  panel(`<div class="est" aria-label="${e} de 3 estrellas">${'★'.repeat(e)}<span>${'★'.repeat(3 - e)}</span></div><h2>${nivel.sede} ${nivel.anio}</h2><ul><li class="res">Viajaron en el micro <span class="num">${res.pas} de ${res.totP}</span></li><li class="res">Acompañaste a la sede <span class="num">${res.llegaron} de ${res.totC}</span></li>${nivel.ruta.mochila ? `<li class="res">Problemas resueltos con tu mochila <span class="num">${res.bien || 0} de ${nivel.ruta.mochila.en.length}</span></li>` : ''}${nivel.ruta.corte ? `<li class="res">Se sumaron en el corte <span class="num">${res.extra || 0}</span></li>` : ''}<li class="res">Afiches pegados <span class="num">${res.afi} de 6</span></li>${nivel.marcha ? `<li class="res">Terminaron la marcha <span class="num">${res.col}</span></li>` : ''}</ul>${premioDe(nivel)}${ganoOro ? avisoDorada() : ''}${loQueSigue(nivel)}<div class="botones"><button class="pri" id="bF">Abrir la ficha histórica</button><button id="bSig">${sigue(nivel) ? `Seguir a ${sigue(nivel).anio}` : 'Volver al principio: 1986'}</button>${sigue(nivel) ? '' : '<button id="bPos">Hacer mi postal</button>'}<button id="bOp">Dar mi opinión</button><button id="bOtra">Jugar de nuevo</button><button id="bSalir">Menú</button></div>`, 'bF');
  $('bF').onclick = () => ficha(true); $('bSig').onclick = () => seguir(sigue(nivel) || NIVELES[0]); if ($('bPos')) $('bPos').onclick = postal; $('bOp').onclick = () => opinion(menu); $('bOtra').onclick = jugar; $('bSalir').onclick = menu;
}
/* ---------- Mujeres que hacen historia ---------- */
const imagen = m => m.foto ? `<img src="${encodeURI(m.foto)}" alt="">` : `<svg viewBox="-14 -14 148 148" aria-hidden="true">${SIMBOLOS[m.id] || ''}</svg>`;
function mujer(m, volver, boton, enRuta) {
  /* en la ruta se ven los dos botones a la vez; en el álbum la historia ya viene abierta */
  panel(`<div class="cab">${imagen(m)}<div><p class="eta">${m.provincia}</p><h2></h2></div></div><p class="rol">${m.rol}</p><p class="eta">${m.vida}</p><div id="historia"${enRuta && !m.memoria ? ' hidden' : ''}><p>${m.texto}</p><p class="fte">Fuente: <a href="${encodeURI(m.fuente[1])}" target="_blank" rel="noopener">${m.fuente[0]}</a>.${m.credito ? ` Foto: ${m.credito}.` : ''}</p></div><div class="botones">${enRuta && !m.memoria ? '<button class="pri" id="bLeer" aria-expanded="false" aria-controls="historia">Leer su historia</button>' : ''}<button class="${enRuta && !m.memoria ? '' : 'pri'}" id="bX">${boton}</button></div>`, enRuta && !m.memoria ? 'bLeer' : 'bX', 'mujer');
  $('caja').querySelector('h2').textContent = m.nombre; $('caja').scrollTop = 0; $('bX').onclick = volver;
  if (!enRuta || m.memoria) return;
  $('bLeer').onclick = () => { const h = $('historia'), ver = h.hidden; h.hidden = !ver; $('bLeer').textContent = ver ? 'Ocultar' : 'Leer su historia'; $('bLeer').setAttribute('aria-expanded', ver); };
}
function album() {
  panel(`<h2>Mujeres que hacen historia</h2><p>Referentes de las provincias que fueron sede. Algunas te esperan en la ruta.</p><div id="lista">${MUJERES.map((m, i) => m.memoria ? '' : `<button data-i="${i}">${imagen(m)}<b><span>${m.provincia}</span>${m.nombre}</b></button>`).join('')}</div><div class="botones"><button class="pri" id="bX">Cerrar</button></div>`, '', 'mujer');
  $('caja').scrollTop = 0; $('bX').onclick = cerrar; $('lista').onclick = e => { const b = e.target.closest('button'); if (b) mujer(MUJERES[b.dataset.i], album, 'Volver a la lista'); };
}
/* ---------- Paradas de palabras (años que todavía no tienen ruta) ---------- */
const sinTilde = t => t.normalize('NFD').replace(/[\u0300-\u0302\u0308]/g, '').toUpperCase(), mezclar = (l, r = Math.random) => { l = [...l]; for (let i = l.length; i-- > 1;) { const k = r() * (i + 1) | 0;[l[i], l[k]] = [l[k], l[i]]; } return l; };
/* cada año con Encuentro es una aventura: su número coincide con el de la edición */
const TIPOS = { letras: ['La palabra escondida', 'Armá una palabra con letras mezcladas.'], orden: ['La frase desordenada', 'Poné las palabras en su lugar.'], falta: ['Lo que falta', 'Descubrí la palabra que completa la frase.'], tema: ['Las palabras del taller', 'Encontrá todas las que son del tema.'], pintar: ['Pintar la bandera', 'Descubrí la frase letra por letra.'], unir: ['Uní los pares', 'Juntá cada cosa con la que le corresponde.'], sopa: ['Sopa de letras', 'Encontrá las palabras escondidas.'], grupos: ['Cuatro grupos', 'Descubrí qué palabras van juntas.'],
  viandas: ['Las viandas', 'Atendé la fila antes de que empiecen los talleres.'], plaza: ['La plaza político cultural', 'Ubicá los seis puestos según lo que pide cada uno.'], comision: ['Un día en la comisión', 'Mandá al equipo justo adonde hace falta.'],
  mosaico: ['El mosaico de Zanon', 'Girá y ubicá las cerámicas hasta completar el mural.'], barrios: ['La marcha por los barrios', 'Trazá un camino que pase por todas las casas.'], postal: ['La otra postal', 'Raspá la postal turística y descubrí qué esconde.'], linea: ['La línea rosa', 'Atendé las llamadas y tejé la red de socorristas.'], pegatina: ['Pegatina de madrugada', 'Pegá los afiches del paro antes de que amanezca.'], bandera: ['La bandera y el viento', 'Sostené entre todxs la bandera del aborto legal.'] };
/* años que se juegan desde la comisión organizadora (comision.js) */
const deComision = a => ['viandas', 'plaza', 'comision', 'pegatina', 'bandera'].includes(PALABRAS[a]?.tipo), conManos = a => ['mosaico', 'barrios', 'postal', 'linea'].includes(PALABRAS[a]?.tipo);
const etiqueta = n => n.ruta ? 'Viaje en micro' : !PALABRAS[n.anio] ? 'Sin Encuentro' : ['pegatina', 'bandera'].includes(PALABRAS[n.anio].tipo) ? 'En la calle' : deComision(n.anio) ? 'En la comisión' : PALABRAS[n.anio].tipo === 'linea' ? 'Acompañando' : conManos(n.anio) ? 'Con las manos' : 'Con palabras';
const conAventura = () => NIVELES.filter(n => n.ruta || PALABRAS[n.anio]), cualEs = n => n.aventura || TIPOS[PALABRAS[n.anio].tipo];
const numAv = n => `Aventura ${conAventura().indexOf(n) + 1} de ${conAventura().length}`;
const loQueSigue = n => { const s = sigue(n); return !s ? '<p class="obj">¡Llegaste al final del recorrido! Son cuarenta años de Encuentros, y el próximo vuelve a Buenos Aires, donde empezó todo.</p>' : `<p class="obj">${conAventura().includes(s) ? `Terminaste esta aventura. Ahora viene otra: «${cualEs(s)[0]}», en ${s.sede} ${s.anio}.` : `Sigue ${s.anio}, un año sin Encuentro.`}</p>`; };
const hechas = () => Object.keys(guardado.palabras ||= {}).filter(a => PALABRAS[a] && !deComision(a) && !conManos(a)).length, totalPal = () => Object.keys(PALABRAS).filter(a => !deComision(a) && !conManos(a)).length;
const CONSIGNA = { letras: 'Tocá las letras para armar la palabra.', orden: 'Tocá las palabras en orden para armar la frase.', falta: 'Elegí la palabra que falta.', tema: 'Tocá todas las palabras que son del tema del taller.', pintar: 'Pintá la bandera: tocá letras hasta descubrir la frase.', unir: 'Uní cada cosa con su par: tocá una de la izquierda y después una de la derecha.', sopa: 'Encontrá las palabras: deslizá el dedo, o tocá la primera letra y después la última.', grupos: 'Hay cuatro grupos de cuatro palabras. Marcá las cuatro que van juntas y tocá Probar.', mosaico: 'Tocá una cerámica para elegirla. Si la tocás de nuevo, gira. Si tocás otra, cambian de lugar.', barrios: 'Llevá la marcha por todas las casas, sin pasar dos veces por la misma. Deslizá el dedo o tocá casa por casa.', postal: 'Abajo de esta Bariloche hay otra.', linea: 'Ese año, en Neuquén, La Revuelta abre Socorro Rosa: un teléfono para que nadie que decida abortar esté en soledad. Hoy te toca atender.' };
/* el mural: guarda, sol, mano y horno, dibujados acá */
function mural3x4() {
  const c = document.createElement('canvas'); c.width = 480; c.height = 640; const x = c.getContext('2d'), az = '#1f4f8a', oc = '#d98a2b', ro = '#b5412f', cr = '#fbf0d9', ve = '#3a7a5a', P = (col, ...p) => { x.fillStyle = col; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); x.fill(); }, C = (col, a, b, r) => { x.fillStyle = col; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  x.fillStyle = cr; x.fillRect(0, 0, 480, 640); x.fillStyle = az; x.fillRect(0, 0, 480, 46); x.fillRect(0, 594, 480, 46); x.fillRect(0, 0, 34, 640); x.fillStyle = ve; x.fillRect(446, 46, 34, 548); for (let i = 0; i < 12; i++) { P(oc, [i * 40, 46], [i * 40 + 20, 10], [i * 40 + 40, 46]); P(cr, [i * 40 + 11, 46], [i * 40 + 20, 28], [i * 40 + 29, 46]); } for (let i = 0; i < 14; i++) { P(ro, [34, 50 + i * 39], [8, 69 + i * 39], [34, 88 + i * 39]); C(oc, 463, 70 + i * 39, 9); }
  x.fillStyle = '#cfe3ee'; x.fillRect(34, 46, 412, 250); P('#c98a5a', [34, 296], [120, 236], [210, 280], [310, 222], [446, 284], [446, 320], [34, 320]); for (let k = 0; k < 14; k++) { x.save(); x.translate(338, 140); x.rotate(k * Math.PI / 7); P(k % 2 ? oc : ro, [-11, -56], [0, -92], [11, -56]); x.restore(); } C('#ffcb3d', 338, 140, 52); C(ro, 322, 132, 5); C(ro, 354, 132, 5); x.strokeStyle = ro; x.lineWidth = 5; x.beginPath(); x.arc(338, 142, 24, .4, 2.7); x.stroke();
  /* chimenea y horno */ P('#8a3b2c', [66, 296], [72, 96], [116, 96], [122, 296]); x.fillStyle = cr; x.fillRect(70, 130, 48, 9); x.fillRect(69, 170, 50, 9); [[104, 74, 20], [134, 60, 26], [172, 66, 20]].forEach(q => C('#f4f1ee', ...q));
  /* mano con flor */ x.fillStyle = '#b97a53'; x.fillRect(196, 440, 92, 154); x.beginPath(); x.roundRect(172, 360, 140, 110, 34); x.fill(); [[180, 292], [214, 270], [248, 276], [281, 300]].forEach(([a, b]) => { x.beginPath(); x.roundRect(a, b, 28, 100, 14); x.fill(); }); x.save(); x.translate(318, 402); x.rotate(.7); x.beginPath(); x.roundRect(-14, -58, 29, 92, 14); x.fill(); x.restore(); x.fillStyle = '#7a3fc0'; x.fillRect(186, 520, 112, 74); x.fillStyle = cr; x.save(); x.translate(243, 418); x.rotate(-.1); x.fillStyle = cr; x.fillRect(-40, -40, 80, 80); x.strokeStyle = az; x.lineWidth = 7; x.strokeRect(-36, -36, 72, 72); for (let k = 0; k < 6; k++) { x.save(); x.rotate(k * Math.PI / 3); C(ro, 0, -17, 9); x.restore(); } C('#ffcb3d', 0, 0, 9); x.restore();
  /* herramientas */ P(oc, [64, 380], [146, 340], [152, 356], [72, 398]); C(az, 92, 470, 34); C(cr, 92, 470, 13); for (let k = 0; k < 8; k++) { x.save(); x.translate(92, 470); x.rotate(k * Math.PI / 4); x.fillStyle = az; x.fillRect(-8, -44, 16, 14); x.restore(); } P(ve, [362, 560], [350, 470], [392, 420], [428, 480], [412, 560]); x.strokeStyle = cr; x.lineWidth = 5; x.beginPath(); x.moveTo(388, 556); x.lineTo(390, 446); x.moveTo(389, 500); x.lineTo(368, 480); x.moveTo(389, 520); x.lineTo(410, 498); x.stroke();
  x.fillStyle = cr; x.font = '400 36px "Caveat Brush", Barlow, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ZANON ES DEL PUEBLO', 240, 618); return c.toDataURL();
}
/* camino al azar que pasa una vez por cada casa: así siempre hay solución */
function caminoPorBarrio(N, largo) { for (;;) { const p = [Math.random() * N * N | 0], v = new Set(p); for (let t = 0; t < 400 && p.length < largo; t++) { const a = p[p.length - 1], l = vecinas(a, N).filter(b => !v.has(b)); if (!l.length) break; const g = b => vecinas(b, N).filter(q => !v.has(q)).length, m = Math.min(...l.map(g)), q = l.filter(b => g(b) <= m + (Math.random() < .25 ? 1 : 0)), b = q[Math.random() * q.length | 0]; p.push(b); v.add(b); } if (p.length === largo) return p; } }
const vecinas = (a, N) => { const x = a % N, y = a / N | 0; return [x && a - 1, x < N - 1 && a + 1, y && a - N, y < N - 1 && a + N].filter(b => b !== false && b !== 0 || (b === 0 && (a === 1 || a === N))); };
/* juegos que viven en su propio archivo: se traen solos la primera vez, sin agregar nada en index.html */
const traer = (archivo, nombre) => window[nombre] ? Promise.resolve(window[nombre]) : new Promise((ok, mal) => { const s = document.createElement('script'); s.src = archivo; s.onload = () => window[nombre] ? ok(window[nombre]) : mal(); s.onerror = mal; document.head.append(s); });
const JUEGOS = {
  /* Paraná 2010: está en linea-rosa.js */
  linea(j, d, gana) { let f; j.textContent = 'Un momento…'; traer('linea-rosa.js?v=2', 'lineaRosa').then(abrir => { if (j.isConnected) f = abrir(j, d, gana, { S, calmo, ayuda: hay => { $('bAyuda').hidden = !hay; } }); }).catch(() => { j.textContent = 'No se pudo abrir este juego: falta el archivo linea-rosa.js.'; }); return () => f?.(); },
  /* Bariloche 1999: está en otra-postal.js */
  postal: (j, d, gana) => window.otraPostal(j, d, gana, { S, calmo, ayuda: hay => { $('bAyuda').hidden = !hay; } }),
  mosaico(j, d, gana) {
    const img = mural3x4(), n = 12; let sel = null, listo = false; const q = mezclar([...Array(n).keys()]), piezas = [...Array(n).keys()].map(i => ({ i, g: 1 + (Math.random() * 3 | 0) })), lugar = [...piezas]; q.slice(0, 7).forEach((a, k, l) => { lugar[a] = piezas[l[(k + 1) % 7]]; });
    j.innerHTML = '<div id="mosaico"></div>'; const m = j.firstChild, bien = k => lugar[k].i === k && lugar[k].g % 4 === 0;
    const bs = lugar.map((_, k) => { const b = document.createElement('button'), s = document.createElement('span'); s.style.backgroundImage = `url(${img})`; b.append(s); b.onclick = () => tocar(k); m.append(b); return b; });
    const ver = () => { bs.forEach((b, k) => { const p = lugar[k], s = b.firstChild; s.style.backgroundPosition = `${p.i % 3 * 50}% ${(p.i / 3 | 0) * 100 / 3}%`; s.style.transform = `rotate(${p.g * 90}deg)`; b.className = bien(k) ? 'bien' : sel === k ? 'on' : ''; b.disabled = bien(k); b.setAttribute('aria-label', `Cerámica ${k + 1}${bien(k) ? ', en su lugar' : ''}`); }); if (!listo && lugar.every((_, k) => bien(k))) { listo = true; m.classList.add('entero'); gana(); } };
    const paso = f => { const a = lugar.filter((_, k) => bien(k)).length; f(); const b = lugar.filter((_, k) => bien(k)).length; b > a ? S.sube() : S.nota(300, .07, .1); if (sel != null && bien(sel)) sel = null; ver(); };
    const tocar = k => { if (listo || bien(k)) return; if (sel === k) paso(() => { lugar[k].g++; }); else if (sel == null) { sel = k; S.nota(440, .07, .1); ver(); } else paso(() => { [lugar[k], lugar[sel]] = [lugar[sel], lugar[k]]; sel = k; }); }; ver();
    return () => { const k = lugar.findIndex((_, k) => !bien(k)); if (k < 0) return; const o = lugar.findIndex(p => p.i === k); paso(() => { [lugar[k], lugar[o]] = [lugar[o], lugar[k]]; lugar[k].g = 0; sel = null; }); };
  },
  barrios(j, d, gana) {
    let ronda = 0, N, sol, van, bs, arr = false; j.innerHTML = '<p id="aviso2" role="status"></p><div id="barrio"></div><button id="borrar">Empezar de nuevo</button>'; const av = $('aviso2'), g = $('barrio');
    const armar = () => { N = ronda ? 5 : 4; sol = caminoPorBarrio(N, ronda ? 21 : 14); van = [sol[0]]; g.style.setProperty('--n', N); g.innerHTML = `<svg viewBox="0 0 ${N * 10} ${N * 10}" aria-hidden="true"><polyline/><polyline class="b"/></svg>`; const c = new Set(sol), arb = ['🌲', '🌲', '🌳', '⛲']; bs = [...Array(N * N).keys()].map(i => { const b = document.createElement('button'); b.dataset.i = i; if (!c.has(i)) { b.className = 'no'; b.disabled = true; b.textContent = arb[i % 4]; b.setAttribute('aria-hidden', 'true'); } else b.setAttribute('aria-label', `Casa, fila ${(i / N | 0) + 1}, columna ${i % N + 1}`); g.append(b); return b; }); ver(); };
    const ver = () => { const c = new Set(sol); bs.forEach((b, i) => { if (!c.has(i)) return; const k = van.indexOf(i); b.className = k < 0 ? '' : k === van.length - 1 ? 'ya fin' : 'ya'; b.textContent = i === sol[0] ? '🚩' : k < 0 ? '🏠' : '🏡'; }); const p = van.map(i => `${i % N * 10 + 5},${(i / N | 0) * 10 + 5}`).join(' '); g.querySelectorAll('polyline').forEach(l => l.setAttribute('points', p)); av.textContent = `Barrio ${ronda + 1} de 2 · ${van.length} de ${sol.length} casas`; $('borrar').hidden = van.length < 2; };
    const ir1 = i => { const k = van.indexOf(i), u = van[van.length - 1]; if (k >= 0) { if (k < van.length - 1) { van = van.slice(0, k + 1); ver(); } return; } if (!vecinas(u, N).includes(i) || !sol.includes(i)) return; van.push(i); S.nota(392 + van.length * 14, .09, .12); ver(); if (van.length === sol.length) { S.sube(); if (ronda++) { g.classList.add('entero'); $('borrar').hidden = true; av.textContent = '¡La marcha pasó por todos los barrios!'; gana(); bs.forEach(b => { b.disabled = true; }); } else { av.textContent = '¡Pasó por todas! Ahora, un barrio más grande.'; setTimeout(() => g.isConnected && armar(), 1100); } } else if (!vecinas(i, N).some(b => sol.includes(b) && !van.includes(b))) av.textContent = 'Por acá no hay salida. Tocá una casa anterior para volver.'; };
    const cual = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('#barrio button'); return b && !b.disabled ? +b.dataset.i : null; };
    g.addEventListener('pointerdown', e => { const i = cual(e); if (i == null) return; e.preventDefault(); arr = true; g.setPointerCapture(e.pointerId); ir1(i); }); g.addEventListener('pointermove', e => { if (!arr) return; const i = cual(e); if (i != null && i !== van[van.length - 1]) ir1(i); }); for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => { arr = false; }); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest('button'); if (b) { e.preventDefault(); ir1(+b.dataset.i); } } });
    $('borrar').onclick = () => { van = [sol[0]]; ver(); }; armar();
    return () => { let k = 0; while (k < van.length && van[k] === sol[k]) k++; if (k < van.length) { van = van.slice(0, k); ver(); } if (sol[k] != null) ir1(sol[k]); };
  },
  grupos(j, d, gana) {
    const G = d.grupos, de = w => G.findIndex(g => g.p.includes(w)); let q = mezclar(G.flatMap(g => g.p)), sel = [], err = 4; const hechos = [], prob = new Set();
    j.innerHTML = '<div id="gres"></div><div id="gtab"></div><p id="aviso2" role="status"></p><p id="gerr"></p><div id="gbot"><button id="gPro" class="pri">Probar</button><button id="gMez">Mezclar</button><button id="gLim">Desmarcar</button></div>'; const av = $('aviso2');
    const ver = () => {
      $('gres').innerHTML = hechos.map(i => `<div class="g${i}"><b>${G[i].t}</b><strong>${G[i].p.join(', ')}</strong>${G[i].d}</div>`).join(''); const f = document.activeElement?.dataset?.w; $('gtab').innerHTML = '';
      for (const w of q) { const b = document.createElement('button'); b.textContent = b.dataset.w = w; b.setAttribute('aria-pressed', sel.includes(w)); b.onclick = () => { if (sel.includes(w)) sel = sel.filter(x => x !== w); else if (sel.length < 4) { sel.push(w); S.nota(392 + sel.length * 40, .1, .1); } else { av.textContent = 'Ya marcaste cuatro. Probá, o desmarcá alguna.'; return; } av.textContent = ''; ver(); }; $('gtab').append(b); if (w === f) b.focus({ preventScroll: true }); }
      $('gerr').textContent = `Intentos: ${'●'.repeat(err)}${'○'.repeat(4 - err)}`; $('gerr').hidden = $('gbot').hidden = !q.length;
    };
    const abrir = i => { hechos.push(i); q = q.filter(w => de(w) !== i); sel = []; ver(); if (!q.length) { av.textContent = ''; gana(); } else S.sube(); };
    const probar = () => {
      if (sel.length < 4) { av.textContent = 'Marcá cuatro palabras primero.'; return; } const k = [...sel].sort().join(); if (prob.has(k)) { av.textContent = 'Ese grupo ya lo probaste.'; return; } prob.add(k);
      const n = [0, 0, 0, 0]; sel.forEach(w => n[de(w)]++); const m = Math.max(...n); if (m === 4) { av.textContent = '¡Eso es un grupo!'; return abrir(n.indexOf(4)); }
      S.mal(); $('gtab').classList.remove('mal'); void $('gtab').offsetWidth; $('gtab').classList.add('mal');
      if (--err) { av.textContent = m === 3 ? '¡Casi! Te falla una sola.' : 'Esas cuatro no van juntas.'; ver(); } else { err = 4; av.textContent = 'Se acabaron los intentos. Unx compañerx te muestra un grupo y seguís.'; abrir(de(q[0])); }
    };
    $('gPro').onclick = probar; $('gMez').onclick = () => { q = mezclar(q); ver(); }; $('gLim').onclick = () => { sel = []; av.textContent = ''; ver(); }; ver();
    /* ayuda: marca dos que van juntas; después suma de a una */
    return () => { const i = de(sel.length && sel.every(w => de(w) === de(sel[0])) ? sel[0] : q[0]), bien = sel.filter(w => de(w) === i), n = bien.length < 2 ? 2 : bien.length + 1; sel = [...bien, ...G[i].p.filter(w => !bien.includes(w))].slice(0, n); av.textContent = n < 4 ? 'Estas van juntas. ¿Cuáles faltan?' : 'Ahí tenés el grupo completo: tocá Probar.'; ver(); };
  },
  /* letras y orden comparten el mismo juego: fichas mezcladas que van a una línea */
  armar(j, piezas, gana, cosa) {
    const orden = (() => { let m; do m = mezclar(piezas.map((t, i) => ({ t, i }))); while (piezas.length > 2 && m.every((p, i) => p.t === piezas[i])); return m; })(), lugar = piezas.map(() => null); let espera = false, fijas = new Set();
    j.innerHTML = '<div class="linea"></div><p id="aviso2" role="status"></p><div class="fichas"></div><button id="borrar">Borrar todo</button>'; const li = j.firstChild, fi = j.children[2], av = $('aviso2'), bo = $('borrar');
    const pintar = () => {
      li.innerHTML = ''; lugar.forEach((k, q) => { if (k == null) return li.append(document.createElement('i')); const b = document.createElement('button'); b.textContent = orden[k].t; b.className = fijas.has(q) ? 'bien' : espera ? 'error' : ''; b.disabled = espera || fijas.has(q); b.setAttribute('aria-label', `Quitar ${orden[k].t}`); b.onclick = () => { lugar[q] = null; av.textContent = ''; pintar(); }; li.append(b); });
      [...fi.children].forEach((b, k) => { b.disabled = espera || lugar.includes(k); }); bo.hidden = espera || !lugar.some((k, q) => k != null && !fijas.has(q));
    };
    const revisar = () => {
      if (lugar.includes(null)) return;
      if (lugar.every((k, q) => orden[k].t === piezas[q])) { fijas = new Set(lugar.keys()); pintar(); fi.hidden = bo.hidden = av.hidden = true; return gana(); }
      S.mal(); lugar.forEach((k, q) => { if (orden[k].t === piezas[q]) fijas.add(q); }); espera = true; pintar(); li.classList.remove('mal'); void li.offsetWidth; li.classList.add('mal');
      av.textContent = fijas.size ? `Todavía no es. Las ${cosa} en verde ya están en su lugar.` : 'Todavía no es. Probá con otro orden.';
      setTimeout(() => { if (!li.isConnected) return; espera = false; lugar.forEach((k, q) => { if (!fijas.has(q)) lugar[q] = null; }); pintar(); }, 1500);
    };
    const poner1 = (k, q = lugar.indexOf(null)) => { if (espera || q < 0) return; lugar[q] = k; av.textContent = ''; S.nota(392 + lugar.filter(x => x != null).length * 28, .1, .1); pintar(); revisar(); };
    orden.forEach((p, k) => { const b = document.createElement('button'); b.textContent = p.t; b.onclick = () => poner1(k); fi.append(b); }); bo.onclick = () => { lugar.forEach((k, q) => { if (!fijas.has(q)) lugar[q] = null; }); av.textContent = ''; pintar(); }; pintar();
    /* ayuda: coloca y deja fija la próxima que falta */
    return () => { if (espera) return; const q = piezas.findIndex((_, i) => !fijas.has(i)); if (q < 0) return; let k = orden.findIndex((p, i) => p.t === piezas[q] && lugar[q] === i); if (k < 0) k = orden.findIndex((p, i) => p.t === piezas[q] && ![...fijas].some(f => lugar[f] === i)); const o = lugar.indexOf(k); if (o >= 0) lugar[o] = null; lugar[q] = k; fijas.add(q); S.sube(); av.textContent = ''; pintar(); revisar(); };
  },
  letras: (j, d, g) => JUEGOS.armar(j, [...d.palabra], g, 'letras'),
  orden: (j, d, g) => JUEGOS.armar(j, d.frase.split(' '), g, 'palabras'),
  falta(j, d, gana) {
    const [a, b] = d.frase.split('___'); j.innerHTML = '<p class="frase"></p><div class="fichas"></div>'; const p = j.firstChild, u = document.createElement('u'); u.textContent = '?'; p.append(a, u, b);
    const bs = mezclar(d.opciones).map(o => { const x = document.createElement('button'); x.textContent = o; x.onclick = () => { if (o === d.opciones[0]) { u.textContent = o; x.className = 'si'; bs.forEach(y => { y.disabled = true; }); gana(); } else { S.mal(); x.disabled = true; x.className = 'no'; } }; j.lastChild.append(x); return x; });
    return () => { const x = bs.find(y => !y.disabled && y.textContent !== d.opciones[0]); if (x) { x.disabled = true; x.className = 'no'; } };
  },
  tema(j, d, gana) {
    j.innerHTML = '<p class="frase"></p><div class="fichas"></div>'; j.firstChild.textContent = d.tema; let n = 0;
    const tocar = x => { x.disabled = true; if (d.si.includes(x.textContent)) { x.className = 'si'; S.sube(); if (++n === d.si.length) { bs.forEach(y => { y.disabled = true; }); gana(); } } else { x.className = 'no'; S.mal(); } };
    const bs = mezclar([...d.si, ...d.no]).map(t => { const x = document.createElement('button'); x.textContent = t; x.onclick = () => tocar(x); j.lastChild.append(x); return x; });
    return () => { const x = bs.find(y => !y.disabled && d.si.includes(y.textContent)); if (x) tocar(x); };
  },
  pintar(j, d, gana) {
    const f = sinTilde(d.frase), faltan = new Set(f.replace(/[^A-ZÑ]/g, '')); let gotas = 7;
    j.innerHTML = `<div id="tela" aria-label="Frase por descubrir">${f.split(' ').map(w => `<span>${[...w].map(l => `<i data-l="${l}"></i>`).join('')}</span>`).join('')}</div><p id="gotas" aria-live="polite"></p><div id="teclas">${[...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'].map(l => `<button>${l}</button>`).join('')}</div>`;
    const ts = [...$('teclas').children], ver = () => { $('gotas').textContent = `Pintura: ${'●'.repeat(gotas)}${'○'.repeat(7 - gotas)}`; };
    const tocar = (b, regalo) => { const l = b.textContent; b.disabled = true; if (faltan.delete(l)) { b.className = 'si'; $('tela').querySelectorAll(`[data-l="${l}"]`).forEach(i => { i.textContent = l; i.className = 'p'; }); S.sube(); if (!faltan.size) { ts.forEach(t => { t.disabled = true; }); $('teclas').hidden = $('gotas').hidden = true; return gana(); } } else { b.className = 'no'; S.nota(150, .15, .15); if (--gotas === 0) { gotas = 7; ver(); $('gotas').textContent = 'Se acabó la pintura. Unx compañerx trae más y te regala una letra.'; if (!regalo) dar(); return; } } ver(); };
    const dar = () => { const b = ts.find(t => !t.disabled && faltan.has(t.textContent)); if (b) tocar(b, true); };
    ts.forEach(b => { b.onclick = () => tocar(b); }); ver(); return dar;
  },
  unir(j, d, gana) {
    j.innerHTML = '<p class="frase"></p><div id="pares"></div>'; j.firstChild.textContent = d.tema; const g = $('pares'); let sel = null, n = 0;
    const iz = d.pares.map((p, i) => [p[0], i]), de = mezclar(d.pares.map((p, i) => [p[1], i])), bot = ([t, i], lado) => { const b = document.createElement('button'); b.textContent = t; b.dataset.i = i; b.dataset.lado = lado; b.onclick = () => tocar(b); return b; };
    iz.forEach((p, k) => g.append(bot(p, 'a'), bot(de[k], 'b')));
    const unido = i => { g.querySelectorAll(`[data-i="${i}"]`).forEach(b => { b.className = 'c' + i; b.disabled = true; }); S.sube(); if (++n === d.pares.length) gana(); };
    const tocar = b => { if (!sel || sel.dataset.lado === b.dataset.lado) { if (sel) sel.className = ''; sel = b; b.className = 'on'; return; } const a = sel; sel = null; a.className = ''; if (a.dataset.i === b.dataset.i) unido(+b.dataset.i); else { S.mal(); g.classList.remove('mal'); void g.offsetWidth; g.classList.add('mal'); } };
    return () => { const b = [...g.children].find(x => !x.disabled); if (sel) { sel.className = ''; sel = null; } if (b) unido(+b.dataset.i); };
  },
  sopa(j, d, gana) {
    const N = 9, ps = d.palabras.map(sinTilde); let G, sit;
    for (let ok = false; !ok;) { G = Array(N * N).fill(''); sit = []; ok = [...ps].sort((a, b) => b.length - a.length).every(w => { for (let t = 0; t < 200; t++) { const [dx, dy] = [[1, 0], [0, 1], [1, 1]][Math.random() * 3 | 0], x = Math.random() * (N - dx * (w.length - 1)) | 0, y = Math.random() * (N - dy * (w.length - 1)) | 0, c = [...w].map((_, i) => (y + dy * i) * N + x + dx * i); if (c.every((k, i) => !G[k] || G[k] === w[i])) { c.forEach((k, i) => { G[k] = w[i]; }); sit.push([w, c]); return true; } } return false; }); }
    const ABC = 'AAEEIOORSLNTCDMPUBGV'; G = G.map(l => l || ABC[Math.random() * ABC.length | 0]);
    j.innerHTML = `<div id="sopa">${G.map((l, i) => `<button data-i="${i}">${l}</button>`).join('')}</div><div id="busco">${ps.map(w => `<span>${w}</span>`).join('')}</div>`; const s = j.firstChild, bs = [...s.children], halladas = new Set(); let ini = null, arr = false;
    const tramo = (a, b) => { const ax = a % N, ay = a / N | 0, dx = b % N - ax, dy = (b / N | 0) - ay, n = Math.max(Math.abs(dx), Math.abs(dy)); if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return [a]; return Array.from({ length: n + 1 }, (_, i) => (ay + Math.sign(dy) * i) * N + ax + Math.sign(dx) * i); };
    const marcar = c => bs.forEach((b, i) => b.classList.toggle('on', c.includes(i)));
    const hallar = w => { const [, c] = sit.find(x => x[0] === w); halladas.add(w); c.forEach(k => bs[k].classList.add('ok')); [...$('busco').children].forEach(e => { if (e.textContent === w) e.innerHTML = `<s>${w}</s>`; }); S.sube(); if (halladas.size === ps.length) gana(); };
    const probar = c => { const t = c.map(k => G[k]).join(''), v = [...t].reverse().join(''), w = ps.find(p => !halladas.has(p) && (p === t || p === v)); marcar([]); if (w) hallar(w); return !!w; };
    const cual = e => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('#sopa button'); return b ? +b.dataset.i : null; };
    s.addEventListener('pointerdown', e => { const i = cual(e); if (i == null) return; e.preventDefault(); s.setPointerCapture(e.pointerId); if (ini != null && ini !== i) { probar(tramo(ini, i)); ini = null; return; } ini = i; arr = true; marcar([i]); });
    s.addEventListener('pointermove', e => { if (!arr || ini == null) return; const i = cual(e); if (i != null) marcar(tramo(ini, i)); });
    s.addEventListener('pointerup', e => { if (!arr) return; arr = false; const i = cual(e); if (i != null && i !== ini) { probar(tramo(ini, i)); ini = null; } });
    s.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const b = e.target.closest('button'); if (!b) return; e.preventDefault(); const i = +b.dataset.i; if (ini == null) { ini = i; marcar([i]); } else { probar(tramo(ini, i)); ini = null; } });
    return () => { const w = ps.find(p => !halladas.has(p)); if (w) hallar(w); };
  },
};
function parada(n) {
  const d = PALABRAS[n.anio]; S.ini(); nivel = n; elegir(n); if (deComision(n.anio)) return window.comision.abrir(d.tipo, n);
  panel(`${['postal', 'linea'].includes(d.tipo) ? '' : postalDe(n) + pieDePostal(n)}<p class="eta">${numAv(n)} · ${cualEs(n)[0]}</p><h2>${n.sede} ${n.anio}</h2><p>${CONSIGNA[d.tipo]}${d.pista ? ` <b>Pista: ${d.pista}</b>` : ''}</p><div id="juego"></div><div id="premio" hidden><p class="obj">¡Bien ahí!</p><p>${d.dato}</p><p class="fte">${d.mas ? 'Fuentes' : 'Fuente'}: <a href="${encodeURI(d.fuente[1])}" target="_blank" rel="noopener">${d.fuente[0]}</a>${(d.mas || []).map(([t, u]) => `, <a href="${encodeURI(u)}" target="_blank" rel="noopener">${t}</a>`).join('')}.${d.falta ? ' Todavía estamos juntando la historia de este Encuentro.' : ''}</p>${premioDe(n)}${loQueSigue(n)}</div><div class="botones"><button class="pri" id="bSig" hidden>Siguiente parada</button><button id="bAyuda">Una ayuda</button><button id="bX">Menú</button></div>`, '', `palabra ${epocaDe(n.anio).k}`);
  $('caja').scrollTop = 0; $('bX').onclick = () => { cerrar(); verInsignias(); elegir(n); alaVista(); };
  const ayuda = JUEGOS[d.tipo]($('juego'), d, () => {
    (guardado.palabras ||= {})[n.anio] = 1; guardar(); S.gana(); pintarHechas(); $('premio').hidden = false; $('bAyuda').hidden = true; $('premio').querySelector('.obj').textContent = d.tipo === 'linea' ? '¡Bien ahí! Acompañar también es luchar.' : conManos(n.anio) ? '¡Bien ahí! Quedó hermoso.' : `¡Bien ahí! Ya resolviste ${hechas()} de ${totalPal()} juegos de palabras.`;
    const sig = sigue(n); if (sig) { $('bSig').hidden = false; $('bSig').textContent = `Seguir a ${sig.anio}`; $('bSig').onclick = () => seguir(sig); $('bSig').focus({ preventScroll: true }); } if (hechas() === totalPal() && !conManos(n.anio)) $('premio').querySelector('.obj').textContent = '¡Resolviste todas las paradas!';
    $('premio').scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' });
  }); $('bAyuda').onclick = ayuda;
}
const pintarHechas = () => { [...$('linea').children].forEach((b, i) => b.classList.toggle('he', !!(PALABRAS[NIVELES[i].anio] && guardado.palabras?.[NIVELES[i].anio]))); if (nivel) window.mapa?.elegida?.(nivel); };
function finHitos() {
  S.gana(); panel(`<h2>Y sigue</h2><p>Recorriste los hitos de cuarenta años de historia. El próximo Encuentro es en Buenos Aires, donde empezó todo.</p><div class="botones"><button class="pri" id="bX">Volver al menú</button><button id="bOp">Dar mi opinión</button></div>`, 'bX'); $('bX').onclick = menu; $('bOp').onclick = () => opinion(menu);
}
const dibujoDe = k => { const p = PUEBLOS[k], c = document.createElement('canvas'), h = 100; c.height = h; c.width = p.cuadrada ? 100 : 160; p.dibujo(c.getContext('2d'), c.width, h); return c.toDataURL(); };
function ficha(delJuego, n = nivel, boton) {
  const f = n.ficha; panel(`<h2>${n.anio}: ${f.titulo}</h2>${f.texto.map(t => `<p>${t}</p>`).join('')}${n.ciudad?.origen ? `<h3>Los afiches</h3><p>${n.ciudad.origen[0]}${+n.anio < 2018 ? ' Algunas banderas de la diversidad y de los pueblos son posteriores a ' + n.anio + ': las sumamos para que se vea a quienes siempre estuvieron.' : ''}</p><ul>${n.ciudad.consignas.map(c => `<li>${c.replaceAll('|', ' ')}</li>`).join('')}</ul>` : ''}${n.pueblos ? `<h3>Banderas de los pueblos preexistentes</h3><p>Los pueblos estaban antes que los Estados. En este año vas a ver estas banderas:</p><ul>${n.pueblos.map(k => `<li class="pueblo"><img src="${dibujoDe(k)}" alt=""><span><b>${PUEBLOS[k].nombre}.</b> ${PUEBLOS[k].texto}</span></li>`).join('')}</ul>` : ''}<p class="fte">Fuentes: ${[...f.fuentes, ...(n.pueblos || []).map(k => PUEBLOS[k].fuente), ...(n.ciudad?.origen?.[1] || []).filter(([, u]) => !f.fuentes.some(x => x[1] === u))].map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(', ')}.${n.ruta ? ' Los personajes y el recorrido del juego son ficción.' : ''}</p><div class="botones">${delJuego ? `<button class="pri" id="bSig">${sigue(n) ? `Seguir a ${sigue(n).anio}` : 'Volver al principio: 1986'}</button>` : ''}<button class="${delJuego ? '' : 'pri'}" id="bX">${boton || (delJuego ? 'Volver al menú' : 'Cerrar')}</button></div>`, delJuego ? 'bSig' : 'bX'); $('bX').onclick = delJuego ? menu : cerrar; if (delJuego) $('bSig').onclick = () => seguir(sigue(n) || NIVELES[0]);
}
function pausar() { if (J?.pausa) return J.pausa(); if (!J || J.demo || !$('panel').hidden) return; panel('<h2>Pausa</h2>' + (nivel === HISTORIA ? '<p>El micro te espera.</p>' : `<p class="obj">${objetivo(nivel, etapa)}</p>`) + '<div class="botones"><button class="pri" id="bSeguir">Seguir</button><button id="bRe">Reiniciar etapa</button><button id="bOp">Dar mi opinión</button><button id="bSo"></button><button id="bSalir">Salir al menú</button></div>', 'bSeguir'); $('bSeguir').onclick = cerrar; $('bRe').onclick = () => ir(etapa); $('bOp').onclick = () => opinion(() => { cerrar(); pausar(); }); $('bSalir').onclick = menu; const s = $('bSo'), t = () => { s.textContent = guardado.sonido ? 'Sonido: sí' : 'Sonido: no'; }; t(); s.onclick = () => { sonido(); t(); }; }
/* ---------- Opinión: arma un mensaje que cada persona manda por donde quiera ---------- */
let op = {}, cuadros = 0, tiempo = 0;
const PREGUNTAS = [['dif', '¿Cómo estuvo la dificultad?', ['Muy fácil', 'Justa', 'Muy difícil']], ['gusto', '¿Qué parte te gustó más?', ['La ruta', 'La ciudad', 'La marcha', 'La ficha']], ['trabo', '¿Se trabó o se vio mal?', ['Anduvo bien', 'Un poco', 'Mucho']]];
function mensaje() {
  const u = navigator.userAgent, eq = /iPhone|iPad/.test(u) ? 'iPhone o iPad' : /Android/.test(u) ? 'Android' : tactil ? 'tablet o celular' : 'compu', e = Object.entries(guardado.estrellas).map(([a, n]) => `${a}: ${n} de 3`).join(', ');
  return ['Mi opinión de Recorrido de la Historia de los Encuentros', ...PREGUNTAS.filter(([k]) => op[k]).map(([k, p]) => `${p} ${op[k]}`), ...(op.texto?.trim() ? [`Comentario: ${op.texto.trim()}`] : []), `Datos: ${eq}, pantalla ${innerWidth}x${innerHeight}${cuadros > 60 ? `, ${Math.round(cuadros / tiempo)} cuadros por segundo` : ''}, estrellas: ${e || 'todavía ninguna'}${etapa ? `, estaba en ${nivel.anio}, etapa ${etapa}` : ''}`].join('\n');
}
function opinion(volver) {
  panel(`<h2>¿Qué te pareció?</h2>${PREGUNTAS.map(([k, p, o]) => `<fieldset><legend>${p}</legend><div class="op">${o.map((t, i) => `<label><input type="radio" id="op-${k}-${i}" name="${k}" value="${t}"${op[k] === t ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`).join('')}<label class="t" for="opTexto">¿Qué cambiarías?</label><textarea id="opTexto" maxlength="900"></textarea><p class="fte" id="opNota">Se arma un mensaje para que lo mandes vos. Incluye el tipo de equipo, el tamaño de pantalla, la fluidez y tus estrellas.</p><div class="botones"><a class="pri" id="opWa" target="_blank" rel="noopener">Mandar por WhatsApp</a><button id="opCopiar">Copiar mensaje</button><button id="bX">Volver</button></div>`);
  const t = $('opTexto'), wa = () => { $('opWa').href = 'https://wa.me/?text=' + encodeURIComponent(mensaje()); }; t.value = op.texto || ''; wa(); $('caja').scrollTop = 0;
  t.oninput = () => { op.texto = t.value; wa(); }; document.querySelectorAll('.op input').forEach(i => { i.onchange = () => { op[i.name] = i.value; wa(); }; });
  $('opCopiar').onclick = async () => { try { await navigator.clipboard.writeText(mensaje()); $('opCopiar').textContent = 'Copiado'; } catch { t.value = mensaje(); t.focus(); t.select(); $('opNota').textContent = 'No se pudo copiar solo. El mensaje quedó seleccionado arriba: copialo a mano.'; } }; $('bX').onclick = volver;
}
function sonido() { guardado.sonido = !guardado.sonido; guardar(); if (S.g) S.g.gain.value = guardado.sonido ? .5 : 0; pintarSon(); }
const pintarSon = () => { $('bSonido').textContent = guardado.sonido ? 'Sonido: sí' : 'Sonido: no'; $('bSonido').setAttribute('aria-pressed', guardado.sonido); };
/* ---------- La historia de Alma: un capítulo antes de algunas aventuras ---------- */
/* un capítulo aparece una sola vez, salvo que la historia haya cambiado desde entonces */
const faltaLeer = a => { if (guardado.historia !== ALMA.version) { guardado.releer = { ...guardado.alma }; guardado.historia = ALMA.version; guardar(); } return !!ALMA.capitulos[a] && (!guardado.alma?.[a] || !!guardado.releer?.[a]); };
function capitulo(a, despues, boton = 'Seguir') {
  const c = ALMA.capitulos[a], q = c.q.map(quienEs), al = q.find(p => p.k === 'alma'); (guardado.alma ||= {})[a] = 1; delete guardado.releer?.[a]; guardar();
  panel(`<p class="eta">${ALMA.nombre}, ${al.edad} años · ${a}</p><figure class="foto${c.elige ? ' chica' : ''}">${retrato(c.q)}<figcaption>${q.map(p => p.n).join(q.length > 2 ? ', ' : ' y ').replace(/, ([^,]*)$/, ' y $1')}, ${a}</figcaption></figure><h2>${c.t}</h2>${c.x.map(t => `<p>${t}</p>`).join('')}${c.despues && guardado.eligio?.[c.despues[0]] != null ? `<p class="eco">${c.despues[1 + guardado.eligio[c.despues[0]]]}</p>` : ''}${c.elige ? `<div id="elige1"><p class="dicho">${c.elige.p}</p>${c.elige.o.map(([t], i) => `<button data-i="${i}">${t}</button>`).join('')}</div><div id="eligio" role="status"></div>` : `<p class="dicho">«${c.f}»</p>`}<div class="botones"><button class="pri" id="bCap">${boton}</button></div>`, c.elige ? '' : 'bCap', 'alma'); $('caja').scrollTop = 0; $('bCap').onclick = despues;
  if (c.elige) { const ver = (i, baja) => { $('elige1').querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('eligio').innerHTML = `<p>${c.elige.o[i][1]}</p><p class="dicho">«${c.elige.o[i][2]}»</p>`; $('bCap').hidden = false; if (baja) $('eligio').scrollIntoView({ block: 'end', behavior: calmo ? 'auto' : 'smooth' }); }, ya = guardado.eligio?.[a]; $('bCap').hidden = ya == null; if (ya != null) ver(ya); $('elige1').onclick = e => { const b = e.target.closest('button'); if (!b) return; (guardado.eligio ||= {})[a] = +b.dataset.i; guardar(); S.sube(); ver(+b.dataset.i, 1); }; }
}
/* ---------- Mi viaje: recuerdos, historia de Alma y postal ---------- */
function miViaje() {
  const m = misRecuerdos(), ks = Object.keys(RECUERDOS), cs = Object.keys(ALMA.capitulos).filter(a => guardado.alma?.[a]), est = misEstrellas(), max = maxEstrellas(), oro = est >= max;
  panel(`<h2>Mis insignias</h2><p><b>Tenés ${m.length} de ${ks.length} insignias y ${est} de ${max} estrellas.</b> Cada aventura que terminás te da una insignia y queda pegada en tu bondi. Tocá cualquiera para ver su historia.</p><div class="avan" aria-hidden="true"><i style="width:${m.length / ks.length * 100}%"></i></div>${oro ? `<div class="dorada-box"><img src="${fotoDorada(200)}" alt="Insignia dorada"><div><b>¡Insignia dorada!</b><span>¡Lo lograste! Conseguiste las ${max} estrellas en los 7 viajes y los 5 juegos de la comisión.</span></div></div>` : `<div class="dorada-box falta"><i>★</i><div><b>Insignia dorada (${est} de ${max})</b><span>Te ${max - est === 1 ? 'falta 1 estrella' : `faltan ${max - est} estrellas`} para ganarla: sumá 3 en los 7 viajes y los 5 juegos de la comisión.</span></div></div>`}<div id="recuerdos">${ks.map(a => { const e = guardado.estrellas[+a] || 0, conE = conEstrellas(NIVELES.find(n => n.anio === +a)); return m.includes(+a) ? `<button data-a="${a}"><img src="${fotoRecuerdo(+a)}" alt=""><b>${a}</b>${RECUERDOS[a][0]}${conE ? `<br><small>${'★'.repeat(e)}${'☆'.repeat(3 - e)}</small>` : ''}</button>` : `<button data-a="${a}" class="falta" aria-label="${a}, todavía no la ganaste"><i>?</i><b>${a}</b></button>`; }).join('')}</div><h3>${ALMA.titulo}</h3><p>${cs.length ? `La vas encontrando a lo largo de los años. ${cs.length} de ${Object.keys(ALMA.capitulos).length} capítulos.` : `Todavía no las conocés. ${ALMA.nombre} y su mamá suben al micro en 1986.`}</p><div id="caps">${cs.map(a => `<button data-a="${a}">${retrato([ALMA.capitulos[a].q.find(s => s.startsWith('alma'))], 1)}<b>${a}</b>${ALMA.capitulos[a].t}</button>`).join('')}</div><div class="botones"><button class="pri" id="bPos">Hacer mi postal</button><button id="bCero" class="peligro">Empezar de cero</button><button id="bX">Cerrar</button></div>`, 'bPos', 'alma');
  $('caja').scrollTop = 0; $('bX').onclick = cerrar; $('bPos').onclick = () => postal(miViaje); $('bCero').onclick = confirmarCero; $('recuerdos').onclick = e => { const b = e.target.closest('button'); if (b) insignia(+b.dataset.a); }; $('caps').onclick = e => { const b = e.target.closest('button'); if (b) capitulo(b.dataset.a, miViaje, 'Volver'); };
}
/* confirmar antes de borrar todo el avance y ofrecer guardar la postal */
function confirmarCero() {
  const m = misRecuerdos(), est = misEstrellas(), hay = m.length || est || Object.keys(guardado.alma || {}).length || Object.keys(guardado.palabras || {}).length;
  panel(`<h2>¿Empezar de cero?</h2><p>${hay ? `Se van a borrar tus <b>${m.length} insignias</b>, tus <b>${est} estrellas</b>, los juegos resueltos y los capítulos de ${ALMA.nombre} guardados en este navegador. No se puede deshacer.` : 'Todavía no tenés avance guardado, pero igual podés reiniciar todo y volver a 1986.'}</p>${hay ? '<p class="obj">¿Querés guardar tu postal antes de borrar? Así te llevás el recuerdo de este viaje.</p>' : ''}<div class="botones">${hay ? '<button class="pri" id="bPosAntes">Guardar mi postal</button>' : ''}<button id="bSiCero" class="${hay ? 'peligro-btn' : 'pri'}">${hay ? 'Sí, borrar todo' : 'Volver a 1986'}</button><button id="bNoCero">Cancelar</button></div>`, hay ? 'bPosAntes' : 'bNoCero', 'alma');
  $('caja').scrollTop = 0;
  if ($('bPosAntes')) $('bPosAntes').onclick = () => postal(confirmarCero);
  $('bNoCero').onclick = miViaje;
  $('bSiCero').onclick = () => {
    const s = guardado.sonido;
    guardado = { estrellas: {}, sonido: s };
    try { localStorage.removeItem('rumbo'); localStorage.removeItem('rumbo-comision'); } catch {}
    guardar(); fotoBondi = null; nivel = NIVELES[0]; res = {}; etapa = '';
    pintarHechas(); menu();
    panel(`<h2>Viaje nuevo</h2><p>Listo, se borró el avance anterior. ¡Buen viaje desde 1986!</p><div class="botones"><button class="pri" id="bOk">Empezar</button></div>`, 'bOk', 'alma');
    $('bOk').onclick = cerrar;
  };
}
/* una insignia de cerca: su historia si la ganaste, o cómo ganarla */
function insignia(a) {
  const n = NIVELES.find(n => n.anio === a), ya = misRecuerdos().includes(a), d = PALABRAS[a], dato = d ? d.dato : n.ficha.texto[0], f = d ? [d.fuente, ...(d.mas || [])] : n.ficha.fuentes, e = guardado.estrellas[a] || 0, faltan = conEstrellas(n) ? 3 - e : 0;
  panel(`<p class="eta">${n.sede} ${a} · ${numAv(n)}</p>${ya ? `<img class="granins" src="${fotoRecuerdo(a, 360)}" alt=""><h2>${RECUERDOS[a][0]}</h2><p>${dato}</p><p class="fte">${f.length > 1 ? 'Fuentes' : 'Fuente'}: ${f.map(([t, u]) => `<a href="${encodeURI(u)}" target="_blank" rel="noopener">${t}</a>`).join(', ')}.</p>${e ? `<p class="dicho">${deComision(a) ? 'Tu mejor resultado' : 'Tu mejor viaje'}: ${'★'.repeat(e)}${'☆'.repeat(3 - e)}${faltan ? ` (${faltan === 1 ? 'falta 1' : `faltan ${faltan}`})` : ' · ¡Completas!'}</p>` : ''}` : `<div class="granins falta">?</div><h2>Todavía no la ganaste</h2><p>Te espera en la aventura <b>«${cualEs(n)[0]}»</b>. ${cualEs(n)[1]}</p>`}<div class="botones"><button class="pri" id="bX">Volver a mis insignias</button><button id="bIr">${ya ? 'Jugarla de nuevo' : 'Jugar esta aventura'}</button></div>`, 'bX', 'alma');
  $('caja').scrollTop = 0; $('bX').onclick = () => { miViaje(); [...$('recuerdos').children].find(b => +b.dataset.a === a)?.scrollIntoView({ block: 'center' }); }; $('bIr').onclick = () => { S.ini(); seguir(n); };
}
/* la postal: una foto del bondi en 3D, con tus recuerdos, tus estrellas y tu nombre */
function sacarFoto(w, h) {
  const i = NIVELES.indexOf(NIVELES.includes(nivel) ? nivel : NIVELES[0]), n = NIVELES.slice(0, i + 1).reverse().find(n => n.ruta) || NIVELES[0], R = new Ruta(n, true); R.paso(.0001); const b = R.bus; b.updateMatrixWorld(true);
  const p = b.localToWorld(new T.Vector3(-12.4, 3.5, -6)), v = b.localToWorld(new T.Vector3(0, 1.95 + R.alto2 / 2, -.1)); cam.clearViewOffset(); render.setPixelRatio(1); render.setSize(w, h, false); cam.aspect = w / h; cam.fov = 40; cam.updateProjectionMatrix(); cam.position.copy(p); cam.lookAt(v); R.luz(b.position); render.render(R.esc, cam);
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage($('lienzo'), 0, 0, w, h); liberar(R.esc); medir(); fijarEpoca(J?.n || nivel); if (J?.demo) J.enc = null; return c;
}
let fotoBondi = null;
function hacerPostal(nombre) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), m = misRecuerdos(), P = '400 60px "Caveat Brush", Barlow, sans-serif', tx = (t, X, Y, f, col, al = 'left') => { let s = f; do { x.font = P.replace('60', s); s *= .96; } while (x.measureText(t).width > W - 130 && s > 20); x.fillStyle = col; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, X, Y); };
  x.fillStyle = '#fbf0d9'; x.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { x.fillStyle = i % 2 ? '#c9a86a22' : '#ffffff55'; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 5, 2); }
  ['#2fa35a', '#f58220', '#7a3fc0'].forEach((k, i) => { x.fillStyle = k; x.fillRect(0, i * 12, W, 12); x.fillRect(0, H - 36 + i * 12, W, 12); });
  tx(nombre ? `El viaje de ${nombre}` : 'Mi viaje', 64, 140, 96, '#5a2494'); tx('por la historia de los Encuentros, 1986 a 2026', 66, 194, 44, '#b3164a');
  x.save(); x.translate(W / 2, 520); x.rotate(-.012); x.shadowColor = '#0006'; x.shadowBlur = 22; x.shadowOffsetY = 9; x.fillStyle = '#fffdf6'; x.fillRect(-492, -292, 984, 584); x.shadowColor = 'transparent'; x.drawImage(fotoBondi ||= sacarFoto(948, 548), -474, -274); x.restore(); x.fillStyle = '#ffd34ecc'; x.save(); x.translate(150, 236); x.rotate(-.12); x.fillRect(-85, -20, 170, 40); x.restore(); x.save(); x.translate(930, 232); x.rotate(.1); x.fillStyle = '#c9a0eacc'; x.fillRect(-85, -20, 170, 40); x.restore();
  const est = misEstrellas(), max = maxEstrellas(), oro = est >= max; [[`${m.length} de 39`, 'aventuras'], [`${est} de ${max}`, 'estrellas'], [String(Object.keys(guardado.alma || {}).filter(a => ALMA.capitulos[a]).length), `encuentros con ${ALMA.nombre}`]].forEach(([a, b], i) => { const X = [200, 510, 845][i]; tx(a, X, 912, 76, '#5a2494', 'center'); tx(b, X, 954, 36, '#4f3a68', 'center'); });
  if (oro) dibujarInsigniaDorada(x, 915, 290, 210, .12);
  const n = Math.max(1, m.length), col = Math.min(n, n > 26 ? 13 : n > 14 ? 10 : 7), t = Math.min(122, 950 / col), fil = Math.ceil(n / col), y0 = 1118 - (fil - 1) * t * .47; m.forEach((a, i) => { const f = i / col | 0, en = f === fil - 1 ? n - f * col : col; dibujarRecuerdo(x, a, W / 2 + (i % col - (en - 1) / 2) * t, y0 + f * t * .94, t * .96, ((i * 53) % 40 - 20) / 130, PUEBLOS); });
  tx(oro ? '¡36 estrellas e insignia dorada! ¿Te subís?' : m.length >= 39 ? '¡Completé el recorrido! ¿Te subís?' : '¿Te subís al bondi?', W / 2, 1262, 50, '#b3164a', 'center'); tx(ALMA.enlace, W / 2, 1298, 27, '#6d5688', 'center'); return c;
}
let bajar; window.claude?.use?.('downloads').then(d => { bajar = d; }).catch(() => {});
function postal(volver = miViaje) {
  fotoBondi = null; verInsignias();
  panel(`<h2>Mi postal</h2><label class="nom" for="nom">¿Qué nombre le ponemos?</label><input id="nom" maxlength="22" autocomplete="off" placeholder="Tu nombre o el de tu grupo"><img id="post" alt="Postal con tu bondi, tus recuerdos y tus estrellas"><p id="posta" class="chico" role="status"></p><div class="botones"><button class="pri" id="bGua">Guardar la imagen</button><button id="bCom" hidden>Compartir</button><button id="bX">Volver</button></div>`, '', 'alma'); $('caja').scrollTop = 0; $('nom').value = guardado.nombre || ''; let blob, t;
  const ver = () => { const c = hacerPostal($('nom').value.trim()); $('post').src = c.toDataURL('image/jpeg', .9); c.toBlob(b => { blob = b; let f; try { f = new File([b], 'mi-viaje.png', { type: 'image/png' }); $('bCom').hidden = !navigator.canShare?.({ files: [f] }); } catch {} $('bCom').onclick = () => navigator.share({ files: [f], title: 'Mi viaje por los Encuentros' }).catch(e => { if (e.name !== 'AbortError') aMano(); }); }, 'image/png'); }, aMano = () => { $('posta').textContent = tactil ? 'Dejá apretada la imagen y elegí guardar o compartir. También podés sacarle una captura.' : 'Hacé clic derecho sobre la imagen y elegí guardarla.'; };
  $('nom').oninput = () => { clearTimeout(t); t = setTimeout(() => { guardado.nombre = $('nom').value.trim(); guardar(); ver(); }, 450); }; $('bX').onclick = typeof volver === 'function' ? volver : miViaje;
  $('bGua').onclick = async () => { if (!blob) return; try { if (bajar) { await bajar.save({ filename: 'mi-viaje-encuentros.png', data: blob }); $('posta').textContent = 'Listo. Ya la podés mandar por WhatsApp.'; return; } if (window.top === window) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mi-viaje-encuentros.png'; a.click(); $('posta').textContent = 'Listo, se guardó en tus descargas.'; return; } } catch {} aMano(); }; aMano(); ver();
}
function jugar() { recordar(nivel); fijarEpoca(nivel); if (faltaLeer(nivel.anio)) { S.ini(); return capitulo(nivel.anio, jugar); } if (!nivel.ruta) return parada(nivel); S.ini(); res = {}; mision(); }
/* ---------- El recorrido va año por año: siempre se pasa al siguiente de la línea ---------- */
const recordar = n => { if (NIVELES.includes(n)) { guardado.anio = n.anio; guardar(); } };
const sigue = n => NIVELES[NIVELES.indexOf(n) + 1];
const alaVista = (behavior = 'auto') => $('linea').children[NIVELES.indexOf(nivel)]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior });
/* entre una aventura y la otra, el micro viaja por el mapa y se corta el boleto */
function seguir(n) { const de = nivel; if (window.mapa?.viajar && de !== n && NIVELES.includes(de) && NIVELES.includes(n)) return mapa.viajar(de, n, () => seguirYa(n)); seguirYa(n); }
/* la frase de la postal, con su fuente a mano */
const pieDePostal = n => { const P = window.POSTALES?.[n.anio]; return P ? `<p class="dela">${P.frase}. <a href="${encodeURI(P.fuente[1])}" target="_blank" rel="noopener">Fuente</a></p>` : ''; };
function seguirYa(n) {
  nivel = n; menu(); recordar(n); if (n.ruta || PALABRAS[n.anio]) return jugar(); if (faltaLeer(n.anio)) return capitulo(n.anio, () => seguir(n));
  /* años sin Encuentro */
  const f = n.ficha, s = sigue(n); panel(`<h2>${n.anio}: ${f ? f.titulo : 'sin Encuentro'}</h2>${(f ? f.texto : ['Por la pandemia, el Encuentro tampoco se hizo este año.']).map(t => `<p>${t}</p>`).join('')}${f ? `<p class="fte">Fuentes: ${f.fuentes.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(', ')}.</p>` : ''}<div class="botones"><button class="pri" id="bSig">Seguir a ${s.anio}</button><button id="bX">Menú</button></div>`, 'bSig');
  $('bSig').onclick = () => seguir(s); $('bX').onclick = menu;
}
function elegir(n) { nivel = n; $('bAntes').disabled = n === NIVELES[0]; $('bDespues').disabled = n === NIVELES[NIVELES.length - 1]; window.mapa?.elegida?.(n); const e = guardado.estrellas[n.anio], pa = !n.ruta && !!PALABRAS[n.anio], co = deComision(n.anio), j = !!n.ruta || pa; $('bJugar').textContent = pa ? '¡A jugar!' : 'Subite al bondi'; $('resumen').innerHTML = j ? `<b>${numAv(n)}: ${cualEs(n)[0]}</b> ${n.anio}, ${n.sede}. ${cualEs(n)[1]}${pa && !co && guardado.palabras?.[n.anio] ? ' Ya la resolviste.' : e ? ` ${co ? 'Tu mejor resultado' : 'Tu mejor viaje'}: ${e} de 3 estrellas${e < 3 ? ` (faltan ${3 - e})` : ''}.` : ''}` : n.pausa ? `${n.anio}. El Encuentro se suspendió por la pandemia.` : `${n.anio}, ${n.sede}. ${n.hito ? `${n.ficha.titulo}. Se puede leer la ficha; el nivel está en obra.` : 'Este tramo todavía está en obra.'}`; $('bJugar').disabled = !j; $('bJugar').style.opacity = j ? 1 : .45; $('bFicha').disabled = !n.ficha; $('bFicha').style.opacity = n.ficha ? 1 : .45; document.querySelectorAll('#linea button').forEach((b, i) => { b.classList.toggle('sel', NIVELES[i] === n); b.setAttribute('aria-pressed', NIVELES[i] === n); }); }
function menu() { etapa = ''; window.comision?.limpiar(); cerrar(); if (!NIVELES.includes(nivel)) nivel = NIVELES.find(n => n.anio === guardado.anio) || NIVELES[0]; const i = NIVELES.indexOf(nivel); poner(new Ruta(NIVELES.slice(0, i + 1).reverse().find(n => n.ruta), true)); $('hud').hidden = true; $('menu').hidden = false; verInsignias(); elegir(nivel); alaVista(); }
/* línea de años: el elegido es una tarjeta amarilla más grande; los demás se mueven al pasar, para que se note que se pueden tocar */
document.head.insertAdjacentHTML('beforeend', `<style>
#linea{scroll-padding-inline:30vw}#linea button{cursor:pointer;transition:width .25s cubic-bezier(.3,1.4,.5,1),color .2s}#linea b{transition:font-size .25s cubic-bezier(.3,1.5,.5,1);transform-origin:0 100%}
#linea button.sel{width:164px;padding-left:13px;padding-right:13px;color:#33204f;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpath d='M3 6L30 3L62 5L98 2L99 40L97 72L99 97L66 95L34 98L1 95L3 60L1 30Z' fill='%2333204f' opacity='.28' transform='translate(1 2)'/%3E%3Cpath d='M1 4L30 1L62 3L96 0L97 40L95 70L97 95L66 93L34 96L0 93L2 60L0 30Z' fill='%23ffc72e'/%3E%3C/svg%3E") 0 100%/100% calc(100% - var(--cue,38px)) no-repeat}
#linea button.sel::before{margin-left:-13px;margin-right:-13px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 122 46' preserveAspectRatio='none'%3E%3Cpath d='M0 7Q61 23 122 7' fill='none' stroke='%2333204f' stroke-width='3'/%3E%3C/svg%3E") 0 0/100% 46px no-repeat}#linea button.sel b{font-size:46px;line-height:.86;color:#a3103f}#linea button.sel .tipo,#linea button.sel em{color:#33204f}#linea button.sel::after{left:auto;right:12px;background:#e3154f!important;transform:rotate(3deg) scale(1.15)}
@media(hover:hover){#linea button:not(.sel):hover b,#linea button:not(.sel):focus-visible b{font-size:35px;color:#7a3fc0}#linea button:not(.sel):hover::after{transform:rotate(-9deg) scale(1.25)}}#linea button:not(.sel):active b{color:#b3164a}
#cada{display:flow-root;min-height:36px}#cada .pasa{float:right;display:flex;gap:8px;margin:0 0 2px 14px}#menu footer #cada .pasa button{display:grid;place-items:center;width:42px;min-width:42px;height:36px;min-height:36px;padding:0;border-radius:14px 7px 15px 8px/9px 14px 8px 13px;background:#5a2494;color:#fff8ea;text-decoration:none;font:400 15px/1 Barlow,system-ui,sans-serif}#menu footer #cada .pasa button:hover{background:#7a3fc0}#menu footer #cada .pasa button:disabled{opacity:.3}
@media(max-width:600px){#linea button.sel{width:146px;--cue:36px}#linea button.sel b{font-size:42px}#menu footer #cada .pasa button{width:38px;min-width:38px;height:32px;min-height:32px}#cada{white-space:normal!important;line-height:1}}
@media(max-height:480px){#linea button.sel{--cue:28px}#linea button.sel b{font-size:36px}}@media(min-width:900px) and (min-height:560px) and (max-height:800px){#linea button.sel{--cue:34px}}
@media(prefers-reduced-motion:reduce){#linea *,#linea button{transition:none}}</style>`);
$('cada').insertAdjacentHTML('afterbegin', '<div class="pasa"><button type="button" id="bAntes" aria-label="Año anterior">◀\uFE0E</button><button type="button" id="bDespues" aria-label="Año siguiente">▶\uFE0E</button></div>');
for (const [id, d] of [['bAntes', -1], ['bDespues', 1]]) $(id).onclick = () => $('linea').children[NIVELES.indexOf(nivel) + d]?.onclick();
$('linea').innerHTML = NIVELES.map(n => `<button class="${n.ruta ? 'ok' : ''} ${!n.ruta && PALABRAS[n.anio] ? 'pa' : ''} ${n.hito ? 'hi' : ''} ${n.pausa ? 'nada' : ''} ${deComision(n.anio) ? 'co' : ''}"><b>${n.anio}</b>${n.sede}<i class="tipo">${etiqueta(n)}</i>${n.hito ? `<em>${n.hito}</em>` : ''}</button>`).join('');
[...$('linea').children].forEach((b, i) => { b.onclick = () => { const a = nivel; elegir(NIVELES[i]); alaVista(calmo ? 'auto' : 'smooth'); if (nivel.ruta && nivel !== a) { poner(new Ruta(nivel, true)); } else fijarEpoca(nivel); }; });
pintarHechas(); $('bJugar').onclick = jugar; $('bMujeres').onclick = album; $('bViaje').onclick = miViaje; $('bFicha').onclick = () => ficha(false); $('bOpinar').onclick = () => opinion(cerrar); $('bSonido').onclick = sonido; $('bPausa').onclick = pausar; pintarSon();
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausar(); S.c?.suspend(); } else S.c?.resume(); });

/* ---------- Bucle ---------- */
let ant = 0, lentos = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(.05, (t - ant) / 1000 || .016); const real = t - ant; ant = t; if (!J || !corre) return; /* en el celu el mapa tapa casi todo el fondo: alcanza con dibujarlo cada tanto */ if (J.demo && innerWidth < innerHeight && cuadro.ya && (cuadro.n = (cuadro.n || 0) + 1) % 3) return;
  if (avisoT > 0 && (avisoT -= dt) <= 0) $('aviso').className = '';
  if (!J.demo && real < 1000) { cuadros++; tiempo += real / 1000; }
  const j = J; j.paso(dt); if (j === J) { render.render(J.esc, cam); if (!cuadro.ya) { cuadro.ya = 1; document.body.classList.add('lista'); } }
  /* si el equipo no llega a 30 cuadros, baja la calidad sola */
  if (real > 34 && real < 400) lentos++; else lentos = Math.max(0, lentos - .5); if (lentos > 60 && calidad > .8) { calidad = calidad > 1 ? 1 : .8; if (calidad < 1) $('lienzo').style.filter = ''; if (calidad < 1) { render.shadowMap.enabled = false; for (const j of FIJOS) j.needsUpdate = true; } medir(); lentos = 0; }
}
function arrancar(d) {
  op = d?.op || {};
  /* sumar estrellas previas de comisión guardadas por separado */
  let comiViejo = guardado.comi || {};
  try { comiViejo = Object.assign({}, JSON.parse(localStorage.getItem('rumbo-comision') || '{}'), comiViejo); } catch {}
  const mapaComi = { comision: 1996, plaza: 2007, pegatina: 2016, bandera: 2018, viandas: 2019 };
  let migro = false;
  for (const [k, a] of Object.entries(mapaComi)) {
    const v = Math.min(3, comiViejo[k] || 0);
    if (v > (guardado.estrellas[a] || 0)) { guardado.estrellas[a] = v; migro = true; }
  }
  if (migro) guardar();
  $('carga').textContent = 'Un viaje por los Encuentros Plurinacionales de Argentina, desde 1986 hasta 2026.';
  const n = d?.anio && NIVELES.find(x => x.anio === d.anio && x.ruta); nivel = n || NIVELES.find(x => x.anio === guardado.anio) || nivel;
  if (n && d.etapa) { res = d.res || {}; ir(d.etapa); } else menu();
  requestAnimationFrame(cuadro);
}
const vivo = window.claude?.hot; vivo?.snapshot?.(() => ({ anio: nivel.anio, etapa, res, op }));
const letra = Promise.race([Promise.all([document.fonts.load('800 40px Barlow'), document.fonts.load('400 40px "Caveat Brush"')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
window.motor = { $, T, S, K, lerp, lim, azar, tactil, calmo, render, cam, caja, cil, bola, unir, malla, mat, matB, matUrbano, repetir, letrero, col, nueva, mezcla, Gente, FESTEJO, PARTES, LEJOS, GEO, ambiente, Humo, Polvo, viento, ondear, perro, mural, avisar, datos, camino, avance, reloj, Marcha, poner, panel, cerrar, pausar, sonido, pintarSon, mezclar, get J() { return J; }, set etapa(v) { etapa = v; }, letra, cuadro, guardar, menu, seguir, sigue, premioDe, avisoDorada, conEstrellas, misEstrellas, maxEstrellas, tieneDorada, fotoDorada, fijarEpoca, velo, ritmoHTML, ritmoListo, loQueSigue, numAv, pintarHechas, elegirAnio: n => { [...$('linea').children][NIVELES.indexOf(n)].onclick(); alaVista(); }, get nivel() { return nivel; }, set corre(v) { corre = v; }, proteger: () => { abierto = performance.now(); }, get guardado() { return guardado; } };
/* arrancar recién cuando cargaron todos los archivos: si no, falla y no dibuja nada */
const todo = document.readyState === 'loading' ? new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true })) : Promise.resolve();
const listo = d => Promise.all([letra, todo]).then(() => arrancar(d));
if (window.PRUEBA) Promise.all([letra, todo]).then(() => requestAnimationFrame(cuadro)); else if (vivo?.ready) vivo.ready(listo); else listo(vivo?.data);
window.juego = { get j() { return J; }, ir, K, get res() { return res; }, set res(v) { res = v; }, nivel(a) { nivel = NIVELES.find(n => n.anio === a); } };
}