// Sixth Form (6th Form Building, antiguo salón de actos) + Staff Room pegado atrás. Una planta.
// Ficha completa: scratchpad/fichas/sixth.md. Fuentes:
//  - Contorno campus.geojson sid 'sixth' (polígono 1, en L): nave de ~7,7 × 19,7 m con el porche (~4,6 × 2 m) en la punta,
//    y atrás, cruzado, el bloque del Staff Room (~28 × 6-8 m) con un saliente de ~8 × 2,3 m (el hastial de la puerta en arco).
//    Los polígonos 2 y 3 del sid son un cantero y un manchón dentro de la nave: no se modelan.
//  - dwg/sixth (PLANTA BAJA y FACHADA PRINCIPAL; solo contorno, ventanas de fachada y alturas): nave de 8,4 × 16,6 m,
//    porche de 3 × 2,3 m, bloque de atrás de 6 m de ancho con el saliente de la entrada del Staff Room; fachada con
//    cornisas a ~2,8-2,9 m, cumbreras a ~7,2-7,4 m y la escalera de incendio al lado del porche. En lo que se ve, mandan las fotos.
//  - Fotos: #89 = sixth-b37 y #120 (frente del porche, cartel "6th Form Building"), #119 y #600 (costado izquierdo de la nave,
//    porche alto de dos niveles), #87, #86 = sixth-b34 y #308 (hastial blanco del Staff Room con puerta en arco y escalones),
//    #311 (Staff Room desde la esquina izquierda: hastial del extremo con ventanal negro).
// Ejes locales (x = −v, z = 2,2 − u del contorno; v = perpendicular a la nave hacia el NO, u = a lo largo de la nave hacia el NE):
//   +z = FRENTE: hastial con el porche del Sixth Form (y el hastial blanco del Staff Room, que mira para el mismo lado).
//   −z = ATRÁS: espalda del bloque del Staff Room.   −x = costado izquierdo (lado del césped, #119/#600/#311).
//   +x = costado derecho (lado de la escalera de incendio; sin fotos de costado).   z = 0 es la pared del frente de la nave.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lp, lbox, box, face, cuerpo, gable, win, puerta, hueco, tunel, add, tubo } = K;
  // Sixth Form: revoque crema salpicado; Staff Room: blanco
  K.tono('stucco', { revoque: '#E2CDA6', blender: {} });
  K.M.stucco.userData = { c1: '#D9C39C', c2: '#E8D7B5' };
  K.tono('brick', { ladrillo: ['#A85A3E', '#9A4F36', '#B5664A', '#8E4631', '#B86C4E', '#A15540'], mortero: '#C4B49C', blender: { c1: '#A05439', c2: '#B4654A', v0: '#88442F', v1: '#BE7254', mortero: '#BDAD95' } });
  K.tono('roof', { tejas: ['#7A4A3A', '#6C4134', '#86533F', '#5F3A2F', '#8E5A43', '#73473A', '#9A5E40'], fondo: '#2e1d16', blender: { c1: '#6E4436', c2: '#865340', v0: '#5A372C', v1: '#946049', liquen: '#7d7566' } });
  const blanco = new THREE.MeshStandardMaterial({ color: 0xF1EEE7, map: K.texRevoque('#FFFFFF'), roughness: .96, side: THREE.DoubleSide, name: 'revoqueBlanco' });
  blanco.userData = { c1: '#E9E6DF', c2: '#F6F4EF' }; K.M.revoqueBlanco = blanco;
  K.M.zocalo = new THREE.MeshStandardMaterial({ color: 0x8F8C85, roughness: .95, side: THREE.DoubleSide, name: 'zocalo' });
  const SX = 'stucco', ST = 'revoqueBlanco';

  /* ---------- medidas ---------- */
  const N = [-1.5, 6.1, -17.5, 0], NE = 3.3, NR = 3.7;          // nave: x0, x1, z0, z1, cornisa, subida (cumbrera 7,0)
  const XC = (N[0] + N[1]) / 2;                                 // eje de la nave (2,3)
  const P = [XC - 1.8, XC + 1.8, 0, 2.2], PE = 4.9, PR = 1.6;   // porche alto de dos niveles
  const SL = [-13.8, 6.1, -25.2, -17.5], SE = 3.0, SR_ = 4.0;   // Staff Room, tramo largo (cumbrera 7,0 a lo largo de x)
  const SD = [6.1, 14.4, -25.2, -19.8], SDR = 2.9;              // tramo corto detrás de la nave, a la derecha
  const SP = [-11.2, -4.2, -17.5, -15.2], SPE = 2.9, SPR = 3.5; // hastial blanco de la entrada (sale 2,3 m)
  const SPC = (SP[0] + SP[1]) / 2;

  /* ---------- ayudantes ---------- */
  // puntos de un arco rebajado (o medio punto si f = mitad del ancho) de a a b, arranque ys, flecha f
  const arco = (a, b, ys, f, n = 12, extra = 0) => { const c = (b - a) / 2, r = (c * c + f * f) / (2 * f), xm = (a + b) / 2, yc = ys + f - r, t0 = Math.asin(Math.min(1, c / r));
    return Array.from({ length: n + 1 }, (_, i) => { const t = -t0 + 2 * t0 * i / n; return [xm + (r + extra) * Math.sin(t), yc + (r + extra) * Math.cos(t)]; }); };
  // hueco con arco: rellena las esquinas de pared sobre el arco, intradós y jambas (el hueco rectangular lo registra quien llama)
  const vanoArco = (w, a, b, y0, ys, f, o = {}) => {
    const Q = (u, y, d) => lp(w, u, y, d), top = ys + f, pts = arco(a, b, ys, f), m = pts.length >> 1, wk = o.wall || SX, rv = o.reveal || wk, dp = o.depth || 0.3;
    for (let i = 0; i < m; i++) face(wk, [Q(a, top, 0), Q(...pts[i + 1], 0), Q(...pts[i], 0)]);
    for (let i = m; i < pts.length - 1; i++) face(wk, [Q(b, top, 0), Q(...pts[i + 1], 0), Q(...pts[i], 0)]);
    for (let i = 0; i < pts.length - 1; i++) face(rv, [Q(...pts[i], 0), Q(...pts[i], -dp), Q(...pts[i + 1], -dp), Q(...pts[i + 1], 0)]);
    for (const u of [a, b]) face(rv, [Q(u, y0, 0), Q(u, y0, -dp), Q(u, ys, -dp), Q(u, ys, 0)]);
    if (o.banda) { const out = arco(a, b, ys, f, 12, o.banda); for (let i = 0; i < pts.length - 1; i++) face('brick', [Q(...pts[i], 0.03), Q(...out[i], 0.03), Q(...out[i + 1], 0.03), Q(...pts[i + 1], 0.03)]); }
    return pts;
  };
  // dintel de ladrillo en arco rebajado sobre una ventana rectangular (fotos: todas las ventanas del Sixth lo tienen)
  const dintel = (w, u, top, ancho) => { const a = u - ancho / 2 - 0.08, b = u + ancho / 2 + 0.08, Q = (x, y, d) => lp(w, x, y, d), pi = arco(a, b, top, 0.16), po = arco(a, b, top, 0.16, 12, 0.22);
    for (let i = 0; i < pi.length - 1; i++) face('brick', [Q(...pi[i], 0.03), Q(...po[i], 0.03), Q(...po[i + 1], 0.03), Q(...pi[i + 1], 0.03)]); };
  const ventanaS = (w, u, ancho = 0.85, sill = 1.1, alto = 1.85, grid = [2, 3]) => {
    win(w, u, sill, ancho, alto, { frame: 'dark', grid, sash: false, reveal: SX, sillKey: 'brick', glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    dintel(w, u, sill + alto, ancho); };
  const ventanaT = (w, u, ancho = 0.85, sill = 0.9, alto = 1.7, grid = [2, 3]) =>
    win(w, u, sill, ancho, alto, { frame: 'dark', grid, sash: false, reveal: ST, sillKey: 'brick', blinds: false, glass: 'glassOff' });
  // canto de ladrillo bajo el borde de tejas de un hastial y los ménsulas de ladrillo en los aleros (fotos)
  const canto = (eje, c, lo, hi, y, rise, lado) => {
    const mid = (lo + hi) / 2, half = (hi - lo) / 2, len = Math.hypot(half + 0.1, rise + 0.1), ang = Math.atan2(rise, half);
    for (const s of [-1, 1]) {
      const pm = mid + s * (half + 0.1) / 2, ym = y + rise / 2 - 0.12;
      if (eje === 'z') { const b = add(new THREE.BoxGeometry(len, 0.22, 0.3), M.brick, pm, ym, c + lado * 0.08); b.rotation.z = -s * ang;
        box('brick', s < 0 ? lo - 0.2 : hi - 0.25, s < 0 ? lo + 0.25 : hi + 0.2, y - 0.2, y - 0.04, lado > 0 ? c : c - 0.3, lado > 0 ? c + 0.3 : c); }
      else { const b = add(new THREE.BoxGeometry(0.3, 0.22, len), M.brick, c + lado * 0.08, ym, pm); b.rotation.x = s * ang;
        box('brick', lado > 0 ? c : c - 0.3, lado > 0 ? c + 0.3 : c, y - 0.2, y - 0.04, s < 0 ? lo - 0.2 : hi - 0.25, s < 0 ? lo + 0.25 : hi + 0.2); }
    }
  };
  const rejilla = (w, u, y0, y1, ancho = 0.32) => { lbox('brick', w, u - ancho / 2 - 0.08, u + ancho / 2 + 0.08, y0 - 0.08, y1 + 0.08, 0, 0.03);
    for (let y = y0 + 0.05; y < y1; y += 0.09) lbox('dark', w, u - ancho / 2, u + ancho / 2, y, y + 0.04, 0.03, 0.06); };

  /* ================= SIXTH FORM ================= */
  // frente de la nave (detrás del porche): puerta doble negra vidriada y una ventana alta a cada lado (#89, #120)
  const fN = wall(N[0], N[3], N[1], N[3], 0, 1), uN = x => x - N[0];
  puerta(fN, uN(XC), 1.5, 2.3, 0, { key: 'dark', reveal: SX, depth: 0.12 });
  ventanaS(fN, uN(XC - 2.75), 0.8, 1.0, 2.05); ventanaS(fN, uN(XC + 2.75), 0.8, 1.0, 2.05);
  // costados de la nave: tres ventanas altas por lado con dintel de ladrillo y pilastras chatas entre ellas (#600, #119; plano)
  const izN = wall(N[0], 0, N[0], N[2], -1, 0), deN = wall(N[1], N[2], N[1], 0, 1, 0);
  for (const z of [-3.5, -9.2, -14.8]) { ventanaS(izN, -z, 1.0, 0.95, 2.0); ventanaS(deN, z - N[2], 1.0, 0.95, 2.0); }
  // porche: arco rebajado de ladrillo al frente, puerta de paso en el costado izquierdo y ventanita arriba en los dos costados
  const fP = wall(P[0], P[3], P[1], P[3], 0, 1), Pa = 1.8 - 0.95, Pb = 1.8 + 0.95;
  hueco(fP, Pa, Pb, 0, 2.6);
  const izP = wall(P[0], P[3], P[0], P[2], -1, 0), deP = wall(P[1], P[2], P[1], P[3], 1, 0);
  hueco(izP, 0.6, 1.6, 0, 2.2); tunel(SX, izP, 0.6, 1.6, 0, 2.2, -0.25, 0);
  for (const w of [izP, deP]) { win(w, 1.1, 3.3, 0.5, 0.8, { frame: 'dark', grid: [1, 2], sash: false, reveal: SX, sillKey: 'brick', blinds: false, glass: 'glassOff' }); dintel(w, 1.1, 4.1, 0.5); }

  cuerpo(SX, N[0], N[1], 0, NE, N[2], N[3], { sinFondo: true });
  cuerpo(SX, P[0], P[1], 0, PE, P[2], P[3], { sinFondo: true });
  vanoArco(fP, Pa, Pb, 0, 2.35, 0.25, { wall: SX, depth: 0.3, banda: 0.32 });
  gable(N[0], N[1], -21.35, N[3], NE, NR, { eje: 'z', wall: SX, sinFondo: true, ov: 0.35, ovGable: 0.3, canaleta: false });   // la nave corre hasta la cumbrera del Staff Room
  gable(P[0], P[1], P[2], P[3], PE, PR, { eje: 'z', wall: SX, sinFondo: true, ov: 0.2, ovGable: 0.2, canaleta: false });
  for (const X of [N[0] - 0.35, N[1] + 0.35]) tubo(V(X, NE - 0.33, -17.2), V(X, NE - 0.33, 0.35), 0.09, M.dark);              // canaletas de la nave
  canto('z', N[3], N[0], N[1], NE, NR, 1); canto('z', P[3], P[0], P[1], PE, PR, 1);
  rejilla(fP, 1.8, 5.35, 5.95);                                                                       // rejilla de ventilación arriba del porche
  // ménsulas de ladrillo en las esquinas del porche, a la altura de la cornisa de la nave (#89, #120)
  for (const x of [P[0] - 0.05, P[1] - 0.4]) box('brick', x, x + 0.45, NE - 0.1, NE + 0.05, P[3] - 0.05, P[3] + 0.25);
  // interior del porche: piso de baldosas y cielorraso
  box('stone', P[0], P[1], 0, 0.04, P[2], P[3]);
  face('white', [V(P[0], 3.0, P[2]), V(P[1], 3.0, P[2]), V(P[1], 3.0, P[3]), V(P[0], 3.0, P[3])]);
  // zócalo gris al pie de los costados de la nave (#600) y pilastras chatas
  for (const x of [N[0], N[1]]) { const s = x < XC ? -1 : 1; box('zocalo', s < 0 ? x - 0.05 : x, s < 0 ? x : x + 0.05, 0, 0.4, N[2], N[3]);
    for (const z of [-6.35, -12.0]) box(SX, s < 0 ? x - 0.09 : x, s < 0 ? x : x + 0.09, 0, NE - 0.05, z - 0.25, z + 0.25); }
  // escalera de incendio verde contra el hastial, a la derecha del porche (#89, #120)
  { const b0 = V(5.55, 0, 0.6), t0 = V(4.75, NE + 0.1, 0.12), ax = t0.clone().sub(b0), L = ax.length(), wv = V(0.98, 0.2, 0).normalize().multiplyScalar(0.22);
    for (const s of [-1, 1]) tubo(b0.clone().addScaledVector(wv, s), t0.clone().addScaledVector(wv, s), 0.025, M.shutter);
    for (let k = 0.3; k < L; k += 0.3) { const p = b0.clone().addScaledVector(ax, k / L); tubo(p.clone().sub(wv), p.clone().add(wv), 0.018, M.shutter); }
    tubo(V(5.9, 0, 0.75), V(5.1, NE + 0.9, 0.3), 0.02, M.shutter); }
  // caño de la estufa que sube por la derecha del porche (#120) y bajadas
  tubo(V(P[1] + 0.12, PE - 0.5, 0.15), V(P[1] + 0.12, 7.6, 0.15), 0.06, M.dark); add(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 10), M.dark, P[1] + 0.12, 7.62, 0.15);
  for (const [x, z] of [[N[0] - 0.12, -0.4], [N[0] - 0.12, -12.0], [N[1] + 0.12, -0.4], [N[1] + 0.12, -12.0]]) tubo(V(x, 0.1, z), V(x, NE - 0.1, z), 0.05, M.dark);

  /* ================= STAFF ROOM ================= */
  // hastial blanco de la entrada: puerta doble de madera en arco de medio punto con abanico vidriado, escalones de ladrillo (#87, #86, #308)
  const fS = wall(SP[0], SP[3], SP[1], SP[3], 0, 1), uC = SPC - SP[0], D0 = 0.6, YS = 2.75, RA = 0.65;
  hueco(fS, uC - RA, uC + RA, D0, YS + RA);
  rejilla(fS, uC, 5.3, 5.85, 0.22);
  lbox('dark', fS, uC - 0.1, uC + 0.1, YS + RA + 0.32, YS + RA + 0.5, 0, 0.14);                         // farol
  for (const s of [-1, 1]) lbox('brick', fS, uC + s * (RA + 0.12) - 0.13, uC + s * (RA + 0.12) + 0.13, YS - 0.1, YS + 0.05, 0, 0.07);   // ladrillos del arranque
  lbox('glassOff', fS, uC + RA + 0.4, uC + RA + 0.75, 1.9, 2.05, 0, 0.02);                              // cartel azul "Staff Room"
  // ventanas negras de las alas a los dos lados del hastial (#87) y del costado del saliente (#311)
  const fSL = wall(SL[0], SL[3], SL[1], SL[3], 0, 1), uSL = x => x - SL[0];
  ventanaT(fSL, uSL(-12.5)); ventanaT(fSL, uSL(-3.1));
  const izSP = wall(SP[0], SP[3], SP[0], SP[2], -1, 0); ventanaT(izSP, 1.15, 0.6);
  // hastial del extremo izquierdo con ventanal negro (#311)
  const izSL = wall(SL[0], SL[3], SL[0], SL[2], -1, 0); ventanaT(izSL, 4.8, 2.0, 0.8, 1.5, [3, 2]);
  rejilla(izSL, (SL[3] - SL[2]) / 2, 5.6, 6.1, 0.22);
  // espalda y tramo de la derecha (sin fotos: ventanas como las del plano)
  const atSL = wall(SL[1], SL[2], SL[0], SL[2], 0, -1); for (const x of [-11, -7, -3, 2]) ventanaT(atSL, SL[1] - x);
  const fSD = wall(SD[0], SD[3], SD[1], SD[3], 0, 1); ventanaT(fSD, 2.5); ventanaT(fSD, 5.8);
  const deSD = wall(SD[1], SD[3], SD[1], SD[2], 1, 0); ventanaT(deSD, 2.7);
  const atSD = wall(SD[1], SD[2], SD[0], SD[2], 0, -1); ventanaT(atSD, 2.5); ventanaT(atSD, 6);

  cuerpo(ST, SL[0], SL[1], 0, SE, SL[2], SL[3], { sinEste: true });
  box(ST, SL[1] - 0.01, SL[1], 0, SE, SD[3], SL[3]);                                                    // pared corta entre la nave y el tramo de la derecha
  cuerpo(ST, SD[0], SD[1], 0, SE, SD[2], SD[3], { sinOeste: true });
  cuerpo(ST, SP[0], SP[1], 0, SPE, SP[2], SP[3], { sinFondo: true });
  vanoArco(fS, uC - RA, uC + RA, D0, YS, RA, { wall: ST, reveal: ST, depth: 0.3 });
  // puerta: dos hojas de madera, travesaño y abanico vidriado con un parante
  lbox('wood', fS, uC - RA, uC + RA, D0, YS, -0.3, -0.25);
  lbox('frame', fS, uC - 0.02, uC + 0.02, D0, YS + RA - 0.05, -0.25, -0.2); lbox('frame', fS, uC - RA, uC + RA, YS - 0.04, YS + 0.04, -0.25, -0.2);
  { const pts = arco(uC - RA, uC + RA, YS, RA), Q = (u, y) => lp(fS, u, y, -0.27);
    for (let i = 0; i < pts.length - 1; i++) face('glassOff', [Q(uC, YS), Q(...pts[i + 1]), Q(...pts[i])]); }
  gable(SL[0], SL[1], SL[2], SL[3], SE, SR_, { eje: 'x', wall: ST, ov: 0.45, ovGable: 0.3 });
  gable(SD[0], SD[1], SD[2], SD[3], SE, SDR, { eje: 'x', wall: ST, sinOeste: true, ov: 0.4, ovGable: 0.3 });
  gable(SP[0], SP[1], -21.0, SP[3], SPE, SPR, { eje: 'z', wall: ST, sinFondo: true, ov: 0.35, ovGable: 0.3, canaleta: false });
  for (const X of [SP[0] - 0.35, SP[1] + 0.35]) tubo(V(X, SPE - 0.43, SL[3] + 0.4), V(X, SPE - 0.43, SP[3] + 0.3), 0.09, M.dark);
  canto('z', SP[3], SP[0], SP[1], SPE, SPR, 1); canto('x', SL[0], SL[2], SL[3], SE, SR_, -1); canto('x', SD[1], SD[2], SD[3], SE, SDR, 1);
  // escalones de ladrillo con muretes a los lados (#87)
  for (let i = 0; i < 4; i++) box('brick', SPC - 0.8, SPC + 0.8, 0, D0 * (4 - i) / 4, SP[3] + i * 0.3, SP[3] + (i + 1) * 0.3);
  for (const s of [-1, 1]) { const x0 = SPC + s * 0.8 + (s < 0 ? -0.24 : 0);
    box('brick', x0, x0 + 0.24, 0, D0 + 0.3, SP[3], SP[3] + 0.8); box('brick', x0, x0 + 0.24, 0, D0 - 0.05, SP[3] + 0.8, SP[3] + 1.25); }
  box(ST, SPC + 1.75, SPC + 2.75, 0, 0.75, SP[3], SP[3] + 0.45); box('dark', SPC + 1.85, SPC + 2.65, 0.08, 0.65, SP[3] + 0.45, SP[3] + 0.47);   // gabinete del aire (#87)
  // chimenea de ladrillo detrás del hastial (#308)
  box('brick', SPC + 0.8, SPC + 1.4, 5.6, 7.75, -21.6, -21.0); box('brick', SPC + 0.72, SPC + 1.48, 7.75, 7.88, -21.68, -20.92);
  for (const [x, z] of [[SL[0] + 0.12, SL[3] + 0.12], [SP[0] - 0.1, SP[3] - 0.1], [SP[1] + 0.1, SP[3] - 0.1]]) tubo(V(x, 0.1, z), V(x, SE - 0.1, z), 0.05, M.dark);

  const edificio = K.armar(scene);

  /* ---------- entorno: plaza de baldosas frente al porche, césped con caminos de lajas, árboles ---------- */
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 22, 9, XC + 2, P[3] + 4.3, 0.02, 'adoquin');                                // plaza de baldosas (#89, #119, #600)
  K.camino(scene, N[1] + 0.6, P[3], N[1] + 0.6, -19, 1.8, K.TX.pave, 'adoquin');                        // vereda del lado derecho (#120)
  K.camino(scene, SPC, SP[3] + 1.25, SPC, -4, 1.1, K.TX.concrete, 'laja');                              // lajas hasta la puerta del Staff Room (#87, #308)
  K.camino(scene, -22, -6, N[0] - 0.2, -2.5, 1.0, K.TX.concrete, 'laja');
  for (const [x, z, r] of [[-2.4, -2.5, .7], [-2.5, -5, .9], [-2.4, -8, .6], [-2.6, -11, .8], [-2.4, -14, .7], [P[0] - 0.6, 1.2, .5], [-4.0, -14.6, 1.1],
    [-12.6, -16.8, .5], [-10.2, -14.7, .45], [-5.3, -14.6, .4], [7.2, -1, .6], [7.0, -6, .5]]) K.arbusto(scene, x, z, r);
  K.arbol(scene, -17, -13, 7, 3);                                                                       // arbolito frente al hastial del extremo (#311)
  K.arbol(scene, -2.5, -15.5, 6, 2.8);                                                                  // arbusto alto rojizo a la derecha del hastial (#87)
  K.cedro(scene, -24, -18, 19, 6.5);                                                                    // cedro grande (#308)
  K.arbol(scene, -26, 14, 16, 8); K.arbol(scene, 18, -30, 18, 9); K.arbol(scene, -12, -36, 17, 9); K.arbol(scene, 23, -8, 14, 7);

  return {
    titulo: 'Sixth Form', edificio,
    sub: 'Sixth Form (antiguo salón de actos) y la sala de profesores pegada atrás. Armado por código desde el contorno, el plano y las fotos 2021-2026. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [XC, 1.5, 13], t: [XC, 3.9, 0], fov: 55, foto: 'sixth-b37' },
      staff: { nombre: 'Staff Room', p: [-15.5, 1.6, -3.5], t: [-7.2, 3.0, -16], fov: 50, foto: 'sixth-b34' },
      izquierda: { nombre: 'Costado izquierdo', p: [-11, 1.7, 7], t: [0, 3.0, -8], fov: 55 },
      derecha: { nombre: 'Costado derecho', p: [17, 1.7, 3], t: [4, 3.2, -10], fov: 55 },
      atras: { nombre: 'Atrás', p: [6, 9, -46], t: [0, 3, -20], fov: 45 },
      dron: { nombre: 'Dron', p: [24, 30, 26], t: [-2, 1, -10], fov: 45 },
      techo: { nombre: 'Techo', p: [0, 48, -8], t: [0, 0, -10], fov: 50 },
    },
  };
}
