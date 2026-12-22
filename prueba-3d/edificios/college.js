// College (The National College, 1919): aulas de dos plantas.
// Fuente principal: plano de Matías Videla fuentes/planos/dwg/nacional.dwg (planta baja, planta alta, corte y FACHADA PRINCIPAL, en metros):
//   planta 30 × 17 m: cuerpo largo de 8,7 m de fondo + ala norte (6,4 × 16 m) + ala sur (12,7 × 13,7 m) hacia atrás.
//   fachada 32 m: ventanas PB 1,1-2,9 m, PA 5,4-7,2 m; alero 7,8 m; cumbrera 10,9 m; chimeneas 12 m;
//   hastiales con entramado de madera sobre las alas (fx 0,7-6,9 y 20,5-27), pórtico al medio (fx 12,1-17,2).
// Fotos college-1 y college-b36: revoque crema, pilastras y zócalo de ladrillo, arcos rebajados de ladrillo sobre las ventanas de PB,
// tejas francesas, persianas verdes, ventanas blancas de muchos paños, pórtico de madera sobre pilares de ladrillo.
// Ejes: x a lo largo de la fachada (fx - 16), z hacia el frente. La fachada principal mira a +z.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, hip, win, puerta, add, tubo } = K;
  K.tono('stucco', { revoque: '#E6DCC2', blender: {} });
  K.tono('brick', { ladrillo: ['#9A5A44', '#8A4F3C', '#A8664E', '#7E4535', '#B07058', '#92553F'], mortero: '#BFB3A0', blender: { c1: '#8E513D', c2: '#A3624A', v0: '#74402F', v1: '#B57259', mortero: '#B9AD9A' } });
  K.tono('roof', { tejas: ['#B5553A', '#A84A32', '#C2623F', '#9E4630', '#BA5C42', '#A65038'], fondo: '#4a2016', blender: { c1: '#A94C33', c2: '#BC5E40', v0: '#8E3F2B', v1: '#C66A48', liquen: '#9a8c7a' } });
  K.M.stucco.userData = { c1: '#DDD2B8', c2: '#EAE1CB' };

  const fx = f => f - 16, Zp = px => 5.5 - px;               // fachada en x; planta (x del plano) en z
  const EAVE = 7.8, FL = 4.0, RIDGE = 10.9;
  const main = [fx(1), fx(31), Zp(9.85), Zp(1.15)];             // x0 x1 z0 z1
  const alaN = [fx(1.02), fx(7.42), Zp(17.15), Zp(9.85)];
  const alaS = [fx(18.27), fx(31), Zp(14.85), Zp(9.85)];
  const gS = [fx(20.5), fx(27)];                               // hastial del lado sur en la fachada

  // ---- ventanas de la fachada (posiciones medidas en la FACHADA PRINCIPAL) ----
  const fr = wall(main[0], main[3], main[1], main[3], 0, 1), U = f => fx(f) - main[0];
  const op = { frame: 'white', grid: [3, 4], sash: true, reveal: 'stucco', blinds: false, glass: 'glassOff' };
  const ventana = (f, sill, w, h, arco) => {
    win(fr, U(f), sill, w, h, { ...op, glass: Math.random() < .3 ? 'glass' : 'glassOff' });
    for (const s of [-1, 1]) lbox('shutter', fr, U(f) + s * (w / 2 + 0.05) - (s < 0 ? w / 2 : 0), U(f) + s * (w / 2 + 0.05) + (s > 0 ? w / 2 : 0), sill, sill + h, 0.02, 0.06);
    if (arco) for (let i = 0; i < 9; i++) {   // arco rebajado de ladrillo
      const a0 = -0.9 + 1.8 * i / 9, a1 = -0.9 + 1.8 * (i + 1) / 9, r = w * 0.62, cy = sill + h - r * Math.cos(0.9) + 0.02;
      const u0 = U(f) + r * Math.sin(a0) * 1.05, u1 = U(f) + r * Math.sin(a1) * 1.05, y0 = cy + r * Math.cos(a0), y1 = cy + r * Math.cos(a1);
      lbox('brick', fr, Math.min(u0, u1), Math.max(u0, u1) + 0.01, Math.min(y0, y1), Math.max(y0, y1) + 0.24, 0, 0.05);
    }
  };
  for (const f of [3.36, 5.25, 8.68, 10.74, 18.71, 20.9, 22.73, 26.39, 28.63]) { ventana(f, 1.1, 1.15, 1.8, true); ventana(f, 5.4, 1.15, 1.8, false); }
  ventana(14.88, 5.0, 1.6, 2.2, false);                       // la ventana ancha de arriba del pórtico
  puerta(fr, U(14.7), 1.5, 2.5, 0.15, { key: 'wood', reveal: 'brick', depth: 0.3 });
  // costados y fondo: ventanas parejas
  for (const [w, pisos] of [[wall(main[1], main[3], main[1], main[2], 1, 0), 2], [wall(alaN[0], alaN[2], alaN[0], alaN[3], -1, 0), 2],
    [wall(alaN[1], alaN[2], alaN[0], alaN[2], 0, -1), 2], [wall(alaS[1], alaS[2], alaS[0], alaS[2], 0, -1), 2], [wall(main[1], main[2], alaS[1], main[2], 1, 0), 0]]) {
    if (!pisos) continue;
    for (const u of K.spaced(1.2, w.L - 1.2, 3.0)) { win(w, u, 1.1, 1.15, 1.8, { ...op }); win(w, u, 5.4, 1.15, 1.8, { ...op }); }
  }

  // ---- paredes ----
  cuerpo('stucco', main[0], main[1], 0, EAVE, main[2], main[3]);
  cuerpo('stucco', alaN[0], alaN[1], 0, EAVE, alaN[2], alaN[3], { sinFrente: true });
  cuerpo('stucco', alaS[0], alaS[1], 0, EAVE, alaS[2], alaS[3], { sinFrente: true });
  for (const b of [main, alaN, alaS]) { K.band('brick', b[0], b[1], b[2], b[3], 0, 0.9, 0.05); K.band('brick', b[0], b[1], b[2], b[3], 3.35, 3.62, 0.06); }
  // pilastras de ladrillo en la fachada que siguen como chimeneas
  for (const f of [1.6, 7.2, 19.6, 27.3]) {
    lbox('brick', fr, U(f) - 0.45, U(f) + 0.45, 0, EAVE, 0, 0.28);
    box('brick', fx(f) - 0.45, fx(f) + 0.45, EAVE - 0.5, 12.0, main[3] - 1.8, main[3] - 1.0);
    box('brick', fx(f) - 0.55, fx(f) + 0.55, 12.0, 12.15, main[3] - 1.9, main[3] - 0.9);
    for (const s of [-0.18, 0.18]) add(new THREE.CylinderGeometry(0.1, 0.12, 0.45, 10), M.brick, fx(f) + s, 12.37, main[3] - 1.4);
  }

  // ---- techos: cuerpo a cuatro aguas + las alas con hastial al frente (entramado de madera) ----
  hip(main[0], main[1], main[2], main[3], EAVE, RIDGE - EAVE, 0.55);
  const pend = (RIDGE - EAVE) / ((main[3] - main[2]) / 2 + 0.55);
  const rN = (alaN[1] - alaN[0]) / 2 * 1.15, rS = (gS[1] - gS[0]) / 2 * 1.15;
  gable(alaN[0], alaN[1], alaN[2], main[3], EAVE, rN, { eje: 'z', wall: 'white', ov: 0.5, ovGable: 0.35, sinFondo: false });
  gable(gS[0], gS[1], alaS[2], main[3], EAVE, rS, { eje: 'z', wall: 'white', ov: 0.5, ovGable: 0.35 });
  hip(alaS[0], alaS[1], alaS[2], main[2], EAVE, 2.6, 0.55);
  // entramado: tablas oscuras sobre el blanco de los hastiales (como en las fotos)
  const entramado = (x0, x1, z, rise, y0 = EAVE) => {
    const xc = (x0 + x1) / 2, half = (x1 - x0) / 2;
    box('frame', x0, x1, y0 - 0.05, y0 + 0.2, z, z + 0.06);
    box('frame', x0 + 0.3, x1 - 0.3, y0 + rise * 0.42, y0 + rise * 0.42 + 0.18, z, z + 0.06);
    for (let x = x0 + 0.55; x < x1 - 0.4; x += 0.62) { const h = rise * (1 - Math.abs(x - xc) / half) - 0.1; if (h > 0.3) box('frame', x - 0.07, x + 0.07, y0 + 0.2, y0 + h, z, z + 0.06); }
    for (const s of [-1, 1]) {   // tablas del borde del techo
      const len = Math.hypot(half + 0.4, rise + 0.3), b = add(new THREE.BoxGeometry(len, 0.3, 0.07), M.frame, xc + s * (half + 0.4) / 2, y0 + rise / 2 + 0.05, z + 0.38);
      b.rotation.z = -s * Math.atan2(rise + 0.3, half + 0.4);
    }
    // ménsulas de madera abajo del hastial
    for (const x of [x0 + 0.15, x1 - 0.15]) box('frame', x - 0.1, x + 0.1, y0 - 0.6, y0, z, z + 0.4);
  };
  entramado(alaN[0], alaN[1], main[3], rN); entramado(gS[0], gS[1], main[3], rS);

  // ---- pórtico de madera sobre pilares de ladrillo ----
  const pc = fx(14.7), pz = main[3], PW = 2.0, PD = 2.8, PH = 2.5;
  for (const sx of [-1, 1]) for (const zz of [pz + 0.3, pz + PD - 0.3]) box('brick', pc + sx * PW - 0.3, pc + sx * PW + 0.3, 0, PH, zz - 0.3, zz + 0.3);
  box('stone', pc - PW - 0.4, pc + PW + 0.4, 0, 0.15, pz, pz + PD + 0.4);
  box('frame', pc - PW - 0.35, pc + PW + 0.35, PH, PH + 0.25, pz, pz + PD);
  gable(pc - PW - 0.35, pc + PW + 0.35, pz, pz + PD, PH + 0.25, 2.2, { eje: 'z', wall: 'white', ov: 0.35, ovGable: 0.3, sinFondo: true, canaleta: false });
  entramado(pc - PW - 0.35, pc + PW + 0.35, pz + PD, 2.2, PH + 0.25);
  // caños de lluvia verdes
  for (const f of [12.0, 17.6]) tubo(V(fx(f), 0.1, pz + 0.1), V(fx(f), EAVE - 0.1, pz + 0.1), 0.055, M.shutter);

  const edificio = K.armar(scene);

  // ---- entorno: explanada de baldosas, pasto, árboles ----
  K.plano(scene, K.TX.grass, 1200, 1200, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 26, 9, -1, pz + 4.5, 0.02, 'adoquin');
  for (const [x, z, r] of [[-12, 6, .9], [-8, 5.5, .7], [9, 5.6, .8], [13, 6, 1]]) K.arbusto(scene, x, z, r);
  K.cedro(scene, 17, 10, 9, 3.5); K.arbol(scene, -21, 12, 9, 5); K.arbol(scene, 24, -6, 13, 7); K.arbol(scene, -24, -10, 12, 7);

  return {
    titulo: 'College', edificio,
    sub: 'Armado por código desde el plano de Matías (planta, corte y fachada principal) y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-1.3, 1.7, 30], t: [-1.3, 6, 0], fov: 46, foto: 'college-b36' },
      entrada: { nombre: 'La entrada', p: [-17, 1.7, 22], t: [2, 4.8, 3], fov: 50, foto: 'college-1' },
      dron: { nombre: 'Dron', p: [20, 30, 38], t: [0, 4, -3], fov: 40 },
      atras: { nombre: 'Atrás', p: [-18, 12, -40], t: [0, 5, -3], fov: 40 },
    },
  };
}
