// Pavilion: pabellón deportivo de madera, de una planta.
// Fuentes: contorno del mapa (12,9 × 9,7 m, alero 3,4 m, techo a cuatro aguas de 2,7 m) y fotos pavilion-1, -b21, -b24.
// Fotos: paredes de tablas de madera horizontales pintadas color crema, galería al frente con postes de madera oscura,
// puerta doble de madera, ventanas de marco de madera con muchos vidrios, techo de chapa rojo oxidado a cuatro aguas que cubre la galería.
// Ejes: x a lo largo del frente, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, hip, win, puerta, add, tubo } = K;
  // tablas: textura de "revoque" con líneas horizontales (se dibuja una propia)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#EDE6D2'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(90,75,50,.35)'; g.fillRect(0, y, 256, 2); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, y + 2, 256, 1); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,100,70,${Math.random() * .05})`; g.fillRect(Math.random() * 256, Math.random() * 256, 6, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.userData = { m: 2.4 }; t.repeat.set(1 / 2.4, 1 / 2.4);
  K.M.stucco = new THREE.MeshStandardMaterial({ map: t, roughness: .8, name: 'tablas', side: THREE.DoubleSide });
  K.M.roof = new THREE.MeshStandardMaterial({ color: 0x8E3B2A, roughness: .55, metalness: .35, name: 'chapa', side: THREE.DoubleSide });
  K.M.frame.color.set('#5A3522');

  const W = 12.4, Dp = 7.2, x0 = -W / 2, x1 = W / 2, z0 = -Dp / 2, z1 = Dp / 2, H = 3.1, GAL = 2.4;
  const fr = wall(x0, z1, x1, z1, 0, 1);
  const op = { frame: 'frame', grid: [3, 3], sash: false, reveal: 'frame', sill: true, sillKey: 'frame' };
  puerta(fr, W / 2, 1.7, 2.3, 0.35, { key: 'wood', reveal: 'frame', depth: 0.18 });
  for (const u of [2.4, W - 2.4]) win(fr, u, 0.95, 1.6, 1.4, { ...op, glass: 'glassOff' });
  for (const [w, us] of [[wall(x1, z1, x1, z0, 1, 0), [2.2, 5.0]], [wall(x0, z0, x0, z1, -1, 0), [3.6]], [wall(x1, z0, x0, z0, 0, -1), [3, 6.2, 9.4]]]) for (const u of us) win(w, u, 0.95, 1.4, 1.3, { ...op });
  cuerpo('stucco', x0, x1, 0, H, z0, z1);
  box('frame', x0 - 0.05, x1 + 0.05, 0, 0.35, z0 - 0.05, z1 + 0.05);
  // galería: piso de baldosa, postes, viga
  box('stone', x0 - 0.3, x1 + 0.3, 0, 0.35, z1, z1 + GAL);
  for (let i = 0; i < 3; i++) box('stone', -1.4, 1.4, 0, 0.12 * (3 - i) - 0.01, z1 + GAL + i * 0.3, z1 + GAL + (i + 1) * 0.3);
  for (const x of [x0 - 0.1, x0 + 3.9, -0.9, 0.9, x1 - 3.9, x1 + 0.1]) box('frame', x - 0.11, x + 0.11, 0.35, H, z1 + GAL - 0.3, z1 + GAL - 0.08);
  box('frame', x0 - 0.2, x1 + 0.2, H - 0.25, H, z1 + GAL - 0.32, z1 + GAL - 0.06);
  // techo de chapa a cuatro aguas que cubre la galería
  hip(x0, x1, z0, z1 + GAL - 0.2, H, 2.7, 0.55);
  // carteles y tachos (fotos)
  box('wood', x1 - 0.1, x1 + 0.6, 0.35, 1.6, z1 + GAL + 0.6, z1 + GAL + 0.68);
  const edificio = K.armar(scene);

  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -30, z1 + GAL + 4, 30, z1 + GAL + 4, 5, K.TX.asphalt, 'asfalto');
  for (const [x, z, r] of [[-4.5, z1 + GAL + 1, .9], [-2.8, z1 + GAL + 0.9, .6], [3.5, z1 + GAL + 1, .7]]) K.arbusto(scene, x, z, r);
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
