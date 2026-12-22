// Teatro (Centenary): edificio moderno del centenario del colegio.
// Fuentes: contorno del mapa (cuerpo principal de ~40 × 27 m, 11,4 m de alto) y fotos teatro-b23 y teatro-b25.
// El DWG "centenary" es la planta (sala, escenario, camarines): de ahí solo la torre del escenario; no se publica el interior.
// Fotos: basamento de ladrillo (casi la mitad del alto) con dos arcos muy rebajados y cornisa de ladrillo escalonada,
// volumen alto de revoque beige rosado con seis nichos ciegos de a pares, cornisa de revoque y techo de leve pendiente,
// torre del escenario de ladrillo atrás con techo de chapa a cuatro aguas.
// Adelante, muro de sillares de piedra parda que acompaña una escalera de dos tramos con descanso hasta la terraza;
// en la terraza, baranda metálica entre dos pilares de piedra; abajo, entrada en arco rebajado con capota blanca y placa del centenario.
// Foyer vidriado retirado, bajo el alero curvo: techo de chapa azul gris que baja en arco hacia el este, con cielorraso y vigas de madera.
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
  // chapa azul gris del alero curvo (en Blender queda como metal oscuro)
  K.M.chapa = new THREE.MeshStandardMaterial({ color: 0x4A5B6E, roughness: .4, metalness: .6, name: 'dark', side: THREE.DoubleSide });
  // vidrio claro del foyer, que deja ver adentro (en Blender, vidrio real)
  K.M.vidrio = new THREE.MeshStandardMaterial({ color: 0x8FA7B8, roughness: .05, metalness: .5, transparent: true, opacity: .45, name: 'glassOff', side: THREE.DoubleSide });

  const X0 = -17, X1 = 17, Z0 = -14, ZF = 0;        // cuerpo principal
  const BASE = 4.6, TOP = 10.6, FX0 = 8;            // basamento, volumen alto y comienzo del foyer
  const fr = wall(X0, ZF, X1, ZF, 0, 1);

  // dos arcos muy rebajados en el basamento (vidriados, con cortina oscura) y moldura de ladrillo
  const arcoVidriado = (u, ancho, arranque, flecha) => {
    const half = ancho / 2, rc = (half * half + flecha * flecha) / (2 * flecha), yc = arranque + flecha - rc;
    const yA = uu => yc + Math.sqrt(Math.max(0, rc * rc - (uu - u) * (uu - u)));
    win(fr, u, 0.0, ancho, arranque, { frame: 'dark', grid: [4, 2], sash: false, reveal: 'brick', glass: 'glassOff', depth: 0.3, sill: false, blinds: false });
    const n = 32;
    for (let i = 0; i < n; i++) { const u0 = u - half + ancho * i / n, u1 = u - half + ancho * (i + 1) / n, ym = yA((u0 + u1) / 2);
      lbox('glassOff', fr, u0, u1, arranque, ym, 0.0, 0.02);
      lbox('brick', fr, u0 - 0.03, u1 + 0.03, ym, ym + 0.32, 0, 0.07); }
  };
  arcoVidriado(4.4, 6.0, 2.2, 0.85); arcoVidriado(11.9, 6.0, 2.2, 0.85);
  // seis nichos cuadrados ciegos, de a pares, hundidos en el revoque
  for (const u of [2.9, 6.1, 10.7, 14.2, 18.8, 22.3]) { hueco(fr, u - 0.45, u + 0.45, 6.8, 7.7); tunel('stucco', fr, u - 0.45, u + 0.45, 6.8, 7.7, -0.18, 0, true); }
  cuerpo('brick', X0, X1, 0, BASE, Z0, ZF);
  // cornisa de ladrillo escalonada sobre el basamento (frente y costado oeste)
  box('brick', X0 - 0.06, FX0, BASE - 0.55, BASE - 0.32, ZF - 0.06, ZF + 0.08);
  box('brick', X0 - 0.12, FX0, BASE - 0.32, BASE, ZF - 0.06, ZF + 0.17);
  box('brick', X0 - 0.17, X0 + 0.06, BASE - 0.32, BASE, Z0, ZF);
  cuerpo('stucco', X0, FX0, BASE, TOP, Z0, ZF);
  // cornisa de revoque con molduras y techo de muy poca pendiente
  box('stucco', X0 - 0.12, FX0 + 0.12, TOP, TOP + 0.18, Z0 - 0.12, ZF + 0.12);
  box('stucco', X0 - 0.3, FX0 + 0.3, TOP + 0.18, TOP + 0.4, Z0 - 0.3, ZF + 0.3);
  hip(X0, FX0, Z0, ZF, TOP + 0.4, 0.9, 0.2, { key: 'flat', canaleta: false });
  // torre del escenario atrás: ladrillo con techo de chapa a cuatro aguas
  cuerpo('brick', X0 + 2, X0 + 12, 0, 13.2, Z0 - 6, Z0);
  face('flat', [V(X0 + 2, 13.2, Z0), V(X0 + 12, 13.2, Z0), V(X0 + 12, 13.2, Z0 - 6), V(X0 + 2, 13.2, Z0 - 6)]);
  hip(X0 + 2, X0 + 12, Z0 - 6, Z0, 13.2, 1.6, 0.3, { key: 'chapa', canaleta: false });

  // ---- foyer vidriado bajo el alero curvo (arriba a la derecha) ----
  const FZ0 = ZF - 8, FZ1 = ZF - 1.0, XR = X1 + 1.0;         // vidrio retirado 1 m del frente del cuerpo
  const yL = TOP - 0.6, yR = BASE + 2.6;
  const techoY = x => { const s = Math.min(1, Math.max(0, (x - FX0) / (XR - FX0))); return yL - (yL - yR) * s * s; };   // arco: casi plano junto al revoque, cae hacia el este
  // cuerpo de atrás del foyer, más bajo que el alero
  cuerpo('stucco', FX0, X1, BASE, BASE + 2.2, Z0, FZ0);
  K.flatTop(FX0, X1, Z0, FZ0, BASE + 2.2, { parapeto: 0, coping: 'stucco' });
  box('stone', FX0, X1 + 0.3, BASE - 0.05, BASE + 0.06, FZ0, ZF + 3.2);    // piso del foyer y de la terraza
  // vidrio del frente y del costado este, con parantes oscuros; arriba llega hasta las vigas
  for (let x = FX0; x < X1 - 0.01; x += 1.5) { const b = Math.min(X1, x + 1.5), yt = techoY((x + b) / 2) - 0.5;
    box('vidrio', x, b, BASE + 0.06, yt, FZ1 - 0.03, FZ1); }
  for (let x = FX0; x <= X1 + 0.01; x += 1.5) box('dark', x - 0.05, x + 0.05, BASE + 0.06, techoY(x) - 0.45, FZ1, FZ1 + 0.1);
  box('dark', FX0, X1, BASE + 2.4, BASE + 2.48, FZ1, FZ1 + 0.08);
  box('vidrio', X1 - 0.03, X1, BASE + 0.06, techoY(X1) - 0.5, FZ0, FZ1);
  for (let z = FZ0; z <= FZ1 + 0.01; z += 1.75) box('dark', X1, X1 + 0.1, BASE + 0.06, techoY(X1) - 0.45, z - 0.05, z + 0.05);
  // alero curvo: chapa arriba, cielorraso de madera abajo, borde oscuro al frente y vigas de madera
  { const n = 18, za = Z0 - 0.3, zb = ZF + 3.6, prof = zb - za, zm = (za + zb) / 2;
    for (let i = 0; i < n; i++) {
      const xa = FX0 + (XR - FX0) * i / n, xb = FX0 + (XR - FX0) * (i + 1) / n, ya = techoY(xa), yb = techoY(xb);
      const len = Math.hypot(xb - xa, yb - ya) + 0.03, ang = Math.atan2(yb - ya, xb - xa), xm = (xa + xb) / 2, ym = (ya + yb) / 2;
      add(new THREE.BoxGeometry(len, 0.14, prof), K.M.chapa, xm, ym, zm).rotation.z = ang;
      add(new THREE.BoxGeometry(len, 0.05, prof - 0.1), M.wood, xm, ym - 0.12, zm).rotation.z = ang;
      add(new THREE.BoxGeometry(len, 0.38, 0.1), K.M.chapa, xm, ym - 0.1, zb).rotation.z = ang;            // borde del alero
      add(new THREE.BoxGeometry(len, 0.3, 0.25), M.wood, xm, ym - 0.6, FZ1 + 0.15).rotation.z = ang;       // viga curva sobre el vidrio
    }
    for (let x = FX0 + 0.6; x < XR - 0.2; x += 0.9) { const y = techoY(x); box('wood', x - 0.07, x + 0.07, y - 0.45, y - 0.14, FZ1 - 0.2, zb - 0.15); }
    tubo(V(X1 - 0.4, BASE + 0.06, ZF + 1.4), V(X1 - 0.4, techoY(X1 - 0.4) - 0.14, ZF + 1.4), 0.1, M.dark);   // columna de la esquina
  }

  // ---- muro de piedra, escalera de dos tramos con descanso y terraza (frente) ----
  const SZ0 = ZF, SZ1 = ZF + 3.2, XT = X1 + 0.3;
  const xa = -5.6, xb = -1.0, xc = 2.8, xd = 8.3;                  // arranque, descanso, fin del descanso, llegada a la terraza
  const pisoEn = x => x <= xb ? 0.3 + (2.2 - 0.3) * (x - xa) / (xb - xa) : x <= xc ? 2.2 : 2.2 + (BASE - 2.2) * (x - xc) / (xd - xc);
  // escalones (detrás del muro)
  for (const [a, b] of [[xa, xb], [xc, xd]]) { const h0 = pisoEn(a), h1 = pisoEn(b), n = Math.round((h1 - h0) / 0.17);
    for (let i = 0; i < n; i++) box('laja', a + (b - a) * i / n, a + (b - a) * (i + 1) / n, 0, h0 + (h1 - h0) * (i + 1) / n, SZ0, SZ1 - 0.3); }
  box('laja', xb, xc, 0, 2.2, SZ0, SZ1 - 0.3);
  // muro que acompaña la escalera: arriba 1 m sobre el piso, con la pendiente continua
  const muro = (x0, x1, t0, t1) => { const zf = SZ1, zt = SZ1 - 0.3;
    face('laja', [V(x0, 0, zf), V(x1, 0, zf), V(x1, t1, zf), V(x0, t0, zf)]);
    face('laja', [V(x1, 0, zt), V(x0, 0, zt), V(x0, t0, zt), V(x1, t1, zt)]);
    face('laja', [V(x0, t0, zf), V(x1, t1, zf), V(x1, t1, zt), V(x0, t0, zt)]); };
  muro(xa, xb, 1.3, 3.2); muro(xb, xc, 3.2, 3.2); muro(xc, xd, 3.2, BASE + 1.0);
  face('laja', [V(xa, 0, SZ1 - 0.3), V(xa, 0, SZ1), V(xa, 1.3, SZ1), V(xa, 1.3, SZ1 - 0.3)]);
  face('laja', [V(xa, 0, SZ0), V(xa, 0, SZ1 - 0.3), V(xa, 0.3, SZ1 - 0.3), V(xa, 0.3, SZ0)]);
  // placa del centenario, a la izquierda de la entrada
  box('white', 4.6, 6.1, 1.3, 2.4, SZ1, SZ1 + 0.04);
  // volumen de la terraza con la entrada en arco rebajado
  const E0 = 8.7, E1 = 14.7, EC = (E0 + E1) / 2, EA = 2.3, EF = 0.8, ER = 3.0 * 3.0 / (2 * EF) + EF / 2, EY = EA + EF - ER;
  const arcoE = x => EY + Math.sqrt(Math.max(0, ER * ER - (x - EC) * (x - EC)));
  box('laja', xd, E0, 0, BASE, SZ0, SZ1); box('laja', E1, XT, 0, BASE, SZ0, SZ1);
  box('laja', E0, E1, EA + EF, BASE, SZ0, SZ1);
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
    box('stone', E0 - 0.8, XT, 0, 0.15, SZ1, SZ1 + 1.4);           // escalón de llegada
  }
  // terraza: dos pilares de piedra y, entre ellos, baranda metálica fina sobre un murete bajo; costado este macizo
  const R0 = 8.9, R1 = 13.9;
  box('laja', xd, R0, BASE, BASE + 1.0, SZ1 - 0.3, SZ1); box('laja', R1, XT, BASE, BASE + 1.0, SZ1 - 0.3, SZ1);
  box('laja', R0, R1, BASE, BASE + 0.25, SZ1 - 0.3, SZ1);
  box('laja', XT - 0.3, XT, BASE, BASE + 1.0, SZ0, SZ1 - 0.3);
  for (let x = R0 + 0.5; x < R1; x += 1.0) tubo(V(x, BASE + 0.25, SZ1 - 0.15), V(x, BASE + 1.05, SZ1 - 0.15), 0.025, M.dark);
  for (const y of [BASE + 0.55, BASE + 0.8, BASE + 1.05]) tubo(V(R0, y, SZ1 - 0.15), V(R1, y, SZ1 - 0.15), 0.025, M.dark);

  // mástiles con banderas, delante del muro de la escalera
  [[-0.5, 0xC8102E, 9.0], [1.1, 0x75AADB, 9.6], [2.7, 0x2F6FB0, 9.0]].forEach(([x, col, h]) => {
    tubo(V(x, 0, SZ1 + 1.0), V(x, h, SZ1 + 1.0), 0.04, M.white);
    add(new THREE.BoxGeometry(0.02, 0.9, 1.4), new THREE.MeshStandardMaterial({ color: col, roughness: .8, side: THREE.DoubleSide, name: 'bandera' }), x, h - 0.6, SZ1 + 1.7);
  });
  for (const x of [X0 + 0.3]) tubo(V(x, 0.1, ZF + 0.12), V(x, TOP, ZF + 0.12), 0.06, M.dark);
  // antena en la azotea (foto)
  tubo(V(-2, TOP + 1.0, -7), V(-2, TOP + 3.5, -7), 0.04, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: plaza de baldosas, calle, casas vecinas blancas, árboles ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 60, 16, 0, ZF + 8, 0.02, 'adoquin');
  K.camino(scene, -40, ZF + 19, 40, ZF + 19, 7, K.TX.asphalt, 'asfalto');
  K.cedro(scene, -21, -2, 16, 5); K.arbol(scene, -26, 10, 12, 6); K.palmera(scene, 24, 8, 7); K.arbol(scene, 26, -12, 14, 7);

  return {
    titulo: 'Teatro (Centenary)', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [3, 1.7, 34], t: [3, 5.5, 0], fov: 52, foto: 'teatro-b25' },
      esquina: { nombre: 'La esquina', p: [-24, 1.7, 26], t: [4, 5.5, 0], fov: 55, foto: 'teatro-b23' },
      dron: { nombre: 'Dron', p: [30, 32, 40], t: [0, 3, -6], fov: 45 },
      atras: { nombre: 'Atrás', p: [-30, 12, -45], t: [0, 5, -8], fov: 45 },
    },
  };
}
