// Capilla (1914, gótico inglés temprano, Chambers & Thomas).
// Planta: contorno del mapa (campus.geojson, sid capilla) rotado a su eje (16,6° al norte del este) y en metros:
//   torre u 0,4-5,3 / v -3,7-1,1 (13 m de alto); nave u 3,1-14,3 / v -6,3-3,7; crucero u 14,3-21,6 / v -9,3-6,7;
//   presbiterio u 21,5-25,1 / v -5,2-2,5. Alero 4,6 m y techo de 6,4 m (datos del mapa).
// Fachada y materiales: fotos capilla-1, capilla-b28 y capilla-d1..d4 (ladrillo a la vista, tejas planas marrón oscuro,
// ventanas ojivales con marco de piedra, torre almenada con reloj y mástil, ventilaciones en el techo).
// Ejes acá: x = este (u - 12,75), z = sur (-(v + 1,3)). La foto b28 mira desde el sur.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, lanceta, lancetas, contrafuerte, almenas, reloj, add, tubo, puerta } = K;
  const X = u => u - 12.75, Z = v => -(v + 1.3);
  // colores medidos en capilla-b28: ladrillo oscuro y gastado (marrón grisáceo), tejas marrón grisáceo, piedra gris
  K.tono('brick', { ladrillo: ['#6A4A40', '#5C3F36', '#76544A', '#523831', '#7E5B4E', '#63443B', '#6F5045'], mortero: '#8C8478', blender: { c1: '#5E4038', c2: '#6C4A3F', v0: '#4A342D', v1: '#7A5A4D', mortero: '#8A8075' } });
  K.tono('roof', { tejas: ['#5B4E48', '#4E433E', '#66574F', '#574A43', '#6A5D55', '#4A403B'], fondo: '#231c18', blender: { c1: '#4A403B', c2: '#5A4C44', v0: '#3E3531', v1: '#6A5C53', liquen: '#8a8577' } });
  K.M.stone.color.set('#cfc6b6'); K.M.stone.userData = { c1: '#A39A8A', c2: '#B8AE9C' };

  const EAVE = 3.6;   // en la foto la pared es baja y el techo domina (el mapa dice 4,6; se ajustó a la foto)
  const nave = [X(3.1), X(14.3), Z(3.7), Z(-6.3)];        // x0 x1 z0 z1
  const cruc = [X(14.3), X(21.6), Z(6.7), Z(-9.3)];
  const pres = [X(21.5), X(25.1), Z(2.5), Z(-5.2)];
  const torre = [X(0.4), X(5.3), Z(1.1), Z(-3.7)];
  const pend = 7.0 / 5;                                  // pendiente del techo de la nave (alto / medio ancho)

  // ---- aberturas (antes de las paredes) ----
  const naveS = wall(nave[0], nave[3], nave[1], nave[3], 0, 1), naveN = wall(nave[1], nave[2], nave[0], nave[2], 0, -1);
  for (const u of [5.2, 8.6]) { lancetas(naveS, u, 1.0, 1.45, 1.55, 3); lancetas(naveN, naveN.L - u, 1.0, 1.45, 1.55, 3); }
  lanceta(naveS, 3.0, 1.0, 0.5, 1.9, { hood: true });
  const crS = wall(cruc[0], cruc[3], cruc[1], cruc[3], 0, 1), crN = wall(cruc[1], cruc[2], cruc[0], cruc[2], 0, -1);
  lanceta(crS, crS.L / 2, 1.5, 0.9, 4.2, { hood: true }); lanceta(crN, crN.L / 2, 1.5, 0.9, 4.2, { hood: true });
  const crE = wall(cruc[1], cruc[3], cruc[1], cruc[2], 1, 0), crO = wall(cruc[0], cruc[2], cruc[0], cruc[3], -1, 0);
  lanceta(crE, 1.4, 1.4, 0.55, 2.0); lanceta(crE, crE.L - 1.4, 1.4, 0.55, 2.0);
  lanceta(crO, 1.4, 1.4, 0.55, 2.0); lanceta(crO, crO.L - 1.4, 1.4, 0.55, 2.0);
  const prE = wall(pres[1], pres[3], pres[1], pres[2], 1, 0);
  lancetas(prE, prE.L / 2, 1.6, 2.8, 3.6, 3, { depth: 0.25 });   // la ventana grande del altar (vitral de la vida de Cristo)
  const prS = wall(pres[0], pres[3], pres[1], pres[3], 0, 1), prN = wall(pres[1], pres[2], pres[0], pres[2], 0, -1);
  lanceta(prS, prS.L - 1.6, 1.5, 0.55, 2.0); lanceta(prN, 1.6, 1.5, 0.55, 2.0);
  const toS = wall(torre[0], torre[3], torre[1], torre[3], 0, 1), toO = wall(torre[0], torre[2], torre[0], torre[3], -1, 0), toN = wall(torre[1], torre[2], torre[0], torre[2], 0, -1);
  lanceta(toS, 1.25, 1.6, 0.5, 2.6, { hood: true });  // ventana ojival angosta (Diego: ahí no hay puerta)
  lanceta(toO, toO.L / 2, 2.2, 0.45, 2.4, { hood: true }); lanceta(toO, toO.L / 2, 6.6, 0.4, 1.6);
  lanceta(toS, toS.L / 2, 6.6, 0.4, 1.6); lanceta(toN, toN.L / 2, 6.6, 0.4, 1.6);
  for (const w of [toS, toO, toN]) for (const s of [-0.6, 0.6]) lanceta(w, w.L / 2 + s, 10.0, 0.45, 1.3, { glass: 'interior' }); // campanario

  // ---- paredes ----
  cuerpo('brick', nave[0], nave[1], 0, EAVE, nave[2], nave[3], { sinEste: true });
  cuerpo('brick', cruc[0], cruc[1], 0, EAVE, cruc[2], cruc[3]);
  cuerpo('brick', pres[0], pres[1], 0, EAVE, pres[2], pres[3], { sinOeste: true });
  cuerpo('brick', torre[0], torre[1], 0, 12.3, torre[2], torre[3]);
  // zócalo un poco más oscuro (ladrillo salpicado) y cornisa de piedra
  for (const b of [nave, cruc, pres]) { K.band('brick', b[0], b[1], b[2], b[3], 0, 0.5, 0.06); K.band('stone', b[0], b[1], b[2], b[3], EAVE - 0.12, EAVE, 0.08); }

  // ---- techos ----
  gable(nave[0], nave[1], nave[2], nave[3], EAVE, 7.0, { eje: 'x', wall: 'brick', ov: 0.45, ovGable: 0.25, coping: 'stone' });
  const rc = (cruc[1] - cruc[0]) / 2 * pend;
  gable(cruc[0], cruc[1], cruc[2], cruc[3], EAVE, rc, { eje: 'z', wall: 'brick', ov: 0.45, ovGable: 0.1, coping: 'stone' });
  const rp = (pres[3] - pres[2]) / 2 * pend;
  gable(pres[0], pres[1], pres[2], pres[3], EAVE, rp, { eje: 'x', wall: 'brick', ov: 0.4, ovGable: 0.1, coping: 'stone', sinOeste: true });
  // cruces de piedra sobre los hastiales
  for (const [x, y, z] of [[cruc[0] + (cruc[1] - cruc[0]) / 2, EAVE + rc + 0.4, cruc[3]], [pres[1], EAVE + rp + 0.4, (pres[2] + pres[3]) / 2]]) { box('stone', x - 0.06, x + 0.06, y, y + 0.8, z - 0.06, z + 0.06); box('stone', x - 0.25, x + 0.25, y + 0.45, y + 0.57, z - 0.06, z + 0.06); }
  // ventilaciones del techo (las "buhardillas" chicas de las fotos), en la cara sur y norte de la nave
  for (const s of [1, -1]) for (const x of [-7.2, -3.8, -0.4]) {
    const zc = (nave[2] + nave[3]) / 2, d = 2.2, zz = zc + s * d, y = EAVE + 7.0 - d * pend;
    const g = new THREE.BufferGeometry(), w = 0.45, h = 0.55, L = 0.9, zf = zz + s * 0.25;
    const p = [[-w, 0, 0], [w, 0, 0], [0, h, 0], [-w, 0, -s * L], [w, 0, -s * L], [0, h, -s * L]].map(([a, b, c]) => [x + a, y + b, zf + c]);
    const tri = [[0, 1, 2], [3, 2, 5], [3, 0, 2], [1, 4, 5], [1, 5, 2]];
    g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat().flatMap(i => p[i]), 3)); g.computeVertexNormals();
    const m = add(g, M.roof, 0, 0, 0); m.position.set(0, 0, 0);
    box('dark', x - 0.2, x + 0.2, y + 0.06, y + 0.3, zf - 0.01, zf + 0.01);
  }

  // ---- contrafuertes (en las esquinas, como marca el contorno) ----
  for (const u of [1.2, naveS.L - 0.5]) { contrafuerte(naveS, u, 0.6, 2.7, 0.7); contrafuerte(naveN, naveN.L - u, 0.6, 2.7, 0.7); }
  for (const w of [crS, crN]) for (const u of [0.45, w.L - 0.45]) contrafuerte(w, u, 0.75, 3.1, 1.1);
  for (const w of [crE, crO]) for (const u of [0.45, w.L - 0.45]) contrafuerte(w, u, 0.75, 3.1, 1.1);
  for (const u of [0.4, prE.L - 0.4]) contrafuerte(prE, u, 0.6, 3.0, 1.0);

  // ---- torre: contrafuertes en diagonal, almenas, relojes y mástil ----
  for (const [x, z, a] of [[torre[0], torre[3], -1], [torre[0], torre[2], 1], [torre[1], torre[3], 1]]) {
    for (const [h0, h1, s] of [[0, 4.5, 1.1], [4.5, 8.0, 0.75], [8.0, 10.2, 0.45]]) {
      const b = add(new THREE.BoxGeometry(0.7, h1 - h0, s), M.brick, x, (h0 + h1) / 2, z); b.rotation.y = a * Math.PI / 4;
      const c = add(new THREE.BoxGeometry(0.78, 0.1, s + 0.08), M.stone, x, h1, z); c.rotation.y = a * Math.PI / 4;
    }
  }
  K.band('stone', torre[0], torre[1], torre[2], torre[3], 6.3, 6.45, 0.06);
  almenas('brick', torre[0] - 0.1, torre[1] + 0.1, torre[2] - 0.1, torre[3] + 0.1, 12.45, 0.75, 0.55, 0.3);
  box('brick', torre[0] - 0.1, torre[1] + 0.1, 12.3, 12.45, torre[2] - 0.1, torre[3] + 0.1);
  box('flat', torre[0] + 0.2, torre[1] - 0.2, 12.2, 12.32, torre[2] + 0.2, torre[3] - 0.2);
  const tc = [(torre[0] + torre[1]) / 2, (torre[2] + torre[3]) / 2];
  reloj(tc[0], 11.3, torre[3] + 0.02, 0, 0.55); reloj(torre[0] - 0.02, 11.3, tc[1], -Math.PI / 2, 0.55);
  reloj(tc[0], 11.3, torre[2] - 0.02, Math.PI, 0.55); reloj(torre[1] + 0.02, 11.3, tc[1], Math.PI / 2, 0.55);
  tubo(V(tc[0], 12.3, tc[1]), V(tc[0], 20.5, tc[1]), 0.05, M.white);

  // ---- caño de lluvia y canaletas en la nave (blancos, como en la foto) ----
  for (const x of [nave[0] + 1.6, nave[1] - 0.3]) tubo(V(x, 0.1, nave[3] + 0.12), V(x, EAVE - 0.2, nave[3] + 0.12), 0.05, M.white);

  const edificio = K.armar(scene);

  // ---- entorno: pasto, calle asfaltada que pasa adelante, caminos de losetas, árboles de las fotos ----
  K.plano(scene, K.TX.grass, 1200, 1200, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.asphalt, 160, 5.5, 0, 17, 0.02, 'asfalto');
  K.camino(scene, 0.5, 9, 0.5, 14.3, 1.6, K.TX.concrete, 'losa');
  K.camino(scene, -9.6, 3.2, -9.6, 14.3, 1.4, K.TX.concrete, 'losa');
  K.camino(scene, -14, 6.2, 12, 6.2, 1.3, K.TX.pave, 'adoquin');
  // tacos de madera al borde de la calle y un banco
  for (let x = -40; x < 40; x += 3.2) box('wood', x - 0.25, x + 0.25, 0, 0.3, 20.2, 20.5);
  box('wood', 6, 8.2, 0.42, 0.5, 21.5, 22); for (const x of [6.2, 8]) box('stone', x - 0.12, x + 0.12, 0, 0.42, 21.55, 21.95);
  K.armar(scene);
  const faroles = [], luces = [];
  for (const [x, z] of [[-14, 14], [10, 14], [-4, 21.5]]) {
    const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 10), M.dark); pie.position.set(x, 1.8, z); scene.add(pie);
    const fm = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffd28a, emissiveIntensity: 0, name: 'farol' }); faroles.push(fm);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 0.4, 12), fm); cab.position.set(x, 3.75, z); scene.add(cab);
    const pl = new THREE.PointLight(0xffc77a, 0, 20, 2); pl.position.set(x, 3.6, z); pl.userData.max = 35; scene.add(pl); luces.push(pl);
  }
  K.cedro(scene, -26, 2, 22, 6.5);
  K.palmera(scene, -4.5, -13, 15);
  K.arbol(scene, 12.5, 12.5, 9, 6, { flor: '#9C7FD6' });      // jacarandá en flor
  K.arbol(scene, -31, 13, 11, 6);
  K.arbol(scene, 26, 6, 13, 7); K.arbol(scene, -30, -14, 12, 7); K.arbol(scene, 36, -12, 14, 8);   // corrido: tapaba la vista de atrás K.arbol(scene, -12, -24, 13, 7);
  for (const [x, z, r] of [[-5.5, 6.6, .7], [-3, 6.8, .6], [4.8, 9.3, .7], [-12.8, 3.4, .8]]) K.arbusto(scene, x, z, r);

  return {
    titulo: 'Capilla', edificio, faroles, luces,
    sub: 'Armada por código a partir del contorno del mapa y las fotos (1914, gótico inglés). Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [3, 1.7, 44], t: [0, 5.2, 0], fov: 40, foto: 'capilla-b28' },
      torre: { nombre: 'La torre', p: [-9, 1.7, 30], t: [-3, 5.5, 0], fov: 40, foto: 'capilla-1' },
      dron: { nombre: 'Dron', p: [22, 32, 40], t: [0, 3, 0], fov: 40 },
      atras: { nombre: 'Atrás', p: [24, 10, -36], t: [0, 4, 0], fov: 40 },
    },
  };
}
