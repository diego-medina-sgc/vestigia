// Sports Hall (2007, Nick Follett), North Campus: nave de 32 x 27 m con techo curvo de chapa que baja casi hasta el piso atrás, frente de
// dos pisos con dos paños celestes, bandas bordó y parasol de lamas, y dos cuerpos bajos bordó a los costados. Más el Dragon Mural (2015).
// Fuentes: plano "Gimnasio" (gimnasio.dwg: plantas, fachada, cortes A-A y B-B; solo contorno, aberturas exteriores, alturas y techo) y fotos
// sports-hall-2009 (costado sudoeste), dragon-mural y DJI_0354 (frente), ogfield-aerea / DJI_0340 (aérea), DJI_0363 y georgian-pergola (costado nordeste).
// Ejes: +z = frente (noroeste real), +x = hacia la derecha mirando el frente (sudoeste real). Origen = eje de la nave.
// x = plano + 94,22 (planta) o + 54,1 (fachada); z = corte B-B + 56,85; y = 0 es el piso de la cancha (+/- 0,00); vereda del frente en 0,5.
// Supuestos: la cara de atrás (sudeste) sale solo del corte (chapa hasta el zócalo); el zócalo bordó de las puntas del frente; el dibujo
// exacto y el texto del mural (la foto lo muestra tapado en parte por las ramas); el banco.
export default function ({ K, THREE, scene }) {
  const { M, V, lbox, box, win, puerta, tubo, contorno, pared, muro, losa, face } = K;
  const mat = (n, o) => (K.M[n] = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .9, name: n, ...o }));
  mat('spCrema', { map: K.texRevoque('#E6DEC8') }); mat('spCeleste', { map: K.texRevoque('#3E9DC6') }); mat('spBordo', { map: K.texRevoque('#75222B') });
  mat('spHormigon', { map: K.TX.concrete }); mat('spGris', { color: 0x6E7375, roughness: .6 }); mat('spMadera', { color: 0x6B3320, roughness: .7 });
  mat('spLama', { color: 0x837D5E, roughness: .7 }); mat('spOscuro', { color: 0x1E1B1A, roughness: 1 });
  { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#A9B6BE'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 128; i += 16) { g.fillStyle = 'rgba(40,55,70,.30)'; g.fillRect(i, 0, 3, 128); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(i + 3, 0, 3, 128); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.m = 2; mat('spChapa', { map: t, roughness: .5, metalness: .3 }); }
  const X = 16.1, Z = 14.35, ZA = 12.75, P0 = 0.5, BL = { frame: 'white', reveal: 'white', sash: false, sill: false, blinds: false, depth: 0.16 };

  // ---------- techo curvo (corte B-B) ----------
  const base = [[-14, .65], [-13.95, 1.95], [-13.65, 2.95], [-13.25, 3.95], [-12.65, 4.95], [-11.35, 6.25], [-10.35, 6.95], [-9.15, 7.55], [-7.65, 8.1], [-5.65, 8.5], [-3.95, 8.65], [-.15, 8.65], [1.85, 8.55], [4.85, 8.4], [7.85, 8.15], [10.35, 7.8], [12.9, 7.5]];
  const curva = new THREE.CatmullRomCurve3(base.map(([z, y]) => V(0, y, z)), false, 'centripetal').getPoints(44).map(p => [p.z, p.y]);
  const alto = z => { for (let i = 1; i < curva.length; i++) if (z <= curva[i][0]) { const [a, b] = [curva[i - 1], curva[i]]; return b[0] - a[0] < 1e-6 ? b[1] : a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0]); } return curva[curva.length - 1][1]; };
  const XT = X + 0.3, fuera = curva.map(([z, y], i) => { const a = curva[Math.max(0, i - 1)], b = curva[Math.min(curva.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [z - (b[1] - a[1]) / L * .28, y + (b[0] - a[0]) / L * .28]; });
  for (let i = 1; i < curva.length; i++) { const [a, b, c, d] = [fuera[i - 1], fuera[i], curva[i - 1], curva[i]];
    face('spChapa', [V(-XT, b[1], b[0]), V(-XT, a[1], a[0]), V(XT, a[1], a[0]), V(XT, b[1], b[0])]);
    for (const s of [-1, 1]) { const q = [V(s * XT, a[1], a[0]), V(s * XT, b[1], b[0]), V(s * XT, d[1] - .06, d[0]), V(s * XT, c[1] - .06, c[0])]; face('lead', s > 0 ? q : q.reverse());
      face('lead', [V(s * XT, c[1] - .06, c[0]), V(s * XT, d[1] - .06, d[0]), V(s * X, d[1] - .06, d[0]), V(s * X, c[1] - .06, c[0])]); } }
  box('spHormigon', -XT, XT, -.1, .65, -14.5, -13.9);   // zócalo donde apoyan los arcos
  tubo(V(-XT, 7.62, 13.02), V(XT, 7.62, 13.02), .11, M.lead);

  // ---------- costados: pared crema bajo la curva, tira de ocho ventanas y cuerpo bajo bordó ----------
  const este = pared(X, ZA, X, -13.95), oeste = pared(-X, -13.95, -X, ZA);
  for (const [w, uz] of [[este, z => ZA - z], [oeste, z => z + 13.95]]) {
    win(w, uz(.75), 4.62, 19.4, 1.2, { frame: 'spGris', reveal: 'spGris', sash: false, sill: false, blinds: false, grid: [8, 1], depth: .2, glass: 'glassOff' });
    for (let i = 0; i <= 8; i++) { const u = uz(.75) - 9.7 + i * 2.425; lbox('spGris', w, u - .09, u + .09, 4.62, 5.82, -.18, .05); }
    lbox('spGris', w, uz(.75) - 9.85, uz(.75) + 9.85, 5.82, 5.97, -.02, .1);
    for (const [z0, z1, y] of [[-11.6, 10.7, 0], [10.7, ZA, 3.3]]) { const [a, b] = [uz(z0), uz(z1)].sort((p, q) => p - q); muro('spCrema', w, y, 6.1, a, b); }   // abajo, desde z = 10,7, sigue la vidriera de la punta
    for (let i = 1; i < curva.length; i++) { let z0 = Math.min(curva[i - 1][0], ZA), z1 = Math.min(curva[i][0], ZA); if (z1 - z0 < 1e-4) continue;
      for (const [p, q, y] of z0 >= -11.6 ? [[z0, z1, 6.1]] : z1 <= -11.6 ? [[z0, z1, 0]] : [[z0, -11.6, 0], [-11.6, z1, 6.1]]) { const f = [K.lp(w, uz(p), y, 0), K.lp(w, uz(q), y, 0), K.lp(w, uz(q), alto(q), 0), K.lp(w, uz(p), alto(p), 0)]; face('spCrema', w === oeste ? f : [f[1], f[0], f[3], f[2]]); } }
    const [c, d] = [uz(ZA), uz(11.85)].sort((p, q) => p - q); lbox('spHormigon', w, c, d, 3.45, 6.65, 0, .04);   // machón de hormigón visto
  }
  const HB = 4.23, cuerpo = (pts, uz, puertas, servicio) => { const ws = contorno(pts, true), w = ws[1];
    for (const z of puertas) { puerta(w, uz(z), 1.95, 2.25, 0, { key: 'spGris', reveal: 'spGris', depth: .75, vidrio: false }); lbox('spOscuro', w, uz(z) - .012, uz(z) + .012, 0, 2.25, -.75, -.735); for (const e of [-.3, .3]) lbox('glassOff', w, uz(z) + e - .07, uz(z) + e + .07, 1.05, 1.85, -.75, -.735); }
    for (const z of servicio) { lbox('spGris', w, uz(z) - .75, uz(z) + .75, .02, 2.15, .01, .05); lbox('spOscuro', w, uz(z) - .012, uz(z) + .012, .02, 2.15, .05, .055); }
    for (const q of ws) { muro('spBordo', q, -.1, HB); lbox('spHormigon', q, -.06, q.L + .06, HB, HB + .14, -.4, .06); }
    losa('spHormigon', pts, HB + .1); return w; };
  cuerpo([[X, 10.7], [17.35, 10.7], [17.35, -9], [X, -9]], z => 10.7 - z, [9.45, -7.7], []);
  const no = cuerpo([[-X, -9], [-17.85, -9], [-17.85, 10.7], [-X, 10.7]], z => z + 9, [9.45, -7.7], [-1, .9, 2.8]);
  // arcos pintados en la pared del patio nordeste (aérea)
  for (const [a, b] of [[4.2, 8], [-6, -2.2]]) { const u = z => z + 9; lbox('white', no, u(a), u(a) + .07, 0, 2.3, .003, .012); lbox('white', no, u(b) - .07, u(b), 0, 2.3, .003, .012); lbox('white', no, u(a), u(b), 2.23, 2.3, .003, .012); }

  // ---------- frente, planta baja (z = 14,35) ----------
  const f = pared(-X, Z, X, Z), U = x => x + X;
  for (const c of [-14.1, -2.03, 2.03, 14.1]) { win(f, U(c), 1.15, 3.6, 1.95, { ...BL, grid: [2, 1] }); lbox('white', f, U(c) - 1.8, U(c) + 1.8, 1.72, 1.8, -.12, -.04); }
  for (const c of [-6.05, 6.05]) {   // dos puertas dobles juntas, grises, bien hundidas bajo el paño celeste
    puerta(f, U(c), 3.7, 2.5, P0, { key: 'spGris', reveal: 'white', depth: .95, vidrio: false });
    for (const d of [-1.85, 0, 1.85]) lbox('spOscuro', f, U(c) + d - .02, U(c) + d + .02, P0, 3, -.95, -.93);
    for (const h of [-.925, .925]) { lbox('spOscuro', f, U(c + h) - .01, U(c + h) + .01, P0, 3, -.95, -.935); for (const e of [-.22, .22]) lbox('glassOff', f, U(c + h + e) - .07, U(c + h + e) + .07, 1.4, 2.25, -.95, -.93); }
  }
  for (const s of [-1, 1]) for (const c of [5.05, 7.05, 9.2, 11.2]) win(f, U(s * c), 4.78, .55, .72, { frame: 'spGris', reveal: 'spCrema', sash: false, sill: false, blinds: false, depth: .42, glass: 'glassOff' });
  const paño = (k, a, b, y0, y1) => muro(k, f, y0, y1, U(a), U(b));
  for (const s of [-1, 1]) { const o = (a, b) => s > 0 ? [a, b] : [-b, -a];
    paño('spCeleste', ...o(4.05, 12.1), P0, 6.3);
    paño('spBordo', ...o(12.1, X), 0, 1.1); paño('white', ...o(12.1, X), 1.1, 3.3); paño('spBordo', ...o(0, 4.05), P0, 1.1); paño('white', ...o(0, 4.05), 1.1, 3.3);
    // caja celeste del primer piso: laterales, tapa y remate
    for (const x of [s * 4.05, s * 12.1]) face('spCeleste', [V(x, 3.3, ZA), V(x, 3.3, Z), V(x, 6.3, Z), V(x, 6.3, ZA)]);
    const [a, b] = o(4.05, 12.1); box('spCeleste', a, b, 6.2, 6.32, ZA, Z);
    // puntas: vidriera de esquina con losa arriba y repisa abajo, que doblan al costado
    const [p, q] = o(12.1, 16.9); box('white', p, q, 3.2, 3.45, 10.75, Z + .75); face('white', [V(p, 3.2, 10.75), V(q, 3.2, 10.75), V(q, 3.2, Z + .75), V(p, 3.2, Z + .75)]); box('white', p, q, .95, 1.1, 10.75, Z + .45);
    const l = s > 0 ? pared(X, Z, X, 10.7) : pared(-X, 10.7, -X, Z), u = z => s > 0 ? Z - z : z - 10.7;
    win(l, u(11.55), 1.15, 1.5, 1.95, { ...BL, frame: 'spGris', grid: [1, 2] }); muro('spBordo', l, 0, 1.1); muro('spHormigon', l, 1.1, 3.3);
  }
  // losa del balcón del centro, columnas y baranda de cables
  box('white', -4.05, 4.05, 3.2, 3.68, ZA, Z + .55); face('white', [V(-4.05, 3.2, Z), V(4.05, 3.2, Z), V(4.05, 3.2, Z + .55), V(-4.05, 3.2, Z + .55)]);
  for (const x of [-4.05, 0, 4.05]) box('white', x - .13, x + .13, P0, 3.2, Z - .1, Z + .12);
  for (let i = 0; i < 6; i++) box('dark', -4.05, 4.05, 3.84 + i * .15, 3.86 + i * .15, Z + .4, Z + .42);
  for (const x of [-4, -2, 0, 2, 4]) box('dark', x - .025, x + .025, 3.68, 4.65, Z + .38, Z + .43);

  // ---------- frente, primer piso retirado (z = 12,75) ----------
  const g = pared(-X, ZA, X, ZA);
  for (const c of [-14.1, -2.03, 2.03, 14.1]) win(g, U(c), 4.65, 3.6, 1.12, { ...BL, grid: [2, 1], glass: 'glassOff' });
  for (const [a, b] of [[-X, -12.1], [-4.05, 4.05], [12.1, X]]) { muro('spBordo', g, 3.3, 4.58, U(a), U(b)); muro('spCrema', g, 4.58, 6.65, U(a), U(b)); }
  for (const s of [-1, 1]) muro('spCrema', g, 6, 6.65, U(s > 0 ? 4.05 : -12.1), U(s > 0 ? 12.1 : -4.05));
  face('spOscuro', [V(-X, 6.65, ZA - .3), V(X, 6.65, ZA - .3), V(X, 7.55, ZA - .3), V(-X, 7.55, ZA - .3)]);   // tira alta en sombra
  face('spCrema', [V(-X, 6.65, ZA), V(X, 6.65, ZA), V(X, 6.65, ZA - .3), V(-X, 6.65, ZA - .3)]);
  box('spMadera', -X, X, 7.28, 7.5, ZA - .2, ZA);
  for (let i = 0; i <= 8; i++) { const x = -X + .12 + i * (2 * X - .24) / 8;
    if (Math.abs(x) < 4.3 || Math.abs(x) > 12) box('spHormigon', x - .12, x + .12, 3.45, 6.75, ZA, ZA + .12);
    // ménsula de madera laminada, más fina en la punta
    const A = [[ZA - .3, 6.75], [ZA + .5, 6.75], [15.9, 7.02], [15.9, 7.3], [ZA - .3, 7.72]];
    for (const d of [-.09, .09]) { face('spMadera', [0, 1, 2, 3].map(j => V(x + d, A[j][1], A[j][0]))); face('spMadera', [A[0], A[3], A[4]].map(p => V(x + d, p[1], p[0]))); }
    for (let j = 0; j < 4; j++) face('spMadera', [V(x - .09, A[j][1], A[j][0]), V(x + .09, A[j][1], A[j][0]), V(x + .09, A[j + 1][1], A[j + 1][0]), V(x - .09, A[j + 1][1], A[j + 1][0])]);
  }
  // parasol: lamas a lo largo sobre las ménsulas
  for (let i = 0; i < 17; i++) { const z = 13.22 + i * .175, y = 7.76 - (z - ZA) * .118; box('spLama', -XT, XT, y, y + .035, z - .078, z + .078); }
  for (let x = -XT; x <= XT + .01; x += XT / 16) face('spLama', [V(x - .03, 7.74, 13.1), V(x + .03, 7.74, 13.1), V(x + .03, 7.38, 16.1), V(x - .03, 7.38, 16.1)]);
  box('lead', -XT, XT, 7.3, 7.42, 16.08, 16.13);

  // ---------- vereda del frente con un escalón ----------
  box('spHormigon', -17.6, 17.6, -.1, P0, 10.75, 16.9); box('spHormigon', -17.95, 17.95, -.1, .25, 10.75, 17.3);
  // banco bajo el mural
  for (const x of [8.5, 11]) box('spMadera', x - .05, x + .05, P0, P0 + .42, Z + .3, Z + .7);
  box('spMadera', 8.2, 11.3, P0 + .42, P0 + .48, Z + .28, Z + .75); box('spMadera', 8.2, 11.3, P0 + .62, P0 + .95, Z + .24, Z + .29);

  const edificio = K.armar(scene);

  // ---------- Dragon Mural: azulejos naranjas con un dragón rojo; grupo aparte para poder tocarlo ----------
  const mural = new THREE.Group(); mural.name = 'Dragon Mural'; mural.userData.id = 'ndragon';
  { const S = 768, c = document.createElement('canvas'); c.width = c.height = S; const d = c.getContext('2d'), n = 20, t = S / n;
    for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { d.fillStyle = `hsl(${K.R(31, 38)},${K.R(70, 84)}%,${K.R(60, 69)}%)`; d.fillRect(i * t * 2 + (j % 2) * t, j * t, t * 2 - 1.5, t - 1.5); }
    d.scale(S / 100, S / 100); const rojo = '#C4182A', osc = '#8E1220';
    const forma = (col, s) => { d.fillStyle = col; d.fill(new Path2D(s)); };
    // ala grande y ala de atrás, con puntas
    forma(osc, 'M44 46 C50 34 60 20 78 12 C76 20 80 24 88 26 C80 30 79 35 84 41 C74 39 68 42 68 50 C60 46 52 48 46 54 Z');
    forma(rojo, 'M38 48 C34 32 24 20 10 14 C14 22 12 27 6 31 C14 33 16 37 13 44 C21 41 26 44 27 51 C31 48 36 49 40 54 Z');
    // cuello, cabeza y cuernos
    forma(rojo, 'M36 62 C33 48 36 34 45 26 C49 22 54 21 58 23 L68 29 C71 31 70 34 66 34 L59 34 C61 37 58 40 54 38 C49 42 49 50 53 58 Z'); forma(rojo, 'M46 26 L40 12 L52 22 Z M52 23 L51 11 L58 23 Z');
    // cuerpo, lomo con espinas y cola en flecha
    forma(rojo, 'M34 56 C40 50 54 50 62 58 C70 66 78 70 86 64 C90 60 90 54 86 50 L95 47 L95 58 L92 55 C95 64 91 73 82 75 C72 77 64 72 58 72 C50 76 40 74 35 68 Z');
    forma(rojo, 'M38 68 L34 82 L29 84 L40 85 L46 71 Z M54 70 L56 82 L51 85 L62 85 L62 70 Z');
    d.fillStyle = '#FFE9B0'; d.beginPath(); d.arc(56, 28, 1.3, 0, 7); d.fill();
    // llamas al pie
    forma(osc, 'M46 100 C46 95 48 93 49 89 C51 93 53 94 53 97 C54 92 57 90 58 85 C61 89 63 90 65 90 C66 86 69 84 71 81 C73 86 76 88 79 89 C81 86 84 85 86 84 C86 89 90 93 95 97 L98 100 Z');
    d.strokeStyle = '#F2A33A'; d.lineWidth = .8; d.stroke(new Path2D('M55 99 C62 90 80 88 90 98'));
    d.fillStyle = osc; d.font = 'bold 5.6px Georgia, serif'; d.fillText("DRAGON'S", 8, 88); d.fillText('FLAME', 8, 95);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshStandardMaterial({ map: tx, roughness: .45, name: 'dragonMural' })); p.position.z = .035; p.receiveShadow = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(3.08, 3.08, .05), M.spMadera); m.position.z = .005; mural.add(m, p); mural.position.set(10.05, 3.0, Z); edificio.add(mural); }

  K.plano(scene, K.TX.grass, 300, 300, 0, 0, -0.02, 'pasto');
  return { titulo: 'Sports Hall', edificio, sub: 'North Campus, 2007. Medidas del plano del gimnasio; terminaciones de las fotos.',
    cams: { mural: { nombre: 'Frente y Dragon Mural', p: [4, 1.9, 41], t: [4, 1.7, 14], fov: 45, foto: 'dragon-mural' }, costado: { nombre: 'Desde la cancha (2009)', p: [68, 1.7, 18], t: [16, 4.6, 8.6], fov: 40, foto: 'sports-hall-2009' },
      aerea: { nombre: 'Aérea', p: [-87, 48, 24], t: [-6, 3, 2], fov: 28, foto: 'ogfield-aerea' }, nordeste: { nombre: 'Nordeste', p: [-62, 2, 32], t: [-14, 3.8, 6], fov: 30, foto: 'georgian-pergola' },
      atras: { nombre: 'Atrás (solo plano)', p: [30, 14, -44], t: [0, 3, 0], fov: 45 }, dragon: { nombre: 'Dragon Mural', p: [9, 2.2, 23], t: [9.4, 3, 14], fov: 45 } } };
}
