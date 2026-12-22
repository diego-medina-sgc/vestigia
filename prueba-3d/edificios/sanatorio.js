// Sanatorio (enfermería del colegio). Casa de una planta.
// Fuentes:
//  - DWG de Matías fuentes/planos/dwg/sanatorio.dwg: FACHADA y CORTE 1-1 (escala real, en metros). Fachada de ~24 m:
//    hastial con tablas a la izquierda (6,2 m de ancho), alero a ~4,1 m del piso, cumbrera ~7 m, ala derecha a cuatro aguas
//    de 8 m con punta a ~7,9 m, chimeneas, ventanas de 1,5 × 1,75 m con arco rebajado de ladrillo. "Terraza inacc. cubierta asfáltica"
//    en las partes planas y "tejas francesas" en los techos.
//  - Foto sanatorio-b27: revoque blanco rústico, zócalo verde, parapeto con almenas en la parte plana, alerito de tejas sobre la entrada.
//  - Del plano solo se usan fachada, corte y contorno (no el interior ni las instalaciones).
// Ejes: x a lo largo de la fachada, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, hip, gable, win, puerta, add, tubo } = K;
  K.tono('stucco', { revoque: '#F2F0EA', blender: {} });
  K.M.stucco.userData = { c1: '#E8E5DD', c2: '#F5F3EE' };
  K.tono('roof', { tejas: ['#6E4A3A', '#5F4033', '#7A5444', '#56392D', '#80594A', '#684536'], fondo: '#2a1a14', blender: { c1: '#5E4234', c2: '#73513F', v0: '#4A3329', v1: '#86604C', liquen: '#7d8466' } });
  const verde = new THREE.MeshStandardMaterial({ color: 0x6E8A5A, roughness: .85, name: 'zocalo', side: THREE.DoubleSide }); K.M.zocalo = verde;

  const EAVE = 4.1, PL = 0.95;                         // alero y zócalo verde
  const A = [-12, -5.8, -6, 4.2];                      // bloque del hastial (x0 x1 z0 z1)
  const B = [-5.8, 4.0, -5, 3.0];                      // parte plana con almenas
  const C = [4.0, 12.0, -6.5, 3.6];                    // ala a cuatro aguas
  const Dd = [-12, 12, -10, -5];                       // fondo, plano
  const arco = (w, u, top, ancho) => { for (let i = 0; i < 9; i++) {
    const a0 = -0.85 + 1.7 * i / 9, a1 = -0.85 + 1.7 * (i + 1) / 9, r = ancho * 0.65, cy = top - r * Math.cos(0.85) + 0.02;
    const u0 = u + r * Math.sin(a0), u1 = u + r * Math.sin(a1), y0 = cy + r * Math.cos(a0), y1 = cy + r * Math.cos(a1);
    lbox('brick', w, Math.min(u0, u1), Math.max(u0, u1) + 0.01, Math.min(y0, y1), Math.max(y0, y1) + 0.26, 0, 0.04); } };
  const ventana = (w, u, ancho = 1.5) => { win(w, u, 1.25, ancho, 1.75, { frame: 'frame', grid: [2, 3], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick', glass: K.rnd() < .3 ? 'glass' : 'glassOff' }); arco(w, u, 3.0, ancho); };

  const frA = wall(A[0], A[3], A[1], A[3], 0, 1), frB = wall(B[0], B[3], B[1], B[3], 0, 1), frC = wall(C[0], C[3], C[1], C[3], 0, 1);
  puerta(frA, 1.3, 1.0, 2.3, 0.7, { key: 'wood', reveal: 'stucco', depth: 0.25 }); arco(frA, 1.3, 3.0, 1.0);
  ventana(frA, 3.9);
  ventana(frB, 1.6, 1.3); puerta(frB, 4.8, 1.0, 2.4, 0.6, { key: 'wood', reveal: 'stucco', depth: 0.2 }); ventana(frB, 7.9);
  ventana(frC, 1.6, 1.1); ventana(frC, 4.0); ventana(frC, 6.9);
  for (const [w, us] of [[wall(C[1], C[3], C[1], C[2], 1, 0), [2.5, 6.5]], [wall(A[0], A[2], A[0], A[3], -1, 0), [3, 7]], [wall(Dd[1], Dd[2], Dd[0], Dd[2], 0, -1), [3, 8, 13, 18, 21]]]) for (const u of us) ventana(w, u);

  for (const b of [A, B, C, Dd]) {
    cuerpo('stucco', b[0], b[1], 0, EAVE, b[2], b[3]);
    box('zocalo', b[0] - 0.04, b[1] + 0.04, 0, PL, b[2] - 0.04, b[3] + 0.04);
  }
  // parte plana: terraza con parapeto almenado (foto)
  for (const b of [B, Dd]) {
    K.flatTop(b[0], b[1], b[2], b[3], EAVE, { parapeto: 0.35, wall: 'stucco', coping: 'stucco' });
  }
  K.almenas('stucco', B[0], B[1], B[2], B[3], EAVE + 0.35, 0.3, 0.5, 0.22);
  // hastial con tablas verticales (bloque A, frente)
  const rA = 2.9;
  gable(A[0], A[1], A[2], A[3], EAVE, rA, { eje: 'z', wall: 'white', ov: 0.45, ovGable: 0.4 });
  { const xc = (A[0] + A[1]) / 2, half = (A[1] - A[0]) / 2, z = A[3];
    for (let x = A[0] + 0.5; x < A[1] - 0.4; x += 0.42) { const h = rA * (1 - Math.abs(x - xc) / half) - 0.1; if (h > 0.25) box('frame', x - 0.05, x + 0.05, EAVE, EAVE + h, z, z + 0.05); }
    box('frame', A[0], A[1], EAVE - 0.08, EAVE + 0.12, z, z + 0.06);
    for (const s of [-1, 1]) { const len = Math.hypot(half + 0.45, rA + 0.3), b = add(new THREE.BoxGeometry(len, 0.28, 0.07), M.frame, xc + s * (half + 0.45) / 2, EAVE + rA / 2 + 0.05, z + 0.42); b.rotation.z = -s * Math.atan2(rA + 0.3, half + 0.45); }
    // dos ventanitas de ventilación en el hastial
    for (const s of [-0.25, 0.25]) box('dark', xc + s - 0.07, xc + s + 0.07, EAVE + 1.2, EAVE + 1.8, z, z + 0.08);
    // galería con columnas delante de la puerta (fachada del plano)
    for (const x of [A[0] + 0.2, A[0] + 2.4]) box('white', x - 0.1, x + 0.1, 0, EAVE - 0.1, z + 0.1, z + 0.3);
  }
  hip(C[0], C[1], C[2], C[3], EAVE, 3.8, 0.5);
  // alerito de tejas sobre la entrada del medio, con dos postes (foto)
  { const xc = B[0] + 4.8, z = B[3];
    const t = add(new THREE.BoxGeometry(3.4, 0.14, 1.9), M.roof, xc, 2.95, z + 0.95); t.rotation.x = 0.2;
    for (const s of [-1.5, 1.5]) box('frame', xc + s - 0.07, xc + s + 0.07, 0, 2.85, z + 1.7, z + 1.84);
    for (let i = 0; i < 3; i++) box('brick', xc - 0.8, xc + 0.8, 0, 0.2 * (3 - i), z + 0.1 + i * 0.3, z + 0.4 + i * 0.3);
  }
  // chimeneas blancas
  for (const [x, z, h] of [[-11.0, -1, 8.0], [-6.6, -1, 8.0], [3.5, -0.5, 7.0], [8.0, -1, 8.4]]) {
    box('stucco', x - 0.4, x + 0.4, EAVE, h, z - 0.4, z + 0.4); box('stucco', x - 0.5, x + 0.5, h, h + 0.12, z - 0.5, z + 0.5);
    box('dark', x - 0.15, x + 0.15, h + 0.12, h + 0.4, z - 0.15, z + 0.15);
  }
  for (const x of [B[0] + 0.3, C[1] - 0.3]) tubo(V(x, 0.1, (x < 0 ? B[3] : C[3]) + 0.1), V(x, EAVE - 0.05, (x < 0 ? B[3] : C[3]) + 0.1), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: jardín con plantas, camino de lajas, palmera, árboles grandes ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -16, 7.2, 16, 7.2, 1.2, K.TX.concrete, 'losa');
  K.camino(scene, B[0] + 4.8, B[3] + 2, B[0] + 4.8, 7.2, 1.6, K.TX.concrete, 'losa');
  for (const [x, z, r] of [[-9, 5.2, .9], [-4.2, 4.2, 1.1], [-2.5, 4.4, .7], [5.5, 4.6, .6], [8.5, 4.7, .7], [11, 4.8, .6], [-13.5, 2, .9]]) K.arbusto(scene, x, z, r);
  K.palmera(scene, -15, 3, 6); K.arbol(scene, 17, 4, 16, 7); K.arbol(scene, -18, -8, 18, 9); K.arbol(scene, 2, -18, 16, 9);
  { const b = add(new THREE.BoxGeometry(1.4, 0.08, 0.45), M.brick, 6.5, 0.45, 6.2); for (const s of [-.6, .6]) add(new THREE.BoxGeometry(0.08, 0.45, 0.4), M.dark, 6.5 + s, 0.22, 6.2); }

  return {
    titulo: 'Sanatorio', edificio,
    sub: 'Armado por código desde la fachada y el corte del plano de Matías y la foto. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [0, 1.6, 22], t: [0, 3.8, 0], fov: 55, foto: 'sanatorio-b27' },
      plano: { nombre: 'Como el plano', p: [0, 3, 40], t: [0, 3.5, 0], fov: 40 },
      dron: { nombre: 'Dron', p: [18, 22, 26], t: [0, 2, -2], fov: 45 },
      atras: { nombre: 'Atrás', p: [-14, 7, -30], t: [0, 3, -4], fov: 45 },
    },
  };
}
