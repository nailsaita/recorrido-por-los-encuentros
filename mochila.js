/* =====================================================================
   LA MOCHILA — se usa en las rutas que tengan "mochila" en niveles.js
   cosas:     [ícono, nombre, y lo que dice alguien cuando te la pide]
   problemas: con = la cosa que lo resuelve · opciones: b botón, s explicación, r resultado
              con (otra cosa que ayuda), min minutos, nafta, gente (se suman o se bajan)
   ===================================================================== */
window.COSAS = {
  mate: ['🧉', 'Mate y termo', 'Un grupo de estudiantes viaja sin nada para tomar.'],
  botiquin: ['🩹', 'Botiquín', 'En otro micro llevan a unx compañerx mayor y salieron sin remedios.'],
  bolsa: ['🛏️', 'Bolsa de dormir', 'Tres compañerxs se sumaron a último momento y no tienen en qué dormir.'],
  abrigo: ['🧥', 'Abrigo de más', 'Tres compañerxs salieron con lo puesto y hace mucho frío.'],
  comida: ['🥪', 'Vianda para compartir', 'Un grupo viene viajando desde anoche y todavía no comió.'],
  herramientas: ['🔧', 'Herramientas', 'El micro de al lado no arranca y nadie tiene con qué arreglarlo.'],
  lapices: ['🖍️', 'Lápices y juguetes', 'En otro micro hay cuatro infancias que ya no saben qué hacer.'],
  toallitas: ['🩸', 'Toallitas', 'Unx compañerx pregunta si alguien tiene. La farmacia está cerrada.'],
  pintura: ['🎨', 'Pintura y tela', 'Un grupo de Córdoba quiere hacer su bandera y no tiene con qué.'],
  mapa: ['🗺️', 'Mapa de rutas', 'La chofer de otro micro nunca hizo este camino.'],
  cospeles: ['🪙', 'Cospeles', 'Varixs compañerxs necesitan llamar a sus casas y nadie tiene cospeles.'],
  cancionero: ['🎶', 'Cancionero', 'Un grupo viaja por primera vez y quiere aprenderse los cantitos.'],
};
window.PROBLEMAS = [
  { con: 'abrigo', t: 'Se rompió la calefacción', x: 'Es junio, está helando y los vidrios ya se empañaron.', si: ['Repartir el abrigo', 'Alcanza para quienes más frío tienen.', 'Con abrigo para todxs, el frío pasó'],
    op: [{ con: 'mate', b: 'Hacer correr el mate caliente', s: 'Ayuda, pero hay que parar a cargar agua: 10 minutos.', min: 10, r: 'Un mate caliente y a seguir' }, { b: 'Buscar un taller', s: 'La arreglan, pero tarda 40 minutos.', min: 40, r: 'Calefacción arreglada' }, { b: 'Seguir con frío', s: 'Dos compañerxs se bajan en el próximo pueblo.', gente: -2, r: 'Dos compañerxs se bajaron' }] },
  { con: 'bolsa', t: 'No alcanzan los colchones', x: 'Desde Tucumán avisan que llegó más gente de la esperada a la escuela donde van a dormir.', si: ['Ofrecer la bolsa de dormir', 'Entran dos si se juntan.', 'Esta noche duermen todxs'],
    op: [{ con: 'abrigo', b: 'Armar camas con los abrigos', s: 'No es un hotel, pero sirve.', min: 5, r: 'Camas improvisadas, y listo' }, { b: 'Pedir colchones en un club', s: 'Hay que desviarse: 30 minutos y algo de nafta.', min: 30, nafta: 8, r: 'El club les prestó colchones' }, { b: 'Arreglarse al llegar', s: 'Dos compañerxs prefieren no seguir.', gente: -2, r: 'Dos compañerxs se volvieron' }] },
  { con: 'lapices', t: 'Las infancias no dan más', x: 'Son muchas horas de viaje. Hay tres peleando en el pasillo y una que llora.', si: ['Sacar los lápices y los juguetes', 'Van a dibujar su propia bandera.', 'Silencio total: están dibujando'],
    op: [{ con: 'cancionero', b: 'Cantar con ellas', s: 'Se aprenden tres cantitos.', min: 5, r: 'Ahora cantan más fuerte que nadie' }, { b: 'Parar en una plaza', s: 'Corren un rato: 25 minutos.', min: 25, r: 'Volvieron cansadas y contentas' }, { b: 'Que las cuide siempre la misma madre', s: 'Se enoja, con razón, y se baja con una amiga.', gente: -2, r: 'Se bajaron dos. Cuidar es de todxs' }] },
  { con: 'botiquin', t: 'Unx compañerx se descompuso', x: 'Tantas curvas le cayeron mal y no se siente bien.', si: ['Abrir el botiquín', 'Entre quienes viajan hay una enfermera.', 'Ya se siente mejor'],
    op: [{ con: 'comida', b: 'Darle algo liviano y aire', s: 'Paran 10 minutos en la banquina.', min: 10, r: 'Con aire y algo en la panza, mejoró' }, { b: 'Ir a la salita del pueblo', s: 'La atención es buena, pero tarda 35 minutos.', min: 35, r: 'Ya se siente mejor y sigue viaje' }, { b: 'Que se quede en el pueblo con una amiga', s: 'Van a descansar y vuelven a casa. Son dos menos.', gente: -2, r: 'Dos compañerxs se quedaron' }] },
  { con: 'herramientas', t: 'El bondi hace un ruido raro', x: 'Viene de abajo y suena cada vez más fuerte.', si: ['Sacar las herramientas', 'Rosa es mecánica y lo ajusta enseguida.', 'Rosa lo arregló en un minuto'],
    op: [{ b: 'Buscar un taller', s: 'Es sábado y cuesta encontrar uno abierto: 40 minutos.', min: 40, r: 'Arreglado, aunque tardó' }, { b: 'Pedir ayuda en la banquina', s: 'Un camionero ayuda y gastan nafta probando.', min: 15, nafta: 15, r: 'Entre todxs lo arreglaron' }] },
  { con: 'toallitas', t: '«¿Alguien tiene una toallita?»', x: 'La pregunta pasa bajito de asiento en asiento. Falta mucho para el próximo pueblo.', si: ['Pasar el paquete', 'Y que quede a mano para todxs.', 'El paquete quedó a mano para todxs'],
    op: [{ con: 'botiquin', b: 'Arreglarse con el botiquín', s: 'Hay algodón y gasas.', min: 5, r: 'El botiquín salvó el momento' }, { b: 'Desviarse hasta una farmacia', s: 'Son 25 minutos y algo de nafta.', min: 25, nafta: 8, r: 'Compraron para todo el viaje' }, { b: 'Hacerle señas a otro micro', s: 'Lo alcanzan y les pasan un paquete, pero gastan bastante nafta.', min: 5, nafta: 18, r: 'Otrxs compañerxs les pasaron un paquete' }] },
  { con: 'pintura', t: 'Se mojó la bandera', x: 'Se volcó un termo y ya no se lee nada.', si: ['Pintar una nueva', 'La hacen en el pasillo, sin parar.', 'La bandera nueva quedó mejor'],
    op: [{ con: 'lapices', b: 'Repasarla con los lápices', s: 'Las infancias dirigen la obra.', min: 10, r: 'Quedó llena de colores' }, { b: 'Comprar pintura', s: 'Hay una librería abierta: 25 minutos.', min: 25, r: 'Bandera lista' }, { b: 'Ir sin bandera', s: 'Dos compañerxs se van con otro micro que sí tiene.', gente: -2, r: 'Dos se fueron con otro micro' }] },
  { con: 'mapa', t: 'La ruta está cerrada por obras', x: 'Hay un desvío de tierra y ningún cartel que diga por dónde seguir.', si: ['Mirar el mapa', 'Hay un camino corto por atrás.', 'El mapa mostró un atajo'],
    op: [{ con: 'cospeles', b: 'Llamar a la comisión de Tucumán', s: 'Les explican por teléfono: 10 minutos.', min: 10, r: 'Les explicaron el camino por teléfono' }, { b: 'Preguntar en el pueblo', s: 'Cada persona dice algo distinto: 25 minutos.', min: 25, r: 'A la tercera, encontraron el camino' }, { b: 'Ir probando', s: 'Se gasta un cuarto de tanque.', min: 10, nafta: 25, r: 'Dieron vueltas, pero salieron' }] },
  { con: 'cospeles', t: 'Hay que avisar en casa', x: 'Varixs compañerxs prometieron llamar y nadie tiene monedas para el teléfono público.', si: ['Repartir los cospeles', 'Hacen una cola cortita y listo.', 'Llamaron todxs y siguen viaje'],
    op: [{ b: 'Buscar una telefónica', s: 'Hay cola: 30 minutos.', min: 30, r: 'Llamaron todxs, después de la cola' }, { b: 'Seguir sin llamar', s: 'Dos se quedan con preocupación y deciden volver.', gente: -2, r: 'Dos compañerxs se volvieron' }] },
  { con: 'comida', t: 'Está todo cerrado', x: 'El parador donde iban a comer no abrió y hay hambre.', si: ['Compartir la vianda', 'Milanesas, tortas fritas y mandarinas.', 'Comieron todxs, y sobró'],
    op: [{ con: 'mate', b: 'Engañar el hambre con mate', s: 'Alcanza hasta la próxima parada.', min: 5, r: 'El mate aguantó hasta la próxima' }, { b: 'Cocinar en la casa de una vecina', s: 'Recibe a todo el micro con guiso: 35 minutos, y se suma al viaje.', min: 35, gente: 1, r: 'La vecina se sumó al viaje' }, { b: 'Seguir de largo', s: 'Dos se bajan a buscar comida y no vuelven.', gente: -2, r: 'Dos compañerxs se quedaron' }] },
  { con: 'mate', t: 'Otro micro quedó varado', x: 'Sus compañerxs esperan el auxilio en la banquina, con muchísimo frío.', si: ['Bajar con el mate', 'La espera se pasa rápido y dos se cambian de micro.', 'Se sumaron dos compañerxs', 2],
    op: [{ con: 'herramientas', b: 'Prestarles las herramientas', s: 'Lo arreglan entre todxs: 10 minutos.', min: 10, gente: 2, r: 'Arrancó, y dos se pasaron a este' }, { b: 'Esperar el auxilio con ellxs', s: 'Tarda 30 minutos, y dos se suman.', min: 30, gente: 2, r: 'Dos se sumaron al viaje' }, { b: 'Avisar en el próximo pueblo', s: 'No perdés tiempo, pero ellxs siguen esperando.', min: 5, r: 'Diste aviso para que lxs ayuden' }] },
  { con: 'cancionero', t: 'Se cayó el ánimo', x: 'Falta mucho, hace frío y ya nadie habla.', si: ['Abrir el cancionero', 'Arranca una y siguen todxs.', 'Todo el micro está cantando'],
    op: [{ con: 'mate', b: 'Armar una ronda de mate', s: 'De a poco vuelven las charlas.', min: 5, r: 'Volvieron las charlas' }, { b: 'Parar a estirar las piernas', s: 'Son 20 minutos.', min: 20, r: 'Un poco de aire, y a seguir' }, { b: 'No decir nada', s: 'Unx compañerx se baja en el próximo pueblo.', gente: -1, r: 'Unx compañerx se bajó' }] },
];
