// Guest House: edificio de tres plantas en volúmenes escalonados.
// Fuentes: contorno del mapa (planta de ~19 × 20 m armada con tres bloques; 3 plantas de 2,8 m) y la foto guesthouse-2
// (guesthouse-1 es un interior y no se usa para la fachada).
// Foto: revoque crema liso, volúmenes de tres pisos a distinta altura con techitos de chapa de poca pendiente, color rojo óxido;
// ventanas chicas casi cuadradas de marco oscuro, algunas más grandes con postigos de enrollar;
// en planta baja del cuerpo central, un frente vidriado con puertas y un alero de chapa a un agua.
// Ejes: x a lo largo del frente, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, spaced } = K;
  K.tono('stucco', { revoque: '#ECE5D6', blender: {} });
  K.M.stucco.userData = { c1: '#E3DBCB', c2: '#F0EADD' };
  K.M.chapa = new THREE.MeshStandardMaterial({ color: 0x9C4A34, roughness: .6, metalness: .35, name: 'chapa', side: THREE.DoubleSide });

  const FH = 2.8;
  const C = [-5.6, 0.4, 2.3, 8.2], HC = 3 * FH + 0.3;     // cuerpo central, adelantado
  const I = [-12.5, -5.6, -1.0, 5.6], HI = 3 * FH;        // volumen izquierdo
  const D = [0.4, 9.2, -0.8, 6.0], HD = 3 * FH + 0.8;     // volumen derecho, el más alto
  const A = [-8.9, 1.9, -10, -1.0], HA = 3 * FH;          // bloque de atrás
  const ventana = (w, u, y, ww = 0.8, hh = 0.75) => win(w, u, y, ww, hh, { frame: 'frame', grid: [2, 1], sash: false, reveal: 'stucco', sill: true, sillKey: 'stucco', blinds: false });
  const grande = (w, u, y) => { win(w, u, y, 1.0, 1.25, { frame: 'frame', grid: [2, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'stucco' }); lbox('white', w, u - 0.55, u + 0.55, y + 1.25, y + 1.55, 0.0, 0.12); };

  // ---- cuerpo central: ventanitas en dos filas arriba, vidriado con alero abajo ----
  { const [x0, x1, z0, z1] = C, fr = wall(x0, z1, x1, z1, 0, 1);
    for (const u of [1.2, 2.9, 4.6]) { ventana(fr, u, FH * 2 + 0.9); ventana(fr, u, FH + 0.9); }
    for (const u of [1.6, 4.4]) puerta(fr, u, 1.9, 2.2, 0.1, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: true });
    cuerpo('stucco', x0, x1, 0, HC, z0, z1, { sinFondo: true });
    gable(x0, x1, z0, z1, HC, 0.7, { eje: 'z', key: 'chapa', wall: 'stucco', ov: 0.35, sinFondo: true });
    // alero de chapa a un agua sobre la planta baja
    const t = add(new THREE.BoxGeometry(x1 - x0 + 0.6, 0.06, 2.0), K.M.chapa, (x0 + x1) / 2, 2.75, z1 + 0.9); t.rotation.x = 0.22;
    for (const x of [x0 + 0.1, x1 - 0.1]) tubo(V(x, 0, z1 + 1.75), V(x, 2.55, z1 + 1.75), 0.05, M.dark);
  }
  // ---- volumen izquierdo ----
  { const [x0, x1, z0, z1] = I, fr = wall(x0, z1, x1, z1, 0, 1), oe = wall(x0, z0, x0, z1, -1, 0), bk = wall(x1, z0, x0, z0, 0, -1);
    for (const y of [0.9, FH + 0.9]) grande(fr, 3.4, y);
    ventana(fr, 3.4, 2 * FH + 1.0, 1.0, 0.9);
    for (const u of [1.5, 4.5]) for (const y of [0.9, FH + 0.9, 2 * FH + 0.9]) ventana(oe, u, y);
    for (const u of [2, 5]) for (const y of [FH + 0.9, 2 * FH + 0.9]) ventana(bk, u, y);
    cuerpo('stucco', x0, x1, 0, HI, z0, z1, { sinEste: true });
    gable(x0, x1, z0, z1, HI, 0.6, { eje: 'z', key: 'chapa', wall: 'stucco', ov: 0.35 });
  }
  // ---- volumen derecho, más alto ----
  { const [x0, x1, z0, z1] = D, fr = wall(x0, z1, x1, z1, 0, 1), es = wall(x1, z1, x1, z0, 1, 0), oe = wall(x0, z0, x0, z1, -1, 0);
    for (const u of [2.0, 3.4]) ventana(fr, u, 2 * FH + 0.8, 0.8, 1.0);
    grande(fr, 2.7, FH + 0.8); ventana(fr, 6.5, 0.9, 1.0, 1.0); ventana(fr, 6.5, FH + 0.9);
    for (const u of [1.8, 4.8]) for (const y of [0.9, FH + 0.9, 2 * FH + 0.9]) ventana(es, u, y);
    for (const y of [FH + 0.9, 2 * FH + 0.9]) ventana(oe, 0.9, y);
    cuerpo('stucco', x0, x1, 0, HD, z0, z1);
    gable(x0, x1, z0, z1, HD, 0.8, { eje: 'z', key: 'chapa', wall: 'stucco', ov: 0.35 });
  }
  // ---- bloque de atrás ----
  { const [x0, x1, z0, z1] = A, bk = wall(x1, z0, x0, z0, 0, -1), oe = wall(x0, z0, x0, z1, -1, 0), es = wall(x1, z1, x1, z0, 1, 0);
    for (const u of spaced(1.2, 9.6, 2.4)) for (const y of [0.9, FH + 0.9, 2 * FH + 0.9]) ventana(bk, u, y, 1.0, 1.0);
    for (const u of [2, 5, 7.5]) for (const y of [0.9, FH + 0.9, 2 * FH + 0.9]) ventana(oe, u, y);
    for (const u of [2, 5]) for (const y of [FH + 0.9, 2 * FH + 0.9]) ventana(es, u, y);
    cuerpo('stucco', x0, x1, 0, HA, z0, z1, { sinFrente: true });
    gable(x0, x1, z0, z1, HA, 1.4, { eje: 'x', key: 'chapa', wall: 'stucco', ov: 0.4 });
  }
  // el bloque central y el derecho cierran contra el de atrás: muro de unión
  box('stucco', I[1], D[0], 0, HC, -1.0, C[2]);
  K.flatTop(I[1], D[0], -1.0, C[2], HC - 0.2, { parapeto: 0.2, wall: 'stucco', coping: 'stucco' });
  // zócalo gris claro y caños de bajada
  for (const b of [C, I, D, A]) K.band('stone', b[0], b[1], b[2], b[3], 0, 0.3, 0.03);
  for (const [x, z, h] of [[C[1] + 0.1, C[3] - 0.3, HC], [I[0] - 0.1, I[3] - 0.2, HI]]) tubo(V(x, 0.1, z), V(x, h, z), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: barranca con escalones de durmientes, cerco de madera, agapantos, coníferas ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(2.6, 0.1, 0.25), M.wood, -16 + i * 0.6, 0.05, 14 + i * 1.4);
  for (const x of spaced(-10, 12, 2.4)) tubo(V(x, 0, 10.8), V(x, 1.0, 10.8), 0.05, M.wood, 6);
  box('wood', -10, 12, 0.85, 0.95, 10.75, 10.85);
  for (const x of spaced(-9, 11, 1.2)) K.arbusto(scene, x + K.R(-.3, .3), 11.8 + K.R(-.3, .3), K.R(.5, .8));
  K.cedro(scene, 11, 10.5, 10, 3.2); K.cedro(scene, 13, 12.5, 7, 2.4);
  K.arbol(scene, 16, 4, 16, 8); K.arbol(scene, -20, -6, 18, 7);

  return {
    titulo: 'Guest House', edificio,
    sub: 'Armada por código desde el contorno del mapa y la foto. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-4, 1.6, 30], t: [-2, 4.5, 0], fov: 52, foto: 'guesthouse-2' },
      esquina: { nombre: 'La esquina', p: [24, 1.6, 20], t: [0, 4, 0], fov: 52 },
      dron: { nombre: 'Dron', p: [-24, 26, 30], t: [-2, 2, -2], fov: 45 },
    },
  };
}
