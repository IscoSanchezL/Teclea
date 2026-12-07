/**
 * Tema, accesibilidad y estilo por grado.
 * Todo se aplica con atributos data-* en <html>; el CSS reacciona a ellos.
 *
 *  data-theme    light | dark          (auto se resuelve con prefers-color-scheme)
 *  data-textsize normal | grande | enorme
 *  data-font     normal | dislexia
 *  data-colorblind  on | off
 *  data-motion   completo | reducido   (auto se resuelve con prefers-reduced-motion)
 *  data-estilo   ludico | medio | pro  (según el grado: 2°–3° / 4°–5° / 6°)
 */
import { state, setState, PREFS_POR_DEFECTO } from '../core/state.js';
import { almacen, movimientoReducido } from '../core/utils.js';

const CLAVE = 'teclea:prefs';
const mqOscuro = window.matchMedia('(prefers-color-scheme: dark)');
const mqMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Estilo visual recomendado por grado. */
export function estiloPorGrado(grado) {
  if (grado <= 3) return 'ludico';
  if (grado <= 5) return 'medio';
  return 'pro';
}

export function aplicarPrefs(prefs = state.prefs) {
  const r = document.documentElement;
  // En 5.º–6.º ("pro") el modo automático arranca oscuro; el estudiante puede elegir claro en Ajustes.
  const pro = r.dataset.estilo === 'pro';
  const oscuro = prefs.tema === 'oscuro' || (prefs.tema === 'auto' && (pro || mqOscuro.matches));
  r.dataset.theme = oscuro ? 'dark' : 'light';
  r.dataset.textsize = prefs.texto;
  r.dataset.font = prefs.fuente;
  const tc = state.user?.rol === 'estudiante' ? state.user.prefs?.temaColor : null;
  if (tc) r.dataset.temaColor = tc; else delete r.dataset.temaColor;
  r.dataset.colorblind = prefs.daltonico ? 'on' : 'off';
  r.dataset.motion = prefs.movimiento === 'reducido' || mqMovimiento.matches ? 'reducido' : 'completo';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? '#13112A' : '#6C4CF5');
}

/** Estilo según quién entra: personal docente/administrativo → "staff" (sobrio); estudiantes → por grado. */
export function aplicarEstiloUsuario(u) {
  const staff = u && (u.rol === 'docente' || u.rol === 'admin');
  document.documentElement.dataset.estilo = staff ? 'staff' : u?.grado ? estiloPorGrado(u.grado) : 'medio';
  document.documentElement.dataset.grado = !staff && u?.grado ? String(u.grado) : '';
  aplicarPrefs();
}

/** Vista previa del estilo de un grado (pantalla de bienvenida). */
export function aplicarEstiloGrado(grado) {
  document.documentElement.dataset.estilo = grado ? estiloPorGrado(grado) : 'medio';
  document.documentElement.dataset.grado = grado ? String(grado) : '';
  aplicarPrefs(); // el tema "automático" depende del estilo
}

/** Carga preferencias guardadas en este dispositivo. */
export function iniciarTema() {
  const guardadas = almacen.leer(CLAVE, {});
  setState({ prefs: { ...PREFS_POR_DEFECTO, ...guardadas } });
  aplicarPrefs();
  mqOscuro.addEventListener('change', () => aplicarPrefs());
  mqMovimiento.addEventListener('change', () => aplicarPrefs());
}

/** Cambia una o varias preferencias, las aplica y las guarda (local; la nube la sincroniza db/users.js). */
export function cambiarPrefs(parche, { alGuardar } = {}) {
  const prefs = { ...state.prefs, ...parche };
  setState({ prefs });
  aplicarPrefs(prefs);
  almacen.guardar(CLAVE, prefs);
  alGuardar?.(prefs);
}

/**
 * Alterna claro/oscuro rápido (botón de la barra superior o paleta de comandos).
 * Mejora progresiva: con View Transitions el tema nuevo aparece dentro de un círculo que crece desde
 * el punto del clic hasta cubrir la pantalla; sin soporte o con «reducir movimiento», cambia al instante.
 */
export function alternarTema(alGuardar, ev) {
  const oscuroAhora = document.documentElement.dataset.theme === 'dark';
  const aplicar = () => cambiarPrefs({ tema: oscuroAhora ? 'claro' : 'oscuro' }, { alGuardar });
  if (!document.startViewTransition || movimientoReducido() || mqMovimiento.matches) { aplicar(); return; }
  const r = document.documentElement;
  // Origen del círculo: el clic; si viene del teclado o de la paleta, el centro del botón de tema (o de la pantalla)
  const btn = document.querySelector('[data-boton-tema]');
  const c = btn?.getBoundingClientRect();
  const x = ev?.clientX || (c ? c.left + c.width / 2 : innerWidth / 2);
  const y = ev?.clientY || (c ? c.top + c.height / 2 : innerHeight / 2);
  // Radio hasta la esquina más lejana: el círculo siempre cubre toda la pantalla
  const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  r.classList.add('tema-vt');
  const vt = document.startViewTransition(aplicar);
  const quitar = () => r.classList.remove('tema-vt');
  vt.updateCallbackDone?.catch(() => {});
  vt.ready.then(() => {
    r.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
  }).catch(() => {});
  vt.finished.then(quitar, quitar);
}
