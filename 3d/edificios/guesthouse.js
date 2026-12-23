// Guest House (ex casa de pupilas, 1988): barra de tres plantas en volúmenes escalonados, revoque crema y techos de chapa.
// Fuentes:
//  - Plano CAD fuentes/planos/dwg/expupilas (capa "000 Muros Guest house"): planta baja, primer y segundo nivel. Se usan solo
//    contorno, medidas y huecos de fachada. Barra de 27,4 m × 10,8 m; ala de una planta de 5,6 × 6,6 m que sale hacia el frente;
//    el volumen del extremo derecho (en la foto, izquierdo) está retirado 2,7 m; el ala opuesta tiene solo 2 plantas (el segundo
//    nivel no la cubre); escalera exterior metálica en U + bajada atrás.
//  - Fotos #272 (Drive, Guest House 2021) y #624 guesthouse-2: el mismo frente, desde abajo de la barranca.
//    guesthouse-1 es un interior. Las aéreas del Boarding (#197 #198 #210 #297 #298 #485) no lo muestran.
//  - El contorno del mapa (campus.geojson) y la implantación general dan ~18 × 20 m: más chico que el CAD y la foto (que miden ~27 m).
// Ejes: x a lo largo del frente (izquierda de la foto = -x), z hacia el frente (la foto mira hacia -z). Frente de la barra en z = 0.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, spaced } = K;
  K.tono('stucco', { revoque: '#CFC6B4', blender: {} });
  K.M.stucco.userData = { c1: '#D2C9B8', c2: '#E2DBCC' };
  K.M.chapa = new THREE.MeshStandardMaterial({ color: 0xA2523C, roughness: .65, metalness: .3, name: 'chapa', side: THREE.DoubleSide });
  K.M.reja = new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: .5, metalness: .5, name: 'reja', side: THREE.DoubleSide });

  const FH = 2.8;
  // volúmenes (x0, x1, z0, z1) medidos del plano
  const A = [-13.7, -8.4, -8.1, -2.7], HA = 3 * FH;          // extremo izquierdo de la foto: 3 plantas, retirado 2,7 m
  const B = [-8.4, -0.5, -8.2, 0], HB = 3 * FH + 0.2;        // centro: 3 plantas, techo plano con parapeto
  const Bb = [-5.8, -0.5, -11.4, -8.2];                      // cuerpo de atrás del centro
  const Dd = [-0.5, 4.7, -10.8, 0], HD = 3 * FH + 0.4;       // el más alto, techo a dos aguas
  const E = [4.7, 13.7, -10.8, 0], HE = 2 * FH + 0.3;        // ala de 2 plantas
  const W = [-8.4, -2.8, 0, 6.6];                            // ala vidriada de una planta hacia el frente

  // ventanas: chicas de abrir hacia afuera, marco de aluminio oscuro; algunas con caja de persiana blanca arriba
  const vent = (w, u, y, ww = 0.85, hh = 0.75, o = {}) => win(w, u, y, ww, hh, { frame: 'frame', grid: [2, 1], sash: false, reveal: 'stucco', sill: true, sillKey: 'stucco', blinds: false, depth: 0.18, ...o });
  const persiana = (w, u, y, ww = 1.0, hh = 1.1) => { vent(w, u, y, ww, hh, { grid: [2, 2] }); lbox('white', w, u - ww / 2 - 0.05, u + ww / 2 + 0.05, y + hh, y + hh + 0.3, -0.02, 0.06); };
  const rows3 = [0.9, FH + 0.9, 2 * FH + 0.9];

  // ---- A: volumen retirado ----
  { const [x0, x1, z0, z1] = A, fr = wall(x0, z1, x1, z1, 0, 1), oe = wall(x0, z0, x0, z1, -1, 0), bk = wall(x1, z0, x0, z0, 0, -1);
    for (const y of rows3) persiana(fr, 3.6, y);
    for (const y of rows3) vent(oe, 3.6, y, 0.9, 0.9);
    for (const y of rows3) vent(bk, 1.9, y, 0.9, 0.9);
    cuerpo('stucco', x0, x1, 0, HA, z0, z1, { sinEste: true });
    gable(x0, x1, z0, z1, HA, 0.6, { eje: 'x', key: 'chapa', wall: 'stucco', ov: 0.3, ovGable: 0.25, sinEste: true });
    K.band('white', x0, x1, z0, z1, 0, 0.95, 0.03);       // zócalo pintado más claro (foto)
  }
  // ---- B: centro, techo plano ----
  { const [x0, x1, z0, z1] = B, fr = wall(x0, z1, x1, z1, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1);
    for (const u of [0.9, 3.0, 5.0]) for (const y of [FH + 1.15, 2 * FH + 1.35]) vent(fr, u, y);
    // ventanas de la escalera, a media altura entre pisos
    vent(fr, 6.7, FH - 0.2, 1.1, 1.15, { grid: [2, 2] });
    vent(fr, 6.7, 2 * FH - 0.4, 1.1, 1.35, { grid: [2, 2] });
    // atrás: puertas a la escalera exterior en 1.º y 2.º nivel, y una ventana baja
    for (const y of [FH, 2 * FH]) puerta(bk, 7.0, 0.9, 2.05, y, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: true });
    vent(bk, 7.0, 1.0, 1.6, 0.9);
    cuerpo('stucco', x0, x1, 0, HB, z0, z1, { sinOeste: true, sinEste: true });
    // muro oeste: solo lo que sobresale de A (frente del retiro)
    K.holed('stucco', 'x', x0, A[3], z1, 0, HB, (u, y) => V(x0, y, u));
    K.flatTop(x0, x1, z0, z1, HB - 0.05, { parapeto: 0.35, wall: 'stucco', coping: 'white' });
    // reflector sobre el parapeto (foto)
    add(new THREE.BoxGeometry(0.35, 0.25, 0.3), M.dark, -1.4, HB + 0.5, 0.05);
  }
  { const [x0, x1, z0, z1] = Bb, bk = wall(x1, z0, x0, z0, 0, -1), oe = wall(x0, z0, x0, z1, -1, 0);
    vent(bk, 1.2, 0.9, 0.9, 0.9); for (const y of rows3) vent(bk, 2.5, y, 1.0, 1.0);
    cuerpo('stucco', x0, x1, 0, HB, z0, z1, { sinFrente: true });
    K.flatTop(x0, x1, z0, z1 + 0.2, HB - 0.05, { parapeto: 0.35, wall: 'stucco', coping: 'white' });
  }
  // ---- D: el más alto ----
  { const [x0, x1, z0, z1] = Dd, fr = wall(x0, z1, x1, z1, 0, 1), es = wall(x1, z1, x1, z0, 1, 0), bk = wall(x1, z0, x0, z0, 0, -1);
    for (const u of [1.5, 2.8]) vent(fr, u, 2 * FH + 0.6, 1.05, 1.4, { grid: [2, 2] });   // las dos grandes de arriba (foto)
    for (const u of [1.0, 2.4, 4.1]) for (const y of [0.9, FH + 0.9]) vent(fr, u, y, 0.9, 1.0);
    for (const u of [3.3, 7.8]) vent(es, u, 2 * FH + 0.9, 0.9, 0.9);                        // sobre el techo del ala E
    for (const y of rows3) vent(bk, 2.1, y, 0.9, 1.0); vent(bk, 3.8, 2 * FH + 0.9, 0.9, 1.0);
    cuerpo('stucco', x0, x1, 0, HD, z0, z1, { sinOeste: true });
    // muro oeste: la parte que queda por encima del centro y la de atrás
    K.holed('stucco', 'x', x0, z0, z1, HB, HD, (u, y) => V(x0, y, u));
    gable(x0, x1, z0, z1, HD, 1.2, { eje: 'x', key: 'chapa', wall: 'stucco', ov: 0.35, ovGable: 0.25 });
  }
  // ---- E: ala de dos plantas ----
  { const [x0, x1, z0, z1] = E, fr = wall(x0, z1, x1, z1, 0, 1), es = wall(x1, z1, x1, z0, 1, 0), bk = wall(x1, z0, x0, z0, 0, -1);
    for (const u of [2.8, 4.1]) for (const y of [0.9, FH + 0.9]) vent(fr, u, y, 1.0, 1.0);
    for (const u of [1.9, 8.4]) for (const y of [0.9, FH + 0.9]) vent(es, u, y, 1.0, 1.0);
    puerta(es, 5.4, 0.9, 2.1, 0, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: true });   // punta del pasillo (plano, dudosa)
    vent(es, 5.4, FH + 1.0, 0.6, 0.9);
    for (const u of [4.9, 6.2]) for (const y of [0.9, FH + 0.9]) vent(bk, u, y, 1.0, 1.0);
    cuerpo('stucco', x0, x1, 0, HE, z0, z1, { sinOeste: true });
    gable(x0, x1, z0, z1, HE, 1.1, { eje: 'x', key: 'chapa', wall: 'stucco', ov: 0.35, ovGable: 0.25, sinOeste: true });
  }
  // ---- ala vidriada de una planta, techo de chapa a un agua hacia el frente ----
  { const [x0, x1, z0, z1] = W, fr = wall(x0, z1, x1, z1, 0, 1), oe = wall(x0, z0, x0, z1, -1, 0), es = wall(x1, z1, x1, z0, 1, 0);
    win(fr, 1.45, 0.45, 2.5, 2.0, { frame: 'frame', grid: [3, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'stucco', blinds: false, depth: 0.12 });
    win(fr, 4.15, 0.08, 2.5, 2.37, { frame: 'frame', grid: [3, 2], sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.12 });   // puerta-ventanal
    for (const w of [oe, es]) win(w, w === oe ? 4.8 : 1.8, 0.8, 1.1, 1.4, { frame: 'frame', grid: [2, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'stucco', blinds: false });
    const yt = 3.25, yf = 2.75;
    cuerpo('stucco', x0, x1, 0, yf, z0, z1, { sinFondo: true });
    K.face('stucco', [V(x1, yf, z0), V(x1, yf, z1), V(x1, yt, z0)]);
    K.face('stucco', [V(x0, yf, z1), V(x0, yf, z0), V(x0, yt, z0)]);
    // chapa trapezoidal: plano + nervios
    const L = Math.hypot(z1 - z0 + 0.5, yt - yf), ang = Math.atan2(yt - yf, z1 - z0 + 0.5);
    const t = add(new THREE.BoxGeometry(x1 - x0 + 0.5, 0.05, L), K.M.chapa, (x0 + x1) / 2, (yt + yf) / 2 - 0.02, (z0 + z1 + 0.5) / 2); t.rotation.x = ang;
    for (const x of spaced(x0 - 0.2, x1 + 0.2, 0.45)) { const n = add(new THREE.BoxGeometry(0.05, 0.05, L), K.M.chapa, x, (yt + yf) / 2 + 0.02, (z0 + z1 + 0.5) / 2); n.rotation.x = ang; }
    tubo(V(x0 - 0.25, yf - 0.1, z1 + 0.45), V(x1 + 0.25, yf - 0.1, z1 + 0.45), 0.07, M.dark);
    // rejas por dentro de los paños (fotos)
    for (const [u0, u1, y0, y1] of [[0.2, 2.7, 0.45, 2.45], [2.9, 5.4, 0.08, 2.45]]) for (const u of spaced(u0, u1, 0.14)) lbox('reja', fr, u - 0.012, u + 0.012, y0, y1, -0.2, -0.18);
  }

  // zócalo claro y caños de bajada
  for (const b of [B, Dd, E, W]) K.band('white', b[0], b[1], b[2], b[3], 0, 0.4, 0.02);
  for (const [x, z, h] of [[B[1] - 0.15, 0.12, HB], [A[0] + 0.15, A[3] + 0.12, HA], [Dd[1] - 0.15, 0.12, HE], [E[1] + 0.12, -0.2, HE]]) tubo(V(x, 0.1, z), V(x, h, z), 0.05, M.dark);

  // ---- escalera exterior metálica atrás (plano): descansos en 1.º y 2.º nivel, tramo en U entre ellos y bajada larga al suelo ----
  { const mt = M.reja;
    const losa = (x0, x1, z0, z1, y) => { add(new THREE.BoxGeometry(x1 - x0, 0.08, z1 - z0), mt, (x0 + x1) / 2, y - 0.04, (z0 + z1) / 2); };
    const tramo = (x0, x1, za, ya, zb, yb) => { const n = Math.ceil(Math.abs(yb - ya) / 0.175);
      for (let i = 0; i < n; i++) { const z = za + (zb - za) * (i + .5) / n, y = ya + (yb - ya) * (i + 1) / n; add(new THREE.BoxGeometry(x1 - x0, 0.04, Math.abs(zb - za) / n + 0.02), mt, (x0 + x1) / 2, y - 0.02, z); }
      for (const x of [x0, x1]) { tubo(V(x, ya, za), V(x, yb, zb), 0.05, mt, 6); tubo(V(x, ya + 0.95, za), V(x, yb + 0.95, zb), 0.025, mt, 6); } };
    const baranda = (x0, x1, z0, z1, y) => { for (const [p, q] of [[V(x0, y + 1, z0), V(x1, y + 1, z0)], [V(x0, y + 1, z0), V(x0, y + 1, z1)]]) tubo(p, q, 0.025, mt, 6);
      for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1]]) tubo(V(x, 0, z), V(x, y + 1, z), 0.05, mt, 6); };
    for (const y of [FH, 2 * FH]) { losa(-10.8, -6.7, -9.2, B[2], y); baranda(-10.8, -6.7, -9.2, B[2], y); }
    tramo(-10.8, -9.7, -9.2, FH, -11.6, FH + 1.4);
    losa(-10.8, -8.5, -12.6, -11.6, FH + 1.4); baranda(-10.8, -8.5, -12.6, -11.6, FH + 1.4);
    tramo(-9.6, -8.5, -11.6, FH + 1.4, -9.2, 2 * FH);
    tramo(-8.1, -6.9, -9.2, FH, -16.4, 0);
  }

  const edificio = K.armar(scene);

  // ---- entorno (fotos): barranca con escalones de durmientes, cerco de madera de dos tablas, agapantos, ciprés grande ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(2.8, 0.1, 0.25), M.wood, -19 + i * 0.25, 0.05, 12 + i * 1.6);
  // cerco: corre delante del ala vidriada y baja en diagonal hacia la derecha
  const cerco = [[-12, 9.2], [-2, 9.0], [6, 10.5], [16, 14]];
  for (let i = 0; i < cerco.length - 1; i++) { const [xa, za] = cerco[i], [xb, zb] = cerco[i + 1];
    for (const y of [0.55, 1.0]) tubo(V(xa, y, za), V(xb, y, zb), 0.05, M.wood, 6);
    const n = Math.round(Math.hypot(xb - xa, zb - za) / 2.4); for (let j = 0; j <= n; j++) tubo(V(xa + (xb - xa) * j / n, 0, za + (zb - za) * j / n), V(xa + (xb - xa) * j / n, 1.15, za + (zb - za) * j / n), 0.06, M.wood, 6); }
  for (const x of spaced(-13, 15, 0.9)) K.arbusto(scene, x + K.R(-.2, .2), (x < -2 ? 10.2 : 10.2 + (x + 2) * 0.22) + K.R(-.4, .4), K.R(.55, .85));
  K.cedro(scene, 4.2, 3.5, 9.5, 3.6); K.cedro(scene, 8.0, 4.5, 8.5, 3.2); K.cedro(scene, 11.0, 6.0, 6.5, 2.6);   // los cipreses que tapan D (fotos)
  K.arbol(scene, -18, -24, 20, 7); K.arbol(scene, 20, 14, 16, 9); K.arbol(scene, 16, -26, 14, 8); K.arbol(scene, -24, 4, 13, 6);
  // edificio bajo vecino a la izquierda de la foto (tejas, zócalo de ladrillo, portones con reja): solo como referencia
  {
    const m = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 9), new THREE.MeshStandardMaterial({ color: 0xE9E1CF, roughness: .95 })); m.position.set(-20, 1.6, 1); m.userData.sinRender = true; m.castShadow = m.receiveShadow = true; scene.add(m);
    const r = new THREE.Mesh(new THREE.ConeGeometry(6.2, 1.6, 4, 1), new THREE.MeshStandardMaterial({ color: 0x9A4A35, roughness: .85, side: THREE.DoubleSide })); r.rotation.y = Math.PI / 4; r.scale.set(0.78, 1, 1.15); r.position.set(-20, 4.0, 1); r.userData.sinRender = true; r.castShadow = true; scene.add(r);
    const b = new THREE.Mesh(new THREE.BoxGeometry(6.05, 0.5, 9.05), M.brick); b.position.set(-20, 0.25, 1); b.userData.sinRender = true; scene.add(b); }

  return {
    titulo: 'Guest House', edificio,
    sub: 'Armada por código desde el plano CAD (expupilas) y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (foto)', p: [0, 1.8, 38], t: [0, 4.6, 0], fov: 44, foto: 'guesthouse-2' },
      oeste: { nombre: 'Costado izquierdo', p: [-27, 7, -19], t: [-8, 4, -5], fov: 50 },
      este: { nombre: 'Costado derecho', p: [31, 5, -19], t: [8, 4, -5], fov: 50 },
      atras: { nombre: 'Atrás y escalera', p: [2, 5, -38], t: [-1, 4, -8], fov: 50 },
      dron: { nombre: 'Dron', p: [-26, 28, 32], t: [-1, 2, -4], fov: 45 },
    },
  };
}
