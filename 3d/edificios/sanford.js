// Sanford Quincho (pool house junto a la Sanford Pool): volumen bajo blanco con zócalo de ladrillo y techo de chapa
// acanalada gris oscura a cuatro aguas.
// Fuentes (ficha en scratchpad/fichas/sanford.md):
//  - Contorno: campus.geojson, sid 'sanford', polígono principal de 30,3 × 14,2 m (los otros dos polígonos con ese sid
//    son curvos y no son el edificio). Implantación general y cad-sobre-mapa: "Sanford Quincho" con la Sanford Pool
//    pegada al lado largo sur, el Sanford Gymnasium al oeste y un tercio oeste dividido (servicio y oficinas).
//  - DWG fuentes/planos/dwg/quincho (solo contorno, fachada y techos): salón de 17,9 × 15 m con techo a cuatro aguas
//    (limatón del lado este de ~5 m), franja de servicio y ala de oficinas al oeste; fachada "FRENTE" = testero este:
//    puerta a la izquierda (lado pileta) y tres ventanas.
//  - Fotos: #377 (Sandford/IMG_20210204_134500) y #90 (Buildings-38): esquina sureste, testero este con puerta vidriada
//    y tres ventanas, galería sobre postes blancos a lo largo del lado de la pileta, chimenea gris alta atrás;
//    #91 (Buildings-39) y #378/#379 (IMG_20210204_134536): frente norte con la entrada bajo un alerito de chapa clara
//    y el cartel "Sanford Quincho"; el limatón oeste del techo termina apenas pasando la entrada; #547/#593 (aérea):
//    techo oscuro con el lado largo paralelo a la pileta. #458 (b25): pileta con baranda blanca.
// Ejes: x a lo largo del lado largo (x negativo = este, punta del salón; x positivo = oeste, hacia el gimnasio);
//   z hacia el frente: +z = fachada norte con la entrada (lejos de la pileta), -z = atrás, lado de la pileta (sur);
//   -x = testero este (el "FRENTE" del plano, fotos #377/#90); +x = testero oeste, mirando al gimnasio.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, add, tubo, face } = K;
  K.tono('stucco', { revoque: '#EFEDE6', blender: {} });
  K.M.stucco.userData = { c1: '#E7E4DC', c2: '#F4F2EC' };
  // zócalo de ladrillo común rojizo, junta clara (fotos)
  K.tono('brick', { ladrillo: ['#A4533B', '#93472F', '#B05E44', '#8A4430', '#A85B42', '#9C4E37'], mortero: '#BDB09C', blender: { c1: '#9A4C35', c2: '#AE5C42', v0: '#82402D', v1: '#B8664A', mortero: '#B9AC98' } });
  // chapa acanalada gris grafito: color propio (llega a Blender) y un map gris claro solo para marcar la onda
  const cc = document.createElement('canvas'); cc.width = cc.height = 64; const gc = cc.getContext('2d');
  for (let x = 0; x < 64; x += 8) { const gr = gc.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#C8C8C8'); gr.addColorStop(.5, '#FFFFFF'); gr.addColorStop(1, '#C8C8C8'); gc.fillStyle = gr; gc.fillRect(x, 0, 8, 64); }
  const tc = new THREE.CanvasTexture(cc); tc.wrapS = tc.wrapT = THREE.RepeatWrapping; tc.colorSpace = THREE.SRGBColorSpace; tc.userData = { m: 0.6 };
  K.M.roof = new THREE.MeshStandardMaterial({ map: tc, color: 0x5A5E63, roughness: .5, metalness: .35, name: 'chapaGris', side: THREE.DoubleSide });
  K.M.alero = new THREE.MeshStandardMaterial({ color: 0xA9BCCB, roughness: .35, metalness: .45, name: 'chapaClara', side: THREE.DoubleSide });   // alerito de la entrada (chapa galvanizada, se ve celeste)
  K.M.chimenea = new THREE.MeshStandardMaterial({ color: 0x8E908D, roughness: .9, name: 'chimenea', side: THREE.DoubleSide });
  K.M.aire = new THREE.MeshStandardMaterial({ color: 0xE6E6E1, roughness: .5, name: 'aire', side: THREE.DoubleSide });
  K.M.cartel = new THREE.MeshStandardMaterial({ color: 0x8E1F22, roughness: .6, name: 'cartel', side: THREE.DoubleSide });
  K.M.agua = new THREE.MeshStandardMaterial({ color: 0x3BA7C6, roughness: .08, metalness: .2, name: 'agua', side: THREE.DoubleSide });
  K.M.galpon = new THREE.MeshStandardMaterial({ color: 0x8A9096, roughness: .55, metalness: .4, name: 'galpon', side: THREE.DoubleSide });
  K.M.losa = new THREE.MeshStandardMaterial({ color: 0xB9B6AE, roughness: .9, name: 'losa', side: THREE.DoubleSide });

  const X0 = -15.15, X1 = 15.15, Z0 = -7.1, Z1 = 7.1;   // contorno del mapa: 30,3 × 14,2 m
  const XM = 4.6;                                          // fin del techo alto (salón + pasillo) y comienzo del ala oeste, más baja
  const H = 3.3, RISE = 2.8, ZOC = 0.85;                   // altura de pared, subida del techo, zócalo de ladrillo
  const GAL = 2.1;                                         // galería del lado de la pileta (fotos #90 / #377)
  const PUERTA_E = -5.0;                                   // puerta vidriada del testero este (z)
  const ENT = 2.5;                                         // entrada norte (x), bajo el alerito

  // ventana de aluminio blanco corrediza (dos hojas) con cortinas blancas detrás
  // (corregido el 23/12: las cortinas tapaban casi todo el vidrio y de lejos quedaba una rendija negra; en las fotos #91, #90 y #377
  // la ventana se lee oscura, apaisada, de dos hojas, con un paño de cortina gris verdoso y marco de aluminio)
  K.M.cortina = new THREE.MeshStandardMaterial({ color: 0x9FAAA3, roughness: .95, name: 'cortina', side: THREE.DoubleSide });
  K.M.aluminio = new THREE.MeshStandardMaterial({ color: 0xF4F4F1, roughness: .45, name: 'aluminio', side: THREE.DoubleSide });
  const ventana = (w, u, ancho = 2.1, sill = 1.0, alto = 1.15) => {
    win(w, u, sill, ancho, alto, { frame: 'aluminio', sash: false, grid: [2, 1], reveal: 'stucco', sill: true, sillKey: 'aluminio', blinds: false, glass: 'glassOff', depth: 0.1 });
    const mk = 0.09; lbox('aluminio', w, u - ancho / 2 - mk, u - ancho / 2, sill, sill + alto, 0, 0.03); lbox('aluminio', w, u + ancho / 2, u + ancho / 2 + mk, sill, sill + alto, 0, 0.03); lbox('aluminio', w, u - ancho / 2 - mk, u + ancho / 2 + mk, sill + alto, sill + alto + mk, 0, 0.03);
    // cortinas juntas al medio, delante del vidrio; a los costados se ve oscuro
    lbox('cortina', w, u - ancho * 0.24, u - 0.03, sill + 0.07, sill + alto - 0.07, -0.062, -0.055);
    lbox('cortina', w, u + 0.03, u + ancho * 0.2, sill + 0.07, sill + alto - 0.07, -0.062, -0.055);
  };
  // puerta vidriada de dos hojas con marco de aluminio blanco y cortinas (o pasillo detrás)
  const vidriada = (w, u, ancho, alto, cortina = true) => {
    win(w, u, 0.02, ancho, alto, { frame: 'white', sash: false, grid: [2, 1], reveal: 'stucco', sill: false, blinds: false, glass: 'glassOff', depth: 0.18 });
    if (cortina) for (const [p, q] of [[u - ancho / 2 + 0.07, u - 0.06], [u + 0.06, u + ancho / 2 - 0.07]]) lbox('cortina', w, p + (q - p) * 0.12, q - (q - p) * 0.12, 0.12, alto - 0.1, -0.142, -0.135);
  };

  // ---- testero este (-x): puerta vidriada del lado de la pileta y tres ventanas (plano "FRENTE", fotos #377 / #90) ----
  const wE = wall(X0, Z0, X0, Z1, -1, 0), uE = z => z - Z0;
  vidriada(wE, uE(PUERTA_E), 1.9, 2.3);
  for (const z of [-0.9, 2.4, 5.3]) ventana(wE, uE(z));
  // ---- frente norte (+z): cuatro ventanas del salón (plano) y la entrada con vidrio (fotos #91 / #378) ----
  const wN = wall(X0, Z1, X1, Z1, 0, 1), uN = x => x - X0;
  for (const x of [-12.9, -9.5, -6.0, -2.4]) ventana(wN, uN(x), 2.2);
  vidriada(wN, uN(ENT), 1.9, 2.4, false);
  ventana(wN, uN(10.5), 1.2, 1.2, 1.1);                                     // ala oeste (detrás del ciprés)
  // ---- atrás (-z, galería sobre la pileta): puerta del pasillo y ventanas (plano + #90) ----
  const wS = wall(X1, Z0, X0, Z0, 0, -1), uS = x => X1 - x;
  for (const x of [-12.0, -7.6, -3.2]) ventana(wS, uS(x), 1.9);
  vidriada(wS, uS(2.2), 1.0, 2.2, false);                                    // salida del pasillo a la pileta (se ve por la entrada en #378)
  for (const x of [6.4, 9.6, 12.9]) ventana(wS, uS(x), 1.1, 1.2, 1.1);       // ventanas chicas del ala oeste bajo la galería (#90)
  // ---- testero oeste (+x), hacia el gimnasio: sin fotos; dos ventanas chicas ----
  const wO = wall(X1, Z1, X1, Z0, 1, 0), uO = z => Z1 - z;
  for (const z of [3.0, -3.0]) ventana(wO, uO(z), 1.1, 1.2, 1.1);

  cuerpo('stucco', X0, XM, 0, H, Z0, Z1, { sinEste: true });
  cuerpo('stucco', XM, X1, 0, H, Z0, Z1, { sinOeste: true });

  // zócalo de ladrillo (~0,85 m), apenas saliente, cortado en las puertas
  const zocalo = (w, L, cortes) => { let u = 0; for (const [a, b] of [...cortes, [L, L]].sort((p, q) => p[0] - q[0])) { if (a > u) lbox('brick', w, u, a, 0, ZOC, 0, 0.03); u = Math.max(u, b); } };
  zocalo(wE, Z1 - Z0, [[uE(PUERTA_E) - 0.95, uE(PUERTA_E) + 0.95]]);
  zocalo(wN, X1 - X0, [[uN(ENT) - 0.95, uN(ENT) + 0.95]]);
  zocalo(wS, X1 - X0, [[uS(2.2) - 0.5, uS(2.2) + 0.5]]);
  zocalo(wO, Z1 - Z0, []);

  // ---- techos de chapa a cuatro aguas con limatones más empinados en las puntas (plano de techos: ~5 m) ----
  const techo = (x0, x1, z0, z1, y, rise, ov, hd, ovS = ov) => {
    const half = (z1 - z0) / 2, k = rise / half, zc = (z0 + z1) / 2, yr = y + rise, ye = y - ov * k;
    const A = x0 - ov, B = x1 + ov, C0 = z0 - ovS, C1 = z1 + ov, yeS = y - ovS * k;
    const a = Math.min(A + hd * (1 + ov / half), (x0 + x1) / 2), b = Math.max(B - hd * (1 + ov / half), (x0 + x1) / 2);
    face('roof', [V(A, ye, C1), V(B, ye, C1), V(b, yr, zc), V(a, yr, zc)]);
    face('roof', [V(B, yeS, C0), V(A, yeS, C0), V(a, yr, zc), V(b, yr, zc)]);
    face('roof', [V(A, yeS, C0), V(A, ye, C1), V(a, yr, zc)]);
    face('roof', [V(B, ye, C1), V(B, yeS, C0), V(b, yr, zc)]);
    for (const [p, q] of [[V(a, yr, zc), V(b, yr, zc)], [V(A, ye, C1), V(a, yr, zc)], [V(A, yeS, C0), V(a, yr, zc)], [V(B, ye, C1), V(b, yr, zc)], [V(B, yeS, C0), V(b, yr, zc)]]) K.cumbrera(p, q, 'roof');
    for (const [p, q] of [[V(A, ye, C1), V(B, ye, C1)], [V(A, ye, C1), V(A, ye, C0 + 0.01)], [V(B, ye, C1), V(B, ye, C0 + 0.01)]]) tubo(p.clone().add(V(0, -0.08, 0)), q.clone().add(V(0, -0.08, 0)), 0.08, M.dark);
    face('white', [V(A, ye - 0.05, C0), V(B, ye - 0.05, C0), V(B, ye - 0.05, C1), V(A, ye - 0.05, C1)]);   // cielorraso del alero
    return { ye, k };
  };
  const t1 = techo(X0, XM, Z0, Z1, H, RISE, 0.55, 5.1);
  techo(XM, X1, Z0, Z1, H, 2.0, 0.55, 4.0);
  // ---- galería del lado de la pileta: chapa casi plana sobre postes blancos, canaleta afuera (#90 / #377) ----
  { const A = X0 - 0.55, B = X1 + 0.55, zi = Z0 - 0.5, ze = Z0 - GAL, yi = t1.ye + 0.01, yo = 2.9;
    face('roof', [V(B, yi, zi), V(A, yi, zi), V(A, yo, ze), V(B, yo, ze)]);
    face('white', [V(A, yo - 0.06, ze), V(B, yo - 0.06, ze), V(B, yi - 0.06, zi), V(A, yi - 0.06, zi)]);
    box('white', A, B, yo - 0.2, yo, ze - 0.02, ze + 0.12);                                                   // viga blanca
    tubo(V(A, yo - 0.05, ze - 0.08), V(B, yo - 0.05, ze - 0.08), 0.09, M.dark);                              // canaleta
    for (const x of K.spaced(X0 + 0.1, X1, 3.4).concat([X0 + 0.1])) box('white', x - 0.09, x + 0.09, 0, yo - 0.2, ze + 0.02, ze + 0.2);
    // bajadas negras: salen de la canaleta y vuelven a la pared en curva (#90)
    for (const x of [-13.6, -9.8, -5.4, -1.0, 4.0, 8.0, 11.3, 14.4]) {
      tubo(V(x, yo - 0.1, ze - 0.06), V(x, yo - 0.45, ze + 0.4), 0.05, M.dark); tubo(V(x, yo - 0.45, ze + 0.4), V(x, 2.0, Z0 - 0.08), 0.05, M.dark);
      tubo(V(x, 2.0, Z0 - 0.08), V(x, 0.05, Z0 - 0.08), 0.05, M.dark);
    }
    box('losa', A, B, 0, 0.06, ze - 0.3, Z0);                                                               // piso de la galería
  }
  // bajadas del testero este y del frente (#377, #91)
  for (const z of [-6.5, 0.75, 6.6]) tubo(V(X0 - 0.08, t1.ye - 0.1, z), V(X0 - 0.08, 0.05, z), 0.05, M.dark);
  for (const x of [-14.6, -0.15]) tubo(V(x, t1.ye - 0.1, Z1 + 0.08), V(x, 0.05, Z1 + 0.08), 0.05, M.dark);

  // ---- entrada norte: alerito de chapa clara sobre dos postes negros, cartel, faroles (#378 / #91) ----
  { const xa = ENT - 2.3, xb = ENT + 2.1, zf = Z1 + 2.1, y0 = 2.95, y1 = 2.62;
    face('alero', [V(xa, y0, Z1), V(xb, y0, Z1), V(xb, y1, zf), V(xa, y1, zf)]);
    face('alero', [V(xb, y1 - 0.03, zf), V(xa, y1 - 0.03, zf), V(xa, y0 - 0.03, Z1), V(xb, y0 - 0.03, Z1)]);
    box('dark', xa, xb, y1 - 0.12, y1, zf - 0.08, zf);                                                     // perfil del borde
    for (const x of [xa + 0.1, xb - 0.1]) box('dark', x - 0.06, x + 0.06, 0, y1 - 0.05, zf - 0.14, zf - 0.02);
    box('stucco', ENT - 1.6, ENT - 1.3, 0, 2.5, Z1, Z1 + 0.06);                                             // listón blanco a la izq. de la puerta
    box('dark', ENT + 1.3, ENT + 2.05, 1.75, 1.95, Z1, Z1 + 0.03); box('cartel', ENT + 1.3, ENT + 1.38, 1.75, 1.95, Z1 + 0.03, Z1 + 0.035);   // "Sanford Quincho"
    for (const x of [ENT - 1.95, ENT + 2.25]) { box('dark', x - 0.1, x + 0.1, 2.0, 2.4, Z1 + 0.05, Z1 + 0.25); box('glassOff', x - 0.07, x + 0.07, 2.05, 2.35, Z1 + 0.08, Z1 + 0.22); }
    box('losa', xa - 0.6, xb + 2.5, 0, 0.06, Z1, Z1 + 2.4);                                                 // vereda de la entrada
    for (const x of [xa - 0.2, xb + 0.8]) box('chimenea', x - 0.3, x + 0.3, 0, 0.55, Z1 + 0.5, Z1 + 1.1);   // macetones
  }
  // ---- chimenea gris alta del ala de servicio (#90, #377, #378) y ventiletes de cumbrera ----
  { const x = 7.0, z = 1.0, top = 7.3; box('chimenea', x - 0.38, x + 0.38, 3.8, top, z - 0.38, z + 0.38); box('chimenea', x - 0.46, x + 0.46, top, top + 0.12, z - 0.46, z + 0.46); box('dark', x - 0.3, x + 0.3, top + 0.12, top + 0.4, z - 0.3, z + 0.3); }
  for (const x of [-7.5, -0.2]) { box('lead', x - 0.35, x + 0.35, H + RISE - 0.05, H + RISE + 0.35, -0.35, 0.35); box('lead', x - 0.42, x + 0.42, H + RISE + 0.35, H + RISE + 0.42, -0.42, 0.42); }
  // ---- equipos de aire: uno sobre el faldón norte cerca de la entrada (#91) y otro en el limatón este (#377) ----
  { const yN = H + (Z1 - 5.95) * t1.k; box('dark', -1.0, 0.0, yN - 0.15, yN + 0.02, 5.75, 6.15); box('aire', -1.0, 0.0, yN + 0.02, yN + 0.8, 5.8, 6.15); box('dark', -0.92, -0.08, yN + 0.1, yN + 0.72, 6.15, 6.16); }
  { const xA = X0 + 1.3, yE = H + 1.3 * RISE / 5.1; box('dark', xA - 0.2, xA + 0.2, yE - 0.2, yE + 0.02, 1.2, 2.2); box('aire', xA - 0.2, xA + 0.15, yE + 0.02, yE + 0.8, 1.25, 2.15); box('dark', xA - 0.21, xA - 0.2, yE + 0.1, yE + 0.72, 1.33, 2.07); }

  const edificio = K.armar(scene);

  // ---- entorno: pileta con deck y baranda blanca al sur, gimnasio de chapa al oeste, ciprés y árboles ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  { const px0 = -18.4, px1 = 6.6, pz0 = -27.1, pz1 = -14.1;                 // pileta 25 × 13 m (dwg sanfordpool); corrida 2,5 m al sur del contorno del mapa para dejar la vereda de #90
    const deck = new THREE.Mesh(new THREE.BoxGeometry(px1 - px0 + 4, 0.1, pz1 - pz0 + 4), K.M.losa); deck.position.set((px0 + px1) / 2, 0.05, (pz0 + pz1) / 2); deck.receiveShadow = true; scene.add(deck);
    const agua = new THREE.Mesh(new THREE.PlaneGeometry(px1 - px0, pz1 - pz0), K.M.agua); agua.rotation.x = -Math.PI / 2; agua.position.set((px0 + px1) / 2, 0.12, (pz0 + pz1) / 2); scene.add(agua);
    const borde = new THREE.MeshStandardMaterial({ color: 0x4FB3D9, roughness: .5, name: 'bordePileta' });
    for (const [w, d, x, z] of [[px1 - px0 + 0.8, 0.4, (px0 + px1) / 2, pz1 + 0.2], [px1 - px0 + 0.8, 0.4, (px0 + px1) / 2, pz0 - 0.2], [0.4, pz1 - pz0, px0 - 0.2, (pz0 + pz1) / 2], [0.4, pz1 - pz0, px1 + 0.2, (pz0 + pz1) / 2]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), borde); b.position.set(x, 0.13, z); scene.add(b); }
    // baranda blanca del lado del quincho (#90, #378, #458)
    const zb = pz1 + 2.0, mb = K.M.white;
    for (let x = px0 - 1.5; x <= px1 + 1.5; x += 0.12) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.1, 0.04), mb); p.position.set(x, 0.65, zb); scene.add(p); }
    for (const y of [0.15, 1.15]) { const r = new THREE.Mesh(new THREE.BoxGeometry(px1 - px0 + 3, 0.06, 0.06), mb); r.position.set((px0 + px1) / 2, y + 0.05, zb); scene.add(r); }
    for (let x = px0 - 1.5; x <= px1 + 1.6; x += 2.5) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.25, 0.1), mb); p.position.set(x, 0.7, zb); scene.add(p); }
  }
  // gimnasio Sanford (galpón gris) al oeste, de fondo en #377 / #90
  { const g = new THREE.Mesh(new THREE.BoxGeometry(20, 7, 34), K.M.galpon); g.position.set(36, 3.5, -2); g.userData.sinRender = true; g.castShadow = g.receiveShadow = true; scene.add(g);
    // techo a dos aguas bajo: prisma triangular (base 20 m, subida 2,5 m)
    const r = new THREE.Mesh(new THREE.CylinderGeometry(11.55, 11.55, 34, 3), K.M.galpon); r.rotation.x = -Math.PI / 2; r.scale.set(1, 1, 0.144); r.position.set(36, 7 + 0.83, -2); r.userData.sinRender = true; r.castShadow = true; scene.add(r); }
  K.camino(scene, ENT, Z1 + 2.4, ENT, 26, 2.2, K.TX.concrete, 'losa');               // camino a la entrada
  K.camino(scene, X0 - 1.5, Z0 - GAL - 1.2, X0 - 1.5, 14, 1.6, K.TX.concrete, 'losa');   // vereda del testero este (#377)
  K.plano(scene, K.TX.concrete, 12, 7, -6, Z1 + 6.5, 0.02, 'ripio');                  // playón de ripio frente al quincho (#91)
  K.cedro(scene, 8.2, 10.5, 11, 3.2);                                                  // ciprés a la der. de la entrada (#91, #378)
  K.arbol(scene, -7.5, 14.5, 12, 5);                                                   // árbol delante del frente (#91)
  K.arbol(scene, -23, 14, 15, 8);                                                   // árbol grande en la esquina noreste (#377)
  K.arbol(scene, -30, -21, 13, 6);
  for (const [x, z, r] of [[-15.8, 7.8, 0.7], [-16.0, 4.6, 0.5], [5.6, 8.0, 0.6], [-1.6, 8.0, 0.5]]) K.arbusto(scene, x, z, r);

  return {
    titulo: 'Sanford Quincho', edificio,
    sub: 'Armado por código desde el contorno del mapa, el plano del quincho y las fotos (2021 y 2026). Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (entrada)', p: [-2, 1.6, 26], t: [-1, 2.8, 0], fov: 55 },
      entrada: { nombre: 'La entrada', p: [2.5, 1.6, 13.5], t: [2.5, 2.4, 7], fov: 55 },
      esquina: { nombre: 'Esquina sureste', p: [-31, 1.6, -9.5], t: [-12, 2.6, 0.5], fov: 55 },
      este: { nombre: 'Costado este', p: [-34, 1.7, 0], t: [-15, 2.6, 0], fov: 50 },
      atras: { nombre: 'Atrás (pileta)', p: [-4, 2.2, -30], t: [-2, 2.4, -7], fov: 55 },
      oeste: { nombre: 'Costado oeste', p: [24, 1.7, 3], t: [10, 2.6, 0], fov: 55 },
      dron: { nombre: 'Dron', p: [-34, 22, -30], t: [-2, 1, -3], fov: 45 },
      techo: { nombre: 'Techo', p: [0, 42, -6], t: [0, 0, -6], fov: 50 },
    },
  };
}
