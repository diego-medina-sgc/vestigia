// Admissions y Marketing & Alumni, junto a la rotonda, North Campus: dos módulos tipo container, negros, revestidos en tablas verticales.
// Fuentes: Diego (23/12: "son tipo containers negros"), satelital (contorno, techo negro y franja clara del frente), su ubicación (18/12)
// y dos fotos de drone de 2026 que pasó Rochi ("Containers", 29/12): paredes negras, techo de chapa con nervios gris oscuro un poco
// más claro que las paredes y apenas saliente, ventanal y puerta al frente del módulo largo, y vereda clara delante.
// Supuestos: alto de 2,8 m y el lugar exacto de cada abertura (las fotos son de lejos). No tiene galería (Diego, 23/12).
// Ejes: los del mapa (giro 0). Origen = (-213,2; 103,6).
export default function ({ K, THREE, scene }) {
  const { M, puerta, win, muro, contorno, lbox, losa } = K;
  { const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), n = 8, b = s / n;
    for (let i = 0; i < n; i++) { const d = g.createLinearGradient(i * b, 0, (i + 1) * b, 0); for (const [p, k] of [[0, '#1c1e21'], [.25, '#3b3f44'], [.5, '#33373b'], [.75, '#17181b'], [1, '#1c1e21']]) d.addColorStop(p, k); g.fillStyle = d; g.fillRect(i * b, 0, b, s); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.m = 1.6;
    M.naChapa = new THREE.MeshStandardMaterial({ map: t, roughness: .55, metalness: .25, side: THREE.DoubleSide, name: 'naChapa' }); }
  M.naNegro = new THREE.MeshStandardMaterial({ color: 0x1B1D20, roughness: .6, metalness: .2, side: THREE.DoubleSide, name: 'naNegro' });
  { const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), n = 10, b = s / n;   // chapa del techo: nervios (fotos de Rochi)
    for (let i = 0; i < n; i++) { const d = g.createLinearGradient(i * b, 0, (i + 1) * b, 0); for (const [p, k] of [[0, '#3f444a'], [.15, '#5a6067'], [.3, '#4a4f55'], [1, '#43484e']]) d.addColorStop(p, k); g.fillStyle = d; g.fillRect(i * b, 0, b, s); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.m = 2.4;
    M.naTecho = new THREE.MeshStandardMaterial({ map: t, roughness: .5, metalness: .3, side: THREE.DoubleSide, name: 'naTecho' }); }
  M.naTarima = new THREE.MeshStandardMaterial({ color: 0xB59A78, roughness: .9, side: THREE.DoubleSide, name: 'naTarima' });
  const o = { frame: 'naNegro', reveal: 'naNegro', sash: false, sill: false, blinds: false, depth: .1 }, H = 2.8;
  function modulo(cx, cz, a, L, A, tar, vanos, pu) {   // a = rumbo del lado largo; frente hacia +v
    const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], P = (s, t) => [cx + u[0] * s + v[0] * t, cz + u[1] * s + v[1] * t], l = L / 2, w = A / 2;
    const pts = [P(-l, w), P(l, w), P(l, -w), P(-l, -w)], W = contorno(pts), [f, e, t, oe] = W;
    for (const [x, an] of vanos) win(f, x, .15, an, 2.25, { ...o, grid: [Math.max(1, Math.round(an / 1.1)), 1], glass: 'glass' });
    puerta(f, pu, 1.0, 2.25, .15, { key: 'glassOff', reveal: 'naNegro', depth: .1, vidrio: false }); for (const d of [-.5, .44]) lbox('naNegro', f, pu + d, pu + d + .06, .15, 2.4, -.1, 0);
    win(e, w, .6, 1.6, 1.6, { ...o, grid: [2, 1] }); win(oe, w, .6, 1.6, 1.6, { ...o, grid: [2, 1] }); win(t, L * .3, 1.2, 1.4, .9, { ...o, grid: [2, 1] }); win(t, L * .72, 1.2, 1.4, .9, { ...o, grid: [2, 1] });
    for (const x of W) { muro('naChapa', x, 0, H); lbox('naNegro', x, -.04, x.L + .04, H - .16, H + .06, -.04, .05); lbox('naNegro', x, -.04, x.L + .04, 0, .15, -.04, .05); for (const s of [0, x.L]) lbox('naNegro', x, s - .07, s + .07, 0, H, -.05, .05); }   // vigas y parantes del container
    losa('naNegro', pts, H - .02); losa('naTecho', [P(-l - .2, w + .2), P(l + .2, w + .2), P(l + .2, -w - .2), P(-l - .2, -w - .2)], H + .08);   // techo de chapa apenas saliente (fotos de 2026)
    lbox('naTarima', f, 0, L, 0, .05, 0, tar);   // vereda clara del frente, a ras del piso (no tiene galería: Diego, 23/12)
  }
  modulo(.35, -1.4, -.16, 12.4, 4.9, 2.5, [[2.2, 3.3], [9.6, 4.2]], 5.6);
  modulo(15.1, -7.2, -1.04, 9.8, 3.9, 1.3, [[2.3, 3.2], [7.6, 3.2]], 4.9);
  const edificio = K.armar(scene); K.plano(scene, K.TX.grass, 300, 300, 0, 0, -.02, 'pasto');
  return { titulo: 'Admissions', edificio, sub: 'North Campus. Módulos negros tipo container; contorno del satelital y fotos de drone de 2026 (aberturas aproximadas).', cams: { frente: { nombre: 'Frente', p: [6, 5, 22], t: [6, 1.2, -2], fov: 50 }, aerea: { nombre: 'Aérea', p: [-14, 20, 20], t: [6, 0, -3], fov: 46 } } };
}
