// Humanities Block: bloque angosto de dos plantas pegado al oeste del Centenary Hall (teatro), entre el teatro y el
// Learning Support Centre / Languages. Revoque crema, zócalo de ladrillo, techo de tejas a dos aguas con la cumbrera a lo
// largo y el hastial mirando a la plaza (NO es techo plano: lo muestran teatro-b23 y teatro-b25).
// Fuentes (ficha en scratchpad/fichas/humanities.md):
//  - Implantación ("SGC General Implantation AUTOCAD 2025.pdf") y cad-sobre-mapa.png: HUMANITIES BLOCK al costado del hall,
//    ~8,7 m de ancho, frente retirado ~5 m del frente de la sala, GIRLS' BATHROOMS al fondo; entre el bloque y el hall, una
//    franja de ~3 m (paso cubierto / escalera exterior del teatro). Al otro lado, LANGUAGES DEPART.
//  - dwg/centenary (vista frontal y planta): el vecino al oeste de la torre mide 8,8 m de frente, dos plantas, techo de tejas;
//    su pared este va de y 121,5 a 143 del plano (21,5 m). Solo se usó contorno, medidas y alturas.
//  - Fotos: teatro-b23 (= #74/#653, la mejor: hastial al frente, ventanas angostas junto a la esquina este, zócalo de ladrillo),
//    teatro-b25 (= #76/#654, borde izquierdo: hastial con cantonera oscura), #52 (2021: ventanal abajo, puerta-balcón arriba con
//    baranda metálica y losa de borde rojizo, dos equipos de aire arriba y uno abajo), #14 (el bloque asoma detrás del LSC).
//  - Del plano no se toma nada de interiores.
// Contorno (campus.geojson, sid humanities): se usa la envolvente de los dos polígonos angostos que corren junto al teatro
// (19,1 × 11,1 m): bloque de 8,1 m + franja de 3 m del lado del teatro (paso, sin techo propio). El polígono grande del
// mismo sid (~38 × 27 m, con tres casas de tejas adentro) es el Languages / LSC: no se modela acá (ver ficha).
// Ejes locales: +z = frente (hastial hacia la plaza, rumbo ~NO en el mapa); -z = fondo (baños, hacia el bloque Lockers/Drama);
// +x = lado este (hacia la torre del teatro, rumbo ~SO en el mapa); -x = lado oeste (hacia el LSC / Languages, rumbo ~NE).
// En el mapa: +z = (este -0,581, norte 0,814), +x = (este -0,814, norte -0,581); centro de la envolvente en
// u = -8,35 / v = 3,45 del marco calculado sobre el vértice [-58.2407454, -34.7240851].
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo } = K;
  K.tono('stucco', { revoque: '#EDE4D2', blender: {} });
  K.M.stucco.userData = { c1: '#E4D8C2', c2: '#F2EBDD' };
  K.tono('roof', { tejas: ['#8E5640', '#9C6249', '#7F4B37', '#A86F55', '#764533', '#93604A', '#86553F'], fondo: '#3a2318', blender: { c1: '#8A543E', c2: '#A2694F', v0: '#6E4231', v1: '#B07658' } });
  K.tono('brick', { ladrillo: ['#8C503B', '#9A5C45', '#7E4634', '#A5644B', '#71402F'], mortero: '#B3A48E', blender: { c1: '#8A4F3A', c2: '#9F604A', v0: '#713F2F', v1: '#AD6C52', mortero: '#B0A28C' } });

  const X0 = -5.55, X1 = 2.55, Z0 = -9.55, Z1 = 9.55;   // bloque: 8,1 × 19,1 m
  const XP = 5.6;                                      // borde de la franja del lado del teatro
  const EAVE = 6.2, RISE = 1.7, F = 3.2, PL = 0.45;    // alero, subida del techo, piso alto, zócalo de ladrillo
  const OV = 0.5, OVG = 0.45;                          // voladizo lateral y del hastial
  const ZB = Z0 + 3.6;                                 // desde acá hacia atrás, los baños (ventanas chicas y altas)
  const VENT = { frame: 'frame', grid: [2, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'stucco', glass: 'glassOff' };
  const ALTA = { ...VENT, grid: [1, 1], blinds: false };

  // ---- frente (hastial a la plaza): ventanal abajo, puerta-balcón arriba (#52), ventanas angostas junto a la esquina este (b23) ----
  const fr = wall(X0, Z1, X1, Z1, 0, 1), uF = x => x - X0;
  const XB = -1.35;                                    // eje del ventanal y del balcón
  win(fr, uF(XB), 0.9, 2.0, 1.9, { ...VENT, grid: [3, 2] });
  win(fr, uF(1.8), 0.9, 0.6, 1.7, { ...VENT, grid: [1, 2] });
  win(fr, uF(-4.15), 1.0, 1.2, 1.6, VENT);                                       // supuesta (la tapa el LSC en las fotos)
  puerta(fr, uF(XB), 1.4, 2.35, F + 0.12, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: true });
  win(fr, uF(1.8), F + 0.9, 0.6, 1.4, { ...VENT, grid: [1, 2] });
  win(fr, uF(-4.15), F + 0.9, 1.2, 1.4, VENT);                                   // supuesta
  lbox('wood', fr, uF(-3.1), uF(-2.35), 1.15, 1.85, 0, 0.04);                   // cartelera junto al ventanal (#52)

  // ---- lado este (hacia la torre del teatro): sin fotos de cerca; puerta adelante y ventanas parejas (supuesto) ----
  const es = wall(X1, Z1, X1, Z0, 1, 0), uE = z => Z1 - z;
  puerta(es, uE(6.6), 1.0, 2.2, 0, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: true });
  for (const z of [3.4, 0.0, -3.4]) { win(es, uE(z), 0.95, 1.4, 1.6, VENT); win(es, uE(z), F + 0.9, 1.4, 1.4, VENT); }
  win(es, uE(6.6), F + 0.9, 1.4, 1.4, VENT);
  for (const z of [-7.0, -8.6]) win(es, uE(z), 1.9, 0.8, 0.55, ALTA);
  win(es, uE(-7.8), F + 1.6, 0.9, 0.7, ALTA);

  // ---- lado oeste (hacia el LSC / Languages): sin fotos de cerca (supuesto) ----
  const oe = wall(X0, Z0, X0, Z1, -1, 0), uO = z => z - Z0;
  for (const z of [5.2, 1.8, -1.6, -5.0]) { win(oe, uO(z), 0.95, 1.4, 1.6, VENT); win(oe, uO(z), F + 0.9, 1.4, 1.4, VENT); }
  for (const z of [-7.2, -8.6]) win(oe, uO(z), 1.9, 0.8, 0.55, ALTA);
  win(oe, uO(-7.9), F + 1.6, 0.9, 0.7, ALTA);

  // ---- fondo (baños de chicas, implantación): ventanitas altas ----
  const fo = wall(X1, Z0, X0, Z0, 0, -1), uB = x => X1 - x;
  for (const x of [1.0, -1.5, -4.0]) win(fo, uB(x), 1.9, 0.8, 0.55, ALTA);
  win(fo, uB(-1.5), F + 1.0, 1.2, 1.2, VENT);

  cuerpo('stucco', X0, X1, 0, EAVE, Z0, Z1);

  // zócalo de ladrillo (b23): corrido en las cuatro caras, cortado en la puerta del lado este
  { const e = 0.05;
    lbox('brick', fr, -e, fr.L + e, 0, PL, 0, e); lbox('brick', fo, -e, fo.L + e, 0, PL, 0, e); lbox('brick', oe, -e, oe.L + e, 0, PL, 0, e);
    lbox('brick', es, -e, uE(6.6) - 0.5, 0, PL, 0, e); lbox('brick', es, uE(6.6) + 0.5, es.L + e, 0, PL, 0, e);
    box('stone', X1 + 0.05, X1 + 0.75, 0, 0.16, 6.6 - 0.8, 6.6 + 0.8); }                // escalón de la puerta este

  // techo de tejas a dos aguas, cumbrera a lo largo (z); hastiales al frente y al fondo
  K.gable(X0, X1, Z0, Z1, EAVE, RISE, { eje: 'z', wall: 'stucco', ov: OV, ovGable: OVG });
  // cantoneras oscuras en los dos hastiales (b25) y cielorraso blanco del voladizo
  { const half = (X1 - X0) / 2, xc = (X0 + X1) / 2, len = Math.hypot(half + OV, RISE * (half + OV) / half), ang = Math.atan2(RISE, half);
    const yc = EAVE + RISE - RISE * (half + OV) / half / 2;
    for (const z of [Z1 + OVG + 0.02, Z0 - OVG - 0.02]) for (const s of [-1, 1]) {
      const b = add(new THREE.BoxGeometry(len, 0.26, 0.06), M.frame, xc + s * (half + OV) / 2, yc - 0.1, z); b.rotation.z = -s * ang; }
    box('white', X0 - OV, X0, EAVE - 0.1, EAVE - 0.05, Z0 - OVG, Z1 + OVG, { notop: true });
    box('white', X1, X1 + OV, EAVE - 0.1, EAVE - 0.05, Z0 - OVG, Z1 + OVG, { notop: true });
  }

  // balcón de la puerta alta (#52): losa con borde rojizo y baranda metálica de barras horizontales
  { const a = XB - 1.05, b = XB + 1.05, z0 = Z1, z1 = Z1 + 0.85, y = F + 0.12;
    box('stucco', a, b, y - 0.16, y, z0, z1);
    box('brick', a - 0.02, b + 0.02, y - 0.17, y + 0.01, z1 - 0.06, z1 + 0.02);
    for (const [px, pz] of [[a + 0.04, z1 - 0.04], [b - 0.04, z1 - 0.04], [a + 0.04, z0 + 0.05], [b - 0.04, z0 + 0.05]]) tubo(V(px, y, pz), V(px, y + 1.0, pz), 0.025, M.lead);
    for (const h of [0.25, 0.5, 0.75, 1.0]) {
      tubo(V(a + 0.04, y + h, z1 - 0.04), V(b - 0.04, y + h, z1 - 0.04), h === 1.0 ? 0.03 : 0.015, M.lead);
      for (const x of [a + 0.04, b - 0.04]) tubo(V(x, y + h, z0 + 0.05), V(x, y + h, z1 - 0.04), h === 1.0 ? 0.03 : 0.015, M.lead); }
  }
  // equipos de aire acondicionado (#52): dos arriba del balcón, uno abajo junto al ventanal
  for (const [x, y] of [[XB - 0.75, 5.55], [XB + 0.55, 5.55], [-2.9, 2.45]]) {
    box('white', x - 0.4, x + 0.4, y - 0.28, y + 0.28, Z1, Z1 + 0.28);
    box('dark', x - 0.05, x + 0.3, y - 0.2, y + 0.2, Z1 + 0.28, Z1 + 0.29, { notop: true }); }
  // bajadas de agua en las esquinas del frente (b23) y del fondo
  for (const [x, z] of [[X1 + 0.08, Z1 - 0.15], [X0 - 0.08, Z1 - 0.15], [X1 + 0.08, Z0 + 0.15], [X0 - 0.08, Z0 + 0.15]]) tubo(V(x, 0.1, z), V(x, EAVE - 0.1, z), 0.05, M.dark);

  const edificio = K.armar(scene);

  // ---- contexto (no forma parte del edificio): torre y sala del teatro al este, LSC al oeste. Volúmenes simples ----
  { const TX0 = XP, TX1 = XP + 7.6, TZ0 = -10.15, TZ1 = Z1 - 0.1;              // torre del escenario (ficha del teatro)
    box('brick', TX0, TX1, 0, 15.5, TZ0, TZ1);
    const SX0 = TX1, SX1 = TX1 + 20.7, SZ1 = TZ1 + 3.8;                         // sala: basamento de ladrillo y revoque arriba
    box('brick', SX0, SX1, 0, 5.5, SZ1 - 27.5, SZ1); box('stucco', SX0, SX1, 5.5, 11.4, SZ1 - 27.5, SZ1);
    for (const x of [SX0 + 3.4, SX0 + 9.8]) box('glassOff', x - 2.7, x + 2.7, 0, 2.9, SZ1, SZ1 + 0.02);
    // Learning Support Centre (casa crema con tejas, #14 / #52 / #53): bloque principal, la torrecita del frente y el anexo bajo
    box('stucco', -17.5, -7.6, 0, 6.0, 1.5, 11.8); K.hip(-17.5, -7.6, 1.5, 11.8, 6.0, 2.4, 0.5);
    box('stucco', -9.4, -6.0, 0, 6.3, 11.8, 14.2); K.gable(-9.4, -6.0, 11.8, 14.2, 6.3, 1.4, { eje: 'z', ov: 0.35, ovGable: 0.35, sinFondo: true });
    K.flatTop(-6.0, -2.7, 10.0, 13.0, 3.3, { parapeto: 0.25, coping: 'stucco' });
    box('stucco', -6.0, -2.7, 0, 3.3, 10.0, 13.0, { notop: true });
    const g = K.armar(scene); g.name = 'contexto'; g.userData.sinRender = true;   // en Blender queda como un bloque liso: el teatro tiene su propio render
  }

  // ---- entorno: plaza de baldosas al frente, franja de losa del lado del teatro, cedro grande delante de la torre ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 80, 26, 6, 22.6, 0.012, 'adoquin');
  K.plano(scene, K.TX.concrete, XP - X1, Z1 - Z0 + 1, (X1 + XP) / 2, 0, 0.016, 'losa');
  K.plano(scene, K.TX.concrete, 2.6, 26, X0 - 1.5, -1, 0.014, 'losa');
  K.cedro(scene, 10.9, 17.2, 20, 7);                 // el mismo cedro de la receta del teatro (b25, #14)
  K.arbol(scene, 4.2, 12.4, 5.5, 2.6);               // arbolito delante de la esquina este (b23)
  for (const [x, z, r] of [[-1.0, 10.1, .45], [-3.6, 10.1, .4], [X0 - 0.9, -4, .6]]) K.arbusto(scene, x, z, r);

  return {
    titulo: 'Humanities Block', edificio,
    sub: 'Armado por código desde la implantación, el plano del Centenary Hall (solo contorno y alturas), el contorno del mapa y las fotos (teatro-b23, teatro-b25, #52, #14). Teatro y LSC son solo contexto. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (plaza)', p: [-1.5, 1.6, 30], t: [-1.5, 4.2, 9], fov: 50 },
      esquina: { nombre: 'Desde el teatro (b23)', p: [48.4, 1.7, 53.2], t: [20.4, 7, 13.25], fov: 48, foto: 'teatro-b23' },
      plaza: { nombre: 'Desde el LSC (foto #52)', p: [-15, 1.6, 24], t: [2, 4.2, 9], fov: 55 },
      oeste: { nombre: 'Lado oeste', p: [-24, 2.5, -4], t: [-3, 4, -2], fov: 55 },
      este: { nombre: 'Lado este (pasaje)', p: [4.4, 1.7, 22], t: [2.2, 3.8, -6], fov: 55 },
      atras: { nombre: 'Atrás (baños)', p: [-10, 8, -34], t: [-1, 4, -6], fov: 45 },
      dron: { nombre: 'Dron', p: [-24, 26, 30], t: [0, 3, -1], fov: 45 },
      techo: { nombre: 'Techo', p: [0, 42, 1], t: [0, 0, 0], fov: 50 },
    },
  };
}
