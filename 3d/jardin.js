// Vestigia · jardín de Jackson House (Admisiones), hecho por un paisajista. Fuente: fotos de Diego del 23/12/2026.
// Se ve en las fotos: canteros con corteza a los dos lados del camino de ladrillo, matas plateadas con espigas azules, milenrama amarilla,
// flores blancas, pastos altos, arbustos redondos junto a la puerta, rosas en un obelisco de hierro y la palmera a la izquierda.
// Delante de la casa, una franja angosta y después césped abierto hasta la calle (foto del cartel nuevo).
// Al costado, un círculo de chips de madera con tres caminos iguales y plantas alrededor (dibujo de Diego).
// La forma exacta de cada cantero es aproximada (no hay plano). Ejes de la casa: x a lo largo del frente, z hacia la calle.
import * as THREE from 'three';

const CANTEROS = /*CANTEROS*/[[[-0.45,11.82],[-0.34,12.82],[-0.01,13.55],[0.43,13.8],[1.42,13.8],[1.85,13.69],[2.16,13.35],[2.23,12.92],[2.16,11.89],[2.19,10.9],[2.47,9.93],[2.65,9.71],[3.02,9.51],[4.22,9.37],[4.84,9.37],[5.06,9.46],[5.34,9.78],[5.64,9.99],[7.35,10.64],[8.74,10.95],[11.39,11.32],[14.22,11.96],[16.47,12.58],[20.46,13.85],[22.1,13.85],[22.1,13.01],[20.63,12.62],[16.81,11.4],[14.53,10.77],[11.64,10.12],[8.89,9.73],[7.61,9.43],[6.19,8.89],[6.13,8.77],[6.25,8.43],[6.19,8.27],[4.83,7.55],[3.42,7.55],[3.19,7.65],[1.81,7.65],[0.67,7.9],[-0.17,8.63],[-0.45,9.61]],[[22.1,9.53],[17.76,8.16],[15.33,7.49],[12.55,6.87],[12.33,6.7],[12.27,6.47],[12.33,6.28],[12.47,6.14],[13.57,5.75],[14.35,5.29],[14.94,4.78],[15.51,4.1],[15.86,3.51],[16.15,2.8],[16.45,1.25],[17.44,0.1],[18.6,-1.47],[22.1,-6.94],[22.1,-9.22],[17.57,-2.14],[16.45,-0.63],[15.17,0.82],[15.12,1.83],[14.99,2.4],[14.76,2.96],[14.45,3.47],[14.07,3.92],[13.63,4.29],[13.1,4.62],[12.56,4.84],[11.99,4.97],[10.85,5.03],[10.46,6.36],[10.18,6.9],[9.74,7.52],[9.88,7.69],[12.05,8.02],[15.06,8.69],[17.44,9.35],[22.1,10.8]],[[19.37,-11.2],[15.05,-4.43],[14.24,-3.29],[14.09,-3.17],[13.83,-3.14],[12.95,-3.5],[12.17,-3.69],[11.39,-3.75],[10.62,-3.69],[9.86,-3.5],[9.14,-3.21],[8.46,-2.79],[7.8,-2.23],[7.51,-2.17],[7.33,-2.25],[7.2,-2.43],[7.09,-3.53],[6.92,-4.03],[6.73,-4.2],[6.32,-4.2],[6.13,-3.86],[6.0,-2.86],[5.95,-1.55],[5.95,1.45],[6.0,2.76],[6.13,3.74],[6.34,4.14],[6.94,3.95],[7.2,4.01],[7.58,4.45],[7.63,4.67],[7.51,5.03],[7.2,5.18],[6.37,4.78],[6.21,4.53],[6.04,4.61],[5.85,4.62],[5.85,5.9],[6.78,6.4],[7.37,6.49],[7.81,6.39],[8.16,6.23],[8.43,6.01],[8.61,5.73],[8.83,5.05],[8.94,4.15],[8.35,3.47],[8.03,2.95],[7.81,2.41],[7.68,1.85],[7.63,1.25],[7.68,0.65],[7.81,0.09],[8.04,-0.46],[8.36,-0.97],[8.74,-1.42],[9.19,-1.8],[9.69,-2.11],[10.23,-2.33],[10.8,-2.47],[11.39,-2.52],[11.99,-2.47],[12.57,-2.33],[13.12,-2.1],[13.62,-1.8],[14.1,-1.4],[14.29,-1.42],[15.03,-2.29],[16.06,-3.73],[20.83,-11.2]],[[-7.41,8.49],[-7.27,8.66],[-6.69,9.09],[-5.49,9.57],[-5.22,9.91],[-5.13,10.24],[-5.04,11.27],[-5.2,13.06],[-5.16,13.44],[-4.94,13.71],[-4.6,13.8],[-3.8,13.8],[-3.45,13.55],[-3.19,12.81],[-3.1,11.82],[-3.1,9.62],[-3.25,8.63],[-3.69,7.9],[-4.28,7.65],[-6.25,7.68],[-6.78,7.77],[-7.06,7.89],[-7.35,8.17],[-7.43,8.31]],[[-14.13,7.41],[-14.27,8.79],[-14.26,10.45],[-13.86,12.57],[-13.58,13.19],[-13.02,13.65],[-12.38,13.8],[-11.02,13.8],[-10.45,13.67],[-10.11,13.26],[-10.12,12.74],[-10.61,10.93],[-10.66,10.17],[-10.34,7.82],[-10.38,7.24],[-10.52,6.83],[-10.88,6.18],[-11.15,5.91],[-11.61,5.77],[-12.1,5.79],[-13.1,6.01],[-13.57,6.26],[-13.95,6.78]]]/*FIN*/;   // los mismos contornos que campus-base.geojson (m: corteza)
const OBELISCOS = [[1.2, 11.4], [13.0, 11.0], [14.5, 4.4], [-12.2, 9.2]], PALMERA = [-7.8, 2.3];
// fila de arbustos redondos al borde de la vereda del frente
const REDONDOS = [...[0.1, 1.05, 2.0, 2.95, 3.9, 4.85, 5.8].map(x => [x, 8.15]), ...[-3.65, -4.6, -5.55, -6.5].map(x => [x, 8.2])];

function azar(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// piezas con color por vértice en una sola malla sin índices
function unir(lista) {
  const gs = lista.map(([g, c]) => [g.index ? g.toNonIndexed() : g, new THREE.Color(c)]); let n = 0; for (const [g] of gs) n += g.attributes.position.count;
  const p = new Float32Array(n * 3), k = new Float32Array(n * 3); let o = 0;
  for (const [g, c] of gs) { p.set(g.attributes.position.array, o * 3); for (let i = 0; i < g.attributes.position.count; i++) c.toArray(k, (o + i) * 3); o += g.attributes.position.count; g.dispose(); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(p, 3)); r.setAttribute('color', new THREE.BufferAttribute(k, 3)); r.computeVertexNormals(); return r;
}
const bola = (r, sx, sy, sz, x, y, z, d = 0) => new THREE.IcosahedronGeometry(r, d).scale(sx, sy, sz).translate(x, y, z);
const cono = (r, h, lados, inc, giro, x, y, z) => new THREE.ConeGeometry(r, h, lados, 1, true).translate(0, h / 2, 0).rotateZ(inc).rotateY(giro).translate(x, y, z);
// barra fina entre dos puntos
function barra(a, b, r) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 4, 1, true);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(...A.add(B).multiplyScalar(0.5).toArray()); }

function plantas() {
  const r = azar(7);
  const espigas = (mata, flor, n) => { const L = [[bola(0.34, 1, 0.75, 1, 0, 0.2, 0), mata]];
    for (let i = 0; i < n; i++) { const a = i * 2.4, d = 0.08 + 0.2 * r(); L.push([cono(0.05, 0.36 + 0.16 * r(), 3, -0.5 * d / 0.28, a, Math.cos(a) * d, 0.34, -Math.sin(a) * d), flor]); } return unir(L); };
  const platos = (mata, flor, n, rad) => { const L = [[bola(0.32, 1, 1, 1, 0, 0.26, 0), mata]];
    for (let i = 0; i < n; i++) { const a = i * 2.4, d = 0.1 + 0.24 * r(); L.push([new THREE.ConeGeometry(rad, 0.05, 6, 1).translate(Math.cos(a) * d, 0.6 + 0.16 * r(), Math.sin(a) * d), flor]); } return unir(L); };
  const pasto = () => { const L = []; for (let i = 0; i < 16; i++) L.push([cono(0.035, 0.6 + 0.25 * r(), 3, -(0.15 + 0.75 * r()), i * 2.4, 0, 0, 0), i % 3 ? '#B9AE78' : '#8FA05C']); return unir(L); };
  const rosal = () => { const L = [], R = 0.42, H = 2.15;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; L.push([barra([Math.cos(a) * R, 0, Math.sin(a) * R], [Math.cos(a) * 0.07, H, Math.sin(a) * 0.07], 0.034), '#5A3426']); }
    for (const [y, q] of [[0.65, 0.23], [1.3, 0.15]]) L.push([new THREE.TorusGeometry(q * 1.4, 0.025, 3, 8).rotateX(Math.PI / 2).translate(0, y, 0), '#5A3426']);
    L.push([new THREE.TorusGeometry(0.1, 0.028, 3, 8).translate(0, H + 0.08, 0), '#5A3426']);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 0.15 + i * 0.14, d = 0.26 * (1 - y / 2.2); L.push([bola(0.24, 1, 0.9, 1, Math.cos(a) * d, y, Math.sin(a) * d), i % 2 ? '#4C7A38' : '#3E6B32']); }
    for (let i = 0; i < 13; i++) { const a = i * 2.4 + 1, y = 0.25 + i * 0.09, d = 0.5 * (1 - y / 2.6); L.push([bola(0.14, 1, 0.85, 1, Math.cos(a) * d, y, Math.sin(a) * d), i % 3 ? '#F7CFCD' : '#EE94A6']); }
    return unir(L); };
  const palmera = () => { const L = [], H = 7.6;
    for (let i = 0; i < 6; i++) L.push([new THREE.CylinderGeometry(0.27, 0.32, H / 6, 8, 1, true).translate(0, H / 6 * (i + 0.5), 0), i % 2 ? '#7A6249' : '#6B543E']);
    L.push([bola(0.55, 1, 0.9, 1, 0, H, 0), '#7D6A3C']);
    for (let i = 0; i < 34; i++) { const a = i * 2.4, e = 1.15 - 1.75 * (i / 34), l = 2.9 + 0.5 * r(), col = ['#5E7F45', '#4F7240', '#6C8A4B'][i % 3];   // hoja: tres tramos que se van cayendo
      let x = 0, y = H + 0.2, inc = e; const s = [[x, y, 0.1]]; for (let k = 0; k < 4; k++) { x += Math.cos(inc) * l / 4; y += Math.sin(inc) * l / 4; inc -= 0.42; s.push([x, y, [0.34, 0.4, 0.28, 0.02][k]]); }
      const v = []; for (let k = 0; k < 4; k++) { const [x0, y0, w0] = s[k], [x1, y1, w1] = s[k + 1];
        for (const m of [1, -1]) v.push(x0, y0, 0, x1, y1, 0, x1, y1 - w1 * 0.45, m * w1, x0, y0, 0, x1, y1 - w1 * 0.45, m * w1, x0, y0 - w0 * 0.45, m * w0); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); L.push([g.rotateY(a), col]); }
    return unir(L); };
  return { azul: espigas('#7E9A78', '#7B78C2', 9), verde: espigas('#5C8F45', '#8FB65A', 6), amarilla: platos('#67904E', '#E6C62F', 8, 0.11), blanca: platos('#6E9A5A', '#F3F0E6', 9, 0.06),
    pasto: pasto(), redondo: unir([[bola(0.52, 1, 0.8, 1, 0, 0.32, 0, 1), '#5E8E3C']]), rosal: rosal(), palmera: palmera() };
}
const dentro = (q, x, z) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > z) !== (q[j][1] > z) && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };

// u: ubicación de la casa en ubicaciones.json { x, z, giro, mc }
export function crearJardin(u) {
  const G = plantas(), grupo = new THREE.Group(); grupo.name = 'jardin'; const r = azar(23), L = {};
  for (const k in G) L[k] = [];
  for (const [x, z] of OBELISCOS) L.rosal.push([x, z, 1]);
  for (const [x, z] of REDONDOS) L.redondo.push([x, z, 0.85 + 0.3 * r()]);
  L.palmera.push([...PALMERA, 1]);
  const puestas = [...OBELISCOS.map(o => [...o, 0.75]), ...REDONDOS.map(o => [...o, 0.75])];
  for (const q of CANTEROS) {
    const xs = q.map(p => p[0]), zs = q.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs);
    for (let i = 0; i < (b - a) * (d - c) * 14; i++) {
      const x = a + (b - a) * r(), z = c + (d - c) * r(); if (!dentro(q, x, z) || puestas.some(p => Math.hypot(p[0] - x, p[1] - z) < (p[2] || 0.56))) continue;
      puestas.push([x, z]);
      // en manchones, como lo planta un paisajista: la especie cambia de a zonas, con algo de mezcla
      const m = Math.sin(x * 0.9 + 1.3 * Math.sin(z * 0.7)) + Math.cos(z * 1.1 - x * 0.35) + (r() - 0.5) * 1.1;
      L[m > 1.05 ? 'amarilla' : m > 0.35 ? 'verde' : m > -0.45 ? 'azul' : m > -1.05 ? 'blanca' : 'pasto'].push([x, z, 0.8 + 0.5 * r()]);
    }
  }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide, flatShading: true });
  const co = Math.cos(u.giro), si = Math.sin(u.giro), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); let tri = 0, cantidad = 0;
  for (const k in G) {
    const l = L[k]; if (!l.length) continue; const m = new THREE.InstancedMesh(G[k], mat, l.length);
    l.forEach(([x, z, e], i) => { const X = x - u.mc[0], Z = z - u.mc[1]; M.compose(new THREE.Vector3(u.x + X * co + Z * si, 0, u.z - X * si + Z * co), Q.setFromAxisAngle(Y, r() * 6.28), new THREE.Vector3(e, e, e)); m.setMatrixAt(i, M); });
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; tri += G[k].attributes.position.count / 3 * l.length; cantidad += l.length; grupo.add(m);
  }
  return { grupo, cantidad, triangulos: Math.round(tri) };
}
