// Vestigia · canchitas de Prep: básquet contra la pared, dos de fútbol con arcos y una de pickleball con su red, entre el ala este de Prep y la calle.
// Fuente: plano "Playground primario" de Matías (medidas), satélite (posición) y dibujo de Diego (23/12/2026).
// El piso de goma y las líneas están en assets/campus-base.geojson (court gomaA / gomaV); acá van solo los arcos y la red.
import * as THREE from 'three';

// arcos: [x, z] del medio de la línea de gol, y hacia dónde queda el fondo (1 = hacia la calle, -1 = hacia Prep)
const ARCOS = [[-142.26, 171.32, -1], [-128.5, 162.04, 1], [-137.22, 178.78, -1], [-123.46, 169.5, 1]];
const RED = [[-121.57, 168.1], [-116.02, 164.35]];
const AROS = [[-146.34, 172.87], [-143.99, 176.35], [-141.64, 179.84]];   // tres aros de básquet contra la pared de Prep
const D = [0.5594, 0.8289], N = [0.8289, -0.5594];          // D: a lo largo de la pared de Prep; N: de Prep hacia la calle
const ANCHO = 2.4, ALTO = 1.6, FONDO = 0.8;                  // arco chico, para los chicos de Prep

function texRed(color, alfa) {
  const n = 64, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  x.strokeStyle = color; x.globalAlpha = alfa; x.lineWidth = 7; x.strokeRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function barra(a, b, r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r, r, d.length(), 6, 1);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(...A.add(B).multiplyScalar(0.5).toArray()).toNonIndexed();
}
function juntar(gs, uv) {
  const g = new THREE.BufferGeometry();
  for (const [k, n] of uv ? [['position', 3], ['uv', 2]] : [['position', 3], ['normal', 3]]) {
    const a = new Float32Array(gs.reduce((s, q) => s + q.attributes[k].array.length, 0)); let o = 0;
    for (const q of gs) { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; }
    g.setAttribute(k, new THREE.BufferAttribute(a, n));
  }
  if (uv) g.computeVertexNormals(); return g;
}
// paño de red: cuatro esquinas a, b, c, d; un cuadro de red cada 'paso' metros
function pano(a, b, c, d, paso) {
  const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / paso, u = L(a, b), v = L(a, d), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2)); return g;
}

export function crearCanchitas() {
  const grupo = new THREE.Group(); grupo.name = 'canchitas'; const palos = [], redes = [], oscuros = [], redP = [], cinta = [];
  for (const [x, z, s] of ARCOS) {
    const p = (u, y, f) => [x + D[0] * u + N[0] * f * s, y, z + D[1] * u + N[1] * f * s], m = ANCHO / 2, h = ALTO, k = FONDO, t = 0.35;
    palos.push(barra(p(-m, 0, 0), p(-m, h, 0), .05), barra(p(m, 0, 0), p(m, h, 0), .05), barra(p(-m - .05, h, 0), p(m + .05, h, 0), .05));
    palos.push(barra(p(-m, .03, k), p(m, .03, k), .03));
    for (const u of [-m, m]) {
      palos.push(barra(p(u, h, 0), p(u, h, t), .03), barra(p(u, h, t), p(u, .03, k), .03), barra(p(u, .03, 0), p(u, .03, k), .03));
      redes.push(pano(p(u, 0, 0), p(u, 0, k), p(u, h, t), p(u, h, 0), .14));
    }
    redes.push(pano(p(-m, 0, k), p(m, 0, k), p(m, h, t), p(-m, h, t), .14), pano(p(-m, h, 0), p(m, h, 0), p(m, h, t), p(-m, h, t), .14));
  }
  // red de pickleball: 91 cm en los postes, cinta blanca arriba
  const [A, B] = RED, q = (P, y) => [P[0], y, P[1]];
  oscuros.push(barra(q(A, 0), q(A, .95), .045), barra(q(B, 0), q(B, .95), .045));
  redP.push(pano(q(A, .1), q(B, .1), q(B, .88), q(A, .88), .1)); cinta.push(barra(q(A, .9), q(B, .9), .03));
  // básquet: poste, tablero y aro bajos, para los chicos
  const tableros = [], naranjas = [];
  for (const [x, z] of AROS) {
    const p = (u, y, f) => [x + D[0] * u + N[0] * f, y, z + D[1] * u + N[1] * f];
    oscuros.push(barra(p(0, 0, 0), p(0, 2.9, 0), .06), barra(p(0, 2.6, 0), p(0, 2.6, .42), .04));
    const t = new THREE.BoxGeometry(1.2, .8, .05); t.rotateY(-Math.atan2(D[1], D[0])); t.translate(...p(0, 2.85, .45)); tableros.push(t.toNonIndexed());
    for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * Math.PI, b = (i + 1) / 10 * 2 * Math.PI; naranjas.push(barra(p(.23 * Math.cos(a), 2.6, .74 + .23 * Math.sin(a)), p(.23 * Math.cos(b), 2.6, .74 + .23 * Math.sin(b)), .02)); }
  }
  const blanco = new THREE.MeshStandardMaterial({ color: 0xF4F4F0, roughness: .45 }), negro = new THREE.MeshStandardMaterial({ color: 0x23272B, roughness: .6 }), naranja = new THREE.MeshStandardMaterial({ color: 0xD9541E, roughness: .5 });
  const malla = (c, a) => new THREE.MeshStandardMaterial({ map: texRed(c, a), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: .9 });
  let tri = 0;
  for (const [g, m, sombra] of [[juntar(palos.concat(cinta, tableros)), blanco, 1], [juntar(oscuros), negro, 1], [juntar(naranjas), naranja, 1], [juntar(redes, 1), malla('#FFFFFF', .85), 0], [juntar(redP, 1), malla('#1C2226', .9), 0]]) {
    const o = new THREE.Mesh(g, m); o.castShadow = !!sombra; o.receiveShadow = !!sombra; o.renderOrder = sombra ? 0 : 2; tri += g.attributes.position.count / 3; grupo.add(o);
  }
  return { grupo, triangulos: Math.round(tri) };
}
