/* =====================================================================
   JUEGOS DE LA COMISIÓN ORGANIZADORA
   En palabras.js, tipo: 'viandas', 'plaza' o 'comision' los pone en un año.
   El de los puntos de agua va dentro de una marcha: marcha.agua = true en niveles.js.
   Todos los textos, situaciones y menús están arriba: se cambian acá.
   ===================================================================== */
{
'use strict';
const { $, T, S, lerp, lim, caja, cil, bola, malla, matUrbano, letrero, mezcla, Gente, FESTEJO, PARTES, GEO, repetir, ambiente, Polvo, viento, ondear, avisar, datos, reloj, Marcha, poner, panel, cerrar, mezclar, cam, tactil, calmo } = window.motor;
const azul = '#2f8fd0', M26 = NIVELES.find(n => n.anio === 2026), al = l => l[Math.random() * l.length | 0];

/* ---------- 1. Las viandas ---------- */
/* tiene: lo que alguien podría no comer · c: color para dibujarla en la mesa */
const PLATOS = { mila: ['🥪', 'Sánguche de milanesa', ['carne', 'gluten']], queso: ['🧀', 'Sánguche de queso', ['gluten', 'lácteos']], pollo: ['🍗', 'Arroz con pollo', ['carne']], lentejas: ['🥗', 'Ensalada de lentejas', []] };
const POSTRES = { alfajor: ['🍪', 'Alfajor', ['gluten', 'lácteos']], turron: ['🥜', 'Turrón de maní', ['maní']], mandarina: ['🍊', 'Mandarina', []] };
/* cada pedido: qué no come, y maneras de decirlo */
const PEDIDOS = [
  { no: [], t: ['Lo que haya, ¡gracias!', 'Viajé veinte horas. ¡Tengo un hambre!', '¿Queda algo rico?', 'Como de todo. ¿Ustedes ya comieron?', 'Es mi primer Encuentro. ¡Qué fila!'] },
  { no: ['carne'], t: ['No como carne.', 'Soy vegetarianx. ¿Hay algo para mí?'] },
  { no: ['gluten'], t: ['Soy celíacx: sin TACC, por favor.', 'Sin gluten, porfa, que me hace mal.'] },
  { no: ['carne', 'lácteos'], t: ['Soy veganx: sin carne ni lácteos.'] },
  { no: ['maní'], t: ['Tengo alergia al maní.'] },
  { no: ['carne', 'gluten'], t: ['Ni carne ni gluten, ¿se puede?'] },
];
const QUEJA = { carne: 'tiene carne', gluten: 'tiene gluten y me hace mal', 'lácteos': 'tiene lácteos', 'maní': 'tiene maní, y soy alérgicx' };
const GRACIAS = ['¡Gracias, compañerx!', '¡Qué bien huele!', '¡Ustedes son lo más!', '¡Me salvaste!', '¡Me voy al taller con la panza llena!', '¡Gracias por pensar en todxs!'];

/* ---------- 3. La plaza ---------- */
const LUGARES = [
  { x: -4.4, z: -6.6, tiene: ['escenario', 'sombra'] }, { x: 4.4, z: -6.6, tiene: ['escenario', 'enchufe'] },
  { x: -4.4, z: 0, tiene: ['sombra', 'canilla'] }, { x: 4.4, z: 0, tiene: ['enchufe', 'canilla'] },
  { x: -4.4, z: 6.6, tiene: ['calle', 'enchufe'] }, { x: 4.4, z: 6.6, tiene: ['calle', 'sombra'] },
];
const SENAL = { escenario: '🎤', sombra: '🌳', enchufe: '🔌', canilla: '🚰', calle: '🚌' };
const VECINO = (a, b) => { const A = LUGARES[a], B_ = LUGARES[b]; return Math.abs(A.x - B_.x) + Math.abs(A.z - B_.z) < 9; };
const PUESTOS = { radio: ['📻', 'Radio abierta', '#e3154f'], feria: ['🧺', 'Feria', '#ffb52e'], infancias: ['🪁', 'Rincón de infancias', '#2fa35a'], salud: ['⛑️', 'Puesto sanitario', '#fff4df'], libros: ['📚', 'Libros', '#7a4bc2'], serigrafia: ['🎨', 'Serigrafía', '#2f8f9d'] };
/* pistas: [puesto, regla, texto]. Reglas: "tiene x", "no x", "cerca otro", "lejos otro" */
const PISTAS = [
  ['radio', 'tiene enchufe', 'La radio necesita un enchufe.'], ['radio', 'tiene escenario', 'La radio transmite pegada al escenario.'], ['radio', 'lejos infancias', 'La radio no va al lado de las infancias: hace mucho ruido.'], ['radio', 'lejos libros', 'La radio no va al lado de los libros.'],
  ['feria', 'tiene calle', 'La feria va sobre la calle, para bajar los bultos.'], ['feria', 'tiene sombra', 'Las feriantes pidieron sombra.'], ['feria', 'cerca serigrafia', 'La feria y la serigrafía van juntas.'], ['feria', 'no escenario', 'La feria no puede tapar el escenario.'],
  ['infancias', 'tiene sombra', 'Las infancias, a la sombra.'], ['infancias', 'no calle', 'Las infancias, lejos de la calle.'], ['infancias', 'cerca salud', 'El puesto sanitario, al lado de las infancias.'],
  ['salud', 'tiene calle', 'El puesto sanitario va sobre la calle, por si viene una ambulancia.'], ['salud', 'tiene canilla', 'El puesto sanitario necesita agua.'], ['salud', 'no escenario', 'El puesto sanitario, lejos del escenario.'],
  ['libros', 'tiene sombra', 'Los libros, a la sombra, que el sol los arruina.'], ['libros', 'no escenario', 'Los libros, lejos del escenario.'], ['libros', 'cerca infancias', 'Los libros van al lado de las infancias.'],
  ['serigrafia', 'tiene canilla', 'La serigrafía necesita agua para lavar los marcos.'], ['serigrafia', 'tiene enchufe', 'La serigrafía usa un secador: necesita enchufe.'], ['serigrafia', 'no calle', 'La serigrafía, lejos de la calle, que se llena de tierra.'],
];

/* ---------- 4. La comisión ---------- */
const EQUIPOS = { cocina: ['🍲', 'Cocina', '#f58220'], salud: ['⛑️', 'Salud', '#e3154f'], logistica: ['🔧', 'Logística', '#2f8fd0'], cuidados: ['💜', 'Cuidados', '#8a4fd0'] };
const SITIOS = { terminal: ['Terminal', -5.6, -8.4, '#c9c9d2'], escuela: ['Escuela', 5.6, -8.4, '#d98f66'], cocina: ['Cocina', -5.6, 0, '#ffb52e'], talleres: ['Talleres', 5.6, 0, '#cf8458'], plaza: ['Plaza', -5.6, 8.4, '#7fa84c'], agua: ['Punto de agua', 5.6, 8.4, '#2f8fd0'] };
/* [sitio, equipo que mejor lo resuelve, lo que pasa, cómo termina] */
const SUCESOS = [
  ['terminal', 'cuidados', 'Llegaron tres micros juntos y nadie sabe a qué escuela ir.', 'Cada grupo ya sabe dónde duerme.'],
  ['terminal', 'logistica', 'Un micro quedó sin batería y tapa la salida.', 'El micro arrancó.'],
  ['terminal', 'salud', 'Alguien bajó mareadx después de veinte horas de viaje.', 'Descansó y ya está mejor.'],
  ['escuela', 'logistica', 'Faltan cuarenta colchones.', 'Los colchones llegaron de un club.'],
  ['escuela', 'logistica', 'Se cortó el agua en los baños.', 'Volvió el agua.'],
  ['escuela', 'cuidados', 'Una compañerx viaja con su bebé y necesita un lugar tranquilo.', 'Armaron un aula para dormir bebés.'],
  ['escuela', 'cocina', 'Llegaron de noche y no cenaron.', 'Hubo guiso para todxs.'],
  ['cocina', 'cocina', 'Se terminó el pan y faltan trescientas viandas.', 'Una panadería del barrio donó el pan.'],
  ['cocina', 'cocina', 'Donaron diez cajones de verdura: hay que lavarla.', 'Ya está en la olla.'],
  ['cocina', 'logistica', 'La garrafa se quedó sin gas.', 'Garrafa nueva, olla prendida.'],
  ['cocina', 'salud', 'Alguien se quemó un dedo con la olla.', 'Curado, y de vuelta a cocinar.'],
  ['talleres', 'cuidados', 'Un taller se llenó: hay que abrir otra aula.', 'Se desdobló el taller.'],
  ['talleres', 'cuidados', 'Cambió un aula y nadie se enteró.', 'Ya hay carteles nuevos en la puerta.'],
  ['talleres', 'logistica', 'No anda el micrófono.', 'Era el cable. Ya se escucha.'],
  ['plaza', 'salud', 'Golpe de calor en la feria.', 'Sombra, agua y descanso.'],
  ['plaza', 'cuidados', 'Una nena no encuentra a su mamá.', 'Ya están juntas.'],
  ['plaza', 'cocina', 'Las infancias piden la merienda.', 'Mate cocido y tortas fritas.'],
  ['plaza', 'logistica', 'El viento voló un gazebo.', 'Atado con doble nudo.'],
  ['agua', 'logistica', 'Se vaciaron los bidones.', 'Bidones llenos otra vez.'],
  ['agua', 'salud', 'Alguien se descompuso en la fila.', 'Se sentó, tomó agua y ya está mejor.'],
  ['agua', 'cuidados', 'La fila es larguísima y hay personas mayores al sol.', 'Pasaron primero, y hay sillas.'],
];

/* =====================================================================
   HERRAMIENTAS EN COMÚN
   ===================================================================== */
let anio = null;
const cielo = { ...M26.ciudad }, LADO = () => innerWidth > innerHeight * 1.15;
const mesa = $('mesa'), marcas = $('marcas');
/* ubica la cámara para que todo lo importante entre en la parte libre de la pantalla */
function encajar(puntos, dir, mira) {
  const w = innerWidth, h = innerHeight, r = mesa.getBoundingClientRect(), lado = LADO(), x1 = lado ? r.left - 8 : w - 6, y0 = 66, y1 = lado ? h - 8 : r.top - 8, W = x1 - 6, H = Math.max(120, y1 - y0), v = new T.Vector3(); let a = 5, b = 90, c;
  cam.clearViewOffset();
  const medir = d => { cam.position.copy(mira).addScaledVector(dir, d); cam.lookAt(mira); cam.updateMatrixWorld(); let l = 9, r2 = -9, t = -9, u = 9; for (const p of puntos) { v.set(...p).project(cam); if (v.z > 1) return null; l = Math.min(l, v.x); r2 = Math.max(r2, v.x); u = Math.min(u, v.y); t = Math.max(t, v.y); } return { l, r: r2, u, t }; };
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2, q = medir(m); if (q && (q.r - q.l) / 2 * w <= W && (q.t - q.u) / 2 * h <= H) { b = m; c = q; } else a = m; }
  c = medir(b); const cx = ((c.l + c.r) / 4 + .5) * w, cy = (.5 - (c.t + c.u) / 4) * h; cam.setViewOffset(w, h, cx - (6 + x1) / 2, cy - (y0 + y1) / 2, w, h); cam.updateMatrixWorld();
}
const V = new T.Vector3();
const enPantalla = (e, x, y, z) => { V.set(x, y, z).project(cam); e.style.transform = `translate(-50%,-50%) translate(${((V.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - V.y) / 2 * innerHeight).toFixed(1)}px)`; };
const caminar = (p, dt, v = 3.4) => { const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz); if (d < .06) { if (p.mira != null) p.ry = p.mira; return false; } const k = Math.min(1, v * dt / d); p.x += dx * k; p.z += dz * k; p.ry = Math.atan2(-dx, -dz); return true; };
const estrellas = e => `<div class="est" aria-label="${e} de 3 estrellas">${'★'.repeat(e)}<span>${'★'.repeat(3 - e)}</span></div>`;
const banderines = (P, x0, x1, y, z) => { const c = ['#ff4f7b', '#ffcb3d', '#7a4bc2', '#2fa35a', '#fff4df', '#f58220'], n = Math.round((x1 - x0) / .7); for (let i = 0; i < n; i++) { const t = (i + .5) / n; P.push([new T.ConeGeometry(.2, .42, 3), c[i % 6], lerp(x0, x1, t), y - Math.sin(t * Math.PI) * .7, z, Math.PI, 0, 0, 1, 1, .15]); } };
/* toldo con mesa: sirve para la plaza, la cocina y los puntos de agua */
function toldo(c, cosas = [], ancho = 3) { const P = [[caja(ancho, .1, 1.1), '#b9854e', 0, .95, 0], [caja(ancho, .75, .06), c, 0, .58, .5], ...[-1, 1].flatMap(s => [-.8, .8].map(z => [cil(.05, .05, 2.7, 5), '#fff4df', s * (ancho / 2 - .05), 1.35, z]))]; for (let i = 0; i < 6; i++) P.push([caja(ancho / 6 + .02, .1, 2.1), i % 2 ? '#fff4df' : c === '#fff4df' ? '#e3154f' : c, -ancho / 2 + ancho / 6 * (i + .5), 2.75, 0, .13]); return malla([...P, ...cosas]); }
const COSAS3 = {
  radio: [[caja(.7, .4, .4), '#33304a', -.7, 1.2, 0], [cil(.12, .12, .1, 10), '#c9c9d2', -.7, 1.2, .22, Math.PI / 2], [cil(.02, .02, .7, 4), '#c9c9d2', .3, 1.3, 0], [bola(.1), '#33304a', .3, 1.68, 0], [caja(.7, 1.3, .6), '#22202e', 2, .65, 0], [cil(.22, .22, .08, 12), '#8b8794', 2, .85, .31, Math.PI / 2]],
  feria: Array.from({ length: 9 }, (_, i) => [i % 2 ? bola(.17) : cil(.13, .17, .3, 7), ['#e3154f', '#2fa35a', '#7a4bc2', '#f58220', '#2f8f9d'][i % 5], -1.2 + i * .3, 1.15, (i % 3 - 1) * .28]),
  infancias: [[caja(.5, .5, .5), '#e3154f', 1.9, .27, .6, 0, .4], [caja(.5, .5, .5), '#ffcb3d', 2.4, .27, .2, 0, .1], [caja(.5, .5, .5), '#2f8fd0', 2.1, .77, .4, 0, .7], [bola(.3), '#f58220', -2, .32, .9], [bola(.2), '#7a4bc2', -.6, 1.2, 0], [caja(.5, .06, .4), '#ffffff', .3, 1.04, 0], [cil(.03, .03, .3, 5), '#e3154f', .3, 1.12, 0, 0, 0, 1.4]],
  salud: [[caja(.7, .45, .4), '#ffffff', -.6, 1.23, 0], [caja(.3, .1, .02), '#e3154f', -.6, 1.25, .21], [caja(.1, .3, .02), '#e3154f', -.6, 1.25, .21], [caja(1.5, .12, .6), '#ffffff', 2.4, .55, 0], [caja(.1, .5, .5), '#8b8794', 1.8, .28, 0], [caja(.1, .5, .5), '#8b8794', 3, .28, 0], [cil(.12, .12, .3, 8), '#8fd0f0', .5, 1.15, 0]],
  libros: Array.from({ length: 12 }, (_, i) => [caja(.14, .42 + (i % 3) * .07, .34), ['#e3154f', '#ffcb3d', '#2fa35a', '#2f8fd0', '#f58220', '#fff4df'][i % 6], -1.2 + i * .22, 1.22, 0, 0, 0, i % 5 === 4 ? .2 : 0]),
  serigrafia: [[caja(.9, .06, .7), '#8a5a3a', -.7, 1.05, 0], [caja(.7, .07, .5), '#fff4df', -.7, 1.06, 0], [caja(.3, .08, .3), '#e3154f', -.7, 1.07, 0], ...[0, 1, 2].map(i => [cil(.12, .12, .28, 8), ['#7a4bc2', '#2fa35a', '#f58220'][i], .2 + i * .36, 1.14, 0]), ...[0, 1, 2].map(i => [caja(.7, .6, .03), ['#7a4bc2', '#2fa35a', '#ff4f7b'][i], -.9 + i * .9, 2.1, .95])],
};
function escena(suelo) {
  const esc = new T.Scene(), luz = ambiente(esc, { ...cielo, sierras: !anio || anio.anio === 2007 }); esc.add(malla([[caja(700, .2, 700), suelo, 0, -.13, 0]], false, matUrbano)); return [esc, luz];
}
const abrirMesa = (html, clase = '') => { mesa.className = clase; mesa.innerHTML = html; mesa.hidden = false; };
/* cierre: festejo y un cartel; el resultado aparece recién cuando la persona toca el botón */
const PRINCIPAL = './';
let ganoOro = false;
function guardarEstrellas(k, e) {
  const M = window.motor, g = M.guardado, antes = M.misEstrellas();
  (g.comi ||= {})[k] = Math.max(e, g.comi[k] || 0);
  try { localStorage.setItem('rumbo-comision', JSON.stringify(g.comi)); } catch {}
  if (anio) { g.estrellas[anio.anio] = Math.max(e, g.estrellas[anio.anio] || 0); M.guardar(); M.pintarHechas?.(); }
  return !!(anio && antes < M.maxEstrellas() && M.misEstrellas() >= M.maxEstrellas());
}
function cierre(j, titulo, texto, ver) {
  const M = window.motor, s = anio && M.sigue(anio); if (anio) { (M.guardado.palabras ||= {})[anio.anio] = 1; M.guardar(); M.pintarHechas(); }
  j.cerro = .01; mesa.style.minHeight = LADO() ? '' : mesa.offsetHeight + 'px'; marcas.hidden = $('globo').hidden = true; S.gana(); $('aviso').className = '';
  j.papel = new Polvo(j.esc, 150, new T.BoxGeometry(.14, .14, .03), ['#ff4f7b', '#ffcb3d', '#7a4bc2', '#fff4df', '#2f8f9d']); j.baila = new Gente(j.esc, 90, FESTEJO, j.gente.k); festejo(titulo, texto, ver, s);
}
function festejo(titulo, texto, ver, s) {
  mesa.className = 'cierre'; mesa.innerHTML = `<h2>${titulo}</h2><p>${texto}</p>${anio ? window.motor.premioDe(anio) : ''}${ganoOro ? window.motor.avisoDorada() : ''}${s ? `<p class="sig">${s.pausa || s.sede === 'Suspendido' ? `Sigue <b>${s.anio}</b>, un año sin Encuentro` : `Ahora viene otra aventura: <b>${s.sede} ${s.anio}</b>`}</p><div><button class="pri" id="bYa">Seguir a ${s.anio}</button><button id="bVer">Ver cómo salió</button></div>` : '<div><button class="pri" id="bVer">Ver cómo salió</button></div>'}`; mesa.hidden = false; $('bVer').onclick = ver; if (s) $('bYa').onclick = () => window.motor.seguir(s); $(s ? 'bYa' : 'bVer').focus({ preventScroll: true });
}
const festejar = (j, dt, z) => { j.cerro += dt; if (Math.random() < .6) j.papel.tirar((j.px || 0) + (Math.random() - .5) * 13, 6, z + Math.random() * 9, 0, -.5, 0, 3, 1.3, 1.2); j.papel.paso(dt); j.baila.listo(); };
const salta = (j, p, base) => { p.y = base + Math.abs(Math.sin(j.t * 4.6 + p.f)) * .24; j.baila.poner(p, j.t, false); };
const limpiar = () => { mesa.style.minHeight = ''; mesa.hidden = marcas.hidden = $('globo').hidden = true; mesa.innerHTML = marcas.innerHTML = ''; $('camino').hidden = true; for (const k of ['mapa', 'bombo', 'lema', 'moch', 'tactil']) $(k).hidden = true; $('datos').innerHTML = ''; $('aviso').className = ''; };

/* =====================================================================
   1. LAS VIANDAS
   ===================================================================== */
class Viandas {
  constructor() {
    [this.esc, this.luz] = escena('#c9b79c'); const esc = this.esc; this.t = 0; this.min = 0; this.sirvio = 0; this.errores = 0; this.sel = {}; this.espera = 0; this.k = 0;
    const P = [[caja(26, .2, 26), '#d8c4a4', 0, -.08, -9], [caja(30, 7, 1), '#d98f66', 0, 3.5, -22], [caja(30.6, .4, 1.4), '#fff1d6', 0, 7.1, -22], [caja(1, 5, 26), '#cf8458', 14, 2.5, -9], [caja(1, 5, 26), '#cf8458', -14, 2.5, -9]];
    for (let i = 0; i < 7; i++) if (i !== 3) P.push([caja(2.4, 2.3, .1), '#fff4e0', -12 + i * 4, 3.4, -21.45], [caja(2, 1.9, .16), '#3d4662', -12 + i * 4, 3.4, -21.45]); P.push([caja(3, 4, .12), '#5a2f96', 0, 2, -21.45]);
    for (const [x, z] of [[-9.5, -6], [-9.5, -12]]) P.push([caja(3.4, .12, 1.2), '#b9854e', x, .9, z], [caja(3.4, .1, .5), '#8a5a3a', x, .5, z - 1.1], [caja(3.4, .1, .5), '#8a5a3a', x, .5, z + 1.1], [caja(.14, .9, .9), '#8a5a3a', x - 1.3, .45, z], [caja(.14, .9, .9), '#8a5a3a', x + 1.3, .45, z]);
    /* la mesa de entrega, con todo servido */
    P.push([caja(6.4, .14, 1.5), '#b9854e', 0, .95, 1.1], [caja(6.4, .85, .08), '#5a2f96', 0, .5, .4]); for (const s of [-3, 3]) P.push([cil(.07, .07, .9, 5), '#8a5a3a', s, .45, 1.6]);
    const pila = (x, z, n, f) => { for (let i = 0; i < n; i++) P.push(...f(x + (i % 3) * .26 - .26, 1.09 + (i / 6 | 0) * .13, z + (i / 3 | 0) % 2 * .28 - .14)); };
    pila(-2.6, 1, 12, (x, y, z) => [[caja(.24, .12, .2), '#d9a05a', x, y, z], [caja(.26, .03, .22), '#7a4a22', x, y, z]]); pila(-1.6, 1, 12, (x, y, z) => [[caja(.24, .12, .2), '#e8b96f', x, y, z], [caja(.26, .03, .22), '#ffd84d', x, y, z]]);
    pila(-.6, 1, 9, (x, y, z) => [[cil(.12, .1, .12, 8), '#fff8ea', x, y, z], [bola(.07), '#c98a4a', x, y + .07, z]]); pila(.45, 1, 9, (x, y, z) => [[cil(.12, .1, .12, 8), '#fff8ea', x, y, z], [bola(.08), '#4f9a3c', x, y + .06, z]]);
    pila(1.4, 1, 9, (x, y, z) => [[cil(.1, .1, .09, 9), '#6b3a22', x, y, z]]); pila(2.1, 1, 9, (x, y, z) => [[caja(.2, .07, .12), '#e6c48a', x, y, z]]); pila(2.85, 1, 12, (x, y, z) => [[bola(.1), '#f58220', x, y, z]]);
    for (const s of [-1, 1]) P.push([cil(.09, .09, 5.4, 6), '#8a5a3a', s * 6.6, 2.7, -3]); banderines(P, -6.6, 6.6, 5.3, -3);
    esc.add(malla(P, true, matUrbano)); repetir(esc, GEO.arbol, [[-11, 0, -17, 0, .8], [10.5, 0, -17, 2, .85], [10.8, 0, -5, 3, .6]]); const l = letrero(['VIANDAS PARA TODXS'], 7, 1.1, '#5a2f96', '#ffcb3d', '#fff4df', 1); l.position.set(0, 6, -21.3); esc.add(l);
    this.gente = new Gente(esc, 60); this.cajitas = new T.InstancedMesh(caja(.42, .2, .3), new T.MeshLambertMaterial({ color: '#fff8ea' }), 40); this.cajitas.frustumCulled = false; esc.add(this.cajitas);
    this.equipo = [-2.4, 2.6].map(x => Object.assign(mezcla(), { x, z: 2.6, y: 0, ry: 0, edad: 'adulta', silla: false, baston: false, capa: -1 })); this.fila = []; this.idos = []; this.llegan(13); this.fila.forEach((p, i) => { p.x = i * .62 + 1; p.z = -3.4 - i * 1.3; }); this.hay = {}; this.sumar(this.fila, 2);
  }
  llegan(n) { const tipos = mezclar([1, 1, 2, 2, 3, 4, 5, 0, 0, 0, 0, 0, 0, 0]).slice(0, n); for (const k of tipos) { const p = mezcla(), d = PEDIDOS[k]; if (p.edad === 'infancia') p.e = .74; p.flamea = false; p.pide = { no: d.no, t: al(d.t) }; p.x = 2 + Math.random() * 6; p.z = -20 - Math.random() * 3; p.y = 0; p.ry = Math.PI; this.fila.push(p); } if (this.k === 0 && this.fila[0].pide.no.length) { const i = this.fila.findIndex(p => !p.pide.no.length); if (i > 0) [this.fila[0], this.fila[i]] = [this.fila[i], this.fila[0]]; } }
  /* lo que sirve para todxs está contado: conviene guardarlo para quien lo necesita */
  sumar(gente, extra) { const puede = (it, no) => !it[2].some(x => no.includes(x)); for (const G of [PLATOS, POSTRES]) { const ks = Object.keys(G); for (const k of ks) this.hay[k] = this.hay[k] || 0; for (const p of gente) { const k = ks.find(k => puede(G[k], p.pide.no)) || ks[ks.length - 1], libres = ks.filter(q => q !== 'lentejas' && q !== 'mandarina' && puede(G[q], p.pide.no)); this.hay[p.pide.no.length ? k : al(libres)]++; } for (const k of ks) this.hay[k] += extra > 1 && (k === 'lentejas' || k === 'mandarina') ? 1 : extra ? 1 : 0; } }
  empezar() {
    abrirMesa(`<p class="ayu">Elegí un plato y un postre</p><div class="bandeja" id="platos"></div><div class="bandeja" id="postres"></div><button id="pedir">Pedir más a la cocina <small>10 minutos</small></button>`, 'viandas');
    for (const [id, G] of [['platos', PLATOS], ['postres', POSTRES]]) for (const [k, [ic, n, t]] of Object.entries(G)) { const b = document.createElement('button'); b.dataset.k = k; b.innerHTML = `<i aria-hidden="true">${ic}</i><b>${n}</b><small>${t.length ? t.join(' · ') : 'sirve para todxs'}</small><em></em>`; b.onclick = () => this.elegir(id, k); $(id).append(b); }
    $('pedir').onclick = () => { this.min += 10; for (const k in this.hay) this.hay[k] += 2; S.sube(); avisar('La cocina mandó más: dos de cada cosa', 0, 1.8); this.ver(); }; this.ver(); $('globo').hidden = false;
  }
  ver() { mesa.querySelectorAll('.bandeja button').forEach(b => { const k = b.dataset.k, n = this.hay[k]; b.querySelector('em').textContent = n; b.disabled = n < 1; b.setAttribute('aria-pressed', Object.values(this.sel).includes(k)); }); }
  elegir(g, k) {
    if (this.espera > 0 || !this.listo) return; this.sel[g] = this.sel[g] === k ? null : k; S.nota(this.sel[g] ? 480 : 300, .1, .12); this.ver(); if (!this.sel.platos || !this.sel.postres) return;
    const p = this.fila[0], a = PLATOS[this.sel.platos], b = POSTRES[this.sel.postres], mal = [a, b].map(q => [q[1], q[2].find(x => p.pide.no.includes(x))]).find(q => q[1]);
    if (mal) { S.mal(); this.errores++; this.min += 4; this.globo(`Uy, no puedo: ${mal[0].toLowerCase()} ${QUEJA[mal[1]]}.`, 1); if (a[2].some(x => p.pide.no.includes(x))) this.sel.platos = null; if (b[2].some(x => p.pide.no.includes(x))) this.sel.postres = null; this.ver(); return; }
    this.hay[this.sel.platos]--; this.hay[this.sel.postres]--; this.sel = {}; this.sirvio++; S.sube(); this.globo(al(GRACIAS)); this.espera = 1; this.ver();
  }
  globo(t, mal) { const g = $('globo'); g.textContent = t; g.className = mal ? 'mal' : ''; g.hidden = false; }
  paso(dt) {
    this.t += dt; if (!this.cerro) this.min += dt * .95 * window.motor.velo(); viento.value = this.t; const G = this.gente;
    for (const m of [30, 15, 5]) if (!this.cerro && 120 - this.min <= m && !(this.aviso <= m)) { this.aviso = m; S.nota(660, .15, .16); avisar(`Faltan ${m} minutos para los talleres`, m < 15, 2); }
    if (this.espera > 0 && (this.espera -= dt) <= 0) { const p = this.fila.shift(), i = this.idos.length; p.lleva = 1; p.tx = -9.5 + (i % 5 - 2) * 1.5; p.tz = -7.5 - (i / 5 | 0) * 3.4 + (i % 2) * 1.5; p.mira = i % 2 ? 0 : Math.PI; this.idos.push(p); this.listo = false; this.k++; if (this.fila.length === 1 && this.k > 7) { avisar('¡Última persona de la fila!', 0, 2); } if (this.k === 7) { const antes = this.fila.length; this.llegan(4); this.sumar(this.fila.slice(antes), 1); avisar('¡Llegó un micro más! Se suman 4 a la fila', 0, 2.4); this.ver(); } }
    this.fila.forEach((p, i) => { p.tx = i * .62; p.tz = -1.05 - i * 1.3; p.mira = Math.PI; const anda = caminar(p, dt, i ? 3.6 : 4.6); if (!i && !anda && !this.listo && this.espera <= 0 && !this.cerro) { this.listo = true; this.globo(p.pide.t); } G.poner(p, this.t, anda); });
    if (!this.listo && this.espera <= 0) $('globo').hidden = true; let n = 0; for (const p of this.idos) { const anda = caminar(p, dt, this.cerro ? 7 : 4); if (this.cerro && !anda) salta(this, p, 0); else G.poner(p, this.t, anda); if (this.cerro && !anda) continue; const s = Math.sin(p.ry), c = Math.cos(p.ry); this.o ||= new T.Object3D(); this.o.position.set(p.x - s * .38, 1.12 * p.e, p.z - c * .38); this.o.rotation.y = p.ry; this.o.updateMatrix(); if (n < 40) this.cajitas.setMatrixAt(n++, this.o.matrix); } this.cajitas.count = n; this.cajitas.instanceMatrix.needsUpdate = true;
    for (const p of this.equipo) { if (this.cerro) { p.ry = Math.PI * .85; salta(this, p, 0); } else G.poner(p, this.t, false); } G.listo(); if (this.cerro) festejar(this, dt, -7);
    encajar([[-3.2, 0, 1.8], [3.2, 0, 1.8], [0, 3.4, -1], [3.4, 1.7, -7.5]], new T.Vector3(-.12, .42, 1).normalize(), new T.Vector3(.4, 1, -1)); this.luz(new T.Vector3(0, 0, -4)); const p = this.fila[0]; if (p && !this.cerro) { const g = $('globo'); enPantalla(g, p.x, (p.silla ? 1.75 : 2.35) * p.e + .15, p.z); g.style.marginTop = ''; /* el mensaje nunca tapa los cuadros de arriba */ const falta = $('datos').getBoundingClientRect().bottom + 8 - g.getBoundingClientRect().top; if (falta > 0) g.style.marginTop = falta - 34 + 'px'; }
    const q = 120 - this.min; datos([['Hasta 14:00', reloj(720 + this.min), null, q < 20], ['Fila', this.fila.length], ['Comieron', this.sirvio]]);
    if (!this.cerro && ((!this.fila.length && this.idos.every(p => Math.hypot(p.tx - p.x, p.tz - p.z) < 5)) || q <= 0)) { const f = this.fila.length, e = f > 3 ? 1 : f || this.errores > 3 ? 2 : 3; ganoOro = guardarEstrellas('viandas', e); this.idos.forEach((p, i) => { const k = i % 6; p.tx = f ? (k < 3 ? -1 : 1) * (1.9 + k % 3 * .95) : (k - 2.5) * 1.1; p.tz = -1.5 - (i / 6 | 0) * 1.4 - (k % 2) * .4; p.mira = Math.PI; }); cierre(this, f ? 'Son las 14: empiezan los talleres' : '¡Comió toda la fila!', f ? `Entregaste ${this.sirvio} viandas. ${f > 1 ? `Las ${f} que faltan se llevan` : 'La que falta se lleva'} al taller.` : `Entregaste ${this.sirvio} viandas y nadie se quedó sin comer.`, () => final('viandas', e, f ? 'Empezaron los talleres' : '¡Comió toda la fila!', [['Viandas entregadas', this.sirvio], ['Hora de cierre', reloj(720 + Math.min(120, this.min))], ['Viandas que hubo que cambiar', this.errores]], f ? `Quedaban ${f} en la fila. Nadie se queda sin comer: esas viandas se llevan al taller.` : 'Lo que sobró vuelve a la olla popular de la noche.')); }
  }
}

/* =====================================================================
   2. LOS PUNTOS DE HIDRATACIÓN
   ===================================================================== */
class Agua extends Marcha {
  constructor(nivel, res) {
    const n = nivel || { ...M26, marcha: { ...M26.marcha, largo: 420, cielo: M26.ciudad.cielo, sol: '#fff0cf', niebla: '#f0d9b6', intro: '' } }; super(n, res || { pas: 24, llegaron: 14 }); this.agua = 1; this.puestos = []; this.falta = 0; this.tomaron = 0;
    for (let i = 0; i < (this.L - 42) / 54; i++) { const s = 42 + i * 54, l = [1, -1, -1, 1, -1, 1, 1, -1, 1][i % 9], g = new T.Group(), P = [[cil(.05, .05, 3, 5), '#fff4df', 0, 1.5, 0], [new T.ConeGeometry(2, .8, 8), azul, 0, 3.2, 0], [caja(1.2, .1, 3), '#b9854e', 0, .95, 0], [caja(.08, .8, 3), azul, -.55, .55, 0]]; for (let k = 0; k < 4; k++) P.push([cil(.24, .24, .5, 9), '#8fd0f0', .1, 1.26, -1.1 + k * .72], [cil(.1, .1, .12, 7), '#2f6fb0', .1, 1.57, -1.1 + k * .72]); for (let k = 0; k < 8; k++) P.push([cil(.07, .05, .14, 6), '#ffffff', -.4, 1.07, -1.3 + k * .37]);
      g.add(malla(P)); const c = letrero(['AGUA'], 2.6, .9, azul, '#ffffff', '#ffffff', 1); c.position.set(-.3, 4.3, .2); if (l < 0) c.rotation.y = Math.PI; g.add(c); if (l < 0) g.rotation.y = Math.PI; c.rotation.y = 0; if (l < 0) c.rotation.y = -Math.PI; g.position.set(l * 11.2, .12, -s); this.esc.add(g); this.grupos = this.grupos.filter(q => q.l !== l || Math.abs(q.s - s) > 9); this.puestos.push({ s, l, voz: [0, 1].map(k => Object.assign(mezcla(), { x: l * 12.4, y: .15, z: -s - .7 + k * 1.4, ry: l * Math.PI / 2, edad: 'adulta', silla: false, baston: false, ropa: new T.Color(azul) })) }); }
    this.total = this.grupos.reduce((a, g) => a + g.g.length, 0); if (!nivel) this.alFin = r => { const d = this.falta, e = d < 4 && r.col >= 55 ? 3 : d < 14 ? 2 : 1; final('agua', e, '¡Llegaron!', [['Terminaron la marcha', r.col], ['Puntos de agua que usaste', `${this.tomaron} de ${this.puestos.length}`], ['Pararon a descansar', d]], 'Tomar agua antes de tener sed es la mejor manera de marchar toda la tarde.'); };
  }
  empezar() { super.empezar(); $('lema').hidden = true; window.motor.camino([...this.grupos.map(g => [g.s / this.L, 'h']), ...this.puestos.map(p => [p.s / this.L, 'ag'])]); $('tactil').hidden = !tactil; $('tactil').classList.add('marcha'); document.querySelectorAll('#tactil>*').forEach(d => { d.hidden = !d.classList.contains('t-m'); }); }
  intro() { const i = super.intro(); i.h.push('Es un día de calor. Las sombrillas azules son <b>puntos de agua</b>, atendidos por la comisión: acercate, a un lado o al otro, antes de que se termine el agua.'); return i; }
  masDatos() { return [['Agua', '', this.agua, this.agua < .3]]; }
  paso(dt) {
    if (!this.final) {
      this.agua = Math.max(0, this.agua - dt * .042 * (window.motor.velo() || .5));
      for (const p of this.puestos) { const cerca = Math.abs(p.s - this.s - 2) < 6 && this.x * p.l > 2.4; if (cerca) { if (!p.ok) { p.ok = 1; this.tomaron++; S.sube(); avisar('¡Agua fresca!', 0, 1.2); } this.agua = Math.min(1, this.agua + dt * .8); if (Math.random() < .5) this.papel.tirar(p.l * 10, 2, -p.s + Math.random() * 3, -p.l * 3, 3, 0, .9, .8, 8); } }
      if (this.agua < .22) { this.q = (this.q || 0) + dt; if (this.q > 1 && this.col.length > 12) { this.q = 0; this.col.pop(); this.falta++; avisar('Hace mucho calor: buscá un punto de agua', 1, 1.2); } }
    }
    for (const p of this.puestos) if (p.s - this.s < 130 && p.s - this.s > -30) for (const v of p.voz) this.gente.poner(v, this.t, false); super.paso(dt);
  }
}

/* =====================================================================
   3. LA PLAZA POLÍTICO CULTURAL
   ===================================================================== */
const cumple = (o, [k, regla]) => { const [r, q] = regla.split(' '), i = o[k]; if (i == null) return false; if (r === 'tiene') return LUGARES[i].tiene.includes(q); if (r === 'no') return !LUGARES[i].tiene.includes(q); if (o[q] == null) return false; return VECINO(i, o[q]) === (r === 'cerca'); };
const ORDENES = (() => { const ks = Object.keys(PUESTOS), l = []; const rec = (o, i, us) => { if (i === ks.length) return l.push({ ...o }); for (let q = 0; q < 6; q++) if (!us.includes(q)) rec({ ...o, [ks[i]]: q }, i + 1, [...us, q]); }; rec({}, 0, []); return l; })();
/* sortea una plaza y elige pistas hasta que haya una sola solución */
function armarPistas() { for (let v = 0; v < 400; v++) { const sol = al(ORDENES), van = []; let quedan = ORDENES; for (const p of mezclar(PISTAS.filter(p => cumple(sol, p)))) { const q = quedan.filter(o => cumple(o, p)); if (q.length < quedan.length) { quedan = q; van.push(p); } if (quedan.length === 1) break; } if (quedan.length !== 1) continue; for (const p of [...van]) { const sin = van.filter(x => x !== p); if (ORDENES.filter(o => sin.every(x => cumple(o, x))).length === 1) van.splice(van.indexOf(p), 1); } if (van.length <= 7 && new Set(van.map(p => p[0])).size >= 4) return { sol, van: van.sort((a, b) => a[0] < b[0] ? -1 : 1) }; } }
class Plaza {
  constructor(vitrina) {
    [this.esc, this.luz] = escena('#cbbd9f'); const esc = this.esc; this.t = 0; this.vitrina = vitrina; this.o = {}; Object.assign(this, armarPistas()); this.ayudas = 0; this.pruebas = 0;
    const P = [[caja(24, .2, 32), '#7fa84c', 0, -.02, 0], [caja(2.6, .22, 32), '#d9b98a', 0, 0, 0], [caja(24, .22, 1.6), '#d9b98a', 0, 0, -3.3], [caja(24, .22, 1.6), '#d9b98a', 0, 0, 3.3], [caja(60, .2, 6), '#625e6e', 0, 0, 14.6], [caja(12, 1, 4), '#5a2f96', 0, .5, -13], [caja(12, 4.6, .3), '#e8486f', 0, 3.1, -14.9], [cil(.14, .14, 6, 6), '#fff1d6', -6, 3, -11.3], [cil(.14, .14, 6, 6), '#fff1d6', 6, 3, -11.3], [caja(.9, 1.7, .8), '#22202e', -5, 1.85, -11.8], [caja(.9, 1.7, .8), '#22202e', 5, 1.85, -11.8]]; banderines(P, -6, 6, 5.9, -11.3); for (let i = 0; i < 9; i++) P.push([caja(2, .04, .24), '#ffd75a', -14 + i * 3.6, .12, 14.6]);
    LUGARES.forEach(l => { const s = Math.sign(l.x); P.push([caja(5.2, .06, 4.2), '#e6d3a8', l.x, .11, l.z]); if (l.tiene.includes('enchufe')) P.push([cil(.09, .11, 3.6, 6), '#4b4658', l.x + s * 3.1, 1.8, l.z - 1.8], [caja(.4, .55, .3), '#ffcb3d', l.x + s * 3.1, 1.3, l.z - 1.6], [bola(.26), '#fff2b0', l.x + s * 3.1, 3.7, l.z - 1.8]); if (l.tiene.includes('canilla')) P.push([caja(.5, .9, .5), '#c2c8cf', l.x + s * 3.1, .45, l.z + 1.7], [cil(.07, .07, .4, 6), '#2f6fb0', l.x + s * 2.8, .85, l.z + 1.7, 0, 0, Math.PI / 2], [cil(.45, .45, .08, 10), '#58a8c9', l.x + s * 2.6, .15, l.z + 1.7]); });
    esc.add(malla(P, true, matUrbano)); const arb = LUGARES.filter(l => l.tiene.includes('sombra')).flatMap(l => { const s = Math.sign(l.x); return [[l.x + s * 3.4, 0, l.z - 1.9, l.z, .62], [l.x + s * 4.4, 0, l.z + 1.2, l.x, .5]]; }); repetir(esc, GEO.arbol, [...arb, [-15, 0, -8, 0, .9], [15, 0, -4, 1, .95], [-15, 0, 7, 2, .8], [15.5, 0, 9, 3, .85]]);
    const c = letrero(['PLAZA POLÍTICO CULTURAL'], 11, 1.5, '#e8486f', '#fff4df', 0, 1); c.position.set(0, 4.1, -14.7); esc.add(c);
    this.p3 = Object.fromEntries(Object.entries(PUESTOS).map(([k, v]) => { const m = toldo(v[2], COSAS3[k]); m.visible = false; esc.add(m); return [k, m]; })); this.gente = new Gente(esc, 90, PARTES, 1.1); this.baila = new Gente(esc, 60, FESTEJO, 1.1); this.papel = new Polvo(esc, 140, new T.BoxGeometry(.16, .16, .03), ['#ff4f7b', '#ffcb3d', '#7a4bc2', '#fff4df', '#2f8f9d']);
    this.atiende = Object.fromEntries(Object.keys(PUESTOS).map(k => [k, [0, 1, 2].map(j => Object.assign(mezcla(), { y: .1, j }))])); this.pasea = Array.from({ length: 9 }, () => Object.assign(mezcla(), { x: (Math.random() - .5) * 3, y: .1, z: (Math.random() - .5) * 18, tx: 0, tz: 0 })); this.publico = Array.from({ length: 46 }, (_, i) => Object.assign(mezcla(), { x: (i % 2 ? 1 : -1) * 22, y: .1, z: 12, tx: (Math.random() - .5) * 9, tz: -10 + (i % 8) * .95 + Math.random() * .5, mira: 0 }));
    if (vitrina) { this.o = { ...this.sol }; this.gano = 9; }
  }
  empezar() {
    abrirMesa(`<p class="ayu" id="dice">Tocá un puesto y después un lugar de la plaza</p><div id="piezas"></div><ul id="pistas">${this.van.map(p => `<li>${p[2]}</li>`).join('')}</ul><div class="fil"><button id="probar" class="pri">Abrir la plaza</button><button id="una">Una ayuda</button></div>`, 'plaza');
    for (const [k, [ic, n]] of Object.entries(PUESTOS)) { const b = document.createElement('button'); b.dataset.k = k; b.innerHTML = `<i aria-hidden="true">${ic}</i>${n}`; b.onclick = () => { this.sel = this.sel === k ? null : k; S.nota(440, .1, .1); this.ver(); }; $('piezas').append(b); }
    marcas.hidden = false; this.bot = LUGARES.map((l, i) => { const b = document.createElement('button'); b.className = 'lugar'; b.setAttribute('aria-label', `Lugar ${i + 1}: ${l.tiene.join(', ')}`); b.onclick = () => this.tocar(i); marcas.append(b); return b; });
    $('probar').onclick = () => this.probar(); $('una').onclick = () => { const k = Object.keys(PUESTOS).find(k => this.o[k] !== this.sol[k]); if (!k) return; this.ayudas++; for (const q in this.o) if (this.o[q] === this.sol[k]) delete this.o[q]; this.o[k] = this.sol[k]; this.sel = null; S.sube(); this.ver(); }; this.ver();
  }
  tocar(i) { if (this.gano) return; const hay = Object.keys(this.o).find(k => this.o[k] === i); if (this.sel) { const antes = this.o[this.sel]; if (hay && hay !== this.sel) { if (antes != null) this.o[hay] = antes; else delete this.o[hay]; } this.o[this.sel] = i; this.sel = null; S.bombo(.3); } else if (hay) { this.sel = hay; S.nota(440, .1, .1); } else { $('dice').textContent = 'Primero elegí un puesto de la lista'; return; } this.ver(); }
  ver(prueba) {
    document.querySelectorAll('#piezas button').forEach(b => { b.setAttribute('aria-pressed', this.sel === b.dataset.k); b.classList.toggle('ya', this.o[b.dataset.k] != null); }); this.bot.forEach((b, i) => { const k = Object.keys(this.o).find(k => this.o[k] === i); b.innerHTML = `<span>${LUGARES[i].tiene.map(x => SENAL[x]).join('')}</span>${k ? `<b>${PUESTOS[k][0]}</b>` : '<b>+</b>'}`; b.classList.toggle('con', !!k); b.classList.toggle('on', !!k && this.sel === k); });
    [...$('pistas').children].forEach((l, i) => { l.className = prueba ? cumple(this.o, this.van[i]) ? 'si' : 'no' : ''; }); const n = Object.keys(this.o).length; $('probar').disabled = n < 6; if (!prueba) $('dice').textContent = this.sel ? `${PUESTOS[this.sel][1]}: ¿dónde va?` : n < 6 ? 'Tocá un puesto y después un lugar de la plaza' : 'Está completa. ¿Abrimos?';
  }
  probar() { this.pruebas++; const mal = this.van.filter(p => !cumple(this.o, p)).length; this.ver(1); if (mal) { S.mal(); $('dice').textContent = mal === 1 ? 'Falta resolver un pedido, el que está en rojo' : `Faltan resolver ${mal} pedidos, los que están en rojo`; return; } S.gana(); this.gano = .01; marcas.hidden = true; mesa.hidden = true; avisar('¡Se abre la plaza!', 0, 3); }
  paso(dt) {
    this.t += dt; viento.value = this.t; if (this.gano) this.gano += dt; const G = this.gente;
    for (const k in this.p3) { const m = this.p3[k], i = this.o[k]; m.visible = i != null; if (i == null) { m.k = 0; continue; } const l = LUGARES[i]; m.k = Math.min(1, (m.k || 0) + dt * 4); const e = m.k < 1 ? 1 + Math.sin(m.k * Math.PI) * .18 : 1; m.scale.set(e, m.k * (2 - m.k) || .01, e); m.position.set(l.x, .12, l.z); for (const p of this.atiende[k]) { if (p.j && !this.gano) continue; p.x = l.x + (p.j ? p.j * 1.3 - 2 : .3); p.z = l.z + (p.j ? 1.7 : -1); p.ry = p.j ? 0 : Math.PI; G.poner(p, this.t, false); } }
    for (const p of this.pasea) { if (!caminar(p, dt, 1.5)) { p.tx = (Math.random() - .5) * 2.2; p.tz = (Math.random() - .5) * 20; } G.poner(p, this.t, true); }
    if (this.gano) { for (const p of this.publico) { const a = caminar(p, dt, this.vitrina ? 60 : 6.5); if (a) G.poner(p, this.t, true); else { p.y = .1 + Math.abs(Math.sin(this.t * 4.4 + p.f)) * .22; this.baila.poner(p, this.t, false); } } if (Math.random() < .7) this.papel.tirar((Math.random() - .5) * 14, 7, -12 + Math.random() * 12, 0, -.5, 0, 3, 1.3, 1); if (!this.vitrina) { this.tb = (this.tb || 0) + dt; if (this.tb > .36) { this.tb = 0; S.bombo(.2, (this.nb = (this.nb || 0) + 1) % 2); } } } this.papel.paso(dt); G.listo(); this.baila.listo();
    if (this.vitrina) { const a = Math.sin(this.t * .1) * .4, w = innerWidth, h = innerHeight; cam.position.set(Math.sin(a) * 22, 12, Math.cos(a) * 22 + 2); cam.lookAt(0, w < h ? -5 : 1, -3); } else encajar([[-8, 0, 9.4], [8, 0, 9.4], [-6.4, 0, -12], [6.4, 0, -12]], new T.Vector3(0, LADO() ? 1.5 : 2.6, 1).normalize(), new T.Vector3(0, 0, 0));
    this.luz(new T.Vector3(0, 0, 0)); if (!this.vitrina && !this.gano) LUGARES.forEach((l, i) => enPantalla(this.bot[i], l.x, this.o && Object.values(this.o).includes(i) ? 3.7 : .6, l.z)); if (!this.vitrina) datos([['Puestos en la plaza', `${Object.keys(this.o).length} de 6`]]);
    if (this.gano > 1.6 && !this.vitrina && !this.fin) { this.fin = 1; const M = window.motor; if (anio) { (M.guardado.palabras ||= {})[anio.anio] = 1; M.guardar(); M.pintarHechas(); } const e = lim(3 - this.ayudas - Math.max(0, this.pruebas - 2), 1, 3); ganoOro = guardarEstrellas('plaza', e); festejo('¡La plaza está abierta!', 'Cada puesto encontró su lugar y la gente ya la llenó.', () => final('plaza', e, 'La plaza está abierta', [['Pedidos resueltos', `${this.van.length} de ${this.van.length}`], ['Veces que probaste', this.pruebas], ['Ayudas', this.ayudas]], 'Cada vez que jugás, los pedidos cambian y la plaza se arma distinta.'), anio && M.sigue(anio)); }
  }
}

/* =====================================================================
   4. UN DÍA EN LA COMISIÓN
   ===================================================================== */
class Comision {
  constructor() {
    [this.esc, this.luz] = escena('#cbbd9f'); const esc = this.esc; this.t = 0; this.min = 0; this.bien = this.regular = this.perdidos = 0; this.prox = 1.2; this.act = []; this.cola = mezclar(SUCESOS).slice(0, 15); this.total = this.cola.length;
    const P = [[caja(24, .2, 30), '#d8cfc0', 0, -.02, 0], [caja(3.4, .22, 30), '#625e6e', 0, 0, 0], [caja(24, .22, 2.4), '#625e6e', 0, 0, -4.2], [caja(24, .22, 2.4), '#625e6e', 0, 0, 4.2]]; for (let i = 0; i < 9; i++) P.push([caja(.16, .02, 1.4), '#ffd75a', 0, .12, -13 + i * 3.2]);
    const edif = (x, z, c, h) => { P.push([caja(6, h, 3.6), c, x, h / 2, z - .9], [caja(6.3, .3, 3.9), '#fff1d6', x, h, z - .9]); for (const d of [-2, 0, 2]) P.push([caja(1.1, 1, .1), d ? '#3d4662' : '#5a2f96', x + d, d ? 1.6 : 1, z + .92, 0, 0, 0, 1, d ? 1 : 1.8, 1]); };
    const s = SITIOS; edif(s.escuela[1], s.escuela[2], '#d98f66', 3); edif(s.talleres[1], s.talleres[2], '#e8d3b0', 3.6); edif(s.cocina[1], s.cocina[2], '#ffb52e', 2.4);
    P.push([cil(.45, .36, .5, 10), '#4b4658', s.cocina[1] - 1.8, .5, 2.2], [cil(.4, .4, .06, 10), '#c9702f', s.cocina[1] - 1.8, .78, 2.2], [cil(.45, .36, .5, 10), '#4b4658', s.cocina[1] + 1.8, .5, 2.2], [cil(.4, .4, .06, 10), '#4f9a3c', s.cocina[1] + 1.8, .78, 2.2]);
    P.push([caja(6.4, .22, 4.2), '#c9c9d2', s.terminal[1], 3, s.terminal[2] - .5]); for (const x of [-2.8, 2.8]) for (const z of [-1.8, 1]) P.push([cil(.1, .1, 3, 6), '#8b8794', s.terminal[1] + x, 1.5, s.terminal[2] + z]); [['#2fa35a', -1.6], ['#7a3fc0', 1.6]].forEach(([c, x]) => P.push([caja(1.5, 1.5, 4), c, s.terminal[1] + x, 1.15, s.terminal[2] - .6], [caja(1.52, .5, 3.4), '#27304a', s.terminal[1] + x, 1.5, s.terminal[2] - .6], [cil(.3, .3, 1.6, 10), '#1c1a22', s.terminal[1] + x, .35, s.terminal[2] + .7, 0, 0, Math.PI / 2]));
    P.push([caja(6.6, .24, 5), '#7fa84c', s.plaza[1], .02, s.plaza[2]], [caja(2.6, .6, 1.6), '#5a2f96', s.plaza[1], .4, s.plaza[2] - 1.5], [caja(2.6, 1.7, .15), '#e8486f', s.plaza[1], 1.5, s.plaza[2] - 2.2]); banderines(P, s.plaza[1] - 3, s.plaza[1] + 3, 3, s.plaza[2] - 1.2); esc.add(malla(P, true, matUrbano)); repetir(esc, GEO.arbol, [[s.plaza[1] - 2.6, 0, s.plaza[2] + .4, 1, .42], [s.plaza[1] + 2.7, 0, s.plaza[2] - .2, 2, .4], [-11, 0, -4.6, 0, .5], [11, 0, 4.4, 2, .5], [11, 0, -12, 1, .5]]);
    const a = toldo(azul, [0, 1, 2, 3].flatMap(i => [[cil(.24, .24, .5, 9), '#8fd0f0', -1 + i * .66, 1.25, 0]])); a.position.set(s.agua[1], .1, s.agua[2] - .6); esc.add(a);
    this.gente = new Gente(esc, 90, PARTES, 1.12); this.eq = Object.entries(EQUIPOS).map(([k, v], i) => ({ k, x: -1.2 + (i % 2) * 2.4, z: -1 + (i >> 1) * 2.4, base: [-1.2 + (i % 2) * 2.4, -1 + (i >> 1) * 2.4], g: [0, 1, 2].map(() => Object.assign(mezcla(), { y: .12, edad: 'adulta', silla: false, baston: false, capa: -1, falda: false, e: 1, ropa: new T.Color(v[2]) })) }));
    this.eq.forEach(e => { e.tx = e.x; e.tz = e.z; }); this.vida = Object.entries(SITIOS).flatMap(([k, q]) => Array.from({ length: 5 }, (_, i) => Object.assign(mezcla(), { x: q[1] - 2.4 + i * 1.2, y: .12, z: q[2] + 2.1 + (i % 2) * .6, ry: Math.random() * 6 })));
  }
  empezar() {
    abrirMesa(`<p class="ayu" id="dice">Elegí un equipo y tocá el lugar donde hace falta</p><div id="equipos"></div><p id="suceso" role="status"></p>`, 'comi'); for (const [k, [ic, n, c]] of Object.entries(EQUIPOS)) { const b = document.createElement('button'); b.dataset.k = k; b.style.setProperty('--c', c); b.innerHTML = `<i aria-hidden="true">${ic}</i><b>${n}</b><small></small>`; b.onclick = () => { const e = this.eq.find(e => e.k === k); if (e.va) return; this.sel = this.sel === k ? null : k; S.nota(440, .1, .1); this.ver(); }; $('equipos').append(b); }
    marcas.hidden = false; this.bot = Object.fromEntries(Object.entries(SITIOS).map(([k, v]) => { const b = document.createElement('button'); b.className = 'sitio'; b.innerHTML = `<u></u><b>${v[0]}</b>`; b.onclick = () => this.tocar(k); marcas.append(b); return [k, b]; })); this.ver();
  }
  ver() { document.querySelectorAll('#equipos button').forEach(b => { const e = this.eq.find(e => e.k === b.dataset.k); b.setAttribute('aria-pressed', this.sel === e.k); b.disabled = !!e.va; b.querySelector('small').textContent = e.va ? e.va === 'vuelve' ? 'volviendo' : SITIOS[e.va][0] : 'libre'; }); }
  tocar(k) {
    const s = this.act.find(a => a.d[0] === k); if (!s) { $('suceso').textContent = `${SITIOS[k][0]}: por ahora está todo bien.`; this.foco = null; return; } this.foco = s; if (!this.sel || s.e) { $('suceso').innerHTML = `<b>${SITIOS[k][0]}:</b> ${s.d[2]}${s.e ? ' Ya hay un equipo yendo.' : ' ¿Quién va?'}`; return; }
    const e = this.eq.find(e => e.k === this.sel); e.va = k; e.s = s; s.e = e; e.tx = SITIOS[k][1]; e.tz = SITIOS[k][2] + 2.4; e.obra = 0; this.sel = null; S.bombo(.35); this.ver();
  }
  paso(dt) {
    this.t += dt; if (!this.cerro) this.min += dt * 6.6; const G = this.gente; viento.value = this.t; this.prox -= dt;
    if (this.prox <= 0 && this.cola.length && this.act.length < 4) { const i = this.cola.findIndex(d => !this.act.some(a => a.d[0] === d[0])); if (i >= 0) { const d = this.cola.splice(i, 1)[0], a = { d, v: 24, m: 24 }; this.act.push(a); this.foco = a; this.prox = lerp(6.8, 4.6, 1 - this.cola.length / this.total); S.nota(660, .12, .16); S.nota(880, .16, .16, 'triangle', .1); $('suceso').innerHTML = `<b>${SITIOS[d[0]][0]}:</b> ${d[2]} ¿Quién va?`; } }
    for (const a of [...this.act]) if (!a.e && (a.v -= dt * window.motor.velo()) <= 0) { this.act.splice(this.act.indexOf(a), 1); this.perdidos++; S.mal(); avisar(`${SITIOS[a.d[0]][0]}: no llegó nadie`, 1, 1.8); }
    for (const e of this.eq) { const dx = e.tx - e.x, dz = e.tz - e.z, d = Math.hypot(dx, dz), v = 5.2 * dt, anda = d > .1; if (anda) { /* por la calle: primero hasta el medio, después al lugar */ const cz = Math.abs(dz) > .02 && Math.abs(e.x) < 1.6, medio = Math.abs(dz) > .02 && !cz; let mx = medio ? -Math.sign(e.x) : cz ? 0 : Math.sign(dx), mz = cz ? Math.sign(dz) : 0; e.x += mx * Math.min(v, medio ? Math.abs(e.x) : Math.abs(dx)); e.z += mz * Math.min(v, Math.abs(dz)); e.ry = Math.atan2(-mx, -mz); }
      else if (e.s) { e.obra += dt; const bien = e.s.d[1] === e.k, tarda = bien ? 2 : 6; e.s.obra = e.obra / tarda; if (e.obra >= tarda) { this.act.splice(this.act.indexOf(e.s), 1); bien ? this.bien++ : this.regular++; S.sube(); avisar(e.s.d[3], 0, 2); if (this.foco === e.s) $('suceso').textContent = bien ? 'Resuelto: era justo su tarea.' : 'Resuelto, aunque tardaron: no era su tarea.'; e.s = null; e.va = 'vuelve'; [e.tx, e.tz] = e.base; this.ver(); } } else if (e.va) { e.va = null; this.ver(); }
      e.g.forEach((p, i) => { const r = e.ry || 0; p.x = e.x + (anda ? Math.sin(r) * i * .85 + Math.cos(r) * (i % 2) * .4 : (i - 1) * .75); p.z = e.z + (anda ? Math.cos(r) * i * .85 : (i % 2) * .5); p.ry = anda ? r : e.s ? 0 : Math.PI; G.poner(p, this.t, anda || !!e.s); }); }
    for (const p of this.vida) if (this.cerro) salta(this, p, .12); else G.poner(p, this.t, false); G.listo(); if (this.cerro) festejar(this, dt, -6); encajar([[-9, 0, 12], [9, 0, 12], [-9, 3.4, -10.5], [9, 3.4, -10.5]], new T.Vector3(0, 1.35, 1).normalize(), new T.Vector3(0, 0, 0)); this.luz(new T.Vector3(0, 0, 0));
    for (const [k, b] of Object.entries(this.bot)) { const q = SITIOS[k], a = this.act.find(a => a.d[0] === k); enPantalla(b, q[1], a ? 3.4 : 2.2, q[2] + (a ? 0 : 1.6)); b.className = `sitio${a ? a.e ? ' va' : a.v < 8 ? ' ya ay' : ' ay' : ''}${this.foco === a && a ? ' foco' : ''}`; b.firstChild.textContent = a ? a.e ? '🙌' : '❗' : ''; b.style.setProperty('--p', a ? a.e ? a.obra || 0 : a.v / a.m : 0); }
    datos([['Hora', reloj(480 + this.min), null], ['Resueltos', this.bien + this.regular], ['Por venir', this.cola.length]]);
    if (!this.cola.length && !this.act.length && !this.cerro && this.eq.every(e => !e.va)) { const r = (this.bien + this.regular * .6) / this.total, e = r > .84 ? 3 : r > .55 ? 2 : 1; ganoOro = guardarEstrellas('comision', e); cierre(this, '¡Terminó el día!', `Pasaron ${this.total} cosas y la comisión resolvió ${this.bien + this.regular}.`, () => final('comision', e, 'Terminó el día', [['Resueltos por el equipo justo', this.bien], ['Resueltos por otro equipo', this.regular], ['No llegaron a tiempo', this.perdidos], ['Hora', reloj(480 + this.min)]], 'A la noche, la comisión se junta, repasa el día y prepara el siguiente.')); }
  }
}

/* =====================================================================
   5. PEGATINA DE MADRUGADA (2016): el primer paro nacional de mujeres
   ===================================================================== */
const AFICHES16 = [['PARO NACIONAL', 'DE MUJERES'], ['19 DE OCTUBRE', 'NOSOTRAS PARAMOS'], ['NI UNA MENOS'], ['VIVAS', 'NOS QUEREMOS'], ['SI NUESTRAS VIDAS NO', 'VALEN, PRODUZCAN', 'SIN NOSOTRAS'], ['MIÉRCOLES', 'NEGRO'], ['SI TOCAN A UNA', 'RESPONDEMOS TODAS'], ['BASTA DE', 'FEMICIDIOS'], ['EL ESTADO', 'ES RESPONSABLE'], ['NO A LA VIOLENCIA', 'DE GÉNERO']];
const ANCHO = 9.4, TOTAL16 = 10;
class Pegatina {
  constructor() {
    const esc = this.esc = new T.Scene(); this.luz = ambiente(esc, { cielo: ['#080c26', '#4a3a6a', '#1a1f48'], sol: '#93a6e6', niebla: '#1d2040', suelo: ['#22243c', '#2c2f4a'] }); this.luz.sol.intensity = .75; esc.traverse(o => { if (o.isHemisphereLight) this.amb = o; }); this.amb.intensity = .62;
    this.t = 0; this.min = 0; this.i = 0; this.p = 0; this.px = 0; this.mojados = 0; this.pasa = 3.2; this.lluvia = 0; this.pl = 9; const P = [[caja(260, .2, 60), '#3d3a4e', 40, -.14, 26], [caja(260, .3, 4), '#8d8797', 40, 0, 1.8], [caja(260, .34, .2), '#c9c4cf', 40, .02, 3.9]], cs = ['#a8644a', '#6f7f95', '#b98a5a', '#7d6a8a', '#9a5a5f', '#5f8580'];
    for (let k = -2; k < TOTAL16 + 3; k++) { const x = k * ANCHO, h = 5 + (k * 7 % 5 + 5) % 5 * .6; P.push([caja(ANCHO - .1, h, 5), cs[(k + 6) % 6], x, h / 2, -2.7], [caja(ANCHO, .35, 5.3), '#d8cfc0', x, h, -2.7], [caja(1.5, 2.7, .1), '#2b2540', x + 3.4, 1.5, -.16], [caja(1.6, 1.4, .1), k % 3 ? '#1c2036' : '#ffd98a', x - 3.3, 2.5, -.16], [caja(3.5, 2.6, .06), '#d9d0c0', x, 2.05, -.17]); if (k % 2) P.push([cil(.08, .1, 5.4, 6), '#2b2a38', x + 4.6, 2.7, 3.4], [caja(.4, .16, 1.3), '#2b2a38', x + 4.6, 5.4, 2.9], [bola(.24), '#ffe6a3', x + 4.6, 5.25, 2.4]); }
    for (let k = 0; k < 16; k++) P.push([cil(.8 + k % 3 * .4, .8 + k % 3 * .4, .03, 12), '#5b6b95', -12 + k * 7.3, -.02, 5.6 + k % 3 * 1.5]); esc.add(malla(P, true, matUrbano));
    this.farol = new T.PointLight('#ffd28a', 34, 15, 1.6); this.auto = malla([[caja(4.2, .7, 1.8), '#b3202e', 0, .8, 0], [caja(2.1, .62, 1.6), '#1f2531', -.1, 1.45, 0], [caja(.1, .22, .4), '#fff7cf', 2.12, .85, .6], [caja(.1, .22, .4), '#fff7cf', 2.12, .85, -.6], ...[-1.3, 1.3].flatMap(x => [-.8, .8].map(z => [cil(.38, .38, .3, 12), '#15131c', x, .38, z, Math.PI / 2]))]); this.faro = new T.PointLight('#fff2c4', 0, 22, 1.3); esc.add(this.farol, this.auto, this.faro); this.auto.visible = false;
    this.af = Array.from({ length: TOTAL16 }, (_, k) => { const m = letrero(AFICHES16[k % AFICHES16.length], 3.1, 2.2, ['#7a3fc0', '#e8486f', '#1f8f4d', '#ffcb3d', '#2b1450'][k % 5], k % 5 === 3 ? '#33204f' : '#fffdf6', '#fffdf6', 1); m.geometry.translate(0, -1.1, 0); m.material.emissive = new T.Color('#ffffff'); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = .32; m.position.set(k * ANCHO, 3.15, -.1); m.scale.y = .001; esc.add(m); return m; });
    this.gente = new Gente(esc, 40); this.pega = new Gente(esc, 6, FESTEJO); this.eq = [0, 1, 2, 3].map(i => Object.assign(mezcla(), { x: (i - 1.5) * 1.05, y: .15, z: 1.3 + (i % 2) * .5, edad: 'adulta', silla: false, baston: false, capa: -1, e: 1 })); this.agua = new Polvo(esc, 200, new T.BoxGeometry(.03, .9, .03), ['#aebbe6', '#d5defa'], true); this.sal = new Polvo(esc, 60, bola(.12, 0), ['#8fb0e8', '#cfe0ff']);
  }
  empezar() { abrirMesa('<p class="ayu" id="dice">Mantené apretado para pegar</p><div class="barra"><i id="prog"></i></div><button id="pegar">PEGAR</button>', 'pega'); const b = $('pegar'), v = x => e => { e.preventDefault(); if (x) b.setPointerCapture?.(e.pointerId); this.ap = x; b.classList.toggle('on', x); }; b.addEventListener('pointerdown', v(true)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, v(false)); }
  paso(dt) {
    this.t += dt; const V = window.motor.velo(), K = window.motor.K; if (!this.cerro) this.min += dt * V; const x = this.i * ANCHO, llega = Math.abs(this.px - x) < .06, ap = (this.ap || K.acc) && !this.cerro; this.px = llega ? x : this.px + Math.sign(x - this.px) * Math.min(Math.abs(x - this.px), 7.4 * dt); let dice = 'Mantené apretado para pegar';
    /* chaparrones: si soltás, el engrudo se lava */
    this.pl -= dt; if (this.pl < 0) { if (this.lluvia) { this.lluvia = 0; this.pl = 11 + Math.random() * 6; } else { this.lluvia = 1; this.pl = 4.5; if (!this.cerro) avisar('¡Chaparrón! Si soltás, se lava', 1, 1.8); } } for (let i = 0; i < (this.lluvia ? 9 : 2); i++) this.agua.tirar(this.px + (Math.random() - .5) * 22, 9, Math.random() * 9, -1.4, -19, 0, .55, 1);
    /* autos: salpican. Hay que soltar hasta que pasen */
    if (!this.a && !this.cerro) { this.pasa -= dt; if (this.pasa < 0 && llega) { const d = Math.random() < .5 ? 1 : -1; this.a = { d, x: this.px - d * 34, ok: 0 }; S.bocina(); avisar(d > 0 ? '¡Viene un auto por la izquierda!' : '¡Viene un auto por la derecha!', 1, 1.5); } }
    if (this.a) { const a = this.a; a.x += a.d * 17.5 * dt; this.auto.visible = true; this.auto.position.set(a.x, 0, 6.6); this.auto.rotation.y = a.d > 0 ? 0 : Math.PI; this.faro.position.set(a.x + a.d * 4, 1.6, 4.4); this.faro.intensity = 60; const c = (a.x - this.px) * a.d; if (c > -12 && c < 3) dice = '¡Soltá, que salpica!'; if (!a.ok && c > -1.6) { a.ok = 1; for (let i = 0; i < 34; i++) this.sal.tirar(a.x, .4, 5.4, (Math.random() - .5) * 7, 4 + Math.random() * 4, -5 - Math.random() * 4, .9, 1, 12); if (ap && llega && this.p > .02) { this.p = 0; this.mojados++; S.mal(); avisar('¡Splash! Se mojó el afiche', 1, 1.5); } } if (c > 26) { this.a = null; this.auto.visible = false; this.faro.intensity = 0; this.pasa = 2.4 + Math.random() * 3.4; } }
    if (llega && !this.cerro) { if (ap) { this.p += dt / (this.lluvia ? 3.6 : 2.3); if ((this.br = (this.br || 0) + dt) > .22) { this.br = 0; S.nota(180 + Math.random() * 60, .07, .1); } } else if (this.lluvia) this.p = Math.max(0, this.p - dt * .16); this.af[this.i].scale.y = Math.max(.001, Math.min(1, this.p)); if (this.p >= 1) { this.p = 0; this.i++; S.sube(); if (this.i < TOTAL16) avisar(`¡Pegado! Van ${this.i}`, 0, 1); } } else if (!this.cerro) dice = 'Corriendo a la próxima pared…';
    if (!this.cerro) { if ($('dice').textContent !== dice) $('dice').textContent = dice; $('prog').style.width = Math.min(1, this.p) * 100 + '%'; }
    const w = this.cerro ? 1 : this.min / 100, G = this.gente; this.amb.intensity = lerp(.62, 1.5, w * w); this.luz.sol.intensity = lerp(.75, 2, w * w); this.farol.position.set(this.px + 1, 4.8, 4.2); this.eq.forEach((p, i) => { p.x = this.px + (i - 1.5) * 1.05; p.y = .15; const anda = !llega; p.ry = anda ? -Math.PI / 2 : 0; if (this.cerro) { p.ry = Math.PI; salta(this, p, .15); } else if (!anda && ap && (i === 1 || i === 2)) { p.z = .75; this.pega.poner(p, this.t, false); } else { p.z = 1.3 + (i % 2) * .5; G.poner(p, this.t, anda); } }); G.listo(); this.pega.listo(); this.agua.paso(dt); this.sal.paso(dt); if (this.cerro) festejar(this, dt, -1);
    const lejos = this.cerro ? 7 : 0; encajar([[this.px - 3.3 - lejos, 0, 1], [this.px + 3.3 + lejos, 0, 1], [this.px, 5.2, 0]], new T.Vector3(0, .2, 1).normalize(), new T.Vector3(this.px, 2.2, 0)); this.luz(new T.Vector3(this.px, 0, 0));
    datos([V ? ['Hora (amanece 6:30)', `0${4 + ((50 + this.min) / 60 | 0)}:${String((50 + this.min) % 60 | 0).padStart(2, '0')}`, null, this.min > 80] : ['Ritmo', 'Tranqui'], ['Afiches', `${this.cerro ? this.van : this.i}/${TOTAL16}`], ['Mojados', this.mojados]]);
    if (!this.cerro && (this.i >= TOTAL16 || this.min >= 100)) { const n = this.van = this.i, e = n >= TOTAL16 && this.mojados < 3 ? 3 : n >= 7 ? 2 : 1; ganoOro = guardarEstrellas('pegatina', e); this.i = Math.min(this.i, TOTAL16 - 1); this.px = Math.min(this.px, (TOTAL16 - 1) * ANCHO); this.auto.visible = false; this.a = null; this.faro.intensity = 0; cierre(this, n >= TOTAL16 ? '¡La cuadra entera empapelada!' : '¡Amaneció!', `Pegaron ${n} afiches. A la mañana, todo el barrio sabe que hay paro.`, () => final('pegatina', e, 'Pegatina terminada', [['Afiches pegados', `${n} de ${TOTAL16}`], ['Afiches mojados', this.mojados]], '')); }
  }
}

/* =====================================================================
   6. LA BANDERA Y EL VIENTO (2018): Trelew y el aborto legal
   ===================================================================== */
/* [desde qué parte del camino, texto, fuerza del viento] */
const ANIO18 = [[0, '13 de junio. Vigilia frente al Congreso.', .75], [.17, '14 de junio. Diputados le da media sanción a la ley.', .55], [.36, '8 de agosto. Llueve, y el Senado debate toda la noche.', 1.2], [.55, 'Madrugada del 9. El Senado la rechaza: 38 contra 31.', 1.5], [.74, 'Octubre. Trelew se llena de pañuelos verdes.', .85], [.9, '¡Ya se ve el escenario!', .6]];
class Bandera {
  constructor() {
    const R = NIVELES.find(n => n.anio === 1992).ruta, esc = this.esc = new T.Scene(); this.luz = ambiente(esc, { ...R, cielo: ['#3f86d8', '#f6e3c2', '#a9cfee'], lluvia: null }); this.t = 0; this.s = 0; this.a = 0; this.va = 0; this.soltadas = 0; this.raf = 0; this.prox = 2.5; this.pausaT = 0; this.k = -1;
    const P = [[caja(400, .2, 400), '#cdb27e', 0, -.14, -60], [caja(13, .1, 400), '#6b6470', 0, -.05, -60]]; esc.add(malla(P, false, matUrbano)); this.cosas = []; const pone = (m, x, z) => { m.position.set(x, 0, z); esc.add(m); this.cosas.push(m); };
    for (let i = 0; i < 14; i++) pone(malla([[caja(.24, .04, 3), '#ffe08a', 0, .03, 0]], false), 0, 16 - i * 8); for (let i = 0; i < 16; i++) { const l = i % 2 ? 1 : -1; pone(i % 4 < 2 ? malla([[caja(5, 2.8, 5), ['#d98f66', '#e8d3b0', '#8fb0c0', '#c9705a'][i / 2 % 4 | 0], 0, 1.4, 0], [caja(5.4, .3, 5.4), '#8b8794', 0, 2.9, 0], [caja(1, 1.9, .1), '#5a2f96', -.9, .95, 2.52], [caja(1.2, 1, .1), '#3d4662', 1.1, 1.6, 2.52]]) : malla(Array.from({ length: 6 }, (_, q) => [new T.ConeGeometry(.5, .8, 6), ['#b9a45a', '#a8954f', '#8f9a5a'][q % 3], (q % 3 - 1) * 1.6, .35, (q / 3 | 0) * 1.5])), l * (11.5 + i % 3 * 1.4), 14 - i * 7); }
    this.g = new T.Group(); esc.add(this.g); this.ban = letrero(['ABORTO LEGAL', 'SEGURO Y GRATUITO'], 8.6, 2.5, '#1f8f4d', '#fffdf6', '#fffdf6', 1); this.ban.geometry.dispose(); this.ban.geometry = new T.PlaneGeometry(8.6, 2.5, 26, 6); ondear(this.ban.material, 'transformed.z += sin(position.x * 1.5 + uT * 5.) * .16 + sin(position.x * 3.3 - uT * 7.) * .07;'); this.ban.position.set(0, 1.62, .95); const palos = malla([-4.3, 4.3].map(x => [cil(.06, .06, 3.4, 6), '#7a5a42', x, 1.7, .9])); this.g.add(this.ban, palos);
    this.gente = new Gente(esc, 90); this.lleva = Array.from({ length: 6 }, () => mezcla()); this.sigue = Array.from({ length: 44 }, (_, i) => Object.assign(mezcla(), { dx: (i % 8 - 3.5) * 1.35 + (Math.random() - .5) * .5, dz: -2 - (i / 8 | 0) * 1.6 - Math.random() * .6 })); [...this.lleva, ...this.sigue].forEach((p, i) => { if (i % 3 === 0) p.ropa = new T.Color('#2fa35a'); if (i < 6) Object.assign(p, { edad: 'adulta', silla: false, baston: false, capa: -1, e: 1.06 }); });
    this.pan = new T.InstancedMesh(new T.ConeGeometry(.26, .42, 3).rotateX(Math.PI).scale(1, 1, .4), new T.MeshLambertMaterial({ color: '#1fa04f' }), 60); this.pan.frustumCulled = false; esc.add(this.pan); this.tierra = new Polvo(esc, 120, bola(.13, 0), ['#d9bf8a', '#efe0bd', '#c9a86a']); this.o = new T.Object3D();
  }
  empezar() { const K = window.motor.K; abrirMesa('<p id="fecha" role="status"></p><div class="nivelito"><i id="burb"></i></div><div class="fil dos"><button data-k="izq">◀ Tirá</button><button data-k="der">Tirá ▶</button></div>', 'band'); mesa.querySelectorAll('[data-k]').forEach(b => { const v = x => e => { e.preventDefault(); K[b.dataset.k] = x; b.classList.toggle('on', !!x); }; b.addEventListener('pointerdown', v(1)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, v(0)); }); }
  paso(dt) {
    this.t += dt; viento.value = this.t; const K = window.motor.K, V = window.motor.velo(), dir = (K.der || 0) - (K.izq || 0); let i = 0; while (i < ANIO18.length - 1 && this.s >= ANIO18[i + 1][0]) i++; if (i !== this.k && !this.cerro) { this.k = i; $('fecha').textContent = ANIO18[i][1]; $('fecha').classList.remove('nueva'); void $('fecha').offsetWidth; $('fecha').classList.add('nueva'); S.nota(520, .2, .14); }
    const fuerza = ANIO18[i][2] * (V === 0 ? .4 : V > 1 ? 1.3 : 1); if (!this.cerro) {
      if (this.pausaT > 0) { this.pausaT -= dt; this.a = lerp(this.a, 0, 1 - Math.exp(-6 * dt)); this.va = 0; } else {
        this.prox -= dt; if (this.prox < 0) { this.d = Math.random() < .5 ? 1 : -1; this.raf = 1.5; this.prox = 3.4 + Math.random() * 2.2; avisar(this.d > 0 ? 'Ráfaga ▶' : '◀ Ráfaga', 1, 1); S.nota(160, .7, .12, 'sawtooth'); } this.raf -= dt; const v = this.raf > 0 && this.raf < 1.2 ? this.d * 1.5 * fuerza : Math.sin(this.t * .9) * .35 * fuerza;
        this.va += (v + this.a * .8 + dir * 3.2) * dt; this.va *= Math.exp(-1.5 * dt); this.a += this.va * dt; this.s += dt / 62; if (this.raf > 0) for (let q = 0; q < 3; q++) this.tierra.tirar(-this.d * 11 + Math.random() * 4, .3 + Math.random() * 3.4, Math.random() * 6 - 2, this.d * (15 + Math.random() * 7), .5, 0, 1.3, .9);
        if (Math.abs(this.a) > 1) { this.soltadas++; this.pausaT = 1.5; S.mal(); avisar('¡Se soltó una punta! Se suman más manos', 1, 1.8); if (this.lleva.length < 10) this.lleva.push(Object.assign(mezcla(), { edad: 'adulta', silla: false, baston: false, capa: -1 })); } }
      $('burb').style.left = 50 + this.a * 46 + '%'; $('burb').classList.toggle('mal', Math.abs(this.a) > .62); } else this.a = lerp(this.a, 0, 1 - Math.exp(-4 * dt));
    this.g.rotation.z = -this.a * .3; this.g.position.set(this.a * 1.5, 0, 0); const anda = !this.cerro; for (const m of this.cosas) if (anda) { m.position.z -= 4.2 * dt; if (m.position.z < -98) m.position.z += 112; } this.tierra.paso(dt);
    const G = this.gente, n = this.lleva.length; let q = 0; const paño = p => { if (q > 58) return; this.o.position.set(p.x, p.y + 1.3 * p.e, p.z + .3); this.o.scale.setScalar(p.e); this.o.updateMatrix(); this.pan.setMatrixAt(q++, this.o.matrix); };
    this.lleva.forEach((p, k) => { p.x = this.a * 1.5 + (k - (n - 1) / 2) * 8 / (n - 1); p.z = .2; p.y = 0; p.ry = Math.PI - this.a * .5; this.cerro ? salta(this, p, 0) : G.poner(p, this.t, true); }); this.sigue.forEach((p, k) => { p.x = p.dx + this.a * .5; p.z = p.dz; p.y = 0; p.ry = Math.PI; if (this.cerro) salta(this, p, 0); else G.poner(p, this.t, true); if (k % 4 && !p.silla) paño(p); }); this.pan.count = q; this.pan.instanceMatrix.needsUpdate = true; G.listo(); if (this.cerro) festejar(this, dt, -5);
    encajar([[-5.4, 0, 1], [5.4, 0, 1], [0, 4.6, 0]], new T.Vector3(0, .26, 1).normalize(), new T.Vector3(0, 1.6, 0)); this.luz(new T.Vector3(0, 0, -4)); datos([['Camino', `${Math.min(100, this.s * 100 | 0)}%`], ['Manos', n], ['Se soltó', this.soltadas]]);
    if (this.s >= 1 && !this.cerro) { const f = this.soltadas, e = f < 3 ? 3 : f < 7 ? 2 : 1; ganoOro = guardarEstrellas('bandera', e); cierre(this, '¡La bandera llegó!', 'Ese año no fue ley. Dos años después, en la madrugada del 30 de diciembre de 2020, sí.', () => final('bandera', e, 'La bandera llegó', [['Veces que se soltó', f], ['Manos que la sostuvieron', n]], '')); }
  }
}

/* =====================================================================
   PORTADA, EXPLICACIÓN Y CIERRE
   ===================================================================== */
const LISTA = {
  viandas: { n: 'Las viandas', ic: '🥪', c: Viandas, corto: 'Atendé la fila antes de que empiecen los talleres.', h: ['Leé qué pide cada persona y tocá <b>un plato y un postre</b>.', 'Abajo de cada comida dice qué tiene: carne, gluten, lácteos o maní.', 'Lo que <b>sirve para todxs</b> está contado: guardalo para quien no puede comer otra cosa.', 'Los talleres empiezan a las 14.'] },
  agua: { n: 'Los puntos de hidratación', ic: '🚰', c: Agua, corto: 'Llevá la marcha de un punto de agua al otro.', h: ['Hace calor y el <b>agua baja</b> todo el tiempo.', 'Acercate a las sombrillas azules, a un lado o al otro de la calle, para que la columna tome agua.', 'Si se termina, la gente para a descansar. En el camino también podés sumar grupos de las veredas.', tactil ? 'Te movés con las flechas y agitás con el botón del centro.' : 'Te movés con ← y →, y agitás con Espacio.'] },
  plaza: { n: 'La plaza político cultural', ic: '🎪', c: Plaza, corto: 'Ubicá los seis puestos según lo que pide cada uno.', h: ['Hay <b>seis puestos y seis lugares</b>. Cada lugar tiene algo distinto:', '🎤 al lado del escenario · 🌳 sombra · 🔌 enchufe · 🚰 agua · 🚌 sobre la calle', 'Tocá un puesto y después el lugar donde va. Las pistas te dicen qué necesita cada uno.', 'No hay reloj: pensalo tranqui.'] },
  comision: { n: 'Un día en la comisión', ic: '📋', c: Comision, corto: 'Mandá al equipo justo adonde hace falta.', h: ['Tenés cuatro equipos: <b>cocina, salud, logística y cuidados</b>.', 'Cuando aparece un ❗, leé qué pasa, elegí un equipo y tocá el lugar.', 'Si va el equipo justo, lo resuelve rápido. Si va otro, también, pero tarda más.', 'El aro muestra cuánto tiempo queda.'] },
  pegatina: { n: 'Pegatina de madrugada', ic: '🪣', c: Pegatina, calle: 1, corto: 'Pegá los afiches del paro antes de que amanezca.', h: ['Volvieron del Encuentro de Rosario y en pocos días hay <b>paro nacional de mujeres</b>. Hay que empapelar la cuadra.', '<b>Mantené apretado</b> el botón para pegar cada afiche.', 'Cuando viene un auto, <b>soltá</b>: si pasa mientras pegás, te salpica y se arruina.', 'Si llueve, el afiche se lava cuando soltás.'] },
  bandera: { n: 'La bandera y el viento', ic: '💚', c: Bandera, calle: 1, corto: 'Sostené la bandera del aborto legal contra el viento.', h: ['2018 fue el año del <b>aborto legal</b>. En Trelew sopla el viento patagónico y hay que llevar entera una bandera enorme.', 'El viento la empuja: <b>tirá para el otro lado</b> hasta enderezarla.', 'Antes de cada ráfaga vas a ver de qué lado viene.', 'En el camino pasan las fechas de ese año. Las más difíciles soplan más fuerte.'] },
};
let actual = '';
function inicio() { limpiar(); cerrar(); actual = ''; $('hud').hidden = true; $('elige').hidden = false; poner(Object.assign(new Plaza(1), { demo: true })); const g = window.motor.guardado.comi || {}; document.querySelectorAll('#cartas button').forEach(b => { b.querySelector('em').textContent = g[b.dataset.k] ? '★'.repeat(g[b.dataset.k]) : ''; }); }
const salir = () => anio ? window.motor.menu() : inicio();
function abrir(k, n = null) {
  ganoOro = false; S.ini(); limpiar(); anio = n; actual = k; window.motor.fijarEpoca(n); const L = LISTA[k], j = new L.c(); j.pausa = pausa; poner(j); if ($('elige')) $('elige').hidden = true; $('menu').hidden = true; $('hud').hidden = false; j.empezar(); j.paso(.0001);
  panel(`${n ? `<p class="eta">${window.motor.numAv(n)} · ${n.sede} ${n.anio}</p>` : ''}<h2>${L.n}</h2>${n && !L.calle ? '<p>Hoy no viajás: <b>te toca recibir</b>. Sos parte de la comisión organizadora.</p>' : ''}${L.h.map(t => `<p>${t}</p>`).join('')}${k === 'plaza' ? '' : window.motor.ritmoHTML()}<div class="botones"><button class="pri" id="bSeguir">Empezar</button><button id="bSalir">Volver</button></div>`, 'bSeguir', k === 'plaza' ? 'mujer' : k === 'agua' ? 'moch' : k === 'viandas' ? 'cartel' : k === 'bandera' ? 'cartel' : ''); window.motor.ritmoListo(); $('caja').scrollTop = 0; $('bSeguir').onclick = cerrar; $('bSalir').onclick = salir;
}
function pausa() { if (!$('panel').hidden) return; panel(`<h2>Pausa</h2><p>${LISTA[actual].corto}</p><div class="botones"><button class="pri" id="bSeguir">Seguir</button><button id="bRe">Empezar de nuevo</button><button id="bSalir">${anio ? 'Salir al menú' : 'Otros juegos'}</button></div>`, 'bSeguir'); $('bSeguir').onclick = cerrar; $('bRe').onclick = () => abrir(actual, anio); $('bSalir').onclick = salir; }
function final(k, e, t, filas, nota) {
  S.gana(); if (guardarEstrellas(k, e)) ganoOro = true; mesa.hidden = marcas.hidden = $('globo').hidden = true;
  if (anio) return finAnio(k, e, t, filas);
  const ks = Object.keys(LISTA), s = ks[ks.indexOf(k) + 1]; panel(`${estrellas(e)}<h2>${t}</h2><ul>${filas.map(([a, b]) => `<li class="res">${a} <span class="num">${b}</span></li>`).join('')}</ul><p>${nota}</p><div class="botones">${s ? `<button class="pri" id="bSig">Probar «${LISTA[s].n}»</button>` : ''}<button id="bRe"${s ? '' : ' class="pri"'}>Jugar de nuevo</button><button id="bSalir">Otros juegos</button><a class="bot" href="${PRINCIPAL}" target="_blank" rel="noopener">Ir al recorrido completo</a></div>`, s ? 'bSig' : 'bRe'); if (s) $('bSig').onclick = () => abrir(s); $('bRe').onclick = () => abrir(k); $('bSalir').onclick = inicio;
}
/* cierre dentro del recorrido: resultado, un poco de historia y el año que sigue */
function finAnio(k, e, t, filas) {
  const n = anio, M = window.motor, d = PALABRAS[n.anio], s = M.sigue(n); (M.guardado.palabras ||= {})[n.anio] = 1; M.guardar(); M.pintarHechas();
  panel(`${estrellas(e)}<h2>${t}</h2><ul>${filas.map(([a, b]) => `<li class="res">${a} <span class="num">${b}</span></li>`).join('')}</ul><h3>${n.sede} ${n.anio}</h3><p>${d.dato}</p><p class="fte">${d.mas ? 'Fuentes' : 'Fuente'}: ${[d.fuente, ...(d.mas || [])].map(([a, u]) => `<a href="${encodeURI(u)}" target="_blank" rel="noopener">${a}</a>`).join(', ')}. Las situaciones del juego son ficción.</p>${M.premioDe(n)}${ganoOro ? M.avisoDorada() : ''}${M.loQueSigue(n)}<div class="botones">${s ? `<button class="pri" id="bSig">Seguir a ${s.anio}</button>` : ''}<button id="bRe">Jugar de nuevo</button><button id="bSalir">Menú</button></div>`, 'bSig'); $('caja').scrollTop = 0;
  if (s) $('bSig').onclick = () => M.seguir(s); $('bRe').onclick = () => abrir(k, n); $('bSalir').onclick = salir;
}
if (window.PRUEBA) {
  try { window.motor.guardado.comi = JSON.parse(localStorage.getItem('rumbo-comision') || '{}'); } catch {}
  $('cartas').innerHTML = Object.entries(LISTA).map(([k, l]) => `<button data-k="${k}"><i aria-hidden="true">${l.ic}</i><span><b>${l.n}</b>${l.corto}</span><em></em></button>`).join(''); document.querySelectorAll('#cartas button').forEach(b => { b.onclick = () => abrir(b.dataset.k); });
  $('bPausa').onclick = pausa; window.motor.letra.then(inicio);
}
window.comision = { abrir, inicio, limpiar, Agua, cumple, armarPistas, ORDENES, get j() { return window.motor.J; } };
}