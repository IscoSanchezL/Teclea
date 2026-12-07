/**
 * "Mi cuarto": la mascota del estudiante con los accesorios que compró y la decoración del cuarto.
 * Las mascotas y las prendas están dibujadas juntas (js/ui/personaje.js), así que encajan siempre.
 * cuarto(usuario, catalogo, { probando }) → <div class="cuarto">. `probando` muestra un artículo sin comprarlo.
 */
import { h } from '../core/utils.js';
import { personajeSVG, especieDe, zonaDeAccesorio } from './personaje.js';
import { decoSVG } from './decoracion.js';
import { t } from '../i18n/index.js';

export const ZONAS = { get cabeza() { return t('zona.cabeza'); }, get cara() { return t('zona.cara'); }, get cuello() { return t('zona.cuello'); }, get boca() { return t('zona.boca'); }, get espalda() { return t('zona.espalda'); }, get izquierda() { return t('zona.izquierda'); }, get derecha() { return t('zona.derecha'); }, get pared() { return t('zona.pared'); }, get techo() { return t('zona.techo'); }, get estante() { return t('zona.estante'); } };

/** Devuelve el avatar con el artículo de prueba puesto (sin guardar nada). */
export function conPrueba(av = {}, it) {
  if (!it) return av;
  const a = { ...av, cuarto: { ...(av.cuarto || {}), deco: { ...(av.cuarto?.deco || {}) } } };
  if (it.categoria === 'fondo') a.fondo = it.fondo;
  if (it.categoria === 'marco') a.marco = it.marco;
  if (it.categoria === 'escena') a.cuarto.escena = it.escena;
  if (it.categoria === 'mascota') a.mascota = it.especie;
  if (it.categoria === 'deco') a.cuarto.deco[it.slot] = [...new Set([].concat(a.cuarto.deco[it.slot] || []).concat(it.emoji))];
  if (it.categoria === 'accesorio') a.accesorios = [...(a.accesorios || []).filter((e) => zonaDeAccesorio(e) !== it.slot), it.emoji];
  return a;
}

export function cuarto(u, catalogo = [], { probando = null, clase = '' } = {}) {
  const a = conPrueba(u?.avatar || {}, probando);
  const c = a.cuarto || {};
  // Cada zona (izquierda, derecha, pared, techo, estante) es una fila que reparte el sitio entre las piezas que haya
  const piezas = Object.entries(c.deco || {}).map(([zona, v]) => [zona, [].concat(v || [])]).filter(([, l]) => l.length)
    .map(([zona, l]) => h('span', { class: `cuarto__zona cuarto__zona--${zona}`, dataset: { n: String(Math.min(l.length, 4)) }, 'aria-hidden': 'true' },
      ...l.map((emoji) => h('span', { class: 'cuarto__deco' }, decoSVG(emoji)))));
  return h('div', { class: `cuarto ${clase}`, dataset: { escena: c.escena || '', fondo: a.fondo || 'violeta', marco: a.marco || '' }, role: 'img', 'aria-label': t('cuarto.aria') },
    h('span', { class: 'cuarto__ventana', 'aria-hidden': 'true' }),
    h('span', { class: 'cuarto__piso', 'aria-hidden': 'true' }),
    ...piezas,
    h('div', { class: 'pj', 'aria-hidden': 'true' }, personajeSVG(especieDe(a), { acc: a.accesorios || [], tam: 200 })));
}
