/**
 * Mascotas 3D (imágenes con fondo transparente) y accesorios que se colocan "a la medida" de cada animal.
 * Cada animal trae sus puntos de anclaje (ojos, tope de la cabeza, cuello, ancho de cabeza) en mascotas-datos.js;
 * cada accesorio se coloca con esos puntos, así calza igual en los 20 animales.
 * Todas las medidas se expresan en "anchos de imagen" y se pintan con cqw (unidades del contenedor): escala solo.
 */
import { h } from '../core/utils.js';
import { ANCLAS, PROP_ACC } from './mascotas-datos.js';

/* k = archivo en assets/accesorios · zona = una pieza por zona · tipo = cómo se ancla · w = ancho (en anchos de cabeza o de ojos)
   db = cuánto baja el borde inferior hacia los ojos (0 = sobre la cabeza, 1 = a la altura de los ojos) */
export const ACC3D = {
  '🎩': { k: 'sombrero', zona: 'cabeza', t: 'sombrero', w: 1.0, db: 0.32 },
  '👑': { k: 'corona', zona: 'cabeza', t: 'sombrero', w: 0.78, db: 0.38 },
  '🎓': { k: 'birrete', zona: 'cabeza', t: 'sombrero', w: 1.22, db: 0.45 },
  '🧢': { k: 'gorra', zona: 'cabeza', t: 'sombrero', w: 1.08, db: 0.62 },
  '🧙': { k: 'mago', zona: 'cabeza', t: 'sombrero', w: 1.12, db: 0.5 },
  '🤠': { k: 'vaquero', zona: 'cabeza', t: 'sombrero', w: 1.3, db: 0.4 },
  '👨‍🍳': { k: 'chef', zona: 'cabeza', t: 'sombrero', w: 0.95, db: 0.3 },
  '🧶': { k: 'gorroLana', zona: 'cabeza', t: 'sombrero', w: 1.06, db: 0.5 },
  '🥳': { k: 'fiesta', zona: 'cabeza', t: 'sombrero', w: 0.6, db: 0.3 },
  '🌸': { k: 'flores', zona: 'cabeza', t: 'sombrero', w: 1.0, db: 0.55 },
  '⚔️': { k: 'vikingo', zona: 'cabeza', t: 'sombrero', w: 1.2, db: 0.5 },
  '☠️': { k: 'pirata', zona: 'cabeza', t: 'sombrero', w: 1.2, db: 0.5 },
  '🌾': { k: 'paja', zona: 'cabeza', t: 'sombrero', w: 1.35, db: 0.42 },
  '⭐': { k: 'diadema', zona: 'cabeza', t: 'sombrero', w: 1.0, db: 0.45 },
  '🎧': { k: 'audifonos', zona: 'cabeza', t: 'audifonos', w: 1.9 },
  '🎀': { k: 'lazo', zona: 'cabeza', t: 'lazo', w: 0.46 },
  '🕶️': { k: 'gafasSol', zona: 'cara', t: 'ojos', w: 1.82 },
  '👓': { k: 'gafas', zona: 'cara', t: 'ojos', w: 1.8 },
  '😍': { k: 'gafasCorazon', zona: 'cara', t: 'ojos', w: 1.85 },
  '🤩': { k: 'gafasEstrella', zona: 'cara', t: 'ojos', w: 1.9 },
  '🏴‍☠️': { k: 'parche', zona: 'cara', t: 'ojos', w: 3.75, dxe: -0.5 },
  '🥸': { k: 'antifaz', zona: 'cara', t: 'ojos', w: 1.95 },
  '🧔': { k: 'bigote', zona: 'boca', t: 'bigote', w: 0.95 },
  '🧣': { k: 'bufanda', zona: 'cuello', t: 'cuello', w: 1.1, dy: 0.18 },
  '👔': { k: 'corbatin', zona: 'cuello', t: 'cuello', w: 0.5, dy: 0.1 },
  '🥇': { k: 'medalla', zona: 'cuello', t: 'cuello', w: 0.55, dy: 0.1 },
  '🌺': { k: 'collarFlores', zona: 'cuello', t: 'cuello', w: 0.85, dy: -0.02 },
  '🏝️': { k: 'panuelo', zona: 'cuello', t: 'cuello', w: 0.92, dy: 0.2 },
  '🦸': { k: 'capa', zona: 'espalda', t: 'espalda', w: 2.05, dy: 0.1, atras: true },
  '🪽': { k: 'alas', zona: 'espalda', t: 'alas', w: 2.7, atras: true },
  '🌈': { k: 'arcoiris', zona: 'espalda', t: 'arco', w: 2.7, atras: true },
};

export const zonaDeAccesorio3D = (emoji) => ACC3D[emoji]?.zona || null;
export const hayMascota3D = (especie) => !!ANCLAS[especie];

/** Calcula {x, y, w} (esquina superior izquierda y ancho, en anchos de imagen) de un accesorio sobre un animal. */
function lugar(a, A, spec) {
  const r = A.r, ex = A.ex, ey = A.ey * r, top = A.top * r, neck = A.neck * r, ed = A.ed, hw = A.hw;
  const p = PROP_ACC[spec.k] || 1;
  const aj = (A.aj && A.aj[spec.k]) || {};            // ajustes finos por animal: {w, dx, dy}
  const mw = aj.w || 1, dx = aj.dx || 0, dy = aj.dy || 0;
  let w, cx = ex + dx, y;
  switch (spec.t) {
    case 'sombrero': w = spec.w * hw * mw; y = top + spec.db * (ey - top) - p * w; break;
    case 'audifonos': w = spec.w * hw * mw; y = ey - 0.7 * p * w; break;
    case 'lazo': w = spec.w * hw * mw; cx = ex + 0.36 * hw + dx; y = top + 0.12 * (ey - top) - p * w * 0.5; break;
    case 'ojos': w = spec.w * ed * mw; cx = ex + (spec.dxe || 0) * ed + dx; y = ey - p * w * 0.5; break;
    case 'bigote': w = spec.w * ed * mw; y = ey + 0.62 * ed - p * w * 0.5; break;
    case 'cuello': w = spec.w * hw * mw; y = neck - spec.dy * hw; break;
    case 'espalda': w = spec.w * hw * mw; y = neck - spec.dy * hw - 0.25 * p * w; break;
    case 'alas': w = spec.w * hw * mw; y = neck - 0.55 * p * w; break;
    case 'arco': w = spec.w * hw * mw; y = neck + 0.55 * hw - p * w; break;
    default: w = hw; y = top;
  }
  return { x: cx - w / 2, y: y + dy, w };
}

export function mascota3dEl(especie, { acc = [], tam = 200, cabeza = false, clase = '', nombre = '' } = {}) {
  const A = ANCLAS[especie], r = A.r;
  const puestos = {};
  for (const em of acc) { const s = ACC3D[em]; if (s) puestos[s.zona] = s; }
  // Ventana: cabeza = cuadrado centrado en la cara (con aire arriba para sombreros) · cuerpo = 1 × 1.2 con el pecho abajo
  const alto = cabeza ? 1 : 1.2, lado = cabeza ? 1.5 : 1.25;
  const cqw = (v) => `${((v / lado) * 100).toFixed(2)}cqw`;
  const x0 = A.ex - lado / 2;
  const y0 = cabeza ? A.ey * r - 0.52 * lado : r - alto * lado + 0.02;
  const capa = (s, z) => {
    const { x, y, w } = lugar(null, A, s);
    return h('img', { class: `pj3d__acc pj3d__acc--${s.k}`, src: `assets/accesorios/${s.k}.webp`, alt: '', draggable: 'false', decoding: 'async', style: { left: cqw(x), top: cqw(y), width: cqw(w), zIndex: z } });
  };
  const atras = Object.values(puestos).filter((s) => s.atras).map((s) => capa(s, 0));
  const delante = Object.values(puestos).filter((s) => !s.atras).map((s) => capa(s, 2));
  const animal = h('img', { class: 'pj3d__animal', src: `assets/mascotas/${especie}.webp`, alt: '', draggable: 'false', decoding: 'async', style: { left: '0', top: '0', width: cqw(1), zIndex: 1 } });
  const interior = h('span', { class: 'pj3d__in', style: { top: cqw(-y0), left: cqw(-x0) } }, ...atras, animal, ...delante);
  const el = h('span', { class: `pj3d pj3d--foto ${cabeza ? 'pj3d--cab' : 'pj3d--cuerpo'} pj3d--${especie} ${clase}`.trim(), role: 'img', 'aria-label': `Mascota ${nombre || especie}`, style: { '--tam': `${tam}px`, '--alto': String(alto) } }, interior);
  return el;
}
