// Kinder (jardín de infantes): tira larga de aulas de una planta, revoque blanco, tejas coloniales rojizas y galería
// corrida con postes de madera barnizada, más un bloque alto de dos aguas en la punta sureste; en la punta noroeste el
// ala K2 girada 45° (con el entrepiso sobre la sala de música) y de ahí el ala K3, recta, hacia la cancha.
// Ficha completa: scratchpad/fichas/kinder.md.
// Fuentes:
//  - Contorno del mapa (campus.geojson, sid 'kinder'): el polígono grande (≈980 m², ≈96 m de largo) es la huella que se
//    sigue; los otros tres (≈82, 217 y 98 m²) quedan adentro y no cambian la forma. Implantación CAD 2025 y
//    cad-sobre-mapa: la tira contra Pringles Street, con el bloque en diamante arriba (ahí dice "Head's House"; el plano
//    kinder.jpg lo muestra como el ala K2 de aulas a 45°). Del plano se toma solo contorno y fachadas.
//  - Fotos: #33/#34 (bloque alto: porche hundido a la izquierda, tres ventanas, faja gris bajo el alero, hastiales
//    blancos con borde blanco), #35/#40 (encuentro bloque alto + tira, tres árboles grandes y losa de hormigón delante),
//    #36/#37/#38/#39/#41 (la tira entera desde la cancha, con los escalones del techo), #43 (galería con postes y techo en
//    dos niveles), #544 (galería: puertas dobles de madera, bancos, escalera metálica al entrepiso a la izquierda),
//    #545, #529, #531, #533, #535, #576/#578 (detalles: piso de baldosas rojas, cielorraso de tablas, zócalo de baldosa,
//    puertas dobles de madera con vidrio y reja), #629 = kinder-1 (los juegos delante de la tira).
// Ejes: x a lo largo de la tira (+x = noroeste, hacia el bloque girado y el estacionamiento; −x = sureste, el bloque
// alto), z hacia el frente (+z = noreste, la galería y la cancha del kinder). −z = el fondo, contra Pringles Street.
// Origen: centro del contorno (x = −u del contorno rotado), así la huella calza 1:1 con el mapa.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, hip, win, puerta, add, tubo, face, cumbrera, holed } = K;
  K.tono('stucco', { revoque: '#F3F1EB', blender: {} });
  K.tono('roof', { tejas: ['#A9553D', '#9C4B35', '#B5603F', '#8F4532', '#AE5A41', '#A04F38'], fondo: '#4a2318', blender: { c1: '#9E4D37', c2: '#B05B40', v0: '#86412F', v1: '#BA6648', liquen: '#8f8272' } });
  K.M.frame.color.set('#5A321E');   // carpintería de madera barnizada oscura (fotos #576, #535)
  K.M.wood.color.set('#7A3F22');
  K.M.gris = new THREE.MeshStandardMaterial({ color: 0x8C9294, roughness: .8, name: 'gris', side: THREE.DoubleSide });          // faja bajo el alero del bloque alto (#33)
  K.M.baldosa = new THREE.MeshStandardMaterial({ color: 0x9A4A33, roughness: .55, name: 'baldosa', side: THREE.DoubleSide });   // piso de la galería y zócalo (#531, #576)
  K.M.cielo = new THREE.MeshStandardMaterial({ color: 0x7A4A2A, roughness: .7, name: 'cielo', side: THREE.DoubleSide });       // cielorraso de tablas de la galería (#531)
  K.M.reja = new THREE.MeshStandardMaterial({ color: 0x1E1F1F, roughness: .5, metalness: .5, name: 'reja', side: THREE.DoubleSide });
  K.M.juegoR = new THREE.MeshStandardMaterial({ color: 0xD8362A, roughness: .5, name: 'juegoR', side: THREE.DoubleSide });
  K.M.juegoA = new THREE.MeshStandardMaterial({ color: 0xF2C224, roughness: .5, name: 'juegoA', side: THREE.DoubleSide });
  K.M.juegoV = new THREE.MeshStandardMaterial({ color: 0x3FA34A, roughness: .5, name: 'juegoV', side: THREE.DoubleSide });

  const ZF = -1.3, ZG = 1.2, HF = 3.0;                 // frente de aulas, borde de la galería, altura del muro bajo la galería
  const ZE = ZG + 0.4, YE = 2.55, PEND = 0.41;          // alero de la galería y pendiente del faldón (≈22°)
  const yRoof = (z, zr, yr) => z > zr ? yr - PEND * (z - zr) : yr - PEND * (zr - z);
  const opV = { frame: 'frame', sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.18, grid: [2, 2] };
  // puerta doble de madera: tablero abajo, vidrio con reja arriba (#576, #578)
  const pDoble = (w, u) => {
    puerta(w, u, 1.4, 2.3, 0, { key: 'wood', reveal: 'stucco', depth: 0.18 });
    for (let i = -2; i <= 2; i++) lbox('reja', w, u + i * 0.13 - 0.01, u + i * 0.13 + 0.01, 1.3, 2.1, -0.16, -0.14);
    lbox('stucco', w, u - 0.85, u + 0.85, 2.3, 2.42, 0, 0.03);   // dintel blanco resaltado
  };
  const ventana = (w, u, ww = 1.7, hh = 1.35, s = 0.95) => {
    win(w, u, s, ww, hh, opV);
    lbox('baldosa', w, u - ww / 2 - 0.05, u + ww / 2 + 0.05, s - 0.06, s, -0.05, 0.12);   // alféizar de baldosa (#535)
    for (let i = 1; i < 6; i++) lbox('reja', w, u - ww / 2 + ww * i / 6 - 0.01, u - ww / 2 + ww * i / 6 + 0.01, s, s + hh, -0.12, -0.1);
  };

  /* ---------- la tira de aulas: tres tramos con techo propio (los escalones del contorno y de las fotos) ---------- */
  // [x0, x1, fondo z0, cumbrera y]: el tramo del medio es el más profundo y alto; el de la junta con el bloque alto, el más bajo
  const TR = [[-26, -21.2, -3.2, null], [-21.2, 3.5, -7.5, 5.0], [3.5, 27.5, -6.4, null]];
  for (const t of TR) { const zr = (t[2] + ZF) / 2; t[4] = zr; if (t[3] == null) t[3] = YE + PEND * (ZE - zr); }
  for (const [x0, x1, z0, yr, zr] of TR) {
    const fr = wall(x0, ZF, x1, ZF, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1), L = x1 - x0;
    const HB = yRoof(z0 - 0.35, zr, yr) + 0.05;              // alto del muro de atrás (llega al alero trasero)
    if (L > 10) {
      // módulos de aula (~6,4 m): puerta doble, ventana grande, ventanita alta (#36, #40, #544)
      const n = Math.round(L / 6.4), m = L / n;
      for (let i = 0; i < n; i++) {
        const a = i * m;
        pDoble(fr, a + 1.3); ventana(fr, a + 3.6); win(fr, a + 5.4, 1.75, 0.9, 0.55, { ...opV, grid: [1, 1] });
        win(bk, a + m / 2, 1.7, 2.0, 0.75, { ...opV, grid: [3, 1] });   // atrás (contra la calle): ventanas altas, sin foto
      }
    } else pDoble(fr, L / 2);
    cuerpo('stucco', x0, x1, 0, HF, z0, ZF);
    box('stucco', x0, x1, HF, HB, z0, z0 + 0.22);                    // el muro de atrás sube hasta su alero
    box('baldosa', x0 - 0.01, x1 + 0.01, 0, 0.14, ZF, ZF + 0.03);     // zócalo de baldosa en el frente (#576)
    // techo: un faldón largo que baja sin cortes de la cumbrera al alero de la galería (#544) y otro corto atrás
    const yb = yRoof(z0 - 0.35, zr, yr);
    face('roof', [V(x0, YE, ZE), V(x1, YE, ZE), V(x1, yr, zr), V(x0, yr, zr)]);
    face('roof', [V(x1, yb, z0 - 0.35), V(x0, yb, z0 - 0.35), V(x0, yr, zr), V(x1, yr, zr)]);
    cumbrera(V(x0, yr, zr), V(x1, yr, zr));
    tubo(V(x0, YE - 0.08, ZE), V(x1, YE - 0.08, ZE), 0.07, M.dark);
    // cielorraso de tablas de la galería, siguiendo el faldón (#531)
    face('cielo', [V(x0, YE - 0.06, ZE - 0.3), V(x1, YE - 0.06, ZE - 0.3), V(x1, yRoof(ZF, zr, yr) - 0.06, ZF), V(x0, yRoof(ZF, zr, yr) - 0.06, ZF)]);
    // tapas de los tramos (se ven donde un techo queda más alto que el vecino)
    for (const x of [x0, x1]) face('stucco', [V(x, HF, z0), V(x, HF, ZF), V(x, yRoof(ZF, zr, yr), ZF), V(x, yr, zr), V(x, yb, z0)]);
    face('stucco', [V(x0, HF, ZF), V(x1, HF, ZF), V(x1, yRoof(ZF, zr, yr), ZF), V(x0, yRoof(ZF, zr, yr), ZF)]);   // muro sobre los dinteles
  }
  // galería: piso de baldosas rojas apenas elevado y postes de madera barnizada cada ~3,2 m (#43, #531, #544)
  box('baldosa', -26, 27.5, 0, 0.1, ZF, ZG);
  for (let x = -25.8; x <= 27.4; x += 3.2) {
    box('frame', x - 0.08, x + 0.08, 0.1, YE - 0.05, ZG - 0.25, ZG - 0.09);
  }
  box('frame', -26, 27.5, YE - 0.2, YE - 0.02, ZG - 0.27, ZG - 0.07);   // viga sobre los postes
  // bancos de madera contra la pared (#544, #533)
  for (const x of [-12.5, 6.2, 18.8]) { box('wood', x - 0.8, x + 0.8, 0.45, 0.5, ZF + 0.15, ZF + 0.55); box('wood', x - 0.8, x + 0.8, 0.5, 0.95, ZF + 0.12, ZF + 0.17); for (const s of [-0.7, 0.7]) box('frame', x + s - 0.04, x + s + 0.04, 0.1, 0.45, ZF + 0.2, ZF + 0.5); }
  // escalera metálica al entrepiso, en la punta noroeste de la galería (#544)
  for (let i = 0; i < 12; i++) box('reja', 24.6 + i * 0.22, 24.9 + i * 0.22, 0.1 + i * 0.24, 0.16 + i * 0.24, ZF + 0.1, ZF + 1.0);
  tubo(V(24.6, 1.0, ZF + 1.02), V(27.3, 3.9, ZF + 1.02), 0.025, M.reja);

  /* ---------- bloque alto de dos aguas (punta sureste): hastiales blancos, porche hundido (#33, #34, #35) ---------- */
  {
    const x0 = -47, x1 = -26, z0 = -7.5, z1 = 5.0, H = 3.3, P0 = -46.2, P1 = -38.5, ZP = 2.6;
    const fr = wall(x0, z1, x1, z1, 0, 1), fp = wall(P0, ZP, P1, ZP, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1);
    const oe = wall(x0, z0, x0, z1, -1, 0);
    // frente: tres ventanas de madera oscura entre el porche y la esquina, ventanita y puerta junto a la galería
    for (const x of [-36.2, -33.6, -31.0]) ventana(fr, x - x0, 1.6, 1.45, 0.9);
    win(fr, -28.2 - x0, 0.75, 0.95, 1.25, { ...opV, grid: [1, 2] });
    // porche: puerta doble grande vidriada al fondo y ventana a su lado (#33: el hueco oscuro de la izquierda)
    pDoble(fp, -42.0 - P0); win(fp, -44.6 - P0, 0.9, 1.2, 1.4, opV); win(fp, -39.6 - P0, 0.9, 1.0, 1.4, opV);
    for (const z of [-4.5, 0.5]) win(oe, z - z0, 1.0, 1.4, 1.2, opV);                       // hastial sureste: sin foto
    for (const x of [-44, -39, -34, -29]) win(bk, x1 - x, 1.8, 1.8, 0.75, { ...opV, grid: [3, 1] });
    cuerpo('stucco', x0, x1, 0, H, z0, z1, { sinFrente: true });
    K.holed('stucco', 'z', z1, P1, x1, 0, H, (u, y) => V(u, y, z1));
    K.holed('stucco', 'z', ZP, P0, P1, 0, H, (u, y) => V(u, y, ZP));
    box('stucco', x0, P0, 0, H, ZP, z1);                                       // pilar blanco de la punta del porche
    face('stucco', [V(P1, 0, ZP), V(P1, 0, z1), V(P1, H, z1), V(P1, H, ZP)]);
    box('baldosa', P0, P1, 0, 0.1, ZP, z1);
    box('gris', x0 - 0.04, x1 + 0.04, H - 0.45, H, z1 - 0.02, z1 + 0.06);       // faja gris bajo el alero, de punta a punta (#33)
    box('stucco', P0, P1, H - 0.45, H, ZP, z1);
    box('baldosa', P1, x1, 0, 0.14, z1, z1 + 0.03);
    gable(x0, x1, z0, z1, H, 3.1, { eje: 'x', ov: 0.45, ovGable: 0.35, coping: 'white' });
    tubo(V(-33.5, 4.8, -1.8), V(-33.5, 7.6, -1.8), 0.07, M.dark);              // caño de ventilación sobre el techo (#33, #34)
    // vereda de hormigón que sale hacia la cancha desde la esquina (#33)
    K.plano(scene, K.TX.concrete, 2.2, 14, -25, 12, 0.02, 'vereda');
  }
  /* ---------- ala K3 (aulas K3S, K3G, K3C): tira recta que sale del ala K2 hacia la cancha (+z) ---------- */
  // Plano kinder.jpg, escala sacada de sus cotas (aula K3C 7,20 m ≈ 113 px → 15,7 px/m; galería de la tira 2,5 m ≈ 40 px):
  // cuerpo de 23,7 m de largo × 9,9 m (aulas de 8 m + depósito corrido de 1,8 m atrás), galería de 2,5 m del lado del patio
  // y la cancha (−x), patio abierto de 4,3 × 3,9 m entre K3S y K3G. Arranca en la esquina este del ala K2 (en el plano,
  // el frente de K3 sigue la línea de esa esquina) y su fondo corre por la medianera hasta detrás de la sala de música (K2C).
  // Largo: 28,2 m, como el techo del satélite (el plano da 23,7 m: Diego eligió el satélite el 22/12; tramo final supuesto).
  // Satélite: techo de tejas de ≈12 × 28 m con el hueco oscuro del patio. Fotos #544/#570 (galería con postes de madera,
  // faldón largo que baja hasta la galería, hastial blanco más alto a la izquierda) y #545/#572 (la galería desde el patio).
  const T2 = 0.811, S2 = [26.2, 0.3], L2 = 18.7, P2 = 11.5;                 // ala K2: giro, esquina sur, largo, fondo
  const E2 = [S2[0] + L2 * Math.sin(T2), S2[1] + L2 * Math.cos(T2)];          // esquina este del ala K2 (de ahí sale K3)
  {
    const XF = E2[0], ZS = E2[1], XG = XF - 2.5, XB = XF + 9.9, ZE = ZS + 28.2, ZB = ZS - 12.1, XK = XB - 2.05;
    const XGe = XG - 0.4, XBe = XB + 0.35, xr = XF + 4.95, yr = YE + PEND * (xr - XGe), yb = yr - PEND * (XBe - xr);
    const yf = x => YE + PEND * (x - XGe), yt = x => yr - PEND * (x - xr), HK = yt(XB);     // faldón del frente / de atrás
    const tg = Math.tan(T2), zd = x => ZS - (x - XF) * tg;                     // línea de la cara noreste del ala K2
    const ZP0 = ZS + 4.6, ZP1 = ZS + 8.85, XP = XF + 3.9;                      // patio abierto (sin techo)
    const fw = wall(XF, ZS, XF, ZE, -1, 0), bw = wall(XB, ZE, XB, ZB, 1, 0), ew = wall(XF, ZE, XB, ZE, 0, 1);
    // frente a la galería: K3S (puerta), portón del patio, K3G (puerta y ventanal), K3C (ventanal y puerta)
    pDoble(fw, 3.6); puerta(fw, 6.7, 1.2, 2.1, 0, { key: 'wood', reveal: 'stucco', depth: 0.18, vidrio: false });
    pDoble(fw, 10.2); ventana(fw, 14.5, 2.3); ventana(fw, 18.4, 2.3); pDoble(fw, 22.0); ventana(fw, 25.4, 2.3);
    // fondo (medianera, sin foto): ventanas altas por aula; punta noreste: dos ventanas (plano)
    for (const z of [ZS + 4.3, ZS + 12.4, ZS + 20.1, ZS + 25.6]) win(bw, ZE - z, 1.7, 2.0, 0.75, { ...opV, grid: [3, 1] });
    for (const u of [3.0, 6.6]) win(ew, u, 1.0, 1.6, 1.2, opV);
    holed('stucco', 'x', XF, ZS, ZE, 0, HK, (u, y) => V(XF, y, u));
    holed('stucco', 'x', XB, ZB, ZE, 0, HK, (u, y) => V(XB, y, u));
    holed('stucco', 'z', ZE, XF, XB, 0, HK, (u, y) => V(u, y, ZE));
    face('stucco', [V(XF, HK, ZE), V(XB, HK, ZE), V(xr, yr, ZE)]);                                   // hastial blanco de la punta
    face('stucco', [V(XK, 0, ZB), V(XB, 0, ZB), V(XB, HK, ZB), V(XK, yt(XK), ZB)]);                  // tramo del depósito detrás de K2C
    // muro blanco donde el techo de K3 se apoya contra el ala K2 (asoma sobre su techo, como el hastial alto de #544)
    face('stucco', [V(XF, 2.9, zd(XF)), V(xr, 2.9, zd(xr)), V(xr, yr, zd(xr)), V(XF, yf(XF), zd(XF))]);
    face('stucco', [V(xr, 2.9, zd(xr)), V(XK - 0.35, 2.9, ZB - 0.35), V(XK - 0.35, yt(XK - 0.35), ZB - 0.35), V(xr, yr, zd(xr))]);
    // patio: piso y paredes hasta el techo (se ve desde arriba por el hueco)
    box('baldosa', XF, XP, 0, 0.05, ZP0, ZP1);
    for (const z of [ZP0, ZP1]) face('stucco', [V(XF, 0, z), V(XP, 0, z), V(XP, yf(XP), z), V(XF, yf(XF), z)]);
    face('stucco', [V(XP, 0, ZP0), V(XP, 0, ZP1), V(XP, yf(XP), ZP1), V(XP, yf(XP), ZP0)]);
    // techo: faldón largo hasta el alero de la galería (con el hueco del patio) y faldón corto atrás; punta a dos aguas
    const Z9 = ZE + 0.4, R = (x, z) => V(x, yf(x), z);
    face('roof', [R(XGe, zd(XGe)), R(XGe, ZP0), R(xr, ZP0), R(xr, zd(xr))]);
    face('roof', [R(XGe, ZP0), R(XGe, ZP1), R(XF, ZP1), R(XF, ZP0)]);
    face('roof', [R(XP, ZP0), R(XP, ZP1), R(xr, ZP1), R(xr, ZP0)]);
    face('roof', [R(XGe, ZP1), R(XGe, Z9), R(xr, Z9), R(xr, ZP1)]);
    const T = (x, z) => V(x, yt(x), z), Pa = T(XBe, Z9), Pb = T(XBe, ZB - 0.35), Pc = T(XK - 0.35, ZB - 0.35), Pd = T(xr, zd(xr)), Pe = T(xr, Z9);
    face('roof', [Pa, Pb, Pc]); face('roof', [Pa, Pc, Pd]); face('roof', [Pa, Pd, Pe]);
    cumbrera(V(xr, yr, zd(xr)), V(xr, yr, Z9));
    tubo(V(XGe, YE - 0.08, zd(XGe)), V(XGe, YE - 0.08, Z9), 0.07, M.dark);
    tubo(V(XBe, yb - 0.08, ZB - 0.35), V(XBe, yb - 0.08, Z9), 0.07, M.dark);
    // galería: piso de baldosas, cielorraso de tablas, postes de madera según la cota "propuesta alero" del plano
    box('baldosa', XG, XF, 0, 0.1, ZS + 0.6, ZE);
    box('baldosa', XF - 0.03, XF, 0, 0.14, ZS, ZE);
    face('cielo', [V(XGe + 0.3, YE + PEND * 0.3 - 0.06, ZS + 2.4), V(XGe + 0.3, YE + PEND * 0.3 - 0.06, ZE + 0.1), V(XF, yf(XF) - 0.06, ZE + 0.1), V(XF, yf(XF) - 0.06, ZS + 0.6)]);
    for (const d of [0, 4.06, 9.3, 13.87, 17.9, 22.55, 27.05]) { const z = ZS + 1.13 + d; box('frame', XG + 0.09, XG + 0.25, 0.1, yf(XG + 0.17) - 0.05, z - 0.08, z + 0.08); }
    box('frame', XG + 0.07, XG + 0.27, yf(XG + 0.17) - 0.22, yf(XG + 0.17) - 0.04, ZS + 1.0, ZE);
    for (const z of [ZS + 12.6, ZS + 20.2]) { box('wood', XF - 0.55, XF - 0.15, 0.45, 0.5, z - 0.8, z + 0.8); box('wood', XF - 0.17, XF - 0.12, 0.5, 0.95, z - 0.8, z + 0.8); }   // bancos (#544)
  }
  const cuerpoPrincipal = K.armar(scene);

  /* ---------- ala K2 girada 45° (punta noroeste): aulas K2S y K2G al frente, K2C (sala de música) con entrepiso atrás ---------- */
  // Plano kinder.jpg: 18,7 m a lo largo de la galería × 11,5 m de fondo, galería de 2,6 m hacia la cancha, y detrás de
  // K2C un cuerpo más bajo con la esquina cortada por la medianera. Sobre K2C, el entrepiso (plano "entrepiso s/ sala de
  // música"): cuerpo blanco de dos aguas que asoma sobre el techo (#544: el hastial alto con la escalera metálica).
  // Ejes propios: x' = fondo (galería en x' < 0), z' = a lo largo; origen en la esquina sur; girado T2 sobre el satélite.
  let k2;
  {
    const G2 = -2.6, H = 3.2;
    const fg = wall(0, 0, 0, L2, -1, 0), fs = wall(P2, 0, 0, 0, 0, -1), fb = wall(P2, L2, P2, 0, 1, 0);
    ventana(fg, 2.2); pDoble(fg, 4.6); ventana(fg, 7.0);                          // K2S
    pDoble(fg, 9.8); ventana(fg, 12.0); pDoble(fg, 14.4); ventana(fg, 16.8);       // K2G
    for (const u of [3.0, 7.5]) ventana(fs, u);                                     // punta suroeste (sin foto)
    for (const u of [8.0, 12.0, 16.0]) win(fb, u, 1.1, 1.6, 1.1, opV);             // fondo (sin foto)
    cuerpo('stucco', 0, P2, 0, H, 0, L2);
    box('baldosa', G2, 0, 0, 0.1, 0, L2); box('baldosa', -0.03, 0, 0, 0.14, 0, L2);
    for (let z = 0.2; z <= L2; z += 3.1) box('frame', G2 + 0.15, G2 + 0.31, 0.1, H - 0.05, z - 0.08, z + 0.08);
    box('frame', G2 + 0.13, G2 + 0.33, H - 0.2, H - 0.02, 0, L2);
    hip(G2, P2, 0, L2, H, 3.0, 0.5);
    // cuerpo bajo detrás de K2C, con la esquina cortada (paralela a la medianera)
    const yq = x => 3.15 - 0.127 * (x - P2), bq = wall(14.3, 15.9, 14.3, 12.9, 1, 0);
    win(bq, 1.5, 1.1, 1.2, 1.1, opV);
    holed('stucco', 'x', 14.3, 12.9, 15.9, 0, yq(14.3), (u, y) => V(14.3, y, u));
    face('stucco', [V(14.3, 0, 15.9), V(P2, 0, L2), V(P2, yq(P2), L2), V(14.3, yq(14.3), 15.9)]);
    face('stucco', [V(P2, 0, 12.9), V(14.3, 0, 12.9), V(14.3, yq(14.3), 12.9), V(P2, yq(P2), 12.9)]);
    face('roof', [V(P2, yq(P2), 12.55), V(14.65, yq(14.65), 12.55), V(14.65, yq(14.65), 16.05), V(P2, yq(P2), 19.2)]);
    // entrepiso sobre la sala de música
    const e0 = 7.0, e1 = P2, f0 = 11.0, f1 = 18.2, ye = 5.9;
    win(wall(e0, f1, e0, f0, -1, 0), 3.6, 5.35, 1.1, 1.0, opV);
    for (const w of [wall(e0, f0, e1, f0, 0, -1), wall(e1, f1, e0, f1, 0, 1)]) win(w, 2.5, 4.6, 1.0, 1.0, opV);
    cuerpo('stucco', e0, e1, 3.0, ye, f0, f1);
    gable(e0, e1, f0, f1, ye, 1.8, { eje: 'x', ov: 0.35, ovGable: 0.3, coping: 'white' });
    k2 = K.armar(scene);
    k2.rotation.y = T2; k2.position.set(S2[0], 0, S2[1]);
  }

  /* ---------- entorno: cancha del kinder adelante, árboles, juegos; calle atrás ---------- */
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.concrete, 10, 3.2, -6, 4.2, 0.02, 'losa');            // losa de hormigón frente al tramo del medio (#35, #40)
  K.camino(scene, -70, -16.5, 70, -16.5, 7, K.TX.asphalt, 'asfalto');       // Pringles Street, del otro lado del cerco
  box('dark', -60, 60, 0, 1.8, -12.1, -12.0);                                 // cerco del fondo (límite del campus)
  const ed = new THREE.Group(); for (const o of [cuerpoPrincipal, k2]) { scene.remove(o); ed.add(o); } scene.add(ed);
  // tres árboles grandes delante de la tira (#35, #40) y uno en la junta con el bloque alto (#33); dos atrás (#34)
  for (const [x, z, h, r] of [[-13.5, 6.5, 12, 6], [-4.5, 6.8, 13, 6.5], [4, 6.2, 12, 6], [-24, 9.5, 11, 5.5], [14, 9, 12, 6], [18, 13, 11, 5]]) K.arbol(scene, x, z, h, r);
  for (const [x, z, h, r] of [[-52, -4, 13, 7], [-36, -16, 14, 8], [10, -16, 15, 8]]) K.arbol(scene, x, z, h, r);
  K.arbusto(scene, -45.5, 6.2, 1.2); K.arbusto(scene, -23.5, 2.2, 0.9); K.arbusto(scene, 11, 2.3, 0.8);
  // juegos de plástico: casita con techo verde y tobogán amarillo delante del bloque alto (#33, #34);
  // torre roja con dos toboganes delante del tramo del medio (#36); tubo amarillo y rojo más al noroeste (#37, #629)
  const J = (m, x0, x1, y0, y1, z0, z1) => box(m, x0, x1, y0, y1, z0, z1);
  J('juegoR', -43.2, -42.0, 0, 1.3, 8.2, 9.2); J('juegoV', -43.4, -41.8, 1.3, 1.6, 8.0, 9.4);
  J('juegoA', -45.6, -44.0, 0, 0.6, 8.3, 9.0);
  J('juegoR', 0.4, 1.4, 0, 2.2, 13, 14); J('juegoV', 0.4, 1.4, 2.2, 2.5, 13, 14);
  J('juegoA', 1.4, 3.6, 0, 0.12, 13.2, 13.8); J('juegoR', -1.8, 0.4, 0, 0.12, 13.2, 13.8);
  J('juegoA', 9, 12, 1.0, 1.8, 12.6, 13.4); J('juegoR', 8.2, 9.2, 0, 2.0, 12.4, 13.6); J('juegoA', 11.8, 12.8, 0, 2.0, 12.4, 13.6);
  J('juegoV', 12.6, 13.6, 0, 0.1, 12.7, 13.3);
  K.armar(scene);

  return {
    titulo: 'Kinder', edificio: ed,
    sub: 'Armado por código desde el contorno del mapa, el plano y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (la tira)', p: [-4, 1.7, 40], t: [-4, 2.6, 0], fov: 50 },
      alto: { nombre: 'Bloque alto', p: [-32, 1.7, 34], t: [-35, 3.2, 0], fov: 45 },
      juegos: { nombre: 'Los juegos', p: [-22, 1.6, 38], t: [12, 2.5, 4], fov: 55, foto: 'kinder-1' },
      galeria: { nombre: 'La galería', p: [-24, 1.5, 0.2], t: [10, 1.6, -0.2], fov: 60 },
      girado: { nombre: 'Ala K2 girada (noroeste)', p: [30, 1.7, 23], t: [33, 3.5, 2], fov: 55 },
      k3: { nombre: 'Ala K3 (desde el patio)', p: [14, 1.7, 33], t: [42, 3.2, 24], fov: 55 },
      atras: { nombre: 'Atrás (Pringles)', p: [-5, 1.7, -30], t: [-5, 2.5, 0], fov: 55 },
      izq: { nombre: 'Costado sureste', p: [-75, 1.7, -2], t: [-40, 3, -1], fov: 45 },
      der: { nombre: 'Costado noroeste', p: [82, 1.7, 14], t: [46, 3, 14], fov: 50 },
      dron: { nombre: 'Dron', p: [-28, 78, 100], t: [2, 0, 10], fov: 50 },
      techo: { nombre: 'Techo', p: [2, 120, 15], t: [2, 0, 14], fov: 60 },
    },
  };
}
