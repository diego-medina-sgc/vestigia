// Exporta la escena de ver.html a .glb para el render de Blender (render.py).
// Uso (en la consola de ver.html?e=<id>, con receptor.py escuchando en 127.0.0.1:8796):
//   const { exportar } = await import('./exportar.js'); await exportar();
// Junta las mallas por material, deja afuera el pasto (Blender pone el suyo) y copia userData,
// que llega a Blender como propiedades del material (colores propios de cada edificio, árboles en flor).
export async function exportar(url = 'http://127.0.0.1:8796/') {
  for (let i = 0; i < 40 && !window.__listo; i++) await new Promise(r => setTimeout(r, 250));
  const THREE = await import('three');
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
  const out = new THREE.Scene(), mats = {};
  window.__scene.traverse(o => {
    if (!o.isMesh) return;
    for (let q = o; q; q = q.parent) if (q.userData.sinRender) return;   // contexto que no va al render (ej. el teatro al lado de Humanities)
    const n = o.material.name || 'otro';
    if (n === 'pasto' || o.material.type !== 'MeshStandardMaterial') return;
    const key = n + (o.material.userData.flor ? '_f' : '');
    const m = mats[key] || (mats[key] = new THREE.MeshStandardMaterial({ name: n, color: o.material.color.clone() }));
    m.userData = { ...o.material.userData };
    const c = new THREE.Mesh(o.geometry, m); o.updateWorldMatrix(true, false); c.applyMatrix4(o.matrixWorld); c.name = n; out.add(c);
  });
  const glb = await new GLTFExporter().parseAsync(out, { binary: true });
  const r = await fetch(url, { method: 'POST', body: glb });
  return { mallas: out.children.length, materiales: Object.keys(mats), bytes: await r.text() };
}
