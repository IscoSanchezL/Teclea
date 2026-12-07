/**
 * Mascotas de TECLEA dibujadas en SVG. Todas comparten el mismo "esqueleto" (cabeza, ojos, cuerpo),
 * así los accesorios —también dibujados a medida— encajan igual de bien en cualquiera.
 *
 *   personajeSVG('zorro', { acc: ['🧢', '🕶️'], tam: 220 })        → personaje completo
 *   personajeSVG('panda', { acc: ['👑'], cabeza: true, tam: 48 })   → solo la cabeza (para avatares)
 *
 * Lienzo 200 × 240. Anclas: cabeza centro (100, 96) · coronilla y = 46 · ojos (76, 98) y (124, 98) · cuerpo y = 120–222.
 */
import { mascota3dEl, hayMascota3D, zonaDeAccesorio3D } from './mascota3d.js';
import { h } from '../core/utils.js';
import { t } from '../i18n/index.js';

export const ESPECIES = {
  zorro: { get nombre() { return t('especie.zorro'); }, gratis: true, a: '#E2813A', b: '#9C4A17', v: '#FFF1DE', o: '#3B2314', n: '#1A223A' },
  panda: { get nombre() { return t('especie.panda'); }, gratis: true, a: '#F4F4F2', b: '#C9CCD2', v: '#FFFFFF', o: '#2B2F3A', n: '#2B2F3A' },
  perro: { get nombre() { return t('especie.perro'); }, gratis: true, a: '#C99A62', b: '#8A5A2B', v: '#FFF1DC', o: '#7A4521', n: '#1A223A' },
  oso: { get nombre() { return t('especie.oso'); }, gratis: true, a: '#8A5B3A', b: '#4E3019', v: '#F1D5B0', o: '#5E3A1E', n: '#1A223A' },
  tigre: { get nombre() { return t('especie.tigre'); }, gratis: true, a: '#E8913A', b: '#B35A12', v: '#FFFFFF', o: '#3B2314', n: '#E86A8A' },
  rana: { get nombre() { return t('especie.rana'); }, gratis: true, a: '#6FBF4A', b: '#2F7A2C', v: '#E9FFC9', o: '#2E7D32', n: '#1F5E26' },
  cerdito: { get nombre() { return t('especie.cerdito'); }, gratis: true, a: '#F2B3BE', b: '#D98A9B', v: '#FFE3EC', o: '#E8789C', n: '#C2476F' },
  mono: { get nombre() { return t('especie.mono'); }, gratis: true, a: '#8B5E3C', b: '#51321C', v: '#F6D9B8', o: '#F6D9B8', n: '#3B2314' },
  koala: { get nombre() { return t('especie.koala'); }, gratis: true, a: '#A7ADB8', b: '#6B7280', v: '#F4F5FA', o: '#E9EBF3', n: '#2B2F3A' },
  elefante: { get nombre() { return t('especie.elefante'); }, gratis: true, a: '#9AA3B2', b: '#5F6878', v: '#DDE6F7', o: '#F2B6C8', n: '#5E6E99' },
  jirafa: { get nombre() { return t('especie.jirafa'); }, gratis: true, a: '#E8B450', b: '#B87A1E', v: '#FFF3CF', o: '#B8681B', n: '#7A3E12' },
  pollito: { get nombre() { return t('especie.pollito'); }, gratis: true, a: '#F7D547', b: '#D9A514', v: '#FFF6B8', o: '#FF9F1C', n: '#FF9F1C' },
  gato: { get nombre() { return t('especie.gato'); }, a: '#9AA2B3', b: '#5A6376', v: '#EEF1FA', o: '#FF9FB5', n: '#E86A8A' },
  conejo: { get nombre() { return t('especie.conejo'); }, a: '#EDE6DC', b: '#BDB0A0', v: '#FFFFFF', o: '#FFB3CF', n: '#E86A8A' },
  dragon: { get nombre() { return t('especie.dragon'); }, a: '#4FBF8A', b: '#1B7A56', v: '#E8FFD9', o: '#FFE9A8', n: '#0F6B4D' },
  robot: { get nombre() { return t('especie.robot'); }, a: '#E8EEFF', b: '#8FA0D6', v: '#C9D4F5', o: '#4FC3F0', n: '#2B3A7A' },
  buho: { get nombre() { return t('especie.buho'); }, a: '#A57A52', b: '#5F3E22', v: '#F6E3C5', o: '#FFB02E', n: '#FF9F1C' },
  pinguino: { get nombre() { return t('especie.pinguino'); }, a: '#2F3A66', b: '#121A3A', v: '#FFFFFF', o: '#FF9F1C', n: '#FF9F1C' },
  leon: { get nombre() { return t('especie.leon'); }, a: '#E2A24E', b: '#A8661B', v: '#FFF0D2', o: '#C26A1B', n: '#7A3E12' },
  unicornio: { get nombre() { return t('especie.unicornio'); }, a: '#FFFFFF', b: '#D6E1FF', v: '#FFFFFF', o: '#FF8FD0', n: '#E86A8A' },
};
export const ESPECIE_POR_EMOJI = { '🦊': 'zorro', '🐼': 'panda', '🐯': 'tigre', '🦁': 'leon', '🦄': 'unicornio', '🐲': 'dragon', '🦖': 'dragon', '🤖': 'robot', '🦉': 'buho', '🐧': 'pinguino',
  '🐱': 'gato', '🐰': 'conejo', '🐺': 'zorro', '🦝': 'zorro', '🐶': 'perro', '🐻': 'oso', '🐨': 'koala', '🐸': 'rana', '🐷': 'cerdito', '🐵': 'mono', '🐘': 'elefante', '🦒': 'jirafa', '🐤': 'pollito', '🐔': 'pollito', '🐦': 'buho', '🦅': 'buho', '🦆': 'pinguino' };
/** Emoji "oficial" de cada mascota dibujada (el que se guarda junto a ella). */
export const EMOJI_ESPECIE = Object.fromEntries(Object.entries({ zorro: '🦊', panda: '🐼', perro: '🐶', oso: '🐻', tigre: '🐯', rana: '🐸', cerdito: '🐷', mono: '🐵', koala: '🐨', elefante: '🐘', jirafa: '🦒', pollito: '🐤', gato: '🐱', conejo: '🐰', dragon: '🐲', robot: '🤖', buho: '🦉', pinguino: '🐧', leon: '🦁', unicornio: '🦄' }));
export const especieDe = (av = {}) => (ESPECIES[av.mascota] ? av.mascota : ESPECIE_POR_EMOJI[av.emoji] || 'zorro');

let n = 0;
const OJO = '#1B1340';

/* ── Piezas comunes ── */
const cuerpo = (id, p) => `
  <ellipse cx="76" cy="219" rx="19" ry="9" fill="url(#${id}b)"/><ellipse cx="124" cy="219" rx="19" ry="9" fill="url(#${id}b)"/>
  <path d="M54 172C54 134 76 122 100 122s46 12 46 50c0 34-19 52-46 52s-46-18-46-52z" fill="url(#${id}a)"/>
  <ellipse cx="100" cy="184" rx="27" ry="33" fill="${p.v}" opacity=".95"/>
  <ellipse cx="55" cy="168" rx="11" ry="21" transform="rotate(16 55 168)" fill="url(#${id}a)"/><ellipse cx="145" cy="168" rx="11" ry="21" transform="rotate(-16 145 168)" fill="url(#${id}a)"/>`;
const cabeza = (id) => `<ellipse cx="100" cy="96" rx="58" ry="50" fill="url(#${id}a)"/><ellipse cx="76" cy="66" rx="24" ry="9" fill="#fff" opacity=".28" transform="rotate(-22 76 66)"/>`;
const ojo = (x) => `<ellipse cx="${x}" cy="98" rx="11.5" ry="12.5" fill="#120B06"/><circle cx="${x}" cy="99" r="8.4" fill="#8A5A2B"/><circle cx="${x}" cy="99" r="8.4" fill="none" stroke="#3A2410" stroke-width="2"/><path d="M${x - 6} 104Q${x} 110 ${x + 6} 104" fill="none" stroke="#E0A867" stroke-width="1.6" opacity=".55"/><circle cx="${x}" cy="99" r="4.2" fill="#05070D"/><circle cx="${x - 3.6}" cy="94.6" r="3.2" fill="#fff" opacity=".95"/><circle cx="${x + 4}" cy="103.4" r="1.4" fill="#fff" opacity=".7"/><path d="M${x - 11} 93Q${x} 83 ${x + 11} 93" fill="none" stroke="#000" stroke-width="2.2" opacity=".28" stroke-linecap="round"/>`;
const ojos = (extra = '') => `<g class="pj-ojos">${ojo(76)}${ojo(124)}${extra}</g>`;
const mejillas = '';
const sonrisa = (c = OJO) => `<path d="M91 121Q100 130 109 121" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;

/* ── Cada especie: lo que va detrás, las orejas y la cara ── */
const ESP = {
  zorro: (id, p) => ({
    atras: `<path d="M138 190C186 190 196 142 176 120C176 150 158 160 138 164z" fill="url(#${id}a)"/><path d="M176 120C190 134 186 152 176 160C170 146 172 132 176 120z" fill="#fff"/>`,
    orejas: `<path d="M48 64L44 16L86 46z" fill="url(#${id}a)"/><path d="M152 64L156 16L114 46z" fill="url(#${id}a)"/><path d="M54 54L52 28L74 46z" fill="${p.o}"/><path d="M146 54L148 28L126 46z" fill="${p.o}"/>`,
    cara: `<path d="M44 108C62 100 82 122 100 126C118 122 138 100 156 108C150 134 128 146 100 146C72 146 50 134 44 108z" fill="#fff"/>${ojos()}<path d="M94 112Q100 108 106 112Q104 120 100 120Q96 120 94 112z" fill="${p.n}"/>${sonrisa()}${mejillas}`,
  }),
  panda: (id, p) => ({
    atras: '',
    orejas: `<circle cx="56" cy="58" r="21" fill="${p.o}"/><circle cx="144" cy="58" r="21" fill="${p.o}"/><circle cx="56" cy="58" r="9" fill="#5B5B72"/><circle cx="144" cy="58" r="9" fill="#5B5B72"/>`,
    cara: `<ellipse cx="76" cy="99" rx="16" ry="19" transform="rotate(-18 76 99)" fill="${p.o}"/><ellipse cx="124" cy="99" rx="16" ry="19" transform="rotate(18 124 99)" fill="${p.o}"/>
      <circle cx="76" cy="98" r="8.5" fill="#fff"/><circle cx="124" cy="98" r="8.5" fill="#fff"/><circle cx="77" cy="99" r="5.2" fill="${OJO}"/><circle cx="123" cy="99" r="5.2" fill="${OJO}"/><circle cx="75" cy="96.5" r="2" fill="#fff"/><circle cx="121" cy="96.5" r="2" fill="#fff"/>
      <ellipse cx="100" cy="116" rx="8" ry="5.6" fill="${p.n}"/>${sonrisa('#2B2B3A')}${mejillas}`,
    extraCuerpo: `<ellipse cx="55" cy="170" rx="11" ry="21" transform="rotate(16 55 170)" fill="${p.o}"/><ellipse cx="145" cy="170" rx="11" ry="21" transform="rotate(-16 145 170)" fill="${p.o}"/><ellipse cx="76" cy="219" rx="19" ry="9" fill="${p.o}"/><ellipse cx="124" cy="219" rx="19" ry="9" fill="${p.o}"/>`,
  }),
  perro: (id, p) => ({
    atras: `<path d="M140 200C182 196 194 164 182 140C176 160 162 176 140 184z" fill="url(#${id}b)"/>`,
    orejas: `<ellipse cx="42" cy="86" rx="17" ry="36" transform="rotate(14 42 86)" fill="${p.o}"/><ellipse cx="158" cy="86" rx="17" ry="36" transform="rotate(-14 158 86)" fill="${p.o}"/>`,
    cara: `<ellipse cx="76" cy="96" rx="22" ry="24" fill="${p.o}" opacity=".55"/>${ojos()}<ellipse cx="100" cy="119" rx="26" ry="19" fill="${p.v}"/><ellipse cx="100" cy="110" rx="9" ry="6" fill="${p.n}"/><path d="M100 116V124M100 124Q92 132 85 126M100 124Q108 132 115 126" fill="none" stroke="${OJO}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="100" cy="132" rx="6" ry="5" fill="#FF8FA8"/>${mejillas}`,
  }),
  oso: (id, p) => ({
    atras: '',
    orejas: `<circle cx="54" cy="56" r="21" fill="url(#${id}a)"/><circle cx="146" cy="56" r="21" fill="url(#${id}a)"/><circle cx="54" cy="57" r="10" fill="${p.v}"/><circle cx="146" cy="57" r="10" fill="${p.v}"/>`,
    cara: `${ojos()}<ellipse cx="100" cy="118" rx="25" ry="18" fill="${p.v}"/><ellipse cx="100" cy="110" rx="9" ry="6" fill="${p.n}"/><path d="M100 116V121M100 121Q94 128 88 123M100 121Q106 128 112 123" fill="none" stroke="${OJO}" stroke-width="2.6" stroke-linecap="round"/>${mejillas}`,
  }),
  tigre: (id, p) => ({
    atras: `<path d="M140 204C186 204 198 160 182 128C176 130 182 154 168 172C158 184 148 188 140 188z" fill="url(#${id}a)"/><path d="M170 150L184 154M176 136L188 138" stroke="${p.o}" stroke-width="5" stroke-linecap="round"/>`,
    orejas: `<circle cx="52" cy="58" r="20" fill="url(#${id}a)"/><circle cx="148" cy="58" r="20" fill="url(#${id}a)"/><circle cx="52" cy="59" r="9" fill="${p.v}"/><circle cx="148" cy="59" r="9" fill="${p.v}"/>`,
    cara: `<path d="M100 48V68M86 52L90 68M114 52L110 68" stroke="${p.o}" stroke-width="5" stroke-linecap="round"/><path d="M44 96L62 100M42 112L62 112M156 96L138 100M158 112L138 112" stroke="${p.o}" stroke-width="5" stroke-linecap="round"/>${ojos()}<ellipse cx="100" cy="120" rx="25" ry="17" fill="${p.v}"/><path d="M92 109L108 109L100 118z" fill="${p.n}"/><path d="M100 118Q100 128 92 128M100 118Q100 128 108 128" fill="none" stroke="${OJO}" stroke-width="2.6" stroke-linecap="round"/>`,
  }),
  rana: (id, p) => ({
    atras: '',
    orejas: `<circle cx="64" cy="52" r="24" fill="url(#${id}a)"/><circle cx="136" cy="52" r="24" fill="url(#${id}a)"/><circle cx="64" cy="52" r="17" fill="#fff"/><circle cx="136" cy="52" r="17" fill="#fff"/><circle cx="66" cy="54" r="9.5" fill="${OJO}"/><circle cx="134" cy="54" r="9.5" fill="${OJO}"/><circle cx="62" cy="50" r="3.6" fill="#fff"/><circle cx="130" cy="50" r="3.6" fill="#fff"/>`,
    cara: `<path d="M56 110Q100 150 144 110" fill="none" stroke="${p.n}" stroke-width="4" stroke-linecap="round"/><ellipse cx="90" cy="96" rx="3" ry="2.4" fill="${p.n}"/><ellipse cx="110" cy="96" rx="3" ry="2.4" fill="${p.n}"/>${mejillas}<ellipse cx="100" cy="132" rx="30" ry="9" fill="${p.v}" opacity=".6"/>`,
  }),
  cerdito: (id, p) => ({
    atras: `<path d="M142 198C170 196 176 172 160 166C170 176 160 186 142 188z" fill="none" stroke="${p.b}" stroke-width="5" stroke-linecap="round"/>`,
    orejas: `<path d="M50 70L42 26L88 52z" fill="url(#${id}a)"/><path d="M150 70L158 26L112 52z" fill="url(#${id}a)"/><path d="M56 58L52 38L74 52z" fill="${p.o}"/><path d="M144 58L148 38L126 52z" fill="${p.o}"/>`,
    cara: `${ojos()}<ellipse cx="100" cy="116" rx="22" ry="16" fill="${p.o}"/><ellipse cx="91" cy="116" rx="4.2" ry="6" fill="${p.n}"/><ellipse cx="109" cy="116" rx="4.2" ry="6" fill="${p.n}"/>${mejillas}`,
  }),
  mono: (id, p) => ({
    atras: `<path d="M140 204C192 206 200 150 176 128" fill="none" stroke="${p.b}" stroke-width="10" stroke-linecap="round"/>`,
    orejas: `<circle cx="42" cy="98" r="19" fill="url(#${id}a)"/><circle cx="158" cy="98" r="19" fill="url(#${id}a)"/><circle cx="42" cy="98" r="10" fill="${p.v}"/><circle cx="158" cy="98" r="10" fill="${p.v}"/>`,
    cara: `<path d="M100 70C78 56 50 76 54 104C58 132 82 146 100 146C118 146 142 132 146 104C150 76 122 56 100 70z" fill="${p.v}"/>${ojos()}<ellipse cx="93" cy="114" rx="2.6" ry="3.4" fill="${p.n}"/><ellipse cx="107" cy="114" rx="2.6" ry="3.4" fill="${p.n}"/><path d="M86 125Q100 138 114 125" fill="none" stroke="${p.n}" stroke-width="3" stroke-linecap="round"/>`,
  }),
  koala: (id, p) => ({
    atras: '',
    orejas: `<circle cx="46" cy="64" r="28" fill="url(#${id}a)"/><circle cx="154" cy="64" r="28" fill="url(#${id}a)"/><circle cx="46" cy="65" r="16" fill="${p.o}"/><circle cx="154" cy="65" r="16" fill="${p.o}"/>`,
    cara: `${ojos()}<ellipse cx="100" cy="112" rx="13" ry="17" fill="${p.n}"/><ellipse cx="96" cy="106" rx="3.6" ry="2.6" fill="#fff" opacity=".5"/><path d="M100 128V132M100 132Q94 138 88 133M100 132Q106 138 112 133" fill="none" stroke="${OJO}" stroke-width="2.4" stroke-linecap="round"/>${mejillas}`,
  }),
  elefante: (id, p) => ({
    atras: `<path d="M142 206C170 208 176 188 168 176" fill="none" stroke="${p.b}" stroke-width="6" stroke-linecap="round"/>`,
    orejas: `<ellipse cx="34" cy="92" rx="30" ry="38" fill="url(#${id}b)"/><ellipse cx="166" cy="92" rx="30" ry="38" fill="url(#${id}b)"/><ellipse cx="36" cy="94" rx="19" ry="27" fill="${p.o}"/><ellipse cx="164" cy="94" rx="19" ry="27" fill="${p.o}"/>`,
    cara: `${ojos()}<path d="M86 108Q100 100 114 108C118 134 112 152 102 156C94 160 90 152 96 146C100 140 98 132 96 126C92 122 86 120 86 108z" fill="${p.v}" stroke="${p.b}" stroke-width="2.4" stroke-linejoin="round"/><path d="M92 132H100M92 140H99" stroke="${p.b}" stroke-width="2" stroke-linecap="round" opacity=".6"/>${mejillas}`,
  }),
  jirafa: (id, p) => ({
    atras: `<path d="M142 202C170 200 178 182 172 168" fill="none" stroke="${p.b}" stroke-width="6" stroke-linecap="round"/><circle cx="172" cy="166" r="6" fill="${p.o}"/>`,
    orejas: `<path d="M84 52L82 22" stroke="${p.b}" stroke-width="7" stroke-linecap="round"/><circle cx="82" cy="20" r="8" fill="${p.o}"/><path d="M116 52L118 22" stroke="${p.b}" stroke-width="7" stroke-linecap="round"/><circle cx="118" cy="20" r="8" fill="${p.o}"/><ellipse cx="42" cy="78" rx="18" ry="11" transform="rotate(-24 42 78)" fill="url(#${id}a)"/><ellipse cx="158" cy="78" rx="18" ry="11" transform="rotate(24 158 78)" fill="url(#${id}a)"/>`,
    cara: `<circle cx="74" cy="66" r="7" fill="${p.o}" opacity=".75"/><circle cx="132" cy="70" r="9" fill="${p.o}" opacity=".75"/><circle cx="54" cy="104" r="6" fill="${p.o}" opacity=".7"/><circle cx="148" cy="108" r="6" fill="${p.o}" opacity=".7"/>${ojos()}<ellipse cx="100" cy="120" rx="26" ry="18" fill="${p.v}"/><ellipse cx="91" cy="116" rx="3" ry="4" fill="${p.n}"/><ellipse cx="109" cy="116" rx="3" ry="4" fill="${p.n}"/>${sonrisa()}`,
  }),
  pollito: (id, p) => ({
    atras: '',
    orejas: `<path d="M92 50Q88 30 96 24Q98 38 104 26Q110 34 108 50z" fill="${p.b}"/>`,
    extraCuerpo: `<ellipse cx="54" cy="170" rx="12" ry="24" transform="rotate(16 54 170)" fill="${p.b}"/><ellipse cx="146" cy="170" rx="12" ry="24" transform="rotate(-16 146 170)" fill="${p.b}"/><ellipse cx="76" cy="221" rx="16" ry="6" fill="${p.o}"/><ellipse cx="124" cy="221" rx="16" ry="6" fill="${p.o}"/>`,
    cara: `${ojos()}<path d="M88 112Q100 104 112 112Q108 126 100 128Q92 126 88 112z" fill="${p.o}"/><path d="M92 114Q100 118 108 114" fill="none" stroke="#C26A1B" stroke-width="2" stroke-linecap="round"/>${mejillas}`,
  }),
  gato: (id, p) => ({
    atras: `<path d="M140 206C190 206 200 160 184 128C178 128 182 150 170 170C160 186 148 190 140 190z" fill="url(#${id}b)"/>`,
    orejas: `<path d="M46 70L50 18L92 48z" fill="url(#${id}a)"/><path d="M154 70L150 18L108 48z" fill="url(#${id}a)"/><path d="M54 58L56 32L76 48z" fill="${p.o}"/><path d="M146 58L144 32L124 48z" fill="${p.o}"/>`,
    cara: `${ojos()}<path d="M94 110L106 110L100 118z" fill="${p.n}"/><path d="M100 118Q100 124 92 124M100 118Q100 124 108 124" fill="none" stroke="${OJO}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M40 112L68 116M40 124L68 122M160 112L132 116M160 124L132 122" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
      <path d="M90 56L92 68M100 54L100 68M110 56L108 68" stroke="${p.b}" stroke-width="4" stroke-linecap="round"/>${mejillas}`,
  }),
  conejo: (id, p) => ({
    atras: `<circle cx="150" cy="210" r="15" fill="#fff"/>`,
    orejas: `<ellipse cx="74" cy="22" rx="16" ry="44" transform="rotate(-8 74 22)" fill="url(#${id}a)"/><ellipse cx="126" cy="22" rx="16" ry="44" transform="rotate(8 126 22)" fill="url(#${id}a)"/><ellipse cx="74" cy="26" rx="7" ry="32" transform="rotate(-8 74 26)" fill="${p.o}"/><ellipse cx="126" cy="26" rx="7" ry="32" transform="rotate(8 126 26)" fill="${p.o}"/>`,
    cara: `${ojos()}<path d="M94 111Q100 107 106 111Q104 117 100 117Q96 117 94 111z" fill="${p.n}"/><path d="M100 117L100 122" stroke="${OJO}" stroke-width="2.6" stroke-linecap="round"/>${sonrisa()}<rect x="94.5" y="124" width="5" height="8" rx="1.5" fill="#fff" stroke="#CDB4F0" stroke-width="1"/><rect x="100.5" y="124" width="5" height="8" rx="1.5" fill="#fff" stroke="#CDB4F0" stroke-width="1"/>${mejillas}`,
  }),
  dragon: (id, p) => ({
    atras: `<path d="M56 150C14 126 8 170 22 186C34 168 48 168 60 172z" fill="${p.b}"/><path d="M144 150C186 126 192 170 178 186C166 168 152 168 140 172z" fill="${p.b}"/><path d="M138 206C176 206 190 182 186 160C178 182 160 188 138 190z" fill="url(#${id}b)"/><path d="M184 168L196 156L192 176z" fill="#FFD04A"/>`,
    orejas: `<path d="M64 62C54 40 58 26 66 16C74 28 82 44 84 56z" fill="${p.o}"/><path d="M136 62C146 40 142 26 134 16C126 28 118 44 116 56z" fill="${p.o}"/><path d="M96 48L100 34L104 48z" fill="#FFD04A"/>`,
    cara: `${ojos()}<ellipse cx="100" cy="116" rx="22" ry="14" fill="${p.v}" opacity=".9"/><circle cx="93" cy="113" r="2.4" fill="${p.n}"/><circle cx="107" cy="113" r="2.4" fill="${p.n}"/><path d="M90 122Q100 130 110 122" fill="none" stroke="${p.n}" stroke-width="3" stroke-linecap="round"/><path d="M95 124L97 129L99 124M101 124L103 129L105 124" fill="#fff"/>${mejillas}`,
  }),
  buho: (id, p) => ({
    atras: '',
    orejas: `<path d="M50 66L38 22L86 50z" fill="${p.b}"/><path d="M150 66L162 22L114 50z" fill="${p.b}"/>`,
    extraCuerpo: `<path d="M84 160q4 7 8 0q4 7 8 0q4 7 8 0q4 7 8 0M80 176q4 7 8 0q4 7 8 0q4 7 8 0q4 7 8 0q4 7 8 0M84 192q4 7 8 0q4 7 8 0q4 7 8 0q4 7 8 0" fill="none" stroke="${p.b}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`,
    cara: `<circle cx="76" cy="98" r="24" fill="#FFF3DD"/><circle cx="124" cy="98" r="24" fill="#FFF3DD"/><circle cx="76" cy="98" r="15" fill="${p.o}"/><circle cx="124" cy="98" r="15" fill="${p.o}"/><circle cx="76" cy="98" r="8.5" fill="${OJO}"/><circle cx="124" cy="98" r="8.5" fill="${OJO}"/><circle cx="72.5" cy="94" r="3.4" fill="#fff"/><circle cx="120.5" cy="94" r="3.4" fill="#fff"/>
      <path d="M92 108L108 108L100 128z" fill="${p.n}"/><path d="M52 78Q72 68 90 78M148 78Q128 68 110 78" fill="none" stroke="${p.b}" stroke-width="4" stroke-linecap="round"/>`,
  }),
  pinguino: (id, p) => ({
    atras: '',
    orejas: '',
    extraCuerpo: `<ellipse cx="76" cy="219" rx="19" ry="9" fill="#FF9F1C"/><ellipse cx="124" cy="219" rx="19" ry="9" fill="#FF9F1C"/>`,
    cara: `<path d="M50 100C50 76 76 72 100 90C124 72 150 76 150 100C150 130 124 144 100 144C76 144 50 130 50 100z" fill="#fff"/>${ojos()}<path d="M89 111Q100 103 111 111Q108 124 100 126Q92 124 89 111z" fill="#FF9F1C"/><path d="M92 112Q100 108 108 112" stroke="#E07A00" stroke-width="1.6" fill="none"/>${mejillas}`,
  }),
  leon: (id, p) => ({
    atras: `<path d="M140 206C180 206 194 178 186 150" fill="none" stroke="${p.b}" stroke-width="10" stroke-linecap="round"/><circle cx="186" cy="146" r="11" fill="${p.o}"/>`,
    orejas: `<circle cx="100" cy="98" r="74" fill="${p.o}"/><circle cx="46" cy="72" r="20" fill="${p.o}"/><circle cx="154" cy="72" r="20" fill="${p.o}"/><circle cx="100" cy="30" r="22" fill="${p.o}"/><circle cx="34" cy="108" r="20" fill="${p.o}"/><circle cx="166" cy="108" r="20" fill="${p.o}"/><circle cx="56" cy="140" r="20" fill="${p.o}"/><circle cx="144" cy="140" r="20" fill="${p.o}"/><circle cx="100" cy="150" r="20" fill="${p.o}"/>
      <circle cx="62" cy="54" r="16" fill="url(#${id}a)"/><circle cx="138" cy="54" r="16" fill="url(#${id}a)"/><circle cx="62" cy="54" r="7" fill="#FFE0B8"/><circle cx="138" cy="54" r="7" fill="#FFE0B8"/>`,
    cara: `${ojos()}<ellipse cx="100" cy="120" rx="25" ry="18" fill="${p.v}"/><path d="M92 109L108 109L100 119z" fill="${p.n}"/><path d="M100 119Q100 128 92 128M100 119Q100 128 108 128" fill="none" stroke="${OJO}" stroke-width="2.6" stroke-linecap="round"/>${mejillas}`,
  }),
  unicornio: (id, p) => ({
    atras: `<path d="M142 202C192 198 198 160 176 138C180 170 160 184 140 186z" fill="${p.o}"/><path d="M150 206C184 204 190 176 182 160C176 184 160 194 148 196z" fill="#B58CFF"/>`,
    orejas: `<path d="M92 52L100 2L108 52z" fill="#FFD04A" stroke="#E0A800" stroke-width="2" stroke-linejoin="round"/><path d="M94 40L106 34M95 28L105 22" stroke="#E0A800" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M52 62L46 22L84 46z" fill="url(#${id}a)"/><path d="M148 62L154 22L116 46z" fill="url(#${id}a)"/><path d="M54 54L52 32L72 46z" fill="${p.o}"/><path d="M146 54L148 32L128 46z" fill="${p.o}"/>
      <path d="M50 66C14 76 14 132 40 154C44 132 48 112 56 98z" fill="${p.o}"/><path d="M48 80C26 92 28 128 44 146C44 128 48 110 54 98z" fill="#B58CFF"/>`,
    cara: `<path d="M60 56C84 44 116 44 140 56C126 58 114 68 100 78C88 68 74 58 60 56z" fill="${p.o}"/>${ojos()}<path d="M94 112Q100 108 106 112Q104 118 100 118Q96 118 94 112z" fill="${p.n}"/>${sonrisa()}${mejillas}`,
  }),
  robot: (id, p) => ({
    atras: '',
    orejas: `<rect x="34" y="84" width="16" height="36" rx="7" fill="${p.b}"/><rect x="150" y="84" width="16" height="36" rx="7" fill="${p.b}"/><rect x="96" y="30" width="8" height="22" fill="${p.b}"/><circle cx="100" cy="28" r="9" fill="#FF6B8B"/><circle cx="97" cy="25" r="3" fill="#fff" opacity=".8"/>`,
    cabezaPropia: `<rect x="42" y="50" width="116" height="94" rx="30" fill="url(#${id}a)"/><rect x="52" y="60" width="96" height="74" rx="22" fill="#1F2A5C"/><ellipse cx="76" cy="62" rx="22" ry="6" fill="#fff" opacity=".3" transform="rotate(-18 76 62)"/>`,
    cara: `<rect x="62" y="82" width="26" height="26" rx="9" fill="#4FE3FF"/><rect x="112" y="82" width="26" height="26" rx="9" fill="#4FE3FF"/><circle cx="72" cy="91" r="4" fill="#fff"/><circle cx="122" cy="91" r="4" fill="#fff"/>
      <path d="M82 118H118" stroke="#4FE3FF" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 5"/><circle cx="62" cy="116" r="4.5" fill="#FF8FA8" opacity=".8"/><circle cx="138" cy="116" r="4.5" fill="#FF8FA8" opacity=".8"/>`,
  }),
};

/* ── Accesorios dibujados a medida para el esqueleto común ── */
const ACC = {
  '🧢': { zona: 'cabeza', svg: (id) => `<path d="M50 74C48 36 82 26 100 26s52 10 50 48z" fill="url(#${id}g1)"/><path d="M100 26C84 36 80 56 82 74" stroke="#1E4FB8" stroke-width="2" fill="none" opacity=".5"/><circle cx="100" cy="26" r="5" fill="#1E4FB8"/><path d="M92 72Q150 62 182 78Q152 92 96 82z" fill="#1E4FB8"/><path d="M50 74Q100 84 150 74" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/>` },
  '🎩': { zona: 'cabeza', svg: () => `<ellipse cx="100" cy="64" rx="64" ry="12" fill="#1B1B2E"/><path d="M68 62L72 14Q100 6 128 14L132 62Q100 70 68 62z" fill="#2A2A44"/><ellipse cx="100" cy="14" rx="28" ry="7" fill="#3A3A5C"/><path d="M69 50Q100 58 131 50L132 62Q100 70 68 62z" fill="#C0392B"/><rect x="94" y="52" width="12" height="11" rx="2" fill="#FFD04A"/>` },
  '👑': { zona: 'cabeza', svg: (id) => `<path d="M62 66L58 26L82 44L100 18L118 44L142 26L138 66z" fill="url(#${id}g2)" stroke="#B8860B" stroke-width="2.4" stroke-linejoin="round"/><rect x="62" y="60" width="76" height="12" rx="4" fill="#E0A800"/><circle cx="58" cy="26" r="5" fill="#FF6B8B"/><circle cx="100" cy="18" r="6" fill="#4FC3F0"/><circle cx="142" cy="26" r="5" fill="#FF6B8B"/><circle cx="100" cy="66" r="4" fill="#E8463D"/><circle cx="80" cy="66" r="3" fill="#4FC3F0"/><circle cx="120" cy="66" r="3" fill="#4FC3F0"/>` },
  '🎓': { zona: 'cabeza', svg: () => `<path d="M64 62L68 80Q100 92 132 80L136 62z" fill="#26264A"/><polygon points="100,22 176,46 100,70 24,46" fill="#34346A"/><polygon points="100,22 176,46 100,70 24,46" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><path d="M158 50L160 88" stroke="#FFD04A" stroke-width="3" stroke-linecap="round"/><path d="M156 88h8l2 14h-12z" fill="#FFD04A"/><circle cx="100" cy="46" r="4" fill="#FFD04A"/>` },
  '🎧': { zona: 'cabeza', svg: () => `<path d="M42 100C38 42 70 26 100 26s62 16 58 74" fill="none" stroke="#2B2B44" stroke-width="9" stroke-linecap="round"/><rect x="30" y="80" width="26" height="42" rx="12" fill="#FF6B8B"/><rect x="144" y="80" width="26" height="42" rx="12" fill="#FF6B8B"/><rect x="36" y="86" width="14" height="30" rx="7" fill="#C2294A"/><rect x="150" y="86" width="14" height="30" rx="7" fill="#C2294A"/>` },
  '🕶️': { zona: 'cara', svg: () => `<path d="M52 92Q76 84 98 92L102 92Q124 84 148 92" fill="none" stroke="#14142A" stroke-width="4"/><path d="M56 90H96V108Q96 122 76 122Q56 122 56 106z" fill="#14142A"/><path d="M104 90H144V106Q144 122 124 122Q104 122 104 108z" fill="#14142A"/><path d="M62 96L74 96L66 108z" fill="#fff" opacity=".35"/><path d="M110 96L122 96L114 108z" fill="#fff" opacity=".35"/>` },
  '👓': { zona: 'cara', svg: () => `<circle cx="76" cy="98" r="19" fill="#fff" fill-opacity=".18" stroke="#B8860B" stroke-width="4"/><circle cx="124" cy="98" r="19" fill="#fff" fill-opacity=".18" stroke="#B8860B" stroke-width="4"/><path d="M95 96Q100 92 105 96" stroke="#B8860B" stroke-width="4" fill="none"/><path d="M57 94L44 88M143 94L156 88" stroke="#B8860B" stroke-width="4" stroke-linecap="round"/><path d="M66 90Q72 86 80 88" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>` },
  '🏴‍☠️': { zona: 'cara', svg: () => `<path d="M46 72L154 92" stroke="#14142A" stroke-width="5"/><ellipse cx="76" cy="98" rx="19" ry="16" fill="#14142A"/><path d="M68 94L84 102M84 94L68 102" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>` },
  '🎀': { zona: 'cabeza', svg: () => `<path d="M140 58L112 38Q108 56 112 76z" fill="#FF5C9A"/><path d="M140 58L170 40Q174 58 168 78z" fill="#FF5C9A"/><path d="M140 58L116 46M140 58L116 70M140 58L168 48M140 58L166 72" stroke="#C2185B" stroke-width="1.6" opacity=".5"/><circle cx="140" cy="58" r="8" fill="#E91E7A"/><circle cx="137" cy="55" r="2.6" fill="#fff" opacity=".7"/>` },
  '🧙': { zona: 'cabeza', svg: () => `<ellipse cx="100" cy="68" rx="64" ry="13" fill="#4B2FA3"/><path d="M54 68Q100 84 146 68Q132 50 124 30Q118 14 112 8Q106 4 108 14Q104 28 92 36Q70 52 54 68z" fill="#6C4CF5"/><path d="M68 62Q100 76 132 62L136 70Q100 86 64 70z" fill="#FFD04A"/><path d="M100 40l2.6 6 6 .6-4.6 4 1.4 6-5.4-3.2-5.4 3.2 1.4-6-4.6-4 6-.6z" fill="#FFD04A"/>` },
  '🥸': { zona: 'cara', svg: () => `<path fill-rule="evenodd" d="M46 86Q100 74 154 86L154 110Q126 120 100 108Q74 120 46 110z M62 98a14 12 0 1 0 28 0a14 12 0 1 0-28 0z M110 98a14 12 0 1 0 28 0a14 12 0 1 0-28 0z" fill="#C2294A"/><path d="M46 86Q100 74 154 86" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.4"/>` },
  '🧣': { zona: 'cuello', svg: () => `<path d="M52 136Q100 160 148 136L150 156Q100 182 50 156z" fill="#E8463D"/><path d="M60 142Q100 162 140 142M58 150Q100 172 142 150" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><path d="M118 160L142 160L150 204L126 200z" fill="#C2294A"/><path d="M126 176L146 176M128 188L148 188" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>` },
  '🪽': { zona: 'espalda', svg: () => `<path d="M64 140C10 94 0 160 26 192C42 180 56 172 68 166z" fill="#fff" stroke="#BFD9FF" stroke-width="3" stroke-linejoin="round"/><path d="M136 140C190 94 200 160 174 192C158 180 144 172 132 166z" fill="#fff" stroke="#BFD9FF" stroke-width="3" stroke-linejoin="round"/><path d="M30 150Q44 154 54 166M24 168Q38 170 50 180M170 150Q156 154 146 166M176 168Q162 170 150 180" fill="none" stroke="#BFD9FF" stroke-width="2.4" stroke-linecap="round"/>` },
  '🦸': { zona: 'espalda', svg: () => `<path d="M62 132C40 170 30 200 24 228C60 236 140 236 176 228C170 200 160 170 138 132z" fill="url(#CAPA)"/><path d="M62 132C70 140 130 140 138 132L136 142C120 150 80 150 64 142z" fill="#8F1B38"/>`, delante: `<circle cx="100" cy="140" r="6" fill="#FFD04A" stroke="#B8860B" stroke-width="1.6"/>` },
  '🌈': { zona: 'espalda', svg: () => ['#FF5C7A', '#FFA24D', '#FFD04A', '#3DDBB0', '#4FC3F0', '#8A70FA'].map((c, i) => `<path d="M${14 + i * 7} 196A${86 - i * 7} ${86 - i * 7} 0 0 1 ${186 - i * 7} 196" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`).join('') },
};

export const zonaDeAccesorio = (emoji) => zonaDeAccesorio3D(emoji) || ACC[emoji]?.zona || null;

export function personajeSVG(especie = 'zorro', { acc = [], tam = 200, cabeza: soloCabeza = false, clase = '' } = {}) {
  const sp = ESPECIES[especie] ? especie : 'zorro', p = ESPECIES[sp], id = `pj${++n}`;
  if (hayMascota3D(sp)) return mascota3dEl(sp, { acc, tam, cabeza: soloCabeza, clase, nombre: p.nombre });
  const e = ESP[sp](id, p);
  const puestos = { cabeza: null, cara: null, cuello: null, espalda: null };
  for (const em of acc) { const z = ACC[em]?.zona; if (z) puestos[z] = em; }
  const dib = (em) => (em ? ACC[em].svg(id) : '');
  const capaDelante = puestos.espalda && ACC[puestos.espalda].delante ? ACC[puestos.espalda].delante : '';
  const defs = `<defs>
    <linearGradient id="${id}a" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.b}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>
    <linearGradient id="${id}g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C8DFF"/><stop offset="1" stop-color="#2358D6"/></linearGradient>
    <linearGradient id="${id}g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#F2A900"/></linearGradient>
    <linearGradient id="CAPA${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5C7A"/><stop offset="1" stop-color="#B3243F"/></linearGradient>
    <filter id="${id}l" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".75" specularExponent="24" lighting-color="#fff" result="sp"><feDistantLight azimuth="235" elevation="52"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feComposite in="SourceGraphic" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".5" k4="0" result="luz"/><feTurbulence type="fractalNoise" baseFrequency=".35 .09" numOctaves="3" seed="4" result="rn"/><feColorMatrix in="rn" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.7 .38" result="rn2"/><feComposite in="rn2" in2="SourceAlpha" operator="in" result="pelo"/><feMerge><feMergeNode in="luz"/><feMergeNode in="pelo"/></feMerge></filter>
    <filter id="${id}s" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
  const arte = `${puestos.espalda ? dib(puestos.espalda).replace('url(#CAPA)', `url(#CAPA${id})`) : ''}
    ${e.atras}
    ${cuerpo(id, p)}${e.extraCuerpo || ''}${capaDelante}
    ${e.orejas}${e.cabezaPropia || cabeza(id)}${e.cara}
    ${dib(puestos.cuello)}${dib(puestos.cara)}${dib(puestos.cabeza)}`;
  const vb = soloCabeza ? '24 6 152 148' : '0 0 200 240';
  const alto = soloCabeza ? tam * (148 / 152) : tam * 1.2;
  const el = h('span', { class: `pj3d pj3d--${sp} ${clase}`, role: 'img', 'aria-label': `Mascota ${p.nombre}` });
  el.innerHTML = `<svg viewBox="${vb}" width="${tam}" height="${alto}" focusable="false" aria-hidden="true">${defs}${soloCabeza ? '' : `<ellipse cx="100" cy="228" rx="56" ry="7" fill="#140B4A" opacity=".3" filter="url(#${id}s)"/>`}<g${tam >= 48 ? ` filter="url(#${id}l)"` : ''}>${arte}</g></svg>`;
  return el;
}
