// College (The National College, 1919): aulas de dos plantas.
// Fuente principal: plano de Matías Videla fuentes/planos/dwg/nacional.dwg (planta baja, planta alta, corte y FACHADA PRINCIPAL, en metros):
//   planta 30 × 17 m: cuerpo largo de 8,7 m de fondo + ala norte (6,4 × 16 m) + ala sur (12,7 × 13,7 m) hacia atrás.
//   fachada 32 m: ventanas PB 1,1-2,9 m, PA 5,4-7,2 m; alero 7,8 m; cumbrera 10,9 m; chimeneas 12 m;
//   hastial con entramado sobre el ala norte (fx 0,7-6,9), pórtico al medio (fx 12,1-17,2).
// Fotos college-1 y college-b36 (mandan sobre el plano en el lado sur): a la derecha del pórtico hay una masa de ladrillo
// pegada a él que sube hasta la chimenea, después las 3 ventanas (fx 18,7-22,7) con el hastial chico encima y otra masa
// de ladrillo con chimenea. Revoque crema cálido, zócalo y faja de ladrillo, arcos rebajados de ladrillo sobre TODAS las
// ventanas (PB y PA), ventanas de guillotina altas con marco verde, sin persianas (b36, la foto más nueva),
// chimeneas lisas con remate, tejas francesas naranja, pórtico con techo de tejas oscuras sobre pilares de ladrillo.
// Ejes: x a lo largo de la fachada (fx - 16), z hacia el frente. La fachada principal mira a +z.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, hip, win, puerta, add, tubo, face, lp } = K;
  K.tono('stucco', { revoque: '#E8D4A0', blender: {} });
  K.tono('brick', { ladrillo: ['#9A5A44', '#8A4F3C', '#A8664E', '#7E4535', '#B07058', '#92553F'], mortero: '#BFB3A0', blender: { c1: '#8E513D', c2: '#A3624A', v0: '#74402F', v1: '#B57259', mortero: '#B9AD9A' } });
  K.tono('roof', { tejas: ['#C4623F', '#B95A3A', '#CE6E47', '#B45437', '#C96845', '#BD5F3E'], fondo: '#5a2a1a', blender: { c1: '#BA5C3C', c2: '#CC6C46', v0: '#A04A30', v1: '#D4774E', liquen: '#9a8c7a' } });
  K.M.stucco.userData = { c1: '#E0CB95', c2: '#ECDBAE' };
  // tejas del pórtico: más oscuras y marrones que las del techo grande (college-1)
  K.M.tejaPortico = new THREE.MeshStandardMaterial({ color: 0x5E4436, roughness: .85, name: 'tejaPortico', side: THREE.DoubleSide });

  const fx = f => f - 16, Zp = px => 5.5 - px;               // fachada en x; planta (x del plano) en z
  const EAVE = 7.8, RIDGE = 10.9;
  const main = [fx(1), fx(31), Zp(9.85), Zp(1.15)];             // x0 x1 z0 z1
  const alaN = [fx(1.02), fx(7.42), Zp(17.15), Zp(9.85)];
  const alaS = [fx(18.27), fx(31), Zp(14.2), Zp(9.85)];      // ala sur: una sola planta (plano)
  const EAVE_S = 4.2;
  const gS = [fx(18.3), fx(23.5)];                              // hastial chico sobre las 3 ventanas a la derecha del pórtico (b36)

  // arco rebajado de ladrillo sobre un hueco (u = centro, top = dintel), en la pared w
  const arco = (w, u, top, ww, d = 0.04, flecha = 0.16, esp = 0.24) => {
    const a = u - ww / 2 - 0.08, b = u + ww / 2 + 0.08, h = (b - a) / 2, R = (h * h + flecha * flecha) / (2 * flecha), yc = top + flecha - R, n = 10;
    const pt = (i, r) => { const x = a + (b - a) * i / n, dx = x - u, y = yc + Math.sqrt(R * R - dx * dx), k = r / R; return [x + dx * k, y + (y - yc) * k]; };
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pt(i, 0), [x1, y1] = pt(i + 1, 0), [X0, Y0] = pt(i, esp), [X1, Y1] = pt(i + 1, esp);
      face('brick', [lp(w, x0, y0, d), lp(w, x1, y1, d), lp(w, X1, Y1, d), lp(w, X0, Y0, d)]);
      face('brick', [lp(w, X0, Y0, 0), lp(w, X0, Y0, d), lp(w, X1, Y1, d), lp(w, X1, Y1, 0)]);
    }
  };

  // ---- ventanas de la fachada (posiciones medidas en la FACHADA PRINCIPAL) ----
  const fr = wall(main[0], main[3], main[1], main[3], 0, 1), U = f => fx(f) - main[0];
  const op = { frame: 'white', grid: [3, 4], sash: true, reveal: 'stucco', blinds: false, glass: 'glassOff' };
  // guillotina alta y angosta, marco verde, arco de ladrillo encima (sin persianas, como en b36)
  // (Diego: atrás y a los costados, el mismo estilo que el frente; por eso la ventana sirve para cualquier pared)
  const ventanaW = (w, u, sill, ww, h) => {
    const a = u - ww / 2, b = u + ww / 2;
    win(w, u, sill, ww, h, { ...op, glass: Math.random() < .3 ? 'glass' : 'glassOff' });
    lbox('shutter', w, a, a + 0.07, sill, sill + h, -0.1, 0.01); lbox('shutter', w, b - 0.07, b, sill, sill + h, -0.1, 0.01);
    lbox('shutter', w, a, b, sill + h - 0.07, sill + h, -0.1, 0.01);
    arco(w, u, sill + h - 0.06, ww, 0.04, 0.12);
  };
  const ventana = (f, sill, w, h) => ventanaW(fr, U(f), sill, w, h);
  for (const f of [3.36, 5.25, 8.68, 10.74, 18.71, 20.9, 22.73, 26.39, 28.63]) { ventana(f, 1.1, 1.0, 1.85); ventana(f, 5.4, 1.0, 1.85); }
  ventana(14.88, 5.0, 1.6, 2.2);                              // la ventana ancha de arriba del pórtico
  const pc = fx(14.7), pz = main[3], PW = 2.0, PD = 2.8, PH = 2.5;
  // puerta doble oscura con vidrio, más alta, bajo arco rebajado de ladrillo
  puerta(fr, U(14.7), 1.6, 2.75, 0.15, { key: 'frame', reveal: 'brick', depth: 0.3 });
  arco(fr, U(14.7), 2.9, 1.6, 0.1);
  // costados y fondo: ventanas donde las marca el plano (PB y PA), con el mismo estilo que el frente
  // (Diego: atrás y a los costados, el mismo estilo que el frente). Posiciones en z = Zp(x del plano).
  const dos = (w, u) => { ventanaW(w, u, 1.1, 1.0, 1.85); ventanaW(w, u, 5.4, 1.0, 1.85); };
  { const wN = wall(main[0], main[2], main[0], main[3], -1, 0), wNa = wall(alaN[0], alaN[2], alaN[0], alaN[3], -1, 0);   // punta norte
    for (const px of [6.0, 8.6]) dos(wN, Zp(px) - main[2]);
    dos(wNa, Zp(15.6) - alaN[2]);
    const wE = wall(alaN[1], alaN[3], alaN[1], alaN[2], 1, 0);                                                        // ala norte, cara al patio: 3 + 3
    for (const px of [11.2, 12.9, 14.65]) dos(wE, alaN[3] - Zp(px));
    // punta sur del cuerpo de dos plantas: ciega en las dos plantas, salvo la ventana de PB que da al ala sur (plano)
    ventanaW(wall(main[1], main[3], main[1], main[2], 1, 0), main[3] - Zp(8.6), 1.1, 1.0, 1.85);
  }
  // ---- ala sur: UNA planta con techo a cuatro aguas (plano: en la planta alta esa ala es techo) ----
  { const wNs = wall(alaS[0], alaS[2], alaS[0], alaS[3], -1, 0), wB = wall(alaS[1], alaS[2], alaS[0], alaS[2], 0, -1), wEs = wall(alaS[1], alaS[3], alaS[1], alaS[2], 1, 0);
    ventanaW(wNs, 2.9, 1.1, 2.0, 1.85);                                     // ventana ancha al patio
    for (const f of [23.1, 29.9]) ventanaW(wB, alaS[1] - fx(f), 1.1, 1.0, 1.85);
    ventanaW(wEs, alaS[3] - Zp(11.85), 1.1, 1.0, 1.85);
    // vestíbulo chico de una planta pegado al fondo del ala sur (plano: 3,7 × 2,4 m, puerta al fondo, ventana al costado norte)
    const P = [fx(26.0), fx(29.7), Zp(16.6), alaS[2]];
    puerta(wall(P[1], P[2], P[0], P[2], 0, -1), (P[1] - P[0]) / 2, 1.5, 2.4, 0.15, { key: 'frame', reveal: 'stucco', depth: 0.2 });
    arco(wall(P[1], P[2], P[0], P[2], 0, -1), (P[1] - P[0]) / 2, 2.55, 1.5, 0.04);
    ventanaW(wall(P[0], P[2], P[0], P[3], -1, 0), 1.6, 1.1, 0.8, 1.4);
    K.hueco(wB, alaS[1] - P[1] + 0.25, alaS[1] - P[0] - 0.25, 0, 2.7);   // el vestíbulo se abre al ala
    cuerpo('stucco', P[0], P[1], 0, 2.9, P[2], P[3], { sinFrente: true });
    K.band('brick', P[0], P[1], P[2], P[3], 0, 0.9, 0.05);
    // techito de tejas a un agua, cayendo hacia afuera (flecha del plano)
    const r0 = 3.55, r1 = 2.85, a = P[0] - 0.3, b = P[1] + 0.3, z0 = P[2] - 0.4, z1 = P[3];
    face('roof', [V(a, r1, z0), V(b, r1, z0), V(b, r0, z1), V(a, r0, z1)]);
    face('roof', [V(a, r1 - 0.12, z0), V(b, r1 - 0.12, z0), V(b, r1, z0), V(a, r1, z0)]);
    for (const x of [P[0], P[1]]) face('stucco', [V(x, 2.9, P[2]), V(x, 2.9, P[3]), V(x, r0 - 0.05, P[3]), V(x, r1 + 0.05 + (r0 - r1) * 0.4 / (z1 - z0), P[2])]);
    box('stone', P[0] - 0.2, P[1] + 0.2, 0, 0.15, P[2] - 1.0, P[2]);
  }

  // ---- entrada de atrás (plano: el PASO atraviesa el edificio; atrás hay un vestíbulo de ~3 × 1 m enfrentado al pórtico) ----
  const bkM = wall(main[1], main[2], main[0], main[2], 0, -1), VB = [fx(13.2), fx(16.2), main[2] - 1.1, main[2]];
  { const vf = wall(VB[1], VB[2], VB[0], VB[2], 0, -1);
    puerta(vf, 1.5, 1.3, 2.5, 0.15, { key: 'frame', reveal: 'brick', depth: 0.2 }); arco(vf, 1.5, 2.65, 1.3, 0.06);
    for (const [w, u] of [[wall(VB[0], VB[2], VB[0], VB[3], -1, 0), 0.55], [wall(VB[1], VB[3], VB[1], VB[2], 1, 0), 0.55]]) win(w, u, 1.2, 0.5, 1.3, { ...op, grid: [1, 3], frame: 'shutter' });
    K.hueco(bkM, main[1] - VB[1], main[1] - VB[0], 0, 2.9);   // el vestíbulo se abre al pasillo
    cuerpo('brick', VB[0], VB[1], 0, 3.0, VB[2], VB[3], { sinFrente: true });
    gable(VB[0] - 0.1, VB[1] + 0.1, VB[2], VB[3], 3.0, 1.5, { eje: 'z', key: 'tejaPortico', wall: 'stucco', ov: 0.3, sinFrente: true, canaleta: false });
    box('stone', VB[0] - 0.3, VB[1] + 0.3, 0, 0.15, VB[2] - 1.0, VB[2]);
  }
  // fondo del cuerpo entre las dos alas (plano): PB y PA en fx 9,9 y 11,9; arriba del vestíbulo, una más en la PA
  for (const f of [9.9, 11.9]) dos(bkM, main[1] - fx(f));
  ventanaW(bkM, main[1] - fx(14.9), 5.4, 1.0, 1.85);
  // ---- paredes ----
  cuerpo('stucco', main[0], main[1], 0, EAVE, main[2], main[3]);
  cuerpo('stucco', alaN[0], alaN[1], 0, EAVE, alaN[2], alaN[3], { sinFrente: true });
  cuerpo('stucco', alaS[0], alaS[1], 0, EAVE_S, alaS[2], alaS[3], { sinFrente: true });
  for (const b of [main, alaN, alaS]) { K.band('brick', b[0], b[1], b[2], b[3], 0, 0.9, 0.05); K.band('brick', b[0], b[1], b[2], b[3], 3.35, 3.62, 0.06); }
  // paño de ladrillo detrás del pórtico, hasta la faja (b36), dejando el hueco de la puerta
  lbox('brick', fr, U(12.2), U(13.9), 0, 3.62, 0, 0.06); lbox('brick', fr, U(15.5), U(17.15), 0, 3.62, 0, 0.06);
  lbox('brick', fr, U(13.9), U(15.5), 2.9, 3.62, 0, 0.06);
  // pilastras / masas de ladrillo que suben hasta el alero y siguen como chimeneas lisas con remate
  for (const [f, an] of [[1.6, 0.9], [7.2, 0.9], [17.65, 1.0], [24.56, 1.4]]) {
    lbox('brick', fr, U(f) - an / 2, U(f) + an / 2, 0, EAVE, 0, 0.28);
    const c0 = fx(f) - 0.45, c1 = fx(f) + 0.45, z0 = main[3] - 1.8, z1 = main[3] - 1.0;
    box('brick', c0, c1, EAVE - 0.5, 12.3, z0, z1);
    box('brick', c0 - 0.08, c1 + 0.08, 11.85, 12.0, z0 - 0.08, z1 + 0.08);      // faja saliente
    box('brick', c0 - 0.1, c1 + 0.1, 12.3, 12.45, z0 - 0.1, z1 + 0.1);          // remate
    for (const s of [0, 1]) box('dark', c0 + 0.12 + s * 0.36, c0 + 0.42 + s * 0.36, 12.45, 12.47, z0 + 0.22, z1 - 0.22);   // dos bocas (b36)
  }

  // ---- techos: cuerpo a cuatro aguas + hastiales con entramado de madera ----
  hip(main[0], main[1], main[2], main[3], EAVE, RIDGE - EAVE, 0.45);
  const rN = (alaN[1] - alaN[0]) / 2 * 1.05, rS = (gS[1] - gS[0]) / 2 * 1.05;
  gable(alaN[0], alaN[1], alaN[2], main[3], EAVE, rN, { eje: 'z', wall: 'stucco', ov: 0.45, ovGable: 0.35, sinFondo: false });
  gable(gS[0], gS[1], main[2], main[3], EAVE, rS, { eje: 'z', wall: 'stucco', ov: 0.3, ovGable: 0.35 });
  hip(alaS[0], alaS[1], alaS[2], main[2], EAVE_S, 2.0, 0.45);
  // entramado: tablas oscuras sobre el revoque de los hastiales (como en las fotos)
  const entramado = (x0, x1, z, rise, y0 = EAVE, sd = 1) => {
    const xc = (x0 + x1) / 2, half = (x1 - x0) / 2;
    const box = (k, a, b, c, d, e, f) => K.box(k, a, b, c, d, sd > 0 ? e : 2 * z - f, sd > 0 ? f : 2 * z - e);   // espejado hacia atrás
    box('frame', x0, x1, y0 - 0.05, y0 + 0.2, z, z + 0.06);
    box('frame', xc - half * 0.52, xc + half * 0.52, y0 + rise * 0.42, y0 + rise * 0.42 + 0.18, z, z + 0.06);
    for (let x = x0 + 0.55; x < x1 - 0.4; x += 0.62) { const h = rise * (1 - Math.abs(x - xc) / half) - 0.1; if (h > 0.3) box('frame', x - 0.07, x + 0.07, y0 + 0.2, y0 + h, z, z + 0.06); }
    for (const s of [-1, 1]) {   // tablas del borde del techo
      const len = Math.hypot(half + 0.4, rise + 0.3), b = add(new THREE.BoxGeometry(len, 0.3, 0.07), M.frame, xc + s * (half + 0.4) / 2, y0 + rise / 2 + 0.05, z + sd * 0.38);
      b.rotation.z = -s * Math.atan2(rise + 0.3, half + 0.4);
    }
    // ménsulas de madera abajo del hastial
    for (const x of [x0 + 0.15, x1 - 0.15]) box('frame', x - 0.1, x + 0.1, y0 - 0.6, y0, z, z + 0.4);
  };
  entramado(alaN[0], alaN[1], main[3], rN); entramado(gS[0], gS[1], main[3], rS);
  entramado(alaN[0], alaN[1], alaN[2], rN, EAVE, -1); entramado(gS[0], gS[1], main[2], rS, EAVE, -1);   // hastiales de atrás, iguales a los del frente
  // esquinas de atrás: pilares de ladrillo hasta el alero, como las masas del frente
  for (const [cx, cz, h] of [[alaN[0], alaN[2], EAVE], [alaN[1], alaN[2], EAVE], [alaS[0], alaS[2], EAVE_S], [alaS[1], alaS[2], EAVE_S]]) K.box('brick', cx - 0.45, cx + 0.45, 0, h, cz - 0.45, cz + 0.45);

  // ---- pórtico: techo de tejas oscuras, madera oscura, pilares de ladrillo con base ----
  for (const sx of [-1, 1]) for (const zz of [pz + 0.3, pz + PD - 0.3]) {
    box('brick', pc + sx * PW - 0.3, pc + sx * PW + 0.3, 0, PH, zz - 0.3, zz + 0.3);
    box('brick', pc + sx * PW - 0.38, pc + sx * PW + 0.38, 0, 0.55, zz - 0.38, zz + 0.38);   // base
  }
  box('stone', pc - PW - 0.4, pc + PW + 0.4, 0, 0.15, pz, pz + PD + 0.4);
  box('frame', pc - PW - 0.35, pc + PW + 0.35, PH, PH + 0.25, pz, pz + PD);
  gable(pc - PW - 0.35, pc + PW + 0.35, pz, pz + PD, PH + 0.25, 2.2, { eje: 'z', key: 'tejaPortico', wall: 'stucco', ov: 0.35, ovGable: 0.3, sinFondo: true, canaleta: false });
  entramado(pc - PW - 0.35, pc + PW + 0.35, pz + PD, 2.2, PH + 0.25);
  // jabalcones curvos (en tramos) entre los pilares del frente y la viga: arco rebajado de madera
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = pc + s * (PW - 0.3 - i * 0.28), y = PH - 0.55 + Math.sqrt(i + 1) * 0.25;
    box('frame', x - 0.15, x + 0.15, y, PH, pz + PD - 0.12, pz + PD);
  }
  // caños de lluvia verdes (b36: junto a la masa de ladrillo y al borde del hastial)
  for (const f of [18.2, 23.8]) tubo(V(fx(f), 0.1, pz + 0.1), V(fx(f), EAVE - 0.1, pz + 0.1), 0.055, M.shutter);

  const edificio = K.armar(scene);

  // ---- entorno: explanada de baldosas, pasto, árboles ----
  K.plano(scene, K.TX.grass, 1200, 1200, 0, 0, 0, 'pasto');
  // vereda de baldosas a lo largo de todo el frente (fotos 9/10 y b36) y camino al pórtico entre el pasto
  K.plano(scene, K.TX.pave, 34, 5, 0, pz + 2.5, 0.02, 'adoquin');
  K.camino(scene, pc, pz + 4.5, pc - 1.5, pz + 18, 1.6);
  for (const [x, z, r] of [[-12, 6, .9], [-8, 5.5, .7], [9, 5.6, .8], [13, 6, 1]]) K.arbusto(scene, x, z, r);
  // b36: el árbol de hojas rojizas tapa la punta norte (hastial y chimenea de la izquierda) y la conífera amarillenta tapa la punta sur
  K.arbol(scene, -14, 9.5, 13, 6); K.cedro(scene, 13.5, 11.5, 11, 4.2); K.arbol(scene, 27, -16, 13, 7); K.arbol(scene, -27, -21, 12, 7);

  return {
    titulo: 'College', edificio,
    sub: 'Armado por código desde el plano de Matías (planta, corte y fachada principal) y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      // b36: de frente, desde el pasto, todo el frente con las tres chimeneas
      frente: { nombre: 'Frente', p: [0.5, 1.6, 30], t: [0.5, 6.6, 0], fov: 50, foto: 'college-b36' },
      // college-1 (y 555, 619): desde la punta sur del frente, mirando hacia el norte; el hastial chico queda cerca, a la derecha
      entrada: { nombre: 'La entrada', p: [7, 1.5, 17.5], t: [-5, 5.4, 1], fov: 62, foto: 'college-1' },
      // fotos 9 y 10 (Drive 2020): a lo largo de la vereda del frente, desde la punta sur
      vereda: { nombre: 'La vereda', p: [18.5, 1.6, 9.5], t: [-8, 4.6, 2.5], fov: 62 },
      dron: { nombre: 'Dron', p: [20, 30, 38], t: [0, 4, -3], fov: 40 },
      atras: { nombre: 'Atrás', p: [-1, 3, -36], t: [-1, 4.5, -6], fov: 50 },
      norte: { nombre: 'Punta norte', p: [-36, 3, -5], t: [-10, 4.5, -4], fov: 50 },
      sur: { nombre: 'Punta sur', p: [36, 4, 6], t: [8, 4.5, -3], fov: 50 },
    },
  };
}
