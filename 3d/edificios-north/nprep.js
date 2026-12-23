// Prep (Primaria, 1990), North Campus: cuatro alas de aulas de ladrillo visto a 45 grados, un cuerpo central con dos techos de tejas
// de ocho lados (Prep Hall, alargado, y hall de acceso) con lucernario de vidrio, y un frente de placas grises con franjas rojas y atrio de tejas.
// Fuentes: planos "Edificio Primaria" (primaria.dwg: techos, cortes A-A y B-B, fachada; primaria-plantas.dwg: solo contorno y aberturas
// exteriores) y fotos prep-fachada, prep-contrafrente (hoy y años 90), prep-desde-cancha-90s, covered-way-2003, aerea-north, kinder-aerea, ogfield-aerea.
// Ejes: +x = este, +z = sur (como el mapa, giro 0). Origen = centro del Prep Hall. y = 0 es la vereda (+0,30 del plano).
// Alturas: planta alta 3,80; azotea 7,20; pretil 8,00; aleros de los octógonos 8,25; punta de los lucernarios 11,3 y 12,0.
// Ajuste: el largo del atrio (11,0 m) sale de la foto y del satelital; en los planos figura 9,6 (plantas) y 13,9 (techos).
// Estado actual: toldos verdes y curva azul. El tanque de agua de las fotos de los 90 no se dibuja (ya no está en las aéreas de hoy).
// Supuestos (sin foto): cierre entre las alas noroeste y norte, paso vidriado del oeste, cara oeste del bloque de placas, y que siga en pie
// el muro bajo con ventanas del lado del Kinder (solo se ve en la foto de los 90).
export default function ({ K, THREE, scene }) {
  const { M, V, lbox, lp, win, puerta, hueco, tunel, tubo, contorno, muro, losa, azotea, face, add, cumbrera } = K;
  K.tono('brick', { ladrillo: ['#A9583F', '#B5654A', '#9A4E38', '#BE7053', '#8E4633'], mortero: '#B79A86', blender: {} });
  K.tono('roof', { tejas: ['#94513B', '#A35E46', '#824633', '#AE6B50', '#774030', '#9B5A44'], fondo: '#3a231b', blender: {} });
  const mat = (n, o) => { M[n] = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9, ...o, name: n }); };
  // placas de piedra gris de 30 cm, manchadas por la lluvia
  { const s = 256, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.fillStyle = '#7d776c'; g.fillRect(0, 0, s, s);
    const n = 8, b = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `hsl(${K.R(36, 46)},${K.R(8, 15)}%,${K.R(62, 73)}%)`; g.fillRect(i * b + 1, j * b + 1, b - 2, b - 2); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(60,55,45,${K.R(.03, .12)})`; g.fillRect(K.R(0, s), K.R(0, s), K.R(1, 4), K.R(1, 6)); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.m = 2.4; mat('placa', { map: t }); }
  mat('rojo', { color: 0x7E352D }); mat('franja', { color: 0x6B3029, roughness: 0.75 }); mat('crema', { color: 0xDDD4B4 }); mat('azul', { color: 0x223F86, roughness: 0.8 });
  mat('toldo', { color: 0x1F7F5C, roughness: 0.8 }); mat('lucernario', { color: 0x7F969E, roughness: 0.2, metalness: 0.45 }); mat('techoBlanco', { color: 0xDEDDD8 }); mat('hormigon', { color: 0xB9B5A8 });

  // puntos del plano (metros del DWG) a la receta: el plano está dibujado a 45 grados. T = planta de techos, B = planta baja
  const q = Math.SQRT1_2, T = (X, Y) => [(X - Y) * q + 33.55, 79.37 - (X + Y) * q], B = (X, Y) => T(X - 45.58, Y + 49.95);
  const AZ = 7.2, PR = 8.0;   // azotea y pretil

  // ventana blanca con parantes y travesaños a medida (fracciones del ancho y del alto)
  function vent(w, u, y, a, h, vs, hs, o = {}) {
    const f = o.frame || 'white', d = o.depth || 0.16;
    win(w, u, y, a, h, { frame: f, reveal: o.reveal || 'white', sash: false, sill: false, depth: d, blinds: o.blinds, glass: o.glass });
    for (const k of vs) lbox(f, w, u - a / 2 + a * k - 0.035, u - a / 2 + a * k + 0.035, y, y + h, -d + 0.03, -d + 0.09);
    for (const k of hs) lbox(f, w, u - a / 2, u + a / 2, y + h * k - 0.035, y + h * k + 0.035, -d + 0.03, -d + 0.09);
  }
  // marco blanco grueso alrededor (las ventanas de aula)
  function marco(w, u, y, a, h, e = 0.13, k = 'white') {
    lbox(k, w, u - a / 2 - e, u + a / 2 + e, y + h, y + h + e, -0.02, 0.035); lbox(k, w, u - a / 2 - e, u + a / 2 + e, y - e, y, -0.02, 0.06);
    lbox(k, w, u - a / 2 - e, u - a / 2, y, y + h, -0.02, 0.035); lbox(k, w, u + a / 2, u + a / 2 + e, y, y + h, -0.02, 0.035);
  }
  const aula = (w, u, a = 2.3, y = 1.15, h = 2.15) => { vent(w, u, y, a, h, a > 1.6 ? [0.24, 0.76] : [0.5], [0.24, 0.74]); marco(w, u, y, a, h); };
  // guarda de ladrillo saliente con tres dados de piedra (laterales de las alas)
  function guarda(w, u0, u1, y) {
    lbox('brick', w, u0, u1, y, y + 0.08, 0, 0.06); lbox('brick', w, u0 + 0.25, u1 - 0.25, y + 0.2, y + 0.28, 0, 0.06);
    const c = (u0 + u1) / 2; for (const d of [-0.8, 0, 0.8]) lbox('stone', w, c + d - 0.12, c + d + 0.12, y - 0.02, y + 0.2, 0, 0.07);
  }

  // ---------- alas de aulas: 15 x 10,3 m, con terraza al frente, planta alta retirada y toldo ----------
  // izq/der (mirando de afuera): 'ancha', 'angosta' o nada = ventana de planta baja del lateral; dIzq/dDer: el chaflán da afuera y tiene ventanas
  function ala([ox, oz], [nx, nz], o) {
    const tx = nz, tz = -nx, P = (a, b) => [ox + tx * a - nx * b, oz + tz * a - nz * b], Q = 1.95, W = 2.35, AT = 4.45;
    const pb = [P(0, 0), P(15, 0), P(15, 6.8), P(11.46, 10.3), P(3.54, 10.3), P(0, 6.8)], [f, d, cd, , ci, i] = contorno(pb);
    for (const u of [2.2, 5.35, 9.6, 12.8]) aula(f, u);
    if (o.der) aula(d, o.der === 'ancha' ? 2.2 : 1.65, o.der === 'ancha' ? 2.3 : 1.2);
    if (o.izq) aula(i, i.L - (o.izq === 'ancha' ? 2.2 : 1.65), o.izq === 'ancha' ? 2.3 : 1.2);
    for (const [w, si] of [[cd, o.dDer], [ci, o.dIzq]]) if (si) { aula(w, w.L / 2, 2.2); if (si === 2) aula(w, w.L / 2, 1.9, 4.75, 1.95); }
    muro('brick', f, -0.3, AT); muro('brick', cd, -0.3, PR); muro('brick', ci, -0.3, PR);
    muro('brick', d, -0.3, AT, 0, Q); muro('brick', d, -0.3, PR, Q); muro('brick', i, -0.3, PR, 0, i.L - Q); muro('brick', i, -0.3, AT, i.L - Q);
    // terraza: piso, cara interior de la baranda de mampostería, remate y cornisa de ladrillo
    losa('hormigon', [P(0.3, 0.3), P(14.7, 0.3), P(14.7, W), P(0.3, W)], 3.8);
    lbox('brick', f, 0, 15, AT - 0.02, AT, -0.3, 0.1); lbox('brick', f, 0.3, 14.7, 3.8, AT, -0.32, -0.3); lbox('brick', f, -0.08, 15.08, AT - 0.42, AT - 0.3, 0, 0.09); lbox('brick', f, -0.1, 15.1, AT - 0.14, AT, 0, 0.13);
    for (const [w, a, b] of [[d, 0, Q], [i, i.L - Q, i.L]]) { lbox('brick', w, a, b, 3.8, AT, -0.3, 0); lbox('brick', w, a, b, AT - 0.42, AT - 0.3, 0, 0.09); lbox('brick', w, a, b, AT - 0.14, AT, 0, 0.13); }
    // canto de los laterales altos, que avanzan 40 cm sobre el plano de las ventanas
    lbox('brick', d, Q, W + 0.05, 3.8, PR, -0.3, 0); lbox('brick', i, i.L - W - 0.05, i.L - Q, 3.8, PR, -0.3, 0);
    if (o.gDer !== false) { guarda(d, 3.0, 6.3, 7.3); guarda(d, 3.0, 6.3, 4.1); } if (o.gIzq !== false) { guarda(i, i.L - 6.3, i.L - 3.0, 7.3); guarda(i, i.L - 6.3, i.L - 3.0, 4.1); }
    // planta alta retirada: columnas y dinteles crema, ventanas con parasol inclinado, y banda roja arriba
    const [v] = contorno([P(0.3, W), P(14.7, W)], true);
    for (const a of [2.18, 5.4, 9.7, 12.88]) { const u = a - 0.3;
      vent(v, u, 3.95, 2.35, 2.75, [0.5], [0.33, 0.7], { reveal: 'crema', depth: 0.2 });
      face('crema', [lp(v, u - 1.17, 5.95, 0.02), lp(v, u + 1.17, 5.95, 0.02), lp(v, u + 1.17, 5.72, 0.5), lp(v, u - 1.17, 5.72, 0.5)]); }
    muro('crema', v, 3.8, 7.05);
    for (const u of [0.35, 3.49, 7.24, 11.0, 14.05]) lbox('crema', v, u - 0.19, u + 0.19, 3.8, 6.9, 0, 0.3); lbox('crema', v, 0, v.L, 6.75, 7.1, 0, 0.32);
    lbox('rojo', v, 0, v.L, 7.1, PR - 0.04, -0.2, 0.1);
    const tol = [lp(v, 0.05, 7.0, 0.34), lp(v, v.L - 0.05, 7.0, 0.34), lp(v, v.L - 0.05, 6.1, 2.1), lp(v, 0.05, 6.1, 2.1)]; face('toldo', [tol[3], tol[2], tol[1], tol[0]]);
    lbox('toldo', v, 0.05, v.L - 0.05, 5.9, 6.1, 2.07, 2.1); for (const u of [0.1, 4.8, 9.6, v.L - 0.1]) tubo(lp(v, u, 5.6, 0.1), lp(v, u, 6.08, 2.08), 0.025, M.white, 5);
    // azotea blanca con pretil
    azotea('brick', [P(0, W), P(15, W), P(15, 6.8), P(11.46, 10.3), P(3.54, 10.3), P(0, 6.8)], AZ, PR - AZ, { piso: 'techoBlanco', remate: 'techoBlanco', esp: 0.28 });
  }
  ala(T(27.66, 98.6), [-q, -q], { izq: 'angosta', der: 'ancha', gIzq: false });                       // noroeste
  ala(T(46.14, 98.6), [-q, -q], { izq: 'ancha', der: 'angosta', dIzq: 2, gDer: false });              // norte
  ala(T(58.62, 71.14), [q, -q], { der: 'ancha', dDer: 2 });                                          // noreste (lado Kinder)
  ala(T(25.83, 53.34), [q, q], { izq: 'ancha', dIzq: 1 });                                           // sudeste

  // ---------- cuerpo central: azotea y cierres entre alas ----------
  // curva cóncava del contrafrente: cuatro paños con ventana y puerta, hoy pintada de azul
  const XC = 5.2, RA = 4.03, ZC = -13.69, a0 = 0.132, av = 0.385, af = (Math.PI - 2 * a0 - 4 * av) / 5, ang = [a0]; for (let i = 0; i < 9; i++) ang.push(ang[i] + (i % 2 ? av : af));
  const arco = r => ang.map(t => [XC + r * Math.cos(t), ZC + r * Math.sin(t)]), alto = arco(RA), bajo = arco(RA + 0.4);
  contorno(alto, true).forEach((w, i) => {
    if (i % 2) { const u = w.L / 2; vent(w, u, 4.75, 1.0, 1.6, [], [0.27], { reveal: 'dark', depth: 0.14 }); hueco(w, u - 0.74, u - 0.5, 4.75, 6.35); hueco(w, u + 0.5, u + 0.74, 4.75, 6.35); lbox('dark', w, u - 0.74, u - 0.5, 4.75, 6.35, -0.14, -0.1); lbox('dark', w, u + 0.5, u + 0.74, 4.75, 6.35, -0.14, -0.1); }
    muro('azul', w, 2.95, 6.75); lbox('azul', w, -0.04, w.L + 0.04, 6.7, 7.62, -0.25, 0.22); lbox('techoBlanco', w, -0.05, w.L + 0.05, 7.62, 7.68, -0.3, 0.25);
  });
  contorno(bajo, true).forEach((w, i) => {
    if (i % 2) { const u = w.L / 2; puerta(w, u, 1.0, 2.35, 0.06, { key: 'white', reveal: 'white', depth: 0.12, vidrio: false });
      lbox('glassOff', w, u - 0.4, u + 0.4, 1.25, 2.3, -0.12, -0.1); lbox('glassOff', w, u - 0.4, u + 0.4, 0.2, 1.05, -0.12, -0.1);
      for (const s of [-1, 1]) { const c = u + s * 0.64; lbox('white', w, c - 0.13, c + 0.13, 0.06, 2.41, 0, 0.03); for (const y of [0.15, 0.72, 1.3, 1.87]) lbox('glassOff', w, c - 0.09, c + 0.09, y, y + 0.47, 0.03, 0.04); } }
    muro('azul', w, -0.3, 3.0);
  });
  losa('azul', [...alto, ...bajo.slice().reverse()], 2.96); losa('hormigon', [...bajo, [XC - 4, ZC], [XC + 4, ZC]], 0.05);

  // paredes entre alas (de la azotea al piso)
  const OCT = [[1307, 1280], [1425, 1280], [1541, 1164], [1541, 1052], [1413, 935], [1296, 935], [1180, 1052], [1180, 1164]].map(([a, b]) => T(a / 32.727 + 3, (1603 - b) / 32.727 + 52));
  const D3 = T(40.8, 60.13), C6 = T(52.1, 74.67), C5 = T(55.62, 71.14);
  const ZF = 13.75, ZE = 8.0, L0 = -20.8, L1 = -10.0, R0 = 1.0, R1 = 6.73;
  const chapa = (p, r, k, y = 7.65) => { const [w] = contorno([p, r], true); return { w, fin: () => { muro(k, w, -0.3, y); lbox('techoBlanco', w, 0, w.L, y, y + 0.06, -0.3, 0.05); } }; };
  // noroeste-norte (depósito) y paso vidriado del oeste
  chapa(T(31.18, 96.05), T(27.66, 96.05), 'brick').fin();
  { const c = chapa(T(15.4, 89.0), T(13.55, 87.15), 'rojo'); for (const y of [0.2, 3.95]) vent(c.w, c.w.L / 2, y, 1.9, 2.6, [0.5], [0.7]); c.fin(); }
  // paños rojos con ventanita, a los dos lados del hall de acceso (foto desde la cancha)
  { const c = chapa(D3, OCT[0], 'rojo', 8.0); vent(c.w, c.w.L / 2, 5.55, 1.5, 0.75, [0.5], []); marco(c.w, c.w.L / 2, 5.55, 1.5, 0.75, 0.08); c.fin(); }
  { const c = chapa([OCT[3][0] - 0.25, OCT[3][1] - 0.25], C5, 'rojo', 8.0); vent(c.w, c.w.L / 2, 5.55, 1.5, 0.75, [0.5], []); marco(c.w, c.w.L / 2, 5.55, 1.5, 0.75, 0.08); c.fin(); }
  // entrante gris entre el frente y el ala sudeste
  { const c = chapa([R1, ZF - 0.45], [9.6, ZF - 0.45], 'hormigon', 7.3); vent(c.w, 1.3, 4.5, 1.5, 1.5, [0.5], [0.7]); vent(c.w, 1.3, 1.0, 1.5, 1.6, [0.5], [0.7]); c.fin(); }
  losa('techoBlanco', [T(12.5, 88.4), [L1, ZE], [R1, ZE], [R1, ZF - 0.5], [9.6, ZF - 0.5], T(29.3, 63.7), T(37.2, 63.7), D3, OCT[0], OCT[3], C5, C6, T(48.32, 82.6), ...alto, T(42.6, 88.3), T(34.7, 88.3), T(31.18, 91.8), T(31.18, 96.0), T(27.66, 96.0), T(27.66, 91.8), T(24.1, 88.3), T(16.2, 88.3), T(15.4, 89.0), T(13.55, 87.15)], AZ);

  // ---------- frente: dos bloques de placas grises con franjas rojas ----------
  const FR = [0.68, 2.2, 2.84, 4.36, 5.87, 6.44];
  function placas(w, a = 0, b = w.L, y1 = PR) {
    muro('placa', w, -0.3, y1, a, b);
    for (const y of FR) { let u = a; const cortes = (w.libre || []).filter(h => h.y0 < y + 0.05 && h.y1 > y + 0.05).sort((p, r) => p.lo - r.lo); for (const h of cortes) { if (h.lo > u) lbox('franja', w, u, h.lo, y, y + 0.1, 0, 0.03); u = Math.max(u, h.hi); } if (u < b) lbox('franja', w, u, b, y, y + 0.1, 0, 0.03); }
    for (const u of [a, b]) lbox('franja', w, u === a ? a : b - 0.13, u === a ? a + 0.13 : b, -0.3, y1, 0, 0.035); lbox('franja', w, a - 0.03, b + 0.03, y1 - 0.12, y1 + 0.02, 0, 0.05);
  }
  { const bi = [[L0, ZF], [L1, ZF], [L1, ZE], [L0, ZE]], [f, d, , o] = contorno(bi);
    for (const u of [f.L - 3.9, f.L - 7.0]) for (const y of [2.32, 5.98]) vent(f, u, y, 0.9, 0.42, [0.5], [], { depth: 0.12, reveal: 'franja', blinds: false });
    placas(f); placas(d); placas(o); lbox('white', f, f.L - 5.55, f.L - 5.37, 0, PR, 0.03, 0.15);
    azotea('placa', bi, AZ, PR - AZ + 0.02, { piso: 'techoBlanco', remate: 'techoBlanco' }); }
  { const bd = [[R0, ZF], [R1, ZF], [R1, ZE], [R0, ZE]], [f, d, , o] = contorno(bd);
    for (const y of [0.78, 4.42]) { vent(f, 2.67, y, 2.8, 1.95, [0.333, 0.667], [0.22, 0.78], { depth: 0.12 }); marco(f, 2.67, y, 2.8, 1.95, 0.06); }
    placas(f); placas(d); placas(o);
    azotea('placa', bd, AZ, PR - AZ + 0.02, { piso: 'techoBlanco', remate: 'techoBlanco' }); }

  // ---------- atrio: faldón de tejas, tres columnas blancas, escalera y puerta de entrada ----------
  { const zf = 10.0, YE = 4.08, YT = 7.45, ZA = ZF + 0.45, [fo] = contorno([[L1, zf], [R0, zf]], true);
    puerta(fo, 7.72, 2.5, 2.35, 0.15, { key: 'white', reveal: 'white', depth: 0.12, vidrio: false });
    for (const [a, b] of [[-1.2, -0.86], [-0.76, -0.06], [0.06, 0.76], [0.86, 1.2]]) { lbox('glassOff', fo, 7.72 + a, 7.72 + b, 0.32, 1.02, -0.12, -0.09); lbox('glassOff', fo, 7.72 + a, 7.72 + b, 1.12, 2.02, -0.12, -0.09); lbox('glassOff', fo, 7.72 + a, 7.72 + b, 2.12, 2.42, -0.12, -0.09); }
    muro('rojo', fo, -0.3, 6.4);
    losa('hormigon', [[L1, zf], [R0, zf], [R0, ZA + 0.15], [L1, ZA + 0.15]], 0.15); K.box('hormigon', L1, R0, -0.1, 0.15, ZA + 0.1, ZA + 0.15, { notop: true });
    // tejas, banda roja alta y canaleta
    face('roof', [V(L1, YE, ZA), V(R0, YE, ZA), V(R0, YT, ZE), V(L1, YT, ZE)]); face('franja', [V(L1, YE - 0.12, ZA), V(R0, YE - 0.12, ZA), V(R0, YT - 0.12, ZE), V(L1, YT - 0.12, ZE)]);
    K.box('rojo', L1, R0, YT - 0.3, 7.8, ZE - 0.3, ZE + 0.02); K.box('techoBlanco', L1, R0, 7.8, 7.86, ZE - 0.35, ZE + 0.06); tubo(V(L1 - 0.12, YE - 0.02, ZA + 0.04), V(R0 + 0.12, YE - 0.02, ZA + 0.04), 0.08, M.lead);
    K.box('franja', L1, R0, 3.55, 3.85, ZA - 1.08, ZA - 0.82); for (let x = L1 + 0.85; x < R0; x += 2.275) K.box('franja', x - 0.09, x + 0.09, 3.7, 3.95, zf, ZA - 0.1);
    for (const u of [0.84, 5.39, 9.94]) { const x = L1 + u, z = ZA - 0.95, cil = (r, y0, y1, m) => add(new THREE.CylinderGeometry(r, r, y1 - y0, 20), M[m], x, (y0 + y1) / 2, z); cil(0.2, 0.5, 3.22, 'white'); cil(0.15, 3.22, 3.56, 'white'); cil(0.21, 0.15, 0.5, 'dark'); }
    // escalera al costado, con descanso y baranda blanca
    const zs0 = zf + 0.05, zs1 = 12.0, n = 8, X1 = L1 + 1.5, paso = 0.3, h = 0.165; K.box('hormigon', L1, X1, 0.1, 0.15 + n * h, zs0, zs1);
    for (let i = 0; i < n - 1; i++) K.box('hormigon', X1 + i * paso, X1 + (i + 1) * paso, 0.1, 0.15 + (n - 1 - i) * h, zs0, zs1);
    const yb = 0.15 + n * h, xb = X1 + (n - 1) * paso; for (const k of [0.5, 0.9]) { tubo(V(L1, yb + k, zs1 - 0.06), V(X1, yb + k, zs1 - 0.06), 0.025, M.white, 6); tubo(V(X1, yb + k, zs1 - 0.06), V(xb, 0.3 + k, zs1 - 0.06), 0.025, M.white, 6); }
    for (const [x, y] of [[L1 + 0.1, yb], [X1, yb], [(X1 + xb) / 2, (yb + 0.3) / 2], [xb, 0.15]]) tubo(V(x, y, zs1 - 0.06), V(x, y + 1.0, zs1 - 0.06), 0.03, M.white, 6);
    // cuadros oscuros y macetas a los lados de la puerta
    lbox('dark', fo, 4.4, 5.9, 1.15, 2.4, 0.01, 0.05); for (const u of [5.95, 9.4]) add(new THREE.CylinderGeometry(0.26, 0.2, 0.5, 12), M.hormigon, L1 + u, 0.4, zf + 1.2); }
  // mástiles con su base escalonada, frente al bloque derecho, y la antena de la azotea
  for (const [e, y] of [[0, 0.16], [0.25, 0.32], [0.5, 0.48]]) K.box('hormigon', R0 + 0.1 + e, R0 + 3.3 - e, 0, y, ZF + 1.3 + e, ZF + 3.1 - e);
  for (const x of [1.15, 2.35]) tubo(V(R0 + x, 0.4, ZF + 2.2), V(R0 + x, 9.6, ZF + 2.2), 0.04, M.white, 8);
  tubo(V(L1 + 1.6, AZ, ZE - 1.2), V(L1 + 1.6, 13.4, ZE - 1.2), 0.035, M.lead, 6);

  // ---------- Prep Hall: techo de tejas de ocho lados con lucernario ----------
  // techo: del alero (ocho puntos) a un rectángulo de lx por lz; arriba, banda y vidrio a cuatro aguas con cumbrera de largo 2 r
  function octogono(cx, cz, pts, lx, lz, y0, y1, yg, yr, r) {
    const P = i => V(cx + pts[i][0], y0, cz + pts[i][1]), L = [V(cx + lx, y1, cz + lz), V(cx + lx, y1, cz - lz), V(cx - lx, y1, cz - lz), V(cx - lx, y1, cz + lz)];   // esquinas SE, NE, NO, SO
    // pts: sur-este, este-sur, este-norte, norte-este, norte-oeste, oeste-norte, oeste-sur, sur-oeste
    for (let k = 0; k < 4; k++) { const a = P(2 * k), b = P(2 * k + 1), c = P((2 * k + 2) % 8); face('roof', [a, b, L[k]]); face('roof', [b, c, L[(k + 1) % 4], L[k]]); cumbrera(a, L[k]); cumbrera(b, L[k]); }
    const nz = pts.map(([x, z]) => [cx + x, cz + z]); contorno([nz[7], nz[0], nz[1], nz[2], nz[3], nz[4], nz[5], nz[6]]).forEach(w => lbox('crema', w, 0, w.L, y0 - 0.12, y0 - 0.02, -0.4, 0.02));
    K.box('hormigon', cx - lx, cx + lx, y1 - 0.15, yg, cz - lz, cz + lz); const e = 0.32, X = lx + e, Z = lz + e;
    const s = [V(cx - X, yg, cz + Z), V(cx + X, yg, cz + Z), V(cx + X, yg, cz - Z), V(cx - X, yg, cz - Z)], c0 = V(cx - r, yr, cz), c1 = V(cx + r, yr, cz);
    face('lucernario', r ? [s[0], s[1], c1, c0] : [s[0], s[1], c1]); face('lucernario', [s[1], s[2], c1]); face('lucernario', r ? [s[2], s[3], c0, c1] : [s[2], s[3], c0]); face('lucernario', [s[3], s[0], c0]);
    K.box('lead', cx - X, cx + X, yg - 0.07, yg, cz - Z, cz + Z);
    const vara = (a, b, g = 0.03) => tubo(a, b, g, M.lead, 5); for (const [a, b] of [[s[0], c0], [s[1], c1], [s[2], c1], [s[3], c0]]) vara(a, b, 0.045); if (r) vara(c0, c1, 0.045);
    const N = Math.round(2 * X / 0.95); for (let i = 1; i < N; i++) { const x = -X + 2 * X * i / N, t = Math.min(1, (X - Math.abs(x)) / (X - r)); for (const z of [1, -1]) vara(V(cx + x, yg, cz + z * Z), V(cx + x, yg + (yr - yg) * t, cz + z * Z * (1 - t))); }
    const N2 = Math.round(2 * Z / 0.95); for (let i = 1; i < N2; i++) { const z = -Z + 2 * Z * i / N2, t = 1 - Math.abs(z) / Z; for (const x of [1, -1]) vara(V(cx + x * X, yg, cz + z), V(cx + x * (X - (X - r) * t), yg + (yr - yg) * t, cz + z)); }
  }
  const G = [[6.65, 5.3], [9.45, 2.5], [9.45, -2.5], [6.65, -5.3], [-6.65, -5.3], [-9.45, -2.5], [-9.45, 2.5], [-6.65, 5.3]];
  contorno([7, 0, 1, 2, 3, 4, 5, 6].map(i => G[i].map(v => v * 0.95))).forEach(w => muro('crema', w, AZ, 8.2));
  octogono(0, 0, G, 6.4, 2.5, 8.25, 9.75, 10.1, 11.4, 4.1);

  // ---------- hall de acceso: ventanal facetado al este, con las dos puertas en los chaflanes ----------
  { const cx = 17.6, cz = 0.42, a = 2.5, r = 5.3, pts = [[a, r], [r, a], [r, -a], [a, -r], [-a, -r], [-r, -a], [-r, a], [-a, r]], w8 = contorno([7, 0, 1, 2, 3, 4, 5, 6].map(i => [cx + pts[i][0], cz + pts[i][1]]));
    const [s, se, e, ne, n, , o] = w8, FIL = [[3.5, 4.45], [4.85, 5.85], [6.3, 7.3]];
    for (const w of w8) { muro('crema', w, 7.3, 8.25); lbox('crema', w, -0.2, w.L + 0.2, 7.62, 8.2, 0, 0.42); }
    void o; muro('rojo', s, -0.3, 7.4); muro('rojo', n, -0.3, 7.4);
    // paño central: cuatro filas de vidrio en marco crema
    vent(e, e.L / 2, 0.45, e.L - 1.0, 2.5, [0.5], [0.35], { frame: 'crema', reveal: 'crema', depth: 0.12, blinds: false });
    for (const [y, y1] of FIL) vent(e, e.L / 2, y, e.L - 1.0, y1 - y, [0.5], [], { frame: 'crema', reveal: 'crema', depth: 0.12, blinds: false });
    muro('crema', e, -0.3, 7.3);
    // chaflanes: vidrio con el borde de abajo inclinado, y muro de ladrillo con la puerta
    for (const [w, der] of [[se, true], [ne, false]]) { const L = w.L, U = u => der ? u : L - u, yi = 4.9, yf = 3.35;   // U(0) = lado de afuera
      puerta(w, L / 2, 2.1, 2.6, 0.1, { key: 'white', reveal: 'white', depth: 0.12, vidrio: false });
      for (const d of [-0.96, -0.36, 0.42]) { const b = d < -0.9 ? 0.5 : d < 0 ? 0.7 : 0.54; lbox('glassOff', w, L / 2 + d, L / 2 + d + b, 0.25, 0.95, -0.12, -0.09); lbox('glassOff', w, L / 2 + d, L / 2 + d + b, 1.05, 2.0, -0.12, -0.09); lbox('glassOff', w, L / 2 + d, L / 2 + d + b, 2.15, 2.6, -0.12, -0.09); }
      muro('brick', w, -0.3, yf); const A = lp(w, U(0), yf, 0), Bq = lp(w, U(L), yf, 0), C = lp(w, U(0), yi, 0); face('brick', der ? [A, Bq, C] : [Bq, A, C]);
      lbox('glassOff', w, 0, L, yf - 0.1, 7.4, -0.16, -0.14); const izq = der ? 0 : L - 0.35;
      for (const u of [0, 1 / 3, 2 / 3, 1]) lbox('crema', w, Math.max(0, L * u - 0.08), Math.min(L, L * u + 0.08), yf, 7.4, -0.14, -0.04); lbox('crema', w, izq, izq + 0.35, yf, 7.4, -0.14, -0.03);
      for (const [y0, y1] of [[4.45, 4.85], [5.85, 6.3], [7.3, 7.6]]) lbox('crema', w, 0, L, y0, y1, -0.14, -0.03);
      const p = lp(w, U(0), yi, 0.02), z = lp(w, U(L), yf, 0.02); tubo(p, z, 0.07, M.crema, 6); }
    for (const w of [se, e, e, ne]) for (const u of [0, w.L]) { const c = lp(w, u, 0, -0.05); if (w === e) tubo(V(c.x, -0.1, c.z), V(c.x, 7.6, c.z), 0.2, M.crema, 10); }
    octogono(cx, cz, [[2.75, 5.75], [5.75, 2.75], [5.75, -2.75], [2.75, -5.75], [-2.75, -5.75], [-5.75, -2.75], [-5.75, 2.75], [-2.75, 5.75]], 2.4, 2.4, 8.25, 9.95, 10.35, 12.0, 0); }

  // ---------- muros bajos de ladrillo a los dos lados del hall (sobre ellos se apoya la galería) ----------
  function bajo2(p, r, huecos) {
    const e = 0.3, [w] = contorno([p, r], true), H = 3.95;
    for (const [u, a, y0, y1, k] of huecos) { hueco(w, u - a / 2, u + a / 2, y0, y1);
      if (k === 'abierto') tunel('brick', w, u - a / 2, u + a / 2, y0, y1, -e, 0); else { lbox(k, w, u - a / 2, u + a / 2, y0, y1, -0.12, -0.08); tunel('brick', w, u - a / 2, u + a / 2, y0, y1, -e, 0); if (k === 'wood') for (let y = y0 + 0.1; y < y1; y += 0.17) lbox('wood', w, u - a / 2, u + a / 2, y, y + 0.05, -0.08, -0.03); } }
    muro('brick', w, -0.3, H); muro('brick', w, -0.3, H, 0, w.L, -e); lbox('stone', w, -0.03, w.L + 0.03, H, H + 0.05, -e - 0.03, 0.03);
    lbox('brick', w, 0, 0.02, -0.3, H, -e, 0); lbox('brick', w, w.L - 0.02, w.L, -0.3, H, -e, 0); return w;
  }
  // lado sudeste (fotos de los 90 y 2003): depósito con cúpulas claras detrás, y tres vanos donde el muro queda suelto
  bajo2(B(88.4, -2.2), B(88.4, 11.9), [[2.1, 1.5, 0.85, 2.5, 'wood'], [4.7, 1.4, 0.05, 2.5, 'abierto'], [7.0, 1.1, 0.9, 2.5, 'dark']]);
  losa('techoBlanco', [B(86.35, 3.4), B(88.2, 3.4), B(88.2, 11.9), B(86.35, 10.1)], 3.4); { const [w] = contorno([B(86.35, 3.4), B(88.2, 3.4)], true); muro('brick', w, -0.3, 3.7); }
  for (let i = 0; i < 5; i++) { const [x, z] = B(87.3, 4.4 + i * 1.35), m = add(new THREE.SphereGeometry(0.55, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.white, x, 3.55, z); m.scale.y = 0.8; add(new THREE.CylinderGeometry(0.58, 0.58, 0.2, 12), M.white, x, 3.47, z); }
  // lado Kinder: sala baja y muro con tres ventanas
  bajo2(B(96.6, 18.9), B(111.6, 18.9), [[1.7, 1.4, 0.05, 2.3, 'wood'], [8.1, 1.5, 0.65, 2.3, 'abierto'], [10.6, 1.55, 0.65, 2.3, 'abierto'], [13.2, 1.55, 0.65, 2.3, 'abierto']]);
  losa('techoBlanco', [B(96.6, 19.2), B(103.1, 19.2), B(103.1, 21.2), B(97.4, 21.2)], 3.4); { const [w] = contorno([B(103.1, 19.2), B(103.1, 21.2)], true); muro('brick', w, -0.3, 3.7); }

  const edificio = K.armar(scene);
  K.plano(scene, K.TX.grass, 300, 300, 0, 0, -0.02, 'pasto');
  return { titulo: 'Prep', edificio, sub: 'North Campus, 1990. Medidas del plano del Edificio Primaria; terminaciones de las fotos.',
    cams: { frente: { nombre: 'Frente', p: [-3.38, 1.2, 33.7], t: [-3.38, 1.6, 13], fov: 44, foto: 'prep-fachada' }, contrafrente: { nombre: 'Contrafrente (años 90)', p: [6.2, 1.7, -47], t: [5.2, 3.6, -9], fov: 38, foto: 'prep-contrafrente-90s' },
      cancha: { nombre: 'Desde la cancha (años 90)', p: [82, 7.5, -4], t: [17, 3.5, -1], fov: 34, foto: 'prep-desde-cancha-90s' }, covered: { nombre: 'Desde la cancha (2003)', p: [98, 1.7, -44], t: [26, 3.4, 0], fov: 32, foto: 'covered-way-2003' },
      cenital: { nombre: 'Vista cenital', p: [4, 78, 2], t: [2, 0, 0], fov: 44, foto: 'aerea-north' }, kinder: { nombre: 'Aérea desde el Kinder', p: [68, 32, -46], t: [4, 3, 0], fov: 34, foto: 'kinder-aerea' },
      sudeste: { nombre: 'Ala sudeste', p: [38, 9, 40], t: [12, 3, 8], fov: 48 }, oeste: { nombre: 'Oeste', p: [-52, 12, 2], t: [-14, 3, 0], fov: 48 }, noroeste: { nombre: 'Noroeste', p: [-30, 12, -44], t: [-8, 3, -8], fov: 48 } } };
}
