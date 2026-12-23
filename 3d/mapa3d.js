// 3D nuevo del campus de Quilmes DENTRO del mapa de Vestigia (MapLibre): una capa personalizada que dibuja con three.js
// en el mismo contexto WebGL del mapa. La escena es la de la prueba (app-3d/prueba-3d/campus.html, aprobada por Diego):
// las recetas de edificios/ ubicadas con ubicaciones.json, el resto del campus con generico.js (solo contornos con parada
// o confirmados contra el satélite + los EXTRA de la implantación), el sol real de Quilmes según la hora y luces de noche.
// Coordenadas locales como en la prueba: metros, x al este, y arriba, z al sur, con origen en el centro del contorno del campus.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import * as K from './kit.js';
import { crearGenerico } from './generico.js';
import { crearEntradas } from './entradas.js?v=1';
import { crearPiso } from './piso.js?v=11';
import { crearSalaMusica, crearGalpon } from './musica.js?v=1';
import { crearFaroles } from './faroles.js?v=1';
import { crearJardin } from './jardin.js?v=1';
import { crearCanchitas } from './canchitas.js?v=1';

/* ---------- listas de la prueba (campus.html), sin cambios ---------- */
const NIVEL1 = [['capilla', 'La Capilla'], ['college', 'College'], ['prep', 'Prep School'], ['biblioteca', 'Library'], ['comedor', 'Dining Room'],
  ['sanatorio', 'Sanatorium'], ['teatro', 'Centenary Theatre'], ['admisiones', 'Jackson House'], ['pavilion', 'Pavilion'],
  ['hmhouse', 'Headmaster’s House'], ['houses', 'Las Houses'], ['guesthouse', 'Guest House']];
const NIVEL2 = [['kinder', 'Kinder'], ['labs', 'Labs'], ['maths', 'Maths Block'], ['sixth', 'Sixth Form'], ['humanities', 'Humanities'],
  ['sanford', 'Sanford'], ['sanjose', 'San José'], ['hockeypav', 'Hockey Pavilion'], ['reddragon', 'Red Dragon'], ['pileta', 'La pileta']];
const NIVEL3 = [['boarding', 'Boarding House'], ['cricket', 'Cricket Pavilion'], ['admin', 'Administración']];
const EDIFICIOS = NIVEL1.concat(NIVEL2, NIVEL3);
// casas con detalle que NO son parada (no abren ficha)
const SIN_PARADA = [['staffsan', 'Staff Accom. (Sanatorio)'], ['headhouse', 'Head’s House (Boarding)']];
const sinParada = new Set(SIN_PARADA.map(e => e[0]));
// contornos sin nombre que son casi seguro techo real (revisión contra el satélite del 22/12); el resto de los sin nombre no va
const CONFIRMADOS = [[216, -106], [247, -76], [255, -32], [259, -50], [-259, 19], [-108, 188], [212, -2], [-226, 32], [-264, 19], [-124, 189],
  [59, -72, 11], [289, -125]];
// edificios de la implantación general sin contorno propio en el mapa
const EXTRA = [
  { n: 'Computation Room', ring: [[35.25, -126.89], [37.78, -140.3], [36.12, -141.2], [33.91, -139.71], [32.15, -141.93], [29.77, -128.07]],
    pr: { nf: 2, roof: 'auto', rc: '#8E4A38', rh: 2.2, wk: 'sash', sp: 3.6, wf: '#F4F1EA', wg: '#3E5068', h: 6.6, c: '#E6DFCF', fh: 3.3 } },
  { n: 'Flag Pole Cottage', ring: [[20.53, -107.01], [34.86, -116.07], [33.06, -118.85], [19.64, -110.67]],
    pr: { nf: 1, roof: 'hip', rh: 1.8, rc: '#A8452D', sp: 3.6, wk: 'sash', wf: '#F4F1EA', wg: '#3E5068', h: 3.6, c: '#E9DFC8', fh: 3.6 } },
  { n: "Day Girls' Changing Room", ring: [[-4.2, -50.92], [15.26, -63.36], [17.31, -61.61], [18.45, -62.35], [12.31, -71.87], [10.59, -70.76], [12.87, -65.48], [4.73, -60.43], [0.96, -64.54], [-8.89, -58.18]],
    pr: { nf: 1, roof: 'flat', rc: '#8A8D93', wk: 'sash', wf: '#F2F2EE', wg: '#587089', sp: 3.4, h: 3.4, c: '#B4553E', fh: 3.4 } }];

const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
const pausa = () => new Promise(r => setTimeout(r, 0));   // suelta el hilo entre receta y receta: el mapa sigue respondiendo
const anillo = g => g.type === 'Polygon' ? g.coordinates[0] : g.coordinates[0][0];

/* ---------- sol real de Quilmes (misma fórmula que la prueba) ---------- */
function solDe(h, fecha = new Date()) {
  const R = Math.PI / 180, lat = -34.72 * R, N = Math.floor((fecha - new Date(fecha.getFullYear(), 0, 0)) / 864e5);
  const dec = -23.44 * R * Math.cos(2 * Math.PI / 365 * (N + 10)), H = 15 * R * (h + (-58.27 + 45) / 15 - 12);
  const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)) / R;
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) + Math.PI;   // desde el norte, horario
  const ce = Math.cos(el * R);
  return { el, dir: new THREE.Vector3(Math.sin(az) * ce, Math.sin(el * R), -Math.cos(az) * ce) };   // x este, y arriba, z sur
}
// hora argentina (UTC-3) del celular, sea cual sea la zona del teléfono
export function horaReal() { const d = new Date(); return ((d.getUTCHours() + 21) % 24) + d.getUTCMinutes() / 60; }
// por defecto: 7:30 de día (sombras largas, elegida por Diego el 23/12/2026) y 21 h en modo noche
export function horaPorDefecto(noche) { return noche ? 21 : 7.5; }
// el sol de esas horas y del control es siempre el de fines de diciembre: en invierno, a las 7:30 todavía es de noche. "Auto" usa la fecha real
const DIA_FIJO = new Date(2026, 11, 23);

/* ---------- fusión de mallas: menos llamadas de dibujo (clave en el celular) ---------- */
// junta todas las mallas con el mismo aspecto (tipo, color, textura, brillo…) en una sola; guarda qué triángulos son de
// qué edificio para poder tocar un edificio después.
function firma(m) {
  const c = x => x ? x.getHexString() : '-';
  return [m.type, m.name, c(m.color), m.map ? m.map.uuid : '-', c(m.emissive), m.emissiveIntensity, m.roughness, m.metalness, m.side, m.transparent, m.opacity].join('|');
}
// zonas: { id: [{ poly: [[x, z]...] (metros locales), obra }] }: los triángulos de esa parada cuyo centro cae adentro pasan a
// otra obra (un ala con año propio dentro de una receta que arma todo el edificio junto)
const dentroDe = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j];
  if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
async function fusionar(raiz, zonas = {}) {
  raiz.updateMatrixWorld(true);
  const baldes = new Map(), nm = new THREE.Matrix3(), lista = [];
  raiz.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position) lista.push(o); });
  let tp = performance.now();
  for (const o of lista) {
    if (performance.now() - tp > 12) { await pausa(); tp = performance.now(); }   // en tandas cortas: el mapa no se traba
    let id = null; for (let p = o; p; p = p.parent) if (p.userData.id !== undefined) { id = p.userData.id; break; }
    let obra = 0; for (let p = o; p; p = p.parent) if (p.userData.obra !== undefined) { obra = p.userData.obra; break; }
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    const k = firma(m); let b = baldes.get(k); if (!b) baldes.set(k, b = { m, partes: [], n: 0 });
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, cnt = pos.count;
    const P = new Float32Array(cnt * 3), N = new Float32Array(cnt * 3), U = new Float32Array(cnt * 2);
    const v = new THREE.Vector3(); nm.getNormalMatrix(o.matrixWorld);
    const espejo = o.matrixWorld.determinant() < 0;
    for (let i = 0; i < cnt; i++) {
      // si la malla está espejada, se invierte el orden de cada triángulo para no darla vuelta
      const j = espejo ? (i - i % 3) + [0, 2, 1][i % 3] : i;
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); P.set([v.x, v.y, v.z], j * 3);
      if (nor) { v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); N.set([v.x, v.y, v.z], j * 3); }
      if (uv) U.set([uv.getX(i), uv.getY(i)], j * 2);
    }
    if (g !== o.geometry) g.dispose();
    // líneas pintadas en el piso de las recetas (blancas, largas y finitas, al ras): en el mapa cruzaban el pasto sin
    // corresponder a nada (al sur de la Pileta y del San José). Se aplastan: el piso del mapa ya trae sus propias líneas.
    if (m && m.color && m.color.r + m.color.g + m.color.b > 2.2) for (let t = 0; t + 2 < cnt; t += 3) {
      const q = [0, 1, 2].map(k => [P[(t + k) * 3], P[(t + k) * 3 + 1], P[(t + k) * 3 + 2]]);
      if (q.some(w => w[1] > 0.25)) continue;
      const L = Math.max(Math.hypot(q[0][0] - q[1][0], q[0][2] - q[1][2]), Math.hypot(q[1][0] - q[2][0], q[1][2] - q[2][2]), Math.hypot(q[0][0] - q[2][0], q[0][2] - q[2][2]));
      const ar = Math.abs((q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[2][0] - q[0][0]) * (q[1][2] - q[0][2])) / 2;
      if (L > 12 && ar / L < 0.3) for (let k = 1; k < 3; k++) P.set(q[0], (t + k) * 3);
    }
    let OB = null;
    if (zonas[id]) for (const q of zonas[id]) if (!q.big) { const c = centroDe(q.poly); q.big = q.poly.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]) || 1; return [x + (x - c[0]) / d * 0.6, z + (z - c[1]) / d * 0.6]; }); }
    if (zonas[id]) for (let t = 0; t + 2 < cnt; t += 3) {
      // el triángulo entero adentro del ala (los techos y muros que cruzan el límite quedan con el edificio principal)
      const zn = zonas[id].find(q => [0, 1, 2].every(v => dentroDe(q.big, P[(t + v) * 3], P[(t + v) * 3 + 2]))); if (zn) { if (!OB) OB = new Float32Array(cnt).fill(obra); OB.fill(zn.obra, t, t + 3); }
    }
    b.partes.push({ P, N, U, id, obra, OB, t0: b.n / 3, nor: !!nor }); b.n += cnt;
  }
  const out = new THREE.Group();
  for (const b of baldes.values()) {
    const P = new Float32Array(b.n * 3), N = new Float32Array(b.n * 3), U = new Float32Array(b.n * 2), O = new Float32Array(b.n); let o = 0; const rangos = [];
    let faltaNormal = false;
    for (const p of b.partes) { const n = p.P.length / 3; P.set(p.P, o * 3); N.set(p.N, o * 3); U.set(p.U, o * 2); if (p.OB) O.set(p.OB, o); else O.fill(p.obra, o, o + n); rangos.push([p.t0, p.id, p.obra]); o += n; if (!p.nor) faltaNormal = true; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    g.setAttribute('aObra', new THREE.BufferAttribute(O, 1));   // a qué obra (parada o parte con año) pertenece: para el viaje en el tiempo
    if (faltaNormal) g.computeVertexNormals();
    g.computeBoundingSphere(); g.computeBoundingBox();
    const mesh = new THREE.Mesh(g, b.m); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.rangos = rangos;
    if (b.m.transparent) mesh.castShadow = false;
    out.add(mesh);
  }
  return out;
}
// grilla de 1 m con la altura máxima de los edificios y de qué parada es cada celda (0 = de ninguna): para saber si un
// edificio tapa el pin de otro desde la cámara. Se arma una vez con las mallas fusionadas, en tandas cortas.
async function grillaAlturas(fus, idx, saltar = new Set()) {
  const bb = new THREE.Box3().setFromObject(fus);
  const X0 = Math.floor(bb.min.x), Z0 = Math.floor(bb.min.z), NX = Math.ceil(bb.max.x) - X0 + 1, NZ = Math.ceil(bb.max.z) - Z0 + 1;
  const H = new Float32Array(NX * NZ), Q = new Uint8Array(NX * NZ);
  const marca = (x, z, y, q) => { const i = Math.floor(x) - X0, k = Math.floor(z) - Z0; if (i < 0 || k < 0 || i >= NX || k >= NZ) return;
    const c = k * NX + i; if (y > H[c]) { H[c] = y; Q[c] = q; } };
  let tp = performance.now();
  for (const m of fus.children) {
    if (m.material.transparent) continue;
    const A = m.geometry.attributes.position.array, R = m.userData.rangos, nt = A.length / 9; let ri = 0;
    for (let t = 0; t < nt; t++) {
      if ((t & 4095) === 0 && performance.now() - tp > 12) { await pausa(); tp = performance.now(); }
      while (ri + 1 < R.length && R[ri + 1][0] <= t) ri++;
      const a = t * 9, ax = A[a], ay = A[a + 1], az = A[a + 2], bx = A[a + 3], by = A[a + 4], bz = A[a + 5], cx = A[a + 6], cy = A[a + 7], cz = A[a + 8];
      const ym = Math.max(ay, by, cy); if (ym < 1.5 || saltar.has(R[ri][2])) continue;   // lo que ya no está no tapa ni corta la ruta
      const q = idx.get(R[ri][1]) || 0;
      marca(ax, az, ay, q); marca(bx, bz, by, q); marca(cx, cz, cy, q);
      const i0 = Math.floor(Math.min(ax, bx, cx)), i1 = Math.floor(Math.max(ax, bx, cx)), k0 = Math.floor(Math.min(az, bz, cz)), k1 = Math.floor(Math.max(az, bz, cz));
      if (i0 === i1 && k0 === k1) continue;
      const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(det) < 0.05) {   // pared (vertical): se marca la línea que proyecta, con su altura máxima
        const pts = [[ax, az], [bx, bz], [cx, cz]]; let u = pts[0], v = pts[1], L = 0;
        for (let x = 0; x < 3; x++) for (let y = x + 1; y < 3; y++) { const d = Math.hypot(pts[x][0] - pts[y][0], pts[x][1] - pts[y][1]); if (d > L) { L = d; u = pts[x]; v = pts[y]; } }
        const n = Math.ceil(L / 0.5); for (let j = 0; j <= n; j++) marca(u[0] + (v[0] - u[0]) * j / n, u[1] + (v[1] - u[1]) * j / n, ym, q);
        continue;
      }
      for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {   // techo o plano inclinado: altura en el centro de la celda
        const px = i + 0.5, pz = k + 0.5, l1 = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / det, l2 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / det, l3 = 1 - l1 - l2;
        if (l1 >= -0.02 && l2 >= -0.02 && l3 >= -0.02) marca(px, pz, l1 * ay + l2 * by + l3 * cy, q);
      }
    }
  }
  let max = 0; for (let i = 0; i < H.length; i++) if (H[i] > max) max = H[i];
  return { H, Q, X0, Z0, NX, NZ, max };
}
const rangoDeCara = (rangos, tri) => { let lo = 0, hi = rangos.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (rangos[mid][0] <= tri) lo = mid; else hi = mid - 1; } return rangos[lo]; };

// entradas que la receta no arma con puerta() (coordenadas locales de la receta: afuera x, z y el punto en la pared x, z)
const ESPECIALES = {
  teatro: [[13.1, 5.0, 13.1, 3.8]],          // entrada en arco rebajado del podio (E0..E1 = 10,6..15,6; frente del podio z = 3,8)
  sanjose: [[-21.05, -7.65, -19.85, -7.65]],  // portón corredizo de la esquina noreste (testero norte, u = 2,55)
};
// la pileta en el viaje en el tiempo: el vaso de la cubierta es la pileta de 1928 (la parada), la carpa que la techa es de 2019
// y la pileta exterior (Sanford Pool) es de 1996 (línea de tiempo de la parada: 1928 pileta nueva, 1996 la del Sanford, 2019 techada)
const VASO = new Set(['pisoint', 'bordeint', 'aguaint', 'azulejo', 'linea']);
function piletaPorAnio(g, obraDe) {
  const [carpa, exterior] = g.children;
  if (exterior) exterior.userData.obra = obraDe('@1996');
  if (carpa) { carpa.userData.obra = obraDe('@2019'); carpa.traverse(o => { if (o.isMesh && VASO.has(o.name)) o.userData.obra = obraDe('pileta'); }); }
}

/* ---------- viaje en el tiempo: lo que ya no está y las alas con año propio ----------
   Fuente: Pringle (2023), cap. 13, y Diego. Las claves "#..." no son paradas: la app decide su altura por año (OBRA_Y) y hoy no
   se ven, salvo las que siguen en pie. Las "@año" aparecen en ese año. */
// alas dentro de una receta (cajas en metros de la receta: [x0, z0], [x1, z1]) -> clave
const ZONAS_RECETA = {
  prep: [[[58.6, -15.6], [72.4, 8.1], '@2012']],          // bloque este renovado (prep-1): la extensión Peggy Robertson (probable)
  admisiones: [[[-11.2, -4.7], [-4.4, 0.3], '@1989']],    // anexo de 4,55 × 4,52 m y su pasillo (ampliación de 1989)
  // la sala de K4S (punta noroeste del ala girada, la vieja sala de música) que en 2027 pasa a ser la Sala de 2 años
  // (plano de Matías "Adecuación Sala de 2 años 2026-27"; acá solo el contorno aproximado del sector)
  kinder: [[[[33.54, 10.86], [43.32, 0.57], [47.82, 4.84], [38.04, 15.13]], 'sala2']],
};
// contornos del plano (por su centro [lon, lat]) que caen adentro de una receta y tienen otro año
const ZONAS_PLANO = [['sanatorio', [-58.2414907, -34.7237686], 'y1920']];   // las dos salas nuevas del San (1920)
// genéricos del plano con clave propia (por su centro [lon, lat])
const CLAVES_GEN = [[[-58.2401672, -34.7228472], '#tiro']];   // el edificio alargado detrás de la Guest House: polígono de tiro (1942), hoy depósito
// edificios que ya no existen, armados con el generador sobre el contorno de lo que hay hoy en su lugar.
// parte: [t0, t1, s0, s1] = fracción del largo y del ancho del contorno (rectángulo orientado por su lado más largo)
const VIEJOS = [
  { k: '#rooke', sid: 'houses', id: 'houses', parte: [0.04, 0.96, 0.02, 0.98],   // casa de la Quinta Rooke: 1 planta (1900), primer piso (1908), se quema en 1959
    pr: { nf: 2, roof: 'hip', rh: 2.6, rc: '#9A4632', h: 7.0, fh: 3.5, c: '#EDE3CC', wk: 'sash', sp: 3.2, wf: '#F4F1EA', wg: '#3E5068' } },
  { k: '#temporal', sid: 'houses', id: 'houses', parte: [0.1, 0.9, 0.12, 0.88],   // construcción temporaria después del incendio (1960-2000)
    pr: { nf: 1, roof: 'flat', h: 3.2, fh: 3.2, c: '#D8D1C0', rc: '#8A8D93', wk: 'sash', sp: 3.4, wf: '#F2F2EE', wg: '#587089' } },
  { k: '#caballerizas', sid: 'teatro', id: 'teatro', parte: [0.05, 0.5, 0.2, 0.62],   // caballerizas; desde 1916, sala de prefectos (demolidas en 1995)
    pr: { nf: 1, roof: 'gable', rh: 2.2, rc: '#7B5A44', h: 4.2, fh: 4.2, c: '#B8664A', wk: 'sash', sp: 3.6, wf: '#F4F1EA', wg: '#3E5068' } },
  { k: '#antartida', sid: 'teatro', id: 'teatro', parte: [0.58, 0.95, 0.3, 0.62],   // la "Antarctic hut" (1938-1995)
    pr: { nf: 1, roof: 'gable', rh: 1.1, rc: '#6E7680', h: 3.0, fh: 3.0, c: '#C9C5B8', wk: 'sash', sp: 3.0, wf: '#E8E8E2', wg: '#4A5A6A' } },
];
// rectángulo orientado de un contorno (eje = su lado más largo) y una parte de él
function ejes(ring) {
  let L = 0, u = [1, 0];
  for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > L) { L = d; u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; } }
  const v = [-u[1], u[0]], pu = ring.map(q => q[0] * u[0] + q[1] * u[1]), pv = ring.map(q => q[0] * v[0] + q[1] * v[1]);
  return { u, v, u0: Math.min(...pu), u1: Math.max(...pu), v0: Math.min(...pv), v1: Math.max(...pv) };
}
function parteDe(ring, [t0, t1, s0, s1]) {
  const e = ejes(ring), U = t => e.u0 + (e.u1 - e.u0) * t, W = s => e.v0 + (e.v1 - e.v0) * s;
  return [[t0, s0], [t1, s0], [t1, s1], [t0, s1]].map(([t, s]) => [e.u[0] * U(t) + e.v[0] * W(s), e.u[1] * U(t) + e.v[1] * W(s)]);
}
const areaDe = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
const centroDe = r => r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);

/* ---------- armado de la escena ---------- */
async function armarEscena(geo, base) {
  // obras: la clave de cada pieza para el viaje en el tiempo, como en el mapa (SK = pid ?? sid): la parada, el año de la parte
  // ("y1924") o '' (sin fecha). La 0 queda reservada: siempre visible.
  const obras = [null], obraDe = k => { let i = obras.indexOf(k); if (i < 0) { i = obras.length; obras.push(k); } return i; };
  const campus = geo.features.find(f => f.properties.k === 'campus');
  let lon0 = 0, lat0 = 0; { const r = anillo(campus.geometry); r.forEach(([a, b]) => { lon0 += a; lat0 += b; }); lon0 /= r.length; lat0 /= r.length; }
  const MX = 111320 * Math.cos(lat0 * Math.PI / 180), MZ = 110574;
  const P = ([lon, lat]) => [(lon - lon0) * MX, -(lat - lat0) * MZ];
  const blds = geo.features.filter(f => f.properties.k === 'bld').map(f => ({ pr: f.properties, ring: anillo(f.geometry).map(P) }));

  const UBIC = await fetch(new URL('ubicaciones.json?v=2', base)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const raiz = new THREE.Group();
  const fabrica = {}; for (const k in K.M) fabrica[k] = { m: K.M[k], map: K.M[k].map, color: K.M[k].color && K.M[k].color.clone(), ud: { ...K.M[k].userData } };
  const restaurar = () => {
    for (const k of Object.keys(K.M)) if (!fabrica[k]) delete K.M[k];
    for (const k in fabrica) { const f = fabrica[k]; K.M[k] = f.m; f.m.map = f.map; if (f.color) f.m.color.copy(f.color); f.m.userData = { ...f.ud }; f.m.needsUpdate = true; }
  };
  const propios = g => g.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });
  const lugares = {}, nulo = new THREE.Group(), ids1 = new Set(['maths-college']), tiempos = {}, zonas = {};
  // las puertas de cada receta: se envuelve puerta() del kit para dejar una marca (un triángulo '__puerta': centro del vano en la
  // pared, 1,2 m afuera, esquina de arriba) que después se lee ya ubicada y se saca de la escena. Las recetas no cambian.
  const Kp = Object.assign({}, K, { puerta(w, u, ww, hh, y0 = 0, o = {}) {
    K.puerta(w, u, ww, hh, y0, o); K.face('__puerta', [K.lp(w, u, y0, 0), K.lp(w, u, y0, 1.2), K.lp(w, u + ww / 2, y0 + hh, 0)]); } });
  const CONTORNO = { staffsan: 14, headhouse: 15 };   // contornos sin sid de las casas sin parada (como en la prueba)
  const claveDe = pr => pr ? (pr.pid || pr.sid || '') : '';
  for (const [id, nombre] of EDIFICIOS.concat(SIN_PARADA)) {
    await pausa();
    const t = performance.now();
    try {
      const u = UBIC[id]; if (!u) { console.warn('3D: sin ubicación', id); continue; }
      restaurar();
      const receta = (await import(`./edificios/${id}.js?v=14`)).default;
      const info = receta({ K: Kp, THREE, scene: nulo });
      K.armar(nulo);   // lo que la receta agregó después de armar el edificio (su parque): si no se vacía acá, aparece en el edificio siguiente
      const g = info.edificio; propios(g); nulo.clear();
      ids1.add(id);
      const piv = new THREE.Group(); g.position.set(-u.mc[0], 0, -u.mc[1]); piv.add(g); piv.rotation.y = u.giro; piv.position.set(u.x, 0, u.z);
      piv.userData.id = sinParada.has(id) ? null : id; raiz.add(piv);
      piv.userData.obra = obraDe(sinParada.has(id) ? claveDe(blds[CONTORNO[id]] && blds[CONTORNO[id]].pr) : id);
      if (id === 'pileta') piletaPorAnio(g, obraDe);
      piv.updateMatrixWorld(true);
      for (const z of ZONAS_RECETA[id] || []) { const k = z[z.length - 1], pts = z.length === 2 ? z[0] : [[z[0][0], z[0][1]], [z[1][0], z[0][1]], [z[1][0], z[1][1]], [z[0][0], z[1][1]]];
        (zonas[id] = zonas[id] || []).push({ obra: obraDe(k), poly: pts.map(([x, zz]) => { const w = g.localToWorld(new THREE.Vector3(x, 0, zz)); return [w.x, w.z]; }) }); }
      const puertas = [], marcas = [], A = new THREE.Vector3(), B = new THREE.Vector3(), Cq = new THREE.Vector3();
      g.traverse(o => { if (o.isMesh && o.name === '__puerta') marcas.push(o); });
      for (const m of marcas) { const p = m.geometry.attributes.position;
        for (let i = 0; i + 2 < p.count; i += 3) { A.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); B.fromBufferAttribute(p, i + 1).applyMatrix4(m.matrixWorld); Cq.fromBufferAttribute(p, i + 2).applyMatrix4(m.matrixWorld);
          puertas.push({ x: B.x, z: B.z, wx: A.x, wz: A.z, y0: A.y, ww: 2 * Math.hypot(Cq.x - A.x, Cq.z - A.z), hh: Cq.y - A.y }); }
        m.parent.remove(m); m.geometry.dispose(); }
      for (const [xo, zo, xw, zw] of ESPECIALES[id] || []) { const o = g.localToWorld(new THREE.Vector3(xo, 0, zo)), w = g.localToWorld(new THREE.Vector3(xw, 0, zw));
        puertas.push({ x: o.x, z: o.z, wx: w.x, wz: w.z, y0: 0, ww: 2, hh: 2.4, especial: true }); }
      const bb = new THREE.Box3().setFromObject(piv);
      lugares[id] = { nombre, piv, g, cams: info.cams, puertas, caja: bb, c: bb.getCenter(new THREE.Vector3()), top: bb.max.y, parada: !sinParada.has(id) };
    } catch (e) { console.error('3D', id, e); }
    tiempos[id] = Math.round(performance.now() - t);
  }
  await pausa();
  // el resto del campus: misma regla que la prueba
  const t1 = performance.now();
  const ocupado = Object.values(lugares).map(l => l.c), vistos = new Set(), recetas = Object.values(lugares).map(l => l.piv);
  raiz.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0), o3 = new THREE.Vector3();
  const usados = [];   // índice (entre los 'bld') de cada contorno que se dibuja como genérico
  blds.forEach((b, bi) => {
    if (b.pr.sid && ids1.has(b.pr.sid)) return;
    const c = b.ring.reduce((s, p) => [s[0] + p[0] / b.ring.length, s[1] + p[1] / b.ring.length], [0, 0]);
    if (!b.pr.sid && ocupado.some(o => Math.hypot(o.x - c[0], o.z - c[1]) < 6)) return;
    { const k = Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + b.ring.length; if (vistos.has(k)) return; vistos.add(k); }
    if (!b.pr.sid && !CONFIRMADOS.some(([x, z, n]) => Math.hypot(x - c[0], z - c[1]) < 4 && (!n || n === b.ring.length))) return;
    { let n = 0, den = 0;
      const [x0, x1] = [Math.min(...b.ring.map(p => p[0])), Math.max(...b.ring.map(p => p[0]))], [z0, z1] = [Math.min(...b.ring.map(p => p[1])), Math.max(...b.ring.map(p => p[1]))];
      const dentro = (x, z) => { let c = false; for (let i = 0, j = b.ring.length - 1; i < b.ring.length; j = i++) { const [xi, zi] = b.ring[i], [xj, zj] = b.ring[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = x0 + (x1 - x0) * (i + .5) / 5, z = z0 + (z1 - z0) * (j + .5) / 5; if (!dentro(x, z)) continue; den++;
        ray.set(o3.set(x, 60, z), abajo); if (ray.intersectObjects(recetas, true).some(h => h.point.y > 1.5)) n++; }
      if (den && n / den > 0.5) return; }
    let g = null;
    if ((b.pr.h || 4) >= 1) { try { g = crearGenerico(K, b.ring, b.pr); } catch (e) { console.warn('generico', b.pr.sid, e); } }
    if (!g) {
      const sh = new THREE.Shape(b.ring.map(([x, z]) => new THREE.Vector2(x, -z)));
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: b.pr.h || 4, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: new THREE.Color(b.pr.c || '#d8d2c4').lerp(new THREE.Color('#ffffff'), .25), roughness: .9 }));
      m.rotation.x = -Math.PI / 2; g = new THREE.Group(); g.add(m);
    }
    // un genérico con parada (p. ej. School House) abre su ficha; los sin nombre, no
    const cg = CLAVES_GEN.find(([ll]) => { const [x, z] = P(ll); return Math.hypot(x - c[0], z - c[1]) < 3; });
    g.userData.id = b.pr.sid || null; g.userData.obra = obraDe(cg ? cg[1] : claveDe(b.pr)); raiz.add(g); usados.push(bi);
  });
  const claveExtra = n => n === 'Flag Pole Cottage' ? 'y1924' : '';
  for (const e of EXTRA) { try { const g = crearGenerico(K, e.ring, e.pr); g.name = e.n; g.userData.id = null; g.userData.obra = obraDe(claveExtra(e.n)); raiz.add(g); } catch (err) { console.warn('extra', e.n, err); } }
  // alas con año propio que en el plano son un contorno aparte y en 3D quedaron adentro de una receta
  for (const [id, ll, k] of ZONAS_PLANO) { const [x, z] = P(ll); const b = blds.find(q => !q.pr.sid && Math.hypot(...centroDe(q.ring.slice(0, -1)).map((v, i) => v - [x, z][i])) < 1.5);
    if (b) (zonas[id] = zonas[id] || []).push({ obra: obraDe(k), poly: b.ring }); }
  // lo que ya no está: casa Rooke, construcción temporaria, caballerizas, Antarctic hut
  const anilloSid = sid => blds.filter(q => q.pr.sid === sid).map(q => q.ring.slice(0, -1)).sort((a, b) => areaDe(b) - areaDe(a))[0];
  for (const v of VIEJOS) { try { const r0 = anilloSid(v.sid); if (!r0) continue;
    const g = crearGenerico(K, parteDe(r0, v.parte), v.pr); g.name = v.k; g.userData.id = v.id || null; g.userData.obra = obraDe(v.k); raiz.add(g); } catch (err) { console.warn('viejo', v.k, err); } }
  // octógono de Música y galpón del polígono de tiro, con sus medidas
  for (const [f, k] of [[crearSalaMusica, '@2012'], [crearGalpon, '#tiro']]) try { const g = f(K); g.userData.id = null; g.userData.obra = obraDe(k); raiz.add(g); } catch (err) { console.warn('musica', k, err); }
  // garitas y portones de las entradas (no son parada ni tapan la ruta)
  const entradas = [];
  try { for (const { obra, g } of crearEntradas(K, THREE)) { g.userData.id = null; g.userData.obra = obraDe(obra); g.userData.entrada = true; raiz.add(g); entradas.push(obraDe(obra)); } } catch (err) { console.warn('entradas', err); }
  tiempos._resto = Math.round(performance.now() - t1);
  await pausa();
  const t2 = performance.now();
  let mallas = 0; raiz.traverse(o => { if (o.isMesh) mallas++; });
  const fus = await fusionar(raiz, zonas);
  tiempos._fusion = Math.round(performance.now() - t2);
  return { fus, raiz, obras, lugares, P, lon0, lat0, MX, MZ, usados, tiempos, mallas, blds, zonas, entradas };
}

/* ---------- la capa ---------- */
export async function crear3D({ map, estado, geojson, preparar, alCambiarHora, pines = {}, arboles: arbolesUrl, base: baseUrl, faroles: farolesUrl }) {
  const base = new URL('./', import.meta.url);
  const T0 = performance.now();
  const geo = await fetch(geojson).then(r => r.json());
  if (preparar) preparar(geo);   // la app le pone a cada contorno su año (pid), igual que en el mapa
  const E = await armarEscena(geo, base);
  const { fus, lugares, P, lon0, lat0, MX, MZ, obras } = E;
  const movil = matchMedia('(pointer:coarse)').matches || innerWidth < 800;

  // ---- lo que se calcula con la escena sin fusionar; después se suelta (en el celular eran ~120 MB) ----
  const rayo = new THREE.Raycaster(), abajo = new THREE.Vector3(0, -1, 0);
  E.raiz.updateMatrixWorld(true);
  let cajas = E.raiz.children.map(o => ({ o, id: o.userData.id, b: new THREE.Box3().setFromObject(o) }));
  const enPunto = (x, z) => cajas.filter(c => x >= c.b.min.x && x <= c.b.max.x && z >= c.b.min.z && z <= c.b.max.z);
  const alturaEn = (x, z) => { rayo.set(new THREE.Vector3(x, 150, z), abajo); rayo.far = Infinity; let y = 0;
    for (const c of enPunto(x, z)) { const h = rayo.intersectObject(c.o, true).find(q => q.point.y > 1.5); if (h && h.point.y > y) y = h.point.y; } return y; };
  // altura del techo debajo de cada pin (el pin se dibuja arriba del techo)
  const techos = {}; for (const id in pines) { const [x, z] = P(pines[id]); techos[id] = alturaEn(x, z); }
  // árboles del plano que tocan un edificio modelado: se sacan (sus copas verdes translúcidas tapaban o lavaban el edificio)
  let arboles = null;
  if (arbolesUrl) try {
    const fc = await fetch(arbolesUrl).then(r => r.json());
    arboles = { todos: fc, libres: { type: 'FeatureCollection', features: fc.features.filter(f => {
      if (f.properties && f.properties.c) return true;   // ya vienen ubicados fuera de los edificios
      const r = anillo(f.geometry).slice(0, -1).map(P); if (!r.length) return true;
      const c = r.reduce((s, q) => [s[0] + q[0] / r.length, s[1] + q[1] / r.length], [0, 0]);
      const borde = r.filter((q, i) => i % Math.max(1, Math.floor(r.length / 12)) === 0);   // la copa y un margen de 25 % alrededor
      return ![c].concat(borde, borde.map(q => [c[0] + (q[0] - c[0]) * 1.25, c[1] + (q[1] - c[1]) * 1.25])).some(q => alturaEn(q[0], q[1]) > 1.5);
    }) } };
  } catch (e) { console.warn('3D: árboles', e); }
  // para saber si un edificio tapa el pin de otro: grilla de alturas (las cajas de los edificios girados se pisaban entre sí)
  const idx = new Map(Object.keys(lugares).map((id, i) => [id, i + 1]));
  const tg = performance.now(), grilla = await grillaAlturas(fus, idx, new Set(VIEJOS.map(v => obras.indexOf(v.k)).concat(E.entradas))); E.tiempos._grilla = Math.round(performance.now() - tg);
  const DEV = /[?&]paradas3d\b/.test(location.search);   // ?paradas3d: se conserva la escena para regenerar la tabla P3D
  if (!DEV) { cajas = null; for (const id in lugares) { delete lugares[id].piv; delete lugares[id].g; } E.raiz = null; }

  const scene = new THREE.Scene(), mundo = new THREE.Group(); scene.add(mundo); mundo.add(fus);
  // viaje en el tiempo: cada obra tiene una escala de altura (0 = todavía no existe, 1 = completa) que se aplica en la GPU,
  // así los edificios crecen en su año sin rearmar las mallas fusionadas. También vale para la sombra y la sombra de contacto.
  const NV = Math.ceil(obras.length / 4), uCrece = { value: Array.from({ length: NV }, () => new THREE.Vector4(1, 1, 1, 1)) };
  const crece = new Float32Array(obras.length).fill(1);
  // y cómo se ve cada obra en ese año (uModo): 0 normal, 1 protagonista (color y un brillo suave que late), 2 atenuada
  // (desaturada y clara), 3 fantasma (obra en construcción o proyecto: trama translúcida naranja), 4 incendio (brasa oscura que
  // late), 5 lo que ya no está (sepia gris, un edificio de antes)
  const uModo = { value: Array.from({ length: NV }, () => new THREE.Vector4(0, 0, 0, 0)) }, uT = { value: 0 }, modo = new Float32Array(obras.length);
  const parche = sh => {
    sh.uniforms.uCrece = uCrece; sh.uniforms.uModo = uModo; sh.uniforms.uT = uT;
    const leer = n => `{ int io = int(aObra + 0.5); vec4 q = ${n}[io / 4]; int r = io - (io / 4) * 4; _v = r == 0 ? q.x : r == 1 ? q.y : r == 2 ? q.z : q.w; }`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float aObra;\nuniform vec4 uCrece[${NV}];\nuniform vec4 uModo[${NV}];\nvarying float vModo;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  { float _v; ${leer('uModo')} vModo = _v; ${leer('uCrece')}
    if (_v <= 0.0) transformed = vec3(0.0, -1.0e4, 0.0); else transformed.y *= _v; }`);
    if (sh.fragmentShader.includes('#include <dithering_fragment>'))
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vModo;\nuniform float uT;')
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
  { float md = floor(vModo + 0.5); vec3 c = gl_FragColor.rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)), p = 0.5 + 0.5 * sin(uT * 3.2);
    if (md == 1.0) c = c * (1.12 + 0.12 * p) + vec3(0.20, 0.13, 0.03) * (0.55 + 0.45 * p);
    else if (md == 2.0) c = mix(c, vec3(l * 0.5 + 0.45), 0.62);
    else if (md == 3.0) { vec2 g = floor(gl_FragCoord.xy); if (mod(g.x + 2.0 * g.y, 3.0) < 0.5) discard; c = mix(vec3(l * 0.5 + 0.3), vec3(0.95, 0.52, 0.18), 0.75) * (0.9 + 0.2 * p); }
    else if (md == 4.0) c = mix(c * 0.25, vec3(0.20, 0.07, 0.03), 0.6) + vec3(0.55, 0.16, 0.02) * (0.35 + 0.45 * p) * (1.0 - l);
    else if (md == 5.0) c = mix(c, vec3(l * 0.5 + 0.42) * vec3(1.04, 0.95, 0.80), 0.75);
    gl_FragColor.rgb = c; }`);
  };
  const conCrece = m => { m.onBeforeCompile = parche; m.customProgramCacheKey = () => 'crece2' + NV; return m; };
  fus.children.forEach(o => {
    conCrece(o.material);
    o.customDepthMaterial = conCrece(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
    // las mallas fusionadas abarcan todo el campus: sin descarte por cámara (con la cámara derivada del mapa no conviene arriesgar)
    o.frustumCulled = false;
  });
  // luces de noche: los vidrios 'glass' (la mitad de las ventanas; 'glassOff' quedan apagadas), vitrales y faroles
  const luces = { glass: [], vitral: [], farol: [] };
  fus.children.forEach(o => { const m = o.material, k = m.name === 'glass' ? 'glass' : m.name === 'vitral' ? 'vitral' : /^farol/.test(m.name || '') ? 'farol' : null; if (k && !luces[k].includes(m)) luces[k].push(m); });

  // extensión de lo dibujado (para el piso que recibe la sombra)
  const caja = new THREE.Box3(); fus.children.forEach(m => caja.union(m.geometry.boundingBox)); const ctr = caja.getCenter(new THREE.Vector3()), tam = caja.getSize(new THREE.Vector3());
  const AW = tam.x + 120, AD = tam.z + 120;
  // piso invisible que solo muestra la sombra del sol sobre el mapa (calles, pasto o satélite)
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(AW, AD), new THREE.ShadowMaterial({ opacity: 0.5, depthWrite: false }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(ctr.x, 0.05, ctr.z); piso.receiveShadow = true; piso.renderOrder = 1; mundo.add(piso);
  // piso del campus con texturas (3d/piso.js): pasto, caminos, canchas, playas y pileta, que reciben la sombra del sol de verdad.
  // Afuera del contorno del campus (calles, vecinos) sigue el piso invisible de sombra, con un hueco donde está el piso nuevo.
  let suelo = null, pisoFuera = null, baseFC = null;
  if (baseUrl) try {
    const tp = performance.now();
    baseFC = await fetch(baseUrl).then(r => r.json());
    suelo = crearPiso(baseFC, P, arboles && arboles.todos.features.filter(f => f.properties && f.properties.c).map(f => [...P(f.properties.c), f.properties.r]));
    mundo.add(suelo.grupo);
    if (suelo.contorno) {
      const sh = new THREE.Shape([[-AW / 2, -AD / 2], [AW / 2, -AD / 2], [AW / 2, AD / 2], [-AW / 2, AD / 2]].map(([a, b]) => new THREE.Vector2(ctr.x + a, -(ctr.z + b))));
      sh.holes.push(new THREE.Path(suelo.contorno.map(([x, z]) => new THREE.Vector2(x, -z))));
      pisoFuera = new THREE.Mesh(new THREE.ShapeGeometry(sh), piso.material);
      pisoFuera.rotation.x = -Math.PI / 2; pisoFuera.position.y = 0.05; pisoFuera.receiveShadow = true; pisoFuera.renderOrder = 1; pisoFuera.visible = false; mundo.add(pisoFuera);
    }
    E.tiempos._piso = Math.round(performance.now() - tp);
  } catch (e) { console.warn('3D: piso', e); suelo = null; }
  // faroles y reflectores: se ven en el campus de hoy (no hay fecha de cada uno) y de noche se prenden
  let faroles = null;
  if (farolesUrl) try {
    faroles = crearFaroles(await fetch(farolesUrl).then(r => r.json()), P);
    faroles.suelo.traverse(o => o.layers.set(1)); mundo.add(faroles.grupo, faroles.suelo);
  } catch (e) { console.warn('3D: faroles', e); faroles = null; }
  // jardín de Jackson: va con los faroles (campus de hoy, no en la vista plana ni en la pasada de sombra de contacto)
  try { const u = (await fetch(new URL('ubicaciones.json?v=2', import.meta.url)).then(r => r.json())).admisiones; if (faroles && u) faroles.grupo.add(crearJardin(u).grupo); } catch (e) { console.warn('3D: jardin', e); }
  // arcos y red de las canchitas de Prep: igual que el jardín, solo en el campus de hoy
  try { if (faroles) faroles.grupo.add(crearCanchitas().grupo); } catch (e) { console.warn('3D: canchitas', e); }
  // sombra de contacto (oclusión ambiental barata): la huella de los edificios vista desde arriba, desenfocada, sobre el piso
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(AW, AD), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }));
  ao.rotation.x = -Math.PI / 2; ao.position.set(ctr.x, 0.04, ctr.z); ao.renderOrder = 0; ao.visible = false; mundo.add(ao);

  /* ---- viaje en el tiempo: dibujos sobre el piso (huellas punteadas, campos y terrenos resaltados con borde que corre,
     usos de antes) y andamios. La app manda la lista de cada año con api.historia(); acá solo se dibuja. ---- */
  const hist = new THREE.Group(); hist.name = 'historia'; mundo.add(hist);
  let cajasObra = null;   // caja de cada obra en metros (para encuadrar los hitos)
  let histClave = '', histAnima = false, piletaExt = true;
  const matCinta = (c, op, corre) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uT, uC: { value: new THREE.Color(c) }, uO: { value: op }, uV: { value: corre ? 1.6 : 0 } },
    vertexShader: 'attribute float aD; varying float vD; void main(){ vD = aD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT, uO, uV; uniform vec3 uC; varying float vD; void main(){ if (fract((vD - uT * uV) / 3.2) > 0.55) discard; gl_FragColor = vec4(uC, uO); }' });
  // cinta de ancho w a lo largo de un anillo cerrado [[x, z]...] (aD = distancia recorrida, para el punteado)
  function cinta(r, w, y) {
    const pos = [], dd = [], idx = []; let d = 0;
    for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
      const nx = -(b[1] - a[1]) / L * w / 2, nz = (b[0] - a[0]) / L * w / 2, k = pos.length / 3;
      pos.push(a[0] + nx, y, a[1] + nz, a[0] - nx, y, a[1] - nz, b[0] + nx, y, b[1] + nz, b[0] - nx, y, b[1] - nz); dd.push(d, d, d + L, d + L); d += L;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(dd, 1)); g.setIndex(idx); return g;
  }
  function relleno(r, c, op, y) {
    const sh = new THREE.Shape(r.map(([x, z]) => new THREE.Vector2(x, -z)));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: Math.min(0.8, op * 1.5), depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; return m;
  }
  const anillosDe = sid => E.blds.filter(q => q.pr.sid === sid).map(q => q.ring.slice(0, -1));
  const anilloBase = f => (f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates[0][0]).slice(0, -1).map(P);
  function campoBase(dep, cerca) {
    if (!baseFC) return null; const [x, z] = P(cerca); let best = null, bd = Infinity;
    for (const f of baseFC.features) { const pr = f.properties; if (!/Polygon/.test(f.geometry.type) || (pr.dep || pr.k) !== dep) continue;
      const c = centroDe(anilloBase(f)), d = Math.hypot(c[0] - x, c[1] - z); if (d < bd) { bd = d; best = f; } }
    return best && bd < 60 ? anilloBase(best) : null;
  }
  function andamio(r, h, grupo) {   // postes y tablones naranjas alrededor de la huella, cada ~3 m
    const e = ejes(r), m = new THREE.MeshStandardMaterial({ color: 0xD9822B, roughness: .6, metalness: .2 }), tab = new THREE.MeshStandardMaterial({ color: 0xB8925A, roughness: .8 });
    const esq = parteDe(r, [-0.03, 1.03, -0.06, 1.06]), geoP = new THREE.BoxGeometry(0.12, h, 0.12);
    for (let i = 0; i < 4; i++) { const a = esq[i], b = esq[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3));
      for (let j = 0; j < n; j++) { const t = j / n, p = new THREE.Mesh(geoP, m); p.position.set(a[0] + (b[0] - a[0]) * t, h / 2, a[1] + (b[1] - a[1]) * t); grupo.add(p); }
      for (let y = 2; y < h; y += 2) { const t = new THREE.Mesh(new THREE.BoxGeometry(L, 0.08, 0.5), y % 4 ? m : tab); t.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); t.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); grupo.add(t); } }
    void e;
  }
  // envolvente convexa de puntos [x, z], con un margen m (metros) hacia afuera
  function envolvente(pts, m = 0) {
    const q = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = []; for (const p of q) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of q.reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    const h = lo.slice(0, -1).concat(hi.slice(0, -1)), c = centroDe(h);
    return m ? h.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]) || 1; return [x + (x - c[0]) / d * m, z + (z - c[1]) / d * m]; }) : h;
  }
  // eje de las canchas (el campus no está alineado al norte): el lado largo de la cancha de rugby más grande del piso
  let ejeCampus = null;
  const eje = () => { if (ejeCampus) return ejeCampus; let r = null, A = 0;
    if (baseFC) for (const f of baseFC.features) if (f.properties.dep === 'rugby' && /Polygon/.test(f.geometry.type)) { const q = anilloBase(f), a = areaDe(q); if (a > A) { A = a; r = q; } }
    return (ejeCampus = r ? ejes(r).u : [1, 0]); };
  function anillosArea(c) {
    if (c.ll) return [c.ll.map(P)];
    if (c.ids) return [envolvente(c.ids.flatMap(anillosDe).flat(), c.margen || 0)];
    if (c.campos) { const rs = c.campos.map(([d, ll]) => campoBase(d, ll)).filter(Boolean); return rs.length ? [envolvente(rs.flat(), c.margen || 0)] : []; }
    if (c.id) { const rs = anillosDe(c.id).sort((a, b) => areaDe(b) - areaDe(a)); return rs.length ? [c.parte ? parteDe(rs[0], c.parte) : rs[0]] : []; }
    if (c.centro) {   // rectángulo (lado [largo, ancho]) u óvalo (ovalo: [a, b]) alineado con las canchas
      let [x, z] = P(c.centro); const u = eje(), v = [-u[1], u[0]];
      if (c.alejar) {   // del otro lado de la calle: corrido a lo largo de las canchas (perpendicular a Guido), lejos de ese punto
        const [ax, az] = P(c.alejar), sg = Math.sign((x - ax) * u[0] + (z - az) * u[1]) || 1, d = c.lado[0] / 2 + 14;
        x += u[0] * sg * d; z += u[1] * sg * d; }
      if (c.ovalo) return [Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2, a = Math.cos(t) * c.ovalo[0], b = Math.sin(t) * c.ovalo[1]; return [x + u[0] * a + v[0] * b, z + u[1] * a + v[1] * b]; })];
      const [L, W] = c.lado; return [[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + u[0] * a * L / 2 + v[0] * b * W / 2, z + u[1] * a * L / 2 + v[1] * b * W / 2])];
    }
    return [];
  }
  function armarHistoria(capas) {
    for (const o of [...hist.children]) { hist.remove(o); o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material) q.material.dispose(); }); }
    histAnima = false;
    for (const [ci, c] of (capas || []).entries()) try {
      let anillos = [];
      if (c.t === 'huella' || c.t === 'andamio') anillos = anillosDe(c.id);
      else if (c.t === 'area') anillos = anillosArea(c);
      else if (c.t === 'campo') { const r = campoBase(c.dep, c.cerca); if (r) anillos = [r]; }
      else if (c.t === 'volumen') {   // obra en proyecto dentro de un edificio (sector de una receta): caja naranja translúcida
        const z = Object.values(E.zonas || {}).flat().find(q => obras[q.obra] === c.obra); if (!z) continue;
        const g = new THREE.Group(); g.userData.capa = c.t; g.userData.i = ci; g.userData.fondo = false;
        const sh = new THREE.Shape(z.poly.map(([x, zz]) => new THREE.Vector2(x, -zz)));
        const geo = new THREE.ExtrudeGeometry(sh, { depth: c.h || 6, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
        const col = new THREE.Color(c.c || '#F28C28');
        const caja = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false }));
        const aristas = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: col, toneMapped: false }));
        caja.renderOrder = aristas.renderOrder = 6; g.add(caja, aristas); g.position.y = 0.1; hist.add(g); histAnima = true; continue;
      }
      if (!anillos.length) continue;
      const g = new THREE.Group(); g.userData.capa = c.t; g.userData.i = ci; g.userData.fondo = !!c.fondo;   // fondo: dibujo que dura años (no se encuadra)
      if (c.t === 'andamio') { andamio(anillos.sort((a, b) => areaDe(b) - areaDe(a))[0], c.h || 8, g); g.traverse(q => { q.castShadow = true; }); }
      else for (const r of anillos) {
        const corre = c.t !== 'huella', col = c.c || (c.t === 'huella' ? '#B8742E' : '#F2B544');
        if (c.t !== 'huella' || c.lleno) g.add(relleno(r, col, c.op || (c.t === 'huella' ? 0.18 : 0.34), 0.14));
        const ln = new THREE.Mesh(cinta(r, c.t === 'huella' ? 0.6 : 1.1, 0.16), matCinta(col, 0.95, corre)); g.add(ln); if (corre) histAnima = true;
      }
      if (c.t !== 'andamio') g.traverse(q => { q.renderOrder = 5; });   // con los edificios (capa 0): quedan arriba del piso, sea el de three o el de MapLibre
      hist.add(g);
    } catch (e) { console.warn('3D: historia', c.t, e); }
  }
  const piletasPiso = () => suelo ? suelo.grupo.children.filter(o => o.userData.clase === 'pool') : [];   // agua y borde de la pileta descubierta (3d/piso.js)
  // año del piso: va del que se mostraba al nuevo en ~0,6 s (las superficies aparecen y se funden en orden); hoy = 9999
  let anioObj = 9999, anioVel = 0;
  function pasoAnio(dt) {
    if (!suelo) return false; const u = suelo.uAnio, d = anioObj - u.value; if (!d) return false;
    if (Math.abs(d) > 400 || u.value > 3000) { u.value = anioObj; return true; }
    const paso = Math.max(Math.abs(anioVel), 2) * dt; u.value = Math.abs(d) <= paso ? anioObj : u.value + Math.sign(d) * paso; return true;
  }
  let tAnio = 0;

  const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x4a5a3a, 0.6); mundo.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true;
  const SM = movil ? 2048 : 4096; sun.shadow.mapSize.set(SM, SM);
  Object.assign(sun.shadow.camera, { left: -320, right: 320, top: 320, bottom: -320, near: 1, far: 1400 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.3;
  mundo.add(sun, sun.target);
  const sky = new Sky(); sky.scale.setScalar(20000);
  const U = sky.material.uniforms; U.turbidity.value = 5; U.rayleigh.value = 1.3; U.mieCoefficient.value = 0.004; U.mieDirectionalG.value = 0.8;
  const skyEnv = new THREE.Scene(); skyEnv.add(sky);

  // matriz: local three (x este, y arriba, z sur, metros de la prueba) -> MercatorCoordinate de MapLibre (x este, y sur, z arriba).
  // Se usa la misma proyección que la prueba (P): x = Δlon·MX, z = -Δlat·MZ, y se pasa a Mercator con la derivada en lat0.
  const o0 = maplibregl.MercatorCoordinate.fromLngLat([lon0, lat0], 0);
  const kx = 1 / (MX * 360), kz = 1 / (MZ * 360 * Math.cos(lat0 * Math.PI / 180)), ky = o0.meterInMercatorCoordinateUnits();
  const modelo = new THREE.Matrix4().set(kx, 0, 0, o0.x, 0, 0, kz, o0.y, 0, ky, 0, 0, 0, 0, 0, 1);
  const lngLatALocal = (lng, lat) => P([lng, lat]);

  const camera = new THREE.PerspectiveCamera(); camera.matrixAutoUpdate = true;
  // cámara que no ve nada (lejos, bajo tierra): sirve para dibujar solo el mapa de sombras (las luces se juntan igual)
  const nadie = new THREE.PerspectiveCamera(1, 1, 1, 2); nadie.position.set(0, -1e5, 0); nadie.lookAt(0, -2e5, 0); nadie.updateMatrixWorld(true);
  const full = new THREE.Matrix4(), inv = new THREE.Matrix4(), tC = new THREE.Matrix4(), v4 = new THREE.Vector4(), C = new THREE.Vector3();
  function ponerCamara(m) {
    full.fromArray(m).multiply(modelo); inv.copy(full).invert();
    v4.set(0, 0, 1, 0).applyMatrix4(inv); C.set(v4.x / v4.w, v4.y / v4.w, v4.z / v4.w);   // centro de la cámara en metros locales
    camera.position.copy(C); camera.updateMatrixWorld(true);
    camera.projectionMatrix.copy(full).multiply(tC.makeTranslation(C.x, C.y, C.z)); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  let renderer = null, gl0 = null, envRT = null, pmrem = null, envSucio = true, aoHecho = false, aoT = 0;   // aoT: cuándo cambió la planta (rehacer la sombra de contacto)
  let modosAnima = false;
  let hora = horaPorDefecto(false), horaManual = false, solDeHoy = false, nocheAnt = null, visible = false, fantasma = false, plano = false, conSuelo = true;
  let rt = null, quad = null;
  const st = { fr: 0, t: performance.now(), fps: 0, ms: 0 };

  function aplicarHora() {
    const { el, dir } = solDe(hora, solDeHoy ? new Date() : DIA_FIJO);
    U.sunPosition.value.copy(dir); sun.userData.dir = dir;
    const day = clamp(el / 12, 0, 1), warm = clamp(el / 30, 0, 1), night = 1 - clamp((el + 4) / 10, 0, 1);
    sun.intensity = 3.6 * day; sun.color.setHSL(0.08, 0.85, lerp(0.6, 0.96, warm)); hemi.intensity = 0.08 + 0.16 * day;
    if (renderer) renderer.toneMappingExposure = lerp(0.55, 0.4, day) + 0.1 * night;
    luces.glass.forEach(m => m.emissiveIntensity = 1.8 * night); luces.vitral.forEach(m => m.emissiveIntensity = 1.2 * night);
    luces.farol.forEach(m => m.emissiveIntensity = 5 * night);
    piso.material.opacity = 0.5 * day; ao.material.opacity = lerp(0.18, 0.5, day); if (suelo) suelo.noche(night); if (faroles) faroles.noche(night);
    sombraClave = '';   // fuerza a recalcular la sombra
    // el mapa base: la curva de noche de las luces, más un poco de penumbra cuando el sol está bajo (los edificios ya se apagan)
    oscuro = clamp(night + (1 - day) * 0.25, 0, 1); if (alCambiarHora) alCambiarHora(night);   // el mapa base se oscurece con la misma curva
  }
  let oscuro = 0;

  // la sombra cubre solo la zona que se mira (de cerca, nítida); se recalcula solo si cambia el sol o la zona
  let sombraClave = '';
  const RMAX = Math.ceil(Math.max(AW, AD) / 20) * 10 + 20;   // de lejos (zoom 15) la sombra alcanza todo el campus
  function ajustarSombra() {
    const c = map.getCenter(), [cx, cz] = lngLatALocal(c.lng, c.lat);
    const d = Math.hypot(C.x - cx, C.y, C.z - cz), r = clamp(Math.round(d * (movil ? 0.7 : 0.9) / 10) * 10, movil ? 30 : 40, RMAX), paso = r / 4;
    const sx = Math.round(cx / paso) * paso, sz = Math.round(cz / paso) * paso, k = r + ',' + sx + ',' + sz;
    if (k === sombraClave) return; sombraClave = k;
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.04 + r / 1200;
    sun.shadow.camera.far = Math.max(1400, r * 4);
    sun.target.position.set(sx, 0, sz); sun.position.copy(sun.userData.dir).multiplyScalar(Math.max(600, r * 2)).add(sun.target.position);
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    if (renderer) renderer.shadowMap.needsUpdate = true;
  }

  // sombra de contacto: se dibuja una sola vez la planta baja (0 a 2,5 m) desde arriba y se desenfoca en un canvas
  function hacerAO() {
    const R = movil ? 1024 : 2048, t = new THREE.WebGLRenderTarget(R, R);
    // mirando hacia abajo con "arriba" = -z (norte): la derecha de la imagen es el este
    const cam = new THREE.OrthographicCamera(-AW / 2, AW / 2, AD / 2, -AD / 2, 0, 2.5);
    cam.position.set(ctr.x, 2.5, ctr.z); cam.up.set(0, 0, -1); cam.lookAt(ctr.x, 0, ctr.z); cam.updateMatrixWorld(true);
    const blanco = conCrece(new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
    const vis = [piso.visible, ao.visible, suelo ? suelo.grupo.visible : false, pisoFuera ? pisoFuera.visible : false];
    const verFar = faroles && faroles.grupo.visible; if (faroles) faroles.grupo.visible = faroles.suelo.visible = false;
    piso.visible = ao.visible = hist.visible = false; if (suelo) suelo.grupo.visible = false; if (pisoFuera) pisoFuera.visible = false;
    scene.overrideMaterial = blanco; const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(t); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
    scene.overrideMaterial = null; renderer.toneMapping = tm; renderer.setClearColor(0x000000, 0); [piso.visible, ao.visible] = vis; hist.visible = true; if (faroles) faroles.grupo.visible = faroles.suelo.visible = verFar; if (suelo) suelo.grupo.visible = vis[2]; if (pisoFuera) pisoFuera.visible = vis[3];
    const px = new Uint8Array(R * R * 4); renderer.readRenderTargetPixels(t, 0, 0, R, R, px); t.dispose(); blanco.dispose();
    const a = document.createElement('canvas'); a.width = a.height = R; const ax = a.getContext('2d'); const im = ax.createImageData(R, R);
    for (let y = 0; y < R; y++) im.data.set(px.subarray((R - 1 - y) * R * 4, (R - y) * R * 4), y * R * 4);   // readPixels viene de abajo hacia arriba
    ax.putImageData(im, 0, 0);
    // desenfoque barato que anda en todos los navegadores: achicar y volver a agrandar con suavizado, dos veces
    const blur = (src, f) => { const s = document.createElement('canvas'); s.width = s.height = Math.max(8, R / f); const sx = s.getContext('2d'); sx.imageSmoothingEnabled = true; sx.drawImage(src, 0, 0, s.width, s.height);
      const o = document.createElement('canvas'); o.width = o.height = R; const ox = o.getContext('2d'); ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = 'high'; ox.drawImage(s, 0, 0, R, R); return o; };
    const b = blur(blur(a, movil ? 3 : 4), movil ? 3 : 4);
    const tex = new THREE.CanvasTexture(b); if (ao.material.alphaMap) ao.material.alphaMap.dispose();
    // la fila 0 del canvas es el norte (v = 1 en el plano girado: +y local del plano = -z local = norte)
    tex.flipY = true;
    ao.material.alphaMap = tex; ao.material.needsUpdate = true; ao.visible = true; aoHecho = true; aoT = 0;
  }

  function hacerEnv() {
    if (!pmrem) pmrem = new THREE.PMREMGenerator(renderer);
    const old = envRT; envRT = pmrem.fromScene(skyEnv); scene.environment = envRT.texture; if (old) old.dispose(); envSucio = false;
  }

  // Dos capas de MapLibre con el mismo renderer: el piso (capa 1 de three: pasto, caminos, sombras sobre el suelo) va debajo de
  // las líneas de la ruta y de los pines; los edificios (capa 0) arriba, como siempre. Las luces iluminan las dos capas.
  scene.traverse(o => { if (o.isLight) o.layers.enableAll(); });
  for (const o of [piso, ao, pisoFuera, suelo && suelo.grupo]) if (o) o.traverse(q => q.layers.set(1));
  // al acercarse (zoom, recorrido o ficha) los árboles de alrededor se achican hasta desaparecer: empieza en zoom 17,3 y termina en 18,3 (al elegir una parada la cámara va a 17,8)
  let tArb = 0;
  function retirarArboles() {
    const arb = suelo && suelo.arboles; if (!arb || !suelo.grupo.visible) return;
    const c = map.getCenter(), q = clamp(map.getZoom() - 17.3, 0, 1), ahora = performance.now();
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = arb.acercar(lngLatALocal(c.lng, c.lat), [C.x, C.z], q * q * (3 - 2 * q), ahora, quieto ? 1 : clamp((ahora - tArb) / 1000, 0, 0.2)); tArb = ahora;
    if (r.sombra) sombraClave = '';
    if (r.anima) map.triggerRepaint();
  }
  function prepararCuadro(gl, a) {
    const m = a && a.defaultProjectionData ? a.defaultProjectionData.mainMatrix : a;
    ponerCamara(m); retirarArboles(); ajustarSombra();
    // con "Edificios en 3D" apagado: plantas chatas, sin sombras y el piso plano de MapLibre; con satélite, sin el piso de three
    const sv = !!suelo && !plano && conSuelo;
    if (suelo) suelo.grupo.visible = sv; piso.visible = !plano && !sv; if (pisoFuera) pisoFuera.visible = !plano && sv;
    ao.visible = aoHecho && !plano;
    if (faroles) { faroles.grupo.visible = faroles.suelo.visible = !plano && anioObj >= 2026; faroles.uAlto.value = gl.drawingBufferHeight; }
    renderer.resetState();
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    renderer.setViewport(0, 0, w, h);
    // MapLibre deja gl.depthRange en [0, ~0,99] para las capas 3D; eso también corre la profundidad que se guarda en el mapa
    // de sombras y la comparación falla (no hay sombra). El mapa de sombras se dibuja aparte con [0, 1] y una cámara que no
    // ve nada; después se vuelve al rango del mapa para que los edificios se mezclen bien con el resto de la escena 3D.
    if (renderer.shadowMap.needsUpdate) {
      const dr = gl.getParameter(gl.DEPTH_RANGE); gl.depthRange(0, 1);
      renderer.render(scene, nadie); gl.depthRange(dr[0], dr[1]); renderer.resetState(); renderer.setViewport(0, 0, w, h);
    }
    return { w, h };
  }
  const capaPiso = {
    id: 'm3d-piso', type: 'custom', renderingMode: '3d',
    render(gl, a) {
      if (!visible || !renderer) return;
      prepararCuadro(gl, a);
      camera.layers.set(1); renderer.render(scene, camera); camera.layers.set(0);
    },
  };
  const capa = {
    id: 'm3d', type: 'custom', renderingMode: '3d',
    onAdd(m, gl) {
      if (renderer && gl0 === gl) return;
      gl0 = gl;
      renderer = new THREE.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true });
      renderer.autoClear = false; renderer.setPixelRatio(1);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
      aplicarHora();
    },
    prerender(gl, m) {
      if (!visible || !renderer) return;
      renderer.resetState();
      if (envSucio) hacerEnv();
      if (!aoHecho || (aoT && performance.now() - aoT > 400)) hacerAO();
      renderer.resetState();
    },
    render(gl, a) {
      if (!visible || !renderer) return;
      const t0 = performance.now(); uT.value = t0 / 1000;
      if (pasoAnio(tAnio ? Math.min(0.1, (t0 - tAnio) / 1000) : 0)) map.triggerRepaint(); tAnio = t0;
      const { w, h } = prepararCuadro(gl, a);
      if (fantasma) {
        // al guiar: los edificios se dibujan aparte y se apoyan semitransparentes, así la línea de la ruta se ve
        if (!rt || rt.width !== w || rt.height !== h) { if (rt) rt.dispose(); rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType }); }
        if (!quad) { quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.38, depthTest: false, depthWrite: false }));
          quad.frustumCulled = false; quad.userData.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.userData.sc = new THREE.Scene(); quad.userData.sc.add(quad); }
        quad.material.map = rt.texture;
        renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(true, true, false); renderer.render(scene, camera);
        renderer.setRenderTarget(null); renderer.setViewport(0, 0, w, h);
        renderer.render(quad.userData.sc, quad.userData.cam);
      } else renderer.render(scene, camera);
      if (modosAnima || (histAnima && hist.children.length)) map.triggerRepaint();   // el brillo que late y los bordes que corren
      st.ms = st.ms * 0.9 + (performance.now() - t0) * 0.1; st.fr++;
      const ahora = performance.now(); if (ahora - st.t > 1000) { st.fps = st.fr * 1000 / (ahora - st.t); st.fr = 0; st.t = ahora; }
    },
  };

  const api = {
    capa, lugares, stats: st, tiempos: { ...E.tiempos, total: Math.round(performance.now() - T0) }, mallas: E.mallas, llamadas: fus.children.length,
    // antes: capa de MapLibre que queda arriba de los edificios; antesPiso: la que queda arriba del piso (las rutas van después)
    agregar(antes, antesPiso) {
      if (!map.getLayer('m3d')) map.addLayer(capa, antes);
      if (!map.getLayer('m3d-piso')) map.addLayer(capaPiso, antesPiso && map.getLayer(antesPiso) ? antesPiso : 'm3d');
    },
    // la app avisa cuando cambia algo (3D sí/no, línea de tiempo, modo navegación, modo noche)
    refrescar() {
      const s = estado();
      if (s.noche !== nocheAnt) { nocheAnt = s.noche; horaManual = false; solDeHoy = false; hora = horaPorDefecto(s.noche); aplicarHora(); envSucio = true; }   // al prender o apagar el modo noche manda la hora de ese modo (el mapa base cambia de estilo)
      visible = !!s.visible; fantasma = !!s.nav; plano = !!s.plano; conSuelo = s.suelo !== false;
      if (s.crece) api.crecer(s.crece);
      if (map.getLayer('m3d')) map.triggerRepaint();
    },
    // viaje en el tiempo: f(clave) -> escala de altura de cada obra (0 = no existe todavía)
    crecer(f) {
      let cambio = false;
      for (let i = 0; i < obras.length; i++) { const v = Math.max(0, Math.min(1, +f(obras[i]))); if (Math.abs(v - crece[i]) > 1e-4) { crece[i] = v; cambio = true; uCrece.value[i >> 2].setComponent(i & 3, v); } }
      if (!cambio) return;
      sombraClave = ''; aoT = performance.now(); setTimeout(() => map.triggerRepaint(), 450);
    },
    // cómo se ve cada obra: f(clave) -> modo (0 normal, 1 protagonista, 2 atenuada, 3 fantasma, 4 incendio, 5 de antes)
    modos(f) {
      let cambio = false, anima = false;
      for (let i = 0; i < obras.length; i++) { const v = f ? +f(obras[i]) || 0 : 0; if (v === 1 || v === 3 || v === 4) anima = true;
        if (v !== modo[i]) { modo[i] = v; cambio = true; uModo.value[i >> 2].setComponent(i & 3, v); } }
      modosAnima = anima; if (cambio && map.getLayer('m3d')) map.triggerRepaint();
    },
    // dibujos del año: null (fuera del viaje) o { capas: [{t:'huella'|'area'|'campo'|'andamio', ...}], pileta: la descubierta se ve }
    historia(h) {
      const k = JSON.stringify(h ? h.capas || [] : []);
      if (k !== histClave) { histClave = k; armarHistoria(h ? h.capas : []); }
      const y = h && h.y != null ? h.y : 9999, pv = y >= (suelo ? suelo.anioPileta : 0);
      if (pv !== piletaExt) { piletaExt = pv; piletasPiso().forEach(o => { o.visible = pv; }); }
      if (y !== anioObj) { anioVel = Math.abs(y - (suelo ? suelo.uAnio.value : y)) / 0.6; anioObj = y; tAnio = performance.now(); }
      if (map.getLayer('m3d')) map.triggerRepaint();
    },
    get oscuro() { return oscuro; },
    get hora() { return hora; },
    horaDe(noche) { return horaPorDefecto(noche); },
    setHora(h, fin) { solDeHoy = false; hora = h; horaManual = true; aplicarHora(); if (fin) envSucio = true; map.triggerRepaint(); },
    // "Auto": la hora real de Quilmes, también de noche
    volverHoraReal() { solDeHoy = true; hora = horaReal(); horaManual = false; aplicarHora(); envSucio = true; map.triggerRepaint(); return hora; },
    // tocar el mapa: qué edificio con parada está bajo el dedo (null si ninguno o si es una casa sin parada / genérico)
    tocar(pt) {
      if (!visible || !renderer) return null;
      const cv = map.getCanvas(), x = pt.x / cv.clientWidth * 2 - 1, y = 1 - pt.y / cv.clientHeight * 2;
      v4.set(x, y, 1, 1).applyMatrix4(inv); const lejos = new THREE.Vector3(v4.x / v4.w, v4.y / v4.w, v4.z / v4.w);
      const r = new THREE.Raycaster(C.clone(), lejos.sub(C).normalize());
      // la primera cara de una obra que existe en el año que se mira (las que no existen igual están en la malla de la CPU)
      for (const hit of r.intersectObjects(fus.children, false)) { const q = rangoDeCara(hit.object.userData.rangos, hit.faceIndex); if (crece[q[2]] > 0.05) return q[1]; }
      return null;
    },
    // para comparar con la prueba: lugar de un punto local en el mapa
    localALngLat(x, z) { return [lon0 + x / MX, lat0 - z / MZ]; },
    // pantalla (px CSS) de un punto [lon, lat] a una altura en metros, con la cámara del último cuadro (null si queda detrás)
    aPantalla(lon, lat, alt) {
      const [x, z] = P([lon, lat]), q = new THREE.Vector4(x, alt, z, 1).applyMatrix4(full); if (q.w <= 0) return null;
      const cv = map.getCanvas(); return { x: (q.x / q.w + 1) / 2 * cv.clientWidth, y: (1 - q.y / q.w) / 2 * cv.clientHeight };
    },
    techo(id) { return techos[id] || 0; },
    // altura del techo de una parada con la escala de su obra de ese año (0 si todavía no existe): el pin se apoya ahí
    get obras() { return obras.slice(); },
    // encuadre del viaje en el tiempo: caja [[oeste, sur], [este, norte]] de las obras pedidas (dónde están ese año: fantasmas,
    // partes, edificios que ya no están) más los dibujos del piso y andamios de la escena; null si no hay nada
    // soloCapas: Set con los índices de los dibujos que cuentan (los de un solo hito); sin él, todos
    encuadre(claves, soloCapas) {
      if (!cajasObra) { cajasObra = {}; fus.traverse(o => { if (!o.isMesh || !o.geometry.attributes.aObra) return;
        const p = o.geometry.attributes.position, a = o.geometry.attributes.aObra;
        for (let i = 0; i < p.count; i++) { const k = a.getX(i), c = cajasObra[k] || (cajasObra[k] = [1e9, 1e9, -1e9, -1e9]), x = p.getX(i), z = p.getZ(i);
          if (x < c[0]) c[0] = x; if (z < c[1]) c[1] = z; if (x > c[2]) c[2] = x; if (z > c[3]) c[3] = z; } }); }
      const c = [1e9, 1e9, -1e9, -1e9], suma = q => { c[0] = Math.min(c[0], q[0]); c[1] = Math.min(c[1], q[1]); c[2] = Math.max(c[2], q[2]); c[3] = Math.max(c[3], q[3]); };
      for (const k of claves || []) { const i = obras.indexOf(k); if (i > 0 && cajasObra[i]) suma(cajasObra[i]); }
      for (const g of hist.children) if (!g.userData.fondo && (!soloCapas || soloCapas.has(g.userData.i))) { const b = new THREE.Box3().setFromObject(g); if (!b.isEmpty()) suma([b.min.x, b.min.z, b.max.x, b.max.z]); }
      if (c[0] > c[2]) return null;
      const a = api.localALngLat(c[0], c[3]), d = api.localALngLat(c[2], c[1]); return [[a[0], a[1]], [d[0], d[1]]];
    },
    techoAnio(id) { const i = obras.indexOf(id); return (techos[id] || 0) * (i >= 0 ? crece[i] : 1); },
    // ¿el tramo a-b ([lon, lat]) pasa por debajo de un edificio 3D? (grilla de alturas de 1 m; deja 1,5 m libres en cada punta
    // porque las puertas están sobre la pared). Para que la ruta no atraviese edificios cerca de las puertas y al enganchar el GPS.
    cruza(a, b) {
      const { H, X0, Z0, NX, NZ } = grilla, [ax, az] = P(a), [bx, bz] = P(b), L = Math.hypot(bx - ax, bz - az);
      for (let s = 1.5; s < L - 1.5; s += 0.4) {
        const i = Math.floor(ax + (bx - ax) * s / L) - X0, k = Math.floor(az + (bz - az) * s / L) - Z0;
        if (i >= 0 && k >= 0 && i < NX && k < NZ && H[k * NX + i] > 2.2) return true;
      }
      return false;
    },
    // piso de three (null si no se pudo armar): mallas y triángulos, para medir
    get piso() { return suelo ? { mallas: suelo.mallas, triangulos: suelo.triangulos, arbolesOcultos: suelo.arboles ? suelo.arboles.ocultos : 0 } : null; },
    // pines que tapa otro edificio desde donde está la cámara: [{id, lon, lat, alt}] -> Set de ids
    tapados(lista) {
      const out = new Set(), { H, Q, X0, Z0, NX, NZ, max } = grilla;
      for (const p of lista) {
        const [x, z] = P([p.lon, p.lat]), dx = C.x - x, dz = C.z - z, Lh = Math.hypot(dx, dz), propio = idx.get(p.id) || 0;
        if (Lh < 1) continue;
        // se camina desde el pin hacia la cámara: si en algún punto hay un edificio (de otra parada) más alto que la visual, lo tapa
        for (let s = 1.5; s < Lh; s += 0.7) {
          const y = p.alt + (C.y - p.alt) * s / Lh; if (y > max) break;
          const i = Math.floor(x + dx * s / Lh) - X0, k = Math.floor(z + dz * s / Lh) - Z0; if (i < 0 || k < 0 || i >= NX || k >= NZ) break;
          const c = k * NX + i; if (H[c] > y + 0.8 && Q[c] !== propio) { out.add(p.id); break; }
        }
      }
      return out;
    },
    arboles,
    // solo con ?paradas3d en la dirección: pin (centro de la planta techada) y puertas reales de la receta de cada parada,
    // para regenerar la tabla P3D de index.html si cambia ubicaciones.json. elegir = { id: [índices de puertas] } fuerza la elección.
    paradas(elegir = {}) {
      if (!E.raiz) return null;
      const out = {}, ray = new THREE.Raycaster(), red = v => +v.toFixed(7);
      E.raiz.updateMatrixWorld(true);
      for (const id in lugares) {
        const l = lugares[id]; if (!l.parada) continue;
        const bb = new THREE.Box3().setFromObject(l.piv), techo = [], abajo = new THREE.Vector3(0, -1, 0);
        for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
          const x = bb.min.x + (bb.max.x - bb.min.x) * (i + .5) / 16, z = bb.min.z + (bb.max.z - bb.min.z) * (j + .5) / 16;
          ray.set(new THREE.Vector3(x, 80, z), abajo); ray.far = Infinity; if (ray.intersectObject(l.piv, true).some(h => h.point.y > 1.5)) techo.push([x, z]);
        }
        let cen = techo.length ? techo.reduce((s, q) => [s[0] + q[0] / techo.length, s[1] + q[1] / techo.length], [0, 0]) : [l.c.x, l.c.z];
        const paso = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 16;
        if (techo.length && !techo.some(q => Math.hypot(q[0] - cen[0], q[1] - cen[1]) < paso * 0.75)) cen = techo.reduce((m, q) => Math.hypot(q[0] - cen[0], q[1] - cen[1]) < Math.hypot(m[0] - cen[0], m[1] - cen[1]) ? q : m);
        // puerta: entre las puertas de planta baja de la receta, la más cercana a donde pega el rayo de la cámara de la entrada
        // (o "frente"); si la receta no tiene puertas, ese punto
        const cam = Object.values(l.cams || {}).find(c => /entrada|acceso/i.test(c.nombre || '')) || (l.cams || {}).frente;
        let H = null;
        if (cam && cam.p && cam.t) {
          const a = l.g.localToWorld(new THREE.Vector3(cam.p[0], 1.2, cam.p[2])), b = l.g.localToWorld(new THREE.Vector3(cam.t[0], 1.2, cam.t[2]));
          const d = b.clone().sub(a); d.y = 0; d.normalize(); ray.set(a, d); ray.far = 120;
          const hit = ray.intersectObject(l.piv, true).find(h => h.distance > 0.3); if (hit) H = hit.point.clone().addScaledVector(d, -1.2);
        }
        const cand = l.puertas.filter(q => q.y0 < 1.3 && q.hh > 1.7);
        let elegidas = elegir[id] ? elegir[id].map(i => cand[i]).filter(Boolean) : [];
        if (!elegidas.length && cand.length) elegidas = [H ? cand.reduce((m, q) => Math.hypot(q.x - H.x, q.z - H.z) < Math.hypot(m.x - H.x, m.z - H.z) ? q : m) : cand[0]];
        const puertas = elegidas.length ? elegidas.map(q => api.localALngLat(q.x, q.z).map(red)) : H ? [api.localALngLat(H.x, H.z).map(red)] : [];
        out[id] = { pin: api.localALngLat(cen[0], cen[1]).map(red), puertas,
          candidatas: cand.map((q, i) => ({ i, ll: api.localALngLat(q.x, q.z).map(red), ancho: +q.ww.toFixed(2), alto: +q.hh.toFixed(2), aRayo: H ? +Math.hypot(q.x - H.x, q.z - H.z).toFixed(1) : null })) };
      }
      return out;
    },
  };
  return api;
}
