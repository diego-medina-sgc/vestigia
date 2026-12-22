// Hockey Pavilion (nuevo, reforma 2021): casa de una planta en L, revoque beige claro, techo de tejas a dos aguas.
// Fuentes (ficha en scratchpad/fichas/hockeypav.md): fotos #335/#336 (= hockeypav-1, el patio de frente),
// #338/#339 (= hockeypav-2, el patio desde la izquierda), #337 (= hockeypav-3, el hastial con la parrilla y la chimenea),
// #320/#321 (el patio de lejos, desde el sendero), #317 (hastial oeste del ala larga, con ventanal y antena),
// #310 (de lejos, cruzando el parque). Planos: implantación general (bloque en T al oeste del Dining Room:
// cuerpo angosto ~7 × 10 m y cuerpo ancho ~11 × 5,5 m, es el edificio antes de la reforma) y el contorno del mapa
// (campus.geojson, sid 'hockeypav', dos polígonos trazados a mano: en conjunto ~17 × 22 m). Del plano solo se usan
// contorno y medidas.
// - Ala larga: 17,4 m de frente al patio (11 m a la izquierda del ala corta) × 5,8 m de fondo, cumbrera paralela al patio,
//   hastial al oeste con un ventanal (#317). Frente al patio (#336): ventana, ventanal entre dos pilastras, ventana y puerta.
// - Ala corta: 6,4 m de ancho, sale 9 m hacia el patio; hastial empinado (~45°) con borde de ladrillo, puerta corrediza
//   de dos hojas, ventanita y farol; terraza de baldosas gris oscuro con una barra blanca adelante (#335, #337).
// - Pegada a la derecha del hastial, la parrilla: bloque blanco de ~3 m con la chimenea cuadrada (#320, #337).
// - Carpinterías de aluminio negro, caños de bajada negros, faroles cubo negros, tejas rojo amarronado gastadas.
// - Patio de hormigón con juntas en cuadrícula en el rincón de la L (#336, #339).
// Ejes: x a lo largo del frente del ala larga (izquierda → derecha mirando desde el patio), z hacia el patio (frente).
//   +z = frente (el patio y el hastial del ala corta; mira al NNO), -z = atrás (mira al SSE, sin fotos),
//   -x = costado izquierdo (hastial oeste del ala larga, #317), +x = costado derecho (lado este del ala corta y la parrilla).
// Lo que no se ve en ninguna foto (atrás y el lado este del ala corta) va supuesto y sobrio.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, win, puerta, add, tubo, holed } = K;
  K.tono('stucco', { revoque: '#D8D1C2', blender: {} });
  K.M.stucco.userData = { c1: '#D3CCBD', c2: '#E2DCCF' };
  // tejas planas rojo amarronado, bastante gastadas (#335, #336, #338)
  K.tono('roof', { tejas: ['#7E3F2F', '#8C4A36', '#6E3629', '#965540', '#5E2F24', '#844435', '#A0603F'], fondo: '#2e1812', blender: { c1: '#7A3E2E', c2: '#8E4C37', v0: '#5E2F24', v1: '#A0603F', liquen: '#8a7a6a' } });
  // ladrillo del borde de los hastiales y de las ménsulas de alero (#335, #337)
  K.tono('brick', { ladrillo: ['#9A4F36', '#8A452F', '#A65A3E', '#7C3E2B', '#B0643F'], mortero: '#B5A18C', blender: { c1: '#8E4931', c2: '#A3573C', v0: '#743A28', v1: '#B0643F', mortero: '#B09C88' } });
  K.M.frame.color.set('#26282B');                     // aluminio negro
  K.M.wood.color.set('#26282B');                      // hojas de puerta: también aluminio negro
  K.M.baldosa = new THREE.MeshStandardMaterial({ color: 0x55585C, roughness: .8, name: 'baldosa', side: THREE.DoubleSide });   // terraza gris oscuro
  K.M.zocalo = new THREE.MeshStandardMaterial({ color: 0xD6D0C3, roughness: .95, name: 'zocalo', side: THREE.DoubleSide });    // zócalo apenas más claro y saliente
  K.M.antena = new THREE.MeshStandardMaterial({ color: 0xD9DBDC, roughness: .5, metalness: .3, name: 'antena', side: THREE.DoubleSide });
  K.M.junta = new THREE.MeshStandardMaterial({ color: 0xC9C5BC, roughness: .9, name: 'junta', side: THREE.DoubleSide });

  const EAVE = 3.0, RISE = 3.0;                       // alero y subida de los dos techos (cumbreras a la misma altura)
  const L = [-11.0, 0, -5.8, 0];                      // ala larga, parte a la izquierda del ala corta (x0 x1 z0 z1)
  const C = [0, 6.4, -6.2, 9.0];                      // ala corta: atraviesa el fondo del ala larga (asoma 0,4 m atrás) y sale 9 m al patio
  const P = [5.0, 7.0, 9.0, 12.6];                    // parrilla: bloque que sale ~3,6 m delante del hastial, a la derecha de la terraza (#337; Diego 22/12)
  const HP = 3.1, ZOC = 0.35;
  const op = { frame: 'frame', sash: false, reveal: 'stucco', sill: true, sillKey: 'brick', blinds: false, depth: 0.16 };
  const ventana = (w, u, sill, ww, hh, o = {}) => win(w, u, sill, ww, hh, { ...op, grid: [ww > 1.6 ? 2 : 1, 1], glass: K.rnd() < .4 ? 'glass' : 'glassOff', ...o });
  const puertaVid = (w, u, ww, hh) => {               // puerta de aluminio negro con vidrio casi entero
    puerta(w, u, ww, hh, 0, { key: 'frame', reveal: 'stucco', depth: 0.16, vidrio: false });
    lbox('glassOff', w, u - ww / 2 + 0.09, u + ww / 2 - 0.09, 0.15, hh - 0.1, -0.15, -0.135);
  };
  const corrediza = (w, u, ww, hh) => {               // puerta-ventana de dos hojas (perfil al medio)
    win(w, u, 0.02, ww, hh, { ...op, sill: false, grid: [2, 1], glass: 'glass' });
  };

  // ---- ala larga: frente al patio (#336, medido con la puerta como escala) ----
  const frL = wall(L[0], L[3], L[1], L[3], 0, 1), uL = x => x - L[0];
  ventana(frL, uL(-7.9), 0.8, 1.05, 1.85);
  ventana(frL, uL(-4.95), 0.8, 2.9, 1.85, { grid: [1, 1] });       // ventanal de un paño
  ventana(frL, uL(-2.25), 0.8, 0.95, 1.85);
  puertaVid(frL, uL(-0.95), 0.9, 2.15);
  // hastial oeste (#317): ventanal de dos hojas centrado
  const oeL = wall(L[0], L[2], L[0], L[3], -1, 0);
  ventana(oeL, 2.9, 0.85, 2.2, 1.8);
  // atrás (sin foto): ventana de la cocina y puerta de servicio (#300 deja ver ventana y puerta hacia afuera), otra ventana
  const bkL = wall(L[1], L[2], L[0], L[2], 0, -1), ubL = x => L[1] - x;
  ventana(bkL, ubL(-8.0), 0.9, 1.2, 1.6); ventana(bkL, ubL(-4.5), 1.1, 1.4, 1.4); puertaVid(bkL, ubL(-2.0), 0.9, 2.15);
  cuerpo('stucco', L[0], L[1], 0, EAVE, L[2], L[3], { sinEste: true });

  // ---- ala corta ----
  // lado oeste, hacia el patio (#335, #338, #339): una puerta-ventana alta de dos hojas
  const oeC = wall(C[0], 0, C[0], C[3], -1, 0);
  corrediza(oeC, 3.6, 1.6, 2.25);
  holed('stucco', 'x', C[0], 0, C[3], 0, EAVE, (u, y) => V(C[0], y, u));
  holed('stucco', 'x', C[0], C[2], L[2], 0, EAVE, (u, y) => V(C[0], y, u));   // el pedacito que asoma atrás
  // hastial al patio (#335, #336): puerta corrediza de dos hojas a la izquierda, ventanita a la derecha
  const frC = wall(C[0], C[3], C[1], C[3], 0, 1);
  corrediza(frC, 1.85, 1.95, 2.3);
  ventana(frC, 4.75, 1.0, 0.75, 1.4, { grid: [1, 1] });
  // lado este (sin foto, supuesto): una ventana y una puerta de servicio
  const esC = wall(C[1], C[3], C[1], C[2], 1, 0);
  ventana(esC, 4.5, 0.9, 1.2, 1.6); ventana(esC, 9.0, 1.1, 1.2, 1.4); puertaVid(esC, 12.0, 0.9, 2.15);
  // atrás (sin foto, supuesto): una ventana
  const bkC = wall(C[1], C[2], C[0], C[2], 0, -1);
  ventana(bkC, 3.2, 1.1, 1.2, 1.4);
  cuerpo('stucco', C[0], C[1], 0, EAVE, C[2], C[3], { sinOeste: true });

  // ---- techos: dos aguas con hastiales; el ala larga entra en el ala corta hasta la cumbrera (limahoya) ----
  gable(L[0], C[0] + 3.2, L[2], L[3], EAVE, RISE, { eje: 'x', ov: 0.35, ovGable: 0.2, sinEste: true, canaleta: false });
  for (const z of [L[2] - 0.35, L[3] + 0.35]) tubo(V(L[0] - 0.2, EAVE - 0.43, z), V(z > 0 ? C[0] : C[0] + 0.1, EAVE - 0.43, z), 0.09, M.dark);   // canaleta del ala larga, hasta el ala corta
  gable(C[0], C[1], C[2], C[3], EAVE, RISE, { eje: 'z', ov: 0.35, ovGable: 0.2 });
  // borde de ladrillo en los hastiales (filas de ladrillo bajo la teja, #335, #337) y ménsulas de ladrillo en los aleros
  const rake = (a, b, ya, yb, fijo, ax, s) => {       // tira inclinada de ladrillo sobre la cara del hastial
    const p = ax === 'z' ? V(a, ya, fijo) : V(fijo, ya, a), q = ax === 'z' ? V(b, yb, fijo) : V(fijo, yb, b);
    const n = ax === 'z' ? V(0, 0, s) : V(s, 0, 0), dx = q.clone().sub(p), len = dx.length(); dx.normalize();
    let yA = n.clone().cross(dx); if (yA.y < 0) { dx.negate(); yA = n.clone().cross(dx); }
    const m = add(new THREE.BoxGeometry(len, 0.28, 0.08), M.brick, 0, 0, 0);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dx, yA, n));
    m.position.copy(p).add(q).multiplyScalar(0.5).add(n.clone().multiplyScalar(0.05)).add(yA.clone().multiplyScalar(-0.12));
  };
  { const xc = (C[0] + C[1]) / 2;
    rake(C[0] - 0.2, xc, EAVE, EAVE + RISE, C[3], 'z', 1); rake(xc, C[1] + 0.2, EAVE + RISE, EAVE, C[3], 'z', 1);
    rake(C[0] - 0.2, xc, EAVE, EAVE + RISE, C[2], 'z', -1); rake(xc, C[1] + 0.2, EAVE + RISE, EAVE, C[2], 'z', -1);
    const zc = (L[2] + L[3]) / 2;
    rake(L[2] - 0.2, zc, EAVE, EAVE + RISE, L[0], 'x', -1); rake(zc, L[3] + 0.2, EAVE + RISE, EAVE, L[0], 'x', -1);
    for (const x of [C[0] - 0.05, C[1] - 0.3]) box('brick', x, x + 0.35, EAVE - 0.3, EAVE, C[3] - 0.05, C[3] + 0.12);
    for (const z of [L[2] - 0.12, L[3] - 0.25]) box('brick', L[0] - 0.12, L[0] + 0.05, EAVE - 0.3, EAVE, z, z + 0.37);
  }
  // zócalo saliente apenas más claro al pie de todas las paredes
  box('zocalo', L[0] - 0.03, L[1], 0, ZOC, L[2] - 0.03, L[3] + 0.03, { notop: false });
  box('zocalo', C[0] - 0.03, C[1] + 0.03, 0, ZOC, C[2] - 0.03, C[3] + 0.03);
  // pilastras chatas a los lados del ventanal (#335, #336)
  for (const x of [-6.75, -3.35]) box('stucco', x, x + 0.32, 0, EAVE - 0.05, L[3], L[3] + 0.07);

  // ---- terraza, barra y parrilla (#335, #336, #337, #320) ----
  box('baldosa', C[0] + 0.3, P[0], 0, 0.16, C[3], P[3]);
  { const x0 = 3.3, x1 = x0 + 0.32, z0 = C[3] + 1.3, z1 = C[3] + 3.2;   // barra blanca perpendicular al hastial: dos pilares y tapa (#337, Diego 22/12)
    box('stucco', x0, x1, 0.16, 1.02, z1 - 0.3, z1); box('stucco', x0, x1, 0.16, 1.02, z0, z0 + 0.3);
    box('stucco', x0 + 0.06, x1 - 0.06, 0.16, 0.95, z0 + 0.3, z1 - 0.3);
    box('white', x0 - 0.06, x1 + 0.04, 1.02, 1.09, z0 - 0.05, z1 + 0.05);
  }
  const frP = wall(P[0], P[3], P[1], P[3], 0, 1);
  lbox('interior', frP, 0.4, 2.2, 0.9, 1.9, -0.6, -0.02);                 // boca de la parrilla (supuesta, de frente se ve lisa en #337)
  cuerpo('stucco', P[0], P[1], 0, HP, P[2], P[3], { sinFondo: true });
  box('white', P[0] - 0.02, P[1] + 0.06, HP, HP + 0.08, P[2] - 0.06, P[3] + 0.06);
  // chimenea cuadrada sobre la punta de atrás de la parrilla, con boca de humo y sombrerete (#337)
  { const x0 = P[1] - 0.95, x1 = P[1] - 0.15, z0 = P[2] + 0.1, z1 = z0 + 0.8, top = 5.6;
    box('stucco', x0, x1, HP, top, z0, z1);
    box('dark', x0 + 0.25, x1 - 0.25, top - 0.45, top - 0.2, z1 - 0.01, z1 + 0.005);
    box('white', x0 - 0.06, x1 + 0.06, top, top + 0.07, z0 - 0.06, z1 + 0.06);
  }

  // ---- caños de bajada negros y faroles cubo negros (#335, #336, #338) ----
  const cano = (x, z) => tubo(V(x, 0.05, z), V(x, EAVE - 0.05, z), 0.05, M.dark);
  cano(-6.98, L[3] + 0.08); cano(C[0] - 0.08, 0.6); cano(C[0] - 0.08, C[3] - 0.25); cano(L[0] + 0.3, L[2] - 0.08); cano(C[1] + 0.08, C[2] + 0.3);
  const farol = (x, y, z, nx, nz) => add(new THREE.BoxGeometry(nx ? 0.14 : 0.18, 0.24, nz ? 0.14 : 0.18), M.dark, x + nx * 0.07, y, z + nz * 0.07);
  farol(-9.7, 2.75, L[3], 0, 1); farol(-0.95, 2.75, L[3], 0, 1); farol(C[0], 2.75, 1.4, -1, 0); farol(3.6, 2.7, C[3], 0, 1); farol(-1.7, 2.75, L[3], 0, 1);
  // antena satelital en el hastial oeste (#317, #339)
  { const d = add(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 20), M.antena, L[0] - 0.35, 4.35, -1.3); d.rotation.z = Math.PI / 2 - 0.4; d.rotation.y = 0.5;
    tubo(V(L[0] - 0.02, 4.1, -1.3), V(L[0] - 0.5, 4.2, -1.1), 0.02, M.antena); }

  const edificio = K.armar(scene);

  // ---- entorno ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  // tierra recién removida alrededor (#320, #321 son de la obra 2021)
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#7A6550'; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '40,30,20' : '170,150,120'},${Math.random() * .25})`; g.fillRect(Math.random() * 64, Math.random() * 64, 2, 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.userData.m = 2;
    K.plano(scene, t, 34, 30, -1, 3, 0.01, 'tierra'); }
  // patio de hormigón con juntas en cuadrícula en el rincón de la L (#336, #339)
  K.plano(scene, K.TX.concrete, 11.8, 10.4, -5.5, 5.2, 0.03, 'hormigon');
  for (const x of [-8.2, -5.0, -1.8]) box('junta', x - 0.02, x + 0.02, 0.031, 0.04, 0, 10.4);
  for (const z of [3.5, 7.0]) box('junta', -11.4, 0.4, 0.031, 0.04, z - 0.02, z + 0.02);
  K.armar(scene);
  K.camino(scene, -14, 13, 12, 16.5, 2.2, K.TX.concrete, 'lajas');           // sendero de lajas (#320)
  // árbol con el tronco forrado de enredadera seca a la derecha de la terraza (#335, #337), palmera y árboles altos (#317, #321)
  K.arbol(scene, 8.2, 13.2, 11, 3.2);
  K.palmera(scene, -15, -2.5, 8);
  K.arbol(scene, -16, 6, 13, 6); K.arbol(scene, -13, 14, 11, 5); K.arbol(scene, 15.5, 9, 14, 6); K.arbol(scene, 9, -14, 13, 6);
  K.cedro(scene, -12, -16, 16, 5);
  for (const [x, z] of [[-12.5, 10.5], [-11.8, 12.2], [11.2, 9.5]]) K.arbusto(scene, x, z, 0.9);

  return {
    titulo: 'Hockey Pavilion', edificio,
    sub: 'Armado por código desde el contorno del mapa, la implantación y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (patio)', p: [-1.0, 1.6, 20.5], t: [-1.0, 2.8, 2], fov: 55, foto: 'hockeypav-1' },
      patio: { nombre: 'Patio desde la izq.', p: [-9.5, 1.6, 16], t: [-1, 2.6, 1], fov: 60, foto: 'hockeypav-2' },
      hastial: { nombre: 'Hastial y parrilla', p: [0.5, 1.6, 20.5], t: [4.6, 2.6, 9.5], fov: 62, foto: 'hockeypav-3' },
      atras: { nombre: 'Atrás', p: [-1.5, 1.7, -22], t: [-1.5, 2.5, -3], fov: 50 },
      izq: { nombre: 'Costado izq. (oeste)', p: [-24, 1.7, 1], t: [-6, 2.6, -1], fov: 50 },
      der: { nombre: 'Costado der. (este)', p: [22, 1.7, -7], t: [3, 2.6, 1], fov: 52 },
      dron: { nombre: 'Dron', p: [-6, 20, 25], t: [-1, 1, 0], fov: 45 },
      techo: { nombre: 'Techo', p: [-1, 32, 2.1], t: [-1, 0, 2], fov: 45 },
    },
  };
}
