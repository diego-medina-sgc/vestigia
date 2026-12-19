# Vestigia

Tour virtual del campus de St George's College Quilmes. Web app mobile-first (MapLibre + OpenFreeMap).

## Datos por sede
- `index.html` es el motor: no lleva datos de una sede en particular.
- `quilmes.js` tiene los datos de Quilmes: paradas, historias, red de caminos y de autos, estacionamientos, portones, hitos y reels. Su contenido ampliado, los perfiles y el inglés siguen en `ampliado.js`, `perfiles.js` e `i18n-content.js`.
- `north.js` y `north-extra.js` tienen los datos de North.
- Cada sede tiene su red de autos (`VEH`). La de North está en lon/lat en `north.js` (portones de Mosconi y de 25 de Mayo, playa grande y rotonda); el motor la pasa a px.
- Cada sede tiene su `CFG`: geojson del mapa (la versión de caché `?v=` se sube ahí), árboles, centro y giro del mapa, parada que no puede faltar (`must`), año de inicio del viaje en el tiempo (`hstart`) y contacto de Admisiones. Alumni es uno solo, en el motor.
- Queda en el motor el marco de coordenadas común (W, H, GEO, M_PER_PX): lo usan las dos sedes. La versión de caché de los audios sigue en la línea `new Audio(` de index.html.
