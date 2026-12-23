// Kinder (1992) con su Dome (1995), North Campus: dos pabellones de aulas de ladrillo con techo en rampa, el salón octogonal
// vidriado (Dome), el paso que los une, las aulas rojas del oeste y la sala de 2 años (2010).
// Fuentes: plano "10-11 KINDER" (kinder.dwg, escala 1 = 1 m: planta, planta de techos, vista noroeste y cortes B-B, C-C y D-D; solo contorno,
// aberturas exteriores y alturas) y las fotos kinder-2008 (sur), covered-way-2003 (este), kinder-aerea, aerea-north y ogfield-aerea,
// más la panorámica de la cancha de 2009 y los originales de las aéreas (Drive, solo como referencia).
// Ejes: los del plano. Origen = centro del Dome: x = plano - 32,9; z = 97,5 - plano. En el mapa va girado 0,7878 rad.
// Alturas: y = 0 es el terreno; piso interior +0,20; losas 3,35; muros bajos 4,2; muro alto de las rampas 6,2.
// Partes por año: Dome = octógono (1995). Sala de 2 años (2010) = aula cuadrada del extremo noroeste, su baño y el paso torcido que la une
// (en el plano son las piezas 18 a 22, "conforme a obra"). Que esas tres piezas sean lo de 2010 es supuesto: el plano no trae el año.
// Supuestos (sin foto de frente): alto de las ventanas de la sala de lectura (punta norte); color azul de todas las caras de la dirección (en la aérea se ve en una); ventanas de las aulas rojas (medidas del plano y los
// cortes, sin foto); puertas de vidrio del porch; techos en su estado actual (blancos: en 2003 las rampas eran rojas).
export default function ({ K, THREE, scene }) {
  const { M, V, lbox, lp, box, win, puerta, tubo, contorno, muro, losa, face, pared } = K;
  const mat = (n, c, o = {}) => (M[n] = new THREE.MeshStandardMaterial({ color: c, roughness: .85, side: THREE.DoubleSide, name: n, ...o }));
  K.tono('brick', { ladrillo: ['#8F4C38', '#A05A41', '#80412F', '#A9654A', '#743A2B', '#96523C'], mortero: '#A08B7A', blender: {} });
  mat('kRojo', 0x8E3430); mat('kAzul', 0x1F62AE); mat('kMembrana', 0xEDEDE8, { roughness: .8 }); mat('kChapa', 0xA79FA1, { roughness: .6, metalness: .15 }); mat('kCenefa', 0x8E998A); mat('kPorch', 0xA88E74);
  const BL = 'kMembrana', C = ([X, Y]) => [X - 32.9, 97.5 - Y], cont = (p, ab) => contorno(p.map(C), ab), W = (a, b) => { const [p, q] = [C(a), C(b)]; return pared(p[0], p[1], q[0], q[1]); };
  const uu = (w, X, Y) => { const [x, z] = C([X, Y]); return (x - w.o.x) * w.t.x + (z - w.o.z) * w.t.z; };
  const WH = { frame: 'white', reveal: 'white', sash: false, sill: false, blinds: false, depth: 0.12 };

  // pared con el borde de arriba inclinado (ya a la izquierda, yb a la derecha), remate claro y cara interior desde el techo (ra, rb)
  function pano(key, w, ya, yb, ra, rb, o = {}) {
    const m = Math.min(ya, yb), L = w.L, e = 0.24, P = (u, y, d) => lp(w, u, y, d);
    muro(key, w, -0.3, m);
    if (Math.abs(ya - yb) > 0.01) face(key, ya > yb ? [P(0, m, 0), P(L, m, 0), P(0, ya, 0)] : [P(0, m, 0), P(L, m, 0), P(L, yb, 0)]);
    if (ra == null) return;
    const k = o.remate || BL, s = 0.04;
    face(k, [P(0, ya + s, s), P(L, yb + s, s), P(L, yb + s, -e), P(0, ya + s, -e)]); face(k, [P(0, ya - 0.06, s), P(L, yb - 0.06, s), P(L, yb + s, s), P(0, ya + s, s)]);
    face(o.dentro || BL, [P(L, rb, -e), P(0, ra, -e), P(0, ya + s, -e), P(L, yb + s, -e)]);
  }
  // ventanal de las aulas: marco blanco ancho, paño central grande y paños angostos alrededor (fotos 2003 y 2008)
  function ventanal(w, u, a = 2.3, y = 0.8, h = 2.3) {
    win(w, u, y, a, h, { ...WH, glass: K.rnd() < .5 ? 'glass' : 'glassOff' });
    const x0 = u - a / 2, x1 = u + a / 2, f = 0.17;
    for (const [p, q, r, s] of [[x0 - 0.02, x0 + f, y, y + h], [x1 - f, x1 + 0.02, y, y + h], [x0, x1, y - 0.02, y + f], [x0, x1, y + h - f, y + h + 0.02]]) lbox('white', w, p, q, r, s, -0.12, 0.05);
    const c0 = u - a * 0.23, c1 = u + a * 0.23, y1 = y + h * 0.26, y2 = y + h * 0.75;
    for (const c of [c0, c1]) lbox('white', w, c - 0.03, c + 0.03, y, y + h, -0.09, -0.03);
    for (const c of [y1, y2]) lbox('white', w, x0, x1, c - 0.03, c + 0.03, -0.09, -0.03);
    for (const [p, q, r, s] of [[c0, c0 + 0.09, y1, y2], [c1 - 0.09, c1, y1, y2], [c0, c1, y1, y1 + 0.09], [c0, c1, y2 - 0.09, y2]]) lbox('white', w, p, q, r, s, -0.09, 0);
  }
  // entrada vidriada: dos hojas blancas, paños a los costados y arriba
  function acceso(w, u, total, hojas, alto, y0 = 0.2) {
    const lado = (total - hojas) / 2;
    puerta(w, u, hojas, 2.05, y0, { key: 'glassOff', reveal: 'white', depth: 0.1, vidrio: false });
    for (const x of [u - hojas / 2, u - 0.09, u, u + hojas / 2 - 0.09]) lbox('white', w, x, x + 0.09, y0, y0 + 2.05, -0.1, -0.02);
    for (const y of [y0, y0 + 0.95, y0 + 1.96]) lbox('white', w, u - hojas / 2, u + hojas / 2, y, y + 0.09, -0.1, -0.02);
    if (lado > 0.15) for (const s of [-1, 1]) win(w, u + s * (hojas / 2 + lado / 2), y0, lado, 2.05, { ...WH, glass: 'glassOff', grid: [1, 2] });
    if (alto > 2.1) win(w, u, y0 + 2.05, total, alto - 2.05, { ...WH, glass: 'glassOff', grid: [3, 1] });
  }

  // ---------- los dos pabellones de aulas (el norte es el del este girado 90 grados) ----------
  // a = metros desde el muro alto, b = a lo largo; T pasa a coordenadas del plano
  const ALTO = 6.2, BAJO = 4.2, RT = 3.75, NT = 3.3, RAMPA = 3.72;
  function pabellon(T, D, lectura) {
    const Q = (l) => l.map(([a, b]) => T(a, b)), w = (p, q) => W(T(...p), T(...q)), H = 8.2, h = 4.45, n = 1.85, ni = 5.5;   // n = medio ancho del hueco central
    const alto = w([0, h], [0, -h]), d1 = w([0, -h], [RAMPA, -H]), s1 = w([RAMPA, -H], [D, -H]), f1 = w([D, -H], [D, lectura ? -3.45 : -3.5]), f2 = w([D, lectura ? 3.45 : 3.5], [D, H]), s2 = w([D, H], [RAMPA, H]), d2 = w([RAMPA, H], [0, h]);
    for (const b of [-3.3, -1.1, 1.1, 3.3]) win(alto, h - b, 3.98, 0.75, 0.88, { ...WH, grid: [1, 1], depth: 0.2, glass: 'glassOff' });
    const aA = 8.75 - RAMPA;
    ventanal(d1, d1.L / 2); ventanal(s1, aA); ventanal(s2, s2.L - aA); if (!lectura) ventanal(d2, d2.L / 2);
    ventanal(f1, H - 6.15); ventanal(f2, f2.L - (H - 6.15));
    const R0 = 6.0;
    pano('brick', alto, ALTO, ALTO, R0, R0); pano('brick', d1, ALTO, BAJO, R0, RT); pano('brick', d2, BAJO, ALTO, RT, R0);
    for (const x of [s1, f1, f2, s2]) pano('brick', x, BAJO, BAJO, RT, RT);
    // rampa y techo bajo, con el hueco central (baños) más hundido
    const p3 = (a, b, y) => { const [x, z] = C(T(a, b)); return V(x, y, z); };
    face(BL, [p3(0, h, R0), p3(0, -h, R0), p3(RAMPA, -H, RT), p3(RAMPA, H, RT)]);
    losa(BL, Q([[RAMPA, -H], [D, -H], [D, -n], [ni, -n], [ni, n], [D, n], [D, H], [RAMPA, H]]).map(C), RT);
    losa(BL, Q([[ni, -n], [D, -n], [D, n], [ni, n]]).map(C), NT);
    for (const [p, q] of [[[ni, -n], [D, -n]], [[D, n], [ni, n]]]) { const m = w(p, q); lbox(BL, m, 0, m.L, NT, 4.05, -0.02, 0.2); }
    const t = w([ni, n], [ni, -n]); lbox(BL, t, 0, t.L, NT, 4.55, -1.25, 0); lbox(BL, t, 0, t.L, RT, 4.55, 0, 0.12);   // cajón de los tanques
    for (const g of [-1, 1]) { const m = g < 0 ? w([D, -3.5], [D, -n]) : w([D, n], [D, 3.5]); lbox('brick', m, 0, m.L, NT - 0.05, BAJO, -0.24, 0); lbox(BL, m, 0, m.L, BAJO, BAJO + 0.04, -0.26, 0.04); }   // cierre contra el tambor
  }
  pabellon((a, b) => [40.3 + a, 97.5 + b], 10.7, false);
  pabellon((a, b) => [32.9 - b, 104.9 + a], 10.75, true);

  // tambor azul de la sala de actuación
  { const N = 11, pts = Array.from({ length: N + 1 }, (_, i) => { const g = -Math.PI / 2 + Math.PI * i / N; return [51 + 3.5 * Math.cos(g), 97.5 + 3.5 * Math.sin(g)]; });
    const ws = cont(pts, true);
    ws.forEach((w, i) => { if (i > 0 && i < N - 1) win(w, w.L / 2, 2.6, w.L - 0.01, 0.68, { ...WH, depth: 0.08, glass: i % 3 ? 'glassOff' : 'glass' }); if (i > 0 && i < N - 1) win(w, w.L / 2, 1.0, 0.45, 0.42, { ...WH, depth: 0.1, glass: 'glassOff' }); });
    for (const w of ws) pano('kAzul', w, 3.95, 3.95, NT, NT, { remate: 'kAzul' });
    losa(BL, pts.map(C), NT); }

  // punta norte: sala de lectura, con cinco ventanas angostas por lado
  { const ws = cont([[36.35, 115.65], [32.9, 119.05], [29.45, 115.65]], true);
    for (const w of ws) { for (let i = 0; i < 5; i++) win(w, 0.62 + i * 0.9, 0.9, 0.46, 1.25, { ...WH, glass: i % 2 ? 'glass' : 'glassOff' }); pano('brick', w, 3.75, 3.75, NT, NT); }
    losa(BL, [[36.35, 115.65], [32.9, 119.05], [29.45, 115.65]].map(C), NT); }

  // ---------- Dome (1995): octógono de ladrillo, cinta de vidrio y techo de chapa en ocho gajos ----------
  { const o = [[30.55, 92.31], [35.25, 92.31], [38.09, 95.15], [38.09, 99.85], [35.25, 102.69], [30.55, 102.69], [27.71, 99.85], [27.71, 95.15]], ws = cont(o), [s, se, e, ne, n, no, oe, so] = ws;
    for (const w of [so, se]) win(w, w.L / 2, 0.8, 2.3, 1.45, { ...WH, grid: [2, 1], glass: 'glass' });
    acceso(s, s.L / 2, 2.8, 1.75, 2.35); acceso(oe, oe.L / 2, 2.8, 1.55, 2.35);
    const VY = 3.75, VT = 5.15, T = 5.38;
    ws.forEach((w, i) => { win(w, w.L / 2, VY, w.L - 0.34, VT - VY, { ...WH, depth: 0.14, grid: [i % 2 ? 2 : 3, 1], glass: i % 3 ? 'glassOff' : 'glass' }); lbox('white', w, 0.12, w.L - 0.12, VY - 0.05, VY + 0.03, -0.05, 0.05); muro('brick', w, -0.3, T); });
    // alero con cenefa y techo de cuatro aguas muy tendidas, una hacia cada cara en diagonal, con caballetes en cruz (aérea cenital)
    const R = 5.61, k = R / 5.19, al = o.map(C).map(([x, z]) => [x * k, z * k]), Y = (x, z) => 6.22 - 0.1 * (Math.abs(x) + Math.abs(z)) * Math.SQRT1_2, borde = [];
    al.forEach((q, i) => { borde.push(q); if (i % 2 === 0) { const r = al[(i + 1) % 8]; borde.push([(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]); } });
    losa('white', al, T);
    borde.forEach(([x, z], i) => { const [x1, z1] = borde[(i + 1) % borde.length]; face('kCenefa', [V(x, T, z), V(x1, T, z1), V(x1, Y(x1, z1) + 0.04, z1), V(x, Y(x, z) + 0.04, z)]); });
    const S = Math.SQRT1_2;
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      losa('kChapa', [[0, 0], [R * sx, 0], ...al.filter(([x, z]) => x * sx > 0 && z * sz > 0).sort((p, q) => q[0] * sx - p[0] * sx), [0, R * sz]], Y);
      for (let l = -3.75; l < 3.8; l += 0.25) { const P = (d, m, h) => { const x = (d + l + m) * S * sx, z = (d - l - m) * S * sz; return V(x, Y(x, z) + h, z); }, d0 = Math.abs(l) + 0.05, d1 = Math.min(R, R / S - Math.abs(l)) - 0.02;
        face('kChapa', [P(d0, -0.05, 0.005), P(d1, -0.05, 0.005), P(d1, 0, 0.055), P(d0, 0, 0.055)]); face('kChapa', [P(d0, 0, 0.055), P(d1, 0, 0.055), P(d1, 0.05, 0.005), P(d0, 0.05, 0.005)]); }
    }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const P = (r, l, h) => V(dx * r + dz * l, Y(dx * r, dz * r) + h, dz * r + dx * l); for (const g of [-1, 1]) face('lead', [P(0, 0, 0.1), P(R, 0, 0.1), P(R, g * 0.2, 0.06), P(0, g * 0.2, 0.06)]); }
    // alero y escalones de la puerta que da a la cancha, bajada pluvial y mástil
    lbox('kPorch', s, s.L / 2 - 1.85, s.L / 2 + 1.85, 2.72, 2.95, 0, 1.15);
    for (let i = 0; i < 3; i++) box('stone', -1.42, 1.42, -0.1, 0.19 - i * 0.06, 5.19, 5.5 + i * 0.32);
    const e0 = lp(s, 0.06, 0, 0.08); tubo(V(e0.x, 0, e0.z), V(e0.x, 3.7, e0.z), 0.05, 'white');
    const m0 = lp(s, -0.1, 0, 0.5); tubo(V(m0.x, 0, m0.z), V(m0.x, 7.9, m0.z), 0.045, 'dark');
  }

  // ---------- paso y oficinas (techo bajo que une todo) ----------
  const LT = 3.35, PT = 3.65;
  losa(BL, [[18.22, 99.7], [27.71, 99.7], [30.55, 102.69], [35.25, 102.69], [38.09, 99.85], [38.09, 95.3], [40.3, 95.3], [40.3, 102], [37.4, 104.9], [28.4, 104.9], [24.7, 108.62], [21.85, 111.5], [20.85, 110.5], [18.5, 108.2], [22.5, 104.2]].map(C), LT);
  { // muro sur de los docentes, que sigue 4,5 m como pantalla al costado de la Covered Way, no la cruza (aérea y plano 2025)
    const s = W([18.22, 99.7], [27.71, 99.7]); win(s, uu(s, 24.25, 99.7), 0.95, 1.65, 1.3, { ...WH, grid: [2, 1], glass: 'glass' }); lbox('kCenefa', s, 1.1, 2.5, 0, 2.05, 0.01, 0.05);
    pano('brick', s, PT, PT, LT, LT); const [a] = C([13.7, 0]), [b] = C([18.22, 0]), z = 97.5 - 99.7; box('brick', a, b, -0.3, PT, z - 0.28, z); box(BL, a - 0.03, b, PT, PT + 0.05, z - 0.31, z + 0.03);
    const m = W([22.5, 104.2], [18.22, 99.7]); win(m, uu(m, 20.62, 102.22), 0.95, 1.85, 1.3, { ...WH, grid: [2, 1] }); pano('brick', m, PT, PT, LT, LT);
    // dirección: azul, con el muro noroeste más alto
    const d1 = W([18.5, 108.2], [22.5, 104.2]), d2 = W([20.85, 110.5], [18.5, 108.2]), d3 = W([24.7, 108.62], [21.85, 111.5]), d4 = W([21.85, 111.5], [20.85, 110.5]);
    win(d1, uu(d1, 21.5, 105.3), 0.95, 2.0, 1.3, { ...WH, grid: [2, 1] }); win(d2, d2.L / 2, 0.95, 2.0, 1.3, { ...WH, grid: [2, 1] }); win(d3, 0.42, 0.95, 0.55, 1.3, { ...WH, grid: [1, 1] });
    pano('kAzul', d1, 4.3, PT, LT, LT); pano('kAzul', d2, 4.3, 4.3, LT, LT); pano('kAzul', d3, PT, PT, LT, LT); pano('kAzul', d4, PT, PT, LT, LT);
    { const t = W([22.5, 104.2], [24.9, 106.6]), l = W([24.3, 107.1], [20.85, 110.5]); lbox(BL, t, 0, t.L, LT, PT, 0, 0.2); const P = (u, y, d) => lp(l, u, y, d); face(BL, [P(0, LT, 0), P(l.L, LT, 0), P(l.L, 4.3, 0), P(0, PT, 0)]); }
    // unión vidriada entre el Dome y el pabellón este (foto 2008: puerta y ventana)
    const u = W([38.09, 95.3], [40.3, 95.3]); puerta(u, 0.6, 0.9, 2.1, 0.12, { key: 'glassOff', reveal: 'white', depth: 0.1, vidrio: false });
    for (const [a, b, c, d] of [[.15, .24, .12, 2.22], [.96, 1.05, .12, 2.22], [.15, 1.05, 2.13, 2.22], [.15, 1.05, 1.05, 1.14]]) lbox('white', u, a, b, c, d, -0.1, -0.02);
    win(u, 1.62, 0.7, 1.0, 2.1, { ...WH, grid: [2, 2], glass: 'glass' }); pano('brick', u, PT, PT, LT, LT);
    // porch entre los dos pabellones: frente vidriado con puerta y techo de chapa con caída hacia el jardín
    const p = W([40.3, 102], [37.4, 104.9]); acceso(p, p.L / 2, 3.6, 1.7, 2.75, 0.2); muro('brick', p, -0.3, LT); lbox(BL, p, 0, p.L, LT, PT, -0.2, 0);
    const Pp = (X, Y, y) => { const [x, z] = C([X, Y]); return V(x, y, z); };
    face('kPorch', [Pp(40.3, 102, 3.5), Pp(44, 105.72, 2.75), Pp(41.1, 108.62, 2.75), Pp(37.4, 104.9, 3.5)]); tubo(Pp(44, 105.72, 2.7), Pp(41.1, 108.62, 2.7), 0.07, 'white'); losa('stone', [[40.3, 102], [44, 105.72], [41.1, 108.62], [37.4, 104.9]].map(C), 0.14);
    // paso vidriado, más bajo, hacia las aulas del oeste
    for (const g of [W([18.2, 113], [20.85, 110.35]), W([21.95, 111.5], [19.35, 114.1])]) { win(g, g.L / 2, 0.42, g.L - 0.3, 1.85, { ...WH, grid: [3, 1], glass: 'glassOff' }); muro('white', g, -0.2, 2.5); }
    const pp = [[18.2, 113], [20.85, 110.35], [21.95, 111.5], [19.35, 114.1]].map(C); losa(BL, pp, 2.52); for (const w of contorno(pp)) lbox(BL, w, 0, w.L, 2.42, 2.66, 0, 0.1);
  }

  // ---------- aulas rojas del oeste: revoque pintado, muros exteriores altos que bajan hacia el hall ----------
  const G = 5.35, B = 4.2, RR = 3.45, VR = { ...WH, grid: [2, 1] };
  const vent = (w, X, Y, a = 2, y = 0.6, h = 1.95) => { const u = uu(w, X, Y); win(w, u, y, a, h, VR); if (h > 1.6) lbox('white', w, u - a / 2, u + a / 2, y + 0.62, y + 0.69, -0.1, -0.03); };
  const desague = (w, u) => { const p = lp(w, u, 0, 0.1); tubo(V(p.x, 0.1, p.z), V(p.x, 3.3, p.z), 0.055, 'kRojo'); lbox('kRojo', w, u - 0.15, u + 0.15, 3.25, 3.5, 0, 0.2); };
  { const p = [[13.25, 107.65], [18.2, 112.6], [13.3, 117.5], [8.3, 112.6]], [se, ne, no, so] = cont(p);
    vent(so, 9.72, 111.3); vent(no, 12, 116.2); vent(se, 14.5, 109.1, 2, 1.3, 1.35); vent(se, 16.6, 111.25, 0.8, 1.5, 1.0);
    pano('kRojo', se, G, B, RR, RR); pano('kRojo', ne, B, B, RR, RR); pano('kRojo', no, B, G, RR, RR); pano('kRojo', so, G, G, RR, RR); desague(se, uu(se, 15.85, 110.25)); desague(no, no.L * .6); losa(BL, p.map(C), RR); }
  { const p = [[20, 114.4], [24.7, 119.3], [19.7, 124.1], [14.95, 119.25]], [se, ne, no, so] = cont(p);
    vent(se, 23.3, 118); vent(ne, 20.95, 122.85, 2, 1.3, 1.35); vent(no, 18.5, 122.9);
    pano('kRojo', se, B, G, RR, RR); pano('kRojo', ne, G, G, RR, RR); pano('kRojo', no, G, B, RR, RR); pano('kRojo', so, B, B, RR, RR); desague(se, 2.2); losa(BL, p.map(C), RR); }
  { const h = [[18.2, 112.6], [20, 114.4], [14.95, 119.25], [13.3, 117.5]]; losa(BL, h.map(C), 3.35); const e = W([18.2, 112.6], [20, 114.4]); pano('kRojo', e, 3.6, 3.6, 3.35, 3.35); }

  // ---------- sala de 2 años (2010): paso torcido, baño y entrada, y el aula cuadrada ----------
  { const p = [[8.75, 118.3], [13.1, 117.35], [16.35, 120.6], [17.05, 123.6], [10.3, 125.1]], [s, d, e, n, o] = cont(p);
    for (const [X, Y] of [[9.05, 119.55], [10.07, 124.05]]) vent(o, X, Y, 1.0); acceso(o, uu(o, 9.56, 121.8), 2.6, 1.6, 2.35, 0.12); lbox('stone', o, uu(o, 9.56, 121.8) - 1.4, uu(o, 9.56, 121.8) + 1.4, 0, 0.1, 0, 1.2);   // entrada por la pérgola (Diego, 23/12; ancho supuesto)
     vent(e, 16.62, 121.75, 1.75);
    pano('kRojo', s, 4, 4, RR, RR); pano('kRojo', d, 4, 4, RR, RR); pano('kRojo', e, 4, 5.2, RR, RR); pano('kRojo', n, 5.2, 5.2, RR, RR); pano('kRojo', o, 5.2, 4, RR, RR); losa(BL, p.map(C), RR); }
  { const p = [[10.48, 125], [16.08, 123.75], [16.08, 128.1], [10.48, 128.1]], [, e, n, o] = cont(p);
    const u = uu(e, 16.08, 126.3); acceso(e, u, 4.0, 1.6, 2.1, 0.12); for (const Y of [126.05, 127]) win(o, uu(o, 10.48, Y), 1.5, 0.5, 0.75, { ...WH, glass: 'glassOff' }); win(n, uu(n, 12.6, 128.1), 1.5, 0.55, 0.75, { ...WH, glass: 'glassOff' });
    for (const w of [e, n, o]) pano('kRojo', w, 3.5, 3.5, 3.25, 3.25); losa(BL, p.map(C), 3.25);
    lbox('kAzul', e, u - 0.9, u + 0.9, 2.45, 2.57, 0, 1.2); for (const s of [-.82, .82]) { const q = lp(e, u + s, 0, 1.1); tubo(V(q.x, 0, q.z), V(q.x, 2.45, q.z), 0.04, 'white'); } lbox('stone', e, u - 0.9, u + 0.9, 0, 0.1, 0, 1.2); }
  { const p = [[13.05, 128], [20.05, 128], [20.05, 135], [13.05, 135]], [s, e, n, o] = cont(p), v = (w, X, Y) => vent(w, X, Y, 1.9, 0.85, 1.35);
    v(s, 17.9, 128); v(e, 20.05, 132.9); v(n, 15.2, 135); v(o, 13.05, 130.1);
    pano('kRojo', s, 4, G, RR, RR); pano('kRojo', e, G, G, RR, RR); pano('kRojo', n, G, 4, RR, RR); pano('kRojo', o, 4, 4, RR, RR); losa(BL, p.map(C), RR); }

  const edificio = K.armar(scene);
  K.plano(scene, K.TX.grass, 300, 300, 0, 0, -0.02, 'pasto');
  return { titulo: 'Kinder y Kinder Dome', edificio, sub: 'North Campus. Medidas del plano 10-11 Kinder; terminaciones de las fotos.',
    cams: { cancha: { nombre: 'Desde la cancha (2008)', p: [-14.3, 1.7, 32.8], t: [8.1, 1.1, 5.1], fov: 41, foto: 'kinder-2008' }, este: { nombre: 'Tambor azul (2003)', p: [42, 1.6, 15], t: [18.6, 2.6, 2.6], fov: 26, foto: 'covered-way-2003' },
      aerea: { nombre: 'Aérea', p: [46, 28, 17], t: [1, 1, -5], fov: 36, foto: 'kinder-aerea' }, cenital: { nombre: 'Desde arriba', p: [-3, 72, 8], t: [-3, 0, -9], fov: 42, foto: 'aerea-north' },
      dron: { nombre: 'Dron', p: [38, 30, 40], t: [0, 1, -8], fov: 38, foto: 'ogfield-aerea' }, norte: { nombre: 'Norte (sala de lectura y jardín)', p: [20, 5, -40], t: [3, 2.5, -10], fov: 46 }, oeste: { nombre: 'Aulas del oeste', p: [-44, 9, 4], t: [-13, 1.5, -14], fov: 46 }, salita: { nombre: 'Sala de 2 años', p: [6, 5, -41], t: [-16, 1.8, -28.5], fov: 42 } } };
}
