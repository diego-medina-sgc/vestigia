// Kinder (jardín de infantes): tira larga de aulas de una planta, revoque blanco, tejas coloniales rojizas y galería
// corrida con postes de madera barnizada, más un bloque alto de dos aguas en la punta sureste y un bloque girado 45°
// en la punta noroeste. Ficha completa: scratchpad/fichas/kinder.md.
// Fuentes:
//  - Contorno del mapa (campus.geojson, sid 'kinder'): el polígono grande (≈980 m², ≈96 m de largo) es la huella que se
//    sigue; los otros tres (≈82, 217 y 98 m²) quedan adentro y no cambian la forma. Implantación CAD 2025 y
//    cad-sobre-mapa: la tira contra Pringles Street, con el bloque en diamante arriba (ahí dice "Head's House"; el plano
//    kinder.jpg lo muestra como el ala K2 de aulas a 45°). Del plano se toma solo contorno y fachadas.
//  - Fotos: #33/#34 (bloque alto: porche hundido a la izquierda, tres ventanas, faja gris bajo el alero, hastiales
//    blancos con borde blanco), #35/#40 (encuentro bloque alto + tira, tres árboles grandes y losa de hormigón delante),
//    #36/#37/#38/#39/#41 (la tira entera desde la cancha, con los escalones del techo), #43 (galería con postes y techo en
//    dos niveles), #544 (galería: puertas dobles de madera, bancos, escalera metálica al entrepiso a la izquierda),
//    #545, #529, #531, #533, #535, #576/#578 (detalles: piso de baldosas rojas, cielorraso de tablas, zócalo de baldosa,
//    puertas dobles de madera con vidrio y reja), #629 = kinder-1 (los juegos delante de la tira).
// Ejes: x a lo largo de la tira (+x = noroeste, hacia el bloque girado y el estacionamiento; −x = sureste, el bloque
// alto), z hacia el frente (+z = noreste, la galería y la cancha del kinder). −z = el fondo, contra Pringles Street.
// Origen: centro del contorno (x = −u del contorno rotado), así la huella calza 1:1 con el mapa.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, gable, hip, win, puerta, add, tubo, face, cumbrera } = K;
  K.tono('stucco', { revoque: '#F3F1EB', blender: {} });
  K.tono('roof', { tejas: ['#A9553D', '#9C4B35', '#B5603F', '#8F4532', '#AE5A41', '#A04F38'], fondo: '#4a2318', blender: { c1: '#9E4D37', c2: '#B05B40', v0: '#86412F', v1: '#BA6648', liquen: '#8f8272' } });
  K.M.frame.color.set('#5A321E');   // carpintería de madera barnizada oscura (fotos #576, #535)
  K.M.wood.color.set('#7A3F22');
  K.M.gris = new THREE.MeshStandardMaterial({ color: 0x8C9294, roughness: .8, name: 'gris', side: THREE.DoubleSide });          // faja bajo el alero del bloque alto (#33)
  K.M.baldosa = new THREE.MeshStandardMaterial({ color: 0x9A4A33, roughness: .55, name: 'baldosa', side: THREE.DoubleSide });   // piso de la galería y zócalo (#531, #576)
  K.M.cielo = new THREE.MeshStandardMaterial({ color: 0x7A4A2A, roughness: .7, name: 'cielo', side: THREE.DoubleSide });       // cielorraso de tablas de la galería (#531)
  K.M.reja = new THREE.MeshStandardMaterial({ color: 0x1E1F1F, roughness: .5, metalness: .5, name: 'reja', side: THREE.DoubleSide });
  K.M.juegoR = new THREE.MeshStandardMaterial({ color: 0xD8362A, roughness: .5, name: 'juegoR', side: THREE.DoubleSide });
  K.M.juegoA = new THREE.MeshStandardMaterial({ color: 0xF2C224, roughness: .5, name: 'juegoA', side: THREE.DoubleSide });
  K.M.juegoV = new THREE.MeshStandardMaterial({ color: 0x3FA34A, roughness: .5, name: 'juegoV', side: THREE.DoubleSide });

  const ZF = -1.3, ZG = 1.2, HF = 3.0;                 // frente de aulas, borde de la galería, altura del muro bajo la galería
  const ZE = ZG + 0.4, YE = 2.55, PEND = 0.41;          // alero de la galería y pendiente del faldón (≈22°)
  const yRoof = (z, zr, yr) => z > zr ? yr - PEND * (z - zr) : yr - PEND * (zr - z);
  const opV = { frame: 'frame', sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.18, grid: [2, 2] };
  // puerta doble de madera: tablero abajo, vidrio con reja arriba (#576, #578)
  const pDoble = (w, u) => {
    puerta(w, u, 1.4, 2.3, 0, { key: 'wood', reveal: 'stucco', depth: 0.18 });
    for (let i = -2; i <= 2; i++) lbox('reja', w, u + i * 0.13 - 0.01, u + i * 0.13 + 0.01, 1.3, 2.1, -0.16, -0.14);
    lbox('stucco', w, u - 0.85, u + 0.85, 2.3, 2.42, 0, 0.03);   // dintel blanco resaltado
  };
  const ventana = (w, u, ww = 1.7, hh = 1.35, s = 0.95) => {
    win(w, u, s, ww, hh, opV);
    lbox('baldosa', w, u - ww / 2 - 0.05, u + ww / 2 + 0.05, s - 0.06, s, -0.05, 0.12);   // alféizar de baldosa (#535)
    for (let i = 1; i < 6; i++) lbox('reja', w, u - ww / 2 + ww * i / 6 - 0.01, u - ww / 2 + ww * i / 6 + 0.01, s, s + hh, -0.12, -0.1);
  };

  /* ---------- la tira de aulas: tres tramos con techo propio (los escalones del contorno y de las fotos) ---------- */
  // [x0, x1, fondo z0, cumbrera y]: el tramo del medio es el más profundo y alto; el de la junta con el bloque alto, el más bajo
  const TR = [[-26, -21.2, -3.2, null], [-21.2, 3.5, -7.5, 5.0], [3.5, 27.5, -6.4, null]];
  for (const t of TR) { const zr = (t[2] + ZF) / 2; t[4] = zr; if (t[3] == null) t[3] = YE + PEND * (ZE - zr); }
  for (const [x0, x1, z0, yr, zr] of TR) {
    const fr = wall(x0, ZF, x1, ZF, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1), L = x1 - x0;
    const HB = yRoof(z0 - 0.35, zr, yr) + 0.05;              // alto del muro de atrás (llega al alero trasero)
    if (L > 10) {
      // módulos de aula (~6,4 m): puerta doble, ventana grande, ventanita alta (#36, #40, #544)
      const n = Math.round(L / 6.4), m = L / n;
      for (let i = 0; i < n; i++) {
        const a = i * m;
        pDoble(fr, a + 1.3); ventana(fr, a + 3.6); win(fr, a + 5.4, 1.75, 0.9, 0.55, { ...opV, grid: [1, 1] });
        win(bk, a + m / 2, 1.7, 2.0, 0.75, { ...opV, grid: [3, 1] });   // atrás (contra la calle): ventanas altas, sin foto
      }
    } else pDoble(fr, L / 2);
    cuerpo('stucco', x0, x1, 0, HF, z0, ZF);
    box('stucco', x0, x1, HF, HB, z0, z0 + 0.22);                    // el muro de atrás sube hasta su alero
    box('baldosa', x0 - 0.01, x1 + 0.01, 0, 0.14, ZF, ZF + 0.03);     // zócalo de baldosa en el frente (#576)
    // techo: un faldón largo que baja sin cortes de la cumbrera al alero de la galería (#544) y otro corto atrás
    const yb = yRoof(z0 - 0.35, zr, yr);
    face('roof', [V(x0, YE, ZE), V(x1, YE, ZE), V(x1, yr, zr), V(x0, yr, zr)]);
    face('roof', [V(x1, yb, z0 - 0.35), V(x0, yb, z0 - 0.35), V(x0, yr, zr), V(x1, yr, zr)]);
    cumbrera(V(x0, yr, zr), V(x1, yr, zr));
    tubo(V(x0, YE - 0.08, ZE), V(x1, YE - 0.08, ZE), 0.07, M.dark);
    // cielorraso de tablas de la galería, siguiendo el faldón (#531)
    face('cielo', [V(x0, YE - 0.06, ZE - 0.3), V(x1, YE - 0.06, ZE - 0.3), V(x1, yRoof(ZF, zr, yr) - 0.06, ZF), V(x0, yRoof(ZF, zr, yr) - 0.06, ZF)]);
    // tapas de los tramos (se ven donde un techo queda más alto que el vecino)
    for (const x of [x0, x1]) face('stucco', [V(x, HF, z0), V(x, HF, ZF), V(x, yRoof(ZF, zr, yr), ZF), V(x, yr, zr), V(x, yb, z0)]);
    face('stucco', [V(x0, HF, ZF), V(x1, HF, ZF), V(x1, yRoof(ZF, zr, yr), ZF), V(x0, yRoof(ZF, zr, yr), ZF)]);   // muro sobre los dinteles
  }
  // galería: piso de baldosas rojas apenas elevado y postes de madera barnizada cada ~3,2 m (#43, #531, #544)
  box('baldosa', -26, 27.5, 0, 0.1, ZF, ZG);
  for (let x = -25.8; x <= 27.4; x += 3.2) {
    box('frame', x - 0.08, x + 0.08, 0.1, YE - 0.05, ZG - 0.25, ZG - 0.09);
  }
  box('frame', -26, 27.5, YE - 0.2, YE - 0.02, ZG - 0.27, ZG - 0.07);   // viga sobre los postes
  // bancos de madera contra la pared (#544, #533)
  for (const x of [-12.5, 6.2, 18.8]) { box('wood', x - 0.8, x + 0.8, 0.45, 0.5, ZF + 0.15, ZF + 0.55); box('wood', x - 0.8, x + 0.8, 0.5, 0.95, ZF + 0.12, ZF + 0.17); for (const s of [-0.7, 0.7]) box('frame', x + s - 0.04, x + s + 0.04, 0.1, 0.45, ZF + 0.2, ZF + 0.5); }
  // escalera metálica al entrepiso, en la punta noroeste de la galería (#544)
  for (let i = 0; i < 12; i++) box('reja', 24.6 + i * 0.22, 24.9 + i * 0.22, 0.1 + i * 0.24, 0.16 + i * 0.24, ZF + 0.1, ZF + 1.0);
  tubo(V(24.6, 1.0, ZF + 1.02), V(27.3, 3.9, ZF + 1.02), 0.025, M.reja);

  /* ---------- bloque alto de dos aguas (punta sureste): hastiales blancos, porche hundido (#33, #34, #35) ---------- */
  {
    const x0 = -47, x1 = -26, z0 = -7.5, z1 = 5.0, H = 3.3, P0 = -46.2, P1 = -38.5, ZP = 2.6;
    const fr = wall(x0, z1, x1, z1, 0, 1), fp = wall(P0, ZP, P1, ZP, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1);
    const oe = wall(x0, z0, x0, z1, -1, 0);
    // frente: tres ventanas de madera oscura entre el porche y la esquina, ventanita y puerta junto a la galería
    for (const x of [-36.2, -33.6, -31.0]) ventana(fr, x - x0, 1.6, 1.45, 0.9);
    win(fr, -28.2 - x0, 0.75, 0.95, 1.25, { ...opV, grid: [1, 2] });
    // porche: puerta doble grande vidriada al fondo y ventana a su lado (#33: el hueco oscuro de la izquierda)
    pDoble(fp, -42.0 - P0); win(fp, -44.6 - P0, 0.9, 1.2, 1.4, opV); win(fp, -39.6 - P0, 0.9, 1.0, 1.4, opV);
    for (const z of [-4.5, 0.5]) win(oe, z - z0, 1.0, 1.4, 1.2, opV);                       // hastial sureste: sin foto
    for (const x of [-44, -39, -34, -29]) win(bk, x1 - x, 1.8, 1.8, 0.75, { ...opV, grid: [3, 1] });
    cuerpo('stucco', x0, x1, 0, H, z0, z1, { sinFrente: true });
    K.holed('stucco', 'z', z1, P1, x1, 0, H, (u, y) => V(u, y, z1));
    K.holed('stucco', 'z', ZP, P0, P1, 0, H, (u, y) => V(u, y, ZP));
    box('stucco', x0, P0, 0, H, ZP, z1);                                       // pilar blanco de la punta del porche
    face('stucco', [V(P1, 0, ZP), V(P1, 0, z1), V(P1, H, z1), V(P1, H, ZP)]);
    box('baldosa', P0, P1, 0, 0.1, ZP, z1);
    box('gris', x0 - 0.04, x1 + 0.04, H - 0.45, H, z1 - 0.02, z1 + 0.06);       // faja gris bajo el alero, de punta a punta (#33)
    box('stucco', P0, P1, H - 0.45, H, ZP, z1);
    box('baldosa', P1, x1, 0, 0.14, z1, z1 + 0.03);
    gable(x0, x1, z0, z1, H, 3.1, { eje: 'x', ov: 0.45, ovGable: 0.35, coping: 'white' });
    tubo(V(-33.5, 4.8, -1.8), V(-33.5, 7.6, -1.8), 0.07, M.dark);              // caño de ventilación sobre el techo (#33, #34)
    // vereda de hormigón que sale hacia la cancha desde la esquina (#33)
    K.plano(scene, K.TX.concrete, 2.2, 14, -25, 12, 0.02, 'vereda');
  }
  const cuerpoPrincipal = K.armar(scene);

  /* ---------- bloque girado 45° (punta noroeste, ala K2): cuatro aguas con galería hacia la cancha ---------- */
  // armado en ejes propios (x' a lo largo de 15 m, z' de 13,5 m) y girado para calzar con el diamante del contorno
  {
    const a0 = -7.5, a1 = 7.5, b0 = -6.75, b1 = 6.75, AG = -5.0, H = 3.2;
    const f1 = wall(AG, b1, a1, b1, 0, 1), f0 = wall(a1, b0, AG, b0, 0, -1), fg = wall(AG, b0, AG, b1, -1, 0), fe = wall(a1, b1, a1, b0, 1, 0);
    for (const u of [2.5, 6.6, 10.6]) ventana(fg, u);
    pDoble(fg, 4.5); pDoble(fg, 8.7);
    for (const u of [2.5, 6.5, 10]) { ventana(f1, u); ventana(f0, u); }
    for (const u of [3, 7, 11]) win(fe, u, 1.2, 1.6, 1.1, opV);
    cuerpo('stucco', AG, a1, 0, H, b0, b1);
    box('baldosa', a0, AG, 0, 0.1, b0, b1);
    for (let z = b0 + 0.2; z <= b1; z += 3.2) box('frame', a0 + 0.15, a0 + 0.31, 0.1, H - 0.05, z - 0.08, z + 0.08);
    hip(a0, a1, b0, b1, H, 3.0, 0.5);
    const g = K.armar(scene);
    g.rotation.y = 0.811; g.position.set(38.05, 0, 3.2);
  }

  /* ---------- entorno: cancha del kinder adelante, árboles, juegos; calle atrás ---------- */
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.concrete, 10, 3.2, -6, 4.2, 0.02, 'losa');            // losa de hormigón frente al tramo del medio (#35, #40)
  K.camino(scene, -70, -16.5, 70, -16.5, 7, K.TX.asphalt, 'asfalto');       // Pringles Street, del otro lado del cerco
  box('dark', -60, 60, 0, 1.8, -12.1, -12.0);                                 // cerco del fondo (límite del campus)
  const ed = new THREE.Group(); scene.remove(cuerpoPrincipal); ed.add(cuerpoPrincipal); scene.add(ed);
  // tres árboles grandes delante de la tira (#35, #40) y uno en la junta con el bloque alto (#33); dos atrás (#34)
  for (const [x, z, h, r] of [[-13.5, 6.5, 12, 6], [-4.5, 6.8, 13, 6.5], [4, 6.2, 12, 6], [-24, 9.5, 11, 5.5], [14, 9, 12, 6], [22, 10, 11, 5]]) K.arbol(scene, x, z, h, r);
  for (const [x, z, h, r] of [[-52, -4, 13, 7], [-36, -16, 14, 8], [10, -16, 15, 8]]) K.arbol(scene, x, z, h, r);
  K.arbusto(scene, -45.5, 6.2, 1.2); K.arbusto(scene, -23.5, 2.2, 0.9); K.arbusto(scene, 11, 2.3, 0.8);
  // juegos de plástico: casita con techo verde y tobogán amarillo delante del bloque alto (#33, #34);
  // torre roja con dos toboganes delante del tramo del medio (#36); tubo amarillo y rojo más al noroeste (#37, #629)
  const J = (m, x0, x1, y0, y1, z0, z1) => box(m, x0, x1, y0, y1, z0, z1);
  J('juegoR', -43.2, -42.0, 0, 1.3, 8.2, 9.2); J('juegoV', -43.4, -41.8, 1.3, 1.6, 8.0, 9.4);
  J('juegoA', -45.6, -44.0, 0, 0.6, 8.3, 9.0);
  J('juegoR', 0.4, 1.4, 0, 2.2, 13, 14); J('juegoV', 0.4, 1.4, 2.2, 2.5, 13, 14);
  J('juegoA', 1.4, 3.6, 0, 0.12, 13.2, 13.8); J('juegoR', -1.8, 0.4, 0, 0.12, 13.2, 13.8);
  J('juegoA', 9, 12, 1.0, 1.8, 12.6, 13.4); J('juegoR', 8.2, 9.2, 0, 2.0, 12.4, 13.6); J('juegoA', 11.8, 12.8, 0, 2.0, 12.4, 13.6);
  J('juegoV', 12.6, 13.6, 0, 0.1, 12.7, 13.3);
  K.armar(scene);

  return {
    titulo: 'Kinder', edificio: ed,
    sub: 'Armado por código desde el contorno del mapa, el plano y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (la tira)', p: [-4, 1.7, 40], t: [-4, 2.6, 0], fov: 50 },
      alto: { nombre: 'Bloque alto', p: [-32, 1.7, 34], t: [-35, 3.2, 0], fov: 45 },
      juegos: { nombre: 'Los juegos', p: [-22, 1.6, 38], t: [12, 2.5, 4], fov: 55, foto: 'kinder-1' },
      galeria: { nombre: 'La galería', p: [-24, 1.5, 0.2], t: [10, 1.6, -0.2], fov: 60 },
      girado: { nombre: 'Bloque girado (noroeste)', p: [22, 1.7, 28], t: [37, 3, 2], fov: 50 },
      atras: { nombre: 'Atrás (Pringles)', p: [-5, 1.7, -30], t: [-5, 2.5, 0], fov: 55 },
      izq: { nombre: 'Costado sureste', p: [-75, 1.7, -2], t: [-40, 3, -1], fov: 45 },
      der: { nombre: 'Costado noroeste', p: [72, 1.7, 2], t: [40, 3, 2], fov: 45 },
      dron: { nombre: 'Dron', p: [-20, 70, 75], t: [0, 0, 0], fov: 50 },
      techo: { nombre: 'Techo', p: [0, 95, 1], t: [0, 0, 0], fov: 60 },
    },
  };
}
