// Houses (contorno sid 'houses' del mapa) = el Art Building: dos plantas bajo una gran cubierta a dos aguas de chapa
// sobre cerchas de madera a la vista y postes finos (25 × 13 m), con el puente que lo une al bloque vecino de las houses.
// Fuentes: plano fuentes/planos/dwg/arte.dwg (planta baja, planta alta, techos, corte A-A y vista; solo contorno, medidas,
// alturas y fachadas), contorno del mapa (rectángulo de 25 × 13 m + el puente hacia el vecino) y TODAS las fotos:
//  b29 / #80 / #627 / #367 / #368 / #369: punta norte (planta baja vidriada en curva, terraza con baranda de hierro,
//    postes finos de la cubierta y cerchas a la vista), el puente con ventanal corrido y el pasaje; a la derecha el bloque
//    vecino de las houses (torre con techo de tejas a cuatro aguas y balcón de madera), que va aparte como contexto.
//  b33 / #85 / #628 / #48: punta sur: escalinata semicircular de piedra y escalera de revoque con baranda que sube a la
//    galería alta; cartel "Art Building"; puerta en arco bajo la escalera.
//  #370 / #371 / #372: lado este: planta baja con ventanas sueltas y puerta doble con escalones, banda de ladrillo y
//    ventanas corridas arriba, alero de la cubierta.
//  #44 / #45 / #46 / #47 / #49 / #50: lado oeste: arcada de arcos rebajados con borde de ladrillo (Lecture Theatre,
//    lockers) y arriba la galería abierta con parapeto (mural) bajo la cubierta.
// Ejes (los mismos de la ubicación guardada en el mapa): x hacia el sur (x0 = punta norte vidriada, x1 = escalera),
// z hacia el oeste (z1 = arcada y puente al vecino, z0 = lado este de la foto 370). Origen elegido para que la huella
// calce con el contorno con el giro que ya está guardado.
export default function ({ K, THREE, scene }) {
  const { M, V, wall, lbox, box, cuerpo, win, puerta, add, tubo, spaced, face } = K;
  K.tono('stucco', { revoque: '#EFE7D3', blender: {} });
  K.M.stucco.userData = { c1: '#E8DFC8', c2: '#F3EDDD' };
  K.tono('roof', { tejas: ['#B5543A', '#A84C33', '#C05E42', '#9E452F', '#BA5A3E', '#AE5036'], fondo: '#4e2417', blender: { c1: '#A84C33', c2: '#C05E42', v0: '#8E3F2A', v1: '#C86A4C', liquen: '#a09078' } });
  K.M.chapa = new THREE.MeshStandardMaterial({ color: 0x5C636B, roughness: .5, metalness: .4, name: 'chapa', side: THREE.DoubleSide });
  K.M.viga = new THREE.MeshStandardMaterial({ color: 0x7A3426, roughness: .7, name: 'viga', side: THREE.DoubleSide });
  K.M.tabla = new THREE.MeshStandardMaterial({ color: 0x8E5A3A, roughness: .8, name: 'tabla', side: THREE.DoubleSide });
  K.M.poste = new THREE.MeshStandardMaterial({ color: 0xB4B2A2, roughness: .6, name: 'poste', side: THREE.DoubleSide });
  K.M.locker = new THREE.MeshStandardMaterial({ color: 0x5E6B78, roughness: .5, metalness: .3, name: 'locker', side: THREE.DoubleSide });

  // ---- medidas del plano (m) ----
  const X0 = -12.3, X1 = 12.7, Z0 = -11.8, Z1 = 1.2, ZC = (Z0 + Z1) / 2;   // cubierta 25 × 13
  const YE = 7.3, YR = 10.8;                                                 // alero y cumbrera (vista)
  const FH = 4.3;                                                            // losa de planta alta (corte A-A)
  const XN = -9.2, XS = 7.8, ZE = -10.9, ZI = -2.4, ZW = 0.2;                // planta baja: punta norte, muro sur, lado este, muro interior y arcada oeste
  const PN = -8.35, PS = 7.7, PW = -2.3;                                     // aula de planta alta
  const LX0 = -7.9, LX1 = -2.4, LZ1 = 4.6;                                   // puente al bloque vecino
  const curva = z => XN - 1.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (z - (ZE + 1.7)) / 9.1)));   // borde de la punta curva (z de -9.2 a -0.1)
  const vent = (w, u, y, ww, hh, o = {}) => win(w, u, y, ww, hh, { frame: 'white', grid: [2, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'stucco', ...o });

  // ================= PLANTA BAJA =================
  { // lado este (foto 370): ventanas sueltas y puerta doble al centro con escalones
    const es = wall(XS, ZE, XN, ZE, 0, -1), u = x => XS - x;
    for (const x of [-7.45, -6.25, -4.35, -3.2, 2.5, 3.75, 5.65, 6.75]) vent(es, u(x), 1.3, 0.95, 1.5);
    puerta(es, u(-0.35), 1.5, 2.5, 0.45, { key: 'white', reveal: 'stucco', depth: 0.18, vidrio: true });
    lbox('glassOff', es, u(-0.35) - 0.7, u(-0.35) + 0.7, 2.98, 3.4, -0.2, -0.18);
    for (let i = 0; i < 3; i++) box('stone', -1.9 + i * 0.25, 1.2 - i * 0.25, 0, 0.15 * (i + 1), ZE - 1.1 + i * 0.32, ZE);
    // muro interior de la arcada oeste: ventanales y las dos puertas dobles (Lecture Theatre)
    const wi = wall(XN, ZI, XS, ZI, 0, 1), v = x => x - XN;
    for (const x of [-4.3, -3.1, 2.8, 5.9]) vent(wi, v(x), 1.1, 2.0, 1.6, { grid: [3, 2] });
    for (const x of [-6.5, -0.35]) puerta(wi, v(x), 1.5, 2.5, 0, { key: 'white', reveal: 'stucco', depth: 0.15, vidrio: true });
    // muro sur (detrás de la escalera)
    const su = wall(XS, ZI, XS, ZE, 1, 0);
    vent(su, 1.2, 1.3, 0.9, 1.5); vent(su, 8.5, 1.3, 0.9, 1.5);
    cuerpo('stucco', XN, XS, 0, FH, ZE, ZI, { sinOeste: true });
    // punta norte: muro macizo en las esquinas y vidriado en curva al medio (fotos 368 y 369)
    box('stucco', XN - 0.3, XN, 0, FH, ZE, ZE + 1.7);
    const zs = []; for (let i = 0; i <= 14; i++) zs.push(ZE + 1.7 + (ZI - (ZE + 1.7)) * i / 14);
    for (let i = 0; i < zs.length - 1; i++) {
      const p = V(curva(zs[i]), 0, zs[i]), q = V(curva(zs[i + 1]), 0, zs[i + 1]), d = q.clone().sub(p), L = d.length();
      const g = add(new THREE.BoxGeometry(L, FH - 0.75, 0.05), M.glass, (p.x + q.x) / 2, 0.45 + (FH - 0.75) / 2, (p.z + q.z) / 2); g.rotation.y = -Math.atan2(d.z, d.x);
      if (i % 2 === 0) tubo(V(p.x, 0.45, p.z), V(p.x, FH - 0.3, p.z), 0.04, M.white);
      const t = add(new THREE.BoxGeometry(L + 0.02, 0.06, 0.08), M.white, (p.x + q.x) / 2, 3.0, (p.z + q.z) / 2); t.rotation.y = -Math.atan2(d.z, d.x);
      // cantero bajo al pie del vidriado
      const c = add(new THREE.BoxGeometry(L + 0.05, 0.45, 0.9), M.stone, (p.x + q.x) / 2 - 0.45, 0.22, (p.z + q.z) / 2); c.rotation.y = -Math.atan2(d.z, d.x);
    }
    box('stucco', XN - 0.3, XN, 0, FH, ZI, ZI + 0.3);
    // cielorraso de la galería oeste
    box('white', XN, XS + 1.9, FH - 0.15, FH, ZI, ZW + 0.3);
    box('flat', XN - 1.5, XS + 2, 0, 0.03, ZI, ZW + 0.3);
  }
  { // arcada oeste (fotos 45 a 47): pilares, arcos rebajados con borde de ladrillo, muro hasta la losa
    const piers = [[-8.55, -7.9], [-5.4, -4.8], [-2.2, -1.6], [0.95, 1.6], [4.1, 4.7], [7.25, 9.7]], z0 = ZW, z1 = ZW + 0.3;
    for (const [a, b] of piers) box('stucco', a, b, 0, FH - 0.15, z0, z1);
    for (let k = 0; k < piers.length - 1; k++) {
      const a = piers[k][1], b = piers[k + 1][0], m = (a + b) / 2, hw = (b - a) / 2, ys = 2.6, f = 0.45, R = (hw * hw + f * f) / (2 * f), yc = ys + f - R;
      const n = 12;
      for (let i = 0; i < n; i++) {
        const xa = a + (b - a) * i / n, xb = a + (b - a) * (i + 1) / n, xm = (xa + xb) / 2, y = yc + Math.sqrt(Math.max(0, R * R - (xm - m) ** 2));
        box('stucco', xa, xb, y, FH - 0.15, z0, z1);
        box('brick', xa, xb, y - 0.02, y + 0.16, z1, z1 + 0.04);
      }
    }
    box('stucco', -8.55, 9.7, 3.25, FH - 0.15, z0, z1, { notop: true });
    // lockers grises bajo las ventanas
    for (const [a, b] of [[-5.3, -2.6], [1.7, 4.0], [4.8, 7.2]]) box('locker', a, b, 0, 1.3, ZI, ZI + 0.4);
  }

  // ================= PLANTA ALTA =================
  { // aula: banda de ladrillo y ventanas corridas entre pilastras (fotos 370 y 372)
    const es = wall(PS, ZE, PN, ZE, 0, -1), u = x => PS - x;
    const pil = [-8.25, -5.05, -1.85, 1.35, 4.55, 7.7];
    const corrida = (w, a, b) => { const ww = b - a - 0.4; if (ww > 0.6) win(w, (a + b) / 2, 5.55, ww, 1.6, { frame: 'white', grid: [Math.max(2, Math.round(ww / 0.9)), 2], sash: false, reveal: 'stucco', sill: false, depth: 0.12 }); };
    for (let i = 0; i < pil.length - 1; i++) corrida(es, u(pil[i + 1]), u(pil[i]));
    const oe = wall(PN, PW, PS, PW, 0, 1), v = x => x - PN;
    for (const [a, b] of [[-1.8, 0.6], [3.4, 6.8]]) corrida(oe, v(a), v(b));
    for (const x of [1.6, 2.6]) puerta(oe, v(x), 0.9, 2.3, FH, { key: 'white', reveal: 'stucco', depth: 0.15, vidrio: true });
    const su = wall(PS, PW, PS, ZE, 1, 0); corrida(su, 0.6, 4.2); corrida(su, 4.6, 8.2);
    // punta norte del aula: vidriado alto con cortinas detrás de la terraza (foto 369)
    const no = wall(PN, ZE, PN, PW, -1, 0); win(no, 4.3, FH + 0.25, 7.6, 2.6, { frame: 'white', grid: [7, 2], sash: false, reveal: 'stucco', sill: false, depth: 0.1 });
    cuerpo('stucco', PN, PS, FH, YE, ZE, PW);
    for (const [k, y0, y1] of [['brick', 4.75, 5.5]]) { box(k, PN, PS, y0, y1, ZE - 0.06, ZE); box(k, PS, PS + 0.06, y0, y1, ZE, PW); }
    box('brick', XN, XS, FH - 0.15, FH + 0.15, ZE - 0.06, ZE);
    // pilastras / postes embutidos en el lado este
    for (const x of pil) box('stucco', x - 0.15, x + 0.15, FH, YE, ZE - 0.12, ZE);
  }
  { // galería oeste abierta: parapeto con mural y postes hasta la cubierta (fotos 45, 46, 49 y 50)
    box('brick', LX1, 9.7, FH - 0.15, FH + 0.3, ZW, ZW + 0.32);
    box('stucco', LX1, 9.7, FH + 0.3, FH + 1.05, ZW, ZW + 0.25);
    box('white', LX1, 9.7, FH + 1.05, FH + 1.12, ZW - 0.03, ZW + 0.28);
    for (const x of [-1.65, 1.55, 4.75, 7.9]) tubo(V(x, FH + 1.1, ZW + 0.12), V(x, YE + 0.3, ZW + 0.12), 0.11, K.M.poste, 10);
    box('flat', PN, 9.7, FH, FH + 0.02, PW, ZW);
  }
  { // terraza curva sobre el vidriado norte con baranda de hierro (fotos 368 y 369)
    const zs = []; for (let i = 0; i <= 20; i++) zs.push(ZE + (PW - ZE) * i / 20);
    const borde = z => Math.min(curva(z), XN) - 0.25;
    for (let i = 0; i < zs.length - 1; i++) { const za = zs[i], zb = zs[i + 1], xb = Math.min(borde(za), borde(zb)); box('white', xb, PN, FH - 0.35, FH, za, zb); }
    for (let i = 0; i <= 40; i++) { const z = ZE + 0.1 + (PW - ZE - 0.2) * i / 40, x = borde(z) + 0.1; tubo(V(x, FH, z), V(x, FH + 1.05, z), 0.018, M.dark, 5); }
    for (let i = 0; i < 20; i++) { const za = ZE + 0.1 + (PW - ZE - 0.2) * i / 20, zb = ZE + 0.1 + (PW - ZE - 0.2) * (i + 1) / 20; tubo(V(borde(za) + 0.1, FH + 1.05, za), V(borde(zb) + 0.1, FH + 1.05, zb), 0.03, M.dark); }
  }
  { // puente al bloque vecino: ventanal corrido sobre banda de ladrillo, techo bajo de tejas; abajo el pasaje (foto b29)
    const n = wall(LX0, LZ1, LX0, ZW, -1, 0), s = wall(LX1, ZW, LX1, LZ1, 1, 0);
    for (const w of [n, s]) win(w, (LZ1 - ZW) / 2, 5.0, 3.6, 1.7, { frame: 'white', grid: [4, 2], sash: false, reveal: 'stucco', sill: true, sillKey: 'brick', depth: 0.12 });
    cuerpo('stucco', LX0, LX1, FH, YE - 0.3, ZW, LZ1, { sinFondo: true, sinFrente: true });
    box('brick', LX0 - 0.06, LX0, 4.55, 4.85, ZW, LZ1);
    box('white', LX0, LX1, FH - 0.35, FH, ZW, LZ1);
    K.hip(LX0, LX1, ZW + 0.6, LZ1, YE - 0.3, 1.0, 0.35);
    for (const z of [LZ1 - 0.4]) for (const x of [LX0, LX1 - 0.4]) box('stucco', x, x + 0.4, 0, FH - 0.35, z, z + 0.4);
  }

  // ================= ESCALERA SUR (fotos b33 y 48) =================
  { const xa = 8.1, xb = 9.7, zb = -8.2, zt = -2.55, n = 20, y0 = 0.85, dy = (FH - y0) / n;
    // escalinata semicircular de piedra (5 escalones de 0,17)
    for (let i = 0; i < 5; i++) { const r = 3.0 - i * 0.3; add(new THREE.CylinderGeometry(r, r, 0.17, 40, 1, false, Math.PI, Math.PI), 'stone', 9.95, 0.085 + i * 0.17, -7.9); }
    box('stone', XS, 9.95, 0, y0, -9.6, -6.2);
    // tramo recto contra el muro sur del aula, sube hacia el oeste
    for (let i = 0; i < n; i++) { const z = zb + (zt - zb) * i / n; box('stone', xa, xb, 0, y0 + dy * (i + 1), z, z + (zt - zb) / n + 0.01); }
    box('stone', XS, xb, 0, FH, zt, ZW + 0.3);
    // parapeto de revoque con coronamiento de ladrillo, inclinado como la escalera, y puerta en arco abajo
    const pz0 = zb + 0.6;
    for (let i = 0; i < 12; i++) { const za = pz0 + (zt - pz0) * i / 12, zc = pz0 + (zt - pz0) * (i + 1) / 12, yt = y0 + 1.0 + (FH - y0) * (zc - zb) / (zt - zb);
      box('stucco', xb, xb + 0.3, 0, yt, za, zc); box('brick', xb - 0.02, xb + 0.32, yt, yt + 0.12, za, zc); }
    const ws = wall(xb + 0.3, zt, xb + 0.3, ZW + 0.3, 1, 0);
    puerta(ws, 1.4, 1.2, 2.6, 0, { key: 'dark', reveal: 'stucco', depth: 0.25, vidrio: false });
    { const zc = zt + 1.4, xw = xb + 0.31;   // remate en arco de medio punto con borde de ladrillo (foto b33, vista del plano)
      for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0.62); sh.lineTo(s * 0.62, 0.62); sh.lineTo(s * 0.62, 0); sh.absarc(0, 0, 0.6, s > 0 ? 0 : Math.PI, Math.PI / 2, s < 0); sh.lineTo(0, 0.62);
        const m = add(new THREE.ShapeGeometry(sh), M.stucco, xw + 0.01, 2.0, zc); m.rotation.y = Math.PI / 2; }
      const ar = add(new THREE.TorusGeometry(0.64, 0.07, 6, 18, Math.PI), M.brick, xw + 0.02, 2.0, zc); ar.rotation.y = Math.PI / 2; }
    cuerpo('stucco', xb, xb + 0.3, 0, FH + 1.0, zt, ZW + 0.3, { sinOeste: true, sinFrente: true, sinFondo: true });
    box('brick', xb - 0.02, xb + 0.32, FH + 1.0, FH + 1.12, zt, ZW + 0.3);
    box('brick', xb + 0.3, xb + 0.36, 1.1, 2.0, -5.0, -4.2);   // placa de ladrillo junto a la puerta
    // baranda metálica del lado del muro
    tubo(V(xa + 0.08, y0 + 0.9, zb), V(xa + 0.08, FH + 0.9, zt), 0.025, M.dark);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) { const z = zb + (zt - zb) * t; tubo(V(xa + 0.08, y0 + (FH - y0) * t, z), V(xa + 0.08, y0 + (FH - y0) * t + 0.9, z), 0.015, M.dark); }
  }

  // ================= CUBIERTA: chapa gris pizarra sobre cerchas de madera y postes finos =================
  { const L = Math.hypot(Z1 - ZC, YR - YE), ang = Math.atan2(YR - YE, Z1 - ZC);
    for (const s of [-1, 1]) {
      const zE = s > 0 ? Z1 : Z0;
      face('chapa', [V(X0, YE, zE), V(X1, YE, zE), V(X1, YR, ZC), V(X0, YR, ZC)]);
      face('tabla', [V(X0, YE - 0.12, zE), V(X1, YE - 0.12, zE), V(X1, YR - 0.12, ZC), V(X0, YR - 0.12, ZC)]);
      tubo(V(X0, YE - 0.08, zE), V(X1, YE - 0.08, zE), 0.1, M.lead);                 // canaleta de chapa galvanizada
      for (const x of [X0, X1]) { const b = add(new THREE.BoxGeometry(0.06, 0.3, L + 0.1), M.dark, x, (YE + YR) / 2 - 0.05, (zE + ZC) / 2); b.rotation.x = s * ang; }
    }
    K.cumbrera(V(X0, YR, ZC), V(X1, YR, ZC), 'chapa');
    // cerchas: tirante, pares, pendolón y diagonales (vista del plano)
    const xs = [X0 + 0.35, ...spaced(X0 + 2, X1 - 2, 4.2), X1 - 0.35];
    for (const x of xs) {
      box('viga', x - 0.08, x + 0.08, YE - 0.3, YE - 0.08, Z0 + 0.4, Z1 - 0.4);
      for (const s of [-1, 1]) { const zE = s > 0 ? Z1 - 0.3 : Z0 + 0.3, b = add(new THREE.BoxGeometry(0.16, 0.26, Math.hypot(ZC - zE, YR - YE - 0.1)), K.M.viga, x, (YE + YR) / 2 - 0.25, (zE + ZC) / 2); b.rotation.x = s * Math.atan2(YR - YE - 0.1, Math.abs(ZC - zE)); }
      tubo(V(x, YE - 0.2, ZC), V(x, YR - 0.2, ZC), 0.08, K.M.viga);
      for (const s of [-1, 1]) { tubo(V(x, YE - 0.2, ZC), V(x, YE + (YR - YE) * 0.55 - 0.2, ZC + s * 3.1), 0.06, K.M.viga); tubo(V(x, YE - 0.2, ZC + s * 3.1), V(x, YE + (YR - YE) * 0.55 - 0.2, ZC + s * 3.1), 0.05, K.M.viga); }
    }
    // postes finos en las dos puntas
    for (const x of [-11.5, 11.9]) for (const z of [-10.9, -8.6, -2.4, 0.1]) tubo(V(x, 0, z), V(x, YE - 0.25, z), 0.13, K.M.poste, 12);
    for (const x of [-11.5, 11.9]) for (const z of [-10.9, -8.6, -2.4, 0.1]) box('stone', x - 0.22, x + 0.22, 0, 0.12, z - 0.22, z + 0.22);
  }

  const edificio = K.armar(scene);

  // ---- contexto (no forma parte del edificio exportado): bloque vecino de las houses, foto b29 a la derecha ----
  { const H2 = 6.6, F2 = 3.3, a0 = -9.1, a1 = -2.0, b0 = LZ1, b1 = 12.3;
    const fr = wall(a0, b1, a0, b0, -1, 0);
    for (const u of [2.0, 4.0, 6.0]) win(fr, u, 1.2, 0.6, 0.7, { frame: 'white', sash: false, reveal: 'stucco', sill: false });
    for (const u of [1.3, 3.4, 5.6]) puerta(fr, u, 0.85, 2.2, F2, { key: 'frame', reveal: 'stucco', depth: 0.15, vidrio: true });
    win(fr, 6.9, F2 + 1.0, 0.9, 0.6, { frame: 'white', sash: false, reveal: 'stucco', sill: false });
    cuerpo('stucco', a0, a1, 0, H2, b0, b1, { sinFondo: true });
    K.hip(a0, a0 + 3.4, b0, b0 + 3.0, H2, 2.6, 0.5);
    K.hip(a0, a1, b0 + 2.6, b1, H2 - 0.3, 1.6, 0.5);
    const xb = a0 - 1.4;
    box('white', xb, a0, F2 - 0.25, F2, b0 + 3.0, b1);
    for (const z of spaced(b0 + 3.1, b1, 0.12)) box('frame', xb + 0.02, xb + 0.08, F2, F2 + 1.0, z - 0.03, z + 0.03);
    box('frame', xb, xb + 0.12, F2 + 0.95, F2 + 1.05, b0 + 3.0, b1);
    for (const z of [b0 + 4.6, b1 - 0.4]) tubo(V(xb + 0.2, 0, z), V(xb + 0.2, F2 - 0.25, z), 0.06, M.dark);
    for (const z of [b0 + 6.0, b0 + 6.8]) box('locker', a0 - 0.4, a0, 0, 1.6, z - 0.35, z + 0.35);
    const g = K.armar(scene); g.name = 'contexto-vecino';
  }
  { const g0 = 6.35, h0 = 3.4;   // ala en diagonal del vecino (contorno del mapa)
    K.cuerpo('stucco', -g0, g0, 0, 6.6, -h0, h0);
    K.hip(-g0, g0, -h0, h0, 6.6, 2.2, 0.5);
    const g = K.armar(scene); g.rotation.y = -0.82; g.position.set(0.8, 0, 14.2); g.name = 'contexto-ala';
  }

  // ---- entorno: césped al norte y al este, plaza de baldosas al sur, patio al oeste, árboles de las fotos ----
  K.plano(scene, K.TX.grass, 1000, 1000, 0, 0, 0, 'pasto');
  K.plano(scene, K.TX.pave, 26, 30, 22, -2, 0.012, 'adoquin');
  K.plano(scene, K.TX.pave, 20, 9, 2, 5.2, 0.014, 'adoquin');
  K.camino(scene, -34, 3, -8.2, 2.2, 1.6, K.TX.concrete, 'losa');
  K.camino(scene, -1.9, -12.2, -1.9, -20, 1.4, K.TX.concrete, 'losa');
  K.plano(scene, K.TX.concrete, 2.2, 26, -1.0, -11.9, 0.016, 'losa', Math.PI / 2);
  K.arbol(scene, -19, -13, 15, 8);                 // b29 izquierda
  K.arbol(scene, -15.5, -9, 11, 6);                  // la tipa que tapa la punta curva (368, 369)
  K.arbol(scene, -18, 15, 18, 8);                  // eucalipto de b29 a la derecha
  K.arbol(scene, 13, -16, 13, 7);                  // b33 a la derecha, delante del lado este
  K.arbol(scene, 7, -19, 12, 6);                   // 370 izquierda
  K.cedro(scene, -8, -18, 13, 4.5);                // 370 derecha
  K.arbol(scene, 0.5, 7.5, 8, 4.5);                  // árbol del patio frente a la arcada (44, 46)
  for (const [x, z, r] of [[-13, 2.5, .9], [-12.5, -11.5, .8], [3, 4.5, 1.6], [-6, -12.6, .8]]) K.arbusto(scene, x, z, r);
  { const b = add(new THREE.BoxGeometry(1.6, 0.45, 0.5), M.wood, -20, 0.45, -1); b.rotation.y = 1.4; }

  return {
    titulo: 'Houses · Art Building', edificio,
    sub: 'Armado por código desde el plano arte.dwg, el contorno del mapa y todas las fotos. El bloque vecino de las houses es solo contexto. Prueba aparte: la app no cambia.',
    cams: {
      frente: { nombre: 'Frente (norte)', p: [-37, 1.6, 2.5], t: [-6, 5.2, 0.5], fov: 55, foto: 'houses-b29' },
      atras: { nombre: 'Atrás: la escalera', p: [29, 1.6, -4], t: [8, 5.6, -7.5], fov: 55, foto: 'houses-b33' },
      este: { nombre: 'Lado este', p: [0, 1.6, -30], t: [-1, 4, -10], fov: 55 },
      arcada: { nombre: 'Arcada oeste', p: [11, 1.7, 7.5], t: [-2, 2.8, -0.5], fov: 60 },
      dron: { nombre: 'Dron', p: [-24, 44, -36], t: [0, 2, -4], fov: 45 },
    },
  };
}
