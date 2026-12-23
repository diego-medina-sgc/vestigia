// Administración (Administration Building, parada n 09): oficinas de la administración, pegadas a la punta sur del
// Gimnasio San José desde 1996 (compra del Sanford Club). Es el MISMO edificio que el volumen de contexto
// "Administration Building" de sanjose.js (ese era una caja gris provisoria; acá va la receta propia).
// Fuentes (ficha en scratchpad/fichas/admin.md):
//  - Contorno: campus.geojson, sid 'admin', 1 polígono casi rectangular de ~20,3 × 12,0 m (lados 19,97 / 20,72 y
//    11,83 / 12,08), con muescas de 0,2 m en las esquinas. El lado largo norte es el mismo vértice a vértice que el
//    testero sur del San José (medianera).
//  - Implantación general (rótulo ADMINISTRATION BUILDING) y cad-sobre-mapa: rectángulo del ancho del gimnasio, al sur de
//    él, contra la calle interna del oeste; doble línea a lo largo de la cara sur (alero/galería) y un camino que sale de
//    la cara este hacia la Sanford Pool. dudas-sanford-sanjose.jpg (satélite): Diego marcó "el techo chico pegado a la I"
//    como Administración; techo de chapa gris claro, bajo.
//  - Foto: solo #94 = Buildings-41 = sanjose-b41, al fondo: pared clara detrás de la punta del gimnasio, más baja que él,
//    un tanque de agua blanco en torre con baranda y escalera, y un alero oscuro y plano a la altura de planta baja con un
//    parante blanco en la punta. No hay otra foto del exterior en las 672 de las hojas ni en el Drive.
//  - sanjose.pdf no lo muestra; los dwg tampoco (quincho.dwg es el Sanford Quincho).
//  - Del plano solo contorno, medidas y fachadas.
// Diego (22/12 y 23/12): la Administración ocupa solo la planta alta. Se entra por la esquina SUROESTE (la de la calle interna y el
//   estacionamiento), subiendo una ESCALERA. El plano general dibuja en ese rincón la llegada de la vereda y una franja de
//   ~1,5 m pegada a toda la cara sur, y el satélite muestra ahí un escalón y una pasarela: escalera de un
//   tramo que sube de este a oeste hasta la esquina y balcón pegado a la pared hasta la puerta (croquis de Diego, 23/12). Medidas estimadas.
// Ejes: x a lo largo del lado largo: -x = fachada OESTE (sobre la calle interna, la de la foto #94), +x = fachada ESTE
//   (hacia la Sanford Pool y el quincho); z hacia el frente: +z = fachada SUR (frente, con la galería), -z = fachada NORTE,
//   medianera con el San José.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo, flatTop } = K;
  // revoque blanco grisáceo como el zócalo del gimnasio (foto #94)
  K.tono('stucco', { revoque: '#E9E7E1', blender: {} });
  K.M.stucco.userData = { c1: '#E3E1DB', c2: '#F0EEE8' };
  K.M.chapaGym = new THREE.MeshStandardMaterial({ color: 0x3E4247, roughness: .55, metalness: .35, name: 'chapaNegra', side: THREE.DoubleSide });
  K.M.aleroOsc = new THREE.MeshStandardMaterial({ color: 0x2E3236, roughness: .5, metalness: .4, name: 'aleroOscuro', side: THREE.DoubleSide });

  const X0 = -10.15, X1 = 10.15, Z0 = -7.1, Z1 = 6.0;   // contorno del mapa: 20,3 × 12,0 m; al norte 1,1 m más, metido en el gimnasio (está girado 3°: sin luz entre los dos)
  const H = 6.6;                                       // techo (dos plantas bajas); parapeto hasta ~7,0 (geojson h 7)
  const P1 = 3.3;                                      // entrepiso
  const G = 2.4, YG = 3.0;                             // galería del frente: fondo y altura del alero oscuro

  const vent = (w, u, sill, ancho = 1.5, alto = 1.3) =>
    win(w, u, sill, ancho, alto, { frame: 'white', reveal: 'stucco', sash: false, grid: [2, 1], sillKey: 'stucco', depth: 0.16 });

  // ---- frente SUR (+z): planta baja de otro uso (puerta simple), administración arriba ----
  const sur = wall(X0, Z1, X1, Z1, 0, 1), uS = x => x - X0;
  puerta(sur, uS(0), 1.0, 2.2, 0, { key: 'frame', reveal: 'stucco', depth: 0.16, vidrio: false });
  const PIE = -2.3, ES1 = X0 + 1.6, DX1 = -2.6, XE = -3.75, AN = 1.5, AB = 1.4;   // escalera: pie, llegada; fin del balcón, eje de la puerta, ancho de la rampa y del balcón
  for (const x of [4.2, 7.6]) vent(sur, uS(x), 0.95);
  for (const x of [-7.9, 0, 4.2, 7.6]) vent(sur, uS(x), P1 + 0.95);
  puerta(sur, uS(XE), 1.5, 2.3, P1 + 0.05, { key: 'frame', reveal: 'stucco', depth: 0.18 });   // ENTRADA de la Administración, arriba
  // ---- costado ESTE (+x): solo ventanas (la entrada que había acá estaba mal: es por el suroeste) ----
  const este = wall(X1, Z1, X1, Z0, 1, 0), uE = z => Z1 - z;
  for (const z of [3.6, 0.5, -3.4]) vent(este, uE(z), 0.95);
  for (const z of [3.6, 0.5, -3.4]) vent(este, uE(z), P1 + 0.95);
  // ---- costado OESTE (-x), sobre la calle (fondo de la foto #94): pared casi ciega, dos ventanas arriba ----
  const oeste = wall(X0, Z0, X0, Z1, -1, 0), uO = z => z - Z0;
  for (const z of [-1.5, 2.8]) vent(oeste, uO(z), P1 + 1.0, 1.2, 1.1);
  vent(oeste, uO(2.8), 1.0, 1.2, 1.1);

  // ---- cuerpo y techo plano con parapeto (la medianera norte queda cubierta por el gimnasio, igual se arma) ----
  cuerpo('stucco', X0, X1, 0, H, Z0, Z1);
  flatTop(X0, X1, Z0, Z1, H, { parapeto: 0.4, coping: 'white' });
  box('white', X0 - 0.04, X1 + 0.04, P1 - 0.06, P1 + 0.06, Z1, Z1 + 0.05);   // buña fina del entrepiso
  box('stucco', X0 - 0.03, X1 + 0.03, 0, 0.35, Z0 - 0.03, Z1 + 0.03, { notop: true });   // zócalo apenas saliente

  // ---- galería del frente: alero plano oscuro (foto #94) sobre parantes blancos, de punta a punta ----
  box('aleroOsc', DX1 + 0.1, X1 + 0.3, YG, YG + 0.22, Z1, Z1 + G);
  for (const x of [DX1 + 0.3, 2, 6, X1 + 0.15]) box('white', x - 0.1, x + 0.1, 0, YG, Z1 + G - 0.25, Z1 + G - 0.05);

  // ---- escalera de la entrada (croquis de Diego, 23/12): arranca del lado este, sube hacia la esquina SO sobre la calle, y desde
  //      el descanso de la esquina un balcón corrido pegado a la pared vuelve hasta la puerta de la planta alta ----
  { K.M.escalon = new THREE.MeshStandardMaterial({ color: 0xB9B5AC, roughness: .9, name: 'losa', side: THREE.DoubleSide });
    const n = 18, tope = P1 + 0.05, zg = Z1 + AB, zt0 = zg + 0.1, zt1 = zt0 + AN, paso = (PIE - ES1) / n, alto = tope / (n + 1);
    for (let i = 0; i < n; i++) { const x = PIE - paso * i, y = alto * (i + 1); box('escalon', x - paso - 0.03, x, y - 0.2, y, zt0 + 0.1, zt1 - 0.1); }
    // zancas (vigas inclinadas) a los dos lados
    for (const z of [zt0, zt1 - 0.1]) {
      for (const zz of [z, z + 0.1]) K.face('white', [V(PIE, 0, zz), V(PIE - 0.4, 0, zz), V(ES1, tope - 0.38, zz), V(ES1, tope + 0.02, zz)]);
      K.face('white', [V(PIE, 0, z), V(PIE, 0, z + 0.1), V(ES1, tope + 0.02, z + 0.1), V(ES1, tope + 0.02, z)]); }
    // descanso de la esquina y balcón hasta la puerta, sobre columnas
    box('escalon', X0, ES1, tope - 0.2, tope, Z1, zt1); box('escalon', ES1, DX1, tope - 0.2, tope, Z1, zg);
    for (const [x, z] of [[X0 + 0.12, zt1 - 0.12], [ES1 - 0.12, zt1 - 0.12], [-6.4, zg - 0.1], [DX1 - 0.12, zg - 0.1]]) box('white', x - 0.09, x + 0.09, 0, tope - 0.2, z - 0.09, z + 0.09);
    // baranda oscura: descanso (oeste y sur), rampa (los dos lados), balcón (frente y punta)
    const y = x => alto + (tope - alto) * (PIE - x) / (PIE - ES1);
    const tramo = (p, q) => { const L = Math.hypot(q[0] - p[0], q[2] - p[2]), m = Math.max(1, Math.round(L / 0.7));
      for (const h of [0.5, 0.98]) tubo(V(p[0], p[1] + h, p[2]), V(q[0], q[1] + h, q[2]), 0.035, M.dark);
      for (let k = 0; k <= m; k++) { const t = k / m, c = [0, 1, 2].map(e => p[e] + (q[e] - p[e]) * t); tubo(V(c[0], c[1] - 0.1, c[2]), V(c[0], c[1] + 0.98, c[2]), 0.025, M.dark); } };
    const xo = X0 + 0.06, zs = zt1 - 0.06;
    tramo([xo, tope, Z1 + 0.05], [xo, tope, zs]); tramo([xo, tope, zs], [ES1, tope, zs]);
    tramo([ES1, tope, zs], [PIE - 0.1, y(PIE - 0.1), zs]); tramo([ES1, tope, zt0 + 0.05], [PIE - 0.1, y(PIE - 0.1), zt0 + 0.05]);
    tramo([ES1, tope, zg - 0.05], [DX1 - 0.05, tope, zg - 0.05]); tramo([DX1 - 0.05, tope, zg - 0.05], [DX1 - 0.05, tope, Z1 + 0.05]);
    box('aleroOsc', XE - 1.1, XE + 1.1, tope + 2.55, tope + 2.67, Z1, Z1 + 1.3); }              // alerito sobre la puerta

  // ---- tanque de agua en torre, cerca de la esquina noroeste (#94): blanco, baranda y escalera marinera ----
  { const tx0 = -8.6, tx1 = -5.8, tz0 = -5.4, tz1 = -2.6, y0 = H, y1 = H + 3.6;
    box('stucco', tx0, tx1, y0, y1, tz0, tz1);
    box('white', tx0 - 0.08, tx1 + 0.08, y1, y1 + 0.1, tz0 - 0.08, tz1 + 0.08);
    const yb = y1 + 1.0;
    for (const [a, b] of [[[tx0, tz0], [tx1, tz0]], [[tx1, tz0], [tx1, tz1]], [[tx1, tz1], [tx0, tz1]], [[tx0, tz1], [tx0, tz0]]]) {
      tubo(V(a[0], yb, a[1]), V(b[0], yb, b[1]), 0.03, M.lead); tubo(V(a[0], y1 + 0.5, a[1]), V(b[0], y1 + 0.5, b[1]), 0.025, M.lead);
      tubo(V(a[0], y1 + 0.1, a[1]), V(a[0], yb, a[1]), 0.03, M.lead); }
    for (const s of [-0.25, 0.25]) tubo(V(tx1 + 0.25, y0, -4 + s), V(tx1 + 0.25, yb, -4 + s), 0.025, M.lead);
    for (let y = y0 + 0.3; y < yb; y += 0.35) tubo(V(tx1 + 0.25, y, -4.25), V(tx1 + 0.25, y, -3.75), 0.018, M.lead);
    tubo(V(-5.2, y0, -5.6), V(-5.2, y1 + 2.4, -5.6), 0.05, M.lead); }            // caño alto al lado del tanque (#94)
  // equipos chicos sobre la terraza (satélite: manchas claras)
  box('lead', 2, 3.2, H, H + 0.9, -3, -2.2); box('lead', 5, 6.2, H, H + 0.9, -3, -2.2);
  // bajadas pluviales
  for (const x of [X0 + 0.3, X1 - 0.3]) tubo(V(x, 0.1, Z1 + 0.08), V(x, H, Z1 + 0.08), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: gimnasio San José al norte, calle al oeste, caminos a la pileta y al frente ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  { const g = new THREE.Mesh(new THREE.BoxGeometry(20.4, 8.2, 40.4), K.M.chapaGym); g.position.set(0, 4.1, Z0 - 20.2); g.userData.sinRender = true; g.castShadow = g.receiveShadow = true; scene.add(g);
    const zc = new THREE.Mesh(new THREE.BoxGeometry(20.5, 2.0, 40.5), M.white); zc.position.set(0, 1.0, Z0 - 20.2); zc.userData.sinRender = true; scene.add(zc); }
  K.camino(scene, X0 - 1.0, -60, X0 - 1.0, 30, 1.4, K.TX.concrete, 'vereda');
  K.camino(scene, X0 - 7.0, -60, X0 - 7.0, 30, 9, K.TX.asphalt, 'asfalto');
  { const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 90), new THREE.MeshStandardMaterial({ color: 0xE3C23A, roughness: .7, name: 'cordon' })); c.position.set(X0 - 2.4, 0.075, -15); scene.add(c); }
  K.plano(scene, K.TX.concrete, 21, G, 0, Z1 + G / 2, 0.025, 'losa');              // piso de la galería
  K.camino(scene, X0 - 1.0, Z1 + 3.5, X1 + 2, Z1 + 3.5, 1.6, K.TX.concrete, 'losa'); // vereda del frente (implantación)
  K.arbol(scene, X0 - 2.5, -9, 8, 4); K.arbol(scene, X1 + 6, Z1 + 9, 12, 6); K.arbol(scene, X1 + 10, -10, 11, 5);
  K.armar(scene);

  return {
    titulo: 'Administración', edificio,
    sub: 'Armado por código desde el contorno del mapa, la implantación, el satélite y la única foto (al fondo de #94). Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Entrada (sur)', p: [2, 1.7, 30], t: [0, 3.6, 0], fov: 55 },
      calle: { nombre: 'Desde la calle (foto #94)', p: [-26, 1.6, -64], t: [-9, 5, -4], fov: 50, foto: 'sanjose-b41' },
      atras: { nombre: 'Atrás (norte, sobre el gimnasio)', p: [6, 22, -34], t: [0, 6, 0], fov: 50 },
      oeste: { nombre: 'Costado oeste (calle)', p: [-34, 1.7, 8], t: [0, 3.8, 0], fov: 50 },
      este: { nombre: 'Costado este (hacia la pileta)', p: [28, 1.7, 14], t: [X1, 2.6, 2], fov: 50 },
      dron: { nombre: 'Dron', p: [-28, 24, 32], t: [0, 3, 0], fov: 45 },
      techo: { nombre: 'Techo', p: [0.1, 40, 0.5], t: [0, 0, 0], fov: 50 },
    },
  };
}
