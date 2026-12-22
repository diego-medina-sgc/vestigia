// Prep School (1945 Junior School, ampliado después): bloques de ladrillo de tres pisos con techo de tejas a cuatro aguas.
// Fuente: plano de planta baja de Matías (fuentes/planos/prep.pdf, cotas en metros; escala 22,1 px/m en el PDF a 110 dpi).
// Del plano se usa solo el contorno exterior y las cotas generales (no se publica el interior).
// Fotos prep-1, prep-2, prep-b12, prep-b14: ladrillo rojo oscuro, bandas blancas en cada losa, techos bajos de teja a
// cuatro aguas con alero y cornisa blanca, ventanas de marco blanco casi cuadradas, zócalo blanco, patio en U con pasto.
// prep-1 es la cara este del bloque este (6 ventanas de a pares, las de planta baja con arco de medio punto).
// prep-b14 es la torre de acceso entre el frente largo y el bloque este (plano: "acceso" con rampa), con techo plano,
// una ventana por piso, celosías de ladrillo calado y portal blanco con puerta vidriada.
// Galería techada sobre postes verdes del bloque central al camino: la que marcó Diego en Vestigia (18/12).
// Ejes: x a lo largo del frente largo (aulas), z hacia el frente (sur del plano = +z).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lp, box, cuerpo, win, puerta, spaced, add, lbox, hip } = K;
  K.tono('brick', { ladrillo: ['#93432F', '#873C2A', '#A04B36', '#7A3526', '#A8543C', '#8E4230'], mortero: '#AFA393', blender: { c1: '#8A3E2C', c2: '#A04B36', v0: '#733222', v1: '#AE5840', mortero: '#A89C8C' } });
  K.tono('roof', { tejas: ['#8E4A3A', '#7F4233', '#9A5442', '#733A2D', '#A05A47', '#86473A'], fondo: '#3a1e16', blender: { c1: '#80432F', c2: '#985240', v0: '#6C3628', v1: '#A65E48', liquen: '#8a7a68' } });
  K.M.stone.color.set('#EDEAE2'); K.M.stone.userData = { c1: '#DCD8CE', c2: '#EEEBE4' };
  // galería de Vestigia: chapa gris verdosa y postes verde oscuro (color plano)
  K.M.galTecho = new THREE.MeshStandardMaterial({ color: 0x6C7568, roughness: .6, metalness: .3, name: 'galeriaTecho', side: THREE.DoubleSide });
  K.M.galPoste = new THREE.MeshStandardMaterial({ color: 0x2F4A3A, roughness: .5, name: 'galeriaPoste', side: THREE.DoubleSide });
  // juegos del patio (prep-2): columnas azules y blancas, tubo amarillo, caja roja, piso de arena
  K.M.juegoAzul = new THREE.MeshStandardMaterial({ color: 0x2F5FB0, roughness: .5, name: 'juegoAzul', side: THREE.DoubleSide });
  K.M.juegoAmarillo = new THREE.MeshStandardMaterial({ color: 0xE3B12C, roughness: .5, name: 'juegoAmarillo', side: THREE.DoubleSide });
  K.M.juegoRojo = new THREE.MeshStandardMaterial({ color: 0xC4402F, roughness: .5, name: 'juegoRojo', side: THREE.DoubleSide });
  K.M.arena = new THREE.MeshStandardMaterial({ color: 0xB09A78, roughness: 1, name: 'arena', side: THREE.DoubleSide });

  const px = (a, b) => [(a - 80) / 22.1, (b - 745) / 22.1];   // del PDF a metros
  const rect = (x0, y0, x1, y1, pisos) => { const [a, c] = px(x0, y0), [b, d] = px(x1, y1); return { x0: a, x1: b, z0: c, z1: d, pisos }; };
  const FH = 3.9;
  const R = [
    rect(80, 695, 1320, 915, 3),     // frente largo de aulas (con el pasillo)
    rect(18, 383, 560, 695, 2),      // bloque oeste
    rect(560, 915, 840, 1130, 3),    // bloque central, parte que sale al frente (no se superpone con el frente largo)
    rect(1022, 578, 1318, 695, 1),   // aulas bajas del medio
    rect(1320, 695, 1390, 915, 3),   // escalera de unión (acceso)
    rect(1390, 410, 1665, 915, 3),   // bloque este
    rect(560, 347, 840, 695, 3),     // bloque central, parte de atrás
  ];
  const dentro = (x, z, yo) => R.some(r => r !== yo && x > r.x0 + 0.05 && x < r.x1 - 0.05 && z > r.z0 + 0.05 && z < r.z1 - 0.05);
  const altoEn = (x, z, yo) => Math.max(0, ...R.filter(r => r !== yo && x > r.x0 - 0.05 && x < r.x1 + 0.05 && z > r.z0 - 0.05 && z < r.z1 + 0.05).map(r => r.pisos * FH));

  // torre de acceso (prep-b14): sobre el acceso del plano, sale 0,35 m del frente y pasa el alero del techo
  const T = { x0: R[4].x0, x1: px(1430, 0)[0], z0: R[4].z1 - 7, z1: R[4].z1 + 0.35, H: 3 * FH + 1.8 };
  const enTorre = (r, w, p) => w.n.z > 0 && (r === R[4] || r === R[5]) && p.x > T.x0 - 1.2 && p.x < T.x1 + 1.2;

  // ventanas: casi cuadradas, marco blanco, tres hojas con banderola (prep-1, prep-b12)
  const VENT = { frame: 'white', grid: [3, 2], sash: false, reveal: 'brick' };
  const ventana = (w, u, y0) => win(w, u, y0 + 0.95, 1.6, 1.75, { ...VENT, glass: K.rnd() < .25 ? 'glass' : 'glassOff' });
  // ventana de planta baja con arco de medio punto rebajado: tímpano vidriado y aro blanco (prep-1)
  const arcada = (w, u) => {
    const ww = 1.6, sill = 0.95, hh = 1.55, top = sill + hh, r = ww / 2, ra = 0.6, n = 12;
    win(w, u, sill, ww, hh, { ...VENT, glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    const P = i => { const a = Math.PI * i / n; return [u - r * Math.cos(a), top + ra * Math.sin(a)]; };
    for (let i = 0; i < n; i++) {
      const [u0, y0] = P(i), [u1, y1] = P(i + 1);
      K.face('glassOff', [lp(w, u, top, 0.012), lp(w, u0, y0, 0.012), lp(w, u1, y1, 0.012)]);
      lbox('stone', w, Math.min(u0, u1) - 0.05, Math.max(u0, u1) + 0.05, Math.min(y0, y1), Math.max(y0, y1) + 0.13, 0, 0.05);
    }
    for (const k of [1, 2]) { const uu = u - r + ww * k / 3; lbox('white', w, uu - 0.02, uu + 0.02, top, top + ra * Math.sqrt(1 - ((uu - u) / r) ** 2), 0.012, 0.04); }   // parteluces del tímpano
  };
  // cara este del bloque este: tres aulas con dos ventanas cada una (plano y prep-1)
  const aulasEste = [px(0, 502)[1], px(0, 662)[1], px(0, 830)[1]];

  for (const r of R) {
    const paredes = [wall(r.x0, r.z1, r.x1, r.z1, 0, 1), wall(r.x1, r.z0, r.x0, r.z0, 0, -1), wall(r.x1, r.z1, r.x1, r.z0, 1, 0), wall(r.x0, r.z0, r.x0, r.z1, -1, 0)];
    for (const w of paredes) {
      if (w.L < 3) continue;
      const esteR5 = r === R[5] && w.n.x > 0;
      const us = esteR5 ? aulasEste.flatMap(z => [r.z1 - z - 1.05, r.z1 - z + 1.05]) : spaced(1.4, w.L - 1.4, 3.1);
      const conArco = esteR5 || (r === R[0] && w.n.z < 0);   // arcos: cara este (prep-1) y cara del patio del frente largo (prep-b12)
      for (const u of us) {
        const p = lp(w, u, 0, 0.4);
        if (dentro(p.x, p.z, r) || enTorre(r, w, p)) continue;
        const cubre = altoEn(p.x, p.z, r);   // si pega otro bloque más bajo, ventanas solo arriba de él
        for (let f = 0; f < r.pisos; f++) {
          const y0 = f * FH; if (y0 < cubre) continue;
          if (f === 0 && conArco) arcada(w, u); else ventana(w, u, y0);
        }
      }
    }
  }

  // torre de acceso: una ventana por piso, celosías al lado y portal blanco con puerta vidriada doble (prep-b14)
  const wt = wall(T.x0, T.z1, T.x1, T.z1, 0, 1), wz = wall(T.x0, R[4].z1, T.x1, R[4].z1, 0, 1);
  for (let f = 1; f < 3; f++) {
    win(wt, 1.9, f * FH + 0.9, 1.1, 1.5, { frame: 'white', grid: [2, 2], sash: false, reveal: 'brick', glass: 'glassOff' });
    K.hueco(wz, 1.35, 2.45, f * FH + 0.9, f * FH + 2.4);   // el frente de atrás también se abre
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) lbox('interior', wt, 3.3 + i * 0.2, 3.3 + i * 0.2 + 0.1, f * FH + 1.15 + j * 0.17, f * FH + 1.15 + j * 0.17 + 0.09, 0, 0.008);   // ladrillo calado
  }
  puerta(wt, 2.0, 2.4, 2.5, 0, { key: 'glass', reveal: 'stone', vidrio: true });
  K.hueco(wz, 0.8, 3.2, 0, 2.5);
  for (const u of [0.8, 3.2]) lbox('white', wt, u - 0.06, u + 0.06, 0, 2.5, 0.02, 0.06);   // montantes blancos de la puerta
  // puerta principal del bloque central, bajo la galería
  puerta(wall(R[2].x0, R[2].z1, R[2].x1, R[2].z1, 0, 1), (R[2].x1 - R[2].x0) / 2, 2.4, 2.6, 0, { key: 'glass', reveal: 'stone', vidrio: true });

  for (const r of R) {
    const H = r.pisos * FH;
    cuerpo('brick', r.x0, r.x1, 0, H, r.z0, r.z1);
    for (let f = 1; f <= r.pisos; f++) K.band('stone', r.x0, r.x1, r.z0, r.z1, f * FH - 0.32, f * FH, 0.04);   // losas a la vista
    K.band('stone', r.x0, r.x1, r.z0, r.z1, 0, 0.9, 0.03);   // zócalo blanco
    if (r === R[4]) { K.flatTop(r.x0, r.x1, r.z0, r.z1, H, { parapeto: 0.7, wall: 'brick', coping: 'stone' }); continue; }
    // techo bajo de tejas a cuatro aguas con alero de 0,7 m y cornisa blanca con vuelo debajo
    K.band('stone', r.x0, r.x1, r.z0, r.z1, H - 0.18, H, 0.72);
    hip(r.x0, r.x1, r.z0, r.z1, H, Math.min(r.x1 - r.x0, r.z1 - r.z0) * 0.21, 0.7);
  }
  // torre de acceso: ladrillo hasta arriba, techo plano con coronamiento, zócalo y portal blanco
  cuerpo('brick', T.x0, T.x1, 0, T.H, T.z0, T.z1);
  K.band('stone', T.x0, T.x1, T.z0, T.z1, 0, 0.35, 0.03);
  K.flatTop(T.x0, T.x1, T.z0, T.z1, T.H, { parapeto: 0, coping: 'stone' });
  { const a = 0.45, b = 3.55; lbox('white', wt, a, b, 2.7, 2.95, 0, 1.3); lbox('white', wt, b - 0.25, b, 0, 2.7, 0.9, 1.3); lbox('white', wt, a, a + 0.2, 0, 2.7, 0, 1.3); }
  // tanque de agua de ladrillo sobre el bloque central de atrás (prep-b12)
  box('brick', R[6].x0 + 2, R[6].x0 + 6, 3 * FH, 3 * FH + 3.2, R[6].z0 + 4, R[6].z0 + 8); K.flatTop(R[6].x0 + 2, R[6].x0 + 6, R[6].z0 + 4, R[6].z0 + 8, 3 * FH + 3.2, { parapeto: 0, coping: 'stone' });
  // galería techada del bloque central hasta el camino (Vestigia): 7 m de ancho, techo a 3 m, postes cada ~4 m
  const CZ = 43;   // eje del camino del frente (~25 m del bloque central, como en Vestigia)
  { const xc = (R[2].x0 + R[2].x1) / 2, z0 = R[2].z1, z1 = CZ - 3, n = Math.round((z1 - z0 - 1) / 4);
    box('galTecho', xc - 3.5, xc + 3.5, 3.0, 3.25, z0, z1);
    for (let k = 0; k <= n; k++) { const z = z0 + 1 + k * (z1 - z0 - 1.4) / n; for (const s of [-3.3, 3.3]) box('galPoste', xc + s - 0.09, xc + s + 0.09, 0, 3.0, z - 0.09, z + 0.09); } }

  // cerco de postes y travesaños de madera frente a la cara este (prep-1)
  { const xf = 88; for (let z = -36; z <= 14; z += 2.6) box('wood', xf - 0.07, xf + 0.07, 0, 1.1, z - 0.07, z + 0.07);
    for (const y of [0.5, 0.9]) box('wood', xf - 0.04, xf + 0.04, y, y + 0.12, -36, 14); }
  // juegos del patio (prep-2): columnas azules con remate blanco, plataforma, tubo amarillo, caja roja y tobogán, sobre arena
  { const x = 46, z = -12;
    add(new THREE.BoxGeometry(9, 0.04, 6.5), M.arena, x, 0.02, z);
    for (const a of [-2.4, 0, 2.4]) for (const b of [-1.5, 1.5]) { add(new THREE.BoxGeometry(0.2, 2.4, 0.2), M.juegoAzul, x + a, 1.2, z + b); add(new THREE.BoxGeometry(0.2, 1.2, 0.2), M.white, x + a, 3.0, z + b); }
    add(new THREE.BoxGeometry(5.0, 0.1, 3.2), M.wood, x, 1.45, z);
    add(new THREE.BoxGeometry(5.0, 0.1, 3.2), M.dark, x, 3.6, z);
    add(new THREE.BoxGeometry(2.0, 0.7, 1.0), M.juegoAmarillo, x - 0.8, 1.85, z - 0.6);
    add(new THREE.BoxGeometry(1.0, 0.7, 1.0), M.juegoRojo, x + 0.6, 1.85, z - 0.6);
    const tob = add(new THREE.BoxGeometry(3.4, 0.06, 0.7), M.lead, x - 3.95, 0.75, z + 0.4); tob.rotation.z = 0.42; }

  const edificio = K.armar(scene);

  // ---- entorno ----
  const cx = (R[0].x0 + R[5].x1) / 2;
  K.plano(scene, K.TX.grass, 1400, 1400, cx, 0, 0, 'pasto');
  K.camino(scene, -8, CZ, 90, CZ, 6, K.TX.asphalt, 'asfalto');
  K.camino(scene, (R[2].x0 + R[2].x1) / 2, R[2].z1, (R[2].x0 + R[2].x1) / 2, CZ - 3, 3, K.TX.concrete, 'losa');
  K.camino(scene, R[0].x0, R[0].z1 + 1.5, R[5].x1, R[0].z1 + 1.5, 2, K.TX.concrete, 'losa');
  for (let x = R[0].x0 + 2; x < R[0].x1; x += 7) if ((x < R[2].x0 - 1.5 || x > R[2].x1 + 1.5) && x < T.x0 - 2) K.arbusto(scene, x + K.R(-1, 1), R[0].z1 + 3.4, K.R(.6, 1));
  for (const [x, z, h, r] of [[-8, 14, 13, 7], [10, 30, 14, 8], [42, 31, 12, 7], [78, 16, 15, 8], [90, 26, 12, 6], [48, -20, 10, 6], [4, -24, 13, 7]]) K.arbol(scene, x, z, h, r);
  K.palmera(scene, 54, -14, 13); K.cedro(scene, 66, -26, 14, 4);

  return {
    titulo: 'Prep School', edificio,
    sub: 'Armado por código desde la planta baja de Matías (solo el contorno y las cotas) y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [104, 1.7, -30], t: [68, 7, -4], fov: 55, foto: 'prep-1' },
      patio: { nombre: 'El patio', p: [47, 1.7, -58], t: [47, 6, -6], fov: 55, foto: 'prep-b12' },
      dron: { nombre: 'Dron', p: [70, 60, 85], t: [33, 0, -2], fov: 40 },
      entrada: { nombre: 'La entrada', p: [48, 1.7, 26], t: [61, 6, 7], fov: 50, foto: 'prep-b14' },
    },
  };
}
