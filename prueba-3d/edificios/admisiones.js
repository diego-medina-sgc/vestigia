// Admisiones: casa de dos plantas de estilo italianizante.
// Fuentes: contorno del mapa (11,8 × 8,7 m, 7,2 m de alto) y fotos admisiones-1, -b10, -b11.
// Fotos: revoque blanco, esquinas con sillares de ladrillo (quoins: bloques alternados en las aristas), ventanas con marco de ladrillo
// y persianas verdes, en planta baja arcos de medio punto con clave sobre puerta y ventana, cornisa y remate plano.
// Ejes: x a lo largo del frente, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo } = K;
  K.tono('stucco', { revoque: '#F3F1EB', blender: {} });
  K.M.stucco.userData = { c1: '#E9E6DE', c2: '#F6F4EF' };
  K.tono('brick', { ladrillo: ['#B07A62', '#A36F58', '#BC8870', '#986650', '#C2907A', '#A8735C'], mortero: '#CDBFAE', blender: { c1: '#A56F57', c2: '#B9846B', v0: '#8E5E49', v1: '#C4937B', mortero: '#C8BAA8' } });

  const W = 8.9, Dp = 8.7, x0 = -W / 2, x1 = W / 2, z0 = -Dp / 2, z1 = Dp / 2, H = 7.0, P1 = 3.5;
  const paredes = { fr: wall(x0, z1, x1, z1, 0, 1), bk: wall(x1, z0, x0, z0, 0, -1), e: wall(x1, z1, x1, z0, 1, 0), o: wall(x0, z0, x0, z1, -1, 0) };
  const ventana = (w, u, y, h, persiana = true) => {
    win(w, u, y, 1.1, h, { frame: 'white', grid: [2, 3], sash: true, reveal: 'stucco', sill: true, sillKey: 'brick', glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    lbox('brick', w, u - 0.75, u + 0.75, y + h, y + h + 0.22, 0, 0.05);           // dintel de ladrillo
    for (const s of [-1, 1]) { lbox('brick', w, u + s * 0.55 - 0.1, u + s * 0.55 + 0.1, y, y + h, 0, 0.04); if (persiana) lbox('shutter', w, s < 0 ? u - 1.15 : u + 0.62, s < 0 ? u - 0.62 : u + 1.15, y, y + h, 0.02, 0.07); }
  };
  const arco = (w, u, top, ancho) => {   // medio punto con clave
    for (let i = 0; i < 10; i++) { const a0 = Math.PI * i / 10, a1 = Math.PI * (i + 1) / 10, r = ancho / 2 + 0.12;
      const u0 = u - r * Math.cos(a0), u1 = u - r * Math.cos(a1), y0 = top + r * Math.sin(a0), y1 = top + r * Math.sin(a1);
      lbox('brick', w, Math.min(u0, u1), Math.max(u0, u1) + 0.01, Math.min(y0, y1), Math.max(y0, y1) + 0.12, 0, 0.06); }
    lbox('brick', w, u - 0.13, u + 0.13, top + ancho / 2, top + ancho / 2 + 0.38, 0, 0.09);
    for (let i = 0; i < 8; i++) { const a0 = Math.PI * i / 8, a1 = Math.PI * (i + 1) / 8, r = ancho / 2 - 0.02; lbox('glassOff', w, u - r * Math.cos(a0), u - r * Math.cos(a1), top, top + r * Math.min(Math.sin(a0), Math.sin(a1)) + 0.02, 0.0, 0.02); }
  };
  // frente: planta baja puerta + ventana en arco; planta alta dos ventanas
  const fr = paredes.fr;
  puerta(fr, 2.7, 1.0, 2.35, 0.3, { key: 'white', reveal: 'stucco', depth: 0.25, vidrio: true }); arco(fr, 2.7, 2.65, 1.0);
  win(fr, 6.2, 0.9, 1.1, 1.75, { frame: 'white', grid: [2, 3], sash: true, reveal: 'stucco', sill: true, sillKey: 'brick' }); arco(fr, 6.2, 2.65, 1.1);
  for (const s of [-1, 1]) lbox('shutter', fr, s < 0 ? 6.2 - 1.15 : 6.2 + 0.62, s < 0 ? 6.2 - 0.62 : 6.2 + 1.15, 0.9, 2.65, 0.02, 0.07);
  ventana(fr, 2.7, 4.3, 1.7); ventana(fr, 6.2, 4.3, 1.7);
  for (const [w, us] of [[paredes.e, [1.8, 4.35, 6.9]], [paredes.o, [2.2, 6.5]], [paredes.bk, [2.4, 6.5]]]) for (const u of us) { ventana(w, u, 0.9, 1.7); ventana(w, u, 4.3, 1.7); }

  cuerpo('stucco', x0, x1, 0, H, z0, z1);
  K.band('brick', x0, x1, z0, z1, 0, 0.5, 0.05);                                       // zócalo
  K.band('brick', x0, x1, z0, z1, P1, P1 + 0.12, 0.03);                                // línea de entrepiso
  // sillares de esquina alternados (quoins)
  for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) for (let i = 0, y = 0.5; y < H - 0.3; i++, y += 0.32) {
    const L = i % 2 ? 0.45 : 0.7, sx = cx < 0 ? 1 : -1, sz = cz < 0 ? 1 : -1;
    box('brick', Math.min(cx, cx + sx * L), Math.max(cx, cx + sx * L), y, y + 0.28, cz - (sz > 0 ? 0.05 : -0.0) - (sz < 0 ? 0 : 0), cz + (sz > 0 ? 0 : 0));
    box('brick', cx - 0.05, cx + 0.05, y, y + 0.28, Math.min(cz, cz + sz * (i % 2 ? 0.7 : 0.45)), Math.max(cz, cz + sz * (i % 2 ? 0.7 : 0.45)));
    box('brick', Math.min(cx, cx + sx * L), Math.max(cx, cx + sx * L), y, y + 0.28, cz - 0.05, cz + 0.05);
  }
  // cornisa y remate
  box('stucco', x0 - 0.35, x1 + 0.35, H, H + 0.25, z0 - 0.35, z1 + 0.35);
  box('brick', x0 - 0.2, x1 + 0.2, H - 0.3, H, z0 - 0.2, z1 + 0.2);
  K.flatTop(x0 - 0.1, x1 + 0.1, z0 - 0.1, z1 + 0.1, H + 0.25, { parapeto: 0.55, wall: 'stucco', coping: 'stucco' });
  box('stucco', x1 - 2.2, x1 - 1.5, H + 0.8, H + 1.7, z0 + 1.2, z0 + 1.9);              // chimenea
  tubo(V(x1 - 0.5, H + 0.8, z0 + 1.5), V(x1 - 0.5, H + 2.4, z0 + 1.5), 0.03, M.dark);    // antena
  // anexo bajo atrás a la izquierda (foto b11)
  cuerpo('stucco', x0 - 7, x0, 0, 3.4, z0 - 1, z1 - 2.5);
  K.flatTop(x0 - 7, x0, z0 - 1, z1 - 2.5, 3.4, { parapeto: 0.3, wall: 'stucco', coping: 'stucco' });

  const edificio = K.armar(scene);

  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, 1.6 + x0 - 0.3 + 1.1, z1, 1.6 + x0 - 0.3 + 1.1, z1 + 12, 1.3, K.TX.pave, 'adoquin');
  K.camino(scene, -30, z1 + 12, 30, z1 + 12, 6, K.TX.asphalt, 'asfalto');
  for (const x of [-0.5, 3.6]) { add(new THREE.BoxGeometry(1.5, 0.06, 0.45), M.wood, x, 0.45, z1 + 0.8); add(new THREE.BoxGeometry(1.5, 0.45, 0.06), M.wood, x, 0.75, z1 + 0.6); }
  for (const [x, z, r] of [[-3.8, z1 + 0.9, .7], [4.6, z1 + 0.8, .6]]) K.arbusto(scene, x, z, r);
  K.palmera(scene, -9, 3, 14); K.cedro(scene, -15, 6, 14, 4); K.arbol(scene, 13, 2, 12, 6); K.arbol(scene, 6, -14, 14, 8);

  return {
    titulo: 'Admisiones', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [0, 1.6, 24], t: [0, 4, 0], fov: 50, foto: 'admisiones-b11' },
      esquina: { nombre: 'La esquina', p: [-13, 1.6, 17], t: [1, 4, 0], fov: 55, foto: 'admisiones-b10' },
      dron: { nombre: 'Dron', p: [16, 18, 22], t: [0, 3, 0], fov: 45 },
    },
  };
}
