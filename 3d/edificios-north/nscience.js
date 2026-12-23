// Science Building (1991), North Campus: cubo de tres niveles (el de abajo a medio nivel) con marcos de ladrillo visto y paños
// rehundidos, un cuerpo saliente más bajo atrás y la entrada bajo un faldón de tejas. Fue el primer edificio de la Secundaria.
// Fuentes: plano "Edif. Ciencias" (ciencias.dwg: tres plantas, fachadas sudoeste y noroeste, cortes A-A y B-B y planta de techos; solo
// contorno, aberturas exteriores y alturas) y las fotos science-1991 (esquina sur, en blanco y negro) y ogfield-aerea (esquina norte, hoy).
// Color: en 1991 era todo de ladrillo; en la aérea de hoy los paños rehundidos están pintados de blanco y los marcos siguen de ladrillo
// (el plano ya los separa: "ladrillo visto" el marco, "ladrillo cerámico" el paño). Va como está hoy.
// Ejes: el edificio se modela derecho y se gira 45 grados: +x = sudeste (atrás), +z = sudoeste, -x = noroeste (entrada, galería).
// Origen = centro del cubo de 15,2 x 22,2 m. x = plano de techos - 102,05; z = 42,5 - plano.
// Alturas: d = cota del plano (0,00 = galería). y = 0 es el césped de atrás (cota -2,15): la app es plana y el terreno real baja hacia atrás.
// Supuestos: los escalones de la entrada (en la realidad se entra a nivel desde la galería); fachada noreste, por la planta y la aérea;
// el cuerpo de atrás se deja en ladrillo (en la aérea casi no se ven sus costados) y la escalera de gato de 1991, que puede no estar más.
export default function ({ K, THREE, scene }) {
  const { M, V, lbox, box, win, puerta, tubo, contorno, muro, losa, face } = K, S = 2.15;
  K.tono('brick', { ladrillo: ['#96452F', '#A5523A', '#863B29', '#AE5C43', '#7B3526'], mortero: '#9C7D6B', blender: {} });
  K.tono('stucco', { revoque: '#EDEBE4', blender: {} });
  K.tono('roof', { tejas: ['#96503A', '#A35C44', '#864531', '#AC664C', '#7B3F2E', '#9B5840'], fondo: '#3a2219', blender: {} });
  const caja = (k, w, u0, u1, d0, d1, a, b) => lbox(k, w, u0, u1, S + d0, S + d1, a, b);
  const bx = (k, x0, x1, d0, d1, z0, z1) => box(k, x0, x1, S + d0, S + d1, z0, z1);
  const W = { frame: 'white', reveal: 'white', sash: false, sill: false, blinds: false, depth: 0.16 };
  const vent = (w, u0, u1, d0, d1, grid, o = {}) => win(w, (u0 + u1) / 2, S + d0, u1 - u0, d1 - d0, { ...W, grid, ...o });
  const X = 7.6, Z = 11.12, XR = -4.0, ZR = 3.75, XT = 13.28, ZT = 3.78, ALTO = 7.75, ATRAS = 6.95, ABAJO = -S - 0.3;
  // contorno mirando de afuera, de izquierda a derecha: sudoeste, sudeste (dos tramos), cuerpo de atrás, noreste, noroeste (dos tramos) y entrada
  const pts = [[-X, Z], [X, Z], [X, ZT], [XT, ZT], [XT, -ZT], [X, -ZT], [X, -Z], [-X, -Z], [-X, -ZR], [XR, -ZR], [XR, ZR], [-X, ZR]];
  const [so, se1, ts, tf, tn, se2, ne, no1, rn, rf, rs, no2] = contorno(pts);

  // ventana grande de 2,15 m (plano: cruz corrida, paño central) con su marco ancho; tira de baños; ventanita del subsuelo
  const grande = (w, c, d) => { const a = c - 1.08, b = c + 1.08; vent(w, a, b, d, d + 2.15, [1, 1]);
    for (const u of [a + 0.55, b - 0.52]) caja('white', w, u - 0.03, u + 0.03, d, d + 2.15, -0.14, -0.07); for (const y of [0.52, 1.6]) caja('white', w, a, b, d + y - 0.03, d + y + 0.03, -0.14, -0.07);
    caja('white', w, a - 0.13, a, d - 0.13, d + 2.28, -0.08, 0.05); caja('white', w, b, b + 0.13, d - 0.13, d + 2.28, -0.08, 0.05); caja('white', w, a, b, d + 2.15, d + 2.28, -0.08, 0.05); caja('white', w, a, b, d - 0.13, d, -0.08, 0.07); };
  const tira = (w, u0, u1) => { vent(w, u0, u1, 1.95, 2.72, [3, 1]); caja('white', w, u0 - 0.08, u1 + 0.08, 1.85, 1.95, -0.08, 0.05); };
  const chica = (w, u0, d = -1.45, h = 0.82, a = 0.92) => { vent(w, u0, u0 + a, d, d + h, [1, 1]); caja('white', w, u0 - 0.06, u0 + a + 0.06, d - 0.07, d, 0, 0.06); caja('white', w, u0 - 0.06, u0 + a + 0.06, d + h, d + h + 0.06, 0, 0.04); caja('white', w, u0 - 0.06, u0, d, d + h, 0, 0.04); caja('white', w, u0 + a, u0 + a + 0.06, d, d + h, 0, 0.04); };
  const BAJO = 0.92, ARRIBA = 4.0;

  // sudoeste (u = x + 7,6): paños 0,5..7,45 y 7,85..14,8
  grande(so, 5.6, ARRIBA); tira(so, 4.4, 6.8); grande(so, 9.75, BAJO); grande(so, 9.75, ARRIBA);
  for (const u of [0.75, 2.2, 6.1, 8.35, 9.7, 11.05, 12.4, 13.8]) chica(so, u);
  // sudeste, a los lados del cuerpo saliente (u desde la esquina de la izquierda de quien mira)
  const m1 = u => Z - u;   // z -> u en el tramo sur
  for (const d of [BAJO, ARRIBA]) { grande(se1, m1(8.6), d); grande(se2, -ZT + 8.65, d); }
  for (const z of [5.1, 6.45, 7.8, 9.15, 10.5]) chica(se1, m1(z)); for (const z of [-4.15, -5.5, -6.85, -8.25, -9.6]) chica(se2, -ZT - z);
  // noreste (u = 7,6 - x)
  for (const d of [BAJO, ARRIBA]) { grande(ne, X - 2.3, d); grande(ne, X + 2.5, d); }
  for (const x of [-7, -5.65, -4.3, -2.95, -1.6, 0.65, 2, 3.35, 4.7, 6.05]) chica(ne, X - x - 0.92);
  // noroeste: a la izquierda (norte) dos ventanas grandes; a la derecha una grande y la tira doble de los baños
  grande(no1, 2.45, BAJO); grande(no1, 2.45, ARRIBA); grande(no2, no2.L - 2.55, ARRIBA); tira(no2, no2.L - 6.45, no2.L - 4.05); tira(no2, no2.L - 3.65, no2.L - 1.25);

  // paño blanco rehundido (8 cm) dentro de su marco de ladrillo: el muro va en dos planos con los mismos huecos
  function fachada(w, panos, d0, d1, alto) {
    const cortes = [0, ...panos.flat(), w.L], F = 0.08;
    muro('brick', w, ABAJO, S + d0); muro('brick', w, S + d1, S + alto);
    for (let i = 0; i < cortes.length; i += 2) if (cortes[i + 1] - cortes[i] > 0.01) muro('brick', w, S + d0, S + d1, cortes[i], cortes[i + 1]);
    for (const [a, b] of panos) { muro('stucco', w, S + d0, S + d1, a, b, -F); caja('brick', w, a, a + 0.02, d0, d1, -F, 0); caja('brick', w, b - 0.02, b, d0, d1, -F, 0); caja('brick', w, a, b, d1 - 0.02, d1, -F, 0); caja('brick', w, a, b, d0 - 0.05, d0, -F, 0.02); }
  }
  fachada(so, [[0.5, 7.42], [7.85, 14.75]], 0.05, 7.1, ALTO); fachada(ne, [[0.5, 7.4], [7.82, 14.75]], 0.05, 7.1, ALTO);
  fachada(se1, [[0.55, se1.L - 0.02]], 0.05, 7.1, ALTO); fachada(se2, [[0.02, se2.L - 0.55]], 0.05, 7.1, ALTO);
  fachada(no1, [[0.6, no1.L - 0.4]], 0.05, 7.1, ALTO); fachada(no2, [[0.4, no2.L - 0.6]], 0.05, 7.1, ALTO);

  // ---------- cuerpo de atrás: dos ventanitas por nivel a cada lado; al fondo cinco arriba y el ventanal de dos niveles ----------
  for (const w of [ts, tn]) for (const x of [0.95, 3.7]) for (const d of [-1.95, 1.4, 4.6]) { if (w === ts && x < 1 && d > 4) continue; chica(w, w === ts ? x : w.L - x - 1.05, d, 1.05, 1.05); }
  for (const z of [-2.7, -1.35, 0, 1.35, 2.7]) chica(tf, ZT - z - 0.42, 5.0, 0.95, 0.84);
  vent(tf, 1.75, 5.8, -1.85, 0.35, [4, 2]); vent(tf, 1.75, 5.8, 0.75, 2.9, [4, 2]); caja('white', tf, 1.6, 5.95, 0.35, 0.75, 0, 0.06); caja('white', tf, 1.6, 5.95, 2.9, 3.05, 0, 0.06); for (const u of [1.6, 5.8]) caja('white', tf, u, u + 0.15, -2.0, 2.9, 0, 0.06);
  vent(ts, 1.05, 1.95, 3.55, 5.6, [1, 2]);   // salida alta
  for (const w of [ts, tf, tn]) { muro('brick', w, ABAJO, S + ATRAS); caja('white', w, 0.03, w.L - 0.03, 6.1, ATRAS, -0.25, -0.01); caja('white', w, -0.02, w.L + 0.03, ATRAS, ATRAS + 0.05, -0.28, 0.03); }
  // salida alta con sus postigos blancos, balconcito y escalera de gato (foto de 1991)
  { caja('white', ts, 0.97, 1.05, 3.5, 5.68, 0, 0.05); caja('white', ts, 1.95, 2.03, 3.5, 5.68, 0, 0.05); caja('white', ts, 1.05, 1.95, 5.6, 5.68, 0, 0.05); caja('white', ts, 0.1, 0.95, 3.55, 5.6, 0, 0.06); caja('white', ts, 2.05, 2.9, 3.55, 5.6, 0, 0.06); caja('lead', ts, 0.05, 3.0, 3.38, 3.46, 0, 0.95);
    const p = (u, d, e) => K.lp(ts, u, S + d, e), T = (a, b, r = 0.025) => tubo(a, b, r, M.white, 5);
    for (const h of [0.5, 1.0]) { T(p(0.05, 3.46 + h, 0.95), p(3.0, 3.46 + h, 0.95)); for (const u of [0.05, 3.0]) T(p(u, 3.46 + h, 0), p(u, 3.46 + h, 0.95)); }
    for (let u = 0.05; u < 3.05; u += 0.36) T(p(u, 3.46, 0.95), p(u, 4.46, 0.95), 0.014);
    for (const u of [1.22, 1.78]) T(p(u, -2.1, 1.0), p(u, 4.5, 1.0)); for (let d = -1.8; d < 3.4; d += 0.32) T(p(1.22, d, 1.0), p(1.78, d, 1.0), 0.014);
    for (const [u, e] of [[1.05, 1.35], [1.28, 1.68], [1.72, 1.68], [1.95, 1.35]]) T(p(u, 0.3, e), p(u, 4.5, e), 0.016); for (let d = 0.3; d < 4.6; d += 0.84) { T(p(1.05, d, 1.35), p(1.28, d, 1.68), 0.016); T(p(1.28, d, 1.68), p(1.72, d, 1.68), 0.016); T(p(1.72, d, 1.68), p(1.95, d, 1.35), 0.016); } }
  // bajadas de agua blancas de la esquina sur (foto)
  for (const [w, u] of [[so, 14.95], [se1, 0.3], [ts, 5.3]]) { const top = w === ts ? 6 : 6.7; tubo(K.lp(w, u, S - 1.95, 0.08), K.lp(w, u, S + top, 0.08), 0.05, M.white, 6); caja('white', w, u - 0.12, u + 0.12, top - 0.1, top + 0.15, 0, 0.16); }

  // ---------- techo de chapa con limatesas dentro del pretil ----------
  for (const w of [so, se1, se2, ne, no1, rn, rf, rs, no2]) { if (w === rn || w === rf || w === rs) muro('brick', w, S + 3, S + ALTO); caja('white', w, 0.03, w.L - 0.03, 6.5, ALTO, -0.3, -0.12); caja('white', w, -0.03, w.L + 0.03, ALTO, ALTO + 0.06, -0.34, 0.04); }
  { const h = 7.6, a = -6.3, b = 5.7, X0 = -7.3, X1 = 7.3, Z1 = 10.82, xc = 0.2, B = 6.76, p = (x, z, d) => V(x, S + d, z), L = (x, z) => S + h - (x > xc ? (x - xc) * (h - B) / (X1 - xc) : (xc - x) * (h - B) / (xc - X0));
    M.chapa = new THREE.MeshStandardMaterial({ map: K.TX.flat, color: 0xF6F8F8, roughness: 0.6, metalness: 0.15, side: THREE.DoubleSide, name: 'chapa' });
    face('chapa', [p(X0, Z1, B), p(X1, Z1, B), p(xc, b, h)]); face('chapa', [p(X1, -Z1, B), p(X0, -Z1, B), p(xc, a, h)]);
    losa('chapa', [[xc, a], [X1, -Z1], [X1, -3.5], [13.0, -3.5], [13.0, 3.5], [X1, 3.5], [X1, Z1], [xc, b]], L); losa('chapa', [[xc, a], [xc, b], [X0, Z1], [X0, 4.05], [-3.7, 4.05], [-3.7, -4.05], [X0, -4.05], [X0, -Z1]], L);
    for (const [q, r] of [[p(X0, Z1, B), p(xc, b, h)], [p(X1, Z1, B), p(xc, b, h)], [p(X0, -Z1, B), p(xc, a, h)], [p(X1, -Z1, B), p(xc, a, h)], [p(xc, a, h), p(xc, b, h)]]) tubo(q, r, 0.07, M.lead, 5); }

  // ---------- entrada noroeste: faldón de tejas, caja de escalera con parantes de hormigón y puerta vidriada ----------
  const xf = -9.85, xp = -5.8, zi = 0.35, Yt = x => S + 4.5 + (x - xf) * (3.2 / (XR - xf));   // plano del faldón
  losa('roof', [[xf, 3.05], [-X, 3.05], [-X, 3.72], [XR, 3.72], [XR, -3.72], [-X, -3.72], [-X, -3.2], [xf, -3.2]], x => Yt(x)); losa('white', [[xf, 3.0], [XR, 3.0], [XR, -3.15], [xf, -3.15]], x => Yt(x) - 0.14);
  box('white', xf - 0.05, xf + 0.05, Yt(xf) - 0.22, Yt(xf) + 0.03, -3.2, 3.05); for (const z of [3.05, -3.2]) face('white', [V(xf, Yt(xf) - 0.2, z), V(-X, Yt(-X) - 0.2, z), V(-X, Yt(-X) + 0.02, z), V(xf, Yt(xf) + 0.02, z)]);
  bx('stucco', -9.55, -9.3, -S - 0.1, 4.45, 2.8, 3.05); bx('stucco', -9.55, -9.3, -S - 0.1, 4.45, zi, zi + 0.25); bx('stucco', -9.55, -9.3, -S - 0.1, 4.45, -3.2, -2.95); bx('stucco', -9.6, -9.25, 4.1, 4.5, -3.2, 3.05);
  for (let z = -2.75; z < zi - 0.05; z += 0.31) bx('stucco', -9.55, -9.33, 0, 4.1, z, z + 0.1);   // parantes
  bx('glassOff', -9.2, -9.17, 0.05, 4.1, -2.95, zi); bx('stucco', -9.55, -X, -S - 0.1, 0.05, -3.2, zi);
  { const [w] = contorno([[-X, -3.2], [-9.3, -3.2]].map(q => q), true); caja('stucco', w, 0, w.L, 0, 4.4, -0.05, 0); box('white', -9.3, xp, S, S + 4.5, zi, zi + 0.12); }
  const [en] = contorno([[xp, zi + 0.12], [xp, 3.72]], true);   // cara de la puerta (mira al noroeste)
  puerta(en, 1.75, 1.8, 2.15, S + 0.02, { key: 'glassOff', reveal: 'white', depth: 0.12, vidrio: false });
  for (const u of [0.85, 1.75, 2.65]) caja('white', en, u - 0.05, u + 0.05, 0.02, 2.17, -0.17, -0.06); for (const d of [0.05, 0.95, 2.1]) caja('white', en, 0.85, 2.65, d, d + 0.09, -0.17, -0.07);
  vent(en, 0.1, 0.75, 0.05, 2.17, [1, 2]); vent(en, 2.75, 3.15, 0.05, 2.17, [1, 2]); vent(en, 0.1, 3.15, 2.3, 4.2, [4, 2]); vent(en, 0.1, 3.15, 4.35, 5.7, [4, 1]); muro('white', en, S, S + 6.2);
  // descanso y escalones hasta el césped (supuesto por la app plana)
  bx('stone', -7.35, xp, -S - 0.1, 0, 0.5, 3.7); for (let i = 0; i < 12; i++) bx('stone', -7.35 - (i + 1) * 0.31, -7.35 - i * 0.31, -S - 0.1, -S * (i + 1) / 13, 0.62, 2.8);

  const edificio = K.armar(scene);
  K.plano(scene, K.TX.grass, 300, 300, 0, 0, -0.02, 'pasto');
  return { titulo: 'Science Building', edificio, sub: '1991. Medidas del plano del edificio; colores de la aérea de 2026.',
    cams: { sur1991: { nombre: 'Esquina sur (1991)', p: [25, 1.8, 23], t: [6, 4.6, 3], fov: 42, foto: 'science-1991' }, aerea: { nombre: 'Aérea norte', p: [-14, 38, -50], t: [0, 4, 0], fov: 34, foto: 'ogfield-aerea' },
      entrada: { nombre: 'Entrada (noroeste)', p: [-30, 5, 2], t: [-6, 4.5, 0], fov: 46 }, sudoeste: { nombre: 'Sudoeste', p: [2, 5, 38], t: [2, 4.5, 0], fov: 44 }, sudeste: { nombre: 'Sudeste', p: [38, 5, -4], t: [0, 4.5, 0], fov: 44 }, noreste: { nombre: 'Noreste', p: [4, 5, -36], t: [2, 4.5, 0], fov: 46 } } };
}
