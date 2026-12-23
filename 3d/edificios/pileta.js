// La pileta: DOS piezas en una receta, porque el contorno del mapa (campus.geojson, features k:'pool') son dos polígonos
// a ~85 m uno del otro y campus.html los alinea juntos:
//  1) Pileta cubierta (Heated Swimming Pool): carpa de 27,7 × 15,4 m (polígono oeste, junto al Day Girls' Changing Room y
//     el Centenary Hall). Paredes bajas rígidas color crema (~2,9 m), faja de lona en el alero, techo de lona crema a dos
//     aguas (cumbrera ~5,5 m) con el borde enrollado sobre los hastiales y un extractor redondo arriba del frente.
//     Frente (foto pileta-exterior / #640): puerta vidriada al centro con vinilo "HEATED SWIMMING POOL", dos ventanas
//     anchas de dos paños con vinilos de natación, escalera de 3-4 escalones que baja al pasto, agapantos a la izquierda y
//     lavandas/romeros a la derecha. Adentro (pileta-1 / #636, pileta-2 / #637): estructura de pórticos de aluminio, solado
//     azul, pileta de 5 andariveles con borde amarillento, ventanas corridas arriba en el costado +x; el fondo es pared de
//     mampostería con puerta (lindero con el Centenary).
//  2) Pileta exterior (Sanford Pool): vaso de 25 × 13 m (plano fuentes/planos/dwg/sanfordpool.dwg; polígono este de
//     25,2 × 13,7 m). Profundidad 1,00 m en la punta playa, 1,50 m a 12 m y 3,40 m en los últimos 6 m (corte C-D): del lado
//     hondo está la torre de saltos revestida en venecitas (foto b25 / #458). Borde pintado de azul con guarda de venecitas,
//     6 andariveles (aéreas #547 / #593), solado rojizo alrededor, baranda blanca (b25, pileta-4), toldo rojo en una
//     esquina del lado hondo y escalones en las dos esquinas de la punta playa (aéreas). Al lado (-x) el edificio Sanford.
// Del plano solo se usan contorno, medidas y profundidades.
//
// EJES (locales, de la carpa): +z = FRENTE de la carpa (la puerta, mira al SO, rumbo ~238°); -z = fondo (NE, contra el
// Centenary); +x = costado SE (libre, con las ventanas altas); -x = costado NO (pegado al vestuario de ladrillo).
// El origen está a mitad de camino entre las dos piletas (así las dos entran en la sombra del visor):
//  - centro de la carpa en (-26,84, 29,75), sin giro (corrida 2 m el 23/12: pisaba la calle; plano general);
//  - centro de la pileta exterior en (28,3, -31,05), girada 8,2° (rotation.y = 0,1436): su eje largo corre casi paralelo a z,
//    la punta HONDA (torre) hacia -z, la punta playa (escalones) hacia +z, el Sanford a su -x.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, box, cuerpo, gable, win, puerta, add, tubo, face } = K;
  const mat = (name, color, o = {}) => (K.M[name] = new THREE.MeshStandardMaterial({ color, roughness: .8, name, side: THREE.DoubleSide, ...o }));
  K.tono('stucco', { revoque: '#E0D2B2', blender: {} });
  K.M.stucco.userData = { c1: '#D9CAA8', c2: '#E6DAC0' };
  mat('lona', 0xE3D8BF, { roughness: .9 });             // lona del techo y de la faja del alero
  mat('agua', 0x2BB2C8, { roughness: .06, metalness: .1 });
  mat('aguaint', 0x2C7CBF, { roughness: .08, metalness: .1 });
  mat('borde', 0x2E8ED6, { roughness: .5 });            // borde pintado de azul (b25, pileta-3, pileta-4)
  mat('azulejo', 0x5E8494, { roughness: .4 });          // guarda de venecitas bajo el borde
  mat('solado', 0x7E4838, { roughness: .9 });           // solado rojizo alrededor de la pileta exterior (aéreas, b25)
  mat('pisoint', 0x3B7DB8, { roughness: .6 });          // solado azul de la cubierta (pileta-1)
  mat('bordeint', 0xD8C489, { roughness: .7 });         // borde amarillento de la cubierta (pileta-1, pileta-2)
  mat('linea', 0x163A6E, { roughness: .5 });            // líneas de andarivel
  mat('mosaico', 0x5F7F8E, { roughness: .5 });          // torre de saltos (b25)
  mat('alu', 0xB9BDC1, { roughness: .4, metalness: .6 });
  mat('vinilo', 0x5C6164, { roughness: .3, metalness: .2 });
  mat('losa', 0xB9B4A8, { roughness: .9 });
  mat('baranda', 0xF2F1EC, { roughness: .6 });

  /* =================== 1) CARPA (pileta cubierta), en su marco local =================== */
  const HX = 7.7, HZ = 13.85, YW = 2.95, YE = 3.25, RISE = 2.25, PB = 0.5;   // medio ancho, medio largo, pared, alero, subida, piso
  const fr = wall(-HX, HZ, HX, HZ, 0, 1), sd = wall(HX, HZ, HX, -HZ, 1, 0);
  const vent = { frame: 'white', sash: false, blinds: false, sill: false, reveal: 'white', depth: 0.1 };
  // frente (#640): dos ventanas anchas de dos paños con vinilos y la puerta vidriada al centro
  for (const u of [HX - 4.4, HX + 4.4]) win(fr, u, 1.58, 2.8, 1.05, { ...vent, glass: 'vinilo', grid: [2, 1] });
  puerta(fr, HX, 0.95, 2.1, PB, { key: 'vinilo', reveal: 'white', depth: 0.1, vidrio: false });
  // costado +x: ventanas corridas altas entre pórticos (pileta-1, del lado izquierdo de la foto)
  for (let i = 0; i < 5; i++) win(sd, 0.6 + 5.4 * i + 2.7, 2.2, 4.4, 0.5, { ...vent, glass: 'glassOff' });
  cuerpo('stucco', -HX, HX, 0, YW, -HZ, HZ);
  cuerpo('lona', -HX, HX, YW, YE, -HZ, HZ);
  box('white', -0.55, -0.475, PB, PB + 2.18, HZ - 0.02, HZ + 0.04); box('white', 0.475, 0.55, PB, PB + 2.18, HZ - 0.02, HZ + 0.04); box('white', -0.55, 0.55, PB + 2.1, PB + 2.18, HZ - 0.02, HZ + 0.04);
  gable(-HX, HX, -HZ, HZ, YE, RISE, { eje: 'z', wall: 'lona', key: 'lona', ov: 0.2, ovGable: 0.3, canaleta: false });
  // borde enrollado de la lona sobre los hastiales y keder del alero
  { const yo = YE - 0.2 * RISE / HX, yr = YE + RISE;
    for (const z of [HZ + 0.3, -HZ - 0.3]) for (const s of [-1, 1]) tubo(V(s * (HX + 0.2), yo, z), V(0, yr + 0.05, z), 0.13, 'lona');
    for (const s of [-1, 1]) tubo(V(s * (HX + 0.02), YW, -HZ), V(s * (HX + 0.02), YW, HZ), 0.04, 'alu');
    for (const z of [HZ + 0.02, -HZ - 0.02]) tubo(V(-HX, YW, z), V(HX, YW, z), 0.04, 'alu');
  }
  // extractor redondo arriba de la puerta (#640)
  { const f = add(new THREE.CircleGeometry(0.3, 24), M.dark, 0, 4.55, HZ + 0.03); const r = add(new THREE.TorusGeometry(0.31, 0.05, 8, 24), M.white, 0, 4.55, HZ + 0.03);
    for (let k = 0; k < 6; k++) { const a = add(new THREE.BoxGeometry(0.04, 0.55, 0.02), M.alu, 0, 4.55, HZ + 0.05); a.rotation.z = k * Math.PI / 6; } }
  // descanso y escalones de la puerta, bajando al pasto
  box('losa', -0.9, 0.9, 0, PB, HZ, HZ + 0.7);
  for (let i = 0; i < 3; i++) box('losa', -0.75, 0.75, 0, PB * (3 - i) / 4, HZ + 0.7 + i * 0.3, HZ + 1.0 + i * 0.3);
  // interior: solado azul alrededor de una pileta de 22 × 10 m con borde amarillento, pórticos de aluminio
  { const px = 5, pz = 11;
    box('pisoint', -HX + 0.05, HX - 0.05, 0, PB, pz + 0.3, HZ - 0.05); box('pisoint', -HX + 0.05, HX - 0.05, 0, PB, -HZ + 0.05, -pz - 0.3);
    box('pisoint', -HX + 0.05, -px - 0.3, 0, PB, -pz - 0.3, pz + 0.3); box('pisoint', px + 0.3, HX - 0.05, 0, PB, -pz - 0.3, pz + 0.3);
    box('bordeint', -px - 0.3, px + 0.3, PB - 0.02, PB + 0.04, pz, pz + 0.3); box('bordeint', -px - 0.3, px + 0.3, PB - 0.02, PB + 0.04, -pz - 0.3, -pz);
    box('bordeint', -px - 0.3, -px, PB - 0.02, PB + 0.04, -pz, pz); box('bordeint', px, px + 0.3, PB - 0.02, PB + 0.04, -pz, pz);
    face('aguaint', [V(-px, PB - 0.14, pz), V(px, PB - 0.14, pz), V(px, PB - 0.14, -pz), V(-px, PB - 0.14, -pz)]);
    for (const [a, b] of [[-px, px]]) { face('azulejo', [V(a, PB - 0.14, pz), V(b, PB - 0.14, pz), V(b, PB - 0.02, pz), V(a, PB - 0.02, pz)]); face('azulejo', [V(b, PB - 0.14, -pz), V(a, PB - 0.14, -pz), V(a, PB - 0.02, -pz), V(b, PB - 0.02, -pz)]); }
    face('azulejo', [V(-px, PB - 0.14, -pz), V(-px, PB - 0.14, pz), V(-px, PB - 0.02, pz), V(-px, PB - 0.02, -pz)]); face('azulejo', [V(px, PB - 0.14, pz), V(px, PB - 0.14, -pz), V(px, PB - 0.02, -pz), V(px, PB - 0.02, pz)]);
    for (let i = 1; i < 5; i++) { const x = -px + 2 * px * i / 5; box('linea', x - 0.1, x + 0.1, PB - 0.139, PB - 0.135, -pz + 1.5, pz - 1.5); }
    for (let i = 0; i < 6; i++) { const z = -HZ + 0.4 + i * (2 * HZ - 0.8) / 5;
      for (const s of [-1, 1]) box('alu', s * (HX - 0.32) - 0.09, s * (HX - 0.32) + 0.09, PB, YE, z - 0.09, z + 0.09);
      for (const s of [-1, 1]) tubo(V(s * (HX - 0.3), YE - 0.15, z), V(0, YE + RISE - 0.2, z), 0.08, 'alu');
    }
    for (const s of [-1, 1]) for (const k of [0.33, 0.66]) tubo(V(s * (HX - 0.3) * (1 - k), YE - 0.15 + (RISE - 0.05) * k - 0.08, -HZ + 0.4), V(s * (HX - 0.3) * (1 - k), YE - 0.15 + (RISE - 0.05) * k - 0.08, HZ - 0.4), 0.05, 'alu');
    box('wood', -HX + 0.6, -HX + 1.0, PB, PB + 0.45, -6, -2);   // banco largo junto a la pared (pileta-1)
  }
  const carpa = K.armar(scene); scene.remove(carpa);

  /* =================== 2) PILETA EXTERIOR (Sanford Pool), en su marco local =================== */
  // agua 25 × 13 (plano); borde azul de 0,35; solado a +0,45 m (escalones en las esquinas de la punta playa, aéreas)
  const AX = 6.5, AZ = 12.5, BC = 0.35, YD = 0.45, YA = 0.18;   // agua ~27 cm bajo el borde (pileta-4)
  const DX0 = -AX - BC - 2.4, DX1 = AX + BC + 3.4, DZ0 = -AZ - BC - 4.0, DZ1 = AZ + BC + 3.4;   // solado (aéreas)
  box('solado', DX0, DX1, 0, YD, DZ0, -AZ - BC); box('solado', DX0, DX1, 0, YD, AZ + BC, DZ1);
  box('solado', DX0, -AX - BC, 0, YD, -AZ - BC, AZ + BC); box('solado', AX + BC, DX1, 0, YD, -AZ - BC, AZ + BC);
  box('borde', -AX - BC, AX + BC, YD - 0.12, YD + 0.02, AZ, AZ + BC); box('borde', -AX - BC, AX + BC, YD - 0.12, YD + 0.02, -AZ - BC, -AZ);
  box('borde', -AX - BC, -AX, YD - 0.12, YD + 0.02, -AZ, AZ); box('borde', AX, AX + BC, YD - 0.12, YD + 0.02, -AZ, AZ);
  face('agua', [V(-AX, YA, AZ), V(AX, YA, AZ), V(AX, YA, -AZ), V(-AX, YA, -AZ)]);
  // guarda de venecitas entre el agua y el borde (pileta-4)
  face('azulejo', [V(-AX, YA, AZ), V(AX, YA, AZ), V(AX, YD - 0.12, AZ), V(-AX, YD - 0.12, AZ)]); face('azulejo', [V(AX, YA, -AZ), V(-AX, YA, -AZ), V(-AX, YD - 0.12, -AZ), V(AX, YD - 0.12, -AZ)]);
  face('azulejo', [V(-AX, YA, -AZ), V(-AX, YA, AZ), V(-AX, YD - 0.12, AZ), V(-AX, YD - 0.12, -AZ)]); face('azulejo', [V(AX, YA, AZ), V(AX, YA, -AZ), V(AX, YD - 0.12, -AZ), V(AX, YD - 0.12, AZ)]);
  // 6 andariveles: 5 líneas de fondo con la T en las puntas; la faja clara donde cambia la pendiente (a 12 m de la playa)
  for (let i = 1; i < 6; i++) { const x = -AX + 2 * AX * i / 6; box('linea', x - 0.13, x + 0.13, YA + 0.002, YA + 0.006, -AZ + 2, AZ - 2); box('linea', x - 0.5, x + 0.5, YA + 0.002, YA + 0.006, -AZ + 1.9, -AZ + 2.15); box('linea', x - 0.5, x + 0.5, YA + 0.002, YA + 0.006, AZ - 2.15, AZ - 1.9); }
  mat('faja', 0x63C9DA, { roughness: .1 }); box('faja', -AX, AX, YA + 0.001, YA + 0.004, AZ - 12.3, AZ - 11.7);
  // escalones de las esquinas de la punta playa (aéreas)
  for (const x of [DX0 + 0.9, DX1 - 0.9]) for (let i = 0; i < 2; i++) box('losa', x - 0.6, x + 0.6, 0, YD * (2 - i) / 3, DZ1 + i * 0.3, DZ1 + (i + 1) * 0.3);
  // escalerita de acero en la punta playa (b25)
  for (const x of [AX - 1.6, AX - 1.0]) tubo(V(x, YD, AZ + 0.15), V(x, YD + 0.9, AZ + 0.1), 0.025, 'alu');
  // torre de saltos (b25): plataforma a ~3 m sobre el solado del lado hondo, revestida en venecitas, escalera de costado
  { const tx0 = 3.0, tx1 = 4.7, tz0 = -AZ - 2.2, tz1 = -AZ + 0.6, yp = YD + 3.0;
    box('mosaico', tx0, tx1, yp - 0.25, yp, tz0, tz1);                        // plataforma (vuela sobre el agua)
    box('mosaico', tx0 + 0.3, tx1 - 0.3, YD, yp - 0.25, tz0, tz0 + 0.9);      // pilar
    const L = 4.4, n = 12;                                                      // escalera que baja hacia +x
    for (let i = 0; i < n; i++) { const x = tx1 + L * i / n, h = yp - (yp - YD) * (i + 1) / n; box('mosaico', x, x + L / n + 0.02, YD, h, tz0, tz0 + 1.1); }
    box('mosaico', tx1, tx1 + L, YD, YD + 0.25, tz0, tz0 + 1.1);
    for (const z of [tz0 + 0.05, tz0 + 1.05]) { tubo(V(tx1 + L, YD + 1.0, z), V(tx1, yp + 1.0, z), 0.03, 'baranda'); tubo(V(tx1 + L, YD, z), V(tx1 + L, YD + 1.0, z), 0.03, 'baranda'); }
    for (const z of [tz0 + 0.05, tz1 - 0.6]) tubo(V(tx0 + 0.05, yp + 1.0, z), V(tx1, yp + 1.0, z), 0.03, 'baranda');
    tubo(V(tx0 + 0.05, yp + 1.0, tz0 + 0.05), V(tx0 + 0.05, yp + 1.0, tz1 - 0.6), 0.03, 'baranda');
    for (const [x, z] of [[tx0 + 0.05, tz0 + 0.05], [tx0 + 0.05, tz1 - 0.6], [tx1, tz1 - 0.6]]) tubo(V(x, yp, z), V(x, yp + 1.0, z), 0.03, 'baranda');
    box('white', tx0 + 0.55, tx1 - 0.55, yp + 0.02, yp + 0.1, tz1 - 0.2, tz1 + 1.9);   // tabla hacia el agua
  }
  // baranda blanca de barrotes alrededor del solado (b25, pileta-4) en tres lados; el cuarto (-x) da contra el Sanford
  // los barrotes van como una textura recortada (barrotes cada 16 cm) sobre un solo plano por tramo: se ven igual y no
  // llenan la huella de vértices (campus.html alinea con los vértices entre 0,2 y 2,2 m; con un barrote por caja, la
  // pileta exterior pesaba mucho más que la carpa y la alineación conjunta de los dos contornos fallaba)
  { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8; const g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 14, 8);
    const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; tx.userData.m = 0.16;
    K.M.barrotes = new THREE.MeshStandardMaterial({ map: tx, color: 0xF2F1EC, alphaTest: 0.5, roughness: .6, name: 'barrotes', side: THREE.DoubleSide }); }
  { const yb = YD, h = 1.1, e = 0.1;
    const tramo = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4.8));
      tubo(V(x0, yb + h, z0), V(x1, yb + h, z1), 0.035, 'baranda'); tubo(V(x0, yb + 0.12, z0), V(x1, yb + 0.12, z1), 0.025, 'baranda');
      face('barrotes', [V(x0, yb + 0.12, z0), V(x1, yb + 0.12, z1), V(x1, yb + h, z1), V(x0, yb + h, z0)]);
      for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; box('baranda', x - 0.04, x + 0.04, yb, yb + h + 0.03, z - 0.04, z + 0.04); } };
    tramo(DX0 + e, DZ0 + e, DX1 - e, DZ0 + e);          // punta honda
    tramo(DX1 - e, DZ0 + e, DX1 - e, DZ1 - e);          // costado +x
    tramo(DX1 - 1.6, DZ1 - e, DX0 + 1.6, DZ1 - e);      // punta playa, con los pasos de las esquinas libres
  }
  const exterior = K.armar(scene); scene.remove(exterior);

  /* =================== juntar las dos piezas =================== */
  const CT = [-26.84, 29.75], CP = [28.3, -31.05], GP = 0.1436;
  carpa.position.set(CT[0], 0, CT[1]);
  exterior.position.set(CP[0], 0, CP[1]); exterior.rotation.y = GP;
  const edificio = new THREE.Group(); edificio.add(carpa, exterior); scene.add(edificio);
  const T = (x, y, z) => [x + CT[0], y, z + CT[1]];
  const P = (x, y, z) => { const c = Math.cos(GP), s = Math.sin(GP); return [x * c + z * s + CP[0], y, -x * s + z * c + CP[1]]; };

  /* =================== entorno (solo para el visor) =================== */
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  const bloque = (m, x0, x1, y1, z0, z1, f = (x, y, z) => [x, y, z]) => { const [cx, , cz] = f((x0 + x1) / 2, 0, (z0 + z1) / 2); const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1, z1 - z0), m); b.position.set(cx, y1 / 2, cz); b.castShadow = b.receiveShadow = true; return b; };
  const ladrillo = new THREE.MeshStandardMaterial({ color: 0xA4583F, roughness: .9, name: 'vecino' });
  const crema = new THREE.MeshStandardMaterial({ color: 0xCFC6B4, roughness: .9, name: 'vecino' });
  const oscuro = new THREE.MeshStandardMaterial({ color: 0x3E4247, roughness: .8, name: 'vecino' });
  { const b = bloque(ladrillo, -17, -7.75, 3.4, -8, 13.9, T); b.userData.sinRender = true; scene.add(b); }                  // vestuario de ladrillo (Day Girls' Changing Room), a -x de la carpa
  { const b = bloque(crema, -13, 1, 11.4, -30, -14.4, T); b.userData.sinRender = true; scene.add(b); }     // Centenary Hall detrás de la carpa (contexto, simplificado)
  { const b = bloque(oscuro, -22, -9.8, 4.2, -10, 20, P); b.rotation.y = GP; b.userData.sinRender = true; scene.add(b); }   // Sanford, a -x de la pileta exterior
  // cancha hundida pintada de celeste (vieja pileta) más allá de la punta honda, mesas de hormigón y el toldo rojo (#144-147, aéreas)
  { const [x, , z] = P(9, 0, -27); const c = K.plano(scene, K.TX.concrete, 16, 10, x, z, 0.015, 'cancha', GP); c.material.color.set(0x8CC3E6); }
  { const [x, , z] = P(-7.4, 0, -14.6); const t = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.0, 4), new THREE.MeshStandardMaterial({ color: 0xC23A2E, roughness: .8, name: 'toldo' })); t.position.set(x, YD + 2.9, z); t.rotation.y = GP + Math.PI / 4; t.castShadow = true; scene.add(t);
    for (const [dx, dz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) { const [a, , b] = P(-7.4 + dx, 0, -14.6 + dz); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4), M.alu); p.position.set(a, YD + 1.2, b); scene.add(p); } }
  for (const [dx, dz] of [[-6, -26], [-2.5, -27.5], [-9, -29]]) { const [x, , z] = P(dx, 0, dz);
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = GP + 0.3; scene.add(g);
    for (const [w, h, d, y, oz] of [[2.0, 0.08, 0.8, 0.75, 0], [1.9, 0.06, 0.3, 0.45, 0.7], [1.9, 0.06, 0.3, 0.45, -0.7]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.losa); m.position.set(0, y, oz); m.castShadow = true; g.add(m); } }
  // bancos verdes a lo largo del costado +x del solado (aéreas; van como entorno: pueden ser gradas de quita y pon)
  { const verde = new THREE.MeshStandardMaterial({ color: 0x3E6B45, roughness: .7, name: 'verde' });
    for (const z of [-9, -1, 7]) { const [x, , zz] = P(DX1 - 0.95, 0, z); const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.47, 7), verde); b.position.set(x, YD + 0.235, zz); b.rotation.y = GP; b.castShadow = b.receiveShadow = true; scene.add(b); } }
  // plantas del frente de la carpa (#640): agapantos a la izquierda, lavandas y romeros a la derecha; árboles grandes
  for (let x = -7.4; x < -1.2; x += 0.7) { const [a, , b] = T(x, 0, HZ + 0.9); K.arbusto(scene, a, b, 0.45); }
  for (const [x, r] of [[2.0, 0.6], [3.4, 0.9], [4.9, 0.8], [6.3, 0.7], [7.4, 0.6]]) { const [a, , b] = T(x, 0, HZ + 1.0); K.arbusto(scene, a, b, r); }
  { const [a, , b] = T(12, 0, 6); K.cedro(scene, a, b, 13, 4); }
  { const [a, , b] = T(13, 0, -9); K.arbol(scene, a, b, 14, 7); }
  for (const [x, z, h, r] of [[16, -6, 15, 8], [18, 12, 14, 7], [-4, -36, 16, 9], [20, -30, 13, 6]]) { const [a, , b] = P(x, 0, z); K.arbol(scene, a, b, h, r); }
  { const [a, , b] = P(-14, 0, -34); K.arbol(scene, a, b, 16, 9); }
  { const [a, , b] = P(16, 0, -32); K.palmera(scene, a, b, 9); }

  const c = (p, t, o) => ({ p, t, ...o });
  return {
    titulo: 'La pileta', edificio,
    sub: 'Las dos piletas: la cubierta (carpa) y la exterior (Sanford Pool), armadas desde el contorno del mapa, el plano de la pileta y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: c(T(0, 1.6, 29), T(0, 2.7, 0), { nombre: 'Carpa: frente', fov: 50 }),
      izq: c(T(-12, 2.0, 30), T(-2, 2.6, 6), { nombre: 'Carpa: esquina izq.', fov: 55 }),
      der: c(T(24, 1.8, 6), T(0, 2.6, 0), { nombre: 'Carpa: costado der.', fov: 55 }),
      atras: c(T(22, 14, -30), T(0, 2.5, -2), { nombre: 'Carpa: atrás', fov: 45 }),
      adentro: c(T(-4.2, 2.2, -13.0), T(1.5, 1.2, 12), { nombre: 'Carpa: adentro', fov: 62, foto: 'pileta-1' }),
      adentro2: c(T(-6.6, 2.4, 13.3), T(0.5, 1.0, -12), { nombre: 'Carpa: hacia el fondo', fov: 55, foto: 'pileta-2' }),
      exterior: c(P(-5.5, 2.2, 19), P(2, 1.2, -8), { nombre: 'Exterior: playa', fov: 55 }),
      torre: c(P(-6.8, 1.7, -3), P(5, 2.4, -14), { nombre: 'Exterior: torre', fov: 58 }),
      largada: c(P(0, 1.3, 9.5), P(0, 1.0, 16), { nombre: 'Exterior: largada', fov: 50, foto: 'pileta-4' }),
      dron: c([0, 120, 10], [0, 0, 0], { nombre: 'Dron', fov: 50 }),
      aerea: c(P(0.5, 55, 0.5), P(0, 0, 0), { nombre: 'Exterior: aérea', fov: 45 }),
    },
  };
}
