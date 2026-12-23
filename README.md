# Vestigia

Tour virtual del campus de St George's College Quilmes. Web app mobile-first (MapLibre + OpenFreeMap).

## Datos por sede
- `index.html` es el motor: no lleva datos de una sede en particular.
- `quilmes.js` tiene los datos de Quilmes: paradas, historias, red de caminos y de autos, estacionamientos, portones, hitos y reels. Su contenido ampliado, los perfiles y el inglés siguen en `ampliado.js`, `perfiles.js` e `i18n-content.js`.
- `north.js` y `north-extra.js` tienen los datos de North.
- Cada sede tiene su red de autos (`VEH`). La de North está en lon/lat en `north.js` (portones de Mosconi y de 25 de Mayo, playa grande y rotonda); el motor la pasa a px.
- Cada sede tiene su `CFG`: geojson del mapa (la versión de caché `?v=` se sube ahí), árboles, centro y giro del mapa, parada que no puede faltar (`must`), año de inicio del viaje en el tiempo (`hstart`) y contacto de Admisiones. Alumni es uno solo, en el motor.
- Queda en el motor el marco de coordenadas común (W, H, GEO, M_PER_PX): lo usan las dos sedes. La versión de caché de los audios sigue en la línea `new Audio(` de index.html.

## 3D por sede
- `3d/mapa3d.js` es el motor del 3D y `3d/kit.js` las piezas comunes. Lo propio de cada sede (edificios, sol, suelo, entorno) está en `3d/sede-quilmes.js` y `3d/sede-north.js`.
- Los edificios de North están en `3d/edificios-north/`, su lugar y giro en `3d/ubicaciones-north.json`, y muro, portones, galerías y canchas en `3d/entorno-north.js`.
- Al cambiar un archivo de sede, subir su `?v=` en `3d/mapa3d.js`; al cambiar `mapa3d.js`, subir el suyo en `index.html`.
