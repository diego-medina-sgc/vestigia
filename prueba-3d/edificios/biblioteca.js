// Biblioteca (1920, Peace Memorial Gymnasium; desde 1979 Jackson Library, museo arriba desde 2015).
// Fuentes: contorno del mapa (rectángulo de 36,7 × 9,8 m, alero ~3,3 m, techo de 4,2 m) y la foto biblioteca-b26.
// No se usa el DWG "jackson": es la planta de oficinas de administración.
// Foto: muros blancos de revoque rústico, zócalo y pilastras escalonadas de ladrillo, ventanas apaisadas de marco oscuro,
// gran techo de tejas francesas a cuatro aguas con dos buhardillas de marco verde y claraboyas, porche de ladrillo con hastial de madera.
// Ejes: x a lo largo, z hacia el frente (la fachada de la foto).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, hip, gable, win, puerta, add, spaced, tubo } = K;
  K.tono('stucco', { revoque: '#F1EEE6', blender: {} });
  K.M.stucco.userData = { c1: '#E6E2D8', c2: '#F3F0E9' };
  K.tono('brick', { ladrillo: ['#9A5641', '#8C4C39', '#A8624B', '#7F4433', '#B06C53', '#94503D'], mortero: '#C2B6A2', blender: { c1: '#8F4F3B', c2: '#A5614A', v0: '#75402F', v1: '#B56F55', mortero: '#BFB3A0' } });
  K.tono('roof', { tejas: ['#C0623F', '#B25638', '#CC6D47', '#A84F33', '#C66948', '#B85C3C'], fondo: '#4e2417', blender: { c1: '#B4573A', c2: '#C86A45', v0: '#97452D', v1: '#D0774F', liquen: '#a09078' } });

  const L = 36.7, W = 9.8, x0 = -L / 2, x1 = L / 2, z0 = -W / 2, z1 = W / 2;
  const EAVE = 4.3, RISE = 4.6, OV = 0.55, pend = RISE / (W / 2 + OV);
  const fr = wall(x0, z1, x1, z1, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1);
  const pil = [0.3, 7.6, 14.9, 22.2, 29.5, 36.4];               // pilastras (u sobre la fachada)
  const op = { frame: 'dark', grid: [4, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick' };
  // ventanas apaisadas entre pilastras; en el tramo del porche, una ventana más chica y la puerta
  for (let i = 0; i < pil.length - 1; i++) {
    const a = pil[i], b = pil[i + 1], c = (a + b) / 2;
    if (i === 4) continue;
    win(fr, c, 1.6, 3.0, 1.6, { ...op, glass: K.rnd() < .4 ? 'glass' : 'glassOff' });
    win(bk, L - c, 1.6, 3.0, 1.6, { ...op });
  }
  puerta(fr, 33.0, 1.3, 2.5, 0, { key: 'wood', reveal: 'brick', depth: 0.3 });
  win(fr, 30.9, 1.6, 1.0, 1.6, { ...op });
  for (const w of [wall(x1, z1, x1, z0, 1, 0), wall(x0, z0, x0, z1, -1, 0)]) win(w, W / 2, 1.6, 2.4, 1.6, { ...op });

  cuerpo('stucco', x0, x1, 0, EAVE, z0, z1);
  K.band('brick', x0, x1, z0, z1, 0, 0.75, 0.05);
  // pilastras escalonadas de ladrillo (más anchas abajo)
  for (const w of [fr, bk]) for (const u of pil) {
    lbox('brick', w, u - 0.42, u + 0.42, 0, 2.3, 0, 0.42);
    lbox('brick', w, u - 0.34, u + 0.34, 2.3, EAVE, 0, 0.26);
    lbox('brick', w, u - 0.42, u + 0.42, 2.25, 2.37, 0.26, 0.42);
  }
  hip(x0, x1, z0, z1, EAVE, RISE, OV);

  // buhardillas de marco verde en el faldón del frente
  const yR = z => EAVE + (z >= 0 ? z1 + OV - z : z - z0 + OV) * pend;   // altura del techo en z (faldón de adelante o de atrás)
  const buhardilla = (xc, ancho, n) => {
    const zf = z1 - 0.6, yb = yR(zf) - 0.15, alto = 1.35, fondo = 2.6;
    box('roof', xc - ancho / 2 - 0.15, xc + ancho / 2 + 0.15, yb + alto, yb + alto + 0.12, zf - fondo, zf + 0.35);   // techito
    for (const s of [-1, 1]) face3(xc + s * (ancho / 2), zf, yb, alto, fondo);
    box('shutter', xc - ancho / 2, xc + ancho / 2, yb - 0.05, yb + alto, zf - 0.05, zf + 0.06);
    const pw = (ancho - 0.24) / n;
    for (let i = 0; i < n; i++) {
      const a = xc - ancho / 2 + 0.12 + i * pw;
      box(K.rnd() < .5 ? 'glass' : 'glassOff', a + 0.06, a + pw - 0.06, yb + 0.15, yb + alto - 0.15, zf + 0.04, zf + 0.08);
      box('white', a + pw / 2 - 0.02, a + pw / 2 + 0.02, yb + 0.15, yb + alto - 0.15, zf + 0.08, zf + 0.1);
    }
  };
  // laterales de la buhardilla: triángulos de revoque verde
  function face3(x, zf, yb, alto, fondo) {
    K.face('shutter', [V(x, yb, zf), V(x, yb + alto, zf), V(x, yb + alto, zf - fondo)]);
    K.face('shutter', [V(x, yb + alto, zf - fondo), V(x, yb + alto, zf), V(x, yb, zf)]);
  }
  buhardilla(-9.5, 2.6, 4); buhardilla(4.5, 2.6, 4);
  // claraboyas
  for (const [x, z] of [[11.0, 2.2], [-2.5, 2.2], [14.5, -2.2]]) {
    const y = yR(z) + 0.05, s = z > 0 ? 1 : -1, b = add(new THREE.BoxGeometry(0.9, 0.12, 0.7), M.glassOff, x, y, z); b.rotation.x = s * Math.atan(pend);
  }

  // porche de ladrillo con hastial de madera
  const pc = x0 + 33.0, PW = 1.6, PD = 2.6, PH = 2.9, pz = z1;
  for (const s of [-1, 1]) {
    box('brick', pc + s * PW - 0.35, pc + s * PW + 0.35, 0, PH, pz, pz + PD);
    box('brick', pc + s * PW - 0.42, pc + s * PW + 0.42, 0, 0.5, pz, pz + PD + 0.08);
  }
  box('frame', pc - PW - 0.4, pc + PW + 0.4, PH, PH + 0.22, pz, pz + PD);
  gable(pc - PW - 0.45, pc + PW + 0.45, pz - 0.3, pz + PD, PH + 0.22, 2.0, { eje: 'z', wall: 'white', ov: 0.35, ovGable: 0.3, sinFondo: true, canaleta: false });
  { const xc = pc, half = PW + 0.45, y0 = PH + 0.22, z = pz + PD, rise = 2.0;
    for (const s of [-1, 1]) { const len = Math.hypot(half + 0.35, rise + 0.25), b = add(new THREE.BoxGeometry(len, 0.26, 0.07), M.frame, xc + s * (half + 0.35) / 2, y0 + rise / 2 + 0.05, z + 0.34); b.rotation.z = -s * Math.atan2(rise + 0.25, half + 0.35); }
    box('frame', xc - 0.07, xc + 0.07, y0, y0 + rise - 0.15, z, z + 0.06);
    for (const s of [-1, 1]) { const b = add(new THREE.BoxGeometry(1.3, 0.12, 0.06), M.frame, xc + s * 0.55, y0 + 0.75, z + 0.03); b.rotation.z = s * 0.75; }
  }
  // caños de lluvia
  for (const u of [0.9, 21.6]) tubo(V(x0 + u, 0.1, z1 + 0.12), V(x0 + u, EAVE - 0.1, z1 + 0.12), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: explanada de baldosas al frente, pasto, árboles altos atrás ----
  K.plano(scene, K.TX.grass, 1200, 1200, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.concrete, 44, 10, 0, z1 + 6.5, 0.02, 'losa');
  K.plano(scene, K.TX.concrete, 1.4, 6, 18.5, z1 + 3, 0.03, 'losa');
  for (const [x, z, r] of [[-14, z1 + 0.9, .6], [-7, z1 + 0.9, .5], [2, z1 + 0.9, .7], [9.5, z1 + 0.8, .6], [16.8, z1 + 1, .5]]) K.arbusto(scene, x, z, r);
  for (const [x, z, h, r] of [[-22, -14, 15, 8], [-6, -17, 17, 9], [10, -16, 16, 9], [25, -12, 14, 7], [-28, 6, 12, 6], [30, 9, 12, 6]]) K.arbol(scene, x, z, h, r);

  return {
    titulo: 'Biblioteca', edificio,
    sub: 'Armada por código desde el contorno del mapa y la foto (1920, Peace Memorial Gymnasium). Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [9, 1.7, 30], t: [9, 4.8, 0], fov: 52, foto: 'biblioteca-b26' },
      porche: { nombre: 'El porche', p: [24, 1.7, 13], t: [12, 3, 3], fov: 55 },
      dron: { nombre: 'Dron', p: [24, 26, 34], t: [0, 2, 0], fov: 40 },
      atras: { nombre: 'Atrás', p: [-20, 8, -32], t: [0, 3, 0], fov: 40 },
    },
  };
}
