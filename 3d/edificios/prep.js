// Prep School: bloques de ladrillo de tres pisos (el oeste de dos) con techos bajos de tejas a cuatro aguas.
// Fuente: planta baja de Matías (fuentes/planos/prep.pdf, cotas en metros; 22,1 px/m en el PDF a 110 dpi).
// Del plano se usa solo el contorno exterior, las aberturas de las fachadas y las cotas generales (no se publica el interior).
// Ejes: x a lo largo del frente largo (oeste -> este del plano), z hacia el frente (abajo del plano = +z).
// Lectura de las fotos (ficha prep.md): el FRENTE es el lado del bloque central que sale hacia el camino, con la galería techada
// (24, 65, 112) y el jardín entre el bloque central y el bloque este (prep-b12 = 64, 30, 541, 560, 561, prep-2): ahí están los
// mástiles, los juegos y el tanque de agua de ladrillo sobre la escalera del bloque central. El bloque este (prep-1 = 546, 585-592)
// está renovado: ladrillo más claro, ventanas anchas de cuatro hojas, arcos rebajados con tímpano blanco en planta baja.
// prep-b14 (66, 605 "shop") NO es el Prep: es el edificio Changing Room / Shop / P.E. Staff, al sur (cad-sobre-mapa.png).
// Galería techada sobre postes verdes del bloque central al camino: la que marcó Diego en Vestigia (18/12); las fotos 24 y 65
// muestran además una fila de postes al medio.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lp, box, cuerpo, win, puerta, spaced, add, lbox, hip, tubo } = K;
  K.tono('brick', { ladrillo: ['#7C3828', '#713223', '#86402C', '#672D1F', '#8E4530', '#783626'], mortero: '#9C9080', blender: { c1: '#823B2A', c2: '#99482F', v0: '#6E3022', v1: '#A6533B', mortero: '#A0947F' } });
  K.tono('roof', { tejas: ['#8E4A3A', '#7F4233', '#9A5442', '#733A2D', '#A05A47', '#86473A'], fondo: '#3a1e16', blender: { c1: '#80432F', c2: '#985240', v0: '#6C3628', v1: '#A65E48', liquen: '#8a7a68' } });
  K.M.stone.color.set('#EDEAE2'); K.M.stone.userData = { c1: '#DCD8CE', c2: '#EEEBE4' };
  // bloque este renovado (prep-1, 585, 589): ladrillo naranja rojizo con junta clara
  M.brick2 = new THREE.MeshStandardMaterial({ map: K.texLadrillo(['#B0604A', '#A65842', '#BB6A52', '#9E523E', '#C07258', '#A95D47'], '#D2C6B6'), roughness: .9, name: 'brick2', side: THREE.DoubleSide });
  M.brick2.userData = { c1: '#A85A44', c2: '#BC6C54', v0: '#94503C', v1: '#C47A60', mortero: '#CFC3B2' };
  // galería de Vestigia: chapa gris verdosa y postes verde oscuro (color plano)
  M.galTecho = new THREE.MeshStandardMaterial({ color: 0x6C7568, roughness: .6, metalness: .3, name: 'galeriaTecho', side: THREE.DoubleSide });
  M.galPoste = new THREE.MeshStandardMaterial({ color: 0x2F4A3A, roughness: .5, name: 'galeriaPoste', side: THREE.DoubleSide });
  // juegos de madera del jardín del frente (64, prep-b12), bloques de vidrio de la escalera de atrás (591)
  M.juegoMadera = new THREE.MeshStandardMaterial({ color: 0x7A4A2C, roughness: .8, name: 'juegoMadera', side: THREE.DoubleSide });
  M.juegoTecho = new THREE.MeshStandardMaterial({ color: 0x8A4630, roughness: .8, name: 'juegoTecho', side: THREE.DoubleSide });
  M.arena = new THREE.MeshStandardMaterial({ color: 0xB09A78, roughness: 1, name: 'arena', side: THREE.DoubleSide });
  M.bloqueVidrio = new THREE.MeshStandardMaterial({ color: 0xC9D3CF, roughness: .3, metalness: .1, name: 'bloqueVidrio', side: THREE.DoubleSide });

  const P = 22.1, px = (a, b) => [(a - 80) / P, (b - 745) / P];   // del PDF a metros
  const X = a => (a - 80) / P, Z = b => (b - 745) / P;
  const rect = (x0, y0, x1, y1, pisos, o = {}) => ({ x0: X(x0), x1: X(x1), z0: Z(y0), z1: Z(y1), pisos, ...o });
  const FH = 3.9;
  const B = {
    frente: rect(80, 695, 1390, 915, 3),           // frente largo de aulas con el pasillo y el acceso del este (1320-1390)
    oesteN: rect(18, 383, 560, 583, 2),            // bloque oeste (dos pisos)
    oesteS: rect(82, 583, 560, 695, 2),            // bloque oeste, parte junto a la escalera exterior
    central: rect(560, 915, 840, 1130, 3),         // bloque central que sale al frente (galería)
    atras: rect(560, 347, 840, 695, 3),            // bloque central, parte de atrás (porche)
    bajas: rect(1022, 578, 1318, 695, 1, { flat: true }),   // aulas bajas de atrás, techo plano (591)
    este: rect(1390, 410, 1665, 915, 3, { k: 'brick2' }),   // bloque este renovado (prep-1)
  };
  const R = Object.values(B);
  const kOf = r => r.k || 'brick';

  // ---------- ventanas ----------
  // ancha de cuatro hojas con banderola, marco blanco (585, 588, 589)
  const ancha = (w, u, y0, k, ww = 2.3) => {
    win(w, u, y0 + 0.95, ww, 1.65, { frame: 'white', grid: [4, 1], sash: false, sill: false, reveal: k, glass: K.rnd() < .25 ? 'glass' : 'glassOff' });
    lbox('white', w, u - ww / 2, u + ww / 2, y0 + 0.95 + 1.65 - 0.47, y0 + 0.95 + 1.65 - 0.42, -0.2, -0.13);
  };
  // la vieja, más angosta, de dos hojas con banderola (643, 28)
  const comun = (w, u, y0, k, ww = 1.5, hh = 1.6) => win(w, u, y0 + 0.95, ww, hh, { frame: 'white', grid: [2, 2], sash: false, sill: false, reveal: k, glass: K.rnd() < .25 ? 'glass' : 'glassOff' });
  // planta baja: ventana ancha bajo un arco rebajado de ladrillo con el tímpano blanco liso (589, 643, 65)
  const arcada = (w, u, k, ww = 2.3) => {
    const sill = 0.95, hh = 1.55, top = sill + hh, c = ww / 2 + 0.05, s = 0.42, Rr = (c * c + s * s) / (2 * s), yc = top + s - Rr, a0 = Math.asin(c / Rr), n = 10;
    win(w, u, sill, ww, hh, { frame: 'white', grid: [4, 1], sash: false, sill: false, reveal: k, glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    lbox('white', w, u - ww / 2, u + ww / 2, top - 0.47, top - 0.42, -0.2, -0.13);
    const pt = (i, r) => { const a = -a0 + 2 * a0 * i / n; return [u + r * Math.sin(a), yc + r * Math.cos(a)]; };
    for (let i = 0; i < n; i++) {
      const [u0, y0] = pt(i, Rr), [u1, y1] = pt(i + 1, Rr), [v0, z0] = pt(i, Rr + 0.24), [v1, z1] = pt(i + 1, Rr + 0.24);
      K.face('white', [lp(w, u, top, 0.012), lp(w, u0, Math.max(y0, top), 0.012), lp(w, u1, Math.max(y1, top), 0.012)]);   // tímpano
      K.face(k, [lp(w, u0, y0, 0.03), lp(w, v0, z0, 0.03), lp(w, v1, z1, 0.03), lp(w, u1, y1, 0.03)]);                     // dovelas
    }
    lbox('white', w, u - ww / 2 - 0.02, u + ww / 2 + 0.02, top - 0.03, top + 0.02, 0, 0.02);
  };

  // paredes de cada bloque (convención del kit: u desde el origen de cada pared)
  const W = r => ({
    f: wall(r.x0, r.z1, r.x1, r.z1, 0, 1), b: wall(r.x1, r.z0, r.x0, r.z0, 0, -1),
    e: wall(r.x1, r.z1, r.x1, r.z0, 1, 0), o: wall(r.x0, r.z0, r.x0, r.z1, -1, 0),
  });
  const pisos = (r, fn, desde = 0) => { for (let f = desde; f < r.pisos; f++) fn(f * FH, f); };

  // frente largo: 8 ventanas del plano (dos por aula), arcos en planta baja, anchas arriba (65, 27, 541, prep-b12)
  { const r = B.frente, w = W(r), k = kOf(r);
    for (const a of [197, 301, 404, 508, 891, 996, 1098, 1203]) { const u = X(a) - r.x0; arcada(w.f, u, k); for (let f = 1; f < 3; f++) ancha(w.f, u, f * FH, k); }
    // acceso del este (plano 1320-1390, con rampa): puerta vidriada hundida 2,4 m bajo un alero plano blanco (590, 643)
    const ue = X(1355) - r.x0; for (let f = 1; f < 3; f++) comun(w.f, ue, f * FH, k, 1.4);
    // contrafrente hacia atrás: puerta doble al patio y ventanas (plano); las aulas bajas tapan la planta baja del medio
    const ub = x => r.x1 - X(x);
    puerta(w.b, ub(892), 2.2, 2.5, 0, { key: 'glass', reveal: 'stone', vidrio: true });
    comun(w.b, ub(975), 0, k); comun(w.b, ub(1354), 0, k, 1.3);
    for (const a of [892, 975, 1070, 1170, 1270, 1354]) pisos(r, y => comun(w.b, ub(a), y, k, 1.6), 1);
    // punta oeste: una ventana por piso (plano 795-862)
    pisos(r, y => comun(w.o, Z(828) - r.z0, y, k, 1.8));
  }
  // bloque central que sale al frente: arriba dos ventanas; abajo la puerta bajo la izquierda y una ventana (24, 28, 65)
  { const r = B.central, w = W(r), k = kOf(r), L = r.x1 - r.x0;
    pisos(r, y => { comun(w.f, L * 0.33, y, k, 1.6); comun(w.f, L * 0.71, y, k, 1.6); }, 1);
    comun(w.f, L * 0.71, 0, k, 1.6);
    for (const [a, ww] of [[967, 1.4], [1027, 0.9], [1084, 1.4]]) pisos(r, y => comun(w.e, r.z1 - Z(a), y, k, ww));   // cara este (plano)
    for (const [a, ww] of [[960, 1.4], [1037, 1.5]]) pisos(r, y => comun(w.o, Z(a) - r.z0, y, k, ww));              // cara oeste (plano)
  }
  // bloque central de atrás: cara este, cara norte con el porche (plano)
  { const r = B.atras, w = W(r), k = kOf(r);
    for (const [a, ww] of [[419, 1.45], [484, 1.2], [540, 1.2], [597, 1.1]]) pisos(r, y => comun(w.e, r.z1 - Z(a), y, k, ww));
    for (const a of [652, 748]) pisos(r, y => comun(w.b, r.x1 - X(a), y, k, 1.3));
    puerta(w.b, r.x1 - X(700), 1.4, 2.4, 0, { key: 'wood', reveal: 'stone', vidrio: true });
  }
  // bloque oeste (dos pisos): cara norte y punta oeste (plano)
  { const r = B.oesteN, w = W(r), k = kOf(r);
    for (const a of [54, 161, 232, 303]) pisos(r, y => comun(w.b, r.x1 - X(a), y, k, 1.7));
    for (const a of [436, 525]) pisos(r, y => comun(w.o, Z(a) - r.z0, y, k, 1.7));
  }
  // aulas bajas de atrás: dos ventanas al norte y una al oeste (plano)
  { const r = B.bajas, w = W(r), k = kOf(r);
    for (const a of [1143, 1221]) comun(w.b, r.x1 - X(a), 0, k, 1.45, 1.5);
    comun(w.o, Z(620) - r.z0, 0, k, 1.3, 1.5);
  }
  // bloque este renovado (prep-1, 585): seis ventanas anchas por piso en la cara este (dos por aula), arcos en planta baja;
  // al frente una ventana por piso (prep-b12); atrás ventanas angostas junto a la esquina y la puerta vidriada (585, 586)
  { const r = B.este, w = W(r), k = kOf(r);
    for (const a of [460, 542, 629, 706, 787, 862]) { const u = r.z1 - Z(a); arcada(w.e, u, k); for (let f = 1; f < 3; f++) ancha(w.e, u, f * FH, k); }
    pisos(r, y => comun(w.f, X(1447) - r.x0, y, k, 1.4));
    for (let f = 1; f < 3; f++) win(w.b, 1.6, f * FH + 0.9, 0.75, 1.7, { frame: 'white', sash: false, sill: false, reveal: k, glass: 'glassOff' });
    lbox('interior', w.b, 1.6 - 0.36, 1.6 + 0.36, 2 * FH + 0.95, 2 * FH + 2.55, -0.21, -0.2);
    puerta(w.b, r.x1 - X(1445), 1.3, 2.5, 0, { key: 'glass', reveal: 'white', vidrio: true });
    for (const s of [-1, 1]) lbox('white', w.b, r.x1 - X(1445) + s * 0.65 - 0.05, r.x1 - X(1445) + s * 0.65 + 0.05, 0, 2.5, 0, 0.05);
    // cara oeste, hacia atrás: ventanas comunes; puerta del primer piso con la escalera de incendio y el paño de bloques de vidrio (591)
    for (const zc of [-12.6, -9.4]) pisos(r, y => comun(w.o, zc - r.z0, y, k, 1.5));
    comun(w.o, Z(635) - r.z0, 0, k, 1.4);
    puerta(w.o, -6.0 - r.z0, 1.0, 2.2, FH, { key: 'white', reveal: 'stone', vidrio: false });
  }

  // puerta del bloque central bajo la galería: puerta crema con banderola y un alero blanco con frontoncito (24, 28)
  { const r = B.central, w = W(r).f, u = (r.x1 - r.x0) * 0.33;
    puerta(w, u, 1.5, 2.5, 0, { key: 'blind', reveal: 'white', vidrio: true });
    lbox('white', w, u - 1.1, u + 1.1, 2.75, 2.9, 0, 1.2);
    for (const s of [-1, 1]) lbox('white', w, u + s * 0.95 - 0.08, u + s * 0.95 + 0.08, 0, 2.75, 0.9, 1.15);
    for (let i = 0; i < 6; i++) lbox('white', w, u - 1.15 + i * 0.19, u + 1.15 - i * 0.19, 2.9 + i * 0.09, 2.9 + (i + 1) * 0.09, 1.0, 1.22);   // frontoncito escalonado
  }
  // acceso del este: alero plano blanco y la puerta vidriada hundida (590)
  { const r = B.frente, w = W(r).f, u = X(1355) - r.x0;
    puerta(w, u, 3.0, 2.7, 0, { key: 'glass', reveal: 'brick', vidrio: true, depth: 2.4 });
    lbox('white', w, u - 1.0, u - 0.94, 0, 2.7, -2.4, -2.3); lbox('white', w, u + 0.94, u + 1.0, 0, 2.7, -2.4, -2.3); lbox('white', w, u - 1.5, u + 1.5, 2.2, 2.28, -2.4, -2.3);
    lbox('white', w, u - 2.0, u + 2.0, 2.95, 3.2, -0.1, 1.5);
    box('stone', X(1250), X(1395), 0, 0.12, r.z1, r.z1 + 1.6);   // rampa del plano
  }

  // ---------- volúmenes, fajas y techos ----------
  for (const r of R) {
    const H = r.flat ? 4.1 : r.pisos * FH, k = kOf(r);
    cuerpo(k, r.x0, r.x1, 0, H, r.z0, r.z1);
    // zócalo blanco de 0,9 m que se corta en las puertas
    { const e = 0.03, h = 0.9;
      K.holed('stone', 'z', r.z1, r.x0 - e, r.x1 + e, 0, h, (u, y) => V(u, y, r.z1 + e)); K.holed('stone', 'z', r.z0, r.x0 - e, r.x1 + e, 0, h, (u, y) => V(u, y, r.z0 - e));
      K.holed('stone', 'x', r.x0, r.z0 - e, r.z1 + e, 0, h, (u, y) => V(r.x0 - e, y, u)); K.holed('stone', 'x', r.x1, r.z0 - e, r.z1 + e, 0, h, (u, y) => V(r.x1 + e, y, u)); }
    if (r.pisos === 3) K.band('stone', r.x0, r.x1, r.z0, r.z1, 2 * FH + 0.62, 2 * FH + 0.95, 0.04);   // faja blanca bajo las ventanas del último piso
    if (r.flat) { K.flatTop(r.x0, r.x1, r.z0, r.z1, H, { parapeto: 0.5, wall: k, coping: 'white' }); continue; }
    // techo bajo de tejas a cuatro aguas con alero corto y cornisa blanca gruesa (585, 643)
    K.band('stone', r.x0, r.x1, r.z0, r.z1, H - 0.38, H, 0.3);
    hip(r.x0, r.x1, r.z0, r.z1, H, Math.min(r.x1 - r.x0, r.z1 - r.z0) * 0.21, 0.55);
  }

  // porche de atrás del bloque central: cuatro postes y losa blanca (plano: 2,70 m de fondo)
  { const z0 = B.atras.z0 - 2.7;
    box('white', X(612), X(790), 2.85, 3.05, z0 - 0.2, B.atras.z0);
    for (const a of [630, 680, 728, 775]) box('white', X(a) - 0.12, X(a) + 0.12, 0, 2.85, z0 - 0.12, z0 + 0.12); }

  // tanque de agua de ladrillo sobre la escalera del bloque central, junto al frente largo, con antena (64, 643, 30, 541)
  { const x0 = X(573), x1 = X(683), z0 = B.central.z0 + 0.3, z1 = z0 + 4.2, y = 3 * FH;
    box('brick', x0, x1, y - 0.3, y + 2.8, z0, z1); K.flatTop(x0, x1, z0, z1, y + 2.8, { parapeto: 0, coping: 'stone' });
    K.band('stone', x0, x1, z0, z1, y + 2.5, y + 2.8, 0.05);
    tubo(V(x1 - 0.6, y + 2.8, z0 + 0.6), V(x1 - 0.6, y + 6.5, z0 + 0.6), 0.04, M.lead); }

  // escalera de incendio metálica en la cara oeste del bloque este, con el paño de bloques de vidrio arriba (591)
  { const x = B.este.x0, zA = -6.0, n = 14, zS = zA - 0.8;
    box('dark', x - 1.4, x, FH - 0.08, FH, zA - 1.0, zA + 0.8);                       // descanso
    for (let i = 0; i < n; i++) { const y = FH * (i + 1) / (n + 1), z = zS - (n - i) * 0.27; box('dark', x - 1.3, x - 0.1, y - 0.04, y, z - 0.14, z + 0.14); }
    const zb = zS - n * 0.27 - 0.2;
    for (const xx of [x - 1.35, x - 0.05]) { tubo(V(xx, 0.9, zb), V(xx, FH + 0.9, zS), 0.025, M.dark); tubo(V(xx, 0, zb), V(xx, FH, zS), 0.03, M.dark); }
    for (const zz of [zA - 1.0, zA + 0.8]) tubo(V(x - 1.4, 0, zz), V(x - 1.4, FH + 1, zz), 0.04, M.dark);
    tubo(V(x - 1.4, FH + 1, zA - 1.0), V(x - 1.4, FH + 1, zA + 0.8), 0.025, M.dark);
    box('bloqueVidrio', x - 0.07, x - 0.02, FH + 2.6, 3 * FH - 0.6, zA - 0.6, zA + 0.6); }
  // escalera exterior en el rincón suroeste del bloque oeste (plano, 0,90 m de ancho)
  { const x0 = X(35), x1 = X(80), n = 13;
    for (let i = 0; i < n; i++) { const y = FH * (i + 1) / (n + 1), z = Z(690) - i * 0.27; box('dark', x0, x1, y - 0.04, y, z - 0.27, z); }
    box('dark', x0, x1, FH - 0.08, FH, Z(600), Z(640));
    tubo(V(x0, 0.9, Z(690)), V(x0, FH + 0.9, Z(640)), 0.025, M.dark); }

  // galería techada del bloque central hasta el camino (Vestigia): 7 m de ancho, techo a 3 m, postes cada ~4 m a los costados
  // y al medio (24, 65), vigas finas de lado a lado
  const CZ = 43;   // eje del camino del frente (~25 m del bloque central, como en Vestigia)
  const xg = B.central.x0 + (B.central.x1 - B.central.x0) * 0.33;   // la galería llega a la puerta (24, 65)
  { const z0 = B.central.z1, z1 = CZ - 3, n = Math.round((z1 - z0 - 1) / 4);
    box('galTecho', xg - 3.5, xg + 3.5, 3.0, 3.25, z0, z1);
    for (let k = 0; k <= n; k++) { const z = z0 + 1 + k * (z1 - z0 - 1.4) / n;
      for (const s of [-3.3, 0, 3.3]) box('galPoste', xg + s - 0.09, xg + s + 0.09, 0, 3.0, z - 0.09, z + 0.09);
      box('galPoste', xg - 3.4, xg + 3.4, 2.82, 3.0, z - 0.07, z + 0.07); } }

  // mástiles blancos y busto, en el jardín del frente a la derecha de la galería, cerca del camino (65, 112, 541)
  for (const [i, x] of [34.6, 35.8, 37.0, 38.2].entries()) tubo(V(x, 0, 33), V(x, 9.5 + (i % 2) * 0.6, 33), 0.06, M.white);
  box('stone', 39.6, 40.4, 0, 1.2, 32.6, 33.4); add(new THREE.SphereGeometry(0.32, 12, 10), M.lead, 40, 1.55, 33);
  // juegos de madera del jardín del frente (64, prep-b12): dos torres con techito a dos aguas y tobogán
  for (const [x, z] of [[39.5, 12.5], [48.5, 12]]) {
    add(new THREE.BoxGeometry(5.5, 0.04, 4), M.arena, x, 0.02, z);
    for (const a of [-0.9, 0.9]) for (const b of [-0.9, 0.9]) add(new THREE.BoxGeometry(0.12, 3.0, 0.12), M.juegoMadera, x + a, 1.5, z + b);
    add(new THREE.BoxGeometry(2.0, 0.1, 2.0), M.juegoMadera, x, 1.3, z);
    add(new THREE.BoxGeometry(2.0, 0.5, 0.06), M.juegoMadera, x, 1.6, z + 0.97);
    const t1 = add(new THREE.BoxGeometry(2.3, 0.05, 1.35), M.juegoTecho, x, 3.25, z - 0.5); t1.rotation.x = 0.6;
    const t2 = add(new THREE.BoxGeometry(2.3, 0.05, 1.35), M.juegoTecho, x, 3.25, z + 0.5); t2.rotation.x = -0.6;
    const tob = add(new THREE.BoxGeometry(2.8, 0.05, 0.6), M.juegoMadera, x - 2.1, 0.68, z + 0.4); tob.rotation.z = 0.48;
    add(new THREE.BoxGeometry(1.6, 0.7, 0.5), M.juegoMadera, x + 2.6, 0.35, z - 1.0); }

  // cerco de postes y travesaños de madera frente a la cara este (prep-1, 586, 588)
  { const xf = 80; for (let z = -40; z <= 14; z += 2.6) box('wood', xf - 0.07, xf + 0.07, 0, 1.1, z - 0.07, z + 0.07);
    for (const y of [0.5, 0.9]) box('wood', xf - 0.04, xf + 0.04, y, y + 0.12, -40, 14); }

  const edificio = K.armar(scene);

  // ---- entorno ----
  const cx = (B.frente.x0 + B.este.x1) / 2;
  K.plano(scene, K.TX.grass, 1400, 1400, cx, 0, 0, 'pasto');
  K.camino(scene, -20, CZ, 100, CZ, 6, K.TX.asphalt, 'asfalto');                // camino del frente (65)
  K.camino(scene, 87, CZ + 3, 87, -70, 6, K.TX.asphalt, 'asfalto');             // camino del este (prep-1)
  K.camino(scene, xg, B.central.z1, xg, CZ - 3, 3, K.TX.concrete, 'losa');       // piso de la galería
  K.camino(scene, X(1355), B.frente.z1 + 1.6, 63, CZ - 3, 1.8, K.TX.concrete, 'losa');   // sendero al acceso del este (prep-b12, prep-2)
  K.camino(scene, B.frente.x0, B.frente.z1 + 1.2, B.central.x0, B.frente.z1 + 1.2, 1.6, K.TX.concrete, 'losa');
  // agapantos a lo largo del camino del frente (24, 25, 27, 65)
  for (let x = -14; x < 70; x += 2.6) if (Math.abs(x - xg) > 5) K.arbusto(scene, x + K.R(-.6, .6), CZ - 4.2 + K.R(-.4, .4), K.R(.6, .85));
  for (let x = B.frente.x0 + 2; x < B.central.x0 - 1; x += 3.2) K.arbusto(scene, x, B.frente.z1 + 2.6, K.R(.5, .8));
  // árboles: el grande del jardín (prep-b12) a la derecha, el de la izquierda junto al bloque central (64), los dos de la galería (24),
  // el jacarandá del oeste (25), el roble frente a la cara este (586, 588) con el pino azul chico (589), la palmera y el pino de la derecha (64)
  K.arbol(scene, 51, 14, 10, 7); K.arbol(scene, 33, 19, 13, 6); K.arbol(scene, xg - 12, 25, 16, 8); K.arbol(scene, xg + 12, 27, 15, 7);
  K.arbol(scene, 4, 30, 9, 5, { flor: 'jacaranda' }); K.arbol(scene, -6, 22, 14, 8); K.arbol(scene, 14, 22, 12, 6);
  K.arbol(scene, 77, 5, 15, 7); K.cedro(scene, 74.8, 1.5, 3.2, 1.2); K.arbol(scene, 84, -40, 13, 6);
  K.palmera(scene, 69, 15, 14); K.cedro(scene, 75, 18, 15, 4);
  K.arbol(scene, 52, -36, 13, 7); K.arbol(scene, 6, -28, 12, 7); K.arbol(scene, 66, -26, 14, 6);

  return {
    titulo: 'Prep School', edificio,
    sub: 'Armado por código desde la planta baja de Matías (solo contorno, cotas y aberturas de fachada) y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      // prep-b12 (= 64; también 30, 541, 561): el jardín del frente entre el bloque central (izq., con el tanque) y el bloque este
      frente: { nombre: 'Frente', p: [48, 1.7, 40], t: [47, 3.2, 0], fov: 62, foto: 'prep-b12' },
      // 65, 24, 112: la galería desde el camino (no hay copia en assets/fotos)
      galeria: { nombre: 'La galería', p: [xg + 0.5, 1.7, CZ + 6], t: [xg, 1.7, 12], fov: 55 },
      // prep-2 (= 594; también 560, 23): el jardín del frente más de cerca; los juegos azules de la foto ya no están (64, 2026)
      jardin: { nombre: 'El jardín', p: [51, 1.6, 40], t: [44, 3, 5], fov: 55, foto: 'prep-2' },
      // prep-1 (= 595, 641; también 546, 585, 587, 592): la cara este del bloque este desde el camino, con el cerco
      este: { nombre: 'Costado este', p: [89, 1.7, -27], t: [68, 3.5, -4], fov: 62, foto: 'prep-1' },
      // 590: el acceso del este, puerta vidriada hundida bajo el alero
      entrada: { nombre: 'Acceso este', p: [61, 1.6, 17], t: [57.4, 2.2, 6], fov: 50 },
      // atrás: el patio de atrás entre el bloque central (porche) y el bloque este, con las aulas bajas (sin foto en assets)
      atras: { nombre: 'Atrás', p: [28, 2, -60], t: [40, 2, -6], fov: 55 },
      // 591: la escalera de incendio en la cara oeste del bloque este, con las aulas bajas a la derecha
      escalera: { nombre: 'Escalera de incendio', p: [45, 1.6, -19], t: [59, 2, -6], fov: 60 },
      oeste: { nombre: 'Costado oeste', p: [-34, 2, -16], t: [5, 4, -4], fov: 55 },
      dron: { nombre: 'Dron', p: [80, 62, 88], t: [33, 0, 0], fov: 40 },
    },
  };
}
