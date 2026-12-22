// Teatro (Centenary): edificio moderno del centenario del colegio.
// Fuentes: contorno del mapa (cuerpo principal de ~40 × 27 m, 11,4 m de alto, techo plano) y fotos teatro-b23 y teatro-b25.
// El DWG "centenary" es la planta (sala, escenario, camarines): de ahí solo la torre del tanque; no se publica el interior.
// Fotos: basamento de ladrillo con dos grandes arcos, volumen alto de revoque beige con ventanitas cuadradas y cornisa de ladrillo,
// escalera exterior revestida en lajas de piedra rojiza que sube a una terraza, foyer vidriado arriba a la derecha con techo curvo
// de chapa y cielorraso de madera, tres mástiles con banderas, plaza de baldosas.
// Ejes: x a lo largo del frente, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo, hueco } = K;
  K.tono('stucco', { revoque: '#DCCFB8', blender: {} });
  K.M.stucco.userData = { c1: '#CFC2AA', c2: '#DED3BE' };
  K.tono('brick', { ladrillo: ['#A15A43', '#93503B', '#AE664D', '#884734', '#B57056', '#9A553F'], mortero: '#BFB09A', blender: { c1: '#97523C', c2: '#AA6049', v0: '#7C4231', v1: '#B87257', mortero: '#B8AA94' } });
  K.M.laja = new THREE.MeshStandardMaterial({ map: K.texLadrillo(['#7C4D3C', '#9A6A52', '#86573F', '#6E4436', '#A8775E', '#8F5E49'], '#8A7D6C'), roughness: .95, name: 'laja', side: THREE.DoubleSide });
  K.M.laja.map.repeat.multiplyScalar(0.55);
  K.M.chapa = new THREE.MeshStandardMaterial({ color: 0x3B4A5C, roughness: .4, metalness: .6, name: 'dark', side: THREE.DoubleSide });

  const X0 = -17, X1 = 17, Z0 = -14, ZF = 0;        // cuerpo principal
  const BASE = 3.8, TOP = 10.6;
  const fr = wall(X0, ZF, X1, ZF, 0, 1);
  // dos grandes arcos en el basamento (puertas vidriadas con cortina oscura)
  const arcoVidriado = (u, ancho, alto) => {   // rectángulo vidriado + arco rebajado de ladrillo encima
    const yr = alto - ancho / 2 * 0.55;
    win(fr, u, 0.0, ancho, yr, { frame: 'dark', grid: [3, 2], sash: false, reveal: 'brick', glass: 'glassOff', depth: 0.3 });
    for (let i = 0; i < 12; i++) { const a0 = Math.PI * i / 12, a1 = Math.PI * (i + 1) / 12, r = ancho / 2;
      const u0 = u - r * Math.cos(a0), u1 = u - r * Math.cos(a1), y0 = yr + r * Math.sin(a0) * 0.55, y1 = yr + r * Math.sin(a1) * 0.55;
      lbox('glassOff', fr, Math.min(u0, u1), Math.max(u0, u1), yr, Math.min(y0, y1), 0.0, 0.02);
      lbox('brick', fr, Math.min(u0, u1) - 0.05, Math.max(u0, u1) + 0.05, Math.min(y0, y1), Math.max(y0, y1) + 0.3, 0, 0.06); }
  };
  arcoVidriado(4.3, 4.2, 3.4); arcoVidriado(9.4, 4.2, 3.4);
  // volumen alto: ventanitas cuadradas en fila
  for (let u = 3; u < 26; u += 3.3) win(fr, u, 7.9, 0.75, 0.75, { frame: 'stucco', grid: [1, 1], sash: false, reveal: 'stucco', glass: 'glassOff', depth: 0.15 });
  cuerpo('brick', X0, X1, 0, BASE, Z0, ZF);
  box('brick', X0 - 0.06, X1 - 9 + 0.06, BASE - 0.25, BASE + 0.1, ZF - 0.06, ZF + 0.14);           // cornisa baja
  cuerpo('stucco', X0, X1 - 9, BASE, TOP, Z0, ZF - 0.0);
  box('brick', X0 - 0.15, X1 - 9 + 0.15, TOP, TOP + 0.35, Z0 - 0.15, ZF + 0.15);                    // cornisa de ladrillo
  K.flatTop(X0, X1 - 9, Z0, ZF, TOP + 0.35, { parapeto: 0, coping: 'brick' });
  // costado y fondo del cuerpo alto
  cuerpo('stucco', X1 - 9, X1, BASE, TOP - 1.2, Z0, ZF - 8);
  K.flatTop(X1 - 9, X1, Z0, ZF - 8, TOP - 1.2, { parapeto: 0.3, wall: 'stucco', coping: 'brick' });
  // torre de escenario / tanque atrás, más alta
  cuerpo('brick', X0 + 2, X0 + 12, 0, 13.8, Z0 - 6, Z0);
  K.flatTop(X0 + 2, X0 + 12, Z0 - 6, Z0, 13.8, { parapeto: 0.4, wall: 'brick', coping: 'stone' });
  box('chapa', X0 + 2.3, X0 + 11.7, 14.2, 14.9, Z0 - 5.7, Z0 - 0.3);

  // foyer vidriado arriba a la derecha
  const FX0 = X1 - 9, FZ0 = ZF - 8, FZ1 = ZF - 0.6, FY0 = BASE, FY1 = TOP - 1.4;
  box('flat', FX0, X1, FY0 - 0.05, FY0 + 0.05, FZ0, ZF + 2.8);
  for (const [a, b, zz] of [[FX0, X1, FZ1]]) {
    box('glass', a, b, FY0, FY1, zz - 0.03, zz);
    for (let x = a; x <= b + 0.01; x += 1.5) box('dark', x - 0.04, x + 0.04, FY0, FY1, zz, zz + 0.08);
    box('dark', a, b, FY0 + 2.4, FY0 + 2.48, zz, zz + 0.08);
  }
  box('glass', X1 - 0.03, X1, FY0, FY1, FZ0, FZ1); for (let z = FZ0; z <= FZ1; z += 1.5) box('dark', X1, X1 + 0.08, FY0, FY1, z - 0.04, z + 0.04);
  // techo curvo de chapa con cielorraso de madera, que vuela hacia el frente
  { const n = 12, za = FZ0 - 0.5, zb = ZF + 3.2, ya = FY1 + 0.25, yb = FY1 + 1.5;
    const P = i => { const s = i / n; return [za + (zb - za) * s, ya + (yb - ya) * s * s]; };
    for (let i = 0; i < n; i++) {
      const p0 = P(i), p1 = P(i + 1);
      const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      const ch = add(new THREE.BoxGeometry(X1 - FX0 + 1.2, 0.12, len + 0.02), K.M.chapa, (FX0 + X1) / 2 + 0.3, (p0[1] + p1[1]) / 2 + 0.09, (p0[0] + p1[0]) / 2); ch.rotation.x = -ang;
      const wd = add(new THREE.BoxGeometry(X1 - FX0 + 1.0, 0.06, len + 0.02), M.wood, (FX0 + X1) / 2 + 0.3, (p0[1] + p1[1]) / 2, (p0[0] + p1[0]) / 2); wd.rotation.x = -ang;
    }
    box('dark', FX0, X1, FY1, FY1 + 0.3, FZ0, FZ1);
    box('stucco', FX0 - 0.4, FX0, FY0, TOP + 0.35, FZ0, ZF);   // muro que separa el foyer del volumen alto
  }

  // escalera de lajas: sube desde la izquierda hasta la terraza del foyer (frente)
  const SZ0 = ZF, SZ1 = ZF + 3.2;
  const sx0 = -1.5, sx1 = 7.5;                                      // tramo inclinado
  { const n = 18, dx = (sx1 - sx0) / n, dy = BASE / n;
    for (let i = 0; i < n; i++) box('laja', sx0 + i * dx, sx0 + (i + 1) * dx, 0, dy * (i + 1), SZ0, SZ1);
    // baranda de lajas inclinada (muro bajo que sigue la escalera)
    for (let i = 0; i < n; i++) box('laja', sx0 + i * dx, sx0 + (i + 1) * dx, dy * (i + 1), dy * (i + 1) + 0.9, SZ1 - 0.3, SZ1);
  }
  box('laja', sx1, X1 + 0.3, 0, BASE, SZ0, SZ1);                    // volumen de la terraza
  box('laja', sx1, X1 + 0.3, BASE, BASE + 1.0, SZ1 - 0.3, SZ1);     // antepecho
  box('stone', sx1, X1 + 0.3, BASE, BASE + 0.06, SZ0, SZ1);
  // entrada en arco bajo la terraza
  { const xc = 12.4, w = 3.6, h = 3.0;
    box('glass', xc - w / 2, xc + w / 2, 0, h - 0.4, SZ1 + 0.0, SZ1 + 0.03);
    for (let x = xc - w / 2; x <= xc + w / 2 + 0.01; x += 0.9) box('dark', x - 0.04, x + 0.04, 0, h - 0.4, SZ1 + 0.03, SZ1 + 0.08);
    for (let i = 0; i < 12; i++) { const a0 = Math.PI * i / 12, a1 = Math.PI * (i + 1) / 12, r = w / 2 + 0.2;
      const x0 = xc - r * Math.cos(a0), x1 = xc - r * Math.cos(a1), y0 = h - 0.4 + r * Math.sin(a0) * 0.35, y1 = h - 0.4 + r * Math.sin(a1) * 0.35;
      box('stucco', Math.min(x0, x1), Math.max(x0, x1) + 0.01, Math.min(y0, y1), Math.max(y0, y1) + 0.25, SZ1, SZ1 + 0.12); }
    box('stucco', 14.8, 15.6, 1.0, 1.9, SZ1, SZ1 + 0.05);   // placa
  }
  // mástiles con banderas
  const banderas = [0x75AADB, 0xC8102E, 0xF2F2F2];
  [[-2.4, 0], [-1.6, 1], [-0.8, 2]].forEach(([x, i]) => {
    tubo(V(x, 0, SZ1 + 1.2), V(x, 10.5, SZ1 + 1.2), 0.04, M.white);
    add(new THREE.BoxGeometry(0.02, 0.9, 1.4), new THREE.MeshStandardMaterial({ color: banderas[i], roughness: .8, side: THREE.DoubleSide, name: 'bandera' }), x, 9.9, SZ1 + 1.9);
  });
  for (const x of [X0 + 0.3]) tubo(V(x, 0.1, ZF + 0.12), V(x, TOP, ZF + 0.12), 0.06, M.dark);
  // antena en la azotea (foto)
  tubo(V(9, TOP - 1.2, -11), V(9, TOP + 3.5, -11), 0.04, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: plaza de baldosas, calle, casas vecinas blancas, árboles ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 60, 16, 0, ZF + 8, 0.02, 'adoquin');
  K.camino(scene, -40, ZF + 19, 40, ZF + 19, 7, K.TX.asphalt, 'asfalto');
  K.cedro(scene, -21, -2, 16, 5); K.arbol(scene, -26, 10, 12, 6); K.palmera(scene, 24, 8, 7); K.arbol(scene, 26, -12, 14, 7);

  return {
    titulo: 'Teatro (Centenary)', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [3, 1.7, 34], t: [3, 5.5, 0], fov: 52, foto: 'teatro-b25' },
      esquina: { nombre: 'La esquina', p: [-24, 1.7, 26], t: [4, 5.5, 0], fov: 55, foto: 'teatro-b23' },
      dron: { nombre: 'Dron', p: [30, 32, 40], t: [0, 3, -6], fov: 45 },
      atras: { nombre: 'Atrás', p: [-30, 12, -45], t: [0, 5, -8], fov: 45 },
    },
  };
}
