// Pavilion (1911): pabellón de cricket de madera, de una planta.
// Fuentes: contorno del mapa (12,4 × 9,8 m), implantación general (rectángulo con el porche de atrás saliendo hacia el este),
// fotos #72, #73, b21 (frente), pavilion-1 y #137 (esquina frente-izquierda), b24 y #75 (atrás).
// Frente (b21 y pavilion-1, confirmado por Diego): galería corrida de punta a punta sobre un plinto de hormigón de ~0,6 m,
// postes de madera oscura DE A PARES (en las puntas y a los lados de la puerta), tornapuntas solo en las puntas,
// puerta doble vidriada con cruz abajo, un poco a la izquierda del centro, y una ventana de tres partes a cada lado.
// La escalera ancha queda entre el par de postes izquierdo y la puerta (no centrada en la puerta).
// Atrás (b24, #75): porche chico con dos postes barnizados delante de la puerta holandesa (vidrio en cuadritos arriba,
// una sola cruz de San Andrés abajo), barandas cortas, ventana de tres partes con marco naranja a la derecha y otra chica a la izquierda.
// Paredes de tablas horizontales finas pintadas de blanco (se ve la veta), techo de chapa acanalada rojo oxidado a cuatro aguas.
// Ejes: x a lo largo del frente, z hacia el frente (el frente mira al oeste, a la cancha de cricket).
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

  const W = 12.4, Dp = 7.2, x0 = -W / 2, x1 = W / 2, z0 = -Dp / 2, z1 = Dp / 2, H = 3.1, GAL = 2.4, PB = 0.6;
  const XD = -0.5, DW = 1.5, DH = 2.35;           // puerta del frente, un poco a la izquierda del centro (b21, #72)
  const SIL = PB + 0.45, WH = 1.85;               // ventanas del frente: altas, casi hasta el piso, arriba al nivel de la puerta
  const XB = 1.4, DB = 1.6;                       // puerta de atrás (b24): vista desde atrás, a la izquierda del centro
  const DP = 0.12;                                // hundido de puertas y ventanas en la pared de madera
  const fr = wall(x0, z1, x1, z1, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1);
  const op = { frame: 'frame', sash: false, reveal: 'frame', sill: false, blinds: false, depth: DP, glass: 'glassOff' };
  // ventana de tres partes (#72, #73, b21, b24): paño central cuadriculado y dos laterales angostos, con un solo alféizar
  const triple = (w, u, sill, hh, anc, lat, o = {}) => {
    win(w, u, sill, anc, hh, { ...op, ...o, grid: [3, 5] });
    for (const s of [-1, 1]) win(w, u + s * (anc / 2 + 0.07 + lat / 2), sill, lat, hh, { ...op, ...o, grid: [1, 5] });
    const m = anc / 2 + 0.07 + lat + 0.08;
    K.lbox(o.frame || 'frame', w, u - m, u + m, sill - 0.08, sill, -DP, 0.06);
    K.lbox(o.frame || 'frame', w, u - m, u + m, sill + hh, sill + hh + 0.1, -0.02, 0.04);
  };
  puerta(fr, XD - x0, DW, DH, PB, { key: 'wood', reveal: 'frame', depth: DP, vidrio: false });
  triple(fr, -4.2 - x0, SIL, WH, 1.3, 0.4);
  triple(fr, 3.5 - x0, SIL, WH, 1.3, 0.4);
  // atrás: puerta holandesa y ventana de tres partes con marco barnizado a su derecha (mirando desde atrás);
  // otra más chica del lado izquierdo, casi tapada por la conífera (b24, #75)
  puerta(bk, x1 - XB, DB, DH, PB, { key: 'wood', reveal: 'frame', depth: DP, vidrio: false });
  triple(bk, x1 + 3.2, PB + 0.4, 1.85, 1.0, 0.35, { frame: 'wood' });
  win(bk, x1 - 4.3, PB + 0.9, 0.9, 1.2, { ...op, grid: [2, 3] });
  // costados: ventana cuadrada de vidrios chicos, arriba, cerca de la esquina de adelante (pavilion-1, #137)
  win(wall(x0, z0, x0, z1, -1, 0), 5.6, PB + 1.15, 1.0, 1.1, { ...op, grid: [2, 3], frame: 'wood' });
  win(wall(x1, z1, x1, z0, 1, 0), 1.6, PB + 1.15, 1.0, 1.1, { ...op, grid: [2, 3], frame: 'wood' });
  cuerpo('stucco', x0, x1, 0, H, z0, z1);
  box('frame', x0 - 0.04, x1 + 0.04, 0, 0.35, z0 - 0.04, z1 + 0.04);   // zócalo oscuro al pie de las tablas

  // hoja de puerta con vidrio cuadriculado arriba y cruz de San Andrés abajo, sobre una cara z = zf que mira a s (±1)
  const cruz = (p, q, ya, yb, zf, s) => {
    const w = q - p, h = yb - ya, L = Math.hypot(w, h) - 0.05, ang = Math.atan2(h, w);
    box('frame', p, q, ya - 0.03, ya + 0.03, zf, zf + s * 0.03); box('frame', p, q, yb - 0.03, yb + 0.03, zf, zf + s * 0.03);
    for (const g of [1, -1]) add(new THREE.BoxGeometry(L, 0.07, 0.03), M.frame, (p + q) / 2, (ya + yb) / 2, zf + s * 0.02).rotation.z = g * ang;
  };
  const vidrios = (p, q, ya, yb, zf, s, nx, ny) => {
    box('glassOff', p, q, ya, yb, zf, zf + s * 0.01);
    for (let i = 1; i < nx; i++) { const x = p + (q - p) * i / nx; box('wood', x - 0.02, x + 0.02, ya, yb, zf, zf + s * 0.035); }
    for (let j = 1; j < ny; j++) { const y = ya + (yb - ya) * j / ny; box('wood', p, q, y - 0.02, y + 0.02, zf, zf + s * 0.035); }
  };
  // puerta doble del frente (b21, #72): dos hojas, vidrio en cuadritos en los dos tercios de arriba, cruz abajo en cada hoja
  { const a = XD - DW / 2, b = XD + DW / 2, zf = z1 - DP, y0 = PB;
    box('frame', XD - 0.03, XD + 0.03, y0, y0 + DH, zf, zf + 0.04);
    for (const [p, q] of [[a + 0.1, XD - 0.08], [XD + 0.08, b - 0.1]]) {
      vidrios(p, q, y0 + 0.95, y0 + DH - 0.1, zf, 1, 2, 4);
      cruz(p, q, y0 + 0.12, y0 + 0.82, zf, 1);
    }
  }
  // puerta holandesa de atrás (b24): dos paños de vidrio de 3 × 4 arriba, repisa al medio y UNA cruz grande en la hoja de abajo
  { const a = XB - DB / 2, b = XB + DB / 2, zf = z0 + DP, y0 = PB;
    box('frame', a - 0.1, b + 0.1, y0 + DH, y0 + DH + 0.12, z0 - 0.04, z0 + 0.02);
    for (const s of [a - 0.1, b]) box('frame', s, s + 0.1, y0, y0 + DH, z0 - 0.04, z0 + 0.02);
    box('wood', XB - 0.04, XB + 0.04, y0 + 1.15, y0 + DH, zf - 0.04, zf);
    box('wood', a - 0.03, b + 0.03, y0 + 1.07, y0 + 1.15, zf - 0.12, zf);   // repisa de la puerta holandesa
    for (const [p, q] of [[a + 0.1, XB - 0.08], [XB + 0.08, b - 0.1]]) vidrios(p, q, y0 + 1.25, y0 + DH - 0.1, zf, -1, 3, 4);
    cruz(a + 0.1, b - 0.1, y0 + 0.12, y0 + 0.98, zf, -1);
    // porche chico: losa, dos escalones de hormigón y dos postes con barandas cortas de madera a los lados de la escalera
    box('losa', a - 0.9, b + 0.9, 0, PB, z0 - 1.5, z0);
    for (let i = 0; i < 2; i++) box('losa', a - 0.1, b + 0.1, 0, PB * (2 - i) / 3, z0 - 1.5 - (i + 1) * 0.32, z0 - 1.5 - i * 0.32);
    for (const x of [a - 0.75, b + 0.75]) box('wood', x - 0.09, x + 0.09, PB, H - 0.1, z0 - 1.4, z0 - 1.22);
    for (const x of [a - 0.2, b + 0.2]) { box('wood', x - 0.04, x + 0.04, PB, PB + 0.85, z0 - 1.45, z0 - 1.37); box('wood', x - 0.03, x + 0.03, PB + 0.8, PB + 0.86, z0 - 1.45, z0 - 0.3); }
    box('frame', a - 0.95, b + 0.95, H - 0.3, H - 0.1, z0 - 1.42, z0 - 1.2);   // viga del porche
  }

  // galería: plinto y piso de hormigón a 0,6 m, escalera ancha (dos escalones más el borde del plinto) entre el par de postes izquierdo y la puerta
  const ZP = z1 + GAL - 0.25;                     // línea de postes
  box('losa', x0 - 0.3, x1 + 0.3, 0, PB, z1, z1 + GAL);
  const XE = -2.0, AE = 3.0;
  for (let i = 0; i < 2; i++) box('losa', XE - AE / 2, XE + AE / 2, 0, PB * (2 - i) / 3, z1 + GAL + i * 0.3, z1 + GAL + (i + 1) * 0.3);
  // postes de madera oscura DE A PARES (b21, #72, #73): en las dos puntas y a los lados de la puerta
  const pares = [x0 + 0.15, -3.5, XD + 1.1, x1 - 0.15];
  for (const xc of pares) for (const s of [-1, 1]) {
    const xp = xc + s * 0.22;
    box('frame', xp - 0.09, xp + 0.09, PB, H - 0.3, ZP - 0.09, ZP + 0.09);
    box('frame', xp - 0.07, xp + 0.07, H - 0.46, H - 0.3, z1, ZP);   // viga de atado hasta la pared
  }
  // tornapuntas solo en los pares de las puntas, hacia adentro (pavilion-1)
  for (const [xc, s] of [[x0 + 0.15, 1], [x1 - 0.15, -1]]) {
    const xa = xc + s * 0.31, dx = s * 0.6, dy = 0.6;
    add(new THREE.BoxGeometry(Math.hypot(dx, dy), 0.1, 0.12), M.frame, xa + dx / 2, H - 0.3 - dy / 2, ZP).rotation.z = Math.atan2(dy, dx);
  }
  box('frame', x0 - 0.2, x1 + 0.2, H - 0.3, H, ZP - 0.13, ZP + 0.13);
  // techo de chapa acanalada a cuatro aguas que cubre la galería y el porche de atrás; canaleta de madera marrón
  const OV = 0.55, zr = z1 + GAL - 0.2;
  hip(x0, x1, z0 - 1.0, zr, H, 3.0, OV, { canaleta: false });
  { const a = x0 - OV, b = x1 + OV, c0 = z0 - 1.0 - OV, c1 = zr + OV, y0 = H - 0.17, y1 = H + 0.02;
    box('wood', a - 0.12, b + 0.12, y0, y1, c1, c1 + 0.12); box('wood', a - 0.12, b + 0.12, y0, y1, c0 - 0.12, c0);
    box('wood', a - 0.12, a, y0, y1, c0, c1); box('wood', b, b + 0.12, y0, y1, c0, c1);
  }
  // cartel informativo con dos patas, adelante a la derecha (b21, #72)
  { const xc = x1 + 1.2, zc = z1 + GAL + 1.2;
    for (const s of [-1, 1]) box('frame', xc + s * 0.55 - 0.04, xc + s * 0.55 + 0.04, 0, 1.9, zc - 0.04, zc + 0.04);
    box('cartel', xc - 0.5, xc + 0.5, 1.15, 1.85, zc + 0.04, zc + 0.08);
  }
  // atrás: cantero de madera y baranda baja a la derecha (mirando desde atrás) (b24)
  box('wood', -7.1, -4.8, 0, 0.6, z0 - 3.0, z0 - 2.3);
  for (const x of [-6.9, -5.4, -3.9, -2.6]) box('wood', x - 0.05, x + 0.05, 0, 0.75, z0 - 2.1, z0 - 2.0);
  box('wood', -6.95, -2.55, 0.62, 0.72, z0 - 2.1, z0 - 2.0); box('wood', -6.95, -2.55, 0.32, 0.4, z0 - 2.1, z0 - 2.0);
  const edificio = K.armar(scene);

  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -30, z1 + GAL + 4, 30, z1 + GAL + 4, 5, K.TX.asphalt, 'asfalto');
  K.camino(scene, -30, z0 - 6.5, 30, z0 - 6.5, 5, K.TX.asphalt, 'asfalto');
  // adelante: cantero de agapantos bajo a la derecha de la escalera, mata a la izquierda y dos árboles grandes
  // que enmarcan la galería (b21, #72, #73); atrás: conífera azulada a la izquierda del porche y mata a la derecha (b24)
  for (let x = 0.2; x < 5.8; x += 0.7) K.arbusto(scene, x, z1 + GAL + 0.45, 0.38);
  K.arbusto(scene, -7.6, z1 + GAL + 0.6, 0.8);
  K.arbol(scene, -6.2, z1 + GAL + 1.0, 15, 6); K.arbol(scene, 7.7, z1 + GAL + 0.6, 16, 7);
  K.arbol(scene, -14, -8, 15, 8); K.arbol(scene, 12, -6, 13, 6);
  { const mc = new THREE.MeshStandardMaterial({ color: 0x4F6E66, roughness: 1, name: 'conifera', side: THREE.DoubleSide });   // conífera azulada, ancha y baja
    for (const [y, r, h, dx] of [[0.8, 1.6, 1.7, 0], [1.5, 1.2, 1.5, 0.15], [2.2, 0.75, 1.3, -0.1], [0.8, 1.1, 1.5, -1.0]]) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mc); c.position.set(4.9 + dx, y, z0 - 2.0 + dx * 0.3); c.castShadow = c.receiveShadow = true; scene.add(c);
    }
  }
  K.arbusto(scene, -1.5, z0 - 1.7, 1.0);

  return {
    titulo: 'Pavilion', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-0.5, 1.7, 27], t: [-0.3, 2.9, 0], fov: 45, foto: 'pavilion-b21' },
      galeria: { nombre: 'La galería', p: [-12.5, 1.6, 8.5], t: [1.5, 2.4, 2.5], fov: 55, foto: 'pavilion-1' },
      atras: { nombre: 'Atrás', p: [-1, 1.6, -19], t: [0, 2.4, 0], fov: 50, foto: 'pavilion-b24' },
      izq: { nombre: 'Costado izq.', p: [-20, 1.7, 2], t: [0, 2.4, 1], fov: 50 },
      der: { nombre: 'Costado der.', p: [20, 1.7, 2], t: [0, 2.4, 1], fov: 50 },
      dron: { nombre: 'Dron', p: [-19, 17, 1], t: [0, 1, 1], fov: 45 },
      techo: { nombre: 'Techo', p: [0.1, 30, 1], t: [0, 0, 1], fov: 45 },
    },
  };
}
