// Red Dragon (2026): restaurante del Old Georgian Club, junto a la cancha de rugby del noreste (al lado del portón de Guido).
// Fuentes: contorno del mapa (sid 'reddragon': rectángulo de ~24,8 × 13,8 m, techo plano oscuro), implantación general y
// cad-sobre-mapa (en ese lugar estaban los "URBA containers": el plano es anterior a la obra) y UNA sola foto del edificio:
// reddragon-1 (#645, esquina frente-izquierda, de noche). #139 (salón de bloques con baranda roja en el techo) y #140
// (parrilla con contenedor) son del Old Georgian Club de antes de la obra: sirven de antecedente, no de forma.
// - Frente (#645): galería corrida de punta a punta, techo plano oscuro (losa fina con viga de borde negra) sobre postes
//   de caño negro cada ~3 m, piso de hormigón levantado un escalón. Detrás, pared blanca lisa con paños vidriados de
//   carpintería negra (ventanales de dos hojas y puertas vidriadas) y bañadores de luz de pared (luz arriba y abajo).
// - Costado izquierdo (#645): ventanal de cuatro paños cerca de la esquina del frente y una ventana más chica atrás;
//   bañadores en las esquinas; la parte de atrás es un poco más baja (se ve el escalón del borde del techo).
// - Costado derecho: la galería sigue más allá del salón como terraza techada abierta (postes sin pared detrás).
// - Atrás: sin foto. Pared ciega de servicio con una puerta y ventanas altas chicas (supuesto).
// Ejes: x a lo largo del frente largo (−x = costado de la foto, el del ventanal grande; +x = punta de la terraza),
// +z = frente = la galería que mira a la cancha de rugby (noreste); −z = atrás, hacia la calle interna.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, face } = K;
  K.tono('stucco', { revoque: '#ECE9E2', blender: { c1: '#E3E0D8', c2: '#F1EFEA' } });   // revoque blanco liso
  K.M.membrana = new THREE.MeshStandardMaterial({ color: 0x2E3238, roughness: .8, name: 'membrana', side: THREE.DoubleSide });   // techo plano oscuro (rc del contorno)
  K.M.piso = new THREE.MeshStandardMaterial({ color: 0xB8B3A9, roughness: .85, name: 'piso', side: THREE.DoubleSide });   // hormigón alisado de la galería
  const faroles = [];
  const luzM = () => { const m = new THREE.MeshStandardMaterial({ color: 0xfff3d6, emissive: 0xffc46a, emissiveIntensity: 0, name: 'farol', side: THREE.DoubleSide }); faroles.push(m); return m; };

  const X0 = -12.4, X1 = 12.4, Z0 = -6.9, Z1 = 6.9;   // huella total (= contorno)
  const XS = 8.8;            // fin del salón cerrado; de XS a X1, terraza techada abierta
  const ZF = 4.0;            // frente del salón (la galería va de ZF a Z1)
  const ZR = -3.9;           // franja de atrás, más baja
  const H = 3.4, HR = 3.05, PISO = 0.22;

  // ventanal / puerta vidriada de carpintería negra, sin alféizar ni cortinas
  const vidrio = (w, u, sill, ww, hh, cols) => win(w, u, sill, ww, hh, { frame: 'dark', grid: [cols, 1], sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.16, glass: 'glass' });   // de noche todo el salón se ve encendido (#645)
  const pv = (w, u, ww, hh, cols = 2) => win(w, u, PISO, ww, hh, { frame: 'dark', grid: [cols, 1], sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.16, glass: 'glass' });
  // bañador de pared: caja negra con luz que sale arriba y abajo
  function banador(w, u, y = 2.55) {
    const c = K.lp(w, u, y, 0.07), r = Math.atan2(-w.t.z, w.t.x);
    add(new THREE.BoxGeometry(0.12, 0.26, 0.1), M.dark, c.x, c.y, c.z).rotation.y = r;
    const lm = luzM();
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.09, 0.012, 0.08), lm, c.x, c.y + s * 0.135, c.z).rotation.y = r;
  }

  // ---- frente del salón (#645): paños vidriados alternados con paños de pared con bañador ----
  const fr = wall(X0, ZF, XS, ZF, 0, 1);   // u desde la punta izquierda
  vidrio(fr, 3.0, 0.55, 2.0, 2.3, 2);
  pv(fr, 6.0, 1.8, 2.55);                  // puerta vidriada doble
  vidrio(fr, 8.7, 0.55, 1.8, 2.3, 2);
  vidrio(fr, 10.7, 0.55, 1.8, 2.3, 2);
  vidrio(fr, 13.6, 0.55, 1.8, 2.3, 2);
  vidrio(fr, 15.6, 0.55, 1.8, 2.3, 2);
  pv(fr, 17.7, 1.0, 2.55, 1);              // puerta vidriada simple
  vidrio(fr, 19.6, 0.75, 1.2, 2.1, 1);
  for (const u of [0.7, 4.6, 7.35, 12.15, 18.7]) banador(fr, u);

  // ---- costado izquierdo (#645): ventanal de cuatro paños adelante y ventana chica atrás ----
  const iz = wall(X0, Z0, X0, ZF, -1, 0);   // u desde el fondo hacia el frente
  vidrio(iz, 8.4, 0.8, 3.4, 2.05, 4);
  vidrio(iz, 1.5, 0.95, 0.9, 1.55, 1);
  for (const u of [3.4, 10.55]) banador(iz, u);

  // ---- punta derecha del salón, hacia la terraza: puerta vidriada y ventanal (supuesto) ----
  const de = wall(XS, ZF, XS, Z0, 1, 0);   // u desde el frente
  pv(de, 1.6, 1.6, 2.55);
  vidrio(de, 5.0, 0.75, 2.2, 2.0, 2);
  banador(de, 3.3);

  // ---- atrás (sin foto): puerta de servicio y ventanas altas chicas ----
  const at = wall(XS, Z0, X0, Z0, 0, -1);   // u desde la punta derecha
  puerta(at, 4.0, 1.0, 2.2, 0, { key: 'dark', reveal: 'stucco', depth: 0.16, vidrio: false });
  for (const u of [8.5, 11.0, 14.5, 17.5]) win(at, u, 1.75, 1.0, 0.6, { frame: 'dark', grid: [2, 1], sash: false, reveal: 'stucco', sill: false, blinds: false, depth: 0.16 });
  banador(at, 2.6, 2.3);

  // ---- volúmenes (después de las aberturas) ----
  cuerpo('stucco', X0, XS, 0, H, ZR, ZF);
  cuerpo('stucco', X0, XS, 0, HR, Z0, ZR, { sinFrente: true });
  // techos planos: membrana oscura, carga fina blanca
  for (const [z0, z1, h] of [[ZR, ZF, H], [Z0, ZR, HR]]) {
    face('membrana', [V(X0, h + 0.12, z1), V(XS, h + 0.12, z1), V(XS, h + 0.12, z0), V(X0, h + 0.12, z0)]);
    box('stucco', X0, XS, h, h + 0.12, z1 - 0.18, z1); box('stucco', X0, XS, h, h + 0.12, z0, z0 + 0.18);
    box('stucco', X0, X0 + 0.18, h, h + 0.12, z0, z1); box('stucco', XS - 0.18, XS, h, h + 0.12, z0, z1);
    box('white', X0 - 0.03, XS + 0.03, h + 0.12, h + 0.17, z1 - 0.2, z1 + 0.03);
    box('white', X0 - 0.03, XS + 0.03, h + 0.12, h + 0.17, z0 - 0.03, z0 + 0.2);
    box('white', X0 - 0.03, X0 + 0.2, h + 0.12, h + 0.17, z0, z1); box('white', XS - 0.2, XS + 0.03, h + 0.12, h + 0.17, z0, z1);
  }
  box('stucco', X0, XS, HR, H, ZR - 0.01, ZR + 0.01);   // escalón del techo (paño entre los dos niveles)

  // ---- galería y terraza: piso levantado, losa oscura con viga de borde, postes de caño negro ----
  box('piso', X0, X1, 0, PISO, ZF, Z1);
  box('piso', XS, X1, 0, PISO, Z0, ZF);
  const YG = 3.2, YT = 3.48;
  box('membrana', X0, X1, YG, YT, ZF, Z1);
  box('membrana', XS, X1, YG, YT, Z0, ZF);
  box('dark', X0, X1, YG - 0.12, YT + 0.02, Z1 - 0.14, Z1);           // viga de borde del frente
  box('dark', X1 - 0.14, X1, YG - 0.12, YT + 0.02, Z0, Z1);           // viga de la punta de la terraza
  box('dark', X0, X0 + 0.14, YG - 0.12, YT + 0.02, ZF, Z1);           // viga de la punta izquierda
  box('dark', XS, X1, YG - 0.12, YT + 0.02, Z0, Z0 + 0.14);           // viga de atrás de la terraza
  const POST = 0.1;
  for (let i = 0; i <= 8; i++) { const x = X0 + 0.07 + (X1 - X0 - 0.14) * i / 8; box('dark', x - POST / 2, x + POST / 2, PISO, YG - 0.12, Z1 - 0.12, Z1 - 0.02); }
  for (const z of [Z0 + 0.07, -2.3, 1.2]) box('dark', X1 - 0.12, X1 - 0.02, PISO, YG - 0.12, z - POST / 2, z + POST / 2);
  box('dark', XS + 0.02, XS + 0.12, PISO, YG - 0.12, Z0 + 0.02, Z0 + 0.12);
  // luces de techo de la galería (puntos cálidos bajo la losa)
  const lg = luzM();
  for (const x of K.spaced(X0, X1, 4.1)) add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 12), lg, x, YG - 0.02, (ZF + Z1) / 2);

  const edificio = K.armar(scene);
  // luz cálida de la galería (de noche baña la pared blanca como en #645)
  const luces = [];
  for (const x of [-9, -3, 3, 9]) { const l = new THREE.PointLight(0xffc477, 0, 9, 1.6); l.position.set(x, 2.7, ZF + 0.9); l.userData.max = 6; scene.add(l); luces.push(l); }

  // ---- entorno: cancha de rugby al frente, senderos de losetas, calle interna atrás, palmera y eucaliptos ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -16.5, 7.5, 14, 7.5, 1.4, K.TX.concrete, 'vereda');         // sendero al pie de la galería (#645)
  K.camino(scene, -16.5, 7.5, -26, 18, 1.4, K.TX.concrete, 'vereda');          // sendero en diagonal hacia la esquina (#645)
  K.plano(scene, K.TX.asphalt, 80, 7, 0, -14, 0.02, 'asfalto');                 // calle interna (cad-sobre-mapa)
  K.plano(scene, K.TX.concrete, 4, 2.5, -18.5, 7.3, 0.025, 'vereda');
  add(new THREE.BoxGeometry(60, 0.012, 0.12), M.white, 0, 0.03, 32);   // línea de la cancha de rugby
  K.palmera(scene, -17.5, -7.5, 6.5);   // palmera a la izquierda, detrás de la esquina (#645)
  K.arbol(scene, 18, -10, 16, 7); K.arbol(scene, 6, -17, 15, 6); K.arbol(scene, -20, -12, 14, 6);
  K.arbusto(scene, -14, -4, 1.0);

  return {
    titulo: 'Red Dragon', edificio, faroles, luces,
    sub: 'Armado por código desde el contorno del mapa y la foto de la inauguración. Prueba aparte: la app no cambia.',
    cams: {
      esquina: { nombre: 'Esquina (foto)', p: [-18, 1.5, 19], t: [0, 2.1, 1], fov: 55, foto: 'reddragon-1' },
      frente: { nombre: 'Frente y galería', p: [0, 1.7, 20], t: [0, 2.0, 2], fov: 60 },
      izquierda: { nombre: 'Costado del ventanal', p: [-26, 1.7, -1], t: [-8, 1.9, -1], fov: 50 },
      derecha: { nombre: 'Terraza techada', p: [26, 1.7, 3], t: [6, 1.9, 0], fov: 52 },
      atras: { nombre: 'Atrás', p: [-6, 1.8, -25], t: [-2, 1.8, -4], fov: 55 },
      dron: { nombre: 'Dron', p: [-22, 24, 30], t: [0, 1.5, 0], fov: 45 },
    },
  };
}
