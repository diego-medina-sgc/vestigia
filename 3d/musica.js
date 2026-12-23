// Dos edificios chicos con medidas propias (sin parada en la ruta), en coordenadas del mundo (metros, x este, z sur):
//  - crearSalaMusica: el octógono "Music SUM", al sudeste de la Guest House. Contorno de la implantación general; aspecto de las
//    fotos del Drive "Music Building": revoque crema, zócalo de ladrillo, ventanas en dos filas, techo de chapa roja a ocho aguas y linterna.
//  - crearGalpon: el galpón largo de atrás (polígono de tiro de 1942, después aulas de música, hoy depósito). Plano "musica" de Matías:
//    una planta, 8,4 m de ancho, paredes largas ciegas, techos curvos de chapa que bajan hacia la punta sudoeste, y ahí un cuerpo
//    bajo de techo plano con un solo ventanal corrido y una garita. Los tramos de la punta noreste salen del satélite.
import * as THREE from 'three';

export const std = (name, color, o = {}) => new THREE.MeshStandardMaterial({ name, color, roughness: .85, side: THREE.DoubleSide, ...o });
export function tri(lista, mat) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lista.flat(2), 3)); g.computeVertexNormals();
  const n = g.attributes.normal, p = g.attributes.position, uv = [];
  for (let i = 0; i < p.count; i++) uv.push((Math.abs(n.getX(i)) > Math.abs(n.getZ(i)) ? p.getZ(i) : p.getX(i)) / 3, (Math.abs(n.getY(i)) > .9 ? p.getZ(i) : p.getY(i)) / 3);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
export const quad = (a, b, c, d) => [a, b, c, a, c, d];

export function crearSalaMusica(K) {
  const G = new THREE.Group(), cx = 97.07, cz = -194.2, H = 3.7;
  const oct = [[91.76, -197.65], [95.93, -200.34], [100.73, -199.31], [103.42, -195.14], [102.12, -190.75], [97.95, -188.06], [93.42, -188.68], [90.73, -192.85]];
  const crema = K.M.stucco.clone(); crema.color = new THREE.Color('#EBDDB2'); crema.name = 'stucco'; crema.userData = { ...K.M.stucco.userData, tinte: '#EBDDB2' };
  const lad = std('smLadrillo', '#A8654B'), chapa = std('smChapa', '#8F4038', { roughness: .6, metalness: .2 }), osc = std('smMarco', '#33261F', { roughness: .6 });
  const muro = (ring, h) => { const sh = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; };
  const pone = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; G.add(o); };
  const esc = (r, k) => { const c = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]); return r.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]); };
  pone(muro(oct, H), crema); pone(muro(esc(oct, 1.008), 0.85), lad);
  // cuerpo bajo de atrás, techo plano
  const cola = [[102.12, -190.75], [104.81, -186.58], [100.64, -183.89], [97.95, -188.06]];
  pone(muro(cola, 2.9), crema); pone(muro(esc(cola, 1.012), 0.6), lad); pone(muro(esc(cola, 1.04), 0.14).translate(0, 2.9, 0), std('smLosa', '#9C9A94'));
  // techo a ocho aguas hasta la linterna, con alero de 0,8 m
  const R = 5.95, al = oct.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz); return [cx + (x - cx) * (d + 0.8) / d, H - 0.33, cz + (z - cz) * (d + 0.8) / d]; });
  const an = oct.map(([x, z]) => [cx + (x - cx) * 0.25, H + 2.05, cz + (z - cz) * 0.25]);
  const t = [], ale = [], fr = [];
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, a = al[i], b = al[j];
    t.push(...quad(a, b, an[j], an[i])); fr.push(...quad([a[0], a[1] - .28, a[2]], [b[0], b[1] - .28, b[2]], b, a));
    ale.push(...quad([a[0], a[1] - .02, a[2]], [b[0], b[1] - .02, b[2]], [oct[j][0], H - .02, oct[j][1]], [oct[i][0], H - .02, oct[i][1]])); }
  G.add(tri(t, chapa), tri(fr, osc), tri(ale, std('smAlero', '#8A5A3A')));
  // linterna: vidrio corrido, parantes y techito
  const anillo8 = k => oct.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);
  pone(muro(anillo8(0.24), 0.95).translate(0, H + 1.95, 0), K.M.glassOff);
  for (const [x, z] of anillo8(0.245)) pone(new THREE.BoxGeometry(0.12, 1, 0.12).translate(x, H + 2.45, z), chapa);
  const th = anillo8(0.32), tl = []; for (let i = 0; i < 8; i++) { const a = th[i], b = th[(i + 1) % 8]; tl.push([a[0], H + 2.9, a[1]], [b[0], H + 2.9, b[1]], [cx, H + 3.45, cz]); } G.add(tri(tl, chapa));
  // vanos: [cara, corrimiento, ancho, alto, desde el piso, prendida de noche]. Cara 1 (al norte): puerta con ventana arriba; cara 0 (hacia la Guest House): dos columnas
  const vano = (i, du, w, h, y, luz) => { const a = oct[i], b = oct[(i + 1) % 8], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    let n = [-u[1], u[0]]; const m = [(a[0] + b[0]) / 2 + u[0] * du, (a[1] + b[1]) / 2 + u[1] * du]; if ((m[0] - cx) * n[0] + (m[1] - cz) * n[1] < 0) n = [-n[0], -n[1]];
    const g = Math.atan2(n[0], n[1]), caja = (W, HH, e, mat) => pone(new THREE.BoxGeometry(W, HH, 0.08).rotateY(g).translate(m[0] + n[0] * e, y + h / 2, m[1] + n[1] * e), mat);
    caja(w + 0.16, h + 0.16, 0.02, osc); caja(w, h, 0.05, luz ? K.M.glass : K.M.glassOff); caja(0.06, h, 0.07, osc); };
  vano(1, 0, 1.9, 2.1, 0.02, false); vano(1, 0, 1.9, 0.95, 2.5, true);
  for (const d of [-1.05, 1.05]) { vano(0, d, 1.3, 2.0, 0.05, false); vano(0, d, 1.3, 0.95, 2.4, d < 0); }
  for (const i of [2, 3, 6, 7]) vano(i, 0, 1.9, 1.1, 1.5, i === 2 || i === 7);
  return G;
}

export function crearGalpon(K) {
  const G = new THREE.Group();
  // ejes: s = a lo largo desde la punta sudoeste (la del ventanal), t = a lo ancho desde la pared que da a las canchas hacia la calle Guido
  const O = [96.1, -223.4], u = [0.823, -0.568], v = [-0.568, -0.823], A = 8.4, L = 47.6;
  const W = (s, y, t) => [O[0] + u[0] * s + v[0] * t, y, O[1] + u[1] * s + v[1] * t], g0 = Math.atan2(-u[1], u[0]);
  const pared = K.M.stucco.clone(); pared.color = new THREE.Color('#DDD8CB'); pared.name = 'stucco'; pared.userData = { ...K.M.stucco.userData, tinte: '#DDD8CB' };
  const zinc = std('gpZinc', '#D3D6D6', { roughness: .5, metalness: .25 }), osc = std('gpMarco', '#3A3F42'), asf = std('gpAsfalto', '#8B7A6E');
  const caja = (s0, s1, y0, y1, t0, t1, m) => { const c = W((s0 + s1) / 2, (y0 + y1) / 2, (t0 + t1) / 2), o = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, y1 - y0, t1 - t0).rotateY(g0).translate(...c), m); o.castShadow = o.receiveShadow = true; G.add(o); };
  // cuerpo de la punta: 5,6 m, techo plano con pretil; ventanal corrido de 5,2 m
  caja(0, 5.6, 0, 2.95, -0.12, A + 0.12, pared); caja(0.2, 5.4, 2.95, 3.0, 0.1, A - 0.1, asf);
  for (const [a, b, c, d] of [[0, 5.6, -0.12, 0.1], [0, 5.6, A - 0.1, A + 0.12], [0, 0.22, 0, A]]) caja(a, b, 2.95, 3.15, c, d, pared);
  caja(-0.04, 0.02, 0.8, 2.1, 1.55, 6.85, osc); caja(-0.07, 0.0, 0.88, 2.02, 1.63, 6.77, K.M.glassOff);
  // garita del lado de la calle
  caja(1.05, 2.65, 0, 2.35, A + 0.12, A + 1.6, pared); caja(0.95, 2.75, 2.35, 2.45, A + 0.05, A + 1.9, zinc); caja(1.0, 1.06, 0, 2.0, A + 0.45, A + 1.25, osc);
  // tramos con techo curvo: [desde, hasta]; cada uno arranca bajo hacia la punta y sube hasta su propio frente
  const alt = f => 3.35 + 1.25 * Math.sin(f * Math.PI / 2);
  for (const [a, b] of [[5.6, 10.0], [10.0, 19.3], [19.3, 31.0], [31.0, 37.5], [37.5, L]]) {
    const N = 8, te = [], la = []; const ov = 0.18;
    for (let i = 0; i < N; i++) { const f0 = i / N, f1 = (i + 1) / N, s0 = a + (b - a) * f0, s1 = a + (b - a) * f1, y0 = alt(f0), y1 = alt(f1);
      te.push(...quad(W(s0, y0 + .05, -ov), W(s1, y1 + .05, -ov), W(s1, y1 + .05, A + ov), W(s0, y0 + .05, A + ov)));
      for (const t of [0, A]) la.push(...quad(W(s0, 0, t), W(s1, 0, t), W(s1, y1, t), W(s0, y0, t))); }
    la.push(...quad(W(b, 0, 0), W(b, 0, A), W(b, alt(1), A), W(b, alt(1), 0)), ...quad(W(a, 0, 0), W(a, 0, A), W(a, alt(0), A), W(a, alt(0), 0)));
    G.add(tri(te, zinc), tri(la, pared)); caja(b - 0.05, b + 0.06, alt(1) - 0.12, alt(1) + 0.12, -ov, A + ov, zinc);
  }
  // puertas ciegas del lado de las canchas (las dos del plano, sin ventanas)
  for (const s of [6.6, 20.4]) caja(s - 0.5, s + 0.5, 0, 2.1, -0.06, 0.02, osc);
  return G;
}
