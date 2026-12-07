/**
 * Teclado virtual con manos. Muestra la tecla siguiente (y el modificador y el dedo si hacen falta),
 * se hunde al pulsar y marca los errores. Modos: 'guiado' | 'libre' | 'oculto'.
 */
import { h } from '../core/utils.js';
import { LAYOUTS, DEDOS, pasosPara, dedoDeCodigo, shiftPara } from './teclado-datos.js';
import { crearManos } from './manos.js';
import { t } from '../i18n/index.js';

const ESPECIALES = {
  fila0: [['Backspace', '⌫', 2]],
  fila1: { ini: [['Tab', 'Tab', 1.5]], fin: [['EnterAlto', '', 1.5, true]] },
  fila2: { ini: [['CapsLock', 'Caps', 1.75]], fin: [['Enter', 'Enter', 1.25]] },
  fila3: { ini: [['ShiftLeft', '⇧', 1.25]], fin: [['ShiftRight', '⇧', 2.75]] },
  fila4: [['ControlLeft', 'Ctrl', 1.5], ['MetaLeft', '', 1.25], ['AltLeft', 'Alt', 1.25], ['Space', '', 6.5], ['AltRight', 'AltGr', 1.25], ['MetaRight', '', 1.25], ['ControlRight', 'Ctrl', 1.5]],
};

function tecla(code, etiqueta, ancho, { dedo, sup = '', relleno = false, muerta = false } = {}) {
  const k = h('div', { class: `kv__k ${relleno ? 'kv__k--relleno' : ''} ${muerta ? 'kv__k--muerta' : ''}`, style: { '--w': ancho }, dataset: { code } },
    // Las etiquetas se pintan con CSS (content: attr) y translate="no": ningún traductor ni extensión puede cambiarlas ("Tab" → "Pestañ")
    sup ? h('span', { class: 'kv__sup', translate: 'no', 'data-etq': sup, 'aria-hidden': 'true' }) : null, h('span', { class: 'kv__etq', translate: 'no', 'data-etq': etiqueta, 'aria-hidden': 'true' }));
  if (dedo) { k.dataset.dedo = dedo; k.classList.add(`dedo-${DEDOS[dedo].color}`); }
  return k;
}

export function crearTeclado({ idioma = 'es-LA', manos = true } = {}) {
  const layout = LAYOUTS[idioma] || LAYOUTS['es-LA'];
  const mapa = new Map();
  const reg = (k) => { mapa.set(k.dataset.code, k); return k; };
  const esp = (code, etq, w, relleno = false) => reg(tecla(code, etq, w, { dedo: relleno ? null : dedoDeCodigo(code), relleno }));

  const filas = layout.filas.map((fila, i) => {
    const teclas = fila.map((k) => {
      const esLetra = /^[a-zñç]$/.test(k.base);
      const etq = esLetra ? k.base.toUpperCase() : k.base;
      return reg(tecla(k.code, etq, 1, { dedo: k.dedo, sup: !esLetra && k.shift ? k.shift : '', muerta: k.base === '´' || k.base === '`' }));
    });
    const e = i === 0 ? { ini: [], fin: ESPECIALES.fila0 } : ESPECIALES[`fila${i}`];
    return h('div', { class: `kv__fila kv__fila--${i}` },
      (e.ini || []).map(([c, t, w, r]) => esp(c, t, w, r)), teclas, (e.fin || []).map(([c, t, w, r]) => esp(c, t, w, r)));
  });
  const filaEsp = h('div', { class: 'kv__fila kv__fila--4' }, ESPECIALES.fila4.map(([c, t, w]) => (c === 'Space' ? reg(tecla(c, '', w, { dedo: 'pulgar-izq' })) : esp(c, t, w, c.startsWith('Meta'))))); 
  const fx = h('div', { class: 'kv__fx' });
  const teclado = h('div', { class: 'kv__teclado', 'aria-hidden': 'true' }, h('div', { class: 'kv__luz' }), ...filas, filaEsp, fx);
  const sinMov = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let racha = 0;
  /** Efecto Teclea al teclear: onda + chispas del color del dedo y luz que sigue al tecleo. */
  const efecto = (k) => {
    let ox = 0, oy = 0; for (let e = k; e && e !== teclado; e = e.offsetParent) { ox += e.offsetLeft; oy += e.offsetTop; }
    const x = ox + k.offsetWidth / 2, y = oy + k.offsetHeight / 2;
    teclado.style.setProperty('--gx', `${x}px`); teclado.style.setProperty('--gy', `${y}px`);
    teclado.classList.remove('kv__teclado--pulso'); void teclado.offsetWidth; teclado.classList.add('kv__teclado--pulso');
    if (sinMov) return;
    while (fx.childElementCount > 40) fx.firstChild.remove();
    const col = getComputedStyle(k).getPropertyValue('--dedo') || '#3A08FF';
    const nodos = [h('i', { class: 'kv__onda', style: { left: `${x}px`, top: `${y}px`, '--c': col } })];
    const n = racha >= 20 ? 12 : racha >= 8 ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * .6, d = k.offsetWidth * (.7 + Math.random() * .9);
      nodos.push(h('i', { class: 'kv__chispa', style: { left: `${x}px`, top: `${y}px`, '--c': col, '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d - k.offsetHeight * .5}px`, '--s': String(.5 + Math.random() * .7) } }));
    }
    nodos.forEach((el) => { fx.append(el); setTimeout(() => el.remove(), 750); });
  };
  const m = manos ? crearManos() : null;
  const ayuda = h('p', { class: 'kv__ayuda', 'aria-live': 'off' });
  const raiz = h('div', { class: 'kv', dataset: { modo: 'guiado' } }, teclado, m?.el, ayuda);

  let pasos = [], paso = 0, modo = 'guiado';
  const limpiarResalte = () => mapa.forEach((k) => k.classList.remove('kv__k--sig', 'kv__k--mod', 'kv__k--paso2'));

  const api = {
    el: raiz,
    get modo() { return modo; },
    setModo(nuevo) { modo = nuevo; raiz.dataset.modo = nuevo; if (nuevo !== 'guiado') { limpiarResalte(); m?.limpiar(); ayuda.textContent = ''; } },

    /** Indica cuál es el siguiente carácter a escribir (null = ninguno). */
    siguiente(ch) {
      limpiarResalte(); paso = 0;
      pasos = ch == null ? [] : pasosPara(ch, idioma);
      if (modo !== 'guiado') return;
      this._pintarPaso();
    },
    _pintarPaso() {
      limpiarResalte();
      const p = pasos[paso];
      if (!p) { m?.limpiar(); ayuda.textContent = ''; return; }
      mapa.get(p.code)?.classList.add('kv__k--sig', ...(paso === 1 ? ['kv__k--paso2'] : []));
      let secundario = null;
      if (p.modificador) {
        mapa.get(p.modificador)?.classList.add('kv__k--mod');
        secundario = p.modificador === 'AltRight' ? 'pulgar-der' : dedoDeCodigo(p.modificador);
      }
      m?.resaltar(p.dedo, secundario);
      const dedo = DEDOS[p.dedo]?.nombre || '';
      const mod = p.modificador ? (p.modificador === 'AltRight' ? ' + AltGr' : ' + Shift') : '';
      ayuda.textContent = pasos.length === 2 ? t('teclado.paso', { n: paso + 1, dedo, mod }) : `${dedo}${mod}`;
    },
    /** Tras pulsar una tecla muerta (´ ¨) se pasa al segundo paso (la vocal). */
    avanzarPaso() { if (paso < pasos.length - 1) { paso++; this._pintarPaso(); } },

    presionar(code, abajo) {
      const k = mapa.get(code); if (!k) return;
      k.classList.toggle('kv__k--presionada', abajo);
      if (abajo) { racha++; raiz.dataset.fuego = racha >= 20 ? '2' : racha >= 8 ? '1' : '0'; efecto(k); }
    },
    error(code) {
      racha = 0; raiz.dataset.fuego = '0';
      const k = mapa.get(code); if (!k) return;
      k.classList.remove('kv__k--mal'); void k.offsetWidth; k.classList.add('kv__k--mal');
      setTimeout(() => k.classList.remove('kv__k--mal'), 360);
    },
    /** Demostración: recorre un conjunto de caracteres iluminándolos uno tras otro. */
    demo(chars, ms = 1300) {
      let i = 0;
      const paso = () => { api.siguiente(chars[i++ % chars.length]); if (pasos.length === 2) setTimeout(() => api.avanzarPaso(), ms / 2); };
      const id = setInterval(() => { if (!raiz.isConnected) return clearInterval(id); paso(); }, ms);
      paso();
      return () => clearInterval(id);
    },
    /** Pista temporal: ilumina la tecla que toca aunque el modo sea "sin ayuda" (ayuda cuando alguien se atasca). */
    pista(ch, ms = 4000) {
      const p = ch == null ? null : pasosPara(ch, idioma)[0];
      if (!p) return;
      const k = mapa.get(p.code), mod = p.modificador ? mapa.get(p.modificador) : null;
      k?.classList.add('kv__k--sig'); mod?.classList.add('kv__k--mod');
      setTimeout(() => { if (modo !== 'guiado') { k?.classList.remove('kv__k--sig'); mod?.classList.remove('kv__k--mod'); } }, ms);
    },
    pasosActuales: () => pasos,
    /** Código físico de la tecla iluminada ahora (y, si hay dos pasos, la del paso actual). */
    codigoIluminado: () => pasos[paso]?.code ?? null,
    /** Todas las teclas que cuentan como "la tecla que brilla" (incluye el modificador iluminado). */
    codigosIluminados: () => [pasos[paso]?.code, pasos[paso]?.modificador].filter(Boolean),
  };
  return api;
}

export { shiftPara };
