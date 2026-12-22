// Cricket Pavilion nuevo ("The Georgian Cricket Pavilion"): pabellón moderno al borde sur de la cancha de cricket,
// junto al Kinder, con la arboleda de pinos del límite del campus detrás.
// Fuentes (ficha en scratchpad/fichas/cricket.md): fotos cricket-n1 (la única del exterior: frente y costado derecho
// desde el noroeste, al atardecer) y cricket-n2 (el cartel grabado en el vidrio, con la escalera de chapa detrás);
// contorno del mapa (campus.geojson, sid 'cricket', 12 polígonos: losa de 21,6 × 9,8 m de 3,4 m, ala de techo
// a un agua de 6,8 × 6,5 m pegada al oeste y 10 escalones de 0,7 × 1,2 m delante del frente = la escalera a la terraza).
// La implantación 2025 marca un "Cricket Pavilion" en el mismo lugar pero con otra forma (barra de 21 × 6,4 m más un
// cuerpo escalonado): se usó solo como confirmación del largo; manda el contorno del mapa.
// - Losa de hormigón con terraza arriba (3,4 m), filo beige de 0,65 m y cielorraso claro con tira de LED;
//   baranda negra de caños horizontales en todo el borde de la terraza.
// - Abajo: salón vidriado (puertas corredizas de piso a techo, perfiles negros) y galería abierta sobre parantes
//   de acero marrón oscuro (cada ~2,5 m), en el frente y en la punta este; piso de baldosones de hormigón gris claro.
// - Escalera exterior de acero negro, de dos tramos con descanso, delante del frente del lado del ala:
//   sube hacia el ala, descansa y vuelve hacia el este hasta la terraza (como se ve en n1).
// - Ala oeste: revoque beige, techo de chapa gris oscuro a un agua (alero de 3 m adelante, 4,5 m atrás: el mapa y n1
//   medido con la puerta coinciden), puerta negra y ventana apaisada al frente,
//   puerta alta de vidrio verdoso en el costado oeste.
// Ejes: x a lo largo del frente (izquierda → derecha mirando desde la cancha), z hacia la cancha.
//   +z = FRENTE (mira al norte, a la cancha de cricket; la escalera y la galería), -z = ATRÁS (mira al sur, a los pinos
//   del límite del campus; sin fotos), -x = COSTADO IZQUIERDO (punta este, galería abierta; sin fotos),
//   +x = COSTADO DERECHO (oeste: el ala de techo inclinado, puerta verde; n1).
// Lo que no se ve en ninguna foto (atrás y la punta este) va supuesto y sobrio.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, face, cuerpo, win, puerta, add, tubo } = K;
  const mat = (name, color, o = {}) => (K.M[name] = new THREE.MeshStandardMaterial({ color, roughness: .7, name, side: THREE.DoubleSide, ...o }));
  // revoque beige grisáceo liso (n1): el del ala y el filo de la losa
  K.tono('stucco', { revoque: '#C4BDAE', blender: { c1: '#BDB5A5', c2: '#CCC5B6' } });
  K.M.frame.color.set('#1D1E20');                     // carpinterías de aluminio negro
  K.M.wood.color.set('#1D1E20');                      // hojas de puerta: también negras
  mat('acero', 0x2E2924, { roughness: .55, metalness: .45 });       // parantes, escalera y barandas: acero marrón casi negro
  mat('chapaGris', 0x3A3D42, { roughness: .45, metalness: .5 });    // techo del ala: chapa gris oscuro
  mat('deck', 0x77726B, { roughness: .9 });                        // piso de la terraza, gris
  mat('cielorraso', 0xE4DED2, { roughness: .9 });                   // cielorraso claro de la galería
  mat('vidrioVerde', 0x6E8C7C, { roughness: .15, metalness: .4 });  // la puerta alta del costado oeste (n1)
  const led = mat('farol', 0xFFF1D6, { emissive: 0xFFC983, emissiveIntensity: 0 });   // tira de LED del cielorraso y faroles
  K.M.losa = new THREE.MeshStandardMaterial({ map: K.TX.concrete, color: 0xC2BEB5, roughness: .9, name: 'losa', side: THREE.DoubleSide });

  // ---------- medidas (contorno del mapa) ----------
  const X0 = -10.8, X1 = 10.8, Z0 = -4.9, Z1 = 4.9;   // losa: 21,6 × 9,8 m
  const HL = 3.4, EL = 0.65, YS = HL - EL;            // terraza a 3,4 m, filo de 0,65 m (n1: ~1/5 del alto del parante), cielorraso a 2,75 m
  const PISO = 0.1;                                   // piso de la galería apenas sobre el pasto
  const XG = -3.0;                                    // salón vidriado de XG a X1; galería abierta de X0 a XG (punta este)
  const XR = 2.5, ZV = 1.9, ZF = 4.65;                // frente del salón: retirado (galería de 3 m) hasta XR; después, al filo (detrás de la escalera)
  const ZB = -4.65;                                   // fondo del salón (pared ciega, supuesta)
  const A = [10.7, 17.5, -1.9, 4.6];                  // ala oeste (x0 x1 z0 z1)
  const AE = 3.0, AT = 4.5;                           // ala: alero adelante y pared alta atrás (mapa: 3 + 1,5; n1 medido con la puerta: ~3 y ~4,3)

  // ---------- piso, losa, cielorraso y terraza ----------
  box('losa', X0 - 0.35, X1, 0, PISO, Z0 - 0.35, Z1 + 0.35);
  box('stucco', X0, X1, YS, HL, Z0, Z1, { notop: true });          // la losa con su filo beige
  face('cielorraso', [V(X0 + 0.02, YS - 0.01, Z1 - 0.02), V(X0 + 0.02, YS - 0.01, Z0 + 0.02), V(X1, YS - 0.01, Z0 + 0.02), V(X1, YS - 0.01, Z1 - 0.02)]);
  face('deck', [V(X0 + 0.04, HL + 0.055, Z1 - 0.04), V(X1 - 0.04, HL + 0.055, Z1 - 0.04), V(X1 - 0.04, HL + 0.055, Z0 + 0.04), V(X0 + 0.04, HL + 0.055, Z0 + 0.04)]);
  box('acero', X0 - 0.03, X1 + 0.03, HL, HL + 0.05, Z0 - 0.03, Z1 + 0.03);   // babeta oscura arriba del filo (n1)
  // tira de LED a 0,6 m del filo, en el frente y la punta este (n1, "las luces" del cielorraso)
  box('farol', X0 + 0.6, XR, YS - 0.03, YS - 0.01, Z1 - 0.64, Z1 - 0.6);
  box('farol', X0 + 0.6, X0 + 0.64, YS - 0.03, YS - 0.01, Z0 + 0.6, Z1 - 0.6);
  for (const x of [-7.5, -4.2, -0.9]) box('farol', x - 0.08, x + 0.08, YS - 0.03, YS - 0.01, 3.2, 3.36);   // spots del cielorraso

  // ---------- salón vidriado ----------
  // paño de vidrio con perfiles negros: de (xa,za) a (xb,zb), puertas corredizas de ~1,4 m, travesaño arriba
  function vidriera(xa, za, xb, zb, y0, y1, o = {}) {
    const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / (o.paso || 1.4)));
    const tx = (xb - xa) / L, tz = (zb - za) / L, P = (u, y) => V(xa + tx * u, y, za + tz * u);
    face(o.vidrio || 'glass', [P(0, y0), P(L, y0), P(L, y1), P(0, y1)]);
    const perfil = (u0, u1, ya, yb) => { const a = P(u0, 0), b = P(u1, 0); box('frame', Math.min(a.x, b.x) - (tz ? 0.04 : 0), Math.max(a.x, b.x) + (tz ? 0.04 : 0), ya, yb, Math.min(a.z, b.z) - (tx ? 0.04 : 0), Math.max(a.z, b.z) + (tx ? 0.04 : 0)); };
    for (let i = 0; i <= n; i++) { const u = L * i / n; perfil(Math.max(0, u - 0.04), Math.min(L, u + 0.04), y0, y1); }
    perfil(0, L, y0, y0 + 0.08); perfil(0, L, y1 - 0.08, y1);
    if (o.travesano) perfil(0, L, o.travesano - 0.03, o.travesano + 0.03);
  }
  vidriera(XG, ZV, XR, ZV, PISO, YS, { travesano: 2.4 });          // frente retirado, detrás de la galería (n1)
  vidriera(XR, ZV, XR, ZF, PISO, YS, { travesano: 2.4 });          // retorno vidriado que mira al oeste (n1: "de frente" a la cámara)
  vidriera(XR, ZF, A[0], ZF, PISO, 2.4, { paso: 1.6 });             // detrás de la escalera: puertas hasta 2,4 m...
  box('stucco', XR, A[0], 2.4, YS, ZF - 0.12, ZF);                 // ...y franja de revoque hasta la losa (n1)
  vidriera(XG, Z0 + 0.25, XG, ZV, PISO, YS, { travesano: 2.4 });   // punta este del salón, hacia la galería abierta
  // fondo del salón (sin foto): pared ciega de revoque con una puerta de servicio y dos ventanas apaisadas
  const fondo = wall(X1, ZB, XG, ZB, 0, -1);
  puerta(fondo, 3.0, 1.0, 2.2, PISO, { key: 'frame', reveal: 'stucco', depth: 0.12, vidrio: false });
  for (const u of [7.0, 10.5]) win(fondo, u, 1.7, 1.6, 0.6, { frame: 'frame', sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.12, glass: 'glassOff' });
  // pared ciega del fondo y la parte del costado oeste que no tapa el ala
  K.holed('stucco', 'z', ZB, XG, X1, PISO, YS, (u, y) => V(u, y, ZB));
  box('stucco', X1 - 0.2, X1, PISO, YS, ZB, A[2]);
  // el cartel grabado en el vidrio, junto a la escalera (n2): franja blanca esmerilada
  box('white', 4.6, 6.8, 1.35, 1.6, ZF + 0.005, ZF + 0.012);
  box('white', 5.1, 6.3, 1.22, 1.29, ZF + 0.005, ZF + 0.012);

  // ---------- galería: parantes de acero (n1: en el frente cada ~2,6 m y en la punta este) ----------
  const parante = (x, z) => box('acero', x - 0.06, x + 0.06, PISO, YS, z - 0.06, z + 0.06);
  for (const x of [X0 + 0.2, -8.0, -5.4, -2.8, -0.2, XR]) parante(x, Z1 - 0.2);
  for (const z of [1.6, -1.6, Z0 + 0.2]) parante(X0 + 0.2, z);
  for (const x of [-6.6]) parante(x, Z0 + 0.2);
  // viga de borde bajo la losa (apenas se ve)
  box('acero', X0 + 0.1, XR + 0.1, YS - 0.12, YS, Z1 - 0.28, Z1 - 0.12);

  // ---------- baranda de la terraza: caño de arriba y 4 caños horizontales finos, parantes cada ~1,5 m ----------
  const HB = 1.1;
  function baranda(xa, za, xb, zb) {
    const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / 1.5));
    for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, z = za + (zb - za) * i / n; box('acero', x - 0.03, x + 0.03, HL, HL + HB, z - 0.03, z + 0.03); }
    for (const [y, r] of [[HB, 0.03], [0.85, 0.012], [0.62, 0.012], [0.4, 0.012], [0.18, 0.012]]) tubo(V(xa, HL + y, za), V(xb, HL + y, zb), r, 'acero', 6);
  }
  const XE0 = 3.6, XE1 = 5.0;                         // llegada de la escalera a la terraza (hueco en la baranda)
  baranda(X0 + 0.05, Z1 - 0.05, XE0, Z1 - 0.05); baranda(XE1, Z1 - 0.05, A[0], Z1 - 0.05);
  baranda(X0 + 0.05, Z0 + 0.05, X1 - 0.05, Z0 + 0.05);
  baranda(X0 + 0.05, Z0 + 0.05, X0 + 0.05, Z1 - 0.05);
  baranda(X1 - 0.05, Z0 + 0.05, X1 - 0.05, A[2]);
  baranda(A[0], Z1 - 0.05, X1 - 0.05, Z1 - 0.05);
  // dos reflectores sobre la baranda del fondo (n1: se ven prendidos sobre la terraza)
  for (const x of [-2.5, 1.5]) { box('acero', x - 0.03, x + 0.03, HL + HB, HL + HB + 0.5, Z0 + 0.02, Z0 + 0.08); box('farol', x - 0.12, x + 0.12, HL + HB + 0.45, HL + HB + 0.62, Z0 + 0.05, Z0 + 0.2); }

  // ---------- escalera de acero: dos tramos con descanso (n1, n2) ----------
  // tramo 1 (carril de afuera) sube hacia el ala; descanso junto al ala; tramo 2 (carril de adentro) vuelve hasta la terraza
  const ZI0 = Z1 + 0.1, ZI1 = ZI0 + 0.9, ZO0 = ZI1, ZO1 = ZO0 + 0.9;   // carriles de 0,9 m
  const XD0 = 7.7, XD1 = 9.2, YD = HL / 2, NR = 10, PASO = (XD0 - XE1) / (NR - 1);
  const TH = (x0, x1, y, z0, z1) => box('acero', Math.min(x0, x1), Math.max(x0, x1), y - 0.04, y, z0 + 0.05, z1 - 0.05);
  for (let i = 1; i < NR; i++) TH(XE1 + (i - 1) * PASO, XE1 + i * PASO, i * YD / NR, ZO0, ZO1);          // tramo 1: sube hacia +x
  for (let i = 1; i < NR; i++) TH(XD0 - (i - 1) * PASO, XD0 - i * PASO, YD + i * YD / NR, ZI0, ZI1);     // tramo 2: sube hacia -x
  box('acero', XD0, XD1, YD - 0.12, YD, ZI0, ZO1);                                                     // descanso
  box('acero', XE0, XE1, HL - 0.12, HL, Z1 - 0.1, ZI1);                                                // llegada a la terraza
  // zancas (vigas de chapa a los costados de cada tramo)
  const zanca = (xa, ya, xb, yb, z) => { const L = Math.hypot(xb - xa, yb - ya); add(new THREE.BoxGeometry(L, 0.22, 0.05), M.acero, (xa + xb) / 2, (ya + yb) / 2 - 0.1, z).rotation.z = Math.atan2(yb - ya, xb - xa); };
  for (const z of [ZO0 + 0.03, ZO1 - 0.03]) zanca(XE1 - 0.2, 0, XD0, YD, z);
  for (const z of [ZI0 + 0.03, ZI1 - 0.03]) zanca(XD0, YD, XE1, HL, z);
  // columnas del descanso y de la llegada
  for (const [x, z] of [[XD1 - 0.05, ZI0 + 0.05], [XD1 - 0.05, ZO1 - 0.05], [XD0 + 0.05, ZO1 - 0.05], [XE0 + 0.05, ZI1 - 0.05]]) box('acero', x - 0.05, x + 0.05, 0, z === ZI1 - 0.05 ? HL : YD, z - 0.05, z + 0.05);
  // barandas de la escalera: parantes y 4 caños paralelos a la pendiente (n1)
  const barEsc = (xa, ya, xb, yb, z) => {
    for (const [x, y] of [[xa, ya], [xb, yb], [(xa + xb) / 2, (ya + yb) / 2]]) box('acero', x - 0.025, x + 0.025, y, y + HB, z - 0.025, z + 0.025);
    for (const h of [HB, 0.8, 0.55, 0.3]) tubo(V(xa, ya + h, z), V(xb, yb + h, z), h === HB ? 0.025 : 0.012, 'acero', 6);
  };
  barEsc(XE1 + 0.1, 0.1, XD0, YD, ZO1 - 0.02);
  barEsc(XD0, YD, XE1, HL, ZO0);
  barEsc(XD0, YD, XD1, YD, ZO1 - 0.02);                                   // descanso: frente
  for (const [za, zb] of [[ZI0, ZO1]]) { box('acero', XD1 - 0.025, XD1 + 0.025, YD, YD + HB, za, za + 0.05); tubo(V(XD1, YD + HB, za), V(XD1, YD + HB, zb), 0.025, 'acero', 6); for (const h of [0.8, 0.55, 0.3]) tubo(V(XD1, YD + h, za), V(XD1, YD + h, zb), 0.012, 'acero', 6); }
  barEsc(XE0, HL, XE1, HL, ZI1);

  // ---------- ala oeste: techo a un agua muy inclinado ----------
  const fa = wall(A[0], A[3], A[1], A[3], 0, 1), oe = wall(A[1], A[3], A[1], A[2], 1, 0);
  const op = { frame: 'frame', sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.12 };
  puerta(fa, 2.6, 0.95, 2.2, 0, { key: 'frame', reveal: 'stucco', depth: 0.12, vidrio: false });       // puerta negra (n1)
  win(fa, 4.3, 1.6, 1.35, 0.6, { ...op, glass: 'glass' });                                             // ventana apaisada (n1)
  puerta(oe, 2.3, 0.85, 2.45, 0, { key: 'frame', reveal: 'stucco', depth: 0.12, vidrio: false });      // puerta alta vidriada (n1)
  lbox('vidrioVerde', oe, 2.3 - 0.33, 2.3 + 0.33, 0.1, 2.35, -0.11, -0.1);
  cuerpo('stucco', A[0], A[1], 0, AE, A[2], A[3]);
  // paredes altas: el fondo entero y los dos costados en trapecio (el del este asoma sobre la terraza)
  box('stucco', A[0], A[1], AE, AT, A[2], A[2] + 0.2);
  for (const x of [A[0], A[1]]) face('stucco', [V(x, AE, A[3]), V(x, AE, A[2]), V(x, AT, A[2])]);
  // techo: chapa con faja oscura, alero adelante y al oeste; canaleta y caño de bajada negros en la esquina
  { const ov = 0.3, z0 = A[2] - 0.1, z1 = A[3] + ov, y0 = AT + 0.05, y1 = AE - ov * (AT - AE) / (A[3] - A[2]) + 0.05, xa = A[0] - 0.05, xb = A[1] + 0.25;
    face('chapaGris', [V(xa, y0, z0), V(xa, y1, z1), V(xb, y1, z1), V(xb, y0, z0)]);
    face('chapaGris', [V(xa, y0 - 0.12, z0), V(xa, y1 - 0.12, z1), V(xb, y1 - 0.12, z1), V(xb, y0 - 0.12, z0)]);
    for (const x of [xa, xb]) face('acero', [V(x, y0 - 0.12, z0), V(x, y1 - 0.12, z1), V(x, y1, z1), V(x, y0, z0)]);
    box('acero', xa, xb, y1 - 0.14, y1 + 0.02, z1 - 0.04, z1);
    for (let x = xa + 0.4; x < xb; x += 0.5) tubo(V(x, y0 + 0.02, z0), V(x, y1 + 0.02, z1), 0.012, 'chapaGris', 4);   // engrafes de la chapa
    tubo(V(xa, y1 - 0.1, z1 + 0.06), V(xb, y1 - 0.1, z1 + 0.06), 0.07, 'acero');
    for (const x of [A[0] + 0.12, A[1] - 0.12]) tubo(V(x, y1 - 0.1, A[3] + 0.08), V(x, 0.05, A[3] + 0.08), 0.045, 'acero');
  }
  // farol de seguridad arriba del costado oeste, cerca del frente (n1)
  box('white', A[1] + 0.02, A[1] + 0.12, AE + 0.35, AE + 0.55, A[3] - 1.4, A[3] - 1.1);

  const edificio = K.armar(scene);

  // ---------- entorno ----------
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  // sendero de hormigón que llega desde el este hasta el pie de la escalera (contorno 'path' del mapa)
  K.camino(scene, XE1 - 0.6, Z1 + 1.6, -26, 7.6, 1.4, K.TX.concrete, 'vereda');
  // cantero de pastos altos delante del ala y al pie de la escalera (n1)
  for (let x = A[0] + 0.3; x < A[1] + 0.3; x += 0.75) K.arbusto(scene, x + K.R(-0.2, 0.2), A[3] + 0.7 + K.R(-0.15, 0.15), K.R(0.28, 0.42));
  for (const x of [6.0, 7.2, 8.6, 9.8]) K.arbusto(scene, x, Z1 + 2.4, 0.3);
  // pinos altos de tronco recto del límite del campus, detrás y al oeste (n1)
  for (const [x, z, h] of [[-15, -7, 17], [-9, -9, 19], [-3, -11, 16], [3, -10, 18], [9, -9, 19], [15, -8, 17], [21, -6, 18], [27, -5, 16], [-20, -3, 15], [-1, -16, 18], [12, -15, 17], [27, -10, 18], [-6, -14, 16], [19, -13, 17]]) pino(x, z, h);
  function pino(x, z, h) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, h * 0.75, 8), new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 1, name: 'tronco' }));
    t.position.set(x, h * 0.375, z); t.castShadow = true; scene.add(t);
    const m = new THREE.MeshStandardMaterial({ color: 0x253a22, roughness: 1, name: 'cedro' });
    for (let i = 0; i < 12; i++) { const f = K.R(0.4, 1), c = new THREE.Mesh(new THREE.IcosahedronGeometry(K.R(1.3, 2.3) * (1.25 - f * 0.4), 1), m); c.scale.y = 0.7; c.position.set(x + K.R(-1.8, 1.8) * (1.2 - f * 0.5), h * f, z + K.R(-1.8, 1.8) * (1.2 - f * 0.5)); c.castShadow = c.receiveShadow = true; scene.add(c); }
  }

  return {
    titulo: 'Cricket Pavilion', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    faroles: [led],
    cams: {
      frente: { nombre: 'Frente', p: [3.5, 1.7, 32], t: [3.5, 2.6, 0], fov: 50 },
      foto: { nombre: 'Como la foto', p: [17, 1.6, 20], t: [1, 3.2, 0], fov: 58, foto: 'cricket-n1' },
      escalera: { nombre: 'La escalera', p: [3.2, 1.6, 9.5], t: [6.5, 1.6, 4.6], fov: 60, foto: 'cricket-n2' },
      atras: { nombre: 'Atrás', p: [6, 2, -19.5], t: [2, 2.8, 0], fov: 58 },
      izq: { nombre: 'Costado izq. (este)', p: [-28, 1.7, 3], t: [0, 2.4, 0], fov: 50 },
      der: { nombre: 'Costado der. (oeste)', p: [31, 1.7, 7], t: [12, 2.8, 1], fov: 50 },
      dron: { nombre: 'Dron', p: [-14, 20, 30], t: [2, 1, 0], fov: 45 },
      techo: { nombre: 'Techo', p: [3, 42, 0.1], t: [3, 0, 0], fov: 45 },
    },
  };
}
