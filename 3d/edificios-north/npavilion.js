// OG Pavilion (1992) y los vestuarios de al lado, junto a la cancha de los Old Georgians, del lado del Village.
// Fuentes: plano general de 2001 ("O.G. Pav" y "Vestuarios"), satelital (contorno y color de los techos) y tres fotos de 2022 tomadas ahí mismo.
// Ejes: +x a lo largo del frente que mira a la cancha, +z hacia el fondo (arboleda). Origen = esquina del techo de la galería. Giro 0,451.
// Supuestos: alturas (medidas a ojo en las fotos), la cara del fondo y todo lo de los vestuarios menos su techo.
export default function ({ K, THREE, scene }) {
  const { M, V, win, puerta, muro, contorno, face, tubo, box, lbox } = K;
  const mat = (n, c, o = {}) => (M[n] = new THREE.MeshStandardMaterial({ color: c, roughness: .6, side: THREE.DoubleSide, name: n, ...o }));
  mat('ogOliva', 0x8F8B4A, { metalness: .2 }); mat('ogVerde', 0x24493D, { metalness: .2 }); mat('ogMadera', 0x4A3023, { roughness: .85 }); mat('ogToldo', 0x3E6B52); mat('ogAlu', 0x34383C, { metalness: .3 });
  M.ogPared = new THREE.MeshStandardMaterial({ map: K.texRevoque('#F3F1EA'), roughness: .9, side: THREE.DoubleSide, name: 'ogPared' });
  const o = { frame: 'ogAlu', reveal: 'ogPared', sash: false, sill: false, blinds: false, depth: .12, grid: [2, 1] };
  // cuerpo principal: techo de una sola pendiente larga que baja hacia la cancha y sigue como galería
  const Y = z => 2.55 + (z + .3) * .3, Z0 = 2.7, Z1 = 8.4, X = 10.5;
  const S = [K.pared(X, Z0, 0, Z0), K.pared(0, Z0, 0, Z1), K.pared(0, Z1, X, Z1), K.pared(X, Z1, X, Z0)], [fr, iz, fo, de] = S;   // normales hacia afuera
  win(fr, 1.7, .5, 1.9, 1.7, o); win(fr, 8.6, .5, 2.1, 1.7, o); puerta(fr, 4.3, 1.8, 2.15, .05, { key: 'glassOff', reveal: 'ogPared', depth: .12, vidrio: false }); win(fr, 6.4, .05, 1.6, 2.15, o);
  for (const u of [3.4, 4.27, 5.14]) lbox('ogAlu', fr, u, u + .06, .05, 2.2, -.1, 0);
  puerta(iz, 3.4, .9, 2.1, .05, { key: 'white', reveal: 'ogPared', depth: .1 }); lbox('ogToldo', iz, 2.7, 4.1, 2.35, 2.42, 0, .9);
  for (const w of [fr, fo]) muro('ogPared', w, 0, w === fr ? Y(Z0) : Y(Z1));
  for (const w of [iz, de]) { muro('ogPared', w, 0, Y(Z0)); const p = (z, y) => V(w.o.x, y, z); face('ogPared', w === iz ? [p(Z0, Y(Z0)), p(Z1, Y(Z0)), p(Z1, Y(Z1))] : [p(Z1, Y(Z0)), p(Z0, Y(Z0)), p(Z1, Y(Z1))]); }
  const techo = (k, a, b, c, d, g = .14) => { face(k, [a, b, c, d]); const q = v => v.clone().add(V(0, -g, 0)), P = [a, b, c, d]; face('ogMadera', [q(d), q(c), q(b), q(a)]); P.forEach((v, i) => { const w = P[(i + 1) % 4]; face(k, [v, w, q(w), q(v)]); }); };
  techo('ogOliva', V(-.35, Y(-.3), -.3), V(-.35, Y(Z1 + .2), Z1 + .2), V(X + .35, Y(Z1 + .2), Z1 + .2), V(X + .35, Y(-.3), -.3));
  for (let x = 0; x <= X; x += .75) tubo(V(x, Y(-.3) + .02, -.3), V(x, Y(Z1 + .2) + .02, Z1 + .2), .025, 'ogOliva', 4);
  for (const x of [.1, 2.7, 5.25, 7.8, X - .1]) { box('ogMadera', x - .11, x + .11, 0, Y(.2) - .1, .1, .32); tubo(V(x, Y(.2) - .2, .2), V(x, Y(Z0) - .2, Z0), .07, 'ogMadera', 5); } box('ogMadera', -.2, X + .2, Y(.2) - .32, Y(.2) - .12, .12, .3);
  box('ogPared', 0, 2.7, 0, 6.1, Z1, Z1 + 2.7); box('stone', -.06, 2.76, 6.1, 6.2, Z1 - .06, Z1 + 2.76); tubo(V(.5, 6.1, Z1 + 1.9), V(.5, 7, Z1 + 1.9), .1, 'lead');   // bloque alto del fondo, con el tanque
  // ala baja a dos aguas
  { const x0 = 2.9, x1 = 17.5, z0 = Z1 - 3.4, z1 = 11.6, H = 2.6, C = 3.95, zm = (z0 + z1) / 2, a = K.pared(x1, z0, X, z0), b = K.pared(x1, z1, x1, z0), c = K.pared(x0, z1, x1, z1);
    puerta(a, a.L - 1.1, .9, 2.1, .05, { key: 'white', reveal: 'ogPared', depth: .1 }); lbox('ogToldo', a, a.L - 1.8, a.L - .4, 2.3, 2.37, 0, .8); win(a, 1.2, .95, .9, 1.2, { ...o, grid: [1, 1] }); win(a, 3.7, .95, 1.6, 1.2, o);
    win(b, 1.9, .95, 1.5, 1.2, o); win(b, 4.8, .95, 1.1, 1.2, o); for (const u of [2.5, 6, 9.5, 12.8]) win(c, u, .95, 1.4, 1.2, o);
    for (const w of [a, b, c]) muro('ogPared', w, 0, H); face('ogPared', [V(x1, H, z1), V(x1, H, z0), V(x1, C, zm)]);
    face('ogOliva', [V(X, H - .1, z0 - .3), V(X, C + .06, zm), V(x1 + .35, C + .06, zm), V(x1 + .35, H - .1, z0 - .3)]); face('ogOliva', [V(x1 + .35, H - .1, z1 + .3), V(x1 + .35, C + .06, zm), V(x0, C + .06, zm), V(x0, H - .1, z1 + .3)]); }
  // vestuarios: techo verde oscuro a cuatro aguas
  { const x0 = -14.1, x1 = -4.9, z0 = -1.9, z1 = 12.6, H = 2.6, C = 4.4, e = .4, xm = (x0 + x1) / 2, r = 4.4, W = contorno([[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);
    puerta(W[2], 3, .95, 2.05, .02, { key: 'ogVerde', reveal: 'ogPared', depth: .1 }); puerta(W[2], 6.4, .95, 2.05, .02, { key: 'ogVerde', reveal: 'ogPared', depth: .1 }); for (const w of [W[1], W[3]]) for (const u of [2, 5, 9, 12]) win(w, u, 1.7, 1.2, .5, { ...o, grid: [2, 1] });
    for (const w of W) muro('ogPared', w, 0, H);
    const A = V(x0 - e, H, z0 - e), B = V(x1 + e, H, z0 - e), Cc = V(x1 + e, H, z1 + e), D = V(x0 - e, H, z1 + e), p = V(xm, C, z0 + r), q = V(xm, C, z1 - r); face('ogVerde', [A, p, B]); face('ogVerde', [B, p, q, Cc]); face('ogVerde', [Cc, q, D]); face('ogVerde', [D, q, p, A]); }
  const edificio = K.armar(scene); K.plano(scene, K.TX.grass, 300, 300, 0, 0, -.02, 'pasto');
  return { titulo: 'OG Pavilion', edificio, sub: 'North Campus, lado del Village. Plano de 2001, satelital y fotos de 2022.', cams: { cancha: { nombre: 'Desde la cancha', p: [-9, 2.4, -14], t: [5, 2, 4], fov: 50 }, este: { nombre: 'Ala baja', p: [27, 1.8, -5], t: [10, 2, 6], fov: 50 }, aerea: { nombre: 'Aérea', p: [6, 34, -30], t: [1, 0, 5], fov: 46 } } };
}
