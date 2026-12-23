// Vivienda del casero, junto a la entrada de Don Bosco, North Campus. Casa de personal: con detalle pero nunca es parada.
// Fuentes: plano "11-11 Vivienda Casero" (contorno, aberturas exteriores, alturas y techos), plano general 2025 (lugar y giro) y satelital (techo verde).
// Supuesto: el color de las paredes (el plano dice revoque a la cal).
// Ejes: x a lo largo del frente, +z = frente (al camino). Origen = esquina este del frente.
export default function ({ K, THREE, scene }) {
  const { M, V, win, puerta, muro, contorno, face, tubo, box } = K, b = { frame: 'white', reveal: 'white', sash: false, blinds: false, depth: .12, grid: [2, 1] };
  M.vvChapa = new THREE.MeshStandardMaterial({ color: 0x4F7A5E, roughness: .5, metalness: .25, side: THREE.DoubleSide, name: 'vvChapa' });
  M.vvPared = new THREE.MeshStandardMaterial({ map: K.texRevoque('#EFEADD'), roughness: .9, side: THREE.DoubleSide, name: 'vvPared' });
  // cuerpo principal (9,29 x 6,70, con el frente de la derecha 1 m más atrás) y dormitorio de atrás (4,00 x 4,25)
  const w = contorno([[0, 0], [4.5, 0], [4.5, -1], [9.29, -1], [9.29, -6.7], [4, -6.7], [4, -10.95], [0, -10.95]]);
  win(w[0], 2.1, 1.1, 1.25, .85, b); win(w[2], 2.4, 1.1, 2.2, .85, b); win(w[7], 1.6, 1.1, 1.2, .85, b); win(w[7], 6.4, 1.1, 1.4, 1.1, b); win(w[5], 2.1, 1.1, 1.2, .85, b); puerta(w[4], 3.6, .85, 2.05, .1, { key: 'wood', reveal: 'white', depth: .12 });
  for (const q of w) muro('vvPared', q, 0, 3.45);
  // techo a dos aguas de chapa verde entre dos piñones que sobresalen
  const R = 4.94, zc = -3.35, ea = 3.45;
  face('vvChapa', [V(0, ea - .1, .35), V(9.29, ea - .1, .35), V(9.29, R, zc), V(0, R, zc)]); face('vvChapa', [V(9.29, ea - .1, -7.05), V(0, ea - .1, -7.05), V(0, R, zc), V(9.29, R, zc)]);
  const pinon = (x, z0, z1, zr, y0, yr) => { for (const s of [0, .26]) face('vvPared', [V(x + s, y0, z0), V(x + s, y0, z1), V(x + s, yr, zr)]); for (const [a, c] of [[z0, zr], [z1, zr]]) face('vvPared', [V(x, a === zr ? yr : y0, a), V(x + .26, a === zr ? yr : y0, a), V(x + .26, yr, c), V(x, yr, c)]); };
  pinon(-.13, .1, -6.8, zc, ea, 5.12); pinon(9.16, .1, -6.8, zc, ea, 5.12);
  // techo del dormitorio: cumbrera hacia el fondo
  face('vvChapa', [V(-.35, 3.35, -11.3), V(-.35, 3.35, -5), V(2, 4.4, -5), V(2, 4.4, -11.3)]); face('vvChapa', [V(4.35, 3.35, -5), V(4.35, 3.35, -11.3), V(2, 4.4, -11.3), V(2, 4.4, -5)]); face('vvPared', [V(0, 3.45, -10.95), V(4, 3.45, -10.95), V(2, 4.3, -10.95)]);
  // estar con parrilla (3,34 x 4,70), más bajo
  const c = contorno([[9.29, -1.35], [12.63, -1.35], [12.63, -6.05], [9.29, -6.05]]); puerta(c[0], .75, .85, 2.05, .1, { key: 'wood', reveal: 'white', depth: .12 }); win(c[0], 2.3, 1.1, 1.2, .85, b);
  for (const q of c) muro('vvPared', q, 0, 3.1);
  face('vvChapa', [V(9.29, 3, -.4), V(12.63, 3, -.4), V(12.63, 4, -4.3), V(9.29, 4, -4.3)]); face('vvChapa', [V(12.63, 3.4, -6.4), V(9.29, 3.4, -6.4), V(9.29, 4, -4.3), V(12.63, 4, -4.3)]); pinon(12.5, -1.2, -6.2, -4.3, 3, 4.25);
  box('vvPared', 10.7, 11.3, 3.6, 5.1, -5.2, -4.6);
  // galería de atrás, con dos postes
  face('vvChapa', [V(7.9, 3.2, -6.05), V(12.7, 3.2, -6.05), V(12.7, 2.45, -12.3), V(7.9, 2.45, -12.3)]); for (const x of [8.1, 12.45]) tubo(V(x, 0, -11.9), V(x, 2.45, -11.9), .07, 'white');
  box('stone', -.2, 12.8, -.05, .08, -12.2, .8);
  const edificio = K.armar(scene); K.plano(scene, K.TX.grass, 300, 300, 0, 0, -.02, 'pasto');
  return { titulo: 'Vivienda', edificio, sub: 'North Campus. Medidas del plano 11-11.', cams: { frente: { nombre: 'Frente', p: [9, 5, 15], t: [6, 1.5, -4], fov: 46 }, atras: { nombre: 'Atrás', p: [20, 8, -24], t: [6, 1.5, -5], fov: 46 } } };
}
