// Staff Accom. del Sanatorio (casa del personal, pegada al oeste del Sanatorio). NO es parada de la ruta: en el mapa
// (campus.html) va sin etiqueta y sin opción en "Ir a un edificio…" (array SIN_PARADA). Decisión de Diego (22/12):
// el edificio va, con detalle exterior, pero no como punto de la ruta.
// Fuentes (ficha en scratchpad/fichas/staffsan.md):
//  - DWG de Matías fuentes/planos/dwg/sanatorio.dwg (el mismo del Sanatorio): la casa es el bloque cuadrado a cuatro aguas
//    de la derecha. FACHADA: una sola planta alta, cornisa ~4,4 m, cumbrera ~8,2 m, chimenea sobre la cumbrera, ventanas
//    con arco rebajado de ladrillo. PLANTA DE TECHOS: tejas francesas a cuatro aguas (~9,4 × 7,6 m con alero) y atrás un
//    cuerpo bajo con "terraza inacc. cubierta asfáltica". PLANTA: solo contorno (muros x -112,6..-104,9, adelantada 2,7 m
//    respecto del frente del Sanatorio) y la escalerita de acceso del lado del Sanatorio. Nada de interiores.
//  - Implantación general (rótulo "Staff Accom." pegado al "Sanatorium", al oeste) y campus.geojson contorno n.º 14
//    (sin sid, ~242 m², h 6,6 genérico): bloque a cuatro aguas al norte y cuerpos bajos al sur.
//  - Satélite ESRI z19: techo a cuatro aguas de tejas anaranjadas (más vivas que las del Sanatorio) al norte y techos
//    planos blancos al sur y entre la casa y el Sanatorio.
//  - Fotos: NO hay ninguna foto de la casa (revisadas 2020/DSC_8150-8159, sanatorio-b27, Buildings-27 y la histórica
//    "1910-Sanatorium" del Drive, que muestra a la derecha del hastial un tramo de revoque claro con ventana de dintel de
//    ladrillo y postigos oscuros que sigue hacia la casa). Lo que no se ve sale del estilo del Sanatorio: revoque blanco,
//    zócalo verde oliva con moldura, arcos de ladrillo, postigos oscuros, tejas francesas.
// Ejes: el MISMO marco que sanatorio.js corrido 17,3 m (x = x_sanatorio - 17,3 = x_dwg + 108,3), así comparten giro y
//   ubicación. +z = FRENTE NORTE (mismo lado que el frente del Sanatorio); -x = costado ESTE, hacia el Sanatorio (la unión
//   baja con la entrada); +x = costado OESTE; -z = fondo SUR (cuerpos bajos de techo plano).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo, hip, flatTop } = K;
  K.tono('stucco', { revoque: '#F2F0EA', blender: {} });
  K.M.stucco.userData = { c1: '#E8E5DD', c2: '#F5F3EE' };
  // tejas francesas más nuevas que las del Sanatorio: el satélite las da anaranjadas
  K.tono('roof', { tejas: ['#9A5638', '#A8603F', '#8C4C33', '#B06A45', '#7E452F', '#A35B3D'], fondo: '#3a2016', blender: { c1: '#9A5638', c2: '#AE6644', v0: '#7E452F', v1: '#B87050' } });
  K.M.zocalo = new THREE.MeshStandardMaterial({ color: 0x5F7850, roughness: .85, name: 'zocalo', side: THREE.DoubleSide });
  K.M.shutter = new THREE.MeshStandardMaterial({ color: 0x35302B, roughness: .6, name: 'shutter', side: THREE.DoubleSide });   // postigos oscuros (no verdes)
  K.M.flat = new THREE.MeshStandardMaterial({ color: 0xE6E4DE, roughness: .8, name: 'flat', side: THREE.DoubleSide });         // membrana clara (satélite: blanco)

  const PL = 1.5, PISO = 0.54, EAVE = 4.4, RISE = 3.8;          // zócalo, piso elevado, cornisa y subida del techo (fachada del dwg)
  const H = [-4.3, 4.0, -0.6, 6.0];                           // casa: x0, x1, z0, z1 (planta del dwg 7,7 × 6,4; satélite algo más grande)
  const U = [-5.68, -4.3, 0.6, 2.6], HU = 3.0;                // unión baja con el ala del Sanatorio (queda bajo su alero, 3,1 m)
  const A1 = [-4.3, 2.2, -7.2, -0.6], A2 = [2.2, 4.0, -4.0, -0.6], HA = 3.3;   // cuerpos de atrás, techo plano (planta de techos)

  // arco rebajado de ladrillo sobre la ventana (fachada del dwg)
  const arco = (w, u, top, ancho) => { for (let i = 0; i < 9; i++) {
    const a0 = -0.85 + 1.7 * i / 9, a1 = -0.85 + 1.7 * (i + 1) / 9, r = ancho * 0.65, cy = top - r * Math.cos(0.85) + 0.02;
    const u0 = u + r * Math.sin(a0), u1 = u + r * Math.sin(a1), y0 = cy + r * Math.cos(a0), y1 = cy + r * Math.cos(a1);
    lbox('brick', w, Math.min(u0, u1), Math.max(u0, u1) + 0.01, Math.min(y0, y1), Math.max(y0, y1) + 0.26, 0, 0.04); } };
  // ventana alta con jambas de ladrillo, arco y postigos abiertos (estilo del ala del Sanatorio)
  const ventana = (w, u, ancho = 1.2, sill = PL, alto = 2.0, postigos = true) => {
    win(w, u, sill, ancho, alto, { frame: 'frame', grid: [2, 3], sash: false, reveal: 'stucco', sill: true, sillKey: 'zocalo', glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    const a = u - ancho / 2, b = u + ancho / 2;
    lbox('brick', w, a - 0.18, a, sill, sill + alto, 0, 0.04); lbox('brick', w, b, b + 0.18, sill, sill + alto, 0, 0.04);
    arco(w, u, sill + alto, ancho + 0.3);
    if (!postigos) return;
    for (const s of [-1, 1]) { const c = s < 0 ? a - 0.18 : b + 0.18;
      lbox('shutter', w, s < 0 ? c - ancho / 2 : c, s < 0 ? c : c + ancho / 2, sill, sill + alto, 0.02, 0.06);
      for (let k = 1; k < 8; k++) lbox('dark', w, s < 0 ? c - ancho / 2 + 0.04 : c + 0.04, s < 0 ? c - 0.04 : c + ancho / 2 - 0.04, sill + alto * k / 8 - 0.015, sill + alto * k / 8 + 0.015, 0.06, 0.07); }
  };

  // ---- casa: frente NORTE con dos ventanas altas (fachada del dwg) ----
  const fr = wall(H[0], H[3], H[1], H[3], 0, 1), uF = x => x - H[0];
  ventana(fr, uF(-2.4)); ventana(fr, uF(1.7));
  // costado OESTE (+x): dos ventanas (planta) y una más atrás
  const oe = wall(H[1], H[3], H[1], H[2], 1, 0), uO = z => H[3] - z;
  ventana(oe, uO(4.3)); ventana(oe, uO(1.4));
  // costado ESTE (-x), hacia el Sanatorio: ventana adelante de la unión, puerta lateral dentro de la unión
  const es = wall(H[0], H[2], H[0], H[3], -1, 0), uE = z => z - H[2];
  ventana(es, uE(4.4), 1.0);
  // ---- unión baja: puerta de entrada mirando al norte, con escalones de ladrillo (planta: escalera al lado del Sanatorio) ----
  const uf = wall(U[0], U[3], U[1], U[3], 0, 1);
  puerta(uf, 0.69, 0.9, 2.2, PISO, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: false });
  lbox('glassOff', uf, 0.42, 0.96, PISO + 1.3, PISO + 2.0, -0.15, -0.135);
  for (let i = 0; i < 3; i++) box('brick', U[0] + 0.15, U[1] - 0.05, 0, PISO * (3 - i) / 3, U[3] + i * 0.3, U[3] + 0.3 + i * 0.3);
  // ---- cuerpos de atrás (sur): ventanas bajas y puerta de servicio ----
  const f1 = wall(A1[1], A1[2], A1[0], A1[2], 0, -1), u1 = x => A1[1] - x;
  ventana(f1, u1(-2.6), 1.1, 1.2, 1.6, false); ventana(f1, u1(0.4), 1.0, 1.2, 1.6, false);
  const o1 = wall(A1[0], A1[2], A1[0], A1[3], -1, 0);
  ventana(o1, 2.0, 0.9, 1.2, 1.6, false);
  const f2e = wall(A2[1], A2[3], A2[1], A2[2], 1, 0);
  ventana(f2e, 1.6, 1.0, 1.2, 1.6, false);
  const f2s = wall(A2[1], A2[2], A2[0], A2[2], 0, -1);
  puerta(f2s, 0.9, 0.9, 2.1, 0.15, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: false });
  // costado oeste del cuerpo A1 que asoma detrás de A2
  ventana(wall(A1[1], A2[2], A1[1], A1[2], 1, 0), 1.6, 0.9, 1.2, 1.6, false);

  // ---- volúmenes ----
  cuerpo('stucco', H[0], H[1], 0, EAVE, H[2], H[3]);
  cuerpo('stucco', U[0], U[1], 0, HU, U[2], U[3], { sinOeste: true, sinEste: true });
  cuerpo('stucco', A1[0], A1[1], 0, HA, A1[2], A1[3], { sinFrente: true });
  cuerpo('stucco', A2[0], A2[1], 0, HA - 0.3, A2[2], A2[3], { sinFrente: true, sinOeste: true });
  // zócalo verde oliva con moldura (como el Sanatorio), en la casa y la unión; los cuerpos de atrás, zócalo bajo
  box('zocalo', H[0] - 0.04, H[1] + 0.04, 0, PL, H[2] - 0.04, H[3] + 0.04);
  box('zocalo', H[0] - 0.09, H[1] + 0.09, PL - 0.02, PL + 0.07, H[2] - 0.09, H[3] + 0.09);
  // en la unión el zócalo se corta en la puerta
  for (const [a, b] of [[U[0], U[0] + 0.2], [U[0] + 1.18, U[1]]]) {
    box('zocalo', a, b, 0, PL, U[3] - 0.1, U[3] + 0.04); box('zocalo', a, b, PL - 0.02, PL + 0.07, U[3] - 0.1, U[3] + 0.09); }
  for (const b of [A1, A2]) box('zocalo', b[0] - 0.03, b[1] + 0.03, 0, 0.5, b[2] - 0.03, b[3] + 0.03);
  // cornisa blanca bajo el alero
  box('stucco', H[0] - 0.08, H[1] + 0.08, EAVE - 0.22, EAVE, H[2] - 0.08, H[3] + 0.08);
  // techo de tejas a cuatro aguas (planta de techos), cumbrera corta en x
  hip(H[0], H[1], H[2], H[3], EAVE, RISE, 0.5);
  // techos planos claros (terraza inaccesible con membrana): parapeto bajo
  flatTop(U[0], U[1], U[2], U[3], HU, { parapeto: 0, coping: 'stucco' });
  flatTop(A1[0], A1[1], A1[2], A1[3], HA, { parapeto: 0.3, wall: 'stucco', coping: 'stucco' });
  flatTop(A2[0], A2[1], A2[2], A2[3], HA - 0.3, { parapeto: 0.25, wall: 'stucco', coping: 'stucco' });
  // chimenea blanca sobre la cumbrera (fachada del dwg) y otra chica en el cuerpo de atrás
  for (const [x, z, y0, h, r] of [[-0.9, 2.7, EAVE + 2.5, 9.4, 0.38], [-2.6, -5.6, HA, 5.0, 0.3]]) {
    box('stucco', x - r, x + r, y0, h, z - r, z + r); box('stucco', x - r - 0.1, x + r + 0.1, h, h + 0.12, z - r - 0.1, z + r + 0.1);
    box('dark', x - 0.13, x + 0.13, h + 0.12, h + 0.4, z - 0.13, z + 0.13);
  }
  // bajadas pluviales oscuras
  for (const [x, z] of [[H[0] + 0.12, H[3] + 0.6], [H[1] + 0.6, H[3] - 0.12], [H[1] + 0.6, H[2] + 0.12]]) tubo(V(x, 0.1, z), V(x, EAVE - 0.1, z), 0.05, M.dark);
  // tanque de agua chico sobre el cuerpo de atrás (manchas del satélite)
  box('lead', 0.2, 1.4, HA, HA + 1.0, -6.6, -5.4);

  const edificio = K.armar(scene);

  // ---- entorno (solo visor): pasto, senderos, el ala del Sanatorio como volumen gris de referencia, árboles ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.concrete, 3.2, 2.4, U[0] + 0.9, U[3] + 1.4, 0.025, 'losa');
  K.camino(scene, U[0] + 0.9, U[3] + 2.4, U[0] + 0.9, 14, 1.2, K.TX.concrete, 'losa');
  K.plano(scene, K.TX.concrete, 4, 3, 3.1, -5.6, 0.025, 'losa');
  { const g = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.4, 7.1), new THREE.MeshStandardMaterial({ color: 0xBFC3C6, roughness: .9 }));
    g.position.set(-5.68 - 4.2, 1.7, -2.95); g.userData.sinRender = true; g.castShadow = g.receiveShadow = true; scene.add(g); }
  for (const [x, z, r] of [[-3.2, 6.9, .6], [0.0, 6.8, .7], [2.9, 6.9, .6], [5.0, 4.0, .8], [5.0, 1.0, .6]]) K.arbusto(scene, x, z, r);
  K.arbol(scene, 14, 12, 15, 6); K.arbol(scene, 11, -13, 16, 7);

  return {
    titulo: 'Staff Accom. (Sanatorio)', edificio,
    sub: 'Casa del personal pegada al Sanatorio. Armada por código desde la fachada y la planta de techos del plano de Matías, la implantación y el satélite (no hay fotos de la casa). No es parada de la ruta.',
    cams: {
      frente: { nombre: 'Frente (norte)', p: [0.5, 1.7, 22], t: [0, 3.6, 2], fov: 50 },
      entrada: { nombre: 'Entrada (lado Sanatorio)', p: [-12, 1.7, 13], t: [-4.5, 2.4, 1.5], fov: 50 },
      oeste: { nombre: 'Costado oeste', p: [21, 1.7, 3], t: [2, 3.4, 0], fov: 52 },
      atras: { nombre: 'Atrás (sur)', p: [8, 6, -22], t: [0, 2.5, -3], fov: 50 },
      dron: { nombre: 'Dron', p: [-12, 17, 21], t: [0, 2.5, -0.5], fov: 45 },
      techo: { nombre: 'Techo', p: [0, 32, 0.5], t: [0, 0, -0.5], fov: 50 },
    },
  };
}
