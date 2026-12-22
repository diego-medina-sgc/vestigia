// Boarding House (residencia del colegio): dos plantas de revoque salpicado claro con bandas y esquinas de ladrillo,
// techo de tejas a cuatro aguas, alas en las puntas y torre del reloj. Sale del prototipo prueba-3d/boarding.html,
// rehecho con todas las fotos y el plano. Ficha completa en scratchpad/fichas/boarding.md.
// Fuentes:
//  - Plano fuentes/planos/boarding.pdf (solo contorno y medidas, NADA de interiores): frente del cuerpo central 28,60 m,
//    alas de 12,50 m que sobresalen 2,54 m, alas traseras de ~8,7 m que llegan a ~28 m del frente, cuerpo trasero
//    central de 7,5 m, anexo bajo a la izquierda y la caja vidriada de 6,19 × 2,38 m delante del ala derecha.
//  - Implantación general (BOARDING, HEAD'S HOUSE en la punta norte) y contorno campus.geojson (sid 'boarding', 2 polígonos,
//    ~55 × 30 m, h 9,14, techo hip). El contorno es un trazo grueso y asimétrico; manda el plano (el frente es simétrico
//    en todas las fotos: 4 ventanas arriba a cada lado del frontón).
//  - Fotos (2018-2026): frente Guia Boarding 2026 / boarding-b2 / NIC_0360-0371 / _DSC8930; aéreas boarding-1 (Guía 3),
//    0.SGC_BOARDING_RESIDENCE, AAQ_308, IMG_7927, boarding-2; costado derecho 20210430_075419/075609; esquina izquierda
//    1e8dea30; atrás (patio) b23/b24 de Selección con alumnos; de noche 17JPG, 20181209, _DSC8998/9012.
// Medidas de altura tomadas sobre la foto Guia Boarding 2026 (32,5 px/m en el plano del frente): alero 7,9 m,
// banda de ladrillo entre pisos 4,2 m, ventanas de arriba 0,95 × 1,85 desde 5,6 m, de abajo 1,0 × 2,5 desde 1,0 m.
//
// EJES LOCALES (x, z en metros; y arriba). Origen: eje del pórtico sobre la línea del frente del cuerpo central.
//   +z = FRENTE (noreste: jardín, camino de adoquines, calle y la cancha de rugby).
//   -z = ATRÁS (suroeste: patio de pasto entre las alas traseras).
//   +x = costado DERECHO visto de frente (noroeste: ala con las dos chimeneas negras; ahí está la casa del Head, que no se detalla).
//   -x = costado IZQUIERDO (sureste: anexo bajo de techo plano y galería hacia el Comedor).
// En el mapa: +z apunta a ~57,5° (desde el norte, horario) y +x a ~327,5°. El pórtico cae en ~(-58.24363, -34.72525).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo, face, spaced, D } = K;

  // ---- colores de las fotos ----
  K.tono('stucco', { revoque: '#CAC4B4', blender: { c1: '#C3BDAD', c2: '#D3CDBF' } });            // revoque salpicado gris crema (pintado 2019+)
  K.tono('roof', { tejas: ['#B3582F', '#A44E2E', '#C0663A', '#9A4A2D', '#B86A42', '#8E4430', '#C27045', '#A65A3A'], fondo: '#4A2A1D',
    blender: { c1: '#A9532F', c2: '#BF6A40', v0: '#7E3D26', v1: '#C77A4E', liquen: '#6F6A55' } });       // tejas planas naranja rojizas, manchadas
  K.tono('brick', { ladrillo: ['#9A4F3A', '#8A4433', '#A65A42', '#7E3F30', '#B0644A', '#93503C'], mortero: '#B9AC98',
    blender: { c1: '#8E4634', c2: '#A35840', v0: '#73382A', v1: '#B0644A', mortero: '#B3A692' } });
  K.M.chimenea = new THREE.MeshStandardMaterial({ color: 0x2B2A28, roughness: .9, name: 'chimenea', side: THREE.DoubleSide });   // chimeneas negras del ala derecha
  K.M.toldo = new THREE.MeshStandardMaterial({ color: 0x3A3D40, roughness: .5, metalness: .5, name: 'toldo', side: THREE.DoubleSide });   // techo de chapa oscura de la caja vidriada
  K.M.farol = new THREE.MeshStandardMaterial({ color: 0xFFF3D6, emissive: 0xFFD28A, emissiveIntensity: 0, roughness: .4, name: 'farol', side: THREE.DoubleSide });
  K.M.linea = new THREE.MeshStandardMaterial({ color: 0xE8C32A, roughness: .6, name: 'linea', side: THREE.DoubleSide });

  // ---- planta (del plano) ----
  const EAVE = 7.9, BANDA = 4.2;
  const MID = [-14.3, 14.3, -13.6, 0];           // cuerpo central (x0 x1 z0 z1)
  const WL = [-26.8, -14.3, -13.6, 2.54];        // ala izquierda (sobresale 2,54 m)
  const WR = [14.3, 26.6, -13.6, 2.54];          // ala derecha (chimeneas, casa del Head)
  const RL = [-25.0, -16.3, -28.1, -13.6];       // ala trasera izquierda, techo a dos aguas
  const RR = [15.8, 24.4, -27.7, -13.6];         // ala trasera derecha, techo a dos aguas
  const CR = [-3.8, 3.8, -22.5, -13.6];          // cuerpo trasero central, techo plano (detrás de la torre)
  const AN = [-31.6, -25.0, -24.3, -5.4];        // anexo de techo plano gris a la izquierda (aéreas)
  const CAJA = [17.35, 23.55, 2.54, 4.92];       // caja vidriada con techo de chapa delante del ala derecha
  const UPS = 5.6, UPH = 1.85, UPW = 0.95, GS = 1.0, GH = 2.5, GW = 1.0;

  // ventana del frente: marco oscuro, travesaño alto, alféizar y dintel finos de ladrillo
  const ventana = (w, u, sill, ww, hh) => {
    win(w, u, sill, ww, hh, { sash: false, reveal: 'stucco', sillKey: 'brick', depth: 0.2 });
    lbox('frame', w, u - ww / 2, u + ww / 2, sill + hh * 0.74 - 0.03, sill + hh * 0.74 + 0.03, -0.18, -0.12);
    lbox('brick', w, u - ww / 2 - 0.12, u + ww / 2 + 0.12, sill + hh + 0.02, sill + hh + 0.2, 0, 0.03);
  };
  // ventana de atrás y de los costados viejos: marco blanco cuadriculado, dintel de ladrillo (b23/b24)
  const ventanaAtras = (w, u, sill, ww, hh) => {
    win(w, u, sill, ww, hh, { frame: 'white', grid: [2, 3], sash: false, reveal: 'stucco', sillKey: 'brick', depth: 0.18, glass: 'glassOff' });
    lbox('brick', w, u - ww / 2 - 0.1, u + ww / 2 + 0.1, sill + hh + 0.02, sill + hh + 0.22, 0, 0.03);
  };
  const dosPisos = (w, us, f = ventana) => { for (const u of us) { f(w, u, GS, GW, GH); f(w, u, UPS, UPW, UPH); } };
  const dosPisosAtras = (w, us) => { for (const u of us) { ventanaAtras(w, u, 1.1, 1.0, 1.6); ventanaAtras(w, u, UPS - 0.2, 1.0, 1.6); } };

  // ================= 1) aberturas (antes de las paredes) =================
  // frente del cuerpo central: 4 ventanas arriba y 6 abajo (de a tres) a cada lado del pórtico
  const wf = wall(MID[0], 0, MID[1], 0, 0, 1), uf = x => x - MID[0];
  for (const s of [-1, 1]) {
    for (const x of [3.35, 6.28, 9.17, 12.05]) ventana(wf, uf(s * x), UPS, UPW, UPH);
    for (const x of [3.45, 4.95, 6.45, 9.35, 10.9, 12.45]) ventana(wf, uf(s * x), GS, GW, GH);
  }
  puerta(wf, uf(0), 1.45, 3.35, 0.25, { key: 'wood', reveal: 'stone', depth: 0.25 });                // puerta doble de madera vidriada
  for (const s of [-1, 1]) win(wf, uf(s * 1.05), 0.9, 0.38, 2.4, { sash: false, grid: [1, 4], reveal: 'stone', sill: false, depth: 0.2 });   // ventanitas a los lados de la puerta
  win(wf, uf(0), 4.62, 1.7, 2.9, { frame: 'wood', glass: 'glass', grid: [3, 5], sash: false, reveal: 'stone', sill: false, blinds: false });   // ventanal sobre el balcón

  // frente de las alas: izquierda 4 + 4; derecha 3 arriba (la del medio bajo la buhardilla) y la caja vidriada abajo
  const wfl = wall(WL[0], WL[3], WL[1], WL[3], 0, 1);
  dosPisos(wfl, [1.65, 4.75, 7.75, 10.85]);
  const wfr = wall(WR[0], WR[3], WR[1], WR[3], 0, 1);
  for (const u of [2.0, 6.15, 10.3]) ventana(wfr, u, UPS, UPW, UPH);
  ventana(wfr, 1.6, GS, GW, GH); ventana(wfr, 10.7, GS, GW, GH);
  puerta(wfr, 6.15, 1.2, 2.4, 0.15, { key: 'frame', reveal: 'stucco', vidrio: false });             // puerta detrás de la caja vidriada

  // costados de las alas
  const wsl = wall(WL[0], WL[2], WL[0], WL[3], -1, 0);                 // izquierdo: dos ventanas cerca del frente (1e8dea30); el resto lo tapa el anexo
  dosPisos(wsl, [11.9, 14.9]);
  const wsr = wall(WR[1], WR[3], WR[1], WR[2], 1, 0);                  // derecho (20210430_075419): ventanas de a dos pisos
  dosPisos(wsr, spaced(0.9, 15.2, 3.2));
  // atrás del cuerpo central (patio), a los lados del cuerpo trasero
  const wbm = wall(MID[1], MID[2], MID[0], MID[2], 0, -1), ubm = x => MID[1] - x;
  for (const s of [-1, 1]) for (const x of [6.2, 9.4, 12.4]) { ventanaAtras(wbm, ubm(s * x), 1.1, 1.0, 1.6); ventanaAtras(wbm, ubm(s * x), UPS - 0.2, 1.0, 1.6); }
  // alas traseras: costados hacia el patio y hacia afuera, y testeros
  const wRLe = wall(RL[1], RL[3], RL[1], RL[2], 1, 0);                 // ala trasera izq., cara al patio
  dosPisosAtras(wRLe, spaced(0.8, RL[3] - RL[2] - 0.8, 3.1));
  const wRLb = wall(RL[1], RL[2], RL[0], RL[2], 0, -1);                // testero de atrás
  dosPisosAtras(wRLb, [2.3, 6.4]);
  const wRRw = wall(RR[0], RR[2], RR[0], RR[3], -1, 0);                // ala trasera der., cara al patio
  dosPisosAtras(wRRw, spaced(0.8, RR[3] - RR[2] - 0.8, 3.1));
  const wRRe = wall(RR[1], RR[3], RR[1], RR[2], 1, 0);                 // ala trasera der., cara de afuera
  dosPisosAtras(wRRe, spaced(0.8, RR[3] - RR[2] - 0.8, 3.1));
  const wRRb = wall(RR[1], RR[2], RR[0], RR[2], 0, -1);
  dosPisosAtras(wRRb, [2.3, 6.3]);
    // cuerpo trasero central
  const wCe = wall(CR[1], CR[3], CR[1], CR[2], 1, 0), wCw = wall(CR[0], CR[2], CR[0], CR[3], -1, 0), wCb = wall(CR[1], CR[2], CR[0], CR[2], 0, -1);
  dosPisosAtras(wCe, [2.2, 5.4, 8.1]); dosPisosAtras(wCw, [0.8, 3.5, 6.7]); dosPisosAtras(wCb, [2.0, 5.6]);
  // anexo: pocas ventanas modernas angostas
  const wAw = wall(AN[0], AN[2], AN[0], AN[3], -1, 0);
  for (const u of spaced(1.5, 17.5, 3.6)) { win(wAw, u, 1.2, 0.8, 1.5, { sash: false, reveal: 'white', sill: false, depth: 0.12, glass: 'glassOff' }); win(wAw, u, 4.6, 0.8, 1.5, { sash: false, reveal: 'white', sill: false, depth: 0.12, glass: 'glassOff' }); }

  // ================= 2) paredes =================
  cuerpo('stucco', MID[0], MID[1], 0, EAVE, MID[2], MID[3], { sinOeste: true, sinEste: true });
  cuerpo('stucco', WL[0], WL[1], 0, EAVE, WL[2], WL[3]);
  cuerpo('stucco', WR[0], WR[1], 0, EAVE, WR[2], WR[3]);
  cuerpo('stucco', RL[0], RL[1], 0, EAVE, RL[2], RL[3], { sinFrente: true });
  cuerpo('stucco', RR[0], RR[1], 0, EAVE, RR[2], RR[3], { sinFrente: true });
  cuerpo('stucco', CR[0], CR[1], 0, EAVE - 0.3, CR[2], CR[3], { sinFrente: true });
  cuerpo('stucco', AN[0], AN[1], 0, 6.8, AN[2], AN[3], { sinEste: true });
  // zócalo de ladrillo y banda fina de ladrillo entre pisos (todas las fotos)
  for (const b of [MID, WL, WR, RL, RR, CR]) {
    K.band('brick', b[0], b[1], b[2], b[3], 0, 0.6, 0.04);
    K.band('brick', b[0], b[1], b[2], b[3], BANDA, BANDA + 0.2, 0.03);
  }
  // esquinas de ladrillo de alto completo en las alas (frente y atrás)
  for (const [x, z, sx, sz] of [[WL[0], WL[3], 1, -1], [WL[1], WL[3], -1, -1], [WR[0], WR[3], 1, -1], [WR[1], WR[3], -1, -1], [WR[1], WR[2], -1, 1],
    [RL[0], RL[2], 1, 1], [RL[1], RL[2], -1, 1], [RR[0], RR[2], 1, 1], [RR[1], RR[2], -1, 1]]) {
    let xa = Math.min(x, x + sx * 0.6), xb = Math.max(x, x + sx * 0.6), za = Math.min(z, z + sz * 0.6), zb = Math.max(z, z + sz * 0.6);
    if (sx > 0) xa -= 0.04; else xb += 0.04;
    if (sz > 0) za -= 0.04; else zb += 0.04;
    box('brick', xa, xb, 0, EAVE - 0.05, za, zb);
  }

  // ================= 3) techos =================
  // cuerpo central: faldón del frente y de atrás hasta la cumbrera; se mete en los techos de las alas (limahoyas)
  { const zf = 0.5, zr = -4.8, zb = -10.1, YR = EAVE + 4.2, X0 = -19.4, X1 = 19.4;
    face('roof', [V(X0, EAVE, zf), V(X1, EAVE, zf), V(X1, YR, zr), V(X0, YR, zr)]);
    face('roof', [V(X1, EAVE, zb), V(X0, EAVE, zb), V(X0, YR, zr), V(X1, YR, zr)]);
    K.cumbrera(V(X0, YR, zr), V(X1, YR, zr));
    tubo(V(MID[0], EAVE - 0.08, zf), V(MID[1], EAVE - 0.08, zf), 0.09, M.dark);
    face('white', [V(MID[0], EAVE - 0.05, 0), V(MID[1], EAVE - 0.05, 0), V(MID[1], EAVE - 0.05, zf), V(MID[0], EAVE - 0.05, zf)]);
    K.flatTop(MID[0], MID[1], MID[2], zb, EAVE - 0.3, { parapeto: 0, coping: 'white' });           // franja plana blanca detrás de la cumbrera (aéreas)
  }
  K.hip(WL[0], WL[1], WL[2], WL[3], EAVE, 5.0, 0.5);
  K.hip(WR[0], WR[1], WR[2], WR[3], EAVE, 5.0, 0.5);
  // alas traseras: dos aguas con testero atrás; el faldón entra en el techo del ala de adelante
  K.gable(RL[0], RL[1], RL[2], -9.2, EAVE, 3.7, { eje: 'z', sinFrente: true, ov: 0.45, ovGable: 0.3, wall: 'stucco' });
  K.gable(RR[0], RR[1], RR[2], -9.2, EAVE, 3.7, { eje: 'z', sinFrente: true, ov: 0.45, ovGable: 0.3, wall: 'stucco' });
  K.flatTop(CR[0], CR[1], CR[2], CR[3], EAVE - 0.3, { parapeto: 0.25, wall: 'stucco', coping: 'white' });
  K.flatTop(AN[0], AN[1], AN[2], AN[3], 6.8, { parapeto: 0.3, wall: 'stucco', coping: 'lead' });
  // buhardillas de techo plano en el faldón del frente de cada ala (blancas con tapa de plomo)
  for (const b of [WL, WR]) {
    const xc = (b[0] + b[1]) / 2, zf = 1.55, w = 0.85, y0 = EAVE + 0.95, y1 = EAVE + 2.15;
    box('white', xc - w, xc + w, y0, y1, -0.8, zf);
    box('lead', xc - w - 0.12, xc + w + 0.12, y1, y1 + 0.12, -0.9, zf + 0.15);
    box('frame', xc - 0.62, xc + 0.62, y0 + 0.18, y1 - 0.15, zf, zf + 0.03);
    box('glassOff', xc - 0.55, xc + 0.55, y0 + 0.25, y1 - 0.22, zf + 0.03, zf + 0.04);
    box('white', xc - 0.03, xc + 0.03, y0 + 0.25, y1 - 0.22, zf + 0.04, zf + 0.06);
  }
  box('lead', -21.6, -19.5, EAVE + 1.8, EAVE + 3.0, -11.2, -9.6);                                  // tapa plana de plomo arriba del ala izquierda (aérea)
  // dos chimeneas negras altas atrás del ala derecha, a los lados de la cumbrera (aéreas, 214)
  for (const x of [18.4, 22.5]) {
    box('chimenea', x - 0.45, x + 0.45, EAVE + 0.8, EAVE + 6.3, -12.4, -11.5);
    box('chimenea', x - 0.52, x + 0.52, EAVE + 6.3, EAVE + 6.45, -12.47, -11.43);
  }

  // ================= 4) centro: frontón, pórtico con balcón y torre del reloj =================
  // frontón de piedra (±2,5 m, 2,4 m de alto) con techito hacia atrás, placa y ménsulas
  { const a = 2.5, yb = EAVE, yt = EAVE + 2.4, z = 0.12;
    face('stucco', [V(-a, yb, z), V(a, yb, z), V(0, yt, z)]);
    box('stone', -a - 0.2, a + 0.2, yb - 0.22, yb + 0.1, -0.1, 0.32);                                    // cornisa de la base
    for (const s of [-1, 1]) { const len = Math.hypot(a + 0.25, 2.5); const r = add(new THREE.BoxGeometry(len, 0.24, 0.42), M.stone, s * (a + 0.25) / 2, yb + 1.25, 0.15); r.rotation.z = -s * Math.atan2(2.45, a + 0.25); }
    face('roof', [V(-a - 0.25, yb + 0.1, 0.35), V(0, yt + 0.12, 0.35), V(0, yt + 0.12, -3.2), V(-a - 0.25, yb + 0.1, -3.2)]);
    face('roof', [V(a + 0.25, yb + 0.1, 0.35), V(0, yt + 0.12, 0.35), V(0, yt + 0.12, -3.2), V(a + 0.25, yb + 0.1, -3.2)]);
    box('stone', -0.75, 0.75, yb + 0.35, yb + 1.15, z, z + 0.08); box('stone', -0.6, 0.6, yb + 0.45, yb + 1.05, z + 0.08, z + 0.12);   // placa
    for (const s of [-1, 1]) {                                                                               // pilastras de piedra y ménsulas
      lbox('stone', wf, uf(s * 2.45) - 0.14, uf(s * 2.45) + 0.14, 4.6, yb - 0.22, 0, 0.08);
      box('stone', s * 2.45 - 0.2, s * 2.45 + 0.2, yb - 0.95, yb - 0.22, 0, 0.3);
      box('stone', s * 2.45 - 0.13, s * 2.45 + 0.13, yb - 1.3, yb - 0.95, 0, 0.2);
    }
  }
  // pórtico semicircular: dos columnas sueltas, dos adosadas, entablamento curvo y balcón de hierro arriba
  { const R = 2.4, yP = 0.25, yE = 3.75;
    add(new THREE.CylinderGeometry(R + 0.25, R + 0.25, 0.12, 48, 1, false, -Math.PI / 2, Math.PI), M.stone, 0, 0.06, 0);
    add(new THREE.CylinderGeometry(R, R, 0.13, 48, 1, false, -Math.PI / 2, Math.PI), M.stone, 0, 0.185, 0);
    for (const deg of [42, 138]) { const t = THREE.MathUtils.degToRad(deg), x = (R - 0.45) * Math.cos(t), z = (R - 0.45) * Math.sin(t);
      add(new THREE.CylinderGeometry(0.2, 0.23, yE - yP - 0.3, 20), M.stone, x, yP + 0.15 + (yE - yP - 0.3) / 2, z);
      add(new THREE.BoxGeometry(0.52, 0.15, 0.52), M.stone, x, yP + 0.08, z); add(new THREE.BoxGeometry(0.5, 0.15, 0.5), M.stone, x, yE - 0.08, z); }
    for (const s of [-1, 1]) box('stone', s * 2.05 - 0.22, s * 2.05 + 0.22, yP, yE, 0, 0.3);
    add(new THREE.CylinderGeometry(R - 0.1, R - 0.1, 0.7, 48, 1, false, -Math.PI / 2, Math.PI), M.stone, 0, yE + 0.35, 0);
    add(new THREE.CylinderGeometry(R + 0.1, R + 0.1, 0.16, 48, 1, false, -Math.PI / 2, Math.PI), M.stone, 0, yE + 0.78, 0);
    face('white', [V(-R + 0.1, yE, 0), V(R - 0.1, yE, 0), V(R - 0.1, yE, 1.2), V(-R + 0.1, yE, 1.2)]);   // cielorraso
    const yB = yE + 0.86;
    for (let k = 0; k <= 26; k++) { const t = Math.PI * k / 26; add(new THREE.CylinderGeometry(0.013, 0.013, 0.95, 5), M.dark, (R - 0.05) * Math.cos(t), yB + 0.47, (R - 0.05) * Math.sin(t)); }
    for (const yy of [yB + 0.95, yB + 0.12]) { const r = add(new THREE.TorusGeometry(R - 0.05, yy > yB + 0.5 ? 0.03 : 0.015, 6, 56, Math.PI), M.dark, 0, yy, 0); r.rotation.x = Math.PI / 2; }
    for (let k = 1; k < 7; k++) { const t = Math.PI * k / 7, r = add(new THREE.TorusGeometry(0.28, 0.012, 5, 16), M.dark, (R - 0.05) * Math.cos(t), yB + 0.5, (R - 0.05) * Math.sin(t)); r.rotation.y = Math.PI / 2 - t; }   // rulos del balcón
  }
  // torre del reloj (plomo gris): base con relojes, cuerpo de persianas, cornisas, remate en campana y veleta
  { const z = -6.0, yc0 = EAVE + 3.2, yc1 = EAVE + 5.6, yl1 = EAVE + 7.6;
    box('lead', -0.95, 0.95, EAVE + 2.0, yc1, z - 0.95, z + 0.95);
    box('lead', -1.05, 1.05, yc1, yc1 + 0.2, z - 1.05, z + 1.05);
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) K.reloj(nx * 0.97, yc0 + 1.6, z + nz * 0.97, Math.atan2(nx, nz), 0.46);
    box('lead', -0.85, 0.85, yc1 + 0.2, yl1, z - 0.85, z + 0.85);
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let k = 0; k < 9; k++) {           // persianas
      const y = yc1 + 0.5 + k * 0.15;
      if (nz) box('dark', -0.5, 0.5, y, y + 0.05, z + nz * 0.86 - 0.02, z + nz * 0.86 + 0.02); else box('dark', nx * 0.86 - 0.02, nx * 0.86 + 0.02, y, y + 0.05, z - 0.5, z + 0.5);
    }
    box('lead', -1.0, 1.0, yl1, yl1 + 0.25, z - 1.0, z + 1.0);
    const b = add(new THREE.CylinderGeometry(0.95, 1.38, 0.35, 4), M.lead, 0, yl1 + 0.42, z); b.rotation.y = Math.PI / 4;
    const c = add(new THREE.ConeGeometry(0.95, 1.0, 4), M.lead, 0, yl1 + 1.1, z); c.rotation.y = Math.PI / 4;
    add(new THREE.SphereGeometry(0.13, 12, 8), M.lead, 0, yl1 + 1.7, z);
    add(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), M.dark, 0, yl1 + 2.2, z);
    add(new THREE.BoxGeometry(0.75, 0.05, 0.03), M.dark, 0, yl1 + 2.45, z);                                 // flecha de la veleta
    add(new THREE.BoxGeometry(0.28, 0.3, 0.03), M.dark, 0.12, yl1 + 2.65, z);                                // gallo
  }

  // ================= 5) caja vidriada del ala derecha, caños y galería del anexo =================
  { const [x0, x1, z0, z1] = CAJA, h = 2.75;
    box('brick', x0, x1, 0, 0.45, z0, z1);
    face('glassOff', [V(x0, 0.45, z1), V(x1, 0.45, z1), V(x1, h - 0.1, z1), V(x0, h - 0.1, z1)]);
    face('glassOff', [V(x0, 0.45, z0), V(x0, 0.45, z1), V(x0, h - 0.1, z1), V(x0, h - 0.1, z0)]);
    face('glassOff', [V(x1, 0.45, z1), V(x1, 0.45, z0), V(x1, h - 0.1, z0), V(x1, h - 0.1, z1)]);
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 5) box('frame', x - 0.04, x + 0.04, 0.45, h, z1 - 0.04, z1 + 0.04);
    for (const x of [x0, x1]) for (const zz of [z0 + 1.2]) box('frame', x - 0.04, x + 0.04, 0.45, h, zz - 0.04, zz + 0.04);
    box('frame', x0 - 0.05, x1 + 0.05, h - 0.12, h, z0, z1 + 0.05); box('frame', x0, x1, 1.35, 1.4, z1 - 0.02, z1 + 0.03);
    const t = add(new THREE.BoxGeometry(x1 - x0 + 0.5, 0.1, z1 - z0 + 0.6), K.M.toldo, (x0 + x1) / 2, h + 0.35, (z0 + z1) / 2 + 0.2); t.rotation.x = -0.28;
    for (let k = 0; k < 12; k++) { const x = x0 - 0.2 + k * (x1 - x0 + 0.4) / 11; const r = add(new THREE.BoxGeometry(0.04, 0.05, z1 - z0 + 0.6), M.dark, x, h + 0.42, (z0 + z1) / 2 + 0.2); r.rotation.x = -0.28; }
  }
  for (const x of [-8.0, 8.0, -14.0, 14.0]) tubo(V(x, 0.1, 0.1), V(x, EAVE - 0.1, 0.1), 0.055, M.dark);  // caños de lluvia negros del frente
  for (const x of [WL[0] + 0.75, WR[1] - 0.75]) tubo(V(x, 0.1, WL[3] + 0.1), V(x, EAVE - 0.1, WL[3] + 0.1), 0.055, M.dark);
  // galería techada de columnas blancas que sale del anexo hacia el Comedor (aérea)
  box('white', -37, AN[0], 3.0, 3.25, -4.6, -1.4);
  for (const x of [-36.6, -34.2, -31.9]) box('white', x - 0.13, x + 0.13, 0, 3.0, -1.75, -1.5);

  const edificio = K.armar(scene);

  // ================= 6) entorno: jardín, camino de adoquines, calle, faroles, bancos y árboles =================
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 3.8, 18.6, 0, 11.6, 0.02, 'adoquin');                                         // camino en espiga hasta la calle
  K.plano(scene, K.TX.pave, 6.4, 1.2, 0, 2.6, 0.021, 'adoquin');
  K.camino(scene, -1.9, 9.5, -12, 13.5, 1.3, K.TX.concrete, 'losa');                                       // senda de cemento en diagonal (aéreas)
  K.plano(scene, K.TX.asphalt, 320, 7.5, 0, 24.7, 0.02, 'asfalto');
  { const l = new THREE.Mesh(new THREE.PlaneGeometry(320, 0.15), K.M.linea); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.03, 21.3); scene.add(l); }
  for (let x = -60; x < 60; x += 1.2) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.25), M.white); c.position.set(x, 0.06, 28.6); scene.add(c); }   // cordón blanco del lado de la cancha
  const pon = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  for (const s of [-1, 1]) {
    const x = s * 6.0, z = 9.5;                                                                         // faroles negros de farol cuadrado
    pon(new THREE.CylinderGeometry(0.07, 0.12, 3.4, 10), M.dark, x, 1.7, z);
    pon(new THREE.BoxGeometry(0.36, 0.5, 0.36), K.M.farol, x, 3.65, z);
    pon(new THREE.ConeGeometry(0.34, 0.3, 4), M.dark, x, 4.05, z).rotation.y = Math.PI / 4;
    const bx = s * 2.6, bz = 5.2;                                                                       // bancos de madera a los lados del camino
    pon(new THREE.BoxGeometry(0.5, 0.06, 1.6), M.wood, bx, 0.45, bz);
    pon(new THREE.BoxGeometry(0.06, 0.45, 1.6), M.wood, bx + s * 0.24, 0.72, bz);
    for (const dz of [-0.7, 0.7]) pon(new THREE.BoxGeometry(0.45, 0.45, 0.06), M.dark, bx, 0.22, bz + dz);
  }
  for (const [x, z, r] of [[-6.5, 3.6, 1.3], [6.8, 3.6, 1.2], [-3.6, 13.5, 1.0], [3.8, 13.5, 1.0], [-10, 6.5, 1.1], [11.5, 6.2, 1.3], [15.5, 9, 1.6], [-13, 15.5, 0.9],
    [9.5, 17, 1.1], [-8, 19.5, 0.8], [27, 6, 1.4], [29, 9, 1.2], [-27.5, 5.5, 1.0]]) K.arbusto(scene, x, z, r);
  K.cedro(scene, -19.5, 9.5, 18, 7);                    // cedro grande que tapa el ala izquierda (aéreas, 296)
  K.cedro(scene, -42, 24, 15, 5.5);
  K.arbol(scene, 40, -30, 16, 8); K.arbol(scene, 36, 18, 11, 6); K.arbol(scene, 13.5, 11.5, 8, 4.5);
  K.arbol(scene, -8, -42, 17, 9); K.arbol(scene, 20, -44, 16, 8); K.arbol(scene, -42, -20, 15, 8);
  K.arbol(scene, -11, -34, 12, 6);                      // sauce del patio de atrás (aérea)

  return {
    titulo: 'Boarding House', edificio,
    sub: 'Armado por código desde el plano (contorno y medidas) y todas las fotos del Boarding (2018-2026). Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [0, 1.6, 27], t: [0, 6.6, 0], fov: 50, foto: 'boarding-b2' },
      lejos: { nombre: 'Desde la cancha', p: [2, 1.7, 125], t: [0, 6.5, -4], fov: 18, foto: 'boarding-b18' },
      dron: { nombre: 'Dron', p: [0, 36, 40], t: [0, 2, -6], fov: 52, foto: 'boarding-1' },
      dron_lejos: { nombre: 'Dron desde la cancha', p: [-6, 32, 105], t: [0, 4, -6], fov: 30, foto: 'boarding-2' },
      derecha: { nombre: 'Costado derecho', p: [50, 2, 4], t: [22, 6, -9], fov: 55 },
      izquierda: { nombre: 'Esquina izquierda', p: [-42, 2, 6], t: [-24, 5.5, -4], fov: 60 },
      atras: { nombre: 'Atrás (patio)', p: [9, 10, -62], t: [0, 5, -16], fov: 45 },
      techo: { nombre: 'Techo', p: [0, 70, -10], t: [0, 0, -11], fov: 50 },
    },
  };
}
