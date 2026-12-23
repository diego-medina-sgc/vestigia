// Piso del campus en three.js (parte 2 de la base nueva): el pasto, los caminos, las canchas, las playas y la pileta de
// assets/campus-base.geojson dibujados como mallas planas con texturas hechas en el momento (en metros, sin archivos de imagen),
// iluminados por el mismo sol y la misma noche que los edificios, y recibiendo su sombra. Así el piso se parece a los renders
// de Blender en lugar de ser colores lisos de MapLibre.
// Coordenadas locales como en mapa3d.js: metros, x al este, y arriba, z al sur. P([lon, lat]) -> [x, z].
// Viaje en el tiempo: cada superficie trae su año (propiedad y; h = año en que deja de estar) y el shader la funde con el pasto
// según el año que se mira (uAnio, 9999 = hoy). El asfalto, antes de 1950, se ve como camino de tierra y ripio.
import * as THREE from 'three';

/* ---------- texturas procedurales (canvas, se repiten en metros) ---------- */
function azar(semilla) { let s = semilla >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function tex(n, dibujar, semilla = 1) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); dibujar(x, n, azar(semilla));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  // anisotropía alta (three la limita al máximo de la placa): el piso inclinado no se borronea
  t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
const grano = (x, n, r, base, puntos, cols, tam = [1, 2]) => {
  x.fillStyle = base; x.fillRect(0, 0, n, n);
  for (let i = 0; i < puntos; i++) { x.fillStyle = cols[Math.floor(r() * cols.length)]; const s = tam[0] + r() * (tam[1] - tam[0]); x.fillRect(r() * n, r() * n, s, s); }
};
const TEX = {
  // pasto: briznas cortas de varios verdes
  pasto: [3.2, (x, n, r) => { grano(x, n, r, '#8DB86F', 0, []);
    for (let i = 0; i < 5200; i++) { const a = r() * Math.PI, l = 2 + r() * 4, px = r() * n, py = r() * n;
      x.strokeStyle = ['#76A35A', '#93BD74', '#7FAB62', '#9CC47C', '#6E9852'][Math.floor(r() * 5)]; x.lineWidth = 1;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l * 0.4, py - l); x.stroke(); } }],
  asfalto: [4, (x, n, r) => grano(x, n, r, '#7C7C7A', 9000, ['#6C6C6A', '#8A8A87', '#747472', '#62625F', '#959591'], [1, 2.2])],
  hormigon: [3, (x, n, r) => { grano(x, n, r, '#D8D3C8', 6000, ['#CFC9BD', '#E0DCD2', '#C8C2B6', '#D3CEC3'], [1, 2]);
    x.strokeStyle = 'rgba(120,110,95,.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, 0.7); x.lineTo(n, 0.7); x.moveTo(0, n / 2); x.lineTo(n, n / 2);
    x.moveTo(0.7, 0); x.lineTo(0.7, n); x.moveTo(n / 2, 0); x.lineTo(n / 2, n); x.stroke(); }],
  // baldosas de 40 cm (4 x 4 en 1,6 m) con junta y algo de variación por pieza
  baldosa: [1.6, (x, n, r) => { const k = n / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = Math.floor(r() * 18) - 9; x.fillStyle = `rgb(${232 + v},${214 + v},${188 + v})`; x.fillRect(i * k, j * k, k, k);
      for (let q = 0; q < 120; q++) { x.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '90,60,40'},.08)`; x.fillRect(i * k + r() * k, j * k + r() * k, 1.5, 1.5); } }
    x.strokeStyle = 'rgba(150,120,92,.8)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * k, 0); x.lineTo(i * k, n); x.moveTo(0, i * k); x.lineTo(n, i * k); x.stroke(); } }],
  // adoquín rosado del acceso del Boarding: piezas de 20 x 10 cm trabadas
  adoquin: [1.6, (x, n, r) => { x.fillStyle = '#A8998A'; x.fillRect(0, 0, n, n); const a = n / 8, h = n / 16;
    for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const v = Math.floor(r() * 34) - 17, px = i * a + (j % 2) * a / 2; x.fillStyle = `rgb(${200 + v},${174 + v},${156 + v})`; x.fillRect(px + 1, j * h + 1, a - 2, h - 2); if (px + a > n) x.fillRect(px + 1 - n, j * h + 1, a - 2, h - 2); } }],
  ripio: [2, (x, n, r) => grano(x, n, r, '#BDB09A', 7000, ['#A89A82', '#CFC4B0', '#968A74', '#DAD0BE', '#B3A68E'], [1.5, 3.5])],
  polvo: [4, (x, n, r) => grano(x, n, r, '#C2653D', 8000, ['#B85C36', '#CC7148', '#AE5532', '#D27A50'], [1, 2])],
  cemento: [4, (x, n, r) => grano(x, n, r, '#4C7DA3', 6000, ['#45749A', '#5586AC', '#4A7AA0'], [1, 2])],
  sintetico: [2, (x, n, r) => grano(x, n, r, '#5A9446', 9000, ['#52893F', '#63A04E', '#4E833C', '#6AA754'], [1, 1.6])],
  // piso de goma de las canchitas de Prep: grano fino y parejo
  gomaA: [2, (x, n, r) => grano(x, n, r, '#3F70CC', 9000, ['#3967BE', '#4779D6', '#3C6BC4', '#4F80DB'], [1, 1.6])],
  gomaV: [2, (x, n, r) => grano(x, n, r, '#3FA669', 9000, ['#389A60', '#47B073', '#3BA064', '#50B87B'], [1, 1.6])],
  // wicket de cricket: pasto cortado al ras y apisonado, beige con franjas de corte
  wicket: [3, (x, n, r) => { grano(x, n, r, '#CDBF8E', 7000, ['#C2B482', '#D6CA9C', '#BBAE7C', '#DDD2A8'], [1, 2]);
    for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(80,70,30,.05)'; x.fillRect(i * n / 4, 0, n / 4, n); } }],
  arena: [3, (x, n, r) => grano(x, n, r, '#B2643F', 8000, ['#A65A37', '#BE6E48', '#9C5232'], [1, 2.5])],
};
// variación de baja frecuencia (manchas del pasto, desgaste): ruido suave que se repite cada 90 m
function texVariacion() {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), r = azar(7);
  x.fillStyle = '#808080'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 260; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), px = r() * n, py = r() * n, rad = 4 + r() * 18, v = r() < .5 ? 255 : 0;
    g.addColorStop(0, `rgba(${v},${v},${v},${0.10 + r() * 0.12})`); g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { x.save(); x.translate(px + ox, py + oy); x.scale(rad, rad); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/* ---------- materiales ---------- */
// variación: cuánto manchar (0 = nada); el muestreo es en coordenadas del mundo, no en las de la textura
function material(clave, { color = '#ffffff', rough = 0.95, variacion = 0.08, uVar, uAnio }) {
  const [metros, dibujar] = TEX[clave]; const map = tex(256, dibujar, clave.length * 97 + 3); map.repeat.set(1 / metros, 1 / metros);
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0x000000, color, roughness: rough, metalness: 0, side: THREE.FrontSide, depthWrite: false, transparent: true, envMapIntensity: 0.4 });   // poco cielo: que mande el sol y se lea la sombra
  m.onBeforeCompile = sh => {
    sh.uniforms.uVar = uVar; sh.uniforms.uVarK = { value: variacion }; sh.uniforms.uAnio = uAnio;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPisoXZ;\nattribute vec3 aAnio;\nvarying vec3 vAnio;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPisoXZ = position.xz; vAnio = aAnio;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPisoXZ; uniform sampler2D uVar; uniform float uVarK; uniform float uAnio; varying vec3 vAnio;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  { float v = texture2D(uVar, vPisoXZ / 90.0).r + 0.5 * texture2D(uVar, vPisoXZ / 23.0 + 0.37).r - 0.75;
    diffuseColor.rgb *= 1.0 + uVarK * 2.6 * v;
    float vis = clamp(uAnio - vAnio.x + 1.0, 0.0, 1.0) * clamp(vAnio.y - uAnio, 0.0, 1.0);
    if (vis < 0.01) discard;
    diffuseColor.a *= vis;
    if (vAnio.z > 0.5) { float l = dot(diffuseColor.rgb, vec3(0.333));   // asfalto antes de 1950: tierra y ripio
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.72, 0.58) * (0.75 + 0.5 * l), clamp(1950.0 - uAnio, 0.0, 1.0)); } }`);
  };
  m.customProgramCacheKey = () => 'piso';
  return m;
}

/* ---------- geometría ---------- */
// polígono GeoJSON -> triángulos en el plano y = alto (x, z en metros)
function geoPoligono(coords, P, alto, anio = [0, 99999, 0]) {
  // sin puntos repetidos ni alineados: un vértice sobre el lado de otro triángulo deja una rendija (línea clara suelta en el pasto)
  const anillo = r => { let v = r.slice(0, -1).map(q => { const [x, z] = P(q); return new THREE.Vector2(x, z); });
    for (let cambio = true; cambio && v.length > 3;) { cambio = false;
      for (let i = 0; i < v.length && v.length > 3; i++) { const a = v[(i + v.length - 1) % v.length], b = v[i], c = v[(i + 1) % v.length];
        const ab = b.distanceTo(a), bc = c.distanceTo(b), cr = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
        if (ab < 0.02 || bc < 0.02 || cr / Math.max(1e-6, a.distanceTo(c)) < 0.02) { v.splice(i, 1); cambio = true; i--; } } }
    return v; };
  const sh = new THREE.Shape(anillo(coords[0]));
  for (const h of coords.slice(1)) sh.holes.push(new THREE.Path(anillo(h)));
  const g = new THREE.ShapeGeometry(sh, 1), p = g.attributes.position;
  const pos = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), nor = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i); pos.set([x, alto, z], i * 3); uv.set([x, -z], i * 2); nor.set([0, 1, 0], i * 3); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  o.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); o.setIndex(g.index ? [...g.index.array] : null);
  const an = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) an.set(anio, i * 3); o.setAttribute('aAnio', new THREE.BufferAttribute(an, 3));
  g.dispose(); return o;
}
function juntar(geos) {
  // juntar geometrías indexadas con position/normal/uv (todas iguales): una sola llamada de dibujo por material
  let nv = 0, ni = 0; for (const g of geos) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), an = new Float32Array(nv * 3), idx = new Uint32Array(ni); let o = 0, oi = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
    if (g.attributes.aAnio) an.set(g.attributes.aAnio.array, o * 3); else for (let i = 0; i < g.attributes.position.count; i++) an.set([0, 99999, 0], (o + i) * 3);
    const ix = g.index ? g.index.array : Array.from({ length: g.attributes.position.count }, (_, i) => i);
    // todos los triángulos mirando hacia arriba: si no, con DoubleSide la normal se da vuelta y el sol no ilumina el piso
    const P = g.attributes.position.array;
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
      const up = (P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]);   // componente y de (b-a) x (c-a)
      idx[oi + i] = ix[i] + o; idx[oi + i + 1] = (up < 0 ? ix[i + 2] : ix[i + 1]) + o; idx[oi + i + 2] = (up < 0 ? ix[i + 1] : ix[i + 2]) + o;
    }
    o += g.attributes.position.count; oi += ix.length; g.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aAnio', new THREE.BufferAttribute(an, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}

/* ---------- el piso ---------- */
// fc: FeatureCollection de campus-base.geojson. Devuelve { grupo, contorno (anillo del campus en metros), mallas, triangulos }
export function crearPiso(fc, P, copas) {
  const uVar = { value: texVariacion() }, uAnio = { value: 9999 };   // año que se mira (9999: hoy)
  // [clave de textura, color (tinte), aspereza, variación, orden de dibujo]
  const CLASES = {
    grass: ['pasto', '#ffffff', 0.97, 0.10, 1],
    'court:pasto': ['pasto', '#E6F2D8', 0.95, 0.06, 2], 'court:pista': ['pasto', '#FBFFE9', 0.95, 0.05, 3], 'court:polvo': ['polvo', '#ffffff', 0.92, 0.05, 2],
    'court:cemento': ['cemento', '#ffffff', 0.7, 0.03, 2], 'court:sintetico': ['sintetico', '#ffffff', 0.85, 0.03, 2],
    'court:gomaA': ['gomaA', '#ffffff', 0.8, 0.03, 2], 'court:gomaV': ['gomaV', '#ffffff', 0.8, 0.03, 2],
    // wickets de hoy: la tira de césped sintético (foto y satélite) y el paño de carpeta gris del sur (satélite)
    'pitch:sintetico': ['sintetico', '#F2FFD8', 0.85, 0.03, 3], 'pitch:cemento': ['hormigon', '#8F999E', 0.9, 0.05, 3],
    'pitch:wicket': ['wicket', '#ffffff', 0.9, 0.03, 3], arena: ['arena', '#ffffff', 0.97, 0.06, 3],
    'parking:asfalto': ['asfalto', '#ffffff', 0.9, 0.05, 4], 'path:asfalto': ['asfalto', '#ffffff', 0.9, 0.05, 4],
    'path:ripio': ['ripio', '#ffffff', 0.97, 0.06, 5], 'path:hormigon': ['hormigon', '#ffffff', 0.9, 0.05, 6], 'path:baldosa': ['baldosa', '#ffffff', 0.85, 0.04, 7],
    'path:adoquin': ['adoquin', '#ffffff', 0.92, 0.05, 7], 'path:ladrillo': ['adoquin', '#F5B79C', 0.92, 0.05, 7], 'path:corteza': ['ripio', '#D0A080', 0.98, 0.1, 6], 'path:chips': ['ripio', '#FFC48E', 0.98, 0.08, 6], 'path:arenero': ['ripio', '#FFF0CC', 0.98, 0.05, 5], 'path:laja': ['hormigon', '#FFF8EA', 0.95, 0.05, 6],
  };
  const geos = {}, piletas = [], arboles = []; let contorno = null;
  for (const f of fc.features) {
    const pr = f.properties, g = f.geometry;
    if (g.type === 'LineString') continue;
    if (pr.k === 'tree') { arboles.push(g.coordinates[0]); continue; }
    if (g.type !== 'Polygon') continue;
    if (pr.k === 'grass') contorno = g.coordinates[0].slice(0, -1).map(P);
    if (pr.k === 'pool') { piletas.push(g.coordinates); continue; }
    const c = pr.k === 'grass' || pr.k === 'arena' ? pr.k : pr.k + ':' + (pr.m || pr.sup);
    if (!CLASES[c]) continue;
    (geos[c] = geos[c] || []).push(geoPoligono(g.coordinates, P, 0, [pr.y || 0, pr.h || 99999, (pr.m === 'asfalto' && (pr.y || 0) < 1950) ? 1 : 0]));
  }
  const grupo = new THREE.Group(); grupo.name = 'piso'; let tri = 0;
  const mats = {};
  for (const c in geos) {
    const [t, color, rough, variacion, orden] = CLASES[c], k = t + color + rough;
    const m = mats[k] || (mats[k] = material(t, { color, rough, variacion, uVar, uAnio }));
    const mesh = new THREE.Mesh(juntar(geos[c]), m); mesh.receiveShadow = true; mesh.renderOrder = -20 + orden; mesh.frustumCulled = false;
    mesh.userData.clase = c; tri += mesh.geometry.index.count / 3; grupo.add(mesh);
  }
  if (piletas.length) {
    const agua = new THREE.MeshStandardMaterial({ color: '#2E9FC4', roughness: 0.12, metalness: 0, envMapIntensity: 0.4, side: THREE.FrontSide, depthWrite: false });
    const borde = new THREE.MeshStandardMaterial({ color: '#E8E4DA', roughness: 0.8, envMapIntensity: 0.4, side: THREE.FrontSide, depthWrite: false });
    const g = juntar(piletas.map(c => geoPoligono(c, P, 0))), b = juntar(piletas.map(c => geoPoligono(c, P, 0)));
    const mb = new THREE.Mesh(b, borde); mb.userData.clase = 'pool'; mb.renderOrder = -13; mb.receiveShadow = true; mb.scale.set(1, 1, 1); grupo.add(mb);
    // el agua: el mismo contorno achicado 0,6 m hacia el centro (borde de piedra alrededor)
    const p = g.attributes.position, cx = [0, 0]; for (let i = 0; i < p.count; i++) { cx[0] += p.getX(i) / p.count; cx[1] += p.getZ(i) / p.count; }
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x - cx[0], z - cx[1]) || 1, s = Math.max(0, d - 0.6) / d; p.setXYZ(i, cx[0] + (x - cx[0]) * s, 0, cx[1] + (z - cx[1]) * s); }
    const ma = new THREE.Mesh(g, agua); ma.userData.clase = 'pool'; ma.renderOrder = -12; ma.receiveShadow = true; ma.frustumCulled = false; mb.frustumCulled = false; grupo.add(ma);
    tri += (g.index.count + b.index.count) / 3;
  }
  // las líneas de cal, los cajones y los cordones los dibuja MapLibre arriba de este piso (ancho en píxeles: nítidas a cualquier zoom)
  const arb = crearArboles(copas && copas.length ? copas : arboles.map(a => copaDe(a, P))); if (arb) { grupo.add(arb.grupo); tri += arb.triangulos; }
  // de noche el piso no queda negro: un resplandor parejo (luna y faroles) con el color de cada superficie, como el plano de noche
  const todos = Object.values(mats);
  function noche(n) {
    for (const m of todos) m.emissive.setRGB(0.07, 0.09, 0.15).multiplyScalar(n);
    if (arb) arb.copa.emissive.setRGB(0.02, 0.04, 0.05).multiplyScalar(n);
  }
  // la pileta descubierta: su año (y) para el viaje en el tiempo (mapa3d.js la muestra u oculta por userData.clase = 'pool')
  const anioPileta = Math.min(...fc.features.filter(f => f.properties.k === 'pool').map(f => f.properties.y || 0).concat([9999]));
  return { grupo, contorno, noche, arboles: arb, mallas: grupo.children.length, triangulos: Math.round(tri), uVar, uAnio, anioPileta, materiales: Object.values(mats) };
}

/* ---------- árboles ---------- */
// un árbol por copa ([x, z, radio]): los de assets/arboles-base.geojson (capa "Arboles" del plano general partida en árboles y
// completada con las copas del satélite). Tronco + tres esferas facetadas, dibujados por instancias (tres mallas para todos), con su
// sombra de contacto. Se ven con la casilla "Árboles" del menú (#treeChk), igual que las copas de antes.
function copaDe(a, P) {   // sin esa lista: un árbol por polígono k = tree de la base
  const q = a.slice(0, -1).map(P); let cx = 0, cz = 0, area = 0; q.forEach(([x, z]) => { cx += x / q.length; cz += z / q.length; });
  for (let i = 0; i < q.length; i++) { const [x1, z1] = q[i], [x2, z2] = q[(i + 1) % q.length]; area += x1 * z2 - x2 * z1; }
  return [cx, cz, Math.min(9, Math.max(2.2, Math.sqrt(Math.abs(area) / 2 / Math.PI)))];
}
function crearArboles(copas) {
  if (!copas.length) return null;
  const r0 = azar(11), sombras = [], N = copas.length;
  const liviano = matchMedia('(pointer:coarse)').matches || innerWidth < 800;   // en el celular las dos copas de los costados van con menos caras
  const esfera = new THREE.IcosahedronGeometry(1, 1), esfera2 = liviano ? new THREE.IcosahedronGeometry(1.12, 0) : esfera, tronco = new THREE.CylinderGeometry(0.7, 1, 1, 5, 1, true);
  const verdes = ['#4F7A3A', '#5A8540', '#466F35', '#628C45', '#3F6633', '#6B8F4A'].map(h => new THREE.Color(h));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), T = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
  const copa = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, metalness: 0, flatShading: true, envMapIntensity: 0.5 });
  const malla = new THREE.InstancedMesh(esfera, copa, N), lados = new THREE.InstancedMesh(esfera2, copa, N * 2), troncos = new THREE.InstancedMesh(tronco, new THREE.MeshStandardMaterial({ color: '#5B4632', roughness: 0.95, metalness: 0, envMapIntensity: 0.4 }), N);
  let n = 0;
  copas.forEach(([cx, cz, r], i) => {
    const h = (4 + r * 1.15) * (0.88 + r0() * 0.28), ht = h * 0.42, vd = verdes[Math.floor(r0() * verdes.length)], v = copas[i][4] ? new THREE.Color(copas[i][4]) : vd;   // 5.º dato: color de la flor
    M.compose(T.set(cx, ht / 2, cz), Q.identity(), S.set(0.16 + r * 0.035, ht, 0.16 + r * 0.035)); troncos.setMatrixAt(i, M);
    const a0 = r0() * Math.PI * 2;
    for (let k = 0; k < 3; k++) {   // la copa principal y dos más chicas a los costados
      const ang = a0 + (k - 1) * (1.9 + r0() * 0.9), d = k ? r * 0.38 : 0, rr = r * (k ? 0.64 : 0.82);
      Q.setFromAxisAngle(Y, r0() * 6.3);
      M.compose(T.set(cx + Math.cos(ang) * d, ht + rr * 0.85 + (k ? -0.4 : 0.6), cz + Math.sin(ang) * d), Q, S.set(rr, rr * 0.82, rr));
      const m = k ? lados : malla, j = k ? n++ : i;
      m.setMatrixAt(j, M); m.setColorAt(j, C.copy(v).multiplyScalar(0.9 + r0() * 0.18));
    }
    sombras.push([cx, cz, r * 1.05]);
  });
  for (const m of [malla, lados, troncos]) { m.frustumCulled = false; m.renderOrder = 0; m.castShadow = true;
    // las copas van en la pasada de los edificios (capa 0 de three), no en la del piso: así quedan arriba de las líneas de MapLibre,
    // se vuelven transparentes al guiar como los edificios y proyectan sombra con el sol. La capa queda fija (no la cambia mapa3d).
    m.layers.set(0); m.layers.set = () => {}; }
  // sombra de contacto: un disco difuso debajo de cada copa
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(0,0,0,0.4)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const sp = [], su = [], si = [];
  sombras.forEach(([cx, cz, r], i) => { sp.push(cx - r, 0.03, cz - r, cx + r, 0.03, cz - r, cx + r, 0.03, cz + r, cx - r, 0.03, cz + r); su.push(0, 0, 1, 0, 1, 1, 0, 1);
    const o = i * 4; si.push(o, o + 2, o + 1, o, o + 3, o + 2); });
  const gs = new THREE.BufferGeometry(); gs.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); gs.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); gs.setIndex(si);
  const ms = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
  const somb = new THREE.Mesh(gs, ms); somb.renderOrder = -5; somb.frustumCulled = false;
  const grupo = new THREE.Group(); grupo.add(somb, malla, lados, troncos);
  // visible según la casilla "Árboles" (se lee en cada cuadro, sin tener que avisarle a la escena)
  Object.defineProperty(grupo, 'visible', { get() { const k = document.getElementById('treeChk'); return !k || k.checked; }, set() {} });
  // al acercarse se retiran los árboles de alrededor (los llama mapa3d.js en cada cuadro). foco = [x, z] que mira la cámara,
  // cam = [x, z] de la cámara, k = 0 (lejos: todos) a 1 (cerca). Se achican los que están a menos de 45 m del foco y los que quedan
  // entre la cámara y el foco; vuelven a crecer al alejarse. Devuelve { anima, sombra }: seguir dibujando / rehacer la sombra.
  const partes = [[malla, 1], [lados, 2], [troncos, 1]].map(([m, c]) => ({ m, c, de: m.instanceMatrix.array.slice() }));
  const vista = new Float32Array(N).fill(1), meta = new Uint8Array(N).fill(1), de = Float32Array.from(sp), pisoSomb = gs.attributes.position;
  let tSomb = 0, debeSomb = false, ocultos = 0;
  function ponerTamano(i, s) {
    const cx = copas[i][0], cz = copas[i][1];
    for (const { m, c, de } of partes) for (let j = i * c; j < i * c + c; j++) { const A = m.instanceMatrix.array, o = j * 16;
      for (let e = 0; e < 12; e++) A[o + e] = de[o + e] * s;
      A[o + 12] = cx + (de[o + 12] - cx) * s; A[o + 13] = de[o + 13] * s; A[o + 14] = cz + (de[o + 14] - cz) * s; }
    for (let q = i * 12; q < i * 12 + 12; q += 3) { pisoSomb.array[q] = cx + (de[q] - cx) * s; pisoSomb.array[q + 2] = cz + (de[q + 2] - cz) * s; }
  }
  function acercar(foco, cam, k, ahora, dt) {
    const R = 45 * k, A = 26 * k, dx = cam[0] - foco[0], dz = cam[1] - foco[1], L2 = dx * dx + dz * dz || 1;
    let anima = false, cambio = false; ocultos = 0;
    for (let i = 0; i < N; i++) {
      const x = copas[i][0] - foco[0], z = copas[i][1] - foco[1], r = copas[i][2], t = Math.max(0, Math.min(1, (x * dx + z * dz) / L2));
      const margen = meta[i] ? 0 : 3;   // el que ya se retiró vuelve recién 3 m más lejos: en el borde no titila
      meta[i] = !copas[i][3] && k > 0.02 && (   // el árbol que es una parada (4.º dato) no se retira nunca
        Math.hypot(x, z) - r < R + margen || Math.hypot(x - dx * t, z - dz * t) - r < A + margen) ? 0 : 1;
      if (!meta[i]) ocultos++;
      if (vista[i] === meta[i]) continue;
      vista[i] = meta[i] ? Math.min(1, vista[i] + dt / 0.4) : Math.max(0, vista[i] - dt / 0.4);
      ponerTamano(i, vista[i] * vista[i] * (3 - 2 * vista[i])); cambio = true; if (vista[i] !== meta[i]) anima = true;
    }
    if (cambio) { for (const { m } of partes) m.instanceMatrix.needsUpdate = true; pisoSomb.needsUpdate = true; debeSomb = true; }
    const sombra = debeSomb && (!anima || ahora - tSomb > 400); if (sombra) { tSomb = ahora; debeSomb = false; }
    return { anima, sombra };
  }
  return { grupo, copa, acercar, get ocultos() { return ocultos; }, triangulos: N * (80 + 10 + (liviano ? 40 : 160)) + si.length / 3 };
}
