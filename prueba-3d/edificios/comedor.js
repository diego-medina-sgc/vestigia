// Comedor (Dining Room, 1960): edificio de una planta de ladrillo con techo plano.
// Fuentes: contorno del mapa (dos polígonos: todo el edificio ~30 × 33 m) e implantación general (Dining Room al sur
// del Boarding): salón alto de 20,6 m de frente que sobresale 3 m; a cada punta un cuerpo de entrada más bajo,
// retirado 3 m y de 5 × 10 m, con el pórtico en su frente pegado al salón (entradas espejadas); detrás, el sector de
// servicio, más bajo y 2 m más angosto de cada lado. Fotos: Buildings-4/5/6/8/9 (2026), comedor-b6, comedor-b9 y aéreas
// del Boarding (AAQ_308, IMG_7927, Guía Boarding 3 y 4).
// - Frente (b6, Buildings-5/6): cinco ventanales con recuadro blanco ancho que baja como panel liso hasta el zócalo,
//   cortinas, dos filas de banderolas arriba; faroles entre el 1.º y 2.º y entre el 4.º y 5.º; zócalo rojo apagado.
// - Entradas: pórtico de dos columnas blancas gruesas y alero blanco grueso, paramento blanco y puerta doble de madera
//   (una hoja clara y otra oscura), escalón rojo.
// - Costado este (Buildings-4): en el cuerpo de entrada, rejilla de ladrillo calado, ventanal cuadriculado y dos
//   ventanitas cuadradas; después, el servicio retirado con una galería de columnas blancas (puerta y ventanas detrás)
//   que sigue hacia el Boarding.
// - Costado oeste (b9, Buildings-8/9): ventana con recuadro blanco en el cuerpo de entrada; atrás portones blancos.
// - Techo (aéreas): plano, membrana gris clara, filo blanco; una claraboya piramidal oscura y una casilla de ladrillo
//   con dos tanques blancos atrás.
// Ejes: x a lo largo del frente largo (oeste → este), z hacia la playa de estacionamiento (frente).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo, lp } = K;
  K.tono('brick', { ladrillo: ['#8A3B2B', '#7D3426', '#94432F', '#733023', '#9A4834', '#853A2C'], mortero: '#A89A88', blender: { c1: '#843627', c2: '#97452F', v0: '#6C2E22', v1: '#A3533D', mortero: '#A39582' } });
  K.M.zocalo = new THREE.MeshStandardMaterial({ color: 0x7E2E25, roughness: .75, name: 'zocalo', side: THREE.DoubleSide });   // rojo apagado
  K.M.puertaOscura = new THREE.MeshStandardMaterial({ color: 0x5E3220, roughness: .55, name: 'puertaOscura', side: THREE.DoubleSide });   // la hoja más oscura de la puerta doble
  K.M.claraboya = new THREE.MeshStandardMaterial({ color: 0x1E2328, roughness: .25, metalness: .6, name: 'claraboya', side: THREE.DoubleSide });   // pirámide oscura del techo (aérea AAQ_308)
  K.M.tanque = new THREE.MeshStandardMaterial({ color: 0xEDEDE8, roughness: .5, name: 'tanque', side: THREE.DoubleSide });

  const A = [-10.3, 10.3, -16, 0];          // salón alto (x0 x1 z0 z1): 20,6 m de frente
  const E1 = [-15.5, -10.3, -13, -3];       // entrada oeste: más baja, retirada 3 m, 5 × 10 m
  const E2 = [10.3, 15.5, -13, -3];         // entrada este, espejada
  const S = [-13.8, 12.8, -33, -13];        // servicio y cocina, atrás (más bajo y más angosto)
  const H = 5.0, HE = 3.6, HS = 3.4, ZOC = 0.32;

  // ventanal del salón: recuadro blanco ancho que baja como panel liso hasta el zócalo; dos parantes,
  // travesaño, cortinas a los costados y dos filas de banderolas abiertas arriba en el paño del medio
  function ventanal(w, u) {
    const SIL = 0.95, HV = 2.8, AV = 2.5, a = u - AV / 2, b = u + AV / 2, top = SIL + HV, r = 0.2, d = 0.22;
    win(w, u, SIL, AV, HV, { frame: 'white', sash: false, reveal: 'white', sill: false, blinds: false, glass: K.rnd() < .35 ? 'glass' : 'glassOff' });
    lbox('white', w, a - r, a, ZOC, top + r, 0, 0.04); lbox('white', w, b, b + r, ZOC, top + r, 0, 0.04);
    lbox('white', w, a, b, top, top + r, 0, 0.04); lbox('white', w, a, b, ZOC, SIL, 0, 0.04);
    lbox('zocalo', w, a, b, SIL - 0.05, SIL, 0.04, 0.06);   // filete rojo bajo el vidrio (Buildings-5)
    const m0 = a + 0.5, m1 = b - 0.5, yb = top - 0.95;
    for (const x of [m0, m1]) lbox('white', w, x - 0.03, x + 0.03, SIL, top, -d + 0.03, -d + 0.08);
    lbox('white', w, a, b, yb - 0.03, yb + 0.03, -d + 0.03, -d + 0.08);
    for (const [p, q] of [[a + 0.06, a + 0.45], [b - 0.45, b - 0.06]]) lbox('blind', w, p, q, SIL + 0.05, yb - 0.05, -d - 0.1, -d - 0.08);
    // banderolas: bisagra arriba, la hoja abre hacia afuera por abajo
    const ry = Math.atan2(-w.t.z, w.t.x), hb = 0.42, lb = m1 - m0 - 0.08;
    for (let j = 0; j < 2; j++) {
      const c = lp(w, u, top - 0.07 - j * (hb + 0.03), -d + 0.06);
      for (const [mat, e, dz] of [[M.white, 0, 0], [M.glassOff, 0.05, 0.012]]) {
        const g = new THREE.BoxGeometry(lb - 2 * e, hb - 2 * e, 0.03); g.translate(0, -hb / 2, dz);
        add(g, mat, c.x, c.y, c.z).rotation.set(-0.35, ry, 0, 'YXZ');
      }
    }
  }
  // ventana con recuadro blanco ancho (costados de las entradas)
  function ventanita(w, u, s, ww, h, grid) {
    const a = u - ww / 2, b = u + ww / 2, r = 0.15;
    win(w, u, s, ww, h, { frame: 'white', grid, sash: false, reveal: 'white', sill: false, blinds: false });
    lbox('white', w, a - r, a, s - r, s + h + r, 0, 0.04); lbox('white', w, b, b + r, s - r, s + h + r, 0, 0.04);
    lbox('white', w, a, b, s + h, s + h + r, 0, 0.04); lbox('white', w, a, b, s - r, s, 0, 0.06);
  }
  // farol de pared negro (entre ventanales y bajo el pórtico)
  function farol(w, u, y) {
    const c = lp(w, u, y, 0.16);
    add(new THREE.BoxGeometry(0.2, 0.32, 0.2), M.dark, c.x, c.y, c.z);
    add(new THREE.BoxGeometry(0.13, 0.2, 0.13), M.glass, c.x, c.y, c.z);
    const p = lp(w, u, y + 0.2, 0.0), q = lp(w, u, y + 0.2, 0.16); tubo(p, q, 0.02, M.dark);
  }
  // cuerpo de entrada: pórtico en el frente retirado, pegado al salón; puerta doble (una hoja clara y otra oscura)
  // y paramento blanco
  function entrada(E, s) {   // s = -1 la del oeste, 1 la del este
    const fe = wall(E[0], E[3], E[1], E[3], 0, 1), LP = 3.4, xc = s < 0 ? E[1] - 0.25 - LP / 2 : E[0] + 0.25 + LP / 2, uc = xc - E[0], z = E[3];
    const pw = 1.7, y0 = 0.3, ph = 2.35, dd = 0.25;
    puerta(fe, uc, pw, ph, y0, { key: 'wood', reveal: 'white', depth: dd, vidrio: false });
    const [o0, o1] = s < 0 ? [uc, uc + pw / 2] : [uc - pw / 2, uc];
    lbox('puertaOscura', fe, o0, o1, y0, y0 + ph, -dd - 0.06, -dd + 0.01);
    lbox('dark', fe, uc - 0.015, uc + 0.015, y0, y0 + ph, -dd, -dd + 0.02);
    for (const [p, q] of [[uc - pw / 2 + 0.14, uc - 0.12], [uc + 0.12, uc + pw / 2 - 0.14]]) lbox('glassOff', fe, p, q, y0 + 1.0, y0 + ph - 0.2, -dd + 0.01, -dd + 0.025);
    // paramento blanco del pórtico alrededor de la puerta
    const p0 = uc - LP / 2 + 0.2, p1 = uc + LP / 2 - 0.2, ya = 2.85;
    lbox('white', fe, p0, uc - pw / 2, y0, ya, 0, 0.02); lbox('white', fe, uc + pw / 2, p1, y0, ya, 0, 0.02); lbox('white', fe, uc - pw / 2, uc + pw / 2, y0 + ph, ya, 0, 0.02);
    // alero grueso sobre dos columnas gruesas, sin base; escalón rojo de dos alturas; farol colgado
    box('white', xc - LP / 2, xc + LP / 2, ya, ya + 0.42, z, z + 2.2);
    for (const k of [-1, 1]) tubo(V(xc + k * 1.35, y0, z + 1.85), V(xc + k * 1.35, ya, z + 1.85), 0.22, M.white, 18);
    box('zocalo', xc - LP / 2 - 0.3, xc + LP / 2 + 0.3, 0, 0.15, z, z + 2.75);
    box('zocalo', xc - LP / 2, xc + LP / 2, 0.15, y0, z, z + 2.3);
    tubo(V(xc, ya, z + 0.9), V(xc, ya - 0.35, z + 0.9), 0.012, M.dark);
    add(new THREE.BoxGeometry(0.2, 0.3, 0.2), M.dark, xc, ya - 0.5, z + 0.9);
  }

  // ---- frente del salón: cinco ventanales y dos faroles ----
  const fr = wall(A[0], A[3], A[1], A[3], 0, 1);
  const VU = [2.3, 6.3, 10.3, 14.3, 18.3];
  for (const u of VU) ventanal(fr, u);
  farol(fr, 4.3, 3.0); farol(fr, 16.3, 3.0);
  entrada(E1, -1); entrada(E2, 1);

  // ---- costado este del cuerpo de entrada (Buildings-4): rejilla de ladrillo calado, ventanal y dos ventanitas ----
  const ee = wall(E2[1], E2[3], E2[1], E2[2], 1, 0);   // u = metros desde la esquina del frente hacia atrás
  for (const c of [-0.14, 0.14]) for (let j = 0; j < 10; j++) lbox('interior', ee, 0.9 + c - 0.1, 0.9 + c + 0.1, 1.2 + j * 0.18, 1.2 + j * 0.18 + 0.09, 0.003, 0.012);
  ventanita(ee, 3.4, 0.95, 1.9, 1.85, [3, 3]);
  for (const u of [6.0, 7.1]) ventanita(ee, u, 2.15, 0.45, 0.45, null);
  // ---- costado oeste del cuerpo de entrada (b9): una ventana con recuadro blanco ----
  ventanita(wall(E1[0], E1[2], E1[0], E1[3], -1, 0), 4.0, 1.15, 1.1, 1.3, [2, 1]);

  // ---- servicio, atrás ----
  // oeste (b9, Buildings-8): portones blancos y ventanas chicas
  const so = wall(S[0], S[2], S[0], S[3], -1, 0);   // u desde el fondo
  for (const u of [10, 13.6]) puerta(so, u, 2.6, 2.4, 0, { key: 'white', reveal: 'white', depth: 0.12, vidrio: false });
  for (const u of [3.5, 6.5, 17]) win(so, u, 1.5, 0.9, 0.8, { frame: 'white', grid: [2, 1], sash: false, reveal: 'brick', sill: true, sillKey: 'white', blinds: false });
  // este (Buildings-4): puerta y ventanas detrás de la galería
  const se = wall(S[1], S[3], S[1], S[2], 1, 0);   // u desde el cuerpo de entrada hacia el fondo
  puerta(se, 2.0, 1.0, 2.2, 0, { key: 'puertaOscura', reveal: 'white', depth: 0.15, vidrio: false });
  for (const u of [4.6, 6.6, 10.5, 14.5]) win(se, u, 1.0, 1.0, 1.4, { frame: 'white', grid: [2, 2], sash: false, reveal: 'white', sill: false, blinds: false });
  // fondo (sin foto): puerta de servicio y ventanas chicas altas
  const sf = wall(S[1], S[2], S[0], S[2], 0, -1);
  puerta(sf, 8, 1.6, 2.3, 0, { key: 'white', reveal: 'white', depth: 0.12, vidrio: false });
  for (const u of [3, 13, 17, 21]) win(sf, u, 1.6, 1.2, 0.8, { frame: 'white', grid: [2, 1], sash: false, reveal: 'brick', sill: true, sillKey: 'white', blinds: false });

  // ---- volúmenes (después de las aberturas) ----
  cuerpo('brick', A[0], A[1], 0, H, A[2], A[3]);
  for (const E of [E1, E2]) cuerpo('brick', E[0], E[1], 0, HE, E[2], E[3]);
  cuerpo('brick', S[0], S[1], 0, HS, S[2], S[3]);
  box('zocalo', A[0] - 0.015, A[1] + 0.015, 0, ZOC, A[3] - 3.2, A[3] + 0.015);
  for (const b of [E1, E2, S]) box('zocalo', b[0] - 0.015, b[1] + 0.015, 0, ZOC, b[2] - 0.015, b[3] + 0.015);
  // techo plano: membrana gris clara con filo blanco fino
  for (const [b, h] of [[A, H], [E1, HE], [E2, HE], [S, HS]]) {
    K.flatTop(b[0], b[1], b[2], b[3], h, { parapeto: 0.35, wall: 'brick', coping: 'white' });
    box('white', b[0] - 0.06, b[1] + 0.06, h + 0.27, h + 0.42, b[2] - 0.06, b[3] + 0.06);
  }
  for (const x of [A[0] + 0.25, A[1] - 0.25]) tubo(V(x, 0.1, A[3] + 0.1), V(x, H, A[3] + 0.1), 0.05, M.white);
  // claraboya piramidal oscura sobre el servicio, pegada al salón, y casilla de tanques con dos tanques blancos
  box('brick', -4.2, 2.2, HS, HS + 0.5, -24.2, -17.8);
  box('white', -4.3, 2.3, HS + 0.5, HS + 0.58, -24.3, -17.7);
  const pir = add(new THREE.ConeGeometry(4.45, 1.7, 4, 1), M.claraboya, -1, HS + 0.58 + 0.85, -21); pir.rotation.y = Math.PI / 4;
  box('brick', -9, -4.5, HS, HS + 1.6, -30.5, -27.8);
  box('white', -9.05, -4.45, HS + 1.6, HS + 1.68, -30.55, -27.75);
  for (const x of [-7.9, -5.6]) { const t = add(new THREE.CylinderGeometry(0.62, 0.62, 1.25, 20), M.tanque, x, HS + 1.68 + 0.62, -29.15); t.castShadow = true; }

  // ---- galería de columnas blancas al este del servicio (Buildings-4) y pasillo techado hacia el Boarding ----
  const GX0 = S[1], GX1 = E2[1] - 0.2, GZ0 = -13, GZ1 = -26, YG = 2.8;
  box('white', GX0, GX1 + 0.2, YG, YG + 0.3, GZ1, GZ0);
  box('stone', GX0, GX1 + 0.2, 0, 0.12, GZ1, GZ0);
  for (const z of [-14.6, -18.0, -21.4, -24.8]) tubo(V(GX1, 0.12, z), V(GX1, YG, z), 0.17, M.white, 16);
  // el pasillo techado sale hacia el Boarding (al este) a la altura del medio del servicio
  const PZ0 = -21.8, PZ1 = -19.2, PX1 = GX1 + 9;
  box('white', GX1 + 0.2, PX1, YG, YG + 0.3, PZ0, PZ1);
  for (const x of [GX1 + 3.2, GX1 + 6.2, PX1 - 0.2]) for (const z of [PZ0 + 0.2, PZ1 - 0.2]) tubo(V(x, 0, z), V(x, YG, z), 0.15, M.white, 16);

  const edificio = K.armar(scene);

  // ---- entorno: playa de estacionamiento con sendas peatonales y conos al frente (fotos), pasto al este ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.asphalt, 70, 24, -4, 12, 0.02, 'asfalto');
  K.plano(scene, K.TX.asphalt, 12, 60, -24, -10, 0.021, 'asfalto');   // calle interna al oeste (b9)
  K.plano(scene, K.TX.concrete, 1.6, 32, 16.6, -14, 0.025, 'vereda');  // vereda junto al costado este (Buildings-4)
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(3.2, 0.01, 0.45), M.white, -13, 0.035, 4 + i * 0.9);
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.45, 0.01, 3.2), M.white, -6 + i * 0.9, 0.035, 5.5);
  for (const x of [-8, -5, -2, 1, 4]) add(new THREE.ConeGeometry(0.17, 0.7, 10), new THREE.MeshStandardMaterial({ color: 0xF26A1B, roughness: .6, name: 'cono' }), x, 0.35, 2.5);
  for (const [x, z, r] of [[17.6, -4.2, 1.0], [18.5, -5.6, 0.9]]) K.arbusto(scene, x, z, r);
  K.arbol(scene, -28, -14, 14, 7); K.cedro(scene, -32, -2, 13, 4); K.palmera(scene, -26, -24, 9);

  return {
    titulo: 'Comedor', edificio,
    sub: 'Armado por código desde el contorno del mapa, la implantación general y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-19, 1.5, 25], t: [-1.5, 3.2, -3], fov: 48, foto: 'comedor-b6' },
      entrada: { nombre: 'La entrada oeste', p: [-21, 1.5, 21], t: [-2, 3.0, -5], fov: 50, foto: 'comedor-b9' },
      este: { nombre: 'Costado este y galería', p: [27, 1.6, 9], t: [9, 2.3, -9], fov: 55 },
      atras: { nombre: 'Atrás', p: [-14, 9, -60], t: [0, 2, -22], fov: 50 },
      dron: { nombre: 'Dron', p: [24, 28, 32], t: [0, 2, -12], fov: 45 },
    },
  };
}
