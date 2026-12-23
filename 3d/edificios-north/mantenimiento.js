// Mantenimiento, North Campus (servicio: no es parada). 20,3 x 6,4 m con galería adelante (17,5 x 4,4) y atrás (3 m).
// Fuentes: plano "9-11 Mantenimiento" (contorno, aberturas exteriores, alturas y pendientes) y satelital (techo verde, lugar y giro).
// Supuestos: color de paredes (el plano dice revoque a la cal) y que el frente mira al camino de servicio.
// Ejes: x a lo largo, +z = frente. Origen = centro del cuerpo cerrado.
export default function ({ K, THREE, scene }) {
  const { M, V, win, muro, contorno, lbox, face, tubo, box } = K, X = 10.15, Z = 3.2, H = t => 4.2 - (t + Z) * .07;   // techo de 7 % que baja hacia el frente
  M.maChapa = new THREE.MeshStandardMaterial({ color: 0x4F7A5C, roughness: .6, metalness: .2, side: THREE.DoubleSide, name: 'maChapa' });
  M.maPared = new THREE.MeshStandardMaterial({ map: K.texRevoque('#E4DFD0'), roughness: .9, side: THREE.DoubleSide, name: 'maPared' });
  const [f, e, t, o] = contorno([[-X, Z], [X, Z], [X, -Z], [-X, -Z]]), b = { frame: 'white', reveal: 'white', sash: false, blinds: false, depth: .1, grid: [2, 1] };
  for (const u of [4.6, 7.5, 9.8, 12.1, 14.4, 17.9]) win(t, u, 1.1, 1.6, 1.1, b); win(f, 18.6, 1.1, 1.1, 1.1, b);
  for (const w of [f, t]) muro('maPared', w, 0, H(w === f ? Z : -Z) - .1);
  for (const [w, s] of [[e, 1], [o, -1]]) { muro('maPared', w, 0, H(Z) - .1); face('maPared', [V(s * X, H(Z) - .1, Z), V(s * X, H(Z) - .1, -Z), V(s * X, H(-Z) - .1, -Z)]); }
  for (const [u, w, h] of [[2.6, 2.1, 2.4], [6, 2.1, 2.4], [10.2, 3.4, 2.6], [15.6, 1, 2.1]]) { lbox('dark', f, u - w / 2, u + w / 2, 0, h, 0, .04); lbox('white', f, u - w / 2 - .08, u + w / 2 + .08, h, h + .08, 0, .06); }
  const g = (z0, y0, z1, y1, x0 = -X - .3, x1 = X + .3) => { for (const d of [0, -.07]) face('maChapa', [V(x0, y0 + d, z0), V(x1, y0 + d, z0), V(x1, y1 + d, z1), V(x0, y1 + d, z1)]); };
  g(-Z - .3, H(-Z - .3), Z + 4.4, H(Z + 4.4)); g(-Z - .2, 3.35, -Z - 3.1, 2.9);
  for (let i = 0; i <= 6; i++) { const x = -X + .2 + i * (2 * X - .4) / 6; tubo(V(x, 0, Z + 4.1), V(x, H(Z + 4.1) - .05, Z + 4.1), .07, 'lead'); box('maPared', x - .1, x + .1, 0, 2.85, -Z - 2.95, -Z - 2.75); }
  box('stone', -X, X, -.05, .1, -Z - 3, Z + 4.4);
  const edificio = K.armar(scene); K.plano(scene, K.TX.grass, 300, 300, 0, 0, -.02, 'pasto');
  return { titulo: 'Mantenimiento', edificio, sub: 'North Campus. Medidas del plano 9-11.', cams: { frente: { nombre: 'Frente', p: [8, 7, 26], t: [0, 1.5, 0], fov: 46 }, atras: { nombre: 'Atrás', p: [-10, 6, -22], t: [0, 1.5, 0], fov: 46 } } };
}
