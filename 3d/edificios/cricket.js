// Cricket Pavilion nuevo ("The Georgian Cricket Pavilion", inaugurado en 2025): pabellón moderno en la esquina
// suroeste de la cancha de cricket, con la arboleda de pinos del límite del campus detrás.
// Fuentes (ficha en scratchpad/fichas/cricket.md):
// - Proyecto "SGC - Quilmes, Cricket Pavilion" (FINAL DESIGN, mayo 2023): del plano se tomó SOLO el contorno,
//   la grilla de ejes, las medidas, los niveles y las fachadas (lám. 3 planta, 4 vistas, 5 cortes, 6-7 renders).
//   Ejes A-H: 1,48 | 3,00 | 3,73 | 7,42 | 3,73 | 3,00 | 1,48 (B-G = 20,88 m = la losa). Filas 7 (frente) a 1 (fondo):
//   galería 4,0 | 1,8 | 3,3 | 1,5 | barra de atrás 3,2 | 1,8. Niveles: piso ±0, pasto -0,50, terraza +3,60,
//   palco +5,95 adelante bajando a +3,30 atrás, barra de atrás a un agua de +2,65 a +3,80.
// - Fotos 2024 (carpetas "The cricket pavilion", "Posteo Cricket Pavillion" y "Cricket Pavillion"): mandan sobre el
//   plano donde la obra cambió: sin pérgola en la terraza, todo gris claro (no beige), parantes y barandas negros,
//   el palco algo corrido a la izquierda, el ala de techo a un agua al oeste (no está en el plano) y escalones de
//   durmientes en el pasto delante del centro.
// - Contorno del mapa (losa 21,6 × 9,8 m + ala oeste): coincide con la losa (filas 7 a 4). La barra de atrás del
//   plano (filas 3 a 1) queda fuera del contorno del mapa: se sigue el plano (se ve en las fotos asomando a los lados).
//   El ala oeste va más atrás que en el mapa (pegada a la punta de la barra de atrás): las fotos de frente muestran la
//   galería oeste abierta con árboles detrás y n1 la ve detrás de la escalera.
// Ejes: x a lo largo del frente (izquierda → derecha mirando desde la cancha), z hacia la cancha.
//   +z = FRENTE (mira a la cancha), -z = ATRÁS (pinos del límite), -x = punta este (izquierda desde la cancha),
//   +x = punta oeste (la escalera y el ala de techo inclinado).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, box, face, cuerpo, win, puerta, add, tubo, lbox } = K;
  const mat = (name, color, o = {}) => (K.M[name] = new THREE.MeshStandardMaterial({ color, roughness: .7, name, side: THREE.DoubleSide, ...o }));
  // placas de fachada gris claro (fotos 2024: gris cálido claro, no beige)
  K.tono('stucco', { revoque: '#BEBDB7', blender: { c1: '#B8B7B1', c2: '#C6C5BF' } });
  K.M.frame.color.set('#1C1D1F');                     // carpinterías de aluminio negro mate
  K.M.wood.color.set('#1C1D1F');                      // hojas de puerta: también negras
  mat('acero', 0x1F1F21, { roughness: .55, metalness: .4 });        // columnas 120×120, escalera y barandas negro mate
  mat('chapaGris', 0x3A3D42, { roughness: .45, metalness: .5 });    // chapa T-101 gris oscuro de los techos bajos
  mat('fascia', 0xCBCCC6, { roughness: .8 });                       // filo de la losa: chapa gris claro (fotos)
  mat('deck', 0x8E8C86, { roughness: .9 });                         // piso de la terraza
  mat('cielorraso', 0xE2E0DA, { roughness: .9 });                   // cielorraso claro de la galería
  mat('baldoson', 0xB9B7B1, { roughness: .9 });                     // solado pavimento 80×80 gris claro (plano y fotos)
  mat('durmiente', 0x6A5C4C, { roughness: .95 });                   // escalones de durmientes en el pasto (fotos)
  mat('vidrioVerde', 0x6E8C7C, { roughness: .15, metalness: .4 });  // puerta alta del costado oeste del ala (n1)
  mat('parlante', 0xEDEDEA, { roughness: .5 });                     // parlantes blancos y reflectores
  const led = mat('farol', 0xFFF1D6, { emissive: 0xFFC983, emissiveIntensity: 0 });   // tira de LED y reflectores
  // placas verticales "Lyfe Cycle" del palco: textura propia de juntas verticales finas
  {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#CDCCC6'; g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, 0, 2, 256); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 2, 0, 1, 256); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.userData.m = 2.4;
    mat('panel', 0xFFFFFF, { map: t, roughness: .8 });
  }

  // ---------- medidas ----------
  const XB = -10.44, XC = -7.44, XF = 7.44, XG = 10.44, XA = -11.92, XH = 11.92;   // ejes del plano
  const X0 = -10.8, X1 = 10.8, Z1 = 4.9, Z0 = -4.9;    // losa del mapa: 21,6 × 9,8 m (filas 7 a 4, con el vuelo)
  const Z6 = 0.6, Z5 = -1.3, Z3 = -6.4, Z2 = -9.6, ZU = -11.4;   // filas del plano (6, 5, 3, 2, 1)
  const P = 0.35;                                       // piso ±0,00 de la galería sobre el pasto (pasto a -0,50 adelante)
  const YS = 2.75, HL = 3.65;                           // cielorraso a 2,4 m del piso; terraza +3,60 (filo de 0,9 m)
  const XP0 = -2.6, XP1 = 1.8, YP = 6.55;               // palco: 4,4 m de ancho, algo a la izquierda (fotos); +5,95 en el plano, más alto en las fotos
  const HUE = [7.5, 9.5, Z6 - 3.75, Z6 - 0.1];          // hueco de la escalera en la losa (ejes F-G, filas 6 a 4)

  // ---------- piso de la galería ----------
  box('baldoson', X0 - 0.3, X1 + 0.3, 0, P, Z3, Z1 + 0.25);
  for (let x = X0 - 0.3 + 0.8; x < X1 + 0.3; x += 0.8) box('frame', x - 0.005, x + 0.005, P, P + 0.003, Z6, Z1 + 0.25);   // juntas 80×80
  // escalones de durmientes en el pasto, delante del centro (fotos: bajan de la galería a la cancha)
  for (let i = 0; i < 3; i++) box('durmiente', 0.3, 3.7, 0, P - (i + 1) * P / 3.3, Z1 + 0.25, Z1 + 0.25 + (i + 1) * 0.45);

  // ---------- losa con terraza (con el hueco de la escalera) ----------
  const piezas = [[X0, X1, HUE[3], Z1], [X0, X1, Z0, HUE[2]], [X0, HUE[0], HUE[2], HUE[3]], [HUE[1], X1, HUE[2], HUE[3]]];
  for (const [a, b, c, d] of piezas) {
    face('cielorraso', [V(a, YS, d), V(a, YS, c), V(b, YS, c), V(b, YS, d)]);
    face('deck', [V(a, HL + 0.02, d), V(b, HL + 0.02, d), V(b, HL + 0.02, c), V(a, HL + 0.02, c)]);
  }
  box('fascia', X0, X1, YS, HL, Z0, Z1, { notop: true });          // el filo gris claro de la losa
  box('fascia', HUE[0], HUE[1], YS, HL, HUE[2], HUE[3], { notop: true });   // bordes del hueco
  box('acero', X0 - 0.03, X1 + 0.03, HL, HL + 0.06, Z1 - 0.06, Z1 + 0.03); // babeta negra arriba del filo (fotos)
  box('acero', X0 - 0.03, X0 + 0.06, HL, HL + 0.06, Z0 - 0.03, Z1);
  box('acero', X1 - 0.06, X1 + 0.03, HL, HL + 0.06, Z0 - 0.03, Z1);
  box('acero', X0, X1, HL, HL + 0.06, Z0 - 0.03, Z0 + 0.06);
  // tira de LED a 0,6 m del filo y spots (fotos de noche)
  box('farol', X0 + 0.6, X1 - 0.6, YS - 0.03, YS - 0.01, Z1 - 0.64, Z1 - 0.6);
  for (const x of [-8.5, -5, -1.5, 2, 5.5]) box('farol', x - 0.08, x + 0.08, YS - 0.03, YS - 0.01, 2.8, 2.96);

  // ---------- columnas de tubo 120×120 negras ----------
  const col = (x, z, y1 = YS) => box('acero', x - 0.06, x + 0.06, P, y1, z - 0.06, z + 0.06);
  for (const x of [X0 + 0.2, -7.2, -1.7, 2.7, 7.9, X1 - 0.2]) col(x, Z1 - 0.2);   // frente (fotos 2024)
  for (const x of [XB, XG]) for (const z of [Z6, Z5 - 0.6, Z0 + 0.2]) col(x, z);
  box('acero', X0 + 0.1, X1 - 0.1, YS - 0.14, YS, Z1 - 0.28, Z1 - 0.12);            // viga de borde

  // ---------- vidrieras ----------
  // paño de vidrio con perfiles negros: de (xa,za) a (xb,zb), puertas corredizas, travesaño arriba
  function vidriera(xa, za, xb, zb, y0, y1, o = {}) {
    const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / (o.paso || 1.2)));
    const tx = (xb - xa) / L, tz = (zb - za) / L, Q = (u, y) => V(xa + tx * u, y, za + tz * u);
    face(o.vidrio || 'glass', [Q(0, y0), Q(L, y0), Q(L, y1), Q(0, y1)]);
    const perfil = (u0, u1, ya, yb) => { const a = Q(u0, 0), b = Q(u1, 0); box('frame', Math.min(a.x, b.x) - (tz ? 0.04 : 0), Math.max(a.x, b.x) + (tz ? 0.04 : 0), ya, yb, Math.min(a.z, b.z) - (tx ? 0.04 : 0), Math.max(a.z, b.z) + (tx ? 0.04 : 0)); };
    for (let i = 0; i <= n; i++) { const u = L * i / n; perfil(Math.max(0, u - 0.04), Math.min(L, u + 0.04), y0, y1); }
    perfil(0, L, y0, y0 + 0.08); perfil(0, L, y1 - 0.08, y1);
    if (o.travesano) perfil(0, L, o.travesano - 0.03, o.travesano + 0.03);
  }
  // panel ciego negro (fotos: alternan con los paños vidriados)
  const ciego = (xa, xb, z) => { box('frame', xa, xb, P, YS, z - 0.06, z); for (let x = xa + 0.1; x < xb - 0.05; x += 0.12) box('acero', x - 0.015, x + 0.015, P + 0.05, YS - 0.05, z, z + 0.02); };

  // ---------- cuerpo principal bajo la losa (ejes C-F, filas 4 a 6) ----------
  vidriera(XC, Z6, -3.4, Z6, P, YS, { travesano: 2.45 });
  ciego(-3.4, -2.2, Z6);
  vidriera(-2.2, Z6, 2.2, Z6, P, YS, { travesano: 2.45 });
  ciego(2.2, 3.4, Z6);
  vidriera(3.4, Z6, XF, Z6, P, YS, { travesano: 2.45 });
  // el cartel "THE GEORGIAN CRICKET PAVILION" grabado en el vidrio, junto a la escalera (n2, fotos 2024)
  box('white', 4.9, 7.0, 1.4, 1.62, Z6 + 0.005, Z6 + 0.012);
  box('white', 5.4, 6.5, 1.27, 1.33, Z6 + 0.005, Z6 + 0.012);
  // parlantes blancos colgados en la galería (fotos)
  for (const x of [-5.2, -0.6, 4.6]) box('parlante', x - 0.12, x + 0.12, YS - 0.55, YS - 0.15, Z6 + 0.05, Z6 + 0.25);
  // costados del cuerpo hacia las galerías laterales: pared gris con puerta negra; fondo hacia la franja de servicio
  const ce = wall(XC, Z0, XC, Z6, -1, 0), co = wall(XF, Z6, XF, Z0, 1, 0);
  puerta(ce, 2.2, 0.9, 2.1, P, { key: 'frame', reveal: 'stucco', depth: 0.12, vidrio: false });
  puerta(co, 3.3, 0.9, 2.1, P, { key: 'frame', reveal: 'stucco', depth: 0.12, vidrio: false });
  cuerpo('stucco', XC, XF, P, YS, Z0, Z6, { sinFrente: true });

  // ---------- franja de servicio (filas 3-4, ejes C-F): baja, de techo plano ----------
  cuerpo('stucco', XC, XF, 0, 3.1, Z3, Z0, { sinFrente: true, sinFondo: true });
  box('chapaGris', XC - 0.1, XF + 0.1, 3.1, 3.18, Z3 - 0.1, Z0 + 0.05);

  // ---------- techo a un agua (la barra de atrás y el ala oeste): bajo adelante, alto atrás ----------
  function techoAgua(x0, x1, z0, z1, yA, yB, ov = 0.3) {   // z0 = fondo (alto, yA), z1 = frente (bajo, yB)
    const za = z0 - 0.1, zb = z1 + ov, ya = yA + 0.05, yb = yB - ov * (yA - yB) / (z1 - z0) + 0.05, xa = x0 - 0.2, xc = x1 + 0.2;
    face('chapaGris', [V(xa, ya, za), V(xa, yb, zb), V(xc, yb, zb), V(xc, ya, za)]);
    face('chapaGris', [V(xa, ya - 0.12, za), V(xa, yb - 0.12, zb), V(xc, yb - 0.12, zb), V(xc, ya - 0.12, za)]);
    for (const x of [xa, xc]) face('acero', [V(x, ya - 0.12, za), V(x, yb - 0.12, zb), V(x, yb, zb), V(x, ya, za)]);
    box('acero', xa, xc, yb - 0.14, yb + 0.02, zb - 0.04, zb);
    for (let x = xa + 0.4; x < xc; x += 0.5) tubo(V(x, ya + 0.02, za), V(x, yb + 0.02, zb), 0.012, 'chapaGris', 4);   // engrafes
    tubo(V(xa, yb - 0.1, zb + 0.06), V(xc, yb - 0.1, zb + 0.06), 0.07, 'acero');                                       // canaleta
    for (const x of [x0 + 0.12, x1 - 0.12]) tubo(V(x, yb - 0.1, z1 + 0.08), V(x, 0.05, z1 + 0.08), 0.045, 'acero');   // bajadas
  }
  function cuerpoAgua(x0, x1, z0, z1, yA, yB) {             // paredes con el fondo alto y los costados en trapecio
    cuerpo('stucco', x0, x1, 0, yB, z0, z1);
    box('stucco', x0, x1, yB, yA, z0, z0 + 0.2);
    for (const x of [x0, x1]) face('stucco', [V(x, yB, z1), V(x, yB, z0), V(x, yA, z0)]);
    techoAgua(x0, x1, z0, z1, yA, yB);
  }
  const op = { frame: 'frame', sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.12, glass: 'glassOff' };

  // barra de atrás (ejes A-H, filas 2-3): +2,65 adelante, +3,80 atrás (lám. 4 vista 2)
  {
    const fr = wall(XA, Z3, XH, Z3, 0, 1), fo = wall(XH, Z2, XA, Z2, 0, -1);
    const pe = wall(XA, Z2, XA, Z3, -1, 0), po = wall(XH, Z3, XH, Z2, 1, 0);
    // frente (se ve debajo de la losa por las galerías laterales B-C y F-G): ventana apaisada y puerta a cada lado
    for (const u of [2.1, 21.8]) win(fr, u, 1.6, 1.3, 0.5, op);
    for (const u of [3.9, 20.0]) puerta(fr, u, 0.9, 2.1, P, { key: 'frame', reveal: 'stucco', depth: 0.12, vidrio: false });
    // fondo: ventanas altas apaisadas (V1, 1,30 × 0,50) y puerta de servicio
    for (const u of [1.3, 3.0, 5.2, 7.4, 16.5, 18.7, 20.9, 22.6]) win(fo, u, 2.3, 1.3, 0.5, op);
    // puntas: ventana V2 de 2,40 × 1,00
    win(pe, 1.6, 1.1, 2.4, 1.0, op); win(po, 1.6, 1.1, 2.4, 1.0, op);
    cuerpoAgua(XA, XH, Z2, Z3, 4.15, 2.95);
  }
  // cuerpo bajo del centro atrás (fila 1-2, 3,38 m): puerta de celosía negra
  {
    const fu = wall(1.69, ZU, -1.69, ZU, 0, -1);
    puerta(fu, 1.69, 1.4, 2.4, 0, { key: 'frame', reveal: 'stucco', depth: 0.1, vidrio: false });
    for (let y = 0.15; y < 2.35; y += 0.12) lbox('acero', fu, 1.0, 2.38, y, y + 0.04, -0.1, -0.06);
    cuerpo('stucco', -1.69, 1.69, 0, 3.0, ZU, Z2 - 0.01, { sinFrente: true });
    box('chapaGris', -1.8, 1.8, 3.0, 3.08, ZU - 0.12, Z2);
  }

  // ---------- palco de comentarios sobre la terraza: frente alto, techo inclinado hasta la terraza ----------
  {
    const fp = wall(XP0, Z6, XP1, Z6, 0, 1);
    win(fp, (XP1 - XP0) / 2 + 0.1, HL + 0.75, 2.0, 1.4, { ...op, depth: 0.1 });   // ventanal oscuro (fotos)
    K.holed('panel', 'z', Z6, XP0, XP1, HL, YP, (u, y) => V(u, y, Z6));
    for (const x of [XP0, XP1]) face('panel', [V(x, HL, Z6), V(x, YP, Z6), V(x, HL, Z0)]);   // costados en trapecio
    face('panel', [V(XP0, YP, Z6), V(XP1, YP, Z6), V(XP1, HL, Z0), V(XP0, HL, Z0)]);        // plano inclinado
    box('acero', XP0 - 0.04, XP1 + 0.04, YP, YP + 0.06, Z6 - 0.3, Z6 + 0.04);                 // babeta negra arriba
    // reflectores negros en las esquinas de arriba y parlantes blancos debajo (fotos)
    for (const x of [XP0 + 0.25, XP1 - 0.25]) {
      box('acero', x - 0.2, x + 0.2, YP + 0.06, YP + 0.3, Z6 - 0.05, Z6 + 0.12);
      box('farol', x - 0.17, x + 0.17, YP + 0.09, YP + 0.27, Z6 + 0.12, Z6 + 0.13);
      box('parlante', x - 0.13, x + 0.13, YP - 1.05, YP - 0.75, Z6, Z6 + 0.2);
    }
  }

  // ---------- baranda de la terraza: pasamanos y 3 caños horizontales, parantes cada ~1,5 m ----------
  const HB = 0.95;
  function baranda(xa, za, xb, zb, y = HL) {
    const L = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(L / 1.5));
    for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, z = za + (zb - za) * i / n; box('acero', x - 0.025, x + 0.025, y, y + HB, z - 0.025, z + 0.025); }
    for (const [h, r] of [[HB, 0.025], [0.75, 0.012], [0.47, 0.012], [0.2, 0.012]]) tubo(V(xa, y + h, za), V(xb, y + h, zb), r, 'acero', 6);
  }
  baranda(X0 + 0.05, Z1 - 0.05, X1 - 0.05, Z1 - 0.05);
  baranda(X0 + 0.05, Z0 + 0.05, X0 + 0.05, Z1 - 0.05);
  baranda(X1 - 0.05, Z0 + 0.05, X1 - 0.05, Z1 - 0.05);
  baranda(X0 + 0.05, Z0 + 0.05, XP0, Z0 + 0.05); baranda(XP1, Z0 + 0.05, X1 - 0.05, Z0 + 0.05);
  // alrededor del hueco: cerrado salvo la llegada del tramo 2 (adelante, carril oeste)
  baranda(HUE[0], HUE[2], HUE[0], HUE[3]); baranda(HUE[1], HUE[2], HUE[1], HUE[3]); baranda(HUE[0], HUE[2], HUE[1], HUE[2]);
  baranda(HUE[0], HUE[3], HUE[0] + 1.0, HUE[3]);

  // ---------- escalera de acero negro con pedadas de chapa: dos tramos con descanso ----------
  // Junto al final del vidriado, del lado oeste (ejes F-G): las fotos del frente la muestran angosta, con zancas en
  // zigzag y la galería abierta más allá; n1 la ve de costado. Tramo 1 (carril este) arranca adelante y sube hacia
  // el fondo; descanso atrás; tramo 2 (carril oeste) vuelve hacia la cancha y sale a la terraza por el hueco.
  const XA0 = HUE[0] + 0.05, XA1 = XA0 + 0.95, XT0 = XA1 + 0.05, XT1 = HUE[1] - 0.05;   // carriles de ~0,95 m
  const ZE1 = Z6 - 0.15, ZD1 = ZE1 - 2.55, ZD0 = HUE[2] + 0.05, YD = (P + HL) / 2, NR = 9, PASO = (ZE1 - ZD1) / NR;
  const TH = (z0, z1, y, x0, x1) => box('acero', x0 + 0.05, x1 - 0.05, y - 0.04, y, Math.min(z0, z1), Math.max(z0, z1));
  for (let i = 1; i < NR; i++) TH(ZE1 - (i - 1) * PASO, ZE1 - i * PASO, P + i * (YD - P) / NR, XA0, XA1);   // tramo 1
  for (let i = 1; i < NR; i++) TH(ZD1 + (i - 1) * PASO, ZD1 + i * PASO, YD + i * (HL - YD) / NR, XT0, XT1);  // tramo 2
  box('acero', XA0, XT1, YD - 0.1, YD, ZD0, ZD1);                                                          // descanso
  const zanca = (za, ya, zb, yb, x) => { const L = Math.hypot(zb - za, yb - ya); add(new THREE.BoxGeometry(0.05, 0.22, L), M.acero, x, (ya + yb) / 2 - 0.1, (za + zb) / 2).rotation.x = -Math.atan2(yb - ya, zb - za); };
  for (const x of [XA0 + 0.03, XA1 - 0.03]) zanca(ZE1 + 0.15, P, ZD1, YD, x);
  for (const x of [XT0 + 0.03, XT1 - 0.03]) zanca(ZD1, YD, ZE1 + 0.1, HL, x);
  for (const [x, z] of [[XA0 + 0.05, ZD0 + 0.05], [XT1 - 0.05, ZD0 + 0.05], [XT1 - 0.05, ZD1 - 0.05]]) box('acero', x - 0.05, x + 0.05, P, YD, z - 0.05, z + 0.05);
  const barEsc = (za, ya, zb, yb, x) => {
    for (const [z, y] of [[za, ya], [zb, yb], [(za + zb) / 2, (ya + yb) / 2]]) box('acero', x - 0.02, x + 0.02, y, y + HB, z - 0.02, z + 0.02);
    for (const h of [HB, 0.75, 0.47, 0.2]) tubo(V(x, ya + h, za), V(x, yb + h, zb), h === HB ? 0.025 : 0.012, 'acero', 6);
  };
  barEsc(ZE1, P, ZD1, YD, XA0 + 0.02);
  barEsc(ZD1, YD, ZE1, HL, XT1 - 0.02);
  barEsc(ZD1, YD, ZD0, YD, XT1 - 0.02); barEsc(ZD1, YD, ZD0, YD, XA0 + 0.02);
  { const y = YD; for (const h of [HB, 0.75, 0.47, 0.2]) tubo(V(XA0, y + h, ZD0), V(XT1, y + h, ZD0), h === HB ? 0.025 : 0.012, 'acero', 6); }

  // ---------- ala oeste (no está en el plano; fotos n1 y de la inauguración): techo a un agua ----------
  const A = [XH + 0.03, XH + 6.8, Z2, Z2 + 6.5], AE = 3.3, AT = 4.4;   // 6,8 × 6,5 m pegada a la punta de la barra de atrás; alero 3,3 adelante y 4,4 atrás (n1 con la puerta)
  {
    const fa = wall(A[0], A[3], A[1], A[3], 0, 1), oe = wall(A[1], A[3], A[1], A[2], 1, 0);
    puerta(fa, 2.0, 0.95, 2.2, 0, { key: 'frame', reveal: 'stucco', depth: 0.12, vidrio: false });   // puerta negra (n1)
    win(fa, 3.8, 1.65, 1.8, 0.55, { ...op, glass: 'glass' });                                       // ventana apaisada (n1)
    puerta(oe, 2.6, 0.85, 2.45, 0, { key: 'frame', reveal: 'stucco', depth: 0.12, vidrio: false }); // puerta alta vidriada (n1)
    lbox('vidrioVerde', oe, 2.6 - 0.33, 2.6 + 0.33, 0.1, 2.35, -0.11, -0.1);
    cuerpoAgua(A[0], A[1], A[2], A[3], AT, AE);
    box('white', A[1] + 0.02, A[1] + 0.12, AE + 0.3, AE + 0.5, A[3] - 0.6, A[3] - 0.3);           // farol de seguridad (n1)
    box('acero', A[0] + 1.2, A[0] + 1.6, 1.25, 1.55, A[3], A[3] + 0.02);                           // placa junto a la puerta
  }

  const edificio = K.armar(scene);

  // ---------- entorno ----------
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, X0 - 0.3, 2.5, -26, 7.6, 1.4, K.TX.concrete, 'vereda');
  // pastos altos en los canteros junto a la escalera y delante del ala (n1)
  for (let x = A[0] + 0.3; x < A[1] + 0.3; x += 0.75) K.arbusto(scene, x + K.R(-0.2, 0.2), A[3] + 0.7 + K.R(-0.15, 0.15), K.R(0.28, 0.42));
  // pinos altos de tronco recto del límite del campus, detrás y a los lados (fotos)
  for (const [x, z, h] of [[-15, -13, 17], [-9, -15, 19], [-3, -16, 16], [3, -15.5, 18], [9, -14, 19], [15, -13, 17], [21, -10, 18], [27, -8, 16], [-20, -6, 15], [-1, -21, 18], [12, -20, 17], [27, -14, 18], [-6, -20, 16], [19, -18, 17], [-24, 2, 16], [-18, -18, 18]]) pino(x, z, h);
  function pino(x, z, h) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, h * 0.75, 8), new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 1, name: 'tronco' }));
    t.position.set(x, h * 0.375, z); t.castShadow = true; scene.add(t);
    const m = new THREE.MeshStandardMaterial({ color: 0x253a22, roughness: 1, name: 'cedro' });
    for (let i = 0; i < 12; i++) { const f = K.R(0.4, 1), c = new THREE.Mesh(new THREE.IcosahedronGeometry(K.R(1.3, 2.3) * (1.25 - f * 0.4), 1), m); c.scale.y = 0.7; c.position.set(x + K.R(-1.8, 1.8) * (1.2 - f * 0.5), h * f, z + K.R(-1.8, 1.8) * (1.2 - f * 0.5)); c.castShadow = c.receiveShadow = true; scene.add(c); }
  }

  return {
    titulo: 'Cricket Pavilion', edificio,
    sub: 'Armado por código desde el plano del proyecto (contorno, medidas y alturas) y las fotos de 2024. Prueba aparte: la app no cambia.',
    faroles: [led],
    cams: {
      frente: { nombre: 'Frente', p: [0, 1.7, 34], t: [0, 3.2, 0], fov: 50 },
      cancha: { nombre: 'Desde la cancha (inauguración)', p: [0.5, 1.7, 58], t: [0.5, 3.4, 0], fov: 30 },
      frenteIzq: { nombre: 'Frente desde la izquierda', p: [-9, 1.6, 33], t: [0, 3.2, 0], fov: 42 },
      palco: { nombre: 'El palco', p: [-5, 1.7, 20], t: [-0.4, 4.6, 0.6], fov: 40 },
      foto: { nombre: 'Como la foto', p: [21, 1.5, 20], t: [4.5, 2.9, -2], fov: 50, foto: 'cricket-n1' },
      escalera: { nombre: 'La escalera', p: [6.2, 1.6, 4.3], t: [8.6, 2.0, -1.2], fov: 62, foto: 'cricket-n2' },
      atras: { nombre: 'Atrás', p: [5, 2, -30], t: [0, 2.8, -6], fov: 55 },
      izq: { nombre: 'Costado izq. (este)', p: [-30, 1.7, 4], t: [0, 2.6, -2], fov: 50 },
      der: { nombre: 'Costado der. (oeste)', p: [34, 1.7, 6], t: [10, 2.8, -1], fov: 50 },
      dron: { nombre: 'Dron', p: [-16, 20, 30], t: [1, 1, -2], fov: 45 },
      techo: { nombre: 'Techo', p: [3, 48, -3], t: [3, 0, -3.1], fov: 45 },
    },
  };
}
