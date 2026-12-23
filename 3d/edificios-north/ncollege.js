// College (Secundaria, 1993), North Campus: barra larga de ladrillo visto con ventanas corridas blancas, tres niveles (el de abajo a
// medio nivel), ala norte a 45 grados con un mirador curvo, y la torre blanca del tanque en la punta sur.
// Fuentes: planos "Edif. Secundaria" (secundaria.dwg: tres plantas) y "Edif. Secundaria / Guardería" (guarderia.dwg, que trae la fachada
// este, los cortes A-A y B-B y la planta de techos de ESTE edificio; de ahí salen solo contorno, aberturas exteriores y alturas) y las
// fotos college-2008 (oeste), college-y-oficinas (sudoeste), ogfield-aerea (noreste) y dos de Drive: BDG_0142 (este, 2008) y DJI_0400_03 (oeste, 2026).
// Colores de hoy: lo que en 2008 era crema (columnas, vigas, torre) está pintado de blanco.
// Ejes: +x = este, +z = sur (giro 0). P(px, py) pasa del plano de planta alta (en metros) a la receta.
// Alturas: d = cota del plano (0,00 = vereda de la galería, al oeste). El terreno real baja unos 2 m hacia el este y la app es plana:
// y = 0 es el césped del este (cota -1,95), para que se vean el subsuelo y la escalinata; al oeste un talud de pasto con escalones
// llega a la cota de las puertas. S es ese desnivel (con S = 0 queda apoyado en la cota de la galería).
// Supuestos: el talud y sus escalones; color del mirador curvo (tapado por árboles en todas las fotos); alto exacto del muro que acompaña la
// escalera sur (en la foto de 2025 se ve alto y macizo, sin el remate); la fachada del hall este entre las dos alas (solo plano).
export default function ({ K, THREE, scene }) {
  const { M, V, lbox, lp, box, win, puerta, tubo, contorno, pared, muro, losa, face, add } = K, S = 1.95;
  K.tono('brick', { ladrillo: ['#A34E38', '#B25C43', '#94442F', '#BB664B', '#8A3E2C'], mortero: '#A98672', blender: {} });
  K.tono('stucco', { revoque: '#EDEBE4', blender: {} });
  M.cesped = new THREE.MeshStandardMaterial({ map: K.TX.grass, roughness: 1, side: THREE.DoubleSide, name: 'cesped' });
  M.hormigonC = new THREE.MeshStandardMaterial({ color: 0xB4AFA3, roughness: 0.95, side: THREE.DoubleSide, name: 'hormigonC' });
  M.escalon = new THREE.MeshStandardMaterial({ color: 0x8E4A3A, roughness: 0.85, side: THREE.DoubleSide, name: 'escalon' });
  const P = (px, py) => [10.37 - py, 58.97 - px], pw = (a, b) => pared(...P(...a), ...P(...b));
  const bx = (k, px0, px1, py0, py1, d0, d1) => box(k, 10.37 - py1, 10.37 - py0, S + d0, S + d1, 58.97 - px1, 58.97 - px0);
  const caja = (k, w, u0, u1, d0, d1, a, b) => lbox(k, w, u0, u1, S + d0, S + d1, a, b);
  const W = { frame: 'white', reveal: 'white', sash: false, sill: false, blinds: false, depth: 0.16 };
  const vent = (w, u0, u1, d0, d1, grid, o = {}) => win(w, (u0 + u1) / 2, S + d0, u1 - u0, d1 - d0, { ...W, grid, ...o });
  const ABAJO = -S - 0.3, ALF = 4.55, DINT = 6.35, VIGA = 7.15, PRETIL = 7.75;

  // ---------- fachada oeste: u = metros desde la esquina norte hacia el sur ----------
  const oe = pw([82.97, 17.37], [37, 17.37]), U = px => 82.97 - px, COL = [74.17, 70.17, 66.17, 62.17, 58.17, 54.17, 50.17, 46.17, 42.17];
  COL.forEach((c, i) => {   // ventanas corridas de arriba; dos paños bajan más (sobre las puertas)
    const n = i ? COL[i - 1] - 0.19 : 77.95, u0 = U(n), u1 = U(c + 0.19), baja = i === 0 || i === 3;
    if (baja && i) { vent(oe, u0, u1, ALF, DINT, [3, 3]); vent(oe, u0 + 0.75, u1, 3.72, ALF, [2, 1]); } else vent(oe, u0, u1, baja ? 4.05 : ALF, DINT, [3, baja ? 4 : 3]);
  });
  // puertas: la de la galería (con paños fijos a los lados) y la del segundo hall
  const vidriera = (u0, u1, up) => {
    puerta(oe, up, 1.9, 2.15, S + 0.02, { key: 'glassOff', reveal: 'white', depth: 0.2, vidrio: false });
    for (const [a, b] of [[u0, up - 0.95], [up + 0.95, u1]]) if (b - a > 0.3) vent(oe, a, b, 0.02, 2.17, [1, 4], { depth: 0.2 });
    vent(oe, u0, u1, 2.17, 3.0, [4, 1], { depth: 0.2 });
    for (const d of [-0.95, 0, 0.95]) caja('white', oe, up + d - 0.05, up + d + 0.05, 0.02, 2.17, -0.26, -0.14);
    for (const d of [0.05, 1.0, 2.1]) caja('white', oe, up - 0.95, up + 0.95, d, d + (d === 1 ? 0.22 : 0.08), -0.25, -0.15);
    caja('white', oe, u0, u1, 3.0, 3.3, -0.05, 0.03);
  };
  vidriera(4.0, 8.2, 6.2); vidriera(17.24, 20.24, 18.28);
  // cuatro ventanas apaisadas en un marco blanco continuo, y los respiraderos del subsuelo
  for (const c of [42.45, 46.45, 50.4, 54.45]) vent(oe, U(c + 3.55), U(c), 1.5, 2.4, [3, 1]);
  { const a = U(58.2), b = U(42.0); caja('white', oe, a, b, 1.35, 1.5, 0, 0.12); caja('white', oe, a, b, 2.4, 2.55, 0, 0.2); caja('white', oe, a, a + 0.2, 1.5, 2.4, 0, 0.06); caja('white', oe, b - 0.45, b, 1.5, 2.4, 0, 0.06);
    for (const c of [46.2, 50.2, 54.2]) caja('white', oe, U(c) - 0.18, U(c) + 0.18, 1.5, 2.4, 0, 0.06); }
  for (const c of [45.25, 47.25, 49.35, 51.35]) vent(oe, U(c) - 0.35, U(c) + 0.35, -0.85, -0.15, [1, 1]);
  muro('brick', oe, ABAJO, S + 3.5); muro('brick', oe, S + 3.5, S + DINT, 0, U(42.0)); caja('white', oe, U(42.0), oe.L, 3.5, 3.65, -0.4, 0.04);
  // los dos triángulos de vidrio que siguen la escalera
  const tri = pts => { const c = pts.reduce((a, p) => [a[0] + p[0] / 3, a[1] + p[1] / 3], [0, 0]), q = (e, d) => pts.map(p => lp(oe, c[0] + (p[0] - c[0]) * e, S + c[1] + (p[1] - c[1]) * e, d)); face('white', q(1.08, 0.03)); face('glassOff', q(0.86, 0.045)); };
  tri([[9.4, 2.35], [9.4, 1.0], [11.9, 1.0]]); tri([[13.5, 2.7], [16.0, 1.25], [16.0, 2.7]]);
  // viga de cornisa, columnas (las del norte bajan en ménsula) y dos hiladas salientes bajo las ventanas
  caja('white', oe, -0.05, U(37.97), DINT, VIGA, -0.4, 0.12);
  for (const c of [82.75, ...COL]) { const u = U(c), cola = c > 55; caja('white', oe, u - 0.19, u + 0.19, c < 43 ? 3.6 : cola ? 3.2 : ALF, DINT, 0, 0.13);
    if (cola) { const p = (a, d, e) => lp(oe, a, S + d, e); face('white', [p(u - .19, 3.2, .13), p(u - .19, 2.75, .3), p(u + .19, 2.75, .3), p(u + .19, 3.2, .13)]); face('white', [p(u - .19, 3.2, 0), p(u - .19, 2.75, 0), p(u - .19, 2.75, .3), p(u - .19, 3.2, .13)]); face('white', [p(u + .19, 3.2, .13), p(u + .19, 2.75, .3), p(u + .19, 2.75, 0), p(u + .19, 3.2, 0)]); face('dark', [p(u - .19, 2.75, 0), p(u + .19, 2.75, 0), p(u + .19, 2.75, .3), p(u - .19, 2.75, .3)]); } }
  caja('white', oe, U(37.97) - 0.35, U(37.97), 3.5, DINT, -0.3, 0.1);
  for (const [a, b] of [[8.95, 17.1], [21.0, U(42.4)]]) for (const d of [4.18, 4.4]) caja('brick', oe, a, b, d, d + 0.08, 0, 0.05);
  for (let u = 9.8; u < 40; u += 2.0) if (u < 16.6 || u > 21.4) caja('lead', oe, u - 0.13, u + 0.13, 4.02, 4.16, 0, 0.04);

  // ---------- terraza y escalera sur, torre del tanque ----------
  bx('white', 37, 42.2, 14.17, 16.95, 3.45, 3.65);
  // escalera pegada al muro alto de ladrillo, maciza hasta el piso, y al lado la rampa de hormigón que sube al edificio (plano 2025 y foto de 2025)
  for (let i = 0; i < 16; i++) { const h = 2.77 / 16; bx('escalon', 30.5 + i * 0.256, 34.7, 15.27, 16.95, -1.95 + i * h, -1.95 + (i + 1) * h); bx('escalon', 36.2 + i * 0.256, 40.35, 15.27, 16.95, 0.85 + i * h, 0.85 + (i + 1) * h); }
  bx('hormigonC', 30.75, 40.3, 15.2, 15.27, -2.2, -1.2); bx('hormigonC', 34.6, 40.3, 15.2, 16.95, -2.2, 0.8); bx('escalon', 34.6, 36.3, 15.27, 16.95, 0.8, 0.86);
  { const Q = (px, py, d) => { const [x, z] = P(px, py); return V(x, S + d, z); }, y0 = -1.93, y1 = -0.85, a = 30.3, b = 36.9; face('hormigonC', [Q(a, 15.2, y0), Q(b, 15.2, y1), Q(b, 13.2, y1), Q(a, 13.2, y0)]); face('hormigonC', [Q(a, 13.2, -2.2), Q(a, 13.2, y0), Q(b, 13.2, y1), Q(b, 13.2, -2.2)]); }
  const reja = (a, da, b, db) => { const [x0, z0] = P(...a), [x1, z1] = P(...b), n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.32));
    for (const h of [0.95, 0.12]) tubo(V(x0, S + da + h, z0), V(x1, S + db + h, z1), 0.035, M.white, 5);
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = S + da + (db - da) * t; box('white', x - 0.018, x + 0.018, y, y + 0.95, z - 0.018, z + 0.018); } };
  reja([30.5, 13.25], -1.93, [36.85, 13.25], -0.85); reja([30.5, 15.25], -1.9, [34.6, 15.25], 0.87); reja([34.6, 15.25], 0.87, [36.2, 15.25], 0.87); reja([36.2, 15.25], 0.87, [40.3, 15.25], 3.65); reja([38.2, 17.2], 3.5, [41.95, 17.2], 3.5);
  bx('brick', 36.9, 37.1, 16.95, 17.37, -2.2, 3.5); bx('brick', 33.4, 37, 16.95, 17.37, -2.2, 3.5); bx('brick', 28.06, 33.4, 16.95, 17.37, -2.2, 1.75); bx('white', 33.35, 37, 16.9, 17.42, 3.5, 3.58); bx('white', 28.0, 33.4, 16.9, 17.42, 1.75, 1.83);
  vent(pw([42.2, 14.17], [42.2, 16.95]), 0.4, 2.4, 3.65, 6.2, [2, 3]); { const w = pw([42.2, 17.0], [42.2, 8.77]); muro('white', w, S + 3.6, S + DINT); lbox('glassOff', w, 0.4, 2.5, S + 3.7, S + 6.2, 0.02, 0.05); for (const u of [0.4, 1.45, 2.5]) lbox('white', w, u - 0.05, u + 0.05, S + 3.65, S + 6.2, 0.02, 0.1); }
  { const T = [[36.9, 14.17], [36.9, 8.77], [42.4, 8.77], [42.4, 14.17]].map(p => P(...p)), t = contorno(T), ALTO = 9.95;
    for (const d of [0.95, 4.45]) vent(t[1], 1.0, 4.4, d + 0.9, d + 1.55, [4, 1]);
    for (const w of t) { muro('stucco', w, ABAJO, S + ALTO); for (const d of [0.1, 1.9, 3.6, 5.2, 7.2, 8.65]) caja('lead', w, 0, w.L, d, d + 0.035, 0, 0.015); caja('stucco', w, 0, w.L, 7.3, ALTO, -0.2, -0.01); caja('white', w, -0.03, w.L + 0.03, ALTO, ALTO + 0.07, -0.24, 0.04); }
    caja('dark', t[2], t[2].L - 1.35, t[2].L - 0.6, 7.2, 9.1, 0.005, 0.03); losa('dark', T, S + 7.9);
    const [mx, mz] = P(42.2, 8.95); tubo(V(mx, S + 7, mz), V(mx, S + 16.4, mz), 0.06, M.lead, 6); add(new THREE.ConeGeometry(0.35, 0.18, 10), M.lead, mx, S + 16.5, mz); }
  { const w = pw([42.4, 8.8], [43.6, 8.8]); for (const d of [-1.8, 0.75, 4.55]) vent(w, 0.12, 1.08, d, d + (d < 0 ? 1.2 : 1.75), [1, 3]); muro('brick', w, ABAJO, S + VIGA); }

  // ---------- aulas: fachada este, u = metros desde la punta sur (x del plano - 20,75) ----------
  const ea = pw([43.6, 3.5], [65.37, 3.5]), ls = pw([43.6, 8.8], [43.6, 3.5]), ln = pw([65.37, 3.5], [65.37, 9.2]);
  for (const x of [21.65, 24.95, 28.85, 32.15, 36.1, 39.4]) { const u = x - 20.75, v = u + 2.2;
    vent(ea, u, v, -1.9, -0.78, [2, 1]); vent(ea, u, v, 0.75, 2.95, [3, 1]);
    for (const h of [1.25, 2.42]) caja('white', ea, u, v, h, h + 0.06, -0.13, -0.07);
    caja('white', ea, u - 0.17, u, 0.6, 3.12, 0, 0.05); caja('white', ea, v, v + 0.17, 0.6, 3.12, 0, 0.05); caja('white', ea, u, v, 2.95, 3.12, 0, 0.05); caja('white', ea, u, v, 0.6, 0.75, 0, 0.07); }
  for (const w of [ea, ls, ln]) { muro('brick', w, ABAJO, S + 4.5); for (const d of [-0.12, 0.08, 4.12, 4.34]) caja('brick', w, -0.04, w.L + 0.04, d, d + 0.08, 0, 0.05); caja('brick', w, 0, w.L, 4.5, 4.56, -0.25, 0.06); }
  for (let u = 0.8; u < 21.5; u += 1.15) caja('lead', ea, u - 0.11, u + 0.11, 3.96, 4.1, 0, 0.04);
  losa('stone', [P(43.6, 5.3), P(43.6, 3.55), P(65.37, 3.55), P(65.37, 5.3)], S + 4.48);
  // piso alto retirado 70 cm: tres grupos de tres ventanas de cinco hojas apaisadas, entre pilares y bajo la viga
  const VA = [[21.1, 23.2], [23.42, 25.47], [25.67, 27.72], [28.4, 30.42], [30.65, 32.7], [32.9, 34.98], [35.6, 37.7], [37.9, 39.95], [40.18, 42.25]];
  function alto(w, vs) { for (const [a, b] of vs) { vent(w, a, b, 4.58, DINT, [1, 5], { depth: 0.3 }); } muro('white', w, S + 4.45, S + DINT); caja('white', w, -0.05, w.L + 0.05, DINT, 7.0, -0.3, 0.18); caja('white', w, -0.1, w.L + 0.1, 7.0, 7.12, -0.6, 0.35); }
  const ua = pw([43.65, 4.2], [65.32, 4.2]); alto(ua, VA.map(([a, b]) => [a - 20.8, b - 20.8]));
  for (const [a, b] of [[[43.65, 5.3], [43.65, 4.2]], [[65.32, 4.2], [65.32, 5.3]]]) { const w = pw(a, b); vent(w, 0.25, 0.95, 4.6, DINT, [1, 1]); muro('white', w, S + 4.45, S + 7.05); }
  // volumen de ladrillo de las aulas, que asoma del techo
  function masa(pts, blanca) { const q = pts.map(p => P(...p)), c = contorno(q); c.forEach((w, i) => { if (i === blanca) { caja('white', w, 0, w.L, 6.7, 7.3, -0.2, 0); return; }
      muro('brick', w, S + 4.4, S + PRETIL); caja('white', w, 0.03, w.L - 0.03, 7.2, PRETIL, -0.25, -0.01); caja('white', w, -0.02, w.L + 0.02, PRETIL, PRETIL + 0.05, -0.28, 0.03); caja('brick', w, 0, w.L, 7.4, 7.47, 0, 0.04); });
    losa('white', q, S + 7.2); }
  masa([[43.6, 10.5], [43.6, 5.3], [65.37, 5.3], [65.37, 10.5], [61.7, 14.2], [47.25, 14.2]], 1);
  losa('white', [P(43.6, 5.4), P(43.6, 4.0), P(65.37, 4.0), P(65.37, 5.4)], S + 7.13);

  // ---------- hall este entre las dos alas: escalinata, puerta y ventana corrida ----------
  const ha = pw([65.37, 9.2], [74.67, 9.2]), H0 = 42.5;   // u = x de la fachada - 42,5
  puerta(ha, 47.2 - H0, 1.9, 2.0, S + 0.05, { key: 'glassOff', reveal: 'white', depth: 0.18, vidrio: false });
  for (const d of [-0.95, 0, 0.95]) caja('white', ha, 47.2 - H0 + d - 0.05, 47.2 - H0 + d + 0.05, 0.05, 2.05, -0.23, -0.12);
  caja('white', ha, 47.2 - H0 - 0.95, 47.2 - H0 + 0.95, 0.95, 1.05, -0.23, -0.13);
  vent(ha, 44.85 - H0, 46.25 - H0, 0.05, 2.05, [2, 2]); vent(ha, 48.15 - H0, 49.5 - H0, 0.05, 2.05, [2, 2]); vent(ha, 44.85 - H0, 49.5 - H0, 2.05, 2.5, [5, 1]);
  vent(ha, 0.15, 9.15, 4.5, 5.9, [8, 1]); muro('stucco', ha, ABAJO, S + 6.0); caja('white', ha, 0, ha.L, 6.0, 7.05, -0.4, 0.08);
  for (let i = 0; i < 12; i++) { const h = 1.95 / 12; bx('escalon', 66.95, 73.2, 3.5, 7.4 - i * 0.355, -1.95 + i * h, -1.95 + (i + 1) * h); }
  bx('escalon', 65.4, 74.6, 7.4, 9.2, -2.1, 0);
  for (const x of [66.95, 73.2]) { reja([x, 3.5], -1.95, [x, 7.4], 0); reja([x, 7.4], 0, [x, 8.9], 0); }

  // ---------- ala norte a 45 grados, con el mirador curvo ----------
  const wa = pw([74.67, 9.2], [74.67, 6.05]), wb = pw([74.67, 6.05], [79.1, 1.63]), wc = pw([79.1, 1.63], [87.27, 9.8]), wd = pw([87.27, 9.8], [85.92, 11.15]), we = pw([85.92, 11.15], [87.35, 12.6]);
  const marco = (w, u, v, d0, d1, g) => { vent(w, u, v, d0, d1, g); caja('white', w, u - 0.15, u, d0 - 0.15, d1 + 0.15, 0, 0.05); caja('white', w, v, v + 0.15, d0 - 0.15, d1 + 0.15, 0, 0.05); caja('white', w, u, v, d1, d1 + 0.15, 0, 0.05); caja('white', w, u, v, d0 - 0.15, d0, 0, 0.05); };
  marco(wa, 0.75, 1.7, 0.75, 2.95, [1, 3]); marco(wb, 1.85, 4.3, 0.75, 2.95, [3, 3]);
  for (const [u, v] of [[0.45, 1.75], [9.8, 11.1]]) { marco(wc, u, v, 0.75, 2.95, [1, 3]); vent(wc, u, v, -1.75, -0.85, [1, 1]); }
  for (const w of [wa, wb, wc, wd, we]) { muro('brick', w, ABAJO, S + 4.5); for (const d of [4.12, 4.34]) caja('brick', w, -0.04, w.L + 0.04, d, d + 0.08, 0, 0.05); }
  muro('brick', we, S + 4.5, S + 6.75);
  masa([[74.67, 10.7], [74.67, 6.05], [77.75, 2.98], [85.92, 11.15], [82.87, 14.2], [78.3, 14.2]], 2);
  { const q = 0.66, a = [79.1 - q, 1.63 + q], b = [87.27 - q, 9.8 + q], w = pw(a, b), n = 6, m = (w.L - 0.3) / n;
    alto(w, Array.from({ length: n }, (_, i) => [0.15 + i * m + 0.13, 0.15 + (i + 1) * m - 0.13]));
    for (const [c, e] of [[[77.75, 2.98], a], [b, [85.92, 11.15]]]) { const s = pw(c, e); vent(s, 0.15, s.L - 0.15, 4.6, DINT, [1, 1]); muro('white', s, S + 4.45, S + 7.05); }
    losa('white', [P(...a), P(...b), P(85.92, 11.15), P(77.75, 2.98)], S + 7.13);
    caja('white', wc, -0.05, wc.L + 0.05, 4.42, 4.55, -0.98, 0.14); }
  { const C = [83.18, 5.71], R = 3.5, N = 9, a0 = -3 * Math.PI / 4, pt = i => { const t = a0 + Math.PI * i / N; return [C[0] + R * Math.cos(t), C[1] + R * Math.sin(t)]; };   // mirador: medio círculo de 3,50 m de radio, vidriado en cuadrícula
    const pts = Array.from({ length: N + 1 }, (_, i) => pt(i));
    for (let i = 0; i < N; i++) { const w = pw(pts[i], pts[i + 1]); for (const d of [-1.75, -0.72, 0.35, 1.38, 2.42]) vent(w, 0.16, w.L - 0.16, d, d + 0.8, [1, 1], { depth: 0.14 });
      muro('stucco', w, ABAJO, S + 3.65); caja('white', w, -0.05, w.L + 0.05, 3.6, 4.05, -0.2, 0.08); }
    losa('white', pts.map(p => P(...p)), S + 3.7); }

  // ---------- muro diagonal del noroeste, contra la galería (sin muro bajo a continuación: ahí va el pasillo, plano 2025 y Diego 23/12) ----------
  { const a = [82.97, 17.37], b = [87.3, 13.04];
    const w = pw(b, a); muro('brick', w, ABAJO, S + PRETIL); caja('white', w, 0.03, w.L - 0.03, 4.6, PRETIL, -0.3, -0.01); caja('white', w, 0, w.L, PRETIL, PRETIL + 0.05, -0.33, 0.03);
    { const s = pw([87.35, 12.6], b); muro('brick', s, ABAJO, S + PRETIL); } }

  // ---------- techo bajo y equipos ----------
  losa('white', [[37.97, 17.3], [37.97, 14.17], [42.4, 14.17], [42.4, 8.8], [65.37, 8.8], [65.37, 9.15], [74.67, 9.15], [74.67, 8], [86.1, 11.0], [87.3, 12.6], [87.2, 13.1], [82.97, 17.3]].map(p => P(...p)), S + 6.72);
  losa('white', [P(37.97, 17.3), P(37.97, 14.1), P(42.2, 14.1), P(42.2, 17.3)], S + DINT); { const w = pw([37.97, 17.37], [37.97, 14.17]); caja('white', w, 0, w.L, DINT, VIGA, -0.3, 0); }
  for (const x of [48.5, 56, 62.3]) { bx('lead', x, x + 0.9, 6.0, 6.9, 7.2, 8.05); bx('dark', x + 0.1, x + 0.8, 5.97, 5.99, 7.3, 7.95); }
  for (const x of [46.0, 53.2, 60.6]) { bx('lead', x, x + 0.35, 3.8, 5.4, 7.13, 7.4); bx('lead', x, x + 0.35, 3.72, 3.98, 6.3, 7.4); }   // conductos a la vista del frente este

  // ---------- talud del oeste (ver Alturas) con los escalones de las dos puertas ----------
  if (S > 0) {
    const Yt = u => S * Math.max(0, u < 21 ? 1 : u < 41 ? 1 - 0.58 * (u - 21) / 20 : 0.42 * (1 - (u - 41) / 12)) - 0.03, A = 1.2, B = 3.1, q = (u, d, y) => lp(oe, u, y, d), ESC = [[4.4, 8.0], [17.0, 19.6]], N = 11;
    const cortes = [2.4, 4.4, 8.0, 12, 17.0, 19.6, 21, 26, 31, 36, 41, 47, 53];
    for (let i = 0; i < cortes.length - 1; i++) { const a = cortes[i], b = cortes[i + 1]; if (ESC.some(e => e[0] === a)) continue;
      face('cesped', [q(a, A, Yt(a)), q(b, A, Yt(b)), q(b, 0, Yt(b)), q(a, 0, Yt(a))]); face('cesped', [q(a, B, -0.05), q(b, B, -0.05), q(b, A, Yt(b)), q(a, A, Yt(a))]); }
    face('cesped', [q(0.2, 0, -0.05), q(0.2, A, -0.05), q(2.4, A, Yt(3)), q(2.4, 0, Yt(3))]); face('cesped', [q(0.2, A, -0.05), q(2.4, B, -0.05), q(2.4, A, Yt(3))]);
    for (const [a, b] of ESC) { lbox('stone', oe, a, b, -0.1, S - 0.01, 0, 1.0); for (let k = 0; k < N; k++) lbox('stone', oe, a, b, -0.1, S * (N - k) / (N + 1), 1.0 + k * 0.19, 1.0 + (k + 1) * 0.19 + 0.01); }
  }
  const edificio = K.armar(scene);
  K.plano(scene, K.TX.grass, 300, 300, 0, 0, -0.02, 'pasto');
  return { titulo: 'College', edificio, sub: 'Secundaria, 1993. Medidas de los planos del edificio; terminaciones de las fotos.',
    cams: { frente: { nombre: 'Oeste (2008)', p: [-62, 3.4, 11], t: [-7, 5.4, 0], fov: 40, foto: 'college-2008' }, dron: { nombre: 'Oeste (dron)', p: [-48, 9.5, 5], t: [-7, 6.6, 5], fov: 45 },
      sudoeste: { nombre: 'Sudoeste, desde las oficinas', p: [-32, 9.5, 22], t: [-7, 5.4, 5], fov: 45, foto: 'college-y-oficinas' }, este: { nombre: 'Este (2008)', p: [31, 1.9, -13], t: [5, 5.2, 4], fov: 40 },
      aerea: { nombre: 'Aérea noreste', p: [44, 40, -44], t: [0, 4, -2], fov: 36, foto: 'ogfield-aerea' }, sur: { nombre: 'Sur (escalera y torre)', p: [10, 6, 58], t: [0, 5, 18], fov: 40 },
      norte: { nombre: 'Norte (mirador)', p: [30, 8, -48], t: [3, 4, -18], fov: 42 }, galeria: { nombre: 'Noroeste (galería)', p: [-30, 3, -44], t: [-5, 5, -16], fov: 42 } } };
}
