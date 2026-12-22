// HM House (casa del Headmaster): casa victoriana de dos plantas.
// Fuentes: contorno del mapa (cuerpo principal de ~17,5 × 12,7 m y ala trasera de ~15 × 5,6 m; dos plantas, 6,6 m al alero)
// y las fotos hmhouse-b30, 8 y 82; esquina de entrada del plano de implantación y de Diego (22/12).
// Fotos: revoque crema, moldura oscura entre pisos y bajo el alero, ventanas altas de marco oscuro con dintel curvo,
// porche chico con techito de chapa y puerta vidriada, caños de bajada negros, techo de tejas coloradas con hastial sobre la entrada. La fachada de las fotos es el lado -z.
// Ejes: x a lo largo del frente largo, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, spaced } = K;   // eslint-disable-line no-unused-vars
  // fotos 8 y 82 (Drive 2020 / Buildings 2026): revoque crema, techo de tejas coloradas, guardas marrones entre pisos
  K.tono('stucco', { revoque: '#E6D6A4', blender: {} });
  K.M.stucco.userData = { c1: '#DFCD97', c2: '#EBDDB0' };
  K.tono('roof', { tejas: ['#9C5A40', '#A8664A', '#8E5038', '#B06E50', '#94563C', '#A05E44'], fondo: '#4a2a1e', blender: { c1: '#9A583E', c2: '#AE6A4C', v0: '#7E4632', v1: '#B87656', liquen: '#7d7466' } });

  const A = [-8, 9.5, -6.35, 6.35];        // cuerpo principal (x0 x1 z0 z1)
  const B = [-16, -1, -11.95, -6.35];      // ala de atrás
  const FH = 3.3, H = 2 * FH;
  const ventana = (w, u, y, h = 1.9) => {
    win(w, u, y, 1.05, h, { frame: 'frame', grid: [2, 2], sash: true, reveal: 'stucco', sill: true, sillKey: 'stucco' });
    lbox('frame', w, u - 0.7, u + 0.7, y + h + 0.05, y + h + 0.2, 0, 0.06);   // dintel curvo (simplificado)
  };
  const fr = wall(A[0], A[3], A[1], A[3], 0, 1), es = wall(A[1], A[3], A[1], A[2], 1, 0);
  const oe = wall(A[0], A[2], A[0], A[3], -1, 0), bk = wall(A[1], A[2], A[0], A[2], 0, -1);
  // lado +z (el de atrás en la realidad): puerta de servicio simple
  puerta(fr, 5.2, 1.0, 2.3, 0, { key: 'frame', reveal: 'stucco', depth: 0.2, vidrio: false });
  for (const u of [2.2, 8.6, 12.2, 15.4]) ventana(fr, u, 0.9);
  for (const u of [2.2, 5.2, 8.6, 12.2, 15.4]) ventana(fr, u, FH + 0.75);
  // Diego (22/12) + plano de implantación (SGC General Implantation AUTOCAD 2025): la entrada está en la esquina de atrás
  // del lado este, donde llegan el patio de baldosas y la rotonda del acceso. En planta baja esa esquina va recortada
  // (retiro de ~1 m en la pared de atrás y una diagonal); la planta alta y el techo siguen enteros sobre un pilar de esquina.
  const RZ = -5.2, DX0 = 6.0, DX1 = 7.6, NZ = -2.66, RX = 0.9;   // retiro, diagonal (x de arranque y fin), muesca este, quiebre
  for (const [w, us] of [[es, [2.4, 6.3, 10.2]], [oe, [2.4, 10.2]], [bk, [3, 7, 11]]]) for (const u of us) {
    const enPorche = (w === es && u > A[3] - NZ) || (w === bk && u < A[1] - RX);
    if (!enPorche) ventana(w, u, 0.9);
    ventana(w, u, FH + 0.75);
  }
  const rb = wall(DX0, RZ, RX, RZ, 0, -1);           // pared retirada de atrás
  ventana(rb, 2.6, 0.9);
  cuerpo('stucco', A[0], A[1], FH, H, A[2], A[3]);   // planta alta entera
  // planta baja, pared por pared
  cuerpo('stucco', A[0], A[1], 0, FH, A[2], A[3], { sinFondo: true, sinEste: true });   // frente y oeste
  cuerpo('stucco', A[0], A[1], 0, FH, NZ, A[3], { sinFrente: true, sinFondo: true, sinOeste: true });   // este, hasta la muesca
  cuerpo('stucco', A[0], RX, 0, FH, A[2], A[3], { sinFrente: true, sinOeste: true, sinEste: true });   // atrás, hasta el quiebre
  cuerpo('stucco', A[0], RX, 0, FH, A[2], RZ, { sinFrente: true, sinFondo: true, sinOeste: true });   // quiebre
  cuerpo('stucco', RX, DX0, 0, FH, RZ, A[3], { sinFrente: true, sinOeste: true, sinEste: true });   // pared retirada
  cuerpo('stucco', DX1, A[1], 0, FH, NZ, A[3], { sinFrente: true, sinOeste: true, sinEste: true });   // muesca del lado este
  // diagonal con la puerta de entrada vidriada (mira a la rotonda)
  const dl = Math.hypot(DX1 - DX0, NZ - RZ), tx = (DX1 - DX0) / dl, tz = (NZ - RZ) / dl;
  const dg = wall(DX0, RZ, DX1, NZ, tz, -tx);
  lbox('stucco', dg, 0, dl, 0, FH, -0.2, 0);
  lbox('frame', dg, dl / 2 - 0.75, dl / 2 + 0.75, 0, 2.75, 0, 0.08);
  lbox('wood', dg, dl / 2 - 0.62, dl / 2 + 0.62, 0, 2.6, 0.08, 0.12);
  for (const [a, b] of [[dl / 2 - 0.5, dl / 2 - 0.05], [dl / 2 + 0.05, dl / 2 + 0.5]]) lbox('glassOff', dg, a, b, 1.1, 2.4, 0.12, 0.135);
  lbox('frame', dg, dl / 2 - 0.9, dl / 2 + 0.9, 2.75, 2.9, 0, 0.12);
  // techo del porche (la planta alta apoyada), pilar de esquina y piso de baldosa
  box('stucco', RX, A[1], FH - 0.22, FH, A[2], NZ);
  box('stucco', A[1] - 0.45, A[1], 0, FH - 0.22, A[2], A[2] + 0.45);
  box('stone', RX, A[1] + 0.4, 0, 0.12, A[2] - 0.4, NZ);
  // zócalo oscuro siguiendo la planta baja recortada
  for (const [w, a, b] of [[fr, 0, A[1] - A[0]], [oe, 0, A[3] - A[2]], [es, 0, A[3] - NZ], [bk, A[1] - RX, A[1] - A[0]], [rb, 0, DX0 - RX], [dg, 0, dl]]) lbox('frame', w, a, b, 0, 0.35, 0, 0.03);
  // ala de atrás, también de dos plantas
  const fb = wall(B[0], B[3], B[1], B[3], 0, 1), ob = wall(B[0], B[2], B[0], B[3], -1, 0), bb = wall(B[1], B[2], B[0], B[2], 0, -1);
  for (const u of [2, 5]) { ventana(fb, u, 0.9); ventana(fb, u, FH + 0.75); }
  for (const u of [1.8]) { ventana(ob, u, 0.9); ventana(ob, u, FH + 0.75); }
  for (const u of [2.5, 6.5, 10.5]) { ventana(bb, u, 0.9); ventana(bb, u, FH + 0.75); }
  cuerpo('stucco', B[0], B[1], 0, H, B[2], B[3]);

  // molduras oscuras: zócalo, entre pisos y bajo el alero
  for (const b of [A, B]) {
    if (b === B) K.band('frame', b[0], b[1], b[2], b[3], 0, 0.35, 0.03);
    K.band('frame', b[0], b[1], b[2], b[3], FH - 0.05, FH + 0.1, 0.05);
    K.band('frame', b[0], b[1], b[2], b[3], H - 0.25, H - 0.1, 0.05);
  }
  // techos a dos aguas: el principal con hastial a los costados, el ala con cumbrera a lo largo
  gable(A[0], A[1], A[2], A[3], H, 3.4, { eje: 'x', ov: 0.55, wall: 'stucco' });
  gable(B[0], B[1], B[2], B[3], H, 2.4, { eje: 'x', ov: 0.5, wall: 'stucco', sinEste: true });
  // fachada de las fotos (lado -z, al camino del oeste): hastial sobre la esquina de la entrada, como en la foto 8
  { const w = 5.2, xc = A[1] - w / 2, z0 = A[2] - 0.3, z1 = A[2] + 3;
    gable(xc - w / 2, xc + w / 2, z0, z1, H, 2.4, { eje: 'z', ov: 0.4, wall: 'stucco', sinFrente: true });
    box('stucco', xc - w / 2, xc + w / 2, H - 0.3, H, z0, A[2]); }
  // techito de tejas sobre la puerta de la diagonal (el porche de la foto 8)
  { const mx = (DX0 + DX1) / 2 + tz * 0.75, mz = (RZ + NZ) / 2 - tx * 0.75;
    const t = add(new THREE.BoxGeometry(2.6, 0.09, 1.6), M.roof, mx, 3.0, mz); t.rotation.order = 'YXZ'; t.rotation.y = Math.atan2(-tz, tx); t.rotation.x = 0.3; }
  // chimeneas
  for (const x of [A[0] + 3, A[1] - 3]) { box('stucco', x - 0.45, x + 0.45, H + 1.5, H + 4.3, -0.45, 0.45); box('frame', x - 0.55, x + 0.55, H + 4.1, H + 4.3, -0.55, 0.55); }
  // caños de bajada negros
  for (const x of [A[0] + 0.15, A[1] - 0.15, A[0] + 7.1]) tubo(V(x, 0.1, A[3] + 0.12), V(x, H, A[3] + 0.12), 0.05, M.dark);
  for (const x of [A[0] + 0.15, RX - 0.15]) tubo(V(x, 0.1, A[2] - 0.12), V(x, H, A[2] - 0.12), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: el cedro grande delante y el camino de tierra ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -25, 12, 25, 12, 3.5, K.TX.concrete, 'losa');
  K.camino(scene, -2.8, 6.35, -2.8, 12, 1.4, K.TX.concrete, 'losa');
  K.cedro(scene, -11, 11, 24, 6);
  K.arbol(scene, -22, 6, 14, 8); K.arbol(scene, 18, 4, 12, 6); K.palmera(scene, 15, -2, 11);
  for (const [x, z, r] of [[3, 7.3, .7], [7, 7.3, .8], [11, 7.0, .6]]) K.arbusto(scene, x, z, r);

  return {
    titulo: 'HM House', edificio,
    sub: 'Armada por código desde el contorno del mapa y la foto. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (fotos)', p: [14, 1.6, -30], t: [2, 4.5, -4], fov: 52, foto: 'hmhouse-b30' },
      esquina: { nombre: 'La esquina', p: [22, 1.6, 20], t: [0, 4, 0], fov: 52 },
      atras: { nombre: 'Atrás', p: [-6, 1.6, 30], t: [0, 4.5, 0], fov: 52 },
      entrada: { nombre: 'La entrada', p: [20, 1.6, -18], t: [7, 2.6, -4.5], fov: 50 },
      dron: { nombre: 'Dron', p: [26, 26, 30], t: [-2, 2, -2], fov: 45 },
    },
  };
}
