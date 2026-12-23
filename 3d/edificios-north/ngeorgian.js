// Georgian Hall (1996), North Campus: salón, escenario, cocina y vestuarios. Nave alargada de puntas facetadas, con doble techo de
// tejas y una franja de vidrio en el medio (la "linterna"), y dos cuerpos bajos de ladrillo visto a los lados.
// Fuentes: plano "Edificio Comedor" (comedor-georgian-hall.dwg: plantas, fachada oeste, cortes A-A y B-B; solo contorno, aberturas
// exteriores y alturas) y las fotos georgian-2008 (norte), georgian-pergola (noreste), georgian-hall (noroeste) y ogfield-aerea.
// Ejes: +x = este, +z = sur (como el mapa, giro 0). Origen = centro de la nave: x = plano - 70,65; z = 73,10 - plano.
// Alturas: y = 0 es el piso de los vestuarios (+/- 0,00). Alero 8,45; pretil de los cuerpos bajos 6,42; cumbrera 12,2.
// Supuestos (sin foto): el color y los vanos del lado sur (cocina) salen solo del plano; las gradas del hall, del plano.
export default function ({ K, THREE, scene }) {
  const { M, V, lbox, box, win, puerta, tubo, contorno, muro, losa, azotea, face, add, cumbrera } = K;
  K.tono('stucco', { revoque: '#EFE6CC', blender: {} });
  K.tono('roof', { tejas: ['#8A4A38', '#9A5642', '#7A4030', '#A4604A', '#6F3A2C', '#935240'], fondo: '#33201a', blender: {} });
  K.tono('brick', { ladrillo: ['#A3543C', '#B06046', '#944A35', '#BA6B50', '#8A4431'], mortero: '#B99A86', blender: {} });
  const WH = { frame: 'white', reveal: 'stucco', sash: false, sill: false, blinds: false, depth: 0.14 };

  // ---------- nave: contorno de ocho lados ----------
  const X = 19.4, XE = 22.55, Z = 5.3, ZE = 2.15, ALERO = 8.0;
  const oct = [[-X, Z], [X, Z], [XE, ZE], [XE, -ZE], [X, -Z], [-X, -Z], [-XE, -ZE], [-XE, ZE]];
  const [sur, se, este, ne, norte, no, oeste, so] = contorno(oct);
  // cabecera oeste (hall de entrada): cinco filas de vidrio en todas las caras; en la cara suroeste, la puerta
  const FILAS = [[2.15, .75], [3.25, .75], [4.3, .8], [5.4, .8], [6.55, .75]];
  for (const [w, u, a] of [[oeste, oeste.L / 2, 3.55], [no, no.L / 2, 3.6], [norte, norte.L - 1.5, 2.3], [sur, 1.5, 2.3]])
    for (const [y, h] of FILAS) win(w, u, y, a, h, { ...WH, grid: [2, 1] });
  for (const [y, h] of FILAS.slice(2)) win(so, so.L / 2, y, 3.6, h, { ...WH, grid: [2, 1] });
  puerta(so, so.L / 2, 3.2, 2.45, 1.5, { key: 'glassOff', reveal: 'stucco', depth: 0.15, vidrio: false });
  { const u = so.L / 2; for (const d of [-1.6, -0.8, 0, 0.8, 1.6]) lbox('white', so, u + d - 0.05, u + d + 0.05, 1.5, 3.95, -0.16, -0.06); lbox('white', so, u - 1.6, u + 1.6, 3.55, 3.65, -0.16, -0.06); }
  // ventanas altas corridas (cinco tramos de tres paños, corte B-B) a los dos lados
  for (const c of [-13.65, -7.65, -1.65, 4.35, 10.35]) { win(norte, X - c, 6.6, 5, 0.72, { ...WH, grid: [3, 1] }); win(sur, c + X, 6.6, 5, 0.72, { ...WH, grid: [3, 1] }); }
  // punta este (escenario): ciega, con una ventana baja y un portón oscuro en la cara noreste (foto pérgola)
  win(ne, ne.L / 2, 2.35, 3.7, 0.95, { ...WH, grid: [2, 1] });
  lbox('shutter', ne, ne.L / 2 - 1.9, ne.L / 2 + 1.9, 0, 2.15, 0.01, 0.05);
  for (const w of [sur, se, este, ne, norte, no, oeste, so]) {
    muro('stucco', w, -0.3, ALERO);
    lbox('stucco', w, -0.1, w.L + 0.1, ALERO - 0.35, ALERO, 0, 0.28); lbox('white', w, -0.15, w.L + 0.15, ALERO, ALERO + 0.32, -0.1, 0.18);   // cornisa
  }
  // techo inferior de tejas (del alero a la linterna), linterna de vidrio y techo superior
  const e = 0.36, y1 = 8.42, y2 = 10.2, L = 2.15, k = 'roof';
  const A = [[-X, Z + e], [X, Z + e], [XE + e, ZE], [XE + e, -ZE], [X, -Z - e], [-X, -Z - e], [-XE - e, -ZE], [-XE - e, ZE]];
  const p = ([x, z]) => V(x, y1, z), q = (x, z) => V(x, y2, z);
  face(k, [p(A[0]), p(A[1]), q(X, L), q(-X, L)]); face(k, [p(A[4]), p(A[5]), q(-X, -L), q(X, -L)]);
  face(k, [p(A[1]), p(A[2]), q(X, L)]); face(k, [p(A[2]), p(A[3]), q(X, -L), q(X, L)]); face(k, [p(A[3]), p(A[4]), q(X, -L)]);
  face(k, [p(A[5]), p(A[6]), q(-X, -L)]); face(k, [p(A[6]), p(A[7]), q(-X, L), q(-X, -L)]); face(k, [p(A[7]), p(A[0]), q(-X, L)]);
  for (const [a, x, z] of [[1, X, L], [2, X, L], [3, X, -L], [4, X, -L], [5, -X, -L], [6, -X, -L], [7, -X, L], [0, -X, L]]) cumbrera(p(A[a]), q(x, z));
  contorno(A).forEach(w => tubo(V(w.o.x, y1 - 0.06, w.o.z), V(w.o.x + w.t.x * w.L, y1 - 0.06, w.o.z + w.t.z * w.L), 0.08, M.dark));
  losa('white', A, y1 - 0.08);
  box('glassOff', -X, X, y2 - 0.1, 10.75, -L, L); 
  for (const s of [-1, 1]) { for (let x = -X; x <= X + 0.01; x += X / 8) box('dark', x - 0.05, x + 0.05, y2, 10.75, s * L - 0.05, s * L + 0.05); }
  box('dark', -X - 0.06, X + 0.06, y2 - 0.02, y2 + 0.08, -L - 0.06, L + 0.06); box('white', -X - 0.35, X + 0.35, 10.72, 10.9, -L - 0.35, L + 0.35);
  K.hip(-X, X, -L, L, 10.95, 1.3, 0.62);

  // ---------- cuerpo norte de ladrillo, con la punta triangular (oficinas de deportes abajo) ----------
  const H = 6.42, HL = 5.95, N = -7.6;
  const cn = [[-15.05, -5.3], [-16.6, -5.3 - 1.5], [-16.6, N], [-8.25, N], [-1.75, -13.9], [4.65, N], [19.75, N], [19.75, -6.8], [18.2, -6.8], [18.2, -5.3]].reverse();
  const cw = contorno(cn, true);   // el lado apoyado en la nave queda abierto
  const largo = cw.find(w => Math.abs(w.L - 15.1) < 0.05), corto = cw.find(w => Math.abs(w.L - 8.35) < 0.05), tri = cw.filter(w => Math.abs(w.L - Math.hypot(6.45, 6.35)) < 0.15);
  // los dos pares de vanos de piso a techo: paño crema con ventana de reja arriba y puerta abajo
  const VANO = { frame: 'white', reveal: 'stucco', sash: false, sill: false, blinds: false, depth: 0.28, glass: 'glassOff' };
  function vano(w, u, a, llena) {
    win(w, u, 2.95, a - 0.35, 2.55, { ...VANO, grid: [3, 4], glass: K.rnd() < 0.5 ? 'glass' : 'glassOff' });
    puerta(w, u + (llena ? 0.35 : -0.3), 0.95, 2.2, 0.02, { key: llena ? 'white' : 'glassOff', reveal: 'stucco', depth: 0.2, vidrio: false });
    if (!llena) for (const d of [-0.78, 0.18]) lbox('white', w, u + d - 0.05, u + d + 0.05, 0.02, 2.2, -0.2, -0.1);
    // paño crema alrededor de los vanos, 3 cm adelante del ladrillo
    const o0 = u - a / 2, o1 = u + a / 2, v0 = u - (a - 0.35) / 2, v1 = u + (a - 0.35) / 2, c = u + (llena ? 0.35 : -0.3);
    lbox('stucco', w, o0, v0, 0, 5.72, 0, 0.03); lbox('stucco', w, v1, o1, 0, 5.72, 0, 0.03); lbox('stucco', w, v0, v1, 5.5, 5.72, 0, 0.03); lbox('stucco', w, v0, v1, 2.22, 2.95, 0, 0.03);
    lbox('stucco', w, v0, c - 0.475, 0, 2.22, 0, 0.03); lbox('stucco', w, c + 0.475, v1, 0, 2.22, 0, 0.03);
  }
  // largo: u = 19,75 - x; vanos del plano en x = 4,8..7,4 y 7,65..9,95. corto: u = -8,25 - x; vanos en -12,85..-10,65 y -10,35..-8,25
  vano(largo, 19.75 - 8.75, 2.2, false); vano(largo, 19.75 - 6.1, 2.4, true);
  vano(corto, 2.4 - 1.25, 2.05, true); vano(corto, 4.55 - 1.05, 2.15, false);
  // punta triangular: tres paños por cara, con banda clara, fila alta, ventana y fila baja (fachada del plano y foto pérgola)
  for (const w of tri) {
    const izq = w.o.z < -10, us = izq ? [1.15, 3.2, 5.25] : [w.L - 1.15, w.L - 3.2, w.L - 5.25];
    for (const u of us) { win(w, u, 5.2, 1.55, 0.72, { ...WH, grid: [1, 1] }); win(w, u, 2.95, 1.55, 2.0, { ...WH, grid: [1, 2], glass: K.rnd() < 0.5 ? 'glass' : 'glassOff' }); win(w, u, 1.35, 1.55, 0.95, { ...WH, grid: [1, 1] }); }
    const a = Math.min(...us) - 0.95, b = Math.max(...us) + 0.95;
    for (const [y0, y] of [[2.55, 2.8], [5.0, 5.14]]) lbox('stucco', w, a, b, y0, y, 0, 0.16);
    lbox('stucco', w, a, b, 5.94, 6.2, 0, 0.1);
    for (const u of [a, (us[0] + us[1]) / 2, (us[1] + us[2]) / 2, b]) lbox('stucco', w, u - 0.12, u + 0.12, 2.8, 5.94, 0, 0.06);
    puerta(w, izq ? 7.6 : w.L - 7.6, 0.9, 2.1, 0.02, { key: 'white', reveal: 'stucco', depth: 0.15, vidrio: false });
  }
  for (const w of cw) muro('brick', w, -0.3, HL);
  azotea('brick', cn, HL, H - HL, { piso: 'white', remate: 'stone' });

  // ---------- cuerpo sur: cocina arriba, administración y shop abajo (plano; la puerta y la ventana de Administración y la puerta del Shop, donde las marcó Diego) ----------
  const cs = [[-15.05, 5.3], [-16.55, 6.4], [-16.55, 7.75], [-10.5, 7.75], [-10.5, 15.4], [2.35, 15.4], [7.5, 10.2], [12.1, 10.2], [14.55, 7.75], [19.75, 7.75], [19.75, 7.0], [18.2, 7.0], [18.2, 5.3]];
  const sw = contorno(cs, true), sf = sw[4], dg = sw[5], sd = sw[6], sl = sw[3];
  const VS = { ...VANO, depth: 0.16 };
  for (const x of [62.88, 64.72, 66.98, 69.0, 71.0]) win(sf, x - 60.15, 3.8, 1.6, 1.4, { ...VS, grid: [2, 1] });
  win(sf, 67.3 - 60.15, 0.95, 2.2, 1.3, { ...VS, grid: [2, 1] }); win(sf, 63.4 - 60.15, 0.95, 2.6, 1.3, { ...VS, grid: [3, 1] });
  puerta(sf, 70.6 - 60.15, 1.8, 2.3, 0.02, { key: 'white', reveal: 'stucco', depth: 0.2 });
  // cara oeste: puerta de Administración al final del sendero y su ventana a la derecha; en la punta, la puerta del Shop (doble hoja con banderola, fachada del plano)
  const uz = (w, z) => (z - w.o.z) / w.t.z, doble = (w, u, a) => {
    puerta(w, u, a, 2.15, 0.02, { key: 'white', reveal: 'stucco', depth: 0.16 }); lbox('dark', w, u - 0.012, u + 0.012, 0.02, 2.17, -0.16, -0.145);
    for (const d of [-0.09, 0.09]) lbox('dark', w, u + d - 0.02, u + d + 0.02, 0.95, 1.2, -0.16, -0.11);
    win(w, u, 2.25, a, 0.6, { ...VS, grid: [2, 1] }); lbox('stone', w, u - a / 2 - 0.12, u + a / 2 + 0.12, -0.02, 0.05, 0, 0.35); };
  doble(sl, uz(sl, 11.05), 1.7); win(sl, uz(sl, 13.75), 0.95, 1.75, 1.35, { ...VS, grid: [2, 2] });
  doble(sw[1], sw[1].L / 2, 1.06);
  for (const y of [0.95, 3.8]) { win(dg, dg.L - 0.95, y, 1.2, 1.4, { ...VS, grid: [1, 1] }); win(sd, 0.65, y, 0.75, 1.4, { ...VS, grid: [1, 1] }); }
  for (const w of sw) muro('brick', w, -0.3, HL);
  azotea('brick', cs, HL, H - HL, { piso: 'lead', remate: 'stone' });
  // cañerías de cocina en los techos (aérea)
  for (const [x, z, y, h, r] of [[-15.8, -4.4, 8.6, 2.4, 0.22], [-2.2, 9.6, HL, 2.0, 0.28], [6.2, 8.8, HL, 1.3, 0.12]]) { tubo(V(x, y, z), V(x, y + h, z), r, M.lead); add(new THREE.CylinderGeometry(r * 1.5, r * 1.5, 0.12, 10), M.lead, x, y + h + 0.1, z); }

  // gradas y descanso del hall (nivel +1,47): el terreno sube hacia el oeste, así que se ven tres escalones
  { const G = (d, y) => { const o = [[-X - 0.4 - d, Z + 0.3 + d * 1.2], [-XE - d, ZE + 0.5 + d * 0.4], [-XE - 0.2, ZE + 0.1], [-X, Z]]; for (const w of contorno(o)) muro('stone', w, -0.1, y); losa('stone', o, y); };
    G(2.6, 1.46); G(3.0, 1.0); G(3.4, 0.55); G(3.8, 0.2); }

  // ---------- pérgola: patio de losas con enredadera sobre caños (a 45 grados; lugar y tamaño del satélite) ----------
  const hoja = new THREE.MeshStandardMaterial({ color: 0x47702C, roughness: 1, name: 'enredadera' }), hoja2 = new THREE.MeshStandardMaterial({ color: 0x5C8836, roughness: 1, name: 'enredadera2' });
  { const O = [6.6, -22.2], u = [Math.SQRT1_2, Math.SQRT1_2], v = [Math.SQRT1_2, -Math.SQRT1_2];   // centro, largo (hacia el sudeste) y ancho
    const P = (a, b) => [O[0] + u[0] * a + v[0] * b, O[1] + u[1] * a + v[1] * b];
    const LP = 10.6, WP = 5.4;
    losa('stone', [P(-LP, -WP), P(LP, -WP), P(LP, WP), P(-LP, WP)], 0.06);
    for (let i = 0; i <= 5; i++) for (const b of [-WP + 0.4, 0, WP - 0.4]) { const a = -LP + 0.5 + i * (2 * LP - 1) / 5, [x, z] = P(a, b); tubo(V(x, 0, z), V(x, 2.75, z), 0.06, M.white); }
    for (const b of [-WP + 0.4, 0, WP - 0.4]) { const [x0, z0] = P(-LP + 0.4, b), [x1, z1] = P(LP - 0.4, b); tubo(V(x0, 2.8, z0), V(x1, 2.8, z1), 0.06, M.white); }
    const geo = new THREE.IcosahedronGeometry(1, 1);
    for (let a = -LP + 0.5; a <= LP; a += 1.35) for (let b = -WP + 0.4; b <= WP; b += 1.3) { if (a > LP - 4.5 && b < 5 - WP) continue;   // el claro de la punta (satélite)
      const [x, z] = P(a + K.R(-.3, .3), b + K.R(-.3, .3)), m = add(geo, K.rnd() < .6 ? hoja : hoja2, x, 3.0 + K.R(-.08, .15), z); m.scale.set(K.R(.95, 1.3), K.R(.28, .42), K.R(.95, 1.3)); m.rotation.y = K.R(0, 6); }
    for (const [a, b] of [[-LP + 0.4, -WP + 0.4], [-LP + 0.4, WP - 0.4], [LP - 0.4, -WP + 0.4], [LP - 0.4, WP - 0.4], [0, WP - 0.4]]) for (let y = 0.5; y < 2.9; y += 0.6) { const [x, z] = P(a, b), m = add(geo, hoja, x, y, z); m.scale.set(0.5, 0.5, 0.5); }
  }
  const edificio = K.armar(scene);
  K.plano(scene, K.TX.grass, 300, 300, 0, 0, -0.02, 'pasto');
  return { titulo: 'Georgian Hall', edificio, sub: 'North Campus. Medidas del plano del Edificio Comedor; terminaciones de las fotos.',
    cams: { frente: { nombre: 'Desde la cancha (2008)', p: [-24, 1.7, -52], t: [-2, 5, 0], fov: 46, foto: 'georgian-2008' }, pergola: { nombre: 'Dron noreste', p: [42, 11, -40], t: [6, 3, -6], fov: 46, foto: 'georgian-pergola' },
      aerea: { nombre: 'Aérea', p: [52, 48, -34], t: [0, 3, 0], fov: 42, foto: 'ogfield-aerea' }, oeste: { nombre: 'Oeste (hall)', p: [-52, 6, 6], t: [-14, 4, 0], fov: 46 }, sur: { nombre: 'Sur (cocina)', p: [-18, 14, 48], t: [0, 3, 6], fov: 46 } } };
}
