// Houses: edificio de dos plantas de las houses (casas de los alumnos).
// Fuentes: contorno del mapa (cuerpo de ~25 × 13 m con una franja de ~7 × 3 m atrás para la escalera) y las fotos houses-b29 y houses-b33.
// Foto b29 (frente): revoque blanco, a la izquierda planta baja vidriada en curva con terraza arriba y columnas finas;
// en el medio un pasaje con arcos que atraviesa el edificio y arriba un piso con ventanal corrido y techo de tejas;
// a la derecha cuerpo de dos plantas con techo de tejas a cuatro aguas, balcón corrido con baranda de madera sobre losa en voladizo,
// ventanas chicas y puertas de servicio grises abajo.
// Foto b33 (atrás): gran alero a dos aguas de estructura de madera rojiza y chapa sobre postes finos, encima de una escalinata
// semicircular de piedra y una escalera de revoque con baranda metálica que sube al primer piso.
// Ejes: x a lo largo, z hacia el frente (foto b29).
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, hip, win, puerta, add, tubo, spaced } = K;
  K.tono('stucco', { revoque: '#F1EFE9', blender: {} });
  K.M.stucco.userData = { c1: '#E9E6DE', c2: '#F5F3EE' };
  K.tono('roof', { tejas: ['#B5543A', '#A84C33', '#C05E42', '#9E452F', '#BA5A3E', '#AE5036'], fondo: '#4e2417', blender: { c1: '#A84C33', c2: '#C05E42', v0: '#8E3F2A', v1: '#C86A4C', liquen: '#a09078' } });
  K.M.chapa = new THREE.MeshStandardMaterial({ color: 0x4E5560, roughness: .45, metalness: .5, name: 'chapa', side: THREE.DoubleSide });
  K.M.viga = new THREE.MeshStandardMaterial({ color: 0x7A3B2A, roughness: .7, name: 'viga', side: THREE.DoubleSide });

  const FH = 3.4, H = 2 * FH;
  const IZ = [-12.2, -4.2, -6.65, 6.65];     // ala izquierda (planta baja vidriada, terraza arriba)
  const PA = [-4.2, 1.0, -6.65, 6.65];       // pasaje con arcos y piso alto
  const DE = [1.0, 13.0, -6.65, 6.65];       // cuerpo derecho de dos plantas
  const ventana = (w, u, y, ww = 0.9, hh = 1.2) => win(w, u, y, ww, hh, { frame: 'frame', grid: [2, 1], sash: false, reveal: 'stucco', sill: true, sillKey: 'stucco' });

  // ---- cuerpo derecho ----
  { const [x0, x1, z0, z1] = DE, fr = wall(x0, z1, x1, z1, 0, 1), es = wall(x1, z1, x1, z0, 1, 0), bk = wall(x1, z0, x0, z0, 0, -1);
    for (const u of [5.6, 7.6, 9.6]) ventana(fr, u, 1.1, 0.7, 0.9);
    for (const u of [3.2, 11.2]) puerta(fr, u, 1.2, 2.2, 0, { key: 'dark', reveal: 'stucco', depth: 0.15, vidrio: false });
    for (const u of [2.0, 4.5, 7.2, 9.8]) puerta(fr, u, 0.9, 2.3, FH, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: true });
    ventana(fr, 0.9, FH + 0.9, 1.4, 1.2);
    for (const u of [2.5, 6.5, 10.5]) { ventana(es, u, 1.0); ventana(es, u, FH + 0.9); }
    for (const u of [2, 5, 8, 11]) { ventana(bk, u, 1.0); ventana(bk, u, FH + 0.9); }
    cuerpo('stucco', x0, x1, 0, H, z0, z1);
    hip(x0, x1, z0, z1, H, 2.6, 0.55);
    // balcón corrido: losa en voladizo, baranda de madera oscura sobre postes
    const zb = z1 + 1.5;
    box('white', x0 + 0.2, x1 - 0.2, FH - 0.25, FH, z1, zb);
    for (const x of spaced(x0 + 0.3, x1 - 0.3, 0.12)) box('frame', x - 0.03, x + 0.03, FH, FH + 1.0, zb - 0.08, zb - 0.02);
    box('frame', x0 + 0.2, x1 - 0.2, FH + 0.95, FH + 1.05, zb - 0.12, zb);
    for (const x of [x0 + 5.0, x1 - 0.4]) tubo(V(x, 0, zb - 0.2), V(x, FH - 0.25, zb - 0.2), 0.08, M.dark);
    // muro bajo de la derecha (patio de servicio)
    box('stucco', x1 - 3.0, x1 + 1.5, 0, 1.7, z1, z1 + 1.4);
    tubo(V(x0 + 3.9, 0.1, z1 + 0.1), V(x0 + 3.9, H, z1 + 0.1), 0.05, M.dark);
  }
  // ---- pasaje central: arcos abajo, ventanal corrido arriba ----
  { const [x0, x1, z0, z1] = PA, fr = wall(x0, z1, x1, z1, 0, 1), bk = wall(x1, z0, x0, z0, 0, -1);
    for (const w of [fr, bk]) win(w, 2.6, FH + 0.9, 4.2, 1.5, { frame: 'frame', grid: [4, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick' });
    // piso alto sobre el pasaje
    cuerpo('stucco', x0, x1, FH, H, z0, z1, { sinOeste: true, sinEste: true });
    box('white', x0, x1, FH - 0.3, FH, z0, z1);
    // arcadas del pasaje (frente y atrás) y muros interiores con arcos a los costados
    for (const z of [z1, z0]) for (const s of [0, 1]) box('stucco', s ? x1 - 0.6 : x0, s ? x1 : x0 + 0.6, 0, FH - 0.3, z - (z === z1 ? 0.3 : 0), z + (z === z1 ? 0 : 0.3));
    for (const zc of spaced(z0 + 1.5, z1 - 1.5, 2.4)) box('stucco', x0 + 0.1, x0 + 0.5, 0, FH - 0.3, zc - 0.25, zc + 0.25);
    for (const zc of spaced(z0 + 1.5, z1 - 1.5, 2.4)) {
      for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; box('stucco', x0 + 0.1, x0 + 0.5, FH - 0.3 - 0.9 * Math.sin(a) - 0.05 + 0.9, FH - 0.3, zc + 1.2 - 1.2 * (1 - Math.cos(a)) / 1 * 1 - 0.01, zc + 1.2 - 1.2 * (1 - Math.cos(a)) + 0.01); }
    }
    hip(x0, x1, z0, z1, H, 1.6, 0.5);
    box('flat', x0, x1, 0, 0.03, z0, z1);
  }
  // ---- ala izquierda: planta baja vidriada en curva, terraza con baranda arriba ----
  { const [x0, x1, z0, z1] = IZ, R0 = 3.2;
    const bk = wall(x1, z0, x0, z0, 0, -1), oe = wall(x0, z0, x0, z1 - R0, -1, 0);
    for (const u of [1.5, 4, 6.5]) ventana(bk, u, 1.0, 1.2, 1.4);
    for (const u of [2, 5, 8]) ventana(oe, u, 1.0, 1.2, 1.4);
    cuerpo('stucco', x0, x1, 0, FH, z0, z1 - R0, { sinEste: true, sinFrente: true });
    // frente vidriado: tramo recto y esquina curva
    const vid = (p, q) => { const d = q.clone().sub(p), L = d.length(); const m = add(new THREE.BoxGeometry(L, FH - 0.5, 0.06), M.glass, (p.x + q.x) / 2, (FH - 0.5) / 2 + 0.25, (p.z + q.z) / 2); m.rotation.y = -Math.atan2(d.z, d.x); tubo(V(p.x, 0.25, p.z), V(p.x, FH - 0.25, p.z), 0.05, M.white); };
    const pts = [V(x1, 0, z1)];
    for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 * i / 8; pts.push(V(x0 + R0 - R0 * Math.sin(a), 0, z1 - R0 + R0 * Math.cos(a))); }
    pts.push(V(x0, 0, z1 - R0)); pts.splice(1, 0, V(x0 + R0, 0, z1));
    for (let i = 0; i < pts.length - 1; i++) if (pts[i].distanceTo(pts[i + 1]) > 0.05) vid(pts[i], pts[i + 1]);
    box('stucco', x0, x1, 0, 0.25, z1 - R0, z1); box('stucco', x0, x0 + R0, 0, 0.25, z1 - R0, z1);
    // losa de la terraza con borde curvo y baranda
    const sh = new THREE.Shape(); sh.moveTo(x0, -(z0)); sh.lineTo(x1 + 0.0, -(z0)); sh.lineTo(x1, -(z1 + 0.5)); sh.lineTo(x0 + R0, -(z1 + 0.5)); sh.absarc(x0 + R0, -(z1 - R0), R0 + 0.5, Math.PI / 2 * -1, -Math.PI, true); sh.lineTo(x0 - 0.5, -(z0));
    const losa = add(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }), M.white, 0, FH, 0); losa.rotation.x = -Math.PI / 2; losa.position.y = FH - 0.3;
    for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 * i / 24; tubo(V(x0 + R0 - (R0 + 0.4) * Math.sin(a), FH, z1 - R0 + (R0 + 0.4) * Math.cos(a)), V(x0 + R0 - (R0 + 0.4) * Math.sin(a), FH + 1.0, z1 - R0 + (R0 + 0.4) * Math.cos(a)), 0.02, M.dark, 5); }
    for (const x of spaced(x0 + R0, x1, 0.25)) tubo(V(x, FH, z1 + 0.4), V(x, FH + 1.0, z1 + 0.4), 0.02, M.dark, 5);
    // columnas finas blancas que suben hasta el alero
    for (const [x, z] of [[x0 - 1.4, z1 - 1.0], [x0 + 1.2, z1 + 1.2], [x1 - 0.4, z1 + 0.5]]) tubo(V(x, 0, z), V(x, H + 0.4, z), 0.14, M.white, 12);
    box('white', x0 - 1.8, x1, H + 0.3, H + 0.5, z1 - 2, z1 + 1.6);
    // pared trasera del piso alto, retirada: la terraza queda delante
    cuerpo('stucco', x0, x1, FH, H - 0.4, z0, z0 + 4.5, { sinEste: true });
    win(wall(x0, z0 + 4.5, x1, z0 + 4.5, 0, 1), 4, FH + 0.6, 4.5, 2.0, { frame: 'frame', grid: [4, 1], sash: false, reveal: 'stucco', sill: false });
    K.flatTop(x0, x1, z0, z0 + 4.5, H - 0.4, { parapeto: 0.3, wall: 'stucco', coping: 'white' });
  }
  // ---- atrás: escalera al primer piso con el gran alero de madera y chapa (foto b33) ----
  { const xc = -6.2, z = -6.65;
    // escalinata semicircular de piedra
    for (let i = 0; i < 4; i++) { const r = 3.6 - i * 0.45; const g = add(new THREE.CylinderGeometry(r, r, 0.18, 32, 1, false, Math.PI / 2, Math.PI), 'stone', xc + 1.5, 0.09 + i * 0.18, z - 3.2); }
    // escalera de revoque que sube junto al muro hasta el primer piso
    for (let i = 0; i < 16; i++) { const y = 0.72 + i * 0.17; box('stucco', xc - 3.2 + i * 0.28, xc - 2.92 + i * 0.28 + 0.01, 0, y, z - 1.6, z - 0.2); }
    box('stucco', xc - 3.2, xc + 1.3, 0, 0.72, z - 1.6, z - 0.2);
    box('stone', xc + 1.3, xc + 3.6, FH - 0.2, FH, z - 1.6, z);
    tubo(V(xc - 3.2, 1.6, z - 1.65), V(xc + 1.3, FH + 0.9, z - 1.65), 0.03, M.dark);
    // alero a dos aguas: postes finos, cerchas rojizas, chapa gris
    const X0 = xc - 5.5, X1 = xc + 5.5, Z0 = z - 7.5, Z1 = z + 0.3, Y = H + 0.8, RISE = 2.6, XC = (X0 + X1) / 2;
    for (const x of [X0 + 0.3, X1 - 0.3]) for (const zz of [Z0 + 0.4, z - 3.8]) tubo(V(x, 0, zz), V(x, Y, zz), 0.1, M.dark, 10);
    for (const s of [-1, 1]) { const L = Math.hypot(5.8, RISE); const p = add(new THREE.BoxGeometry(L, 0.06, Z1 - Z0 + 0.6), K.M.chapa, XC + s * 2.9, Y + RISE / 2 + 0.12, (Z0 + Z1) / 2); p.rotation.z = -s * Math.atan2(RISE, 5.8); }
    for (const zz of spaced(Z0 + 0.4, Z1 - 0.3, 1.8)) {
      for (const s of [-1, 1]) { const L = Math.hypot(5.8, RISE); const b = add(new THREE.BoxGeometry(L, 0.22, 0.1), K.M.viga, XC + s * 2.9, Y + RISE / 2, zz); b.rotation.z = -s * Math.atan2(RISE, 5.8); }
      box('viga', X0 + 0.3, X1 - 0.3, Y - 0.05, Y + 0.15, zz - 0.05, zz + 0.05);
      tubo(V(XC, Y, zz), V(XC, Y + RISE, zz), 0.06, K.M.viga);
      for (const s of [-1, 1]) tubo(V(XC + s * 2.8, Y, zz), V(XC, Y + RISE - 0.2, zz), 0.05, K.M.viga);
    }
  }

  const edificio = K.armar(scene);

  // ---- entorno: senda de lajas al pasaje, plaza de baldosas atrás, árboles grandes ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.camino(scene, -1.6, 6.65, -3.5, 22, 1.6, K.TX.concrete, 'losa');
  K.plano(scene, K.TX.pave, 30, 14, -4, -14, 0.015, 'adoquin');
  K.arbol(scene, -16, 12, 15, 8); K.arbol(scene, 17, 9, 17, 8); K.arbol(scene, 12, -16, 14, 7);
  for (const [x, z, r] of [[-1.5, 7.6, .9], [11, 8.5, .7], [-15, 2, .8]]) K.arbusto(scene, x, z, r);
  { const b = add(new THREE.BoxGeometry(1.6, 0.45, 0.5), M.wood, -9, 0.45, 12); b.rotation.y = 0.2; }

  return {
    titulo: 'Houses', edificio,
    sub: 'Armado por código desde el contorno del mapa y las fotos. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente', p: [-3, 1.6, 26], t: [0, 4, 0], fov: 55, foto: 'houses-b29' },
      escalera: { nombre: 'La escalera', p: [-22, 1.6, -22], t: [-4, 4, -8], fov: 55, foto: 'houses-b33' },
      dron: { nombre: 'Dron', p: [26, 28, 30], t: [0, 2, -2], fov: 45 },
    },
  };
}
