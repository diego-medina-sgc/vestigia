// Sanatorio (enfermería del colegio, 1910). Casa de una planta.
// Fuentes (revisadas todas; ficha en scratchpad/fichas/sanatorio.md):
//  - DWG de Matías fuentes/planos/dwg/sanatorio.dwg: FACHADA, CORTE 1-1, PLANTA DE TECHOS y planta (solo contorno).
//    Escala en metros: cornisa ~4,4 m, zócalo ~1,6 m, escalones al acceso, hastial con tablas encima de la entrada
//    (x -128,5..-122,3 del dwg), chimenea en la esquina del bloque (x -122,7). El bloque del sanatorio va de x -139,3 a -122,4;
//    sigue un tramo bajo de unión (-122,4..-113,6) con tejas y terraza plana atrás. Lo que sigue a la derecha en el dwg es
//    la casa del personal (Staff Accom. en la implantación): tiene receta propia, staffsan.js (mismo marco que esta,
//    corrido 17,3 m en x; va en el mapa sin parada). El contorno del mapa (campus.geojson, ~25 m) termina justo antes.
//  - Fotos: sanatorio-b27 y Buildings-27 (frente 2026, blanco), DSC_8153 (esquina izq.-frente, 2020, crema), DSC_8159
//    (desde el camino, 2020: costado izquierdo liso), DSC_8151 (hastial de tablas al este, con ventana de arco y postigos,
//    galería de pilares de ladrillo a la izquierda). En lo que se ve, mandan las fotos.
//  - Del plano solo se usan fachada, corte, techos y contorno (nada de interiores ni instalaciones).
// Ejes: x a lo largo de la fachada (x = x_dwg + 125,6), z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, face } = K;
  K.tono('stucco', { revoque: '#F2F0EA', blender: {} });
  K.M.stucco.userData = { c1: '#E8E5DD', c2: '#F5F3EE' };
  // tejas viejas, marrón grisáceo con musgo (foto)
  K.tono('roof', { tejas: ['#4F3B31', '#5A443A', '#463429', '#5E4A3E', '#3F2F27', '#544036'], fondo: '#221812', blender: { c1: '#4A382F', c2: '#5C473C', v0: '#3A2B24', v1: '#6A5446', liquen: '#6f7a5a' } });
  const verde = new THREE.MeshStandardMaterial({ color: 0x5F7850, roughness: .85, name: 'zocalo', side: THREE.DoubleSide }); K.M.zocalo = verde;
  K.M.cartel = new THREE.MeshStandardMaterial({ color: 0xB8312F, roughness: .6, name: 'cartel', side: THREE.DoubleSide });

  const EAVE = 4.2, PL = 1.5, PISO = 0.54;             // cornisa, zócalo verde y piso elevado (3 escalones)
  const F = [-12.2, 3.2, -1.5, 3.6];                   // bloque del frente con parapeto almenado (fotos: ~10 m a la izq. de la puerta, 5,4 a la der.)
  const R = [3.2, 11.6, -6.5, 0.6];                    // ala baja de la derecha: pared retirada, galería de pilares de ladrillo adelante
  const GAL = 2.6;                                     // borde de la galería (pilares y alero)
  const YR = 3.4, RR = 2.8;                            // alero y subida del techo de tejas del ala (fotos b27 / DSC_8153 / DSC_8151)
  const Dm = [-12.2, 3.2, -6.5, -1.5];                 // cuerpo del medio, techo plano
  const Dd = [-12.2, 3.2, -10, -6.5];                  // fondo, techo plano (terraza inaccesible)
  const Dr = [3.2, 11.6, -10, -6.5];                   // fondo del ala derecha, terraza más baja (planta de techos)
  const G = [-3.8, 2.0, -8, 1.4];                      // hastial con tablas, retirado detrás del parapeto
  const PUERTA = -2.2;                                 // eje de la entrada (x)
  // dintel de ladrillo casi recto (ventanas del frente, foto): ancho, con el centro apenas levantado
  const dintel = (w, u, top, ancho) => { const a = u - ancho / 2 - 0.12, b = u + ancho / 2 + 0.12;
    lbox('brick', w, a, b, top, top + 0.3, 0, 0.04); lbox('brick', w, a + 0.25, b - 0.25, top + 0.3, top + 0.36, 0, 0.04); };
  // arco rebajado de ladrillo (ventana del hastial este, DSC_8151)
  const arco = (w, u, top, ancho) => { for (let i = 0; i < 9; i++) {
    const a0 = -0.85 + 1.7 * i / 9, a1 = -0.85 + 1.7 * (i + 1) / 9, r = ancho * 0.65, cy = top - r * Math.cos(0.85) + 0.02;
    const u0 = u + r * Math.sin(a0), u1 = u + r * Math.sin(a1), y0 = cy + r * Math.cos(a0), y1 = cy + r * Math.cos(a1);
    lbox('brick', w, Math.min(u0, u1), Math.max(u0, u1) + 0.01, Math.min(y0, y1), Math.max(y0, y1) + 0.26, 0, 0.04); } };
  const HV = 2.05;
  const ventana = (w, u, ancho = 1.5) => {
    win(w, u, PL, ancho, HV, { frame: 'frame', grid: [ancho > 1.3 ? 2 : 1, 3], sash: false, reveal: 'stucco', sill: true, sillKey: 'zocalo', glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    dintel(w, u, PL + HV, ancho); };
  // ventana del ala derecha: jambas de ladrillo a los lados y postigos oscuros abiertos (DSC_8153 / DSC_8151)
  const ventanaAla = (w, u, ancho = 1.1, sill = 1.3, alto = 1.75, conArco = false) => {
    win(w, u, sill, ancho, alto, { frame: 'frame', grid: [2, 3], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick', glass: 'glassOff' });
    const a = u - ancho / 2, b = u + ancho / 2;
    lbox('brick', w, a - 0.2, a, sill, sill + alto, 0, 0.05); lbox('brick', w, b, b + 0.2, sill, sill + alto, 0, 0.05);
    if (conArco) arco(w, u, sill + alto, ancho + 0.3); else lbox('brick', w, a - 0.2, b + 0.2, sill + alto, sill + alto + 0.28, 0, 0.05);
    for (const s of [-1, 1]) { const c = s < 0 ? a - 0.2 : b + 0.2; lbox('shutter', w, s < 0 ? c - ancho / 2 : c, s < 0 ? c : c + ancho / 2, sill, sill + alto, 0.02, 0.06);
      for (let k = 1; k < 8; k++) lbox('dark', w, s < 0 ? c - ancho / 2 + 0.04 : c + 0.04, s < 0 ? c - 0.04 : c + ancho / 2 - 0.04, sill + alto * k / 8 - 0.015, sill + alto * k / 8 + 0.015, 0.06, 0.07); }
  };

  // ---- frente almenado (fotos): angosta, angosta y doble a la izquierda de la puerta; pared lisa con cartel a la derecha ----
  const frF = wall(F[0], F[3], F[1], F[3], 0, 1), uF = x => x - F[0];
  ventana(frF, uF(-10.2), 0.9); ventana(frF, uF(-7.2), 0.9); ventana(frF, uF(-4.7), 1.8);
  puerta(frF, uF(PUERTA), 1.0, 2.35, PISO, { key: 'frame', reveal: 'stucco', depth: 0.2, vidrio: false });
  lbox('glassOff', frF, uF(PUERTA) - 0.38, uF(PUERTA) + 0.38, PISO + 0.25, PISO + 2.2, -0.2, -0.185);   // puerta vidriada alta
  lbox('white', frF, uF(PUERTA) - 0.1, uF(PUERTA) + 0.1, PISO + 0.5, PISO + 1.9, -0.185, -0.175);       // letras "SAN..." tras el vidrio
  box('white', 2.0, 2.75, 2.0, 2.3, F[3], F[3] + 0.03); box('cartel', 2.0, 2.35, 2.0, 2.3, F[3] + 0.03, F[3] + 0.035);   // cartel "Sanatorium"
  // costado izquierdo liso (DSC_8159); solo atrás, en el fondo, una ventana del plano
  ventana(wall(Dd[0], Dd[2], Dd[0], Dd[3], -1, 0), 1.8, 1.1);
  // ---- ala derecha: pared retirada con la puerta blanca (antes ventana con postigos, rampa de 2021) y dos ventanas ----
  const frR = wall(R[0], R[3], R[1], R[3], 0, 1), uR = x => x - R[0];
  puerta(frR, uR(4.4), 0.95, 2.15, PISO, { key: 'white', reveal: 'stucco', depth: 0.15, vidrio: false });
  ventanaAla(frR, uR(7.15)); ventanaAla(frR, uR(9.95));
  // hastial este (DSC_8151): ventana con arco de ladrillo y postigos, abajo del triángulo con tablas
  const esR = wall(R[1], R[3], R[1], R[2], 1, 0);
  ventanaAla(esR, R[3] + 2.4, 1.2, 1.3, 1.75, true);
  ventanaAla(esR, R[3] + 5.6, 1.0);
  // fondo (plano): ventanas sobre el patio de atrás
  for (const [w, us] of [[wall(Dd[1], Dd[2], Dd[0], Dd[2], 0, -1), [2.5, 6.5, 10.5, 14]], [wall(Dr[1], Dr[2], Dr[0], Dr[2], 0, -1), [2.5, 6]]]) for (const u of us) ventana(w, u, 1.2);

  cuerpo('stucco', F[0], F[1], 0, EAVE, F[2], F[3], { sinFondo: true });
  cuerpo('stucco', R[0], R[1], 0, YR, R[2], R[3], { sinOeste: true, sinFondo: true });
  box('stucco', R[0], R[1], YR, 4.55, R[3] - 0.15, R[3]);                                           // pared alta bajo el techo de la galería
  cuerpo('stucco', Dm[0], Dm[1], 0, EAVE, Dm[2], Dm[3], { sinFrente: true, sinFondo: true });
  cuerpo('stucco', Dd[0], Dd[1], 0, EAVE, Dd[2], Dd[3], { sinFrente: true, sinEste: true });
  cuerpo('stucco', Dr[0], Dr[1], 0, 3.1, Dr[2], Dr[3], { sinFrente: true, sinOeste: true });
  // zócalo verde oliva alto con moldura saliente arriba (fotos)
  for (const b of [F, R, Dm, Dd, Dr]) {
    box('zocalo', b[0] - 0.04, b[1] + 0.04, 0, PL, b[2] - 0.04, b[3] + 0.04);
    box('zocalo', b[0] - 0.09, b[1] + 0.09, PL - 0.02, PL + 0.07, b[2] - 0.09, b[3] + 0.09);
  }
  // techos planos (terraza inaccesible) del medio y del fondo
  K.flatTop(Dd[0], Dd[1], Dd[2], Dd[3], EAVE, { parapeto: 0.35, wall: 'stucco', coping: 'stucco' });
  K.flatTop(Dm[0], Dm[1], Dm[2], Dm[3], EAVE, { parapeto: 0, coping: 'stucco' });
  K.flatTop(Dr[0], Dr[1], Dr[2], Dr[3], 3.1, { parapeto: 0.2, wall: 'stucco', coping: 'stucco' });
  // bloque del frente: parapeto alto con almenas anchas y muescas angostas (fotos); atrás se corta donde pasa el techo del hastial
  { const PA = 0.5, MA = 0.26, p = 0.25, y = EAVE;
    K.flatTop(F[0], F[1], F[2], F[3], y, { parapeto: 0, coping: 'stucco' });
    box('stucco', F[0] - 0.03, F[1] + 0.03, y - 0.12, y, F[3], F[3] + 0.06);                       // cornisa
    box('stucco', F[0] - 0.06, F[0], y - 0.12, y, F[2], F[3] + 0.06);                              // cornisa del costado
    const tramo = (x0, x1, z0, z1) => box('stucco', x0, x1, y, y + PA, z0, z1);
    tramo(F[0], F[1], F[3] - p, F[3]); tramo(F[0], F[0] + p, F[2], F[3]); tramo(F[1] - p, F[1], F[2], F[3]);
    tramo(F[0], G[0] - 0.5, F[2], F[2] + p); tramo(G[1] + 0.5, F[1], F[2], F[2] + p);
    // almenas: bloques de ~1,3 m con muescas de 0,25 m
    const muesca = 0.3, ancho = 1.25;
    for (let x = F[0]; x < F[1] - 0.2; x += ancho + muesca) box('stucco', x, Math.min(x + ancho, F[1]), y + PA, y + PA + MA, F[3] - p, F[3]);
    for (let z = F[2]; z < F[3] - 0.2; z += ancho + muesca) for (const x of [F[0], F[1] - p]) box('stucco', x, x + p, y + PA, y + PA + MA, z, Math.min(z + ancho, F[3]));
  }
  // tablas oscuras de un hastial: verticales, viga de base y cantoneras (bargeboards)
  const tablas = (eje, c, mid, half, y0, rise, ov, offs, lado) => {
    const B = (a0, a1, b0, b1, d0, d1) => eje === 'z' ? box('frame', a0, a1, b0, b1, c + d0 * lado, c + d1 * lado) : box('frame', c + d0 * lado, c + d1 * lado, b0, b1, a0, a1);
    for (const s of offs) { const h = rise * (1 - (Math.abs(s) + 0.1) / half) - 0.15; B(mid + s - 0.1, mid + s + 0.1, y0 + 0.3, y0 + h, 0, 0.04); }
    B(mid - half, mid + half, y0, y0 + 0.18, 0, 0.05);
    for (const s of [-1, 1]) { const len = Math.hypot(half + ov, rise * (half + ov) / half), yc = y0 + rise - rise * (half + ov) / half / 2;
      if (eje === 'z') { const b = add(new THREE.BoxGeometry(len, 0.18, 0.05), M.frame, mid + s * (half + ov) / 2, yc, c + lado * (ov + 0.01)); b.rotation.z = -s * Math.atan2(rise, half); }
      else { const b = add(new THREE.BoxGeometry(0.05, 0.18, len), M.frame, c + lado * (ov + 0.01), yc, mid + s * (half + ov) / 2); b.rotation.x = s * Math.atan2(rise, half); } }
  };
  // hastial retirado (fotos): revoque blanco con tres tablas oscuras y bordes oscuros; techo de tejas hacia atrás
  const rG = 3.2;
  gable(G[0], G[1], G[2], G[3], EAVE, rG, { eje: 'z', wall: 'stucco', ov: 0.3, ovGable: 0.3 });
  tablas('z', G[3], (G[0] + G[1]) / 2, (G[1] - G[0]) / 2, EAVE, rG, 0.3, [-0.55, 0, 0.55], 1);
  // techo del ala derecha: a dos aguas, faldón hacia la galería; limatón (hip) contra el bloque almenado y hastial con tablas al este
  { const z0 = R[2], z1 = GAL, zc = (z0 + z1) / 2, half = (z1 - z0) / 2, ov = 0.45, yr = YR + RR, yo = YR - ov * RR / half;
    const Z0 = z0 - ov, Z1 = z1 + ov, X0 = R[0], X1 = R[1] + 0.4, a = R[0] + half * 0.8;
    face('roof', [V(X0, yo, Z1), V(X1, yo, Z1), V(X1, yr, zc), V(a, yr, zc)]);
    face('roof', [V(X1, yo, Z0), V(X0, yo, Z0), V(a, yr, zc), V(X1, yr, zc)]);
    face('roof', [V(X0, yo, Z0), V(X0, yo, Z1), V(a, yr, zc)]);
    K.cumbrera(V(a, yr, zc), V(X1, yr, zc)); K.cumbrera(V(X0, yo, Z1), V(a, yr, zc)); K.cumbrera(V(X0, yo, Z0), V(a, yr, zc));
    for (const Z of [Z0, Z1]) tubo(V(X0, yo - 0.08, Z), V(X1, yo - 0.08, Z), 0.09, M.dark);
    K.hastial('stucco', wall(R[1], z1, R[1], z0, 1, 0), YR, RR);
    tablas('x', R[1], zc, half, YR, RR, 0.4, [-1.2, -0.4, 0.4, 1.2], 1);
    face('white', [V(R[0], YR - 0.05, R[3]), V(R[1], YR - 0.05, R[3]), V(R[1], YR - 0.05, GAL), V(R[0], YR - 0.05, GAL)]);   // cielorraso de la galería
  }
  // galería: piso, pilares de ladrillo y viga del alero (b27: pilar junto a la puerta; DSC_8153 / DSC_8151: más pilares)
  box('stone', R[0], R[1], 0, PISO, R[3], GAL);
  for (const [x0, x1] of [[4.95, 5.4], [8.35, 8.8], [R[1] - 0.5, R[1]]]) box('brick', x0, x1, 0, YR, GAL - 0.45, GAL);
  box('white', R[0], R[1], YR - 0.25, YR, GAL - 0.2, GAL + 0.02);
  // escalones de ladrillo frente a la puerta del ala y rampa de 2021 hacia la derecha, con murete blanco
  for (let i = 0; i < 3; i++) box('brick', 3.6, 5.2, 0, PISO * (3 - i) / 3, GAL + i * 0.3, GAL + 0.3 + i * 0.3);
  { const L = 5.2, ang = Math.atan2(PISO, L), r = add(new THREE.BoxGeometry(L, 0.12, 1.1), M.stone, 6.0 + L / 2, PISO / 2, GAL + 0.6); r.rotation.z = -ang;
    box('stucco', 6.0, 6.0 + L, 0, 0.9, GAL + 1.15, GAL + 1.3); }
  // alerito de la entrada: bajo, de pendiente suave, sobre dos postes oscuros (fotos)
  { const xc = PUERTA, z = F[3], fondo = 2.0, xa = xc + 0.1, an = 6.0;                              // alero ancho: de la ventana doble hasta casi el cartel (b27)
    const t = add(new THREE.BoxGeometry(an, 0.12, fondo + 0.1), M.roof, xa, 2.85, z + fondo / 2); t.rotation.x = 0.36;
    box('frame', xa - an / 2, xa + an / 2, 2.36, 2.5, z + fondo - 0.04, z + fondo + 0.04);           // tabla del borde
    for (const s of [-2.5, 2.0]) box('frame', xc + s - 0.07, xc + s + 0.07, 0, 2.45, z + fondo - 0.2, z + fondo - 0.06);
    // escalera corta de ladrillo con laterales verdes
    for (let i = 0; i < 3; i++) box('brick', xc - 0.55, xc + 0.55, 0, PISO * (3 - i) / 3, z + i * 0.3, z + 0.3 + i * 0.3);
    for (const s of [-1, 1]) box('zocalo', xc + s * 0.55 - 0.12, xc + s * 0.55 + 0.12, 0, PISO + 0.25, z, z + 0.9);
    // cruz oscura sobre el alerito, corrida a la derecha de la puerta (b27)
    const xk = xc + 1.85; box('frame', xk - 0.06, xk + 0.06, 3.15, 3.85, z, z + 0.08); box('frame', xk - 0.22, xk + 0.22, 3.55, 3.66, z, z + 0.08);
  }
  // chimeneas blancas: la de la esquina del frente (fotos) y la del lado izquierdo (fachada del plano)
  for (const [x, z, h] of [[2.75, 3.0, 6.8], [-10.1, -3.5, 6.3]]) {
    box('stucco', x - 0.42, x + 0.42, EAVE, h, z - 0.42, z + 0.42); box('stucco', x - 0.52, x + 0.52, h, h + 0.12, z - 0.52, z + 0.52);
    box('dark', x - 0.15, x + 0.15, h + 0.12, h + 0.4, z - 0.15, z + 0.15);
  }
  tubo(V(F[1] - 0.15, 0.1, F[3] + 0.1), V(F[1] - 0.15, EAVE - 0.05, F[3] + 0.1), 0.05, M.dark);
  tubo(V(F[0] + 0.15, 0.1, -1.2), V(F[0] - 0.1, EAVE - 0.05, -1.2), 0.05, M.dark);                  // bajada del costado (DSC_8159)

  const edificio = K.armar(scene);

  // ---- entorno: jardín con plantas, camino de lajas, cica, árboles grandes ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -18, 6.2, PUERTA, 6.2, 1.0, K.TX.concrete, 'losa');
  K.camino(scene, PUERTA, F[3] + 2.0, PUERTA, 6.7, 1.6, K.TX.concrete, 'losa');
  K.plano(scene, K.TX.concrete, 7.2, 1.9, 1.6, F[3] + 2.4, 0.025, 'losa');                         // solado del alerito a la puerta del ala
  for (const [x, z, r] of [[-11.0, 4.8, 1.1], [-8.4, 4.6, 1.3], [-6.4, 4.4, 0.7], [-5.0, 4.3, 0.6], [0.9, 4.3, .45], [6.2, 5.0, .5], [8.4, 4.9, .7], [10.4, 4.9, .8], [-13.4, 2, .9]]) K.arbusto(scene, x, z, r);
  K.palmera(scene, -13.8, 4.6, 2.4);                                                                 // cica baja a la izquierda (b27)
  K.arbol(scene, 13.5, 7.5, 16, 7); K.arbol(scene, -20, 5, 17, 8); K.arbol(scene, -19, -7, 18, 9); K.arbol(scene, 4, -18, 16, 9);
  { add(new THREE.BoxGeometry(1.4, 0.08, 0.45), M.cartel, 4.1, 0.45, 5.6); for (const s of [-.6, .6]) add(new THREE.BoxGeometry(0.08, 0.45, 0.4), M.dark, 4.1 + s, 0.22, 5.6); }   // banco naranja (b27)

  return {
    titulo: 'Sanatorio', edificio,
    sub: 'Armado por código desde la fachada, el corte y la planta de techos del plano de Matías y las fotos (2020 y 2026). Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-1.2, 1.6, 21.5], t: [-1.2, 3.7, 0], fov: 52, foto: 'sanatorio-b27' },
      izquierda: { nombre: 'Esquina izq. (2020)', p: [-24, 1.6, 17], t: [-2, 3.2, 0], fov: 55 },
      derecha: { nombre: 'Costado este', p: [24, 1.7, 9], t: [7, 3.4, -2], fov: 55 },
      dron: { nombre: 'Dron', p: [-20, 20, 26], t: [0, 2, -2], fov: 45 },
      techo: { nombre: 'Techo', p: [0, 38, 2], t: [0, 0, -2], fov: 50 },
      atras: { nombre: 'Atrás', p: [-14, 7, -30], t: [0, 3, -4], fov: 45 },
    },
  };
}
