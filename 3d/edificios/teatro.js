// Teatro (Centenary Hall, 1998): edificio moderno del centenario del colegio.
// Fuentes: plano dwg/centenary (planta baja, planta alta, vista frontal, vista lateral este y cortes; de ahí solo contorno, medidas y alturas),
// contorno del mapa (sid teatro, ~34 × 28 m, 11,4 m) y las fotos #14 (DSC_8160), #653 teatro-b23 (= #74), #654 teatro-b25 (= #76),
// #73 (Buildings-22, el costado oeste detrás del Pavilion), #52 y #53 (arcos del frente detrás del Learning Support Centre).
// Medidas: x = x del plano - 270 (a lo largo del frente, hacia el este); z = 117,8 - y del plano (z = 0 es el frente del cuerpo principal).
// Volúmenes (plano): torre del escenario al OESTE (7,6 m de ancho, 19,6 m de fondo, retirada 3,8 m del frente; el plano dice 17,5 m de alto pero las fotos #14 y b25 dan ~15,5 m: se usa 15,5;
// ladrillo con techo de chapa a cuatro aguas); cuerpo principal de 20,7 × 27,5 m: basamento de ladrillo de 5,5 m con dos arcos
// rebajados y cornisa escalonada, volumen de revoque beige rosado con seis nichos ciegos de a pares, cornisa y techo casi plano;
// al ESTE, franja del foyer de 5,8 m a todo lo largo, bajo el alero curvo de chapa (cae de 10,4 m a 8 m hacia el este), con
// cielorraso y vigas de madera. Adelante, podio de sillares de piedra con la escalera de dos tramos y descanso hasta la terraza;
// en la terraza, baranda metálica entre dos pilares de piedra; abajo, la entrada en arco rebajado con capota blanca y placa del centenario.
// Costado este (vista lateral del plano, sin foto): podio de piedra adelante y, atrás, pared con cuatro ventanales y una banda alta de ventanitas.
// Ejes: x a lo largo del frente, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, add, tubo, hueco, tunel, face, hip } = K;
  K.tono('stucco', { revoque: '#D3BFA7', blender: { c1: '#C6B097', c2: '#D9C7B0' } });
  K.tono('brick', { ladrillo: ['#A15A43', '#93503B', '#AE664D', '#884734', '#B57056', '#9A553F'], mortero: '#BFB09A', blender: { c1: '#97523C', c2: '#AA6049', v0: '#7C4231', v1: '#B87257', mortero: '#B8AA94' } });
  // sillares de piedra pardo grisácea con tonos rojizos (no ladrillo): hiladas de alto variable y piezas de largo variable
  const texLaja = () => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#5A4F48'; g.fillRect(0, 0, 512, 512);
    const cols = ['#7A675D', '#84695C', '#6F5E56', '#8C7062', '#7C6A62', '#8E705F', '#736058', '#866F63', '#7E5F52'];
    let y = 0;
    while (y < 512) {
      const h = y > 430 ? 512 - y : K.R(38, 82); let x = -K.R(0, 80);
      while (x < 512) { const w = K.R(70, 180), col = K.pick(cols);
        for (const s of [-512, 0, 512]) { g.fillStyle = col; g.fillRect(x + s + 3, y + 3, w - 6, h - 6); }
        x += w; }
      y += h;
    }
    for (let i = 0; i < 9000; i++) { const v = K.R(-0.12, 0.12); g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(K.R(0, 512), K.R(0, 512), 2, 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.m = 2.6; return t;
  };
  K.M.laja = new THREE.MeshStandardMaterial({ map: texLaja(), roughness: .95, name: 'laja', side: THREE.DoubleSide });
  // chapa azul gris del alero curvo y del techo de la torre (en Blender queda como metal oscuro)
  K.M.chapa = new THREE.MeshStandardMaterial({ color: 0x4A5B6E, roughness: .4, metalness: .6, name: 'dark', side: THREE.DoubleSide });
  K.M.chapaTorre = new THREE.MeshStandardMaterial({ color: 0x7D838A, roughness: .45, metalness: .55, name: 'lead', side: THREE.DoubleSide });
  // vidrio claro del foyer, que deja ver adentro (en Blender, vidrio real)
  K.M.vidrio = new THREE.MeshStandardMaterial({ color: 0x8FA7B8, roughness: .05, metalness: .5, transparent: true, opacity: .45, name: 'glassOff', side: THREE.DoubleSide });

  const X0 = -10.2, X1 = 10.5, Z0 = -27.5, ZF = 0;   // cuerpo principal (sala)
  const BASE = 5.5, TOP = 11.1;                        // basamento de ladrillo y volumen de revoque
  const TX0 = -17.8, TZ0 = -23.4, TZ1 = -3.8, TH = 15.5; // torre del escenario
  const XE = 16.3;                                     // pared este de la franja del foyer
  const fr = wall(X0, ZF, X1, ZF, 0, 1);

  // dos arcos rebajados en el basamento (vidriados, con cortina oscura) y rosca de ladrillo
  const arcoVidriado = (u, ancho, arranque, flecha) => {
    const half = ancho / 2, rc = (half * half + flecha * flecha) / (2 * flecha), yc = arranque + flecha - rc;
    const yA = uu => yc + Math.sqrt(Math.max(0, rc * rc - (uu - u) * (uu - u)));
    win(fr, u, 0.0, ancho, arranque, { frame: 'dark', grid: [4, 2], sash: false, reveal: 'brick', glass: 'glassOff', depth: 0.3, sill: false, blinds: false });
    const n = 32;
    for (let i = 0; i < n; i++) { const u0 = u - half + ancho * i / n, u1 = u - half + ancho * (i + 1) / n, ym = yA((u0 + u1) / 2);
      lbox('glassOff', fr, u0, u1, arranque, ym, 0.0, 0.02);
      lbox('brick', fr, u0 - 0.03, u1 + 0.03, ym, ym + 0.32, 0, 0.07); }
    for (const x of [u - half / 2, u, u + half / 2]) lbox('dark', fr, x - 0.03, x + 0.03, arranque, yA(x), 0.02, 0.05);
  };
  arcoVidriado(-6.8 - X0, 5.4, 2.5, 1.0); arcoVidriado(-0.4 - X0, 5.4, 2.5, 1.0);
  // seis nichos cuadrados ciegos, de a pares, hundidos en el revoque (plano y fotos)
  for (const x of [-8.4, -5.6, -1.6, 1.3, 5.2, 8.1]) { const u = x - X0; hueco(fr, u - 0.43, u + 0.43, 7.5, 8.4); tunel('stucco', fr, u - 0.43, u + 0.43, 7.5, 8.4, -0.18, 0, true); }
  cuerpo('brick', X0, X1, 0, BASE, Z0, ZF);
  // cornisa de ladrillo escalonada sobre el basamento, en todo el perímetro de la sala
  box('brick', X0 - 0.06, X1 + 0.06, BASE - 0.55, BASE - 0.32, Z0 - 0.06, ZF + 0.08);
  box('brick', X0 - 0.12, X1 + 0.12, BASE - 0.32, BASE, Z0 - 0.12, ZF + 0.17);
  cuerpo('stucco', X0, X1, BASE, TOP, Z0, ZF);
  // cornisa de revoque con molduras y techo de muy poca pendiente
  box('stucco', X0 - 0.12, X1 + 0.12, TOP, TOP + 0.18, Z0 - 0.12, ZF + 0.12);
  box('stucco', X0 - 0.3, X1 + 0.3, TOP + 0.18, TOP + 0.36, Z0 - 0.3, ZF + 0.3);
  hip(X0, X1, Z0, ZF, TOP + 0.36, 0.9, 0.2, { key: 'flat', canaleta: false });
  // bajada de agua en la esquina oeste del frente (fotos b25 y #14)
  tubo(V(X0 + 0.12, 0.1, ZF + 0.12), V(X0 + 0.12, TOP, ZF + 0.12), 0.06, M.dark);
  // antena en la azotea (fotos)
  tubo(V(-2, TOP + 1.0, -9), V(-2, TOP + 3.5, -9), 0.04, M.dark);

  // ---- torre del escenario, al oeste y retirada del frente: ladrillo, techo de chapa gris a cuatro aguas ----
  const tf = wall(TX0, TZ1, X0, TZ1, 0, 1);
  for (let i = 0; i < 6; i++) { const u = 1.0 + i * 1.0; win(tf, u, 1.8, 0.6, 0.6, { frame: 'dark', sash: false, reveal: 'brick', glass: 'glassOff', sill: false, blinds: false, depth: 0.12 }); }   // ventilaciones bajas (vista del plano)
  cuerpo('brick', TX0, X0, 0, TH, TZ0, TZ1, { sinEste: true });
  K.holed('brick', 'x', X0, TZ0, TZ1, TOP + 0.36, TH, (u, y) => V(X0, y, u));   // pared este de la torre, por encima de la sala
  box('brick', TX0 - 0.15, X0 + 0.15, TH - 0.35, TH, TZ0 - 0.15, TZ1 + 0.15);    // cornisa
  hip(TX0, X0, TZ0, TZ1, TH, 1.6, 0.35, { key: 'chapaTorre', canaleta: false });

  // ---- franja del foyer al este, a todo lo largo, bajo el alero curvo ----
  const FZ1 = ZF - 0.6, XR = XE + 1.0, ZA = ZF + 3.6;          // vidrio del foyer alto, apenas retirado del frente
  const TF = 4.6;                                               // piso de la terraza y del foyer alto
  const yL = 10.4, yR = 8.0;
  const techoY = x => { const s = Math.min(1, Math.max(0, (x - X1) / (XR - X1))); return yL - (yL - yR) * s * s; };   // arco: casi plano junto al revoque, cae hacia el este
  // pared este (atrás del podio): ladrillo hasta la cornisa, revoque arriba, cuatro ventanales y una banda alta de ventanitas
  const ZP = -7.5;                                              // fin del podio de piedra en el costado este
  const pe = wall(XE, ZF, XE, Z0, 1, 0);
  for (const [z0, z1] of [[-7.8, -11], [-11.3, -14.5], [-14.8, -18], [-18.3, -21.5]]) win(pe, (-(z0 + z1) / 2), 2.35, Math.abs(z1 - z0) - 0.1, 3.1, { frame: 'dark', grid: [3, 2], sash: false, reveal: 'brick', glass: 'glassOff', sill: false, blinds: false });
  win(pe, 26.0, 4.7, 1.9, 1.8, { frame: 'dark', grid: [2, 1], sash: false, reveal: 'brick', glass: 'glassOff', sill: false, blinds: false });
  for (let u = -ZP + 0.4; u < -Z0 - 0.6; u += 1.3) win(pe, u + 0.55, 7.5, 1.0, 0.7, { frame: 'dark', sash: false, glass: 'glassOff', sill: false, blinds: false, depth: 0.12 });
  cuerpo('brick', X1, XE, 0, BASE, Z0, ZP, { sinFrente: true, sinOeste: true });
  cuerpo('stucco', X1, XE, BASE, 8.4, Z0, ZP, { sinFrente: true, sinOeste: true });
  box('brick', XE - 0.1, XE + 0.12, BASE - 0.32, BASE, Z0 - 0.12, ZP);
  // foyer alto vidriado entre el podio y el alero: vidrio al frente y al este, con parantes oscuros
  box('stone', X1, XE + 1.2, TF - 0.05, TF + 0.06, ZP, ZA - 0.4);              // piso del foyer y de la terraza
  for (let x = X1; x < XE - 0.01; x += 1.45) { const b = Math.min(XE, x + 1.45), yt = techoY((x + b) / 2) - 0.5;
    box('vidrio', x, b, TF + 0.06, yt, FZ1 - 0.03, FZ1); }
  for (let x = X1; x <= XE + 0.01; x += 1.45) box('dark', x - 0.05, x + 0.05, TF + 0.06, techoY(x) - 0.45, FZ1, FZ1 + 0.1);
  box('dark', X1, XE, TF + 2.4, TF + 2.48, FZ1, FZ1 + 0.08);
  box('vidrio', XE - 0.03, XE, TF + 0.06, 8.4, ZP, FZ1);
  for (let z = ZP; z <= FZ1 + 0.01; z += 1.7) box('dark', XE, XE + 0.1, TF + 0.06, 8.4, z - 0.05, z + 0.05);
  box('stucco', XE - 0.05, XE + 0.12, 8.4, techoY(XE) + 0.05, Z0, FZ1);   // frente de la pared bajo el alero
  // alero curvo: chapa arriba, cielorraso de madera abajo, borde oscuro al frente y al fondo, vigas de madera
  { const n = 18, za = Z0 - 0.4, zb = ZA, prof = zb - za, zm = (za + zb) / 2;
    for (let i = 0; i < n; i++) {
      const xa = X1 + (XR - X1) * i / n, xb = X1 + (XR - X1) * (i + 1) / n, ya = techoY(xa), yb = techoY(xb);
      const len = Math.hypot(xb - xa, yb - ya) + 0.03, ang = Math.atan2(yb - ya, xb - xa), xm = (xa + xb) / 2, ym = (ya + yb) / 2;
      add(new THREE.BoxGeometry(len, 0.14, prof), K.M.chapa, xm, ym, zm).rotation.z = ang;
      add(new THREE.BoxGeometry(len, 0.05, prof - 0.1), M.wood, xm, ym - 0.12, zm).rotation.z = ang;
      add(new THREE.BoxGeometry(len, 0.38, 0.1), K.M.chapa, xm, ym - 0.1, zb).rotation.z = ang;            // borde del alero (frente)
      add(new THREE.BoxGeometry(len, 0.38, 0.1), K.M.chapa, xm, ym - 0.1, za).rotation.z = ang;            // borde del alero (fondo)
      add(new THREE.BoxGeometry(len, 0.3, 0.25), M.wood, xm, ym - 0.6, FZ1 + 0.15).rotation.z = ang;       // viga curva sobre el vidrio
    }
    add(new THREE.BoxGeometry(0.12, 0.38, prof), K.M.chapa, XR, techoY(XR) - 0.1, zm);                    // canto del alero sobre el costado este
    for (let x = X1 + 0.6; x < XR - 0.2; x += 0.9) { const y = techoY(x); box('wood', x - 0.07, x + 0.07, y - 0.45, y - 0.14, FZ1 - 0.2, zb - 0.15); }
    tubo(V(15.2, TF + 0.06, ZF + 1.6), V(15.2, techoY(15.2) - 0.14, ZF + 1.6), 0.11, M.dark);   // columna de la esquina del foyer
  }

  // ---- podio de piedra: escalera de dos tramos con descanso, terraza y entrada (frente) ----
  const SZ0 = ZF, SZ1 = ZF + 3.8, XT = 18.2;
  const xa = -1.2, xb = 2.9, xc = 6.0, xd = X1;                     // arranque, descanso, fin del descanso, llegada a la terraza
  const pisoEn = x => x <= xb ? 0.2 + (2.2 - 0.2) * (x - xa) / (xb - xa) : x <= xc ? 2.2 : 2.2 + (TF - 2.2) * (x - xc) / (xd - xc);
  // escalones (detrás del muro)
  for (const [a, b] of [[xa, xb], [xc, xd]]) { const h0 = pisoEn(a), h1 = pisoEn(b), n = Math.round((h1 - h0) / 0.17);
    for (let i = 0; i < n; i++) box('laja', a + (b - a) * i / n, a + (b - a) * (i + 1) / n, 0, h0 + (h1 - h0) * (i + 1) / n, SZ0, SZ1 - 0.3); }
  box('laja', xb, xc, 0, 2.2, SZ0, SZ1 - 0.3);
  // muro que acompaña la escalera: arranca con 1,2 m y sube con la pendiente hasta el podio (foto b25)
  const muro = (x0, x1, t0, t1) => { const zf = SZ1, zt = SZ1 - 0.3;
    face('laja', [V(x0, 0, zf), V(x1, 0, zf), V(x1, t1, zf), V(x0, t0, zf)]);
    face('laja', [V(x1, 0, zt), V(x0, 0, zt), V(x0, t0, zt), V(x1, t1, zt)]);
    face('laja', [V(x0, t0, zf), V(x1, t1, zf), V(x1, t1, zt), V(x0, t0, zt)]); };
  muro(xa, xb, 1.2, 3.2); muro(xb, xc, 3.2, 3.2); muro(xc, xd, 3.2, 5.75);
  face('laja', [V(xa, 0, SZ1 - 0.3), V(xa, 0, SZ1), V(xa, 1.2, SZ1), V(xa, 1.2, SZ1 - 0.3)]);
  face('laja', [V(xa, 0, SZ0), V(xa, 0, SZ1 - 0.3), V(xa, 0.2, SZ1 - 0.3), V(xa, 0.2, SZ0)]);
  // placa del centenario, a la izquierda de la entrada
  box('white', 7.5, 8.9, 0.75, 2.1, SZ1, SZ1 + 0.04);
  // volumen del podio con la entrada en arco rebajado
  const E0 = 10.6, E1 = 15.6, EC = (E0 + E1) / 2, EA = 2.4, EF = 0.75, ER = 2.5 * 2.5 / (2 * EF) + EF / 2, EY = EA + EF - ER;
  const arcoE = x => EY + Math.sqrt(Math.max(0, ER * ER - (x - EC) * (x - EC)));
  box('laja', xd, E0, 0, TF, SZ0, SZ1); box('laja', E1, XT, 0, TF, ZP, SZ1);
  box('laja', E0, E1, EA + EF, TF, SZ0, SZ1);
  { const n = 24;
    for (let i = 0; i < n; i++) { const a = E0 + (E1 - E0) * i / n, b = E0 + (E1 - E0) * (i + 1) / n, ym = arcoE((a + b) / 2);
      box('laja', a, b, ym, EA + EF, SZ1 - 0.5, SZ1);
      // capota blanca que sobresale siguiendo el arco
      const y0 = arcoE(a) + 0.12, y1 = arcoE(b) + 0.12, len = Math.hypot(b - a, y1 - y0) + 0.02;
      add(new THREE.BoxGeometry(len, 0.12, 1.0), M.white, (a + b) / 2, (y0 + y1) / 2 + 0.06, SZ1 + 0.45).rotation.z = Math.atan2(y1 - y0, b - a);
    }
    box('white', E0 - 0.15, E0, 0.0, EA + 0.1, SZ1 - 0.05, SZ1 + 0.05); box('white', E1, E1 + 0.15, 0.0, EA + 0.1, SZ1 - 0.05, SZ1 + 0.05);
    // puertas dobles vidriadas, retiradas, con reja oscura
    box('white', E0, E1, EA + EF - 0.05, EA + EF + 0.05, SZ1 - 1.25, SZ1 - 0.5);
    box('interior', E0, E1, 0, EA + EF, SZ0, SZ1 - 1.25);
    box('glassOff', E0, E1, 0, EA + EF, SZ1 - 1.25, SZ1 - 1.22);
    for (let x = E0; x <= E1 + 0.01; x += 0.75) box('dark', x - 0.04, x + 0.04, 0, arcoE(x), SZ1 - 1.22, SZ1 - 1.15);
    box('dark', E0, E1, 1.05, 1.12, SZ1 - 1.22, SZ1 - 1.15);
    box('stone', E0 - 0.8, E1 + 1.0, 0, 0.15, SZ1, SZ1 + 1.4);           // escalón de llegada
  }
  // costado este del podio: cinco ventanitas cuadradas (vista lateral del plano)
  const pp = wall(XT, SZ1, XT, ZP, 1, 0);
  for (let i = 0; i < 5; i++) { const u = 3.3 + i * 1.5; lbox('dark', pp, u - 0.3, u + 0.3, 3.9, 4.6, 0, 0.02); }
  // terraza: dos pilares de piedra y, entre ellos, baranda metálica fina sobre un murete bajo; costado este macizo
  const R0 = 11.4, R1 = 15.5;
  box('laja', xd, R0, TF, 5.75, SZ1 - 0.3, SZ1); box('laja', R1, XT, TF, 5.75, SZ1 - 0.3, SZ1);
  box('laja', R0, R1, TF, TF + 0.15, SZ1 - 0.3, SZ1);
  box('laja', XT - 0.3, XT, TF, 5.75, ZP, SZ1 - 0.3);
  for (let x = R0 + 0.5; x < R1; x += 1.0) tubo(V(x, TF + 0.15, SZ1 - 0.15), V(x, TF + 1.1, SZ1 - 0.15), 0.025, M.dark);
  for (const y of [TF + 0.45, TF + 0.75, TF + 1.1]) tubo(V(R0, y, SZ1 - 0.15), V(R1, y, SZ1 - 0.15), 0.025, M.dark);

  // mástiles con banderas, delante del muro de la escalera (Inglaterra, Argentina, provincia de Buenos Aires)
  [[3.2, 0xC8102E, 9.0], [4.6, 0x75AADB, 10.1], [5.9, 0x2F6FB0, 8.9]].forEach(([x, col, h]) => {
    tubo(V(x, 0, SZ1 + 1.0), V(x, h, SZ1 + 1.0), 0.04, M.white);
    add(new THREE.BoxGeometry(0.02, 0.9, 1.4), new THREE.MeshStandardMaterial({ color: col, roughness: .8, side: THREE.DoubleSide, name: 'bandera' }), x, h - 0.6, SZ1 + 1.7);
  });

  const edificio = K.armar(scene);

  // ---- entorno: plaza de baldosas, calle, Learning Support Centre (casa crema) al oeste, árboles ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 70, 18, 0, ZF + 9, 0.02, 'adoquin');
  K.camino(scene, -45, ZF + 20, 45, ZF + 20, 7, K.TX.asphalt, 'asfalto');
  K.cedro(scene, -12.5, 4, 20, 7);   // el cedro grande delante de la torre (b25, #14) K.arbol(scene, -30, 12, 12, 6); K.palmera(scene, 26, 9, 7); K.arbol(scene, 25, -14, 14, 7);

  return {
    titulo: 'Teatro (Centenary)', edificio,
    sub: 'Armado por código desde el plano, el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [6, 1.6, 46], t: [6, 7.5, 0], fov: 44, foto: 'teatro-b25' },
      esquina: { nombre: 'La esquina', p: [25, 1.7, 40], t: [-3, 7, 0], fov: 48, foto: 'teatro-b23' },
      oeste: { nombre: 'Desde el oeste (foto #14)', p: [-6, 1.7, 30], t: [2, 7, 0], fov: 55 },
      este: { nombre: 'Costado este', p: [42, 4, -10], t: [10, 5, -10], fov: 50 },
      dron: { nombre: 'Dron', p: [34, 34, 42], t: [0, 4, -10], fov: 45 },
      atras: { nombre: 'Atrás', p: [-30, 14, -60], t: [0, 6, -14], fov: 45 },
    },
  };
}
