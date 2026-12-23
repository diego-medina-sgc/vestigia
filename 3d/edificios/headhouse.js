// Head's House del Boarding (casa del Head of Boarding): el ala de la punta noroeste del Boarding House, la de las dos
// chimeneas negras, la buhardilla y la caja vidriada. NO es parada de la ruta: en el mapa (campus.html) va sin etiqueta
// y sin opción en "Ir a un edificio…" (array SIN_PARADA). Decisión de Diego (22/12): se modela con detalle pero sin parada.
// Antes era el ala derecha WR de boarding.js; se sacó de ahí para que no se duplique (boarding.js la importa de acá solo
// para mostrarla en su visor, fuera de su "edificio").
// Fuentes (ficha en scratchpad/fichas/headhouse.md):
//  - Implantación general: rótulo HEAD'S HOUSE en la punta norte del BOARDING, con una línea de trazos que la separa del
//    resto; campus.geojson contorno n.º 15 (sin sid, ~11 × 15 m, h 7,0) sobre el ala derecha.
//  - Plano fuentes/planos/boarding.pdf (solo contorno y medidas): ala de 12,30 m que sobresale 2,54 m del frente del cuerpo
//    central y llega 13,6 m atrás; caja vidriada de 6,19 × 2,38 m delante.
//  - Fotos: Campus Andy Lopez 20210430_075358 / 075419 / 075436 (costado noroeste al amanecer: dos ventanas arriba, una
//    ventana y una puerta con cornisita abajo, esquinas y banda de ladrillo, dos chimeneas negras altas atrás, buhardilla
//    blanca), Fotos Boarding NIC_0365 / NIC_0360 / NIC_0369 (frente: tres ventanas arriba, la del medio bajo la
//    buhardilla, la caja vidriada con techo de chapa oscura abajo), aéreas AAQ_308 / IMG_7927 (techo y chimeneas).
//  - Del plano solo contorno y medidas; nada de interiores.
// Ejes: los MISMOS que boarding.js (origen en el eje del pórtico del Boarding), así comparten giro y ubicación.
//   +z = FRENTE (noreste, hacia la cancha de rugby); +x = costado NOROESTE (el de las fotos de Andy Lopez); -x = medianera
//   con el cuerpo central del Boarding; -z = atrás, donde sigue el ala trasera del Boarding.
export const WR = [14.3, 26.6, -13.6, 2.54];
const CAJA = [17.35, 23.55, 2.54, 4.92];
const EAVE = 7.9, BANDA = 4.2, UPS = 5.6, UPH = 1.85, UPW = 0.95, GS = 1.0, GH = 2.5, GW = 1.0;

// colores del Boarding (sus fotos): la casa es parte del mismo edificio
export function tonos(K, THREE) {
  K.tono('stucco', { revoque: '#CAC4B4', blender: { c1: '#C3BDAD', c2: '#D3CDBF' } });
  K.tono('roof', { tejas: ['#B3582F', '#A44E2E', '#C0663A', '#9A4A2D', '#B86A42', '#8E4430', '#C27045', '#A65A3A'], fondo: '#4A2A1D',
    blender: { c1: '#A9532F', c2: '#BF6A40', v0: '#7E3D26', v1: '#C77A4E', liquen: '#6F6A55' } });
  K.tono('brick', { ladrillo: ['#9A4F3A', '#8A4433', '#A65A42', '#7E3F30', '#B0644A', '#93503C'], mortero: '#B9AC98',
    blender: { c1: '#8E4634', c2: '#A35840', v0: '#73382A', v1: '#B0644A', mortero: '#B3A692' } });
  K.M.chimenea = new THREE.MeshStandardMaterial({ color: 0x2B2A28, roughness: .9, name: 'chimenea', side: THREE.DoubleSide });
  K.M.toldo = new THREE.MeshStandardMaterial({ color: 0x3A3D40, roughness: .5, metalness: .5, name: 'toldo', side: THREE.DoubleSide });
}

// arma la casa en los baldes del kit (sin K.armar): la usan esta receta y el visor del Boarding
export function armarCasa(K, THREE) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo } = K;
  const ventana = (w, u, sill, ww, hh) => {
    win(w, u, sill, ww, hh, { sash: false, reveal: 'stucco', sillKey: 'brick', depth: 0.2 });
    lbox('frame', w, u - ww / 2, u + ww / 2, sill + hh * 0.74 - 0.03, sill + hh * 0.74 + 0.03, -0.18, -0.12);
    lbox('brick', w, u - ww / 2 - 0.12, u + ww / 2 + 0.12, sill + hh + 0.02, sill + hh + 0.2, 0, 0.03);
  };
  const ventanaAtras = (w, u, sill, ww, hh) => {
    win(w, u, sill, ww, hh, { frame: 'white', grid: [2, 3], sash: false, reveal: 'stucco', sillKey: 'brick', depth: 0.18, glass: 'glassOff' });
    lbox('brick', w, u - ww / 2 - 0.1, u + ww / 2 + 0.1, sill + hh + 0.02, sill + hh + 0.22, 0, 0.03);
  };

  // ---- frente (noreste): 3 ventanas arriba (la del medio bajo la buhardilla); abajo 2 ventanas y la puerta detrás de la caja ----
  const wfr = wall(WR[0], WR[3], WR[1], WR[3], 0, 1);
  for (const u of [2.0, 6.15, 10.3]) ventana(wfr, u, UPS, UPW, UPH);
  ventana(wfr, 1.6, GS, GW, GH); ventana(wfr, 10.7, GS, GW, GH);
  puerta(wfr, 6.15, 1.2, 2.4, 0.15, { key: 'frame', reveal: 'stucco', vidrio: false });
  // ---- costado noroeste (+x), fotos de Andy Lopez: dos ventanas arriba; abajo una ventana y una puerta con cornisita;
  //      más atrás, ventanas de marco blanco como las del patio ----
  const wsr = wall(WR[1], WR[3], WR[1], WR[2], 1, 0);
  for (const u of [3.3, 7.2]) ventana(wsr, u, UPS, UPW, UPH);
  ventana(wsr, 3.3, GS, GW, GH);
  puerta(wsr, 7.2, 1.0, 2.4, 0.15, { key: 'frame', reveal: 'stucco', vidrio: false, depth: 0.2 });
  lbox('stucco', wsr, 6.45, 7.95, 2.7, 2.85, 0, 0.42); lbox('stucco', wsr, 6.55, 7.85, 2.85, 2.95, 0, 0.32);   // cornisita sobre la puerta
  for (const s of [-1, 1]) lbox('stucco', wsr, 7.2 + s * 0.62 - 0.08, 7.2 + s * 0.62 + 0.08, 2.35, 2.7, 0, 0.22);   // ménsulas
  for (const u of [10.9, 13.9]) { ventanaAtras(wsr, u, 1.1, 1.0, 1.6); ventanaAtras(wsr, u, UPS - 0.2, 1.0, 1.6); }
  // equipo de aire acondicionado al pie del costado (075419)
  lbox('white', wsr, 9.0, 9.9, 0.2, 0.9, 0, 0.35);

  // ---- paredes, zócalo, banda y esquinas de ladrillo ----
  cuerpo('stucco', WR[0], WR[1], 0, EAVE, WR[2], WR[3]);
  K.band('brick', WR[0], WR[1], WR[2], WR[3], 0, 0.6, 0.04);
  K.band('brick', WR[0], WR[1], WR[2], WR[3], BANDA, BANDA + 0.2, 0.03);
  for (const [x, z, sx, sz] of [[WR[0], WR[3], 1, -1], [WR[1], WR[3], -1, -1], [WR[1], WR[2], -1, 1]]) {
    let xa = Math.min(x, x + sx * 0.6), xb = Math.max(x, x + sx * 0.6), za = Math.min(z, z + sz * 0.6), zb = Math.max(z, z + sz * 0.6);
    if (sx > 0) xa -= 0.04; else xb += 0.04;
    if (sz > 0) za -= 0.04; else zb += 0.04;
    box('brick', xa, xb, 0, EAVE - 0.05, za, zb);
  }
  // ---- techo a cuatro aguas, buhardilla de techo plano y dos chimeneas negras altas atrás ----
  K.hip(WR[0], WR[1], WR[2], WR[3], EAVE, 5.0, 0.5);
  { const xc = (WR[0] + WR[1]) / 2, zf = 1.55, w = 0.85, y0 = EAVE + 0.95, y1 = EAVE + 2.15;
    box('white', xc - w, xc + w, y0, y1, -0.8, zf);
    box('lead', xc - w - 0.12, xc + w + 0.12, y1, y1 + 0.12, -0.9, zf + 0.15);
    box('frame', xc - 0.62, xc + 0.62, y0 + 0.18, y1 - 0.15, zf, zf + 0.03);
    box('glassOff', xc - 0.55, xc + 0.55, y0 + 0.25, y1 - 0.22, zf + 0.03, zf + 0.04);
    box('white', xc - 0.03, xc + 0.03, y0 + 0.25, y1 - 0.22, zf + 0.04, zf + 0.06); }
  for (const x of [18.4, 22.5]) {
    box('chimenea', x - 0.45, x + 0.45, EAVE + 0.8, EAVE + 6.3, -12.4, -11.5);
    box('chimenea', x - 0.52, x + 0.52, EAVE + 6.3, EAVE + 6.45, -12.47, -11.43);
  }
  // ---- caja vidriada de una planta delante (plano 6,19 × 2,38 m; NIC_0365) con techo de chapa oscura ----
  { const [x0, x1, z0, z1] = CAJA, h = 2.75;
    box('brick', x0, x1, 0, 0.45, z0, z1);
    K.face('glassOff', [V(x0, 0.45, z1), V(x1, 0.45, z1), V(x1, h - 0.1, z1), V(x0, h - 0.1, z1)]);
    K.face('glassOff', [V(x0, 0.45, z0), V(x0, 0.45, z1), V(x0, h - 0.1, z1), V(x0, h - 0.1, z0)]);
    K.face('glassOff', [V(x1, 0.45, z1), V(x1, 0.45, z0), V(x1, h - 0.1, z0), V(x1, h - 0.1, z1)]);
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 5) box('frame', x - 0.04, x + 0.04, 0.45, h, z1 - 0.04, z1 + 0.04);
    for (const x of [x0, x1]) box('frame', x - 0.04, x + 0.04, 0.45, h, z0 + 1.2 - 0.04, z0 + 1.2 + 0.04);
    box('frame', x0 - 0.05, x1 + 0.05, h - 0.12, h, z0, z1 + 0.05); box('frame', x0, x1, 1.35, 1.4, z1 - 0.02, z1 + 0.03);
    const t = add(new THREE.BoxGeometry(x1 - x0 + 0.5, 0.1, z1 - z0 + 0.6), K.M.toldo, (x0 + x1) / 2, h + 0.35, (z0 + z1) / 2 + 0.2); t.rotation.x = -0.28;
    for (let k = 0; k < 12; k++) { const x = x0 - 0.2 + k * (x1 - x0 + 0.4) / 11; const r = add(new THREE.BoxGeometry(0.04, 0.05, z1 - z0 + 0.6), M.dark, x, h + 0.42, (z0 + z1) / 2 + 0.2); r.rotation.x = -0.28; }
  }
  // caños de lluvia negros
  tubo(V(WR[1] - 0.75, 0.1, WR[3] + 0.1), V(WR[1] - 0.75, EAVE - 0.1, WR[3] + 0.1), 0.055, M.dark);
  tubo(V(WR[1] + 0.1, 0.1, -5.2), V(WR[1] + 0.1, EAVE - 0.1, -5.2), 0.055, M.dark);
}

export default function ({ K, THREE, scene }) {
  tonos(K, THREE);
  armarCasa(K, THREE);
  const edificio = K.armar(scene);

  // ---- entorno (solo visor): el resto del Boarding como volumen claro de referencia, pasto, vereda y árboles ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.asphalt, 320, 7.5, 0, 24.7, 0.02, 'asfalto');
  K.camino(scene, WR[1] + 3, -30, WR[1] + 3, 20, 1.4, K.TX.concrete, 'losa');
  const gris = new THREE.MeshStandardMaterial({ color: 0xC9C5BB, roughness: .9 });
  for (const [x0, x1, z0, z1, h] of [[-14.3, 14.3, -13.6, 0, 7.9], [15.8, 24.4, -27.7, -13.6, 7.9]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), gris); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    m.userData.sinRender = true; m.castShadow = m.receiveShadow = true; scene.add(m); }
  for (const [x, z, r] of [[15.5, 9, 1.6], [27, 6, 1.4], [29, 9, 1.2], [29, -3, 1.1]]) K.arbusto(scene, x, z, r);
  K.arbol(scene, 40, -30, 16, 8); K.arbol(scene, 36, 18, 11, 6);

  return {
    titulo: 'Head’s House (Boarding)', edificio,
    sub: 'Casa del Head en la punta noroeste del Boarding. Armada por código desde el plano del Boarding (contorno y medidas), la implantación y las fotos del costado y del frente. No es parada de la ruta.',
    cams: {
      frente: { nombre: 'Frente (cancha)', p: [21, 1.7, 30], t: [20.5, 5, 0], fov: 50 },
      costado: { nombre: 'Costado noroeste (2021)', p: [48, 1.7, 14], t: [22, 5.5, -4], fov: 50 },
      dron: { nombre: 'Dron', p: [46, 26, 28], t: [20, 4, -5], fov: 45 },
      atras: { nombre: 'Atrás', p: [44, 12, -38], t: [20, 5, -8], fov: 45 },
      techo: { nombre: 'Techo', p: [20.5, 45, -4], t: [20.5, 0, -5.5], fov: 50 },
    },
  };
}
