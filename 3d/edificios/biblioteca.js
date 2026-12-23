// Biblioteca (1920, Peace Memorial Gymnasium; desde 1979 Jackson Library, museo arriba desde 2015).
// Fuentes revisadas (ficha completa: scratchpad/fichas/biblioteca.md):
//  - Implantación CAD 2025 ("IT Office / Library / Museum"): rectángulo de 23,5 × 10,0 m, eje norte-sur, con pilastras
//    cada ~4,7 m en los dos lados largos (5 tramos), porche de 3,5 × 3,0 m en el tramo norte del lado este, contrafuertes en
//    las dos esquinas norte y el extremo sur pegado al Day Girls' Changing Room (muro medianero). Cantero de 1,5 m al este.
//    El contorno del mapa (36,7 m) es más largo que el CAD: se usa el CAD y se deja fijo el extremo norte (x1) donde estaba.
//  - Fotos: biblioteca-b26 (= Buildings-26, frente este completo con porche, buhardillas, claraboyas y cobertizo),
//    teatro-b25 (borde derecho: el tramo sur del frente, con la buhardilla izquierda, el cobertizo y una puerta en el tramo sur),
//    teatro-b23 (borde derecho: el contrafuerte escalonado de la esquina noreste). Las demás son interiores.
//  - No se usa el DWG "jackson": es la planta de oficinas de la Jackson House (administración), otro edificio.
// Ejes: x a lo largo (+x = norte, el extremo del porche), z hacia el frente (+z = este, la plaza de baldosas).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, lp } = K;
  K.tono('stucco', { revoque: '#F1EEE6', blender: {} });
  K.M.stucco.userData = { c1: '#E6E2D8', c2: '#F3F0E9' };
  K.tono('brick', { ladrillo: ['#9A5641', '#8C4C39', '#A8624B', '#7F4433', '#B06C53', '#94503D'], mortero: '#C2B6A2', blender: { c1: '#8F4F3B', c2: '#A5614A', v0: '#75402F', v1: '#B56F55', mortero: '#BFB3A0' } });
  K.tono('roof', { tejas: ['#C0623F', '#B25638', '#CC6D47', '#A84F33', '#C66948', '#B85C3C'], fondo: '#4e2417', blender: { c1: '#B4573A', c2: '#C86A45', v0: '#97452D', v1: '#D0774F', liquen: '#a09078' } });
  // techo del porche oscuro (no es teja); vidrio de claraboyas; portones de chapa; marcos de ventana gris casi negro (foto)
  K.M.pizarra = new THREE.MeshStandardMaterial({ color: 0x2E2D2C, roughness: .8, name: 'pizarra', side: THREE.DoubleSide });
  K.M.claraboya = new THREE.MeshStandardMaterial({ color: 0x9DB7C9, roughness: .1, metalness: .5, name: 'claraboya', side: THREE.DoubleSide });
  K.M.porton = new THREE.MeshStandardMaterial({ color: 0x33363A, roughness: .5, metalness: .3, name: 'dark', side: THREE.DoubleSide });
  K.M.marco = new THREE.MeshStandardMaterial({ color: 0x2C2C2A, roughness: .6, name: 'frame', side: THREE.DoubleSide });
  K.M.plomo = new THREE.MeshStandardMaterial({ color: 0x4A3A33, roughness: .7, name: 'plomo', side: THREE.DoubleSide });

  // medidas del CAD; x1 (extremo norte) queda donde estaba en la receta anterior para no mover el edificio en el mapa
  const L = 23.5, W = 10.0, x1 = 18.35, x0 = x1 - L, z0 = -W / 2, z1 = W / 2;
  const EAVE = 4.4, RISE = 4.2, OV = 0.45, pend = RISE / (W / 2);
  const fr = wall(x0, z1, x1, z1, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1);
  const no = wall(x1, z1, x1, z0, 1, 0), su = wall(x0, z0, x0, z1, -1, 0);
  const F = n => L - n;                 // distancia desde el extremo norte -> u sobre el frente (el frente corre de sur a norte)
  const X = n => x1 - n;                // distancia desde el norte -> x
  const PIL = [4.75, 9.25, 14.0, 18.75];        // pilastras (desde el norte), las muescas del CAD en los dos lados largos
  const TR = [0, ...PIL, L];                     // 5 tramos
  const cen = i => (TR[i] + TR[i + 1]) / 2;      // centro del tramo i (0 = el del porche)
  const SILL = 2.3, WH = 1.2, WW = 2.55;          // ventanas altas: alféizar a 2,3 m (foto: ~2,25), 2,55 × 1,2 m
  const op = { frame: 'marco', grid: [6, 2], sash: false, reveal: 'stucco', sill: false, blinds: false };
  // alféizar de ladrillo más ancho que la ventana y fajita de ladrillo arriba (foto)
  const marco = (w, u) => {
    lbox('brick', w, u - WW / 2 - 0.22, u + WW / 2 + 0.22, SILL - 0.16, SILL, 0, 0.06);
    lbox('brick', w, u - WW / 2 - 0.18, u + WW / 2 + 0.18, SILL + WH + 0.14, SILL + WH + 0.21, 0, 0.03);
  };
  const vFr = [1, 2, 3].map(i => F(cen(i)));      // frente: ventanas en los tramos 2 a 4 (el 1 es el porche, el 5 tiene puerta)
  const vBk = [0, 1, 2, 3, 4].map(i => cen(i));   // atrás (sin foto): una por tramo, como marcan las muescas del CAD
  for (const u of vFr) win(fr, u, SILL, WW, WH, { ...op, glass: K.rnd() < .4 ? 'glass' : 'glassOff' });
  // atrás (foto de Diego del 23/12, rincón con el vestuario): ventanales negros altos de paños chicos, casi hasta el alero
  const wBk = i => i === 4 ? 2.05 : 2.75, SB = 1.0, HB = 2.65;
  vBk.forEach((u, i) => win(bk, u, SB, wBk(i), HB, { ...op, grid: [6, 6], glass: K.rnd() < .4 ? 'glass' : 'glassOff' }));
  win(no, W / 2, SILL, WW, WH, { ...op });        // hastial norte (sin foto de frente; se asume una ventana como las demás)
  // tramo sur del frente: puerta de servicio (teatro-b25), madera oscura, con escalón
  const uPs = F(cen(4));
  puerta(fr, uPs, 1.05, 2.3, 0, { key: 'marco', reveal: 'stucco', depth: 0.25, vidrio: false });
  // puerta principal dentro del porche (tramo norte; CAD: centro a 2,75 m del norte, b26: ~3,1 m)
  const nP = 3.1, pc = X(nP);   // b26: el porche toca la pilastra y deja ~1,5 m de muro hasta el contrafuerte
  puerta(fr, F(nP), 1.7, 2.3, 0, { key: 'wood', reveal: 'brick', depth: 0.3 });

  cuerpo('stucco', x0, x1, 0, EAVE, z0, z1);
  for (const u of vFr) marco(fr, u);
  vBk.forEach((u, i) => { const a = u - wBk(i) / 2, b = u + wBk(i) / 2;
    lbox('brick', bk, a - 0.15, b + 0.15, SB - 0.14, SB, 0, 0.08); lbox('brick', bk, a - 0.12, b + 0.12, SB + HB + 0.12, SB + HB + 0.18, 0, 0.04);
    lbox('marco', bk, a, b, SB + HB / 2 - 0.09, SB + HB / 2 + 0.09, -0.2, -0.1); for (const q of [1, 2]) lbox('marco', bk, a + (b - a) * q / 3 - 0.06, a + (b - a) * q / 3 + 0.06, SB, SB + HB, -0.2, -0.1); });
  marco(no, W / 2);
  // zócalo de ladrillo: en el frente solo donde se ve en la foto (tramo 2 y el tramo del porche); atrás y norte corrido (sin foto)
  lbox('brick', fr, F(TR[2]), F(TR[1]), 0, 0.65, 0, 0.05);
  lbox('brick', fr, F(TR[1]), L, 0, 0.65, 0, 0.05);
  for (const w of [bk, no]) lbox('brick', w, -0.05, w.L + 0.05, 0, 0.65, 0, 0.05);
  // pilastras de ladrillo rectas (~0,9 m en la foto), terminan bajo el alero; en los dos lados largos
  for (const n of PIL) {
    lbox('brick', fr, F(n) - 0.45, F(n) + 0.45, 0, EAVE - 0.35, 0, 0.38);
    lbox('brick', bk, n - 0.45, n + 0.45, 0, EAVE - 0.35, 0, 0.38); lbox('brick', bk, n - 0.48, n + 0.48, 0, 2.75, 0, 0.72); lbox('brick', bk, n - 0.45, n + 0.45, 2.75, 2.95, 0, 0.55);   // escalonadas (foto)
  }
  // contrafuertes escalonados en las dos esquinas norte (CAD; el de la esquina noreste en b26 y teatro-b23):
  // salen hacia el frente/atrás, más anchos abajo y con el borde inclinado
  const contrafuerte = (w, a, b) => {
    const P = (u, y, d) => lp(w, u, y, d);
    lbox('brick', w, a - 0.06, b + 0.04, 0, 0.55, 0, 1.45);
    const y0 = 0.55, y1 = 3.7, d0 = 1.3, d1 = 0.35;
    K.face('brick', [P(a, y0, d0), P(b, y0, d0), P(b, y1, d1), P(a, y1, d1)]);
    K.face('brick', [P(a, y0, 0), P(a, y0, d0), P(a, y1, d1), P(a, y1, 0)]);
    K.face('brick', [P(b, y0, d0), P(b, y0, 0), P(b, y1, 0), P(b, y1, d1)]);
    lbox('brick', w, a, b, y1, y1 + 0.12, 0, d1 + 0.05);
    lbox('brick', w, a, b, y1 + 0.12, EAVE - 0.35, 0, 0.3);
  };
  contrafuerte(fr, L - 0.85, L + 0.03);
  contrafuerte(bk, -0.03, 0.85);
  // techo a dos aguas (cumbrera norte-sur); el extremo norte es hastial (foto); el sur se apoya en el vestuario vecino
  gable(x0, x1, z0, z1, EAVE, RISE, { eje: 'x', wall: 'stucco', ov: OV, ovGable: 0.35 });

  // buhardillas de marco verde en la mitad del faldón del frente (b26: sobre el tramo 2 y sobre la pilastra 3/4)
  const yR = z => EAVE + (z >= 0 ? z1 - z : z - z0) * pend;   // altura del techo en z
  const buhardilla = (xc, ancho) => {
    const zf = z1 - 1.9, yb = yR(zf) - 0.15, alto = 1.3, fondo = 2.6;
    box('shutter', xc - ancho / 2 - 0.25, xc + ancho / 2 + 0.25, yb + alto, yb + alto + 0.1, zf - fondo, zf + 0.35);
    box('shutter', xc - ancho / 2 - 0.25, xc + ancho / 2 + 0.25, yb + alto - 0.1, yb + alto, zf + 0.3, zf + 0.35);
    for (const s of [-1, 1]) face3(xc + s * (ancho / 2), zf, yb, alto, fondo);
    box('shutter', xc - ancho / 2, xc + ancho / 2, yb - 0.05, yb + alto, zf - 0.05, zf + 0.06);
    // ventana apaisada de 3 hojas, cada una en dos filas con travesaños blancos
    const n = 3, pw = (ancho - 0.3) / n, g0 = yb + 0.18, g1 = yb + alto - 0.14;
    for (let i = 0; i < n; i++) {
      const a = xc - ancho / 2 + 0.15 + i * pw, b = a + pw;
      box(K.rnd() < .5 ? 'glass' : 'glassOff', a + 0.05, b - 0.05, g0, g1, zf + 0.04, zf + 0.07);
      for (const [p, q] of [[a + 0.05, a + 0.1], [b - 0.1, b - 0.05], [(a + b) / 2 - 0.02, (a + b) / 2 + 0.02]]) box('white', p, q, g0, g1, zf + 0.07, zf + 0.09);
      for (const y of [g0, g1 - 0.05, g0 + (g1 - g0) * 0.55]) box('white', a + 0.05, b - 0.05, y, y + 0.05, zf + 0.07, zf + 0.09);
    }
  };
  function face3(x, zf, yb, alto, fondo) {
    K.face('shutter', [V(x, yb, zf), V(x, yb + alto, zf), V(x, yb + alto, zf - fondo)]);
    K.face('shutter', [V(x, yb + alto, zf - fondo), V(x, yb + alto, zf), V(x, yb, zf)]);
  }
  // buhardillas de atrás (satélite: dos; foto: la del sur, oscura, de dos hojas)
  for (const n of [8.2, 16.2]) { const xc = X(n), zf = z0 + 1.7, yb = yR(zf) - 0.1, an = 2.7, al = 1.25;
    box('marco', xc - an / 2, xc + an / 2, yb - 0.05, yb + al, zf, zf + 2.2); box('marco', xc - an / 2 - 0.25, xc + an / 2 + 0.25, yb + al, yb + al + 0.1, zf - 0.35, zf + 2.4);
    for (const s of [-1, 1]) { const a = xc + s * 0.62; box('marco', a - 0.56, a + 0.56, yb + 0.15, yb + al - 0.12, zf - 0.04, zf); box(s > 0 ? 'glass' : 'glassOff', a - 0.5, a + 0.5, yb + 0.21, yb + al - 0.18, zf - 0.06, zf - 0.04); for (const q of [-0.17, 0.17]) box('marco', a + q - 0.02, a + q + 0.02, yb + 0.2, yb + al - 0.18, zf - 0.08, zf - 0.05); box('marco', a - 0.5, a + 0.5, yb + 0.62, yb + 0.66, zf - 0.08, zf - 0.05); } }
  // hastial sur de ladrillo que asoma sobre las tejas (foto)
  for (const s of [-1, 1]) { const len = Math.hypot(W / 2 + 0.3, RISE * (W / 2 + 0.3) / (W / 2)), b = add(new THREE.BoxGeometry(0.42, 0.5, len), M.brick, x0 + 0.05, EAVE + RISE / 2 + 0.12, s * (W / 4)); b.rotation.x = s * Math.atan(pend); }
  buhardilla(X(7.2), 2.9); buhardilla(X(15.3), 3.2);
  // claraboyas bajas en el faldón del frente: bajo la buhardilla del medio y sobre el porche (b26); atrás no hay fuente
  for (const n of [7.3, 3.8]) {
    const x = X(n), z = z1 - 1.45, y = yR(z) + 0.05, r = Math.atan(pend);
    add(new THREE.BoxGeometry(0.8, 0.1, 0.7), M.marco, x, y, z).rotation.x = r;
    add(new THREE.BoxGeometry(0.62, 0.12, 0.52), M.claraboya, x, y + 0.02, z).rotation.x = r;
  }
  // tiras de plomo que bajan de las buhardillas al alero (las líneas oscuras de b26 y teatro-b25)
  const tira = (nA, zA, nB) => {
    const a = V(X(nA), yR(zA) + 0.06, zA), b = V(X(nB), EAVE + 0.06, z1);
    tubo(a, b, 0.07, M.plomo, 4);
  };
  tira(13.1, z1 - 1.9, 14.6);
  tira(5.75, z1 - 1.9, 5.85);

  // cobertizo bajo de ladrillo con dos portones de chapa, pegado al muro en el tramo 3 junto a la pilastra (b26, teatro-b25)
  {
    const a = F(13.9), b = F(11.3), h = 1.75, d = 1.0;
    for (const u of [a, (a + b) / 2, b]) lbox('brick', fr, u - 0.14, u + 0.14, 0, h, 0, d);
    lbox('brick', fr, a - 0.14, b + 0.14, h - 0.12, h, 0, d);
    for (const [p, q] of [[a + 0.14, (a + b) / 2 - 0.14], [(a + b) / 2 + 0.14, b - 0.14]]) lbox('porton', fr, p, q, 0.05, h - 0.12, d - 0.12, d - 0.06);
    lbox('flat', fr, a - 0.25, b + 0.25, h, h + 0.08, 0, d + 0.12);
  }
  // escalón de la puerta del tramo sur
  lbox('flat', fr, uPs - 0.8, uPs + 0.8, 0, 0.15, 0, 0.6);

  // porche-vestíbulo de ladrillo (CAD 3,5 × 3,0 m): muros laterales de ladrillo, techo oscuro y hastial de madera con adorno en Y;
  // puertas de madera de dos hojas en el frente del porche, abiertas hacia adentro (b26)
  const PW = 1.6, PD = 2.8, PH = 2.25, pz = z1, PR = 1.85;
  for (const s of [-1, 1]) {
    box('brick', pc + s * PW - 0.42, pc + s * PW + 0.42, 0, PH, pz, pz + PD);
    box('brick', pc + s * PW - 0.5, pc + s * PW + 0.5, 0, 0.55, pz, pz + PD + 0.1);   // base escalonada
  }
  box('interior', pc - PW + 0.42, pc + PW - 0.42, 0, 0.02, pz, pz + PD);
  box('marco', pc - PW - 0.45, pc + PW + 0.45, PH, PH + 0.22, pz, pz + PD);
  // hojas abiertas contra los muros laterales
  for (const s of [-1, 1]) box('wood', pc + s * (PW - 0.42) - (s > 0 ? 0.06 : 0), pc + s * (PW - 0.42) + (s < 0 ? 0.06 : 0), 0.05, 2.15, pz + PD - 1.0, pz + PD - 0.12);
  gable(pc - PW - 0.5, pc + PW + 0.5, pz - 0.3, pz + PD, PH + 0.22, PR, { eje: 'z', wall: 'frame', key: 'pizarra', ov: 0.35, ovGable: 0.3, sinFondo: true, canaleta: false });
  { const xc = pc, half = PW + 0.5, y0 = PH + 0.22, z = pz + PD, rise = PR;
    for (const s of [-1, 1]) { const len = Math.hypot(half + 0.35, rise + 0.25), b = add(new THREE.BoxGeometry(len, 0.28, 0.08), M.pizarra, xc + s * (half + 0.35) / 2, y0 + rise / 2 + 0.05, z + 0.34); b.rotation.z = -s * Math.atan2(rise + 0.25, half + 0.35); }
    for (const s of [-1, 1]) box('marco', xc + s * (half + 0.2) - 0.08, xc + s * (half + 0.2) + 0.08, y0 - 0.45, y0 + 0.1, z + 0.2, z + 0.36);
    box('marco', xc - 0.07, xc + 0.07, y0, y0 + 0.55, z + 0.02, z + 0.08);
    for (const s of [-1, 1]) { const b = add(new THREE.BoxGeometry(0.95, 0.13, 0.06), M.marco, xc + s * 0.3, y0 + 0.85, z + 0.05); b.rotation.z = s * 0.85; }
    // farol sobre el arco y cartel azul a la derecha de la puerta (b26)
    box('white', xc - 0.2, xc + 0.2, y0 + 0.95, y0 + 1.2, z + 0.05, z + 0.25);
    box('marco', xc + PW + 0.42, xc + PW + 0.45, 1.35, 1.8, z - 1.2, z - 0.5);
  }
  // caños de lluvia (b26: junto a la pilastra del tramo 3 y a la derecha del porche)
  for (const n of [10.0, 0.95]) tubo(V(X(n), 0.1, z1 + 0.12), V(X(n), EAVE - 0.1, z1 + 0.12), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: plaza de baldosas al frente (este), cantero con lavandas contra el muro, árboles altos atrás ----
  K.plano(scene, K.TX.grass, 1200, 1200, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.concrete, 44, 12, (x0 + x1) / 2, z1 + 7.5, 0.02, 'losa');
  // cantero de 1,5 m (CAD, desde el tramo 2 al 5) con borde de ladrillo
  { const a = X(18.6), b = X(4.65); K.plano(scene, K.TX.grass, b - a, 1.5, (a + b) / 2, z1 + 0.75, 0.025, 'cantero'); box('brick', a, b, 0, 0.12, z1 + 1.45, z1 + 1.55); }
  for (const [n, r] of [[17.2, .6], [12.4, .7], [9.0, .5], [6.6, .55], [5.2, .5], [20.5, .55]]) K.arbusto(scene, X(n), z1 + 0.85, r);
  for (const [x, z, h, r] of [[-17, -17, 15, 7], [24, -16, 14, 7], [5, -34, 17, 9]]) K.arbol(scene, x, z, h, r);   // árboles altos detrás del techo (b26)
  K.arbol(scene, x1 + 7, z1 + 2, 13, 5);   // árbol a la derecha del frente (b26)

  return {
    titulo: 'Biblioteca', edificio,
    sub: 'Armada por código desde la implantación CAD (23,5 × 10 m, 5 tramos) y las fotos b26, teatro-b25 y teatro-b23. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [X(6.9), 3.4, 25], t: [X(6.9), 4.0, 0], fov: 38, foto: 'biblioteca-b26' },
      sur: { nombre: 'Tramo sur', p: [X(4), 1.7, 26], t: [X(19), 3.6, z1], fov: 30, foto: 'teatro-b25' },
      esquina: { nombre: 'Esquina noreste', p: [x1 + 12, 1.6, z1 + 14], t: [x1, 2.6, z1], fov: 40 },   // teatro-b23 solo muestra este contrafuerte en su borde
      porche: { nombre: 'El porche', p: [X(3.1) + 6, 1.7, z1 + 9], t: [X(3.1), 2.2, z1 + 1], fov: 55 },
      norte: { nombre: 'Costado norte', p: [x1 + 20, 6, -8], t: [x1, 3.5, 0], fov: 40 },
      sur_lado: { nombre: 'Costado sur', p: [x0 - 22, 5, -2], t: [x0, 3.5, 0], fov: 40 },
      dron: { nombre: 'Dron', p: [x1 + 12, 24, 30], t: [(x0 + x1) / 2, 2, 0], fov: 40 },
      techo: { nombre: 'Techo', p: [(x0 + x1) / 2, 40, 6], t: [(x0 + x1) / 2, 0, 0], fov: 45 },
      atras: { nombre: 'Atrás', p: [(x0 + x1) / 2, 6, -22], t: [(x0 + x1) / 2, 3, 0], fov: 40 },
    },
  };
}
