// Piso del campus en three.js (parte 2 de la base nueva): el pasto, los caminos, las canchas, las playas y la pileta de
// assets/campus-base.geojson dibujados como mallas planas con texturas hechas en el momento (en metros, sin archivos de imagen),
// iluminados por el mismo sol y la misma noche que los edificios, y recibiendo su sombra. Así el piso se parece a los renders
// de Blender en lugar de ser colores lisos de MapLibre.
// Coordenadas locales como en mapa3d.js: metros, x al este, y arriba, z al sur. P([lon, lat]) -> [x, z].
import * as THREE from 'three';

/* ---------- texturas procedurales (canvas, se repiten en metros) ---------- */
function azar(semilla) { let s = semilla >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function tex(n, dibujar, semilla = 1) {
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); dibujar(x, n, azar(semilla));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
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
  asfalto: [4, (x, n, r) => grano(x, n, r, '#A3A29E', 9000, ['#8F8E8A', '#B3B2AE', '#9A9995', '#85847F', '#C0BEB8'], [1, 2.2])],
  hormigon: [3, (x, n, r) => { grano(x, n, r, '#D8D3C8', 6000, ['#CFC9BD', '#E0DCD2', '#C8C2B6', '#D3CEC3'], [1, 2]);
    x.strokeStyle = 'rgba(120,110,95,.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, 0.7); x.lineTo(n, 0.7); x.moveTo(0, n / 2); x.lineTo(n, n / 2);
    x.moveTo(0.7, 0); x.lineTo(0.7, n); x.moveTo(n / 2, 0); x.lineTo(n / 2, n); x.stroke(); }],
  // baldosas de 40 cm (4 x 4 en 1,6 m) con junta y algo de variación por pieza
  baldosa: [1.6, (x, n, r) => { const k = n / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = Math.floor(r() * 18) - 9; x.fillStyle = `rgb(${200 + v},${172 + v},${142 + v})`; x.fillRect(i * k, j * k, k, k);
      for (let q = 0; q < 120; q++) { x.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '90,60,40'},.08)`; x.fillRect(i * k + r() * k, j * k + r() * k, 1.5, 1.5); } }
    x.strokeStyle = 'rgba(110,92,74,.7)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * k, 0); x.lineTo(i * k, n); x.moveTo(0, i * k); x.lineTo(n, i * k); x.stroke(); } }],
  ripio: [2, (x, n, r) => grano(x, n, r, '#BDB09A', 7000, ['#A89A82', '#CFC4B0', '#968A74', '#DAD0BE', '#B3A68E'], [1.5, 3.5])],
  polvo: [4, (x, n, r) => grano(x, n, r, '#C2653D', 8000, ['#B85C36', '#CC7148', '#AE5532', '#D27A50'], [1, 2])],
  cemento: [4, (x, n, r) => grano(x, n, r, '#4C7DA3', 6000, ['#45749A', '#5586AC', '#4A7AA0'], [1, 2])],
  sintetico: [2, (x, n, r) => grano(x, n, r, '#5A9446', 9000, ['#52893F', '#63A04E', '#4E833C', '#6AA754'], [1, 1.6])],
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
function material(clave, { color = '#ffffff', rough = 0.95, variacion = 0.08, uVar }) {
  const [metros, dibujar] = TEX[clave]; const map = tex(256, dibujar, clave.length * 97 + 3); map.repeat.set(1 / metros, 1 / metros);
  const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0x000000, color, roughness: rough, metalness: 0, side: THREE.FrontSide, depthWrite: false, envMapIntensity: 0.4 });   // poco cielo: que mande el sol y se lea la sombra
  m.onBeforeCompile = sh => {
    sh.uniforms.uVar = uVar; sh.uniforms.uVarK = { value: variacion };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPisoXZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPisoXZ = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPisoXZ; uniform sampler2D uVar; uniform float uVarK;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  { float v = texture2D(uVar, vPisoXZ / 90.0).r + 0.5 * texture2D(uVar, vPisoXZ / 23.0 + 0.37).r - 0.75;
    diffuseColor.rgb *= 1.0 + uVarK * 2.6 * v; }`);
  };
  m.customProgramCacheKey = () => 'piso';
  return m;
}

/* ---------- geometría ---------- */
// polígono GeoJSON -> triángulos en el plano y = alto (x, z en metros)
function geoPoligono(coords, P, alto) {
  const anillo = r => r.slice(0, -1).map(q => { const [x, z] = P(q); return new THREE.Vector2(x, z); });
  const sh = new THREE.Shape(anillo(coords[0]));
  for (const h of coords.slice(1)) sh.holes.push(new THREE.Path(anillo(h)));
  const g = new THREE.ShapeGeometry(sh, 1), p = g.attributes.position;
  const pos = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), nor = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i); pos.set([x, alto, z], i * 3); uv.set([x, -z], i * 2); nor.set([0, 1, 0], i * 3); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  o.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); o.setIndex(g.index ? [...g.index.array] : null); g.dispose(); return o;
}
// líneas -> cintas de ancho fijo (las líneas de cal de las canchas, los cajones de la playa)
function geoCintas(lineas, P, ancho, alto) {
  const pos = [], idx = []; let n = 0;
  for (const l of lineas) {
    const q = l.map(P);
    for (let i = 1; i < q.length; i++) {
      const [ax, az] = q[i - 1], [bx, bz] = q[i], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 1e-3) continue;
      const nx = -dz / L * ancho / 2, nz = dx / L * ancho / 2, ex = dx / L * ancho / 2, ez = dz / L * ancho / 2;   // un poco más largas: juntas sin huecos
      pos.push(ax - ex + nx, alto, az - ez + nz, ax - ex - nx, alto, az - ez - nz, bx + ex - nx, alto, bz + ez - nz, bx + ex + nx, alto, bz + ez + nz);
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((v, i) => i % 3 === 1 ? 1 : 0), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(idx); return g;
}
function juntar(geos) {
  // juntar geometrías indexadas con position/normal/uv (todas iguales): una sola llamada de dibujo por material
  let nv = 0, ni = 0; for (const g of geos) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni); let o = 0, oi = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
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
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}

/* ---------- el piso ---------- */
// fc: FeatureCollection de campus-base.geojson. Devuelve { grupo, contorno (anillo del campus en metros), mallas, triangulos }
export function crearPiso(fc, P) {
  const uVar = { value: texVariacion() };
  // [clave de textura, color (tinte), aspereza, variación, orden de dibujo]
  const CLASES = {
    grass: ['pasto', '#ffffff', 0.97, 0.10, 1],
    'court:pasto': ['pasto', '#E6F2D8', 0.95, 0.06, 2], 'court:polvo': ['polvo', '#ffffff', 0.92, 0.05, 2],
    'court:cemento': ['cemento', '#ffffff', 0.7, 0.03, 2], 'court:sintetico': ['sintetico', '#ffffff', 0.85, 0.03, 2],
    'pitch:cemento': ['hormigon', '#C9CDD0', 0.85, 0.04, 3], 'pitch:pasto': ['pasto', '#9DB98A', 0.95, 0.04, 3], arena: ['arena', '#ffffff', 0.97, 0.06, 3],
    'parking:asfalto': ['asfalto', '#ffffff', 0.9, 0.05, 4], 'path:asfalto': ['asfalto', '#ffffff', 0.9, 0.05, 4],
    'path:ripio': ['ripio', '#ffffff', 0.97, 0.06, 5], 'path:hormigon': ['hormigon', '#ffffff', 0.9, 0.05, 6], 'path:baldosa': ['baldosa', '#ffffff', 0.85, 0.04, 7],
  };
  const geos = {}, lineas = { mark: [], pmark: [] }, piletas = []; let contorno = null;
  for (const f of fc.features) {
    const pr = f.properties, g = f.geometry;
    if (g.type === 'LineString') { if (lineas[pr.k]) lineas[pr.k].push(g.coordinates); continue; }
    if (g.type !== 'Polygon') continue;
    if (pr.k === 'grass') contorno = g.coordinates[0].slice(0, -1).map(P);
    if (pr.k === 'pool') { piletas.push(g.coordinates); continue; }
    const c = pr.k === 'grass' || pr.k === 'arena' ? pr.k : pr.k + ':' + (pr.m || pr.sup);
    if (!CLASES[c]) continue;
    (geos[c] = geos[c] || []).push(geoPoligono(g.coordinates, P, 0));
  }
  const grupo = new THREE.Group(); grupo.name = 'piso'; let tri = 0;
  const mats = {};
  for (const c in geos) {
    const [t, color, rough, variacion, orden] = CLASES[c], k = t + color + rough;
    const m = mats[k] || (mats[k] = material(t, { color, rough, variacion, uVar }));
    const mesh = new THREE.Mesh(juntar(geos[c]), m); mesh.receiveShadow = true; mesh.renderOrder = -20 + orden; mesh.frustumCulled = false;
    mesh.userData.clase = c; tri += mesh.geometry.index.count / 3; grupo.add(mesh);
  }
  if (piletas.length) {
    const agua = new THREE.MeshStandardMaterial({ color: '#2E9FC4', roughness: 0.12, metalness: 0, envMapIntensity: 0.4, side: THREE.FrontSide, depthWrite: false });
    const borde = new THREE.MeshStandardMaterial({ color: '#E8E4DA', roughness: 0.8, envMapIntensity: 0.4, side: THREE.FrontSide, depthWrite: false });
    const g = juntar(piletas.map(c => geoPoligono(c, P, 0))), b = juntar(piletas.map(c => geoPoligono(c, P, 0)));
    const mb = new THREE.Mesh(b, borde); mb.renderOrder = -13; mb.receiveShadow = true; mb.scale.set(1, 1, 1); grupo.add(mb);
    // el agua: el mismo contorno achicado 0,6 m hacia el centro (borde de piedra alrededor)
    const p = g.attributes.position, cx = [0, 0]; for (let i = 0; i < p.count; i++) { cx[0] += p.getX(i) / p.count; cx[1] += p.getZ(i) / p.count; }
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x - cx[0], z - cx[1]) || 1, s = Math.max(0, d - 0.6) / d; p.setXYZ(i, cx[0] + (x - cx[0]) * s, 0, cx[1] + (z - cx[1]) * s); }
    const ma = new THREE.Mesh(g, agua); ma.renderOrder = -12; ma.receiveShadow = true; ma.frustumCulled = false; mb.frustumCulled = false; grupo.add(ma);
    tri += (g.index.count + b.index.count) / 3;
  }
  const cal = new THREE.MeshStandardMaterial({ color: '#FAFAF6', roughness: 0.75, metalness: 0, envMapIntensity: 0.4, side: THREE.FrontSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (const [k, ancho, orden] of [['mark', 0.1, 9], ['pmark', 0.12, 9]]) {
    if (!lineas[k].length) continue;
    const mesh = new THREE.Mesh(juntar([geoCintas(lineas[k], P, ancho, 0)]), cal); mesh.receiveShadow = true; mesh.renderOrder = -20 + orden; mesh.frustumCulled = false; grupo.add(mesh);
    tri += mesh.geometry.index.count / 3;
  }
  // de noche el piso no queda negro: un resplandor parejo (luna y faroles) con el color de cada superficie, como el plano de noche
  const todos = [...Object.values(mats), cal];
  function noche(n) {
    for (const m of todos) { if (m.emissiveMap) m.emissive.setRGB(0.07, 0.09, 0.15).multiplyScalar(n); else m.emissive.setRGB(0.14, 0.15, 0.2).multiplyScalar(n); }
    if (piletas.length) grupo.children.filter(o => o.material.color && !o.material.map).forEach(o => o.material !== cal && o.material.emissive.setRGB(0.06, 0.1, 0.14).multiplyScalar(n));
  }
  return { grupo, contorno, noche, mallas: grupo.children.length, triangulos: Math.round(tri), uVar, materiales: [...Object.values(mats), cal] };
}
