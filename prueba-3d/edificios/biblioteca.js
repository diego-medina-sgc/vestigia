// Biblioteca (1920, Peace Memorial Gymnasium; desde 1979 Jackson Library, museo arriba desde 2015).
// Fuentes: contorno del mapa (rectángulo de 36,7 × 9,8 m, alero ~3,3 m, techo de 4,2 m) y la foto biblioteca-b26.
// No se usa el DWG "jackson": es la planta de oficinas de administración.
// Foto: muros blancos de revoque rústico hasta el piso (zócalo de ladrillo solo en un tramo), pilastras rectas de ladrillo
// cada ~4,4 m, ventanas altas apaisadas de 3 × 2 paños con marco oscuro y alféizar de ladrillo, techo de tejas francesas
// a dos aguas (el remate de la punta derecha es un hastial, no un faldón) con dos buhardillas verdes y dos claraboyas,
// porche bajo de ladrillo con techo oscuro y hastial de madera con adorno en Y, cobertizo de ladrillo con dos portones
// y contrafuerte escalonado en la esquina derecha.
// Medidas de la foto tomadas con la puerta del porche (~2,2 m de alto) como escala: ~64 px por metro sobre el muro.
// Ejes: x a lo largo, z hacia el frente (la fachada de la foto).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, lp } = K;
  K.tono('stucco', { revoque: '#F1EEE6', blender: {} });
  K.M.stucco.userData = { c1: '#E6E2D8', c2: '#F3F0E9' };
  K.tono('brick', { ladrillo: ['#9A5641', '#8C4C39', '#A8624B', '#7F4433', '#B06C53', '#94503D'], mortero: '#C2B6A2', blender: { c1: '#8F4F3B', c2: '#A5614A', v0: '#75402F', v1: '#B56F55', mortero: '#BFB3A0' } });
  K.tono('roof', { tejas: ['#C0623F', '#B25638', '#CC6D47', '#A84F33', '#C66948', '#B85C3C'], fondo: '#4e2417', blender: { c1: '#B4573A', c2: '#C86A45', v0: '#97452D', v1: '#D0774F', liquen: '#a09078' } });
  // techo del porche: oscuro, tipo pizarra (no es teja); vidrio celeste de las claraboyas; portones de chapa del cobertizo
  K.M.pizarra = new THREE.MeshStandardMaterial({ color: 0x2E2D2C, roughness: .8, name: 'pizarra', side: THREE.DoubleSide });
  K.M.claraboya = new THREE.MeshStandardMaterial({ color: 0x9DB7C9, roughness: .1, metalness: .5, name: 'claraboya', side: THREE.DoubleSide });
  K.M.porton = new THREE.MeshStandardMaterial({ color: 0x33363A, roughness: .5, metalness: .3, name: 'dark', side: THREE.DoubleSide });

  const L = 36.7, W = 9.8, x0 = -L / 2, x1 = L / 2, z0 = -W / 2, z1 = W / 2;
  const EAVE = 4.3, RISE = 4.6, OV = 0.55, pend = RISE / (W / 2);
  const fr = wall(x0, z1, x1, z1, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1);
  const es = wall(x1, z1, x1, z0, 1, 0), oe = wall(x0, z0, x0, z1, -1, 0);
  const pil = [0.5, 4.9, 9.3, 13.7, 18.1, 22.5, 26.9, 31.3];   // pilastras (u sobre la fachada), cada ~4,4 m como en la foto
  const UC = 36.3;                                              // contrafuerte de la esquina derecha (centro)
  const SILL = 2.35, WH = 1.2, WW = 2.3;                         // ventanas altas: alféizar a 2,35 m, 2,3 × 1,2 m
  const op = { frame: 'frame', grid: [3, 2], sash: false, reveal: 'stucco', sill: false, blinds: false };
  // alféizar de ladrillo más ancho que la ventana y fajita de ladrillo arriba
  const marco = (w, u) => {
    lbox('brick', w, u - WW / 2 - 0.22, u + WW / 2 + 0.22, SILL - 0.16, SILL, 0, 0.06);
    lbox('brick', w, u - WW / 2 - 0.18, u + WW / 2 + 0.18, SILL + WH + 0.14, SILL + WH + 0.21, 0, 0.03);
  };
  // una ventana centrada en cada tramo entre pilastras; el último tramo del frente es el del porche (sin ventana)
  const tramos = [];
  for (let i = 0; i < pil.length - 1; i++) tramos.push((pil[i] + pil[i + 1]) / 2);
  for (const c of tramos) {
    win(fr, c, SILL, WW, WH, { ...op, glass: K.rnd() < .4 ? 'glass' : 'glassOff' });
    win(bk, L - c, SILL, WW, WH, { ...op });
  }
  win(bk, L - (pil[pil.length - 1] + UC) / 2, SILL, WW, WH, { ...op });
  for (const w of [es, oe]) win(w, W / 2, SILL, WW, WH, { ...op });
  const pc = x0 + 33.1;                                          // eje del porche
  puerta(fr, 33.1, 1.9, 2.25, 0, { key: 'wood', reveal: 'brick', depth: 0.3 });

  cuerpo('stucco', x0, x1, 0, EAVE, z0, z1);
  for (const c of tramos) { marco(fr, c); marco(bk, L - c); }
  marco(bk, L - (pil[pil.length - 1] + UC) / 2);
  for (const w of [es, oe]) marco(w, W / 2);
  // zócalo de ladrillo: en el frente solo en el tramo donde se ve en la foto; atrás y costados (sin foto) corrido
  lbox('brick', fr, 26.9, 31.3, 0, 0.75, 0, 0.05);
  for (const w of [bk, es, oe]) lbox('brick', w, -0.05, w.L + 0.05, 0, 0.75, 0, 0.05);
  // pilastras de ladrillo rectas, altas y angostas
  for (const u of pil) lbox('brick', fr, u - 0.42, u + 0.42, 0, EAVE - 0.45, 0, 0.38);   // terminan bajo el alero
  for (const u of [...pil, UC]) lbox('brick', bk, L - u - 0.42, L - u + 0.42, 0, EAVE - 0.45, 0, 0.38);
  // contrafuerte escalonado en la esquina derecha: sale hacia el frente, más ancho abajo y con el borde inclinado
  {
    const a = UC - 0.42, b = L + 0.03, P = (u, y, d) => lp(fr, u, y, d);
    lbox('brick', fr, a - 0.06, b + 0.04, 0, 0.55, 0, 1.45);
    const y0 = 0.55, y1 = 3.7, d0 = 1.3, d1 = 0.35;
    K.face('brick', [P(a, y0, d0), P(b, y0, d0), P(b, y1, d1), P(a, y1, d1)]);   // cara inclinada
    K.face('brick', [P(a, y0, 0), P(a, y0, d0), P(a, y1, d1), P(a, y1, 0)]);     // costado izquierdo
    K.face('brick', [P(b, y0, d0), P(b, y0, 0), P(b, y1, 0), P(b, y1, d1)]);     // costado derecho
    lbox('brick', fr, a, b, y1, y1 + 0.12, 0, d1 + 0.05);
    lbox('brick', fr, a, b, y1 + 0.12, EAVE - 0.4, 0, 0.3);
  }
  // techo a dos aguas (cumbrera a lo largo de x); en la foto la punta derecha termina en hastial, no en faldón
  gable(x0, x1, z0, z1, EAVE, RISE, { eje: 'x', wall: 'stucco', ov: OV, ovGable: 0.35 });

  // buhardillas de marco verde en la mitad alta del faldón del frente (posición medida en la foto)
  const yR = z => EAVE + (z >= 0 ? z1 - z : z - z0) * pend;   // altura del techo en z (faldón de adelante o de atrás)
  const buhardilla = (xc, ancho) => {
    const zf = z1 - 1.9, yb = yR(zf) - 0.15, alto = 1.25, fondo = 2.6;
    // techito plano con alero y frentín verde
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
  // laterales de la buhardilla: triángulos verdes
  function face3(x, zf, yb, alto, fondo) {
    K.face('shutter', [V(x, yb, zf), V(x, yb + alto, zf), V(x, yb + alto, zf - fondo)]);
    K.face('shutter', [V(x, yb + alto, zf - fondo), V(x, yb + alto, zf), V(x, yb, zf)]);
  }
  buhardilla(3.6, 2.9); buhardilla(11.2, 2.7);
  // claraboyas: marco claro y vidrio celeste; dos al frente (bajo la buhardilla derecha y sobre el porche) y una atrás
  for (const [x, z] of [[11.2, 3.9], [14.5, 3.9], [14.5, -2.2]]) {
    const y = yR(z) + 0.05, s = z > 0 ? 1 : -1, r = s * Math.atan(pend);
    add(new THREE.BoxGeometry(0.8, 0.1, 0.7), M.white, x, y, z).rotation.x = r;
    add(new THREE.BoxGeometry(0.62, 0.12, 0.52), M.claraboya, x, y + 0.02, z).rotation.x = r;
  }

  // cobertizo bajo de ladrillo con dos portones de chapa, pegado al muro (tramo izquierdo de la foto)
  {
    const a = 23.0, b = 25.4, h = 1.9, d = 1.0;
    for (const u of [a, (a + b) / 2, b]) lbox('brick', fr, u - 0.14, u + 0.14, 0, h, 0, d);
    lbox('brick', fr, a - 0.14, b + 0.14, h - 0.12, h, 0, d);
    for (const [p, q] of [[a + 0.14, (a + b) / 2 - 0.14], [(a + b) / 2 + 0.14, b - 0.14]]) lbox('porton', fr, p, q, 0.05, h - 0.12, d - 0.12, d - 0.06);
    lbox('flat', fr, a - 0.25, b + 0.25, h, h + 0.08, 0, d + 0.12);   // techito plano
  }

  // porche bajo de ladrillo con techo oscuro y hastial de madera con adorno en Y
  const PW = 1.65, PD = 2.0, PH = 2.2, pz = z1, PR = 1.85;
  for (const s of [-1, 1]) {
    box('brick', pc + s * PW - 0.4, pc + s * PW + 0.4, 0, PH, pz, pz + PD);
    box('brick', pc + s * PW - 0.48, pc + s * PW + 0.48, 0, 0.55, pz, pz + PD + 0.1);   // base escalonada
  }
  box('frame', pc - PW - 0.45, pc + PW + 0.45, PH, PH + 0.22, pz, pz + PD);
  gable(pc - PW - 0.5, pc + PW + 0.5, pz - 0.3, pz + PD, PH + 0.22, PR, { eje: 'z', wall: 'frame', key: 'pizarra', ov: 0.35, ovGable: 0.3, sinFondo: true, canaleta: false });
  { const xc = pc, half = PW + 0.5, y0 = PH + 0.22, z = pz + PD, rise = PR;
    // tablas de alero oscuras
    for (const s of [-1, 1]) { const len = Math.hypot(half + 0.35, rise + 0.25), b = add(new THREE.BoxGeometry(len, 0.28, 0.08), M.pizarra, xc + s * (half + 0.35) / 2, y0 + rise / 2 + 0.05, z + 0.34); b.rotation.z = -s * Math.atan2(rise + 0.25, half + 0.35); }
    // tornapuntas colgando al pie de las tablas
    for (const s of [-1, 1]) box('frame', xc + s * (half + 0.2) - 0.08, xc + s * (half + 0.2) + 0.08, y0 - 0.45, y0 + 0.1, z + 0.2, z + 0.36);
    // adorno en Y: pie corto y dos brazos que abren hacia arriba
    box('wood', xc - 0.07, xc + 0.07, y0, y0 + 0.55, z + 0.02, z + 0.08);
    for (const s of [-1, 1]) { const b = add(new THREE.BoxGeometry(0.95, 0.13, 0.06), M.wood, xc + s * 0.3, y0 + 0.85, z + 0.05); b.rotation.z = s * 0.85; }
  }
  // caños de lluvia (donde están en la foto: junto a una pilastra y a la derecha del porche)
  for (const u of [26.3, 35.55]) tubo(V(x0 + u, 0.1, z1 + 0.12), V(x0 + u, EAVE - 0.1, z1 + 0.12), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: explanada de baldosas al frente, pasto, árboles altos atrás ----
  K.plano(scene, K.TX.grass, 1200, 1200, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.concrete, 44, 10, 0, z1 + 6.5, 0.02, 'losa');
  K.plano(scene, K.TX.concrete, 1.4, 6, 18.5, z1 + 3, 0.03, 'losa');
  for (const [x, z, r] of [[-14, z1 + 0.9, .6], [-7, z1 + 0.9, .5], [1.8, z1 + 0.9, .6], [7.6, z1 + 1.4, .8], [11.0, z1 + 0.8, .6]]) K.arbusto(scene, x, z, r);
  for (const [x, z, h, r] of [[-22, -14, 15, 8], [-6, -17, 17, 9], [10, -16, 16, 9], [25, -12, 14, 7], [-28, 6, 12, 6], [30, 9, 12, 6]]) K.arbol(scene, x, z, h, r);

  return {
    titulo: 'Biblioteca', edificio,
    sub: 'Armada por código desde el contorno del mapa y la foto (1920, Peace Memorial Gymnasium). Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [11.1, 4.2, 24.5], t: [11.1, 4.2, 0], fov: 36, foto: 'biblioteca-b26' },
      porche: { nombre: 'El porche', p: [24, 1.7, 13], t: [12, 3, 3], fov: 55 },
      dron: { nombre: 'Dron', p: [24, 26, 34], t: [0, 2, 0], fov: 40 },
      atras: { nombre: 'Atrás', p: [-20, 8, -32], t: [0, 3, 0], fov: 40 },
    },
  };
}
