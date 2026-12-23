// Capilla (1914, gótico inglés temprano, Chambers & Thomas).
// Planta: contorno del mapa (campus.geojson, sid capilla) rotado a su eje (16,6° al norte del este) y en metros, y la
// implantación general (SGC General Implantation AUTOCAD 2025.pdf, "CHAPEL"): nave + crucero que sale a los dos lados +
// presbiterio corto al este; la torre está en la esquina SUROESTE (el polígono de torre del mapa la pone al centro del
// frente y está mal: el CAD y todas las fotos del frente la muestran a la derecha del pórtico, saliendo hacia el sur).
//   nave u 3,1-14,3 / v -6,3-3,7; crucero u 14,3-21,6 / v -9,3-6,7; presbiterio u 21,5-25,1 / v -5,2-2,5.
// Fachadas (ficha capilla.md, ~30 fotos exteriores):
//   FRENTE (oeste): pórtico saliente a dos aguas con arco apuntado grande y reja, cruz en el vértice; atrás el hastial
//     de la nave con tres lancetas (la del medio más alta); a la derecha la torre, unida al pórtico por un tramo bajo
//     con techito de tejas, una lanceta chica y la placa de bronce (fotos 4, 6, 254-256, 262, 548-549, 131).
//   COSTADO SUR (el de la calle): torre a la izquierda, lanceta, dos ventanas de tres luces, crucero con lanceta alta,
//     y el techo grande que sigue hasta el este con lucarnas triangulares (fotos 2, 79/b28, 244/capilla-1, 617).
//   En la cara oeste del brazo sur del crucero, la puerta lateral con escalones (fotos 3, 6, 243, 254, 265).
//   Torre: base cuadrada con un contrafuerte diagonal enorme en la esquina SO rematado a dos aguas, cuerpo del reloj
//     ochavado con broches en las esquinas, almenas, cuatro relojes de esfera negra y mástil (fotos 239, 253, 256).
//   Alturas medidas en las fotos lejanas (79, 2): alero ~3,3 m, cumbrera ~9,1 m, torre ~9,9 m con las almenas.
//   NORTE y ESTE: no hay foto exterior; se repite el costado sur y la ventana del altar sale de las fotos de adentro.
// Ejes acá: x = este (u - 12,75), z = sur (-(v + 1,3)).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, face, cuerpo, gable, lanceta, lancetas, add, tubo } = K;
  const X = u => u - 12.75, Z = v => -(v + 1.3);
  // ladrillo a la vista rojizo-marrón, muy variado (al sol tira a rojo: fotos 6, 131; a la sombra marrón: 2, 79)
  K.tono('brick', { ladrillo: ['#6A4537', '#5C3B30', '#774D3C', '#523429', '#80553F', '#633F33', '#6F4838'], mortero: '#776A5E', blender: { c1: '#5E3D31', c2: '#6E4838', v0: '#4A3027', v1: '#7C5240', mortero: '#73675B' } });
  // tejas planas de arcilla marrón rojizo, en hileras marcadas
  K.tono('roof', { tejas: ['#6E5244', '#5F463A', '#7A5B4B', '#664C40', '#82614F', '#573F35'], fondo: '#2a1d17', blender: { c1: '#5E4538', c2: '#6E5242', v0: '#4E392F', v1: '#7E5E4C', liquen: '#8a8577' } });
  M.roof.map.userData.m = 4.0;
  K.M.stone.color.set('#cfc6b6'); K.M.stone.userData = { c1: '#A39A8A', c2: '#B8AE9C' };
  // relojes: esfera negra con números blancos, en un recuadro oscuro (otro nombre: Blender lo deja en color plano)
  const mEsfera = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: .5, side: THREE.DoubleSide, name: 'esfera' });
  const mCaja = new THREE.MeshStandardMaterial({ color: 0x2a211c, roughness: .8, side: THREE.DoubleSide, name: 'caja_reloj' });
  function reloj(x, y, z, rotY, r) {
    const c = add(new THREE.PlaneGeometry(r * 2.5, r * 2.5), mCaja, x, y, z); c.rotation.y = rotY;
    const d = add(new THREE.CircleGeometry(r, 40), mEsfera, x + Math.sin(rotY) * 0.01, y, z + Math.cos(rotY) * 0.01); d.rotation.y = rotY;
    const ring = add(new THREE.TorusGeometry(r, 0.04, 8, 40), M.white, x, y, z); ring.rotation.y = rotY;
    for (let k = 0; k < 12; k++) { const tk = add(new THREE.BoxGeometry(0.04, 0.12, 0.01), M.white, x + Math.sin(rotY) * 0.02, y, z + Math.cos(rotY) * 0.02); tk.rotation.y = rotY; tk.rotateZ(k / 12 * Math.PI * 2); tk.translateY(r * 0.8); }
    for (const [len, ang] of [[r * 0.7, 0.6], [r * 0.5, 2.4]]) { const h = add(new THREE.BoxGeometry(0.04, len, 0.02), M.white, x + Math.sin(rotY) * 0.03, y, z + Math.cos(rotY) * 0.03); h.rotation.y = rotY; h.rotateZ(ang); h.translateY(len / 2); }
  }
  // remates (hastiales, broches, contrafuertes): ladrillo gastado más claro; nombre 'brick' para Blender
  M.remate = new THREE.MeshStandardMaterial({ color: 0x6a5548, roughness: .9, side: THREE.DoubleSide, name: 'brick' });
  M.remate.userData = M.brick.userData;
  // contrafuerte escalonado todo de ladrillo con tapas de ladrillo gastado
  function contrafuerte(w, u, ancho, alto, prof) {
    lbox('brick', w, u - ancho / 2, u + ancho / 2, 0, alto * 0.55, 0, prof);
    lbox('brick', w, u - ancho / 2, u + ancho / 2, alto * 0.55, alto, 0, prof * 0.6);
    lbox('remate', w, u - ancho / 2 - 0.03, u + ancho / 2 + 0.03, alto * 0.55 - 0.08, alto * 0.55, prof * 0.6, prof + 0.03);
    lbox('remate', w, u - ancho / 2 - 0.03, u + ancho / 2 + 0.03, alto, alto + 0.1, -0.02, prof * 0.6 + 0.03);
  }
  // lanceta "pintada" (hueco oscuro en punta) para caras en diagonal, donde el kit no puede abrir la pared
  function lancetaPlana(x, y, z, rotY, an, al) {
    const s = new THREE.Shape(), h = an * 0.866, ys = al - h;
    s.moveTo(-an / 2, 0); s.lineTo(an / 2, 0); s.lineTo(an / 2, ys);
    for (let i = 1; i <= 8; i++) { const t = Math.PI / 3 * i / 8; s.lineTo(-an / 2 + an * Math.cos(t), ys + an * Math.sin(t)); }
    for (let i = 7; i >= 0; i--) { const t = Math.PI - Math.PI / 3 * i / 8; s.lineTo(an / 2 + an * Math.cos(t), ys + an * Math.sin(t)); }
    const m = add(new THREE.ShapeGeometry(s), M.interior, x, y, z); m.rotation.y = rotY;
    const sill = add(new THREE.BoxGeometry(an + 0.16, 0.1, 0.14), M.stone, x, y - 0.05, z); sill.rotation.y = rotY;
  }
  // bloque (y su tapa a dos aguas) en diagonal: C esquina, d hacia afuera, e de costado; s a lo largo de d, w de costado
  const DP = (C, d, e, s, w, y) => V(C[0] + d[0] * s + e[0] * w, y, C[1] + d[1] * s + e[1] * w);
  function bloqueDiag(key, C, d, e, s0, s1, an, y0, y1) {
    const P = (s, w, y) => DP(C, d, e, s, w, y), a = an / 2;
    face(key, [P(s1, -a, y0), P(s1, a, y0), P(s1, a, y1), P(s1, -a, y1)]);
    face(key, [P(s0, a, y0), P(s0, -a, y0), P(s0, -a, y1), P(s0, a, y1)]);
    face(key, [P(s0, -a, y0), P(s1, -a, y0), P(s1, -a, y1), P(s0, -a, y1)]);
    face(key, [P(s1, a, y0), P(s0, a, y0), P(s0, a, y1), P(s1, a, y1)]);
    face(key, [P(s0, -a, y1), P(s1, -a, y1), P(s1, a, y1), P(s0, a, y1)]);
  }
  function tapaDiag(C, d, e, s0, s1, an, y, rise) {
    const P = (s, w, yy) => DP(C, d, e, s, w, yy), a = an / 2 + 0.06, s2 = s1 + 0.08;
    face('remate', [P(s0, -a, y), P(s2, -a, y), P(s2, 0, y + rise), P(s0, 0, y + rise)]);
    face('remate', [P(s2, a, y), P(s0, a, y), P(s0, 0, y + rise), P(s2, 0, y + rise)]);
    face('brick', [P(s1, -an / 2, y), P(s1, an / 2, y), P(s1, 0, y + rise * (an / 2) / a)]);
  }

  const EAVE = 3.3, RISE = 5.8;                          // alero y subida del techo de la nave (fotos 79 y 2)
  const pend = RISE / 5;                                 // pendiente (alto / medio ancho de la nave)
  const nave = [X(3.1), X(14.3), Z(3.7), Z(-6.3)];       // x0 x1 z0 z1  (-9,65 a 1,55; -5 a 5)
  const cruc = [X(14.3), X(21.6), Z(6.7), Z(-9.3)];
  const pres = [X(21.5), X(25.1), Z(2.5), Z(-5.2)];
  // torre (esquina SO): cuadrada de 3,8 m, adelantada 1,6 m del hastial y metida 1,2 m dentro del ancho de la nave
  const torre = [nave[0] - 1.6, nave[0] + 2.2, nave[3] - 1.2, nave[3] + 2.6];
  const TQ = 7.4;                                        // alto del cuerpo cuadrado; arriba, el ochavado del reloj
  // pórtico centrado en el hastial y tramo bajo que lo une con la torre
  const porc = [nave[0] - 2.6, nave[0], -3.1, 3.1], PE = 3.0, PR = 3.3;
  const tramo = [torre[0], nave[0], porc[3], torre[2]];

  // ---- aberturas (antes de las paredes) ----
  // costado sur (calle): lanceta junto a la torre y dos ventanas de tres luces; el norte repite las ventanas
  const naveS = wall(nave[0], nave[3], nave[1], nave[3], 0, 1), naveN = wall(nave[1], nave[2], nave[0], nave[2], 0, -1);
  for (const u of [6.8, 9.7]) { lancetas(naveS, u, 1.0, 1.45, 1.5, 3); lancetas(naveN, naveN.L - u, 1.0, 1.45, 1.5, 3); }
  lanceta(naveS, 4.0, 1.0, 0.5, 1.8, { hood: true });
  lancetas(naveN, naveN.L - 4.0, 1.0, 1.45, 1.5, 3);
  // hastial del frente: tres lancetas, la central más alta (fotos 255, 256)
  const naveO = wall(nave[0], nave[2], nave[0], nave[3], -1, 0);
  lanceta(naveO, 5, 4.9, 0.8, 2.4, { hood: true });
  for (const s of [-1, 1]) lanceta(naveO, 5 + s * 1.75, 4.5, 0.6, 1.6, { hood: true });
  // crucero: lanceta alta en cada hastial; en la cara oeste del brazo sur, la puerta lateral con escalones
  const crS = wall(cruc[0], cruc[3], cruc[1], cruc[3], 0, 1), crN = wall(cruc[1], cruc[2], cruc[0], cruc[2], 0, -1);
  lanceta(crS, crS.L / 2, 1.5, 0.9, 4.2, { hood: true }); lanceta(crN, crN.L / 2, 1.5, 0.9, 4.2, { hood: true });
  const crE = wall(cruc[1], cruc[3], cruc[1], cruc[2], 1, 0), crO = wall(cruc[0], cruc[2], cruc[0], cruc[3], -1, 0);
  lanceta(crE, 1.4, 1.4, 0.55, 1.8); lanceta(crE, crE.L - 1.4, 1.4, 0.55, 1.8);
  lanceta(crO, 1.4, 1.4, 0.55, 1.8);
  K.puerta(crO, 14.3, 1.05, 2.15, 0.3, { vidrio: false, reveal: 'brick', depth: 0.3 });
  const prE = wall(pres[1], pres[3], pres[1], pres[2], 1, 0);
  // la ventana del altar (vitral del Buen Pastor): tres luces altas al centro y dos más bajas a los costados
  lancetas(prE, prE.L / 2, 1.6, 2.4, 3.6, 3, { depth: 0.25 });
  for (const s of [-1, 1]) lanceta(prE, prE.L / 2 + s * 1.65, 1.6, 0.55, 2.5);
  const prS = wall(pres[0], pres[3], pres[1], pres[3], 0, 1), prN = wall(pres[1], pres[2], pres[0], pres[2], 0, -1);
  lanceta(prS, prS.L - 1.6, 1.5, 0.55, 2.0); lanceta(prN, 1.6, 1.5, 0.55, 2.0);
  // pórtico: arco apuntado grande (reja negra, adentro oscuro)
  const poO = wall(porc[0], porc[2], porc[0], porc[3], -1, 0);
  lanceta(poO, poO.L / 2, 0, 2.4, 3.7, { glass: 'dark', reveal: 'brick', depth: 0.55 });
  // tramo bajo entre pórtico y torre: lanceta chica
  const trO = wall(tramo[0], tramo[2], tramo[0], tramo[3], -1, 0);
  lanceta(trO, trO.L / 2, 1.0, 0.3, 1.15);
  // torre: sin puerta en el costado sur (Diego), sólo una ventana ojival angosta; lancetas chicas arriba
  const toO = wall(torre[0], torre[2], torre[0], torre[3], -1, 0), toS = wall(torre[0], torre[3], torre[1], torre[3], 0, 1);
  const toN = wall(torre[1], torre[2], torre[0], torre[2], 0, -1), toE = wall(torre[1], torre[3], torre[1], torre[2], 1, 0);
  lanceta(toS, 1.75, 1.6, 0.5, 2.6, { hood: true });
  lanceta(toO, 1.35, 5.0, 0.34, 1.0); lanceta(toS, 2.1, 5.0, 0.34, 1.0); lanceta(toN, toN.L / 2, 5.4, 0.34, 1.0); lanceta(toE, 1.2, 5.0, 0.34, 1.0);

  // ---- paredes ----
  cuerpo('brick', nave[0], nave[1], 0, EAVE, nave[2], nave[3], { sinEste: true });
  cuerpo('brick', cruc[0], cruc[1], 0, EAVE, cruc[2], cruc[3]);
  cuerpo('brick', pres[0], pres[1], 0, EAVE, pres[2], pres[3], { sinOeste: true });
  cuerpo('brick', torre[0], torre[1], 0, TQ, torre[2], torre[3]);
  cuerpo('brick', porc[0], porc[1], 0, PE, porc[2], porc[3], { sinEste: true });
  cuerpo('brick', tramo[0], tramo[1], 0, PE, tramo[2], tramo[3], { sinEste: true, sinFrente: true, sinFondo: true });
  // zócalo de ladrillo apenas saliente
  for (const b of [nave, cruc, pres, porc]) K.band('brick', b[0], b[1], b[2], b[3], 0, 0.5, 0.06);
  K.band('remate', torre[0], torre[1], torre[2], torre[3], 0, 0.6, 0.1);

  // ---- techos ----
  // el techo grande corre de punta a punta (nave + crucero) con la misma cumbrera; crucero y presbiterio más bajos
  const ovN = 0.45, yoN = EAVE - ovN * pend;
  gable(nave[0], cruc[1], nave[2], nave[3], EAVE, RISE, { eje: 'x', wall: 'brick', ov: ovN, ovGable: 0.25, coping: 'remate', canaleta: false });
  tubo(V(torre[1], yoN - 0.08, nave[3] + ovN), V(nave[1] - 0.3, yoN - 0.08, nave[3] + ovN), 0.09, M.lead);
  tubo(V(nave[0] - 0.25, yoN - 0.08, nave[2] - ovN), V(nave[1] - 0.3, yoN - 0.08, nave[2] - ovN), 0.09, M.lead);
  const rc = (cruc[1] - cruc[0]) / 2 * pend;
  gable(cruc[0], cruc[1], cruc[2], cruc[3], EAVE, rc, { eje: 'z', wall: 'brick', ov: 0.45, ovGable: 0.1, coping: 'remate' });
  const rp = (pres[3] - pres[2]) / 2 * pend;
  gable(pres[0], pres[1], pres[2], pres[3], EAVE, rp, { eje: 'x', wall: 'brick', ov: 0.4, ovGable: 0.1, coping: 'remate', sinOeste: true });
  // pórtico: dos aguas empinado con remate de ladrillo; el tramo bajo, un techito de tejas a un agua
  gable(porc[0], porc[1], porc[2], porc[3], PE, PR, { eje: 'x', wall: 'brick', ov: 0.3, ovGable: 0.15, coping: 'remate', sinEste: true });
  face('roof', [V(tramo[0] - 0.35, PE - 0.15, tramo[2]), V(tramo[0] - 0.35, PE - 0.15, tramo[3]), V(tramo[1], PE + 0.55, tramo[3]), V(tramo[1], PE + 0.55, tramo[2])]);
  // cruces de piedra: pórtico, hastial sur del crucero y presbiterio
  for (const [x, y, z] of [[porc[0], PE + PR + 0.35, 0], [cruc[0] + (cruc[1] - cruc[0]) / 2, EAVE + rc + 0.4, cruc[3]], [pres[1], EAVE + rp + 0.4, (pres[2] + pres[3]) / 2]]) { box('stone', x - 0.06, x + 0.06, y, y + 0.8, z - 0.06, z + 0.06); box('stone', x - 0.06, x + 0.06, y + 0.45, y + 0.57, z - 0.25, z + 0.25); box('stone', x - 0.25, x + 0.25, y + 0.45, y + 0.57, z - 0.06, z + 0.06); }
  // lucarnas de ventilación triangulares (fotos 2, 79, 244): tres por cara sobre la nave y una arriba del crucero
  const geo = (p, tri) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat().flatMap(i => p[i]), 3)); g.computeVertexNormals(); return g; };
  for (const s of [1, -1]) for (const [x, d] of [[-4.6, 2.5], [-1.7, 2.5], [0.6, 2.5], [6.2, 1.1]]) {
    const zc = (nave[2] + nave[3]) / 2, zf = zc + s * d, y = EAVE + RISE - d * pend;
    const w = 0.5, hc = 0.3, h = 0.45, L = 1.1;   // medio ancho, alto del cachete, alto del frontón, fondo (queda enterrado en el techo)
    const q = [[-w, 0], [w, 0], [w, hc], [0, hc + h], [-w, hc]];
    const p = [...q.map(([a, b]) => [x + a, y + b, zf]), ...q.map(([a, b]) => [x + a, y + b, zf - s * L])];
    add(geo(p, [[0, 1, 2], [0, 2, 4], [4, 2, 3]]), M.white, 0, 0, 0);
    add(geo(p, [[1, 6, 7], [1, 7, 2], [0, 4, 9], [0, 9, 5], [2, 7, 8], [2, 8, 3], [4, 3, 8], [4, 8, 9]]), M.roof, 0, 0, 0);
    box('dark', x - 0.36, x + 0.36, y + 0.05, y + hc + 0.2, Math.min(zf, zf + s * 0.02), Math.max(zf, zf + s * 0.02));
  }

  // ---- contrafuertes ----
  for (const u of [5.4, 8.25]) { contrafuerte(naveS, u, 0.6, 2.7, 0.45); contrafuerte(naveN, naveN.L - u, 0.6, 2.7, 0.45); }
  for (const w of [naveS, naveN]) contrafuerte(w, w === naveS ? w.L - 0.25 : 0.25, 0.5, 2.7, 0.45);
  contrafuerte(naveN, naveN.L - 0.4, 0.6, 2.7, 0.7);
  for (const w of [crS, crN]) for (const u of [0.45, w.L - 0.45]) contrafuerte(w, u, 0.75, 3.1, 1.1);
  for (const w of [crE, crO]) for (const u of [0.45, w.L - 0.45]) contrafuerte(w, u, 0.75, 3.1, 1.1);
  for (const u of [0.4, prE.L - 0.4]) contrafuerte(prE, u, 0.6, 3.0, 1.0);
  for (const u of [0.28, poO.L - 0.28]) contrafuerte(poO, u, 0.55, 2.5, 0.5);
  // escalones de la puerta lateral del crucero
  box('remate', cruc[0] - 1.0, cruc[0], 0, 0.15, 5.55, 7.05); box('remate', cruc[0] - 0.55, cruc[0], 0.15, 0.3, 5.55, 7.05);

  // ---- torre ----
  const S2 = Math.SQRT1_2;
  // contrafuerte diagonal grande de la esquina SO, rematado a dos aguas, con una lanceta (fotos 6, 253, 254)
  { const C = [torre[0], torre[3]], d = [-S2, S2], e = [S2, S2];
    bloqueDiag('brick', C, d, e, -0.7, 0.85, 1.8, 0, 3.0); bloqueDiag('brick', C, d, e, -0.7, 0.55, 1.55, 3.0, 5.7);
    tapaDiag(C, d, e, -0.7, 0.85, 1.8, 3.0, 0.3); tapaDiag(C, d, e, -0.7, 0.55, 1.55, 5.7, 0.9);
    const p = DP(C, d, e, 0.55 + 0.01, 0, 3.7); lancetaPlana(p.x, p.y, p.z, Math.atan2(d[0], d[1]), 0.4, 1.1); }
  // contrafuerte diagonal chico de la esquina SE
  { const C = [torre[1], torre[3]], d = [S2, S2], e = [-S2, S2];
    bloqueDiag('brick', C, d, e, -0.4, 0.9, 0.8, 0, 2.8); bloqueDiag('brick', C, d, e, -0.4, 0.6, 0.7, 2.8, 5.4);
    tapaDiag(C, d, e, -0.4, 0.9, 0.8, 2.8, 0.25); tapaDiag(C, d, e, -0.4, 0.6, 0.7, 5.4, 0.55); }
  // placa de bronce en el frente de la torre
  lbox('dark', toO, 0.45, 0.95, 1.45, 1.8, 0, 0.03);
  // retiro donde termina el cuerpo cuadrado
  K.band('remate', torre[0], torre[1], torre[2], torre[3], TQ - 0.15, TQ, 0.08);
  // cuerpo del reloj ochavado (caras rectas alineadas con la base) con broches en las esquinas
  const cx = (torre[0] + torre[1]) / 2, cz = (torre[2] + torre[3]) / 2, ap = (torre[1] - torre[0]) / 2;
  const oc = (r, k) => { const t = Math.PI / 8 + k * Math.PI / 4, R = r / Math.cos(Math.PI / 8); return [cx + R * Math.cos(t), cz + R * Math.sin(t)]; };
  const anillo = (key, r0, r1, y0, y1, k, t0 = 0, t1 = 1) => {      // tramo de anillo ochavado sobre la cara k
    const L = (r, t) => { const a = oc(r, k), b = oc(r, k + 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    const [o0, o1, i0, i1] = [L(r1, t0), L(r1, t1), L(r0, t0), L(r0, t1)];
    face(key, [V(o0[0], y0, o0[1]), V(o1[0], y0, o1[1]), V(o1[0], y1, o1[1]), V(o0[0], y1, o0[1])]);
    if (r0 > 0) face(key, [V(i1[0], y0, i1[1]), V(i0[0], y0, i0[1]), V(i0[0], y1, i0[1]), V(i1[0], y1, i1[1])]);
    face(key, [V(o0[0], y1, o0[1]), V(o1[0], y1, o1[1]), V(i1[0], y1, i1[1]), V(i0[0], y1, i0[1])]);
    if (t0 > 0 || t1 < 1) for (const [o, i] of [[o0, i0], [o1, i1]]) face(key, [V(o[0], y0, o[1]), V(i[0], y0, i[1]), V(i[0], y1, i[1]), V(o[0], y1, o[1])]);
  };
  const Y1 = 9.0;
  for (let k = 0; k < 8; k++) anillo('brick', 0, ap, TQ, Y1, k);
  for (const [k, C] of [[0, [torre[1], torre[3]]], [2, [torre[0], torre[3]]], [4, [torre[0], torre[2]]], [6, [torre[1], torre[2]]]]) {
    const a = oc(ap, k), b = oc(ap, k + 1), m = V((a[0] + b[0]) / 2, TQ + 1.0, (a[1] + b[1]) / 2);
    face('remate', [V(a[0], TQ, a[1]), V(C[0], TQ, C[1]), m]); face('remate', [V(C[0], TQ, C[1]), V(b[0], TQ, b[1]), m]);
  }
  // cornisa saliente, parapeto y almenas (un merlón en cada esquina, tronera al medio de cada cara)
  for (let k = 0; k < 8; k++) {
    anillo('remate', 0, ap + 0.14, Y1, Y1 + 0.22, k);
    anillo('brick', ap - 0.16, ap + 0.14, Y1 + 0.22, Y1 + 0.55, k);
    for (const [t0, t1] of [[0, 0.3], [0.7, 1]]) anillo('brick', ap - 0.16, ap + 0.14, Y1 + 0.55, Y1 + 0.95, k, t0, t1);
  }
  const reS = 0.4, ry = 8.2;
  reloj(cx, ry, torre[3] + 0.02, 0, reS); reloj(torre[0] - 0.02, ry, cz, -Math.PI / 2, reS);
  reloj(cx, ry, torre[2] - 0.02, Math.PI, reS); reloj(torre[1] + 0.02, ry, cz, Math.PI / 2, reS);
  tubo(V(cx, Y1 + 0.2, cz), V(cx, Y1 + 4.6, cz), 0.05, M.white);

  // ---- caños de lluvia ----
  for (const x of [torre[1] + 0.45, nave[1] - 0.3]) tubo(V(x, 0.1, nave[3] + 0.12), V(x, EAVE - 0.2, nave[3] + 0.12), 0.05, M.white);
  tubo(V(tramo[0] - 0.1, 0.1, tramo[3] - 0.25), V(tramo[0] - 0.1, PE - 0.2, tramo[3] - 0.25), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno: pasto, la calle que pasa por el costado sur, explanada de adoquines al frente, árboles de las fotos ----
  K.plano(scene, K.TX.grass, 1200, 1200, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.asphalt, 160, 5.5, 0, 17, 0.02, 'asfalto');
  // vereda de baldosas rojas alrededor del pórtico y la torre, y explanada de adoquines grises adelante
  K.camino(scene, porc[0] - 0.6, -4.2, porc[0] - 0.6, torre[3] + 2.2, 1.6, K.TX.pave, 'baldosa');
  K.camino(scene, torre[0] - 0.2, torre[3] + 1.3, torre[1] + 0.8, torre[3] + 1.3, 1.6, K.TX.pave, 'baldosa');
  K.plano(scene, K.TX.concrete, 5, 14, porc[0] - 3.9, 2.5, 0.015, 'adoquin');
  K.camino(scene, porc[0] - 2.5, 9, porc[0] - 2.5, 14.3, 1.6, K.TX.concrete, 'losa');
  K.camino(scene, 0.5, 9, 0.5, 14.3, 1.6, K.TX.concrete, 'losa');
  K.camino(scene, -1.0, 6.4, -1.0, 9.2, 1.6, K.TX.pave, 'baldosa');
  K.camino(scene, -1.0, 6.4, cruc[0] - 0.2, 6.4, 1.6, K.TX.pave, 'baldosa');
  // tacos de madera al borde de la calle y un banco
  for (let x = -40; x < 40; x += 3.2) box('wood', x - 0.25, x + 0.25, 0, 0.3, 20.2, 20.5);
  box('wood', 6, 8.2, 0.42, 0.5, 21.5, 22); for (const x of [6.2, 8]) box('stone', x - 0.12, x + 0.12, 0, 0.42, 21.55, 21.95);
  // cartel de la capilla al costado de la torre (fotos 6, 254, 255)
  for (const z of [10.6, 12.0]) box('dark', -4.9, -4.8, 0, 1.9, z - 0.05, z + 0.05);
  box('dark', -4.95, -4.85, 1.0, 1.9, 10.6, 12.0); box('white', -5.0, -4.96, 1.05, 1.85, 10.65, 11.95);
  K.armar(scene);
  const faroles = [], luces = [];
  for (const [x, z] of [[-14, 14], [10, 14], [-4, 21.5], [-5.6, 9.6]]) {
    const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 10), M.dark); pie.position.set(x, 1.8, z); scene.add(pie);
    const fm = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffd28a, emissiveIntensity: 0, name: 'farol' }); faroles.push(fm);
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 0.4, 12), fm); cab.position.set(x, 3.75, z); scene.add(cab);
    const pl = new THREE.PointLight(0xffc77a, 0, 20, 2); pl.position.set(x, 3.6, z); pl.userData.max = 35; scene.add(pl); luces.push(pl);
  }
  K.cedro(scene, -25, -15, 22, 6.5);                          // coníferas oscuras al noroeste (fotos 2, 6, 131)
  K.cedro(scene, -12, -26, 20, 6);
  K.palmera(scene, -15, -8, 15);                               // la palmera alta al norte del pórtico (fotos 4, 255, 548)
  K.arbol(scene, 12.5, 12.5, 9, 6, { flor: '#9C7FD6' });      // jacarandá en flor (capilla-1)
  K.arbol(scene, -42, 20, 11, 6);
  K.arbol(scene, 30, 16, 13, 7); K.arbol(scene, -34, -2, 12, 7); K.arbol(scene, 42, -26, 14, 8);
  // agapantos al sudoeste y arbustos bajos contra el costado sur
  for (const [x, z, r] of [[-15.5, 11.5, .8], [-13.6, 12.3, .8], [-11.6, 12.0, .7], [-9.8, 11.8, .7]]) K.arbusto(scene, x, z, r);
  for (const [x, z, r] of [[-5.0, 6.3, .6], [-2.6, 6.2, .5], [4.8, 9.3, .7]]) K.arbusto(scene, x, z, r);

  return {
    titulo: 'Capilla', edificio, faroles, luces,
    sub: 'Armada por código con el contorno del mapa, la implantación general y ~30 fotos (1914, gótico inglés). Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-36, 1.7, 8], t: [-9, 4.6, 1.5], fov: 45 },
      esquina: { nombre: 'Esquina', p: [-30, 1.7, 26], t: [-6, 4.8, 2], fov: 45 },
      lado: { nombre: 'Costado sur', p: [-4, 1.6, 40], t: [-15, 3.2, 0], fov: 50, foto: 'capilla-b28' },
      torre: { nombre: 'Jacarandá', p: [0, 1.7, 34], t: [-2, 5.2, 0], fov: 40, foto: 'capilla-1' },
      atras: { nombre: 'Atrás', p: [34, 5, -9], t: [6, 4, 0], fov: 45 },
      norte: { nombre: 'Costado norte', p: [-2, 2, -38], t: [0, 4, 0], fov: 45 },
      dron: { nombre: 'Dron', p: [-22, 30, 38], t: [0, 3, 0], fov: 40 },
    },
  };
}
