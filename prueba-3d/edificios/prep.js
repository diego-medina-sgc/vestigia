// Prep School (1945 Junior School, ampliado después): bloques de ladrillo de tres pisos con techo plano.
// Fuente: plano de planta baja de Matías (fuentes/planos/prep.pdf, cotas en metros; escala 22,1 px/m en el PDF a 110 dpi).
// Del plano se usa solo el contorno exterior y las cotas generales (no se publica el interior).
// Fotos prep-1, prep-2, prep-b12, prep-b14: ladrillo rojo, bandas blancas en cada losa, ventanas apaisadas de marco blanco,
// arcos de medio punto en la planta baja del frente largo, patio en U con pasto.
// Ejes: x a lo largo del frente largo (aulas), z hacia el frente (sur del plano = +z).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lp, box, cuerpo, win, puerta, spaced, add, lbox } = K;
  K.tono('brick', { ladrillo: ['#9C4F3B', '#8E4534', '#A85A44', '#83402F', '#B0634B', '#964C38'], mortero: '#C9BFAF', blender: { c1: '#8F4836', c2: '#A55A44', v0: '#7A3C2C', v1: '#B5684F', mortero: '#C4B9A8' } });
  K.M.stone.color.set('#EDEAE2'); K.M.stone.userData = { c1: '#DCD8CE', c2: '#EEEBE4' };

  const px = (a, b) => [(a - 80) / 22.1, (b - 745) / 22.1];   // del PDF a metros
  const rect = (x0, y0, x1, y1, pisos) => { const [a, c] = px(x0, y0), [b, d] = px(x1, y1); return { x0: a, x1: b, z0: c, z1: d, pisos }; };
  const FH = 3.9;
  const R = [
    rect(80, 695, 1320, 915, 3),     // frente largo de aulas (con el pasillo)
    rect(18, 383, 560, 695, 2),      // bloque oeste
    rect(560, 915, 840, 1130, 3),    // bloque central, parte que sale al frente (no se superpone con el frente largo)
    rect(1022, 578, 1318, 695, 1),   // aulas bajas del medio
    rect(1320, 695, 1390, 915, 3),   // escalera de unión
    rect(1390, 410, 1665, 915, 3),   // bloque este
    rect(560, 347, 840, 695, 3),     // bloque central, parte de atrás
  ];
  const dentro = (x, z, yo) => R.some(r => r !== yo && x > r.x0 + 0.05 && x < r.x1 - 0.05 && z > r.z0 + 0.05 && z < r.z1 - 0.05);
  const altoEn = (x, z, yo) => Math.max(0, ...R.filter(r => r !== yo && x > r.x0 - 0.05 && x < r.x1 + 0.05 && z > r.z0 - 0.05 && z < r.z1 + 0.05).map(r => r.pisos * FH));

  const frente = R[0];
  for (const r of R) {
    const H = r.pisos * FH;
    const paredes = [wall(r.x0, r.z1, r.x1, r.z1, 0, 1), wall(r.x1, r.z0, r.x0, r.z0, 0, -1), wall(r.x1, r.z1, r.x1, r.z0, 1, 0), wall(r.x0, r.z0, r.x0, r.z1, -1, 0)];
    for (const w of paredes) {
      if (w.L < 3) continue;
      for (const u of spaced(1.4, w.L - 1.4, 3.1)) {
        const p = lp(w, u, 0, 0.4);
        if (dentro(p.x, p.z, r)) continue;
        const cubre = altoEn(p.x, p.z, r);   // si pega otro bloque más bajo, ventanas solo arriba de él
        for (let f = 0; f < r.pisos; f++) {
          const y0 = f * FH; if (y0 < cubre) continue;
          if (r === frente && w.n.z > 0 && f === 0) win(w, u, 0.9, 2.1, 2.3, { frame: 'white', grid: [3, 3], sash: false, reveal: 'brick', glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
          else win(w, u, y0 + 1.0, 2.3, 1.55, { frame: 'white', grid: [3, 2], sash: false, reveal: 'brick', glass: K.rnd() < .25 ? 'glass' : 'glassOff' });
        }
      }
    }
  }
  // arcos de medio punto en la planta baja del frente (foto prep-1)
  {
    const w = wall(frente.x0, frente.z1, frente.x1, frente.z1, 0, 1);
    for (const u of spaced(1.4, w.L - 1.4, 3.1)) for (let i = 0; i < 10; i++) {
      const a0 = Math.PI * i / 10, a1 = Math.PI * (i + 1) / 10, r = 1.1, cy = 0.9 + 2.3 - 0.05;
      const u0 = u - r * Math.cos(a0), u1 = u - r * Math.cos(a1), y0 = cy + r * Math.sin(a0) * 0.5, y1 = cy + r * Math.sin(a1) * 0.5;
      lbox('stone', w, Math.min(u0, u1), Math.max(u0, u1) + 0.01, Math.min(y0, y1), Math.max(y0, y1) + 0.18, 0, 0.04);
    }
  }
  // entrada con alero blanco (foto prep-b14), en el bloque oeste
  const ow = R[1], ew = wall(ow.x0, ow.z1, ow.x1, ow.z1, 0, 1);
  puerta(wall(R[2].x0, R[2].z1, R[2].x1, R[2].z1, 0, 1), (R[2].x1 - R[2].x0) / 2, 2.4, 2.6, 0, { key: 'glass', reveal: 'stone', vidrio: true });

  for (const r of R) {
    const H = r.pisos * FH;
    cuerpo('brick', r.x0, r.x1, 0, H, r.z0, r.z1);
    for (let f = 1; f <= r.pisos; f++) K.band('stone', r.x0, r.x1, r.z0, r.z1, f * FH - 0.32, f * FH, 0.04);   // losas a la vista
    K.band('stone', r.x0, r.x1, r.z0, r.z1, 0, 0.35, 0.03);
    K.flatTop(r.x0, r.x1, r.z0, r.z1, H, { parapeto: 0.7, wall: 'brick', coping: 'stone' });
  }
  // alero blanco de la entrada del bloque central (frente)
  { const r = R[2], xc = (r.x0 + r.x1) / 2; box('stone', xc - 2.6, xc + 2.6, 2.9, 3.15, r.z1, r.z1 + 1.8); for (const s of [-1, 1]) box('stone', xc + s * 2.4 - 0.1, xc + s * 2.4 + 0.1, 0, 2.9, r.z1 + 1.6, r.z1 + 1.75); }
  // tanques y salidas de escalera en la azotea
  box('brick', R[6].x0 + 2, R[6].x0 + 6, 3 * FH, 3 * FH + 2.6, R[6].z0 + 4, R[6].z0 + 8); K.flatTop(R[6].x0 + 2, R[6].x0 + 6, R[6].z0 + 4, R[6].z0 + 8, 3 * FH + 2.6, { parapeto: 0, coping: 'stone' });
  box('dark', R[5].x0 + 3, R[5].x0 + 5, 3 * FH + 0.7, 3 * FH + 2.0, R[5].z0 + 5, R[5].z0 + 7);

  const edificio = K.armar(scene);

  // ---- entorno ----
  const cx = (R[0].x0 + R[5].x1) / 2;
  K.plano(scene, K.TX.grass, 1400, 1400, cx, 0, 0, 'pasto');
  K.camino(scene, -8, 22, 90, 22, 6, K.TX.asphalt, 'asfalto');
  K.camino(scene, (R[2].x0 + R[2].x1) / 2, R[2].z1, (R[2].x0 + R[2].x1) / 2, 19, 3, K.TX.concrete, 'losa');
  K.camino(scene, R[0].x0, R[0].z1 + 1.5, R[0].x1, R[0].z1 + 1.5, 2, K.TX.concrete, 'losa');
  for (let x = R[0].x0 + 2; x < R[0].x1; x += 7) if (Math.abs(x - (R[2].x0 + R[2].x1) / 2) > 5) K.arbusto(scene, x + K.R(-1, 1), R[0].z1 + 3.4, K.R(.6, 1));
  for (const [x, z, h, r] of [[-8, 14, 13, 7], [10, 30, 14, 8], [42, 31, 12, 7], [78, 16, 15, 8], [84, -6, 12, 6], [48, -20, 10, 6], [4, -24, 13, 7]]) K.arbol(scene, x, z, h, r);
  K.palmera(scene, 54, -14, 13); K.cedro(scene, 66, -26, 14, 4);
  // juegos del patio (foto prep-2): estructura oscura con tobogán
  { const x = 46, z = -12; for (const a of [-1.5, 1.5]) for (const b of [-1.5, 1.5]) box('dark', x + a - .08, x + a + .08, 0, 3.6, z + b - .08, z + b + .08);
    box('wood', x - 1.6, x + 1.6, 1.4, 1.5, z - 1.6, z + 1.6); box('dark', x - 1.6, x + 1.6, 3.5, 3.6, z - 1.6, z + 1.6); }

  return {
    titulo: 'Prep School', edificio,
    sub: 'Armado por código desde la planta baja de Matías (solo el contorno y las cotas) y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [86, 1.7, 46], t: [30, 6, 4], fov: 45, foto: 'prep-1' },
      patio: { nombre: 'El patio', p: [47, 1.7, -58], t: [47, 6, -6], fov: 55, foto: 'prep-b12' },
      dron: { nombre: 'Dron', p: [70, 60, 85], t: [33, 0, -2], fov: 40 },
      entrada: { nombre: 'La entrada', p: [20, 1.7, 40], t: [28, 5, 10], fov: 50, foto: 'prep-b14' },
    },
  };
}
