/**
 * Enrutador por hash (#/ruta) — funciona en GitHub Pages sin configuración.
 * - Guardas de sesión y de rol.
 * - Transiciones suaves con View Transitions API (con respaldo sin ella).
 * - Gestión de foco y anuncio para lectores de pantalla.
 */
import { marca } from './marca.js';
import { state, setState } from './state.js';
import { buscarRuta } from './routes.js';
import { movimientoReducido, anunciar, h } from './utils.js';
import { CONFIG } from './config.js';
import { t } from '../i18n/index.js';

let vistaActual = null;   // módulo de la vista montada (para destroy())
let token = 0;            // evita condiciones de carrera entre navegaciones rápidas
let alMontar = () => {};  // callback (nav) cuando cambia la ruta

export function iniciarRouter({ onRuta }) {
  alMontar = onRuta || alMontar;
  window.addEventListener('hashchange', resolver);
  resolver();
}

/** Vuelve a pintar la vista actual (p. ej. al cambiar de idioma) sin recargar la página. */
export function refrescar() {
  // Las vistas con un ejercicio en curso (lección, práctica, juegos) no se reinician: se actualizan al navegar.
  if (vistaActual?.conservarAlCambiarIdioma) return;
  return resolver();
}

/** Navega a una ruta: navegar('/aprende') */
export function navegar(path, { reemplazar = false } = {}) {
  const destino = `#${path}`;
  if (reemplazar) location.replace(destino);
  else if (location.hash !== destino) location.hash = path;
  else resolver();
}

export function parsearHash() {
  const crudo = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = crudo.split('?');
  return { path: path.startsWith('/') ? path : `/${path}`, query: Object.fromEntries(new URLSearchParams(qs)) };
}

/** Aplica las guardas; devuelve la ruta final (puede ser una redirección). */
function aplicarGuardas(ruta, query) {
  const u = state.user;
  if (ruta.acceso !== 'publica' && !u) {
    return { redirigir: `/entrar?volver=${encodeURIComponent(location.hash.replace(/^#/, ''))}` };
  }
  if (Array.isArray(ruta.acceso) && !ruta.acceso.includes(u?.rol)) {
    return { redirigir: '/', aviso: t('router.soloStaff') };
  }
  // Docente que aún no fue aprobado (o fue rechazado): solo ve la pantalla de estado.
  if (u && (u.rol === 'pendiente' || u.rol === 'rechazado') && !['/pendiente', '/privacidad'].includes(ruta.path)) {
    return { redirigir: '/pendiente' };
  }
  // Estudiante sin grado → primero la bienvenida (si ya tiene clase; si no, antes pide el código de clase).
  if (u && u.rol === 'estudiante' && !u.grado && !['/bienvenida', '/unirse'].includes(ruta.path) && ruta.acceso === 'sesion') {
    return { redirigir: '/bienvenida' };
  }
  if (u && ruta.path === '/entrar') return { redirigir: query.volver || '/' };
  return null;
}

/**
 * Estudiante con cuenta de Google que aún no está en ninguna clase: debe escribir el código de su clase.
 * Si no se puede comprobar (sin red, error), no se bloquea.
 */
async function sinClase(ruta) {
  const u = state.user;
  if (!u || u.rol !== 'estudiante' || u.authTipo !== 'google' || state.modo !== 'firebase') return false;
  if (ruta.acceso !== 'sesion' || ['/unirse', '/privacidad'].includes(ruta.path)) return false;
  try { const { cargarInscripciones } = await import('../db/progreso.js'); return (await cargarInscripciones(u.uid)).length === 0; } catch { return false; }
}

async function resolver() {
  const miToken = ++token;
  const { path, query } = parsearHash();
  const ruta = buscarRuta(path);
  let guarda = aplicarGuardas(ruta, query);
  if (!guarda && await sinClase(ruta)) guarda = { redirigir: '/unirse' };
  if (miToken !== token) return;
  if (guarda) {
    if (guarda.aviso) import('../ui/overlay.js').then((m) => m.toast(guarda.aviso, { tipo: 'info' }));
    return navegar(guarda.redirigir, { reemplazar: true });
  }

  const contenedor = document.getElementById('view');
  const temporizador = setTimeout(() => contenedor.setAttribute('aria-busy', 'true'), 150);

  let mod, nodo;
  try {
    mod = await ruta.load();
    nodo = await mod.render({ path, query, ruta });
  } catch (e) {
    console.error('[router] error cargando vista', e);
    // Si Firestore se quedó sin cuota del día, se dice (antes siempre decía "revisa tu conexión" y nadie sabía la causa)
    const saturado = e?.code === 'resource-exhausted' || /quota|resource-exhausted/i.test(String(e?.message || ''));
    nodo = h('section', { class: 'estado-error card' },
      h('h1', {}, t('router.error.titulo')),
      h('p', {}, t(saturado ? 'router.error.cuota' : 'router.error.texto')),
      // detalle técnico pequeño: permite saber la causa real desde una captura de pantalla
      h('small', { class: 'suave', style: { display: 'block', marginBottom: '.75rem', wordBreak: 'break-word', opacity: .7 } }, `${ruta.path} · ${String(e?.code || e?.message || e).slice(0, 90)}`),
      h('button', { class: 'btn btn--primary', onclick: async () => { try { (await import('./version.js')).forzarActualizacion(); } catch { location.reload(); } } }, t('router.error.reintentar')));
    mod = null;
  }
  clearTimeout(temporizador);
  if (miToken !== token) return; // llegó una navegación más nueva

  const montar = () => {
    vistaActual?.destroy?.();
    vistaActual = mod;
    contenedor.replaceChildren(nodo);
    contenedor.removeAttribute('aria-busy');
    setState({ ruta: path });
    document.title = `${ruta.titulo} · ${marca.nombre}`;
    window.scrollTo({ top: 0 });
    alMontar(ruta);
    mod?.despues?.(nodo);
    const foco = contenedor.querySelector('h1') || contenedor;
    foco.setAttribute('tabindex', '-1');
    foco.focus({ preventScroll: true });
    anunciar(`${ruta.titulo}`);
  };

  if (document.startViewTransition && !movimientoReducido()) {
    document.startViewTransition(montar);
  } else {
    montar();
  }
}
