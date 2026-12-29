// Entorno de North: galerías techadas (Covered Way), muro perimetral y alambrado, portones, garita de Mosconi, muro bajo con escalera
// del Georgian Hall, arcos de las canchas y casillas del hockey. Coordenadas en metros del mapa (x este, z sur, giro 0).
// Fuentes: plano CAD 2025 (trazas), satelital, fotos covered-way-2003/2008, hockey-aerea y hockey-noche, ogfield-arcos, y lo que
// ya había corregido Diego en diciembre (portón doble de chapa, garita blanca y verde, muro bajo con escalera de costado).
const S2 = Math.SQRT1_2;

// tramos del Covered Way: [desde, hasta, ancho]. El último es el ramal al estacionamiento.
// 23/12: corridos a la traza del plano 2025 (capa PERGOLA): los muros del Kinder y del Prep quedan al costado del pasillo, no lo cruzan.
export const GALERIAS = [
  [[-112.9, 99.4], [-144.1, 130.6], 3.4], [[-144.1, 129.9], [-144.1, 146.2], 3.4],
  [[-143.4, 145.4], [-94.6, 194.6], 3.9], [[-94.3, 190.3], [-46.8, 142.8], 3.4], [[-132.6, 159.6], [-157, 184], 3.0]];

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
  const PORT = [[-199, 201, -205, 192], [166, 43, 179, 31], [-250.6, 125.6, -256.6, 116.6], [-268, 49.6, -230, 44.1]];   // el último: la calle interna que comunica con el Village (satelital)
  // tramos libres de un lado del cerco: se le sacan los vanos de los portones (recorte cada 10 cm, hasta 2,5 m de la línea del portón)
  const enPorton = (x, z) => PORT.some(([a, b, c, d]) => { const dx = c - a, dz = d - b, L = Math.hypot(dx, dz), t = ((x - a) * dx + (z - b) * dz) / L, n = Math.abs((x - a) * dz - (z - b) * dx) / L; return t > -0.1 && t < L + 0.1 && n < 2.5; });
  const libres = e => { const out = [], n = Math.ceil(e.L / 0.1); let ini = null; for (let i = 0; i <= n; i++) { const u = Math.min(e.L, i * 0.1), p = K.lp(e, u, 0, 0), ok = !enPorton(p.x, p.z); if (ok && ini === null) ini = u; if ((!ok || i === n) && ini !== null) { if (u - ini > 0.3) out.push([ini, u]); ini = null; } } return out; };
  for (const f of lineas) { const r = f.geometry.coordinates.map(P), malla = !!f.properties.mesh, H = 2;
    for (let i = 0; i + 1 < r.length; i++) { const e0 = pared(r[i][0], r[i][1], r[i + 1][0], r[i + 1][1]); if (e0.L < 0.3) continue; for (const [ua, ub] of libres(e0)) { const A = K.lp(e0, ua, 0, 0), B = K.lp(e0, ub, 0, 0), e = pared(A.x, A.z, B.x, B.z);
      const n = Math.max(1, Math.round(e.L / 3));
      if (malla) for (const y of [0.08, H / 2, H - 0.05]) lbox('ceHie', e, 0, e.L, y, y + 0.045, -0.02, 0.02);
      else { lbox('ceLad', e, 0, e.L, 0, H, -0.1, 0.1); lbox('stone', e, 0, e.L, H, H + 0.06, -0.13, 0.13); }
      for (let j = 0; j <= n; j++) { const p = K.lp(e, e.L * j / n, 0, 0), w = malla ? 0.04 : 0.2; box(malla ? 'ceHie' : 'ceLad', p.x - w, p.x + w, 0, malla ? H : H + 0.18, p.z - w, p.z + w); }
    } } }
}

export function crearPortones(K, THREE) {
  const { M, V, pared, lbox, box, win, puerta, muro, contorno, losa, tubo } = K;
  const mat = (n, c, o = {}) => (M[n] = new THREE.MeshStandardMaterial({ color: c, roughness: .6, side: THREE.DoubleSide, name: n, ...o }));
  M.gnLad = M.ceLad || (M.gnLad = M.brick); mat('gnChapa', 0x4A5056, { metalness: .3 }); mat('gnBla', 0xF1EFEA, { roughness: .8 }); mat('gnVer', 0x2F5B45); mat('gnAma', 0xE8B520); mat('gnRojo', 0xC0272D); mat('gnAzul', 0x2B2A6B);
  const pilar = (x, z) => { box('gnLad', x - .4, x + .4, 0, 2.5, z - .4, z + .4); box('stone', x - .46, x + .46, 2.5, 2.65, z - .46, z + .46); };
  function hoja(e, u0, u1, d0 = -0.04) { lbox('gnChapa', e, u0, u1, 0.1, 2.2, d0, d0 + 0.08); for (const y of [0.2, 1.1, 2.0]) lbox('dark', e, u0, u1, y, y + 0.08, d0 - 0.03, d0 + 0.11); }
  // Mosconi: doble, de chapa gris, con una hoja abierta hacia adentro
  { const a = [-199.0, 201.0], b = [-205.0, 192.0], e = pared(a[0], a[1], b[0], b[1]), L = e.L; pilar(...a); pilar(...b);
    hoja(e, 0.45, L / 2); const p = K.lp(e, L - 0.45, 0, 0), q = K.lp(e, L - 0.45, 0, L / 2 - 0.5); hoja(pared(p.x, p.z, q.x, q.z), 0, L / 2 - 0.5);
    for (const u of [L / 2 + 0.6, L - 1.2]) { const t = K.lp(e, u, 0, 0.9); tubo(V(t.x, 0, t.z), V(t.x, 0.9, t.z), 0.09, M.gnAma); } }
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

// muro bajo del Georgian Hall (plano 2025): de la galería se pasa por un corte a un descanso, y la escalera baja de costado hacia el
// noreste, en una caja de muro en L. Al pie arranca el camino de losetas al Sports Hall. El terreno de la app es plano: del lado de la
// galería tres escalones suben al descanso (supuesto del modelo; en la realidad la galería está más alta que el jardín).
export function crearMuroBajo(K) {
  const { pared, lbox, box, tubo, V } = K, e = pared(-57.6, 158.4, -41.4, 142.2), L = e.L, h = 1, g0 = 6.9, g1 = 9.4, D = .72, B = 2.9, n = 7, pie = 14.2;   // e.n mira hacia la galería (noroeste) o al jardín según el signo
  const s = e.n.x > 0 ? 1 : -1, bx = (k, u0, u1, y0, y1, d0, d1) => lbox(k, e, u0, u1, y0, y1, Math.min(s * d0, s * d1), Math.max(s * d0, s * d1));   // d positivo = hacia el jardín
  const bajo = (u0, u1, d0, d1) => { bx('ceLad', u0, u1, 0, h, d0, d1); bx('white', u0 - .04, u1 + .04, h, h + .08, d0 - .04, d1 + .04); };
  bajo(0, g0, -.12, .12); bajo(g1, L, -.12, .12); bajo(g0 - .24, g0, .12, B + .24); bajo(g0, pie - .6, B, B + .24);
  for (const u of [g0, g1]) bx('ceLad', u - .2, u + .2, 0, h + .15, -.2, .2);
  bx('stone', g0, g1, 0, D, -.12, B); for (let i = 0; i < 3; i++) bx('stone', g0 + .2, g1 - .2, 0, D * (3 - i) / 4, -.12 - (i + 1) * .33, -.12 - i * .33);
  const p = (pie - g1) / n; for (let i = 0; i < n; i++) bx('stone', g1 + i * p, g1 + (i + 1) * p, 0, D * (n - i) / (n + 1), .12, B);
  const q = (u, y) => { const v = K.lp(e, u, 0, s * 1.5); return V(v.x, y, v.z); }; tubo(q(g1, D + .9), q(pie, .9), .03, 'lead', 6); for (let i = 0; i <= 4; i++) { const u = g1 + (pie - g1) * i / 4, y = D * (1 - i / 4); tubo(q(u, y), q(u, y + .9), .025, 'lead', 6); } void box;
}

// pérgolas (capa PERGOLA del plano 2025): la del frente del Prep (caños blancos con enredadera y cuatro bancos, foto) y la del Kinder
export function crearPergolas(K, THREE) {
  const { M, V, lbox, pared, tubo, add } = K;
  M.peBla = new THREE.MeshStandardMaterial({ color: 0xE9ECE6, roughness: .6, side: THREE.DoubleSide, name: 'peBla' }); M.peMad = new THREE.MeshStandardMaterial({ color: 0x8A5A3A, roughness: .85, side: THREE.DoubleSide, name: 'peMad' });
  M.peBanco = new THREE.MeshStandardMaterial({ color: 0x4E6A63, roughness: .8, side: THREE.DoubleSide, name: 'peBanco' });
  const hoja = [0x4F7F33, 0x6A9A3C, 0x3F6E2C].map((c, i) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true, name: 'peHoja' + i })), geo = new THREE.IcosahedronGeometry(1, 0);
  // eje de la pérgola (de entrada a entrada), ancho, cantidad de pórticos, alto
  function pergola([x0, z0], [x1, z1], w, n, h, k, r, denso, claro = 0) {   // claro: ancho del medio sin enredadera (se ve el camino)
    const e = pared(x0, z0, x1, z1), L = e.L;
    for (let i = 0; i < n; i++) { const u = L * i / (n - 1); for (const d of [-w / 2, w / 2]) lbox(k, e, u - r, u + r, 0, h, d - r, d + r); lbox(k, e, u - r * .8, u + r * .8, h, h + .14, -w / 2 - .35, w / 2 + .35); }
    for (const d of [-w / 2, -w / 6, w / 6, w / 2]) lbox(k, e, -.35, L + .35, h + .14, h + .24, d - r * .7, d + r * .7);
    for (let u = .2; u < L; u += denso) for (let d = -w / 2; d <= w / 2 + .01; d += denso) { if (Math.abs(d) < claro / 2) continue; const q = K.lp(e, u + K.R(-.25, .25), 0, d + K.R(-.25, .25)), m = add(geo, hoja[(K.rnd() * 3) | 0], q.x, h + .32 + K.R(-.06, .12), q.z); m.scale.set(denso * .72, .26, denso * .72); m.rotation.y = K.R(0, 3); }
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) if ((i + (s > 0)) % 2) { const q = K.lp(e, L * i / (n - 1), 0, s * w / 2); for (const y of [.5, 1.3, 2.1]) { const m = add(geo, hoja[i % 3], q.x, y, q.z); m.scale.set(.26, .5, .26); } }
    return e;
  }
  const e = pergola([-173.2, 171.3], [-173.2, 177.3], 4.7, 4, 2.9, 'peBla', .08, .82, 3.1);
  for (const u of [1.0, 4.9]) for (const s of [-1, 1]) { for (let j = 0; j < 4; j++) lbox('peBanco', e, u - .9, u + .9, .42, .46, s * (1.45 + j * .12) - .045, s * (1.45 + j * .12) + .045); for (const y of [.58, .7, .82]) lbox('peBanco', e, u - .9, u + .9, y, y + .08, s * 1.93 - .02, s * 1.93 + .02);
    for (const v of [-.8, .8]) { const a = K.lp(e, u + v, 0, s * 1.42), b = K.lp(e, u + v, .9, s * 1.95); tubo(V(a.x, 0, a.z), V(a.x, .42, a.z), .02, 'dark', 5); tubo(V(b.x, 0, b.z), V(b.x, .9, b.z), .02, 'dark', 5); } }
  pergola([-144.35, 95.95], [-151.1, 100.2], 3, 5, 2.6, 'peMad', .09, .8);   // Kinder: cinco pórticos de madera como en el plano; corridos a la entrada roja de hoy (Diego, 23/12)
}

// Butterfly Garden de North, al sur del College (anuario 2022 y fotos del lugar; bordes exactos supuestos): canteros con flores, sendero
// de lajas, arco blanco, bancos y el invernadero de media sombra que se ve en el satelital
export function crearButterfly(K, THREE) {
  const { M, V, pared, lbox, box, tubo, add } = K, mt = (n, c, o = {}) => (M[n] = new THREE.MeshStandardMaterial({ color: c, roughness: .95, side: THREE.DoubleSide, name: n, ...o }));
  mt('bgTierra', 0x5B4634); mt('bgMad', 0x9A7248); mt('bgRed', 0x2F6B4A, { transparent: true, opacity: .82 });
  const flor = { lav: mt('bgLav', 0x7A5FB0, { flatShading: true }), ama: mt('bgAma', 0xE8B92E, { flatShading: true }), sal: mt('bgSal', 0xC2406B, { flatShading: true }), ver: mt('bgVer', 0x5B8A3E, { flatShading: true }), iri: mt('bgIri', 0x4E7A4A, { flatShading: true }) }, geo = new THREE.IcosahedronGeometry(1, 0), hoja = new THREE.ConeGeometry(.5, 1, 5);
  // canteros a los dos lados del sendero (corrido al este del camino de hormigón: Diego, 23/12)
  const e = pared(-88.6, 248.3, -85.7, 259.9);
  for (const [u0, u1, d0, d1, C] of [[.4, 5.2, 1.0, 2.9, ['lav', 'lav', 'ver']], [6.4, 11.4, 1.0, 2.9, ['ama', 'ver', 'ama']], [.4, 5.2, -2.9, -1.0, ['sal', 'ver', 'iri']], [6.4, 11.4, -2.9, -1.0, ['lav', 'ama', 'iri']]]) {
    lbox('bgTierra', e, u0, u1, 0, .14, d0, d1); for (const [a, b, c, d] of [[u0, u1, d0 - .08, d0], [u0, u1, d1, d1 + .08], [u0 - .08, u0, d0 - .08, d1 + .08], [u1, u1 + .08, d0 - .08, d1 + .08]]) lbox('stone', e, a, b, 0, .2, c, d);
    for (let u = u0 + .35; u < u1 - .2; u += .62) for (let d = d0 + .35; d < d1 - .2; d += .6) { const t = C[(K.rnd() * C.length) | 0], q = K.lp(e, u + K.R(-.12, .12), 0, d + K.R(-.12, .12)), r = K.R(.24, .36);
      if (t === 'iri') { const m = add(hoja, flor.iri, q.x, .5, q.z); m.scale.set(.5, .8, .5); } else { const v = add(geo, flor.ver, q.x, .28, q.z); v.scale.set(r, r * .8, r); if (t !== 'ver') { const m = add(geo, flor[t], q.x, .28 + r * .75, q.z); m.scale.set(r * .8, r * .55, r * .8); } } } }
  // arco blanco en la entrada del sendero
  { const N = 10, P = t => { const a = Math.PI * t / N, q = K.lp(e, -.1, 0, -Math.cos(a) * .95); return V(q.x, 1.5 + Math.sin(a) * .9, q.z); }; for (let i = 0; i < N; i++) tubo(P(i), P(i + 1), .04, 'white', 6); for (const i of [0, N]) { const p = P(i); tubo(V(p.x, 0, p.z), p, .04, 'white', 6); } }
  // mesa con cuatro sillones de madera de respaldo redondeado y un banco verde de listones, al lado del sendero (fotos de Diego, 23/12)
  { const c = { x: -82.4, z: 245.6 }, eje = a => [Math.cos(a), Math.sin(a)]; box('bgMad', c.x - .7, c.x + .7, .56, .62, c.z - .7, c.z + .7); for (const [a, b] of [[-.55, -.55], [.55, -.55], [.55, .55], [-.55, .55]]) box('bgMad', c.x + a - .05, c.x + a + .05, 0, .56, c.z + b - .05, c.z + b + .05);
    for (const a of [.4, 1.7, 2.9]) { const [dx, dz] = eje(a), q = pared(c.x + dx * 1.6 - dz * .45, c.z + dz * 1.6 + dx * .45, c.x + dx * 1.6 + dz * .45, c.z + dz * 1.6 - dx * .45), s = Math.sign(q.n.x * dx + q.n.z * dz) || 1, L = (k, u0, u1, y0, y1, d0, d1) => lbox(k, q, u0, u1, y0, y1, Math.min(s * d0, s * d1), Math.max(s * d0, s * d1));
      L('bgMad', 0, q.L, .34, .4, -.35, .3); for (const u of [0, q.L - .08]) { L('bgMad', u, u + .08, 0, .6, -.35, .35); L('bgMad', u - .04, u + .12, .6, .65, -.4, .35); } const n = 5; for (let i = 0; i < n; i++) { const u = q.L * i / n, t = Math.abs(i - 2); L('bgMad', u + .01, u + q.L / n - .01, .4, 1.2 - t * t * .07, .3, .35); } }
    const [dx, dz] = eje(4.5), g = pared(c.x + dx * 1.7 - dz * .85, c.z + dz * 1.7 + dx * .85, c.x + dx * 1.7 + dz * .85, c.z + dz * 1.7 - dx * .85), s = Math.sign(g.n.x * dx + g.n.z * dz) || 1; mt('bgBan', 0x2E6B4F); for (let j = 0; j < 4; j++) { const d = s * (-.2 + j * .13); lbox('bgBan', g, 0, g.L, .42, .46, d - .05, d + .05); lbox('bgBan', g, 0, g.L, .54 + j * .11, .62 + j * .11, s * .36 - .02, s * .36 + .02); } for (const u of [.15, g.L - .2]) lbox('dark', g, u, u + .05, 0, .95, s > 0 ? -.2 : -.38, s > 0 ? .38 : .2); }
  // bancos de madera al final del sendero
  for (const [u, d] of [[12.6, 2.2], [12.6, -2.2]]) { lbox('bgMad', e, u - .25, u + .25, .4, .47, d - .8, d + .8); lbox('bgMad', e, u + .2, u + .27, .47, .9, d - .8, d + .8); for (const s of [-.65, .65]) lbox('bgMad', e, u - .2, u + .2, 0, .4, d + s - .05, d + s + .05); }
  // invernadero: medio cilindro todo verde (Diego, 23/12; satelital: unos 4,4 x 9 m)
  { const g = pared(-81.6, 251.2, -76.2, 258.4), R = 2.2, N = 10, q = (u, t) => { const a = Math.PI * t / N, p = K.lp(g, u, 0, -Math.cos(a) * R); return V(p.x, Math.sin(a) * 2.5, p.z); };
    for (let i = 0; i < N; i++) K.face('bgRed', [q(0, i), q(g.L, i), q(g.L, i + 1), q(0, i + 1)]);
    for (let u = 0; u <= g.L + .01; u += g.L / 5) for (let i = 0; i < N; i++) tubo(q(u, i), q(u, i + 1), .03, 'white', 5);
    lbox('bgMad', g, 1.2, g.L - 1.2, .75, .82, -1.7, -.9); lbox('bgMad', g, 1.2, g.L - 1.2, .75, .82, .9, 1.7); } void box;
}

// redes de cricket ("Nets Cricket" en el plano de enero de 2025, satelital y foto aérea): tres calles en una jaula de caños negros con
// red y techo de red; al lado, los postes blancos de punta amarilla y las barandas del estacionamiento
export function crearNets(K, THREE) {
  const { M, V, tubo, lbox, pared, face } = K;
  { const s = 64, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.strokeStyle = 'rgba(238,240,236,.95)'; g.lineWidth = 2.2; for (let i = 0; i <= s; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.m = 1;
    M.ntRed = new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide, name: 'ntRed' }); }
  M.ntCano = new THREE.MeshStandardMaterial({ color: 0x1E2022, roughness: .6, name: 'ntCano' }); M.ntAma = new THREE.MeshStandardMaterial({ color: 0xE9C21E, roughness: .7, name: 'ntAma' });
  const O = [10, 138.9], a = [6.6, -6], b = [5.9, 6], H = 3.5, p = (s, t, y) => V(O[0] + a[0] * s + b[0] * t, y, O[1] + a[1] * s + b[1] * t);
  for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) tubo(p(i / 3, j / 3, 0), p(i / 3, j / 3, H), .05, 'ntCano', 6);
  for (let i = 0; i <= 3; i++) { tubo(p(i / 3, 0, H), p(i / 3, 1, H), .04, 'ntCano', 5); tubo(p(0, i / 3, H), p(1, i / 3, H), .04, 'ntCano', 5); }
  for (let j = 0; j <= 3; j++) { face('ntRed', [p(0, j / 3, 0), p(1, j / 3, 0), p(1, j / 3, H), p(0, j / 3, H)]); tubo(p(0, j / 3, 1.7), p(1, j / 3, 1.7), .03, 'ntCano', 5); }
  face('ntRed', [p(0, 0, 0), p(0, 1, 0), p(0, 1, H), p(0, 0, H)]); face('ntRed', [p(0, 0, H), p(1, 0, H), p(1, 1, H), p(0, 1, H)]);
  const w = pared(7.8, 138.9, 16.3, 146.5); lbox('white', w, 0, w.L, 0, .2, -.1, .1);
  for (let u = .2; u < w.L; u += 1.55) { const q = K.lp(w, u, 0, 0); tubo(V(q.x, 0, q.z), V(q.x, .85, q.z), .06, 'white', 6); tubo(V(q.x, .85, q.z), V(q.x, 1, q.z), .062, 'ntAma', 6); }
  for (const [x0, z0, x1, z1] of [[22.6, 139.7, 23.7, 141.6], [24.1, 142.3, 25.2, 144.2]]) { for (const y of [.55, 1]) tubo(V(x0, y, z0), V(x1, y, z1), .04, 'white', 6); for (const [x, z] of [[x0, z0], [x1, z1]]) tubo(V(x, 0, z), V(x, 1, z), .04, 'white', 6); }
}

// The Georgian Community Centre (en proyecto, 2026-2027): planta y medidas de la presentación de diciembre de 2026 (28 x 8 m, módulos de 4 m, contra el
// ala norte del Georgian Hall) y volumen de los dos renders. Abajo, salón vidriado con paños blancos acanalados y comedor cubierto; arriba, sala de madera y terraza con baranda; en la punta,
// la escalera con listones. Supuestos: alturas y retiro de la planta alta (salen de los renders). Está oculto hasta tocar el cartel.
export function crearProyecto(K, THREE) {
  const { M, V, box, face, tubo, add } = K;
  M.ccMad = new THREE.MeshStandardMaterial({ color: 0xB98B57, roughness: .8, side: THREE.DoubleSide, name: 'ccMad' }); M.ccDeck = new THREE.MeshStandardMaterial({ color: 0x9A7456, roughness: .85, side: THREE.DoubleSide, name: 'ccDeck' });
  { const s = 128, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.fillStyle = '#EDEEEA'; g.fillRect(0, 0, s, s); for (let i = 0; i < s; i += 16) { g.fillStyle = 'rgba(90,95,95,.38)'; g.fillRect(i, 0, 2.5, s); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(i + 3, 0, 3, s); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.m = 1.2; M.ccBla = new THREE.MeshStandardMaterial({ map: t, roughness: .7, side: THREE.DoubleSide, name: 'ccBla' }); }
  M.ccVid = new THREE.MeshStandardMaterial({ color: 0x2A3A40, roughness: .12, metalness: .3, side: THREE.DoubleSide, name: 'ccVid' }); M.ccTecho = new THREE.MeshStandardMaterial({ color: 0x5C6266, roughness: .6, side: THREE.DoubleSide, name: 'ccTecho' });
  M.ccPiso = new THREE.MeshStandardMaterial({ map: K.TX.concrete, roughness: .95, side: THREE.DoubleSide, name: 'ccPiso' });
  const x0 = -36.3, xs = -16.3, x1 = -4.45, z0 = 121.3, z1 = 129.15, D = 3.1;
  box('ccPiso', x0 - .8, x1 + 2.4, 0, .1, z0 - 1.9, z1); box('ccPiso', -19, x1 + 2.4, 0, .08, z0 - 3.4, z0 - 1.9);                                                      // solado
  // paño con poste, zócalo blanco y vidrio, a lo largo de x (cara norte) o de z (caras oeste y este)
  const poste = (x, z, a, b) => box('ccMad', x - .1, x + .1, a, b, z - .1, z + .1);
  const N = 10, px = (xs - x0) / N;
  for (let i = 0; i <= N; i++) poste(x0 + px * i, z0, .1, D);
  for (let i = 0; i < N; i++) { const a = x0 + px * i + .1, b = a + px - .2, alto = i === 6 || i === 7 ? .1 : 1.0; if (alto > .5) box('ccBla', a, b, .1, alto, z0 - .04, z0 + .04); box('ccVid', a, b, alto, 2.55, z0 - .02, z0 + .02); box('ccMad', a, b, 2.55, 2.75, z0 - .05, z0 + .05); box('ccMad', (a + b) / 2 - .03, (a + b) / 2 + .03, alto, 2.55, z0 - .05, z0 + .05); box('ccMad', a, b, alto, alto + .08, z0 - .06, z0 + .06); }
  for (let i = 0; i <= 5; i++) poste(x0, z0 + (z1 - z0) * i / 5, .1, D);
  for (let i = 0; i < 5; i++) { const a = z0 + (z1 - z0) * i / 5 + .1, b = a + (z1 - z0) / 5 - .2; if (i > 1) box('ccBla', x0 - .04, x0 + .04, .1, 2.75, a, b); else { box('ccBla', x0 - .04, x0 + .04, .1, 1, a, b); box('ccVid', x0 - .02, x0 + .02, 1, 2.75, a, b); box('ccMad', x0 - .05, x0 + .05, 1, 1.08, a, b); } }
  box('ccVid', xs - .03, xs + .03, .1, 2.75, z0, z1); for (let z = z0; z < z1; z += 1.6) poste(xs, z, .1, D);
  for (const [x, z] of [[-12.35, z0], [-8.4, z0], [x1, z0], [-12.35, 125.3], [-8.4, 125.3]]) poste(x, z, .1, D);                                   // comedor cubierto, abierto
  for (const [x, z] of [[-6.2, 123.3], [-8.4, 123.5], [-10.5, 123.3], [-12.6, 123.5], [-6.3, 120.6], [-10.4, 120.6]]) { box('ccDeck', x - .6, x + .6, .78, .84, z - .4, z + .4); box('ccDeck', x - .06, x + .06, .1, .78, z - .06, z + .06); for (const s of [-1, 1]) { box('ccDeck', x - .22, x + .22, .5, .55, z + s * .75 - .2, z + s * .75 + .2); box('ccDeck', x - .22, x + .22, .55, .98, z + s * .95 - .03, z + s * .95 + .03); box('ccDeck', x - .2, x + .2, .1, .5, z + s * .75 - .02, z + s * .75 + .02); } }
  // losa y terraza con baranda: paños blancos alternados y pasamanos de madera
  box('ccDeck', x0 - .7, x1 + .3, D, D + .16, z0 - .7, z1); box('ccTecho', x0 - .78, x1 + .38, D - .12, D + .08, z0 - .78, z0 - .7); box('ccTecho', x0 - .78, x0 - .7, D - .12, D + .08, z0 - .78, z1); box('ccMad', x0 - .1, x1 + .1, D - .25, D, z0 - .08, z0 + .08);
  for (let x = x0 + .1; x < x1 - .4; x += 2.3) { box('ccBla', x, x + .8, D + .2, D + 1, z0 - .03, z0 + .03); box('ccVid', x + .8, x + 2.3 > x1 ? x1 : x + 2.3, D + .95, D + .98, z0 - .01, z0 + .01); } for (let z = z0 + 1; z < z1 - 1; z += 2.4) box('ccBla', x0 - .03, x0 + .03, D + .2, D + 1, z, z + .8);
  box('ccMad', x0 - .06, x1, D + 1, D + 1.08, z0 - .07, z0 + .07); box('ccMad', x0 - .07, x0 + .07, D + 1, D + 1.08, z0, z1);
  // planta alta: sala de madera y vidrio, costado blanco y techo de una pendiente
  const a0 = -30.5, b0 = 122.5, Y = D + .16, T0 = 6.72, T1 = 7.05, n = 13, q = (x1 - a0) / n;
  for (let i = 0; i <= n; i++) { poste(a0 + q * i, b0, Y, T0); box('ccMad', a0 + q * i - .06, a0 + q * i + .06, T0 - .25, T0 - .02, b0 - 1.1, b0 + .6); }
  for (let i = 0; i < n; i++) { const a = a0 + q * i + .1, b = a + q - .2; box('ccVid', a, b, Y, T0 - .35, b0 - .02, b0 + .02); for (const y of [Y, Y + 1, T0 - .4]) box('ccMad', a, b, y, y + .1, b0 - .05, b0 + .05); }
  face('ccBla', [V(a0, Y, z1), V(a0, Y, b0), V(a0, T0, b0), V(a0, T1, z1)]);
  { const P = [V(a0 - .4, T0 - .06, b0 - 1.2), V(a0 - .4, T1, z1), V(x1 + 2.3, T1, z1), V(x1 + 2.3, T0 - .06, b0 - 1.2)], u = v => v.clone().add(V(0, .18, 0)); face('ccTecho', P.map(u)); face('ccMad', [...P].reverse()); P.forEach((v, i) => { const w = P[(i + 1) % 4]; face('ccTecho', [v, w, u(w), u(v)]); }); }
  // punta este: escalera detrás de listones verticales
  const xe = x1 + 2.25, ze = 124.6; for (let z = ze; z <= z1; z += .24) box('ccMad', xe - .05, xe + .05, .1, z < 127.4 ? 6.6 : 3, z - .05, z + .05); for (let x = x1; x <= xe; x += .24) box('ccMad', x - .05, x + .05, .1, 4.3, ze - .05, ze + .05);
  box('ccMad', x1, xe + .1, D - .1, D + .25, ze - .1, z1); for (const z of [ze, 127.4, z1 - .1]) box('ccMad', xe - .1, xe + .1, .1, 6.7, z - .1, z + .1);
  box('ccMad', -7.9, x1 - .3, .1, 1.15, 126.2, 126.9); box('ccDeck', -8, x1 - .2, 1.15, 1.22, 126.1, 127);                 // barra de la parrilla
  // canteros del frente
  box('ccDeck', -37, -29.4, .1, .5, z0 - 3.7, z0 - 2.9); box('ccBla', x1 - .3, x1 + 1.8, .1, .6, z0 - 3.4, z0 - 1.2);
  for (const [a, b] of [[-35.3, -30.2], [-4.6, -2.8]]) { box('ccDeck', a, b, .1, .55, z0 - 2.9, z0 - 1.9); for (let x = a + .4; x < b; x += .6) { const m = add(new THREE.IcosahedronGeometry(1, 0), M.bgVer || 'white', x, .68, z0 - 2.4); m.scale.set(.34, .3, .34); } } void tubo;
}

// zona del OG Pavilion (lado del Village): arcos de la cancha de los Old Georgians y redes de las cuatro canchas de tenis
export function crearZonaOG(K, THREE, arco) {
  const { M, lbox, pared } = K; if (!M.ceHie) M.ceHie = new THREE.MeshStandardMaterial({ color: 0x7F8A86, roughness: .6, metalness: .3, side: THREE.DoubleSide, name: 'ceHie' });
  const w = [.8335, -.5525], n = [.5525, .8335]; arco([-352, -72.7], w, n, 7.32, 2.44, 2); arco([-401.9, -148], w, [-n[0], -n[1]], 7.32, 2.44, 2);
  const O = [-327.7, 8.5], a = [.7996, -.6005], b = [.6005, .7996], p = (s, t) => [O[0] + a[0] * s + b[0] * t, O[1] + a[1] * s + b[1] * t], A = 48.4, B = 35.4;
  for (let i = 0; i < 4; i++) { const c = A / 4 * (i + .5), r = pared(...p(c - 6, B / 2), ...p(c + 6, B / 2)); lbox('dnRed', r, .2, 11.8, .05, .95, -.01, .01); lbox('white', r, .2, 11.8, .92, .98, -.02, .02); for (const u of [.2, 11.8]) lbox('dark', r, u - .05, u + .05, 0, 1.05, -.05, .05); }
  for (const [q, r] of [[p(0, 0), p(A, 0)], [p(A, 0), p(A, B)], [p(A, B), p(0, B)], [p(0, B), p(0, 0)]]) { const e = pared(...q, ...r); for (const y of [.05, 1.5, 2.95]) lbox('ceHie', e, 0, e.L, y, y + .04, -.02, .02); for (let u = 0; u <= e.L; u += 3) lbox('ceHie', e, u - .03, u + .03, 0, 3, -.03, .03); }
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
  for (const [c, n] of [[[-16.5, 52], neg(A)], [[54.3, 122.8], A]]) { const [x, z] = c, u = B;   // rugby (plano): H de 5,6 m
    for (const s of [-2.8, 2.8]) T([x + u[0] * s, 0, z + u[1] * s], [x + u[0] * s, 8.5, z + u[1] * s], .08); T([x - u[0] * 2.8, 3, z - u[1] * 2.8], [x + u[0] * 2.8, 3, z + u[1] * 2.8], .07); void n; }
  arco([52, 16], B, neg(A), 7.32, 2.44, 2); arco([108, 72], B, A, 7.32, 2.44, 2);         // fútbol (marcas del plano, foto ogfield-arcos)
  crearZonaOG(K, THREE, arco);
  arco([128.4, -59.6], B, neg(A), 3.66, 2.14, 1.2); arco([197.2, 7.8], B, A, 3.66, 2.14, 1.2);   // hockey
  for (const [x, z] of [[122.2, -22.8], [130.6, -14.4], [139, -6]]) { const e = pared(x - A[0] * 2.4, z - A[1] * 2.4, x + A[0] * 2.4, z + A[1] * 2.4);   // casillas verdes (foto hockey-aerea)
    lbox('dnVer', e, 0, 4.8, 2.05, 2.15, -.8, .9); lbox('dnVer', e, 0, 4.8, 0, 2.05, .8, .88); for (const u of [0, 4.72]) lbox('dnVer', e, u, u + .08, 0, 2.05, -.6, .88); lbox('white', e, .2, 4.6, .42, .48, .25, .7); }
  // mástiles del patio de la bandera (foto prep-fachada)
  for (const x of [-161.6, -160.2]) T([x, 0, 154.6], [x, 9.5, 154.6], .05);
}

// The Tent (años 90, hasta que se terminó el Georgian Hall en 1996): la carpa de unos 200 m² que fue comedor y salón de assemblies,
// en el lugar del estacionamiento de hoy. Fuentes: la ficha de la parada (carpa verde de unos 200 m², "parecía un pan gigante") y dos
// fotos de Rochi (The Tent cerca de 1993, y un acto adentro: arcos de caño, laterales rectos y lona a rayas azules y blancas por dentro).
// Supuestos: el lugar exacto dentro del estacionamiento, el giro, las medidas (20 x 10 m) y que por fuera sea verde liso.
export function crearTent(K, THREE, P) {
  const { M, V, face, tubo } = K;
  M.tnLona = new THREE.MeshStandardMaterial({ color: 0x3F6E4A, roughness: .85, side: THREE.DoubleSide, name: 'tnLona' });
  M.tnCanio = new THREE.MeshStandardMaterial({ color: 0xC9CDD0, roughness: .5, metalness: .4, name: 'tnCanio' });
  const c = P([-58.6880395, -34.4973458]), cx = c[0] + 1.6, cz = c[1] - 2.6;   // centro del estacionamiento norte (PARKS p-norte), corrido para no pisar el cantero
  const L = 20, W = 10, H0 = 2.4, H1 = 5.2, N = 12, Q = (x, t) => { const a = Math.PI * t / N; return V(cx + x, H0 + Math.sin(a) * (H1 - H0), cz - Math.cos(a) * W / 2); };
  for (let i = 0; i < N; i++) face('tnLona', [Q(-L / 2, i), Q(L / 2, i), Q(L / 2, i + 1), Q(-L / 2, i + 1)]);   // el techo en bóveda: el "pan"
  for (const s of [-1, 1]) face('tnLona', [V(cx - L / 2, 0, cz + s * W / 2), V(cx + L / 2, 0, cz + s * W / 2), V(cx + L / 2, H0, cz + s * W / 2), V(cx - L / 2, H0, cz + s * W / 2)]);   // laterales rectos
  for (const x of [-L / 2, L / 2]) {   // las dos puntas: pared recta y medio óvalo arriba
    face('tnLona', [V(cx + x, 0, cz - W / 2), V(cx + x, 0, cz + W / 2), V(cx + x, H0, cz + W / 2), V(cx + x, H0, cz - W / 2)]);
    for (let i = 0; i < N; i++) face('tnLona', [V(cx + x, H0, cz), Q(x, i), Q(x, i + 1)]);
  }
  for (let x = -L / 2; x <= L / 2 + .01; x += L / 5) {   // arcos de caño que se marcan por fuera, y sus parantes
    for (let i = 0; i < N; i++) tubo(Q(x, i).add(V(0, .03, 0)), Q(x, i + 1).add(V(0, .03, 0)), .05, 'tnCanio', 5);
    for (const s of [-1, 1]) tubo(V(cx + x, 0, cz + s * (W / 2 + .03)), V(cx + x, H0, cz + s * (W / 2 + .03)), .05, 'tnCanio', 5);
  }
}
