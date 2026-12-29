// Sede North: todo lo que el motor 3D (mapa3d.js) necesita saber de este campus. Quilmes: sede-quilmes.js.
// Recetas en 3d/edificios-north/, lugares en ubicaciones-north.json, entorno (galerías, muro, portones, arcos) en entorno-north.js.
import { crearGalerias, crearCerco, crearPortones, crearMuroBajo, crearDetalles, crearPergolas, crearButterfly, crearNets, crearProyecto, crearTent } from './entorno-north.js?v=5';

export const SOL = [-34.497, -58.687];
export const carpeta = 'edificios-north', version = 5, ubicaciones = 'ubicaciones-north.json?v=3';
export const EDIFICIOS = [['ngeorgian', 'Georgian Hall'], ['nprep', 'Prep & Entrance Hall'], ['nkinder', 'Kinder'], ['nscience', 'Science'],
  ['ncollege', 'College'], ['nsports', 'Sports Hall'], ['nadmissions', 'Admissions'], ['npavilion', 'OG Pavilion']];
export const sinGenerico = ['ngeorgian', 'nprep', 'nkinder', 'nscience', 'ncollege', 'nsports', 'nadmissions', 'npavilion'];
// edificios con detalle que NO son parada (no abren ficha)
export const SIN_PARADA = [['collegeoffices', 'College Offices'], ['mantenimiento', 'Mantenimiento'], ['casita', 'Casita del fondo'], ['vivienda', 'Vivienda'], ['deposito', 'Depósito']];
// contorno del plano sin receta propia que sí existe: la casilla de guardia del fondo
export const CONFIRMADOS = [[-118, 282]];
// partes con año propio (metros de la receta): el Dome (1995) y la sala de 2 años (2010) del Kinder
export const ZONAS_RECETA = { nkinder: [[[-6.6, -6.6], [6.6, 6.6], '@1995'], [[-23, -38], [-12.4, -27.2], '@2010']] };
export const alUbicar = (id, g, obraDe) => { if (id === 'collegeoffices') g.userData.obra = obraDe('@2025'); };

export function sueltos(K, UBIC, { THREE, geo, P }) {
  const out = [], arma = (f, obra, id) => { try { f(); const g = K.armar(new THREE.Group()); g.userData.id = id || null; out.push({ g, obra, id }); } catch (e) { console.warn('3D north', obra, e); } };
  arma(() => crearGalerias(K, THREE), 'ncovered', 'ncovered');
  arma(() => crearCerco(K, THREE, geo.features.filter(f => f.properties.k === 'wall'), P), 'entrada');
  arma(() => crearMuroBajo(K), 'ngeorgian');
  arma(() => crearTent(K, THREE, P), '#tent');   // The Tent (1992-1995): solo en el viaje en el tiempo (ETAPAS en north.js)
  return out;
}
export function entradas(K, THREE) { crearPortones(K, THREE); return [{ obra: 'entrada', g: K.armar(new THREE.Group()) }]; }
export function detalles({ K, THREE }) { crearDetalles(K, THREE); crearPergolas(K, THREE); crearButterfly(K, THREE); crearNets(K, THREE);
  const hoy = K.armar(new THREE.Group()); crearProyecto(K, THREE); const proy = K.armar(new THREE.Group()); proy.userData.proyecto = true; return [hoy, proy]; }
// partes de un edificio que son otra parada: el ala sur del Georgian Hall, planta baja (Admin Offices & Shop, plano aprobado). Metros del mapa
export const TOQUES = [{ de: 'ngeorgian', id: 'nadmin', poly: [[-38.4, 143.2], [-2, 143.2], [-2, 154], [-38.4, 154]] }];
// se camina por debajo (galerías): no cuentan como edificio en el camino ni tapan los pines
export const SIN_TAPAR = ['ncovered', '#tent'];   // la carpa de los 90 tampoco: hoy no está
