// Kit compartido para modelar los edificios del campus (rama prueba-3d).
// Sale de lo que se armó para el Boarding: paredes con huecos reales, ventanas hundidas, techos,
// materiales con texturas a escala real y vegetación. Cada edificio es una "receta" en edificios/<id>.js
// que usa estas piezas. Las medidas van en metros; x hacia el este del edificio, z hacia el frente, y arriba.
import * as THREE from 'three';

/* ---------- azar repetible (mismo resultado en cada carga) ---------- */
let semilla = 7;
export const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
export const R = (a, b) => a + rnd() * (b - a);
export const pick = a => a[(rnd() * a.length) | 0];
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- texturas por código ---------- */
function tex(size, draw, metros) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData.m = metros; return t;
}
function ruido(g, s, base, amp, n, tam = 3) {
  g.fillStyle = base; g.fillRect(0, 0, s, s);
  for (let i = 0; i < n; i++) { const v = R(-amp, amp); g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; const z = R(1, tam); g.fillRect(R(0, s), R(0, s), z, z); }
}
function manchas(g, s, n, col) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${col},${R(.02, .05)})`; g.beginPath(); g.ellipse(R(0, s), R(0, s), R(20, 90), R(10, 50), R(0, 3), 0, 7); g.fill(); } }
export const texRevoque = (base = '#D6CFC0') => tex(512, (g, s) => { ruido(g, s, base, .10, 60000, 3); manchas(g, s, 40, '90,80,65'); }, 2.2);
export const texLadrillo = (cols = ['#8C4E3A', '#A0614A', '#7A4433', '#955540', '#6E3D2F', '#A86B52'], mortero = '#B4A792') => tex(256, (g, s) => {
  g.fillStyle = mortero; g.fillRect(0, 0, s, s);
  const rows = 13, bh = s / rows, bw = s / 4;
  for (let r = 0; r < rows; r++) for (let i = -1; i < 5; i++) { g.fillStyle = pick(cols); g.fillRect(i * bw + (r % 2 ? bw / 2 : 0) + 1.5, r * bh + 1.5, bw - 3, bh - 3); }
  manchas(g, s, 12, '30,20,15');
}, 1);
export const texTejas = (cols = ['#8E4A33', '#A0583C', '#7B3F2C', '#B0663F', '#6E3B2C', '#9A5A43', '#84503D', '#A96E52'], fondo = '#3b2219') => tex(512, (g, s) => {
  g.fillStyle = fondo; g.fillRect(0, 0, s, s);
  const rows = 20, th = s / rows, tw = s / 22;
  for (let r = 0; r < rows; r++) for (let i = -1; i < 23; i++) {
    const x = i * tw + (r % 2 ? tw / 2 : 0) + R(-1, 1);
    g.fillStyle = pick(cols); g.fillRect(x + 1, r * th, tw - 2, th - 1.5);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 1, r * th + th - 4, tw - 2, 3);
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < .8 ? `rgba(40,30,25,${R(.15, .45)})` : `rgba(190,170,140,${R(.15, .35)})`; g.beginPath(); g.arc(R(0, s), R(0, s), R(1.5, 6), 0, 7); g.fill(); }
}, 2.4);
export const TX = {
  stone: tex(128, (g, s) => ruido(g, s, '#CFC5B2', .06, 2500), 1.5),
  flat: tex(128, (g, s) => { ruido(g, s, '#B9BDBE', .05, 1500); g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < s; i += 32) g.fillRect(i, 0, 2, s); }, 3),
  grass: tex(512, (g, s) => { g.fillStyle = '#4A7430'; g.fillRect(0, 0, s, s); for (let i = 0; i < 50000; i++) { g.fillStyle = `hsl(${R(78, 100)},${R(30, 50)}%,${R(20, 36)}%)`; g.fillRect(R(0, s), R(0, s), 1, R(2, 5)); } }, 5),
  pave: tex(256, (g, s) => { g.fillStyle = '#5e5550'; g.fillRect(0, 0, s, s); const b = 16; for (let y = 0; y < s; y += b) for (let x = 0; x < s; x += b * 2) { g.fillStyle = `hsl(${R(8, 25)},${R(12, 26)}%,${R(42, 58)}%)`; if (((x + y) / b) % 2) g.fillRect(x + 1, y + 1, b * 2 - 2, b - 2); else g.fillRect(x + 1, y + 1, b - 2, b * 2 - 2); } }, 1.4),
  asphalt: tex(256, (g, s) => ruido(g, s, '#55585c', .08, 8000), 4),
  concrete: tex(256, (g, s) => ruido(g, s, '#A9A59C', .06, 6000), 3),
};

/* ---------- materiales: el nombre viaja al .glb y Blender lo reemplaza por uno físico ----------
   userData = colores que Blender usa para teñir (van como "extras" en el .glb). */
const std = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
export const M = {
  stucco: std({ map: texRevoque(), roughness: .97 }),
  stone: std({ map: TX.stone, roughness: .9 }),
  brick: std({ map: texLadrillo(), roughness: .9 }),
  roof: std({ map: texTejas(), roughness: .9 }),
  flat: std({ map: TX.flat, roughness: .7, metalness: .2 }),
  white: std({ color: 0xE9E5DC, roughness: .6 }),
  frame: std({ color: 0x3E2D23, roughness: .55 }),
  wood: std({ color: 0x9C6A35, roughness: .55 }),
  dark: std({ color: 0x2c3033, roughness: .5, metalness: .4 }),
  lead: std({ color: 0xA9B1B7, roughness: .45, metalness: .45 }),
  glass: std({ color: 0x1a232d, roughness: .05, metalness: .9, emissive: 0xffc477, emissiveIntensity: 0 }),
  glassOff: std({ color: 0x1a232d, roughness: .05, metalness: .9 }),
  vitral: std({ color: 0x2a2440, roughness: .05, metalness: .7, emissive: 0xffb060, emissiveIntensity: 0 }),
  interior: std({ color: 0x15130f, roughness: 1 }),
  blind: std({ color: 0xE6E2D8, roughness: .8 }),
  reloj: std({ color: 0xF2EFE6, roughness: .4 }),
  shutter: std({ color: 0x2F4A36, roughness: .6 }),
};
for (const k in M) M[k].name = k;
// tiñe un material con los colores de las fotos de este edificio (y le avisa a Blender)
export function tono(k, o) {
  if (o.ladrillo) M[k].map = texLadrillo(o.ladrillo, o.mortero);
  if (o.tejas) M[k].map = texTejas(o.tejas, o.fondo);
  if (o.revoque) M[k].map = texRevoque(o.revoque);
  M[k].userData = { ...M[k].userData, ...o.blender };
  M[k].needsUpdate = true;
}

/* ---------- geometría por baldes de material ---------- */
let B = {}, HOLES = [], extras = [];
export function face(key, pts) {
  const b = B[key] || (B[key] = { p: [], uv: [] });
  const n = new THREE.Vector3().subVectors(pts[1], pts[0]).cross(new THREE.Vector3().subVectors(pts[2], pts[0])).normalize();
  const u = new THREE.Vector3(0, 1, 0).cross(n); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize();
  const v = new THREE.Vector3().crossVectors(n, u);
  const m = (M[key] && M[key].map && M[key].map.userData.m) || 1;
  const tri = (a, c, d) => { for (const p of [a, c, d]) { b.p.push(p.x, p.y, p.z); b.uv.push(p.dot(u) / m, p.dot(v) / m); } };
  tri(pts[0], pts[1], pts[2]); if (pts[3]) tri(pts[0], pts[2], pts[3]);
}
export function box(key, x0, x1, y0, y1, z0, z1, o = {}) {
  face(key, [V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1)]);
  face(key, [V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0)]);
  face(key, [V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0)]);
  face(key, [V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1)]);
  if (!o.notop) face(key, [V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0)]);
}
// pared: origen, dirección a lo largo (t) y normal hacia afuera (n). u = metros a lo largo, d = metros hacia afuera
export function wall(x0, z0, x1, z1, nx, nz) { const t = V(x1 - x0, 0, z1 - z0); const L = t.length(); t.normalize(); return { o: V(x0, 0, z0), t, n: V(nx, 0, nz), L }; }
export const lp = (w, u, y, d) => V(w.o.x + w.t.x * u + w.n.x * d, y, w.o.z + w.t.z * u + w.n.z * d);
export function lbox(key, w, u0, u1, y0, y1, d0, d1) {
  const c = (u, y, d) => lp(w, u, y, d);
  face(key, [c(u0, y0, d1), c(u1, y0, d1), c(u1, y1, d1), c(u0, y1, d1)]);
  face(key, [c(u0, y1, d0), c(u0, y1, d1), c(u1, y1, d1), c(u1, y1, d0)]);
  face(key, [c(u0, y0, d0), c(u1, y0, d0), c(u1, y0, d1), c(u0, y0, d1)]);
  face(key, [c(u0, y0, d0), c(u0, y0, d1), c(u0, y1, d1), c(u0, y1, d0)]);
  face(key, [c(u1, y0, d1), c(u1, y0, d0), c(u1, y1, d0), c(u1, y1, d1)]);
}
export function tunel(key, w, a, b, y0, y1, d0, d1, fondo) {
  const c = (u, y, d) => lp(w, u, y, d);
  face(key, [c(a, y0, d0), c(a, y0, d1), c(a, y1, d1), c(a, y1, d0)]);
  face(key, [c(b, y0, d1), c(b, y0, d0), c(b, y1, d0), c(b, y1, d1)]);
  face(key, [c(a, y1, d0), c(a, y1, d1), c(b, y1, d1), c(b, y1, d0)]);
  face(key, [c(a, y0, d1), c(a, y0, d0), c(b, y0, d0), c(b, y0, d1)]);
  if (fondo) face(key, [c(a, y0, d0), c(b, y0, d0), c(b, y1, d0), c(a, y1, d0)]);
}
export function hueco(w, a, b, y0, y1) {
  if (w.libre) { w.libre.push({ lo: Math.min(a, b), hi: Math.max(a, b), y0, y1 }); return; }   // pared en cualquier ángulo (contorno/muro)
  const ax = Math.abs(w.n.z) > 0.5 ? 'z' : 'x', c = ax === 'z' ? w.o.z : w.o.x;
  const pa = lp(w, a, 0, 0), pb = lp(w, b, 0, 0), qa = ax === 'z' ? pa.x : pa.z, qb = ax === 'z' ? pb.x : pb.z;
  HOLES.push({ ax, c, lo: Math.min(qa, qb), hi: Math.max(qa, qb), y0, y1 });
}
export const D = 0.22;
// ventana de guillotina hundida (la del Boarding)
export function win(w, u, sill, ww, hh, o = {}) {
  const a = u - ww / 2, b = u + ww / 2, top = sill + hh, f = 0.07, fm = o.frame || 'frame', rev = o.reveal || 'stucco', d = o.depth || D;
  hueco(w, a, b, sill, top);
  tunel(rev, w, a, b, sill, top, -d, 0);
  tunel('interior', w, a, b, sill, top, -d - 0.7, -d, true);
  if (o.blinds !== false && rnd() < 0.55) lbox('blind', w, a + 0.03, b - 0.03, top - hh * R(0.12, 0.55), top - 0.02, -d - 0.09, -d - 0.07);
  lbox(o.glass || (rnd() < 0.5 ? 'glass' : 'glassOff'), w, a, b, sill, top, -d + 0.02, -d + 0.035);
  lbox(fm, w, a, a + f, sill, top, -d, -d + 0.09); lbox(fm, w, b - f, b, sill, top, -d, -d + 0.09);
  lbox(fm, w, a, b, top - f, top, -d, -d + 0.09); lbox(fm, w, a, b, sill, sill + f, -d, -d + 0.09);
  if (o.sash !== false) lbox(fm, w, a, b, sill + hh * 0.5 - 0.03, sill + hh * 0.5 + 0.03, -d + 0.02, -d + 0.08);
  if (o.grid) { const [cx, cy] = o.grid; for (let i = 1; i < cx; i++) { const x = a + (b - a) * i / cx; lbox(fm, w, x - 0.02, x + 0.02, sill, top, -d + 0.03, -d + 0.07); } for (let j = 1; j < cy; j++) { const y = sill + hh * j / cy; lbox(fm, w, a, b, y - 0.02, y + 0.02, -d + 0.03, -d + 0.07); } }
  if (o.sill !== false) lbox(o.sillKey || 'stone', w, a - 0.1, b + 0.1, sill - 0.1, sill, -d, 0.07);
  if (o.hood) lbox('stone', w, a - 0.12, b + 0.12, top + 0.02, top + 0.27, 0, 0.09);
}
export function puerta(w, u, ww, hh, y0 = 0, o = {}) {
  const a = u - ww / 2, b = u + ww / 2;
  hueco(w, a, b, y0, y0 + hh);
  tunel(o.reveal || 'stone', w, a, b, y0, y0 + hh, -(o.depth || D), 0);
  lbox(o.key || 'wood', w, a, b, y0, y0 + hh, -(o.depth || D) - 0.06, -(o.depth || D));
  if (o.vidrio !== false) for (const [p, q] of [[a + 0.12, u - 0.06], [u + 0.06, b - 0.12]]) lbox('glassOff', w, p, q, y0 + 1.4, y0 + hh - 0.2, -(o.depth || D), -(o.depth || D) + 0.015);
}
// arco en punta (ojiva): puntos de la curva de a hasta b, con arranque en ys; ojiva equilátera
function ojiva(a, b, ys, n = 8) {
  const w = b - a, pts = [];
  for (let i = 0; i <= n; i++) { const t = Math.PI - (Math.PI / 3) * i / n; pts.push([b + w * Math.cos(t), ys + w * Math.sin(t)]); }   // lado izquierdo, centro en b
  for (let i = n - 1; i >= 0; i--) { const t = (Math.PI / 3) * i / n; pts.push([a + w * Math.cos(t), ys + w * Math.sin(t)]); }      // lado derecho, centro en a
  return pts;   // de (a,ys) al vértice y a (b,ys)
}
// ventana ojival de verdad (gótica): el hueco tiene forma de punta; la pared rellena las esquinas
export function lanceta(w, u, sill, ww, hh, o = {}) {
  const a = u - ww / 2, b = u + ww / 2, h = ww * 0.866, top = sill + hh, ys = top - h, d = o.depth || 0.3, wk = o.wall || 'brick', rv = o.reveal || 'stone';
  hueco(w, a, b, sill, top);
  const P = (x, y, dd) => lp(w, x, y, dd), cur = ojiva(a, b, ys), mid = Math.floor(cur.length / 2);
  // esquinas de pared que tapa el hueco rectangular
  for (let i = 0; i < mid; i++) face(wk, [P(a, top, 0), P(cur[i + 1][0], cur[i + 1][1], 0), P(cur[i][0], cur[i][1], 0)]);
  for (let i = mid; i < cur.length - 1; i++) face(wk, [P(b, top, 0), P(cur[i + 1][0], cur[i + 1][1], 0), P(cur[i][0], cur[i][1], 0)]);
  // jambas, alféizar y el intradós del arco
  face(rv, [P(a, sill, 0), P(a, sill, -d), P(a, ys, -d), P(a, ys, 0)]); face(rv, [P(b, sill, -d), P(b, sill, 0), P(b, ys, 0), P(b, ys, -d)]);
  face(rv, [P(a, sill, -d), P(a, sill, 0), P(b, sill, 0), P(b, sill, -d)]);
  for (let i = 0; i < cur.length - 1; i++) face(rv, [P(cur[i][0], cur[i][1], 0), P(cur[i][0], cur[i][1], -d), P(cur[i + 1][0], cur[i + 1][1], -d), P(cur[i + 1][0], cur[i + 1][1], 0)]);
  // vidrio (vitral) en el fondo, con plomos
  const g = o.glass || 'vitral', dg = -d + 0.03;
  face(g, [P(a, sill, dg), P(b, sill, dg), P(b, ys, dg), P(a, ys, dg)]);
  for (let i = 0; i < cur.length - 1; i++) face(g, [P(u, ys, dg), P(cur[i + 1][0], cur[i + 1][1], dg), P(cur[i][0], cur[i][1], dg)]);
  tunel('interior', w, a, b, sill, top, -d - 0.6, -d, true);
  for (let y = sill + 0.45; y < ys; y += 0.45) lbox('dark', w, a, b, y - 0.012, y + 0.012, dg, dg + 0.02);
  lbox('dark', w, u - 0.012, u + 0.012, sill, top - 0.1, dg, dg + 0.02);
  lbox('stone', w, a - 0.08, b + 0.08, sill - 0.12, sill, -d, 0.08);
  if (o.hood) for (let i = 0; i < cur.length - 1; i++) {   // moldura de piedra sobre el arco
    const [x0, y0] = cur[i], [x1, y1] = cur[i + 1], s = 0.12, k0 = (x0 - u) / (ww / 2), k1 = (x1 - u) / (ww / 2);
    face('stone', [P(x0, y0, 0.06), P(x1, y1, 0.06), P(x1 + k1 * s * 0.5, y1 + s, 0.06), P(x0 + k0 * s * 0.5, y0 + s, 0.06)]);
  }
}
// grupo de lancetas dentro de un marco rectangular de piedra (como las ventanas de la nave)
export function lancetas(w, u, sill, ww, hh, n = 3, o = {}) {
  const a = u - ww / 2, b = u + ww / 2, top = sill + hh, d = o.depth || 0.18;
  hueco(w, a, b, sill, top);
  tunel('stone', w, a, b, sill, top, -d, 0);
  lbox('stone', w, a - 0.12, b + 0.12, sill - 0.14, sill, -d, 0.08); lbox('stone', w, a - 0.12, b + 0.12, top, top + 0.16, -0.02, 0.06);
  lbox('stone', w, a - 0.12, a, sill, top, -0.02, 0.06); lbox('stone', w, b, b + 0.12, sill, top, -0.02, 0.06);
  const P = (x, y, dd) => lp(w, x, y, dd), cw = ww / n, m = 0.1, dg = -d;
  face('stone', [P(a, sill, dg - 0.01), P(b, sill, dg - 0.01), P(b, top, dg - 0.01), P(a, top, dg - 0.01)].reverse());
  for (let i = 0; i < n; i++) {
    const x0 = a + i * cw + m / 2, x1 = a + (i + 1) * cw - m / 2, h = (x1 - x0) * 0.866, ys = top - 0.08 - h, xc = (x0 + x1) / 2;
    const cur = ojiva(x0, x1, ys, 5), dd = dg + 0.012;
    face('vitral', [P(x0, sill + 0.05, dd), P(x1, sill + 0.05, dd), P(x1, ys, dd), P(x0, ys, dd)]);
    for (let j = 0; j < cur.length - 1; j++) face('vitral', [P(xc, ys, dd), P(cur[j + 1][0], cur[j + 1][1], dd), P(cur[j][0], cur[j][1], dd)]);
    for (let y = sill + 0.4; y < ys; y += 0.4) lbox('dark', w, x0, x1, y - 0.01, y + 0.01, dd, dd + 0.015);
  }
}
export function holed(key, ax, c, lo, hi, y0, y1, P) {
  const hs = HOLES.filter(h => h.ax === ax && Math.abs(h.c - c) < 0.01 && h.hi > lo + 1e-3 && h.lo < hi - 1e-3 && h.y1 > y0 && h.y0 < y1);
  const ys = [...new Set([y0, y1, ...hs.flatMap(h => [h.y0, h.y1])])].filter(y => y >= y0 && y <= y1).sort((p, q) => p - q);
  for (let i = 0; i < ys.length - 1; i++) {
    const ya = ys[i], yb = ys[i + 1], ym = (ya + yb) / 2;
    const cut = hs.filter(h => h.y0 < ym && h.y1 > ym).map(h => [Math.max(h.lo, lo), Math.min(h.hi, hi)]).sort((p, q) => p[0] - q[0]);
    let u = lo;
    for (const [p, q] of cut) { if (p > u) face(key, [P(u, ya), P(p, ya), P(p, yb), P(u, yb)]); u = Math.max(u, q); }
    if (u < hi) face(key, [P(u, ya), P(hi, ya), P(hi, yb), P(u, yb)]);
  }
}
// hastial: el triángulo de pared bajo un techo a dos aguas, con los huecos que tenga (ventanas que suben más que el alero)
export function hastial(key, w, y0, rise) {
  const half = w.L / 2, ax = Math.abs(w.n.z) > 0.5 ? 'z' : 'x', c = ax === 'z' ? w.o.z : w.o.x;
  const toU = q => ax === 'z' ? (q - w.o.x) * w.t.x : (q - w.o.z) * w.t.z;
  const hs = HOLES.filter(h => h.ax === ax && Math.abs(h.c - c) < 0.01 && h.y1 > y0).map(h => { const a = toU(h.lo), b = toU(h.hi); return { lo: Math.min(a, b), hi: Math.max(a, b), y0: h.y0, y1: h.y1 }; }).filter(h => h.hi > 0 && h.lo < w.L);
  const P = (u, y) => lp(w, u, y, 0), yt = y0 + rise;
  const ys = [...new Set([y0, yt, ...hs.flatMap(h => [h.y0, h.y1])])].filter(y => y >= y0 && y <= yt).sort((p, q) => p - q);
  const izq = y => half * (y - y0) / rise, der = y => w.L - half * (y - y0) / rise;
  for (let i = 0; i < ys.length - 1; i++) {
    const ya = ys[i], yb = ys[i + 1], ym = (ya + yb) / 2;
    const cut = hs.filter(h => h.y0 < ym && h.y1 > ym).sort((p, q) => p.lo - q.lo);
    let la = izq(ya), lb = izq(yb);
    for (const h of cut) { if (h.lo > Math.max(la, lb)) face(key, [P(la, ya), P(h.lo, ya), P(h.lo, yb), P(lb, yb)]); la = lb = Math.max(lb, h.hi); }
    const ra = der(ya), rb = der(yb);
    if (rb > lb || ra > la) face(key, [P(la, ya), P(ra, ya), P(rb, yb), P(Math.min(lb, rb), yb)]);
  }
}
// caja de paredes con los huecos que se hayan registrado antes (sin piso ni techo)
export function cuerpo(key, x0, x1, y0, y1, z0, z1, o = {}) {
  if (!o.sinFrente) holed(key, 'z', z1, x0, x1, y0, y1, (u, y) => V(u, y, z1));
  if (!o.sinFondo) holed(key, 'z', z0, x0, x1, y0, y1, (u, y) => V(u, y, z0));
  if (!o.sinOeste) holed(key, 'x', x0, z0, z1, y0, y1, (u, y) => V(x0, y, u));
  if (!o.sinEste) holed(key, 'x', x1, z0, z1, y0, y1, (u, y) => V(x1, y, u));
}
// paredes en cualquier ángulo (North tiene edificios facetados): contorno() arma una pared por lado de un polígono y muro()
// la dibuja con sus propios huecos (win, puerta y lbox funcionan igual). Los puntos van mirando de afuera, de izquierda a
// derecha: frente (z mayor) hacia +x, después el este hacia -z, el fondo hacia -x y el oeste hacia +z.
export function pared(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0) || 1, w = wall(x0, z0, x1, z1, -(z1 - z0) / L, (x1 - x0) / L); w.libre = []; return w; }
export const contorno = (pts, abierto = false) => pts.slice(0, abierto ? -1 : undefined).map((p, i) => { const q = pts[(i + 1) % pts.length]; return pared(p[0], p[1], q[0], q[1]); });
export function muro(key, w, y0, y1, u0 = 0, u1 = w.L, d = 0) {
  const hs = (w.libre || []).filter(h => h.hi > u0 + 1e-3 && h.lo < u1 - 1e-3 && h.y1 > y0 && h.y0 < y1), P = (u, y) => lp(w, u, y, d);
  const ys = [...new Set([y0, y1, ...hs.flatMap(h => [h.y0, h.y1])])].filter(y => y >= y0 && y <= y1).sort((p, q) => p - q);
  for (let i = 0; i < ys.length - 1; i++) {
    const ya = ys[i], yb = ys[i + 1], ym = (ya + yb) / 2; let u = u0;
    for (const h of hs.filter(h => h.y0 < ym && h.y1 > ym).sort((p, q) => p.lo - q.lo)) { const p = Math.max(h.lo, u0), q = Math.min(h.hi, u1); if (p > u) face(key, [P(u, ya), P(p, ya), P(p, yb), P(u, yb)]); u = Math.max(u, q); }
    if (u < u1) face(key, [P(u, ya), P(u1, ya), P(u1, yb), P(u, yb)]);
  }
}
// losa horizontal con forma de polígono cualquiera ([[x, z]...]); y puede ser función (x, z) => altura para un techo inclinado
export function losa(key, pts, y) {
  const Y = typeof y === 'function' ? y : () => y, c = pts.map(([x, z]) => new THREE.Vector2(x, -z));
  for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(c, [])) { const t = [a, b, d].map(i => V(pts[i][0], Y(...pts[i]), pts[i][1]));
    const up = new THREE.Vector3().subVectors(t[1], t[0]).cross(new THREE.Vector3().subVectors(t[2], t[0])).y; face(key, up < 0 ? [t[0], t[2], t[1]] : t); }
}
// techo plano con pretil (parapeto) sobre un contorno cualquiera: losa a la altura y, pretil hasta y + h con remate
export function azotea(key, pts, y, h = 0.4, o = {}) {
  losa(o.piso || 'flat', pts, y); const e = o.esp || 0.2;
  for (const w of contorno(pts)) { if (h > 0) lbox(key, w, 0, w.L, y, y + h, -e, 0); if (o.remate !== false) lbox(o.remate || 'stone', w, -0.03, w.L + 0.03, y + h, y + h + 0.06, -e - 0.04, 0.05); }
}
export const spaced = (from, to, step) => { const n = Math.max(1, Math.floor((to - from) / step)); const s = (to - from) / n; return Array.from({ length: n }, (_, i) => from + s * (i + .5)); };
export function tubo(p, q, r, mat, seg = 8) { const d = q.clone().sub(p), L = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), typeof mat === 'string' ? M[mat] : mat); m.position.copy(p).add(q).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = m.receiveShadow = true; extras.push(m); return m; }
export function cumbrera(p, q, key = 'roof') { tubo(p.clone().add(V(0, 0.04, 0)), q.clone().add(V(0, 0.04, 0)), 0.1, M[key]); }
export const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, typeof m === 'string' ? M[m] : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; extras.push(o); return o; };
export function hip(x0, x1, z0, z1, y, rise, ov = 0.65, o = {}) {
  x0 -= ov; x1 += ov; z0 -= ov; z1 += ov; const yr = y + rise, k = o.key || 'roof';
  let ridge;
  if (x1 - x0 >= z1 - z0) {
    const h = (z1 - z0) / 2, zc = (z0 + z1) / 2, a = Math.min(x0 + h, (x0 + x1) / 2), b = Math.max(x1 - h, (x0 + x1) / 2);
    face(k, [V(x0, y, z1), V(x1, y, z1), V(b, yr, zc), V(a, yr, zc)]); face(k, [V(x1, y, z0), V(x0, y, z0), V(a, yr, zc), V(b, yr, zc)]);
    face(k, [V(x0, y, z0), V(x0, y, z1), V(a, yr, zc)]); face(k, [V(x1, y, z1), V(x1, y, z0), V(b, yr, zc)]);
    ridge = [[V(a, yr, zc), V(b, yr, zc)], [V(x0, y, z0), V(a, yr, zc)], [V(x0, y, z1), V(a, yr, zc)], [V(x1, y, z0), V(b, yr, zc)], [V(x1, y, z1), V(b, yr, zc)]];
  } else {
    const h = (x1 - x0) / 2, xc = (x0 + x1) / 2, a = Math.min(z0 + h, (z0 + z1) / 2), b = Math.max(z1 - h, (z0 + z1) / 2);
    face(k, [V(x1, y, z0), V(x1, y, z1), V(xc, yr, b), V(xc, yr, a)]); face(k, [V(x0, y, z1), V(x0, y, z0), V(xc, yr, a), V(xc, yr, b)]);
    face(k, [V(x0, y, z0), V(x1, y, z0), V(xc, yr, a)]); face(k, [V(x1, y, z1), V(x0, y, z1), V(xc, yr, b)]);
    ridge = [[V(xc, yr, a), V(xc, yr, b)], [V(x0, y, z0), V(xc, yr, a)], [V(x1, y, z0), V(xc, yr, a)], [V(x0, y, z1), V(xc, yr, b)], [V(x1, y, z1), V(xc, yr, b)]];
  }
  for (const [p, q] of ridge) cumbrera(p, q, k);
  if (o.canaleta !== false) for (const [p, q] of [[V(x0, y, z1), V(x1, y, z1)], [V(x1, y, z0), V(x0, y, z0)], [V(x0, y, z0), V(x0, y, z1)], [V(x1, y, z1), V(x1, y, z0)]]) tubo(p.clone().add(V(0, -0.08, 0)), q.clone().add(V(0, -0.08, 0)), 0.09, M.dark);
  face('white', [V(x0, y - 0.05, z0), V(x1, y - 0.05, z0), V(x1, y - 0.05, z1), V(x0, y - 0.05, z1)]);
}
// dos aguas. eje 'z' = la cumbrera corre a lo largo de z (los triángulos miran a ±z); eje 'x' = a lo largo de x
export function gable(x0, x1, z0, z1, y, rise, o = {}) {
  const ov = o.ov ?? 0.5, wk = o.wall || 'stucco', k = o.key || 'roof', ax = o.eje || 'z', ovg = o.ovGable ?? ov;
  if (ax === 'z') {
    const xc = (x0 + x1) / 2, yr = y + rise, X0 = x0 - ov, X1 = x1 + ov, Z0 = z0 - ovg, Z1 = z1 + ovg, yo = y - ov * rise / ((x1 - x0) / 2);
    if (!o.sinFrente) hastial(wk, wall(x0, z1, x1, z1, 0, 1), y, rise);
    if (!o.sinFondo) hastial(wk, wall(x1, z0, x0, z0, 0, -1), y, rise);
    face(k, [V(X1, yo, Z0), V(X1, yo, Z1), V(xc, yr, Z1), V(xc, yr, Z0)]); face(k, [V(X0, yo, Z1), V(X0, yo, Z0), V(xc, yr, Z0), V(xc, yr, Z1)]);
    cumbrera(V(xc, yr, Z0), V(xc, yr, Z1), k);
    if (o.canaleta !== false) for (const X of [X0, X1]) tubo(V(X, yo - 0.08, Z0), V(X, yo - 0.08, Z1), 0.09, M.dark);
    if (o.coping) for (const z of [z0, z1]) { if ((z === z1 && o.sinFrente) || (z === z0 && o.sinFondo)) continue; for (const s of [-1, 1]) { const xe = s < 0 ? x0 - 0.15 : x1 + 0.15; const len = Math.hypot(xc - xe, yr + 0.3 - y); const b = add(new THREE.BoxGeometry(len, 0.22, 0.55), M[o.coping], (xe + xc) / 2, (y + yr + 0.3) / 2 + 0.05, z); b.rotation.z = Math.atan2(yr + 0.3 - y, Math.abs(xc - xe)) * (s < 0 ? 1 : -1); } }
  } else {
    const zc = (z0 + z1) / 2, yr = y + rise, Z0 = z0 - ov, Z1 = z1 + ov, X0 = x0 - ovg, X1 = x1 + ovg, yo = y - ov * rise / ((z1 - z0) / 2);
    if (!o.sinOeste) hastial(wk, wall(x0, z0, x0, z1, -1, 0), y, rise);
    if (!o.sinEste) hastial(wk, wall(x1, z1, x1, z0, 1, 0), y, rise);
    face(k, [V(X0, yo, Z1), V(X1, yo, Z1), V(X1, yr, zc), V(X0, yr, zc)]); face(k, [V(X1, yo, Z0), V(X0, yo, Z0), V(X0, yr, zc), V(X1, yr, zc)]);
    cumbrera(V(X0, yr, zc), V(X1, yr, zc), k);
    if (o.canaleta !== false) for (const Z of [Z0, Z1]) tubo(V(X0, yo - 0.08, Z), V(X1, yo - 0.08, Z), 0.09, M.dark);
    if (o.coping) for (const x of [x0, x1]) { if ((x === x0 && o.sinOeste) || (x === x1 && o.sinEste)) continue; for (const s of [-1, 1]) { const ze = s < 0 ? z0 - 0.15 : z1 + 0.15; const len = Math.hypot(zc - ze, yr + 0.3 - y); const b = add(new THREE.BoxGeometry(0.55, 0.22, len), M[o.coping], x, (y + yr + 0.3) / 2 + 0.05, (ze + zc) / 2); b.rotation.x = Math.atan2(yr + 0.3 - y, Math.abs(zc - ze)) * (s < 0 ? -1 : 1); } }
  }
}
export const band = (k, x0, x1, z0, z1, y0, y1, e = .05) => box(k, x0 - e, x1 + e, y0, y1, z0 - e, z1 + e);
export function flatTop(x0, x1, z0, z1, y, o = {}) {
  face('flat', [V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0)]);
  const p = .22, h = o.parapeto ?? .45, k = o.wall || 'stucco';
  if (h > 0) { box(k, x0, x1, y, y + h, z1 - p, z1); box(k, x0, x1, y, y + h, z0, z0 + p); box(k, x0, x0 + p, y, y + h, z0, z1); box(k, x1 - p, x1, y, y + h, z0, z1); }
  box(o.coping || 'stone', x0 - .05, x1 + .05, y + h, y + h + .06, z0 - .05, z1 + .05);
}
// almenas sobre una caja (torres)
export function almenas(k, x0, x1, z0, z1, y, alto = 0.7, ancho = 0.6, esp = 0.22) {
  for (const [a, b, zz, ax] of [[x0, x1, z1, 'x'], [x0, x1, z0, 'x'], [z0, z1, x0, 'z'], [z0, z1, x1, 'z']]) {
    const n = Math.max(2, Math.round((b - a) / (ancho * 2)));
    for (let i = 0; i < n; i++) { if (i % 2) continue; const u0 = a + (b - a) * i / n, u1 = a + (b - a) * (i + 1) / n;
      if (ax === 'x') box(k, u0, u1, y, y + alto, zz === z1 ? z1 - esp : z0, zz === z1 ? z1 : z0 + esp); else box(k, zz === x1 ? x1 - esp : x0, zz === x1 ? x1 : x0 + esp, y, y + alto, u0, u1); }
  }
  box('stone', x0 - 0.05, x1 + 0.05, y - 0.15, y, z0 - 0.05, z1 + 0.05);
}
// contrafuerte escalonado contra una pared (gótico)
export function contrafuerte(w, u, ancho, alto, prof, k = 'brick') {
  lbox(k, w, u - ancho / 2, u + ancho / 2, 0, alto * 0.55, 0, prof);
  lbox(k, w, u - ancho / 2, u + ancho / 2, alto * 0.55, alto, 0, prof * 0.6);
  lbox('stone', w, u - ancho / 2 - 0.03, u + ancho / 2 + 0.03, alto * 0.55, alto * 0.55 + 0.12, prof * 0.6, prof + 0.04);
  lbox('stone', w, u - ancho / 2 - 0.03, u + ancho / 2 + 0.03, alto, alto + 0.12, -0.02, prof * 0.6 + 0.04);
}
export function reloj(x, y, z, rotY, r = 0.6) {
  const d = add(new THREE.CircleGeometry(r, 40), M.reloj, x, y, z); d.rotation.y = rotY;
  const ring = add(new THREE.TorusGeometry(r, 0.05, 8, 40), M.dark, x, y, z); ring.rotation.y = rotY;
  for (let k = 0; k < 12; k++) { const tk = add(new THREE.BoxGeometry(0.03, 0.09, 0.01), M.dark, x, y, z); tk.rotation.y = rotY; tk.rotateZ(k / 12 * Math.PI * 2); tk.translateY(r * 0.83); }
  for (const [len, ang] of [[r * 0.7, 0.6], [r * 0.5, 2.4]]) { const h = add(new THREE.BoxGeometry(0.04, len, 0.02), M.dark, x + Math.sin(rotY) * 0.01, y, z + Math.cos(rotY) * 0.01); h.rotation.y = rotY; h.rotateZ(ang); h.translateY(len / 2); }
}

/* ---------- vegetación y suelo (Blender cambia "hoja" y "cedro" por hojas de verdad) ---------- */
const hojaM = new THREE.MeshStandardMaterial({ color: 0x3f6a2c, roughness: .95, name: 'hoja' });
function mata(r, hsl) { const g = new THREE.IcosahedronGeometry(r, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + R(-.12, .12)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const m = new THREE.Mesh(g, hojaM.clone()); m.material.color.setHSL(...(hsl || [R(.24, .3), R(.35, .5), R(.18, .27)])); return m; }
export function arbusto(scene, x, z, r) { const m = mata(r); m.position.set(x, r * 0.75, z); m.scale.y = 0.8; m.castShadow = m.receiveShadow = true; scene.add(m); }
// flor: color de la copa (jacarandá = violeta); Blender lo toma del material
export function arbol(scene, x, z, h, r, o = {}) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.045, r * 0.075, h * 0.55, 8), std({ color: 0x4a3a2c, roughness: 1, name: 'tronco' })); t.position.set(x, h * 0.27, z); t.castShadow = true; scene.add(t);
  for (let i = 0; i < 6; i++) { const m = mata(r * R(.45, .7), o.flor ? [R(.72, .76), R(.35, .5), R(.55, .65)] : null); if (o.flor) m.material.userData = { flor: o.flor }; m.position.set(x + R(-r, r) * .5, h * R(.55, .85), z + R(-r, r) * .5); m.castShadow = m.receiveShadow = true; scene.add(m); }
}
export function cedro(scene, x, z, h, r) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, h * 0.5, 8), std({ color: 0x3e2f24, roughness: 1, name: 'tronco' })); t.position.set(x, h * 0.25, z); scene.add(t);
  for (let i = 0; i < 18; i++) { const tt = i / 18; const c = new THREE.Mesh(new THREE.ConeGeometry(r * (1 - tt * 0.85) * R(.75, 1.15), h * R(.22, .32), 11), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.36, .25, R(.14, .19)), roughness: 1, name: 'cedro' })); c.position.set(x + R(-1.2, 1.2), h * (0.24 + tt * 0.66), z + R(-1.2, 1.2)); c.rotation.set(R(-.15, .15), R(0, 3), R(-.15, .15)); c.scale.y = R(.75, 1); c.castShadow = c.receiveShadow = true; scene.add(c); }
}
export function palmera(scene, x, z, h) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, h, 10), std({ color: 0x6b5f52, roughness: 1, name: 'tronco' })); t.position.set(x, h / 2, z); t.castShadow = true; scene.add(t);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 4.2, 4), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.26, .4, .25), roughness: .9, name: 'palma' })); f.scale.z = 0.15; f.position.set(x + Math.cos(a) * 1.7, h + 0.1 - R(0, .6), z + Math.sin(a) * 1.7); f.rotation.set(0, -a, 0); f.rotateZ(-Math.PI / 2 + R(.25, .6)); f.castShadow = true; scene.add(f); }
}
export function plano(scene, t, w, d, x, z, y = 0, nombre = 'suelo', rot = 0) { const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(w / t.userData.m, d / t.userData.m); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tt, roughness: .95, name: nombre })); m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; }
// camino recto entre dos puntos
export function camino(scene, x0, z0, x1, z1, ancho, t = TX.pave, nombre = 'adoquin') { const L = Math.hypot(x1 - x0, z1 - z0); return plano(scene, t, ancho, L, (x0 + x1) / 2, (z0 + z1) / 2, 0.02, nombre, -Math.atan2(x1 - x0, z1 - z0)); }

/* ---------- arma los baldes en mallas y limpia para el próximo edificio ---------- */
export function armar(scene) {
  const g = new THREE.Group();
  for (const k in B) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(B[k].p, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(B[k].uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, M[k]); m.castShadow = m.receiveShadow = true; m.name = k; g.add(m);
  }
  extras.forEach(o => g.add(o));
  B = {}; HOLES = []; extras = [];
  scene.add(g); return g;
}
