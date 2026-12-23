// Entorno de North: galerías techadas (Covered Way), muro perimetral y alambrado, portones, garita de Mosconi, muro bajo con escalera
// del Georgian Hall, arcos de las canchas y casillas del hockey. Coordenadas en metros del mapa (x este, z sur, giro 0).
// Fuentes: plano CAD 2025 (trazas), satelital, fotos covered-way-2003/2008, hockey-aerea y hockey-noche, ogfield-arcos, y lo que
// ya había corregido Diego en diciembre (portón doble de chapa, garita blanca y verde, muro bajo con escalera de costado).
const S2 = Math.SQRT1_2;

// tramos del Covered Way: [desde, hasta, ancho]. El último es el ramal al estacionamiento.
export const GALERIAS = [
  [[-115.2, 98.2], [-138.6, 121.6], 3.4], [[-137.6, 122.3], [-143.4, 128.1], 2.8], [[-143.6, 128.4], [-143.6, 146.6], 3.4],
  [[-143.4, 145.4], [-94.6, 194.6], 3.9], [[-94, 190.6], [-46.2, 142.8], 3.4], [[-133.4, 158.6], [-157.2, 182.8], 3.0]];

export function crearGalerias(K, THREE) {
  const { M, V, pared, lbox, add } = K;
  M.cwChapa = new THREE.MeshStandardMaterial({ color: 0xBFC5C6, roughness: .55, metalness: .3, side: THREE.DoubleSide, name: 'cwChapa' });
  M.cwHor = new THREE.MeshStandardMaterial({ color: 0xD8D4C8, roughness: .9, side: THREE.DoubleSide, name: 'cwHor' });
  const hiedra = new THREE.MeshStandardMaterial({ color: 0x3E6B2E, roughness: 1, name: 'cwHiedra' }), geo = new THREE.IcosahedronGeometry(1, 0);
  for (const [a, b, w] of GALERIAS) {
    const e = pared(a[0], a[1], b[0], b[1]), L = e.L, h = 2.75, n = Math.max(1, Math.round(L / 3.2));
    lbox('cwChapa', e, -0.2, L + 0.2, h + 0.18, h + 0.24, -w / 2 - 0.25, w / 2 + 0.25);
    for (let u = 0.5; u < L; u += 0.8) lbox('cwChapa', e, u - 0.05, u + 0.05, h + 0.24, h + 0.29, -w / 2 - 0.25, w / 2 + 0.25);   // nervios de la chapa
    for (const s of [-1, 1]) lbox('cwHor', e, 0, L, h - 0.02, h + 0.18, s * (w / 2 - 0.2) - 0.07, s * (w / 2 - 0.2) + 0.07);         // vigas largas
    for (let i = 0; i <= n; i++) { const u = L * i / n;
      lbox('cwHor', e, u - 0.07, u + 0.07, h - 0.06, h + 0.16, -w / 2, w / 2);
      for (const s of [-1, 1]) { const d = s * (w / 2 - 0.2); lbox('cwHor', e, u - 0.09, u + 0.09, 0, h, d - 0.09, d + 0.09);
        if ((i + (s > 0 ? 1 : 0)) % 2 === 0) for (const y of [0.55, 1.35, 2.15]) { const p = K.lp(e, u, y, d), m = add(geo, hiedra, p.x, y, p.z); m.scale.set(0.34, 0.52, 0.34); m.rotation.y = i + y; } } }   // enredadera (foto 2008)
  }
}

// muro de ladrillo con pilares (sobre las calles) y alambrado; las líneas vienen en campus-north.geojson (k wall)
export function crearCerco(K, THREE, lineas, P) {
  const { M, pared, lbox, box } = K;
  M.ceLad = new THREE.MeshStandardMaterial({ map: K.texLadrillo(['#A9694C', '#B87A58', '#96573E', '#B06E50', '#8A4E39'], '#B9AFA0'), roughness: .92, side: THREE.DoubleSide, name: 'ceLad' });
  M.ceHie = new THREE.MeshStandardMaterial({ color: 0x7F8A86, roughness: .6, metalness: .3, side: THREE.DoubleSide, name: 'ceHie' });
  // se corta en los portones (principal, camiones y 25 de Mayo)
  const PORT = [[-199, 201, -205, 192], [166, 43, 179, 31], [-250.6, 125.6, -256.6, 116.6]];
  const enPorton = (x, z) => PORT.some(([a, b, c, d]) => { const dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a - t * dx, z - b - t * dz) < 1.2; });
  for (const f of lineas) { const r = f.geometry.coordinates.map(P), malla = !!f.properties.mesh, H = 2;
    for (let i = 0; i + 1 < r.length; i++) { const e = pared(r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]); if (e.L < 0.3 || enPorton((r[i][0] + r[i + 1][0]) / 2, (r[i][1] + r[i + 1][1]) / 2)) continue;
      const n = Math.max(1, Math.round(e.L / 3));
      if (malla) for (const y of [0.08, H / 2, H - 0.05]) lbox('ceHie', e, 0, e.L, y, y + 0.045, -0.02, 0.02);
      else { lbox('ceLad', e, 0, e.L, 0, H, -0.1, 0.1); lbox('stone', e, 0, e.L, H, H + 0.06, -0.13, 0.13); }
      for (let j = 0; j <= n; j++) { const p = K.lp(e, e.L * j / n, 0, 0), w = malla ? 0.04 : 0.2; box(malla ? 'ceHie' : 'ceLad', p.x - w, p.x + w, 0, malla ? H : H + 0.18, p.z - w, p.z + w); }
    } }
}

export function crearPortones(K, THREE) {
  const { M, V, pared, lbox, box, win, puerta, muro, contorno, losa, tubo } = K;
  const mat = (n, c, o = {}) => (M[n] = new THREE.MeshStandardMaterial({ color: c, roughness: .6, side: THREE.DoubleSide, name: n, ...o }));
  M.gnLad = M.ceLad || (M.gnLad = M.brick); mat('gnChapa', 0x4A5056, { metalness: .3 }); mat('gnBla', 0xF1EFEA, { roughness: .8 }); mat('gnVer', 0x2F5B45); mat('gnAma', 0xE8B520); mat('gnRojo', 0xC0272D); mat('gnAzul', 0x2B2A6B);
  const pilar = (x, z) => { box('gnLad', x - .4, x + .4, 0, 2.5, z - .4, z + .4); box('stone', x - .46, x + .46, 2.5, 2.65, z - .46, z + .46); };
  function hoja(e, u0, u1, d0 = -0.04) { lbox('gnChapa', e, u0, u1, 0.1, 2.2, d0, d0 + 0.08); for (const y of [0.2, 1.1, 2.0]) lbox('dark', e, u0, u1, y, y + 0.08, d0 - 0.03, d0 + 0.11); }
  // Mosconi: doble, de chapa gris, con una hoja abierta hacia adentro
  { const a = [-199.0, 201.0], b = [-205.0, 192.0], e = pared(a[0], a[1], b[0], b[1]), L = e.L; pilar(...a); pilar(...b);
    hoja(e, 0.45, L / 2); const p = K.lp(e, L - 0.45, 0, 0), q = K.lp(e, L - 0.45, 0, -L / 2 + 0.5); hoja(pared(p.x, p.z, q.x, q.z), 0, L / 2 - 0.5);
    for (const u of [L / 2 + 0.6, L - 1.2]) { const t = K.lp(e, u, 0, -0.9); tubo(V(t.x, 0, t.z), V(t.x, 0.9, t.z), 0.09, M.gnAma); } }
  // camiones, sobre Don Bosco: corredizo de chapa. 25 de Mayo: portón de reja (forma supuesta, sin foto)
  { const e = pared(166, 43, 179, 31); pilar(166, 43); pilar(179, 31); hoja(e, 0.45, e.L - 0.45); }
  { const e = pared(-250.6, 125.6, -256.6, 116.6); pilar(-250.6, 125.6); pilar(-256.6, 116.6); for (let u = 0.5; u < e.L / 2; u += 0.16) lbox('dark', e, u - .012, u + .012, 0.1, 2.05, -.012, .012); for (const y of [.12, 1, 1.95]) lbox('dark', e, 0.45, e.L / 2, y, y + .06, -.03, .03); }
  // garita (foto de Diego): blanca, zócalo y borde verdes, ventanas y cartel rojo y azul mirando al portón
  { const c = [-193.9, 203.9], u = [0.55, 0.835], v = [-0.835, 0.55], w = 1.35, q = (a, b) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b];
    const pts = [q(-w, w), q(w, w), q(w, -w), q(-w, -w)], W = contorno(pts), o = { frame: 'gnBla', reveal: 'gnBla', sash: false, sill: false, blinds: false, depth: .1 };
    const pv = W.map(x => ({ w: x, s: x.n.x * -0.83 + x.n.z * -0.55 })).sort((A, B) => B.s - A.s)[0].w;
    for (const x of W) { if (x === W[(W.indexOf(pv) + 2) % 4]) puerta(x, x.L / 2, 0.8, 2.05, 0, { key: 'gnBla', reveal: 'gnBla', depth: .08 }); else win(x, x.L / 2, 1.25, 1.5, 0.95, { ...o, grid: [2, 1] }); }
    for (const x of W) { muro('gnBla', x, 0, 2.6); lbox('gnVer', x, 0, x.L, 0.0, 0.25, 0, 0.04); lbox('gnVer', x, -.1, x.L + .1, 2.55, 2.8, 0, 0.1); }
    lbox('gnRojo', pv, .5, pv.L - .5, .5, 1.12, 0, .05); lbox('gnAzul', pv, .5, pv.L - .5, .34, .5, 0, .05); losa('gnBla', pts, 2.78); }
}

// muro bajo del Georgian Hall: desde la galería es bajo (1 m) y a mitad de camino se abre con una escalera que baja de costado
// hacia Admin Offices & Shop (Diego, 18/12)
export function crearMuroBajo(K) {
  const { pared, lbox } = K, a = [-58, 159.8], b = [-41.6, 143.6], e = pared(a[0], a[1], b[0], b[1]), L = e.L, h = 1, mid = L * 0.6, g0 = mid - 0.7, g1 = mid + 0.7;
  for (const [s0, s1] of [[0, g0], [g1, L]]) { lbox('ceLad', e, s0, s1, 0, h, -.12, .12); lbox('white', e, s0, s1, h, h + .08, -.16, .16); }
  for (const s of [g0, g1]) lbox('ceLad', e, s - .2, s + .2, 0, h + .15, -.2, .2);
  lbox('stone', e, g0, g1, 0, h - .1, .15, 1.35); for (let i = 0; i < 8; i++) lbox('stone', e, g0 - (i + 1) * .3, g0 - i * .3, 0, (h - .1) * (8 - i) / 9, .15, 1.35);
  for (let i = 0; i <= 8; i += 2) lbox('lead', e, g0 - i * .3 - .025, g0 - i * .3 + .025, 0, (h - .1) * (8 - Math.min(i, 7)) / 9 + .9, 1.29, 1.35);
}

// arcos, postes de rugby, casillas de suplentes y mástiles: solo en el campus de hoy
export function crearDetalles(K, THREE) {
  const { M, V, tubo, box, lbox, pared } = K;
  M.dnVer = new THREE.MeshStandardMaterial({ color: 0x1F5A3C, roughness: .7, side: THREE.DoubleSide, name: 'dnVer' });
  M.dnRed = new THREE.MeshStandardMaterial({ color: 0xF4F4F0, transparent: true, opacity: .28, side: THREE.DoubleSide, name: 'dnRed' });
  const T = (a, b, r = .06) => tubo(V(...a), V(...b), r, M.white, 6);
  // arco: centro de la línea de gol, dirección de la línea (u) y hacia adónde queda la red (n)
  function arco([x, z], u, n, w, h, prof) { const p = (s, y, d) => [x + u[0] * s + n[0] * d, y, z + u[1] * s + n[1] * d];
    T(p(-w / 2, 0, 0), p(-w / 2, h, 0)); T(p(w / 2, 0, 0), p(w / 2, h, 0)); T(p(-w / 2, h, 0), p(w / 2, h, 0));
    for (const s of [-w / 2, w / 2]) { T(p(s, h, 0), p(s, 0, prof), .03); T(p(s, 0, 0), p(s, 0, prof), .03); } T(p(-w / 2, 0, prof), p(w / 2, 0, prof), .03);
    K.face('dnRed', [V(...p(-w / 2, h, 0)), V(...p(w / 2, h, 0)), V(...p(w / 2, 0, prof)), V(...p(-w / 2, 0, prof))]); }
  const A = [S2, S2], B = [S2, -S2], neg = q => [-q[0], -q[1]];   // A = hacia el sudeste, B = hacia el noreste
  for (const [c, n] of [[[-16.6, 52.6], neg(A)], [[59.2, 125.6], A]]) { const [x, z] = c, u = B;   // rugby (plano): H de 5,6 m
    for (const s of [-2.8, 2.8]) T([x + u[0] * s, 0, z + u[1] * s], [x + u[0] * s, 8.5, z + u[1] * s], .08); T([x - u[0] * 2.8, 3, z - u[1] * 2.8], [x + u[0] * 2.8, 3, z + u[1] * 2.8], .07); void n; }
  arco([50, 14.4], B, neg(A), 7.32, 2.44, 2); arco([109, 73.8], B, A, 7.32, 2.44, 2);         // fútbol (marcas del plano, foto ogfield-arcos)
  arco([128.4, -59.6], B, neg(A), 3.66, 2.14, 1.2); arco([197.2, 7.8], B, A, 3.66, 2.14, 1.2);   // hockey
  for (const [x, z] of [[122.2, -22.8], [130.6, -14.4], [139, -6]]) { const e = pared(x - A[0] * 2.4, z - A[1] * 2.4, x + A[0] * 2.4, z + A[1] * 2.4);   // casillas verdes (foto hockey-aerea)
    lbox('dnVer', e, 0, 4.8, 2.05, 2.15, -.8, .9); lbox('dnVer', e, 0, 4.8, 0, 2.05, .8, .88); for (const u of [0, 4.72]) lbox('dnVer', e, u, u + .08, 0, 2.05, -.6, .88); lbox('white', e, .2, 4.6, .42, .48, .25, .7); }
  // mástiles del patio de la bandera (foto prep-fachada)
  for (const x of [-161.6, -160.2]) T([x, 0, 154.6], [x, 9.5, 154.6], .05);
}
