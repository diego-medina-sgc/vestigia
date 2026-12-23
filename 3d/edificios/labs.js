// Labs / Science Laboratories (Building 18): laboratorios de ciencias, una planta de ladrillo visto con techo de tejas a cuatro aguas.
// Fuentes (revisadas todas; ficha en scratchpad/fichas/labs.md):
//  - Contorno del mapa (campus.geojson, sid 'labs', 2 polígonos que juntos forman una cruz): una barra de 30,85 × 11,3 m
//    (borde del techo) con un ala de 16,4 × ~9 m saliendo de su costado oeste, más cerca del extremo norte, y un saliente
//    de 6,2 × 1,0 m en el costado este. La implantación CAD 2025 ("SCIENCE BLOCK") dibuja la misma cruz.
//  - Plano fuentes/planos/ciencias.pdf (1:200): de ahí salen las medidas de muros (barra 10,6 × 30,4 m, ala 16,1 m de largo,
//    saliente este de 5,8 × 0,85 m con terraza +0,30), piso interior +0,34 y la posición de puertas y ventanas.
//    Ese plano agrega una fila de dos aulas al norte del ala (ala de 20 m de fondo, a ras del extremo norte); el contorno y
//    la implantación no la tienen: manda el contorno y queda anotado como duda.
//  - Fotos: labs-b20 (= Buildings-20, #71/#630): frente sur completo. Es la única foto exterior del edificio.
//  - Del plano solo se usan contorno, medidas, alturas y fachadas (nada de interiores).
// Ejes: z hacia el frente = fachada de la entrada (mira al sudeste; la foto se tomó desde ahí); x a lo largo del frente,
//   +x = la barra (noreste en el mapa), -x = el ala (sudoeste). Origen en el centro de la barra.
//   Fachadas: +z = frente (cara sur del ala con la entrada + extremo sur de la barra que sobresale), -z = atrás (extremo
//   norte de la barra + cara norte del ala), +x = costado este de la barra (con el saliente y la terraza),
//   -x = punta oeste del ala.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, hip, win, puerta, add, tubo, face, lp } = K;
  // ladrillo rojo oscuro tirando a morado y junta gris clara (b20); tejas francesas rojo apagado
  K.tono('brick', { ladrillo: ['#7E4536', '#8B4D3B', '#6F3C30', '#94573F', '#74402F', '#865040'], mortero: '#A39A8E', blender: { c1: '#7A4334', c2: '#8F523E', v0: '#663629', v1: '#9A5B45', mortero: '#A39A8E' } });
  K.tono('roof', { tejas: ['#A5533B', '#9A4A35', '#B05E42', '#8E4632', '#A85A40', '#965039'], fondo: '#3f2018', blender: { c1: '#9C4F38', c2: '#B05E42', v0: '#84412F', v1: '#BC6B4C', liquen: '#8a8070' } });
  K.tono('stucco', { revoque: '#F2F0EA', blender: {} });
  K.M.stucco.userData = { c1: '#E8E5DD', c2: '#F5F3EE' };
  K.M.frame.color.set('#23272A');   // marcos de hierro oscuros
  K.M.toldo = new THREE.MeshStandardMaterial({ color: 0x2C4A3E, roughness: .85, name: 'toldo', side: THREE.DoubleSide });     // persianas de enrollar verdes (b20)
  K.M.puertaV = new THREE.MeshStandardMaterial({ color: 0x1D3F36, roughness: .55, name: 'puertaVerde', side: THREE.DoubleSide }); // puerta doble verde oscura (b20)
  K.M.cartel = new THREE.MeshStandardMaterial({ color: 0x1E4F9A, roughness: .5, name: 'cartel', side: THREE.DoubleSide });       // placas azules (b20)
  K.M.musgo = new THREE.MeshStandardMaterial({ color: 0x4A4A3A, roughness: 1, name: 'musgo', side: THREE.DoubleSide });          // tapa con musgo del bloque de la entrada

  const H = 4.0, PZ = 0.3, OV = 0.5;                       // alero a 4,0 m (foto: puerta 2,2 m), zócalo blanco, vuelo del techo
  const B = [-5.3, 5.3, -15.2, 15.2];                      // barra: 10,6 × 30,4 m (plano)
  const A = [-21.4, -5.3, -5.5, 4.2];                      // ala: 16,1 m hacia el oeste, ~9,7 m de fondo (contorno + plano)
  const S = [5.3, 6.15, -2.9, 2.9];                        // saliente del costado este (plano y contorno)
  const op = { frame: 'frame', sash: false, reveal: 'brick', sillKey: 'white', blinds: false, glass: 'glassOff', depth: 0.25 };

  // ventanal de laboratorio con persiana verde de enrollar caída en la mitad de arriba (b20)
  const ventanal = (w, u, ancho = 2.5, sill = 1.4, top = 3.55) => {
    win(w, u, sill, ancho, top - sill, { ...op, grid: [4, 3], glass: K.rnd() < .4 ? 'glass' : 'glassOff' });
    const a = u - ancho / 2 - 0.05, b = u + ancho / 2 + 0.05, yb = top - 1.15;
    face('toldo', [lp(w, a, top, 0.04), lp(w, b, top, 0.04), lp(w, b, yb, 0.32), lp(w, a, yb, 0.32)]);
    lbox('toldo', w, a, b, top, top + 0.16, 0, 0.18);       // cajón de la persiana
    lbox('frame', w, a, a + 0.03, yb, top, 0.04, 0.3); lbox('frame', w, b - 0.03, b, yb, top, 0.04, 0.3);   // brazos
  };
  // ventana del ala: angosta y alta, alféizar blanco (b20)
  const ventana = (w, u, o = {}) => win(w, u, o.sill ?? 1.6, o.ancho ?? 1.2, (o.top ?? 3.3) - (o.sill ?? 1.6), { ...op, grid: o.grid || [2, 3] });

  // ---- frente (+z) ----
  const frA = wall(A[0], A[3], A[1], A[3], 0, 1), uA = x => x - A[0];
  // cara sur del ala (plano + b20): tres ventanas juntas, una con reja, el portal blanco y otra con reja junto a la barra
  for (const x of [-18.5, -16.8, -15.1]) ventana(frA, uA(x));
  ventana(frA, uA(-11.3), { sill: 1.2, ancho: 1.15, grid: [4, 6] });
  ventana(frA, uA(-6.25), { sill: 1.2, ancho: 1.3, grid: [4, 6] });
  const XP = -8.8, PW = 2.9, PH = 3.35, DW = 1.55, DH = 2.2;    // portal blanco y puerta doble verde
  puerta(frA, uA(XP), DW, DH, 0.15, { key: 'puertaV', reveal: 'stucco', depth: 0.45, vidrio: false });
  // extremo sur de la barra (b20 y plano): dos ventanales de 2,5 m
  const frB = wall(B[0], B[3], B[1], B[3], 0, 1), uB = x => x - B[0];
  ventanal(frB, uB(-1.47)); ventanal(frB, uB(1.5));
  // ---- atrás (-z) ----
  const bkB = wall(B[1], B[2], B[0], B[2], 0, -1), ubB = x => B[1] - x;
  ventanal(bkB, ubB(-1.47)); ventanal(bkB, ubB(1.5));
  const bkA = wall(A[1], A[2], A[0], A[2], 0, -1), ubA = x => A[1] - x;
  for (const x of [-18.5, -16.8, -15.1, -11.3]) ventana(bkA, ubA(x), { sill: 2.0 });   // ventanas altas al pasillo (plano; sin foto)
  // ---- costado este (+x): tres ventanales por aula (S2 al norte, S1 al sur) y el saliente con puerta vidriada ----
  const es = wall(B[1], B[3], B[1], B[2], 1, 0), ue = z => B[3] - z;
  for (const z of [5.99, 8.87, 11.77, -5.99, -8.87, -11.77]) ventanal(es, ue(z));
  const esS = wall(S[1], S[3], S[1], S[2], 1, 0);
  win(esS, 2.9, 0.34, 2.4, 2.5, { ...op, grid: [4, 3], sill: false, glass: 'glassOff' });   // puerta vidriada a la terraza
  // ---- costado oeste: punta del ala lisa (plano) ----

  cuerpo('brick', B[0], B[1], 0, H, B[2], B[3]);
  cuerpo('brick', A[0], A[1], 0, H, A[2], A[3], { sinEste: true });
  cuerpo('brick', S[0], S[1], 0, H, S[2], S[3], { sinOeste: true });
  // jambas escalonadas del saliente (plano)
  for (const s of [-1, 1]) { const u = 2.9 + s * 1.55; lbox('brick', esS, u - 0.3, u + 0.3, 0, H - 0.2, 0, 0.12); lbox('brick', esS, u - 0.18, u + 0.18, 0, H - 0.2, 0.12, 0.22); }
  // zócalo blanco corrido (b20)
  for (const b of [B, A, S]) box('white', b[0] - 0.03, b[1] + 0.03, 0, PZ, b[2] - 0.03, b[3] + 0.03);

  // portal blanco alrededor de la puerta, apenas saliente (b20; jambas escalonadas en el plano)
  { const a = XP - PW / 2, b = XP + PW / 2, da = XP - DW / 2, db = XP + DW / 2, z = A[3], d = 0.22;
    box('stucco', a, da, 0, PH, z, z + d); box('stucco', db, b, 0, PH, z, z + d); box('stucco', da, db, 0.15 + DH, PH, z, z + d);
    box('stucco', a - 0.08, b + 0.08, PH, PH + 0.08, z, z + d + 0.05);
    // hojas: vidrio repartido arriba, tablero abajo
    for (const [p, q] of [[da + 0.1, XP - 0.05], [XP + 0.05, db - 0.1]]) {
      box('glassOff', p, q, 1.25, 2.2, z - 0.44, z - 0.42);
      for (const y of [1.55, 1.9]) box('puertaV', p, q, y - 0.025, y + 0.025, z - 0.42, z - 0.4);
      box('puertaV', (p + q) / 2 - 0.025, (p + q) / 2 + 0.025, 1.25, 2.2, z - 0.42, z - 0.4);
    }
    box('cartel', a - 0.75, a - 0.15, 1.75, 1.95, z, z + 0.03);     // placa azul a la izquierda del portal
    // bloque de ladrillo con tapa plana (musgo) que asoma sobre el alero encima de la entrada (b20)
    box('brick', a - 0.5, b + 0.5, H - 0.3, 4.8, z - 2.4, z + 0.42);
    box('musgo', a - 0.55, b + 0.55, 4.8, 4.92, z - 2.45, z + 0.47);
    // escalón de acceso
    box('stone', a - 0.4, b + 0.4, 0, 0.15, z, z + 1.0);
  }
  box('cartel', 3.6, 4.4, 2.4, 2.6, B[3], B[3] + 0.03);           // placa azul en el extremo sur (b20)

  // ---- techos de tejas a cuatro aguas, misma pendiente (~27°): barra, ala (entra en la barra y forma limahoyas) y saliente ----
  const PEND = 0.5;
  hip(B[0], B[1], B[2], B[3], H, (B[1] - B[0]) / 2 * PEND + OV * PEND, OV, { canaleta: false });
  hip(A[0], 4.4, A[2], A[3], H, ((A[3] - A[2]) / 2 + OV) * PEND, OV, { canaleta: false });
  hip(-1.0, S[1], S[2], S[3], H, ((S[3] - S[2]) / 2 + 0.45) * PEND, 0.45, { canaleta: false });
  // cenefa blanca ancha del alero (b20): en los bordes que se ven de afuera
  const cen = (x0, x1, z0, z1) => box('white', x0, x1, H - 0.28, H + 0.02, z0, z1);
  { const o = OV, e = 0.1;
    cen(B[0] - o - e, B[1] + o + e, B[3] + o, B[3] + o + e); cen(B[0] - o - e, B[1] + o + e, B[2] - o - e, B[2] - o);
    cen(B[0] - o - e, B[0] - o, B[2] - o, A[2] - o); cen(B[0] - o - e, B[0] - o, A[3] + o, B[3] + o);
    cen(B[1] + o, B[1] + o + e, B[2] - o, S[2] - 0.45); cen(B[1] + o, B[1] + o + e, S[3] + 0.45, B[3] + o);
    cen(S[1] + 0.45, S[1] + 0.45 + e, S[2] - 0.45 - e, S[3] + 0.45 + e);
    cen(B[1] + o, S[1] + 0.45, S[2] - 0.45 - e, S[2] - 0.45); cen(B[1] + o, S[1] + 0.45, S[3] + 0.45, S[3] + 0.45 + e);
    cen(A[0] - o - e, B[0] - o, A[3] + o, A[3] + o + e); cen(A[0] - o - e, B[0] - o, A[2] - o - e, A[2] - o);
    cen(A[0] - o - e, A[0] - o, A[2] - o, A[3] + o);
  }
  // bajadas pluviales verdes oscuras (b20: en la esquina del ala con la barra y en las puntas)
  for (const [x, z] of [[B[0] - 0.12, A[3] + 0.12], [B[1] + 0.12, B[3] + 0.12], [B[0] - 0.12, B[3] + 0.12], [A[0] - 0.12, A[3] + 0.12], [A[0] - 0.12, A[2] - 0.12], [B[1] + 0.12, B[2] - 0.12], [B[0] - 0.12, B[2] - 0.12]])
    tubo(V(x, 0.1, z), V(x, H - 0.1, z), 0.05, M.puertaV);
  // terraza del saliente este (+0,30, plano) con un escalón
  box('stone', S[1], S[1] + 1.85, 0, 0.3, -3.6, 2.5);
  box('stone', S[1] + 1.85, S[1] + 2.2, 0, 0.15, -1.2, 0.2);

  const edificio = K.armar(scene);

  // ---- entorno: pasto, solado frente a la entrada (plano: +0,15), árboles grandes, matas y la mesa de picnic (b20) ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.concrete, 6.8, 11.0, -8.8, A[3] + 5.5 + 1.0, 0.02, 'losa');
  K.camino(scene, -5.3, B[3] + 1.6, 30, B[3] + 1.6, 1.4, K.TX.concrete, 'losa');   // vereda que corre frente a la barra (b20)
  K.arbol(scene, -24, 13, 17, 11);                    // el árbol enorme de la izquierda, que tapa la punta del ala
  K.arbol(scene, -3.0, 22, 19, 4);                  // el árbol alto y ralo delante de la barra
  K.arbol(scene, 13, 20, 14, 7);
  K.arbol(scene, -28, -16, 16, 9); K.arbol(scene, 16, -26, 15, 8);
  K.cedro(scene, 19, -21, 22, 4); K.cedro(scene, 25, -16, 20, 4);   // coníferas altas atrás a la derecha (b20)
  K.arbusto(scene, -2.4, 17.6, 1.9); K.arbusto(scene, -0.6, 18.2, 1.5); K.arbusto(scene, -3.8, 18.6, 1.3);    // la mata grande frente a la esquina
  for (const x of [-15.8, -14.6, -13.4, -12.2, -10.6, -7.0, -6.2]) K.arbusto(scene, x, A[3] + 0.9, 0.35);   // agaves al pie del ala
  { const m = M.wood;   // tronco viejo tirado en el pasto y mesa de picnic de madera (b20)
    add(new THREE.CylinderGeometry(0.35, 0.4, 2.2, 8), m, -19.5, 0.3, 8.5).rotation.z = Math.PI / 2;
    const xm = 3.5, zm = 27;
    add(new THREE.BoxGeometry(1.0, 0.06, 2.0), m, xm, 0.78, zm);
    for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.3, 0.05, 2.0), m, xm + s * 0.75, 0.45, zm); add(new THREE.BoxGeometry(1.8, 0.08, 0.08), m, xm, 0.4, zm + s * 0.7); }
  }

  return {
    titulo: 'Labs', edificio,
    sub: 'Science Laboratories. Armado por código desde el contorno del mapa, el plano de ciencias y la foto del frente. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-7.5, 1.7, 40], t: [-7.5, 3.2, 0], fov: 46, foto: 'labs-b20' },
      entrada: { nombre: 'La entrada', p: [-8.8, 1.6, 15], t: [-8.8, 2.6, 4], fov: 55 },
      atras: { nombre: 'Atrás', p: [-6, 1.7, -40], t: [-6, 3, 0], fov: 50 },
      este: { nombre: 'Costado este', p: [32, 1.7, 0], t: [0, 3, 0], fov: 55 },
      oeste: { nombre: 'Costado oeste', p: [-46, 1.7, -2], t: [-10, 3, -1], fov: 45 },
      dron: { nombre: 'Dron', p: [20, 26, 38], t: [-6, 1, -2], fov: 45 },
      techo: { nombre: 'Techo', p: [-4, 55, 1], t: [-4, 0, 0], fov: 50 },
    },
  };
}
