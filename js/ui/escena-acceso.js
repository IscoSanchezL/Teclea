/**
 * Escena de la pantalla de acceso: un teclado completo de 5 filas en 3D que "escribe solo"
 * (cada letra ilumina y hunde su tecla, con el color de su dedo), una pantalla con el texto
 * que se va tecleando, y tarjetas de cristal con métricas. Solo CSS + un temporizador liviano.
 */
import { h, movimientoReducido } from '../core/utils.js';
import { icono } from './icons.js';
import { anillo } from './componentes.js';
import { medallaSVG } from './medallas.js';
import { t } from '../i18n/index.js';

// [símbolo, dedo, ancho relativo]. Dedos: m=meñique a=anular d=medio i=índice p=pulgar, '' = modificadora
const FILAS = [
  [['°', 'm'], ['1', 'm'], ['2', 'a'], ['3', 'd'], ['4', 'i'], ['5', 'i'], ['6', 'i'], ['7', 'i'], ['8', 'd'], ['9', 'a'], ['0', 'm'], ["'", 'm'], ['¿', 'm'], ['⌫', '', 1.7]],
  [['⇥', '', 1.5], ['q', 'm'], ['w', 'a'], ['e', 'd'], ['r', 'i'], ['t', 'i'], ['y', 'i'], ['u', 'i'], ['i', 'd'], ['o', 'a'], ['p', 'm'], ['´', 'm'], ['+', 'm'], ['↵', '', 1.3]],
  [['⇪', '', 1.8], ['a', 'm'], ['s', 'a'], ['d', 'd'], ['f', 'i'], ['g', 'i'], ['h', 'i'], ['j', 'i'], ['k', 'd'], ['l', 'a'], ['ñ', 'm'], ['{', 'm'], ['}', 'm']],
  [['⇧', '', 1.35], ['<', 'm'], ['z', 'm'], ['x', 'a'], ['c', 'd'], ['v', 'i'], ['b', 'i'], ['n', 'i'], ['m', 'i'], [',', 'd'], ['.', 'a'], ['-', 'm'], ['⇧', '', 2.2]],
  [['ctrl', '', 1.4], ['fn', '', 1], ['alt', '', 1.2], [' ', 'p', 7.2], ['alt', '', 1.2], ['ctrl', '', 1.4]],
];
const DEDO = { m: 'menique', a: 'anular', d: 'medio', i: 'indice', p: 'pulgar' };
const FRASES = ['TECLEA', 'teclea sin mirar', 'cada dedo en su tecla', 'aprende jugando', 'más rápido, sin errores'];

let temporizador = null;

export function escenaAcceso() {
  const teclas = new Map(); // carácter → elemento tecla
  const kb = h('div', { class: 'acc__kb' }, FILAS.map((fila, r) => h('div', { class: `acc__fila acc__fila--${r}` },
    fila.map(([c, dedo, ancho = 1]) => {
      const k = h('span', { class: `acc__k ${dedo ? `dedo-${DEDO[dedo]}` : 'acc__k--mod'}`, style: { '--w': ancho } }, c === ' ' ? '' : c.length === 1 ? c.toUpperCase() : c);
      if (dedo && !teclas.has(c)) teclas.set(c, k);
      if (c === '⌫') teclas.set('⌫', k);
      return k;
    }))));

  const texto = h('span', { class: 'acc__texto' });
  const pantalla = h('div', { class: 'acc__pantalla' },
    h('div', { class: 'acc__barra' }, h('i'), h('i'), h('i'), h('span', {}, 'teclea · práctica')),
    h('div', { class: 'acc__linea' }, h('b', {}, '›'), texto, h('em', { class: 'acc__cursor' })));
  const ppm = h('strong', {}, '0');
  const tarjeta = (cls, ...hijos) => h('div', { class: `acc__card ${cls}` }, ...hijos);

  const escena = h('div', { class: 'acc', 'aria-hidden': 'true' },
    h('div', { class: 'acc__halo' }),
    pantalla,
    h('div', { class: 'acc__escenario' },
      h('div', { class: 'acc__plano' }, kb),
      tarjeta('acc__card--ppm', h('small', {}, t('hero.velocidad')), h('span', {}, ppm, h('em', {}, ` ${t('hero.ppm')}`))),
      tarjeta('acc__card--pre', anillo({ valor: 0.97, tam: 64, grosor: 7, color: '#3A08FF' }, h('b', {}, '97%')), h('small', {}, t('hero.precision'))),
      tarjeta('acc__card--racha', icono('flame', { tam: 20 }), h('strong', {}, '12'), h('small', {}, t('hero.racha'))),
      h('div', { class: 'acc__medalla' }, medallaSVG({ nivel: 'oro', icono: 'bolt', tam: 64 }))));

  const pulsar = (c) => {
    const k = teclas.get(c) || teclas.get(c.toLowerCase());
    if (!k) return;
    k.classList.add('acc__k--on');
    setTimeout(() => k.classList.remove('acc__k--on'), 170);
  };

  clearTimeout(temporizador);
  if (movimientoReducido()) {
    texto.textContent = FRASES[1]; ppm.textContent = '38';
    ['t', 'e', 'c', 'l', 'e', 'a'].forEach((c) => teclas.get(c)?.classList.add('acc__k--on'));
    return escena;
  }

  let f = 0, i = 0, borrando = false, t0 = performance.now(), n = 0;
  const paso = () => {
    if (!escena.isConnected) return; // se detiene al salir de la pantalla
    const frase = FRASES[f];
    let espera = 95 + Math.random() * 90;
    if (!borrando) {
      if (i < frase.length) {
        const c = frase[i++]; texto.textContent = frase.slice(0, i); pulsar(c); n++;
        const min = (performance.now() - t0) / 60000;
        if (n >= 4 && min > 0.004) ppm.textContent = String(Math.min(64, Math.round((n / 5) / min)));
      } else { borrando = true; espera = 1500; }
    } else if (i > 0) {
      i--; texto.textContent = frase.slice(0, i); pulsar('⌫'); espera = 38;
    } else { borrando = false; f = (f + 1) % FRASES.length; espera = 380; t0 = performance.now(); n = 0; }
    temporizador = setTimeout(paso, espera);
  };
  temporizador = setTimeout(paso, 700);
  return escena;
}
