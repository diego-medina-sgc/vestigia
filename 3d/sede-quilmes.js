// Sede Quilmes: todo lo que el motor 3D (mapa3d.js) necesita saber de este campus. North: sede-north.js.
import { crearEntradas } from './entradas.js?v=1';
import { crearSalaMusica, crearGalpon } from './musica.js?v=2';
import { crearOficinas, crearVestuario } from './anexos.js?v=1';
import { crearJardin } from './jardin.js?v=1';
import { crearCanchitas } from './canchitas.js?v=2';

export const SOL = [-34.72, -58.27];   // latitud y longitud, para el sol real
export const carpeta = 'edificios', version = 15, ubicaciones = 'ubicaciones.json?v=3';
export const sinGenerico = ['maths-college'];
export const CONTORNO = { staffsan: 14, headhouse: 15 };   // contornos sin sid de las casas sin parada (como en la prueba)

/* ---------- listas de la prueba (campus.html), sin cambios ---------- */
const NIVEL1 = [['capilla', 'La Capilla'], ['college', 'College'], ['prep', 'Prep School'], ['biblioteca', 'Library'], ['comedor', 'Dining Room'],
  ['sanatorio', 'Sanatorium'], ['teatro', 'Centenary Theatre'], ['admisiones', 'Jackson House'], ['pavilion', 'Pavilion'],
  ['hmhouse', 'Headmaster’s House'], ['houses', 'Las Houses'], ['guesthouse', 'Guest House']];
const NIVEL2 = [['kinder', 'Kinder'], ['labs', 'Labs'], ['maths', 'Maths Block'], ['sixth', 'Sixth Form'], ['humanities', 'Humanities'],
  ['sanford', 'Sanford'], ['sanjose', 'San José'], ['hockeypav', 'Hockey Pavilion'], ['reddragon', 'Red Dragon'], ['pileta', 'La pileta']];
const NIVEL3 = [['boarding', 'Boarding House'], ['cricket', 'Cricket Pavilion'], ['admin', 'Administración']];
export const EDIFICIOS = NIVEL1.concat(NIVEL2, NIVEL3);
// casas con detalle que NO son parada (no abren ficha)
export const SIN_PARADA = [['staffsan', 'Staff Accom. (Sanatorio)'], ['headhouse', 'Head’s House (Boarding)']];
// contornos sin nombre que son casi seguro techo real (revisión contra el satélite del 22/12); el resto de los sin nombre no va
export const CONFIRMADOS = [[216, -106], [247, -76], [255, -32], [259, -50], [-259, 19], [-108, 188], [212, -2], [-226, 32], [-264, 19], [-124, 189],
  [59, -72, 11], [289, -125]];
// edificios de la implantación general sin contorno propio en el mapa
export const EXTRA = [
  { n: 'Computation Room', ring: [[35.25, -126.89], [37.78, -140.3], [36.12, -141.2], [33.91, -139.71], [32.15, -141.93], [29.77, -128.07]],
    pr: { nf: 2, roof: 'auto', rc: '#8E4A38', rh: 2.2, wk: 'sash', sp: 3.6, wf: '#F4F1EA', wg: '#3E5068', h: 6.6, c: '#E6DFCF', fh: 3.3 } }];

// entradas que la receta no arma con puerta() (coordenadas locales de la receta: afuera x, z y el punto en la pared x, z)
export const ESPECIALES = {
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

export const alUbicar = (id, g, obraDe) => { if (id === 'pileta') piletaPorAnio(g, obraDe); };

/* ---------- viaje en el tiempo: lo que ya no está y las alas con año propio ----------
   Fuente: Pringle (2023), cap. 13, y Diego. Las claves "#..." no son paradas: la app decide su altura por año (OBRA_Y) y hoy no
   se ven, salvo las que siguen en pie. Las "@año" aparecen en ese año. */
// alas dentro de una receta (cajas en metros de la receta: [x0, z0], [x1, z1]) -> clave
export const ZONAS_RECETA = {
  prep: [[[58.6, -15.6], [72.4, 8.1], '@2012']],          // bloque este renovado (prep-1): la extensión Peggy Robertson (probable)
  admisiones: [[[-11.2, -4.7], [-4.4, 0.3], '@1989']],    // anexo de 4,55 × 4,52 m y su pasillo (ampliación de 1989)
  // la sala de K4S (punta noroeste del ala girada, la vieja sala de música) que en 2027 pasa a ser la Sala de 2 años
  // (plano de Matías "Adecuación Sala de 2 años 2026-27"; acá solo el contorno aproximado del sector)
  kinder: [[[[33.54, 10.86], [43.32, 0.57], [47.82, 4.84], [38.04, 15.13]], 'sala2']],
};
// contornos del plano (por su centro [lon, lat]) que caen adentro de una receta y tienen otro año
export const ZONAS_PLANO = [['sanatorio', [-58.2414907, -34.7237686], 'y1920']];   // las dos salas nuevas del San (1920)
// genéricos del plano con clave propia (por su centro [lon, lat])
export const CLAVES_GEN = [[[-58.2401672, -34.7228472], '#tiro']];   // el edificio alargado detrás de la Guest House: polígono de tiro (1942), hoy depósito
// edificios que ya no existen, armados con el generador sobre el contorno de lo que hay hoy en su lugar.
// parte: [t0, t1, s0, s1] = fracción del largo y del ancho del contorno (rectángulo orientado por su lado más largo)
export const VIEJOS = [
  { k: '#rooke', sid: 'houses', id: 'houses', parte: [0.04, 0.96, 0.02, 0.98],   // casa de la Quinta Rooke: 1 planta (1900), primer piso (1908), se quema en 1959
    pr: { nf: 2, roof: 'hip', rh: 2.6, rc: '#9A4632', h: 7.0, fh: 3.5, c: '#EDE3CC', wk: 'sash', sp: 3.2, wf: '#F4F1EA', wg: '#3E5068' } },
  { k: '#temporal', sid: 'houses', id: 'houses', parte: [0.1, 0.9, 0.12, 0.88],   // construcción temporaria después del incendio (1960-2000)
    pr: { nf: 1, roof: 'flat', h: 3.2, fh: 3.2, c: '#D8D1C0', rc: '#8A8D93', wk: 'sash', sp: 3.4, wf: '#F2F2EE', wg: '#587089' } },
  { k: '#caballerizas', sid: 'teatro', id: 'teatro', parte: [0.05, 0.5, 0.2, 0.62],   // caballerizas; desde 1916, sala de prefectos (demolidas en 1995)
    pr: { nf: 1, roof: 'gable', rh: 2.2, rc: '#7B5A44', h: 4.2, fh: 4.2, c: '#B8664A', wk: 'sash', sp: 3.6, wf: '#F4F1EA', wg: '#3E5068' } },
  { k: '#antartida', sid: 'teatro', id: 'teatro', parte: [0.58, 0.95, 0.3, 0.62],   // la "Antarctic hut" (1938-1995)
    pr: { nf: 1, roof: 'gable', rh: 1.1, rc: '#6E7680', h: 3.0, fh: 3.0, c: '#C9C5B8', wk: 'sash', sp: 3.0, wf: '#E8E8E2', wg: '#4A5A6A' } },
];

// octógono de Música y galpón del polígono de tiro, con sus medidas; Flagpole Cottage + Senior Management (parada College) y el
// vestuario entre la Library y la pileta (edificios pegados a otros: estos traen su propio id)
export function sueltos(K, UBIC) {
  const out = [];
  for (const f of [crearOficinas, crearVestuario]) try { for (const { g, obra } of f(K, UBIC)) out.push({ g, obra }); } catch (e) { console.warn('anexos', e); }
  for (const [f, k] of [[crearSalaMusica, '@2012'], [crearGalpon, '#tiro']]) try { const g = f(K); g.userData.id = null; out.push({ g, obra: k }); } catch (e) { console.warn('musica', k, e); }
  return out;
}
export const entradas = (K, THREE) => crearEntradas(K, THREE);
// jardín de Jackson, arcos y red de las canchitas de Prep: solo en el campus de hoy
export function detalles({ UBIC }) {
  const out = [];
  try { if (UBIC.admisiones) out.push(crearJardin(UBIC.admisiones).grupo); } catch (e) { console.warn('3D: jardin', e); }
  try { out.push(crearCanchitas().grupo); } catch (e) { console.warn('3D: canchitas', e); }
  return out;
}
