// Nivel 3: edificios del "resto del campus" armados en automático con los datos del contorno de Vestigia
// (assets/campus.geojson): altura h, pisos nf, techo roof (hip, gable, shed, flat, auto) y su subida rh,
// color de pared c y de techo rc, tipo de ventana wk con su paso sp, colores de marco wf y vidrio wg, alero ov.
// No hay receta a mano: paredes con la textura de revoque teñida, ventanas por piso en cada fachada de más de
// 5,4 m, una puerta en la fachada más larga y el techo que diga el mapa. Si la huella es casi un rectángulo, el
// techo se arma sobre ese rectángulo; si no, va plano con un pretil.
import * as THREE from 'three';

// ventanas por tipo de fachada, como en el 3D de Vestigia: [marco ancho, marco alto, vidrio ancho, vidrio alto, desde el piso]
const WK = { sash: [1.3, 1.9, 0.9, 1.5, 0.8], grid: [1.7, 1.8, 1.4, 1.5, 0.8], wide: [2.0, 2.5, 1.7, 2.2, 0.7], narrow: [1.0, 3.6, 0.6, 3.2, 1.5], lancet: [1.0, 2.6, 0.7, 2.3, 1.0] };

// rectángulo de área mínima que contiene la huella (calibres rotantes sobre la envolvente convexa)
function rectMin(ring) {
  const pts = ring.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const p of pts) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const hull = lo.slice(0, -1).concat(hi.slice(0, -1));
  let best = null;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const p of hull) { const pu = p[0] * u[0] + p[1] * u[1], pv = p[0] * v[0] + p[1] * v[1]; u0 = Math.min(u0, pu); u1 = Math.max(u1, pu); v0 = Math.min(v0, pv); v1 = Math.max(v1, pv); }
    const A = (u1 - u0) * (v1 - v0);
    if (!best || A < best.A) best = { A, u, v, u0, u1, v0, v1 };
  }
  return best;
}
const area = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);

// geometría a mano: lista de triángulos en coordenadas del mundo (x, y, z)
function malla(tris, mat) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3));
  // uv planos (metros / 3) para que la textura de tejas o revoque tenga escala
  const p = g.attributes.position, uv = [];
  g.computeVertexNormals(); const n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), az = Math.abs(n.getZ(i));
    uv.push(ax > az ? p.getZ(i) / 3 : p.getX(i) / 3, (Math.abs(n.getY(i)) > 0.9 ? p.getZ(i) : p.getY(i)) / 3); }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}

export function crearGenerico(K, ring, pr) {
  const grupo = new THREE.Group();
  const A = area(ring), R = rectMin(ring), rect = R && A / R.A > 0.82;
  const h = pr.h || 4, nf = pr.nf || Math.max(1, Math.round(h / 3.3)), fh = pr.fh || h / nf;
  const pared = K.M.stucco.clone(); pared.color = new THREE.Color(pr.c || '#E6DFCF').lerp(new THREE.Color('#ffffff'), 0.15); pared.name = 'stucco';
  pared.userData = { ...K.M.stucco.userData, tinte: '#' + pared.color.getHexString() };
  let tipo = pr.roof || 'auto'; if (tipo === 'auto') tipo = rect && A < 500 && h <= 8 ? 'hip' : 'flat';
  if (!rect && tipo !== 'flat') tipo = 'flat';
  const teja = tipo === 'flat' ? K.M.flat.clone() : K.M.roof.clone();
  { const c = new THREE.Color(pr.rc || (tipo === 'flat' ? '#9CA0A6' : '#A8452D')), hsl = {}; c.getHSL(hsl);
    // techo plano: membrana gris; si el mapa trae un color de teja (rojizo) para un techo que acá queda plano, va gris igual
    if (tipo === 'flat' && hsl.s > 0.18) c.set('#9CA0A6');
    teja.color = c.lerp(new THREE.Color('#ffffff'), tipo === 'flat' ? 0.3 : 0.1); } teja.name = tipo === 'flat' ? 'flat' : 'roof';
  const marco = new THREE.MeshStandardMaterial({ color: pr.wf || '#F4F1EA', roughness: .6, name: 'frame' });
  const vidrio = K.M.glassOff;

  // paredes: la huella real extruida hasta la altura del alero
  const sh = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  const cuerpo = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }), pared);
  cuerpo.rotation.x = -Math.PI / 2; cuerpo.castShadow = cuerpo.receiveShadow = true; grupo.add(cuerpo);
  // zócalo apenas más oscuro
  { const z = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: new THREE.Color(pr.zc || pr.c || '#CFC6B4').multiplyScalar(0.82), roughness: .95, name: 'zocalo' }));
    z.rotation.x = -Math.PI / 2; z.scale.set(1.004, 1.004, 1); grupo.add(z); }

  // ventanas y una puerta: en cada lado de más de 5,4 m, por piso, con el paso sp
  const ccw = ring.reduce((s, p, i) => { const q = ring[(i + 1) % ring.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0;
  const angosto = R && Math.min(R.u1 - R.u0, R.v1 - R.v0) < 2.5;   // muros, cercos, tiras: sin ventanas
  const wk = angosto ? null : WK[pr.wk] || (h > 2.5 ? WK.sash : null);
  const ciego = pr.wk === 'ciego';   // galpón sin ventanas: solo la puerta
  let largo = null;
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!largo || L > largo.L) largo = { a, b, L }; });
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (!wk || L < 5.4) return;
    const u = [dx / L, dz / L], n = ccw ? [u[1], -u[0]] : [-u[1], u[0]];   // normal hacia afuera (x este, z sur)
    const sp = pr.sp || 3.4, usable = L - 3.2, cnt = Math.floor(usable / sp) + 1, paso = cnt > 1 ? usable / (cnt - 1) : 0;
    const giro = Math.atan2(n[0], n[1]);
    const esPuerta = largo && a === largo.a;
    for (let j = 0; j < cnt; j++) {
      const t = 1.6 + (cnt > 1 ? j * paso : usable / 2), x = a[0] + u[0] * t, z = a[1] + u[1] * t;
      for (let f = 0; f < nf; f++) {
        const y0 = f * fh, puerta = esPuerta && f === 0 && j === Math.floor(cnt / 2);
        const [mw, mh, gw, gh, sill] = puerta ? [1.5, 2.5, 1.2, 2.3, 0] : wk;
        if (ciego && !puerta) continue;
        if (y0 + sill + mh > h - 0.25) continue;
        const m = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 0.08), marco); m.position.set(x + n[0] * 0.03, y0 + sill + mh / 2, z + n[1] * 0.03); m.rotation.y = giro; grupo.add(m);
        const g = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, 0.06), puerta ? new THREE.MeshStandardMaterial({ color: '#4A3626', roughness: .6, name: 'wood' }) : (((Math.round(x * 7 + z * 13) + f * 5 + j) % 5) < 2 ? K.M.glass : vidrio));   // ~40% se prende de noche
        g.position.set(x + n[0] * 0.06, y0 + sill + (mh - gh) / 2 + gh / 2 + (puerta ? 0 : 0.0), z + n[1] * 0.06); g.rotation.y = giro; grupo.add(g);
      }
    }
  });

  // techo
  const ov = pr.ov ?? 0.45, rh = pr.rh || 2.5;
  if (tipo === 'flat') {
    const tapa = new THREE.Mesh(new THREE.ShapeGeometry(sh), teja); tapa.rotation.x = -Math.PI / 2; tapa.position.y = h + 0.02; tapa.receiveShadow = true; grupo.add(tapa);
    // pretil: el mismo contorno, apenas más alto, como borde
    const pts = ring.map(([x, z]) => new THREE.Vector3(x, h + 0.25, z)); pts.push(pts[0].clone());
    for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
      const p = new THREE.Mesh(new THREE.BoxGeometry(L, 0.35, 0.2), pared); p.position.set((a[0] + b[0]) / 2, h + 0.17, (a[1] + b[1]) / 2); p.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); grupo.add(p); }
  } else {
    // sobre el rectángulo mínimo: u a lo largo, v a lo ancho; la cumbrera va por el lado largo
    let { u, v, u0, u1, v0, v1 } = R;
    if (u1 - u0 < v1 - v0) { [u, v] = [v, [-u[0], -u[1]]]; [u0, u1, v0, v1] = [v0, v1, -u1, -u0]; }
    u0 -= ov; u1 += ov; v0 -= ov; v1 += ov;
    const W = (pu, pv, y) => [u[0] * pu + v[0] * pv, y, u[1] * pu + v[1] * pv];
    const vm = (v0 + v1) / 2, media = (v1 - v0) / 2, pend = rh / Math.max(1, media - ov), yb = h - ov * pend, yt = h + rh;   // pendiente desde la línea de la pared; el alero baja ov * pend
    const tris = [], q = (...P) => { tris.push(...P[0], ...P[1], ...P[2]); if (P[3]) tris.push(...P[0], ...P[2], ...P[3]); };
    if (tipo === 'shed') {
      q(W(u0, v0, yb + rh), W(u1, v0, yb + rh), W(u1, v1, yb), W(u0, v1, yb));
    } else if (tipo === 'gable') {
      q(W(u0, v0, yb), W(u1, v0, yb), W(u1, vm, yt), W(u0, vm, yt));
      q(W(u1, v1, yb), W(u0, v1, yb), W(u0, vm, yt), W(u1, vm, yt));
    } else {   // hip: la cumbrera se acorta media luz de cada lado
      const ua = u0 + media, ub = Math.max(ua, u1 - media);
      q(W(u0, v0, yb), W(u1, v0, yb), W(ub, vm, yt), W(ua, vm, yt));
      q(W(u1, v1, yb), W(u0, v1, yb), W(ua, vm, yt), W(ub, vm, yt));
      q(W(u0, v1, yb), W(u0, v0, yb), W(ua, vm, yt));
      q(W(u1, v0, yb), W(u1, v1, yb), W(ub, vm, yt));
    }
    const t = malla(tris, teja); t.material.side = THREE.DoubleSide; grupo.add(t);
    if (tipo === 'gable') {   // hastiales del color de la pared
      const hs = []; const hq = (P) => hs.push(...P[0], ...P[1], ...P[2]);
      const ui = u0 + ov, uo = u1 - ov, vi0 = v0 + ov, vi1 = v1 - ov, yh = h + rh;
      hq([W(ui, vi0, h), W(ui, vi1, h), W(ui, vm, yh)]); hq([W(uo, vi1, h), W(uo, vi0, h), W(uo, vm, yh)]);
      const g = malla(hs, pared); g.material.side = THREE.DoubleSide; grupo.add(g);
    }
  }
  grupo.userData.generico = true;
  return grupo;
}
