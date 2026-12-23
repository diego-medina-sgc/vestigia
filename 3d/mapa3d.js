// 3D nuevo del campus de Quilmes DENTRO del mapa de Vestigia (MapLibre): una capa personalizada que dibuja con three.js
// en el mismo contexto WebGL del mapa. La escena es la de la prueba (app-3d/prueba-3d/campus.html, aprobada por Diego):
// las recetas de edificios/ ubicadas con ubicaciones.json, el resto del campus con generico.js (solo contornos con parada
// o confirmados contra el satélite + los EXTRA de la implantación), el sol real de Quilmes según la hora y luces de noche.
// Coordenadas locales como en la prueba: metros, x al este, y arriba, z al sur, con origen en el centro del contorno del campus.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import * as K from './kit.js';
import { crearGenerico } from './generico.js';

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
const CONFIRMADOS = [[102, -237], [216, -106], [247, -76], [255, -32], [259, -50], [-259, 19], [-108, 188], [212, -2], [-226, 32], [-264, 19], [-124, 189],
  [59, -72, 11], [289, -125]];
// edificios de la implantación general sin contorno propio en el mapa
const EXTRA = [
  { n: 'Computation Room', ring: [[35.25, -126.89], [37.78, -140.3], [36.12, -141.2], [33.91, -139.71], [32.15, -141.93], [29.77, -128.07]],
    pr: { nf: 2, roof: 'auto', rc: '#8E4A38', rh: 2.2, wk: 'sash', sp: 3.6, wf: '#F4F1EA', wg: '#3E5068', h: 6.6, c: '#E6DFCF', fh: 3.3 } },
  { n: 'Flag Pole Cottage', ring: [[20.53, -107.01], [34.86, -116.07], [33.06, -118.85], [19.64, -110.67]],
    pr: { nf: 1, roof: 'hip', rh: 1.8, rc: '#A8452D', sp: 3.6, wk: 'sash', wf: '#F4F1EA', wg: '#3E5068', h: 3.6, c: '#E9DFC8', fh: 3.6 } },
  { n: "Day Girls' Changing Room", ring: [[-4.2, -50.92], [15.26, -63.36], [17.31, -61.61], [18.45, -62.35], [12.31, -71.87], [10.59, -70.76], [12.87, -65.48], [4.73, -60.43], [0.96, -64.54], [-8.89, -58.18]],
    pr: { nf: 1, roof: 'flat', rc: '#8A8D93', wk: 'sash', wf: '#F2F2EE', wg: '#587089', sp: 3.4, h: 3.4, c: '#B4553E', fh: 3.4 } },
  { n: 'Music SUM', ring: [[91.76, -197.65], [95.93, -200.34], [100.73, -199.31], [103.42, -195.14], [102.12, -190.75], [104.81, -186.58], [100.64, -183.89], [97.95, -188.06], [93.42, -188.68], [90.73, -192.85]],
    pr: { nf: 1, roof: 'hip', rh: 2.4, rc: '#B4502F', sp: 4.0, wk: 'sash', wf: '#F4F1EA', wg: '#3E5068', h: 4.0, c: '#EDE6D3', fh: 4.0 } }];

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
// por defecto: la hora real si el sol está alto (hay sombra que da nivel); si no, 17 h de día y 21 h en modo noche
export function horaPorDefecto(noche) {
  const h = horaReal(), el = solDe(h).el;
  if (noche) return el < -6 && h >= 5 ? h : 21;
  return el >= 12 ? h : 17;
}

/* ---------- fusión de mallas: menos llamadas de dibujo (clave en el celular) ---------- */
// junta todas las mallas con el mismo aspecto (tipo, color, textura, brillo…) en una sola; guarda qué triángulos son de
// qué edificio para poder tocar un edificio después.
function firma(m) {
  const c = x => x ? x.getHexString() : '-';
  return [m.type, m.name, c(m.color), m.map ? m.map.uuid : '-', c(m.emissive), m.emissiveIntensity, m.roughness, m.metalness, m.side, m.transparent, m.opacity].join('|');
}
function fusionar(raiz) {
  raiz.updateMatrixWorld(true);
  const baldes = new Map(), nm = new THREE.Matrix3();
  raiz.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    let id = null; for (let p = o; p; p = p.parent) if (p.userData.id !== undefined) { id = p.userData.id; break; }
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
    b.partes.push({ P, N, U, id, t0: b.n / 3, nor: !!nor }); b.n += cnt;
  });
  const out = new THREE.Group();
  for (const b of baldes.values()) {
    const P = new Float32Array(b.n * 3), N = new Float32Array(b.n * 3), U = new Float32Array(b.n * 2); let o = 0; const rangos = [];
    let faltaNormal = false;
    for (const p of b.partes) { P.set(p.P, o * 3); N.set(p.N, o * 3); U.set(p.U, o * 2); rangos.push([p.t0, p.id]); o += p.P.length / 3; if (!p.nor) faltaNormal = true; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    if (faltaNormal) g.computeVertexNormals();
    g.computeBoundingSphere(); g.computeBoundingBox();
    const mesh = new THREE.Mesh(g, b.m); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.rangos = rangos;
    if (b.m.transparent) mesh.castShadow = false;
    out.add(mesh);
  }
  return out;
}
const idDeCara = (rangos, tri) => { let lo = 0, hi = rangos.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (rangos[mid][0] <= tri) lo = mid; else hi = mid - 1; } return rangos[lo][1]; };

/* ---------- armado de la escena ---------- */
async function armarEscena(geo, base) {
  const campus = geo.features.find(f => f.properties.k === 'campus');
  let lon0 = 0, lat0 = 0; { const r = anillo(campus.geometry); r.forEach(([a, b]) => { lon0 += a; lat0 += b; }); lon0 /= r.length; lat0 /= r.length; }
  const MX = 111320 * Math.cos(lat0 * Math.PI / 180), MZ = 110574;
  const P = ([lon, lat]) => [(lon - lon0) * MX, -(lat - lat0) * MZ];
  const blds = geo.features.filter(f => f.properties.k === 'bld').map(f => ({ pr: f.properties, ring: anillo(f.geometry).map(P) }));

  const UBIC = await fetch(new URL('ubicaciones.json', base)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const raiz = new THREE.Group();
  const fabrica = {}; for (const k in K.M) fabrica[k] = { m: K.M[k], map: K.M[k].map, color: K.M[k].color && K.M[k].color.clone(), ud: { ...K.M[k].userData } };
  const restaurar = () => {
    for (const k of Object.keys(K.M)) if (!fabrica[k]) delete K.M[k];
    for (const k in fabrica) { const f = fabrica[k]; K.M[k] = f.m; f.m.map = f.map; if (f.color) f.m.color.copy(f.color); f.m.userData = { ...f.ud }; f.m.needsUpdate = true; }
  };
  const propios = g => g.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); });
  const lugares = {}, nulo = new THREE.Group(), ids1 = new Set(['maths-college']), tiempos = {};
  for (const [id, nombre] of EDIFICIOS.concat(SIN_PARADA)) {
    await pausa();
    const t = performance.now();
    try {
      const u = UBIC[id]; if (!u) { console.warn('3D: sin ubicación', id); continue; }
      restaurar();
      const receta = (await import(`./edificios/${id}.js`)).default;
      const info = receta({ K, THREE, scene: nulo });
      const g = info.edificio; propios(g); nulo.clear();
      ids1.add(id);
      const piv = new THREE.Group(); g.position.set(-u.mc[0], 0, -u.mc[1]); piv.add(g); piv.rotation.y = u.giro; piv.position.set(u.x, 0, u.z);
      piv.userData.id = sinParada.has(id) ? null : id; raiz.add(piv);
      const bb = new THREE.Box3().setFromObject(piv);
      lugares[id] = { nombre, piv, c: bb.getCenter(new THREE.Vector3()), top: bb.max.y, parada: !sinParada.has(id) };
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
    g.userData.id = b.pr.sid || null; raiz.add(g); usados.push(bi);
  });
  for (const e of EXTRA) { try { const g = crearGenerico(K, e.ring, e.pr); g.name = e.n; g.userData.id = null; raiz.add(g); } catch (err) { console.warn('extra', e.n, err); } }
  tiempos._resto = Math.round(performance.now() - t1);
  await pausa();
  const t2 = performance.now();
  let mallas = 0; raiz.traverse(o => { if (o.isMesh) mallas++; });
  const fus = fusionar(raiz);
  tiempos._fusion = Math.round(performance.now() - t2);
  return { fus, lugares, P, lon0, lat0, MX, MZ, usados, tiempos, mallas, blds };
}

/* ---------- la capa ---------- */
export async function crear3D({ map, estado, geojson }) {
  const base = new URL('./', import.meta.url);
  const T0 = performance.now();
  const geo = await fetch(geojson).then(r => r.json());
  const E = await armarEscena(geo, base);
  const { fus, lugares, P, lon0, lat0, MX, MZ } = E;
  const movil = matchMedia('(pointer:coarse)').matches || innerWidth < 800;

  const scene = new THREE.Scene(), mundo = new THREE.Group(); scene.add(mundo); mundo.add(fus);
  // luces de noche: los vidrios 'glass' (la mitad de las ventanas; 'glassOff' quedan apagadas), vitrales y faroles
  const luces = { glass: [], vitral: [], farol: [] };
  fus.children.forEach(o => { const m = o.material, k = m.name === 'glass' ? 'glass' : m.name === 'vitral' ? 'vitral' : /^farol/.test(m.name || '') ? 'farol' : null; if (k && !luces[k].includes(m)) luces[k].push(m); });

  // extensión de lo dibujado (para el piso que recibe la sombra)
  const caja = new THREE.Box3(); fus.children.forEach(m => caja.union(m.geometry.boundingBox)); const ctr = caja.getCenter(new THREE.Vector3()), tam = caja.getSize(new THREE.Vector3());
  const AW = tam.x + 120, AD = tam.z + 120;
  // piso invisible que solo muestra la sombra del sol sobre el mapa (calles, pasto o satélite)
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(AW, AD), new THREE.ShadowMaterial({ opacity: 0.5, depthWrite: false }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(ctr.x, 0.05, ctr.z); piso.receiveShadow = true; piso.renderOrder = 1; mundo.add(piso);
  // sombra de contacto (oclusión ambiental barata): la huella de los edificios vista desde arriba, desenfocada, sobre el piso
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(AW, AD), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }));
  ao.rotation.x = -Math.PI / 2; ao.position.set(ctr.x, 0.04, ctr.z); ao.renderOrder = 0; ao.visible = false; mundo.add(ao);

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

  let renderer = null, gl0 = null, envRT = null, pmrem = null, envSucio = true, aoHecho = false;
  let hora = horaPorDefecto(false), horaManual = false, nocheAnt = null, visible = false, fantasma = false;
  let rt = null, quad = null;
  const st = { fr: 0, t: performance.now(), fps: 0, ms: 0 };

  function aplicarHora() {
    const { el, dir } = solDe(hora);
    U.sunPosition.value.copy(dir); sun.userData.dir = dir;
    const day = clamp(el / 12, 0, 1), warm = clamp(el / 30, 0, 1), night = 1 - clamp((el + 4) / 10, 0, 1);
    sun.intensity = 3.6 * day; sun.color.setHSL(0.08, 0.85, lerp(0.6, 0.96, warm)); hemi.intensity = 0.08 + 0.16 * day;
    if (renderer) renderer.toneMappingExposure = lerp(0.55, 0.4, day) + 0.1 * night;
    luces.glass.forEach(m => m.emissiveIntensity = 1.8 * night); luces.vitral.forEach(m => m.emissiveIntensity = 1.2 * night);
    luces.farol.forEach(m => m.emissiveIntensity = 5 * night);
    piso.material.opacity = 0.5 * day; ao.material.opacity = lerp(0.18, 0.5, day);
    sombraClave = '';   // fuerza a recalcular la sombra
  }

  // la sombra cubre solo la zona que se mira (de cerca, nítida); se recalcula solo si cambia el sol o la zona
  let sombraClave = '';
  function ajustarSombra() {
    const c = map.getCenter(), [cx, cz] = lngLatALocal(c.lng, c.lat);
    const d = Math.hypot(C.x - cx, C.y, C.z - cz), r = clamp(Math.round(d * 0.9 / 10) * 10, 40, 320), paso = r / 4;
    const sx = Math.round(cx / paso) * paso, sz = Math.round(cz / paso) * paso, k = r + ',' + sx + ',' + sz;
    if (k === sombraClave) return; sombraClave = k;
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.04 + r / 1200;
    sun.target.position.set(sx, 0, sz); sun.position.copy(sun.userData.dir).multiplyScalar(600).add(sun.target.position);
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    if (renderer) renderer.shadowMap.needsUpdate = true;
  }

  // sombra de contacto: se dibuja una sola vez la planta baja (0 a 2,5 m) desde arriba y se desenfoca en un canvas
  function hacerAO() {
    const R = movil ? 1024 : 2048, t = new THREE.WebGLRenderTarget(R, R);
    // mirando hacia abajo con "arriba" = -z (norte): la derecha de la imagen es el este
    const cam = new THREE.OrthographicCamera(-AW / 2, AW / 2, AD / 2, -AD / 2, 0, 2.5);
    cam.position.set(ctr.x, 2.5, ctr.z); cam.up.set(0, 0, -1); cam.lookAt(ctr.x, 0, ctr.z); cam.updateMatrixWorld(true);
    const blanco = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const vis = [piso.visible, ao.visible]; piso.visible = ao.visible = false;
    scene.overrideMaterial = blanco; const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(t); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
    scene.overrideMaterial = null; renderer.toneMapping = tm; renderer.setClearColor(0x000000, 0); [piso.visible, ao.visible] = vis;
    const px = new Uint8Array(R * R * 4); renderer.readRenderTargetPixels(t, 0, 0, R, R, px); t.dispose(); blanco.dispose();
    const a = document.createElement('canvas'); a.width = a.height = R; const ax = a.getContext('2d'); const im = ax.createImageData(R, R);
    for (let y = 0; y < R; y++) im.data.set(px.subarray((R - 1 - y) * R * 4, (R - y) * R * 4), y * R * 4);   // readPixels viene de abajo hacia arriba
    ax.putImageData(im, 0, 0);
    // desenfoque barato que anda en todos los navegadores: achicar y volver a agrandar con suavizado, dos veces
    const blur = (src, f) => { const s = document.createElement('canvas'); s.width = s.height = Math.max(8, R / f); const sx = s.getContext('2d'); sx.imageSmoothingEnabled = true; sx.drawImage(src, 0, 0, s.width, s.height);
      const o = document.createElement('canvas'); o.width = o.height = R; const ox = o.getContext('2d'); ox.imageSmoothingEnabled = true; ox.imageSmoothingQuality = 'high'; ox.drawImage(s, 0, 0, R, R); return o; };
    const b = blur(blur(a, movil ? 3 : 4), movil ? 3 : 4);
    const tex = new THREE.CanvasTexture(b);
    // la fila 0 del canvas es el norte (v = 1 en el plano girado: +y local del plano = -z local = norte)
    tex.flipY = true;
    ao.material.alphaMap = tex; ao.material.needsUpdate = true; ao.visible = true; aoHecho = true;
  }

  function hacerEnv() {
    if (!pmrem) pmrem = new THREE.PMREMGenerator(renderer);
    const old = envRT; envRT = pmrem.fromScene(skyEnv); scene.environment = envRT.texture; if (old) old.dispose(); envSucio = false;
  }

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
      if (!aoHecho) hacerAO();
      renderer.resetState();
    },
    render(gl, a) {
      if (!visible || !renderer) return;
      const m = a && a.defaultProjectionData ? a.defaultProjectionData.mainMatrix : a;
      const t0 = performance.now();
      ponerCamara(m); ajustarSombra();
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
      st.ms = st.ms * 0.9 + (performance.now() - t0) * 0.1; st.fr++;
      const ahora = performance.now(); if (ahora - st.t > 1000) { st.fps = st.fr * 1000 / (ahora - st.t); st.fr = 0; st.t = ahora; }
    },
  };

  const api = {
    capa, lugares, stats: st, tiempos: { ...E.tiempos, total: Math.round(performance.now() - T0) }, mallas: E.mallas, llamadas: fus.children.length,
    agregar(antes) { if (!map.getLayer('m3d')) map.addLayer(capa, antes); },
    // la app avisa cuando cambia algo (3D sí/no, línea de tiempo, modo navegación, modo noche)
    refrescar() {
      const s = estado();
      if (s.noche !== nocheAnt) { nocheAnt = s.noche; if (!horaManual) { hora = horaPorDefecto(s.noche); aplicarHora(); envSucio = true; } }
      visible = !!s.visible; fantasma = !!s.nav;
      if (map.getLayer('m3d')) map.triggerRepaint();
    },
    get hora() { return hora; },
    setHora(h, fin) { hora = h; horaManual = true; aplicarHora(); if (fin) envSucio = true; map.triggerRepaint(); },
    volverHoraReal() { horaManual = false; nocheAnt = null; api.refrescar(); return hora; },
    // tocar el mapa: qué edificio con parada está bajo el dedo (null si ninguno o si es una casa sin parada / genérico)
    tocar(pt) {
      if (!visible || !renderer) return null;
      const cv = map.getCanvas(), x = pt.x / cv.clientWidth * 2 - 1, y = 1 - pt.y / cv.clientHeight * 2;
      v4.set(x, y, 1, 1).applyMatrix4(inv); const lejos = new THREE.Vector3(v4.x / v4.w, v4.y / v4.w, v4.z / v4.w);
      const r = new THREE.Raycaster(C.clone(), lejos.sub(C).normalize());
      const hit = r.intersectObjects(fus.children, false)[0];
      if (!hit) return null;
      return idDeCara(hit.object.userData.rangos, hit.faceIndex);
    },
    // para comparar con la prueba: lugar de un punto local en el mapa
    localALngLat(x, z) { return [lon0 + x / MX, lat0 - z / MZ]; },
    _dbg() { return { renderer, sun, piso, ao, camera, scene, C, sombraClave }; },
  };
  return api;
}
