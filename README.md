# Vestigia

Tour virtual del campus de St George's College Quilmes. Web app mobile-first (MapLibre + OpenFreeMap).

## Datos por sede
- `index.html` es el motor: no lleva datos de una sede en particular.
- `quilmes.js` tiene los datos de Quilmes: paradas, historias, red de caminos y de autos, estacionamientos, portones, hitos y reels. Su contenido ampliado, los perfiles y el inglés siguen en `ampliado.js`, `perfiles.js` e `i18n-content.js`.
- `north.js` y `north-extra.js` tienen los datos de North.
- North todavía usa la red de autos de Quilmes (`QUILMES.VEH`), igual que antes de separar los datos.
