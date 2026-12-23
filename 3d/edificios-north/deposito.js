// Depósito del fondo, sobre Perito Moreno, North Campus. Servicio: no es parada.
// Fuentes: plano "Depósito" (cuerpo de 6,01 x 10,00 m con losa plana a 4,40 y portón de chapa; cobertizo de 5,20 x 4,50 con techo de chapa a 2,70) y
// satelital (techo blanco entre los árboles, para el lugar).
// Supuestos: hacia qué lado mira el portón y el giro (paralelo a Perito Moreno).  Ejes: +z = frente. Origen = centro del cuerpo.
export default function ({ K, THREE, scene }) {
  const { M, win, puerta, muro, contorno, face, V, tubo, box, azotea } = K, p = [[-3, 5], [3, 5], [3, -5], [-3, -5]];
  M.dpPared = new THREE.MeshStandardMaterial({ map: K.texRevoque('#E9E5DA'), roughness: .9, side: THREE.DoubleSide, name: 'dpPared' }); M.dpChapa = new THREE.MeshStandardMaterial({ color: 0x8A9294, roughness: .5, metalness: .35, side: THREE.DoubleSide, name: 'dpChapa' });
  const w = contorno(p); puerta(w[0], 3, 3, 2.6, .1, { key: 'dpChapa', reveal: 'white', depth: .1, vidrio: false });
  for (const u of [1.6, 4.9, 8.2]) win(w[1], u, 2.6, 1, .8, { frame: 'white', reveal: 'white', sash: false, blinds: false, depth: .12, grid: [2, 1] });
  for (const q of w) muro('dpPared', q, 0, 4.1); azotea('dpPared', p, 4.1, .3, { piso: 'white' });
  face('dpChapa', [V(3.6, 2.75, 5), V(8.8, 2.75, 5), V(8.8, 2.6, .5), V(3.6, 2.6, .5)]); for (const x of [3.75, 8.65]) for (const z of [4.85, .65]) tubo(V(x, 0, z), V(x, 2.65, z), .09, 'white');
  box('stone', 3.6, 8.8, -.05, .08, .5, 5);
  const edificio = K.armar(scene); K.plano(scene, K.TX.grass, 300, 300, 0, 0, -.02, 'pasto');
  return { titulo: 'Depósito', edificio, sub: 'North Campus. Medidas del plano de Depósito.', cams: { frente: { nombre: 'Frente', p: [12, 6, 17], t: [2, 1.8, 0], fov: 46 } } };
}
