// Pavilion: pabellón deportivo de madera, de una planta.
// Fuentes: contorno del mapa (12,9 × 9,7 m, alero 3,4 m, techo a cuatro aguas de 2,7 m) y fotos pavilion-1, -b21, -b24.
// Fotos: paredes de tablas de madera horizontales finas pintadas de blanco (se ve la veta), galería corrida al frente
// con postes gruesos de madera oscura de a pares y tornapuntas; puerta doble de madera tipo holandesa (vidrio en cuadritos
// arriba, cruz de San Andrés abajo) un poco corrida a la izquierda; ventana alta de muchos vidrios a la izquierda y
// mirador saliente (bow-window) con cortinas rojas a la derecha; zócalo y escalones de hormigón gris verdoso;
// techo de chapa acanalada rojo oxidado a cuatro aguas que cubre la galería, con canaleta de madera marrón.
// Ejes: x a lo largo del frente, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, hip, win, puerta, add, tubo } = K;
  // tablas: textura propia de tablas horizontales finas, con junta suave y veta de madera bajo la pintura
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#F0EDE5'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    for (let k = 0; k < 4; k++) {   // veta: líneas onduladas apenas marcadas dentro de cada tabla
      const y0 = y + 3 + Math.random() * 10, a = Math.random() * 1.5, f = .01 + Math.random() * .03;
      g.strokeStyle = `rgba(140,120,90,${.06 + Math.random() * .08})`; g.lineWidth = .8; g.beginPath();
      for (let x = 0; x <= 256; x += 4) g.lineTo(x, y0 + a * Math.sin(x * f + k));
      g.stroke();
    }
    g.fillStyle = 'rgba(80,70,55,.28)'; g.fillRect(0, y, 256, 1.5); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, y + 1.5, 256, 1);
  }
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(120,100,70,${Math.random() * .04})`; g.fillRect(Math.random() * 256, Math.random() * 256, 6, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.userData = { m: 2.4 }; t.repeat.set(1 / 2.4, 1 / 2.4);
  K.M.stucco = new THREE.MeshStandardMaterial({ map: t, roughness: .8, name: 'tablas', side: THREE.DoubleSide });
  // chapa acanalada: franjas claras y oscuras que bajan por el faldón (onda de ~10 cm)
  const cc = document.createElement('canvas'); cc.width = cc.height = 64; const gc = cc.getContext('2d');
  const gr = gc.createLinearGradient(0, 0, 8, 0); gr.addColorStop(0, '#7C3326'); gr.addColorStop(.5, '#A84A37'); gr.addColorStop(1, '#7C3326');
  gc.fillStyle = gr; for (let x = 0; x < 64; x += 8) { gc.save(); gc.translate(x, 0); gc.fillRect(0, 0, 8, 64); gc.restore(); }
  for (let i = 0; i < 400; i++) { gc.fillStyle = `rgba(60,25,15,${Math.random() * .12})`; gc.fillRect(Math.random() * 64, Math.random() * 64, 1, 4); }
  const tc = new THREE.CanvasTexture(cc); tc.wrapS = tc.wrapT = THREE.RepeatWrapping; tc.colorSpace = THREE.SRGBColorSpace; tc.userData = { m: 0.8 };
  K.M.roof = new THREE.MeshStandardMaterial({ map: tc, roughness: .55, metalness: .3, name: 'chapa', side: THREE.DoubleSide });
  // zócalo, piso de la galería y escalones: hormigón gris verdoso
  K.M.losa = new THREE.MeshStandardMaterial({ map: K.TX.concrete, color: 0xB4BCA8, roughness: .9, name: 'losa', side: THREE.DoubleSide });
  K.M.cortina = new THREE.MeshStandardMaterial({ color: 0x8E2A24, roughness: .9, name: 'cortina', side: THREE.DoubleSide });
  K.M.cartel = new THREE.MeshStandardMaterial({ color: 0xA8553A, roughness: .6, name: 'cartel', side: THREE.DoubleSide });
  K.M.frame.color.set('#5A3522');
  K.M.wood.color.set('#8E5529');   // puerta y canaleta: madera barnizada marrón anaranjada

  const W = 12.4, Dp = 7.2, x0 = -W / 2, x1 = W / 2, z0 = -Dp / 2, z1 = Dp / 2, H = 3.1, GAL = 2.4, PB = 0.35;
  const XD = -0.6, DW = 1.55, DH = 2.3;           // puerta, un poco a la izquierda del centro (b21, b24)
  const SIL = 0.9, WH = 1.75;                     // ventanas del frente: altas, arriba al nivel de la puerta
  const XB0 = 1.85, XB1 = 4.15, BP = 0.45;        // mirador: de x 1,85 a 4,15, sale 45 cm
  const fr = wall(x0, z1, x1, z1, 0, 1);
  const op = { frame: 'frame', sash: false, reveal: 'frame', sill: true, sillKey: 'frame', blinds: false };
  puerta(fr, XD - x0, DW, DH, PB, { key: 'wood', reveal: 'frame', depth: 0.14, vidrio: false });
  win(fr, -3.6 - x0, SIL, 1.3, WH, { ...op, grid: [3, 4], glass: 'glassOff' });
  K.hueco(fr, XB0 - x0, XB1 - x0, SIL, SIL + WH);   // hueco del mirador (se arma aparte)
  // costados y fondo: el izquierdo con ventana cuadrada de vidrios chicos (pavilion-1)
  win(wall(x0, z0, x0, z1, -1, 0), 3.6, 1.2, 1.0, 1.1, { ...op, grid: [2, 3] });
  for (const [w, us] of [[wall(x1, z1, x1, z0, 1, 0), [2.2, 5.0]], [wall(x1, z0, x0, z0, 0, -1), [3, 6.2, 9.4]]]) for (const u of us) win(w, u, 0.95, 1.4, 1.3, { ...op, grid: [3, 3] });
  cuerpo('stucco', x0, x1, 0, H, z0, z1);
  box('frame', x0 - 0.05, x1 + 0.05, 0, PB, z0 - 0.05, z1 + 0.05);

  // puerta doble holandesa: cuadritos de vidrio arriba, travesaño al medio y cruz de San Andrés abajo en cada hoja
  { const a = XD - DW / 2, b = XD + DW / 2, zf = z1 - 0.14, y0 = PB;
    box('frame', a - 0.1, b + 0.1, y0 + DH, y0 + DH + 0.12, z1 - 0.02, z1 + 0.04);   // dintel de marco grueso
    for (const s of [a - 0.1, b]) box('frame', s, s + 0.1, y0, y0 + DH, z1 - 0.02, z1 + 0.04);
    box('wood', XD - 0.04, XD + 0.04, y0, y0 + DH, zf, zf + 0.04);
    box('wood', a, b, y0 + 1.0, y0 + 1.12, zf, zf + 0.05);
    for (const [p, q] of [[a + 0.1, XD - 0.08], [XD + 0.08, b - 0.1]]) {
      box('glassOff', p, q, y0 + 1.2, y0 + DH - 0.12, zf, zf + 0.015);
      box('wood', p + (q - p) / 2 - 0.02, p + (q - p) / 2 + 0.02, y0 + 1.2, y0 + DH - 0.12, zf, zf + 0.035);
      for (let j = 1; j < 3; j++) { const y = y0 + 1.2 + (DH - 1.32) * j / 3; box('wood', p, q, y - 0.02, y + 0.02, zf, zf + 0.035); }
      // cruz de San Andrés en el tablero de abajo (más oscura para que se lea)
      const w = q - p, h = 0.78, yc = y0 + 0.14 + h / 2, L = Math.hypot(w, h) - 0.06, ang = Math.atan2(h, w);
      box('frame', p, q, y0 + 0.1, y0 + 0.16, zf, zf + 0.035);
      for (const s of [1, -1]) add(new THREE.BoxGeometry(L, 0.08, 0.03), M.frame, (p + q) / 2, yc, zf + 0.025).rotation.z = s * ang;
    }
  }

  // mirador saliente (bow-window): frente y dos costados en diagonal, con muchos vidrios y cortinas rojas
  { const A = V(XB0, 0, z1), B = V(XB0 + BP, 0, z1 + BP), C = V(XB1 - BP, 0, z1 + BP), Dd = V(XB1, 0, z1), yt = SIL + WH;
    const barra = (p, q, y0, y1, prof, mat) => { const L = Math.hypot(q.x - p.x, q.z - p.z), m = add(new THREE.BoxGeometry(L + 0.02, y1 - y0, prof), mat, (p.x + q.x) / 2, (y0 + y1) / 2, (p.z + q.z) / 2); m.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); return m; };
    const poste = (p, q, f, y0, y1, ancho, mat) => { const x = p.x + (q.x - p.x) * f, z = p.z + (q.z - p.z) * f, m = add(new THREE.BoxGeometry(ancho, y1 - y0, 0.08), mat, x, (y0 + y1) / 2, z); m.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x); };
    for (const [p, q, cols] of [[A, B, 1], [B, C, 3], [C, Dd, 1]]) {
      const P = (v, y) => V(v.x, y, v.z);
      K.face('stucco', [P(p, PB), P(q, PB), P(q, SIL - 0.06), P(p, SIL - 0.06)]);   // antepecho de tablas
      K.face('glassOff', [P(p, SIL), P(q, SIL), P(q, yt), P(p, yt)]);
      barra(p, q, SIL - 0.08, SIL + 0.02, 0.14, M.frame);   // alféizar
      barra(p, q, yt - 0.06, yt + 0.02, 0.09, M.frame);
      for (const f of [0, 1]) poste(p, q, f, SIL, yt, 0.1, M.frame);
      for (let i = 1; i < cols; i++) poste(p, q, i / cols, SIL, yt, 0.07, M.frame);
      for (let j = 1; j < 4; j++) { const y = SIL + WH * j / 4; barra(p, q, y - 0.02, y + 0.02, 0.06, M.frame); }
      for (let i = 1; i < cols * 2; i += 2) poste(p, q, i / (cols * 2), SIL, yt, 0.035, M.frame);   // parteluces finos
    }
    // tapa de arriba y piso del mirador
    const T = y => [V(A.x, y, A.z), V(Dd.x, y, Dd.z), V(C.x, y, C.z), V(B.x, y, B.z)];
    K.face('frame', T(yt + 0.12)); K.face('frame', T(SIL - 0.06));
    for (const [p, q] of [[A, B], [B, C], [C, Dd]]) barra(p, q, yt + 0.02, yt + 0.12, 0.1, M.wood);
    box('interior', XB0, XB1, SIL, yt, z1 - 0.62, z1 - 0.6);
    for (const [u0, u1] of [[XB0 + 0.05, XB0 + 0.4], [XB1 - 0.4, XB1 - 0.05]]) box('cortina', u0, u1, SIL + 0.08, yt - 0.06, z1 - 0.05, z1 + 0.02);
  }

  // galería: zócalo y piso de hormigón, escalones anchos frente a la puerta
  const ZP = z1 + GAL - 0.25;                     // línea de postes
  box('losa', x0 - 0.3, x1 + 0.3, 0, PB, z1, z1 + GAL);
  for (let i = 0; i < 3; i++) box('losa', XD - 1.3, XD + 1.3, 0, PB * (3 - i) / 4, z1 + GAL + i * 0.32, z1 + GAL + (i + 1) * 0.32);
  // postes gruesos de a pares (puntas y a los lados de la puerta), viga corrida, tornapuntas y vigas de atado a la pared
  const pares = [x0 + 0.1, XD - 1.12, XD + 1.12, x1 - 0.1];
  for (const xc of pares) {
    for (const x of [xc - 0.17, xc + 0.17]) box('frame', x - 0.1, x + 0.1, PB, H - 0.3, ZP - 0.1, ZP + 0.1);
    box('frame', xc - 0.08, xc + 0.08, H - 0.46, H - 0.3, z1, ZP);   // viga de atado hasta la pared
    // tornapuntas hacia afuera del par (en las puntas, solo hacia adentro)
    for (const s of [-1, 1]) {
      if (xc + s * 0.9 < x0 - 0.15 || xc + s * 0.9 > x1 + 0.15) continue;
      const xa = xc + s * 0.27, dx = s * 0.6, dy = 0.6;
      add(new THREE.BoxGeometry(Math.hypot(dx, dy), 0.1, 0.12), M.frame, xa + dx / 2, H - 0.3 - dy / 2, ZP).rotation.z = Math.atan2(dy, dx);
    }
  }
  box('frame', x0 - 0.2, x1 + 0.2, H - 0.3, H, ZP - 0.13, ZP + 0.13);
  // techo de chapa acanalada a cuatro aguas que cubre la galería, canaleta de madera marrón en vez de la de metal
  const OV = 0.55, zr = z1 + GAL - 0.2;
  hip(x0, x1, z0, zr, H, 2.7, OV, { canaleta: false });
  { const a = x0 - OV, b = x1 + OV, c0 = z0 - OV, c1 = zr + OV, y0 = H - 0.17, y1 = H + 0.02;
    box('wood', a - 0.12, b + 0.12, y0, y1, c1, c1 + 0.12); box('wood', a - 0.12, b + 0.12, y0, y1, c0 - 0.12, c0);
    box('wood', a - 0.12, a, y0, y1, c0, c1); box('wood', b, b + 0.12, y0, y1, c0, c1);
  }
  // cartel informativo con dos patas a la derecha (b21)
  { const xc = x1 + 1.2, zc = z1 + GAL + 1.0;
    for (const s of [-1, 1]) box('frame', xc + s * 0.55 - 0.04, xc + s * 0.55 + 0.04, 0, 1.9, zc - 0.04, zc + 0.04);
    box('cartel', xc - 0.5, xc + 0.5, 1.15, 1.85, zc + 0.04, zc + 0.08);
  }
  const edificio = K.armar(scene);

  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -30, z1 + GAL + 4, 30, z1 + GAL + 4, 5, K.TX.asphalt, 'asfalto');
  for (const [x, z, r] of [[-4.5, z1 + GAL + 1, .9], [-3.0, z1 + GAL + 0.9, .6], [3.5, z1 + GAL + 1, .7]]) K.arbusto(scene, x, z, r);
  K.arbol(scene, 6.8, z1 + GAL + 2, 16, 7); K.arbol(scene, -9, 6, 14, 7); K.arbol(scene, -14, -8, 15, 8); K.arbol(scene, 12, -6, 13, 6);

  return {
    titulo: 'Pavilion', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [0, 1.6, 22], t: [0, 2.6, 0], fov: 45, foto: 'pavilion-b24' },
      galeria: { nombre: 'La galería', p: [-10, 1.6, 12], t: [1, 2.2, 1], fov: 55, foto: 'pavilion-b21' },
      dron: { nombre: 'Dron', p: [14, 16, 20], t: [0, 2, 0], fov: 45 },
    },
  };
}
