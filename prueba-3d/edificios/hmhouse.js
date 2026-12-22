// HM House (casa del Headmaster): casa victoriana de dos plantas.
// Fuentes: contorno del mapa (cuerpo principal de ~17,5 × 12,7 m y ala trasera de ~15 × 5,6 m; dos plantas, 6,6 m al alero)
// y la foto hmhouse-b30.
// Foto: revoque blanco, moldura oscura entre pisos y bajo el alero, ventanas altas de marco oscuro con dintel curvo,
// porche chico con techito de chapa y puerta vidriada, caños de bajada negros, techo a dos aguas oscuro con hastial al frente.
// Ejes: x a lo largo del frente largo, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, spaced } = K;
  K.tono('stucco', { revoque: '#F0ECE2', blender: {} });
  K.M.stucco.userData = { c1: '#E8E3D7', c2: '#F4F1EA' };
  K.tono('roof', { tejas: ['#5E4A42', '#54423B', '#6A544A', '#4C3C36', '#63504A', '#584640'], fondo: '#2a201c', blender: { c1: '#54423B', c2: '#66524A', v0: '#45362F', v1: '#705A50', liquen: '#7d7466' } });

  const A = [-8, 9.5, -6.35, 6.35];        // cuerpo principal (x0 x1 z0 z1)
  const B = [-16, -1, -11.95, -6.35];      // ala de atrás
  const FH = 3.3, H = 2 * FH;
  const ventana = (w, u, y, h = 1.9) => {
    win(w, u, y, 1.05, h, { frame: 'frame', grid: [2, 2], sash: true, reveal: 'stucco', sill: true, sillKey: 'stucco' });
    lbox('frame', w, u - 0.7, u + 0.7, y + h + 0.05, y + h + 0.2, 0, 0.06);   // dintel curvo (simplificado)
  };
  const fr = wall(A[0], A[3], A[1], A[3], 0, 1), es = wall(A[1], A[3], A[1], A[2], 1, 0);
  const oe = wall(A[0], A[2], A[0], A[3], -1, 0), bk = wall(A[1], A[2], A[0], A[2], 0, -1);
  // frente: porche con puerta vidriada en el segundo vano
  puerta(fr, 5.2, 1.2, 2.5, 0.25, { key: 'frame', reveal: 'stucco', depth: 0.2, vidrio: true });
  for (const u of [2.2, 8.6, 12.2, 15.4]) ventana(fr, u, 0.9);
  for (const u of [2.2, 5.2, 8.6, 12.2, 15.4]) ventana(fr, u, FH + 0.75);
  for (const [w, us] of [[es, [2.4, 6.3, 10.2]], [oe, [2.4, 10.2]], [bk, [3, 7, 11]]]) for (const u of us) { ventana(w, u, 0.9); ventana(w, u, FH + 0.75); }
  cuerpo('stucco', A[0], A[1], 0, H, A[2], A[3]);
  // ala de atrás, también de dos plantas
  const fb = wall(B[0], B[3], B[1], B[3], 0, 1), ob = wall(B[0], B[2], B[0], B[3], -1, 0), bb = wall(B[1], B[2], B[0], B[2], 0, -1);
  for (const u of [2, 5]) { ventana(fb, u, 0.9); ventana(fb, u, FH + 0.75); }
  for (const u of [1.8]) { ventana(ob, u, 0.9); ventana(ob, u, FH + 0.75); }
  for (const u of [2.5, 6.5, 10.5]) { ventana(bb, u, 0.9); ventana(bb, u, FH + 0.75); }
  cuerpo('stucco', B[0], B[1], 0, H, B[2], B[3]);

  // molduras oscuras: zócalo, entre pisos y bajo el alero
  for (const b of [A, B]) {
    K.band('frame', b[0], b[1], b[2], b[3], 0, 0.35, 0.03);
    K.band('frame', b[0], b[1], b[2], b[3], FH - 0.05, FH + 0.1, 0.05);
    K.band('frame', b[0], b[1], b[2], b[3], H - 0.25, H - 0.1, 0.05);
  }
  // techos a dos aguas: el principal con hastial a los costados, el ala con cumbrera a lo largo
  gable(A[0], A[1], A[2], A[3], H, 3.4, { eje: 'x', ov: 0.55, wall: 'stucco' });
  gable(B[0], B[1], B[2], B[3], H, 2.4, { eje: 'x', ov: 0.5, wall: 'stucco', sinEste: true });
  // hastial al frente sobre la puerta (como en la foto)
  { const w = 4.2, xc = A[0] + 5.2, z0 = A[3] - 3, z1 = A[3] + 0.3;
    gable(xc - w / 2, xc + w / 2, z0, z1, H, 2.2, { eje: 'z', ov: 0.4, wall: 'stucco', sinFondo: true });
    box('stucco', xc - w / 2, xc + w / 2, H - 0.3, H, A[3], z1); }
  // porche: techito de chapa sobre dos ménsulas
  { const xc = A[0] + 5.2, z = A[3];
    const t = add(new THREE.BoxGeometry(2.4, 0.08, 1.4), M.dark, xc, 2.95, z + 0.62); t.rotation.x = 0.28;
    for (const s of [-1, 1]) box('frame', xc + s * 1.05 - 0.05, xc + s * 1.05 + 0.05, 2.0, 2.85, z, z + 1.1);
    box('stone', xc - 1.0, xc + 1.0, 0, 0.25, z, z + 1.2); }
  // chimeneas
  for (const x of [A[0] + 3, A[1] - 3]) { box('stucco', x - 0.45, x + 0.45, H + 1.5, H + 4.3, -0.45, 0.45); box('frame', x - 0.55, x + 0.55, H + 4.1, H + 4.3, -0.55, 0.55); }
  // caños de bajada negros
  for (const x of [A[0] + 0.15, A[1] - 0.15, A[0] + 7.1]) tubo(V(x, 0.1, A[3] + 0.12), V(x, H, A[3] + 0.12), 0.05, M.dark);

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
      frente: { nombre: 'Frente', p: [-6, 1.6, 30], t: [0, 4.5, 0], fov: 52, foto: 'hmhouse-b30' },
      esquina: { nombre: 'La esquina', p: [22, 1.6, 20], t: [0, 4, 0], fov: 52 },
      atras: { nombre: 'Atrás', p: [-6, 1.6, -30], t: [-4, 4, -4], fov: 52 },
      dron: { nombre: 'Dron', p: [26, 26, 30], t: [-2, 2, -2], fov: 45 },
    },
  };
}
