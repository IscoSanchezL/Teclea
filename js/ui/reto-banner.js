/** Aviso del Inicio del estudiante: aparece solo cuando su docente activa un reto en vivo. */
import { h } from '../core/utils.js';
import { state } from '../core/state.js';
import { escucharRetosActivos, masReciente } from '../db/reto-clase.js';
import { cargarInscripciones } from '../db/progreso.js';
import { icono } from './icons.js';
import { t } from '../i18n/index.js';

/**
 * Una escucha por clase (antes: una consulta cada 5 s por clase, ≈ 700 lecturas/hora por alumno con el Inicio abierto).
 * Con onSnapshot solo se cobra al abrir y cuando el docente crea, inicia o cierra un reto.
 */
export function bannerReto() {
  const el = h('div', { class: 'rv-banner-slot', 'aria-live': 'polite' });
  let vivo = true, firma = '';
  const porClase = {}, bajas = [];
  const pintar = () => {
    if (!vivo) return;
    const r = masReciente(Object.values(porClase).flat());
    const f = r ? `${r.id}|${r.estado}` : '';
    if (f === firma) return;
    firma = f;
    el.replaceChildren(...(r ? [h('a', { class: 'rv-banner', href: `#/reto?id=${r.id}` },
      h('span', { class: 'rv-banner__ic', 'aria-hidden': 'true' }, icono(r.tipo === 'final' ? 'trophy' : 'users', { tam: 26 })),
      h('span', { class: 'rv-banner__txt' }, h('strong', {}, t('rv.e.banner', { clase: r.claseNombre || '' })), h('small', {}, t(`rv.${r.tipo}.nombre`))),
      h('span', { class: 'btn btn--sun btn--sm' }, t('rv.e.participar'), icono('arrow', { tam: 16 })))] : []));
  };
  (async () => {
    const insc = await cargarInscripciones(state.user.uid).catch(() => []);
    if (!vivo) return;
    for (const i of insc) bajas.push(escucharRetosActivos(i.classId, (lista) => { porClase[i.classId] = lista; pintar(); }, (e) => console.warn('[reto] aviso', e?.code || e)));
  })();
  return { el, destruir: () => { vivo = false; bajas.forEach((b) => b()); } };
}
