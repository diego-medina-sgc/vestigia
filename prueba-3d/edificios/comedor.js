// Comedor: edificio de una planta de ladrillo con techo plano.
// Fuentes: contorno del mapa (salón de ~22 × 15 m, 5 m de alto, techo plano; detrás un bloque bajo de cocina y servicio),
// plano con las puertas (dos entradas espejadas, una en cada punta del frente) y fotos comedor-b6 y comedor-b9.
// Fotos: ladrillo rojo oscuro, cinco ventanales con recuadro blanco ancho que baja como panel liso hasta el zócalo,
// paño grande con cortinas y banderolas (hojas que se abren) arriba; zócalo de ladrillo pintado de rojo apagado;
// cuerpos de entrada más bajos con pórtico de columnas blancas gruesas, alero blanco grueso, paramento blanco
// y puerta doble de madera; filo blanco fino en el borde del techo.
// Ejes: x a lo largo del frente largo, z hacia la calle.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo, lp } = K;
  K.tono('brick', { ladrillo: ['#8A3B2B', '#7D3426', '#94432F', '#733023', '#9A4834', '#853A2C'], mortero: '#A89A88', blender: { c1: '#843627', c2: '#97452F', v0: '#6C2E22', v1: '#A3533D', mortero: '#A39582' } });
  K.M.zocalo = new THREE.MeshStandardMaterial({ color: 0x7E2E25, roughness: .75, name: 'zocalo', side: THREE.DoubleSide });   // rojo apagado
  K.M.puertaOscura = new THREE.MeshStandardMaterial({ color: 0x5E3220, roughness: .55, name: 'puertaOscura', side: THREE.DoubleSide });   // la hoja más oscura de la puerta doble

  const A = [-8, 14, -15, 0];             // salón (x0 x1 z0 z1)
  const E1 = [-15, -8, -7, -1.2];         // entrada oeste, más baja
  const E2 = [14, 21, -7, -1.2];          // entrada este, espejada
  const S = [-8, 14, -32, -15];           // cocina y servicio, atrás (más bajo que la entrada)
  const H = 5.0, HE = 3.6, HS = 3.0, ZOC = 0.32;

  // ventanal del salón: recuadro blanco ancho que baja como panel liso hasta el zócalo; dos parantes,
  // travesaño, cortinas a los costados y dos filas de banderolas abiertas arriba en el paño del medio
  function ventanal(w, u) {
    const SIL = 0.95, HV = 2.8, AV = 2.5, a = u - AV / 2, b = u + AV / 2, top = SIL + HV, r = 0.2, d = 0.22;
    win(w, u, SIL, AV, HV, { frame: 'white', sash: false, reveal: 'white', sill: false, blinds: false, glass: K.rnd() < .35 ? 'glass' : 'glassOff' });
    lbox('white', w, a - r, a, ZOC, top + r, 0, 0.04); lbox('white', w, b, b + r, ZOC, top + r, 0, 0.04);
    lbox('white', w, a, b, top, top + r, 0, 0.04); lbox('white', w, a, b, ZOC, SIL, 0, 0.04);
    const m0 = a + 0.5, m1 = b - 0.5, yb = top - 0.95;
    for (const x of [m0, m1]) lbox('white', w, x - 0.03, x + 0.03, SIL, top, -d + 0.03, -d + 0.08);
    lbox('white', w, a, b, yb - 0.03, yb + 0.03, -d + 0.03, -d + 0.08);
    for (const [p, q] of [[a + 0.06, a + 0.45], [b - 0.45, b - 0.06]]) lbox('blind', w, p, q, SIL + 0.05, yb - 0.05, -d - 0.1, -d - 0.08);
    // banderolas: bisagra arriba, la hoja abre hacia afuera por abajo
    const ry = Math.atan2(-w.t.z, w.t.x), hb = 0.42, lb = m1 - m0 - 0.08;
    for (let j = 0; j < 2; j++) {
      const c = lp(w, u, top - 0.07 - j * (hb + 0.03), -d + 0.06);
      for (const [mat, e, dz] of [[M.white, 0, 0], [M.glassOff, 0.05, 0.012]]) {
        const g = new THREE.BoxGeometry(lb - 2 * e, hb - 2 * e, 0.03); g.translate(0, -hb / 2, dz);
        add(g, mat, c.x, c.y, c.z).rotation.set(-0.35, ry, 0, 'YXZ');
      }
    }
  }
  // ventana chica de las entradas: vertical, con recuadro blanco ancho
  function ventanita(w, u) {
    const s = 1.25, h = 1.35, a = u - 0.45, b = u + 0.45, r = 0.15;
    win(w, u, s, 0.9, h, { frame: 'white', grid: [2, 2], sash: false, reveal: 'white', sill: false, blinds: false });
    lbox('white', w, a - r, a, s - r, s + h + r, 0, 0.04); lbox('white', w, b, b + r, s - r, s + h + r, 0, 0.04);
    lbox('white', w, a, b, s + h, s + h + r, 0, 0.04); lbox('white', w, a, b, s - r, s, 0, 0.06);
  }
  // cuerpo de entrada: pórtico contra el salón, puerta doble (una hoja clara y otra oscura) y paramento blanco
  function entrada(E, s) {   // s = -1 la del oeste, 1 la del este
    const fe = wall(E[0], E[3], E[1], E[3], 0, 1), LP = 5.2, xc = s < 0 ? E[1] - LP / 2 : E[0] + LP / 2, uc = xc - E[0], z = E[3];
    const pw = 1.8, y0 = 0.3, ph = 2.4, dd = 0.25;
    puerta(fe, uc, pw, ph, y0, { key: 'wood', reveal: 'white', depth: dd, vidrio: false });
    const [o0, o1] = s < 0 ? [uc, uc + pw / 2] : [uc - pw / 2, uc];
    lbox('puertaOscura', fe, o0, o1, y0, y0 + ph, -dd - 0.06, -dd + 0.01);
    lbox('dark', fe, uc - 0.015, uc + 0.015, y0, y0 + ph, -dd, -dd + 0.02);
    for (const [p, q] of [[uc - pw / 2 + 0.14, uc - 0.12], [uc + 0.12, uc + pw / 2 - 0.14]]) lbox('glassOff', fe, p, q, y0 + 1.0, y0 + ph - 0.2, -dd + 0.01, -dd + 0.025);
    // paramento blanco del pórtico alrededor de la puerta
    const p0 = uc - LP / 2, p1 = uc + LP / 2, ya = 2.8;
    lbox('white', fe, p0, uc - pw / 2, y0, ya, 0, 0.02); lbox('white', fe, uc + pw / 2, p1, y0, ya, 0, 0.02); lbox('white', fe, uc - pw / 2, uc + pw / 2, y0 + ph, ya, 0, 0.02);
    // ventana del costado de afuera, más cerca del fondo
    if (s < 0) ventanita(wall(E[0], E[2], E[0], E[3], -1, 0), 2.5); else ventanita(wall(E[1], E[3], E[1], E[2], 1, 0), 3.3);
    // alero grueso sobre columnas gruesas, sin base; escalón rojo
    box('white', xc - LP / 2, xc + LP / 2, ya, ya + 0.45, z, z + 2.1);
    for (const k of [-1, 1]) tubo(V(xc + k * 2.0, y0, z + 1.75), V(xc + k * 2.0, ya, z + 1.75), 0.23, M.white, 18);
    box('zocalo', xc - LP / 2, xc + LP / 2, 0, y0, z, z + 2.2);
  }

  const fr = wall(A[0], A[3], A[1], A[3], 0, 1);
  for (const u of [3, 7, 11, 15, 19]) ventanal(fr, u);
  ventanal(wall(A[1], A[3], A[1], A[2], 1, 0), 9.5); ventanal(wall(A[1], A[3], A[1], A[2], 1, 0), 12.6);   // costados, detrás de las entradas (sin foto)
  ventanal(wall(A[0], A[2], A[0], A[3], -1, 0), 5.5); ventanal(wall(A[0], A[2], A[0], A[3], -1, 0), 2.4);
  entrada(E1, -1); entrada(E2, 1);
  // servicio: portones blancos y ventanas chicas sobre el costado oeste (b9)
  const so = wall(S[0], S[2], S[0], S[3], -1, 0);
  for (const u of [10, 13.4]) puerta(so, u, 2.6, 2.4, 0, { key: 'white', reveal: 'white', depth: 0.12, vidrio: false });
  for (const u of [4, 6.5, 16]) win(so, u, 1.5, 0.9, 0.8, { frame: 'white', grid: [2, 1], sash: false, reveal: 'brick', sill: true, sillKey: 'white', blinds: false });

  cuerpo('brick', A[0], A[1], 0, H, A[2], A[3]);
  for (const E of [E1, E2]) cuerpo('brick', E[0], E[1], 0, HE, E[2], E[3]);
  cuerpo('brick', S[0], S[1], 0, HS, S[2], S[3]);
  for (const b of [A, E1, E2, S]) box('zocalo', b[0] - 0.015, b[1] + 0.015, 0, ZOC, b[2] - 0.015, b[3] + 0.015);
  // techo plano con filo blanco fino
  for (const [b, h] of [[A, H], [E1, HE], [E2, HE], [S, HS]]) {
    K.flatTop(b[0], b[1], b[2], b[3], h, { parapeto: 0.35, wall: 'brick', coping: 'white' });
    box('white', b[0] - 0.06, b[1] + 0.06, h + 0.27, h + 0.42, b[2] - 0.06, b[3] + 0.06);
  }
  for (const x of [A[0] + 0.25, A[1] - 0.25]) tubo(V(x, 0.1, A[3] + 0.1), V(x, H, A[3] + 0.1), 0.05, M.white);

  const edificio = K.armar(scene);

  // ---- entorno: playa de estacionamiento con senda peatonal y conos (fotos) ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.asphalt, 60, 22, 0, 11, 0.02, 'asfalto');
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(3.2, 0.01, 0.45), M.white, -10, 0.035, 4 + i * 0.9);
  for (const x of [-6, -3, 0, 3, 6]) add(new THREE.ConeGeometry(0.17, 0.7, 10), new THREE.MeshStandardMaterial({ color: 0xF26A1B, roughness: .6, name: 'cono' }), x, 0.35, 2.5);
  K.cedro(scene, 27, -4, 16, 5); K.arbol(scene, -24, -12, 14, 7); K.cedro(scene, -30, -14, 12, 4);

  return {
    titulo: 'Comedor', edificio,
    sub: 'Armado por código desde el contorno del mapa, el plano y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-22, 1.6, 20], t: [0, 2.5, -4], fov: 52, foto: 'comedor-b6' },
      entrada: { nombre: 'La entrada', p: [-26, 1.6, 9], t: [-6, 2.5, -4], fov: 52, foto: 'comedor-b9' },
      dron: { nombre: 'Dron', p: [20, 26, 30], t: [0, 2, -10], fov: 45 },
    },
  };
}
