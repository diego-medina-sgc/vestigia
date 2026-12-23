// Vestigia · faroles y reflectores del campus: columna y farol por instancias, un halo alrededor de la luz y un charco de luz en el
// piso. No son luces de three (con decenas de luces el celular no da): de noche se prende el vidrio, el halo y el charco.
// La lista sale de assets/faroles.json: { t: tipo, p: [lon, lat], g: giro en grados (solo reflectores) }.
import * as THREE from 'three';

// cada pieza: geometría ya ubicada; se juntan en una sola malla sin índices
function unir(lista) {
  const gs = lista.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of gs) n += g.attributes.position.count;
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3); let o = 0;
  for (const g of gs) { p.set(g.attributes.position.array, o * 3); q.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.BufferAttribute(q, 3)); return r;
}
const cil = (r1, r2, h, y, lados = 8, x = 0, z = 0) => new THREE.CylinderGeometry(r1, r2, h, lados).translate(x, y + h / 2, z);
const caja = (a, h, b, x, y, z) => new THREE.BoxGeometry(a, h, b).translate(x, y, z);

const TIPOS = {
  // farol clásico (vereda de Admisiones, fotos de Diego 23/12/2026): basa torneada, columna acanalada, plato, farol hexagonal y remate
  farol: () => ({ color: '#17191A', alto: 3.65, halo: 2.6, charco: 6.5,
    cuerpo: unir([cil(0.17, 0.21, 0.3, 0), cil(0.12, 0.17, 0.16, 0.3), cil(0.065, 0.1, 2.6, 0.46, 9), cil(0.17, 0.07, 0.14, 3.06), cil(0.05, 0.05, 0.16, 3.2), cil(0.17, 0.08, 0.06, 3.33, 6),
      cil(0.06, 0.26, 0.2, 3.87, 6), cil(0.012, 0.04, 0.3, 4.07, 5)]),
    vidrio: unir([cil(0.23, 0.14, 0.48, 3.39, 6)]) }),
  // farol nuevo de 2026 (estacionamientos y calles principales): dado de ladrillo, caño negro, cono de vidrio con dos brazos y tapa redonda
  nuevo: () => { const brazo = s => new THREE.BoxGeometry(0.035, 0.62, 0.05).rotateZ(-s * 0.46).translate(s * 0.17, 3.12, 0);
    return { color: '#1C2321', alto: 3.2, halo: 3.2, charco: 8.5, dado: caja(0.55, 0.5, 0.55, 0, 0.25, 0),
      cuerpo: unir([cil(0.055, 0.065, 0.9, 0.5), cil(0.045, 0.045, 1.4, 1.4), cil(0.07, 0.05, 0.08, 2.78), brazo(1), brazo(-1), cil(0.3, 0.36, 0.05, 3.4, 14), cil(0.12, 0.3, 0.06, 3.45, 14)]),
      vidrio: unir([cil(0.29, 0.03, 0.52, 2.86, 12)]) }; },
  // torre de luz de hockey y tenis: columna verde oscura con dos travesaños de proyectores que miran a +z local
  reflector: () => ({ color: '#2F4038', alto: 8.9, halo: 6, charco: 17, corre: 13,
    cuerpo: unir([cil(0.09, 0.16, 9.2, 0), caja(2.2, 0.08, 0.08, 0, 9.1, 0), caja(1.7, 0.08, 0.08, 0, 8.4, 0), ...[-0.85, 0, 0.85].map(x => caja(0.5, 0.4, 0.2, x, 9.1, 0.14)), ...[-0.55, 0.55].map(x => caja(0.5, 0.4, 0.2, x, 8.4, 0.14))]),
    vidrio: unir([...[-0.85, 0, 0.85].map(x => caja(0.42, 0.32, 0.04, x, 9.1, 0.26)), ...[-0.55, 0.55].map(x => caja(0.42, 0.32, 0.04, x, 8.4, 0.26))]) }),
  // cubo bajo negro al borde del camino del Boarding
  cubo: () => ({ color: '#1A1B1C', alto: 0.16, halo: 0.7, charco: 1.7, cuerpo: caja(0.2, 0.05, 0.2, 0, 0.2, 0).toNonIndexed(), vidrio: caja(0.16, 0.17, 0.16, 0, 0.09, 0).toNonIndexed() }),
};

export function crearFaroles(lista, P) {
  const grupo = new THREE.Group(), suelo = new THREE.Group(); grupo.name = 'faroles'; let tri = 0;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), U = new THREE.Vector3(1, 1, 1);
  const vidrio = new THREE.MeshStandardMaterial({ color: '#F4EBD6', emissive: '#FFC878', emissiveIntensity: 0, roughness: 0.4, metalness: 0 });
  const luces = [], tamanos = [], cp = [], cu = [], ci = [];
  for (const t in TIPOS) {
    const L = lista.filter(f => f.t === t); if (!L.length) continue;
    const T = TIPOS[t](), cuerpo = new THREE.InstancedMesh(T.cuerpo, new THREE.MeshStandardMaterial({ color: T.color, roughness: 0.6, metalness: 0.3 }), L.length), vid = new THREE.InstancedMesh(T.vidrio, vidrio, L.length);
    L.forEach((f, i) => {
      const [x, z] = P(f.p), a = (f.g || 0) * Math.PI / 180; M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(Y, a), U);
      cuerpo.setMatrixAt(i, M); vid.setMatrixAt(i, M); luces.push(x, T.alto, z); tamanos.push(T.halo);
      const r = T.charco, cx = x + Math.sin(a) * (T.corre || 0), cz = z + Math.cos(a) * (T.corre || 0), o = cp.length / 3;
      cp.push(cx - r, 0.05, cz - r, cx + r, 0.05, cz - r, cx + r, 0.05, cz + r, cx - r, 0.05, cz + r); cu.push(0, 0, 1, 0, 1, 1, 0, 1); ci.push(o, o + 2, o + 1, o, o + 3, o + 2);
    });
    for (const m of [cuerpo, vid]) { m.frustumCulled = false; tri += m.geometry.attributes.position.count / 3 * L.length; grupo.add(m); }
    cuerpo.castShadow = true;
    if (T.dado) { const d = new THREE.InstancedMesh(T.dado, new THREE.MeshStandardMaterial({ color: '#8E5A47', roughness: 0.95 }), L.length); for (let i = 0; i < L.length; i++) { cuerpo.getMatrixAt(i, M); d.setMatrixAt(i, M); }
      d.frustumCulled = false; tri += 12 * L.length; grupo.add(d); }
  }
  // charco de luz en el piso
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.62)'); g.addColorStop(0.6, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); gc.setAttribute('uv', new THREE.Float32BufferAttribute(cu, 2)); gc.setIndex(ci);
  const mc = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: '#FFC070', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const charco = new THREE.Mesh(gc, mc); charco.renderOrder = -4; charco.frustumCulled = false; suelo.add(charco);
  // halo: un punto difuso por luz, de tamaño en metros (se calcula con la matriz del cuadro, sirve con la cámara del mapa)
  const gh = new THREE.BufferGeometry(); gh.setAttribute('position', new THREE.Float32BufferAttribute(luces, 3)); gh.setAttribute('tam', new THREE.Float32BufferAttribute(tamanos, 1));
  const uN = { value: 0 }, uAlto = { value: 800 };
  const halo = new THREE.Points(gh, new THREE.ShaderMaterial({ uniforms: { uN, uAlto }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float tam; uniform float uAlto; void main() { mat4 m = projectionMatrix * modelViewMatrix; gl_Position = m * vec4(position, 1.0);
      gl_PointSize = clamp(tam * length(vec3(m[0][1], m[1][1], m[2][1])) * uAlto / max(gl_Position.w, 1e-6) * 0.5, 3.0, 220.0); }`,
    fragmentShader: `uniform float uN; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.4); gl_FragColor = vec4(vec3(1.0, 0.76, 0.42) * a * uN * 0.85, a * uN * 0.5); }` }));
  halo.frustumCulled = false; halo.renderOrder = 5; grupo.add(halo);
  let n = 0;
  function noche(v) { n = v; vidrio.emissiveIntensity = 4 * v; mc.opacity = 0.42 * v; uN.value = v; halo.visible = v > 0.02; charco.visible = v > 0.02; }
  noche(0);
  return { grupo, suelo, noche, uAlto, cantidad: lista.length, triangulos: Math.round(tri) };
}
