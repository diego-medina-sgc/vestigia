// College Offices (2025), North Campus: anexo de una planta junto al College. Techo plano verde apoyado en pilares blancos finos,
// volúmenes de ladrillo blanco de esquinas redondeadas, ventanales de piso a techo y una linterna de techo inclinado que mira al sur.
// Fuentes: planos del anexo (obra 2306, junio de 2024: planta baja, planta de techos y las cuatro vistas; solo contorno, aberturas
// exteriores y alturas) y las fotos admin-oficinas (noroeste), admin-oficinas-2 (sudoeste), college-y-oficinas y dos de Drive (DJI_0400_03, DJI_0398_02).
// Ejes: +x = este (hacia el College), +z = sur (giro 0). Origen = centro del techo de 12,20 x 17,00 m. Alturas: y = 0 césped; el piso está a 0,15.
// Supuestos: la fachada este (la que da al College) sale solo del plano; las plantas del cantero, de las fotos y a ojo.
export default function ({ K, THREE, scene }) {
  const { M, V, lbox, box, win, puerta, contorno, pared, muro, losa, face, tubo, add } = K, P0 = 0.15, H = 2.95;
  K.tono('brick', { ladrillo: ['#E6DCC8', '#DDD2BD', '#EEE5D3', '#D5C9B3', '#E9DFCC'], mortero: '#B9AE9B', blender: {} });
  const mat = (n, color, o = {}) => M[n] = new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide, name: n, ...o });
  mat('blanco', 0xF1F1EE, { roughness: 0.55 }); mat('grava', 0xD2CDC2, { map: K.TX.concrete }); mat('techoverde', 0x7C7A45, { map: K.TX.grass, color: 0xC9B08A }); mat('arbusto', 0x5E7F3A); mat('lino', 0x66783F); mat('lino2', 0x8A5F45);
  const W = { frame: 'blanco', reveal: 'blanco', sash: false, sill: false, blinds: false, depth: 0.1 };
  const vent = (w, u0, u1, y0, y1, o = {}) => win(w, (u0 + u1) / 2, P0 + y0, u1 - u0, y1 - y0, { ...W, ...o });
  // contorno con esquinas redondeadas: cada punto es [x, z, radio]
  function redondo(p) { const r = []; p.forEach(([x, z, R], i) => { if (!R) { r.push([x, z]); return; } const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], n = (q) => { const l = Math.hypot(q[0] - x, q[1] - z); return [(q[0] - x) / l, (q[1] - z) / l]; }, u = n(a), v = n(b);
    const c = [x + (u[0] + v[0]) * R, z + (u[1] + v[1]) * R]; for (let k = 0; k <= 7; k++) { const t = k / 7 * Math.PI / 2; r.push([c[0] - v[0] * R * Math.cos(t) - u[0] * R * Math.sin(t), c[1] - v[1] * R * Math.cos(t) - u[1] * R * Math.sin(t)]); } }); return r; }
  const macizo = (p, abierto) => { for (const w of contorno(redondo(p), abierto)) muro('brick', w, 0, P0 + H); };
  const R = 0.62;

  // ---------- platea, pilares, viga y techo ----------
  box('stone', -6.1, 6.1, -0.2, P0, -8.5, 8.5);
  for (const x of [-5.89, 5.87]) for (const z of [8.25, 7.54, 3.43, -1.47, -6.5, -8.27]) box('blanco', x - 0.07, x + 0.07, P0, P0 + 2.8, z - 0.07, z + 0.07);
  for (const z of [8.25, -8.27]) for (const x of [-4.53, -2.1, 1.9, 4.33]) box('blanco', x - 0.07, x + 0.07, P0, P0 + 2.8, z - 0.07, z + 0.07);
  box('blanco', -6.1, 6.1, P0 + 2.8, P0 + 3.0, -8.5, 8.5); losa('blanco', [[-6.1, 8.5], [6.1, 8.5], [6.1, -8.5], [-6.1, -8.5]], P0 + 2.8);
  { const q = [[-5.93, 8.33], [5.93, 8.33], [5.93, -8.33], [-5.93, -8.33]]; for (const w of contorno(q)) lbox('blanco', w, 0, w.L, P0 + 3.0, P0 + 3.62, -0.12, 0);
    losa('techoverde', q, P0 + 3.5); losa('grava', redondo([[-4.65, 7.05, 0.6], [4.65, 7.05, 0.6], [4.65, -7.05, 0.6], [-4.65, -7.05, 0.6]]), P0 + 3.54);
    const pasto = new THREE.ConeGeometry(0.13, 0.26, 4); for (let i = 0; i < 130; i++) { const t = K.rnd(), n = K.rnd() < 0.42, s = K.rnd() < 0.5 ? -1 : 1, x = n ? K.R(-5.7, 5.7) : s * K.R(4.8, 5.7), z = n ? s * K.R(7.2, 8.1) : (t - 0.5) * 16; add(pasto, K.rnd() < 0.6 ? M.lino : M.lino2, x, P0 + 3.6, z); }
    for (const [x, z, r, h] of [[-3.2, 4.2, 1.3, 0.3], [0.4, 3.4, 1.7, 0.42], [2.6, 5.0, 1.5, 0.34]]) add(new THREE.ConeGeometry(r, h, 14), M.grava, x, P0 + 3.54 + h / 2, z); }

  // ---------- macizos de ladrillo blanco ----------
  macizo([[-4.45, 3.32], [-5.25, 3.32, R], [-5.25, 7.72, R], [-4.4, 7.72], [-4.4, 7.5]], true);    // oficina sudoeste
  macizo([[4.25, 7.5], [4.25, 7.72], [5.06, 7.72, R], [5.06, 3.32, R], [4.28, 3.32]], true);        // oficina sudeste
  macizo([[-4.45, -3.7], [-5.92, -3.7, R], [-5.92, -1.33, R], [-4.45, -1.33]], true);               // sala de máquinas
  macizo([[4.28, -1.33], [5.94, -1.33, R], [5.94, -3.7, R], [4.46, -3.7]], true);
  macizo([[-2.63, 7.58], [-1.98, 7.58]], true); macizo([[1.77, 7.58], [2.42, 7.58]], true);
  // oficina nordeste, con una puerta blanca de servicio al norte (el plano pone un paño vidriado; en la foto es una puerta ciega)
  { const c = contorno(redondo([[4.46, -4.6], [5.25, -4.6, 0.25], [5.25, -7.67, R], [2.0, -7.67, R], [2.0, -6.5]]), true), w = c.reduce((a, b) => (Math.abs(b.n.z + 1) < 0.01 && b.L > a.L ? b : a), { L: 0 });
    const u = 5.25 - R - 3.27; lbox('blanco', w, u - 0.48, u + 0.48, P0, P0 + 2.12, 0.005, 0.04); lbox('blanco', w, u - 0.42, u + 0.42, P0 + 0.02, P0 + 2.06, 0.04, 0.06); lbox('dark', w, u + 0.3, u + 0.34, P0 + 1.0, P0 + 1.12, 0.06, 0.1); for (const q of c) muro('brick', q, 0, P0 + H); }
  // puerta blanca de la sala de máquinas (servicio), con rejillas
  { const w = pared(-5.92, -3.7, -5.92, -1.33); lbox('blanco', w, 0.67, 1.77, P0, P0 + 2.15, 0.005, 0.04); lbox('lead', w, 1.21, 1.225, P0 + 0.03, P0 + 2.1, 0.04, 0.045); for (const u of [0.95, 1.5]) for (const y of [0.25, 1.85]) lbox('lead', w, u - 0.12, u + 0.12, P0 + y, P0 + y + 0.14, 0.04, 0.05); lbox('dark', w, 1.27, 1.3, P0 + 1.0, P0 + 1.14, 0.04, 0.08); }

  // ---------- ventanales ----------
  const hoja = (w, u, a) => { puerta(w, u, a, 2.3, P0 + 0.01, { key: 'glassOff', reveal: 'blanco', depth: 0.08, vidrio: false }); for (const s of [-1, 1]) lbox('blanco', w, u + s * (a / 2 - 0.04) - 0.04, u + s * (a / 2 - 0.04) + 0.04, P0, P0 + 2.31, -0.12, -0.03); lbox('blanco', w, u - a / 2, u + a / 2, P0 + 0.01, P0 + 0.1, -0.12, -0.03); vent(w, u - a / 2, u + a / 2, 2.34, 2.8); };
  // sur: dos corredizas y el ventanal de la sala de reuniones
  { const s = pared(-4.4, 7.55, 4.25, 7.55); for (const [a, b] of [[0, 1.77], [6.82, 8.65]]) { hoja(s, (a + b) / 2, b - a); const c = (a + b) / 2; lbox('blanco', s, c - 0.04, c + 0.04, P0, P0 + 2.3, -0.12, -0.02); }
    for (const [a, b] of [[2.42, 3.36], [3.36, 5.22], [5.22, 6.17]]) { vent(s, a, b, 1.0, 2.8); vent(s, a, b, 0.03, 1.0); } muro('blanco', s, P0, P0 + 2.95); }
  // oeste (u hacia el sur): sector de trabajo entre macizos y recepción al norte
  { const w = pared(-4.46, -6.43, -4.46, 3.32), d = z => z + 6.43; hoja(w, d(2.72), 0.98); vent(w, d(-0.33), d(2.2), 1.0, 2.8); vent(w, d(-1.3), d(-0.36), 1.0, 2.8); vent(w, d(-1.3), d(-0.36), 0.03, 0.97); vent(w, d(-4.6), d(-3.72), 1.0, 2.8); vent(w, d(-6.38), d(-4.62), 1.0, 2.8); muro('brick', w, 0, P0 + H); }
  // este (u hacia el norte): espejo del oeste, con el acceso secundario
  { const w = pared(4.28, 3.32, 4.28, -1.33); hoja(w, 0.6, 0.98); vent(w, 1.13, 3.7, 1.0, 2.8); vent(w, 3.73, 4.62, 1.0, 2.8); vent(w, 3.73, 4.62, 0.03, 0.97); muro('brick', w, 0, P0 + H);
    const v = pared(4.46, -3.7, 4.46, -4.6); vent(v, 0.04, 0.86, 1.0, 2.8); vent(v, 0.04, 0.86, 0.03, 0.97); muro('blanco', v, 0, P0 + H); }
  // norte (u hacia el oeste): recepción, con la puerta principal de dos hojas
  { const n = pared(2.0, -6.5, -4.46, -6.5), d = x => 2.0 - x; hoja(n, d(-0.02), 1.72); lbox('blanco', n, d(-0.02) - 0.05, d(-0.02) + 0.05, P0, P0 + 2.3, -0.12, -0.02);
    vent(n, d(1.85), d(0.88), 1.0, 2.8); vent(n, d(-0.92), d(-1.9), 1.0, 2.8); vent(n, d(-2.05), d(-3.1), 1.0, 2.8); vent(n, d(-3.12), d(-4.4), 1.0, 2.8); muro('brick', n, 0, P0 + H); lbox('blanco', n, d(-4.46) - 0.06, d(-4.46), P0, P0 + 2.8, 0, 0.05); }

  // ---------- linterna: techo inclinado que sube hacia el sur ----------
  { const x0 = -2.16, x1 = 2.19, zs = -1.4, zn = -6.57, b = P0 + 3.5, t = P0 + 5.0, Y = z => b + 0.08 + (t - b - 0.08) * (z - zn) / (zs - zn);
    const sur = pared(x0, zs, x1, zs); vent(sur, 0.1, 2.15, 3.62, 4.82); vent(sur, 2.2, 4.25, 3.62, 4.82); muro('blanco', sur, b, t);
    for (const [x, s] of [[x0, -1], [x1, 1]]) { face('blanco', [V(x, b, zn), V(x, b, zs), V(x, Y(zs), zs), V(x, Y(zn), zn)]); const e = x + s * 0.03, C = [zs - 0.1, zs - 1.32, zs - 1.4, zs - 2.65, zs - 2.73, zs - 3.95, zs - 4.03, zs - 4.75];
      for (let i = 0; i < 8; i += 2) face('glassOff', [V(e, b + 0.1, C[i]), V(e, b + 0.1, C[i + 1]), V(e, Math.max(b + 0.12, Y(C[i + 1]) - 0.1), C[i + 1]), V(e, Y(C[i]) - 0.1, C[i])]); }
    const o = 0.22, g = 0.38, a = [x0 - o, zs + o], c = [x1 + o, zn - o], y0 = z => Y(z), q = [[a[0], a[1]], [c[0], a[1]], [c[0], c[1]], [a[0], c[1]]]; losa('blanco', q, (x, z) => y0(z)); losa('blanco', q, (x, z) => y0(z) + g);
    for (let i = 0; i < 4; i++) { const m = q[i], n = q[(i + 1) % 4]; face('blanco', [V(m[0], y0(m[1]), m[1]), V(n[0], y0(n[1]), n[1]), V(n[0], y0(n[1]) + g, n[1]), V(m[0], y0(m[1]) + g, m[1])]); } }
  // equipos de aire al norte y ventilación blanca (fotos)
  for (const [x, z] of [[-3.6, -7.1], [3.0, -7.2]]) { box('lead', x - 0.45, x + 0.45, P0 + 3.55, P0 + 4.55, z - 0.18, z + 0.18); box('dark', x - 0.38, x + 0.38, P0 + 3.65, P0 + 4.45, z - 0.2, z - 0.185); }
  tubo(V(-4.4, P0 + 3.5, -3.4), V(-4.4, P0 + 3.95, -3.4), 0.09, M.blanco); tubo(V(-4.4, P0 + 3.92, -3.4), V(-4.4, P0 + 4.14, -3.4), 0.16, M.blanco);

  // ---------- canteros de formios (noroeste y sudoeste) ----------
  { const h = new THREE.ConeGeometry(0.05, 1, 3); h.translate(0, 0.5, 0); const mata = new THREE.IcosahedronGeometry(0.42, 1);
    const formio = (x, z) => { for (let k = 0; k < 11; k++) { const m = add(h, K.rnd() < 0.65 ? M.lino : M.lino2, x, 0, z); m.scale.set(1.5, K.R(0.8, 1.45), 1.5); m.rotation.set(K.R(-0.55, 0.55), K.R(0, 6), K.R(-0.55, 0.55)); } };
    for (let i = 0; i < 9; i++) { formio(-6.9 - K.R(0, 0.8), -8.6 + i * 0.85); if (i < 6) formio(-4.6 + i * 0.95, -9.4 - K.R(0, 0.5)); if (i < 8) formio(-4.8 + i * 1.35, 9.4 + K.R(0, 0.9)); }
    for (let i = 0; i < 11; i++) { const m = add(mata, M.arbusto, -8.2 - K.R(0, 0.6), 0.25, -9.2 + i * 0.8); m.scale.set(K.R(1.3, 1.7), K.R(1.0, 1.4), K.R(1.2, 1.5)); m.rotation.y = K.R(0, 6); } }
  const edificio = K.armar(scene);
  K.plano(scene, K.TX.grass, 300, 300, 0, 0, -0.02, 'pasto');
  return { titulo: 'College Offices', edificio, sub: '2025. Medidas de los planos del anexo; terminaciones de las fotos.',
    cams: { noroeste: { nombre: 'Noroeste', p: [-15.5, 1.7, -15.5], t: [-0.5, 2.6, -1], fov: 46, foto: 'admin-oficinas' }, sudoeste: { nombre: 'Sudoeste', p: [-14, 1.9, 17.5], t: [0.5, 2.1, 2], fov: 50, foto: 'admin-oficinas-2' },
      dron: { nombre: 'Dron sudoeste', p: [-19, 7, 21], t: [2, 1.8, 2], fov: 42, foto: 'college-y-oficinas' }, oeste: { nombre: 'Oeste', p: [-24, 5, 2], t: [0, 2.4, 0], fov: 46 }, sur: { nombre: 'Sur', p: [1, 2.2, 23], t: [0, 2.4, 0], fov: 42 },
      norte: { nombre: 'Norte (entrada)', p: [-2, 2, -22], t: [0, 2.4, 0], fov: 44 }, este: { nombre: 'Este', p: [21, 4, 1], t: [0, 2.2, 0], fov: 48 }, aerea: { nombre: 'Aérea', p: [-17, 21, 19], t: [0, 1, 0], fov: 42 } } };
}
