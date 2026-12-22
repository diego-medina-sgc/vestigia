// Comedor: edificio de una planta de ladrillo con techo plano.
// Fuentes: contorno del mapa (cuerpo de ~22 × 15 m, 4,6 m de alto, techo plano; detrás un bloque grande de servicio)
// y fotos comedor-b6 y comedor-b9.
// Fotos: ladrillo rojo, ventanales altos de marco blanco con banderolas (las hojas de arriba que se abren), zócalo de ladrillo
// pintado de rojo, cuerpo de entrada más bajo con galería de columnas blancas y alero plano, borde blanco en el techo.
// Ejes: x a lo largo del frente largo, z hacia la calle.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo, spaced } = K;
  K.tono('brick', { ladrillo: ['#9E4A36', '#8F422F', '#AA5540', '#853B2B', '#B35E47', '#97473A'], mortero: '#BDAF9C', blender: { c1: '#933F2E', c2: '#A84F3A', v0: '#7A3426', v1: '#B5604A', mortero: '#B8AA96' } });

  const A = [-8, 14, -15, 0];            // salón (x0 x1 z0 z1)
  const E = [-15, -8, -7, -1.2];          // cuerpo de entrada, más bajo
  const S = [-8, 14, -32, -15];           // cocina y servicio, atrás
  const H = 5.0, HE = 3.6;
  const fr = wall(A[0], A[3], A[1], A[3], 0, 1);
  for (const u of spaced(1.0, 21, 3.6)) {
    win(fr, u, 0.95, 2.3, 3.2, { frame: 'white', grid: [3, 4], sash: false, reveal: 'brick', sill: true, sillKey: 'white', glass: K.rnd() < .35 ? 'glass' : 'glassOff' });
    lbox('white', fr, u - 1.27, u + 1.27, 4.15, 4.3, 0, 0.05);
  }
  for (const [w, n] of [[wall(A[1], A[3], A[1], A[2], 1, 0), 4], [wall(A[1], A[2], A[0], A[2], 0, -1), 0]]) for (const u of spaced(1.2, w.L - 1.2, 3.6).slice(0, n)) win(w, u, 0.95, 2.3, 3.2, { frame: 'white', grid: [3, 4], sash: false, reveal: 'brick', sill: true, sillKey: 'white' });
  const fe = wall(E[0], E[3], E[1], E[3], 0, 1), oe = wall(E[0], E[2], E[0], E[3], -1, 0);
  puerta(fe, 3.4, 1.6, 2.4, 0.3, { key: 'wood', reveal: 'white', depth: 0.25, vidrio: true });
  win(oe, 2.8, 1.1, 1.2, 1.4, { frame: 'white', grid: [2, 2], sash: false, reveal: 'brick', sill: true, sillKey: 'white' });

  cuerpo('brick', A[0], A[1], 0, H, A[2], A[3]);
  cuerpo('brick', E[0], E[1], 0, HE, E[2], E[3]);
  cuerpo('brick', S[0], S[1], 0, 4.2, S[2], S[3]);
  const zocalo = new THREE.MeshStandardMaterial({ color: 0xA23B2E, roughness: .7, name: 'zocalo', side: THREE.DoubleSide }); K.M.zocalo = zocalo;
  for (const b of [A, E]) box('zocalo', b[0] - 0.04, b[1] + 0.04, 0, 0.32, b[2] - 0.04, b[3] + 0.04);
  for (const [b, h] of [[A, H], [E, HE], [S, 4.2]]) {
    K.flatTop(b[0], b[1], b[2], b[3], h, { parapeto: 0.35, wall: 'brick', coping: 'white' });
    box('white', b[0] - 0.08, b[1] + 0.08, h + 0.2, h + 0.45, b[2] - 0.08, b[3] + 0.08);
  }
  // galería de la entrada: alero plano blanco sobre dos columnas
  { const xc = E[0] + 3.4, z = E[3];
    box('white', xc - 2.0, xc + 2.0, 2.85, 3.15, z, z + 2.0);
    for (const s of [-1, 1]) { tubo(V(xc + s * 1.7, 0.3, z + 1.75), V(xc + s * 1.7, 2.85, z + 1.75), 0.15, M.white, 14); box('white', xc + s * 1.7 - 0.22, xc + s * 1.7 + 0.22, 0, 0.3, z + 1.53, z + 1.97); }
    box('zocalo', xc - 2.1, xc + 2.1, 0, 0.3, z, z + 2.1);
  }
  // linterna con techito sobre el salón (se ve atrás en las fotos)
  box('white', 9, 11, H + 0.45, H + 2.3, -10, -8); { const r = add(new THREE.ConeGeometry(1.7, 1.2, 4), M.dark, 10, H + 2.9, -9); r.rotation.y = Math.PI / 4; }
  for (const x of [A[0] + 0.25, A[1] - 0.25]) tubo(V(x, 0.1, A[3] + 0.1), V(x, H, A[3] + 0.1), 0.05, M.white);

  const edificio = K.armar(scene);

  // ---- entorno: playa de estacionamiento con senda peatonal y conos (fotos) ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.asphalt, 60, 22, 0, 11, 0.02, 'asfalto');
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(3.2, 0.01, 0.45), M.white, -10, 0.035, 4 + i * 0.9);
  for (const x of [-6, -3, 0, 3, 6]) add(new THREE.ConeGeometry(0.17, 0.7, 10), new THREE.MeshStandardMaterial({ color: 0xF26A1B, roughness: .6, name: 'cono' }), x, 0.35, 2.5);
  K.cedro(scene, 20, -4, 16, 5); K.arbol(scene, -24, -12, 14, 7); K.cedro(scene, -30, -14, 12, 4);

  return {
    titulo: 'Comedor', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-22, 1.6, 20], t: [0, 2.5, -4], fov: 52, foto: 'comedor-b6' },
      entrada: { nombre: 'La entrada', p: [-26, 1.6, 9], t: [-6, 2.5, -4], fov: 52, foto: 'comedor-b9' },
      dron: { nombre: 'Dron', p: [20, 26, 30], t: [0, 2, -10], fov: 45 },
    },
  };
}
