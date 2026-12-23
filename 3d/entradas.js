// Garitas y portones de las tres entradas del campus: Guido (principal), Garay (Gate 2) y Belgrano (playa del Kinder).
// Ubicación: Guido, los dos techos blancos del satélite y la implantación general ("MAIN GATE", "SECURITY"); Garay, el cerco
// del satélite y la implantación ("GATE 2", "SECURITY"); Belgrano y el lado de cada garita, marcados por Diego (23/12).
// Aspecto: foto de Diego de la garita de Guido (zócalo de ladrillo, marcos blancos, vidrio corrido, cartel rojo y azul, muro de
// ladrillo con columnas de hormigón). De las otras no hay foto: repiten ese estilo (a confirmar).
// Ejes de cada entrada: x a lo largo de la calle, z hacia adentro del colegio, origen en la línea del cerco.
export function crearEntradas(K, THREE) {
  const { M, wall, box, win, puerta, cuerpo, tubo, V } = K;
  const std = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
  M.gaLad = std({ map: K.texLadrillo(['#A9694C', '#B87A58', '#96573E', '#B06E50', '#8A4E39', '#C08A66'], '#B9AFA0'), roughness: .92, name: 'gaLad' });
  M.gaBla = std({ color: 0xE8E6E0, roughness: .7, name: 'gaBla' });
  M.gaHor = std({ color: 0xBDB7AB, roughness: .95, name: 'gaHor' });
  M.gaHie = std({ color: 0x24282C, roughness: .5, metalness: .4, name: 'gaHie' });
  M.gaVid = M.glass;

  // garita: base de ladrillo con marco blanco, vidrio corrido arriba y losa blanca con alero.
  // z0 = cara que mira a la calle; lado: -1 / 1 = de qué lado (x) queda el paso, donde va la puerta
  function garita(x0, x1, z0, z1, lado, H = 2.9) {
    const S = 1.05, hv = 1.45, T = S + hv, o = { frame: 'gaBla', reveal: 'gaBla', sash: false, sill: false, blinds: false, depth: 0.1, glass: 'gaVid' };
    const calle = wall(x1, z0, x0, z0, 0, -1), atras = wall(x0, z1, x1, z1, 0, 1);
    const oeste = wall(x0, z0, x0, z1, -1, 0), este = wall(x1, z1, x1, z0, 1, 0);
    const A = x1 - x0, F = z1 - z0, paso = lado < 0 ? oeste : este;
    win(calle, A / 2, S, A - 0.4, hv, { ...o, grid: [2, 1] });
    // lado del paso: ventana grande hacia la calle y puerta hacia adentro
    const uz = z => lado < 0 ? z - z0 : z1 - z, lp = 0.85, lv = F - lp - 0.75;
    win(paso, uz(z0 + 0.2 + lv / 2), S, lv, hv, { ...o, grid: [Math.max(1, Math.round(lv / 1.1)), 1] });
    puerta(paso, uz(z1 - 0.25 - lp / 2), lp, 2.1, 0, { key: 'gaBla', reveal: 'gaBla', depth: 0.1 });
    win(atras, A / 2, S, Math.min(1.2, A - 0.8), hv * 0.7, { ...o, grid: [2, 1] });
    cuerpo('gaLad', x0, x1, 0, H, z0, z1);   // al final: recorta los vanos ya anotados
    // marcos blancos: antepecho, dintel y esquinas
    const e = 0.04;
    for (const [y0, y1] of [[S - 0.14, S], [T, T + 0.16]]) { box('gaBla', x0 - e, x1 + e, y0, y1, z0 - e, z0); if (lado < 0) box('gaBla', x0 - e, x0, y0, y1, z0, z0 + lv + 0.3); else box('gaBla', x1, x1 + e, y0, y1, z0, z0 + lv + 0.3); }
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) box('gaBla', x - 0.1, x + 0.1, 0, H, z - 0.1, z + 0.1, { notop: true });
    box('gaHor', x0 - 0.05, x1 + 0.05, 0, 0.14, z0 - 0.05, z1 + 0.05, { notop: true });
    box('gaBla', x0 - 0.35, x1 + 0.35, H, H + 0.18, z0 - 0.35, z1 + 0.35);
  }
  const pilar = (x, z, h = 2.6, l = 0.55) => { box('gaLad', x - l / 2, x + l / 2, 0, h, z - l / 2, z + l / 2); box('gaBla', x - l / 2 - 0.07, x + l / 2 + 0.07, h, h + 0.14, z - l / 2 - 0.07, z + l / 2 + 0.07); };
  // portón de reja de dos hojas entre x0 y x1
  function porton(x0, x1, z = 0, h = 2.1) {
    const med = (x0 + x1) / 2;
    for (const [a, b] of [[x0, med - 0.03], [med + 0.03, x1]]) {
      for (const y of [0.12, 0.95, h - 0.12]) box('gaHie', a, b, y, y + 0.06, z - 0.025, z + 0.025);
      for (const x of [a, b - 0.06]) box('gaHie', x, x + 0.06, 0.08, h, z - 0.03, z + 0.03);
      const n = Math.max(2, Math.round((b - a) / 0.16)); for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; box('gaHie', x - 0.012, x + 0.012, 0.15, h + 0.08, z - 0.012, z + 0.012); }
    }
  }
  // muro de ladrillo con columnas y zócalo de hormigón
  function muro(x0, x1, z, h = 2.3) {
    box('gaLad', x0, x1, 0.25, h, z - 0.08, z + 0.08); box('gaHor', x0, x1, 0, 0.27, z - 0.12, z + 0.12); box('gaHor', x0, x1, h, h + 0.08, z - 0.11, z + 0.11);
    const n = Math.max(1, Math.round((x1 - x0) / 3)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; box('gaHor', x - 0.1, x + 0.1, 0, h, z - 0.12, z + 0.12, { notop: true }); }
  }
  // cartel de la garita de Guido: rojo con el escudo y franja azul
  function cartel(x, y, z, w, h) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d'), H = c.height, t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const pinta = logo => { g.fillStyle = '#C22A2E'; g.fillRect(0, 0, 1024, H); g.fillStyle = '#25306B'; g.fillRect(0, H * 0.76, 1024, H * 0.24);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (logo) { const k = Math.min(H * 0.62 / logo.height, 900 / logo.width); g.drawImage(logo, 512 - logo.width * k / 2, H * 0.38 - logo.height * k / 2, logo.width * k, logo.height * k); }
      else { g.font = '700 104px Georgia, serif'; g.fillText('St George’s College', 512, H * 0.4); }
      g.font = '600 40px Asap, Arial, sans-serif'; g.fillText('Guido 800, Quilmes  ·  www.stgeorges.edu.ar', 512, H * 0.88); t.needsUpdate = true; };
    pinta(null);
    const im = new Image(); im.onload = () => pinta(im); im.src = new URL('../assets/logo-white.png', import.meta.url).href;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .6, name: 'gaCartel' }));
    m.position.set(x, y, z); m.rotation.y = Math.PI; m.receiveShadow = true; return m;
  }
  const out = [], sale = (obra, x, z, giro, extra) => { const s = new THREE.Group(), g = K.armar(s); s.remove(g); if (extra) g.add(extra); g.position.set(x, 0, z); g.rotation.y = giro; out.push({ obra, g }); };

  /* ---- Guido: garita del cartel al este del paso, garita chica al oeste, portón y paso de peatones entre las dos ---- */
  const GU = [-223.5, -28.3, 0.578];
  pilar(-2.75, 0); pilar(2.75, 0); porton(-2.45, 2.45);                              // portones donados por el OG Club (1966)
  sale('@1966', ...GU);
  garita(4.75, 7.25, -1.2, 3.0, -1);
  garita(-6.7, -3.2, -3.0, -0.6, 1);
  porton(3.05, 4.6, 0.6);                                                            // paso de peatones, retirado
  muro(7.3, 19.3, -1.1); muro(-3.2, -3.0, -0.3); muro(-14.7, -6.75, -0.5);
  sale('@2026', ...GU, cartel(6.0, 0.68, -1.29, 1.9, 1.05));

  /* ---- Garay (Gate 2): dos bocas, la isla en el medio y la garita al este ---- */
  const GY = [98.3, 81, 0.599 + Math.PI];
  pilar(9.3, 0.1); pilar(0, 0.1); pilar(-7.0, 0.1);
  porton(0.3, 9.0, 0.1); porton(-6.7, -0.3, 0.1);
  garita(-10.1, -7.5, 0.0, 2.7, 1);
  sale('@2026', ...GY);

  /* ---- Belgrano: portón donde la calle llega al camino interno; garita enfrente, junto a la playa del Kinder ---- */
  const BE = [-322.7, 192.3, 0.597];
  pilar(-3.3, 0); pilar(4.2, 0); porton(-3.0, 3.9);
  garita(4.6, 7.1, 11.8, 14.3, -1);
  sale('@2026', ...BE);
  return out;
}
