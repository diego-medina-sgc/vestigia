// Edificios pegados a otros, con las medidas de los planos de Matías, en los ejes del edificio al que se pegan:
//  - crearOficinas (ejes de maths.js: +x = noroeste, +z = noreste): Flagpole Cottage (1924) y Senior Management Offices.
//    Plano "Matematicas" (planta baja, planta alta, techos y cortes): los tres forman un solo conjunto en L. Posición afinada con
//    el satélite. Cottage de 4,5 m de ancho y dos plantas con el bañito más bajo en la punta; oficinas a dos aguas, cruzadas; cuerpo
//    chico de la escalera con la puerta (acá va la parada College); al sudoeste, un cuerpo bajo con terraza.
//    Sin foto exterior: el aspecto (crema, zócalo de ladrillo, marcos verdes, tejas) sigue al de Maths.
//  - crearVestuario (ejes de biblioteca.js: +x = norte, +z = este): Day Girls' Changing Room, el bloque de 25,6 m que va pegado a la
//    Library de un lado y a la carpa de la pileta del otro (plano general y satélite), y la pérgola negra del rincón (foto de Diego, 2026).
// De los planos salen solo contorno, medidas, alturas, techos y aberturas de fachada.
import * as THREE from 'three';
import { std, tri, quad } from './musica.js?v=2';

const teñido = (m, color) => { const n = m.clone(); n.color = new THREE.Color(color); n.name = m.name; n.userData = { ...m.userData, tinte: color }; return n; };
// grupo ubicado igual que la receta del edificio vecino
function marco(u, id) { const g = new THREE.Group(), piv = new THREE.Group(); g.position.set(-u.mc[0], 0, -u.mc[1]); piv.add(g); piv.rotation.y = u.giro; piv.position.set(u.x, 0, u.z); piv.userData.id = id; return { piv, g }; }
function util(G, K) {
  const pone = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
  const caja = (x0, x1, y0, y1, z0, z1, m) => pone(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), m);
  // caja apoyada en una cara: eje normal ('x' o 'z'), plano, sentido, tramo a lo largo [a, b], alturas y salientes
  const cara = (eje, p, s, a, b, y0, y1, d0, d1, m) => { const q = [p + s * d0, p + s * d1].sort((i, j) => i - j); return eje === 'x' ? caja(q[0], q[1], y0, y1, a, b, m) : caja(a, b, y0, y1, q[0], q[1], m); };
  // ventana: marco saliente, vidrio y parantes; alféizar abajo
  const ventana = (eje, p, s, c, y, w, h, mk, { luz = false, cols = 2, filas = 2, alf = null } = {}) => {
    cara(eje, p, s, c - w / 2 - .07, c + w / 2 + .07, y - .07, y + h + .07, -.02, .03, mk); cara(eje, p, s, c - w / 2, c + w / 2, y, y + h, 0, .045, luz ? K.M.glass : K.M.glassOff);
    for (let i = 1; i < cols; i++) { const q = c - w / 2 + w * i / cols; cara(eje, p, s, q - .025, q + .025, y, y + h, 0, .06, mk); }
    for (let i = 1; i < filas; i++) { const q = y + h * i / filas; cara(eje, p, s, c - w / 2, c + w / 2, q - .025, q + .025, 0, .06, mk); }
    if (alf) cara(eje, p, s, c - w / 2 - .12, c + w / 2 + .12, y - .17, y - .07, 0, .11, alf);
  };
  const puerta = (eje, p, s, c, w, h, m, y0 = 0) => { cara(eje, p, s, c - w / 2 - .1, c + w / 2 + .1, y0, y0 + h + .1, -.02, .04, m); cara(eje, p, s, c - w / 2 + .1, c + w / 2 - .1, y0 + h * .5, y0 + h - .15, 0, .06, K.M.glassOff); cara(eje, p, s, c - .03, c + .03, y0, y0 + h, 0, .07, m); };
  // techo a dos aguas con hastiales; eje de la cumbrera 'x' o 'z'
  const dosAguas = (x0, x1, z0, z1, y, rise, eje, techo, muro, ov = .4) => {
    const P = eje === 'z' ? (t, h, l) => [t, h, l] : (t, h, l) => [l, h, t], [a, b, c, d] = eje === 'z' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
    const m = (a + b) / 2, k = rise / ((b - a) / 2), ye = y - ov * k, c1 = c - ov * .8, d1 = d + ov * .8, e = .09;
    const t = []; for (const [q, s] of [[a, -1], [b, 1]]) t.push(...quad(P(q + s * ov, ye + e, c1), P(q + s * ov, ye + e, d1), P(m, y + rise + e, d1), P(m, y + rise + e, c1)));
    G.add(tri(t, techo));
    const w = []; for (const l of [c, d]) w.push(P(a, y, l), P(b, y, l), P(m, y + rise, l)); G.add(tri(w, muro));
    const f = []; for (const q of [a - ov, b + ov]) f.push(...quad(P(q, ye - .1, c1), P(q, ye - .1, d1), P(q, ye + e, d1), P(q, ye + e, c1)));
    for (const l of [c1, d1]) for (const q of [a - ov, b + ov]) f.push(...quad(P(q, ye - .1, l), P(m, y + rise - .12, l), P(m, y + rise + e, l), P(q, ye + e, l)));
    G.add(tri(f, K.M.white));
  };
  return { pone, caja, cara, ventana, puerta, dosAguas };
}

export function crearOficinas(K, UBIC) {
  const crema = teñido(K.M.stucco, '#E8DABB'), lad = std('ofLadrillo', '#A0604A'), verde = std('ofMarco', '#2F4A3B', { roughness: .55 }), alf = std('ofAlfeizar', '#A9473A'), teja = teñido(K.M.roof, '#D9C3B4'), losa = std('ofLosa', '#A9A59B');
  const O = { alf };
  /* ---- Flagpole Cottage ---- */
  const C = marco(UBIC.maths, null); { const { caja, ventana, puerta, dosAguas } = util(C.g, K), X0 = 7.7, X1 = 12.2, Z0 = -30.0, Z1 = -21.1, H = 5.4;
    caja(X0, X1, 0, H, Z0, Z1, crema); caja(X0 - .05, X1 + .05, 0, .7, Z0 - .05, Z1, lad); caja(X0 - .04, X1 + .04, 2.75, 2.92, Z0 - .04, Z1, lad);
    dosAguas(X0, X1, Z0, Z1 + 1, H, 2.1, 'z', teja, crema);
    caja(X0, X0 + 3.3, 0, 4.9, Z0 - 1.6, Z0, crema); caja(X0 - .05, X0 + 3.35, 0, .7, Z0 - 1.65, Z0, lad); dosAguas(X0, X0 + 3.3, Z0 - 1.6, Z0 - .35, 4.9, 1.35, 'z', teja, crema, .3);
    puerta('x', X1, 1, -29.05, .95, 2.15, verde);                                                     // frente noroeste, al patio
    for (const [z, w, l] of [[-27.4, 1.2, 1], [-25.0, 1.5, 0], [-22.4, 1.4, 0]]) { ventana('x', X1, 1, z, .95, w, 1.35, verde, { ...O, luz: !!l, filas: 3 }); ventana('x', X1, 1, z, 3.65, w, 1.15, verde, { ...O, luz: !l && z > -24 }); }
    ventana('x', X0, -1, -24.4, .95, 1.1, 1.3, verde, O); puerta('x', X0, -1, -22.1, .85, 2.1, verde);   // lado de la escalera: casi ciego
    ventana('z', Z0 - 1.6, -1, X0 + 1.6, 3.5, .7, .8, verde, O); puerta('z', Z0 - 1.6, -1, X0 + 1.6, .85, 2.1, verde); }
  /* ---- Senior Management Offices ---- */
  const S = marco(UBIC.maths, 'collegehoy'); { const { caja, cara, ventana, puerta, dosAguas } = util(S.g, K), X0 = -.1, X1 = 12.35, Z0 = -21.2, Z1 = -14.65, H = 6.0;
    caja(X0, X1, 0, H, Z0, Z1, crema); caja(X0 - .05, X1 + .05, 0, .8, Z0 - .05, Z1 + .05, lad); caja(X0 - .05, X1 + .05, 3.1, 3.28, Z0 - .05, Z1 + .05, lad);
    dosAguas(X0, X1, Z0, Z1, H, 2.9, 'x', teja, crema, .45);
    for (const [p, s] of [[X1, 1], [X0, -1]]) { ventana('x', p, s, -17.95, 1.0, 1.5, 1.6, verde, { ...O, luz: s > 0, cols: 3, filas: 3 }); ventana('x', p, s, -17.95, 3.95, 1.5, 1.3, verde, { ...O, cols: 3 }); }
    for (const y of [1.0, 3.9]) ventana('z', Z1, 1, 10.6, y, 1.3, 1.4, verde, { ...O, luz: y > 2 });      // noreste, al patio
    for (const x of [6.7, 5.5]) for (const y of [1.5, 4.1]) ventana('z', Z0, -1, x, y, .65, .85, verde, O);  // sudoeste, entre el cottage y la terraza
    // cuerpo de la escalera, en el rincón con Maths: puerta de entrada (parada College) y techo a un agua que cae al noreste
    { const a = 4.4, b = 8.85, c = Z1, d = -11.5, y0 = 5.7, y1 = 4.55; caja(a, b, 0, y1, c, d, crema); caja(a, b + .05, 0, .8, c, d + .05, lad);
      S.g.add(tri([[b, y1, c], [b, y1, d], [b, y0, c]], crema)); S.g.add(tri(quad([a, y0 + .1, c], [b + .35, y0 + .1, c], [b + .35, y1 - .03, d + .35], [a, y1 - .03, d + .35]), teja));
      const zf = d + .05; puerta('z', zf, 1, 7.3, 1.1, 2.3, verde, .12); caja(6.4, 8.2, 0, .12, d, d + 1.1, losa);
      caja(6.35, 8.25, 2.68, 2.78, d, d + 1.05, verde); for (const x of [6.45, 8.15]) cara('z', d, 1, x - .04, x + .04, 2.25, 2.68, .05, .6, verde);   // alerito sobre la puerta
      caja(8.42, 8.8, 1.62, 1.9, zf, zf + .03, std('ofPlaca', '#1B1547')); ventana('z', zf, 1, 5.4, 1.1, .8, 1.3, verde, O); ventana('z', zf, 1, 7.3, 3.2, 1.1, .95, verde, { ...O, luz: true }); }
    // cuerpo bajo con terraza
    { const a = 0, b = 4.75, c = -25.3, d = Z0; caja(a, b, 0, 3.3, c, d, crema); caja(a - .05, b + .05, 0, .8, c - .05, d, lad); caja(a + .2, b - .2, 3.3, 3.36, c + .2, d, losa);
      for (const q of [[a, a + .2, c, d], [b - .2, b, c, d], [a, b, c, c + .2]]) caja(q[0], q[1], 3.3, 4.2, q[2], q[3], crema); caja(a - .04, b + .04, 4.2, 4.28, c - .04, c + .24, lad);
      ventana('z', c, -1, 2.4, 1.0, 1.5, 1.4, verde, { ...O, cols: 3 }); ventana('x', a, -1, -23.3, 1.0, 1.3, 1.4, verde, O); ventana('x', b, 1, -23.3, 1.0, 1.1, 1.4, verde, O); } }
  return [{ g: C.piv, obra: 'y1924' }, { g: S.piv, obra: 'maths' }];
}

export function crearVestuario(K, UBIC) {
  const blanco = std('veRevoque', '#F1EBE3', { roughness: .95 }), lad = std('veLadrillo', '#A4674C'), chapa = std('veChapa', '#9AA5A8', { roughness: .55, metalness: .3 }), negro = std('veNegro', '#1D1E20', { roughness: .5, metalness: .3 }), alu = std('veAlu', '#ECEDEB', { roughness: .5 }),
    membrana = std('veMembrana', '#B2694B'), madera = std('veMadera', '#A5663C');
  const V = marco(UBIC.biblioteca, null), { caja, cara, ventana } = util(V.g, K);
  const N = -5.15, M = -12.6, S = -15.25, W = -17.8, E = 7.8, H = 4.15, HC = 5.0, XC = -10.6;   // N: contra la Library; S: contra la carpa de la pileta; W/E: puntas oeste y este
  caja(M, N, 0, H, W, E, blanco); caja(S, M, 0, 3.3, W + .3, 7.3, blanco); caja(S, M, 3.3, 3.42, W + .2, 7.35, membrana);
  // chapa: cae hacia el norte (canaleta y caño de la foto) y, más corta, hacia la pileta
  V.g.add(tri([...quad([N + .3, H + .04, W - .2], [N + .3, H + .04, -5], [XC, HC, -5], [XC, HC, W - .2]), ...quad([N, H + .08, -5], [N, H + .08, E + .2], [XC, HC, E + .2], [XC, HC, -5]), ...quad([M - .15, H + .25, W - .2], [M - .15, H + .25, E + .2], [XC, HC, E + .2], [XC, HC, W - .2])], chapa));
  V.g.add(tri([W, E].flatMap(z => [[N, H, z], [M, H, z], [XC, HC - .04, z], [M, H, z], [M, H + .2, z], [XC, HC - .04, z]]), blanco));
  caja(N + .24, N + .36, H - .12, H + .06, W - .2, -5.4, negro); caja(M - .02, M, H - .1, H + .25, W, E, blanco);
  // rincón con la Library (foto): paño de ladrillo con ventana alta de tres paños, puerta doble oscura con dos escalones; después, revoque
  cara('x', N, 1, -9.3, -5.0, 0, 3.25, 0, .06, lad); ventana('x', N + .06, 1, -7.1, 2.1, 2.7, .95, alu, { cols: 3, filas: 1 });
  cara('x', N, 1, -11.05, -9.45, .3, 2.75, 0, .05, alu); cara('x', N, 1, -10.95, -9.55, .3, 2.65, .04, .08, negro); cara('x', N, 1, -10.27, -10.23, .3, 2.65, .08, .1, alu);
  caja(N, N + .9, 0, .15, -11.2, -9.4, madera); caja(N, N + .5, .15, .3, -11.1, -9.5, madera);
  caja(N, N + .1, .1, H - .1, -11.55, -11.43, alu); ventana('x', N, 1, -13.0, 2.05, 1.9, 1.05, alu, { cols: 2, filas: 1, luz: true, alf: lad }); ventana('x', N, 1, -16.0, 2.05, 1.4, 1.05, alu, { cols: 2, filas: 1, alf: lad });
  // puntas: ventanas altas de vestuario (sin foto)
  for (const x of [-7.4, -11.0]) ventana('z', W, -1, x, 2.1, 1.6, .9, alu, { cols: 2, filas: 1, alf: lad }); for (const x of [-7.4, -11.0]) ventana('z', E, 1, x, 2.1, 1.6, .9, alu, { cols: 2, filas: 1, alf: lad });
  // pérgola negra (2026): vigas contra las dos paredes, una columna en la esquina de afuera y listones
  const P = marco(UBIC.biblioteca, null), p = util(P.g, K).caja, y0 = 3.05, y1 = 3.2, xa = N + .08, xb = -.1, za = -11.4, zb = -5.42;
  p(xa, xb, y0, y1, zb - .1, zb, negro); p(xa, xb, y0, y1, za, za + .1, negro); p(xa, xa + .1, y0, y1, za, zb, negro); p(xb - .1, xb, y0, y1, za, zb, negro); p(xb - .13, xb + .01, 0, y0, za - .02, za + .12, negro);
  for (let z = za + .5; z < zb - .2; z += .5) p(xa, xb, y1 - .06, y1 + .02, z, z + .05, negro);
  return [{ g: V.piv, obra: '' }, { g: P.piv, obra: '@2026' }];
}
