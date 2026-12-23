// Sede North: todo lo que el motor 3D (mapa3d.js) necesita saber de este campus. Quilmes: sede-quilmes.js.
// Recetas en 3d/edificios-north/, lugares en ubicaciones-north.json, entorno (galerías, muro, portones, arcos) en entorno-north.js.
import { crearGalerias, crearCerco, crearPortones, crearMuroBajo, crearDetalles } from './entorno-north.js?v=1';

export const SOL = [-34.497, -58.687];
export const carpeta = 'edificios-north', version = 1, ubicaciones = 'ubicaciones-north.json?v=1';
export const EDIFICIOS = [['ngeorgian', 'Georgian Hall'], ['nprep', 'Prep & Entrance Hall'], ['nkinder', 'Kinder'], ['nscience', 'Science'],
  ['ncollege', 'College'], ['nsports', 'Sports Hall'], ['nadmissions', 'Admissions']];
export const sinGenerico = ['ngeorgian', 'nprep', 'nkinder', 'nscience', 'ncollege', 'nsports', 'nadmissions'];
// edificios con detalle que NO son parada (no abren ficha)
export const SIN_PARADA = [];

export function sueltos(K, UBIC, { THREE, geo, P }) {
  const out = [], arma = (f, obra, id) => { try { f(); const g = K.armar(new THREE.Group()); g.userData.id = id || null; out.push({ g, obra, id }); } catch (e) { console.warn('3D north', obra, e); } };
  arma(() => crearGalerias(K, THREE), 'ncovered', 'ncovered');
  arma(() => crearCerco(K, THREE, geo.features.filter(f => f.properties.k === 'wall'), P), 'entrada');
  arma(() => crearMuroBajo(K), 'ngeorgian');
  return out;
}
export function entradas(K, THREE) { crearPortones(K, THREE); return [{ obra: 'entrada', g: K.armar(new THREE.Group()) }]; }
export function detalles({ K, THREE }) { crearDetalles(K, THREE); return [K.armar(new THREE.Group())]; }
// partes de un edificio que son otra parada: el ala sur del Georgian Hall, planta baja (Admin Offices & Shop, plano aprobado). Metros del mapa
export const TOQUES = [{ de: 'ngeorgian', id: 'nadmin', poly: [[-38.4, 143.2], [-2, 143.2], [-2, 154], [-38.4, 154]] }];
