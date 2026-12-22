// San José (en la implantación: "Sanford Gymnasium"): gimnasio cubierto, galpón alto de chapa acanalada gris negruzca
// sobre un zócalo de hormigón pintado de blanco, con pilastras oscuras que marcan los módulos.
// Fuentes (ficha en scratchpad/fichas/sanjose.md):
//  - Contorno: campus.geojson, sid 'sanjose', un solo polígono casi rectangular de ~39,7 × 20,4 m (lados 40,9 / 38,5 y
//    20,8 / 20,0), lado largo casi NNO-SSE. Implantación general y cad-sobre-mapa: "SANFORD GYMNASIUM", rectángulo largo
//    contra la calle interna del oeste, con el Administration Building (más bajo) pegado en la punta sur y el Sanford
//    Quincho al este.
//  - fuentes/planos/sanjose.pdf: el CORTE (pared 6,50 m adentro, cumbrera 8,40 m, paredes que suben por encima del borde del
//    techo = parapeto) se usa para las alturas. La planta de ese pdf (gimnasio 35 × 26,9 m con quincho de 14,6 × 8,25 y
//    parrilla) NO coincide con el contorno ni con la implantación: se descarta para la huella.
//  - Fotos: #94 = #650 (Buildings-41 / sanjose-b41): esquina noroeste desde la calle; #93 = #649 (Buildings-40 / sanjose-b40):
//    interior mirando al norte (cabriadas a dos aguas bajas, franjas de techo traslúcido, palestra en el testero norte,
//    portón en la esquina noreste, ventanas bajas en el lado oeste).
//  - Del plano solo contorno, alturas y fachadas.
// Ejes: x a lo largo del lado largo (-x = testero NORTE, el de la foto #94 a la izquierda; +x = testero SUR, pegado al
//   Administration Building); z hacia el frente: +z = fachada OESTE, sobre la calle (la de la foto #94, sin entradas);
//   -z = fachada ESTE (hacia el Sanford Quincho, sin fotos).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, add, face, lp } = K;
  // zócalo de hormigón pintado de blanco (foto #94): revoque claro del kit
  K.tono('stucco', { revoque: '#E7E5DF', blender: {} });
  K.M.stucco.userData = { c1: '#E2E0DA', c2: '#EFEDE7' };
  // chapa acanalada trapezoidal: map gris claro solo para marcar la onda (~0,2 m) y color propio (llega a Blender)
  const onda = () => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#E8E8E8'; g.fillRect(0, 0, 64, 64);
    for (let x = 0; x < 64; x += 12.8) { g.fillStyle = '#FFFFFF'; g.fillRect(x, 0, 3, 64); g.fillStyle = '#AFAFAF'; g.fillRect(x + 5, 0, 2.5, 64); g.fillStyle = '#C9C9C9'; g.fillRect(x + 7.5, 0, 2, 64); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.userData = { m: 1.0 }; return t;
  };
  K.M.chapa = new THREE.MeshStandardMaterial({ map: onda(), color: 0x404347, roughness: .55, metalness: .35, name: 'chapaNegra', side: THREE.DoubleSide });
  K.M.pilastra = new THREE.MeshStandardMaterial({ color: 0x30353C, roughness: .5, metalness: .4, name: 'pilastra', side: THREE.DoubleSide });
  K.M.chapaTecho = new THREE.MeshStandardMaterial({ map: onda(), color: 0x7D848B, roughness: .45, metalness: .45, name: 'chapaTecho', side: THREE.DoubleSide });
  K.M.traslucido = new THREE.MeshStandardMaterial({ color: 0xDCE6EA, roughness: .3, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.15, name: 'policarbonato', side: THREE.DoubleSide });
  K.M.rojo = new THREE.MeshStandardMaterial({ color: 0xB3262B, roughness: .6, name: 'cartel', side: THREE.DoubleSide });
  K.M.cancha = new THREE.MeshStandardMaterial({ color: 0x3B5878, roughness: .7, name: 'cancha', side: THREE.DoubleSide });
  K.M.palestra = new THREE.MeshStandardMaterial({ color: 0x9A4A33, roughness: .9, name: 'palestra', side: THREE.DoubleSide });
  K.M.admin = new THREE.MeshStandardMaterial({ color: 0x9A9FA5, roughness: .6, metalness: .2, name: 'galponGris', side: THREE.DoubleSide });

  const X0 = -19.85, X1 = 19.85, Z0 = -10.2, Z1 = 10.2;   // contorno del mapa: 39,7 × 20,4 m
  const H = 8.2;          // borde superior del parapeto (foto #94: ~4,2 veces el zócalo; corte del pdf 8,40 en cumbrera)
  const YE = 6.5, YR = 8.0;   // techo interior a dos aguas, escondido detrás del parapeto (corte del pdf: 6,50 / 8,40)
  const PL = 1.95;        // zócalo blanco (foto #94, persona de referencia)
  const NB = 8, BL = (X1 - X0) / NB;   // 8 módulos de ~5 m en los lados largos (pilastras de #94, cabriadas de #93)
  const NBc = 4, BC = (Z1 - Z0) / NBc;  // 4 módulos en los testeros

  const wO = wall(X0, Z1, X1, Z1, 0, 1);    // oeste (frente, calle): u de norte a sur
  const wE = wall(X1, Z0, X0, Z0, 0, -1);   // este (atrás): u de sur a norte
  const wN = wall(X0, Z0, X0, Z1, -1, 0);   // norte: u de este a oeste (de izquierda a derecha mirando desde el norte)
  const wS = wall(X1, Z1, X1, Z0, 1, 0);    // sur: u de oeste a este

  // ventana de aluminio blanco de tres paños, chica y alta sobre el zócalo (#94, #93)
  const ventana = (w, u, sill = 2.15, ancho = 2.0, alto = 1.2) =>
    win(w, u, sill, ancho, alto, { frame: 'white', sash: false, grid: [3, 1], reveal: 'chapa', sill: false, blinds: false, glass: 'glassOff', depth: 0.1 });
  // rejilla de ventilación: marco oscuro con lamas horizontales (#94)
  const rejilla = (w, u, y0 = 2.05, ancho = 3.2, alto = 1.35) => {
    const a = u - ancho / 2, b = u + ancho / 2;
    lbox('pilastra', w, a, b, y0, y0 + alto, 0, 0.03);
    for (let y = y0 + 0.1; y < y0 + alto - 0.05; y += 0.14) lbox('dark', w, a + 0.06, b - 0.06, y, y + 0.06, 0.03, 0.09);
  };
  // escudo del colegio: disco blanco con borde y dragón rojos, y la chapa "St George's College / Founded 1898" debajo (#94)
  const escudo = (w, u, y, r = 0.75) => {
    const p = lp(w, u, y, 0.08), ry = Math.atan2(w.n.x, w.n.z);
    add(new THREE.CylinderGeometry(r, r, 0.05, 40), M.white, p.x, p.y, p.z).rotation.set(Math.PI / 2, ry, 0, 'YXZ');
    const anillo = add(new THREE.TorusGeometry(r * 0.92, 0.03, 6, 40), M.rojo, p.x + w.n.x * 0.03, p.y, p.z + w.n.z * 0.03); anillo.rotation.y = ry;
    const dragon = add(new THREE.CircleGeometry(r * 0.45, 7), M.rojo, p.x + w.n.x * 0.035, p.y + 0.05, p.z + w.n.z * 0.035); dragon.rotation.y = ry;
    lbox('white', w, u - 0.75, u + 0.75, y - r - 0.6, y - r - 0.2, 0, 0.05);
    lbox('rojo', w, u - 0.6, u + 0.6, y - r - 0.44, y - r - 0.36, 0.05, 0.055);
  };

  // ---- huecos (antes de cuerpo) ----
  // oeste (calle, #94): módulo 1 escudo; después rejilla y ventana alternadas (rejilla, ventana, rejilla, ventana, rejilla...)
  for (let i = 1; i < NB; i++) if (i % 2 === 0) ventana(wO, BL * (i + 0.5));
  // este (sin fotos): se supone igual al oeste (interior #93: aberturas parejas en los dos lados largos)
  for (let i = 0; i < NB; i++) if (i % 2 === 1) ventana(wE, BL * (i + 0.5));
  // norte (#94 izquierda, #93 fondo): portón corredizo en la esquina noreste y ventana alta en el módulo siguiente
  const PU = 2.55, PA = 3.6, PH = 4.2;   // portón: centro (u), ancho y alto
  K.hueco(wN, PU - PA / 2, PU + PA / 2, 0, PH);
  ventana(wN, BC + 2.8, 3.55, 1.5, 1.05);
  cuerpo('chapa', X0, X1, 0, H, Z0, Z1);

  // portón de chapa (un poco más claro, corre por fuera sobre un riel)
  lbox('pilastra', wN, PU - PA / 2 - 0.1, PU + PA / 2 + 0.1, 0, PH + 0.15, 0.02, 0.08);
  lbox('chapa', wN, PU - PA / 2, PU + PA / 2, 0.02, PH, 0.08, 0.12);
  lbox('dark', wN, PU - PA / 2 - 0.2, PU + PA / 2 + 1.2, PH + 0.15, PH + 0.3, 0.02, 0.16);

  // ---- zócalo blanco apenas saliente, cortado en el portón ----
  lbox('stucco', wO, -0.05, wO.L + 0.05, 0, PL, 0, 0.06);
  lbox('stucco', wE, -0.05, wE.L + 0.05, 0, PL, 0, 0.06);
  lbox('stucco', wS, -0.05, wS.L + 0.05, 0, PL, 0, 0.06);
  lbox('stucco', wN, PU + PA / 2 + 0.1, wN.L + 0.05, 0, PL, 0, 0.06);
  lbox('stucco', wN, -0.05, PU - PA / 2 - 0.1, 0, PL, 0, 0.06);

  // ---- pilastras: oscuras sobre la chapa, grises claras sobre el zócalo (#94); en las esquinas, más anchas ----
  const pilastras = (w, n, paso) => {
    for (let i = 1; i < n; i++) { const u = paso * i; lbox('pilastra', w, u - 0.17, u + 0.17, PL, H, 0, 0.18); lbox('lead', w, u - 0.13, u + 0.13, 0, PL, 0, 0.12); }
  };
  pilastras(wO, NB, BL); pilastras(wE, NB, BL); pilastras(wS, NBc, BC);
  for (let i = 1; i < NBc; i++) if (i !== 1) { const u = BC * i; lbox('pilastra', wN, u - 0.17, u + 0.17, PL, H, 0, 0.18); lbox('lead', wN, u - 0.13, u + 0.13, 0, PL, 0, 0.12); }
  lbox('pilastra', wN, BC - 0.17, BC + 0.17, PH + 0.3, H, 0, 0.18);   // la pilastra de al lado del portón arranca arriba del riel
  for (const [x, z] of [[X0, Z0], [X0, Z1], [X1, Z0], [X1, Z1]]) box('pilastra', x - 0.3, x + 0.3, PL, H, z - 0.3, z + 0.3);
  for (const [x, z] of [[X0, Z0], [X0, Z1], [X1, Z0], [X1, Z1]]) box('lead', x - 0.24, x + 0.24, 0, PL, z - 0.24, z + 0.24);
  // remate del parapeto: babeta oscura corrida
  box('pilastra', X0 - 0.12, X1 + 0.12, H, H + 0.12, Z1 - 0.15, Z1 + 0.12); box('pilastra', X0 - 0.12, X1 + 0.12, H, H + 0.12, Z0 - 0.12, Z0 + 0.15);
  box('pilastra', X0 - 0.12, X0 + 0.15, H, H + 0.12, Z0, Z1); box('pilastra', X1 - 0.15, X1 + 0.12, H, H + 0.12, Z0, Z1);

  // ---- rejillas, escudos, reflector y farol de la calle (#94) ----
  for (let i = 1; i < NB; i++) if (i % 2 === 1) rejilla(wO, BL * (i + 0.5));
  for (let i = 0; i < NB; i++) if (i % 2 === 0 && i > 0) rejilla(wE, BL * (i + 0.5));
  rejilla(wN, BC + 2.6, 2.05, 2.6, 1.3);        // panel oscuro debajo de la ventana del testero norte
  escudo(wO, 2.6, 5.4);
  escudo(wN, 2 * BC + 2.6, 5.0, 0.65);
  lbox('dark', wO, 0.7, 1.15, 6.2, 6.55, 0, 0.2);  lbox('white', wO, 0.75, 1.1, 6.25, 6.5, 0.2, 0.22);   // reflector
  { const p = lp(wO, 0.1, H + 0.1, 0.1); K.tubo(V(X0 + 0.1, H - 1.0, Z1 + 0.25), V(X0 + 0.1, H + 0.6, Z1 + 0.25), 0.05, M.dark);   // farol de calle tomado de la esquina
    K.tubo(V(X0 + 0.1, H + 0.6, Z1 + 0.25), V(X0 - 0.4, H + 0.9, Z1 + 1.3), 0.04, M.dark); box('dark', X0 - 0.75, X0 - 0.05, H + 0.75, H + 0.95, Z1 + 1.1, Z1 + 1.6); void p; }

  // ---- techo a dos aguas bajo, escondido detrás del parapeto: chapa con franjas de policarbonato por módulo (#93) ----
  { const a = X0 + 0.2, b = X1 - 0.2, zi0 = Z0 + 0.2, zi1 = Z1 - 0.2;
    face('chapaTecho', [V(a, YE, zi1), V(b, YE, zi1), V(b, YR, 0), V(a, YR, 0)]);
    face('chapaTecho', [V(b, YE, zi0), V(a, YE, zi0), V(a, YR, 0), V(b, YR, 0)]);
    const k = (YR - YE) / zi1;
    for (let i = 0; i < NB; i++) { const xc = X0 + BL * (i + 0.5), h = 0.55;
      for (const s of [1, -1]) { const zA = s * 0.6, zB = s * (zi1 - 1.2), yA = YR - Math.abs(zA) * k + 0.03, yB = YR - Math.abs(zB) * k + 0.03;
        face('traslucido', [V(xc - h, yB, zB), V(xc + h, yB, zB), V(xc + h, yA, zA), V(xc - h, yA, zA)]); } }
    K.cumbrera(V(a, YR, 0), V(b, YR, 0), 'chapaTecho');
    // cabriadas reticuladas (se ven por adentro, #93): cordón inferior y superior por módulo
    for (let i = 1; i < NB; i++) { const x = X0 + BL * i;
      for (const s of [1, -1]) { K.tubo(V(x, YE - 0.1, s * zi1), V(x, YR - 0.1, 0), 0.06, M.lead); K.tubo(V(x, YE - 0.7, s * zi1), V(x, YR - 0.75, 0), 0.05, M.lead); } }
  }

  // ---- adentro (#93): piso de la cancha azul, zócalo blanco interior, palestra en el testero norte ----
  box('cancha', X0 + 0.05, X1 - 0.05, 0.0, 0.03, Z0 + 0.05, Z1 - 0.05);
  box('stucco', X0 + 0.05, X1 - 0.05, 0, 1.9, Z1 - 0.3, Z1 - 0.05, { notop: true }); box('stucco', X0 + 0.05, X1 - 0.05, 0, 1.9, Z0 + 0.05, Z0 + 0.3, { notop: true });
  box('palestra', X0 + 0.05, X0 + 0.25, 0, 5.6, -2.0, 2.4);
  for (const z of [-7, 0, 7]) box('white', X0 + 6, X0 + 6.04, 0.03, 0.04, z - 1.5, z + 1.5);
  box('white', X0 + 0.5, X1 - 0.5, 0.03, 0.045, -0.04, 0.04);

  const edificio = K.armar(scene);

  // ---- entorno: calle con cordón amarillo al oeste, Administration Building bajo al sur, quincho al este, árboles ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -70, Z1 + 1.6, 70, Z1 + 1.6, 1.4, K.TX.concrete, 'vereda');   // vereda angosta pegada al zócalo
  K.camino(scene, -70, Z1 + 9.5, 70, Z1 + 9.5, 9, K.TX.asphalt, 'asfalto');
  { const cordon = new THREE.Mesh(new THREE.BoxGeometry(140, 0.15, 0.2), new THREE.MeshStandardMaterial({ color: 0xE3C23A, roughness: .7, name: 'cordon' })); cordon.position.set(0, 0.075, Z1 + 5.0); scene.add(cordon); }
  // Administration Building: volumen más bajo de chapa gris pegado a la punta sur (#94 al fondo, implantación)
  { const g = new THREE.Mesh(new THREE.BoxGeometry(12, 4.2, 18), K.M.admin); g.position.set(X1 + 6, 2.1, 0.6); g.userData.sinRender = true; g.castShadow = g.receiveShadow = true; scene.add(g);
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 2.6), M.white); t.position.set(X1 + 4, 5.7, -3); t.userData.sinRender = true; t.castShadow = true; scene.add(t); }   // tanque blanco (#94)
  // Sanford Quincho al este (volumen simple)
  { const q = new THREE.Mesh(new THREE.BoxGeometry(30, 3.3, 14), M.white); q.position.set(4, 1.65, Z0 - 18); q.userData.sinRender = true; q.castShadow = q.receiveShadow = true; scene.add(q); }
  // árboles de la vereda de la calle (#94): dos medianos frente a los módulos 4-5 y 6-7, uno en la esquina noroeste
  K.arbol(scene, -1.0, Z1 + 3.6, 9, 4.5); K.arbol(scene, 9.5, Z1 + 3.8, 8, 3.8);
  K.arbol(scene, -30, -24, 13, 6); K.arbol(scene, -36, -16, 12, 5);
  // carteles de tránsito y conos en la esquina (#94)
  for (const [x, z] of [[-5.5, Z1 + 4.4], [14, Z1 + 4.4]]) { K.tubo(V(x, 0, z), V(x, 2.5, z), 0.03, M.lead); box('white', x - 0.3, x + 0.3, 2.3, 2.8, z - 0.02, z + 0.02); }
  K.armar(scene);

  return {
    titulo: 'San José (Sanford Gymnasium)', edificio,
    sub: 'Armado por código desde el contorno del mapa, el corte del plano y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Esquina noroeste', p: [-31, 1.6, 25], t: [-7, 4.8, 4], fov: 60, foto: 'sanjose-b41' },
      oeste: { nombre: 'Frente (calle)', p: [0, 1.7, 34], t: [0, 4, 0], fov: 60 },
      atras: { nombre: 'Atrás (este)', p: [30, 1.7, -24], t: [-2, 4, -4], fov: 60 },
      norte: { nombre: 'Costado norte', p: [-40, 1.7, 2], t: [0, 4, 0], fov: 55 },
      sur: { nombre: 'Costado sur (pegado al Administration)', p: [44, 15, -22], t: [6, 4, 0], fov: 50 },
      adentro: { nombre: 'Adentro', p: [17, 2.4, 2.5], t: [-19, 4.0, -1], fov: 70, foto: 'sanjose-b40' },
      dron: { nombre: 'Dron', p: [-38, 30, 36], t: [0, 2, 0], fov: 45 },
      techo: { nombre: 'Techo', p: [0.1, 60, 1], t: [0, 0, 0], fov: 50 },
    },
  };
}
