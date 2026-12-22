// Admisiones: casa de dos plantas de estilo italianizante.
// Fuentes: contorno del mapa (11,8 × 8,7 m, 7,2 m de alto) y fotos admisiones-1, -b10, -b11.
// Fotos: revoque blanco liso (sin línea de entrepiso), esquinas con sillares finos de ladrillo claro (quoins: bloques alternados
// en las aristas), friso de ladrillo bajo una cornisa escalonada y parapeto blanco alto a plomo del muro; ventanas con persianas
// verdes, en planta baja arcos finos de medio punto con tímpano blanco y farol sobre puerta y ventana larga.
// Ejes: x a lo largo del frente, z hacia el frente.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo } = K;
  K.tono('stucco', { revoque: '#F3F1EB', blender: {} });
  K.M.stucco.userData = { c1: '#E9E6DE', c2: '#F6F4EF' };
  K.M.puertaGris = new THREE.MeshStandardMaterial({ color: 0x4A4E52, roughness: .5, name: 'dark', side: THREE.DoubleSide });
  K.M.maderaMiel = new THREE.MeshStandardMaterial({ color: 0x7A4A22, roughness: .5, name: 'maderaMiel', side: THREE.DoubleSide });   // puerta del pasillo, miel oscuro
  K.M.moldura = new THREE.MeshStandardMaterial({ color: 0xC9C4BA, roughness: .7, name: 'moldura', side: THREE.DoubleSide });   // filete gris del arco (en la foto se lee como una línea fina)
  // ladrillo claro, tirando a beige (las fotos lo muestran más pálido que el ladrillo común)
  K.tono('brick', { ladrillo: ['#B88F6E', '#AD8363', '#C39D7C', '#A27859', '#C9A688', '#B3886A'], mortero: '#D3C7B5', blender: { c1: '#AE8464', c2: '#C09A79', v0: '#9A7254', v1: '#CBA88A', mortero: '#D0C3B0' } });

  const W = 8.5, Dp = 11.9,   // medidas del plano jackson.dwg (planta baja)
  x0 = -W / 2, x1 = W / 2, z0 = -Dp / 2, z1 = Dp / 2, H = 7.0, Y2 = 4.45;
  const paredes = { fr: wall(x0, z1, x1, z1, 0, 1), bk: wall(x1, z0, x0, z0, 0, -1), e: wall(x1, z1, x1, z0, 1, 0), o: wall(x0, z0, x0, z1, -1, 0) };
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
  // frente: planta baja puerta + ventana larga (tipo puertaventana) bajo arcos; planta alta dos ventanas
  const fr = paredes.fr;
  puerta(fr, 2.7, 0.95, 2.3, 0.3, { key: 'puertaGris', reveal: 'stucco', depth: 0.25, vidrio: true }); arco(fr, 2.7, 2.65, 1.5);
  win(fr, 6.2, 0.5, 1.1, 2.05, { frame: 'white', grid: [2, 4], sash: true, reveal: 'stucco', sill: true, sillKey: 'brick' }); arco(fr, 6.2, 2.65, 1.5);
  for (const s of [-1, 1]) lbox('shutter', fr, s < 0 ? 6.2 - 0.57 - 0.5 : 6.2 + 0.57, s < 0 ? 6.2 - 0.57 : 6.2 + 0.57 + 0.5, 0.5, 2.6, 0.02, 0.07);
  ventana(fr, 2.7, Y2, 1.75); ventana(fr, 6.2, Y2, 1.75);
  // costados: tres ventanas por piso (posiciones del plano), más angostas y verticales que las del frente; mismo revoque blanco (Diego)
  for (const [w, us] of [[paredes.e, [2.4, 6.9, 10.4]], [paredes.o, [3.0, 7.2, 10.3]], [paredes.bk, [2.3, 6.2]]]) for (const u of us) { ventana(w, u, 0.9, 1.8, 0.8); ventana(w, u, Y2, 1.75, 0.8); }

  { const ax0 = x0 - 6.65, ax1 = x0 - 1.35, az0 = z1 - 10.5, az1 = z1 - 6.0;
    win(wall(ax0, az1, ax1, az1, 0, 1), 2.6, 0.9, 2.4, 1.5, { frame: 'white', grid: [4, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick' });
    win(wall(ax0, az0, ax0, az1, -1, 0), 2.4, 0.9, 1.4, 1.5, { frame: 'white', grid: [2, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick' });
    // puerta de madera del pasillo (Diego), color miel oscuro con montante vidriado arriba (foto b11)
    const wp = wall(x0 - 1.4, z1 - 6.0, x0, z1 - 6.0, 0, 1);
    puerta(wp, 0.7, 0.85, 2.05, 0.05, { key: 'maderaMiel', reveal: 'stucco', depth: 0.2, vidrio: false });
    win(wp, 0.7, 2.1, 0.85, 0.4, { frame: 'white', grid: [2, 1], sash: false, sill: false, reveal: 'stucco', depth: 0.2, glass: 'glassOff', blinds: false }); }
  cuerpo('stucco', x0, x1, 0, H, z0, z1);
  tubo(V(x1 + 0.12, 0.1, z1 - 4.6), V(x1 + 0.12, H - 0.3, z1 - 4.6), 0.055, M.shutter);   // caño de bajada verde
  K.band('brick', x0, x1, z0, z1, 0, 0.5, 0.05);                                           // zócalo (sin línea de entrepiso: en la foto el revoque es liso)
  // sillares de esquina finos y casi al ras (quoins), alternando largo y corto en el frente y en el costado
  const e = 0.025, FR = H - 0.75;
  for (let i = 0, y = 0.5; y < FR - 0.1; i++, y += 0.32) {
    const L = i % 2 ? 0.32 : 0.52, Ls = i % 2 ? 0.52 : 0.32, y1 = Math.min(y + 0.28, FR);
    lbox('brick', fr, -e, L, y, y1, 0, e); lbox('brick', fr, W - L, W + e, y, y1, 0, e);
    lbox('brick', paredes.o, Dp - Ls, Dp + e, y, y1, 0, e); lbox('brick', paredes.e, -e, Ls, y, y1, 0, e);
  }
  // friso de ladrillo bajo la cornisa, cornisa escalonada de ladrillo y parapeto blanco alto a plomo del muro (sin voladizo)
  K.band('brick', x0, x1, z0, z1, FR, H - 0.3, e);
  K.band('brick', x0, x1, z0, z1, H - 0.3, H - 0.15, 0.1);
  K.band('brick', x0, x1, z0, z1, H - 0.15, H, 0.18);
  K.flatTop(x0, x1, z0, z1, H, { parapeto: 0.75, wall: 'stucco', coping: 'stucco' });
  box('stucco', x1 - 2.2, x1 - 1.5, H, H + 1.7, z0 + 1.2, z0 + 1.9);                      // chimenea
  tubo(V(x1 - 0.5, H, z0 + 1.5), V(x1 - 0.5, H + 2.4, z0 + 1.5), 0.03, M.dark);           // antena
  // anexo de la izquierda, según el plano: bloque de 5,2 × 4,5 m separado 1,35 m de la casa y metido hacia atrás,
  // unido por un pasillo corto con puerta; techo plano con membrana (nota del plano)
  const AX = [x0 - 6.65, x0 - 1.35, z1 - 10.5, z1 - 6.0];
  cuerpo('stucco', AX[0], AX[1], 0, 3.3, AX[2], AX[3]);
  K.band('brick', AX[0], AX[1], AX[2], AX[3], 0, 0.45, 0.04);
  box('stucco', AX[0] - 0.25, AX[1] + 0.25, 3.3, 3.5, AX[2] - 0.25, AX[3] + 0.25);
  K.flatTop(AX[0], AX[1], AX[2], AX[3], 3.5, { parapeto: 0.2, wall: 'stucco', coping: 'stucco' });
  const LK = [x0 - 1.4, x0, z1 - 7.6, z1 - 6.0];   // pasillo de unión
  cuerpo('stucco', LK[0], LK[1], 0, 2.9, LK[2], LK[3], { sinOeste: true, sinEste: true });
  K.flatTop(LK[0], LK[1], LK[2], LK[3], 2.9, { parapeto: 0.15, wall: 'stucco', coping: 'stucco' });

  const edificio = K.armar(scene);

  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, x0 + 2.7, z1, x0 + 2.7, z1 + 12, 1.3, K.TX.pave, 'adoquin');
  // camino de la puerta del pasillo, que se une al de la entrada
  K.camino(scene, x0 - 0.7, z1 - 6.0, x0 - 0.7, z1 + 4.65, 1.1, K.TX.pave, 'adoquin');
  K.camino(scene, x0 - 1.25, z1 + 4.1, x0 + 2.1, z1 + 4.1, 1.1, K.TX.pave, 'adoquin');
  K.camino(scene, -30, z1 + 12, 30, z1 + 12, 6, K.TX.asphalt, 'asfalto');
  for (const x of [-0.5, 3.6]) { add(new THREE.BoxGeometry(1.5, 0.06, 0.45), M.wood, x, 0.45, z1 + 0.8); add(new THREE.BoxGeometry(1.5, 0.45, 0.06), M.wood, x, 0.75, z1 + 0.6); }
  for (const [x, z, r] of [[-3.2, z1 + 0.9, .6], [4.6, z1 + 0.8, .6]]) K.arbusto(scene, x, z, r);
  K.palmera(scene, -7, 9, 14); K.cedro(scene, -16, -14, 14, 4); K.arbol(scene, 13, 2, 12, 6); K.arbol(scene, 6, -14, 14, 8);

  return {
    titulo: 'Admisiones', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-1, 1.6, 27], t: [-1, 4, 0], fov: 50, foto: 'admisiones-b11' },
      izquierda: { nombre: 'Costado izquierdo', p: [-20, 1.6, 12], t: [-4, 3.4, -1], fov: 55 },
      atras: { nombre: 'Atrás', p: [4, 1.6, -22], t: [-2, 3.6, 0], fov: 55 },
      esquina: { nombre: 'La esquina', p: [9, 1.6, 22], t: [0, 3.8, -1], fov: 55, foto: 'admisiones-b10' },
      dron: { nombre: 'Dron', p: [16, 18, 22], t: [0, 3, 0], fov: 45 },
    },
  };
}
