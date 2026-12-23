// Maths Block (Math Department + Senior Management Offices): bloque largo de dos plantas, revoque crema rústico con
// pilastras, zócalo y fajas de ladrillo, techo de tejas a dos aguas con dos hastiales al frente largo y, en la punta
// noreste, una torre con parapeto almenado de ladrillo, techo de tejas a cuatro aguas asomando y el pórtico de entrada.
// Fuentes (revisadas todas; ficha en scratchpad/fichas/maths.md):
//  - Contorno del mapa (campus.geojson, sid 'maths', 2 polígonos que juntos forman la huella): cuerpo de 7,9 × 19,7 m,
//    torre de 6,7 × 2,9 m (0,5 m más angosta de cada lado), pórtico saliendo de la torre, y al suroeste un ala más
//    angosta (4,5 × 11,7 m) corrida hacia el sureste (corregido el 23/12 con el plano "Matematicas": ver las medidas).
//  - Implantación general 2025: "Math Department" + "Senior Management Offices" en un solo edificio; un único pórtico,
//    en la punta noreste. Del plano solo se usan contorno y medidas.
//  - Fotos: maths-b32 / Buildings-32 (frente de la torre, 2026), maths-1 = IMG_20210204_133819 y IMG_20210204_134009
//    (esquina norte: torre + frente largo noroeste, 2021), maths-d1 (foto antigua "Library: Reading-room: Art-room",
//    misma esquina desde arriba), IMG_20190827_130818309 (frente de la torre 2019; sale espejada respecto de las otras),
//    college_facilities2 (el pórtico visto desde el patio, dudosa).
//  - Lados sin foto: el frente largo sureste (se repite el del noroeste), la punta suroeste y el ala suroeste.
// Ejes: z = a lo largo del edificio, +z hacia la punta NORESTE (frente: torre y pórtico, foto maths-b32);
//       x = de lado a lado, +x hacia el NOROESTE (frente largo de maths-1, al patio de baldosas que da a Houses),
//       -x = frente largo SURESTE (hacia el Language Department), -z = punta SUROESTE (pegada a Senior Management).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, face, lp } = K;
  K.tono('stucco', { revoque: '#DFD0B2', blender: {} });
  K.M.stucco.userData = { c1: '#E2D3B6', c2: '#EEE3CC' };
  K.tono('brick', { ladrillo: ['#9C5B43', '#A96A4F', '#8B4E3A', '#B57A5E', '#7F4636', '#A0614A'], mortero: '#B8AA96', blender: { c1: '#94553F', c2: '#A8684D', v0: '#7A4232', v1: '#B67A5D', mortero: '#B3A590' } });
  K.tono('roof', { tejas: ['#9A563D', '#A9634A', '#8A4A34', '#B06B4E', '#7A4231', '#94573F', '#A15C42'], fondo: '#3b2219', blender: { c1: '#94523A', c2: '#A9654A', v0: '#7A4231', v1: '#B5714F', liquen: '#7d7a66' } });
  K.M.verde = new THREE.MeshStandardMaterial({ color: 0x2F4A3B, roughness: .55, name: 'verde', side: THREE.DoubleSide });       // marcos y caños verdes
  K.M.alfeizar = new THREE.MeshStandardMaterial({ color: 0xA9473A, roughness: .7, name: 'alfeizar', side: THREE.DoubleSide });  // alféizares rojos
  K.M.madera = new THREE.MeshStandardMaterial({ color: 0x2B2622, roughness: .6, name: 'madera', side: THREE.DoubleSide });      // madera del pórtico (negra en 2026)

  // ---- medidas (contorno del mapa) ----
  const MX0 = -3.4, MX1 = 4.5, MZ0 = -14.6, MZ1 = 13.7;           // cuerpo de dos plantas
  const TX0 = -2.9, TX1 = 3.8, TZ0 = MZ1, TZ1 = 16.6;            // torre
  // plano "Matematicas" de Matías (plantas, techos y cortes) y satélite: el cuerpo alto sigue derecho hasta las oficinas de Senior
  // Management (3d/anexos.js) con todo su ancho y termina a cuatro aguas; la cola angosta que había acá no existe.
  const EAVE = 7.0, RISE = 3.6, RIDGE = EAVE + RISE, xc = (MX0 + MX1) / 2;
  const TP = 7.3, TPAR = 8.0 ;                      // torre: arranque y tope del parapeto
  const SC = 3.75;                                               // faja de ladrillo entre plantas
  // pilastras del frente largo: la grande en la esquina de la torre y cuatro intermedias; cinco paños de ~3 m
  const PIL = [[12.8, MZ1], [9.4, 10.1], [5.65, 6.35], [1.9, 2.6], [-1.85, -1.15], [-6.0, -5.3], [-10.3, -9.6], [MZ0, MZ0 + 0.7]];
  const BAY = []; for (let i = 0; i < 7; i++) BAY.push([PIL[i + 1][1], PIL[i][0]]);   // paños desde la torre hacia el suroeste
  const GABLE_BAYS = [1, 3];                                     // el 2.º y el 4.º paño llevan hastial (maths-1, 374)

  // arco rebajado de ladrillo sobre un hueco (u = centro, top = dintel), en la pared w
  const arco = (w, u, top, ww, d = 0.05, flecha = 0.14, esp = 0.22) => {
    const a = u - ww / 2 - 0.08, b = u + ww / 2 + 0.08, h = (b - a) / 2, R = (h * h + flecha * flecha) / (2 * flecha), yc = top + flecha - R, n = 10;
    const pt = (i, r) => { const x = a + (b - a) * i / n, dx = x - u, y = yc + Math.sqrt(R * R - dx * dx), k = r / R; return [x + dx * k, y + (y - yc) * k]; };
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pt(i, 0), [x1, y1] = pt(i + 1, 0), [X0, Y0] = pt(i, esp), [X1, Y1] = pt(i + 1, esp);
      face('brick', [lp(w, x0, y0, d), lp(w, x1, y1, d), lp(w, X1, Y1, d), lp(w, X0, Y0, d)]);
      face('brick', [lp(w, X0, Y0, 0), lp(w, X0, Y0, d), lp(w, X1, Y1, d), lp(w, X1, Y1, 0)]);
    }
  };
  // ventana de hojas con marco verde, alféizar rojo y arco de ladrillo (todas las del cuerpo y la torre)
  const ventana = (w, u, sill, ww, h, grid = [2, 4]) => {
    win(w, u, sill, ww, h, { frame: 'verde', grid, sash: false, reveal: 'stucco', sill: false, blinds: K.rnd() < .5, glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    lbox('alfeizar', w, u - ww / 2 - 0.08, u + ww / 2 + 0.08, sill - 0.12, sill, -0.05, 0.1);
    arco(w, u, sill + h, ww);
  };

  // ---- frentes largos (noroeste con foto; sureste igual, sin foto) ----
  const wNW = wall(MX1, MZ0, MX1, MZ1, 1, 0), wSE = wall(MX0, MZ0, MX0, MZ1, -1, 0);   // u = z - MZ0
  for (const w of [wNW, wSE]) BAY.forEach(([a, b], i) => {
    const c = (a + b) / 2 - MZ0, alto = GABLE_BAYS.includes(i);
    // último paño del noroeste: lo tapa el cuerpo de la escalera de Senior Management; en el rincón que queda libre, la puerta
    // de la recepción (plano "Matematicas", planta baja) y una ventana chica arriba
    if (w === wNW && i === 6) { const u = -10.88 - MZ0; puerta(w, u, 0.95, 2.3, 0.15, { key: 'verde', reveal: 'brick', depth: 0.25 }); arco(w, u, 2.45, 0.95, 0.05, 0.1, 0.18);
      ventana(w, u, 4.95, 0.7, 1.35, [2, 3]); box('white', MX1, MX1 + 0.9, 0, 0.13, -11.45, -10.32);
      box('verde', MX1, MX1 + 0.08, 0.13, 1.15, -11.36, -10.4); box('madera', MX1 + 0.08, MX1 + 0.09, 0.28, 0.95, -11.2, -10.56); return; }   // hoja por delante del zócalo de ladrillo
    for (const s of [-0.72, 0.72]) {
      ventana(w, c + s, 1.0, 1.0, 2.25);                                          // planta baja: altas, con arco
      if (alto) ventana(w, c + s * 0.85, 5.0, 0.9, 2.2, [2, 4]);              // planta alta que sube al hastial
      else ventana(w, c + s, 4.95, 0.95, 1.35, [2, 3]);
    }
  });

  // ---- torre ----
  const tNE = wall(TX0, TZ1, TX1, TZ1, 0, 1);                    // u = x - TX0
  const tNW = wall(TX1, TZ0, TX1, TZ1, 1, 0), tSE = wall(TX0, TZ0, TX0, TZ1, -1, 0);
  // ventana ancha de paños de hierro, centrada arriba (b32 / 2019)
  win(tNE, 0.25 - TX0, 4.95, 1.45, 1.2, { frame: 'dark', grid: [4, 3], sash: false, reveal: 'stucco', sill: false, blinds: false, glass: 'glassOff' });
  lbox('brick', tNE, 0.25 - TX0 - 0.82, 0.25 - TX0 + 0.82, 4.8, 4.95, -0.05, 0.1); arco(tNE, 0.25 - TX0, 6.15, 1.45, 0.05, 0.12);
  // pórtico (b32: a la izquierda del frente, con el contrafuerte octogonal a su derecha, hacia la esquina norte)
  const PX = -0.55, PW = 3.2, PD = 2.6, PH = 2.55, PF = 0.3;    // centro, ancho, fondo, altura de la viga, piso
  puerta(tNE, PX - TX0, 1.5, 2.45, PF, { key: 'frame', reveal: 'brick', depth: 0.35 });
  arco(tNE, PX - TX0, PF + 2.45, 1.5, 0.12, 0.2, 0.25);
  // costados de la torre: una ventana por planta, centradas (maths-1, maths-d1)
  for (const w of [tNW, tSE]) { ventana(w, (TZ1 - TZ0) / 2, 1.35, 0.85, 1.45, [2, 3]); ventana(w, (TZ1 - TZ0) / 2, 4.95, 0.85, 1.25, [2, 3]); }

  // punta suroeste del cuerpo alto (la parte que el ala no tapa)
  const pSW = wall(MX1, MZ0, MX0, MZ0, 0, -1);                  // u = MX1 - x
  for (const u of [6.2]) { ventana(pSW, u, 1.0, 0.95, 2.25); ventana(pSW, u, 4.95, 0.95, 1.35, [2, 3]); }   // el resto lo tapan las oficinas

  // ---- paredes (después de las aberturas) ----
  cuerpo('stucco', MX0, MX1, 0, EAVE, MZ0, MZ1);
  cuerpo('stucco', TX0, TX1, 0, TP, TZ0, TZ1, { sinFondo: true });
  // zócalo y faja de ladrillo
  K.band('brick', MX0, MX1, MZ0, MZ1, 0, 0.9, 0.05); K.band('brick', MX0, MX1, MZ0, MZ1, SC, SC + 0.2, 0.07);
  K.band('brick', TX0, TX1, TZ0, TZ1, 0, 0.65, 0.05);
  K.band('brick', TX0, TX1, TZ0, TZ1, 4.05, 4.3, 0.07); K.band('brick', TX0, TX1, TZ0, TZ1, 4.3, 4.38, 0.11);   // faja con moldura (b32)
  // pilastras de ladrillo hasta el alero, en los dos frentes largos; esquinas del ala
  for (const w of [wNW, wSE]) for (const [a, b] of PIL) lbox('brick', w, a - MZ0, b - MZ0, 0, EAVE, 0, a === 12.8 ? 0.3 : 0.16);
  lbox('brick', pSW, -0.01, 0.6, 0, EAVE, 0, 0.16);
  lbox('brick', tNE, TX1 - TX0 - 0.55, TX1 - TX0 + 0.01, 0, TP, 0, 0.14); lbox('brick', tNW, TZ1 - TZ0 - 0.4, TZ1 - TZ0 + 0.15, 0, TP, 0, 0.14);   // esquinero norte de la torre (b32, maths-1)

  // ---- parapeto almenado de la torre: ménsulas, paño de ladrillo y merlones (b32, maths-1) ----
  { const e = 0.06;
    for (const [x0, x1, z0, z1] of [[TX0 - e, TX1 + e, TZ1 - 0.25, TZ1 + e], [TX0 - e, TX0 + 0.25, TZ0, TZ1 + e], [TX1 - 0.25, TX1 + e, TZ0, TZ1 + e]]) box('brick', x0, x1, TP, TPAR, z0, z1);
    // hilera de ménsulas abajo del parapeto
    for (let x = TX0 + 0.15; x < TX1 - 0.1; x += 0.42) box('brick', x, x + 0.22, TP - 0.2, TP, TZ1, TZ1 + 0.16);
    for (const X of [TX0, TX1]) for (let z = TZ0 + 0.15; z < TZ1 - 0.1; z += 0.42) box('brick', X === TX0 ? X - 0.16 : X, X === TX0 ? X : X + 0.16, TP - 0.2, TP, z, z + 0.22);
    box('brick', TX0 - 0.12, TX1 + 0.12, TP + 0.35, TP + 0.45, TZ1 - 0.02, TZ1 + 0.12);                       // cordón
    // merlones bajos y anchos con muescas angostas
    const mer = (a, b, f) => { for (let s = a; s < b - 0.2; s += 1.25) f(s, Math.min(s + 0.95, b)); };
    mer(TX0 - e, TX1 + e, (s, t) => box('brick', s, t, TPAR, TPAR + 0.32, TZ1 - 0.25, TZ1 + e));
    for (const X of [TX0, TX1]) mer(TZ0, TZ1 + e, (s, t) => box('brick', X === TX0 ? X - e : X - 0.25, X === TX0 ? X + 0.25 : X + e, TPAR, TPAR + 0.32, s, t));
    box('stone', TX0 - e, TX1 + e, TPAR - 0.02, TPAR, TZ1 - 0.27, TZ1 + e + 0.02);
  }

  // ---- techo grande: dos aguas con la punta noreste a cuatro aguas detrás del parapeto de la torre ----
  { const ov = 0.45, ovg = 0.45, k = RISE / ((MX1 - MX0) / 2);
    const ySE = x => EAVE + k * (x - MX0), yNW = x => EAVE + k * (MX1 - x);
    const xa = TX0 + 0.25, xb = TX1 - 0.25, zt = TZ1 - 0.25, yA = ySE(xa), yB = yNW(xb);
    const zr = zt - (RIDGE - (yA + yB) / 2) / k;                 // donde termina la cumbrera y arranca el faldón de la torre
    const z0 = MZ0 - ov, zb = MZ0 + (MX1 - MX0) / 2 * 1.2, X0 = MX0 - ov, X1 = MX1 + ov, yo = EAVE - k * ov;
    const A = V(xc, RIDGE, zr), B = V(xc, RIDGE, zb);
    // faldón sureste
    face('roof', [A, B, V(X0, yo, z0)]); face('roof', [A, V(X0, yo, z0), V(X0, yo, MZ1)]);
    face('roof', [A, V(X0, yo, MZ1), V(xa, yA, MZ1)]); face('roof', [A, V(xa, yA, MZ1), V(xa, yA, zt)]);
    // faldón noroeste
    face('roof', [A, V(X1, yo, z0), B]); face('roof', [A, V(X1, yo, MZ1), V(X1, yo, z0)]);
    face('roof', [A, V(xb, yB, MZ1), V(X1, yo, MZ1)]); face('roof', [A, V(xb, yB, zt), V(xb, yB, MZ1)]);
    // faldón de la torre (el triángulo que asoma sobre el parapeto en b32)
    face('roof', [A, V(xa, yA, zt), V(xb, yB, zt)]);
    face('roof', [B, V(X1, yo, z0), V(X0, yo, z0)]); K.cumbrera(B, V(X0, yo, z0)); K.cumbrera(B, V(X1, yo, z0));   // punta suroeste a cuatro aguas
    K.cumbrera(B, A); K.cumbrera(A, V(xa, yA, zt)); K.cumbrera(A, V(xb, yB, zt));
    for (const X of [X0, X1]) tubo(V(X, yo - 0.08, z0), V(X, yo - 0.08, MZ1), 0.09, M.verde);
    face('white', [V(X0, yo - 0.04, z0), V(MX0, yo - 0.04, z0), V(MX0, yo - 0.04, MZ1), V(X0, yo - 0.04, MZ1)]);
    face('white', [V(MX1, yo - 0.04, z0), V(X1, yo - 0.04, z0), V(X1, yo - 0.04, MZ1), V(MX1, yo - 0.04, MZ1)]);
  }
  // ---- hastiales del frente largo: tejas, tablas blancas de borde, cielorraso blanco y una viga oscura (maths-1) ----
  const hastialFrente = (lado, za, zb) => {
    const half = (zb - za) / 2, rise = 2.45, zc = (za + zb) / 2, xf = lado > 0 ? MX1 : MX0, xin = lado > 0 ? MX1 - 2.6 : MX0 + 2.6;
    const ovg = 0.6, ov = 0.4;
    if (lado > 0) gable(xin, xf, za, zb, EAVE, rise, { eje: 'x', wall: 'stucco', ov, ovGable: ovg, sinOeste: true, canaleta: false });
    else gable(xf, xin, za, zb, EAVE, rise, { eje: 'x', wall: 'stucco', ov, ovGable: ovg, sinEste: true, canaleta: false });
    const xe = xf + lado * ovg;
    for (const s of [-1, 1]) {
      const len = Math.hypot(half + ov, rise * (half + ov) / half), b = add(new THREE.BoxGeometry(0.06, 0.32, len), M.white, xe, EAVE + rise - rise * (half + ov) / half / 2 - 0.1, zc + s * (half + ov) / 2);
      b.rotation.x = s * Math.atan2(rise, half);
    }
    // cielorraso blanco bajo el vuelo del hastial y viga oscura con cabezas de vigas (631)
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = i / 6, t2 = (i + 1) / 6, y0 = EAVE + rise * t, y1 = EAVE + rise * t2;
      face('white', [V(xf, y0 - 0.12, zc + s * half * (1 - t)), V(xe, y0 - 0.12, zc + s * half * (1 - t)), V(xe, y1 - 0.12, zc + s * half * (1 - t2)), V(xf, y1 - 0.12, zc + s * half * (1 - t2))]); }
    box('madera', Math.min(xf, xe), Math.max(xf, xe), EAVE + rise * 0.62, EAVE + rise * 0.62 + 0.14, zc - half * 0.36, zc + half * 0.36);
    for (const s of [-1, 1]) box('madera', Math.min(xf, xf + lado * 0.5), Math.max(xf, xf + lado * 0.5), EAVE - 0.1, EAVE + 0.05, zc + s * (half - 0.2) - 0.08, zc + s * (half - 0.2) + 0.08);
  };
  for (const i of GABLE_BAYS) for (const lado of [1, -1]) hastialFrente(lado, BAY[i][0] - 0.25, BAY[i][1] + 0.25);
  // chimenea de ladrillo entre el 3.º y el 4.º paño, del lado noroeste (maths-1, 374, maths-d1)
  { const z = (PIL[3][0] + PIL[3][1]) / 2, c0 = MX1 - 1.9, c1 = MX1 - 1.05;
    box('brick', c0, c1, EAVE, 11.6, z - 0.45, z + 0.45); box('brick', c0 - 0.08, c1 + 0.08, 11.3, 11.45, z - 0.53, z + 0.53);
    box('brick', c0 - 0.1, c1 + 0.1, 11.6, 11.72, z - 0.55, z + 0.55); box('dark', c0 + 0.15, c1 - 0.15, 11.72, 11.74, z - 0.3, z + 0.3); }

  // ---- cuerpo bajo de servicio sobre el lado sureste (plano; en el satélite, techo claro) ----
  box('stucco', MX0 - 1.95, MX0, 0, 2.8, -14.4, -8.2); box('white', MX0 - 2.1, MX0, 2.8, 2.92, -14.55, -8.05); box('brick', MX0 - 2.0, MX0, 0, 0.8, -14.45, -8.15);
  for (const z of [-13.2, -11.3, -9.4]) { box('verde', MX0 - 1.98, MX0 - 1.94, 1.5, 2.3, z - 0.4, z + 0.4); box('glassOff', MX0 - 1.99, MX0 - 1.94, 1.57, 2.23, z - 0.33, z + 0.33); }

  // ---- pórtico: pilares de ladrillo con capiteles de piedra, techo de tejas a dos aguas, cercha de madera oscura ----
  { const x0 = PX - PW / 2, x1 = PX + PW / 2, z0 = TZ1, z1 = TZ1 + PD, ro = 1.55;
    box('stone', x0 - 0.2, x1 + 0.2, 0, 0.15, z0, z1 + 0.3); box('stone', x0 + 0.1, x1 - 0.1, 0.15, PF, z0, z1 - 0.1);
    for (const x of [x0 + 0.28, x1 - 0.28]) {
      box('brick', x - 0.28, x + 0.28, 0, PH, z1 - 0.56, z1);                                   // pilares del frente
      for (const y of [1.15, PH - 0.12]) box('stone', x - 0.33, x + 0.33, y, y + 0.12, z1 - 0.61, z1 + 0.05);
      box('brick', x - 0.25, x + 0.25, 0, PH, z0, z0 + 0.4);                                     // pilares contra la pared
      tubo(V(x + (x < PX ? -0.33 : 0.33), 0.05, z1 - 0.1), V(x + (x < PX ? -0.33 : 0.33), PH, z1 - 0.1), 0.04, M.verde);   // caño verde (2021)
    }
    for (const [a, b] of [[x0, x0 + 0.06], [x1 - 0.06, x1]]) box('madera', a, b, PH, PH + 0.22, z0, z1);   // vigas de los costados
    box('madera', x0, x1, PH, PH + 0.22, z1 - 0.14, z1);                                                    // viga del frente
    gable(x0 - 0.05, x1 + 0.05, z0, z1, PH + 0.22, ro, { eje: 'z', key: 'roof', ov: 0.3, ovGable: 0.3, sinFrente: true, sinFondo: true, canaleta: false });
    // cercha del frente: pendolón, dos tornapuntas y tablas de borde
    const yb = PH + 0.22, xm = PX, zf = z1 + 0.25;
    box('madera', xm - 0.07, xm + 0.07, yb, yb + ro - 0.1, zf - 0.08, zf);
    for (const s of [-1, 1]) {
      const st = add(new THREE.BoxGeometry(0.1, Math.hypot(PW * 0.3, ro * 0.6), 0.08), M.madera, xm + s * PW * 0.15, yb + ro * 0.3, zf - 0.04); st.rotation.z = s * Math.atan2(PW * 0.3, ro * 0.6);
      const half = PW / 2 + 0.35, len = Math.hypot(half, ro * half / (PW / 2 + 0.05)), bb = add(new THREE.BoxGeometry(len, 0.24, 0.07), M.madera, xm + s * half / 2, yb + ro - ro * half / (PW / 2 + 0.05) / 2 + 0.05, zf + 0.02);
      bb.rotation.z = -s * Math.atan2(ro, PW / 2 + 0.05);
      // jabalcones curvos entre pilar y viga (tramos)
      for (let i = 0; i < 4; i++) { const x = (s < 0 ? x0 + 0.56 : x1 - 0.56) + s * -i * 0.16, y = PH - 0.55 + Math.sqrt(i + 1) * 0.24; box('madera', x - 0.08, x + 0.08, y, PH, z1 - 0.12, z1); }
    }
    box('madera', x0, x1, yb, yb + 0.12, zf - 0.08, zf);
    face('white', [V(x0, PH - 0.01, z0), V(x1, PH - 0.01, z0), V(x1, PH - 0.01, z1), V(x0, PH - 0.01, z1)]);
    add(new THREE.BoxGeometry(0.3, 0.22, 0.12), M.white, xm, yb + 0.55, zf + 0.02);                         // reflector bajo el hastial
  }
  // contrafuerte octogonal de ladrillo a la derecha del pórtico, hasta la faja (b32, maths-1, maths-d1)
  const prisma = (key, cx, cz, r, y0, y1) => { const p = i => { const a = Math.PI / 8 + i * Math.PI / 4; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; };
    for (let i = 0; i < 8; i++) { const [ax, az] = p(i), [bx, bz] = p(i + 1); face(key, [V(ax, y0, az), V(bx, y0, bz), V(bx, y1, bz), V(ax, y1, az)]); }
    for (let i = 1; i < 7; i++) { const [ax, az] = p(0), [bx, bz] = p(i), [cx2, cz2] = p(i + 1); face(key, [V(ax, y1, az), V(cx2, y1, cz2), V(bx, y1, bz)]); } };
  prisma('brick', 1.75, TZ1 + 0.05, 0.52, 0, 4.05); prisma('brick', 1.75, TZ1 + 0.05, 0.6, 4.05, 4.3); prisma('brick', 1.75, TZ1 + 0.05, 0.45, 4.3, 4.55);
  // caños de lluvia verdes en el frente noroeste (maths-1) y en la torre (2019)
  for (const z of [PIL[1][0] - 0.12, PIL[3][0] - 0.12]) tubo(V(MX1 + 0.1, 0.1, z), V(MX1 + 0.1, EAVE - 0.1, z), 0.06, M.verde);
  for (const z of [PIL[1][0] - 0.12, PIL[3][0] - 0.12]) tubo(V(MX0 - 0.1, 0.1, z), V(MX0 - 0.1, EAVE - 0.1, z), 0.06, M.verde);
  tubo(V(TX0 + 0.12, 0.1, TZ1 + 0.1), V(TX0 + 0.12, TP, TZ1 + 0.1), 0.05, M.verde);
  // mástiles sobre el parapeto (b32, maths-1) y reflector
  for (const x of [TX0 + 0.35, TX1 - 0.35]) tubo(V(x, TP, TZ1 + 0.18), V(x, 14.5, TZ1 + 0.18), 0.035, M.lead);
  add(new THREE.BoxGeometry(0.28, 0.32, 0.2), M.dark, 1.2, TPAR + 0.5, TZ1 - 0.1);

  const edificio = K.armar(scene);

  // ---- entorno: patio de baldosas alrededor (fotos), pasto al noreste (b32) ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 16, 40, MX1 + 8, 0, 0.02, 'baldosas');                 // patio noroeste (maths-1, 374)
  K.plano(scene, K.TX.pave, 11, 40, MX0 - 5.5, -2, 0.02, 'baldosas');              // paso hacia el Language Department
  K.plano(scene, K.TX.pave, 28, 6, 1, TZ1 + 3, 0.021, 'baldosas');                  // explanada frente al pórtico
  K.plano(scene, K.TX.pave, 18, 14, -2, -24, 0.021, 'baldosas');
  for (const [x, z, r] of [[-6.2, 15.6, 1.1], [-7.0, 14.2, 0.9], [4.6, 17.4, 0.5]]) K.arbusto(scene, x, z, r);
  K.cedro(scene, -4.6, 18.2, 2.2, 0.8);                                            // conífera chica al costado del pórtico (b32)
  K.palmera(scene, -12, 26, 4.5); K.arbol(scene, 17, 24, 12, 6); K.arbol(scene, -16, 31, 11, 6);   // b32: palma y árboles en el pasto

  return {
    titulo: 'Maths Block', edificio,
    sub: 'Armado por código desde el contorno del mapa, la implantación general y las fotos (antigua, 2019, 2021 y 2026). Prueba aparte: la app no cambia.',
    cams: {
      // b32: desde el pasto, de frente a la torre
      frente: { nombre: 'Frente (torre)', p: [-3.5, 1.6, 37], t: [0.2, 5.2, 14], fov: 46, foto: 'maths-b32' },
      // maths-1 / 373 / 374: esquina norte, el pórtico a la izquierda y el frente largo noroeste a la derecha
      esquina: { nombre: 'Esquina norte', p: [10, 1.5, 21.5], t: [1.5, 4.6, 9], fov: 72, foto: 'maths-1' },
      // foto antigua: la misma esquina desde arriba (primer piso de enfrente)
      antigua: { nombre: 'Esquina (antigua)', p: [13, 7.5, 25], t: [1.5, 4.5, 10], fov: 55, foto: 'maths-d1' },
      noroeste: { nombre: 'Frente noroeste', p: [24, 2, 4], t: [3, 5, 3], fov: 55 },
      sureste: { nombre: 'Frente sureste', p: [-24, 2, 5], t: [-3, 5, 3], fov: 55 },
      atras: { nombre: 'Atrás (suroeste)', p: [-8, 4, -40], t: [-1, 4.5, -8], fov: 50 },
      dron: { nombre: 'Dron', p: [-26, 28, 34], t: [0, 4, 2], fov: 45 },
      techo: { nombre: 'Techo', p: [0, 50, 1], t: [0, 0, 0], fov: 50 },
    },
  };
}
