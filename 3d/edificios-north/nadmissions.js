// Admissions (casita de techo oscuro) y Marketing & Alumni (la angosta), junto a la rotonda, North Campus.
// Fuentes: solo el satelital (contorno, cumbrera y color de los techos) y la ubicación dada por Diego (18/12).
// Supuestos (NO hay foto ni plano): alturas, paredes blancas, ventanas, puertas y aleros. Rehacer cuando haya fotos.
// Ejes: los del mapa (giro 0). Origen = centro de la casita de Admissions (-213,2; 103,6).
export default function ({ K, THREE, scene }) {
  const { M, V, puerta, win, muro, contorno, lbox, face } = K;
  M.naChapa = new THREE.MeshStandardMaterial({ color: 0x35383C, roughness: .5, metalness: .3, side: THREE.DoubleSide, name: 'naChapa' });
  M.naPared = new THREE.MeshStandardMaterial({ map: K.texRevoque('#EFEBE0'), roughness: .9, side: THREE.DoubleSide, name: 'naPared' });
  const o = { frame: 'white', reveal: 'white', sash: false, blinds: false, depth: .12, grid: [2, 2] };
  function casa(cx, cz, a, L, A, H, R, vanos, pu) {   // a = rumbo de la cumbrera; frente hacia +v
    const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], P = (s, t) => [cx + u[0] * s + v[0] * t, cz + u[1] * s + v[1] * t], q = (s, y, t) => { const p = P(s, t); return V(p[0], y, p[1]); };
    const l = L / 2, w = A / 2, [f, e, t, oe] = contorno([P(-l, w), P(l, w), P(l, -w), P(-l, -w)]);
    for (const x of vanos) win(f, x, .95, 1.3, 1.25, o); puerta(f, pu, 1.1, 2.1, .02, { key: 'white', reveal: 'white', depth: .12 });
    for (const x of vanos) win(t, L - x, .95, 1.1, 1.1, o); win(e, w, .95, 1.1, 1.2, o); win(oe, w, .95, 1.1, 1.2, o);
    for (const x of [f, e, t, oe]) muro('naPared', x, 0, H);
    for (const s of [-1, 1]) { face('naPared', [q(s * l, H, w), q(s * l, H, -w), q(s * l, H + R, 0)]);
      const k = .45, y = H - k * R / w; face('naChapa', [q(-l - k, y, s * (w + k)), q(l + k, y, s * (w + k)), q(l + k, H + R, 0), q(-l - k, H + R, 0)]);
      face('white', [q(-l - k, y, s * (w + k)), q(l + k, y, s * (w + k)), q(l + k, y - .16, s * (w + k)), q(-l - k, y - .16, s * (w + k))]); }
    lbox('stone', f, pu - .9, pu + .9, 0, .08, 0, 1.1);
  }
  casa(0, 0, -.13, 11.3, 6.2, 2.9, 1.7, [2, 4.3, 9.2], 6.8);
  casa(17.4, -6.9, -.93, 8, 4, 2.6, 1.1, [1.8, 6.2], 4);
  const edificio = K.armar(scene); K.plano(scene, K.TX.grass, 300, 300, 0, 0, -.02, 'pasto');
  return { titulo: 'Admissions', edificio, sub: 'North Campus. Volumen del satelital; fachadas supuestas (faltan fotos).', cams: { frente: { nombre: 'Frente', p: [4, 6, 24], t: [5, 1.5, 0], fov: 46 }, aerea: { nombre: 'Aérea', p: [-14, 22, 20], t: [6, 0, -2], fov: 46 } } };
}
