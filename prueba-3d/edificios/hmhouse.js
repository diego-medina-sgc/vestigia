// HM House (Headmaster's House, 1902): casa victoriana de dos plantas, revoque crema y techo de tejas coloradas.
// Fuentes:
// - Contorno del mapa (campus.geojson, sid hmhouse) pasado a los ejes de la receta con ubicaciones.json, y la
//   implantación general (SGC General Implantation AUTOCAD 2025): cuerpo principal de 17,6 m con el lado del jardín
//   (+z) recto; el lado de las fotos (-z) va escalonado: la punta +x retirada (10,2 m de fondo), una esquina en
//   diagonal (el porche), el cuerpo del hastial (13,2 m), un tramo 1 m más adelante y el ala que sale 4 m hacia -z
//   en la punta -x (13,2 × 6,1 m).
// - Fotos (todas desde el lado -z, que es el que da al camino del oeste): hmhouse-b30 (= Buildings-30), Buildings-31,
//   Drive 2020 DSC_8154 (sol pleno: crema y tejas coloradas), Hockey Pavilion Staff Room 2021 (18-07, más de frente,
//   con el sendero de lajas) y la de 1961 del libro (puerta vidriada de muchos paños).
//   * de izquierda (+x) a derecha (-x): tramo retirado liso en las dos plantas, techo a cuatro aguas; en el rincón,
//     porche vidriado de una planta con techito de tejas y la puerta; cuerpo con hastial al frente, ventanita abajo y
//     ventana de descanso de escalera a media altura; tramo con dos ventanas angostas arriba y una abajo; después el ala
//     (enredadera en su punta).
//   * guarda de ladrillo marrón rojizo a 3,3 m en todo el contorno; ventanas de marco marrón oscuro con arco rebajado
//     de ladrillo; caños de bajada negros en los quiebres; chimenea de ladrillo detrás del hastial.
//   * el cedro enorme a ~4 m del tramo retirado, con las ramas sobre el porche.
// - Puerta: la que marcó Diego en el mapa cae frente a la unión porche/hastial; las fotos y el plano ponen la entrada en
//   el porche del rincón (la diagonal del plano).
// - Lados +z (jardín), +x y -x: sin fotos; ventanas repartidas, sin inventar galerías.
// Ejes: x a lo largo del frente largo (+x = punta noroeste), z hacia el jardín (+z = noreste). Las fotos miran a -z.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, hip, win, add, tubo } = K;   // eslint-disable-line no-unused-vars
  // DSC_8154 (sol): revoque crema, tejas coloradas, guarda y arcos de ladrillo marrón rojizo
  K.tono('stucco', { revoque: '#E8DBB2', blender: {} });
  K.M.stucco.userData = { c1: '#E2D3A6', c2: '#EEE3C2' };
  K.tono('roof', { tejas: ['#9C5A40', '#A8664A', '#8E5038', '#B06E50', '#94563C', '#A05E44'], fondo: '#4a2a1e', blender: { c1: '#9A583E', c2: '#AE6A4C', v0: '#7E4632', v1: '#B87656', liquen: '#7d7466' } });
  K.tono('brick', { ladrillo: ['#7A3A28', '#6E3324', '#84402C', '#5F2C20', '#8A4630'], mortero: '#8E7462', blender: { c1: '#713524', c2: '#84402C', v0: '#5F2C20', v1: '#8A4630', mortero: '#8E7462' } });

  const FH = 3.3, H = 6.2;                    // planta baja y alero
  const P = [-7.5, 10.1, -3.65, 6.6];         // cuerpo principal (x0 x1 z0 z1): el frente -z del tramo retirado
  const BAY = [0.58, 5.17, -6.62, -3.65];     // cuerpo del hastial (escalera)
  const R = [-7.5, 0.58, -7.6, -3.65];        // tramo de las dos ventanas angostas, 1 m más adelante
  const W = [-15.6, -2.4, -11.6, -5.5];       // ala
  const ventana = (w, u, y, h = 1.9, ww = 0.95) => {
    win(w, u, y, ww, h, { frame: 'frame', grid: [2, 2], sash: true, reveal: 'stucco', sill: true, sillKey: 'stucco' });
    lbox('brick', w, u - ww / 2 - 0.12, u + ww / 2 + 0.12, y + h + 0.02, y + h + 0.24, 0, 0.04);   // arco rebajado de ladrillo
    lbox('brick', w, u - ww / 4, u + ww / 4, y + h + 0.24, y + h + 0.31, 0, 0.04);
  };

  // ---- lado de las fotos (-z) ----
  const bf = wall(BAY[1], BAY[2], BAY[0], BAY[2], 0, -1);       // frente del hastial
  const um = (BAY[1] - BAY[0]) / 2;
  ventana(bf, um, 0.6, 1.05, 0.6);                              // ventanita de planta baja
  ventana(bf, um, 2.55, 1.75, 1.2);                             // ventana del descanso de la escalera (cruza la guarda)
  const rf = wall(R[1], R[2], R[0], R[2], 0, -1);               // tramo de las dos ventanas angostas
  ventana(rf, 1.6, 0.7, 2.1, 0.8);
  for (const u of [1.05, 2.15]) ventana(rf, u, FH + 0.8, 1.9, 0.62);
  // el tramo retirado (P, z0) y el costado +x del hastial son lisos en las dos plantas: sin huecos
  // ---- jardín (+z) ----
  const fj = wall(P[0], P[3], P[1], P[3], 0, 1);
  K.puerta(fj, 8.8, 1.3, 2.5, 0, { key: 'frame', reveal: 'stucco', depth: 0.2 });
  for (const u of [2.0, 5.0, 12.6, 15.6]) ventana(fj, u, 0.85);
  for (const u of [2.0, 5.0, 8.8, 12.6, 15.6]) ventana(fj, u, FH + 0.7);
  // ---- punta +x ----
  const fx = wall(P[1], P[3], P[1], P[2], 1, 0);
  for (const u of [2.6, 7.4]) { ventana(fx, u, 0.85); ventana(fx, u, FH + 0.7); }
  // ---- punta -x del cuerpo principal ----
  const fo = wall(P[0], P[2], P[0], P[3], -1, 0);
  for (const u of [3.2, 7.4]) { ventana(fo, u, 0.85); ventana(fo, u, FH + 0.7); }
  // ---- ala ----
  const wf = wall(W[1], W[2], W[0], W[2], 0, -1), wo = wall(W[0], W[2], W[0], W[3], -1, 0);
  const wj = wall(W[0], W[3], P[0], W[3], 0, 1), wn = wall(W[1], W[3], W[1], W[2], 1, 0);
  for (const u of [2.2, 5.5, 8.8, 11.6]) { ventana(wf, u, 0.85); ventana(wf, u, FH + 0.7); }
  ventana(wo, 3.05, 0.85); ventana(wo, 3.05, FH + 0.7);
  for (const u of [2.5, 5.8]) { ventana(wj, u, 0.85); ventana(wj, u, FH + 0.7); }
  ventana(wn, 4.4, 0.9, 1.6, 1.5);                              // punta del ala hacia el sendero (foto Staff Room 2021)
  for (const u of [3.1, 5.0]) ventana(wn, u, FH + 0.7, 1.9, 0.8);

  cuerpo('stucco', P[0], P[1], 0, H, P[2], P[3]);
  cuerpo('stucco', BAY[0], BAY[1], 0, H, BAY[2], BAY[3], { sinFrente: true, sinOeste: true });
  cuerpo('stucco', R[0], R[1], 0, H, R[2], R[3], { sinFrente: true });
  cuerpo('stucco', W[0], W[1], 0, H, W[2], W[3]);

  // guarda de ladrillo entre pisos y zócalo de cemento
  for (const b of [P, BAY, R, W]) {
    if (b !== BAY) K.band('brick', b[0], b[1], b[2], b[3], FH - 0.06, FH + 0.16, 0.04);
    K.band('stone', b[0], b[1], b[2], b[3], 0, 0.28, 0.02);
  }
  // en el hastial la guarda se corta en la ventana del descanso (Buildings-31)
  const bs = wall(BAY[1], BAY[3], BAY[1], BAY[2], 1, 0), LB = BAY[1] - BAY[0];
  lbox('brick', bf, -0.04, um - 0.74, FH - 0.06, FH + 0.16, 0, 0.04); lbox('brick', bf, um + 0.74, LB + 0.04, FH - 0.06, FH + 0.16, 0, 0.04);
  lbox('brick', bs, 0, bs.L + 0.04, FH - 0.06, FH + 0.16, 0, 0.04);

  // ---- techos ----
  hip(P[0], P[1], P[2], P[3], H, 3.6, 0.5);                                         // principal a cuatro aguas
  hip(R[0], R[1], R[2], R[3], H, 2.0, 0.45, { canaleta: false });                   // tramo adelantado
  gable(BAY[0], BAY[1], BAY[2], -0.8, H, 2.1, { eje: 'z', ov: 0.4, ovGable: 0.35, wall: 'stucco', sinFrente: true });   // hastial al frente
  gable(W[0], W[1], W[2], W[3], H, 2.6, { eje: 'x', ov: 0.45, wall: 'stucco' });  // ala, hastiales en las puntas

  // ---- porche vidriado del rincón (planta: la diagonal del plano) ----
  const pa = V(BAY[1], 0, -6.3), pb = V(6.3, 0, -6.3), pc = V(7.5, 0, -5.0), pd = V(7.5, 0, P[2]), pe = V(BAY[1], 0, P[2]);
  const PH = 2.45;
  const paño = (p, q, nx, nz, puertaU) => {
    const w = wall(p.x, p.z, q.x, q.z, nx, nz), L = w.L;
    lbox('frame', w, 0, L, 0, 0.45, -0.05, 0.05);                        // zócalo de madera
    lbox('glassOff', w, 0, L, 0.45, PH - 0.2, -0.012, 0.012);
    lbox('frame', w, 0, L, PH - 0.2, PH, -0.07, 0.07);                   // viga
    for (const u of [0, L]) lbox('frame', w, u - 0.05, u + 0.05, 0.45, PH - 0.2, -0.06, 0.06);
    for (const y of [1.25, 1.85]) lbox('frame', w, 0, L, y - 0.02, y + 0.02, 0.012, 0.035);
    const n = Math.max(2, Math.round(L / 0.38));
    for (let i = 1; i < n; i++) { const u = L * i / n; lbox('frame', w, u - 0.015, u + 0.015, 0.45, PH - 0.2, 0.012, 0.035); }
    if (puertaU != null) {   // puerta vidriada de muchos paños (foto de 1961)
      lbox('frame', w, puertaU - 0.45, puertaU + 0.45, 0, PH - 0.2, 0.035, 0.06);
      lbox('glassOff', w, puertaU - 0.36, puertaU + 0.36, 0.5, PH - 0.32, 0.06, 0.065);
      for (const y of [0.95, 1.4, 1.85]) lbox('frame', w, puertaU - 0.36, puertaU + 0.36, y - 0.015, y + 0.015, 0.065, 0.075);
      lbox('frame', w, puertaU - 0.015, puertaU + 0.015, 0.5, PH - 0.32, 0.065, 0.075);
      lbox('lead', w, puertaU + 0.25, puertaU + 0.3, 1.0, 1.06, 0.06, 0.1);
    }
  };
  paño(pa, pb, 0, -1, 0.56);
  const dx = pc.x - pb.x, dz = pc.z - pb.z, dl = Math.hypot(dx, dz);
  paño(pb, pc, dz / dl, -dx / dl);
  paño(pc, pd, 1, 0);
  K.face('stone', [V(pa.x, 0.12, pa.z), V(pb.x, 0.12, pb.z), V(pc.x, 0.12, pc.z), V(pe.x, 0.12, pe.z)]);
  K.face('stone', [V(pc.x, 0.12, pc.z), V(pd.x, 0.12, pd.z), V(pe.x, 0.12, pe.z)]);
  box('stone', pa.x, pb.x + 0.1, 0, 0.14, -6.75, pa.z);                // escalón de la puerta
  hip(BAY[1], 7.5, -6.3, P[2], PH, 0.7, 0.22, { canaleta: false });

  // chimeneas de ladrillo sobre la cumbrera (una detrás del hastial, como en DSC_8154)
  const zc = (P[2] + P[3]) / 2, yr = H + 3.6;
  for (const x of [3.2, -1.6]) { box('brick', x - 0.42, x + 0.42, yr - 1.2, yr + 1.3, zc - 0.32, zc + 0.32); box('brick', x - 0.5, x + 0.5, yr + 1.2, yr + 1.38, zc - 0.4, zc + 0.4); }
  box('brick', -10.5, -9.7, H + 1.2, H + 3.6, -8.9, -8.2);             // ala

  // caños de bajada negros en los quiebres del frente y en las puntas
  for (const [x, z] of [[BAY[1] - 0.1, BAY[2] - 0.1], [BAY[0] + 0.1, BAY[2] - 0.1], [R[0] + 5.2, R[2] - 0.1], [P[1] - 0.12, P[2] - 0.1], [P[1] - 0.12, P[3] + 0.1], [P[0] + 0.12, P[3] + 0.1], [W[0] + 0.12, W[2] - 0.1], [W[1] - 0.12, W[2] - 0.1]]) tubo(V(x, 0.1, z), V(x, H, z), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- entorno ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -0.6, -34, -0.6, -8, 1.3, K.TX.concrete, 'losa');      // sendero de lajas (foto Staff Room 2021)
  K.camino(scene, 12.2, -7.3, -2.4, -7.3, 1.4, K.TX.concrete, 'losa');   // vereda de baldosas del frente (implantación)
  K.camino(scene, 11.4, -8.0, 11.4, 6.6, 2.2, K.TX.concrete, 'losa');    // baldosas de la punta +x (implantación)
  K.camino(scene, 12.5, -10, 34, -22, 4.5, K.TX.asphalt, 'asfalto');     // hacia la rotonda del acceso
  // el cedro de todas las fotos: tronco limpio hasta ~5 m y pisos de ramas chatos que se abren sobre el porche (-x)
  { const cx = 8.4, cz = -8.2, mt = new THREE.MeshStandardMaterial({ color: 0x3e2f24, roughness: 1, name: 'tronco', side: THREE.DoubleSide });
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, 22, 9), mt); t.position.set(cx, 11, cz); t.castShadow = true; scene.add(t);
    for (let i = 0; i < 16; i++) {
      const k = i / 16, y = 6.2 + k * 16.5, r = 8.2 * (1 - k * 0.75) * K.R(.8, 1.05), dx = (1 - k) * K.R(-4.5, -0.5);
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, 3.2, 12), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.4, .2, K.R(.19, .25)), roughness: 1, name: 'cedro', side: THREE.DoubleSide }));
      c.position.set(cx + dx, y, cz + (1 - k) * K.R(0.5, 2.5)); c.scale.y = 0.7; c.rotation.set(K.R(-.1, .1), K.R(0, 3), K.R(-.1, .1)); c.castShadow = c.receiveShadow = true; scene.add(c);
    }
    const copa = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5, 10), new THREE.MeshStandardMaterial({ color: 0x2f4a3a, roughness: 1, name: 'cedro', side: THREE.DoubleSide }));
    copa.position.set(cx, 25, cz); scene.add(copa); }
  K.arbol(scene, 25, -24, 13, 8); K.arbol(scene, 24, 15, 12, 7); K.arbol(scene, -24, 6, 13, 7); K.arbol(scene, -15, -21, 11, 8);
  K.palmera(scene, -6.5, -14, 10); K.palmera(scene, -11, -15.5, 8.5); K.palmera(scene, 14, 9, 9);
  for (const [x, z, r] of [[-1.6, -9.8, 1.5], [-1.2, -8.4, 1.1], [-3.5, -12.6, .8], [-7, -12.8, .7], [-10.5, -12.7, .8], [2.4, -7.9, .45], [-1.9, -8.1, .5]]) K.arbusto(scene, x, z, r);
  // portón de pilares de ladrillo que se ve a la izquierda en las fotos
  for (const x of [12.8, 15.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.9, 0.5), M.brick); p.position.set(x, 0.95, 11); p.castShadow = true; scene.add(p); }
  { const g = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.6, 0.05), M.dark); g.position.set(14.2, 0.85, 11); scene.add(g); }

  return {
    titulo: 'HM House', edificio,
    sub: 'Armada por código desde el contorno del mapa, la implantación general y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (foto b30)', p: [14, 1.6, -36.5], t: [2.2, 10.5, -5.7], fov: 60, foto: 'hmhouse-b30' },
      entrada: { nombre: 'Por el sendero', p: [1.5, 1.6, -26], t: [3.5, 4.2, -5], fov: 55 },
      porche: { nombre: 'El porche', p: [10.5, 1.6, -16], t: [5.5, 2.4, -5], fov: 55 },
      costadoNO: { nombre: 'Costado +x', p: [34, 1.7, 2], t: [4, 4, 0], fov: 50 },
      costadoSE: { nombre: 'Costado -x', p: [-38, 1.7, -6], t: [-6, 4, -2], fov: 50 },
      atras: { nombre: 'Atrás (jardín)', p: [-2, 1.7, 36], t: [1, 4.5, 0], fov: 52 },
      dron: { nombre: 'Dron', p: [-6, 42, -40], t: [0, 0, -2], fov: 45 },
      techo: { nombre: 'Techo', p: [-2, 58, -10], t: [-2, 0, -2], fov: 45 },
    },
  };
}
