/* =====================================================================
   NIVELES — acá se agregan o cambian encuentros sin tocar motor.js
   Un encuentro con "ruta" es jugable. Los demás aparecen como "En obra".

   mision:         la frase del cartel que se ve antes de arrancar
   ruta.paradas:   [nombre del pueblo, avance 0..1, cuántas esperan]
   ruta.estaciones: avance 0..1 de cada estación de servicio
   ruta.mujeres:   [id de mujeres.js, avance 0..1] de cada parada de la memoria
   ruta.corte:     corte de ruta con una lucha del lugar: en, titulo, texto, fuente y, si lleva, bandera
   ruta.vegetacion: 'pampa' | 'estepa' | 'chaco' | 'bosque' | 'quebrada'
   ruta.nevados / ruta.colores: cordillera nevada o cerros de colores
   ruta.animal:    'vaca' | 'oveja' | 'guanaco'
   cielo:          [arriba, horizonte, medio]
   ruta.bardas:    mesetas patagónicas    ruta.rio: avance 0..1 desde donde acompaña el río
   ruta.viento:    0 = nada, 1 = fuerte
   ruta.lluvia:    [desde, hasta] con avance 0..1    ruta.bondi: 'doble' para el de dos pisos
   ciudad.consignas: seis afiches; la barra | corta el renglón
   ciudad.origen:  de dónde salen esas consignas: texto y fuentes. Se ve al llegar a la ciudad y en la ficha
   ciudad.sedes:   sedes extra; cada una tiene color y recibe a su propio grupo
   ruta.mochila:   seis cosas para elegir (mochila.js): pista, seguro (uno de estos problemas aparece siempre), en (avance de cada problema), pide (dónde te piden algo)
   pueblos:        banderas de pueblos preexistentes de ese año (nombres en PUEBLOS, motor.js)
   marcha.tramos:  calles que se anuncian y se ven en los carteles
   marcha:         si falta, el nivel termina en la ciudad
   fuentes:        [título, url]
   hito + ficha:   aparece destacado en la línea y como pórtico en el viaje por los hitos
   ===================================================================== */
window.NIVELES = [
  {
    anio: 1986, pueblos: ['comechingon', 'wiphala', 'mapuche'], sede: 'Buenos Aires', numero: 1, hito: 'El primer Encuentro',
    aventura: ['Al primer Encuentro', 'Llevá el micro de Córdoba a Buenos Aires y pasá la voz por el camino.'],
    mision: 'Es el primer Encuentro y recién se corre la voz. Llevá a Buenos Aires a todxs lxs compañerxs que puedas.',
    ruta: {
      nombre: 'Ruta 9', desde: 'Córdoba', largo: 3300, semilla: 7,
      paradas: [['Villa María', .12, 8], ['Bell Ville', .27, 7], ['Rosario', .47, 12], ['San Nicolás', .66, 9], ['Zárate', .83, 9]],
      estaciones: [.37, .74],
      corte: { en: 0.41, titulo: "Por la ley de divorcio", bandera: ["LEY DE DIVORCIO"],
        texto: "En los primeros Encuentros, uno de los grandes reclamos era una ley de divorcio, que recién se aprobó en 1987. Un grupo de compañerxs corta la ruta para que se hable del tema.",
        fuente: ["Infobae", "https://www.infobae.com/sociedad/2019/10/07/encuentro-nacional-de-mujeres-cronograma-talleres-y-todo-lo-que-hay-que-saber-para-ir-al-pogo-feminista-mas-grande-del-mundo/"] },
      mujeres: [['sonia', .2], ['virginia', .56], ['azucena', .79], ['remedios', .94]],
      cielo: ['#2c78d2', '#ffe3b2', '#8cc6ee'], sol: '#ffe2a8', niebla: '#f0d7ae',
      suelo: ['#8fae4a', '#b9b552'], relieve: 1.2, lomas: 1.6, curvas: 1,
      vegetacion: 'pampa', animal: 'vaca', viento: 0,
    },
    ciudad: {
      origen: ["Las consignas de los afiches son luchas y reclamos de la época. No todas están registradas en este Encuentro.", []],
      consignas: ["Democracia|en el país|y en la casa", "Lo personal|es político", "Ley de|divorcio", "Nosotras parimos,|nosotras decidimos", "Nunca|más", "Aparición|con vida"],
      cartel: 'CENTRO CULTURAL SAN MARTÍN', semilla: 21, obelisco: true,
      colores: ['#d9c7a5', '#c9b8a8', '#e6d8c0', '#b9a99a', '#cfa98c', '#d6d0c4'],
      cielo: ['#2c78d2', '#ffe3b2', '#8cc6ee'], sol: '#fff0cf', niebla: '#efdcbc',
    },
    ficha: {
      titulo: 'El primero',
      texto: [
        'En mayo de 1986, una comisión de 43 mujeres de distintos sectores convocó al primer Encuentro en el Centro Cultural San Martín, en Buenos Aires.',
        'Las fuentes no coinciden en cuántas fueron: hablan de entre 600 y 1000 mujeres. Desde entonces se hizo todos los años, salvo 2020 y 2021 por la pandemia, cada vez en la ciudad elegida en el Encuentro anterior.',
      ],
      fuentes: [
        ['Unidiversidad, sobre el primer Encuentro', 'https://www.unidiversidad.com.ar/el-primer-encuentro-de-mujeres-sabado'],
        ['Unidiversidad, a 40 años', 'https://www.unidiversidad.com.ar/el-origen-y-la-persistencia-de-los-encuentros-de-mujeres-40-anos-de-una-marea-ininterrumpida'],
      ],
    },
  },
  { anio: 1987, sede: 'Córdoba' }, { anio: 1988, sede: 'Mendoza' }, { anio: 1989, sede: 'Rosario' },
  { anio: 1990, sede: 'Termas de Río Hondo' }, { anio: 1991, sede: 'Mar del Plata' },
  {
    anio: 1992, pueblos: ['mapuche', 'tehuelche'], sede: 'Neuquén', numero: 7, hito: 'La primera marcha',
    aventura: ['La primera marcha', 'Cruzá la Patagonia hasta Neuquén y salí a marchar por primera vez.'],
    mision: 'Cruzá la Patagonia hasta Neuquén y ayudá a que el Encuentro salga a la calle por primera vez.',
    ruta: {
      nombre: 'Ruta 22', desde: 'Bahía Blanca', largo: 3500, semilla: 33,
      paradas: [['Médanos', .1, 7], ['Río Colorado', .29, 8], ['Choele Choel', .48, 10], ['Villa Regina', .7, 10], ['General Roca', .85, 10]],
      estaciones: [.38, .77],
      corte: { en: 0.56, titulo: "Con el pueblo mapuche", bandera: ["500 AÑOS DE RESISTENCIA", "CON EL PUEBLO MAPUCHE"],
        texto: "Se cumplen 500 años de la conquista. Mujeres de pueblos originarios denuncian el genocidio y reclaman por sus territorios. De ese repudio va a nacer la primera marcha de un Encuentro.",
        fuente: ["La Izquierda Diario", "https://www.laizquierdadiario.com/Los-momentos-mas-recordados-de-los-anteriores-Encuentros-Nacionales-de-Mujeres"] },
      mujeres: [['julieta', .2], ['aime', .74], ['ineslolin', .93]],
      cielo: ['#1f6bc6', '#ffd9a4', '#7fbbe8'], sol: '#ffd9a0', niebla: '#e8c39c',
      suelo: ['#c29a66', '#a98352'], relieve: 5, lomas: 3.2, bardas: true, rio: .56, curvas: 1.25,
      vegetacion: 'estepa', animal: 'guanaco', viento: 1,
    },
    ciudad: {
      origen: ["Las consignas de los afiches son luchas y reclamos de la época. No todas están registradas en este Encuentro.", []],
      consignas: ["500 años|de resistencia", "Con el pueblo|mapuche", "Lo personal|es político", "Democracia|en el país|y en la casa", "Nosotras parimos,|nosotras decidimos", "No a los|indultos"],
      cartel: 'ESCUELA · ENCUENTRO 1992', arbol: 'alamo', bardas: true, semilla: 52, obelisco: false,
      colores: ['#e3c9a0', '#d8a47f', '#efe2c8', '#c98d6b', '#b9c4c0', '#e0b98f'],
      cielo: ['#1f6bc6', '#ffd9a4', '#7fbbe8'], sol: '#ffe6bd', niebla: '#efcfa6',
    },
    marcha: {
      largo: 430, bardas: true, bandera: ['ENCUENTRO NACIONAL DE MUJERES', 'NEUQUÉN 1992'], semilla: 9,
      cielo: ['#40348c', '#ffa25c', '#dc6a8c'], sol: '#ffb27a', niebla: '#d98a78',
    },
    ficha: {
      titulo: 'La primera marcha',
      texto: [
        'En Neuquén se hizo por primera vez la marcha de cierre. Fue en repudio a los 500 años de la conquista, con gran participación de mujeres de pueblos originarios.',
        'Ese año también hubo, por primera vez, un taller sobre lesbianismo.',
      ],
      fuentes: [
        ['La Izquierda Diario, momentos de los Encuentros', 'https://www.izquierdadiario.es/Los-momentos-mas-recordados-de-los-anteriores-Encuentros-Nacionales-de-Mujeres'],
      ],
    },
  },
  {
    anio: 1993, pueblos: ['wiphala', 'comechingon'], sede: 'Tucumán', numero: 8,
    aventura: ['La mochila', 'Armá tu mochila y resolvé lo que pase en el viaje a Tucumán.'],
    mision: 'Son más de 1.200 kilómetros en pleno junio: de Buenos Aires a Tucumán, pasando por Córdoba. Antes de salir, armá bien la mochila.',
    ruta: {
      nombre: 'Ruta 9', desde: 'Buenos Aires', largo: 3700, semilla: 93,
      paradas: [['Rosario', .17, 10], ['Villa María', .34, 8], ['Córdoba', .5, 12], ['Santiago del Estero', .74, 9], ['Termas de Río Hondo', .86, 8]],
      estaciones: [.41, .67],
      mochila: { pista: 'Es junio y hiela de noche. Van a dormir en una escuela, y en el micro viajan varias infancias.', seguro: ['abrigo', 'bolsa', 'lapices'], en: [.215, .62, .8], pide: [.545, 'Córdoba'] },
      mujeres: [['rosita', .26], ['sonia', .585], ['viajeras93', .9], ['diana', .95]],
      sierras: true, cielo: ['#3a7ccb', '#f7dfc0', '#a3c9e6'], sol: '#ffe0ae', niebla: '#e6d3b8',
      suelo: ['#a9a257', '#c4ae66'], relieve: 1.5, lomas: 1.8, curvas: 1.1,
      vegetacion: 'pampa', animal: 'vaca', viento: 0,
    },
    ciudad: {
      origen: ["Las consignas de los afiches reúnen reclamos que levantó este Encuentro, como la defensa de la escuela pública, y otras de los feminismos de la época.", [["Prensa Obrera", "https://prensaobrera.com/arch/sobre-el-viii-encuentro-nacional-de-mujeres"]]],
      consignas: ["En defensa|de la escuela|pública", "No al|ajuste", "No a la|flexibilización|laboral", "Lo personal|es político", "Democracia|en el país|y en la casa", "Nosotras parimos,|nosotras decidimos"],
      cartel: 'ESCUELA · ENCUENTRO 1993', semilla: 63, obelisco: false, sierras: true,
      colores: ['#f0d9a8', '#e3a978', '#f4ead2', '#d98f66', '#c9d3b4', '#e8c08e'],
      cielo: ['#3a7ccb', '#f7dfc0', '#a3c9e6'], sol: '#ffeccb', niebla: '#ecd9bb',
    },
    marcha: {
      largo: 440, sierras: true, bandera: ['ENCUENTRO NACIONAL DE MUJERES', 'TUCUMÁN 1993'], semilla: 14,
      intro: 'La marcha cruza Tucumán con columnas de todo el país. La de las jóvenes va cantando en defensa de la escuela pública.',
      cielo: ['#3a3488', '#ffa066', '#d7698a'], sol: '#ffb280', niebla: '#d48c7c',
    },
    ficha: {
      titulo: 'Junio en Tucumán',
      texto: [
        'El octavo Encuentro fue del 12 al 14 de junio de 1993 en San Miguel de Tucumán. Según la fuente, participaron entre 6.000 y 7.000 mujeres.',
        'Hubo talleres sobre trabajo, sexualidad, violencia, lesbianismo y mujer aborigen, entre otros. En la marcha se cantó contra el ajuste y en defensa de la escuela pública.',
      ],
      fuentes: [['Nota al Pie', 'https://www.notaalpie.com.ar/2021/06/13/los-encuentros-nacionales-de-mujeres-la-decada-de-los-90/'], ['Prensa Obrera, carta de una participante', 'https://prensaobrera.com/arch/sobre-el-viii-encuentro-nacional-de-mujeres']],
    },
  }, { anio: 1994, sede: 'Corrientes' }, { anio: 1995, sede: 'Jujuy' },
  { anio: 1996, sede: 'Buenos Aires' }, { anio: 1997, sede: 'San Juan' }, { anio: 1998, sede: 'Resistencia' },
  { anio: 1999, sede: 'Bariloche' }, { anio: 2000, sede: 'Paraná' }, { anio: 2001, sede: 'La Plata' },
  { anio: 2002, sede: 'Salta' }, { anio: 2003, pueblos: ['guarani', 'wiphala'], sede: 'Rosario', numero: 18,
    aventura: ['Los pañuelos verdes', 'Bajá del Chaco a Rosario y sumate a la marcha verde.'],
    mision: 'Bajá desde el Chaco hasta Rosario. En la marcha se van a estrenar los pañuelos verdes.',
    ruta: {
      nombre: 'Ruta 11', desde: 'Resistencia', largo: 3400, semilla: 18,
      paradas: [['Reconquista', .13, 8], ['Vera', .28, 8], ['San Justo', .46, 9], ['Santa Fe', .64, 13], ['Coronda', .83, 9]],
      estaciones: [.37, .75],
      mujeres: [['melitona', .2], ['rosita', .55], ['virginia', .92]],
      corte: { en: 0.695, titulo: "Las inundadas de Santa Fe", carpa: true,
        texto: "El 29 de abril de 2003, el río Salado entró a la ciudad de Santa Fe. Murieron 158 personas, de las que el Estado solo reconoce 23. Las vecinas y los vecinos inundados levantaron la Carpa Negra de la Memoria y la Dignidad frente a la Casa de Gobierno para pedir justicia.",
        fuente: ["CLACSO, testimonios de la inundación", "https://biblioteca-repositorio.clacso.edu.ar/bitstream/CLACSO/249212/1/La-inundacion.pdf"] },
      cielo: ['#2b7fc9', '#fff0c4', '#93d0e6'], sol: '#ffedc0', niebla: '#e6e6c4',
      suelo: ['#7fa045', '#b0713f'], relieve: 1, lomas: 1, curvas: .9,
      vegetacion: 'chaco', animal: 'vaca', viento: 0,
    },
    ciudad: {
      origen: ["Las consignas de los afiches las levantaron los Encuentros y los feminismos a lo largo de los años. No todas están registradas en 2003.", [["Página/12, Encuentro de 2007", "https://www.pagina12.com.ar/diario/elpais/1-93013-2007-10-15.html"]]],
      consignas: ["Por el derecho|al aborto", "Anticonceptivos|para no abortar,|aborto legal|para no morir", "Nosotras parimos,|nosotras decidimos", "A pesar de todo|les hicimos|el Encuentro", "Aborto legal,|en el hospital", "Lo personal|es político"],
      cartel: 'ESCUELA · ENCUENTRO 2003', semilla: 61, obelisco: false, extra: 5,
      colores: ['#d8cbb2', '#c7b39a', '#e9dcc4', '#b98f78', '#a9b7b9', '#d3a57e'],
      cielo: ['#2b7fc9', '#fff0c4', '#93d0e6'], sol: '#fff0cf', niebla: '#ece2c4',
    },
    marcha: {
      largo: 470, pulso: .66, semilla: 30, panuelos: ['#2fa35a', '#37b566'], bandera: ['POR EL DERECHO AL ABORTO', 'ROSARIO 2003'],
      intro: 'La marcha va por avenida Pellegrini y termina en el Monumento. Por primera vez, los pañuelos son verdes.',
      tramos: ['Av. Pellegrini', 'Monumento'], final: '¡Llegaron al Monumento!',
      cielo: ['#2f4a9a', '#ffb06a', '#e58a86'], sol: '#ffbe86', niebla: '#d9a184',
    },
    hito: "La marcha verde",
    ficha: { titulo: "La marcha de los pañuelos verdes", texto: ["En Rosario se usó por primera vez el pañuelo verde para marchar. Lo llevaron las cordobesas de Católicas por el Derecho a Decidir para la movilización de cierre, que terminó en el Monumento.", "En ese Encuentro también hubo una asamblea por el derecho al aborto."], fuentes: [["El Ciudadano, los Encuentros en Rosario", "https://elciudadanoweb.com/como-fueron-y-que-paso-en-los-encuentros-de-mujeres-que-se-hicieron-en-rosario/"], ["Diario Digital Femenino", "https://diariofemenino.com.ar/df/encuentro-nacional-de-mujeres-en-rosario-2003/"]] } }, { anio: 2004, sede: 'Mendoza' },
  { anio: 2005, sede: 'Mar del Plata' }, { anio: 2006, sede: 'Jujuy' },
  { anio: 2007, sede: 'Córdoba', hito: "Segunda vez en Córdoba",
    ficha: { titulo: "Córdoba, por segunda vez", texto: ["La edición 22 volvió a Córdoba veinte años después de la primera."], fuentes: [["Perfil Córdoba", "https://www.perfil.com/noticias/cordoba/de-la-escuela-cassaffousth-a-99-talleres-el-encuentro-vuelve-a-cordoba.phtml"], ["Galería 2007 del 39° Encuentro", "https://39encuentropluri.com/Galeria2007"]] } }, { anio: 2008, sede: 'Neuquén' }, { anio: 2009, sede: 'Tucumán' },
  { anio: 2010, sede: 'Paraná' }, { anio: 2011, sede: 'Bariloche' }, { anio: 2012, sede: 'Posadas' },
  { anio: 2013, sede: 'San Juan' }, { anio: 2014, sede: 'Salta' }, { anio: 2015, sede: 'Mar del Plata', hito: "Primer Ni Una Menos",
    ficha: { titulo: "El primer Ni Una Menos", texto: ["El 3 de junio de 2015 fue la primera movilización masiva contra los femicidios bajo la consigna Ni Una Menos. Se hizo al mismo tiempo en más de 80 ciudades del país.", "Ese año, el Encuentro número 30 fue en Mar del Plata."], fuentes: [["Conclusión", "https://www.conclusion.com.ar/?p=903008"]] } },
  { anio: 2016, sede: 'Rosario' }, { anio: 2017, sede: 'Resistencia' }, { anio: 2018, sede: 'Trelew' },
  { anio: 2019, sede: 'La Plata', hito: "Las identidades en el nombre",
    ficha: { titulo: "Las identidades, en el nombre", texto: ["En La Plata, los talleres y el acto de cierre respaldaron que el nombre incluyera a lesbianas, travestis, trans, bisexuales, intersex y no binaries, y que el Encuentro fuera Plurinacional.", "Fue una decisión discutida: el reclamo venía de Encuentros anteriores, como los de Resistencia y Trelew, y parte de la organización se resistió."], fuentes: [["Tiempo Argentino", "https://www.tiempoar.com.ar/ta_article/entonces-se-cambio-el-nombre-del-encuentro-o-no/"], ["Revista El lugar sin límites, UNTREF", "https://revistas.untref.edu.ar/index.php/ellugar/article/download/946/840"]] } }, { anio: 2020, sede: 'Suspendido', pausa: true, hito: "Aborto legal",
    ficha: { titulo: "Aborto legal, seguro y gratuito", texto: ["El 30 de diciembre de 2020 el Senado aprobó la Ley 27.610, de acceso a la interrupción voluntaria del embarazo, con 38 votos a favor, 29 en contra y una abstención.", "Ese año no hubo Encuentro por la pandemia."], fuentes: [["Cahiers des Amériques latines", "https://journals.openedition.org/cal/11830"]] } }, { anio: 2021, sede: 'Suspendido', pausa: true },
  { anio: 2022, sede: 'San Luis', hito: "Primer Plurinacional",
    ficha: { titulo: "El primer Encuentro Plurinacional", texto: ["El Encuentro 35 se hizo en octubre de 2022, en territorio huarpe, comechingón y ranquel. Fue el primero organizado con el nombre Plurinacional.", "San Luis había sido elegida en 2019, pero la pandemia lo postergó dos años."], fuentes: [["Unidiversidad", "https://www.unidiversidad.com.ar/los-feminismos-confluyeron-una-vez-mas-cien-mil-encuentros-en-uno-solo"], ["Diario La Voz", "https://grupoclarin-la-voz-prod.cdn.arcpublishing.com/ciudadanos/con-fuerte-impronta-de-las-comunidades-indigenas-arranco-el-encuentro-plurinacional-de-mujeres-en-san-luis"]] } }, {
    anio: 2023, pueblos: ['mapuche', 'tehuelche', 'wiphala'], sede: 'Bariloche', numero: 36,
    aventura: ['A territorio mapuche', 'Llevá el micro hasta Bariloche y sumate al corte en la ruta.'],
    mision: 'De la meseta a los lagos: llevá el bondi hasta Bariloche para acompañar a las mujeres mapuche.',
    ruta: {
      nombre: 'Ruta 237', desde: 'Neuquén', largo: 3500, semilla: 36, bondi: 'doble', cartel: ['36° ENCUENTRO', 'BARILOCHE'],
      paradas: [['El Chocón', .13, 9], ['Picún Leufú', .3, 9], ['Piedra del Águila', .48, 10], ['Confluencia', .675, 10], ['Dina Huapi', .86, 12]],
      estaciones: [.39, .775],
      mujeres: [['ineslolin', .21], ['aime', .58]],
      corte: { en: 0.725, titulo: "Abrazo feminista a la Lof Winkul Mapu", bandera: ["ABRAZO FEMINISTA", "A LA LOF WINKUL MAPU"],
        texto: "El 4 de octubre de 2022, fuerzas federales desalojaron a la comunidad Lafken Winkul Mapu en Villa Mascardi y detuvieron a siete mujeres, cuatro de ellas trasladadas a Ezeiza. Cuatro fueron procesadas en una causa por usurpación. Un año después, la sede de Bariloche se propuso para apoyar su lucha.",
        fuente: ["La Izquierda Diario", "https://www.laizquierdadiario.com/Abrazo-a-la-lof-Lafken-Winkul-Mapu"] },
      cielo: ['#1c62b8', '#eaf2f4', '#8cc2ea'], sol: '#fff0d2', niebla: '#d5e2e6',
      suelo: ['#7d9a55', '#a39a62'], relieve: 7, lomas: 2.2, curvas: 1.3, nevados: true, rio: .3, agua: [-300, -56],
      vegetacion: 'bosque', animal: 'oveja', viento: .5,
    },
    ciudad: {
      origen: ["Las consignas de los afiches son las que levantó este Encuentro en su marcha.", [["La Palta", "https://lapalta.com.ar/genero/36-encuentro-nacional-mujeres"], ["El Destape", "https://www.eldestapeweb.com/sociedad/encuentro-plurinacional/ni-un-paso-atras-la-marea-feminista-recorrio-los-barrios-del-alto-y-encendio-bariloche--202310169560"]]],
      consignas: ["Plurinacional,|fuerza ancestral", "Ni un paso|atrás", "La tierra robada|será recuperada", "Este territorio|es de la nación|mapuche", "A pesar de todo|les hicimos|el Encuentro", "Arriba los derechos,|abajo la reforma"],
      cartel: 'ESCUELA · ENCUENTRO 2023', arbol: 'cipres', nevados: true, semilla: 83, obelisco: false, extra: 5,
      colores: ['#9a7552', '#b48a60', '#8a8f92', '#c9b28c', '#7d6248', '#d6c7a8'],
      cielo: ['#1c62b8', '#eaf2f4', '#8cc2ea'], sol: '#fff0d2', niebla: '#d5e2e6',
    },
    marcha: {
      largo: 480, pulso: .64, semilla: 37, panuelos: true, nevados: true, bandera: ['36° ENCUENTRO PLURINACIONAL', 'BARILOCHE 2023'],
      intro: 'La marcha baja desde los barrios altos, y adelante van las mujeres mapuche.',
      cielo: ['#2b3f94', '#ffb283', '#c98bb0'], sol: '#ffc79a', niebla: '#c7a6b4',
    },
    ficha: {
      titulo: 'El Encuentro en territorio mapuche',
      texto: ['El Encuentro 36 se hizo en Bariloche, del 14 al 16 de octubre de 2023. Miles de personas marcharon desde los barrios altos, con las mujeres mapuche adelante.', 'La sede se había propuesto para apoyar a la comunidad Lafken Winkul Mapu. Al cierre, a propuesta del Tercer Malón de la Paz, se eligió Jujuy para el año siguiente.'],
      fuentes: [['Tiempo Argentino', 'https://www.tiempoar.com.ar/ta_article/en-las-calles-siempre-los-feminismos-le-ponen-un-freno-al-avance-de-la-ultraderecha/amp/'], ['Letra P', 'https://www.letrap.com.ar/politica/la-lucha-contra-la-ultraderecha-fue-el-eje-central-encuentro-mujeres-bariloche-n5403782']],
    },
  }, {
    anio: 2024, pueblos: ['wiphala', 'guarani'], sede: 'Jujuy', numero: 37,
    aventura: ['Por el agua y la tierra', 'Subí hasta Jujuy, con las comunidades que defienden el territorio.'],
    mision: 'Subí por el norte hasta Jujuy, donde las comunidades defienden el agua y el territorio.',
    ruta: {
      nombre: 'Ruta 9', desde: 'Tucumán', largo: 3400, semilla: 44, bondi: 'doble', cartel: ['37° ENCUENTRO', 'JUJUY'],
      paradas: [['Trancas', .12, 9], ['Rosario de la Frontera', .285, 9], ['Metán', .45, 10], ['General Güemes', .65, 11], ['Perico', .84, 11]],
      estaciones: [.37, .76],
      mujeres: [['diana', .2], ['lohana', .55], ['marina', .925]],
      corte: { en: 0.705, titulo: "El Tercer Malón de la Paz", bandera: ["EL AGUA VALE MÁS", "QUE EL LITIO"],
        texto: "En junio de 2023, Jujuy reformó su Constitución, y las comunidades indígenas la rechazaron porque, denuncian, avanza sobre sus derechos. Con cortes de ruta y el Tercer Malón de la Paz, que llegó a Buenos Aires, defienden el agua y el territorio frente a la explotación del litio. Muchas de sus voceras son mujeres.",
        fuente: ["Tiempo Argentino", "https://www.tiempoar.com.ar/ta_article/jujuy-pueblos-indigenas-resisten-la-reforma-constitucional-y-son-reprimidos/"] },
      cielo: ['#1d66c4', '#ffe9c2', '#86c4ee'], sol: '#ffe9bd', niebla: '#efdcc0',
      suelo: ['#a8925a', '#b57a4e'], relieve: 8, lomas: 3, curvas: 1.4, colores: true,
      vegetacion: 'quebrada', animal: 'guanaco', viento: 0,
    },
    ciudad: {
      origen: ["Las consignas de los afiches las levantaron los Encuentros a lo largo de los años. No todas están registradas en 2024.", [["Página/12, Encuentro de 2007", "https://www.pagina12.com.ar/diario/elpais/1-93013-2007-10-15.html"], ["La Palta", "https://lapalta.com.ar/genero/36-encuentro-nacional-mujeres"]]],
      consignas: ["El agua vale|más que el litio", "Arriba los derechos,|abajo la reforma", "Plurinacional,|fuerza ancestral", "Ni una|menos", "Aborto legal,|en el hospital", "A pesar de todo|les hicimos|el Encuentro"],
      cartel: 'ESCUELA · ENCUENTRO 2024', colores: ['#c98d5e', '#e2c08c', '#b5653f', '#efe0c4', '#d9a066', '#a9573a'], semilla: 91, obelisco: false, extra: 5,
      cielo: ['#1d66c4', '#ffe9c2', '#86c4ee'], sol: '#fff0cf', niebla: '#efdcc0',
    },
    marcha: {
      largo: 490, pulso: .62, semilla: 41, panuelos: true, colores: true, bandera: ['37° ENCUENTRO PLURINACIONAL', 'JUJUY 2024'],
      intro: 'La marcha recorre San Salvador de Jujuy, con los cerros de fondo.',
      cielo: ['#3a2f86', '#ffa25e', '#d86c80'], sol: '#ffb988', niebla: '#d39a80',
    },
    ficha: {
      titulo: 'El Encuentro en Jujuy',
      texto: ['El Encuentro 37 reunió a más de 80 mil personas en San Salvador de Jujuy, en octubre de 2024. La sede se había elegido en Bariloche, a propuesta del Tercer Malón de la Paz.', 'En el cierre, la ciudad elegida para 2025 fue Corrientes.'],
      fuentes: [['ANBariloche', 'https://www.anbariloche.com.ar/noticias/2024/10/14/95744-corrientes-sera-sede-del-encuentro-plurinacional-de-mujeres-en-2025'], ['Letra P', 'https://www.letrap.com.ar/politica/la-lucha-contra-la-ultraderecha-fue-el-eje-central-encuentro-mujeres-bariloche-n5403782']],
    },
  },
  { anio: 2025, sede: 'Corrientes' }, { anio: 2026, pueblos: ['comechingon', 'wiphala', 'mapuche', 'guarani', 'tehuelche'], sede: 'Córdoba', numero: 39, hito: "39° Encuentro",
    aventura: ['Cuarenta años después', 'Viajá de Buenos Aires a Córdoba y llená los talleres y las calles.'],
    mision: 'Cuarenta años después, el viaje es al revés: de Buenos Aires a Córdoba, para llenar los talleres y las calles.',
    ruta: {
      nombre: 'Ruta 9', desde: 'Buenos Aires', largo: 3700, semilla: 39, bondi: 'doble', cartel: ['39° ENCUENTRO', 'CÓRDOBA'],
      paradas: [['Zárate', .1, 9], ['San Nicolás', .27, 11], ['Rosario', .46, 15], ['Bell Ville', .68, 11], ['Villa María', .84, 14]],
      estaciones: [.36, .76],
      corte: { en: 0.72, titulo: "En defensa del bosque nativo", bandera: ["EN DEFENSA DEL", "BOSQUE NATIVO"],
        texto: "Asambleas, comunidades campesinas y organizaciones ambientales defienden el poco monte que queda en Córdoba. En diciembre de 2016, miles de personas en la calle frenaron un cambio de la ley de bosques que denunciaban como un permiso para desmontar.",
        fuente: ["Rebelión y Página/12", "https://rebelion.org/?p=357945"] },
      mujeres: [['dora', .185], ['rosita', .57], ['ramona', .925]],
      lluvia: [.49, .66], sierras: true,
      cielo: ['#2a74d6', '#ffe6bd', '#92cbf2'], sol: '#ffe6b8', niebla: '#efd3b0',
      suelo: ['#93ad4c', '#c0ad58'], relieve: 1.6, lomas: 2, curvas: 1.15,
      vegetacion: 'pampa', animal: 'vaca', viento: 0,
    },
    ciudad: {
      origen: ["Las consignas de los afiches son las que levantó este Encuentro en sus marchas.", [["La Gaceta", "https://www.lagaceta.com.ar/nota/1157717/politica/multitud-marcho-cordoba-derechos-mujeres-diversidades.html"], ["Todxs", "https://www.todxs.com.ar/2026/10/15/39-encuentro-plurinacional-el-transfeminismo-traza-el-horizonte-de-un-nuevo-pais/"], ["Cba24n", "https://www.cba24n.com.ar/cordoba/el-recorrido-de-las-marchas-del-39--encuentro-plurinacional-en-cordoba_a6aca3eb9116920e21e977992"]]],
      consignas: ["Vivas y libres|nos queremos", "Aquí está|la resistencia|trans", "Iglesia y Estado,|asuntos separados", "Aborto|legal", "Existimos porque|hay memoria,|resistimos porque|hay lucha", "¡Basta de|lesbicidios!"],
      cartel: 'FACULTAD DE DERECHO', nombre: 'Derecho', semilla: 77, obelisco: false, sierras: true, extra: 20,
      sedes: [{ bloque: [3, 2], nombre: 'Manuel Belgrano', color: '#4fc3e0' }, { bloque: [0, 3], nombre: 'Cs. Exactas', color: '#ff7da0' }],
      colores: ['#c4704a', '#b5613f', '#d98f66', '#e8d3b0', '#cf8458', '#efe0c4'],
      cielo: ['#2a74d6', '#ffe6bd', '#92cbf2'], sol: '#fff0cf', niebla: '#f0d9b6',
    },
    marcha: { agua: true,
      largo: 520, pulso: .6, semilla: 26, panuelos: true, sierras: true,
      bandera: ['39° ENCUENTRO PLURINACIONAL', 'CÓRDOBA 2026'], escenario: ['PRÓXIMA SEDE', 'BUENOS AIRES'],
      intro: 'La marcha sale de Olmos y Maipú y cruza el centro hasta Concepción de Arenales.',
      tramos: ['Olmos y Maipú', 'Bv. Guzmán', 'San Jerónimo', '27 de Abril', 'Vélez Sarsfield', 'Hipólito Yrigoyen', 'Plaza España', 'Concepción de Arenales'],
      final: '¡Llegaron a Concepción de Arenales!',
      cielo: ['#30257c', '#ff945a', '#cf5a88'], sol: '#ffab7d', niebla: '#c97f80',
    },
    ficha: { titulo: "El 39° Encuentro", texto: ["Córdoba Capital fue sede por tercera vez, del 10 al 12 de octubre de 2026, con 99 talleres repartidos en unos 30 establecimientos educativos.", "La marcha central salió de Olmos y Maipú, encabezada por mujeres de pueblos preexistentes, y terminó en Concepción de Arenales.", "La próxima edición vuelve a Buenos Aires, donde empezó todo en 1986."], fuentes: [["Perfil Córdoba", "https://www.perfil.com/noticias/cordoba/de-la-escuela-cassaffousth-a-99-talleres-el-encuentro-vuelve-a-cordoba.phtml"], ["Perfil, cierre del Encuentro", "https://www.perfil.com/cordoba/con-criticas-a-milei-y-a-llaryora-arranco-el-encuentro-en-cordoba-y-hoy-marcha-por-el-centro-aoUep5F0W8cU"]] } },
];

/* Viaje por los hitos: un pórtico por cada encuentro que tenga "hito", sin reloj ni nafta */
window.HISTORIA = {
  anio: 'Viaje por los hitos', sede: 'Los que vienen',
  ruta: {
    nombre: 'línea del tiempo', desde: '1986', largo: 2750, semilla: 12, historia: true, paradas: [], estaciones: [],
    cielo: ['#463a98', '#ffb673', '#e07f98'], sol: '#ffc792', niebla: '#e8a988', suelo: ['#8a9a4a', '#a9955a'], relieve: 5, lomas: 2, curvas: 1,
    vegetacion: 'pampa', animal: 'vaca', viento: 0,
  },
};
