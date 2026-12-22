// Sanatorio (enfermería del colegio). Casa de una planta.
// Fuentes:
//  - DWG de Matías fuentes/planos/dwg/sanatorio.dwg: FACHADA, CORTE 1-1 y planta "PROYECTO 2021". Alturas de la fachada:
//    cornisa ~4,2 m, zócalo ~1,4 m, piso elevado ~0,5 m (escalones), hastial con tablas en el medio (no en la esquina),
//    ala derecha a cuatro aguas con punta ~7,9 m, ventanas de ~1,8 m de alto. "Terraza inacc. cubierta asfáltica" en las
//    partes planas y "tejas francesas" en los techos. La planta 2021 tiene el acceso y la sala de al lado adelantados.
//  - Foto sanatorio-b27 (manda en lo que se ve): frente plano adelantado con parapeto alto de almenas anchas, el hastial
//    atrás asomando sobre el parapeto (revoque blanco con tres tablas oscuras), alerito bajo de tejas con postes oscuros,
//    puerta vidriada, escalera corta de ladrillo con laterales, cruz oscura sobre el alerito, dos ventanas angostas a la
//    izquierda con dintel de ladrillo casi recto, zócalo verde oliva alto con moldura, chimenea blanca en la esquina y, a la
//    derecha, un tramo retirado con techito de tejas, puerta blanca y pilar de ladrillo.
//  - Del plano solo se usan fachada, corte y contorno (no el interior ni las instalaciones).
// Ejes: x a lo largo de la fachada, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, hip, gable, win, puerta, add, tubo } = K;
  K.tono('stucco', { revoque: '#F2F0EA', blender: {} });
  K.M.stucco.userData = { c1: '#E8E5DD', c2: '#F5F3EE' };
  // tejas viejas, marrón grisáceo con musgo (foto)
  K.tono('roof', { tejas: ['#4F3B31', '#5A443A', '#463429', '#5E4A3E', '#3F2F27', '#544036'], fondo: '#221812', blender: { c1: '#4A382F', c2: '#5C473C', v0: '#3A2B24', v1: '#6A5446', liquen: '#6f7a5a' } });
  const verde = new THREE.MeshStandardMaterial({ color: 0x5F7850, roughness: .85, name: 'zocalo', side: THREE.DoubleSide }); K.M.zocalo = verde;
  K.M.cartel = new THREE.MeshStandardMaterial({ color: 0xB8312F, roughness: .6, name: 'cartel', side: THREE.DoubleSide });

  const EAVE = 4.2, PL = 1.4, PISO = 0.54;             // cornisa, zócalo verde y piso elevado (3 escalones)
  const F = [-12, 2.0, -1.5, 3.6];                     // frente plano adelantado, con almenas (foto)
  const R = [2.0, 4.0, -1.5, 1.6];                     // tramo retirado con techito de tejas y puerta blanca (foto)
  const C = [4.0, 12.0, -6.5, 3.6];                    // ala a cuatro aguas (plano)
  const Dm = [-12, 4.0, -6.5, -1.5];                   // cuerpo del medio, plano
  const Dd = [-12, 12, -10, -6.5];                     // fondo, plano
  const G = [-3.8, 0.8, -8, 1.4];                      // hastial con tablas, retirado detrás del parapeto
  const PUERTA = -2.2;                                 // eje de la entrada (x)
  // arco rebajado de ladrillo (ventanas del plano)
  const arco = (w, u, top, ancho) => { for (let i = 0; i < 9; i++) {
    const a0 = -0.85 + 1.7 * i / 9, a1 = -0.85 + 1.7 * (i + 1) / 9, r = ancho * 0.65, cy = top - r * Math.cos(0.85) + 0.02;
    const u0 = u + r * Math.sin(a0), u1 = u + r * Math.sin(a1), y0 = cy + r * Math.cos(a0), y1 = cy + r * Math.cos(a1);
    lbox('brick', w, Math.min(u0, u1), Math.max(u0, u1) + 0.01, Math.min(y0, y1), Math.max(y0, y1) + 0.26, 0, 0.04); } };
  // dintel de ladrillo casi recto (ventanas del frente, foto): ancho, con el centro apenas levantado
  const dintel = (w, u, top, ancho) => { const a = u - ancho / 2 - 0.12, b = u + ancho / 2 + 0.12;
    lbox('brick', w, a, b, top, top + 0.3, 0, 0.04); lbox('brick', w, a + 0.25, b - 0.25, top + 0.3, top + 0.36, 0, 0.04); };
  const HV = 1.8;
  const ventana = (w, u, ancho = 1.5, plano = false) => {
    win(w, u, PL, ancho, HV, { frame: 'frame', grid: [ancho > 1.1 ? 2 : 1, 3], sash: false, reveal: 'stucco', sill: true, sillKey: plano ? 'zocalo' : 'brick', glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    if (plano) dintel(w, u, PL + HV, ancho); else arco(w, u, PL + HV, ancho); };

  // ---- frente plano (foto): tres ventanas y la puerta vidriada a la izquierda, pared lisa con cartel a la derecha ----
  const frF = wall(F[0], F[3], F[1], F[3], 0, 1), uF = x => x - F[0];
  ventana(frF, uF(-9.8), 1.0, true); ventana(frF, uF(-7.1), 1.0, true); ventana(frF, uF(-5.4), 0.8, true); ventana(frF, uF(-3.8), 1.2, true);
  puerta(frF, uF(PUERTA), 1.0, 2.35, PISO, { key: 'frame', reveal: 'stucco', depth: 0.2, vidrio: false });
  lbox('glassOff', frF, uF(PUERTA) - 0.38, uF(PUERTA) + 0.38, PISO + 0.25, PISO + 2.2, -0.2, -0.185);   // puerta vidriada alta
  lbox('white', frF, uF(PUERTA) - 0.1, uF(PUERTA) + 0.1, PISO + 0.5, PISO + 1.9, -0.185, -0.175);       // cartel vertical tras el vidrio
  box('white', 0.25, 0.75, 2.25, 2.55, F[3], F[3] + 0.03); box('cartel', 0.25, 0.37, 2.25, 2.55, F[3] + 0.03, F[3] + 0.035);   // cartel "Sanatorium"
  ventana(wall(F[0], F[2], F[0], F[3], -1, 0), 2.6, 1.2, true);
  // tramo retirado (foto): puerta blanca sobre tres escalones, pilar de ladrillo a la derecha
  const frR = wall(R[0], R[3], R[1], R[3], 0, 1);
  puerta(frR, 0.8, 0.9, 2.1, PISO, { key: 'white', reveal: 'stucco', depth: 0.15, vidrio: false });
  // ala a cuatro aguas, costados y fondo (plano)
  const frC = wall(C[0], C[3], C[1], C[3], 0, 1);
  ventana(frC, 1.6, 1.1); ventana(frC, 4.0); ventana(frC, 6.9);
  for (const [w, us] of [[wall(C[1], C[3], C[1], C[2], 1, 0), [2.5, 6.5]], [wall(Dm[0], Dm[2], Dm[0], Dm[3], -1, 0), [2.5]], [wall(Dd[0], Dd[2], Dd[0], Dd[3], -1, 0), [1.8]], [wall(Dd[1], Dd[2], Dd[0], Dd[2], 0, -1), [3, 8, 13, 18, 21]]]) for (const u of us) ventana(w, u);

  cuerpo('stucco', F[0], F[1], 0, EAVE, F[2], F[3], { sinFondo: true });
  cuerpo('stucco', R[0], R[1], 0, 3.1, R[2], R[3], { sinOeste: true, sinEste: true, sinFondo: true });
  cuerpo('stucco', C[0], C[1], 0, EAVE, C[2], C[3]);
  cuerpo('stucco', Dm[0], Dm[1], 0, EAVE, Dm[2], Dm[3], { sinFrente: true, sinFondo: true, sinEste: true });
  cuerpo('stucco', Dd[0], Dd[1], 0, EAVE, Dd[2], Dd[3], { sinFrente: true });
  // zócalo verde oliva alto con moldura saliente arriba (foto)
  for (const b of [F, R, C, Dm, Dd]) {
    box('zocalo', b[0] - 0.04, b[1] + 0.04, 0, PL, b[2] - 0.04, b[3] + 0.04);
    box('zocalo', b[0] - 0.09, b[1] + 0.09, PL - 0.02, PL + 0.07, b[2] - 0.09, b[3] + 0.09);
  }
  // techos planos (terraza inaccesible) del medio y del fondo
  K.flatTop(Dd[0], Dd[1], Dd[2], Dd[3], EAVE, { parapeto: 0.35, wall: 'stucco', coping: 'stucco' });
  K.flatTop(Dm[0], Dm[1], Dm[2], Dm[3], EAVE, { parapeto: 0, coping: 'stucco' });
  // frente plano: parapeto alto con almenas anchas y muescas angostas (foto); atrás se corta donde pasa el techo del hastial
  { const PA = 0.55, MA = 0.22, p = 0.25, y = EAVE;
    K.flatTop(F[0], F[1], F[2], F[3], y, { parapeto: 0, coping: 'stucco' });
    box('stucco', F[0] - 0.03, F[1] + 0.03, y - 0.12, y, F[3], F[3] + 0.06);                       // cornisa
    const tramo = (x0, x1, z0, z1) => box('stucco', x0, x1, y, y + PA, z0, z1);
    tramo(F[0], F[1], F[3] - p, F[3]); tramo(F[0], F[0] + p, F[2], F[3]); tramo(F[1] - p, F[1], F[2], F[3]);
    tramo(F[0], G[0] - 0.5, F[2], F[2] + p); tramo(G[1] + 0.5, F[1], F[2], F[2] + p);
    // almenas: bloques de ~1,3 m con muescas de 0,25 m
    const muesca = 0.25, ancho = 1.3;
    for (let x = F[0]; x < F[1] - 0.2; x += ancho + muesca) box('stucco', x, Math.min(x + ancho, F[1]), y + PA, y + PA + MA, F[3] - p, F[3]);
    for (let z = F[2]; z < F[3] - 0.2; z += ancho + muesca) for (const x of [F[0], F[1] - p]) box('stucco', x, x + p, y + PA, y + PA + MA, z, Math.min(z + ancho, F[3]));
  }
  // hastial retirado (foto): revoque blanco con tres tablas oscuras y bordes oscuros finos; techo de tejas hacia atrás
  const rG = 3.2;
  gable(G[0], G[1], G[2], G[3], EAVE, rG, { eje: 'z', wall: 'stucco', ov: 0.3, ovGable: 0.3 });
  { const xc = (G[0] + G[1]) / 2, half = (G[1] - G[0]) / 2, z = G[3];
    for (const s of [-0.55, 0, 0.55]) { const h = rG * (1 - (Math.abs(s) + 0.1) / half) - 0.15; box('frame', xc + s - 0.1, xc + s + 0.1, EAVE + 0.3, EAVE + h, z, z + 0.04); }
    for (const s of [-1, 1]) { const len = Math.hypot(half + 0.3, rG * (half + 0.3) / half), b = add(new THREE.BoxGeometry(len, 0.16, 0.05), M.frame, xc + s * (half + 0.3) / 2, EAVE + rG - rG * (half + 0.3) / half / 2, z + 0.31); b.rotation.z = -s * Math.atan2(rG, half); }
  }
  hip(C[0], C[1], C[2], C[3], EAVE, 3.8, 0.5);
  // techito de tejas del tramo retirado, bajo (foto)
  hip(R[0], R[1] + 0.3, R[2], R[3], 3.1, 1.7, 0.45, { canaleta: false });
  box('brick', R[1] - 0.4, R[1], 0, 3.1, R[3], R[3] + 0.3);                                         // pilar de ladrillo
  for (let i = 0; i < 3; i++) box('brick', R[0] + 0.2, R[0] + 1.4, 0, PISO * (3 - i) / 3, R[3] + i * 0.3, R[3] + 0.3 + i * 0.3);
  // alerito de la entrada: bajo, de pendiente suave, sobre dos postes oscuros (foto)
  { const xc = PUERTA, z = F[3], fondo = 1.75;
    const t = add(new THREE.BoxGeometry(3.4, 0.12, fondo), M.roof, xc, 2.92, z + fondo / 2); t.rotation.x = 0.16;
    box('frame', xc - 1.72, xc + 1.72, 2.68, 2.8, z + fondo - 0.08, z + fondo + 0.02);                 // tabla del borde
    for (const s of [-1.55, 1.55]) box('frame', xc + s - 0.07, xc + s + 0.07, 0, 2.72, z + fondo - 0.2, z + fondo - 0.06);
    // escalera corta de ladrillo con laterales
    for (let i = 0; i < 3; i++) box('brick', xc - 0.55, xc + 0.55, 0, PISO * (3 - i) / 3, z + i * 0.3, z + 0.3 + i * 0.3);
    for (const s of [-1, 1]) box('zocalo', xc + s * 0.55 - 0.12, xc + s * 0.55 + 0.12, 0, PISO + 0.25, z, z + 0.9);
    // cruz oscura sobre el alerito
    const xk = xc + 0.6; box('frame', xk - 0.06, xk + 0.06, 3.15, 3.85, z, z + 0.08); box('frame', xk - 0.22, xk + 0.22, 3.55, 3.66, z, z + 0.08);
  }
  // chimeneas blancas (la de la esquina del frente se ve en la foto)
  for (const [x, z, h] of [[1.3, 2.7, 6.9], [-10.5, -4, 6.0], [8.0, -1, 8.4]]) {
    box('stucco', x - 0.4, x + 0.4, EAVE, h, z - 0.4, z + 0.4); box('stucco', x - 0.5, x + 0.5, h, h + 0.12, z - 0.5, z + 0.5);
    box('dark', x - 0.15, x + 0.15, h + 0.12, h + 0.4, z - 0.15, z + 0.15);
  }
  tubo(V(C[1] - 0.3, 0.1, C[3] + 0.1), V(C[1] - 0.3, EAVE - 0.05, C[3] + 0.1), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: jardín con plantas, camino de lajas, palmera, árboles grandes ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -16, 7.2, 16, 7.2, 1.2, K.TX.concrete, 'losa');
  K.camino(scene, PUERTA, F[3] + 1, PUERTA, 7.2, 1.6, K.TX.concrete, 'losa');
  K.camino(scene, R[0] + 0.8, R[3] + 0.9, R[0] + 0.8, 7.2, 1.2, K.TX.concrete, 'losa');
  for (const [x, z, r] of [[-9.5, 4.8, .9], [-6.3, 4.6, 1.2], [-4.6, 4.4, .6], [0.6, 4.3, .5], [5.5, 4.6, .6], [8.5, 4.7, .7], [11, 4.8, .6], [-13.5, 2, .9]]) K.arbusto(scene, x, z, r);
  K.palmera(scene, -15, 3, 6); K.arbol(scene, 17, 4, 16, 7); K.arbol(scene, -18, -8, 18, 9); K.arbol(scene, 2, -18, 16, 9);
  { const b = add(new THREE.BoxGeometry(1.4, 0.08, 0.45), M.brick, 6.5, 0.45, 6.2); for (const s of [-.6, .6]) add(new THREE.BoxGeometry(0.08, 0.45, 0.4), M.dark, 6.5 + s, 0.22, 6.2); }

  return {
    titulo: 'Sanatorio', edificio,
    sub: 'Armado por código desde la fachada, el corte y la planta 2021 del plano de Matías y la foto. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-3, 1.6, 20], t: [-2.5, 3.8, 0], fov: 55, foto: 'sanatorio-b27' },
      plano: { nombre: 'Como el plano', p: [0, 3, 40], t: [0, 3.5, 0], fov: 40 },
      dron: { nombre: 'Dron', p: [18, 22, 26], t: [0, 2, -2], fov: 45 },
      atras: { nombre: 'Atrás', p: [-14, 7, -30], t: [0, 3, -4], fov: 45 },
    },
  };
}
