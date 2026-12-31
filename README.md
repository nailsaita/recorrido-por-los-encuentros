# Recorrido de la Historia de los Encuentros

Juego 3D para el navegador, en HTML, CSS y JavaScript. No hay que instalar ni compilar nada.

## Probarlo en tu compu

1. Abrí la carpeta en Visual Studio Code.
2. Instalá la extensión "Live Server".
3. Clic derecho en `index.html` y "Open with Live Server".

Cada vez que guardás un archivo, la página se recarga sola.
Si tenés Python, también sirve `python -m http.server 8000` y abrir `http://localhost:8000`.

## Subirlo a tu dominio

1. En `index.html`, cambiá `TU-DOMINIO` por tu dirección real (está dos veces, arriba de todo). Si va en una carpeta, incluila: `https://misitio.org/juego/portada.jpg`.
2. Subí **todo el contenido** de esta carpeta, con `lib` incluida.
3. Usá `https`: sin eso, no funcionan los botones de copiar y compartir.

Cuando cambies un archivo `.js`, cambiá también el número `?v=20261231` de `index.html`. Así nadie se queda con la versión vieja.

## Qué hay en cada archivo

| Archivo | Qué se cambia ahí |
|---|---|
| `index.html` | Página, menú, botones, colores y tamaños |
| `niveles.js` | Años, sedes, rutas, paradas, cortes, marchas, fichas y fuentes |
| `palabras.js` | Juegos de palabras de cada año (arriba está explicado cada tipo) |
| `postales.js` | La postal de cada Encuentro: frase, fuente y dibujo |
| `ciudades.js` | Las 19 ciudades: ubicación, dibujo y lugar emblemático en 3D |
| `viaje.js` | Historia de Elena, Alma, Luna y sus amigas; insignias; quienes ayudan |
| `mochila.js` | Qué se lleva en la mochila y los problemas del camino |
| `mujeres.js`, `simbolos.js` | Historias de las referentas y sus dibujos |
| `comision.js` | Viandas, agua, plaza, comisión, pegatina y bandera |
| `mapa.js` | Mapa del país, boleto y álbum |
| `motor.js` | Cómo funciona el juego: manejo, ciudad, marcha y sonido |
| `portada.jpg`, `icono.svg` | Imagen al compartir e ícono de la pestaña |
| `lib/three.min.js` | Three.js 0.160.0, la biblioteca 3D (no se toca) |

Para cambiar textos alcanza con `niveles.js`, `palabras.js`, `postales.js`, `viaje.js` y `mujeres.js`.

## Cambios frecuentes en `motor.js`

- Velocidad del reloj de la ruta: buscá `this.min += dt * 2`. Más chico es más tiempo.
- Hora del acto: es `1080`, en minutos (18 x 60). Está en varios lugares, además de los textos.

## Revisar antes de subir

Si tenés Node, `node --check motor.js` avisa si quedó un error de escritura.

## Para tener en cuenta

- El avance se guarda en el navegador de cada persona. No hay servidor ni base de datos.
- Las letras se cargan de Google Fonts. Sin internet, el juego usa otras.
- Three.js tiene licencia MIT (`lib/LICENSE-three.txt`).

- El contorno del mapa es de Natural Earth (dominio público).
