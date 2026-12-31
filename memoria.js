/* =====================================================================
   MEMORIA: las nombramos.
   1. «¡Presente!» antes de cada marcha
   2. «La nombramos» al terminar un año
   3. Carteles con nombres que lleva la gente en la marcha
   4. La página «Memoria» del menú

   Para sumar, corregir o sacar un nombre hay tres listas:
     RECORDADAS  las que tienen su historia
     TERRITORIOS todos los nombres, por provincia
     MARCHAS     a quiénes se nombra antes de cada marcha, y por qué

   CÓMO LAS NOMBRAMOS
   - Se cuenta quiénes eran. Nunca cómo las mataron, ni quién lo hizo.
   - Con el nombre que ellas usaban, y sin fotos.
   - Acá no hay puntos, reloj ni estrellas: nombrar no es parte del juego.
   - Antes de publicar un nombre, hablarlo con su familia o su organización.
   ===================================================================== */
{
/* Mail o teléfono para que una familia pida corregir o sacar un nombre. Si queda vacío, no se muestra. */
const CONTACTO = '';

/* nombres:  como van en los carteles y en el «¡Presente!»
   anios:    en qué años del recorrido se las nombra
   desde:    desde qué año pueden aparecer en los carteles de las marchas
   breve:    dos renglones, al terminar el año
   historia: lo que se lee en la página Memoria
   fuentes:  [nombre, enlace] */
const RECORDADAS = [
  { nombres: ['María Soledad Morales'], anios: [1992], desde: 1990, lugar: 'Catamarca, 1990',
    breve: 'Iba a quinto año en Catamarca y soñaba con ser docente. Sus compañeras salieron a la calle por ella.',
    historia: 'Cursaba quinto año en el Colegio del Carmen y San José. Tenía siete hermanos y soñaba con ser madre y docente. Sus compañeras de escuela empezaron las marchas del silencio, que después juntaron a miles de personas.',
    fuentes: [['Elonce', 'https://www.elonce.com/uid-850614'], ['La Nación', 'https://www.lanacion.com.ar/politica/maria-soledad-morales-pelloni-nid2442625/']] },

  { nombres: ['Irma Bonsignori', 'Adelaida Becerra de Arias', 'Chala Sánchez'], anios: [1993], desde: 1993, lugar: 'Camino a Tucumán, 1993', viajeras: true,
    breve: 'Viajaban al Encuentro de Tucumán y murieron en un accidente en el camino. Llegan con nosotras.',
    historia: 'Irma, Adelaida e Isabel «Chala» Sánchez viajaban al Encuentro de Tucumán y murieron en un accidente en el camino. Las nombramos para que sigan llegando con nosotras.',
    fuentes: [['Nota al Pie', 'https://www.notaalpie.com.ar/2021/06/13/los-encuentros-nacionales-de-mujeres-la-decada-de-los-90/']] },

  { nombres: ['Verónica Villar', 'María Emilia González', 'Paula González'], anios: [1998], desde: 1997, lugar: 'Cipolletti, Río Negro, 1997',
    breve: 'Amigas de Cipolletti. Verónica estudiaba Agronomía; María Emilia, para maestra jardinera; Paula iba a la secundaria.',
    historia: 'María Emilia y Paula eran hermanas, y Verónica, su amiga. Verónica estudiaba Agronomía. María Emilia se formaba como maestra jardinera. Paula estaba en la secundaria y le interesaba el turismo. Cipolletti sigue marchando por ellas.',
    fuentes: [['Noticias NQN', 'https://www.noticiasnqn.com.ar/noticias/2025/11/09/323135-se-cumplen-28-anos-del-primer-triple-crimen-de-cipolletti'], ['Diario Río Negro', 'https://www.rionegro.com.ar/a-20-anos-del-triple-crimen-jj3847579/']] },

  { nombres: ['Leyla Bshier Nazar', 'Patricia Villalba'], anios: [2003], desde: 2003, lugar: 'Santiago del Estero, 2003',
    breve: 'Dos jóvenes de Santiago del Estero. Sus familias convocaron marchas de silencio para pedir verdad y justicia.',
    historia: 'Patricia trabajaba en una verdulería y era la hija más chica de Olga, que encabezó las marchas de silencio por las dos. De Leyla se escribió mucho con prejuicio y muy poco sobre quién era. Nos falta contar su historia como merece.',
    fuentes: [['Las 12, Página/12', 'https://www.pagina12.com.ar/diario/suplementos/las12/10-893-2003-12-05.html'], ['Diario Río Negro', 'https://www.rionegro.com.ar/?p=90715']] },

  { nombres: ['Paulina Lebbos'], anios: [2009], desde: 2006, lugar: 'Tucumán, 2006',
    breve: 'Estudiaba Comunicación Social en Tucumán y era mamá. Su papá marchó por ella todos los martes, durante años.',
    historia: 'Estudiaba Comunicación Social en la universidad pública de Tucumán y tenía una hija chiquita. Su papá, Alberto, dio vueltas a la plaza Independencia todos los martes, durante años, para pedir justicia.',
    fuentes: [['Tiempo Argentino', 'https://www.tiempoar.com.ar/ta_article/veinte-anos-de-impunidad-el-femicidio-de-paulina-lebbos-en-tucuman/'], ['Todo Jujuy', 'https://www.todojujuy.com/policiales/tucuman-dos-imputados-la-muerte-paulina-lebbos-n146170']] },

  { nombres: ['Pepa Gaitán'], anios: [2010, 2026], desde: 2010, lugar: 'Córdoba, 2010',
    breve: 'Cordobesa, lesbiana e hincha de Belgrano. Por ella, el 7 de marzo es el Día de la Visibilidad Lésbica.',
    historia: 'Natalia, «la Pepa», era cordobesa, lesbiana y fanática de Belgrano. Vivía en barrio Parque Liceo, donde su mamá llevaba adelante una asociación solidaria. Por ella, cada 7 de marzo es el Día de la Visibilidad Lésbica.',
    fuentes: [['Tiempo Argentino', 'https://www.tiempoar.com.ar/ta_article/por-que-el-7m-es-el-dia-de-la-visibilidad-lesbica-la-historia-de-pepa-gaitan/amp/'], ['La Izquierda Diario', 'https://www.izquierdadiario.es/Justicia-por-la-Pepa-Gaitan']] },

  { nombres: ['Marcela Chocobar'], anios: [2023], desde: 2015, lugar: 'Río Gallegos, 2015',
    breve: 'Joven trans de Río Gallegos. Su hermana la recuerda divertida, muy buena con su familia y con ganas de salir a bailar.',
    historia: 'Era una joven trans de Río Gallegos y trabajaba en una empresa de limpieza. Su hermana Elizabeth la recuerda divertida, muy buena con su familia y con ganas de salir a bailar. Sus hermanas nunca dejaron de marchar por ella.',
    fuentes: [['La Izquierda Diario', 'https://www.izquierdadiario.es/A-siete-meses-del-asesinato-de-Marcela-Chocobar-los-familiares-siguen-exigiendo-justicia'], ['Agencia Presentes', 'https://agenciapresentes.org/en/2017/09/07/a-dos-anos-del-crimen-de-marcela-chocobar-el-cuerpo-no-aparece/']] },

  { nombres: ['Diana Sacayán'], anios: [2015], desde: 2015, lugar: 'Buenos Aires, 2015',
    breve: 'Activista travesti. Impulsó el cupo laboral travesti trans, y la ley nacional lleva su nombre y el de Lohana Berkins.',
    historia: 'Amancay Diana nació en Tucumán y creció en La Matanza. Fundó el Movimiento Antidiscriminatorio de Liberación e impulsó el cupo laboral travesti trans: la ley nacional lleva su nombre y el de Lohana Berkins. En 2018, un fallo argentino habló por primera vez de travesticidio. Después, otro tribunal sacó de la condena el odio a la identidad de género, y ese reconocimiento se sigue reclamando.',
    fuentes: [['Palabras del Derecho', 'https://www.palabrasdelderecho.com.ar/articulo/7197/En-memoria-de-Diana-Sacayan-el-recorrido-judicial-de-su-caso']] },

  { nombres: ['Lucía Pérez'], anios: [2016], desde: 2016, lugar: 'Mar del Plata, 2016',
    breve: 'Le gustaban el dibujo, la pintura y los animales. Quería ser veterinaria.',
    historia: 'Vivía en Mar del Plata con su mamá Marta, su papá Guillermo y su hermano Matías. Le gustaban el dibujo, la pintura y los animales, y quería ser veterinaria. El primer paro nacional de mujeres también fue por ella.',
    fuentes: [['La Capital de Mar del Plata', 'https://www.lacapitalmdp.com/mirtha-legrand-recibio-como-invitado-al-hermano-de-lucia/'], ['BBC Mundo, en T13', 'https://www.t13.cl/noticia/mundo/el-calvario-madre-adolescente-argentina-asesinada-se-moviliza-america-latina']] },

  { nombres: ['Micaela García'], anios: [2017], desde: 2017, lugar: 'Gualeguay, Entre Ríos, 2017',
    breve: '«La Negra» estudiaba Educación Física y militaba en Ni Una Menos. La Ley Micaela lleva su nombre.',
    historia: 'Le decían «la Negra». Era de Concepción del Uruguay, estudiaba Educación Física y militaba en el Movimiento Evita y en Ni Una Menos. La Ley Micaela, que obliga a capacitar en género a quienes trabajan en el Estado, lleva su nombre. Su familia creó una fundación para seguir su camino.',
    fuentes: [['La Nación', 'https://www.lanacion.com.ar/comunidad/niunamenos-la-historia-horror-lucha-justicia-detras-nid2372839/'], ['A24', 'https://www.a24.com/policiales/micaela-garcia-el-femicidio-la-militante-del-ni-una-menos-que-blanqueo-la-urgencia-la-perspectiva-genero-el-estado-n1021350']] },

  { nombres: ['Azul Montoro'], anios: [2018, 2026], desde: 2017, lugar: 'Córdoba, 2017',
    breve: 'Mujer trans, nacida en San Luis, que vivía en Córdoba. Su familia y sus amigas siempre la acompañaron.',
    historia: 'Era de San Luis y vivía en Córdoba. Su mamá, Alejandrina, contó que Azul se sintió mujer desde chiquita y que la familia siempre la acompañó. Su caso fue el primero por el asesinato de una mujer trans que llegó a juicio en Córdoba.',
    fuentes: [['Agencia Presentes', 'https://agenciapresentes.org/en/2019/08/22/juicio-azul-montoro-inedita-condena-por-femicidio-a-joven-trans/']] },

  { nombres: ['Pamela Cobbas', 'Roxana Figueroa', 'Andrea Amarante'], anios: [2024], desde: 2024, lugar: 'Barracas, Buenos Aires, 2024',
    breve: 'Tres lesbianas que compartían casa en Barracas. Pamela y Roxana eran pareja. Andrea había sobrevivido a Cromañón.',
    historia: 'Pamela y Roxana eran pareja y vivían en Barracas. Andrea, sobreviviente de Cromañón, y su compañera Sofía estaban viviendo con ellas. Una placa en el barrio las recuerda y dice que fue lesbicidio. Sofía sobrevivió.',
    fuentes: [['Amnistía Internacional', 'https://www.es.amnesty.org/en-que-estamos/blog/historia/articulo/crimen-barracas-lesbicidio-odio-lgbti/'], ['Agencia Presentes', 'https://agenciapresentes.org/en/2024/11/07/a-seis-meses-del-triple-lesbicidio-en-barracas-senalizan-el-hotel-para-recordar-a-pamela-roxana-y-andrea/']] },

  { nombres: ['Yamila Cuello'], anios: [2009, 2026], desde: 2009, lugar: 'Córdoba, 2009', trata: true,
    breve: 'Tenía 21 años y soñaba con ser abogada. Su hermana Soledad nunca dejó de buscarla. ¿Dónde está Yamila?',
    historia: 'Vivía con su abuela en barrio Coronel Olmedo, en la ciudad de Córdoba, y soñaba con ser abogada. Falta desde el 25 de octubre de 2009. Su hermana Soledad la buscó desde el primer día y denunció que fue víctima de trata. En 2025, un tribunal federal reconoció que la mataron. Su familia todavía no sabe dónde está.',
    fuentes: [['La Nación', 'https://www.lanacion.com.ar/comunidad/yamila-elizabeth-cuello-nid18022023/'], ['Enfant Terrible', 'https://enfantterrible.com.ar/derechos-humanos/juicio-yamila-cuello-trata-personas/'], ['Infobae', 'https://www.infobae.com/judiciales/2025/04/04/caso-yamila-cuello-condenaron-al-ex-novio-de-la-joven-desaparecida-en-2009-en-cordoba/']] },

  { nombres: ['Marita Verón'], anios: [2002], desde: 2002, lugar: 'Tucumán, 2002', trata: true,
    breve: 'La secuestró una red de trata en Tucumán. Su mamá, Susana Trimarco, la busca desde entonces.',
    historia: 'María de los Ángeles, «Marita», tenía 22 años cuando la secuestraron en San Miguel de Tucumán, el 3 de abril de 2002. Buscándola, su mamá, Susana Trimarco, ayudó a rescatar a muchas mujeres e hizo visible la trata en todo el país. Marita sigue desaparecida.',
    fuentes: [['BAE Negocios', 'https://www.baenegocios.com/sociedad/30-de-julio-Dia-Mundial-contra-la-Trata-de-Personas-un-reclamo-urgente-de-justicia-en-tiempos-de-Covid-20200729-0078.html'], ['Huella del Sur', 'https://huelladelsur.ar/2021/01/03/mirando-nos-hacia-el-norte-tucuman-primer-parada/']] },

  { nombres: ['Andrea López'], anios: [2004], desde: 2004, lugar: 'Santa Rosa, La Pampa, 2004', trata: true,
    breve: 'Pampeana, mamá de Emanuel. La colectiva Todas Somos Andrea la recuerda cada año.',
    historia: 'Tenía 25 años y un hijo, Emanuel. Era víctima de explotación sexual. Su mamá, Julia Ferreyra, y la colectiva Todas Somos Andrea la recuerdan cada 10 de febrero en Santa Rosa. La justicia reconoció su femicidio, pero su familia sigue sin saber dónde está.',
    fuentes: [['Agencia FARCO', 'https://agencia.farco.org.ar/noticias/se-cumplieron-20-anos-del-femicidio-de-andrea-lopez-a-manos-del-proxeneta-victor-purreta/'], ['La Arena', 'https://www.laarena.com.ar/la-pampa/una-joven-mujer-que-no-pudo-escapar--2024211080']] },

  { nombres: ['Florencia Pennacchi'], anios: [2005], desde: 2005, lugar: 'Neuquina, falta de Buenos Aires desde 2005', trata: true,
    breve: 'Neuquina que se había mudado a Buenos Aires para estudiar. Su hermano Pedro la sigue buscando.',
    historia: 'Era de Neuquén y se había mudado a Buenos Aires para estudiar. Falta desde el 16 de marzo de 2005. Su familia, sus amistades y sus compañeras de estudio la buscan desde entonces.',
    fuentes: [['La Nación', 'https://www.lanacion.com.ar/comunidad/mujeres-perdidas-nid25022023/'], ['Revista Haroldo', 'https://revistaharoldo.com.ar/nota.php?id=498']] },

  { nombres: ['Johana Ramallo'], anios: [2019], desde: 2017, lugar: 'La Plata, 2017', trata: true,
    breve: 'Platense, mamá de una nena. Su mamá, Marta, la buscó en cada marcha.',
    historia: 'Era de La Plata y tenía una hija. Faltó el 26 de julio de 2017. Su mamá, Marta, la buscó en cada marcha. La causa investiga una red de explotación sexual.',
    fuentes: [['La Nación', 'https://www.lanacion.com.ar/seguridad/reactivan-la-investigacion-por-el-femicidio-de-johana-ramallo-en-la-plata-nid20062021/'], ['ANRed', 'https://www.anred.org/johana-ramallo-la-red-criminal/'], ['Observatorio Lucía Pérez', 'https://observatorioluciaperez.org/femicidios/johana-lujan-ramallo/']] },

  { nombres: ['Sandra Cabrera'], anios: [2004], desde: 2004, lugar: 'Rosario, 2004',
    breve: 'Dirigenta de las trabajadoras sexuales de Rosario. Denunció la explotación de niñas y a la policía que la amparaba.',
    historia: 'Llegó a Rosario desde San Juan y fue secretaria general de AMMAR, el sindicato de trabajadoras sexuales. Recorría las calles para que sus compañeras conocieran sus derechos, y denunció la explotación sexual de niñas y la complicidad policial.',
    fuentes: [['Observatorio Lucía Pérez', 'https://observatorioluciaperez.org/las-olvidadas/'], ['ATE', 'https://ate.org.ar/260128-cabrera-rosario/'], ['Redacción Rosario', 'https://redaccionrosario.com/2021/01/30/la-garra-y-la-experiencia/']] },

  /* mujeres que murieron en una lucha */
  { nombres: ['Hilda Guerrero de Molina'], anios: [], desde: 1967, lugar: 'Bella Vista, Tucumán, 1967', lucha: true,
    breve: 'Organizaba las ollas populares de los ingenios azucareros.',
    historia: 'Nació en Santa Lucía, trabajó desde chica en los cañaverales y tuvo cuatro hijos. Organizaba las ollas populares contra el cierre de los ingenios. La mató la represión en una marcha de trabajadores. El archivo de la FOTIA, el sindicato azucarero, lleva su nombre.',
    fuentes: [['La Izquierda Diario', 'https://www.laizquierdadiario.com/A-48-anos-del-asesinato-de-la-luchadora-Hilda-Guerrero'], ['CONICET', 'https://www.conicet.gov.ar/?p=117656']] },
  { nombres: ['Graciela Acosta', 'Yanina García'], anios: [], desde: 2001, lugar: 'Villa Gobernador Gálvez y Rosario, 2001', lucha: true,
    breve: 'Dos vecinas del Gran Rosario, víctimas de la represión de diciembre de 2001.',
    historia: 'Graciela militaba en su barrio, en Villa Gobernador Gálvez, y criaba sola a sus siete hijos. Yanina tenía 18 años y una nena chiquita. A las dos las mató la represión de diciembre de 2001.',
    fuentes: [['Tiempo Argentino', 'https://tiempoar.com.ar/ta_article/los-muertos-de-la-represion-tienen-nombre'], ['La Capital', 'https://www.lacapital.com.ar/politica/a-20-anos-del-estallido-familiares-las-victimas-frente-un-dolor-que-perdura-n10003912.html']] },
];

/* de dónde salen los nombres de la lista larga; H: su historia y sus fuentes están arriba */
const FUENTES = {
  O: ['Observatorio Lucía Pérez', 'https://observatorioluciaperez.org/femicidios'],
  C: ['La Casa del Encuentro', 'https://www.lacasadelencuentro.org/femicidios03.html'],
  P16: ['Agencia Presentes, 2016', 'https://agenciapresentes.org/2016/12/28/argentina-grave-aumento-los-travesticidios-2016/'],
  P22: ['Agencia Presentes, 2022', 'https://agenciapresentes.org/2022/12/27/argentina-2022-las-victorias-lgbt-y-las-deudas-pendientes/'],
  D: ['Data Crítica', 'https://otrasnarrativas.datacritica.org/travesticidios/'],
  R1: ['Diario Río Negro, una década', 'https://www.rionegro.com.ar/una-decada-de-femicidios-en-la-region-93-mujeres-menos-BI6028311/'],
  R2: ['Diario Río Negro, 2024', 'https://www.rionegro.com.ar/sociedad/femicidios-e-historias-repetidas-en-rio-negro-5-casos-testigo-de-vulnerabilidad-extrema-3445201/'],
  R3: ['Diario Río Negro, familias', 'https://www.rionegro.com.ar/sociedad/familiares-de-victimas-de-femicidio-de-neuquen-y-rio-negro-rechazan-la-propuesta-del-gobierno-de-milei-3984311/'],
  R4: ['Feminacida', 'https://www.feminacida.com.ar/para-otono-uriarte-memoria-y-verdad'],
  M1: ['Mendoza Post, 2016', 'https://www.mendozapost.com/policiales/femicidios-mendoza-primavera-2016-janet-zapata-julieta-gonzalez-ayelen-arroyo/'],
  M2: ['Mendoza Post, desaparecidas', 'https://www.mendozapost.com/policiales/femicidios-argentina-mujeres-desaparecidas-johana-chacon-soledad-olivera/'],
  M3: ['Diario Uno', 'https://www.diariouno.com.ar/policiales/de-florencia-romano-agostina-vega-3-casos-que-revelan-un-patron-violencia-brutal-contra-las-adolescentes-n1561058'],
  M4: ['Los Andes', 'https://www.losandes.com.ar/los-femicidios-mendocinos-que-estremecieron-al-pais-en-los-ultimos-anos'],
  J: ['Revista Cítrica', 'https://www.revistacitrica.com.ar/femicidio-jujuy-violencia-machista-violencia-de-gnero-patriarcado-gerardo-morales'],
  J2: ['Escritura Feminista', 'https://escriturafeminista.com/2020/10/05/la-otra-pandemia-4-femicidios-en-jujuy/'],
  T: ['La Tinta', 'https://latinta.com.ar/2018/09/12/femicidios-trelew-vispera-enm/'],
  N: ['Nueva Mirada', 'https://nuevamiradacorrientes.com/news/presente-los-nombres-que-volvieron-a-la-marcha'],
  L: ['Diario Textual', 'https://diariotextual.com/inicio/index.php/2019/06/28/cuantos-casos-femicidio-se-registrado-la-pampa/'],
  LF: ['LatFem', 'https://latfem.org/en-nombre-de-cecilia/'],
  SJ: ['Tiempo de San Juan', 'http://www.tiempodesanjuan.com/policiales/a-7-anos-de-femicidio-mas-impactante-de-san-juan-un-recuerdo-que-conmueve_1783789153'],
  LN: ['La Nación, Catamarca', 'https://www.lanacion.com.ar/seguridad/femicidio-catamarca-brenda-intento-defenderse-pero-fue-nid2338848/'],
  E: ['El Destape', 'https://www.eldestapeweb.com/sociedad/tucuman/-el-estado-tucumano-es-responsable-masiva-marcha-por-el-femicidio-de-una-profesora--202011314220'],
  CC: ['Cadena Centro', 'https://cadenacentro.com/ultimas/sociedad/femicidios-en-cordoba-como-estan-las-causas-judiciales-de-los-27-asesinatos-de-mujeres-en-2020-y-2021/'],
  MS: ['MST, Paola Acosta', 'https://mst.org.ar/tag/paola-acosta/'],
  LI: ['La Izquierda Diario, Laura Moyano', 'https://www.laizquierdadiario.com/Laura-Moyano'],
  RG: ['Estudio sobre femicidios en Córdoba', 'https://www.researchgate.net/publication/290787651_La_mate_porque_es_mia_femicidios_en_la_provincia_de_Cordoba'],
  DC: ['Diario de Cuyo, 2025', 'https://www.diariodecuyo.com.ar/argentina/doble-femicidio-en-cordoba-la-terrible-declaracion-del-unico-detenido-pablo-laurta-1785849.html'],
  DC2: ['Diario de Cuyo, Unquillo', 'https://www.diariodecuyo.com.ar/policiales/una-joven-fue-asesinada-en-su-casa-detuvieron-a-su-pareja-y-es-el-tercer-femicidio-en-cordoba-1717430.html'],
  NU: ['La Izquierda Diario, Ni Una Menos', 'https://www.laizquierdadiario.com/Ni-Una-Menos'],
  VS: ['La Voz de San Justo', 'http://www.lavozdesanjusto.com.ar/noticias/articulo/decenas-de-mujeres-son-buscadas-en-las-provincias-tras-ser-victimas-de-secuestro-y-trata-de-personas-91236'],
  DD: ['Data Diario', 'https://www.datadiario.com/laplata/sociedad-lp/la-justicia-confirmo-la-responsabilidad-de-la-provincia-por-el-femicidio-de-sandra-ayala-gamboa-202662410360'],
  W: ['Wikipedia', 'https://es.wikipedia.org/wiki/Femicidios_en_Argentina'],
};
/* un nombre por renglón:  nombre | localidad | año | tipo | fuente
   tipo:  t travesticidio o transfemicidio · l lesbicidio · d la siguen buscando · vacío femicidio
   si un dato no está confirmado, se deja vacío */
const TERRITORIOS = {
  'Buenos Aires': `
Oriel Briant|City Bell|1984||C
Alicia Muñiz|Mar del Plata|1988||C
Gladys Mac Donald|La Plata|1992||C
Adriana Barreda|La Plata|1992||C
Liliana Tallarico|La Plata|1994||C
Natalia Melmann|Miramar|2001||C
María Marta García Belsunce|Pilar|2002||C
Sandra Ayala Gamboa|La Plata|2007||DD
Rosana Galliano|Exaltación de la Cruz|2008||C
Melina Romero|San Martín|2014||C
La Jose Zalazar Maturano|Florencio Varela|2016|t|P16
Sofía|Mercedes|2016|t|P16
Lucía Pérez|Mar del Plata|2016||H
Johana Ramallo|La Plata|2017||H
Úrsula Bahillo|Rojas|2021||O
Paula García|Boulogne|2023||O
Vanesa Vera|Morón|2024||O
Mariana Elizabeth Varela|La Plata|2024||O
Elba del Valle Contreras|La Plata|2025||O
Gisela Villagrán|La Plata|2025||O
Noelia Aldana Torres|Burzaco|2025||O
Ana Clara Luna|Ciudad Jardín|2025||O
Brenda del Castillo|Florencio Varela|2025||NU
Morena Verdi|Florencio Varela|2025||NU
Lara Gutiérrez|Florencio Varela|2025||NU`,
  'Ciudad de Buenos Aires': `
Carolina Aló||1996||C
Fabiana Gandiaga||2001||C
Lucila Yaconis|Núñez|2003||C
Florencia Pennacchi|Palermo|2005|d|H
Soledad Bargna||2009||C
Wanda Taddei|Mataderos|2010||C
Ángeles Rawson|Palermo|2013||C
Diana Sacayán|Flores|2015|t|H
Ferni Cristina Ayala Palacios|Zavaleta|2023||O
Pamela Cobbas|Barracas|2024|l|H
Roxana Figueroa|Barracas|2024|l|H
Andrea Amarante|Barracas|2024|l|H
Dámaris Julieth León Guamán|Almagro|2024||O
Laura Agostina Ribeiro||2024||O
María Claudia Fernández|Villa del Parque|2025||O
Matilda Lily López Sanzetenea|San Telmo|2025||O`,
  'Catamarca': `
María Soledad Morales|San Fernando del Valle|1990||H
Valeria Isabel Córdoba|Icaño|2011||O
Vilma Edith Díaz|Catamarca|2013||O
Brenda Micaela Gordillo|Catamarca|2020||LN`,
  'Chaco': `
Maira Benítez||2016|d|LF
Cecilia Strzyzowski|Resistencia|2023||LF
Johana González||2024||N`,
  'Chubut': `
Lucila Panquilef|Esquel|2011||O
Evelyn Tatiana Lehr|Trelew|2018||T
Cintia Guevara Orellano|Trelew|2018||T
Rosa Noemí Acuña|Trelew|2018||T`,
  'Córdoba': `
Nora Dalmasso|Río Cuarto|2006||C
Yamila Cuello|Córdoba|2009|d|H
Pepa Gaitán|Córdoba|2010|l|H
Paola Acosta|Córdoba|2014||MS
Andrea Castana|Córdoba|2015||RG
Laura Moyano|Córdoba|2015|t|LI
Estrella Belén Sánchez|Córdoba|2016|t|P16
Azul Montoro|Córdoba|2017|t|H
Cecilia Basaldúa|Capilla del Monte|2020||CC
Laura Taborda|Córdoba|2020||CC
Beatriz Prado|Córdoba|2023||O
Guadalupe del Valle|Córdoba|2024||O
Noelia Moyano|Unquillo|2025||DC2
Valeria Laviani|Río Ceballos|2025||O
Romina Salas|Córdoba|2025||O
Milagros Micaela Bastos|Córdoba|2025||O
Luna Giardina|Córdoba|2025||DC
Mariel Zamudio|Córdoba|2025||DC`,
  'Corrientes': `
Elizabeth «Eli» Verón|Corrientes|2013||O
Estela Mary Corrales|Alvear|2014||O
Tamara Zalazar||||N
Irina López||||N
Sandra Silguero||||N
María de los Ángeles Gómez||||N
Sofía Fernández||||N
María Belén Zaracho||||N
Rocío Fernández||||N`,
  'Entre Ríos': `
Fernanda Aguirre|San Benito|2004|d|VS
Micaela García|Gualeguay|2017||H
Brenda Alvarenga|Paraná|2024||O
Soledad Andino|Victoria|2025||O
Daiana Magalí Mendieta|Gobernador Mansilla|2025||O`,
  'Formosa': `
Bilma Raquel Juárez|Las Lomitas|2009||O
Victorina Alberto|Comunidad Ayo|2012||O
Erika Rojas|Formosa|2016|t|P16
Rosa de Jesús Ortiz Machuca|Clorinda|2018||O
María Cabana|Las Lomitas|2018||O
Élida Flores|Villa Dos Trece|2018||O`,
  'Jujuy': `
Adriana Marisel Zambrano|Palpalá|2008||C
Zoe Quispe||2016|t|P16
Cesia Reinaga|Abra Pampa|2020||J
Iara Rueda|Palpalá|2020||J
Roxana Mazala|Perico|2020||J
Gabriela Cruz|Palpalá|2020||J2
Jorgelina Carmen Cruz|El Carmen|2023||O
Florencia Agustina Sayes|San Salvador de Jujuy|2024||O
Natividad Cañizares|San Salvador de Jujuy|2024||O
Lucía del Carmen Lera|Perico|2025||O
Tamara Soledad Fierro|Fraile Pintado|2025||O
Felipa Analoca|Potrillo|2025||O`,
  'La Pampa': `
Verónica Feraude||1996||L
Gladys Ester Avendaño||1997||L
Nilda Graciela Flores||1997||L
Andrea López|Santa Rosa|2004|d|H
María del Carmen Paredes||2011||L
Carla Figueroa|General Pico|2011||L
Sofía Viale||2012||L
Brenda Ítalo Andrada||2012||L
Claudia Alicia Goncalvez|Santa Rosa|2014||O`,
  'La Rioja': `
Virginia Díaz|La Rioja|2012||O
Ángela Ojeda|La Rioja|2012||O`,
  'Mendoza': `
Soledad Olivera|Lavalle|2011|d|M2
Johana Chacón|Lavalle|2012|d|M2
Daniela Ayelén Núñez|Las Heras|2016||M4
Janet Zapata|Las Heras|2016||M1
Julieta González|Cacheuta|2016||M1
Ayelén Arroyo|Ugarteche|2016||M1
Melody Barrera|Guaymallén|2020|t|P22
Florencia Romano||2020||M3
Marlene Quiroga|Pareditas|2023||O
Florencia Susana Guiñazú|Guaymallén|2024||O
Flora Inés Moyano|Las Heras|2025||O
Rocío Maribel Collado|San Rafael|2025||O`,
  'Misiones': `
Evelyn Rojas|Posadas|2016|t|P16`,
  'Neuquén': `
Ailin Belén García Lavacara|Neuquén|2013||O
Miriam Flores|Neuquén|||R1
Guadalupe Curual|Villa La Angostura|2021||O
Mónica María Florencia Rodríguez|Centenario|2025||O`,
  'Río Negro': `
Verónica Villar|Cipolletti|1997||H
María Emilia González|Cipolletti|1997||H
Paula González|Cipolletti|1997||H
Otoño Uriarte|Fernández Oro|2006||R4
Dora Romero|Río Colorado|2014||O
Bella Inostroza|General Roca|2016|t|P16
Micaela Bravo|Bariloche|2016||R1
Ruth Sagaut|Bariloche|2016||R1
Natalia Báez|Bariloche|2016||R1
Agustina Atencio|Catriel|2020||R2
Eduarda Santos|Bariloche|2022||R2
Agustina Fernández|Cipolletti|2022||R3
Claudia Casmuz||||R2
Silvia Martin|Bariloche|2023||O
Cristina Estefanía Civardi|Bariloche|2025||O`,
  'Salta': `
Cassandre Bouvier|San Lorenzo|2011||C
Houria Moumni|San Lorenzo|2011||C
María Cash||2011|d|VS
Mirna Di Marzo|||t|D
Ana Vargas|Salta|2023||O
Ayelén Magalí Guadalupe Guantay|Salta|2024||O
Nelly Alejandrina Juárez|Salta|2025||O
Gladys Fany Guitian|El Divisadero|2025||O`,
  'San Juan': `
Elsa Beatriz Sánchez|Pocito|2011||O
Brenda Requena||2019||SJ`,
  'San Luis': `
Rocío Anabel Bordoña|Villa Mercedes|2013||O`,
  'Santa Cruz': `
Juana Vargas Cunquel|Río Gallegos|2012||O
Marcela Chocobar|Río Gallegos|2015|t|H`,
  'Santa Fe': `
Sandra Cabrera|Rosario|2004||H
Chiara Páez|Rufino|2015||C
Alejandra Ironici|Santa Fe|2022|t|P22
Graciela Edith Mendoza|Santa Fe|2023||O
Noelia Ramírez|Arroyo Leyes|2024||O
Analía Danila Ovando|Villa Guillermina|2025||O
Roxana Gabriela Villagra|Santa Fe|2025||O`,
  'Santiago del Estero': `
Leyla Bshier Nazar|La Banda|2003||H
Patricia Villalba|La Banda|2003||H
Alba Ester Sarria|Quebrachos|2013||O
Emilse Yanet Maldonado|Santiago del Estero|2014||O
Silvia Alicia Acevedo|Santiago del Estero|2024||O`,
  'Tierra del Fuego': `
Alicia Consuelo Muñoz Muriche|Tolhuin|2013||O`,
  'Tucumán': `
Marita Verón|San Miguel de Tucumán|2002|d|H
Paulina Lebbos|San Miguel de Tucumán|2006||H
Paola Tacacho|San Miguel de Tucumán|2020||E
Alejandra «La Power» Benítez||2020|t|D
Rosa Alejandra Celiz|Estación Aráoz|2023||O
Mirta Lazarte|San Miguel de Tucumán|2023||O
Paula Alessandra Octaviano|Alderetes|2024||O
Marta del Valle Santillán|Barrio Victoria|2025||O
Juana del Carmen Bustos|Cruz Alta|2025||O
Tamara Gimena Sánchez|San Miguel de Tucumán|2025||O`,
  'Nos falta saber de dónde eran': `
Ana María Domínguez||2000||C
Fátima Catán||2010||C
Araceli Ramos||2013||C
Daiana García||2015||W
Fabiola Ramírez|||t|D
Lourdes Anahí Reinoso|||t|D
Gala Estefanía Perea|||t|D
Vicky Nieva|||t|D`,
};

/* A quiénes se nombra antes de cada marcha: [nombres, por qué ese año o ese lugar, respuesta] */
const DONDE = '¿Dónde está?';
const MARCHAS = {
  1992: ['Neuquén, a 500 años de la invasión', [
    [['Aimé Painé'], 'Cantora mapuche de Río Negro. Llevó la lengua y la música de su pueblo a los escenarios. Murió en 1987.'],
    [['María Soledad Morales'], 'Catamarca, 1990. Las marchas del silencio por ella sacudieron al país.']]],
  1993: ['Tucumán, donde cerraron los ingenios', [
    [['Hilda Guerrero de Molina'], 'Bella Vista, 1967. Organizaba las ollas populares de los ingenios azucareros.'],
    [['Irma Bonsignori', 'Adelaida Becerra de Arias', 'Chala Sánchez'], 'Viajaban a este Encuentro. Llegan con nosotras.']]],
  2003: ['Rosario, después del 2001', [
    [['Graciela Acosta', 'Yanina García'], 'Gran Rosario, diciembre de 2001. Víctimas de la represión.'],
    [['Marita Verón'], 'Tucumán, 2002. La secuestró una red de trata. Su mamá la busca por todo el país.', DONDE],
    [['Leyla Bshier Nazar', 'Patricia Villalba'], 'Santiago del Estero, 2003. Ese año se marchaba en silencio por ellas.']]],
  2023: ['Bariloche, en la Patagonia', [
    [['Ruth Sagaut', 'Natalia Báez', 'Micaela Bravo'], 'Bariloche, 2016. Por ellas, la ciudad salió a la calle.'],
    [['Eduarda Santos'], 'Bariloche, 2022. Era mamá de tres.'],
    [['Marcela Chocobar', 'Bella Inostroza'], 'Río Gallegos, 2015. General Roca, 2016. Mujeres trans de la Patagonia.'],
    [['Cecilia Strzyzowski'], 'Resistencia, 2023. Ese año, miles marcharon por ella.']]],
  2024: ['Jujuy, 2024', [
    [['Marina Vilte'], 'Maestra, coplera y sindicalista jujeña. Desaparecida en 1976.'],
    [['Cesia Reinaga', 'Iara Rueda', 'Roxana Mazala', 'Gabriela Cruz'], 'Jujuy, septiembre de 2020. La provincia se levantó por ellas.'],
    [['Zoe Quispe'], 'Jujuy, 2016. Integraba la organización trans Damas de Hierro.'],
    [['Pamela Cobbas', 'Roxana Figueroa', 'Andrea Amarante'], 'Barracas, mayo de 2024. Lesbianas. Ese año se marchó por ellas.']]],
  2026: ['Córdoba', [
    [['Yamila Cuello'], 'Barrio Coronel Olmedo, 2009. Su hermana Soledad nunca dejó de buscarla.', DONDE],
    [['Pepa Gaitán'], 'Parque Liceo, 2010. Por ella existe el Día de la Visibilidad Lésbica.'],
    [['Laura Moyano', 'Azul Montoro'], 'Córdoba, 2015 y 2017. Mujeres trans.'],
    [['Paola Acosta'], 'Córdoba, 2014. Era mamá de tres. Su hermana Maru sigue su lucha.'],
    [['Luna Giardina', 'Mariel Zamudio'], 'Córdoba, 2025. Hija y madre.']]],
};

const M = window.motor, { T, S } = M, $ = i => document.getElementById(i);
const delAnio = a => RECORDADAS.filter(r => r.anios.includes(+a));
const GENTE = Object.entries(TERRITORIOS).flatMap(([prov, t]) => t.trim().split('\n').map(x => { const [nombre, lugar, anio, tipo, f] = x.split('|').map(v => v.trim()); return { nombre, lugar, anio: +anio || 0, tipo, f, prov }; }));
/* de qué provincia es cada sede */
const PROVINCIA = { 'Buenos Aires': ['Ciudad de Buenos Aires', 'Buenos Aires'], 'La Plata': ['Buenos Aires'], 'Mar del Plata': ['Buenos Aires'], Rosario: ['Santa Fe'], 'Termas de Río Hondo': ['Santiago del Estero'], Bariloche: ['Río Negro'], 'Paraná': ['Entre Ríos'], Posadas: ['Misiones'], Resistencia: ['Chaco'], Trelew: ['Chubut'] };
const junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];

document.head.insertAdjacentHTML('beforeend', `<style>
#presente{position:absolute;inset:0;z-index:6;display:grid;align-content:start;justify-items:center;gap:16px;padding:max(96px,17vh) 20px 20px;text-align:center;color:#fff8ea;background:linear-gradient(#1c0b38f2 45%,#1c0b3899 75%,#1c0b3866);pointer-events:auto!important}#presente[hidden]{display:none}
#presente .nom{margin:0;font:400 clamp(46px,13vmin,108px)/.98 "Caveat Brush",cursive;text-wrap:balance;max-width:9em;animation:nombrar .9s ease-out}
#presente .nom.varias{font-size:clamp(33px,8.6vmin,66px);max-width:13em}#presente .por{margin:0;font:400 25px/1.1 "Caveat Brush",cursive;color:#ffcb3d}#presente .lug{margin:0;max-width:26em;text-wrap:balance;font:500 19px/1.3 Barlow,system-ui,sans-serif;color:#eadcf7}
#presente button{min-height:60px;padding:8px 34px 12px;border:0;border-radius:22px 9px 26px 10px/12px 24px 10px 22px;background:#ffc72e;color:#33204f;font:400 36px/1 "Caveat Brush",cursive;box-shadow:3px 4px 0 #0006;cursor:pointer;touch-action:manipulation}
#presente.voz{background:linear-gradient(#1c0b38cc 45%,#1c0b3833 75%,#1c0b3800)}#presente.voz button{background:none;box-shadow:none;color:#ffcb3d;font-size:clamp(46px,12vmin,92px);padding:0;text-shadow:0 3px 0 #1c0b38,0 0 20px #1c0b38}#presente.voz .nom,#presente.voz .lug{text-shadow:0 3px 0 #1c0b38,0 0 20px #1c0b38}
#hud:has(#presente:not([hidden])) :is(#tactil,#bombo,#lema,#camino,#datos,#aviso){visibility:hidden}#hud:has(#presente:not([hidden])) #bPausa{z-index:7}
@keyframes nombrar{from{opacity:0;transform:translateY(10px)}}@media(prefers-reduced-motion:reduce){#presente .nom{animation:none}}
@media(max-height:480px){#presente{gap:6px;padding-top:14px}#presente .por{font-size:20px}#presente .lug{font-size:16px}#presente .nom{font-size:40px;max-width:none}#presente .nom.varias{font-size:28px;max-width:20em}#presente button{min-height:48px;font-size:28px;padding:4px 26px 8px}#presente.voz button{font-size:42px}}
.nombramos{margin:12px auto 4px;padding:10px 15px 11px;max-width:27em;border-left:5px solid #7a3fc0;border-radius:3px 10px 8px 3px;background:#eadcf7;color:#33204f;text-align:left;font:500 16px/1.35 Barlow,system-ui,sans-serif}.nombramos span+b{margin-top:9px}.nombramos b{display:block;font:400 23px/1.05 "Caveat Brush",cursive;color:#5a2494;margin-bottom:3px}
#mesa.cierre .nombramos{display:block;margin:0;font-size:16px}@media(max-aspect-ratio:115/100){#mesa.cierre:has(.nombramos){max-height:74%;gap:9px;padding:16px 18px 18px}}@media(max-height:480px){#mesa.cierre .nombramos{font-size:14px;padding:6px 11px}#mesa.cierre .nombramos b{font-size:19px}}
.sep:not(#x){margin:26px 0 0!important;font:400 31px/1.05 "Caveat Brush",cursive!important;color:#b3164a!important}#caja details{border-top:2px dashed #5a249455}#caja summary{min-height:48px;display:flex;align-items:center;gap:9px;cursor:pointer;font-weight:700;font-size:18px;list-style:none}#caja summary::-webkit-details-marker{display:none}#caja summary::before{content:"▸";color:#7a3fc0}#caja details[open] summary::before{content:"▾"}#caja summary span{padding:1px 9px;border-radius:11px;background:#5a2494;color:#fff;font-size:14px}.todas{list-style:none;padding:0;margin:0 0 10px}.todas li{padding:5px 0;line-height:1.3}.todas i{display:inline-block;padding:0 8px;border-radius:9px;background:#fff8ea;color:#5a2494;font:600 13px/1.5 Barlow,system-ui,sans-serif}
.memorial{list-style:none;padding:0;margin:14px 0 0}.memorial li{padding:15px 0 14px;border-top:2px dashed #5a249455}.memorial h3{margin:0;font:400 28px/1.02 "Caveat Brush",cursive;color:#5a2494}.memorial .lg{margin:3px 0 0;font-weight:600;font-size:15px}.memorial p{margin:7px 0 0}
#caja .l144{margin:18px 0 4px;padding:14px 17px;border-radius:12px 7px 14px 8px;background:#5a2494;color:#fff}#caja .l144 p{margin:4px 0 0;color:#fff}#caja .l144 a:not(#x){color:#ffd95e;font-weight:800;font-size:22px}
</style>`);

/* ---------- 1. «¡Presente!» antes de la marcha ----------
   La marcha queda quieta y en silencio. Se responde tocando el botón;
   si nadie lo toca, después de unos segundos responde la multitud. */
$('hud').insertAdjacentHTML('beforeend', '<div id="presente" role="group" aria-label="Las nombramos" hidden><p class="por"></p><p class="nom" aria-live="polite"></p><p class="lug"></p><button type="button">¡Presente!</button></div>');
const caja = $('presente'), nom = caja.querySelector('.nom'), por = caja.querySelector('.por'), lug = caja.querySelector('.lug'), dice = caja.querySelector('button');
const ESPERA = 10, RESPUESTA = 2;
new MutationObserver(() => { if ($('hud').hidden) caja.hidden = true; }).observe($('hud'), { attributes: true, attributeFilter: ['hidden'] });
const mostrar = c => { const [ns, l, grito] = c.lista[c.i]; c.t = 0; c.voz = false; caja.className = ''; nom.textContent = junta(ns); nom.classList.toggle('varias', ns.length > 1); por.textContent = c.por; dice.textContent = grito || (ns.length > 1 ? '¡Presentes!' : '¡Presente!'); nom.style.animation = 'none'; void nom.offsetWidth; nom.style.animation = ''; lug.textContent = l; caja.hidden = false; dice.disabled = false; dice.focus({ preventScroll: true }); };
const responder = c => { if (!c || c.voz) return; c.voz = true; c.t = 0; caja.className = 'voz'; S.bombo(.7); [196, 247, 294, 392].forEach(f => S.nota(f, 1.7, .09)); };
dice.onclick = () => responder(M.J?.ceremonia);
/* la columna ya está formada antes de nombrar */
const formar = j => j.col.forEach((p, i) => { const f = i < 4 ? 0 : 1 + ((i - 4) / 6 | 0); p.x = j.x + (i < 4 ? (i - 1.5) * 2.5 : ((i - 4) % 6 - 2.5) * 1.55); p.z = -j.s + f * 1.75; });
function ceremonia(j, dt) {
  const c = j.ceremonia; if (dt < .001) return; /* el primer cuadro se dibuja detrás del cartel */
  if (caja.hidden) { document.activeElement?.blur?.(); $('aviso').className = ''; formar(j); mostrar(c); }
  c.t += dt;
  if (!c.voz) { if (c.t > ESPERA) responder(c); }
  else if (c.t > RESPUESTA) { if (++c.i < c.lista.length) mostrar(c); else { j.ceremonia = null; caja.hidden = true; } }
}

/* ---------- 3. Carteles con nombres en la marcha ---------- */
function carteles(j) {
  const a = +j.n.anio, van = [...new Set([...(MARCHAS[a]?.[1] || []).flatMap(c => c[0]), ...RECORDADAS.filter(r => r.desde <= a).flatMap(r => r.nombres)])].slice(0, 16);
  j.nombradas = van.map(n => {
    const p = n.split(' '), k = Math.ceil(p.length / 2), g = new T.Group(), papel = M.letrero(p.length < 2 ? p : [p.slice(0, k).join(' '), p.slice(k).join(' ')], 2.35, 1.25, '#fffdf6', '#5a2494', '#7a3fc0', 1);
    papel.position.y = 2.75; g.add(papel, M.malla([[M.cil(.035, .035, 2.3, 4), '#7a5a42', 0, 1.05, -.03]])); g.visible = false; j.esc.add(g); return g;
  });
  /* quien lleva un cartel levanta la mano para sostenerlo */
  const G = j.gente, poner = G.poner; G.poner = function (p, ...r) { if (p.nombra) p.lleva = 1; return poner.call(this, p, ...r); };
}
const lugar = k => 12 + k * 7; /* entre quienes llevan banderas y pancartas */
function llevar(j) {
  j.nombradas?.forEach((g, k) => { const p = j.col[lugar(k)]; g.visible = !!p && p.z < M.cam.position.z - 2; if (p) { p.nombra = 1; g.position.set(p.x + .3, .95, p.z + .05); g.rotation.set(0, Math.sin(p.f) * .12, Math.sin(j.t * 2 + p.f) * .05); } });
}

for (const C of [M.Marcha, window.comision?.Agua].filter(Boolean)) {
  const P = C.prototype;
  if (Object.hasOwn(P, 'paso')) { const paso = P.paso; P.paso = function (dt) {
    if (!this.ceremonia) { const r = paso.call(this, dt); if (C === M.Marcha) llevar(this); return r; }
    if (!this.dentro) { /* la marcha espera quieta; al responder, levantan los brazos */
      this.dentro = true; ceremonia(this, dt);
      const tirar = this.papel.tirar; this.papel.tirar = () => {}; if (this.ceremonia?.voz) this.final = 9; try { paso.call(this, 0); } finally { this.papel.tirar = tirar; this.final = 0; this.dentro = false; }
      if (C !== M.Marcha) return;
    } else paso.call(this, 0);
    llevar(this);
  }; }
}
{ const P = M.Marcha.prototype, empezar = P.empezar, accion = P.accion;
  P.empezar = function () { empezar.call(this); caja.hidden = true; carteles(this); const m = MARCHAS[this.n.anio]; this.ceremonia = m ? { por: m[0], lista: m[1], i: 0, t: 0 } : null; };
  P.accion = function () { if (this.ceremonia) return responder(caja.hidden ? null : this.ceremonia); return accion.call(this); }; }

/* ---------- 2. «La nombramos», al terminar un año ---------- */
/* además de las historias, suma nombres de ese territorio y de ese momento */
function bloque(n) {
  const a = +n?.anio; if (!a || n.pausa) return null; const l = delAnio(a), ya = new Set(l.flatMap(r => r.nombres)), d = document.createElement('div'); d.className = 'nombramos';
  const linea = (t, x) => { const b = document.createElement('b'), s = document.createElement('span'); b.textContent = t; s.textContent = x; d.append(b, s); };
  for (const r of l) linea(`${r.nombres.length > 1 ? 'Las nombramos' : 'La nombramos'}: ${junta(r.nombres)}`, r.breve);
  const lejos = g => g.anio ? Math.abs(g.anio - a) : 60, texto = q => junta(q.map(g => g.anio || g.lugar ? `${g.nombre} (${[g.lugar, g.anio || ''].filter(Boolean).join(', ')})` : g.nombre)) + '.', saca = f => { const q = GENTE.filter(g => !ya.has(g.nombre) && f(g)).sort((x, y) => (y.lugar === n.sede) - (x.lugar === n.sede) || lejos(x) - lejos(y)).slice(0, 3); q.forEach(g => ya.add(g.nombre)); return q; };
  const prov = PROVINCIA[n.sede] || [n.sede], aca = saca(g => prov.includes(g.prov)), dia = l.length ? [] : saca(g => lejos(g) < 2);
  if (aca.length) linea(l.length ? 'También de este territorio' : 'Las nombramos, de este territorio', texto(aca)); if (dia.length) linea('Y de esos años', texto(dia));
  return d.children.length ? d : null;
}
/* se ve apenas termina el año: arriba del resultado, o justo antes de la insignia */
const revisar = () => {
  const c = $('caja'), m = $('mesa'), n = M.nivel;
  if (!c.querySelector('.nombramos')) { const p = c.querySelector('.recuerdo'), g = c.querySelector('.granins:not(.falta)'); if (p) { const b = bloque(n); if (b) { if (c.querySelector('.est')) c.querySelector('h2').after(b); else p.before(b); } } else if (g) { const e = c.querySelector('.eta')?.textContent.match(/(19|20)\d\d/)?.[0], b = bloque(NIVELES.find(x => +x.anio === +e)); if (b) c.append(b); } }
  const p = m?.querySelector('.recuerdo'); if (p && !m.querySelector('.nombramos')) { const r = delAnio(n?.anio)[0]; if (r) { const d = document.createElement('div'); d.className = 'nombramos'; const b = document.createElement('b'), t = document.createElement('span'); b.textContent = `${r.nombres.length > 1 ? 'Las nombramos' : 'La nombramos'}: ${junta(r.nombres)}`; t.textContent = r.breve; d.append(b, t); p.before(d); } }
};
const mirar = new MutationObserver(revisar); for (const i of ['caja', 'mesa']) if ($(i)) mirar.observe($(i), { childList: true });

/* ---------- 4. La página «Memoria» ---------- */
function memoria() {
  const ficha = r => `<li><h3>${junta(r.nombres)}</h3><p class="lg">${r.lugar}</p><p>${r.historia}</p><p class="fte">${r.fuentes.length > 1 ? 'Fuentes' : 'Fuente'}: ${r.fuentes.map(([t, u]) => `<a href="${encodeURI(u)}" target="_blank" rel="noopener">${t}</a>`).join(', ')}.</p></li>`;
  const ROTULO = { t: 'transfemicidio o travesticidio', l: 'lesbicidio', d: 'la siguen buscando' }, reales = GENTE.length;
  const lista = Object.keys(TERRITORIOS).map(p => { const q = GENTE.filter(g => g.prov === p), f = [...new Set(q.map(g => g.f))].filter(k => FUENTES[k]).map(k => FUENTES[k]); return `<details><summary>${p} <span>${q.length}</span></summary><ul class="todas">${q.map(g => `<li><b>${g.nombre}</b> ${[g.lugar, g.anio || ''].filter(Boolean).join(', ')}${g.tipo ? ` <i>${ROTULO[g.tipo]}</i>` : ''}</li>`).join('')}</ul>${f.length ? `<p class="fte">${f.length > 1 ? 'Fuentes' : 'Fuente'}: ${f.map(([t, u]) => `<a href="${encodeURI(u)}" target="_blank" rel="noopener">${t}</a>`).join(', ')}.</p>` : ''}</details>`; }).join('');
  const parte = (t, x, f) => `<h3 class="sep">${t}</h3>${x ? `<p>${x}</p>` : ''}<ul class="memorial">${RECORDADAS.filter(f).map(ficha).join('')}</ul>`;
  M.panel(`<h2>Memoria</h2><p>En los Encuentros marchamos también por las que nos faltan. Acá nombramos a algunas víctimas de femicidio, travesticidio, transfemicidio, lesbicidio y trata.</p><p><b>Acá hay ${reales} nombres, y son muchas más.</b> El <a href="https://observatorioluciaperez.org/femicidios" target="_blank" rel="noopener">Observatorio Lucía Pérez</a> lleva un registro público de miles de casos.</p>
  <div class="l144"><p>Si vos o alguien que conocés vive violencia de género:</p><p><a href="tel:144">Llamá al 144</a></p><p>Es gratis y atiende las 24 horas, todos los días. En una emergencia, <a href="tel:911" style="font-size:inherit">911</a>.</p></div>
  <h3 class="sep">Sus nombres, por territorio</h3><p>Tocá una provincia.</p>${lista}
  ${parte('Trata, explotación sexual y desaparecidas', 'Muchas familias todavía preguntan dónde están.', r => r.trata)}
  ${parte('Quiénes eran', '', r => !r.trata && !r.lucha && !r.viajeras)}
  ${parte('Mujeres que murieron en una lucha', '', r => r.lucha)}
  ${parte('Compañeras que viajaban a un Encuentro', '', r => r.viajeras)}
  ${CONTACTO ? '<p id="mCon"></p>' : ''}<div class="botones"><button class="pri" id="bX">Volver</button></div>`, 'bX', 'mujer');
  if (CONTACTO) $('mCon').textContent = `¿Sos familiar, amiga o parte de una organización y querés corregir, sumar o sacar un nombre? Escribinos: ${CONTACTO}`;
  $('caja').scrollTop = 0; $('bX').onclick = M.cerrar;
}
{ const b = document.createElement('button'); b.type = 'button'; b.id = 'bMemoria'; b.textContent = 'Memoria'; b.onclick = memoria; $('bMujeres').after(b); }
window.memoria = { abrir: memoria, RECORDADAS, GENTE, MARCHAS, bloque };
}