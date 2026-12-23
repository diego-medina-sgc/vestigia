// Casita del fondo (en el plano figura como "Guardería"), junto a Don Bosco y Perito Moreno, North Campus. No es parada.
// Fuentes: plano "7-11 Guardería" (silueta 11 x 8,8 m, techo a dos aguas de chapa al 30 %, cumbrera a 4,6 m, galería al frente) y la
// implantación general para el lugar. En el satelital la tapan los árboles.
// Supuestos: que sea este contorno del plano general, hacia dónde mira y los colores.
export default function ({ K, THREE, scene }) {
  const { M, V, win, puerta, muro, contorno, face, tubo, box } = K, X = 5.5, Z0 = -4.4, Z = 2.6, Z1 = 4.4, H = 2.9, C = 4.5;
  M.csChapa = new THREE.MeshStandardMaterial({ color: 0x7E8A8C, roughness: .5, metalness: .3, side: THREE.DoubleSide, name: 'csChapa' });
  M.csPared = new THREE.MeshStandardMaterial({ map: K.texRevoque('#EDE8DA'), roughness: .9, side: THREE.DoubleSide, name: 'csPared' });
  const [f, e, t, o] = contorno([[-X, Z], [X, Z], [X, Z0], [-X, Z0]]), b = { frame: 'white', reveal: 'white', sash: false, blinds: false, depth: .12, grid: [2, 1] };
  win(f, 2.4, 1, 1.6, 1.15, b); win(f, 8.8, 1, 1.6, 1.15, b); puerta(f, 5.5, 1, 2.05, .02, { key: 'wood', reveal: 'white', depth: .12 });
  win(e, 3.4, 1, 1.4, 1.1, b); win(o, 3.4, 1, 1.4, 1.1, b); win(t, 2.6, 1, 1.4, 1.1, b); win(t, 8, 1, 1.2, .8, b);
  for (const w of [f, e, t, o]) muro('csPared', w, 0, H);
  for (const s of [-1, 1]) { face('csPared', [V(s * X, H, Z), V(s * X, H, Z0), V(s * X, C - .55, Z0 / 2 + Z / 2)]);
    face('csChapa', [V(-X - .4, 2.72, s * (Z1 + .4)), V(X + .4, 2.72, s * (Z1 + .4)), V(X + .4, C, 0), V(-X - .4, C, 0)]); }
  for (const x of [-X + .1, -1.8, 1.8, X - .1]) tubo(V(x, 0, Z1 - .1), V(x, 2.85, Z1 - .1), .08, 'white');
  box('stone', -X, X, -.05, .1, Z, Z1);
  const edificio = K.armar(scene); K.plano(scene, K.TX.grass, 300, 300, 0, 0, -.02, 'pasto');
  return { titulo: 'Casita', edificio, sub: 'North Campus. Medidas del plano 7-11.', cams: { frente: { nombre: 'Frente', p: [7, 4, 18], t: [0, 1.5, 0], fov: 46 }, atras: { nombre: 'Atrás', p: [-9, 6, -15], t: [0, 1.5, 0], fov: 46 } } };
}
