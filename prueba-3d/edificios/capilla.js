// Capilla (1914, gótico inglés temprano, Chambers & Thomas).
// Planta: contorno del mapa (campus.geojson, sid capilla) rotado a su eje (16,6° al norte del este) y en metros:
//   torre u 0,4-5,3 / v -3,7-1,1 (13 m de alto); nave u 3,1-14,3 / v -6,3-3,7; crucero u 14,3-21,6 / v -9,3-6,7;
//   presbiterio u 21,5-25,1 / v -5,2-2,5. Alero 4,6 m y techo de 6,4 m (datos del mapa).
// Fachada y materiales: fotos capilla-1, capilla-b28 y capilla-d1..d4 (ladrillo a la vista, tejas planas marrón oscuro,
// ventanas ojivales con marco de piedra, torre almenada con reloj y mástil, ventilaciones en el techo).
// La piedra clara va sólo en los marcos de las ventanas: hastiales, contrafuertes y torre son de ladrillo liso.
// Relojes de esfera negra en recuadro oscuro; ventana del altar de cinco luces (fotos d1/d3, desde adentro).
// Ejes acá: x = este (u - 12,75), z = sur (-(v + 1,3)). La foto b28 mira desde el sur.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, lanceta, lancetas, add, tubo } = K;
  const X = u => u - 12.75, Z = v => -(v + 1.3);
  // colores de capilla-1 y b28: ladrillo marrón ceniza, gastado y con poco contraste de mortero;
  // tejas planas de arcilla marrón rojizo oscuro, en hileras marcadas (la textura se agranda a hileras de ~20 cm)
  K.tono('brick', { ladrillo: ['#574139', '#4C3832', '#624A41', '#45332D', '#6A5046', '#523D35', '#5D463D'], mortero: '#5E554C', blender: { c1: '#4E3830', c2: '#5B4339', v0: '#3E2D27', v1: '#684C41', mortero: '#5A5148' } });
  K.tono('roof', { tejas: ['#6E5244', '#5F463A', '#7A5B4B', '#664C40', '#82614F', '#573F35'], fondo: '#2a1d17', blender: { c1: '#5E4538', c2: '#6E5242', v0: '#4E392F', v1: '#7E5E4C', liquen: '#8a8577' } });
  M.roof.map.userData.m = 4.0;
  K.M.stone.color.set('#cfc6b6'); K.M.stone.userData = { c1: '#A39A8A', c2: '#B8AE9C' };
  // relojes: esfera negra con números blancos, en un recuadro oscuro (otro nombre: Blender lo deja en color plano)
  const mEsfera = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: .5, side: THREE.DoubleSide, name: 'esfera' });
  const mCaja = new THREE.MeshStandardMaterial({ color: 0x2a211c, roughness: .8, side: THREE.DoubleSide, name: 'caja_reloj' });
  function reloj(x, y, z, rotY, r) {
    const c = add(new THREE.PlaneGeometry(r * 2.5, r * 2.5), mCaja, x, y, z); c.rotation.y = rotY;
    const d = add(new THREE.CircleGeometry(r, 40), mEsfera, x + Math.sin(rotY) * 0.01, y, z + Math.cos(rotY) * 0.01); d.rotation.y = rotY;
    const ring = add(new THREE.TorusGeometry(r, 0.04, 8, 40), M.white, x, y, z); ring.rotation.y = rotY;
    for (let k = 0; k < 12; k++) { const tk = add(new THREE.BoxGeometry(0.04, 0.12, 0.01), M.white, x + Math.sin(rotY) * 0.02, y, z + Math.cos(rotY) * 0.02); tk.rotation.y = rotY; tk.rotateZ(k / 12 * Math.PI * 2); tk.translateY(r * 0.8); }
    for (const [len, ang] of [[r * 0.7, 0.6], [r * 0.5, 2.4]]) { const h = add(new THREE.BoxGeometry(0.04, len, 0.02), M.white, x + Math.sin(rotY) * 0.03, y, z + Math.cos(rotY) * 0.03); h.rotation.y = rotY; h.rotateZ(ang); h.translateY(len / 2); }
  }
  // remate de hastiales: ladrillo liso sin textura (la caja estiraría la del ladrillo); nombre 'brick' para Blender
  M.remate = new THREE.MeshStandardMaterial({ color: 0x4a3830, roughness: .9, side: THREE.DoubleSide, name: 'brick' });
  M.remate.userData = M.brick.userData;
  // contrafuerte escalonado todo de ladrillo (el del kit lleva topes de piedra, que acá no hay)
  function contrafuerte(w, u, ancho, alto, prof) {
    lbox('brick', w, u - ancho / 2, u + ancho / 2, 0, alto * 0.55, 0, prof);
    lbox('brick', w, u - ancho / 2, u + ancho / 2, alto * 0.55, alto, 0, prof * 0.6);
    lbox('brick', w, u - ancho / 2 - 0.03, u + ancho / 2 + 0.03, alto, alto + 0.1, -0.02, prof * 0.6 + 0.03);
  }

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
  // la ventana del altar (vitral de la vida de Cristo): cinco luces, tres altas al centro y dos más bajas a los costados
  lancetas(prE, prE.L / 2, 1.6, 2.4, 3.6, 3, { depth: 0.25 });
  for (const s of [-1, 1]) lanceta(prE, prE.L / 2 + s * 1.65, 1.6, 0.55, 2.5);
  const prS = wall(pres[0], pres[3], pres[1], pres[3], 0, 1), prN = wall(pres[1], pres[2], pres[0], pres[2], 0, -1);
  lanceta(prS, prS.L - 1.6, 1.5, 0.55, 2.0); lanceta(prN, 1.6, 1.5, 0.55, 2.0);
  const toS = wall(torre[0], torre[3], torre[1], torre[3], 0, 1), toO = wall(torre[0], torre[2], torre[0], torre[3], -1, 0), toN = wall(torre[1], torre[2], torre[0], torre[2], 0, -1);
  lanceta(toS, 1.25, 1.6, 0.5, 2.6, { hood: true });  // ventana ojival angosta (Diego: ahí no hay puerta)
  lanceta(toO, toO.L / 2, 2.2, 0.45, 2.4, { hood: true }); lanceta(toO, toO.L / 2, 6.6, 0.4, 1.6);
  lanceta(toS, toS.L / 2, 6.6, 0.4, 1.6); lanceta(toN, toN.L / 2, 6.6, 0.4, 1.6);
  // arriba, bajo los relojes, el paño de ladrillo es liso (en capilla-1 no hay aberturas de campanario)

  // ---- paredes ----
  cuerpo('brick', nave[0], nave[1], 0, EAVE, nave[2], nave[3], { sinEste: true });
  cuerpo('brick', cruc[0], cruc[1], 0, EAVE, cruc[2], cruc[3]);
  cuerpo('brick', pres[0], pres[1], 0, EAVE, pres[2], pres[3], { sinOeste: true });
  cuerpo('brick', torre[0], torre[1], 0, 12.3, torre[2], torre[3]);
  // zócalo de ladrillo apenas saliente (sin cornisa: en las fotos no hay banda de piedra bajo el alero)
  for (const b of [nave, cruc, pres]) K.band('brick', b[0], b[1], b[2], b[3], 0, 0.5, 0.06);

  // ---- techos (remate de los hastiales en ladrillo, como en b28; canaleta gris clara en la nave, capilla-1) ----
  const ovN = 0.45, yoN = EAVE - ovN * 7.0 / ((nave[3] - nave[2]) / 2);
  gable(nave[0], nave[1], nave[2], nave[3], EAVE, 7.0, { eje: 'x', wall: 'brick', ov: ovN, ovGable: 0.25, coping: 'remate', canaleta: false });
  for (const z of [nave[2] - ovN, nave[3] + ovN]) tubo(V(nave[0] - 0.25, yoN - 0.08, z), V(nave[1] + 0.25, yoN - 0.08, z), 0.09, M.lead);
  const rc = (cruc[1] - cruc[0]) / 2 * pend;
  gable(cruc[0], cruc[1], cruc[2], cruc[3], EAVE, rc, { eje: 'z', wall: 'brick', ov: 0.45, ovGable: 0.1, coping: 'remate' });
  const rp = (pres[3] - pres[2]) / 2 * pend;
  gable(pres[0], pres[1], pres[2], pres[3], EAVE, rp, { eje: 'x', wall: 'brick', ov: 0.4, ovGable: 0.1, coping: 'remate', sinOeste: true });
  // cruces de piedra sobre los hastiales
  for (const [x, y, z] of [[cruc[0] + (cruc[1] - cruc[0]) / 2, EAVE + rc + 0.4, cruc[3]], [pres[1], EAVE + rp + 0.4, (pres[2] + pres[3]) / 2]]) { box('stone', x - 0.06, x + 0.06, y, y + 0.8, z - 0.06, z + 0.06); box('stone', x - 0.25, x + 0.25, y + 0.45, y + 0.57, z - 0.06, z + 0.06); }
  // lucarnas de ventilación (capilla-1, b28): frente claro con frontoncito, cachetes y techito propios que salen del
  // plano del techo, y una rejilla oscura; tres por cara de la nave
  const geo = (p, tri) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat().flatMap(i => p[i]), 3)); g.computeVertexNormals(); return g; };
  for (const s of [1, -1]) for (const x of [-7.2, -3.8, -0.4]) {
    const zc = (nave[2] + nave[3]) / 2, d = 2.5, zf = zc + s * d, y = EAVE + 7.0 - d * pend;
    const w = 0.5, hc = 0.35, h = 0.45, L = 1.1;   // medio ancho, alto del cachete, alto del frontón, fondo (queda enterrado en el techo)
    // A B C D E al frente y los mismos atrás (5..9)
    const q = [[-w, 0], [w, 0], [w, hc], [0, hc + h], [-w, hc]];
    const p = [...q.map(([a, b]) => [x + a, y + b, zf]), ...q.map(([a, b]) => [x + a, y + b, zf - s * L])];
    add(geo(p, [[0, 1, 2], [0, 2, 4], [4, 2, 3]]), M.white, 0, 0, 0);
    add(geo(p, [[1, 6, 7], [1, 7, 2], [0, 4, 9], [0, 9, 5], [2, 7, 8], [2, 8, 3], [4, 3, 8], [4, 8, 9]]), M.roof, 0, 0, 0);
    box('dark', x - 0.38, x + 0.38, y + 0.05, y + hc + 0.22, Math.min(zf, zf + s * 0.02), Math.max(zf, zf + s * 0.02));
  }

  // ---- contrafuertes (en las esquinas, como marca el contorno) ----
  for (const u of [1.2, naveS.L - 0.5]) { contrafuerte(naveS, u, 0.6, 2.7, 0.7); contrafuerte(naveN, naveN.L - u, 0.6, 2.7, 0.7); }
  for (const w of [crS, crN]) for (const u of [0.45, w.L - 0.45]) contrafuerte(w, u, 0.75, 3.1, 1.1);
  for (const w of [crE, crO]) for (const u of [0.45, w.L - 0.45]) contrafuerte(w, u, 0.75, 3.1, 1.1);
  for (const u of [0.4, prE.L - 0.4]) contrafuerte(prE, u, 0.6, 3.0, 1.0);

  // ---- torre: contrafuertes en diagonal (ladrillo, sin topes de piedra), remate bajo, relojes y mástil ----
  for (const [x, z, a] of [[torre[0], torre[3], -1], [torre[0], torre[2], 1], [torre[1], torre[3], 1]]) {
    for (const [h0, h1, s] of [[0, 4.5, 1.1], [4.5, 8.0, 0.75], [8.0, 10.2, 0.45]]) {
      const b = add(new THREE.BoxGeometry(0.7, h1 - h0, s), M.brick, x, (h0 + h1) / 2, z); b.rotation.y = a * Math.PI / 4;
      const c = add(new THREE.BoxGeometry(0.76, 0.1, s + 0.06), M.remate, x, h1, z); c.rotation.y = a * Math.PI / 4;
    }
  }
  // retiro de ladrillo donde terminan los contrafuertes, bajo la caja de los relojes (capilla-1)
  K.band('brick', torre[0], torre[1], torre[2], torre[3], 10.2, 10.35, 0.12);
  // remate: cornisa de ladrillo en voladizo, parapeto macizo bajo y almenado chico (capilla-1, b28)
  const [tx0, tx1, tz0, tz1] = [torre[0] - 0.15, torre[1] + 0.15, torre[2] - 0.15, torre[3] + 0.15], pe = 0.3;
  box('brick', tx0, tx1, 11.95, 12.45, tz0, tz1);
  box('brick', tx0, tx1, 12.45, 12.9, tz1 - pe, tz1); box('brick', tx0, tx1, 12.45, 12.9, tz0, tz0 + pe);
  box('brick', tx0, tx0 + pe, 12.45, 12.9, tz0, tz1); box('brick', tx1 - pe, tx1, 12.45, 12.9, tz0, tz1);
  for (const [a, b, ax, c, s] of [[tx0, tx1, 'x', tz1, -1], [tx0, tx1, 'x', tz0, 1], [tz0, tz1, 'z', tx0, 1], [tz0, tz1, 'z', tx1, -1]]) {
    const n = 7;
    for (let i = 0; i < n; i += 2) { const u0 = a + (b - a) * i / n, u1 = a + (b - a) * (i + 1) / n;
      if (ax === 'x') box('brick', u0, u1, 12.9, 13.2, Math.min(c, c + s * pe), Math.max(c, c + s * pe)); else box('brick', Math.min(c, c + s * pe), Math.max(c, c + s * pe), 12.9, 13.2, u0, u1); }
  }
  box('flat', tx0 + pe, tx1 - pe, 12.45, 12.47, tz0 + pe, tz1 - pe);
  const tc = [(torre[0] + torre[1]) / 2, (torre[2] + torre[3]) / 2];
  reloj(tc[0], 11.2, torre[3] + 0.02, 0, 0.55); reloj(torre[0] - 0.02, 11.2, tc[1], -Math.PI / 2, 0.55);
  reloj(tc[0], 11.2, torre[2] - 0.02, Math.PI, 0.55); reloj(torre[1] + 0.02, 11.2, tc[1], Math.PI / 2, 0.55);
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
