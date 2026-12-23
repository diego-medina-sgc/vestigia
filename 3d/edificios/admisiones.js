// Admisiones (Jackson House): casa de dos plantas de estilo italianizante.
// Fuentes: plano jackson.dwg (planta baja y alta: 8,45 × 11,9 m, aberturas de las cuatro caras, anexo y pasillo),
// contorno del mapa y fotos admisiones-1, -b10, -b11 más las de Drive (Buildings 2026, Central Office, Jackson Building, Andy Lopez 2021).
// Fotos: revoque blanco liso (sin línea de entrepiso), esquinas con sillares de ladrillo claro (quoins: bloques alternados
// en las aristas) en las CUATRO esquinas, friso de ladrillo bajo una cornisa escalonada y parapeto blanco alto a plomo del muro;
// ventanas con persianas verdes, en planta baja del frente arcos finos de medio punto con tímpano blanco y farol.
// Costado este (fotos _DSC2515, DSC_0081, 20210430_140029): tres columnas de ventanas, dos caños verdes entre la 1.ª y la 2.ª,
// una pilastra de ladrillo dentada entre la 2.ª y la 3.ª (coincide con el muro interior del plano), splits al pie.
// Atrás (solo plano, no hay fotos): una ventana y una puerta en planta baja; planta alta ciega.
// Ejes: x a lo largo del frente, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo } = K;
  K.tono('stucco', { revoque: '#F3F1EB', blender: {} });
  K.M.stucco.userData = { c1: '#E9E6DE', c2: '#F6F4EF' };
  K.M.puertaGris = new THREE.MeshStandardMaterial({ color: 0x4A4E52, roughness: .5, name: 'dark', side: THREE.DoubleSide });
  K.M.maderaMiel = new THREE.MeshStandardMaterial({ color: 0x7A4A22, roughness: .5, name: 'maderaMiel', side: THREE.DoubleSide });   // puerta del pasillo, miel oscuro
  K.M.moldura = new THREE.MeshStandardMaterial({ color: 0xC9C4BA, roughness: .7, name: 'moldura', side: THREE.DoubleSide });   // filete gris del arco (en la foto se lee como una línea fina)
  K.M.split = new THREE.MeshStandardMaterial({ color: 0xE4E4E0, roughness: .6, name: 'split', side: THREE.DoubleSide });       // equipos de aire acondicionado al pie del costado este
  // ladrillo claro, tirando a beige (las fotos lo muestran más pálido que el ladrillo común)
  K.tono('brick', { ladrillo: ['#B88F6E', '#AD8363', '#C39D7C', '#A27859', '#C9A688', '#B3886A'], mortero: '#D3C7B5', blender: { c1: '#AE8464', c2: '#C09A79', v0: '#9A7254', v1: '#CBA88A', mortero: '#D0C3B0' } });

  const W = 8.45, Dp = 11.9,   // medidas del plano jackson.dwg (planta baja = planta alta)
  x0 = -W / 2, x1 = W / 2, z0 = -Dp / 2, z1 = Dp / 2, H = 7.0, Y2 = 4.45;
  // convención: fr u=0 en el oeste; bk u=0 en el este; e u=0 en el frente; o u=0 atrás
  const paredes = { fr: wall(x0, z1, x1, z1, 0, 1), bk: wall(x1, z0, x0, z0, 0, -1), e: wall(x1, z1, x1, z0, 1, 0), o: wall(x0, z0, x0, z1, -1, 0) };
  const { fr, bk, e: pe, o: po } = paredes;
  // ventana de guillotina blanca con persianas verdes abiertas pegadas al vano y alféizar de ladrillo
  const ventana = (w, u, y, h, a = 1.0) => {
    win(w, u, y, a, h, { frame: 'white', grid: [2, 3], sash: true, reveal: 'stucco', sill: true, sillKey: 'brick', glass: K.rnd() < .3 ? 'glass' : 'glassOff' });
    const p = a * 0.45;   // cada hoja, la mitad del vano
    for (const s of [-1, 1]) lbox('shutter', w, s < 0 ? u - a / 2 - 0.02 - p : u + a / 2 + 0.02, s < 0 ? u - a / 2 - 0.02 : u + a / 2 + 0.02 + p, y - 0.05, y + h + 0.05, 0.02, 0.07);
  };
  // medio punto de moldura fina; el tímpano queda en revoque blanco (es la pared misma) y lleva un farol
  const arco = (w, u, top, ancho) => {
    const r = ancho / 2 + 0.035, n = 16;
    for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n, a1 = Math.PI * (i + 1) / n;
      const u0 = u - r * Math.cos(a0), u1 = u - r * Math.cos(a1), y0 = top + r * Math.sin(a0), y1 = top + r * Math.sin(a1);
      lbox('moldura', w, Math.min(u0, u1) - 0.03, Math.max(u0, u1) + 0.03, Math.min(y0, y1) - 0.03, Math.max(y0, y1) + 0.03, 0, 0.05); }
    for (const s of [-1, 1]) lbox('brick', w, u + s * r - 0.12, u + s * r + 0.12, top - 0.06, top + 0.06, 0, 0.06);   // impostas de ladrillo
    const px = w.o.x + w.t.x * u, pz = w.o.z + w.t.z * u;
    add(new THREE.BoxGeometry(0.05, 0.05, 0.14), M.dark, px + w.n.x * 0.07, top + 0.48, pz + w.n.z * 0.07);           // brazo
    add(new THREE.BoxGeometry(0.15, 0.26, 0.15), M.dark, px + w.n.x * 0.16, top + 0.36, pz + w.n.z * 0.16);           // farol
  };
  // farol de pared chico (costado este, fotos _DSC2515 y 20210430_140029)
  const farolPared = (w, u, y) => { const p = K.lp(w, u, y, 0.08); add(new THREE.BoxGeometry(0.14, 0.2, 0.14), M.dark, p.x, p.y, p.z); };

  // FRENTE (plano: puerta de 0,8 m y puertaventana doble de 1,25 m, simétricas a 1,74 m del eje): planta baja bajo arcos, planta alta dos ventanas
  const UP = 2.48, UV = W - 2.48;
  puerta(fr, UP, 0.95, 2.3, 0.3, { key: 'puertaGris', reveal: 'stucco', depth: 0.25, vidrio: true }); arco(fr, UP, 2.65, 1.5);
  win(fr, UV, 0.5, 1.1, 2.05, { frame: 'white', grid: [2, 4], sash: true, reveal: 'stucco', sill: true, sillKey: 'brick' }); arco(fr, UV, 2.65, 1.5);
  for (const s of [-1, 1]) lbox('shutter', fr, s < 0 ? UV - 0.57 - 0.5 : UV + 0.57, s < 0 ? UV - 0.57 : UV + 0.57 + 0.5, 0.5, 2.6, 0.02, 0.07);
  ventana(fr, UP, Y2, 1.75); ventana(fr, UV, Y2, 1.75);
  // COSTADO ESTE (plano): tres ventanas por piso a 2,37 / 6,85 / 10,43 m del frente; mismo revoque blanco (Diego)
  for (const u of [2.37, 6.85, 10.43]) { ventana(pe, u, 0.9, 1.8, 0.85); ventana(pe, u, Y2, 1.75, 0.85); }
  // COSTADO OESTE (plano, u desde atrás): planta baja 3,0 y 6,6 m + ventanita de baño cerca del frente; planta alta 2,2 / 6,45 / 9,5 m
  for (const u of [3.0, 6.6]) ventana(po, u, 0.9, 1.8, 0.85);
  win(po, 11.12, 1.5, 0.6, 0.8, { frame: 'white', grid: [1, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick', glass: 'glassOff' });
  for (const u of [2.2, 6.45, 9.5]) ventana(po, u, Y2, 1.75, 0.85);
  // ATRÁS (plano, u desde el este): ventana a 2,18 m y puerta de servicio a 5,46 m que abre hacia afuera; planta alta sin aberturas
  ventana(bk, 2.18, 0.9, 1.8, 1.0);
  puerta(bk, 5.46, 0.85, 2.15, 0.15, { key: 'puertaGris', reveal: 'stucco', depth: 0.2, vidrio: false });
  win(bk, 5.46, 2.35, 0.85, 0.35, { frame: 'white', grid: [2, 1], sash: false, sill: false, reveal: 'stucco', depth: 0.2, glass: 'glassOff', blinds: false });

  // ANEXO y PASILLO (plano): anexo de 4,55 × 4,52 m con su frente alineado al medio de la casa, unido por un pasillo de 2,1 m
  // de largo y 1,87 m de fondo; el frente del pasillo lleva la puerta de madera (Diego). Fachada continua de 3,3 m con friso de
  // ladrillo y losa blanca volada (fotos b11 y _DSC2516).
  const AX = [x0 - 6.65, x0 - 2.1, z1 - 10.42, z1 - 5.9];   // x0, x1, z0, z1 del anexo
  const LK = [x0 - 2.1, x0, z1 - 7.77, z1 - 5.9];           // pasillo de unión
  const HA = 3.3;
  const af = wall(AX[0], AX[3], AX[1], AX[3], 0, 1), ao = wall(AX[0], AX[2], AX[0], AX[3], -1, 0);
  win(af, 2.6, 0.9, 1.7, 1.5, { frame: 'white', grid: [2, 1], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick' });
  win(ao, 2.3, 0.9, 1.5, 1.5, { frame: 'white', grid: [2, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick' });
  // puerta de madera del pasillo (Diego), color miel oscuro con montante vidriado arriba (foto b11)
  const wp = wall(LK[0], LK[3], LK[1], LK[3], 0, 1);
  puerta(wp, 0.95, 0.85, 2.05, 0.05, { key: 'maderaMiel', reveal: 'stucco', depth: 0.2, vidrio: false });
  win(wp, 0.95, 2.1, 0.85, 0.4, { frame: 'white', grid: [2, 1], sash: false, sill: false, reveal: 'stucco', depth: 0.2, glass: 'glassOff', blinds: false });

  cuerpo('stucco', x0, x1, 0, H, z0, z1);
  // caños de bajada verdes (dos, juntos, entre la 1.ª y la 2.ª ventana del costado este)
  for (const u of [4.4, 4.9]) tubo(V(x1 + 0.1, 0.1, z1 - u), V(x1 + 0.1, H - 0.3, z1 - u), 0.055, M.shutter);
  // zócalo de ladrillo, cortado en las puertas (en la foto _DSC2604 el ladrillo llega al marco de la puerta)
  const zocalo = (w, L, cortes = []) => { let a = 0; for (const [p, q] of [...cortes, [L, L]]) { if (p > a) lbox('brick', w, a, p, 0, 0.5, 0, 0.05); a = q; } };
  zocalo(fr, W, [[UP - 0.48, UP + 0.48]]); zocalo(bk, W, [[5.46 - 0.43, 5.46 + 0.43]]); zocalo(pe, Dp); zocalo(po, Dp, [[Dp / 2 - 1.87, Dp / 2]]);   // el pasillo tapa ese tramo
  // sillares de esquina finos y casi al ras (quoins) en las cuatro esquinas, alternando largo y corto entre las dos caras
  const ee = 0.025, FR = H - 0.75;
  const quoin = (w, u, dir, L) => dir > 0 ? [u - ee, u + L] : [u - L, u + ee];
  for (let i = 0, y = 0.5; y < FR - 0.1; i++, y += 0.32) {
    const L = i % 2 ? 0.32 : 0.52, Ls = i % 2 ? 0.52 : 0.32, y1 = Math.min(y + 0.28, FR);
    for (const [w, u, dir, l] of [[fr, 0, 1, L], [fr, W, -1, L], [bk, 0, 1, L], [bk, W, -1, L], [po, Dp, -1, Ls], [po, 0, 1, Ls], [pe, 0, 1, Ls], [pe, Dp, -1, Ls]]) {
      const [a, b] = quoin(w, u, dir, l); lbox('brick', w, a, b, y, y1, 0, ee);
    }
    // pilastra dentada del costado este, entre la 2.ª y la 3.ª ventana (fotos _DSC2515 y 20210430_140029)
    const hp = i % 2 ? 0.28 : 0.42; lbox('brick', pe, 8.8 - hp, 8.8 + hp, y, y1, 0, ee);
    lbox('brick', pe, 8.8 - 0.28, 8.8 + 0.28, y1, y + 0.32, 0, ee);
  }
  // faroles de pared y splits del costado este
  farolPared(pe, 1.3, 2.35); farolPared(pe, 8.2, 2.35);
  for (const u of [3.3, 4.15, 5.15, 6.0]) { const p = K.lp(pe, u, 0.32, 0.2); add(new THREE.BoxGeometry(0.32, 0.55, 0.78), K.M.split, p.x, p.y, p.z); }
  // friso de ladrillo bajo la cornisa, cornisa escalonada de ladrillo y parapeto blanco alto a plomo del muro (sin voladizo)
  K.band('brick', x0, x1, z0, z1, FR, H - 0.3, ee);
  K.band('brick', x0, x1, z0, z1, H - 0.3, H - 0.15, 0.1);
  K.band('brick', x0, x1, z0, z1, H - 0.15, H, 0.18);
  K.flatTop(x0, x1, z0, z1, H, { parapeto: 0.75, wall: 'stucco', coping: 'stucco' });
  box('stucco', x1 - 2.2, x1 - 1.5, H, H + 1.7, z0 + 1.2, z0 + 1.9);                      // chimenea (atrás a la derecha, fotos b10 y _DSC2515)
  box('brick', x1 - 2.25, x1 - 1.45, H + 1.7, H + 1.85, z0 + 1.15, z0 + 1.95);            // remate de la chimenea
  tubo(V(x1 - 0.5, H, z0 + 1.5), V(x1 - 0.5, H + 2.4, z0 + 1.5), 0.03, M.dark);           // antena
  // anexo: muros, zócalo, pilastra de ladrillo en la esquina oeste del frente, friso de ladrillo y losa blanca volada
  cuerpo('stucco', AX[0], AX[1], 0, HA, AX[2], AX[3]);
  K.band('brick', AX[0], AX[1], AX[2], AX[3], 0, 0.45, 0.04);
  K.band('brick', AX[0], AX[1], AX[2], AX[3], 2.85, HA, 0.03);
  lbox('brick', af, -0.03, 0.35, 0.45, 2.85, 0, 0.04); lbox('brick', ao, AX[3] - AX[2] - 0.35, AX[3] - AX[2] + 0.03, 0.45, 2.85, 0, 0.04);
  box('stucco', AX[0] - 0.25, AX[1], HA, HA + 0.2, AX[2] - 0.25, AX[3] + 0.25);
  K.flatTop(AX[0], AX[1], AX[2], AX[3], HA + 0.2, { parapeto: 0.08, wall: 'stucco', coping: 'stucco' });
  // pasillo a la misma altura, con la losa y el friso de corrido sobre la puerta
  cuerpo('stucco', LK[0], LK[1], 0, HA, LK[2], LK[3], { sinOeste: true, sinEste: true });
  lbox('brick', wp, 0, LK[1] - LK[0], 0, 0.45, 0, 0.04); lbox('brick', wp, 0, LK[1] - LK[0], 2.85, HA, 0, 0.03);
  box('stucco', LK[0], LK[1], HA, HA + 0.2, LK[2] - 0.1, LK[3] + 0.25);
  K.flatTop(LK[0], LK[1], LK[2], LK[3], HA + 0.2, { parapeto: 0.08, wall: 'stucco', coping: 'stucco' });

  // bancos sobre el solado: uno a la izquierda de la puerta y otro bajo la puertaventana (fotos b11 y Buildings-11)
  for (const x of [x0 + 0.9, x0 + UV]) { add(new THREE.BoxGeometry(1.5, 0.06, 0.45), M.wood, x, 0.45, z1 + 0.8); add(new THREE.BoxGeometry(1.5, 0.45, 0.06), M.wood, x, 0.75, z1 + 0.6); }
  // escalón de la puerta trasera
  { const p = K.lp(bk, 5.46, 0.075, 0.35); add(new THREE.BoxGeometry(1.2, 0.15, 0.7), M.stone, p.x, p.y, p.z); }
  const edificio = K.armar(scene);

  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  // solado de ladrillo en espiga al pie del frente (plano: 1,8 m de fondo, desde el pasillo hasta la esquina este; foto _DSC2516)
  K.plano(scene, K.TX.pave, x1 + 0.15 - (x0 - 1.9), 1.8, (x1 + 0.15 + x0 - 1.9) / 2, z1 + 0.9, 0.025, 'ladrillo');
  K.camino(scene, x0 + UP, z1 + 1.8, x0 + UP, z1 + 12, 1.5, K.TX.pave, 'adoquin');
  // camino de la puerta del pasillo, que se une al de la entrada (Diego)
  K.camino(scene, x0 - 1.15, LK[3], x0 - 1.15, z1 + 4.65, 1.1, K.TX.pave, 'adoquin');
  K.camino(scene, x0 - 1.7, z1 + 4.1, x0 + UP - 0.5, z1 + 4.1, 1.1, K.TX.pave, 'adoquin');
  // senda de lajas que llega a la esquina este (fotos DSC_0081 y _DSC2515)
  for (let i = 0; i < 9; i++) K.plano(scene, K.TX.concrete, 0.7, 0.45, x1 + 1.2 + i * 0.25, z1 + 1.2 + i * 1.1, 0.03, 'laja');
  K.camino(scene, -30, z1 + 12, 30, z1 + 12, 6, K.TX.asphalt, 'asfalto');
  for (const [x, z, r] of [[x1 + 0.8, z1 - 4.5, .7], [x1 + 0.8, z1 - 3.2, .6], [x0 - 2.6, z1 + 0.5, .6]]) K.arbusto(scene, x, z, r);
  // palmera alta a la izquierda, un poco detrás del frente (entre el anexo y la casa), cedro a la izquierda y árboles a la derecha (fotos b11 y b10)
  K.palmera(scene, x0 - 3.4, z1 - 2.2, 14); K.cedro(scene, -18, 6, 14, 4); K.arbol(scene, 13, 2, 12, 6); K.arbol(scene, 6, -14, 14, 8);

  return {
    titulo: 'Admisiones', edificio,
    sub: 'Armado por código desde el plano jackson.dwg, el contorno del mapa y todas las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-1.6, 1.6, 26], t: [-1.6, 4, 0], fov: 50, foto: 'admisiones-b11' },
      esquina: { nombre: 'La esquina', p: [9, 1.6, 21], t: [0, 3.8, -1], fov: 55, foto: 'admisiones-b10' },
      lejos: { nombre: 'Frente y costado este, de lejos', p: [21, 1.5, 25], t: [0, 3.4, -1], fov: 45, foto: 'admisiones-1' },
      derecha: { nombre: 'Costado este', p: [16, 1.6, 12], t: [2, 3.6, -1], fov: 55 },
      izquierda: { nombre: 'Costado oeste y anexo', p: [-21, 1.8, -5], t: [-4, 3.2, 0], fov: 55 },
      atras: { nombre: 'Atrás', p: [-7, 1.6, -21], t: [-1, 3.6, 0], fov: 55 },
      dron: { nombre: 'Dron', p: [16, 18, 22], t: [0, 3, 0], fov: 45 },
    },
  };
}
